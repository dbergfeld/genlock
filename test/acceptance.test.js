// Acceptance scenarios from the overhaul spec (section 20) that are domain logic.
// UI and integration scenarios are covered by test/e2e/app.e2e.mjs against the real app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { P, M, E, RD, T, MG, C, X, blankShow, addWall, makeScreen, planAllDone, legacyGoosemas, legacyCameraShow } from './helpers.js';

const scopeShow = (ids, name) => {
  const f = blankShow(name);
  M.setScope(f, ids);
  return f;
};
const noRecords = (f) => Object.keys(f.production.systems).length === 0 && Object.keys(f.production.equipment).length === 0;

test('01 blank show: no departments, no equipment, no legacy gear', () => {
  const f = blankShow();
  assert.deepEqual(M.activeDepts(f), []);
  assert.ok(noRecords(f));
  assert.equal(Object.keys(f.ledWalls).length, 0);
  assert.equal(Object.keys(f.devices).length, 0);
  assert.equal(f.production.origin, 'blank');
  assert.ok(M.isEmptyScope(f));
});

for (const [n, ids, label] of [
  ['02', ['screens'], 'screens'],
  ['03', ['rigging'], 'rigging'],
  ['04', ['cameras'], 'cameras'],
  ['05', ['switching'], 'switching'],
  ['06', ['engineering'], 'engineering'],
  ['07', ['servers'], 'servers'],
  ['08', ['additional'], 'standalone equipment'],
  ['09', ['screens', 'servers'], 'screens + servers'],
  ['10', ['cameras', 'switching'], 'cameras + switching'],
]) {
  test(`${n} ${label}-only show: exactly those departments, empty workspaces`, () => {
    const f = scopeShow(ids);
    assert.deepEqual(M.activeDepts(f).sort(), [...ids].sort());
    assert.ok(noRecords(f), 'selecting a department must not populate equipment');
    const ppuKids = ids.filter((d) => ['cameras', 'switching', 'engineering'].includes(d));
    assert.equal(M.isActive(f, 'ppu'), ppuKids.length > 0);
  });
}

test('08b standalone equipment-only show via Additional Equipment', () => {
  const f = scopeShow(['additional']);
  E.addEquipment(f, { name: 'Projector cart', qty: 2, ownerDept: 'additional' });
  assert.equal(E.summary(f).total, 2);
  assert.deepEqual(M.activeDepts(f), ['additional']);
});

test('PPU alone selects nothing; subsections are independent', () => {
  const f = blankShow();
  M.setScope(f, ['ppu']);
  assert.deepEqual(M.activeDepts(f), []);
  M.setScope(f, ['engineering']);
  assert.deepEqual(M.activeDepts(f), ['engineering']);
  assert.equal(M.isActive(f, 'cameras'), false);
});

test('11 complete production via show template', () => {
  const f = blankShow();
  const made = T.applyTemplate(f, T.getTemplate('show-full'), { makeScreen });
  assert.deepEqual(M.activeDepts(f).sort(), ['additional', 'cameras', 'engineering', 'rigging', 'screens', 'servers', 'switching']);
  assert.ok(made.systems.length >= 8);
  assert.ok(Object.keys(f.ledWalls).length === 1, 'template screen creates its LED wall');
});

test('12 add a department to a populated show preserves data', () => {
  const f = scopeShow(['screens']);
  const s = M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  E.addEquipment(f, { name: 'Spare cable', ownerDept: 'screens', ownerSystem: s.id, role: 'support', qty: 4 });
  const before = JSON.stringify({ s: f.production.systems, e: f.production.equipment, w: f.ledWalls });
  M.addDepartment(f, 'servers');
  assert.ok(M.isActive(f, 'servers'));
  assert.equal(JSON.stringify({ s: f.production.systems, e: f.production.equipment, w: f.ledWalls }), before);
});

test('13 archive and restore a populated department', () => {
  const f = scopeShow(['cameras', 'switching']);
  const cam = M.addSystem(f, 'cameras', { name: 'CAM 1' });
  const e1 = E.addEquipment(f, { name: 'Camera body', ownerDept: 'cameras', ownerSystem: cam.id, qty: 1 });
  const impact = M.removalImpact(f, 'cameras', (x) => RD.readiness(x));
  assert.equal(impact.systems.length, 1);
  assert.equal(impact.equipment.length, 1);
  assert.ok(impact.readiness.before.total > 0);
  M.archiveDepartment(f, 'cameras');
  assert.equal(M.isActive(f, 'cameras'), false);
  assert.ok(f.production.systems[cam.id], 'system kept');
  assert.ok(f.production.equipment[e1.id], 'equipment kept');
  assert.equal(E.consolidated(f).length, 0, 'archived equipment leaves the live inventory');
  M.restoreDepartment(f, 'cameras');
  assert.ok(M.isActive(f, 'cameras'));
  assert.equal(f.production.systems[cam.id].archived, false);
  assert.equal(E.consolidated(f).length, 1);
});

test('14 duplicate an individual screen (independent wall + ids)', () => {
  const f = scopeShow(['screens']);
  const wid = addWall(f, 'SL');
  f.ledWalls[wid].power.breakouts = [{ id: 'b1', homerunTag: 'HR-1', distroPortId: 'port-9' }];
  const s = M.addSystem(f, 'screens', { name: 'Stage Left LED Wall', links: { ledWallId: wid } });
  E.addEquipment(f, { name: 'Spare data cable', ownerDept: 'screens', ownerSystem: s.id, qty: 6, role: 'spare' });
  const c = M.duplicateSystem(f, s.id, { name: 'Stage Right LED Wall' });
  assert.notEqual(c.id, s.id);
  assert.notEqual(c.links.ledWallId, wid);
  const w2 = f.ledWalls[c.links.ledWallId];
  assert.equal(w2.name, 'Stage Right LED Wall');
  assert.equal(w2.cols, 16);
  assert.notEqual(w2.power.breakouts[0].id, 'b1');
  assert.equal(w2.power.breakouts[0].distroPortId, null, 'copy is unpatched');
  const copies = E.equipmentForSystem(f, c.id);
  assert.equal(copies.length, 1);
  copies[0].qty = 99;
  assert.equal(E.equipmentForSystem(f, s.id)[0].qty, 6, 'editing the copy leaves the original');
});

test('15 duplicate a camera chain', () => {
  const f = scopeShow(['cameras']);
  T.applyTemplate(f, T.getTemplate('sys-camera-chain'));
  const [cam] = M.systemsOf(f, 'cameras');
  const n = E.equipmentForSystem(f, cam.id).length;
  const dup = M.duplicateSystem(f, cam.id);
  assert.equal(E.equipmentForSystem(f, dup.id).length, n);
  assert.equal(M.systemsOf(f, 'cameras').length, 2);
});

test('16 duplicate an entire show: new production identifiers, same content', () => {
  const f = scopeShow(['cameras']);
  T.applyTemplate(f, T.getTemplate('dept-four-cam'));
  const copy = P.hooks.es(structuredClone(f));
  const a = new Set([...Object.keys(f.production.systems), ...Object.keys(f.production.equipment)]);
  const b = [...Object.keys(copy.production.systems), ...Object.keys(copy.production.equipment)];
  assert.ok(b.every((id) => !a.has(id)));
  assert.equal(Object.keys(copy.production.equipment).length, Object.keys(f.production.equipment).length);
  for (const e of Object.values(copy.production.equipment)) assert.ok(copy.production.systems[e.ownerSystem]);
});

test('17/18 shared equipment across departments is counted once', () => {
  const f = scopeShow(['engineering', 'cameras', 'servers', 'screens']);
  const eng = M.addSystem(f, 'engineering', { name: 'Eng rack' });
  const r = E.addEquipment(f, { name: 'Video router', ownerDept: 'engineering', ownerSystem: eng.id, qty: 1 });
  E.shareEquipment(f, r.id, 'cameras');
  E.shareEquipment(f, r.id, 'servers');
  E.shareEquipment(f, r.id, 'screens');
  for (const d of ['engineering', 'cameras', 'servers', 'screens']) assert.equal(E.equipmentForDept(f, d).length, 1, `${d} sees the router`);
  const row = E.consolidated(f).find((x) => x.name === 'Video router');
  assert.equal(row.total, 1);
  assert.equal(E.summary(f).total, 1);
});

test('19/20 external supply is excluded from the company pull list', () => {
  const f = scopeShow(['servers']);
  const s = M.addSystem(f, 'servers', { name: 'Playback A' });
  E.addEquipment(f, { name: 'Media server', ownerDept: 'servers', ownerSystem: s.id, qty: 2, supply: 'company' });
  E.addEquipment(f, { name: 'Projector', ownerDept: 'servers', ownerSystem: s.id, qty: 3, supply: 'client' });
  E.addEquipment(f, { name: 'LED processor', ownerDept: 'servers', ownerSystem: s.id, qty: 1, supply: 'vendor' });
  assert.equal(E.summary(f).total, 6);
  assert.equal(E.summary(f).pull, 2);
  assert.deepEqual(E.pullList(f).map((r) => r.name), ['Media server']);
  assert.ok(!X.pullCsv(f).includes('Projector'));
});

test('21 apply an equipment template: new independent records each time', () => {
  const f = scopeShow(['engineering']);
  const s = M.addSystem(f, 'engineering', { name: 'Fiber' });
  const t = T.getTemplate('eq-fiber-dist');
  const a = T.applyTemplate(f, t, { dept: 'engineering', systemId: s.id });
  const b = T.applyTemplate(f, t, { dept: 'engineering', systemId: s.id });
  assert.equal(a.equipment.length, 3);
  assert.ok(a.equipment.every((x) => !b.equipment.some((y) => y.id === x.id)));
  a.equipment[0].qty = 50;
  assert.equal(T.getTemplate('eq-fiber-dist').items[0].qty, 2, 'template untouched');
  assert.ok(a.equipment.every((e) => e.supply === 'tbd' && e.status === 'unconfirmed' && e.origin === 'template'));
});

test('21b equipment/system templates never activate a department', () => {
  const f = scopeShow(['screens']);
  assert.throws(() => T.applyTemplate(f, T.getTemplate('sys-server-rack')), /not in this show's scope/);
  assert.equal(M.isActive(f, 'servers'), false);
});

test('22 apply a show template + preview first', () => {
  const t = T.getTemplate('show-imag');
  const pv = T.preview(t);
  assert.deepEqual(pv.departments.sort(), ['cameras', 'engineering', 'screens', 'switching']);
  assert.ok(pv.lines.length > 0);
  const f = blankShow();
  T.applyTemplate(f, t, { makeScreen });
  assert.equal(M.systemsOf(f, 'screens').length, 2);
  assert.equal(M.systemsOf(f, 'cameras').length, 4);
});

test('22b user templates save and instantiate independently', () => {
  const f = scopeShow(['servers']);
  T.applyTemplate(f, T.getTemplate('dept-servers-pb'));
  const saved = T.saveUserTemplate(T.showToTemplate(f, 'My playback'));
  const g = blankShow('Other');
  T.applyTemplate(g, T.getTemplate(saved.id));
  assert.deepEqual(M.activeDepts(g), ['servers']);
  const ids = new Set(Object.keys(f.production.equipment));
  assert.ok(Object.keys(g.production.equipment).every((id) => !ids.has(id)));
  T.deleteUserTemplate(saved.id);
});

test('23/32 save and reopen keeps scope, systems and cross-department connections', () => {
  const f = scopeShow(['servers', 'screens']);
  const sv = M.addSystem(f, 'servers', { name: 'Playback A' });
  const sc = M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  const c = C.addConnection(f, { from: { dept: 'servers', systemId: sv.id, label: 'Out 1' }, to: { dept: 'screens', systemId: sc.id, label: 'Proc in' }, type: '12G-SDI', length: 150 });
  const reopened = P.hooks.iv(JSON.parse(JSON.stringify(f)));
  assert.deepEqual(M.activeDepts(reopened).sort(), ['screens', 'servers']);
  assert.equal(C.connectionsFor(reopened, 'servers').length, 1);
  assert.equal(C.connectionsFor(reopened, 'screens').length, 1);
  assert.equal(C.connectionsFor(reopened, 'screens')[0].id, c.id, 'one record, two workspaces');
  assert.ok(C.isCrossDept(c));
});

test('24/25 legacy Goosemas show migrates; legacy records untouched', () => {
  const legacy = legacyGoosemas();
  const snap = JSON.stringify(legacy);
  const out = P.hooks.iv(legacy);
  assert.equal(JSON.stringify(legacy), snap, 'input object not mutated');
  const { production, engineering, ...rest } = out;
  assert.equal(JSON.stringify(rest), snap, 'every legacy collection identical');
  assert.ok(production);
  assert.ok(M.isActive(out, 'screens'));
  assert.ok(M.isActive(out, 'rigging'), 'pre-rig truss cases mark rigging as configured');
  assert.equal(M.systemsOf(out, 'screens').filter((s) => s.links.ledWallId).length, 3);
  const devCount = Object.values(legacy.devices).filter((d) => d.profileId || !Object.values(legacy.ledWalls).some((w) => w.name === d.label)).length;
  assert.equal(Object.values(production.equipment).filter((e) => e.legacy).length, devCount, 'one record per device, none dropped');
  assert.ok(Object.values(production.equipment).filter((e) => e.origin !== 'quote').every((e) => e.qty === 1));
  assert.equal(production.migration.report.cases, legacy.truck.cases.length);
});

test('24b migration is idempotent', () => {
  const once = P.hooks.iv(legacyGoosemas());
  const twice = P.hooks.iv(once);
  assert.equal(twice, once, 'already-migrated file returned as is');
  const again = P.hooks.iv(JSON.parse(JSON.stringify(once)));
  assert.equal(JSON.stringify(again.production), JSON.stringify(once.production));
});

test('24c legacy camera show: departments detected, ambiguous gear kept as unassigned', () => {
  const out = P.hooks.iv(legacyCameraShow());
  assert.ok(M.isActive(out, 'cameras'));
  assert.ok(M.isActive(out, 'engineering'));
  assert.equal(M.isActive(out, 'screens'), false);
  const box = Object.values(out.production.equipment).find((e) => e.legacy?.deviceId === 'd5');
  assert.equal(box.ownerDept, 'unassigned');
  assert.ok(RD.readiness(out).review.length === 1);
});

test('24d legacy blank show (old empty defaults) migrates to an empty scope', () => {
  const f = blankShow();
  delete f.production;
  addWall(f, 'Wall A', false); // untouched "Add a screen" default
  const out = P.hooks.iv(f);
  assert.deepEqual(M.activeDepts(out), []);
  assert.deepEqual(out.production.migration.report.unconfiguredScreens, ['Wall A']);
  assert.equal(Object.keys(out.ledWalls).length, 1, 'wall preserved, not deleted');
});

test('26 released revisions untouched: migration never mutates its input', () => {
  const released = Object.freeze(legacyGoosemas());
  const out = P.hooks.iv(released);
  assert.notEqual(out, released);
  assert.equal(released.production, undefined);
});

test('27 readiness excludes inactive departments', () => {
  const f = scopeShow(['screens']);
  const R = RD.readiness(f, { plan: planAllDone(f) });
  assert.deepEqual(Object.keys(R.depts), ['screens']);
  assert.ok(!R.steps.some((s) => /PPU|Racks/.test(s.label)), 'PPU and Racks steps dropped');
});

test('28 LED-only show can reach 100% readiness', () => {
  const f = scopeShow(['screens']);
  const s = M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  P.calc.screenCalc(f, s) && E.applyCalculated(f, s.id, P.calc.screenCalc(f, s));
  M.setDependency(f, 'screens:rigging', { status: 'external', provider: 'Another vendor' });
  const R = RD.readiness(f, { plan: planAllDone(f), appReadiness: { led: { ready: true, checks: [{ label: 'Power patched', ok: true }] } } });
  assert.deepEqual(R.outstanding, []);
  assert.equal(R.pct, 100);
});

test('28b camera-only show can reach 100% without screens or servers', () => {
  const f = scopeShow(['cameras']);
  T.applyTemplate(f, T.getTemplate('sys-camera-chain'));
  for (const e of Object.values(f.production.equipment)) e.supply = 'company';
  const R = RD.readiness(f, { plan: planAllDone(f) });
  assert.equal(R.pct, 100, JSON.stringify(R.outstanding));
});

test('29 a server rack works without PPU', () => {
  const f = scopeShow(['servers']);
  T.applyTemplate(f, T.getTemplate('sys-server-rack'));
  f.racks = { r1: { id: 'r1', name: 'SRV RACK', ru: 12 } };
  C.assignRack(f, 'r1', 'servers');
  assert.equal(C.racksFor(f, 'servers').length, 1);
  assert.equal(M.isActive(f, 'engineering'), false);
  assert.equal(M.isActive(f, 'ppu'), false);
  assert.throws(() => C.assignRack(f, 'r1', 'engineering'), /not in scope/);
});

test('30/31 manual gear survives recalculation; repeats do not duplicate; overrides kept', () => {
  const f = scopeShow(['screens']);
  const s = M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  const manual = E.addEquipment(f, { name: 'Cable ramp', ownerDept: 'screens', ownerSystem: s.id, qty: 3, role: 'support' });
  const calc1 = P.calc.screenCalc(f, s);
  E.applyCalculated(f, s.id, calc1);
  const tiles = Object.values(f.production.equipment).find((e) => e.calcKey === 'tiles');
  assert.equal(tiles.qty, 144);
  E.setOverride(f, tiles.id, 150);
  for (let i = 0; i < 5; i++) E.applyCalculated(f, s.id, P.calc.screenCalc(f, s));
  assert.equal(Object.values(f.production.equipment).filter((e) => e.calcKey === 'tiles').length, 1);
  assert.equal(E.qtyOf(tiles), 150, 'override survives');
  assert.equal(tiles.calcQty, 144, 'calculated requirement still visible');
  assert.ok(f.production.equipment[manual.id], 'manual item survives');
  f.ledWalls[s.links.ledWallId].cols = 20;
  E.applyCalculated(f, s.id, P.calc.screenCalc(f, s));
  assert.equal(tiles.calcQty, 180);
  assert.equal(E.qtyOf(tiles), 150);
  assert.ok(tiles.override.calcChanged, 'user told the calculation moved under the override');
});

test('35 empty scope: every derived view works without errors or NaN', () => {
  const f = blankShow();
  const R = RD.readiness(f, { plan: planAllDone(f) });
  assert.equal(R.empty, true);
  assert.ok(Number.isFinite(R.pct));
  assert.ok(R.pct < 100, 'an empty show is not "ready"');
  assert.deepEqual(E.consolidated(f), []);
  assert.deepEqual(E.summary(f).total, 0);
  assert.equal(RD.pct(0, 0), 0);
  assert.ok(X.reportText(f).includes('No production departments'));
  const d = P.hooks.qd(f, { plan: planAllDone(f), readiness: {}, planReadiness: { pct: 100 } });
  assert.ok(Number.isFinite(d.planReadiness.pct));
});

test('37 department removal protects shared equipment', () => {
  const f = scopeShow(['engineering', 'cameras']);
  const eng = M.addSystem(f, 'engineering', { name: 'Eng' });
  const r = E.addEquipment(f, { name: 'Video router', ownerDept: 'engineering', ownerSystem: eng.id });
  E.shareEquipment(f, r.id, 'cameras');
  const own = E.addEquipment(f, { name: 'Scope', ownerDept: 'engineering', ownerSystem: eng.id });
  const imp = M.removalImpact(f, 'engineering');
  assert.equal(imp.shared.length, 1);
  M.archiveDepartment(f, 'engineering');
  assert.equal(f.production.equipment[r.id].ownerDept, 'shared');
  assert.equal(E.equipmentForDept(f, 'cameras').length, 1, 'cameras still sees the router');
  assert.equal(E.consolidated(f).find((x) => x.name === 'Video router').total, 1);
  assert.equal(f.production.equipment[own.id].archived, true, 'exclusive gear archived, not deleted');
  M.restoreDepartment(f, 'engineering');
  assert.equal(f.production.equipment[r.id].ownerDept, 'engineering');
});

test('37b confirmed / RentalWorks-linked records are never hard-deleted', () => {
  const f = scopeShow(['servers']);
  const e = E.addEquipment(f, { name: 'Server', ownerDept: 'servers', rwRef: { icode: 'X1' } });
  assert.equal(E.removeEquipment(f, e.id), 'marked-removed');
  assert.ok(f.production.equipment[e.id]);
});

test('38 adding equipment never activates a department', () => {
  const f = scopeShow(['screens']);
  assert.throws(() => E.addEquipment(f, { name: 'Camera', ownerDept: 'cameras' }), /not in this show's production scope/);
  assert.equal(M.isActive(f, 'cameras'), false);
  E.addEquipment(f, { name: 'Shared distro', ownerDept: 'shared' });
  assert.deepEqual(M.activeDepts(f), ['screens']);
  assert.throws(() => M.addSystem(f, 'servers', {}), /Add Servers to the production scope first/);
  assert.throws(() => C.addConnection(f, { from: { dept: 'screens' }, to: { dept: 'servers' } }), /not in scope/);
});

test('38b dependencies: outstanding → internal only when the user adds the department', () => {
  const f = scopeShow(['screens']);
  M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  assert.equal(M.dependencyList(f)[0].status, 'outstanding');
  assert.equal(M.isActive(f, 'rigging'), false, 'not auto-activated');
  M.addDepartment(f, 'rigging');
  assert.equal(M.dependencyList(f)[0].status, 'internal');
});

test('39 exports reflect active scope only', () => {
  const f = scopeShow(['screens', 'cameras']);
  const cam = M.addSystem(f, 'cameras', { name: 'CAM 1' });
  E.addEquipment(f, { name: 'Camera body', ownerDept: 'cameras', ownerSystem: cam.id });
  const sc = M.addSystem(f, 'screens', { name: 'Main', links: { ledWallId: addWall(f, 'Main') } });
  E.addEquipment(f, { name: 'Tile cart', ownerDept: 'screens', ownerSystem: sc.id });
  M.archiveDepartment(f, 'cameras');
  const rep = X.scopeReport(f);
  assert.deepEqual(rep.departments.map((d) => d.id), ['screens']);
  assert.ok(!X.equipmentCsv(f).includes('Camera body'));
  assert.ok(X.equipmentCsv(f).includes('Tile cart'));
});

test('migration report + syncLegacy: new tool devices join the registry without activating departments', () => {
  const f = scopeShow(['screens']);
  f.gearProfiles.cam = { id: 'cam', name: 'Sony camera', cat: 'Camera' };
  f.devices.x = { id: 'x', label: 'CAM 9', profileId: 'cam' };
  assert.ok(MG.syncLegacy(f));
  const e = Object.values(f.production.equipment).find((q) => q.legacy?.deviceId === 'x');
  assert.equal(e.ownerDept, 'unassigned');
  assert.equal(M.isActive(f, 'cameras'), false);
  delete f.devices.x;
  MG.syncLegacy(f);
  assert.ok(!Object.values(f.production.equipment).some((q) => q.legacy?.deviceId === 'x'));
});

test('migration · upgraded show keeps its readiness until migrated departments are reviewed', () => {
  const f = P.hooks.iv(legacyGoosemas());
  const before = RD.readiness(f);
  assert.ok(M.needsReview(f, 'rigging'));
  // new rigging checks are listed for review, not counted
  assert.ok(before.review.some((r) => r.dept === 'rigging' && r.migrated));
  assert.ok(!before.outstanding.some((r) => r.dept === 'rigging'));
  // a shared screen-equipment group is not a screen and has no design check
  assert.ok(!before.outstanding.some((r) => /Shared screen equipment: tile/.test(r.label)));
  assert.equal(E.deptStats(f, 'screens').systems, 3);
  M.markReviewed(f, 'rigging');
  const after = RD.readiness(f);
  assert.ok(after.outstanding.some((r) => r.id === 'rigging:approval'));
  assert.ok(!after.review.some((r) => r.dept === 'rigging'));
  // new shows never need review
  const g = scopeShow(['rigging']);
  assert.equal(M.needsReview(g, 'rigging'), false);
});
