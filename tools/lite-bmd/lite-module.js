  // Lite-BMD rack setups, built in (data from tools/lite-bmd/build.mjs in the genlock repo)
  var LITE_BMD = (() => {
    const DATA = /*DATA*/;
    const UNITS = { UHD: 7, HD: 4 };
    const optional = (d) => /when needed/.test(d.label);
    const units = (key2) => Array.from({ length: UNITS[key2] }, (_, i) => `${key2}-${i + 1}`);
    /** The package with its racks named for one unit; CCU 5-8 only when asked for. */
    const pack = (key2, { unit = "", extraCcus = false } = {}) => {
      const p = JSON.parse(JSON.stringify(DATA[key2]));
      const named = (s) => unit ? s.replace(`LITE-BMD-${key2}`, `LITE-BMD-${unit}`) : s;
      p.name = named(p.name);
      for (const t of p.racks) {
        t.name = named(t.name);
        if (!extraCcus) {
          const drop = new Set(t.devices.filter(optional).map((d) => d.id));
          t.devices = t.devices.filter((d) => !drop.has(d.id));
          t.ports = t.ports.filter((x2) => !drop.has(x2.deviceId));
        }
      }
      p.counts = { racks: p.racks.length, devices: p.devices.length + p.racks.reduce((n, t) => n + t.devices.length, 0), cables: 0 };
      return p;
    };
    /** The same setup in the shape the PPU selector reads. */
    const tpl = (key2) => {
      const p = pack(key2, { extraCcus: true });
      const rack = (t) => ({ id: `${p.id}:${t.id}`, name: t.name, rack: { name: t.name, ru: t.rack.ru }, profiles: t.profiles, devices: t.devices.filter((d) => !d.eng?.panelId).map((d) => ({ key: d.id, label: d.label, profileId: d.profileId, kind: t.profiles[d.profileId]?.kind, ports: [] })), lite: t });
      const [a, ...rest] = p.racks.map(rack);
      return { ...a, name: p.name, version: 1, also: rest, liteKey: key2, units: units(key2), optional: p.racks.flatMap((t) => t.devices.filter(optional).map((d) => `${p.id}:${t.id}:${d.id}`)) };
    };
    /** Apply one rack of the setup to a show. Returns its id, name and the new id of each device. */
    const applyRack = (F, r, { unit = "", without = /* @__PURE__ */ new Set(), key: key2 }) => {
      const t = JSON.parse(JSON.stringify(r.lite));
      if (unit) t.name = t.name.replace(`LITE-BMD-${key2}`, `LITE-BMD-${unit}`);
      t.devices = t.devices.filter((d) => !without.has(`${r.id}:${d.id}`));
      const keep = new Set(t.devices.map((d) => d.id));
      t.ports = t.ports.filter((x2) => keep.has(x2.deviceId));
      const map = /* @__PURE__ */ new Map();
      const made = eng_exports.racks.applyRackTemplate(F, t, { map, origin: `package:LITE-BMD-${key2}` });
      if (made.error) throw new Error(made.error);
      return { rackId: made.id, name: F.racks[made.id].name, map };
    };
    /** The gear with no rack position yet. Returns the new device ids. */
    const applyLoose = (F, key2) => eng_exports.addto.applyPackage(F, { ...pack(key2), racks: [] }).devices;
    return { keys: Object.keys(DATA), units, pack, tpl, applyRack, applyLoose };
  })();
  globalThis.__glLiteBmd = LITE_BMD;
  function LiteBmdPanel({ onAdd }) {
    const [unit, setUnit] = useState({});
    const [ccu, setCcu] = useState(false);
    return h(
      "section",
      { className: "glp-panel", "aria-label": "Lite-BMD racks" },
      h("div", { className: "glp-cap" }, "Lite-BMD racks \xB7 built in"),
      h("p", { className: "glp-faint" }, "Power, signal, network and reference ports on every documented device. Models and positions not confirmed on a rack show as unverified. No internal wiring or power feeds yet."),
      LITE_BMD.keys.map((k) => {
        const opts = k === "UHD" ? { unit: unit[k], extraCcus: ccu } : { unit: unit[k] };
        const p = LITE_BMD.pack(k, opts);
        return h(
          "div",
          { key: k, className: "glp-row", "data-lite": k },
          h("b", null, `LITE-BMD-${k}`),
          h(Select, { value: unit[k] ?? "", onChange: (v) => setUnit({ ...unit, [k]: v }), options: [["", "Choose unit"], ...LITE_BMD.units(k).map((u) => [u, u])], "aria-label": `LITE-BMD-${k} unit` }),
          k === "UHD" ? h("label", null, h("input", { type: "checkbox", checked: ccu, onChange: (e) => setCcu(e.target.checked) }), " Carry CCU 5\u20138") : null,
          h("span", { className: "glp-faint" }, `${p.racks[0].rack.bays === 2 ? "1 double-wide rack" : "1 rack"} \xB7 ${p.counts.devices} devices${k === "HD" ? " \xB7 layout not yet confirmed" : ""}`),
          h("span", { className: "glp-sp" }),
          h(Btn, { small: true, primary: true, disabled: !unit[k], onClick: () => onAdd(p) }, "Add to show"),
          h(Btn, { small: true, onClick: () => download(`${p.name}.genlock-package.json`, JSON.stringify(p, null, 1), "application/json") }, "Download")
        );
      })
    );
  }
