// Thin runtime over the host app: React, the show store, router links and toasts all come
// from the GENLOCK bundle (window.__glApi) so the new UI shares one React tree and one store.

export const A = () => globalThis.__glApi;
export const R = () => A().React;
export const h = (...a) => R().createElement(...a);
export const F = (...kids) => h(R().Fragment, null, ...kids);
export const useState = (v) => R().useState(v);
export const useMemo = (f, d) => R().useMemo(f, d);
export const useEffect = (f, d) => R().useEffect(f, d);

/** Subscribe to the show store (zustand hook). */
export function useFile(sel = (s) => s.file) {
  return A().store(sel);
}
export function getFile() {
  return A().store.getState().file;
}

/** Commit through GENLOCK's history (undo/redo, save, sync). Returns an error message or null. */
export function commit(label, fn, touched = ['home']) {
  try {
    let result;
    A().store.getState().commit(label, touched, (f) => {
      result = fn(f);
    });
    return { ok: true, result };
  } catch (e) {
    toast(e.message || String(e), true);
    return { ok: false, error: e.message || String(e) };
  }
}

export function toast(msg, bad = false) {
  let t = document.getElementById('glp-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'glp-toast';
    t.setAttribute('role', 'status');
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.dataset.bad = bad ? '1' : '';
  t.hidden = false;
  clearTimeout(t._h);
  t._h = setTimeout(() => (t.hidden = true), 5000);
}

export const href = (tool, view) => '#' + A().Ku(tool, view);
export const prodHref = (slug) => '#' + A().Ku('production', slug);
export function Link({ to, children, ...rest }) {
  return h(A().Link, { to: to.replace(/^#/, ''), ...rest }, children);
}
export function go(hash) {
  location.hash = hash.replace(/^#?/, '#');
}

/** Open one screen in the LED tools: GENLOCK remembers the selected screen in localStorage. */
export function openScreenTool(wallId, view) {
  try {
    localStorage.setItem('oncue.screens.sel', wallId);
  } catch {}
  go(href('led', view));
}

/** Browsers drop a download name with characters like "·" (Chrome falls back to "download"), so keep it plain. */
export const safeFileName = (name) => String(name ?? 'export').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .()+-]+/g, '-').replace(/-{2,}/g, '-').replace(/\s{2,}/g, ' ').replace(/^[-. ]+|[-. ]+(?=\.[^.]+$)/g, '').trim() || 'export';

export function download(name0, text, type = 'text/csv') {
  const name = safeFileName(name0);
  const blob = new Blob([text], { type });
  if (globalThis.ocDownloadSave) return globalThis.ocDownloadSave(name, blob);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
}

// one tiny event bus for app-wide modals (Add department from the menu, etc.)
const subs = new Set();
let modal = null;
export function openModal(m) {
  modal = m;
  subs.forEach((f) => f());
}
export function closeModal() {
  modal = null;
  subs.forEach((f) => f());
}
export function useModal() {
  return R().useSyncExternalStore(
    (f) => (subs.add(f), () => subs.delete(f)),
    () => modal,
  );
}

export const slugify = (s) => String(s ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
