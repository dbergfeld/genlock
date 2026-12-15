// Rack engineering workspace: overview, front/rear elevations, internal wiring editor,
// patch panels, external connections, power, network, inventory, documentation,
// verification and revision history for one rack. Everything reads and writes the show's
// own devices / ports / cables / racks / patchPanels.
import { h, F, useState, useEffect, useFile, useMemo, commit, toast, Link, prodHref, getFile, download } from '../runtime.js';
import { Btn, Pill, Empty, Select, Modal } from '../widgets.js';
import { G, DemoButton, useQuery, q, hrefFor, SignalTag, fmtLen, whoAmI } from './common.js';
import { ConnectForm, CableTable, TraceModal, openTrace } from './cables.js';
import { PanelDesigner } from './patch.js';
import { rackDocs } from './docs.js';
import { RackFace } from './rackface.js';

const TABS = [['overview', 'Overview'], ['front', 'Front'], ['rear', 'Rear'], ['wiring', 'Internal wiring'], ['panels', 'Patch panels'], ['external', 'External'], ['power', 'Power'], ['network', 'Network'], ['inventory', 'Inventory'], ['docs', 'Documentation'], ['verify', 'Verification'], ['history', 'Revisions']];
const U = 22; // px per rack unit

export function RackIndex() {
  const f = useFile();
  const racks = Object.values(f.racks);
  const [name, setName] = useState('');
  const [ru, setRu] = useState('12');
  const add = () => {
    const r = commit('Add rack', (x) => G.racks.createRack(x, { name, ru: +ru }), ['racks', 'binder']);
    if (r.ok && r.result.error) toast(r.result.error, true);
    else if (r.ok) location.hash = q('rack', { r: r.result.id });
  };
  const tpls = loadTemplates();
  const applyTpl = (t) => {
    const r = commit(`Add rack from template ${t.name}`, (x) => G.racks.applyRackTemplate(x, t), ['racks', 'signal', 'binder']);
    if (r.ok && r.result?.error) toast(r.result.error, true);
    else if (r.ok) location.hash = q('rack', { r: r.result.id });
  };
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Rack engineering'), h('h2', null, `${racks.length} rack${racks.length === 1 ? '' : 's'}`)), h('span', { className: 'glp-sp' }),
      h('input', { placeholder: 'Rack name', value: name, onChange: (e) => setName(e.target.value), style: { width: 160 } }),
      h(Select, { value: ru, onChange: setRu, options: G.racks.RACK_SIZES.map((n) => [String(n), `${n} RU`]), 'aria-label': 'Rack height' }),
      h(Btn, { primary: true, onClick: add }, '+ New rack')),
    racks.length ? h('div', { className: 'glp-grid' }, racks.map((r) => {
      const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === r.id);
      const cab = G.wiring.cablesForRack(f, r.id);
      const wt = G.racks.rackWeight(f, r.id);
      return h('div', { key: r.id, className: 'glp-card' },
        h('div', { className: 'glp-row' }, h('b', null, r.name), h('span', { className: 'glp-sp' }), h(Pill, { tone: 'info' }, `${r.ru} RU`)),
        h('div', { className: 'glp-faint' }, `${devs.length} devices · ${cab.internal.length} internal · ${cab.external.length} external · ${wt.lb} lb${wt.unknown ? ` + ${wt.unknown} unknown` : ''}`),
        h('div', { className: 'glp-row' }, h(Link, { to: q('rack', { r: r.id }), className: 'glp-btn', 'data-primary': true, 'data-small': true }, 'Open rack'), h(Link, { to: q('rack', { r: r.id, tab: 'wiring' }), className: 'glp-btn', 'data-small': true }, 'Wiring')));
    })) : h(Empty, { title: 'No racks in this show yet.' }, h('p', { className: 'glp-dim' }, 'Create a rack, or add one from a saved rack template. To try the tools first, open the demo show (a separate show).'), h(DemoButton)),
    tpls.length > 0 && h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Saved rack templates'),
      h('ul', { className: 'gle-list' }, tpls.map((t) => h('li', { key: t.id }, h('b', null, t.name), h('span', { className: 'glp-faint' }, ` · ${t.devices.length} devices · ${t.cables.length} internal cables · saved ${new Date(t.savedAt).toLocaleDateString()}`), ' ', h(Btn, { small: true, onClick: () => applyTpl(t) }, 'Add to show'), ' ', h(Btn, { small: true, onClick: () => { saveTemplates(loadTemplates().filter((x) => x.id !== t.id)); toast('Template removed from your library.'); location.hash = location.hash; } }, 'Delete'))))),
  );
}

// rack templates are part of the user's library (this browser), never the show
const TPL_KEY = 'genlock.eng.rackTemplates';
export function loadTemplates() {
  try {
    return JSON.parse(localStorage.getItem(TPL_KEY) || '[]');
  } catch {
    return [];
  }
}
function saveTemplates(list) {
  try {
    localStorage.setItem(TPL_KEY, JSON.stringify(list));
    return true;
  } catch (e) {
    toast('Could not save the template in this browser: ' + e.message, true);
  }
}

export function RackView() {
  const Q = useQuery();
  const f = useFile();
  const id = Q.get('r');
  const rack = id ? f.racks[id] : null;
  const [tab, setTab] = useState(Q.get('tab') || 'overview');
  const [sel, setSel] = useState(Q.get('d') || null);
  // the view stays mounted while the hash changes, so follow ?tab= / ?d= when they change
  const qTab = Q.get('tab'), qD = Q.get('d');
  useEffect(() => { if (qTab) setTab(qTab); }, [qTab, id]);
  useEffect(() => { if (qD) setSel(qD); }, [qD, id]);
  if (!rack) return h(RackIndex);
  return F(
    h('div', { className: 'glp-head' },
      h('div', null, h(Link, { to: prodHref('rack'), className: 'glp-link glp-cap' }, '‹ All racks'), h('h2', null, rack.name)),
      h('span', { className: 'glp-dim' }, `${rack.ru} RU · ${rack.zone || 'no location'}${rack.caseProfile ? ' · ' + rack.caseProfile : ''}`),
      h('span', { className: 'glp-sp' }),
      h(RackActions, { rack })),
    h('div', { className: 'glp-tabs', role: 'tablist' }, TABS.map(([k, n]) => h('button', { key: k, role: 'tab', className: 'glp-tab', 'aria-selected': tab === k, onClick: () => setTab(k) }, n))),
    h('div', { className: 'gle-tab' },
      tab === 'overview' && h(Overview, { rack }),
      (tab === 'front' || tab === 'rear') && h(FaceTab, { key: tab, rack, side: tab, sel, setSel, focusPort: Q.get('p'), focusCable: Q.get('c') }),
      tab === 'wiring' && h(Wiring, { rack, sel, setSel, focus: Q.get('c') }),
      tab === 'panels' && h(Panels, { rack }),
      tab === 'external' && h(External, { rack }),
      tab === 'power' && h(PowerTab, { rack }),
      tab === 'network' && h(NetworkTab, { rack }),
      tab === 'inventory' && h(Inventory, { rack }),
      tab === 'docs' && h(Docs, { rack }),
      tab === 'verify' && h(Verify, { rack }),
      tab === 'history' && h(History, { rack })),
    h(TraceModal),
  );
}

function RackActions({ rack }) {
  const [naming, setNaming] = useState(null); // template name while the inline form is open
  const save = () => {
    const name = (naming ?? '').trim();
    if (!name) return toast('Give the template a name.', true);
    const t = G.racks.rackToTemplate(getFile(), rack.id, name);
    if (!saveTemplates([...loadTemplates(), t])) return toast('Could not save in this browser (storage full?).', true);
    setNaming(null);
    toast(`Saved "${name}" to your rack templates (devices, panels and internal wiring). The show is unchanged.`);
  };
  const dup = () => {
    const t = G.racks.rackToTemplate(getFile(), rack.id, rack.name);
    const r = commit(`Duplicate ${rack.name}`, (x) => G.racks.applyRackTemplate(x, t), ['racks', 'signal', 'binder']);
    if (r.ok && !r.result?.error) location.hash = q('rack', { r: r.result.id });
  };
  if (naming != null) return h('form', { className: 'glp-row', onSubmit: (e) => { e.preventDefault(); save(); } },
    h('input', { autoFocus: true, value: naming, onChange: (e) => setNaming(e.target.value), 'aria-label': 'Template name', placeholder: 'Template name' }),
    h(Btn, { small: true, primary: true, type: 'submit' }, 'Save template'), h(Btn, { small: true, type: 'button', onClick: () => setNaming(null) }, 'Cancel'));
  return F(h('a', { className: 'glp-btn', 'data-primary': '1', href: q('add', { m: 'library', rack: rack.id }) }, '+ Add equipment'), h(Btn, { small: true, onClick: dup }, 'Duplicate rack'), h(Btn, { small: true, onClick: () => setNaming(rack.name.replace(/^R\d+\s*·\s*/, '')) }, 'Save as template'));
}

function Overview({ rack }) {
  const f = useFile();
  const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id);
  const cab = G.wiring.cablesForRack(f, rack.id);
  const wt = G.racks.rackWeight(f, rack.id);
  const pw = G.racks.rackPower(f, rack.id);
  const occ = G.racks.occupancy(f, rack.id).filter((o) => !o.depth);
  const used = new Set(occ.map((o) => `${o.side}${o.u}`)).size;
  const F0 = G.validate.validate(f).filter((x) => x.links.rack === rack.id || devs.some((d) => d.id === x.links.device) || [...cab.internal, ...cab.external].some((c) => c.id === x.links.cable));
  const set = (k, v) => commit(`Rack ${k}`, (x) => { x.racks[rack.id][k] = v; }, ['racks', 'binder']);
  return h('div', { className: 'gle-cols' },
    h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Rack'),
      h('div', { className: 'gle-kv' },
        h('span', null, 'ID'), h('b', null, G.model.rackCode(rack)),
        h('span', null, 'Name'), h('input', { defaultValue: rack.name, onBlur: (e) => e.target.value.trim() && e.target.value !== rack.name && set('name', e.target.value.trim()) }),
        h('span', null, 'Height'), h(Select, { value: String(rack.ru), onChange: (v) => { const over = devs.find((d) => d.rack.ru + G.racks.span(f, d) - 1 > +v); over ? toast(`${over.label} sits above U${v}. Move it first.`, true) : set('ru', +v); }, options: G.racks.RACK_SIZES.map((n) => [String(n), `${n} RU`]) }),
        h('span', null, 'Location'), h('input', { defaultValue: rack.zone ?? '', onBlur: (e) => e.target.value !== (rack.zone ?? '') && set('zone', e.target.value) }),
        h('span', null, 'Case'), h('input', { defaultValue: rack.caseProfile ?? '', onBlur: (e) => e.target.value !== (rack.caseProfile ?? '') && set('caseProfile', e.target.value) }),
        h('span', null, 'Depth (in)'), h('input', { type: 'number', defaultValue: rack.depthIn ?? '', onBlur: (e) => set('depthIn', e.target.value ? +e.target.value : null) }))),
    h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Totals'),
      h('div', { className: 'gle-kv' },
        h('span', null, 'Units used'), h('b', null, `${used} of ${rack.ru * 2} (front + rear)`),
        h('span', null, 'Devices'), h('b', null, devs.length),
        h('span', null, 'Internal cables'), h('b', null, cab.internal.length),
        h('span', null, 'External connections'), h('b', null, cab.external.length),
        h('span', null, 'Equipment weight'), h('b', null, `${wt.lb} lb${wt.unknown ? ` (+${wt.unknown} without a weight)` : ''}`),
        h('span', null, 'Power (definition max)'), h('b', null, `${pw.w} W${pw.unknown ? ` (+${pw.unknown} without a figure)` : ''}`))),
    h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, `Findings (${F0.length})`),
      F0.length ? h('ul', { className: 'gle-list' }, F0.slice(0, 15).map((x) => h('li', { key: x.id }, h(Pill, { tone: x.severity === 'critical' || x.severity === 'blocking' ? 'bad' : 'warn' }, x.severity), ' ', hrefFor(f, x.links) ? h(Link, { to: hrefFor(f, x.links), className: 'glp-link' }, x.title) : x.title))) : h('p', { className: 'glp-dim' }, 'No findings for this rack.')),
  );
}

// ---------------------------------------------------------------- elevation

const FACE_MODES = [['real', 'Real'], ['tidy', 'Tidy'], ['simple', 'Simple']];
/** Front / rear tab: the physical face with cables (real or tidy), or the simple elevation. */
function FaceTab({ rack, side, sel, setSel, focusPort, focusCable }) {
  const [mode, setMode0] = useState(() => { try { return localStorage.getItem('genlock.rackface.mode') || 'real'; } catch { return 'real'; } });
  const setMode = (m) => { setMode0(m); try { localStorage.setItem('genlock.rackface.mode', m); } catch {} };
  const bar = h('div', { className: 'glp-row grf-modes', role: 'radiogroup', 'aria-label': 'Cable drawing' },
    h('span', { className: 'glp-cap' }, 'Cables'),
    FACE_MODES.map(([k, n]) => h('button', { key: k, type: 'button', role: 'radio', 'aria-checked': mode === k, className: 'glp-btn', 'data-small': true, 'data-primary': mode === k || undefined, onClick: () => setMode(k) }, n)),
    h('span', { className: 'glp-faint' }, mode === 'real' ? 'Cables hang by their real length.' : mode === 'tidy' ? 'Cables dressed along the side lacing channels.' : 'Units only.'));
  if (mode === 'simple') return F(bar, h(Elevation, { rack, side, sel, setSel }));
  return F(bar, h(RackFace, { rack, side, sel, setSel, mode, focusPort, focusCable, Aside: h(DeviceSide, { rack, side, sel, setSel }) }));
}

function Elevation({ rack, side, sel, setSel }) {
  const f = useFile();
  const [detail, setDetail] = useState(false);
  const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id);
  const H = rack.ru * U;
  const W = 420;
  const yOf = (u, n) => H - (u + n - 1) * U;
  const [drag, setDrag] = useState(null);
  const drop = (u) => {
    if (!drag) return;
    const r = commit(`Move ${f.devices[drag].label} to U${u}`, (x) => G.racks.moveInRack(x, drag, { ru: u, side }), ['racks', 'binder']);
    if (r.ok && r.result?.error) toast(r.result.error, true);
    setDrag(null);
  };
  const occ = G.racks.occupancy(f, rack.id);
  return h('div', { className: 'gle-elev-wrap' },
    h('div', null,
      h('div', { className: 'glp-row' }, h('b', null, side === 'front' ? 'Front elevation' : 'Rear elevation'), h('span', { className: 'glp-sp' }), h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: detail, onChange: (e) => setDetail(e.target.checked) }), ' Detailed (ports)')),
      h('svg', { className: 'gle-elev', viewBox: `0 0 ${W + 60} ${H + 20}`, width: W + 60, role: 'img', 'aria-label': `${rack.name} ${side} elevation` },
        h('rect', { x: 30, y: 0, width: W, height: H, className: 'gle-rail' }),
        Array.from({ length: rack.ru }, (_, i) => {
          const u = i + 1;
          const y = H - u * U;
          const blocked = occ.find((o) => o.u === u && o.side === side);
          return h('g', { key: u, onDragOver: (e) => e.preventDefault(), onDrop: () => drop(u) },
            h('rect', { x: 30, y, width: W, height: U, className: 'gle-u', 'data-busy': blocked ? (blocked.depth ? 'depth' : '1') : undefined }),
            h('text', { x: 24, y: y + U * 0.68, className: 'gle-un', textAnchor: 'end' }, u),
            blocked?.depth && h('text', { x: 36, y: y + U * 0.68, className: 'gle-faint' }, `behind ${f.devices[blocked.deviceId].label} (full depth)`));
        }),
        devs.filter((d) => (d.rack.side ?? 'front') === side).map((d) => {
          const n = G.racks.span(f, d);
          const p = G.model.profileOf(f, d);
          const y = yOf(d.rack.ru, n);
          const ports = G.model.portsOf(f, d.id);
          const isPanel = !!d.eng?.panelId;
          return h('g', { key: d.id, className: 'gle-dev', 'data-sel': sel === d.id || undefined, draggable: true, onDragStart: () => setDrag(d.id), onClick: () => setSel(d.id), tabIndex: 0, role: 'button', 'aria-label': `${d.label} at U${d.rack.ru}`, onKeyDown: (e) => e.key === 'Enter' && setSel(d.id) },
            h('rect', { x: 32, y: y + 1, width: W - 4, height: n * U - 2, rx: 3, className: isPanel ? 'gle-devbox gle-panelbox' : 'gle-devbox' }),
            h('text', { x: 40, y: y + 15, className: 'gle-devname' }, d.label),
            h('text', { x: W + 22, y: y + 15, className: 'gle-faint', textAnchor: 'end' }, `${p?.name ?? 'no definition'}${n > 1 ? ` · ${n}U` : ''}`),
            detail && n * U >= 22 && ports.slice(0, 40).map((pt, i) => h('g', { key: pt.id }, h('rect', { x: 40 + i * 9.6, y: y + n * U - 10, width: 8, height: 6, rx: 1, className: 'gle-chip', style: { fill: G.ports.SIGNAL_BY_ID[G.ports.portSignal(pt)]?.color } }, h('title', null, `${pt.label} · ${pt.connector}`)))));
        }),
      ),
      h('p', { className: 'glp-faint' }, 'Drag a device onto a unit to move it. Click a device to inspect it.')),
    h(DeviceSide, { rack, side, sel, setSel }),
  );
}

function DeviceSide({ rack, side, sel, setSel }) {
  const f = useFile();
  const d = sel ? f.devices[sel] : null;
  const profiles = useMemo(() => Object.values(f.gearProfiles).filter((p) => (p.ru ?? 0) > 0 && !['LED tiles', 'LED frames', 'Cable types', 'Connectors'].includes(p.cat)).sort((a, b) => `${a.cat}${a.name}`.localeCompare(`${b.cat}${b.name}`)), [f.gearProfiles]);
  const [pid, setPid] = useState(profiles[0]?.id ?? '');
  const [at, setAt] = useState('');
  const add = () => {
    const r = commit('Add to rack', (x) => G.racks.addDevice(x, { profileId: pid, rackId: rack.id, ru: at ? +at : null, side }), ['racks', 'signal', 'binder']);
    if (r.ok && r.result.error) toast(r.result.error, true);
    else if (r.ok) setSel(r.result.id);
  };
  return h('aside', { className: 'glp-panel gle-insp' },
    h('div', { className: 'glp-cap' }, 'Add equipment'),
    profiles.length ? F(
      h(Select, { value: pid, onChange: setPid, options: profiles.map((p) => [p.id, `${p.cat} · ${p.name} (${p.ru}U)`]), 'aria-label': 'Definition' }),
      h('div', { className: 'glp-row' }, h('input', { type: 'number', min: 1, max: rack.ru, placeholder: 'U (auto)', value: at, onChange: (e) => setAt(e.target.value), style: { width: 90 } }), h(Btn, { primary: true, small: true, onClick: add }, `Add to ${side}`)),
      h('p', { className: 'glp-faint' }, 'Lists rack-mount definitions in this show’s library. Use + Add to show for the full catalog.')) : h('p', { className: 'glp-dim' }, 'No rack-mount definitions in this show yet. Use + Add to show.'),
    d && d.rack?.rackId === rack.id && h(DeviceInspector, { d, rack, setSel }),
  );
}

function DeviceInspector({ d, rack, setSel }) {
  const f = useFile();
  const p = G.model.profileOf(f, d);
  const ports = G.model.portsOf(f, d.id);
  const idx = G.model.cableIndex(f);
  const others = Object.values(f.gearProfiles).filter((x) => x.id !== d.profileId && (x.ru ?? 0) > 0 && x.cat === p?.cat);
  const [rep, setRep] = useState(others[0]?.id ?? '');
  const act = (label, fn) => {
    const r = commit(label, fn, ['racks', 'signal', 'binder']);
    if (r.ok && r.result?.error) toast(r.result.error, true);
    return r;
  };
  return h('div', { className: 'gle-insp-dev' },
    h('div', { className: 'glp-cap' }, 'Selected'),
    h('input', { defaultValue: d.label, key: d.id + d.label, onBlur: (e) => e.target.value.trim() && e.target.value !== d.label && act('Rename device', (x) => { x.devices[d.id].label = e.target.value.trim(); }), 'aria-label': 'Device name' }),
    h('div', { className: 'glp-faint' }, `${p?.name ?? 'No definition'} · U${d.rack.ru} ${d.rack.side ?? 'front'} · ${G.racks.span(f, d)} RU${p?.lb ? ` · ${p.lb} lb` : ''}${p?.w ? ` · ${p.w} W` : ''}${p?.est ? ' · spec estimated' : ''}`),
    h('div', { className: 'glp-row' },
      h(Btn, { small: true, onClick: () => act('Flip side', (x) => G.racks.moveInRack(x, d.id, { ru: d.rack.ru, side: (d.rack.side ?? 'front') === 'front' ? 'rear' : 'front' })) }, 'Flip front/rear'),
      h(Btn, { small: true, onClick: () => { const r = act(`Duplicate ${d.label}`, (x) => G.racks.duplicateDevice(x, d.id)); r.ok && r.result?.id && setSel(r.result.id); } }, 'Duplicate'),
      h(Btn, { small: true, onClick: () => act(`Take ${d.label} out of the rack`, (x) => G.racks.unrack(x, d.id)) }, 'Unrack'),
      h(Btn, { small: true, onClick: () => openTrace({ deviceId: d.id }) }, 'Trace signal')),
    others.length > 0 && h('div', { className: 'glp-row' }, h(Select, { value: rep, onChange: setRep, options: others.map((x) => [x.id, x.name]), 'aria-label': 'Replace with' }), h(Btn, { small: true, onClick: () => act(`Replace ${d.label}`, (x) => G.racks.replaceDevice(x, d.id, rep)) }, 'Replace')),
    !ports.length && p?.ports && h(Btn, { small: true, primary: true, onClick: () => act(`Create ports for ${d.label}`, (x) => { G.ports.ensureDevicePorts(x, d.id); }) }, 'Create ports from definition'),
    h('div', { className: 'glp-cap' }, `Ports (${ports.length})`),
    h('ul', { className: 'gle-ports' }, ports.map((pt) => h('li', { key: pt.id }, h(SignalTag, { id: G.ports.portSignal(pt) }), ` ${pt.label}`, h('span', { className: 'glp-faint' }, ` ${pt.dir} · ${pt.connector}`), (idx.get(pt.id) ?? []).map((c) => h('span', { key: c.id, className: 'glp-pill', 'data-tone': 'info' }, c.cable_tag))))),
  );
}

// ---------------------------------------------------------------- internal wiring

function Wiring({ rack, sel, setSel, focus }) {
  const f = useFile();
  const [pick, setPick] = useState(null); // source port id
  const [pair, setPair] = useState(null); // {from,to}
  const [show, setShow] = useState({ all: true, ids: true, len: true, conn: false, signal: '', onlySel: false, unresolved: false, unverified: false });
  const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
  const cab = G.wiring.cablesForRack(f, rack.id);
  const clickPort = (pid) => {
    if (!pick) return setPick(pid);
    if (pick === pid) return setPick(null);
    setPair({ from: pick, to: pid });
    setPick(null);
  };
  const visible = cab.internal.filter((c) => {
    if (!show.all) return false;
    const d = G.wiring.describe(f, c);
    if (show.signal && d.signal !== show.signal) return false;
    if (show.onlySel && sel && d.fromDevice?.id !== sel && d.toDevice?.id !== sel) return false;
    if (show.unverified && d.verify === 'verified') return false;
    if (show.unresolved && d.spec && d.ft != null) return false;
    return true;
  });
  const T = (k) => h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: !!show[k], onChange: (e) => setShow({ ...show, [k]: e.target.checked }) }), ' ', { all: 'Show connections', ids: 'Cable IDs', len: 'Lengths', conn: 'Connectors', onlySel: 'Selected device only', unresolved: 'Unresolved only', unverified: 'Unverified only' }[k]);
  return F(
    h('div', { className: 'glp-row gle-tools' }, T('all'), T('ids'), T('len'), T('conn'), T('onlySel'), T('unresolved'), T('unverified'),
      h(Select, { value: show.signal, onChange: (v) => setShow({ ...show, signal: v }), options: [['', 'All signals'], ...G.ports.SIGNALS.map((s) => [s.id, s.name])], 'aria-label': 'Signal type' })),
    h('p', { className: 'glp-faint' }, pick ? `Source: ${G.model.portName(f, pick)}. Now click the destination port (Esc to cancel).` : 'Click a port, then a second port, to create a connection. You can also drag from one port to another.'),
    h(WiringCanvas, { rack, devs, cables: visible, show, pick, clickPort, sel, setSel, onPair: setPair, focus }),
    pair && h(Modal, { title: 'New internal connection', onClose: () => setPair(null) }, h(ConnectForm, { from: pair.from, to: pair.to, onDone: () => setPair(null) })),
    h('h3', { className: 'gle-h' }, `Internal wiring schedule (${cab.internal.length})`),
    h(CableTable, { cables: cab.internal, focus, cols: 'internal' }),
  );
}

/** Rear wiring view: devices stacked by rack position, ports as chips, cables as paths. */
function WiringCanvas({ rack, devs, cables, show, pick, clickPort, sel, setSel, onPair, focus }) {
  const f = useFile();
  const [drag, setDrag] = useState(null);
  const ROWH = 54;
  const CHIP = 56;
  const W = Math.max(900, 180 + Math.max(0, ...devs.map((d) => G.model.portsOf(f, d.id).length)) * CHIP);
  const pos = new Map();
  devs.forEach((d, i) => {
    G.model.portsOf(f, d.id).forEach((p, j) => pos.set(p.id, { x: 180 + j * CHIP + CHIP / 2, y: i * ROWH + 38 }));
  });
  const H = devs.length * ROWH + 20;
  // label boxes already drawn plus the port chips, so labels land in the gaps between rows
  const placed = [...pos.values()].map((P) => ({ x: P.x, cy: P.y - 2, w: CHIP - 6, h: 20 }));
  const spot = (x, y, w) => {
    const hit = (yy) => placed.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.cy - (yy - 3)) < (b.h + 10) / 2);
    let yy = y;
    for (let k = 1; k <= 16 && hit(yy); k++) yy = y + (k % 2 ? 1 : -1) * 6 * Math.ceil(k / 2);
    placed.push({ x, cy: yy - 3, w, h: 10 });
    return yy;
  };
  const paths = cables.map((c, i) => {
    const a = pos.get(c.source_port_id);
    const b = pos.get(c.destination_port_id);
    if (!a || !b) return null;
    const d = G.wiring.describe(f, c);
    const s = G.ports.SIGNAL_BY_ID[d.signal] ?? G.ports.SIGNAL_BY_ID.UNASSIGNED;
    const bow = 18 + (i % 5) * 7;
    const midY = Math.max(a.y, b.y) + bow;
    const path = a.y === b.y ? `M${a.x},${a.y + 8} C${a.x},${midY} ${b.x},${midY} ${b.x},${b.y + 8}` : `M${a.x},${a.y + 8} C${a.x + 40},${(a.y + b.y) / 2} ${b.x - 40},${(a.y + b.y) / 2} ${b.x},${b.y + 8}`;
    const lbl = [show.ids && c.cable_tag, show.len && d.ft != null && `${d.m} m`, show.conn && `${d.connA}→${d.connB}`].filter(Boolean).join(' · ');
    return h('g', { key: c.id, className: 'gle-cable', 'data-focus': focus === c.id || undefined, onClick: () => openTrace({ cableId: c.id }), tabIndex: 0, role: 'button', 'aria-label': `${c.cable_tag} ${d.from} to ${d.to}` },
      h('path', { d: path, stroke: s.color, strokeDasharray: s.dash || undefined, fill: 'none', strokeWidth: 2 }),
      lbl && h('text', { x: (a.x + b.x) / 2, y: spot((a.x + b.x) / 2, (a.y === b.y ? midY : (a.y + b.y) / 2) - 3, lbl.length * 6.2), className: 'gle-clbl', textAnchor: 'middle' }, lbl),
      h('title', null, `${c.cable_tag} · ${d.from} → ${d.to} · ${d.spec || 'no type'} · ${d.ft != null ? d.m + ' m' : 'no length'}`));
  });
  return h('div', { className: 'gle-canvas', onKeyDown: (e) => e.key === 'Escape' && clickPort(pick) },
    h('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, role: 'img', 'aria-label': 'Internal wiring' },
      devs.map((d, i) => h('g', { key: d.id },
        h('rect', { x: 4, y: i * ROWH + 6, width: W - 8, height: ROWH - 10, rx: 4, className: 'gle-wrow', 'data-sel': sel === d.id || undefined, onClick: () => setSel(d.id) }),
        h('text', { x: 12, y: i * ROWH + 24, className: 'gle-devname' }, d.label),
        h('text', { x: 12, y: i * ROWH + 40, className: 'gle-faint' }, `U${d.rack.ru} ${d.rack.side ?? 'front'}`),
        G.model.portsOf(f, d.id).map((p) => {
          const P = pos.get(p.id);
          const s = G.ports.SIGNAL_BY_ID[G.ports.portSignal(p)];
          return h('g', { key: p.id, className: 'gle-port', 'data-pick': pick === p.id || undefined, tabIndex: 0, role: 'button', 'aria-label': `${d.label} ${p.label}`,
            onClick: () => clickPort(p.id), onKeyDown: (e) => e.key === 'Enter' && clickPort(p.id),
            onPointerDown: () => setDrag(p.id), onPointerUp: () => { if (drag && drag !== p.id) { onPair({ from: drag, to: p.id }); } setDrag(null); } },
            h('rect', { x: P.x - CHIP / 2 + 3, y: P.y - 12, width: CHIP - 6, height: 20, rx: 3, style: { stroke: s?.color } }),
            h('text', { x: P.x, y: P.y + 2, textAnchor: 'middle' }, p.label.length > 9 ? p.label.slice(0, 8) + '…' : p.label),
            h('title', null, `${p.label} · ${p.dir} · ${p.connector} · ${s?.name}`));
        }))),
      paths));
}

// ---------------------------------------------------------------- other tabs

function Panels({ rack }) {
  const f = useFile();
  const panels = Object.values(f.patchPanels).filter((p) => p.rackId === rack.id);
  const [open, setOpen] = useState(panels.find((p) => p.deviceId)?.id ?? null);
  return F(
    h(PanelDesigner, { rack, panelId: open, setPanel: setOpen }),
    panels.some((p) => !p.deviceId) && h('section', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Panels from the Racks tool (label-only)'),
      h('p', { className: 'glp-faint' }, 'These panels were drawn in GENLOCK’s Racks › Patch panels tool and have labels but no port-level mapping. They stay as they are; open them there.'),
      h('ul', { className: 'gle-list' }, panels.filter((p) => !p.deviceId).map((p) => h('li', { key: p.id }, `${p.code ?? ''} ${p.name ?? ''}`, ' ', h('a', { className: 'glp-link', href: '#/racks/patch-panels' }, 'Open in Racks →'))))),
  );
}

function External({ rack }) {
  const f = useFile();
  const cab = G.wiring.cablesForRack(f, rack.id);
  const devs = new Set(Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).map((d) => d.id));
  const idx = G.model.cableIndex(f);
  const avail = Object.values(f.ports).filter((p) => devs.has(p.deviceId) && !idx.has(p.id) && (f.devices[p.deviceId]?.eng?.panelId ? p.side === 'front' : true));
  return F(
    h('p', { className: 'glp-faint' }, `${cab.external.length} external connections. ${avail.length} free connectors on this rack (patch-panel fronts and device ports). Connect them in `, h(Link, { to: prodHref('cabling'), className: 'glp-link' }, 'Show cabling'), '.'),
    h(CableTable, { cables: cab.external, cols: 'external' }),
  );
}

function PowerTab({ rack }) {
  const f = useFile();
  const P = G.rackpower;
  const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
  const dist = P.distros(f);
  const mine = devs.filter((d) => P.isDistro(f, d));
  const loads = P.loads(f);
  const total = G.racks.rackPower(f, rack.id);
  const act = (label, fn) => { const r = commit(label, fn, ['racks', 'binder']); if (r.ok && r.result?.error) toast(r.result.error, true); };
  const feedCell = (d, idx) => {
    const fd = d.power?.feeds?.[idx] ?? {};
    const val = fd.from ?? (fd.circuit ? '__c' : '');
    return h('div', { className: 'gle-feed' },
      h(Select, { value: val, 'aria-label': `${d.label} feed ${'AB'[idx]}`, onChange: (v) => act(`Feed ${d.label}`, (x) => P.setFeed(x, d.id, idx, v === '__c' ? { circuit: fd.circuit || 'Circuit' } : { from: v || null })),
        options: [['', '—'], ...dist.filter((x) => x.id !== d.id).map((x) => [x.id, `${x.label}${x.rack?.rackId && x.rack.rackId !== rack.id ? ` (${G.model.rackCode(f.racks[x.rack.rackId])})` : ''}`]), ['__c', 'Venue circuit…']] }),
      fd.from ? h('input', { key: `o${fd.outlet}`, defaultValue: fd.outlet ?? '', placeholder: 'outlet', 'aria-label': `${d.label} feed ${'AB'[idx]} outlet`, style: { width: 56 }, onBlur: (e) => e.target.value !== String(fd.outlet ?? '') && act(`Outlet for ${d.label}`, (x) => P.setFeed(x, d.id, idx, { from: fd.from, outlet: e.target.value })) }) : null,
      !fd.from && val === '__c' ? h('input', { key: `c${fd.circuit}`, defaultValue: fd.circuit, placeholder: 'circuit', 'aria-label': `${d.label} feed ${'AB'[idx]} circuit`, style: { width: 110 }, onBlur: (e) => e.target.value !== fd.circuit && act(`Circuit for ${d.label}`, (x) => P.setFeed(x, d.id, idx, { circuit: e.target.value })) }) : null);
  };
  const num = (d, k, label, w = 56) => h('input', { key: `${k}${d.power?.[k]}`, defaultValue: d.power?.[k] ?? '', placeholder: label, 'aria-label': `${d.label} ${label}`, style: { width: w }, onBlur: (e) => e.target.value !== String(d.power?.[k] ?? '') && act(`${d.label} ${label}`, (x) => P.setDistro(x, d.id, { [k]: e.target.value })) });
  return F(
    h('p', null, h('b', null, `${total.w} W`), ' known draw in this rack', total.unknown ? h('span', { className: 'glp-warn' }, ` · ${total.unknown} device(s) have no wattage in their definition (shown as unknown, not guessed)`) : null),
    h('h3', { className: 'gle-h' }, 'Feeds'),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['U', 'Device', 'Draw', 'Supplies', 'Feed A', 'Feed B', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, devs.map((d) => {
        const w = P.wattsOf(f, d);
        const n = P.psuCount(f, d);
        const isD = P.isDistro(f, d);
        return h('tr', { key: d.id },
          h('td', null, d.rack.ru), h('td', null, d.label, isD ? h(Pill, { tone: 'info' }, 'distribution') : null),
          h('td', null, w == null ? h('span', { className: 'glp-warn' }, 'unknown') : `${w} W`),
          h('td', null, h(Select, { value: String(d.power?.psu ?? ''), 'aria-label': `${d.label} power supplies`, onChange: (v) => act(`Supplies for ${d.label}`, (x) => { x.devices[d.id].power = { ...(x.devices[d.id].power ?? {}), psu: v ? +v : undefined }; }),
            options: [['', n ? `${n} (definition)` : 'unknown'], ['1', '1'], ['2', '2']] })),
          h('td', null, P.isPassive(f, d) && !d.power?.feeds?.length ? h('span', { className: 'glp-faint' }, 'passive') : feedCell(d, 0)),
          h('td', null, !P.isPassive(f, d) && (n === 2 || d.power?.feeds?.[1]) ? feedCell(d, 1) : h('span', { className: 'glp-faint' }, '—')),
          h('td', null, h('label', { className: 'glp-faint', title: 'Treat this device as power distribution (PDU/UPS) so other gear can be fed from it' }, h('input', { type: 'checkbox', checked: isD, onChange: (e) => act(`${d.label} distribution`, (x) => { x.devices[d.id].power = { ...(x.devices[d.id].power ?? {}), distro: e.target.checked }; }) }), ' PDU')));
      }))),
    h('h3', { className: 'gle-h' }, 'Distribution in this rack'),
    mine.length ? h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['PDU / UPS', 'Rating A', 'Volts', 'Outlets', 'Load', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, mine.map((d) => {
        const L = loads.find((x) => x.from === d.id);
        return h('tr', { key: d.id }, h('td', null, d.label), h('td', null, num(d, 'ratingA', 'A')), h('td', null, num(d, 'volts', 'V')), h('td', null, num(d, 'outlets', 'n')),
          h('td', null, L ? `${L.watts} W${L.unknown ? ` + ${L.unknown} unknown` : ''}${L.amps != null ? ` · ${L.amps} A` : ''}` : 'nothing assigned'),
          h('td', null, L?.pct != null ? h(Pill, { tone: L.pct > 100 ? 'bad' : L.pct > 80 || L.atLeast ? 'warn' : 'ok', title: L.atLeast ? `At least ${L.pct}%: ${L.unknown} device(s) have no wattage in their definition` : undefined }, `${L.atLeast ? '≥ ' : ''}${L.pct}%`) : h('span', { className: 'glp-faint' }, L ? 'enter A and V' : '')));
      }))) : h('p', { className: 'glp-dim' }, 'No PDU or UPS in this rack. Add one from the library, or tick "PDU" on a device that distributes power.'),
    loads.some((L) => !L.from && L.devices.some((x) => f.devices[x.id]?.rack?.rackId === rack.id)) && h('p', { className: 'glp-faint' }, 'Venue circuits: ', loads.filter((L) => !L.from).map((L) => `${L.circuit} (${L.watts} W${L.unknown ? ` + ${L.unknown} unknown` : ''})`).join(', ')),
    h('p', { className: 'glp-faint' }, P.LOAD_ASSUMPTION, ' Show power, distro and LED circuits stay in the Distro and LED power tools.'),
  );
}

function NetworkTab({ rack }) {
  const f = useFile();
  const P = G.rackpower;
  const rows = P.networkPlan(f, rack.id);
  const setNet = (pid, k, v) => commit('Network assignment', (x) => { x.ports[pid].net = { ...(x.ports[pid].net ?? {}), [k]: v }; }, ['signal', 'binder']);
  const ips = new Map();
  for (const p of Object.values(f.ports)) if (p.net?.ip) ips.set(p.net.ip, (ips.get(p.net.ip) ?? 0) + 1);
  const cell = (r, k, w, bad) => h('td', null, h('input', { key: `${k}${r[k]}`, defaultValue: r[k], 'aria-label': `${r.device} ${r.port} ${k}`, 'aria-invalid': bad || undefined, style: { width: w }, onBlur: (e) => e.target.value.trim() !== r[k] && setNet(r.portId, k, e.target.value.trim()) }));
  const csvRows = [['Rack', 'Device', 'Port', 'IP', 'VLAN', 'Hostname', 'Cable', 'Far end'], ...P.networkPlan(f).map((r) => [r.rack, r.device, r.port, r.ip, r.vlan, r.host, r.cable, r.far])];
  if (!rows.length) return h('p', { className: 'glp-dim' }, 'No network ports on the gear in this rack.');
  return F(
    h('div', { className: 'glp-row' }, h('span', { className: 'glp-faint' }, `${rows.length} network ports · ${rows.filter((r) => r.ip).length} addressed`), h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, onClick: () => download(`${f.show.name} IP plan.csv`, G.files.csv(csvRows)) }, 'IP plan (CSV, whole show)')),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Device', 'Port', 'IP', 'VLAN', 'Hostname', 'Cable', 'Lands on'].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, rows.map((r) => {
        const badIp = r.ip && (!P.ipValid(r.ip) || ips.get(r.ip) > 1);
        return h('tr', { key: r.portId }, h('td', null, r.device), h('td', null, r.port),
          cell(r, 'ip', 120, badIp), cell(r, 'vlan', 60, !P.vlanValid(r.vlan)), cell(r, 'host', 140),
          h('td', null, r.cable || '—'), h('td', null, r.far || h('span', { className: 'glp-faint' }, 'not patched')),
          badIp ? h('td', { className: 'glp-bad' }, ips.get(r.ip) > 1 ? 'duplicate' : 'not IPv4') : null);
      }))),
  );
}

function Inventory({ rack }) {
  const f = useFile();
  const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
  const cab = G.wiring.cablesForRack(f, rack.id);
  const bySpec = new Map();
  for (const c of cab.internal) {
    const k = `${c.cable_type_model || 'no type'} · ${c.length_feet != null ? G.model.ftToM(c.length_feet) + ' m' : 'no length'}`;
    bySpec.set(k, (bySpec.get(k) ?? 0) + 1);
  }
  return h('div', { className: 'gle-cols' },
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['U', 'Side', 'Device', 'Definition', 'Weight lb'].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, devs.map((d) => { const p = G.model.profileOf(f, d); return h('tr', { key: d.id }, h('td', null, d.rack.ru), h('td', null, d.rack.side ?? 'front'), h('td', null, d.label), h('td', null, p?.name ?? '—'), h('td', null, p?.lb ?? '—')); }))),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Internal cable', 'Qty'].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, [...bySpec].map(([k, n]) => h('tr', { key: k }, h('td', null, k), h('td', null, n))))),
  );
}

function Docs({ rack }) {
  const f = useFile();
  return F(
    h('p', { className: 'glp-faint' }, 'Generated from this rack’s records each time. Show name, revision, issue date and page numbers are on every page.'),
    h('div', { className: 'glp-row' }, rackDocs(f, rack).map((d) => h(Btn, { key: d.id, onClick: d.run }, d.name))),
  );
}

function Verify({ rack }) {
  const f = useFile();
  const cab = G.wiring.cablesForRack(f, rack.id);
  const me = whoAmI();
  const [failing, setFailing] = useState(null); // cable id whose failure note is open
  const [note, setNote] = useState('');
  const rec = (c, res, n = '') => {
    commit(`${res === 'pass' ? 'Verify' : 'Fail'} ${c.cable_tag}`, (x) => G.wiring.verify(x, { kind: 'cable', id: c.id }, res, { by: me, note: n }), ['signal', 'binder']);
    setFailing(null); setNote('');
  };
  const all = [...cab.internal, ...cab.external];
  return F(
    !me && h('p', { className: 'glp-warn' }, 'Set your name in the PM workspace so verification records who tested.'),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Cable', 'From', 'To', 'Status', 'Verification', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, all.map((c) => { const d = G.wiring.describe(f, c); return h('tr', { key: c.id }, h('td', null, c.cable_tag), h('td', null, d.from), h('td', null, d.to), h('td', null, d.state), h('td', null, d.verify, c.verification?.by ? ` · ${c.verification.by}` : '', c.verification?.note ? h('div', { className: 'glp-faint' }, c.verification.note) : null),
        h('td', null, failing === c.id
          ? h('form', { className: 'glp-row', onSubmit: (e) => { e.preventDefault(); rec(c, 'fail', note.trim()); } },
            h('input', { autoFocus: true, value: note, onChange: (e) => setNote(e.target.value), placeholder: 'What failed?', 'aria-label': `What failed on ${c.cable_tag}` }),
            h(Btn, { small: true, danger: true, type: 'submit' }, 'Record fail'), h(Btn, { small: true, type: 'button', onClick: () => setFailing(null) }, 'Cancel'))
          : F(h(Btn, { small: true, onClick: () => rec(c, 'pass') }, 'Pass'), ' ', h(Btn, { small: true, onClick: () => { setFailing(c.id); setNote(''); } }, 'Fail')))); }))),
  );
}

function History({ rack }) {
  const f = useFile();
  const revs = f.engineering?.revisions ?? [];
  const devIds = new Set(Object.values(f.devices).filter((d) => d.rack?.rackId === rack.id).map((d) => d.id));
  const cab = G.wiring.cablesForRack(f, rack.id);
  const cabIds = new Set([...cab.internal, ...cab.external].map((c) => c.id));
  if (!revs.length) return h(Empty, { title: 'No revision issued yet.' }, h(Link, { to: prodHref('revisions'), className: 'glp-link' }, 'Issue one in Revisions →'));
  const last = revs.at(-1);
  const d = G.revisions.compare(f, last.no);
  const mine = (k, set) => [...d[k].added, ...d[k].removed, ...d[k].changed].filter((x) => set.has(x.id));
  const ch = [...mine('cables', cabIds), ...mine('devices', devIds)];
  return F(
    h('p', null, `Revision ${last.no} (${last.label}) issued ${new Date(last.issuedAt).toLocaleString()}. Changes to this rack since: `, h('b', null, ch.length)),
    h('ul', { className: 'gle-list' }, ch.map((x) => h('li', { key: x.id }, (x.now ?? x.was)?.tag ?? (x.now ?? x.was)?.label, ' ', x.fields ? `changed (${x.fields.join(', ')})` : x.now ? 'added' : 'removed'))),
    h(Link, { to: prodHref('revisions'), className: 'glp-link' }, 'All revisions →'),
  );
}
