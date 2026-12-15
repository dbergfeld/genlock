// Shared pieces for the engineering pages.
import { h, A, useFile, useMemo, prodHref, Link, getFile } from '../runtime.js';
import * as G from '../../eng/index.js';

export { G };

/** Query string of the current route (#/production/rack?r=…). */
export function useQuery() {
  let loc = null;
  try { loc = A().useLocation(); } catch {}
  const s = loc?.search ?? (location.hash.split('?')[1] ? '?' + location.hash.split('?')[1] : '');
  return new URLSearchParams(s);
}

export const q = (slug, params = {}) => prodHref(slug) + (Object.keys(params).length ? '?' + new URLSearchParams(params).toString() : '');

/** Where a finding / record is edited. Every link goes to a page that exists. */
export function hrefFor(file, links = {}) {
  if (links.prod) return prodHref(links.prod);
  if (links.tool) return '#' + A().Ku(links.tool, links.view ?? '');
  if (links.panel) return q('patch', { p: links.panel });
  if (links.port) {
    const pt = file.ports?.[links.port];
    const d = pt ? file.devices?.[pt.deviceId] : null;
    if (d?.rack?.rackId) return q('rack', { r: d.rack.rackId, tab: G.cablephys.jackSide(file, pt), p: pt.id });
  }
  if (links.cable) {
    const c = file.cables?.[links.cable];
    if (c) {
      const k = G.model.cableKind(file, c);
      return k.kind === 'internal' ? q('rack', { r: k.rackId, tab: 'wiring', c: c.id }) : q('cabling', { c: c.id });
    }
  }
  if (links.device) {
    const d = file.devices?.[links.device];
    if (d?.rack?.rackId) return q('rack', { r: d.rack.rackId, d: d.id });
    return q('equipment-eng', { d: links.device });
  }
  if (links.rack) return q('rack', { r: links.rack });
  if (links.case) return q('looms', { tab: 'cases' });
  if (links.equipment) return prodHref('equipment');
  return null;
}

export const SevPill = ({ s }) => h('span', { className: 'glp-pill', 'data-tone': { critical: 'bad', blocking: 'bad', warning: 'warn', info: 'info', unverified: 'warn' }[s] }, G.validate.SEV_NAME[s]);

/** Validation computed once per file version. */
const vCache = new WeakMap();
export function findingsOf(file) {
  if (!vCache.has(file)) vCache.set(file, G.validate.validate(file));
  return vCache.get(file);
}
export function useFindings() {
  const f = useFile();
  return useMemo(() => findingsOf(f), [f]);
}

export function planReadiness() {
  try {
    return A().derive(getFile())?.planReadiness ?? null;
  } catch {
    return null;
  }
}

export function SignalTag({ id }) {
  const s = G.ports.SIGNAL_BY_ID[id] ?? G.ports.SIGNAL_BY_ID.UNASSIGNED;
  return h('span', { className: 'gle-sig', style: { '--sig': s.color } }, h('svg', { width: 18, height: 6, 'aria-hidden': 'true' }, h('line', { x1: 0, y1: 3, x2: 18, y2: 3, stroke: s.color, strokeWidth: 2.5, strokeDasharray: s.dash || undefined })), s.name);
}

export const fmtLen = (ft) => (ft == null ? '—' : `${G.model.ftToM(ft)} m · ${Math.round(ft * 10) / 10} ft`);

export function Crumbs({ items }) {
  return h('nav', { className: 'gle-crumbs', 'aria-label': 'Breadcrumb' }, items.map(([label, to], i) => h('span', { key: i }, to ? h(Link, { to, className: 'glp-link' }, label) : label)));
}

export function whoAmI() {
  try {
    return localStorage.getItem('genlock.eng.me') || '';
  } catch {
    return '';
  }
}
export function setMe(name) {
  try {
    localStorage.setItem('genlock.eng.me', name);
  } catch {}
}

/**
 * Open the engineering demo as a separate show (spec §20). It is a new library entry named
 * "DEMO · Engineering sample"; the current show is saved first and never changed.
 */
export async function openDemoShow() {
  const api = A();
  let full = true;
  try { full = localStorage.getItem('genlock.eng.demo') !== 'base'; } catch {}
  if (!api.createShow) { alert('This build of GENLOCK cannot create shows from here.'); return; }
  const id = await api.createShow({ name: 'DEMO · Engineering sample', venue: 'Demo venue', city: '', date: '' }, (f) => {
    G.demo.buildDemo(f, { full });
    f.engineering.demo = true;
  }, 'Open engineering demo show');
  if (full) {
    // venue locations and truck through the app's own tools: place the racks in the room,
    // import the rack and camera cases the Truck pack plans, then pack the truck.
    try {
      const todo = (api.venueTodo?.() ?? []).filter((t) => /rack/i.test(t.kind ?? t.key ?? ''));
      if (todo.length) api.venuePlace(todo);
      api.truckImport?.();
      api.repackTruck?.('heavy', false);
    } catch (e) { console.warn('demo venue/truck step', e); }
  }
  location.hash = q('rack');
  return id;
}

export const DemoButton = () => h('button', { className: 'glp-btn', type: 'button', title: 'Creates a separate demo show. Your current show is saved first and is not changed.', onClick: () => openDemoShow() }, 'Open demo show');

/** The user's own library in this browser (packages, templates). Never part of a show. */
export function loadJson(key, dflt) {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? dflt; } catch { return dflt; }
}
export function saveJson(key, v) {
  try { localStorage.setItem(key, JSON.stringify(v)); return true; } catch { return false; }
}
