// Export buttons (rack and panel). Files are generated from the live records and saved
// through GENLOCK's download path (claude.ai downloads capability when hosted, a normal
// download in a standalone browser).
import { getFile, download, toast } from '../runtime.js';
import { G } from './common.js';

const stamp = (f) => `${(f.show?.name || 'show').replace(/[^\w-]+/g, '_')}`;
const save = (name, data, type) => {
  try {
    download(name, data instanceof Uint8Array ? new Blob([data], { type }) : data, type);
  } catch (e) {
    toast(`Could not save ${name}: ${e.message}`, true);
  }
};

export function rackDocs(f, rack) {
  const code = G.model.rackCode(rack);
  return [
    { id: 'pkg', name: 'Rack package (print / PDF)', run: () => save(`${stamp(getFile())}_${code}_package.html`, G.docs.rackPackage(getFile(), getFile().racks[rack.id]), 'text/html') },
    { id: 'xlsx', name: 'Workbook (XLSX)', run: () => save(`${stamp(getFile())}_${code}.xlsx`, G.files.xlsx(G.docs.rackWorkbookSheets(getFile(), getFile().racks[rack.id])), 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') },
    { id: 'csv-int', name: 'Internal schedule (CSV)', run: () => { const x = getFile(); save(`${stamp(x)}_${code}_internal.csv`, G.files.csv(G.docs.cableRows(x, G.wiring.cablesForRack(x, rack.id).internal)), 'text/csv'); } },
    { id: 'csv-ext', name: 'External schedule (CSV)', run: () => { const x = getFile(); save(`${stamp(x)}_${code}_external.csv`, G.files.csv(G.docs.cableRows(x, G.wiring.cablesForRack(x, rack.id).external)), 'text/csv'); } },
    { id: 'svg', name: 'Elevations (SVG)', run: () => { const x = getFile(); const r = x.racks[rack.id]; save(`${stamp(x)}_${code}_front.svg`, G.docs.rackSvg(x, r, 'front'), 'image/svg+xml'); save(`${stamp(x)}_${code}_rear.svg`, G.docs.rackSvg(x, r, 'rear'), 'image/svg+xml'); } },
    { id: 'zip', name: 'Everything (ZIP)', run: () => {
      const x = getFile();
      const r = x.racks[rack.id];
      const cab = G.wiring.cablesForRack(x, rack.id);
      const files = [
        { name: `${code}_package.html`, data: G.docs.rackPackage(x, r) },
        { name: `${code}.xlsx`, data: G.files.xlsx(G.docs.rackWorkbookSheets(x, r)) },
        { name: `${code}_internal.csv`, data: G.files.csv(G.docs.cableRows(x, cab.internal)) },
        { name: `${code}_external.csv`, data: G.files.csv(G.docs.cableRows(x, cab.external)) },
        { name: `${code}_front.svg`, data: G.docs.rackSvg(x, r, 'front') },
        { name: `${code}_rear.svg`, data: G.docs.rackSvg(x, r, 'rear') },
        { name: `${code}.json`, data: JSON.stringify(G.racks.rackToTemplate(x, rack.id, r.name), null, 2) },
      ];
      save(`${stamp(x)}_${code}.zip`, G.files.zip(files), 'application/zip');
    } },
  ];
}

export function panelDocs(f, p) {
  return [
    { id: 'svg', name: 'Drawing (SVG)', run: () => { const x = getFile(); const q = x.patchPanels[p.id]; save(`${q.code}_front.svg`, G.docs.panelSvg(x, q, 'front'), 'image/svg+xml'); save(`${q.code}_rear.svg`, G.docs.panelSvg(x, q, 'rear'), 'image/svg+xml'); } },
    { id: 'csv', name: 'Schedule (CSV)', run: () => { const x = getFile(); const q = x.patchPanels[p.id]; save(`${q.code}_schedule.csv`, G.files.csv(G.docs.panelRows(x, q)), 'text/csv'); } },
    { id: 'strip', name: 'ID strip (print)', run: () => { const x = getFile(); const q = x.patchPanels[p.id]; save(`${q.code}_strip.html`, G.docs.panelStrip(x, q), 'text/html'); } },
  ];
}
