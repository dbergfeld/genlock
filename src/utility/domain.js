  // ===================== Utility & Support: the production's shared infrastructure =====================
  // Injected into the production layer's main closure by tools/apply-utility.mjs (source: src/utility/).
  // Groups are the department's systems (dept "additional", same records as before). Equipment stays one record in
  // production.equipment; dependent systems are listed on that record (associated[]) and never copied.
  // Requirements are worked out from the show's own records every time they are read. The only things stored are the
  // decisions a person makes (production.utility.reqs), each group's settings (systems[id].settings.infra) and approvals.
  // Nothing here invents a capacity, quantity or specification: capacity comes from library port lists, records a
  // person entered with a source, or it is reported as missing evidence.

  var UT_DEPT = "additional";
  var UT_CATS = [
    { id: "transmission", name: "Transmission", short: "TX", color: "#38BDF8", blurb: "FOH-to-stage fiber, RX/TX racks, trunk cables, breakout assemblies and shared signal interfaces", types: ["transmission", "stage-rxtx", "foh-rxtx", "fiber", "conversion", "reference", "patch"], kinds: ["patch", "conv", "sync", "da", "minibox"], kw: /fib(er|re)|optical ?con|\btac\b|trunk|rx ?\/ ?tx|breakout|coupler|snake|patch (panel|bay)|converter|\bst\b.*\blc\b|\blc\b|singlemode|multimode|\bsm\b|\bmm\b|reference|sync gen|tri-?level/i,
      tools: [["Patch panels", "racks", "patch-panels"], ["Loom plan", "racks", "loom-plan"], ["System map", "production", "system-map"], ["Cable schedule", "signal", "cables"]] },
    { id: "power", name: "Power", short: "PWR", color: "#F59E0B", blurb: "Shared distribution, PDUs, UPS equipment, feeders, breakouts and external power handoffs", types: ["power", "ups"], kinds: ["pdu", "ups", "distro"], kw: /power|distro|\bpdu\b|\bups\b|socapex|\bsoca\b|camlock|feeder|powercon|true ?1|edison|\bc1[34]\b|\bc2[01]\b|break-?in|breakout|stringer|cube/i,
      tools: [["Show power", "production", "power"], ["Rack power (rack builder)", "racks", "engineering"], ["LED power plan", "led", "power-plan"]] },
    { id: "network", name: "Network & Control", short: "NET", color: "#22C55E", blurb: "Switches, PoE, SFPs, network trunks, patching and control infrastructure", types: ["network"], kinds: ["netsw", "switch"], kw: /network|switch(?!er)|\bpoe\b|\bsfp|ethernet|ethercon|\bcat ?[56]a?\b|\brj ?45\b|access point|firewall|vlan|wifi/i,
      tools: [["Rack network & IP plan", "racks", "engineering"], ["System map", "production", "system-map"], ["Cable schedule", "signal", "cables"]] },
    { id: "comms", name: "Communications", short: "COM", color: "#A78BFA", blurb: "Intercom systems, beltpacks, headsets, keypanels and departmental interfaces", types: ["comms"], kinds: ["comms", "beltpack"], kw: /intercom|beltpack|belt pack|headset|key ?panel|\bcomms?\b|clear-?com|\brts\b|riedel|freespeak|bolero|party ?line|2-?wire|4-?wire/i,
      tools: [["System map", "production", "system-map"], ["Camera chains", "production", "cameras"]] },
    { id: "workstations", name: "Workstations", short: "WS", color: "#F472B6", blurb: "Furniture, mounting, operator support, KVM, lighting and workstation accessories", types: ["workstation", "furniture"], kinds: ["pc", "controller"], kw: /table|desk|chair|workstation|\bkvm\b|monitor (arm|mount)|task light|little ?lite|furniture|operator position|riser/i,
      tools: [["Venue", "venue", null], ["Rack builder", "racks", "builder"]] },
    { id: "tools", name: "Tools & Testing", short: "TST", color: "#EF4444", blurb: "Diagnostic equipment, fiber maintenance, cable testing, labeling and technician tools", types: ["test", "tools"], kinds: ["scope"], kw: /tool|tester|\btest\b|scope|meter|otdr|clean(er|ing)|inspect|label(l?er)?|crimp|multimeter|waveform|light source|one-?click|cletop/i,
      tools: [["Equipment library", "production", "equipment-library"], ["Exports & labels", "production", "exports"]] },
    { id: "spares", name: "Spares & Consumables", short: "SPR", color: "#94A3B8", blurb: "Contingency equipment, replacement components and consumable supplies", types: ["spares", "consumables"], kinds: [], kw: /spare|consumable|gaffer|\btape\b|batter(y|ies)|zip ?tie|velcro|expendable|replacement/i,
      tools: [["Equipment", "production", "equipment"], ["Connections & Cables", "production", "cabling"]] },
    { id: "physical", name: "Physical Infrastructure", short: "PHY", color: "#D4B483", blurb: "Carts, cable protection, weather protection, equipment staging and utility cases", types: ["physical", "field"], kinds: ["shelf", "drawer"], kw: /\bcart\b|ramp|cable protect|yellow ?jacket|weather|rain|tarp|staging|utility case|dolly|\btent\b|ratchet strap|cover/i,
      tools: [["Truck pack", "truck", null], ["Venue", "venue", null]] }
  ];
  var UT_CAT = Object.fromEntries(UT_CATS.map((c) => [c.id, c]));
  var UT_TYPE_CAT = Object.fromEntries(UT_CATS.flatMap((c) => c.types.map((t) => [t, c.id])));
  var UT_SVC = { network: "Network", poe: "PoE power", power: "Power", control: "Control", transmission: "Transmission", comms: "Communications position", workstation: "Operator workstation", tools: "Tools & testing", spares: "Spares" };
  var UT_SVC_CAT = { network: "network", poe: "network", control: "network", power: "power", transmission: "transmission", comms: "comms", workstation: "workstations", tools: "tools", spares: "spares" };
  var UT_AREA = { foh: "foh", houseLeft: "foh", houseRight: "foh", upstage: "stage", stageLeft: "stage", stageRight: "stage", pit: "stage", downstage: "stage", dimmerBeach: "stage", monitorWorld: "stage", videoWorld: "vw" };
  var UT_AREA_NAME = { foh: "FOH", stage: "Stage", vw: "Video world" };
  var UT_REDUNDANCY = [["", "Not decided"], ["none", "Single path (no redundancy)"], ["dual", "Dual path (A/B)"], ["spare", "Hot spare on site"]];
  var UT_STEPS = [
    ["type", "Infrastructure type or template"],
    ["scope", "Scope and supply responsibility"],
    ["deps", "Dependent production systems"],
    ["place", "Locations and interface boundaries"],
    ["equip", "Equipment and capacity"],
    ["conn", "Connections, cables and redundancy"],
    ["acc", "Accessories, tools and support"],
    ["transport", "Cases, supply and transport"],
    ["design", "Engineering findings and design confirmation"],
    ["release", "Physical verification and release"]
  ];
  var UT_MANUAL_CHECKS = {
    transmission: [["continuity", "Every trunk and breakout tested end to end on site"], ["labels", "Trunk ends and patch positions labelled to the schedule"]],
    power: [["handoff", "Supply handoff confirmed with the provider (voltage, phase, connector)"], ["energised", "Distribution energised and checked by a qualified electrician"]],
    network: [["config", "Switch configuration loaded and saved"], ["links", "Every planned link shows link and the right speed"]],
    comms: [["positions", "Every position tested: talk, listen and call"], ["interfaces", "Departmental interfaces (2-wire/4-wire, camera intercom) tested"]],
    workstations: [["built", "Positions built, powered and lit"], ["kvm", "KVM / extenders reach their machines"]],
    tools: [["inventory", "Kit inventoried against the list"], ["calibration", "Test instruments within calibration or self-test passed"]],
    spares: [["inventory", "Spares and consumables counted against the list"]],
    physical: [["staged", "Carts, protection and cases staged and labelled"], ["weather", "Weather protection fitted where the plan needs it"]]
  };
  var UT_NONPOWER = /^(cable|conn|patch|shelf|blank|drawer|cablemgr|lacing|vent|frame|tile|xd|wall|breakout|homerun|beltpack|card|buttons)$/;
  var UT_INFRA_KINDS = /^(netsw|switch|distro|pdu|ups|patch|comms|beltpack|cable|conn|shelf|blank|drawer|cablemgr|lacing|vent)$/;

  // registry: the department keeps its id and types; it gains one generic type per category
  try {
    const D0 = getDept(UT_DEPT);
    const add = [["transmission", "Transmission backbone"], ["workstation", "Operator workstations"], ["consumables", "Consumables"], ["physical", "Physical infrastructure"]];
    for (const [id, name] of add) if (!D0.systemTypes.some((t) => t.id === id)) D0.systemTypes.push({ id, name });
    for (const c of ["Transmission", "Network & Control", "Communications", "Workstations", "Tools & Testing", "Spares & Consumables", "Physical Infrastructure"]) if (!D0.equipmentCategories.includes(c)) D0.equipmentCategories.push(c);
  } catch (e) { console.error("GENLOCK utility registry", e); }

  // ---------- basic reads ----------
  var utNow = () => new Date().toISOString();
  var utLib = () => { try { return A().gearLibrary() ?? []; } catch { return []; } };
  function utProfile(f, pid) { if (!pid) return null; return f.gearProfiles?.[pid] ?? utLib().find((g) => g.id === pid) ?? null; }
  function utOn(f) { try { return !!f?.production && isActive(f, UT_DEPT); } catch { return false; } }
  function utGroups(f) { return f?.production ? systemsOf(f, UT_DEPT).filter((s) => s.type !== "shared" && !s.archived) : []; }
  function utCatOf(s) { const c = s?.settings?.infra?.cat; return c && UT_CAT[c] ? c : UT_TYPE_CAT[s?.type] ?? null; }
  function utInfra(s) { return s?.settings?.infra ?? {}; }
  function utItems(f, gid) { return Object.values(f.production?.equipment ?? {}).filter((e) => e.ownerSystem === gid && !e.removed && !e.archived); }
  function utLooseItems(f) { return Object.values(f.production?.equipment ?? {}).filter((e) => e.ownerDept === UT_DEPT && !e.ownerSystem && !e.removed && !e.archived); }
  function utRecordOfDevice(f, did) { const d = f.devices?.[did]; const eq = f.production?.equipment ?? {}; return (d?.equipmentId && eq[d.equipmentId]) || Object.values(eq).find((e) => e.legacy?.deviceId === did && !e.removed) || null; }
  function utGroupOfDevice(f, did) {
    const e = utRecordOfDevice(f, did);
    if (e?.ownerDept === UT_DEPT && e.ownerSystem) return e.ownerSystem;
    if (e && e.ownerDept !== UT_DEPT && e.ownerDept !== OWNER_SHARED && e.ownerDept !== OWNER_UNASSIGNED) return null;
    const d = f.devices?.[did], rid = d?.rack?.rackId;
    if (!rid) return null;
    const re = Object.values(f.production?.equipment ?? {}).find((x2) => x2.kind === "rack" && x2.legacy?.rackId === rid && !x2.removed);
    return re?.ownerDept === UT_DEPT && re.ownerSystem ? re.ownerSystem : null;
  }
  function utGroupDevices(f, gid) { return Object.values(f.devices ?? {}).filter((d) => utGroupOfDevice(f, d.id) === gid); }
  function utZone(f, d) { if (!d) return null; const r = d.rack?.rackId ? f.racks?.[d.rack.rackId] : null; return r?.zone ?? d.zone ?? null; }
  var utArea = (z) => UT_AREA[z] ?? null;
  function utPosArea(text) { const t = String(text ?? ""); if (/foh|front of house|house|mix/i.test(t)) return "foh"; if (/pit|stage|drum|key|riser|upstage|wing|sl\b|sr\b/i.test(t)) return "stage"; if (/video ?world|ppu|vw\b/i.test(t)) return "vw"; return null; }
  function utOwnerOfDevice(f, d) {
    const e = utRecordOfDevice(f, d.id);
    if (e && e.ownerDept && e.ownerDept !== OWNER_UNASSIGNED) return { dept: e.ownerDept, systemId: e.ownerSystem ?? null };
    for (const s of camChains(f)) { const c = s.settings?.chain ?? {}; if (s.links?.cameraDeviceId === d.id || c.ccuDeviceId === d.id || c.ptzDeviceId === d.id || c.rcpDeviceId === d.id) return { dept: "cameras", systemId: s.id }; }
    let o = null;
    try { o = deviceOwner(f, d); } catch {}
    return { dept: o ?? OWNER_UNASSIGNED, systemId: null };
  }
  function utSysName(f, ref) { const s = ref?.systemId ? f.production?.systems?.[ref.systemId] : null; const dn = ref?.dept === UT_DEPT ? "Utility & Support" : ref?.dept === OWNER_SHARED ? "Shared" : getDept(ref?.dept)?.name ?? ref?.dept ?? ""; return s ? `${dn} \u00B7 ${s.name}` : dn; }

  // ---------- ports and evidence ----------
  var utNetPort = (p) => !!p && !/smpte|lemo|\b311\b|optical ?con|triax/i.test(`${p.connector ?? ""} ${p.label ?? ""}`) && (((p.signal === "NETWORK" || p.signal === "CONTROL") && p.dir === "bidi") || /\b(q?sfp\+?|sfp28)\b/i.test(p.connector ?? ""));
  var utPoeClass = (s) => /poe\+\+|802\.3bt/i.test(s ?? "") ? 3 : /poe\+|802\.3at/i.test(s ?? "") ? 2 : /\bpoe\b|802\.3af/i.test(s ?? "") ? 1 : 0;
  var UT_POE_NAME = { 1: "PoE (802.3af)", 2: "PoE+ (802.3at)", 3: "PoE++ (802.3bt)" };
  function utProfileNetPorts(g) {
    if (!g?.ports) return [];
    const P = g.ports, net = (P.net ?? []).slice();
    for (const s of [...P.ins ?? [], ...P.outs ?? []]) if (/\b(lan|ethernet|gbe|management|mgmt|network)\b/i.test(s) && !/^port [a-d] /i.test(s)) net.push(s);
    const L = net.filter((s) => !/smpte|lemo|\b311\b|optical ?con|triax/i.test(s));
    if (g.kind === "ledproc") return L.filter((s) => /mgmt|management|control|rj ?45/i.test(s));
    return L;
  }
  /** How well a library record documents a field: documented (manufacturer), estimated, or unknown. */
  function utEvidence(g, field = "ports") {
    const v = g?.verify?.f?.[field];
    if (v === "mfr") return "documented";
    if (v === "inc" || v === "est") return "estimated";
    if (!g) return "unknown";
    return v ? "unknown" : g.est === false ? "estimated" : "unknown";
  }
  var UT_EV_NAME = { documented: "Documented (manufacturer)", estimated: "Estimated", unknown: "Not documented", entered: "Entered with a source" };
  function utDevicePorts(f, did) { return Object.values(f.ports ?? {}).filter((p) => p.deviceId === did); }
  function utCablesAt(f) {
    const m = new Map();
    for (const c of Object.values(f.cables ?? {})) for (const pid of [c.source_port_id, c.destination_port_id]) { if (!pid) continue; const a = m.get(pid) ?? []; a.push(c); m.set(pid, a); }
    return m;
  }
  /** The devices a port reaches over cables, walking through patch panels and other pass-through units (at most 4 hops). */
  function utReach(f, pid, ix, hops = 4) {
    const out = new Set(), seen = new Set([pid]);
    let front = [pid];
    for (let i = 0; i < hops && front.length; i++) {
      const next = [];
      for (const p of front) for (const c of ix.get(p) ?? []) {
        const far = c.source_port_id === p ? c.destination_port_id : c.source_port_id;
        const fp = f.ports?.[far];
        if (!fp || seen.has(far)) continue;
        seen.add(far);
        out.add(fp.deviceId);
        const g = utProfile(f, f.devices?.[fp.deviceId]?.profileId);
        if (g?.kind === "patch" || /patch|coupler|feed-?thru/i.test(f.devices?.[fp.deviceId]?.label ?? "")) for (const q2 of utDevicePorts(f, fp.deviceId)) if (q2.id !== far && !seen.has(q2.id)) next.push(q2.id);
      }
      front = next;
    }
    return out;
  }
  var utKindOf = (f, did) => utProfile(f, f.devices?.[did]?.profileId)?.kind ?? "";
  var utIsSwitch = (f, did) => /^(netsw|switch)$/.test(utKindOf(f, did)) || /\bnetwork switch\b|\bswitch$/i.test(f.devices?.[did]?.label ?? "") && !/switcher/i.test(f.devices?.[did]?.label ?? "");
  var utIsDistro = (f, did) => /^(pdu|ups|distro)$/.test(utKindOf(f, did)) || !!f.devices?.[did]?.power?.distro || /distro|\bpdu\b|\bups\b|power strip/i.test(f.devices?.[did]?.label ?? "");
  function utFiberCable(f, c) {
    const t = `${c.cable_type_model ?? ""} ${c.signal_type ?? ""} ${c.signal_layer ?? ""}`;
    if (/fib(er|re)|optical ?con|\bsm\b|\bmm\b|\bom\d\b|9\/125|50\/125|\btac\b|\bsmpte\b|\blc\b|\bst\b/i.test(t)) return true;
    return [c.source_port_id, c.destination_port_id].some((pid) => /optical ?con|^lc|\blc\b|^st\b|smpte|sfp/i.test(f.ports?.[pid]?.connector ?? "") || f.ports?.[pid]?.signal === "FIBER");
  }
  /** Connector families a cable type ends in, read from its own name. Unknown when the name does not say. */
  function utCableEnds(type) {
    const t = String(type ?? "");
    if (/optical ?con duo\s*(→|->|to)\s*lc/i.test(t)) return ["opticalCON", "LC"];
    if (/optical ?con/i.test(t)) return ["opticalCON", "opticalCON"];
    if (/\blc\b.*\bst\b|\bst\b.*\blc\b/i.test(t)) return ["LC", "ST"];
    if (/\blc\b/i.test(t)) return ["LC", "LC"];
    if (/\bst\b/i.test(t)) return ["ST", "ST"];
    if (/smpte|311|hybrid/i.test(t)) return ["SMPTE", "SMPTE"];
    return null;
  }
  function utConnFamily(conn) {
    const c = String(conn ?? "");
    if (/optical ?con/i.test(c)) return "opticalCON";
    if (/\blc\b/i.test(c)) return "LC";
    if (/\bst\b/i.test(c)) return "ST";
    if (/smpte|lemo|3k\.93|311/i.test(c)) return "SMPTE";
    if (/q?sfp/i.test(c)) return "SFP";
    return null;
  }
  function utStrands(type) { const m = /(\d+)\s*-?\s*strand|tac-?\s?(\d+)/i.exec(String(type ?? "")); return m ? Number(m[1] ?? m[2]) : null; }

  // ---------- requirement discovery ----------
  var utMemo = new WeakMap();
  /** Every infrastructure need the show's other departments create, with how (or whether) it is met. Pure. */
  function utDiscover(f) {
    if (!f?.production) return [];
    const hit = utMemo.get(f);
    if (hit) return hit;
    const out = [];
    try { utDiscover0(f, out); } catch (e) { console.error("GENLOCK utility discovery", e); }
    const dec = f.production.utility?.reqs ?? {};
    for (const r of out) {
      const d = dec[r.key];
      r.decision = d ?? null;
      if (r.met) r.status = "connected";
      else if (d?.state === "assigned" && d.equipmentId && f.production.equipment?.[d.equipmentId] && !f.production.equipment[d.equipmentId].removed) r.status = "assigned";
      else if (d?.state === "assigned" && d.groupId && f.production.systems?.[d.groupId] && !f.production.systems[d.groupId].archived) r.status = "assigned";
      else if (d?.state === "external") r.status = "external";
      else if (d?.state === "na") r.status = "na";
      else r.status = "open";
      r.groupId = r.status === "connected" ? r.met.groupId ?? null : r.status === "assigned" ? d.groupId ?? f.production.equipment?.[d.equipmentId]?.ownerSystem ?? null : null;
      r.equipmentId = r.status === "connected" ? r.met.equipmentId ?? null : r.status === "assigned" ? d.equipmentId ?? null : null;
    }
    utMemo.set(f, out);
    return out;
  }
  function utDiscover0(f, out) {
    const ix = utCablesAt(f), P = f.production;
    const add = (r) => { if (!out.some((x2) => x2.key === r.key)) out.push({ evidence: "documented", need: 1, ...r, cat: UT_SVC_CAT[r.svc] }); };
    const groupOf = (did) => utGroupOfDevice(f, did);
    const recOf = (did) => utRecordOfDevice(f, did);
    const metBy = (did, how) => { const g = groupOf(did), e = recOf(did); return { deviceId: did, groupId: g, equipmentId: g ? e?.id ?? null : null, how, label: f.devices?.[did]?.label ?? "" }; };
    const chains = camChains(f);
    const chainOfDev = new Map();
    for (const s of chains) for (const k of ["cameraDeviceId"]) if (s.links?.[k]) chainOfDev.set(s.links[k], s);

    // 1. units already in the show: network, PoE and power, from their ports
    const rackPowered = new Map();
    for (const d of Object.values(f.devices ?? {})) {
      const g = utProfile(f, d.profileId);
      const kind = g?.kind ?? "";
      if (groupOf(d.id) || UT_INFRA_KINDS.test(kind)) continue;
      const own = utOwnerOfDevice(f, d);
      if (own.dept === UT_DEPT || own.dept === OWNER_SHARED && /^(pdu|ups|netsw)$/.test(kind)) continue;
      if (own.dept === "screens" && /^(xd|tile|wall)$/.test(kind)) continue;
      const from = { dept: own.dept, systemId: own.systemId, deviceId: d.id, label: d.label };
      const ports = utDevicePorts(f, d.id);
      const net = ports.filter(utNetPort);
      const profNet = utProfileNetPorts(g);
      const ev = utEvidence(g);
      if (net.length || profNet.length) {
        let met = null;
        for (const p of net) for (const did of utReach(f, p.id, ix)) if (!met && utIsSwitch(f, did)) met = metBy(did, "cable");
        const label = kind === "ledproc" ? "management network" : kind === "ptz" ? "IP control network" : "network";
        add({ key: `net:dev:${d.id}`, svc: "network", from, text: `${d.label}: ${label} connection`, detail: `${net.length || profNet.length} network port${(net.length || profNet.length) === 1 ? "" : "s"} on the unit (${(net.length ? net.map((p) => `${p.label} \u00B7 ${p.connector}`) : profNet).slice(0, 4).join(", ")})`, ports: net.map((p) => p.id), connector: net[0]?.connector ?? "", evidence: ev, met });
        const poe = Math.max(0, ...net.map((p) => utPoeClass(`${p.label} ${p.connector}`)), ...profNet.map(utPoeClass));
        const chain = chainOfDev.get(d.id);
        if (poe && chain?.settings?.chain?.power === "poe") {
          let pm = null;
          for (const p of net) for (const c of ix.get(p.id) ?? []) { const far = f.ports?.[c.source_port_id === p.id ? c.destination_port_id : c.source_port_id]; if (far && utIsSwitch(f, far.deviceId) && utPoeClass(`${far.label} ${far.connector}`) >= poe) pm = metBy(far.deviceId, "cable"); }
          add({ key: `poe:dev:${d.id}`, svc: "poe", from, text: `${d.label}: ${UT_POE_NAME[poe]} power from the network`, detail: `The camera chain is set to PoE power; the unit's port is ${UT_POE_NAME[poe]}. The switch port feeding it must document the same class or higher.`, poe, evidence: ev, met: pm });
        }
      }
      // power: rack-mounted units are powered through their rack; the rest one by one
      const racked = !!(d.rack?.rackId && f.racks?.[d.rack.rackId]);
      const powered = g ? !UT_NONPOWER.test(kind) && (racked || Number(g.w) > 0 || /\b(ac|dc) in\b|powercon|iec|edison|psu/i.test(JSON.stringify(g.ports ?? {}))) : ports.some((p) => p.signal === "POWER" && p.dir === "in");
      const chain = chainOfDev.get(d.id);
      const cpow = chain?.settings?.chain?.power;
      if (!powered || cpow === "ccu" || cpow === "battery") continue;
      if (d.rack?.rackId && f.racks?.[d.rack.rackId]) { const L = rackPowered.get(d.rack.rackId) ?? []; L.push(d); rackPowered.set(d.rack.rackId, L); continue; }
      if (cpow === "poe") continue;
      const feeds = (d.power?.feeds ?? []).filter((x2) => x2.from || x2.circuit);
      let met = feeds.find((x2) => x2.from && f.devices?.[x2.from]) ? metBy(feeds.find((x2) => x2.from).from, "feed") : feeds.length ? { how: "circuit", label: feeds[0].circuit, groupId: null, equipmentId: null } : null;
      if (!met) for (const p of ports.filter((x2) => x2.signal === "POWER" && x2.dir !== "out")) for (const did of utReach(f, p.id, ix, 2)) if (!met && utIsDistro(f, did)) met = metBy(did, "cable");
      add({ key: `pwr:dev:${d.id}`, svc: "power", from, text: `${d.label}: power`, detail: g?.w ? `${g.w} W in the equipment record (${UT_EV_NAME[utEvidence(g, "power")]})` : "Power draw not documented", evidence: utEvidence(g, "power"), met });
    }
    for (const [rid, devs] of rackPowered) {
      const r = f.racks[rid];
      const owner = (() => { try { return rackAssignMap(f)[rid]?.dept ?? OWNER_SHARED; } catch { return OWNER_SHARED; } })();
      if (owner === UT_DEPT) continue;
      const pdus = Object.values(f.devices ?? {}).filter((x2) => x2.rack?.rackId === rid && utIsDistro(f, x2.id));
      const fed = devs.filter((x2) => (x2.power?.feeds ?? []).some((fd) => fd.from || fd.circuit));
      const ext = pdus.map((x2) => (x2.power?.feeds ?? []).find((fd) => fd.from && fd.from !== x2.id && f.devices?.[fd.from]) ?? null).find(Boolean);
      const met = ext ? metBy(ext.from, "feed") : null;
      const w = devs.reduce((n, x2) => n + (Number(utProfile(f, x2.profileId)?.w) || 0), 0);
      add({ key: `pwr:rack:${rid}`, svc: "power", from: { dept: owner, systemId: null, rackId: rid, label: r.name }, text: `${r.name}: power supply to the rack`, detail: `${devs.length} powered unit${devs.length === 1 ? "" : "s"}, ${fed.length} with a feed set in Rack power${pdus.length ? `, ${pdus.length} distribution unit${pdus.length === 1 ? "" : "s"} in the rack` : ", no distribution unit in the rack"}${w ? ` \u00B7 ${w} W from equipment records` : ""}. The supply that feeds the rack comes from shared power.`, evidence: devs.every((x2) => utEvidence(utProfile(f, x2.profileId), "power") === "documented") ? "documented" : w ? "estimated" : "unknown", met });
    }

    // 2. camera chains: PTZ control and network, operator comms, power and transport when no unit exists yet
    for (const s of chains) {
      const c = s.settings?.chain ?? {}, T = CAM_TYPE[s.type] ?? {};
      const from = { dept: "cameras", systemId: s.id, label: s.name };
      const head = s.links?.cameraDeviceId && f.devices?.[s.links.cameraDeviceId];
      if (s.type === "robotic") {
        add({ key: `ctl:cam:${s.id}`, svc: "control", from, text: `${s.name}: PTZ control path`, detail: c.ptzDeviceId && f.devices?.[c.ptzDeviceId] ? `Controller ${f.devices[c.ptzDeviceId].label} is chosen in the camera chain; control runs over the show network.` : "No PTZ controller is chosen in the camera chain yet (Cameras \u203A Control & Engineering).", evidence: c.ptzDeviceId ? "documented" : "unknown", met: c.ptzDeviceId && f.devices?.[c.ptzDeviceId] && head && out.find((x2) => x2.key === `net:dev:${head.id}`)?.met ? { how: "chain", label: f.devices[c.ptzDeviceId].label, groupId: null, equipmentId: null } : null, fix: { href: `${prodHref("cameras")}?tab=chains` } });
        if (!head) add({ key: `net:sys:${s.id}`, svc: "network", from, text: `${s.name}: IP control network`, detail: "No camera unit chosen yet; the exact ports follow from the model chosen in the camera chain.", evidence: "unknown", met: null });
      }
      if (!head && !["ccu", "battery", "poe"].includes(c.power) && s.type !== "external" && T.body?.length) add({ key: `pwr:sys:${s.id}`, svc: "power", from, text: `${s.name}: power at the camera position`, detail: c.power ? `Camera chain power: ${(CAM_POWER.find((x2) => x2[0] === c.power) ?? [, c.power])[1]}` : "The camera chain does not say how the camera is powered yet.", evidence: "unknown", met: null });
      const comms = c.services?.comms ?? (c.operator === "operator" ? "required" : null);
      if (c.operator === "operator" || comms === "required") add({ key: `comms:cam:${s.id}`, svc: "comms", from, text: `${s.name}: camera operator intercom position`, detail: `${c.operator === "operator" ? "Operated camera" : "Intercom marked required in the camera chain"}${c.position ? ` at ${c.position}` : ""}: one beltpack (or panel) and one headset.`, evidence: "documented", met: null });
      const ar = head ? utArea(utZone(f, head)) : utPosArea(c.position);
      if (ar && ar !== "vw" && s.type !== "external" && s.type !== "wireless" && !head) add({ key: `tx:cam:${s.id}`, svc: "transmission", from, text: `${s.name}: video from ${UT_AREA_NAME[ar]} to Video world`, detail: `${CAM_TRANSPORT[c.transport] ?? "Camera transport not chosen"}; runs either over the shared backbone or as the camera's own cable.`, evidence: c.transport ? "documented" : "unknown", areas: [ar, "vw"], met: null });
    }

    // 3. media servers: operator workstation; network and power when no unit exists yet
    for (const s of systemsOf(f, "servers").filter((x2) => !x2.archived && x2.type !== "shared")) {
      if (s.serverClass === "client" || s.serverClass === "external") continue;
      const from = { dept: "servers", systemId: s.id, label: s.name };
      const units = Object.values(P.equipment ?? {}).filter((e) => e.ownerSystem === s.id && e.legacy?.deviceId && !e.removed);
      add({ key: `ws:srv:${s.id}`, svc: "workstation", from, text: `${s.name}: operator workstation`, detail: `A programming/operator position with its table, monitors and KVM or extension to ${units.length ? `${units.length} server unit${units.length === 1 ? "" : "s"}` : "the servers"}.`, evidence: "documented", met: null });
      if (!units.length) {
        add({ key: `net:sys:${s.id}`, svc: "network", from, text: `${s.name}: show network`, detail: "No server units placed yet; ports follow from the server model once it is placed.", evidence: "unknown", met: null });
        add({ key: `pwr:sys:${s.id}`, svc: "power", from, text: `${s.name}: power`, detail: "No server units placed yet.", evidence: "unknown", met: null });
      }
    }

    // 4. signal paths that cross between FOH, stage and video world: one need per pair of areas
    const pairs = new Map();
    for (const c of Object.values(f.cables ?? {})) {
      const a = f.ports?.[c.source_port_id], b = f.ports?.[c.destination_port_id];
      if (!a || !b) continue;
      const da = f.devices?.[a.deviceId], db = f.devices?.[b.deviceId];
      const za = utArea(utZone(f, da)), zb = utArea(utZone(f, db));
      if (!za || !zb || za === zb) continue;
      if (/power/i.test(`${c.signal_layer ?? ""} ${a.signal ?? ""}`)) continue;
      const k = [za, zb].sort().join("-");
      const L = pairs.get(k) ?? { areas: [za, zb].sort(), cables: [], sig: {} };
      L.cables.push(c.id);
      const sg = String(c.signal_type ?? c.signal_layer ?? a.signal ?? "OTHER").toUpperCase();
      L.sig[sg] = (L.sig[sg] ?? 0) + 1;
      pairs.set(k, L);
    }
    for (const [k, L] of pairs) {
      const viaGroup = L.cables.filter((id) => { const c = f.cables[id]; return [c.source_port_id, c.destination_port_id].some((pid) => groupOf(f.ports?.[pid]?.deviceId)); });
      const tg = viaGroup.length === L.cables.length ? groupOf(f.ports[f.cables[L.cables[0]].source_port_id]?.deviceId) ?? groupOf(f.ports[f.cables[L.cables[0]].destination_port_id]?.deviceId) : null;
      add({ key: `tx:${k}`, svc: "transmission", from: { dept: "show", systemId: null, label: `${UT_AREA_NAME[L.areas[0]]} \u2194 ${UT_AREA_NAME[L.areas[1]]}` }, text: `${UT_AREA_NAME[L.areas[0]]} \u2194 ${UT_AREA_NAME[L.areas[1]]}: ${L.cables.length} circuit${L.cables.length === 1 ? "" : "s"} cross between areas`, detail: Object.entries(L.sig).map(([s2, n]) => `${n} ${s2}`).join(" \u00B7 "), areas: L.areas, cables: L.cables, need: L.cables.length, evidence: "documented", met: tg ? { how: "cable", groupId: tg, equipmentId: null, label: f.production.systems?.[tg]?.name ?? "" } : null });
    }

    // 5. fiber: compatible ends, inspection and cleaning tools, test records
    const fibers = Object.values(f.cables ?? {}).filter((c) => utFiberCable(f, c));
    if (fibers.length) {
      const toolRec = Object.values(P.equipment ?? {}).find((e) => !e.removed && e.ownerDept === UT_DEPT && /clean|inspect|scope|one-?click|cletop|otdr|power meter|light source/i.test(`${e.name} ${e.model ?? ""}`));
      add({ key: "tools:fiber", svc: "tools", from: { dept: "show", systemId: null, label: `${fibers.length} fiber connection${fibers.length === 1 ? "" : "s"}` }, text: "Fiber inspection and cleaning kit for the show's fiber connections", detail: `${fibers.length} fiber cable${fibers.length === 1 ? "" : "s"} in the cable schedule; every connector is inspected and cleaned before it is mated, and tested after.`, evidence: "documented", met: toolRec ? { how: "record", groupId: toolRec.ownerSystem ?? null, equipmentId: toolRec.id, label: toolRec.name } : null });
    }
  }

  /** Fiber endpoint compatibility, read from each cable's type name and the connectors on its two ports. */
  function utFiberEnds(f) {
    const out = [];
    for (const c of Object.values(f.cables ?? {})) {
      if (!utFiberCable(f, c)) continue;
      const a = f.ports?.[c.source_port_id], b = f.ports?.[c.destination_port_id];
      if (!a || !b) continue;
      const ends = utCableEnds(c.cable_type_model);
      const fa = utConnFamily(a.connector), fb = utConnFamily(b.connector);
      if (!ends || !fa || !fb) { out.push({ cable: c, state: "unknown", text: `${c.cable_tag ?? "Cable"}: ${!ends ? `the cable type "${c.cable_type_model ?? "not set"}" does not name its connectors` : "a port's connector is not documented"}, so the fiber ends cannot be checked` }); continue; }
      if (fa === "SFP" || fb === "SFP") { const other = fa === "SFP" ? fb : fa; const okc = ends.includes("LC") || other === "LC"; out.push({ cable: c, state: okc ? "ok" : "bad", sfp: true, text: `${c.cable_tag ?? "Cable"}: SFP port ${okc ? "takes an LC transceiver" : `cannot take a ${ends.join("/")} connector directly`}` }); continue; }
      const ok = (ends[0] === fa && ends[1] === fb) || (ends[0] === fb && ends[1] === fa);
      out.push({ cable: c, state: ok ? "ok" : "bad", text: ok ? `${c.cable_tag ?? "Cable"}: ${ends.join(" \u2194 ")} ends match the ports` : `${c.cable_tag ?? "Cable"}: cable ends ${ends.join(" \u2194 ")} do not match the ports (${a.connector} \u2194 ${b.connector}); use a matching cable or a hybrid jumper` });
    }
    return out;
  }

  // ---------- candidates for an open requirement ----------
  function utCatalog() { try { return globalThis.__glOcat?.get?.() ?? null; } catch { return null; } }
  function utIcodeChoices(cat, text = "", limit = 8) {
    const C = utCatalog(), items = C?.items ?? [];
    const kw = UT_CAT[cat]?.kw;
    const toks = String(text).toLowerCase().split(/[^a-z0-9+]+/).filter((t) => t.length > 2);
    return items.filter((it) => kw?.test(`${it.d} ${it.g}`)).map((it) => ({ it, score: toks.filter((t) => `${it.d} ${it.g}`.toLowerCase().includes(t)).length })).sort((a, b) => b.score - a.score || a.it.d.localeCompare(b.it.d)).slice(0, limit).map((x2) => x2.it);
  }
  function utLibChoices(cat) {
    const kinds = UT_CAT[cat]?.kinds ?? [];
    return utLib().filter((g) => kinds.includes(g.kind)).map((g) => ({ id: g.id, name: g.name, kind: g.kind, evidence: utEvidence(g), ports: utProfileNetPorts(g).length }));
  }

  // ---------- capacity ----------
  function utCapacity(f, gid, reqs = utDiscover(f)) {
    const s = f.production?.systems?.[gid];
    const cat = utCatOf(s), items = utItems(f, gid), devs = utGroupDevices(f, gid), inf = utInfra(s);
    const mine = reqs.filter((r) => r.groupId === gid && (r.status === "assigned" || r.status === "connected"));
    const rows = [];
    const ix = utCablesAt(f);
    const devRec = new Set(devs.map((d) => utRecordOfDevice(f, d.id)?.id).filter(Boolean));
    const sumProfiles = (test) => {
      let n = 0, doc = 0, ev = "documented", any = false;
      for (const d of devs) { const g = utProfile(f, d.profileId); if (!test(g, d)) continue; any = true; const ports = utDevicePorts(f, d.id).filter(utNetPort); const k = ports.length || utProfileNetPorts(g).length; n += k; const e = utEvidence(g); if (e === "documented") doc += k; if (!k) ev = "unknown"; else if (e !== "documented" && ev === "documented") ev = e; }
      for (const e of items) { if (devRec.has(e.id) || e.legacy?.deviceId) continue; const g = utProfile(f, e.profileId); if (!test(g, null, e)) continue; any = true; const k = utProfileNetPorts(g).length * qtyOf(e); n += k; const v = utEvidence(g); if (v === "documented") doc += k; if (!k) ev = "unknown"; else if (v !== "documented" && ev === "documented") ev = v; }
      return { n, doc, ev: any ? ev : "none" };
    };
    const countItems = (re) => items.filter((e) => re.test(`${e.name} ${e.model ?? ""} ${e.category ?? ""}`)).reduce((n, e) => n + qtyOf(e), 0);
    if (cat === "network") {
      const sw = sumProfiles((g, d, e) => /^(netsw|switch)$/.test(g?.kind ?? "") || (!g && /switch(?!er)/i.test(e?.name ?? d?.label ?? "")));
      const used = devs.filter((d) => utIsSwitch(f, d.id)).reduce((n, d) => n + utDevicePorts(f, d.id).filter((p) => utNetPort(p) && (ix.get(p.id) ?? []).length).length, 0);
      const need = mine.filter((r) => r.svc === "network").length;
      rows.push({ k: "ports", label: "Switch ports", have: sw.ev === "none" ? 0 : sw.n, doc: sw.doc, ev: sw.ev, need: Math.max(need, used), used, unit: "ports", note: sw.ev !== "documented" && sw.doc ? `${sw.doc} of the ${sw.n} ports are on units with manufacturer-documented port lists.` : "" });
      const poeNeed = mine.filter((r) => r.svc === "poe");
      if (poeNeed.length) {
        const cls = Math.max(...poeNeed.map((r) => r.poe ?? 0));
        let have = 0;
        for (const d of devs.filter((x2) => utIsSwitch(f, x2.id))) have += utDevicePorts(f, d.id).filter((p) => utPoeClass(`${p.label} ${p.connector}`) >= cls).length;
        for (const e of items.filter((x2) => !x2.legacy?.deviceId)) have += utProfileNetPorts(utProfile(f, e.profileId)).filter((p) => utPoeClass(p) >= cls).length * qtyOf(e);
        rows.push({ k: "poe", label: `${UT_POE_NAME[cls]} ports`, have, ev: "documented", need: poeNeed.length, unit: "ports", note: "PoE class from the port labels in the library record. The switch's total PoE budget is not in the record: check it against the datasheet." });
      }
    } else if (cat === "power") {
      const pd = devs.filter((d) => utIsDistro(f, d.id));
      const outlets = pd.reduce((n, d) => n + (Number(d.power?.distro?.outlets) || 0), 0);
      const documented = pd.length > 0 && pd.every((d) => Number(d.power?.distro?.outlets) > 0);
      const used = Object.values(f.devices ?? {}).reduce((n, d) => n + (d.power?.feeds ?? []).filter((fd) => pd.some((x2) => x2.id === fd.from)).length, 0);
      rows.push({ k: "outlets", label: "Distribution outlets", have: outlets, ev: !pd.length ? (items.length ? "unknown" : "none") : documented ? "entered" : "unknown", need: Math.max(used, mine.filter((r) => r.svc === "power").length), used, unit: "outlets", note: "Outlet counts and ratings are the ones entered on each distribution unit in Rack power. Electrical load stays in the power checks (pwr.*)." });
    } else if (cat === "transmission") {
      const panels = Object.values(f.patchPanels ?? {}).filter((pp) => pp.deviceId && devs.some((d) => d.id === pp.deviceId));
      const pos = panels.reduce((n, pp) => n + (pp.connectors?.length ?? 0), 0);
      const strands = items.reduce((n, e) => n + (utStrands(`${e.name} ${e.model ?? ""}`) ?? 0) * qtyOf(e), 0);
      const doc = inf.capacity?.circuits > 0 && inf.capacity?.source ? Number(inf.capacity.circuits) : 0;
      const have = doc || pos;
      const need = mine.filter((r) => r.svc === "transmission").reduce((n, r) => n + (r.need ?? 1), 0);
      rows.push({ k: "circuits", label: "Trunk circuits", have, ev: doc ? "entered" : pos ? "documented" : items.length || devs.length ? "unknown" : "none", need, unit: "circuits", note: doc ? `Documented capacity: ${inf.capacity.circuits} circuits (source: ${inf.capacity.source}).` : pos ? `${panels.length} patch panel${panels.length === 1 ? "" : "s"} with ${pos} positions in the patch panel designer.` : "No patch panel positions or documented trunk capacity in this group yet." });
      if (strands) rows.push({ k: "strands", label: "Fiber strands (from cable names)", have: strands, ev: "documented", need: 0, unit: "strands" });
    } else if (cat === "comms") {
      const packs = countItems(/beltpack|belt pack|key ?panel|wireless pack|station/i), heads = countItems(/headset/i);
      const need = mine.filter((r) => r.svc === "comms").length;
      rows.push({ k: "positions", label: "Beltpacks / panels", have: packs, ev: "documented", need, unit: "positions", note: "Counted from the group's own equipment lines." });
      rows.push({ k: "headsets", label: "Headsets", have: heads, ev: "documented", need, unit: "headsets" });
    } else if (cat === "workstations") {
      const pos = countItems(/table|desk|workstation|position/i);
      rows.push({ k: "positions", label: "Operator positions (tables / desks)", have: pos, ev: "documented", need: mine.filter((r) => r.svc === "workstation").length, unit: "positions" });
    }
    for (const r of rows) r.state = r.need <= 0 ? "ok" : r.ev === "none" ? "missing" : r.doc >= r.need ? "ok" : r.ev === "unknown" || r.ev === "estimated" && r.have < r.need ? "unknown" : r.have >= r.need ? "ok" : "short";
    return { cat, rows };
  }

  // ---------- accessories GENLOCK can count from the show (step 7) ----------
  function utAccessories(f, gid, reqs = utDiscover(f)) {
    const s = f.production?.systems?.[gid], cat = utCatOf(s), out = [];
    const items = utItems(f, gid).filter((e) => e.origin !== "calculated");
    const listed = (re) => items.filter((e) => re.test(`${e.name} ${e.model ?? ""}`)).reduce((n, e) => n + qtyOf(e), 0);
    const devs = utGroupDevices(f, gid), ix = utCablesAt(f);
    if (cat === "network") {
      const sfp = devs.reduce((n, d) => n + utDevicePorts(f, d.id).filter((p) => /sfp/i.test(p.connector ?? "") && (ix.get(p.id) ?? []).length).length, 0);
      if (sfp) out.push({ calcKey: "sfp", name: "SFP transceiver module (type to match the cable)", category: "Network & Control", role: "accessory", qty: Math.max(0, sfp - listed(/\bsfp\b.*(module|transceiver)|transceiver/i)), why: `${sfp} cabled SFP port${sfp === 1 ? "" : "s"} on this group's switches` });
    }
    if (cat === "comms") {
      const need = reqs.filter((r) => r.groupId === gid && r.svc === "comms" && (r.status === "assigned" || r.status === "connected")).length;
      if (need) {
        out.push({ calcKey: "beltpack", name: "Intercom beltpack (model to choose)", category: "Communications", role: "primary", qty: Math.max(0, need - listed(/beltpack|belt pack|key ?panel|wireless pack|station/i)), why: `${need} operator position${need === 1 ? "" : "s"} assigned to this group` });
        out.push({ calcKey: "headset", name: "Intercom headset (model to choose)", category: "Communications", role: "accessory", qty: Math.max(0, need - listed(/headset/i)), why: `${need} operator position${need === 1 ? "" : "s"} assigned to this group` });
      }
    }
    if (cat === "tools") {
      const fiber = reqs.find((r) => r.key === "tools:fiber");
      if (fiber && fiber.groupId !== gid && fiber.status === "open" || fiber && fiber.groupId === gid && !listed(/clean|inspect|scope|one-?click|cletop/i)) out.push({ calcKey: "fiberkit", name: "Fiber inspection and cleaning kit (model to choose)", category: "Tools & Testing", role: "primary", qty: 1, why: fiber.detail });
    }
    if (cat === "workstations") {
      const need = reqs.filter((r) => r.groupId === gid && r.svc === "workstation" && r.status !== "open").length;
      if (need) out.push({ calcKey: "position", name: "Operator table / position (model to choose)", category: "Workstations", role: "primary", qty: Math.max(0, need - listed(/table|desk|workstation|position/i)), why: `${need} operator workstation${need === 1 ? "" : "s"} assigned to this group` });
    }
    return out;
  }

  // ---------- single source of truth: duplicates and shared items owned elsewhere ----------
  var utNorm = (s) => String(s ?? "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  function utDuplicates(f) {
    const eq = Object.values(f.production?.equipment ?? {}).filter((e) => !e.removed && !e.archived && e.kind !== "rack" && e.kind !== "case");
    const ut = eq.filter((e) => e.ownerDept === UT_DEPT && !e.legacy?.deviceId);
    const out = [];
    for (const o of eq) {
      if (o.ownerDept === UT_DEPT || o.legacy?.deviceId || o.origin === "calculated") continue;
      const u = ut.find((x2) => (x2.profileId && x2.profileId === o.profileId) || (x2.rwRef?.icode && x2.rwRef.icode === o.rwRef?.icode) || utNorm(x2.name).length > 5 && utNorm(x2.name) === utNorm(o.name));
      if (u && Object.values(UT_CATS).some((c) => c.kw.test(`${o.name} ${o.category ?? ""}`))) out.push({ other: o, util: u, why: u.profileId && u.profileId === o.profileId ? "same equipment definition" : u.rwRef?.icode && u.rwRef.icode === o.rwRef?.icode ? `same I-Code ${o.rwRef.icode}` : "same name" });
    }
    return out;
  }
  /** Records owned by a department but used by others, or owned by the old Shared bucket, that look like infrastructure. */
  function utOwnershipSuggestions(f) {
    const out = [];
    for (const e of Object.values(f.production?.equipment ?? {})) {
      if (e.removed || e.archived || e.ownerDept === UT_DEPT || e.kind === "rack" || e.kind === "case") continue;
      const cat = UT_CATS.find((c) => c.kw.test(`${e.name} ${e.category ?? ""} ${e.model ?? ""}`))?.id;
      if (!cat) continue;
      const users = new Set([e.ownerDept, ...(e.associated ?? []).map((a) => a.dept)].filter((d) => d && d !== OWNER_SHARED && d !== OWNER_UNASSIGNED));
      if (e.ownerDept === OWNER_SHARED || e.shared) out.push({ e, cat, why: "Owned by the old Shared bucket" });
      else if (users.size >= 2) out.push({ e, cat, why: `Used by ${[...users].map((d) => getDept(d)?.name ?? d).join(" and ")}` });
    }
    return out;
  }

  // ---------- fingerprints and states ----------
  function utFingerprint(f, gid) {
    const s = f.production?.systems?.[gid];
    if (!s) return "";
    const { approval, verified, steps, refs, notes, template, ...tech } = utInfra(s);
    const items = utItems(f, gid).map((e) => [e.id, e.profileId ?? null, qtyOf(e), e.supply ?? null, e.provider ?? "", e.rwRef?.icode ?? null, e.role ?? null]).sort((a, b) => String(a[0]).localeCompare(String(b[0])));
    const reqs = utDiscover(f).filter((r) => r.groupId === gid).map((r) => [r.key, r.status]).sort();
    const devs = new Set(utGroupDevices(f, gid).map((d) => d.id));
    const cables = Object.values(f.cables ?? {}).filter((c) => [c.source_port_id, c.destination_port_id].some((p) => devs.has(f.ports?.[p]?.deviceId))).map((c) => [c.id, c.source_port_id, c.destination_port_id, c.cable_type_model ?? ""]).sort();
    return hx([s.type, tech, items, reqs, cables]);
  }
  /** Results of the shared validation that belong to one group. */
  function utResultsFor(V, gid) { return (V?.results ?? []).filter((r) => r.cat === "utility" && (r.affected?.groups ?? []).includes(gid)); }
  function utGroupState(f, gid, V = null) {
    const s = f.production?.systems?.[gid];
    if (!s) return null;
    const inf = utInfra(s), cat = utCatOf(s), reqs = utDiscover(f);
    const mine = reqs.filter((r) => r.groupId === gid);
    const items = utItems(f, gid), devs = utGroupDevices(f, gid);
    let Vr = V;
    if (!Vr) try { Vr = runValidation(f); } catch { Vr = { results: [] }; }
    const res = utResultsFor(Vr, gid).filter((r) => r.status !== "pass" && r.status !== "na");
    const blocks = res.filter((r) => r.blocks);
    const cap = utCapacity(f, gid, reqs);
    const acc = utAccessories(f, gid, reqs).filter((x2) => x2.qty > 0);
    const catReqs = reqs.filter((r) => r.cat === cat);
    const needCable = mine.filter((r) => (r.svc === "network" || r.svc === "power") && r.status === "assigned" && (r.ports?.length || r.from?.deviceId || r.from?.rackId));
    const supplyOk = !!inf.scope?.supply && inf.scope.supply !== "tbd" && (inf.scope.supply === "company" || !!String(inf.scope.provider ?? "").trim());
    const placeOk = cat === "transmission" ? !!(inf.location?.from && inf.location?.to) : !!inf.location?.from;
    const boundaryNeeded = inf.scope?.supply && inf.scope.supply !== "company" || cat === "power";
    const fp = utFingerprint(f, gid);
    const approval = inf.approval ?? null;
    const confirmed = !!approval && approval.fp === fp;
    const checks = utVerifyChecks(f, gid);
    const release = inf.verified?.release ?? null;
    const released = !!release && confirmed && release.fp === fp && checks.every((c) => c.state === "pass");
    const st = (k, done, open = [], extra = {}) => ({ key: k, label: UT_STEPS.find((x2) => x2[0] === k)[1], done: !!done, open: open.filter(Boolean), ...extra });
    const noItems = !items.length && !devs.length;
    const unplacedItems = items.filter((e) => !e.legacy?.deviceId && !e.caseId && !(e.transport?.notes ?? "").trim() && e.supply === "company");
    const steps = [
      st("type", !!cat, [!cat && "Choose the infrastructure category"]),
      st("scope", supplyOk, [!inf.scope?.supply ? "Say who supplies this group" : inf.scope.supply === "tbd" ? "Supply is still To Be Determined" : !supplyOk && "Name the provider"]),
      st("deps", catReqs.every((r) => r.status !== "open") && (mine.length > 0 || !!inf.standalone), [catReqs.filter((r) => r.status === "open").length && `${catReqs.filter((r) => r.status === "open").length} ${UT_CAT[cat]?.name ?? ""} need${catReqs.filter((r) => r.status === "open").length === 1 ? "" : "s"} not yet resolved`, !mine.length && !inf.standalone && "No production system depends on this group yet (or mark it standalone: spares, tools)"]),
      st("place", placeOk && (!boundaryNeeded || !!String(inf.boundary ?? "").trim()), [!placeOk && (cat === "transmission" ? "Set both ends of the backbone (from and to)" : "Set where the group is deployed"), boundaryNeeded && !String(inf.boundary ?? "").trim() && "Describe the interface boundary (who hands over what, where)"]),
      st("equip", !noItems && cap.rows.every((r) => r.state !== "short" && r.state !== "missing"), [noItems && "Add equipment to the group", ...cap.rows.filter((r) => r.state === "short").map((r) => `${r.label}: ${r.have} documented, ${r.need} needed`), ...cap.rows.filter((r) => r.state === "missing").map((r) => `${r.label}: no equipment that provides it`)]),
      st("conn", !!inf.redundancy && needCable.length === 0 && !blocks.some((r) => r.rule === "util.redundant"), [!inf.redundancy && "Decide the redundancy (single path, dual path or hot spare)", needCable.length && `${needCable.length} assigned need${needCable.length === 1 ? "" : "s"} not cabled yet`, blocks.some((r) => r.rule === "util.redundant") && "The declared redundancy is not met"]),
      st("acc", acc.length === 0, acc.map((x2) => `${x2.qty} \u00D7 ${x2.name} (${x2.why})`)),
      st("transport", unplacedItems.length === 0 && items.every((e) => e.supply && e.supply !== "tbd"), [unplacedItems.length && `${unplacedItems.length} company item${unplacedItems.length === 1 ? "" : "s"} with no case, rack or transport note`, items.some((e) => !e.supply || e.supply === "tbd") && "Some items have no supply source"]),
      st("design", confirmed && !blocks.length, [blocks.length && `${blocks.length} blocking finding${blocks.length === 1 ? "" : "s"}`, !confirmed && (approval ? "Changed since its design was confirmed: review and reconfirm" : "Design not confirmed yet")]),
      st("release", released, [!confirmed && "Confirm the design first", ...checks.filter((c) => c.state !== "pass").slice(0, 4).map((c) => `${c.label}: ${c.state === "fail" ? "failed" : "not done"}`), confirmed && checks.every((c) => c.state === "pass") && !released && "Record the release"])
    ];
    const ready = steps.slice(0, 8).every((x2) => x2.done) && !blocks.length;
    const state = released ? "released" : confirmed ? "confirmed" : approval ? "reconfirm" : ready ? "ready" : steps.some((x2) => x2.done) ? "progress" : "none";
    return { s, cat, inf, steps, next: steps.find((x2) => !x2.done) ?? null, done: steps.filter((x2) => x2.done).length, reqs: mine, items, devs, cap, acc, res, blocks, fp, approval, confirmed, ready, checks, released, state };
  }
  var UT_STATE = { none: ["Not started", void 0], progress: ["In progress", "warn"], ready: ["Ready to confirm", "info"], confirmed: ["Design confirmed", "ok"], reconfirm: ["Changed: reconfirm", "bad"], released: ["Released", "ok"] };

  // ---------- physical verification: test records from the crew tools, and named sign-offs ----------
  function utVerifyChecks(f, gid) {
    const s = f.production?.systems?.[gid], cat = utCatOf(s), V = utInfra(s).verified?.checks ?? {};
    const out = [];
    const devs = new Set(utGroupDevices(f, gid).map((d) => d.id));
    for (const c of Object.values(f.cables ?? {})) {
      if (![c.source_port_id, c.destination_port_id].some((p) => devs.has(f.ports?.[p]?.deviceId))) continue;
      const v = c.verification?.status;
      out.push({ id: `cable:${c.id}`, label: `${c.cable_tag ?? "Cable"} tested${utFiberCable(f, c) ? " (fiber)" : ""}`, state: v === "verified" ? "pass" : v === "failed" ? "fail" : "open", auto: true, by: c.verification?.by ?? null, at: c.verification?.at ?? null, cableId: c.id });
    }
    for (const [k, label] of UT_MANUAL_CHECKS[cat] ?? []) { const x2 = V[k]; out.push({ id: k, label, state: x2?.state === "pass" && x2.by ? "pass" : x2?.state === "fail" ? "fail" : "open", by: x2?.by ?? null, at: x2?.at ?? null, note: x2?.note ?? "" }); }
    return out;
  }

  // ---------- writes (inside a commit) ----------
  function utState(x2) { const p = prod(x2); p.utility = p.utility ?? { v: 1, reqs: {} }; p.utility.reqs = p.utility.reqs ?? {}; return p.utility; }
  function utSetInfra(x2, gid, patch) {
    const s = prod(x2).systems[gid];
    if (!s || s.dept !== UT_DEPT) throw new Error("That infrastructure group is no longer in the show.");
    const cur = s.settings?.infra ?? {};
    const next = { ...cur, ...patch };
    if (patch.scope) next.scope = { ...cur.scope ?? {}, ...patch.scope };
    if (patch.location) next.location = { ...cur.location ?? {}, ...patch.location };
    if (patch.refs) next.refs = { ...cur.refs ?? {}, ...patch.refs };
    if (patch.capacity) next.capacity = { ...cur.capacity ?? {}, ...patch.capacity };
    if (patch.cat && UT_CAT[patch.cat] && !UT_CAT[patch.cat].types.includes(s.type)) s.type = UT_CAT[patch.cat].types[0];
    s.settings = { ...s.settings ?? {}, infra: next };
    s.updatedAt = utNow();
    return s;
  }
  /** A new group with verified defaults: company supply, the category's own type. Nothing is marked confirmed. */
  function utAddGroup(x2, { cat, name, supply = "company", from = null, to = null } = {}) {
    if (!isActive(x2, UT_DEPT)) addDepartment(x2, UT_DEPT);
    const C = UT_CAT[cat];
    if (!C) throw new Error("Choose an infrastructure category.");
    const names = new Set(systemsOf(x2, UT_DEPT, { archived: true }).map((s2) => s2.name));
    let nm = String(name || C.name).trim();
    for (let i = 2; names.has(nm); i++) nm = `${String(name || C.name).trim()} ${i}`;
    const s = addSystem(x2, UT_DEPT, { type: C.types[0], name: nm, settings: { infra: { cat, scope: { supply, provider: "" }, location: { from, to }, standalone: cat === "tools" || cat === "spares" } } });
    return s;
  }
  function utDecide(x2, key, d) {
    const U = utState(x2);
    if (!d) { delete U.reqs[key]; return; }
    U.reqs[key] = { ...d, by: d.by ?? whoAmI() ?? "", at: utNow() };
  }
  /** Associate a requirement with an existing record (or a group). The record lists the dependent system once. */
  function utAssign(x2, key, { equipmentId = null, groupId = null, auto = false, by = "" } = {}) {
    const P = prod(x2);
    if (equipmentId && !P.equipment[equipmentId]) throw new Error("That equipment record is no longer in the show.");
    const gid = groupId ?? P.equipment[equipmentId]?.ownerSystem ?? null;
    utDecide(x2, key, { state: "assigned", equipmentId, groupId: gid, auto, by: by || (auto ? "GENLOCK (single documented match)" : whoAmI() || "") });
  }
  function utAddRecord(x2, gid, fields) {
    const s = prod(x2).systems[gid];
    if (!s) throw new Error("Choose an infrastructure group.");
    if (fields.profileId) { const g = utLib().find((y) => y.id === fields.profileId); if (g && !x2.gearProfiles?.[g.id]) { x2.gearProfiles = x2.gearProfiles ?? {}; x2.gearProfiles[g.id] = clone(g); } }
    const cat = utCatOf(s);
    return addEquipment(x2, { category: UT_CAT[cat]?.name ?? "", role: "primary", qty: 1, supply: utInfra(s).scope?.supply === "company" || !utInfra(s).scope?.supply ? "company" : utInfra(s).scope.supply, provider: utInfra(s).scope?.provider ?? "", ...fields, ownerDept: UT_DEPT, ownerSystem: gid, origin: fields.origin ?? "manual" });
  }
  /** Count a duplicated item once: the Utility record stays, the other becomes a reference on it. */
  function utMerge(x2, otherId, utilId) {
    const P = prod(x2), o = P.equipment[otherId], u = P.equipment[utilId];
    if (!o || !u) throw new Error("One of the records is no longer in the show.");
    u.associated = [...(u.associated ?? []).filter((a) => !(a.dept === o.ownerDept && (a.systemId ?? null) === (o.ownerSystem ?? null))), { dept: o.ownerDept, systemId: o.ownerSystem ?? null, kind: "reference", via: "merged duplicate" }];
    if (!u.calcKey && qtyOf(o) > qtyOf(u)) { u.qty = qtyOf(o); u.notes = `${u.notes ? `${u.notes} \u00B7 ` : ""}Quantity taken from ${o.name} (${getDept(o.ownerDept)?.name ?? o.ownerDept}) when merged`; }
    if (!u.rwRef?.icode && o.rwRef?.icode) u.rwRef = { ...o.rwRef };
    const r = removeEquipment(x2, otherId, { force: false });
    if (r === "marked-removed") P.equipment[otherId].mergedInto = utilId;
    return r;
  }
  /** Give an infrastructure record to a Utility group; departments that used it stay listed on it. */
  function utAdopt(x2, id, gid) {
    const P = prod(x2), e = P.equipment[id], s = P.systems[gid];
    if (!e || !s) throw new Error("Record or group missing.");
    const prev = e.ownerDept && e.ownerDept !== OWNER_SHARED && e.ownerDept !== OWNER_UNASSIGNED && e.ownerDept !== UT_DEPT ? { dept: e.ownerDept, systemId: e.ownerSystem ?? null, kind: "reference", via: "moved to Utility & Support" } : null;
    P.equipment[id] = { ...e, ownerDept: UT_DEPT, ownerSystem: gid, shared: false, associated: [...(e.associated ?? []).filter((a) => !(prev && a.dept === prev.dept && (a.systemId ?? null) === prev.systemId)), ...prev ? [prev] : []], updatedAt: utNow() };
  }
  function utApproveDesign(x2, gid, by) {
    if (!String(by ?? "").trim()) throw new Error("Type your name to confirm the design.");
    const st = utGroupState(x2, gid);
    if (!st.ready && !st.confirmed) throw new Error(`Not ready: ${st.next?.open?.[0] ?? st.blocks[0]?.text ?? "resolve the open steps first"}`);
    utSetInfra(x2, gid, { approval: { by: String(by).trim(), at: utNow(), fp: utFingerprint(x2, gid) } });
  }
  function utWithdraw(x2, gid) { const s = prod(x2).systems[gid]; const { approval, ...rest } = s.settings?.infra ?? {}; s.settings = { ...s.settings, infra: { ...rest, verified: { ...rest.verified ?? {}, release: null } } }; }
  function utSetCheck(x2, gid, id, state, by, note = "") {
    if (state === "pass" && !String(by ?? "").trim()) throw new Error("A pass is recorded by a named person. Type your name.");
    const s = prod(x2).systems[gid], inf = s.settings?.infra ?? {};
    const checks = { ...inf.verified?.checks ?? {} };
    if (!state) delete checks[id]; else checks[id] = { state, by: String(by ?? "").trim(), at: utNow(), note };
    utSetInfra(x2, gid, { verified: { ...inf.verified ?? {}, checks } });
  }
  function utRelease(x2, gid, by) {
    const st = utGroupState(x2, gid);
    if (!st.confirmed) throw new Error("Confirm the design before release.");
    const open = st.checks.filter((c) => c.state !== "pass");
    if (open.length) throw new Error(`${open.length} verification item${open.length === 1 ? "" : "s"} not passed: ${open[0].label}`);
    if (!String(by ?? "").trim()) throw new Error("Type your name to release.");
    utSetInfra(x2, gid, { verified: { ...st.inf.verified ?? {}, release: { by: String(by).trim(), at: utNow(), fp: st.fp } } });
  }
  function utGenerateAccessories(x2, gid) {
    const acc = utAccessories(x2, gid);
    const keep = utItems(x2, gid).filter((e) => e.origin === "calculated" && e.calcKey).map((e) => ({ calcKey: e.calcKey, name: e.name, category: e.category, role: e.role, qty: e.calcQty ?? e.qty }));
    const merged = new Map(keep.map((k) => [k.calcKey, k]));
    for (const a of acc) { const cur = merged.get(a.calcKey); merged.set(a.calcKey, { calcKey: a.calcKey, name: a.name, category: a.category, role: a.role, qty: (cur?.qty ?? 0) + a.qty }); }
    return applyCalculated(x2, gid, [...merged.values()].filter((x3) => x3.qty > 0), { source: "utility accessories" });
  }

  // ---------- automatic propagation: runs after every commit in any workspace ----------
  /** Keeps service references on records in step with the requirements, and associates single documented matches. Copy-on-write. */
  function utAfterCommit(base, next) {
    if (!next?.production || !utOn(next)) return next;
    if (base && base.production === next.production && base.devices === next.devices && base.cables === next.cables && base.ports === next.ports && base.racks === next.racks) return next;
    let reqs;
    try { reqs = utDiscover(next); } catch { return next; }
    const P = next.production, dec = P.utility?.reqs ?? {}, keys = new Set(reqs.map((r) => r.key));
    let decN = null;
    // stale decisions: the need disappeared
    for (const k of Object.keys(dec)) if (!keys.has(k)) { decN = decN ?? { ...dec }; delete decN[k]; }
    // a single documented match associates on its own (capacity counted as it fills)
    const taken = new Map();
    for (const r of reqs) {
      if (r.status !== "open" || dec[r.key]) continue;
      const m = utAutoMatch(next, r, reqs, taken);
      if (m) { taken.set(m.groupId, (taken.get(m.groupId) ?? 0) + (r.need ?? 1)); decN = decN ?? { ...dec }; decN[r.key] = { state: "assigned", equipmentId: m.equipmentId ?? null, groupId: m.groupId, auto: true, by: "GENLOCK (single documented match)", at: utNow() }; }
    }
    const decF = decN ?? dec;
    // the service references each record should carry
    const want = new Map();
    for (const r of reqs) {
      const d = decF[r.key];
      const gid = r.met?.groupId ?? (d?.state === "assigned" ? d.groupId : null);
      const eid = r.met?.equipmentId ?? (d?.state === "assigned" ? d.equipmentId : null) ?? (gid ? utProviderRecord(next, gid)?.id ?? null : null);
      if (!eid || !P.equipment?.[eid] || !r.from?.dept || r.from.dept === "show") continue;
      const L = want.get(eid) ?? [];
      L.push({ dept: r.from.dept, systemId: r.from.systemId ?? null, kind: "service", svc: r.svc, req: r.key });
      want.set(eid, L);
    }
    let eqN = null;
    for (const e of Object.values(P.equipment ?? {})) {
      const cur = (e.associated ?? []).filter((a) => a.kind === "service");
      const w = (want.get(e.id) ?? []).filter((a) => a.dept !== e.ownerDept || (a.systemId ?? null) !== (e.ownerSystem ?? null));
      const sig = (L) => L.map((a) => `${a.req}|${a.dept}|${a.systemId ?? ""}`).sort().join(",");
      if (sig(cur) === sig(w)) continue;
      eqN = eqN ?? { ...P.equipment };
      eqN[e.id] = { ...e, associated: [...(e.associated ?? []).filter((a) => a.kind !== "service"), ...w] };
    }
    if (!decN && !eqN) return next;
    return { ...next, production: { ...P, ...eqN ? { equipment: eqN } : {}, ...decN ? { utility: { ...P.utility ?? { v: 1 }, reqs: decN } } : {} } };
  }
  /** The record that provides a group's service: a unit or line whose library kind belongs to the category, else its first primary line. */
  function utProviderRecord(f, gid) {
    const s = f.production?.systems?.[gid], kinds = UT_CAT[utCatOf(s)]?.kinds ?? [];
    const items = utItems(f, gid).filter((e) => e.kind !== "rack" && e.kind !== "case" && e.origin !== "calculated");
    return items.find((e) => kinds.includes(utProfile(f, e.profileId ?? f.devices?.[e.legacy?.deviceId]?.profileId)?.kind) || e.legacy?.deviceId && (utIsSwitch(f, e.legacy.deviceId) || utIsDistro(f, e.legacy.deviceId))) ?? items.find((e) => e.role === "primary") ?? null;
  }
  /** One group of the right category whose documented capacity has room: associate it. Anything less certain stays open. */
  function utAutoMatch(f, r, reqs, taken = new Map()) {
    const groups = utGroups(f).filter((s) => utCatOf(s) === r.cat);
    if (groups.length !== 1) return null;
    const g = groups[0];
    if (r.svc === "transmission") { const L = utInfra(g).location ?? {}; const a = [utArea(L.from) ?? L.from, utArea(L.to) ?? L.to].sort(); if (!r.areas || a.join("-") !== [...r.areas].sort().join("-")) return null; }
    const row = { network: "ports", poe: "poe", power: "outlets", transmission: "circuits", comms: "positions", workstation: "positions" }[r.svc];
    if (!row) return null;
    const cap = utCapacity(f, g.id, reqs).rows.find((x2) => x2.k === row);
    if (!cap) return null;
    const have = cap.ev === "documented" || cap.ev === "entered" ? cap.have : cap.doc ?? 0;
    if (have < cap.need + (taken.get(g.id) ?? 0) + (r.need ?? 1)) return null;
    return { groupId: g.id, equipmentId: null };
  }

  // ---------- section requirements (lifecycle) ----------
  function utSectionReqs(f) {
    const out = [];
    const groups = utGroups(f);
    const reqs = utDiscover(f);
    out.push(R("util:groups", groups.length ? `${groups.length} infrastructure group${groups.length === 1 ? "" : "s"} set up` : "At least one infrastructure group is set up", groups.length > 0, { dept: UT_DEPT, fix: { href: utHref("guide") } }));
    const loose = utLooseItems(f).filter((e) => e.kind !== "rack" && e.kind !== "case");
    if (loose.length) out.push(R("util:loose", `Every Utility item belongs to an infrastructure group (${loose.length} not grouped)`, false, { dept: UT_DEPT, fix: { href: utHref("equipment") } }));
    let V = null;
    try { V = runValidation(f); } catch {}
    for (const s of groups) {
      const st = utGroupState(f, s.id, V);
      out.push(R(`util:g:${s.id}`, st.confirmed ? `${s.name}: design confirmed by ${st.approval.by}` : `${s.name}: ${st.approval ? "changed since its design was confirmed" : st.ready ? "ready, waiting for design confirmation" : `step ${UT_STEPS.findIndex((x2) => x2[0] === st.next?.key) + 1} open \u00B7 ${st.next?.open?.[0] ?? st.next?.label ?? ""}`}`, st.confirmed, { dept: UT_DEPT, fix: { href: utHref("guide", s.id) } }));
    }
    const open = reqs.filter((r) => r.status === "open");
    out.push(R("util:reqs", open.length ? `${open.length} infrastructure need${open.length === 1 ? "" : "s"} from other departments not resolved` : `Every infrastructure need from other departments is resolved (${reqs.length})`, !open.length, { dept: UT_DEPT, fix: { href: utHref("deps") } }));
    return out;
  }
  var utHref = (tab, gid = null, extra = "") => `${prodHref(UT_DEPT)}?tab=${tab}${gid ? `&g=${gid}` : ""}${extra}`;
