// Show-wide export center (spec 17). Every file is generated from the live records at the
// moment of export and stamped with the revision it belongs to: "Rev N" when nothing changed
// since revision N was issued, "Rev N + unissued changes (DRAFT)" otherwise, "DRAFT" before any
// issue. Issued revisions are frozen; their cable schedule can be exported as issued.
import { vals, rackCode, portLocation, cableKind } from './model.js';
import { cableRows, inventoryRows, networkRows, labelRows, rackSvg, panelSvg, panelRows, htmlDoc } from './docs.js';
import { latest, compare } from './revisions.js';
import { validate, SEVERITIES, SEV_NAME } from './validate.js';
import { loomList, cableMembers, caseLabel } from './looms.js';
import { inventory } from './cases.js';
import { lengthPlan, SOURCE_NAME } from './venueroute.js';
import { tablesPdf } from './pdf.js';
import { csv, zip, xlsx, xmlEsc as x } from './files.js';
import { lengthFt } from './wiring.js';
import { buildLabels, labelsPdf, labelsCsv } from './labels.js';

/** Which revision an export belongs to. */
export function revStamp(f, at = new Date()) {
  const r = latest(f);
  const date = at.toISOString().slice(0, 10);
  if (!r) return { tag: `DRAFT-${date}`, revision: 'Not issued (working copy)', draft: true, date, no: null };
  const changes = compare(f, r.no)?.total ?? 0;
  return changes
    ? { tag: `Rev${r.no}+changes-${date}`, revision: `Rev ${r.no} + ${changes} unissued change(s)`, draft: true, date, no: r.no, changes }
    : { tag: `Rev${r.no}`, revision: `Rev ${r.no}${r.label && r.label !== `Rev ${r.no}` ? ` (${r.label})` : ''}`, draft: false, date: new Date(r.issuedAt).toISOString().slice(0, 10), no: r.no };
}

export const fileBase = (f, st) => `${String(f.show?.name ?? 'show').replace(/[^\w-]+/g, '_').replace(/^_+|_+$/g, '')}_${st.tag}`;

const sortTag = (a, b) => String(a.cable_tag).localeCompare(String(b.cable_tag), undefined, { numeric: true });

export function loomRows(f) {
  const rows = [['Loom', 'Name', 'Leg', 'Cable', 'From', 'To', 'Length ft', 'Cable type', 'Case']];
  for (const L of loomList(f)) {
    const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] })).sort((a, b) => String(a.m.code ?? a.c?.cable_tag ?? '').localeCompare(String(b.m.code ?? b.c?.cable_tag ?? ''), undefined, { numeric: true }));
    if (!ms.length) rows.push([L.code, L.name ?? '', '', '', '', '', '', '', L.caseId ? caseLabel(f, L.caseId) : '']);
    for (const { m, c } of ms) rows.push([L.code, L.name ?? '', m.code ?? '', c?.cable_tag ?? `${m.snap?.tag ?? '?'} (missing)`, c ? portLocation(f, c.source_port_id) : m.snap?.fromTxt ?? '', c ? portLocation(f, c.destination_port_id) : m.snap?.toTxt ?? '', c ? lengthFt(c) ?? '' : '', c?.cable_type_model ?? '', L.caseId ? caseLabel(f, L.caseId) : '']);
  }
  return rows;
}

export function packRows(f) {
  const inv = inventory(f);
  const rows = [['Case', 'Size in (W×D×H)', 'Truck', 'Stack', 'Level', 'Looms', 'Cables']];
  for (const k of inv.cases) rows.push([k.label, k.size.filter(Boolean).join(' × '), k.place?.truckName ?? 'not on a truck', k.place?.stack ?? '', k.place?.level ?? '', k.looms.map((l) => l.code).join(' '), k.cables.map((c) => c.tag).join(' ')]);
  if (inv.loose.length) rows.push(['(no case)', '', '', '', '', '', inv.loose.map((c) => c.tag).join(' ')]);
  return rows;
}

export function lengthRows(f) {
  return [['Cable', 'From', 'To', 'Route source', 'Route ft', 'Need ft', 'Suggested stock ft', 'Current ft', 'Status'], ...lengthPlan(f).map((r) => [r.tag, r.from, r.to, SOURCE_NAME[r.m.source] ?? 'end not placed', r.m.routeFt ?? '', r.req?.need ?? '', r.stock?.ft ?? '', r.current ?? '', r.status])];
}

export function findingRows(f) {
  return [['Severity', 'Finding', 'Detail', 'Fix'], ...validate(f).map((v) => [SEV_NAME[v.severity], v.title, v.detail, v.fix])];
}

export function summaryRows(f) {
  const cables = vals(f.cables);
  const ext = cables.filter((c) => cableKind(f, c).kind === 'external');
  const v = validate(f);
  return [['Item', 'Count'], ['Racks', vals(f.racks).length], ['Equipment', vals(f.devices).length], ['Patch panels', vals(f.patchPanels).filter((p) => p.deviceId).length], ['Internal cables', cables.length - ext.length], ['External cables', ext.length], ['Looms', vals(f.looms).length], ['Cases', (f.truck?.cases ?? []).length], ['Engineering revisions issued', (f.engineering?.revisions ?? []).length], ...SEVERITIES.map((s) => [`Findings: ${SEV_NAME[s]}`, v.filter((x) => x.severity === s).length])];
}

export function revisionRows(f) {
  return [['Rev', 'Label', 'Kind', 'Issued', 'By', 'Note'], ...(f.engineering?.revisions ?? []).map((r) => [r.no, r.label, r.kind, new Date(r.issuedAt).toISOString().replace('T', ' ').slice(0, 16), r.issuedBy ?? '', r.note ?? ''])];
}

/** All sections of the show package, as tables. */
export function showSections(f) {
  const cables = vals(f.cables).sort(sortTag);
  const ext = cables.filter((c) => cableKind(f, c).kind === 'external');
  const int = cables.filter((c) => cableKind(f, c).kind === 'internal');
  const devs = vals(f.devices);
  const s = [
    { heading: 'Summary', rows: summaryRows(f) },
    { heading: 'Validation findings', rows: findingRows(f) },
    { heading: 'External cable schedule', rows: cableRows(f, ext) },
    { heading: 'Internal cable schedule (all racks)', rows: cableRows(f, int) },
    { heading: 'Loom schedule', rows: loomRows(f) },
    { heading: 'Cable lengths from venue routes', rows: lengthRows(f), note: 'Need = route + slack + 5 ft service loop at each end. Proposals only until applied in Routing, looms & cases.' },
    { heading: 'Cases and truck', rows: packRows(f) },
    ...vals(f.patchPanels).filter((p) => p.deviceId).map((p) => ({ heading: `Patch panel ${p.code} termination schedule`, rows: panelRows(f, p) })),
    { heading: 'Equipment inventory', rows: inventoryRows(f, devs) },
    { heading: 'Network assignments', rows: networkRows(f, devs) },
    { heading: 'Revision history', rows: revisionRows(f) },
  ];
  return s;
}

export function showPdf(f, at = new Date()) {
  const st = revStamp(f, at);
  return tablesPdf({ show: f.show?.name ?? 'Show', title: 'Show engineering package', revision: st.revision, date: st.date, draft: st.draft }, showSections(f));
}

export function showHtml(f) {
  const pages = showSections(f).map((s) => ({ heading: s.heading, html: tableHtml(s.rows, s.note) }));
  const racks = vals(f.racks).sort((a, b) => rackCode(a).localeCompare(rackCode(b), undefined, { numeric: true }));
  pages.splice(2, 0, ...racks.map((r) => ({ heading: `Rack ${rackCode(r)} elevations`, html: rackSvg(f, r, 'front') + rackSvg(f, r, 'rear') })));
  return htmlDoc(f, 'Show engineering package', pages);
}
const tableHtml = (rows, note) => `${note ? `<p>${x(note)}</p>` : ''}<table><thead><tr>${rows[0].map((h) => `<th>${x(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((v) => `<td>${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

export function showWorkbook(f) {
  const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === 'external');
  const int = vals(f.cables).filter((c) => cableKind(f, c).kind === 'internal');
  return xlsx([
    { name: 'Summary', rows: summaryRows(f) },
    { name: 'External', rows: cableRows(f, ext) },
    { name: 'Internal', rows: cableRows(f, int) },
    { name: 'Looms', rows: loomRows(f) },
    { name: 'Lengths', rows: lengthRows(f) },
    { name: 'Cases', rows: packRows(f) },
    { name: 'Inventory', rows: inventoryRows(f, vals(f.devices)) },
    { name: 'Network', rows: networkRows(f, vals(f.devices)) },
    { name: 'Labels', rows: labelRows(f, vals(f.cables).sort(sortTag)) },
    { name: 'Findings', rows: findingRows(f) },
    { name: 'Revisions', rows: revisionRows(f) },
  ]);
}

/** Engineering data as JSON: the records themselves, nothing derived. */
export function showJson(f, at = new Date()) {
  const st = revStamp(f, at);
  const used = new Set(vals(f.devices).map((d) => d.profileId));
  return JSON.stringify({
    format: 'genlock-engineering', formatVersion: 1, exportedAt: at.toISOString(), revision: st.revision,
    show: { id: f.show?.id, name: f.show?.name },
    gearProfiles: Object.fromEntries(Object.entries(f.gearProfiles ?? {}).filter(([id]) => used.has(id))),
    devices: f.devices, ports: f.ports, cables: f.cables, racks: f.racks, patchPanels: f.patchPanels, routes: f.routes, looms: f.looms,
    truck: { cases: f.truck?.cases ?? [], layout: f.truck?.layout ?? [], fleet: f.truck?.fleet ?? [] },
    engineering: { ...(f.engineering ?? {}), log: undefined },
  }, null, 2);
}

/** Cable schedule exactly as issued in a revision (from its frozen snapshot, not today's records). */
export function issuedScheduleRows(f, no) {
  const rev = (f.engineering?.revisions ?? []).find((r) => r.no === no);
  if (!rev) return null;
  const S = rev.snapshot;
  const pn = (pid) => {
    const p = S.ports?.[pid];
    if (!p) return '(port not in revision)';
    const d = S.devices?.[p.deviceId];
    const r = d?.rack ? S.racks?.[d.rack.split('|')[0]] : null;
    return [r?.code, d?.label ?? '?', p.label].filter(Boolean).join(' / ');
  };
  const loomCode = (id) => (id ? Object.entries(S.looms ?? {}).find(([lid]) => lid === id)?.[1]?.code ?? '' : '');
  const rows = Object.values(S.cables ?? {}).sort((a, b) => String(a.tag).localeCompare(String(b.tag), undefined, { numeric: true })).map((c) => [c.tag, pn(c.src), pn(c.dst), c.sig, c.type, c.spec, c.ft ?? '', loomCode(c.loom), c.kase ? (f.truck?.cases ?? []).find((k) => k.id === c.kase)?.code ?? c.kase.slice(0, 8) : '']);
  return { rev, rows: [['Cable ID', 'From', 'To', 'Signal name', 'Signal type', 'Cable type', 'Length ft', 'Loom', 'Case'], ...rows] };
}

export function issuedSchedulePdf(f, no) {
  const r = issuedScheduleRows(f, no);
  if (!r) return null;
  return tablesPdf({ show: f.show?.name ?? 'Show', title: `Cable schedule as issued in Rev ${r.rev.no}`, revision: `Rev ${r.rev.no}${r.rev.label && r.rev.label !== `Rev ${r.rev.no}` ? ` (${r.rev.label})` : ''} · frozen`, date: new Date(r.rev.issuedAt).toISOString().slice(0, 10), draft: false }, [{ heading: `Cable schedule (${r.rows.length - 1} cables)`, rows: r.rows, note: `Generated from the frozen snapshot of Rev ${r.rev.no}, issued ${new Date(r.rev.issuedAt).toISOString().slice(0, 16).replace('T', ' ')}${r.rev.issuedBy ? ` by ${r.rev.issuedBy}` : ''}. Later edits are not included.` }]);
}

/** Everything in one ZIP. labelOpts as for buildLabels. */
export function showZip(f, { base = '', at = new Date() } = {}) {
  const st = revStamp(f, at);
  const b = fileBase(f, st);
  const ext = vals(f.cables).filter((c) => cableKind(f, c).kind === 'external');
  const labels = buildLabels(f, { kinds: ['cable', 'loom', 'leg', 'case', 'rack'], qr: base ? 'link' : 'code', base });
  const files = [
    { name: `${b}_package.pdf`, data: showPdf(f, at) },
    { name: `${b}_package.html`, data: showHtml(f) },
    { name: `${b}.xlsx`, data: showWorkbook(f) },
    { name: `${b}_external.csv`, data: csv(cableRows(f, ext)) },
    { name: `${b}_looms.csv`, data: csv(loomRows(f)) },
    { name: `${b}_pack-list.csv`, data: csv(packRows(f)) },
    { name: `${b}_lengths.csv`, data: csv(lengthRows(f)) },
    { name: `${b}_labels.pdf`, data: labelsPdf(f, labels, 'sheet30') },
    { name: `${b}_labels.csv`, data: csv(labelsCsv(labels)) },
    { name: `${b}_data.json`, data: showJson(f, at) },
    ...vals(f.racks).flatMap((r) => [{ name: `racks/${rackCode(r)}_front.svg`, data: rackSvg(f, r, 'front') }, { name: `racks/${rackCode(r)}_rear.svg`, data: rackSvg(f, r, 'rear') }]),
    ...vals(f.patchPanels).filter((p) => p.deviceId).map((p) => ({ name: `panels/${p.code}_front.svg`, data: panelSvg(f, p, 'front') })),
  ];
  return { name: `${b}.zip`, data: zip(files, at), files: files.map((z) => z.name) };
}
