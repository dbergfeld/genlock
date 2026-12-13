import { readFileSync } from 'node:fs';
import GLProd from '../src/production/index.js';

export const P = GLProd;
export const M = GLProd.model;
export const E = GLProd.equipment;
export const RD = GLProd.readiness;
export const T = GLProd.templates;
export const MG = GLProd.migrate;
export const C = GLProd.connections;
export const X = GLProd.exports;

/** The shape GENLOCK's TS() returns for a new blank show (legacy collections empty). */
export function blankShow(name = 'Test Show') {
  const f = {
    version: 1,
    show: { id: 'show-1', name, venueName: 'Test Arena', city: 'Denver, CO', showDate: '2027-03-01', loadIn: '', doors: '', showTime: '' },
    venue: { template: 'arena', zones: {}, pieces: [] },
    gearProfiles: {
      'tile-CB5M2': { id: 'tile-CB5M2', name: 'ROE Carbon CB5 MKII', cat: 'LED tiles', w: 480, px: [104, 208] },
      'srv-gx3': { id: 'srv-gx3', name: 'disguise gx 3', cat: 'Media servers', w: 900, icode: 'SRV-GX3' },
      'sw-1': { id: 'sw-1', name: 'Ross Carbonite Black', cat: 'Video', model: 'Carbonite Black', w: 300 },
    },
    devices: {}, ports: {}, cables: {}, ledWalls: {}, racks: {}, patchPanels: {},
    truck: { trailerFt: 53, truck: 't53', strategy: 'heavy', stackMatching: true, cases: [], layout: [] },
    plan: [
      { tool: 'home', title: 'Create the show' },
      { tool: 'led', title: 'Build and Cable Screens' },
      { tool: 'racks', title: 'Build and Cable Racks' },
      { tool: 'gear', view: 'profiles', title: 'Plan PPU' },
      { tool: 'venue', title: 'Plan Venue Gear Placement' },
      { tool: 'truck', title: 'Pack the truck' },
      { tool: 'binder', title: 'Publish Binder and Go Live' },
    ],
    people: [], binder: { sections: [], changelog: [] }, routes: {}, requests: [], savedWalls: [], attention: [],
    productionPatches: {}, packageSignals: {}, packageRoutes: {}, commissioning: [],
  };
  return GLProd.hooks.ts(f);
}

/** The LED wall GENLOCK's "Add a screen" creates (zz()), optionally configured. */
export function addWall(f, name, configured = true) {
  const id = M.uid();
  f.ledWalls[id] = {
    id, name, tileProfileId: configured ? 'tile-CB5M2' : '', cols: 16, rows: 9, sparesPct: 5, rigging: 'flown',
    power: { entry: 'top', tilesPerCircuit: 1, volts: 208, breakerAmps: 20, breakouts: [] },
    data: { mode: 'auto', order: 'col', start: 'tr', pxPerPort: 525000, xdCount: 1, fibre: {}, strings: [] },
    transport: { mode: 'touring', frameW: 2, frameH: 2, framesPerCart: 4 },
  };
  return id;
}

export const makeScreen = (f, name) => addWall(f, name);

/** Simulated GENLOCK plan output: every applicable app step done. */
export function planAllDone(f) {
  return f.plan.map((s) => ({ ...s, done: true }));
}

export function legacyGoosemas() {
  return JSON.parse(readFileSync(new URL('./fixtures/legacy-goosemas.json', import.meta.url), 'utf8'));
}

/** A small legacy camera show in the pre-production format (no `production`). */
export function legacyCameraShow() {
  const f = blankShow('Legacy Cameras');
  delete f.production;
  f.gearProfiles['cam'] = { id: 'cam', name: 'Sony HXC-FB80', cat: 'Camera', w: 50 };
  f.gearProfiles['ccu'] = { id: 'ccu', name: 'Sony HXCU-FB80 CCU', cat: 'Camera', w: 120 };
  f.gearProfiles['rtr'] = { id: 'rtr', name: 'Blackmagic Videohub 40x40', cat: 'Routing', w: 60 };
  f.gearProfiles['mystery'] = { id: 'mystery', name: 'Widget box', cat: 'Misc', w: 10 };
  f.devices = {
    d1: { id: 'd1', label: 'CAM 1', profileId: 'cam', zone: 'foh' },
    d2: { id: 'd2', label: 'CAM 2', profileId: 'cam', zone: 'pit' },
    d3: { id: 'd3', label: 'CCU 1', profileId: 'ccu', zone: 'videoWorld' },
    d4: { id: 'd4', label: 'Router', profileId: 'rtr', zone: 'videoWorld' },
    d5: { id: 'd5', label: 'Box', profileId: 'mystery', zone: 'videoWorld' },
  };
  f.cables = { c1: { id: 'c1', cable_tag: 'V-1', source_port_id: 'p1', destination_port_id: 'p2', length_feet: 100 } };
  return f;
}
