import { h, F, useModal, closeModal, Link } from './runtime.js';

export const Btn = ({ primary, danger, small, children, ...p }) =>
  h('button', { type: 'button', className: 'glp-btn', 'data-primary': primary || undefined, 'data-danger': danger || undefined, 'data-small': small || undefined, ...p }, children);

export const LinkBtn = ({ to, primary, small, children }) =>
  h(Link, { to, className: 'glp-btn', 'data-primary': primary || undefined, 'data-small': small || undefined }, children);

export const Pill = ({ tone, children, title }) => h('span', { className: 'glp-pill', 'data-tone': tone, title }, children);

export const Meter = ({ pct, color }) =>
  h('div', { className: 'glp-meter', role: 'meter', 'aria-valuenow': pct, 'aria-valuemin': 0, 'aria-valuemax': 100, style: color ? { '--glp-c': color } : undefined }, h('i', { style: { width: `${Math.max(0, Math.min(100, pct))}%` } }));

export const Badge = ({ k, children }) => h('span', { className: 'glp-badge', 'data-k': k }, children);

export const Field = ({ label, children, wide }) => h('label', { className: 'glp-f', style: wide ? { gridColumn: '1/-1' } : undefined }, label, children);

export const Input = ({ value, onCommit, ...p }) =>
  h('input', {
    defaultValue: value ?? '',
    key: String(value ?? ''),
    onBlur: (e) => e.target.value !== String(value ?? '') && onCommit(e.target.value),
    onKeyDown: (e) => e.key === 'Enter' && e.currentTarget.blur(),
    ...p,
  });

export const Select = ({ value, options, onChange, ...p }) =>
  h('select', { value: value ?? '', onChange: (e) => onChange(e.target.value), ...p }, options.map(([v, l]) => h('option', { key: v, value: v }, l)));

export const Req = ({ r, fixTo }) =>
  h('div', { className: 'glp-req', 'data-done': r.done || undefined },
    h('i', { 'aria-hidden': 'true' }),
    h('span', null, r.label, r.review ? ' (review)' : ''),
    !r.done && fixTo && h('span', { style: { marginLeft: 'auto' } }, h(Link, { to: fixTo, className: 'glp-link' }, 'Fix →')),
  );

export function Modal({ title, children, footer, onClose = closeModal, color }) {
  return h('div', { className: 'glp glp-veil', onMouseDown: (e) => e.target === e.currentTarget && onClose() },
    h('div', { className: 'glp-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': title, style: color ? { '--glp-c': color } : undefined, onKeyDown: (e) => e.key === 'Escape' && onClose() },
      h('header', null, h('h3', null, title), h('span', { className: 'glp-sp' }), h(Btn, { small: true, onClick: onClose, 'aria-label': 'Close' }, '×')),
      h('section', null, children),
      footer && h('footer', null, footer),
    ),
  );
}

/** Renders whatever modal is open app-wide (mounted by the dashboard and every view). */
export function ModalHost() {
  const m = useModal();
  return m ? h(m.component, m.props ?? {}) : null;
}

export const Empty = ({ title, children }) => h('div', { className: 'glp-empty' }, h('h3', null, title), children);

export const Stat = ({ n, label }) => h('div', { className: 'glp-stat' }, h('strong', null, n), h('small', null, label));

export { F };
