// Legacy migration (versioned, idempotent, non-destructive).
//
// A legacy show is any show file without `production`. Migration never edits legacy
// records (ledWalls, devices, ports, cables, racks, truck, binder, quoteImports…); it
// builds the production layer that points at them:
//   - departments are activated only where configured data exists
//   - each configured LED wall becomes a screen system linked by ledWallId
//   - each device becomes one equipment record (legacy.deviceId), owner suggested from its
//     profile, label, rack and zone; ambiguous devices go to "unassigned" for review
//   - racks and truck cases are attributed by their recorded department
// Running it again changes nothing. `syncLegacy` keeps the registry in step when legacy
// tools add or remove devices later, without activating departments.

import { SCHEMA_VERSION, emptyProduction, prod, uid, now, clone, isActive, addDepartment, addSystem, systemsOf } from './model.js';
import { makeItem, OWNER_UNASSIGNED, OWNER_SHARED } from './equipment.js';
import { suggestDept } from './registry.js';
import { assignWallDevices, linkQuotes } from './quotelink.js';
export { assignWallDevices, linkQuotes, unlinkQuotes, quoteTarget } from './quotelink.js';

const LEGACY_DEPT = { led: 'screens', rig: 'rigging', srv: 'servers', server: 'servers', servers: 'servers', ppu: 'engineering', cam: 'cameras', camera: 'cameras', switch: 'switching', eng: 'engineering', video: 'engineering' };

export function needsMigration(file) {
  return !file?.production || (file.production.schemaVersion ?? 0) < SCHEMA_VERSION;
}

/** Is an LED wall real design work, or an untouched "Add a screen" default? */
export function wallConfigured(file, w) {
  if (!w) return false;
  if (w.tileProfileId) return true;
  if ((w.power?.breakouts ?? []).some((b) => b.distroPortId)) return true;
  if (Object.keys(w.data?.fibre ?? {}).length) return true;
  if (Object.values(file.cables ?? {}).some((c) => String(c.origin ?? '').startsWith(`led:${w.id}:`))) return true;
  return false;
}

/** Devices that stand for an LED wall in signal flow (no profile, label = wall name). */
function wallProxy(file, d) {
  if (d.profileId) return false;
  return Object.values(file.ledWalls ?? {}).some((w) => w.name === d.label);
}

export function deviceText(file, d) {
  const p = file.gearProfiles?.[d.profileId] ?? {};
  return [p.cat, p.name, p.model, d.label, d.profileId].filter(Boolean).join(' ');
}

export function deviceOwner(file, d) {
  const rack = d.rack?.rackId ? file.racks?.[d.rack.rackId] : null;
  const rd = rack?.rgo?.dept ? LEGACY_DEPT[rack.rgo.dept] : null;
  const p = file.gearProfiles?.[d.profileId] ?? {};
  // 1. the rack's recorded department is explicit user data: it wins
  if (rd) return rd;
  const text = deviceText(file, d);
  // 2. LED power homerun nodes belong to the screen that drives them
  if (/(^|\s)HR-\d+\b/.test(d.label ?? '')) return 'screens';
  // 3. show power is a shared resource
  if (/power|distro|pdu|\bups\b/i.test(`${p.cat ?? ''} ${d.label ?? ''}`)) return OWNER_SHARED;
  // 4. name/category hints
  return suggestDept(text);
}

function equipmentFromDevice(file, d, owner) {
  const p = file.gearProfiles?.[d.profileId] ?? {};
  return makeItem({
    profileId: d.profileId || null,
    name: d.label || p.name || 'Device',
    manufacturer: p.make ?? p.manufacturer ?? '',
    model: p.model ?? p.name ?? '',
    category: p.cat ?? '',
    role: 'primary',
    qty: 1,
    ownerDept: owner,
    supply: 'company',
    origin: 'migrated',
    status: 'unconfirmed',
    rwRef: p.icode ? { icode: p.icode } : null,
    legacy: { deviceId: d.id },
  });
}

/**
 * Detect what a legacy show actually contains. Pure.
 */
export function detectLegacy(file) {
  const walls = Object.values(file.ledWalls ?? {});
  const configured = walls.filter((w) => wallConfigured(file, w));
  const devices = Object.values(file.devices ?? {}).filter((d) => !wallProxy(file, d));
  const owners = devices.map((d) => [d, deviceOwner(file, d)]);
  const cases = file.truck?.cases ?? [];
  const caseDepts = new Set(cases.map((c) => LEGACY_DEPT[c.dept]).filter(Boolean));
  const rackDepts = new Set(Object.values(file.racks ?? {}).map((r) => LEGACY_DEPT[r.rgo?.dept]).filter(Boolean));
  const cameraPlot = Object.values(file.productionPatches ?? {}).some((pp) => (pp.plot?.pieces ?? []).some((x) => x.kind === 'camera'));
  const depts = new Set();
  if (configured.length) depts.add('screens');
  for (const [, o] of owners) if (o && o !== OWNER_SHARED) depts.add(o);
  for (const d of caseDepts) depts.add(d);
  for (const d of rackDepts) depts.add(d);
  if (cameraPlot) depts.add('cameras');
  return {
    walls: configured,
    unconfiguredWalls: walls.filter((w) => !configured.includes(w)),
    devices: owners.map(([d, o]) => ({ id: d.id, label: d.label, owner: o ?? OWNER_UNASSIGNED })),
    departments: [...depts],
    cases: cases.length,
    racks: Object.keys(file.racks ?? {}).length,
    cables: Object.keys(file.cables ?? {}).length,
    quoteLines: Object.values(file.quoteImports ?? {}).reduce((a, q) => a + (q.rows?.length ?? q.lines?.length ?? 0), 0),
  };
}

/**
 * Migrate a legacy file in place (adds file.production). Idempotent.
 * Returns the migration report, or null when nothing was needed.
 */
export function migrate(file, { at = now() } = {}) {
  if (!needsMigration(file)) return null;
  if (file.production && file.production.schemaVersion < SCHEMA_VERSION) {
    // future schema steps go here, one `if (v < N)` block each, never rewriting history
    file.production = clone(file.production);
    try {
      assignWallDevices(file);
      linkQuotes(file, { at });
    } catch (e) {
      console.error('GENLOCK scope upgrade: quote and screen linking skipped', e);
    }
    file.production.schemaVersion = SCHEMA_VERSION;
    return { upgraded: true };
  }
  const det = detectLegacy(file);
  const legacyEmpty = !det.walls.length && !det.devices.length && !det.cases && !det.racks && !det.cables;
  file.production = emptyProduction(legacyEmpty ? 'blank' : 'migration');
  const p = file.production;
  for (const d of det.departments) {
    addDepartment(file, d);
    // Departments created by migration keep the show's existing readiness until someone reviews them.
    p.departments[d].migrated = true;
  }
  // screens: one system per configured wall, grouped notes from ledSystems kept as links
  for (const w of det.walls) {
    const s = addSystem(file, 'screens', { name: w.name || 'Screen', type: 'led-wall', links: { ledWallId: w.id }, origin: 'migration' });
    const grp = Object.values(file.ledSystems ?? {}).find((g) => (g.surfaces ?? []).some((x) => x.wallId === w.id));
    if (grp) s.links.ledSystemId = grp.id;
  }
  // devices → equipment (one record each, quantity 1, never merged or dropped)
  const byOwner = {};
  for (const d of Object.values(file.devices ?? {})) {
    if (wallProxy(file, d)) continue;
    const owner = deviceOwner(file, d) ?? OWNER_UNASSIGNED;
    const e = equipmentFromDevice(file, d, owner === OWNER_SHARED || owner === OWNER_UNASSIGNED || isActive(file, owner) ? owner : OWNER_UNASSIGNED);
    if (owner === OWNER_SHARED) e.shared = true;
    p.equipment[e.id] = e;
    (byOwner[e.ownerDept] ??= []).push(e);
  }
  // give non-screen departments one migrated system holding their devices
  for (const [dept, list] of Object.entries(byOwner)) {
    if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) continue;
    let sys = dept === 'screens' ? systemsOf(file, 'screens').find((s) => s.type === 'shared') : null;
    if (!sys) sys = addSystem(file, dept, { name: dept === 'screens' ? 'Shared screen equipment' : `${cap(dept)} (from existing show)`, type: dept === 'screens' ? 'shared' : undefined, origin: 'migration' });
    for (const e of list) e.ownerSystem = sys.id;
  }
  for (const dept of det.departments) {
    if (!systemsOf(file, dept).length && dept !== 'screens') addSystem(file, dept, { name: `${cap(dept)} (from existing show)`, origin: 'migration' });
  }
  for (const r of Object.values(file.racks ?? {})) {
    const d = LEGACY_DEPT[r.rgo?.dept];
    p.rackAssignments[r.id] = { dept: d && isActive(file, d) ? d : 'shared', systemId: null };
  }
  for (const c of file.truck?.cases ?? []) {
    const d = LEGACY_DEPT[c.dept];
    if (d && isActive(file, d)) p.caseAssignments[c.id] = { dept: d };
  }
  try {
    assignWallDevices(file);
    linkQuotes(file, { at });
  } catch (e) {
    console.error('GENLOCK migration: quote and screen linking skipped', e);
  }
  p.migration = {
    at,
    fromFileVersion: file.version ?? null,
    report: {
      departments: det.departments,
      screens: det.walls.map((w) => w.name),
      unconfiguredScreens: det.unconfiguredWalls.map((w) => w.name),
      equipment: Object.keys(p.equipment).length,
      unassigned: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
      shared: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_SHARED).length,
      cases: det.cases,
      racks: det.racks,
      cables: det.cables,
      quoteLines: det.quoteLines,
    },
  };
  return p.migration.report;
}

/**
 * Keep device-backed equipment in step with legacy tools (Racks, Cables, PPU import…).
 * New devices get a record (owner = suggested department if active, else unassigned).
 * Devices that disappeared: their unconfirmed records are dropped, protected ones flagged.
 * Returns true if anything changed.
 */
export function syncLegacy(file) {
  if (!file.production) return false;
  const p = file.production;
  const seen = new Set();
  let changed = false;
  for (const e of Object.values(p.equipment)) if (e.legacy?.deviceId) seen.add(e.legacy.deviceId);
  for (const d of Object.values(file.devices ?? {})) {
    if (seen.has(d.id) || wallProxy(file, d)) continue;
    const o = deviceOwner(file, d);
    const owner = o === OWNER_SHARED ? OWNER_SHARED : o && isActive(file, o) ? o : OWNER_UNASSIGNED;
    const e = equipmentFromDevice(file, d, owner);
    e.origin = 'migrated';
    e.fromTool = true;
    if (owner === OWNER_SHARED) e.shared = true;
    p.equipment[e.id] = e;
    changed = true;
  }
  for (const e of Object.values(p.equipment)) {
    if (!e.legacy?.deviceId || file.devices?.[e.legacy.deviceId]) continue;
    if (e.status === 'confirmed' || e.caseId || e.rwRef?.icode) {
      if (!e.legacyGone) { e.legacyGone = true; changed = true; }
    } else {
      delete p.equipment[e.id];
      changed = true;
    }
  }
  // screens linked to walls that were deleted in the LED tools
  for (const s of Object.values(p.systems)) {
    const gone = s.links?.ledWallId && !file.ledWalls?.[s.links.ledWallId];
    if (gone && !s.wallGone) { s.wallGone = true; changed = true; }
    if (!gone && s.wallGone) { delete s.wallGone; changed = true; }
  }
  return changed;
}

/** Copy for a duplicated show: same records, new identifiers, links kept consistent. */
export function reidentify(production) {
  if (!production) return production;
  const p = clone(production);
  const sysMap = {};
  const systems = {};
  for (const s of Object.values(p.systems)) {
    const id = uid();
    sysMap[s.id] = id;
    systems[id] = { ...s, id };
  }
  const eqMap = {};
  const equipment = {};
  for (const e of Object.values(p.equipment)) {
    const id = uid();
    eqMap[e.id] = id;
    equipment[id] = {
      ...e,
      id,
      ownerSystem: e.ownerSystem ? sysMap[e.ownerSystem] ?? null : null,
      associated: (e.associated ?? []).map((a) => ({ ...a, systemId: a.systemId ? sysMap[a.systemId] ?? null : null })),
      status: 'unconfirmed',
    };
  }
  const allocations = {};
  for (const a of Object.values(p.allocations)) {
    const id = uid();
    allocations[id] = { ...a, id, equipmentId: eqMap[a.equipmentId], systemId: a.systemId ? sysMap[a.systemId] ?? null : null };
  }
  const ep = (x) => (x && !x.external ? { ...x, systemId: x.systemId ? sysMap[x.systemId] ?? null : null, equipmentId: x.equipmentId ? eqMap[x.equipmentId] ?? null : null } : x);
  const connections = {};
  for (const c of Object.values(p.connections)) {
    const id = uid();
    connections[id] = { ...c, id, from: ep(c.from), to: ep(c.to) };
  }
  for (const r of Object.values(p.rackAssignments)) if (r.systemId) r.systemId = sysMap[r.systemId] ?? null;
  return { ...p, systems, equipment, allocations, connections, origin: 'copy', copiedAt: now(), log: [] };
}

function cap(s) {
  return { screens: 'Screens', rigging: 'Rigging', cameras: 'Cameras', switching: 'Switching', engineering: 'Engineering', servers: 'Servers', additional: 'Additional equipment' }[s] ?? s;
}
