// Crew patch and deployment (spec 14). One task per cable, built from the same records as
// every other view. Moving a task records who did it and when (cable.workflow.history);
// field reports go to engineering for review and never change an issued revision.
import { vals, cableKind, portLocation, deviceOfPort, rackCode, log } from './model.js';
import { describe, workflowState, WORKFLOW, setWorkflow, verify, reportField, lengthFt, isFault } from './wiring.js';
import { compare } from './revisions.js';
import { caseLabel } from './looms.js';
import { placementOf } from './cases.js';
import { SOURCE_NAME } from './venueroute.js';
import { SIGNAL_BY_ID } from './ports.js';

export const STEP_VERB = { ASSIGNED: 'Assign', PACKED: 'Packed', PULLED: 'Pulled', PATCHED: 'Patched', TESTED: 'Tested', VERIFIED: 'Verify', STRUCK: 'Struck', RETURNED: 'Returned' };

/** The revision crew work from: the latest crew publication, else the latest issued revision. */
export function crewRevision(f) {
  const revs = f.engineering?.revisions ?? [];
  return [...revs].reverse().find((r) => r.kind === 'crew') ?? revs.at(-1) ?? null;
}

/** Cable ids added or changed since a revision (so crew see what differs from what was published). */
export function changedSince(f, rev) {
  if (!rev) return new Set();
  const d = compare(f, rev.no);
  return new Set([...(d?.cables?.added ?? []), ...(d?.cables?.changed ?? [])].map((x) => x.id));
}

export function nextState(c) {
  const i = WORKFLOW.indexOf(workflowState(c));
  return i < 0 || i >= WORKFLOW.length - 1 ? null : WORKFLOW[i + 1];
}

const zoneOf = (f, pid) => {
  const d = deviceOfPort(f, pid);
  const r = d?.rack?.rackId ? f.racks?.[d.rack.rackId] : null;
  return r?.zone ?? d?.zone ?? '';
};

/** Crew task cards. */
export function tasks(f, flt = {}) {
  const rev = crewRevision(f);
  const changed = changedSince(f, rev);
  const out = [];
  for (const c of vals(f.cables)) {
    const d = describe(f, c);
    const k = cableKind(f, c);
    const racks = [deviceOfPort(f, c.source_port_id)?.rack?.rackId, deviceOfPort(f, c.destination_port_id)?.rack?.rackId].filter(Boolean);
    const L = c.loomId ? f.looms?.[c.loomId] : null;
    const pl = c.case_id ? placementOf(f, c.case_id) : null;
    const caseText = c.case_id ? `${caseLabel(f, c.case_id)}${pl ? ` · ${pl.truckName} stack ${pl.stack}` : ''}` : k.kind === 'internal' ? `travels in rack ${rackCode(f.racks[k.rackId])}` : 'no case';
    const t = {
      id: c.id, tag: c.cable_tag, kind: k.kind, type: c.cable_type_model || '(type not recorded)', ft: lengthFt(c),
      signal: d.signal, signalName: d.signalName,
      from: { loc: portLocation(f, c.source_port_id), conn: d.connA, zone: zoneOf(f, c.source_port_id) },
      to: { loc: portLocation(f, c.destination_port_id), conn: d.connB, zone: zoneOf(f, c.destination_port_id) },
      route: [c.route_src ? SOURCE_NAME[c.route_src] : '', L ? `loom ${L.code}` : ''].filter(Boolean).join(' · ') || 'no route recorded',
      caseId: c.case_id ?? null, caseText, loomId: L?.id ?? null, loom: L?.code ?? null, racks,
      crew: c.crew ?? '', notes: c.notes ?? '', state: workflowState(c), fault: isFault(c),
      verification: c.verification?.status ?? 'unverified', next: nextState(c), changed: changed.has(c.id),
      last: (c.workflow?.history ?? []).at(-1) ?? null,
    };
    if (flt.crew && t.crew !== flt.crew) continue;
    if (flt.unassigned && t.crew) continue;
    if (flt.location && t.from.zone !== flt.location && t.to.zone !== flt.location) continue;
    if (flt.rack && !racks.includes(flt.rack)) continue;
    if (flt.signal && t.signal !== flt.signal) continue;
    if (flt.loom && t.loomId !== flt.loom) continue;
    if (flt.case && t.caseId !== flt.case) continue;
    if (flt.status && (flt.status === 'FAULT' ? !t.fault : t.state !== flt.status)) continue;
    if (flt.kind && t.kind !== flt.kind) continue;
    if (flt.q && !`${t.tag} ${t.signalName} ${t.from.loc} ${t.to.loc}`.toLowerCase().includes(String(flt.q).toLowerCase())) continue;
    out.push(t);
  }
  return out.sort((a, b) => String(a.tag).localeCompare(String(b.tag), undefined, { numeric: true }));
}

export function filterOptions(f) {
  const cs = vals(f.cables);
  const zones = new Set();
  for (const c of cs) for (const p of [c.source_port_id, c.destination_port_id]) { const z = zoneOf(f, p); if (z) zones.add(z); }
  return {
    crew: [...new Set(cs.map((c) => c.crew).filter(Boolean))].sort(),
    locations: [...zones].sort(),
    racks: vals(f.racks).map((r) => [r.id, rackCode(r)]),
    signals: [...new Set(cs.map((c) => describe(f, c).signal))].map((s) => [s, SIGNAL_BY_ID[s]?.name ?? s]),
    looms: vals(f.looms).map((L) => [L.id, L.code]),
    cases: (f.truck?.cases ?? []).filter((k) => cs.some((c) => c.case_id === k.id)).map((k) => [k.id, caseLabel(f, k.id)]),
  };
}

const needName = (by) => (!String(by ?? '').trim() ? { error: 'Enter your name first, so the record says who did it.' } : null);

/** Move a task one step on. VERIFIED needs a test result (pass) instead. */
export function advance(f, id, { by = '', note = '' } = {}) {
  const e = needName(by);
  if (e) return e;
  const c = f.cables?.[id];
  if (!c) return { error: 'That cable is no longer in the show.' };
  const n = nextState(c);
  if (!n) return { error: `${c.cable_tag} is already ${workflowState(c)}.` };
  if (n === 'VERIFIED') return { error: 'Record the test result (pass or fail) to verify.' };
  return { ...setWorkflow(f, id, n, { by, note }), state: n };
}

/** Test result from the field: pass verifies the cable, fail marks it faulty and files a report. */
export function testResult(f, id, pass, { by = '', note = '' } = {}) {
  const e = needName(by);
  if (e) return e;
  const c = f.cables?.[id];
  if (!c) return { error: 'That cable is no longer in the show.' };
  const st = WORKFLOW.indexOf(workflowState(c));
  if (st < WORKFLOW.indexOf('PATCHED')) return { error: `Patch ${c.cable_tag} before testing it.` };
  if (pass && workflowState(c) === 'PATCHED') setWorkflow(f, id, 'TESTED', { by, note: 'test passed' });
  const r = verify(f, { kind: 'cable', id }, pass ? 'pass' : 'fail', { by, note });
  if (!pass) reportField(f, { cableId: id, type: 'Failed test', note, by });
  return r;
}

export function assign(f, ids, crew, { by = '' } = {}) {
  const name = String(crew ?? '').trim();
  let n = 0;
  for (const id of ids) {
    const c = f.cables?.[id];
    if (!c) continue;
    if (name) c.crew = name;
    else delete c.crew;
    if (name && workflowState(c) === 'PLANNED') setWorkflow(f, id, 'ASSIGNED', { by: by || name, note: `assigned to ${name}` });
    n++;
  }
  if (n) log(f, 'crew', `${n} cable(s) ${name ? `assigned to ${name}` : 'unassigned'}${by ? ` by ${by}` : ''}`);
  return { n };
}

export function report(f, id, type, { by = '', note = '' } = {}) {
  const e = needName(by);
  if (e) return e;
  return reportField(f, { cableId: id, type, note, by });
}

/** Progress counts for the header. */
export function progress(f) {
  const cs = vals(f.cables);
  const by = Object.fromEntries(WORKFLOW.map((s) => [s, 0]));
  for (const c of cs) by[workflowState(c)]++;
  return { total: cs.length, by, faults: cs.filter(isFault).length };
}
