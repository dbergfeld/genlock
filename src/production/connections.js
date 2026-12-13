// Cross-department connections and cable ownership.
// One authoritative record per connection; it appears in every workspace it touches.
// Legacy cables (file.cables) stay the source of truth for physical cable runs; they are
// attributed to departments here (cableAssignments) instead of being copied.

import { prod, uid, now, isActive } from './model.js';
import { getDept } from './registry.js';

/** endpoint: {dept, systemId?, equipmentId?, label} or {external: 'Venue router', label} */
export function addConnection(file, { from, to, type = 'SDI', length = null, qty = 1, loom = '', caseId = null, cableId = null, notes = '' }) {
  for (const ep of [from, to]) {
    if (!ep) throw new Error('A connection needs two endpoints');
    if (ep.external) continue;
    if (!getDept(ep.dept)) throw new Error(`Unknown department ${ep.dept}`);
    if (!isActive(file, ep.dept) && ep.dept !== 'shared') throw new Error(`${getDept(ep.dept).name} is not in scope. Use an external endpoint instead.`);
  }
  const id = uid();
  prod(file).connections[id] = { id, from, to, type, length, qty, loom, caseId, cableId, notes, createdAt: now() };
  return prod(file).connections[id];
}

export function removeConnection(file, id) {
  delete prod(file).connections[id];
}

export function connectionsFor(file, dept, systemId) {
  return Object.values(file.production?.connections ?? {}).filter((c) =>
    [c.from, c.to].some((ep) => ep && !ep.external && ep.dept === dept && (systemId === undefined || ep.systemId === systemId)),
  );
}

export function isCrossDept(c) {
  const a = c.from?.external ? 'external' : c.from?.dept;
  const b = c.to?.external ? 'external' : c.to?.dept;
  return a !== b;
}

/** Which department a legacy cable belongs to, from its recorded origin or endpoints. */
export function legacyCableDept(file, cable) {
  const a = file.production?.cableAssignments?.[cable.id];
  if (a) return a.dept;
  const o = String(cable.origin ?? '');
  if (o.startsWith('led:')) return 'screens';
  if (o.startsWith('srv') || o.startsWith('server')) return 'servers';
  const dev = (pid) => file.devices?.[file.ports?.[pid]?.deviceId];
  const own = (d) => (d ? file.production?.equipment && Object.values(file.production.equipment).find((e) => e.legacy?.deviceId === d.id)?.ownerDept : null);
  const s = own(dev(cable.source_port_id));
  const t = own(dev(cable.destination_port_id));
  if (s && s === t) return s;
  return s || t ? 'shared' : 'unassigned';
}

export function assignCable(file, cableId, dept, systemId = null) {
  prod(file).cableAssignments[cableId] = { dept, systemId };
}

export function legacyCablesFor(file, dept) {
  return Object.values(file.cables ?? {}).filter((c) => legacyCableDept(file, c) === dept);
}

export function assignRack(file, rackId, dept, systemId = null) {
  if (dept !== 'shared' && !isActive(file, dept)) throw new Error(`${getDept(dept)?.name ?? dept} is not in scope.`);
  prod(file).rackAssignments[rackId] = { dept, systemId };
}

/** Racks are shared resources: any department (or the show) can own one. No PPU needed. */
export function racksFor(file, dept) {
  return Object.values(file.racks ?? {}).filter((r) => (file.production?.rackAssignments?.[r.id]?.dept ?? 'shared') === dept);
}
