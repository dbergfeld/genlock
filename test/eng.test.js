// Engineering layer: repair, ids, ports, connections, patch panels, trace, validation,
// readiness categories, revisions, rack templates, workflow. Uses the generic demo build
// and the legacy Goosemas fixture.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const legacy = () => JSON.parse(readFileSync(new URL('./fixtures/legacy-goosemas.json', import.meta.url)));
const demo = () => {
  const f = blankShow('DEMO');
  const ids = G.demo.buildDemo(f, { full: false });
  return { f, ids };
};
const tag = (f, id) => f.cables[id].cable_tag;

test('E01 repair: valid show is returned unchanged (same object)', () => {
  const f = legacy();
  assert.equal(G.repair.repair(f), f);
});

test('E02 repair: unknown truck size and missing collections are filled, original kept, logged', () => {
  const f = legacy();
  f.truck.truck = 't48';
  delete f.racks;
  delete f.plan;
  f.venue = { template: 'arena' };
  const r = G.repair.repair(f);
  assert.notEqual(r, f);
  assert.equal(r.truck.truck, 't53');
  assert.equal(r.truck.unknownTruck, 't48');
  assert.deepEqual(r.racks, {});
  assert.deepEqual(r.plan, []);
  assert.deepEqual(r.venue.pieces, []);
  assert.equal(r.appMeta.repairs.length, 1);
  assert.ok(r.appMeta.repairs[0].fixes.some((x) => x.path === 'truck.truck'));
  assert.equal(f.truck.truck, 't48', 'input not mutated');
  assert.equal(Object.keys(r.cables).length, Object.keys(f.cables).length, 'nothing present is removed');
});

test('E03 repair: unknown sizes in the fleet are repaired too', () => {
  const f = legacy();
  f.truck.fleet[0].truck = 'tBIG';
  const r = G.repair.repair(f);
  assert.equal(r.truck.fleet[0].truck, 't53');
  assert.equal(r.truck.fleet[0].unknownTruck, 'tBIG');
});

test('E04 iv hook: engineering block added once, legacy records untouched', () => {
  const f = legacy();
  const before = JSON.stringify({ c: f.cables, d: f.devices, p: f.ports, r: f.racks, l: f.looms });
  const a = GLProd.hooks.iv(f);
  assert.ok(a.engineering);
  assert.equal(a.engineering.migration.report.cables, 103);
  assert.equal(JSON.stringify({ c: a.cables, d: a.devices, p: a.ports, r: a.racks, l: a.looms }), before);
  const b = GLProd.hooks.iv(a);
  assert.equal(b.engineering, a.engineering, 'idempotent');
});

test('E05 ids: default and custom naming, no collisions', () => {
  const f = blankShow();
  assert.equal(G.ids.nextCode(f, 'rack'), 'R01');
  assert.equal(G.ids.nextCode(f, 'external'), 'C-101');
  assert.equal(G.ids.nextCode(f, 'internal', { rack: 'R01' }), 'R01-I-001');
  f.cables.x = { id: 'x', cable_tag: 'C-101' };
  assert.equal(G.ids.nextCode(f, 'external'), 'C-102');
  assert.equal(G.ids.setNaming(f, 'external', 'VID-{n:4}', 1), null);
  assert.equal(G.ids.nextCode(f, 'external'), 'VID-0001');
  assert.ok(G.ids.setNaming(f, 'external', 'NOCOUNTER', 1));
});

test('E06 ports: profile text parsed into structured ports', () => {
  const p = G.ports.parsePortSpec('12G-SDI In · BNC');
  assert.deepEqual(p, { label: '12G-SDI In', connector: 'BNC', signal: 'SDI' });
  assert.equal(G.ports.parsePortSpec('MGMT 1 · etherCON').signal, 'NETWORK');
  assert.equal(G.ports.parsePortSpec('Ref In · BNC').signal, 'REF');
  assert.equal(G.ports.mates('etherCON', 'RJ45'), true);
  assert.equal(G.ports.mates('BNC', 'HD-BNC'), false);
  assert.equal(G.ports.mates('Weird', 'BNC'), null);
});

test('E07 demo build: racks, panels, internal and external connections with example IDs', () => {
  const { f, ids } = demo();
  assert.equal(Object.keys(f.racks).length, 3);
  assert.equal(tag(f, ids.cA1), 'R01-I-001');
  assert.equal(tag(f, ids.cB1), 'R01-I-002');
  assert.equal(tag(f, ids.cNA), 'R01-I-003');
  assert.equal(tag(f, ids.x1), 'C-101');
  assert.equal(tag(f, ids.x2), 'C-102');
  assert.equal(G.model.cableKind(f, f.cables[ids.cA1]).kind, 'internal');
  assert.equal(G.model.cableKind(f, f.cables[ids.x1]).kind, 'external');
  assert.equal(G.model.portLocation(f, f.cables[ids.x1].source_port_id), 'R01 / PP01 / Front 01');
  assert.equal(f.cables[ids.cA1].length_feet, 3.28);
});

test('E08 trace: server output to switcher input across internal, panel, external, panel, internal', () => {
  const { f, ids } = demo();
  const t = G.trace.trace(f, ids.P(ids.serverA, 'OUT 1'), { dir: 'down' });
  const toSwitcher = t.paths.find((p) => p.endName === 'Switcher · Input 05' || p.segments.some((s) => f.ports[s.to]?.label === 'Input 05'));
  assert.ok(toSwitcher, 'reaches switcher');
  const text = G.trace.pathText(f, toSwitcher);
  assert.deepEqual(text.slice(0, 9), ['R01 / Server A / OUT 1', 'R01-I-001 (3.28 ft)', 'R01 / PP01 / Rear 01', 'R01 / PP01 / Front 01', 'C-101 (49.21 ft)', 'R02 / PP01 / Front 01', 'R02 / PP01 / Rear 01', 'R02-I-001 (3.28 ft)', 'R02 / Switcher / Input 05']);
  // and onward through the configured crosspoint to the LED processor and screen
  assert.ok(toSwitcher.routed);
  assert.equal(toSwitcher.endName, 'LED Proc Main · SDI In 1', 'processor internals are not assumed');
  assert.equal(toSwitcher.status, 'configured');
  assert.ok(toSwitcher.assumptions.some((a) => /not verified/.test(a)));
});

test('E09 trace: upstream, unmapped panel position stops, loops do not hang', () => {
  const { f, ids } = demo();
  const up = G.trace.trace(f, ids.P(ids.switcher, 'Input 05'), { dir: 'up' });
  assert.equal(up.paths[0].endName, 'Server A · OUT 1');
  // unmap PP01 position 01: the trace must stop at the front, not assume a feedthrough
  G.patch.updateConnector(f, ids.pp1, '01', { mode: 'front-only' });
  const t = G.trace.trace(f, ids.P(ids.serverA, 'OUT 1'));
  assert.equal(t.paths[0].reason, 'destination');
  assert.match(t.paths[0].endName, /Rear 01/);
  // build a loop: PP02 front 03 <-> PP01 front 03 and rear 03s cabled together
  const g = blankShow('loop');
  const d = G.demo.buildDemo(g, { full: false });
  const x = (k, side, p) => g.patchPanels[p].connectors.find((c) => c.key === k)[side];
  assert.ok(!G.wiring.connect(g, { from: x('03', 'front', d.pp1), to: x('03', 'front', d.pp2), spec: 'coax', lengthM: 1 }).error);
  assert.ok(!G.wiring.connect(g, { from: x('03', 'rear', d.pp1), to: x('03', 'rear', d.pp2), spec: 'coax', lengthM: 1 }).error);
  const l = G.trace.trace(g, x('03', 'front', d.pp1));
  assert.ok(l.loops >= 1);
});

test('E10 patch panel: crossed mapping and breakout are honoured by the trace', () => {
  const { f, ids } = demo();
  const r = G.patch.swapRear(f, ids.pp1, '01', '02');
  assert.ok(r.ok);
  const t = G.trace.trace(f, ids.P(ids.serverA, 'OUT 1'));
  // Server A OUT 1 now lands on PP01 rear 01, which is fed from Front 02 -> C-102 -> backup path
  assert.ok(t.paths.some((p) => p.segments.some((s) => s.type === 'cable' && s.cable.cable_tag === 'C-102')));
  const ins = G.patch.inspect(f, ids.pp1, '02', G.trace.trace);
  assert.equal(ins.id, 'R01-PP01-02');
  assert.ok(ins.cableIds.includes('C-102'));
});

test('E11 connections: occupied port, in-to-in and duplicate ID are refused; mismatches warned', () => {
  const { f, ids } = demo();
  const r1 = G.wiring.connect(f, { from: ids.P(ids.serverA, 'OUT 1'), to: ids.P(ids.switcher, 'Input 09') });
  assert.match(r1.error, /already used by R01-I-001/);
  const r2 = G.wiring.connect(f, { from: ids.P(ids.switcher, 'Input 09'), to: ids.P(ids.switcher, 'Input 10') });
  assert.match(r2.error, /Both ends are inputs/);
  const r3 = G.wiring.connect(f, { from: ids.P(ids.serverA, 'OUT 2'), to: ids.P(ids.switcher, 'Input 09'), code: 'C-101' });
  assert.match(r3.error, /already used/);
  const r4 = G.wiring.connect(f, { from: ids.P(ids.serverA, 'OUT 3'), to: ids.P(ids.net1, 'Port 05') });
  assert.ok(!r4.error);
  assert.ok(r4.warns.some((w) => /Connectors differ/.test(w)));
});

test('E12 delete: dependents listed and confirmation required', () => {
  const { f, ids } = demo();
  G.wiring.setWorkflow(f, ids.x1, 'PATCHED', { by: 'tech' });
  const r = G.wiring.removeConnection(f, ids.x1);
  assert.ok(r.needsConfirm);
  assert.ok(r.impact.lines.some((l) => /PATCHED/.test(l)));
  assert.ok(f.cables[ids.x1], 'not removed without confirmation');
  assert.ok(G.wiring.removeConnection(f, ids.x1, { confirm: true }).ok);
  assert.equal(f.cables[ids.x1], undefined);
});

test('E13 workflow and verification: history, legacy status mapping, change after verification', () => {
  const { f, ids } = demo();
  for (const s of ['ASSIGNED', 'PACKED', 'PULLED', 'PATCHED', 'TESTED']) G.wiring.setWorkflow(f, ids.x1, s, { by: 'Alex' });
  assert.equal(f.cables[ids.x1].deployment_status, 'TESTED');
  G.wiring.verify(f, { kind: 'cable', id: ids.x1 }, 'pass', { by: 'Sam' });
  assert.equal(G.wiring.workflowState(f.cables[ids.x1]), 'VERIFIED');
  assert.equal(f.cables[ids.x1].deployment_status, 'TESTED', 'bundle keeps a value it knows');
  assert.equal(f.cables[ids.x1].workflow.history.length, 6);
  assert.equal(f.cables[ids.x1].workflow.history.at(-1).by, 'Sam');
  G.wiring.updateConnection(f, ids.x1, { lengthM: 25 });
  assert.equal(f.cables[ids.x1].verification.status, 'changed');
  assert.ok(G.validate.validate(f).some((x) => x.rule === 'changed'));
});

test('E14 validation: severities, links and fixes; no invented specs', () => {
  const { f, ids } = demo();
  f.cables[ids.x2].length_feet = null;
  const F = G.validate.validate(f);
  const len = F.find((x) => x.rule === 'length' && x.links.cable === ids.x2);
  assert.equal(len.severity, 'blocking');
  assert.ok(len.fix && len.detail);
  assert.ok(F.some((x) => x.rule === 'est' && x.severity === 'unverified'), 'generic demo specs flagged as estimates');
  assert.ok(F.every((x) => G.validate.SEVERITIES.includes(x.severity)));
});

test('E15 readiness: planning 100% does not mean technical readiness', () => {
  const { f } = demo();
  const cats = G.ready.categories(f, { planReadiness: { done: 7, total: 7 } });
  const by = Object.fromEntries(cats.map((c) => [c.id, c]));
  assert.equal(by.planning.pct, 100);
  assert.ok(by.tech.pct === 0);
  assert.ok(by.shop.pct === 0);
  assert.ok(by.crew.pct < 100);
  assert.ok(by.external.blockers.length > 0, 'external cables without a case or loom are listed');
  const blank = G.ready.categories(blankShow(), { planReadiness: { done: 0, total: 0 } });
  assert.ok(blank.every((c) => c.na || c.id === 'crew'), 'nothing to measure = n/a, not 100%');
});

test('E16 revisions: issue freezes, compare finds edits, issued snapshot never changes', () => {
  const { f, ids } = demo();
  const r1 = G.revisions.issue(f, { label: 'Shop issue', by: 'Dave' });
  const frozen = JSON.stringify(r1.snapshot);
  G.wiring.updateConnection(f, ids.x1, { lengthM: 25 });
  G.wiring.removeConnection(f, ids.x11, { confirm: true });
  const d = G.revisions.compare(f, 1);
  assert.equal(d.cables.changed.length, 1);
  assert.deepEqual(d.cables.changed[0].fields, ['ft']);
  assert.equal(d.cables.removed.length, 1);
  assert.equal(JSON.stringify(f.engineering.revisions[0].snapshot), frozen);
  assert.equal(f.cables[ids.x1].rev, 2, 'edited after rev 1 is marked rev 2');
  const r2 = G.revisions.issue(f);
  assert.equal(r2.no, 2);
  assert.equal(f.engineering.revisions.length, 2);
  assert.ok(G.validate.validate(f).every((x) => x.rule !== 'outdated'));
});

test('E17 rack template: duplicate keeps internal wiring with new ids', () => {
  const { f, ids } = demo();
  const tpl = G.racks.rackToTemplate(f, ids.racks.r1, 'Playback rack');
  const before = Object.keys(f.cables).length;
  const r = G.racks.applyRackTemplate(f, tpl, { name: 'PLAYBACK 2' });
  assert.equal(r.code, 'R04');
  const added = Object.values(f.cables).filter((c) => c.origin === `rack-template:${tpl.id}`);
  assert.equal(added.length, 4);
  assert.equal(Object.keys(f.cables).length, before + 4);
  assert.ok(added.every((c) => c.cable_tag.startsWith('R04-I-')));
  assert.ok(added.every((c) => G.model.cableKind(f, c).kind === 'internal' && G.model.cableKind(f, c).rackId === r.id));
  const newServer = Object.values(f.devices).find((d) => d.rack?.rackId === r.id && /Server A/.test(d.label));
  const t = G.trace.trace(f, Object.values(f.ports).find((p) => p.deviceId === newServer.id && p.label === 'OUT 1').id);
  assert.match(t.paths[0].endName, /PP01 · Front 01|R04-PP01 · Front 01/);
});

test('E18 rack placement: overlap refused, full-depth blocks the rear', () => {
  const { f, ids } = demo();
  const r = G.racks.addDevice(f, { profileId: 'demo-server', rackId: ids.racks.r1, ru: 10 });
  assert.match(r.error, /taken by Server A/);
  const ok = G.racks.addDevice(f, { profileId: 'demo-server', rackId: ids.racks.r1, ru: 3 });
  assert.ok(ok.id);
});

test('E19 legacy Goosemas: classification, validation and readiness run without errors', () => {
  const f = GLProd.hooks.iv(legacy());
  const rep = f.engineering.migration.report;
  assert.equal(rep.internal + rep.external, 103);
  const F = G.validate.validate(f);
  assert.ok(Array.isArray(F));
  const cats = G.ready.categories(f, { findings: F });
  assert.equal(cats.length, 11);
  // the old header said 100%; the new categories do not
  assert.ok(cats.find((c) => c.id === 'tech').pct < 100);
});
