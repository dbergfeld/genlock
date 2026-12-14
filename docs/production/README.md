# GENLOCK modular production (scope-driven shows)

Branch `modular-production-scope`. Baseline before any change: commit `4be9528` (repo v372, still the tip of `main`), kept as branch `baseline-v372-pre-modular` (and a local tag of the same name; tag pushes are refused from this environment).

## 1. Summary of changes

- A show now starts with an **empty production scope**. Departments (Screens, Rigging, PPU · Cameras / Switching / Engineering, Servers, Additional Equipment) are added on purpose, at creation or later, and nothing is created for a department that is not in scope.
- New-show dialog has **Step 1 · Show information** (client, location, show dates, load-in/out, project lead, job number, notes) and **Step 2 · Production scope** (department cards, nothing selected; PPU subsections chosen independently; optional show template with preview). The create button names what will happen: *Create Blank Show*, *Create Show with Selected Departments*, *Create from Template*, *Duplicate Existing Show*.
- **Navigation follows scope**: the GENLOCK menu is grouped into Show overview / Production / Show operations, lists only departments in scope, and always has *+ Add department*. Inactive department pages show a gate ("not in this show's production scope") with an Add button instead of an empty tool.
- **Home dashboard**: empty state "Start building your production." with Add Department / Apply Show Template / Add Standalone Equipment; otherwise one card per department (systems, items, completion %, outstanding, next item, Open department, Add system) and a summary strip (systems, items, company pull, confirmed, missing dependencies, unassigned, shared, release state).
- **Department workspaces** with systems (add, rename, duplicate, remove/archive, restore), per-system equipment in role tabs (Primary, Cable & Support, Accessories, Spares, Cases, Notes), calculators where the rules are known (camera chain, switching, servers primary/backup, rigging motor counts), connections, templates and dependency controls. Screens link each screen to a real GENLOCK LED wall and open the existing Design / Processing / Data / Power / Cable tools. Rigging is planning-only, records an approval reference and never invents structural numbers.
- **Central equipment registry**: one record per item with owner department/system, supply source (Company Inventory, Subrental, Client, Venue, Third-Party Vendor, TBD), status and origin. Shared items are counted once. Company pull = Company Inventory only. Calculated quantities merge by key on recalculation; manual overrides survive and are flagged when the calculation changes.
- **Readiness** counts only active departments (an LED-only or camera-only show can reach 100%; an empty show reports 0% without errors). Cross-department dependencies are outstanding / internal / external / not applicable and never add a department on their own.
- **Templates** at show, department, system and equipment level, built-in and saved-by-you, each applied as new independent records.
- **Equipment / exports**: consolidated, company pull, by department and unassigned views; CSV exports and a scope report that only include departments in scope.

## 2. Files

| Path | What |
|---|---|
| `src/production/registry.js` | Department registry (single place to add a department), supply sources, roles, plan-step rules |
| `src/production/model.js` | Versioned `file.production` layer, scope, systems, archive/restore, dependencies |
| `src/production/equipment.js` | Equipment registry, sharing, overrides, calculated merge, summaries |
| `src/production/connections.js` | Cross-department connections, rack/cable/case assignment |
| `src/production/calc.js` | Per-department calculators |
| `src/production/readiness.js` | Scope-aware readiness and plan filtering |
| `src/production/templates.js` | Built-in and user templates |
| `src/production/migrate.js` | Existing-show migration, legacy sync, re-identify on copy |
| `src/production/exports.js` | CSV and scope report |
| `src/production/index.js` | `GLProd` API and data hooks |
| `src/production/ui/*` | Production UI (React from the bundle; no extra runtime) |
| `production.js` | **Generated** by `npm run build`; loaded by `gl-connect.js` before `app.js` |
| `tools/apply-hooks.mjs` | Applies the 22 anchored hooks to `app.js` + loader hook to `gl-connect.js` |
| `tools/build.mjs` | esbuild bundle of `src/production` → `production.js` |
| `test/acceptance.test.js`, `test/helpers.js`, `test/fixtures/` | Domain acceptance tests (Node) |
| `test/e2e/app.e2e.mjs` | Real-app checks in Chrome; writes `docs/screenshots/` |
| `app.js`, `gl-connect.js` | Bundle and loader with hooks applied (nothing else changed) |

## 3. Data model

Everything new lives in `file.production` inside the existing show file. No database schema change.

```
production: {
  schemaVersion: 1,
  origin: 'blank' | 'scope' | 'template' | 'copy' | 'migration',
  departments: { [id]: { id, status: 'active'|'archived', addedAt, settings, migrated?, reviewed?, archive? } },
  systems:     { [id]: { id, dept, name, type, links: { ledWallId?, ledSystemId? }, config, outputs?, archived, origin } },
  equipment:   { [id]: { id, name, manufacturer, model, category, role, qty, override?, calcKey?, calcQty?,
                         ownerDept, ownerSystem, associated[], shared, supply, provider, status,
                         caseId?, rwRef?, origin, legacy?: { deviceId } } },
  connections: { [id]: { from: {dept, system|external}, to: {...}, signal, notes } },
  dependencies:{ [key]: { status: 'internal'|'external'|'na', provider?, notes? } },
  rackAssignments, caseAssignments, cableAssignments, packages, allocations,
  migration?: { at, fromFileVersion, report },
  log: [ { at, action, target } ]   // capped
}
```

Ownership values: a department id, `shared`, or `unassigned`. Existing GENLOCK collections (`ledWalls`, `devices`, `racks`, `cables`, `truck`, `binder`, `quoteImports`) are untouched and remain the source of truth for the tools that use them; production records link to them by id.

## 4. Migration

`iv()` (GENLOCK's normaliser, run on every load/import/open) calls `GLProd.hooks.iv`, which migrates once when `file.production` is missing:

- Departments are activated only where the show already has data: configured LED walls → Screens; rack `dept`, HR labels, LED cases → Screens; `rig` cases → Rigging; camera/switcher/router devices → the PPU subsection; server kit → Servers.
- One Screens system per configured wall (linked by `ledWallId`); one equipment record per device (qty 1, origin `migrated`, `legacy.deviceId`); power/distro → Shared; anything ambiguous → Unassigned (shown for review, never guessed).
- Migrated departments are flagged `migrated`. Their new checks are listed for review and **do not change the show's existing readiness** until someone presses *Mark reviewed* in the department.
- Migration works on a shallow copy, never mutates its input, is idempotent, and on any error leaves the show unchanged and logs it. Released binder snapshots and Supabase revisions are not touched.
- Goosemas result: Screens (3 screens + shared group, 27 items) and Rigging, 1 shared item, 0 unassigned, 46 cases, 339 quote lines reported.

## 5. How to add a department

1. Add an entry to `DEPARTMENTS` in `src/production/registry.js` (`id`, `name`, `color`, `systemNoun`, `systemTypes`, `equipmentCategories`, `links` to existing tools, `dependencies`, optional `parent` for a PPU subsection, optional `notice`).
2. Optional: a calculator in `calc.js` and `CALCS` wiring in `index.js`; a config panel case in `ui/workspace.js` (`ConfigPanel`).
3. Optional: department/system templates in `templates.js`; plan-step rules in `PLAN_STEP_RULES`.
4. `npm test && npm run build`. Navigation, dashboard card, gate, readiness, exports and the scope picker pick it up from the registry.

## 6. Bundle hooks

`app.js` has no source. `tools/apply-hooks.mjs` makes 22 exact-anchor replacements (each must match once, each marked `/*glp:<name>*/`, re-running is a no-op): `prelude` (hook caller + `window.__glApi`), `ts`, `es`, `iv`, `qd`, `guide`, `home-dashboard`, `home-cards`, `menu-sub`, `menu-groups-open/close`, `navsplit`, `route-gate`, `newshow-scope`, `newshow-label`, `newshow-after`, `tool-entry`, `tool-icon`, `tool-name`, `tool-order`, `tool-views`, `tool-routes`, plus `loader` in `gl-connect.js`. Every hook falls back to GENLOCK's original value if `production.js` is missing or throws. To carry this onto the newer claude.ai artifact bundle: `node tools/apply-hooks.mjs path/to/app.js path/to/gl-connect.js`; it stops on the first anchor that does not match.

## 7. Test results

`npm test` (Node, domain logic): **43/43 pass**. `npm run e2e` (real app in Chrome): **7/7 pass**.

| Spec scenario | Where | Result |
|---|---|---|
| 01 blank show, no departments/equipment | unit 01 + e2e | pass |
| 02 LED-only show | e2e LED-only, unit 28 | pass |
| 03/04 Step 1 info saved, empty state | e2e blank | pass |
| 05 camera-only | e2e camera-only, unit 28b | pass |
| 07 no department nav on blank show | e2e blank | pass |
| 08 standalone equipment / add department | unit 08b, e2e add-department | pass |
| 09 add department creates empty workspace | e2e | pass |
| 10 PPU alone selects nothing | unit | pass |
| 11 full production via template | unit 11 | pass |
| 12 add dept to populated show keeps data | unit 12 | pass |
| 13 archive / restore populated department | unit 13 | pass |
| 14/15 duplicate screen / camera chain | unit 14, 15 | pass |
| 16 duplicate show | unit 16 | pass |
| 17/18 shared counted once; empty dept removed cleanly | unit 17/18, e2e | pass |
| 19/20 external supply excluded from pull | unit 19/20 | pass |
| 21/22 templates (equipment/system/dept/show, user) | unit 21, 21b, 22, 22b | pass |
| 23/32 save/reopen keeps scope + connections | unit 23/32 | pass |
| 24/25 legacy Goosemas + camera + blank migrate | unit 24–24d, e2e existing | pass |
| 26 released revisions untouched | unit 26 | pass |
| 27/28 readiness scope, LED-only 100% | unit 27, 28 | pass |
| 29 server rack without PPU | unit 29 | pass |
| 30/31 overrides survive recalculation, no duplicates | unit 30/31 | pass |
| 33 RentalWorks | page renders quote rows by system | **partial**: no live RentalWorks/ops-confirm call was made |
| 34 permissions / crew view | not exercised | **not tested**: needs signed-in Supabase accounts; no access rules were changed |
| 35 empty scope, no NaN | unit 35, e2e | pass |
| 36 navigation | e2e | pass |
| 37 removal protects shared / confirmed | unit 37, 37b | pass |
| 38 equipment never activates a department; dependencies | unit 38, 38b | pass |
| 39 exports follow scope | unit 39 | pass |
| 40 existing LED and rack tools still work | e2e existing (LED, Racks, Cables, Truck, Binder) | pass |

Screenshots: `docs/screenshots/`.

## 8. Known limitations

- **The live claude.ai artifact is ahead of this repo** (v381 vs v372). This branch is built on the repo's v372 bundle. To ship on v381, run `tools/apply-hooks.mjs` against the v381 `app.js`; any anchor that changed will stop the script and need a one-line update.
- GENLOCK's own workbook/PDF exports (binder, xlsx) are not yet scope-filtered; the new CSV and scope report are.
- Power summary is an estimate (profile max watts × qty plus the LED power plan); circuits stay in the LED power plan / Distro tools.
- Supabase sync, sharing/permissions, crew view and ops-confirm were not exercised against live services in this environment.
- Narrow screens: the Production section bar keeps four tabs and moves the rest under *More*; widths below ~1100 px were not reviewed.

## 9. Database migration

None. The production layer is stored inside the existing show `file` JSON that Supabase already saves; no tables, policies or functions change.

## 10. Rollback

- Code: deploy branch `baseline-v372-pre-modular` (commit `4be9528`) (restores `app.js` and `gl-connect.js`). The data hooks fall back to GENLOCK's original values if `production.js` fails, but the menu entry and routes for Production are in `app.js`, so a clean rollback means restoring both files, not only dropping `production.js`.
- Data: `file.production` is additive. The old normaliser chain spreads the file (`{...e, ...}`), so the field is carried through and ignored; legacy collections were never rewritten, so a show saved by the new build opens in the old one.

## 11. Local testing

```
npm install            # esbuild
npm test               # domain acceptance tests
npm run build          # src/production -> production.js
python3 -m http.server 8765
GL_URL=http://localhost:8765/ npm run e2e   # needs playwright-core and Chrome
```

## 12. Deployment (needs Dave's go-ahead)

1. Review the branch / PR. 2. `npm test && npm run build`, confirm `production.js` is committed. 3. Merge to `main` (GitHub Pages serves `main` root, so the merge is the deploy). 4. For the claude.ai artifact: apply hooks to the v381 bundle, add `production.js`, and publish as a **new version** only when approved. 5. Smoke test: open an existing show, check Home, Screens, Racks; create a blank show.
