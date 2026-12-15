// Connection form, cable schedules, trace inspector and the Show cabling workspace.
import { h, F, useState, useFile, useMemo, commit, toast, Link, prodHref, getFile, R } from '../runtime.js';
import { Btn, Pill, Empty, Select, Modal } from '../widgets.js';
import { G, q, hrefFor, SignalTag, fmtLen, whoAmI } from './common.js';

// ---------------------------------------------------------------- connection form

export function ConnectForm({ from, to, onDone, initial = null }) {
  const f = useFile();
  const chk = G.wiring.checkConnection(f, from, to);
  const pa = f.ports[from];
  const sig = G.ports.portSignal(pa) !== 'UNASSIGNED' ? G.ports.portSignal(pa) : G.ports.portSignal(f.ports[to]);
  const kind = G.model.cableKind(f, { source_port_id: from, destination_port_id: to });
  const auto = G.ids.nextCode(f, kind.kind, kind.rackId ? { rack: G.model.rackCode(f.racks[kind.rackId]) } : {});
  const [v, setV] = useState({ spec: '', lengthM: '', signalName: '', signalType: sig, code: '', color: '#FFFFFF', notes: '', ...(initial ?? {}) });
  const specs = useMemo(() => [...new Set(Object.values(f.cables).map((c) => c.cable_type_model).filter(Boolean))].sort(), [f.cables]);
  const lens = [0.3, 0.5, 1, 1.5, 2, 3, 5, 10, 15, 20, 25, 30, 50, 75, 100];
  const save = () => {
    const r = commit(`Connect ${v.code || auto}`, (x) => G.wiring.connect(x, { from, to, ...v, lengthM: v.lengthM === '' ? null : v.lengthM }), ['signal', 'racks', 'binder']);
    if (!r.ok) return;
    if (r.result.error) return toast(r.result.error, true);
    toast(`${r.result.code} created.${r.result.warns?.length ? ' ' + r.result.warns.join(' ') : ''}`, !!r.result.warns?.length);
    onDone?.(r.result.id);
  };
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return h('div', { className: 'glp-form gle-connect' },
    h('div', { className: 'gle-kv' },
      h('span', null, 'From'), h('b', null, G.model.portLocation(f, from)),
      h('span', null, 'To'), h('b', null, G.model.portLocation(f, to)),
      h('span', null, 'Type'), h('span', null, kind.kind === 'internal' ? 'Internal (same rack)' : 'External')),
    chk.errs.map((e, i) => h('p', { key: i, className: 'glp-bad' }, e)),
    chk.warns.map((e, i) => h('p', { key: i, className: 'glp-warn' }, e)),
    h('label', { className: 'glp-f' }, 'Cable type', h('input', { list: 'gle-specs', value: v.spec, onChange: set('spec'), placeholder: 'e.g. 3G-SDI coax, Cat6, OM3 LC-LC' }), h('datalist', { id: 'gle-specs' }, specs.map((s) => h('option', { key: s, value: s })))),
    h('label', { className: 'glp-f' }, 'Length (m)', h('input', { type: 'number', step: '0.1', min: 0, list: 'gle-lens', value: v.lengthM, onChange: set('lengthM') }), h('datalist', { id: 'gle-lens' }, lens.map((l) => h('option', { key: l, value: l })))),
    h('label', { className: 'glp-f' }, 'Signal name', h('input', { value: v.signalName, onChange: set('signalName'), placeholder: 'e.g. PLAYBACK MAIN' })),
    h('label', { className: 'glp-f' }, 'Signal type', h(Select, { value: v.signalType, onChange: (x) => setV({ ...v, signalType: x }), options: G.ports.SIGNALS.map((s) => [s.id, s.name]) })),
    h('label', { className: 'glp-f' }, 'Cable ID', h('input', { value: v.code, onChange: set('code'), placeholder: auto })),
    h('label', { className: 'glp-f' }, 'Colour', h('input', { type: 'color', value: v.color, onChange: set('color') })),
    h('label', { className: 'glp-f', style: { gridColumn: '1/-1' } }, 'Notes', h('input', { value: v.notes, onChange: set('notes') })),
    h('div', { className: 'glp-row', style: { gridColumn: '1/-1' } }, h(Btn, { primary: true, disabled: chk.errs.length > 0, onClick: save }, 'Save connection'), onDone && h(Btn, { onClick: () => onDone(null) }, 'Cancel')),
  );
}

// ---------------------------------------------------------------- schedule table

export function CableTable({ cables, focus = null, cols = 'all' }) {
  const f = useFile();
  const [edit, setEdit] = useState(null);
  const [confirm, setConfirm] = useState(null);
  const rows = useMemo(() => cables.map((c) => G.wiring.describe(f, c)).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })), [f, cables]);
  if (!rows.length) return h(Empty, { title: 'No connections here yet.' });
  const del = (id) => {
    const imp = G.wiring.deleteImpact(getFile(), id);
    if (imp.lines.length) return setConfirm(imp);
    commit(`Delete ${imp.cable.cable_tag}`, (x) => G.wiring.removeConnection(x, id, { confirm: true }), ['signal', 'racks', 'binder']);
  };
  const upd = (id, patch) => {
    const r = commit('Edit connection', (x) => G.wiring.updateConnection(x, id, patch), ['signal', 'racks', 'binder']);
    r.ok && r.result?.error && toast(r.result.error, true);
  };
  return F(
    h('div', { className: 'gle-scroll' }, h('table', { className: 'glp-table gle-sched' },
      h('thead', null, h('tr', null, ['Cable ID', 'From', 'To', 'Signal', 'Type', 'Length', 'Conn A → B', cols === 'external' ? 'Loom / case' : 'Rack', 'Status', 'Verify', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, rows.map((d) => h('tr', { key: d.id, 'data-focus': focus === d.id || undefined },
        h('td', null, h('b', null, d.code), d.revision ? h('span', { className: 'glp-faint' }, ` r${d.revision}`) : null),
        h('td', null, d.from), h('td', null, d.to),
        h('td', null, h(SignalTag, { id: d.signal }), d.signalName ? h('div', { className: 'glp-faint' }, d.signalName) : null),
        h('td', null, edit === d.id ? h('input', { defaultValue: d.spec, onBlur: (e) => upd(d.id, { spec: e.target.value }) }) : d.spec || h('span', { className: 'glp-warn' }, 'none')),
        h('td', null, edit === d.id ? h('input', { type: 'number', step: '0.1', defaultValue: d.m ?? '', onBlur: (e) => upd(d.id, { lengthM: e.target.value === '' ? null : +e.target.value }), style: { width: 70 } }) : d.ft != null ? fmtLen(d.ft) : h('span', { className: 'glp-warn' }, 'none')),
        h('td', null, `${d.connA || '?'} → ${d.connB || '?'}`),
        h('td', null, cols === 'external' ? [d.loom, d.caseId ? (f.truck.cases.find((k) => k.id === d.caseId)?.label ?? 'case') : null].filter(Boolean).join(' · ') || '—' : d.rack || '—'),
        h('td', null, d.fault ? h(Pill, { tone: 'bad' }, 'FAULT') : d.state),
        h('td', null, d.verify),
        h('td', { className: 'gle-actions' },
          h(Btn, { small: true, onClick: () => openTrace({ cableId: d.id }) }, 'Trace'),
          h(Btn, { small: true, onClick: () => setEdit(edit === d.id ? null : d.id) }, edit === d.id ? 'Done' : 'Edit'),
          h(Btn, { small: true, danger: true, onClick: () => del(d.id) }, 'Delete'))))))),
    confirm && h(Modal, { title: `Delete ${confirm.cable.cable_tag}?`, onClose: () => setConfirm(null), footer: F(h(Btn, { danger: true, onClick: () => { commit(`Delete ${confirm.cable.cable_tag}`, (x) => G.wiring.removeConnection(x, confirm.cable.id, { confirm: true }), ['signal', 'racks', 'binder']); setConfirm(null); } }, 'Delete connection'), h(Btn, { onClick: () => setConfirm(null) }, 'Keep it')) },
      h('p', null, 'This connection is referenced by:'), h('ul', null, confirm.lines.map((l, i) => h('li', { key: i }, l))), h('p', { className: 'glp-faint' }, 'Deleting removes it from its loom. Issued revisions keep their frozen copy. Undo is available.')),
  );
}

// ---------------------------------------------------------------- trace inspector (app-wide modal)

let traceState = null;
const subs = new Set();
export function openTrace(start) {
  traceState = { start, dir: 'down' };
  subs.forEach((s) => s());
}
function useTraceState() {
  return R().useSyncExternalStore((cb) => (subs.add(cb), () => subs.delete(cb)), () => traceState);
}

export function TraceModal() {
  const st = useTraceState();
  if (!st) return null;
  const close = () => { traceState = null; subs.forEach((s) => s()); };
  return h(Modal, { title: 'Signal trace', onClose: close }, h(TracePanel, { start: st.start, onNavigate: close }));
}

export function TracePanel({ start, onNavigate }) {
  const f = useFile();
  const [dir, setDir] = useState('down');
  const t = useMemo(() => G.trace.trace(f, start, { dir }), [f, start, dir]);
  const go = (to) => { onNavigate?.(); location.hash = to; };
  const label = start.cableId ? f.cables[start.cableId]?.cable_tag : start.deviceId ? f.devices[start.deviceId]?.label : G.model.portName(f, start.portId ?? start);
  return h('div', { className: 'gle-trace' },
    h('div', { className: 'glp-row' }, h('b', null, `From ${label}`), h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, 'data-primary': dir === 'down' || undefined, onClick: () => setDir('down') }, 'Downstream →'),
      h(Btn, { small: true, 'data-primary': dir === 'up' || undefined, onClick: () => setDir('up') }, '← Upstream')),
    !t.paths.length && h('p', { className: 'glp-dim' }, 'Nothing is connected here.'),
    t.loops > 0 && h('p', { className: 'glp-warn' }, `${t.loops} circular connection(s) detected and stopped.`),
    t.truncated && h('p', { className: 'glp-warn' }, 'More than 200 paths; showing the first 200.'),
    t.paths.map((p, i) => h('section', { key: i, className: 'gle-path' },
      h('div', { className: 'glp-row' },
        h('b', null, `Path ${i + 1}`), h(Pill, { tone: p.status === 'verified' ? 'ok' : p.status === 'configured' ? 'info' : 'warn' }, p.status),
        h('span', { className: 'glp-faint' }, `${p.cableCount} cable(s) · ${fmtLen(p.lengthFt)}${p.unknownLengths ? ` + ${p.unknownLengths} unknown` : ''} · ${p.formats.map((x) => G.ports.SIGNAL_BY_ID[x]?.name ?? x).join(' → ') || 'format unknown'}${p.conversions ? ` · ${p.conversions} conversion(s)` : ''}`)),
      h('ol', { className: 'gle-hops' },
        p.segments.length ? h('li', null, h(PortLink, { f, pid: p.segments[0].from, go })) : null,
        p.segments.map((s, j) => F(
          h('li', { key: 's' + j, className: `gle-hop-${s.type}` }, s.type === 'cable' ? h('a', { className: 'glp-link', href: hrefFor(f, { cable: s.cable.id }), onClick: (e) => { e.preventDefault(); go(hrefFor(f, { cable: s.cable.id })); } }, `${s.cable.cable_tag}`, h('span', { className: 'glp-faint' }, ` ${s.cable.cable_type_model || 'no type'} · ${fmtLen(G.wiring.lengthFt(s.cable))} · ${s.cable.verification?.status ?? 'unverified'}`)) : s.type === 'route' ? h('span', { className: 'glp-faint' }, 'router/switcher crosspoint (configured)') : h('span', { className: 'glp-faint' }, s.link?.kind === 'convert' ? 'conversion' : s.link?.kind === 'split' ? 'breakout' : 'internal mapping')),
          h('li', { key: 'p' + j }, h(PortLink, { f, pid: s.to, go }))))),
      h('div', { className: 'glp-faint' }, `Ends: ${{ destination: 'final destination', open: 'open end (no onward cable)', unconnected: 'not connected', loop: 'circular connection', limit: 'depth limit', unrouted: 'router input with no configured crosspoint' }[p.reason]}`),
      p.assumptions.length > 0 && h('ul', { className: 'gle-assume' }, p.assumptions.map((a, k) => h('li', { key: k }, a))),
    )),
  );
}

function PortLink({ f, pid, go }) {
  const p = f.ports[pid];
  const d = p ? f.devices[p.deviceId] : null;
  const to = d?.eng?.panelId ? q('patch', { p: d.eng.panelId }) : hrefFor(f, { device: d?.id });
  return h('a', { className: 'glp-link', href: to ?? '#', onClick: (e) => { e.preventDefault(); to && go(to); } }, G.model.portLocation(f, pid));
}

export function TraceView() {
  const f = useFile();
  const Q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const qc = Q.get('c') && f.cables[Q.get('c')];
  const qp = Q.get('port') && f.ports[Q.get('port')];
  const [dev, setDev] = useState((qp && qp.deviceId) || (qc && f.ports[qc.source_port_id]?.deviceId) || (f.devices[Q.get('d')] ? Q.get('d') : ''));
  const [port, setPort] = useState((qp && qp.id) || (qc && qc.source_port_id) || '');
  const devs = Object.values(f.devices).sort((a, b) => a.label.localeCompare(b.label));
  const ports = dev ? G.model.portsOf(f, dev) : [];
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Signal trace'), h('h2', null, 'Follow a signal end to end'))),
    h('div', { className: 'glp-row' },
      h(Select, { value: dev, onChange: (v) => { setDev(v); setPort(''); }, options: [['', 'Pick equipment'], ...devs.map((d) => [d.id, d.label])], 'aria-label': 'Equipment' }),
      h(Select, { value: port, onChange: setPort, options: [['', ports.length ? 'Pick a port (or trace all outputs)' : '—'], ...ports.map((p) => [p.id, `${p.label} (${p.dir})`])], 'aria-label': 'Port' })),
    dev && h(TracePanel, { start: port ? { portId: port } : { deviceId: dev } }),
  );
}

// ---------------------------------------------------------------- show cabling

export function CablingView() {
  const f = useFile();
  const Q = new URLSearchParams(location.hash.split('?')[1] ?? '');
  const [mode, setMode] = useState('click');
  const [a, setA] = useState(null);
  const [pair, setPair] = useState(null);
  const [filter, setFilter] = useState('');
  const ext = Object.values(f.cables).filter((c) => G.model.cableKind(f, c).kind === 'external');
  const shown = ext.filter((c) => !filter || `${c.cable_tag} ${G.model.portName(f, c.source_port_id)} ${G.model.portName(f, c.destination_port_id)} ${c.signal_name ?? ''}`.toLowerCase().includes(filter.toLowerCase()));
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show cabling'), h('h2', null, `${ext.length} external connections`)), h('span', { className: 'glp-sp' }),
      ['click', 'auto'].map((m) => h(Btn, { key: m, small: true, 'data-primary': mode === m || undefined, onClick: () => setMode(m) }, { click: 'Click / drag to connect', auto: 'Assisted patching' }[m]))),
    mode === 'click' && h(SystemBoard, { a, setA, onPair: setPair }),
    mode === 'auto' && h(AutoPatch),
    pair && h(Modal, { title: 'New connection', onClose: () => setPair(null) }, h(ConnectForm, { from: pair.from, to: pair.to, onDone: () => setPair(null) })),
    h('div', { className: 'glp-row' }, h('h3', { className: 'gle-h' }, 'External cable schedule'), h('span', { className: 'glp-sp' }), h('input', { placeholder: 'Filter', value: filter, onChange: (e) => setFilter(e.target.value) })),
    h(CableTable, { cables: shown, cols: 'external', focus: Q.get('c') }),
    h(TraceModal),
  );
}

/** Systems as blocks: a rack collapsed shows its free external connectors; expanded shows devices. */
function SystemBoard({ a, setA, onPair }) {
  const f = useFile();
  const [open, setOpen] = useState({});
  const [drag, setDrag] = useState(null);
  const idx = G.model.cableIndex(f);
  const racks = Object.values(f.racks);
  const loose = Object.values(f.devices).filter((d) => !d.rack?.rackId && G.model.portsOf(f, d.id).length);
  const pick = (pid) => {
    if (!a) return setA(pid);
    if (a === pid) return setA(null);
    onPair({ from: a, to: pid });
    setA(null);
  };
  const chip = (p) => h('button', { key: p.id, type: 'button', className: 'gle-pchip', 'data-pick': a === p.id || undefined, 'data-used': idx.has(p.id) || undefined, style: { '--sig': G.ports.SIGNAL_BY_ID[G.ports.portSignal(p)]?.color }, onClick: () => pick(p.id), draggable: true, onDragStart: () => setDrag(p.id), onDragOver: (e) => e.preventDefault(), onDrop: () => { drag && drag !== p.id && onPair({ from: drag, to: p.id }); setDrag(null); }, title: `${G.model.portName(f, p.id)} · ${p.connector}${idx.has(p.id) ? ' · in use: ' + idx.get(p.id).map((c) => c.cable_tag).join(', ') : ''}` }, p.label.replace(/^Front /, 'F').replace(/^Rear /, 'R'));
  const rackExternal = (r) => {
    const devs = Object.values(f.devices).filter((d) => d.rack?.rackId === r.id);
    // external-facing connectors: patch-panel fronts, plus device ports that have no internal cable
    return devs.flatMap((d) => G.model.portsOf(f, d.id).filter((p) => (d.eng?.panelId ? p.side === 'front' : !(idx.get(p.id) ?? []).some((c) => G.model.cableKind(f, c).kind === 'internal'))));
  };
  return h('div', { className: 'gle-board' },
    a && h('p', { className: 'glp-faint' }, `Source: ${G.model.portLocation(f, a)}. Click or drop on a destination.`),
    h('div', { className: 'gle-blocks' },
      racks.map((r) => h('div', { key: r.id, className: 'gle-block' },
        h('div', { className: 'glp-row' }, h('b', null, r.name), h('span', { className: 'glp-sp' }), h(Btn, { small: true, onClick: () => setOpen({ ...open, [r.id]: !open[r.id] }), 'aria-expanded': !!open[r.id] }, open[r.id] ? 'Collapse' : 'Expand'), h(Link, { to: q('rack', { r: r.id }), className: 'glp-link' }, 'Rack →')),
        open[r.id]
          ? Object.values(f.devices).filter((d) => d.rack?.rackId === r.id).sort((x, y) => y.rack.ru - x.rack.ru).map((d) => h('div', { key: d.id, className: 'gle-subblock' }, h('span', { className: 'glp-faint' }, d.label), h('div', { className: 'gle-chips' }, G.model.portsOf(f, d.id).map(chip))))
          : h('div', { className: 'gle-chips' }, rackExternal(r).map(chip)))),
      loose.map((d) => h('div', { key: d.id, className: 'gle-block' }, h('b', null, d.label), h('span', { className: 'glp-faint' }, ` ${d.zone ?? ''}`), h('div', { className: 'gle-chips' }, G.model.portsOf(f, d.id).map(chip)))),
    ));
}

/** Assisted patching: propose connections between two systems for review before committing. */
function AutoPatch() {
  const f = useFile();
  const racks = Object.values(f.racks);
  const [src, setSrc] = useState(racks[0]?.id ?? '');
  const [dst, setDst] = useState(racks[1]?.id ?? '');
  const [sig, setSig] = useState('SDI');
  const [spares, setSpares] = useState('0');
  const [spec, setSpec] = useState('');
  const [lengthM, setLengthM] = useState('');
  const [plan, setPlan] = useState(null);
  const propose = () => setPlan(G.autopatch.propose(f, { srcRack: src, dstRack: dst, signal: sig, reserveSpares: +spares }));
  const apply = () => {
    const r = commit(`Assisted patch ${plan.pairs.length} connections`, (x) => G.autopatch.commitPlan(x, plan, { spec, lengthM: lengthM === '' ? null : +lengthM }), ['signal', 'racks', 'binder']);
    if (r.ok) {
      toast(`${r.result.made.length} connections created${r.result.skipped.length ? `, ${r.result.skipped.length} skipped (${r.result.skipped[0]})` : ''}.`);
      setPlan(null);
    }
  };
  if (racks.length < 2) return h(Empty, { title: 'Assisted patching needs two racks.' });
  return h('section', { className: 'glp-panel' },
    h('div', { className: 'glp-row' },
      h(Select, { value: src, onChange: setSrc, options: racks.map((r) => [r.id, r.name]), 'aria-label': 'Source system' }), '→',
      h(Select, { value: dst, onChange: setDst, options: racks.map((r) => [r.id, r.name]), 'aria-label': 'Destination system' }),
      h(Select, { value: sig, onChange: setSig, options: G.ports.SIGNALS.map((s) => [s.id, s.name]), 'aria-label': 'Signal group' }),
      h('label', { className: 'glp-faint' }, 'Reserve spares ', h('input', { type: 'number', min: 0, value: spares, onChange: (e) => setSpares(e.target.value), style: { width: 50 } })),
      h(Btn, { primary: true, onClick: propose }, 'Propose')),
    h('p', { className: 'glp-faint' }, 'Prefers patch-panel fronts, keeps every existing connection, never overwrites. Nothing changes until you commit.'),
    plan && F(
      plan.notes.map((n, i) => h('p', { key: i, className: 'glp-warn' }, n)),
      h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['From', 'To', 'Signal'].map((x) => h('th', { key: x }, x)))),
        h('tbody', null, plan.pairs.map((p, i) => h('tr', { key: i }, h('td', null, G.model.portLocation(f, p.from)), h('td', null, G.model.portLocation(f, p.to)), h('td', null, p.signalName || '—'))))),
      h('div', { className: 'glp-row' }, h('input', { placeholder: 'Cable type for all', value: spec, onChange: (e) => setSpec(e.target.value) }), h('input', { type: 'number', placeholder: 'Length m', value: lengthM, onChange: (e) => setLengthM(e.target.value), style: { width: 90 } }),
        h(Btn, { primary: true, disabled: !plan.pairs.length, onClick: apply }, `Commit ${plan.pairs.length} connections`), h(Btn, { onClick: () => setPlan(null) }, 'Discard'))),
  );
}

export { whoAmI };
