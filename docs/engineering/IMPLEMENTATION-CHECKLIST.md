# GENLOCK engineering update: implementation checklist

This is the persistent checklist for the rack, cabling and documentation spec (sections 01–22).
Update it in the same commit as the work. A line is only ticked once it has been tested;
the test that covers it is named in brackets.

Status key: `[x]` done and tested · `[~]` partly done (what is missing is noted) · `[ ]` not started.

App version: `GENLOCK v372 · production/engineering 2.0.0-alpha.4` (see `src/production/version.js`).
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

One page, `/production/add`, reached from "+ Add" in the header, "+ Add equipment" on every rack and the
Engineering menu. All five ways run through one engine (`src/production/eng/addto.js`), so the rules are the same:
new ids for everything, nothing already in the show is overwritten (a name in use gets a number; an existing
definition with the same id is kept and reported), and unknown specs stay unknown.

- [x] Equipment library: the app's own gear library (202 definitions) plus this show's definitions; search, category,
      rack-mount filter; power, weight, RU and port count shown, with "unknown" and "estimated" called out; quantity,
      rack, U, side, zone and name; overflow goes in unracked with a note; gear that is not rack-mounted is refused in
      a rack. [addto A01–A03, e2e P2-library]
- [x] Place in venue: lists the racks, cameras and screens not yet in the room, from the app's own venue list, and places
      them with the app's own placement (starting spot or a chosen zone). Loose gear gets a zone. The library tab can place
      on add. [addto A10, e2e P2-venue]
- [x] Saved packages: save racks (with panels and internal wiring) and loose gear as a package in this browser's library;
      connections between items in the package are kept; add to any show with new ids and renumbered cable IDs
      (R0x-I-…, C-1xx); download as JSON. Old rack templates appear as one-rack packages. [addto A04–A06, e2e P2-packages]
- [x] Copy from another show: pick a saved show, tick racks and loose gear, copy with new ids; the other show is not
      changed and nothing stays linked. [addto A07, e2e P2-copy]
- [x] Import: CSV (name, model, qty, rack, ru, side, zone, label, definition id) or JSON (package, rack template, show
      file). Preview first; per row the matched definition (by id, model, then exact name, never fuzzy), the rack, and
      what will happen; pick another definition or skip a row. Unmatched rows become unverified placeholder definitions
      with no ports, RU, weight or power. A show file is never opened or replaced; its equipment is added. [addto A08–A09, e2e P2-import]
- Limits: packages live in this browser (download/import to move them); LED walls, venue pieces and binder pages are
  not part of packages or copies (Screens and Venue tools own those); the app's older RGO rack templates are separate.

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
- [x] Power tab: each device's supplies (from the definition's PSU row, or set) fed A/B from a PDU/UPS outlet or a named
      venue circuit; outlet clashes and self-feeds refused; PDU rating, voltage and outlet count entered by the user;
      load in W, A and % with each supply counted at full wattage (stated); unknown wattage is counted and makes the %
      a minimum ("≥"), never guessed; passive gear (patch panels, blanks) is not asked for a feed. Show distro and LED
      circuits stay in the existing Distro and LED power tools. [rackpower R01–R04, e2e P3-power]
- [x] Network tab: every network port in the rack with IP, VLAN, hostname, its cable and what it lands on; invalid IPv4,
      VLAN outside 1–4094 and duplicate IPs flagged in the tab and in Validation; whole-show IP plan CSV. [rackpower R05, e2e P3-network]
- [x] Validation rules added: power-feed, power-b (dual supply single-fed), power-same (A and B on one PDU), power-outlet
      (critical), power-over (blocking), power-80, power-rating and power-w (unverified), ip-dup (critical), ip-bad, vlan-bad.
      Power rules only start once feeds are being planned in that rack, so untouched shows are not flooded.
- [x] No browser pop-ups: save-as-template and failed-verification notes are inline forms. [e2e P3-inline]
- [x] Wiring canvas labels avoid port chips and each other on busy racks.
- Found, not changed (bundle data): the app library's "Power Distribution Unit (PDU)" definition lists a SMPTE port and no
  outlets; the PDU's outlet count is entered in the Power tab instead.

## Phase 4: External cabling, signal flow, trace (spec 07, 08, 09)

- [x] Show cabling board: racks as groups (collapse/expand), click or drag a connector on one rack then one on another;
      the connection form suggests the next external ID (C-1xx) and runs the same checks as everywhere else. [e2e P4-cabling]
- [x] Assisted auto-patching: proposes free patch-panel fronts first (positions already wired inside the rack first), can
      reserve spares, writes nothing until committed, and a second commit of the same plan is refused because the ports are
      taken. [flow F06, e2e P4-autopatch]
- [x] Signal flow canvas (`/production/flow`): devices left to right by signal order (longest path from sources, loop-safe),
      edges from the same connection records; patch panels passed through by default so a run reads Server A → Switcher
      "R01-I-001 + C-101 + R02-I-001 via R01-PP01, R02-PP01"; a panel position with nothing behind it is drawn as an open
      dotted run to the panel; more than two parallel runs of one signal are drawn as one bundle; power cables hidden unless
      ticked; filters by signal and rack; click a box to highlight its connections; click or Enter on a line opens the trace;
      drag boxes to arrange (saved in `engineering.layouts.flow`, Auto-arrange resets); SVG export. [flow F01–F05, e2e P4-flow]
- [x] End-to-end trace: through patch panels, device internal links and configured switcher routes; loop detection;
      upstream and downstream; length and verification summary; unknowns listed as assumptions. [eng E08, E09, e2e P1-trace]
- [x] Export names: characters browsers reject (for example "·") are replaced so files keep their names. [flow F07]
- Limits: the canvas lays out by signal order, not by physical location (the Venue tool owns that); routes through a
  switcher are shown as the device, and the trace shows the crosspoint.

## Phase 5: Venue routing, looms, cases, truck (spec 10, 11, 12)

Page: `/production/looms` (Engineering › Routing, looms & cases), three tabs. Built on the app's own records: venue pieces,
`file.looms` (the loom worksheets), `venue.loomRoutes`, `truck.cases` and truck layouts. Nothing is duplicated.

- [x] Venue routing and length: each end is found in the venue plan (its rack's piece, its own piece, its screen, or its
      zone as a marked estimate); route = up/down at each end + floor or overhead path through drawn waypoints (3D, feet);
      need = route + slack % + 5 ft service loop each end, rounded up; suggested stock from the same stock tables as the
      loom worksheet. Source order: measured on site > loom route (from the worksheet) > drawn route > estimate (one
      corner along the floor). [looms V01, V02]
- [x] Never silently overwritten: the page proposes only; Apply writes only ticked rows, records `route_need_ft`, sets a
      stock length only when the cable has none or is too short, never shortens, skips locked lengths, logs before → after;
      estimates stay Unverified; a loom member's stock is written to the loom worksheet too so they agree. LED runs from
      the LED plan are read-only here (the venue cable plan owns them). [looms V03, e2e P5-routing]
- [x] Draw a route: click waypoints on a small top-down plan, floor/overhead with trim height, slack %, on-site measured
      length, lock a length; CSV of the length plan. [e2e P5-routing]
- [x] Loom builder: new loom from ticked cables (next code L-001 from the naming rules), add/move/remove, rename (code fixed
      once sheets are issued), delete only if never issued, member codes {loom}-{n:2} assigned once and never renumbered,
      case per loom; the same loom opens on the loom worksheet for route, stock and issued sheets. [looms L01, L02, e2e P5-looms]
- [x] Dave's XD rule: wall-mounted XD (profile or name "XD", not in a rack, mount wall) — all its etherCON/RJ45 data
      outputs are one group. Ticking, looming, casing or removing one cable does it for the whole XD; looms are scoped to
      the XD; validation: XD split across looms = Blocking, partly loomed = Warning, cases differ = Warning; "Apply XD rule"
      fixes it show-wide. The demo show has a wall XD with four runs. [looms L01, L03, e2e P5-looms]
- [x] Cases and truck: cable cases are added to the Truck pack's own case list (size typed in, or the app's caddy size;
      never guessed), cables go in cases (loom members follow their loom's case), each case shows its truck / stack / level
      from the truck layouts (main and fleet), empty layer-made cases can be deleted only when not on a truck, pack list CSV.
      Packing onto the truck stays in Truck pack; nothing is placed automatically. [looms K01, K02, e2e P5-cases]
- Venue placement rule from Dave (centre stage and screens mid-arena, screens facing the seats) belongs to the Venue
  tool's placement, which this phase does not change.
- Limits: the mini plan ignores piece rotation and draws footprints only; the route is a polyline, not snapped to truss or
  cable paths; zone positions are estimates until the piece is placed; cables in LED-plan looms keep their worksheet as
  the single place for stock.

## Phase 6: Labels, documentation, exports, revisions (spec 13, 17)

Page: `/production/exports` (Engineering › Exports & labels). Scan page: `/production/scan?s=<show>&c=<code>`.

- [x] Real PDF, not only browser print: a small built-in PDF writer (standard fonts, vector drawing). Tables wrap instead of
      cutting text, headers repeat on continued pages, every page has show, title, revision and "Page n of N"; the
      cross-reference table is checked and text is read back with pdftotext in the tests. [exports X02]
- [x] Show engineering package: summary, validation findings, external and internal cable schedules, loom schedule,
      lengths from venue routes, cases and truck, every patch panel's termination schedule, inventory, network, revision
      history. PDF, and HTML (adds rack elevations) for browser print. [exports X06, e2e P6-exports]
- [x] Workbook (XLSX, 11 sheets), CSV schedules (external, looms, pack list, lengths), engineering data JSON (the
      records, no derived data, no log), and one ZIP with all of it plus labels and SVG drawings of every rack and panel.
- [x] Revision stamp on every file and page: "Rev N" when nothing changed since it was issued, "Rev N + n unissued
      change(s)" and DRAFT otherwise, "Not issued (working copy)" before any issue; file names carry the same tag. The
      rack packages use the same rule. [exports X05]
- [x] Issued revisions stay frozen; the cable schedule of any issued revision exports from its snapshot (CSV/PDF), so a
      later edit never changes what was issued. [exports X05, e2e P6-labels]
- [x] Labels: cable ends (A/B with HERE/TO, signal, length, loom), loom ends, loom legs (L-001-01…), cases (looms,
      truck/stack/level, dept), racks. Layouts: Letter sheet of 30 (2.625 × 1 in, Avery 5160/8160 size), 2 × 1 in roll,
      4 × 2 in roll; PDF, HTML (print) and CSV for label-printer software; filter by code. Long lines shrink to 4.5 pt
      before being clipped. [exports X03, X04, e2e P6-labels]
- [x] QR (optional): a link that opens the record in GENLOCK, or the code only, or none. QR payloads are decoded back
      in the tests. The scan page shows the record with links (trace, edit, loom, case, rack, panel), says so when the
      label belongs to another show, and has a box to type a code. [exports X01, e2e P6-scan]
- Limits: label text uses the PDF standard fonts (Latin characters; others print as "?"); QR links point at the address
  GENLOCK is opened from, so labels printed from a local copy or claude.ai need the published address typed in (the page
  warns); HTML print layout depends on the browser's margins; the sheet layout was checked on screen, not on a printed
  sheet.

## Phase 7: Crew mobile view (spec 14)

- [x] Workflow data: PLANNED → ASSIGNED → PACKED → PULLED → PATCHED → TESTED → VERIFIED → STRUCK → RETURNED with history,
      mapped to the existing `deployment_status`; field issue reports reach the PM workspace for accept/reject. [eng E13]
- [x] Crew patch page `/production/crew` (Engineering menu, PM workspace "Crew patch"): one card per cable with ID, type,
      length (ft and m), both ends with location and connector, route, case (internal wiring "travels in rack Rxx"),
      crew, notes, last step (who, when), verification and a Trace link. Buttons are at least 48 px; inputs 16 px so
      phones do not zoom. [crew W01, e2e P7-crew]
- [x] Filters: search, status (incl. FAULT), crew member (incl. "me"), location, rack, signal, loom, case, internal or
      external. `?c=<cable>` opens one card (label QR links land on the record; Open on a card does the same). [crew W03]
- [x] Actions: Take this (assigns and moves PLANNED → ASSIGNED), Mark NEXT, Test pass (PATCHED → TESTED → VERIFIED and a
      verification record against the current issued revision), Test fail (FAULT and a "Failed test" report), Report
      issue with the 8 spec types and a note. A name is required so every step records who; nothing is written until a
      dry run on a copy passes. [crew W02, W04, e2e P7-crew, P7-report]
- [x] Crew work from the latest crew revision (or the latest issued one); cards that changed since it are marked
      CHANGED. Crew steps never touch an issued revision (checked byte for byte in the tests). [e2e P7-crew]
- [x] Offline: the show is saved on the device as you go (the app's own local store), and the page shows
      Online/Offline. Limit: there is no multi-device merge for crew steps; when two phones edit the same show offline,
      the app's normal last-save-wins applies.

## Phase 8: Demo show and acceptance (spec 20)

- [x] Demo show as a separate library entry (`DEMO · Engineering sample`), generic definitions with blank weight and power
      marked unverified. [e2e P1-demo]
- [x] Demo completed to the spec list: main LED, 2 IMAG, playback rack with 2 media servers, PPU/switching rack, LED
      processing rack (main and backup), main and backup paths, patch panels, network trunk, reference, external runs,
      wall XD, two looms (XD 1 data, FOH tie lines) in cable caddies, a spare trunk, rack and camera cases from the
      Truck pack's own import, racks placed in the venue, every case packed on the truck by the Truck pack's own packer.
      New bundle hook `api-eng3` exposes that import and re-pack. [looms D01, acceptance D0]
- [x] 20-step acceptance run `npm run e2e:accept` (test/e2e/acceptance.e2e.mjs): every step is a click path on a NEW
      show in a fresh browser; reads of the store only check results. Step 6 (patch panel) runs before step 5 because
      the internal wiring lands on that panel. All 20 pass, plus: rename and length change reach trace, rack wiring,
      signal flow, rack schedule, workbook and labels; delete lists dependents (loom, verification, crew state) and
      Keep changes nothing; undo/redo (Ctrl+Z / Ctrl+Shift+Z); reload keeps revisions, looms, cases, truck and crew
      state; backup (export show file) and restore (import) make a separate "(imported)" copy with the engineering data
      intact and the original untouched; the sample show still opens and renders; no browser pop-ups. Results are
      written to docs/screenshots/acceptance-results.json.

## Rack face cables (2026-12-15)

Physical cables in the rack builder, after reviewing how iemrig.com draws rear panels and cables.
Domain code `src/production/eng/cablephys.js` (GLProd.eng.cablephys), screen `src/production/ui/eng/rackface.js`.

- [x] Front and Rear tabs show the real rack face: every jack on that face drawn as its connector (BNC, XLR, etherCON,
      opticalCON, LC, SMPTE, HDMI/DP/USB, D-sub, powerCON/TRUE1, IEC, Socapex, ...), grouped automatically like real
      gear (power at the far end). `port.px/py` or `profile.panel[label]` override the layout ("Arrange jacks").
- [x] Which face a jack is on: `port.face` (relative to the device), else patch panel front/rear, else the rear.
- [x] Real mode: each cable hangs as a catenary of its real length, rests on the rack floor, and length beyond 16 in of
      slack is coiled at the low point as a service loop. Plug shell and boot in the signal colour at each end,
      diameter from the cable type, wrap label with the cable ID near each end. Cables with one end off the face
      leave through the floor with the far end named. A cable shorter than its run is drawn taut and flagged.
- [x] Tidy mode: cables dressed down, along the unit and up the nearer side lacing channel, one lane per cable.
      Simple mode keeps the old elevation.
- [x] Drag from a free jack: a live verlet rope follows the pointer, jacks that can take it glow (green ok, amber
      warning, faded not allowed), drop opens the connection form with a suggested cable type and stock length.
      Drag a plug to re-patch; a cable of known length cannot be dragged past its reach. New or changed cables sway
      briefly as they settle (off with reduced motion).
- [x] Jack inspector: rename, tape colour (10 colours), signal, connector, move to the other face, reset position,
      what it connects to with Go to far end and Trace. Tape shows on the panel, on cable labels ("RED TAPE") and in
      the rack package and workbook (Jack names and tape colours / Tape).
- [x] Hover a cable or jack: the whole traced path lights up (both directions), everything else dims, and the path is
      written above the drawing with a count of cables off this face.
- [x] Findings for a doubled port or a loose reference input carry `links.port`; links open the right face with the
      jack spotlighted (`?p=`).
- [ ] 3D rack cables: left to the artifact's `glu:rack-cables` work (other chat); `GLProd.eng.cablephys.hang`
      gives the same curves for reuse.

Tests: `test/cablephys.test.js` (13), `npm run e2e:rackface` (8 browser checks).

## Tests

- `npm test`: 103 unit tests (19 engineering, 10 add-to-show, 5 rack power/network, 7 signal flow/auto-patch,
  9 routing/looms/cases/demo, 6 labels/PDF/exports, 4 crew, 43 existing).
- `npm run e2e`: 7 existing browser checks.
- `npm run e2e:eng`: 30 engineering browser checks (10 phase 1, 6 phase 2, 3 phase 3, 3 phase 4, 3 phase 5, 3 phase 6,
  2 phase 7). It sets `genlock.eng.demo=base` so the phase checks build looms and cases themselves.
- `npm run e2e:rackface`: 8 rack face checks (jacks, cables, hover, drag, re-patch, inspector, modes, spotlight, arrange).
- `npm run e2e:accept`: the 20 acceptance steps plus 8 cross-cutting checks (about 3 minutes).
