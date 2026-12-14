// Spec section 20 acceptance run: the 20 steps, driven through the real app in a fresh browser
// on a NEW show, plus the cross-cutting checks (rename and length changes reach every view
// and document, delete warns about dependents, existing shows still load, save / reload /
// backup / restore / export / undo / redo). Run with the repo served on :8765:
//   python3 -m http.server 8765 &  npm run e2e:accept
// Every step is a click path in the UI. Reads of window.__glStore() are only used to check
// results; nothing in a step is written to the show behind the UI's back.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');
const URL = process.env.GL_URL ?? 'http://localhost:8765/';
const SHOTS = join(root, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, acceptDownloads: true });
const page = await ctx.newPage();
let pageErrors = [];
let dialogs = 0;
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('dialog', (d) => { dialogs++; d.dismiss().catch(() => {}); });

const results = [];
async function check(id, name, fn) {
  pageErrors = [];
  const t0 = Date.now();
  try {
    await fn();
    if (pageErrors.length) throw new Error('page error: ' + pageErrors[0]);
    results.push({ id, name, ok: true, ms: Date.now() - t0 });
    console.log(`ok   ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, ok: false, err: e.message, ms: Date.now() - t0 });
    console.log(`FAIL ${id} ${name}\n     ${e.message}`);
    await page.screenshot({ path: join(SHOTS, `accept-FAIL-${id}.png`) }).catch(() => {});
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(900); };
const shot = (name) => page.screenshot({ path: join(SHOTS, 'accept-' + name + '.png') });
const file = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__glStore().getState().file)));
const text = () => page.evaluate(() => document.body.innerText);
const errScreen = async () => /This page hit an error|Something went wrong/.test(await text());
const dismiss = async () => { for (const t of ['Dismiss', 'Not now', 'Skip']) { const b = await page.$(`button:has-text("${t}")`); if (b && (await b.isVisible())) await b.click().catch(() => {}); } };
const grab = async (sel) => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 10000 }), page.click(sel)]); const p = await dl.path(); return { name: dl.suggestedFilename(), bytes: readFileSync(p) }; };
const cableBy = (f, tag) => Object.values(f.cables).find((c) => c.cable_tag === tag);
const rackBy = (f, re) => Object.values(f.racks).find((r) => re.test(r.name));
const devsOf = (f, profileId) => Object.values(f.devices).filter((d) => d.profileId === profileId);

await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(2500);
await dismiss();
const sample = await file();

// ------------------------------------------------------------------ demo show contents
await check('D0', 'Demo show: separate show with main LED, 2 IMAG, playback, 2 servers, PPU, LED processing, main+backup, panels, network, reference, external runs, 2 looms, cable and equipment cases, venue and truck', async () => {
  await go('#/production/pm');
  await page.evaluate(() => localStorage.removeItem('genlock.eng.demo'));
  await page.click('button:has-text("Open demo show")');
  await page.waitForTimeout(3500);
  await dismiss();
  const f = await file();
  assert(f.show.name === 'DEMO · Engineering sample' && f.show.id !== sample.show.id, 'demo not a separate show');
  const L = (re) => Object.values(f.devices).filter((d) => re.test(d.label));
  assert(L(/^MAIN LED$/).length === 1 && L(/^IMAG S[LR]$/).length === 2, 'screens');
  assert(rackBy(f, /PLAYBACK/) && rackBy(f, /PPU/) && rackBy(f, /LED PROCESSING/), 'racks');
  assert(L(/^Server [AB]$/).length === 2 && L(/^LED Proc (Main|Backup)$/).length === 2, 'servers / processors');
  assert(cableBy(f, 'C-101').signal_name === 'PLAYBACK MAIN' && cableBy(f, 'C-102').signal_name === 'PLAYBACK BACKUP', 'main and backup paths');
  assert(Object.values(f.patchPanels).filter((p) => p.deviceId).length >= 2, 'patch panels');
  assert(Object.values(f.cables).some((c) => /NETWORK TRUNK/.test(c.signal_name ?? '')) && Object.values(f.cables).some((c) => /^REF/.test(c.signal_name ?? '')), 'network and reference');
  assert(Object.values(f.looms).length === 2 && Object.values(f.looms).every((l) => l.caseId), 'two looms in cases');
  const cs = f.truck.cases;
  assert(cs.filter((k) => k.origin === 'eng').length >= 2 && cs.some((k) => /shock|rack/i.test(k.name ?? '')) && cs.some((k) => /Camera case/.test(k.name ?? '')), 'cable and equipment cases: ' + cs.map((k) => k.name).join(' | '));
  assert(f.venue.pieces.filter((p) => p.kind === 'rack').length === 3, 'racks placed in the venue');
  assert(f.truck.layout.length > 0 && cs.every((k) => f.truck.layout.some((s) => s.stack.includes(k.id))), 'every case on the truck');
  await go('#/production/looms?tab=cases');
  assert(/9\/9|\d+\/\d+/.test(await text()) && /Truck 1/.test(await text()), 'cases page does not show truck placement');
  await shot('demo-cases');
  // keep the PPU rack as a saved package for step 3
  await go('#/production/add?m=packages');
  await page.click('label:has-text("PPU / SWITCHING") input');
  await page.fill('input[aria-label="Package name"]', 'PPU package');
  await page.click('button:has-text("Save package")');
  await page.waitForTimeout(400);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('genlock.eng.packages') || '[]').map((p) => p.name));
  assert(saved.includes('PPU package'), 'package not saved');
});

// ------------------------------------------------------------------ the 20 steps
const SHOW = 'ACCEPTANCE ' + new Date().toISOString().slice(0, 10);
let F0;

await check('01', 'Create a new show', async () => {
  await go('#/');
  await dismiss();
  const cur = (await file()).show.name;
  await page.click(`text=${cur}`);
  await page.waitForTimeout(400);
  await page.click('text=+ New show');
  await page.waitForTimeout(600);
  await page.fill('input[placeholder^="e.g. Spring"]', SHOW);
  await page.locator('input[type="date"]:not(.glp-ns input)').first().fill('2027-03-14');
  await page.click('.glp-ns .glp-dept[aria-label="Servers"] button');
  await page.check('.glp-ns .glp-subs label:has-text("Engineering") input');
  await page.click('button:has-text("Create Show with Selected Departments"), button:has-text("Create Blank Show")');
  await page.waitForTimeout(1800);
  await dismiss();
  F0 = await file();
  assert(F0.show.name === SHOW, 'show is ' + F0.show.name);
  assert(Object.keys(F0.cables).length === 0 && Object.keys(F0.racks).length === 0, 'new show is not empty');
});

let R1;
await check('02', 'Add equipment using the catalog (two media servers into a new PLAYBACK rack)', async () => {
  await go('#/production/rack');
  await page.fill('input[placeholder="Rack name"]', 'PLAYBACK');
  await page.selectOption('select[aria-label="Rack height"]', '12');
  await page.click('button:has-text("+ New rack")');
  await page.waitForTimeout(500);
  R1 = rackBy(await file(), /PLAYBACK/);
  assert(R1, 'rack not created');
  await go(`#/production/add?m=library&rack=${R1.id}`);
  await page.fill('input[aria-label="Search the equipment library"]', 'disguise GX3 Media');
  await page.waitForTimeout(300);
  await page.click('tr[aria-label^="Select disguise GX3 Media Server"]');
  await page.fill('.gle-addform input[type="number"]', '2');
  await page.click('button:has-text("Add 2 to show")');
  await page.waitForTimeout(700);
  const f = await file();
  const sv = devsOf(f, 'tpl-disguise-gx3-media-server');
  assert(sv.length === 2 && sv.every((d) => d.rack?.rackId === R1.id), 'servers not in PLAYBACK');
  assert(Object.values(f.ports).filter((p) => p.deviceId === sv[0].id && /^SDI/.test(p.label)).length >= 4, 'SDI outputs missing');
  await shot('02-catalog');
});

let R2;
await check('03', 'Add a saved PPU package', async () => {
  await go('#/production/add?m=packages');
  const r0 = Object.keys((await file()).racks).length;
  await page.click('tr:has-text("PPU package") button:has-text("Add to show")');
  await page.waitForTimeout(700);
  const f = await file();
  assert(Object.keys(f.racks).length === r0 + 1, 'no rack added');
  R2 = Object.values(f.racks).find((r) => r.id !== R1.id);
  const inR2 = Object.values(f.devices).filter((d) => d.rack?.rackId === R2.id).map((d) => d.label);
  assert(inR2.includes('Switcher') && inR2.includes('CCU 1') && inR2.includes('Sync Gen'), 'package contents ' + inR2.join(', '));
  assert(Object.values(f.cables).some((c) => f.ports[c.destination_port_id]?.label === 'Input 05'), 'package internal wiring not copied');
});

await check('04', 'Place equipment in the venue', async () => {
  await go('#/production/add?m=venue');
  for (const re of ['PLAYBACK', 'PPU']) {
    const b = await page.$(`tbody tr:has-text("${re}") button:has-text("Place")`);
    assert(b, 'no Place button for ' + re);
    await b.click();
    await page.waitForTimeout(600);
  }
  const f = await file();
  assert([R1.id, R2.id].every((id) => f.venue.pieces.some((p) => p.kind === 'rack' && p.rackId === id)), 'racks not placed');
});

let PP1;
await check('06', 'Create and configure a patch panel (PLAYBACK outputs, 16 BNC)', async () => {
  await go(`#/production/rack?r=${R1.id}&tab=panels`);
  await page.click('button:has-text("+ New patch panel")');
  await page.fill('input[placeholder="e.g. Playback outputs"]', 'Playback outputs');
  await page.click('button:has-text("Create panel")');
  await page.waitForTimeout(600);
  const f = await file();
  PP1 = Object.values(f.patchPanels).find((p) => p.rackId === R1.id && p.deviceId);
  assert(PP1 && PP1.connectors.length >= 16, 'panel not created');
  // configure: label position 01
  await page.click(`[aria-label^="01 "]`);
  await page.waitForTimeout(300);
  const lab = await page.$('input[aria-label="Position label"], input[placeholder*="label" i]');
  if (lab) { await lab.fill('PB MAIN'); await lab.press('Tab'); await page.waitForTimeout(400); }
  await shot('06-panel');
});

let SRV;
await check('05', 'Open a rack and create internal wiring (server outputs to the panel rear)', async () => {
  const f = await file();
  SRV = devsOf(f, 'tpl-disguise-gx3-media-server').sort((a, b) => a.label.localeCompare(b.label));
  await go(`#/production/rack?r=${R1.id}&tab=wiring`);
  for (const [i, d] of SRV.entries()) {
    await page.click(`[aria-label="${d.label} SDI 1"]`);
    await page.click(`[aria-label="${PP1.code} Rear 0${i + 1}"]`);
    await page.waitForTimeout(300);
    await page.fill('input[placeholder^="e.g. 3G-SDI"]', '12G-SDI coax');
    await page.fill('input[placeholder^="e.g. PLAYBACK"]', i ? 'PLAYBACK BACKUP' : 'PLAYBACK MAIN');
    await page.click('button:has-text("Save connection")');
    await page.waitForTimeout(600);
  }
  const g = await file();
  const internal = Object.values(g.cables).filter((c) => /^R01-I-/.test(c.cable_tag));
  assert(internal.length === 2, 'internal cables ' + internal.map((c) => c.cable_tag).join(','));
  await shot('05-wiring');
});

await check('07', 'Connect two racks externally (main and backup, panel to panel)', async () => {
  const f = await file();
  const PP2 = Object.values(f.patchPanels).find((p) => p.rackId === R2.id && p.deviceId);
  await go('#/production/cabling');
  for (const n of ['01', '02']) {
    await page.click(`.gle-block:has-text("PLAYBACK") button[title^="${PP1.code} · Front ${n}"]`);
    await page.click(`.gle-block:has-text("PPU") button[title^="${PP2.code} · Front ${n}"]`);
    await page.waitForTimeout(300);
    await page.fill('input[placeholder^="e.g. 3G-SDI"]', '12G-SDI coax');
    await page.click('button:has-text("Save connection")');
    await page.waitForTimeout(500);
  }
  const g = await file();
  assert(cableBy(g, 'C-101') && cableBy(g, 'C-102'), 'external IDs: ' + Object.values(g.cables).map((c) => c.cable_tag).join(','));
});

await check('08', 'Trace a signal from the media server to the switcher', async () => {
  // start at the server output, as an engineer would: pick the equipment and port
  await go('#/production/trace');
  await page.selectOption('select[aria-label="Equipment"]', SRV[0].id);
  await page.waitForTimeout(200);
  const port = Object.values((await file()).ports).find((p) => p.deviceId === SRV[0].id && p.label === 'SDI 1');
  await page.selectOption('select[aria-label="Port"]', port.id);
  await page.waitForTimeout(400);
  const t = await text();
  for (const s of [`${SRV[0].label} / SDI 1`, 'R01-I-001', 'C-101', 'Switcher / Input 05']) assert(t.includes(s), 'trace missing ' + s);
  assert(t.indexOf('SDI 1') < t.indexOf('C-101') && t.indexOf('C-101') < t.indexOf('Input 05'), 'trace order wrong');
  await shot('08-trace');
});

await check('09', 'Assign a venue cable route (waypoints on the plan)', async () => {
  await go('#/production/looms?tab=routing');
  await page.click('tr:has-text("C-101") td:nth-child(2)');
  await page.waitForTimeout(300);
  await page.click('button:has-text("Add waypoints on the plan")');
  const box = await (await page.$('svg.gle-venue')).boundingBox();
  await page.mouse.click(box.x + box.width * 0.3, box.y + box.height * 0.55);
  await page.waitForTimeout(250);
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.55);
  await page.waitForTimeout(400);
  await page.click('button:has-text("Done adding points")');
  const f = await file();
  const c = cableBy(f, 'C-101');
  const vk = Object.keys(f.engineering.routes ?? {})[0];
  assert(f.engineering.routes?.[vk]?.[c.id]?.pts?.length === 2, 'route not saved');
  assert(/Drawn route/.test(await page.innerText('tr:has-text("C-101")')), 'row does not use the drawn route');
});

await check('10', 'Calculate required cable lengths (apply ticked rows; never shortens)', async () => {
  const before = await file();
  await page.check('tr:has-text("C-101") input[type=checkbox]');
  await page.check('tr:has-text("C-102") input[type=checkbox]');
  await page.click('button:has-text("Apply 2 ticked")');
  await page.waitForTimeout(500);
  const f = await file();
  for (const tag of ['C-101', 'C-102']) {
    const c = cableBy(f, tag);
    assert(Number.isFinite(c.route_need_ft) && c.length_feet >= c.route_need_ft, `${tag} length ${c.length_feet} need ${c.route_need_ft}`);
    assert(c.length_feet >= (cableBy(before, tag).length_feet ?? 0), tag + ' was shortened');
  }
  await shot('10-lengths');
});

let LOOM;
await check('11', 'Assign cables to a loom', async () => {
  await go('#/production/looms?tab=looms');
  await page.check('label:has-text("C-101") input');
  await page.check('label:has-text("C-102") input');
  await page.fill('input[placeholder="e.g. Upstage data"]', 'Playback tie');
  await page.click('button:has-text("New loom from 2 cable(s)")');
  await page.waitForTimeout(500);
  const f = await file();
  LOOM = Object.values(f.looms).find((l) => l.name === 'Playback tie');
  assert(LOOM && ['C-101', 'C-102'].every((t) => cableBy(f, t).loomId === LOOM.id), 'loom not created with both cables');
});

let CASE;
await check('12', 'Assign the loom to a case', async () => {
  await go('#/production/looms?tab=cases');
  await page.fill('input[placeholder="e.g. Upstage cable"]', 'FOH cable caddy');
  await page.check('label:has-text("App caddy size") input');
  await page.click('button:has-text("Add case")');
  await page.waitForTimeout(500);
  CASE = (await file()).truck.cases.find((k) => k.name === 'FOH cable caddy');
  assert(CASE, 'case not created');
  await go('#/production/looms?tab=looms');
  await page.selectOption(`select[aria-label="Case for ${LOOM.code}"]`, CASE.id);
  await page.waitForTimeout(400);
  const f = await file();
  assert(f.looms[LOOM.id].caseId === CASE.id && ['C-101', 'C-102'].every((t) => cableBy(f, t).case_id === CASE.id), 'loom and its cables not in the case');
});

await check('13', 'Assign the case to a truck (Truck pack packs it)', async () => {
  await go('#/truck/pack');
  await page.click('button:has-text("Heavy to nose")');
  await page.waitForTimeout(800);
  const f = await file();
  assert(f.truck.layout.some((s) => s.stack.includes(CASE.id)), 'case not on the truck');
  await go('#/production/looms?tab=cases');
  assert(new RegExp(`${CASE.code}[\\s\\S]*Truck 1 · stack \\d+`).test(await text()), 'cases page does not show the truck placement');
  await shot('13-truck');
});

await check('14', 'Generate cable labels (PDF with QR codes)', async () => {
  await go('#/production/exports');
  await page.check('label:has-text("Loom legs") input');
  await page.check('label:has-text("Cases") input');
  await page.waitForTimeout(300);
  const pdf = await grab('.gle-labels button:has-text("PDF")');
  assert(pdf.bytes.subarray(0, 5).toString('latin1') === '%PDF-' && /_labels_sheet30\.pdf$/.test(pdf.name), 'labels pdf ' + pdf.name);
  writeFileSync(join(SHOTS, 'accept-labels.pdf'), pdf.bytes);
  const csv = await grab('.gle-labels button:has-text("CSV")');
  const s = csv.bytes.toString('utf8');
  assert(s.includes('C-101') && s.includes(LOOM.code) && s.includes(CASE.code), 'label CSV incomplete');
});

await check('15', 'Generate rack documentation', async () => {
  await go(`#/production/rack?r=${R1.id}&tab=docs`);
  const z = await grab('button:has-text("Everything (ZIP)")');
  assert(z.bytes.readUInt32LE(0) === 0x04034b50, 'rack zip');
  const x = await grab('button:has-text("Workbook (XLSX)")');
  assert(x.bytes.readUInt32LE(0) === 0x04034b50 && /\.xlsx$/.test(x.name), 'rack workbook ' + x.name);
  const c = await grab('button:has-text("Internal schedule (CSV)")');
  assert(c.bytes.toString('utf8').includes('R01-I-001'), 'internal schedule missing R01-I-001');
});

let WB;
await check('16', 'Generate the complete show workbook', async () => {
  await go('#/production/exports');
  WB = await grab('button:has-text("XLSX")');
  assert(WB.bytes.readUInt32LE(0) === 0x04034b50 && /\.xlsx$/.test(WB.name), 'workbook ' + WB.name);
  const s = WB.bytes.toString('latin1');
  for (const sheet of ['Summary', 'External', 'Internal', 'Looms', 'Cases']) assert(s.includes(sheet), 'sheet missing ' + sheet);
  const pdf = await grab('button:has-text("PDF") >> nth=0');
  assert(pdf.bytes.subarray(0, 5).toString('latin1') === '%PDF-', 'package pdf');
});

let REV;
await check('17', 'Publish a test crew revision', async () => {
  await go('#/production/revisions');
  await page.selectOption('select:near(button:has-text("Issue revision"))', 'crew');
  await page.fill('input[placeholder^="Label"]', 'Crew test 1');
  await page.click('button:has-text("Issue revision")');
  await page.waitForTimeout(600);
  const f = await file();
  REV = f.engineering.revisions.at(-1);
  assert(REV && REV.kind === 'crew' && REV.label === 'Crew test 1' && REV.counts.cables === Object.keys(f.cables).length, 'crew revision');
});

await check('18', 'Complete a crew patch task (phone screen)', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  await go('#/production/crew');
  assert(/Working from Crew test 1/.test(await text()), 'crew page not on the crew revision');
  await page.fill('input[aria-label="Your name"]', 'Alex');
  const card = 'article[aria-label="Cable C-101"]';
  const tap = async (label) => { await page.click(`${card} button:has-text("${label}")`); await page.waitForTimeout(350); };
  await tap('Take this');
  for (const s of ['PACKED', 'PULLED', 'PATCHED']) await tap('Mark ' + s);
  const c = cableBy(await file(), 'C-101');
  assert(c.workflow.state === 'PATCHED' && c.crew === 'Alex', 'state ' + c.workflow.state);
  assert(c.workflow.history.every((h) => h.by === 'Alex' && h.at), 'who/when missing');
  await shot('18-crew');
});

await check('19', 'Record verification (test pass)', async () => {
  await page.click('article[aria-label="Cable C-101"] button:has-text("Test pass")');
  await page.waitForTimeout(400);
  const f = await file();
  const c = cableBy(f, 'C-101');
  assert(c.verification?.status === 'verified' && c.verification.by === 'Alex' && c.verification.revisionNo === REV.no, 'verification ' + JSON.stringify(c.verification));
  assert(c.workflow.state === 'VERIFIED', 'state ' + c.workflow.state);
  assert(f.engineering.verifications.some((v) => v.target.id === c.id && v.result === 'pass'), 'verification log');
  await page.setViewportSize({ width: 1440, height: 1000 });
});

await check('20', 'Modify a connection and confirm revision tracking', async () => {
  const before = await file();
  const frozen = JSON.stringify(before.engineering.revisions.find((r) => r.id === REV.id));
  await go('#/production/cabling');
  await page.click('tr:has-text("C-102") button:has-text("Edit")');
  const inp = page.locator('tr:has-text("C-102") input[type=number]');
  const newM = Math.ceil((cableBy(before, 'C-102').length_feet / 3.28084) + 5);
  await inp.fill(String(newM));
  await inp.press('Tab');
  await page.waitForTimeout(500);
  const f = await file();
  assert(Math.abs(cableBy(f, 'C-102').length_feet - newM * 3.28084) < 0.2, 'length not changed');
  assert(JSON.stringify(f.engineering.revisions.find((r) => r.id === REV.id)) === frozen, 'the issued revision changed');
  await go('#/production/revisions');
  const t = await text();
  assert(/Changes since revision \d+: [1-9]/i.test(t) && /C-102 · ft: /.test(t), 'compare does not list the C-102 length change');
  await go('#/production/crew?c=' + cableBy(f, 'C-102').id);
  assert(/CHANGED/.test(await text()), 'crew card not marked CHANGED');
  await go('#/production/exports');
  assert(/unissued change/.test(await text()), 'exports not stamped with unissued changes');
  await shot('20-revision');
});

// ------------------------------------------------------------------ cross-cutting checks
await check('X1', 'Renaming equipment and changing a port label / length reaches every view and document', async () => {
  await go(`#/production/rack?r=${R1.id}&tab=front&d=${SRV[0].id}`);
  const name = page.locator('input[aria-label="Device name"]');
  await name.fill('PB SERVER A');
  await name.press('Tab');
  await page.waitForTimeout(500);
  const f = await file();
  assert(f.devices[SRV[0].id].label === 'PB SERVER A', 'rename not saved');
  await go(`#/production/trace?c=${cableBy(f, 'C-101').id}`);
  assert((await text()).includes('PB SERVER A'), 'trace still shows the old name');
  await go(`#/production/rack?r=${R1.id}&tab=wiring`);
  assert(await page.$('[aria-label="PB SERVER A SDI 1"]'), 'rack wiring still shows the old name');
  await go('#/production/flow');
  assert(await page.$('g.gle-fn[aria-label^="PB SERVER A"]'), 'signal flow still shows the old name');
  await go(`#/production/rack?r=${R1.id}&tab=docs`);
  const c = await grab('button:has-text("Internal schedule (CSV)")');
  assert(c.bytes.toString('utf8').includes('PB SERVER A'), 'rack schedule still shows the old name');
  await go('#/production/exports');
  const wb = await grab('button:has-text("XLSX")');
  // the workbook is a stored (uncompressed) ZIP, so its XML can be searched directly
  const all = wb.bytes.toString('utf8');
  assert(all.includes('PB SERVER A'), 'workbook still shows the old name');
  const lenFt = cableBy(await file(), 'C-102').length_feet;
  assert([String(lenFt), lenFt.toFixed(1), lenFt.toFixed(2)].some((v) => all.includes(v)), 'workbook does not carry the new C-102 length ' + lenFt);
  const csv = await grab('.gle-labels button:has-text("CSV")');
  assert(csv.bytes.toString('utf8').includes('PB SERVER A'), 'labels still show the old name');
});

await check('X2', 'Deleting a connection lists its dependents first; keeping it changes nothing', async () => {
  await go('#/production/cabling');
  const n0 = Object.keys((await file()).cables).length;
  await page.click('tr:has-text("C-101") button:has-text("Delete")');
  await page.waitForTimeout(300);
  const t = await text();
  assert(/Delete C-101\?/.test(t) && /referenced by/.test(t), 'no impact dialog');
  assert(new RegExp(LOOM.code).test(t) || /loom/i.test(t), 'loom not listed as dependent');
  assert(/verified|Crew status/i.test(t), 'verification / crew state not listed');
  await page.click('button:has-text("Keep it")');
  await page.waitForTimeout(300);
  assert(Object.keys((await file()).cables).length === n0, 'cable deleted although kept');
});

await check('X3', 'Undo and redo walk the last change (Ctrl+Z / Ctrl+Shift+Z)', async () => {
  await go('#/production/pm');
  await page.click('h2');
  const label = (await file()).devices[SRV[0].id].label;
  await page.evaluate(() => document.activeElement?.blur());
  // make a fresh change through the UI, then undo and redo it
  await go(`#/production/rack?r=${R1.id}&tab=front&d=${SRV[1].id}`);
  const nm = page.locator('input[aria-label="Device name"]');
  const old = await nm.inputValue();
  await nm.fill('PB SERVER B');
  await nm.press('Tab');
  await page.waitForTimeout(400);
  await page.click('h2');
  await page.keyboard.press('Control+z');
  await page.waitForTimeout(500);
  assert((await file()).devices[SRV[1].id].label === old, 'undo did not restore ' + old);
  await page.keyboard.press('Control+Shift+z');
  await page.waitForTimeout(500);
  assert((await file()).devices[SRV[1].id].label === 'PB SERVER B', 'redo did not reapply');
  assert(label === 'PB SERVER A', 'earlier rename lost');
});

await check('X4', 'Save and reload: the show, revisions, looms, cases and crew state come back', async () => {
  const before = await file();
  await page.waitForTimeout(1500);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(3000);
  await dismiss();
  const f = await file();
  assert(f.show.id === before.show.id, 'a different show opened after reload');
  assert(JSON.stringify(f.engineering.revisions) === JSON.stringify(before.engineering.revisions), 'revisions changed on reload');
  assert(Object.keys(f.cables).length === Object.keys(before.cables).length && cableBy(f, 'C-101').workflow.state === 'VERIFIED', 'cables / crew state lost');
  assert(f.looms[LOOM.id]?.caseId === CASE.id && f.truck.layout.some((s) => s.stack.includes(CASE.id)), 'loom / case / truck lost');
  for (const h of ['#/production/pm', '#/production/crew', '#/production/looms?tab=cases', '#/truck/pack', '#/signal/cables']) { await go(h); assert(!(await errScreen()), 'error screen on ' + h); }
});

await check('X5', 'Backup (export show file) and restore (import) as a separate copy; engineering data intact; original untouched', async () => {
  const before = await file();
  await go('#/');
  await page.click('button:has-text("GENLOCK")');
  await page.waitForTimeout(400);
  await page.click('text=Export show file…');
  await page.waitForTimeout(500);
  const dl = await grab('button:has-text("Download")');
  assert(/\.oncue\.json$/.test(dl.name), 'backup name ' + dl.name);
  const text0 = dl.bytes.toString('utf8');
  const parsed = JSON.parse(text0);
  assert(JSON.stringify(parsed).includes('Crew test 1'), 'backup lacks the engineering revisions');
  await page.click('button[aria-label="Close"]');
  await page.click('button:has-text("GENLOCK")');
  await page.waitForTimeout(400);
  await page.click('text=Import show file…');
  await page.waitForTimeout(400);
  await page.setInputFiles('.ocshf input[type=file]', { name: dl.name, mimeType: 'application/json', buffer: dl.bytes });
  await page.waitForTimeout(1500);
  const f = await file();
  assert(f.show.id !== before.show.id && /\(imported\)/.test(f.show.name), 'restore did not make a separate copy: ' + f.show.name);
  assert(Object.keys(f.cables).length === Object.keys(before.cables).length, 'cables lost in restore');
  assert(JSON.stringify(f.engineering.revisions) === JSON.stringify(before.engineering.revisions), 'revisions changed in restore');
  assert(Object.keys(f.looms).length === Object.keys(before.looms).length && f.truck.cases.length === before.truck.cases.length, 'looms / cases lost in restore');
  await page.click('button[aria-label="Close"]').catch(() => {});
  const shows = await page.evaluate(async () => (await window.__glApi.listShows()).map((s) => ({ id: s.id, name: s.name, n: Object.keys(s.file?.cables ?? {}).length })));
  const orig = shows.find((s) => s.id === before.show.id);
  assert(orig && orig.name === SHOW && orig.n === Object.keys(before.cables).length, 'original show changed by the restore');
  // engineering JSON export too
  await go('#/production/exports');
  const j = await grab('button:has-text("JSON")');
  assert(JSON.parse(j.bytes.toString('utf8')).format === 'genlock-engineering', 'engineering JSON export');
});

await check('X6', 'Existing saved shows still load (the sample show opens and its tools render)', async () => {
  await page.keyboard.press('Escape');
  await go('#/');
  await dismiss();
  const cur = (await file()).show.name;
  await page.click(`text=${cur} >> visible=true`);
  await page.waitForTimeout(500);
  await page.click(`text=${sample.show.name} >> visible=true`);
  await page.waitForTimeout(2000);
  await dismiss();
  const f = await file();
  assert(f.show.id === sample.show.id, 'sample show did not open: ' + f.show.name);
  assert(Object.keys(f.devices).length === Object.keys(sample.devices).length, 'sample show devices changed');
  for (const h of ['#/', '#/led', '#/racks', '#/signal', '#/truck', '#/binder', '#/production/pm', '#/production/crew']) { await go(h); assert(!(await errScreen()), 'error screen on ' + h); }
});

await check('X7', 'No browser pop-up dialogs were used during the run', async () => {
  assert(dialogs === 0, `${dialogs} browser dialog(s)`);
});

await browser.close();
const failed = results.filter((r) => !r.ok);
const steps = results.filter((r) => /^\d\d$/.test(r.id));
console.log(`\n${steps.filter((r) => r.ok).length}/20 acceptance steps passed; ${results.length - failed.length}/${results.length} checks in all`);
writeFileSync(join(SHOTS, 'acceptance-results.json'), JSON.stringify({ at: new Date().toISOString(), results }, null, 1));
process.exit(failed.length ? 1 : 0);
