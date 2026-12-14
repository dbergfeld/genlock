// "+ Add to show" (spec 03): one engine behind the five ways equipment enters a show.
//
//   1. Equipment library   addFromLibrary()      definitions from the app's gear library or this show
//   2. Place in venue      (UI: the app's own venue placement, after adding)
//   3. Saved packages      capturePackage() / applyPackage()
//   4. Copy from a show    copyFromShow()        = capture in the source, apply in this show
//   5. Import              previewImport() / applyImport()
//
// Rules: every added record gets a new id; nothing links back to where it came from except an
// `origin` note; existing records are never overwritten (a name already in use gets a suffix, an
// existing definition with the same id is kept); a definition that is not known is added as an
// unverified placeholder with no ports, weight or power rather than with guessed figures.
import { uid, vals, log, clone, rackCode } from './model.js';
import { nextCode } from './ids.js';
import { addDevice, applyRackTemplate, rackToTemplate, firstFree, span } from './racks.js';

const low = (s) => String(s ?? '').trim().toLowerCase();

// ---------------------------------------------------------------- 1. equipment library

/** Library entries: the app's gear library plus this show's own definitions (show copy wins). */
export function libraryEntries(file, appLibrary = []) {
  const out = new Map();
  for (const p of appLibrary) if (p?.id) out.set(p.id, { ...p, source: 'library' });
  for (const p of vals(file.gearProfiles)) if (p?.id) out.set(p.id, { ...p, source: out.has(p.id) ? 'library' : 'show' });
  return [...out.values()];
}

export function searchLibrary(entries, { q = '', cat = '', rackOnly = false } = {}) {
  const words = low(q).split(/\s+/).filter(Boolean);
  return entries.filter((p) => {
    if (cat && p.cat !== cat) return false;
    if (rackOnly && !(p.ru > 0)) return false;
    const hay = low([p.name, p.model, p.cat, p.kind].join(' '));
    return words.every((w) => hay.includes(w));
  });
}

/** What the library says about a definition, with unknowns named (never filled in). */
export function specSummary(p) {
  const unknown = [];
  if (!Number.isFinite(p?.w)) unknown.push('power');
  if (!Number.isFinite(p?.lb)) unknown.push('weight');
  if (p?.ru == null) unknown.push('rack units');
  const nPorts = ['ins', 'outs', 'net'].reduce((n, k) => n + (p?.ports?.[k]?.length ?? 0), 0);
  if (!nPorts) unknown.push('ports');
  return { ru: p?.ru ?? null, w: Number.isFinite(p?.w) ? p.w : null, lb: Number.isFinite(p?.lb) ? p.lb : null, ports: nPorts, est: !!p?.est, unknown };
}

/**
 * Add `qty` instances of a definition. With a rack, each goes in the first free space (or at
 * `ru` for the first one); an instance that does not fit is added unracked and reported.
 */
export function addFromLibrary(file, { profile: prof0, qty = 1, rackId = null, ru = null, side = 'front', zone = '', label = '', origin = 'library' }) {
  if (!prof0?.id) return { error: 'Pick an equipment definition first.' };
  const { source: _src, ...profile } = prof0;
  const n = Math.max(1, Math.min(200, Math.floor(+qty) || 1));
  const added = [];
  const notes = [];
  for (let i = 0; i < n; i++) {
    let r = addDevice(file, { profile, label, rackId, ru: i === 0 ? ru : null, side, zone });
    if (r.error && rackId) {
      notes.push(`${label || profile.name}${n > 1 ? ` #${i + 1}` : ''}: ${r.error} Added without a rack.`);
      r = addDevice(file, { profile, label, zone: zone || file.racks?.[rackId]?.zone || '' });
    }
    if (r.error) return { error: r.error, added, notes };
    file.devices[r.id].origin = origin;
    added.push(r.id);
  }
  log(file, 'add-to-show', `${n} × ${profile.name} (${origin})`);
  return { added, notes };
}

// ---------------------------------------------------------------- 3. packages

/**
 * Capture racks (with everything in them) and loose devices as a reusable package.
 * Connections are kept when both ends are inside the package.
 */
export function capturePackage(file, { name = '', notes = '', rackIds = [], deviceIds = [] } = {}) {
  const racks = rackIds.map((id) => rackToTemplate(file, id)).filter(Boolean);
  const inRack = new Set(racks.flatMap((t) => t.devices.map((d) => d.id)));
  const loose = deviceIds.filter((id) => file.devices?.[id] && !inRack.has(id)).map((id) => clone(file.devices[id]));
  for (const d of loose) delete d.rack;
  const looseIds = new Set(loose.map((d) => d.id));
  const ports = vals(file.ports).filter((p) => looseIds.has(p.deviceId)).map(clone);
  const all = new Set([...ports.map((p) => p.id), ...racks.flatMap((t) => t.ports.map((p) => p.id))]);
  const rackCable = new Set(racks.flatMap((t) => t.cables.map((c) => c.id)));
  const cables = vals(file.cables).filter((c) => !rackCable.has(c.id) && all.has(c.source_port_id) && all.has(c.destination_port_id)).map(clone);
  const profiles = {};
  for (const d of loose) if (file.gearProfiles?.[d.profileId]) profiles[d.profileId] = clone(file.gearProfiles[d.profileId]);
  return {
    id: uid(), kind: 'package', name: name || 'Package', notes, savedAt: new Date().toISOString(),
    source: { show: file.show?.name ?? '', showId: file.show?.id ?? '' },
    profiles, racks, devices: loose, ports, cables,
    counts: { racks: racks.length, devices: loose.length + racks.reduce((n, t) => n + t.devices.length, 0), cables: cables.length + racks.reduce((n, t) => n + t.cables.length, 0) },
  };
}

/** A rack template saved before packages existed is a package with one rack. */
export const asPackage = (x) => (x?.kind === 'rack-template' ? { id: x.id, kind: 'package', name: x.name, savedAt: x.savedAt, profiles: {}, racks: [x], devices: [], ports: [], cables: [], counts: { racks: 1, devices: x.devices.length, cables: x.cables.length } } : x);

/** Put a package into the show with new ids. Returns what was created. */
export function applyPackage(file, pkgIn, { zone = '', rackId = null, origin = '' } = {}) {
  const pkg = asPackage(pkgIn);
  if (!pkg || pkg.kind !== 'package') return { error: 'That is not a GENLOCK package.' };
  const org = origin || `package:${pkg.name}`;
  const map = new Map();
  const nid = (old) => {
    if (old == null) return old;
    if (!map.has(old)) map.set(old, uid());
    return map.get(old);
  };
  const out = { racks: [], devices: [], cables: [], notes: [], keptProfiles: [] };
  // definitions: add missing ones; an existing definition with the same id is kept as it is
  const allProfiles = { ...(pkg.profiles ?? {}) };
  for (const t of pkg.racks ?? []) Object.assign(allProfiles, t.profiles ?? {});
  for (const [pid, p] of Object.entries(allProfiles)) {
    if (!file.gearProfiles[pid]) file.gearProfiles[pid] = clone(p);
    else if (JSON.stringify(file.gearProfiles[pid]) !== JSON.stringify(p)) out.keptProfiles.push(file.gearProfiles[pid].name ?? pid);
  }
  for (const t of pkg.racks ?? []) {
    const before = new Set(Object.keys(file.cables));
    const r = applyRackTemplate(file, t, { zone, map, origin: org });
    if (r.error) { out.notes.push(`${t.name}: ${r.error}`); continue; }
    out.racks.push(r.code);
    for (const id of Object.keys(file.cables)) if (!before.has(id)) out.cables.push(id);
    for (const d of t.devices) out.devices.push(nid(d.id));
  }
  const names = new Set(vals(file.devices).map((d) => d.label));
  for (const d of pkg.devices ?? []) {
    const id = nid(d.id);
    let label = d.label;
    for (let i = 2; names.has(label); i++) label = `${d.label} ${i}`;
    names.add(label);
    const dev = { ...clone(d), id, label, zone: zone || d.zone || '', origin: org, links: (d.links ?? []).map((l) => ({ ...l, id: uid(), a: nid(l.a), b: nid(l.b) })) };
    delete dev.rack;
    delete dev.eng;
    file.devices[id] = dev;
    if (rackId && file.racks?.[rackId] && (file.gearProfiles[d.profileId]?.ru ?? 1) > 0) {
      const n = span(file, dev);
      const at = firstFree(file, rackId, n, 'front');
      if (at != null) dev.rack = { rackId, ru: at, side: 'front' };
      else out.notes.push(`${label}: no free ${n} RU in ${rackCode(file.racks[rackId])}; added without a rack.`);
    }
    out.devices.push(id);
  }
  for (const p of pkg.ports ?? []) file.ports[nid(p.id)] = { ...clone(p), id: nid(p.id), deviceId: nid(p.deviceId) };
  const rackOfPort = (pid) => file.devices[file.ports[pid]?.deviceId]?.rack?.rackId ?? null;
  for (const c of pkg.cables ?? []) {
    const s = nid(c.source_port_id), d = nid(c.destination_port_id);
    if (!file.ports[s] || !file.ports[d]) { out.notes.push(`${c.cable_tag ?? 'A connection'}: an end is missing in the package; skipped.`); continue; }
    const ra = rackOfPort(s), rb = rackOfPort(d);
    const code = ra && ra === rb ? nextCode(file, 'internal', { rack: rackCode(file.racks[ra]) }) : nextCode(file, 'external');
    const id = nid(c.id);
    const nc = { ...clone(c), id, cable_tag: code, source_port_id: s, destination_port_id: d, deployment_status: 'PLANNED', origin: org };
    for (const k of ['workflow', 'verification', 'case_id', 'loomId', 'loom', 'rev']) delete nc[k];
    file.cables[id] = nc;
    out.cables.push(id);
  }
  log(file, 'add-to-show', `${pkg.name}: ${out.racks.length} rack(s), ${out.devices.length} device(s), ${out.cables.length} connection(s)`);
  return out;
}

// ---------------------------------------------------------------- 4. copy from another show

/** What can be copied out of another show: its racks and the devices that are not in a rack. */
export function copyCandidates(source) {
  const racks = vals(source?.racks).map((r) => ({ id: r.id, name: r.name, code: rackCode(r), ru: r.ru, devices: vals(source.devices).filter((d) => d.rack?.rackId === r.id).length }));
  const loose = vals(source?.devices).filter((d) => !d.rack?.rackId).map((d) => ({ id: d.id, label: d.label, profile: source.gearProfiles?.[d.profileId]?.name ?? '' }));
  return { racks, loose };
}

export function copyFromShow(target, source, { rackIds = [], deviceIds = [], zone = '' } = {}) {
  if (!source?.show) return { error: 'That show could not be read.' };
  if (source.show.id === target.show?.id) return { error: 'Pick a different show to copy from.' };
  const pkg = capturePackage(source, { name: `From ${source.show.name}`, rackIds, deviceIds });
  return applyPackage(target, pkg, { zone, origin: `copy:${source.show.name}` });
}

// ---------------------------------------------------------------- 5. import

/** RFC-4180-ish CSV reader (quotes, doubled quotes, CRLF). */
export function parseCsv(text) {
  const rows = [];
  let row = [], cell = '', q = false;
  const s = String(text ?? '').replace(/^﻿/, '');
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) {
      if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',' || ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && s[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
}

const COLS = {
  name: ['name', 'item', 'equipment', 'description', 'device'],
  model: ['model', 'part', 'part number', 'model number'],
  def: ['definition', 'definition id', 'profile', 'profile id', 'library id'],
  qty: ['qty', 'quantity', 'count', 'qnty'],
  rack: ['rack', 'rack id', 'rack code'],
  ru: ['ru', 'u', 'position', 'rack position', 'rack u'],
  side: ['side', 'face'],
  zone: ['zone', 'location', 'area'],
  label: ['label', 'tag', 'asset label', 'instance'],
};

/** Read an import file and say exactly what would happen. Nothing is changed. */
export function previewImport(file, text, appLibrary = []) {
  const t = String(text ?? '').trim();
  if (!t) return { error: 'The file is empty.' };
  if (t[0] === '{' || t[0] === '[') {
    let j;
    try { j = JSON.parse(t); } catch (e) { return { error: `Not valid JSON: ${e.message}` }; }
    if (j?.kind === 'package' || j?.kind === 'rack-template') {
      const pkg = asPackage(j);
      return { format: 'package', pkg, summary: `${pkg.name}: ${pkg.counts?.racks ?? pkg.racks.length} rack(s), ${pkg.counts?.devices ?? '?'} device(s), ${pkg.counts?.cables ?? '?'} connection(s)` };
    }
    if (j?.show && j?.devices && j?.racks) {
      const pkg = capturePackage(j, { name: `Import from ${j.show.name ?? 'show file'}`, rackIds: Object.keys(j.racks), deviceIds: vals(j.devices).filter((d) => !d.rack?.rackId).map((d) => d.id) });
      return { format: 'package', pkg, summary: `Show file "${j.show.name ?? ''}": ${pkg.counts.racks} rack(s), ${pkg.counts.devices} device(s), ${pkg.counts.cables} connection(s). The show itself is not opened or replaced; its equipment is added to this show.` };
    }
    if (Array.isArray(j)) return previewRows(file, j.map((o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [low(k), v]))), appLibrary);
    return { error: 'This JSON is not a GENLOCK package, rack template or show file.' };
  }
  const rows = parseCsv(t);
  if (rows.length < 2) return { error: 'The CSV needs a header row and at least one item.' };
  const head = rows[0].map(low);
  const objs = rows.slice(1).map((r) => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
  return previewRows(file, objs, appLibrary);
}

function pick(o, key) {
  for (const k of COLS[key]) if (o[k] != null && String(o[k]).trim() !== '') return String(o[k]).trim();
  return '';
}

function previewRows(file, objs, appLibrary) {
  const entries = libraryEntries(file, appLibrary);
  const byId = new Map(entries.map((p) => [p.id, p]));
  const byModel = new Map();
  const byName = new Map();
  for (const p of entries) {
    if (p.model) byModel.set(low(p.model), p);
    byName.set(low(p.name), p);
  }
  const racks = vals(file.racks);
  const names = new Set(vals(file.devices).map((d) => d.label));
  const known = Object.values(COLS).flat();
  if (!objs.some((o) => known.some((k) => k in o))) return { error: `No recognised columns. Use: name, model, qty, rack, ru, side, zone, label (or definition id).` };
  const rows = objs.map((o, i) => {
    const name = pick(o, 'name'), model = pick(o, 'model'), def = pick(o, 'def');
    const issues = [];
    let match = null, by = null;
    if (def && byId.has(def)) { match = byId.get(def); by = 'definition id'; }
    else if (model && byModel.has(low(model))) { match = byModel.get(low(model)); by = 'model'; }
    else if (name && byName.has(low(name))) { match = byName.get(low(name)); by = 'name'; }
    if (!name && !model && !def) issues.push({ sev: 'error', text: 'No name, model or definition; row skipped.' });
    else if (!match) issues.push({ sev: 'warn', text: 'No matching definition. It will be added as an unverified placeholder with no ports, weight or power.' });
    const qRaw = pick(o, 'qty');
    let qty = qRaw === '' ? 1 : Math.floor(+qRaw);
    if (!(qty >= 1)) { issues.push({ sev: 'warn', text: `Quantity "${qRaw}" is not a number; using 1.` }); qty = 1; }
    const rackTxt = pick(o, 'rack');
    const rack = rackTxt ? racks.find((r) => low(rackCode(r)) === low(rackTxt) || low(r.name) === low(rackTxt) || low(`${rackCode(r)} · ${r.name}`) === low(rackTxt)) : null;
    if (rackTxt && !rack) issues.push({ sev: 'warn', text: `Rack "${rackTxt}" is not in this show; it will be added without a rack.` });
    const ruTxt = pick(o, 'ru');
    const ru = ruTxt === '' ? null : Math.floor(+ruTxt);
    if (ruTxt !== '' && !(ru >= 1)) issues.push({ sev: 'warn', text: `Rack position "${ruTxt}" is not a number; first free space is used.` });
    if (rack && match && match.ru === 0) issues.push({ sev: 'warn', text: `${match.name} is not rack-mounted; it will be added without a rack.` });
    const label = pick(o, 'label');
    if (label && names.has(label)) issues.push({ sev: 'info', text: `"${label}" is already used; the new one gets a number after it.` });
    if (match?.est) issues.push({ sev: 'info', text: 'The library marks this definition as estimated; verify before use.' });
    return { i, name: name || match?.name || model || def, model, def, qty, matchId: match?.id ?? null, matchName: match?.name ?? null, by, rackId: rack?.id ?? null, rackTxt, ru: ru >= 1 ? ru : null, side: low(pick(o, 'side')) === 'rear' ? 'rear' : 'front', zone: pick(o, 'zone'), label, issues, skip: !name && !model && !def };
  });
  return { format: 'rows', rows, summary: `${rows.filter((r) => !r.skip).length} row(s), ${rows.filter((r) => r.matchId).length} matched to a definition, ${rows.filter((r) => !r.skip && !r.matchId).length} unmatched` };
}

/** Placeholder definition for an unmatched import row: a name, and nothing invented. */
export function placeholderProfile(row) {
  const slug = low(row.model || row.name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'item';
  return { id: `import-${slug}`, cat: 'Imported', kind: 'imported', name: row.name || row.model, model: row.model || '', ru: null, est: true, ports: { ins: [], outs: [], net: [] }, rows: [], notes: 'Added by import with no matching library definition. Ports, rack units, weight and power are unknown; fill them in or replace this device.' };
}

/** Apply a preview. `choices` maps row index → definition id to override the match; `skip` row indexes are left out. */
export function applyImport(file, preview, appLibrary = [], { choices = {}, skip = [], zone = '' } = {}) {
  if (!preview || preview.error) return { error: preview?.error ?? 'Nothing to import.' };
  if (preview.format === 'package') return applyPackage(file, preview.pkg, { zone, origin: `import:${preview.pkg.name}` });
  const entries = new Map(libraryEntries(file, appLibrary).map((p) => [p.id, p]));
  const out = { devices: [], notes: [], placeholders: 0 };
  const skipSet = new Set(skip);
  for (const r of preview.rows) {
    if (r.skip || skipSet.has(r.i)) continue;
    let profile = entries.get(choices[r.i] ?? r.matchId) ?? null;
    if (!profile) {
      profile = placeholderProfile(r);
      if (file.gearProfiles[profile.id]) profile = file.gearProfiles[profile.id];
      else out.placeholders++;
    }
    const res = addFromLibrary(file, { profile, qty: r.qty, rackId: r.rackId && profile.ru !== 0 ? r.rackId : null, ru: r.ru, side: r.side, zone: r.zone || zone, label: r.label, origin: 'import' });
    if (res.error) out.notes.push(`Row ${r.i + 2} (${r.name}): ${res.error}`);
    out.devices.push(...(res.added ?? []));
    out.notes.push(...(res.notes ?? []).map((n) => `Row ${r.i + 2}: ${n}`));
  }
  return out;
}

// ---------------------------------------------------------------- 2. place in venue (helpers)

/** The venue item key the app uses for a device or rack, once it exists in the show. */
export function venueKeyFor(file, { deviceId = null, rackId = null }) {
  if (rackId) return `rack:${rackId}`;
  const d = file.devices?.[deviceId];
  if (d?.rack?.rackId) return `rack:${d.rack.rackId}`;
  return deviceId ? `cam:${deviceId}` : null;
}

/** Starting spot for a zone, from the venue's own zone points. */
export function zonePoint(file, zone) {
  const z = file.venue?.zones?.[zone];
  return z && Number.isFinite(z.x) && Number.isFinite(z.y) ? { x: Math.round(z.x), y: Math.round(z.y) } : null;
}
