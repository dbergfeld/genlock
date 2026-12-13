// Calculated equipment, per department. Each calculator turns a system's own
// configuration (or GENLOCK's existing validated screen figures) into requirement lines
// with stable calcKeys, which equipment.applyCalculated merges without duplicates.
// Departments without a validated calculator return null: their gear comes from
// packages, templates or manual entry. Nothing here makes structural or load claims.

/** Screens: GENLOCK's own derived LED figures when available (browser), else a plain count. */
export function screenCalc(file, system, derivedLed) {
  const wid = system.links?.ledWallId;
  const w = wid ? file.ledWalls?.[wid] : null;
  if (!w) return null;
  const d = (derivedLed ?? []).find((x) => x.wall?.id === wid);
  const tile = file.gearProfiles?.[w.tileProfileId];
  const tileName = tile?.name ?? (w.tileProfileId ? w.tileProfileId : null);
  const tiles = d?.tiles ?? w.cols * w.rows;
  const spares = d?.spares ?? Math.ceil((tiles * (w.sparesPct ?? 0)) / 100);
  const items = [];
  if (tileName && tiles > 0) {
    items.push({ calcKey: 'tiles', name: tileName, profileId: w.tileProfileId, category: 'LED tiles', role: 'primary', qty: tiles });
    if (spares > 0) items.push({ calcKey: 'spares', name: `${tileName} (spare)`, profileId: w.tileProfileId, category: 'LED tiles', role: 'spare', qty: spares });
  }
  if (d) {
    if (d.processors > 0) items.push({ calcKey: 'processors', name: 'LED processor', category: 'LED processing', role: 'primary', qty: d.processors, note: d.procBackup ? 'includes backup' : '' });
    if (d.xds > 0) items.push({ calcKey: 'xds', name: 'Data distribution unit (XD)', category: 'Data distribution', role: 'primary', qty: d.xds });
    if (d.breakouts > 0) items.push({ calcKey: 'breakouts', name: 'Power breakout', category: 'Power distribution', role: 'support', qty: d.breakouts });
    if (d.homeruns?.length) items.push({ calcKey: 'homeruns', name: 'Power homerun', category: 'Power distribution', role: 'support', qty: d.homeruns.length });
    if (d.runs > 0) items.push({ calcKey: 'datarun', name: 'Data run (etherCON)', category: 'Data distribution', role: 'support', qty: d.runs });
  } else {
    const xd = Number(w.data?.xdCount) || 0;
    if (xd > 0) items.push({ calcKey: 'xds', name: 'Data distribution unit (XD)', category: 'Data distribution', role: 'primary', qty: xd });
    const bo = w.power?.breakouts?.length ?? 0;
    if (bo > 0) items.push({ calcKey: 'breakouts', name: 'Power breakout', category: 'Power distribution', role: 'support', qty: bo });
  }
  return items;
}

/** A camera chain: one line per specified component; fiber from the run length. */
export function cameraCalc(file, system) {
  const c = system.settings?.chain ?? {};
  const parts = [
    ['body', 'Camera body', 'Camera bodies', 'primary'],
    ['lens', 'Lens', 'Lenses', 'primary'],
    ['support', 'Camera support', 'Tripods', 'support'],
    ['ccu', 'CCU', 'CCUs', 'primary'],
    ['rcp', 'Remote control panel', 'Remote panels', 'primary'],
    ['viewfinder', 'Viewfinder', 'Viewfinders', 'accessory'],
    ['zoom', 'Zoom demand', 'Zoom demands', 'accessory'],
    ['focus', 'Focus demand', 'Focus demands', 'accessory'],
    ['return', 'Camera return monitor', 'Camera returns', 'accessory'],
  ];
  const items = [];
  for (const [k, generic, category, role] of parts) {
    const v = c[k];
    if (!v) continue;
    items.push({ calcKey: k, name: typeof v === 'string' && v !== 'yes' ? v : generic, category, role, qty: 1 });
  }
  const ft = Number(c.fiberFt) || 0;
  if (ft > 0) items.push({ calcKey: 'fiber', name: `Camera fiber (SMPTE) · ${ft} ft`, category: 'Camera fiber', role: 'support', qty: 1 });
  return items;
}

export function switchingCalc(file, system) {
  const s = system.settings ?? {};
  const items = [];
  if (s.frame) items.push({ calcKey: 'frame', name: s.frame, category: 'Switcher frames', role: 'primary', qty: 1 });
  if (Number(s.surfaces) > 0) items.push({ calcKey: 'surface', name: s.surfaceModel || 'Control surface', category: 'Control surfaces', role: 'primary', qty: Number(s.surfaces) });
  if (Number(s.multiviewers) > 0) items.push({ calcKey: 'mv', name: 'Multiviewer output display', category: 'Multiviewers', role: 'primary', qty: Number(s.multiviewers) });
  if (Number(s.monitors) > 0) items.push({ calcKey: 'monitors', name: 'Preview / program monitor', category: 'Monitors', role: 'primary', qty: Number(s.monitors) });
  return items;
}

export function serverCalc(file, system) {
  const s = system.settings ?? {};
  const items = [];
  const n = Number(s.primary) || 0;
  if (n > 0) {
    items.push({ calcKey: 'primary', name: s.model ? `${s.model} (primary)` : 'Media server (primary)', category: 'Media servers', role: 'primary', qty: n });
    if (s.backup) items.push({ calcKey: 'backup', name: s.model ? `${s.model} (backup)` : 'Media server (backup)', category: 'Media servers', role: 'spare', qty: n });
  }
  const adapters = (system.outputs ?? []).filter((o) => o.adapter).length;
  if (adapters) items.push({ calcKey: 'adapters', name: 'Output adapter / converter', category: 'Output adapters', role: 'support', qty: adapters * (s.backup ? 2 : 1) });
  return items;
}

export function riggingCalc(file, system) {
  const s = system.settings ?? {};
  const items = [];
  const motors = Number(s.motors) || 0;
  if (motors > 0) {
    items.push({ calcKey: 'motors', name: s.motorType || 'Chain motor', category: 'Motors', role: 'primary', qty: motors });
    items.push({ calcKey: 'motorcables', name: 'Motor cable', category: 'Motor cables', role: 'support', qty: motors });
    const ch = Number(s.channelsPerController) || 0;
    if (ch > 0) items.push({ calcKey: 'controllers', name: `Motor controller (${ch}-way)`, category: 'Motor controllers', role: 'primary', qty: Math.ceil(motors / ch) });
  }
  return items;
}

export const CALCULATORS = {
  screens: screenCalc,
  cameras: cameraCalc,
  switching: switchingCalc,
  servers: serverCalc,
  rigging: riggingCalc,
};

export function calculatorFor(dept) {
  return CALCULATORS[dept] ?? null;
}
