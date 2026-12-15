// Documentation generated from the live records. Every table, drawing and label here is
// produced from devices / ports / cables / racks / patchPanels / looms at the moment of
// export, so documents can never disagree with the application.
import { vals, rackCode, portName, portLocation, profileOf, cableKind, ftToM, portsOf, cableIndex } from './model.js';
import { describe, cablesForRack } from './wiring.js';
import { SIGNAL_BY_ID, portSignal } from './ports.js';
import { latest, compare } from './revisions.js';
import { xmlEsc as x } from './files.js';
import { occupancy, span, rackWeight, rackPower } from './racks.js';
import { TAPE_BY_ID } from './cablephys.js';

// ---------------------------------------------------------------- tables (header row first)

export function cableRows(file, cables) {
  const head = ['Cable ID', 'Kind', 'Rack', 'From', 'To', 'Signal name', 'Signal type', 'Connector A', 'Connector B', 'Cable type', 'Length m', 'Length ft', 'Colour', 'Loom', 'Case', 'Status', 'Verification', 'Revision', 'Notes'];
  const rows = cables.map((c) => describe(file, c)).sort((a, b) => a.code.localeCompare(b.code, undefined, { numeric: true })).map((d) => [
    d.code, d.kind, d.rack, portLocation(file, d.fromPort?.id), portLocation(file, d.toPort?.id), d.signalName, SIGNAL_BY_ID[d.signal]?.name ?? d.signal, d.connA, d.connB, d.spec, d.m ?? '', d.ft ?? '', d.color, d.loom, d.caseId ? (file.truck?.cases ?? []).find((k) => k.id === d.caseId)?.label ?? '' : '', d.state, d.verify, d.revision, d.notes,
  ]);
  return [head, ...rows];
}

export function inventoryRows(file, devices) {
  return [['Device', 'Definition', 'Category', 'Rack', 'U', 'Side', 'RU', 'Weight lb', 'Power W', 'Spec status'], ...devices.map((d) => {
    const p = profileOf(file, d);
    const r = d.rack?.rackId ? file.racks[d.rack.rackId] : null;
    return [d.label, p?.name ?? '', p?.cat ?? '', r ? rackCode(r) : '', d.rack?.ru ?? '', d.rack?.side ?? '', p?.ru ?? '', p?.lb ?? '', p?.w ?? '', p ? (p.est ? 'estimated' : 'confirmed') : 'no definition'];
  })];
}

export function networkRows(file, devices) {
  const set = new Set(devices.map((d) => d.id));
  return [['Device', 'Port', 'IP', 'VLAN', 'Hostname', 'Cable'], ...vals(file.ports).filter((p) => set.has(p.deviceId) && (p.net || portSignal(p) === 'NETWORK')).map((p) => [file.devices[p.deviceId].label, p.label, p.net?.ip ?? '', p.net?.vlan ?? '', p.net?.host ?? '', (cableIndex(file).get(p.id) ?? []).map((c) => c.cable_tag).join(' ')])];
}

export function panelRows(file, p) {
  const idx = cableIndex(file);
  return [['Position', 'Label', 'Connector', 'Signal', 'Mapping', 'Rear cable', 'Rear far end', 'Front cable', 'Front far end', 'Department', 'Spare'], ...(p.connectors ?? []).map((c) => {
    const rears = Array.isArray(c.rear) ? c.rear : c.rear ? [c.rear] : [];
    const rc = rears.flatMap((r) => (idx.get(r) ?? []).map((cb) => ({ cb, far: cb.source_port_id === r ? cb.destination_port_id : cb.source_port_id })));
    const fc = (idx.get(c.front) ?? []).map((cb) => ({ cb, far: cb.source_port_id === c.front ? cb.destination_port_id : cb.source_port_id }));
    return [c.key, c.label, c.connector, SIGNAL_BY_ID[c.signal]?.name ?? '', c.mode, rc.map((z) => z.cb.cable_tag).join(' '), rc.map((z) => portLocation(file, z.far)).join('; '), fc.map((z) => z.cb.cable_tag).join(' '), fc.map((z) => portLocation(file, z.far)).join('; '), c.dept ?? '', c.spare ? 'yes' : ''];
  })];
}

// ---------------------------------------------------------------- labels

/** Cable label text for each end, in the format crew read on site. */
export function cableLabel(file, c, end = 'A') {
  const d = describe(file, c);
  const here = end === 'A' ? c.source_port_id : c.destination_port_id;
  const there = end === 'A' ? c.destination_port_id : c.source_port_id;
  const route = c.route_id ? file.engineering?.routes?.[c.route_id]?.name ?? '' : '';
  return {
    id: c.id,
    code: c.cable_tag,
    line1: `${c.cable_tag}${d.signalName ? ' | ' + d.signalName : ''}`,
    here: `HERE: ${portLocation(file, here)}${file.ports?.[here]?.tape && TAPE_BY_ID[file.ports[here].tape] ? ` · ${TAPE_BY_ID[file.ports[here].tape].name.toUpperCase()} TAPE` : ''}`,
    to: `TO:   ${portLocation(file, there)}`,
    spec: [SIGNAL_BY_ID[d.signal]?.name ?? '', d.m != null ? `${d.m} m` : '', route].filter(Boolean).join(' | '),
    end,
  };
}

export function labelRows(file, cables) {
  return [['Cable ID', 'End', 'Line 1', 'Here', 'To', 'Spec'], ...cables.flatMap((c) => ['A', 'B'].map((e) => {
    const l = cableLabel(file, c, e);
    return [l.code, e, l.line1, l.here, l.to, l.spec];
  }))];
}

// ---------------------------------------------------------------- drawings (SVG strings)

export function rackSvg(file, rack, side = 'front') {
  const U = 24;
  const W = 460;
  const H = rack.ru * U;
  const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id && (d.rack.side ?? 'front') === side);
  const occ = occupancy(file, rack.id).filter((o) => o.side === side && o.depth);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W + 70} ${H + 30}" width="${W + 70}" height="${H + 30}" font-family="Inter,Arial,sans-serif">`;
  s += `<text x="34" y="14" font-size="12" font-weight="600">${x(rack.name)} · ${side.toUpperCase()}</text>`;
  s += `<rect x="34" y="20" width="${W}" height="${H}" fill="#fff" stroke="#222"/>`;
  for (let u = 1; u <= rack.ru; u++) {
    const y = 20 + H - u * U;
    s += `<line x1="34" y1="${y}" x2="${34 + W}" y2="${y}" stroke="#ddd"/><text x="28" y="${y + U * 0.66}" font-size="10" text-anchor="end">${u}</text>`;
    const blk = occ.find((o) => o.u === u);
    if (blk) s += `<text x="40" y="${y + U * 0.66}" font-size="9" fill="#888">behind ${x(file.devices[blk.deviceId].label)}</text>`;
  }
  for (const d of devs) {
    const n = span(file, d);
    const y = 20 + H - (d.rack.ru + n - 1) * U;
    const p = profileOf(file, d);
    s += `<rect x="36" y="${y + 1}" width="${W - 4}" height="${n * U - 2}" rx="2" fill="${d.eng?.panelId ? '#eef7f6' : '#f2f4f7'}" stroke="#333"/>`;
    s += `<text x="44" y="${y + 15}" font-size="11" font-weight="600">${x(d.label)}</text><text x="${W + 26}" y="${y + 15}" font-size="9" text-anchor="end" fill="#555">${x(p?.name ?? '')}</text>`;
  }
  return s + '</svg>';
}

export function panelSvg(file, p, side = 'front') {
  const S = 36;
  const cols = p.cols;
  const W = cols * S + 20;
  const rows = Math.ceil((p.connectors ?? []).length / cols);
  const H = rows * (S + 18) + 34;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Inter,Arial,sans-serif"><text x="10" y="14" font-size="12" font-weight="600">${x(p.code)} · ${x(p.name)} · ${side.toUpperCase()}</text><rect x="1" y="20" width="${W - 2}" height="${H - 22}" fill="#fff" stroke="#222"/>`;
  (p.connectors ?? []).forEach((c, i) => {
    const cx = 10 + (i % cols) * S + S / 2;
    const cy = 30 + Math.floor(i / cols) * (S + 18) + S / 2;
    const blank = c.mode === 'blank' || (side === 'rear' && c.mode === 'front-only');
    const col = c.color || SIGNAL_BY_ID[c.signal]?.color || '#999';
    s += blank ? `<rect x="${cx - 10}" y="${cy - 10}" width="20" height="20" fill="#eee" stroke="#999"/>` : `<circle cx="${cx}" cy="${cy}" r="11" fill="#fff" stroke="${col}" stroke-width="3"/>`;
    s += `<text x="${cx}" y="${cy + 4}" font-size="9" text-anchor="middle">${x(c.key)}</text><text x="${cx}" y="${cy + 25}" font-size="8" text-anchor="middle">${x((c.label || '').slice(0, 8))}</text>`;
  });
  return s + '</svg>';
}

// ---------------------------------------------------------------- printable HTML

export function docMeta(file, title) {
  const rev = latest(file);
  const changes = rev ? compare(file, rev.no)?.total ?? 0 : 0;
  return { show: file.show?.name ?? 'Show', title, revision: rev ? `Rev ${rev.no}${rev.label && rev.label !== `Rev ${rev.no}` ? ` (${rev.label})` : ''}${changes ? ` + ${changes} unissued change(s)` : ''}` : 'Not issued (working copy)', issued: rev ? new Date(rev.issuedAt).toLocaleDateString() : new Date().toLocaleDateString(), draft: !rev || changes > 0 };
}

const tableHtml = (rows) => `<table><thead><tr>${rows[0].map((h) => `<th>${x(h)}</th>`).join('')}</tr></thead><tbody>${rows.slice(1).map((r) => `<tr>${r.map((v) => `<td>${x(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

/** pages: [{ heading, html }] -> one printable document with a header and "Page n of N" on every page. */
export function htmlDoc(file, title, pages) {
  const m = docMeta(file, title);
  const N = pages.length;
  return `<!doctype html><html><head><meta charset="utf-8"><title>${x(m.show)} · ${x(title)}</title><style>
@page{size:landscape;margin:12mm}body{font:11px/1.35 Inter,Arial,sans-serif;color:#111;margin:0}
.page{page-break-after:always;padding:6px 2px;min-height:170mm;position:relative}.page:last-child{page-break-after:auto}
header{display:flex;justify-content:space-between;border-bottom:2px solid #111;padding-bottom:4px;margin-bottom:8px}header b{font-size:13px}
footer{position:absolute;bottom:0;left:0;right:0;display:flex;justify-content:space-between;border-top:1px solid #999;padding-top:3px;font-size:9px;color:#444}
table{border-collapse:collapse;width:100%;font-size:9.5px}th,td{border:1px solid #bbb;padding:2px 4px;text-align:left;vertical-align:top}th{background:#eee}
h2{font-size:13px;margin:6px 0}.draft{color:#b00;font-weight:700}svg{max-width:100%;height:auto}</style></head><body>
${pages.map((p, i) => `<section class="page"><header><span><b>${x(m.show)}</b> · ${x(title)}</span><span>${x(m.revision)} · issued ${x(m.issued)}${m.draft ? ' · <span class="draft">DRAFT</span>' : ''}</span></header><h2>${x(p.heading)}</h2>${p.html}<footer><span>${x(m.show)} · ${x(title)} · ${x(m.revision)}</span><span>Page ${i + 1} of ${N}</span></footer></section>`).join('\n')}
</body></html>`;
}

/** Rack documentation package: every page the spec lists, from live records. */
export function rackPackage(file, rack) {
  const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id).sort((a, b) => b.rack.ru - a.rack.ru);
  const cab = cablesForRack(file, rack.id);
  const panels = vals(file.patchPanels).filter((p) => p.rackId === rack.id && p.deviceId);
  const wt = rackWeight(file, rack.id);
  const pw = rackPower(file, rack.id);
  const revs = file.engineering?.revisions ?? [];
  const verifyRows = [['Cable ID', 'From', 'To', 'Result (pass/fail)', 'Tested by', 'Date', 'Notes'], ...[...cab.internal, ...cab.external].map((c) => [c.cable_tag, portName(file, c.source_port_id), portName(file, c.destination_port_id), c.verification?.status === 'verified' ? 'PASS (recorded)' : c.verification?.status === 'failed' ? 'FAIL (recorded)' : '', c.verification?.by ?? '', c.verification?.at ? new Date(c.verification.at).toLocaleDateString() : '', ''])];
  const pages = [
    { heading: 'Overview', html: `<p>${x(rack.name)} · ${rack.ru} RU · ${x(rack.zone ?? '')} · ${x(rack.caseProfile ?? '')}</p><p>${devs.length} devices · ${cab.internal.length} internal cables · ${cab.external.length} external connections · ${wt.lb} lb equipment${wt.unknown ? ` (+${wt.unknown} without weight)` : ''} · ${pw.w} W${pw.unknown ? ` (+${pw.unknown} without power figure)` : ''}</p>` },
    { heading: 'Front elevation', html: rackSvg(file, rack, 'front') },
    { heading: 'Rear elevation', html: rackSvg(file, rack, 'rear') },
    { heading: 'Internal cable schedule', html: tableHtml(cableRows(file, cab.internal)) },
    { heading: 'External connection schedule', html: tableHtml(cableRows(file, cab.external)) },
    ...panels.flatMap((p) => [{ heading: `Patch panel ${p.code} · front and rear`, html: panelSvg(file, p, 'front') + panelSvg(file, p, 'rear') }, { heading: `Patch panel ${p.code} · termination schedule`, html: tableHtml(panelRows(file, p)) }]),
    ...(tapeRows(file, devs).length > 1 ? [{ heading: 'Jack names and tape colours', html: tableHtml(tapeRows(file, devs)) }] : []),
    { heading: 'Equipment inventory', html: tableHtml(inventoryRows(file, devs)) },
    { heading: 'Network assignments', html: tableHtml(networkRows(file, devs)) },
    { heading: 'Power', html: tableHtml([['Device', 'U', 'Definition W'], ...devs.map((d) => [d.label, d.rack.ru, profileOf(file, d)?.w ?? 'unknown'])]) },
    { heading: 'Cable labels', html: tableHtml(labelRows(file, [...cab.internal, ...cab.external])) },
    { heading: 'Verification sheet', html: tableHtml(verifyRows) },
    { heading: 'Revision history', html: revs.length ? tableHtml([['Rev', 'Label', 'Kind', 'Issued', 'By'], ...revs.map((r) => [r.no, r.label, r.kind, new Date(r.issuedAt).toLocaleString(), r.issuedBy])]) : '<p>No engineering revision issued yet. This is a working copy.</p>' },
  ];
  return htmlDoc(file, `Rack ${rackCode(rack)} documentation`, pages);
}

/** Jacks with a tape colour, for the rack package and the patch sheet. */
export function tapeRows(file, devices) {
  const ids = new Set(devices.map((d) => d.id));
  const idx = cableIndex(file);
  return [['Device', 'Jack', 'Connector', 'Tape', 'Cable'], ...vals(file.ports).filter((p) => ids.has(p.deviceId) && p.tape).map((p) => [file.devices[p.deviceId].label, p.label, p.connector ?? '', TAPE_BY_ID[p.tape]?.name ?? p.tape, (idx.get(p.id) ?? []).map((c) => c.cable_tag).join(' ')])];
}

export function rackWorkbookSheets(file, rack) {
  const devs = vals(file.devices).filter((d) => d.rack?.rackId === rack.id);
  const cab = cablesForRack(file, rack.id);
  const panels = vals(file.patchPanels).filter((p) => p.rackId === rack.id && p.deviceId);
  return [
    { name: 'Internal', rows: cableRows(file, cab.internal) },
    { name: 'External', rows: cableRows(file, cab.external) },
    { name: 'Inventory', rows: inventoryRows(file, devs) },
    { name: 'Network', rows: networkRows(file, devs) },
    { name: 'Labels', rows: labelRows(file, [...cab.internal, ...cab.external]) },
    ...(tapeRows(file, devs).length > 1 ? [{ name: 'Tape', rows: tapeRows(file, devs) }] : []),
    ...panels.map((p) => ({ name: p.code, rows: panelRows(file, p) })),
  ];
}

/** Printable identification strip for a panel (one row of position labels). */
export function panelStrip(file, p) {
  const cells = (p.connectors ?? []).map((c) => `<td style="width:${100 / p.cols}%;text-align:center;border:1px solid #000;font:bold 8px Arial">${x(c.key)}<br>${x(c.label || '')}</td>`);
  const rows = [];
  for (let i = 0; i < cells.length; i += p.cols) rows.push(`<tr>${cells.slice(i, i + p.cols).join('')}</tr>`);
  return htmlDoc(file, `${p.code} identification strip`, [{ heading: `${p.code} · ${p.name} (cut along the border; 482.6 mm overall for 19″)`, html: `<table style="width:482.6mm;table-layout:fixed">${rows.join('')}</table>` }]);
}

export { ftToM, cableKind, portsOf };
