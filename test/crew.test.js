// Phase 7: crew patch tasks, workflow with who/when, test results, field reports, filters.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const C = G.crew;
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: false }); return { f, ids }; };

test('W01 workflow: needs a name, steps PLANNED to PATCHED with who and when, verify only by a test result', () => {
  const { f, ids } = demo();
  assert.match(C.advance(f, ids.x1, { by: '' }).error, /name/);
  for (const s of ['ASSIGNED', 'PACKED', 'PULLED', 'PATCHED']) assert.equal(C.advance(f, ids.x1, { by: 'Sam' }).state, s);
  const c = f.cables[ids.x1];
  assert.equal(c.workflow.history.length, 4);
  assert.ok(c.workflow.history.every((x) => x.by === 'Sam' && x.at));
  assert.equal(c.deployment_status, 'PATCHED', 'existing status field kept in step');
  assert.equal(C.advance(f, ids.x1, { by: 'Sam' }).state, 'TESTED');
  assert.match(C.advance(f, ids.x1, { by: 'Sam' }).error, /test result/);
  C.testResult(f, ids.x1, true, { by: 'Sam' });
  assert.equal(G.wiring.workflowState(c), 'VERIFIED');
  assert.equal(c.verification.status, 'verified');
  assert.equal(f.engineering.verifications.at(-1).by, 'Sam');
  assert.equal(C.advance(f, ids.x1, { by: 'Sam' }).state, 'STRUCK');
  assert.equal(C.advance(f, ids.x1, { by: 'Sam' }).state, 'RETURNED');
  assert.match(C.advance(f, ids.x1, { by: 'Sam' }).error, /already RETURNED/);
});

test('W02 test fail marks the cable faulty and files a report for engineering; testing before patching is refused', () => {
  const { f, ids } = demo();
  assert.match(C.testResult(f, ids.x2, true, { by: 'Ana' }).error, /Patch/);
  for (let i = 0; i < 4; i++) C.advance(f, ids.x2, { by: 'Ana' });
  C.testResult(f, ids.x2, false, { by: 'Ana', note: 'no signal' });
  const c = f.cables[ids.x2];
  assert.equal(c.deployment_status, 'FAULT');
  assert.equal(c.verification.status, 'failed');
  const r = f.engineering.fieldChanges.at(-1);
  assert.deepEqual([r.type, r.cableId, r.status, r.by], ['Failed test', ids.x2, 'open', 'Ana']);
  assert.ok(G.validate.validate(f).some((v) => v.links?.cable === ids.x2 || /field/i.test(v.rule)), 'shows up for engineering');
  assert.ok(C.report(f, ids.x3, 'Incorrect length', { by: 'Ana', note: 'too short' }).id);
  assert.match(C.report(f, ids.x3, 'Nonsense', { by: 'Ana' }).error, /what is wrong/);
});

test('W03 tasks: one per cable with ends, connectors, case, route; filters by crew, rack, signal, loom, case, status, location', () => {
  const { f, ids } = demo();
  const k = G.cases.createCase(f, { name: 'Upstage', useCaddy: true });
  const L = G.looms.createLoom(f, { cableIds: [ids.xdRuns[0]], caseId: k.id });
  C.assign(f, [ids.x1, ids.x2], 'Sam', { by: 'PM' });
  const all = C.tasks(f);
  assert.equal(all.length, Object.keys(f.cables).length);
  const t = all.find((x) => x.id === ids.x1);
  assert.equal(t.state, 'ASSIGNED');
  assert.equal(t.crew, 'Sam');
  assert.ok(t.from.loc.startsWith('R01 / PP01') && t.from.conn === 'BNC');
  const int = all.find((x) => x.id === ids.cA1);
  assert.match(int.caseText, /travels in rack R01/);
  assert.equal(C.tasks(f, { crew: 'Sam' }).length, 2);
  assert.ok(C.tasks(f, { rack: ids.racks.r3 }).every((x) => x.racks.includes(ids.racks.r3)));
  assert.equal(C.tasks(f, { loom: L.id }).length, 4);
  assert.equal(C.tasks(f, { case: k.id }).length, 4);
  assert.ok(C.tasks(f, { signal: 'SDI' }).every((x) => x.signal === 'SDI'));
  assert.equal(C.tasks(f, { status: 'ASSIGNED' }).length, 2);
  assert.ok(C.tasks(f, { location: 'foh' }).some((x) => x.id === ids.x9), 'camera at FOH');
  const o = C.filterOptions(f);
  assert.deepEqual(o.crew, ['Sam']);
  assert.ok(o.locations.includes('foh'));
});

test('W04 crew revision: published revision is frozen, cards flag what changed since it', () => {
  const { f, ids } = demo();
  const rev = G.revisions.issue(f, { kind: 'crew', by: 'PM' });
  const snap = JSON.stringify(rev.snapshot);
  assert.equal(C.crewRevision(f).no, rev.no);
  assert.equal(C.tasks(f).filter((t) => t.changed).length, 0);
  for (let i = 0; i < 4; i++) C.advance(f, ids.x1, { by: 'Sam' });
  assert.equal(C.tasks(f).filter((t) => t.changed).length, 0, 'workflow progress is not an engineering change');
  G.wiring.updateConnection(f, ids.x1, { lengthFt: 80 });
  assert.deepEqual(C.tasks(f).filter((t) => t.changed).map((t) => t.id), [ids.x1]);
  assert.equal(JSON.stringify(f.engineering.revisions.find((r) => r.no === rev.no).snapshot), snap, 'issued revision untouched');
  assert.equal(C.progress(f).by.PATCHED, 1);
});
