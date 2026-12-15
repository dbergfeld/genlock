#!/usr/bin/env node
// Applies the modular-production hooks to GENLOCK's compiled bundle (app.js) and loader.
// Each hook is an exact-anchor replacement that must match exactly once, and carries a
// /*glp:<name>*/ marker so running the script again is a no-op. Point it at another copy of
// the bundle (e.g. a newer claude.ai artifact) with: node tools/apply-hooks.mjs path/to/app.js
//
// See docs/bundle-hooks.md for what each hook does and why.

import { readFileSync, writeFileSync } from 'node:fs';

const appPath = process.argv[2] ?? new URL('../app.js', import.meta.url).pathname;
const loaderPath = process.argv[3] ?? new URL('../gl-connect.js', import.meta.url).pathname;

const B = '`';
const HOOKS = [
  {
    name: 'prelude',
    find: 'function ocNavAreas(){',
    replace:
      `/*glp:prelude*/function glh(k,...a){let h=window.GLProd?.hooks?.[k];if(h)try{return h(...a)}catch(e){console.error(${B}GENLOCK production hook ${B}+k,e)}return a[a.length-1]}` +
      `window.__glApi={get React(){return _a},get store(){return O},get uiStore(){return py},get Link(){return ua},Ku:(...a)=>Ku(...a),useLocation:()=>dn(),addWall:()=>zz(),recalc:f=>Um(f),newId:()=>ws(),useDerived:()=>Fv(),derive:f=>qd(f),toolName:k=>dd[k]?.name??k};` +
      'function ocNavAreas(){',
  },
  {
    // the store accessor gl-connect.js uses for cloud sync; the claude.ai artifact build (v381) does not carry it
    name: 'glstore',
    find: 'window.__glApi={',
    replace: '/*glp:glstore*/window.__glStore=window.__glStore||(()=>O);window.__glApi={',
  },
  { name: 'ts', find: 'function TS(e,t){', replace: '/*glp:ts*/function TS(e,t){return glh("ts",TS0(e,t))}function TS0(e,t){' },
  { name: 'es', find: 'function ES(e,t,n){', replace: '/*glp:es*/function ES(e,t,n){return glh("es",ES0(e,t,n))}function ES0(e,t,n){' },
  { name: 'iv', find: 'function iv(e){', replace: '/*glp:iv*/function iv(e){return glh("iv",iv0(e))}function iv0(e){' },
  { name: 'qd', find: 'function qd(e){', replace: '/*glp:qd*/function qd(e){return glh("qd",e,qd0(e))}function qd0(e){' },
  {
    name: 'guide',
    find: 'function ocGuideIn(g,k){',
    replace: '/*glp:guide*/function ocGuideIn(g,k){return glh("guideIn",O.getState().file,k,ocGuideIn0(g,k))}function ocGuideIn0(g,k){',
  },
  {
    name: 'home-dashboard',
    find: `{className:${B}ocht${B},"aria-label":${B}Start work${B}},`,
    replace: `{className:${B}ocht${B},"aria-label":${B}Start work${B}},/*glp:home-dashboard*/window.GLProd?.ui?.Dashboard&&oclH(window.GLProd.ui.Dashboard,null),`,
  },
  {
    name: 'home-cards',
    find: 'OCHT_WS.map(',
    replace: `/*glp:home-cards*/OCHT_WS.filter(([k])=>glh("homeCard",f,k,!0)).map(`,
  },
  {
    name: 'menu-sub',
    find: 'function OcAppMenu(){let cur=ob(),',
    replace: 'function OcAppMenu(){/*glp:menu-sub*/O(e=>e.file.production?.departments);let cur=ob(),',
  },
  {
    name: 'menu-groups-open',
    find: `groups:[[${B}${B},items],[${B}Show file${B},`,
    replace: `groups:/*glp:menu-groups-open*/glh("menuGroups",O.getState().file,{items,k,lv,here},[[${B}${B},items],[${B}Show file${B},`,
  },
  {
    name: 'menu-groups-close',
    find: `act:()=>ocSfOpen(${B}import${B})}]]]}),_a.createElement(OcShowFileDlg`,
    replace: `act:()=>ocSfOpen(${B}import${B})}]]])/*glp:menu-groups-close*/}),_a.createElement(OcShowFileDlg`,
  },
  {
    name: 'navsplit',
    find: 'function ocNavSplit(tool,items){',
    replace: '/*glp:navsplit*/function ocNavSplit(tool,items){return glh("navSplit",O.getState().file,tool,items,ocNavSplit0(tool,items))}function ocNavSplit0(tool,items){',
  },
  {
    name: 'route-gate',
    find: `let c=(a.key===${B}led${B}?OcScreensRoute(o?.slug??${B}${B}):null)||Ure[${B}\${o?.src??a.key}/\${o?.slug??${B}${B}}${B}],`,
    replace: `let c=/*glp:route-gate*/glh("routeGate",a.key,o?.slug??${B}${B},o?.src??null,(a.key===${B}led${B}?OcScreensRoute(o?.slug??${B}${B}):null)||Ure[${B}\${o?.src??a.key}/\${o?.slug??${B}${B}}${B}]),`,
  },
  {
    name: 'newshow-scope',
    find: '_a.createElement(OcNewShowFrom,{l,u,cur:t,cls:kS.from})',
    replace: '/*glp:newshow-scope*/window.GLProd?.ui?.NewShowScope&&_a.createElement(window.GLProd.ui.NewShowScope,{l,u}),_a.createElement(OcNewShowFrom,{l,u,cur:t,cls:kS.from})',
  },
  {
    name: 'newshow-label',
    find: `children:${B}Create and open${B}`,
    replace: `children:/*glp:newshow-label*/glh("createLabel",l,${B}Create and open${B})`,
  },
  {
    name: 'newshow-after',
    find: 'a=await ocNewShowFile(l,t,r)}',
    replace: 'a=await ocNewShowFile(l,t,r);/*glp:newshow-after*/a=glh("afterNewShow",a,l,a)}',
  },
  {
    name: 'tool-entry',
    find: `{key:${B}planning${B},label:${B}PLANNING${B},name:${B}Planning & templates${B},color:${B}#A3D94A${B},railGroup:1,views:[]},`,
    replace: `{key:${B}planning${B},label:${B}PLANNING${B},name:${B}Planning & templates${B},color:${B}#A3D94A${B},railGroup:1,views:[]},/*glp:tool-entry*/{key:${B}production${B},label:${B}PRODUCTION${B},name:${B}Production${B},color:${B}#7FD6CF${B},railGroup:1,views:[]},`,
  },
  {
    name: 'tool-icon',
    find: `planning:[${B}M10 4h20v23H10z${B}`,
    replace: `/*glp:tool-icon*/production:[${B}M5 7h30v17H5z${B},${B}M10 12h8v7h-8zM22 12h8v7h-8z${B},${B}M15 3h10v4H15z${B}],planning:[${B}M10 4h20v23H10z${B}`,
  },
  {
    name: 'tool-name',
    find: `planning:${B}Planning & templates${B},led:${B}Screens${B}`,
    replace: `/*glp:tool-name*/production:${B}Production${B},planning:${B}Planning & templates${B},led:${B}Screens${B}`,
  },
  { name: 'tool-order', find: `ad=[${B}home${B},${B}led${B}`, replace: `ad=[${B}home${B},/*glp:tool-order*/${B}production${B},${B}led${B}` },
  {
    name: 'tool-views',
    find: 'cd={racks:[',
    replace: `cd={/*glp:tool-views*/production:window.GLProd?.ui?.views??[{id:${B}glp-overview${B},slug:${B}overview${B},name:${B}Overview${B},board:${B}${B},summary:${B}${B}}],racks:[`,
  },
  {
    name: 'tool-routes',
    find: '"planning/quote-inventory":',
    replace: `/*glp:tool-routes*/...Object.fromEntries((window.GLProd?.ui?.views??[]).map(v=>[${B}production/\${v.slug}${B},J9(async()=>({P:p=>_a.createElement(window.GLProd.ui.View,{...p,slug:v.slug})}),${B}P${B})])),"planning/quote-inventory":`,
  },
  // ---- engineering layer (2.0) ----
  { name: 'repair', find: 'function iv0(e){let t=e,', replace: 'function iv0(e){/*glp:repair*/e=glh("repair",e,e);let t=e,' },
  {
    name: 'rehydrate',
    find: 'partialize:e=>({file:e.file}),migrate:(e,t)=>{',
    replace: 'partialize:e=>({file:e.file}),/*glp:rehydrate*/merge:(p,c)=>{let x={...c,...(p||{})};try{p&&p.file&&(x.file=iv(p.file))}catch(err){console.error("GENLOCK: saved show could not be normalised on load",err)}return x},migrate:(e,t)=>{',
  },
  {
    name: 'crew-route',
    find: `{index:!0,element:(0,k.jsx)(Hb,{})},{path:${B}*${B},`,
    replace: `{index:!0,element:(0,k.jsx)(Hb,{})},/*glp:crew-route*/{path:${B}crew/*${B},element:_a.createElement(function GlCrewHost(){_a.useEffect(()=>{try{ocxvMount()}catch(err){console.error(err)}},[]);return _a.createElement(${B}div${B},{className:${B}glp-crew-host${B},role:${B}status${B}},${B}Crew View${B})})},{path:${B}*${B},`,
  },
  { name: 'pm-href', find: 'let pm=Ku(`guide`,`roles`)+`?as=pm`,k=ocvwKind();', replace: '/*glp:pm-href*/let pm=Ku(`production`,`pm`),k=ocvwKind();' },
  { name: 'pm-kind', find: 'if(/^\\/crew/.test(h))return`crew`;', replace: 'if(/^\\/crew/.test(h))return`crew`;/*glp:pm-kind*/if(/^\\/production\\/pm\\b/.test(h))return`pm`;' },
  {
    name: 'header-ready',
    find: '`${pct}%`,h(`span`,{className:`srOnly`},` of plan checklist done`)),',
    replace: '`Plan ${pct}%`,h(`span`,{className:`srOnly`},` of plan checklist done`)),/*glp:header-ready*/glh("headerReady",null),',
  },
  {
    name: 'api-eng',
    find: 'toolName:k=>dd[k]?.name??k};',
    replace: 'toolName:k=>dd[k]?.name??k,/*glp:api-eng*/createShow:async(info,build,label)=>{await jS();let f=TS(info,ws());if(build){let r=build(f);r&&(f=r)}f=iv(f);O.getState().openShow(f,label||`Create ${info.name}`);let o=await g_();o.shows[f.show.id]={file:O.getState().file,updatedAt:new Date().toISOString()};await __(o);return f.show.id},saveCurrent:()=>jS()};',
  },
  {
    name: 'api-eng2',
    find: 'saveCurrent:()=>jS()};',
    replace: 'saveCurrent:()=>jS(),/*glp:api-eng2*/listShows:async()=>{let o=await g_();return Object.entries(o.shows??{}).map(([id,v])=>({id,name:v.file?.show?.name??id,updatedAt:v.updatedAt,file:v.file}))},gearLibrary:()=>{try{return Array.isArray(fl)?fl:[]}catch{return[]}},venueTodo:()=>{try{return OcVenueTodo(O.getState().file)}catch{return[]}},venuePlace:items=>OcVenuePlace(items)};',
  },
  {
    // the Truck pack's own "Import planned cases" (ocTruckPlan) and re-pack, for the demo show
    name: 'api-eng3',
    find: 'venuePlace:items=>OcVenuePlace(items)};',
    replace: 'venuePlace:items=>OcVenuePlace(items),/*glp:api-eng3*/truckImport:()=>{let{adds}=ocTruckPlan(O.getState().file);if(!adds.length)return 0;O.getState().commit(`Import ${adds.length} piece(s) into the truck`,[`truck`,`binder`],e=>{for(let a of adds){let{imported,...c}=a;e.truck.cases.push({id:ws(),...c})}});return adds.length},repackTruck:(s,m)=>O.getState().repackTruck(s,m)};',
  },
  {
    // fold buttons on menu group headings (Production, Engineering, Show operations): ui/menufold.js
    name: 'menu-fold',
    find: 'groups.map(([g,L],gi)=>_a.createElement(`div`,{key:gi,className:`ocnm-grp`',
    replace: 'groups.map(([g,L,o],gi)=>/*glp:menu-fold*/o?.fold&&window.GLProd?.ui?.FoldGroup?_a.createElement(window.GLProd.ui.FoldGroup,{key:gi,g,L,menuId:id,close:()=>setOpen(!1)}):_a.createElement(`div`,{key:gi,className:`ocnm-grp`',
  },
  {
    // Trello shortcuts (ui/trello.js): the dialog host beside the GENLOCK menu, so it exists on every screen
    name: 'trello-host',
    find: '_a.createElement(OcShowFileDlg,null))}',
    replace: '_a.createElement(OcShowFileDlg,null),/*glp:trello-host*/glh("appMenuExtra",{issues:()=>{try{let f=O.getState().file;return ocShowIssues(f,qd(f))}catch{return[]}}},null))}',
  },
  {
    // a Trello button on every GENLOCK check (Home, Next actions, section strips, binder)
    name: 'issue-trello',
    find: 'oclH(ua,{to:h,className:`occk-fix`',
    replace: '/*glp:issue-trello*/glh("issueTrello",{it,why:(()=>{try{return ocCheckWhy(it)}catch{return``}})()},null),oclH(ua,{to:h,className:`occk-fix`',
  },
  {
    // the section bar's Trello button, beside Show Equipment
    name: 'secacts-trello',
    find: 'E(OcEqButton,null),',
    replace: 'E(OcEqButton,null),/*glp:secacts-trello*/glh("secActs",null),',
  },
  {
    // Venue: the "In the room" list sits at the top right of the view, with a wider pop-up (artifact comment)
    name: 'venue-room',
    find: ",_a.createElement(OcVenueFloat,{id:`room`,label:`In the room · ${n.pieces.length}`},(0,W.jsx)(NC,{title:`In the room · ${n.pieces.length}`,children:(0,W.jsx)(`ul`,{className:MZ.outline,children:n.pieces.map(e=>(0,W.jsx)(`li`,{children:(0,W.jsxs)(`button`,{type:`button`,\"aria-pressed\":a===e.id,onClick:()=>o(e.id),children:[(0,W.jsx)(`span`,{style:{background:Sg[e.kind]?.color},\"aria-hidden\":`true`}),(0,W.jsx)(`span`,{children:e.locked?`🔒 ${e.name}`:e.name}),(0,W.jsx)(`span`,{children:xg(e)})]})},e.id))})})),_a.createElement(OcVenueCableFloat,{file:e,Card:NC,cls:MZ})),",
    replace: ",_a.createElement(OcVenueCableFloat,{file:e,Card:NC,cls:MZ})),/*glp:venue-room*/_a.createElement(`div`,{key:`ocvr`,className:`ocvr`},_a.createElement(`style`,null,\".ocvr{position:absolute;top:60px;right:12px;z-index:6;display:flex;flex-direction:column;align-items:flex-end;max-width:calc(100% - 24px);max-height:calc(100% - 72px);pointer-events:none}.ocvr>*{pointer-events:auto}.ocvr .ocvcf{position:static;display:flex;flex-direction:column;align-items:flex-end;max-width:100%;max-height:100%}.ocvr .ocvcf[data-open] .ocvcf-panel,.ocvr .ocvcf-panel{width:min(500px,calc(100vw - 48px));max-height:calc(100vh - 240px);overflow-y:auto}@media (width<=720px){.ocvr .ocvcf[data-open] .ocvcf-panel{position:fixed;left:8px;right:8px;bottom:8px;width:auto;max-height:52vh;z-index:900;border:1px solid #3FBF7F66}}\"),_a.createElement(OcVenueFloat,{id:`room`,label:`In the room · ${n.pieces.length}`},(0,W.jsx)(NC,{title:`In the room · ${n.pieces.length}`,children:(0,W.jsx)(`ul`,{className:MZ.outline,children:n.pieces.map(e=>(0,W.jsx)(`li`,{children:(0,W.jsxs)(`button`,{type:`button`,\"aria-pressed\":a===e.id,onClick:()=>o(e.id),children:[(0,W.jsx)(`span`,{style:{background:Sg[e.kind]?.color},\"aria-hidden\":`true`}),(0,W.jsx)(`span`,{children:e.locked?`🔒 ${e.name}`:e.name}),(0,W.jsx)(`span`,{children:xg(e)})]})},e.id))})}))),",
  },  {
    // pre-rig truss carts / venue truss saved before the F-type spec: bring them to the spec (GLProd.hooks.trussData)
    name: 'truss-data',
    find: 'function ov(e){e=ocBwhGoose(ov0(e));',
    replace: 'function ov(e){/*glp:truss-data*/let r=ov9(e);return glh("trussData",r,r)}function ov9(e){e=ocBwhGoose(ov0(e));',
  },
  {
    // auto-pack: pre-rig truss carts go in lengthwise only, so they pack three across and two high
    name: 'truss-pack',
    find: 'let n=qo(e),r=[[n.d,n.w],[n.w,n.d]].filter(e=>e[1]<=t.W);',
    replace: 'let n=qo(e),r=(window.GLProd?.truss?.isPreRig(n)/*glp:truss-pack*/?[[Math.max(n.d,n.w),Math.min(n.d,n.w)]]:[[n.d,n.w],[n.w,n.d]]).filter(e=>e[1]<=t.W);',
  },
  {
    // truck import: a quote line of 8′ or 10′ pre-rig truss sections comes in as pre-rig carts, not generic cases
    name: 'truss-import',
    find: ',est:!0,quoteRow:r.id},`Quote lines`)',
    replace: ',est:!0,quoteRow:r.id,/*glp:truss-import*/...window.GLProd?.truss?.quoteCart?.(r)},`Quote lines`)',
  },
  {
    // venue 3D: a truss piece named pre-rig / F-type is drawn as F-type 24″ × 14″ track truss (src/production/truss.js)
    name: 'truss-venue3d',
    find: 'else if(kind===`truss`){for(let sy of[-1,1])',
    replace: 'else if(kind===`truss`&&window.GLProd?.truss?.isPreRig(p))/*glp:truss-venue3d*/G.add(window.GLProd.truss.venue3D(K,p));else if(kind===`truss`){for(let sy of[-1,1])',
  },
  {
    // truck pack 3D: pre-rig truss carts are drawn as the truss on its rolling cart, not as an LED frame cart
    name: 'truss-truck3d',
    find: 'g=vt?K.vcart(t.d,u.h,t.w,vt,c)',
    replace: 'g=window.GLProd?.truss?.isPreRig(u)?/*glp:truss-truck3d*/window.GLProd.truss.cart3D(K,t.d,u.h,t.w,c,u.name):vt?K.vcart(t.d,u.h,t.w,vt,c)',
  },
  {
    name: 'truss-eng3d',
    find: 'g=vt?K.vcart(c.d,c.h,c.w,vt,null)',
    replace: 'g=window.GLProd?.truss?.isPreRig(c)?/*glp:truss-eng3d*/window.GLProd.truss.cart3D(K,c.d,c.h,c.w,null,c.name):vt?K.vcart(c.d,c.h,c.w,vt,null)',
  },
  {
    // the truck view's notes say what the pre-rig carts are drawn from
    name: 'truss-truck-note',
    find: 'notes.push(`Trailer floor and walls are generic',
    replace: '/*glp:truss-truck-note*/window.GLProd?.truss&&stacks.some(t=>t.stack.units.some(u=>window.GLProd.truss.isPreRig(u)))&&notes.push(window.GLProd.truss.TRUCK_NOTE);notes.push(`Trailer floor and walls are generic',
  },
  {
    // Goosemas 2026 builder: pre-rig carts at the F-type size (8′ × 30″, 45″ high, 212 lb, two high)
    name: 'truss-goose-carts',
    find: 'for(let i=1;i<=7;i++)cs(`rig`,`Pre-rig truss cart ${i} · 24″×14″ × 8′`,`PRE-RIG TRUSS`,`truss`,[100,30,40,700,1]',
    replace: 'for(let i=1;i<=7;i++)/*glp:truss-goose-carts*/cs(`rig`,`Pre-rig truss cart ${i} · 24″×14″ × 8′`,`PRE-RIG TRUSS`,`truss`,[96,30,45,212,2]',
  },
  {
    name: 'truss-goose-venue',
    find: 'pc({kind:`truss`,name:`US · Fuse pre-rig truss 24″×14″ · 7 × 8′ curved (order 374230)`,x:0,y:1.2,z:34,w:56,d:1.2,h:2,rot:0})',
    replace: '/*glp:truss-goose-venue*/pc({kind:`truss`,name:`US · Fuse pre-rig truss 24″×14″ · 7 × 8′ curved (order 374230)`,x:0,y:1.2,z:34,w:56,d:2,h:1.17,rot:0})',
  },
];

const LOADER = {
  name: 'loader',
  find: 'var app = document.createElement("script"); app.src = "app.js"; app.defer = true; document.body.appendChild(app);',
  replace:
    '/*glp:loader*/var glp = document.createElement("script"); glp.src = "production.js"; glp.async = false; document.body.appendChild(glp);\n  var app = document.createElement("script"); app.src = "app.js"; app.async = false; document.body.appendChild(app);',
};

function apply(path, hooks) {
  let s = readFileSync(path, 'utf8');
  const report = [];
  for (const h of hooks) {
    if (s.includes(`/*glp:${h.name}*/`)) {
      report.push(`= ${h.name} (already applied)`);
      continue;
    }
    const n = s.split(h.find).length - 1;
    if (n !== 1) throw new Error(`Hook ${h.name}: anchor found ${n} times in ${path}. The bundle changed; update the anchor in tools/apply-hooks.mjs.`);
    s = s.replace(h.find, () => h.replace);
    report.push(`+ ${h.name}`);
  }
  writeFileSync(path, s);
  return report;
}

const r1 = apply(appPath, HOOKS);
const r2 = apply(loaderPath, [LOADER]);
console.log([...r1, ...r2].join('\n'));
