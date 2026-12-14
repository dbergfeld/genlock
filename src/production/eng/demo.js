// Isolated demonstration show for development and acceptance testing. It is built only on
// request (PM workspace › Build demo show, or tests), always as a NEW show with its own id,
// and is clearly named "DEMO". Equipment definitions here are generic placeholders, not
// real products: weights and power are left blank on purpose so nothing is invented.
import { addDevice, createRack } from './racks.js';
import { createPanel, mapRear } from './patch.js';
import { connect } from './wiring.js';
import { eng } from './model.js';
import { createLoom } from './looms.js';
import { createCase, setCableCase } from './cases.js';

const G = (id, cat, kind, name, ru, ports) => ({ id: `demo-${id}`, cat, kind, name: `${name} (generic demo)`, model: 'generic', ru, width: 1, w: null, lb: null, est: true, rows: [['Rack units', ru ? `${ru} RU` : 'Not rack-mounted']], notes: 'Generic demonstration definition. Not a real product; weight and power intentionally blank.', ports });

export const DEMO_PROFILES = [
  G('server', 'Media servers', 'server', 'Media server', 2, { ins: ['Ref In · BNC', 'LTC In · XLR 3'], outs: ['OUT 1 · BNC', 'OUT 2 · BNC', 'OUT 3 · BNC', 'OUT 4 · BNC'], net: ['NIC 1 · RJ45', 'NIC 2 · RJ45'] }),
  G('switcher', 'Switchers', 'switcher', 'Production switcher', 2, { ins: Array.from({ length: 12 }, (_, i) => `Input ${String(i + 1).padStart(2, '0')} · BNC`).concat(['Ref In · BNC']), outs: ['PGM 1 · BNC', 'PGM 2 · BNC', 'AUX 1 · BNC', 'AUX 2 · BNC', 'AUX 3 · BNC'], net: ['Control · RJ45'] }),
  G('netswitch', 'Networking', 'switch', 'Network switch 24 port', 1, { net: Array.from({ length: 24 }, (_, i) => `Port ${String(i + 1).padStart(2, '0')} · RJ45`) }),
  G('syncgen', 'Reference and timing', 'sync', 'Sync generator', 1, { ins: [], outs: ['BB 1 · BNC', 'BB 2 · BNC', 'Tri 1 · BNC', 'Tri 2 · BNC', 'LTC 1 · XLR 3'], net: ['MGMT · RJ45'] }),
  G('ledproc', 'LED processing', 'ledproc', 'LED processor', 2, { ins: ['SDI In 1 · BNC', 'SDI In 2 · BNC', 'Ref In · BNC'], outs: ['Data A · etherCON', 'Data B · etherCON', 'Data C · etherCON', 'Data D · etherCON'], net: ['MGMT · RJ45'] }),
  G('ccu', 'PPU systems', 'ccu', 'Camera CCU', 2, { ins: ['Camera · SMPTE 311', 'Ref In · BNC', 'Return · BNC'], outs: ['SDI 1 · BNC', 'SDI 2 · BNC'], net: ['Control · RJ45'] }),
  G('camera', 'Cameras', 'camera', 'Camera head', 0, { ins: [], outs: [], net: ['SMPTE · SMPTE 311'] }),
  G('screen', 'LED screens', 'screen', 'LED screen input', 0, { ins: ['Data A · etherCON', 'Data B · etherCON', 'Data C · etherCON', 'Data D · etherCON'], outs: [], net: [] }),
  G('xd', 'LED processing', 'xd', 'LED data distribution XD', 0, { ins: ['Fiber In · opticalCON DUO'], outs: ['Out 1 · etherCON', 'Out 2 · etherCON', 'Out 3 · etherCON', 'Out 4 · etherCON'], net: [] }),
  G('tiles', 'LED screens', 'screen', 'LED tile chains', 0, { ins: ['Chain 1 · etherCON', 'Chain 2 · etherCON', 'Chain 3 · etherCON', 'Chain 4 · etherCON'], outs: [], net: [] }),
];

/** Build the demo engineering content into a (new, empty) show file. Returns ids for tests. */
export function buildDemo(file, { full = true } = {}) {
  eng(file);
  for (const p of DEMO_PROFILES) file.gearProfiles[p.id] = JSON.parse(JSON.stringify(p));
  const ids = {};
  const r1 = createRack(file, { name: 'PLAYBACK', ru: 12, zone: 'foh' });
  const r2 = createRack(file, { name: 'PPU / SWITCHING', ru: 16, zone: 'videoWorld' });
  const r3 = createRack(file, { name: 'LED PROCESSING', ru: 8, zone: 'videoWorld' });
  ids.racks = { r1: r1.id, r2: r2.id, r3: r3.id };
  const dev = (profileId, label, rackId, ru) => addDevice(file, { profileId, label, rackId, ru }).id;
  ids.serverA = dev('demo-server', 'Server A', r1.id, 10);
  ids.serverB = dev('demo-server', 'Server B', r1.id, 8);
  ids.net1 = dev('demo-netswitch', 'R01 Network', r1.id, 6);
  const pp1 = createPanel(file, { rackId: r1.id, ru: 1, at: 12, rows: 1, cols: 16, connector: 'BNC', name: 'Playback outputs' });
  ids.pp1 = pp1.id;
  ids.switcher = dev('demo-switcher', 'Switcher', r2.id, 14);
  ids.sync = dev('demo-syncgen', 'Sync Gen', r2.id, 12);
  ids.ccu = dev('demo-ccu', 'CCU 1', r2.id, 10);
  ids.net2 = dev('demo-netswitch', 'R02 Network', r2.id, 8);
  const pp2 = createPanel(file, { rackId: r2.id, ru: 1, at: 16, rows: 1, cols: 16, connector: 'BNC', name: 'Playback inputs' });
  ids.pp2 = pp2.id;
  ids.proc = dev('demo-ledproc', 'LED Proc Main', r3.id, 7);
  ids.procB = dev('demo-ledproc', 'LED Proc Backup', r3.id, 5);
  ids.cam1 = addDevice(file, { profileId: 'demo-camera', label: 'CAM 1', zone: 'foh' }).id;
  ids.main = addDevice(file, { profileId: 'demo-screen', label: 'MAIN LED', zone: 'upstage' }).id;
  ids.imagL = addDevice(file, { profileId: 'demo-screen', label: 'IMAG SL', zone: 'stageLeft' }).id;
  ids.imagR = addDevice(file, { profileId: 'demo-screen', label: 'IMAG SR', zone: 'stageRight' }).id;

  const P = (devId, label) => Object.values(file.ports).find((p) => p.deviceId === devId && p.label === label)?.id;
  const panelPort = (panelId, side, key) => {
    const x = file.patchPanels[panelId].connectors.find((c) => c.key === key);
    return side === 'front' ? x.front : x.rear;
  };
  ids.P = P;
  const c = (from, to, spec, lengthM, signalName) => {
    const r = connect(file, { from, to, spec, lengthM, signalName });
    if (r.error) throw new Error(r.error);
    return r.id;
  };
  // internal: servers to PP01 rear
  ids.cA1 = c(P(ids.serverA, 'OUT 1'), panelPort(pp1.id, 'rear', '01'), '3G-SDI coax', 1, 'PLAYBACK MAIN');
  ids.cB1 = c(P(ids.serverB, 'OUT 1'), panelPort(pp1.id, 'rear', '02'), '3G-SDI coax', 1, 'PLAYBACK BACKUP');
  ids.cNA = c(P(ids.serverA, 'NIC 1'), P(ids.net1, 'Port 01'), 'Cat6', 0.5, 'SERVER A NET');
  ids.cNB = c(P(ids.serverB, 'NIC 1'), P(ids.net1, 'Port 02'), 'Cat6', 0.5, 'SERVER B NET');
  // R02 internal: PP02 rear to switcher inputs, sync to switcher ref
  ids.cS5 = c(panelPort(pp2.id, 'rear', '01'), P(ids.switcher, 'Input 05'), '3G-SDI coax', 1, 'PLAYBACK MAIN');
  ids.cS6 = c(panelPort(pp2.id, 'rear', '02'), P(ids.switcher, 'Input 06'), '3G-SDI coax', 1, 'PLAYBACK BACKUP');
  ids.cRef = c(P(ids.sync, 'Tri 1'), P(ids.switcher, 'Ref In'), '3G-SDI coax', 1, 'REF TRI 1');
  ids.cCcu = c(P(ids.ccu, 'SDI 1'), P(ids.switcher, 'Input 01'), '3G-SDI coax', 1, 'CAM 1');
  // external: R01 PP01 front -> R02 PP02 front (main and backup)
  ids.x1 = c(panelPort(pp1.id, 'front', '01'), panelPort(pp2.id, 'front', '01'), '3G-SDI coax', 15, 'PLAYBACK MAIN');
  ids.x2 = c(panelPort(pp1.id, 'front', '02'), panelPort(pp2.id, 'front', '02'), '3G-SDI coax', 20, 'PLAYBACK BACKUP');
  // PGM to LED processors, processors to screens
  ids.x3 = c(P(ids.switcher, 'PGM 1'), P(ids.proc, 'SDI In 1'), '3G-SDI coax', 10, 'PGM MAIN');
  ids.x4 = c(P(ids.switcher, 'PGM 2'), P(ids.procB, 'SDI In 1'), '3G-SDI coax', 10, 'PGM BACKUP');
  ids.x5 = c(P(ids.proc, 'Data A'), P(ids.main, 'Data A'), 'etherCON Cat6', 50, 'MAIN DATA A');
  ids.x6 = c(P(ids.procB, 'Data A'), P(ids.main, 'Data B'), 'etherCON Cat6', 50, 'MAIN DATA B');
  ids.x7 = c(P(ids.proc, 'Data B'), P(ids.imagL, 'Data A'), 'etherCON Cat6', 60, 'IMAG SL DATA');
  ids.x8 = c(P(ids.proc, 'Data C'), P(ids.imagR, 'Data A'), 'etherCON Cat6', 60, 'IMAG SR DATA');
  ids.x9 = c(P(ids.cam1, 'SMPTE'), P(ids.ccu, 'Camera'), 'SMPTE 311 hybrid fiber', 100, 'CAM 1');
  ids.x10 = c(P(ids.sync, 'Tri 2'), P(ids.proc, 'Ref In'), '3G-SDI coax', 10, 'REF TRI 2');
  ids.x11 = c(P(ids.net1, 'Port 24'), P(ids.net2, 'Port 24'), 'Cat6', 30, 'NETWORK TRUNK');
  // wall-mounted XD behind the main screen: its four etherCON runs are one loom (Dave's XD rule)
  ids.xd = addDevice(file, { profileId: 'demo-xd', label: 'XD 1', zone: 'upstage' }).id;
  ids.tiles = addDevice(file, { profileId: 'demo-tiles', label: 'MAIN LED TILES', zone: 'upstage' }).id;
  ids.xdRuns = [1, 2, 3, 4].map((n) => c(P(ids.xd, `Out ${n}`), P(ids.tiles, `Chain ${n}`), 'etherCON Cat6', 3, `MAIN CHAIN ${n}`));
  // configured routing on the switcher: PGM 1 takes Input 05 (as the trace example shows)
  file.routes[P(ids.switcher, 'PGM 1')] = P(ids.switcher, 'Input 05');
  void mapRear;
  if (full) completeDemo(file, ids);
  return ids;
}

/**
 * The rest of the spec 20 demo: two looms, cable cases and equipment cases. Cases use the
 * app's caddy size or are marked as generic demo sizes (not real products). Racks and the
 * camera get their cases from the Truck pack's own import, and the truck is packed by the
 * Truck pack's own packer, both after the show opens (see openDemoShow).
 */
export function completeDemo(file, ids) {
  const must = (r) => { if (r?.error) throw new Error(r.error); return r; };
  const caddy1 = must(createCase(file, { name: 'Upstage cable caddy', useCaddy: true }));
  const caddy2 = must(createCase(file, { name: 'FOH cable caddy', useCaddy: true }));
  const spare = must(createCase(file, { name: 'Spare cable trunk (demo size)', d: 30, w: 22, h: 24, note: 'Generic demo size, not a real case.' }));
  ids.cases = { upstage: caddy1.id, foh: caddy2.id, spare: spare.id };
  ids.loomXd = must(createLoom(file, { name: 'XD 1 data', cableIds: ids.xdRuns, caseId: caddy1.id })).id;
  ids.loomTie = must(createLoom(file, { name: 'FOH tie lines', cableIds: [ids.x1, ids.x2, ids.x11], caseId: caddy2.id })).id;
  must(setCableCase(file, [ids.x5, ids.x6, ids.x7, ids.x8], caddy1.id));
  must(setCableCase(file, [ids.x9], spare.id));
  file.engineering.demoFull = true;
  return ids;
}
