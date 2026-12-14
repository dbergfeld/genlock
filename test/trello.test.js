// Trello shortcuts: workflow-card mapping, follow-up and recipe drafts, card links. Read-only on the show.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import GLProd from '../src/production/index.js';
import * as T from '../src/production/trello/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: true }); return { f, ids }; };
const BASE = 'https://example.test/genlock/';

function withWall(f) {
  f.gearProfiles['tile-V8T'] = { id: 'tile-V8T', name: 'ROE Vanish V8T', est: false, w: 480, lb: 36.4, rows: [['Pitch', '8.9 mm'], ['Pixels', '112 × 112']] };
  f.devices.xd1 = { id: 'xd1', label: 'XD 1', zone: 'upstage', mount: 'wall' };
  f.devices.proc = { id: 'proc', label: 'LED Proc A' };
  f.ports.xo1 = { id: 'xo1', deviceId: 'xd1', label: 'OUT 1' };
  f.ports.pa = { id: 'pa', deviceId: 'proc', label: 'OUT A' };
  f.ledWalls.w1 = { id: 'w1', name: 'UPSTAGE', tileProfileId: 'tile-V8T', cols: 17, rows: 8, output: { canvasW: 3840, canvasH: 2160, canvasX: 10, canvasY: 10 },
    data: { pxPerPort: 525000, xdCount: 1, fibre: { xd1: 'pa' }, strings: [{ xdPortId: 'xo1', tiles: [[0, 0]] }] },
    power: { tilesPerCircuit: 6, volts: 208, breakerAmps: 20, circuits: [[[0, 0]]], breakouts: [{ homerunTag: 'HR-1', distroPortId: null }] } };
  return f;
}

test('R01 routes and checks map to the board\'s workflow cards; mixed pages map to none', () => {
  assert.equal(T.disciplineForRoute('/led/wall?screen=x'), 'screens');
  assert.equal(T.disciplineForRoute('#/racks/builder'), 'ppu');
  assert.equal(T.disciplineForRoute('/signal/cables'), 'cables');
  assert.equal(T.disciplineForRoute('/signal/flow'), 'signal');
  assert.equal(T.disciplineForRoute('/venue'), 'venue');
  assert.equal(T.disciplineForRoute('/truck/manifest'), 'truck');
  assert.equal(T.disciplineForRoute('/binder'), 'release');
  assert.equal(T.disciplineForRoute('/production/looms'), 'cables');
  assert.equal(T.disciplineForRoute('/production/scope'), 'intake');
  assert.equal(T.disciplineForRoute('/production/validation'), null);
  assert.equal(T.disciplineForRoute('/'), null);
  assert.equal(T.disciplineForIssue({ section: 'cables', text: 'Wall A · Fibre needs 126 ft' }), 'cables');
  assert.equal(T.disciplineForIssue({ section: 'cables', text: 'No genlock reference on CCU 1' }), 'signal');
  assert.equal(T.disciplineForIssue({ section: 'racks', text: 'Rack RK-01 has no power' }), 'ppu');
  assert.equal(T.disciplineForIssue({ section: 'binder', text: 'Crew release blocked' }), 'release');
  assert.equal(T.disciplineForIssue({ section: 'screens', text: 'x' }), 'screens');
  for (const w of T.WORKFLOW) assert.ok(w.name && w.key);
  assert.equal(T.WORKFLOW.length, 9);
});

test('R02 workflow card target: a linked card opens directly; otherwise the board, naming the card', () => {
  assert.deepEqual(T.cardTarget('screens', {}), { url: T.BOARD_URL, exact: false, card: 'LED screens' });
  const t = T.cardTarget('screens', { screens: 'https://trello.com/c/AbCd1234/12-led-screens' });
  assert.equal(t.exact, true);
  assert.equal(t.url, 'https://trello.com/c/AbCd1234/12-led-screens');
  assert.equal(T.cardTarget(null, {}).url, T.BOARD_URL);
  assert.equal(T.cleanCardUrl('https://evil.test/c/AbCd1234'), null);
  assert.equal(T.cleanCardUrl('javascript:alert(1)'), null);
  assert.equal(T.cleanCardUrl('https://trello.com/b/c6OBa1V9/genlock-show-build'), null, 'a board link is not a card link');
  assert.equal(T.cleanCardUrl('https://trello.com/c/AbCd1234?x=1'), 'https://trello.com/c/AbCd1234');
});

test('R03 follow-up from a check: title, show, revision, discipline, severity, record id, GENLOCK link; nothing unrelated', () => {
  const f = withWall(blankShow('GOOSE'));
  const it = { id: 'computed-0', section: 'screens', sev: 'block', kind: 'handoff', text: 'UPSTAGE: data plan not confirmed', where: 'LED · UPSTAGE · Data', href: '/led/data?screen=w1', wallId: 'w1' };
  const d = T.draftFromIssue(f, it, { base: BASE + '#/old', why: 'The crew cuts cable to these lengths.' });
  assert.equal(d.discipline, 'screens');
  assert.equal(d.recordKey, 'screen:w1');
  assert.match(d.title, /^UPSTAGE · UPSTAGE: data plan not confirmed/);
  assert.equal(d.fields.show, 'GOOSE');
  assert.equal(d.fields.revision, 'No revision issued');
  assert.equal(d.fields.status, 'Blocks crew handoff');
  assert.match(d.fields.record, /screen UPSTAGE · w1/);
  assert.equal(d.fields.link, 'https://example.test/genlock/#/led/data?screen=w1');
  assert.match(d.fields.expected, /no longer raises this check\. The crew cuts/);
  const text = T.draftText(d);
  assert.match(text, /^UPSTAGE · /);
  assert.match(text, /DRAFT follow-up from GENLOCK/);
  assert.match(text, /\*\*GENLOCK link:\*\* https:\/\/example\.test\/genlock\/#\/led\/data\?screen=w1/);
  assert.doesNotMatch(text, /Test Arena|Denver|XD 1|HR-1/, 'no unrelated show data');
  // with an issued engineering revision
  G.revisions.issue(f, { label: 'Rev A' });
  assert.match(T.draftFromIssue(f, it, { base: BASE }).fields.revision, /^Rev A \(engineering, issued \d{4}-\d\d-\d\d\)$/);
});

test('R04 follow-up from a page names the page route and its card; unmapped pages say so', () => {
  const f = blankShow('S');
  const d = T.draftFromPage(f, { path: '/truck/manifest', title: 'Truck pack', base: BASE });
  assert.equal(d.discipline, 'truck');
  assert.equal(d.fields.discipline, 'Truck pack');
  assert.equal(d.fields.link, `${BASE}#/truck/manifest`);
  assert.match(T.draftFromPage(f, { path: '/', base: BASE }).fields.discipline, /Not mapped/);
});

test('R05 screen recipe: cabinet, grid, pixel canvas, processor/output, XD placement, power/data; unknowns marked', () => {
  const f = withWall(blankShow('S'));
  const before = JSON.stringify(f);
  const d = T.recipeDraft(f, { kind: 'screen', id: 'w1' }, { base: BASE, owner: 'LED lead', issues: [{ sev: 'block', wallId: 'w1', text: 'x' }] });
  assert.equal(JSON.stringify(f), before, 'the show file is not changed');
  const L = d.lines.join('\n');
  assert.match(L, /Cabinet model: ROE Vanish V8T/);
  assert.match(L, /Grid: 17 × 8 cabinets \(136\)/);
  assert.match(L, /Pixel canvas: 1904 × 896 px \(112 × 112 per cabinet\)/);
  assert.match(L, /Output canvas: 3840 × 2160 at 10,10/);
  assert.match(L, /Processor \/ output allocation: XD 1 ← LED Proc A OUT A/);
  assert.match(L, /XD placement: XD 1 \(wall mount, upstage\)/);
  assert.match(L, /data plan not confirmed/);
  assert.match(L, /HR-1 \(distro port not set\)/);
  assert.equal(d.fields.owner, 'LED lead');
  assert.match(d.fields.approval, /1 blocking, 0 warning checks open in GENLOCK\. Approval is not recorded in GENLOCK/);
  assert.match(T.draftText(d), /not an active GENLOCK configuration and is never applied to a show automatically/);
  // estimated spec and missing pixel count are labelled, not invented
  f.gearProfiles['tile-V8T'].est = true; f.gearProfiles['tile-V8T'].rows = [];
  const L2 = T.recipeDraft(f, { kind: 'screen', id: 'w1' }, {}).lines.join('\n');
  assert.match(L2, /spec marked estimated in GENLOCK/);
  assert.match(L2, /Pixel canvas: not recorded in GENLOCK/);
  assert.equal(T.recipeDraft(f, { kind: 'screen', id: 'w1' }, {}).fields.owner, 'not recorded in GENLOCK');
});

test('R06 rack, package and loom recipes read the demo show without changing it', () => {
  const { f } = demo();
  const before = JSON.stringify(f);
  const S = T.recipeSources(f);
  assert.ok(S.some((x) => x.kind === 'rack') && S.some((x) => x.kind === 'loom'));
  for (const src of S) {
    const d = T.recipeDraft(f, src, { base: BASE });
    assert.ok(d, `${src.kind} recipe`);
    assert.ok(d.lines.length > 0);
    assert.ok(d.fields.link.startsWith(BASE + '#/'));
  }
  const rack = T.recipeDraft(f, S.find((x) => x.kind === 'rack'), {}).lines.join('\n');
  assert.match(rack, /Rack: \S+ · \d+ RU/);
  assert.match(rack, /Signal references: \d+ cable/);
  const loom = T.recipeDraft(f, S.find((x) => x.kind === 'loom'), {}).lines.join('\n');
  assert.match(loom, /Legs: \d+/);
  assert.equal(JSON.stringify(f), before, 'the show file is not changed');
  assert.equal(T.recipeDraft(f, { kind: 'rack', id: 'nope' }, {}), null);
});

test('R07 a card link is recorded only as a valid Trello card link, per show and record', () => {
  let s = {};
  assert.equal(T.withLinkedCard(s, 'show-1', 'screen:w1', 'https://example.com/x'), null);
  s = T.withLinkedCard(s, 'show-1', 'screen:w1', 'https://trello.com/c/AbCd1234/5-upstage', 'UPSTAGE data');
  assert.equal(T.linkedCard(s, 'show-1', 'screen:w1').url, 'https://trello.com/c/AbCd1234/5-upstage');
  assert.equal(T.linkedCard(s, 'show-2', 'screen:w1'), null);
});

test('R08 no Trello API, token or secret in the client code', () => {
  for (const p of ['src/production/trello/index.js', 'src/production/ui/trello.js', 'production.js']) {
    const s = readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
    assert.doesNotMatch(s, /api\.trello\.com|trello\.com\/1\/|oauth_token|[?&]key=|[?&]token=/i, p);
  }
});
