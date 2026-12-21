# Utility & Support: development report

Date: 2026-12-21 · Branch `claude/compassionate-cerf-fwx0ru` · Baseline: live artifact `1797893097-296d` (score 6.8/10)

Utility & Support (department id `additional`, formerly Additional Equipment) is now the production's shared
infrastructure manager. The work extends the live build; nothing was rebuilt. Existing shows, equipment records,
department ownership, templates and the validation engine are kept, and are reused as the single source of truth.

## How it is built

| Piece | Where |
| --- | --- |
| Categories, groups, ownership, requirement discovery, capacity, accessories, states, writes, propagation | `src/utility/domain.js` |
| Validation rules (category `utility` in the existing engine), built-in templates, template capture/apply, wiring | `src/utility/validate.js` |
| Nine-tab workspace, ten-step guided setup, styles, `GLProd.utility` | `src/utility/ui.js` |
| Injection into the live build (exact anchor, marker, name-collision check, idempotent) | `tools/apply-utility.mjs` |
| Acceptance run (19 checks) | `test/e2e/utility.e2e.mjs` |

The fragments run inside the production layer's own closure, so they call its functions directly
(`addEquipment`, `applyCalculated`, `runValidation`, `gtApply`, `SysEquipment` …) instead of copying them. A few
closure functions are extended in place: `runValidation` adds the `utility` results to the same result list and
summary; `sectionRequirements` adds the Utility section's requirements; `issueSections` keeps utility findings on
the Utility section only; `gtCapture/gtPlan/gtApply/gtSources/useTemplates` gain the `infra` template kind. The app
commit pipeline's existing `GLProd.shared.afterCommit` hook carries the automatic propagation.

## Completed functionality

**1. Architecture and ownership**
- Eight categories (Transmission, Power, Network & Control, Communications, Workstations, Tools & Testing, Spares &
  Consumables, Physical Infrastructure), each with keywords, library kinds, capacity rules, manual verification
  items and contextual tools (patch panels, loom plan, show power, rack power & IP plan, system map, cable
  schedule, truck pack, venue).
- Groups are the department's existing systems; settings live in `settings.infra`. Old system types map onto
  categories; legacy "Equipment group" systems get a one-click category suggestion from their items.
- One record per item: shared items are owned by a Utility group; dependent systems are listed on that record
  (`associated[]`, kind `service`, with the need it serves). Department gear stays with its department.
- Duplicate detection (same library profile, same I-Code or same name across departments) with "Count once"
  merge; ownership suggestions for infrastructure left in the old Shared bucket or used by two departments.

**2. Guided setup and templates**
- Ten resumable steps; the workspace opens on the first unresolved step, each step lists what is still open, and
  "Next unresolved" jumps there.
- Nine built-in versioned templates (FOH Utility, Stage Video Utility, RX/TX Backbone, PTZ Network, Camera
  Communications, Video Engineering Tool Kit, LED Support Kit, Festival Interface, Touring Spare) in the shared
  template library as kind `infra`, with I-Codes taken from the inventory catalog, equipment requirements,
  accessories, connection requirements, transport hints and optional Trello/Notion references. Lines with no
  model in the library or inventory say "(model to choose)".
- Applying creates new groups and records (planned / unconfirmed) with a provenance note; approval and physical
  verification are never carried. Groups can be saved as new templates or new versions.

**3. Automated dependency discovery**
- From the show's own records: unit network ports (true bidirectional network/control ports and SFPs; SMPTE and
  LED data excluded), PoE class from port labels when a camera chain is on PoE, unit and rack power, PTZ control
  paths, IP network for robotic chains without a unit, operator intercom per operated camera, an operator
  workstation per media server system, FOH/stage/video-world area crossings from the cable schedule, and a fiber
  inspection kit when the show has fiber.
- Existing infrastructure is checked first: a unit already cabled to a switch (through patch panels) or fed from
  a distro shows as connected; otherwise the need is open with inventory I-Code choices and library models.
- A need is associated automatically only when exactly one group of the category has documented capacity for it
  (transmission also needs matching ends). Everything else stays open for a person.

**4. Engineering tools**
- Capacity per group: switch ports (documented vs. not), PoE ports by class, distro outlets as entered in Rack
  power, trunk circuits from patch panel positions or a documented figure with its source, fiber strands from
  cable names, beltpacks/headsets and operator positions from the group's lines.
- Interface checks: fiber cable ends against port connectors (LC/ST/opticalCON/SMPTE, SFP takes LC), PoE class.
- Contextual tools reuse the existing editors (rack builder, Rack power, patch panels, loom plan, cable schedule).

**5. Connections, cables, supply and transport**
- Supply responsibility and provider per group; per-item supply, case, transport note and I-Code editing.
- Assigned-but-uncabled needs, dual-path redundancy (two switches or two independent feeds), fiber list with
  ends, strands, loom and test state; existing Connections, Cables and Transport panels remain below.
- Accessories GENLOCK can count (SFP modules, beltpacks, headsets, positions, fiber kit) are generated as
  calculated lines that keep any typed override.

**6. Unified validation and approval**
- Eleven `util.*` rules in the existing engine; every result is one of: design blocker, warning, missing
  engineering evidence (never blocks) or physical verification (never blocks design).
- Design confirmation needs a name and a ready group; the approval holds a fingerprint of the group's technical
  state, so only a relevant change (equipment, quantities, supply, needs, cables) reopens that group. Notes,
  references and other groups do not.
- Physical verification: cable test records from the crew tools, plus named sign-offs per category; release
  only after design confirmation and every check passed.
- Utility findings are kept on the Utility section; they never block Cameras, Screens, PPU, Servers or Rigging.

## Regression results

| Run | Result |
| --- | --- |
| `npm test` (unit suite) | 116 / 116 pass |
| `test/e2e/utility.e2e.mjs` on the patched build | 19 / 19 pass |
| Before/after comparison, unpatched vs. patched live build, IDs normalized: non-utility validation results, other sections' requirements, attention rows, record counts | Identical on Demo, Demo + full scope, Goosemas (legacy fixture), Example show |
| Page errors while walking all nine tabs and the Cameras, Screens, PPU, Servers, Rigging, Scope, Rack builder and Cable schedule workspaces | None |

The e2e run covers: new show with Screens, Rigging, Cameras, PPU, Media Servers; discovery from existing units and
new chains; the existing switch moved into a group as one record with its dependants referenced; automatic
association of seven network needs; PoE++ kept open on a PoE+ switch and a capacity blocker when forced;
propagation when a unit is removed (need, decision and reference all gone); template apply with I-Codes and no
approval; documented trunk capacity taking the FOH ↔ Video world crossing; a finished group confirming with no
blockers; selective invalidation; named verification and release; the comms flow by clicks (group created, need
assigned, beltpack and headset counted); the template library; existing shows unchanged on open.

## Remaining limitations

- Not published: the live public artifact still runs the baseline. Publishing is a separate, explicit step.
- PoE budgets, switch backplane and power figures are not in the library records, so they are reported as
  missing evidence, never computed. Distro outlet counts depend on what is entered in Rack power.
- Generic demo/legacy profiles carry no verification data; needs on those units show as "not documented" until a
  library model is chosen in the owning department.
- Automatic association is deliberately narrow (one group per category with documented room). Shows with two
  network groups resolve needs by hand (bulk "Assign all" helps).
- Needs are per unit or per system; there is no port-by-port assignment to switch ports inside Utility (that stays
  in the rack builder and cable schedule).
- Workstation and comms capacity are counted from line names; a beltpack model is not yet tied to a specific
  intercom system's channel or port capacity.
- Trello and Notion references are stored links only; nothing is created in or read from those services.
- The existing Connections panel underneath the utility view still carries its earlier "Phase Two" note.
- Coverage is end-to-end (browser) rather than Node unit tests, because the fragments live inside the compiled
  production layer.

## Score

| | Score |
| --- | --- |
| Baseline (before this work) | 6.8 / 10 |
| Now | **8.7 / 10** |
| Target | 9.2 / 10 |

Gap to 9.2: publishing and a run on real production shows, PoE budget and intercom channel capacity in the library,
port-level assignment for network and power, and multi-group automatic association. Operations workspaces were not
touched, as instructed.
