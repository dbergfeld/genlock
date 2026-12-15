// Screen-mounted gear goes to its own screen; imported quote lines become equipment records with their I-Codes.
// Quote rows themselves are never changed. Everything made here has origin "quote" and can be removed in one step.

import { now, isActive, addSystem, systemsOf, log } from './model.js';
import { makeItem } from './equipment.js';
import { suggestDept } from './registry.js';

function wallOfDevice(file, d) {
  if (!d || d.rack?.rackId) return null;
  const ports = file.ports ?? {};
  const walls = new Set();
  for (const c of Object.values(file.cables ?? {})) {
    const m = /^led:([^:]+):/.exec(String(c.origin ?? ""));
    if (!m) continue;
    if (ports[c.source_port_id]?.deviceId === d.id || ports[c.destination_port_id]?.deviceId === d.id) walls.add(m[1]);
    if (walls.size > 1) return null;
  }
  return walls.size === 1 ? [...walls][0] : null;
}
export function assignWallDevices(file) {
  const p = file.production;
  if (!p || !isActive(file, "screens")) return 0;
  const screens = systemsOf(file, "screens");
  const byWall = new Map(screens.filter((s) => s.links?.ledWallId).map((s) => [s.links.ledWallId, s]));
  const shared = screens.find((s) => s.type === "shared");
  let n = 0;
  for (const e of Object.values(p.equipment)) {
    if (e.ownerDept !== "screens" || !e.legacy?.deviceId || e.removed) continue;
    if (e.ownerSystem && (!shared || e.ownerSystem !== shared.id)) continue;
    const wid = wallOfDevice(file, file.devices?.[e.legacy.deviceId]);
    const sys = wid ? byWall.get(wid) : null;
    if (!sys) continue;
    e.ownerSystem = sys.id;
    n++;
  }
  if (n) log(file, "assign-wall-devices", String(n));
  return n;
}
var QL_SYN = { receiver: "rx", transmitter: "tx", fibre: "fiber" };
function qlTokens(s) {
  const t = String(s ?? "").toLowerCase().replace(/[×]/g, "x").replace(/(\d)\s+ru\b/g, "$1ru").replace(/[^a-z0-9+.-]+/g, " ").split(" ").map((x) => x.replace(/^[.+-]+|[.+-]+$/g, "")).filter((x) => x.length > 1 || /\d/.test(x));
  return new Set(t.map((x) => QL_SYN[x] ?? x));
}
function qlScore(a, b) {
  let score = 0;
  let shared = 0;
  for (const t of a) {
    if (!b.has(t)) continue;
    shared++;
    score += /\d/.test(t) && /[a-z]/.test(t) ? 3 : 1;
  }
  return shared >= 2 ? score : 0;
}
function quoteDept(file, q) {
  const rows = q.rows ?? [];
  const title = `${q.meta?.title ?? ""} ${q.source?.name ?? ""}`;
  if (/rigging/i.test(title) && !/\bled\b/i.test(title)) return "rigging";
  const led = rows.filter((r) => /led/i.test(r.type ?? "")).length;
  if (led || /\bled\b|screen|video wall/i.test(title)) return "screens";
  return suggestDept(title) ?? null;
}
export function quoteTarget(file, q, sysName) {
  const dept = quoteDept(file, q);
  const name = String(sysName ?? "").trim();
  const screens = isActive(file, "screens") ? systemsOf(file, "screens") : [];
  const walls = screens.filter((s) => s.type !== "shared");
  const exact = walls.find((s) => s.name.toLowerCase() === name.toLowerCase());
  if (exact) return { dept: "screens", systems: [exact], how: "name" };
  if (dept === "screens" && walls.length) {
    if (/side|i-?mag|wing/i.test(name)) {
      const side = walls.filter((s) => /i-?mag|side|wing|\bsl\b|\bsr\b|left|right/i.test(s.name));
      if (side.length) return { dept: "screens", systems: side, how: "side screens" };
    }
    const shared = screens.find((s) => s.type === "shared");
    if (shared) return { dept: "screens", systems: [shared], how: "show-level" };
    return { dept: "screens", systems: [], how: "show-level", makeShared: true };
  }
  if (dept && dept !== "screens" && isActive(file, dept)) {
    const sys = systemsOf(file, dept);
    const hit = sys.find((s) => s.name.toLowerCase() === name.toLowerCase()) ?? sys[0];
    if (hit) return { dept, systems: [hit], how: hit.name.toLowerCase() === name.toLowerCase() ? "name" : "department" };
  }
  return null;
}
function qlRole(r, top, dept) {
  const text = `${r.type ?? ""} ${r.category ?? ""} ${r.description ?? ""}`;
  if (r.spare) return "spare";
  if (/\bcases?\b|cadd(y|ys|ies)|doll(y|ies)|\bcart\b|\btrunk\b|slam lid|road ?case/i.test(text)) return "case";
  if (/\bcable|socapex|\bsoca\b|ethercon|feeder|camlock|jumper|breakout|power cord|\b2fer\b|coupler/i.test(text)) return "support";
  if (!top) return "accessory";
  if (dept === "screens" && /rigging|hanging|shackle|wire rope|chain|turnbuckle|clamp/i.test(text)) return "support";
  return "primary";
}
export function linkQuotes(file, { at = now() } = {}) {
  const p = file.production;
  const quotes = Object.values(file.quoteImports ?? {}).filter((q) => (q.rows ?? []).length);
  const report = { at, quotes: quotes.length, linked: 0, added: 0, updated: 0, unmatched: 0, lines: 0 };
  if (!p || !quotes.length) return report;
  const used = new Map();
  const take = (r) => used.set(r.id, (used.get(r.id) ?? 0) + 1);
  const left = (r) => (Number(r.qty) || 0) - (used.get(r.id) ?? 0);
  const allRows = quotes.flatMap((q) => (q.rows ?? []).map((r) => ({ q: q, r, tok: qlTokens(r.description) })));
  const byId = new Map(allRows.map((x) => [x.r.id, x]));
  for (const e of Object.values(p.equipment)) if (e.rwRef?.rowId && byId.has(e.rwRef.rowId) && e.origin !== "quote") take(byId.get(e.rwRef.rowId).r);
  // 1. gear already in the show (racks, processors, distribution) takes the I-Code of the quote line it matches
  for (const e of Object.values(p.equipment)) {
    if (e.removed || e.origin === "quote" || e.rwRef?.icode || e.rwRef?.quote || !e.legacy?.deviceId) continue;
    const d = file.devices?.[e.legacy.deviceId];
    const g = file.gearProfiles?.[e.profileId] ?? {};
    const tok = qlTokens(`${g.name ?? ""} ${g.model ?? ""} ${d?.label ?? e.name ?? ""}`);
    const cands = allRows.map((x) => ({ ...x, s: qlScore(tok, x.tok) })).filter((x) => x.s >= 4 && x.r.role !== "container").sort((a, b) => b.s - a.s || Number(!!a.r.spare) - Number(!!b.r.spare) || a.tok.size - b.tok.size || (a.r.seq ?? 0) - (b.r.seq ?? 0));
    if (!cands.length) continue;
    const best = cands[0].s;
    const top = cands.filter((x) => x.s === best);
    const codes = new Set(top.filter((x) => x.tok.size === top[0].tok.size).map((x) => x.r.code || x.r.description));
    if (codes.size > 1) continue;
    const code = top[0].r.code || top[0].r.description;
    const pick = cands.find((x) => (x.r.code || x.r.description) === code && left(x.r) > 0);
    if (!pick) continue;
    take(pick.r);
    e.rwRef = { ...pick.r.code ? { icode: pick.r.code } : {}, quote: pick.q.quoteNo ?? pick.q.id, rowId: pick.r.id, auto: true };
    report.linked++;
  }
  // 2. every remaining top-level line and its direct parts become equipment on the system the quote section maps to
  const existing = new Map(Object.values(p.equipment).filter((e) => e.quoteKey).map((e) => [e.quoteKey, e]));
  const agg = new Map();
  for (const { q: q, r } of allRows) {
    const parent = r.parentId ? byId.get(r.parentId)?.r : null;
    if (parent?.parentId) continue;
    if (parent?.role === "container") continue;
    const qty = left(r);
    report.lines++;
    if (qty <= 0) continue;
    let T = quoteTarget(file, q, r.system || r.section);
    if (T?.makeShared) {
      const s = addSystem(file, "screens", { name: "Shared screen equipment", type: "shared", origin: "migration" });
      T = { ...T, systems: [s] };
    }
    if (!T || !T.systems.length) {
      report.unmatched++;
      continue;
    }
    const role = qlRole(r, !parent, T.dept);
    const key = `${q.quoteNo ?? q.id}|${T.systems.map((s) => s.id).join("+")}|${r.code || r.description}|${role}`;
    const a = agg.get(key) ?? { q: q, T, role, rows: [], qty: 0, r };
    a.rows.push(r.id);
    a.qty += qty;
    agg.set(key, a);
  }
  for (const [key, a] of agg) {
    const had = existing.get(key);
    if (had) {
      if (!had.removed && had.status !== "confirmed" && !had.override && had.qty !== a.qty) {
        had.qty = a.qty;
        had.updatedAt = at;
        report.updated++;
      }
      continue;
    }
    const [first, ...rest] = a.T.systems;
    const sec = a.r.section && a.r.section !== a.r.system ? ` › ${a.r.section}` : "";
    const e = makeItem({
      name: a.r.description,
      category: a.r.category || a.r.type || "",
      role: a.role,
      qty: a.qty,
      ownerDept: a.T.dept,
      ownerSystem: first.id,
      associated: rest.map((s) => ({ dept: a.T.dept, systemId: s.id })),
      supply: "company",
      origin: "quote",
      status: "unconfirmed",
      rwRef: { ...a.r.code ? { icode: a.r.code } : {}, quote: a.q.quoteNo ?? a.q.id, rowId: a.rows[0], rows: a.rows },
      notes: `Quote ${a.q.quoteNo ?? ""} · ${a.r.system || a.r.section || ""}${sec}${rest.length ? ` · shared by ${a.T.systems.map((s) => s.name).join(" and ")}` : ""}`
    });
    e.quoteKey = key;
    p.equipment[e.id] = e;
    report.added++;
  }
  p.quoteLink = report;
  log(file, "link-quotes", `${report.linked} linked · ${report.added} added · ${report.unmatched} unmatched`);
  return report;
}
export function unlinkQuotes(file) {
  const p = file.production;
  if (!p) return { removed: 0, kept: 0, unlinked: 0 };
  const out = { removed: 0, kept: 0, unlinked: 0 };
  for (const [id, e] of Object.entries(p.equipment)) {
    if (e.origin === "quote") {
      if (e.status === "confirmed" || e.caseId) {
        out.kept++;
        continue;
      }
      delete p.equipment[id];
      for (const [k, a] of Object.entries(p.allocations ?? {})) if (a.equipmentId === id) delete p.allocations[k];
      out.removed++;
    } else if (e.rwRef?.auto && e.status !== "confirmed") {
      e.rwRef = null;
      out.unlinked++;
    }
  }
  delete p.quoteLink;
  log(file, "unlink-quotes", `${out.removed} removed · ${out.unlinked} unlinked`);
  return out;
}
