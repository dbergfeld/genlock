// Adds the built-in Lite-BMD setups to a downloaded copy of the live GENLOCK artifact.
//   node tools/lite-bmd/patch-live.mjs <live dir> <out dir>      (reads and writes app.js, production.js)
// Every anchor must match exactly once, so a newer live build that moved something stops here.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { BUILDS, build } from './build.mjs';
import { BAYS } from './live-bays.mjs';
const [, , from, to] = process.argv;
const here = dirname(fileURLToPath(import.meta.url));
const patch = (file, subs) => {
  let s = readFileSync(join(from, file), 'utf8');
  for (const [a, b] of subs) {
    if (s.split(a).length !== 2) throw new Error(`${file}: anchor found ${s.split(a).length - 1} times: ${a.slice(0, 90)}`);
    s = s.replace(a, () => b);
  }
  writeFileSync(join(to, file), s);
};
mkdirSync(to, { recursive: true });
const data = JSON.stringify(Object.fromEntries(BUILDS.map((b) => [b.id, build(b)])));
const mod = readFileSync(join(here, 'lite-module.js'), 'utf8').replace('/*DATA*/', () => data);

patch('production.js', [
  ['  function PackagesTab() {\n', `${mod}  function PackagesTab() {\n`],
  ['      h(Result, { res, onClose: () => setRes(null) }),\n      all.length ? h(', '      h(Result, { res, onClose: () => setRes(null) }),\n      h(LiteBmdPanel, { onAdd: apply }),\n      all.length ? h('],
  ['  var LAYER = "2.1.0-data.23";', '  var LAYER = "2.1.0-data.25";'],
  ['  var CHANGELOG = [\n', '  var CHANGELOG = [\n    { v: "2.1.0-data.25", date: "2027-01-01", notes: ["LITE-BMD-UHD is now one double-wide rack, so it is one case in the truck pack", "Double-wide racks: the engineering views, fit checks, free RU and overlap checks now know about bays. Units side by side at the same height are no longer reported as overlapping, and rack templates keep the second bay", "Faces & cables no longer stops on a unit with a multipin connector, and the Rack Builder no longer draws a patch panel a second time off the edge of the rack"] },\n    { v: "2.1.0-data.24", date: "2027-01-01", notes: ["Lite-BMD racks built in: LITE-BMD-UHD (two 28 RU bays) and LITE-BMD-HD, with power, signal, network and reference ports. Choose them in Select PPU System or + Add \\u203A Saved packages, pick the unit, and say whether CCU 5\\u20138 travel. The Kits page now shows every Lite UHD as the two-bay rack"] },\n'],
  ['return !!g && !NOFEED.has(g.kind) };', 'return !!g && g.autoPower !== false && !NOFEED.has(g.kind) };'],
  ...BAYS,
  // PPU selector: two more company systems
  ['\t\tconst parts = [["dir", "Director Rack Workstation"]', `\t\tconst LB = globalThis.__glLiteBmd;
		for (const key of LB?.keys ?? []) { const t = LB.tpl(key); out.push({ id: \`lite-bmd-\${key.toLowerCase()}\`, cat: "company", kind: "system", name: \`LITE-BMD-\${key}\`, title: t.name, family: "Blackmagic", tpl: t, units: t.units, trust: "template", note: key === "UHD" ? "One double-wide 28 RU rack. Layout, 12G router, switcher and rear panels confirmed by the owner. Rear heights, panel order, CCU, monitor and power models are not. No internal wiring or power feeds." : "One 28 RU rack, from the tech sheet and the 28U drawing. Not yet checked against a rack. The HyperDecks have no position. No internal wiring or power feeds." }); }
		const parts = [["dir", "Director Rack Workstation"]`],
  ['excludeRacks: [], excludeDevices: [], existing: {}, racks: [], external: { provider: cur?.external?.provider ?? "" } }));', 'unit: cur?.unit ?? "", excludeRacks: [], excludeDevices: C.flatMap((e) => e.tpl?.optional ?? []), existing: {}, racks: [], external: { provider: cur?.external?.provider ?? "" } }));'],
  ['const canApply = kind === "company" || kind === "rack" ? !!entry?.tpl :', 'const canApply = kind === "company" || kind === "rack" ? !!entry?.tpl && (!entry.units || entry.units.includes(ch.unit)) :'],
  ['\t\t\t\th$7("div", { className: "ps-acts", style: { display: "flex", gap: 6, flexWrap: "wrap" } },\n\t\t\t\t\te.tpl && h$7(k.Btn, { small: true, primary: true, onClick', `\t\t\t\te.units && h$7("div", { className: "glp-row", style: { margin: "4px 0 8px" } },
					h$7("label", null, "Unit ", h$7("select", { "aria-label": \`\${e.name} unit\`, value: e.units.includes(ch.unit) ? ch.unit : "", onChange: (x) => { setPick(e.id); set({ unit: x.target.value }); } }, h$7("option", { value: "" }, "Choose"), e.units.map((u) => h$7("option", { key: u, value: u }, u)))),
					e.tpl.optional.length > 0 && h$7("label", null, h$7("input", { type: "checkbox", checked: !e.tpl.optional.some((x) => ch.excludeDevices.includes(x)), onChange: (x) => set({ excludeDevices: x.target.checked ? ch.excludeDevices.filter((y) => !e.tpl.optional.includes(y)) : [...new Set([...ch.excludeDevices, ...e.tpl.optional])] }) }), " Carry CCU 5\\u20138")),
				h$7("div", { className: "ps-acts", style: { display: "flex", gap: 6, flexWrap: "wrap" } },
					e.tpl && h$7(k.Btn, { small: true, primary: true, disabled: !!e.units && !e.units.includes(ch.unit), onClick`],
  ['\t\t\t\telse {\n\t\t\t\t\tconst t = structuredClone(r.t);', `\t\t\t\telse if (r.t.lite) {
					const res = globalThis.__glLiteBmd.applyRack(F, r.t, { unit: choice.unit, without: exD, key: entry.tpl.liteKey });
					rid = res.rackId;
					out.racksAdded.push(res.name);
					for (const d of r.devices) if (F.devices[res.map.get(d.key)]) keyMap[\`\${r.id}:\${d.key}\`] = res.map.get(d.key);
				}
				else {
					const t = structuredClone(r.t);`],
  ['\t\t} else if (choice.kind === "existing") {\n\t\t\tfor (const [did, role]', `\t\t\tif (entry.tpl.liteKey) {
				rec.unit = choice.unit || prev?.unit || null;
				if (out.racksAdded.length && !out.racksReused.length) { const more = globalThis.__glLiteBmd.applyLoose(F, entry.tpl.liteKey); rec.devices.push(...more); out.devicesAdded += more.length; }
			}
		} else if (choice.kind === "existing") {
			for (const [did, role]`],
]);

patch('app.js', [
  // a designer patch panel is a device and a panel record: draw the panel over its device, not beside it
  ['if(e.span)e.x=0;else{let off=', 'let ocPd=e.kind===`panel`&&r.find(n=>n.kind===`device`&&n.id===e.panel.deviceId&&n.at===e.at&&n.side===e.side);if(e.span)e.x=0;else if(ocPd)e.x=ocPd.x;else{let off='],
  ['aD=[`lite-uhd7`,`lite-uhd3`,`lite-uhd2`,`lite-hd4`]', 'aD=[`lite-hd4`]'],
  ['so 4 is read here as HD4. To confirm.`', 'so 4 is read here as HD4. On 1 Jan 2027 the owner confirmed that every Lite UHD is the two-bay rack, so this drawing is listed for HD4 only.`'],
  ['name:`Lite-BMD UHD3 · two-bay rack, front`,kitIds:[`lite-uhd3`]', 'name:`Lite-BMD UHD · two-bay rack, front`,kitIds:[`lite-uhd7`,`lite-uhd3`,`lite-uhd2`]'],
  ['Which drawing is current is not confirmed. The two dark', 'Supplied as UHD3; on 1 Jan 2027 the owner confirmed it for every Lite UHD, with a 12G Videohub 40×40, a 2 RU ATEM Constellation 8K, the rear power, network and patch panels in the left bay, and CCU 5–8 in the right bay when needed. The two dark'],
]);
