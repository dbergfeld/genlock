// Connections: every physical cable is one record in file.cables (GENLOCK's own collection,
// shared with the Signal, Cables, Racks, Loom, Venue, Truck and Binder tools). Internal vs
// external is derived from where the two ends are mounted. This module adds the fields the
// rack wiring editor, show cabling, labels and crew workflow need, and guards edits.
import { uid, now, vals, eng, log, cableIndex, deviceOfPort, cableKind, rackCode, rackOfDevice, portName, ftToM, mToFt } from './model.js';
import { nextCode } from './ids.js';
import { mates, portSignal, signalToLayer, layerToSignal, SIGNAL_BY_ID } from './ports.js';

// Crew / deployment lifecycle. GENLOCK's deployment_status keeps its own five values for
// the existing tools; the extended state lives in cable.workflow and maps onto them.
export const WORKFLOW = ['PLANNED', 'ASSIGNED', 'PACKED', 'PULLED', 'PATCHED', 'TESTED', 'VERIFIED', 'STRUCK', 'RETURNED'];
const LEGACY_STATUS = { PLANNED: 'PLANNED', ASSIGNED: 'PLANNED', PACKED: 'PACKED', PULLED: 'PULLED', PATCHED: 'PATCHED', TESTED: 'TESTED', VERIFIED: 'TESTED', STRUCK: 'TESTED', RETURNED: 'PLANNED' };
export const ISSUE_TYPES = ['Missing cable', 'Incorrect length', 'Damaged cable', 'Incorrect connector', 'Incorrect patch', 'Failed test', 'Changed equipment position', 'Replacement required'];

export function workflowState(c) {
  if (c?.workflow?.state) return c.workflow.state;
  const s = c?.deployment_status;
  return WORKFLOW.includes(s) ? s : 'PLANNED';
}
export const isFault = (c) => c?.deployment_status === 'FAULT';

export function lengthFt(c) {
  return Number.isFinite(c?.length_feet) && c.length_feet > 0 ? c.length_feet : null;
}

/** One readable record for a cable (schedules, labels, crew cards, exports). */
export function describe(file, c) {
  const a = deviceOfPort(file, c.source_port_id);
  const b = deviceOfPort(file, c.destination_port_id);
  const k = cableKind(file, c);
  const pa = file.ports?.[c.source_port_id];
  const pb = file.ports?.[c.destination_port_id];
  const signal = c.signal_type ?? (pa ? portSignal(pa) : null) ?? layerToSignal(c.signal_layer);
  return {
    id: c.id,
    code: c.cable_tag,
    kind: k.kind,
    rackId: k.rackId,
    rack: k.rackId ? rackCode(file.racks[k.rackId]) : '',
    from: portName(file, c.source_port_id),
    to: portName(file, c.destination_port_id),
    fromDevice: a,
    toDevice: b,
    fromPort: pa,
    toPort: pb,
    signalName: c.signal_name ?? '',
    signal: signal === 'UNASSIGNED' ? layerToSignal(c.signal_layer) : signal,
    connA: c.conn_a ?? pa?.connector ?? '',
    connB: c.conn_b ?? pb?.connector ?? '',
    spec: c.cable_type_model ?? '',
    ft: lengthFt(c),
    m: ftToM(lengthFt(c)),
    color: c.cable_color_hex ?? '',
    label: c.label_text ?? '',
    state: workflowState(c),
    fault: isFault(c),
    verify: c.verification?.status ?? 'unverified',
    revision: c.rev ?? 0,
    loom: c.loom ?? '',
    loomId: c.loomId ?? null,
    caseId: c.case_id ?? null,
    route: c.route_id ?? null,
    notes: c.notes ?? '',
  };
}

/** Problems with a proposed connection. Empty list = OK. Never blocks on unknown data. */
export function checkConnection(file, fromPortId, toPortId, { ignoreCableId = null } = {}) {
  const errs = [];
  const warns = [];
  const pa = file.ports?.[fromPortId];
  const pb = file.ports?.[toPortId];
  if (!pa) errs.push('Pick a source port.');
  if (!pb) errs.push('Pick a destination port.');
  if (errs.length) return { errs, warns };
  if (fromPortId === toPortId) errs.push('A cable needs two different ports.');
  const idx = cableIndex(file);
  for (const p of [pa, pb]) {
    const busy = (idx.get(p.id) ?? []).filter((c) => c.id !== ignoreCableId);
    if (busy.length) errs.push(`${portName(file, p.id)} is already used by ${busy.map((c) => c.cable_tag).join(', ')}.`);
  }
  if (pa.dir === 'in' && pb.dir === 'in') errs.push('Both ends are inputs.');
  if (pa.dir === 'out' && pb.dir === 'out') errs.push('Both ends are outputs.');
  const m = mates(pa.connector, pb.connector);
  if (m === false) warns.push(`Connectors differ (${pa.connector} → ${pb.connector}). Use a hybrid cable or add an adapter.`);
  const sa = portSignal(pa);
  const sb = portSignal(pb);
  if (sa !== 'UNASSIGNED' && sb !== 'UNASSIGNED' && sa !== sb) warns.push(`Signal types differ (${SIGNAL_BY_ID[sa]?.name ?? sa} → ${SIGNAL_BY_ID[sb]?.name ?? sb}). A converter may be needed.`);
  return { errs, warns };
}

/**
 * Create a connection. Fields: from, to (port ids), spec, lengthFt | lengthM, signalName,
 * signalType, code, color, notes, routeId. Direction is normalised so source = output side.
 */
export function connect(file, fields) {
  let { from, to } = fields;
  const chk = checkConnection(file, from, to);
  if (chk.errs.length) return { error: chk.errs.join(' '), warns: chk.warns };
  if (file.ports[from].dir === 'in' && file.ports[to].dir !== 'in') [from, to] = [to, from];
  const k = cableKind(file, { source_port_id: from, destination_port_id: to });
  const ctx = k.kind === 'internal' ? { rack: rackCode(file.racks[k.rackId]) } : {};
  let code = fields.code?.trim();
  if (code && vals(file.cables).some((c) => c.cable_tag === code)) return { error: `Cable ID ${code} is already used.` };
  if (!code) code = nextCode(file, k.kind, ctx);
  const ft = fields.lengthFt != null && fields.lengthFt !== '' ? +fields.lengthFt : fields.lengthM != null && fields.lengthM !== '' ? mToFt(+fields.lengthM) : null;
  const sig = fields.signalType ?? (portSignal(file.ports[from]) !== 'UNASSIGNED' ? portSignal(file.ports[from]) : portSignal(file.ports[to]));
  const id = uid();
  const t = now().replace('T', ' ').slice(0, 16);
  file.cables[id] = {
    id,
    cable_tag: code,
    cable_type_model: fields.spec ?? '',
    length_feet: ft,
    cable_color_hex: fields.color ?? '#FFFFFF',
    source_port_id: from,
    destination_port_id: to,
    signal_layer: signalToLayer(sig),
    deployment_status: 'PLANNED',
    created_at: t,
    updated_at: t,
    ...(fields.notes ? { notes: fields.notes } : {}),
    ...(fields.signalName ? { signal_name: fields.signalName } : {}),
    ...(sig && sig !== 'UNASSIGNED' ? { signal_type: sig } : {}),
    ...(fields.routeId ? { route_id: fields.routeId } : {}),
    ...(fields.lengthFt == null && fields.lengthM == null ? {} : { length_est: false }),
    origin: fields.origin ?? 'eng:connect',
    rev: currentRevisionNo(file),
  };
  log(file, 'connect', `${code} ${portName(file, from)} → ${portName(file, to)}`);
  return { id, code, warns: chk.warns };
}

export function currentRevisionNo(file) {
  const r = file.engineering?.revisions ?? [];
  return r.length ? r[r.length - 1].no : 0;
}

/** Edit a connection. Re-patching an end is checked like a new connection. */
export function updateConnection(file, id, patch) {
  const c = file.cables?.[id];
  if (!c) return { error: 'That cable no longer exists.' };
  const from = patch.from ?? c.source_port_id;
  const to = patch.to ?? c.destination_port_id;
  if (from !== c.source_port_id || to !== c.destination_port_id) {
    const chk = checkConnection(file, from, to, { ignoreCableId: id });
    if (chk.errs.length) return { error: chk.errs.join(' ') };
  }
  if (patch.code && patch.code !== c.cable_tag && vals(file.cables).some((x) => x.cable_tag === patch.code)) return { error: `Cable ID ${patch.code} is already used.` };
  const before = JSON.stringify([c.source_port_id, c.destination_port_id, c.length_feet, c.cable_type_model, c.signal_name]);
  c.source_port_id = from;
  c.destination_port_id = to;
  if (patch.code) c.cable_tag = patch.code.trim();
  if (patch.spec !== undefined) c.cable_type_model = patch.spec;
  if (patch.lengthFt !== undefined) c.length_feet = patch.lengthFt === '' || patch.lengthFt == null ? null : +patch.lengthFt;
  if (patch.lengthM !== undefined) c.length_feet = patch.lengthM === '' || patch.lengthM == null ? null : mToFt(+patch.lengthM);
  if (patch.signalName !== undefined) patch.signalName ? (c.signal_name = patch.signalName) : delete c.signal_name;
  if (patch.signalType !== undefined) {
    c.signal_type = patch.signalType;
    c.signal_layer = signalToLayer(patch.signalType);
  }
  for (const [k, f] of [['color', 'cable_color_hex'], ['notes', 'notes'], ['connA', 'conn_a'], ['connB', 'conn_b'], ['label', 'label_text'], ['routeId', 'route_id']]) if (patch[k] !== undefined) c[f] = patch[k];
  const after = JSON.stringify([c.source_port_id, c.destination_port_id, c.length_feet, c.cable_type_model, c.signal_name]);
  if (before !== after) {
    c.updated_at = now().replace('T', ' ').slice(0, 16);
    c.rev = currentRevisionNo(file) + (issuedTouches(file, id) ? 1 : 0);
    if (c.verification?.status === 'verified') c.verification = { ...c.verification, status: 'changed', changedAt: now() };
  }
  log(file, 'update', c.cable_tag);
  return { id };
}

function issuedTouches(file, id) {
  return (file.engineering?.revisions ?? []).some((r) => r.snapshot?.cables?.[id]);
}

/** What depends on a connection, so a delete can be confirmed knowingly. */
export function deleteImpact(file, id) {
  const c = file.cables?.[id];
  if (!c) return null;
  const looms = vals(file.looms).filter((l) => vals(l.members).some((m) => m.ref?.kind === 'cable' && m.ref.id === id));
  const kase = c.case_id ? (file.truck?.cases ?? []).find((k) => k.id === c.case_id) : null;
  const revisions = (file.engineering?.revisions ?? []).filter((r) => r.snapshot?.cables?.[id]).map((r) => r.no);
  const verified = c.verification?.status === 'verified';
  const deployed = !['PLANNED', 'ASSIGNED'].includes(workflowState(c));
  const route = c.route_id ?? null;
  const lines = [];
  if (looms.length) lines.push(`Member of loom ${looms.map((l) => l.code).join(', ')}`);
  if (kase) lines.push(`Packed in ${kase.label ?? kase.name}`);
  if (revisions.length) lines.push(`Issued in revision ${revisions.join(', ')} (the issued revision keeps it)`);
  if (verified) lines.push('Has a verification record');
  if (deployed) lines.push(`Crew status is ${workflowState(c)}`);
  if (route) lines.push('Assigned to a venue cable route');
  return { cable: c, looms, kase, revisions, verified, deployed, route, lines };
}

export function removeConnection(file, id, { confirm = false } = {}) {
  const imp = deleteImpact(file, id);
  if (!imp) return { error: 'That cable no longer exists.' };
  if (imp.lines.length && !confirm) return { needsConfirm: true, impact: imp };
  for (const l of imp.looms) for (const [mid, m] of Object.entries(l.members)) if (m.ref?.kind === 'cable' && m.ref.id === id) delete l.members[mid];
  delete file.cables[id];
  log(file, 'remove', imp.cable.cable_tag);
  return { ok: true, impact: imp };
}

/** Move a cable through the crew workflow, recording who and when. */
export function setWorkflow(file, id, state, { by = '', note = '' } = {}) {
  const c = file.cables?.[id];
  if (!c) return { error: 'That cable no longer exists.' };
  if (!WORKFLOW.includes(state)) return { error: `Unknown state ${state}.` };
  const prev = workflowState(c);
  const hist = c.workflow?.history ?? [];
  c.workflow = { state, history: [...hist, { from: prev, to: state, by, at: now(), ...(note ? { note } : {}) }].slice(-50) };
  if (c.deployment_status !== 'FAULT') c.deployment_status = LEGACY_STATUS[state];
  return { ok: true };
}

/** Record a verification result against the current issued revision. */
export function verify(file, target, result, { by = '', note = '' } = {}) {
  const e = eng(file);
  const rec = { id: uid(), at: now(), by, target, result, note, revisionNo: currentRevisionNo(file) };
  e.verifications.push(rec);
  if (target.kind === 'cable') {
    const c = file.cables?.[target.id];
    if (!c) return { error: 'That cable no longer exists.' };
    c.verification = { status: result === 'pass' ? 'verified' : 'failed', by, at: rec.at, revisionNo: rec.revisionNo, ...(note ? { note } : {}) };
    if (result === 'pass') setWorkflow(file, target.id, 'VERIFIED', { by, note: 'verified' });
    else {
      c.deployment_status = 'FAULT';
      c.workflow = { state: workflowState(c), history: [...(c.workflow?.history ?? []), { from: workflowState(c), to: 'FAULT', by, at: rec.at, note }] };
    }
  }
  return { id: rec.id };
}

/** A crew field report: recorded for engineering review, never applied to the issued revision. */
export function reportField(file, { cableId = null, type, note = '', by = '' }) {
  if (!ISSUE_TYPES.includes(type)) return { error: 'Pick what is wrong.' };
  const e = eng(file);
  const rec = { id: uid(), at: now(), by, cableId, type, note, status: 'open', revisionNo: currentRevisionNo(file) };
  e.fieldChanges.push(rec);
  return { id: rec.id };
}

export function resolveField(file, id, { decision, by = '', note = '' }) {
  const r = file.engineering?.fieldChanges?.find((x) => x.id === id);
  if (!r) return { error: 'That report no longer exists.' };
  r.status = decision; // accepted | rejected
  r.decidedBy = by;
  r.decidedAt = now();
  if (note) r.decisionNote = note;
  return { ok: true };
}

/** Internal cables travel with their rack: the case is the rack's case unless reassigned. */
export function effectiveCase(file, c) {
  if (c.case_id) return c.case_id;
  const k = cableKind(file, c);
  if (k.kind === 'internal') return { rackId: k.rackId };
  return null;
}

export function cablesForRack(file, rackId) {
  const out = { internal: [], external: [] };
  for (const c of vals(file.cables)) {
    const a = deviceOfPort(file, c.source_port_id);
    const b = deviceOfPort(file, c.destination_port_id);
    const inA = a?.rack?.rackId === rackId;
    const inB = b?.rack?.rackId === rackId;
    if (inA && inB) out.internal.push(c);
    else if (inA || inB) out.external.push(c);
  }
  return out;
}

export { rackOfDevice };
