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
  // Venue view: scene pills in one row across the top, camera tools bottom-right, camera popover
  '@media (min-width:761px){.ocvl{flex-direction:row!important;flex-wrap:wrap;align-items:flex-start;height:auto!important;max-height:none!important;overflow:visible!important;top:12px!important;right:12px}',
  '.ocvl>.ocvcf{position:relative!important}.ocvl>.ocvcf[data-open]{min-height:0!important}',
  '.ocvl .ocvcf[data-open] .ocvcf-panel{position:absolute!important;top:38px;left:0;right:auto;bottom:auto;width:min(380px,calc(100vw - 48px))!important;max-height:min(60vh,520px)!important;overflow-y:auto!important;z-index:20;border:1px solid #3FBF7F66}',
  '[data-vmode] [class*=_roomBar_]{top:auto!important;bottom:10px;right:10px}}',
  '.occam>summary{width:auto;height:32px;border-radius:8px;padding:0 10px;gap:6px;display:inline-flex;align-items:center;font:500 12.5px var(--font-body);color:var(--color-text-soft);background:transparent}',
  '.occam .octip-body{width:300px;max-width:min(300px,86vw);display:flex;flex-direction:column;gap:12px;padding:14px}',
  '.occam h4{margin:0;font:600 14px var(--font-heading);color:var(--color-text);display:flex;align-items:center;gap:8px}',
  '.occam label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--color-text-muted)}',
  '.occam input[type=range]{width:100%;accent-color:var(--tool-venue)}',
  '.occam-ends{display:flex;justify-content:space-between;font-size:10.5px;color:var(--color-text-dim)}',
  '.occam-grid{display:grid;grid-template-columns:1fr auto auto;gap:6px 10px;align-items:center;font-size:12.5px;color:var(--color-text-soft)}',
  '.occam-grid small{font:500 10px var(--font-mono);letter-spacing:.06em;color:var(--color-text-dim);text-transform:uppercase}',
  '.occam-grid [data-on]{color:var(--tool-venue)}',
  '.occam-row{display:flex;gap:6px;align-items:flex-end;flex-wrap:wrap}',
  '.occam-row label{flex:1 1 70px}',
  '.occam input[type=number]{height:32px;padding:0 8px;border:1px solid var(--color-control);border-radius:8px;background:var(--color-bg-deep);color:var(--color-text);font:500 12.5px var(--font-mono);width:100%}',
  '.octip.occam .octip-body button{min-height:32px;min-width:32px;padding:0 10px;border:1px solid var(--color-control);border-radius:8px;background:transparent;color:var(--color-text-soft);font:500 12.5px var(--font-body);cursor:pointer}',
  '.octip.occam .octip-body button:hover{background:var(--color-hover);color:var(--color-text)}',
  '.octip.occam .octip-body button[aria-pressed=true]{border-color:var(--tool-venue);color:var(--tool-venue);background:color-mix(in srgb,var(--tool-venue) 12%,transparent)}',
  '.occam-pad{display:grid;grid-template-columns:repeat(3,32px);grid-template-rows:repeat(2,32px);gap:3px}',
  '.octip.occam .occam-pad button{padding:0}',
  '.octip.occam .octip-body .occam-fine{margin-left:auto;font:500 10.5px var(--font-mono)!important;min-height:26px!important}',
  '[data-vmode] div:has(>.oc-r3q){left:12px!important;right:auto!important;top:auto!important;bottom:30px!important;transform:none!important}',
  '.octog{text-transform:inherit;letter-spacing:inherit}',
  '[class*=_secHead_]{flex-wrap:wrap;row-gap:6px}',
].join('');

const TIP =
  `function OcTip({label,up,end,children}){let h=_a.createElement;return h(${B}details${B},{className:${B}octip${B}+(up?${B} octip-up${B}:${B}${B})+(end?${B} octip-end${B}:${B}${B})},h(${B}summary${B},{"aria-label":label||${B}About this${B},title:label||${B}About this${B}},${B}?${B}),h(${B}div${B},{className:${B}octip-body${B}},children))}` +
  `(()=>{try{if(document.getElementById(${B}oc-tidy-css${B}))return;let s=document.createElement(${B}style${B});s.id=${B}oc-tidy-css${B};s.textContent=${JSON.stringify(CSS)};document.head.appendChild(s);` +
  `document.addEventListener(${B}click${B},e=>{document.querySelectorAll(${B}details.octip[open]${B}).forEach(d=>{d.contains(e.target)||d.removeAttribute(${B}open${B})})});` +
  `document.addEventListener(${B}keydown${B},e=>{e.key===${B}Escape${B}&&document.querySelectorAll(${B}details.octip[open]${B}).forEach(d=>d.removeAttribute(${B}open${B}))})}catch(e){}})();`;

const CAM =
  `function ocViewSens(){try{return Math.max(.25,Math.min(2,+localStorage.getItem(${B}oc.view.sens${B})||1))}catch{return 1}}` +
  `window.ocViewK=()=>ocViewSens()*(window.__ocFine?.2:1);try{window.__ocLock=localStorage.getItem(${B}oc.view.lock${B})===${B}1${B}}catch{}` +
  `(()=>{let k=e=>{window.__ocShift=e.shiftKey;window.__ocFine=e.altKey},p=e=>{window.__ocShift=e.shiftKey;window.__ocFine=e.altKey};` +
  `document.addEventListener(${B}keydown${B},k,!0);document.addEventListener(${B}keyup${B},k,!0);document.addEventListener(${B}pointerdown${B},p,!0);document.addEventListener(${B}pointermove${B},p,!0);document.addEventListener(${B}wheel${B},p,{capture:!0,passive:!0});` +
  `window.addEventListener(${B}blur${B},()=>{window.__ocShift=!1;window.__ocFine=!1})})();` +
  `function OcCamPanel({cam,setCam}){let h=_a.createElement,[sens,setSens]=_a.useState(ocViewSens),[lock,setLock]=_a.useState(!!window.__ocLock),[fine,setFine]=_a.useState(!1),F=()=>fine||!!window.__ocShift,` +
  `wrap=v=>((v%360)+540)%360-180,` +
  `orbit=d=>setCam(c=>({...c,yaw:wrap(c.yaw+d*(F()?1:5))})),tilt=d=>setCam(c=>({...c,pitch:Math.max(4,Math.min(90,c.pitch+d*(F()?1:5)))})),` +
  `pan=(x,y)=>{let s=F()?12:60;setCam(c=>({...c,panX:c.panX+x*s,panY:c.panY+y*s}))},zoom=d=>setCam(c=>({...c,zoom:Math.max(.5,Math.min(8,c.zoom*(d>0?(F()?1.05:1.25):(F()?1/1.05:.8))))})),` +
  `B=(t,lab,fn)=>h(${B}button${B},{type:${B}button${B},"aria-label":lab,title:lab+${B} (Shift-click for a fine step)${B},onClick:fn},t),` +
  `num=(lab,v,set)=>h(${B}label${B},null,lab,h(${B}input${B},{type:${B}number${B},step:1,value:Math.round(v),onChange:e=>{let n=parseFloat(e.target.value);isFinite(n)&&set(n)}}));` +
  `return h(${B}details${B},{className:${B}octip occam octip-up octip-end${B},onKeyDown:e=>{e.key!==${B}Escape${B}&&e.stopPropagation()},onPointerDown:e=>e.stopPropagation(),onWheel:e=>e.stopPropagation()},` +
  `h(${B}summary${B},{"aria-label":${B}Camera controls${B},title:${B}Camera: sensitivity, fine steps, exact angle${B}},h(${B}svg${B},{width:15,height:15,viewBox:${B}0 0 24 24${B},fill:${B}none${B},stroke:${B}currentColor${B},strokeWidth:1.8,"aria-hidden":${B}true${B}},h(${B}path${B},{d:${B}M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1${B}}),h(${B}circle${B},{cx:15,cy:6,r:2}),h(${B}circle${B},{cx:9,cy:12,r:2}),h(${B}circle${B},{cx:17,cy:18,r:2})),${B}Camera${B}),` +
  `h(${B}div${B},{className:${B}octip-body${B}},` +
  `h(${B}h4${B},null,${B}Camera${B},h(${B}button${B},{type:${B}button${B},className:${B}occam-fine${B},"aria-pressed":fine,onClick:()=>setFine(!fine),title:${B}Fine steps for the buttons below (or hold Shift while clicking)${B}},${B}⇧ Fine${B})),` +
  `h(${B}label${B},null,h(${B}span${B},{style:{display:${B}flex${B},justifyContent:${B}space-between${B}}},${B}Drag and scroll sensitivity${B},h(${B}b${B},{className:${B}mono${B},style:{color:${B}var(--color-text)${B}}},sens.toFixed(2)+${B}×${B})),h(${B}input${B},{type:${B}range${B},min:.25,max:2,step:.05,value:sens,onChange:e=>{let v=+e.target.value;setSens(v);try{localStorage.setItem(${B}oc.view.sens${B},String(v))}catch{}}}),h(${B}span${B},{className:${B}occam-ends${B}},h(${B}span${B},null,${B}Precise${B}),h(${B}span${B},null,${B}Fast${B}))),` +
  `h(${B}div${B},{className:${B}occam-grid${B}},h(${B}small${B},null,${B}Step${B}),h(${B}small${B},null,${B}Normal${B}),h(${B}small${B},null,${B}⇧ Fine${B}),` +
  `[[${B}Orbit / tilt${B},${B}5°${B},${B}1°${B}],[${B}Pan${B},${B}60 px${B},${B}12 px${B}],[${B}Zoom${B},${B}25%${B},${B}5%${B}],[${B}Drag (hold Alt ⌥)${B},${B}1×${B},${B}0.2×${B}]].map(([a,b,c])=>[h(${B}span${B},{key:a},a),h(${B}span${B},{key:a+1,className:${B}mono${B},"data-on":!fine||void 0},b),h(${B}span${B},{key:a+2,className:${B}mono${B},"data-on":fine||void 0},c)])),` +
  `h(${B}div${B},{className:${B}occam-row${B}},B(${B}⟲${B},${B}Orbit left${B},()=>orbit(1)),B(${B}⟳${B},${B}Orbit right${B},()=>orbit(-1)),B(${B}▲${B},${B}Tilt up${B},()=>tilt(1)),B(${B}▼${B},${B}Tilt down${B},()=>tilt(-1)),B(${B}−${B},${B}Zoom out${B},()=>zoom(-1)),B(${B}+${B},${B}Zoom in${B},()=>zoom(1))),` +
  `h(${B}div${B},{className:${B}occam-row${B}},num(${B}Orbit (°)${B},cam.yaw,v=>setCam(c=>({...c,yaw:wrap(v)}))),num(${B}Tilt (°)${B},cam.pitch,v=>setCam(c=>({...c,pitch:Math.max(4,Math.min(90,v))}))),` +
  `h(${B}div${B},{className:${B}occam-pad${B},role:${B}group${B},"aria-label":${B}Pan${B}},h(${B}span${B}),B(${B}↑${B},${B}Pan up${B},()=>pan(0,1)),h(${B}span${B}),B(${B}←${B},${B}Pan left${B},()=>pan(1,0)),B(${B}↓${B},${B}Pan down${B},()=>pan(0,-1)),B(${B}→${B},${B}Pan right${B},()=>pan(-1,0)))),` +
  `h(${B}div${B},{className:${B}occam-row${B}},h(${B}button${B},{type:${B}button${B},"aria-pressed":lock,style:{flex:1},title:${B}Drag and scroll stop moving the camera; pieces can still be moved${B},onClick:()=>{let v=!lock;setLock(v);window.__ocLock=v;try{localStorage.setItem(${B}oc.view.lock${B},v?${B}1${B}:${B}0${B})}catch{}}},lock?${B}Camera locked${B}:${B}Lock camera${B}),` +
  `h(${B}button${B},{type:${B}button${B},style:{flex:1},onClick:()=>setCam(()=>({yaw:32,pitch:28,zoom:1,panX:0,panY:0}))},${B}Reset view${B}))))}`;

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
  {
    name: 'camera',
    find: 'function ocNavAreas(){',
    replace: `/*glu:camera*/${CAM}function ocNavAreas(){`,
  },
  {
    // orbit, pan and wheel zoom follow the sensitivity slider; Alt held = fine; camera lock stops them
    name: 'orbit-k',
    find: 'function eg(e,t,n){return{...e,yaw:',
    replace: 'function eg(e,t,n){/*glu:orbit-k*/if(window.__ocLock)return e;let ocK=window.ocViewK?.()??1;t*=ocK;n*=ocK;return{...e,yaw:',
  },
  {
    name: 'pan-k',
    find: 'sg=(e,t,n)=>({...e,panX:e.panX+t,panY:e.panY+n})',
    replace: 'sg=(e,t,n)=>/*glu:pan-k*/window.__ocLock?e:(k=>({...e,panX:e.panX+t*k,panY:e.panY+n*k}))(window.ocViewK?.()??1)',
  },
  {
    name: 'zoom-k',
    find: 'cg=(e,t)=>({...e,zoom:Math.max(.5,Math.min(8,e.zoom*Math.exp(-t*.0015)))})',
    replace: 'cg=(e,t)=>/*glu:zoom-k*/window.__ocLock?e:({...e,zoom:Math.max(.5,Math.min(8,e.zoom*Math.exp(-t*.0015*(window.ocViewK?.()??1))))})',
  },
  {
    name: 'venue-zoom-fine',
    find: `a(${B}−${B},${B}Zoom out${B},()=>n(.8),e.zoom<=Wx)`,
    replace: `/*glu:venue-zoom-fine*/a(${B}−${B},${B}Zoom out${B},()=>n(window.__ocShift?1/1.05:.8),e.zoom<=Wx)`,
  },
  {
    name: 'venue-zoom-fine2',
    find: `a(${B}+${B},${B}Zoom in${B},()=>n(1.25),e.zoom>=8)`,
    replace: `/*glu:venue-zoom-fine2*/a(${B}+${B},${B}Zoom in${B},()=>n(window.__ocShift?1.05:1.25),e.zoom>=8)`,
  },
  {
    // the four pan arrows move into the Camera popover with the sensitivity slider and exact angles
    name: 'venue-camera',
    find: `a(${B}←${B},${B}Pan left${B},()=>t(e=>({...e,panX:e.panX+IZ}))),a(${B}↑${B},${B}Pan up${B},()=>t(e=>({...e,panY:e.panY+IZ}))),a(${B}↓${B},${B}Pan down${B},()=>t(e=>({...e,panY:e.panY-IZ}))),a(${B}→${B},${B}Pan right${B},()=>t(e=>({...e,panX:e.panX-IZ}))),(0,FZ.jsx)(${B}span${B},{className:MZ.roomBarSep}),`,
    replace: `/*glu:venue-camera*/_a.createElement(OcCamPanel,{key:${B}occam${B},cam:e,setCam:t}),(0,FZ.jsx)(${B}span${B},{className:MZ.roomBarSep}),`,
  },
  {
    name: 'venue-help',
    find: `children:r?${B}Exit full screen${B}:${B}Full screen${B}})]})}function kne`,
    replace: `children:r?${B}Exit full screen${B}:${B}Full screen${B}}),/*glu:venue-help*/_a.createElement(OcTip,{key:${B}ochelp${B},label:${B}Mouse and keyboard${B},up:!0,end:!0},_a.createElement(${B}p${B},null,${B}Drag the room to orbit · Shift-drag to pan · scroll to zoom. Press H or choose Pan to pan with a plain drag.${B}),_a.createElement(${B}p${B},null,${B}Drag a piece to move it; arrows nudge it 1 ft (Shift 0.1), PgUp/PgDn height, R rotates.${B}),_a.createElement(${B}p${B},null,${B}Hold Alt (⌥) while dragging or scrolling for fine camera moves. Shift-click the camera buttons for fine steps.${B}))]})}function kne`,
  },
  {
    name: 'venue-hint-idle',
    find: `:${B}Select mode: drag a piece to move it, drag the room to orbit, Shift-drag to pan, scroll to zoom. Press H or choose Pan to pan with a plain drag.${B}`,
    replace: `:/*glu:venue-hint-idle*/${B}${B}`,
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
