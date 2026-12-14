// Phase 4: signal flow graph, show cabling helpers and assisted auto-patching.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: false }); return { f, ids }; };
const byLabel = (f, l) => Object.values(f.devices).find((d) => d.label === l).id;

test('F01 flow: patch panels pass through; one edge per run listing every cable and panel', () => {
  const { f } = demo();
  const fl = G.flow.buildFlow(f);
  const e = fl.edges.find((x) => x.from === byLabel(f, 'Server A') && x.to === byLabel(f, 'Switcher'));
  assert.ok(e, 'Server A → Switcher');
  assert.deepEqual(e.tags, ['R01-I-001', 'C-101', 'R02-I-001']);
  assert.deepEqual(e.via, ['R01-PP01', 'R02-PP01']);
  assert.ok(!fl.nodes.some((n) => n.panel), 'no panel boxes when collapsed');
  const raw = G.flow.buildFlow(f, { collapsePanels: false });
  assert.equal(raw.edges.length, Object.keys(f.cables).length, 'uncollapsed: one edge per cable');
  assert.ok(raw.nodes.some((n) => n.panel));
});

test('F02 flow: columns follow the signal (source left of destination) and the graph is the same records', () => {
  const { f } = demo();
  const fl = G.flow.buildFlow(f);
  const col = (l) => fl.nodes.find((n) => n.id === byLabel(f, l)).col;
  assert.ok(col('Server A') < col('Switcher'));
  assert.ok(col('Switcher') < col('LED Proc Main'));
  assert.ok(col('LED Proc Main') < col('MAIN LED'));
  // a new connection appears without any separate diagram edit
  const sw = G.model.portsOf(f, byLabel(f, 'Switcher')).find((p) => p.dir === 'out' && !G.model.cableIndex(f).has(p.id) && G.ports.portSignal(p) === 'SDI');
  const led = G.model.portsOf(f, byLabel(f, 'LED Proc Backup')).find((p) => p.dir === 'in' && !G.model.cableIndex(f).has(p.id) && G.ports.portSignal(p) === 'SDI');
  const r = G.wiring.connect(f, { from: sw.id, to: led.id, spec: '3G-SDI coax', lengthFt: 30 });
  assert.ok(!r.error, r.error);
  assert.equal(G.flow.buildFlow(f).edges.filter((x) => x.to === byLabel(f, 'LED Proc Backup') && x.from === byLabel(f, 'Switcher')).length, 2);
});

test('F03 flow: filters by signal and rack; a loop does not hang', () => {
  const { f, ids } = demo();
  const sdi = G.flow.buildFlow(f, { signal: 'SDI' });
  assert.ok(sdi.edges.length && sdi.edges.every((e) => e.signal === 'SDI'));
  const r3 = G.flow.buildFlow(f, { rackId: ids.racks.r3 });
  assert.ok(r3.edges.every((e) => [e.from, e.to].some((id) => f.devices[id].rack?.rackId === ids.racks.r3)));
  // loop: LED Proc Main back into Switcher
  const out = G.model.portsOf(f, byLabel(f, 'LED Proc Main')).find((p) => p.dir !== 'in' && !G.model.cableIndex(f).has(p.id));
  const inn = G.model.portsOf(f, byLabel(f, 'Switcher')).find((p) => p.dir === 'in' && !G.model.cableIndex(f).has(p.id));
  if (out && inn) G.wiring.connect(f, { from: out.id, to: inn.id, spec: 'x', lengthFt: 1 });
  const fl = G.flow.buildFlow(f);
  assert.ok(fl.nodes.length > 0);
});

test('F04 flow: an unmapped panel position shows an open run to the panel', () => {
  const { f } = demo();
  const pp = Object.values(f.patchPanels).find((p) => p.code === 'R02-PP01');
  const dev = f.devices[pp.deviceId];
  dev.links = dev.links.filter((l) => !l.note.endsWith(' 01')); // drop position 01 mapping
  const e = G.flow.buildFlow(f).edges.find((x) => x.tags.includes('C-101'));
  assert.equal(e.open, true);
  assert.equal(f.devices[e.to].label, 'R02-PP01');
});

test('F05 layout: saved positions win, reset restores auto layout, missing device refused', () => {
  const { f } = demo();
  const id = byLabel(f, 'Switcher');
  G.flow.setNodePos(f, id, 900.4, 33.6);
  const n = G.flow.buildFlow(f).nodes.find((x) => x.id === id);
  assert.deepEqual([n.x, n.y, n.moved], [900, 34, true]);
  G.flow.resetLayout(f);
  assert.equal(G.flow.buildFlow(f).nodes.find((x) => x.id === id).moved, false);
  assert.ok(G.flow.setNodePos(f, 'nope', 1, 1).error);
});

test('F06 auto-patch: proposes panel fronts first, writes nothing until committed, never double-books a port', () => {
  const { f, ids } = demo();
  const before = Object.keys(f.cables).length;
  const plan = G.autopatch.propose(f, { srcRack: ids.racks.r1, dstRack: ids.racks.r2, signal: 'SDI' });
  assert.ok(plan.pairs.length > 0);
  assert.equal(Object.keys(f.cables).length, before, 'propose is read-only');
  const p0 = f.ports[plan.pairs[0].from];
  assert.ok(f.devices[p0.deviceId].eng?.panelId, 'panel front first');
  const res = G.autopatch.commitPlan(f, plan, { spec: '3G-SDI coax', lengthM: 15 });
  assert.equal(res.made.length, plan.pairs.length);
  assert.ok(res.made.every((id) => /^C-\d{3}$/.test(f.cables[id].cable_tag)));
  const again = G.autopatch.commitPlan(f, plan, { spec: '3G-SDI coax', lengthM: 15 });
  assert.equal(again.made.length, 0, 'second commit refused: ports already used');
  assert.equal(G.validate.validate(f).filter((x) => x.rule === 'dup').length, 0);
  assert.equal(G.autopatch.propose(f, { srcRack: ids.racks.r1, dstRack: ids.racks.r1 }).pairs.length, 0);
});

test('F07 export file names: characters browsers reject are replaced, the extension kept', async () => {
  const { safeFileName } = await import('../src/production/ui/runtime.js');
  assert.equal(safeFileName('DEMO · Engineering sample signal flow.svg'), 'DEMO - Engineering sample signal flow.svg');
  assert.equal(safeFileName('Café/x:y.json'), 'Cafe-x-y.json');
  assert.equal(safeFileName(''), 'export');
});
