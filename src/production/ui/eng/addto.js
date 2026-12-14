// "+ Add to show" (spec 03): one page, five ways in. Every way ends in the same engine
// (GLProd.eng.addto), so ids, naming and "never overwrite" rules are the same for all of them.
import { h, F, useState, useEffect, useMemo, useFile, getFile, commit, toast, A, Link, prodHref, download } from '../runtime.js';
import { Btn, Pill, Empty, Select } from '../widgets.js';
import { G, q, loadJson, saveJson } from './common.js';
import { loadTemplates } from './rack.js';

const A2 = () => G.addto;
const MODES = [
  ['library', 'Equipment library'],
  ['venue', 'Place in venue'],
  ['packages', 'Saved packages'],
  ['copy', 'Copy from another show'],
  ['import', 'Import'],
];
const PKG_KEY = 'genlock.eng.packages';
export const loadPackages = () => loadJson(PKG_KEY, []);
const savePackages = (list) => saveJson(PKG_KEY, list);

const appLibrary = () => {
  try { return A().gearLibrary?.() ?? []; } catch { return []; }
};
const zoneOptions = (f) => [['', 'No zone'], ...Object.keys(f.venue?.zones ?? {}).map((z) => [z, z])];
const rackOptions = (f, none = 'No rack') => [['', none], ...Object.values(f.racks).map((r) => [r.id, `${G.model.rackCode(r)} · ${r.name.replace(/^R\d+\s*·\s*/, '')} (${r.ru} RU)`])];

function Result({ res, onClose }) {
  if (!res) return null;
  const f = getFile();
  const rackIds = [...new Set((res.devices ?? res.added ?? []).map((id) => f.devices[id]?.rack?.rackId).filter(Boolean))];
  return h('div', { className: 'gle-result', role: 'status' },
    h('b', null, res.summary),
    res.notes?.length ? h('ul', { className: 'gle-list' }, res.notes.map((n, i) => h('li', { key: i, className: 'glp-warn' }, n))) : null,
    res.keptProfiles?.length ? h('p', { className: 'glp-faint' }, `Kept this show's own definition for: ${res.keptProfiles.join(', ')}.`) : null,
    h('div', { className: 'glp-row' },
      rackIds.map((id) => h('a', { key: id, className: 'glp-btn', href: q('rack', { r: id }) }, `Open ${G.model.rackCode(f.racks[id])}`)),
      h('a', { className: 'glp-btn', href: q('add', { m: 'venue' }) }, 'Place in venue'),
      h('a', { className: 'glp-btn', href: prodHref('validation') }, 'Check validation'),
      onClose && h(Btn, { onClick: onClose }, 'Done')));
}

export function AddView() {
  const Q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const [mode, setMode] = useState(Q.get('m') || 'library');
  const qm = Q.get('m');
  useEffect(() => { if (qm) setMode(qm); }, [qm]);
  const Tab = { library: LibraryTab, venue: VenueTab, packages: PackagesTab, copy: CopyTab, import: ImportTab }[mode] ?? LibraryTab;
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Engineering'), h('h2', null, '+ Add to show')),
      h('span', { className: 'glp-dim' }, 'Everything added gets new IDs. Nothing already in the show is overwritten.')),
    h('div', { className: 'glp-tabs', role: 'tablist' }, MODES.map(([k, n]) => h('button', { key: k, role: 'tab', type: 'button', 'aria-selected': mode === k, className: 'glp-tab', onClick: () => { setMode(k); history.replaceState(null, '', q('add', { m: k, ...(Q.get('rack') ? { rack: Q.get('rack') } : {}) })); } }, n))),
    h(Tab, { rackId: Q.get('rack') || '' }),
  );
}

// ---------------------------------------------------------------- 1. library

function LibraryTab({ rackId: rack0 }) {
  const f = useFile();
  const lib = useMemo(() => A2().libraryEntries(f, appLibrary()), [f.gearProfiles]);
  const cats = useMemo(() => [...new Set(lib.map((p) => p.cat).filter(Boolean))].sort(), [lib]);
  const [qs, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [rackOnly, setRackOnly] = useState(!!rack0);
  const [sel, setSel] = useState(null);
  const [qty, setQty] = useState('1');
  const [rackId, setRack] = useState(rack0);
  const [ru, setRu] = useState('');
  const [side, setSide] = useState('front');
  const [zone, setZone] = useState('');
  const [label, setLabel] = useState('');
  const [place, setPlace] = useState(false);
  const [res, setRes] = useState(null);
  const hits = A2().searchLibrary(lib, { q: qs, cat, rackOnly });
  const p = sel ? lib.find((x) => x.id === sel) : null;
  const s = p ? A2().specSummary(p) : null;
  const add = () => {
    const r = commit(`Add ${qty} × ${p.name}`, (x) => A2().addFromLibrary(x, { profile: p, qty: +qty, rackId: (s.ru !== 0 && rackId) || null, ru: ru ? +ru : null, side, zone, label }), ['racks', 'signal', 'venue', 'binder']);
    if (!r.ok) return;
    if (r.result.error) return toast(r.result.error, true);
    let placed = 0;
    if (place) {
      const keys = new Set(r.result.added.map((id) => A2().venueKeyFor(getFile(), { deviceId: id })));
      const todo = (A().venueTodo?.() ?? []).filter((t) => keys.has(t.key)).map((t) => ({ ...t, ...(zone && A2().zonePoint(getFile(), zone) ? { at: A2().zonePoint(getFile(), zone) } : {}) }));
      if (todo.length) placed = A().venuePlace(todo).length;
    }
    setRes({ ...r.result, summary: `Added ${r.result.added.length} × ${p.name}.${place ? ` ${placed} placed in the venue.` : ''}` });
  };
  return h('div', { className: 'gle-split' },
    h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-row' },
        h('input', { type: 'search', placeholder: `Search ${lib.length} definitions`, value: qs, onChange: (e) => setQ(e.target.value), 'aria-label': 'Search the equipment library', style: { flex: 1 } }),
        h(Select, { value: cat, onChange: setCat, options: [['', 'All categories'], ...cats.map((c) => [c, c])], 'aria-label': 'Category' }),
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: rackOnly, onChange: (e) => setRackOnly(e.target.checked) }), ' Rack-mount only')),
      h('div', { className: 'gle-libwrap' },
        h('table', { className: 'glp-table gle-lib' },
          h('thead', null, h('tr', null, ['Equipment', 'Category', 'RU', 'Power', 'Weight', 'Ports', ''].map((x) => h('th', { key: x }, x)))),
          h('tbody', null, hits.slice(0, 80).map((x) => {
            const ss = A2().specSummary(x);
            return h('tr', { key: x.id, 'data-sel': sel === x.id || undefined, onClick: () => { setSel(x.id); setRes(null); }, tabIndex: 0, onKeyDown: (e) => e.key === 'Enter' && setSel(x.id), 'aria-label': `Select ${x.name}` },
              h('td', null, h('b', null, x.name), x.model ? h('div', { className: 'glp-faint' }, x.model) : null),
              h('td', null, x.cat ?? '—'),
              h('td', null, ss.ru == null ? h('span', { className: 'glp-warn' }, '?') : ss.ru === 0 ? 'not racked' : ss.ru),
              h('td', null, ss.w == null ? h('span', { className: 'glp-warn' }, 'unknown') : `${ss.w} W`),
              h('td', null, ss.lb == null ? h('span', { className: 'glp-warn' }, 'unknown') : `${ss.lb} lb`),
              h('td', null, ss.ports || h('span', { className: 'glp-warn' }, 'none')),
              h('td', null, x.est ? h(Pill, { tone: 'warn', title: 'The library marks these figures as estimated' }, 'estimated') : x.source === 'show' ? h(Pill, { tone: 'info' }, 'this show') : null));
          }))),
        hits.length > 80 && h('p', { className: 'glp-faint' }, `${hits.length - 80} more; narrow the search.`),
        !hits.length && h('p', { className: 'glp-dim' }, 'Nothing matches. If the equipment is not in the library, use Import: it is added as an unverified placeholder you can fill in.'))),
    h('section', { className: 'glp-panel gle-addform' },
      !p ? h('p', { className: 'glp-dim' }, 'Pick equipment on the left.') : F(
        h('div', { className: 'glp-cap' }, 'Add'),
        h('h3', null, p.name),
        h('p', { className: 'glp-faint' }, [p.model, p.cat, s.ru ? `${s.ru} RU` : s.ru === 0 ? 'not rack-mounted' : null, `${s.ports} ports`].filter(Boolean).join(' · ')),
        s.unknown.length ? h('p', { className: 'glp-warn' }, `Not in the definition: ${s.unknown.join(', ')}. Shown as unknown, never guessed.`) : null,
        p.est ? h('p', { className: 'glp-warn' }, 'Estimated figures: verify against the manufacturer before use.') : null,
        h('label', { className: 'glp-f' }, 'Quantity', h('input', { type: 'number', min: 1, max: 200, value: qty, onChange: (e) => setQty(e.target.value) })),
        h('label', { className: 'glp-f' }, 'Rack', h(Select, { value: s.ru === 0 ? '' : rackId, onChange: setRack, options: rackOptions(f, s.ru === 0 ? 'Not rack-mounted' : 'No rack'), disabled: s.ru === 0 })),
        rackId && s.ru !== 0 && h('div', { className: 'glp-row' },
          h('label', { className: 'glp-f' }, 'At U (first one)', h('input', { type: 'number', min: 1, value: ru, placeholder: 'first free', onChange: (e) => setRu(e.target.value), style: { width: 90 } })),
          h('label', { className: 'glp-f' }, 'Side', h(Select, { value: side, onChange: setSide, options: [['front', 'Front'], ['rear', 'Rear']] }))),
        h('label', { className: 'glp-f' }, 'Zone', h(Select, { value: zone, onChange: setZone, options: zoneOptions(f) })),
        h('label', { className: 'glp-f' }, 'Name', h('input', { value: label, placeholder: p.name, onChange: (e) => setLabel(e.target.value) })),
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: place, onChange: (e) => setPlace(e.target.checked) }), ' Also place in the venue (cameras and racks)'),
        h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: add }, `Add ${Math.max(1, +qty || 1)} to show`)),
        h(Result, { res, onClose: () => setRes(null) }))));
}

// ---------------------------------------------------------------- 2. venue

function VenueTab() {
  const f = useFile();
  const todo = useMemo(() => A().venueTodo?.() ?? [], [f]);
  const [zones, setZones] = useState({});
  const at = (t) => (zones[t.key] && A2().zonePoint(f, zones[t.key]) ? { at: A2().zonePoint(f, zones[t.key]) } : {});
  const place = (items) => {
    const ids = A().venuePlace(items.map((t) => ({ ...t, ...at(t) })));
    toast(`Placed ${ids.length} item(s). Drag them into position in the Venue tool.`);
  };
  const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId && !todo.some((t) => t.deviceId === d.id) && !f.venue.pieces.some((p) => p.deviceId === d.id));
  return F(
    h('p', { className: 'glp-dim' }, 'Racks, cameras and screens that are in the show but not yet in the room. Placing one puts it at a starting spot (or the zone you pick); fine-tune it in the ', h('a', { className: 'glp-link', href: '#/venue/' }, 'Venue tool'), '. Gear inside a rack moves with its rack.'),
    todo.length ? F(
      h('table', { className: 'glp-table' },
        h('thead', null, h('tr', null, ['Item', 'From', 'Zone', ''].map((x) => h('th', { key: x }, x)))),
        h('tbody', null, todo.map((t) => h('tr', { key: t.key },
          h('td', null, h('b', null, t.name), h('div', { className: 'glp-faint' }, t.sub)),
          h('td', null, t.from),
          h('td', null, h(Select, { value: zones[t.key] ?? '', onChange: (v) => setZones({ ...zones, [t.key]: v }), options: [['', 'Starting spot'], ...zoneOptions(f).slice(1)], 'aria-label': `Zone for ${t.name}` })),
          h('td', null, h(Btn, { small: true, onClick: () => place([t]) }, 'Place')))))),
      h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: () => place(todo) }, `Place all ${todo.length}`))) : h(Empty, { title: 'Everything is in the room.' }, h('p', { className: 'glp-dim' }, 'New racks, cameras and screens appear here as they are added.')),
    loose.length ? h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, `Not in a rack and not placed (${loose.length})`),
      h('p', { className: 'glp-faint' }, 'The venue places racks, cameras and screens. Put other gear in a rack, or set its zone so cable lengths can be estimated.'),
      h('ul', { className: 'gle-list' }, loose.slice(0, 40).map((d) => h('li', { key: d.id }, d.label, h('span', { className: 'glp-faint' }, ` · ${d.zone || 'no zone'}`), ' ',
        h(Select, { value: d.zone || '', onChange: (v) => commit(`Set zone for ${d.label}`, (x) => { x.devices[d.id].zone = v; }, ['venue', 'signal']), options: zoneOptions(f), 'aria-label': `Zone for ${d.label}` }))))) : null,
  );
}

// ---------------------------------------------------------------- 3. packages

function PackagesTab() {
  const f = useFile();
  const [list, setList] = useState(loadPackages());
  const tpls = loadTemplates().map((t) => A2().asPackage(t));
  const [zone, setZone] = useState('');
  const [res, setRes] = useState(null);
  const [name, setName] = useState('');
  const [selR, setSelR] = useState({});
  const [selD, setSelD] = useState({});
  const apply = (pkg) => {
    const r = commit(`Add package ${pkg.name}`, (x) => A2().applyPackage(x, pkg, { zone }), ['racks', 'signal', 'venue', 'binder']);
    if (r.ok && r.result.error) return toast(r.result.error, true);
    if (r.ok) setRes({ ...r.result, summary: `Added ${pkg.name}: ${r.result.racks.length} rack(s) ${r.result.racks.join(', ')}, ${r.result.devices.length} device(s), ${r.result.cables.length} connection(s).` });
  };
  const save = () => {
    const rackIds = Object.keys(selR).filter((k) => selR[k]);
    const deviceIds = Object.keys(selD).filter((k) => selD[k]);
    if (!rackIds.length && !deviceIds.length) return toast('Tick at least one rack or device.', true);
    const pkg = A2().capturePackage(getFile(), { name: name.trim() || 'Package', rackIds, deviceIds });
    const next = [...loadPackages(), pkg];
    if (!savePackages(next)) return toast('Could not save in this browser (storage full?). Download it instead.', true);
    setList(next); setSelR({}); setSelD({}); setName('');
    toast(`Saved "${pkg.name}" to your package library.`);
  };
  const remove = (id) => { const next = loadPackages().filter((p) => p.id !== id); savePackages(next); setList(next); };
  const all = [...list, ...tpls.map((t) => ({ ...t, fromTemplate: true }))];
  const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId);
  return F(
    h('div', { className: 'glp-row' }, h('span', { className: 'glp-faint' }, 'Add into zone'), h(Select, { value: zone, onChange: setZone, options: [['', 'Keep saved zones'], ...zoneOptions(f).slice(1)], 'aria-label': 'Zone for added package' })),
    h(Result, { res, onClose: () => setRes(null) }),
    all.length ? h('table', { className: 'glp-table' },
      h('thead', null, h('tr', null, ['Package', 'Contents', 'From', 'Saved', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, all.map((p) => h('tr', { key: p.id },
        h('td', null, h('b', null, p.name), p.fromTemplate ? h(Pill, { tone: 'info' }, 'rack template') : null),
        h('td', null, `${p.counts?.racks ?? p.racks.length} rack(s) · ${p.counts?.devices ?? 0} device(s) · ${p.counts?.cables ?? 0} connection(s)`),
        h('td', null, p.source?.show || '—'),
        h('td', null, p.savedAt ? new Date(p.savedAt).toLocaleDateString() : '—'),
        h('td', null, h(Btn, { small: true, primary: true, onClick: () => apply(p) }, 'Add to show'), ' ',
          h(Btn, { small: true, onClick: () => download(`${p.name.replace(/[^\w-]+/g, '_')}.genlock-package.json`, JSON.stringify(p, null, 1), 'application/json') }, 'Download'), ' ',
          !p.fromTemplate && h(Btn, { small: true, onClick: () => remove(p.id) }, 'Delete')))))) : h(Empty, { title: 'No saved packages yet.' }, h('p', { className: 'glp-dim' }, 'Save racks and gear from this show below; they can then be added to any show.')),
    h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, 'Save a package from this show'),
      h('p', { className: 'glp-faint' }, 'Racks come with everything in them, their patch panels and internal wiring. Connections between items in the package are kept. Verification and packing state are not carried over.'),
      h('div', { className: 'gle-checks' },
        Object.values(f.racks).map((r) => h('label', { key: r.id }, h('input', { type: 'checkbox', checked: !!selR[r.id], onChange: (e) => setSelR({ ...selR, [r.id]: e.target.checked }) }), ` ${G.model.rackCode(r)} · ${r.name.replace(/^R\d+\s*·\s*/, '')}`)),
        loose.map((d) => h('label', { key: d.id }, h('input', { type: 'checkbox', checked: !!selD[d.id], onChange: (e) => setSelD({ ...selD, [d.id]: e.target.checked }) }), ` ${d.label}`))),
      h('div', { className: 'glp-row' }, h('input', { placeholder: 'Package name', value: name, onChange: (e) => setName(e.target.value), 'aria-label': 'Package name' }), h(Btn, { primary: true, onClick: save }, 'Save package'))),
  );
}

// ---------------------------------------------------------------- 4. copy from another show

function CopyTab() {
  const f = useFile();
  const [shows, setShows] = useState(null);
  const [sid, setSid] = useState('');
  const [selR, setSelR] = useState({});
  const [selD, setSelD] = useState({});
  const [zone, setZone] = useState('');
  const [res, setRes] = useState(null);
  useEffect(() => {
    let live = true;
    (A().listShows?.() ?? Promise.resolve([])).then((s) => live && setShows(s.filter((x) => x.id !== f.show.id && x.file))).catch(() => live && setShows([]));
    return () => { live = false; };
  }, [f.show.id]);
  if (!shows) return h('p', { className: 'glp-dim' }, 'Reading your shows…');
  if (!shows.length) return h(Empty, { title: 'No other shows on this device.' }, h('p', { className: 'glp-dim' }, 'Shows saved in this browser appear here.'));
  const src = shows.find((s) => s.id === sid)?.file ?? null;
  const cand = src ? A2().copyCandidates(src) : null;
  const go = () => {
    const rackIds = Object.keys(selR).filter((k) => selR[k]);
    const deviceIds = Object.keys(selD).filter((k) => selD[k]);
    if (!rackIds.length && !deviceIds.length) return toast('Tick at least one rack or device.', true);
    const r = commit(`Copy from ${src.show.name}`, (x) => A2().copyFromShow(x, src, { rackIds, deviceIds, zone }), ['racks', 'signal', 'venue', 'binder']);
    if (r.ok && r.result.error) return toast(r.result.error, true);
    if (r.ok) { setRes({ ...r.result, summary: `Copied from ${src.show.name}: ${r.result.racks.length} rack(s), ${r.result.devices.length} device(s), ${r.result.cables.length} connection(s).` }); setSelR({}); setSelD({}); }
  };
  return F(
    h('p', { className: 'glp-dim' }, 'Copies get new IDs in this show. The other show is not changed and nothing stays linked to it.'),
    h('div', { className: 'glp-row' },
      h(Select, { value: sid, onChange: (v) => { setSid(v); setSelR({}); setSelD({}); setRes(null); }, options: [['', 'Pick a show'], ...shows.map((s) => [s.id, `${s.name}${s.updatedAt ? ` · saved ${new Date(s.updatedAt).toLocaleDateString()}` : ''}`])], 'aria-label': 'Show to copy from' }),
      h(Select, { value: zone, onChange: setZone, options: [['', 'Keep zones'], ...zoneOptions(f).slice(1)], 'aria-label': 'Zone for copies' })),
    h(Result, { res, onClose: () => setRes(null) }),
    cand && h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, `Racks (${cand.racks.length})`),
      cand.racks.length ? h('div', { className: 'gle-checks' }, cand.racks.map((r) => h('label', { key: r.id }, h('input', { type: 'checkbox', checked: !!selR[r.id], onChange: (e) => setSelR({ ...selR, [r.id]: e.target.checked }) }), ` ${r.code} · ${String(r.name).replace(/^R\d+\s*·\s*/, '')} · ${r.ru} RU · ${r.devices} devices`))) : h('p', { className: 'glp-faint' }, 'None.'),
      h('div', { className: 'glp-cap' }, `Equipment not in a rack (${cand.loose.length})`),
      cand.loose.length ? h('div', { className: 'gle-checks' }, cand.loose.map((d) => h('label', { key: d.id }, h('input', { type: 'checkbox', checked: !!selD[d.id], onChange: (e) => setSelD({ ...selD, [d.id]: e.target.checked }) }), ` ${d.label}`, d.profile ? h('span', { className: 'glp-faint' }, ` · ${d.profile}`) : null))) : h('p', { className: 'glp-faint' }, 'None.'),
      h('p', { className: 'glp-faint' }, 'LED walls, venue pieces and binder pages are not copied here; use the Screens and Venue tools for those.'),
      h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: go }, 'Copy into this show'))),
  );
}

// ---------------------------------------------------------------- 5. import

const SAMPLE = 'name,model,qty,rack,ru,side,zone,label\r\nSony HXCU-FB80 CCU,HXCU-FB80,2,R02,,front,videoWorld,\r\nMystery converter,,1,,,,,\r\n';

function ImportTab() {
  const f = useFile();
  const [text, setText] = useState('');
  const [pv, setPv] = useState(null);
  const [skip, setSkip] = useState({});
  const [choices, setChoices] = useState({});
  const [res, setRes] = useState(null);
  const lib = useMemo(() => A2().libraryEntries(f, appLibrary()), [f.gearProfiles]);
  const preview = (t = text) => { setPv(A2().previewImport(getFile(), t, appLibrary())); setSkip({}); setChoices({}); setRes(null); };
  const onFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20e6) return toast('That file is over 20 MB.', true);
    file.text().then((t) => { setText(t); preview(t); });
  };
  const apply = () => {
    const r = commit('Import equipment', (x) => A2().applyImport(x, pv, appLibrary(), { choices, skip: Object.keys(skip).filter((k) => skip[k]).map(Number) }), ['racks', 'signal', 'venue', 'binder']);
    if (r.ok && r.result.error) return toast(r.result.error, true);
    if (r.ok) {
      const n = r.result.devices?.length ?? 0;
      setRes({ ...r.result, summary: pv.format === 'package' ? `Imported: ${r.result.racks.length} rack(s), ${n} device(s), ${r.result.cables.length} connection(s).` : `Imported ${n} device(s)${r.result.placeholders ? `, ${r.result.placeholders} as unverified placeholder definitions` : ''}.` });
      setPv(null);
    }
  };
  const near = (row) => {
    const w = String(row.model || row.name).toLowerCase().split(/\s+/).filter((x) => x.length > 2)[0];
    return w ? lib.filter((p) => `${p.name} ${p.model ?? ''}`.toLowerCase().includes(w)).slice(0, 25) : [];
  };
  return F(
    h('p', { className: 'glp-dim' }, 'CSV (columns: name, model, qty, rack, ru, side, zone, label) or JSON (a GENLOCK package, rack template or show file). You see exactly what will happen before anything changes.'),
    h('div', { className: 'glp-row' },
      h('input', { type: 'file', accept: '.csv,.tsv,.txt,.json', onChange: onFile, 'aria-label': 'Import file' }),
      h(Btn, { small: true, onClick: () => download('genlock-import-template.csv', SAMPLE) }, 'Download CSV template')),
    h('textarea', { className: 'gle-paste', rows: 5, value: text, onChange: (e) => setText(e.target.value), placeholder: '…or paste CSV / JSON here', 'aria-label': 'Paste import data' }),
    h('div', { className: 'glp-row' }, h(Btn, { onClick: () => preview() }, 'Preview')),
    h(Result, { res, onClose: () => setRes(null) }),
    pv?.error && h('p', { className: 'glp-warn', role: 'alert' }, pv.error),
    pv && !pv.error && h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, 'Preview'),
      h('p', null, pv.summary),
      pv.format === 'rows' && h('table', { className: 'glp-table' },
        h('thead', null, h('tr', null, ['Row', 'Item', 'Qty', 'Definition', 'Rack', 'Notes', 'Skip'].map((x) => h('th', { key: x }, x)))),
        h('tbody', null, pv.rows.map((r) => h('tr', { key: r.i, 'data-skip': r.skip || skip[r.i] || undefined },
          h('td', null, r.i + 2),
          h('td', null, h('b', null, r.name || '—'), r.label ? h('div', { className: 'glp-faint' }, r.label) : null),
          h('td', null, r.qty),
          h('td', null, r.skip ? '—' : h(Select, { value: choices[r.i] ?? r.matchId ?? '', onChange: (v) => setChoices({ ...choices, [r.i]: v }), 'aria-label': `Definition for row ${r.i + 2}`,
            options: [['', 'Placeholder (unverified)'], ...[...new Map([...(r.matchId ? [lib.find((p) => p.id === r.matchId)] : []), ...near(r)].filter(Boolean).map((p) => [p.id, p])).values()].map((p) => [p.id, `${p.name}${p.id === r.matchId ? ` (matched by ${r.by})` : ''}`])] })),
          h('td', null, r.rackId ? G.model.rackCode(f.racks[r.rackId]) : r.rackTxt ? h('span', { className: 'glp-warn' }, `${r.rackTxt}?`) : '—', r.ru ? ` U${r.ru}` : ''),
          h('td', null, r.issues.map((x, k) => h('div', { key: k, className: x.sev === 'info' ? 'glp-faint' : 'glp-warn' }, x.text))),
          h('td', null, r.skip ? 'skipped' : h('input', { type: 'checkbox', checked: !!skip[r.i], onChange: (e) => setSkip({ ...skip, [r.i]: e.target.checked }), 'aria-label': `Skip row ${r.i + 2}` })))))),
      h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: apply }, 'Import into this show'), h(Btn, { onClick: () => setPv(null) }, 'Cancel'))),
  );
}
