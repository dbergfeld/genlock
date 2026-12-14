// Port definitions, connector families and signal types.
//
// Library profiles describe ports as text ("12G-SDI In · BNC"). parsePortSpec turns that
// into structured fields; ensureDevicePorts gives an instance the ports its profile
// defines, without touching ports that already exist (and their cables).
import { uid, vals, portsOf } from './model.js';

// Signal layers: one colour, one line pattern and one text label each, used everywhere.
export const SIGNALS = [
  { id: 'SDI', name: 'SDI', color: '#38BDF8', dash: '' },
  { id: 'HDMI', name: 'HDMI', color: '#A78BFA', dash: '6 3' },
  { id: 'DP', name: 'DisplayPort', color: '#C084FC', dash: '2 3' },
  { id: 'FIBER', name: 'Fiber', color: '#FBBF24', dash: '10 4' },
  { id: 'NETWORK', name: 'Network', color: '#4ADE80', dash: '' },
  { id: 'REF', name: 'Reference', color: '#F472B6', dash: '4 2 1 2' },
  { id: 'GENLOCK', name: 'Genlock', color: '#FB7185', dash: '4 2 1 2' },
  { id: 'TC', name: 'Timecode', color: '#E879F9', dash: '1 3' },
  { id: 'AUDIO', name: 'Audio', color: '#A47BFF', dash: '8 2 2 2' },
  { id: 'INTERCOM', name: 'Intercom', color: '#FCA5A5', dash: '8 2 2 2 2 2' },
  { id: 'CONTROL', name: 'Control', color: '#94A3B8', dash: '3 3' },
  { id: 'POWER', name: 'Power', color: '#F5D547', dash: '12 3' },
  { id: 'LEDDATA', name: 'LED data', color: '#FF8A3D', dash: '' },
  { id: 'USB', name: 'USB', color: '#67E8F9', dash: '2 2' },
  { id: 'SPARE', name: 'Spare', color: '#5E6876', dash: '2 4' },
  { id: 'UNASSIGNED', name: 'Unassigned', color: '#7E8896', dash: '1 4' },
];
export const SIGNAL_BY_ID = Object.fromEntries(SIGNALS.map((s) => [s.id, s]));

// GENLOCK's existing cable signal_layer values map onto these layers.
const LAYER_MAP = { VIDEO: 'SDI', NETWORK_TRUNK: 'LEDDATA', NETWORK: 'NETWORK', POWER: 'POWER', AUDIO: 'AUDIO', CONTROL: 'CONTROL', FIBER: 'FIBER', REF: 'REF', SYNC: 'REF', TIMECODE: 'TC', COMMS: 'INTERCOM' };
export const layerToSignal = (layer) => LAYER_MAP[String(layer ?? '').toUpperCase()] ?? (SIGNAL_BY_ID[layer] ? layer : 'UNASSIGNED');
const SIGNAL_TO_LAYER = { SDI: 'VIDEO', HDMI: 'VIDEO', DP: 'VIDEO', LEDDATA: 'NETWORK_TRUNK', NETWORK: 'NETWORK', POWER: 'POWER', AUDIO: 'AUDIO', CONTROL: 'CONTROL', FIBER: 'FIBER', REF: 'REF', GENLOCK: 'REF', TC: 'TIMECODE', INTERCOM: 'COMMS', USB: 'CONTROL', SPARE: 'VIDEO', UNASSIGNED: 'VIDEO' };
export const signalToLayer = (s) => SIGNAL_TO_LAYER[s] ?? 'VIDEO';

// Connector families (patch panel designer, validation, labels).
export const CONNECTORS = [
  ['BNC', 'BNC'], ['HD-BNC', 'HD-BNC'], ['Mini BNC', 'Mini BNC'], ['XLR 3', 'XLR 3-pin'], ['XLR 5', 'XLR 5-pin'], ['RJ45', 'RJ45'],
  ['etherCON', 'etherCON'], ['opticalCON DUO', 'opticalCON DUO'], ['opticalCON QUAD', 'opticalCON QUAD'], ['LC', 'LC'], ['SC', 'SC'], ['ST', 'ST'],
  ['MPO', 'MPO'], ['SMPTE 311', 'SMPTE 311 hybrid fiber'], ['HDMI', 'HDMI'], ['DisplayPort', 'DisplayPort'], ['USB', 'USB'], ['D-sub', 'D-sub'],
  ['Multipin', 'Multipin'], ['powerCON TRUE1', 'powerCON TRUE1'], ['powerCON', 'powerCON'], ['Socapex', 'Socapex'], ['IEC C13', 'IEC C13'], ['IEC C14', 'IEC C14'],
  ['Edison', 'Edison'], ['Camlock', 'Camlock'], ['Custom', 'Custom'],
].map(([id, name]) => ({ id, name }));

// Mating groups: connectors in one group plug into each other with a straight cable.
const MATE = [
  ['BNC'], ['HD-BNC'], ['Mini BNC'], ['XLR 3'], ['XLR 5'], ['RJ45', 'etherCON'], ['opticalCON DUO'], ['opticalCON QUAD'], ['LC'], ['SC'], ['ST'], ['MPO'],
  ['SMPTE 311'], ['HDMI'], ['DisplayPort'], ['USB'], ['D-sub'], ['Multipin'], ['powerCON TRUE1'], ['powerCON'], ['Socapex'], ['IEC C13', 'IEC C14'], ['Edison'], ['Camlock'],
];
export function normConnector(s) {
  const t = String(s ?? '').trim();
  if (!t) return '';
  const low = t.toLowerCase();
  for (const c of CONNECTORS) if (c.id.toLowerCase() === low) return c.id;
  if (/hd-?bnc/.test(low)) return 'HD-BNC';
  if (/mini.?bnc|din 1\.0\/2\.3|1\.0\/2\.3/.test(low)) return 'Mini BNC';
  if (/\bbnc\b/.test(low)) return 'BNC';
  if (/ethercon/.test(low)) return 'etherCON';
  if (/rj-?45/.test(low)) return 'RJ45';
  if (/opticalcon.*quad/.test(low)) return 'opticalCON QUAD';
  if (/opticalcon/.test(low)) return 'opticalCON DUO';
  if (/smpte|lemo|311m/.test(low)) return 'SMPTE 311';
  if (/\bmpo\b|mtp/.test(low)) return 'MPO';
  if (/\blc\b/.test(low)) return 'LC';
  if (/\bsc\b/.test(low)) return 'SC';
  if (/\bst\b/.test(low)) return 'ST';
  if (/xlr ?5|xlr5|5-pin/.test(low)) return 'XLR 5';
  if (/xlr/.test(low)) return 'XLR 3';
  if (/hdmi/.test(low)) return 'HDMI';
  if (/displayport|\bdp\b/.test(low)) return 'DisplayPort';
  if (/usb/.test(low)) return 'USB';
  if (/d-?sub|db-?9|db-?25|de-?15/.test(low)) return 'D-sub';
  if (/true1/.test(low)) return 'powerCON TRUE1';
  if (/powercon/.test(low)) return 'powerCON';
  if (/soca/.test(low)) return 'Socapex';
  if (/c13/.test(low)) return 'IEC C13';
  if (/c14|iec/.test(low)) return 'IEC C14';
  if (/edison|nema/.test(low)) return 'Edison';
  if (/camlock/.test(low)) return 'Camlock';
  return t;
}
export function mates(a, b) {
  const x = normConnector(a);
  const y = normConnector(b);
  if (!x || !y) return null; // unknown: cannot say
  if (x === y) return true;
  const g = MATE.find((m) => m.includes(x));
  if (!g) return null;
  return g.includes(y);
}

/** Infer the signal type of a port from its label and connector. Unknown stays UNASSIGNED. */
export function inferSignal(label, connector) {
  const t = `${label ?? ''} ${connector ?? ''}`.toLowerCase();
  if (/genlock|tri-?level|black ?burst|\bref\b|reference|sync/.test(t)) return /genlock/.test(t) ? 'GENLOCK' : 'REF';
  if (/timecode|\bltc\b|\btc\b/.test(t)) return 'TC';
  if (/sdi|\bbnc\b/.test(t)) return 'SDI';
  if (/hdmi/.test(t)) return 'HDMI';
  if (/displayport|\bdp\b/.test(t)) return 'DP';
  if (/power|soca|true1|powercon|iec|edison|camlock|\bac\b|psu/.test(t)) return 'POWER';
  if (/fiber|fibre|opticalcon|\blc\b|\bsc\b|\bst\b|mpo|sfp|smpte/.test(t)) return 'FIBER';
  if (/intercom|comms|partyline|clear-?com/.test(t)) return 'INTERCOM';
  if (/audio|aes|madi|dante|xlr 3|mic/.test(t)) return 'AUDIO';
  if (/dmx|gpi|gpio|rs-?422|rs-?232|tally|control|serial/.test(t)) return 'CONTROL';
  if (/usb/.test(t)) return 'USB';
  if (/ethercon|rj45|mgmt|lan|nic|ethernet|network|\bport [a-d]\b/.test(t)) return 'NETWORK';
  return 'UNASSIGNED';
}

/** "12G-SDI In · BNC" -> { label, connector, signal } */
export function parsePortSpec(spec) {
  const s = String(spec ?? '');
  const [labelRaw, connRaw] = s.split(/\s+·\s+/);
  const label = (labelRaw ?? s).trim();
  const connector = normConnector(connRaw ?? '');
  return { label, connector, signal: inferSignal(label, connector) };
}

/** The ports a library profile defines, as structured specs with direction. */
export function profilePorts(profile) {
  const p = profile?.ports;
  if (!p) return [];
  const out = [];
  for (const [key, dir] of [['ins', 'in'], ['outs', 'out'], ['net', 'bidi']]) for (const s of p[key] ?? []) out.push({ ...parsePortSpec(s), dir });
  return out;
}

/** Give a device the ports its profile defines; keeps every existing port. Returns added ids. */
export function ensureDevicePorts(file, deviceId) {
  const dev = file.devices?.[deviceId];
  if (!dev) return [];
  const have = portsOf(file, deviceId);
  if (have.length) return [];
  const added = [];
  for (const spec of profilePorts(file.gearProfiles?.[dev.profileId])) {
    const id = uid();
    file.ports[id] = { id, deviceId, label: spec.label, dir: spec.dir, connector: spec.connector || 'Custom', ...(spec.signal !== 'UNASSIGNED' ? { signal: spec.signal } : {}) };
    added.push(id);
  }
  return added;
}

export const portSignal = (port) => port?.signal ?? inferSignal(port?.label, port?.connector);

export function addPort(file, deviceId, { label, dir = 'bidi', connector = 'Custom', signal = null }) {
  if (!file.devices?.[deviceId]) return { error: 'That device is no longer in the show.' };
  if (!label?.trim()) return { error: 'A port needs a label.' };
  if (portsOf(file, deviceId).some((p) => p.label === label.trim())) return { error: `${label} already exists on this device.` };
  const id = uid();
  file.ports[id] = { id, deviceId, label: label.trim(), dir, connector: normConnector(connector) || 'Custom', ...(signal ? { signal } : {}) };
  return { id };
}

export function countDevicesWithoutPorts(file) {
  const withPorts = new Set(vals(file.ports).map((p) => p.deviceId));
  return vals(file.devices).filter((d) => !withPorts.has(d.id));
}
