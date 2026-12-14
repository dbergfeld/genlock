// Engineering revisions: a numbered, frozen snapshot of the engineering records, issued on
// purpose. An issued revision is never edited or overwritten; a new issue always appends.
// compare() lists what changed since any revision, by record.
import { uid, now, vals, eng, log, rackCode } from './model.js';

export const REV_KINDS = { engineering: 'Engineering', crew: 'Crew (test publication)', shop: 'Shop' };

const slim = {
  cables: (c) => ({ tag: c.cable_tag, src: c.source_port_id, dst: c.destination_port_id, ft: c.length_feet ?? null, spec: c.cable_type_model ?? '', sig: c.signal_name ?? '', type: c.signal_type ?? c.signal_layer ?? '', loom: c.loomId ?? null, kase: c.case_id ?? null, route: c.route_id ?? null }),
  devices: (d) => ({ label: d.label, profileId: d.profileId ?? '', rack: d.rack ? `${d.rack.rackId}|${d.rack.ru}|${d.rack.side ?? 'front'}` : null, links: (d.links ?? []).map((l) => `${l.a}>${l.b}:${l.kind}`).sort().join(',') }),
  ports: (p) => ({ label: p.label, deviceId: p.deviceId, dir: p.dir, connector: p.connector ?? '' }),
  racks: (r) => ({ name: r.name, code: rackCode(r), ru: r.ru }),
  patchPanels: (p) => ({ code: p.code ?? '', name: p.name ?? '', map: (p.connectors ?? []).map((x) => `${x.key}:${x.front ?? ''}>${x.rear ?? ''}:${x.mode ?? ''}`).join(',') }),
  looms: (l) => ({ code: l.code, members: Object.values(l.members ?? {}).map((m) => m.ref?.id).filter(Boolean).sort().join(',') }),
};
const COLS = Object.keys(slim);

export function snapshot(file) {
  const s = {};
  for (const k of COLS) s[k] = Object.fromEntries(vals(file[k]).map((x) => [x.id, slim[k](x)]));
  return s;
}

export function issue(file, { label = '', kind = 'engineering', by = '', note = '' } = {}) {
  const e = eng(file);
  const no = (e.revisions.at(-1)?.no ?? 0) + 1;
  const snap = snapshot(file);
  const rev = { id: uid(), no, label: label || `Rev ${no}`, kind, issuedAt: now(), issuedBy: by, note, counts: Object.fromEntries(COLS.map((k) => [k, Object.keys(snap[k]).length])), snapshot: snap };
  e.revisions.push(rev);
  log(file, 'issue', `${rev.label} (${kind})`);
  return rev;
}

/** Changes from a revision to now (or between two revisions). */
export function compare(file, fromNo, toNo = null) {
  const revs = file.engineering?.revisions ?? [];
  const a = revs.find((r) => r.no === fromNo);
  if (!a) return null;
  const b = toNo == null ? { snapshot: snapshot(file) } : revs.find((r) => r.no === toNo);
  if (!b) return null;
  const out = {};
  let total = 0;
  for (const k of COLS) {
    const A = a.snapshot[k] ?? {};
    const B = b.snapshot[k] ?? {};
    const added = Object.keys(B).filter((id) => !A[id]).map((id) => ({ id, now: B[id] }));
    const removed = Object.keys(A).filter((id) => !B[id]).map((id) => ({ id, was: A[id] }));
    const changed = [];
    for (const id of Object.keys(B)) {
      if (!A[id]) continue;
      const fields = Object.keys(B[id]).filter((f) => JSON.stringify(A[id][f]) !== JSON.stringify(B[id][f]));
      if (fields.length) changed.push({ id, fields, was: A[id], now: B[id] });
    }
    out[k] = { added, removed, changed };
    total += added.length + removed.length + changed.length;
  }
  return { from: fromNo, to: toNo, total, ...out };
}

export function latest(file) {
  return (file.engineering?.revisions ?? []).at(-1) ?? null;
}
