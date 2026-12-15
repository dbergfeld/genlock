// Continuous engineering validation over the real records. Every finding names what it
// affects, why, what to do, and where to fix it. Nothing here invents a specification:
// when data is missing the finding says so (severity "unverified").
import { vals, cableIndex, deviceOfPort, cableKind, portName, profileOf, rackCode, eng } from './model.js';
import { mates, portSignal, SIGNAL_BY_ID } from './ports.js';
import { lengthFt, workflowState, currentRevisionNo } from './wiring.js';
import { findings as powerNetFindings } from './rackpower.js';
import { xdFindings } from './looms.js';

export const SEVERITIES = ['critical', 'blocking', 'warning', 'info', 'unverified'];
export const SEV_NAME = { critical: 'Critical', blocking: 'Blocking', warning: 'Warning', info: 'Information', unverified: 'Unverified' };

const F = (rule, severity, title, detail, fix, links) => ({ id: `${rule}:${(links.cable ?? links.device ?? links.rack ?? links.panel ?? links.loom ?? links.key ?? '')}`, rule, severity, title, detail, fix, links });

export function validate(file) {
  const out = [];
  const idx = cableIndex(file);
  const cables = vals(file.cables);

  // --- connections
  for (const c of cables) {
    const pa = file.ports?.[c.source_port_id];
    const pb = file.ports?.[c.destination_port_id];
    if (!pa || !pb) {
      out.push(F('dangling', 'critical', `${c.cable_tag}: an end points at a port that no longer exists`, `${pa ? '' : 'Source'}${!pa && !pb ? ' and ' : ''}${pb ? '' : 'destination'} port missing.`, 'Re-patch the cable to a real port or delete it.', { cable: c.id }));
      continue;
    }
    if (pa.dir === 'in' && pb.dir === 'in') out.push(F('dir', 'blocking', `${c.cable_tag}: input to input`, `${portName(file, pa.id)} and ${portName(file, pb.id)} are both inputs.`, 'Patch one end to an output.', { cable: c.id }));
    if (pa.dir === 'out' && pb.dir === 'out') out.push(F('dir', 'blocking', `${c.cable_tag}: output to output`, `${portName(file, pa.id)} and ${portName(file, pb.id)} are both outputs.`, 'Patch one end to an input.', { cable: c.id }));
    if (mates(pa.connector, pb.connector) === false && !/hybrid|adapter|breakout|→|to /i.test(c.cable_type_model ?? '')) out.push(F('conn', 'warning', `${c.cable_tag}: connectors do not mate`, `${pa.connector} at ${portName(file, pa.id)}, ${pb.connector} at ${portName(file, pb.id)}.`, 'Specify a hybrid cable or add an adapter/converter.', { cable: c.id }));
    const sa = portSignal(pa);
    const sb = portSignal(pb);
    if (sa !== 'UNASSIGNED' && sb !== 'UNASSIGNED' && sa !== sb && !(['REF', 'GENLOCK'].includes(sa) && ['REF', 'GENLOCK'].includes(sb))) out.push(F('format', 'warning', `${c.cable_tag}: ${SIGNAL_BY_ID[sa]?.name} into ${SIGNAL_BY_ID[sb]?.name}`, 'The two ports carry different signal types.', 'Add a conversion device in the path, or correct the port definitions.', { cable: c.id }));
    if (!c.cable_type_model) out.push(F('spec', 'warning', `${c.cable_tag}: no cable specification`, 'Cable type/model is empty.', 'Pick a cable type.', { cable: c.id }));
    if (lengthFt(c) == null) out.push(F('length', 'blocking', `${c.cable_tag}: no length`, 'Length is not set, so stock, weight and labels are incomplete.', 'Enter a length or calculate it from a venue route.', { cable: c.id }));
    else if (c.length_est) out.push(F('length-est', 'unverified', `${c.cable_tag}: length is an estimate`, 'Length was estimated, not measured or confirmed.', 'Confirm on site or from drawings.', { cable: c.id }));
    if (c.deployment_status === 'FAULT') out.push(F('fault', 'critical', `${c.cable_tag}: flagged faulty`, c.verification?.note || 'Crew or shop marked this cable as a fault.', 'Replace or repair, then re-test.', { cable: c.id }));
    if (c.verification?.status === 'changed') out.push(F('changed', 'blocking', `${c.cable_tag}: changed after verification`, 'The connection was edited after it was verified.', 'Re-test and record verification again.', { cable: c.id }));
    const k = cableKind(file, c);
    if (k.kind === 'external' && !c.case_id && !c.loomId) out.push(F('case', 'warning', `${c.cable_tag}: not in a case or loom`, 'External cable has no case or loom assignment.', 'Assign it to a loom or cable case.', { cable: c.id }));
    if (c.route_need_ft && lengthFt(c) != null && lengthFt(c) < c.route_need_ft) out.push(F('short', 'critical', `${c.cable_tag}: too short for its route`, `Route needs ${c.route_need_ft} ft, cable is ${lengthFt(c)} ft.`, 'Select a longer stock length or re-route.', { cable: c.id }));
  }

  // --- ports used twice
  for (const [pid, cs] of idx) if (cs.length > 1 && file.ports?.[pid]) out.push(F('dup', 'critical', `${portName(file, pid)} has ${cs.length} cables`, `Cables ${cs.map((c) => c.cable_tag).join(', ')} all land on this port.`, 'Move all but one cable to free ports.', { key: pid, port: pid, cable: cs[0].id }));

  // --- duplicate cable IDs and asset ids
  const byTag = new Map();
  for (const c of cables) byTag.set(c.cable_tag, [...(byTag.get(c.cable_tag) ?? []), c]);
  for (const [tag, cs] of byTag) if (tag && cs.length > 1) out.push(F('dup-id', 'blocking', `Cable ID ${tag} is used ${cs.length} times`, 'Labels and crew sheets cannot tell these apart.', 'Renumber one of them.', { cable: cs[1].id, key: tag }));
  const byAsset = new Map();
  for (const c of cables) if (c.asset_id) byAsset.set(c.asset_id, [...(byAsset.get(c.asset_id) ?? []), c]);
  for (const [a, cs] of byAsset) if (cs.length > 1) out.push(F('dup-asset', 'critical', `Asset ${a} assigned to ${cs.length} cables`, cs.map((c) => c.cable_tag).join(', '), 'Assign each physical asset once.', { cable: cs[1].id, key: a }));

  // --- devices
  for (const d of vals(file.devices)) {
    const p = profileOf(file, d);
    if (d.profileId && !p) out.push(F('profile', 'unverified', `${d.label}: equipment definition missing`, `Profile ${d.profileId} is not in this show's library.`, 'Re-link the device to a library definition.', { device: d.id }));
    if (p?.est) out.push(F('est', 'unverified', `${d.label}: specification is an estimate`, `${p.name} is marked as estimated in the library.`, 'Confirm weight, power and ports from the manufacturer sheet.', { device: d.id, key: p.id + d.id }));
  }

  // --- racks: overlapping positions and depth
  for (const r of vals(file.racks)) {
    const devs = vals(file.devices).filter((d) => d.rack?.rackId === r.id);
    const occ = new Map();
    for (const d of devs) {
      const p = profileOf(file, d);
      const ru = Math.max(1, p?.ru ?? 1);
      const side = d.rack.side ?? 'front';
      for (let u = d.rack.ru; u < d.rack.ru + ru; u++) {
        const k = `${side}|${u}`;
        if (occ.has(k) && occ.get(k) !== d.id) out.push(F('overlap', 'blocking', `${rackCode(r)} U${u}: ${file.devices[occ.get(k)].label} and ${d.label} overlap`, `Both are mounted ${side} at U${u}.`, 'Move one of them.', { rack: r.id, device: d.id, key: `${r.id}${u}${side}` }));
        occ.set(k, d.id);
      }
      if (d.rack.ru + ru - 1 > (r.ru ?? 0)) out.push(F('overflow', 'blocking', `${d.label} runs past the top of ${rackCode(r)}`, `Needs U${d.rack.ru}–U${d.rack.ru + ru - 1}; rack is ${r.ru} RU.`, 'Move it down or use a taller rack.', { rack: r.id, device: d.id }));
      if (!p && d.profileId) out.push(F('rack-spec', 'unverified', `${d.label}: rack size unknown`, 'No definition, so RU and depth are assumed 1 RU.', 'Link a definition.', { rack: r.id, device: d.id, key: 'rs' + d.id }));
    }
  }

  // --- patch panels without internal mapping
  for (const pp of vals(file.patchPanels)) {
    if (!pp.deviceId) continue;
    const unmapped = (pp.connectors ?? []).filter((x) => x.mode !== 'blank' && !(x.front && x.rear) && x.mode !== 'front-only');
    if (unmapped.length) out.push(F('pp-map', 'warning', `${pp.code}: ${unmapped.length} connector(s) without front-to-rear mapping`, 'A trace cannot pass through an unmapped connector.', 'Open the patch panel designer and set the mapping.', { panel: pp.id }));
  }

  // --- redundancy: main and backup sharing a route
  const byRoute = new Map();
  for (const c of cables) if (c.route_id && c.redundancy) byRoute.set(c.route_id, [...(byRoute.get(c.route_id) ?? []), c]);
  for (const [rid, cs] of byRoute) {
    const groups = new Map();
    for (const c of cs) groups.set(c.redundancy.group, [...(groups.get(c.redundancy.group) ?? []), c]);
    for (const [g, gc] of groups) if (new Set(gc.map((c) => c.redundancy.role)).size > 1) out.push(F('shared-route', 'warning', `Main and backup of ${g} share one route`, gc.map((c) => c.cable_tag).join(', '), 'Route the backup on a separate path.', { key: rid + g, cable: gc[0].id }));
  }

  // --- reference: devices that need reference but have no cable on a ref port
  for (const d of vals(file.devices)) {
    const refs = vals(file.ports).filter((p) => p.deviceId === d.id && p.dir !== 'out' && /ref|genlock|sync/i.test(p.label));
    if (refs.length && !refs.some((p) => idx.has(p.id)) && vals(file.ports).some((p) => p.deviceId === d.id && idx.has(p.id))) out.push(F('ref', 'info', `${d.label}: reference input not connected`, refs.map((p) => p.label).join(', '), 'Connect reference, or note that it runs free.', { device: d.id, port: refs[0].id }));
  }

  // --- documentation outdated vs last issued revision
  const last = (file.engineering?.revisions ?? []).at(-1);
  if (last) {
    const changed = cables.filter((c) => (c.rev ?? 0) > last.no || !last.snapshot?.cables?.[c.id]).length;
    if (changed) out.push(F('outdated', 'info', `${changed} connection(s) changed since revision ${last.no}`, 'Issued documents no longer match the engineering data.', 'Review the changes and issue a new revision.', { key: 'rev' + last.no }));
  }

  // --- field reports awaiting review
  const open = (file.engineering?.fieldChanges ?? []).filter((r) => r.status === 'open');
  for (const r of open) out.push(F('field', 'blocking', `Field report: ${r.type}`, `${r.cableId ? file.cables?.[r.cableId]?.cable_tag ?? '' : ''} ${r.note ?? ''}`.trim(), 'Review in PM workspace and accept or reject.', { key: r.id, cable: r.cableId }));

  // --- rack power and network
  out.push(...powerNetFindings(file, F));

  // --- looms: one loom (and one case) per wall-mounted XD
  for (const x of xdFindings(file)) out.push(F(x.rule, x.sev, x.title, x.detail, x.fix, x.links));

  const order = Object.fromEntries(SEVERITIES.map((s, i) => [s, i]));
  return out.sort((a, b) => order[a.severity] - order[b.severity]);
}

export function counts(findings) {
  const c = Object.fromEntries(SEVERITIES.map((s) => [s, 0]));
  for (const f of findings) c[f.severity]++;
  return c;
}
