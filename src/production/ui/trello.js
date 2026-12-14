// Trello shortcuts in the app: a menu group, a section-bar button, a button on every GENLOCK
// check, and one dialog that prepares a follow-up or a configuration recipe as a draft.
// There is no Trello connection in GENLOCK, so nothing is ever created in Trello from here:
// the person copies the draft and pastes it into Trello. No Trello credential is stored anywhere.
import { A, h, F, useState, useEffect, useMemo, toast, getFile } from './runtime.js';
import { Btn } from './widgets.js';
import * as T from '../trello/index.js';

const CARDS_KEY = 'genlock.trello.cards'; // workflow card links, per device
const MADE_KEY = 'genlock.trello.made'; // card links recorded after a person created a card
const PAGES_URL = 'https://dbergfeld.github.io/genlock/';

const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
export const cardLinks = () => load(CARDS_KEY, {});

/** The app's address for record links. Inside claude.ai the page's own address is a sandbox, so use the published site. */
export function appBase() {
  const set = load('genlock.eng.qrBase', null);
  if (set) return set;
  const { protocol, host } = location;
  if (!/^https?:$/.test(protocol) || /claudeusercontent|claude\.ai|frame\.localhost/.test(host)) return PAGES_URL;
  return location.href.split('#')[0];
}
const path = () => location.hash.replace(/^#/, '') || '/';

/** Open a Trello address in a new tab. Returns false when the browser blocked it. */
export function openTrello(url) {
  // With noopener browsers return null even when the tab opened, so only a thrown error counts as blocked.
  try { window.open(url, '_blank', 'noopener,noreferrer'); return true; } catch { toast(`The browser blocked the new tab. Trello address: ${url}`, true); return false; }
}

/** Copy text; falls back to selecting it in a hidden field. Resolves true when the browser confirmed the copy. */
export async function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(text); return true; }
  } catch {}
  try {
    const t = document.createElement('textarea');
    t.value = text; t.setAttribute('readonly', ''); t.style.position = 'fixed'; t.style.opacity = '0';
    document.body.appendChild(t); t.select();
    const ok = document.execCommand('copy');
    t.remove();
    return !!ok;
  } catch { return false; }
}

/** Opens the workflow card for a discipline (or the board, naming the card to pick). */
export function openWorkflow(key) {
  const t = T.cardTarget(key, cardLinks());
  openTrello(t.url);
  if (!t.exact) toast(t.card ? `Opened the ${T.BOARD_NAME} board. Pick the "${t.card}" card. Link it once under Trello → Link workflow cards to open it directly.` : `Opened the ${T.BOARD_NAME} board: this page spans several workflow cards, so pick the one you need.`);
}

// ------------------------------------------------------------------ one dialog, app-wide

let state = null;
const subs = new Set();
const set = (s) => { state = s; subs.forEach((f) => f()); };
/** mode: 'followup' | 'recipe' | 'links'; issue + why for a check; title for the page. */
export const openDialog = (s) => set({ mode: 'followup', path: path(), ...s });
export const closeDialog = () => set(null);

let ctx = { issues: () => [], why: () => '' }; // filled in by the bundle (hook appMenuExtra)

/** Mounted once beside the GENLOCK menu, so it is there on every screen. */
export function TrelloHost(props) {
  if (props) ctx = { ...ctx, ...props };
  const R = A().React;
  const s = R.useSyncExternalStore((f) => (subs.add(f), () => subs.delete(f)), () => state);
  return s ? h(TrelloDialog, { s }) : null;
}

/** Default record for a recipe, from the page you are on. */
function recipeDefault(f, p) {
  const q = new URLSearchParams(p.split('?')[1] ?? '');
  if (q.get('screen') && f.ledWalls?.[q.get('screen')]) return `screen:${q.get('screen')}`;
  if (/^\/led\b/.test(p)) { const sel = load('oncue.screens.sel', null) ?? localStorage.getItem('oncue.screens.sel'); if (sel && f.ledWalls?.[sel]) return `screen:${sel}`; }
  if (q.get('r') && f.racks?.[q.get('r')]) return `rack:${q.get('r')}`;
  if (q.get('loom') && f.looms?.[q.get('loom')]) return `loom:${q.get('loom')}`;
  return null;
}

function TrelloDialog({ s }) {
  const f = getFile();
  const [tab, setTab] = useState(s.mode);
  const issues = useMemo(() => { try { return ctx.issues() ?? []; } catch { return []; } }, [f]);
  const sources = useMemo(() => T.recipeSources(f), [f]);
  const [src, setSrc] = useState(() => recipeDefault(f, s.path) ?? (sources[0] ? `${sources[0].kind}:${sources[0].id}` : ''));
  const [owner, setOwner] = useState('');
  const base = appBase();

  const draft0 = useMemo(() => {
    if (tab === 'recipe') {
      const [kind, id] = src.split(':');
      return kind ? T.recipeDraft(f, { kind, id }, { base, issues, owner }) : null;
    }
    if (s.issue) return T.draftFromIssue(f, s.issue, { base, why: s.why ?? '' });
    return T.draftFromPage(f, { path: s.path, title: s.title || document.querySelector('.ocgn h1, main h1, main h2')?.textContent?.trim() || '', base });
  }, [tab, src, owner, s]);

  const [disc, setDisc] = useState(null);
  const key = disc ?? draft0?.discipline ?? null;
  const fullText = draft0 ? T.draftText({ ...draft0, fields: { ...draft0.fields, discipline: T.workflow(key)?.name ?? draft0.fields.discipline } }) : '';
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [edited, setEdited] = useState(false);
  useEffect(() => { if (!edited) { const [t, ...rest] = fullText.split('\n'); setTitle(t); setBody(rest.join('\n').replace(/^\n/, '')); } }, [fullText]);
  useEffect(() => { setEdited(false); setDisc(null); }, [tab, src]);

  const showId = f.show?.id ?? '';
  const [made, setMade] = useState(() => load(MADE_KEY, {}));
  const already = draft0 ? T.linkedCard(made, showId, draft0.recordKey) : null;
  const [paste, setPaste] = useState('');
  const [copyMsg, setCopyMsg] = useState(null);
  const target = T.cardTarget(key, cardLinks());
  const bodyRef = A().React.useRef(null);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') { e.stopPropagation(); closeDialog(); } }; document.addEventListener('keydown', k, true); return () => document.removeEventListener('keydown', k, true); }, []);

  const doCopy = async () => {
    const text = `${title}\n\n${body}`;
    const ok = await copyText(text);
    if (ok) setCopyMsg({ ok: true, text: `Draft copied. In Trello, add a card${target.card ? ` beside or on "${target.card}"` : ''}: paste the first line as the title and the rest as the description. Nothing was created in Trello.` });
    else { bodyRef.current?.focus(); bodyRef.current?.select(); setCopyMsg({ ok: false, text: 'This browser did not allow copying. The description is selected: press ⌘C (Ctrl+C), then copy the title the same way. Your draft is kept here.' }); }
  };
  const recordMade = () => {
    const next = T.withLinkedCard(made, showId, draft0.recordKey, paste, title);
    if (!next) return toast('That is not a Trello card link. It should look like https://trello.com/c/AbCd1234/…', true);
    save(MADE_KEY, next); setMade(next); setPaste('');
    toast('Card link saved on this device. GENLOCK will point to it next time instead of suggesting a new card.');
  };

  const tabs = [['followup', 'Follow-up'], ['recipe', 'Configuration recipe'], ['links', 'Link workflow cards']];
  const footer = tab === 'links' ? null : F(
    h(Btn, { primary: true, onClick: doCopy, disabled: !draft0 }, 'Copy Trello card draft'),
    h(Btn, { onClick: () => openWorkflow(key) }, target.exact ? `Open "${target.card}" card ↗` : target.card ? `Open board to pick "${target.card}" ↗` : 'Open board to pick a card ↗'),
    h('span', { className: 'glp-sp' }),
    h(Btn, { onClick: closeDialog }, 'Close'),
  );

  return h('div', { className: 'glp glp-veil', onMouseDown: (e) => e.target === e.currentTarget && closeDialog() },
    h('div', { className: 'glp-modal glp-trello', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Trello' },
      h('header', null, h('h3', null, 'Trello'), h('span', { className: 'glp-dim' }, T.BOARD_NAME), h('span', { className: 'glp-sp' }),
        h('a', { className: 'glp-btn', 'data-small': true, href: T.BOARD_URL, target: '_blank', rel: 'noopener noreferrer' }, 'Open board ↗'),
        h(Btn, { small: true, onClick: closeDialog, 'aria-label': 'Close' }, '×')),
      h('section', null,
        h('p', { className: 'glp-trello-mode', role: 'note' }, h('b', null, 'Copy-draft mode. '), 'GENLOCK has no Trello connection, so it never creates cards. Copy the draft and paste it into Trello yourself. GENLOCK stays the source of truth for the show.'),
        h('div', { className: 'glp-tabs', role: 'tablist' }, tabs.map(([k, n]) => h('button', { key: k, type: 'button', role: 'tab', 'aria-selected': tab === k, onClick: () => setTab(k) }, n))),
        tab === 'links' ? h(CardLinks) : F(
          tab === 'recipe' && h('div', { className: 'glp-row' },
            h('label', { className: 'glp-f' }, 'Save a recipe from', sources.length
              ? h('select', { value: src, onChange: (e) => setSrc(e.target.value), 'aria-label': 'Record' }, sources.map((x) => h('option', { key: `${x.kind}:${x.id}`, value: `${x.kind}:${x.id}` }, x.label)))
              : h('span', { className: 'glp-dim' }, 'This show has no screens, racks, camera/PPU packages or looms yet.')),
            h('label', { className: 'glp-f' }, 'Owner', h('input', { value: owner, placeholder: 'Who owns this recipe', onChange: (e) => setOwner(e.target.value) }))),
          tab === 'recipe' && h('p', { className: 'glp-faint' }, 'A recipe is a reference copy for Trello. It does not change this show, is not an active GENLOCK configuration, and is never applied to a show automatically.'),
          draft0 && h('div', { className: 'glp-row' },
            h('label', { className: 'glp-f' }, 'Workflow card', h('select', { value: key ?? '', onChange: (e) => setDisc(e.target.value || null), 'aria-label': 'Workflow card' },
              h('option', { value: '' }, 'Not mapped: pick on the board'), T.WORKFLOW.map((w) => h('option', { key: w.key, value: w.key }, w.name)))),
            h('span', { className: 'glp-faint' }, target.exact ? 'Linked card' : target.card ? 'Card not linked yet: the board opens and you pick it' : 'GENLOCK could not map this item to one card')),
          already && h('p', { className: 'gle-warn glp-trello-dup' }, 'This item already has a Trello card: ', h('a', { href: already.url, target: '_blank', rel: 'noopener noreferrer' }, already.title || already.url), '. A new draft may duplicate it.'),
          draft0 ? F(
            h('label', { className: 'glp-f' }, 'Card title (draft)', h('input', { value: title, onChange: (e) => { setEdited(true); setTitle(e.target.value); } })),
            h('label', { className: 'glp-f' }, 'Card description (draft, edit freely)', h('textarea', { ref: bodyRef, rows: 14, value: body, onChange: (e) => { setEdited(true); setBody(e.target.value); }, spellCheck: false })),
            copyMsg && h('p', { className: copyMsg.ok ? 'glp-trello-ok' : 'gle-warn', role: 'status' }, copyMsg.text),
            h('div', { className: 'glp-row' },
              h('label', { className: 'glp-f', style: { flex: 1 } }, 'Created the card in Trello? Paste its link so GENLOCK can point to it',
                h('input', { value: paste, placeholder: 'https://trello.com/c/…', onChange: (e) => setPaste(e.target.value) })),
              h(Btn, { small: true, onClick: recordMade, disabled: !paste.trim() }, 'Save card link')),
          ) : tab === 'recipe' ? null : h('p', { className: 'glp-dim' }, 'Nothing to draft here.'),
        ),
      ),
      footer && h('footer', null, footer),
    ),
  );
}

function CardLinks() {
  const [v, setV] = useState(() => cardLinks());
  const [msg, setMsg] = useState(null);
  const bad = T.WORKFLOW.filter((w) => v[w.key] && !T.cleanCardUrl(v[w.key]));
  const doSave = () => {
    if (bad.length) return setMsg({ ok: false, text: `Not a Trello card link: ${bad.map((w) => w.name).join(', ')}. A card link looks like https://trello.com/c/AbCd1234/…` });
    const clean = Object.fromEntries(T.WORKFLOW.filter((w) => v[w.key]).map((w) => [w.key, T.cleanCardUrl(v[w.key])]));
    save(CARDS_KEY, clean); setV(clean);
    setMsg({ ok: true, text: `Saved on this device. ${Object.keys(clean).length} of ${T.WORKFLOW.length} workflow cards link directly; the rest open the board.` });
  };
  return F(
    h('p', { className: 'glp-dim' }, 'In Trello, open a workflow card and copy its link (Share → Copy link, or the address bar). Paste it here once and GENLOCK opens that card directly. Links are kept on this device only; they are not credentials and are not saved in the show file.'),
    h('div', { className: 'glp-trello-links' }, T.WORKFLOW.map((w) => h('label', { key: w.key, className: 'glp-f' }, h('span', null, w.name, h('small', { className: 'glp-faint' }, ` · ${w.hint}`)),
      h('input', { value: v[w.key] ?? '', placeholder: 'https://trello.com/c/…', 'aria-invalid': v[w.key] && !T.cleanCardUrl(v[w.key]) ? 'true' : undefined, onChange: (e) => setV({ ...v, [w.key]: e.target.value }) })))),
    msg && h('p', { className: msg.ok ? 'glp-trello-ok' : 'gle-warn', role: 'status' }, msg.text),
    h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: doSave }, 'Save card links')),
  );
}

// ------------------------------------------------------------------ entry points

/** Button on a GENLOCK check (bundle hook issue-trello). */
export function IssueTrelloBtn({ it, why }) {
  return h('button', { type: 'button', className: 'occk-fix glp-trello-btn', onClick: (e) => { e.preventDefault(); e.stopPropagation(); openDialog({ mode: 'followup', issue: it, why }); }, title: 'Prepare a Trello follow-up for this check', 'aria-label': `Trello follow-up: ${it.text}` }, 'Trello');
}

/** Section-bar button (bundle hook secacts-trello): this page's Trello shortcuts. */
export function SectionTrelloBtn() {
  return h('button', { type: 'button', className: 'ocgn-ic glp-trello-ic', onClick: () => openDialog({ mode: 'followup' }), 'aria-label': 'Trello shortcuts for this page', title: 'Trello: open the workflow card, prepare a follow-up or a recipe' },
    h('svg', { viewBox: '0 0 16 16', width: 15, height: 15, fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, 'aria-hidden': 'true' },
      h('rect', { x: 2, y: 2, width: 12, height: 12, rx: 2 }), h('rect', { x: 4.5, y: 4.5, width: 2.6, height: 6.5, rx: 0.6 }), h('rect', { x: 8.9, y: 4.5, width: 2.6, height: 4, rx: 0.6 })));
}

/** The Trello group in the GENLOCK menu. Items with `act` run instead of navigating. */
export function menuGroup(here) {
  const key = () => T.disciplineForRoute(path());
  return ['Trello', [
    { key: 'trl-board', label: 'Open GENLOCK Show Build board ↗', href: here, act: () => openTrello(T.BOARD_URL) },
    { key: 'trl-card', label: 'Open the relevant workflow card ↗', href: here, act: () => openWorkflow(key()) },
    { key: 'trl-follow', label: 'Create Trello follow-up from this item…', href: here, act: () => openDialog({ mode: 'followup' }) },
    { key: 'trl-copy', label: 'Copy Trello card draft', href: here, act: async () => {
      const d = T.draftFromPage(getFile(), { path: path(), title: document.querySelector('.ocgn h1, main h1, main h2')?.textContent?.trim() || '', base: appBase() });
      const ok = await copyText(T.draftText(d));
      if (ok) toast('Trello card draft copied (draft only, nothing was created in Trello). Paste it into a card on the board.');
      else openDialog({ mode: 'followup' });
    } },
    { key: 'trl-recipe', label: 'Save as configuration recipe…', href: here, act: () => openDialog({ mode: 'recipe' }) },
    { key: 'trl-links', label: 'Link workflow cards…', href: here, act: () => openDialog({ mode: 'links' }) },
  ], { fold: true }];
}

/** Adds the Trello group to whatever the GENLOCK menu shows, before "Show file". */
export function withTrello(groups, ctxArg) {
  if (!Array.isArray(groups)) return groups;
  const here = ctxArg?.here ?? '/';
  const g = menuGroup(here);
  const i = groups.findIndex((x) => x?.[0] === 'Show file');
  return i < 0 ? [...groups, g] : [...groups.slice(0, i), g, ...groups.slice(i)];
}
