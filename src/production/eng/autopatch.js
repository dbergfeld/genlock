// Assisted automatic patching between two systems (racks). Proposes only; nothing is
// written until commitPlan, which uses the same connect() checks and never overwrites.
import { vals, cableIndex, cableKind } from './model.js';
import { portSignal } from './ports.js';
import { connect } from './wiring.js';

const natural = (a, b) => a.label.localeCompare(b.label, undefined, { numeric: true });

/** Free external-facing connectors on a rack for a signal, patch-panel fronts first. */
export function freeConnectors(file, rackId, signal, want) {
  const idx = cableIndex(file);
  const devs = vals(file.devices).filter((d) => d.rack?.rackId === rackId);
  const panel = [];
  const direct = [];
  for (const d of devs) {
    for (const p of vals(file.ports).filter((x) => x.deviceId === d.id)) {
      if (idx.has(p.id)) continue;
      if (signal && portSignal(p) !== signal) continue;
      if (d.eng?.panelId) {
        if (p.side !== 'front') continue;
        const pp = file.patchPanels[d.eng.panelId];
        const x = pp?.connectors?.find((c) => c.front === p.id);
        if (!x || x.mode === 'blank' || x.spare) continue;
        const rears = Array.isArray(x.rear) ? x.rear : x.rear ? [x.rear] : [];
        const behind = rears.flatMap((r) => idx.get(r) ?? []);
        panel.push({ port: p, behind });
      } else if (want === 'out' ? p.dir !== 'in' : p.dir !== 'out') direct.push({ port: p, behind: [] });
    }
  }
  panel.sort((a, b) => natural(a.port, b.port));
  direct.sort((a, b) => natural(a.port, b.port));
  // prefer panel positions that are already wired inside the rack (they carry something)
  panel.sort((a, b) => (b.behind.length > 0) - (a.behind.length > 0));
  return [...panel, ...direct];
}

export function propose(file, { srcRack, dstRack, signal = null, reserveSpares = 0 }) {
  const notes = [];
  if (!srcRack || !dstRack || srcRack === dstRack) return { pairs: [], notes: ['Pick two different systems.'] };
  const A = freeConnectors(file, srcRack, signal, 'out');
  const B = freeConnectors(file, dstRack, signal, 'in');
  const usableA = A.slice(0, Math.max(0, A.length - reserveSpares));
  const usableB = B.slice(0, Math.max(0, B.length - reserveSpares));
  const n = Math.min(usableA.length, usableB.length);
  if (!A.length) notes.push('No free connectors of that signal type on the source.');
  if (!B.length) notes.push('No free connectors of that signal type on the destination.');
  if (usableA.length !== usableB.length) notes.push(`Source has ${usableA.length} usable, destination ${usableB.length}: ${Math.abs(usableA.length - usableB.length)} left unpatched.`);
  const pairs = [];
  for (let i = 0; i < n; i++) {
    const sigName = usableA[i].behind.map((c) => c.signal_name).find(Boolean) ?? '';
    pairs.push({ from: usableA[i].port.id, to: usableB[i].port.id, signalName: sigName });
  }
  return { pairs, notes, reserved: Math.min(reserveSpares, A.length) };
}

export function commitPlan(file, plan, { spec = '', lengthM = null } = {}) {
  const made = [];
  const skipped = [];
  for (const p of plan.pairs) {
    const r = connect(file, { from: p.from, to: p.to, spec, lengthM, signalName: p.signalName, origin: 'eng:autopatch' });
    if (r.error) skipped.push(r.error);
    else made.push(r.id);
  }
  return { made, skipped };
}

export { cableKind };
