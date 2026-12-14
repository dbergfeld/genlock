// Templates at three levels: show (scope + systems), department (systems + gear for one
// department) and system/equipment (one system or a support kit). Applying a template
// always creates independent records with new identifiers; editing them never touches the
// template or any other show. Built-in templates list generic requirement lines with
// supply "To Be Determined" and status "unconfirmed": they name what a package needs,
// not specific inventory, so nothing is presented as confirmed gear.

import { uid, now, clone, prod, addDepartment, addSystem, isActive, systemsOf } from './model.js';
import { applyItems, applyCalculated, equipmentForSystem, stripItem, qtyOf } from './equipment.js';
import { getDept } from './registry.js';

const T = (name, qty, category, role = 'primary') => ({ name, qty, category, role, supply: 'tbd' });

const CAMERA_CHAIN = {
  id: 'sys-camera-chain', level: 'system', dept: 'cameras', name: 'Individual Camera Chain',
  description: 'One camera chain: body, lens, support, CCU, RCP, viewfinder and demands, with fiber and support gear.',
  systems: [{ name: 'CAM {n}', type: 'hard', settings: { chain: { body: 'Camera body', lens: 'Lens', support: 'Tripod / pedestal', ccu: 'CCU', rcp: 'RCP', viewfinder: 'Viewfinder', zoom: 'Zoom demand', focus: 'Focus demand' } },
    items: [T('Camera fiber (SMPTE)', 1, 'Camera fiber', 'support'), T('Camera accessory kit', 1, 'Accessories', 'accessory')] }],
};

export const BUILTIN = [
  // ---------------- show templates
  { id: 'show-blank', level: 'show', name: 'Blank Show', description: 'No departments. Add only what the show needs.', departments: [] },
  { id: 'show-led', level: 'show', name: 'LED Only', description: 'Screens department with one LED wall. Rigging recorded as externally supplied.', departments: ['screens'],
    systems: [{ dept: 'screens', name: 'Main LED Wall', type: 'led-wall', screen: true }], dependencies: [{ key: 'screens:rigging', status: 'external', provider: 'Another vendor' }] },
  { id: 'show-led-rig', level: 'show', name: 'LED and Rigging', description: 'Screens with one LED wall plus a Rigging department with one flown system.', departments: ['screens', 'rigging'],
    systems: [{ dept: 'screens', name: 'Main LED Wall', type: 'led-wall', screen: true }, { dept: 'rigging', name: 'Screen rig', type: 'flown' }] },
  { id: 'show-playback', level: 'show', name: 'Playback Package', description: 'Servers department with a primary and backup playback system.', departments: ['servers'],
    deptTemplates: ['dept-servers-pb'] },
  { id: 'show-camera', level: 'show', name: 'Camera Package', description: 'Cameras only: four camera chains.', departments: ['cameras'], deptTemplates: ['dept-four-cam'] },
  { id: 'show-flypack', level: 'show', name: 'Flypack', description: 'Cameras, switching and engineering in a compact package.', departments: ['cameras', 'switching', 'engineering'],
    deptTemplates: ['dept-four-cam', 'dept-switching', 'dept-eng'] },
  { id: 'show-imag', level: 'show', name: 'Full IMAG', description: 'Screens, cameras, switching and engineering for image magnification.', departments: ['screens', 'cameras', 'switching', 'engineering'],
    systems: [{ dept: 'screens', name: 'Stage Left LED Wall', type: 'led-wall', screen: true }, { dept: 'screens', name: 'Stage Right LED Wall', type: 'led-wall', screen: true }],
    deptTemplates: ['dept-four-cam', 'dept-switching', 'dept-eng'] },
  { id: 'show-full', level: 'show', name: 'Full Production', description: 'Every department: screens, rigging, cameras, switching, engineering, servers and additional equipment.',
    departments: ['screens', 'rigging', 'cameras', 'switching', 'engineering', 'servers', 'additional'],
    systems: [{ dept: 'screens', name: 'Main LED Wall', type: 'led-wall', screen: true }, { dept: 'rigging', name: 'Main rig', type: 'flown' }],
    deptTemplates: ['dept-four-cam', 'dept-switching', 'dept-eng', 'dept-servers-pb'] },

  // ---------------- department templates
  { id: 'dept-led-proc', level: 'department', dept: 'screens', name: 'Standard LED Processing Package', description: 'Processing and data distribution support for a screen system.',
    systems: [{ name: 'Shared screen equipment', type: 'shared', items: [T('LED processor', 2, 'LED processing'), T('Fiber converter / data distribution unit', 2, 'Data distribution'), T('Processing rack', 1, 'Frames & hardware', 'support'), T('Fiber reel', 2, 'Fibre', 'support'), T('Spare data cable kit', 1, 'Data distribution', 'spare')] }] },
  { id: 'dept-four-cam', level: 'department', dept: 'cameras', name: 'Four-Camera PPU', description: 'Four individual camera chains.',
    systems: [1, 2, 3, 4].map((n) => ({ ...CAMERA_CHAIN.systems[0], name: `CAM ${n}` })) },
  { id: 'dept-switching', level: 'department', dept: 'switching', name: 'Switching Package', description: 'Production switcher with control surface, multiviewer and monitoring.',
    systems: [{ name: 'Production switcher', type: 'switcher', settings: { frame: 'Production switcher frame', surfaces: 1, multiviewers: 2, monitors: 2 }, items: [T('Switcher control network kit', 1, 'Control network', 'support')] }] },
  { id: 'dept-eng', level: 'department', dept: 'engineering', name: 'Engineering Package', description: 'Engineering rack with router, sync, conversion and monitoring.',
    systems: [{ name: 'Engineering rack', type: 'eng-rack', items: [T('Video router', 1, 'Video routers'), T('Sync / reference generator', 1, 'Reference & sync'), T('Distribution amplifier', 2, 'Distribution amplifiers'), T('Converter kit', 1, 'Conversion'), T('Waveform / vectorscope', 1, 'Test equipment'), T('Rack patch panel', 1, 'Patch panels', 'support')] }] },
  { id: 'dept-servers-pb', level: 'department', dept: 'servers', name: 'Primary and Backup Server Package', description: 'Primary and backup media servers with KVM, control and network.',
    systems: [{ name: 'Playback System A', type: 'playback', settings: { primary: 1, backup: true }, items: [T('KVM extender', 1, 'KVM', 'support'), T('Control workstation', 1, 'Control workstations'), T('Network switch', 1, 'Network switches', 'support'), T('UPS', 1, 'UPS', 'support')] }] },

  // ---------------- system and equipment templates
  CAMERA_CHAIN,
  { id: 'sys-director-ws', level: 'system', dept: 'engineering', name: 'Director Workstation', description: 'Director position: multiview monitors, comms and tally.',
    systems: [{ name: 'Director workstation', type: 'workstation', items: [T('Multiview monitor', 2, 'Monitoring'), T('Comms panel', 1, 'Network'), T('Tally interface', 1, 'Monitoring', 'support')] }] },
  { id: 'sys-eng-ws', level: 'system', dept: 'engineering', name: 'Engineering Workstation', description: 'Engineer position: scopes, monitoring and test gear.',
    systems: [{ name: 'Engineering workstation', type: 'workstation', items: [T('Waveform / vectorscope', 1, 'Test equipment'), T('Reference monitor', 1, 'Monitoring'), T('Test signal generator', 1, 'Test equipment')] }] },
  { id: 'sys-server-rack', level: 'system', dept: 'servers', name: 'Server Rack', description: 'A server rack with KVM, network and UPS. No PPU needed.',
    systems: [{ name: 'Server rack', type: 'media-server', settings: { primary: 2, backup: false }, items: [T('Rack', 1, 'Racks', 'support'), T('KVM switch', 1, 'KVM', 'support'), T('Network switch', 1, 'Network switches', 'support'), T('UPS', 1, 'UPS', 'support')] }] },
  { id: 'eq-fiber-dist', level: 'equipment', name: 'Fiber Distribution Package', description: 'Fiber reels and converters for a long run.',
    items: [T('Tactical fiber reel', 2, 'Fiber transport', 'support'), T('Fiber converter pair', 2, 'Fiber transport'), T('Fiber cleaning kit', 1, 'Fiber transport', 'accessory')] },
  { id: 'eq-support-kit', level: 'equipment', name: 'Support Gear Kit', description: 'General cable and support gear for any system.',
    items: [T('Power cable kit', 1, 'Cables', 'support'), T('Cable ramp', 2, 'Hardware', 'support'), T('Tool kit', 1, 'Tools', 'support'), T('Gaffer tape (case)', 1, 'Consumables', 'support')] },
];

// ---------------- user templates (stored per device, exportable)

const KEY = 'glprod.templates.v1';
let memStore = {};
function storage() {
  try { return globalThis.localStorage ?? null; } catch { return null; }
}
export function userTemplates() {
  const s = storage();
  if (!s) return Object.values(memStore);
  try { return Object.values(JSON.parse(s.getItem(KEY) ?? '{}')); } catch { return []; }
}
function writeUser(map) {
  const s = storage();
  if (!s) { memStore = map; return; }
  s.setItem(KEY, JSON.stringify(map));
}
export function saveUserTemplate(t) {
  const map = Object.fromEntries(userTemplates().map((x) => [x.id, x]));
  const rec = { ...clone(t), id: t.id ?? `user-${uid()}`, user: true, savedAt: now() };
  map[rec.id] = rec;
  writeUser(map);
  return rec;
}
export function deleteUserTemplate(id) {
  const map = Object.fromEntries(userTemplates().map((x) => [x.id, x]));
  delete map[id];
  writeUser(map);
}

export function allTemplates() {
  return [...BUILTIN.map((t) => ({ ...t, builtin: true })), ...userTemplates()];
}
export function byLevel(level) {
  return allTemplates().filter((t) => t.level === level);
}
export function getTemplate(id) {
  return allTemplates().find((t) => t.id === id) ?? null;
}

/** What applying a template would create. Pure. */
export function preview(t) {
  const lines = [];
  const depts = new Set(t.departments ?? (t.dept ? [t.dept] : []));
  const systems = [];
  const collect = (tt, dept) => {
    for (const s of tt.systems ?? []) {
      const d = s.dept ?? dept ?? tt.dept;
      depts.add(d);
      systems.push({ dept: d, name: s.name, type: s.type });
      for (const it of s.items ?? []) lines.push({ dept: d, system: s.name, ...it });
      if (s.settings?.chain) for (const [k, v] of Object.entries(s.settings.chain)) lines.push({ dept: d, system: s.name, name: v, qty: 1, calculated: true, part: k });
    }
    for (const it of tt.items ?? []) lines.push({ dept: dept ?? null, system: null, ...it });
  };
  collect(t);
  for (const id of t.deptTemplates ?? []) {
    const dt = getTemplate(id);
    if (dt) collect(dt, dt.dept);
  }
  return { departments: [...depts].filter(Boolean), systems, lines };
}

/**
 * Apply a template to a show. Show templates add their departments; department and system
 * templates require the department to be in scope already (they never activate it), unless
 * `addDept` is passed (the user explicitly chose to add it from the template dialog).
 * Equipment templates need a target `dept` (and optional `systemId`).
 */
export function applyTemplate(file, t, { dept = null, systemId = null, addDept = false, makeScreen = null } = {}) {
  const made = { departments: [], systems: [], equipment: [] };
  const ensure = (d) => {
    if (isActive(file, d)) return;
    if (t.level === 'show' || addDept) made.departments.push(...addDepartment(file, d));
    else throw new Error(`${getDept(d).name} is not in this show's scope. Add it first.`);
  };
  const doSystems = (tt, deptDefault) => {
    for (const s of tt.systems ?? []) {
      const d = s.dept ?? deptDefault ?? tt.dept;
      ensure(d);
      const n = systemsOf(file, d, { archived: true }).length + 1;
      const sys = addSystem(file, d, {
        name: (s.name ?? '').replace('{n}', String(n)),
        type: s.type,
        settings: clone(s.settings ?? {}),
        outputs: clone(s.outputs ?? []),
        origin: 'template',
      });
      sys.templateId = tt.id;
      if (s.screen && makeScreen) sys.links = { ...sys.links, ledWallId: makeScreen(file, sys.name) };
      made.systems.push(sys);
      if (s.items?.length) made.equipment.push(...applyItems(file, { dept: d, systemId: sys.id, items: s.items, origin: 'template', templateId: tt.id }));
      if (s.settings?.chain || d === 'switching' || d === 'servers' || d === 'rigging') {
        const calc = CALCS[d]?.(file, sys);
        if (calc?.length) applyCalculated(file, sys.id, calc, { source: 'template' });
      }
    }
  };
  if (t.level === 'show') {
    for (const d of t.departments ?? []) ensure(d);
    doSystems(t);
    for (const id of t.deptTemplates ?? []) {
      const dt = getTemplate(id);
      if (dt) doSystems(dt, dt.dept);
    }
    for (const dep of t.dependencies ?? []) {
      prod(file).dependencies[dep.key] = { ...dep, dept: dep.key.split(':')[0], need: dep.key.split(':')[1], at: now(), fromTemplate: t.id };
    }
  } else if (t.level === 'department' || t.level === 'system') {
    doSystems(t, t.dept);
  } else if (t.level === 'equipment') {
    const d = dept ?? t.dept;
    if (!d) throw new Error('Choose the department this equipment belongs to.');
    ensure(d);
    made.equipment.push(...applyItems(file, { dept: d, systemId, items: t.items ?? [], origin: 'template', templateId: t.id }));
  }
  return made;
}

// set by index.js to avoid a circular import with calc.js
export const CALCS = {};

/** Capture a system (with its own equipment) as a reusable template. */
export function systemToTemplate(file, systemId, name) {
  const s = prod(file).systems[systemId];
  const items = equipmentForSystem(file, systemId).filter((e) => e.ownerSystem === systemId && e.origin !== 'calculated').map(stripItem);
  return { level: 'system', dept: s.dept, name: name || `${s.name} template`, description: `Saved from ${file.show?.name ?? 'a show'}`, systems: [{ name: s.name, type: s.type, settings: clone(s.settings ?? {}), outputs: clone(s.outputs ?? []), items }] };
}

export function deptToTemplate(file, dept, name) {
  const systems = systemsOf(file, dept).map((s) => systemToTemplate(file, s.id).systems[0]);
  return { level: 'department', dept, name: name || `${getDept(dept).name} template`, description: `Saved from ${file.show?.name ?? 'a show'}`, systems };
}

export function showToTemplate(file, name) {
  const p = prod(file);
  const depts = Object.values(p.departments).filter((d) => d.status === 'active').map((d) => d.id);
  const systems = Object.values(p.systems).filter((s) => !s.archived).map((s) => ({ ...systemToTemplate(file, s.id).systems[0], dept: s.dept, screen: !!s.links?.ledWallId }));
  const dependencies = Object.values(p.dependencies).map((d) => ({ key: d.key, status: d.status, provider: d.provider }));
  return { level: 'show', name: name || `${file.show?.name ?? 'Show'} template`, description: `Production scope saved from ${file.show?.name ?? 'a show'}`, departments: depts, systems, dependencies };
}

export function templateItemCount(t) {
  return preview(t).lines.reduce((a, l) => a + (Number(l.qty) || 0), 0);
}

export { qtyOf };
