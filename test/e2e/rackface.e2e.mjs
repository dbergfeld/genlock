// End-to-end checks for the rack face view (real jacks, hanging cables, rope drag, re-patch,
// jack names and tape, path highlight, spotlight) against the real app in Chrome.
//
//   python3 -m http.server 8765          # in the repo root
//   GL_URL=http://localhost:8765/ node test/e2e/rackface.e2e.mjs
//
// Opens the engineering demo show in a fresh browser profile. Exits non-zero on any failure.
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');
const URL = process.env.GL_URL ?? 'http://localhost:8765/';
const SHOTS = process.env.SHOTS ?? join(root, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1100 }, deviceScaleFactor: +(process.env.DPR ?? 1) });
const page = await ctx.newPage();
let pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_TUNNEL|net::/.test(m.text())) pageErrors.push(m.text().slice(0, 300)); });
page.on('dialog', (d) => d.dismiss());

const results = [];
async function check(id, name, fn) {
  pageErrors = [];
  try {
    await fn();
    if (pageErrors.length) throw new Error('page errors: ' + pageErrors.join(' | '));
    results.push({ id, ok: true });
    console.log(`ok   ${id} ${name}`);
  } catch (e) {
    results.push({ id, ok: false, err: e.message });
    console.log(`FAIL ${id} ${name}\n     ${e.message}`);
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(1100); };
const shot = (name) => page.screenshot({ path: join(SHOTS, 'rackface-' + name + '.png') });
const file = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__glStore().getState().file)));
const dismiss = async () => { for (const t of ['Dismiss', 'Not now', 'Skip']) { const b = await page.$(`button:has-text("${t}")`); if (b && (await b.isVisible())) await b.click().catch(() => {}); } };
const centre = async (sel) => { const el = await page.$(sel); assert(el, 'missing ' + sel); await el.scrollIntoViewIfNeeded(); const b = await el.boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
async function dragBetween(a, b) {
  const p = await centre(a);
  const q = await centre(b);
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x + 20, p.y + 30, { steps: 4 });
  await page.waitForTimeout(150);
  await page.mouse.move(q.x, q.y, { steps: 18 });
  await page.waitForTimeout(250);
  await page.mouse.up();
  await page.waitForTimeout(500);
}
const jack = (dev, port) => `[aria-label="${dev} jack ${port}"]`;

await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(2500);
await dismiss();
await page.evaluate(() => { localStorage.setItem('genlock.eng.demo', 'base'); localStorage.removeItem('genlock.rackface.mode'); });
await go('#/production/pm');
await page.click('button:has-text("Open demo show")');
await page.waitForTimeout(2500);
await dismiss();
const demo = await file();
const R01 = Object.values(demo.racks).find((r) => r.code === 'R01');
const R02 = Object.values(demo.racks).find((r) => r.code === 'R02');

await check('F1-face', 'Rear face draws every rear jack as its connector and every cable that lands there', async () => {
  await go(`#/production/rack?r=${R01.id}&tab=rear`);
  const f = await file();
  const ports = Object.values(f.ports).filter((p) => f.devices[p.deviceId]?.rack?.rackId === R01.id && page);
  const rear = await page.evaluate((ids) => ids.filter((id) => window.GLProd.eng.cablephys.jackSide(window.__glStore().getState().file, window.__glStore().getState().file.ports[id]) === 'rear').length, ports.map((p) => p.id));
  const hits = await page.$$eval('.grf-jackhit', (x) => x.length);
  assert(hits === rear, `jacks drawn ${hits}, rear jacks ${rear}`);
  const cab = await page.evaluate((r) => { const F = window.__glStore().getState().file; const P = window.GLProd.eng.cablephys; const c = window.GLProd.eng.wiring.cablesForRack(F, r); return [...c.internal, ...c.external].filter((x) => [x.source_port_id, x.destination_port_id].some((id) => F.ports[id] && F.devices[F.ports[id].deviceId]?.rack?.rackId === r && P.jackSide(F, F.ports[id]) === 'rear')).length; }, R01.id);
  const drawn = await page.$$eval('.grf-cable', (x) => x.length);
  assert(drawn === cab, `cables drawn ${drawn}, rack has ${cab}`);
  assert(await page.$('.grf-cable[data-kind=tail]'), 'external cable should leave through the floor');
  assert(await page.$('.grf-flag'), 'wrap labels missing');
  await shot('real');
});

await check('F2-hover', 'Hovering a cable lights its whole path and dims the rest', async () => {
  const c = await page.evaluate(() => { const p = document.querySelector('.grf-cable[data-kind=tail] .grf-hit'); p.scrollIntoView({ block: 'center' }); const pt = p.getPointAtLength(p.getTotalLength() * 0.6); const m = p.getScreenCTM(); return { x: pt.x * m.a + pt.y * m.c + m.e, y: pt.x * m.b + pt.y * m.d + m.f }; });
  await page.mouse.move(c.x, c.y);
  await page.waitForTimeout(300);
  assert(await page.$('svg.grf[data-lit]'), 'no highlight');
  assert(await page.$('.grf-cable[data-dim]'), 'other cables not dimmed');
  assert(/→/.test(await page.textContent('.grf-hint')), 'path text missing');
  await shot('hover');
  await page.mouse.move(5, 5);
});

await check('F3-drag', 'Dragging from a free jack to a free jack opens the connection form with a suggested type and length', async () => {
  await dragBetween(jack('Server A', 'OUT 3'), jack('R01-PP01', 'Rear 03'));
  assert(await page.$('[role=dialog][aria-label="New connection"]'), 'connection form did not open');
  const spec = await page.inputValue('input[placeholder^="e.g. 3G-SDI"]');
  const len = await page.inputValue('input[type=number][step="0.1"]');
  assert(spec === '3G-SDI coax', 'spec ' + spec);
  assert(+len > 0, 'length ' + len);
  await page.click('button:has-text("Save connection")');
  await page.waitForTimeout(900);
  const f = await file();
  const c = Object.values(f.cables).find((x) => f.ports[x.source_port_id]?.label === 'OUT 3' && f.ports[x.destination_port_id]?.label === 'Rear 03');
  assert(c && c.cable_tag === 'R01-I-005', 'cable not created: ' + c?.cable_tag);
  await page.waitForTimeout(1200);
  await shot('new-cable');
});

await check('F4-repatch', 'Dragging a plug re-patches the cable to another jack', async () => {
  await dragBetween(jack('R01-PP01', 'Rear 03'), jack('R01-PP01', 'Rear 04'));
  const f = await file();
  const c = Object.values(f.cables).find((x) => x.cable_tag === 'R01-I-005');
  assert(f.ports[c.destination_port_id].label === 'Rear 04', 'not re-patched: ' + f.ports[c.destination_port_id].label);
  // reach limits and the too-short flag are covered by test/cablephys.test.js: GENLOCK keeps
  // cable lengths at 3 ft or more, which always reaches inside one rack.
});

await check('F5-jack', 'Clicking a jack opens the inspector: rename and tape carry into labels', async () => {
  await page.click(jack('Server A', 'OUT 4'));
  await page.waitForTimeout(300);
  assert(await page.$('.grf-insp'), 'inspector missing');
  await page.fill('input[aria-label="Jack name"]', 'PGM FEED');
  await page.press('input[aria-label="Jack name"]', 'Enter');
  await page.waitForTimeout(300);
  await page.click('[aria-label="Red tape"]');
  await page.waitForTimeout(300);
  const f = await file();
  const p = Object.values(f.ports).find((x) => x.label === 'PGM FEED');
  assert(p && p.tape === 'red', 'jack not renamed/taped: ' + JSON.stringify(p));
  assert(await page.$('[aria-label="Server A jack PGM FEED"]'), 'face does not show the new name');
  const lbl = await page.evaluate((pid) => { const F = window.__glStore().getState().file; const c = Object.values(F.cables).find((x) => x.source_port_id === pid || x.destination_port_id === pid); return c ? window.GLProd.eng.docs.cableLabel(F, c, c.source_port_id === pid ? 'A' : 'B').here : 'none'; }, p.id);
  if (lbl !== 'none') assert(/RED TAPE/.test(lbl), 'label: ' + lbl);
  await shot('inspector');
});

await check('F6-modes', 'Tidy dresses cables along the lacing channels; Simple shows the old elevation', async () => {
  await page.click('.grf-modes button:has-text("Tidy")');
  await page.waitForTimeout(500);
  const n = await page.$$eval('.grf-cable', (x) => x.length);
  assert(n > 0, 'no cables in tidy mode');
  await shot('tidy');
  await page.click('.grf-modes button:has-text("Simple")');
  await page.waitForTimeout(400);
  assert(await page.$('svg.gle-elev'), 'simple elevation missing');
  await page.click('.grf-modes button:has-text("Real")');
  await page.waitForTimeout(400);
});

await check('F7-spot', 'A port link opens the right face with that jack spotlighted', async () => {
  const f = await file();
  const ref = Object.values(f.ports).find((p) => f.devices[p.deviceId]?.label === 'Sync Gen');
  await go(`#/production/rack?r=${R02.id}&tab=rear&p=${ref.id}`);
  assert(await page.$('.grf-spot'), 'no spotlight');
  assert(await page.$('.grf-insp'), 'inspector not opened for the spotlighted jack');
  await shot('spotlight');
});

await check('F8-arrange', 'Arrange jacks: dragging a jack saves its position on the panel', async () => {
  await go(`#/production/rack?r=${R01.id}&tab=rear`);
  await page.check('text=Arrange jacks');
  const p = await centre(jack('Server B', 'LTC In'));
  await page.mouse.move(p.x, p.y);
  await page.mouse.down();
  await page.mouse.move(p.x - 120, p.y, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(500);
  const f = await file();
  const port = Object.values(f.ports).find((x) => x.label === 'LTC In' && f.devices[x.deviceId].label === 'Server B');
  assert(port.px != null && port.py != null, 'position not saved');
  await page.uncheck('text=Arrange jacks');
});

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} rack face e2e checks passed`);
process.exit(failed.length ? 1 : 0);
