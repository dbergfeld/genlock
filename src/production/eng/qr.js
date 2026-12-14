// QR codes for labels (spec 13), using qrcode-generator (MIT). Output as SVG or as PDF drawing
// operators, so labels print sharp at any size. ASCII payloads only (links and codes).
import qrcode from 'qrcode-generator';

/** Module matrix for text. ecc: L M Q H. */
export function qrMatrix(text, ecc = 'M') {
  const s = String(text ?? '').replace(/[^\x20-\x7e]/g, '?');
  const q = qrcode(0, ecc);
  q.addData(s, 'Byte');
  q.make();
  const n = q.getModuleCount();
  return { size: n, dark: (r, c) => q.isDark(r, c), text: s };
}

/** SVG string, `px` per module, quiet zone of `margin` modules (4 is the standard). */
export function qrSvg(text, { px = 3, margin = 4, ecc = 'M' } = {}) {
  const m = qrMatrix(text, ecc);
  const W = (m.size + 2 * margin) * px;
  let d = '';
  for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.dark(r, c)) d += `M${(c + margin) * px} ${(r + margin) * px}h${px}v${px}h-${px}z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${W}" width="${W}" height="${W}" shape-rendering="crispEdges"><rect width="${W}" height="${W}" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
}

/** PDF operators drawing the code with its top-left at (x, yTop) in points, `size` points wide (quiet zone included). */
export function qrPdfOps(text, x, yTop, size, { margin = 2, ecc = 'M' } = {}) {
  const m = qrMatrix(text, ecc);
  const u = size / (m.size + 2 * margin);
  const f = (v) => Math.round(v * 1000) / 1000;
  let ops = '0 g\n';
  for (let r = 0; r < m.size; r++) {
    // merge horizontal runs to keep the file small
    let c = 0;
    while (c < m.size) {
      if (!m.dark(r, c)) { c++; continue; }
      let e = c;
      while (e < m.size && m.dark(r, e)) e++;
      ops += `${f(x + (c + margin) * u)} ${f(yTop - (r + margin + 1) * u)} ${f((e - c) * u)} ${f(u)} re\n`;
      c = e;
    }
  }
  return ops + 'f\n';
}
