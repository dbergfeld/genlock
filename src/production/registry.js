// Department registry: the single place that says what a production department is.
// Everything scope-dependent (navigation, dashboard cards, readiness, reports, templates,
// migration hints, route gating) reads from here instead of hardcoding department checks.
//
// To add a department later (Projection, Audio, Comms…), add one entry to DEPARTMENTS
// (see docs/adding-a-department.md). No other file needs a new `if (dept === …)`.

export const SUPPORT_ROLES = [
  { id: 'primary', name: 'Primary Equipment' },
  { id: 'support', name: 'Cable & Support Gear' },
  { id: 'accessory', name: 'Accessories' },
  { id: 'spare', name: 'Spare Equipment' },
  { id: 'case', name: 'Cases' },
];

export const SUPPLY_SOURCES = [
  { id: 'company', name: 'Company Inventory', pulls: true },
  { id: 'subrental', name: 'Subrental', pulls: false },
  { id: 'client', name: 'Client Supplied', pulls: false },
  { id: 'venue', name: 'Venue Supplied', pulls: false },
  { id: 'vendor', name: 'Third-Party Vendor', pulls: false },
  { id: 'tbd', name: 'To Be Determined', pulls: false },
];

export const ORIGINS = {
  calculated: 'Calculated',
  package: 'Equipment package',
  manual: 'Manual',
  template: 'Template',
  migrated: 'Migrated from legacy show',
  quote: 'RentalWorks quote',
};

export const DEPENDENCY_STATES = [
  { id: 'outstanding', name: 'Outstanding' },
  { id: 'internal', name: 'Internally fulfilled' },
  { id: 'external', name: 'Externally fulfilled' },
  { id: 'na', name: 'Not applicable' },
];

export const PROVIDERS = ['Another vendor', 'Venue', 'Client', 'Another department', 'Other'];

// Legacy plan steps (file.plan) and which scope makes them applicable.
// `always` steps are global; `ops` steps apply once the show has any production content.
export const PLAN_STEP_RULES = {
  home: { always: true },
  led: { depts: ['screens'] },
  racks: { depts: ['engineering', 'servers', 'switching'], orRacks: true },
  'gear/profiles': { depts: ['cameras', 'switching', 'engineering'] },
  venue: { ops: true },
  truck: { ops: true },
  binder: { always: true },
};

const D = (x) => ({
  parent: null,
  children: [],
  dependencies: [],
  legacyTools: [],
  links: [],
  reportSections: [],
  supportCategories: ['Cables', 'Power', 'Hardware', 'Consumables', 'Tools'],
  ...x,
});

export const DEPARTMENTS = [
  D({
    id: 'screens',
    name: 'Screens',
    short: 'Screens',
    color: '#FF8A3D',
    icon: 'led',
    systemNoun: 'screen',
    systemTypes: [
      { id: 'led-wall', name: 'LED wall' },
      { id: 'led-floor', name: 'LED floor' },
      { id: 'led-structure', name: 'LED structure' },
      { id: 'shared', name: 'Shared screen equipment' },
    ],
    equipmentCategories: ['LED tiles', 'LED processing', 'Data distribution', 'Power distribution', 'Frames & hardware', 'Fibre', 'Cases'],
    legacyTools: ['led'],
    links: [
      { label: 'Design', tool: 'led', view: 'wall' },
      { label: 'Processing', tool: 'racks', view: 'led-processing' },
      { label: 'Data mapping', tool: 'led', view: 'data-plan' },
      { label: 'Power', tool: 'led', view: 'power-plan' },
      { label: 'Cable & support gear', tool: 'led', view: 'cable-support-gear' },
    ],
    dependencies: [
      { id: 'rigging', label: 'Rigging or ground support for flown/ground-supported screens', satisfiedBy: 'rigging', when: 'hasSystems' },
    ],
    reportSections: ['Screens', 'LED processing', 'LED power', 'LED data'],
    systemFields: ['screenType', 'tileModel', 'dimensions', 'cabinets', 'resolution', 'processor', 'outputMapping', 'dataDistribution', 'redundancy', 'powerDistribution'],
  }),
  D({
    id: 'rigging',
    name: 'Rigging',
    short: 'Rigging',
    color: '#C9A227',
    icon: 'truck',
    systemNoun: 'rigging system',
    systemTypes: [
      { id: 'flown', name: 'Flown rig (truss + motors)' },
      { id: 'ground-support', name: 'Ground support' },
      { id: 'package', name: 'Standalone rigging package' },
    ],
    equipmentCategories: ['Truss', 'Motors', 'Motor controllers', 'Motor cables', 'Ground support', 'Rigging hardware', 'Slings', 'Shackles', 'Accessories'],
    reportSections: ['Rigging'],
    notice: 'Equipment planning only. GENLOCK does not calculate structural loads or approve rigging. Load calculations, certification and sign-off come from a qualified rigger or engineer and are recorded here as an approval reference.',
  }),
  D({
    id: 'ppu',
    name: 'PPU',
    short: 'PPU',
    color: '#4C8DFF',
    icon: 'ppu',
    container: true,
    children: ['cameras', 'switching', 'engineering'],
    systemTypes: [],
    equipmentCategories: [],
  }),
  D({
    id: 'cameras',
    name: 'Cameras',
    short: 'Cameras',
    parent: 'ppu',
    color: '#4C8DFF',
    icon: 'ppu',
    systemNoun: 'camera chain',
    systemTypes: [
      { id: 'hard', name: 'Hard camera' },
      { id: 'handheld', name: 'Handheld camera' },
      { id: 'robotic', name: 'Robotic camera' },
      { id: 'pov', name: 'POV camera' },
      { id: 'specialty', name: 'Specialty camera' },
    ],
    equipmentCategories: ['Camera bodies', 'Lenses', 'Tripods', 'Pedestals', 'Robotic heads', 'CCUs', 'Remote panels', 'Viewfinders', 'Camera returns', 'Zoom demands', 'Focus demands', 'Camera fiber', 'Camera cabling', 'Accessories'],
    chainParts: ['Camera body', 'Lens', 'Support (tripod/pedestal/robotic head)', 'CCU', 'RCP', 'Viewfinder', 'Zoom demand', 'Focus demand', 'Camera fiber'],
    links: [
      { label: 'Camera plot', tool: 'ppu', view: 'production-patch' },
      { label: 'PPU kits', tool: 'ppu', view: 'show-kit' },
    ],
    reportSections: ['Cameras'],
  }),
  D({
    id: 'switching',
    name: 'Switching',
    short: 'Switching',
    parent: 'ppu',
    color: '#38BDF8',
    icon: 'signal',
    systemNoun: 'switching system',
    systemTypes: [
      { id: 'switcher', name: 'Production switcher' },
      { id: 'multiviewer', name: 'Multiviewer & monitoring' },
    ],
    equipmentCategories: ['Switcher frames', 'Control surfaces', 'Multiviewers', 'Monitors', 'Converters', 'Control network', 'Cabling'],
    links: [{ label: 'Switcher panels', tool: 'racks', view: 'switcher-panels' }],
    reportSections: ['Switching'],
  }),
  D({
    id: 'engineering',
    name: 'Engineering',
    short: 'Engineering',
    parent: 'ppu',
    color: '#A47BFF',
    icon: 'racks',
    systemNoun: 'engineering system',
    systemTypes: [
      { id: 'eng-rack', name: 'Engineering rack' },
      { id: 'director-rack', name: 'Director rack' },
      { id: 'workstation', name: 'Technical workstation' },
      { id: 'routing', name: 'Routing & distribution' },
      { id: 'fiber', name: 'Fiber transport' },
    ],
    equipmentCategories: ['Video routers', 'Distribution amplifiers', 'Reference & sync', 'Monitoring', 'Conversion', 'Patch panels', 'Network', 'Fiber transport', 'Test equipment'],
    links: [
      { label: 'Rack builder', tool: 'racks', view: 'builder' },
      { label: 'Patch panels', tool: 'racks', view: 'patch-panels' },
      { label: 'PPU plan', tool: 'racks', view: 'ppu-plan' },
    ],
    reportSections: ['Engineering', 'Racks'],
  }),
  D({
    id: 'servers',
    name: 'Servers',
    short: 'Servers',
    color: '#F472B6',
    icon: 'servers',
    systemNoun: 'server system',
    systemTypes: [
      { id: 'media-server', name: 'Media server system' },
      { id: 'playback', name: 'Playback system' },
    ],
    equipmentCategories: ['Media servers', 'Playback', 'Server hardware', 'Network switches', 'KVM', 'Control workstations', 'Monitors', 'Output adapters', 'Converters', 'Fiber transport', 'UPS', 'Racks', 'Cabling'],
    links: [
      { label: 'Server package', tool: 'servers', view: 'package' },
      { label: 'Server looms', tool: 'servers', view: 'looms' },
      { label: 'Commissioning', tool: 'servers', view: 'commissioning' },
    ],
    reportSections: ['Servers'],
  }),
  D({
    id: 'additional',
    name: 'Additional Equipment',
    short: 'Additional',
    color: '#D4B483',
    icon: 'gear',
    systemNoun: 'equipment group',
    systemTypes: [{ id: 'group', name: 'Equipment group' }],
    equipmentCategories: ['General', 'Power', 'Network', 'Comms', 'Recording', 'Expendables'],
    reportSections: ['Additional equipment'],
  }),
];

export const BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));

export function getDept(id) {
  return BY_ID[id] ?? null;
}

/** Departments that hold systems and equipment (everything but containers). */
export function workDepartments() {
  return DEPARTMENTS.filter((d) => !d.container);
}

/** Top-level departments for the scope picker, in display order, children nested. */
export function topLevel() {
  return DEPARTMENTS.filter((d) => !d.parent);
}

export function childrenOf(id) {
  return (BY_ID[id]?.children ?? []).map((c) => BY_ID[c]);
}

/** Ids a selection expands to: selecting a container selects nothing by itself. */
export function normalizeSelection(ids) {
  const out = new Set();
  for (const id of ids ?? []) {
    const d = BY_ID[id];
    if (!d) continue;
    if (d.container) continue;
    out.add(id);
    if (d.parent) out.add(d.parent);
  }
  return [...out];
}

/** Which department owns a legacy tool route (null = operational/shared tool, always open). */
export function deptForTool(tool, view) {
  if (tool === 'led') return ['screens'];
  if (tool === 'ppu') {
    if (view === 'server-kit') return ['servers'];
    return ['cameras', 'switching', 'engineering'];
  }
  if (tool === 'servers') return ['servers'];
  return null;
}

/** Equipment category heuristics used by migration to suggest an owner. Order matters. */
export const CATEGORY_HINTS = [
  { dept: 'screens', test: /\b(led|tile|xd\b|tessera|brompton|novastar|sx40|s8|mx40|roe|carbon|vanish|black ?pearl|led processing)\b/i },
  { dept: 'cameras', test: /\b(camera|ccu|hxc|lens|tripod|pedestal|viewfinder|rcp|smpte|robotic|ptz)\b/i },
  { dept: 'switching', test: /\b(switcher|atem|carbonite|kahuna|karrera|acuity|multiview|mv\b|control surface)\b/i },
  { dept: 'servers', test: /\b(media server|disguise|d3|vx ?4|gx ?[23]|hippo|mbox|resolume|pixera|playback|kvm)\b/i },
  { dept: 'engineering', test: /\b(router|videohub|da\b|distribution amp|sync|genlock|reference|tri-?level|patch panel|converter|fiber|fibre|frame sync|hyperdeck|recorder|scope|waveform)\b/i },
  { dept: 'rigging', test: /\b(truss|motor|chain hoist|shackle|sling|spanset|ground support|pre-?rig|rigging|bumper|header|ladder)\b/i },
];

export function suggestDept(text) {
  for (const h of CATEGORY_HINTS) if (h.test.test(text ?? '')) return h.dept;
  return null;
}
