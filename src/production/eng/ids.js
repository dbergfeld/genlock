// Configurable identification codes. Patterns use {n:W} (zero-padded counter of width W),
// {rack}, {loom} and {dept}. Codes are assigned once and stored on the record they name;
// they are never renumbered automatically, so printed labels stay true.
import { eng, vals, rackCode } from './model.js';

export function format(pattern, n, ctx = {}) {
  return pattern
    .replace(/\{n(?::(\d+))?\}/g, (_, w) => String(n).padStart(Number(w || 1), '0'))
    .replace(/\{(\w+)\}/g, (_, k) => (ctx[k] ?? '').toString());
}

/** Turn a pattern into a regex that captures the counter, to find the next free number. */
function matcher(pattern, ctx) {
  const esc = (s) => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');
  let rx = '';
  let i = 0;
  const re = /\{(\w+)(?::\d+)?\}/g;
  let m;
  while ((m = re.exec(pattern))) {
    rx += esc(pattern.slice(i, m.index));
    rx += m[1] === 'n' ? '(\\d+)' : esc(String(ctx[m[1]] ?? ''));
    i = m.index + m[0].length;
  }
  rx += esc(pattern.slice(i));
  return new RegExp('^' + rx + '$');
}

/** Every code currently used for a kind (so a new code never collides). */
export function usedCodes(file, kind) {
  switch (kind) {
    case 'rack':
      return vals(file.racks).map((r) => r.code ?? rackCode(r));
    case 'panel':
      return vals(file.patchPanels).map((p) => p.code);
    case 'internal':
    case 'external':
      return vals(file.cables).map((c) => c.cable_tag);
    case 'loom':
      return vals(file.looms).map((l) => l.code);
    case 'loomMember':
      return vals(file.looms).flatMap((l) => vals(l.members).map((m) => m.code));
    case 'case':
      return (file.truck?.cases ?? []).map((c) => c.code ?? c.label);
    case 'signal':
      return vals(file.engineering?.signals).map((s) => s.code);
    default:
      return [];
  }
}

export function nextCode(file, kind, ctx = {}) {
  const rule = eng(file).naming[kind];
  if (!rule) throw new Error(`No naming rule for ${kind}`);
  const rx = matcher(rule.pattern, ctx);
  const used = new Set(usedCodes(file, kind).filter(Boolean));
  let max = rule.start - 1;
  for (const c of used) {
    const m = rx.exec(c);
    if (m) max = Math.max(max, Number(m[1]));
  }
  let n = max + 1;
  let code = format(rule.pattern, n, ctx);
  while (used.has(code)) code = format(rule.pattern, ++n, ctx);
  return code;
}

export function setNaming(file, kind, pattern, start) {
  const e = eng(file);
  if (!/\{n(?::\d+)?\}/.test(pattern)) return 'A naming pattern needs a counter, for example {n:3}.';
  e.naming[kind] = { pattern, start: Number.isFinite(+start) ? +start : e.naming[kind]?.start ?? 1 };
  return null;
}
