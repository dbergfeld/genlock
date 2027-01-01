// Builds the Lite-BMD rack packages for Racks › + Add to show › Import, and the port schedule.
//
//   node tools/lite-bmd/build.mjs        writes imports/lite-bmd/*
//
// Sources, strongest first. Every device says which one its ports came from (`basis`):
//   sheet    Fuse Systems Tech Specs: router size, rear-panel IN/OUT counts, switcher, decks, chains
//   drawing  Lite-BMD 28U elevation (18 Nov 2026), as held in the app: what is where, front and rear
//   maker    manufacturer's published specs (or the app's own record, which cites them)
//   confirm  the model or connector is not documented: a planning figure to check on the rack
// Where the sheet and the drawing disagree the device comes in unracked; nothing is squeezed in.
// No internal wiring and no power feeds are created: neither is documented.
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRack, addDevice } from '../../src/production/eng/racks.js';
import { createPanel, updateConnector, rebuild } from '../../src/production/eng/patch.js';
import { capturePackage } from '../../src/production/eng/addto.js';
import { csv } from '../../src/production/eng/files.js';

const RU = 28;
const SAVED = '2027-01-01T00:00:00.000Z';
export const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'imports', 'lite-bmd');

// ---------------------------------------------------------------- ports: [label, dir, connector, signal]
const seq = (n, label, dir, conn, sig) => Array.from({ length: n }, (_, i) => [`${label} ${i + 1}`, dir, conn, sig]);
const ac = (label = 'AC in') => [label, 'in', 'IEC C14', 'POWER'];
const acAB = [ac('AC in A'), ac('AC in B')];
const refIn = ['Ref in', 'in', 'BNC', 'REF'];
const refLoop = ['Ref loop out', 'out', 'BNC', 'REF'];
const eth = (label = 'Ethernet') => [label, 'bidi', 'RJ45', 'NETWORK'];
const router = (n) => [...seq(n, 'In', 'in', 'BNC', 'SDI'), refIn, ...seq(n, 'Out', 'out', 'BNC', 'SDI'), refLoop, eth()];

const DEF = {
  monitor: { name: 'Rack monitor 6 RU (model to confirm)', kind: 'rackmon', cat: 'Record & monitoring', ru: 6, basis: 'confirm', ports: [['SDI in', 'in', 'BNC', 'SDI'], ['SDI loop out', 'out', 'BNC', 'SDI'], eth(), ac()], note: 'Drawing says only "Rack monitor". Loop, network and AC inlet to confirm.' },
  audio: { name: 'Blackmagic Audio Monitor 12G', kind: 'audiomon', cat: 'Record & monitoring', ru: 1, w: 55, basis: 'confirm', ports: [['SDI in', 'in', 'BNC', 'SDI'], ['Analog in L', 'in', 'XLR 3', 'AUDIO'], ['Analog in R', 'in', 'XLR 3', 'AUDIO'], ['AES in', 'in', 'XLR 3', 'AUDIO'], ['SDI loop out', 'out', 'BNC', 'SDI'], ['HDMI out', 'out', 'HDMI', 'HDMI'], eth(), ac()], note: 'Ports are the published Audio Monitor 12G G3. The drawing says only "Audio monitor": confirm the model.' },
  hub40: { name: 'Blackmagic Smart Videohub 40x40', kind: 'router', cat: 'Routing', ru: 2, io: [40, 40], basis: 'sheet', ports: [...router(40), ac()], note: '40x router per the tech sheet; drawn as the legacy Smart Videohub 40x40. Confirm generation (6G or 12G).' },
  hub80: { name: 'Blackmagic Videohub 80x80 12G', kind: 'router', cat: 'Routing', ru: 4, w: 92, io: [80, 80], psu: 'Dual', basis: 'sheet', ports: [...router(80), ...acAB], note: '80x router per the tech sheet; ports, 4 RU, 92 W and two AC supplies as published. The drawing shows a 2 RU 40x40 in its place.' },
  behringer: { name: 'Behringer ULTRALINK PRO MX882', kind: 'audioconv', cat: 'Comms', ru: 1, w: 15, basis: 'confirm', ports: [['Main in L', 'in', 'XLR 3', 'AUDIO'], ['Main in R', 'in', 'XLR 3', 'AUDIO'], ...seq(6, 'Ch in', 'in', 'XLR 3', 'AUDIO').map((p, i) => (i < 4 ? p : [p[0], p[1], '1/4" TRS', p[3]])), ['Main out L', 'out', 'XLR 3', 'AUDIO'], ['Main out R', 'out', 'XLR 3', 'AUDIO'], ...seq(6, 'Ch out', 'out', 'XLR 3', 'AUDIO').map((p, i) => (i < 4 ? p : [p[0], p[1], '1/4" TRS', p[3]])), ac()], note: 'Drawing says "Behringer 8-channel"; ports are the app record for the MX882.' },
  leader: { name: 'Leader LV5350 waveform monitor', kind: 'rackmon', cat: 'Record & monitoring', ru: 3, width: 0.5, w: 60, basis: 'maker', ports: [...seq(2, 'SDI in', 'in', 'BNC', 'SDI'), ...seq(2, 'Ext ref (loop)', 'bidi', 'BNC', 'REF'), ...seq(2, 'SDI out', 'out', 'BNC', 'SDI'), eth(), ['DC in 10-18V', 'in', 'Custom', 'POWER']], note: 'Runs on DC: needs its external mains adapter.' },
  buttons: { name: 'Videohub button panel (model to confirm)', kind: 'buttons', cat: 'Routing', ru: 1, basis: 'confirm', ports: [eth('Ethernet in (PoE)'), eth('Ethernet out')], note: 'Ports are the app record for the Videohub Smart Control Pro. Powered by PoE, so the switch port must supply it.' },
  rop: { name: 'Four-ROP tray', kind: 'shelf', cat: 'Rack hardware', ru: 3, basis: 'confirm', ports: seq(4, 'ROP remote', 'bidi', 'Multipin', 'CONTROL'), note: 'One remote cable per ROP to its CCU. Connector to confirm.' },
  ctrl: { name: 'Switcher control panel (model to confirm)', kind: 'switcher', cat: 'Switching', ru: 1, basis: 'confirm', ports: [eth(), ac()], note: 'Drawn as 1 RU. The Constellation 8K has its own panel built in, so this may be the switcher itself drawn at the wrong height.' },
  atem8k: { name: 'Blackmagic ATEM Constellation 8K', kind: 'switcher', cat: 'Switching', ru: 2, psu: 'Dual', basis: 'sheet', ports: [...seq(40, 'SDI in', 'in', 'BNC', 'SDI'), refIn, ['MADI in', 'in', 'BNC', 'AUDIO'], ...seq(24, 'SDI out', 'out', 'BNC', 'SDI'), ['MADI out', 'out', 'BNC', 'AUDIO'], eth(), ['RS-422 remote', 'bidi', 'D-sub', 'CONTROL'], ...acAB], note: '4 M/E per the tech sheet. 40 in, 24 out, 2 RU and two AC supplies as published. In 8K mode connectors work in groups of four.' },
  atemhd: { name: 'Blackmagic ATEM 2 M/E Constellation HD', kind: 'switcher', cat: 'Switching', ru: 1, basis: 'sheet', ports: [...seq(20, 'SDI in', 'in', 'BNC', 'SDI'), refIn, ...seq(2, 'Analog in', 'in', '1/4" TRS', 'AUDIO'), ...seq(12, 'SDI out', 'out', 'BNC', 'SDI'), ...seq(2, 'Multiview', 'out', 'BNC', 'SDI'), eth(), ac()], note: 'HD Constellation 2 M/E per the tech sheet. Placed where the drawing has a 1 RU "Switcher control panel", because its panel is built in. Separate multiview connectors to confirm.' },
  ccu: { name: 'CCU · Panasonic AK-UCU600', kind: 'ccu', cat: 'Cameras', ru: 2, w: 500, lb: 19.6, basis: 'confirm', ports: [['Camera fiber', 'bidi', 'SMPTE 311', 'FIBER'], ...seq(4, 'Return', 'in', 'BNC', 'SDI'), ['Prompter', 'in', 'BNC', 'SDI'], refIn, ...seq(2, '12G-SDI out', 'out', 'BNC', 'SDI'), ...seq(5, '3G-SDI out', 'out', 'BNC', 'SDI'), ['HD-SDI out / PM', 'out', 'BNC', 'SDI'], ['ROP remote', 'bidi', 'Multipin', 'CONTROL'], ['Comm / tally', 'bidi', 'Multipin', 'INTERCOM'], eth('LAN'), eth('LAN trunk'), ac()], note: 'The drawing says only "CCU". The AK-UCU600 is the CCU on the Lite-BMD-HD1 order; swap the definition if the show carries another. 500 W includes the camera head.' },
  opengear: { name: 'openGear 3.0 frame 2 RU', kind: 'cardframe', cat: 'Fiber/Copper', ru: 2, psu: 'Dual', basis: 'confirm', ports: [...seq(2, 'Frame ref (loop)', 'bidi', 'BNC', 'REF'), eth(), ...acAB], note: 'Card load is not documented, so card connectors are not listed. Frame reference count and second supply to confirm.' },
  pdu: { name: 'Power manager 1 RU (model to confirm)', kind: 'pdu', cat: 'Power', ru: 1, basis: 'confirm', ports: [['AC in (supply)', 'in', 'Custom', 'POWER']], note: 'Inlet type, rating and outlet count are not documented. Enter them in the rack Power tab, then assign feeds.' },
  net: { name: 'NETGEAR 24-port switch (model to confirm)', kind: 'netsw', cat: 'Network', ru: 1, basis: 'confirm', ports: [...seq(24, 'Port', 'bidi', 'RJ45', 'NETWORK'), ac()], note: 'Model, PoE and uplink/SFP ports are not documented.' },
  tally: { name: 'GPI / tally / converter tray', kind: 'converter', cat: 'Rack hardware', ru: 1, basis: 'confirm', ports: [], note: 'Contents are not documented, so no ports are listed.' },
  rts: { name: 'RTS power supply (model to confirm)', kind: 'comms', cat: 'Comms', ru: 1, width: 0.5, basis: 'confirm', ports: [ac()], note: 'The system is RTS 2-wire, 4-wire capable. Party-line connectors are not documented.' },
  mv4: { name: 'Blackmagic MultiView 4', kind: 'controller', cat: 'Record & monitoring', ru: 1, width: 0.33, w: 16, lb: 1.28, basis: 'maker', ports: [...seq(4, 'SDI in', 'in', 'BNC', 'SDI'), ...seq(4, 'SDI loop out', 'out', 'BNC', 'SDI'), ['HD/UHD out', 'out', 'BNC', 'SDI'], ['HDMI out', 'out', 'HDMI', 'HDMI'], eth('Ethernet (PoE+)'), ac()], note: 'Runs on AC or PoE+.' },
  deck4k: { name: 'Blackmagic HyperDeck Studio 4K Pro', kind: 'deck', cat: 'Record & monitoring', ru: 1, w: 100, lb: 5.7, psu: 'Dual', basis: 'sheet', ports: [['SDI in', 'in', 'BNC', 'SDI'], ['HDMI in', 'in', 'HDMI', 'HDMI'], refIn, ['Timecode in', 'in', 'XLR 3', 'TC'], ['SDI out A', 'out', 'BNC', 'SDI'], ['SDI out B', 'out', 'BNC', 'SDI'], ['SDI loop out', 'out', 'BNC', 'SDI'], ['Monitor out (3G)', 'out', 'BNC', 'SDI'], ['HDMI out', 'out', 'HDMI', 'HDMI'], ['Ref out', 'out', 'BNC', 'REF'], ['Timecode out', 'out', 'XLR 3', 'TC'], eth('Ethernet 10G'), ['RS-422 in', 'in', 'D-sub', 'CONTROL'], ['RS-422 out', 'out', 'D-sub', 'CONTROL'], ...acAB], note: 'Tech sheet says "Hyperdeck 4K"; ports are the app record for the Studio 4K Pro. It is full width, and the drawing shows third-width decks: confirm model and position.' },
  deckhd: { name: 'Blackmagic HyperDeck Studio HD Mini', kind: 'deck', cat: 'Record & monitoring', ru: 1, width: 0.33, w: 50, basis: 'sheet', ports: [['SDI in', 'in', 'BNC', 'SDI'], refIn, ['SDI out', 'out', 'BNC', 'SDI'], ['HDMI out', 'out', 'HDMI', 'HDMI'], eth(), ac()], note: 'Tech sheet says three "Hyperdeck mini"; the drawing has room for two. Ref in is from the app record. Confirm generation.' },
};

// Drawing positions count from the top; the app counts from the bottom.
const FRONT = [['monitor', 'Rack monitor', 1], ['audio', 'Audio monitor', 7], ['ROUTER', '', 8], ['behringer', 'Behringer 8-channel', 10], ['leader', 'Waveform LV5350', 11], ['buttons', 'Router button panel', 14], ['rop', 'ROP tray 1-4', 15], ['SWITCHER', '', 18], ['ccu', 'CCU 1', 19], ['ccu', 'CCU 2', 21], ['ccu', 'CCU 3', 23], ['ccu', 'CCU 4', 25], ['opengear', 'openGear frame', 27]];
const REAR = [['pdu', 'Power manager 1', 1], ['pdu', 'Power manager 2', 2], ['net', 'Network switch', 3], ['tally', 'GPI / tally tray', 4], ['rts', 'RTS PSU', 14], ['mv4', 'MultiView 4', 15]];

export const BUILDS = [
  {
    id: 'UHD', name: 'LITE-BMD-UHD', units: 'LITE-BMD-UHD-1 to UHD-7', ins: 24, outs: 24, chains: 8, slot: { ROUTER: null, SWITCHER: ['ctrl', 'Switcher control panel'] },
    loose: [['hub80', 'Videohub 80x80'], ['atem8k', 'ATEM Constellation 8K'], ['deck4k', 'HyperDeck 1'], ['deck4k', 'HyperDeck 2'], ['ccu', 'CCU 5'], ['ccu', 'CCU 6'], ['ccu', 'CCU 7'], ['ccu', 'CCU 8']],
  },
  {
    id: 'HD', name: 'LITE-BMD-HD', units: 'LITE-HD-1 to HD-4', ins: 12, outs: 16, chains: 4, slot: { ROUTER: ['hub40', 'Videohub 40x40'], SWITCHER: ['atemhd', 'ATEM 2 M/E Constellation HD'] },
    loose: [['deckhd', 'HyperDeck 1'], ['deckhd', 'HyperDeck 2'], ['deckhd', 'HyperDeck 3']],
  },
];

const BASIS = { sheet: 'Model: tech sheet. Ports: maker or app library', drawing: 'Drawing', maker: 'App library (cites maker spec)', confirm: 'CONFIRM ON RACK' };

function profile(key) {
  const d = DEF[key];
  const list = (...dirs) => d.ports.filter((p) => dirs.includes(p[1])).map((p) => `${p[0]} · ${p[2]}`);
  return {
    id: `lite-bmd-${key}`, cat: d.cat, kind: d.kind, name: d.name, model: '', ru: d.ru, width: d.width ?? 1, w: d.w ?? null, lb: d.lb ?? null, est: d.basis === 'confirm',
    rows: [['Rack units', `${d.ru} RU`], ...(d.psu ? [['PSU', d.psu]] : []), ['Ports from', BASIS[d.basis]]],
    notes: d.note, io: d.io ?? null, panel: null, ports: { tpl: d.name, ins: list('in'), outs: list('out'), net: list('bidi') },
  };
}

const must = (r) => { if (r.error) throw new Error(r.error); return r; };
const empty = () => ({ show: { id: 'lite-bmd', name: 'Lite-BMD' }, gearProfiles: {}, devices: {}, ports: {}, cables: {}, racks: {}, patchPanels: {} });

function device(f, key, label, place = {}) {
  const r = must(addDevice(f, { profile: profile(key), label, zone: 'videoWorld', ...place }));
  // set each port from the table: the app would otherwise guess the signal from the label
  const byLabel = new Map(DEF[key].ports.map((p) => [p[0], p]));
  for (const p of Object.values(f.ports)) if (p.deviceId === r.id) { const [, dir, connector, signal] = byLabel.get(p.label); Object.assign(p, { dir, connector, signal }); }
  return r.id;
}

export function build(b) {
  const f = empty();
  const rackId = must(createRack(f, { name: b.name, ru: RU, zone: 'videoWorld', caseProfile: 'FLYPACK WORKSTATION · 28 RU' })).id;
  const at = (top, ru) => RU - top - ru + 2;
  for (const [side, slots] of [['front', FRONT], ['rear', REAR]]) for (const [k, l, top] of slots) {
    const s = k in b.slot ? b.slot[k] : [k, l];
    if (s) device(f, s[0], s[1], { rackId, ru: at(top, DEF[s[0]].ru), side });
  }
  const panel = (top, ru, o) => {
    const { id } = must(createPanel(f, { rackId, ru, side: 'rear', at: at(top, ru), ...o }));
    const p = f.patchPanels[id];
    // Racks › Patch panels looks positions up as A1; the designer writes A01 (or 01 on one row) and its labels would not show
    p.connectors.forEach((c, i) => { c.key = `${p.rows[Math.floor(i / p.cols)]}${(i % p.cols) + 1}`; });
    p.connector = o.connector === 'Custom' ? 'connector to confirm' : o.connector;
    rebuild(f, id);
    return id;
  };
  const io = panel(9, 3, { name: `Video I/O · ${b.ins} IN / ${b.outs} OUT`, rows: 3, cols: 16, connector: 'BNC', signal: 'SDI' });
  const keys = f.patchPanels[io].connectors.map((c) => c.key);
  const outAt = b.ins <= 16 ? 16 : b.ins; // outputs start on a new row when the inputs fit on one
  keys.forEach((k, i) => {
    const n = i < b.ins ? ['IN', i + 1, 'in'] : i >= outAt && i < outAt + b.outs ? ['OUT', i - outAt + 1, 'out'] : null;
    must(updateConnector(f, io, k, n ? { label: `${n[0]} ${n[1]}`, direction: n[2] } : { label: 'TBC', spare: true }));
  });
  for (const [top, ru, o] of [[5, 2, { name: 'BNC 32 patch · use to confirm', rows: 2, cols: 16, connector: 'BNC', signal: 'UNASSIGNED' }], [28, 1, { name: 'D-series 8 patch · connectors to confirm', rows: 1, cols: 8, connector: 'Custom', signal: 'UNASSIGNED' }]]) {
    const id = panel(top, ru, o);
    for (const c of f.patchPanels[id].connectors) must(updateConnector(f, id, c.key, { label: 'TBC', spare: true }));
  }
  const loose = b.loose.map(([k, l]) => device(f, k, l));
  const pkg = capturePackage(f, { name: b.name, rackIds: [rackId], deviceIds: loose, notes: `${b.units}. ${b.ins} IN / ${b.outs} OUT on the rear panel, ${b.chains} camera chains. Loose devices need a rack position. No internal wiring or power feeds: not documented.` });
  pkg.source = { show: '', showId: '' };
  pkg.savedAt = SAVED;
  for (const t of pkg.racks) Object.assign(t, { name: b.name, savedAt: SAVED });
  // stable ids, so a rebuild with no changes gives the same file
  let n = 0;
  const seen = new Map();
  const ids = new Set([pkg.id, ...pkg.racks.map((t) => t.id), ...[f.racks, f.devices, f.ports, f.patchPanels].flatMap((c) => Object.keys(c))]);
  let text = JSON.stringify(pkg);
  for (const id of ids) seen.set(id, `lb${b.id.toLowerCase()}-${String(++n).padStart(4, '0')}`);
  for (const [id, stable] of seen) text = text.replaceAll(id, stable);
  return JSON.parse(text);
}

// ---------------------------------------------------------------- schedule
export const GROUPS = ['Power', 'Signal inputs', 'Signal outputs', 'Network', 'Reference', 'Control, comms, camera'];
export function group(p) {
  if (p.signal === 'POWER') return GROUPS[0];
  if (p.signal === 'NETWORK') return GROUPS[3];
  if (p.signal === 'REF') return GROUPS[4];
  if (['CONTROL', 'INTERCOM', 'FIBER'].includes(p.signal)) return GROUPS[5];
  return p.dir === 'out' ? GROUPS[2] : GROUPS[1];
}

export function schedule(pkg) {
  const t = pkg.racks[0];
  const prof = { ...t.profiles, ...pkg.profiles };
  const ports = [...t.ports, ...pkg.ports];
  const rows = [];
  for (const d of [...t.devices, ...pkg.devices]) {
    if (d.eng?.panelId) continue;
    const p = prof[d.profileId];
    const basis = p.rows.find((r) => r[0] === 'Ports from')[1];
    const pos = d.rack ? `U${d.rack.ru}${p.ru > 1 ? `-${d.rack.ru + p.ru - 1}` : ''} ${d.rack.side}` : 'NOT PLACED';
    for (const q of ports.filter((x) => x.deviceId === d.id)) rows.push([group(q), d.label, pos, q.label, q.dir === 'bidi' ? 'in/out' : q.dir, q.connector === 'Custom' ? 'TO CONFIRM' : q.connector, basis, p.notes]);
  }
  for (const pp of t.panels) for (const c of pp.connectors) {
    const io = c.direction !== 'bidi';
    rows.push([io ? (c.direction === 'in' ? GROUPS[1] : GROUPS[2]) : 'Unassigned panel positions', pp.name, `U${pp.at}-${pp.at + pp.ru - 1} rear`, `${c.key} · ${c.label}`, io ? c.direction : 'in/out', c.connector === 'Custom' ? 'TO CONFIRM' : c.connector, io ? 'Tech sheet (count); position in panel: CONFIRM' : BASIS.confirm, '']);
  }
  const order = [...GROUPS, 'Unassigned panel positions'];
  return rows.map((r, i) => [r, i]).sort((a, b) => order.indexOf(a[0][0]) - order.indexOf(b[0][0]) || a[1] - b[1]).map(([r]) => r);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  mkdirSync(OUT, { recursive: true });
  for (const b of BUILDS) {
    const pkg = build(b);
    writeFileSync(join(OUT, `${b.name}.json`), JSON.stringify(pkg, null, 1) + '\n');
    const rows = schedule(pkg);
    writeFileSync(join(OUT, `${b.name} port schedule.csv`), csv([['Group', 'Device', 'Position', 'Port', 'Direction', 'Connector', 'Source', 'Note'], ...rows]));
    console.log(b.name, pkg.counts, Object.fromEntries([...new Set(rows.map((r) => r[0]))].map((g) => [g, rows.filter((r) => r[0] === g).length])));
  }
}
