// Production tool pages (routed at /production/<slug>) and the Home dashboard.
import { h, F, useState, useFile, getFile, commit, prodHref, Link, A, href, toast, download, openModal, closeModal } from './runtime.js';
import { Btn, LinkBtn, Pill, Meter, Badge, Field, Input, Select, Empty, Stat, Req, Modal, ModalHost } from './widgets.js';
import { DEPARTMENTS, getDept, SUPPLY_SOURCES, topLevel, childrenOf } from '../registry.js';
import * as M from '../model.js';
import * as E from '../equipment.js';
import * as C from '../connections.js';
import * as RD from '../readiness.js';
import * as T from '../templates.js';
import * as X from '../exports.js';
import { linkQuotes, unlinkQuotes, quoteTarget } from '../quotelink.js';
import { DeptWorkspace, GearTable, TemplateApplyModal } from './workspace.js';
import { openAddDepartment, openRemoval, DependencyControl, deptHref, AddDepartmentModal } from './scope.js';
import { makeWall } from './walls.js';
import { PMView, ValidationView, RevisionsView } from './eng/pm.js';
import { AddView } from './eng/addto.js';
import { FlowView } from './eng/flow.js';
import { LoomsView } from './eng/looms.js';
import { ExportsView, ScanView } from './eng/exports.js';
import { CrewView } from './eng/crew.js';
import { RackView } from './eng/rack.js';
import { PatchView } from './eng/patch.js';
import { CablingView, TraceView } from './eng/cables.js';

const SUPN = Object.fromEntries(SUPPLY_SOURCES.map((s) => [s.id, s.name]));
const fname = (f, s) => `${(f.show?.name || 'show').replace(/[^\w-]+/g, '_')}_${s}`;

import { useReadiness } from './ready.js';
export { useReadiness };

const fixHref = (r) => (r.fix?.prod ? prodHref(r.fix.prod) : r.fix?.tool ? href(r.fix.tool, r.fix.view) : null);

// ---------------------------------------------------------------- views registry

export const VIEWS = [
  ['overview', 'Overview'],
  ['scope', 'Production scope'],
  ['info', 'Show information'],
  ...DEPARTMENTS.filter((d) => !d.container).map((d) => [d.id, d.parent ? `PPU · ${d.name}` : d.name]),
  ['shared', 'Shared resources'],
  ['equipment', 'Equipment'],
  ['connections', 'Signal & connections'],
  ['power', 'Power summary'],
  ['rentalworks', 'RentalWorks'],
  ['readiness', 'Readiness & release'],
  ['templates', 'Templates'],
  ['pm', 'PM workspace'],
  ['add', '+ Add to show'],
  ['rack', 'Rack builder'],
  ['patch', 'Patch panels'],
  ['cabling', 'Show cabling'],
  ['flow', 'Signal flow'],
  ['looms', 'Routing, looms & cases'],
  ['exports', 'Exports & labels'],
  ['crew', 'Crew patch'],
  ['scan', 'Find a label'],
  ['trace', 'Signal trace'],
  ['validation', 'Validation'],
  ['revisions', 'Revisions'],
].map(([slug, name]) => ({ id: `glp-${slug}`, slug, name, board: '', summary: '' }));

export function View({ slug }) {
  if (getDept(slug)) return h(DeptWorkspace, { dept: slug });
  const P = { overview: Overview, scope: ScopeView, info: InfoView, shared: SharedView, equipment: EquipmentView, connections: ConnectionsView, power: PowerView, rentalworks: RentalWorksView, readiness: ReadinessView, templates: TemplatesView, pm: PMView, rack: RackView, patch: PatchView, cabling: CablingView, trace: TraceView, validation: ValidationView, revisions: RevisionsView, add: AddView, flow: FlowView, looms: LoomsView, exports: ExportsView, scan: ScanView, crew: CrewView }[slug] ?? Overview;
  return h('div', { className: 'glp glp-page' }, h(ModalHost), h(P));
}

// ---------------------------------------------------------------- dashboard (Home)

export function Dashboard() {
  const f = useFile();
  const R = useReadiness(f);
  if (!f.production) return null;
  const active = M.activeDepts(f);
  const sum = E.summary(f);
  const deps = M.dependencyList(f);
  const outDeps = deps.filter((d) => d.status === 'outstanding');
  const rel = f.binder?.published;
  return h('section', { className: 'glp glp-dash', 'aria-label': 'Production' },
    h(ModalHost),
    h('div', { className: 'glp-head' },
      h('h2', null, 'Production'),
      !R.empty && h(Pill, { tone: R.pct === 100 ? 'ok' : 'warn', title: `${R.done} of ${R.total} requirements` }, `${R.pct}% ready`),
      h('span', { className: 'glp-sp' }),
      h(Btn, { primary: true, onClick: () => openAddDepartment() }, '+ Add department'),
      h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, 'Apply show template'),
      h(LinkBtn, { to: prodHref('scope') }, 'Production scope'),
    ),
    !active.length
      ? h(Empty, { title: 'Start building your production.' },
        h('p', { className: 'glp-dim' }, 'This show has no departments yet. Add only what the show needs: a single LED wall is as valid as a full touring production.'),
        h('div', { className: 'glp-row', style: { justifyContent: 'center' } },
          h(Btn, { primary: true, onClick: () => openAddDepartment() }, '+ Add Department'),
          h(Btn, { onClick: () => openModal({ component: ShowTemplateModal }) }, 'Apply Show Template'),
          h(Btn, { onClick: () => { const r = commit('Add standalone equipment', (x) => M.addDepartment(x, 'additional')); r.ok && (location.hash = deptHref('additional')); } }, 'Add Standalone Equipment')))
      : F(
        h('div', { className: 'glp-strip' },
          h('span', null, h('b', null, active.length), ' departments'),
          h('span', null, h('b', null, Object.values(f.production.systems).filter((s) => !s.archived && M.isActive(f, s.dept)).length), ' systems'),
          h('span', null, h('b', null, sum.total), ' items · ', h('b', null, sum.pull), ' company pull'),
          h('span', null, h('b', null, `${sum.confirmed}/${sum.confirmed + sum.unconfirmed}`), ' confirmed'),
          outDeps.length > 0 && h('span', { className: 'glp-bad' }, `${outDeps.length} missing dependenc${outDeps.length > 1 ? 'ies' : 'y'}`),
          sum.unassigned > 0 && h(Link, { to: prodHref('equipment'), className: 'glp-warn' }, `${sum.unassigned} unassigned item${sum.unassigned > 1 ? 's' : ''} to review`),
          sum.shared > 0 && h('span', null, h('b', null, sum.shared), ' shared'),
          h('span', null, 'Release: ', h('b', null, rel ? `binder ${rel.version} published` : 'not released')),
        ),
        h('div', { className: 'glp-grid' }, active.map((id) => h(DeptCard, { key: id, id, R }))),
      ),
  );
}

function DeptCard({ id, R }) {
  const f = useFile();
  const d = getDept(id);
  const st = E.deptStats(f, id);
  const r = R.depts?.[id];
  const rev = M.needsReview(f, id);
  const open = rev ? (R.review ?? []).filter((x) => x.dept === id) : (r?.reqs ?? []).filter((x) => !x.done);
  const addSys = () => { location.hash = deptHref(id); };
  return h('div', { className: 'glp-card', style: { '--glp-c': d.color } },
    h('div', { className: 'glp-row' }, h('b', null, d.parent ? `PPU · ${d.name}` : d.name), h('span', { className: 'glp-sp' }), rev ? h(Pill, { tone: 'warn', title: 'Created from the existing show. Its new checks count once reviewed.' }, 'review') : h(Pill, { tone: r?.pct === 100 ? 'ok' : 'warn' }, `${r?.pct ?? 0}%`)),
    h(Meter, { pct: rev ? 0 : r?.pct ?? 0 }),
    h('div', { className: 'glp-stats' }, h(Stat, { n: st.systems, label: d.systemNoun + 's' }), h(Stat, { n: st.equipment, label: 'items' }), h(Stat, { n: open.length, label: rev ? 'to review' : 'outstanding' })),
    open[0] && h('div', { className: 'glp-faint' }, 'Next: ', fixHref(open[0]) ? h(Link, { to: fixHref(open[0]), className: 'glp-link' }, open[0].label) : open[0].label),
    h('div', { className: 'glp-row' }, h(LinkBtn, { to: deptHref(id), small: true, primary: true }, 'Open department'), h(Btn, { small: true, onClick: addSys }, `+ Add ${d.systemNoun}`)),
  );
}

function ShowTemplateModal() {
  const f = useFile();
  const list = T.byLevel('show').filter((t) => t.id !== 'show-blank');
  const [id, setId] = useState(list[0]?.id);
  const t = T.getTemplate(id);
  const pv = t ? T.preview(t) : null;
  const apply = () => {
    const r = commit(`Apply show template ${t.name}`, (x) => { const res = T.applyTemplate(x, t, { makeScreen: (ff, n) => makeWall(ff, n) }); try { A().recalc(x); } catch {} return res; }, ['home', 'led']);
    if (r.ok) { closeModal(); toast(`${t.name} applied: ${r.result.departments.length} departments added, ${r.result.systems.length} systems, ${r.result.equipment.length} items (new records).`); }
  };
  return h(Modal, { title: 'Apply show template', footer: F(h(Btn, { primary: true, onClick: apply, disabled: !t }, 'Apply to this show'), h(Btn, { onClick: closeModal }, 'Cancel')) },
    h(Select, { value: id, onChange: setId, options: list.map((x) => [x.id, x.name + (x.user ? ' (saved)' : '')]) }),
    pv && F(
      h('p', { className: 'glp-dim' }, t.description),
      h('p', { className: 'glp-faint' }, `Adds departments: ${pv.departments.map((d) => getDept(d).name + (M.isActive(f, d) ? ' (already in scope)' : '')).join(', ')}. Existing systems and equipment are kept; the template adds ${pv.systems.length} systems and ${pv.lines.length} requirement lines.`),
      h('ul', { className: 'glp-faint' }, pv.systems.map((s, i) => h('li', { key: i }, `${getDept(s.dept).name}: ${s.name}`))),
    ));
}

// ---------------------------------------------------------------- overview / scope / info

function Overview() {
  const f = useFile();
  const R = useReadiness(f);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show overview'), h('h2', null, f.show?.name || 'Untitled show')), h('span', { className: 'glp-dim' }, [f.show?.client, f.show?.venueName, f.show?.city, f.show?.showDate].filter(Boolean).join(' · '))),
    h(Dashboard),
    f.production?.migration && h('div', { className: 'glp-panel' }, h('div', { className: 'glp-cap' }, 'Converted from an earlier GENLOCK show'),
      h('p', { className: 'glp-dim' }, `On ${new Date(f.production.migration.at).toLocaleString()} this show was given a production scope from its existing data: ${f.production.migration.report.departments.map((d) => getDept(d)?.name).join(', ') || 'no departments'}; ${f.production.migration.report.equipment} equipment records (one per device), ${f.production.migration.report.unassigned} to review. Nothing in the original show was changed.`)),
    R.review.length > 0 && h('div', { className: 'glp-panel' }, R.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) }))),
  );
}

function ScopeView() {
  const f = useFile();
  const active = M.activeDepts(f);
  const archived = M.archivedDepts(f);
  if (location.hash.includes('add=1')) setTimeout(() => { history.replaceState(null, '', location.hash.replace(/[?&]add=1/, '')); openAddDepartment(); }, 0);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show overview'), h('h2', null, 'Production scope')), h('span', { className: 'glp-sp' }), h(Btn, { primary: true, onClick: () => openAddDepartment() }, '+ Add department')),
    h('p', { className: 'glp-dim' }, 'Departments in scope get a workspace, navigation, dashboard card, readiness checks and report sections. Departments out of scope contribute nothing. Removing a populated department archives it so it can be restored.'),
    h('div', { className: 'glp-grid' }, topLevel().flatMap((d) => (d.container ? childrenOf(d.id) : [d])).map((d) => {
      const on = active.includes(d.id);
      const arc = archived.includes(d.id);
      const st = E.deptStats(f, d.id);
      return h('div', { key: d.id, className: 'glp-card', 'data-off': !on || undefined, style: { '--glp-c': d.color } },
        h('div', { className: 'glp-row' }, h('b', null, d.parent ? `PPU · ${d.name}` : d.name), h('span', { className: 'glp-sp' }), h(Pill, { tone: on ? 'ok' : arc ? 'warn' : undefined }, on ? 'In scope' : arc ? 'Archived' : 'Not in scope')),
        on && h('div', { className: 'glp-faint' }, `${st.systems} systems · ${st.equipment} items`),
        h('div', { className: 'glp-row' },
          on ? F(h(LinkBtn, { to: deptHref(d.id), small: true, primary: true }, 'Open'), h(Btn, { small: true, danger: true, onClick: () => openRemoval(d.id) }, 'Remove…'))
            : arc ? h(Btn, { small: true, primary: true, onClick: () => commit(`Restore ${d.name}`, (x) => M.restoreDepartment(x, d.id)) }, 'Restore archived department')
              : h(Btn, { small: true, onClick: () => commit(`Add ${d.name}`, (x) => M.addDepartment(x, d.id)) }, `+ Add ${d.name}`)),
      );
    })),
  );
}

const INFO = [
  ['name', 'Show name'], ['client', 'Client'], ['venueName', 'Venue'], ['city', 'City'], ['location', 'Location'],
  ['showDate', 'Show date', 'date'], ['showDates', 'Show dates'], ['loadInDate', 'Load-in date', 'date'], ['loadOutDate', 'Load-out date', 'date'],
  ['projectLead', 'Project lead'], ['jobNumber', 'Job number'],
];
function InfoView() {
  const f = useFile();
  const s = f.show ?? {};
  const set = (k, v) => commit(`Set ${k}`, (x) => { x.show[k] = v; }, ['home', 'binder']);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show overview'), h('h2', null, 'Show information'))),
    h('div', { className: 'glp-panel' }, h('div', { className: 'glp-form' },
      INFO.map(([k, l, type]) => h(Field, { key: k, label: l }, h(Input, { type: type ?? 'text', value: s[k] ?? '', onCommit: (v) => set(k, v) }))),
      h(Field, { label: 'Notes', wide: true }, h('textarea', { defaultValue: s.notes ?? '', onBlur: (e) => e.target.value !== (s.notes ?? '') && set('notes', e.target.value) })),
    )),
    h('p', { className: 'glp-faint' }, 'Load-in, doors and show times stay on Home as before.'),
  );
}

// ---------------------------------------------------------------- equipment summary

function EquipmentView() {
  const f = useFile();
  const [tab, setTab] = useState('all');
  const rows = E.consolidated(f);
  const sum = E.summary(f);
  const live = Object.values(f.production.equipment).filter((e) => E.counts(f, e));
  const unassigned = live.filter((e) => e.ownerDept === 'unassigned');
  const owners = [['shared', 'Shared resources'], ...M.activeDepts(f).map((d) => [d, getDept(d).name])];
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'Equipment summary')), h('span', { className: 'glp-sp' }),
      h(Btn, { onClick: () => download(fname(f, 'equipment.csv'), X.equipmentCsv(f)) }, 'Export all (CSV)'),
      h(Btn, { onClick: () => download(fname(f, 'consolidated.csv'), X.consolidatedCsv(f)) }, 'Consolidated (CSV)'),
      h(Btn, { onClick: () => download(fname(f, 'company_pull.csv'), X.pullCsv(f)) }, 'Company pull (CSV)'),
      h(Btn, { onClick: () => download(fname(f, 'scope_report.txt'), X.reportText(f, {}), 'text/plain') }, 'Scope report')),
    h('div', { className: 'glp-strip' },
      h('span', null, h('b', null, sum.total), ' required'), h('span', null, h('b', null, sum.pull), ' company pull'), h('span', null, h('b', null, sum.external), ' external / subrental / TBD'),
      h('span', null, h('b', null, sum.lines), ' lines'), h('span', null, h('b', null, sum.shared), ' shared records (counted once)'), sum.overridden > 0 && h('span', null, h('b', null, sum.overridden), ' overridden calculations')),
    h('div', { className: 'glp-tabs' }, [['all', 'Consolidated'], ['pull', 'Company pull'], ['dept', 'By department'], ['review', `Unassigned · ${unassigned.length}`]].map(([k, l]) => h('button', { key: k, type: 'button', className: 'glp-tab', 'aria-selected': tab === k, onClick: () => setTab(k) }, l))),
    tab === 'review'
      ? h('div', { className: 'glp-panel' },
        h('p', { className: 'glp-dim' }, 'Records whose owner could not be worked out safely (usually from an older show or a device added in the design tools). Nothing is discarded: give each an owner, or move it to Shared resources.'),
        unassigned.length ? h('table', { className: 'glp-table' }, h('tbody', null, unassigned.map((e) => h('tr', { key: e.id }, h('td', null, e.name, h('div', { className: 'glp-faint' }, [e.category, e.model].filter(Boolean).join(' · '))),
          h('td', null, h(Select, { value: '', onChange: (v) => v && commit(`Assign ${e.name}`, (x) => E.updateEquipment(x, e.id, { ownerDept: v, ownerSystem: null, shared: v === 'shared' })), options: [['', 'Assign to…'], ...owners] })))))) : h('p', { className: 'glp-faint' }, 'Nothing to review.'))
      : tab === 'dept'
        ? h('div', null, [...M.activeDepts(f), 'shared'].map((d) => { const items = d === 'shared' ? live.filter((e) => e.ownerDept === 'shared') : E.equipmentForDept(f, d); return h('div', { key: d, className: 'glp-panel', style: { marginBottom: 10 } }, h('h3', null, d === 'shared' ? 'Shared resources' : getDept(d).name, ` · ${items.length}`), h(GearTable, { rows: items, dept: d === 'shared' ? null : d, showOwner: true })); }))
        : h('div', { className: 'glp-panel' }, h('table', { className: 'glp-table' },
          h('thead', null, h('tr', null, ['Item', 'Category', 'Total', 'Company pull', 'External', 'Departments', 'iCodes'].map((x) => h('th', { key: x, className: ['Total', 'Company pull', 'External'].includes(x) ? 'glp-num' : undefined }, x)))),
          h('tbody', null, (tab === 'pull' ? rows.filter((r) => r.pull > 0) : rows).map((r) => h('tr', { key: r.key },
            h('td', null, r.name, h('div', { className: 'glp-faint' }, [r.manufacturer, r.model].filter(Boolean).join(' '))), h('td', { className: 'glp-faint' }, r.category),
            h('td', { className: 'glp-num' }, r.total), h('td', { className: 'glp-num' }, r.pull), h('td', { className: 'glp-num' }, r.total - r.pull),
            h('td', { className: 'glp-faint' }, r.depts.map((d) => (d === 'shared' ? 'Shared' : d === 'unassigned' ? 'Unassigned' : getDept(d)?.name)).join(', ')), h('td', { className: 'glp-faint' }, r.icodes.join(' ')))))),
          !rows.length && h('p', { className: 'glp-faint' }, 'No equipment yet.')),
  );
}

function SharedView() {
  const f = useFile();
  const items = Object.values(f.production.equipment).filter((e) => E.counts(f, e) && (e.ownerDept === 'shared' || (e.associated ?? []).length));
  const racks = Object.values(f.racks ?? {});
  const [v, setV] = useState('');
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'Shared resources'))),
    h('p', { className: 'glp-dim' }, 'Gear used by more than one department, or by the show as a whole (power, network). One record each, counted once, shown in every workspace that uses it.'),
    h('div', { className: 'glp-panel' }, h(GearTable, { rows: items, showOwner: true }),
      h('div', { className: 'glp-row' }, h('input', { placeholder: 'Add a shared item…', value: v, onChange: (e) => setV(e.target.value), onKeyDown: (e) => e.key === 'Enter' && v.trim() && (commit(`Add ${v}`, (x) => E.addEquipment(x, { name: v, ownerDept: 'shared', shared: true })), setV('')) }), h(Btn, { disabled: !v.trim(), onClick: () => { commit(`Add ${v}`, (x) => E.addEquipment(x, { name: v, ownerDept: 'shared', shared: true })); setV(''); } }, '+ Add'))),
    h('div', { className: 'glp-panel' }, h('h3', null, 'Racks'), racks.length ? h('table', { className: 'glp-table' }, h('tbody', null, racks.map((r) => { const a = f.production.rackAssignments?.[r.id]; return h('tr', { key: r.id }, h('td', null, r.name), h('td', { className: 'glp-faint' }, `${r.ru ?? ''} RU`), h('td', null, h(Select, { value: a?.dept ?? 'shared', onChange: (d) => commit(`Assign ${r.name}`, (x) => C.assignRack(x, r.id, d)), options: [['shared', 'Shared / show'], ...M.activeDepts(f).map((d) => [d, getDept(d).name])] }))); }))) : h('p', { className: 'glp-faint' }, 'No racks in this show.'), h(Link, { to: href('racks', 'builder'), className: 'glp-link' }, 'Open rack builder →')),
  );
}

function ConnectionsView() {
  const f = useFile();
  const list = Object.values(f.production.connections);
  const legacy = Object.values(f.cables ?? {});
  const by = {};
  for (const c of legacy) { const d = C.legacyCableDept(f, c); by[d] = (by[d] ?? 0) + 1; }
  const ep = (x) => (x.external ? `External · ${x.external}` : `${getDept(x.dept)?.name ?? x.dept} · ${f.production.systems[x.systemId]?.name ?? ''} ${x.label ?? ''}`);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'Signal flow & connections')), h('span', { className: 'glp-sp' }), h(LinkBtn, { to: href('signal', 'cables') }, 'Cable schedule'), h(LinkBtn, { to: href('signal', 'plan') }, 'Signal plan'), h(LinkBtn, { to: href('racks', 'patch-panels') }, 'Patch panels')),
    h('div', { className: 'glp-panel' }, h('h3', null, `System connections · ${list.length}`), h('p', { className: 'glp-faint' }, 'One record per connection; a cross-department connection appears in both workspaces.'),
      list.length ? h('table', { className: 'glp-table' }, h('tbody', null, list.map((c) => h('tr', { key: c.id }, h('td', null, ep(c.from)), h('td', null, '→'), h('td', null, ep(c.to)), h('td', { className: 'glp-faint' }, [c.type, c.length ? `${c.length} ft` : ''].filter(Boolean).join(' · ')), h('td', null, C.isCrossDept(c) && h(Badge, { k: 'shared' }, 'cross-department')))))) : h('p', { className: 'glp-faint' }, 'Add connections from a system in its department workspace.')),
    h('div', { className: 'glp-panel' }, h('h3', null, `Cable schedule · ${legacy.length} cables`), h('p', { className: 'glp-faint' }, 'Physical cable runs stay in GENLOCK’s cable schedule (one record each). By department:'),
      h('div', { className: 'glp-row' }, Object.entries(by).map(([d, n]) => h(Pill, { key: d }, `${d === 'shared' ? 'Shared' : d === 'unassigned' ? 'Unattributed' : getDept(d)?.name ?? d} · ${n}`)))),
  );
}

function PowerView() {
  const f = useFile();
  let led = null;
  try { led = A().derive(f)?.derived?.led ?? null; } catch {}
  const rows = [];
  for (const d of [...M.activeDepts(f), 'shared']) {
    const items = d === 'shared' ? Object.values(f.production.equipment).filter((e) => E.counts(f, e) && e.ownerDept === 'shared') : E.equipmentForDept(f, d).filter((e) => e.ownerDept === d);
    let w = 0, unknown = 0;
    for (const e of items) { const pw = f.gearProfiles?.[e.profileId]?.w; if (typeof pw === 'number' && e.calcKey !== 'tiles' && e.calcKey !== 'spares') w += pw * E.qtyOf(e); else if (e.role === 'primary' && e.calcKey !== 'tiles' && e.calcKey !== 'spares') unknown++; }
    if (d === 'screens' && led) w += led.reduce((a, x) => a + (x.kW ?? 0) * 1000, 0);
    rows.push({ d, w, unknown });
  }
  const total = rows.reduce((a, r) => a + r.w, 0);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'Power summary')), h('span', { className: 'glp-sp' }), M.isActive(f, 'screens') && h(LinkBtn, { to: href('led', 'power-plan') }, 'LED power plan'), h(LinkBtn, { to: href('racks', 'distro') }, 'Distro')),
    h('div', { className: 'glp-note' }, 'Estimate only: gear-profile maximum watts × quantity, plus the LED power plan’s maximum for screens. It is not a distribution plan; circuits and distro patching stay in the LED power plan and Distro tools.'),
    h('div', { className: 'glp-panel' }, h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['Department', 'Max W (est.)', 'kW', 'Primary items without a wattage'].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, rows.map((r) => h('tr', { key: r.d }, h('td', null, r.d === 'shared' ? 'Shared resources' : getDept(r.d).name), h('td', { className: 'glp-num' }, Math.round(r.w)), h('td', { className: 'glp-num' }, (r.w / 1000).toFixed(1)), h('td', { className: r.unknown ? 'glp-warn' : 'glp-faint' }, r.unknown))),
        h('tr', null, h('td', null, h('b', null, 'Total')), h('td', { className: 'glp-num' }, h('b', null, Math.round(total))), h('td', { className: 'glp-num' }, h('b', null, (total / 1000).toFixed(1))), h('td', null))))),
  );
}

function RentalWorksView() {
  const f = useFile();
  const quotes = Object.values(f.quoteImports ?? {});
  const linked = Object.values(f.production.equipment).filter((e) => E.counts(f, e) && (e.rwRef?.icode || e.rwRef?.quote));
  const fromQuote = Object.values(f.production.equipment).filter((e) => E.counts(f, e) && e.origin === 'quote').length;
  const QL = f.production.quoteLink;
  const runLink = () => {
    const r = commit('Link quote lines to the production scope', (x) => linkQuotes(x));
    r.ok && toast(`${r.result.linked} existing item${r.result.linked === 1 ? '' : 's'} linked · ${r.result.added} line${r.result.added === 1 ? '' : 's'} added${r.result.unmatched ? ` · ${r.result.unmatched} not matched` : ''}`);
  };
  const runUnlink = () => {
    const r = commit('Remove quote-linked lines from the production scope', (x) => unlinkQuotes(x));
    r.ok && toast(`${r.result.removed} line${r.result.removed === 1 ? '' : 's'} removed${r.result.kept ? ` · ${r.result.kept} confirmed or cased line${r.result.kept === 1 ? '' : 's'} kept` : ''}`);
  };
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'RentalWorks')), h('span', { className: 'glp-sp' }), h(LinkBtn, { to: href('planning', 'packages') }, 'Equipment planning (quotes)')),
    h('p', { className: 'glp-dim' }, 'Imported RentalWorks quotes and order lines stay exactly as imported. Confirmations, serials, shortages and returns keep coming from RentalWorks through the shared show connection (GENLOCK pill → Pull lines), unchanged by the production scope.'),
    quotes.length > 0 && h('div', { className: 'glp-panel' },
      h('div', { className: 'glp-row' }, h('h3', null, 'Quote lines in the production scope'), h('span', { className: 'glp-sp' }), h(Btn, { small: true, primary: true, onClick: runLink }, fromQuote || QL ? 'Re-link quote lines' : 'Link quote lines to scope'), (fromQuote > 0 || linked.some((e) => e.rwRef?.auto)) && h(Btn, { small: true, onClick: runUnlink }, 'Remove quote-linked lines')),
      h('p', { className: 'glp-dim' }, 'Each top-level quote line and its direct parts becomes one equipment record on the system its quote section maps to, carrying the I-Code. Gear already in the show (rack units, processors, distribution) takes the I-Code of its line instead of being added twice. Kit contents below that level stay on the quote. Confirmed records keep their quantity and status.'),
      QL ? h('div', { className: 'glp-faint' }, `Last linked ${String(QL.at ?? '').replace('T', ' ').slice(0, 16)} · ${QL.linked} existing item${QL.linked === 1 ? '' : 's'} given an I-Code · ${QL.added} line${QL.added === 1 ? '' : 's'} added${QL.updated ? ` · ${QL.updated} quantity update${QL.updated === 1 ? '' : 's'}` : ''}${QL.unmatched ? ` · ${QL.unmatched} with no matching system` : ''} · ${fromQuote} quote line${fromQuote === 1 ? '' : 's'} in scope now`) : h('div', { className: 'glp-faint' }, 'Not linked yet.')),
    quotes.length ? quotes.map((q) => {
      const bySys = {};
      for (const r of q.rows ?? []) (bySys[r.system || r.section || '—'] ??= []).push(r);
      return h('div', { key: q.id, className: 'glp-panel' }, h('h3', null, `Quote ${q.quoteNo} · ${q.meta?.title ?? ''}`), h('div', { className: 'glp-faint' }, `${(q.rows ?? []).length} lines · ${q.status ?? ''}`),
        h('table', { className: 'glp-table' }, h('thead', null, h('tr', null, ['System on quote', 'Lines', 'Production system'].map((x) => h('th', { key: x }, x)))),
          h('tbody', null, Object.entries(bySys).map(([s, rs]) => { const T = quoteTarget(f, q, s); const dn = T ? getDept(T.dept)?.name ?? T.dept : ''; return h('tr', { key: s }, h('td', null, s), h('td', { className: 'glp-num' }, rs.length), h('td', null, T && T.systems.length ? h(Link, { to: deptHref(T.dept), className: 'glp-link' }, `${dn} · ${T.systems.map((x) => x.name).join(' + ')}`) : T ? h('span', { className: 'glp-faint' }, `${dn} · shared (made on link)`) : h('span', { className: 'glp-faint' }, 'not matched: add the department to the scope'))); }))));
    }) : h('p', { className: 'glp-faint' }, 'No RentalWorks quote imported for this show.'),
    h('div', { className: 'glp-panel' }, h('h3', null, `Equipment with RentalWorks references · ${linked.length}`), h(GearTable, { rows: linked, showOwner: true })),
  );
}

function ReadinessView() {
  const f = useFile();
  const R = useReadiness(f);
  const deps = M.dependencyList(f);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Show operations'), h('h2', null, 'Readiness & release')), h(Pill, { tone: R.pct === 100 ? 'ok' : 'warn' }, `${R.pct}% · ${R.done}/${R.total}`), h('span', { className: 'glp-sp' }), h(LinkBtn, { to: href('binder') }, 'Show binder & release')),
    R.empty && h('div', { className: 'glp-note' }, 'This show has no production scope yet, so it cannot be ready. Add a department or standalone equipment.'),
    h('div', { className: 'glp-panel' }, h('h3', null, 'Show'), R.global.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) }))),
    R.steps.length > 0 && h('div', { className: 'glp-panel' }, h('h3', null, 'Plan steps that apply to this scope'), R.steps.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })), h('p', { className: 'glp-faint' }, 'Steps for departments that are not in scope are left out and do not lower the percentage. Release approval rules are unchanged.')),
    Object.values(R.depts).map((d) => h('div', { key: d.id, className: 'glp-panel', style: { '--glp-c': getDept(d.id).color } }, h('div', { className: 'glp-row' }, h('h3', null, d.name), h(Pill, { tone: d.pct === 100 ? 'ok' : 'warn' }, `${d.pct}%`)), h(Meter, { pct: d.pct }), d.reqs.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) })))),
    deps.length > 0 && h('div', { className: 'glp-panel' }, h('h3', null, 'Dependencies'), deps.map((d) => h(DependencyControl, { key: d.key, dep: d }))),
    R.review.length > 0 && h('div', { className: 'glp-panel' }, h('h3', null, 'Review'), R.review.map((r) => h(Req, { key: r.id, r, fixTo: fixHref(r) }))),
  );
}

function TemplatesView() {
  const f = useFile();
  const all = T.allTemplates();
  const [, force] = useState(0);
  const lv = [['show', 'Show templates'], ['department', 'Department templates'], ['system', 'System templates'], ['equipment', 'Equipment & support kits']];
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Library'), h('h2', null, 'Production templates')), h('span', { className: 'glp-sp' }),
      h(Btn, { onClick: () => { const t = T.saveUserTemplate(T.showToTemplate(getFile())); toast(`Saved “${t.name}”.`); force((n) => n + 1); } }, 'Save this show’s scope as a template'),
      h(LinkBtn, { to: href('planning', 'templates') }, 'GENLOCK show & rack templates')),
    h('p', { className: 'glp-dim' }, 'Built-in templates list generic requirement lines (supply to be determined, unconfirmed). Your saved templates keep exactly what you saved. Applying always creates new records.'),
    lv.map(([level, title]) => h('div', { key: level, className: 'glp-panel' }, h('h3', null, title),
      h('table', { className: 'glp-table' }, h('tbody', null, all.filter((t) => t.level === level).map((t) => {
        const pv = T.preview(t);
        return h('tr', { key: t.id }, h('td', null, h('b', null, t.name), t.user ? ' ' : '', t.user && h(Badge, { k: 'template' }, 'saved'), h('div', { className: 'glp-faint' }, t.description)),
          h('td', { className: 'glp-faint' }, pv.departments.map((d) => getDept(d)?.name).join(', ')), h('td', { className: 'glp-faint glp-num' }, `${pv.systems.length} sys · ${pv.lines.length} lines`),
          h('td', { style: { whiteSpace: 'nowrap' } },
            level === 'show' ? h(Btn, { small: true, onClick: () => openModal({ component: ShowTemplateModal }) }, 'Apply…') : h(Btn, { small: true, onClick: () => openModal({ component: TemplateApplyModal, props: { dept: t.dept ?? null, level } }) }, 'Apply…'),
            t.user && h(Btn, { small: true, danger: true, onClick: () => { T.deleteUserTemplate(t.id); force((n) => n + 1); } }, 'Delete')));
      }))))),
  );
}

// ---------------------------------------------------------------- navigation hooks

/** Groups the menu lets you fold (see ui/menufold.js). */
const FOLD = { fold: true };

/** GENLOCK menu groups built from the active scope. */
export function menuGroups(file, ctx, dflt) {
  if (!file?.production) return dflt;
  const hash = location.hash.replace(/^#/, '');
  const cur = (p) => hash === p || hash.startsWith(p + '/') || hash.startsWith(p + '?');
  const P = (slug) => A().Ku('production', slug);
  const it = (key, label, to, color) => ({ key, label, href: to, current: cur(to), color });
  const base = (k) => ctx.items.find((x) => x.key === k);
  const showFile = dflt[dflt.length - 1];
  const prodItems = M.activeDepts(file).map((d) => { const D = getDept(d); return it(`glp-${d}`, D.parent ? `PPU · ${D.name}` : D.name, P(d), D.color); });
  return [
    ['', [base('home'), base('planning')].filter(Boolean)],
    ['Show overview', [it('glp-info', 'Show information', P('info')), it('glp-scope', 'Production scope', P('scope'))], FOLD],
    ['Production', [...prodItems, { key: 'glp-add', label: '+ Add department', href: P('scope') + '?add=1', color: '#7FD6CF' }], FOLD],
    ['Engineering', [it('glp-pm', 'PM workspace', P('pm')), it('glp-add', '+ Add to show', P('add')), it('glp-rack', 'Rack builder', P('rack')), it('glp-cabling', 'Show cabling', P('cabling')), it('glp-flow', 'Signal flow', P('flow')), it('glp-looms', 'Routing, looms & cases', P('looms')), it('glp-exports', 'Exports & labels', P('exports')), it('glp-crew', 'Crew patch', P('crew')), it('glp-trace', 'Signal trace', P('trace')), it('glp-validation', 'Validation', P('validation')), it('glp-revisions', 'Revisions', P('revisions'))], FOLD],
    ['Show operations', [
      it('glp-eq', 'Equipment summary', P('equipment')),
      { ...(base('signal') ?? it('signal', 'Cables', A().Ku('signal', 'cables'))), label: 'Signal flow & patch' },
      ...(Object.keys(file.racks ?? {}).length || ['engineering', 'servers', 'switching', 'screens'].some((d) => M.isActive(file, d)) ? [{ ...(base('racks') ?? it('racks', 'Racks', A().Ku('racks'))), label: 'Racks' }] : []),
      it('glp-power', 'Power summary', P('power')),
      ...(base('venue') ? [base('venue')] : []),
      { ...(base('truck') ?? it('truck', 'Truck pack', A().Ku('truck'))), label: 'Cases & truck pack' },
      it('glp-rw', 'RentalWorks', P('rentalworks')),
      it('glp-ready', 'Readiness & release', P('readiness')),
      ...(base('binder') ? [base('binder')] : []),
    ], FOLD],
    showFile,
  ];
}

/** Section bar for /production: only views for departments in scope. */
export function navSplit(file, tool, items, dflt) {
  if (tool !== 'production' || !file?.production) return dflt;
  const active = new Set(M.activeDepts(file));
  const keep = items.filter((x) => !getDept(x.key) || active.has(x.key));
  const by = new Map(keep.map((x) => [x.key, x]));
  const pick = (ks) => ks.map((k) => by.get(k)).filter(Boolean);
  const depts = DEPARTMENTS.filter((d) => active.has(d.id)).map((d) => d.id);
  // Same width budget as GENLOCK's other section bars: four tabs, the rest under More.
  const rowDepts = depts.length <= 2 ? depts : depts.slice(0, 2);
  return {
    row: pick(['overview', ...rowDepts, 'equipment']),
    more: [
      ['Departments', pick(depts.slice(rowDepts.length))],
      ['Engineering', pick(['pm', 'add', 'rack', 'patch', 'cabling', 'flow', 'looms', 'exports', 'crew', 'trace', 'validation', 'revisions'])],
      ['Show operations', pick(['shared', 'connections', 'power', 'rentalworks', 'readiness'])],
      ['Show overview & library', pick(['scope', 'info', 'templates'])],
    ].filter((g) => g[1].length),
  };
}
