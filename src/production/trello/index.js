// Trello shortcuts for show builds. GENLOCK stays the source of truth: this module only reads the
// show file and writes text. It never changes show data, never holds a Trello credential, and
// never creates a card. A draft is copied and pasted into Trello by the person.
//
// The workflow cards live on the GENLOCK Show Build board. Their links are not known to the app
// until someone links them (Trello panel → Link workflow cards); until then "open the workflow
// card" opens the board and names the card to pick.

import { rackCode, portLocation, vals } from '../eng/model.js';

export const BOARD_URL = 'https://trello.com/b/c6OBa1V9/genlock-show-build';
export const BOARD_NAME = 'GENLOCK Show Build';

/** Workflow cards on the board, in board order. `hint` is what the card coordinates. */
export const WORKFLOW = [
  { key: 'intake', name: 'Show intake', hint: 'show information, dates, venue, production scope' },
  { key: 'systems', name: 'Systems & equipment', hint: 'departments, systems, equipment lists, RentalWorks, shared resources, power' },
  { key: 'screens', name: 'LED screens', hint: 'walls, tiles, processors, XD, pixel maps, screen review' },
  { key: 'ppu', name: 'Cameras, PPU & racks', hint: 'camera chains, switching, engineering, servers, racks' },
  { key: 'signal', name: 'Signal & reference', hint: 'signal flow, connections, sync and reference, trace' },
  { key: 'cables', name: 'Cables & looms', hint: 'cable schedule, worklist, lengths, looms, labels' },
  { key: 'venue', name: 'Venue deployment', hint: 'placement, routes, deployment checks' },
  { key: 'truck', name: 'Truck pack', hint: 'cases, case contents, truck pack' },
  { key: 'release', name: 'Crew release', hint: 'show binder, revisions, crew patch, release' },
];
export const workflow = (key) => WORKFLOW.find((w) => w.key === key) ?? null;

/** A Trello card link, as pasted: https://trello.com/c/<shortLink>[/<slug>]. Anything else is refused. */
export function cleanCardUrl(s) {
  const m = String(s ?? '').trim().match(/^https:\/\/trello\.com\/c\/([A-Za-z0-9]{6,12})(\/[A-Za-z0-9\-_%.]*)?\/?(?:[?#].*)?$/);
  return m ? `https://trello.com/c/${m[1]}${m[2] ?? ''}` : null;
}

/** Where "open the workflow card" goes: the linked card, else the board with the card to pick named. */
export function cardTarget(key, links = {}) {
  const w = workflow(key);
  const url = w && cleanCardUrl(links[key]);
  if (url) return { url, exact: true, card: w.name };
  return { url: BOARD_URL, exact: false, card: w?.name ?? null };
}

// ------------------------------------------------------------------ disciplines

const SIGNAL_WORDS = /\b(reference|genlock|sync|tri-?level|black ?burst|signal flow|format|frame rate|timecode|routing|router|trace|sdi|hdmi|st ?2110|dante)\b/i;
const CABLE_WORDS = /\b(cable|loom|length|stock|homerun|fibre|fiber|etherCON|socapex|label|worklist|run[s]?)\b/i;
const PPU_WORDS = /\b(camera|ccu|ppu|switcher|engineering|server|rack|ru\b)/i;
const EQUIP_WORDS = /\b(equipment|gear|quote|supply|inventory|rentalworks|package|distro|power)\b/i;

/** Workflow card for a page, by its route (path after #). null when the page spans disciplines. */
export function disciplineForRoute(path) {
  const p = String(path ?? '').replace(/^#/, '').split('?')[0];
  const [, tool = '', view = ''] = p.split('/');
  if (!tool) return null;
  if (tool === 'led') return 'screens';
  if (tool === 'racks' || tool === 'ppu' || tool === 'servers') return 'ppu';
  if (tool === 'signal' || tool === 'cables') return /^(flow|plan|reference|sync|summary|overview|trace)$/.test(view) ? 'signal' : 'cables';
  if (tool === 'venue') return 'venue';
  if (tool === 'truck') return 'truck';
  if (tool === 'binder') return 'release';
  if (tool === 'planning') return 'systems';
  if (tool === 'production') {
    return {
      screens: 'screens', rigging: 'screens',
      cameras: 'ppu', switching: 'ppu', engineering: 'ppu', servers: 'ppu', rack: 'ppu', patch: 'ppu',
      cabling: 'cables', looms: 'cables', exports: 'cables', scan: 'cables',
      flow: 'signal', trace: 'signal', connections: 'signal',
      info: 'intake', scope: 'intake', templates: 'intake',
      equipment: 'systems', shared: 'systems', rentalworks: 'systems', power: 'systems', add: 'systems', pm: 'systems',
      readiness: 'release', crew: 'release', revisions: 'release',
    }[view] ?? null;
  }
  return null;
}

/** Workflow card for a GENLOCK check (the bundle's issue shape: section, text, where, href, sev, kind). */
export function disciplineForIssue(it) {
  if (!it) return null;
  const text = `${it.text ?? ''} ${it.where ?? ''}`;
  const sec = it.section;
  if (sec === 'screens') return 'screens';
  if (sec === 'venue') return 'venue';
  if (sec === 'truck') return 'truck';
  if (sec === 'binder') return 'release';
  if (sec === 'racks') return SIGNAL_WORDS.test(text) ? 'signal' : 'ppu';
  if (sec === 'cables') return SIGNAL_WORDS.test(text) && !CABLE_WORDS.test(text) ? 'signal' : 'cables';
  if (sec === 'planning') return EQUIP_WORDS.test(text) ? 'systems' : PPU_WORDS.test(text) ? 'ppu' : 'intake';
  return disciplineForRoute(it.href) ?? null;
}

// ------------------------------------------------------------------ show context

/** Show name and what GENLOCK records as its current revision. Nothing else from the show. */
export function showContext(f) {
  const rev = (f?.engineering?.revisions ?? []).at(-1) ?? null;
  const binder = f?.binder?.version ? `binder ${f.binder.version}` : null;
  return {
    id: f?.show?.id ?? '',
    name: f?.show?.name ?? 'Untitled show',
    revision: rev ? `${rev.label} (${rev.kind ?? 'engineering'}, issued ${String(rev.issuedAt ?? '').slice(0, 10)})` : binder ? `No engineering revision issued · ${binder}` : 'No revision issued',
  };
}

/** Full link to a GENLOCK route. `base` is the app's address (the part before #). */
export function recordLink(base, path) {
  const p = String(path ?? '/').replace(/^#/, '');
  return `${String(base ?? '').replace(/#.*$/, '')}#${p.startsWith('/') ? p : `/${p}`}`;
}

/** The record a check is about, when the check names one. */
export function issueRecord(f, it) {
  const pick = (kind, id, name) => ({ kind, id, key: `${kind}:${id}`, name: name ?? id });
  if (it?.wallId && f?.ledWalls?.[it.wallId]) return pick('screen', it.wallId, f.ledWalls[it.wallId].name);
  if (it?.rackId && f?.racks?.[it.rackId]) return pick('rack', it.rackId, rackCode(f.racks[it.rackId]) + ' ' + (f.racks[it.rackId].name ?? ''));
  if (it?.cableId && f?.cables?.[it.cableId]) return pick('cable', it.cableId, f.cables[it.cableId].cable_tag);
  if (it?.deviceId && f?.devices?.[it.deviceId]) return pick('device', it.deviceId, f.devices[it.deviceId].label);
  return { kind: 'check', id: String(it?.id ?? ''), key: `check:${it?.id ?? ''}`, name: null };
}

const SEV = (it) => (it?.sev === 'block' || it?.severity === 'fail' ? (it?.kind === 'handoff' ? 'Blocks crew handoff' : 'Blocks planning') : it?.sev === 'warn' || it?.severity === 'warn' ? 'Warning' : it?.sev ?? it?.severity ?? 'Open');
const clip = (s, n) => { const t = String(s ?? '').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1)}…` : t; };

/**
 * A follow-up draft from a GENLOCK check.
 * @param f show file · @param it check · @param opts { base: app address, why: the check's "why" line }
 */
export function draftFromIssue(f, it, { base = '', why = '' } = {}) {
  const S = showContext(f);
  const key = disciplineForIssue(it);
  const rec = issueRecord(f, it);
  const link = recordLink(base, it?.href || '/');
  const where = it?.where ? String(it.where) : '';
  return {
    kind: 'followup',
    discipline: key,
    recordKey: rec.key,
    title: clip(`${rec.name ? `${rec.name} · ` : ''}${it?.text ?? 'GENLOCK check'}`, 120),
    fields: {
      show: S.name,
      revision: S.revision,
      discipline: workflow(key)?.name ?? 'Not mapped (pick a card on the board)',
      status: SEV(it),
      record: `${rec.kind}${rec.name ? ` ${rec.name}` : ''} · ${rec.id || 'no id'}`,
      link,
      summary: [it?.text, where].filter(Boolean).join('\n'),
      expected: `GENLOCK no longer raises this check${why ? `. ${why}` : '.'}`,
      evidence: link,
    },
  };
}

/** A follow-up draft about the page you are on (no single check selected). */
export function draftFromPage(f, { path = '/', title = '', base = '' } = {}) {
  const S = showContext(f);
  const key = disciplineForRoute(path);
  const link = recordLink(base, path);
  return {
    kind: 'followup',
    discipline: key,
    recordKey: `page:${String(path).split('?')[0]}`,
    title: clip(`Follow-up: ${title || String(path).split('?')[0]}`, 120),
    fields: {
      show: S.name,
      revision: S.revision,
      discipline: workflow(key)?.name ?? 'Not mapped (pick a card on the board)',
      status: 'Open',
      record: `page ${String(path).split('?')[0]}`,
      link,
      summary: '',
      expected: '',
      evidence: link,
    },
  };
}

const LABELS = { show: 'Show', revision: 'Revision', discipline: 'Discipline', status: 'Status', record: 'GENLOCK record', link: 'GENLOCK link', owner: 'Owner', approval: 'Approval' };

/** The draft as one block of text, ready to paste into a Trello card (title on the first line). */
export function draftText(d) {
  const F = d.fields ?? {};
  const head = Object.keys(LABELS).filter((k) => F[k] != null && F[k] !== '').map((k) => `**${LABELS[k]}:** ${F[k]}`);
  const sec = (name, body) => (body ? [``, `**${name}**`, String(body)] : []);
  return [
    d.title,
    '',
    d.kind === 'recipe'
      ? '_DRAFT configuration recipe from GENLOCK. A reference only: it is not an active GENLOCK configuration and is never applied to a show automatically._'
      : '_DRAFT follow-up from GENLOCK. GENLOCK stays the source of truth for the show configuration and technical records._',
    '',
    ...head,
    ...sec('Summary', F.summary),
    ...sec('Expected result', F.expected),
    ...(d.kind === 'recipe' ? sec('Configuration', (d.lines ?? []).map((l) => `- ${l}`).join('\n')) : []),
    ...sec('Source / evidence', F.evidence),
  ].join('\n');
}

// ------------------------------------------------------------------ configuration recipes

const NR = 'not recorded in GENLOCK';
const prof = (f, id) => (id ? f.gearProfiles?.[id] : null) ?? null;
const specRow = (p, name) => (p?.rows ?? []).find((r) => r[0] === name)?.[1] ?? null;
const devLabel = (f, id) => f.devices?.[id]?.label ?? null;
const portName = (f, pid) => { const p = f.ports?.[pid]; return p ? `${devLabel(f, p.deviceId) ?? '?'} ${p.label}` : null; };
const uniq = (a) => [...new Set(a.filter(Boolean))];

/** Records a recipe can be saved from. */
export function recipeSources(f) {
  const P = f.production ?? {};
  const pk = vals(P.systems).filter((s) => !s.removed && !s.archived && ['cameras', 'switching', 'engineering', 'servers'].includes(s.dept));
  return [
    ...vals(f.ledWalls).map((w) => ({ kind: 'screen', id: w.id, label: `Screen · ${w.name}` })),
    ...vals(f.racks).map((r) => ({ kind: 'rack', id: r.id, label: `Rack · ${rackCode(r)} ${r.name ?? ''}`.trim() })),
    ...pk.map((s) => ({ kind: 'package', id: s.id, label: `Package · ${s.name}` })),
    ...vals(f.looms).map((l) => ({ kind: 'loom', id: l.id, label: `Loom · ${l.code}${l.name ? ` ${l.name}` : ''}` })),
  ];
}

function openChecks(issues, match) {
  const mine = (issues ?? []).filter(match);
  const b = mine.filter((i) => i.sev === 'block' || i.severity === 'fail').length;
  return { b, w: mine.length - b, text: mine.length ? `${b} blocking, ${mine.length - b} warning check${mine.length - b === 1 ? '' : 's'} open in GENLOCK` : 'No open GENLOCK checks' };
}

function screenLines(f, w) {
  const p = prof(f, w.tileProfileId);
  const L = [];
  L.push(`Cabinet model: ${p ? `${p.name}${p.est ? ' (spec marked estimated in GENLOCK)' : ''}` : `${w.tileProfileId ?? 'none'} (${NR})`}`);
  const pitch = specRow(p, 'Pitch');
  if (pitch) L.push(`Pixel pitch: ${pitch}`);
  L.push(`Grid: ${w.cols} × ${w.rows} cabinets (${w.cols * w.rows})`);
  const px = String(specRow(p, 'Pixels') ?? '').match(/(\d+)\s*[×x]\s*(\d+)/);
  L.push(px ? `Pixel canvas: ${w.cols * Number(px[1])} × ${w.rows * Number(px[2])} px (${px[1]} × ${px[2]} per cabinet)` : `Pixel canvas: ${NR} (no cabinet pixel count)`);
  const o = w.output ?? {};
  L.push(o.canvasW ? `Output canvas: ${o.canvasW} × ${o.canvasH}${o.canvasX != null ? ` at ${o.canvasX},${o.canvasY}` : ''}${o.canvasName ? ` · ${o.canvasName}` : ''}` : `Output canvas: ${NR}`);
  const D = w.data ?? {};
  const strings = D.strings ?? [];
  const xdIds = uniq(strings.map((s) => f.ports?.[s.xdPortId]?.deviceId));
  const procPorts = Object.entries(D.fibre ?? {}).map(([xd, pp]) => `${devLabel(f, xd) ?? 'XD'} ← ${portName(f, pp) ?? 'processor port not set'}`);
  L.push(strings.length ? `Data: ${strings.length} string${strings.length === 1 ? '' : 's'} across ${xdIds.length || D.xdCount || '?'} XD${D.pxPerPort ? ` · ${Number(D.pxPerPort).toLocaleString('en-US')} px per port` : ''}${D.confirmed ? ' · data plan confirmed' : ' · data plan not confirmed'}` : `Data: ${NR}`);
  if (procPorts.length) L.push(`Processor / output allocation: ${procPorts.join('; ')}`);
  else L.push(`Processor / output allocation: ${NR}`);
  const xdPlace = xdIds.map((id) => { const d = f.devices[id]; return `${d.label} (${[d.mount ? `${d.mount} mount` : null, d.zone ?? null, d.rack ? `rack ${rackCode(f.racks?.[d.rack.rackId] ?? {})} U${d.rack.ru}` : null].filter(Boolean).join(', ') || 'placement not recorded'})`; });
  L.push(xdPlace.length ? `XD placement: ${xdPlace.join('; ')}` : `XD placement: ${NR}`);
  const P = w.power ?? {};
  const hr = (P.breakouts ?? []).map((b) => `${b.homerunTag ?? '?'}${b.distroPortId ? ` → ${portName(f, b.distroPortId) ?? 'distro port'}` : ' (distro port not set)'}`);
  L.push(P.circuits?.length || hr.length ? `Power: ${P.circuits?.length ?? '?'} circuits${P.tilesPerCircuit ? ` · ${P.tilesPerCircuit} cabinets per circuit` : ''}${P.volts ? ` · ${P.volts} V` : ''}${P.breakerAmps ? ` · ${P.breakerAmps} A breakers` : ''}${hr.length ? ` · homeruns ${hr.join(', ')}` : ''}` : `Power: ${NR}`);
  const looms = vals(f.looms).filter((l) => l.scope?.wallId === w.id).map((l) => l.code);
  if (looms.length) L.push(`Looms: ${looms.join(', ')}`);
  if (p && (p.w || p.lb)) L.push(`Per cabinet (library${p.est ? ', estimated' : ''}): ${p.w ? `${p.w} W max` : ''}${p.w && p.lb ? ' · ' : ''}${p.lb ? `${p.lb} lb` : ''}`);
  return L;
}

function rackLines(f, r) {
  const devs = vals(f.devices).filter((d) => d.rack?.rackId === r.id).sort((a, b) => (b.rack.ru ?? 0) - (a.rack.ru ?? 0));
  const L = [`Rack: ${rackCode(r)} · ${r.ru} RU${r.caseProfile ? ` · ${r.caseProfile}` : ''}${r.zone ? ` · zone ${r.zone}` : ''}`];
  L.push(devs.length ? `Contents (${devs.length}):` : `Contents: no devices placed in GENLOCK`);
  for (const d of devs) { const p = prof(f, d.profileId); L.push(`  U${d.rack.ru}${d.rack.side && d.rack.side !== 'front' ? ` ${d.rack.side}` : ''} · ${d.label}${p ? ` · ${p.name}${p.est ? ' (estimated spec)' : ''}` : ''}`); }
  const ids = new Set(devs.map((d) => d.id));
  const ports = new Set(vals(f.ports).filter((p) => ids.has(p.deviceId)).map((p) => p.id));
  const cab = vals(f.cables).filter((c) => ports.has(c.source_port_id) || ports.has(c.destination_port_id));
  L.push(`Signal references: ${cab.length} cable${cab.length === 1 ? '' : 's'} in GENLOCK touch this rack${cab.length ? ` (${cab.slice(0, 8).map((c) => c.cable_tag).join(', ')}${cab.length > 8 ? ', …' : ''})` : ''}`);
  return L;
}

function packageLines(f, s) {
  const items = vals(f.production?.equipment).filter((e) => !e.removed && !e.archived && (e.ownerSystem === s.id || (e.associated ?? []).some((a) => a.systemId === s.id)));
  const L = [`System: ${s.name} · department ${s.dept} · type ${s.type ?? NR}`];
  L.push(items.length ? `Equipment (${items.length} lines):` : 'Equipment: no lines in GENLOCK');
  for (const e of items) {
    const q = e.override?.qty ?? e.qty ?? 0;
    const model = [e.manufacturer, e.model].filter(Boolean).join(' ');
    L.push(`  ${q} × ${e.name}${model && model !== e.name ? ` (${model})` : ''} · role ${e.role ?? NR}${e.status && e.status !== 'confirmed' ? ` · ${e.status}` : ''}${e.override ? ' · quantity overridden' : ''}`);
  }
  const racks = uniq(items.map((e) => e.legacy?.deviceId && f.devices?.[e.legacy.deviceId]?.rack?.rackId).filter(Boolean)).map((id) => rackCode(f.racks[id] ?? {}));
  if (racks.length) L.push(`Rack references: ${racks.join(', ')}`);
  return L;
}

function loomLines(f, l) {
  const members = vals(l.members).filter((m) => m.ref?.kind === 'cable').map((m) => f.cables?.[m.ref.id]).filter(Boolean);
  const L = [`Loom: ${l.code}${l.name ? ` · ${l.name}` : ''}${l.dept ? ` · ${l.dept}` : ''}`];
  L.push(`Legs: ${members.length}`);
  for (const c of members.slice(0, 40)) {
    const ft = c.length_feet != null ? `${c.length_feet} ft${c.length_est || c.length_source === 'estimate' ? ' (estimate)' : ''}` : 'length not set';
    L.push(`  ${c.cable_tag} · ${c.cable_type_model ?? 'type not set'} · ${ft} · ${portLocation(f, c.source_port_id)} → ${portLocation(f, c.destination_port_id)}`);
  }
  if (members.length > 40) L.push(`  … ${members.length - 40} more legs in GENLOCK`);
  const kase = l.caseId ? (f.truck?.cases ?? []).find((k) => k.id === l.caseId) : null;
  L.push(`Case: ${kase ? kase.code ?? kase.name ?? kase.id : 'not cased in GENLOCK'}`);
  return L;
}

/**
 * A configuration recipe draft for a screen, rack, gear package or loom. Read-only: it describes
 * what GENLOCK holds now and marks what GENLOCK does not record.
 */
export function recipeDraft(f, src, { base = '', issues = [], owner = '' } = {}) {
  const S = showContext(f);
  let rec, lines, key, path, approval, name;
  if (src.kind === 'screen') {
    rec = f.ledWalls?.[src.id];
    if (!rec) return null;
    name = rec.name; key = 'screens'; path = `/led/wall?screen=${rec.id}`;
    lines = screenLines(f, rec);
    approval = openChecks(issues, (i) => i.wallId === rec.id).text;
  } else if (src.kind === 'rack') {
    rec = f.racks?.[src.id];
    if (!rec) return null;
    name = `${rackCode(rec)} ${rec.name ?? ''}`.trim(); key = 'ppu'; path = `/production/rack?r=${rec.id}`;
    lines = rackLines(f, rec);
    approval = openChecks(issues, (i) => i.rackId === rec.id || String(i.text ?? '').includes(rec.name)).text;
  } else if (src.kind === 'package') {
    rec = f.production?.systems?.[src.id];
    if (!rec) return null;
    name = rec.name; key = 'ppu'; path = `/production/${rec.dept}`;
    lines = packageLines(f, rec);
    approval = openChecks(issues, (i) => String(i.text ?? '').includes(rec.name)).text;
  } else if (src.kind === 'loom') {
    rec = f.looms?.[src.id];
    if (!rec) return null;
    name = `${rec.code}${rec.name ? ` ${rec.name}` : ''}`; key = 'cables'; path = `/production/looms?tab=looms&loom=${rec.id}`;
    lines = loomLines(f, rec);
    approval = openChecks(issues, (i) => String(i.text ?? '').includes(rec.code)).text;
  } else return null;
  const link = recordLink(base, path);
  return {
    kind: 'recipe',
    discipline: key,
    recordKey: `${src.kind}:${src.id}`,
    title: clip(`Recipe: ${name} (${workflow(key).name})`, 120),
    lines,
    fields: {
      show: S.name,
      revision: S.revision,
      discipline: workflow(key).name,
      record: `${src.kind} ${name} · ${src.id}`,
      link,
      owner: owner || NR,
      approval: `${approval}. Approval is not recorded in GENLOCK: confirm it on the Trello card.`,
      summary: `Configuration as GENLOCK holds it now. Unknown values say "${NR}"; library values marked estimated are not confirmed.`,
      evidence: link,
    },
  };
}

// ------------------------------------------------------------------ cards already made

/** Card links people recorded after creating a card, kept per show and record (not in the show file). */
export function linkedCard(store, showId, recordKey) {
  return cleanCardUrl(store?.[showId]?.[recordKey]?.url) ? store[showId][recordKey] : null;
}
export function withLinkedCard(store, showId, recordKey, url, title = '') {
  const u = cleanCardUrl(url);
  if (!u) return null;
  return { ...store, [showId]: { ...(store?.[showId] ?? {}), [recordKey]: { url: u, title, at: new Date().toISOString() } } };
}
