// Browser entry: core GLProd plus the production UI, built to /production.js.
import { GLProd, hooks } from '../index.js';
import { injectCss } from './css.js';
import { VIEWS, View, Dashboard, menuGroups, navSplit } from './views.js';
import { NewShowScope, routeGate, createLabel, afterNewShow } from './scope.js';
import { HeaderReady } from './eng/pm.js';
import { h } from './runtime.js';
import { FoldGroup } from './menufold.js';

GLProd.ui = { views: VIEWS, View, Dashboard, NewShowScope, FoldGroup };
Object.assign(hooks, {
  routeGate,
  menuGroups,
  navSplit,
  createLabel: (l, dflt) => createLabel(l, dflt),
  afterNewShow: (a, l) => afterNewShow(a, l),
  headerReady: () => h(HeaderReady),
});

globalThis.GLProd = GLProd;
if (typeof document !== 'undefined') {
  if (document.head) injectCss();
  else document.addEventListener('DOMContentLoaded', injectCss);
}
export default GLProd;
