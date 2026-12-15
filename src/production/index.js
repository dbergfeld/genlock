// Public entry: window.GLProd. The GENLOCK bundle calls GLProd.hooks.* at a handful of
// documented points (docs/bundle-hooks.md). Everything else lives in this source tree.

import * as registry from './registry.js';
import * as model from './model.js';
import * as equipment from './equipment.js';
import * as connections from './connections.js';
import * as calc from './calc.js';
import * as readinessMod from './readiness.js';
import * as templates from './templates.js';
import * as migrateMod from './migrate.js';
import * as exportsMod from './exports.js';
import * as eng from './eng/index.js';
import * as version from './version.js';
import * as truss from './truss.js';

templates.CALCS.cameras = calc.cameraCalc;
templates.CALCS.switching = calc.switchingCalc;
templates.CALCS.servers = calc.serverCalc;
templates.CALCS.rigging = calc.riggingCalc;

export const VERSION = version.LAYER;

/** Bundle API (set by the hook prelude in app.js): React, store, Link, Ku, addWall… */
export function api() {
  return globalThis.__glApi ?? null;
}

const qdCache = new WeakMap();

export const hooks = {
  /** TS(): a new blank show starts with an empty production scope. */
  ts(file) {
    return { ...file, production: model.emptyProduction('blank') };
  },
  /** ES(): a copied show gets independent production identifiers. */
  es(file) {
    if (!file.production) return file;
    return { ...file, production: migrateMod.reidentify(file.production) };
  },
  /** iv(): every loaded/imported/opened file is migrated once (idempotent, additive). */
  /** Before GENLOCK's own normaliser: structural repair so a damaged or newer file cannot crash startup. */
  repair(file) {
    if (!file || typeof file !== 'object') return file;
    try {
      return eng.repair.repair(file);
    } catch (e) {
      console.error('GENLOCK repair failed; show left unchanged', e);
      return file;
    }
  },
  iv(file) {
    if (!file || typeof file !== 'object') return file;
    try {
      if (eng.migrate.needsEngMigration(file)) file = eng.migrate.migrateEng(file);
    } catch (e) {
      console.error('GENLOCK engineering migration failed; show left unchanged', e);
    }
    if (!migrateMod.needsMigration(file)) return file;
    const out = { ...file };
    try {
      migrateMod.migrate(out);
    } catch (e) {
      console.error('GENLOCK production migration failed; show left unchanged', e);
      return file;
    }
    return out;
  },
  /** ov() (the bundle's truck normaliser): pre-rig truss carts and the pre-rig venue truss at the F-type size. */
  trussData(file) {
    try {
      return truss.migrateFile(file);
    } catch (e) {
      console.error('GENLOCK pre-rig truss update failed; show left unchanged', e);
      return file;
    }
  },
  /** qd(): scope-aware plan list and readiness on top of GENLOCK's own derivation. */
  qd(file, d) {
    if (!file?.production || !d) return d;
    const hit = qdCache.get(d);
    if (hit) return hit;
    let out = d;
    try {
      const R = readinessMod.readiness(file, { plan: d.plan, appReadiness: d.readiness });
      out = { ...d, plan: readinessMod.scopedPlan(file, d.plan), planReadiness: { done: R.done, total: R.total, pct: R.pct }, production: R };
    } catch (e) {
      console.error('GENLOCK readiness', e);
    }
    qdCache.set(d, out);
    return out;
  },
  /** Guide: a guide step for a department applies only when that department is in scope. */
  guideIn(file, k, dflt) {
    if (!file?.production) return dflt;
    const map = { screens: ['screens'], racks: ['engineering', 'servers', 'switching', 'cameras'] };
    if (!map[k]) return dflt;
    return map[k].some((d) => model.isActive(file, d)) || (k === 'racks' && Object.keys(file.racks ?? {}).length > 0);
  },
  /** Home workspace strip: hide cards for work that does not apply. */
  homeCard(file, key) {
    if (!file?.production) return true;
    if (key === 'screens') return model.isActive(file, 'screens');
    if (key === 'racks') return Object.keys(file.racks ?? {}).length > 0 || ['engineering', 'servers', 'switching'].some((d) => model.isActive(file, d));
    if (key === 'binder') return true;
    return !model.isEmptyScope(file);
  },
  // UI hooks are filled in by ui/index.js
};

export function ensure(file) {
  return hooks.iv(file);
}

export const GLProd = {
  VERSION,
  registry,
  model,
  equipment,
  connections,
  calc,
  readiness: readinessMod,
  templates,
  migrate: migrateMod,
  exports: exportsMod,
  hooks,
  eng,
  truss,
  version,
  api,
  ensure,
};

export default GLProd;
