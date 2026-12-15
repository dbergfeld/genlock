// Trello shortcuts in the real app: menu group, section button, a button on each check, the
// draft dialog (copy-draft mode), recipes, workflow-card links, and the existing shortcuts.
//
//   python3 -m http.server 8765    # in the repo root
//   PLAYWRIGHT_CORE=…/playwright-core/index.mjs node test/e2e/trello.e2e.mjs
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const pw = await import(process.env.PLAYWRIGHT_CORE ? pathToFileURL(process.env.PLAYWRIGHT_CORE).href : 'playwright-core');
const URL = process.env.GL_URL ?? 'http://localhost:8765/';
const SHOTS = join(root, 'docs', 'screenshots');
mkdirSync(SHOTS, { recursive: true });
const BOARD = 'https://trello.com/b/c6OBa1V9/genlock-show-build';

const browser = await pw.chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new globalThis.URL(URL).origin });
await ctx.route(/trello\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: '<title>Trello stand-in</title>' }));
const page = await ctx.newPage();
let pageErrors = [];
page.on('pageerror', (e) => pageErrors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error' && !/Failed to load resource|ERR_TUNNEL|net::/.test(m.text())) pageErrors.push(m.text().slice(0, 300)); });
page.on('dialog', (d) => { pageErrors.push(`browser dialog: ${d.message()}`); d.dismiss(); });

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
    console.log(`FAIL ${id} ${name}\n     ${e.message.split('\n')[0]}`);
    await page.screenshot({ path: join(SHOTS, `trello-fail-${id}.png`) }).catch(() => {});
    await page.keyboard.press('Escape').catch(() => {});
  }
}
const assert = (c, msg) => { if (!c) throw new Error(msg); };
const go = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(900); };
const shot = (name) => page.screenshot({ path: join(SHOTS, name + '.png') });
const fileJson = () => page.evaluate(() => JSON.stringify(window.__glStore().getState().file));
const diff = (a, b) => { const A = JSON.parse(a), B = JSON.parse(b); return Object.keys({ ...A, ...B }).filter((k) => JSON.stringify(A[k]) !== JSON.stringify(B[k])); };
const clip = () => page.evaluate(() => navigator.clipboard.readText());
const popup = async (fn) => { const [p] = await Promise.all([ctx.waitForEvent('page', { timeout: 5000 }), fn()]); const u = p.url(); await p.close(); return u; };
const menu = async () => { await page.click('button.ocgn-menu, button:has-text("GENLOCK")'); await page.waitForTimeout(300); };
const menuItem = (label) => page.locator(`#ocgn-menu [role=group][aria-label="Trello"] a:has-text("${label}")`);
const dlg = '.glp-trello';

await page.goto(URL, { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);

await check('TR1', 'GENLOCK menu has a Trello group; "Open GENLOCK Show Build board" opens the board', async () => {
  await go('#/led/wall');
  await menu();
  const labels = await page.$$eval('#ocgn-menu [role=group][aria-label="Trello"] a', (a) => a.map((x) => x.textContent.trim()));
  for (const l of ['Open GENLOCK Show Build board', 'Open the relevant workflow card', 'Create Trello follow-up from this item', 'Copy Trello card draft', 'Save as configuration recipe', 'Link workflow cards']) assert(labels.some((x) => x.startsWith(l)), `missing menu item ${l}: ${labels}`);
  await shot('trello-menu');
  const u = await popup(() => menuItem('Open GENLOCK Show Build board').click());
  assert(u === BOARD, `opened ${u}`);
});

await check('TR2', 'Section button on Screens opens the dialog in copy-draft mode, mapped to "LED screens"; the board opens to pick it', async () => {
  await go('#/led/wall');
  await page.click('button.glp-trello-ic');
  await page.waitForSelector(dlg);
  const t = await page.innerText(dlg);
  assert(/Copy-draft mode/.test(t) && /never creates cards/.test(t), 'copy-draft mode not stated');
  assert((await page.inputValue(`${dlg} select[aria-label="Workflow card"]`)) === 'screens', 'not mapped to LED screens');
  assert(/Open board to pick "LED screens"/.test(t), 'board fallback not named');
  const u = await popup(() => page.click(`${dlg} footer button:has-text("Open board to pick")`));
  assert(u === BOARD, `opened ${u}`);
  await page.keyboard.press('Escape');
});

await check('TR3', 'A check on Home gets a Trello button; the draft has show, revision, discipline, status, record id and GENLOCK link; copy works and the show is unchanged', async () => {
  await go('#/');
  const before = await fileJson();
  const btn = page.locator('.ocht-list button.glp-trello-btn').first();
  assert(await btn.count(), 'no Trello button on Home top issues');
  await btn.click();
  await page.waitForSelector(dlg);
  const body = await page.inputValue(`${dlg} textarea`);
  for (const re of [/DRAFT follow-up from GENLOCK/, /\*\*Show:\*\* Goosemas 2026/, /\*\*Revision:\*\*/, /\*\*Discipline:\*\* \S/, /\*\*Status:\*\* (Blocks|Warning)/, /\*\*GENLOCK record:\*\* \S/, /\*\*GENLOCK link:\*\* http:\/\/localhost:8765\/#\//, /\*\*Expected result\*\*/]) assert(re.test(body), `draft missing ${re}`);
  await page.fill(`${dlg} input >> nth=0`, 'Edited title for review');
  await page.click(`${dlg} button:has-text("Copy Trello card draft")`);
  await page.waitForTimeout(300);
  const c = await clip();
  assert(c.startsWith('Edited title for review\n'), 'copied text does not carry the edited title');
  assert(/Draft copied/.test(await page.innerText(dlg)) && /Nothing was created in Trello/.test(await page.innerText(dlg)), 'no honest copy message');
  await shot('trello-followup');
  await page.keyboard.press('Escape');
  { const now = await fileJson(); assert(now === before, `show data changed: ${diff(before, now)}`); }
});

await check('TR4', 'Next actions and the binder pending checks carry the same button', async () => {
  await go('#/');
  // Next actions starts folded on Home (it repeats Top issues); open it first
  const fold = page.locator('section.ochr h3 button.octog');
  if (await fold.count() && (await fold.getAttribute('aria-expanded')) !== 'true') { await fold.click(); await page.waitForTimeout(300); }
  const n = await page.locator('.ochr-list button.glp-trello-btn').count();
  assert(n > 3, `only ${n} Trello buttons on Home`);
  await go('#/binder');
  const b = await page.locator('button.glp-trello-btn').count();
  assert(b > 0, 'no Trello button in the show binder');
});

await check('TR5', 'Recipe from a screen lists cabinet, grid, pixel canvas, processor/output, XD placement, power/data; nothing in the show changes', async () => {
  await go('#/led/wall');
  const before = await fileJson();
  await menu();
  await menuItem('Save as configuration recipe').click();
  await page.waitForSelector(dlg);
  const opts = await page.$$eval(`${dlg} select[aria-label="Record"] option`, (o) => o.map((x) => x.textContent));
  assert(opts.some((x) => x.startsWith('Screen · ')) && opts.some((x) => x.startsWith('Rack · ')), `recipe sources: ${opts}`);
  const screen = await page.$eval(`${dlg} select[aria-label="Record"]`, (s) => [...s.options].find((o) => o.textContent === 'Screen · UPSTAGE').value);
  await page.selectOption(`${dlg} select[aria-label="Record"]`, screen);
  await page.fill(`${dlg} input[placeholder="Who owns this recipe"]`, 'LED lead');
  await page.waitForTimeout(200);
  const body = await page.inputValue(`${dlg} textarea`);
  for (const re of [/DRAFT configuration recipe/, /not an active GENLOCK configuration/, /Cabinet model: ROE Vanish V8T/, /Grid: 17 × 8/, /Pixel canvas: 1904 × 896 px/, /Processor \/ output allocation: /, /XD placement: XD 1/, /Power: \d+ circuits/, /\*\*Owner:\*\* LED lead/, /\*\*Approval:\*\*/]) assert(re.test(body), `recipe missing ${re}`);
  await shot('trello-recipe');
  for (const o of opts.slice(0, 12)) { const v = await page.$eval(`${dlg} select[aria-label="Record"]`, (s, t) => [...s.options].find((x) => x.textContent === t).value, o); await page.selectOption(`${dlg} select[aria-label="Record"]`, v); await page.waitForTimeout(80); assert((await page.inputValue(`${dlg} textarea`)).length > 50, `empty recipe for ${o}`); }
  await page.keyboard.press('Escape');
  { const now = await fileJson(); assert(now === before, `show data changed: ${diff(before, now)}`); }
});

await check('TR6', 'Linking a workflow card: a bad link is refused; a good one makes "Open the relevant workflow card" open it directly', async () => {
  await go('#/led/wall');
  await menu();
  await menuItem('Link workflow cards').click();
  await page.waitForSelector(dlg);
  const input = page.locator(`${dlg} label:has-text("LED screens") input`);
  await input.fill('https://example.com/c/nope');
  await page.click(`${dlg} button:has-text("Save card links")`);
  assert(/Not a Trello card link: LED screens/.test(await page.innerText(dlg)), 'bad link accepted');
  await input.fill('https://trello.com/c/AbCd1234/3-led-screens');
  await page.click(`${dlg} button:has-text("Save card links")`);
  assert(/1 of 9 workflow cards link directly/.test(await page.innerText(dlg)), 'not saved');
  await page.keyboard.press('Escape');
  await menu();
  const u = await popup(() => menuItem('Open the relevant workflow card').click());
  assert(u === 'https://trello.com/c/AbCd1234/3-led-screens', `opened ${u}`);
  await go('#/truck');
  await menu();
  const u2 = await popup(() => menuItem('Open the relevant workflow card').click());
  assert(u2 === BOARD, `unlinked card should open the board, opened ${u2}`);
});

await check('TR7', 'Recording the card a person created: GENLOCK points to it and warns before a duplicate draft', async () => {
  await go('#/');
  const before = await fileJson();
  await page.locator('.ocht-list button.glp-trello-btn').first().click();
  await page.waitForSelector(dlg);
  await page.fill(`${dlg} input[placeholder="https://trello.com/c/…"]`, 'https://trello.com/c/ZyXw9876/44-follow-up');
  await page.click(`${dlg} button:has-text("Save card link")`);
  await page.keyboard.press('Escape');
  await page.locator('.ocht-list button.glp-trello-btn').first().click();
  await page.waitForSelector(dlg);
  assert(/already has a Trello card/.test(await page.innerText(dlg)), 'no duplicate warning');
  await page.keyboard.press('Escape');
  { const now = await fileJson(); assert(now === before, `show data changed: ${diff(before, now)}`); }
  const stored = await page.evaluate(() => Object.keys(localStorage).filter((k) => /trello/i.test(k)).map((k) => localStorage.getItem(k)).join(' '));
  assert(!/token|secret|key=/i.test(stored), 'something credential-like stored');
});

await check('TR8', 'Menu "Copy Trello card draft" copies a labelled draft of the current page', async () => {
  await go('#/truck');
  await page.evaluate(() => navigator.clipboard.writeText(''));
  await menu();
  await menuItem('Copy Trello card draft').click();
  await page.waitForTimeout(400);
  const c = await clip();
  assert(/DRAFT follow-up from GENLOCK/.test(c) && /\*\*Discipline:\*\* Truck pack/.test(c) && /#\/truck/.test(c), `clipboard: ${c.slice(0, 200)}`);
});

await check('TR9', 'Existing shortcuts still work: ⌘K search, ⌘J Ask Vera, ⌘⇧E Show Equipment', async () => {
  await go('#/led/wall');
  const ui = () => page.evaluate(() => { const s = window.__glApi.uiStore.getState(); return { p: s.veraOpen && s.ocMode === 'search', v: s.veraOpen && s.ocMode === 'ask', e: document.documentElement.hasAttribute('data-oceq') }; });
  await page.locator('main, body').first().click({ position: { x: 700, y: 600 } }).catch(() => {});
  await page.keyboard.press('Control+k'); await page.waitForTimeout(300);
  assert((await ui()).p, '⌘K did not open search');
  await page.keyboard.press('Control+j'); await page.waitForTimeout(300);
  assert((await ui()).v, '⌘J did not open Ask Vera');
  await page.keyboard.press('Control+j'); await page.waitForTimeout(200);
  await page.keyboard.press('Control+Shift+E'); await page.waitForTimeout(400);
  assert((await ui()).e, '⌘⇧E did not open Show Equipment');
  await page.keyboard.press('Control+Shift+E'); await page.waitForTimeout(300);
  assert(!(await ui()).e, '⌘⇧E did not close Show Equipment');
});

await browser.close();
const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} Trello e2e checks passed`);
process.exit(failed.length ? 1 : 0);
