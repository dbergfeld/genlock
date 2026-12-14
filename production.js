/* GENLOCK production layer: generated from src/production by tools/build.mjs. Do not edit by hand. */
(() => {
  var __defProp = Object.defineProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };

  // src/production/registry.js
  var registry_exports = {};
  __export(registry_exports, {
    BY_ID: () => BY_ID,
    CATEGORY_HINTS: () => CATEGORY_HINTS,
    DEPARTMENTS: () => DEPARTMENTS,
    DEPENDENCY_STATES: () => DEPENDENCY_STATES,
    ORIGINS: () => ORIGINS,
    PLAN_STEP_RULES: () => PLAN_STEP_RULES,
    PROVIDERS: () => PROVIDERS,
    SUPPLY_SOURCES: () => SUPPLY_SOURCES,
    SUPPORT_ROLES: () => SUPPORT_ROLES,
    childrenOf: () => childrenOf,
    deptForTool: () => deptForTool,
    getDept: () => getDept,
    normalizeSelection: () => normalizeSelection,
    suggestDept: () => suggestDept,
    topLevel: () => topLevel,
    workDepartments: () => workDepartments
  });
  var SUPPORT_ROLES = [
    { id: "primary", name: "Primary Equipment" },
    { id: "support", name: "Cable & Support Gear" },
    { id: "accessory", name: "Accessories" },
    { id: "spare", name: "Spare Equipment" },
    { id: "case", name: "Cases" }
  ];
  var SUPPLY_SOURCES = [
    { id: "company", name: "Company Inventory", pulls: true },
    { id: "subrental", name: "Subrental", pulls: false },
    { id: "client", name: "Client Supplied", pulls: false },
    { id: "venue", name: "Venue Supplied", pulls: false },
    { id: "vendor", name: "Third-Party Vendor", pulls: false },
    { id: "tbd", name: "To Be Determined", pulls: false }
  ];
  var ORIGINS = {
    calculated: "Calculated",
    package: "Equipment package",
    manual: "Manual",
    template: "Template",
    migrated: "Migrated from legacy show"
  };
  var DEPENDENCY_STATES = [
    { id: "outstanding", name: "Outstanding" },
    { id: "internal", name: "Internally fulfilled" },
    { id: "external", name: "Externally fulfilled" },
    { id: "na", name: "Not applicable" }
  ];
  var PROVIDERS = ["Another vendor", "Venue", "Client", "Another department", "Other"];
  var PLAN_STEP_RULES = {
    home: { always: true },
    led: { depts: ["screens"] },
    racks: { depts: ["engineering", "servers", "switching"], orRacks: true },
    "gear/profiles": { depts: ["cameras", "switching", "engineering"] },
    venue: { ops: true },
    truck: { ops: true },
    binder: { always: true }
  };
  var D = (x) => ({
    parent: null,
    children: [],
    dependencies: [],
    legacyTools: [],
    links: [],
    reportSections: [],
    supportCategories: ["Cables", "Power", "Hardware", "Consumables", "Tools"],
    ...x
  });
  var DEPARTMENTS = [
    D({
      id: "screens",
      name: "Screens",
      short: "Screens",
      color: "#FF8A3D",
      icon: "led",
      systemNoun: "screen",
      systemTypes: [
        { id: "led-wall", name: "LED wall" },
        { id: "led-floor", name: "LED floor" },
        { id: "led-structure", name: "LED structure" },
        { id: "shared", name: "Shared screen equipment" }
      ],
      equipmentCategories: ["LED tiles", "LED processing", "Data distribution", "Power distribution", "Frames & hardware", "Fibre", "Cases"],
      legacyTools: ["led"],
      links: [
        { label: "Design", tool: "led", view: "wall" },
        { label: "Processing", tool: "racks", view: "led-processing" },
        { label: "Data mapping", tool: "led", view: "data-plan" },
        { label: "Power", tool: "led", view: "power-plan" },
        { label: "Cable & support gear", tool: "led", view: "cable-support-gear" }
      ],
      dependencies: [
        { id: "rigging", label: "Rigging or ground support for flown/ground-supported screens", satisfiedBy: "rigging", when: "hasSystems" }
      ],
      reportSections: ["Screens", "LED processing", "LED power", "LED data"],
      systemFields: ["screenType", "tileModel", "dimensions", "cabinets", "resolution", "processor", "outputMapping", "dataDistribution", "redundancy", "powerDistribution"]
    }),
    D({
      id: "rigging",
      name: "Rigging",
      short: "Rigging",
      color: "#C9A227",
      icon: "truck",
      systemNoun: "rigging system",
      systemTypes: [
        { id: "flown", name: "Flown rig (truss + motors)" },
        { id: "ground-support", name: "Ground support" },
        { id: "package", name: "Standalone rigging package" }
      ],
      equipmentCategories: ["Truss", "Motors", "Motor controllers", "Motor cables", "Ground support", "Rigging hardware", "Slings", "Shackles", "Accessories"],
      reportSections: ["Rigging"],
      notice: "Equipment planning only. GENLOCK does not calculate structural loads or approve rigging. Load calculations, certification and sign-off come from a qualified rigger or engineer and are recorded here as an approval reference."
    }),
    D({
      id: "ppu",
      name: "PPU",
      short: "PPU",
      color: "#4C8DFF",
      icon: "ppu",
      container: true,
      children: ["cameras", "switching", "engineering"],
      systemTypes: [],
      equipmentCategories: []
    }),
    D({
      id: "cameras",
      name: "Cameras",
      short: "Cameras",
      parent: "ppu",
      color: "#4C8DFF",
      icon: "ppu",
      systemNoun: "camera chain",
      systemTypes: [
        { id: "hard", name: "Hard camera" },
        { id: "handheld", name: "Handheld camera" },
        { id: "robotic", name: "Robotic camera" },
        { id: "pov", name: "POV camera" },
        { id: "specialty", name: "Specialty camera" }
      ],
      equipmentCategories: ["Camera bodies", "Lenses", "Tripods", "Pedestals", "Robotic heads", "CCUs", "Remote panels", "Viewfinders", "Camera returns", "Zoom demands", "Focus demands", "Camera fiber", "Camera cabling", "Accessories"],
      chainParts: ["Camera body", "Lens", "Support (tripod/pedestal/robotic head)", "CCU", "RCP", "Viewfinder", "Zoom demand", "Focus demand", "Camera fiber"],
      links: [
        { label: "Camera plot", tool: "ppu", view: "production-patch" },
        { label: "PPU kits", tool: "ppu", view: "show-kit" }
      ],
      reportSections: ["Cameras"]
    }),
    D({
      id: "switching",
      name: "Switching",
      short: "Switching",
      parent: "ppu",
      color: "#38BDF8",
      icon: "signal",
      systemNoun: "switching system",
      systemTypes: [
        { id: "switcher", name: "Production switcher" },
        { id: "multiviewer", name: "Multiviewer & monitoring" }
      ],
      equipmentCategories: ["Switcher frames", "Control surfaces", "Multiviewers", "Monitors", "Converters", "Control network", "Cabling"],
      links: [{ label: "Switcher panels", tool: "racks", view: "switcher-panels" }],
      reportSections: ["Switching"]
    }),
    D({
      id: "engineering",
      name: "Engineering",
      short: "Engineering",
      parent: "ppu",
      color: "#A47BFF",
      icon: "racks",
      systemNoun: "engineering system",
      systemTypes: [
        { id: "eng-rack", name: "Engineering rack" },
        { id: "director-rack", name: "Director rack" },
        { id: "workstation", name: "Technical workstation" },
        { id: "routing", name: "Routing & distribution" },
        { id: "fiber", name: "Fiber transport" }
      ],
      equipmentCategories: ["Video routers", "Distribution amplifiers", "Reference & sync", "Monitoring", "Conversion", "Patch panels", "Network", "Fiber transport", "Test equipment"],
      links: [
        { label: "Rack builder", tool: "racks", view: "builder" },
        { label: "Patch panels", tool: "racks", view: "patch-panels" },
        { label: "PPU plan", tool: "racks", view: "ppu-plan" }
      ],
      reportSections: ["Engineering", "Racks"]
    }),
    D({
      id: "servers",
      name: "Servers",
      short: "Servers",
      color: "#F472B6",
      icon: "servers",
      systemNoun: "server system",
      systemTypes: [
        { id: "media-server", name: "Media server system" },
        { id: "playback", name: "Playback system" }
      ],
      equipmentCategories: ["Media servers", "Playback", "Server hardware", "Network switches", "KVM", "Control workstations", "Monitors", "Output adapters", "Converters", "Fiber transport", "UPS", "Racks", "Cabling"],
      links: [
        { label: "Server package", tool: "servers", view: "package" },
        { label: "Server looms", tool: "servers", view: "looms" },
        { label: "Commissioning", tool: "servers", view: "commissioning" }
      ],
      reportSections: ["Servers"]
    }),
    D({
      id: "additional",
      name: "Additional Equipment",
      short: "Additional",
      color: "#D4B483",
      icon: "gear",
      systemNoun: "equipment group",
      systemTypes: [{ id: "group", name: "Equipment group" }],
      equipmentCategories: ["General", "Power", "Network", "Comms", "Recording", "Expendables"],
      reportSections: ["Additional equipment"]
    })
  ];
  var BY_ID = Object.fromEntries(DEPARTMENTS.map((d) => [d.id, d]));
  function getDept(id) {
    return BY_ID[id] ?? null;
  }
  function workDepartments() {
    return DEPARTMENTS.filter((d) => !d.container);
  }
  function topLevel() {
    return DEPARTMENTS.filter((d) => !d.parent);
  }
  function childrenOf(id) {
    return (BY_ID[id]?.children ?? []).map((c) => BY_ID[c]);
  }
  function normalizeSelection(ids) {
    const out = /* @__PURE__ */ new Set();
    for (const id of ids ?? []) {
      const d = BY_ID[id];
      if (!d) continue;
      if (d.container) continue;
      out.add(id);
      if (d.parent) out.add(d.parent);
    }
    return [...out];
  }
  function deptForTool(tool, view) {
    if (tool === "led") return ["screens"];
    if (tool === "ppu") {
      if (view === "server-kit") return ["servers"];
      return ["cameras", "switching", "engineering"];
    }
    if (tool === "servers") return ["servers"];
    return null;
  }
  var CATEGORY_HINTS = [
    { dept: "screens", test: /\b(led|tile|xd\b|tessera|brompton|novastar|sx40|s8|mx40|roe|carbon|vanish|black ?pearl|led processing)\b/i },
    { dept: "cameras", test: /\b(camera|ccu|hxc|lens|tripod|pedestal|viewfinder|rcp|smpte|robotic|ptz)\b/i },
    { dept: "switching", test: /\b(switcher|atem|carbonite|kahuna|karrera|acuity|multiview|mv\b|control surface)\b/i },
    { dept: "servers", test: /\b(media server|disguise|d3|vx ?4|gx ?[23]|hippo|mbox|resolume|pixera|playback|kvm)\b/i },
    { dept: "engineering", test: /\b(router|videohub|da\b|distribution amp|sync|genlock|reference|tri-?level|patch panel|converter|fiber|fibre|frame sync|hyperdeck|recorder|scope|waveform)\b/i },
    { dept: "rigging", test: /\b(truss|motor|chain hoist|shackle|sling|spanset|ground support|pre-?rig|rigging|bumper|header|ladder)\b/i }
  ];
  function suggestDept(text) {
    for (const h2 of CATEGORY_HINTS) if (h2.test.test(text ?? "")) return h2.dept;
    return null;
  }

  // src/production/model.js
  var model_exports = {};
  __export(model_exports, {
    SCHEMA_VERSION: () => SCHEMA_VERSION,
    activeDepts: () => activeDepts,
    addDepartment: () => addDepartment,
    addSystem: () => addSystem,
    archiveDepartment: () => archiveDepartment,
    archivedDepts: () => archivedDepts,
    cap: () => cap,
    clone: () => clone,
    dependencyList: () => dependencyList,
    deptState: () => deptState,
    duplicateSystem: () => duplicateSystem,
    emptyProduction: () => emptyProduction,
    isActive: () => isActive,
    isEmptyScope: () => isEmptyScope,
    isPopulated: () => isPopulated,
    liveEquipment: () => liveEquipment,
    markReviewed: () => markReviewed,
    needsReview: () => needsReview,
    now: () => now,
    prod: () => prod,
    removalImpact: () => removalImpact,
    removeSystem: () => removeSystem,
    renameSystem: () => renameSystem,
    restoreDepartment: () => restoreDepartment,
    restoreSystem: () => restoreSystem,
    setDependency: () => setDependency,
    setScope: () => setScope,
    systemsOf: () => systemsOf,
    uid: () => uid,
    uniqueName: () => uniqueName,
    updateSystem: () => updateSystem
  });
  var SCHEMA_VERSION = 1;
  function uid() {
    const c = globalThis.crypto;
    if (c?.randomUUID) return c.randomUUID();
    return "p-" + Math.random().toString(36).slice(2) + Date.now().toString(36);
  }
  var now = () => (/* @__PURE__ */ new Date()).toISOString();
  function clone(x) {
    return x === void 0 ? void 0 : JSON.parse(JSON.stringify(x));
  }
  function emptyProduction(origin = "blank") {
    return {
      schemaVersion: SCHEMA_VERSION,
      origin,
      // blank | scope | template | copy | migration | quote
      departments: {},
      systems: {},
      equipment: {},
      allocations: {},
      connections: {},
      dependencies: {},
      rackAssignments: {},
      caseAssignments: {},
      cableAssignments: {},
      packages: {},
      log: []
    };
  }
  function prod(file) {
    if (!file.production || typeof file.production !== "object") file.production = emptyProduction("blank");
    const p = file.production;
    const base = emptyProduction(p.origin ?? "blank");
    for (const k of Object.keys(base)) if (p[k] === void 0) p[k] = base[k];
    return p;
  }
  function log(file, action, detail) {
    const p = prod(file);
    p.log.push({ at: now(), action, detail });
    if (p.log.length > 200) p.log.splice(0, p.log.length - 200);
  }
  function deptState(file, id) {
    return file.production?.departments?.[id] ?? null;
  }
  function isActive(file, id) {
    const d = getDept(id);
    if (!d) return false;
    if (d.container) return d.children.some((c) => isActive(file, c));
    return deptState(file, id)?.status === "active";
  }
  function activeDepts(file) {
    return Object.keys(BY_ID).filter((id) => !BY_ID[id].container && isActive(file, id));
  }
  function archivedDepts(file) {
    return Object.keys(BY_ID).filter((id) => deptState(file, id)?.status === "archived");
  }
  function isEmptyScope(file) {
    return activeDepts(file).length === 0 && liveEquipment(file).length === 0;
  }
  function addDepartment(file, id) {
    const d = getDept(id);
    if (!d) throw new Error(`Unknown department ${id}`);
    if (d.container) {
      return [];
    }
    const p = prod(file);
    const cur = p.departments[id];
    if (cur?.status === "active") return [];
    if (cur?.status === "archived") {
      restoreDepartment(file, id);
      return [id];
    }
    p.departments[id] = { id, status: "active", addedAt: now(), settings: {} };
    log(file, "add-department", id);
    return [id];
  }
  function markReviewed(file, id) {
    const d = prod(file).departments[id];
    if (!d) throw new Error(`${getDept(id)?.name ?? id} is not in this show's production scope.`);
    d.reviewed = now();
    log(file, "review-department", id);
  }
  function needsReview(file, id) {
    const d = file.production?.departments?.[id];
    return !!(d && d.migrated && !d.reviewed);
  }
  function setScope(file, ids) {
    const added = [];
    for (const id of normalizeSelection(ids)) added.push(...addDepartment(file, id));
    return added;
  }
  function systemsOf(file, dept, { archived = false } = {}) {
    return Object.values(file.production?.systems ?? {}).filter((s) => s.dept === dept && (archived || !s.archived)).sort((a, b) => (a.order ?? 0) - (b.order ?? 0) || a.name.localeCompare(b.name));
  }
  function liveEquipment(file) {
    const p = file.production;
    if (!p) return [];
    return Object.values(p.equipment).filter((e) => !e.archived && !e.removed);
  }
  function isPopulated(file, id) {
    const p = file.production;
    if (!p) return false;
    return Object.values(p.systems).some((s) => s.dept === id) || Object.values(p.equipment).some((e) => e.ownerDept === id || (e.associated ?? []).some((a) => a.dept === id)) || Object.values(p.connections).some((c) => c.from?.dept === id || c.to?.dept === id);
  }
  function removalImpact(file, id, readiness2) {
    const p = prod(file);
    const systems = systemsOf(file, id);
    const sysIds = new Set(systems.map((s) => s.id));
    const owned = Object.values(p.equipment).filter((e) => !e.removed && e.ownerDept === id);
    const sharedOut = owned.filter((e) => (e.associated ?? []).some((a) => a.dept !== id));
    const sharedIn = Object.values(p.equipment).filter(
      (e) => !e.removed && e.ownerDept !== id && (e.associated ?? []).some((a) => a.dept === id)
    );
    const connections = Object.values(p.connections).filter((c) => c.from?.dept === id || c.to?.dept === id);
    const cases = owned.filter((e) => e.caseId);
    const legacyCases = Object.entries(p.caseAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
    const racks = Object.entries(p.rackAssignments).filter(([, a]) => a.dept === id).map(([k]) => k);
    const rentalworks = owned.filter((e) => e.rwRef?.icode || e.rwRef?.quote);
    const confirmed = owned.filter((e) => e.status === "confirmed");
    const deps = Object.values(p.dependencies).filter((d) => d.dept === id || d.fulfilledBy === id);
    const out = {
      dept: id,
      populated: isPopulated(file, id),
      systems,
      equipment: owned,
      shared: [...sharedOut, ...sharedIn],
      connections,
      cases,
      legacyCases,
      racks,
      rentalworks,
      approvals: confirmed,
      dependencies: deps,
      legacyData: systems.filter((s) => s.links?.ledWallId).map((s) => s.links.ledWallId),
      sysIds: [...sysIds]
    };
    if (readiness2) {
      const before = readiness2(file);
      const sim = clone(file);
      archiveDepartment(sim, id, {});
      const after = readiness2(sim);
      out.readiness = { before, after };
    }
    return out;
  }
  function archiveDepartment(file, id, { shared = "move-shared", reassignTo = null } = {}) {
    const p = prod(file);
    const st = p.departments[id];
    if (!st) return false;
    if (!isPopulated(file, id)) {
      delete p.departments[id];
      for (const [k, d] of Object.entries(p.dependencies)) if (d.dept === id) delete p.dependencies[k];
      log(file, "remove-empty-department", id);
      return true;
    }
    const archive = { at: now(), systems: [], equipment: [], moved: [] };
    for (const s of Object.values(p.systems)) {
      if (s.dept === id && !s.archived) {
        s.archived = true;
        s.archivedWithDept = true;
        archive.systems.push(s.id);
      }
    }
    for (const e of Object.values(p.equipment)) {
      if (e.removed) continue;
      const others = (e.associated ?? []).filter((a) => a.dept !== id);
      if (e.ownerDept === id) {
        if (others.length || e.shared) {
          const to = shared === "reassign" && reassignTo && isActive(file, reassignTo) ? reassignTo : "shared";
          archive.moved.push({ id: e.id, from: id, fromSystem: e.ownerSystem ?? null, to });
          e.ownerDept = to;
          e.ownerSystem = to === "shared" ? null : others.find((a) => a.dept === to)?.systemId ?? null;
          e.shared = to === "shared" ? true : e.shared;
        } else {
          e.archived = true;
          archive.equipment.push(e.id);
        }
      }
    }
    st.status = "archived";
    st.archivedAt = archive.at;
    st.archive = archive;
    log(file, "archive-department", id);
    return true;
  }
  function restoreDepartment(file, id) {
    const p = prod(file);
    const st = p.departments[id];
    if (!st || st.status !== "archived") return false;
    const a = st.archive ?? { systems: [], equipment: [], moved: [] };
    for (const sid of a.systems) if (p.systems[sid]) {
      p.systems[sid].archived = false;
      delete p.systems[sid].archivedWithDept;
    }
    for (const eid of a.equipment) if (p.equipment[eid]) p.equipment[eid].archived = false;
    for (const m of a.moved) {
      const e = p.equipment[m.id];
      if (e && e.ownerDept === m.to) {
        e.ownerDept = m.from;
        e.ownerSystem = m.fromSystem;
      }
    }
    st.status = "active";
    st.restoredAt = now();
    delete st.archive;
    delete st.archivedAt;
    if (getDept(id)?.parent) {
    }
    log(file, "restore-department", id);
    return true;
  }
  function addSystem(file, dept, fields = {}) {
    const d = getDept(dept);
    if (!d || d.container) throw new Error(`Systems belong to a work department, not ${dept}`);
    if (!isActive(file, dept)) throw new Error(`Add ${d.name} to the production scope first.`);
    const p = prod(file);
    const n = systemsOf(file, dept, { archived: true }).length;
    const id = fields.id ?? uid();
    p.systems[id] = {
      id,
      dept,
      type: fields.type ?? d.systemTypes[0]?.id ?? "group",
      name: (fields.name ?? `${cap(d.systemNoun ?? "system")} ${n + 1}`).trim(),
      order: fields.order ?? n,
      links: fields.links ?? {},
      settings: fields.settings ?? {},
      outputs: fields.outputs ?? [],
      supply: fields.supply ?? null,
      notes: fields.notes ?? "",
      createdAt: now(),
      origin: fields.origin ?? "manual"
    };
    log(file, "add-system", `${dept}:${p.systems[id].name}`);
    return p.systems[id];
  }
  function renameSystem(file, id, name) {
    const s = prod(file).systems[id];
    if (!s || !name?.trim()) return false;
    s.name = name.trim();
    return true;
  }
  function updateSystem(file, id, patch) {
    const s = prod(file).systems[id];
    if (!s) return false;
    Object.assign(s, patch);
    return true;
  }
  function removeSystem(file, id) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) return false;
    const eq = Object.values(p.equipment).filter((e) => !e.removed && e.ownerSystem === id);
    const refs = Object.values(p.equipment).filter((e) => (e.associated ?? []).some((a) => a.systemId === id));
    if (!eq.length && !refs.length && !s.links?.ledWallId) {
      delete p.systems[id];
      return "deleted";
    }
    s.archived = true;
    for (const e of eq) {
      if ((e.associated ?? []).some((a) => a.systemId !== id)) {
        e.ownerSystem = null;
        e.shared = true;
      } else e.archived = true;
    }
    return "archived";
  }
  function restoreSystem(file, id) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) return false;
    s.archived = false;
    for (const e of Object.values(p.equipment)) if (e.ownerSystem === id) e.archived = false;
    return true;
  }
  function duplicateSystem(file, id, { name } = {}) {
    const p = prod(file);
    const s = p.systems[id];
    if (!s) throw new Error("No such system");
    const copy = clone(s);
    copy.id = uid();
    copy.name = name ?? uniqueName(file, s.dept, `${s.name} copy`);
    copy.order = systemsOf(file, s.dept, { archived: true }).length;
    copy.createdAt = now();
    copy.origin = "duplicate";
    copy.duplicatedFrom = s.id;
    copy.archived = false;
    if (s.links?.ledWallId && file.ledWalls?.[s.links.ledWallId]) {
      const w = clone(file.ledWalls[s.links.ledWallId]);
      w.id = uid();
      w.name = copy.name;
      if (w.power?.breakouts) w.power.breakouts = w.power.breakouts.map((b) => ({ ...b, id: uid(), distroPortId: null }));
      if (w.data) w.data = { ...w.data, fibre: {}, confirmed: false };
      file.ledWalls[w.id] = w;
      copy.links = { ...copy.links, ledWallId: w.id };
    }
    p.systems[copy.id] = copy;
    for (const e of Object.values(p.equipment)) {
      if (e.removed || e.archived) continue;
      if (e.ownerSystem === s.id && !e.shared) {
        const ne = clone(e);
        ne.id = uid();
        ne.ownerSystem = copy.id;
        ne.status = "unconfirmed";
        ne.caseId = null;
        ne.legacy = void 0;
        delete ne.legacy;
        ne.associated = (ne.associated ?? []).map((a) => a.systemId === s.id ? { ...a, systemId: copy.id } : a);
        if (ne.calcKey) ne.calcKey = ne.calcKey;
        p.equipment[ne.id] = ne;
      } else if ((e.associated ?? []).some((a) => a.systemId === s.id) || e.ownerSystem === s.id && e.shared) {
        e.associated = [...e.associated ?? [], { dept: copy.dept, systemId: copy.id, kind: "reference" }];
      }
    }
    log(file, "duplicate-system", `${s.name} \u2192 ${copy.name}`);
    return copy;
  }
  function uniqueName(file, dept, base) {
    const names = new Set(systemsOf(file, dept, { archived: true }).map((s) => s.name));
    if (!names.has(base)) return base;
    for (let i = 2; ; i++) if (!names.has(`${base} ${i}`)) return `${base} ${i}`;
  }
  function dependencyList(file) {
    const out = [];
    const p = file.production ?? {};
    for (const id of activeDepts(file)) {
      const d = getDept(id);
      for (const dep of d.dependencies ?? []) {
        if (dep.when === "hasSystems" && !systemsOf(file, id).length) continue;
        const key2 = `${id}:${dep.id}`;
        const rec = p.dependencies?.[key2];
        let status = rec?.status ?? null;
        if (!status || status === "outstanding") status = isActive(file, dep.satisfiedBy) ? "internal" : "outstanding";
        out.push({ key: key2, dept: id, need: dep.id, label: dep.label, satisfiedBy: dep.satisfiedBy, status, provider: rec?.provider ?? null, note: rec?.note ?? "" });
      }
    }
    return out;
  }
  function setDependency(file, key2, { status, provider = null, note = "" }) {
    const [dept, need] = key2.split(":");
    prod(file).dependencies[key2] = { key: key2, dept, need, status, provider, note, at: now() };
  }
  function cap(s) {
    return s ? s[0].toUpperCase() + s.slice(1) : s;
  }

  // src/production/equipment.js
  var equipment_exports = {};
  __export(equipment_exports, {
    OWNER_SHARED: () => OWNER_SHARED,
    OWNER_UNASSIGNED: () => OWNER_UNASSIGNED,
    addEquipment: () => addEquipment,
    applyCalculated: () => applyCalculated,
    applyItems: () => applyItems,
    consolidated: () => consolidated,
    counts: () => counts,
    deptStats: () => deptStats,
    equipmentForDept: () => equipmentForDept,
    equipmentForSystem: () => equipmentForSystem,
    makeItem: () => makeItem,
    moveToShared: () => moveToShared,
    pullList: () => pullList,
    qtyOf: () => qtyOf,
    removeEquipment: () => removeEquipment,
    savePackage: () => savePackage,
    setOverride: () => setOverride,
    shareEquipment: () => shareEquipment,
    stripItem: () => stripItem,
    summary: () => summary,
    systemsWithEquipment: () => systemsWithEquipment,
    unshareEquipment: () => unshareEquipment,
    updateEquipment: () => updateEquipment
  });
  var PULLS = new Set(SUPPLY_SOURCES.filter((s) => s.pulls).map((s) => s.id));
  var OWNER_SHARED = "shared";
  var OWNER_UNASSIGNED = "unassigned";
  function qtyOf(e) {
    return e.override?.qty ?? e.qty ?? 0;
  }
  function checkOwner(file, dept) {
    if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) return;
    const d = getDept(dept);
    if (!d || d.container) throw new Error(`Unknown department ${dept}`);
    if (!isActive(file, dept)) throw new Error(`${d.name} is not in this show's production scope. Add the department first, or put the item in Shared resources.`);
  }
  function makeItem(fields) {
    return {
      id: fields.id ?? uid(),
      profileId: fields.profileId ?? null,
      name: (fields.name ?? "").trim() || "Unnamed item",
      manufacturer: fields.manufacturer ?? "",
      model: fields.model ?? "",
      category: fields.category ?? "",
      role: fields.role ?? "primary",
      qty: Math.max(0, Number(fields.qty ?? 1) || 0),
      ownerDept: fields.ownerDept ?? OWNER_UNASSIGNED,
      ownerSystem: fields.ownerSystem ?? null,
      associated: fields.associated ?? [],
      shared: !!fields.shared,
      supply: fields.supply ?? "company",
      provider: fields.provider ?? "",
      caseId: fields.caseId ?? null,
      rwRef: fields.rwRef ?? null,
      notes: fields.notes ?? "",
      origin: fields.origin ?? "manual",
      status: fields.status ?? "unconfirmed",
      createdAt: now(),
      ...fields.calcKey ? { calcKey: fields.calcKey, calcQty: fields.qty ?? 0 } : {},
      ...fields.packageId ? { packageId: fields.packageId } : {},
      ...fields.templateId ? { templateId: fields.templateId } : {},
      ...fields.legacy ? { legacy: fields.legacy } : {}
    };
  }
  function addEquipment(file, fields) {
    checkOwner(file, fields.ownerDept ?? OWNER_UNASSIGNED);
    if (fields.ownerSystem) {
      const s = file.production?.systems?.[fields.ownerSystem];
      if (!s || s.dept !== fields.ownerDept) throw new Error("That system belongs to another department.");
    }
    const p = prod(file);
    const e = makeItem({ origin: "manual", ...fields });
    p.equipment[e.id] = e;
    return e;
  }
  function updateEquipment(file, id, patch) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (patch.ownerDept && patch.ownerDept !== e.ownerDept) checkOwner(file, patch.ownerDept);
    const allowed = ["name", "manufacturer", "model", "category", "role", "supply", "provider", "caseId", "rwRef", "notes", "status", "ownerDept", "ownerSystem", "shared", "profileId"];
    for (const k of allowed) if (k in patch) e[k] = patch[k];
    if ("qty" in patch) {
      const q = Math.max(0, Number(patch.qty) || 0);
      if (e.calcKey) setOverride(file, id, q);
      else e.qty = q;
    }
    e.updatedAt = now();
    return e;
  }
  function setOverride(file, id, qty, by = "") {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (qty === null || qty === void 0 || e.calcKey && Number(qty) === e.calcQty) {
      delete e.override;
    } else {
      e.override = { qty: Math.max(0, Number(qty) || 0), at: now(), by, calcQtyAtOverride: e.calcQty ?? e.qty };
    }
    return e;
  }
  function removeEquipment(file, id, { fromDept = null, force = false } = {}) {
    const p = prod(file);
    const e = p.equipment[id];
    if (!e) return "missing";
    if (fromDept && e.ownerDept !== fromDept && (e.associated ?? []).some((a) => a.dept === fromDept)) {
      e.associated = e.associated.filter((a) => a.dept !== fromDept);
      return "detached";
    }
    const protectedRec = e.status === "confirmed" || e.caseId || e.rwRef?.icode || e.legacy;
    if (protectedRec && !force) {
      e.removed = true;
      e.removedAt = now();
      return "marked-removed";
    }
    delete p.equipment[id];
    for (const [k, a] of Object.entries(p.allocations)) if (a.equipmentId === id) delete p.allocations[k];
    return "deleted";
  }
  function shareEquipment(file, id, dept, systemId = null, { qty = null, kind = "reference" } = {}) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    checkOwner(file, dept);
    e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && a.systemId === systemId));
    e.associated.push({ dept, systemId, kind, ...qty ? { qty } : {} });
    if (kind === "allocation" && qty) {
      const aid = uid();
      prod(file).allocations[aid] = { id: aid, equipmentId: id, dept, systemId, qty };
    }
    return e;
  }
  function unshareEquipment(file, id, dept, systemId = null) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    e.associated = (e.associated ?? []).filter((a) => !(a.dept === dept && (systemId === null || a.systemId === systemId)));
    for (const [k, a] of Object.entries(prod(file).allocations)) if (a.equipmentId === id && a.dept === dept) delete prod(file).allocations[k];
    return e;
  }
  function moveToShared(file, id) {
    const e = prod(file).equipment[id];
    if (!e) return null;
    if (e.ownerDept && e.ownerDept !== OWNER_SHARED && e.ownerDept !== OWNER_UNASSIGNED) {
      e.associated = [...(e.associated ?? []).filter((a) => a.dept !== e.ownerDept), { dept: e.ownerDept, systemId: e.ownerSystem, kind: "reference" }];
    }
    e.ownerDept = OWNER_SHARED;
    e.ownerSystem = null;
    e.shared = true;
    return e;
  }
  function applyCalculated(file, systemId, items, { source = "calculation" } = {}) {
    const p = prod(file);
    const s = p.systems[systemId];
    if (!s) throw new Error("No such system");
    const existing = Object.values(p.equipment).filter((e) => e.ownerSystem === systemId && e.origin === "calculated" && e.calcKey);
    const byKey = new Map(existing.map((e) => [e.calcKey, e]));
    const seen = /* @__PURE__ */ new Set();
    const res = { added: 0, updated: 0, unchanged: 0, stale: 0, removed: 0 };
    for (const it of items) {
      if (!it.calcKey) throw new Error("Calculated items need a calcKey");
      seen.add(it.calcKey);
      const q = Math.max(0, Number(it.qty) || 0);
      const cur = byKey.get(it.calcKey);
      if (!cur) {
        const supply = it.supply ?? (source === "template" ? "tbd" : void 0);
        const e = makeItem({ ...it, ...supply ? { supply } : {}, qty: q, origin: "calculated", ownerDept: s.dept, ownerSystem: systemId, calcSource: source });
        e.calcSource = source;
        p.equipment[e.id] = e;
        res.added++;
        continue;
      }
      delete cur.calcStale;
      const changed = cur.calcQty !== q || cur.name !== (it.name ?? cur.name);
      if (cur.override && cur.calcQty !== q) cur.override.calcChanged = true;
      cur.calcQty = q;
      cur.qty = q;
      for (const k of ["name", "profileId", "category", "role", "manufacturer", "model"]) if (it[k] !== void 0) cur[k] = it[k];
      cur.calcAt = now();
      changed ? res.updated++ : res.unchanged++;
    }
    for (const e of existing) {
      if (seen.has(e.calcKey)) continue;
      if (e.override || e.status === "confirmed" || e.caseId || e.rwRef?.icode) {
        e.calcStale = true;
        e.calcQty = 0;
        e.qty = 0;
        res.stale++;
      } else {
        delete p.equipment[e.id];
        res.removed++;
      }
    }
    s.calculatedAt = now();
    return res;
  }
  function equipmentForDept(file, dept, { systemId } = {}) {
    return Object.values(file.production?.equipment ?? {}).filter((e) => {
      if (e.removed || e.archived) return false;
      const own = e.ownerDept === dept && (systemId === void 0 || e.ownerSystem === systemId);
      const assoc = (e.associated ?? []).some((a) => a.dept === dept && (systemId === void 0 || a.systemId === systemId));
      return own || assoc;
    });
  }
  function equipmentForSystem(file, systemId) {
    return Object.values(file.production?.equipment ?? {}).filter(
      (e) => !e.removed && !e.archived && (e.ownerSystem === systemId || (e.associated ?? []).some((a) => a.systemId === systemId))
    );
  }
  function counts(file, e) {
    if (e.removed || e.archived) return false;
    if (e.ownerDept === OWNER_SHARED || e.ownerDept === OWNER_UNASSIGNED) return true;
    return isActive(file, e.ownerDept);
  }
  function key(e) {
    return e.profileId ? `p:${e.profileId}` : `n:${(e.manufacturer + " " + e.model + " " + e.name).toLowerCase().replace(/\s+/g, " ").trim()}`;
  }
  function consolidated(file) {
    const rows = /* @__PURE__ */ new Map();
    for (const e of Object.values(file.production?.equipment ?? {})) {
      if (!counts(file, e)) continue;
      const k = key(e);
      let r = rows.get(k);
      if (!r) {
        r = { key: k, name: e.name, manufacturer: e.manufacturer, model: e.model, category: e.category, profileId: e.profileId, total: 0, pull: 0, bySupply: {}, depts: /* @__PURE__ */ new Set(), records: [], icodes: /* @__PURE__ */ new Set() };
        rows.set(k, r);
      }
      const q = qtyOf(e);
      r.total += q;
      if (PULLS.has(e.supply)) r.pull += q;
      r.bySupply[e.supply] = (r.bySupply[e.supply] ?? 0) + q;
      r.depts.add(e.ownerDept);
      for (const a of e.associated ?? []) r.depts.add(a.dept);
      r.records.push(e.id);
      if (e.rwRef?.icode) r.icodes.add(e.rwRef.icode);
    }
    return [...rows.values()].map((r) => ({ ...r, depts: [...r.depts], icodes: [...r.icodes] })).sort((a, b) => (a.category || "").localeCompare(b.category || "") || a.name.localeCompare(b.name));
  }
  function pullList(file) {
    return consolidated(file).filter((r) => r.pull > 0).map((r) => ({ ...r, qty: r.pull }));
  }
  function summary(file) {
    const rows = consolidated(file);
    const live = Object.values(file.production?.equipment ?? {}).filter((e) => counts(file, e));
    return {
      lines: rows.length,
      total: rows.reduce((a, r) => a + r.total, 0),
      pull: rows.reduce((a, r) => a + r.pull, 0),
      external: rows.reduce((a, r) => a + (r.total - r.pull), 0),
      unconfirmed: live.filter((e) => e.status !== "confirmed").length,
      confirmed: live.filter((e) => e.status === "confirmed").length,
      tbd: live.filter((e) => e.supply === "tbd").length,
      unassigned: live.filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
      shared: live.filter((e) => e.ownerDept === OWNER_SHARED || (e.associated ?? []).length > 0).length,
      overridden: live.filter((e) => e.override).length
    };
  }
  function deptStats(file, dept) {
    const eq = equipmentForDept(file, dept);
    return {
      // equipment groups (type 'shared') are not counted as screens/systems
      systems: systemsOf(file, dept).filter((s) => s.type !== "shared").length,
      equipment: eq.reduce((a, e) => a + qtyOf(e), 0),
      lines: eq.length,
      unconfirmed: eq.filter((e) => e.status !== "confirmed").length,
      tbd: eq.filter((e) => e.supply === "tbd").length
    };
  }
  function savePackage(file, { name, dept, items }) {
    const id = uid();
    prod(file).packages[id] = { id, name, dept, items: items.map(stripItem), createdAt: now() };
    return prod(file).packages[id];
  }
  function stripItem(e) {
    return { name: e.name, manufacturer: e.manufacturer ?? "", model: e.model ?? "", category: e.category ?? "", role: e.role ?? "primary", qty: qtyOf(e) || e.qty || 1, profileId: e.profileId ?? null, supply: e.supply ?? "company", notes: e.notes ?? "" };
  }
  function applyItems(file, { dept, systemId = null, items, origin = "package", packageId = null, templateId = null }) {
    checkOwner(file, dept);
    const p = prod(file);
    const made = [];
    for (const it of items) {
      const e = makeItem({ ...stripItem(it), supply: it.supply ?? "company", ownerDept: dept, ownerSystem: systemId, origin, packageId, templateId });
      p.equipment[e.id] = e;
      made.push(e);
    }
    return made;
  }
  function systemsWithEquipment(file, dept) {
    return systemsOf(file, dept).map((s) => ({ system: s, equipment: equipmentForSystem(file, s.id) }));
  }

  // src/production/connections.js
  var connections_exports = {};
  __export(connections_exports, {
    addConnection: () => addConnection,
    assignCable: () => assignCable,
    assignRack: () => assignRack,
    connectionsFor: () => connectionsFor,
    isCrossDept: () => isCrossDept,
    legacyCableDept: () => legacyCableDept,
    legacyCablesFor: () => legacyCablesFor,
    racksFor: () => racksFor,
    removeConnection: () => removeConnection
  });
  function addConnection(file, { from, to, type = "SDI", length = null, qty = 1, loom = "", caseId = null, cableId = null, notes = "" }) {
    for (const ep of [from, to]) {
      if (!ep) throw new Error("A connection needs two endpoints");
      if (ep.external) continue;
      if (!getDept(ep.dept)) throw new Error(`Unknown department ${ep.dept}`);
      if (!isActive(file, ep.dept) && ep.dept !== "shared") throw new Error(`${getDept(ep.dept).name} is not in scope. Use an external endpoint instead.`);
    }
    const id = uid();
    prod(file).connections[id] = { id, from, to, type, length, qty, loom, caseId, cableId, notes, createdAt: now() };
    return prod(file).connections[id];
  }
  function removeConnection(file, id) {
    delete prod(file).connections[id];
  }
  function connectionsFor(file, dept, systemId) {
    return Object.values(file.production?.connections ?? {}).filter(
      (c) => [c.from, c.to].some((ep) => ep && !ep.external && ep.dept === dept && (systemId === void 0 || ep.systemId === systemId))
    );
  }
  function isCrossDept(c) {
    const a = c.from?.external ? "external" : c.from?.dept;
    const b = c.to?.external ? "external" : c.to?.dept;
    return a !== b;
  }
  function legacyCableDept(file, cable) {
    const a = file.production?.cableAssignments?.[cable.id];
    if (a) return a.dept;
    const o = String(cable.origin ?? "");
    if (o.startsWith("led:")) return "screens";
    if (o.startsWith("srv") || o.startsWith("server")) return "servers";
    const dev = (pid) => file.devices?.[file.ports?.[pid]?.deviceId];
    const own = (d) => d ? file.production?.equipment && Object.values(file.production.equipment).find((e) => e.legacy?.deviceId === d.id)?.ownerDept : null;
    const s = own(dev(cable.source_port_id));
    const t = own(dev(cable.destination_port_id));
    if (s && s === t) return s;
    return s || t ? "shared" : "unassigned";
  }
  function assignCable(file, cableId, dept, systemId = null) {
    prod(file).cableAssignments[cableId] = { dept, systemId };
  }
  function legacyCablesFor(file, dept) {
    return Object.values(file.cables ?? {}).filter((c) => legacyCableDept(file, c) === dept);
  }
  function assignRack(file, rackId, dept, systemId = null) {
    if (dept !== "shared" && !isActive(file, dept)) throw new Error(`${getDept(dept)?.name ?? dept} is not in scope.`);
    prod(file).rackAssignments[rackId] = { dept, systemId };
  }
  function racksFor(file, dept) {
    return Object.values(file.racks ?? {}).filter((r) => (file.production?.rackAssignments?.[r.id]?.dept ?? "shared") === dept);
  }

  // src/production/calc.js
  var calc_exports = {};
  __export(calc_exports, {
    CALCULATORS: () => CALCULATORS,
    calculatorFor: () => calculatorFor,
    cameraCalc: () => cameraCalc,
    riggingCalc: () => riggingCalc,
    screenCalc: () => screenCalc,
    serverCalc: () => serverCalc,
    switchingCalc: () => switchingCalc
  });
  function screenCalc(file, system, derivedLed2) {
    const wid = system.links?.ledWallId;
    const w = wid ? file.ledWalls?.[wid] : null;
    if (!w) return null;
    const d = (derivedLed2 ?? []).find((x) => x.wall?.id === wid);
    const tile = file.gearProfiles?.[w.tileProfileId];
    const tileName = tile?.name ?? (w.tileProfileId ? w.tileProfileId : null);
    const tiles = d?.tiles ?? w.cols * w.rows;
    const spares = d?.spares ?? Math.ceil(tiles * (w.sparesPct ?? 0) / 100);
    const items = [];
    if (tileName && tiles > 0) {
      items.push({ calcKey: "tiles", name: tileName, profileId: w.tileProfileId, category: "LED tiles", role: "primary", qty: tiles });
      if (spares > 0) items.push({ calcKey: "spares", name: `${tileName} (spare)`, profileId: w.tileProfileId, category: "LED tiles", role: "spare", qty: spares });
    }
    if (d) {
      if (d.processors > 0) items.push({ calcKey: "processors", name: "LED processor", category: "LED processing", role: "primary", qty: d.processors, note: d.procBackup ? "includes backup" : "" });
      if (d.xds > 0) items.push({ calcKey: "xds", name: "Data distribution unit (XD)", category: "Data distribution", role: "primary", qty: d.xds });
      if (d.breakouts > 0) items.push({ calcKey: "breakouts", name: "Power breakout", category: "Power distribution", role: "support", qty: d.breakouts });
      if (d.homeruns?.length) items.push({ calcKey: "homeruns", name: "Power homerun", category: "Power distribution", role: "support", qty: d.homeruns.length });
      if (d.runs > 0) items.push({ calcKey: "datarun", name: "Data run (etherCON)", category: "Data distribution", role: "support", qty: d.runs });
    } else {
      const xd = Number(w.data?.xdCount) || 0;
      if (xd > 0) items.push({ calcKey: "xds", name: "Data distribution unit (XD)", category: "Data distribution", role: "primary", qty: xd });
      const bo = w.power?.breakouts?.length ?? 0;
      if (bo > 0) items.push({ calcKey: "breakouts", name: "Power breakout", category: "Power distribution", role: "support", qty: bo });
    }
    return items;
  }
  function cameraCalc(file, system) {
    const c = system.settings?.chain ?? {};
    const parts = [
      ["body", "Camera body", "Camera bodies", "primary"],
      ["lens", "Lens", "Lenses", "primary"],
      ["support", "Camera support", "Tripods", "support"],
      ["ccu", "CCU", "CCUs", "primary"],
      ["rcp", "Remote control panel", "Remote panels", "primary"],
      ["viewfinder", "Viewfinder", "Viewfinders", "accessory"],
      ["zoom", "Zoom demand", "Zoom demands", "accessory"],
      ["focus", "Focus demand", "Focus demands", "accessory"],
      ["return", "Camera return monitor", "Camera returns", "accessory"]
    ];
    const items = [];
    for (const [k, generic, category, role] of parts) {
      const v = c[k];
      if (!v) continue;
      items.push({ calcKey: k, name: typeof v === "string" && v !== "yes" ? v : generic, category, role, qty: 1 });
    }
    const ft = Number(c.fiberFt) || 0;
    if (ft > 0) items.push({ calcKey: "fiber", name: `Camera fiber (SMPTE) \xB7 ${ft} ft`, category: "Camera fiber", role: "support", qty: 1 });
    return items;
  }
  function switchingCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    if (s.frame) items.push({ calcKey: "frame", name: s.frame, category: "Switcher frames", role: "primary", qty: 1 });
    if (Number(s.surfaces) > 0) items.push({ calcKey: "surface", name: s.surfaceModel || "Control surface", category: "Control surfaces", role: "primary", qty: Number(s.surfaces) });
    if (Number(s.multiviewers) > 0) items.push({ calcKey: "mv", name: "Multiviewer output display", category: "Multiviewers", role: "primary", qty: Number(s.multiviewers) });
    if (Number(s.monitors) > 0) items.push({ calcKey: "monitors", name: "Preview / program monitor", category: "Monitors", role: "primary", qty: Number(s.monitors) });
    return items;
  }
  function serverCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    const n = Number(s.primary) || 0;
    if (n > 0) {
      items.push({ calcKey: "primary", name: s.model ? `${s.model} (primary)` : "Media server (primary)", category: "Media servers", role: "primary", qty: n });
      if (s.backup) items.push({ calcKey: "backup", name: s.model ? `${s.model} (backup)` : "Media server (backup)", category: "Media servers", role: "spare", qty: n });
    }
    const adapters = (system.outputs ?? []).filter((o) => o.adapter).length;
    if (adapters) items.push({ calcKey: "adapters", name: "Output adapter / converter", category: "Output adapters", role: "support", qty: adapters * (s.backup ? 2 : 1) });
    return items;
  }
  function riggingCalc(file, system) {
    const s = system.settings ?? {};
    const items = [];
    const motors = Number(s.motors) || 0;
    if (motors > 0) {
      items.push({ calcKey: "motors", name: s.motorType || "Chain motor", category: "Motors", role: "primary", qty: motors });
      items.push({ calcKey: "motorcables", name: "Motor cable", category: "Motor cables", role: "support", qty: motors });
      const ch = Number(s.channelsPerController) || 0;
      if (ch > 0) items.push({ calcKey: "controllers", name: `Motor controller (${ch}-way)`, category: "Motor controllers", role: "primary", qty: Math.ceil(motors / ch) });
    }
    return items;
  }
  var CALCULATORS = {
    screens: screenCalc,
    cameras: cameraCalc,
    switching: switchingCalc,
    servers: serverCalc,
    rigging: riggingCalc
  };
  function calculatorFor(dept) {
    return CALCULATORS[dept] ?? null;
  }

  // src/production/readiness.js
  var readiness_exports = {};
  __export(readiness_exports, {
    deptRequirements: () => deptRequirements,
    globalRequirements: () => globalRequirements,
    inactiveDepartments: () => inactiveDepartments,
    pct: () => pct,
    readiness: () => readiness,
    reviewItems: () => reviewItems,
    scopedPlan: () => scopedPlan,
    stepApplies: () => stepApplies
  });
  var R = (id, label, done, extra = {}) => ({ id, label, done: !!done, ...extra });
  function globalRequirements(file) {
    const s = file.show ?? {};
    const named = !!(s.name ?? "").trim() && !/^(untitled|new) show$/i.test((s.name ?? "").trim());
    return [
      R("show:name", "The show has a name", named, { fix: { prod: "info" } }),
      R("show:date", "The show has a date", !!s.showDate, { fix: { prod: "info" } }),
      R("show:venue", "The venue is named", !!(s.venueName ?? "").trim(), { fix: { prod: "info" } }),
      R("scope:defined", "The production scope has at least one department or equipment item", !isEmptyScope(file), { fix: { prod: "scope" } })
    ];
  }
  function stepKey(step) {
    return step.view ? `${step.tool}/${step.view}` : step.tool;
  }
  function stepApplies(file, step) {
    const rule = PLAN_STEP_RULES[stepKey(step)] ?? PLAN_STEP_RULES[step.tool];
    if (!rule) return true;
    if (rule.always) return true;
    if (rule.ops) return !isEmptyScope(file);
    const deptOn = (rule.depts ?? []).some((d) => isActive(file, d));
    if (deptOn) return true;
    if (rule.orRacks && Object.keys(file.racks ?? {}).length > 0) return true;
    return false;
  }
  function scopedPlan(file, plan) {
    return (plan ?? []).filter((s) => stepApplies(file, s));
  }
  function deptRequirements(file, dept, appReadiness) {
    const d = getDept(dept);
    const out = [];
    const systems = systemsOf(file, dept);
    const eq = equipmentForDept(file, dept);
    if (dept === "additional") {
      out.push(R(`${dept}:items`, "At least one equipment item is listed", eq.length > 0, { dept, fix: { prod: dept } }));
    } else {
      out.push(R(`${dept}:systems`, `At least one ${d.systemNoun} is set up`, systems.some((s) => s.type !== "shared"), { dept, fix: { prod: dept } }));
    }
    for (const s of systems) {
      const own = equipmentForSystem(file, s.id);
      if (s.type === "shared") {
        continue;
      } else if (dept === "screens") {
        const w = s.links?.ledWallId ? file.ledWalls?.[s.links.ledWallId] : null;
        out.push(R(`${s.id}:design`, `${s.name}: tile model and size are set`, !!(w && w.tileProfileId && w.cols > 0 && w.rows > 0), { dept, system: s.id, fix: { tool: "led", view: "wall" } }));
      } else if (dept === "servers") {
        out.push(R(`${s.id}:eq`, `${s.name}: server hardware is listed`, own.some((e) => e.role === "primary" && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
        const outs = s.outputs ?? [];
        out.push(R(`${s.id}:outs`, `${s.name}: every output has a destination`, outs.length > 0 && outs.every((o) => o.dest?.kind), { dept, system: s.id, fix: { prod: dept } }));
      } else {
        out.push(R(`${s.id}:eq`, `${s.name}: primary equipment is listed`, own.some((e) => e.role === "primary" && qtyOf(e) > 0), { dept, system: s.id, fix: { prod: dept } }));
      }
    }
    if (dept === "screens" && appReadiness?.led && systems.length) {
      for (const c of appReadiness.led.checks ?? []) out.push(R(`led:${c.label}`, `Screens: ${c.label}`, c.ok, { dept, fix: { tool: "led", view: c.view ?? "wall" }, app: true }));
    }
    if (dept === "rigging") {
      const ap = file.production?.departments?.rigging?.settings?.approval;
      out.push(R("rigging:approval", "Rigging plan approval reference recorded (qualified rigger/engineer)", !!ap?.ref, { dept, fix: { prod: "rigging" } }));
    }
    if (eq.length) {
      const tbd = eq.filter((e) => e.supply === "tbd");
      out.push(R(`${dept}:supply`, `Every item has a supply source (${tbd.length} to be determined)`, tbd.length === 0, { dept, fix: { prod: dept } }));
    }
    for (const dep of dependencyList(file).filter((x) => x.dept === dept)) {
      out.push(R(`dep:${dep.key}`, `${dep.label}: ${dep.status === "outstanding" ? "outstanding" : dep.status}`, dep.status !== "outstanding", { dept, dependency: dep.key, fix: { prod: dept } }));
    }
    return out;
  }
  function reviewItems(file) {
    const eq = Object.values(file.production?.equipment ?? {}).filter((e) => !e.removed && !e.archived && e.ownerDept === "unassigned");
    return eq.length ? [R("review:unassigned", `${eq.length} equipment record(s) need an owner`, false, { fix: { prod: "equipment" }, review: true })] : [];
  }
  function readiness(file, { plan = null, appReadiness = null } = {}) {
    const global = globalRequirements(file);
    const steps = scopedPlan(file, plan).filter((s) => s.tool !== "home").map(
      (s) => R(`plan:${stepKey(s)}`, s.title, s.done, { plan: true, fix: { tool: s.tool, view: s.view ?? null } })
    );
    const depts = {};
    const migrationReview = [];
    for (const id of activeDepts(file)) {
      let reqs = deptRequirements(file, id, appReadiness);
      if (needsReview(file, id)) {
        for (const r of reqs) if (!r.app && !r.done) migrationReview.push({ ...r, review: true, migrated: true });
        reqs = reqs.filter((r) => r.app);
      }
      const done2 = reqs.filter((r) => r.done).length;
      depts[id] = { id, name: getDept(id).name, reqs, done: done2, total: reqs.length, pct: pct(done2, reqs.length) };
    }
    const all = [...global, ...steps, ...Object.values(depts).flatMap((d) => d.reqs)];
    const done = all.filter((r) => r.done).length;
    return {
      empty: isEmptyScope(file),
      global,
      steps,
      depts,
      review: [...reviewItems(file), ...migrationReview],
      done,
      total: all.length,
      pct: pct(done, all.length),
      outstanding: all.filter((r) => !r.done)
    };
  }
  function pct(done, total) {
    if (!total) return 0;
    return Math.round(done / total * 100);
  }
  function inactiveDepartments(file) {
    return DEPARTMENTS.filter((d) => !d.container && !isActive(file, d.id)).map((d) => d.id);
  }

  // src/production/templates.js
  var templates_exports = {};
  __export(templates_exports, {
    BUILTIN: () => BUILTIN,
    CALCS: () => CALCS,
    allTemplates: () => allTemplates,
    applyTemplate: () => applyTemplate,
    byLevel: () => byLevel,
    deleteUserTemplate: () => deleteUserTemplate,
    deptToTemplate: () => deptToTemplate,
    getTemplate: () => getTemplate,
    preview: () => preview,
    qtyOf: () => qtyOf,
    saveUserTemplate: () => saveUserTemplate,
    showToTemplate: () => showToTemplate,
    systemToTemplate: () => systemToTemplate,
    templateItemCount: () => templateItemCount,
    userTemplates: () => userTemplates
  });
  var T = (name, qty, category, role = "primary") => ({ name, qty, category, role, supply: "tbd" });
  var CAMERA_CHAIN = {
    id: "sys-camera-chain",
    level: "system",
    dept: "cameras",
    name: "Individual Camera Chain",
    description: "One camera chain: body, lens, support, CCU, RCP, viewfinder and demands, with fiber and support gear.",
    systems: [{
      name: "CAM {n}",
      type: "hard",
      settings: { chain: { body: "Camera body", lens: "Lens", support: "Tripod / pedestal", ccu: "CCU", rcp: "RCP", viewfinder: "Viewfinder", zoom: "Zoom demand", focus: "Focus demand" } },
      items: [T("Camera fiber (SMPTE)", 1, "Camera fiber", "support"), T("Camera accessory kit", 1, "Accessories", "accessory")]
    }]
  };
  var BUILTIN = [
    // ---------------- show templates
    { id: "show-blank", level: "show", name: "Blank Show", description: "No departments. Add only what the show needs.", departments: [] },
    {
      id: "show-led",
      level: "show",
      name: "LED Only",
      description: "Screens department with one LED wall. Rigging recorded as externally supplied.",
      departments: ["screens"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }],
      dependencies: [{ key: "screens:rigging", status: "external", provider: "Another vendor" }]
    },
    {
      id: "show-led-rig",
      level: "show",
      name: "LED and Rigging",
      description: "Screens with one LED wall plus a Rigging department with one flown system.",
      departments: ["screens", "rigging"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }, { dept: "rigging", name: "Screen rig", type: "flown" }]
    },
    {
      id: "show-playback",
      level: "show",
      name: "Playback Package",
      description: "Servers department with a primary and backup playback system.",
      departments: ["servers"],
      deptTemplates: ["dept-servers-pb"]
    },
    { id: "show-camera", level: "show", name: "Camera Package", description: "Cameras only: four camera chains.", departments: ["cameras"], deptTemplates: ["dept-four-cam"] },
    {
      id: "show-flypack",
      level: "show",
      name: "Flypack",
      description: "Cameras, switching and engineering in a compact package.",
      departments: ["cameras", "switching", "engineering"],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng"]
    },
    {
      id: "show-imag",
      level: "show",
      name: "Full IMAG",
      description: "Screens, cameras, switching and engineering for image magnification.",
      departments: ["screens", "cameras", "switching", "engineering"],
      systems: [{ dept: "screens", name: "Stage Left LED Wall", type: "led-wall", screen: true }, { dept: "screens", name: "Stage Right LED Wall", type: "led-wall", screen: true }],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng"]
    },
    {
      id: "show-full",
      level: "show",
      name: "Full Production",
      description: "Every department: screens, rigging, cameras, switching, engineering, servers and additional equipment.",
      departments: ["screens", "rigging", "cameras", "switching", "engineering", "servers", "additional"],
      systems: [{ dept: "screens", name: "Main LED Wall", type: "led-wall", screen: true }, { dept: "rigging", name: "Main rig", type: "flown" }],
      deptTemplates: ["dept-four-cam", "dept-switching", "dept-eng", "dept-servers-pb"]
    },
    // ---------------- department templates
    {
      id: "dept-led-proc",
      level: "department",
      dept: "screens",
      name: "Standard LED Processing Package",
      description: "Processing and data distribution support for a screen system.",
      systems: [{ name: "Shared screen equipment", type: "shared", items: [T("LED processor", 2, "LED processing"), T("Fiber converter / data distribution unit", 2, "Data distribution"), T("Processing rack", 1, "Frames & hardware", "support"), T("Fiber reel", 2, "Fibre", "support"), T("Spare data cable kit", 1, "Data distribution", "spare")] }]
    },
    {
      id: "dept-four-cam",
      level: "department",
      dept: "cameras",
      name: "Four-Camera PPU",
      description: "Four individual camera chains.",
      systems: [1, 2, 3, 4].map((n) => ({ ...CAMERA_CHAIN.systems[0], name: `CAM ${n}` }))
    },
    {
      id: "dept-switching",
      level: "department",
      dept: "switching",
      name: "Switching Package",
      description: "Production switcher with control surface, multiviewer and monitoring.",
      systems: [{ name: "Production switcher", type: "switcher", settings: { frame: "Production switcher frame", surfaces: 1, multiviewers: 2, monitors: 2 }, items: [T("Switcher control network kit", 1, "Control network", "support")] }]
    },
    {
      id: "dept-eng",
      level: "department",
      dept: "engineering",
      name: "Engineering Package",
      description: "Engineering rack with router, sync, conversion and monitoring.",
      systems: [{ name: "Engineering rack", type: "eng-rack", items: [T("Video router", 1, "Video routers"), T("Sync / reference generator", 1, "Reference & sync"), T("Distribution amplifier", 2, "Distribution amplifiers"), T("Converter kit", 1, "Conversion"), T("Waveform / vectorscope", 1, "Test equipment"), T("Rack patch panel", 1, "Patch panels", "support")] }]
    },
    {
      id: "dept-servers-pb",
      level: "department",
      dept: "servers",
      name: "Primary and Backup Server Package",
      description: "Primary and backup media servers with KVM, control and network.",
      systems: [{ name: "Playback System A", type: "playback", settings: { primary: 1, backup: true }, items: [T("KVM extender", 1, "KVM", "support"), T("Control workstation", 1, "Control workstations"), T("Network switch", 1, "Network switches", "support"), T("UPS", 1, "UPS", "support")] }]
    },
    // ---------------- system and equipment templates
    CAMERA_CHAIN,
    {
      id: "sys-director-ws",
      level: "system",
      dept: "engineering",
      name: "Director Workstation",
      description: "Director position: multiview monitors, comms and tally.",
      systems: [{ name: "Director workstation", type: "workstation", items: [T("Multiview monitor", 2, "Monitoring"), T("Comms panel", 1, "Network"), T("Tally interface", 1, "Monitoring", "support")] }]
    },
    {
      id: "sys-eng-ws",
      level: "system",
      dept: "engineering",
      name: "Engineering Workstation",
      description: "Engineer position: scopes, monitoring and test gear.",
      systems: [{ name: "Engineering workstation", type: "workstation", items: [T("Waveform / vectorscope", 1, "Test equipment"), T("Reference monitor", 1, "Monitoring"), T("Test signal generator", 1, "Test equipment")] }]
    },
    {
      id: "sys-server-rack",
      level: "system",
      dept: "servers",
      name: "Server Rack",
      description: "A server rack with KVM, network and UPS. No PPU needed.",
      systems: [{ name: "Server rack", type: "media-server", settings: { primary: 2, backup: false }, items: [T("Rack", 1, "Racks", "support"), T("KVM switch", 1, "KVM", "support"), T("Network switch", 1, "Network switches", "support"), T("UPS", 1, "UPS", "support")] }]
    },
    {
      id: "eq-fiber-dist",
      level: "equipment",
      name: "Fiber Distribution Package",
      description: "Fiber reels and converters for a long run.",
      items: [T("Tactical fiber reel", 2, "Fiber transport", "support"), T("Fiber converter pair", 2, "Fiber transport"), T("Fiber cleaning kit", 1, "Fiber transport", "accessory")]
    },
    {
      id: "eq-support-kit",
      level: "equipment",
      name: "Support Gear Kit",
      description: "General cable and support gear for any system.",
      items: [T("Power cable kit", 1, "Cables", "support"), T("Cable ramp", 2, "Hardware", "support"), T("Tool kit", 1, "Tools", "support"), T("Gaffer tape (case)", 1, "Consumables", "support")]
    }
  ];
  var KEY = "glprod.templates.v1";
  var memStore = {};
  function storage() {
    try {
      return globalThis.localStorage ?? null;
    } catch {
      return null;
    }
  }
  function userTemplates() {
    const s = storage();
    if (!s) return Object.values(memStore);
    try {
      return Object.values(JSON.parse(s.getItem(KEY) ?? "{}"));
    } catch {
      return [];
    }
  }
  function writeUser(map) {
    const s = storage();
    if (!s) {
      memStore = map;
      return;
    }
    s.setItem(KEY, JSON.stringify(map));
  }
  function saveUserTemplate(t) {
    const map = Object.fromEntries(userTemplates().map((x) => [x.id, x]));
    const rec = { ...clone(t), id: t.id ?? `user-${uid()}`, user: true, savedAt: now() };
    map[rec.id] = rec;
    writeUser(map);
    return rec;
  }
  function deleteUserTemplate(id) {
    const map = Object.fromEntries(userTemplates().map((x) => [x.id, x]));
    delete map[id];
    writeUser(map);
  }
  function allTemplates() {
    return [...BUILTIN.map((t) => ({ ...t, builtin: true })), ...userTemplates()];
  }
  function byLevel(level) {
    return allTemplates().filter((t) => t.level === level);
  }
  function getTemplate(id) {
    return allTemplates().find((t) => t.id === id) ?? null;
  }
  function preview(t) {
    const lines = [];
    const depts = new Set(t.departments ?? (t.dept ? [t.dept] : []));
    const systems = [];
    const collect = (tt, dept) => {
      for (const s of tt.systems ?? []) {
        const d = s.dept ?? dept ?? tt.dept;
        depts.add(d);
        systems.push({ dept: d, name: s.name, type: s.type });
        for (const it of s.items ?? []) lines.push({ dept: d, system: s.name, ...it });
        if (s.settings?.chain) for (const [k, v] of Object.entries(s.settings.chain)) lines.push({ dept: d, system: s.name, name: v, qty: 1, calculated: true, part: k });
      }
      for (const it of tt.items ?? []) lines.push({ dept: dept ?? null, system: null, ...it });
    };
    collect(t);
    for (const id of t.deptTemplates ?? []) {
      const dt = getTemplate(id);
      if (dt) collect(dt, dt.dept);
    }
    return { departments: [...depts].filter(Boolean), systems, lines };
  }
  function applyTemplate(file, t, { dept = null, systemId = null, addDept = false, makeScreen = null } = {}) {
    const made = { departments: [], systems: [], equipment: [] };
    const ensure2 = (d) => {
      if (isActive(file, d)) return;
      if (t.level === "show" || addDept) made.departments.push(...addDepartment(file, d));
      else throw new Error(`${getDept(d).name} is not in this show's scope. Add it first.`);
    };
    const doSystems = (tt, deptDefault) => {
      for (const s of tt.systems ?? []) {
        const d = s.dept ?? deptDefault ?? tt.dept;
        ensure2(d);
        const n = systemsOf(file, d, { archived: true }).length + 1;
        const sys = addSystem(file, d, {
          name: (s.name ?? "").replace("{n}", String(n)),
          type: s.type,
          settings: clone(s.settings ?? {}),
          outputs: clone(s.outputs ?? []),
          origin: "template"
        });
        sys.templateId = tt.id;
        if (s.screen && makeScreen) sys.links = { ...sys.links, ledWallId: makeScreen(file, sys.name) };
        made.systems.push(sys);
        if (s.items?.length) made.equipment.push(...applyItems(file, { dept: d, systemId: sys.id, items: s.items, origin: "template", templateId: tt.id }));
        if (s.settings?.chain || d === "switching" || d === "servers" || d === "rigging") {
          const calc = CALCS[d]?.(file, sys);
          if (calc?.length) applyCalculated(file, sys.id, calc, { source: "template" });
        }
      }
    };
    if (t.level === "show") {
      for (const d of t.departments ?? []) ensure2(d);
      doSystems(t);
      for (const id of t.deptTemplates ?? []) {
        const dt = getTemplate(id);
        if (dt) doSystems(dt, dt.dept);
      }
      for (const dep of t.dependencies ?? []) {
        prod(file).dependencies[dep.key] = { ...dep, dept: dep.key.split(":")[0], need: dep.key.split(":")[1], at: now(), fromTemplate: t.id };
      }
    } else if (t.level === "department" || t.level === "system") {
      doSystems(t, t.dept);
    } else if (t.level === "equipment") {
      const d = dept ?? t.dept;
      if (!d) throw new Error("Choose the department this equipment belongs to.");
      ensure2(d);
      made.equipment.push(...applyItems(file, { dept: d, systemId, items: t.items ?? [], origin: "template", templateId: t.id }));
    }
    return made;
  }
  var CALCS = {};
  function systemToTemplate(file, systemId, name) {
    const s = prod(file).systems[systemId];
    const items = equipmentForSystem(file, systemId).filter((e) => e.ownerSystem === systemId && e.origin !== "calculated").map(stripItem);
    return { level: "system", dept: s.dept, name: name || `${s.name} template`, description: `Saved from ${file.show?.name ?? "a show"}`, systems: [{ name: s.name, type: s.type, settings: clone(s.settings ?? {}), outputs: clone(s.outputs ?? []), items }] };
  }
  function deptToTemplate(file, dept, name) {
    const systems = systemsOf(file, dept).map((s) => systemToTemplate(file, s.id).systems[0]);
    return { level: "department", dept, name: name || `${getDept(dept).name} template`, description: `Saved from ${file.show?.name ?? "a show"}`, systems };
  }
  function showToTemplate(file, name) {
    const p = prod(file);
    const depts = Object.values(p.departments).filter((d) => d.status === "active").map((d) => d.id);
    const systems = Object.values(p.systems).filter((s) => !s.archived).map((s) => ({ ...systemToTemplate(file, s.id).systems[0], dept: s.dept, screen: !!s.links?.ledWallId }));
    const dependencies = Object.values(p.dependencies).map((d) => ({ key: d.key, status: d.status, provider: d.provider }));
    return { level: "show", name: name || `${file.show?.name ?? "Show"} template`, description: `Production scope saved from ${file.show?.name ?? "a show"}`, departments: depts, systems, dependencies };
  }
  function templateItemCount(t) {
    return preview(t).lines.reduce((a, l) => a + (Number(l.qty) || 0), 0);
  }

  // src/production/migrate.js
  var migrate_exports = {};
  __export(migrate_exports, {
    detectLegacy: () => detectLegacy,
    deviceOwner: () => deviceOwner,
    deviceText: () => deviceText,
    migrate: () => migrate,
    needsMigration: () => needsMigration,
    reidentify: () => reidentify,
    syncLegacy: () => syncLegacy,
    wallConfigured: () => wallConfigured
  });
  var LEGACY_DEPT = { led: "screens", rig: "rigging", srv: "servers", server: "servers", servers: "servers", ppu: "engineering", cam: "cameras", camera: "cameras", switch: "switching", eng: "engineering", video: "engineering" };
  function needsMigration(file) {
    return !file?.production || (file.production.schemaVersion ?? 0) < SCHEMA_VERSION;
  }
  function wallConfigured(file, w) {
    if (!w) return false;
    if (w.tileProfileId) return true;
    if ((w.power?.breakouts ?? []).some((b) => b.distroPortId)) return true;
    if (Object.keys(w.data?.fibre ?? {}).length) return true;
    if (Object.values(file.cables ?? {}).some((c) => String(c.origin ?? "").startsWith(`led:${w.id}:`))) return true;
    return false;
  }
  function wallProxy(file, d) {
    if (d.profileId) return false;
    return Object.values(file.ledWalls ?? {}).some((w) => w.name === d.label);
  }
  function deviceText(file, d) {
    const p = file.gearProfiles?.[d.profileId] ?? {};
    return [p.cat, p.name, p.model, d.label, d.profileId].filter(Boolean).join(" ");
  }
  function deviceOwner(file, d) {
    const rack = d.rack?.rackId ? file.racks?.[d.rack.rackId] : null;
    const rd = rack?.rgo?.dept ? LEGACY_DEPT[rack.rgo.dept] : null;
    const p = file.gearProfiles?.[d.profileId] ?? {};
    if (rd) return rd;
    const text = deviceText(file, d);
    if (/(^|\s)HR-\d+\b/.test(d.label ?? "")) return "screens";
    if (/power|distro|pdu|\bups\b/i.test(`${p.cat ?? ""} ${d.label ?? ""}`)) return OWNER_SHARED;
    return suggestDept(text);
  }
  function equipmentFromDevice(file, d, owner) {
    const p = file.gearProfiles?.[d.profileId] ?? {};
    return makeItem({
      profileId: d.profileId || null,
      name: d.label || p.name || "Device",
      manufacturer: p.make ?? p.manufacturer ?? "",
      model: p.model ?? p.name ?? "",
      category: p.cat ?? "",
      role: "primary",
      qty: 1,
      ownerDept: owner,
      supply: "company",
      origin: "migrated",
      status: "unconfirmed",
      rwRef: p.icode ? { icode: p.icode } : null,
      legacy: { deviceId: d.id }
    });
  }
  function detectLegacy(file) {
    const walls = Object.values(file.ledWalls ?? {});
    const configured = walls.filter((w) => wallConfigured(file, w));
    const devices = Object.values(file.devices ?? {}).filter((d) => !wallProxy(file, d));
    const owners = devices.map((d) => [d, deviceOwner(file, d)]);
    const cases = file.truck?.cases ?? [];
    const caseDepts = new Set(cases.map((c) => LEGACY_DEPT[c.dept]).filter(Boolean));
    const rackDepts = new Set(Object.values(file.racks ?? {}).map((r) => LEGACY_DEPT[r.rgo?.dept]).filter(Boolean));
    const cameraPlot = Object.values(file.productionPatches ?? {}).some((pp) => (pp.plot?.pieces ?? []).some((x) => x.kind === "camera"));
    const depts = /* @__PURE__ */ new Set();
    if (configured.length) depts.add("screens");
    for (const [, o] of owners) if (o && o !== OWNER_SHARED) depts.add(o);
    for (const d of caseDepts) depts.add(d);
    for (const d of rackDepts) depts.add(d);
    if (cameraPlot) depts.add("cameras");
    return {
      walls: configured,
      unconfiguredWalls: walls.filter((w) => !configured.includes(w)),
      devices: owners.map(([d, o]) => ({ id: d.id, label: d.label, owner: o ?? OWNER_UNASSIGNED })),
      departments: [...depts],
      cases: cases.length,
      racks: Object.keys(file.racks ?? {}).length,
      cables: Object.keys(file.cables ?? {}).length,
      quoteLines: Object.values(file.quoteImports ?? {}).reduce((a, q) => a + (q.rows?.length ?? q.lines?.length ?? 0), 0)
    };
  }
  function migrate(file, { at = now() } = {}) {
    var _a;
    if (!needsMigration(file)) return null;
    if (file.production && file.production.schemaVersion < SCHEMA_VERSION) {
      file.production.schemaVersion = SCHEMA_VERSION;
      return { upgraded: true };
    }
    const det = detectLegacy(file);
    const legacyEmpty = !det.walls.length && !det.devices.length && !det.cases && !det.racks && !det.cables;
    file.production = emptyProduction(legacyEmpty ? "blank" : "migration");
    const p = file.production;
    for (const d of det.departments) {
      addDepartment(file, d);
      p.departments[d].migrated = true;
    }
    for (const w of det.walls) {
      const s = addSystem(file, "screens", { name: w.name || "Screen", type: "led-wall", links: { ledWallId: w.id }, origin: "migration" });
      const grp = Object.values(file.ledSystems ?? {}).find((g) => (g.surfaces ?? []).some((x) => x.wallId === w.id));
      if (grp) s.links.ledSystemId = grp.id;
    }
    const byOwner = {};
    for (const d of Object.values(file.devices ?? {})) {
      if (wallProxy(file, d)) continue;
      const owner = deviceOwner(file, d) ?? OWNER_UNASSIGNED;
      const e = equipmentFromDevice(file, d, owner === OWNER_SHARED || owner === OWNER_UNASSIGNED || isActive(file, owner) ? owner : OWNER_UNASSIGNED);
      if (owner === OWNER_SHARED) e.shared = true;
      p.equipment[e.id] = e;
      (byOwner[_a = e.ownerDept] ?? (byOwner[_a] = [])).push(e);
    }
    for (const [dept, list] of Object.entries(byOwner)) {
      if (dept === OWNER_SHARED || dept === OWNER_UNASSIGNED) continue;
      let sys = dept === "screens" ? systemsOf(file, "screens").find((s) => s.type === "shared") : null;
      if (!sys) sys = addSystem(file, dept, { name: dept === "screens" ? "Shared screen equipment" : `${cap2(dept)} (from existing show)`, type: dept === "screens" ? "shared" : void 0, origin: "migration" });
      for (const e of list) e.ownerSystem = sys.id;
    }
    for (const dept of det.departments) {
      if (!systemsOf(file, dept).length && dept !== "screens") addSystem(file, dept, { name: `${cap2(dept)} (from existing show)`, origin: "migration" });
    }
    for (const r of Object.values(file.racks ?? {})) {
      const d = LEGACY_DEPT[r.rgo?.dept];
      p.rackAssignments[r.id] = { dept: d && isActive(file, d) ? d : "shared", systemId: null };
    }
    for (const c of file.truck?.cases ?? []) {
      const d = LEGACY_DEPT[c.dept];
      if (d && isActive(file, d)) p.caseAssignments[c.id] = { dept: d };
    }
    p.migration = {
      at,
      fromFileVersion: file.version ?? null,
      report: {
        departments: det.departments,
        screens: det.walls.map((w) => w.name),
        unconfiguredScreens: det.unconfiguredWalls.map((w) => w.name),
        equipment: Object.keys(p.equipment).length,
        unassigned: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_UNASSIGNED).length,
        shared: Object.values(p.equipment).filter((e) => e.ownerDept === OWNER_SHARED).length,
        cases: det.cases,
        racks: det.racks,
        cables: det.cables,
        quoteLines: det.quoteLines
      }
    };
    return p.migration.report;
  }
  function syncLegacy(file) {
    if (!file.production) return false;
    const p = file.production;
    const seen = /* @__PURE__ */ new Set();
    let changed = false;
    for (const e of Object.values(p.equipment)) if (e.legacy?.deviceId) seen.add(e.legacy.deviceId);
    for (const d of Object.values(file.devices ?? {})) {
      if (seen.has(d.id) || wallProxy(file, d)) continue;
      const o = deviceOwner(file, d);
      const owner = o === OWNER_SHARED ? OWNER_SHARED : o && isActive(file, o) ? o : OWNER_UNASSIGNED;
      const e = equipmentFromDevice(file, d, owner);
      e.origin = "migrated";
      e.fromTool = true;
      if (owner === OWNER_SHARED) e.shared = true;
      p.equipment[e.id] = e;
      changed = true;
    }
    for (const e of Object.values(p.equipment)) {
      if (!e.legacy?.deviceId || file.devices?.[e.legacy.deviceId]) continue;
      if (e.status === "confirmed" || e.caseId || e.rwRef?.icode) {
        if (!e.legacyGone) {
          e.legacyGone = true;
          changed = true;
        }
      } else {
        delete p.equipment[e.id];
        changed = true;
      }
    }
    for (const s of Object.values(p.systems)) {
      const gone = s.links?.ledWallId && !file.ledWalls?.[s.links.ledWallId];
      if (gone && !s.wallGone) {
        s.wallGone = true;
        changed = true;
      }
      if (!gone && s.wallGone) {
        delete s.wallGone;
        changed = true;
      }
    }
    return changed;
  }
  function reidentify(production) {
    if (!production) return production;
    const p = clone(production);
    const sysMap = {};
    const systems = {};
    for (const s of Object.values(p.systems)) {
      const id = uid();
      sysMap[s.id] = id;
      systems[id] = { ...s, id };
    }
    const eqMap = {};
    const equipment = {};
    for (const e of Object.values(p.equipment)) {
      const id = uid();
      eqMap[e.id] = id;
      equipment[id] = {
        ...e,
        id,
        ownerSystem: e.ownerSystem ? sysMap[e.ownerSystem] ?? null : null,
        associated: (e.associated ?? []).map((a) => ({ ...a, systemId: a.systemId ? sysMap[a.systemId] ?? null : null })),
        status: "unconfirmed"
      };
    }
    const allocations = {};
    for (const a of Object.values(p.allocations)) {
      const id = uid();
      allocations[id] = { ...a, id, equipmentId: eqMap[a.equipmentId], systemId: a.systemId ? sysMap[a.systemId] ?? null : null };
    }
    const ep = (x) => x && !x.external ? { ...x, systemId: x.systemId ? sysMap[x.systemId] ?? null : null, equipmentId: x.equipmentId ? eqMap[x.equipmentId] ?? null : null } : x;
    const connections = {};
    for (const c of Object.values(p.connections)) {
      const id = uid();
      connections[id] = { ...c, id, from: ep(c.from), to: ep(c.to) };
    }
    for (const r of Object.values(p.rackAssignments)) if (r.systemId) r.systemId = sysMap[r.systemId] ?? null;
    return { ...p, systems, equipment, allocations, connections, origin: "copy", copiedAt: now(), log: [] };
  }
  function cap2(s) {
    return { screens: "Screens", rigging: "Rigging", cameras: "Cameras", switching: "Switching", engineering: "Engineering", servers: "Servers", additional: "Additional equipment" }[s] ?? s;
  }

  // src/production/exports.js
  var exports_exports = {};
  __export(exports_exports, {
    consolidatedCsv: () => consolidatedCsv,
    equipmentCsv: () => equipmentCsv,
    pullCsv: () => pullCsv,
    reportText: () => reportText,
    scopeReport: () => scopeReport
  });
  var SUP = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));
  function csv(rows) {
    return rows.map((r) => r.map((c) => {
      const s = c === null || c === void 0 ? "" : String(c);
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    }).join(",")).join("\n") + "\n";
  }
  var deptName = (id) => id === "shared" ? "Shared resources" : id === "unassigned" ? "Unassigned" : getDept(id)?.name ?? id;
  function equipmentCsv(file) {
    const rows = [["Department", "System", "Item", "Manufacturer", "Model", "Category", "Role", "Qty", "Calculated qty", "Supply", "Origin", "Status", "iCode", "Case", "Also used by", "Notes"]];
    const sysName = (id) => file.production?.systems?.[id]?.name ?? "";
    for (const e of Object.values(file.production?.equipment ?? {})) {
      if (!counts(file, e)) continue;
      rows.push([
        deptName(e.ownerDept),
        sysName(e.ownerSystem),
        e.name,
        e.manufacturer,
        e.model,
        e.category,
        e.role,
        qtyOf(e),
        e.calcKey ? e.calcQty : "",
        SUP[e.supply] ?? e.supply,
        ORIGINS[e.origin] ?? e.origin,
        e.status,
        e.rwRef?.icode ?? "",
        e.caseId ?? "",
        (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).map((a) => deptName(a.dept) + (a.systemId ? ` / ${sysName(a.systemId)}` : "")).join("; "),
        e.notes
      ]);
    }
    return csv(rows);
  }
  function consolidatedCsv(file) {
    const rows = [["Item", "Manufacturer", "Model", "Category", "Total required", "Company pull", "External / other", "Departments", "iCodes"]];
    for (const r of consolidated(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.total, r.pull, r.total - r.pull, r.depts.map(deptName).join("; "), r.icodes.join(" ")]);
    return csv(rows);
  }
  function pullCsv(file) {
    const rows = [["Item", "Manufacturer", "Model", "Category", "Pull qty", "iCodes"]];
    for (const r of pullList(file)) rows.push([r.name, r.manufacturer, r.model, r.category, r.qty, r.icodes.join(" ")]);
    return csv(rows);
  }
  function scopeReport(file, opts) {
    const R3 = readiness(file, opts);
    return {
      show: { ...file.show },
      readiness: { pct: R3.pct, done: R3.done, total: R3.total, empty: R3.empty },
      departments: activeDepts(file).map((id) => ({
        id,
        name: getDept(id).name,
        sections: getDept(id).reportSections,
        readiness: R3.depts[id],
        systems: systemsOf(file, id).map((s) => ({ name: s.name, type: s.type, equipment: equipmentForSystem(file, s.id).map((e) => ({ name: e.name, qty: qtyOf(e), supply: e.supply, origin: e.origin })) })),
        equipmentLines: equipmentForDept(file, id).length
      })),
      consolidated: consolidated(file),
      pull: pullList(file)
    };
  }
  function reportText(file, opts) {
    const r = scopeReport(file, opts);
    const L = [`${r.show.name ?? "Show"} \xB7 production scope report`, `Readiness ${r.readiness.pct}% (${r.readiness.done}/${r.readiness.total})`, ""];
    if (!r.departments.length) L.push("No production departments in scope.");
    for (const d of r.departments) {
      L.push(`== ${d.name} \xB7 ${d.readiness?.pct ?? 0}% ==`);
      for (const s of d.systems) {
        L.push(`  ${s.name}`);
        for (const e of s.equipment) L.push(`    ${e.qty} \xD7 ${e.name} \xB7 ${SUP[e.supply] ?? e.supply}`);
      }
    }
    L.push("", "== Company pull ==");
    for (const p of r.pull) L.push(`  ${p.qty} \xD7 ${p.name}`);
    return L.join("\n") + "\n";
  }

  // src/production/index.js
  CALCS.cameras = cameraCalc;
  CALCS.switching = switchingCalc;
  CALCS.servers = serverCalc;
  CALCS.rigging = riggingCalc;
  var VERSION = "1.0.0";
  function api() {
    return globalThis.__glApi ?? null;
  }
  var qdCache = /* @__PURE__ */ new WeakMap();
  var hooks = {
    /** TS(): a new blank show starts with an empty production scope. */
    ts(file) {
      return { ...file, production: emptyProduction("blank") };
    },
    /** ES(): a copied show gets independent production identifiers. */
    es(file) {
      if (!file.production) return file;
      return { ...file, production: reidentify(file.production) };
    },
    /** iv(): every loaded/imported/opened file is migrated once (idempotent, additive). */
    iv(file) {
      if (!file || typeof file !== "object") return file;
      if (!needsMigration(file)) return file;
      const out = { ...file };
      try {
        migrate(out);
      } catch (e) {
        console.error("GENLOCK production migration failed; show left unchanged", e);
        return file;
      }
      return out;
    },
    /** qd(): scope-aware plan list and readiness on top of GENLOCK's own derivation. */
    qd(file, d) {
      if (!file?.production || !d) return d;
      const hit = qdCache.get(d);
      if (hit) return hit;
      let out = d;
      try {
        const R3 = readiness(file, { plan: d.plan, appReadiness: d.readiness });
        out = { ...d, plan: scopedPlan(file, d.plan), planReadiness: { done: R3.done, total: R3.total, pct: R3.pct }, production: R3 };
      } catch (e) {
        console.error("GENLOCK readiness", e);
      }
      qdCache.set(d, out);
      return out;
    },
    /** Guide: a guide step for a department applies only when that department is in scope. */
    guideIn(file, k, dflt) {
      if (!file?.production) return dflt;
      const map = { screens: ["screens"], racks: ["engineering", "servers", "switching", "cameras"] };
      if (!map[k]) return dflt;
      return map[k].some((d) => isActive(file, d)) || k === "racks" && Object.keys(file.racks ?? {}).length > 0;
    },
    /** Home workspace strip: hide cards for work that does not apply. */
    homeCard(file, key2) {
      if (!file?.production) return true;
      if (key2 === "screens") return isActive(file, "screens");
      if (key2 === "racks") return Object.keys(file.racks ?? {}).length > 0 || ["engineering", "servers", "switching"].some((d) => isActive(file, d));
      if (key2 === "binder") return true;
      return !isEmptyScope(file);
    }
    // UI hooks are filled in by ui/index.js
  };
  function ensure(file) {
    return hooks.iv(file);
  }
  var GLProd = {
    VERSION,
    registry: registry_exports,
    model: model_exports,
    equipment: equipment_exports,
    connections: connections_exports,
    calc: calc_exports,
    readiness: readiness_exports,
    templates: templates_exports,
    migrate: migrate_exports,
    exports: exports_exports,
    hooks,
    api,
    ensure
  };

  // src/production/ui/css.js
  var CSS = `
.glp{--glp-c:var(--color-brand-seafoam);color:var(--color-text);font-family:var(--font-body)}
.glp *{box-sizing:border-box}
.glp-page{padding:20px 24px 48px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.glp h2,.glp h3,.glp h4{font-family:var(--font-heading);margin:0;font-weight:600}
.glp h2{font-size:20px}.glp h3{font-size:15px}.glp h4{font-size:13px}
.glp-cap{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim)}
.glp-dim{color:var(--color-text-muted);font-size:12.5px}
.glp-faint{color:var(--color-text-dim);font-size:11.5px}
.glp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.glp-sp{flex:1}
.glp-panel{background:var(--color-panel);border:1px solid var(--color-border);border-radius:var(--radius-card);padding:14px 16px}
.glp-panel>*+*{margin-top:10px}
.glp-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.glp-bar{border-top:3px solid var(--glp-c)}
.glp-btn{height:32px;padding:0 12px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-panel-raised);color:var(--color-text);font:inherit;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;text-decoration:none}
.glp-btn:hover{background:var(--color-hover)}
.glp-btn:disabled{opacity:.45;cursor:default}
.glp-btn[data-primary]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 16%,var(--color-panel-raised))}
.glp-btn[data-danger]{border-color:color-mix(in srgb,var(--status-fail) 60%,transparent);color:var(--status-fail)}
.glp-btn[data-small]{height:26px;padding:0 8px;font-size:11.5px}
.glp-link{color:var(--color-focus);cursor:pointer;background:none;border:0;padding:0;font:inherit;font-size:12.5px;text-decoration:none}
.glp-link:hover{text-decoration:underline}
.glp-pill{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:var(--radius-pill);border:1px solid var(--color-control);font-family:var(--font-mono);font-size:10.5px;color:var(--color-text-soft);white-space:nowrap}
.glp-pill[data-tone=ok]{border-color:color-mix(in srgb,var(--status-pass) 55%,transparent);color:var(--status-pass)}
.glp-pill[data-tone=warn]{border-color:color-mix(in srgb,var(--status-marginal) 55%,transparent);color:var(--status-marginal)}
.glp-pill[data-tone=bad]{border-color:color-mix(in srgb,var(--status-fail) 55%,transparent);color:var(--status-fail)}
.glp-pill[data-tone=info]{border-color:color-mix(in srgb,var(--status-info) 55%,transparent);color:var(--status-info)}
.glp-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.glp-card{background:var(--color-panel);border:1px solid var(--color-border);border-top:3px solid var(--glp-c);border-radius:var(--radius-card);padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.glp-card b{font-family:var(--font-heading);font-size:15px}
.glp-card[data-off]{border-top-color:var(--color-control);opacity:.85}
.glp-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.glp-stat{display:flex;flex-direction:column;gap:1px}
.glp-stat strong{font-family:var(--font-heading);font-size:18px;font-weight:600}
.glp-stat small{font-size:10.5px;color:var(--color-text-dim)}
.glp-meter{height:5px;border-radius:3px;background:var(--color-control);overflow:hidden}
.glp-meter i{display:block;height:100%;background:var(--glp-c)}
.glp-empty{border:1px dashed var(--color-control-strong);border-radius:var(--radius-panel);padding:28px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.glp-empty h3{font-size:18px}
.glp-ws{display:grid;grid-template-columns:260px minmax(0,1fr);gap:16px;align-items:start}
@media (width<=900px){.glp-ws{grid-template-columns:minmax(0,1fr)}}
.glp-list{display:flex;flex-direction:column;gap:4px}
.glp-li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:var(--radius-control);border:1px solid transparent;background:none;color:var(--color-text);font:inherit;font-size:13px;text-align:left;cursor:pointer;width:100%}
.glp-li:hover{background:var(--color-hover)}
.glp-li[aria-current=true]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,transparent)}
.glp-li small{margin-left:auto;color:var(--color-text-dim);font-family:var(--font-mono);font-size:10.5px}
.glp-tabs{display:flex;gap:2px;border-bottom:1px solid var(--color-border);flex-wrap:wrap}
.glp-tab{background:none;border:0;border-bottom:2px solid transparent;padding:8px 10px;color:var(--color-text-muted);font:inherit;font-size:12.5px;cursor:pointer}
.glp-tab[aria-selected=true]{color:var(--color-text);border-bottom-color:var(--glp-c)}
.glp-table{width:100%;border-collapse:collapse;font-size:12.5px}
.glp-table th{text-align:left;font-family:var(--font-mono);font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500;padding:6px 8px;border-bottom:1px solid var(--color-border)}
.glp-table td{padding:6px 8px;border-bottom:1px solid var(--color-border);vertical-align:middle}
.glp-table tr[data-muted] td{opacity:.55}
.glp-num{font-family:var(--font-mono);text-align:right;white-space:nowrap}
.glp input,.glp select,.glp textarea{background:var(--color-bg-deep);border:1px solid var(--color-control);border-radius:var(--radius-control);color:var(--color-text);font:inherit;font-size:12.5px;padding:5px 8px;min-width:0}
.glp input[type=number]{width:72px}
.glp input[type=checkbox]{width:auto}
.glp textarea{width:100%;min-height:60px}
.glp label.glp-f{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--color-text-muted)}
.glp-ns input,.glp-ns textarea,.glp label.glp-f>input:not([type=checkbox]),.glp label.glp-f>select,.glp label.glp-f>textarea{width:100%;box-sizing:border-box}
.glp-form{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.glp-note{padding:8px 10px;border-radius:var(--radius-control);border:1px solid color-mix(in srgb,var(--status-marginal) 45%,transparent);color:var(--status-marginal);font-size:12px}
.glp-ok{color:var(--status-pass)}.glp-bad{color:var(--status-fail)}.glp-warn{color:var(--status-marginal)}
.glp-req{display:flex;gap:8px;align-items:baseline;font-size:12.5px;padding:4px 0}
.glp-req i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--status-fail);transform:translateY(-1px)}
.glp-req[data-done] i{background:var(--status-pass)}
.glp-veil{position:fixed;inset:0;background:rgba(5,8,12,.72);z-index:1500;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;overflow:auto}
.glp-modal{width:min(760px,100%);background:var(--color-panel);border:1px solid var(--color-border-strong);border-radius:var(--radius-sheet);box-shadow:0 24px 64px rgba(0,0,0,.6)}
.glp-modal>header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--color-border)}
.glp-modal>section{padding:16px 18px;display:flex;flex-direction:column;gap:12px;max-height:70vh;overflow:auto}
.glp-modal>footer{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--color-border);flex-wrap:wrap}
.glp-dept{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:var(--radius-card);border:1px solid var(--color-control);background:var(--color-panel-raised);cursor:pointer;text-align:left;color:var(--color-text);font:inherit;min-width:0}
.glp-dept[aria-pressed=true]{border-color:var(--glp-c);box-shadow:inset 0 0 0 1px var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,var(--color-panel-raised))}
.glp-dept b{font-family:var(--font-heading);font-size:14px}
.glp-dept small{color:var(--color-text-dim);font-size:11px}
.glp-subs{display:flex;gap:10px;flex-wrap:wrap;padding:4px 0 0}
.glp-subs label{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--color-text-soft)}
.glp-ns{display:flex;flex-direction:column;gap:12px;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:12px;margin:4px 0}
.glp-ns legend,.glp-ns h4{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500}
.glp-ns .glp-depts{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.glp-dash{display:flex;flex-direction:column;gap:12px;margin:0 0 14px}
.glp-strip{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;color:var(--color-text-muted)}
.glp-strip b{color:var(--color-text);font-family:var(--font-heading)}
.glp-gate{max-width:640px;margin:10vh auto;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center;padding:24px}
.glp-badge{font-family:var(--font-mono);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;padding:1px 6px;border-radius:4px;border:1px solid var(--color-control);color:var(--color-text-muted)}
.glp-badge[data-k=calculated]{border-color:color-mix(in srgb,var(--status-info) 50%,transparent);color:var(--status-info)}
.glp-badge[data-k=template],.glp-badge[data-k=package]{border-color:color-mix(in srgb,var(--color-brand-seafoam) 50%,transparent);color:var(--color-brand-seafoam)}
.glp-badge[data-k=migrated]{border-color:color-mix(in srgb,var(--color-cue-amber) 50%,transparent);color:var(--color-cue-amber)}
.glp-badge[data-k=shared]{border-color:color-mix(in srgb,var(--tool-racks) 55%,transparent);color:var(--tool-racks)}
#glp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2100;max-width:min(560px,calc(100vw - 32px));padding:10px 14px;border-radius:10px;background:#141a21;border:1px solid var(--status-pass);color:var(--color-text);font:13px/1.4 var(--font-body);box-shadow:0 12px 32px rgba(0,0,0,.5)}
#glp-toast[data-bad="1"]{border-color:var(--status-marginal)}
`;
  function injectCss() {
    if (typeof document === "undefined" || document.getElementById("glp-css")) return;
    const s = document.createElement("style");
    s.id = "glp-css";
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  // src/production/ui/runtime.js
  var A = () => globalThis.__glApi;
  var R2 = () => A().React;
  var h = (...a) => R2().createElement(...a);
  var F = (...kids) => h(R2().Fragment, null, ...kids);
  var useState = (v) => R2().useState(v);
  function useFile(sel = (s) => s.file) {
    return A().store(sel);
  }
  function getFile() {
    return A().store.getState().file;
  }
  function commit(label, fn, touched = ["home"]) {
    try {
      let result;
      A().store.getState().commit(label, touched, (f) => {
        result = fn(f);
      });
      return { ok: true, result };
    } catch (e) {
      toast(e.message || String(e), true);
      return { ok: false, error: e.message || String(e) };
    }
  }
  function toast(msg, bad = false) {
    let t = document.getElementById("glp-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "glp-toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.dataset.bad = bad ? "1" : "";
    t.hidden = false;
    clearTimeout(t._h);
    t._h = setTimeout(() => t.hidden = true, 5e3);
  }
  var href = (tool, view) => "#" + A().Ku(tool, view);
  var prodHref = (slug) => "#" + A().Ku("production", slug);
  function Link({ to, children, ...rest }) {
    return h(A().Link, { to: to.replace(/^#/, ""), ...rest }, children);
  }
  function go(hash) {
    location.hash = hash.replace(/^#?/, "#");
  }
  function openScreenTool(wallId, view) {
    try {
      localStorage.setItem("oncue.screens.sel", wallId);
    } catch {
    }
    go(href("led", view));
  }
  function download(name, text, type = "text/csv") {
    const blob = new Blob([text], { type });
    if (globalThis.ocDownloadSave) return globalThis.ocDownloadSave(name, blob);
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  }
  var subs = /* @__PURE__ */ new Set();
  var modal = null;
  function openModal(m) {
    modal = m;
    subs.forEach((f) => f());
  }
  function closeModal() {
    modal = null;
    subs.forEach((f) => f());
  }
  function useModal() {
    return R2().useSyncExternalStore(
      (f) => (subs.add(f), () => subs.delete(f)),
      () => modal
    );
  }

  // src/production/ui/widgets.js
  var Btn = ({ primary, danger, small, children, ...p }) => h("button", { type: "button", className: "glp-btn", "data-primary": primary || void 0, "data-danger": danger || void 0, "data-small": small || void 0, ...p }, children);
  var LinkBtn = ({ to, primary, small, children }) => h(Link, { to, className: "glp-btn", "data-primary": primary || void 0, "data-small": small || void 0 }, children);
  var Pill = ({ tone, children, title }) => h("span", { className: "glp-pill", "data-tone": tone, title }, children);
  var Meter = ({ pct: pct2, color }) => h("div", { className: "glp-meter", role: "meter", "aria-valuenow": pct2, "aria-valuemin": 0, "aria-valuemax": 100, style: color ? { "--glp-c": color } : void 0 }, h("i", { style: { width: `${Math.max(0, Math.min(100, pct2))}%` } }));
  var Badge = ({ k, children }) => h("span", { className: "glp-badge", "data-k": k }, children);
  var Field = ({ label, children, wide }) => h("label", { className: "glp-f", style: wide ? { gridColumn: "1/-1" } : void 0 }, label, children);
  var Input = ({ value, onCommit, ...p }) => h("input", {
    defaultValue: value ?? "",
    key: String(value ?? ""),
    onBlur: (e) => e.target.value !== String(value ?? "") && onCommit(e.target.value),
    onKeyDown: (e) => e.key === "Enter" && e.currentTarget.blur(),
    ...p
  });
  var Select = ({ value, options, onChange, ...p }) => h("select", { value: value ?? "", onChange: (e) => onChange(e.target.value), ...p }, options.map(([v, l]) => h("option", { key: v, value: v }, l)));
  var Req = ({ r, fixTo }) => h(
    "div",
    { className: "glp-req", "data-done": r.done || void 0 },
    h("i", { "aria-hidden": "true" }),
    h("span", null, r.label, r.review ? " (review)" : ""),
    !r.done && fixTo && h("span", { style: { marginLeft: "auto" } }, h(Link, { to: fixTo, className: "glp-link" }, "Fix \u2192"))
  );
  function Modal({ title, children, footer, onClose = closeModal, color }) {
    return h(
      "div",
      { className: "glp glp-veil", onMouseDown: (e) => e.target === e.currentTarget && onClose() },
      h(
        "div",
        { className: "glp-modal", role: "dialog", "aria-modal": "true", "aria-label": title, style: color ? { "--glp-c": color } : void 0, onKeyDown: (e) => e.key === "Escape" && onClose() },
        h("header", null, h("h3", null, title), h("span", { className: "glp-sp" }), h(Btn, { small: true, onClick: onClose, "aria-label": "Close" }, "\xD7")),
        h("section", null, children),
        footer && h("footer", null, footer)
      )
    );
  }
  function ModalHost() {
    const m = useModal();
    return m ? h(m.component, m.props ?? {}) : null;
  }
  var Empty = ({ title, children }) => h("div", { className: "glp-empty" }, h("h3", null, title), children);
  var Stat = ({ n, label }) => h("div", { className: "glp-stat" }, h("strong", null, n), h("small", null, label));

  // src/production/ui/walls.js
  function makeWall(file, name) {
    const id = uid();
    file.ledWalls = file.ledWalls ?? {};
    file.ledWalls[id] = {
      id,
      name,
      tileProfileId: "",
      cols: 16,
      rows: 9,
      sparesPct: 5,
      rigging: "flown",
      power: { entry: "top", tilesPerCircuit: 1, volts: 208, breakerAmps: 20, breakouts: [] },
      data: { mode: "auto", order: "col", start: "tr", pxPerPort: 525e3, xdCount: 1, fibre: {}, strings: [] },
      transport: { mode: "touring", frameW: 2, frameH: 2, framesPerCart: 4 }
    };
    return id;
  }

  // src/production/ui/scope.js
  var deptSlug = (id) => id;
  var deptHref = (id) => prodHref(deptSlug(id));
  var DESC = {
    screens: "LED walls and screen systems: design, processing, data, power, cable & support gear.",
    rigging: "Truss, motors, ground support and rigging hardware. Planning only.",
    ppu: "Cameras, switching and engineering. Pick any combination.",
    servers: "Media servers and playback systems, outputs and support gear.",
    additional: "Standalone equipment that is not part of another department."
  };
  function DeptPicker({ value, onToggle, locked = [], archived = [] }) {
    const sel = new Set(value);
    return h(
      "div",
      { className: "glp-depts" },
      topLevel().map((d) => {
        const kids = childrenOf(d.id);
        const on = d.container ? kids.some((k) => sel.has(k.id)) : sel.has(d.id);
        const isLocked = !d.container && locked.includes(d.id);
        return h(
          "div",
          { key: d.id, className: "glp-dept", "aria-pressed": on || isLocked, style: { "--glp-c": d.color }, role: d.container ? "group" : void 0, "aria-label": d.name },
          h("button", {
            type: "button",
            className: "glp-link",
            style: { color: "inherit", textAlign: "left" },
            disabled: isLocked,
            "aria-pressed": on || isLocked,
            onClick: () => d.container ? onToggle(kids[0].id, !on, kids.map((k) => k.id)) : onToggle(d.id, !on)
          }, h("b", null, `${on || isLocked ? "\u2713" : "+"} ${d.name}`)),
          h("small", null, isLocked ? "Already in this show" : archived.includes(d.id) ? "Archived: adding restores it" : DESC[d.id]),
          kids.length > 0 && h("div", { className: "glp-subs" }, kids.map((k) => h("label", { key: k.id }, h("input", { type: "checkbox", checked: sel.has(k.id) || locked.includes(k.id), disabled: locked.includes(k.id), onChange: (e) => onToggle(k.id, e.target.checked) }), k.name)))
        );
      })
    );
  }
  function AddDepartmentModal({ preset = [] }) {
    const f = useFile();
    const [sel, setSel] = useState(preset);
    const active = activeDepts(f);
    const archived = archivedDepts(f);
    const toggle = (id, on, group) => {
      if (group && !on) return setSel(sel.filter((x) => !group.includes(x)));
      setSel(on ? [.../* @__PURE__ */ new Set([...sel, id])] : sel.filter((x) => x !== id));
    };
    const add = () => {
      const names = sel.map((id) => getDept(id).name).join(", ");
      const r = commit(`Add ${names} to the production scope`, (d) => setScope(d, sel));
      if (r.ok) {
        closeModal();
        toast(`${names} added. Its workspace is empty until you add systems or equipment.`);
        if (sel.length === 1) location.hash = deptHref(sel[0]);
      }
    };
    return h(
      Modal,
      {
        title: "Add department",
        footer: F(h(Btn, { primary: true, disabled: !sel.length, onClick: add }, sel.length ? `Add ${sel.length} department${sel.length > 1 ? "s" : ""}` : "Pick a department"), h(Btn, { onClick: closeModal }, "Cancel"))
      },
      h("p", { className: "glp-dim" }, "Adding a department creates its empty workspace, adds it to navigation and the dashboard, and registers its readiness checks. No equipment is added unless you apply a template or package."),
      h("div", { className: "glp-ns" }, h(DeptPicker, { value: sel, onToggle: toggle, locked: active, archived }))
    );
  }
  var openAddDepartment = (preset) => openModal({ component: AddDepartmentModal, props: { preset } });
  function RemovalModal({ dept }) {
    const f = useFile();
    const d = getDept(dept);
    const imp = removalImpact(f, dept, (x) => readiness(x));
    const others = activeDepts(f).filter((x) => x !== dept);
    const [mode, setMode] = useState("move-shared");
    const [to, setTo] = useState(others[0] ?? "");
    const L = (n, label, list) => h("li", null, h("b", null, n), " ", label, list?.length ? h("span", { className: "glp-faint" }, ` \xB7 ${list.slice(0, 6).join(", ")}${list.length > 6 ? "\u2026" : ""}`) : null);
    const go2 = () => {
      const r = commit(imp.populated ? `Archive ${d.name}` : `Remove ${d.name} from the scope`, (x) => archiveDepartment(x, dept, { shared: mode, reassignTo: to }));
      if (r.ok) {
        closeModal();
        toast(imp.populated ? `${d.name} archived. Restore it any time from Production scope.` : `${d.name} removed from the scope.`);
        if (location.hash.includes(`/production/${dept}`)) location.hash = prodHref("scope");
      }
    };
    return h(
      Modal,
      {
        title: `Remove ${d.name}?`,
        color: d.color,
        footer: F(
          h(Btn, { primary: true, onClick: go2 }, imp.populated ? "Archive department" : "Remove from scope"),
          h(Btn, { onClick: closeModal }, "Cancel")
        )
      },
      imp.populated ? F(
        h("p", { className: "glp-dim" }, `${d.name} has records. It will be archived, not deleted: everything stays in the show file and Restore brings it back as it was. LED designs, racks, cables and truck cases made in the other tools are never touched.`),
        h(
          "ul",
          { className: "glp-dim" },
          L(imp.systems.length, "systems", imp.systems.map((s) => s.name)),
          L(imp.equipment.length, "equipment records owned", imp.equipment.map((e) => e.name)),
          L(imp.shared.length, "shared with other departments", imp.shared.map((e) => e.name)),
          L(imp.connections.length, "cross-department connections"),
          L(imp.cases.length + imp.legacyCases.length, "case assignments"),
          L(imp.racks.length, "racks assigned"),
          L(imp.rentalworks.length, "RentalWorks-linked records"),
          L(imp.approvals.length, "confirmed records"),
          L(imp.legacyData.length, "linked LED wall designs (kept as they are)")
        ),
        imp.readiness && h("p", { className: "glp-dim" }, `Readiness: ${imp.readiness.before.pct}% (${imp.readiness.before.total} checks) \u2192 ${imp.readiness.after.pct}% (${imp.readiness.after.total} checks).`),
        imp.shared.length > 0 && h(
          "div",
          { className: "glp-panel" },
          h("div", { className: "glp-cap" }, "Shared equipment"),
          h("label", { className: "glp-row" }, h("input", { type: "radio", name: "glp-sh", checked: mode === "move-shared", onChange: () => setMode("move-shared") }), "Move to Shared resources (still counted once, other departments keep it)"),
          others.length > 0 && h(
            "label",
            { className: "glp-row" },
            h("input", { type: "radio", name: "glp-sh", checked: mode === "reassign", onChange: () => setMode("reassign") }),
            "Reassign to ",
            h(Select, { value: to, onChange: setTo, options: others.map((o) => [o, getDept(o).name]) })
          )
        )
      ) : h("p", { className: "glp-dim" }, `${d.name} has no systems, equipment or connections, so it is simply taken out of the scope.`)
    );
  }
  var openRemoval = (dept) => openModal({ component: RemovalModal, props: { dept } });
  function DependencyControl({ dep }) {
    const set = (status, provider) => commit(`${dep.label}: ${status}`, (x) => setDependency(x, dep.key, { status, provider }));
    const tone = { internal: "ok", external: "info", na: "info", outstanding: "bad" }[dep.status];
    const dn = getDept(dep.satisfiedBy);
    return h(
      "div",
      { className: "glp-row" },
      h(Pill, { tone }, dep.status === "outstanding" ? "Outstanding" : dep.status === "internal" ? `Internal \xB7 ${dn.name}` : dep.status === "external" ? `External \xB7 ${dep.provider ?? "supplier"}` : "Not applicable"),
      h("span", { className: "glp-dim" }, dep.label),
      h("span", { className: "glp-sp" }),
      !isActive(getFile(), dep.satisfiedBy) && h(Btn, { small: true, onClick: () => openAddDepartment([dep.satisfiedBy]) }, `+ Add ${dn.name}`),
      h(Select, { value: dep.status === "external" ? dep.provider ?? PROVIDERS[0] : "", onChange: (v) => v ? set("external", v) : set("outstanding", null), options: [["", "Supplied by\u2026"], ...PROVIDERS.map((p) => [p, p])], "aria-label": "Record external provider" }),
      h(Btn, { small: true, onClick: () => set("na", null) }, "Not applicable")
    );
  }
  var gated = /* @__PURE__ */ new WeakMap();
  var gatedBySig = /* @__PURE__ */ new Map();
  function Gate({ depts, tool }) {
    const names = depts.map((d) => getDept(d).name);
    return h(
      "div",
      { className: "glp glp-gate" },
      h("span", { className: "glp-cap" }, "Not in this show"),
      h("h2", null, `${names.join(" / ")} ${names.length > 1 ? "are" : "is"} not in this show's production scope`),
      h("p", { className: "glp-dim" }, `This ${A().toolName(tool)} workspace belongs to ${names.join(" or ")}. Add the department to work here, or go back to the show.`),
      h(
        "div",
        { className: "glp-row", style: { justifyContent: "center" } },
        depts.map((d) => h(Btn, { key: d, primary: true, onClick: () => commit(`Add ${getDept(d).name}`, (x) => addDepartment(x, d)) }, `+ Add ${getDept(d).name}`)),
        h(Link, { to: prodHref("scope"), className: "glp-btn" }, "Production scope"),
        h(Link, { to: "/", className: "glp-btn" }, "Home")
      )
    );
  }
  function routeGate(toolKey, slug, src, comp) {
    const tool = src ?? toolKey;
    const depts = deptForTool(tool, slug);
    if (!depts || !comp) return comp;
    const key2 = depts.join(",") + "|" + tool;
    let byComp = gated.get(comp);
    if (!byComp) gated.set(comp, byComp = /* @__PURE__ */ new Map());
    if (byComp.has(key2)) return byComp.get(key2);
    const Wrapped = (props) => {
      const f = useFile();
      if (!f.production || depts.some((d) => isActive(f, d))) return h(comp, props);
      return h(Gate, { depts, tool });
    };
    Wrapped.displayName = "GLProdGate";
    byComp.set(key2, Wrapped);
    gatedBySig.set(key2, Wrapped);
    return Wrapped;
  }
  var META = [
    ["client", "Client", "text"],
    ["location", "Location", "text"],
    ["showDates", "Show dates", "text"],
    ["loadInDate", "Load-in date", "date"],
    ["loadOutDate", "Load-out date", "date"],
    ["projectLead", "Project lead", "text"],
    ["jobNumber", "Job number", "text"]
  ];
  function NewShowScope({ l, u }) {
    const meta = l.glMeta ?? {};
    const scope = l.glScope ?? [];
    const setMeta = (k, v) => u({ ...l, glMeta: { ...meta, [k]: v } });
    const toggle = (id, on, group) => {
      let next = group && !on ? scope.filter((x) => !group.includes(x)) : on ? [.../* @__PURE__ */ new Set([...scope, id])] : scope.filter((x) => x !== id);
      u({ ...l, glScope: next });
    };
    const showTpls = byLevel("show");
    const tpl = l.glTpl ? getTemplate(l.glTpl) : null;
    const pv = tpl ? preview(tpl) : null;
    return h(
      "div",
      { className: "glp glp-ns" },
      h("h4", null, "Step 1 \xB7 Show information"),
      h(
        "div",
        { className: "glp-form" },
        META.map(([k, label, type]) => h(Field, { key: k, label }, h("input", { type, value: meta[k] ?? "", onChange: (e) => setMeta(k, e.target.value), name: `glp-${k}` }))),
        h(Field, { label: "Notes", wide: true }, h("textarea", { value: meta.notes ?? "", onChange: (e) => setMeta("notes", e.target.value) }))
      ),
      h("h4", null, "Step 2 \xB7 Production scope"),
      h("p", { className: "glp-faint", style: { margin: 0 } }, "Nothing is selected by default. A show can start with no departments and add them at any time. Selecting a department creates its empty workspace; no equipment is added."),
      h(DeptPicker, { value: scope, onToggle: toggle }),
      h(
        "div",
        { className: "glp-row" },
        h("span", { className: "glp-dim" }, "Or start from a show template:"),
        h(Select, { value: l.glTpl ?? "", onChange: (v) => u({ ...l, glTpl: v || void 0, from: v ? "blank" : l.from }), options: [["", "No show template"], ...showTpls.filter((t) => t.id !== "show-blank").map((t) => [t.id, t.name + (t.user ? " (saved)" : "")])], "aria-label": "Show template" })
      ),
      pv && h(
        "div",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, `Template preview \xB7 ${tpl.name}`),
        h("p", { className: "glp-dim" }, tpl.description),
        h("div", { className: "glp-faint" }, `Departments: ${pv.departments.map((d) => getDept(d)?.name).join(", ") || "none"} \xB7 ${pv.systems.length} systems \xB7 ${pv.lines.length} requirement lines (supply to be determined, unconfirmed)`),
        h("ul", { className: "glp-faint", style: { margin: 0, columns: 2 } }, pv.systems.slice(0, 12).map((s, i) => h("li", { key: i }, `${getDept(s.dept)?.name}: ${s.name}`)))
      )
    );
  }
  function createLabel(l, dflt) {
    if (l.from === "copy") return "Duplicate Existing Show";
    if (l.glTpl || l.from === "template") return "Create from Template";
    if (l.from === "quote") return dflt;
    if (l.glScope?.length) return "Create Show with Selected Departments";
    return "Create Blank Show";
  }
  function afterNewShow(file, l) {
    const meta = l.glMeta ?? {};
    file.show = { ...file.show };
    for (const [k] of META) if (meta[k]) file.show[k] = meta[k];
    if (meta.notes) file.show.notes = meta.notes;
    if (!file.production) return file;
    file.production = clone(file.production);
    if (l.glScope?.length) {
      setScope(file, l.glScope);
      file.production.origin = "scope";
    }
    if (l.glTpl) {
      const t = getTemplate(l.glTpl);
      if (t) {
        applyTemplate(file, t, { makeScreen: (f, name) => makeWall(f, name) });
        file.production.origin = "template";
        file.production.templateId = t.id;
        try {
          A().recalc?.(file);
        } catch {
        }
      }
    }
    if (file.guide) file.guide = { ...file.guide, scope: { screens: isActive(file, "screens"), racks: ["engineering", "servers", "switching", "cameras"].some((d) => isActive(file, d)), cables: true, truck: true } };
    return file;
  }

  // src/production/ui/ready.js
  function useReadiness(f) {
    let d = null;
    try {
      d = A().useDerived();
    } catch {
    }
    return d?.production ?? readiness(f);
  }

  // src/production/ui/workspace.js
  var SUP2 = SUPPLY_SOURCES.map((s) => [s.id, s.name]);
  var OWNER_NAME = (id) => id === "shared" ? "Shared resources" : id === "unassigned" ? "Unassigned" : getDept(id)?.name ?? id;
  function derivedLed() {
    try {
      return A().derive(getFile())?.derived?.led ?? null;
    } catch {
      return null;
    }
  }
  function recalc(systemId) {
    const f = getFile();
    const s = f.production.systems[systemId];
    const fn = calculatorFor(s.dept);
    if (!fn) return;
    const items = fn(f, s, s.dept === "screens" ? derivedLed() : void 0);
    if (!items) return toast("Nothing to calculate yet: finish the configuration first.", true);
    const r = commit(`Recalculate ${s.name}`, (d) => applyCalculated(d, systemId, items));
    if (r.ok) {
      const x = r.result;
      toast(`${s.name}: ${x.added} added, ${x.updated} updated, ${x.unchanged} unchanged${x.stale ? `, ${x.stale} kept but no longer calculated` : ""}${x.removed ? `, ${x.removed} removed` : ""}. Manual items untouched.`);
    }
  }
  function DeptWorkspace({ dept }) {
    const f = useFile();
    const d = getDept(dept);
    const [sel, setSel] = useState(null);
    const RA = useReadiness(f);
    if (!isActive(f, dept)) return h(Gate, { depts: [dept], tool: "production" });
    const systems = systemsOf(f, dept);
    const archived = systemsOf(f, dept, { archived: true }).filter((s) => s.archived);
    const R3 = RA.depts?.[dept];
    const rev = needsReview(f, dept);
    const revItems = (RA.review ?? []).filter((x) => x.dept === dept);
    const st = deptStats(f, dept);
    const loose = equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
    const cur = sel === "__dept" ? "__dept" : systems.find((s) => s.id === sel) ?? systems[0] ?? (loose.length || dept === "additional" ? "__dept" : null);
    const add = (type) => {
      const r = commit(`Add ${d.systemNoun}`, (x) => {
        const n = systemsOf(x, dept, { archived: true }).length + 1;
        const name = dept === "screens" ? uniqueName(x, dept, n === 1 ? "Main LED Wall" : `LED Wall ${n}`) : dept === "cameras" ? uniqueName(x, dept, `CAM ${n}`) : void 0;
        const s = addSystem(x, dept, { name, type });
        if (dept === "screens" && type !== "shared") {
          s.links.ledWallId = makeWall(x, s.name);
          try {
            A().recalc(x);
          } catch {
          }
        }
        return s.id;
      }, dept === "screens" ? ["led", "home"] : ["home"]);
      if (r.ok) setSel(r.result);
    };
    return h(
      "div",
      { className: "glp glp-page", style: { "--glp-c": d.color } },
      h(ModalHost),
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, d.parent ? `PPU \xB7 ${d.name}` : "Department"), h("h2", null, d.name)),
        rev ? h(Pill, { tone: "warn" }, "review migrated") : h(Pill, { tone: R3?.pct === 100 ? "ok" : "warn" }, `${R3?.pct ?? 0}% ready`),
        h("span", { className: "glp-dim" }, `${st.systems} ${d.systemNoun}${st.systems === 1 ? "" : "s"} \xB7 ${st.equipment} items`),
        h("span", { className: "glp-sp" }),
        d.systemTypes.filter((t) => t.id !== "shared").length > 1 ? h(Select, { value: "", onChange: (v) => v && add(v), options: [["", `+ Add ${d.systemNoun}`], ...d.systemTypes.map((t) => [t.id, t.name])], "aria-label": `Add ${d.systemNoun}` }) : h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
        h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, "Apply template"),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(deptToTemplate(getFile(), dept));
          toast(`Saved \u201C${t.name}\u201D to your templates.`);
        } }, "Save as template"),
        h(Btn, { danger: true, onClick: () => openRemoval(dept) }, "Remove department")
      ),
      rev && h(
        "div",
        { className: "glp-note glp-row" },
        h("span", null, `${d.name} was set up from this show's existing data. Its ${revItems.length} new check${revItems.length === 1 ? "" : "s"} are listed for review below and do not change the show's readiness until you mark the department reviewed.`),
        h("span", { className: "glp-sp" }),
        h(Btn, { small: true, primary: true, onClick: () => commit(`Mark ${d.name} reviewed`, (x) => markReviewed(x, dept)) }, "Mark reviewed")
      ),
      d.notice && h("div", { className: "glp-note" }, d.notice),
      d.links.length > 0 && h("div", { className: "glp-row" }, h("span", { className: "glp-cap" }, "Design tools"), d.links.map((l) => h(Link, { key: l.label, to: href(l.tool, l.view), className: "glp-btn", "data-small": "" }, l.label))),
      dependencyList(f).filter((x) => x.dept === dept).map((dep) => h("div", { key: dep.key, className: "glp-panel" }, h(DependencyControl, { dep }))),
      !systems.length && !loose.length && dept !== "additional" ? h(
        Empty,
        { title: `No ${d.systemNoun}s yet` },
        h("p", { className: "glp-dim" }, `${d.name} is in the scope with an empty workspace. Add a ${d.systemNoun}, or apply a template.`),
        h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`), h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, "Apply template"))
      ) : h(
        "div",
        { className: "glp-ws" },
        h(
          "nav",
          { className: "glp-list", "aria-label": `${d.name} systems` },
          h("span", { className: "glp-cap" }, `${d.name} overview`),
          systems.map((s) => h(
            "button",
            { key: s.id, type: "button", className: "glp-li", "aria-current": cur?.id === s.id, onClick: () => setSel(s.id) },
            s.name,
            s.wallGone && h(Pill, { tone: "warn" }, "wall deleted"),
            h("small", null, equipmentForSystem(f, s.id).length)
          )),
          (loose.length > 0 || dept === "additional") && h("button", { type: "button", className: "glp-li", "aria-current": cur === "__dept", onClick: () => setSel("__dept") }, dept === "additional" ? "Standalone equipment" : "Not tied to a system", h("small", null, loose.length)),
          h("button", { type: "button", className: "glp-li", onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
          archived.length > 0 && h("div", { className: "glp-faint", style: { marginTop: 8 } }, "Archived: ", archived.map((s) => h("button", { key: s.id, type: "button", className: "glp-link", onClick: () => commit(`Restore ${s.name}`, (x) => restoreSystem(x, s.id)) }, `${s.name} (restore) `)))
        ),
        cur === "__dept" ? h(DeptGear, { dept }) : cur ? h(SystemDetail, { key: cur.id, sys: cur }) : null
      ),
      R3 && h("details", { className: "glp-panel", open: rev || void 0 }, h("summary", { className: "glp-cap" }, `Readiness \xB7 ${R3.done}/${R3.total}${rev ? ` \xB7 ${revItems.length} to review` : ""}`), [...R3.reqs, ...rev ? revItems : []].map((r) => h(Req, { key: r.id, r, fixTo: r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null })))
    );
  }
  function DeptGear({ dept }) {
    const f = useFile();
    const items = equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
    return h(
      "div",
      { className: "glp-panel" },
      h("h3", null, dept === "additional" ? "Standalone equipment" : `${getDept(dept).name} \xB7 not tied to a system`),
      h("p", { className: "glp-faint" }, "Department-level gear not tied to one system, plus gear other departments share with this one (counted once, shown everywhere it is used)."),
      h(GearTabs, { items, dept, systemId: null })
    );
  }
  function SystemDetail({ sys }) {
    const f = useFile();
    const d = getDept(sys.dept);
    const items = equipmentForSystem(f, sys.id);
    const calc = calculatorFor(sys.dept);
    const set = (label, fn) => commit(label, (x) => fn(x.production.systems[sys.id], x));
    return h(
      "div",
      { className: "glp-panel" },
      h(
        "div",
        { className: "glp-head" },
        h(Input, { value: sys.name, onCommit: (v) => commit(`Rename to ${v}`, (x) => {
          renameSystem(x, sys.id, v);
          const w = x.production.systems[sys.id].links?.ledWallId;
          if (w && x.ledWalls[w]) x.ledWalls[w].name = v;
        }), "aria-label": "System name", style: { fontSize: 15, fontWeight: 600, width: 260 } }),
        h(Select, { value: sys.type, onChange: (v) => set("Change type", (s) => s.type = v), options: d.systemTypes.map((t) => [t.id, t.name]), "aria-label": "Type" }),
        sys.origin && sys.origin !== "manual" && h(Badge, { k: sys.origin === "migration" ? "migrated" : sys.origin }, sys.origin),
        h("span", { className: "glp-sp" }),
        calc && h(Btn, { onClick: () => recalc(sys.id), title: "Refresh calculated equipment from this configuration. Manual and package items are never changed." }, "Recalculate"),
        h(Btn, { onClick: () => commit(`Duplicate ${sys.name}`, (x) => {
          const c = duplicateSystem(x, sys.id);
          try {
            if (c.links?.ledWallId) A().recalc(x);
          } catch {
          }
        }, sys.dept === "screens" ? ["led", "home"] : ["home"]) }, "Duplicate"),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(systemToTemplate(getFile(), sys.id));
          toast(`Saved \u201C${t.name}\u201D to your templates.`);
        } }, "Save as template"),
        h(Btn, { danger: true, onClick: () => {
          const r = commit(`Remove ${sys.name}`, (x) => removeSystem(x, sys.id));
          r.ok && toast(r.result === "deleted" ? `${sys.name} removed.` : `${sys.name} archived (it has records). Restore it from the list.`);
        } }, "Remove")
      ),
      h(ConfigPanel, { sys }),
      h(GearTabs, { items, dept: sys.dept, systemId: sys.id, notes: sys.notes, onNotes: (v) => set("Edit notes", (s) => s.notes = v) }),
      h(SystemConnections, { sys })
    );
  }
  function ConfigPanel({ sys }) {
    const f = useFile();
    const S = sys.settings ?? {};
    const setS = (k, v) => commit(`Set ${k}`, (x) => {
      const s = x.production.systems[sys.id];
      s.settings = { ...s.settings ?? {}, [k]: v };
    });
    const num = (k, label) => h(Field, { key: k, label }, h(Input, { type: "number", min: 0, value: S[k] ?? "", onCommit: (v) => setS(k, v === "" ? "" : Number(v)) }));
    const txt = (k, label, src = S, setter = setS) => h(Field, { key: k, label }, h(Input, { value: src[k] ?? "", onCommit: (v) => setter(k, v) }));
    if (sys.dept === "screens") return h(ScreenConfig, { sys });
    if (sys.dept === "cameras") {
      const ch = S.chain ?? {};
      const setC = (k, v) => commit(`Set ${k}`, (x) => {
        const s = x.production.systems[sys.id];
        s.settings = { ...s.settings ?? {}, chain: { ...(s.settings ?? {}).chain ?? {}, [k]: v } };
      });
      return h(
        "div",
        null,
        h("div", { className: "glp-cap" }, "Camera chain"),
        h(
          "div",
          { className: "glp-form" },
          [["body", "Camera body"], ["lens", "Lens"], ["support", "Tripod / pedestal / robotic head"], ["ccu", "CCU"], ["rcp", "Remote control panel"], ["viewfinder", "Viewfinder"], ["zoom", "Zoom demand"], ["focus", "Focus demand"], ["return", "Camera return"]].map(([k, l]) => txt(k, l, ch, setC)),
          h(Field, { label: "Camera fiber run (ft)" }, h(Input, { type: "number", min: 0, value: ch.fiberFt ?? "", onCommit: (v) => setC("fiberFt", Number(v) || "") }))
        ),
        h("p", { className: "glp-faint" }, "Name each component (make/model) and press Recalculate: the chain lists one of each, plus fiber for the run. Accessories and spares are added below.")
      );
    }
    if (sys.dept === "switching") return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Switching configuration"),
      h("div", { className: "glp-form" }, txt("frame", "Switcher frame (make/model)"), txt("surfaceModel", "Control surface model"), num("surfaces", "Control surfaces"), num("multiviewers", "Multiviewer displays"), num("monitors", "Preview / program monitors"), txt("aux", "Auxiliary outputs (notes)"), txt("io", "Input / output assignments (notes)"))
    );
    if (sys.dept === "servers") return h(ServerConfig, { sys });
    if (sys.dept === "rigging") {
      const screens = isActive(f, "screens") ? systemsOf(f, "screens") : [];
      const assoc = new Set(S.screens ?? []);
      return h(
        "div",
        null,
        h("div", { className: "glp-cap" }, "Rigging plan (equipment planning only)"),
        h("div", { className: "glp-form" }, num("motors", "Motors"), txt("motorType", "Motor type"), num("channelsPerController", "Controller channels (per controller)"), txt("truss", "Truss (notes)"), h(Field, { label: "Supply" }, h(Select, { value: sys.supply ?? "company", onChange: (v) => commit("Set supply", (x) => x.production.systems[sys.id].supply = v), options: SUP2 }))),
        screens.length > 0 && h("div", { className: "glp-row" }, h("span", { className: "glp-cap" }, "Serves screens"), screens.map((sc) => h("label", { key: sc.id, className: "glp-row glp-dim" }, h("input", { type: "checkbox", checked: assoc.has(sc.id), onChange: (e) => setS("screens", e.target.checked ? [...assoc, sc.id] : [...assoc].filter((x) => x !== sc.id)) }), sc.name))),
        h(RiggingApproval)
      );
    }
    return h(RackAssign, { sys });
  }
  function RiggingApproval() {
    const f = useFile();
    const ap = f.production.departments.rigging?.settings?.approval ?? {};
    const set = (k, v) => commit("Rigging approval reference", (x) => {
      const st = x.production.departments.rigging;
      st.settings = { ...st.settings ?? {}, approval: { ...st.settings?.approval ?? {}, [k]: v } };
    });
    return h(
      "div",
      { className: "glp-panel" },
      h("div", { className: "glp-cap" }, "Qualified approval (recorded, not calculated)"),
      h("div", { className: "glp-form" }, h(Field, { label: "Approval / calc reference" }, h(Input, { value: ap.ref ?? "", onCommit: (v) => set("ref", v) })), h(Field, { label: "Approved by (rigger / engineer)" }, h(Input, { value: ap.by ?? "", onCommit: (v) => set("by", v) })), h(Field, { label: "Date" }, h(Input, { type: "date", value: ap.date ?? "", onCommit: (v) => set("date", v) })))
    );
  }
  function ScreenConfig({ sys }) {
    const f = useFile();
    const wid = sys.links?.ledWallId;
    const w = wid ? f.ledWalls[wid] : null;
    if (sys.type === "shared" || !wid) return h("p", { className: "glp-faint" }, "Shared screen equipment: processing, spares and support gear used by several screens. Design data lives with each screen.");
    if (!w) return h("div", { className: "glp-note" }, "The LED wall this screen pointed to was deleted in the LED tools. Its equipment is kept here.");
    const tile = f.gearProfiles?.[w.tileProfileId];
    const px = tile?.px ? `${w.cols * tile.px[0]} \xD7 ${w.rows * tile.px[1]} px` : "choose a tile";
    const mm = tile?.mm ? `${(w.cols * tile.mm[0] / 1e3).toFixed(2)} \xD7 ${(w.rows * tile.mm[1] / 1e3).toFixed(2)} m` : null;
    const dep = dependencyList(f).find((x) => x.key === "screens:rigging");
    const L = (label, view) => h(Btn, { key: view, small: true, onClick: () => openScreenTool(wid, view) }, label);
    return h(
      "div",
      null,
      h(
        "div",
        { className: "glp-row" },
        h(Pill, null, tile?.name ?? "No tile model yet"),
        h(Pill, null, `${w.cols} \xD7 ${w.rows} cabinets`),
        h(Pill, null, px),
        mm && h(Pill, null, mm),
        h(Pill, null, w.rigging === "flown" ? "Flown" : "Ground supported"),
        h(Pill, null, `${w.data?.xdCount ?? 0} XD \xB7 ${w.data?.mode ?? "auto"} data`),
        h(Pill, null, `${w.power?.breakouts?.length ?? 0} power breakouts`)
      ),
      h("div", { className: "glp-row", style: { marginTop: 8 } }, h("span", { className: "glp-cap" }, "Open in"), L("Design", "wall"), L("Processing", "led-processing"), L("Data mapping", "data-plan"), L("Power", "power-plan"), L("Cable & support gear", "cable-support-gear"), L("Rigging / ground support", "ground-support")),
      dep && dep.status === "outstanding" && h("p", { className: "glp-faint" }, "Rigging for this screen is outstanding: add a Rigging department, or record who supplies it (above).")
    );
  }
  function ServerConfig({ sys }) {
    const f = useFile();
    const S = sys.settings ?? {};
    const outs = sys.outputs ?? [];
    const setS = (k, v) => commit(`Set ${k}`, (x) => {
      const s = x.production.systems[sys.id];
      s.settings = { ...s.settings ?? {}, [k]: v };
    });
    const setOuts = (fn) => commit("Edit outputs", (x) => {
      const s = x.production.systems[sys.id];
      s.outputs = fn([...s.outputs ?? []]);
    });
    const dests = [["", "Destination\u2026"], ...systemsOf(f, "screens").map((s) => [`screens:${s.id}`, `Screen \xB7 ${s.name}`]), ...systemsOf(f, "switching").map((s) => [`switching:${s.id}`, `Switcher \xB7 ${s.name}`]), ...systemsOf(f, "engineering").map((s) => [`engineering:${s.id}`, `Router \xB7 ${s.name}`]), ["external:", "External destination"]];
    return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Server system"),
      h(
        "div",
        { className: "glp-form" },
        h(Field, { label: "Server make / model" }, h(Input, { value: S.model ?? "", onCommit: (v) => setS("model", v) })),
        h(Field, { label: "Primary servers" }, h(Input, { type: "number", min: 0, value: S.primary ?? "", onCommit: (v) => setS("primary", Number(v) || 0) })),
        h(Field, { label: "Backup" }, h("label", { className: "glp-row" }, h("input", { type: "checkbox", checked: !!S.backup, onChange: (e) => setS("backup", e.target.checked) }), "Mirror each primary")),
        h(Field, { label: "Software / licence" }, h(Input, { value: S.software ?? "", onCommit: (v) => setS("software", v) })),
        h(Field, { label: "Output resolution" }, h(Input, { value: S.resolution ?? "", placeholder: "3840\xD72160", onCommit: (v) => setS("resolution", v) })),
        h(Field, { label: "Frame rate" }, h(Input, { value: S.frameRate ?? "", placeholder: "59.94", onCommit: (v) => setS("frameRate", v) }))
      ),
      h("div", { className: "glp-cap", style: { marginTop: 10 } }, "Outputs"),
      h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Output", "Signal", "Destination", "Adapter", ""].map((x) => h("th", { key: x }, x)))),
        h("tbody", null, outs.map((o, i) => h(
          "tr",
          { key: o.id ?? i },
          h("td", null, h(Input, { value: o.name, onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], name: v }, a)) })),
          h("td", null, h(Input, { value: o.signal ?? "", placeholder: "12G-SDI", onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], signal: v }, a)) })),
          h("td", null, o.dest?.kind === "external" ? h(Input, { value: o.dest.name ?? "", placeholder: "External destination", onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], dest: { kind: "external", name: v } }, a)) }) : h(Select, { value: o.dest ? `${o.dest.kind}:${o.dest.systemId ?? ""}` : "", onChange: (v) => setOuts((a) => {
            const [kind, systemId] = v.split(":");
            a[i] = { ...a[i], dest: kind ? { kind, systemId: systemId || null } : null };
            return a;
          }), options: dests })),
          h("td", null, h("input", { type: "checkbox", checked: !!o.adapter, onChange: (e) => setOuts((a) => (a[i] = { ...a[i], adapter: e.target.checked }, a)), "aria-label": "Needs adapter" })),
          h("td", null, h(Btn, { small: true, onClick: () => setOuts((a) => a.filter((_, j) => j !== i)) }, "Remove"))
        )))
      ),
      h(Btn, { small: true, onClick: () => setOuts((a) => [...a, { id: uid(), name: `Output ${a.length + 1}`, dest: null }]) }, "+ Add output"),
      h(RackAssign, { sys })
    );
  }
  function RackAssign({ sys }) {
    const f = useFile();
    const racks = Object.values(f.racks ?? {});
    if (!racks.length) return h("p", { className: "glp-faint" }, "Racks are shared resources: build one in Racks and assign it here. No other department is needed.");
    const asg = f.production.rackAssignments ?? {};
    return h(
      "div",
      null,
      h("div", { className: "glp-cap" }, "Racks"),
      h("div", { className: "glp-row" }, racks.map((r) => {
        const a = asg[r.id];
        const mine = a?.dept === sys.dept && (a.systemId === sys.id || !a.systemId);
        return h("label", { key: r.id, className: "glp-row glp-dim" }, h("input", { type: "checkbox", checked: !!mine, onChange: (e) => commit(`Assign ${r.name}`, (x) => e.target.checked ? assignRack(x, r.id, sys.dept, sys.id) : assignRack(x, r.id, "shared")) }), r.name, a && !mine ? h("span", { className: "glp-faint" }, ` (${OWNER_NAME(a.dept)})`) : null);
      })),
      h(Link, { to: href("racks", "builder"), className: "glp-link" }, "Open rack builder \u2192")
    );
  }
  function GearTabs({ items, dept, systemId, notes, onNotes }) {
    const [tab, setTab] = useState("primary");
    const tabs = [...SUPPORT_ROLES, { id: "notes", name: "Equipment Notes" }];
    const rows = items.filter((e) => (e.role ?? "primary") === tab);
    return h(
      "div",
      null,
      h("div", { className: "glp-tabs", role: "tablist" }, tabs.map((t) => h("button", { key: t.id, type: "button", role: "tab", className: "glp-tab", "aria-selected": tab === t.id, onClick: () => setTab(t.id) }, t.name, t.id !== "notes" ? ` \xB7 ${items.filter((e) => (e.role ?? "primary") === t.id).length}` : ""))),
      tab === "notes" ? onNotes ? h("textarea", { defaultValue: notes ?? "", onBlur: (e) => onNotes(e.target.value), "aria-label": "Equipment notes", style: { marginTop: 8 } }) : h("p", { className: "glp-faint" }, "Notes live on each system.") : F(h(GearTable, { rows, dept }), h(AddItem, { dept, systemId, role: tab }))
    );
  }
  function GearTable({ rows, dept, showOwner }) {
    const f = useFile();
    if (!rows.length) return h("p", { className: "glp-faint", style: { margin: "10px 0" } }, "Nothing here yet.");
    const act = (label, fn) => commit(label, fn);
    const sysName = (id) => f.production.systems[id]?.name ?? "";
    return h(
      "table",
      { className: "glp-table" },
      h("thead", null, h("tr", null, ["Item", showOwner ? "Owner" : null, "Qty", "Supply", "Status", "Origin", ""].filter((x) => x !== null).map((x, i) => h("th", { key: i, className: x === "Qty" ? "glp-num" : void 0 }, x)))),
      h("tbody", null, rows.map((e) => {
        const foreign = dept && e.ownerDept !== dept;
        return h(
          "tr",
          { key: e.id, "data-muted": e.calcStale || void 0 },
          h("td", null, h("div", null, e.name), h(
            "div",
            { className: "glp-faint" },
            [e.manufacturer, e.model, e.category].filter(Boolean).join(" \xB7 "),
            foreign ? h(Badge, { k: "shared" }, ` from ${OWNER_NAME(e.ownerDept)}`) : (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).length ? h(Badge, { k: "shared" }, `shared \xB7 ${(e.associated ?? []).map((a) => OWNER_NAME(a.dept)).join(", ")}`) : null,
            e.calcStale ? " \xB7 no longer calculated" : "",
            e.legacyGone ? " \xB7 removed in the design tools" : ""
          )),
          showOwner && h("td", { className: "glp-faint" }, OWNER_NAME(e.ownerDept), e.ownerSystem ? ` / ${sysName(e.ownerSystem)}` : ""),
          h(
            "td",
            { className: "glp-num" },
            foreign ? qtyOf(e) : h(Input, { type: "number", min: 0, value: qtyOf(e), onCommit: (v) => act(`Quantity of ${e.name}`, (x) => updateEquipment(x, e.id, { qty: v })), "aria-label": `Quantity of ${e.name}` }),
            e.calcKey && h("div", { className: "glp-faint", title: "Calculated requirement" }, e.override ? h("span", { className: e.override.calcChanged ? "glp-warn" : void 0 }, `calc ${e.calcQty}${e.override.calcChanged ? " (changed)" : ""} \xB7 `, h("button", { type: "button", className: "glp-link", onClick: () => act("Use calculated quantity", (x) => setOverride(x, e.id, null)) }, "reset")) : "calculated")
          ),
          h("td", null, foreign ? h("span", { className: "glp-faint" }, SUPPLY_SOURCES.find((s) => s.id === e.supply)?.name) : h(Select, { value: e.supply, onChange: (v) => act(`Supply of ${e.name}`, (x) => updateEquipment(x, e.id, { supply: v })), options: SUP2, "aria-label": "Supply source" })),
          h("td", null, h(Select, { value: e.status, onChange: (v) => act(`Mark ${e.name} ${v}`, (x) => updateEquipment(x, e.id, { status: v })), options: [["unconfirmed", "Unconfirmed"], ["confirmed", "Confirmed"]], "aria-label": "Confirmation" })),
          h("td", null, h(Badge, { k: e.origin }, ORIGINS[e.origin] ?? e.origin)),
          h(
            "td",
            { style: { whiteSpace: "nowrap" } },
            !foreign && h(Btn, { small: true, onClick: () => openModal({ component: ShareModal, props: { id: e.id } }) }, "Share"),
            foreign ? h(Btn, { small: true, onClick: () => act(`Stop using ${e.name} in ${OWNER_NAME(dept)}`, (x) => unshareEquipment(x, e.id, dept)) }, "Unlink") : h(Btn, { small: true, danger: true, onClick: () => {
              const r = act(`Remove ${e.name}`, (x) => removeEquipment(x, e.id));
              r.ok && r.result === "marked-removed" && toast(`${e.name} is confirmed, linked or cased, so it was marked removed and kept for the record.`);
            } }, "\xD7")
          )
        );
      }))
    );
  }
  function ShareModal({ id }) {
    const f = useFile();
    const e = f.production.equipment[id];
    const opts = activeDepts(f).filter((d) => d !== e.ownerDept).flatMap((d) => [[`${d}:`, `${getDept(d).name} (department)`], ...systemsOf(f, d).map((s) => [`${d}:${s.id}`, `${getDept(d).name} \xB7 ${s.name}`])]);
    const [v, setV] = useState(opts[0]?.[0] ?? "");
    return h(
      Modal,
      {
        title: `Share ${e.name}`,
        footer: F(
          h(Btn, { primary: true, disabled: !v, onClick: () => {
            const [d, s] = v.split(":");
            commit(`Share ${e.name} with ${getDept(d).name}`, (x) => shareEquipment(x, id, d, s || null));
            closeModal();
          } }, "Share (same record, counted once)"),
          h(Btn, { onClick: () => {
            commit(`Move ${e.name} to shared resources`, (x) => moveToShared(x, id));
            closeModal();
          } }, "Move to Shared resources"),
          h(Btn, { onClick: closeModal }, "Cancel")
        )
      },
      h("p", { className: "glp-dim" }, "Sharing adds a reference: the item shows in both workspaces and is counted once in the equipment summary. To plan a second physical unit, add a separate item instead."),
      opts.length ? h(Select, { value: v, onChange: setV, options: opts }) : h("p", { className: "glp-faint" }, "No other department is in scope.")
    );
  }
  function AddItem({ dept, systemId, role }) {
    const [v, setV] = useState({ name: "", qty: 1, category: "", supply: "company" });
    const add = () => {
      if (!v.name.trim()) return;
      const r = commit(`Add ${v.name}`, (x) => addEquipment(x, { ...v, role, ownerDept: dept, ownerSystem: systemId }));
      if (r.ok) setV({ ...v, name: "", qty: 1 });
    };
    return h(
      "div",
      { className: "glp-row", style: { marginTop: 8 } },
      h("input", { placeholder: `Add ${SUPPORT_ROLES.find((r) => r.id === role)?.name.toLowerCase() ?? "item"}\u2026`, value: v.name, onChange: (e) => setV({ ...v, name: e.target.value }), onKeyDown: (e) => e.key === "Enter" && add(), style: { flex: "1 1 220px" }, "aria-label": "Item name" }),
      h("input", { type: "number", min: 0, value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }), "aria-label": "Quantity" }),
      h("input", { placeholder: "Category", value: v.category, onChange: (e) => setV({ ...v, category: e.target.value }), style: { width: 140 }, "aria-label": "Category" }),
      h(Select, { value: v.supply, onChange: (s) => setV({ ...v, supply: s }), options: SUP2, "aria-label": "Supply" }),
      h(Btn, { onClick: add, disabled: !v.name.trim() }, "+ Add"),
      h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept, systemId, level: "equipment" } }) }, "Package / kit\u2026")
    );
  }
  function SystemConnections({ sys }) {
    const f = useFile();
    const list = connectionsFor(f, sys.dept, sys.id);
    const [open, setOpen] = useState(false);
    const ep = (x) => x.external ? `External \xB7 ${x.external}` : `${getDept(x.dept)?.name ?? x.dept} \xB7 ${f.production.systems[x.systemId]?.name ?? "department"}${x.label ? ` \xB7 ${x.label}` : ""}`;
    return h(
      "div",
      null,
      h("div", { className: "glp-row", style: { marginTop: 8 } }, h("span", { className: "glp-cap" }, `Connections \xB7 ${list.length}`), h(Btn, { small: true, onClick: () => setOpen(!open) }, open ? "Close" : "+ Connect")),
      list.length > 0 && h("table", { className: "glp-table" }, h("tbody", null, list.map((c) => h(
        "tr",
        { key: c.id },
        h("td", null, ep(c.from)),
        h("td", null, "\u2192"),
        h("td", null, ep(c.to)),
        h("td", { className: "glp-faint" }, [c.type, c.length ? `${c.length} ft` : "", c.qty > 1 ? `\xD7${c.qty}` : ""].filter(Boolean).join(" \xB7 ")),
        h("td", null, isCrossDept(c) && h(Badge, { k: "shared" }, "cross-department")),
        h("td", null, h(Btn, { small: true, onClick: () => commit("Remove connection", (x) => removeConnection(x, c.id)) }, "\xD7"))
      )))),
      open && h(ConnectForm, { sys, done: () => setOpen(false) })
    );
  }
  function ConnectForm({ sys, done }) {
    const f = useFile();
    const targets = [...activeDepts(f).flatMap((d) => systemsOf(f, d).filter((s) => s.id !== sys.id).map((s) => [`${d}:${s.id}`, `${getDept(d).name} \xB7 ${s.name}`])), ["external:", "External endpoint\u2026"]];
    const [v, setV] = useState({ to: targets[0]?.[0] ?? "external:", ext: "", from: "", toLabel: "", type: "SDI", length: "", qty: 1 });
    const save = () => {
      const [d, s] = v.to.split(":");
      const to = d === "external" ? { external: v.ext || "External", label: v.toLabel } : { dept: d, systemId: s, label: v.toLabel };
      const r = commit("Add connection", (x) => addConnection(x, { from: { dept: sys.dept, systemId: sys.id, label: v.from }, to, type: v.type, length: Number(v.length) || null, qty: Number(v.qty) || 1 }));
      r.ok && done();
    };
    return h(
      "div",
      { className: "glp-form" },
      h(Field, { label: "From (port / label)" }, h("input", { value: v.from, onChange: (e) => setV({ ...v, from: e.target.value }) })),
      h(Field, { label: "To" }, h(Select, { value: v.to, onChange: (x) => setV({ ...v, to: x }), options: targets })),
      v.to === "external:" && h(Field, { label: "External endpoint" }, h("input", { value: v.ext, placeholder: "Venue router, broadcast truck\u2026", onChange: (e) => setV({ ...v, ext: e.target.value }) })),
      h(Field, { label: "To (port / label)" }, h("input", { value: v.toLabel, onChange: (e) => setV({ ...v, toLabel: e.target.value }) })),
      h(Field, { label: "Type" }, h("input", { value: v.type, onChange: (e) => setV({ ...v, type: e.target.value }) })),
      h(Field, { label: "Length (ft)" }, h("input", { type: "number", value: v.length, onChange: (e) => setV({ ...v, length: e.target.value }) })),
      h(Field, { label: "Quantity" }, h("input", { type: "number", value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }) })),
      h("div", { className: "glp-row" }, h(Btn, { primary: true, onClick: save }, "Save connection"))
    );
  }
  function TemplateApplyModal({ dept = null, systemId = null, level = null }) {
    const f = useFile();
    const list = allTemplates().filter((t2) => (level ? t2.level === level : t2.level !== "show") && (!t2.dept || !dept || t2.dept === dept));
    const [id, setId] = useState(list[0]?.id ?? "");
    const t = getTemplate(id);
    const pv = t ? preview(t) : null;
    const missing = (pv?.departments ?? []).filter((d) => !isActive(f, d));
    const apply = () => {
      const r = commit(`Apply template ${t.name}`, (x) => {
        const res = applyTemplate(x, t, { dept: dept ?? t.dept, systemId, makeScreen: (ff, name) => makeWall(ff, name), addDept: missing.length > 0 });
        if (res.systems.some((s) => s.links?.ledWallId)) try {
          A().recalc(x);
        } catch {
        }
        return res;
      });
      if (r.ok) {
        closeModal();
        toast(`${t.name}: ${r.result.systems.length} systems, ${r.result.equipment.length} items added as new records.`);
      }
    };
    return h(
      Modal,
      {
        title: "Apply a template",
        footer: F(h(Btn, { primary: true, disabled: !t, onClick: apply }, missing.length ? `Add ${missing.map((d) => getDept(d).name).join(", ")} and apply` : "Apply"), h(Btn, { onClick: closeModal }, "Cancel"))
      },
      h(Select, { value: id, onChange: setId, options: list.map((x) => [x.id, `${x.name} \xB7 ${x.level}${x.user ? " \xB7 saved" : ""}`]) }),
      pv && h(
        "div",
        null,
        h("p", { className: "glp-dim" }, t.description),
        missing.length > 0 && h("div", { className: "glp-note" }, `This template uses ${missing.map((d) => getDept(d).name).join(", ")}, which ${missing.length > 1 ? "are" : "is"} not in the scope. Applying it will add ${missing.length > 1 ? "them" : "it"}.`),
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Department", "System", "Item", "Qty"].map((x) => h("th", { key: x }, x)))),
          h("tbody", null, pv.lines.map((l, i) => h("tr", { key: i }, h("td", null, getDept(l.dept ?? dept)?.name ?? "\u2014"), h("td", null, l.system ?? "\u2014"), h("td", null, l.name, l.calculated ? " (calculated)" : ""), h("td", { className: "glp-num" }, l.qty))))
        ),
        h("p", { className: "glp-faint" }, "Every line becomes a new, independent record (supply to be determined, unconfirmed). Editing them never changes the template.")
      )
    );
  }

  // src/production/ui/views.js
  var SUPN = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));
  var fname = (f, s) => `${(f.show?.name || "show").replace(/[^\w-]+/g, "_")}_${s}`;
  var fixHref = (r) => r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null;
  var VIEWS = [
    ["overview", "Overview"],
    ["scope", "Production scope"],
    ["info", "Show information"],
    ...DEPARTMENTS.filter((d) => !d.container).map((d) => [d.id, d.parent ? `PPU \xB7 ${d.name}` : d.name]),
    ["shared", "Shared resources"],
    ["equipment", "Equipment"],
    ["connections", "Signal & connections"],
    ["power", "Power summary"],
    ["rentalworks", "RentalWorks"],
    ["readiness", "Readiness & release"],
    ["templates", "Templates"]
  ].map(([slug, name]) => ({ id: `glp-${slug}`, slug, name, board: "", summary: "" }));
  function View({ slug }) {
    if (getDept(slug)) return h(DeptWorkspace, { dept: slug });
    const P = { overview: Overview, scope: ScopeView, info: InfoView, shared: SharedView, equipment: EquipmentView, connections: ConnectionsView, power: PowerView, rentalworks: RentalWorksView, readiness: ReadinessView, templates: TemplatesView }[slug] ?? Overview;
    return h("div", { className: "glp glp-page" }, h(ModalHost), h(P));
  }
  function Dashboard() {
    const f = useFile();
    const R3 = useReadiness(f);
    if (!f.production) return null;
    const active = activeDepts(f);
    const sum = summary(f);
    const deps = dependencyList(f);
    const outDeps = deps.filter((d) => d.status === "outstanding");
    const rel = f.binder?.published;
    return h(
      "section",
      { className: "glp glp-dash", "aria-label": "Production" },
      h(ModalHost),
      h(
        "div",
        { className: "glp-head" },
        h("h2", null, "Production"),
        !R3.empty && h(Pill, { tone: R3.pct === 100 ? "ok" : "warn", title: `${R3.done} of ${R3.total} requirements` }, `${R3.pct}% ready`),
        h("span", { className: "glp-sp" }),
        h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add department"),
        h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply show template"),
        h(LinkBtn, { to: prodHref("scope") }, "Production scope")
      ),
      !active.length ? h(
        Empty,
        { title: "Start building your production." },
        h("p", { className: "glp-dim" }, "This show has no departments yet. Add only what the show needs: a single LED wall is as valid as a full touring production."),
        h(
          "div",
          { className: "glp-row", style: { justifyContent: "center" } },
          h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add Department"),
          h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply Show Template"),
          h(Btn, { onClick: () => {
            const r = commit("Add standalone equipment", (x) => addDepartment(x, "additional"));
            r.ok && (location.hash = deptHref("additional"));
          } }, "Add Standalone Equipment")
        )
      ) : F(
        h(
          "div",
          { className: "glp-strip" },
          h("span", null, h("b", null, active.length), " departments"),
          h("span", null, h("b", null, Object.values(f.production.systems).filter((s) => !s.archived && isActive(f, s.dept)).length), " systems"),
          h("span", null, h("b", null, sum.total), " items \xB7 ", h("b", null, sum.pull), " company pull"),
          h("span", null, h("b", null, `${sum.confirmed}/${sum.confirmed + sum.unconfirmed}`), " confirmed"),
          outDeps.length > 0 && h("span", { className: "glp-bad" }, `${outDeps.length} missing dependenc${outDeps.length > 1 ? "ies" : "y"}`),
          sum.unassigned > 0 && h(Link, { to: prodHref("equipment"), className: "glp-warn" }, `${sum.unassigned} unassigned item${sum.unassigned > 1 ? "s" : ""} to review`),
          sum.shared > 0 && h("span", null, h("b", null, sum.shared), " shared"),
          h("span", null, "Release: ", h("b", null, rel ? `binder ${rel.version} published` : "not released"))
        ),
        h("div", { className: "glp-grid" }, active.map((id) => h(DeptCard, { key: id, id, R: R3 })))
      )
    );
  }
  function DeptCard({ id, R: R3 }) {
    const f = useFile();
    const d = getDept(id);
    const st = deptStats(f, id);
    const r = R3.depts?.[id];
    const rev = needsReview(f, id);
    const open = rev ? (R3.review ?? []).filter((x) => x.dept === id) : (r?.reqs ?? []).filter((x) => !x.done);
    const addSys = () => {
      location.hash = deptHref(id);
    };
    return h(
      "div",
      { className: "glp-card", style: { "--glp-c": d.color } },
      h("div", { className: "glp-row" }, h("b", null, d.parent ? `PPU \xB7 ${d.name}` : d.name), h("span", { className: "glp-sp" }), rev ? h(Pill, { tone: "warn", title: "Created from the existing show. Its new checks count once reviewed." }, "review") : h(Pill, { tone: r?.pct === 100 ? "ok" : "warn" }, `${r?.pct ?? 0}%`)),
      h(Meter, { pct: rev ? 0 : r?.pct ?? 0 }),
      h("div", { className: "glp-stats" }, h(Stat, { n: st.systems, label: d.systemNoun + "s" }), h(Stat, { n: st.equipment, label: "items" }), h(Stat, { n: open.length, label: rev ? "to review" : "outstanding" })),
      open[0] && h("div", { className: "glp-faint" }, "Next: ", fixHref(open[0]) ? h(Link, { to: fixHref(open[0]), className: "glp-link" }, open[0].label) : open[0].label),
      h("div", { className: "glp-row" }, h(LinkBtn, { to: deptHref(id), small: true, primary: true }, "Open department"), h(Btn, { small: true, onClick: addSys }, `+ Add ${d.systemNoun}`))
    );
  }
  function ShowTemplateModal() {
    const f = useFile();
    const list = byLevel("show").filter((t2) => t2.id !== "show-blank");
    const [id, setId] = useState(list[0]?.id);
    const t = getTemplate(id);
    const pv = t ? preview(t) : null;
    const apply = () => {
      const r = commit(`Apply show template ${t.name}`, (x) => {
        const res = applyTemplate(x, t, { makeScreen: (ff, n) => makeWall(ff, n) });
        try {
          A().recalc(x);
        } catch {
        }
        return res;
      }, ["home", "led"]);
      if (r.ok) {
        closeModal();
        toast(`${t.name} applied: ${r.result.departments.length} departments added, ${r.result.systems.length} systems, ${r.result.equipment.length} items (new records).`);
      }
    };
    return h(
      Modal,
      { title: "Apply show template", footer: F(h(Btn, { primary: true, onClick: apply, disabled: !t }, "Apply to this show"), h(Btn, { onClick: closeModal }, "Cancel")) },
      h(Select, { value: id, onChange: setId, options: list.map((x) => [x.id, x.name + (x.user ? " (saved)" : "")]) }),
      pv && F(
        h("p", { className: "glp-dim" }, t.description),
        h("p", { className: "glp-faint" }, `Adds departments: ${pv.departments.map((d) => getDept(d).name + (isActive(f, d) ? " (already in scope)" : "")).join(", ")}. Existing systems and equipment are kept; the template adds ${pv.systems.length} systems and ${pv.lines.length} requirement lines.`),
        h("ul", { className: "glp-faint" }, pv.systems.map((s, i) => h("li", { key: i }, `${getDept(s.dept).name}: ${s.name}`)))
      )
    );
  }
  function Overview() {
    const f = useFile();
    const R3 = useReadiness(f);
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, f.show?.name || "Untitled show")), h("span", { className: "glp-dim" }, [f.show?.client, f.show?.venueName, f.show?.city, f.show?.showDate].filter(Boolean).join(" \xB7 "))),
      h(Dashboard),
      f.production?.migration && h(
        "div",
        { className: "glp-panel" },
        h("div", { className: "glp-cap" }, "Converted from an earlier GENLOCK show"),
        h("p", { className: "glp-dim" }, `On ${new Date(f.production.migration.at).toLocaleString()} this show was given a production scope from its existing data: ${f.production.migration.report.departments.map((d) => getDept(d)?.name).join(", ") || "no departments"}; ${f.production.migration.report.equipment} equipment records (one per device), ${f.production.migration.report.unassigned} to review. Nothing in the original show was changed.`)
      ),
      R3.review.length > 0 && h("div", { className: "glp-panel" }, R3.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))
    );
  }
  function ScopeView() {
    const f = useFile();
    const active = activeDepts(f);
    const archived = archivedDepts(f);
    if (location.hash.includes("add=1")) setTimeout(() => {
      history.replaceState(null, "", location.hash.replace(/[?&]add=1/, ""));
      openAddDepartment();
    }, 0);
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, "Production scope")), h("span", { className: "glp-sp" }), h(Btn, { primary: true, onClick: () => openAddDepartment() }, "+ Add department")),
      h("p", { className: "glp-dim" }, "Departments in scope get a workspace, navigation, dashboard card, readiness checks and report sections. Departments out of scope contribute nothing. Removing a populated department archives it so it can be restored."),
      h("div", { className: "glp-grid" }, topLevel().flatMap((d) => d.container ? childrenOf(d.id) : [d]).map((d) => {
        const on = active.includes(d.id);
        const arc = archived.includes(d.id);
        const st = deptStats(f, d.id);
        return h(
          "div",
          { key: d.id, className: "glp-card", "data-off": !on || void 0, style: { "--glp-c": d.color } },
          h("div", { className: "glp-row" }, h("b", null, d.parent ? `PPU \xB7 ${d.name}` : d.name), h("span", { className: "glp-sp" }), h(Pill, { tone: on ? "ok" : arc ? "warn" : void 0 }, on ? "In scope" : arc ? "Archived" : "Not in scope")),
          on && h("div", { className: "glp-faint" }, `${st.systems} systems \xB7 ${st.equipment} items`),
          h(
            "div",
            { className: "glp-row" },
            on ? F(h(LinkBtn, { to: deptHref(d.id), small: true, primary: true }, "Open"), h(Btn, { small: true, danger: true, onClick: () => openRemoval(d.id) }, "Remove\u2026")) : arc ? h(Btn, { small: true, primary: true, onClick: () => commit(`Restore ${d.name}`, (x) => restoreDepartment(x, d.id)) }, "Restore archived department") : h(Btn, { small: true, onClick: () => commit(`Add ${d.name}`, (x) => addDepartment(x, d.id)) }, `+ Add ${d.name}`)
          )
        );
      }))
    );
  }
  var INFO = [
    ["name", "Show name"],
    ["client", "Client"],
    ["venueName", "Venue"],
    ["city", "City"],
    ["location", "Location"],
    ["showDate", "Show date", "date"],
    ["showDates", "Show dates"],
    ["loadInDate", "Load-in date", "date"],
    ["loadOutDate", "Load-out date", "date"],
    ["projectLead", "Project lead"],
    ["jobNumber", "Job number"]
  ];
  function InfoView() {
    const f = useFile();
    const s = f.show ?? {};
    const set = (k, v) => commit(`Set ${k}`, (x) => {
      x.show[k] = v;
    }, ["home", "binder"]);
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show overview"), h("h2", null, "Show information"))),
      h("div", { className: "glp-panel" }, h(
        "div",
        { className: "glp-form" },
        INFO.map(([k, l, type]) => h(Field, { key: k, label: l }, h(Input, { type: type ?? "text", value: s[k] ?? "", onCommit: (v) => set(k, v) }))),
        h(Field, { label: "Notes", wide: true }, h("textarea", { defaultValue: s.notes ?? "", onBlur: (e) => e.target.value !== (s.notes ?? "") && set("notes", e.target.value) }))
      )),
      h("p", { className: "glp-faint" }, "Load-in, doors and show times stay on Home as before.")
    );
  }
  function EquipmentView() {
    const f = useFile();
    const [tab, setTab] = useState("all");
    const rows = consolidated(f);
    const sum = summary(f);
    const live = Object.values(f.production.equipment).filter((e) => counts(f, e));
    const unassigned = live.filter((e) => e.ownerDept === "unassigned");
    const owners = [["shared", "Shared resources"], ...activeDepts(f).map((d) => [d, getDept(d).name])];
    return F(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Equipment summary")),
        h("span", { className: "glp-sp" }),
        h(Btn, { onClick: () => download(fname(f, "equipment.csv"), equipmentCsv(f)) }, "Export all (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "consolidated.csv"), consolidatedCsv(f)) }, "Consolidated (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "company_pull.csv"), pullCsv(f)) }, "Company pull (CSV)"),
        h(Btn, { onClick: () => download(fname(f, "scope_report.txt"), reportText(f, {}), "text/plain") }, "Scope report")
      ),
      h(
        "div",
        { className: "glp-strip" },
        h("span", null, h("b", null, sum.total), " required"),
        h("span", null, h("b", null, sum.pull), " company pull"),
        h("span", null, h("b", null, sum.external), " external / subrental / TBD"),
        h("span", null, h("b", null, sum.lines), " lines"),
        h("span", null, h("b", null, sum.shared), " shared records (counted once)"),
        sum.overridden > 0 && h("span", null, h("b", null, sum.overridden), " overridden calculations")
      ),
      h("div", { className: "glp-tabs" }, [["all", "Consolidated"], ["pull", "Company pull"], ["dept", "By department"], ["review", `Unassigned \xB7 ${unassigned.length}`]].map(([k, l]) => h("button", { key: k, type: "button", className: "glp-tab", "aria-selected": tab === k, onClick: () => setTab(k) }, l))),
      tab === "review" ? h(
        "div",
        { className: "glp-panel" },
        h("p", { className: "glp-dim" }, "Records whose owner could not be worked out safely (usually from an older show or a device added in the design tools). Nothing is discarded: give each an owner, or move it to Shared resources."),
        unassigned.length ? h("table", { className: "glp-table" }, h("tbody", null, unassigned.map((e) => h(
          "tr",
          { key: e.id },
          h("td", null, e.name, h("div", { className: "glp-faint" }, [e.category, e.model].filter(Boolean).join(" \xB7 "))),
          h("td", null, h(Select, { value: "", onChange: (v) => v && commit(`Assign ${e.name}`, (x) => updateEquipment(x, e.id, { ownerDept: v, ownerSystem: null, shared: v === "shared" })), options: [["", "Assign to\u2026"], ...owners] }))
        )))) : h("p", { className: "glp-faint" }, "Nothing to review.")
      ) : tab === "dept" ? h("div", null, [...activeDepts(f), "shared"].map((d) => {
        const items = d === "shared" ? live.filter((e) => e.ownerDept === "shared") : equipmentForDept(f, d);
        return h("div", { key: d, className: "glp-panel", style: { marginBottom: 10 } }, h("h3", null, d === "shared" ? "Shared resources" : getDept(d).name, ` \xB7 ${items.length}`), h(GearTable, { rows: items, dept: d === "shared" ? null : d, showOwner: true }));
      })) : h(
        "div",
        { className: "glp-panel" },
        h(
          "table",
          { className: "glp-table" },
          h("thead", null, h("tr", null, ["Item", "Category", "Total", "Company pull", "External", "Departments", "iCodes"].map((x) => h("th", { key: x, className: ["Total", "Company pull", "External"].includes(x) ? "glp-num" : void 0 }, x)))),
          h("tbody", null, (tab === "pull" ? rows.filter((r) => r.pull > 0) : rows).map((r) => h(
            "tr",
            { key: r.key },
            h("td", null, r.name, h("div", { className: "glp-faint" }, [r.manufacturer, r.model].filter(Boolean).join(" "))),
            h("td", { className: "glp-faint" }, r.category),
            h("td", { className: "glp-num" }, r.total),
            h("td", { className: "glp-num" }, r.pull),
            h("td", { className: "glp-num" }, r.total - r.pull),
            h("td", { className: "glp-faint" }, r.depts.map((d) => d === "shared" ? "Shared" : d === "unassigned" ? "Unassigned" : getDept(d)?.name).join(", ")),
            h("td", { className: "glp-faint" }, r.icodes.join(" "))
          )))
        ),
        !rows.length && h("p", { className: "glp-faint" }, "No equipment yet.")
      )
    );
  }
  function SharedView() {
    const f = useFile();
    const items = Object.values(f.production.equipment).filter((e) => counts(f, e) && (e.ownerDept === "shared" || (e.associated ?? []).length));
    const racks = Object.values(f.racks ?? {});
    const [v, setV] = useState("");
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Shared resources"))),
      h("p", { className: "glp-dim" }, "Gear used by more than one department, or by the show as a whole (power, network). One record each, counted once, shown in every workspace that uses it."),
      h(
        "div",
        { className: "glp-panel" },
        h(GearTable, { rows: items, showOwner: true }),
        h("div", { className: "glp-row" }, h("input", { placeholder: "Add a shared item\u2026", value: v, onChange: (e) => setV(e.target.value), onKeyDown: (e) => e.key === "Enter" && v.trim() && (commit(`Add ${v}`, (x) => addEquipment(x, { name: v, ownerDept: "shared", shared: true })), setV("")) }), h(Btn, { disabled: !v.trim(), onClick: () => {
          commit(`Add ${v}`, (x) => addEquipment(x, { name: v, ownerDept: "shared", shared: true }));
          setV("");
        } }, "+ Add"))
      ),
      h("div", { className: "glp-panel" }, h("h3", null, "Racks"), racks.length ? h("table", { className: "glp-table" }, h("tbody", null, racks.map((r) => {
        const a = f.production.rackAssignments?.[r.id];
        return h("tr", { key: r.id }, h("td", null, r.name), h("td", { className: "glp-faint" }, `${r.ru ?? ""} RU`), h("td", null, h(Select, { value: a?.dept ?? "shared", onChange: (d) => commit(`Assign ${r.name}`, (x) => assignRack(x, r.id, d)), options: [["shared", "Shared / show"], ...activeDepts(f).map((d) => [d, getDept(d).name])] })));
      }))) : h("p", { className: "glp-faint" }, "No racks in this show."), h(Link, { to: href("racks", "builder"), className: "glp-link" }, "Open rack builder \u2192"))
    );
  }
  function ConnectionsView() {
    const f = useFile();
    const list = Object.values(f.production.connections);
    const legacy = Object.values(f.cables ?? {});
    const by = {};
    for (const c of legacy) {
      const d = legacyCableDept(f, c);
      by[d] = (by[d] ?? 0) + 1;
    }
    const ep = (x) => x.external ? `External \xB7 ${x.external}` : `${getDept(x.dept)?.name ?? x.dept} \xB7 ${f.production.systems[x.systemId]?.name ?? ""} ${x.label ?? ""}`;
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Signal flow & connections")), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("signal", "cables") }, "Cable schedule"), h(LinkBtn, { to: href("signal", "plan") }, "Signal plan"), h(LinkBtn, { to: href("racks", "patch-panels") }, "Patch panels")),
      h(
        "div",
        { className: "glp-panel" },
        h("h3", null, `System connections \xB7 ${list.length}`),
        h("p", { className: "glp-faint" }, "One record per connection; a cross-department connection appears in both workspaces."),
        list.length ? h("table", { className: "glp-table" }, h("tbody", null, list.map((c) => h("tr", { key: c.id }, h("td", null, ep(c.from)), h("td", null, "\u2192"), h("td", null, ep(c.to)), h("td", { className: "glp-faint" }, [c.type, c.length ? `${c.length} ft` : ""].filter(Boolean).join(" \xB7 ")), h("td", null, isCrossDept(c) && h(Badge, { k: "shared" }, "cross-department")))))) : h("p", { className: "glp-faint" }, "Add connections from a system in its department workspace.")
      ),
      h(
        "div",
        { className: "glp-panel" },
        h("h3", null, `Cable schedule \xB7 ${legacy.length} cables`),
        h("p", { className: "glp-faint" }, "Physical cable runs stay in GENLOCK\u2019s cable schedule (one record each). By department:"),
        h("div", { className: "glp-row" }, Object.entries(by).map(([d, n]) => h(Pill, { key: d }, `${d === "shared" ? "Shared" : d === "unassigned" ? "Unattributed" : getDept(d)?.name ?? d} \xB7 ${n}`)))
      )
    );
  }
  function PowerView() {
    const f = useFile();
    let led = null;
    try {
      led = A().derive(f)?.derived?.led ?? null;
    } catch {
    }
    const rows = [];
    for (const d of [...activeDepts(f), "shared"]) {
      const items = d === "shared" ? Object.values(f.production.equipment).filter((e) => counts(f, e) && e.ownerDept === "shared") : equipmentForDept(f, d).filter((e) => e.ownerDept === d);
      let w = 0, unknown = 0;
      for (const e of items) {
        const pw = f.gearProfiles?.[e.profileId]?.w;
        if (typeof pw === "number" && e.calcKey !== "tiles" && e.calcKey !== "spares") w += pw * qtyOf(e);
        else if (e.role === "primary" && e.calcKey !== "tiles" && e.calcKey !== "spares") unknown++;
      }
      if (d === "screens" && led) w += led.reduce((a, x) => a + (x.kW ?? 0) * 1e3, 0);
      rows.push({ d, w, unknown });
    }
    const total = rows.reduce((a, r) => a + r.w, 0);
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Power summary")), h("span", { className: "glp-sp" }), isActive(f, "screens") && h(LinkBtn, { to: href("led", "power-plan") }, "LED power plan"), h(LinkBtn, { to: href("racks", "distro") }, "Distro")),
      h("div", { className: "glp-note" }, "Estimate only: gear-profile maximum watts \xD7 quantity, plus the LED power plan\u2019s maximum for screens. It is not a distribution plan; circuits and distro patching stay in the LED power plan and Distro tools."),
      h("div", { className: "glp-panel" }, h(
        "table",
        { className: "glp-table" },
        h("thead", null, h("tr", null, ["Department", "Max W (est.)", "kW", "Primary items without a wattage"].map((x) => h("th", { key: x }, x)))),
        h(
          "tbody",
          null,
          rows.map((r) => h("tr", { key: r.d }, h("td", null, r.d === "shared" ? "Shared resources" : getDept(r.d).name), h("td", { className: "glp-num" }, Math.round(r.w)), h("td", { className: "glp-num" }, (r.w / 1e3).toFixed(1)), h("td", { className: r.unknown ? "glp-warn" : "glp-faint" }, r.unknown))),
          h("tr", null, h("td", null, h("b", null, "Total")), h("td", { className: "glp-num" }, h("b", null, Math.round(total))), h("td", { className: "glp-num" }, h("b", null, (total / 1e3).toFixed(1))), h("td", null))
        )
      ))
    );
  }
  function RentalWorksView() {
    const f = useFile();
    const quotes = Object.values(f.quoteImports ?? {});
    const linked = Object.values(f.production.equipment).filter((e) => counts(f, e) && (e.rwRef?.icode || e.rwRef?.quote));
    const screenNames = new Map(systemsOf(f, "screens").map((s) => [s.name.toLowerCase(), s]));
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "RentalWorks")), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("planning", "packages") }, "Equipment planning (quotes)")),
      h("p", { className: "glp-dim" }, "Imported RentalWorks quotes and order lines stay exactly as imported. Confirmations, serials, shortages and returns keep coming from RentalWorks through the shared show connection (GENLOCK pill \u2192 Pull lines), unchanged by the production scope."),
      quotes.length ? quotes.map((q) => {
        var _a;
        const bySys = {};
        for (const r of q.rows ?? []) (bySys[_a = r.system || r.section || "\u2014"] ?? (bySys[_a] = [])).push(r);
        return h(
          "div",
          { key: q.id, className: "glp-panel" },
          h("h3", null, `Quote ${q.quoteNo} \xB7 ${q.meta?.title ?? ""}`),
          h("div", { className: "glp-faint" }, `${(q.rows ?? []).length} lines \xB7 ${q.status ?? ""}`),
          h(
            "table",
            { className: "glp-table" },
            h("thead", null, h("tr", null, ["System on quote", "Lines", "Production system"].map((x) => h("th", { key: x }, x)))),
            h("tbody", null, Object.entries(bySys).map(([s, rs]) => {
              const m = screenNames.get(s.toLowerCase());
              return h("tr", { key: s }, h("td", null, s), h("td", { className: "glp-num" }, rs.length), h("td", null, m ? h(Link, { to: deptHref("screens"), className: "glp-link" }, `Screens \xB7 ${m.name}`) : h("span", { className: "glp-faint" }, "show-level / not matched")));
            }))
          )
        );
      }) : h("p", { className: "glp-faint" }, "No RentalWorks quote imported for this show."),
      h("div", { className: "glp-panel" }, h("h3", null, `Equipment with RentalWorks references \xB7 ${linked.length}`), h(GearTable, { rows: linked, showOwner: true }))
    );
  }
  function ReadinessView() {
    const f = useFile();
    const R3 = useReadiness(f);
    const deps = dependencyList(f);
    return F(
      h("div", { className: "glp-head" }, h("div", null, h("span", { className: "glp-cap" }, "Show operations"), h("h2", null, "Readiness & release")), h(Pill, { tone: R3.pct === 100 ? "ok" : "warn" }, `${R3.pct}% \xB7 ${R3.done}/${R3.total}`), h("span", { className: "glp-sp" }), h(LinkBtn, { to: href("binder") }, "Show binder & release")),
      R3.empty && h("div", { className: "glp-note" }, "This show has no production scope yet, so it cannot be ready. Add a department or standalone equipment."),
      h("div", { className: "glp-panel" }, h("h3", null, "Show"), R3.global.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) }))),
      R3.steps.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Plan steps that apply to this scope"), R3.steps.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })), h("p", { className: "glp-faint" }, "Steps for departments that are not in scope are left out and do not lower the percentage. Release approval rules are unchanged.")),
      Object.values(R3.depts).map((d) => h("div", { key: d.id, className: "glp-panel", style: { "--glp-c": getDept(d.id).color } }, h("div", { className: "glp-row" }, h("h3", null, d.name), h(Pill, { tone: d.pct === 100 ? "ok" : "warn" }, `${d.pct}%`)), h(Meter, { pct: d.pct }), d.reqs.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))),
      deps.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Dependencies"), deps.map((d) => h(DependencyControl, { key: d.key, dep: d }))),
      R3.review.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Review"), R3.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))
    );
  }
  function TemplatesView() {
    const f = useFile();
    const all = allTemplates();
    const [, force] = useState(0);
    const lv = [["show", "Show templates"], ["department", "Department templates"], ["system", "System templates"], ["equipment", "Equipment & support kits"]];
    return F(
      h(
        "div",
        { className: "glp-head" },
        h("div", null, h("span", { className: "glp-cap" }, "Library"), h("h2", null, "Production templates")),
        h("span", { className: "glp-sp" }),
        h(Btn, { onClick: () => {
          const t = saveUserTemplate(showToTemplate(getFile()));
          toast(`Saved \u201C${t.name}\u201D.`);
          force((n) => n + 1);
        } }, "Save this show\u2019s scope as a template"),
        h(LinkBtn, { to: href("planning", "templates") }, "GENLOCK show & rack templates")
      ),
      h("p", { className: "glp-dim" }, "Built-in templates list generic requirement lines (supply to be determined, unconfirmed). Your saved templates keep exactly what you saved. Applying always creates new records."),
      lv.map(([level, title]) => h(
        "div",
        { key: level, className: "glp-panel" },
        h("h3", null, title),
        h("table", { className: "glp-table" }, h("tbody", null, all.filter((t) => t.level === level).map((t) => {
          const pv = preview(t);
          return h(
            "tr",
            { key: t.id },
            h("td", null, h("b", null, t.name), t.user ? " " : "", t.user && h(Badge, { k: "template" }, "saved"), h("div", { className: "glp-faint" }, t.description)),
            h("td", { className: "glp-faint" }, pv.departments.map((d) => getDept(d)?.name).join(", ")),
            h("td", { className: "glp-faint glp-num" }, `${pv.systems.length} sys \xB7 ${pv.lines.length} lines`),
            h(
              "td",
              { style: { whiteSpace: "nowrap" } },
              level === "show" ? h(Btn, { small: true, onClick: () => openModal({ component: ShowTemplateModal }) }, "Apply\u2026") : h(Btn, { small: true, onClick: () => openModal({ component: TemplateApplyModal, props: { dept: t.dept ?? null, level } }) }, "Apply\u2026"),
              t.user && h(Btn, { small: true, danger: true, onClick: () => {
                deleteUserTemplate(t.id);
                force((n) => n + 1);
              } }, "Delete")
            )
          );
        })))
      ))
    );
  }
  function menuGroups(file, ctx, dflt) {
    if (!file?.production) return dflt;
    const hash = location.hash.replace(/^#/, "");
    const cur = (p) => hash === p || hash.startsWith(p + "/") || hash.startsWith(p + "?");
    const P = (slug) => A().Ku("production", slug);
    const it = (key2, label, to, color) => ({ key: key2, label, href: to, current: cur(to), color });
    const base = (k) => ctx.items.find((x) => x.key === k);
    const showFile = dflt[dflt.length - 1];
    const prodItems = activeDepts(file).map((d) => {
      const D2 = getDept(d);
      return it(`glp-${d}`, D2.parent ? `PPU \xB7 ${D2.name}` : D2.name, P(d), D2.color);
    });
    return [
      ["", [base("home"), base("planning")].filter(Boolean)],
      ["Show overview", [it("glp-info", "Show information", P("info")), it("glp-scope", "Production scope", P("scope"))]],
      ["Production", [...prodItems, { key: "glp-add", label: "+ Add department", href: P("scope") + "?add=1", color: "#7FD6CF" }]],
      ["Show operations", [
        it("glp-eq", "Equipment summary", P("equipment")),
        { ...base("signal") ?? it("signal", "Cables", A().Ku("signal", "cables")), label: "Signal flow & patch" },
        ...Object.keys(file.racks ?? {}).length || ["engineering", "servers", "switching", "screens"].some((d) => isActive(file, d)) ? [{ ...base("racks") ?? it("racks", "Racks", A().Ku("racks")), label: "Racks" }] : [],
        it("glp-power", "Power summary", P("power")),
        ...base("venue") ? [base("venue")] : [],
        { ...base("truck") ?? it("truck", "Truck pack", A().Ku("truck")), label: "Cases & truck pack" },
        it("glp-rw", "RentalWorks", P("rentalworks")),
        it("glp-ready", "Readiness & release", P("readiness")),
        ...base("binder") ? [base("binder")] : []
      ]],
      showFile
    ];
  }
  function navSplit(file, tool, items, dflt) {
    if (tool !== "production" || !file?.production) return dflt;
    const active = new Set(activeDepts(file));
    const keep = items.filter((x) => !getDept(x.key) || active.has(x.key));
    const by = new Map(keep.map((x) => [x.key, x]));
    const pick = (ks) => ks.map((k) => by.get(k)).filter(Boolean);
    const depts = DEPARTMENTS.filter((d) => active.has(d.id)).map((d) => d.id);
    const rowDepts = depts.length <= 2 ? depts : depts.slice(0, 2);
    return {
      row: pick(["overview", ...rowDepts, "equipment"]),
      more: [
        ["Departments", pick(depts.slice(rowDepts.length))],
        ["Show operations", pick(["shared", "connections", "power", "rentalworks", "readiness"])],
        ["Show overview & library", pick(["scope", "info", "templates"])]
      ].filter((g) => g[1].length)
    };
  }

  // src/production/ui/index.js
  GLProd.ui = { views: VIEWS, View, Dashboard, NewShowScope };
  Object.assign(hooks, {
    routeGate,
    menuGroups,
    navSplit,
    createLabel: (l, dflt) => createLabel(l, dflt),
    afterNewShow: (a, l) => afterNewShow(a, l)
  });
  globalThis.GLProd = GLProd;
  if (typeof document !== "undefined") {
    if (document.head) injectCss();
    else document.addEventListener("DOMContentLoaded", injectCss);
  }
  var index_default = GLProd;
})();
