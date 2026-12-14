# GENLOCK engineering layer

Racks, internal wiring, patch panels, show cabling, signal flow and trace, venue routing, looms, cases, validation and
issued revisions,
added on top of the existing GENLOCK app without changing its saved data format.
Progress against the spec is in [IMPLEMENTATION-CHECKLIST.md](IMPLEMENTATION-CHECKLIST.md).

## Where the code is

| Path | What |
| --- | --- |
| `src/production/eng/` | Domain logic, no UI. Pure functions on the show file. Unit-tested in `test/eng.test.js` and `test/addto.test.js`. |
| `src/production/ui/eng/` | Screens: PM workspace, validation, revisions, rack workspace, wiring, patch panels, cabling, trace, exports. |
| `src/production/version.js` | App version and change history shown in the app. |
| `tools/apply-hooks.mjs` | Anchored hooks into the `app.js` bundle (`/*glp:name*/`). |
| `test/e2e/eng.e2e.mjs` | Browser checks for this layer. |

Build: `npm run build` writes `production.js` (run `npm install` first: qrcode-generator is bundled, jsqr is a test-only dependency). Hooks: `npm run hooks` patches `app.js` (safe to re-run).

## Data model

Everything lives in the existing show file. The engineering layer reuses the app's collections and adds one block.

- `gearProfiles`: equipment definitions. `ports` lists are strings like `"SDI Out 1 · BNC"`.
- `devices`: placed instances. `rack: { rackId, ru, side }`. Optional `links: [{ a, b, kind }]` describe how a signal
  passes inside a device (patch panel front→rear, a converter, a splitter).
- `ports`: `{ id, deviceId, label, dir: in|out|bidi, connector, format?, side? }`. Created from the definition when a
  device is added; never invented for a device without a definition.
- `cables`: connections. Existing fields are kept (`cable_tag`, `source_port_id`, `destination_port_id`, `length_feet`,
  `cable_type_model`, `signal_layer`, `deployment_status`, `loom`, `case_id`). New optional fields: `workflow`
  `{ state, history }`, `verification`, `signalName`, `rev`, `origin`.
- Internal vs external is never stored: a connection is internal when both ends are in the same rack.
- `patchPanels`: designer panels add `kind: 'designer'`, `deviceId`, `connectors[]` with explicit `front`/`rear`/`mode`,
  and still write the legacy `rows`/`cols`/`ports` so the old Racks › Patch panels page keeps working.
- `routes`: switcher crosspoints `{ outPortId: inPortId }`, used by the trace.
- `devices[].power`: `{ psu?, feeds: [{ from: pduDeviceId|null, outlet, circuit }] }`; on a PDU/UPS `{ distro: true, ratingA, volts, outlets }`.
- `ports[].net`: `{ ip, vlan, host }`.
- `looms`: the loom worksheet's own records (`members[].ref = { kind: 'cable', id }`, `caseId`, `stock`, `issued`).
  Members made here also get `code` (L-001-01…). Cables keep `loom`, `loomId`, `case_id` exactly as the worksheet sets
  them (`loomBefore` / `caseBefore` / `caseFromLoom` so a removal gives the old values back).
- `cables[]`: `route_need_ft` (need from the venue route, set only on Apply), `route_src`, `route_est`, `length_locked`.
- `engineering.routes[venueKey][cableId]`: `{ pts: [{x,y,z?}], mode: floor|overhead, h, slackPct, measured }` in feet,
  per venue (same key as the loom routes). Loom routes stay in `venue.loomRoutes`.
- `truck.cases[]`: cases added here carry `code` (CASE-001), `origin: 'eng'` and the size typed in (inches, lb).
- `engineering`: `{ schema, naming, signals, revisions[], verifications[], fieldChanges[], layouts, log[], migration }`.
- `appMeta.repairs`: what the load-time repair changed, with the original value.

Added equipment records `origin` (`library`, `import`, `package:<name>`, `copy:<show>`). Saved packages are kept in
this browser under `genlock.eng.packages` (rack templates under `genlock.eng.rackTemplates`), never inside a show.

IDs follow `engineering.naming` (defaults R01, R01-PP01, R01-I-001, C-101, L-001, CASE-001, SIG-001).

## Hooks added to the bundle

| Hook | Why |
| --- | --- |
| `repair` | Runs before the normaliser so a damaged or newer saved show cannot crash the app. |
| `rehydrate` | Normalises the saved show on every load, not only on version upgrades. |
| `crew-route` | Adds a `crew/*` route so the Crew View is not drawn over a NOT FOUND page. |
| `pm-href`, `pm-kind` | The PM view link opens the PM workspace. |
| `header-ready` | Adds the engineering indicator next to the plan checklist %. |
| `api-eng` | `__glApi.createShow` (used by the demo) and `saveCurrent`. |
| `api-eng2` | `__glApi.listShows`, `gearLibrary` (the app's 202-definition library), `venueTodo` / `venuePlace` (the app's own venue placement). |
| `glstore` | `window.__glStore` for gl-connect.js cloud sync (the artifact build v381 does not define it; v372 had it patched in). |
| `api-eng3` | `__glApi.truckImport` (the Truck pack's own "Import planned cases": racks, kits, cameras, cable trunks) and `repackTruck` (its packer). Used only to finish the demo show. |

## Audit findings (Phase 1)

1. **Startup crash ("reading 'L'")**: reproduced. Unknown truck size or a missing collection in the saved show threw in
   readiness on every page. Zustand persist only migrated older versions, so the file was never repaired. Fixed.
2. **/crew**: the overlay mounted but the router also rendered NOT FOUND. Fixed.
3. **PM view**: linked to the Roles guide. Fixed: PM workspace.
4. **Readiness**: the header percentage was the plan checklist only. Now labelled as such, with engineering shown apart.
5. **Hosted vs exported**: same router. Differences are downloads (claude.ai bridge vs file download), storage and bundle
   version (hosted v381, repo v372). Re-running `npm run hooks` on v381 is the next step; it reports any hook it cannot anchor.

## Limitations (honest list)

- Equipment definitions in the demo are generic and have no weight or power; those show as unknown, not as zero.
- Rack power covers PDU/UPS feeds inside racks; show distro and LED circuits stay in the existing Distro and LED power tools. Loads use definition wattage only.
- The trace stops at a device that has no internal links defined, and says so, instead of guessing.
- Exports are generated in the browser. PDFs come from a built-in writer using the standard PDF fonts (Latin text only);
  the HTML versions print from the browser. QR codes use qrcode-generator (MIT), bundled into production.js.
- Packages and rack templates live in this browser; download and import them to move between machines.
- Venue routing draws on a simple top-down plan (no rotation, no truss snapping); zone positions are estimates until a
  piece is placed. Packing cases onto a truck stays in Truck pack.
- Crew steps are saved on the device in the app's own store; there is no multi-device merge, so two phones editing
  the same show offline follow the app's normal last-save-wins. Crew links and invitations are not sent from here.
- The acceptance run checks downloads by content (PDF header, ZIP signature, text inside stored ZIPs and CSVs), not by
  printing them.

## Checking it

```
npm test
python3 -m http.server 8765 &
GL_URL=http://localhost:8765/ npm run e2e
GL_URL=http://localhost:8765/ npm run e2e:eng
GL_URL=http://localhost:8765/ npm run e2e:accept   # spec 20, about 3 minutes
```
