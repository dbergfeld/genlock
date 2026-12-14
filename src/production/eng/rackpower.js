// Rack power and network (spec 04: power and network tabs).
//
// Power: which distribution unit (PDU/UPS in the show) or venue circuit feeds each power supply
// of each device. Loads come only from the definitions' wattage; unknown wattage is counted and
// reported, never filled in. Ratings and voltage are entered by the user, never assumed.
//   device.power = { psu?: 1|2, feeds: [{ from: deviceId|null, outlet: n|null, circuit: '' }, …] }
//   distro device.power = { distro: true, ratingA, volts, outlets }
// Network: port.net = { ip, vlan, host } (set in the Network tab), checked here.
import { vals, profileOf, rackCode, portName, cableIndex, log } from './model.js';
import { portSignal } from './ports.js';

const DISTRO_KINDS = ['pdu', 'ups'];

export function isDistro(file, dev) {
  if (!dev) return false;
  if (dev.power?.distro != null) return !!dev.power.distro;
  return DISTRO_KINDS.includes(profileOf(file, dev)?.kind);
}

/** Number of power supplies: set on the device, else read from the definition's "PSU" row, else unknown (null). */
export function psuCount(file, dev) {
  if (dev?.power?.psu) return dev.power.psu;
  const row = (profileOf(file, dev)?.rows ?? []).find((r) => /^psu$/i.test(r[0]));
  if (!row) return null;
  if (/dual|redundant|2\s*×|\b2\b/i.test(row[1])) return 2;
  if (/single|\b1\b/i.test(row[1])) return 1;
  return null;
}

const PASSIVE = ['patch', 'blank', 'shelf', 'vent', 'cablemgr', 'lacing', 'drawer'];
/** Gear that takes no power: patch panels, blanks, shelves… (by library kind, or a designer patch panel). */
export const isPassive = (file, dev) => !!dev?.eng?.panelId || PASSIVE.includes(profileOf(file, dev)?.kind);

export const wattsOf = (file, dev) => {
  const w = profileOf(file, dev)?.w;
  return Number.isFinite(w) ? w : null;
};

export function distros(file) {
  return vals(file.devices).filter((d) => isDistro(file, d));
}

export function setDistro(file, devId, patch) {
  const d = file.devices?.[devId];
  if (!d) return { error: 'That device is no longer in the show.' };
  const num = (v) => (v === '' || v == null ? null : Number.isFinite(+v) && +v > 0 ? +v : NaN);
  const next = { ...(d.power ?? {}), distro: true };
  for (const k of ['ratingA', 'volts', 'outlets']) if (k in patch) {
    const n = num(patch[k]);
    if (Number.isNaN(n)) return { error: `${k === 'ratingA' ? 'Rating' : k === 'volts' ? 'Voltage' : 'Outlets'} must be a positive number.` };
    next[k] = n;
  }
  d.power = next;
  log(file, 'power', `${d.label} distribution ${JSON.stringify(patch)}`);
  return { ok: true };
}

/** Feed `idx` (0 = A, 1 = B) of a device. `from` is a distro device id, or null for a venue circuit named in `circuit`. */
export function setFeed(file, devId, idx, { from = null, outlet = null, circuit = '' }) {
  const d = file.devices?.[devId];
  if (!d) return { error: 'That device is no longer in the show.' };
  if (from && !isDistro(file, file.devices[from])) return { error: 'Pick a PDU or UPS (or mark the feeding device as power distribution first).' };
  if (from === devId) return { error: 'A device cannot feed itself.' };
  const o = outlet === '' || outlet == null ? null : Math.floor(+outlet);
  if (o != null && !(o >= 1)) return { error: 'Outlet must be a whole number from 1.' };
  const cap = file.devices[from]?.power?.outlets;
  if (from && o != null && cap && o > cap) return { error: `${file.devices[from].label} has ${cap} outlets.` };
  if (from && o != null) {
    const taken = feedsOf(file).find((x) => x.from === from && x.outlet === o && !(x.deviceId === devId && x.idx === idx));
    if (taken) return { error: `Outlet ${o} on ${file.devices[from].label} already feeds ${file.devices[taken.deviceId].label}.` };
  }
  const feeds = [...(d.power?.feeds ?? [])];
  while (feeds.length <= idx) feeds.push({ from: null, outlet: null, circuit: '' });
  feeds[idx] = { from: from || null, outlet: o, circuit: from ? '' : String(circuit ?? '').trim() };
  d.power = { ...(d.power ?? {}), feeds };
  log(file, 'power', `${d.label} feed ${'AB'[idx] ?? idx + 1}: ${from ? `${file.devices[from].label}${o ? ` outlet ${o}` : ''}` : circuit || 'cleared'}`);
  return { ok: true };
}

export const feedSet = (f) => !!(f && (f.from || f.circuit));

/** Every assigned feed in the show. */
export function feedsOf(file) {
  const out = [];
  for (const d of vals(file.devices)) (d.power?.feeds ?? []).forEach((f, idx) => feedSet(f) && out.push({ deviceId: d.id, idx, ...f }));
  return out;
}

/**
 * Load on each distro and each named venue circuit. Assumption (stated in the result): every
 * power supply of a dual-supply device must carry the full load on failover, so each feed is
 * counted at the device's full wattage.
 */
export function loads(file) {
  const by = new Map();
  const key = (f) => (f.from ? `d:${f.from}` : `c:${f.circuit}`);
  for (const f of feedsOf(file)) {
    const k = key(f);
    if (!by.has(k)) by.set(k, { key: k, from: f.from, circuit: f.circuit, devices: [], watts: 0, unknown: 0 });
    const e = by.get(k);
    const dev = file.devices[f.deviceId];
    const w = wattsOf(file, dev);
    e.devices.push({ id: dev.id, label: dev.label, feed: 'AB'[f.idx] ?? String(f.idx + 1), outlet: f.outlet, w });
    if (w == null) e.unknown++;
    else e.watts += w;
  }
  return [...by.values()].map((e) => {
    const dist = e.from ? file.devices[e.from] : null;
    const volts = dist?.power?.volts ?? null;
    const ratingA = dist?.power?.ratingA ?? null;
    const amps = volts ? Math.round((e.watts / volts) * 10) / 10 : null;
    const pct = amps != null && ratingA ? Math.round((amps / ratingA) * 100) : null;
    // with unknown draws the figures are a minimum, and say so
    return { ...e, name: dist ? dist.label : `Circuit ${e.circuit}`, rack: dist?.rack?.rackId ?? null, volts, ratingA, amps, pct, atLeast: e.unknown > 0 };
  });
}

export const LOAD_ASSUMPTION = 'Each power supply is counted at the device’s full wattage (a dual-supply device must survive losing one feed). Wattage comes from the equipment definitions only.';

// ---------------------------------------------------------------- network

export function ipValid(ip) {
  const m = String(ip ?? '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  return !!m && m.slice(1).every((x) => +x <= 255 && String(+x) === x);
}
export const vlanValid = (v) => v === '' || v == null || (/^\d+$/.test(String(v)) && +v >= 1 && +v <= 4094);

/** Rows for a rack's network plan (or the whole show with rackId null). */
export function networkPlan(file, rackId = null) {
  const idx = cableIndex(file);
  const rows = [];
  for (const p of vals(file.ports)) {
    const d = file.devices?.[p.deviceId];
    if (!d || (rackId && d.rack?.rackId !== rackId)) continue;
    const isNet = p.net || portSignal(p) === 'NETWORK';
    if (!isNet) continue;
    const c = (idx.get(p.id) ?? [])[0];
    const far = c ? (c.source_port_id === p.id ? c.destination_port_id : c.source_port_id) : null;
    rows.push({ portId: p.id, device: d.label, rack: d.rack?.rackId ? rackCode(file.racks[d.rack.rackId]) : '', port: p.label, ip: p.net?.ip ?? '', vlan: p.net?.vlan ?? '', host: p.net?.host ?? '', cable: c?.cable_tag ?? '', far: far ? portName(file, far) : '' });
  }
  return rows.sort((a, b) => (a.rack + a.device + a.port).localeCompare(b.rack + b.device + b.port, undefined, { numeric: true }));
}

// ---------------------------------------------------------------- findings (merged into validate())

export function findings(file, F) {
  const out = [];
  // power: only for racks where feeds have started to be planned, so untouched shows are not flooded
  const planned = new Set(feedsOf(file).map((f) => file.devices[f.deviceId]?.rack?.rackId).filter(Boolean));
  for (const d of vals(file.devices)) {
    const rid = d.rack?.rackId;
    if (!rid || !planned.has(rid) || isDistro(file, d)) continue;
    if (isPassive(file, d)) continue;
    const feeds = (d.power?.feeds ?? []).filter(feedSet);
    const n = psuCount(file, d);
    if (!feeds.length) out.push(F('power-feed', 'warning', `${d.label}: no power feed`, `Other gear in ${rackCode(file.racks[rid])} has feeds assigned; this one does not.`, 'Assign a PDU outlet or circuit in the rack’s Power tab (or mark it as needing no power).', { device: d.id, rack: rid, key: 'pf' + d.id }));
    else if (n === 2 && feeds.length < 2) out.push(F('power-b', 'warning', `${d.label}: second power supply not fed`, 'The definition lists dual power supplies; only one feed is assigned.', 'Assign feed B, ideally from a different PDU.', { device: d.id, rack: rid, key: 'pb' + d.id }));
    if (feeds.length >= 2 && feeds[0].from && feeds[0].from === feeds[1].from) out.push(F('power-same', 'warning', `${d.label}: both supplies on ${file.devices[feeds[0].from]?.label}`, 'Losing that PDU drops the device.', 'Feed A and B from different PDUs.', { device: d.id, key: 'ps' + d.id }));
    if (wattsOf(file, d) == null) out.push(F('power-w', 'unverified', `${d.label}: power draw unknown`, 'The definition has no wattage, so PDU loads are incomplete.', 'Enter the wattage in the definition from the manufacturer sheet.', { device: d.id, key: 'pw' + d.id }));
  }
  const seen = new Map();
  for (const f of feedsOf(file)) {
    if (!f.from || f.outlet == null) continue;
    const k = `${f.from}|${f.outlet}`;
    if (seen.has(k)) out.push(F('power-outlet', 'critical', `${file.devices[f.from]?.label} outlet ${f.outlet} used twice`, `${file.devices[seen.get(k)]?.label} and ${file.devices[f.deviceId]?.label}.`, 'Move one to a free outlet.', { device: f.deviceId, key: k }));
    else seen.set(k, f.deviceId);
  }
  for (const L of loads(file)) {
    if (!L.from) continue;
    if (L.pct != null && L.pct > 100) out.push(F('power-over', 'blocking', `${L.name}: ${L.amps} A on a ${L.ratingA} A rating (${L.pct}%)`, LOAD_ASSUMPTION, 'Move loads to another PDU or circuit.', { device: L.from, key: 'po' + L.from }));
    else if (L.pct != null && L.pct > 80) out.push(F('power-80', 'warning', `${L.name}: ${L.pct}% of its rating`, `${L.amps} A of ${L.ratingA} A. ${LOAD_ASSUMPTION}`, 'Keep continuous load at or under 80%.', { device: L.from, key: 'p8' + L.from }));
    if (L.ratingA == null || L.volts == null) out.push(F('power-rating', 'unverified', `${L.name}: rating or voltage not entered`, `${L.watts} W assigned${L.unknown ? ` plus ${L.unknown} device(s) of unknown draw` : ''}; percentage cannot be checked.`, 'Enter the PDU’s rating (A) and supply voltage in the Power tab.', { device: L.from, key: 'pr' + L.from }));
  }
  // network
  const ips = new Map();
  for (const p of vals(file.ports)) {
    const ip = p.net?.ip?.trim();
    if (!ip) continue;
    if (!ipValid(ip)) out.push(F('ip-bad', 'warning', `${portName(file, p.id)}: "${ip}" is not an IPv4 address`, 'Use dotted form, e.g. 10.0.0.21.', 'Correct the address in the Network tab.', { key: 'ib' + p.id, device: p.deviceId }));
    ips.set(ip, [...(ips.get(ip) ?? []), p]);
    if (!vlanValid(p.net?.vlan)) out.push(F('vlan-bad', 'warning', `${portName(file, p.id)}: VLAN "${p.net.vlan}" is out of range`, 'VLAN IDs run 1–4094.', 'Correct the VLAN.', { key: 'vb' + p.id, device: p.deviceId }));
  }
  for (const [ip, ps] of ips) if (ps.length > 1) out.push(F('ip-dup', 'critical', `IP ${ip} is used ${ps.length} times`, ps.map((p) => portName(file, p.id)).join(', '), 'Give each interface its own address.', { key: 'id' + ip, device: ps[1].deviceId }));
  return out;
}
