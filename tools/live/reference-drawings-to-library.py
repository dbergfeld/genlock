"""Move the reference drawings from Screens > Support to the Equipment Library. usage: refdraw.py <live dir> <out dir>"""
import sys
src,dst=sys.argv[1:]
def rep(s,a,b):
    assert s.count(a)==1,(s.count(a),a[:110]); return s.replace(a,b)
a=open(src+'/app.js').read(); p=open(src+'/production.js').read()
a=rep(a,"kitUl(e.lines))))),\n   h(`section`,{className:`ocr2-ref`,\"aria-label\":`Reference drawings`},h(`h3`,{className:`ocr2-cap`},`Reference drawings`),h(OcGsBar,{d:t}),h(OcDollyBar,{d:t})))}","kitUl(e.lines))))))}\n/* the ROE reference drawings, shown in the Equipment Library */\nfunction OcRefDrawings(){let d={tile:null,wall:{},lib:!0};return(0,_a.createElement)(`div`,{className:`oc-refd`},(0,_a.createElement)(OcGsBar,{d}),(0,_a.createElement)(OcDollyBar,{d}))}")
a=rep(a,"{className:`oc-kitbar oc-dly`,open:vst||void 0}","{className:`oc-kitbar oc-dly`,open:vst||d.lib||void 0}")
a=rep(a,"get BuildBar(){","get RefDrawings(){return OcRefDrawings},get BuildBar(){")
p=rep(p,"    const setF = (p) => setFlt((s) => ({ ...s, ...p }));\n    const touch = (id) => { setSel(id); const r =","    const draws = flt.view === \"drawings\";\n    const setF = (p) => setFlt((s) => ({ ...s, ...s.view === \"drawings\" ? { view: \"all\" } : {}, ...p }));\n    const touch = (id) => { setSel(id); const r =")
p=rep(p,'placeholder: "Name, model, I-Code, alias\\u2026", onChange: (e) => setQ(e.target.value), "aria-label": "Search equipment"','placeholder: "Name, model, I-Code, alias\\u2026", onChange: (e) => { setQ(e.target.value); if (draws) setF({}); }, "aria-label": "Search equipment"')
p=rep(p,'["user", "Company-created"], ["archived", "Archived"]].map(([k, n]) => h("button", { key: k, type: "button", "aria-pressed": flt.view === k,','["user", "Company-created"], ["archived", "Archived"], ["drawings", "Reference drawings"]].map(([k, n]) => h("button", { key: k, type: "button", "aria-pressed": flt.view === k,')
p=rep(p,'    const main = F2(\n      h("div", { className: "rx-bar" }, h("b", null, `${rows.length} of ${live.length} models`)','    const Draw = draws ? A().RefDrawings : null;\n    const main = Draw ? h("section", { className: "rx-draw", "aria-label": "Reference drawings" }, h("style", null, ".rx-draw .oc-refd{display:flex;flex-direction:column;gap:10px}.rx-draw .oc-gs-grid,.rx-draw .oc-dly-row{grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}"), h("div", { className: "rx-bar" }, h("b", null, "Reference drawings")), h(Draw)) : F2(\n      h("div", { className: "rx-bar" }, h("b", null, `${rows.length} of ${live.length} models`)')
p=rep(p,'LAYER = "2.1.0-data.27"','LAYER = "2.1.0-data.28"')
p=rep(p,'  var CHANGELOG = [\n','  var CHANGELOG = [\n    { v: "2.1.0-data.28", date: "2027-01-02", notes: ["The ROE reference drawings (ground support hardware and transport dolly) moved from Screens, Support to the Equipment Library, under Lists, Reference drawings"] },\n')
open(dst+'/app.js','w').write(a);open(dst+'/production.js','w').write(p)
