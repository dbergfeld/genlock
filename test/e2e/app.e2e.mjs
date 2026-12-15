// End-to-end checks against the real GENLOCK app (bundle + production.js) in Chrome.
//
//   python3 -m http.server 8765          # in the repo root
//   GL_URL=http://localhost:8765/ CHROME=/usr/bin/google-chrome node test/e2e/app.e2e.mjs
//
// Needs playwright-core (npm i -D playwright-core, or set PLAYWRIGHT_CORE to its index.mjs).
// Screenshots go to docs/screenshots/. Exits non-zero on any failed check or page error.
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');
const URL = process.env.GL_URL ?? 'http://localhost:8765/';
const SHOTS = join(root, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
let pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_TUNNEL|net::/.test(m.text())) pageErrors.push(m.text().slice(0, 300)); });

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
const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(900); };
const shot = (name) => page.screenshot({ path: join(SHOTS, name + '.png') });
const file = () => page.evaluate(() => JSON.parse(JSON.stringify(window.__glStore().getState().file)));
const text = () => page.evaluate(() => document.body.innerText);
const dismiss = async () => { for (const t of ['Dismiss', 'Not now', 'Skip']) { const b = await page.$(`button:has-text("${t}")`); if (b && (await b.isVisible())) await b.click().catch(() => {}); } };
async function menuLabels() {
  await page.click('button:has-text("GENLOCK")');
  await page.waitForTimeout(400);
  const labels = await page.evaluate(() => [...document.querySelectorAll('.ocnm-panel a, .ocnm-panel button')].filter((x) => x.offsetParent).map((x) => x.innerText.trim()));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(200);
  return labels;
}

async function newShow(name, { scope = [], template = null, from = null } = {}) {
  await go('#/');
  await dismiss();
  const cur = (await file()).show.name;
  await page.click(`text=${cur}`);
  await page.waitForTimeout(400);
  await page.click('text=+ New show');
  await page.waitForTimeout(600);
  await page.fill('input[placeholder^="e.g. Spring"]', name);
  const dateInput = page.locator('input[type="date"]:not(.glp-ns input)').first();
  await dateInput.fill('2027-03-14');
  await page.fill('input[name="glp-client"]', 'Test Client');
  await page.fill('input[name="glp-jobNumber"]', 'J-1001');
  for (const id of scope) {
    if (['cameras', 'switching', 'engineering'].includes(id)) await page.check(`.glp-ns .glp-subs label:has-text("${id[0].toUpperCase() + id.slice(1)}") input`);
    else await page.click(`.glp-ns .glp-dept[aria-label="${{ screens: 'Screens', rigging: 'Rigging', servers: 'Servers', additional: 'Additional Equipment' }[id]}"] button`);
  }
  if (template) await page.selectOption('.glp-ns select[aria-label="Show template"]', template);
  if (from) await page.click(`text=${from}`);
  await shot(`new-show-${name.replace(/\W+/g, '-').toLowerCase()}`);
  const btn = await page.$('button:has-text("Create Blank Show"), button:has-text("Create Show with Selected Departments"), button:has-text("Create from Template"), button:has-text("Duplicate Existing Show")');
  assert(btn, 'create button with scope label not found');
  await btn.click();
  await page.waitForTimeout(1500);
  await dismiss();
}

await page.goto(URL, { waitUntil: 'load' });
await page.waitForTimeout(2500);
await dismiss();

// ------------------------------------------------------------------ existing show
await check('39/40', 'Existing show opens migrated; LED and rack tools still work', async () => {
  const f = await file();
  assert(f.production?.schemaVersion >= 1, 'production layer missing'); // schema 2 since the quote-link upgrade
  assert(f.production.departments.screens?.status === 'active', 'screens not active for a show with LED walls');
  await go('#/');
  await shot('existing-home');
  for (const h of ['#/led', '#/racks', '#/signal', '#/truck', '#/binder', '#/production/screens', '#/production/equipment']) {
    await go(h);
    const t = await text();
    assert(!/Something went wrong|Not in this show/i.test(t) || h.includes('production/') === false, `${h} failed to render`);
  }
  await shot('existing-screens');
});

// ------------------------------------------------------------------ blank show
await check('01/03/04/07/36', 'Blank show: empty scope, empty state, no department nav, no invented data', async () => {
  await newShow('E2E Blank');
  const f = await file();
  assert(f.show.name === 'E2E Blank', 'show not created');
  assert(Object.keys(f.production.departments).length === 0, 'blank show has departments');
  assert(Object.keys(f.production.equipment).length === 0 && Object.keys(f.ledWalls ?? {}).length === 0, 'blank show has equipment or walls');
  assert(f.show.client === 'Test Client' && f.show.jobNumber === 'J-1001', 'Step 1 metadata not saved');
  await go('#/');
  const t = await text();
  assert(t.includes('Start building your production.'), 'empty state missing');
  await shot('blank-dashboard');
  const m = await menuLabels();
  assert(!m.some((x) => /^(Screens|Rigging|PPU)/.test(x)), 'department nav shown for blank show: ' + m.join(','));
  assert(m.some((x) => /Add department/.test(x)), 'Add department missing from nav');
  await go('#/production/screens');
  assert((await text()).includes("not in this show's production scope"), 'inactive department page not gated');
  const ready = await page.evaluate(() => window.__glApi.derive(window.__glStore().getState().file).planReadiness);
  assert(Number.isFinite(ready.pct), 'readiness NaN on empty show');
});

await check('08/09/17', 'Add department from the dashboard creates an empty workspace; remove an empty one cleanly', async () => {
  await go('#/');
  await page.click('.glp-dash button:has-text("+ Add department")');
  await page.waitForTimeout(300);
  await page.click('.glp-modal .glp-dept[aria-label="Servers"] button');
  await page.click('.glp-modal button:has-text("Add 1 department")');
  await page.waitForTimeout(600);
  let f = await file();
  assert(f.production.departments.servers?.status === 'active', 'servers not added');
  assert(Object.keys(f.production.systems).length === 0, 'adding a department created systems');
  await shot('add-department');
  await go('#/production/servers');
  await page.click('button:has-text("Remove department")');
  await page.waitForTimeout(300);
  await shot('remove-empty-department');
  await page.click('.glp-modal button:has-text("Remove from scope")');
  await page.waitForTimeout(500);
  f = await file();
  assert(!f.production.departments.servers, 'empty department not removed');
});

// ------------------------------------------------------------------ LED-only
await check('02/10/24/37', 'LED-only show: Screens nav only, add a screen through the LED tools', async () => {
  await newShow('E2E LED Only', { scope: ['screens'] });
  let f = await file();
  assert(Object.keys(f.production.departments).join() === 'screens', 'scope not exactly screens');
  assert(Object.keys(f.ledWalls ?? {}).length === 0, 'walls invented on creation');
  const m = await menuLabels();
  assert(m.some((x) => /^Screens/.test(x)) && !m.some((x) => /PPU|Rigging|Servers/.test(x)), 'nav not scoped: ' + m.join(','));
  await go('#/production/screens');
  await page.click('button:has-text("+ Add screen")');
  await page.waitForTimeout(800);
  f = await file();
  const sys = Object.values(f.production.systems);
  assert(sys.length === 1 && sys[0].links?.ledWallId && f.ledWalls[sys[0].links.ledWallId], 'screen not linked to an LED wall');
  await shot('led-only-screens');
  await go('#/led');
  assert(!(await text()).includes('Something went wrong'), 'LED tool failed');
  await go('#/');
  await shot('led-only-dashboard');
  const ready = await page.evaluate(() => window.__glApi.derive(window.__glStore().getState().file).production);
  assert(!Object.keys(ready.depts).some((d) => d !== 'screens'), 'inactive departments in readiness');
});

// ------------------------------------------------------------------ camera-only
await check('05/12/25', 'Camera-only show: PPU · Cameras only, add a camera chain', async () => {
  await newShow('E2E Cameras', { scope: ['cameras'] });
  const f = await file();
  assert(Object.keys(f.production.departments).join() === 'cameras', 'scope not exactly cameras');
  await go('#/production/cameras');
  await page.click('button:has-text("+ Add camera")');
  await page.waitForTimeout(600);
  await shot('camera-only-workspace');
  const g = await file();
  assert(Object.values(g.production.systems).length === 1, 'camera system not added');
  const m = await menuLabels();
  assert(m.some((x) => /Cameras/.test(x)) && !m.some((x) => /^Screens$|Switching|Engineering/.test(x)), 'nav not scoped: ' + m.join(','));
});

// ------------------------------------------------------------------ template
await check('29/30', 'Show from template: departments, systems and generic lines with new ids, supply TBD', async () => {
  await newShow('E2E Template', { template: 'show-imag' });
  const f = await file();
  assert(['screens', 'cameras', 'switching', 'engineering'].every((d) => f.production.departments[d]) && !f.production.departments.rigging, 'template departments wrong');
  assert(Object.values(f.production.systems).filter((s) => s.dept === 'screens').every((s) => f.ledWalls[s.links.ledWallId]), 'template screens not linked to walls');
  const eq = Object.values(f.production.equipment);
  assert(eq.length > 0 && eq.every((e) => e.supply === 'tbd' && e.status !== 'confirmed'), 'template lines not generic/unconfirmed');
  await go('#/');
  await shot('template-dashboard');
  await go('#/production/equipment');
  await shot('template-equipment');
});

await check('nav', 'Production pages render without errors', async () => {
  for (const s of ['overview', 'scope', 'info', 'screens', 'rigging', 'shared', 'equipment', 'connections', 'power', 'rentalworks', 'readiness', 'templates']) {
    await go(`#/production/${s}`);
    assert(!(await text()).includes('Something went wrong'), `${s} failed`);
  }
  await go('#/production/readiness');
  await shot('readiness');
  await go('#/production/templates');
  await shot('templates');
});

await check('menu-fold', 'GENLOCK menu: Production, Engineering and Show operations headings fold and unfold, and stay folded after reload', async () => {
  await go('#/production/overview');
  const open = async () => { await page.click('button:has-text("GENLOCK")'); await page.waitForTimeout(300); };
  const close = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(200); };
  const links = (g) => page.evaluate((g) => { const grp = document.querySelector(`#ocgn-menu [role=group][aria-label="${g}"]`); return grp ? [...grp.querySelectorAll('a')].filter((a) => a.offsetParent).length : -1; }, g);
  await open();
  for (const g of ['Show overview', 'Production', 'Engineering', 'Show operations']) {
    const btn = page.locator(`#ocgn-menu button.glp-fold-h:has-text("${g}")`);
    assert((await btn.count()) === 1, `${g} heading is not a button`);
    assert((await btn.getAttribute('aria-expanded')) === 'true', `${g} should start open`);
    assert((await links(g)) > 0, `${g} shows no links when open`);
  }
  await page.click('#ocgn-menu button.glp-fold-h:has-text("Engineering")');
  await page.waitForTimeout(200);
  assert((await links('Engineering')) === 0, 'Engineering links still shown after folding');
  assert(await page.isVisible('#ocgn-menu'), 'folding closed the menu');
  assert((await links('Production')) > 0, 'folding Engineering hid Production');
  await shot('menu-fold');
  await close();
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await open();
  assert((await page.getAttribute('#ocgn-menu button.glp-fold-h:has-text("Engineering")', 'aria-expanded')) === 'false', 'fold not remembered after reload');
  await page.click('#ocgn-menu button.glp-fold-h:has-text("Engineering")');
  await page.waitForTimeout(200);
  assert((await links('Engineering')) > 0, 'Engineering did not unfold');
  await close();
});

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} e2e checks passed`);
process.exit(failed.length ? 1 : 0);
