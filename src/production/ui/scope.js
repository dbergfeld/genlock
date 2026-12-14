// Production scope UI: department picker (new show + add department), removal impact
// review, route gate for unavailable workspaces, new-show integration.
import { h, F, useState, useFile, getFile, commit, openModal, closeModal, prodHref, Link, A, R, toast } from './runtime.js';
import { Btn, Modal, Pill, Field, Select } from './widgets.js';
import { DEPARTMENTS, topLevel, childrenOf, getDept, deptForTool, PROVIDERS } from '../registry.js';
import * as M from '../model.js';
import * as RD from '../readiness.js';
import * as T from '../templates.js';
import { makeWall } from './walls.js';

export const deptSlug = (id) => id; // production/<dept>
export const deptHref = (id) => prodHref(deptSlug(id));

const DESC = {
  screens: 'LED walls and screen systems: design, processing, data, power, cable & support gear.',
  rigging: 'Truss, motors, ground support and rigging hardware. Planning only.',
  ppu: 'Cameras, switching and engineering. Pick any combination.',
  servers: 'Media servers and playback systems, outputs and support gear.',
  additional: 'Standalone equipment that is not part of another department.',
};

/** Department cards. `value` = selected ids, `onToggle(id, on)`; locked = already active. */
export function DeptPicker({ value, onToggle, locked = [], archived = [] }) {
  const sel = new Set(value);
  return h('div', { className: 'glp-depts' },
    topLevel().map((d) => {
      const kids = childrenOf(d.id);
      const on = d.container ? kids.some((k) => sel.has(k.id)) : sel.has(d.id);
      const isLocked = !d.container && locked.includes(d.id);
      return h('div', { key: d.id, className: 'glp-dept', 'aria-pressed': on || isLocked, style: { '--glp-c': d.color }, role: d.container ? 'group' : undefined, 'aria-label': d.name },
        h('button', {
          type: 'button', className: 'glp-link', style: { color: 'inherit', textAlign: 'left' }, disabled: isLocked,
          'aria-pressed': on || isLocked,
          onClick: () => (d.container ? onToggle(kids[0].id, !on, kids.map((k) => k.id)) : onToggle(d.id, !on)),
        }, h('b', null, `${on || isLocked ? '✓' : '+'} ${d.name}`)),
        h('small', null, isLocked ? 'Already in this show' : archived.includes(d.id) ? 'Archived: adding restores it' : DESC[d.id]),
        kids.length > 0 && h('div', { className: 'glp-subs' }, kids.map((k) =>
          h('label', { key: k.id }, h('input', { type: 'checkbox', checked: sel.has(k.id) || locked.includes(k.id), disabled: locked.includes(k.id), onChange: (e) => onToggle(k.id, e.target.checked) }), k.name))),
      );
    }),
  );
}

// ---------------------------------------------------------------- Add department

export function AddDepartmentModal({ preset = [] }) {
  const f = useFile();
  const [sel, setSel] = useState(preset);
  const active = M.activeDepts(f);
  const archived = M.archivedDepts(f);
  const toggle = (id, on, group) => {
    if (group && !on) return setSel(sel.filter((x) => !group.includes(x)));
    setSel(on ? [...new Set([...sel, id])] : sel.filter((x) => x !== id));
  };
  const add = () => {
    const names = sel.map((id) => getDept(id).name).join(', ');
    const r = commit(`Add ${names} to the production scope`, (d) => M.setScope(d, sel));
    if (r.ok) {
      closeModal();
      toast(`${names} added. Its workspace is empty until you add systems or equipment.`);
      if (sel.length === 1) location.hash = deptHref(sel[0]);
    }
  };
  return h(Modal, {
    title: 'Add department',
    footer: F(h(Btn, { primary: true, disabled: !sel.length, onClick: add }, sel.length ? `Add ${sel.length} department${sel.length > 1 ? 's' : ''}` : 'Pick a department'), h(Btn, { onClick: closeModal }, 'Cancel')),
  },
  h('p', { className: 'glp-dim' }, 'Adding a department creates its empty workspace, adds it to navigation and the dashboard, and registers its readiness checks. No equipment is added unless you apply a template or package.'),
  h('div', { className: 'glp-ns' }, h(DeptPicker, { value: sel, onToggle: toggle, locked: active, archived })));
}

export const openAddDepartment = (preset) => openModal({ component: AddDepartmentModal, props: { preset } });

// ---------------------------------------------------------------- Removal impact review

export function RemovalModal({ dept }) {
  const f = useFile();
  const d = getDept(dept);
  const imp = M.removalImpact(f, dept, (x) => RD.readiness(x));
  const others = M.activeDepts(f).filter((x) => x !== dept);
  const [mode, setMode] = useState('move-shared');
  const [to, setTo] = useState(others[0] ?? '');
  const L = (n, label, list) => h('li', null, h('b', null, n), ' ', label, list?.length ? h('span', { className: 'glp-faint' }, ` · ${list.slice(0, 6).join(', ')}${list.length > 6 ? '…' : ''}`) : null);
  const go = () => {
    const r = commit(imp.populated ? `Archive ${d.name}` : `Remove ${d.name} from the scope`, (x) => M.archiveDepartment(x, dept, { shared: mode, reassignTo: to }));
    if (r.ok) {
      closeModal();
      toast(imp.populated ? `${d.name} archived. Restore it any time from Production scope.` : `${d.name} removed from the scope.`);
      if (location.hash.includes(`/production/${dept}`)) location.hash = prodHref('scope');
    }
  };
  return h(Modal, {
    title: `Remove ${d.name}?`, color: d.color,
    footer: F(
      h(Btn, { primary: true, onClick: go }, imp.populated ? 'Archive department' : 'Remove from scope'),
      h(Btn, { onClick: closeModal }, 'Cancel'),
    ),
  },
  imp.populated
    ? F(
      h('p', { className: 'glp-dim' }, `${d.name} has records. It will be archived, not deleted: everything stays in the show file and Restore brings it back as it was. LED designs, racks, cables and truck cases made in the other tools are never touched.`),
      h('ul', { className: 'glp-dim' },
        L(imp.systems.length, 'systems', imp.systems.map((s) => s.name)),
        L(imp.equipment.length, 'equipment records owned', imp.equipment.map((e) => e.name)),
        L(imp.shared.length, 'shared with other departments', imp.shared.map((e) => e.name)),
        L(imp.connections.length, 'cross-department connections'),
        L(imp.cases.length + imp.legacyCases.length, 'case assignments'),
        L(imp.racks.length, 'racks assigned'),
        L(imp.rentalworks.length, 'RentalWorks-linked records'),
        L(imp.approvals.length, 'confirmed records'),
        L(imp.legacyData.length, 'linked LED wall designs (kept as they are)'),
      ),
      imp.readiness && h('p', { className: 'glp-dim' }, `Readiness: ${imp.readiness.before.pct}% (${imp.readiness.before.total} checks) → ${imp.readiness.after.pct}% (${imp.readiness.after.total} checks).`),
      imp.shared.length > 0 && h('div', { className: 'glp-panel' },
        h('div', { className: 'glp-cap' }, 'Shared equipment'),
        h('label', { className: 'glp-row' }, h('input', { type: 'radio', name: 'glp-sh', checked: mode === 'move-shared', onChange: () => setMode('move-shared') }), 'Move to Shared resources (still counted once, other departments keep it)'),
        others.length > 0 && h('label', { className: 'glp-row' }, h('input', { type: 'radio', name: 'glp-sh', checked: mode === 'reassign', onChange: () => setMode('reassign') }), 'Reassign to ',
          h(Select, { value: to, onChange: setTo, options: others.map((o) => [o, getDept(o).name]) })),
      ),
    )
    : h('p', { className: 'glp-dim' }, `${d.name} has no systems, equipment or connections, so it is simply taken out of the scope.`));
}

export const openRemoval = (dept) => openModal({ component: RemovalModal, props: { dept } });

// ---------------------------------------------------------------- dependency control

export function DependencyControl({ dep }) {
  const set = (status, provider) => commit(`${dep.label}: ${status}`, (x) => M.setDependency(x, dep.key, { status, provider }));
  const tone = { internal: 'ok', external: 'info', na: 'info', outstanding: 'bad' }[dep.status];
  const dn = getDept(dep.satisfiedBy);
  return h('div', { className: 'glp-row' },
    h(Pill, { tone }, dep.status === 'outstanding' ? 'Outstanding' : dep.status === 'internal' ? `Internal · ${dn.name}` : dep.status === 'external' ? `External · ${dep.provider ?? 'supplier'}` : 'Not applicable'),
    h('span', { className: 'glp-dim' }, dep.label),
    h('span', { className: 'glp-sp' }),
    !M.isActive(getFile(), dep.satisfiedBy) && h(Btn, { small: true, onClick: () => openAddDepartment([dep.satisfiedBy]) }, `+ Add ${dn.name}`),
    h(Select, { value: dep.status === 'external' ? dep.provider ?? PROVIDERS[0] : '', onChange: (v) => (v ? set('external', v) : set('outstanding', null)), options: [['', 'Supplied by…'], ...PROVIDERS.map((p) => [p, p])], 'aria-label': 'Record external provider' }),
    h(Btn, { small: true, onClick: () => set('na', null) }, 'Not applicable'),
  );
}

// ---------------------------------------------------------------- route gate

const gated = new WeakMap();
const gatedBySig = new Map();

export function Gate({ depts, tool }) {
  const names = depts.map((d) => getDept(d).name);
  return h('div', { className: 'glp glp-gate' },
    h('span', { className: 'glp-cap' }, 'Not in this show'),
    h('h2', null, `${names.join(' / ')} ${names.length > 1 ? 'are' : 'is'} not in this show's production scope`),
    h('p', { className: 'glp-dim' }, `This ${A().toolName(tool)} workspace belongs to ${names.join(' or ')}. Add the department to work here, or go back to the show.`),
    h('div', { className: 'glp-row', style: { justifyContent: 'center' } },
      depts.map((d) => h(Btn, { key: d, primary: true, onClick: () => commit(`Add ${getDept(d).name}`, (x) => M.addDepartment(x, d)) }, `+ Add ${getDept(d).name}`)),
      h(Link, { to: prodHref('scope'), className: 'glp-btn' }, 'Production scope'),
      h(Link, { to: '/', className: 'glp-btn' }, 'Home'),
    ));
}

/** Wrap a route component so it renders a gate while its departments are out of scope. */
export function routeGate(toolKey, slug, src, comp) {
  const tool = src ?? toolKey;
  const depts = deptForTool(tool, slug);
  if (!depts || !comp) return comp;
  const key = depts.join(',') + '|' + tool;
  let byComp = gated.get(comp);
  if (!byComp) gated.set(comp, (byComp = new Map()));
  if (byComp.has(key)) return byComp.get(key);
  const Wrapped = (props) => {
    const f = useFile();
    if (!f.production || depts.some((d) => M.isActive(f, d))) return h(comp, props);
    return h(Gate, { depts, tool });
  };
  Wrapped.displayName = 'GLProdGate';
  byComp.set(key, Wrapped);
  gatedBySig.set(key, Wrapped);
  return Wrapped;
}

// ---------------------------------------------------------------- new show

const META = [
  ['client', 'Client', 'text'],
  ['location', 'Location', 'text'],
  ['showDates', 'Show dates', 'text'],
  ['loadInDate', 'Load-in date', 'date'],
  ['loadOutDate', 'Load-out date', 'date'],
  ['projectLead', 'Project lead', 'text'],
  ['jobNumber', 'Job number', 'text'],
];

export function NewShowScope({ l, u }) {
  const meta = l.glMeta ?? {};
  const scope = l.glScope ?? [];
  const setMeta = (k, v) => u({ ...l, glMeta: { ...meta, [k]: v } });
  const toggle = (id, on, group) => {
    let next = group && !on ? scope.filter((x) => !group.includes(x)) : on ? [...new Set([...scope, id])] : scope.filter((x) => x !== id);
    u({ ...l, glScope: next });
  };
  const showTpls = T.byLevel('show');
  const tpl = l.glTpl ? T.getTemplate(l.glTpl) : null;
  const pv = tpl ? T.preview(tpl) : null;
  return h('div', { className: 'glp glp-ns' },
    h('h4', null, 'Step 1 · Show information'),
    h('div', { className: 'glp-form' },
      META.map(([k, label, type]) => h(Field, { key: k, label }, h('input', { type, value: meta[k] ?? '', onChange: (e) => setMeta(k, e.target.value), name: `glp-${k}` }))),
      h(Field, { label: 'Notes', wide: true }, h('textarea', { value: meta.notes ?? '', onChange: (e) => setMeta('notes', e.target.value) })),
    ),
    h('h4', null, 'Step 2 · Production scope'),
    h('p', { className: 'glp-faint', style: { margin: 0 } }, 'Nothing is selected by default. A show can start with no departments and add them at any time. Selecting a department creates its empty workspace; no equipment is added.'),
    h(DeptPicker, { value: scope, onToggle: toggle }),
    h('div', { className: 'glp-row' },
      h('span', { className: 'glp-dim' }, 'Or start from a show template:'),
      h(Select, { value: l.glTpl ?? '', onChange: (v) => u({ ...l, glTpl: v || undefined, from: v ? 'blank' : l.from }), options: [['', 'No show template'], ...showTpls.filter((t) => t.id !== 'show-blank').map((t) => [t.id, t.name + (t.user ? ' (saved)' : '')])], 'aria-label': 'Show template' }),
    ),
    pv && h('div', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, `Template preview · ${tpl.name}`),
      h('p', { className: 'glp-dim' }, tpl.description),
      h('div', { className: 'glp-faint' }, `Departments: ${pv.departments.map((d) => getDept(d)?.name).join(', ') || 'none'} · ${pv.systems.length} systems · ${pv.lines.length} requirement lines (supply to be determined, unconfirmed)`),
      h('ul', { className: 'glp-faint', style: { margin: 0, columns: 2 } }, pv.systems.slice(0, 12).map((s, i) => h('li', { key: i }, `${getDept(s.dept)?.name}: ${s.name}`))),
    ),
  );
}

export function createLabel(l, dflt) {
  if (l.from === 'copy') return 'Duplicate Existing Show';
  if (l.glTpl || l.from === 'template') return 'Create from Template';
  if (l.from === 'quote') return dflt;
  if (l.glScope?.length) return 'Create Show with Selected Departments';
  return 'Create Blank Show';
}

/** After GENLOCK builds the new show file: metadata, scope and template, all on the new file. */
export function afterNewShow(file, l) {
  const meta = l.glMeta ?? {};
  file.show = { ...file.show };
  for (const [k] of META) if (meta[k]) file.show[k] = meta[k];
  if (meta.notes) file.show.notes = meta.notes;
  if (!file.production) return file; // legacy template path: iv() migrates it when opened
  file.production = M.clone(file.production);
  if (l.glScope?.length) {
    M.setScope(file, l.glScope);
    file.production.origin = 'scope';
  }
  if (l.glTpl) {
    const t = T.getTemplate(l.glTpl);
    if (t) {
      T.applyTemplate(file, t, { makeScreen: (f, name) => makeWall(f, name) });
      file.production.origin = 'template';
      file.production.templateId = t.id;
      try { A().recalc?.(file); } catch {}
    }
  }
  // keep GENLOCK's guided plan in step with the chosen scope
  if (file.guide) file.guide = { ...file.guide, scope: { screens: M.isActive(file, 'screens'), racks: ['engineering', 'servers', 'switching', 'cameras'].some((d) => M.isActive(file, d)), cables: true, truck: true } };
  return file;
}

export { DEPARTMENTS };
