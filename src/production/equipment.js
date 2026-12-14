// Central, show-wide equipment registry. One record per physical requirement.
// Department and system workspaces are filtered views of these records; sharing a
// record with another department adds an association, never a second record, so the
// consolidated inventory counts it once.

import { getDept, SUPPLY_SOURCES } from './registry.js';
import { prod, uid, now, isActive, systemsOf } from './model.js';

const PULLS = new Set(SUPPLY_SOURCES.filter((s) => s.pulls).map((s) => s.id));
export const OWNER_SHARED = 'shared';
export const OWNER_UNASSIGNED = 'unassigned';

/** Effective quantity: a user override wins, the calculated figure stays visible. */
export function qtyOf(e) {
  return e.override?.qty ?? e.qty ?? 0;
}

function checkOwner(file, dept) {
  if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) return;
  const d = getDept(dept);
  if (!d || d.container) throw new Error(`Unknown department ${dept}`);
  // Adding equipment never activates a department.
  if (!isActive(file, dept)) throw new Error(`${d.name} is not in this show's production scope. Add the department first, or put the item in Shared resources.`);
}

export function makeItem(fields) {
  return {
    id: fields.id ?? uid(),
    profileId: fields.profileId ?? null,
    name: (fields.name ?? '').trim() || 'Unnamed item',
    manufacturer: fields.manufacturer ?? '',
    model: fields.model ?? '',
    category: fields.category ?? '',
    role: fields.role ?? 'primary',
    qty: Math.max(0, Number(fields.qty ?? 1) || 0),
    ownerDept: fields.ownerDept ?? OWNER_UNASSIGNED,
    ownerSystem: fields.ownerSystem ?? null,
    associated: fields.associated ?? [],
    shared: !!fields.shared,
    supply: fields.supply ?? 'company',
    provider: fields.provider ?? '',
    caseId: fields.caseId ?? null,
    rwRef: fields.rwRef ?? null,
    notes: fields.notes ?? '',
    origin: fields.origin ?? 'manual',
    status: fields.status ?? 'unconfirmed',
    createdAt: now(),
    ...(fields.calcKey ? { calcKey: fields.calcKey, calcQty: fields.qty ?? 0 } : {}),
    ...(fields.packageId ? { packageId: fields.packageId } : {}),
    ...(fields.templateId ? { templateId: fields.templateId } : {}),
    ...(fields.legacy ? { legacy: fields.legacy } : {}),
  };
}

export function addEquipment(file, fields) {
  checkOwner(file, fields.ownerDept ?? OWNER_UNASSIGNED);
  if (fields.ownerSystem) {
    const s = file.production?.systems?.[fields.ownerSystem];
    if (!s || s.dept !== fields.ownerDept) throw new Error('That system belongs to another department.');
  }
  const p = prod(file);
  const e = makeItem({ origin: 'manual', ...fields });
  p.equipment[e.id] = e;
  return e;
}

export function updateEquipment(file, id, patch) {
  const e = prod(file).equipment[id];
  if (!e) return null;
  if (patch.ownerDept && patch.ownerDept !== e.ownerDept) checkOwner(file, patch.ownerDept);
  const allowed = ['name', 'manufacturer', 'model', 'category', 'role', 'supply', 'provider', 'caseId', 'rwRef', 'notes', 'status', 'ownerDept', 'ownerSystem', 'shared', 'profileId'];
  for (const k of allowed) if (k in patch) e[k] = patch[k];
  if ('qty' in patch) {
    const q = Math.max(0, Number(patch.qty) || 0);
    if (e.calcKey) setOverride(file, id, q);
    else e.qty = q;
  }
  e.updatedAt = now();
  return e;
}

/** Override a calculated quantity; the calculated requirement stays visible in calcQty. */
export function setOverride(file, id, qty, by = '') {
  const e = prod(file).equipment[id];
  if (!e) return null;
  if (qty === null || qty === undefined || (e.calcKey && Number(qty) === e.calcQty)) {
    delete e.override;
  } else {
    e.override = { qty: Math.max(0, Number(qty) || 0), at: now(), by, calcQtyAtOverride: e.calcQty ?? e.qty };
  }
  return e;
}

/**
 * Remove an item. Confirmed, case-assigned or RentalWorks-linked records are protected:
 * they are marked removed (kept for history) unless `force`. Shared records are only
 * detached from the given department.
 */
export function removeEquipment(file, id, { fromDept = null, force = false } = {}) {
  const p = prod(file);
  const e = p.equipment[id];
  if (!e) return 'missing';
  if (fromDept && e.ownerDept !== fromDept && (e.associated ?? []).some((a) => a.dept === fromDept)) {
    e.associated = e.associated.filter((a) => a.dept !== fromDept);
    return 'detached';
  }
  const protectedRec = e.status === 'confirmed' || e.caseId || e.rwRef?.icode || e.legacy;
  if (protectedRec && !force) {
    e.removed = true;
    e.removedAt = now();
    return 'marked-removed';
  }
  delete p.equipment[id];
  for (const [k, a] of Object.entries(p.allocations)) if (a.equipmentId === id) delete p.allocations[k];
  return 'deleted';
}

/** Share a record with another department/system: a reference, never a copy. */
export function shareEquipment(file, id, dept, systemId = null, { qty = null, kind = 'reference' } = {}) {
  const e = prod(file).equipment[id];
  if (!e) return null;
  checkOwner(file, dept);
  e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && a.systemId === systemId));
  e.associated.push({ dept, systemId, kind, ...(qty ? { qty } : {}) });
  if (kind === 'allocation' && qty) {
    const aid = uid();
    prod(file).allocations[aid] = { id: aid, equipmentId: id, dept, systemId, qty };
  }
  return e;
}

export function unshareEquipment(file, id, dept, systemId = null) {
  const e = prod(file).equipment[id];
  if (!e) return null;
  e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && (systemId === null || a.systemId === systemId)));
  for (const [k, a] of Object.entries(prod(file).allocations)) if (a.equipmentId === id && a.dept === dept) delete prod(file).allocations[k];
  return e;
}

export function moveToShared(file, id) {
  const e = prod(file).equipment[id];
  if (!e) return null;
  if (e.ownerDept && e.ownerDept !== OWNER_SHARED && e.ownerDept !== OWNER_UNASSIGNED) {
    e.associated = [...(e.associated ?? []).filter((a) => a.dept !== e.ownerDept), { dept: e.ownerDept, systemId: e.ownerSystem, kind: 'reference' }];
  }
  e.ownerDept = OWNER_SHARED;
  e.ownerSystem = null;
  e.shared = true;
  return e;
}

/**
 * Merge calculated requirements for one system.
 *  - same (system, calcKey) → one record (no duplicates on repeat)
 *  - calculated qty is refreshed in calcQty/qty; a user override is kept and flagged
 *    `calcChanged` when the calculation moved underneath it
 *  - manual, package and template items are never touched
 *  - a requirement that is no longer calculated is deleted only if nothing depends on it
 *    (no override, not confirmed, no case, no RentalWorks link); otherwise flagged `calcStale`
 */
export function applyCalculated(file, systemId, items, { source = 'calculation' } = {}) {
  const p = prod(file);
  const s = p.systems[systemId];
  if (!s) throw new Error('No such system');
  const existing = Object.values(p.equipment).filter((e) => e.ownerSystem === systemId && e.origin === 'calculated' && e.calcKey);
  const byKey = new Map(existing.map((e) => [e.calcKey, e]));
  const seen = new Set();
  const res = { added: 0, updated: 0, unchanged: 0, stale: 0, removed: 0 };
  for (const it of items) {
    if (!it.calcKey) throw new Error('Calculated items need a calcKey');
    seen.add(it.calcKey);
    const q = Math.max(0, Number(it.qty) || 0);
    const cur = byKey.get(it.calcKey);
    if (!cur) {
      // Template lines are generic requirements: who supplies them is still to be determined.
      const supply = it.supply ?? (source === 'template' ? 'tbd' : undefined);
      const e = makeItem({ ...it, ...(supply ? { supply } : {}), qty: q, origin: 'calculated', ownerDept: s.dept, ownerSystem: systemId, calcSource: source });
      e.calcSource = source;
      p.equipment[e.id] = e;
      res.added++;
      continue;
    }
    delete cur.calcStale;
    const changed = cur.calcQty !== q || cur.name !== (it.name ?? cur.name);
    if (cur.override && cur.calcQty !== q) cur.override.calcChanged = true;
    cur.calcQty = q;
    cur.qty = q;
    for (const k of ['name', 'profileId', 'category', 'role', 'manufacturer', 'model']) if (it[k] !== undefined) cur[k] = it[k];
    cur.calcAt = now();
    changed ? res.updated++ : res.unchanged++;
  }
  for (const e of existing) {
    if (seen.has(e.calcKey)) continue;
    if (e.override || e.status === 'confirmed' || e.caseId || e.rwRef?.icode) {
      e.calcStale = true;
      e.calcQty = 0;
      e.qty = 0;
      res.stale++;
    } else {
      delete p.equipment[e.id];
      res.removed++;
    }
  }
  s.calculatedAt = now();
  return res;
}

// ---------------------------------------------------------------- views

/** Records a department sees: owned by it, or associated with it. */
export function equipmentForDept(file, dept, { systemId } = {}) {
  return Object.values(file.production?.equipment ?? {}).filter((e) => {
    if (e.removed || e.archived) return false;
    const own = e.ownerDept === dept && (systemId === undefined || e.ownerSystem === systemId);
    const assoc = (e.associated ?? []).some((a) => a.dept === dept && (systemId === undefined || a.systemId === systemId));
    return own || assoc;
  });
}

export function equipmentForSystem(file, systemId) {
  return Object.values(file.production?.equipment ?? {}).filter(
    (e) => !e.removed && !e.archived && (e.ownerSystem === systemId || (e.associated ?? []).some((a) => a.systemId === systemId)),
  );
}

/** Is a record counted in the live inventory? Archived departments' exclusive gear is not. */
export function counts(file, e) {
  if (e.removed || e.archived) return false;
  if (e.ownerDept === OWNER_SHARED || e.ownerDept === OWNER_UNASSIGNED) return true;
  return isActive(file, e.ownerDept);
}

function key(e) {
  return e.profileId ? `p:${e.profileId}` : `n:${(e.manufacturer + ' ' + e.model + ' ' + e.name).toLowerCase().replace(/\s+/g, ' ').trim()}`;
}

/**
 * Consolidated inventory: one row per equipment type, each physical record counted once,
 * however many departments reference it. `total` = production requirement,
 * `pull` = what Company Inventory must supply.
 */
export function consolidated(file) {
  const rows = new Map();
  for (const e of Object.values(file.production?.equipment ?? {})) {
    if (!counts(file, e)) continue;
    const k = key(e);
    let r = rows.get(k);
    if (!r) {
      r = { key: k, name: e.name, manufacturer: e.manufacturer, model: e.model, category: e.category, profileId: e.profileId, total: 0, pull: 0, bySupply: {}, depts: new Set(), records: [], icodes: new Set() };
      rows.set(k, r);
    }
    const q = qtyOf(e);
    r.total += q;
    if (PULLS.has(e.supply)) r.pull += q;
    r.bySupply[e.supply] = (r.bySupply[e.supply] ?? 0) + q;
    r.depts.add(e.ownerDept);
    for (const a of e.associated ?? []) r.depts.add(a.dept);
    r.records.push(e.id);
    if (e.rwRef?.icode) r.icodes.add(e.rwRef.icode);
  }
  return [...rows.values()]
    .map((r) => ({ ...r, depts: [...r.depts], icodes: [...r.icodes] }))
    .sort((a, b) => (a.category || '').localeCompare(b.category || '') || a.name.localeCompare(b.name));
}

export function pullList(file) {
  return consolidated(file).filter((r) => r.pull > 0).map((r) => ({ ...r, qty: r.pull }));
}

export function summary(file) {
  const rows = consolidated(file);
  const live = Object.values(file.production?.equipment ?? {}).filter((e) => counts(file, e));
  return {
    lines: rows.length,
    total: rows.reduce((a, r) => a + r.total, 0),
    pull: rows.reduce((a, r) => a + r.pull, 0),
    external: rows.reduce((a, r) => a + (r.total - r.pull), 0),
    unconfirmed: live.filter((e) => e.status !== 'confirmed').length,
    confirmed: live.filter((e) => e.status === 'confirmed').length,
    tbd: live.filter((e) => e.supply === 'tbd').length,
    unassigned: live.filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
    shared: live.filter((e) => e.ownerDept === OWNER_SHARED || (e.associated ?? []).length > 0).length,
    overridden: live.filter((e) => e.override).length,
  };
}

export function deptStats(file, dept) {
  const eq = equipmentForDept(file, dept);
  return {
    // equipment groups (type 'shared') are not counted as screens/systems
    systems: systemsOf(file, dept).filter((s) => s.type !== 'shared').length,
    equipment: eq.reduce((a, e) => a + qtyOf(e), 0),
    lines: eq.length,
    unconfirmed: eq.filter((e) => e.status !== 'confirmed').length,
    tbd: eq.filter((e) => e.supply === 'tbd').length,
  };
}

// ---------------------------------------------------------------- packages (show-level, user-defined)

export function savePackage(file, { name, dept, items }) {
  const id = uid();
  prod(file).packages[id] = { id, name, dept, items: items.map(stripItem), createdAt: now() };
  return prod(file).packages[id];
}

export function stripItem(e) {
  return { name: e.name, manufacturer: e.manufacturer ?? '', model: e.model ?? '', category: e.category ?? '', role: e.role ?? 'primary', qty: qtyOf(e) || e.qty || 1, profileId: e.profileId ?? null, supply: e.supply ?? 'company', notes: e.notes ?? '' };
}

/** Apply a package or template item list: independent new records each time. */
export function applyItems(file, { dept, systemId = null, items, origin = 'package', packageId = null, templateId = null }) {
  checkOwner(file, dept);
  const p = prod(file);
  const made = [];
  for (const it of items) {
    const e = makeItem({ ...stripItem(it), supply: it.supply ?? 'company', ownerDept: dept, ownerSystem: systemId, origin, packageId, templateId });
    p.equipment[e.id] = e;
    made.push(e);
  }
  return made;
}

export function systemsWithEquipment(file, dept) {
  return systemsOf(file, dept).map((s) => ({ system: s, equipment: equipmentForSystem(file, s.id) }));
}
