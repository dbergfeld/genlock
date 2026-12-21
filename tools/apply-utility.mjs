#!/usr/bin/env node
// Utility & Support: shared infrastructure, applied to the live GENLOCK build (artifact/).
//   node tools/apply-utility.mjs [dir]        (default: artifact/)
//
// production.js: the fragments in src/utility/ (domain.js, validate.js, ui.js) are injected, unchanged, into the
// production layer's main closure just before `GLProd.sec = {`. They use the closure's own functions and rebind a few
// of them (runValidation, sectionRequirements, issueSections, gt*, useTemplates) to extend them in place.
// app.js: one anchored patch exposes the inventory catalog (OCAT) read-only as globalThis.__glOcat.
// Both patches leave a marker, so running the script again replaces the injected block (idempotent), and every
// anchor must match exactly once or nothing is written.

import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const dir = resolve(process.argv[2] ?? new URL('../artifact', import.meta.url).pathname);
const FR = ['domain.js', 'validate.js', 'ui.js'].map((n) => readFileSync(new URL(`../src/utility/${n}`, import.meta.url), 'utf8'));
const BEGIN = '  /*glu:utility:begin*/\n', END = '  /*glu:utility:end*/\n';
const ANCHOR = '  GLProd.sec = { TABS: SEC_TABS,';

const die = (m) => { console.error(`apply-utility: ${m}`); process.exit(1); };
const once = (s, a, what) => { const i = s.indexOf(a); if (i < 0 || s.indexOf(a, i + 1) >= 0) die(`${what}: anchor ${i < 0 ? 'not found' : 'found more than once'}`); return i; };

// ---- production.js ----
const pPath = `${dir}/production.js`;
let P = readFileSync(pPath, 'utf8');
const b0 = P.indexOf(BEGIN);
if (b0 >= 0) { const e0 = P.indexOf(END, b0); if (e0 < 0) die('begin marker without end marker'); P = P.slice(0, b0) + P.slice(e0 + END.length); }
const block = BEGIN + FR.join('\n') + '\n' + END;

// Names the fragments declare at their top level must not already exist in the closure: a duplicate var or function
// would silently replace the production layer's own.
const decl = new Set();
for (const src of FR) for (const m of src.matchAll(/^ {2}(?:async )?(?:function|var|let|const) ([A-Za-z_$][\w$]*)/gm)) decl.add(m[1]);
const main = P.slice(0, P.indexOf('\n})();') + 1);
const clash = [...decl].filter((n) => new RegExp(`^\\s*(?:async )?(?:function|var|let|const|class) ${n.replace(/\$/g, '\\$')}\\b`, 'm').test(main));
if (clash.length) die(`names already declared in the production layer: ${clash.join(', ')}`);
for (const n of decl) if (!/^(ut|Ut|UT_)/.test(n) && !/^(gtApply0|gtPlan0|gtCapture0|gtSources0|useTemplates0|runValidation0|issueSections0|sectionRequirements0)$/.test(n)) die(`unexpected top-level name ${n}: prefix it ut/Ut/UT_`);

const at = once(P, ANCHOR, 'production.js');
if (at > P.indexOf('\n})();')) die('anchor is outside the main closure');
P = P.slice(0, at) + block + P.slice(at);
writeFileSync(pPath, P);

// ---- app.js ----
const aPath = `${dir}/app.js`;
let Ap = readFileSync(aPath, 'utf8');
const OC = '/*glu:ocat*/';
if (!Ap.includes(OC)) {
  const a = 'function useOcat(){';
  const i = once(Ap, a, 'app.js');
  Ap = Ap.slice(0, i) + `${OC}try{Object.defineProperty(globalThis,"__glOcat",{get:()=>OCAT,configurable:true})}catch{}` + Ap.slice(i);
  writeFileSync(aPath, Ap);
}
console.log(`apply-utility: ${decl.size} names, ${block.length} bytes into ${pPath}; app.js ${Ap.includes(OC) ? 'patched' : 'unchanged'}`);
