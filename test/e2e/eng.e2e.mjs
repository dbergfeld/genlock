// End-to-end checks for the engineering layer (spec Phase 1 onward) against the real app in Chrome.
//
//   python3 -m http.server 8765          # in the repo root
//   GL_URL=http://localhost:8765/ node test/e2e/eng.e2e.mjs
//
// Runs in a fresh browser profile: the only shows touched are the built-in sample and the
// demo show this script creates. Exits non-zero on any failed check or page error.
import { mkdirSync, readFileSync } from 'node:fs';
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
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_TUNNEL|net::/.test(m.text())) pageErrors.push(m.text().slice(0, 300)); });
let dialogs = 0;
page.on('dialog', (d) => { dialogs++; d.dismiss(); });

const results = [];
async function check(id, name, fn) {
  pageErrors = [];
  try {
    await fn();
    if (pageErrors.length) throw new Error('page errors: ' + pageErrors.join(' | '));
    results.push({ id, name, ok: true });
    console.log(`ok   ${id} ${name}`);
  } catch (e) {
    results.push({ id, name, ok: false, err: e.message });
    console.log(`FAIL ${id} ${name}\n     ${e.message}`);
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const G_dup = (f) => { const seen = new Set(); for (const c of Object.values(f.cables)) for (const p of [c.source_port_id, c.destination_port_id]) { if (seen.has(p)) return true; seen.add(p); } return false; };
const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(1000); };
const shot = (name) => page.screenshot({ path: join(SHOTS, 'eng-' + name + '.png') });
const file = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__glStore().getState().file)));
const text = () => page.evaluate(() => document.body.innerText);
const errScreen = async () => /This page hit an error/.test(await text());
const dismiss = async () => { for (const t of ['Dismiss', 'Not now', 'Skip']) { const b = await page.$(`button:has-text("${t}")`); if (b && (await b.isVisible())) await b.click().catch(() => {}); } };

await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(2500);
await dismiss();
const sample = await file();

await check('P1-crew', '/crew opens the Crew View with no NOT FOUND page under it', async () => {
  await go('#/crew');
  const t = await text();
  assert(!/NOT FOUND/.test(t), 'router still renders NOT FOUND for /crew');
  assert(await page.$('.ocxv'), 'crew overlay did not mount');
  await go('#/');
});

await check('P1-pm', 'PM view opens the PM workspace, not the role guide', async () => {
  const hrefs = await page.evaluate(() => [...document.querySelectorAll('a')].filter((a) => /PM view|PM workspace/i.test(a.innerText)).map((a) => a.getAttribute('href')));
  assert(hrefs.length && hrefs.every((x) => /production\/pm/.test(x)), 'PM links: ' + hrefs.join(', '));
  await go('#/production/pm');
  assert(/PM workspace/i.test(await text()), 'PM workspace did not render');
  assert(/Readiness/i.test(await text()), 'readiness grid missing');
  await shot('pm');
});

await check('P1-header', 'Header separates the plan checklist from engineering validation', async () => {
  const t = await text();
  assert(/Plan \d+%/.test(t), 'plan % missing');
  assert(/Eng · /.test(t), 'engineering indicator missing');
});

await check('P1-demo', 'Demo show opens as a separate show; the current show is untouched', async () => {
  await go('#/production/pm');
  await page.evaluate(() => localStorage.setItem('genlock.eng.demo', 'base')); // the phase checks build looms and cases themselves
  await page.click('button:has-text("Open demo show")');
  await page.waitForTimeout(2000);
  await dismiss();
  const f = await file();
  assert(f.show.name === 'DEMO · Engineering sample', 'show is ' + f.show.name);
  assert(f.show.id !== sample.show.id, 'demo reused the sample show id');
  assert(f.engineering?.demo === true, 'demo flag missing');
  const codes = Object.values(f.racks).map((r) => r.code).sort().join(',');
  assert(codes === 'R01,R02,R03', 'racks ' + codes);
  const lib = await page.evaluate(async () => { const r = await window.ocSaveRead?.('oncue.library'); return r ?? localStorage.getItem('oncue.library'); }).catch(() => null);
  if (lib) { const L = typeof lib === 'string' ? JSON.parse(lib) : lib; const s = L.shows?.[sample.show.id]?.file ?? L.state?.shows?.[sample.show.id]?.file; if (s) assert(Object.keys(s.cables).length === Object.keys(sample.cables).length, 'sample show cables changed'); }
});

const demo = await file();
const R01 = Object.values(demo.racks).find((r) => r.code === 'R01');
const C101 = Object.values(demo.cables).find((c) => c.cable_tag === 'C-101');

await check('P1-wire', 'Rack wiring: click two ports to create an internal connection with the next ID', async () => {
  await go(`#/production/rack?r=${R01.id}&tab=wiring`);
  await page.click('[aria-label="Server A OUT 3"]');
  await page.click('[aria-label="R01-PP01 Rear 03"]');
  await page.waitForTimeout(400);
  await page.fill('input[placeholder^="e.g. 3G-SDI"]', '3G-SDI coax');
  await page.fill('input[placeholder^="e.g. PLAYBACK"]', 'PLAYBACK A3');
  const auto = await page.getAttribute('input[placeholder^="R01-I-"]', 'placeholder');
  assert(auto === 'R01-I-005', 'suggested ID ' + auto);
  await page.click('button:has-text("Save connection")');
  await page.waitForTimeout(800);
  const f = await file();
  const c = Object.values(f.cables).find((x) => x.cable_tag === 'R01-I-005');
  assert(c, 'R01-I-005 not created; tags: ' + Object.values(f.cables).map((x) => x.cable_tag).join(','));
  assert(f.ports[c.source_port_id].label === 'OUT 3' && f.ports[c.destination_port_id].label === 'Rear 03', 'wrong ends');
  await shot('rack-wiring');
});

await check('P1-trace', 'Trace follows C-101 through both patch panels and the switcher crosspoint', async () => {
  await go(`#/production/trace?c=${C101.id}`);
  const t = await text();
  for (const s of ['C-101', 'R02 / PP01 / Rear 01', 'R02-I-001', 'Input 05', 'PGM 1', 'LED Proc Main']) assert(t.includes(s), 'trace missing ' + s);
  assert(/not verified/.test(t), 'trace should say the cables are not verified');
  await shot('trace');
});

await check('P1-patch', 'Patch panel designer renders front/rear and the termination schedule', async () => {
  const pp = Object.values(demo.patchPanels).find((p) => p.deviceId && p.rackId === R01.id);
  await go(`#/production/patch?p=${pp.id}`);
  const t = await text();
  assert(t.includes('R01-PP01') && /Front/.test(t) && /Rear/.test(t), 'panel page incomplete');
  await shot('patch');
});

await check('P1-validation', 'Validation lists findings with the five severities', async () => {
  await go('#/production/validation');
  const t = await text();
  for (const s of ['Critical', 'Blocking', 'Warning', 'Information', 'Unverified']) assert(new RegExp(s, 'i').test(t), 'missing ' + s);
});

await check('P1-revisions', 'Issue a revision, change a cable, compare shows the change; the issued snapshot is unchanged', async () => {
  await go('#/production/revisions');
  await page.click('button:has-text("Issue revision")');
  await page.waitForTimeout(600);
  let f = await file();
  assert(f.engineering.revisions.length === 1, 'revision not issued');
  const snap = JSON.stringify(f.engineering.revisions[0]);
  await page.evaluate((id) => window.__glStore().getState().commit('edit length', [], (x) => { window.GLProd.eng.wiring.updateConnection(x, id, { lengthFt: 200 }); }), C101.id);
  await page.waitForTimeout(600);
  await go('#/production/pm');
  await go('#/production/revisions');
  await page.click('button:has-text("Compare with now")');
  await page.waitForTimeout(400);
  assert((await text()).includes('C-101'), 'compare does not list C-101');
  f = await file();
  assert(JSON.stringify(f.engineering.revisions[0]) === snap, 'issued revision was modified');
  await shot('revisions');
});

// ------------------------------------------------------------------ Phase 2: + Add to show
const R02 = Object.values(demo.racks).find((r) => r.code === 'R02');
const count = (f, pred) => Object.values(f.devices).filter(pred).length;

await check('P2-entry', '"+ Add" in the header and "+ Add equipment" on a rack open the Add to show page', async () => {
  await go('#/production/pm');
  const href = await page.getAttribute('a.gle-hdr-add', 'href');
  assert(/production\/add/.test(href), 'header link ' + href);
  await go(`#/production/rack?r=${R02.id}`);
  const h2 = await page.getAttribute('a:has-text("+ Add equipment")', 'href');
  assert(h2.includes('m=library') && h2.includes(R02.id), 'rack link ' + h2);
});

await check('P2-library', 'Library: search, pick, add 2 into a rack; ports come from the definition; unknowns are labelled', async () => {
  await go(`#/production/add?m=library&rack=${R02.id}`);
  await page.fill('input[aria-label="Search the equipment library"]', 'HXCU-FB80');
  await page.waitForTimeout(300);
  await page.click('tr[aria-label^="Select Sony HXCU-FB80"]');
  await page.fill('.gle-addform input[type="number"]', '2');
  const before = count(await file(), (d) => d.rack?.rackId === R02.id);
  await page.click('button:has-text("Add 2 to show")');
  await page.waitForTimeout(700);
  const f = await file();
  const added = Object.values(f.devices).filter((d) => d.profileId === 'tpl-sony-hxcu-fb80-ccu');
  assert(added.length === 2, 'added ' + added.length);
  assert(count(f, (d) => d.rack?.rackId === R02.id) === before + 2, 'not in R02');
  assert(Object.values(f.ports).filter((p) => p.deviceId === added[0].id).length >= 5, 'ports missing');
  assert(/Added 2 × Sony HXCU-FB80 CCU/.test(await text()), 'no result message');
  await page.uncheck('label:has-text("Rack-mount only") input');
  await page.fill('input[aria-label="Search the equipment library"]', 'HXC-FB80 Camera');
  await page.waitForTimeout(300);
  await page.click('tr[aria-label^="Select Sony HXC-FB80 Camera"]');
  assert(await page.isDisabled('.gle-addform select'), 'rack picker should be disabled for gear that is not rack-mounted');
  await shot('add-library');
});

await check('P2-venue', 'Place in venue: racks not in the room are listed and placed through the app\'s own venue placement', async () => {
  await go('#/production/add?m=venue');
  const n0 = (await file()).venue.pieces.length;
  const t = await text();
  assert(/R01 · PLAYBACK|PLAYBACK/.test(t), 'demo racks not listed');
  await page.click('tbody tr:has-text("PLAYBACK") button:has-text("Place")');
  await page.waitForTimeout(600);
  const f = await file();
  assert(f.venue.pieces.length === n0 + 1, 'no piece added');
  assert(f.venue.pieces.some((p) => p.kind === 'rack' && f.racks[p.rackId]), 'rack piece not linked');
  await shot('add-venue');
});

await check('P2-packages', 'Packages: save R03 as a package, add it back as a new rack with renumbered IDs', async () => {
  await go('#/production/add?m=packages');
  await page.click('label:has-text("R03 · LED PROCESSING") input');
  await page.fill('input[aria-label="Package name"]', 'LED processing pkg');
  await page.click('button:has-text("Save package")');
  await page.waitForTimeout(400);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('genlock.eng.packages') || '[]').map((p) => p.name));
  assert(saved.includes('LED processing pkg'), 'package not saved');
  const r0 = Object.keys((await file()).racks).length;
  await page.click('tr:has-text("LED processing pkg") button:has-text("Add to show")');
  await page.waitForTimeout(600);
  const f = await file();
  assert(Object.keys(f.racks).length === r0 + 1, 'no new rack');
  assert(/Added LED processing pkg: 1 rack\(s\) R04/.test(await text()), 'result text');
  await shot('add-packages');
});

await check('P2-copy', 'Copy from another show: pick the sample show and a rack; the source show is unchanged', async () => {
  await go('#/production/add?m=copy');
  await page.waitForTimeout(600);
  await page.selectOption('select[aria-label="Show to copy from"]', sample.show.id);
  await page.waitForTimeout(300);
  const r0 = Object.keys((await file()).racks).length;
  await page.click('.gle-checks label >> nth=0');
  await page.click('button:has-text("Copy into this show")');
  await page.waitForTimeout(700);
  const f = await file();
  assert(Object.keys(f.racks).length === r0 + 1, 'rack not copied');
  assert(new RegExp(`Copied from ${sample.show.name}`).test(await text()), 'no result');
  const src = await page.evaluate(async (id) => (await window.__glApi.listShows()).find((s) => s.id === id)?.file, sample.show.id);
  assert(src && Object.keys(src.devices).length === Object.keys(sample.devices).length, 'source show changed');
  await shot('add-copy');
});

await check('P2-import', 'Import CSV: preview first, then import; unmatched rows become unverified placeholders', async () => {
  await go('#/production/add?m=import');
  const n0 = Object.keys((await file()).devices).length;
  await page.fill('textarea[aria-label="Paste import data"]', 'name,model,qty,rack\nSony HXCU-FB80 CCU,HXCU-FB80,1,R01\nMystery converter,,2,\n');
  await page.click('button:has-text("Preview")');
  await page.waitForTimeout(300);
  assert(Object.keys((await file()).devices).length === n0, 'preview changed the show');
  const t = await text();
  assert(/2 row\(s\), 1 matched/.test(t) && /placeholder/.test(t), 'preview summary');
  await page.click('button:has-text("Import into this show")');
  await page.waitForTimeout(600);
  const f = await file();
  assert(Object.keys(f.devices).length === n0 + 3, 'imported ' + (Object.keys(f.devices).length - n0));
  const ph = f.gearProfiles['import-mystery-converter'];
  assert(ph && ph.est === true && ph.w === undefined, 'placeholder definition');
  await shot('add-import');
});

// ------------------------------------------------------------------ Phase 3: rack power, network, inline forms
const devId = async (label) => Object.values((await file()).devices).find((d) => d.label === label)?.id;

await check('P3-power', 'Power tab: PDU from the library, feeds by outlet, clash refused, load and % once rating and voltage are set', async () => {
  await go(`#/production/add?m=library&rack=${R01.id}`);
  await page.fill('input[aria-label="Search the equipment library"]', 'Power Distribution Unit');
  await page.waitForTimeout(300);
  await page.click('tr[aria-label^="Select Power Distribution Unit"]');
  await page.fill('.gle-addform input[placeholder="Power Distribution Unit (PDU)"]', 'PDU A');
  await page.click('button:has-text("Add 1 to show")');
  await page.waitForTimeout(600);
  const pdu = await devId('PDU A');
  assert(pdu, 'PDU not added');
  await go(`#/production/rack?r=${R01.id}&tab=power`);
  await page.selectOption('select[aria-label="Server A feed A"]', pdu);
  await page.waitForTimeout(300);
  await page.fill('input[aria-label="Server A feed A outlet"]', '1');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  await page.selectOption('select[aria-label="Server B feed A"]', pdu);
  await page.waitForTimeout(300);
  await page.fill('input[aria-label="Server B feed A outlet"]', '1');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  assert(/already feeds Server A/.test(await text()), 'outlet clash not refused');
  let f = await file();
  assert(f.devices[await devId('Server A')].power.feeds[0].outlet === 1, 'feed A outlet not saved');
  assert(f.devices[await devId('Server B')].power.feeds[0].outlet == null, 'clash was saved');
  await page.fill('input[aria-label="PDU A A"]', '15');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  await page.fill('input[aria-label="PDU A V"]', '120');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  f = await file();
  assert(f.devices[pdu].power.ratingA === 15 && f.devices[pdu].power.volts === 120, 'rating not saved');
  const t = await text();
  assert(/unknown/.test(t), 'unknown draw should be shown');
  assert(/\d+%/.test(t), 'load % not shown');
  await shot('rack-power');
});

await check('P3-network', 'Network tab: duplicate IP flagged in the tab and as Critical in Validation', async () => {
  await go(`#/production/rack?r=${R01.id}&tab=network`);
  await page.fill('input[aria-label="Server A NIC 1 ip"]', '10.0.0.5');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(300);
  await page.fill('input[aria-label="Server B NIC 1 ip"]', '10.0.0.5');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(400);
  assert(/duplicate/.test(await text()), 'duplicate not shown');
  await shot('rack-network');
  await go('#/production/validation');
  assert(/IP 10\.0\.0\.5 is used 2 times/.test(await text()), 'validation missing duplicate IP');
});

await check('P3-inline', 'Save as template and failed verification use inline forms, not browser pop-ups', async () => {
  const d0 = dialogs;
  await go(`#/production/rack?r=${R01.id}`);
  await page.click('button:has-text("Save as template")');
  await page.fill('input[aria-label="Template name"]', 'Playback rack v1');
  await page.click('button:has-text("Save template")');
  await page.waitForTimeout(300);
  const tpl = await page.evaluate(() => JSON.parse(localStorage.getItem('genlock.eng.rackTemplates') || '[]').map((t) => t.name));
  assert(tpl.includes('Playback rack v1'), 'template not saved');
  await go(`#/production/rack?r=${R01.id}&tab=verify`);
  await page.click('tr:has-text("R01-I-002") button:has-text("Fail")');
  await page.fill('input[aria-label="What failed on R01-I-002"]', 'No signal at PP01 rear 02');
  await page.click('button:has-text("Record fail")');
  await page.waitForTimeout(400);
  const c = Object.values((await file()).cables).find((x) => x.cable_tag === 'R01-I-002');
  assert(c.verification?.note === 'No signal at PP01 rear 02', 'note not saved');
  assert(c.deployment_status === 'FAULT', 'not marked fault');
  assert(dialogs === d0, 'a browser dialog was opened');
});

// ------------------------------------------------------------------ Phase 4: show cabling, signal flow
await check('P4-cabling', 'Show cabling: click a connector on one rack, then one on another, save; next external ID', async () => {
  await go('#/production/cabling');
  const n0 = Object.keys((await file()).cables).length;
  await page.click('.gle-block:has-text("PLAYBACK") button[title^="R01-PP01 · Front 05"]');
  await page.click('.gle-block:has-text("PPU / SWITCHING") button[title^="R02-PP01 · Front 05"]');
  await page.waitForTimeout(300);
  const auto = await page.getAttribute('input[placeholder^="C-"]', 'placeholder');
  await page.fill('input[placeholder^="e.g. 3G-SDI"]', '3G-SDI coax');
  await page.click('button:has-text("Save connection")');
  await page.waitForTimeout(500);
  const f = await file();
  assert(Object.keys(f.cables).length === n0 + 1, 'no cable');
  const c = Object.values(f.cables).find((x) => x.cable_tag === auto);
  assert(c && /^C-1\d\d$/.test(auto), 'external ID ' + auto);
  assert(f.ports[c.source_port_id].label === 'Front 05' && f.ports[c.destination_port_id].label === 'Front 05', 'wrong ends');
  await shot('cabling');
});

await check('P4-autopatch', 'Assisted patching: proposal changes nothing; commit creates exactly the proposed connections', async () => {
  await go('#/production/cabling');
  await page.click('button:has-text("Assisted patching")');
  await page.selectOption('select[aria-label="Source system"]', R01.id);
  await page.selectOption('select[aria-label="Destination system"]', R02.id);
  await page.selectOption('select[aria-label="Signal group"]', 'SDI');
  const n0 = Object.keys((await file()).cables).length;
  await page.click('button:has-text("Propose")');
  await page.waitForTimeout(300);
  assert(Object.keys((await file()).cables).length === n0, 'propose wrote data');
  const btn = await page.textContent('button:has-text("Commit")');
  const n = +btn.match(/Commit (\d+)/)[1];
  assert(n > 0, 'nothing proposed');
  await page.fill('input[placeholder="Cable type for all"]', '3G-SDI coax');
  await page.fill('input[placeholder="Length m"]', '15');
  await page.click('button:has-text("Commit")');
  await page.waitForTimeout(500);
  const f = await file();
  assert(Object.keys(f.cables).length === n0 + n, `expected ${n} new cables`);
  assert(!G_dup(f), 'a port is double-booked');
});

await check('P4-flow', 'Signal flow: runs pass through panels, click a line to trace, drag to arrange (saved), export SVG', async () => {
  await go('#/production/flow');
  const label = await page.getAttribute('g.gle-fe[aria-label*="Server A → Switcher: R01-I-001 + C-101 + R02-I-001"]', 'aria-label');
  assert(/R01-I-001 \+ C-101 \+ R02-I-001 via R01-PP01, R02-PP01/.test(label), 'edge label ' + label);
  // with pass-through on, a panel box only appears as the end of an open run (nothing patched behind that position)
  const panelEdges = await page.evaluate(() => [...document.querySelectorAll('g.gle-fe')].map((g) => g.getAttribute('aria-label')).filter((l) => /PP\d\d(:| →)/.test(l)));
  assert(panelEdges.every((l) => l.endsWith('(open)')), 'closed run drawn to a panel: ' + panelEdges.join(' | '));
  // keyboard path (a line's bounding-box centre can sit under a box, so do not mouse-click it)
  await page.focus('g.gle-fe[aria-label*="Server A → Switcher: R01-I-001"]');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(400);
  assert(/Input 05/.test(await text()), 'trace did not open');
  await page.click('button:has-text("×")');
  await page.waitForTimeout(200);
  const node = page.locator('g.gle-fn[aria-label^="Switcher"]');
  const box = await node.boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(box.x + 60, box.y + 140, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(400);
  const f = await file();
  const sw = Object.values(f.devices).find((d) => d.label === 'Switcher').id;
  assert(f.engineering.layouts.flow?.nodes?.[sw], 'position not saved');
  await page.uncheck('label:has-text("Pass through patch panels") input');
  await page.waitForTimeout(300);
  assert(await page.$('g.gle-fn[data-panel]'), 'panels not drawn when not passing through');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.click('button:has-text("Export SVG")')]);
  assert(/signal flow\.svg$/.test(dl.suggestedFilename()), 'svg name ' + dl.suggestedFilename());
  await page.check('label:has-text("Pass through patch panels") input');
  await shot('flow');
});

await check('P5-routing', 'Venue routing: proposal changes nothing; apply writes only ticked rows and never shortens; waypoints drawn on the plan are saved', async () => {
  // both playback racks in the room (PLAYBACK was placed in P2-venue)
  await go('#/production/add?m=venue');
  const ppu = await page.$('tbody tr:has-text("PPU / SWITCHING") button:has-text("Place")');
  if (ppu) { await ppu.click(); await page.waitForTimeout(600); }
  const f0 = await file();
  const c1 = Object.values(f0.cables).find((c) => c.cable_tag === 'C-101');
  await go('#/production/looms?tab=routing');
  const f1 = await file();
  assert(JSON.stringify(f1.cables) === JSON.stringify(f0.cables), 'opening the page changed cables');
  await page.click('tr:has-text("C-101") td:nth-child(2)');
  await page.waitForTimeout(300);
  assert(await page.$('svg.gle-venue polyline.gle-route'), 'route not drawn on the plan');
  await page.check('tr:has-text("C-101") input[type=checkbox]');
  await page.click('button:has-text("Apply 1 ticked")');
  await page.waitForTimeout(500);
  let f = await file();
  const c = f.cables[c1.id];
  assert(Number.isFinite(c.route_need_ft), 'route need not recorded');
  assert(c.length_feet === Math.max(c1.length_feet, c.length_feet) && (c1.length_feet < c.route_need_ft || c.length_feet === c1.length_feet), 'length changed although long enough');
  const others = Object.values(f.cables).filter((x) => x.id !== c1.id && x.route_need_ft != null);
  assert(!others.length, 'unticked rows changed: ' + others.map((x) => x.cable_tag).join(','));
  await page.click('button:has-text("Add waypoints on the plan")');
  const box = await (await page.$('svg.gle-venue')).boundingBox();
  await page.mouse.click(box.x + box.width * 0.2, box.y + box.height * 0.5);
  await page.waitForTimeout(300);
  await page.mouse.click(box.x + box.width * 0.8, box.y + box.height * 0.5);
  await page.waitForTimeout(400);
  f = await file();
  const vk = Object.keys(f.engineering.routes ?? {})[0];
  assert(f.engineering.routes?.[vk]?.[c1.id]?.pts?.length === 2, 'waypoints not saved');
  assert(/Drawn route/.test(await page.innerText('tr:has-text("C-101")')), 'row does not use the drawn route');
  await page.click('button:has-text("Done adding points")');
  await shot('routing');
});

await check('P5-looms', 'Looms: ticking one XD cable ticks all four; one loom per XD with member codes; same loom in the loom worksheet', async () => {
  await go('#/production/looms?tab=looms');
  await page.check('label:has-text("C-113") input');
  const n = await page.$$eval('.gle-cand input:checked', (xs) => xs.length);
  assert(n === 4, `${n} ticked, expected the 4 XD cables`);
  await page.fill('input[placeholder="e.g. Upstage data"]', 'XD 1 data');
  await page.click('button:has-text("New loom from 4 cable(s)")');
  await page.waitForTimeout(500);
  const f = await file();
  const L = Object.values(f.looms).find((l) => l.name === 'XD 1 data');
  assert(L, 'loom not created');
  const xd = Object.values(f.cables).filter((c) => /^MAIN CHAIN/.test(c.signal_name ?? ''));
  assert(xd.length === 4 && xd.every((c) => c.loomId === L.id && c.loom === L.code), 'XD cables not all in the loom');
  assert(Object.values(L.members).map((m) => m.code).sort().join(',') === `${L.code}-01,${L.code}-02,${L.code}-03,${L.code}-04`, 'member codes');
  await shot('looms');
  await go('#/signal/cables?tab=looms&loom=' + L.id);
  assert(!(await errScreen()), 'loom worksheet crashed on an engineering loom');
  assert((await text()).includes(L.code), 'loom worksheet does not show the loom');
});

await check('P5-cases', 'Cases: new caddy case, cables and the XD loom go in it, pack list exports; nothing packed on the truck by itself', async () => {
  await go('#/production/looms?tab=cases');
  const t0 = (await file()).truck;
  await page.fill('input[placeholder="e.g. Upstage cable"]', 'Upstage cable');
  await page.check('label:has-text("App caddy size") input');
  await page.click('button:has-text("Add case")');
  await page.waitForTimeout(500);
  let f = await file();
  const k = f.truck.cases.find((x) => x.name === 'Upstage cable');
  assert(k && k.origin === 'eng' && k.d === 44.75, 'case not added with the caddy size');
  assert(JSON.stringify(f.truck.layout) === JSON.stringify(t0.layout), 'truck layout changed');
  await page.check('.gle-cand label:has-text("C-102") input');
  await page.selectOption('select[aria-label="Case"]', k.id);
  await page.click('button:has-text("Put 1 in case")');
  await page.waitForTimeout(400);
  await go('#/production/looms?tab=looms');
  const L = Object.values((await file()).looms).find((l) => l.name === 'XD 1 data');
  await page.selectOption(`select[aria-label="Case for ${L.code}"]`, k.id);
  await page.waitForTimeout(400);
  f = await file();
  assert(Object.values(f.cables).find((c) => c.cable_tag === 'C-102').case_id === k.id, 'C-102 not in the case');
  assert(Object.values(f.cables).filter((c) => c.loomId === L.id).every((c) => c.case_id === k.id), 'loom cables did not take the case');
  await go('#/production/looms?tab=cases');
  assert(/XD 1 data|L-0/.test(await text()) && /not on a truck/.test(await text()), 'case card');
  const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 5000 }), page.click('button:has-text("Export pack list CSV")')]);
  assert(/pack list\.csv$/.test(dl.suggestedFilename()), 'csv name ' + dl.suggestedFilename());
  await shot('cases');
  await go('#/production/validation');
  assert(!(await errScreen()), 'validation crashed');
});

const grab = async (sel) => { const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 8000 }), page.click(sel)]); const p = await dl.path(); return { name: dl.suggestedFilename(), bytes: readFileSync(p) }; };

await check('P6-exports', 'Export center: package PDF, workbook, ZIP and JSON download, named and stamped with the revision', async () => {
  await go('#/production/exports');
  const t = await text();
  assert(/Files are stamped/.test(t), 'stamp card');
  const stamp = /Rev \d+ \+ \d+ unissued change|Rev \d+|Not issued/.exec(t)?.[0];
  assert(stamp, 'no revision stamp shown');
  const pdf = await grab('tr:has-text("Show engineering package") button:has-text("PDF")');
  assert(/_(Rev\d+(\+changes-\d{4}-\d{2}-\d{2})?|DRAFT-\d{4}-\d{2}-\d{2})_package\.pdf$/.test(pdf.name), 'pdf name ' + pdf.name);
  assert(pdf.bytes.subarray(0, 8).toString('latin1') === '%PDF-1.4', 'not a PDF');
  const xl = await grab('tr:has-text("Workbook") button:has-text("XLSX")');
  assert(xl.bytes.readUInt32LE(0) === 0x04034b50 && /\.xlsx$/.test(xl.name), 'xlsx');
  const z = await grab('tr:has-text("Everything") button:has-text("ZIP")');
  assert(z.bytes.readUInt32LE(0) === 0x04034b50 && /\.zip$/.test(z.name), 'zip');
  const j = await grab('tr:has-text("Engineering data") button:has-text("JSON")');
  const J = JSON.parse(j.bytes.toString('utf8'));
  assert(J.format === 'genlock-engineering' && Object.keys(J.cables).length === Object.keys((await file()).cables).length, 'json content');
  await shot('exports');
});

await check('P6-labels', 'Labels: pick kinds, QR link preview, PDF sheet downloads; issued revision schedule exports from its snapshot', async () => {
  await go('#/production/exports');
  await page.check('label:has-text("Loom legs") input');
  await page.check('label:has-text("Cases") input');
  await page.waitForTimeout(300);
  const n = Number(/(\d+) label\(s\)/.exec(await text())[1]);
  const f = await file();
  assert(n >= 2 * Object.keys(f.cables).length, 'label count ' + n);
  assert(await page.$('.gle-lprev .gle-lqr svg'), 'QR preview missing');
  const qrTitle = await page.getAttribute('.gle-lprev .gle-lqr', 'title');
  assert(/#\/production\/scan\?s=.+&c=/.test(qrTitle), 'qr payload ' + qrTitle);
  const pdf = await grab('.gle-labels button:has-text("PDF")');
  assert(pdf.bytes.subarray(0, 5).toString('latin1') === '%PDF-' && /_labels_sheet30\.pdf$/.test(pdf.name), 'labels pdf ' + pdf.name);
  const pages = (pdf.bytes.toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;
  assert(pages === Math.ceil(n / 30), `pages ${pages} for ${n} labels`);
  if ((f.engineering?.revisions ?? []).length) {
    const iss = await grab('button:has-text("Cable schedule PDF")');
    assert(/-issued_cable-schedule\.pdf$/.test(iss.name), 'issued name ' + iss.name);
  }
  await shot('labels');
});

await check('P6-scan', 'A label QR link opens the record; another show\'s label says so; typing a code finds it', async () => {
  const f = await file();
  const c = Object.values(f.cables).find((x) => x.cable_tag === 'C-101');
  await go(`#/production/scan?s=${encodeURIComponent(f.show.id)}&c=C-101`);
  let t = await text();
  assert(t.includes('C-101') && /Trace/.test(t), 'scan page did not resolve C-101');
  await page.click('.gle-card a:has-text("Trace")');
  await page.waitForTimeout(800);
  assert((await page.evaluate(() => location.hash)).includes(c.id), 'trace not opened for the cable');
  await go('#/production/scan?s=someone-elses-show&c=C-101');
  assert(/belongs to/.test(await text()), 'other show not flagged');
  await go('#/production/scan');
  await page.fill('input[aria-label="Label code"]', 'R01');
  await page.click('button:has-text("Find")');
  await page.waitForTimeout(600);
  assert(/PLAYBACK/.test(await text()), 'typed code not found');
  await shot('scan');
});

await check('P7-crew', 'On a phone: take a task, move it through the workflow, test pass verifies it, who and when recorded', async () => {
  await page.setViewportSize({ width: 390, height: 844 });
  // publish a crew test revision first, through the Revisions page
  await go('#/production/revisions');
  await page.selectOption('select:near(button:has-text("Issue revision"))', 'crew');
  await page.click('button:has-text("Issue revision")');
  await page.waitForTimeout(600);
  const before = await file();
  const rev = before.engineering.revisions.at(-1);
  assert(rev.kind === 'crew', 'crew revision not issued');
  const frozen = JSON.stringify(rev.snapshot);
  await go('#/production/crew');
  assert(/Working from .*crew/.test(await text()), 'crew revision banner missing');
  await page.fill('input[aria-label="Your name"]', 'Sam');
  const card = 'article[aria-label="Cable C-101"]';
  const tap = async (label) => { await page.click(`${card} button:has-text("${label}")`); await page.waitForTimeout(350); };
  const big = await page.$eval(`${card} button`, (b) => b.getBoundingClientRect().height);
  assert(big >= 44, 'touch target only ' + big + ' px');
  await tap('Take this');
  for (const s of ['PACKED', 'PULLED', 'PATCHED']) await tap('Mark ' + s);
  await tap('Test pass');
  const f = await file();
  const c = Object.values(f.cables).find((x) => x.cable_tag === 'C-101');
  assert(c.crew === 'Sam', 'not assigned to Sam');
  assert(c.workflow?.state === 'VERIFIED', 'state ' + c.workflow?.state);
  const hist = c.workflow.history.map((x) => x.to);
  for (const s of ['ASSIGNED', 'PACKED', 'PULLED', 'PATCHED', 'TESTED', 'VERIFIED']) assert(hist.includes(s), 'history missing ' + s);
  assert(c.workflow.history.every((x) => x.by === 'Sam' && x.at), 'who/when not recorded');
  assert(JSON.stringify(f.engineering.revisions.find((r) => r.id === rev.id).snapshot) === frozen, 'issued revision changed');
  await shot('crew-phone');
});

await check('P7-report', 'A field issue goes to engineering for review and does not change the issued revision', async () => {
  const card = 'article[aria-label="Cable C-102"]';
  await page.click(`${card} button:has-text("Report issue")`);
  await page.selectOption(`${card} select[aria-label="What is wrong"]`, 'Incorrect length');
  await page.fill(`${card} input[aria-label="Issue note"]`, 'needs 75 ft, 50 ft supplied');
  await page.click(`${card} button:has-text("Report to engineering")`);
  await page.waitForTimeout(500);
  const f = await file();
  const r = f.engineering.fieldChanges.at(-1);
  assert(r.type === 'Incorrect length' && r.by === 'Sam' && r.status === 'open', 'report ' + JSON.stringify(r));
  const c = Object.values(f.cables).find((x) => x.cable_tag === 'C-102');
  assert(r.cableId === c.id, 'report not linked to the cable');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await go('#/production/pm');
  assert(/Incorrect length/.test(await text()) && /needs 75 ft/.test(await text()), 'PM workspace does not list the report');
  await page.click('button:has-text("Reject")');
  await page.waitForTimeout(400);
  assert((await file()).engineering.fieldChanges.at(-1).status === 'rejected', 'review not recorded');
});

await check('P1-repair', 'A damaged saved show is repaired on load instead of crashing every page', async () => {
  await page.evaluate(() => window.__glStore().getState().commit('damage', [], (f) => { delete f.truck; delete f.racks; delete f.binder; f.plan = undefined; }));
  pageErrors = []; // the damaged in-memory file may throw before reload; the check is what happens after
  await page.waitForTimeout(600);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(2500);
  for (const h of ['#/', '#/truck/pack', '#/racks/builder', '#/binder/', '#/production/pm']) {
    await go(h);
    assert(!(await errScreen()), 'error screen on ' + h);
  }
  const f = await file();
  assert(f.show.name === 'DEMO · Engineering sample', 'wrong show after reload');
  assert((f.appMeta?.repairs ?? []).length > 0, 'repair not recorded');
});

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} engineering e2e checks passed`);
process.exit(failed.length ? 1 : 0);
