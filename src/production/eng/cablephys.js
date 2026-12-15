// Physical cable drawing for the rack faces: where each jack sits on a faceplate, how a
// cable of a given length hangs between two jacks (catenary sag, floor contact, service
// coil), how it is dressed along the side lacing channels in the tidy view, and a small
// verlet rope used while a cable is being dragged.
//
// Everything here is pure geometry on plain numbers, in inches, with y pointing down
// (screen convention). The UI multiplies by its own pixels-per-inch.
import { vals, portsOf, profileOf } from './model.js';
import { normConnector, portSignal } from './ports.js';

export const RU_IN = 1.75;
export const RACK_W_IN = 19; // outside of the rack ears
export const RAIL_IN = 0.625; // each rail / ear strip
export const LANE_IN = 1.6; // dressing channel outside each rail
export const FLOOR_IN = 3.2; // space under the bottom unit for slack and exits
export const MAX_SLACK_IN = 16; // more than this is coiled as a service loop

// ---------------------------------------------------------------- connectors

// Face size of a jack (w, h in inches) and the cable diameter it usually carries.
const GLYPH = {
  BNC: [0.62, 0.62, 0.24], 'HD-BNC': [0.42, 0.42, 0.16], 'Mini BNC': [0.36, 0.36, 0.13],
  'XLR 3': [0.95, 0.95, 0.25], 'XLR 5': [0.95, 0.95, 0.28],
  RJ45: [0.62, 0.55, 0.24], etherCON: [0.95, 0.95, 0.27],
  'opticalCON DUO': [1.0, 1.0, 0.22], 'opticalCON QUAD': [1.0, 1.0, 0.26],
  LC: [0.55, 0.32, 0.12], SC: [0.62, 0.42, 0.12], ST: [0.42, 0.42, 0.12], MPO: [0.6, 0.28, 0.14],
  'SMPTE 311': [1.15, 1.15, 0.36], HDMI: [0.62, 0.3, 0.28], DisplayPort: [0.62, 0.32, 0.26], USB: [0.5, 0.25, 0.18],
  'D-sub': [1.25, 0.5, 0.3], Multipin: [1.3, 1.3, 0.55],
  'powerCON TRUE1': [1.1, 1.1, 0.38], powerCON: [1.1, 1.1, 0.36], Socapex: [1.75, 1.75, 0.85],
  'IEC C13': [0.95, 0.7, 0.3], 'IEC C14': [0.95, 0.7, 0.3], Edison: [1.0, 1.0, 0.33], Camlock: [1.3, 1.3, 0.75],
  Custom: [0.55, 0.55, 0.22],
};
export function glyphOf(connector) {
  const c = normConnector(connector) || 'Custom';
  const g = GLYPH[c] ?? GLYPH.Custom;
  return { family: GLYPH[c] ? c : 'Custom', w: g[0], h: g[1], dia: g[2] };
}

// Left-to-right order of connector groups on a rear panel (power at the far end, as on most gear).
const GROUP_ORDER = ['SMPTE 311', 'BNC', 'HD-BNC', 'Mini BNC', 'opticalCON DUO', 'opticalCON QUAD', 'LC', 'SC', 'ST', 'MPO', 'HDMI', 'DisplayPort', 'etherCON', 'RJ45', 'XLR 3', 'XLR 5', 'D-sub', 'Multipin', 'USB', 'Custom', 'Edison', 'powerCON', 'powerCON TRUE1', 'IEC C13', 'IEC C14', 'Socapex', 'Camlock'];
const groupRank = (fam) => {
  const i = GROUP_ORDER.indexOf(fam);
  return i < 0 ? GROUP_ORDER.length : i;
};

/** Cable diameter (in) from its spec text, else from the connector, else from the signal. */
export function cableDiameter(spec, connector, signal) {
  const s = String(spec ?? '').toLowerCase();
  if (/soca|19-?pin/.test(s)) return 0.85;
  if (/camlock|feeder|4\/0|2\/0/.test(s)) return 0.75;
  if (/smpte|hybrid fib/.test(s)) return 0.36;
  if (/powercon|true1|iec|edison|power|16\/3|14\/3|12\/3/.test(s)) return 0.34;
  if (/12g|rg-?6|1694/.test(s)) return 0.27;
  if (/mini|1855|hd-?bnc/.test(s)) return 0.16;
  if (/sdi|coax|bnc|rg-?59/.test(s)) return 0.24;
  if (/cat ?6a|cat ?7/.test(s)) return 0.29;
  if (/cat|ethercon|rj-?45|network/.test(s)) return 0.24;
  if (/fib|om\d|os\d|lc|opticalcon|mpo/.test(s)) return 0.13;
  if (/hdmi|displayport|\bdp\b/.test(s)) return 0.28;
  if (/xlr|mic|aes|audio|dmx/.test(s)) return 0.25;
  if (/usb/.test(s)) return 0.18;
  if (connector) return glyphOf(connector).dia;
  return { POWER: 0.34, FIBER: 0.13, NETWORK: 0.24, AUDIO: 0.25 }[signal] ?? 0.24;
}

/** A sensible cable type for a new connection between two connectors. */
export function suggestSpec(connA, connB, signal, labels = '') {
  const a = normConnector(connA);
  const b = normConnector(connB);
  const has = (x) => a === x || b === x;
  if (has('Socapex')) return 'Socapex 19-pin';
  if (has('powerCON TRUE1')) return 'powerCON TRUE1 jumper';
  if (has('powerCON')) return 'powerCON jumper';
  if (has('IEC C13') || has('IEC C14')) return 'IEC C13 power';
  if (has('SMPTE 311')) return 'SMPTE 311 hybrid fiber';
  if (has('opticalCON QUAD')) return 'opticalCON QUAD fiber';
  if (has('opticalCON DUO')) return 'opticalCON DUO fiber';
  if (has('LC')) return 'OM3 LC-LC duplex';
  if (has('HD-BNC') || has('Mini BNC')) return '12G-SDI mini coax';
  if (has('BNC')) return /12g/i.test(labels) ? '12G-SDI coax' : '3G-SDI coax';
  if (has('etherCON') || has('RJ45')) return 'Cat6';
  if (has('XLR 5')) return 'DMX 5-pin';
  if (has('XLR 3')) return signal === 'TC' ? 'XLR timecode' : 'XLR mic cable';
  if (has('HDMI')) return 'HDMI';
  if (has('DisplayPort')) return 'DisplayPort';
  if (has('USB')) return 'USB';
  return '';
}

export const STOCK_M = [0.3, 0.5, 1, 1.5, 2, 3, 5, 10, 15, 20, 25, 30, 50, 75, 100];
/** Smallest stock length (m) that covers a run of `inches` plus dressing allowance. */
export function suggestLengthM(inches) {
  const need = (inches * 1.15 + 8) * 0.0254;
  return STOCK_M.find((m) => m >= need) ?? Math.ceil(need);
}

// ---------------------------------------------------------------- tape colours

export const TAPES = [
  { id: 'red', name: 'Red', hex: '#E5484D' }, { id: 'orange', name: 'Orange', hex: '#F76B15' }, { id: 'yellow', name: 'Yellow', hex: '#FFE629' },
  { id: 'green', name: 'Green', hex: '#30A46C' }, { id: 'blue', name: 'Blue', hex: '#0090FF' }, { id: 'violet', name: 'Violet', hex: '#8E4EC6' },
  { id: 'white', name: 'White', hex: '#F4F4F5' }, { id: 'grey', name: 'Grey', hex: '#8B8D98' }, { id: 'black', name: 'Black', hex: '#1C1C1F' }, { id: 'brown', name: 'Brown', hex: '#8A5A3C' },
];
export const TAPE_BY_ID = Object.fromEntries(TAPES.map((t) => [t.id, t]));

/** Rename a jack, set its tape colour, signal or face position. Undefined fields are left alone. */
export function setJack(file, portId, { label, tape, signal, face, px, py, connector } = {}) {
  const p = file.ports?.[portId];
  if (!p) return { error: 'That jack is no longer in the show.' };
  if (label !== undefined) {
    const t = String(label).trim();
    if (!t) return { error: 'A jack needs a name.' };
    if (portsOf(file, p.deviceId).some((o) => o.id !== p.id && o.label === t)) return { error: `${t} is already used on this device.` };
    p.label = t;
  }
  if (connector !== undefined) p.connector = normConnector(connector) || 'Custom';
  if (tape !== undefined) tape && TAPE_BY_ID[tape] ? (p.tape = tape) : delete p.tape;
  if (signal !== undefined) signal ? (p.signal = signal) : delete p.signal;
  if (face !== undefined) face === 'front' || face === 'rear' ? (p.face = face) : delete p.face;
  if (px !== undefined || py !== undefined) {
    if (px == null || py == null) {
      delete p.px;
      delete p.py;
    } else {
      p.px = Math.round(px * 100) / 100;
      p.py = Math.round(py * 100) / 100;
    }
  }
  return { id: p.id };
}

// ---------------------------------------------------------------- which face a jack is on

/**
 * Which side of the RACK a jack is reached from: 'front' or 'rear'.
 * Explicit port.face wins. Patch panel front connectors face the side the panel is mounted
 * on and rear connectors the other side. Everything else is on the rear of the rack.
 */
export function jackSide(file, port) {
  const dev = file.devices?.[port?.deviceId];
  const mount = dev?.rack?.side ?? 'front';
  const other = mount === 'front' ? 'rear' : 'front';
  let own = port?.face; // relative to the device itself
  if (!own && dev?.eng?.panelId) {
    const pp = file.patchPanels?.[dev.eng.panelId];
    const x = pp?.connectors?.find((c) => c.front === port.id || c.rear === port.id || (Array.isArray(c.rear) && c.rear.includes(port.id)));
    if (x) own = x.front === port.id ? 'front' : 'rear';
  }
  if (!own) return 'rear';
  return own === 'front' ? mount : other;
}

// ---------------------------------------------------------------- faceplate layout

/**
 * Jack positions on one device as seen on one rack face.
 * Returns [{ port, x, y, w, h, family }] in inches, relative to the top-left of the unit.
 * Order of precedence: port.px/py, profile.panel[label] ([x, y]), automatic layout.
 */
export function deviceJacks(file, dev, side, { units = 1 } = {}) {
  const prof = profileOf(file, dev);
  const ports = portsOf(file, dev.id).filter((p) => jackSide(file, p) === side);
  const H = units * RU_IN;
  const x0 = RAIL_IN + 0.35;
  const x1 = RACK_W_IN - RAIL_IN - 0.3;
  const top = H > 2 ? 0.42 : 0.3; // room for the name
  const out = [];
  const auto = [];
  for (const p of ports) {
    const g = glyphOf(p.connector);
    const fixed = p.px != null && p.py != null ? [p.px, p.py] : Array.isArray(prof?.panel?.[p.label]) ? prof.panel[p.label] : null;
    if (fixed) out.push({ port: p, x: fixed[0], y: fixed[1], w: g.w, h: g.h, family: g.family, fixed: true });
    else auto.push({ port: p, g });
  }
  if (!auto.length) return out;
  // groups by connector family, ordered like real gear
  const groups = new Map();
  for (const a of auto.sort((p, q) => groupRank(p.g.family) - groupRank(q.g.family) || natural(p.port.label, q.port.label))) {
    if (!groups.has(a.g.family)) groups.set(a.g.family, []);
    groups.get(a.g.family).push(a);
  }
  const avail = H - top - 0.12;
  const plan = (k) => {
    // k = glyph scale; returns columns and total width
    let width = 0;
    const cols = [];
    for (const [, list] of groups) {
      const gw = list[0].g.w * k;
      const gh = list[0].g.h * k;
      const pitchY = gh + 0.1 * k;
      const rows = Math.max(1, Math.floor((avail + 0.1 * k) / pitchY));
      const ncol = Math.ceil(list.length / rows);
      const pitchX = gw + 0.12 * k;
      cols.push({ list, rows, ncol, pitchX, pitchY, gw, gh, start: width });
      width += ncol * pitchX + 0.28;
    }
    return { cols, width: width - 0.28 };
  };
  let k = 1;
  let pl = plan(k);
  while (pl.width > x1 - x0 && k > 0.45) {
    k -= 0.05;
    pl = plan(k);
  }
  const shift = x0 + Math.max(0, (x1 - x0 - pl.width) * 0.5) * 0.6; // slightly left of centre, like most panels
  for (const c of pl.cols) {
    const usedRows = Math.min(c.rows, c.list.length);
    const blockH = usedRows * c.pitchY - 0.1 * k;
    const yStart = top + Math.max(0, (avail - blockH) / 2);
    c.list.forEach((a, i) => {
      const col = Math.floor(i / c.rows);
      const row = i % c.rows;
      out.push({ port: a.port, x: shift + c.start + col * c.pitchX + c.gw / 2, y: yStart + row * c.pitchY + c.gh / 2, w: c.gw, h: c.gh, family: a.g.family, fixed: false, clipped: shift + c.start + col * c.pitchX + c.gw > x1 + 0.01 });
    });
  }
  return out;
}

function natural(a, b) {
  return String(a).localeCompare(String(b), undefined, { numeric: true });
}

/**
 * Lay out a whole rack face: units (y from the top of the rack) and every jack on that face
 * in rack inches. Devices mounted on either side show if they have jacks on this face, or if
 * they are mounted on it.
 */
export function rackFace(file, rack, side, spanOf) {
  const H = rack.ru * RU_IN;
  const units = [];
  const jacks = new Map();
  for (const d of vals(file.devices).filter((x) => x.rack?.rackId === rack.id)) {
    const n = Math.max(1, spanOf(d));
    const mount = d.rack.side ?? 'front';
    const js = deviceJacks(file, d, side, { units: n });
    if (mount !== side && !js.length) continue;
    const y = H - (d.rack.ru + n - 1) * RU_IN;
    const u = { device: d, n, y, h: n * RU_IN, mount, seenFromBack: mount !== side };
    units.push(u);
    for (const j of js) jacks.set(j.port.id, { ...j, ax: j.x, ay: y + j.y, unit: u });
  }
  return { H, units: units.sort((a, b) => a.y - b.y), jacks };
}

// ---------------------------------------------------------------- hanging cables

const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/** Solve sinh(z)/z = r for z > 0. */
function solveZ(r) {
  if (r <= 1) return 1e-6;
  let lo = 1e-6;
  let hi = 1;
  while (Math.sinh(hi) / hi < r && hi < 60) hi *= 2;
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    if (Math.sinh(mid) / mid < r) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/**
 * Points of a cable of length L hanging between a and b under gravity (y down).
 * Returns { pts, taut, short, lowest }. A cable shorter than the gap is drawn straight
 * and flagged `short`. Points below floorY rest on the floor.
 */
export function catenary(a, b, L, { n = 40, floorY = Infinity } = {}) {
  const chord = dist(a, b);
  if (!(L > chord * 1.0005)) {
    const pts = Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, y: a.y + ((b.y - a.y) * i) / n }));
    return { pts, taut: true, short: L != null && L < chord * 0.995, lowest: Math.max(a.y, b.y) };
  }
  let p = a;
  let q = b;
  if (q.x < p.x) [p, q] = [q, p];
  let h = q.x - p.x;
  const minH = Math.min(0.9, L * 0.08); // cables have some stiffness: never a knife edge
  let cx = 0;
  if (h < minH) {
    cx = (minH - h) / 2;
    h = minH;
  }
  const P = { x: p.x - cx, y: -p.y };
  const Q = { x: q.x + cx, y: -q.y };
  const v = Q.y - P.y;
  const Lh = Math.sqrt(Math.max(L * L - v * v, h * h * 1.000001));
  const z = solveZ(Lh / h);
  const A = h / (2 * z);
  const x0 = (P.x + Q.x) / 2 - A * Math.atanh(Math.max(-0.999999, Math.min(0.999999, v / L)));
  const C = P.y - A * Math.cosh((P.x - x0) / A);
  const pts = [];
  let lowest = -Infinity;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = P.x + h * t;
    let y = -(A * Math.cosh((x - x0) / A) + C);
    if (y > floorY) y = floorY;
    lowest = Math.max(lowest, y);
    pts.push({ x, y });
  }
  // keep the original direction a -> b
  if (p !== a) pts.reverse();
  pts[0] = { ...a };
  pts[pts.length - 1] = { ...b };
  return { pts, taut: false, short: false, lowest };
}

/** Total length of a polyline. */
export function polyLength(pts) {
  let s = 0;
  for (let i = 1; i < pts.length; i++) s += dist(pts[i - 1], pts[i]);
  return s;
}

/** Point and tangent at arc length s along a polyline. */
export function pointAt(pts, s) {
  let acc = 0;
  for (let i = 1; i < pts.length; i++) {
    const d = dist(pts[i - 1], pts[i]);
    if (acc + d >= s || i === pts.length - 1) {
      const t = d ? Math.min(1, Math.max(0, (s - acc) / d)) : 0;
      const a = pts[i - 1];
      const b = pts[i];
      return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, tx: d ? (b.x - a.x) / d : 0, ty: d ? (b.y - a.y) / d : 1 };
    }
    acc += d;
  }
  return { ...pts[0], tx: 0, ty: 1 };
}

/**
 * How a real cable of `lengthIn` (null = unknown) is drawn between two jacks.
 * Excess beyond MAX_SLACK_IN is coiled at the low point as a service loop.
 */
export function hang(a, b, lengthIn, { floorY = Infinity, n = 40, sway = 0 } = {}) {
  const chord = dist(a, b);
  const known = Number.isFinite(lengthIn) && lengthIn > 0;
  const L = known ? lengthIn : chord * 1.08 + 4;
  const slack = L - chord;
  const coilIn = slack > MAX_SLACK_IN ? slack - MAX_SLACK_IN : 0;
  const drawn = (coilIn ? chord + MAX_SLACK_IN : L) * (1 + sway);
  const r = catenary(a, b, drawn, { n, floorY });
  return { ...r, lengthIn: L, known, chord, slack, coilIn, onFloor: Number.isFinite(floorY) && r.lowest >= floorY - 1e-6 };
}

// ---------------------------------------------------------------- tidy routing

/**
 * Orthogonal dressing: down from the jack, along the unit to the nearer side channel,
 * along the channel, and back in to the far jack. `lane` spreads cables in one channel.
 */
export function dress(a, b, { aBottom, bBottom, left, right, lane = 0, pitch = 0.3 }) {
  const mid = (a.x + b.x) / 2;
  const goLeft = mid - left < right - mid;
  const cx = goLeft ? left + lane * pitch : right - lane * pitch;
  const ya = Math.max(a.y + 0.25, aBottom - 0.12 - lane * 0.05);
  const yb = Math.max(b.y + 0.25, bBottom - 0.12 - lane * 0.05);
  if (Math.abs(a.y - b.y) < 0.01 && Math.abs(a.x - b.x) < 6) {
    // same unit, close together: a short drop and across
    const y = Math.max(ya, yb);
    return { pts: [a, { x: a.x, y }, { x: b.x, y }, b], side: null };
  }
  return { pts: [a, { x: a.x, y: ya }, { x: cx, y: ya }, { x: cx, y: yb }, { x: b.x, y: yb }, b], side: goLeft ? 'left' : 'right' };
}

/** Round the corners of an orthogonal polyline (radius r) into a dense polyline. */
export function roundCorners(pts, r = 0.25, steps = 5) {
  if (pts.length < 3) return pts;
  const out = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const p0 = pts[i - 1];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const d1 = dist(p0, p1);
    const d2 = dist(p1, p2);
    const rr = Math.min(r, d1 / 2, d2 / 2);
    if (rr < 1e-3) {
      out.push(p1);
      continue;
    }
    const a = { x: p1.x + ((p0.x - p1.x) * rr) / d1, y: p1.y + ((p0.y - p1.y) * rr) / d1 };
    const c = { x: p1.x + ((p2.x - p1.x) * rr) / d2, y: p1.y + ((p2.y - p1.y) * rr) / d2 };
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * p1.x + t * t * c.x, y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * p1.y + t * t * c.y });
    }
  }
  out.push(pts[pts.length - 1]);
  return out;
}

// ---------------------------------------------------------------- rope (while dragging)

/** A verlet rope of n segments and total length L from a to b. */
export function makeRope(a, b, L, n = 16) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    pts.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + Math.sin(Math.PI * t) * 0.01 });
  }
  return { pts, prev: pts.map((p) => ({ ...p })), seg: L / n, n };
}

/**
 * Advance the rope one step. Both ends are pinned (a, b). Gravity in in/s². Points stay
 * above floorY and inside [minX, maxX]. Returns the rope (mutated).
 */
export function stepRope(rope, a, b, { dt = 1 / 60, gravity = 386, damping = 0.985, iters = 14, floorY = Infinity, minX = -Infinity, maxX = Infinity } = {}) {
  const { pts, prev, seg } = rope;
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i];
    const q = prev[i];
    const vx = (p.x - q.x) * damping;
    const vy = (p.y - q.y) * damping;
    q.x = p.x;
    q.y = p.y;
    p.x += vx;
    p.y += vy + gravity * dt * dt;
  }
  for (let k = 0; k < iters; k++) {
    pts[0].x = a.x;
    pts[0].y = a.y;
    pts[pts.length - 1].x = b.x;
    pts[pts.length - 1].y = b.y;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i];
      const q = pts[i + 1];
      const dx = q.x - p.x;
      const dy = q.y - p.y;
      const d = Math.hypot(dx, dy) || 1e-9;
      if (d <= seg) continue; // a rope only resists stretching
      const diff = (d - seg) / d;
      const wp = i === 0 ? 0 : 0.5;
      const wq = i + 1 === pts.length - 1 ? 0 : 0.5;
      const s = wp + wq || 1;
      p.x += (dx * diff * wp) / s;
      p.y += (dy * diff * wp) / s;
      q.x -= (dx * diff * wq) / s;
      q.y -= (dy * diff * wq) / s;
    }
    for (let i = 1; i < pts.length - 1; i++) {
      const p = pts[i];
      if (p.y > floorY) p.y = floorY;
      if (p.x < minX) p.x = minX;
      if (p.x > maxX) p.x = maxX;
    }
  }
  pts[0].x = a.x;
  pts[0].y = a.y;
  pts[pts.length - 1].x = b.x;
  pts[pts.length - 1].y = b.y;
  return rope;
}

/** Where the dragged end can actually reach with a cable of length L from a fixed end. */
export function reach(fixed, want, L) {
  if (!(L > 0)) return { ...want, limited: false };
  const d = dist(fixed, want);
  if (d <= L) return { ...want, limited: false };
  return { x: fixed.x + ((want.x - fixed.x) * L) / d, y: fixed.y + ((want.y - fixed.y) * L) / d, limited: true };
}

/** Smooth SVG path through points (Catmull-Rom as cubic Béziers), scaled by k. */
export function smoothPath(pts, k = 1) {
  if (!pts.length) return '';
  const P = pts.map((p) => [p.x * k, p.y * k]);
  const f = (v) => Math.round(v * 1000) / 1000;
  let d = `M${f(P[0][0])},${f(P[0][1])}`;
  if (P.length === 2) return d + `L${f(P[1][0])},${f(P[1][1])}`;
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] ?? P[i];
    const p1 = P[i];
    const p2 = P[i + 1];
    const p3 = P[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}

/** Ports a dragged cable end may land on, with a state per port: ok | warn | bad. */
export function landing(file, fromPortId, candidates, check, { ignoreCableId = null } = {}) {
  const out = new Map();
  for (const pid of candidates) {
    if (pid === fromPortId) continue;
    const r = check(file, fromPortId, pid, { ignoreCableId });
    out.set(pid, r.errs.length ? { state: 'bad', why: r.errs[0] } : r.warns.length ? { state: 'warn', why: r.warns[0] } : { state: 'ok', why: '' });
  }
  return out;
}

export { portSignal };
