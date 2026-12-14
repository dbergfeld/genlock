// Cases, inventory and truck (spec 12), on the app's own truck records.
//
// Cases are file.truck.cases (the Truck pack tool packs them); placement is truck.layout and
// truck.fleet[].layout stacks. A cable is in a case through cable.case_id; a loom's case is
// loom.caseId and its cables follow it (looms.syncLoomFields). Racks carry their internal
// wiring. Nothing here moves a case on a truck: packing stays in the Truck pack tool.
import { vals, uid, log, cableKind, rackCode } from './model.js';
import { nextCode } from './ids.js';
import { expandXd, loomOfCable, caseLabel, syncLoomFields } from './looms.js';

// The app's own cable caddy size (Truck pack › cable caddies), offered as a starting size.
export const CADDY = { d: 44.75, w: 29.75, h: 31.25, lb: 177, label: 'OMEGA CADDY', maxStack: 2 };

/** Truck, stack and level of a case, across the main truck and any fleet trucks. */
export function placementOf(f, caseId) {
  const t = f.truck ?? {};
  const trucks = [{ name: t.name ?? 'Truck 1', layout: t.layout ?? [] }, ...(t.fleet ?? []).map((x, i) => ({ name: x.name ?? `Truck ${i + 2}`, layout: x.layout ?? [] }))];
  for (const [ti, tr] of trucks.entries()) {
    const i = tr.layout.findIndex((s) => (s.stack ?? []).includes(caseId));
    if (i >= 0) return { truck: ti + 1, truckName: tr.name, stack: i + 1, level: tr.layout[i].stack.indexOf(caseId) + 1 };
  }
  return null;
}

/** New cable case. Dimensions are entered by the person (inches, lb) or the app's caddy size; never guessed. */
export function createCase(f, { name, code = '', dept = 'video', d, w, h, lb = null, useCaddy = false, note = '' } = {}) {
  const dims = useCaddy ? CADDY : { d: +d, w: +w, h: +h, lb: lb === '' || lb == null ? null : +lb };
  if (![dims.d, dims.w, dims.h].every((v) => Number.isFinite(v) && v > 0)) return { error: 'Enter the case size (W × D × H in inches) so the truck pack can place it, or use the caddy size.' };
  if (!String(name ?? '').trim()) return { error: 'A case needs a name.' };
  f.truck ??= { cases: [], layout: [] };
  f.truck.cases ??= [];
  const c = String(code).trim() || nextCode(f, 'case');
  if (f.truck.cases.some((k) => (k.code ?? '').toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another case.` };
  const id = uid();
  f.truck.cases.push({ id, code: c, dept, name: String(name).trim(), kind: 'case', d: dims.d, w: dims.w, h: dims.h, lb: dims.lb ?? null, label: c, maxStack: useCaddy ? CADDY.maxStack : 2, contents: [], origin: 'eng', ...(note ? { note } : {}) });
  log(f, 'case', `New case ${c} · ${name}${useCaddy ? ' (caddy size)' : ''}`);
  return { id, code: c };
}

/**
 * Put cables in a case (or none). XD cables bring their whole XD group. A cable in a loom
 * travels with its loom, so it is skipped with the reason; set the loom's case instead.
 */
export function setCableCase(f, cableIds, caseId) {
  if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: 'That case is no longer in the show.' };
  const changed = [];
  const skipped = [];
  for (const id of expandXd(f, cableIds)) {
    const c = f.cables[id];
    const L = loomOfCable(f, id);
    if (L) {
      skipped.push({ id, tag: c.cable_tag, why: `in loom ${L.code}; set the loom's case` });
      continue;
    }
    if ((c.case_id ?? null) === (caseId || null)) continue;
    if (caseId) c.case_id = caseId;
    else delete c.case_id;
    c.updated_at = new Date().toISOString();
    changed.push(id);
  }
  if (changed.length) log(f, 'case', `${changed.length} cable(s) ${caseId ? `into ${caseLabel(f, caseId)}` : 'taken out of their case'}`);
  return { changed, skipped };
}

/** Remove a case this layer made, only when it is empty and not on a truck. */
export function deleteCase(f, caseId) {
  const k = (f.truck?.cases ?? []).find((x) => x.id === caseId);
  if (!k) return { ok: true };
  if (k.origin !== 'eng') return { error: `${caseLabel(f, caseId)} belongs to the Truck pack; remove it there.` };
  if (placementOf(f, caseId)) return { error: `${caseLabel(f, caseId)} is on a truck; take it off in Truck pack first.` };
  const used = vals(f.cables).some((c) => c.case_id === caseId) || vals(f.looms).some((L) => L.caseId === caseId);
  if (used) return { error: `${caseLabel(f, caseId)} still has cables or looms in it.` };
  f.truck.cases = f.truck.cases.filter((x) => x.id !== caseId);
  log(f, 'case', `Deleted empty case ${k.code ?? k.name}`);
  return { ok: true };
}

/** Every case with what is in it, plus external cables that are in no case. */
export function inventory(f) {
  const cases = (f.truck?.cases ?? []).map((k) => ({ id: k.id, label: caseLabel(f, k.id), name: k.name, code: k.code ?? null, dept: k.dept ?? '', size: [k.w, k.d, k.h], lb: k.lb ?? null, eng: k.origin === 'eng', caddy: k.caddy ?? null, place: placementOf(f, k.id), looms: [], cables: [] }));
  const byId = new Map(cases.map((k) => [k.id, k]));
  for (const L of vals(f.looms)) if (L.caseId && byId.has(L.caseId)) byId.get(L.caseId).looms.push({ id: L.id, code: L.code, name: L.name });
  const loose = [];
  const orphans = [];
  for (const c of vals(f.cables)) {
    const kind = cableKind(f, c);
    if (c.case_id && byId.has(c.case_id)) byId.get(c.case_id).cables.push({ id: c.id, tag: c.cable_tag, loom: c.loomId ? f.looms?.[c.loomId]?.code ?? null : null });
    else if (c.case_id) orphans.push({ id: c.id, tag: c.cable_tag });
    else if (kind.kind === 'external') loose.push({ id: c.id, tag: c.cable_tag, loom: c.loomId ? f.looms?.[c.loomId]?.code ?? null : null });
  }
  const racks = vals(f.racks).map((r) => ({ id: r.id, code: rackCode(r), name: r.name, place: null }));
  const sortTag = (a, b) => String(a.tag).localeCompare(String(b.tag), undefined, { numeric: true });
  for (const k of cases) k.cables.sort(sortTag);
  loose.sort(sortTag);
  return { cases, loose, orphans, racks };
}

/** Headline numbers for the packing card. */
export function packSummary(f) {
  const inv = inventory(f);
  const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === 'external');
  return {
    cases: inv.cases.length,
    placed: inv.cases.filter((k) => k.place).length,
    empty: inv.cases.filter((k) => !k.looms.length && !k.cables.length && k.eng).length,
    external: ext.length,
    inCase: ext.filter((c) => c.case_id).length,
    loose: inv.loose.length,
    looms: vals(f.looms).length,
    loomsNoCase: vals(f.looms).filter((L) => !L.caseId).length,
    orphans: inv.orphans.length,
  };
}

/** Pack list CSV: one line per cable, grouped by case, with truck placement. */
export function packCsv(f) {
  const inv = inventory(f);
  const esc = (v) => (/[",\n]/.test(String(v ?? '')) ? `"${String(v).replace(/"/g, '""')}"` : String(v ?? ''));
  const lines = [['Case', 'Truck', 'Stack', 'Level', 'Loom', 'Cable', 'Length ft', 'Type'].join(',')];
  const pl = (k) => (k.place ? [k.place.truckName, k.place.stack, k.place.level] : ['not on a truck', '', '']);
  for (const k of inv.cases) {
    if (!k.cables.length && !k.looms.length) lines.push([k.label, ...pl(k), '', '(empty)', '', ''].map(esc).join(','));
    for (const c of k.cables) lines.push([k.label, ...pl(k), c.loom ?? '', c.tag, f.cables[c.id].length_feet ?? '', f.cables[c.id].cable_type_model ?? ''].map(esc).join(','));
  }
  for (const c of inv.loose) lines.push(['(no case)', '', '', '', c.loom ?? '', c.tag, f.cables[c.id].length_feet ?? '', f.cables[c.id].cable_type_model ?? ''].map(esc).join(','));
  return lines.join('\n');
}

export { syncLoomFields };
