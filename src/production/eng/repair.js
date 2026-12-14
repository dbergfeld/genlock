// Load-time structural repair of a show file.
//
// Why: GENLOCK's persisted store only runs its normaliser (iv) when the saved store
// version is older than the bundle's. A show saved by another build (the hosted
// claude.ai artifact is ahead of the repo), an imported file, or a partly written save
// can therefore reach the app with a collection missing or a truck size the bundle does
// not know. Several always-on derivations (readiness, truck stats) then throw
// "Cannot read properties of undefined (reading 'L' / 'W' / 'truck')" and every page
// shows the error screen: the startup failure that was reported.
//
// repair() is pure: it returns the same object when nothing is wrong, otherwise a shallow
// copy with only the missing or invalid parts filled. Nothing present and valid is ever
// replaced. Each fix is recorded in file.appMeta.repairs so it is visible and reviewable.

export const KNOWN_TRUCKS = ['t53', 't26'];

const OBJ = ['gearProfiles', 'devices', 'ports', 'cables', 'ledWalls', 'racks', 'patchPanels', 'routes', 'productionPatches', 'packageSignals', 'packageRoutes', 'ledSystems', 'quoteImports', 'looms'];
const ARR = ['plan', 'people', 'requests', 'savedWalls', 'commissioning', 'attention', 'issues', 'templateInstances'];

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);

export function inspect(file) {
  const fixes = [];
  if (!isObj(file)) return fixes;
  if (!isObj(file.show)) fixes.push({ path: 'show', fix: 'missing show header' });
  for (const k of OBJ) if (!isObj(file[k])) fixes.push({ path: k, fix: file[k] === undefined ? 'missing' : 'not an object' });
  for (const k of ARR) if (!Array.isArray(file[k])) fixes.push({ path: k, fix: file[k] === undefined ? 'missing' : 'not a list' });
  if (!isObj(file.venue)) fixes.push({ path: 'venue', fix: 'missing' });
  else {
    if (!isObj(file.venue.zones)) fixes.push({ path: 'venue.zones', fix: 'missing' });
    if (!Array.isArray(file.venue.pieces)) fixes.push({ path: 'venue.pieces', fix: 'missing' });
  }
  if (!isObj(file.truck)) fixes.push({ path: 'truck', fix: 'missing' });
  else {
    if (!Array.isArray(file.truck.cases)) fixes.push({ path: 'truck.cases', fix: 'missing' });
    if (!Array.isArray(file.truck.layout)) fixes.push({ path: 'truck.layout', fix: 'missing' });
    if (!KNOWN_TRUCKS.includes(file.truck.truck)) fixes.push({ path: 'truck.truck', fix: `unknown truck size "${file.truck.truck ?? ''}"`, value: file.truck.truck ?? null });
    (Array.isArray(file.truck.fleet) ? file.truck.fleet : []).forEach((t, i) => {
      if (t && typeof t === 'object' && !KNOWN_TRUCKS.includes(t.truck)) fixes.push({ path: `truck.fleet.${i}.truck`, fix: `unknown truck size "${t.truck ?? ''}"`, value: t.truck ?? null });
    });
  }
  return fixes;
}

export function repair(file, { at = new Date().toISOString() } = {}) {
  const fixes = inspect(file);
  if (!fixes.length) return file;
  const f = { ...file };
  if (!isObj(f.show)) f.show = { id: 'repaired-' + Date.now().toString(36), name: 'Recovered show' };
  for (const k of OBJ) if (!isObj(f[k])) f[k] = {};
  for (const k of ARR) if (!Array.isArray(f[k])) f[k] = [];
  if (!isObj(f.venue)) f.venue = { template: 'arena', zones: {}, pieces: [] };
  else f.venue = { ...f.venue, zones: isObj(f.venue.zones) ? f.venue.zones : {}, pieces: Array.isArray(f.venue.pieces) ? f.venue.pieces : [] };
  if (!isObj(f.truck)) f.truck = { trailerFt: 53, truck: 't53', strategy: 'heavy', stackMatching: true, cases: [], layout: [] };
  else if (!KNOWN_TRUCKS.includes(f.truck.truck)) {
    // keep what was saved so nothing is lost; the bundle draws a 53' trailer until someone picks a size
    f.truck = { ...f.truck, unknownTruck: f.truck.unknownTruck ?? f.truck.truck ?? null, truck: 't53' };
  }
  if (!Array.isArray(f.truck.cases)) f.truck = { ...f.truck, cases: [] };
  if (!Array.isArray(f.truck.layout)) f.truck = { ...f.truck, layout: [] };
  if (Array.isArray(f.truck.fleet) && f.truck.fleet.some((t) => t && !KNOWN_TRUCKS.includes(t.truck))) {
    f.truck = { ...f.truck, fleet: f.truck.fleet.map((t) => (t && !KNOWN_TRUCKS.includes(t.truck) ? { ...t, unknownTruck: t.unknownTruck ?? t.truck ?? null, truck: 't53' } : t)) };
  }
  const meta = isObj(f.appMeta) ? f.appMeta : {};
  const repairs = Array.isArray(meta.repairs) ? meta.repairs : [];
  f.appMeta = { ...meta, repairs: [...repairs, { at, fixes }].slice(-20) };
  return f;
}
