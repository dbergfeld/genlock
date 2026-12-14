// Patch panel designer (domain). A panel is one record in file.patchPanels (so GENLOCK's
// Racks › Patch panels page, label queue and binder still see it) linked to one device in
// file.devices whose ports are the physical front and rear connectors. The front-to-rear
// mapping is explicit per connector and becomes device.links, which the trace follows.
// Nothing assumes a connector passes straight through: an unmapped connector stops a trace.
import { uid, vals, log, rackCode, cableIndex } from './model.js';
import { nextCode } from './ids.js';
import { normConnector, inferSignal } from './ports.js';

export const MODES = [
  ['thru', 'Feedthrough (front ↔ rear)'],
  ['crossed', 'Mapped to another rear position'],
  ['breakout', 'Breakout (one front → several rear)'],
  ['front-only', 'Front only (no rear termination)'],
  ['blank', 'Blank position'],
];

export const PRESETS = [
  { id: 'bnc-16', name: '16 × BNC feedthrough (1 RU)', ru: 1, rows: 1, cols: 16, connector: 'BNC' },
  { id: 'bnc-32', name: '32 × BNC feedthrough (2 RU)', ru: 2, rows: 2, cols: 16, connector: 'BNC' },
  { id: 'hdbnc-48', name: '48 × HD-BNC (1 RU)', ru: 1, rows: 2, cols: 24, connector: 'HD-BNC' },
  { id: 'ethercon-12', name: '12 × etherCON (1 RU)', ru: 1, rows: 1, cols: 12, connector: 'etherCON' },
  { id: 'rj45-24', name: '24 × RJ45 (1 RU)', ru: 1, rows: 1, cols: 24, connector: 'RJ45' },
  { id: 'lc-24', name: '24 × LC duplex fiber (1 RU)', ru: 1, rows: 1, cols: 24, connector: 'LC' },
  { id: 'opticalcon-8', name: '8 × opticalCON DUO (1 RU)', ru: 1, rows: 1, cols: 8, connector: 'opticalCON DUO' },
  { id: 'xlr-16', name: '16 × XLR 3 (1 RU)', ru: 1, rows: 1, cols: 16, connector: 'XLR 3' },
  { id: 'custom', name: 'Custom', ru: 1, rows: 1, cols: 8, connector: 'BNC' },
];

const ROW = (i) => String.fromCharCode(65 + i);
const pad = (n) => String(n).padStart(2, '0');

function ensureProfile(file, ru) {
  const id = `eng-patch-panel-${ru}u`;
  if (!file.gearProfiles[id]) file.gearProfiles[id] = { id, cat: 'Patch panels', kind: 'patch', name: `Patch panel ${ru} RU (designer)`, model: '', ru, width: 1, w: 0, lb: null, est: false, rows: [['Rack units', `${ru} RU`], ['Power', '0 W']], notes: 'Passive. Built in the patch panel designer; connectors and mapping are per panel.', ports: { ins: [], outs: [], net: [] } };
  return id;
}

export function createPanel(file, { rackId, ru = 1, side = 'front', at, name = '', rows = 1, cols = 16, connector = 'BNC', signal = null, dept = '', color = '', code = '' }) {
  const rack = file.racks?.[rackId];
  if (!rack) return { error: 'Pick a rack.' };
  rows = Math.max(1, Math.min(8, +rows || 1));
  cols = Math.max(1, Math.min(48, +cols || 1));
  const conn = normConnector(connector) || 'Custom';
  const rc = rackCode(rack);
  const pcode = code?.trim() || nextCode(file, 'panel', { rack: rc });
  if (vals(file.patchPanels).some((p) => p.code === pcode)) return { error: `${pcode} already exists.` };
  const devId = uid();
  const panelId = uid();
  const pos = at ?? ru;
  file.devices[devId] = { id: devId, profileId: ensureProfile(file, ru), label: pcode, zone: rack.zone ?? '', rack: { rackId, ru: pos, side }, eng: { panelId }, links: [] };
  const connectors = [];
  let n = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      n++;
      const key = rows > 1 ? `${ROW(r)}${pad(c + 1)}` : pad(n);
      const front = uid();
      const rear = uid();
      const sig = signal ?? inferSignal('', conn);
      file.ports[front] = { id: front, deviceId: devId, label: `Front ${key}`, dir: 'bidi', connector: conn, side: 'front', ...(sig !== 'UNASSIGNED' ? { signal: sig } : {}) };
      file.ports[rear] = { id: rear, deviceId: devId, label: `Rear ${key}`, dir: 'bidi', connector: conn, side: 'rear', ...(sig !== 'UNASSIGNED' ? { signal: sig } : {}) };
      connectors.push({ key, label: '', connector: conn, front, rear, mode: 'thru', signal: sig, direction: 'bidi', dept, color, spare: false });
    }
  }
  file.patchPanels[panelId] = {
    id: panelId,
    rackId,
    ru,
    at: pos,
    side,
    kind: 'designer',
    name: name || `${rows * cols} × ${conn}`,
    code: pcode,
    rows: Array.from({ length: rows }, (_, i) => ROW(i)),
    cols,
    signal: signal ?? '',
    deviceId: devId,
    dept,
    color,
    connectors,
    ports: connectors.map((x) => ({ key: x.key, label: x.label, system: '', status: 'spare' })),
  };
  rebuild(file, panelId);
  log(file, 'panel', `${pcode} in ${rc}`);
  return { id: panelId, deviceId: devId, code: pcode };
}

/** Regenerate the device's internal links and GENLOCK's per-position status from connectors. */
export function rebuild(file, panelId) {
  const p = file.patchPanels?.[panelId];
  const dev = p ? file.devices?.[p.deviceId] : null;
  if (!p || !dev) return;
  const links = [];
  for (const x of p.connectors ?? []) {
    if (x.mode === 'blank' || x.mode === 'front-only') continue;
    const rears = Array.isArray(x.rear) ? x.rear : x.rear ? [x.rear] : [];
    for (const r of rears) if (x.front && r) links.push({ id: `${p.id}:${x.key}:${r}`, a: x.front, b: r, kind: x.mode === 'breakout' ? 'split' : 'passive', note: `${p.code} ${x.key}` });
  }
  dev.links = links;
  const idx = cableIndex(file);
  const byKey = new Map((p.ports ?? []).map((q) => [q.key, q]));
  p.ports = (p.connectors ?? []).map((x) => {
    const prev = byKey.get(x.key) ?? {};
    const used = idx.has(x.front) || (Array.isArray(x.rear) ? x.rear : [x.rear]).some((r) => r && idx.has(r));
    const status = prev.status === 'fault' ? 'fault' : x.mode === 'blank' ? 'spare' : x.spare ? 'spare' : used ? 'patched' : 'spare';
    return { ...prev, key: x.key, label: x.label || prev.label || '', system: x.dept || prev.system || '', status };
  });
}

export function updateConnector(file, panelId, key, patch) {
  const p = file.patchPanels?.[panelId];
  const x = p?.connectors?.find((c) => c.key === key);
  if (!x) return { error: 'That connector no longer exists.' };
  for (const k of ['label', 'signal', 'direction', 'dept', 'color', 'spare', 'format', 'orientation']) if (patch[k] !== undefined) x[k] = patch[k];
  if (patch.connector !== undefined) {
    x.connector = normConnector(patch.connector) || 'Custom';
    for (const pid of [x.front, ...(Array.isArray(x.rear) ? x.rear : [x.rear])]) if (pid && file.ports[pid]) file.ports[pid].connector = x.connector;
  }
  if (patch.signal !== undefined) for (const pid of [x.front, ...(Array.isArray(x.rear) ? x.rear : [x.rear])]) if (pid && file.ports[pid]) file.ports[pid].signal = patch.signal;
  if (patch.label !== undefined) {
    if (file.ports[x.front]) file.ports[x.front].name = patch.label;
  }
  if (patch.mode !== undefined) {
    if (!MODES.some(([m]) => m === patch.mode)) return { error: 'Unknown mapping.' };
    x.mode = patch.mode;
  }
  rebuild(file, panelId);
  return { ok: true };
}

/** Map a front connector to another rear position (crossed) or to several (breakout). */
export function mapRear(file, panelId, key, rearKeys) {
  const p = file.patchPanels?.[panelId];
  const x = p?.connectors?.find((c) => c.key === key);
  if (!x) return { error: 'That connector no longer exists.' };
  // remember each position's own rear port once, so re-mapping never loses a port
  for (const c of p.connectors) if (!c.ownRear && typeof c.rear === 'string') c.ownRear = c.rear;
  const keys = Array.isArray(rearKeys) ? rearKeys : [rearKeys];
  const ports = keys.map((k) => p.connectors.find((c) => c.key === k)?.ownRear).filter(Boolean);
  if (!ports.length) return { error: 'Pick a rear position.' };
  // a rear port may be fed by only one front connector
  for (const c of p.connectors) {
    if (c.key === key) continue;
    const rs = Array.isArray(c.rear) ? c.rear : [c.rear];
    if (rs.some((r) => ports.includes(r))) return { error: `Rear ${keys.join(', ')} is already mapped from Front ${c.key}.` };
  }
  x.rear = ports.length === 1 ? ports[0] : ports;
  x.mode = ports.length > 1 ? 'breakout' : keys[0] === key ? 'thru' : 'crossed';
  rebuild(file, panelId);
  return { ok: true };
}

/** Swap the rear terminations of two positions (a common crossed mapping). */
export function swapRear(file, panelId, keyA, keyB) {
  const p = file.patchPanels?.[panelId];
  const a = p?.connectors?.find((c) => c.key === keyA);
  const b = p?.connectors?.find((c) => c.key === keyB);
  if (!a || !b) return { error: 'Pick two positions on this panel.' };
  for (const c of p.connectors) if (!c.ownRear && typeof c.rear === 'string') c.ownRear = c.rear;
  [a.rear, b.rear] = [b.rear, a.rear];
  for (const c of [a, b]) c.mode = Array.isArray(c.rear) ? 'breakout' : c.rear === c.ownRear ? 'thru' : 'crossed';
  rebuild(file, panelId);
  return { ok: true };
}

/** Everything the connector inspector shows. */
export function inspect(file, panelId, key, traceFn) {
  const p = file.patchPanels?.[panelId];
  const x = p?.connectors?.find((c) => c.key === key);
  if (!x) return null;
  const idx = cableIndex(file);
  const rears = Array.isArray(x.rear) ? x.rear : x.rear ? [x.rear] : [];
  const ext = idx.get(x.front) ?? [];
  const int = rears.flatMap((r) => idx.get(r) ?? []);
  const t = traceFn ? traceFn(file, x.front, { dir: 'down' }) : null;
  return {
    id: `${p.code}-${x.key}`,
    panel: p,
    connector: x,
    position: `${rackCode(file.racks?.[p.rackId])} U${p.at} ${p.side} · ${x.key}`,
    internal: int,
    external: ext,
    cableIds: [...int, ...ext].map((c) => c.cable_tag),
    finals: t ? t.paths.map((q) => q.endName) : [],
    test: [...int, ...ext].every((c) => c.verification?.status === 'verified') && (int.length || ext.length) ? 'verified' : [...int, ...ext].some((c) => c.verification?.status === 'failed') ? 'failed' : 'untested',
  };
}

export function removePanel(file, panelId, { confirm = false } = {}) {
  const p = file.patchPanels?.[panelId];
  if (!p) return { error: 'That panel no longer exists.' };
  const idx = cableIndex(file);
  const ports = vals(file.ports).filter((q) => q.deviceId === p.deviceId).map((q) => q.id);
  const cables = [...new Set(ports.flatMap((q) => (idx.get(q) ?? []).map((c) => c.cable_tag)))];
  if (cables.length && !confirm) return { needsConfirm: true, cables };
  if (cables.length) return { error: `Remove or re-patch ${cables.join(', ')} first.` };
  for (const q of ports) delete file.ports[q];
  delete file.devices[p.deviceId];
  delete file.patchPanels[panelId];
  return { ok: true };
}
