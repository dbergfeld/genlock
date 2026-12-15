#!/usr/bin/env node
// Screen tidy-ups applied to GENLOCK's compiled bundle (app.js), the same way apply-hooks.mjs works:
// each entry is an exact-anchor replacement that must match exactly once and leaves a /*glu:<name>*/
// marker, so running the script again is a no-op. Run after apply-hooks.mjs:
//   node tools/apply-ui.mjs [path/to/app.js]
//
// Home (2026-12-15): explanatory text moves behind small "?" buttons, "Needs a look" and
// "Next actions" fold to one line of counts, readiness notes become hover text.

import { readFileSync, writeFileSync } from 'node:fs';

const appPath = process.argv[2] ?? new URL('../app.js', import.meta.url).pathname;
const B = '`';

const CSS = [
  '.octip{position:relative;display:inline-block;vertical-align:middle;pointer-events:auto}',
  '.octip>summary{list-style:none;cursor:pointer;width:28px;height:28px;border-radius:50%;border:1px solid var(--color-control);display:inline-grid;place-items:center;font:600 12px var(--font-body);color:var(--color-text-muted);background:var(--color-bg-deep);user-select:none}',
  '.octip>summary::-webkit-details-marker{display:none}',
  '.octip>summary:hover{color:var(--color-text);border-color:var(--color-control-strong)}',
  '.octip[open]>summary{color:var(--color-text);border-color:var(--color-focus)}',
  '.octip-body{position:absolute;z-index:40;top:calc(100% + 6px);left:0;width:max-content;max-width:min(320px,80vw);padding:10px 12px;border:1px solid var(--color-border-strong);border-radius:10px;background:var(--color-panel-raised);color:var(--color-text-soft);font:400 12.5px/1.45 var(--font-body);text-transform:none;letter-spacing:0;box-shadow:0 10px 28px #000a;white-space:normal}',
  '.octip-up .octip-body{top:auto;bottom:calc(100% + 6px)}',
  '.octip-end .octip-body{left:auto;right:0}',
  '.octip-body p{margin:0}.octip-body p+p{margin-top:6px}',
  '.octog{display:flex;align-items:center;flex-wrap:wrap;gap:6px 14px;width:100%;min-height:36px;padding:4px 0;background:none;border:0;color:inherit;font:inherit;text-align:left;cursor:pointer}',
  '.octog:hover .octog-c{color:var(--color-text)}',
  '.octog-c{margin-left:auto;font:500 11.5px var(--font-body);letter-spacing:0;text-transform:none;color:var(--color-text-muted)}',
  '.ocsev{display:inline-flex;align-items:center;gap:6px;font:400 12px var(--font-body);letter-spacing:0;text-transform:none;color:var(--color-text-soft)}',
  '.ocsev:before{content:"";width:8px;height:8px;border-radius:50%;background:var(--status-info)}',
  '.ocsev[data-sev=fail]:before{background:var(--status-fail)}.ocsev[data-sev=warn]:before{background:var(--status-marginal)}',
  '.ocsec-h{display:flex;align-items:center;gap:8px;min-width:0}',
  '.ochr-h .octog{font:inherit}',
  '.octog{text-transform:inherit;letter-spacing:inherit}',
  '[class*=_secHead_]{flex-wrap:wrap;row-gap:6px}',
].join('');

const TIP =
  `function OcTip({label,up,end,children}){let h=_a.createElement;return h(${B}details${B},{className:${B}octip${B}+(up?${B} octip-up${B}:${B}${B})+(end?${B} octip-end${B}:${B}${B})},h(${B}summary${B},{"aria-label":label||${B}About this${B},title:label||${B}About this${B}},${B}?${B}),h(${B}div${B},{className:${B}octip-body${B}},children))}` +
  `(()=>{try{if(document.getElementById(${B}oc-tidy-css${B}))return;let s=document.createElement(${B}style${B});s.id=${B}oc-tidy-css${B};s.textContent=${JSON.stringify(CSS)};document.head.appendChild(s);` +
  `document.addEventListener(${B}click${B},e=>{document.querySelectorAll(${B}details.octip[open]${B}).forEach(d=>{d.contains(e.target)||d.removeAttribute(${B}open${B})})});` +
  `document.addEventListener(${B}keydown${B},e=>{e.key===${B}Escape${B}&&document.querySelectorAll(${B}details.octip[open]${B}).forEach(d=>d.removeAttribute(${B}open${B}))})}catch(e){}})();`;

const UI = [
  {
    // shared "?" popover and the CSS for everything below
    name: 'tip',
    find: 'function ocNavAreas(){',
    replace: `/*glu:tip*/${TIP}function ocNavAreas(){`,
  },
  {
    // Home stage: the scroll/swipe hint sits behind a "?" next to the section count
    name: 'stage-hint',
    find: `(0,k.jsx)(${B}p${B},{id:${B}stage-hint${B},className:gy.hint,children:${B}Scroll, swipe or use ← → to choose a section. Press its light again to open it.${B}})`,
    replace: `/*glu:stage-hint*/_a.createElement(OcTip,{label:${B}How to use this view${B},up:!0},(0,k.jsx)(${B}p${B},{id:${B}stage-hint${B},children:${B}Scroll, swipe or use ← → to choose a section. Press its light again to open it.${B}}))`,
  },
  {
    // Home section card: the one-line description moves into a "?" beside the section name
    name: 'sec-blurb-tip',
    find: `(0,k.jsx)(${B}h3${B},{children:t.name})`,
    replace: `/*glu:sec-blurb-tip*/(0,k.jsx)(${B}h3${B},{className:${B}ocsec-h${B},children:[t.name,c&&_a.createElement(OcTip,{key:${B}tip${B},label:${B}About ${B}+t.name},(0,k.jsx)(${B}p${B},{children:c}))]})`,
  },
  {
    name: 'sec-blurb-off',
    find: `c&&(0,k.jsx)(${B}p${B},{className:hy.secBlurb,children:c})`,
    replace: `/*glu:sec-blurb-off*/null`,
  },
  {
    // Home section card: "Needs a look" folds to one line of counts by severity
    name: 'needs-fold',
    find: `function OcSecAttn({items}){let[all,setAll]=_a.useState(!1),N=6,L=all?items:items.slice(0,N),h=_a.createElement;`,
    replace: `function OcSecAttn({items}){/*glu:needs-fold*/let[all,setAll]=_a.useState(!1),[op,setOp]=_a.useState(!1),N=6,L=all?items:items.slice(0,N),h=_a.createElement,sev=[[${B}fail${B},${B}critical${B}],[${B}warn${B},${B}warning${B}],[${B}info${B},${B}info${B}]].map(([s,l])=>[s,items.filter(x=>x.severity===s).length,l]).filter(x=>x[1]);`,
  },
  {
    name: 'needs-fold-body',
    find: `return h(${B}div${B},{className:${B}ocsa${B}},h(${B}h4${B},{className:${B}cap ocsa-h${B}},${B}Needs a look · \${items.length}${B}),h(${B}ul${B},{className:${B}\${ab.attnList} ocsa-list${B}},L.map(x=>h(Sb,{key:x.id,item:x}))),items.length>N&&`,
    replace: `/*glu:needs-fold-body*/return h(${B}div${B},{className:${B}ocsa${B}},h(${B}h4${B},{className:${B}cap ocsa-h${B}},h(${B}button${B},{type:${B}button${B},className:${B}octog${B},"aria-expanded":op,onClick:()=>setOp(!op)},h(${B}span${B},null,${B}Needs a look · \${items.length}${B}),sev.map(([s,n,l])=>h(${B}span${B},{key:s,className:${B}ocsev${B},"data-sev":s},${B}\${n} \${l}\${n===1||l===${B}info${B}?${B}${B}:${B}s${B}}${B})),h(${B}span${B},{className:${B}octog-c${B}},op?${B}Hide ▴${B}:${B}Show all ▾${B}))),op&&h(${B}ul${B},{className:${B}\${ab.attnList} ocsa-list${B}},L.map(x=>h(Sb,{key:x.id,item:x}))),op&&items.length>N&&`,
  },
  {
    // Home › Screens in this show: the counting notes go behind one "?"
    name: 'screens-note',
    find: `osH(${B}span${B},{className:${B}ocq-dim${B}},${B}Counts on each row are for that screen only. Pick a screen and the tab to open.${B}),`,
    replace: `/*glu:screens-note*/osH(OcTip,{label:${B}How these counts work${B}},osH(${B}p${B},null,${B}Counts on each row are for that screen only. Pick a screen and the tab to open.${B}),L.length>1&&nOpen>0&&osH(${B}p${B},null,${B}The Screens card counts \${nOpen} open item\${nOpen===1?${B}${B}:${B}s${B}} once each across all screens. An item linked to several screens appears on each of their rows, so the rows can add up to more.${B})),`,
  },
  {
    name: 'screens-foot-off',
    find: `L.length>1&&nOpen>0&&osH(${B}p${B},{className:${B}ochs-foot${B}},${B}The Screens card above counts \${nOpen} open item\${nOpen===1?${B}${B}:${B}s${B}} once each across all screens. An item linked to several screens appears on each of their rows, so the rows can add up to more.${B})`,
    replace: `/*glu:screens-foot-off*/null`,
  },
  {
    // Readiness tiles: the grey explanation under each tile becomes hover text
    name: 'ready-note',
    find: `oclH(${B}small${B},{className:${B}ocrd-n${B}},x.note)`,
    replace: `/*glu:ready-note*/null`,
  },
  {
    name: 'ready-note-title',
    find: `"data-k":k,"data-ok":x.ok||void 0,"data-focus":focus===k||void 0},`,
    replace: `"data-k":k,"data-ok":x.ok||void 0,"data-focus":focus===k||void 0,/*glu:ready-note-title*/title:x.note||void 0},`,
  },
  {
    // Next actions repeats Top issues, so it starts folded; "All N checks" opens it
    name: 'actions-fold',
    find: `I=useOcIssues(),[all,setAll]=_a.useState(!1),pct=D.planReadiness?.pct??0,`,
    replace: `I=useOcIssues(),[all,setAll]=_a.useState(!1),/*glu:actions-fold*/[op,setOp]=_a.useState(!1),pct=D.planReadiness?.pct??0,`,
  },
  {
    name: 'actions-fold-body',
    find: `oclH(${B}h3${B},{className:${B}ochr-h${B}},${B}Next actions${B}),L.length?oclH(${B}ul${B},{className:${B}ochr-list${B}},N.map(it=>oclH(OcIssueLi,{key:it.id,it}))):oclH(${B}p${B},{className:${B}ocl-ok${B}},${B}Nothing to do: planning checks pass and nothing blocks the crew handoff.${B}),
    L.length>8&&oclH(`,
    replace: `/*glu:actions-fold-body*/(_a.useEffect(()=>{let f=()=>setOp(!0);window.addEventListener(${B}oc-open-actions${B},f);return()=>window.removeEventListener(${B}oc-open-actions${B},f)},[]),null),oclH(${B}h3${B},{className:${B}ochr-h${B}},L.length?oclH(${B}button${B},{type:${B}button${B},className:${B}octog${B},"aria-expanded":op,onClick:()=>setOp(!op)},${B}Next actions · \${L.length}${B},oclH(${B}span${B},{className:${B}octog-c${B}},op?${B}Hide ▴${B}:${B}Show all ▾${B})):${B}Next actions${B}),L.length?(op&&oclH(${B}ul${B},{className:${B}ochr-list${B}},N.map(it=>oclH(OcIssueLi,{key:it.id,it})))):oclH(${B}p${B},{className:${B}ocl-ok${B}},${B}Nothing to do: planning checks pass and nothing blocks the crew handoff.${B}),
    op&&L.length>8&&oclH(`,
  },
  {
    name: 'actions-link',
    find: `onClick:e=>{e.preventDefault();document.querySelector(${B}.ochr${B})?.scrollIntoView({block:${B}start${B}})}},${B}All \${I.length} checks ↓${B})`,
    replace: `onClick:e=>{e.preventDefault();/*glu:actions-link*/window.dispatchEvent(new Event(${B}oc-open-actions${B}));setTimeout(()=>document.querySelector(${B}.ochr${B})?.scrollIntoView({block:${B}start${B}}),60)}},${B}All \${I.length} checks ↓${B})`,
  },
];

export { UI };

let src = readFileSync(appPath, 'utf8');
let changed = 0;
for (const u of UI) {
  if (src.includes(`/*glu:${u.name}*/`)) { console.log(`= ${u.name} (already applied)`); continue; }
  const n = src.split(u.find).length - 1;
  if (n !== 1) { console.error(`! ${u.name}: anchor found ${n} times, expected 1`); process.exit(1); }
  src = src.replace(u.find, () => u.replace);
  changed++;
  console.log(`+ ${u.name}`);
}
if (changed) writeFileSync(appPath, src);
console.log(`${changed} change${changed === 1 ? '' : 's'} applied to ${appPath}`);
