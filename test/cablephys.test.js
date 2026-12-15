// Cable physics and rack-face layout: catenary sag, floor contact, service coils, the drag
// rope, reach limits, tidy dressing, jack layout and faces, jack names and tape.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const P = G.cablephys;
const demo = () => {
  const f = blankShow('DEMO');
  G.demo.buildDemo(f, { full: false });
  return f;
};
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

test('CP01 catenary: exact length, fixed ends, deeper sag for longer cables', () => {
  const a = { x: 2, y: 3 };
  const b = { x: 10, y: 5 };
  let last = -Infinity;
  for (const L of [8.5, 10, 14, 30]) {
    const r = P.catenary(a, b, L);
    assert.ok(near(P.polyLength(r.pts), L, L * 0.002), `length ${P.polyLength(r.pts)} vs ${L}`);
    assert.deepEqual(r.pts[0], a);
    assert.deepEqual(r.pts.at(-1), b);
    assert.ok(r.lowest > last, 'longer cable must hang lower');
    assert.ok(r.lowest >= Math.max(a.y, b.y));
    last = r.lowest;
  }
});

test('CP02 catenary: a cable shorter than the gap is drawn taut and flagged short', () => {
  const r = P.catenary({ x: 0, y: 0 }, { x: 10, y: 0 }, 6);
  assert.equal(r.taut, true);
  assert.equal(r.short, true);
  const ok = P.catenary({ x: 0, y: 0 }, { x: 10, y: 0 }, 10);
  assert.equal(ok.short, false);
});

test('CP03 catenary: two jacks one above the other still give a rounded drop', () => {
  const r = P.catenary({ x: 5, y: 2 }, { x: 5, y: 10 }, 14);
  assert.ok(r.lowest > 10.5, 'drop below the lower jack');
  assert.ok(r.pts.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)));
});

test('CP04 hang: excess beyond the slack limit is coiled; the floor stops the sag', () => {
  const a = { x: 3, y: 2 };
  const b = { x: 6, y: 2 };
  const h = P.hang(a, b, 10 * 12, { floorY: 9 });
  assert.ok(h.coilIn > 0, 'a 10 ft cable over 3 in is mostly coiled');
  assert.ok(near(h.coilIn, 120 - 3 - P.MAX_SLACK_IN, 1e-6));
  assert.ok(h.pts.every((p) => p.y <= 9 + 1e-9), 'cable passes through the floor');
  assert.equal(h.onFloor, true);
  const u = P.hang(a, b, null);
  assert.equal(u.known, false);
  assert.ok(u.slack > 0 && u.coilIn === 0, 'unknown length gets a modest default slack');
});

test('CP05 rope: keeps close to its length and settles below the chord', () => {
  const a = { x: 0, y: 0 };
  const b = { x: 10, y: 0 };
  const rope = P.makeRope(a, b, 14, 18);
  for (let i = 0; i < 500; i++) P.stepRope(rope, a, b);
  const len = P.polyLength(rope.pts);
  assert.ok(len >= 14 * 0.99 && len <= 14 * 1.06, 'rope length ' + len);
  const low = Math.max(...rope.pts.map((p) => p.y));
  const cat = P.catenary(a, b, 14).lowest;
  assert.ok(low > 3 && Math.abs(low - cat) < 0.8, `rope low ${low}, catenary ${cat}`);
  const fl = P.makeRope(a, b, 30, 18);
  for (let i = 0; i < 300; i++) P.stepRope(fl, a, b, { floorY: 4 });
  assert.ok(fl.pts.every((p) => p.y <= 4 + 1e-9), 'rope fell through the floor');
});

test('CP06 reach: the dragged end stops at the cable length', () => {
  const r = P.reach({ x: 0, y: 0 }, { x: 30, y: 40 }, 10);
  assert.equal(r.limited, true);
  assert.ok(near(Math.hypot(r.x, r.y), 10));
  assert.equal(P.reach({ x: 0, y: 0 }, { x: 3, y: 4 }, 10).limited, false);
});

test('CP07 dress: tidy route goes to the nearer side channel and stacks lanes', () => {
  const opts = { aBottom: 3.5, bBottom: 7, left: -0.8, right: 19.8 };
  const r = P.dress({ x: 4, y: 2 }, { x: 5, y: 6 }, opts);
  assert.equal(r.side, 'left');
  assert.ok(r.pts.some((p) => near(p.x, -0.8)));
  const r2 = P.dress({ x: 14, y: 2 }, { x: 16, y: 6 }, { ...opts, lane: 2, pitch: 0.3 });
  assert.equal(r2.side, 'right');
  assert.ok(r2.pts.some((p) => near(p.x, 19.8 - 0.6)));
  const rc = P.roundCorners(r.pts, 0.3);
  assert.ok(rc.length > r.pts.length);
});

test('CP08 layout: every rear jack of the demo racks sits inside its unit without overlapping', () => {
  const f = demo();
  for (const rack of Object.values(f.racks)) {
    const face = P.rackFace(f, rack, 'rear', (d) => G.racks.span(f, d));
    const rearPorts = Object.values(f.ports).filter((p) => f.devices[p.deviceId]?.rack?.rackId === rack.id && P.jackSide(f, p) === 'rear');
    assert.equal(face.jacks.size, rearPorts.length, rack.name);
    const js = [...face.jacks.values()];
    for (const j of js) {
      assert.ok(j.ax - j.w / 2 >= P.RAIL_IN - 1e-6 && j.ax + j.w / 2 <= P.RACK_W_IN - P.RAIL_IN + 1e-6, `${j.port.label} outside the rails`);
      assert.ok(j.ay - j.h / 2 >= j.unit.y - 1e-6 && j.ay + j.h / 2 <= j.unit.y + j.unit.h + 1e-6, `${j.port.label} outside its unit`);
    }
    for (let i = 0; i < js.length; i++)
      for (let k = i + 1; k < js.length; k++) {
        const a = js[i];
        const b = js[k];
        const ov = Math.abs(a.ax - b.ax) < (a.w + b.w) / 2 - 1e-6 && Math.abs(a.ay - b.ay) < (a.h + b.h) / 2 - 1e-6;
        assert.ok(!ov, `${a.port.label} overlaps ${b.port.label} in ${rack.name}`);
      }
  }
});

test('CP09 faces: patch panel fronts face the mounted side, rears the other; overrides win', () => {
  const f = demo();
  const pp = Object.values(f.patchPanels).find((p) => p.deviceId);
  const x = pp.connectors.find((c) => c.front && c.rear);
  assert.equal(P.jackSide(f, f.ports[x.front]), 'front');
  assert.equal(P.jackSide(f, f.ports[typeof x.rear === 'string' ? x.rear : x.rear[0]]), 'rear');
  const srv = Object.values(f.ports).find((p) => f.devices[p.deviceId]?.label === 'Server A');
  assert.equal(P.jackSide(f, srv), 'rear');
  P.setJack(f, srv.id, { face: 'front' });
  assert.equal(P.jackSide(f, srv), 'front');
});

test('CP10 jack layout precedence: port position, then profile panel, then automatic', () => {
  const f = demo();
  const dev = Object.values(f.devices).find((d) => d.label === 'Server A');
  const ports = G.model.portsOf(f, dev.id);
  const prof = f.gearProfiles[dev.profileId];
  prof.panel = { [ports[1].label]: [9, 1] };
  P.setJack(f, ports[0].id, { px: 3.25, py: 0.8 });
  const js = P.deviceJacks(f, dev, 'rear', { units: 2 });
  const j0 = js.find((j) => j.port.id === ports[0].id);
  const j1 = js.find((j) => j.port.id === ports[1].id);
  assert.deepEqual([j0.x, j0.y, j0.fixed], [3.25, 0.8, true]);
  assert.deepEqual([j1.x, j1.y, j1.fixed], [9, 1, true]);
  P.setJack(f, ports[0].id, { px: null, py: null });
  assert.equal(f.ports[ports[0].id].px, undefined);
});

test('CP11 jack names and tape: unique names, tape on labels and the rack package', () => {
  const f = demo();
  const dev = Object.values(f.devices).find((d) => d.label === 'Server A');
  const [p0, p1] = G.model.portsOf(f, dev.id);
  assert.match(P.setJack(f, p0.id, { label: p1.label }).error, /already used/);
  assert.match(P.setJack(f, p0.id, { label: '  ' }).error, /needs a name/);
  P.setJack(f, p0.id, { label: 'KICK', tape: 'red' });
  assert.equal(f.ports[p0.id].label, 'KICK');
  assert.equal(f.ports[p0.id].tape, 'red');
  P.setJack(f, p0.id, { tape: 'nope' });
  assert.equal(f.ports[p0.id].tape, undefined, 'unknown tape removes it');
  const cabled = Object.values(f.cables).find((c) => f.devices[f.ports[c.source_port_id]?.deviceId]?.label === 'Server A');
  P.setJack(f, cabled.source_port_id, { tape: 'blue' });
  assert.match(G.docs.cableLabel(f, cabled, 'A').here, /BLUE TAPE/);
  const rows = G.docs.tapeRows(f, [dev]);
  assert.equal(rows.length, 2);
  assert.equal(rows[1][3], 'Blue');
});

test('CP12 suggestions: cable type from connectors, stock length from the run', () => {
  assert.equal(P.suggestSpec('BNC', 'BNC', 'SDI', 'OUT 1 Rear 01'), '3G-SDI coax');
  assert.equal(P.suggestSpec('BNC', 'BNC', 'SDI', '12G OUT'), '12G-SDI coax');
  assert.equal(P.suggestSpec('RJ45', 'etherCON', 'NETWORK'), 'Cat6');
  assert.equal(P.suggestSpec('IEC C14', 'IEC C13', 'POWER'), 'IEC C13 power');
  assert.equal(P.suggestLengthM(10), 0.5);
  assert.equal(P.suggestLengthM(40), 1.5);
  assert.ok(P.cableDiameter('Socapex 19-pin') > P.cableDiameter('3G-SDI coax'));
  assert.ok(P.cableDiameter('OM3 LC-LC') < P.cableDiameter('Cat6'));
});

test('CP13 a port with two cables gives a finding that links to the jack', () => {
  const f = demo();
  const c = Object.values(f.cables)[0];
  const id = 'dup-test';
  f.cables[id] = { ...c, id, cable_tag: 'X-DUP' };
  const dup = G.validate.validate(f).find((x) => x.rule === 'dup');
  assert.ok(dup, 'no dup finding');
  assert.ok(dup.links.port && f.ports[dup.links.port], 'dup finding should name the jack');
});
