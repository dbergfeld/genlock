  // ---------- validation: category "utility" in the one validation service ----------
  var UT_RULES = {
    "util.owner": { v: 1, cat: "utility", name: "Shared infrastructure has one owning record and a group" },
    "util.supply": { v: 1, cat: "utility", name: "Every infrastructure group has a supply responsibility" },
    "util.service": { v: 1, cat: "utility", name: "Every infrastructure need from other departments is resolved" },
    "util.iface": { v: 1, cat: "utility", name: "Interfaces between infrastructure and the systems it serves are compatible" },
    "util.capacity": { v: 1, cat: "utility", name: "Documented capacity covers what is assigned" },
    "util.cable": { v: 1, cat: "utility", name: "Assigned infrastructure is cabled to what it serves" },
    "util.redundant": { v: 1, cat: "utility", name: "Declared redundant paths exist" },
    "util.recon": { v: 1, cat: "utility", name: "Accessories and support equipment are reconciled" },
    "util.transport": { v: 1, cat: "utility", name: "Infrastructure travels in a case, a rack or a named arrangement" },
    "util.icode": { v: 1, cat: "utility", name: "Inventory I-Codes are in the inventory catalog" },
    "util.verify": { v: 1, cat: "utility", name: "Physical verification is recorded" }
  };
  /** The kind of result, named the same everywhere in Utility & Support. */
  function utKind(r) {
    if (r.status === "pass" || r.status === "na") return "ok";
    if (r.rule === "util.verify") return "physical";
    if (r.status === "unverified" && !r.blocks) return "evidence";
    if (r.blocks) return "blocker";
    return "warning";
  }
  var UT_KIND = { blocker: ["Design blocker", "bad"], warning: ["Warning", "warn"], evidence: ["Missing engineering evidence", "info"], physical: ["Physical verification", "info"], ok: ["Pass", "ok"] };
  function utValidate(f, at) {
    const out = [];
    if (!utOn(f)) return { out };
    const mk = svMake(out, at);
    const groups = utGroups(f), reqs = utDiscover(f);
    const href = (tab, gid) => utHref(tab, gid);
    // ownership and grouping
    const loose = utLooseItems(f).filter((e) => e.kind !== "rack" && e.kind !== "case");
    if (loose.length) mk("util.owner", "loose", "warn", { text: `${loose.length} Utility & Support item${loose.length === 1 ? " is" : "s are"} not in an infrastructure group`, action: "Put each item in the group it belongs to (Equipment & Packages)", evidence: loose.slice(0, 8).map((e) => e.name), link: href("equipment") });
    for (const d of utDuplicates(f)) mk("util.owner", `dup:${d.other.id}`, "warn", { text: `${d.other.name} (${getDept(d.other.ownerDept)?.name ?? d.other.ownerDept}) duplicates ${d.util.name} in Utility & Support (${d.why}): it would be counted twice`, action: "Count it once: share the Utility record with that system", affected: { groups: [d.util.ownerSystem].filter(Boolean) }, link: href("equipment") });
    for (const s of groups) {
      const inf = utInfra(s), cat = utCatOf(s);
      const G = { groups: [s.id] };
      if (!cat) mk("util.owner", `cat:${s.id}`, "block", { text: `${s.name}: no infrastructure category`, action: "Choose one of the eight categories", affected: G, link: href("guide", s.id) });
      const sup = inf.scope?.supply;
      if (!sup || sup === "tbd") mk("util.supply", s.id, "block", { text: `${s.name}: supply responsibility ${sup === "tbd" ? "is To Be Determined" : "is not set"}`, action: "Say who supplies the group", affected: G, link: href("guide", s.id) });
      else if (sup !== "company" && !String(inf.scope?.provider ?? "").trim()) mk("util.supply", s.id, "warn", { text: `${s.name}: supplied by ${SUPPLY_SOURCES.find((x2) => x2.id === sup)?.name ?? sup} with no provider named`, action: "Name the provider and the handoff", affected: G, link: href("guide", s.id) });
      else mk("util.supply", s.id, "pass", { text: `${s.name}: ${SUPPLY_SOURCES.find((x2) => x2.id === sup)?.name ?? sup}${inf.scope?.provider ? ` \u00B7 ${inf.scope.provider}` : ""}`, affected: G });
      // capacity
      const cap = utCapacity(f, s.id, reqs);
      for (const r of cap.rows) {
        if (r.need <= 0) continue;
        if (r.state === "short") mk("util.capacity", `${s.id}:${r.k}`, "block", { text: `${s.name}: ${r.label} ${r.have} ${UT_EV_NAME[r.ev]?.toLowerCase() ?? ""}, ${r.need} needed`, action: "Add equipment or move some needs to another group", affected: G, evidence: [r.note].filter(Boolean), link: href("equipment", s.id), confidence: r.ev === "documented" ? "confirmed" : "planned" });
        else if (r.state === "missing") mk("util.capacity", `${s.id}:${r.k}`, "block", { text: `${s.name}: ${r.need} ${r.unit} needed and nothing in the group provides ${r.label.toLowerCase()}`, action: "Add the equipment that provides it", affected: G, link: href("equipment", s.id) });
        else if (r.state === "unknown") mk("util.capacity", `${s.id}:${r.k}`, "unverified", { blocks: false, text: `${s.name}: ${r.label} not documented (${UT_EV_NAME[r.ev] ?? r.ev}); ${r.need} ${r.unit} needed`, action: "Use a library unit with documented ports, or enter the capacity with its source", affected: G, evidence: [r.note].filter(Boolean), link: href("equipment", s.id) });
        else mk("util.capacity", `${s.id}:${r.k}`, "pass", { text: `${s.name}: ${r.label} ${r.have} for ${r.need}`, affected: G });
      }
      // accessories
      for (const a of utAccessories(f, s.id, reqs)) if (a.qty > 0) mk("util.recon", `${s.id}:${a.calcKey}`, "block", { text: `${s.name}: ${a.qty} \u00D7 ${a.name} needed (${a.why})`, action: "Generate the accessories (Guided Setup step 7)", affected: G, link: href("guide", s.id, "&step=acc") });
      // redundancy
      if (inf.redundancy === "dual") {
        for (const r of reqs.filter((x2) => x2.groupId === s.id && x2.from?.deviceId && (x2.svc === "network" || x2.svc === "power"))) {
          const d = f.devices?.[r.from.deviceId];
          let n = 0;
          if (r.svc === "power") n = new Set((d?.power?.feeds ?? []).map((fd) => fd.from || fd.circuit).filter(Boolean)).size;
          else { const ix = utCablesAt(f); const sw = new Set(); for (const p of utDevicePorts(f, d.id).filter(utNetPort)) for (const did of utReach(f, p.id, ix)) if (utIsSwitch(f, did)) sw.add(did); n = sw.size; }
          if (n < 2) mk("util.redundant", `${s.id}:${r.key}`, "block", { text: `${s.name} is dual path, but ${d?.label ?? r.from.label} has ${n} ${r.svc === "power" ? "independent feed" : "switch connection"}${n === 1 ? "" : "s"}`, action: r.svc === "power" ? "Give it an A and a B feed from different sources (Rack power)" : "Cable a second network port to a second switch", affected: { ...G, devices: [d?.id].filter(Boolean) }, link: href("connections", s.id) });
        }
      }
      // transport
      const items = utItems(f, s.id).filter((e) => e.supply === "company" && !e.legacy?.deviceId && !e.caseId && !String(e.transport?.notes ?? "").trim() && e.kind !== "rack" && e.kind !== "case");
      if (items.length) mk("util.transport", s.id, "warn", { text: `${s.name}: ${items.length} company item${items.length === 1 ? "" : "s"} with no case, rack or transport note`, action: "Assign a case, or note how they travel", affected: G, evidence: items.slice(0, 6).map((e) => e.name), link: href("transport", s.id) });
      // physical verification (never blocks design; required for release)
      const checks = utVerifyChecks(f, s.id), failed = checks.filter((c) => c.state === "fail"), openC = checks.filter((c) => c.state === "open");
      if (failed.length) mk("util.verify", `${s.id}:fail`, "block", { text: `${s.name}: ${failed.length} verification item${failed.length === 1 ? "" : "s"} failed (${failed[0].label})`, action: "Fix and retest", affected: G, link: href("review", s.id) });
      if (openC.length) mk("util.verify", `${s.id}:open`, "unverified", { blocks: false, noAck: true, text: `${s.name}: ${openC.length} of ${checks.length} verification item${checks.length === 1 ? "" : "s"} not done`, action: "Record each test or sign-off on site", affected: G, link: href("review", s.id) });
      else if (checks.length && !failed.length) mk("util.verify", `${s.id}:open`, "pass", { text: `${s.name}: all ${checks.length} verification items passed`, affected: G });
    }
    // needs from other departments
    for (const r of reqs) {
      const G = { groups: [r.groupId].filter(Boolean), devices: [r.from?.deviceId].filter(Boolean) };
      if (r.status === "open") mk("util.service", r.key, "block", { text: `${r.text}: not resolved`, action: "Associate existing infrastructure, add equipment, or record who provides it", evidence: [r.detail].filter(Boolean), affected: G, link: href("deps", null, `&req=${encodeURIComponent(r.key)}`) });
      else mk("util.service", r.key, "pass", { text: `${r.text}: ${r.status === "connected" ? `connected (${r.met?.label ?? ""})` : r.status === "assigned" ? `assigned${r.decision?.auto ? " automatically" : ""}` : r.status === "external" ? `provided by ${r.decision?.provider || "others"}` : `not applicable${r.decision?.reason ? ` (${r.decision.reason})` : ""}`}`, affected: G });
      if (r.status === "assigned" && (r.svc === "network" || r.svc === "power") && (r.ports?.length || r.from?.deviceId)) mk("util.cable", r.key, "warn", { text: `${r.text}: assigned to ${f.production.systems?.[r.groupId]?.name ?? "a group"} but not cabled or fed yet`, action: r.svc === "power" ? "Set the feed in Rack power, or cable its power input" : "Cable a network port to the group's switch", affected: G, link: href("connections", r.groupId) });
    }
    // needs that rest on undocumented ports or draw: one finding per group (or one for the unassigned), never a blocker
    const est = new Map();
    for (const r of reqs) if (r.evidence === "unknown" && r.status !== "na" && r.status !== "external") { const k = r.groupId ?? ""; const L = est.get(k) ?? []; L.push(r); est.set(k, L); }
    for (const [k, L] of est) mk("util.service", `ev:${k || "open"}`, "unverified", { blocks: false, text: `${k ? `${f.production.systems?.[k]?.name ?? "Group"}: ` : ""}${L.length} need${L.length === 1 ? " rests" : "s rest"} on units whose ports or power draw are not documented`, action: "Choose library models with documented ports and power in the owning departments", evidence: L.slice(0, 8).map((r) => r.text), affected: { groups: k ? [k] : [] } });
    // fiber ends
    for (const x2 of utFiberEnds(f)) {
      if (x2.state === "ok") continue;
      mk("util.iface", `fiber:${x2.cable.id}`, x2.state === "bad" ? "block" : "unverified", { blocks: x2.state === "bad", text: x2.text, action: x2.state === "bad" ? "Change the cable type or add a hybrid jumper" : "Set the cable type with its connectors", affected: { cables: [x2.cable.id] }, link: "#" + A().Ku("signal", "cables") });
    }
    // PoE class against the switch port that feeds it
    for (const r of reqs.filter((x2) => x2.svc === "poe" && x2.status === "assigned")) mk("util.iface", `poe:${r.key}`, "unverified", { blocks: false, text: `${r.text}: assigned, not yet cabled to a ${UT_POE_NAME[r.poe]} port`, action: "Cable it to a switch port that documents the class", affected: { devices: [r.from?.deviceId].filter(Boolean), groups: [r.groupId].filter(Boolean) } });
    // I-Codes against the catalog
    const C = utCatalog();
    if (C?.items?.length) {
      const known = new Set(C.items.map((x2) => x2.i));
      for (const e of Object.values(f.production.equipment ?? {})) if (e.ownerDept === UT_DEPT && !e.removed && e.rwRef?.icode && !known.has(e.rwRef.icode)) mk("util.icode", e.id, "warn", { text: `${e.name}: I-Code ${e.rwRef.icode} is not in the inventory catalog (${C.src === "snapshot" ? `snapshot of ${C.at}` : C.src})`, action: "Refresh the inventory or correct the I-Code", affected: { groups: [e.ownerSystem].filter(Boolean) } });
    }
    return { out };
  }

  // ---------- built-in infrastructure templates (versioned, in the shared template library) ----------
  // Lines name a model only where GENLOCK's library or inventory has it; everything else is "(model to choose)".
  // I-Codes are the inventory catalog's own codes (snapshot 2026-12-06); a code that is not in the loaded catalog is flagged.
  var UT_T = (name, qty, o = {}) => ({ name, qty, role: "primary", supply: "company", ...o });
  var UT_BUILTIN_DEF = [
    { id: "ut-foh-utility", name: "FOH Utility Package", description: "FOH position power, network edge, operator tables and protection for the video FOH.", groups: [
      { name: "FOH power", cat: "power", location: { from: "foh" }, items: [UT_T("Socapex (M) to 6x Edison (F) Breakout Cable 6'", 1, { icode: "10812", category: "Power" }), UT_T("Socapex 12/14 Cable 150'", 1, { icode: "10969", category: "Power" }), UT_T("Power Cord 3 Slot (NEMA 5-15 to IEC C13)", 6, { icode: "10948", role: "accessory", category: "Power" })] },
      { name: "FOH network", cat: "network", location: { from: "foh" }, items: [UT_T("NETGEAR M4250-26G4F-PoE+", 1, { profileId: "tpl-netgear-m4250-26g4f-poe-plus", category: "Network & Control" }), UT_T("Ethernet RJ45 Cat Cable 5'", 6, { icode: "10637", role: "support", category: "Network & Control" })] },
      { name: "FOH workstations", cat: "workstations", location: { from: "foh" }, items: [UT_T("Operator table (model to choose)", 2, { category: "Workstations" }), UT_T("Task light (model to choose)", 2, { role: "accessory", category: "Workstations" })] }] },
    { id: "ut-stage-video", name: "Stage Video Utility Package", description: "Stage-side power and network for video equipment, with cable protection.", groups: [
      { name: "Stage video power", cat: "power", location: { from: "upstage" }, items: [UT_T("Socapex (M) to 6x TRUE1 (F) Breakout Cable 6'", 2, { icode: "10813", category: "Power" }), UT_T("Socapex 12/14 Cable 100'", 2, { icode: "10966", category: "Power" }), UT_T("TRUE1 12/3 Cable 5'", 6, { icode: "10987", role: "support", category: "Power" })] },
      { name: "Stage network", cat: "network", location: { from: "upstage" }, items: [UT_T("NETGEAR M4250-26G4F-PoE+", 1, { profileId: "tpl-netgear-m4250-26g4f-poe-plus", category: "Network & Control" }), UT_T("etherCON Cat5e Shielded Cable 10'", 6, { icode: "10642", role: "support", category: "Network & Control" })] },
      { name: "Stage cable protection", cat: "physical", location: { from: "upstage" }, items: [UT_T("Cable ramp (model to choose)", 4, { category: "Physical Infrastructure" })] }] },
    { id: "ut-rxtx-backbone", name: "RX/TX Backbone Package", description: "Fiber backbone between FOH and Video world: trunk, couplers, jumpers and the testing kit it needs.", groups: [
      { name: "FOH \u2194 Video world backbone", cat: "transmission", location: { from: "foh", to: "videoWorld" }, redundancy: "", items: [UT_T("All Singlemode Fiber", 1, { icode: "14160", category: "Transmission", notes: "Choose the trunk length and strand count from inventory" }), UT_T("Fiber ST Coupler", 4, { icode: "13412", role: "accessory", category: "Transmission" }), UT_T("Fiber Singlemode Duplex LC to ST (Yellow) Cable 1m (3\u2019)", 4, { icode: "14966", role: "support", category: "Transmission" }), UT_T("Armored Fiber ST-LC Duplex Singlemode Cable 0.3m (1')", 4, { icode: "14620", role: "support", category: "Transmission" })] },
      { name: "Fiber testing", cat: "tools", items: [UT_T("Fiber inspection and cleaning kit (model to choose)", 1, { category: "Tools & Testing" }), UT_T("Optical power meter and light source (model to choose)", 1, { category: "Tools & Testing" })] }] },
    { id: "ut-ptz-network", name: "PTZ Network Package", description: "Network and PoE for robotic cameras. PoE class comes from the switch's port labels; the switch's PoE budget must be checked against its datasheet.", groups: [
      { name: "PTZ network", cat: "network", redundancy: "none", items: [UT_T("NETGEAR M4250-26G4F-PoE+", 1, { profileId: "tpl-netgear-m4250-26g4f-poe-plus", category: "Network & Control", notes: "PoE+ (802.3at) ports. A PTZ that needs PoE++ (802.3bt) needs a local supply or a PoE++ injector." }), UT_T("etherCON Cat5e Shielded Cable 10'", 4, { icode: "10642", role: "support", category: "Network & Control" })] }] },
    { id: "ut-camera-comms", name: "Camera Communications Package", description: "Intercom positions for operated cameras: beltpacks and headsets, counted from the camera chains.", groups: [
      { name: "Camera intercom", cat: "comms", items: [UT_T("Intercom beltpack (model to choose)", 2, { category: "Communications" }), UT_T("David Clark H8530 Dual Ear Headset 5Pin (M)", 2, { icode: "12273", role: "accessory", category: "Communications" }), UT_T("Panasonic CCU 4-Wire to RTS 2-Wire Adapter", 1, { icode: "12303", role: "accessory", category: "Communications" })] }] },
    { id: "ut-ve-toolkit", name: "Video Engineering Tool Kit", description: "Diagnostic, fiber maintenance, cable testing and labelling tools.", groups: [
      { name: "Video engineering tools", cat: "tools", standalone: true, items: [UT_T("Fiber inspection and cleaning kit (model to choose)", 1, { category: "Tools & Testing" }), UT_T("SDI / network cable tester (model to choose)", 1, { category: "Tools & Testing" }), UT_T("Label printer (model to choose)", 1, { category: "Tools & Testing" }), UT_T("Technician tool kit (model to choose)", 1, { category: "Tools & Testing" })] }] },
    { id: "ut-led-support", name: "LED Support Kit", description: "Spares and support for LED processing and distribution. Processor and XD models are chosen in Screens.", groups: [
      { name: "LED support spares", cat: "spares", standalone: true, items: [UT_T("Vinyl Weather Bag for Brompton XD 10G Fiber Box", 2, { icode: "15865C", category: "Spares & Consumables" }), UT_T("etherCON Cat5e Shielded Cable 10'", 4, { icode: "10642", role: "spare", category: "Spares & Consumables" }), UT_T("Lighting Safety Cable 30\"", 4, { icode: "13413", role: "spare", category: "Spares & Consumables" })] }] },
    { id: "ut-festival-interface", name: "Festival Interface Package", description: "Handoff to a festival or house system: power handoff, signal interface and the boundary between the two.", groups: [
      { name: "Festival power handoff", cat: "power", scope: { supply: "venue" }, boundary: "Venue/festival supplies the feeder to our distro; we provide everything downstream.", items: [UT_T("Camlock Feeder 4/0 5-Wire Tails (Set) 5'", 1, { icode: "10894", category: "Power" }), UT_T("Camlock Turnaround Male Package", 1, { icode: "18327-K", role: "accessory", category: "Power" }), UT_T("Camlock Turnaround Female Package", 1, { icode: "18328-K", role: "accessory", category: "Power" })] },
      { name: "Festival signal interface", cat: "transmission", location: { from: "videoWorld" }, boundary: "Festival video system receives program and IMAG feeds at our patch.", items: [UT_T("Interface patch panel (model to choose)", 1, { category: "Transmission" })] }] },
    { id: "ut-touring-spares", name: "Touring Spare Package", description: "Contingency equipment and consumables for a tour.", groups: [
      { name: "Touring spares", cat: "spares", standalone: true, items: [UT_T("Spare SDI jumpers (lengths to choose)", 1, { role: "spare", category: "Spares & Consumables" }), UT_T("Power Cord 3 Slot (NEMA 5-15 to IEC C13)", 4, { icode: "10948", role: "spare", category: "Spares & Consumables" }), UT_T("Gaffer tape (case)", 1, { role: "spare", category: "Spares & Consumables" })] },
      { name: "Touring utility cases", cat: "physical", standalone: true, items: [UT_T("20' Endless Loop Ratchet Strap (Black) 1\"", 4, { icode: "13377", category: "Physical Infrastructure" })] }] }
  ];
  var UT_BUILTIN = UT_BUILTIN_DEF.map((d) => {
    const groups = d.groups.map((g) => ({ name: g.name, type: UT_CAT[g.cat].types[0], settings: { infra: { cat: g.cat, scope: { supply: g.scope?.supply ?? "company", provider: "" }, location: { from: g.location?.from ?? null, to: g.location?.to ?? null }, ...g.redundancy !== void 0 ? { redundancy: g.redundancy } : {}, ...g.boundary ? { boundary: g.boundary } : {}, ...g.standalone ? { standalone: true } : {} } }, items: g.items.map((it) => ({ name: it.name, qty: it.qty, role: it.role, supply: it.supply, category: it.category ?? "", profileId: it.profileId ?? null, rwRef: it.icode ? { icode: it.icode } : null, notes: it.notes ?? "" })), transport: [], requirements: [] }));
    const items = groups.flatMap((g) => g.items);
    return { id: d.id, kind: "infra", builtin: true, name: d.name, version: 1, description: d.description, source: { show: "Built in", item: "GENLOCK", by: "" }, body: { groups, items, units: [], connections: [] }, requirements: items.map((it) => ({ name: it.name, qty: it.qty, role: it.role, supply: it.supply, profileId: it.profileId, icode: it.rwRef?.icode ?? null })), parameters: [], connections: 0, dependencies: [{ need: "department", value: UT_DEPT, label: "Utility & Support in the production scope" }], validation: UT_GT_VALIDATION, counts: { items: items.length, groups: groups.length }, refs: {}, history: [{ version: 1, at: "2026-12-21", by: "", note: "Built in", source: "GENLOCK" }], createdAt: "2026-12-21", updatedAt: "2026-12-21" };
  });
  var UT_GT_VALIDATION = ["Every group has a supply responsibility (util.supply)", "Every line has a supply source and an owning group (util.owner)", "I-Codes are in the inventory catalog (util.icode)", "Documented capacity covers assigned needs (util.capacity)", "Nothing is approved or verified on apply (approvals and tests start over)"];
  for (const T of UT_BUILTIN) T.validation = UT_GT_VALIDATION;

  /** Capture one or more groups as an infrastructure template body. Approvals, test results and show IDs are left out. */
  function utCapture(f, src = {}) {
    const ids = src.groupIds ?? (src.systemId ? [src.systemId] : []);
    const groups = ids.map((id) => f.production?.systems?.[id]).filter((s) => s && s.dept === UT_DEPT);
    if (!groups.length) throw new Error("Choose the infrastructure group(s) to save.");
    const reqs = utDiscover(f);
    const caseName = (id) => (f.truck?.cases ?? []).find((c) => c.id === id)?.name ?? "";
    const devIds = [];
    const body = { groups: groups.map((s) => {
      const items = utItems(f, s.id).filter((e) => e.origin !== "calculated" && e.kind !== "rack" && e.kind !== "case");
      for (const e of items) if (e.legacy?.deviceId) devIds.push(e.legacy.deviceId);
      const { approval, verified, ...inf } = utInfra(s);
      return { name: s.name, type: s.type, settings: { infra: resetVerification(clone(inf)) },
        items: items.filter((e) => !e.legacy?.deviceId).map((e) => ({ name: e.name, manufacturer: e.manufacturer ?? "", model: e.model ?? "", category: e.category ?? "", role: e.role ?? "primary", qty: qtyOf(e) || 1, profileId: e.profileId ?? null, supply: e.supply ?? "company", rwRef: e.rwRef?.icode ? { icode: e.rwRef.icode } : null, notes: e.notes ?? "", transport: e.caseId ? `Travels in ${caseName(e.caseId)}` : e.transport?.notes ?? "" })),
        requirements: reqs.filter((r) => r.groupId === s.id).map((r) => ({ svc: r.svc, text: r.text })) };
    }) };
    const U = devIds.length ? gtCaptureUnits(f, devIds) : { units: [], connections: [], external: [] };
    body.units = U.units; body.connections = U.connections; body.external = U.external;
    body.items = body.groups.flatMap((g) => g.items);
    return { body, source: groups.map((s) => s.name).join(", "), deps: [{ need: "department", value: UT_DEPT, label: "Utility & Support in the production scope" }] };
  }
  function utPlanTemplate(f, T) {
    const out = { adds: [], dupes: [], missing: [], warn: [], reuseable: {} };
    const b = T.body ?? {};
    if (!isActive(f, UT_DEPT)) out.missing.push({ need: "department", value: UT_DEPT, fix: "add-dept", text: "Utility & Support is not in the production scope; it will be added if you confirm." });
    const C = utCatalog(), known = new Set((C?.items ?? []).map((x2) => x2.i));
    for (const g of b.groups ?? []) {
      out.adds.push({ what: "system", text: `Infrastructure group \u00B7 ${g.name} \u00B7 ${UT_CAT[g.settings?.infra?.cat]?.name ?? "no category"}` });
      for (const it of g.items ?? []) {
        out.adds.push({ what: "item", text: `${it.qty ?? 1} \u00D7 ${it.name}${it.rwRef?.icode ? ` \u00B7 I-Code ${it.rwRef.icode}` : ""}${it.transport ? ` \u00B7 ${it.transport}` : ""}` });
        if (it.rwRef?.icode && known.size && !known.has(it.rwRef.icode)) out.warn.push(`${it.name}: I-Code ${it.rwRef.icode} is not in the loaded inventory catalog.`);
      }
      const same = utGroups(f).filter((s) => utCatOf(s) === g.settings?.infra?.cat);
      if (same.length) out.warn.push(`${UT_CAT[g.settings?.infra?.cat]?.name}: this show already has ${same.map((s) => s.name).join(", ")}. Applying adds another group; needs already assigned stay where they are.`);
    }
    for (const u of b.units ?? []) out.adds.push({ what: "unit", text: `${u.label} \u00B7 ${u.name || u.profileId}` });
    for (const c of b.connections ?? []) out.adds.push({ what: "cable", text: `${c.from.port} \u2192 ${c.to.port}${c.lengthFt ? ` \u00B7 ${c.lengthFt} ft planned` : ""}` });
    const prior = (f.templateInstances ?? []).filter((i) => i.templateId === T.id);
    if (prior.length) out.warn.push(`This template was already applied ${prior.length} time${prior.length === 1 ? "" : "s"}. Applying again adds a second set.`);
    return out;
  }
  /** Apply inside a commit: new groups and records with new IDs, planned status, approvals and verification empty. */
  function utApplyTemplate(x2, T, opts = {}) {
    if (!isActive(x2, UT_DEPT)) { if (opts.addDepts === false) throw new Error("Utility & Support is not in the scope; confirm adding it."); addDepartment(x2, UT_DEPT); }
    const b = T.body ?? {}, made = { units: [], cables: [], items: 0, system: null, groups: [], rack: null, loom: null, sections: 0 }, at = utNow();
    const C = utCatalog(), known = new Set((C?.items ?? []).map((y) => y.i));
    for (const g of b.groups ?? []) {
      const inf = resetVerification(clone(g.settings?.infra ?? {}));
      delete inf.approval; delete inf.verified;
      const s = utAddGroup(x2, { cat: inf.cat, name: g.name, supply: inf.scope?.supply ?? "company" });
      utSetInfra(x2, s.id, { ...inf, template: { id: T.id, v: T.version ?? 1, at, name: T.name }, refs: { ...inf.refs ?? {}, ...T.refs ?? {} } });
      s.origin = "template"; s.templateId = T.id;
      made.groups.push(s.id); made.system = made.system ?? s.id;
      for (const it of g.items ?? []) {
        const e = utAddRecord(x2, s.id, { name: it.name, manufacturer: it.manufacturer ?? "", model: it.model ?? "", category: it.category ?? "", role: it.role ?? "primary", qty: it.qty ?? 1, profileId: it.profileId ?? null, supply: it.supply ?? "company", notes: it.notes ?? "", origin: "template", templateId: T.id, status: "unconfirmed" });
        if (it.rwRef?.icode) e.rwRef = { icode: it.rwRef.icode, ...known.size && !known.has(it.rwRef.icode) ? { unverified: true } : {} };
        if (it.transport) e.transport = { notes: `Template: ${it.transport}` };
        made.items++;
      }
    }
    if ((b.units ?? []).length && made.groups[0]) {
      const r = gtApply0(x2, { ...T, kind: "ppu", body: { units: b.units, connections: b.connections ?? [], external: [] } }, { rackId: opts.rackId ?? null, reuse: opts.reuse ?? {} });
      for (const id of r.units ?? []) gtOwn(x2, id, UT_DEPT, made.groups[0]);
      made.units = r.units ?? []; made.cables = r.cables ?? [];
      const last = x2.templateInstances?.[x2.templateInstances.length - 1];
      if (last?.templateId === T.id) { last.kind = "infra"; last.scope = "infra"; }
    } else (x2.templateInstances ?? (x2.templateInstances = [])).push({ instance: uid(), templateId: T.id, name: T.name, v: T.version ?? 1, at, scope: "infra", kind: "infra", madeUnits: 0, madeCables: 0, reused: 0 });
    return made;
  }
  async function utSaveTemplate(f, groupIds, { name, note = "", asVersionOf = null, by = "", refs = {} } = {}) {
    const C = utCapture(f, { groupIds });
    const prev = asVersionOf ? GTS.list.find((x2) => x2.id === asVersionOf) : null;
    if (prev && prev.kind !== "infra") throw new Error("A new version must be an infrastructure template.");
    const v = prev ? (prev.version ?? 1) + 1 : 1, at = utNow();
    const T = { id: prev?.id ?? `gt-infra-${uid()}`, kind: "infra", name: String(name || prev?.name || `${C.source} package`).trim().slice(0, 120), version: v, description: prev?.description ?? "", source: { show: f.show?.name ?? "", item: C.source, by },
      requirements: gtRequirements(C.body), parameters: [], connections: (C.body.connections ?? []).length, dependencies: C.deps, validation: UT_GT_VALIDATION, body: resetVerification(C.body), counts: { ...gtCounts(C.body), groups: C.body.groups.length },
      refs: { trello: String(refs.trello ?? prev?.refs?.trello ?? "").trim(), notion: String(refs.notion ?? prev?.refs?.notion ?? "").trim() },
      history: [...prev?.history ?? [], { version: v, at, by, note: note || (prev ? "New version" : "Created"), source: `${f.show?.name ?? ""} \u00B7 ${C.source}` }], createdAt: prev?.createdAt ?? at, updatedAt: at };
    for (const k of ["trello", "notion"]) if (T.refs[k] && !/^https:\/\//.test(T.refs[k])) throw new Error(`The ${k === "trello" ? "Trello card" : "Notion page"} reference must be an https link.`);
    return gtPut(T);
  }

  // ---------- wiring into the existing services (same closure, same bindings) ----------
  Object.assign(SV_RULES, UT_RULES);
  if (!SV_CATS.some((c) => c[0] === "utility")) { SV_CATS.push(["utility", "Shared infrastructure (Utility & Support)"]); SV_CAT_NAME.utility = "Shared infrastructure (Utility & Support)"; }
  var gtApply0 = gtApply, gtPlan0 = gtPlan, gtCapture0 = gtCapture, gtSources0 = gtSources, useTemplates0 = useTemplates;
  gtApply = (x2, T, opts = {}) => T?.kind === "infra" && T.body?.groups ? utApplyTemplate(x2, T, opts) : gtApply0(x2, T, opts);
  gtPlan = (f, T, opts = {}) => T?.kind === "infra" && T.body?.groups ? utPlanTemplate(f, T, opts) : gtPlan0(f, T, opts);
  gtCapture = (f, kind, src) => kind === "infra" ? utCapture(f, src) : gtCapture0(f, kind, src);
  gtSources = (f, kind) => kind === "infra" ? utGroups(f).map((s) => [s.id, `${s.name} \u00B7 ${UT_CAT[utCatOf(s)]?.name ?? "no category"}`]) : gtSources0(f, kind);
  useTemplates = () => { const S = useTemplates0(); const have = new Set(S.list.map((x2) => x2.id)); return { ...S, list: [...S.list, ...UT_BUILTIN.filter((x2) => !have.has(x2.id))] }; };
  if (!GT_KINDS.some((k) => k[0] === "infra")) GT_KINDS.splice(GT_KINDS.findIndex((k) => k[0] === "kit"), 0, ["infra", "Infrastructure package", "Utility & Support groups: equipment with I-Codes, accessories, connection requirements and transport, with optional Trello and Notion references"]);
  GT_VALIDATION.infra = UT_GT_VALIDATION;
  GT_KIND_OF_SEC.additional = "infra";
  var runValidation0 = runValidation;
  runValidation = (file, ctx = {}) => {
    const V = runValidation0(file, ctx);
    if (!V || V.partial || V.__ut) return V;
    let U;
    try { U = svOnce(file.show?.id ?? "show", "utility", [file.ports, file.cables, file.devices, file.racks, file.truck, file.gearProfiles, file.patchPanels, file.production?.equipment, file.production?.systems, file.production?.utility, file.production?.departments, file.production?.lifecycle], () => utValidate(file, V.at)); }
    catch (e) { console.error("GENLOCK system review: utility", e); U = { out: [{ id: "engine:utility", rule: "engine", ruleVersion: 1, ruleName: "Validation ran", cat: "utility", status: "unverified", severity: "major", blocks: true, confidence: "unknown", affected: { devices: [], ports: [], cables: [], walls: [], circuits: [], boundaries: [] }, evidence: [], text: `Utility & Support could not be evaluated (${e?.message ?? e}). Nothing in it is treated as passing.`, action: "", link: null, noAck: true, at: V.at, sig: "engine" }] }; }
    const acks = file.production?.validation?.acks ?? {};
    const mine = U.out.map((r) => { const a = acks[r.id]; if (!a) return r; const live = a.sig === r.sig && !r.noAck && (r.status === "warn" || r.status === "unverified" && !r.blocks); return { ...r, ack: a, acked: live, stale: !live }; });
    for (const r of mine) if (!Object.getOwnPropertyDescriptor(r, "rev")) Object.defineProperty(r, "rev", { get: () => V.rev, enumerable: false, configurable: true });
    V.results = [...V.results, ...mine];
    V.cats = svSummary(V.results);
    V.__ut = true;
    return V;
  };
  var issueSections0 = issueSections;
  issueSections = (file, a) => /^val-(util\.|more-utility)/.test(String(a?.id ?? "")) ? ["additional"] : issueSections0(file, a);
  var sectionRequirements0 = sectionRequirements;
  sectionRequirements = (file, sec, ctx = {}) => {
    const out2 = sectionRequirements0(file, sec, ctx);
    if (sec?.id !== "additional" || !isActive(file, UT_DEPT)) return out2;
    let mine = [];
    try { mine = utSectionReqs(file); } catch (e) { console.error("GENLOCK section requirements: utility", e); mine = [R("util:error", "Utility & Support could not be checked, so the section cannot be confirmed", false, { dept: UT_DEPT })]; }
    const at = out2.findIndex((r) => /^block:|:blocking$/.test(r.id));
    return at < 0 ? [...out2, ...mine] : [...out2.slice(0, at), ...mine, ...out2.slice(at)];
  };
  try {
    const after0 = shared_exports.afterCommit;
    shared_exports.afterCommit = (base, next) => { const n = after0(base, next); try { return utAfterCommit(base, n); } catch (e) { console.error("GENLOCK utility propagation", e); return n; } };
  } catch (e) { console.error("GENLOCK utility hook", e); }
