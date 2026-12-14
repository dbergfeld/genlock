// End-to-end signal trace over the real records: ports, cables, device internal links
// (patch-panel front/rear, feedthroughs, breakouts, converters, DAs) and configured
// router/switcher crosspoints (file.routes: output port -> input port).
//
// The trace follows one rule: arrive at a port by cable, leave through the device; arrive
// through the device, leave by cable. It branches on one-to-many, stops on cycles, and
// never invents a hop: a missing cable is reported as an open end.
import { vals, cableIndex, portName, portLocation } from './model.js';
import { portSignal } from './ports.js';
import { lengthFt, workflowState } from './wiring.js';

const MAX_PATHS = 200;
const MAX_DEPTH = 120;

/** Internal links of a device that start at a port, in the given direction. */
function throughDevice(file, portId, dir) {
  const port = file.ports?.[portId];
  const dev = port ? file.devices?.[port.deviceId] : null;
  if (!dev) return [];
  const out = [];
  for (const l of dev.links ?? []) {
    if (l.kind === 'convert' || l.kind === 'split') {
      // directional: a -> b
      if (dir === 'down' && l.a === portId) out.push({ to: l.b, link: l });
      if (dir === 'up' && l.b === portId) out.push({ to: l.a, link: l });
    } else {
      if (l.a === portId) out.push({ to: l.b, link: l });
      else if (l.b === portId) out.push({ to: l.a, link: l });
    }
  }
  // configured routing: routes[outPort] = inPort
  const routes = file.routes ?? {};
  if (dir === 'down') {
    for (const [outP, inP] of Object.entries(routes)) if (inP === portId && file.ports?.[outP]?.deviceId === dev.id) out.push({ to: outP, route: true });
  } else if (routes[portId] && file.ports?.[routes[portId]]?.deviceId === dev.id) out.push({ to: routes[portId], route: true });
  return out;
}

function isRouter(file, portId) {
  const dev = file.devices?.[file.ports?.[portId]?.deviceId];
  const k = file.gearProfiles?.[dev?.profileId]?.kind ?? '';
  return /router|switcher|matrix|videohub/i.test(`${k} ${dev?.label ?? ''}`);
}

/**
 * trace(file, portId, { dir: 'down'|'up' }) -> { start, paths: [...], loops, truncated }
 * Start at a port, a cable (use its source for 'down') or a device (all its outputs).
 */
export function trace(file, start, { dir = 'down' } = {}) {
  const idx = cableIndex(file);
  const paths = [];
  let loops = 0;
  let truncated = false;

  function walk(portId, mode, segs, seen, depth) {
    if (paths.length >= MAX_PATHS) {
      truncated = true;
      return;
    }
    if (depth > MAX_DEPTH) {
      paths.push(finish(segs, portId, 'limit'));
      return;
    }
    const key = portId + '|' + mode;
    if (seen.has(key)) {
      loops++;
      paths.push(finish(segs, portId, 'loop'));
      return;
    }
    const seen2 = new Set(seen).add(key);
    if (mode === 'cable') {
      const lastCable = segs.length && segs[segs.length - 1].type === 'cable' ? segs[segs.length - 1].cable.id : null;
      const cs = (idx.get(portId) ?? []).filter((c) => c.id !== lastCable);
      const nexts = cs.map((c) => ({ c, other: c.source_port_id === portId ? c.destination_port_id : c.source_port_id }));
      if (!nexts.length) {
        paths.push(finish(segs, portId, segs.length ? 'open' : 'unconnected'));
        return;
      }
      for (const { c, other } of nexts) walk(other, 'device', [...segs, { type: 'cable', cable: c, from: portId, to: other }], seen2, depth + 1);
    } else {
      const hops = throughDevice(file, portId, dir);
      if (!hops.length) {
        const routerNoRoute = isRouter(file, portId);
        paths.push(finish(segs, portId, routerNoRoute ? 'unrouted' : 'destination'));
        return;
      }
      for (const hp of hops) {
        const seg = hp.route ? { type: 'route', from: portId, to: hp.to } : { type: 'link', link: hp.link, from: portId, to: hp.to };
        walk(hp.to, 'cable', [...segs, seg], seen2, depth + 1);
      }
    }
  }

  function finish(segs, endPort, reason) {
    const cables = segs.filter((s) => s.type === 'cable').map((s) => s.cable);
    const known = cables.map(lengthFt).filter((x) => x != null);
    const formats = [];
    for (const s of segs) {
      const p = file.ports?.[s.to];
      const f = p ? portSignal(p) : null;
      if (f && f !== 'UNASSIGNED' && formats[formats.length - 1] !== f) formats.push(f);
    }
    const conversions = segs.filter((s) => s.type === 'link' && s.link?.kind === 'convert').length;
    const verified = cables.filter((c) => c.verification?.status === 'verified').length;
    const patched = cables.filter((c) => ['PATCHED', 'TESTED', 'VERIFIED'].includes(workflowState(c))).length;
    return {
      segments: segs,
      end: endPort,
      endName: portName(file, endPort),
      reason,
      cableCount: cables.length,
      lengthFt: known.reduce((a, b) => a + b, 0),
      unknownLengths: cables.length - known.length,
      formats,
      conversions,
      routed: segs.some((s) => s.type === 'route'),
      // planned = in the show file; configured = uses a router crosspoint; verified = every cable verified
      status: cables.length && verified === cables.length ? 'verified' : segs.some((s) => s.type === 'route') ? 'configured' : 'planned',
      verifiedCables: verified,
      patchedCables: patched,
      assumptions: [
        ...(cables.length - known.length ? [`${cables.length - known.length} cable length(s) not set`] : []),
        ...(cables.length - verified ? [`${cables.length - verified} cable(s) not verified`] : []),
        ...(reason === 'unrouted' ? ['Router/switcher crosspoint not configured in GENLOCK'] : []),
        ...(reason === 'open' ? ['Path ends at a port with no onward cable'] : []),
      ],
    };
  }

  let starts = [];
  if (start?.cableId) {
    const c = file.cables?.[start.cableId];
    if (c) starts = [{ port: dir === 'down' ? c.source_port_id : c.destination_port_id, mode: 'cable' }];
  } else if (start?.deviceId) {
    const ps = vals(file.ports).filter((p) => p.deviceId === start.deviceId && (dir === 'down' ? p.dir !== 'in' : p.dir !== 'out'));
    starts = ps.filter((p) => idx.has(p.id)).map((p) => ({ port: p.id, mode: 'cable' }));
  } else {
    const portId = start?.portId ?? start;
    const p = file.ports?.[portId];
    if (p) {
      // An input traced downstream (or an output traced upstream) first crosses its own device.
      const first = (dir === 'down' && p.dir === 'in') || (dir === 'up' && p.dir === 'out') ? 'device' : 'cable';
      starts = [{ port: portId, mode: first }];
    }
  }
  for (const s of starts) walk(s.port, s.mode, [], new Set(), 0);
  return { start, dir, paths, loops, truncated };
}

/** Plain-text lines for one path ("Server A · OUT 1 → R01-I-001 → …"). */
export function pathText(file, path, startPort) {
  const out = [];
  const first = path.segments[0]?.from ?? startPort;
  if (first) out.push(portLocation(file, first));
  for (const s of path.segments) {
    if (s.type === 'cable') out.push(`${s.cable.cable_tag}${lengthFt(s.cable) ? ` (${lengthFt(s.cable)} ft)` : ''}`);
    else if (s.type === 'route') out.push('[router crosspoint]');
    out.push(portLocation(file, s.to));
  }
  return out;
}
