// Equipment instances and racks (domain). Instances are file.devices records created from a
// library definition (file.gearProfiles); ports come from the definition. Racks are
// file.racks records. Rack templates live in the user's library (localStorage, via the UI)
// as plain objects; applying one creates new instance ids and keeps internal wiring.
import { uid, vals, log, profileOf, rackCode, portsOf, cableIndex, clone } from './model.js';
import { nextCode } from './ids.js';
import { ensureDevicePorts } from './ports.js';

export const RACK_SIZES = [4, 6, 8, 10, 12, 14, 16, 20, 24, 28, 30, 36, 42];

export function createRack(file, { name = '', ru = 12, zone = 'videoWorld', caseProfile = '', code = '', depthIn = null, location = '' } = {}) {
  ru = Math.max(1, Math.min(60, +ru || 12));
  const c = code?.trim() || nextCode(file, 'rack');
  if (vals(file.racks).some((r) => (r.code ?? rackCode(r)) === c)) return { error: `${c} already exists.` };
  const id = uid();
  file.racks[id] = { id, code: c, name: name ? `${c} · ${name}` : c, ru, caseProfile, zone, ...(depthIn ? { depthIn: +depthIn } : {}), ...(location ? { location } : {}) };
  log(file, 'rack', c);
  return { id, code: c };
}

/** Units a device occupies on one side. */
export function span(file, dev) {
  const p = profileOf(file, dev);
  return Math.max(1, Math.round(p?.ru ?? 1) || 1);
}

/** Who occupies each U on each side; [{u, side, deviceId}] */
export function occupancy(file, rackId) {
  const out = [];
  for (const d of vals(file.devices)) {
    if (d.rack?.rackId !== rackId) continue;
    const n = span(file, d);
    const depthFull = /full/i.test((profileOf(file, d)?.rows ?? []).find((r) => r[0] === 'Depth')?.[1] ?? '');
    for (let u = d.rack.ru; u < d.rack.ru + n; u++) {
      out.push({ u, side: d.rack.side ?? 'front', deviceId: d.id });
      if (depthFull) out.push({ u, side: (d.rack.side ?? 'front') === 'front' ? 'rear' : 'front', deviceId: d.id, depth: true });
    }
  }
  return out;
}

export function fits(file, rackId, ru, n, side, ignoreId = null) {
  const r = file.racks?.[rackId];
  if (!r) return 'That rack no longer exists.';
  if (ru < 1 || ru + n - 1 > r.ru) return `Needs U${ru}–U${ru + n - 1}; ${rackCode(r)} is ${r.ru} RU.`;
  const occ = occupancy(file, rackId).filter((o) => o.deviceId !== ignoreId && o.side === side);
  const hit = occ.find((o) => o.u >= ru && o.u < ru + n);
  if (hit) return `U${hit.u} ${side} is taken by ${file.devices[hit.deviceId].label}${hit.depth ? ' (full-depth unit)' : ''}.`;
  return null;
}

export function firstFree(file, rackId, n, side = 'front') {
  const r = file.racks?.[rackId];
  if (!r) return null;
  for (let u = r.ru - n + 1; u >= 1; u--) if (!fits(file, rackId, u, n, side)) return u;
  return null;
}

/** New instance from a definition; optional rack placement. Creates the definition's ports. */
export function addDevice(file, { profileId, profile = null, label = '', zone = '', rackId = null, ru = null, side = 'front', config = null, venue = null }) {
  if (profile && !file.gearProfiles[profile.id]) file.gearProfiles[profile.id] = clone(profile);
  const pid = profile?.id ?? profileId;
  const p = file.gearProfiles?.[pid];
  if (!p) return { error: 'That equipment definition is not in this show’s library.' };
  const id = uid();
  const base = label?.trim() || p.name;
  let name = base;
  let i = 2;
  const names = new Set(vals(file.devices).map((d) => d.label));
  while (names.has(name)) name = `${base} ${i++}`;
  const dev = { id, profileId: pid, label: name, zone: zone || (rackId ? file.racks?.[rackId]?.zone ?? '' : '') };
  if (config) dev.config = config;
  if (venue) dev.venuePos = venue;
  file.devices[id] = dev;
  if (rackId && p.ru === 0) {
    delete file.devices[id];
    return { error: `${p.name} is not rack-mounted; add it without a rack, or place it in the venue.` };
  }
  if (rackId) {
    const n = span(file, dev);
    const at = ru ?? firstFree(file, rackId, n, side);
    const err = at == null ? `No free ${n} RU space in ${rackCode(file.racks[rackId])}.` : fits(file, rackId, at, n, side);
    if (err) {
      delete file.devices[id];
      return { error: err };
    }
    dev.rack = { rackId, ru: at, side };
  }
  ensureDevicePorts(file, id);
  log(file, 'device', name);
  return { id, label: name };
}

export function moveInRack(file, deviceId, { rackId, ru, side }) {
  const d = file.devices?.[deviceId];
  if (!d) return { error: 'That device is no longer in the show.' };
  const target = rackId ?? d.rack?.rackId;
  const s = side ?? d.rack?.side ?? 'front';
  const err = fits(file, target, ru, span(file, d), s, deviceId);
  if (err) return { error: err };
  d.rack = { rackId: target, ru, side: s };
  if (target && file.racks[target]?.zone) d.zone = file.racks[target].zone;
  return { ok: true };
}

export function unrack(file, deviceId) {
  const d = file.devices?.[deviceId];
  if (!d) return { error: 'That device is no longer in the show.' };
  delete d.rack;
  return { ok: true };
}

/** Replace a device's definition keeping cables on ports whose labels match. */
export function replaceDevice(file, deviceId, newProfileId) {
  const d = file.devices?.[deviceId];
  const np = file.gearProfiles?.[newProfileId];
  if (!d || !np) return { error: 'Pick a device and a definition.' };
  const idx = cableIndex(file);
  const old = portsOf(file, deviceId);
  const busy = old.filter((p) => idx.has(p.id));
  const probe = { gearProfiles: { x: np }, devices: { t: { id: 't', profileId: 'x' } }, ports: {} };
  ensureDevicePorts(probe, 't');
  const newLabels = new Set(vals(probe.ports).map((p) => p.label));
  const lost = busy.filter((p) => !newLabels.has(p.label));
  if (lost.length) return { error: `${lost.map((p) => p.label).join(', ')} carry cables and do not exist on ${np.name}. Move those cables first.` };
  for (const p of old) if (!idx.has(p.id)) delete file.ports[p.id];
  d.profileId = newProfileId;
  const keep = new Set(portsOf(file, deviceId).map((p) => p.label));
  for (const p of vals(probe.ports)) {
    if (keep.has(p.label)) continue;
    const id = uid();
    file.ports[id] = { ...p, id, deviceId };
  }
  return { ok: true };
}

export function duplicateDevice(file, deviceId, { rackId = undefined } = {}) {
  const d = file.devices?.[deviceId];
  if (!d) return { error: 'That device is no longer in the show.' };
  const r = addDevice(file, { profileId: d.profileId, label: d.label, zone: d.zone, rackId: rackId === undefined ? d.rack?.rackId ?? null : rackId, side: d.rack?.side ?? 'front', config: d.config ? clone(d.config) : null });
  return r;
}

export function rackWeight(file, rackId) {
  let lb = 0;
  let unknown = 0;
  for (const d of vals(file.devices)) {
    if (d.rack?.rackId !== rackId) continue;
    const p = profileOf(file, d);
    if (Number.isFinite(p?.lb)) lb += p.lb;
    else unknown++;
  }
  return { lb: Math.round(lb * 10) / 10, unknown };
}

export function rackPower(file, rackId) {
  let w = 0;
  let unknown = 0;
  for (const d of vals(file.devices)) {
    if (d.rack?.rackId !== rackId) continue;
    const p = profileOf(file, d);
    if (Number.isFinite(p?.w)) w += p.w;
    else unknown++;
  }
  return { w, unknown };
}

// ---------------------------------------------------------------- rack templates

/** A portable copy of a rack: devices, panels and internal cables, ids relative to the rack. */
export function rackToTemplate(file, rackId, name) {
  const r = file.racks?.[rackId];
  if (!r) return null;
  const devs = vals(file.devices).filter((d) => d.rack?.rackId === rackId);
  const devIds = new Set(devs.map((d) => d.id));
  const ports = vals(file.ports).filter((p) => devIds.has(p.deviceId));
  const portIds = new Set(ports.map((p) => p.id));
  const cables = vals(file.cables).filter((c) => portIds.has(c.source_port_id) && portIds.has(c.destination_port_id));
  const panels = vals(file.patchPanels).filter((p) => p.rackId === rackId);
  const profiles = Object.fromEntries([...new Set(devs.map((d) => d.profileId))].filter((p) => file.gearProfiles[p]).map((p) => [p, clone(file.gearProfiles[p])]));
  return { id: uid(), kind: 'rack-template', name: name || r.name, savedAt: new Date().toISOString(), rack: { ru: r.ru, caseProfile: r.caseProfile ?? '', zone: r.zone ?? '' }, profiles, devices: clone(devs), ports: clone(ports), cables: clone(cables), panels: clone(panels) };
}

/** Instantiate a rack template with new ids everywhere; relationships are preserved. */
export function applyRackTemplate(file, tpl, { name = '', zone = '', map = new Map(), origin = '' } = {}) {
  const made = createRack(file, { name: name || tpl.name.replace(/^R\d+\s*·\s*/, ''), ru: tpl.rack.ru, zone: zone || tpl.rack.zone, caseProfile: tpl.rack.caseProfile });
  if (made.error) return made;
  const nid = (old) => {
    if (!map.has(old)) map.set(old, uid());
    return map.get(old);
  };
  for (const [pid, p] of Object.entries(tpl.profiles ?? {})) if (!file.gearProfiles[pid]) file.gearProfiles[pid] = clone(p);
  const names = new Set(vals(file.devices).map((d) => d.label));
  for (const d of tpl.devices) {
    const id = nid(d.id);
    let label = d.label;
    if (names.has(label)) label = `${made.code} ${label}`;
    names.add(label);
    file.devices[id] = { ...clone(d), id, label, ...(origin ? { origin } : {}), rack: { ...d.rack, rackId: made.id }, links: (d.links ?? []).map((l) => ({ ...l, id: uid(), a: nid(l.a), b: nid(l.b) })) };
  }
  for (const p of tpl.ports) file.ports[nid(p.id)] = { ...clone(p), id: nid(p.id), deviceId: nid(p.deviceId) };
  for (const pp of tpl.panels) {
    const id = nid(pp.id);
    const code = pp.code ? `${made.code}-${pp.code.split('-').pop()}` : '';
    file.patchPanels[id] = { ...clone(pp), id, rackId: made.id, code, deviceId: nid(pp.deviceId), connectors: (pp.connectors ?? []).map((x) => ({ ...x, front: x.front ? nid(x.front) : x.front, rear: Array.isArray(x.rear) ? x.rear.map(nid) : x.rear ? nid(x.rear) : x.rear, ...(x.ownRear ? { ownRear: nid(x.ownRear) } : {}) })) };
    if (file.devices[nid(pp.deviceId)]) {
      file.devices[nid(pp.deviceId)].label = code || file.devices[nid(pp.deviceId)].label;
      file.devices[nid(pp.deviceId)].eng = { panelId: id };
    }
  }
  for (const c of tpl.cables) {
    const code = nextCode(file, 'internal', { rack: made.code });
    file.cables[nid(c.id)] = { ...clone(c), id: nid(c.id), cable_tag: code, source_port_id: nid(c.source_port_id), destination_port_id: nid(c.destination_port_id), deployment_status: 'PLANNED', workflow: undefined, verification: undefined, case_id: undefined, loomId: undefined, loom: undefined, origin: origin || `rack-template:${tpl.id}` };
    for (const k of ['workflow', 'verification', 'case_id', 'loomId', 'loom']) delete file.cables[nid(c.id)][k];
  }
  return { id: made.id, code: made.code };
}
