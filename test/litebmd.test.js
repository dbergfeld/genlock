// Lite-BMD rack packages: what ships in imports/ must import cleanly and match the tech sheet (UHD router: 40x40, confirmed by the owner).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';
import { BUILDS, OUT, bayName, build, group, schedule } from '../tools/lite-bmd/build.mjs';

const A = GLProd.eng.addto;
const text = (b) => readFileSync(join(OUT, `${b.name}.json`), 'utf8');
const SHEET = { UHD: { ins: 12, outs: 12, io: /^BNC 32/, lab: 'RTR ', panelWays: 32 + 8, chains: 8, router: 40, decks: 2, hubAt: 19, racks: 1 }, HD: { ins: 12, outs: 16, io: /^Video I\/O/, lab: '', panelWays: 48 + 32 + 8, chains: 4, router: 40, decks: 3, hubAt: 20, racks: 1 } };

for (const b of BUILDS) {
  const load = (times = 1) => {
    const f = blankShow('X');
    const pv = A.previewImport(f, text(b), []);
    assert.equal(pv.format, 'package');
    for (let i = 0; i < times; i++) { const r = A.applyImport(f, pv); assert.ok(!r.error); assert.deepEqual(r.notes, []); }
    return f;
  };
  const portsOf = (f, re) => Object.values(f.devices).filter((d) => re.test(d.label)).map((d) => Object.values(f.ports).filter((p) => p.deviceId === d.id));

  test(`${b.name}: the shipped file is what the builder makes`, () => assert.deepEqual(JSON.parse(text(b)), build(b)));

  test(`${b.name}: imports with the tech sheet's counts`, () => {
    const f = load();
    const want = SHEET[b.id];
    const io = Object.values(f.patchPanels).find((p) => want.io.test(p.name));
    assert.equal(io.connectors.filter((c) => new RegExp(`^${want.lab}IN \\d+$`).test(c.label)).length, want.ins);
    assert.equal(io.connectors.filter((c) => new RegExp(`^${want.lab}OUT \\d+$`).test(c.label)).length, want.outs);
    assert.deepEqual(io.ports.slice(0, 2).map((p) => [p.key, p.label]), [['A1', `${want.lab}IN 1`], ['A2', `${want.lab}IN 2`]]); // Racks › Patch panels reads these
    assert.ok(io.connectors.every((c) => f.ports[c.front] && f.ports[c.rear]));
    assert.equal(portsOf(f, /^CCU \d/).length, want.chains);
    assert.equal(portsOf(f, /^HyperDeck/).length, want.decks);
    const hub = Object.values(f.devices).find((d) => /^Videohub/.test(d.label));
    assert.deepEqual([hub.rack.ru, hub.rack.side], [want.hubAt, 'front']);
    const [r] = portsOf(f, /^Videohub/);
    assert.equal(r.filter((p) => /^In \d+$/.test(p.label)).length, want.router);
    assert.equal(r.filter((p) => /^Out \d+$/.test(p.label)).length, want.router);
  });

  test(`${b.name}: every port belongs to a device; powered devices have a power port; all five groups present`, () => {
    const f = load();
    assert.ok(Object.values(f.ports).every((p) => f.devices[p.deviceId]));
    for (const d of Object.values(f.devices)) {
      if (d.eng?.panelId || /tally|ROP tray|button/.test(d.label)) continue; // passive, PoE or undocumented
      assert.ok(Object.values(f.ports).some((p) => p.deviceId === d.id && p.signal === 'POWER'), d.label);
    }
    const groups = new Set(Object.values(f.ports).filter((p) => p.signal !== 'UNASSIGNED').map(group));
    for (const g of ['Power', 'Signal inputs', 'Signal outputs', 'Network', 'Reference']) assert.ok(groups.has(g), g);
    const pkg = build(b);
    const nonPanel = [...pkg.racks.flatMap((t) => t.ports), ...pkg.ports].filter((p) => !p.side).length;
    assert.equal(schedule(pkg).length, nonPanel + SHEET[b.id].panelWays);
  });

  test(`${b.name}: no critical or blocking findings, also when two units are added`, () => {
    const f = load(2);
    assert.equal(Object.keys(f.racks).length, 2 * SHEET[b.id].racks);
    assert.equal(Object.keys(f.cables).length, 0);
    assert.deepEqual(GLProd.eng.validate.validate(f).filter((x) => ['critical', 'blocking', 'warning'].includes(x.severity)).filter((x) => !(b.wide && x.rule === 'overlap')) // this repo's older app has no bays; the next test checks each bay
      .map((x) => x.title), []);
  });
}

test('LITE-BMD-UHD: one double-wide rack; nothing overlaps within a bay', () => {
  const pkg = build(BUILDS[0]);
  assert.equal(pkg.racks.length, 1);
  const [t] = pkg.racks;
  assert.equal(t.rack.bays, 2);
  assert.ok(t.panels.every((p) => t.devices.some((d) => d.id === p.deviceId && d.rack.bay === p.bay)));
  const seen = new Map();
  for (const d of t.devices) for (let u = d.rack.ru; u < d.rack.ru + t.profiles[d.profileId].ru; u++) {
    assert.ok(u >= 1 && u <= 28);
    const k = `${d.rack.side} ${d.rack.bay} ${u}`;
    assert.ok(!seen.has(k), `${k}: ${seen.get(k)} and ${d.label}`);
    seen.set(k, d.label);
  }
  // the rear gear is behind the router and switcher, which the app stores as the right of the rear view
  assert.ok(t.devices.filter((d) => d.rack.side === 'rear').every((d) => d.rack.bay === 1 && bayName(d.rack) === 'left bay '));
});

test('LITE-BMD-UHD: the 2 RU Constellation 8K and both decks are racked; only the system computer is not', () => {
  const pkg = build(BUILDS[0]);
  const left = pkg.racks[0];
  const sw = left.devices.find((d) => /Constellation 8K/.test(d.label));
  assert.equal(left.profiles[sw.profileId].ru, 2);
  assert.equal(sw.rack.ru, 10);
  assert.deepEqual(pkg.devices.map((d) => d.label), ['System computer']);
});

test('LITE-BMD-UHD: owner-confirmed details', () => {
  const [left] = build(BUILDS[0]).racks;
  const right = { devices: left.devices.filter((d) => bayName(d.rack) === 'right bay ') };
  const bnc = left.panels.find((p) => /^BNC 32/.test(p.name));
  const count = (re, dir, signal) => bnc.connectors.filter((c) => re.test(c.label) && c.direction === dir && c.signal === signal).length;
  assert.deepEqual([count(/^RTR IN/, 'in', 'SDI'), count(/^RTR OUT/, 'out', 'SDI'), count(/^REF OUT/, 'out', 'REF'), count(/^SW IN/, 'in', 'SDI'), count(/^SW OUT/, 'out', 'SDI')], [12, 12, 4, 2, 2]);
  assert.equal(bnc.connectors.length, 32);
  assert.deepEqual(left.panels.map((p) => p.connectors.length), [32, 8]); // no 48-way panel
  assert.deepEqual(right.devices.filter((d) => /^CCU/.test(d.label)).map((d) => [d.label.slice(0, 5), d.rack.ru, d.rack.side]), [['CCU 5', 13, 'front'], ['CCU 6', 10, 'front'], ['CCU 7', 8, 'front'], ['CCU 8', 6, 'front']]);
  const name = (re) => left.profiles[left.devices.find((d) => re.test(d.label)).profileId].name;
  assert.match(name(/^Videohub/), /12G/);
  assert.match(name(/^Network switch/), /PoE/);
});

test('LITE-BMD-UHD: the 8-way panel is 2 network, 2 audio in, 2 audio out, 2 comms', () => {
  const pkg = build(BUILDS[0]);
  const d8 = pkg.racks[0].panels.find((p) => /^D-series 8/.test(p.name));
  assert.deepEqual(d8.connectors.map((c) => [c.label, c.direction, c.signal, c.connector]), [
    ['NET 1', 'bidi', 'NETWORK', 'etherCON'], ['NET 2', 'bidi', 'NETWORK', 'etherCON'],
    ['AUDIO IN 1', 'in', 'AUDIO', 'XLR 3'], ['AUDIO IN 2', 'in', 'AUDIO', 'XLR 3'],
    ['AUDIO OUT 1', 'out', 'AUDIO', 'XLR 3'], ['AUDIO OUT 2', 'out', 'AUDIO', 'XLR 3'],
    ['COMMS 1', 'bidi', 'INTERCOM', 'XLR 3'], ['COMMS 2', 'bidi', 'INTERCOM', 'XLR 3'],
  ]);
  assert.equal(schedule(pkg).filter((r) => r[0] === 'Unassigned panel positions').length, 0);
});
