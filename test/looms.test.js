// Phase 5: venue routing and lengths, looms (with the XD rule), cases and truck.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const V = G.venueroute;
const L = G.looms;
const K = G.cases;
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: false }); return { f, ids }; };
const tag = (f, id) => f.cables[id].cable_tag;
const place = (f, kind, extra, x, y, more = {}) => {
  const id = `p-${f.venue.pieces.length + 1}`;
  f.venue.pieces.push({ id, kind, name: kind, x, y, z: 0, w: 2, d: 3, h: 4, rot: 0, ...extra, ...more });
  return id;
};

test('V01 route length: floor estimate with one corner, drawn route, overhead, measured wins; loops and slack', () => {
  const { f, ids } = demo();
  place(f, 'rack', { rackId: ids.racks.r1 }, 0, 100); // PLAYBACK at FOH
  place(f, 'rack', { rackId: ids.racks.r2 }, 30, -80); // PPU in video world
  const c = f.cables[ids.x1]; // R01-PP01 -> R02-PP01, both racked
  let m = V.measure(f, c);
  assert.equal(m.source, 'estimate');
  assert.equal(m.estimate, true);
  // rack connection at 2 ft: down 2, along 30 + 180 on the floor, up 2
  assert.equal(m.routeFt, 214);
  const r = V.requirement(m.routeFt);
  assert.equal(r.need, 224, 'two 5 ft service loops');
  assert.equal(V.requirement(100, { slackPct: 10 }).need, 120);
  V.setCableRoute(f, c.id, { pts: [{ x: 0, y: -80 }], mode: 'floor' });
  m = V.measure(f, c);
  assert.equal(m.source, 'route');
  assert.equal(m.estimate, false);
  assert.equal(m.routeFt, 214, 'same L path drawn by hand');
  V.setCableRoute(f, c.id, { pts: [], mode: 'overhead', h: 30 });
  m = V.measure(f, c);
  assert.equal(m.routeFt, Math.round((28 + Math.hypot(30, 180) + 28) * 10) / 10);
  V.setCableRoute(f, c.id, { measured: 190 });
  assert.equal(V.measure(f, c).source, 'measured');
  assert.equal(V.measure(f, c).routeFt, 190);
  V.clearCableRoute(f, c.id);
  assert.equal(V.measure(f, c).source, 'estimate');
});

test('V02 stock lengths: class from cable type, smallest stock that covers the need', () => {
  const { f, ids } = demo();
  assert.equal(V.stockClass(f, f.cables[ids.x5]), 'ether');
  assert.equal(V.stockClass(f, f.cables[ids.x9]), 'smpte');
  assert.equal(V.stockClass(f, f.cables[ids.x1]), 'gen');
  assert.deepEqual(V.suggestStock('ether', 40), { ft: 50, standard: true });
  assert.deepEqual(V.suggestStock('ether', 301), { ft: 325, standard: false });
});

test('V03 apply lengths: only ticked rows, never shortens, skips locked and unplaced, logs before/after', () => {
  const { f, ids } = demo();
  place(f, 'rack', { rackId: ids.racks.r1 }, 0, 100);
  place(f, 'rack', { rackId: ids.racks.r2 }, 30, -80);
  const before = JSON.stringify(f.cables);
  const rows = V.lengthPlan(f);
  assert.equal(JSON.stringify(f.cables), before, 'lengthPlan changes nothing');
  const r1 = rows.find((r) => r.id === ids.x1);
  assert.equal(r1.status, 'short', '15 m (49 ft) cable on a 224 ft route');
  const rCam = rows.find((r) => r.id === ids.x9);
  assert.equal(rCam.status, 'unplaced', 'camera not in the venue and no zone');
  f.cables[ids.x2].length_locked = true;
  const out = V.applyLengths(f, [ids.x1, ids.x2, ids.x9]);
  assert.deepEqual(out.changed.map((x) => x.id), [ids.x1]);
  assert.equal(f.cables[ids.x1].length_feet, 250);
  assert.equal(f.cables[ids.x1].route_need_ft, 224);
  assert.equal(f.cables[ids.x1].length_est, true, 'estimate route stays unverified');
  assert.deepEqual(out.skipped.map((x) => x.id).sort(), [ids.x2, ids.x9].sort());
  assert.equal(f.cables[ids.x3].route_need_ft, undefined, 'unticked row untouched');
  // a longer cable is never shortened
  f.cables[ids.x1].length_feet = 400;
  V.applyLengths(f, [ids.x1]);
  assert.equal(f.cables[ids.x1].length_feet, 400);
  assert.ok(f.engineering.log.some((l) => l.action === 'lengths' && /C-\d+ .*→/.test(l.detail)));
  // validation: a short cable against a recorded need is critical
  f.cables[ids.x1].length_feet = 100;
  assert.ok(G.validate.validate(f).some((x) => x.rule === 'short' && x.links.cable === ids.x1 && x.severity === 'critical'));
  assert.ok(V.lengthCsv(f).split('\n')[0].startsWith('Cable,From,To'));
});

test('L01 XD rule: wall XD etherCON runs are one group; a loom from one cable takes all four', () => {
  const { f, ids } = demo();
  const g = L.xdGroupOf(f, ids.xdRuns[2]);
  assert.deepEqual(g, ids.xdRuns);
  assert.equal(L.xdGroupOf(f, ids.x5), null, 'processor to screen is not an XD run');
  const r = L.createLoom(f, { name: 'XD 1 data', cableIds: [ids.xdRuns[0]] });
  assert.ok(r.id, r.error);
  assert.equal(r.byXdRule, 3);
  const lm = f.looms[r.id];
  assert.equal(lm.code, 'L-001');
  assert.deepEqual(Object.values(lm.members).map((m) => m.code).sort(), ['L-001-01', 'L-001-02', 'L-001-03', 'L-001-04']);
  for (const id of ids.xdRuns) {
    assert.equal(f.cables[id].loom, 'L-001');
    assert.equal(f.cables[id].loomId, r.id);
  }
  assert.equal(lm.scope.kind, 'device');
  // racked XD is not a wall XD
  f.devices[ids.xd].mount = 'floor';
  assert.equal(L.xdGroupOf(f, ids.xdRuns[0]), null);
});

test('L02 loom case: every member takes the case; removing restores; issued looms are kept', () => {
  const { f, ids } = demo();
  const k = K.createCase(f, { name: 'Upstage cable', useCaddy: true });
  assert.ok(k.id, k.error);
  assert.equal(k.code, 'CASE-001');
  const r = L.createLoom(f, { cableIds: [ids.xdRuns[1]] });
  L.setLoomCase(f, r.id, k.id);
  for (const id of ids.xdRuns) assert.equal(f.cables[id].case_id, k.id);
  // a loomed cable cannot be cased on its own
  const k2 = K.createCase(f, { name: 'Other', w: 24, d: 24, h: 24 });
  const s = K.setCableCase(f, [ids.xdRuns[0]], k2.id);
  assert.equal(s.changed.length, 0);
  assert.equal(s.skipped.length, 4);
  // removing one XD cable takes the group out and gives back the old case/loom fields
  L.removeFromLoom(f, r.id, ids.xdRuns[3]);
  assert.equal(Object.keys(f.looms[r.id].members).length, 0);
  for (const id of ids.xdRuns) {
    assert.equal(f.cables[id].loomId, undefined);
    assert.equal(f.cables[id].case_id, undefined);
  }
  const r2 = L.createLoom(f, { code: 'MAIN-DATA', cableIds: [ids.x5, ids.x6] });
  assert.equal(L.createLoom(f, { code: 'main-data', cableIds: [ids.x7] }).error, 'main-data is already used by another loom.');
  assert.match(L.createLoom(f, { cableIds: [ids.x5] }).error, /already in loom MAIN-DATA/);
  f.looms[r2.id].issued.push({ rev: 1, at: 'x' });
  assert.match(L.deleteLoom(f, r2.id).error, /issued/);
  assert.match(L.editLoom(f, r2.id, { code: 'X' }).error, /printed/);
  assert.ok(L.editLoom(f, r2.id, { name: 'Main screen data' }).ok);
});

test('L03 validation: XD split across looms is blocking, partly loomed warns; apply XD rule fixes it', () => {
  const { f, ids } = demo();
  const a = L.createLoom(f, { code: 'A', cableIds: [ids.x5] });
  // force a split the way an older file could have it (bypassing the builder)
  const lm = f.looms[a.id];
  lm.members.m1 = { id: 'm1', ref: { kind: 'cable', id: ids.xdRuns[0] }, code: 'A-09' };
  L.syncLoomFields(f);
  assert.equal(Object.values(lm.members).length, 5, 'sync applies the XD rule');
  // now build a split by hand: A holds XD run 1, B holds XD run 2, runs 3 and 4 nowhere
  const b = L.createLoom(f, { code: 'B', cableIds: [ids.x6] });
  for (const m of Object.values(lm.members)) if (m.ref.id !== ids.x5) delete lm.members[m.id];
  lm.members.m1 = { id: 'm1', ref: { kind: 'cable', id: ids.xdRuns[0] }, code: 'A-09' };
  f.looms[b.id].members.m2 = { id: 'm2', ref: { kind: 'cable', id: ids.xdRuns[1] }, code: 'B-09' };
  let v = G.validate.validate(f);
  assert.ok(v.some((x) => x.rule === 'xd-split' && x.severity === 'blocking'));
  delete f.looms[b.id].members.m2;
  v = G.validate.validate(f);
  assert.ok(v.some((x) => x.rule === 'xd-partial' && x.severity === 'warning'));
  assert.equal(L.applyXdRule(f), 3);
  assert.ok(!G.validate.validate(f).some((x) => /^xd-/.test(x.rule)));
});

test('K01 cases and truck: case needs a real size, placement read from truck stacks, pack list and summary', () => {
  const { f, ids } = demo();
  assert.match(K.createCase(f, { name: 'No size' }).error, /size/);
  const k = K.createCase(f, { name: 'FOH cable', w: 30, d: 45, h: 31, lb: 150 });
  assert.equal(f.truck.cases.find((x) => x.id === k.id).lb, 150);
  const s = K.setCableCase(f, [ids.x1, ids.x2, ids.xdRuns[0]], k.id);
  assert.equal(s.changed.length, 6, 'XD cable brings its group');
  let sum = K.packSummary(f);
  assert.equal(sum.placed, 0);
  assert.equal(sum.inCase, 6);
  f.truck.layout.push({ x: 0, y: 0, stack: ['other', k.id] });
  assert.deepEqual(K.placementOf(f, k.id), { truck: 1, truckName: 'Truck 1', stack: 1, level: 2 });
  sum = K.packSummary(f);
  assert.equal(sum.placed, 1);
  const csv = K.packCsv(f);
  assert.ok(csv.includes('CASE-001 · FOH cable,Truck 1,1,2,,C-'), csv.split('\n')[1]);
  assert.match(K.deleteCase(f, k.id).error, /on a truck/);
  f.truck.layout = [];
  assert.match(K.deleteCase(f, k.id).error, /still has/);
  K.setCableCase(f, [ids.x1, ids.x2, ids.xdRuns[0]], null);
  assert.ok(K.deleteCase(f, k.id).ok);
});

test('K02 inventory lists loose external cables and looms in cases; internal wiring travels with its rack', () => {
  const { f, ids } = demo();
  const k = K.createCase(f, { name: 'Upstage', useCaddy: true });
  const r = L.createLoom(f, { cableIds: [ids.xdRuns[0]], caseId: k.id });
  assert.ok(r.id);
  const inv = K.inventory(f);
  const kc = inv.cases.find((x) => x.id === k.id);
  assert.equal(kc.looms.length, 1);
  assert.equal(kc.cables.length, 4);
  assert.ok(!inv.loose.some((c) => c.id === ids.cA1), 'internal cable not listed as loose');
  assert.ok(inv.loose.some((c) => c.id === ids.x1));
});

test('D01 full demo: two looms in cable caddies, XD rule kept, cables cased, nothing blocking from looms', () => {
  const f = blankShow('DEMO');
  const ids = G.demo.buildDemo(f);
  const looms = Object.values(f.looms);
  assert.equal(looms.length, 2);
  assert.ok(looms.every((l) => l.caseId && f.truck.cases.some((k) => k.id === l.caseId)));
  assert.ok(ids.xdRuns.every((id) => f.cables[id].loomId === ids.loomXd));
  assert.equal(G.looms.xdFindings(f).length, 0);
  for (const id of [ids.x5, ids.x9]) assert.ok(f.cables[id].case_id);
  assert.ok(f.truck.cases.every((k) => k.d > 0 && k.w > 0 && k.h > 0));
});
