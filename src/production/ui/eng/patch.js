// Patch panel designer (inside Rack Builder, also at /production/patch?p=<panel>).
import { h, F, useState, useEffect, useFile, commit, toast, Link } from '../runtime.js';
import { Btn, Pill, Empty, Select } from '../widgets.js';
import { G, q, hrefFor, SignalTag, useQuery } from './common.js';
import { openTrace, TraceModal } from './cables.js';
import { panelDocs } from './docs.js';

export function PatchView() {
  const Q = useQuery();
  const f = useFile();
  const p = f.patchPanels[Q.get('p')];
  const rack = p ? f.racks[p.rackId] : null;
  const [sel, setSel] = useState(Q.get('p'));
  const qP = Q.get('p');
  useEffect(() => { if (qP) setSel(qP); }, [qP]);
  if (!p || !rack) {
    const list = Object.values(f.patchPanels).filter((x) => x.deviceId);
    return F(h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Patch panels'), h('h2', null, `${list.length} designed panels`))),
      list.length ? h('ul', { className: 'gle-list' }, list.map((x) => h('li', { key: x.id }, h(Link, { to: q('patch', { p: x.id }), className: 'glp-link' }, `${x.code} · ${x.name}`), h('span', { className: 'glp-faint' }, ` in ${f.racks[x.rackId]?.name ?? '?'}`)))) : h(Empty, { title: 'No designed patch panels yet.' }, h('p', { className: 'glp-dim' }, 'Open a rack › Patch panels to create one.')));
  }
  return F(h('div', { className: 'glp-head' }, h('div', null, h(Link, { to: q('rack', { r: rack.id, tab: 'panels' }), className: 'glp-link glp-cap' }, `‹ ${rack.name}`), h('h2', null, `${p.code} · ${p.name}`))), h(PanelDesigner, { rack, panelId: sel, setPanel: setSel }), h(TraceModal));
}

export function PanelDesigner({ rack, panelId, setPanel }) {
  const f = useFile();
  const panels = Object.values(f.patchPanels).filter((p) => p.rackId === rack.id && p.deviceId);
  const p = panelId ? f.patchPanels[panelId] : null;
  return h('div', { className: 'gle-pp' },
    h('div', { className: 'glp-row' },
      panels.map((x) => h(Btn, { key: x.id, small: true, 'data-primary': x.id === panelId || undefined, onClick: () => setPanel(x.id) }, x.code)),
      h('span', { className: 'glp-sp' })),
    h(NewPanel, { rack, onMade: setPanel }),
    p && p.rackId === rack.id ? h(PanelEditor, { p }) : panels.length ? h('p', { className: 'glp-dim' }, 'Pick a panel above.') : null,
  );
}

function NewPanel({ rack, onMade }) {
  const [v, setV] = useState({ preset: 'bnc-16', rows: 1, cols: 16, connector: 'BNC', ru: 1, at: '', name: '', side: 'front', dept: '' });
  const [open, setOpen] = useState(false);
  const pick = (id) => {
    const pr = G.patch.PRESETS.find((x) => x.id === id);
    setV({ ...v, preset: id, rows: pr.rows, cols: pr.cols, connector: pr.connector, ru: pr.ru });
  };
  const make = () => {
    const r = commit('New patch panel', (x) => {
      const at = v.at ? +v.at : G.racks.firstFree(x, rack.id, +v.ru, v.side);
      if (at == null) return { error: `No free ${v.ru} RU space in this rack.` };
      const clash = G.racks.fits(x, rack.id, at, +v.ru, v.side);
      if (clash) return { error: clash };
      return G.patch.createPanel(x, { rackId: rack.id, ru: +v.ru, at, side: v.side, rows: +v.rows, cols: +v.cols, connector: v.connector, name: v.name, dept: v.dept });
    }, ['racks', 'signal', 'binder']);
    if (r.ok && r.result?.error) return toast(r.result.error, true);
    if (r.ok) {
      setOpen(false);
      onMade(r.result.id);
      toast(`${r.result.code} created. Every position is a mapped feedthrough until you change it.`);
    }
  };
  if (!open) return h(Btn, { primary: true, small: true, onClick: () => setOpen(true) }, '+ New patch panel');
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  return h('section', { className: 'glp-panel glp-form' },
    h('label', { className: 'glp-f' }, 'Layout', h(Select, { value: v.preset, onChange: pick, options: G.patch.PRESETS.map((x) => [x.id, x.name]) })),
    h('label', { className: 'glp-f' }, 'Name', h('input', { value: v.name, onChange: set('name'), placeholder: 'e.g. Playback outputs' })),
    h('label', { className: 'glp-f' }, 'Rows', h('input', { type: 'number', min: 1, max: 8, value: v.rows, onChange: set('rows') })),
    h('label', { className: 'glp-f' }, 'Connectors per row', h('input', { type: 'number', min: 1, max: 48, value: v.cols, onChange: set('cols') })),
    h('label', { className: 'glp-f' }, 'Connector', h(Select, { value: v.connector, onChange: (c) => setV({ ...v, connector: c }), options: G.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
    h('label', { className: 'glp-f' }, 'Height (RU)', h('input', { type: 'number', min: 1, max: 4, value: v.ru, onChange: set('ru') })),
    h('label', { className: 'glp-f' }, 'Rack position (U)', h('input', { type: 'number', min: 1, max: rack.ru, value: v.at, onChange: set('at'), placeholder: 'first free from top' })),
    h('label', { className: 'glp-f' }, 'Mounted', h(Select, { value: v.side, onChange: (s) => setV({ ...v, side: s }), options: [['front', 'Front'], ['rear', 'Rear']] })),
    h('label', { className: 'glp-f' }, 'Department', h('input', { value: v.dept, onChange: set('dept') })),
    h('div', { className: 'glp-row', style: { gridColumn: '1/-1' } }, h(Btn, { primary: true, onClick: make }, 'Create panel'), h(Btn, { onClick: () => setOpen(false) }, 'Cancel')),
  );
}

function PanelEditor({ p }) {
  const f = useFile();
  const [key, setKey] = useState(p.connectors[0]?.key);
  const [side, setSide] = useState('front');
  const idx = G.model.cableIndex(f);
  const cols = p.cols;
  const S = 34;
  const W = cols * S + 20;
  const H = p.rows.length * (S + 14) + 16;
  const draw = (sd) => h('svg', { viewBox: `0 0 ${W} ${H}`, width: Math.min(W, 1100), className: 'gle-ppsvg', role: 'img', 'aria-label': `${p.code} ${sd}` },
    h('rect', { x: 1, y: 1, width: W - 2, height: H - 2, rx: 4, className: 'gle-ppbody' }),
    p.connectors.map((x, i) => {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const cx = 10 + c * S + S / 2;
      const cy = 12 + r * (S + 14) + S / 2;
      const pid = sd === 'front' ? x.front : Array.isArray(x.rear) ? x.rear[0] : x.rear;
      const used = pid && idx.has(pid);
      const sig = G.ports.SIGNAL_BY_ID[x.signal] ?? G.ports.SIGNAL_BY_ID.UNASSIGNED;
      const blank = x.mode === 'blank' || (sd === 'rear' && x.mode === 'front-only');
      return h('g', { key: x.key, className: 'gle-ppc', 'data-sel': key === x.key || undefined, onClick: () => setKey(x.key), tabIndex: 0, role: 'button', 'aria-label': `${x.key} ${x.label}`, onKeyDown: (e) => e.key === 'Enter' && setKey(x.key) },
        blank ? h('rect', { x: cx - 10, y: cy - 10, width: 20, height: 20, className: 'gle-ppblank' }) : h('circle', { cx, cy, r: 11, style: { stroke: x.color || sig.color }, 'data-used': used || undefined, 'data-spare': x.spare || undefined }),
        h('text', { x: cx, y: cy + 4, textAnchor: 'middle', className: 'gle-ppn' }, x.key),
        h('text', { x: cx, y: cy + 24, textAnchor: 'middle', className: 'gle-ppl' }, (x.label || '').slice(0, 6)),
        x.mode === 'crossed' && sd === 'rear' && h('text', { x: cx + 12, y: cy - 8, className: 'gle-ppx' }, '×'));
    }));
  const x = p.connectors.find((c) => c.key === key);
  return F(
    h('div', { className: 'glp-row' }, h(Btn, { small: true, 'data-primary': side === 'front' || undefined, onClick: () => setSide('front') }, 'Front'), h(Btn, { small: true, 'data-primary': side === 'rear' || undefined, onClick: () => setSide('rear') }, 'Rear'),
      h('span', { className: 'glp-faint' }, `${G.model.rackCode(f.racks[p.rackId])} U${p.at} ${p.side} · ${p.connectors.length} positions`), h('span', { className: 'glp-sp' }),
      panelDocs(f, p).map((d) => h(Btn, { key: d.id, small: true, onClick: d.run }, d.name)),
      h(Btn, { small: true, danger: true, onClick: () => { const r = commit(`Remove ${p.code}`, (y) => G.patch.removePanel(y, p.id, { confirm: true }), ['racks', 'signal', 'binder']); r.ok && r.result?.error && toast(r.result.error, true); } }, 'Remove panel')),
    draw(side),
    x && h(ConnectorInspector, { p, x }),
    h('h3', { className: 'gle-h' }, 'Termination schedule'),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Pos', 'Label', 'Connector', 'Signal', 'Mapping', 'Rear cable (internal)', 'Front cable (external)'].map((y) => h('th', { key: y }, y)))),
      h('tbody', null, p.connectors.map((c) => {
        const rears = Array.isArray(c.rear) ? c.rear : c.rear ? [c.rear] : [];
        const rearKeys = rears.map((r) => p.connectors.find((z) => (z.ownRear ?? z.rear) === r)?.key ?? '?');
        return h('tr', { key: c.key, 'data-focus': key === c.key || undefined, onClick: () => setKey(c.key) }, h('td', null, c.key), h('td', null, c.label || '—'), h('td', null, c.connector), h('td', null, h(SignalTag, { id: c.signal })),
          h('td', null, c.mode === 'thru' ? 'Feedthrough' : c.mode === 'crossed' ? `→ Rear ${rearKeys.join(', ')}` : c.mode === 'breakout' ? `→ Rear ${rearKeys.join(', ')}` : c.mode),
          h('td', null, rears.flatMap((r) => idx.get(r) ?? []).map((cb) => cb.cable_tag).join(', ') || '—'),
          h('td', null, (idx.get(c.front) ?? []).map((cb) => cb.cable_tag).join(', ') || '—'));
      }))),
  );
}

function ConnectorInspector({ p, x }) {
  const f = useFile();
  const info = G.patch.inspect(f, p.id, x.key, G.trace.trace);
  const [target, setTarget] = useState(x.key);
  const upd = (patch) => {
    const r = commit(`Edit ${p.code} ${x.key}`, (y) => G.patch.updateConnector(y, p.id, x.key, patch), ['racks', 'signal', 'binder']);
    r.ok && r.result?.error && toast(r.result.error, true);
  };
  const map = () => {
    const r = commit(`Map ${p.code} front ${x.key} to rear ${target}`, (y) => G.patch.mapRear(y, p.id, x.key, target), ['racks', 'signal', 'binder']);
    r.ok && r.result?.error && toast(r.result.error, true);
  };
  const swap = () => {
    const r = commit(`Swap rear ${x.key} and ${target}`, (y) => G.patch.swapRear(y, p.id, x.key, target), ['racks', 'signal', 'binder']);
    r.ok && r.result?.error && toast(r.result.error, true);
  };
  const cable = [...info.internal, ...info.external][0];
  return h('section', { className: 'glp-panel gle-insp2' },
    h('div', { className: 'glp-row' }, h('b', null, info.id), h(Pill, { tone: info.test === 'verified' ? 'ok' : info.test === 'failed' ? 'bad' : 'warn' }, info.test), h('span', { className: 'glp-faint' }, info.position), h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, onClick: () => openTrace({ portId: x.front }) }, 'Trace signal'),
      cable && h(Link, { to: hrefFor(f, { cable: cable.id }), className: 'glp-btn', 'data-small': true }, 'Edit connection')),
    h('div', { className: 'glp-form' },
      h('label', { className: 'glp-f' }, 'Label', h('input', { defaultValue: x.label, key: x.key + 'l', onBlur: (e) => e.target.value !== x.label && upd({ label: e.target.value }) })),
      h('label', { className: 'glp-f' }, 'Connector', h(Select, { value: x.connector, onChange: (v) => upd({ connector: v }), options: G.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
      h('label', { className: 'glp-f' }, 'Signal', h(Select, { value: x.signal, onChange: (v) => upd({ signal: v }), options: G.ports.SIGNALS.map((s) => [s.id, s.name]) })),
      h('label', { className: 'glp-f' }, 'Direction', h(Select, { value: x.direction ?? 'bidi', onChange: (v) => upd({ direction: v }), options: [['bidi', 'Either way'], ['in', 'Into the rack'], ['out', 'Out of the rack']] })),
      h('label', { className: 'glp-f' }, 'Format', h('input', { defaultValue: x.format ?? '', key: x.key + 'f', placeholder: 'e.g. 1080p59.94', onBlur: (e) => upd({ format: e.target.value }) })),
      h('label', { className: 'glp-f' }, 'Department', h('input', { defaultValue: x.dept ?? '', key: x.key + 'd', onBlur: (e) => upd({ dept: e.target.value }) })),
      h('label', { className: 'glp-f' }, 'Colour', h('input', { type: 'color', value: x.color || '#7FD6CF', onChange: (e) => upd({ color: e.target.value }) })),
      h('label', { className: 'glp-f' }, h('input', { type: 'checkbox', checked: !!x.spare, onChange: (e) => upd({ spare: e.target.checked }) }), ' Spare (reserved)'),
      h('label', { className: 'glp-f' }, 'Mapping', h(Select, { value: x.mode, onChange: (v) => upd({ mode: v }), options: G.patch.MODES.filter(([m]) => m !== 'crossed' && m !== 'breakout' || m === x.mode) })),
      h('label', { className: 'glp-f' }, 'Front ' + x.key + ' → rear', h('span', { className: 'glp-row' }, h(Select, { value: target, onChange: setTarget, options: p.connectors.map((c) => [c.key, `Rear ${c.key}`]) }), h(Btn, { small: true, onClick: map }, 'Map'), h(Btn, { small: true, onClick: swap }, 'Swap'))),
    ),
    h('div', { className: 'gle-kv' },
      h('span', null, 'Internal'), h('span', null, info.internal.map((c) => `${c.cable_tag} ${G.model.portName(f, c.source_port_id === x.rear ? c.destination_port_id : c.source_port_id)}`).join('; ') || '—'),
      h('span', null, 'External'), h('span', null, info.external.map((c) => `${c.cable_tag} → ${G.model.portLocation(f, c.source_port_id === x.front ? c.destination_port_id : c.source_port_id)}`).join('; ') || '—'),
      h('span', null, 'Final destination'), h('span', null, info.finals.join('; ') || '—')),
  );
}
