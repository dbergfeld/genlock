// Collapsible groups in the GENLOCK menu: a group whose third element is { fold: true } gets a
// heading button that hides or shows its links. The choice is remembered on this device.
import { A, h, useState } from './runtime.js';

const KEY = 'genlock.menu.folded';

export function readFolded() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return v && typeof v === 'object' ? v : {};
  } catch {
    return {};
  }
}
function writeFolded(v) {
  try {
    localStorage.setItem(KEY, JSON.stringify(v));
  } catch {}
}

/** One menu group with a heading button. Props come from the bundle's OcNavMenu (hook menu-fold). */
export function FoldGroup({ g, L, menuId, close }) {
  const [folded, setFolded] = useState(() => !!readFolded()[g]);
  const listId = `${menuId}-fold-${String(g).toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const toggle = () => {
    const next = !folded;
    setFolded(next);
    writeFolded({ ...readFolded(), [g]: next });
  };
  const Link = A().Link;
  // A folded group still shows the page you are on, so the menu never hides where you are.
  const shown = folded ? L.filter((x) => x.current) : L;
  return h(
    'div',
    { className: 'ocnm-grp glp-fold', role: 'group', 'aria-label': g, 'data-folded': folded ? '' : undefined },
    h(
      'button',
      { type: 'button', className: 'ocnm-h glp-fold-h', 'aria-expanded': !folded, 'aria-controls': listId, onClick: toggle, title: folded ? `Show ${g}` : `Hide ${g}` },
      h('span', { className: 'glp-fold-car', 'aria-hidden': 'true' }, '▾'),
      h('span', null, g),
      folded && h('span', { className: 'glp-fold-n' }, String(L.length)),
    ),
    h(
      'div',
      { id: listId, className: 'glp-fold-list' },
      shown.map((x) =>
        h(
          Link,
          {
            key: x.key,
            to: x.href,
            replace: x.replace,
            className: 'ocnm-a',
            style: x.color ? { '--tool': x.color } : undefined,
            'data-col': x.color ? '' : undefined,
            'aria-current': x.current ? 'page' : undefined,
            onClick: (e) => {
              if (x.act) {
                e.preventDefault();
                x.act();
              }
              close?.();
            },
          },
          x.label,
        ),
      ),
    ),
  );
}
