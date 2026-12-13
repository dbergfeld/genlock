// Scope-aware exports and report sections. Only active departments and live equipment.

import { getDept, SUPPLY_SOURCES, ORIGINS } from './registry.js';
import { activeDepts, systemsOf } from './model.js';
import { consolidated, pullList, equipmentForSystem, equipmentForDept, qtyOf, counts } from './equipment.js';
import { readiness } from './readiness.js';

const SUP = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));

function csv(rows) {
  return rows.map((r) => r.map((c) => {
    const s = c === null || c === undefined ? '' : String(c);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(',')).join('\n') + '\n';
}

const deptName = (id) => (id === 'shared' ? 'Shared resources' : id === 'unassigned' ? 'Unassigned' : getDept(id)?.name ?? id);

export function equipmentCsv(file) {
  const rows = [['Department', 'System', 'Item', 'Manufacturer', 'Model', 'Category', 'Role', 'Qty', 'Calculated qty', 'Supply', 'Origin', 'Status', 'iCode', 'Case', 'Also used by', 'Notes']];
  const sysName = (id) => file.production?.systems?.[id]?.name ?? '';
  for (const e of Object.values(file.production?.equipment ?? {})) {
    if (!counts(file, e)) continue;
    rows.push([
      deptName(e.ownerDept), sysName(e.ownerSystem), e.name, e.manufacturer, e.model, e.category, e.role, qtyOf(e),
      e.calcKey ? e.calcQty : '', SUP[e.supply] ?? e.supply, ORIGINS[e.origin] ?? e.origin, e.status, e.rwRef?.icode ?? '', e.caseId ?? '',
      (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).map((a) => deptName(a.dept) + (a.systemId ? ` / ${sysName(a.systemId)}` : '')).join('; '),
      e.notes,
    ]);
  }
  return csv(rows);
}

export function consolidatedCsv(file) {
  const rows = [['Item', 'Manufacturer', 'Model', 'Category', 'Total required', 'Company pull', 'External / other', 'Departments', 'iCodes']];
  for (const r of consolidated(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.total, r.pull, r.total - r.pull, r.depts.map(deptName).join('; '), r.icodes.join(' ')]);
  return csv(rows);
}

export function pullCsv(file) {
  const rows = [['Item', 'Manufacturer', 'Model', 'Category', 'Pull qty', 'iCodes']];
  for (const r of pullList(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.qty, r.icodes.join(' ')]);
  return csv(rows);
}

/** Structured report: one section per active department, nothing for inactive ones. */
export function scopeReport(file, opts) {
  const R = readiness(file, opts);
  return {
    show: { ...file.show },
    readiness: { pct: R.pct, done: R.done, total: R.total, empty: R.empty },
    departments: activeDepts(file).map((id) => ({
      id,
      name: getDept(id).name,
      sections: getDept(id).reportSections,
      readiness: R.depts[id],
      systems: systemsOf(file, id).map((s) => ({ name: s.name, type: s.type, equipment: equipmentForSystem(file, s.id).map((e) => ({ name: e.name, qty: qtyOf(e), supply: e.supply, origin: e.origin })) })),
      equipmentLines: equipmentForDept(file, id).length,
    })),
    consolidated: consolidated(file),
    pull: pullList(file),
  };
}

export function reportText(file, opts) {
  const r = scopeReport(file, opts);
  const L = [`${r.show.name ?? 'Show'} · production scope report`, `Readiness ${r.readiness.pct}% (${r.readiness.done}/${r.readiness.total})`, ''];
  if (!r.departments.length) L.push('No production departments in scope.');
  for (const d of r.departments) {
    L.push(`== ${d.name} · ${d.readiness?.pct ?? 0}% ==`);
    for (const s of d.systems) {
      L.push(`  ${s.name}`);
      for (const e of s.equipment) L.push(`    ${e.qty} × ${e.name} · ${SUP[e.supply] ?? e.supply}`);
    }
  }
  L.push('', '== Company pull ==');
  for (const p of r.pull) L.push(`  ${p.qty} × ${p.name}`);
  return L.join('\n') + '\n';
}
