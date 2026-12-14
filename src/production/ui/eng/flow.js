// Signal flow canvas (spec 08). Same records as racks and cabling; drag to arrange (saved per
// show), click a line to trace it, click a box to highlight what it connects to.
import { h, F, useState, useFile, useMemo, commit, toast, getFile, download } from '../runtime.js';
import { Btn, Select, Empty, Pill } from '../widgets.js';
import { G, q } from './common.js';
import { openTrace, TraceModal } from './cables.js';

const NW = 170; // node size
const NH = 46;

export function FlowView() {
  const f = useFile();
  const [collapse, setCollapse] = useState(true);
  const [signal, setSignal] = useState('');
  const [rackId, setRack] = useState('');
  const [labels, setLabels] = useState(true);
  const [power, setPower] = useState(false);
  const [sel, setSel] = useState(null); // node id
  const [drag, setDrag] = useState(null); // { id, dx, dy, x, y }
  const flow = useMemo(() => G.flow.buildFlow(f, { collapsePanels: collapse, signal, rackId, excludePower: !power && signal !== 'POWER' }), [f, collapse, signal, rackId, power]);
  const pos = new Map(flow.nodes.map((n) => [n.id, drag?.id === n.id ? { ...n, x: drag.x, y: drag.y } : n]));
  const W = Math.max(900, ...flow.nodes.map((n) => pos.get(n.id).x + NW + 60));
  const H = Math.max(360, ...flow.nodes.map((n) => pos.get(n.id).y + NH + 40));
  // more than two parallel connections of one signal between the same boxes are drawn as one bundle
  const bundles = useMemo(() => {
    const m = new Map();
    for (const e of flow.edges) {
      const k = `${e.from}|${e.to}|${e.signal}|${e.open ? 'o' : ''}`;
      if (!m.has(k)) m.set(k, { key: k, from: e.from, to: e.to, edges: [] });
      m.get(k).edges.push(e);
    }
    return [...m.values()].flatMap((B) => (B.edges.length > 2 ? [B] : B.edges.map((e) => ({ key: e.id, from: e.from, to: e.to, edges: [e] }))));
  }, [flow]);
  const hot = sel ? new Set(flow.edges.filter((e) => e.from === sel || e.to === sel).map((e) => e.id)) : null;
  const svgPoint = (ev) => {
    const svg = ev.currentTarget.ownerSVGElement ?? ev.currentTarget;
    const r = svg.getBoundingClientRect();
    return { x: ev.clientX - r.left, y: ev.clientY - r.top };
  };
  const down = (ev, n) => {
    ev.stopPropagation();
    const p = svgPoint(ev);
    const at = pos.get(n.id);
    ev.currentTarget.setPointerCapture?.(ev.pointerId);
    setDrag({ id: n.id, dx: p.x - at.x, dy: p.y - at.y, x: at.x, y: at.y, moved: false });
  };
  const move = (ev) => {
    if (!drag) return;
    const p = svgPoint(ev);
    const x = Math.max(0, p.x - drag.dx), y = Math.max(0, p.y - drag.dy);
    if (Math.abs(x - drag.x) + Math.abs(y - drag.y) > 0.5) setDrag({ ...drag, x, y, moved: true });
  };
  const up = (n) => {
    if (!drag) return;
    if (drag.moved) commit(`Move ${f.devices[n.id]?.label} in signal flow`, (x) => G.flow.setNodePos(x, n.id, drag.x, drag.y), ['signal']);
    else setSel(sel === n.id ? null : n.id);
    setDrag(null);
  };
  const exportSvg = () => {
    const el = document.querySelector('.gle-flow svg');
    if (!el) return;
    const clone = el.cloneNode(true);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    style.textContent = 'text{font:11px system-ui,sans-serif;fill:#e8ecef}.gle-fn rect{fill:#1b2026;stroke:#3a434c}.gle-fn[data-panel] rect{stroke-dasharray:4 3}.gle-fsub{fill:#9aa3ad;font-size:9.5px}.gle-flbl{font:9px monospace;fill:#cfd6dc;paint-order:stroke;stroke:#0b0e13;stroke-width:3px}';
    clone.prepend(style);
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '100%'); bg.setAttribute('height', '100%'); bg.setAttribute('fill', '#0f1215');
    clone.prepend(bg);
    const title = `${f.show.name} · Signal flow${signal ? ` · ${G.ports.SIGNAL_BY_ID[signal]?.name}` : ''}${rackId ? ` · ${G.model.rackCode(f.racks[rackId])}` : ''}`;
    download(`${f.show.name} signal flow.svg`, `<?xml version="1.0" encoding="UTF-8"?>\n<!-- ${title.replace(/--/g, '-')} -->\n` + new XMLSerializer().serializeToString(clone), 'image/svg+xml');
  };
  const sigs = [...new Set(G.flow.flowEdges(f, { collapsePanels: false }).map((e) => e.signal))];
  const selNode = sel && f.devices[sel];
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Engineering'), h('h2', null, 'Signal flow')),
      h('span', { className: 'glp-dim' }, `${flow.nodes.length} devices · ${flow.edges.length} connections`), h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, onClick: exportSvg }, 'Export SVG'),
      h(Btn, { small: true, onClick: () => commit('Reset signal flow layout', (x) => G.flow.resetLayout(x), ['signal']) }, 'Auto-arrange')),
    h('div', { className: 'glp-row gle-tools' },
      h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: collapse, onChange: (e) => setCollapse(e.target.checked) }), ' Pass through patch panels'),
      h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: power, onChange: (e) => setPower(e.target.checked) }), ' Power cables'),
      h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: labels, onChange: (e) => setLabels(e.target.checked) }), ' Cable IDs'),
      h(Select, { value: signal, onChange: setSignal, options: [['', 'All signals'], ...sigs.map((s) => [s, G.ports.SIGNAL_BY_ID[s]?.name ?? s])], 'aria-label': 'Signal type' }),
      h(Select, { value: rackId, onChange: setRack, options: [['', 'All racks'], ...Object.values(f.racks).map((r) => [r.id, `${G.model.rackCode(r)} · ${r.name.replace(/^R\d+\s*·\s*/, '')}`])], 'aria-label': 'Rack' })),
    h('p', { className: 'glp-faint' }, 'Sources on the left, destinations on the right. Drag a box to arrange (saved with the show). Click a line to trace it; click a box to highlight its connections.'),
    !flow.nodes.length ? h(Empty, { title: 'No connections to draw.' }, h('p', { className: 'glp-dim' }, 'Connect equipment in a rack or in Show cabling and it appears here.'))
      : h('div', { className: 'gle-flow' },
        h('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': `Signal flow: ${flow.edges.length} connections`, onPointerMove: move, onClick: () => setSel(null) },
          h('defs', null, h('marker', { id: 'gle-arrow', viewBox: '0 0 8 8', refX: 7, refY: 4, markerWidth: 8, markerHeight: 8, markerUnits: 'userSpaceOnUse', orient: 'auto-start-reverse' }, h('path', { d: 'M0,0 L8,4 L0,8 z', fill: 'context-stroke' }))),
          bundles.map((B) => {
            const e = B.edges[0];
            const a = pos.get(e.from), b = pos.get(e.to);
            if (!a || !b) return null;
            const s = G.ports.SIGNAL_BY_ID[e.signal];
            // spread several lines (or bundles) between the same pair of boxes
            const same = bundles.filter((x) => x.from === B.from && x.to === B.to);
            const k = same.indexOf(B) - (same.length - 1) / 2;
            const x1 = a.x + NW, y1 = a.y + NH / 2 + k * 6, x2 = b.x, y2 = b.y + NH / 2 + k * 6;
            const c = x2 < x1 + 20 ? Math.max(60, Math.abs(y2 - y1) / 2) : Math.max(40, (x2 - x1) / 2);
            const d = `M${x1},${y1} C${x1 + c},${y1} ${x2 - c},${y2} ${x2},${y2}`;
            const n = B.edges.length;
            const fault = B.edges.some((x) => x.status === 'fault');
            const open = B.edges.every((x) => x.open);
            const dim = hot && !B.edges.some((x) => hot.has(x.id));
            const text = n > 1 ? `${n} connections ${G.ports.SIGNAL_BY_ID[e.signal]?.name ?? ''}: ${B.edges.map((x) => G.flow.edgeText(f, x)).join('; ')}` : G.flow.edgeText(f, e);
            const lbl = n > 1 ? `${n} × ${e.tags[0]}…` : e.tags.length > 2 ? `${e.tags[0]} … ${e.tags.at(-1)}` : e.tags.join(' + ');
            return h('g', { key: B.key, className: 'gle-fe', 'data-dim': dim || undefined, 'data-n': n > 1 ? n : undefined, tabIndex: 0, role: 'button', 'aria-label': text,
              onClick: (ev) => { ev.stopPropagation(); openTrace({ cableId: e.cableIds[0] }); }, onKeyDown: (ev) => ev.key === 'Enter' && openTrace({ cableId: e.cableIds[0] }) },
              h('path', { d, className: 'gle-fhit' }),
              h('path', { d, stroke: fault ? 'var(--status-fail,#e5484d)' : s?.color ?? '#888', strokeDasharray: open ? '2 4' : s?.dash || undefined, fill: 'none', strokeWidth: (n > 1 ? Math.min(7, 1.6 + Math.log2(n) * 1.3) : 1.6) + (dim === false && hot ? 1 : 0), markerEnd: 'url(#gle-arrow)' }),
              labels && h('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 - 4, textAnchor: 'middle', className: 'gle-flbl' }, lbl),
              h('title', null, n > 1 ? `${n} connections, click to trace the first. ${B.edges.map((x) => x.tags.join('+')).join(', ')}` : text));
          }),
          flow.nodes.map((n) => {
            const p = pos.get(n.id);
            return h('g', { key: n.id, className: 'gle-fn', transform: `translate(${p.x},${p.y})`, 'data-sel': sel === n.id || undefined, 'data-panel': n.panel || undefined, 'data-moved': n.moved || undefined,
              tabIndex: 0, role: 'button', 'aria-label': `${n.label}${n.rack ? ` in ${n.rack}` : ''}`, onPointerDown: (ev) => down(ev, n), onPointerUp: () => up(n), onClick: (ev) => ev.stopPropagation(), onKeyDown: (ev) => ev.key === 'Enter' && setSel(sel === n.id ? null : n.id) },
              h('rect', { width: NW, height: NH, rx: 6 }),
              h('text', { x: 10, y: 19 }, n.label.length > 24 ? n.label.slice(0, 23) + '…' : n.label),
              h('text', { x: 10, y: 35, className: 'gle-fsub' }, [n.rack || 'no rack', `${n.ins} in · ${n.outs} out`].join(' · ')));
          }))),
    selNode && h('section', { className: 'glp-panel gle-fsel' },
      h('b', null, selNode.label), selNode.rack?.rackId ? h(Pill, { tone: 'info' }, G.model.rackCode(f.racks[selNode.rack.rackId])) : null, ' ',
      h(Btn, { small: true, onClick: () => openTrace({ deviceId: sel }) }, 'Trace from here'), ' ',
      selNode.rack?.rackId && h('a', { className: 'glp-btn', href: q('rack', { r: selNode.rack.rackId, d: sel }) }, 'Open rack'),
      h('ul', { className: 'gle-list' }, flow.edges.filter((e) => e.from === sel || e.to === sel).map((e) => h('li', { key: e.id }, G.flow.edgeText(f, e))))),
    h(TraceModal),
  );
}
