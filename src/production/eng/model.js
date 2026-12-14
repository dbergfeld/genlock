// Engineering layer: one authoritative graph built on GENLOCK's existing collections.
//
//   gearProfiles  equipment definitions (library)            -- existing
//   devices       equipment instances in this show           -- existing (+ optional eng fields)
//   ports         port instances, one per physical connector -- existing (+ signal, connector)
//   cables        physical connections port -> port          -- existing (+ eng fields below)
//   racks         rack instances                             -- existing (+ code)
//   patchPanels   panel layouts, now linked to a device      -- existing (+ deviceId, connectors)
//   looms         looms with members that reference cables   -- existing
//   truck.cases   cases                                      -- existing
//   routes        configured router/switcher crosspoints     -- existing
//
// file.engineering holds only what has no home yet: naming rules, logical signals,
// issued revisions, verification records, field changes and a capped log. It never
// holds a copy of a device, port or cable. Every view reads the records above.

export const ENG_SCHEMA = 1;

export function uid() {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'e-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}
export const now = () => new Date().toISOString();
export const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));

export const DEFAULT_NAMING = {
  rack: { pattern: 'R{n:2}', start: 1 },
  panel: { pattern: '{rack}-PP{n:2}', start: 1 },
  internal: { pattern: '{rack}-I-{n:3}', start: 1 },
  external: { pattern: 'C-{n:3}', start: 101 },
  loom: { pattern: 'L-{n:3}', start: 1 },
  loomMember: { pattern: '{loom}-{n:2}', start: 1 },
  case: { pattern: 'CASE-{n:3}', start: 1 },
  signal: { pattern: 'SIG-{n:3}', start: 1 },
};

export function emptyEngineering() {
  return {
    schemaVersion: ENG_SCHEMA,
    naming: clone(DEFAULT_NAMING),
    signals: {}, // logical signals: { id, code, name, type, notes }
    revisions: [], // issued, frozen; never edited
    verifications: [], // { id, at, by, target:{kind,id}, result, note, revisionNo }
    fieldChanges: [], // crew-reported changes awaiting engineering review
    layouts: {}, // saved diagram layouts { [name]: { nodes: { id: {x,y} } } }
    log: [],
  };
}

export function eng(file) {
  if (!file.engineering || typeof file.engineering !== 'object') file.engineering = emptyEngineering();
  const e = file.engineering;
  const base = emptyEngineering();
  for (const k of Object.keys(base)) if (e[k] === undefined) e[k] = base[k];
  for (const k of Object.keys(DEFAULT_NAMING)) if (!e.naming[k]) e.naming[k] = clone(DEFAULT_NAMING[k]);
  return e;
}

export function log(file, action, detail) {
  const e = eng(file);
  e.log.push({ at: now(), action, detail });
  if (e.log.length > 300) e.log.splice(0, e.log.length - 300);
}

// ---------------------------------------------------------------- lookups (pure)

export const vals = (o) => Object.values(o ?? {});
export const profileOf = (file, dev) => (dev ? file.gearProfiles?.[dev.profileId] ?? null : null);
export const portsOf = (file, devId) => vals(file.ports).filter((p) => p.deviceId === devId);
export const deviceOfPort = (file, portId) => file.devices?.[file.ports?.[portId]?.deviceId] ?? null;
export const rackOfDevice = (file, dev) => (dev?.rack?.rackId ? file.racks?.[dev.rack.rackId] ?? null : null);

/** Map port id -> cables touching it. */
export function cableIndex(file) {
  const m = new Map();
  for (const c of vals(file.cables)) {
    for (const p of [c.source_port_id, c.destination_port_id]) {
      if (!p) continue;
      if (!m.has(p)) m.set(p, []);
      m.get(p).push(c);
    }
  }
  return m;
}

export function rackCode(rack) {
  if (!rack) return '';
  if (rack.code) return rack.code;
  const m = /^\s*([A-Z]{1,3}-?\d{1,3})\b/.exec(rack.name ?? '');
  return m ? m[1] : rack.name ?? '';
}

export function portName(file, portId) {
  const p = file.ports?.[portId];
  if (!p) return '(missing port)';
  const d = file.devices?.[p.deviceId];
  return `${d?.label ?? '(missing device)'} · ${p.label}`;
}

/** Location string used on labels and crew cards: "R01 / PP01 / Front 01" or "Device · Port". */
export function portLocation(file, portId) {
  const p = file.ports?.[portId];
  if (!p) return '(missing port)';
  const d = file.devices?.[p.deviceId];
  const r = rackOfDevice(file, d);
  const panel = d?.eng?.panelId ? file.patchPanels?.[d.eng.panelId] : null;
  const devName = panel?.code ? panel.code.replace(/^.*-(PP\d+)$/, '$1') : d?.label ?? '?';
  return [r ? rackCode(r) : null, devName, p.label].filter(Boolean).join(' / ');
}

/** Internal = both ends in the same rack. Derived, never stored, so moving gear re-classifies it. */
export function cableKind(file, c) {
  const a = deviceOfPort(file, c.source_port_id);
  const b = deviceOfPort(file, c.destination_port_id);
  const ra = a?.rack?.rackId;
  const rb = b?.rack?.rackId;
  if (ra && rb && ra === rb) return { kind: 'internal', rackId: ra };
  return { kind: 'external', rackId: null };
}

export const FT_PER_M = 3.28084;
export const ftToM = (ft) => (ft == null ? null : Math.round((ft / FT_PER_M) * 100) / 100);
export const mToFt = (m) => (m == null ? null : Math.round(m * FT_PER_M * 100) / 100);
