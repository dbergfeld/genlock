// Double-wide racks in the live app's production layer: [anchor, replacement] pairs for patch-live.mjs.
// The Rack Builder (app.js) already has them: rack.bays === 2, device.rack.bay 0 | 1 or device.rack.span, panel.bay.
// A bay is counted from the left of the face the unit is mounted on, so it is mirrored when seen from the other face.
const HELPERS = `  var rackBays = (r) => r?.bays === 2 ? 2 : 1;
  /** The bays a unit takes, counted from the left of \`face\` (default: the face it is mounted on). */
  function bayCols(file, d, face) {
    if (rackBays(file.racks?.[d.rack?.rackId]) === 1) return [0];
    if (d.rack.span) return [0, 1];
    const b = +(d.rack.bay ?? file.patchPanels?.[d.eng?.panelId]?.bay ?? 0) ? 1 : 0;
    return [face && face !== (d.rack.side ?? "front") ? 1 - b : b];
  }
  var bayText = (file, d) => rackBays(file.racks?.[d.rack?.rackId]) === 1 ? "" : d.rack.span ? " \\xB7 both bays" : bayCols(file, d)[0] ? " \\xB7 right bay" : " \\xB7 left bay";
  globalThis.__glBays = { bayCols, bayText }; // for the parts of the bundle outside this scope
  /** Rack units used on one face, over all bays. */
  var usedRU = (file, rackId, side) => new Set(occupancy(file, rackId).filter((o) => o.side === side).map((o) => o.u + "|" + o.bay)).size;
  /** The bay with room for a unit, the preferred one first; null when neither has. */
  function freeBay(file, rackId, ru, n, side, ignoreId = null, prefer = 0) {
    return [prefer, 1 - prefer].find((b) => !fits(file, rackId, ru, n, side, ignoreId, [b])) ?? null;
  }
`;
const used = 'new Set(O.filter((o) => o.side === "front").map((o) => o.u)).size';

export const BAYS = [
  ['  function occupancy(file, rackId) {\n', `${HELPERS}  function occupancy(file, rackId) {\n`],
  [`        out.push({ u, side: d.rack.side ?? "front", deviceId: d.id });
        if (depthFull) out.push({ u, side: (d.rack.side ?? "front") === "front" ? "rear" : "front", deviceId: d.id, depth: true });`,
  `        const side = d.rack.side ?? "front", other = side === "front" ? "rear" : "front";
        for (const bay of bayCols(file, d)) out.push({ u, side, bay, deviceId: d.id });
        if (depthFull) for (const bay of bayCols(file, d, other)) out.push({ u, side: other, bay, deviceId: d.id, depth: true });`],
  ['  function fits(file, rackId, ru, n, side, ignoreId = null) {', '  function fits(file, rackId, ru, n, side, ignoreId = null, cols = null) {'],
  ['    const occ = occupancy(file, rackId).filter((o) => o.deviceId !== ignoreId && o.side === side);\n    const hit =', `    if (rackBays(r) === 2 && !cols) {
      const in0 = fits(file, rackId, ru, n, side, ignoreId, [0]);
      return in0 && fits(file, rackId, ru, n, side, ignoreId, [1]) ? in0 : null;
    }
    const occ = occupancy(file, rackId).filter((o) => o.deviceId !== ignoreId && o.side === side && (!cols || cols.includes(o.bay)));
    const hit =`],
  ['      dev.rack = { rackId, ru: at, side };\n', '      dev.rack = { rackId, ru: at, side, ...rackBays(file.racks[rackId]) === 2 ? { bay: freeBay(file, rackId, at, n, side, id) } : {} };\n'],
  [`    const err = fits(file, target, ru, span(file, d), s, deviceId);
    if (err) return { error: err };
    d.rack = { rackId: target, ru, side: s };`, `    const wide = rackBays(file.racks?.[target]) === 2, n = span(file, d), both = wide && !!d.rack?.span;
    const err = fits(file, target, ru, n, s, deviceId, both ? [0, 1] : null);
    if (err) return { error: err };
    const at = wide && !both ? freeBay(file, target, ru, n, s, deviceId, d.rack?.rackId === target ? bayCols(file, d, s)[0] : 0) : null;
    d.rack = { rackId: target, ru, side: s, ...both ? { span: true } : wide ? { bay: at } : {} };
    const pp = file.patchPanels?.[d.eng?.panelId];
    if (pp && wide && !both) pp.bay = at;`],
  ['        if (at != null) dev.rack = { rackId, ru: at, side: "front" };', '        if (at != null) dev.rack = { rackId, ru: at, side: "front", ...rackBays(file.racks[rackId]) === 2 ? { bay: freeBay(file, rackId, at, n, "front", id) } : {} };'],
  // patch panels: into whichever bay has room
  ['    const pos = at ?? ru;\n', '    const pos = at ?? ru;\n    const bay = rackBays(rack) === 2 ? { bay: freeBay(file, rackId, pos, ru, side) ?? 0 } : {};\n'],
  ['rack: { rackId, ru: pos, side }, eng: { panelId }, links: [] };', 'rack: { rackId, ru: pos, side, ...bay }, eng: { panelId }, links: [] };'],
  ['      id: panelId,\n      rackId,\n      ru,\n      at: pos,\n', '      id: panelId,\n      rackId,\n      ...bay,\n      ru,\n      at: pos,\n'],
  // templates and packages
  ['rack: { ru: r.ru, caseProfile: r.caseProfile ?? "", zone: r.zone ?? "" }, profiles, devices: clone2(devs)', 'rack: { ru: r.ru, ...r.bays === 2 ? { bays: 2 } : {}, caseProfile: r.caseProfile ?? "", zone: r.zone ?? "" }, profiles, devices: clone2(devs)'],
  ['caseProfile: tpl.rack.caseProfile });\n    if (made.error) return made;\n', 'caseProfile: tpl.rack.caseProfile });\n    if (made.error) return made;\n    if (tpl.rack.bays === 2) file.racks[made.id].bays = 2;\n'],
  // checks
  [`          const k = \`\${side}|\${u}\`;
          if (occ.has(k) && occ.get(k) !== d.id) out.push(F("overlap", "blocking", \`\${rackCode(r)} U\${u}: \${file.devices[occ.get(k)].label} and \${d.label} overlap\`, \`Both are mounted \${side} at U\${u}.\`, "Move one of them.", { rack: r.id, device: d.id, key: \`\${r.id}\${u}\${side}\` }));
          occ.set(k, d.id);`, `          let said = false;
          for (const bay of bayCols(file, d)) {
            const k = \`\${side}|\${u}|\${bay}\`;
            if (!said && occ.has(k) && occ.get(k) !== d.id) {
              said = true;
              out.push(F("overlap", "blocking", \`\${rackCode(r)} U\${u}: \${file.devices[occ.get(k)].label} and \${d.label} overlap\`, \`Both are mounted \${side} at U\${u}\${bayText(file, d)}.\`, "Move one of them.", { rack: r.id, device: d.id, key: \`\${r.id}\${u}\${side}\${bay || ""}\` }));
            }
            occ.set(k, d.id);
          }`],
  ['const k = `${o.u}|${o.side}`; if (seen.has(k)', 'const k = `${o.u}|${o.side}|${o.bay}`; if (seen.has(k)'],
  [`				for (let u = d.rack.ru; u < d.rack.ru + n; u++) {
					const k = \`\${side}|\${u}\`;`, `				for (let u = d.rack.ru; u < d.rack.ru + n; u++) for (const bay of globalThis.__glBays.bayCols(file, d)) {
					const k = \`\${side}|\${u}|\${bay}\`;`],
  ['f.links.key === `${g.rackId}${u}${g.side}`)', '[`${g.rackId}${u}${g.side}`, `${g.rackId}${u}${g.side}1`].includes(f.links.key))'],
  // free rack units
  ['free = (+rk.ru || 0) - new Set(racks_exports.occupancy(f, rackId).filter((o) => o.side === "front").map((o) => o.u)).size;', 'free = (+rk.ru || 0) * rackBays(rk) - usedRU(f, rackId, "front");'],
  [`try { O = racks_exports.occupancy()(f, r.id); } catch { try { O = occupancy(f, r.id); } catch {} } const used = ${used}; return { key: r.id, name: r.name ?? r.id,`, 'try { O = occupancy(f, r.id); } catch {} const used = usedRU(f, r.id, "front"); if (rackBays(r) === 2) r = { ...r, ru: (+r.ru || 0) * 2 }; return { key: r.id, name: r.name ?? r.id,'],
  [`const used = ${used}, W = rackWeight(f, r.id)`, 'const used = usedRU(f, r.id, "front"), W = rackWeight(f, r.id)'],
  ['freeRU: [r.ru != null ? r.ru - used : null, "RU"]', 'freeRU: [r.ru != null ? r.ru * rackBays(r) - used : null, "RU"]'],
  ['    const occ = racks_exports.occupancy(f, r.id);\n    const front = new Set(occ.filter((o) => o.side === "front").map((o) => o.u)).size, rear = new Set(occ.filter((o) => o.side === "rear").map((o) => o.u)).size;', '    const front = usedRU(f, r.id, "front"), rear = usedRU(f, r.id, "rear"), cap = (+r.ru || 0) * rackBays(r);'],
  ['freeFront: Math.max(0, (+r.ru || 0) - front), freeRear: Math.max(0, (+r.ru || 0) - rear)', 'freeFront: Math.max(0, cap - front), freeRear: Math.max(0, cap - rear)'],
  ['h("td", null, `${r.ru ?? "\\u2014"} RU`, r.caseProfile', 'h("td", null, `${r.ru ?? "\\u2014"} RU${rackBays(r) === 2 ? " \\u00D7 2 bays" : ""}`, r.caseProfile'],
  ['new Set(occ.map((o) => `${o.side}${o.u}`)).size', 'new Set(occ.map((o) => `${o.side}${o.u}|${o.bay}`)).size'],
  ['`${used} of ${rack.ru * 2} (front + rear)`', '`${used} of ${rack.ru * 2 * rackBays(rack)} (front + rear${rackBays(rack) === 2 ? ", both bays" : ""})`'],
  // lists
  ['h("td", null, d.rack.ru), h("td", null, d.rack.side ?? "front"), h("td", null, d.label)', 'h("td", null, d.rack.ru), h("td", null, `${d.rack.side ?? "front"}${bayText(f, d)}`), h("td", null, d.label)'],
  ['${d.rack.side === "rear" ? " rear" : ""}` : "Not in a rack"', '${d.rack.side === "rear" ? " rear" : ""}${bayText(f, d)}` : "Not in a rack"'],
  ['\t\t\t\t\tstr$1(d.rack.side ?? "front"),\n\t\t\t\t\tstr$1(d.label)', '\t\t\t\t\tstr$1(`${d.rack.side ?? "front"}${globalThis.__glBays.bayText(f, d)}`),\n\t\t\t\t\tstr$1(d.label)'],
  // printed elevation
  ['    const W = 460;\n    const H = rack.ru * U2;\n', '    const BW = 460, W = BW * rackBays(rack);\n    const H = rack.ru * U2;\n'],
  ['      const blk = occ.find((o) => o.u === u);\n      if (blk) s += `<text x="40"', '      for (const blk of occ.filter((o) => o.u === u)) s += `<text x="${40 + blk.bay * BW}"'],
  ['      s += `<rect x="36" y="${y + 1}" width="${W - 4}"', '      const cols = bayCols(file, d), x0 = cols[0] * BW, w = BW * cols.length;\n      s += `<rect x="${36 + x0}" y="${y + 1}" width="${w - 4}"'],
  ['      s += `<text x="44" y="${y + 15}" font-size="11" font-weight="600">${xmlEsc(d.label)}</text><text x="${W + 26}"', '      s += `<text x="${44 + x0}" y="${y + 15}" font-size="11" font-weight="600">${xmlEsc(d.label)}</text><text x="${x0 + w + 26}"'],
  // elevation on screen
  ['    const W = 420;\n    const yOf = (u, n) => H - (u + n - 1) * U;', '    const BW = 420, W = BW * rackBays(rack);\n    const yOf = (u, n) => H - (u + n - 1) * U;'],
  ['            const blocked = occ.find((o) => o.u === u && o.side === side);\n            return h(\n              "g",\n              { key: u, ', '            return Array.from({ length: rackBays(rack) }, (_2, b) => {\n            const blocked = occ.find((o) => o.u === u && o.side === side && o.bay === b);\n            return h(\n              "g",\n              { key: `${u}-${b}`, '],
  ['onDrop: () => drop(u) },\n              h("rect", { x: 30, y, width: W,', 'onDrop: () => drop(u, b) },\n              h("rect", { x: 30 + b * BW, y, width: BW,'],
  ['              h("text", { x: 24, y: y + U * 0.68, className: "gle-un", textAnchor: "end" }, u),\n              blocked?.depth && h("text", { x: 36,', '              b === 0 && h("text", { x: 24, y: y + U * 0.68, className: "gle-un", textAnchor: "end" }, u),\n              blocked?.depth && h("text", { x: 36 + b * BW,'],
  ['(full depth)`)\n            );\n          }),', '(full depth)`)\n            );\n            });\n          }),'],
  ['    const drop = (u) => {\n      if (!drag) return;\n', '    const drop = (u, bay) => {\n      if (!drag) return;\n'],
  ['(x2) => eng_exports.racks.moveInRack(x2, drag, { ru: u, side }), ["racks", "binder"]);\n      if (r.ok && r.result?.error) toast(r.result.error, true);\n      setDrag(null);', `(x2) => {
        const d = x2.devices[drag];
        if (rackBays(x2.racks[rack.id]) === 2 && !d.rack.span) {
          const err = eng_exports.racks.fits(x2, rack.id, u, eng_exports.racks.span(x2, d), side, drag, [bay]);
          if (err) return { error: err };
          d.rack = { ...d.rack, side, bay };
        }
        return eng_exports.racks.moveInRack(x2, drag, { ru: u, side });
      }, ["racks", "binder"]);
      if (r.ok && r.result?.error) toast(r.result.error, true);
      setDrag(null);`],
  ['            const isPanel2 = !!d.eng?.panelId;\n            return h(\n              "g",\n              { key: d.id, className: "gle-dev",', '            const isPanel2 = !!d.eng?.panelId;\n            const cols = bayCols(f, d), x0 = cols[0] * BW, w = BW * cols.length;\n            return h(\n              "g",\n              { key: d.id, className: "gle-dev",'],
  ['h("rect", { x: 32, y: y + 1, width: W - 4, height: n * U - 2', 'h("rect", { x: 32 + x0, y: y + 1, width: w - 4, height: n * U - 2'],
  ['h("text", { x: 40, y: y + 15, className: "gle-devname" }', 'h("text", { x: 40 + x0, y: y + 15, className: "gle-devname" }'],
  ['h("text", { x: W + 22, y: y + 15, className: "gle-faint", textAnchor: "end" }, `${p?.name', 'h("text", { x: x0 + w + 22, y: y + 15, className: "gle-faint", textAnchor: "end" }, `${p?.name'],
  ['h("rect", { x: 40 + i * 9.6, y: y + n * U - 10,', 'h("rect", { x: 40 + x0 + i * 9.6, y: y + n * U - 10,'],
  // faces & cables (the first is an older crash: Array.from passes no third argument)
  ['(_, i, A) => {\n              const ring = i < 6 ? 0.25 : 0.52;\n              const n = i < 6 ? 6 : A.length - 6;', '(_, i) => {\n              const ring = i < 6 ? 0.25 : 0.52;\n              const n = i < 6 ? 6 : (fam === "Socapex" ? 19 : 12) - 6;'],
  ['        const u = { device: d, n, y, h: n * RU_IN, mount, seenFromBack: mount !== side };', '        const cols = bayCols(file, d, side);\n        const u = { device: d, n, x: cols[0] * RACK_W_IN, w: cols.length * RACK_W_IN, y, h: n * RU_IN, mount, seenFromBack: mount !== side };'],
  ['{ ...j, ax: j.x, ay: y + j.y, unit: u }', '{ ...j, ax: u.x + j.x, ay: y + j.y, unit: u }'],
  ['        const W = P().RACK_W_IN;\n', '        const W = P().RACK_W_IN * rackBays(rack);\n'],
  ['      }, [f, rack.id, rack.ru, side]);\n    }\n    function cableShapes', '      }, [f, rack.id, rack.ru, rack.bays, side]);\n    }\n    function cableShapes'],
  ['Math.max(P().RAIL_IN + j.w / 2, d.end.x));', 'Math.max(P().RAIL_IN + j.w / 2, d.end.x - u.x));'],
  ['h("rect", { x: 0.02, y: u.y + 0.015, width: W - 0.04,', 'h("rect", { x: u.x + 0.02, y: u.y + 0.015, width: u.w - 0.04,'],
  ['...[0.31, W - 0.31].flatMap((x) =>', '...[u.x + 0.31, u.x + u.w - 0.31].flatMap((x) =>'],
  ['h("text", { x: 0.62, y: u.y + 0.27, className: "grf-name" }', 'h("text", { x: u.x + 0.62, y: u.y + 0.27, className: "grf-name" }'],
  ['h("text", { x: W - 0.62, y: u.y + 0.27, className: "grf-sub"', 'h("text", { x: u.x + u.w - 0.62, y: u.y + 0.27, className: "grf-sub"'],
];
