// PM workspace, readiness, validation, revisions/version pages and the header indicator.
import { h, F, useState, useFile, useMemo, commit, toast, A, Link, prodHref, go } from '../runtime.js';
import { Btn, LinkBtn, Pill, Meter, Empty, Field, Input, Select } from '../widgets.js';
import { G, DemoButton, hrefFor, SevPill, useFindings, findingsOf, planReadiness, whoAmI, setMe, q } from './common.js';
import * as V from '../../version.js';

// ---------------------------------------------------------------- header indicator

export function HeaderReady() {
  const f = useFile();
  const d = useMemo(() => {
    try {
      const F0 = findingsOf(f);
      const n = (sev) => F0.filter((x) => x.severity === sev).length;
      const hard = n('critical') + n('blocking');
      return { hard, warn: n('warning'), unv: n('unverified'), objs: Object.keys(f.cables ?? {}).length + Object.keys(f.devices ?? {}).length };
    } catch (e) {
      console.error('GENLOCK readiness header', e);
      return null;
    }
  }, [f]);
  const add = h('a', { href: A().Ku ? '#' + A().Ku('production', 'add').replace(/^#/, '') : '#/', className: 'gle-hdr gle-hdr-add', onClick: (e) => e.stopPropagation(), title: 'Add equipment: library, venue, packages, another show, import' }, '+ Add');
  if (!d || !d.objs) return add;
  // Counts, not a percentage: "100%" would hide warnings and unverified data.
  const txt = d.hard ? `Eng · ${d.hard} blocking` : d.warn ? `Eng · ${d.warn} warnings` : d.unv ? `Eng · ${d.unv} unverified` : 'Eng · clear';
  return F(add, h('a', { href: '#' + A().Ku('production', 'validation').replace(/^#/, ''), className: 'gle-hdr', onClick: (e) => e.stopPropagation(), 'data-bad': d.hard ? '1' : undefined, 'data-warn': !d.hard && (d.unv || d.warn) ? '1' : undefined,
    title: `Engineering validation: ${d.hard} critical/blocking, ${d.warn} warnings, ${d.unv} unverified. "Plan %" counts the plan checklist only. Open Validation for the list.` }, txt));
}

// ---------------------------------------------------------------- readiness grid

export function ReadinessGrid({ compact = false }) {
  const f = useFile();
  const F0 = useFindings();
  const cats = useMemo(() => G.ready.categories(f, { findings: F0, planReadiness: planReadiness() }), [f, F0]);
  const [open, setOpen] = useState(null);
  return h('div', { className: 'gle-ready' },
    cats.map((c) => h('div', { key: c.id, className: 'gle-rcard', 'data-open': open === c.id || undefined },
      h('div', { className: 'glp-row' },
        h('b', null, c.name),
        h('span', { className: 'glp-sp' }),
        c.na ? h(Pill, { tone: 'info', title: 'Nothing to measure yet' }, 'n/a') : h(Pill, { tone: c.pct === 100 ? 'ok' : c.pct >= 50 ? 'warn' : 'bad' }, `${c.pct}%`)),
      h(Meter, { pct: c.na ? 0 : c.pct }),
      h('div', { className: 'glp-faint' }, c.na ? c.note ?? 'Nothing recorded yet' : `${c.done} of ${c.total}${c.note ? ` · ${c.note}` : ''}`),
      !compact && h('div', { className: 'glp-row' },
        c.blockerCount > 0 && h(Btn, { small: true, onClick: () => setOpen(open === c.id ? null : c.id), 'aria-expanded': open === c.id }, `${c.blockerCount} holding it back`),
        c.link && h(Link, { to: hrefFor(f, c.link), className: 'glp-link' }, 'Open →')),
      open === c.id && h('ul', { className: 'gle-blockers' }, c.blockers.map((b, i) => {
        const to = hrefFor(f, b.links);
        return h('li', { key: i }, b.severity && h(SevPill, { s: b.severity }), ' ', to ? h(Link, { to, className: 'glp-link' }, b.text) : b.text);
      }), c.blockerCount > c.blockers.length && h('li', { className: 'glp-faint' }, `…and ${c.blockerCount - c.blockers.length} more`)),
    )));
}

// ---------------------------------------------------------------- PM workspace

export function PMView() {
  const f = useFile();
  const F0 = useFindings();
  const me = whoAmI();
  const hard = F0.filter((x) => x.severity === 'critical' || x.severity === 'blocking');
  const field = (f.engineering?.fieldChanges ?? []).filter((r) => r.status === 'open');
  const reqs = (f.requests ?? []).filter((r) => r.status === 'open');
  const issues = (f.issues ?? []).filter((i) => i.status !== 'resolved');
  const last = G.revisions.latest(f);
  const pub = f.binder?.published;
  const decideField = (id, decision) => {
    const r = commit(`${decision === 'accepted' ? 'Accept' : 'Reject'} field report`, (x) => G.wiring.resolveField(x, id, { decision, by: me }), ['home', 'signal', 'binder']);
    r.ok && toast(decision === 'accepted' ? 'Accepted. Make the change in engineering, then issue a new revision.' : 'Rejected. The issued revision stands.');
  };
  const decideReq = (id, ok) => {
    try {
      A().store.getState().decideRequest(id, me || 'PM', ok);
    } catch (e) {
      toast(e.message, true);
    }
  };
  const resolveIssue = (id) => commit('Resolve issue', (x) => {
    const i = x.issues.find((y) => y.id === id);
    if (i) {
      i.status = 'resolved';
      i.resolved = `Resolved by ${me || 'PM'} ${new Date().toLocaleString()}`;
    }
  }, ['home', 'binder']);
  return F(
    h('div', { className: 'glp-head' },
      h('div', null, h('span', { className: 'glp-cap' }, 'PM workspace'), h('h2', null, f.show?.name || 'Untitled show')),
      h('span', { className: 'glp-dim' }, [f.show?.venueName, f.show?.city, f.show?.showDates || f.show?.showDate].filter(Boolean).join(' · ')),
      h('span', { className: 'glp-sp' }),
      h(Pill, { tone: last ? 'ok' : 'warn', title: 'Latest issued engineering revision' }, last ? `Eng rev ${last.no}` : 'No eng revision'),
      h(Pill, { tone: pub ? 'ok' : 'warn', title: 'Show binder release' }, pub ? `Binder ${pub.version}` : 'Binder not published'),
    ),
    h('div', { className: 'glp-row' },
      h('label', { className: 'glp-faint' }, 'You are ', h('input', { defaultValue: me, placeholder: 'your name', onBlur: (e) => setMe(e.target.value.trim()), style: { width: 140 } }), ' (recorded on decisions and verification)'),
      h('span', { className: 'glp-sp' }),
      h(LinkBtn, { to: prodHref('validation') }, `Validation (${hard.length} blocking)`),
      h(LinkBtn, { to: prodHref('revisions') }, 'Revisions'),
      h(LinkBtn, { to: prodHref('crew') }, 'Crew patch'),
      h('a', { className: 'glp-btn', href: '#/crew' }, 'Crew View'),
      h(DemoButton),
    ),
    h('h3', { className: 'gle-h' }, 'Readiness'),
    h(ReadinessGrid),
    h('div', { className: 'gle-cols' },
      h('section', { className: 'glp-panel' },
        h('div', { className: 'glp-cap' }, `Blocking findings (${hard.length})`),
        hard.length ? h('ul', { className: 'gle-list' }, hard.slice(0, 12).map((x) => h('li', { key: x.id }, h(SevPill, { s: x.severity }), ' ', h(Link, { to: hrefFor(f, x.links) ?? prodHref('validation'), className: 'glp-link' }, x.title), h('div', { className: 'glp-faint' }, x.fix)))) : h('p', { className: 'glp-dim' }, 'Nothing critical or blocking.'),
        hard.length > 12 && h(Link, { to: prodHref('validation'), className: 'glp-link' }, `All ${hard.length} →`)),
      h('section', { className: 'glp-panel' },
        h('div', { className: 'glp-cap' }, `Field reports awaiting engineering (${field.length})`),
        field.length ? h('ul', { className: 'gle-list' }, field.map((r) => h('li', { key: r.id },
          h('b', null, r.type), ' ', r.cableId && f.cables[r.cableId] ? h(Link, { to: hrefFor(f, { cable: r.cableId }), className: 'glp-link' }, f.cables[r.cableId].cable_tag) : null,
          h('div', { className: 'glp-faint' }, `${r.note || 'No note'} · ${r.by || 'crew'} · ${new Date(r.at).toLocaleString()} · against rev ${r.revisionNo}`),
          h('div', { className: 'glp-row' }, h(Btn, { small: true, primary: true, onClick: () => decideField(r.id, 'accepted') }, 'Accept'), h(Btn, { small: true, onClick: () => decideField(r.id, 'rejected') }, 'Reject'))))) : h('p', { className: 'glp-dim' }, 'No open field reports.')),
      h('section', { className: 'glp-panel' },
        h('div', { className: 'glp-cap' }, `Routing requests (${reqs.length})`),
        reqs.length ? h('ul', { className: 'gle-list' }, reqs.map((r) => h('li', { key: r.id }, `${G.model.portName(f, r.inPortId)} → ${G.model.portName(f, r.outPortId)}`, h('div', { className: 'glp-faint' }, `${r.from ?? ''} ${r.reason ?? ''}`), h('div', { className: 'glp-row' }, h(Btn, { small: true, primary: true, onClick: () => decideReq(r.id, true) }, 'Approve'), h(Btn, { small: true, onClick: () => decideReq(r.id, false) }, 'Decline'))))) : h('p', { className: 'glp-dim' }, 'No open requests.')),
      h('section', { className: 'glp-panel' },
        h('div', { className: 'glp-cap' }, `Open issues (${issues.length})`),
        issues.length ? h('ul', { className: 'gle-list' }, issues.map((i) => h('li', { key: i.id }, h(Pill, { tone: i.severity === 'critical' || i.severity === 'high' ? 'bad' : 'info' }, i.severity ?? 'info'), ' ', h('b', null, i.title), h('div', { className: 'glp-faint' }, (i.detail ?? '').slice(0, 220)), h(Btn, { small: true, onClick: () => resolveIssue(i.id) }, 'Mark resolved')))) : h('p', { className: 'glp-dim' }, 'No open issues.')),
    ),
    h('p', { className: 'glp-faint' }, V.LABEL),
  );
}

// ---------------------------------------------------------------- validation

export function ValidationView() {
  const f = useFile();
  const F0 = useFindings();
  const [sev, setSev] = useState('');
  const [text, setText] = useState('');
  const counts = G.validate.counts(F0);
  const shown = F0.filter((x) => (!sev || x.severity === sev) && (!text || `${x.title} ${x.detail}`.toLowerCase().includes(text.toLowerCase())));
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Engineering validation'), h('h2', null, `${F0.length} findings`)), h('span', { className: 'glp-sp' }),
      G.validate.SEVERITIES.map((s) => h(Btn, { key: s, small: true, 'data-primary': sev === s || undefined, onClick: () => setSev(sev === s ? '' : s) }, `${G.validate.SEV_NAME[s]} ${counts[s]}`))),
    h('input', { placeholder: 'Filter findings', value: text, onChange: (e) => setText(e.target.value), className: 'gle-search' }),
    shown.length ? h('table', { className: 'glp-table' },
      h('thead', null, h('tr', null, ['Severity', 'Finding', 'Why', 'Recommended action', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, shown.slice(0, 400).map((x) => h('tr', { key: x.id },
        h('td', null, h(SevPill, { s: x.severity })), h('td', null, x.title), h('td', { className: 'glp-dim' }, x.detail), h('td', null, x.fix),
        h('td', null, hrefFor(f, x.links) && h(Link, { to: hrefFor(f, x.links), className: 'glp-link' }, 'Open editor →')))))) : h(Empty, { title: F0.length ? 'No findings match.' : 'No findings.' }, h('p', { className: 'glp-dim' }, 'Validation runs on every change.')),
    shown.length > 400 && h('p', { className: 'glp-faint' }, `Showing 400 of ${shown.length}.`),
  );
}

// ---------------------------------------------------------------- revisions + application version

export function RevisionsView() {
  const f = useFile();
  const revs = f.engineering?.revisions ?? [];
  const [label, setLabel] = useState('');
  const [kind, setKind] = useState('engineering');
  const [cmp, setCmp] = useState(revs.at(-1)?.no ?? null);
  const diff = useMemo(() => (cmp ? G.revisions.compare(f, cmp) : null), [f, cmp]);
  const doIssue = () => {
    const r = commit(`Issue ${kind} revision`, (x) => G.revisions.issue(x, { label, kind, by: whoAmI() }), ['home', 'binder']);
    if (r.ok) {
      setLabel('');
      setCmp(r.result.no);
      toast(`Revision ${r.result.no} issued and frozen. Later changes are listed against it.`);
    }
  };
  const nm = (k, id, rec) => (k === 'cables' ? rec?.tag : k === 'devices' ? rec?.label : k === 'ports' ? `${f.devices[rec?.deviceId]?.label ?? ''} ${rec?.label}` : rec?.code || rec?.name || id);
  return F(
    h('div', { className: 'glp-head' }, h('div', null, h('span', { className: 'glp-cap' }, 'Revisions'), h('h2', null, revs.length ? `Revision ${revs.at(-1).no} is current` : 'No revision issued yet'))),
    h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, 'Issue a revision'),
      h('p', { className: 'glp-faint' }, 'Freezes the current devices, ports, connections, racks, patch panels and looms. Issued revisions are never edited; later changes are listed against them. Publishing to crew stays in the Show binder.'),
      h('div', { className: 'glp-row' },
        h('input', { placeholder: `Label (default Rev ${(revs.at(-1)?.no ?? 0) + 1})`, value: label, onChange: (e) => setLabel(e.target.value) }),
        h(Select, { value: kind, onChange: setKind, options: Object.entries(G.revisions.REV_KINDS) }),
        h(Btn, { primary: true, onClick: doIssue }, 'Issue revision'))),
    revs.length > 0 && h('table', { className: 'glp-table' },
      h('thead', null, h('tr', null, ['No', 'Label', 'Kind', 'Issued', 'By', 'Connections', 'Devices', ''].map((x) => h('th', { key: x }, x)))),
      h('tbody', null, [...revs].reverse().map((r) => h('tr', { key: r.id }, h('td', null, r.no), h('td', null, r.label), h('td', null, G.revisions.REV_KINDS[r.kind] ?? r.kind), h('td', null, new Date(r.issuedAt).toLocaleString()), h('td', null, r.issuedBy || '—'), h('td', null, r.counts.cables), h('td', null, r.counts.devices),
        h('td', null, h(Btn, { small: true, onClick: () => setCmp(r.no), 'data-primary': cmp === r.no || undefined }, 'Compare with now')))))),
    diff && h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, `Changes since revision ${diff.from}: ${diff.total}`),
      diff.total === 0 ? h('p', { className: 'glp-dim' }, 'Nothing has changed since this revision.') :
        ['cables', 'devices', 'ports', 'racks', 'patchPanels', 'looms'].map((k) => {
          const d = diff[k];
          if (!d.added.length && !d.removed.length && !d.changed.length) return null;
          return h('div', { key: k }, h('b', null, { cables: 'Connections', devices: 'Devices', ports: 'Ports', racks: 'Racks', patchPanels: 'Patch panels', looms: 'Looms' }[k]),
            h('ul', { className: 'gle-list' },
              d.added.map((x) => h('li', { key: 'a' + x.id }, h(Pill, { tone: 'ok' }, 'added'), ' ', nm(k, x.id, x.now))),
              d.removed.map((x) => h('li', { key: 'r' + x.id }, h(Pill, { tone: 'bad' }, 'removed'), ' ', nm(k, x.id, x.was))),
              d.changed.map((x) => h('li', { key: 'c' + x.id }, h(Pill, { tone: 'warn' }, 'changed'), ' ', nm(k, x.id, x.now), h('span', { className: 'glp-faint' }, ' · ', x.fields.map((fl) => `${fl}: ${JSON.stringify(x.was[fl])} → ${JSON.stringify(x.now[fl])}`).join('; '))))));
        })),
    h('section', { className: 'glp-panel' },
      h('div', { className: 'glp-cap' }, 'Application version'),
      h('p', null, h('b', null, V.LABEL)),
      h('ul', { className: 'gle-list' }, V.CHANGELOG.map((c) => h('li', { key: c.v }, h('b', null, c.v), ` · ${c.date}`, h('ul', null, c.notes.map((n, i) => h('li', { key: i, className: 'glp-faint' }, n)))))),
      (f.appMeta?.repairs ?? []).length > 0 && F(h('div', { className: 'glp-cap' }, 'Load-time repairs on this show'), h('ul', { className: 'gle-list' }, f.appMeta.repairs.map((r, i) => h('li', { key: i }, new Date(r.at).toLocaleString(), ': ', r.fixes.map((x) => `${x.path} (${x.fix})`).join(', ')))))),
  );
}
