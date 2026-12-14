// Application version shown in the PM workspace, the Revisions page and exports.
// BUNDLE is the GENLOCK app.js build this layer is applied to.
export const BUNDLE = 'v372';
export const LAYER = '2.0.0-alpha.4';
export const LABEL = `GENLOCK ${BUNDLE} · production/engineering ${LAYER}`;

// Application revision history (newest first). Keep one line per shipped change.
export const CHANGELOG = [
  { v: '2.0.0-alpha.4', date: '2026-12-14', notes: ['Signal flow canvas: equipment left to right by signal, runs pass through patch panels, parallel runs bundled, power hidden unless asked, filters by signal and rack, drag to arrange (saved per show), click or Enter on a line to trace it, SVG export', 'Open runs (a panel position with nothing behind it) are drawn dotted to the panel', 'Export file names no longer fall back to "download" when the show name has characters like ·'] },
  { v: '2.0.0-alpha.3', date: '2026-12-14', notes: ['Rack Power tab: feeds A/B per device from a PDU/UPS outlet or venue circuit, outlet clashes refused, PDU rating/voltage/outlets, load in W/A/% (minimum when draws are unknown)', 'Rack Network tab: what each port lands on, IP/VLAN checks, whole-show IP plan CSV', 'Validation: power feed, dual-supply, outlet, overload and IP/VLAN rules', 'Save as template and failed verification use inline forms instead of browser pop-ups', 'Wiring labels avoid port chips and each other'] },
  { v: '2.0.0-alpha.2', date: '2026-12-14', notes: ['+ Add to show: equipment library (202 definitions), place in venue, saved packages, copy from another show, CSV/JSON import with preview', 'Unknown equipment is imported as an unverified placeholder with no invented ports, weight or power', 'Not-rack-mounted gear is refused in a rack', 'Header pills no longer overlap the navigation; hidden on phone widths'] },
  { v: '2.0.0-alpha.1', date: '2026-12-14', notes: ['Load-time repair for saved shows (fixes the startup crash on unknown truck sizes and missing collections)', 'Crew View route no longer lands on NOT FOUND', 'PM view opens a PM workspace instead of the Roles guide', 'Readiness split into planning, engineering, racks, wiring, cabling, shop, packing, crew, venue and verification', 'Engineering layer: naming rules, port definitions, connection records, signal trace, validation, issued revisions', 'Rack workspace (12 tabs), internal wiring editor, patch panel designer, show cabling with assisted patching, trace page', 'Header shows plan checklist % and engineering validation counts separately', 'Separate demo show (never changes the open show)'] },
  { v: '1.0.0', date: '2026-12-14', notes: ['Modular, scope-driven production layer (departments, systems, equipment register, templates)'] },
  { v: 'v372', date: '2026-12-13', notes: ['GENLOCK bundle baseline (exports save through the claude.ai downloads capability)'] },
];
