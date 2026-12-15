// Versioned production data model, stored inside the existing show file as `file.production`.
// The show file is what GENLOCK already saves locally, syncs to Supabase and snapshots into
// revisions, so the modular scope rides on the existing persistence without schema changes.
//
// All functions take the show file (a plain object or an immer draft) and mutate
// `file.production` in place. They never touch legacy records (ledWalls, devices, racks,
// cables, truck) except where a function's doc says so (duplicateSystem for screens).

import { BY_ID, getDept, normalizeSelection } from './registry.js';

export const SCHEMA_VERSION = 2;

export function uid() {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return 'p-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export const now = () => new Date().toISOString();

/** Deep copy that also works on immer drafts (structuredClone cannot clone a Proxy). */
export function clone(x) {
  return x === undefined ? undefined : JSON.parse(JSON.stringify(x));
}

export function emptyProduction(origin = 'blank') {
  return {
    schemaVersion: SCHEMA_VERSION,
    origin, // blank | scope | template | copy | migration | quote
    departments: {},
    systems: {},
    equipment: {},
    allocations: {},
    connections: {},
    dependencies: {},
    rackAssignments: {},
    caseAssignments: {},
    cableAssignments: {},
    packages: {},
    log: [],
  };
}

/** Ensure the production block exists and has every collection (forward-compatible fill). */
export function prod(file) {
  if (!file.production || typeof file.production !== 'object') file.production = emptyProduction('blank');
  const p = file.production;
  const base = emptyProduction(p.origin ?? 'blank');
  for (const k of Object.keys(base)) if (p[k] === undefined) p[k] = base[k];
  return p;
}

export function log(file, action, detail) {
  const p = prod(file);
  p.log.push({ at: now(), action, detail });
  if (p.log.length > 200) p.log.splice(0, p.log.length - 200);
}

// ---------------------------------------------------------------- departments / scope

export function deptState(file, id) {
  return file.production?.departments?.[id] ?? null;
}

export function isActive(file, id) {
  const d = getDept(id);
  if (!d) return false;
  if (d.container) return d.children.some((c) => isActive(file, c));
  return deptState(file, id)?.status === 'active';
}

/** Active work departments (containers excluded), in registry order. */
export function activeDepts(file) {
  return Object.keys(BY_ID).filter((id) => !BY_ID[id].container && isActive(file, id));
}

export function archivedDepts(file) {
  return Object.keys(BY_ID).filter((id) => deptState(file, id)?.status === 'archived');
}

export function isEmptyScope(file) {
  return activeDepts(file).length === 0 && liveEquipment(file).length === 0;
}

/**
 * Add a department: creates its empty workspace only. No equipment, no systems,
 * no other department. Re-adding an archived department restores it.
 */
export function addDepartment(file, id) {
  const d = getDept(id);
  if (!d) throw new Error(`Unknown department ${id}`);
  if (d.container) {
    // Selecting PPU alone adds nothing: its subsections are chosen independently.
    return [];
  }
  const p = prod(file);
  const cur = p.departments[id];
  if (cur?.status === 'active') return [];
  if (cur?.status === 'archived') {
    restoreDepartment(file, id);
    return [id];
  }
  p.departments[id] = { id, status: 'active', addedAt: now(), settings: {} };
  log(file, 'add-department', id);
  return [id];
}

/** A migrated department's new checks start counting once someone has reviewed it. */
export function markReviewed(file, id) {
  const d = prod(file).departments[id];
  if (!d) throw new Error(`${getDept(id)?.name ?? id} is not in this show's production scope.`);
  d.reviewed = now();
  log(file, 'review-department', id);
}

export function needsReview(file, id) {
  const d = file.production?.departments?.[id];
  return !!(d && d.migrated && !d.reviewed);
}

export function setScope(file, ids) {
  const added = [];
  for (const id of normalizeSelection(ids)) added.push(...addDepartment(file, id));
  return added;
}

export function systemsOf(file, dept, { archived = false } = {}) {
  return Object.values(file.production?.systems ?? {})
    .filter((s) => s.dept === dept && (archived || !s.archived))
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
}

export function liveEquipment(file) {
  const p = file.production;
  if (!p) return [];
  return Object.values(p.equipment).filter((e) => !e.archived && !e.removed);
}

/** Is the department populated (anything worth protecting)? */
export function isPopulated(file, id) {
  const p = file.production;
  if (!p) return false;
  return (
    Object.values(p.systems).some((s) => s.dept === id) ||
    Object.values(p.equipment).some((e) => e.ownerDept === id || (e.associated ?? []).some((a) => a.dept === id)) ||
    Object.values(p.connections).some((c) => c.from?.dept === id || c.to?.dept === id)
  );
}

/**
 * What removing a department would affect. Pure: changes nothing.
 * `readiness` is an optional function (file) => {pct,total} so the review can show the change.
 */
export function removalImpact(file, id, readiness) {
  const p = prod(file);
  const systems = systemsOf(file, id);
  const sysIds = new Set(systems.map((s) => s.id));
  const owned = Object.values(p.equipment).filter((e) => !e.removed && e.ownerDept === id);
  const sharedOut = owned.filter((e) => (e.associated ?? []).some((a) => a.dept !== id));
  const sharedIn = Object.values(p.equipment).filter(
    (e) => !e.removed && e.ownerDept !== id && (e.associated ?? []).some((a) => a.dept === id),
  );
  const connections = Object.values(p.connections).filter((c) => c.from?.dept === id || c.to?.dept === id);
  const cases = owned.filter((e) => e.caseId);
  const legacyCases = Object.entries(p.caseAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
  const racks = Object.entries(p.rackAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
  const rentalworks = owned.filter((e) => e.rwRef?.icode || e.rwRef?.quote);
  const confirmed = owned.filter((e) => e.status === 'confirmed');
  const deps = Object.values(p.dependencies).filter((d) => d.dept === id || d.fulfilledBy === id);
  const out = {
    dept: id,
    populated: isPopulated(file, id),
    systems,
    equipment: owned,
    shared: [...sharedOut, ...sharedIn],
    connections,
    cases,
    legacyCases,
    racks,
    rentalworks,
    approvals: confirmed,
    dependencies: deps,
    legacyData: systems.filter((s) => s.links?.ledWallId).map((s) => s.links.ledWallId),
    sysIds: [...sysIds],
  };
  if (readiness) {
    const before = readiness(file);
    const sim = clone(file);
    archiveDepartment(sim, id, {});
    const after = readiness(sim);
    out.readiness = { before, after };
  }
  return out;
}

/**
 * Archive (reversible removal). Options for equipment shared with other departments:
 *   shared: 'move-shared' (default) → ownership moves to Shared resources, still counted once
 *           'reassign'               → ownership moves to `reassignTo` (an active department)
 * Exclusively-owned equipment is archived with the department, never deleted.
 * Legacy design data (LED walls, racks, cables, truck) is never touched.
 */
export function archiveDepartment(file, id, { shared = 'move-shared', reassignTo = null } = {}) {
  const p = prod(file);
  const st = p.departments[id];
  if (!st) return false;
  if (!isPopulated(file, id)) {
    delete p.departments[id];
    for (const [k, d] of Object.entries(p.dependencies)) if (d.dept === id) delete p.dependencies[k];
    log(file, 'remove-empty-department', id);
    return true;
  }
  const archive = { at: now(), systems: [], equipment: [], moved: [] };
  for (const s of Object.values(p.systems)) {
    if (s.dept === id && !s.archived) {
      s.archived = true;
      s.archivedWithDept = true;
      archive.systems.push(s.id);
    }
  }
  for (const e of Object.values(p.equipment)) {
    if (e.removed) continue;
    const others = (e.associated ?? []).filter((a) => a.dept !== id);
    if (e.ownerDept === id) {
      if (others.length || e.shared) {
        const to = shared === 'reassign' && reassignTo && isActive(file, reassignTo) ? reassignTo : 'shared';
        archive.moved.push({ id: e.id, from: id, fromSystem: e.ownerSystem ?? null, to });
        e.ownerDept = to;
        e.ownerSystem = to === 'shared' ? null : others.find((a) => a.dept === to)?.systemId ?? null;
        e.shared = to === 'shared' ? true : e.shared;
      } else {
        e.archived = true;
        archive.equipment.push(e.id);
      }
    }
  }
  st.status = 'archived';
  st.archivedAt = archive.at;
  st.archive = archive;
  log(file, 'archive-department', id);
  return true;
}

export function restoreDepartment(file, id) {
  const p = prod(file);
  const st = p.departments[id];
  if (!st || st.status !== 'archived') return false;
  const a = st.archive ?? { systems: [], equipment: [], moved: [] };
  for (const sid of a.systems) if (p.systems[sid]) { p.systems[sid].archived = false; delete p.systems[sid].archivedWithDept; }
  for (const eid of a.equipment) if (p.equipment[eid]) p.equipment[eid].archived = false;
  for (const m of a.moved) {
    const e = p.equipment[m.id];
    // Only move back what nobody has re-homed since.
    if (e && e.ownerDept === m.to) {
      e.ownerDept = m.from;
      e.ownerSystem = m.fromSystem;
    }
  }
  st.status = 'active';
  st.restoredAt = now();
  delete st.archive;
  delete st.archivedAt;
  if (getDept(id)?.parent) {
    /* parent container is derived, nothing to store */
  }
  log(file, 'restore-department', id);
  return true;
}

// ---------------------------------------------------------------- systems

export function addSystem(file, dept, fields = {}) {
  const d = getDept(dept);
  if (!d || d.container) throw new Error(`Systems belong to a work department, not ${dept}`);
  if (!isActive(file, dept)) throw new Error(`Add ${d.name} to the production scope first.`);
  const p = prod(file);
  const n = systemsOf(file, dept, { archived: true }).length;
  const id = fields.id ?? uid();
  p.systems[id] = {
    id,
    dept,
    type: fields.type ?? d.systemTypes[0]?.id ?? 'group',
    name: (fields.name ?? `${cap(d.systemNoun ?? 'system')} ${n + 1}`).trim(),
    order: fields.order ?? n,
    links: fields.links ?? {},
    settings: fields.settings ?? {},
    outputs: fields.outputs ?? [],
    supply: fields.supply ?? null,
    notes: fields.notes ?? '',
    createdAt: now(),
    origin: fields.origin ?? 'manual',
  };
  log(file, 'add-system', `${dept}:${p.systems[id].name}`);
  return p.systems[id];
}

export function renameSystem(file, id, name) {
  const s = prod(file).systems[id];
  if (!s || !name?.trim()) return false;
  s.name = name.trim();
  return true;
}

export function updateSystem(file, id, patch) {
  const s = prod(file).systems[id];
  if (!s) return false;
  Object.assign(s, patch);
  return true;
}

/** Remove a system. Populated systems are archived, empty ones deleted. */
export function removeSystem(file, id) {
  const p = prod(file);
  const s = p.systems[id];
  if (!s) return false;
  const eq = Object.values(p.equipment).filter((e) => !e.removed && e.ownerSystem === id);
  const refs = Object.values(p.equipment).filter((e) => (e.associated ?? []).some((a) => a.systemId === id));
  if (!eq.length && !refs.length && !s.links?.ledWallId) {
    delete p.systems[id];
    return 'deleted';
  }
  s.archived = true;
  for (const e of eq) {
    if ((e.associated ?? []).some((a) => a.systemId !== id)) {
      e.ownerSystem = null;
      e.shared = true;
    } else e.archived = true;
  }
  return 'archived';
}

export function restoreSystem(file, id) {
  const p = prod(file);
  const s = p.systems[id];
  if (!s) return false;
  s.archived = false;
  for (const e of Object.values(p.equipment)) if (e.ownerSystem === id) e.archived = false;
  return true;
}

/**
 * Duplicate a system with new identifiers. Its own (non-shared) equipment is copied as
 * independent records; shared equipment is referenced, not copied (still counted once).
 * Screens: the linked LED wall is deep-copied into file.ledWalls under a new id with fresh
 * breakout ids and unpatched power/data, so the copy can be patched independently.
 */
export function duplicateSystem(file, id, { name } = {}) {
  const p = prod(file);
  const s = p.systems[id];
  if (!s) throw new Error('No such system');
  const copy = clone(s);
  copy.id = uid();
  copy.name = name ?? uniqueName(file, s.dept, `${s.name} copy`);
  copy.order = systemsOf(file, s.dept, { archived: true }).length;
  copy.createdAt = now();
  copy.origin = 'duplicate';
  copy.duplicatedFrom = s.id;
  copy.archived = false;
  if (s.links?.ledWallId && file.ledWalls?.[s.links.ledWallId]) {
    const w = clone(file.ledWalls[s.links.ledWallId]);
    w.id = uid();
    w.name = copy.name;
    if (w.power?.breakouts) w.power.breakouts = w.power.breakouts.map((b) => ({ ...b, id: uid(), distroPortId: null }));
    if (w.data) w.data = { ...w.data, fibre: {}, confirmed: false };
    file.ledWalls[w.id] = w;
    copy.links = { ...copy.links, ledWallId: w.id };
  }
  p.systems[copy.id] = copy;
  for (const e of Object.values(p.equipment)) {
    if (e.removed || e.archived) continue;
    if (e.ownerSystem === s.id && !e.shared) {
      const ne = clone(e);
      ne.id = uid();
      ne.ownerSystem = copy.id;
      ne.status = 'unconfirmed';
      ne.caseId = null;
      ne.legacy = undefined;
      delete ne.legacy;
      ne.associated = (ne.associated ?? []).map((a) => (a.systemId === s.id ? { ...a, systemId: copy.id } : a));
      if (ne.calcKey) ne.calcKey = ne.calcKey; // same key, different system → no clash
      p.equipment[ne.id] = ne;
    } else if ((e.associated ?? []).some((a) => a.systemId === s.id) || (e.ownerSystem === s.id && e.shared)) {
      e.associated = [...(e.associated ?? []), { dept: copy.dept, systemId: copy.id, kind: 'reference' }];
    }
  }
  log(file, 'duplicate-system', `${s.name} → ${copy.name}`);
  return copy;
}

export function uniqueName(file, dept, base) {
  const names = new Set(systemsOf(file, dept, { archived: true }).map((s) => s.name));
  if (!names.has(base)) return base;
  for (let i = 2; ; i++) if (!names.has(`${base} ${i}`)) return `${base} ${i}`;
}

// ---------------------------------------------------------------- dependencies

/**
 * Dependency status, derived unless the user recorded one.
 *   internal: the satisfying department is active (not activated by us)
 *   external: recorded as supplied by another vendor / venue / client / department
 *   na:       recorded as not applicable
 *   outstanding: otherwise
 */
export function dependencyList(file) {
  const out = [];
  const p = file.production ?? {};
  for (const id of activeDepts(file)) {
    const d = getDept(id);
    for (const dep of d.dependencies ?? []) {
      if (dep.when === 'hasSystems' && !systemsOf(file, id).length) continue;
      const key = `${id}:${dep.id}`;
      const rec = p.dependencies?.[key];
      let status = rec?.status ?? null;
      if (!status || status === 'outstanding') status = isActive(file, dep.satisfiedBy) ? 'internal' : 'outstanding';
      out.push({ key, dept: id, need: dep.id, label: dep.label, satisfiedBy: dep.satisfiedBy, status, provider: rec?.provider ?? null, note: rec?.note ?? '' });
    }
  }
  return out;
}

export function setDependency(file, key, { status, provider = null, note = '' }) {
  const [dept, need] = key.split(':');
  prod(file).dependencies[key] = { key, dept, need, status, provider, note, at: now() };
}

// ---------------------------------------------------------------- utils

export function cap(s) {
  return s ? s[0].toUpperCase() + s.slice(1) : s;
}
