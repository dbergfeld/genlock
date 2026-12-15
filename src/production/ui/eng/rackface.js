// Rack face view: the real front or rear of a rack with every jack drawn as its connector,
// and every cable drawn as a physical cable. In "Real" mode a cable hangs by its actual
// length (catenary sag, resting on the rack floor, excess coiled as a service loop); in
// "Tidy" mode it is dressed along the side lacing channels. Drag from a jack to pull a new
// cable (a live rope), or drag a plug to re-patch it. Hover a cable to light its whole path.
import { h, F, useState, useEffect, useMemo, useFile, commit, toast, getFile, R } from '../runtime.js';
import { Btn, Select, Modal } from '../widgets.js';
import { G, q, SignalTag, fmtLen } from './common.js';
import { ConnectForm, openTrace } from './cables.js';

const P = () => G.cablephys;
const ZOOMS = [['24', 'Small'], ['32', 'Normal'], ['44', 'Large']];
const ML = 0.95; // margin left (U numbers), inches
const MT = 0.45;
const MB = 0.6;
const useRef = (v) => R().useRef(v);

const reduceMotion = () => {
  try {
    return matchMedia('(prefers-reduced-motion: reduce)').matches;
  } catch {
    return false;
  }
};
const pref = (k, d) => {
  try {
    return localStorage.getItem('genlock.rackface.' + k) ?? d;
  } catch {
    return d;
  }
};
const savePref = (k, v) => {
  try {
    localStorage.setItem('genlock.rackface.' + k, v);
  } catch {}
};

// ---------------------------------------------------------------- connector glyphs

const METAL = '#c3c8d0';
const DARK = '#15181d';
const SHELL = '#2a2f37';
const EDGE = '#6b7380';
const GOLD = '#d9b44a';

/** One jack drawn at 0,0 (inches). dir: in | out | bidi. */
function Glyph({ fam, w, hh, dir }) {
  const r = Math.min(w, hh) / 2;
  const male = dir === 'out';
  const pins = (pts, rad = r * 0.1) => pts.map(([x, y], i) => h('circle', { key: i, cx: x, cy: y, r: rad, fill: male ? GOLD : '#050608', stroke: male ? 'none' : '#3a404a', strokeWidth: 0.015 }));
  switch (fam) {
    case 'BNC': case 'HD-BNC': case 'Mini BNC':
      return F(h('circle', { r, fill: METAL, stroke: '#7d848f', strokeWidth: 0.03 }),
        h('rect', { x: -r * 1.08, y: -r * 0.12, width: r * 2.16, height: r * 0.24, fill: '#9aa1ab' }),
        h('circle', { r: r * 0.62, fill: '#e3e6ea', stroke: '#7d848f', strokeWidth: 0.02 }),
        h('circle', { r: r * 0.36, fill: '#f4efe0' }), h('circle', { r: r * 0.1, fill: GOLD }));
    case 'XLR 3': case 'XLR 5': case 'etherCON': {
      const kids = [h('circle', { key: 'o', r, fill: SHELL, stroke: EDGE, strokeWidth: 0.03 }), h('circle', { key: 'i', r: r * 0.72, fill: DARK })];
      if (fam === 'etherCON') kids.push(h('rect', { key: 'p', x: -r * 0.42, y: -r * 0.32, width: r * 0.84, height: r * 0.62, rx: 0.02, fill: '#050608', stroke: '#4b525d', strokeWidth: 0.02 }), h('rect', { key: 'n', x: -r * 0.16, y: r * 0.18, width: r * 0.32, height: r * 0.12, fill: '#4b525d' }));
      else if (fam === 'XLR 3') kids.push(...pins([[-r * 0.3, -r * 0.18], [r * 0.3, -r * 0.18], [0, r * 0.32]]));
      else kids.push(...pins([[-r * 0.4, -r * 0.05], [-r * 0.2, -r * 0.35], [r * 0.2, -r * 0.35], [r * 0.4, -r * 0.05], [0, r * 0.3]], r * 0.08));
      if (!male) kids.push(h('rect', { key: 'l', x: -r * 0.16, y: -r * 1.02, width: r * 0.32, height: r * 0.2, fill: METAL }));
      return F(...kids);
    }
    case 'RJ45':
      return F(h('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.03, fill: '#0a0c0f', stroke: '#8b939e', strokeWidth: 0.03 }),
        h('rect', { x: -w * 0.18, y: hh * 0.22, width: w * 0.36, height: hh * 0.22, fill: '#2b3038' }),
        h('circle', { cx: -w * 0.36, cy: -hh * 0.36, r: 0.035, fill: '#36d27a' }), h('circle', { cx: w * 0.36, cy: -hh * 0.36, r: 0.035, fill: '#f0b43c' }));
    case 'opticalCON DUO': case 'opticalCON QUAD': case 'SMPTE 311':
      return F(h('circle', { r, fill: SHELL, stroke: fam === 'SMPTE 311' ? '#b8bec7' : '#4e6a8f', strokeWidth: 0.06 }), h('circle', { r: r * 0.6, fill: DARK }),
        ...(fam === 'SMPTE 311' ? [h('circle', { key: 'k', cy: -r * 0.78, r: r * 0.09, fill: '#e5484d' }), ...pins([[-r * 0.25, 0], [r * 0.25, 0], [0, r * 0.3], [0, -r * 0.3]], r * 0.07)]
          : (fam === 'opticalCON QUAD' ? [[-0.2, -0.2], [0.2, -0.2], [-0.2, 0.2], [0.2, 0.2]] : [[-0.22, 0], [0.22, 0]]).map(([x, y], i) => h('circle', { key: i, cx: x * r, cy: y * r, r: r * 0.1, fill: '#5fd0c8' }))));
    case 'LC': case 'SC': case 'MPO':
      return F(h('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.02, fill: '#202630', stroke: '#5fd0c8', strokeWidth: 0.025 }),
        ...(fam === 'MPO' ? [h('rect', { key: 'm', x: -w * 0.3, y: -hh * 0.15, width: w * 0.6, height: hh * 0.3, fill: '#5fd0c8', opacity: 0.6 })] : [-1, 1].map((s) => h('rect', { key: s, x: s * w * 0.24 - w * 0.17, y: -hh * 0.3, width: w * 0.34, height: hh * 0.6, fill: fam === 'SC' ? '#3b82f6' : '#5fd0c8', opacity: 0.75 }))));
    case 'ST':
      return F(h('circle', { r, fill: METAL, stroke: '#7d848f', strokeWidth: 0.02 }), h('circle', { r: r * 0.4, fill: '#5fd0c8' }));
    case 'HDMI': case 'DisplayPort': case 'USB': {
      const d = fam === 'HDMI' ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh * 0.1}L${w * 0.36},${hh / 2}H${-w * 0.36}L${-w / 2},${hh * 0.1}Z`
        : fam === 'DisplayPort' ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w * 0.36}L${-w / 2},${hh * 0.2}Z` : `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w / 2}Z`;
      return F(h('path', { d, fill: '#0a0c0f', stroke: METAL, strokeWidth: 0.03 }), h('rect', { x: -w * 0.32, y: -hh * 0.12, width: w * 0.64, height: hh * 0.24, fill: '#3a404a' }));
    }
    case 'D-sub':
      return F(h('path', { d: `M${-w / 2},${-hh / 2}H${w / 2}L${w * 0.42},${hh / 2}H${-w * 0.42}Z`, fill: METAL, stroke: '#7d848f', strokeWidth: 0.02 }),
        ...[-1, 1].map((s) => h('circle', { key: s, cx: s * w * 0.62, r: 0.07, fill: METAL, stroke: '#7d848f', strokeWidth: 0.02 })),
        ...Array.from({ length: 9 }, (_, i) => h('circle', { key: 'p' + i, cx: -w * 0.32 + (i % 5) * w * 0.16 + (i > 4 ? w * 0.08 : 0), cy: i > 4 ? hh * 0.12 : -hh * 0.14, r: 0.03, fill: '#050608' })));
    case 'Multipin': case 'Socapex':
      return F(h('circle', { r, fill: METAL, stroke: '#7d848f', strokeWidth: 0.04 }), h('circle', { r: r * 0.74, fill: '#1b1f25' }),
        ...Array.from({ length: fam === 'Socapex' ? 19 : 12 }, (_, i, A) => { const ring = i < 6 ? 0.25 : 0.52; const n = i < 6 ? 6 : A.length - 6; const k = i < 6 ? i : i - 6; const a = (k / n) * Math.PI * 2; return h('circle', { key: i, cx: Math.cos(a) * r * ring, cy: Math.sin(a) * r * ring, r: r * 0.06, fill: male ? GOLD : '#050608' }); }));
    case 'powerCON': case 'powerCON TRUE1': {
      const ring = fam === 'powerCON TRUE1' ? '#f5d547' : dir === 'in' ? '#2f6fd6' : '#a7aeb8';
      return F(h('circle', { r, fill: SHELL, stroke: ring, strokeWidth: r * 0.14 }), h('circle', { r: r * 0.55, fill: DARK }), h('rect', { x: -r * 0.08, y: -r * 0.55, width: r * 0.16, height: r * 0.32, fill: ring }));
    }
    case 'IEC C13': case 'IEC C14': case 'Edison':
      return F(h('path', { d: fam === 'Edison' ? `M${-w / 2},${-hh / 2}H${w / 2}V${hh / 2}H${-w / 2}Z` : `M${-w / 2},${-hh / 2}H${w / 2}V${hh * 0.1}L${w * 0.3},${hh / 2}H${-w * 0.3}L${-w / 2},${hh * 0.1}Z`, fill: '#0c0e11', stroke: '#5b626d', strokeWidth: 0.03 }),
        ...(fam === 'Edison' ? [[-0.2, -0.08], [0.2, -0.08]].map(([x, y], i) => h('rect', { key: i, x: x * w - 0.03, y: y * hh - 0.1, width: 0.06, height: 0.2, fill: '#050608', stroke: '#3a404a', strokeWidth: 0.01 })).concat(h('circle', { key: 'g', cy: hh * 0.25, r: 0.07, fill: '#050608' }))
          : [[-0.25, 0], [0, -0.2], [0.25, 0]].map(([x, y], i) => h('rect', { key: i, x: x * w - 0.035, y: y * hh - 0.08, width: 0.07, height: 0.16, fill: fam === 'IEC C14' ? METAL : '#050608' }))));
    case 'Camlock':
      return F(h('circle', { r, fill: '#e1b12c', stroke: '#7d848f', strokeWidth: 0.04 }), h('circle', { r: r * 0.4, fill: METAL }));
    default:
      return F(h('rect', { x: -w / 2, y: -hh / 2, width: w, height: hh, rx: 0.06, fill: SHELL, stroke: EDGE, strokeWidth: 0.03 }), h('text', { y: 0.06, textAnchor: 'middle', className: 'grf-q' }, '?'));
  }
}

// ---------------------------------------------------------------- layout of one face

function useFace(rack, side) {
  const f = useFile();
  return useMemo(() => {
    const face = P().rackFace(f, rack, side, (d) => G.racks.span(f, d));
    const W = P().RACK_W_IN;
    const L = P().LANE_IN;
    const floorY = face.H + P().FLOOR_IN - 0.35;
    const idx = G.model.cableIndex(f);
    const seen = new Set();
    const cables = [];
    for (const [pid] of face.jacks) for (const c of idx.get(pid) ?? []) if (!seen.has(c.id)) { seen.add(c.id); cables.push(c); }
    return { f, face, W, L, floorY, cables, idx, left: -L / 2, right: W + L / 2 };
  }, [f, rack.id, rack.ru, side]);
}

/** Geometry of every cable on the face for the current mode. */
function cableShapes(F0, mode, anim, now) {
  const { f, face, floorY, cables, left, right, W } = F0;
  const lanes = { left: 0, right: 0 };
  const out = [];
  const ordered = [...cables].sort((a, b) => (G.wiring.lengthFt(a) ?? 0) - (G.wiring.lengthFt(b) ?? 0));
  for (const c of ordered) {
    const d = G.wiring.describe(f, c);
    const ja = face.jacks.get(c.source_port_id);
    const jb = face.jacks.get(c.destination_port_id);
    const sig = G.ports.SIGNAL_BY_ID[d.signal] ?? G.ports.SIGNAL_BY_ID.UNASSIGNED;
    const dia = P().cableDiameter(d.spec, d.connA || d.connB, d.signal);
    const lengthIn = d.ft != null ? d.ft * 12 : null;
    const base = { c, d, sig, dia, ja, jb, color: sig.color, boot: d.color && !/^#?f{6}$/i.test(d.color) ? d.color : sig.color };
    if (ja && jb) {
      const a = { x: ja.ax, y: ja.ay };
      const b = { x: jb.ax, y: jb.ay };
      if (mode === 'tidy') {
        const r = P().dress(a, b, { aBottom: ja.unit.y + ja.unit.h, bBottom: jb.unit.y + jb.unit.h, left, right, lane: 0 });
        const lane = r.side ? lanes[r.side]++ : 0;
        const r2 = lane ? P().dress(a, b, { aBottom: ja.unit.y + ja.unit.h, bBottom: jb.unit.y + jb.unit.h, left, right, lane, pitch: Math.max(0.22, dia + 0.06) }) : r;
        const pts = P().roundCorners(r2.pts, 0.3);
        out.push({ ...base, kind: 'both', pts, mid: P().pointAt(pts, P().polyLength(pts) / 2), short: lengthIn != null && lengthIn < P().polyLength(r2.pts) - 0.01, need: P().polyLength(r2.pts) });
      } else {
        const t0 = anim.get(c.id);
        const t = t0 != null ? now - t0 : Infinity;
        const sway = t < 1100 ? 0.07 * Math.exp(-t / 300) * Math.sin(t / 75) : 0;
        const r = P().hang(a, b, lengthIn, { floorY, sway });
        out.push({ ...base, kind: 'both', pts: r.pts, coilIn: r.coilIn, short: r.short, onFloor: r.onFloor, need: r.chord, mid: P().pointAt(r.pts, P().polyLength(r.pts) / 2) });
      }
    } else {
      // one end on this face: the cable leaves through the floor (external) or wraps to the other face
      const j = ja ?? jb;
      const farId = ja ? c.destination_port_id : c.source_port_id;
      const farDev = G.model.deviceOfPort(f, farId);
      const sameRack = farDev?.rack?.rackId === j.unit.device.rack.rackId;
      const goLeft = j.ax < W / 2;
      const exit = { x: goLeft ? left : right, y: floorY + 0.25 };
      const a = { x: j.ax, y: j.ay };
      const pts = mode === 'tidy' ? P().roundCorners([a, { x: a.x, y: Math.max(a.y + 0.25, j.unit.y + j.unit.h - 0.12) }, { x: exit.x, y: Math.max(a.y + 0.25, j.unit.y + j.unit.h - 0.12) }, exit], 0.3) : P().hang(a, exit, null, { floorY: floorY + 0.25 }).pts;
      if (!ja) pts.reverse();
      out.push({ ...base, kind: sameRack ? 'wrap' : 'tail', pts, exit, farId, farText: sameRack ? `other face: ${G.model.portName(f, farId)}` : G.model.portLocation(f, farId) });
    }
  }
  return out;
}

// ---------------------------------------------------------------- the view

export function RackFace({ rack, side, sel, setSel, mode, focusPort, focusCable, Aside }) {
  const F0 = useFace(rack, side);
  const { f, face, W, L, floorY, idx } = F0;
  const [zoom, setZoom0] = useState(pref('zoom', '32'));
  const setZoom = (v) => { setZoom0(v); savePref('zoom', v); };
  const [show, setShow0] = useState(() => ({ labels: pref('labels', '1') === '1', lengths: pref('lengths', '0') === '1', faces: pref('faces', '1') === '1' }));
  const setShow = (k, v) => { setShow0((s) => ({ ...s, [k]: v })); savePref(k, v ? '1' : '0'); };
  const [signal, setSignal] = useState('');
  const [arrange, setArrange] = useState(false);
  const [selPort, setSelPort] = useState(focusPort || null);
  const [hover, setHover] = useState(null); // { kind: 'cable'|'port', id }
  const [pair, setPair] = useState(null);
  const [, setTick] = useState(0);
  const anim = useRef(new Map()).current;
  const keys = useRef(new Map()).current;
  const drag = useRef(null);
  const svg = useRef(null);
  const raf = useRef(0);
  const S = +zoom;

  useEffect(() => { if (focusPort) setSelPort(focusPort); }, [focusPort]);

  // a cable whose ends or length changed sways briefly as it settles
  const now = performance.now();
  if (!reduceMotion()) {
    for (const c of F0.cables) {
      const k = `${c.source_port_id}|${c.destination_port_id}|${c.length_feet}`;
      const was = keys.get(c.id);
      if (was !== undefined && was !== k) anim.set(c.id, now);
      if (was === undefined && keys.size && keys.has('_ready')) anim.set(c.id, now);
      keys.set(c.id, k);
    }
    keys.set('_ready', 1);
  }
  const animating = [...anim.values()].some((t) => now - t < 1100);
  useEffect(() => {
    if (!animating) return undefined;
    const id = requestAnimationFrame(() => setTick((t) => t + 1));
    return () => cancelAnimationFrame(id);
  });

  const shapes = useMemo(() => cableShapes(F0, mode, anim, now), [F0, mode, animating ? now : 0]);

  // path highlight: everything the hovered cable or jack carries, up and down stream
  const lit = useMemo(() => {
    const target = hover ?? (focusCable ? { kind: 'cable', id: focusCable } : null);
    if (!target) return null;
    const start = target.kind === 'cable' ? { cableId: target.id } : { portId: target.id };
    const cs = new Set();
    const ps = new Set();
    let text = '';
    let off = 0;
    for (const dir of ['down', 'up']) {
      const t = G.trace.trace(f, start, { dir });
      for (const p of t.paths) {
        for (const s of p.segments) {
          if (s.type === 'cable') cs.add(s.cable.id);
          ps.add(s.from);
          ps.add(s.to);
        }
      }
      const best = t.paths.sort((a, b) => b.segments.length - a.segments.length)[0];
      if (best && dir === 'down') text = G.trace.pathText(f, best, start.portId).join(' → ');
    }
    if (target.kind === 'port') ps.add(target.id);
    if (target.kind === 'cable') cs.add(target.id);
    for (const id of cs) if (!shapes.some((s) => s.c.id === id)) off++;
    return { cs, ps, text, off };
  }, [hover, focusCable, f, shapes]);

  // --- pointer handling (drag a new cable, re-patch a plug, arrange jacks)
  const toIn = (e) => {
    const el = svg.current;
    const m = el?.querySelector('.grf-root')?.getScreenCTM();
    if (!m) return { x: 0, y: 0 };
    const pt = el.createSVGPoint();
    pt.x = e.clientX;
    pt.y = e.clientY;
    const r = pt.matrixTransform(m.inverse());
    return { x: r.x, y: r.y };
  };
  const loop = () => {
    const d = drag.current;
    if (!d?.active) return;
    if (d.rope) {
      P().stepRope(d.rope, d.fixed, d.end, { floorY: floorY + 0.25, minX: -L, maxX: W + L, dt: 1 / 60 });
      P().stepRope(d.rope, d.fixed, d.end, { floorY: floorY + 0.25, minX: -L, maxX: W + L, dt: 1 / 60 });
    }
    setTick((t) => t + 1);
    raf.current = requestAnimationFrame(loop);
  };
  const begin = (e, portId) => {
    if (e.button != null && e.button !== 0) return;
    e.stopPropagation();
    const j = face.jacks.get(portId);
    const busy = idx.get(portId) ?? [];
    const cable = busy[0] ?? null;
    drag.current = { portId, x0: e.clientX, y0: e.clientY, active: false, cable, jack: j };
    try { svg.current.setPointerCapture(e.pointerId); } catch {}
  };
  const activate = (d, at) => {
    d.active = true;
    if (arrange) { d.kind = 'arrange'; return; }
    const fileNow = getFile();
    let fixedPort = d.portId;
    let L0 = null;
    if (d.cable) {
      d.kind = 'move';
      fixedPort = d.cable.source_port_id === d.portId ? d.cable.destination_port_id : d.cable.source_port_id;
      d.endKey = d.cable.source_port_id === d.portId ? 'from' : 'to';
      const lf = G.wiring.lengthFt(d.cable);
      L0 = lf != null ? lf * 12 : null;
    } else d.kind = 'new';
    d.fixedPort = fixedPort;
    const fj = face.jacks.get(fixedPort);
    const sh = shapes.find((s) => s.c.id === d.cable?.id);
    d.fixed = fj ? { x: fj.ax, y: fj.ay } : sh?.exit ? { ...sh.exit } : { x: d.jack.ax, y: d.jack.ay };
    d.lengthIn = L0;
    const cand = [...face.jacks.keys()];
    d.land = P().landing(fileNow, fixedPort, cand, G.wiring.checkConnection, { ignoreCableId: d.cable?.id ?? null });
    const dd = Math.hypot(at.x - d.fixed.x, at.y - d.fixed.y);
    d.ropeL = L0 ?? dd * 1.15 + 5;
    d.end = { ...at };
    d.rope = P().makeRope(d.fixed, d.end, d.ropeL, 20);
    raf.current = requestAnimationFrame(loop);
  };
  const move = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.active && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < 4) return;
    const at = toIn(e);
    if (!d.active) activate(d, at);
    if (d.kind === 'arrange') { d.end = at; setTick((t) => t + 1); return; }
    // snap to a jack that can take the cable
    let snap = null;
    let best = 0.75;
    for (const [pid, st] of d.land) {
      if (st.state === 'bad') continue;
      const j = face.jacks.get(pid);
      const dd = Math.hypot(j.ax - at.x, j.ay - at.y);
      if (dd < best) { best = dd; snap = pid; }
    }
    let want = snap ? { x: face.jacks.get(snap).ax, y: face.jacks.get(snap).ay } : at;
    if (d.lengthIn == null) d.ropeL = Math.max(d.ropeL, Math.hypot(want.x - d.fixed.x, want.y - d.fixed.y) * 1.12 + 3);
    const rr = P().reach(d.fixed, want, d.lengthIn ?? Infinity);
    d.tooFar = rr.limited;
    if (rr.limited) snap = null;
    d.snap = snap;
    d.end = { x: rr.x, y: rr.y };
    if (d.rope && d.lengthIn == null) d.rope.seg = d.ropeL / d.rope.n;
  };
  const end = (e) => {
    const d = drag.current;
    drag.current = null;
    cancelAnimationFrame(raf.current);
    if (!d) return;
    if (!d.active) {
      setSelPort(d.portId);
      return;
    }
    if (d.kind === 'arrange') {
      const j = d.jack;
      const u = j.unit;
      const x = Math.min(P().RACK_W_IN - P().RAIL_IN - j.w / 2, Math.max(P().RAIL_IN + j.w / 2, d.end.x));
      const y = Math.min(u.h - j.h / 2, Math.max(j.h / 2, d.end.y - u.y));
      commit(`Move jack ${G.model.portName(f, d.portId)}`, (x0) => P().setJack(x0, d.portId, { px: x, py: y }), ['racks', 'binder']);
      setTick((t) => t + 1);
      return;
    }
    if (!d.snap) {
      if (d.tooFar) toast(`That cable is ${fmtLen(d.lengthIn / 12)}: it does not reach.`, true);
      setTick((t) => t + 1);
      return;
    }
    const st = d.land.get(d.snap);
    if (d.kind === 'new') {
      const ja = face.jacks.get(d.fixedPort);
      const jb = face.jacks.get(d.snap);
      const run = Math.hypot(jb.ax - ja.ax, jb.ay - ja.ay);
      const pa = f.ports[d.fixedPort];
      const pb = f.ports[d.snap];
      const sig = G.ports.portSignal(pa) !== 'UNASSIGNED' ? G.ports.portSignal(pa) : G.ports.portSignal(pb);
      setPair({ from: d.fixedPort, to: d.snap, initial: { lengthM: String(P().suggestLengthM(run)), spec: P().suggestSpec(pa.connector, pb.connector, sig, `${pa.label} ${pb.label}`) } });
    } else {
      const r = commit(`Re-patch ${d.cable.cable_tag} to ${G.model.portName(f, d.snap)}`, (x) => G.wiring.updateConnection(x, d.cable.id, { [d.endKey]: d.snap }), ['signal', 'racks', 'binder']);
      if (r.ok && r.result?.error) toast(r.result.error, true);
      else if (r.ok) toast(`${d.cable.cable_tag} moved to ${G.model.portName(getFile(), d.snap)}.${st?.state === 'warn' ? ' ' + st.why : ''}`, st?.state === 'warn');
    }
    setTick((t) => t + 1);
  };
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && drag.current) { drag.current = null; cancelAnimationFrame(raf.current); setTick((t) => t + 1); } };
    window.addEventListener('keydown', k);
    return () => { window.removeEventListener('keydown', k); cancelAnimationFrame(raf.current); };
  }, []);

  // --- drawing
  const totalW = ML + L + W + L + 0.35;
  const totalH = MT + face.H + P().FLOOR_IN + MB;
  const dg = drag.current?.active ? drag.current : null;
  const sigs = new Set(shapes.map((s) => s.d.signal));
  const vis = (s) => !signal || s.d.signal === signal;
  const isLit = (s) => !lit || lit.cs.has(s.c.id);
  const tapeOf = (p) => (p?.tape ? P().TAPE_BY_ID[p.tape] : null);

  const units = face.units.map((u) => {
    const d = u.device;
    const isPanel = !!d.eng?.panelId;
    return h('g', { key: d.id, className: 'grf-unit', 'data-sel': sel === d.id || undefined, 'data-back': u.seenFromBack || undefined, onClick: () => { setSel(d.id); setSelPort(null); } },
      h('rect', { x: 0.02, y: u.y + 0.015, width: W - 0.04, height: u.h - 0.03, rx: 0.05, className: isPanel ? 'grf-plate grf-panelplate' : 'grf-plate' }),
      ...[0.31, W - 0.31].flatMap((x) => (u.n > 1 ? [0.33, u.h - 0.33] : [u.h / 2]).map((y) => h('circle', { key: `${x}${y}`, cx: x, cy: u.y + y, r: 0.11, className: 'grf-screw' }))),
      h('text', { x: 0.62, y: u.y + 0.27, className: 'grf-name' }, d.label),
      h('text', { x: W - 0.62, y: u.y + 0.27, className: 'grf-sub', textAnchor: 'end' }, u.seenFromBack ? `${G.model.profileOf(f, d)?.name ?? ''} · mounted ${u.mount}` : G.model.profileOf(f, d)?.name ?? ''));
  });

  const jacks = [...face.jacks.values()].map((j) => {
    const p = j.port;
    const busy = idx.has(p.id);
    const st = dg?.land?.get(p.id);
    const tape = tapeOf(p);
    const spot = selPort === p.id;
    const dim = lit && !lit.ps.has(p.id);
    const pos = dg?.kind === 'arrange' && dg.portId === p.id ? dg.end : { x: j.ax, y: j.ay };
    return h('g', { key: p.id, className: 'grf-jack', transform: `translate(${pos.x},${pos.y})`, 'data-land': st?.state, 'data-busy': busy || undefined, 'data-spot': spot || undefined, 'data-dim': dim || undefined, pointerEvents: 'none' },
      st && h('circle', { r: Math.max(j.w, j.h) / 2 + 0.16, className: 'grf-halo' }),
      h(Glyph, { fam: j.family, w: j.w, hh: j.h, dir: p.dir }),
      tape && h('rect', { x: -j.w / 2, y: j.h / 2 + 0.05, width: j.w, height: 0.1, rx: 0.02, fill: tape.hex, className: 'grf-tape' }),
      show.faces && h('text', { y: -j.h / 2 - 0.06, textAnchor: 'middle', className: 'grf-jl' }, p.label.length > 10 ? p.label.slice(0, 9) + '…' : p.label),
      spot && h('circle', { r: Math.max(j.w, j.h) / 2 + 0.22, className: 'grf-spot' }),
    );
  });
  // jack hit targets sit above cables and plugs so a plug can be grabbed
  const hits = [...face.jacks.values()].map((j) => {
    const p = j.port;
    const busy = idx.has(p.id);
    const tape = tapeOf(p);
    return h('circle', { key: p.id, cx: j.ax, cy: j.ay, r: Math.max(j.w, j.h) / 2 + 0.06, className: 'grf-jackhit', 'data-busy': busy || undefined,
      role: 'button', tabIndex: 0, 'aria-label': `${j.unit.device.label} jack ${p.label}`,
      onPointerDown: (e) => begin(e, p.id), onPointerEnter: () => !drag.current && setHover({ kind: busy ? 'cable' : 'port', id: busy ? idx.get(p.id)[0].id : p.id }), onPointerLeave: () => setHover(null),
      onKeyDown: (e) => e.key === 'Enter' && setSelPort(p.id) },
      h('title', null, `${p.label} · ${p.dir} · ${p.connector} · ${G.ports.SIGNAL_BY_ID[G.ports.portSignal(p)]?.name ?? ''}${tape ? ` · ${tape.name} tape` : ''}${busy ? ' · drag the plug to re-patch' : ' · drag to connect'}`));
  });

  const bodies = [];
  const plugs = [];
  const flags = [];
  const flagBoxes = [];
  const flagAt = (x, y, w) => {
    let yy = y;
    for (let k = 0; k < 12 && flagBoxes.some((b) => Math.abs(b.x - x) < (b.w + w) / 2 && Math.abs(b.y - yy) < 0.3); k++) yy += 0.32;
    flagBoxes.push({ x, y: yy, w });
    return yy;
  };
  for (const s of shapes) {
    if (!vis(s)) continue;
    if (dg?.kind === 'move' && dg.cable?.id === s.c.id) continue; // drawn as the rope
    const on = isLit(s);
    const path = P().smoothPath(s.pts);
    const fade = lit && !on;
    bodies.push(h('g', { key: s.c.id, className: 'grf-cable', 'data-kind': s.kind, 'data-lit': lit && on ? '1' : undefined, 'data-dim': fade || undefined, 'data-short': s.short || undefined,
      role: 'button', tabIndex: 0, 'aria-label': `${s.c.cable_tag} ${s.d.from} to ${s.d.to}`,
      onPointerEnter: () => !drag.current && setHover({ kind: 'cable', id: s.c.id }), onPointerLeave: () => setHover(null), onClick: () => openTrace({ cableId: s.c.id }) },
      h('path', { d: path, className: 'grf-hit', strokeWidth: Math.max(0.35, s.dia * 2) }),
      h('path', { d: path, className: 'grf-out', strokeWidth: s.dia + 0.07 }),
      h('path', { d: path, className: 'grf-body', stroke: s.color, strokeWidth: s.dia }),
      h('path', { d: path, className: 'grf-sheen', strokeWidth: s.dia * 0.28, strokeDasharray: s.sig.dash ? s.sig.dash.split(' ').map((v) => +v * 0.06).join(' ') : undefined }),
      s.short && h('path', { d: path, className: 'grf-shortline', strokeWidth: s.dia * 0.5 }),
      s.coilIn > 0 && h(Coil, { pts: s.pts, dia: s.dia, color: s.color, coilIn: s.coilIn }),
      h('title', null, `${s.c.cable_tag} · ${s.d.from} → ${s.d.to} · ${s.d.spec || 'no type'} · ${s.d.ft != null ? fmtLen(s.d.ft) : 'no length'}${s.short ? ' · TOO SHORT for this run' : ''}${s.coilIn ? ` · ${fmtLen(s.coilIn / 12)} coiled` : ''}`)));
    // plugs and boots at each end on this face
    const ends = s.kind === 'both' ? [[s.ja, 0], [s.jb, 1]] : [[s.ja ?? s.jb, s.ja ? 0 : 1]];
    for (const [j, which] of ends) {
      const pts = which === 0 ? s.pts : [...s.pts].reverse();
      const t = P().pointAt(pts, 0.55);
      const r = Math.max(j.w, j.h) / 2;
      plugs.push(h('g', { key: s.c.id + which, className: 'grf-plug', 'data-dim': fade || undefined, pointerEvents: 'none' },
        h('line', { x1: j.ax, y1: j.ay, x2: t.x, y2: t.y, stroke: s.boot, strokeWidth: Math.max(s.dia * 1.9, 0.22), strokeLinecap: 'round', className: 'grf-boot' }),
        /RJ45|LC|SC|MPO|HDMI|DisplayPort|USB|IEC|Edison|D-sub/.test(j.family)
          ? h('rect', { x: j.ax - j.w * 0.52, y: j.ay - j.h * 0.52, width: j.w * 1.04, height: j.h * 1.04, rx: 0.05, className: 'grf-shell', stroke: s.boot })
          : h('circle', { cx: j.ax, cy: j.ay, r: r * 0.96, className: 'grf-shell', stroke: s.boot }),
        h('circle', { cx: j.ax, cy: j.ay, r: Math.min(0.12, r * 0.3), fill: s.boot, opacity: 0.85 })));
      if (show.labels || (lit && on)) {
        const at = P().pointAt(pts, Math.min(1.25, P().polyLength(pts) * 0.3));
        const txt = s.c.cable_tag;
        const w = txt.length * 0.105 + 0.18;
        const y = flagAt(at.x + w / 2 + 0.1, at.y, w);
        flags.push(h('g', { key: 'f' + s.c.id + which, className: 'grf-flag', 'data-dim': fade || undefined, pointerEvents: 'none' },
          h('line', { x1: at.x, y1: at.y, x2: at.x + 0.12, y2: y, className: 'grf-flagline' }),
          h('rect', { x: at.x + 0.1, y: y - 0.13, width: w, height: 0.26, rx: 0.03 }),
          h('text', { x: at.x + 0.1 + w / 2, y: y + 0.07, textAnchor: 'middle' }, txt)));
      }
    }
    if (s.kind !== 'both') {
      const txt = `${s.c.cable_tag} → ${s.farText}`;
      flags.push(h('text', { key: 'x' + s.c.id, x: s.exit.x, y: flagAt(s.exit.x, s.exit.y + 0.45, txt.length * 0.1) , className: 'grf-exit', textAnchor: s.exit.x < W / 2 ? 'start' : 'end', 'data-dim': (lit && !on) || undefined }, txt));
    }
    if (show.lengths && s.kind === 'both') {
      const txt = s.d.ft != null ? `${s.d.m} m` : 'length?';
      flags.push(h('text', { key: 'l' + s.c.id, x: s.mid.x, y: s.mid.y + s.dia + 0.25, className: 'grf-len', textAnchor: 'middle', 'data-short': s.short || undefined }, s.short ? `${txt} · too short` : txt));
    }
  }

  // the rope while dragging
  let rope = null;
  if (dg && dg.kind !== 'arrange' && dg.rope) {
    const pts = dg.rope.pts;
    const pa = f.ports[dg.fixedPort];
    const sig = G.ports.SIGNAL_BY_ID[G.ports.portSignal(pa)] ?? G.ports.SIGNAL_BY_ID.UNASSIGNED;
    const dia = dg.cable ? P().cableDiameter(dg.cable.cable_type_model, pa?.connector, sig.id) : P().glyphOf(pa?.connector).dia;
    const path = P().smoothPath(pts);
    rope = h('g', { className: 'grf-rope', 'data-far': dg.tooFar || undefined, pointerEvents: 'none' },
      h('path', { d: path, className: 'grf-out', strokeWidth: dia + 0.07 }),
      h('path', { d: path, className: 'grf-body', stroke: sig.color, strokeWidth: dia }),
      h('path', { d: path, className: 'grf-sheen', strokeWidth: dia * 0.28 }),
      h('circle', { cx: dg.end.x, cy: dg.end.y, r: 0.3, className: 'grf-shell', stroke: sig.color }),
      dg.tooFar && h('text', { x: dg.end.x + 0.4, y: dg.end.y, className: 'grf-exit' }, `${fmtLen(dg.lengthIn / 12)}: will not reach`));
  }

  const lanes = [-L, W].map((x, i) => h('g', { key: i, className: 'grf-lane' },
    h('rect', { x, y: 0, width: L, height: face.H + P().FLOOR_IN - 0.2, rx: 0.08 }),
    Array.from({ length: rack.ru }, (_, k) => h('line', { key: k, x1: x + 0.25, x2: x + L - 0.25, y1: k * P().RU_IN + 0.875, y2: k * P().RU_IN + 0.875 }))));

  const selP = selPort ? f.ports[selPort] : null;
  return h('div', { className: 'grf-wrap' },
    h('div', null,
      h('div', { className: 'glp-row gle-tools' },
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: show.labels, onChange: (e) => setShow('labels', e.target.checked) }), ' Cable labels'),
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: show.lengths, onChange: (e) => setShow('lengths', e.target.checked) }), ' Lengths'),
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: show.faces, onChange: (e) => setShow('faces', e.target.checked) }), ' Jack names'),
        h('label', { className: 'glp-faint' }, h('input', { type: 'checkbox', checked: arrange, onChange: (e) => setArrange(e.target.checked) }), ' Arrange jacks'),
        h(Select, { value: signal, onChange: setSignal, options: [['', 'All signals'], ...G.ports.SIGNALS.filter((s) => sigs.has(s.id)).map((s) => [s.id, s.name])], 'aria-label': 'Signal type' }),
        h(Select, { value: zoom, onChange: setZoom, options: ZOOMS, 'aria-label': 'Zoom' })),
      h('p', { className: 'glp-faint grf-hint' }, arrange ? 'Drag a jack to where it sits on the real panel. Positions are saved per jack.'
        : lit?.text ? h('span', { className: 'grf-path' }, lit.text, lit.off ? ` · ${lit.off} more cable${lit.off > 1 ? 's' : ''} off this face` : '')
          : 'Drag from a jack to pull a cable to another jack. Drag a plug to re-patch it. Click a jack to name it or tape it. Hover a cable to light its whole path.'),
      h('div', { className: 'gle-canvas grf-canvas' },
        h('svg', { ref: svg, className: 'grf', 'data-lit': lit ? '1' : undefined, viewBox: `0 0 ${totalW} ${totalH}`, width: totalW * S, height: totalH * S, role: 'img', 'aria-label': `${rack.name} ${side} face with cables`, onPointerMove: move, onPointerUp: end, onPointerCancel: () => { drag.current = null; cancelAnimationFrame(raf.current); setTick((t) => t + 1); } },
          h('g', { className: 'grf-root', transform: `translate(${ML + L},${MT})` },
            h('rect', { x: -L - 0.1, y: -0.2, width: W + 2 * L + 0.2, height: face.H + P().FLOOR_IN + 0.1, rx: 0.15, className: 'grf-case' }),
            lanes,
            h('rect', { x: 0, y: 0, width: W, height: face.H, className: 'grf-bay' }),
            Array.from({ length: rack.ru }, (_, i) => {
              const u = i + 1;
              const y = face.H - u * P().RU_IN;
              return h('g', { key: u }, h('line', { x1: 0, x2: W, y1: y, y2: y, className: 'grf-uline' }), h('text', { x: -L - 0.18, y: y + P().RU_IN * 0.62, className: 'grf-un', textAnchor: 'end' }, u));
            }),
            h('line', { x1: -L, x2: W + L, y1: floorY + 0.3, y2: floorY + 0.3, className: 'grf-floor' }),
            h('text', { x: W / 2, y: floorY + 0.62, className: 'grf-sub', textAnchor: 'middle' }, `${side === 'rear' ? 'Rear' : 'Front'} of rack · floor`),
            units, jacks, bodies, plugs, flags, hits, rope))),
      h('div', { className: 'grf-legend' }, G.ports.SIGNALS.filter((s) => sigs.has(s.id)).map((s) => h(SignalTag, { key: s.id, id: s.id })),
        shapes.some((s) => s.short) && h('span', { className: 'glp-bad' }, `${shapes.filter((s) => s.short).length} cable(s) too short for their run`),
        shapes.some((s) => s.coilIn) && h('span', { className: 'glp-faint' }, 'Loops at the low point are excess length coiled as a service loop.'))),
    selP ? h(JackInspector, { port: selP, rack, side, onClose: () => setSelPort(null), onGo: setSelPort }) : Aside,
    pair && h(Modal, { title: 'New connection', onClose: () => setPair(null) }, h(ConnectForm, { from: pair.from, to: pair.to, initial: pair.initial, onDone: () => setPair(null) })),
  );
}

/** A few loops drawn at the cable's lowest point for coiled excess. */
function Coil({ pts, dia, color, coilIn }) {
  let lo = pts[0];
  for (const p of pts) if (p.y > lo.y) lo = p;
  const loops = Math.min(4, 1 + Math.floor(coilIn / 24));
  return h('g', { className: 'grf-coil' },
    Array.from({ length: loops }, (_, i) => h('ellipse', { key: i, cx: lo.x + (i - (loops - 1) / 2) * 0.16, cy: lo.y - 0.32, rx: 0.75, ry: 0.36, fill: 'none', stroke: color, strokeWidth: dia, className: 'grf-coilring' })),
    h('rect', { x: lo.x - 0.1, y: lo.y - 0.75, width: 0.2, height: 0.86, rx: 0.04, className: 'grf-velcro' }),
    h('text', { x: lo.x + 0.95, y: lo.y - 0.25, className: 'grf-sub' }, `+${G.model.ftToM(coilIn / 12)} m coiled`));
}

// ---------------------------------------------------------------- jack inspector

function JackInspector({ port, rack, side, onClose, onGo }) {
  const f = useFile();
  const dev = f.devices[port.deviceId];
  const cs = G.model.cableIndex(f).get(port.id) ?? [];
  const tape = port.tape ? P().TAPE_BY_ID[port.tape] : null;
  const act = (label, patch) => {
    const r = commit(label, (x) => P().setJack(x, port.id, patch), ['racks', 'signal', 'binder']);
    if (r.ok && r.result?.error) toast(r.result.error, true);
  };
  const mount = dev?.rack?.side ?? 'front';
  const flip = side === 'rear' ? 'front' : 'rear';
  const goFar = (farId) => {
    const fd = G.model.deviceOfPort(f, farId);
    const fp = f.ports[farId];
    if (fd?.rack?.rackId === rack.id && G.cablephys.jackSide(f, fp) === side) return onGo(farId);
    if (fd?.rack?.rackId) location.hash = q('rack', { r: fd.rack.rackId, tab: G.cablephys.jackSide(f, fp), p: farId });
    else openTrace({ portId: farId });
  };
  return h('aside', { className: 'glp-panel gle-insp grf-insp' },
    h('div', { className: 'glp-row' }, h('div', { className: 'glp-cap' }, 'Jack'), h('span', { className: 'glp-sp' }), h(Btn, { small: true, onClick: onClose, 'aria-label': 'Close jack' }, '×')),
    h('div', { className: 'glp-faint' }, `${dev?.label ?? '?'} · ${port.dir} · ${port.connector}`),
    h('label', { className: 'glp-f' }, 'Name', h('input', { key: port.id + port.label, defaultValue: port.label, 'aria-label': 'Jack name', onBlur: (e) => e.target.value.trim() && e.target.value.trim() !== port.label && act('Rename jack', { label: e.target.value }), onKeyDown: (e) => e.key === 'Enter' && e.target.blur() })),
    h('div', { className: 'glp-f' }, 'Tape',
      h('div', { className: 'grf-tapes', role: 'radiogroup', 'aria-label': 'Tape colour' },
        h('button', { type: 'button', className: 'grf-swatch', 'data-none': true, role: 'radio', 'aria-checked': !tape, title: 'No tape', onClick: () => act('Remove tape', { tape: null }) }, '∅'),
        P().TAPES.map((t) => h('button', { key: t.id, type: 'button', className: 'grf-swatch', role: 'radio', 'aria-checked': port.tape === t.id, 'aria-label': `${t.name} tape`, title: t.name, style: { background: t.hex }, onClick: () => act(`${t.name} tape on ${port.label}`, { tape: t.id }) })))),
    h('label', { className: 'glp-f' }, 'Signal', h(Select, { value: G.ports.portSignal(port), onChange: (v) => act('Jack signal', { signal: v }), options: G.ports.SIGNALS.map((s) => [s.id, s.name]) })),
    h('label', { className: 'glp-f' }, 'Connector', h(Select, { value: G.ports.normConnector(port.connector) || 'Custom', onChange: (v) => act('Jack connector', { connector: v }), options: G.ports.CONNECTORS.map((c) => [c.id, c.name]) })),
    h('div', { className: 'glp-cap' }, cs.length ? 'Connected to' : 'Not connected'),
    cs.length ? h('ul', { className: 'gle-list' }, cs.map((c) => {
      const far = c.source_port_id === port.id ? c.destination_port_id : c.source_port_id;
      return h('li', { key: c.id }, h('b', null, c.cable_tag), ' ', G.model.portLocation(f, far), h('div', { className: 'glp-faint' }, `${c.cable_type_model || 'no type'} · ${G.wiring.lengthFt(c) != null ? fmtLen(G.wiring.lengthFt(c)) : 'no length'}`),
        h('div', { className: 'glp-row' }, h(Btn, { small: true, onClick: () => goFar(far) }, 'Go to far end'), h(Btn, { small: true, onClick: () => openTrace({ cableId: c.id }) }, 'Trace')));
    })) : h('p', { className: 'glp-faint' }, 'Drag from this jack to another one to add a cable.'),
    h('div', { className: 'glp-row' },
      h(Btn, { small: true, onClick: () => act(`Move ${port.label} to the rack ${flip}`, { face: flip === mount ? 'front' : 'rear' }) }, `Move jack to the ${flip}`),
      port.px != null && h(Btn, { small: true, onClick: () => act('Reset jack position', { px: null, py: null }) }, 'Reset position')));
}
