// Export center (spec 17), labels with QR (spec 13) and the scan page a label's QR opens.
// Every file is generated from the live records when the button is pressed and is named and
// stamped with the revision it belongs to.
import { h, F, A, useState, useMemo, useEffect, useFile, getFile, download, toast, Link } from '../runtime.js';
import { Btn, Select, Pill, Empty } from '../widgets.js';
import { G, q, useQuery, loadJson, saveJson } from './common.js';

const MIME = { pdf: 'application/pdf', html: 'text/html', csv: 'text/csv', json: 'application/json', zip: 'application/zip', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' };
function save(name, data) {
  const ext = name.split('.').pop();
  try {
    download(name, data instanceof Uint8Array ? new Blob([data], { type: MIME[ext] }) : data, MIME[ext] ?? 'text/plain');
  } catch (e) {
    toast(`Could not save ${name}: ${e.message}`, true);
  }
}
const appBase = () => location.href.split('#')[0];

export function ExportsView() {
  const f = useFile();
  const st = useMemo(() => G.exports.revStamp(f), [f]);
  const revs = f.engineering?.revisions ?? [];
  const [revNo, setRevNo] = useState(revs.at(-1)?.no ?? null);
  const run = (fn) => () => {
    try {
      const x = getFile();
      const s = G.exports.revStamp(x);
      fn(x, G.exports.fileBase(x, s));
    } catch (e) {
      toast(e.message || String(e), true);
    }
  };
  const ext = (x) => Object.values(x.cables).filter((c) => G.model.cableKind(x, c).kind === 'external');
  const row = (name, note, buttons) => h('tr', null, h('td', null, h('strong', null, name), note ? h('div', { className: 'glp-faint' }, note) : null), h('td', { className: 'gle-actions' }, buttons.map(([label, fn]) => h(Btn, { key: label, small: true, onClick: run(fn) }, label))));
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Engineering'), h('h2', null, 'Exports & labels')), h('span', { className: 'glp-sp' }), h(Link, { to: q('revisions'), className: 'glp-btn', 'data-small': true }, 'Revisions')),
    h('div', { className: 'gle-card', 'data-draft': st.draft || undefined },
      h('div', { className: 'glp-row' }, 'Files are stamped ', h(Pill, { tone: st.draft ? 'warn' : 'ok' }, st.revision), h('span', { className: 'glp-dim' }, ` and named …_${st.tag}`)),
      st.draft ? h('p', { className: 'glp-faint' }, st.no ? 'There are changes since the last issued revision, so every page says DRAFT. Issue a revision first if these files are going out.' : 'No engineering revision has been issued, so every page says DRAFT.', ' ', h(Link, { to: q('revisions'), className: 'glp-link' }, 'Issue a revision')) : null),
    h('h3', null, 'Whole show'),
    h('table', { className: 'glp-table gle-exports' }, h('tbody', null,
      row('Show engineering package', 'Summary, findings, every cable schedule, looms, lengths, cases and truck, patch panels, inventory, network, revisions. PDF with page numbers; HTML adds rack elevations and prints from the browser.', [['PDF', (x, b) => save(`${b}_package.pdf`, G.exports.showPdf(x))], ['HTML (print)', (x, b) => save(`${b}_package.html`, G.exports.showHtml(x))]]),
      row('Workbook', 'One sheet each: summary, external, internal, looms, lengths, cases, inventory, network, labels, findings, revisions.', [['XLSX', (x, b) => save(`${b}.xlsx`, G.exports.showWorkbook(x))]]),
      row('Schedules', 'Plain CSV for other tools.', [['External CSV', (x, b) => save(`${b}_external.csv`, G.files.csv(G.docs.cableRows(x, ext(x))))], ['Looms CSV', (x, b) => save(`${b}_looms.csv`, G.files.csv(G.exports.loomRows(x)))], ['Pack list CSV', (x, b) => save(`${b}_pack-list.csv`, G.files.csv(G.exports.packRows(x)))], ['Lengths CSV', (x, b) => save(`${b}_lengths.csv`, G.files.csv(G.exports.lengthRows(x)))]]),
      row('Engineering data', 'The records themselves (equipment, ports, cables, racks, panels, looms, cases, revisions) for backup or another tool.', [['JSON', (x, b) => save(`${b}_data.json`, G.exports.showJson(x))]]),
      row('Everything', 'All of the above plus labels (PDF and CSV) and SVG drawings of every rack and panel, in one ZIP.', [['ZIP', (x) => { const z = G.exports.showZip(x, { base: qrBase() }); save(z.name, z.data); }]]),
    )),
    h('h3', null, 'As issued'),
    revs.length ? h('div', { className: 'glp-row' },
      h(Select, { value: String(revNo ?? ''), 'aria-label': 'Issued revision', onChange: (v) => setRevNo(+v), options: revs.map((r) => [String(r.no), `${r.label} · ${new Date(r.issuedAt).toLocaleString()}`]).reverse() }),
      h(Btn, { small: true, onClick: run((x) => { const p = G.exports.issuedSchedulePdf(x, revNo); if (p) save(`${G.exports.fileBase(x, { tag: `Rev${revNo}-issued` })}_cable-schedule.pdf`, p); }) }, 'Cable schedule PDF'),
      h(Btn, { small: true, onClick: run((x) => { const r = G.exports.issuedScheduleRows(x, revNo); if (r) save(`${G.exports.fileBase(x, { tag: `Rev${revNo}-issued` })}_cable-schedule.csv`, G.files.csv(r.rows)); }) }, 'CSV'),
      h('span', { className: 'glp-faint' }, 'From the frozen snapshot of that revision; later edits are not in it.')) : h('p', { className: 'glp-faint' }, 'Nothing issued yet. Issued revisions are kept frozen, and their cable schedule can be exported here exactly as issued.'),
    h('h3', null, 'Labels'),
    h(Labels),
    h('h3', null, 'Per rack and panel'),
    h('p', { className: 'glp-faint' }, 'Each rack has its own package (elevations, schedules, panels, verification sheet) on its Docs tab; each patch panel has drawings, schedule and an ID strip.'),
    h('div', { className: 'glp-row' }, Object.values(f.racks).map((r) => h(Link, { key: r.id, to: q('rack', { r: r.id, tab: 'docs' }), className: 'glp-btn', 'data-small': true }, `${G.model.rackCode(r)} docs`))));
}

const QR_KEY = 'genlock.eng.qrBase';
const qrBase = () => loadJson(QR_KEY, null) ?? appBase();

function Labels() {
  const f = useFile();
  const [kinds, setKinds] = useState(['cable']);
  const [layout, setLayout] = useState('sheet30');
  const [qr, setQr] = useState('link');
  const [base, setBase] = useState(qrBase());
  const [filter, setFilter] = useState('');
  const flt = filter.trim() ? (code) => String(code).toLowerCase().includes(filter.trim().toLowerCase()) : null;
  const labels = useMemo(() => G.labels.buildLabels(f, { kinds, qr, base, filter: flt }), [f, kinds, qr, base, filter]);
  const tog = (k) => setKinds((ks) => (ks.includes(k) ? ks.filter((x) => x !== k) : [...ks, k]));
  const st = G.exports.revStamp(f);
  const b = G.exports.fileBase(f, st);
  return h('div', { className: 'gle-labels' },
    h('div', { className: 'glp-row gle-tools' }, Object.entries(G.labels.KINDS).map(([k, n]) => h('label', { key: k, className: 'glp-row' }, h('input', { type: 'checkbox', checked: kinds.includes(k), onChange: () => tog(k) }), n))),
    h('div', { className: 'gle-form' },
      h('label', null, 'Layout', h(Select, { value: layout, onChange: setLayout, options: Object.entries(G.labels.LAYOUTS).map(([k, v]) => [k, v.name]) })),
      h('label', null, 'QR code', h(Select, { value: qr, onChange: setQr, options: [['link', 'Link that opens the record in GENLOCK'], ['code', 'Code only (GENLOCK C-101)'], ['none', 'No QR']] })),
      qr === 'link' && h('label', null, 'Link address', h('input', { value: base, onChange: (e) => setBase(e.target.value), onBlur: () => saveJson(QR_KEY, base) })),
      h('label', null, 'Only codes containing', h('input', { value: filter, placeholder: 'e.g. C-1 or R01', onChange: (e) => setFilter(e.target.value) }))),
    qr === 'link' && /claude\.ai|claudeusercontent|localhost|127\.0\.0\.1/.test(base) ? h('p', { className: 'gle-warn' }, 'This link address only works on this computer or inside claude.ai. For labels crew will scan, use the address where GENLOCK is published, or pick "Code only".') : null,
    h('div', { className: 'glp-row' },
      h('strong', null, `${labels.length} label(s)`), h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, primary: true, disabled: !labels.length, onClick: () => save(`${b}_labels_${layout}.pdf`, G.labels.labelsPdf(getFile(), labels, layout)) }, 'PDF'),
      h(Btn, { small: true, disabled: !labels.length, onClick: () => save(`${b}_labels.html`, G.labels.labelsHtml(getFile(), labels)) }, 'HTML (print)'),
      h(Btn, { small: true, disabled: !labels.length, onClick: () => save(`${b}_labels.csv`, G.files.csv(G.labels.labelsCsv(labels))) }, 'CSV for label printers')),
    labels.length ? h('div', { className: 'gle-lprev' }, labels.slice(0, 6).map((l, i) => h('div', { key: i, className: 'gle-lbl' },
      h('div', null, h('b', null, l.title, l.end ? h('small', null, ` ${l.end}`) : null), l.sub ? h('div', null, l.sub) : null, l.lines.map((t, j) => h('div', { key: j, className: 'gle-lm' }, t))),
      l.qr ? h('div', { className: 'gle-lqr', title: l.qr, dangerouslySetInnerHTML: { __html: G.qr.qrSvg(l.qr, { px: 2, margin: 2 }) } }) : null))) : h(Empty, { title: 'No labels for this selection' }, 'Tick a kind of label or clear the filter.'));
}

export function ScanView() {
  const f = useFile();
  const Q = useQuery();
  const sid = Q.get('s');
  const code = Q.get('c') ?? '';
  const [other, setOther] = useState(null);
  const same = !sid || sid === f.show?.id;
  useEffect(() => {
    if (same) return;
    A().listShows?.().then((ls) => setOther(ls.find((s) => s.id === sid) ?? { missing: true })).catch(() => setOther({ missing: true }));
  }, [sid, same]);
  if (!same) return F(h('div', { className: 'glp-head' }, h('h2', null, `Label ${code}`)),
    h('p', { className: 'gle-warn' }, other?.missing ? `This label belongs to a show that is not in this browser's library. Open that show here first, then scan again.` : `This label belongs to "${other?.name ?? '…'}", not the open show (${f.show?.name}). Open that show from the show menu, then scan again.`));
  const hits = G.labels.resolveCode(f, code);
  const finder = h('form', { className: 'glp-row', onSubmit: (e) => { e.preventDefault(); const v = new FormData(e.currentTarget).get('code'); if (v) location.hash = q('scan', { c: String(v).trim() }); } },
    h('input', { name: 'code', placeholder: 'Type a code: C-101, L-001-02, CASE-001, R01', defaultValue: code, key: code, 'aria-label': 'Label code' }), h(Btn, { small: true, type: 'submit' }, 'Find'));
  const go = (hit) => {
    if (hit.kind === 'cable') return [['Trace', q('trace', { c: hit.id })], ['Edit', (() => { const c = f.cables[hit.id]; const k = G.model.cableKind(f, c); return k.kind === 'internal' ? q('rack', { r: k.rackId, tab: 'wiring', c: c.id }) : q('cabling', { c: c.id }); })()]];
    if (hit.kind === 'loom') return [['Loom', q('looms', { tab: 'looms', loom: hit.id })]];
    if (hit.kind === 'case') return [['Cases & truck', q('looms', { tab: 'cases' })]];
    if (hit.kind === 'rack') return [['Rack', q('rack', { r: hit.id })]];
    if (hit.kind === 'panel') return [['Patch panel', q('patch', { p: hit.id })]];
    return [];
  };
  const describe = (hit) => {
    if (hit.kind === 'cable') { const c = f.cables[hit.id]; const d = G.wiring.describe(f, c); return [`${G.model.portLocation(f, c.source_port_id)} → ${G.model.portLocation(f, c.destination_port_id)}`, [d.signalName, d.spec, G.wiring.lengthFt(c) != null ? `${G.wiring.lengthFt(c)} ft` : 'no length', c.loom ? `loom ${c.loom}` : '', `status ${d.state}`].filter(Boolean).join(' · ')]; }
    if (hit.kind === 'loom') { const L = f.looms[hit.id]; return [`${L.name ?? ''}`, `${G.looms.cableMembers(L).length} legs · ${L.caseId ? G.looms.caseLabel(f, L.caseId) : 'no case'}`]; }
    if (hit.kind === 'case') { const pl = G.cases.placementOf(f, hit.id); return [G.looms.caseLabel(f, hit.id), pl ? `${pl.truckName} · stack ${pl.stack} · level ${pl.level}` : 'not on a truck']; }
    if (hit.kind === 'rack') { const r = f.racks[hit.id]; return [r.name, `${r.ru} RU · ${r.zone ?? ''}`]; }
    if (hit.kind === 'panel') { const p = f.patchPanels[hit.id]; return [p.name ?? '', `${(p.connectors ?? []).length} positions`]; }
    return [];
  };
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Label'), h('h2', null, code || 'Find a label'))),
    finder,
    !code ? h('p', { className: 'glp-faint' }, 'Scanning a label\'s QR code opens this page with the code filled in.') : hits.length ? hits.map((hit, i) => h('div', { key: i, className: 'gle-card' },
      h('div', { className: 'glp-row' }, h(Pill, { tone: 'info' }, hit.kind), h('strong', null, hit.code), hit.loom ? h('span', { className: 'glp-dim' }, ` in loom ${hit.loom}`) : null),
      describe(hit).filter(Boolean).map((t, j) => h('div', { key: j, className: j ? 'glp-dim' : null }, t)),
      h('div', { className: 'glp-row' }, go(hit).map(([n, to]) => h(Link, { key: n, to, className: 'glp-btn', 'data-small': true, 'data-primary': true }, n)))))
      : h(Empty, { title: `${code} is not in ${f.show?.name}` }, 'It may have been renumbered or removed since the label was printed. Check the revision history.'));
}
