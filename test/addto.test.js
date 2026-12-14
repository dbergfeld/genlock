// Phase 2: "+ Add to show" engine. Library adds, packages, copy from another show, import.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const A = G.addto;
const legacy = () => JSON.parse(readFileSync(new URL('./fixtures/legacy-goosemas.json', import.meta.url)));
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: false }); return { f, ids }; };
// A small library in the app's own definition shape (ru 0 = not rack-mounted)
const LIB = [
  { id: 'tpl-ccu', cat: 'Cameras', kind: 'ccu', name: 'Test CCU', model: 'CCU-1', ru: 2, w: 90, lb: 12, est: false, ports: { ins: ['Camera in · LEMO 3K.93C', 'Ref in · BNC'], outs: ['SDI 1 · BNC', 'SDI 2 · BNC'], net: [] } },
  { id: 'tpl-cam', cat: 'Cameras', kind: 'camera', name: 'Test Camera', model: 'CAM-1', ru: 0, w: 45, lb: 8, est: false, ports: { ins: [], outs: ['SMPTE · LEMO 3K.93C'], net: [] } },
  { id: 'tpl-sw', cat: 'Network', kind: 'netsw', name: 'Test Switch', model: 'SW-24', ru: 1, est: true, ports: { ins: [], outs: [], net: ['Port 1 · RJ45', 'Port 2 · RJ45'] } },
];
const snap = (f) => JSON.stringify({ d: f.devices, p: f.ports, c: f.cables, r: f.racks });

test('A01 library: search by words and category; spec summary names unknowns', () => {
  const f = blankShow('X');
  const E = A.libraryEntries(f, LIB);
  assert.equal(A.searchLibrary(E, { q: 'test ccu' }).length, 1);
  assert.equal(A.searchLibrary(E, { cat: 'Cameras' }).length, 2);
  assert.equal(A.searchLibrary(E, { rackOnly: true }).length, 2);
  const s = A.specSummary(LIB[2]);
  assert.deepEqual(s.unknown, ['power', 'weight']);
  assert.equal(s.est, true);
});

test('A02 library: qty into a rack fills free space, ports from the definition, overflow goes unracked with a note', () => {
  const { f, ids } = demo();
  const r = A.addFromLibrary(f, { profile: { ...LIB[0], source: 'library' }, qty: 3, rackId: ids.racks.r3 });
  assert.equal(r.added.length, 3);
  const devs = r.added.map((id) => f.devices[id]);
  assert.deepEqual(devs.map((d) => d.label), ['Test CCU', 'Test CCU 2', 'Test CCU 3']);
  assert.equal(G.model.portsOf(f, devs[0].id).length, 4);
  assert.equal(f.gearProfiles['tpl-ccu'].source, undefined, 'library bookkeeping is not stored on the definition');
  const racked = devs.filter((d) => d.rack);
  assert.ok(racked.length >= 1);
  assert.equal(racked.length + r.notes.length, 3);
  for (const n of r.notes) assert.match(n, /Added without a rack/);
  assert.equal(G.validate.validate(f).filter((x) => x.rule === 'overlap').length, 0);
});

test('A03 library: not-rack-mounted gear is refused in a rack, added loose', () => {
  const { f, ids } = demo();
  const r = A.addFromLibrary(f, { profile: LIB[1], rackId: ids.racks.r1 });
  assert.equal(r.added.length, 1);
  assert.equal(f.devices[r.added[0]].rack, undefined);
  assert.match(r.notes[0], /not rack-mounted/);
});

test('A04 package: capture two racks + a loose device; apply gives new ids, renumbered IDs, cross-rack cable kept', () => {
  const { f, ids } = demo();
  const cam = Object.values(f.devices).find((d) => !d.rack);
  const pkg = A.capturePackage(f, { name: 'PB + PPU', rackIds: [ids.racks.r1, ids.racks.r2], deviceIds: cam ? [cam.id] : [] });
  assert.equal(pkg.racks.length, 2);
  assert.ok(pkg.cables.some((c) => c.cable_tag === 'C-101'), 'C-101 joins R01 and R02, so it travels with the package');
  const json = JSON.parse(JSON.stringify(pkg));
  const t = blankShow('TARGET');
  const before = snap(f);
  const out = A.applyPackage(t, json);
  assert.deepEqual(out.racks, ['R01', 'R02']);
  assert.equal(snap(f), before, 'source untouched');
  const srcIds = new Set([...Object.keys(f.devices), ...Object.keys(f.ports), ...Object.keys(f.cables)]);
  for (const id of [...Object.keys(t.devices), ...Object.keys(t.ports), ...Object.keys(t.cables)]) assert.ok(!srcIds.has(id), 'no id reused');
  const tags = Object.values(t.cables).map((c) => c.cable_tag).sort();
  assert.ok(tags.includes('R01-I-001') && tags.includes('R02-I-001') && tags.includes('C-101'));
  for (const c of Object.values(t.cables)) {
    assert.ok(t.ports[c.source_port_id] && t.ports[c.destination_port_id], 'both ends exist');
    assert.equal(c.deployment_status, 'PLANNED');
    assert.equal(c.verification, undefined, 'verification does not travel');
  }
  // the trace still works through the copied panels
  const c101 = Object.values(t.cables).find((c) => c.cable_tag === 'C-101');
  const tr = G.trace.trace(t, { cableId: c101.id });
  assert.ok(G.trace.pathText(t, tr.paths[0]).includes('R02 / PP01 / Rear 01'));
  // applying the same package again gives R03/R04, never overwriting
  const again = A.applyPackage(t, json);
  assert.deepEqual(again.racks, ['R03', 'R04']);
  assert.equal(new Set(Object.values(t.cables).map((c) => c.cable_tag)).size, Object.keys(t.cables).length, 'cable IDs unique');
});

test('A05 package: an existing definition with the same id is kept, and reported', () => {
  const { f, ids } = demo();
  const pkg = A.capturePackage(f, { rackIds: [ids.racks.r1] });
  const t = blankShow('T');
  const pid = pkg.racks[0].devices[0].profileId;
  t.gearProfiles[pid] = { id: pid, name: 'Target version', ports: { ins: [], outs: [], net: [] } };
  const out = A.applyPackage(t, pkg);
  assert.equal(t.gearProfiles[pid].name, 'Target version');
  assert.ok(out.keptProfiles.includes('Target version'));
});

test('A06 package: old rack templates apply as one-rack packages', () => {
  const { f, ids } = demo();
  const tpl = G.racks.rackToTemplate(f, ids.racks.r2, 'PPU');
  const t = blankShow('T');
  const out = A.applyPackage(t, tpl);
  assert.deepEqual(out.racks, ['R01']);
  assert.ok(Object.values(t.cables).every((c) => /^R01-I-/.test(c.cable_tag)));
});

test('A07 copy from another show: selected rack only; nothing linked back; refuses the same show', () => {
  const { f: src, ids } = demo();
  const t = legacy();
  const nBefore = Object.keys(t.devices).length;
  const cand = A.copyCandidates(src);
  assert.equal(cand.racks.length, 3);
  const out = A.copyFromShow(t, src, { rackIds: [ids.racks.r3] });
  assert.equal(out.racks.length, 1);
  assert.ok(Object.keys(t.devices).length > nBefore);
  const newDev = t.devices[out.devices[0]];
  assert.equal(newDev.origin, 'copy:DEMO');
  assert.equal(t.racks[newDev.rack.rackId].name.replace(/^R\d+ · /, ''), 'LED PROCESSING');
  assert.ok(!src.devices[out.devices[0]], 'new ids');
  assert.equal(A.copyFromShow(src, src, {}).error, 'Pick a different show to copy from.');
});

test('A08 import CSV: preview changes nothing; match by model, name; unknown becomes an unverified placeholder', () => {
  const { f } = demo();
  const csv = 'Name,Model,Qty,Rack,RU,Label\r\n"CCU, spare",CCU-1,2,R03,,\r\nTest Switch,,1,R99,,\r\nMystery box,MB-9,1,,,\r\n,,,,,\r\nTest Camera,,abc,R01,4,Server A\r\n';
  const before = snap(f);
  const pv = A.previewImport(f, csv, LIB);
  assert.equal(snap(f), before, 'preview is read-only');
  assert.equal(pv.format, 'rows');
  const [a, b, c, d] = pv.rows;
  assert.equal(a.matchId, 'tpl-ccu'); assert.equal(a.by, 'model'); assert.equal(a.qty, 2); assert.ok(a.rackId);
  assert.equal(b.matchId, 'tpl-sw'); assert.equal(b.by, 'name'); assert.ok(b.issues.some((i) => /R99/.test(i.text)));
  assert.equal(c.matchId, null); assert.ok(c.issues.some((i) => /placeholder/.test(i.text)));
  assert.equal(d.qty, 1); assert.ok(d.issues.some((i) => /not rack-mounted/.test(i.text))); assert.ok(d.issues.some((i) => /already used/.test(i.text)));
  const out = A.applyImport(f, pv, LIB);
  assert.equal(out.devices.length, 5);
  assert.equal(out.placeholders, 1);
  const mb = Object.values(f.devices).find((x) => x.label === 'Mystery box');
  const prof = f.gearProfiles[mb.profileId];
  assert.equal(prof.est, true);
  assert.equal(prof.w, undefined); assert.equal(prof.lb, undefined); assert.equal(prof.ru, null);
  assert.equal(G.model.portsOf(f, mb.id).length, 0, 'no invented ports');
  assert.ok(f.devices[Object.keys(f.devices).find((id) => f.devices[id].label === 'Server A 2')], 'existing label not overwritten');
  assert.equal(Object.values(f.devices).find((x) => x.label === 'Server A').profileId, 'demo-server');
});

test('A09 import JSON: package and show file are previewed then applied as new equipment; bad input explained', () => {
  const { f, ids } = demo();
  const pkg = A.capturePackage(f, { name: 'LED', rackIds: [ids.racks.r3] });
  const t = blankShow('T');
  const p1 = A.previewImport(t, JSON.stringify(pkg), LIB);
  assert.equal(p1.format, 'package');
  assert.deepEqual(A.applyImport(t, p1, LIB).racks, ['R01']);
  const p2 = A.previewImport(t, JSON.stringify(f), LIB);
  assert.equal(p2.format, 'package');
  assert.match(p2.summary, /not opened or replaced/);
  assert.equal(t.show.name, 'T');
  assert.match(A.previewImport(t, '{bad', LIB).error, /Not valid JSON/);
  assert.match(A.previewImport(t, 'foo,bar\n1,2', LIB).error, /No recognised columns/);
  assert.match(A.previewImport(t, '', LIB).error, /empty/);
});

test('A10 venue helpers: keys follow the app (rack:, cam:), zone points come from the venue', () => {
  const { f, ids } = demo();
  const racked = Object.values(f.devices).find((d) => d.rack);
  assert.equal(A.venueKeyFor(f, { deviceId: racked.id }), `rack:${racked.rack.rackId}`);
  assert.equal(A.venueKeyFor(f, { rackId: ids.racks.r1 }), `rack:${ids.racks.r1}`);
  f.venue.zones = { foh: { x: 0, y: 100 } };
  assert.deepEqual(A.zonePoint(f, 'foh'), { x: 0, y: 100 });
  assert.equal(A.zonePoint(f, 'nope'), null);
});
