// Scope-driven readiness. Derived every time from authoritative records; nothing stored.
// Inactive departments contribute zero requirements. Legacy plan steps are kept where they
// apply (their done/not-done comes from GENLOCK's existing checks) and dropped where the
// department they belong to is out of scope.

import { DEPARTMENTS, PLAN_STEP_RULES, getDept } from './registry.js';
import { activeDepts, isActive, systemsOf, dependencyList, isEmptyScope, needsReview } from './model.js';
import { equipmentForDept, equipmentForSystem, qtyOf } from './equipment.js';

const R = (id, label, done, extra = {}) => ({ id, label, done: !!done, ...extra });

export function globalRequirements(file) {
  const s = file.show ?? {};
  const named = !!(s.name ?? '').trim() && !/^(untitled|new) show$/i.test((s.name ?? '').trim());
  return [
    R('show:name', 'The show has a name', named, { fix: { prod: 'info' } }),
    R('show:date', 'The show has a date', !!s.showDate, { fix: { prod: 'info' } }),
    R('show:venue', 'The venue is named', !!(s.venueName ?? '').trim(), { fix: { prod: 'info' } }),
    R('scope:defined', 'The production scope has at least one department or equipment item', !isEmptyScope(file), { fix: { prod: 'scope' } }),
  ];
}

function stepKey(step) {
  return step.view ? `${step.tool}/${step.view}` : step.tool;
}

/** Does a legacy plan step apply to this show's scope? */
export function stepApplies(file, step) {
  const rule = PLAN_STEP_RULES[stepKey(step)] ?? PLAN_STEP_RULES[step.tool];
  if (!rule) return true; // unknown steps are kept: never silently drop a requirement
  if (rule.always) return true;
  if (rule.ops) return !isEmptyScope(file);
  const deptOn = (rule.depts ?? []).some((d) => isActive(file, d));
  if (deptOn) return true;
  if (rule.orRacks && Object.keys(file.racks ?? {}).length > 0) return true;
  return false;
}

/** Filter GENLOCK's plan step list (output of its own readiness) to the active scope. */
export function scopedPlan(file, plan) {
  return (plan ?? []).filter((s) => stepApplies(file, s));
}

/**
 * Per-department requirements.
 * `appReadiness` is GENLOCK's own per-tool readiness (led, racks, truck, venue, signal, binder)
 * when running in the app; the screens department reuses its validated LED checks.
 */
export function deptRequirements(file, dept, appReadiness) {
  const d = getDept(dept);
  const out = [];
  const systems = systemsOf(file, dept);
  const eq = equipmentForDept(file, dept);
  if (dept === 'additional') {
    out.push(R(`${dept}:items`, 'At least one equipment item is listed', eq.length > 0, { dept, fix: { prod: dept } }));
  } else {
    out.push(R(`${dept}:systems`, `At least one ${d.systemNoun} is set up`, systems.some((s) => s.type !== 'shared'), { dept, fix: { prod: dept } }));
  }
  for (const s of systems) {
    const own = equipmentForSystem(file, s.id);
    if (s.type === 'shared') {
      // An equipment group (e.g. shared processing): nothing to design, its items carry their own checks.
      continue;
    } else if (dept === 'screens') {
      const w = s.links?.ledWallId ? file.ledWalls?.[s.links.ledWallId] : null;
      out.push(R(`${s.id}:design`, `${s.name}: tile model and size are set`, !!(w && w.tileProfileId && w.cols > 0 && w.rows > 0), { dept, system: s.id, fix: { tool: 'led', view: 'wall' } }));
    } else if (dept === 'servers') {
      out.push(R(`${s.id}:eq`, `${s.name}: server hardware is listed`, own.some((e) => e.role === 'primary' && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
      const outs = s.outputs ?? [];
      out.push(R(`${s.id}:outs`, `${s.name}: every output has a destination`, outs.length > 0 && outs.every((o) => o.dest?.kind), { dept, system: s.id, fix: { prod: dept } }));
    } else {
      out.push(R(`${s.id}:eq`, `${s.name}: primary equipment is listed`, own.some((e) => e.role === 'primary' && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
    }
  }
  if (dept === 'screens' && appReadiness?.led && systems.length) {
    for (const c of appReadiness.led.checks ?? []) out.push(R(`led:${c.label}`, `Screens: ${c.label}`, c.ok, { dept, fix: { tool: 'led', view: c.view ?? 'wall' }, app: true }));
  }
  if (dept === 'rigging') {
    const ap = file.production?.departments?.rigging?.settings?.approval;
    out.push(R('rigging:approval', 'Rigging plan approval reference recorded (qualified rigger/engineer)', !!ap?.ref, { dept, fix: { prod: 'rigging' } }));
  }
  if (eq.length) {
    const tbd = eq.filter((e) => e.supply === 'tbd');
    out.push(R(`${dept}:supply`, `Every item has a supply source (${tbd.length} to be determined)`, tbd.length === 0, { dept, fix: { prod: dept } }));
  }
  for (const dep of dependencyList(file).filter((x) => x.dept === dept)) {
    out.push(R(`dep:${dep.key}`, `${dep.label}: ${dep.status === 'outstanding' ? 'outstanding' : dep.status}`, dep.status !== 'outstanding', { dept, dependency: dep.key, fix: { prod: dept } }));
  }
  return out;
}

/** Unassigned equipment blocks nothing, but appears as a review item. */
export function reviewItems(file) {
  const eq = Object.values(file.production?.equipment ?? {}).filter((e) => !e.removed && !e.archived && e.ownerDept === 'unassigned');
  return eq.length ? [R('review:unassigned', `${eq.length} equipment record(s) need an owner`, false, { fix: { prod: 'equipment' }, review: true })] : [];
}

/**
 * Full readiness model.
 * @param plan  GENLOCK's plan steps with done flags (optional, browser)
 * @param appReadiness GENLOCK's per-tool readiness (optional, browser)
 */
export function readiness(file, { plan = null, appReadiness = null } = {}) {
  const global = globalRequirements(file);
  const steps = scopedPlan(file, plan).filter((s) => s.tool !== 'home').map((s) =>
    R(`plan:${stepKey(s)}`, s.title, s.done, { plan: true, fix: { tool: s.tool, view: s.view ?? null } }),
  );
  const depts = {};
  const migrationReview = [];
  for (const id of activeDepts(file)) {
    let reqs = deptRequirements(file, id, appReadiness);
    if (needsReview(file, id)) {
      // Migrated, not yet reviewed: GENLOCK's own checks still count; the new department
      // checks are listed for review so an existing show's readiness does not drop on upgrade.
      for (const r of reqs) if (!r.app && !r.done) migrationReview.push({ ...r, review: true, migrated: true });
      reqs = reqs.filter((r) => r.app);
    }
    const done = reqs.filter((r) => r.done).length;
    depts[id] = { id, name: getDept(id).name, reqs, done, total: reqs.length, pct: pct(done, reqs.length) };
  }
  const all = [...global, ...steps, ...Object.values(depts).flatMap((d) => d.reqs)];
  const done = all.filter((r) => r.done).length;
  return {
    empty: isEmptyScope(file),
    global,
    steps,
    depts,
    review: [...reviewItems(file), ...migrationReview],
    done,
    total: all.length,
    pct: pct(done, all.length),
    outstanding: all.filter((r) => !r.done),
  };
}

/** Percent with explicit zero handling: no requirements → 0, never NaN. */
export function pct(done, total) {
  if (!total) return 0;
  return Math.round((done / total) * 100);
}

export function inactiveDepartments(file) {
  return DEPARTMENTS.filter((d) => !d.container && !isActive(file, d.id)).map((d) => d.id);
}
