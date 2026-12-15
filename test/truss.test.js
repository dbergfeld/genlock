import test from 'node:test';
import assert from 'node:assert/strict';
import { FTYPE, isPreRig, migrateFile, needsMigration } from '../src/production/truss.js';

const oldCart = (i) => ({ id: `c${i}`, dept: 'rig', name: `Pre-rig truss cart ${i} · 24″×14″ × 8′`, kind: 'truss', d: 100, w: 30, h: 40, lb: 700, label: 'PRE-RIG TRUSS', maxStack: 2, est: true, note: 'Weight estimated; size from the order.' });

test('pre-rig / F-type truss is recognised; other truss and carts are not', () => {
  assert.ok(isPreRig(oldCart(1)));
  assert.ok(isPreRig({ kind: 'truss', name: 'F-type truss 7′10″' }));
  assert.ok(!isPreRig({ kind: 'truss', name: '12″ box truss · 10′ · dolly of 4' }));
  assert.ok(!isPreRig({ kind: 'cart', name: 'Carbon CB5 MKII frame cart · 16 frames' }));
  assert.ok(!isPreRig(null));
});

test('older pre-rig carts and the pre-rig venue truss move to the F-type spec, once', () => {
  const f = {
    truck: { cases: [oldCart(1), { id: 'm', name: 'Motor case', kind: 'case', d: 48, w: 30, h: 34, lb: 900 }], layout: [] },
    venue: { pieces: [{ id: 'p', kind: 'truss', name: 'US · Fuse pre-rig truss 24″×14″', w: 56, d: 1.2, h: 2, z: 34 }, { id: 'h', kind: 'truss', name: 'Header truss', w: 20, d: 1, h: 1 }] },
  };
  assert.ok(needsMigration(f));
  const g = migrateFile(f);
  const c = g.truck.cases[0];
  assert.deepEqual([c.d, c.w, c.h, c.lb, c.maxStack], [FTYPE.overallLengthIn, FTYPE.cartWidthIn, FTYPE.travelHeightIn, FTYPE.travelLb, 2]);
  assert.equal(c.est, undefined);
  assert.match(c.note, /F-type/);
  assert.equal(g.truck.cases[1], f.truck.cases[1]);
  assert.deepEqual([g.venue.pieces[0].d, g.venue.pieces[0].h], [2, 1.17]);
  assert.equal(g.venue.pieces[1], f.venue.pieces[1]);
  assert.equal(f.truck.cases[0].d, 100, 'input not mutated');
  assert.ok(!needsMigration(g));
  assert.equal(migrateFile(g), g);
});

test('three carts fit across a 53′ trailer and four do not; two high clears the door', () => {
  assert.ok(3 * FTYPE.cartWidthIn <= 100 && 4 * FTYPE.cartWidthIn > 100);
  assert.ok(2 * FTYPE.travelHeightIn <= 102);
});

import { sectionFeet, sectionSize, cartSpec, quoteCart } from '../src/production/truss.js';

test('8′ and 10′ pre-rig sections: lengths, sizes and carts', () => {
  assert.equal(sectionFeet(`24"x 14" Fuse Pre Rig Truss (Square Tube) 8'`), 8);
  assert.equal(sectionFeet('HOF MLT THREE 10 Foot Pre Rig Truss Segment'), 10);
  assert.equal(sectionFeet('Pre-rig truss cart 3 · 24″×14″ × 8′'), 8);
  assert.equal(sectionFeet('Pre-rig truss 108 lb'), null);
  assert.deepEqual(sectionSize('MLT THREE 22" x 12" pre-rig'), { w: 22, h: 12 });
  assert.deepEqual(sectionSize('Pre-rig truss cart'), { w: 24, h: 14 });
  assert.deepEqual([cartSpec(8).d, cartSpec(8).lb, cartSpec(8).est], [96, 212, undefined]);
  assert.deepEqual([cartSpec(10).d, cartSpec(10).h, cartSpec(10).maxStack, cartSpec(10).est], [120, 45, 2, true]);
});

test('truck import: pre-rig section quote lines become carts; pins, gates and carts do not', () => {
  const c8 = quoteCart({ description: `24"x 14" Fuse Pre Rig Truss (Square Tube) 8'` });
  assert.equal(c8.d, 96);
  assert.ok(isPreRig(c8));
  assert.equal(quoteCart({ description: 'HOF MLT THREE 10ft pre-rig truss' }).d, 120);
  for (const d of ['Pre Rig Truss Pin (Tyler GT/Fuse Pre Rig)', "Fuse Pre Rig Truss Cart 8'", 'Total Structures Pre Rig Gate 15 Degree Gate', '12″ box truss 10′', 'Fuse Pre Rig Truss Hanging Point Grapple Bar'])
    assert.equal(quoteCart({ description: d }), undefined, d);
});
