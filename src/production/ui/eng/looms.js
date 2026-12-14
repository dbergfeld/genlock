// Routing, looms & cases (spec 10-12): one page with three tabs, on the app's own venue,
// loom and truck records. Lengths are proposed and written only for the rows a person ticks.
import { h, F, A, useState, useMemo, useEffect, useFile, commit, toast, download, Link, href, getFile } from '../runtime.js';
import { Btn, Select, Empty, Pill, Stat } from '../widgets.js';
import { G, q, useQuery, fmtLen } from './common.js';

const TABS = [['routing', 'Venue routing'], ['looms', 'Looms'], ['cases', 'Cases & truck']];
const STATUS = { ok: ['ok', 'Long enough'], short: ['bad', 'Too short'], unset: ['warn', 'No length'], unplaced: ['info', 'End not in venue'], 'led-plan': ['info', 'LED cable plan'] };
/** Try the change on a copy first: an error is shown and nothing is written (no empty undo step). */
function tryCommit(label, fn, tags) {
  let probe;
  try {
    probe = fn(structuredClone(getFile()));
  } catch (e) {
    probe = { error: e.message || String(e) };
  }
  if (probe?.error) {
    toast(probe.error, true);
    return probe;
  }
  return commit(label, fn, tags).result;
}
const loomSheetHref = (id) => '#' + A().Ku('signal', 'cables') + `?tab=looms${id ? `&loom=${encodeURIComponent(id)}` : ''}`;

export function LoomsView() {
  const Q = useQuery();
  const [tab, setTab] = useState(Q.get('tab') || 'routing');
  const qTab = Q.get('tab');
  useEffect(() => { if (qTab) setTab(qTab); }, [qTab]);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Engineering'), h('h2', null, 'Routing, looms & cases')),
      h('span', { className: 'glp-sp' }),
      h(Link, { to: href('venue', ''), className: 'glp-btn', 'data-small': true }, 'Venue plan'),
      h(Link, { to: loomSheetHref(), className: 'glp-btn', 'data-small': true }, 'Loom worksheets'),
      h(Link, { to: href('truck', 'pack'), className: 'glp-btn', 'data-small': true }, 'Truck pack')),
    h('div', { className: 'glp-tabs', role: 'tablist' }, TABS.map(([k, n]) => h('button', { key: k, role: 'tab', className: 'glp-tab', 'aria-selected': tab === k, onClick: () => setTab(k) }, n))),
    h('div', { className: 'gle-tab' },
      tab === 'routing' && h(Routing, { focus: Q.get('c') }),
      tab === 'looms' && h(Looms, { focus: Q.get('loom') }),
      tab === 'cases' && h(Cases)));
}

// ---------------------------------------------------------------- venue routing

function Routing({ focus }) {
  const f = useFile();
  const rows = useMemo(() => G.venueroute.lengthPlan(f), [f]);
  const [sel, setSel] = useState(focus || null);
  const [tick, setTick] = useState(() => new Set());
  const [adding, setAdding] = useState(false);
  const [show, setShow] = useState('all');
  const row = rows.find((r) => r.id === sel) ?? null;
  const counts = rows.reduce((m, r) => ((m[r.status] = (m[r.status] ?? 0) + 1), m), {});
  const changing = rows.filter((r) => r.changes);
  const shown = rows.filter((r) => show === 'all' || (show === 'changes' ? r.changes : r.status === show));
  const toggle = (id) => setTick((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const apply = () => {
    const ids = [...tick];
    const r = commit(`Set ${ids.length} cable length(s) from venue routes`, (x) => G.venueroute.applyLengths(x, ids), ['signal', 'venue']);
    const out = r.result;
    if (out) toast(`${out.changed.length} cable(s) updated${out.skipped.length ? `; ${out.skipped.length} skipped (${out.skipped.map((s) => `${s.tag}: ${s.why}`).join('; ')})` : ''}.`, !!out.skipped.length && !out.changed.length);
    setTick(new Set());
  };
  const setRoute = (patch, label) => row && tryCommit(label ?? `Route ${row.tag}`, (x) => G.venueroute.setCableRoute(x, row.id, patch), ['venue', 'signal']);
  const route = row ? G.venueroute.cableRoute(f, row.id) : null;
  return F(
    h('p', { className: 'glp-faint' }, 'Lengths come from where each end sits in the venue plan and the route between them, plus a 5 ft service loop at each end and any slack, rounded up to a stock length. Nothing changes until you tick rows and press Apply; a cable is never shortened and locked lengths are left alone.'),
    h('div', { className: 'glp-row gle-tools' },
      h(Stat, { n: rows.length, label: 'external cables' }), h(Stat, { n: counts.short ?? 0, label: 'too short' }), h(Stat, { n: counts.unset ?? 0, label: 'no length' }), h(Stat, { n: counts.unplaced ?? 0, label: 'end not placed' }),
      h('span', { className: 'glp-sp' }),
      h(Select, { value: show, onChange: setShow, 'aria-label': 'Show rows', options: [['all', 'All rows'], ['changes', 'Would change'], ['short', 'Too short'], ['unset', 'No length'], ['unplaced', 'End not placed'], ['ok', 'Long enough']] }),
      h(Btn, { small: true, onClick: () => setTick(new Set(changing.map((r) => r.id))), disabled: !changing.length }, `Tick ${changing.length} that change`),
      h(Btn, { small: true, primary: true, disabled: !tick.size, onClick: apply }, `Apply ${tick.size || ''} ticked`.replace('  ', ' ')),
      h(Btn, { small: true, onClick: () => download(`${f.show.name} cable lengths.csv`, G.venueroute.lengthCsv(f, rows)) }, 'Export CSV')),
    h('div', { className: 'gle-split' },
      h('div', { className: 'gle-scroll' },
        rows.length ? h('table', { className: 'glp-table gle-route-table' },
          h('thead', null, h('tr', null, h('th', null, ''), h('th', null, 'Cable'), h('th', null, 'From → To'), h('th', null, 'Route'), h('th', null, 'Need'), h('th', null, 'Stock'), h('th', null, 'Now'), h('th', null, 'Status'))),
          h('tbody', null, shown.map((r) => h('tr', { key: r.id, 'data-sel': sel === r.id || undefined, onClick: () => setSel(r.id), style: { cursor: 'pointer' } },
            h('td', { onClick: (e) => e.stopPropagation() }, r.changes ? h('input', { type: 'checkbox', checked: tick.has(r.id), onChange: () => toggle(r.id), 'aria-label': `Tick ${r.tag}` }) : r.locked ? h('span', { title: 'Length locked' }, '🔒') : null),
            h('td', null, h('strong', null, r.tag)),
            h('td', { className: 'glp-dim' }, `${r.from} → ${r.to}`),
            h('td', null, r.m.routeFt != null ? `${r.m.routeFt} ft` : '—', ' ', h('small', { className: 'glp-faint' }, G.venueroute.SOURCE_NAME[r.m.source] ?? (r.m.missing.length ? `${r.m.missing.join(', ')} not placed` : '')), r.m.estimate && r.m.source !== 'estimate' ? h(Pill, { tone: 'warn', title: 'An end is placed by zone only' }, 'zone') : null),
            h('td', null, r.req ? `${r.req.need} ft` : '—'),
            h('td', null, r.stock ? `${r.stock.ft} ft${r.stock.standard ? '' : ' (custom)'}` : '—'),
            h('td', null, r.current != null ? `${r.current} ft` : '—'),
            h('td', null, h(Pill, { tone: STATUS[r.status][0] }, STATUS[r.status][1])))))) : h(Empty, { title: 'No external cables yet' }, 'Connect equipment in different racks or places (Show cabling) and its cables show here.')),
      h('div', { className: 'gle-side' },
        row ? F(
          h('h3', null, row.tag, ' ', h('small', { className: 'glp-dim' }, `${row.from} → ${row.to}`)),
          row.status === 'led-plan' ? h('p', null, 'This run is generated by the LED plan; its route and length are set in the venue cable plan.', ' ', h(Link, { to: href('venue', ''), className: 'glp-link' }, 'Open the venue plan')) :
          F(
            h(VenueMini, { f, row, adding, onAdd: (pt) => setRoute({ pts: [...(route?.pts ?? []), pt] }, `Add a waypoint to ${row.tag}`) }),
            !row.m.a || !row.m.b ? h('p', { className: 'gle-warn' }, `Place ${row.m.missing.join(' and ')} in the venue plan (or give it a zone) to measure this cable. `, h(Link, { to: prodHref2('add', { m: 'venue' }), className: 'glp-link' }, 'Place in venue')) : null,
            h('div', { className: 'glp-row' },
              h(Btn, { small: true, primary: adding, onClick: () => setAdding(!adding), disabled: !row.m.a || !row.m.b }, adding ? 'Done adding points' : 'Add waypoints on the plan'),
              h(Btn, { small: true, onClick: () => setRoute({ pts: (route?.pts ?? []).slice(0, -1) }, `Remove a waypoint from ${row.tag}`), disabled: !route?.pts?.length }, 'Undo last point'),
              h(Btn, { small: true, onClick: () => commit(`Clear the route of ${row.tag}`, (x) => G.venueroute.clearCableRoute(x, row.id), ['venue', 'signal']), disabled: !route }, 'Clear route')),
            h('div', { className: 'gle-form' },
              h('label', null, 'Route', h(Select, { value: route?.mode ?? 'floor', onChange: (v) => setRoute({ mode: v }), options: [['floor', 'Along the floor'], ['overhead', 'Overhead']] })),
              (route?.mode === 'overhead') && h('label', null, 'Trim height ft', h('input', { type: 'number', min: 0, defaultValue: route?.h ?? G.venueroute.OVERHEAD_FT, key: `h${row.id}${route?.h}`, onBlur: (e) => setRoute({ h: +e.target.value || G.venueroute.OVERHEAD_FT }) })),
              h('label', null, 'Slack %', h('input', { type: 'number', min: 0, max: 50, defaultValue: route?.slackPct ?? 0, key: `s${row.id}${route?.slackPct}`, onBlur: (e) => setRoute({ slackPct: +e.target.value || 0 }) })),
              h('label', null, 'Measured on site ft', h('input', { type: 'number', min: 0, step: 0.1, placeholder: 'tape length', defaultValue: route?.measured ?? '', key: `m${row.id}${route?.measured}`, onBlur: (e) => setRoute({ measured: e.target.value }) }))),
            row.m.loom && h('p', { className: 'glp-faint' }, `In loom ${row.m.loom}: the loom's own route on its worksheet is used.`),
            row.req && h('p', null, `${row.m.routeFt} ft route${row.req.slackPct ? ` + ${row.req.slackPct}% slack` : ''} + 2 × ${row.req.loopFt} ft loops = ${row.req.exact} ft → needs ${row.req.need} ft. Suggested stock ${row.stock.ft} ft (${G.venueroute.STOCK_NAME[row.cls]}).`, row.m.estimate ? h('em', { className: 'glp-faint' }, ' Estimate: draw the route or measure on site to firm it up.') : null),
            h('label', { className: 'glp-row' }, h('input', { type: 'checkbox', checked: row.locked, onChange: (e) => commit(`${e.target.checked ? 'Lock' : 'Unlock'} the length of ${row.tag}`, (x) => G.venueroute.setLengthLock(x, row.id, e.target.checked), ['signal']) }), 'Lock this cable\'s length (route updates never change it)')))
          : h('p', { className: 'glp-faint' }, 'Pick a cable to see and draw its route.')),
    ));
}

const prodHref2 = (slug, p) => q(slug, p);

/** Small top-down plan: venue pieces, the selected cable's ends and route. Click adds a waypoint. */
function VenueMini({ f, row, adding, onAdd }) {
  const P = f.venue?.pieces ?? [];
  const pts3 = row.m.pts3 ?? [];
  const xs = [...P.flatMap((p) => [p.x - (p.w ?? 2) / 2, p.x + (p.w ?? 2) / 2]), ...pts3.map((p) => p[0])];
  const ys = [...P.flatMap((p) => [p.y - (p.d ?? 2) / 2, p.y + (p.d ?? 2) / 2]), ...pts3.map((p) => p[1])];
  if (!xs.length) return h('p', { className: 'glp-faint' }, 'The venue plan has nothing in it yet.');
  const pad = 10;
  const x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad;
  const W = 420;
  const s = W / Math.max(1, x1 - x0);
  const H = Math.max(160, Math.min(460, (y1 - y0) * s));
  const sy = H / Math.max(1, y1 - y0);
  const k = Math.min(s, sy);
  const X = (x) => (x - x0) * k, Y = (y) => (y - y0) * k;
  const ends = new Set([row.m.a?.piece?.id, row.m.b?.piece?.id]);
  const click = (e) => {
    if (!adding) return;
    const r = e.currentTarget.getBoundingClientRect();
    onAdd({ x: Math.round(((e.clientX - r.left) / k + x0) * 10) / 10, y: Math.round(((e.clientY - r.top) / k + y0) * 10) / 10 });
  };
  return h('svg', { className: 'gle-venue', width: W, height: (y1 - y0) * k, viewBox: `0 0 ${W} ${(y1 - y0) * k}`, onClick: click, 'data-adding': adding || undefined, role: 'img', 'aria-label': `Venue plan with the route of ${row.tag}` },
    P.map((p) => h('g', { key: p.id, 'data-end': ends.has(p.id) || undefined },
      h('rect', { x: X(p.x - (p.w ?? 2) / 2), y: Y(p.y - (p.d ?? 2) / 2), width: Math.max(3, (p.w ?? 2) * k), height: Math.max(3, (p.d ?? 2) * k), rx: 2 }),
      (p.w ?? 2) * k > 30 || ends.has(p.id) ? h('text', { x: X(p.x), y: Y(p.y) - Math.max(3, (p.d ?? 2) * k) / 2 - 3, textAnchor: 'middle' }, p.name) : null)),
    pts3.length > 1 && h('polyline', { className: 'gle-route', points: pts3.map((p) => `${X(p[0])},${Y(p[1])}`).join(' '), 'data-est': row.m.estimate || undefined }),
    (G.venueroute.cableRoute(f, row.id)?.pts ?? []).map((p, i) => h('circle', { key: i, cx: X(p.x), cy: Y(p.y), r: 4, className: 'gle-wp' })));
}

// ---------------------------------------------------------------- looms

function Looms({ focus }) {
  const f = useFile();
  const looms = useMemo(() => G.looms.loomSummary(f), [f]);
  const cand = useMemo(() => G.looms.loomCandidates(f), [f]);
  const xdBad = useMemo(() => G.looms.xdFindings(f), [f]);
  const [sel, setSel] = useState(focus || looms[0]?.id || null);
  const [pick, setPick] = useState(() => new Set());
  const [form, setForm] = useState({ code: '', name: '', caseId: '' });
  const L = looms.find((l) => l.id === sel) ?? null;
  const cases = (f.truck?.cases ?? []).map((k) => [k.id, G.looms.caseLabel(f, k.id)]);
  const groups = useMemo(() => G.looms.xdGroups(f), [f]);
  const xdOfC = (c) => G.looms.xdOf(f, c);
  const togglePick = (id) => setPick((s) => {
    const n = new Set(s);
    const grp = G.looms.xdGroupOf(f, id) ?? [id];
    const on = !n.has(id);
    for (const x of grp) on ? n.add(x) : n.delete(x);
    return n;
  });
  const run = (label, fn) => tryCommit(label, fn, ['signal', 'truck', 'led']);
  const create = () => {
    const res = run('New loom', (x) => G.looms.createLoom(x, { ...form, cableIds: [...pick] }));
    if (res && !res.error) {
      toast(`Loom created with ${res.added.length} cable(s)${res.byXdRule ? `; ${res.byXdRule} joined by the XD rule` : ''}.`);
      setSel(res.id);
      setPick(new Set());
      setForm({ code: '', name: '', caseId: '' });
    }
  };
  const nextCode = useMemo(() => G.ids.nextCode(structuredClone({ engineering: f.engineering, looms: f.looms }), 'loom'), [f]);
  return F(
    h('p', { className: 'glp-faint' }, 'Looms here are the same looms as the loom worksheets (route, stock and issued sheets live there). Member codes are given once and never renumbered. Wall-mounted XD boxes: all etherCON data cables of one XD are one loom and travel in one case.'),
    xdBad.length ? h('div', { className: 'gle-warn glp-row' }, `${xdBad.length} XD loom issue(s): ${xdBad.map((x) => x.title).join('; ')}.`, h('span', { className: 'glp-sp' }), h(Btn, { small: true, onClick: () => { const r = run('Apply the XD loom rule', (x) => G.looms.applyXdRule(x)); toast(`${r ?? 0} cable(s) joined their XD loom.`); } }, 'Apply XD rule')) : null,
    h('div', { className: 'gle-split' },
      h('div', null,
        h('h3', null, `Looms (${looms.length})`),
        looms.length ? h('table', { className: 'glp-table' },
          h('thead', null, h('tr', null, h('th', null, 'Loom'), h('th', null, 'Scope'), h('th', null, 'Cables'), h('th', null, 'Longest'), h('th', null, 'Case'))),
          h('tbody', null, looms.map((l) => h('tr', { key: l.id, 'data-sel': sel === l.id || undefined, onClick: () => setSel(l.id), style: { cursor: 'pointer' } },
            h('td', null, h('strong', null, l.code), l.name ? ` · ${l.name}` : '', l.xds.length ? F(' ', h(Pill, { tone: 'info', title: 'One loom per wall-mounted XD' }, l.xds.join(', '))) : null, l.issued ? h(Pill, { tone: 'ok' }, `issued ×${l.issued}`) : null),
            h('td', null, l.scope),
            h('td', null, l.count, l.other ? h('small', { className: 'glp-faint' }, ` +${l.other} other`) : null, l.missing ? h(Pill, { tone: 'bad' }, `${l.missing} missing`) : null),
            h('td', null, l.longest != null ? `${l.longest} ft` : '—'),
            h('td', { onClick: (e) => e.stopPropagation() }, h(Select, { value: l.caseId ?? '', 'aria-label': `Case for ${l.code}`, onChange: (v) => run(`Case for loom ${l.code}`, (x) => G.looms.setLoomCase(x, l.id, v || null)), options: [['', '— no case —'], ...cases] })))))) : h(Empty, { title: 'No looms yet' }, 'Tick cables on the right and create a loom.'),
        L && h(LoomDetail, { f, L, run, pick, setPick })),
      h('div', { className: 'gle-side' },
        h('h3', null, 'Cables not in a loom'),
        cand.length ? h('div', { className: 'gle-scroll gle-cand' }, cand.map((c) => {
          const xd = xdOfC(c);
          return h('label', { key: c.id, className: 'glp-row' }, h('input', { type: 'checkbox', checked: pick.has(c.id), onChange: () => togglePick(c.id) }),
            h('strong', null, c.cable_tag), h('span', { className: 'glp-dim' }, ` ${G.model.portName(f, c.source_port_id)} → ${G.model.portName(f, c.destination_port_id)}`),
            xd ? h(Pill, { tone: 'info', title: 'Ticking one ticks the whole XD' }, `${f.devices[xd].label} ×${groups.get(xd).length}`) : null);
        })) : h('p', { className: 'glp-faint' }, 'Every external cable is in a loom.'),
        h('div', { className: 'gle-form' },
          h('label', null, 'Code', h('input', { value: form.code, placeholder: nextCode, onChange: (e) => setForm({ ...form, code: e.target.value }) })),
          h('label', null, 'Name', h('input', { value: form.name, placeholder: 'e.g. Upstage data', onChange: (e) => setForm({ ...form, name: e.target.value }) })),
          h('label', null, 'Case', h(Select, { value: form.caseId, onChange: (v) => setForm({ ...form, caseId: v }), options: [['', '— no case —'], ...cases] }))),
        h('div', { className: 'glp-row' },
          h(Btn, { primary: true, small: true, disabled: !pick.size, onClick: create }, `New loom from ${pick.size} cable(s)`),
          L && h(Btn, { small: true, disabled: !pick.size, onClick: () => { const r = run(`Add to loom ${L.code}`, (x) => G.looms.addToLoom(x, L.id, [...pick])); if (r && !r.error) setPick(new Set()); } }, `Add to ${L.code}`)))));
}

function LoomDetail({ f, L, run }) {
  const [edit, setEdit] = useState(null);
  return h('div', { className: 'gle-card' },
    h('div', { className: 'glp-row' },
      h('h3', null, L.code, L.name ? ` · ${L.name}` : ''), h('span', { className: 'glp-sp' }),
      h(Link, { to: loomSheetHref(L.id), className: 'glp-btn', 'data-small': true }, 'Open worksheet (route, stock, issue)'),
      h(Btn, { small: true, onClick: () => setEdit({ code: L.code, name: L.name }) }, 'Rename'),
      h(Btn, { small: true, danger: true, disabled: !!L.issued, title: L.issued ? 'Issued looms are kept' : undefined, onClick: () => run(`Delete loom ${L.code}`, (x) => G.looms.deleteLoom(x, L.id)) }, 'Delete')),
    edit && h('div', { className: 'gle-form glp-row' },
      h('label', null, 'Code', h('input', { value: edit.code, disabled: !!L.issued, onChange: (e) => setEdit({ ...edit, code: e.target.value }) })),
      h('label', null, 'Name', h('input', { value: edit.name, onChange: (e) => setEdit({ ...edit, name: e.target.value }) })),
      h(Btn, { small: true, primary: true, onClick: () => { const r = run(`Rename loom ${L.code}`, (x) => G.looms.editLoom(x, L.id, edit)); if (r && !r.error) setEdit(null); } }, 'Save'),
      h(Btn, { small: true, onClick: () => setEdit(null) }, 'Cancel')),
    h('table', { className: 'glp-table' },
      h('thead', null, h('tr', null, h('th', null, 'Leg'), h('th', null, 'Cable'), h('th', null, 'From → To'), h('th', null, 'Length'), h('th', null, ''))),
      h('tbody', null, L.members.map(({ m, c }) => h('tr', { key: m.id },
        h('td', null, m.code ?? '—'),
        h('td', null, c ? h('strong', null, c.cable_tag) : h(Pill, { tone: 'bad' }, `${m.snap?.tag ?? '?'} missing`)),
        h('td', { className: 'glp-dim' }, c ? `${G.model.portName(f, c.source_port_id)} → ${G.model.portName(f, c.destination_port_id)}` : m.snap?.fromTxt ?? ''),
        h('td', null, c ? fmtLen(G.wiring.lengthFt(c)) : '—'),
        h('td', null, h(Btn, { small: true, onClick: () => run(`Remove from loom ${L.code}`, (x) => G.looms.removeFromLoom(x, L.id, m.ref.id)), title: G.looms.xdOf(f, c ?? {}) ? 'Removes the whole XD group' : undefined }, 'Remove')))))),
    L.other ? h('p', { className: 'glp-faint' }, `${L.other} breakout, motor or spare member(s) are managed on the worksheet.`) : null);
}

// ---------------------------------------------------------------- cases & truck

function Cases() {
  const f = useFile();
  const inv = useMemo(() => G.cases.inventory(f), [f]);
  const sum = useMemo(() => G.cases.packSummary(f), [f]);
  const [form, setForm] = useState({ name: '', code: '', w: '', d: '', h: '', lb: '', useCaddy: false });
  const [pick, setPick] = useState(() => new Set());
  const [into, setInto] = useState('');
  const cases = inv.cases.map((k) => [k.id, k.label]);
  const run = (label, fn) => tryCommit(label, fn, ['truck', 'signal', 'binder']);
  const toggle = (id) => setPick((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const where = (k) => (k.place ? `${k.place.truckName} · stack ${k.place.stack} · level ${k.place.level}` : 'not on a truck');
  return F(
    h('div', { className: 'glp-row gle-tools' },
      h(Stat, { n: `${sum.placed}/${sum.cases}`, label: 'cases on a truck' }), h(Stat, { n: `${sum.inCase}/${sum.external}`, label: 'external cables in a case' }), h(Stat, { n: sum.loomsNoCase, label: 'looms with no case' }),
      h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, onClick: () => download(`${f.show.name} pack list.csv`, G.cases.packCsv(f)) }, 'Export pack list CSV'),
      h(Link, { to: href('truck', 'pack'), className: 'glp-btn', 'data-small': true }, 'Pack the truck')),
    h('p', { className: 'glp-faint' }, 'Cases are the Truck pack\'s own cases; packing them onto a truck stays in Truck pack. Internal rack wiring travels in its rack. A cable in a loom goes in the loom\'s case.'),
    h('div', { className: 'gle-split' },
      h('div', null,
        h('h3', null, `Cases (${inv.cases.length})`),
        inv.cases.length ? inv.cases.map((k) => h('div', { key: k.id, className: 'gle-card', 'data-case': k.id },
          h('div', { className: 'glp-row' }, h('strong', null, k.label), h('span', { className: 'glp-dim' }, ` ${k.size.filter(Boolean).join(' × ')} in${k.lb ? ` · ${k.lb} lb` : ''}`), h('span', { className: 'glp-sp' }), h(Pill, { tone: k.place ? 'ok' : 'warn' }, where(k)),
            k.eng && !k.place && !k.cables.length && !k.looms.length ? h(Btn, { small: true, danger: true, onClick: () => run(`Delete case ${k.label}`, (x) => G.cases.deleteCase(x, k.id)) }, 'Delete') : null),
          k.looms.length ? h('div', null, 'Looms: ', k.looms.map((l) => h(Link, { key: l.id, to: q('looms', { tab: 'looms', loom: l.id }), className: 'glp-link' }, `${l.code} `))) : null,
          k.cables.length ? h('div', { className: 'glp-dim' }, `${k.cables.length} cable(s): ${k.cables.map((c) => c.tag).join(', ')}`) : !k.looms.length ? h('div', { className: 'glp-faint' }, 'Empty') : null)) : h(Empty, { title: 'No cases yet' }, 'Add a cable case on the right, or in Truck pack.'),
        inv.orphans.length ? h('p', { className: 'gle-warn' }, `${inv.orphans.length} cable(s) point at a case that is gone: ${inv.orphans.map((c) => c.tag).join(', ')}.`) : null),
      h('div', { className: 'gle-side' },
        h('h3', null, `External cables in no case (${inv.loose.length})`),
        inv.loose.length ? F(
          h('div', { className: 'gle-scroll gle-cand' }, inv.loose.map((c) => h('label', { key: c.id, className: 'glp-row' }, h('input', { type: 'checkbox', checked: pick.has(c.id), onChange: () => toggle(c.id) }), h('strong', null, c.tag), c.loom ? h(Pill, { tone: 'info' }, `loom ${c.loom}`) : null))),
          h('div', { className: 'glp-row' }, h(Select, { value: into, onChange: setInto, 'aria-label': 'Case', options: [['', '— pick a case —'], ...cases] }),
            h(Btn, { small: true, primary: true, disabled: !pick.size || !into, onClick: () => { const r = run('Put cables in a case', (x) => G.cases.setCableCase(x, [...pick], into)); if (r && !r.error) { toast(`${r.changed.length} cable(s) in the case${r.skipped.length ? `; ${r.skipped.length} travel with their loom (${r.skipped.map((s) => s.tag).join(', ')})` : ''}.`); setPick(new Set()); } } }, `Put ${pick.size} in case`))) : h('p', { className: 'glp-faint' }, 'Every external cable is in a case.'),
        h('h3', null, 'New cable case'),
        h('div', { className: 'gle-form' },
          h('label', null, 'Name', h('input', { value: form.name, placeholder: 'e.g. Upstage cable', onChange: (e) => setForm({ ...form, name: e.target.value }) })),
          h('label', null, 'Code', h('input', { value: form.code, placeholder: 'next CASE number', onChange: (e) => setForm({ ...form, code: e.target.value }) })),
          h('label', { className: 'glp-row' }, h('input', { type: 'checkbox', checked: form.useCaddy, onChange: (e) => setForm({ ...form, useCaddy: e.target.checked }) }), `App caddy size (${G.cases.CADDY.w} × ${G.cases.CADDY.d} × ${G.cases.CADDY.h} in, ${G.cases.CADDY.lb} lb)`),
          !form.useCaddy && F(
            h('label', null, 'W in', h('input', { type: 'number', min: 1, value: form.w, onChange: (e) => setForm({ ...form, w: e.target.value }) })),
            h('label', null, 'D in', h('input', { type: 'number', min: 1, value: form.d, onChange: (e) => setForm({ ...form, d: e.target.value }) })),
            h('label', null, 'H in', h('input', { type: 'number', min: 1, value: form.h, onChange: (e) => setForm({ ...form, h: e.target.value }) })),
            h('label', null, 'Weight lb', h('input', { type: 'number', min: 0, value: form.lb, placeholder: 'optional', onChange: (e) => setForm({ ...form, lb: e.target.value }) })))),
        h(Btn, { small: true, primary: true, onClick: () => { const r = run(`New case ${form.name}`, (x) => G.cases.createCase(x, form)); if (r && !r.error) { toast(`Case ${r.code} added. Pack it onto a truck in Truck pack.`); setForm({ name: '', code: '', w: '', d: '', h: '', lb: '', useCaddy: false }); } } }, 'Add case'))));
}
