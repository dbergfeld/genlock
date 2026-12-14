// Create an LED wall record exactly like GENLOCK's own "Add a screen" (zz() in the bundle):
// no tile chosen, 16 × 9, flown, nothing patched. The LED design tools take it from there.
import { uid } from '../model.js';

export function makeWall(file, name) {
  const id = uid();
  file.ledWalls = file.ledWalls ?? {};
  file.ledWalls[id] = {
    id,
    name,
    tileProfileId: '',
    cols: 16,
    rows: 9,
    sparesPct: 5,
    rigging: 'flown',
    power: { entry: 'top', tilesPerCircuit: 1, volts: 208, breakerAmps: 20, breakouts: [] },
    data: { mode: 'auto', order: 'col', start: 'tr', pxPerPort: 525e3, xdCount: 1, fibre: {}, strings: [] },
    transport: { mode: 'touring', frameW: 2, frameH: 2, framesPerCart: 4 },
  };
  return id;
}
