// F-type pre-rig truss (track): the 24" × 14" pre-rig truss that travels on its own rolling cart,
// as used on Goosemas 2026 (Fuse order 374230). Spec and drawings: Christie Lites F Type (Track)
// Blk 7'10" truss. The bundle calls in here from three hooks (docs/bundle-hooks.md):
//   truss-venue3d  - a venue truss piece named pre-rig / F-type is drawn as this truss
//   truss-truck3d  - a pre-rig truss cart in the truck pack 3D view is drawn as truss on its cart
//   truss-eng3d    - the same in the engineering truck preview
// and from hooks.iv (migrateFile) to bring older shows' estimated cart sizes up to the spec.

export const FTYPE = {
  name: 'F-type pre-rig truss (track) · 7′10″',
  source: 'https://christielites.com/equipment/f-type-track-blk-7-10-truss/',
  sectionWidthIn: 24, // end view 2'-0"
  sectionHeightIn: 14, // end view 1'-2"
  sectionLengthIn: 94, // 7'-10" panel points (load table 22.915.02)
  overallLengthIn: 96, // "length 8 ft overall"
  travelHeightIn: 45, // on its cart
  travelLb: 212, // truss + cart
  trussLb: 130, // truss with 4 carriages and pins
  carriagesPerSection: 4,
  carriageRatingLb: 175,
  sectionRatingLb: 720,
  // Christie lists the truss at 24" wide. The cart footprint is set to 30" so the planner puts
  // exactly three across a trailer (100" inside) and not four, as the crew packs them.
  cartWidthIn: 30,
  maxStack: 2,
  acrossTrailer: 3,
  // the two section lengths GENLOCK knows. 8′ is the Goosemas section (Fuse order 374230; same
  // length as the Christie F-type and the HOF MLT THREE 8′ kit Dave linked). 10′ is the HOF MLT
  // THREE 10′ length (120″); its cart weight is scaled from the 8′ travel weight, so it is an estimate.
  sections: {
    8: { cartIn: 96, panelIn: 94, lb: 212, est: false },
    10: { cartIn: 120, panelIn: 118, lb: 265, est: true },
  },
};

/** 8 or 10 when a name or description gives the section length (8′, 8', 8 ft, 10-foot…), else null. */
export function sectionFeet(text) {
  const t = String(text ?? '');
  if (/(^|[^\d.])10\s*(?:′|'|’|ft\b|foot|feet|-foot)/i.test(t)) return 10;
  if (/(^|[^\d.])8\s*(?:′|'|’|ft\b|foot|feet|-foot)/i.test(t)) return 8;
  return null;
}

/** Truss section size from a name like 24″×14″ or 22" x 12"; defaults to the F-type 24 × 14. */
export function sectionSize(text) {
  const m = String(text ?? '').match(/(\d{2})\s*(?:″|"|in)?\s*[x×]\s*(\d{2})\s*(?:″|"|in)?/i);
  const w = m ? +m[1] : FTYPE.sectionWidthIn;
  const h = m ? +m[2] : FTYPE.sectionHeightIn;
  return w >= 12 && w <= 36 && h >= 8 && h <= 36 ? { w, h } : { w: FTYPE.sectionWidthIn, h: FTYPE.sectionHeightIn };
}

/** A truck cart for one pre-rig section of the given length (8 or 10 ft). */
export function cartSpec(ft = 8) {
  const S = FTYPE.sections[ft] ?? FTYPE.sections[8];
  return {
    kind: 'truss',
    d: S.cartIn,
    w: FTYPE.cartWidthIn,
    h: FTYPE.travelHeightIn,
    lb: S.lb,
    label: 'PRE-RIG TRUSS',
    maxStack: FTYPE.maxStack,
    ...(S.est ? { est: true } : {}),
  };
}

/**
 * Truck import: a quote line for pre-rig truss sections (8′ or 10′) allocated to the truck becomes a
 * pre-rig truss cart per section instead of a generic 30″ case. Pins, gates, grapples, adapters and
 * the carts themselves (listed as components) are not sections.
 */
export function quoteCart(row) {
  const t = `${row?.description ?? ''}`;
  if (!/pre-?\s?rig|f-?\s?type/i.test(t) || !/truss/i.test(t)) return undefined;
  if (/\b(pins?|gates?|grapples?|adapters?|bars?|carts?|dolly|dollies|bolts?|clamps?|braces?)\b/i.test(t)) return undefined;
  const ft = sectionFeet(t);
  if (!ft) return undefined;
  const c = cartSpec(ft);
  return {
    ...c,
    dept: 'trs',
    name: `Pre-rig truss cart · ${ft}′ · ${t}`.slice(0, 80),
    note: `One ${ft}′ pre-rig section on its cart: ${c.d}″ × ${c.w}″, ${c.h}″ travel height, stacks 2 high, 3 across.${c.est ? ' Weight estimated from the 8′ travel weight.' : ''}`,
  };
}

const RX = /pre-?\s?rig|f-?\s?type/i;

/** A case, cart or venue piece that is pre-rig / F-type truss. */
export function isPreRig(o) {
  if (!o || typeof o !== 'object') return false;
  const t = `${o.name ?? ''} ${o.label ?? ''}`;
  return RX.test(t) && (o.kind === 'truss' || /truss/i.test(o.name ?? ''));
}

// ---------------------------------------------------------------------------------------------
// geometry (three.js from the bundle's kit K: K.T, K.M, K.mats, K.Parts, K.merge). Built z-up, inches.

function mats(K) {
  return (K.__ft ??= {
    truss: K.M({ color: 0x34373c, roughness: 0.5, metalness: 0.65 }),
    plate: K.M({ color: 0x1a1b1e, roughness: 0.55, metalness: 0.5 }),
    track: K.M({ color: 0x55595f, roughness: 0.4, metalness: 0.8 }),
    cart: K.M({ color: 0x9aa3b2, roughness: 0.45, metalness: 0.7 }),
    deck: K.M({ color: 0xc9ced6, roughness: 0.6, metalness: 0.4 }),
  });
}

function kitParts(K) {
  const T = K.T;
  const P = K.Parts();
  const beams = new Map();
  const up = new T.Vector3(1, 0, 0);
  return {
    box: P.box,
    cyl: P.cyl,
    /** a square tube of side s from a to b (any direction) */
    beam(a, b, s, m) {
      const A = new T.Vector3(...a);
      const B = new T.Vector3(...b);
      const dir = B.clone().sub(A);
      const len = dir.length();
      if (len < 1e-6) return;
      const g = new T.BoxGeometry(len, s, s);
      const q = new T.Quaternion().setFromUnitVectors(up, dir.normalize());
      g.applyMatrix4(new T.Matrix4().makeRotationFromQuaternion(q));
      g.translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2);
      beams.has(m) || beams.set(m, []);
      beams.get(m).push(g);
    },
    group() {
      const G = P.group();
      for (const [m, gs] of beams) {
        const o = new T.Mesh(K.merge(gs), m);
        o.castShadow = o.receiveShadow = true;
        G.add(o);
      }
      return G;
    },
  };
}

/** The truss itself, centred on x/y, bottom chord at zb. L = length, W = width, H = height (inches). */
function addTruss(K, P, L, W, H, zb, body, panelIn = FTYPE.sectionLengthIn) {
  const m = body ? { ...mats(K), truss: body } : mats(K);
  const c = 2; // 2" × 2" chords (RT2x2)
  const yS = W / 2 - c / 2;
  const zB = zb + c / 2;
  const zT = zb + H - c / 2;
  for (const sy of [-1, 1]) for (const z of [zB, zT]) P.box(L, c, c, m.truss, 0, sy * yS, z);
  const nSec = Math.max(1, Math.round(L / panelIn));
  const secL = L / nSec;
  const bays = 4;
  const bayL = secL / bays;
  for (let s = 0; s < nSec; s++) {
    const x0 = -L / 2 + s * secL;
    for (let b = 0; b <= bays; b++) {
      const x = Math.min(L / 2 - 0.6, Math.max(-L / 2 + 0.6, x0 + b * bayL));
      const end = b === 0 || b === bays;
      // verticals each side (RT1x2) and the top cross tube / bottom cross member
      for (const sy of [-1, 1]) P.box(end ? 2 : 1.2, end ? 2 : 1, H - c * 2, end ? m.plate : m.truss, x, sy * yS, zb + H / 2);
      P.cyl(1, W - c, m.truss, x, 0, zT, 'y');
      P.box(1.2, W - c, 1, m.truss, x, 0, zB);
      if (end) {
        // end frame: dark plates with fork lugs at the four corners
        const sx = b === 0 ? -1 : 1;
        for (const sy of [-1, 1]) P.box(0.6, 4, H - 1, m.plate, x, sy * (W / 2 - 2), zb + H / 2);
        for (const sy of [-1, 1]) for (const z of [zB, zT]) P.box(2.2, 1.6, 2.6, m.plate, x + sx * 1.1, sy * yS, z);
      }
      if (b < bays) {
        // side webs in a V, mirrored bay to bay
        const xa = x0 + b * bayL + 1;
        const xb = x0 + (b + 1) * bayL - 1;
        const rise = b % 2 === 0;
        for (const sy of [-1, 1]) P.beam([xa, sy * yS, rise ? zB + 1 : zT - 1], [xb, sy * yS, rise ? zT - 1 : zB + 1], 1, m.truss);
      }
    }
    // the track: a channel along the centre of the bottom, with the fixture carriages on it
    P.box(secL - 2, 3, 1.6, m.track, x0 + secL / 2, 0, zb + 0.4);
    for (let k = 0; k < FTYPE.carriagesPerSection; k++) {
      const x = x0 + (k + 0.5) * (secL / FTYPE.carriagesPerSection);
      P.box(4, 4.2, 1.8, m.plate, x, 0, zb - 1);
      P.cyl(0.7, 2.4, m.track, x, 0, zb - 2.6, 'z');
    }
  }
}

function caster(K, P, x, y, ch) {
  const mt = K.mats;
  P.box(4.2, 4.2, 0.4, mt.zinc, x, y, ch - 0.2);
  P.box(2.6, 0.5, 2.8, mt.zinc, x, y - 1.2, ch - 1.8);
  P.box(2.6, 0.5, 2.8, mt.zinc, x, y + 1.2, ch - 1.8);
  P.cyl(2, 1.6, mt.wheel, x, y, ch - 3.6, 'y');
}

const protos = new Map();

/** F-type truss on its cart, z-up, inches. L along x, W across (y), H overall travel height. */
function buildCart(K, L, W, H, col, sz = { w: FTYPE.sectionWidthIn, h: FTYPE.sectionHeightIn }) {
  const m = mats(K);
  const P = kitParts(K);
  const ch = 5.6;
  const tH = Math.min(sz.h, H * 0.4);
  const tW = Math.min(sz.w, W - 2);
  const zc = H - tH; // cart saddle height = truss bottom chord
  const cw = W - 1;
  const r = 1.6;
  // base frame and deck
  for (const sy of [-1, 1]) P.box(L - 2, r, r * 1.4, m.cart, 0, sy * (cw / 2 - r / 2), ch + r * 0.7);
  for (const x of [-(L / 2 - 1.8), -L / 6, L / 6, L / 2 - 1.8]) P.box(r, cw, r, m.cart, x, 0, ch + r / 2);
  P.box(L - 5, cw - 4, 0.3, m.deck, 0, 0, ch + 0.4);
  // uprights to the saddle, a mid rail each side, saddles across under the truss
  const posts = [-(L / 2 - 2), -L / 6, L / 6, L / 2 - 2];
  for (const x of posts) {
    for (const sy of [-1, 1]) P.box(1.4, 1.4, zc - ch - r, m.cart, x, sy * (cw / 2 - 0.7), (zc + ch + r) / 2);
    P.box(1.6, cw, 1.4, m.cart, x, 0, zc - 0.7);
  }
  for (const sy of [-1, 1]) P.box(L - 3, 1.1, 1.1, m.cart, 0, sy * (cw / 2 - 0.7), ch + (zc - ch) * 0.55);
  // six casters: four corners and two mid
  for (const x of [-(L / 2 - 4), 0, L / 2 - 4]) for (const sy of [-1, 1]) caster(K, P, x, sy * (cw / 2 - 3.5), ch);
  // the truss rides on top
  addTruss(K, P, L - 2, tW, tH, zc, null, L - 2);
  if (col) P.box(9, 0.12, 1.4, K.tape(col), -L / 2 + 8, cw / 2 + 0.05, ch + r * 0.7);
  const G = P.group();
  return G;
}

/**
 * Truck pack: the bundle calls this as it would K.roadCase(w,h,d): w = footprint along the truck,
 * h = height, d = footprint across, in its y-up frame, and then turns the result x by +90°.
 */
export function cart3D(K, w, h, d, col, name) {
  const across = d > w; // the cart was turned crosswise in the pack
  const L = Math.max(w, d);
  const W = Math.min(w, d);
  const sz = sectionSize(name);
  const key = `ft|${L}|${W}|${h}|${col ?? ''}|${sz.w}x${sz.h}`;
  if (!protos.has(key)) protos.set(key, buildCart(K, L, W, h, col, sz));
  const body = protos.get(key).clone();
  if (across) body.rotation.z = Math.PI / 2;
  const mid = new K.T.Group();
  mid.rotation.x = -Math.PI / 2; // undo the caller's +90° so our z-up model stays z-up
  mid.add(body);
  const out = new K.T.Group();
  out.add(mid);
  return out;
}

/** Venue: a truss piece in feet (w long, d wide, h tall, bottom at z), centred on the piece origin. */
export function venue3D(K, p) {
  // in the room the black truss would vanish against the seating: draw it a lighter powder-coat grey
  const ft = mats(K);
  ft.venue ??= K.M({ color: 0x8d939c, roughness: 0.45, metalness: 0.6 });
  const L = Math.max(1, (p.w ?? 8) * 12);
  const W = Math.max(6, (p.d ?? 2) * 12);
  const H = Math.max(6, (p.h ?? 1.17) * 12);
  const panel = (FTYPE.sections[sectionFeet(p.name)] ?? FTYPE.sections[8]).panelIn;
  const key = `fv|${L}|${W}|${H}|${panel}`;
  if (!protos.has(key)) {
    const P = kitParts(K);
    addTruss(K, P, L, W, H, 0, ft.venue, panel);
    protos.set(key, P.group());
  }
  const G = protos.get(key).clone();
  G.scale.setScalar(1 / 12);
  G.position.z = p.z ?? 0;
  return G;
}

export const TRUCK_NOTE =
  'Pre-rig truss carts are drawn as F-type 24″ × 14″ truss on its rolling cart (Christie Lites F-type spec): 8′ long, 45″ travel height, 212 lb, two high and three across a trailer.';

// ---------------------------------------------------------------------------------------------
// data: older shows carry the estimated cart size from before the spec was known

const OLD = { d: 100, w: 30, h: 40, lb: 700 };
const NOTE_OLD = 'Weight estimated; size from the order.';
export const CART_NOTE = 'Size and weight from the F-type pre-rig spec (Christie Lites): 8′ cart, 45″ travel height, 212 lb, stacks 2 high, 3 across.';

export function needsMigration(file) {
  const cs = file?.truck?.cases;
  const ps = file?.venue?.pieces;
  return (
    (Array.isArray(cs) && cs.some((c) => isPreRig(c) && c.d === OLD.d && c.w === OLD.w && c.h === OLD.h && c.lb === OLD.lb)) ||
    (Array.isArray(ps) && ps.some((p) => p?.kind === 'truss' && isPreRig(p) && p.d === 1.2 && p.h === 2))
  );
}

/** Returns a new file with pre-rig carts at the F-type size and the pre-rig venue truss at 24″ × 14″. Idempotent. */
export function migrateFile(file) {
  if (!needsMigration(file)) return file;
  const out = { ...file };
  if (Array.isArray(file.truck?.cases)) {
    out.truck = {
      ...file.truck,
      cases: file.truck.cases.map((c) => {
        if (!(isPreRig(c) && c.d === OLD.d && c.w === OLD.w && c.h === OLD.h && c.lb === OLD.lb)) return c;
        const n = { ...c, d: FTYPE.overallLengthIn, w: FTYPE.cartWidthIn, h: FTYPE.travelHeightIn, lb: FTYPE.travelLb, maxStack: FTYPE.maxStack };
        delete n.est;
        const rest = String(c.note ?? '').replace(NOTE_OLD, '').trim();
        n.note = `${rest ? `${rest} ` : ''}${CART_NOTE}`;
        return n;
      }),
    };
  }
  if (Array.isArray(file.venue?.pieces)) {
    out.venue = {
      ...file.venue,
      pieces: file.venue.pieces.map((p) =>
        p?.kind === 'truss' && isPreRig(p) && p.d === 1.2 && p.h === 2 ? { ...p, d: FTYPE.sectionWidthIn / 12, h: Math.round((FTYPE.sectionHeightIn / 12) * 100) / 100 } : p,
      ),
    };
  }
  return out;
}
