// Phase 3: rack power feeds and loads, network plan checks, no invented figures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const P = G.rackpower;
const PDU = { id: 'tpl-pdu', kind: 'pdu', name: 'Test PDU', ru: 1, ports: { ins: [], outs: [], net: [] } };
const DUAL = { id: 'tpl-dual', kind: 'server', name: 'Dual server', ru: 2, w: 600, rows: [['PSU', 'Dual']], ports: { ins: [], outs: [], net: ['NIC 1 · RJ45', 'NIC 2 · RJ45'] } };
const NOW = { id: 'tpl-now', kind: 'conv', name: 'No-watt box', ru: 1, rows: [['PSU', 'Single']], ports: { ins: [], outs: [], net: [] } };

function rig() {
  const f = blankShow('P');
  const r = G.racks.createRack(f, { name: 'PWR', ru: 12 });
  const add = (profile, label) => G.racks.addDevice(f, { profile, label, rackId: r.id }).id;
  return { f, r, pduA: add(PDU, 'PDU A'), pduB: add(PDU, 'PDU B'), srv: add(DUAL, 'Server'), box: add(NOW, 'Box') };
}
const rules = (f) => G.validate.validate(f).map((x) => x.rule);

test('R01 PSU count comes from the definition row, else unknown', () => {
  const { f, srv, box, pduA } = rig();
  assert.equal(P.psuCount(f, f.devices[srv]), 2);
  assert.equal(P.psuCount(f, f.devices[box]), 1);
  assert.equal(P.psuCount(f, f.devices[pduA]), null);
  assert.ok(P.isDistro(f, f.devices[pduA]));
});

test('R02 feeds: outlet clash refused, outlet count respected, self-feed refused, non-distro refused', () => {
  const { f, srv, box, pduA } = rig();
  assert.ok(P.setFeed(f, srv, 0, { from: pduA, outlet: 1 }).ok);
  assert.match(P.setFeed(f, box, 0, { from: pduA, outlet: 1 }).error, /already feeds Server/);
  P.setDistro(f, pduA, { outlets: 8 });
  assert.match(P.setFeed(f, box, 0, { from: pduA, outlet: 9 }).error, /8 outlets/);
  assert.match(P.setFeed(f, pduA, 0, { from: pduA }).error, /itself/);
  assert.match(P.setFeed(f, box, 0, { from: srv }).error, /PDU or UPS/);
  assert.match(P.setDistro(f, pduA, { ratingA: 'x' }).error, /positive number/);
});

test('R03 loads: full wattage per feed, unknown wattage counted not guessed, % only with rating and voltage', () => {
  const { f, srv, box, pduA, pduB } = rig();
  P.setFeed(f, srv, 0, { from: pduA, outlet: 1 });
  P.setFeed(f, srv, 1, { from: pduB, outlet: 1 });
  P.setFeed(f, box, 0, { from: pduA, outlet: 2 });
  let L = P.loads(f);
  const a = L.find((x) => x.from === pduA);
  assert.equal(a.watts, 600);
  assert.equal(a.unknown, 1);
  assert.equal(a.pct, null);
  assert.ok(rules(f).includes('power-rating'));
  assert.ok(rules(f).includes('power-w'), 'unknown draw is flagged unverified');
  P.setDistro(f, pduA, { ratingA: 15, volts: 120 });
  L = P.loads(f);
  assert.equal(L.find((x) => x.from === pduA).amps, 5);
  assert.equal(L.find((x) => x.from === pduA).pct, 33);
  assert.equal(L.find((x) => x.from === pduA).atLeast, true, 'unknown draw makes the % a minimum');
  P.setDistro(f, pduA, { ratingA: 5.5 });
  assert.ok(rules(f).includes('power-80'));
  P.setDistro(f, pduA, { ratingA: 4 });
  assert.ok(rules(f).includes('power-over'));
});

test('R04 findings: unfed gear and single-fed dual supply flagged only once planning starts; same-PDU A/B warned', () => {
  const { f, srv, box, pduA } = rig();
  assert.ok(!rules(f).some((r) => r.startsWith('power-')), 'untouched rack: no power noise');
  P.setFeed(f, srv, 0, { from: pduA, outlet: 1 });
  let R = rules(f);
  assert.ok(R.includes('power-feed'), 'Box has no feed');
  assert.ok(R.includes('power-b'), 'server B supply unfed');
  P.setFeed(f, srv, 1, { from: pduA, outlet: 2 });
  P.setFeed(f, box, 0, { circuit: 'L21-30 #3' });
  R = rules(f);
  assert.ok(R.includes('power-same'));
  assert.ok(!R.includes('power-feed') && !R.includes('power-b'));
  assert.ok(P.loads(f).some((x) => x.name === 'Circuit L21-30 #3'));
  // a designer patch panel in the same rack is passive: never asked for a feed
  const pp = G.patch.createPanel(f, { rackId: f.devices[srv].rack.rackId, ru: 1, at: 12, rows: 1, cols: 8, connector: 'BNC', name: 'PP' });
  assert.ok(P.isPassive(f, f.devices[f.patchPanels[pp.id].deviceId]));
  assert.ok(!G.validate.validate(f).some((x) => x.rule === 'power-feed' && x.links.device === f.patchPanels[pp.id].deviceId));
});

test('R05 network: IP and VLAN checked, duplicates critical, plan lists NICs with far ends', () => {
  const { f, srv } = rig();
  const nics = G.model.portsOf(f, srv);
  nics[0].net = { ip: '10.0.0.5', vlan: '20' };
  nics[1].net = { ip: '10.0.0.5', vlan: '5000' };
  let fs = G.validate.validate(f);
  assert.ok(fs.some((x) => x.rule === 'ip-dup' && x.severity === 'critical'));
  assert.ok(fs.some((x) => x.rule === 'vlan-bad'));
  nics[1].net = { ip: '10.0.0.256' };
  fs = G.validate.validate(f);
  assert.ok(fs.some((x) => x.rule === 'ip-bad'));
  assert.ok(!fs.some((x) => x.rule === 'ip-dup'));
  assert.ok(P.ipValid('192.168.1.10') && !P.ipValid('192.168.01.1') && !P.ipValid('1.2.3'));
  const plan = P.networkPlan(f);
  assert.equal(plan.length, 2);
  assert.equal(plan[0].rack, 'R01');
});
