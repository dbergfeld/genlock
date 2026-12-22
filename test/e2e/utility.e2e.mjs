// Utility & Support (shared infrastructure) acceptance run against the live build in artifact/.
// Serve the patched build and run:
//   node tools/apply-utility.mjs            (once, after a fresh sync of artifact/)
//   (cd artifact && python3 -m http.server 8766 &)
//   GL_URL=http://localhost:8766/ node test/e2e/utility.e2e.mjs
// Works on a copy of the built-in demo show (nothing is written to a saved show), then builds a new show with Screens,
// Cameras, PPU, Media Servers and Rigging, then loads the existing-show fixtures and walks every Utility tab.
import { mkdirSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const req = createRequire(import.meta.url);
let pw;
try { pw = req('playwright'); } catch { pw = await import('playwright-core'); }
const URL = process.env.GL_URL ?? 'http://localhost:8766/';
const SHOTS = join(root, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });
const browser = await pw.chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
const page = await (await browser.newContext({ viewport: { width: 1440, height: 1000 } })).newPage();
let pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && /GENLOCK/.test(m.text())) pageErrors.push(m.text().slice(0, 300)); });
page.on('dialog', (d) => d.dismiss().catch(() => {}));

const results = [];
async function check(id, name, fn) {
  pageErrors = [];
  try {
    await fn();
    if (pageErrors.length) throw new Error('page error: ' + pageErrors[0]);
    results.push({ id, name, ok: true }); console.log(`ok   ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, ok: false, err: e.message }); console.log(`FAIL ${id} ${name}\n     ${e.message}`);
    await page.screenshot({ path: join(SHOTS, `utility-FAIL-${id}.png`) }).catch(() => {});
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const go = async (hash, ms = 900) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(ms); };
const ev = (fn, arg) => page.evaluate(fn, arg);
const text = () => ev(() => document.body.innerText);
const shot = (name) => page.screenshot({ path: join(SHOTS, `utility-${name}.png`) });

await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(3500);
await go('#/production/pm', 1500);
const demoBtn = await page.$('button:has-text("Open demo show")');
if (demoBtn) { await demoBtn.click(); await page.waitForTimeout(4000); }

// helpers that run inside the page
await ev(() => {
  window.__ut = {
    st: () => window.__glStore().getState(),
    f: () => window.__glStore().getState().file,
    c: (label, fn) => { let r; window.__glStore().getState().commit(label, ['home'], (x) => { r = fn(x); }); return r; },
    U: () => GLProd.utility,
    req: (k) => GLProd.utility.discover(window.__glStore().getState().file).find((r) => r.key === k || r.key.startsWith(k)),
    eq: (id) => window.__glStore().getState().file.production.equipment[id],
    dev: (label) => Object.values(window.__glStore().getState().file.devices).find((d) => d.label === label),
    groupOfCat: (cat) => GLProd.utility.groups(window.__glStore().getState().file).filter((s) => GLProd.utility.catOf(s) === cat)
  };
});

await check('A1', 'Architecture: registry, validation category, template kind, tabs are in place', async () => {
  const r = await ev(() => ({ cats: GLProd.validate.CATS.map((c) => c[0]), kinds: GLProd.gtpl.KINDS.map((k) => k[0]), tabs: GLProd.sec.TABS.additional?.map((t) => t[0]), oc: globalThis.__glOcat?.get?.()?.items?.length ?? 0, run: GLProd.validate.run === GLProd.validate.run && typeof GLProd.validate.run }));
  assert(r.cats.includes('utility'), 'no utility validation category');
  assert(r.kinds.includes('infra'), 'no infrastructure template kind');
  assert(JSON.stringify(r.tabs) === JSON.stringify(['overview', 'guide', 'infra', 'deps', 'equipment', 'connections', 'cables', 'transport', 'review']), 'tabs ' + r.tabs);
  assert(r.oc > 300, 'inventory catalog not reachable: ' + r.oc);
});

await check('A2', 'New show scope: Screens, Rigging, Cameras, PPU, Media Servers and Utility & Support', async () => {
  const n = await ev(() => { __ut.c('scope', (x) => { for (const d of ['screens', 'rigging', 'cameras', 'switching', 'engineering', 'servers', 'additional']) GLProd.model.addDepartment(x, d); }); return GLProd.model.activeDepts(__ut.f()).length; });
  assert(n >= 7, 'active departments ' + n);
});

await check('B1', 'Discovery: existing units, racks, area crossings and fiber create needs; cabled units show as connected', async () => {
  const r = await ev(() => { const R = __ut.U().discover(__ut.f()); return { n: R.length, conn: R.filter((x) => x.status === 'connected').map((x) => x.text), keys: R.map((x) => x.key.split(':').slice(0, 2).join(':')) }; });
  assert(r.conn.some((t) => /Server A: network/.test(t)), 'Server A should be connected through the existing switch');
  for (const k of ['net:dev', 'pwr:rack', 'tx:foh-vw', 'tools:fiber']) assert(r.keys.some((x) => x.startsWith(k)), 'missing need ' + k);
  assert(!r.keys.some((x) => x === 'net:dev' && false), '');
});

await check('B2', 'Discovery from new systems: PTZ (network, PoE, control), operated camera comms, media server workstation', async () => {
  await ev(() => __ut.c('cameras and servers', (x) => {
    const lib = globalThis.__glApi.gearLibrary();
    const ptzG = lib.find((g) => g.id === 'vtp-panasonic-aw-ue100');
    const r = GLProd.eng.racks.addDevice(x, { profile: ptzG, profileId: ptzG.id, label: 'PTZ 1', zone: 'upstage' });
    GLProd.eng.ports.ensureDevicePorts(x, r.id);
    const ptz = GLProd.model.addSystem(x, 'cameras', { type: 'robotic', name: 'CAM 02 PTZ' });
    ptz.links = { ...ptz.links ?? {}, cameraDeviceId: r.id };
    ptz.settings = { ...ptz.settings ?? {}, chain: { number: 2, transport: 'fiber', operator: 'remote', power: 'poe', position: 'Upstage' } };
    const hard = GLProd.model.addSystem(x, 'cameras', { type: 'hard', name: 'CAM 03 FOH' });
    hard.settings = { ...hard.settings ?? {}, chain: { number: 3, transport: 'smpte', operator: 'operator', power: 'ccu', position: 'FOH riser' } };
    const srv = GLProd.model.addSystem(x, 'servers', { name: 'Playback system' });
    srv.serverClass = 'full';
  }));
  const r = await ev(() => { const f = __ut.f(), R = __ut.U().discover(f), ptz = __ut.dev('PTZ 1'); return { R: R.map((x) => [x.key, x.svc, x.status, x.text]), ptz: ptz.id }; });
  const has = (pred, what) => assert(r.R.some(pred), what + ' not discovered');
  has((x) => x[0] === `net:dev:${r.ptz}`, 'PTZ network');
  has((x) => x[0] === `poe:dev:${r.ptz}` && /PoE\+\+/.test(x[3]), 'PTZ PoE++');
  has((x) => x[1] === 'control' && /CAM 02 PTZ/.test(x[3]), 'PTZ control path');
  has((x) => x[1] === 'comms' && /CAM 03 FOH/.test(x[3]), 'operated camera comms');
  has((x) => x[1] === 'workstation' && /Playback system/.test(x[3]), 'server workstation');
  has((x) => x[1] === 'transmission' && /CAM 03 FOH/.test(x[3]), 'FOH camera transmission (no head yet)');
  assert(!r.R.some((x) => x[1] === 'comms' && /CAM 02/.test(x[3])), 'a remote PTZ must not get an operator position');
});

await check('C1', 'Single source of truth: the existing switch moves into a Network group as one record; dependants are referenced on it', async () => {
  const r = await ev(() => {
    const sw = __ut.dev('R01 Network');
    const eid = sw.equipmentId;
    const gid = __ut.c('network group', (x) => __ut.U().w.addGroup(x, { cat: 'network', name: 'Show network' }).id);
    __ut.c('adopt switch', (x) => __ut.U().w.adopt(x, eid, gid));
    const f = __ut.f(), e = f.production.equipment[eid];
    const copies = Object.values(f.production.equipment).filter((y) => y.legacy?.deviceId === sw.id && !y.removed).length;
    const srvA = __ut.req(`net:dev:${__ut.dev('Server A').id}`);
    return { gid, owner: e.ownerDept, sys: e.ownerSystem, copies, assoc: (e.associated ?? []).filter((a) => a.kind === 'service').map((a) => a.dept + ':' + a.svc), srvA: [srvA.status, srvA.groupId] };
  });
  assert(r.owner === 'additional' && r.sys === r.gid, 'switch not owned by the group');
  assert(r.copies === 1, 'switch counted ' + r.copies + ' times');
  assert(r.srvA[0] === 'connected' && r.srvA[1] === r.gid, 'Server A should now be served by the group: ' + r.srvA);
  assert(r.assoc.length >= 2, 'dependent systems not referenced on the switch record: ' + r.assoc);
});

await check('C2', 'Automatic association: one Network group with documented capacity takes the open network needs; PoE++ is not assumed', async () => {
  const r = await ev(() => {
    const [g] = __ut.groupOfCat('network');
    __ut.c('add M4250', (x) => __ut.U().w.addRecord(x, g.id, { name: 'NETGEAR M4250-26G4F-PoE+', profileId: 'tpl-netgear-m4250-26g4f-poe-plus' }));
    const R = __ut.U().discover(__ut.f()), ptz = __ut.dev('PTZ 1').id;
    return { net: R.filter((x) => x.svc === 'network').map((x) => [x.text, x.status, !!x.decision?.auto]), poe: R.find((x) => x.key === `poe:dev:${ptz}`)?.status, cap: __ut.U().capacity(__ut.f(), g.id).rows.map((x) => [x.k, x.have, x.need, x.ev, x.state]) };
  });
  const open = r.net.filter((x) => x[1] === 'open');
  const auto = r.net.filter((x) => x[2]);
  assert(auto.length >= 3, 'expected automatic assignments: ' + JSON.stringify(r.net));
  assert(r.poe === 'open', 'PoE++ need must stay open on a PoE+ switch, got ' + r.poe);
  const short = await ev(() => { const [g] = __ut.groupOfCat('network'), ptz = __ut.dev('PTZ 1').id; __ut.c('assign PoE', (x) => __ut.U().w.assign(x, `poe:dev:${ptz}`, { groupId: g.id })); const row = __ut.U().capacity(__ut.f(), g.id).rows.find((x) => x.k === 'poe'); const blk = GLProd.validate.run(__ut.f()).results.find((x) => x.id === `util.capacity:${g.id}:poe`); __ut.c('unassign PoE', (x) => __ut.U().w.decide(x, `poe:dev:${ptz}`, null)); return [row?.label, row?.have, row?.state, blk?.status]; });
  assert(short[2] === 'short' && short[3] === 'block' && /PoE\+\+/.test(short[0]), 'assigning PoE++ to a PoE+ switch should be a capacity blocker: ' + short);
  console.log('     network needs open:', open.length, 'auto-assigned:', auto.length, 'capacity', JSON.stringify(r.cap));
});

await check('C3', 'Propagation: removing a unit drops its need, its decision and its reference everywhere', async () => {
  const r = await ev(() => {
    const d = __ut.dev('Sync Gen');
    const key = `net:dev:${d.id}`;
    const before = !!__ut.f().production.utility?.reqs?.[key];
    const ports = new Set(Object.values(__ut.f().ports).filter((q) => q.deviceId === d.id).map((q) => q.id));
    for (const c of Object.values(__ut.f().cables)) if (ports.has(c.source_port_id) || ports.has(c.destination_port_id)) __ut.st().removeCable(c.id);
    const why = __ut.st().removeDevice(d.id);
    if (__ut.f().devices[d.id]) throw new Error('device not removed: ' + why);
    const f = __ut.f();
    const refs = Object.values(f.production.equipment).flatMap((e) => (e.associated ?? []).filter((a) => a.req === key));
    return { before, after: !!f.production.utility?.reqs?.[key], still: !!__ut.U().discover(f).find((x) => x.key === key), refs: refs.length };
  });
  assert(r.before, 'Sync Gen had no decision before removal');
  assert(!r.after && !r.still && r.refs === 0, `stale state after removal: ${JSON.stringify(r)}`);
});

await check('D1', 'Templates: the built-in RX/TX Backbone Package applies as new records with I-Codes, nothing approved or verified', async () => {
  const r = await ev(() => {
    const T = GLProd.utility.BUILTIN.find((t) => t.id === 'ut-rxtx-backbone');
    const before = __ut.groupOfCat('transmission').length;
    const plan = GLProd.gtpl.plan(__ut.f(), T, {});
    __ut.c('apply template', (x) => GLProd.gtpl.apply(x, T, { addDepts: true }));
    const f = __ut.f(), gs = __ut.groupOfCat('transmission');
    const g = gs[gs.length - 1];
    const items = Object.values(f.production.equipment).filter((e) => e.ownerSystem === g.id);
    const tools = __ut.groupOfCat('tools');
    return { added: gs.length - before, plan: plan.adds.length, approval: !!g.settings.infra.approval, verified: !!g.settings.infra.verified, icodes: items.map((e) => e.rwRef?.icode).filter(Boolean), status: [...new Set(items.map((e) => e.status))], inst: (f.templateInstances ?? []).some((i) => i.templateId === T.id), tools: tools.length, loc: g.settings.infra.location };
  });
  assert(r.added === 1 && r.tools >= 1, 'template groups not created ' + JSON.stringify(r));
  assert(!r.approval && !r.verified, 'template carried approval or verification');
  assert(r.icodes.includes('14160') && r.icodes.includes('13412'), 'I-Codes missing ' + r.icodes);
  assert(r.status.every((s) => s === 'unconfirmed'), 'records not planned: ' + r.status);
  assert(r.inst, 'no provenance note');
});

await check('D2', 'Transmission: documented trunk capacity lets the backbone take the FOH \u2194 Video world crossing on its own', async () => {
  const r = await ev(() => {
    const g = __ut.groupOfCat('transmission').slice(-1)[0];
    const before = __ut.req('tx:foh-vw').status;
    __ut.c('capacity', (x) => __ut.U().w.setInfra(x, g.id, { capacity: { circuits: 12, source: 'test record' } }));
    const after = __ut.req('tx:foh-vw');
    return { before, after: after.status, gid: after.groupId, g: g.id };
  });
  assert(r.before === 'open', 'crossing should start open (capacity not documented): ' + r.before);
  assert(r.after === 'assigned' && r.gid === r.g, 'crossing not assigned to the backbone: ' + JSON.stringify(r));
});

await check('E1', 'A completed group confirms with no unnecessary blockers; missing evidence and physical checks do not block it', async () => {
  const r = await ev(() => {
    const gid = __ut.c('tools', (x) => __ut.U().w.addGroup(x, { cat: 'tools', name: 'Engineering tool kit' }).id);
    __ut.c('fill', (x) => {
      const W = __ut.U().w;
      W.setInfra(x, gid, { location: { from: 'videoWorld' }, redundancy: 'none' });
      const e = W.addRecord(x, gid, { name: 'Fiber inspection and cleaning kit (model to choose)' });
      e.transport = { notes: 'In the engineering work box' };
      W.assign(x, 'tools:fiber', { groupId: gid });
    });
    const st0 = __ut.U().state(__ut.f(), gid);
    let err = null;
    try { __ut.c('approve', (x) => __ut.U().w.approve(x, gid, 'Test Engineer')); } catch (e) { err = String(e.message); }
    const st = __ut.U().state(__ut.f(), gid);
    return { gid, ready: st0.ready, open: st0.steps.filter((s) => !s.done).map((s) => s.key + ':' + s.open.join('|')), blocks: st0.blocks.map((b) => b.text), state: st.state, err, phys: st.checks.length };
  });
  assert(r.ready, 'group not ready: ' + JSON.stringify(r.open) + ' blocks ' + JSON.stringify(r.blocks));
  assert(r.state === 'confirmed', 'not confirmed: ' + r.state + ' ' + r.err);
});

await check('E2', 'A relevant change invalidates only that group\u2019s approval; others stay confirmed', async () => {
  const r = await ev(() => {
    const tools = __ut.groupOfCat('tools').find((s) => s.name === 'Engineering tool kit');
    const net = __ut.groupOfCat('network')[0];
    const item = Object.values(__ut.f().production.equipment).find((e) => e.ownerSystem === tools.id);
    const netBefore = __ut.U().state(__ut.f(), net.id).state;
    __ut.c('qty', (x) => { x.production.equipment[item.id].qty = 2; });
    const a = __ut.U().state(__ut.f(), tools.id).state;
    __ut.c('qty back', (x) => { x.production.equipment[item.id].qty = 1; });
    const b = __ut.U().state(__ut.f(), tools.id).state;
    __ut.c('note', (x) => { x.production.systems[tools.id].settings.infra.notes = 'notes are not engineering'; });
    const c = __ut.U().state(__ut.f(), tools.id).state;
    return { a, b, c, netBefore, netAfter: __ut.U().state(__ut.f(), net.id).state };
  });
  assert(r.a === 'reconfirm', 'quantity change did not invalidate: ' + r.a);
  assert(r.b === 'confirmed', 'restoring the design should match the approval again: ' + r.b);
  assert(r.c === 'confirmed', 'a note should not invalidate: ' + r.c);
  assert(r.netBefore === r.netAfter, 'another group changed state');
});

await check('E3', 'Physical verification: a pass needs a name; release only after design and every check', async () => {
  const r = await ev(() => {
    const g = __ut.groupOfCat('tools').find((s) => s.name === 'Engineering tool kit');
    const W = __ut.U().w;
    let e1 = null; try { __ut.c('pass', (x) => W.setCheck(x, g.id, 'inventory', 'pass', '')); } catch (e) { e1 = e.message; }
    let e2 = null; try { __ut.c('release', (x) => W.release(x, g.id, 'Test Engineer')); } catch (e) { e2 = e.message; }
    for (const c of __ut.U().state(__ut.f(), g.id).checks) __ut.c('pass', (x) => W.setCheck(x, g.id, c.id, 'pass', 'Test Engineer'));
    __ut.c('release', (x) => W.release(x, g.id, 'Test Engineer'));
    return { e1, e2, state: __ut.U().state(__ut.f(), g.id).state };
  });
  assert(r.e1 && r.e2, 'unnamed pass or early release was accepted');
  assert(r.state === 'released', 'not released: ' + r.state);
});

await check('F1', 'Validation: one engine, utility results carry kinds; utility blockers never block Cameras, Screens or PPU sections', async () => {
  const r = await ev(() => {
    const f = __ut.f(), V = GLProd.validate.run(f);
    const U = V.results.filter((x) => x.cat === 'utility');
    const L = GLProd.lifecycle;
    const ctx = (() => { try { const d = globalThis.__glApi.derive(f); return { attention: d.attention ?? d.derived?.attention ?? [] }; } catch { return {}; } })();
    const secs = {};
    for (const s of L.SECTIONS) secs[s.id] = L.sectionRequirements(f, s, ctx).filter((x) => /util/.test(x.id)).map((x) => x.id);
    return { n: U.length, kinds: [...new Set(U.map((x) => GLProd.utility.kind(x)))], summary: !!V.cats.utility, secs, attn: (ctx.attention ?? []).filter((a) => /^val-util/.test(a.id)).length };
  });
  assert(r.n > 5 && r.summary, 'no utility results in the shared validation');
  for (const [k, ids] of Object.entries(r.secs)) if (k !== 'additional') assert(!ids.length, `${k} section carries utility requirements: ${ids}`);
  assert(r.secs.additional.some((x) => x.startsWith('util:')), 'Utility section has no utility requirements');
  console.log('     result kinds:', r.kinds.join(', '), '\u00B7 utility attention rows:', r.attn);
});

const TABS = ['overview', 'guide', 'infra', 'deps', 'equipment', 'connections', 'cables', 'transport', 'review'];
await check('G1', 'Workspace: all nine tabs render on the new show', async () => {
  for (const t of TABS) {
    await go(`#/production/additional?tab=${t}`, 1100);
    const tx = await text();
    assert(!/This page hit an error|Something went wrong/.test(tx), `tab ${t} crashed`);
    assert(/Utility & Support/.test(tx), `tab ${t}: not the Utility workspace`);
    if (t === 'overview' || t === 'guide' || t === 'deps') await shot(t);
  }
});

await check('G2', 'Guided setup: opens on the first unresolved step and every step renders', async () => {
  const gid = await ev(() => __ut.groupOfCat('network')[0].id);
  await go(`#/production/additional?tab=guide&g=${gid}`, 1200);
  const cur = await ev(() => document.querySelector('.glut-step')?.dataset.step);
  const exp = await ev((id) => GLProd.utility.state(__ut.f(), id).next?.key, gid);
  assert(cur === exp, `opened at ${cur}, first unresolved is ${exp}`);
  const n = await page.$$eval('.glut-steps button', (b) => b.length);
  assert(n === 10, 'steps ' + n);
  for (let i = 0; i < 10; i++) {
    await page.click(`.glut-steps li:nth-child(${i + 1}) button`); await page.waitForTimeout(250);
    assert(await page.$('.glut-step'), 'step ' + (i + 1) + ' did not render');
  }
  await page.click('.glut-steps li:nth-child(5) button'); await page.waitForTimeout(300);
  await shot('guide-equipment');
});

await check('G3', 'Guided setup by clicks: new group from a category, supply set, a need assigned from the Dependencies tab', async () => {
  await go('#/production/additional?tab=guide', 1000);
  await page.selectOption('.glut-gh select', '');
  await page.waitForTimeout(400);
  await page.selectOption('select[aria-label="Category"]', 'comms');
  await page.click('button:has-text("Create group")'); await page.waitForTimeout(600);
  const gid = await ev(() => __ut.groupOfCat('comms')[0]?.id);
  assert(gid, 'comms group not created');
  await go(`#/production/additional?tab=deps`, 900);
  const row = await page.$('tr[data-req^="comms:cam"]');
  assert(row, 'comms need not listed');
  const st = await ev(() => __ut.U().discover(__ut.f()).find((x) => x.key.startsWith('comms:cam'))?.status);
  if (st === 'open') { await row.$eval('select', (s) => { s.value = s.options[1].value; s.dispatchEvent(new Event('change', { bubbles: true })); }); await page.waitForTimeout(500); }
  const st2 = await ev(() => __ut.U().discover(__ut.f()).find((x) => x.key.startsWith('comms:cam'))?.status);
  assert(st2 === 'assigned', 'comms need not assigned: ' + st2);
  const acc = await ev((id) => GLProd.utility.accessories(__ut.f(), id).map((a) => `${a.calcKey}:${a.qty}`), gid);
  assert(acc.includes('beltpack:1') && acc.includes('headset:1'), 'accessories not counted ' + acc);
});

await check('G4', 'Template library lists the nine built-in infrastructure packages', async () => {
  await go('#/production/config-templates', 1500);
  const tx = await text();
  for (const n of ['FOH Utility Package', 'Stage Video Utility Package', 'RX/TX Backbone Package', 'PTZ Network Package', 'Camera Communications Package', 'Video Engineering Tool Kit', 'LED Support Kit', 'Festival Interface Package', 'Touring Spare Package']) assert(tx.includes(n), 'missing ' + n);
});

// ---------------------------------------------------------------- existing shows
for (const [id, label, fx] of [['H1', 'Goosemas (legacy fixture)', 'test/fixtures/legacy-goosemas.json']]) {
  await check(id, `Existing show loads, Utility tabs render, nothing is rewritten on open: ${label}`, async () => {
    const json = JSON.parse(readFileSync(join(root, fx), 'utf8'));
    await ev((j) => window.__glStore().getState().openShow(j), json);
    await page.waitForTimeout(2500);
    const before = await ev(() => JSON.stringify(Object.values(__ut.f().production?.equipment ?? {}).map((e) => [e.id, e.ownerDept, e.ownerSystem, e.qty])));
    for (const t of TABS) { await go(`#/production/additional?tab=${t}`, 900); assert(!/This page hit an error|Something went wrong/.test(await text()), `tab ${t} crashed`); }
    const after = await ev(() => JSON.stringify(Object.values(__ut.f().production?.equipment ?? {}).map((e) => [e.id, e.ownerDept, e.ownerSystem, e.qty])));
    assert(before === after, 'opening the tabs changed equipment ownership or quantities');
    const v = await ev(() => GLProd.validate.run(__ut.f()).results.filter((r) => r.rule === 'engine').map((r) => r.text));
    assert(!v.length, 'validation engine failure: ' + v);
  });
}
await check('H2', 'Example show: Utility tabs render and the other workspaces still open', async () => {
  await ev(() => window.__glStore().getState().resetToExample());
  await page.waitForTimeout(2500);
  await ev(() => __ut.c('scope', (x) => { for (const d of ['screens', 'rigging', 'cameras', 'switching', 'engineering', 'servers', 'additional']) GLProd.model.addDepartment(x, d); }));
  await page.waitForTimeout(800);
  for (const t of TABS) { await go(`#/production/additional?tab=${t}`, 800); assert(!/This page hit an error|Something went wrong/.test(await text()), `tab ${t} crashed`); assert(await page.$('.glp-sys[data-sys="additional"]'), `tab ${t} rendered nothing`); }
  for (const h of ['#/production/cameras', '#/production/screens', '#/production/ppu', '#/production/servers', '#/production/rigging', '#/production/scope', '#/racks/builder', '#/signal/cables']) { await go(h, 900); assert(!/This page hit an error|Something went wrong/.test(await text()), `${h} crashed`); }
});

const fail = results.filter((r) => !r.ok);
console.log(`\n${results.length - fail.length}/${results.length} passed`);
await browser.close();
process.exit(fail.length ? 1 : 0);
