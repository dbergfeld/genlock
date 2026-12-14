# GENLOCK engineering update: implementation checklist

This is the persistent checklist for the rack, cabling and documentation spec (sections 01–22).
Update it in the same commit as the work. A line is only ticked once it has been tested;
the test that covers it is named in brackets.

Status key: `[x]` done and tested · `[~]` partly done (what is missing is noted) · `[ ]` not started.

App version: `GENLOCK v372 · production/engineering 2.0.0-alpha.1` (see `src/production/version.js`).
Branch: `claude/project-thread-97sshp`, built on `modular-production-scope`. Not merged or deployed.

## Phase 1: Audit, stability, data model (spec 01, 02, 15, 16, 19)

- [x] Reported bug: startup crash `Cannot read properties of undefined (reading 'L'/'W')`. Confirmed: an unknown
      truck size (for example `t48`) or a missing collection in a saved show crashed readiness on every page and every
      reload, because zustand only runs the normaliser when the saved version is older. Fixed by a load-time repair
      in `iv()` and by normalising on rehydrate. The original values are kept (`truck.unknownTruck`) and every repair
      is listed in `appMeta.repairs` and on the Revisions page. [eng E01–E03, e2e P1-repair, fuzz of 13 damage cases]
- [x] Reported bug: Crew View routed to `/crew` and rendered NOT FOUND under the overlay. Fixed with a `crew/*` route. [e2e P1-crew]
- [x] Reported bug: PM view opened the Roles guide. It now opens a PM workspace (`/production/pm`) with readiness,
      blocking findings, field reports, routing requests and open issues. [e2e P1-pm]
- [x] Misleading readiness: the header said "100% of plan checklist done" while engineering had open problems. The header
      now shows `Plan N%` and a separate `Eng · N blocking / warnings / unverified` link to Validation. Readiness is split
      into 11 categories (spec 16). [eng E15, e2e P1-header]
- [~] Hosted vs exported differences. Investigated: both use the hash router; differences are the download bridge
      (claude.ai `window.claude` vs an anchor download), the storage backend, and the bundle version (the hosted artifact
      is v381, this repo is v372). The v381 bundle could not be pulled into this environment, so the hooks have not been
      run against it yet. `tools/apply-hooks.mjs` is anchored and idempotent and reports any hook that does not apply.
- [x] Backward-compatible migration: `file.engineering` is added, nothing is removed or renamed; legacy fields are untouched
      and running the normaliser twice changes nothing. [eng E04, acceptance 26]
- [x] Never auto-delete or replace shows: the demo opens as a new library entry; the open show is saved first. [e2e P1-demo]
- [x] Issued revisions are append-only and never edited; compare lists changes since a revision. [eng E16, e2e P1-revisions]
- [x] Visible app version and change history (PM workspace footer, Revisions page).
- [x] Unified records: definitions (`gearProfiles`), instances (`devices`), ports, connections (`cables`) and racks are the
      existing collections with persistent ids. No second copy was introduced. Internal vs external is derived from the
      two ends, never stored twice.
- [x] Naming rules: R01, R01-PP01, R01-I-001, C-101, L-001, CASE-001, SIG-001, configurable per show. [eng E05, E07]
- [x] Validation with Critical / Blocking / Warning / Information / Unverified; every finding has why, action and a link. [eng E14, e2e P1-validation]
- [x] Navigation: Engineering group in the menu (PM workspace, Rack builder, Show cabling, Signal trace, Validation, Revisions).

## Phase 2: Universal "+ Add to show" (spec 03)

- [ ] Equipment library picker (definitions with ports, weight and power where known; unknown stays blank and flagged)
- [ ] Place in venue
- [ ] Saved packages
- [ ] Copy from another show (new ids, nothing linked back)
- [ ] Import (CSV / JSON) with a preview and no silent overwrite
- [~] Rack templates: save a rack as a template and add it to any show with new ids and renumbered internal cables. [eng E17]

## Phase 3: Rack builder, internal wiring, patch panels (spec 04, 05, 06)

- [x] Rack workspace with tabs: overview, front, rear, internal wiring, patch panels, external, power, network, inventory,
      documentation, verification, revisions. [e2e P1-wire screenshots]
- [x] Rack elevation with drag to move; overlap and overflow refused and flagged. [eng E18]
- [x] Device actions: rename, flip, duplicate, unrack, replace (keeps cabled ports by label), create ports from definition.
- [x] Internal wiring: click or drag port to port, next id suggested (R01-I-005), type/length/signal recorded; filters by
      signal, selected device, unresolved, unverified. [e2e P1-wire]
- [x] Refuses an occupied port, in→in, out→out; warns on connector or signal mismatch. [eng E11]
- [x] Delete shows the impact and needs confirmation when other records depend on it. [eng E12]
- [x] Patch panel designer: positions, connector, explicit front→rear mapping per connector (thru, crossed, breakout,
      front-only, blank), swap, termination schedule, SVG drawing, CSV and ID strip. [eng E10, e2e P1-patch]
- [x] Legacy Racks › Patch panels still renders; designer panels appear there too.
- [~] Power and network tabs read definitions; unknown figures are marked, not invented. Circuit assignment stays in the
      existing LED power / distro tools.

## Phase 4: External cabling, signal flow, trace (spec 07, 08, 09)

- [~] Show cabling board: racks as groups, click or drag between racks; external ids C-101…. Renders without errors; the
      click-to-connect path has not yet had its own browser test.
- [~] Assisted auto-patching: proposes free patch-panel fronts first, nothing is written until the plan is accepted.
      Written; no automated test yet.
- [x] End-to-end trace: through patch panels, device internal links and configured switcher routes; loop detection;
      upstream and downstream; length and verification summary; unknowns listed as assumptions. [eng E08, E09, e2e P1-trace]
- [ ] Signal flow canvas (spec 08)

## Phase 5: Venue routing, looms, cases, truck (spec 10, 11, 12)

- [ ] Venue cable routing and length calculation
- [ ] Loom / multicore builder. Rule from Dave: when XD boxes are wall-mounted, all etherCON data cables on one XD are one
      loom; naming or casing one cable must link every cable in that XD's loom to the same loom and case.
- [~] Cases and truck: readiness reads `case_id`, loom membership and the truck layout; no new case UI yet.
- Rule from Dave for venue placement: a middle-of-room stage and its screens sit in the middle of the whole arena, and
  screens face out toward the seats.

## Phase 6: Labels, documentation, exports, revisions (spec 13, 17)

- [~] Rack package exports: HTML document with show, title, revision, date and "Page n of N"; XLSX; CSV internal and
      external; SVG elevations; ZIP. Patch panel SVG, CSV and ID strip. (Generated in the browser; checked by unit tests of
      the writers; print layout not yet reviewed on paper.)
- [ ] Labels with optional QR
- [ ] Show-wide export center and PDF (the HTML document prints to PDF from the browser today)
- [x] Frozen revisions with comparison. [eng E16, e2e P1-revisions]

## Phase 7: Crew mobile view (spec 14)

- [~] Workflow data: PLANNED → ASSIGNED → PACKED → PULLED → PATCHED → TESTED → VERIFIED → STRUCK → RETURNED with history,
      mapped to the existing `deployment_status`; field issue reports reach the PM workspace for accept/reject. [eng E13]
- [ ] Crew patch screen on phones using that workflow

## Phase 8: Demo show and acceptance (spec 20)

- [x] Demo show as a separate library entry (`DEMO · Engineering sample`), generic definitions with blank weight and power
      marked unverified. [e2e P1-demo]
- [ ] 20-step acceptance workflow, scripted end to end

## Tests

- `npm test`: 62 unit tests (19 engineering, 43 existing).
- `npm run e2e`: 7 existing browser checks.
- `npm run e2e:eng`: 10 engineering browser checks.
