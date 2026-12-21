  // ---------- Utility & Support workspace: nine tabs over the same records ----------
  var UT_ZONES = [["", "Not set"], ...Object.keys(UT_AREA).map((z) => [z, `${ZONE_NAMES[z] ?? zoneName(z)} (${UT_AREA_NAME[UT_AREA[z]]})`])];
  var utQ = () => { try { return new URLSearchParams(location.hash.split("?")[1] ?? ""); } catch { return new URLSearchParams(); } };
  function utSetQ(patch) { try { const sp = utQ(); for (const [k, v] of Object.entries(patch)) v == null || v === "" ? sp.delete(k) : sp.set(k, v); location.replace("#" + location.hash.slice(1).split("?")[0] + "?" + sp.toString()); } catch {} }
  var utToolHref = (t) => t[1] === "production" ? prodHref(t[2]) : "#" + (t[2] ? A().Ku(t[1], t[2]) : A().Ku(t[1]));
  function utRun(label, fn) { const r = commit(`Utility & Support: ${label}`, fn, ["home"]); if (!r.ok) toast?.(r.error ?? "That change could not be made"); return r; }
  function utUseV(f) { return useMemo(() => { try { return runValidation(f); } catch { return { results: [] }; } }, [f]); }
  var UtPill = ({ state }) => h(Pill, { tone: UT_STATE[state]?.[1] }, UT_STATE[state]?.[0] ?? state);
  var UT_REQ_STATE = { open: ["Open", "bad"], connected: ["Connected", "ok"], assigned: ["Assigned", "ok"], external: ["Provided by others", "info"], na: ["Not applicable", void 0] };
  var UtCatDot = ({ cat }) => h("span", { className: "glut-dot", style: { "--c": UT_CAT[cat]?.color ?? "#888" }, "aria-hidden": "true" });
  function utSuggestCat(f, s) {
    const n = {};
    for (const e of utItems(f, s.id)) for (const c of UT_CATS) if (c.kw.test(`${e.name} ${e.category ?? ""} ${e.model ?? ""}`)) n[c.id] = (n[c.id] ?? 0) + (qtyOf(e) || 1);
    if (UT_CAT[s.type]) n[s.type] = (n[s.type] ?? 0) + 100;
    const best = Object.entries(n).sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : null;
  }

  function UtOverview({ go }) {
    const f = useFile();
    const V = utUseV(f);
    const reqs = utDiscover(f), groups = utGroups(f);
    const open = reqs.filter((r) => r.status === "open");
    const shared = Object.values(f.production.equipment ?? {}).filter((e) => e.ownerDept === UT_DEPT && !e.removed && (e.associated ?? []).length);
    const res = (V.results ?? []).filter((r) => r.cat === "utility" && svOpen(r));
    const sug = utOwnershipSuggestions(f), dup = utDuplicates(f), loose = utLooseItems(f).filter((e) => e.kind !== "rack" && e.kind !== "case");
    const nocat = groups.filter((s) => !utCatOf(s));
    return F2(
      h("div", { className: "glp-sys-tiles" },
        h("button", { type: "button", className: "glp-panel glp-sys-tile", onClick: () => go("infra") }, h("span", { className: "glp-cap" }, "Infrastructure groups"), h("b", null, groups.length), h("small", { className: "glp-faint" }, `${groups.filter((s) => utGroupState(f, s.id, V).confirmed).length} design confirmed`)),
        h("button", { type: "button", className: "glp-panel glp-sys-tile", onClick: () => go("deps") }, h("span", { className: "glp-cap" }, "Needs from other systems"), h("b", null, reqs.length), h("small", { className: open.length ? "gle-warn" : "glp-faint" }, `${open.length} open`)),
        h("button", { type: "button", className: "glp-panel glp-sys-tile", onClick: () => go("equipment") }, h("span", { className: "glp-cap" }, "Shared records"), h("b", null, shared.length), h("small", { className: "glp-faint" }, "one record each, referenced by the systems they serve")),
        h("button", { type: "button", className: "glp-panel glp-sys-tile", onClick: () => go("review") }, h("span", { className: "glp-cap" }, "Engineering findings"), h("b", null, res.length), h("small", { className: res.some((r) => r.blocks) ? "gle-warn" : "glp-faint" }, `${res.filter((r) => r.blocks).length} blocking`))),
      (nocat.length > 0 || loose.length > 0 || dup.length > 0 || sug.length > 0) && h("div", { className: "glp-note", "data-ut-attn": "" },
        h("b", null, "Before you start: "),
        [nocat.length && `${nocat.length} group${nocat.length === 1 ? " has" : "s have"} no infrastructure category`, loose.length && `${loose.length} item${loose.length === 1 ? " is" : "s are"} not in a group`, dup.length && `${dup.length} possible duplicate${dup.length === 1 ? "" : "s"} counted twice`, sug.length && `${sug.length} infrastructure record${sug.length === 1 ? "" : "s"} owned elsewhere`].filter(Boolean).join(" \u00B7 "), " ",
        h(Btn, { small: true, onClick: () => go(nocat.length ? "infra" : "equipment") }, "Review")),
      h("div", { className: "glut-cats" }, UT_CATS.map((c) => {
        const gs = groups.filter((s) => utCatOf(s) === c.id);
        const o = open.filter((r) => r.cat === c.id).length, n = reqs.filter((r) => r.cat === c.id).length;
        return h("section", { key: c.id, className: "glp-card glut-cat", style: { "--glp-c": c.color }, "data-cat": c.id },
          h("div", { className: "glp-row" }, h("h3", null, c.name), h("span", { className: "glp-sp" }), n > 0 && h(Pill, { tone: o ? "bad" : "ok" }, o ? `${o} of ${n} open` : `${n} resolved`)),
          h("p", { className: "glp-faint" }, c.blurb),
          gs.length ? h("ul", { className: "glut-gl" }, gs.map((s) => { const st = utGroupState(f, s.id, V); return h("li", { key: s.id }, h(Link, { to: utHref("guide", s.id) }, s.name), " ", h(UtPill, { state: st.state }), h("small", { className: "glp-faint" }, ` ${st.done}/10`)); })) : h("p", { className: "glp-dim" }, "No group yet."),
          h("div", { className: "glp-row", style: { flexWrap: "wrap" } },
            h(Btn, { small: true, primary: !gs.length && o > 0, onClick: () => { const r = utRun(`add ${c.name} group`, (x2) => utAddGroup(x2, { cat: c.id })); r.ok && r.result && (location.hash = utHref("guide", r.result.id).slice(1)); } }, gs.length ? "Add group" : "Set up"),
            h(ActionsMenu, { label: "Tools", items: c.tools.map((t) => ({ label: t[0], onClick: () => { location.hash = utToolHref(t).slice(1); } })) })));
      })));
  }

  // ---------- Guided setup: ten steps, resumable, opens on the first unresolved step ----------
  function UtGuide() {
    const f = useFile();
    const V = utUseV(f);
    const groups = utGroups(f);
    const q = utQ();
    const [gid, setGid] = useState(groups.some((s) => s.id === q.get("g")) ? q.get("g") : groups[0]?.id ?? null);
    const g = groups.find((s) => s.id === gid) ?? null;
    const st = g ? utGroupState(f, g.id, V) : null;
    const s0 = q.get("step");
    const [step, setStep] = useState(UT_STEPS.some((x2) => x2[0] === s0) ? s0 : st?.next?.key ?? "type");
    const pickG = (id) => { setGid(id || null); const S = id ? utGroupState(getFile(), id) : null; const k = S?.next?.key ?? "type"; setStep(k); utSetQ({ g: id, step: k }); };
    const pickS = (k) => { setStep(k); utSetQ({ step: k }); };
    const i = UT_STEPS.findIndex((x2) => x2[0] === step);
    const head = h("div", { className: "glp-row glut-gh" },
      h("label", null, "Infrastructure group ", h("select", { value: gid ?? "", "aria-label": "Infrastructure group", onChange: (e) => pickG(e.target.value) }, h("option", { value: "" }, "New group\u2026"), groups.map((s) => h("option", { key: s.id, value: s.id }, `${s.name} \u00B7 ${UT_CAT[utCatOf(s)]?.name ?? "no category"}`)))),
      st && h(UtPill, { state: st.state }), st && h("span", { className: "glp-dim" }, `${st.done} of 10 steps`),
      h("span", { className: "glp-sp" }),
      st?.next && st.next.key !== step && h(Btn, { small: true, onClick: () => pickS(st.next.key) }, `Next unresolved: ${UT_STEPS.findIndex((x2) => x2[0] === st.next.key) + 1}. ${st.next.label}`),
      g && h(Btn, { small: true, onClick: () => openModal({ component: SaveTemplateModal, props: { kind: "infra", src: g.id } }) }, "Save as template\u2026"));
    if (!g) return F2(head, h(UtNewGroup, { onMade: pickG }));
    return F2(head,
      h("div", { className: "glut-guide" },
        h("ol", { className: "glut-steps", "aria-label": "Steps" }, st.steps.map((x2, n) => h("li", { key: x2.key }, h("button", { type: "button", "aria-current": x2.key === step || void 0, "data-done": x2.done || void 0, onClick: () => pickS(x2.key) }, h("i", { "aria-hidden": "true" }, x2.done ? "\u2713" : n + 1), h("span", null, x2.label), !x2.done && x2.open.length > 0 && h("small", null, x2.open[0]))))),
        h("div", { className: "glp-panel glut-step", "data-step": step },
          h("div", { className: "glp-row" }, h("span", { className: "glp-cap" }, `Step ${i + 1} of 10`), h("h3", null, UT_STEPS[i][1]), h("span", { className: "glp-sp" }), st.steps[i].done ? h(Pill, { tone: "ok" }, "Done") : h(Pill, { tone: "warn" }, "Open")),
          st.steps[i].open.length > 0 && h("ul", { className: "glut-open" }, st.steps[i].open.map((t, n) => h("li", { key: n }, t))),
          h(UT_STEP_BODY[step], { f, g, st, V }),
          h("div", { className: "glp-row glut-nav" }, i > 0 && h(Btn, { onClick: () => pickS(UT_STEPS[i - 1][0]) }, "\u2190 Back"), h("span", { className: "glp-sp" }), i < 9 && h(Btn, { primary: st.steps[i].done, onClick: () => pickS(UT_STEPS[i + 1][0]) }, "Next \u2192")))));
  }
  function UtNewGroup({ onMade }) {
    const S = useTemplates();
    const [cat, setCat] = useState("");
    const [name, setName] = useState("");
    const T = S.list.filter((t) => t.kind === "infra");
    return h("div", { className: "glp-panel" }, h("span", { className: "glp-cap" }, "Step 1 of 10"), h("h3", null, "Infrastructure type or template"),
      h("p", { className: "glp-faint" }, "Start from one of the eight categories, or apply a template: it adds new groups and records with planned status; nothing in it is approved or verified."),
      h("div", { className: "glp-row", style: { flexWrap: "wrap" } },
        h(Select, { value: cat, "aria-label": "Category", onChange: setCat, options: [["", "Choose a category"], ...UT_CATS.map((c) => [c.id, c.name])] }),
        h("input", { value: name, onChange: (e) => setName(e.target.value), placeholder: cat ? UT_CAT[cat].name : "Group name", "aria-label": "Group name" }),
        h(Btn, { primary: true, disabled: !cat, onClick: () => { const r = utRun("add group", (x2) => utAddGroup(x2, { cat, name })); r.ok && r.result && onMade(r.result.id); } }, "Create group")),
      h("h4", null, `Templates \u00B7 ${T.length}`),
      h("table", { className: "glp-table" }, h("tbody", null, T.map((t) => h("tr", { key: t.id }, h("td", null, h("b", null, t.name), " ", h("small", { className: "glp-faint" }, `v${t.version ?? 1}${t.builtin ? " \u00B7 built in" : ""}`), h("div", { className: "glp-faint" }, t.description)), h("td", null, `${t.body?.groups?.length ?? 0} group${t.body?.groups?.length === 1 ? "" : "s"} \u00B7 ${t.counts?.items ?? 0} lines`), h("td", null, h(Btn, { small: true, onClick: () => openModal({ component: ApplyTemplateModal, props: { id: t.id } }) }, "Preview & apply")))))));
  }
  function UtStepType({ f, g, st }) {
    const sug = !st.cat ? utSuggestCat(f, g) : null;
    return F2(
      h("div", { className: "glp-row", style: { flexWrap: "wrap" } },
        h(Field, { label: "Category" }, h(Select, { value: st.cat ?? "", onChange: (v) => v && utRun("category", (x2) => utSetInfra(x2, g.id, { cat: v })), options: [["", "Choose"], ...UT_CATS.map((c) => [c.id, c.name])] })),
        h(Field, { label: "Group name" }, h(Input, { value: g.name, onCommit: (v) => v.trim() && utRun("rename group", (x2) => { prod(x2).systems[g.id].name = v.trim(); }) })),
        sug && h(Btn, { small: true, onClick: () => utRun("category", (x2) => utSetInfra(x2, g.id, { cat: sug })) }, `Use ${UT_CAT[sug].name} (from its ${utItems(f, g.id).length} items)`)),
      st.cat && h("p", { className: "glp-faint" }, UT_CAT[st.cat].blurb),
      st.inf.template && h("p", { className: "glp-dim" }, `Made from template ${st.inf.template.name} v${st.inf.template.v} on ${fmtWhen(st.inf.template.at)}.`));
  }
  function UtStepScope({ g, st }) {
    const inf = st.inf;
    return F2(
      h("div", { className: "glp-grid2" },
        h(Field, { label: "Supply responsibility" }, h(Select, { value: inf.scope?.supply ?? "", onChange: (v) => utRun("supply", (x2) => utSetInfra(x2, g.id, { scope: { supply: v } })), options: [["", "Not set"], ...SUPPLY_SOURCES.map((x2) => [x2.id, x2.name])] })),
        h(Field, { label: "Provider (vendor, venue, festival, client)" }, h(Input, { value: inf.scope?.provider ?? "", placeholder: inf.scope?.supply === "company" ? "Optional" : "Who supplies it", onCommit: (v) => utRun("provider", (x2) => utSetInfra(x2, g.id, { scope: { provider: v.trim() } })) })),
        h(Field, { label: "Trello card (optional)" }, h(Input, { value: inf.refs?.trello ?? "", placeholder: "https://trello.com/c/\u2026", onCommit: (v) => utRun("Trello reference", (x2) => utSetInfra(x2, g.id, { refs: { trello: v.trim() } })) })),
        h(Field, { label: "Notion document (optional)" }, h(Input, { value: inf.refs?.notion ?? "", placeholder: "https://www.notion.so/\u2026", onCommit: (v) => utRun("Notion reference", (x2) => utSetInfra(x2, g.id, { refs: { notion: v.trim() } })) }))),
      h("label", { className: "glp-row" }, h("input", { type: "checkbox", checked: !!inf.standalone, onChange: (e) => utRun("standalone", (x2) => utSetInfra(x2, g.id, { standalone: e.target.checked })) }), " Standalone: no production system depends on this group (tools, spares, consumables)"),
      h("p", { className: "glp-faint" }, "Items added to the group take this supply as their default. Each item can still have its own."));
  }
  function UtReqRow({ f, r, g = null, compact = false }) {
    const groups = utGroups(f).filter((s) => utCatOf(s) === r.cat);
    const [prov, setProv] = useState("");
    const rs = UT_REQ_STATE[r.status];
    const choices = r.status === "open" && !compact ? utIcodeChoices(r.cat, r.text, 4) : [];
    return h("tr", { "data-req": r.key, "data-state": r.status },
      h("td", null, h("b", null, r.text), h("div", { className: "glp-faint" }, r.detail), r.evidence !== "documented" && h(Pill, { tone: "info", title: "How well the need is documented" }, UT_EV_NAME[r.evidence] ?? r.evidence),
        choices.length > 0 && h("details", { className: "glut-ic" }, h("summary", null, `Inventory choices \u00B7 ${choices.length}`), h("ul", null, choices.map((it) => h("li", { key: it.i }, h("code", null, it.i), ` ${it.d}`, h("small", { className: "glp-faint" }, ` \u00B7 ${it.g}${it.k ? " \u00B7 kit" : ""}`)))))),
      !compact && h("td", null, utSysName(f, r.from)),
      h("td", null, h(Pill, { tone: rs[1] }, rs[0]), r.status === "connected" && h("div", { className: "glp-faint" }, `via ${r.met?.label}`), r.status === "assigned" && h("div", { className: "glp-faint" }, `${f.production.systems?.[r.groupId]?.name ?? ""}${r.decision?.auto ? " \u00B7 automatic (single documented match)" : ""}`), r.status === "external" && h("div", { className: "glp-faint" }, r.decision?.provider)),
      h("td", { className: "glut-act" }, r.status === "connected" ? h("span", { className: "glp-faint" }, "Cabled or fed in the show") : F2(
        r.status !== "open" && h(Btn, { small: true, onClick: () => utRun("reopen need", (x2) => utDecide(x2, r.key, null)) }, "Reopen"),
        r.status === "open" && (g ? h(Btn, { small: true, primary: true, onClick: () => utRun("assign need", (x2) => utAssign(x2, r.key, { groupId: g.id })) }, `Assign to ${g.name}`) : groups.length ? h(Select, { value: "", "aria-label": `Assign ${r.text}`, onChange: (v) => v && utRun("assign need", (x2) => utAssign(x2, r.key, { groupId: v })), options: [["", "Assign to\u2026"], ...groups.map((s) => [s.id, s.name])] }) : h(Btn, { small: true, onClick: () => { const x = utRun(`add ${UT_CAT[r.cat].name} group`, (x2) => { const s = utAddGroup(x2, { cat: r.cat }); utAssign(x2, r.key, { groupId: s.id }); return s; }); x.ok && x.result && (location.hash = utHref("guide", x.result.id).slice(1)); } }, `New ${UT_CAT[r.cat].name} group`)),
        r.status === "open" && h("span", { className: "glut-ext" }, h("input", { value: prov, onChange: (e) => setProv(e.target.value), placeholder: "Provided by\u2026", "aria-label": "Provided by" }), h(Btn, { small: true, disabled: !prov.trim(), onClick: () => utRun("need provided by others", (x2) => utDecide(x2, r.key, { state: "external", provider: prov.trim() })) }, "Others")),
        r.status === "open" && h(Btn, { small: true, onClick: () => utRun("need not applicable", (x2) => utDecide(x2, r.key, { state: "na", reason: "" })) }, "N/A"),
        r.fix?.href && h(Link, { to: r.fix.href, className: "glp-link" }, "Owner \u2192"))));
  }
  function UtStepDeps({ f, g, st }) {
    const reqs = utDiscover(f).filter((r) => r.cat === st.cat);
    const others = reqs.filter((r) => r.groupId && r.groupId !== g.id);
    const open = reqs.filter((r) => r.status === "open");
    const mine = reqs.filter((r) => r.groupId === g.id || r.status === "open");
    return F2(
      h("p", { className: "glp-faint" }, "Worked out from the show: units, camera chains, media servers and signal paths. Where a unit is already cabled or fed from this group, it shows as connected. GENLOCK assigns a need by itself only when exactly one group of the category has documented capacity for it."),
      open.length > 1 && h(Btn, { small: true, onClick: () => utRun("assign needs", (x2) => { for (const r of open) utAssign(x2, r.key, { groupId: g.id }); }) }, `Assign all ${open.length} open needs to ${g.name}`),
      mine.length ? h("table", { className: "glp-table" }, h("thead", null, h("tr", null, ["Need", "From", "Status", ""].map((x2) => h("th", { key: x2 }, x2)))), h("tbody", null, mine.map((r) => h(UtReqRow, { key: r.key, f, r, g })))) : h("p", { className: "glp-dim" }, st.cat ? `No production system needs ${UT_CAT[st.cat].name} from this group yet.` : "Choose the category first."),
      others.length > 0 && h("p", { className: "glp-faint" }, `${others.length} more ${UT_CAT[st.cat]?.name ?? ""} need${others.length === 1 ? " is" : "s are"} served by other groups.`));
  }
  function UtStepPlace({ g, st }) {
    const L = st.inf.location ?? {};
    return F2(
      h("div", { className: "glp-grid2" },
        h(Field, { label: st.cat === "transmission" ? "From (one end)" : "Deployed at" }, h(Select, { value: L.from ?? "", onChange: (v) => utRun("location", (x2) => utSetInfra(x2, g.id, { location: { from: v || null } })), options: UT_ZONES })),
        st.cat === "transmission" && h(Field, { label: "To (other end)" }, h(Select, { value: L.to ?? "", onChange: (v) => utRun("location", (x2) => utSetInfra(x2, g.id, { location: { to: v || null } })), options: UT_ZONES })),
        h(Field, { label: "Interface boundary", wide: true }, h("textarea", { defaultValue: st.inf.boundary ?? "", key: st.inf.boundary ?? "", rows: 3, placeholder: "Who hands over what, where. e.g. Venue supplies 400 A 3-phase on camlock at USL; we provide everything downstream.", onBlur: (e) => e.target.value !== (st.inf.boundary ?? "") && utRun("boundary", (x2) => utSetInfra(x2, g.id, { boundary: e.target.value })) }))),
      h("p", { className: "glp-faint" }, st.cat === "transmission" ? "A need that crosses between two areas is assigned automatically to the one backbone whose two ends match." : "Location is where the group is deployed; units keep their own rack and zone in the rack builder."));
  }
  function UtStepEquip({ f, g, st }) {
    const [lib, setLib] = useState("");
    const [qtxt, setQtxt] = useState("");
    const [free, setFree] = useState("");
    const libs = utLibChoices(st.cat);
    const ics = qtxt.trim().length > 1 ? utIcodeChoices(st.cat, qtxt, 10) : [];
    const C = utCatalog();
    return F2(
      h(UtCapTable, { cap: st.cap }),
      st.cat === "transmission" && h(UtTxCapacity, { g, st }),
      h(UtItemTable, { f, items: st.items, devs: st.devs }),
      h("div", { className: "glut-add" },
        h("div", { className: "glp-row", style: { flexWrap: "wrap" } },
          libs.length > 0 && F2(h(Select, { value: lib, "aria-label": "Library equipment", onChange: setLib, options: [["", "From the equipment library\u2026"], ...libs.map((x2) => [x2.id, `${x2.name}${x2.ports ? ` \u00B7 ${x2.ports} network ports` : ""} \u00B7 ${UT_EV_NAME[x2.evidence]}`])] }),
            h(Btn, { small: true, disabled: !lib, onClick: () => { const x2 = libs.find((y) => y.id === lib); utRun(`add ${x2.name}`, (y) => utAddRecord(y, g.id, { name: x2.name, profileId: x2.id })); setLib(""); } }, "Add"))),
        h("div", { className: "glp-row", style: { flexWrap: "wrap" } },
          h("input", { value: qtxt, onChange: (e) => setQtxt(e.target.value), placeholder: "Search the inventory (I-Code or words)", "aria-label": "Search the inventory", style: { minWidth: 260 } }),
          h("small", { className: "glp-faint" }, C ? `${C.items?.length ?? 0} items \u00B7 ${C.src === "snapshot" ? `snapshot ${C.at ?? ""}` : C.src ?? "inventory"}` : "Inventory catalog not loaded")),
        ics.length > 0 && h("ul", { className: "glut-ics" }, ics.map((it) => h("li", { key: it.i }, h("code", null, it.i), ` ${it.d} `, h("small", { className: "glp-faint" }, it.g), " ", h(Btn, { small: true, onClick: () => utRun(`add ${it.d}`, (y) => { const e = utAddRecord(y, g.id, { name: it.d }); e.rwRef = { icode: it.i }; }) }, "Add")))),
        h("div", { className: "glp-row" }, h("input", { value: free, onChange: (e) => setFree(e.target.value), placeholder: "Or a line with no model yet, e.g. Cable ramp (model to choose)", "aria-label": "Free line", style: { minWidth: 320 } }), h(Btn, { small: true, disabled: !free.trim(), onClick: () => { utRun(`add ${free.trim()}`, (y) => utAddRecord(y, g.id, { name: free.trim() })); setFree(""); } }, "Add line"))),
      h(UtAdoptPanel, { f, g, cat: st.cat }));
  }
  function UtCapTable({ cap }) {
    if (!cap.rows.length) return h("p", { className: "glp-faint" }, "This category has no capacity GENLOCK can count; the equipment list is the plan.");
    const tone = { ok: "ok", short: "bad", missing: "bad", unknown: "info" };
    return h("table", { className: "glp-table glut-cap" }, h("thead", null, h("tr", null, ["Capacity", "Have", "Needed", "Evidence", ""].map((x2) => h("th", { key: x2 }, x2)))), h("tbody", null, cap.rows.map((r) => h("tr", { key: r.k, "data-state": r.state }, h("td", null, r.label, r.note && h("div", { className: "glp-faint" }, r.note)), h("td", null, r.have), h("td", null, r.need), h("td", null, UT_EV_NAME[r.ev] ?? (r.ev === "none" ? "Nothing provides it" : r.ev)), h("td", null, h(Pill, { tone: tone[r.state] }, r.state === "ok" ? "Enough" : r.state === "short" ? "Short" : r.state === "missing" ? "Missing" : "Not documented"))))));
  }
  function UtTxCapacity({ g, st }) {
    const c = st.inf.capacity ?? {};
    return h("div", { className: "glp-row", style: { flexWrap: "wrap" } }, h("small", { className: "glp-faint" }, "Documented trunk capacity (only with its source):"),
      h(Input, { value: c.circuits ?? "", type: "number", min: 0, "aria-label": "Circuits", placeholder: "Circuits", style: { width: 90 }, onCommit: (v) => utRun("trunk capacity", (x2) => utSetInfra(x2, g.id, { capacity: { circuits: v === "" ? null : Math.max(0, Number(v) || 0) } })) }),
      h(Input, { value: c.source ?? "", "aria-label": "Source", placeholder: "Source: datasheet, test record, inventory", style: { minWidth: 260 }, onCommit: (v) => utRun("trunk capacity source", (x2) => utSetInfra(x2, g.id, { capacity: { source: v.trim() } })) }));
  }
  function UtItemTable({ f, items, devs = [], transport = false }) {
    const cases = f.truck?.cases ?? [];
    if (!items.length && !devs.length) return h("p", { className: "glp-dim" }, "No equipment in this group yet.");
    const C = utCatalog(), known = new Set((C?.items ?? []).map((x2) => x2.i));
    return h("table", { className: "glp-table glut-items" },
      h("thead", null, h("tr", null, (transport ? ["Item", "Qty", "Supply", "Case", "Transport note"] : ["Item", "Qty", "I-Code", "Supply", "Used by"]).map((x2) => h("th", { key: x2 }, x2)))),
      h("tbody", null, items.map((e) => h("tr", { key: e.id, "data-eq": e.id },
        h("td", null, h("b", null, e.name), e.origin === "calculated" && h(Pill, { tone: "info" }, "calculated"), e.legacy?.deviceId && h(Pill, null, "unit"), e.origin === "template" && h(Pill, null, "from template")),
        h("td", null, e.legacy?.deviceId ? 1 : h(Input, { value: qtyOf(e), type: "number", min: 0, style: { width: 64 }, "aria-label": `Quantity of ${e.name}`, onCommit: (v) => utRun("quantity", (x2) => updateEquipment(x2, e.id, { qty: v })) })),
        !transport && h("td", null, h(Input, { value: e.rwRef?.icode ?? "", style: { width: 90 }, "aria-label": `I-Code of ${e.name}`, placeholder: "I-Code", onCommit: (v) => utRun("I-Code", (x2) => updateEquipment(x2, e.id, { rwRef: v.trim() ? { ...e.rwRef ?? {}, icode: v.trim() } : null })) }), e.rwRef?.icode && known.size > 0 && !known.has(e.rwRef.icode) && h(Pill, { tone: "warn" }, "not in catalog")),
        h("td", null, h(Select, { value: e.supply ?? "", "aria-label": `Supply of ${e.name}`, onChange: (v) => utRun("supply", (x2) => updateEquipment(x2, e.id, { supply: v })), options: [["", "Not set"], ...SUPPLY_SOURCES.map((x2) => [x2.id, x2.name])] })),
        transport ? F2(
          h("td", null, e.legacy?.deviceId ? h("span", { className: "glp-faint" }, "Travels with its rack") : h(Select, { value: e.caseId ?? "", "aria-label": `Case for ${e.name}`, onChange: (v) => utRun("case", (x2) => updateEquipment(x2, e.id, { caseId: v || null })), options: [["", "No case"], ...cases.map((c) => [c.id, c.name])] })),
          h("td", null, h(Input, { value: e.transport?.notes ?? "", placeholder: "e.g. In the FOH work box", "aria-label": `Transport note for ${e.name}`, onCommit: (v) => utRun("transport note", (x2) => setTransport(x2, e.id, { notes: v })) }))) :
          h("td", null, (e.associated ?? []).length ? utUsedBy(f, e).map(([t, n]) => h("div", { key: t, className: "glp-faint" }, n > 1 ? `${t} \u00D7${n}` : t)) : h("span", { className: "glp-faint" }, "\u2014"))))));
  }
  function utUsedBy(f, e) { const m = new Map(); for (const a of e.associated ?? []) { const t = `${utSysName(f, a)}${a.svc ? ` \u00B7 ${UT_SVC[a.svc] ?? a.svc}` : ""}`; m.set(t, (m.get(t) ?? 0) + 1); } return [...m]; }
  function UtAdoptPanel({ f, g, cat }) {
    const sug = utOwnershipSuggestions(f).filter((x2) => x2.cat === cat);
    const loose = utLooseItems(f).filter((e) => e.kind !== "rack" && e.kind !== "case" && (UT_CAT[cat]?.kw.test(`${e.name} ${e.category ?? ""}`) ?? false));
    if (!sug.length && !loose.length) return null;
    return h("details", { className: "glut-adopt" }, h("summary", null, `Existing records that may belong here \u00B7 ${sug.length + loose.length}`),
      h("p", { className: "glp-faint" }, "Moving a record keeps it one record: the department that owned it stays listed on it."),
      h("table", { className: "glp-table" }, h("tbody", null, [...loose.map((e) => ({ e, why: "Utility item not in a group" })), ...sug].map(({ e, why }) => h("tr", { key: e.id }, h("td", null, e.name), h("td", { className: "glp-faint" }, `${getDept(e.ownerDept)?.name ?? (e.ownerDept === OWNER_SHARED ? "Shared" : e.ownerDept)} \u00B7 ${why}`), h("td", null, h(Btn, { small: true, onClick: () => utRun(`move ${e.name} to ${g.name}`, (x2) => utAdopt(x2, e.id, g.id)) }, `Move to ${g.name}`)))))));
  }
  function UtStepConn({ f, g, st }) {
    const need = st.reqs.filter((r) => (r.svc === "network" || r.svc === "power") && r.status === "assigned");
    const devs = new Set(st.devs.map((d) => d.id));
    const fib = utFiberEnds(f).filter((x2) => [x2.cable.source_port_id, x2.cable.destination_port_id].some((p) => devs.has(f.ports?.[p]?.deviceId)) || st.cat === "transmission");
    return F2(
      h(Field, { label: "Redundancy" }, h(Select, { value: st.inf.redundancy ?? "", onChange: (v) => utRun("redundancy", (x2) => utSetInfra(x2, g.id, { redundancy: v })), options: UT_REDUNDANCY })),
      st.inf.redundancy === "dual" && h("p", { className: "glp-faint" }, "Dual path: every network and power need assigned here must reach two switches or two independent feeds. GENLOCK checks it from the cables and Rack power feeds."),
      need.length > 0 && h("div", null, h("h4", null, `Assigned, not cabled yet \u00B7 ${need.length}`), h("ul", null, need.map((r) => h("li", { key: r.key }, r.text, " ", h(Link, { className: "glp-link", to: r.svc === "power" ? "#" + A().Ku("racks", "engineering") : "#" + A().Ku("signal", "cables") }, r.svc === "power" ? "Rack power \u2192" : "Cable schedule \u2192"))))),
      fib.length > 0 && h("div", null, h("h4", null, `Fiber ends \u00B7 ${fib.length}`), h("ul", null, fib.map((x2) => h("li", { key: x2.cable.id, "data-state": x2.state }, h(Pill, { tone: x2.state === "ok" ? "ok" : x2.state === "bad" ? "bad" : "info" }, x2.state === "ok" ? "Match" : x2.state === "bad" ? "Mismatch" : "Unknown"), " ", x2.text)))),
      h("div", { className: "glp-row", style: { flexWrap: "wrap" } }, (UT_CAT[st.cat]?.tools ?? []).map((t) => h(LinkBtn, { key: t[0], small: true, to: utToolHref(t) }, t[0]))));
  }
  function UtStepAcc({ f, g, st }) {
    const calc = st.items.filter((e) => e.origin === "calculated");
    return F2(
      h("p", { className: "glp-faint" }, "Only what GENLOCK can count from the show: SFP modules for cabled SFP ports, a beltpack and headset per assigned operator position, a table per workstation, a fiber kit when the show has fiber. Models are chosen by you."),
      st.acc.length ? h("table", { className: "glp-table" }, h("tbody", null, st.acc.map((a) => h("tr", { key: a.calcKey }, h("td", null, `${a.qty} \u00D7 ${a.name}`), h("td", { className: "glp-faint" }, a.why))))) : h("p", { className: "glp-dim" }, "Nothing more to add."),
      st.acc.length > 0 && h(Btn, { primary: true, onClick: () => utRun("generate accessories", (x2) => utGenerateAccessories(x2, g.id)) }, "Add these to the group"),
      calc.length > 0 && h("p", { className: "glp-faint" }, `${calc.length} calculated line${calc.length === 1 ? "" : "s"} in the group follow the show; a quantity you type overrides it and is kept.`));
  }
  function UtStepTransport({ f, st }) {
    return F2(h("p", { className: "glp-faint" }, "Every company item travels in a case, in a rack, or with a note saying how. Client, venue and vendor items stay with their provider."), h(UtItemTable, { f, items: st.items.filter((e) => e.kind !== "rack" && e.kind !== "case"), transport: true }), h("div", { className: "glp-row" }, h(LinkBtn, { small: true, to: "#" + A().Ku("truck") }, "Truck pack")));
  }
  function UtFindings({ res }) {
    const by = {};
    for (const r of res) (by[utKind(r)] = by[utKind(r)] ?? []).push(r);
    const order = ["blocker", "warning", "evidence", "physical"];
    if (!res.length) return h("p", { className: "glp-ok" }, "No open findings.");
    return F2(...order.filter((k) => by[k]?.length).map((k) => h("div", { key: k, className: "glut-fk", "data-kind": k }, h("h4", null, h(Pill, { tone: UT_KIND[k][1] }, UT_KIND[k][0]), ` \u00B7 ${by[k].length}`), h("ul", null, by[k].map((r) => h("li", { key: r.id }, r.text, r.action && h("span", { className: "glp-faint" }, ` \u2014 ${r.action}`), r.link && h(Link, { className: "glp-link", to: r.link.startsWith("#") ? r.link : "#" + r.link.replace(/^#?/, "") }, " Fix \u2192")))))));
  }
  function UtStepDesign({ g, st }) {
    const [who, setWho] = useState(whoAmI() || "");
    const ev = st.res.filter((r) => !r.blocks);
    return F2(
      h(UtFindings, { res: st.res }),
      h("p", { className: "glp-faint" }, "Design confirmation records that the group's engineering is complete. Missing engineering evidence and physical verification do not block it; physical verification is recorded at release."),
      st.confirmed ? h("div", { className: "glp-row" }, h(Pill, { tone: "ok" }, `Design confirmed by ${st.approval.by} \u00B7 ${fmtWhen(st.approval.at)}`), h(Btn, { small: true, onClick: () => utRun("withdraw confirmation", (x2) => utWithdraw(x2, g.id)) }, "Withdraw")) :
        h("div", { className: "glp-row" }, st.approval && h(Pill, { tone: "bad" }, `Confirmed by ${st.approval.by}, then changed`), h("input", { value: who, onChange: (e) => setWho(e.target.value), placeholder: "Your name", "aria-label": "Your name" }), h(Btn, { primary: true, disabled: !st.ready || !who.trim(), onClick: () => utRun("confirm design", (x2) => utApproveDesign(x2, g.id, who)) }, st.approval ? "Reconfirm design" : "Confirm design"), !st.ready && h("span", { className: "glp-dim" }, st.next?.open?.[0] ?? st.blocks[0]?.text ?? "")),
      ev.length > 0 && st.ready && h("p", { className: "glp-faint" }, `${ev.length} non-blocking finding${ev.length === 1 ? "" : "s"} stay open and are listed in the review.`));
  }
  function UtStepRelease({ g, st }) {
    const [who, setWho] = useState(whoAmI() || "");
    return F2(
      h("table", { className: "glp-table" }, h("tbody", null, st.checks.map((c) => h("tr", { key: c.id, "data-check": c.id }, h("td", null, c.label, c.auto && h("div", { className: "glp-faint" }, "From the cable's own test record (crew view)")), h("td", null, h(Pill, { tone: c.state === "pass" ? "ok" : c.state === "fail" ? "bad" : void 0 }, c.state === "pass" ? `Passed${c.by ? ` \u00B7 ${c.by}` : ""}` : c.state === "fail" ? "Failed" : "Not done")),
        h("td", null, !c.auto && F2(h(Btn, { small: true, disabled: !who.trim(), onClick: () => utRun("verification", (x2) => utSetCheck(x2, g.id, c.id, "pass", who)) }, "Pass"), h(Btn, { small: true, onClick: () => utRun("verification", (x2) => utSetCheck(x2, g.id, c.id, "fail", who)) }, "Fail"), c.state !== "open" && h(Btn, { small: true, onClick: () => utRun("verification", (x2) => utSetCheck(x2, g.id, c.id, null, who)) }, "Clear"))))))),
      h("div", { className: "glp-row" }, h("input", { value: who, onChange: (e) => setWho(e.target.value), placeholder: "Your name", "aria-label": "Your name" }),
        st.released ? h(Pill, { tone: "ok" }, `Released by ${st.inf.verified.release.by}`) : h(Btn, { primary: true, disabled: !st.confirmed || st.checks.some((c) => c.state !== "pass") || !who.trim(), onClick: () => utRun("release", (x2) => utRelease(x2, g.id, who)) }, "Release")),
      !st.confirmed && h("p", { className: "glp-dim" }, "Confirm the design first."));
  }
  var UT_STEP_BODY = { type: UtStepType, scope: UtStepScope, deps: UtStepDeps, place: UtStepPlace, equip: UtStepEquip, conn: UtStepConn, acc: UtStepAcc, transport: UtStepTransport, design: UtStepDesign, release: UtStepRelease };

  // ---------- the other tabs ----------
  function UtInfra() {
    const f = useFile();
    const V = utUseV(f);
    const groups = utGroups(f);
    return F2(h("div", { className: "glp-row" }, h(Btn, { primary: true, small: true, onClick: () => { location.hash = utHref("guide").slice(1); } }, "New group"), h(LinkBtn, { small: true, to: prodHref("config-templates") }, "Template library")),
      !groups.length ? h("p", { className: "glp-dim" }, "No infrastructure groups yet.") : h("div", { className: "glut-groups" }, groups.map((s) => {
        const st = utGroupState(f, s.id, V), cat = UT_CAT[st.cat];
        return h("section", { key: s.id, className: "glp-card", style: { "--glp-c": cat?.color ?? "#888" }, "data-group": s.id },
          h("div", { className: "glp-row" }, h("h3", null, s.name), h("span", { className: "glp-sp" }), h(UtPill, { state: st.state })),
          h("div", { className: "glp-faint" }, `${cat?.name ?? "No category"} \u00B7 ${SUPPLY_SOURCES.find((x2) => x2.id === st.inf.scope?.supply)?.name ?? "supply not set"} \u00B7 ${st.items.length} record${st.items.length === 1 ? "" : "s"} \u00B7 serves ${new Set(st.reqs.map((r) => r.from?.systemId ?? r.from?.label)).size} system${new Set(st.reqs.map((r) => r.from?.systemId ?? r.from?.label)).size === 1 ? "" : "s"}`),
          h("div", { className: "glut-prog", "aria-label": `${st.done} of 10 steps` }, st.steps.map((x2) => h("i", { key: x2.key, "data-done": x2.done || void 0, title: x2.label }))),
          st.cap.rows.length > 0 && h("div", { className: "glp-faint" }, st.cap.rows.map((r) => `${r.label}: ${r.have}/${r.need}`).join(" \u00B7 ")),
          h("div", { className: "glp-row", style: { flexWrap: "wrap" } }, h(LinkBtn, { small: true, primary: !st.confirmed, to: utHref("guide", s.id, st.next ? `&step=${st.next.key}` : "") }, st.next ? `Continue: ${st.next.label}` : "Open"), (cat?.tools ?? []).map((t) => h(LinkBtn, { key: t[0], small: true, to: utToolHref(t) }, t[0])), h(Btn, { small: true, onClick: () => openModal({ component: SaveTemplateModal, props: { kind: "infra", src: s.id } }) }, "Save as template")));
      })));
  }
  function UtDeps() {
    const f = useFile();
    const [show, setShow] = useState(utQ().get("req") ? "all" : "open");
    const [cat, setCat] = useState("");
    const reqs = utDiscover(f).filter((r) => (show === "all" || r.status === "open") && (!cat || r.cat === cat));
    const all = utDiscover(f);
    const hl = utQ().get("req");
    useEffect(() => { if (hl) try { document.querySelector(`[data-req="${CSS.escape(hl)}"]`)?.scrollIntoView({ block: "center" }); } catch {} }, [hl]);
    return h("div", { className: "glp-panel" },
      h("div", { className: "glp-row", style: { flexWrap: "wrap" } }, h("h3", null, `Dependencies \u00B7 ${all.filter((r) => r.status === "open").length} open of ${all.length}`), h("span", { className: "glp-sp" }),
        h("div", { className: "glp-seg" }, [["open", "Open"], ["all", "All"]].map(([k, n]) => h("button", { key: k, type: "button", "data-on": show === k || void 0, onClick: () => setShow(k) }, n))),
        h(Select, { value: cat, "aria-label": "Category", onChange: setCat, options: [["", "All categories"], ...UT_CATS.map((c) => [c.id, `${c.name} \u00B7 ${all.filter((r) => r.cat === c.id).length}`])] })),
      h("p", { className: "glp-faint" }, "Every infrastructure need another department's records create. Each is resolved once: connected (already cabled or fed), assigned to a group, provided by others, or not applicable. The owning department keeps its equipment; Utility & Support keeps the infrastructure."),
      reqs.length ? h("table", { className: "glp-table" }, h("thead", null, h("tr", null, ["Need", "From", "Status", ""].map((x2) => h("th", { key: x2 }, x2)))), h("tbody", null, reqs.map((r) => h(UtReqRow, { key: r.key, f, r })))) : h("p", { className: "glp-ok" }, show === "open" ? "Every need is resolved." : "No needs."));
  }
  function UtEquipment() {
    const f = useFile();
    const groups = utGroups(f);
    const dup = utDuplicates(f), sug = utOwnershipSuggestions(f), loose = utLooseItems(f).filter((e) => e.kind !== "rack" && e.kind !== "case");
    const [g, setG] = useState(groups[0]?.id ?? "");
    return F2(
      dup.length > 0 && h("div", { className: "glp-panel", "data-ut-dup": "" }, h("h3", null, `Counted twice \u00B7 ${dup.length}`), h("p", { className: "glp-faint" }, "The same item is listed by another department and by Utility & Support. Merging keeps the Utility record and lists the department on it; the other record is removed (or marked removed if it is protected)."),
        h("table", { className: "glp-table" }, h("tbody", null, dup.map((d) => h("tr", { key: d.other.id }, h("td", null, d.other.name), h("td", { className: "glp-faint" }, `${getDept(d.other.ownerDept)?.name ?? d.other.ownerDept} \u00B7 ${d.why}`), h("td", null, `\u2192 ${d.util.name}`), h("td", null, h(Btn, { small: true, onClick: () => utRun(`merge ${d.other.name}`, (x2) => utMerge(x2, d.other.id, d.util.id)) }, "Count once"))))))),
      (sug.length > 0 || loose.length > 0) && h("div", { className: "glp-panel" }, h("div", { className: "glp-row" }, h("h3", null, `Ownership \u00B7 ${sug.length + loose.length}`), h("span", { className: "glp-sp" }), groups.length > 0 && h(Select, { value: g, "aria-label": "Target group", onChange: setG, options: groups.map((s) => [s.id, s.name]) })),
        h("p", { className: "glp-faint" }, "Infrastructure used by more than one department, or left in the old Shared bucket, or Utility items with no group. Department-specific gear stays with its department."),
        h("table", { className: "glp-table" }, h("tbody", null, [...loose.map((e) => ({ e, why: "No group", cat: UT_CATS.find((c) => c.kw.test(`${e.name} ${e.category ?? ""}`))?.id })), ...sug].map(({ e, why, cat }) => h("tr", { key: e.id }, h("td", null, e.name), h("td", { className: "glp-faint" }, `${e.ownerDept === UT_DEPT ? "Utility & Support" : getDept(e.ownerDept)?.name ?? (e.ownerDept === OWNER_SHARED ? "Shared" : e.ownerDept)} \u00B7 ${why}${cat ? ` \u00B7 looks like ${UT_CAT[cat].name}` : ""}`), h("td", null, groups.length ? h(Btn, { small: true, onClick: () => utRun(`move ${e.name}`, (x2) => utAdopt(x2, e.id, g)) }, `Move to ${groups.find((s) => s.id === g)?.name ?? "group"}`) : h("span", { className: "glp-faint" }, "Create a group first"))))))),
      groups.map((s) => { const st = utGroupState(f, s.id); return h("div", { key: s.id, className: "glp-panel", "data-group": s.id }, h("div", { className: "glp-row" }, h(UtCatDot, { cat: st.cat }), h("h3", null, s.name), h("span", { className: "glp-sp" }), h(LinkBtn, { small: true, to: utHref("guide", s.id, "&step=equip") }, "Add equipment")), h(UtCapTable, { cap: st.cap }), h(UtItemTable, { f, items: st.items })); }));
  }
  function UtConnections(props) {
    const f = useFile();
    const fib = utFiberEnds(f);
    const reqs = utDiscover(f);
    const unc = reqs.filter((r) => (r.svc === "network" || r.svc === "power") && r.status === "assigned");
    const poe = reqs.filter((r) => r.svc === "poe");
    return F2(
      h("div", { className: "glp-panel" }, h("h3", null, "Interface compatibility"),
        h("p", { className: "glp-faint" }, "Checked from the connectors on each port and the cable type's own name. Where either is not documented the result says so; nothing is assumed."),
        fib.length ? h("ul", null, fib.map((x2) => h("li", { key: x2.cable.id }, h(Pill, { tone: x2.state === "ok" ? "ok" : x2.state === "bad" ? "bad" : "info" }, x2.state === "ok" ? "Match" : x2.state === "bad" ? "Mismatch" : "Unknown"), " ", x2.text))) : h("p", { className: "glp-dim" }, "No fiber connections in the cable schedule."),
        poe.length > 0 && h("div", null, h("h4", null, `PoE \u00B7 ${poe.length}`), h("ul", null, poe.map((r) => h("li", { key: r.key }, h(Pill, { tone: UT_REQ_STATE[r.status][1] }, UT_REQ_STATE[r.status][0]), ` ${r.text}`))))),
      unc.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, `Assigned, waiting for a cable or feed \u00B7 ${unc.length}`), h("ul", null, unc.map((r) => h("li", { key: r.key }, `${r.text} \u2192 ${f.production.systems?.[r.groupId]?.name ?? ""}`)))),
      h(SysConnections, props));
  }
  function UtCables(props) {
    const f = useFile();
    const fibers = Object.values(f.cables ?? {}).filter((c) => utFiberCable(f, c));
    return F2(
      fibers.length > 0 && h("div", { className: "glp-panel" }, h("div", { className: "glp-row" }, h("h3", null, `Fiber \u00B7 ${fibers.length}`), h("span", { className: "glp-sp" }), h(LinkBtn, { small: true, to: "#" + A().Ku("racks", "loom-plan") }, "Loom plan")),
        h("table", { className: "glp-table" }, h("thead", null, h("tr", null, ["Cable", "Type", "Ends", "Strands", "Loom", "Test"].map((x2) => h("th", { key: x2 }, x2)))), h("tbody", null, fibers.map((c) => h("tr", { key: c.id }, h("td", null, c.cable_tag ?? c.id), h("td", null, c.cable_type_model ?? h("span", { className: "glp-faint" }, "not set")), h("td", null, utCableEnds(c.cable_type_model)?.join(" \u2194 ") ?? h("span", { className: "glp-faint" }, "not named")), h("td", null, utStrands(c.cable_type_model) ?? "\u2014"), h("td", null, c.loomId ? f.looms?.[c.loomId]?.code ?? "loom" : "\u2014"), h("td", null, h(Pill, { tone: c.verification?.status === "verified" ? "ok" : c.verification?.status === "failed" ? "bad" : void 0 }, c.verification?.status ?? "not tested"))))))),
      h(SysCables, props));
  }
  function UtTransport(props) {
    const f = useFile();
    const groups = utGroups(f);
    return F2(groups.map((s) => h("div", { key: s.id, className: "glp-panel", "data-group": s.id }, h("div", { className: "glp-row" }, h(UtCatDot, { cat: utCatOf(s) }), h("h3", null, s.name), h("span", { className: "glp-faint" }, SUPPLY_SOURCES.find((x2) => x2.id === utInfra(s).scope?.supply)?.name ?? "")), h(UtItemTable, { f, items: utItems(f, s.id).filter((e) => e.kind !== "rack" && e.kind !== "case"), transport: true }))), h(SysTransport, props));
  }
  function UtReview(props) {
    const f = useFile();
    const V = utUseV(f);
    const groups = utGroups(f);
    const other = (V.results ?? []).filter((r) => r.cat === "utility" && svOpen(r) && !(r.affected?.groups ?? []).length);
    return F2(
      h("div", { className: "glp-panel" }, h("h3", null, "Infrastructure groups"),
        h("table", { className: "glp-table" }, h("thead", null, h("tr", null, ["Group", "State", "Blockers", "Warnings", "Missing evidence", "Physical", ""].map((x2) => h("th", { key: x2 }, x2)))), h("tbody", null, groups.map((s) => {
          const st = utGroupState(f, s.id, V), n = (k) => st.res.filter((r) => utKind(r) === k && svOpen(r)).length;
          return h("tr", { key: s.id, "data-group": s.id }, h("td", null, h(UtCatDot, { cat: st.cat }), " ", s.name), h("td", null, h(UtPill, { state: st.state })), h("td", null, n("blocker")), h("td", null, n("warning")), h("td", null, n("evidence")), h("td", null, `${st.checks.filter((c) => c.state === "pass").length}/${st.checks.length}`), h("td", null, h(LinkBtn, { small: true, to: utHref("guide", s.id, `&step=${st.confirmed ? "release" : "design"}`) }, st.confirmed ? "Verify" : "Review")));
        })))),
      other.length > 0 && h("div", { className: "glp-panel" }, h("h3", null, "Across the show"), h(UtFindings, { res: other })),
      h(SysReview, props));
  }
  var UT_TABS = [
    ["overview", "Overview", UtOverview],
    ["guide", "Guided Setup", UtGuide],
    ["infra", "Infrastructure", [["groups", "Groups", UtInfra], ["editor", "Group editor", SysConfig]]],
    ["deps", "Dependencies", UtDeps],
    ["equipment", "Equipment & Packages", [["records", "Records & capacity", UtEquipment], ["all", "All equipment", SysEquipment], ["racks", "Racks", SysRacks]]],
    ["connections", "Connections", UtConnections],
    ["cables", "Cables & Looms", UtCables],
    ["transport", "Deployment & Transport", UtTransport],
    ["review", "Review & Verification", UtReview]
  ];
  SEC_TABS.additional = UT_TABS;
  SEC_TAB_ALIAS.additional = { config: "infra", systems: "infra", racks: "equipment" };
  var UT_CSS = [
    ".glut-dot{display:inline-block;width:9px;height:9px;border-radius:50%;background:var(--c);margin-right:4px;vertical-align:middle}",
    ".glut-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px;margin-top:12px}",
    ".glut-cat h3{margin:0;font-size:15px}.glut-gl{margin:0;padding-left:16px;display:flex;flex-direction:column;gap:4px;font-size:13px}",
    ".glut-guide{display:grid;grid-template-columns:minmax(220px,280px) 1fr;gap:12px;align-items:start;margin-top:10px}",
    "@media (max-width:820px){.glut-guide{grid-template-columns:1fr}}",
    ".glut-steps{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}",
    ".glut-steps button{display:grid;grid-template-columns:26px 1fr;column-gap:8px;width:100%;text-align:left;padding:6px 8px;border:1px solid var(--color-border);border-radius:8px;background:var(--color-panel);color:var(--color-text-soft);font:500 13px var(--font-body);cursor:pointer;min-height:40px}",
    ".glut-steps button i{font-style:normal;grid-row:span 2;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--color-control);font:600 11px var(--font-mono)}",
    ".glut-steps button[data-done] i{background:color-mix(in srgb,var(--status-pass) 25%,transparent);border-color:var(--status-pass);color:var(--status-pass)}",
    ".glut-steps button[aria-current]{border-color:var(--glp-c,var(--color-focus));color:var(--color-text);background:color-mix(in srgb,var(--glp-c,var(--color-focus)) 12%,var(--color-panel))}",
    ".glut-steps small{grid-column:2;color:var(--color-text-muted);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".glut-step{display:flex;flex-direction:column;gap:10px;min-width:0}.glut-step h3{margin:0}",
    ".glut-open{margin:0;padding-left:18px;color:var(--status-marginal);font-size:12.5px}",
    ".glut-nav{border-top:1px solid var(--color-border);padding-top:8px}",
    ".glut-act{white-space:nowrap}.glut-act .glp-btn,.glut-act select{margin:2px}.glut-ext input{width:150px;margin:2px}",
    ".glut-ic summary,.glut-adopt summary{cursor:pointer;font-size:12px;color:var(--color-text-muted)}.glut-ics{margin:0;padding-left:16px;font-size:12.5px;display:flex;flex-direction:column;gap:4px}",
    ".glut-add{display:flex;flex-direction:column;gap:6px;border-top:1px solid var(--color-border);padding-top:8px}",
    ".glut-groups{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px;margin-top:10px}",
    ".glut-prog{display:flex;gap:3px}.glut-prog i{flex:1;height:6px;border-radius:3px;background:var(--color-border)}.glut-prog i[data-done]{background:var(--status-pass)}",
    ".glut-fk h4{margin:6px 0 2px}.glut-fk ul{margin:0;padding-left:18px;font-size:12.5px;display:flex;flex-direction:column;gap:3px}",
    ".glut-cap tr[data-state=short] td,.glut-cap tr[data-state=missing] td{color:var(--status-fail)}",
    ".glp-grid2{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:10px}",
    ".glut-gh{flex-wrap:wrap}"
  ].join("\n");
  try { if (typeof document !== "undefined") { const add = () => { if (document.getElementById("glut-css")) return; const el = document.createElement("style"); el.id = "glut-css"; el.textContent = UT_CSS; document.head.appendChild(el); }; document.head ? add() : document.addEventListener("DOMContentLoaded", add); } } catch {}
  GLProd.utility = { CATS: UT_CATS, STEPS: UT_STEPS, TABS: UT_TABS, RULES: UT_RULES, BUILTIN: UT_BUILTIN, discover: utDiscover, capacity: utCapacity, accessories: utAccessories, state: utGroupState, groups: utGroups, catOf: utCatOf, validate: utValidate, duplicates: utDuplicates, ownership: utOwnershipSuggestions, fiberEnds: utFiberEnds, catalog: utCatalog, icodeChoices: utIcodeChoices, sectionReqs: utSectionReqs, afterCommit: utAfterCommit, autoMatch: utAutoMatch, fingerprint: utFingerprint, capture: utCapture, plan: utPlanTemplate, apply: utApplyTemplate, saveTemplate: utSaveTemplate, kind: utKind,
    w: { addGroup: utAddGroup, setInfra: utSetInfra, decide: utDecide, assign: utAssign, addRecord: utAddRecord, merge: utMerge, adopt: utAdopt, approve: utApproveDesign, withdraw: utWithdraw, setCheck: utSetCheck, release: utRelease, generate: utGenerateAccessories } };
  sysval_exports.run = runValidation;
  lifecycle_exports.sectionRequirements = sectionRequirements;
  lifecycle_exports.issueSections = issueSections;
