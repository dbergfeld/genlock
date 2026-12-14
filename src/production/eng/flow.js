// Signal flow (spec 08): the show's equipment as a left-to-right diagram built from the same
// connection records as the rack and cabling views. Nothing here is a second copy: nodes are
// devices, edges are cables (or chains of cables through patch panels when panels are collapsed).
// Only the user's node positions are stored, in file.engineering.layouts.flow.
import { vals, rackCode, eng, log } from './model.js';
import { portSignal } from './ports.js';
import { workflowState } from './wiring.js';

const isPanel = (dev) => !!dev?.eng?.panelId;

/** Other end of a device's internal link (patch panel front ↔ rear). */
function linked(dev, portId) {
  return (dev?.links ?? []).filter((l) => l.a === portId || l.b === portId).map((l) => (l.a === portId ? l.b : l.a));
}

function byPort(file) {
  const m = new Map();
  for (const c of vals(file.cables)) for (const p of [c.source_port_id, c.destination_port_id]) m.set(p, [...(m.get(p) ?? []), c]);
  return m;
}

const cableSignal = (file, c) => {
  const a = portSignal(file.ports?.[c.source_port_id]);
  return a !== 'UNASSIGNED' ? a : portSignal(file.ports?.[c.destination_port_id]);
};

/**
 * Edges between devices. With collapsePanels, a run Server → PP front … PP rear → Switcher is one
 * edge Server → Switcher that lists every cable and the panels it passes through.
 */
export function flowEdges(file, { collapsePanels = true } = {}) {
  const idx = byPort(file);
  const devOf = (pid) => file.devices?.[file.ports?.[pid]?.deviceId];
  const edges = [];
  const seen = new Set();
  const push = (e) => {
    const k = e.cableIds.slice().sort().join('|');
    if (seen.has(k)) return;
    seen.add(k);
    edges.push(e);
  };
  for (const c of vals(file.cables)) {
    const a = devOf(c.source_port_id);
    const b = devOf(c.destination_port_id);
    if (!a || !b) continue;
    if (!collapsePanels || (!isPanel(a) && !isPanel(b))) {
      push({ id: c.id, from: a.id, to: b.id, cableIds: [c.id], via: [], signal: cableSignal(file, c), tags: [c.cable_tag] });
      continue;
    }
    if (isPanel(a) && isPanel(b)) continue; // reached from the device ends
    // walk from the device end through panels to the other device end
    const startAtSource = !isPanel(a);
    const startPort = startAtSource ? c.source_port_id : c.destination_port_id;
    let cur = c;
    let farPort = startAtSource ? c.destination_port_id : c.source_port_id;
    const chain = [c];
    const via = [];
    let ok = true;
    for (let hop = 0; hop < 20; hop++) {
      const d = devOf(farPort);
      if (!isPanel(d)) break;
      via.push(file.patchPanels?.[d.eng.panelId]?.code ?? d.label);
      const other = linked(d, farPort)[0];
      const next = other && (idx.get(other) ?? []).find((x) => x.id !== cur.id);
      if (!next) { ok = false; break; } // panel position not mapped or nothing behind it
      chain.push(next);
      cur = next;
      farPort = next.source_port_id === other ? next.destination_port_id : next.source_port_id;
    }
    const end = devOf(farPort);
    const start = devOf(startPort);
    if (!ok || isPanel(end)) {
      // open run: draw it to the panel so it is visible, marked open
      const last = devOf(farPort);
      push({ id: chain.map((x) => x.id).join('+'), from: startAtSource ? start.id : last.id, to: startAtSource ? last.id : start.id, cableIds: chain.map((x) => x.id), via: via.slice(0, -1), signal: cableSignal(file, c), tags: chain.map((x) => x.cable_tag), open: true });
      continue;
    }
    push({ id: chain.map((x) => x.id).join('+'), from: startAtSource ? start.id : end.id, to: startAtSource ? end.id : start.id, cableIds: chain.map((x) => x.id), via, signal: cableSignal(file, c), tags: chain.map((x) => x.cable_tag) });
  }
  for (const e of edges) {
    const cs = e.cableIds.map((id) => file.cables[id]);
    e.status = cs.some((x) => x.deployment_status === 'FAULT') ? 'fault' : cs.every((x) => x.verification?.status === 'verified' || workflowState(x) === 'VERIFIED') ? 'verified' : 'planned';
  }
  return edges;
}

/**
 * Nodes in columns by longest path from the sources (devices with nothing coming in), rows ordered
 * by the average row of what feeds them. Saved positions win over the automatic ones.
 */
export function buildFlow(file, { collapsePanels = true, signal = '', rackId = '', excludePower = false } = {}) {
  let edges = flowEdges(file, { collapsePanels });
  if (signal) edges = edges.filter((e) => e.signal === signal);
  if (excludePower) edges = edges.filter((e) => e.signal !== 'POWER');
  const inRack = (id) => file.devices[id]?.rack?.rackId === rackId;
  if (rackId) edges = edges.filter((e) => inRack(e.from) || inRack(e.to));
  const ids = new Set(edges.flatMap((e) => [e.from, e.to]));
  if (rackId) for (const d of vals(file.devices)) if (inRack(d.id) && (!collapsePanels || !isPanel(d))) ids.add(d.id);
  const out = new Map([...ids].map((id) => [id, []]));
  const inc = new Map([...ids].map((id) => [id, []]));
  for (const e of edges) {
    if (e.from === e.to) continue;
    out.get(e.from).push(e.to);
    inc.get(e.to).push(e.from);
  }
  // longest-path columns, cycle-safe (an edge that would revisit a node on the current path is ignored)
  const col = new Map();
  const visiting = new Set();
  const depth = (id) => {
    if (col.has(id)) return col.get(id);
    if (visiting.has(id)) return 0;
    visiting.add(id);
    const preds = inc.get(id).filter((p) => !visiting.has(p));
    const d = preds.length ? Math.max(...preds.map(depth)) + 1 : 0;
    visiting.delete(id);
    col.set(id, d);
    return d;
  };
  for (const id of ids) depth(id);
  const cols = new Map();
  for (const id of ids) cols.set(col.get(id), [...(cols.get(col.get(id)) ?? []), id]);
  const row = new Map();
  for (const c of [...cols.keys()].sort((a, b) => a - b)) {
    const list = cols.get(c);
    const score = (id) => {
      const ps = inc.get(id).filter((p) => row.has(p));
      return ps.length ? ps.reduce((s, p) => s + row.get(p), 0) / ps.length : Infinity;
    };
    list.sort((a, b) => score(a) - score(b) || label(file, a).localeCompare(label(file, b), undefined, { numeric: true }));
    list.forEach((id, i) => row.set(id, i));
  }
  const saved = file.engineering?.layouts?.flow?.nodes ?? {};
  const nodes = [...ids].map((id) => {
    const d = file.devices[id];
    const auto = { x: 40 + col.get(id) * 240, y: 30 + row.get(id) * 76 };
    const s = saved[id];
    return { id, label: d.label, rack: d.rack?.rackId ? rackCode(file.racks[d.rack.rackId]) : '', panel: isPanel(d), col: col.get(id), row: row.get(id), x: s?.x ?? auto.x, y: s?.y ?? auto.y, moved: !!s, ins: inc.get(id).length, outs: out.get(id).length };
  });
  return { nodes, edges, cols: cols.size };
}

const label = (file, id) => file.devices[id]?.label ?? '';

export function setNodePos(file, id, x, y) {
  if (!file.devices?.[id]) return { error: 'That device is no longer in the show.' };
  const L = eng(file).layouts;
  L.flow ??= { nodes: {} };
  L.flow.nodes[id] = { x: Math.round(x), y: Math.round(y) };
  return { ok: true };
}

export function resetLayout(file) {
  const L = eng(file).layouts;
  delete L.flow;
  log(file, 'flow', 'layout reset');
  return { ok: true };
}

/** Plain-text description for exports and screen readers. */
export function edgeText(file, e) {
  return `${file.devices[e.from]?.label} → ${file.devices[e.to]?.label}: ${e.tags.join(' + ')}${e.via.length ? ` via ${e.via.join(', ')}` : ''}${e.open ? ' (open)' : ''}`;
}
