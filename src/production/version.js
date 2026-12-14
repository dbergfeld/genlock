// Application version shown in the PM workspace, the Revisions page and exports.
// BUNDLE is the GENLOCK app.js build this layer is applied to.
export const BUNDLE = 'v372';
export const LAYER = '2.0.0-alpha.1';
export const LABEL = `GENLOCK ${BUNDLE} · production/engineering ${LAYER}`;

// Application revision history (newest first). Keep one line per shipped change.
export const CHANGELOG = [
  { v: '2.0.0-alpha.1', date: '2026-12-14', notes: ['Load-time repair for saved shows (fixes the startup crash on unknown truck sizes and missing collections)', 'Crew View route no longer lands on NOT FOUND', 'PM view opens a PM workspace instead of the Roles guide', 'Readiness split into planning, engineering, racks, wiring, cabling, shop, packing, crew, venue and verification', 'Engineering layer: naming rules, port definitions, connection records, signal trace, validation, issued revisions', 'Rack workspace (12 tabs), internal wiring editor, patch panel designer, show cabling with assisted patching, trace page', 'Header shows plan checklist % and engineering validation counts separately', 'Separate demo show (never changes the open show)'] },
  { v: '1.0.0', date: '2026-12-14', notes: ['Modular, scope-driven production layer (departments, systems, equipment register, templates)'] },
  { v: 'v372', date: '2026-12-13', notes: ['GENLOCK bundle baseline (exports save through the claude.ai downloads capability)'] },
];
