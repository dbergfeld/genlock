// Production readiness as separate indicators. A finished planning checklist says nothing
// about engineering, shop or venue state, so each category is computed from its own records
// and shows the records that hold it back. A category with nothing to measure is "n/a",
// never 100%.
import { vals, cableKind, rackCode } from './model.js';
import { validate } from './validate.js';
import { workflowState, lengthFt } from './wiring.js';

const STEP = (s) => ['PLANNED', 'ASSIGNED', 'PACKED', 'PULLED', 'PATCHED', 'TESTED', 'VERIFIED', 'STRUCK', 'RETURNED'].indexOf(s);
const pct = (d, t) => (t ? Math.round((d / t) * 100) : null);
const cat = (id, name, done, total, blockers, link, note) => ({ id, name, done, total, pct: pct(done, total), na: !total, blockers: blockers.slice(0, 50), blockerCount: blockers.length, link, note });

/** Case ids placed on any truck (the active truck and the rest of the fleet). */
export function casesOnTrucks(file) {
  const t = file.truck ?? {};
  const layouts = [t.layout ?? [], ...(t.fleet ?? []).map((x) => x.layout ?? [])];
  return new Set(layouts.flat().flatMap((l) => l.stack ?? []));
}

export function categories(file, { planReadiness = null, findings = null } = {}) {
  const F = findings ?? validate(file);
  const cables = vals(file.cables);
  const internal = cables.filter((c) => cableKind(file, c).kind === 'internal');
  const external = cables.filter((c) => cableKind(file, c).kind === 'external');
  const devices = vals(file.devices);
  const racked = devices.filter((d) => d.rack?.rackId);
  const cases = file.truck?.cases ?? [];
  const onTruck = casesOnTrucks(file);
  const out = [];

  // Planning: GENLOCK's plan checklist (unchanged meaning, now labelled as planning only)
  const pr = planReadiness ?? { done: (file.plan ?? []).filter((s) => s.manualDone).length, total: (file.plan ?? []).length };
  out.push(cat('planning', 'Planning', pr.done, pr.total, [], { tool: 'planning', view: 'build' }, 'Plan checklist only'));

  // Engineering: no critical/blocking findings, measured per affected object
  const hard = F.filter((f) => f.severity === 'critical' || f.severity === 'blocking');
  const objs = devices.length + cables.length;
  const badObjs = new Set(hard.map((f) => f.links.cable ?? f.links.device ?? f.links.rack ?? f.links.key));
  out.push(cat('engineering', 'Engineering', Math.max(0, objs - badObjs.size), objs, hard.map((f) => ({ text: f.title, links: f.links, severity: f.severity })), { prod: 'validation' }));

  // Equipment availability: production register lines with a confirmed supply
  const eq = vals(file.production?.equipment).filter((e) => !e.archived);
  const conf = eq.filter((e) => ['confirmed', 'allocated', 'packed', 'pulled'].includes(e.status));
  out.push(cat('equipment', 'Equipment availability', conf.length, eq.length, eq.filter((e) => !conf.includes(e)).map((e) => ({ text: `${e.name}: ${e.status ?? 'unconfirmed'}`, links: { equipment: e.id } })), { prod: 'equipment' }));

  // Rack build: racked devices with no rack finding
  const rackBad = new Set(F.filter((f) => ['overlap', 'overflow'].includes(f.rule)).map((f) => f.links.device));
  out.push(cat('racks', 'Rack build', racked.filter((d) => !rackBad.has(d.id)).length, racked.length, racked.filter((d) => rackBad.has(d.id)).map((d) => ({ text: `${d.label}: position conflict`, links: { device: d.id, rack: d.rack.rackId } })), { prod: 'rack' }));

  const complete = (c) => c.cable_type_model && lengthFt(c) != null && file.ports?.[c.source_port_id] && file.ports?.[c.destination_port_id];
  out.push(cat('internal', 'Internal wiring', internal.filter(complete).length, internal.length, internal.filter((c) => !complete(c)).map((c) => ({ text: `${c.cable_tag}: ${!c.cable_type_model ? 'no cable type' : lengthFt(c) == null ? 'no length' : 'missing end'}`, links: { cable: c.id } })), { prod: 'wiring' }));
  const extDone = (c) => complete(c) && (c.case_id || c.loomId);
  out.push(cat('external', 'External cabling', external.filter(extDone).length, external.length, external.filter((c) => !extDone(c)).map((c) => ({ text: `${c.cable_tag}: ${!complete(c) ? 'type, length or end missing' : 'no case or loom'}`, links: { cable: c.id } })), { prod: 'cabling' }));

  // Shop verification: cables tested or verified before leaving the shop
  const shopOk = (c) => c.verification?.status === 'verified' || STEP(workflowState(c)) >= STEP('TESTED') || c.deployment_status === 'TESTED';
  out.push(cat('shop', 'Shop verification', cables.filter(shopOk).length, cables.length, cables.filter((c) => !shopOk(c)).map((c) => ({ text: `${c.cable_tag}: ${workflowState(c)}`, links: { cable: c.id } })), { prod: 'crew' }));

  // Packing: cases placed on a truck; cables in a case (internal travel with their rack)
  const packedCable = (c) => c.case_id || cableKind(file, c).kind === 'internal';
  const packItems = cases.length + cables.length;
  const packDone = cases.filter((k) => onTruck.has(k.id)).length + cables.filter(packedCable).length;
  out.push(cat('packing', 'Packing', packDone, packItems, [...cases.filter((k) => !onTruck.has(k.id)).map((k) => ({ text: `${k.label ?? k.name}: not on a truck`, links: { case: k.id } })), ...cables.filter((c) => !packedCable(c)).map((c) => ({ text: `${c.cable_tag}: no case`, links: { cable: c.id } }))], { tool: 'truck', view: 'pack' }));

  // Crew publication: binder published AND an engineering revision issued after the last change
  const revs = file.engineering?.revisions ?? [];
  const last = revs.at(-1);
  const pub = !!file.binder?.published;
  const fresh = last && !F.some((f) => f.rule === 'outdated');
  out.push(cat('crew', 'Crew publication', (pub ? 1 : 0) + (fresh ? 1 : 0), 2, [...(pub ? [] : [{ text: 'Show binder not published', links: { tool: 'binder' } }]), ...(fresh ? [] : [{ text: last ? `Changes since revision ${last.no} not issued` : 'No engineering revision issued', links: { prod: 'revisions' } }])], { prod: 'revisions' }));

  // Venue deployment: patched or later at the venue
  const deployed = (c) => STEP(workflowState(c)) >= STEP('PATCHED');
  out.push(cat('venue', 'Venue deployment', cables.filter(deployed).length, cables.length, [], { prod: 'crew' }, 'Patched, tested or verified on site'));

  // Technical verification: verification records that pass
  const ver = (c) => c.verification?.status === 'verified';
  out.push(cat('tech', 'Technical verification', cables.filter(ver).length, cables.length, cables.filter((c) => c.verification?.status === 'failed' || c.verification?.status === 'changed').map((c) => ({ text: `${c.cable_tag}: ${c.verification.status}`, links: { cable: c.id } })), { prod: 'crew' }));
  return out;
}

/** Short header summary: planning pct, engineering pct, blocker count. */
export function headline(file, planReadiness) {
  const cs = categories(file, { planReadiness });
  const byId = Object.fromEntries(cs.map((c) => [c.id, c]));
  const blockers = cs.find((c) => c.id === 'engineering').blockerCount;
  return { planning: byId.planning.pct, engineering: byId.engineering.pct, blockers, categories: cs };
}

export { rackCode };
