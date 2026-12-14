// Phase 6: labels with QR, PDF writer, export center, revision stamping.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFileSync, mkdtempSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import jsQR from 'jsqr';
import GLProd from '../src/production/index.js';
import { blankShow } from './helpers.js';

const G = GLProd.eng;
const demo = () => { const f = blankShow('DEMO'); const ids = G.demo.buildDemo(f, { full: false }); return { f, ids }; };
const pdftotext = existsSync('/usr/bin/pdftotext') ? (u8) => { const d = mkdtempSync(join(tmpdir(), 'glpdf-')); const p = join(d, 'a.pdf'); writeFileSync(p, u8); return execFileSync('/usr/bin/pdftotext', ['-layout', p, '-'], { encoding: 'latin1' }); } : null;
const pdfPages = (u8) => (Buffer.from(u8).toString('latin1').match(/\/Type \/Page\b/g) ?? []).length;

function decodeQr(text) {
  const m = G.qr.qrMatrix(text);
  const s = 4, q = 4, n = (m.size + 2 * q) * s;
  const px = new Uint8ClampedArray(n * n * 4).fill(255);
  for (let r = 0; r < m.size; r++) for (let c = 0; c < m.size; c++) if (m.dark(r, c))
    for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = (((r + q) * s + y) * n + (c + q) * s + x) * 4; px[i] = px[i + 1] = px[i + 2] = 0; }
  return jsQR(px, n, n)?.data ?? null;
}

test('X01 QR codes decode back to the exact link and code', () => {
  const { f } = demo();
  const link = G.labels.scanLink('https://example.test/genlock/index.html#/production', f, 'C-101');
  assert.equal(link, `https://example.test/genlock/index.html#/production/scan?s=${encodeURIComponent(f.show.id)}&c=C-101`);
  assert.equal(decodeQr(link), link);
  assert.equal(decodeQr('GENLOCK L-001-01'), 'GENLOCK L-001-01');
  assert.match(G.qr.qrSvg('GENLOCK C-101'), /^<svg[^>]+viewBox="0 0 \d+ \d+".*<path d="M/);
});

test('X02 PDF writer: valid cross-reference table, text extractable, header/footer on every page, cells wrap', () => {
  const rows = [['Cable ID', 'From', 'To'], ...Array.from({ length: 120 }, (_, i) => [`C-${100 + i}`, `R01 / PP01 / Front ${i} · a very long location name that has to wrap inside its column without being cut`, 'R02 → Switcher'])];
  const u8 = G.pdf.tablesPdf({ show: 'DEMO show', title: 'Test schedule', revision: 'Rev 1', date: '2026-12-14', draft: false }, [{ heading: 'Schedule', rows }]);
  const s = Buffer.from(u8).toString('latin1');
  assert.ok(s.startsWith('%PDF-1.4'));
  const xref = Number(/startxref\n(\d+)/.exec(s)[1]);
  assert.equal(s.slice(xref, xref + 4), 'xref');
  const offs = s.slice(xref).split('\n').slice(3).filter((l) => / n $/.test(l)).map((l) => Number(l.slice(0, 10)));
  offs.forEach((o, i) => assert.equal(s.slice(o, o + `${i + 1} 0 obj`.length), `${i + 1} 0 obj`, `object ${i + 1} offset`));
  const n = pdfPages(u8);
  assert.ok(n >= 3, `${n} pages`);
  if (pdftotext) {
    const t = pdftotext(u8);
    assert.ok(t.includes('C-219'), 'last row present');
    assert.ok(t.includes(`Page ${n} of ${n}`));
    assert.ok(t.includes('Schedule (continued)'));
    assert.ok(t.includes('R02 -> Switcher'), 'arrow written as ->');
    assert.ok(/without being cut/.test(t.replace(/\s+/g, ' ')), 'wrapped text kept');
  }
});

test('X03 labels: cable ends, loom ends and legs, cases, racks; QR link per code; codes resolve back', () => {
  const { f, ids } = demo();
  const k = G.cases.createCase(f, { name: 'Upstage cable', useCaddy: true });
  const L = G.looms.createLoom(f, { cableIds: [ids.xdRuns[0]], caseId: k.id, name: 'XD 1 data' });
  const labels = G.labels.buildLabels(f, { kinds: ['cable', 'loom', 'leg', 'case', 'rack'], base: 'https://x.test/' });
  const by = (kind) => labels.filter((l) => l.kind === kind);
  assert.equal(by('cable').length, 2 * Object.keys(f.cables).length);
  const a = by('cable').find((l) => l.code === f.cables[ids.x1].cable_tag && l.end === 'A');
  assert.equal(a.sub, 'PLAYBACK MAIN');
  assert.ok(a.lines[0].startsWith('HERE: R01 / PP01'));
  assert.equal(by('loom').length, 2);
  assert.ok(by('loom')[0].lines.some((l) => /4 legs · CASE-001/.test(l)));
  assert.deepEqual([...new Set(by('leg').map((l) => l.code))], ['L-001-01', 'L-001-02', 'L-001-03', 'L-001-04']);
  assert.equal(by('case')[0].code, 'CASE-001');
  assert.ok(by('case')[0].lines.includes('LOOMS L-001'));
  assert.deepEqual(by('rack').map((l) => l.code).sort(), ['R01', 'R02', 'R03']);
  assert.ok(a.qr.endsWith('&c=C-101'));
  assert.equal(G.labels.buildLabels(f, { kinds: ['rack'], qr: 'none' })[0].qr, null);
  assert.equal(G.labels.buildLabels(f, { kinds: ['rack'], qr: 'code' })[0].qr.startsWith('GENLOCK R0'), true);
  for (const [code, kind] of [['C-101', 'cable'], ['c-101', 'cable'], ['L-001', 'loom'], ['L-001-02', 'cable'], ['CASE-001', 'case'], ['R02', 'rack'], ['R01-PP01', 'panel']]) assert.equal(G.labels.resolveCode(f, code)[0]?.kind, kind, code);
  assert.deepEqual(G.labels.resolveCode(f, 'NOPE'), []);
  assert.ok(L.id);
});

test('X04 label sheets: 30 per Letter page, one per page on rolls, readable text, QR drawn', () => {
  const { f } = demo();
  const labels = G.labels.buildLabels(f, { kinds: ['cable'], base: 'https://x.test/' });
  const n = labels.length;
  const sheet = G.labels.labelsPdf(f, labels, 'sheet30');
  assert.equal(pdfPages(sheet), Math.ceil(n / 30));
  assert.equal(pdfPages(G.labels.labelsPdf(f, labels.slice(0, 5), 'roll2x1')), 5);
  assert.ok(Buffer.from(sheet).toString('latin1').includes(' re\n'), 'QR modules drawn');
  if (pdftotext) {
    const t = pdftotext(G.labels.labelsPdf(f, labels.slice(0, 2), 'roll4x2'));
    assert.ok(t.includes('C-101') && t.includes('HERE: R01 / PP01'));
  }
  assert.equal(G.labels.labelsCsv(labels).length, n + 1);
  assert.match(G.labels.labelsHtml(f, labels.slice(0, 1)), /<svg/);
});

test('X05 revision stamp: DRAFT, Rev N, Rev N + changes; issued schedule is frozen', () => {
  const { f, ids } = demo();
  assert.equal(G.exports.revStamp(f).draft, true);
  assert.match(G.exports.revStamp(f).tag, /^DRAFT-\d{4}-\d{2}-\d{2}$/);
  G.revisions.issue(f, { by: 'Test' });
  assert.equal(G.exports.revStamp(f).tag, 'Rev1');
  assert.equal(G.docs.docMeta(f, 'x').draft, false);
  const before = f.cables[ids.x1].length_feet;
  f.cables[ids.x1].length_feet = 999;
  const st = G.exports.revStamp(f);
  assert.equal(st.draft, true);
  assert.match(st.revision, /Rev 1 \+ 1 unissued change/);
  assert.match(G.docs.docMeta(f, 'x').revision, /unissued/);
  const iss = G.exports.issuedScheduleRows(f, 1);
  const row = iss.rows.find((r) => r[0] === f.cables[ids.x1].cable_tag);
  assert.equal(row[6], before, 'issued schedule keeps the issued length');
  assert.ok(/R01 \/ .* \/ Front 01/.test(row[1]), row[1]);
  if (pdftotext) assert.ok(pdftotext(G.exports.issuedSchedulePdf(f, 1)).includes('as issued in Rev 1'));
  assert.equal(G.exports.issuedScheduleRows(f, 7), null);
});

test('X06 export center: package PDF, workbook, JSON and one ZIP with everything, named with the revision', () => {
  const { f } = demo();
  const at = new Date('2026-12-14T10:00:00Z');
  const z = G.exports.showZip(f, { base: 'https://x.test/', at });
  assert.equal(z.name, 'DEMO_DRAFT-2026-12-14.zip');
  for (const n of ['_package.pdf', '_package.html', '.xlsx', '_external.csv', '_looms.csv', '_pack-list.csv', '_lengths.csv', '_labels.pdf', '_labels.csv', '_data.json']) assert.ok(z.files.includes(`DEMO_DRAFT-2026-12-14${n}`), n);
  assert.ok(z.files.includes('racks/R01_front.svg'));
  const b = Buffer.from(z.data);
  assert.equal(b.readUInt32LE(0), 0x04034b50);
  const eocd = b.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  assert.equal(b.readUInt16LE(eocd + 10), z.files.length);
  const j = JSON.parse(G.exports.showJson(f, at));
  assert.equal(j.format, 'genlock-engineering');
  assert.equal(Object.keys(j.cables).length, Object.keys(f.cables).length);
  assert.equal(j.engineering.log, undefined);
  if (pdftotext) {
    const t = pdftotext(G.exports.showPdf(f, at));
    for (const h of ['Summary', 'Validation findings', 'External cable schedule', 'Loom schedule', 'Cases and truck', 'Equipment inventory', 'Revision history', 'Not issued (working copy)']) assert.ok(t.includes(h), h);
  }
});
