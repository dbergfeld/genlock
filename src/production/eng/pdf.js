// A small PDF writer with no dependencies (spec 17: real PDF, not only browser print).
// Standard fonts only (Courier for tables, so column widths are exact; Helvetica for headings),
// WinAnsi text, vector rectangles and lines. Returns a Uint8Array.

export const PAGE = { letterPortrait: [612, 792], letterLandscape: [792, 612] };

const WIN = { '•': 0x95, '–': 0x96, '—': 0x97, '‘': 0x91, '’': 0x92, '“': 0x93, '”': 0x94, '…': 0x85, '€': 0x80 };
const SUB = { '→': '->', '←': '<-', '▸': '>', '◂': '<', '′': "'", '″': '"', '≥': '>=', '≤': '<=', '✓': 'v', ' ': ' ' };

/** Text to WinAnsi bytes inside a PDF string literal. */
export function pdfText(s) {
  let out = '';
  for (const ch of String(s ?? '')) {
    if (SUB[ch]) { out += SUB[ch]; continue; }
    const code = WIN[ch] ?? ch.codePointAt(0);
    if (code > 255) { out += '?'; continue; }
    const c = String.fromCharCode(code);
    out += c === '(' || c === ')' || c === '\\' ? '\\' + c : code < 32 ? ' ' : c;
  }
  return out;
}

const FONTS = { mono: '/F1', bold: '/F2', sans: '/F3', monoBold: '/F4' };
const r3 = (v) => Math.round(v * 1000) / 1000;

export class PdfDoc {
  constructor({ size = PAGE.letterLandscape, title = '' } = {}) {
    this.size = size;
    this.title = title;
    this.pages = [];
  }
  page(size = this.size) {
    const p = { size, ops: [] };
    this.pages.push(p);
    this.cur = p;
    return p;
  }
  text(x, y, s, { font = 'sans', size = 9, gray = 0 } = {}) {
    this.cur.ops.push(`BT ${FONTS[font]} ${size} Tf ${gray} g ${r3(x)} ${r3(y)} Td (${pdfText(s)}) Tj ET`);
  }
  rect(x, y, w, h, { fill = null, stroke = 0, lw = 0.5 } = {}) {
    const ops = [`${lw} w`];
    if (fill != null) ops.push(`${fill} g`);
    if (stroke != null) ops.push(`${stroke} G`);
    ops.push(`${r3(x)} ${r3(y)} ${r3(w)} ${r3(h)} re ${fill != null && stroke != null ? 'B' : fill != null ? 'f' : 'S'}`);
    this.cur.ops.push(ops.join(' '));
  }
  line(x1, y1, x2, y2, { lw = 0.5, gray = 0, dash = null } = {}) {
    this.cur.ops.push(`${lw} w ${gray} G ${dash ? `[${dash}] 0 d` : '[] 0 d'} ${r3(x1)} ${r3(y1)} m ${r3(x2)} ${r3(y2)} l S [] 0 d`);
  }
  raw(ops) {
    this.cur.ops.push(ops);
  }
  bytes() {
    const objs = [];
    const add = (s) => (objs.push(s), objs.length);
    const catalog = add(null);
    const pagesId = add(null);
    const fonts = [['Courier'], ['Helvetica-Bold'], ['Helvetica'], ['Courier-Bold']].map(([n]) => add(`<< /Type /Font /Subtype /Type1 /BaseFont /${n} /Encoding /WinAnsiEncoding >>`));
    const res = `<< /Font << /F1 ${fonts[0]} 0 R /F2 ${fonts[1]} 0 R /F3 ${fonts[2]} 0 R /F4 ${fonts[3]} 0 R >> >>`;
    const kids = [];
    for (const p of this.pages) {
      const body = p.ops.join('\n');
      const content = add(`<< /Length ${latin1Len(body)} >>\nstream\n${body}\nendstream`);
      kids.push(add(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${p.size[0]} ${p.size[1]}] /Resources ${res} /Contents ${content} 0 R >>`));
    }
    objs[catalog - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${kids.map((k) => `${k} 0 R`).join(' ')}] /Count ${kids.length} >>`;
    const info = add(`<< /Title (${pdfText(this.title)}) /Producer (GENLOCK) >>`);
    let out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n';
    const offs = [];
    objs.forEach((o, i) => {
      offs.push(latin1Len(out));
      out += `${i + 1} 0 obj\n${o}\nendobj\n`;
    });
    const xref = latin1Len(out);
    out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${offs.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('')}`;
    out += `trailer\n<< /Size ${objs.length + 1} /Root ${catalog} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
    const u8 = new Uint8Array(out.length);
    for (let i = 0; i < out.length; i++) u8[i] = out.charCodeAt(i) & 0xff;
    return u8;
  }
}
const latin1Len = (s) => s.length; // every char is one byte (WinAnsi)

const MONO = 0.6; // Courier advance width per point size

/** Split text into lines of at most `n` characters, breaking at spaces where it can. */
export function wrap(s, n) {
  const out = [];
  for (const para of String(s ?? '').split('\n')) {
    let rest = para;
    while (rest.length > n) {
      let k = rest.lastIndexOf(' ', n);
      if (k < n * 0.4) k = n;
      out.push(rest.slice(0, k).trimEnd());
      rest = rest.slice(k).trimStart();
    }
    out.push(rest);
  }
  return out;
}

/**
 * Tables document: sections [{ heading, rows (header first), note? }] laid out across pages with a
 * header (show, title, revision) and "Page n of N" footer on every page. Cells wrap; nothing is cut.
 */
export function tablesPdf({ show, title, revision, date, draft }, sections, { size = PAGE.letterLandscape, font = 7 } = {}) {
  const doc = new PdfDoc({ size, title: `${show} - ${title}` });
  const [W, H] = size;
  const M = 30;
  const cw = font * MONO;
  const lh = font + 2.2;
  let y = 0;
  const pages = [];
  const newPage = () => {
    const p = doc.page();
    pages.push(p);
    doc.text(M, H - M, show, { font: 'bold', size: 11 });
    doc.text(M + 0, H - M - 13, title, { font: 'sans', size: 9 });
    const rv = `${revision} · ${date}${draft ? ' · DRAFT' : ''}`;
    doc.text(W - M - rv.length * 9 * 0.5, H - M, rv, { font: 'sans', size: 9, gray: draft ? 0.25 : 0 });
    doc.line(M, H - M - 18, W - M, H - M - 18, { lw: 1 });
    y = H - M - 32;
  };
  newPage();
  for (const s of sections) {
    const rows = s.rows?.length ? s.rows : [['(nothing)']];
    const head = rows[0];
    const body = rows.slice(1);
    const avail = Math.floor((W - 2 * M) / cw);
    // column widths in characters: content-based, header at least, shrink the widest until it fits
    let widths = head.map((h, i) => Math.max(...String(h).split(/\s+/).map((w) => w.length), ...body.map((r) => String(r[i] ?? '').length), 1) + 1);
    widths = widths.map((w) => Math.min(w, 60));
    while (widths.reduce((a, b) => a + b, 0) > avail) {
      const i = widths.indexOf(Math.max(...widths));
      if (widths[i] <= 6) break;
      widths[i]--;
    }
    const drawRow = (r, bold) => {
      const cells = head.map((_, i) => wrap(String(r[i] ?? ''), Math.max(1, widths[i] - 1)));
      const n = Math.max(...cells.map((c) => c.length));
      return { n, draw: () => {
        let x = M;
        if (bold) doc.rect(M, y - (n - 1) * lh - 2.5, W - 2 * M, n * lh + 1, { fill: 0.9, stroke: null });
        cells.forEach((c, i) => {
          c.forEach((ln, k) => doc.text(x + 1, y - k * lh, ln, { font: bold ? 'monoBold' : 'mono', size: font }));
          x += widths[i] * cw;
        });
        y -= n * lh;
        doc.line(M, y + lh - 2.5, W - 2 * M + M, y + lh - 2.5, { lw: 0.2, gray: 0.7 });
      } };
    };
    const need = (n) => y - n * lh < M + 20;
    if (need(4)) newPage();
    doc.text(M, y, s.heading, { font: 'bold', size: 10 });
    y -= 14;
    if (s.note) {
      for (const ln of wrap(s.note, Math.floor((W - 2 * M) / (8 * 0.5)))) { doc.text(M, y, ln, { font: 'sans', size: 8, gray: 0.3 }); y -= 10; }
      y -= 2;
    }
    let hr = drawRow(head, true);
    hr.draw();
    for (const r of body) {
      const row = drawRow(r, false);
      if (need(row.n)) {
        newPage();
        doc.text(M, y, `${s.heading} (continued)`, { font: 'bold', size: 10 });
        y -= 14;
        hr = drawRow(head, true);
        hr.draw();
      }
      row.draw();
    }
    y -= 12;
  }
  const N = pages.length;
  pages.forEach((p, i) => {
    doc.cur = p;
    doc.line(M, M - 4, W - M, M - 4, { lw: 0.5, gray: 0.5 });
    doc.text(M, M - 14, `${show} · ${title} · ${revision}`, { size: 7, gray: 0.3 });
    const pg = `Page ${i + 1} of ${N}`;
    doc.text(W - M - pg.length * 7 * 0.5, M - 14, pg, { size: 7, gray: 0.3 });
  });
  return doc.bytes();
}
