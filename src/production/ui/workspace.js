// A department workspace: its systems, each system's configuration, its equipment by
// support-gear role, calculated / package / manual gear, sharing, and connections.
// Every department uses this one component; department differences come from the
// registry and the small config panels below.
import { h, F, useState, useFile, getFile, commit, prodHref, Link, A, openScreenTool, toast, href, openModal, closeModal } from './runtime.js';
import { Btn, Pill, Meter, Badge, Field, Input, Select, Empty, Stat, Req, Modal, ModalHost } from './widgets.js';
import { getDept, SUPPORT_ROLES, SUPPLY_SOURCES, ORIGINS, PROVIDERS } from '../registry.js';
import * as M from '../model.js';
import * as E from '../equipment.js';
import * as C from '../connections.js';
import * as RD from '../readiness.js';
import * as T from '../templates.js';
import { calculatorFor } from '../calc.js';
import { makeWall } from './walls.js';
import { openAddDepartment, openRemoval, DependencyControl, Gate } from './scope.js';

const SUP = SUPPLY_SOURCES.map((s) => [s.id, s.name]);
const OWNER_NAME = (id) => (id === 'shared' ? 'Shared resources' : id === 'unassigned' ? 'Unassigned' : getDept(id)?.name ?? id);

function derivedLed() {
  try {
    return A().derive(getFile())?.derived?.led ?? null;
  } catch {
    return null;
  }
}

import { useReadiness } from './ready.js';

export function recalc(systemId) {
  const f = getFile();
  const s = f.production.systems[systemId];
  const fn = calculatorFor(s.dept);
  if (!fn) return;
  const items = fn(f, s, s.dept === 'screens' ? derivedLed() : undefined);
  if (!items) return toast('Nothing to calculate yet: finish the configuration first.', true);
  const r = commit(`Recalculate ${s.name}`, (d) => E.applyCalculated(d, systemId, items));
  if (r.ok) {
    const x = r.result;
    toast(`${s.name}: ${x.added} added, ${x.updated} updated, ${x.unchanged} unchanged${x.stale ? `, ${x.stale} kept but no longer calculated` : ''}${x.removed ? `, ${x.removed} removed` : ''}. Manual items untouched.`);
  }
}

// ---------------------------------------------------------------- workspace

export function DeptWorkspace({ dept }) {
  const f = useFile();
  const d = getDept(dept);
  const [sel, setSel] = useState(null);
  const RA = useReadiness(f); // hooks before any early return
  if (!M.isActive(f, dept)) return h(Gate, { depts: [dept], tool: 'production' });
  const systems = M.systemsOf(f, dept);
  const archived = M.systemsOf(f, dept, { archived: true }).filter((s) => s.archived);
  const R = RA.depts?.[dept];
  const rev = M.needsReview(f, dept);
  const revItems = (RA.review ?? []).filter((x) => x.dept === dept);
  const st = E.deptStats(f, dept);
  const loose = E.equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
  const cur = sel === '__dept' ? '__dept' : systems.find((s) => s.id === sel) ?? systems[0] ?? (loose.length || dept === 'additional' ? '__dept' : null);
  const add = (type) => {
    const r = commit(`Add ${d.systemNoun}`, (x) => {
      const n = M.systemsOf(x, dept, { archived: true }).length + 1;
      const name = dept === 'screens' ? M.uniqueName(x, dept, n === 1 ? 'Main LED Wall' : `LED Wall ${n}`) : dept === 'cameras' ? M.uniqueName(x, dept, `CAM ${n}`) : undefined;
      const s = M.addSystem(x, dept, { name, type });
      if (dept === 'screens' && type !== 'shared') {
        s.links.ledWallId = makeWall(x, s.name);
        try { A().recalc(x); } catch {}
      }
      return s.id;
    }, dept === 'screens' ? ['led', 'home'] : ['home']);
    if (r.ok) setSel(r.result);
  };
  return h('div', { className: 'glp glp-page', style: { '--glp-c': d.color } },
    h(ModalHost),
    h('div', { className: 'glp-head' },
      h('div', null, h('span', { className: 'glp-cap' }, d.parent ? `PPU · ${d.name}` : 'Department'), h('h2', null, d.name)),
      rev ? h(Pill, { tone: 'warn' }, 'review migrated') : h(Pill, { tone: R?.pct === 100 ? 'ok' : 'warn' }, `${R?.pct ?? 0}% ready`),
      h('span', { className: 'glp-dim' }, `${st.systems} ${d.systemNoun}${st.systems === 1 ? '' : 's'} · ${st.equipment} items`),
      h('span', { className: 'glp-sp' }),
      d.systemTypes.filter((t) => t.id !== 'shared').length > 1
        ? h(Select, { value: '', onChange: (v) => v && add(v), options: [['', `+ Add ${d.systemNoun}`], ...d.systemTypes.map((t) => [t.id, t.name])], 'aria-label': `Add ${d.systemNoun}` })
        : h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
      h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, 'Apply template'),
      h(Btn, { onClick: () => { const t = T.saveUserTemplate(T.deptToTemplate(getFile(), dept)); toast(`Saved “${t.name}” to your templates.`); } }, 'Save as template'),
      h(Btn, { danger: true, onClick: () => openRemoval(dept) }, 'Remove department'),
    ),
    rev && h('div', { className: 'glp-note glp-row' },
      h('span', null, `${d.name} was set up from this show's existing data. Its ${revItems.length} new check${revItems.length === 1 ? '' : 's'} are listed for review below and do not change the show's readiness until you mark the department reviewed.`),
      h('span', { className: 'glp-sp' }),
      h(Btn, { small: true, primary: true, onClick: () => commit(`Mark ${d.name} reviewed`, (x) => M.markReviewed(x, dept)) }, 'Mark reviewed')),
    d.notice && h('div', { className: 'glp-note' }, d.notice),
    d.links.length > 0 && h('div', { className: 'glp-row' }, h('span', { className: 'glp-cap' }, 'Design tools'), d.links.map((l) => h(Link, { key: l.label, to: href(l.tool, l.view), className: 'glp-btn', 'data-small': '' }, l.label))),
    M.dependencyList(f).filter((x) => x.dept === dept).map((dep) => h('div', { key: dep.key, className: 'glp-panel' }, h(DependencyControl, { dep }))),
    !systems.length && !loose.length && dept !== 'additional'
      ? h(Empty, { title: `No ${d.systemNoun}s yet` },
        h('p', { className: 'glp-dim' }, `${d.name} is in the scope with an empty workspace. Add a ${d.systemNoun}, or apply a template.`),
        h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`), h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept } }) }, 'Apply template')))
      : h('div', { className: 'glp-ws' },
        h('nav', { className: 'glp-list', 'aria-label': `${d.name} systems` },
          h('span', { className: 'glp-cap' }, `${d.name} overview`),
          systems.map((s) => h('button', { key: s.id, type: 'button', className: 'glp-li', 'aria-current': cur?.id === s.id, onClick: () => setSel(s.id) },
            s.name, s.wallGone && h(Pill, { tone: 'warn' }, 'wall deleted'), h('small', null, E.equipmentForSystem(f, s.id).length))),
          (loose.length > 0 || dept === 'additional') && h('button', { type: 'button', className: 'glp-li', 'aria-current': cur === '__dept', onClick: () => setSel('__dept') }, dept === 'additional' ? 'Standalone equipment' : 'Not tied to a system', h('small', null, loose.length)),
          h('button', { type: 'button', className: 'glp-li', onClick: () => add(d.systemTypes[0]?.id) }, `+ Add ${d.systemNoun}`),
          archived.length > 0 && h('div', { className: 'glp-faint', style: { marginTop: 8 } }, 'Archived: ', archived.map((s) => h('button', { key: s.id, type: 'button', className: 'glp-link', onClick: () => commit(`Restore ${s.name}`, (x) => M.restoreSystem(x, s.id)) }, `${s.name} (restore) `))),
        ),
        cur === '__dept' ? h(DeptGear, { dept }) : cur ? h(SystemDetail, { key: cur.id, sys: cur }) : null,
      ),
    R && h('details', { className: 'glp-panel', open: rev || undefined }, h('summary', { className: 'glp-cap' }, `Readiness · ${R.done}/${R.total}${rev ? ` · ${revItems.length} to review` : ''}`), [...R.reqs, ...(rev ? revItems : [])].map((r) => h(Req, { key: r.id, r, fixTo: r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null }))),
  );
}

function DeptGear({ dept }) {
  const f = useFile();
  const items = E.equipmentForDept(f, dept).filter((e) => !e.ownerSystem || e.ownerDept !== dept);
  return h('div', { className: 'glp-panel' },
    h('h3', null, dept === 'additional' ? 'Standalone equipment' : `${getDept(dept).name} · not tied to a system`),
    h('p', { className: 'glp-faint' }, 'Department-level gear not tied to one system, plus gear other departments share with this one (counted once, shown everywhere it is used).'),
    h(GearTabs, { items, dept, systemId: null }),
  );
}

// ---------------------------------------------------------------- one system

function SystemDetail({ sys }) {
  const f = useFile();
  const d = getDept(sys.dept);
  const items = E.equipmentForSystem(f, sys.id);
  const calc = calculatorFor(sys.dept);
  const set = (label, fn) => commit(label, (x) => fn(x.production.systems[sys.id], x));
  return h('div', { className: 'glp-panel' },
    h('div', { className: 'glp-head' },
      h(Input, { value: sys.name, onCommit: (v) => commit(`Rename to ${v}`, (x) => { M.renameSystem(x, sys.id, v); const w = x.production.systems[sys.id].links?.ledWallId; if (w && x.ledWalls[w]) x.ledWalls[w].name = v; }), 'aria-label': 'System name', style: { fontSize: 15, fontWeight: 600, width: 260 } }),
      h(Select, { value: sys.type, onChange: (v) => set('Change type', (s) => (s.type = v)), options: d.systemTypes.map((t) => [t.id, t.name]), 'aria-label': 'Type' }),
      sys.origin && sys.origin !== 'manual' && h(Badge, { k: sys.origin === 'migration' ? 'migrated' : sys.origin }, sys.origin),
      h('span', { className: 'glp-sp' }),
      calc && h(Btn, { onClick: () => recalc(sys.id), title: 'Refresh calculated equipment from this configuration. Manual and package items are never changed.' }, 'Recalculate'),
      h(Btn, { onClick: () => commit(`Duplicate ${sys.name}`, (x) => { const c = M.duplicateSystem(x, sys.id); try { if (c.links?.ledWallId) A().recalc(x); } catch {} }, sys.dept === 'screens' ? ['led', 'home'] : ['home']) }, 'Duplicate'),
      h(Btn, { onClick: () => { const t = T.saveUserTemplate(T.systemToTemplate(getFile(), sys.id)); toast(`Saved “${t.name}” to your templates.`); } }, 'Save as template'),
      h(Btn, { danger: true, onClick: () => { const r = commit(`Remove ${sys.name}`, (x) => M.removeSystem(x, sys.id)); r.ok && toast(r.result === 'deleted' ? `${sys.name} removed.` : `${sys.name} archived (it has records). Restore it from the list.`); } }, 'Remove'),
    ),
    h(ConfigPanel, { sys }),
    h(GearTabs, { items, dept: sys.dept, systemId: sys.id, notes: sys.notes, onNotes: (v) => set('Edit notes', (s) => (s.notes = v)) }),
    h(SystemConnections, { sys }),
  );
}

// ---------------------------------------------------------------- per-department configuration

function ConfigPanel({ sys }) {
  const f = useFile();
  const S = sys.settings ?? {};
  const setS = (k, v) => commit(`Set ${k}`, (x) => { const s = x.production.systems[sys.id]; s.settings = { ...(s.settings ?? {}), [k]: v }; });
  const num = (k, label) => h(Field, { key: k, label }, h(Input, { type: 'number', min: 0, value: S[k] ?? '', onCommit: (v) => setS(k, v === '' ? '' : Number(v)) }));
  const txt = (k, label, src = S, setter = setS) => h(Field, { key: k, label }, h(Input, { value: src[k] ?? '', onCommit: (v) => setter(k, v) }));
  if (sys.dept === 'screens') return h(ScreenConfig, { sys });
  if (sys.dept === 'cameras') {
    const ch = S.chain ?? {};
    const setC = (k, v) => commit(`Set ${k}`, (x) => { const s = x.production.systems[sys.id]; s.settings = { ...(s.settings ?? {}), chain: { ...((s.settings ?? {}).chain ?? {}), [k]: v } }; });
    return h('div', null,
      h('div', { className: 'glp-cap' }, 'Camera chain'),
      h('div', { className: 'glp-form' },
        [['body', 'Camera body'], ['lens', 'Lens'], ['support', 'Tripod / pedestal / robotic head'], ['ccu', 'CCU'], ['rcp', 'Remote control panel'], ['viewfinder', 'Viewfinder'], ['zoom', 'Zoom demand'], ['focus', 'Focus demand'], ['return', 'Camera return']].map(([k, l]) => txt(k, l, ch, setC)),
        h(Field, { label: 'Camera fiber run (ft)' }, h(Input, { type: 'number', min: 0, value: ch.fiberFt ?? '', onCommit: (v) => setC('fiberFt', Number(v) || '') })),
      ),
      h('p', { className: 'glp-faint' }, 'Name each component (make/model) and press Recalculate: the chain lists one of each, plus fiber for the run. Accessories and spares are added below.'));
  }
  if (sys.dept === 'switching') return h('div', null, h('div', { className: 'glp-cap' }, 'Switching configuration'),
    h('div', { className: 'glp-form' }, txt('frame', 'Switcher frame (make/model)'), txt('surfaceModel', 'Control surface model'), num('surfaces', 'Control surfaces'), num('multiviewers', 'Multiviewer displays'), num('monitors', 'Preview / program monitors'), txt('aux', 'Auxiliary outputs (notes)'), txt('io', 'Input / output assignments (notes)')));
  if (sys.dept === 'servers') return h(ServerConfig, { sys });
  if (sys.dept === 'rigging') {
    const screens = M.isActive(f, 'screens') ? M.systemsOf(f, 'screens') : [];
    const assoc = new Set(S.screens ?? []);
    return h('div', null, h('div', { className: 'glp-cap' }, 'Rigging plan (equipment planning only)'),
      h('div', { className: 'glp-form' }, num('motors', 'Motors'), txt('motorType', 'Motor type'), num('channelsPerController', 'Controller channels (per controller)'), txt('truss', 'Truss (notes)'), h(Field, { label: 'Supply' }, h(Select, { value: sys.supply ?? 'company', onChange: (v) => commit('Set supply', (x) => (x.production.systems[sys.id].supply = v)), options: SUP }))),
      screens.length > 0 && h('div', { className: 'glp-row' }, h('span', { className: 'glp-cap' }, 'Serves screens'), screens.map((sc) => h('label', { key: sc.id, className: 'glp-row glp-dim' }, h('input', { type: 'checkbox', checked: assoc.has(sc.id), onChange: (e) => setS('screens', e.target.checked ? [...assoc, sc.id] : [...assoc].filter((x) => x !== sc.id)) }), sc.name))),
      h(RiggingApproval));
  }
  // engineering / additional: racks are shared resources assignable here
  return h(RackAssign, { sys });
}

function RiggingApproval() {
  const f = useFile();
  const ap = f.production.departments.rigging?.settings?.approval ?? {};
  const set = (k, v) => commit('Rigging approval reference', (x) => { const st = x.production.departments.rigging; st.settings = { ...(st.settings ?? {}), approval: { ...(st.settings?.approval ?? {}), [k]: v } }; });
  return h('div', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Qualified approval (recorded, not calculated)'),
    h('div', { className: 'glp-form' }, h(Field, { label: 'Approval / calc reference' }, h(Input, { value: ap.ref ?? '', onCommit: (v) => set('ref', v) })), h(Field, { label: 'Approved by (rigger / engineer)' }, h(Input, { value: ap.by ?? '', onCommit: (v) => set('by', v) })), h(Field, { label: 'Date' }, h(Input, { type: 'date', value: ap.date ?? '', onCommit: (v) => set('date', v) }))));
}

function ScreenConfig({ sys }) {
  const f = useFile();
  const wid = sys.links?.ledWallId;
  const w = wid ? f.ledWalls[wid] : null;
  if (sys.type === 'shared' || !wid) return h('p', { className: 'glp-faint' }, 'Shared screen equipment: processing, spares and support gear used by several screens. Design data lives with each screen.');
  if (!w) return h('div', { className: 'glp-note' }, 'The LED wall this screen pointed to was deleted in the LED tools. Its equipment is kept here.');
  const tile = f.gearProfiles?.[w.tileProfileId];
  const px = tile?.px ? `${w.cols * tile.px[0]} × ${w.rows * tile.px[1]} px` : 'choose a tile';
  const mm = tile?.mm ? `${((w.cols * tile.mm[0]) / 1000).toFixed(2)} × ${((w.rows * tile.mm[1]) / 1000).toFixed(2)} m` : null;
  const dep = M.dependencyList(f).find((x) => x.key === 'screens:rigging');
  const L = (label, view) => h(Btn, { key: view, small: true, onClick: () => openScreenTool(wid, view) }, label);
  return h('div', null,
    h('div', { className: 'glp-row' },
      h(Pill, null, tile?.name ?? 'No tile model yet'), h(Pill, null, `${w.cols} × ${w.rows} cabinets`), h(Pill, null, px), mm && h(Pill, null, mm),
      h(Pill, null, w.rigging === 'flown' ? 'Flown' : 'Ground supported'), h(Pill, null, `${w.data?.xdCount ?? 0} XD · ${w.data?.mode ?? 'auto'} data`), h(Pill, null, `${w.power?.breakouts?.length ?? 0} power breakouts`)),
    h('div', { className: 'glp-row', style: { marginTop: 8 } }, h('span', { className: 'glp-cap' }, 'Open in'), L('Design', 'wall'), L('Processing', 'led-processing'), L('Data mapping', 'data-plan'), L('Power', 'power-plan'), L('Cable & support gear', 'cable-support-gear'), L('Rigging / ground support', 'ground-support')),
    dep && dep.status === 'outstanding' && h('p', { className: 'glp-faint' }, 'Rigging for this screen is outstanding: add a Rigging department, or record who supplies it (above).'),
  );
}

function ServerConfig({ sys }) {
  const f = useFile();
  const S = sys.settings ?? {};
  const outs = sys.outputs ?? [];
  const setS = (k, v) => commit(`Set ${k}`, (x) => { const s = x.production.systems[sys.id]; s.settings = { ...(s.settings ?? {}), [k]: v }; });
  const setOuts = (fn) => commit('Edit outputs', (x) => { const s = x.production.systems[sys.id]; s.outputs = fn([...(s.outputs ?? [])]); });
  const dests = [['', 'Destination…'], ...M.systemsOf(f, 'screens').map((s) => [`screens:${s.id}`, `Screen · ${s.name}`]), ...M.systemsOf(f, 'switching').map((s) => [`switching:${s.id}`, `Switcher · ${s.name}`]), ...M.systemsOf(f, 'engineering').map((s) => [`engineering:${s.id}`, `Router · ${s.name}`]), ['external:', 'External destination']];
  return h('div', null,
    h('div', { className: 'glp-cap' }, 'Server system'),
    h('div', { className: 'glp-form' },
      h(Field, { label: 'Server make / model' }, h(Input, { value: S.model ?? '', onCommit: (v) => setS('model', v) })),
      h(Field, { label: 'Primary servers' }, h(Input, { type: 'number', min: 0, value: S.primary ?? '', onCommit: (v) => setS('primary', Number(v) || 0) })),
      h(Field, { label: 'Backup' }, h('label', { className: 'glp-row' }, h('input', { type: 'checkbox', checked: !!S.backup, onChange: (e) => setS('backup', e.target.checked) }), 'Mirror each primary')),
      h(Field, { label: 'Software / licence' }, h(Input, { value: S.software ?? '', onCommit: (v) => setS('software', v) })),
      h(Field, { label: 'Output resolution' }, h(Input, { value: S.resolution ?? '', placeholder: '3840×2160', onCommit: (v) => setS('resolution', v) })),
      h(Field, { label: 'Frame rate' }, h(Input, { value: S.frameRate ?? '', placeholder: '59.94', onCommit: (v) => setS('frameRate', v) })),
    ),
    h('div', { className: 'glp-cap', style: { marginTop: 10 } }, 'Outputs'),
    h('table', { className: 'glp-table' },
      h('thead', null, h('tr', null, ['Output', 'Signal', 'Destination', 'Adapter', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, outs.map((o, i) => h('tr', { key: o.id ?? i },
        h('td', null, h(Input, { value: o.name, onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], name: v }, a)) })),
        h('td', null, h(Input, { value: o.signal ?? '', placeholder: '12G-SDI', onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], signal: v }, a)) })),
        h('td', null, o.dest?.kind === 'external'
          ? h(Input, { value: o.dest.name ?? '', placeholder: 'External destination', onCommit: (v) => setOuts((a) => (a[i] = { ...a[i], dest: { kind: 'external', name: v } }, a)) })
          : h(Select, { value: o.dest ? `${o.dest.kind}:${o.dest.systemId ?? ''}` : '', onChange: (v) => setOuts((a) => { const [kind, systemId] = v.split(':'); a[i] = { ...a[i], dest: kind ? { kind, systemId: systemId || null } : null }; return a; }), options: dests })),
        h('td', null, h('input', { type: 'checkbox', checked: !!o.adapter, onChange: (e) => setOuts((a) => (a[i] = { ...a[i], adapter: e.target.checked }, a)), 'aria-label': 'Needs adapter' })),
        h('td', null, h(Btn, { small: true, onClick: () => setOuts((a) => a.filter((_, j) => j !== i)) }, 'Remove')),
      ))),
    ),
    h(Btn, { small: true, onClick: () => setOuts((a) => [...a, { id: M.uid(), name: `Output ${a.length + 1}`, dest: null }]) }, '+ Add output'),
    h(RackAssign, { sys }),
  );
}

function RackAssign({ sys }) {
  const f = useFile();
  const racks = Object.values(f.racks ?? {});
  if (!racks.length) return h('p', { className: 'glp-faint' }, 'Racks are shared resources: build one in Racks and assign it here. No other department is needed.');
  const asg = f.production.rackAssignments ?? {};
  return h('div', null, h('div', { className: 'glp-cap' }, 'Racks'),
    h('div', { className: 'glp-row' }, racks.map((r) => {
      const a = asg[r.id];
      const mine = a?.dept === sys.dept && (a.systemId === sys.id || !a.systemId);
      return h('label', { key: r.id, className: 'glp-row glp-dim' }, h('input', { type: 'checkbox', checked: !!mine, onChange: (e) => commit(`Assign ${r.name}`, (x) => (e.target.checked ? C.assignRack(x, r.id, sys.dept, sys.id) : C.assignRack(x, r.id, 'shared'))) }), r.name, a && !mine ? h('span', { className: 'glp-faint' }, ` (${OWNER_NAME(a.dept)})`) : null);
    })),
    h(Link, { to: href('racks', 'builder'), className: 'glp-link' }, 'Open rack builder →'));
}

// ---------------------------------------------------------------- equipment by role

function GearTabs({ items, dept, systemId, notes, onNotes }) {
  const [tab, setTab] = useState('primary');
  const tabs = [...SUPPORT_ROLES, { id: 'notes', name: 'Equipment Notes' }];
  const rows = items.filter((e) => (e.role ?? 'primary') === tab);
  return h('div', null,
    h('div', { className: 'glp-tabs', role: 'tablist' }, tabs.map((t) => h('button', { key: t.id, type: 'button', role: 'tab', className: 'glp-tab', 'aria-selected': tab === t.id, onClick: () => setTab(t.id) }, t.name, t.id !== 'notes' ? ` · ${items.filter((e) => (e.role ?? 'primary') === t.id).length}` : ''))),
    tab === 'notes'
      ? (onNotes ? h('textarea', { defaultValue: notes ?? '', onBlur: (e) => onNotes(e.target.value), 'aria-label': 'Equipment notes', style: { marginTop: 8 } }) : h('p', { className: 'glp-faint' }, 'Notes live on each system.'))
      : F(h(GearTable, { rows, dept }), h(AddItem, { dept, systemId, role: tab })),
  );
}

export function GearTable({ rows, dept, showOwner }) {
  const f = useFile();
  if (!rows.length) return h('p', { className: 'glp-faint', style: { margin: '10px 0' } }, 'Nothing here yet.');
  const act = (label, fn) => commit(label, fn);
  const sysName = (id) => f.production.systems[id]?.name ?? '';
  return h('table', { className: 'glp-table' },
    h('thead', null, h('tr', null, ['Item', showOwner ? 'Owner' : null, 'Qty', 'Supply', 'Status', 'Origin', ''].filter((x) => x !== null).map((x, i) => h('th', { key: i, className: x === 'Qty' ? 'glp-num' : undefined }, x)))),
    h('tbody', null, rows.map((e) => {
      const foreign = dept && e.ownerDept !== dept;
      return h('tr', { key: e.id, 'data-muted': e.calcStale || undefined },
        h('td', null, h('div', null, e.name), h('div', { className: 'glp-faint' }, [e.manufacturer, e.model, e.category].filter(Boolean).join(' · '),
          foreign ? h(Badge, { k: 'shared' }, ` from ${OWNER_NAME(e.ownerDept)}`) : (e.associated ?? []).filter((a) => a.dept !== e.ownerDept).length ? h(Badge, { k: 'shared' }, `shared · ${(e.associated ?? []).map((a) => OWNER_NAME(a.dept)).join(', ')}`) : null,
          e.calcStale ? ' · no longer calculated' : '', e.legacyGone ? ' · removed in the design tools' : '')),
        showOwner && h('td', { className: 'glp-faint' }, OWNER_NAME(e.ownerDept), e.ownerSystem ? ` / ${sysName(e.ownerSystem)}` : ''),
        h('td', { className: 'glp-num' },
          foreign ? E.qtyOf(e) : h(Input, { type: 'number', min: 0, value: E.qtyOf(e), onCommit: (v) => act(`Quantity of ${e.name}`, (x) => E.updateEquipment(x, e.id, { qty: v })), 'aria-label': `Quantity of ${e.name}` }),
          e.calcKey && h('div', { className: 'glp-faint', title: 'Calculated requirement' }, e.override ? h('span', { className: e.override.calcChanged ? 'glp-warn' : undefined }, `calc ${e.calcQty}${e.override.calcChanged ? ' (changed)' : ''} · `, h('button', { type: 'button', className: 'glp-link', onClick: () => act('Use calculated quantity', (x) => E.setOverride(x, e.id, null)) }, 'reset')) : 'calculated')),
        h('td', null, foreign ? h('span', { className: 'glp-faint' }, SUPPLY_SOURCES.find((s) => s.id === e.supply)?.name) : h(Select, { value: e.supply, onChange: (v) => act(`Supply of ${e.name}`, (x) => E.updateEquipment(x, e.id, { supply: v })), options: SUP, 'aria-label': 'Supply source' })),
        h('td', null, h(Select, { value: e.status, onChange: (v) => act(`Mark ${e.name} ${v}`, (x) => E.updateEquipment(x, e.id, { status: v })), options: [['unconfirmed', 'Unconfirmed'], ['confirmed', 'Confirmed']], 'aria-label': 'Confirmation' })),
        h('td', null, h(Badge, { k: e.origin }, ORIGINS[e.origin] ?? e.origin)),
        h('td', { style: { whiteSpace: 'nowrap' } },
          !foreign && h(Btn, { small: true, onClick: () => openModal({ component: ShareModal, props: { id: e.id } }) }, 'Share'),
          foreign
            ? h(Btn, { small: true, onClick: () => act(`Stop using ${e.name} in ${OWNER_NAME(dept)}`, (x) => E.unshareEquipment(x, e.id, dept)) }, 'Unlink')
            : h(Btn, { small: true, danger: true, onClick: () => { const r = act(`Remove ${e.name}`, (x) => E.removeEquipment(x, e.id)); r.ok && r.result === 'marked-removed' && toast(`${e.name} is confirmed, linked or cased, so it was marked removed and kept for the record.`); } }, '×')),
      );
    })),
  );
}

function ShareModal({ id }) {
  const f = useFile();
  const e = f.production.equipment[id];
  const opts = M.activeDepts(f).filter((d) => d !== e.ownerDept).flatMap((d) => [[`${d}:`, `${getDept(d).name} (department)`], ...M.systemsOf(f, d).map((s) => [`${d}:${s.id}`, `${getDept(d).name} · ${s.name}`])]);
  const [v, setV] = useState(opts[0]?.[0] ?? '');
  return h(Modal, {
    title: `Share ${e.name}`,
    footer: F(
      h(Btn, { primary: true, disabled: !v, onClick: () => { const [d, s] = v.split(':'); commit(`Share ${e.name} with ${getDept(d).name}`, (x) => E.shareEquipment(x, id, d, s || null)); closeModal(); } }, 'Share (same record, counted once)'),
      h(Btn, { onClick: () => { commit(`Move ${e.name} to shared resources`, (x) => E.moveToShared(x, id)); closeModal(); } }, 'Move to Shared resources'),
      h(Btn, { onClick: closeModal }, 'Cancel'),
    ),
  },
  h('p', { className: 'glp-dim' }, 'Sharing adds a reference: the item shows in both workspaces and is counted once in the equipment summary. To plan a second physical unit, add a separate item instead.'),
  opts.length ? h(Select, { value: v, onChange: setV, options: opts }) : h('p', { className: 'glp-faint' }, 'No other department is in scope.'));
}

function AddItem({ dept, systemId, role }) {
  const [v, setV] = useState({ name: '', qty: 1, category: '', supply: 'company' });
  const add = () => {
    if (!v.name.trim()) return;
    const r = commit(`Add ${v.name}`, (x) => E.addEquipment(x, { ...v, role, ownerDept: dept, ownerSystem: systemId }));
    if (r.ok) setV({ ...v, name: '', qty: 1 });
  };
  return h('div', { className: 'glp-row', style: { marginTop: 8 } },
    h('input', { placeholder: `Add ${SUPPORT_ROLES.find((r) => r.id === role)?.name.toLowerCase() ?? 'item'}…`, value: v.name, onChange: (e) => setV({ ...v, name: e.target.value }), onKeyDown: (e) => e.key === 'Enter' && add(), style: { flex: '1 1 220px' }, 'aria-label': 'Item name' }),
    h('input', { type: 'number', min: 0, value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }), 'aria-label': 'Quantity' }),
    h('input', { placeholder: 'Category', value: v.category, onChange: (e) => setV({ ...v, category: e.target.value }), style: { width: 140 }, 'aria-label': 'Category' }),
    h(Select, { value: v.supply, onChange: (s) => setV({ ...v, supply: s }), options: SUP, 'aria-label': 'Supply' }),
    h(Btn, { onClick: add, disabled: !v.name.trim() }, '+ Add'),
    h(Btn, { onClick: () => openModal({ component: TemplateApplyModal, props: { dept, systemId, level: 'equipment' } }) }, 'Package / kit…'),
  );
}

// ---------------------------------------------------------------- connections

function SystemConnections({ sys }) {
  const f = useFile();
  const list = C.connectionsFor(f, sys.dept, sys.id);
  const [open, setOpen] = useState(false);
  const ep = (x) => (x.external ? `External · ${x.external}` : `${getDept(x.dept)?.name ?? x.dept} · ${f.production.systems[x.systemId]?.name ?? 'department'}${x.label ? ` · ${x.label}` : ''}`);
  return h('div', null,
    h('div', { className: 'glp-row', style: { marginTop: 8 } }, h('span', { className: 'glp-cap' }, `Connections · ${list.length}`), h(Btn, { small: true, onClick: () => setOpen(!open) }, open ? 'Close' : '+ Connect')),
    list.length > 0 && h('table', { className: 'glp-table' }, h('tbody', null, list.map((c) => h('tr', { key: c.id },
      h('td', null, ep(c.from)), h('td', null, '→'), h('td', null, ep(c.to)), h('td', { className: 'glp-faint' }, [c.type, c.length ? `${c.length} ft` : '', c.qty > 1 ? `×${c.qty}` : ''].filter(Boolean).join(' · ')),
      h('td', null, C.isCrossDept(c) && h(Badge, { k: 'shared' }, 'cross-department')),
      h('td', null, h(Btn, { small: true, onClick: () => commit('Remove connection', (x) => C.removeConnection(x, c.id)) }, '×')))))),
    open && h(ConnectForm, { sys, done: () => setOpen(false) }),
  );
}

function ConnectForm({ sys, done }) {
  const f = useFile();
  const targets = [...M.activeDepts(f).flatMap((d) => M.systemsOf(f, d).filter((s) => s.id !== sys.id).map((s) => [`${d}:${s.id}`, `${getDept(d).name} · ${s.name}`])), ['external:', 'External endpoint…']];
  const [v, setV] = useState({ to: targets[0]?.[0] ?? 'external:', ext: '', from: '', toLabel: '', type: 'SDI', length: '', qty: 1 });
  const save = () => {
    const [d, s] = v.to.split(':');
    const to = d === 'external' ? { external: v.ext || 'External', label: v.toLabel } : { dept: d, systemId: s, label: v.toLabel };
    const r = commit('Add connection', (x) => C.addConnection(x, { from: { dept: sys.dept, systemId: sys.id, label: v.from }, to, type: v.type, length: Number(v.length) || null, qty: Number(v.qty) || 1 }));
    r.ok && done();
  };
  return h('div', { className: 'glp-form' },
    h(Field, { label: 'From (port / label)' }, h('input', { value: v.from, onChange: (e) => setV({ ...v, from: e.target.value }) })),
    h(Field, { label: 'To' }, h(Select, { value: v.to, onChange: (x) => setV({ ...v, to: x }), options: targets })),
    v.to === 'external:' && h(Field, { label: 'External endpoint' }, h('input', { value: v.ext, placeholder: 'Venue router, broadcast truck…', onChange: (e) => setV({ ...v, ext: e.target.value }) })),
    h(Field, { label: 'To (port / label)' }, h('input', { value: v.toLabel, onChange: (e) => setV({ ...v, toLabel: e.target.value }) })),
    h(Field, { label: 'Type' }, h('input', { value: v.type, onChange: (e) => setV({ ...v, type: e.target.value }) })),
    h(Field, { label: 'Length (ft)' }, h('input', { type: 'number', value: v.length, onChange: (e) => setV({ ...v, length: e.target.value }) })),
    h(Field, { label: 'Quantity' }, h('input', { type: 'number', value: v.qty, onChange: (e) => setV({ ...v, qty: e.target.value }) })),
    h('div', { className: 'glp-row' }, h(Btn, { primary: true, onClick: save }, 'Save connection')),
  );
}

// ---------------------------------------------------------------- template apply

export function TemplateApplyModal({ dept = null, systemId = null, level = null }) {
  const f = useFile();
  const list = T.allTemplates().filter((t) => (level ? t.level === level : t.level !== 'show') && (!t.dept || !dept || t.dept === dept));
  const [id, setId] = useState(list[0]?.id ?? '');
  const t = T.getTemplate(id);
  const pv = t ? T.preview(t) : null;
  const missing = (pv?.departments ?? []).filter((d) => !M.isActive(f, d));
  const apply = () => {
    const r = commit(`Apply template ${t.name}`, (x) => {
      const res = T.applyTemplate(x, t, { dept: dept ?? t.dept, systemId, makeScreen: (ff, name) => makeWall(ff, name), addDept: missing.length > 0 });
      if (res.systems.some((s) => s.links?.ledWallId)) try { A().recalc(x); } catch {}
      return res;
    });
    if (r.ok) { closeModal(); toast(`${t.name}: ${r.result.systems.length} systems, ${r.result.equipment.length} items added as new records.`); }
  };
  return h(Modal, {
    title: 'Apply a template',
    footer: F(h(Btn, { primary: true, disabled: !t, onClick: apply }, missing.length ? `Add ${missing.map((d) => getDept(d).name).join(', ')} and apply` : 'Apply'), h(Btn, { onClick: closeModal }, 'Cancel')),
  },
  h(Select, { value: id, onChange: setId, options: list.map((x) => [x.id, `${x.name} · ${x.level}${x.user ? ' · saved' : ''}`]) }),
  pv && h('div', null,
    h('p', { className: 'glp-dim' }, t.description),
    missing.length > 0 && h('div', { className: 'glp-note' }, `This template uses ${missing.map((d) => getDept(d).name).join(', ')}, which ${missing.length > 1 ? 'are' : 'is'} not in the scope. Applying it will add ${missing.length > 1 ? 'them' : 'it'}.`),
    h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Department', 'System', 'Item', 'Qty'].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, pv.lines.map((l, i) => h('tr', { key: i }, h('td', null, getDept(l.dept ?? dept)?.name ?? '—'), h('td', null, l.system ?? '—'), h('td', null, l.name, l.calculated ? ' (calculated)' : ''), h('td', { className: 'glp-num' }, l.qty))))),
    h('p', { className: 'glp-faint' }, 'Every line becomes a new, independent record (supply to be determined, unconfirmed). Editing them never changes the template.'),
  ));
}
