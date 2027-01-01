import sys
src,dst=sys.argv[1:]
s=open(src).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:100]); s=s.replace(a,b)
r('LAYER = "2.1.0-data.26"','LAYER = "2.1.0-data.27"')
r('  var CHANGELOG = [\n','  var CHANGELOG = [\n    { v: "2.1.0-data.27", date: "2027-01-01", notes: ["PPU: Add switcher takes any switcher in the equipment library (Ross Carbonite Ultra included) into a PPU system, with its ports, a role and a rack, in one step. The PPU systems table also lists the other switchers in each system"] },\n')
new='''	/** Switchers in the equipment library, by name. */
	const psLibSwitchers = () => { try { return (K$6().A().gearLibrary?.() ?? []).filter((e) => e.kind === "switcher").sort((a, b) => psStr(a.name).localeCompare(psStr(b.name), void 0, { numeric: true })); } catch { return []; } };
	const PS_ADD_ROLES = [["primary", "Production switcher"], ["backup", "Backup switcher"], ["aux", "Auxiliary switcher"]];
	/** The system's switchers other than its production switcher: [{ id, label, role }]. Pure. */
	function psOtherSwitchers(f, s, mainId) {
		return [...new Set([...(s.devices ?? []), s.backupSwitcherId])].filter((id) => id && id !== mainId && f.devices[id] && psKind(f, f.devices[id]) === "switcher").map((id) => ({ id, label: f.devices[id].label, role: id === s.backupSwitcherId ? "backup" : s.swRoles?.[id] === "aux" ? "auxiliary" : null }));
	}
	/** Add a library switcher to a PPU system, on the file it is given (call it inside a commit). With no system yet, one is started around it. */
	function psAddSwitcherF(F, { profile, role, rackId = null, sysId = null }) {
		const r = GLProd.eng.addto.addFromLibrary(F, { profile, rackId: rackId || null, zone: "videoWorld", origin: "ppu" });
		if (r.error) return r;
		const id = r.added[0], out = { id, label: F.devices[id].label, notes: r.notes };
		if (!sysId || !F.production?.ppuSystems?.[sysId]) { psApplyF(F, { kind: "custom", name: "Main PPU", role: "primary", switcherId: id }); return out; }
		const P = F.production, s = P.ppuSystems[sysId];
		s.devices = [...(s.devices ?? []), id];
		s.updatedAt = new Date().toISOString();
		s.swRoles = { ...(s.swRoles ?? {}), [id]: role };
		if (role === "primary") {
			s.switcherId = id;
			if (s.role === "primary") { const B = P.ppuBuild = JSON.parse(JSON.stringify(P.ppuBuild ?? {})); B.system = sysId; B.switcher = { ...B.switcher ?? {}, devId: id, ps: false }; }
		} else if (role === "backup") s.backupSwitcherId = id;
		psEnsureDept(F, "switching");
		s.switchingSysId = psEnsureSys(F, "switching", s.role === "primary" ? `${s.name} switching` : `${s.name} (${s.role})`, s.switchingSysId);
		psOwn(F, id, "switching", s.switchingSysId);
		return out;
	}
	function PsAddSwitcher({ onDone }) {
		const k = K$6(), f = k.useFile(), L = psList(f), lib = k.useMemo(psLibSwitchers, []);
		const [v, setV] = k.useState({ pid: "", sys: (psPrimary(f) ?? L[0])?.id ?? "", role: "", rackId: "" });
		const set = (p) => setV({ ...v, ...p });
		const s = f.production?.ppuSystems?.[v.sys] ?? null, g = lib.find((e) => e.id === v.pid), B = f.production?.ppuBuild ?? {};
		const main = s ? f.devices[(B.system === s.id ? B.switcher?.devId : null) ?? s.switcherId] : null, back = s ? f.devices[s.backupSwitcherId] : null;
		const role = !s ? "primary" : v.role || (main ? "aux" : "primary");
		const old = s && (role === "primary" ? main : role === "backup" ? back : null);
		const oldP = old ? new Set(Object.values(f.ports).filter((p) => p.deviceId === old.id).map((p) => p.id)) : null;
		const cabled = oldP ? Object.values(f.cables).filter((c) => oldP.has(c.source_port_id) || oldP.has(c.destination_port_id)).length : 0;
		const add = () => {
			const r = k.commit(`Add ${g.name} to ${s?.name ?? "the PPU"}`, (x) => psAddSwitcherF(x, { profile: g, role, rackId: v.rackId, sysId: s?.id ?? null }), ["home", "racks", "signal", "binder"]);
			if (!r.ok || r.result?.error) return k.toast(r.result?.error ?? r.error ?? "The switcher was not added.", true);
			k.toast([`${r.result.label} added as ${PS_ADD_ROLES.find((x) => x[0] === role)[1].toLowerCase()}.`, ...(r.result.notes ?? [])].join(" "));
			onDone?.();
		};
		const sel = (label, value, on, opts) => h$7("label", { className: "rg-f" }, h$7("span", null, label), h$7("select", { "aria-label": label, value, onChange: (e) => on(e.target.value) }, opts.map(([a, b]) => h$7("option", { key: a, value: a }, b))));
		return h$7("div", { id: "ps-add-switcher", style: { marginTop: 10 } }, h$7("h4", { style: { margin: "0 0 6px" } }, "Add a switcher from the equipment library"),
			h$7("div", { className: "rg-grid" },
				sel("Switcher to add", v.pid, (x) => set({ pid: x }), [["", "Choose"], ...lib.map((e) => [e.id, `${e.name}${e.io ? ` \\u00B7 ${e.io[0]} in / ${e.io[1]} out` : ""}`])]),
				L.length > 0 && sel("PPU system", v.sys, (x) => set({ sys: x, role: "" }), L.map((x) => [x.id, x.name])),
				s && sel("Use it as", role, (x) => set({ role: x }), PS_ADD_ROLES),
				sel("Rack", v.rackId, (x) => set({ rackId: x }), [["", "No rack yet"], ...Object.values(f.racks ?? {}).map((r) => [r.id, r.name])])),
			!s && h$7("p", { className: "glp-faint" }, "No PPU system yet: this starts one, named Main PPU, with this as its production switcher."),
			old && h$7("p", { className: "ps-warn" }, `Replaces ${old.label} as the ${role === "primary" ? "production" : "backup"} switcher. ${old.label} stays in the show${cabled ? `; its ${cabled} cable${cabled === 1 ? "" : "s"} stay on it and need re-patching` : ""}.`),
			h$7("div", { className: "ps-acts", style: { display: "flex", gap: 6, marginTop: 8 } }, h$7(k.Btn, { small: true, primary: true, disabled: !g, onClick: add }, "Add switcher"), h$7(k.Btn, { small: true, onClick: () => onDone?.() }, "Cancel")));
	}
	/** Stage 1: System Selection & Scope. */
'''
r('	/** Stage 1: System Selection & Scope. */\n',new)
r('const k = K$6(), f = k.useFile(), L = psList(f);\n		return h$7("div", { className: "glp-panel", id: "ps-panel" }','const k = K$6(), f = k.useFile(), L = psList(f), [adding, setAdding] = k.useState(false);\n		return h$7("div", { className: "glp-panel", id: "ps-panel" }')
r('h$7("td", null, S.switcher ?? "Not chosen"), h$7("td", null, S.racks),','h$7("td", null, S.switcher ?? "Not chosen", psOtherSwitchers(f, s, (f.production?.ppuBuild?.system === s.id ? f.production.ppuBuild.switcher?.devId : null) ?? s.switcherId).map((o) => h$7("div", { key: o.id, className: "glp-faint" }, `Also: ${o.label}${o.role ? ` (${o.role})` : ""}`))), h$7("td", null, S.racks),')
i=s.index('id: "ps-panel" }, h$7("style"'); j=s.index('"Create System From Existing Equipment")));',i)
t='"Create System From Existing Equipment")));'
s=s[:j]+'"Create System From Existing Equipment")),\n			adding ? h$7(PsAddSwitcher, { onDone: () => setAdding(false) }) : h$7("div", { style: { marginTop: 8 } }, h$7(k.Btn, { small: true, onClick: () => setAdding(true) }, "Add switcher")));'+s[j+len(t):]
r('onClick: () => setMode(mode === "pn" ? null : "pn") }, "Change Control Panel"),','onClick: () => setMode(mode === "pn" ? null : "pn") }, "Change Control Panel"), h$7(k.Btn, { small: true, "aria-pressed": mode === "add", onClick: () => setMode(mode === "add" ? null : "add") }, "Add switcher"),')
r('			mode === "sw" && h$7("div", null, h$7("label"','			mode === "add" && h$7(PsAddSwitcher, { onDone: () => setMode(null) }),\n			mode === "sw" && h$7("div", null, h$7("label"')
r('No switcher is in the show. Add one from the library in Rack builder.", fix: d ? { insp: d.id } : { href: rackHref(null, "builder") }','No switcher is in the show. Use Add switcher to bring one in from the library.", fix: d ? { insp: d.id } : { href: "#" + A().Ku("production", "ppu") + "?tab=workbench&ms=scope&tool=system" }')
open(dst,'w').write(s)
