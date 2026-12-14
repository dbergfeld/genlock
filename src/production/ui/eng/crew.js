// Crew patch and deployment view (spec 14): phone-first cards with large buttons, one per cable.
import { h, F, useState, useMemo, useEffect, useFile, getFile, commit, toast, Link } from '../runtime.js';
import { Btn, Select, Pill, Empty } from '../widgets.js';
import { G, q, useQuery, whoAmI, setMe } from './common.js';

const TONE = { PLANNED: 'info', ASSIGNED: 'info', PACKED: 'info', PULLED: 'warn', PATCHED: 'warn', TESTED: 'warn', VERIFIED: 'ok', STRUCK: 'info', RETURNED: 'ok' };

function act(label, fn) {
  let probe;
  try { probe = fn(structuredClone(getFile())); } catch (e) { probe = { error: e.message }; }
  if (probe?.error) { toast(probe.error, true); return probe; }
  return commit(label, fn, ['signal', 'crew', 'binder']).result;
}

export function CrewView() {
  const f = useFile();
  const Q = useQuery();
  const [me, setMeState] = useState(whoAmI());
  const [flt, setFlt] = useState(() => ({ q: Q.get('c') ? '' : '', status: '', crew: '', location: '', rack: '', signal: '', loom: '', case: '', kind: Q.get('kind') || '' }));
  const [focus, setFocus] = useState(Q.get('c') || null);
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => {
    const on = () => setOnline(true), off = () => setOnline(false);
    addEventListener('online', on); addEventListener('offline', off);
    return () => { removeEventListener('online', on); removeEventListener('offline', off); };
  }, []);
  const qc = Q.get('c');
  useEffect(() => { if (qc) setFocus(qc); }, [qc]);
  const list = useMemo(() => G.crew.tasks(f, focus ? {} : flt), [f, flt, focus]);
  const shown = focus ? list.filter((t) => t.id === focus) : list;
  const opts = useMemo(() => G.crew.filterOptions(f), [f]);
  const prog = G.crew.progress(f);
  const rev = G.crew.crewRevision(f);
  const set = (k) => (v) => setFlt({ ...flt, [k]: v });
  const saveMe = (v) => { setMeState(v); setMe(v); };
  return h('div', { className: 'gle-crew' },
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Crew'), h('h2', null, 'Patch & deployment')), h('span', { className: 'glp-sp' }),
      h(Pill, { tone: online ? 'ok' : 'warn', title: online ? 'Changes are saved on this device as you go and sync with the show when connected.' : 'Offline: changes are saved on this device and sync when the connection returns.' }, online ? 'Online' : 'Offline · saved on this device')),
    h('div', { className: 'gle-crew-top' },
      h('label', null, 'Your name', h('input', { value: me, placeholder: 'Needed to record who did what', onChange: (e) => saveMe(e.target.value), 'aria-label': 'Your name' })),
      h('div', { className: 'glp-faint' }, rev ? `Working from ${rev.label} (${rev.kind}), issued ${new Date(rev.issuedAt).toLocaleString()}. Cards marked CHANGED differ from it; check with engineering.` : 'No revision has been published to crew yet: these are working-copy instructions.'),
      h('div', { className: 'glp-faint' }, `${prog.total} cables · ` + G.wiring.WORKFLOW.filter((s) => prog.by[s]).map((s) => `${prog.by[s]} ${s.toLowerCase()}`).join(' · ') + (prog.faults ? ` · ${prog.faults} fault` : ''))),
    focus ? h('div', { className: 'glp-row' }, h(Btn, { onClick: () => { setFocus(null); location.hash = q('crew'); } }, '‹ All tasks')) :
      h('details', { className: 'gle-crew-filters', open: !!Object.values(flt).some(Boolean) || undefined },
        h('summary', null, 'Filters'),
        h('div', { className: 'gle-form' },
          h('label', null, 'Search', h('input', { value: flt.q, placeholder: 'C-101, signal, place', onChange: (e) => set('q')(e.target.value) })),
          h('label', null, 'Status', h(Select, { value: flt.status, onChange: set('status'), options: [['', 'Any'], ...G.wiring.WORKFLOW.map((s) => [s, s]), ['FAULT', 'FAULT']] })),
          h('label', null, 'Crew member', h(Select, { value: flt.crew, onChange: set('crew'), options: [['', 'Anyone'], ...(me ? [[me, `Me (${me})`]] : []), ...opts.crew.filter((c) => c !== me).map((c) => [c, c])] })),
          h('label', null, 'Location', h(Select, { value: flt.location, onChange: set('location'), options: [['', 'Anywhere'], ...opts.locations.map((z) => [z, z])] })),
          h('label', null, 'Rack', h(Select, { value: flt.rack, onChange: set('rack'), options: [['', 'Any'], ...opts.racks] })),
          h('label', null, 'Signal', h(Select, { value: flt.signal, onChange: set('signal'), options: [['', 'Any'], ...opts.signals] })),
          h('label', null, 'Loom', h(Select, { value: flt.loom, onChange: set('loom'), options: [['', 'Any'], ...opts.looms] })),
          h('label', null, 'Case', h(Select, { value: flt.case, onChange: set('case'), options: [['', 'Any'], ...opts.cases] })),
          h('label', null, 'Cables', h(Select, { value: flt.kind, onChange: set('kind'), options: [['', 'Internal and external'], ['external', 'External only'], ['internal', 'Internal only']] })))),
    shown.length ? shown.map((t) => h(Task, { key: t.id, t, me, open: !!focus })) : h(Empty, { title: 'No tasks match' }, 'Clear a filter to see more.'));
}

function Task({ t, me, open }) {
  const [rep, setRep] = useState(null); // { type, note }
  const [note, setNote] = useState('');
  const run = (label, fn, ok) => { const r = act(label, fn); if (r && !r.error && ok) toast(ok); return r; };
  return h('article', { className: 'gle-task', 'data-fault': t.fault || undefined, 'aria-label': `Cable ${t.tag}` },
    h('header', null,
      h('strong', { className: 'gle-task-id' }, t.tag),
      h(Pill, { tone: t.fault ? 'bad' : TONE[t.state] }, t.fault ? `${t.state} · FAULT` : t.state),
      t.changed ? h(Pill, { tone: 'warn', title: 'Different from the published crew revision' }, 'CHANGED') : null,
      h('span', { className: 'glp-sp' }), h('span', { className: 'glp-dim' }, t.signalName || '')),
    h('div', { className: 'gle-task-ends' },
      h('div', null, h('small', null, 'FROM'), h('b', null, t.from.loc), h('span', null, t.from.conn || '')),
      h('div', null, h('small', null, 'TO'), h('b', null, t.to.loc), h('span', null, t.to.conn || ''))),
    h('div', { className: 'gle-task-meta' },
      h('span', null, `${t.type} · ${t.ft != null ? `${t.ft} ft (${G.model.ftToM(t.ft)} m)` : 'length not set'}`),
      h('span', null, `Route: ${t.route}`), h('span', null, `Case: ${t.caseText}`),
      h('span', null, `Crew: ${t.crew || 'not assigned'}`), h('span', null, `Verification: ${t.verification}`),
      t.notes ? h('span', null, `Notes: ${t.notes}`) : null,
      t.last ? h('span', { className: 'glp-faint' }, `Last: ${t.last.to} by ${t.last.by || '?'} ${new Date(t.last.at).toLocaleString()}`) : null),
    h('div', { className: 'gle-task-actions' },
      t.next && t.next !== 'VERIFIED' ? h(Btn, { primary: true, onClick: () => run(`${t.tag}: ${t.next}`, (x) => G.crew.advance(x, t.id, { by: me }), `${t.tag} ${t.next.toLowerCase()}`) }, `Mark ${t.next}`) : null,
      ['PATCHED', 'TESTED'].includes(t.state) ? F(
        h(Btn, { primary: true, onClick: () => run(`${t.tag}: test passed`, (x) => G.crew.testResult(x, t.id, true, { by: me, note }), `${t.tag} verified`) }, 'Test pass'),
        h(Btn, { danger: true, onClick: () => run(`${t.tag}: test failed`, (x) => G.crew.testResult(x, t.id, false, { by: me, note: note || 'failed test' }), `${t.tag} marked faulty and reported`) }, 'Test fail')) : null,
      !t.crew && me ? h(Btn, { onClick: () => run(`Assign ${t.tag} to ${me}`, (x) => G.crew.assign(x, [t.id], me, { by: me })) }, 'Take this') : null,
      h(Link, { to: q('trace', { c: t.id }), className: 'glp-btn' }, 'Trace'),
      h(Btn, { onClick: () => setRep(rep ? null : { type: G.wiring.ISSUE_TYPES[0], note: '' }) }, 'Report issue'),
      !open ? h(Link, { to: q('crew', { c: t.id }), className: 'glp-btn' }, 'Open') : null),
    (open || rep) ? h('label', { className: 'gle-task-note' }, 'Note for this step', h('input', { value: note, onChange: (e) => setNote(e.target.value), placeholder: 'optional' })) : null,
    rep && h('div', { className: 'gle-task-report' },
      h(Select, { value: rep.type, onChange: (v) => setRep({ ...rep, type: v }), 'aria-label': 'What is wrong', options: G.wiring.ISSUE_TYPES.map((x) => [x, x]) }),
      h('input', { value: rep.note, placeholder: 'What you found', onChange: (e) => setRep({ ...rep, note: e.target.value }), 'aria-label': 'Issue note' }),
      h(Btn, { primary: true, onClick: () => { const r = run(`${t.tag}: ${rep.type}`, (x) => G.crew.report(x, t.id, rep.type, { by: me, note: rep.note }), 'Reported to engineering'); if (r && !r.error) setRep(null); } }, 'Report to engineering')));
}
