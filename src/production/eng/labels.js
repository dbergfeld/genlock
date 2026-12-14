// Labels (spec 13): cables (both ends), loom ends and legs, cases and racks, with an optional QR
// code. Text comes from the live records at print time. The QR holds either a link that opens
// the record in GENLOCK (#/production/scan?s=<show>&c=<code>) or just the code.
import { vals, rackCode, portLocation } from './model.js';
import { cableLabel } from './docs.js';
import { loomList, cableMembers, caseLabel } from './looms.js';
import { placementOf } from './cases.js';
import { PdfDoc, PAGE } from './pdf.js';
import { qrPdfOps, qrSvg } from './qr.js';
import { xmlEsc as x } from './files.js';

export const KINDS = { cable: 'Cable ends', loom: 'Loom ends', leg: 'Loom legs', case: 'Cases', rack: 'Racks' };

// Sheet and roll layouts, in points (1 in = 72 pt).
export const LAYOUTS = {
  sheet30: { name: 'Letter sheet, 30 per page (2.625 × 1 in, Avery 5160 / 8160 size)', page: PAGE.letterPortrait, w: 189, h: 72, cols: 3, rows: 10, left: 13.5, top: 36, dx: 198, dy: 72 },
  roll2x1: { name: 'Roll, 2 × 1 in (one label per page)', page: [144, 72], w: 144, h: 72, cols: 1, rows: 1, left: 0, top: 0, dx: 144, dy: 72 },
  roll4x2: { name: 'Roll, 4 × 2 in (one label per page)', page: [288, 144], w: 288, h: 144, cols: 1, rows: 1, left: 0, top: 0, dx: 288, dy: 144 },
};

export function scanLink(base, f, code) {
  return `${String(base ?? '').replace(/#.*$/, '')}#/production/scan?s=${encodeURIComponent(f.show?.id ?? '')}&c=${encodeURIComponent(code)}`;
}
export function qrPayload(f, code, { qr = 'link', base = '' } = {}) {
  if (qr === 'none') return null;
  if (qr === 'code' || !base) return `GENLOCK ${code}`;
  return scanLink(base, f, code);
}

const byCode = (a, b) => String(a.code).localeCompare(String(b.code), undefined, { numeric: true });

/** Label records for the chosen kinds. Each: { kind, id, code, title, lines[], qr } */
export function buildLabels(f, { kinds = ['cable'], qr = 'link', base = '', filter = null } = {}) {
  const out = [];
  const want = new Set(kinds);
  const ok = (code) => !filter || filter(code);
  if (want.has('cable')) {
    for (const c of vals(f.cables).sort((a, b) => byCode({ code: a.cable_tag }, { code: b.cable_tag }))) {
      if (!ok(c.cable_tag)) continue;
      for (const end of ['A', 'B']) {
        const l = cableLabel(f, c, end);
        out.push({ kind: 'cable', id: c.id, code: c.cable_tag, end, title: c.cable_tag, sub: l.line1.includes(' | ') ? l.line1.split(' | ').slice(1).join(' | ') : '', lines: [l.here, l.to, l.spec, c.loom ? `LOOM ${c.loom}` : ''].filter(Boolean), qr: qrPayload(f, c.cable_tag, { qr, base }) });
      }
    }
  }
  for (const L of loomList(f)) {
    if (!ok(L.code)) continue;
    const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] })).filter((z) => z.c);
    const kase = L.caseId ? caseLabel(f, L.caseId) : 'no case';
    if (want.has('loom')) {
      const froms = [...new Set(ms.map((z) => portLocation(f, z.c.source_port_id).split(' / ')[0]))];
      const tos = [...new Set(ms.map((z) => portLocation(f, z.c.destination_port_id).split(' / ')[0]))];
      for (const end of ['A', 'B']) out.push({ kind: 'loom', id: L.id, code: L.code, end, title: L.code, sub: L.name ?? '', lines: [`${end} END · ${end === 'A' ? froms.join(', ') : tos.join(', ')}`, `${end === 'A' ? 'TO' : 'FROM'} ${end === 'A' ? tos.join(', ') : froms.join(', ')}`, `${ms.length} legs · ${kase}`], qr: qrPayload(f, L.code, { qr, base }) });
    }
    if (want.has('leg')) {
      for (const { m, c } of ms.sort((a, b) => String(a.m.code ?? '').localeCompare(String(b.m.code ?? ''), undefined, { numeric: true }))) {
        const code = m.code ?? `${L.code} ${c.cable_tag}`;
        for (const end of ['A', 'B']) out.push({ kind: 'leg', id: c.id, code, end, title: code, sub: c.cable_tag, lines: [`HERE: ${portLocation(f, end === 'A' ? c.source_port_id : c.destination_port_id)}`, `TO:   ${portLocation(f, end === 'A' ? c.destination_port_id : c.source_port_id)}`], qr: qrPayload(f, c.cable_tag, { qr, base }) });
      }
    }
  }
  if (want.has('case')) {
    for (const k of f.truck?.cases ?? []) {
      const code = k.code ?? caseLabel(f, k.id);
      if (!ok(code)) continue;
      const looms = vals(f.looms).filter((L) => L.caseId === k.id).map((L) => L.code);
      const cables = vals(f.cables).filter((c) => c.case_id === k.id && !c.loomId).length;
      const pl = placementOf(f, k.id);
      out.push({ kind: 'case', id: k.id, code, title: code, sub: k.code ? k.name : k.dept ?? '', lines: [looms.length ? `LOOMS ${looms.join(' ')}` : '', cables ? `${cables} loose cable(s)` : '', pl ? `${pl.truckName} · stack ${pl.stack} · level ${pl.level}` : 'not on a truck yet', k.dept ? `DEPT ${String(k.dept).toUpperCase()}` : ''].filter(Boolean), qr: qrPayload(f, code, { qr, base }) });
    }
  }
  if (want.has('rack')) {
    for (const r of vals(f.racks)) {
      const code = rackCode(r);
      if (!ok(code)) continue;
      out.push({ kind: 'rack', id: r.id, code, title: code, sub: r.name, lines: [`${r.ru} RU${r.zone ? ` · ${r.zone}` : ''}`, r.caseProfile ?? ''].filter(Boolean), qr: qrPayload(f, code, { qr, base }) });
    }
  }
  return out;
}

const fit = (s, n) => (s.length > n ? s.slice(0, Math.max(1, n - 1)) + '~' : s);

/** Draw labels into a PDF. Text is clipped to the label (marked ~) rather than overflowing. */
export function labelsPdf(f, labels, layoutId = 'sheet30') {
  const L = LAYOUTS[layoutId] ?? LAYOUTS.sheet30;
  const doc = new PdfDoc({ size: L.page, title: `${f.show?.name ?? 'Show'} labels` });
  const per = L.cols * L.rows;
  labels.forEach((lb, i) => {
    if (i % per === 0) doc.page(L.page);
    const k = i % per;
    const x0 = L.left + (k % L.cols) * L.dx;
    const yTop = L.page[1] - L.top - Math.floor(k / L.cols) * L.dy;
    const pad = Math.max(4, L.h * 0.07);
    const qs = lb.qr ? L.h - 2 * pad : 0;
    if (lb.qr) doc.raw(qrPdfOps(lb.qr, x0 + L.w - pad - qs, yTop - pad, qs, { margin: 1 }));
    if (L.cols > 1) doc.rect(x0 + 1, yTop - L.h + 1, L.w - 2, L.h - 2, { stroke: 0.85, lw: 0.3 });
    const tw = L.w - 2 * pad - (qs ? qs + pad : 0);
    const big = Math.min(L.h * 0.26, tw / Math.max(4, lb.title.length * 0.62));
    let y = yTop - pad - big * 0.8;
    doc.text(x0 + pad, y, lb.title + (lb.end ? `  ${lb.end}` : ''), { font: 'bold', size: big });
    const small = Math.max(4.5, Math.min(L.h * 0.095, 8));
    y -= small + 3;
    for (const ln of [lb.sub, ...lb.lines].filter(Boolean)) {
      if (y < yTop - L.h + pad) break;
      // shrink a long line (down to 4.5 pt) before clipping it
      const sz = Math.max(4.5, Math.min(small, tw / (ln.length * 0.6)));
      doc.text(x0 + pad, y, fit(ln, Math.floor(tw / (sz * 0.6))), { font: 'mono', size: sz });
      y -= small + 1.2;
    }
  });
  if (!labels.length) {
    doc.page(L.page);
    doc.text(20, L.page[1] - 30, 'No labels for this selection.', { size: 10 });
  }
  return doc.bytes();
}

/** Printable HTML version (QR as SVG) for browsers and label software that take HTML. */
export function labelsHtml(f, labels) {
  const cells = labels.map((lb) => `<div class="lb"><div class="t"><b>${x(lb.title)}${lb.end ? ` <small>${lb.end}</small>` : ''}</b>${lb.sub ? `<div>${x(lb.sub)}</div>` : ''}${lb.lines.map((l) => `<div class="m">${x(l)}</div>`).join('')}</div>${lb.qr ? `<div class="q">${qrSvg(lb.qr, { px: 2, margin: 2 })}</div>` : ''}</div>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>${x(f.show?.name ?? '')} labels</title><style>body{font:10px Arial,sans-serif;margin:8mm}.g{display:grid;grid-template-columns:repeat(3,66.7mm);gap:0 3.2mm}.lb{display:flex;justify-content:space-between;height:25.4mm;border:1px dashed #bbb;padding:1.5mm;box-sizing:border-box;overflow:hidden}.t b{font-size:14px}.m{font:8px monospace;white-space:nowrap}.q svg{height:21mm;width:21mm}</style></head><body><div class="g">${cells}</div></body></html>`;
}

export function labelsCsv(labels) {
  return [['Kind', 'Code', 'End', 'Title', 'Sub', 'Line 1', 'Line 2', 'Line 3', 'Line 4', 'QR'], ...labels.map((l) => [l.kind, l.code, l.end ?? '', l.title, l.sub ?? '', ...[0, 1, 2, 3].map((i) => l.lines[i] ?? ''), l.qr ?? ''])];
}

/** What a scanned code refers to in this show. */
export function resolveCode(f, code) {
  const c = String(code ?? '').trim();
  const lc = c.toLowerCase();
  const out = [];
  for (const cb of vals(f.cables)) if (String(cb.cable_tag).toLowerCase() === lc) out.push({ kind: 'cable', id: cb.id, code: cb.cable_tag });
  for (const L of vals(f.looms)) {
    if (String(L.code).toLowerCase() === lc) out.push({ kind: 'loom', id: L.id, code: L.code });
    for (const m of vals(L.members)) if (String(m.code ?? '').toLowerCase() === lc && m.ref?.kind === 'cable') out.push({ kind: 'cable', id: m.ref.id, code: m.code, loom: L.code });
  }
  for (const k of f.truck?.cases ?? []) if (String(k.code ?? '').toLowerCase() === lc) out.push({ kind: 'case', id: k.id, code: k.code });
  for (const r of vals(f.racks)) if (rackCode(r).toLowerCase() === lc) out.push({ kind: 'rack', id: r.id, code: rackCode(r) });
  for (const p of vals(f.patchPanels)) if (String(p.code ?? '').toLowerCase() === lc) out.push({ kind: 'panel', id: p.id, code: p.code });
  return out;
}
