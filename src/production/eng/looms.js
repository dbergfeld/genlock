// Loom and multicore builder (spec 11), on the app's own loom records (file.looms).
//
// A loom here is exactly the record the loom worksheet (Cables › Looms) uses:
//   { id, code, name, scope, dept, members:{ [mid]: { id, ref:{kind:'cable', id, origin}, snap, code, ... } },
//     dismissed, stock, spares, extras, caseId, issued, seed, created }
// so a loom made here opens on the worksheet with its route, stock and issued sheets, and a
// loom made there shows here. Cables carry loom / loomId / case_id exactly as the worksheet
// sets them (syncLoomFields mirrors its rules, so either side can run after the other).
//
// Standing rule (Dave): when XD boxes are mounted at the wall, all etherCON data cables on each
// XD are one loom per XD. Giving one of them a loom or a case gives every cable of that XD the
// same loom and case. xdGroupOf() finds those cables; every write here expands to the group.
import { vals, uid, now, log, deviceOfPort, cableKind, rackOfDevice, rackCode } from './model.js';
import { nextCode, format } from './ids.js';
import { eng } from './model.js';
import { normConnector, portSignal } from './ports.js';
import { lengthFt } from './wiring.js';

export const XD_PROFILE = 'cus-brompton-tessera-xd';

export function isXd(f, dev) {
  if (!dev) return false;
  if (dev.profileId === XD_PROFILE || dev.eng?.xd === true) return true;
  const p = f.gearProfiles?.[dev.profileId];
  return /\bXD\b/.test(`${p?.model ?? ''} ${p?.name ?? ''}`) || /\bXD\b/.test(dev.label ?? '');
}
export const wallMounted = (dev) => !!dev && !dev.rack?.rackId && (dev.mount ?? 'wall') === 'wall';

function isDataEthercon(f, c, portId) {
  const p = f.ports?.[portId];
  if (!p) return false;
  if (portSignal(p) === 'POWER' || c.signal_layer === 'POWER') return false;
  const k = normConnector(p.connector);
  return k === 'etherCON' || k === 'RJ45' || /ethercon/i.test(c.cable_type_model ?? '');
}

/** The wall-mounted XD a cable leaves from (its data outputs), or null. */
export function xdOf(f, c) {
  for (const pid of [c.source_port_id, c.destination_port_id]) {
    const d = deviceOfPort(f, pid);
    if (!isXd(f, d) || !wallMounted(d)) continue;
    if (f.ports[pid]?.dir === 'in') continue; // the trunk feeding the XD is not part of its wall loom
    if (isDataEthercon(f, c, pid)) return d.id;
  }
  return null;
}

/** XD id -> its etherCON data cables, in cable-number order. */
export function xdGroups(f) {
  const m = new Map();
  for (const c of vals(f.cables)) {
    const x = xdOf(f, c);
    if (!x) continue;
    if (!m.has(x)) m.set(x, []);
    m.get(x).push(c.id);
  }
  const tag = (id) => String(f.cables[id]?.cable_tag ?? '');
  for (const ids of m.values()) ids.sort((a, b) => tag(a).localeCompare(tag(b), undefined, { numeric: true }));
  return m;
}
export function xdGroupOf(f, cid) {
  const c = f.cables?.[cid];
  const x = c ? xdOf(f, c) : null;
  return x ? xdGroups(f).get(x) : null;
}
/** Expand cable ids so every XD cable brings its whole XD group. */
export function expandXd(f, ids) {
  const out = [];
  const seen = new Set();
  for (const id of ids) for (const x of xdGroupOf(f, id) ?? [id]) if (!seen.has(x) && f.cables?.[x]) (seen.add(x), out.push(x));
  return out;
}

export const loomList = (f) => vals(f.looms).sort((a, b) => String(a.code).localeCompare(String(b.code), undefined, { numeric: true }));
export const cableMembers = (L) => vals(L?.members).filter((m) => m.ref?.kind === 'cable');
export function loomOfCable(f, cid) {
  for (const L of loomList(f)) if (cableMembers(L).some((m) => m.ref.id === cid)) return L;
  return null;
}

function snapOf(f, cid) {
  const c = f.cables[cid];
  const pn = (pid) => {
    const p = f.ports?.[pid];
    const d = p ? f.devices?.[p.deviceId] : null;
    return p ? `${d?.label ?? '?'} · ${p.label}` : '';
  };
  return { src: c.source_port_id, dst: c.destination_port_id, tag: c.cable_tag, layer: c.signal_layer ?? '', fromTxt: pn(c.source_port_id), toTxt: pn(c.destination_port_id) };
}

/** Member codes are assigned once ({loom}-{n:2}) and never renumbered, so printed labels stay true. */
function addMembers(f, L, ids) {
  L.members ??= {};
  const rule = eng(f).naming.loomMember;
  const used = new Set(vals(L.members).map((m) => m.code).filter(Boolean));
  let n = rule.start;
  const added = [];
  for (const id of ids) {
    if (cableMembers(L).some((m) => m.ref.id === id)) continue;
    let code = format(rule.pattern, n, { loom: L.code });
    while (used.has(code)) code = format(rule.pattern, ++n, { loom: L.code });
    used.add(code);
    const mid = uid();
    L.members[mid] = { id: mid, ref: { kind: 'cable', id, origin: f.cables[id].origin }, snap: snapOf(f, id), code, role: '', drop: null, entry: null, allow: null, notes: '', added: now() };
    if (L.dismissed) delete L.dismissed[`c:${id}`];
    added.push(id);
  }
  return added;
}

function scopeFor(f, ids) {
  const xs = new Set(ids.map((id) => xdOf(f, f.cables[id])).filter(Boolean));
  if (xs.size === 1) return { kind: 'device', deviceId: [...xs][0] };
  const racks = new Set();
  for (const id of ids) {
    const c = f.cables[id];
    const ra = deviceOfPort(f, c.source_port_id)?.rack?.rackId;
    const rb = deviceOfPort(f, c.destination_port_id)?.rack?.rackId;
    racks.add(ra ?? rb ?? '-');
  }
  return racks.size === 1 && !racks.has('-') ? { kind: 'rack', rackId: [...racks][0] } : { kind: 'show' };
}

function conflicts(f, ids, exceptLoomId) {
  const out = [];
  for (const id of ids) {
    const L = loomOfCable(f, id);
    if (L && L.id !== exceptLoomId) out.push({ id, tag: f.cables[id].cable_tag, loom: L });
  }
  return out;
}
const conflictText = (cs) => cs.slice(0, 3).map((x) => `${x.tag} is already in loom ${x.loom.code}`).join('; ') + (cs.length > 3 ? ` and ${cs.length - 3} more` : '') + '.';

/** New loom from cables. XD cables bring their whole XD; a cable already in a loom is refused. */
export function createLoom(f, { code = '', name = '', cableIds = [], caseId = null } = {}) {
  const ids = expandXd(f, cableIds);
  if (!ids.length) return { error: 'Pick at least one cable for the loom.' };
  const cs = conflicts(f, ids, null);
  if (cs.length) return { error: conflictText(cs), conflicts: cs };
  const c = String(code).trim() || nextCode(f, 'loom');
  if (vals(f.looms).some((l) => String(l.code).toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another loom.` };
  if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: 'That case is no longer in the show.' };
  f.looms ??= {};
  const id = uid();
  const L = (f.looms[id] = { id, code: c, name: String(name).trim(), scope: scopeFor(f, ids), dept: 'cab', members: {}, dismissed: {}, stock: {}, spares: [], extras: [], caseId: caseId || null, issued: [], seed: [], created: now() });
  addMembers(f, L, ids);
  syncLoomFields(f);
  const extra = ids.length - new Set(cableIds).size;
  log(f, 'loom', `New loom ${c} with ${ids.length} cable(s)${extra > 0 ? ` (${extra} added by the XD rule)` : ''}`);
  return { id, added: ids, byXdRule: Math.max(0, extra) };
}

/** Add cables to a loom. move=true takes them out of their current loom first. */
export function addToLoom(f, loomId, cableIds, { move = false } = {}) {
  const L = f.looms?.[loomId];
  if (!L) return { error: 'That loom is no longer in the show.' };
  const ids = expandXd(f, cableIds);
  const cs = conflicts(f, ids, loomId);
  if (cs.length && !move) return { error: conflictText(cs), conflicts: cs };
  for (const x of cs) for (const [mid, m] of Object.entries(x.loom.members ?? {})) if (m.ref?.kind === 'cable' && m.ref.id === x.id) (delete x.loom.members[mid], x.loom.stock && delete x.loom.stock[mid]);
  const added = addMembers(f, L, ids);
  syncLoomFields(f);
  if (added.length) log(f, 'loom', `${L.code}: added ${added.map((id) => f.cables[id].cable_tag).join(', ')}${cs.length ? ` (moved from ${[...new Set(cs.map((x) => x.loom.code))].join(', ')})` : ''}`);
  return { added, moved: cs.length };
}

/** Remove a cable; an XD cable takes its whole XD group out with it. */
export function removeFromLoom(f, loomId, cid) {
  const L = f.looms?.[loomId];
  if (!L) return { removed: [] };
  const ids = new Set(expandXd(f, [cid]));
  const removed = [];
  for (const [mid, m] of Object.entries(L.members ?? {})) {
    if (m.ref?.kind === 'cable' && ids.has(m.ref.id)) {
      delete L.members[mid];
      if (L.stock) delete L.stock[mid];
      removed.push(m.ref.id);
    }
  }
  syncLoomFields(f);
  if (removed.length) log(f, 'loom', `${L.code}: removed ${removed.map((id) => f.cables[id]?.cable_tag ?? id).join(', ')}`);
  return { removed };
}

export function editLoom(f, loomId, { code, name } = {}) {
  const L = f.looms?.[loomId];
  if (!L) return { error: 'That loom is no longer in the show.' };
  if (code != null) {
    const c = String(code).trim();
    if (!c) return { error: 'A loom needs a code.' };
    if (vals(f.looms).some((l) => l.id !== loomId && String(l.code).toLowerCase() === c.toLowerCase())) return { error: `${c} is already used by another loom.` };
    if (c !== L.code && (L.issued ?? []).length) return { error: `${L.code} has issued sheets; its code is printed on them, so it stays.` };
    L.code = c;
  }
  if (name != null) L.name = String(name).trim();
  syncLoomFields(f);
  return { ok: true };
}

/** Put the whole loom in a case (or none). Every member cable takes the case. */
export function setLoomCase(f, loomId, caseId) {
  const L = f.looms?.[loomId];
  if (!L) return { error: 'That loom is no longer in the show.' };
  if (caseId && !(f.truck?.cases ?? []).some((k) => k.id === caseId)) return { error: 'That case is no longer in the show.' };
  L.caseId = caseId || null;
  syncLoomFields(f);
  log(f, 'loom', `${L.code}: case ${caseId ? caseLabel(f, caseId) : 'cleared'}`);
  return { ok: true };
}

/** Delete a loom that was never issued. Its cables get back the loom name and case they had before. */
export function deleteLoom(f, loomId) {
  const L = f.looms?.[loomId];
  if (!L) return { ok: true };
  if ((L.issued ?? []).length) return { error: `${L.code} has issued loom sheets and is kept. Remove its cables instead.` };
  delete f.looms[loomId];
  syncLoomFields(f);
  log(f, 'loom', `Deleted loom ${L.code}`);
  return { ok: true };
}

/**
 * Bring cable fields in line with looms, with the same field rules as the loom worksheet:
 * loom / loomId on members (loomBefore keeps the old text), case_id from the loom's case
 * (caseBefore / caseFromLoom so it can be given back). Also applies the XD rule: a loom that
 * holds one cable of a wall XD gets all of them. Returns the number of changes.
 */
export function syncLoomFields(f) {
  let n = 0;
  for (const L of loomList(f)) {
    const have = cableMembers(L).map((m) => m.ref.id).filter((id) => f.cables?.[id]);
    const want = expandXd(f, have).filter((id) => !loomOfCable(f, id) || loomOfCable(f, id).id === L.id);
    if (want.length > have.length) n += addMembers(f, L, want).length;
  }
  const owner = new Map();
  for (const L of loomList(f)) for (const m of cableMembers(L)) if (f.cables?.[m.ref.id] && !owner.has(m.ref.id)) owner.set(m.ref.id, L);
  for (const c of vals(f.cables)) {
    const back = (k, b) => {
      c[b] != null ? (c[k] = c[b]) : delete c[k];
      delete c[b];
    };
    const L = owner.get(c.id);
    if (L) {
      if (!c.loomId) {
        c.loomBefore = c.loom ?? null;
        n++;
      }
      if (c.loom !== L.code) (c.loom = L.code), n++;
      if (c.loomId !== L.id) (c.loomId = L.id), n++;
      if (L.caseId) {
        if (!c.caseFromLoom) c.caseBefore = c.case_id ?? null;
        if (c.case_id !== L.caseId) (c.case_id = L.caseId), n++;
        if (c.caseFromLoom !== L.id) (c.caseFromLoom = L.id), n++;
      } else if (c.caseFromLoom) {
        back('case_id', 'caseBefore');
        delete c.caseFromLoom;
        n++;
      }
    } else if (c.loomId) {
      const old = f.looms?.[c.loomId];
      if (!old || c.loom === old.code) back('loom', 'loomBefore');
      else delete c.loomBefore;
      delete c.loomId;
      if (c.caseFromLoom) (back('case_id', 'caseBefore'), delete c.caseFromLoom);
      n++;
    }
  }
  return n;
}

export function caseLabel(f, caseId) {
  const cs = f.truck?.cases ?? [];
  const k = cs.find((x) => x.id === caseId);
  if (!k) return '(missing case)';
  const same = cs.filter((x) => x.name === k.name);
  const base = k.code ? `${k.code} · ${k.name}` : k.name;
  return same.length > 1 && !k.code ? `${k.name} #${same.indexOf(k) + 1}` : base;
}

/** One row per loom for the builder. */
export function loomSummary(f) {
  return loomList(f).map((L) => {
    const ms = cableMembers(L).map((m) => ({ m, c: f.cables?.[m.ref.id] ?? null })).sort((a, b) => String(a.m.code ?? a.c?.cable_tag ?? '').localeCompare(String(b.m.code ?? b.c?.cable_tag ?? ''), undefined, { numeric: true }));
    const live = ms.filter((x) => x.c);
    const lens = live.map((x) => lengthFt(x.c)).filter((v) => v != null);
    const xds = [...new Set(live.map((x) => xdOf(f, x.c)).filter(Boolean))];
    const sigs = [...new Set(live.map((x) => x.c.signal_layer).filter(Boolean))];
    const scope = L.scope?.kind === 'rack' ? rackCode(f.racks?.[L.scope.rackId]) : L.scope?.kind === 'device' ? f.devices?.[L.scope.deviceId]?.label ?? '?' : L.scope?.kind === 'led' ? f.ledWalls?.[L.scope.wallId]?.name ?? 'Screen' : 'Show-wide';
    return {
      id: L.id, code: L.code, name: L.name, scope, members: ms, count: live.length, missing: ms.length - live.length,
      other: vals(L.members).length - ms.length, // breakouts / motors / spares the worksheet manages
      longest: lens.length ? Math.max(...lens) : null, noLength: live.length - lens.length, signals: sigs,
      caseId: L.caseId ?? null, caseLabel: L.caseId ? caseLabel(f, L.caseId) : null, xds: xds.map((id) => f.devices[id]?.label ?? id),
      issued: (L.issued ?? []).length, external: live.filter((x) => cableKind(f, x.c).kind === 'external').length,
    };
  });
}

/** Cables that could go in a loom: external, not LED-plan generated breakouts, not yet loomed. */
export function loomCandidates(f) {
  return vals(f.cables)
    .filter((c) => cableKind(f, c).kind === 'external' && !loomOfCable(f, c.id))
    .sort((a, b) => String(a.cable_tag).localeCompare(String(b.cable_tag), undefined, { numeric: true }));
}

/** XD rule findings for validation. */
export function xdFindings(f) {
  const out = [];
  for (const [xd, ids] of xdGroups(f)) {
    const dev = f.devices[xd];
    const looms = new Set(ids.map((id) => loomOfCable(f, id)?.id ?? null));
    const tags = (xs) => xs.map((id) => f.cables[id].cable_tag).join(', ');
    const real = [...looms].filter(Boolean);
    if (real.length > 1) out.push({ rule: 'xd-split', sev: 'blocking', title: `${dev.label}: data cables split across looms`, detail: `Wall-mounted XD cables are one loom per XD. ${tags(ids)} are in ${real.map((id) => f.looms[id].code).join(' and ')}.`, fix: 'Move them into one loom.', links: { cable: ids[0], device: xd } });
    if (real.length && looms.has(null)) out.push({ rule: 'xd-partial', sev: 'warning', title: `${dev.label}: only part of the XD is loomed`, detail: `${tags(ids.filter((id) => !loomOfCable(f, id)))} are not in the XD's loom.`, fix: 'Add them to the loom (Looms › Apply XD rule).', links: { cable: ids[0], device: xd } });
    const cases = new Set(ids.map((id) => f.cables[id].case_id ?? null));
    if (real.length === 1 && !looms.has(null) && cases.size > 1) out.push({ rule: 'xd-case', sev: 'warning', title: `${dev.label}: XD cables in different cases`, detail: `Cables of one XD loom travel in one case.`, fix: 'Set the case on the loom.', links: { cable: ids[0], device: xd } });
  }
  return out;
}

/** Apply the XD rule show-wide: every XD with one loomed cable gets the rest. Returns cables added. */
export function applyXdRule(f) {
  let added = 0;
  for (const [, ids] of xdGroups(f)) {
    const L = ids.map((id) => loomOfCable(f, id)).find(Boolean);
    if (!L) continue;
    const free = ids.filter((id) => !loomOfCable(f, id));
    if (free.length) added += addMembers(f, L, free).length;
  }
  syncLoomFields(f);
  if (added) log(f, 'loom', `XD rule: ${added} cable(s) joined their XD loom`);
  return added;
}

export { rackOfDevice };
