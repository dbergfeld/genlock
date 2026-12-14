/* GENLOCK connected build: Supabase sign-in, assigned shows, numbered revisions, crew reports,
   RentalWorks confirmations (from Airtable) and lead review. Loaded before the GENLOCK app.
   Crew report links (?r=<token>) render ONLY the show name and the report form; the app never loads. */
(function () {
  "use strict";
  var CFG = {
    url: "https://hclwxbhpgdnqaheoeazj.supabase.co",
    key: "sb_publishable_8AOtnTcLpkUoqXXtluF1gg_eOV0K3xp",
    sdk: "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js"
  };
  var qs = new URLSearchParams(location.search);
  var reportToken = qs.get("r");

  function el(tag, attrs) {
    var n = document.createElement(tag), k, i, c;
    attrs = attrs || {};
    for (k in attrs) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "class") n.className = attrs[k];
      else if (k.slice(0, 2) === "on") n.addEventListener(k.slice(2), attrs[k]);
      else if (attrs[k] === true) n.setAttribute(k, "");
      else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k]);
    }
    for (i = 2; i < arguments.length; i++) {
      c = arguments[i];
      if (c == null || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { x && n.appendChild(typeof x === "string" ? document.createTextNode(x) : x); });
      else n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return n;
  }
  function loadScript(src) {
    return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = function () { rej(new Error("Could not load " + src)); }; document.head.appendChild(s); });
  }
  function fmt(t) { try { return new Date(t).toLocaleString(); } catch (e) { return t; } }

  var CSS = "" +
    ".glr{min-height:100vh;display:flex;align-items:flex-start;justify-content:center;padding:32px 16px;background:#0d1117;color:#e7ecf2;font:15px/1.5 Inter,system-ui,sans-serif;box-sizing:border-box}" +
    ".glr form,.glr .glr-card{width:100%;max-width:520px;background:#10151b;border:1px solid #222a34;border-radius:12px;padding:20px;display:grid;gap:14px}" +
    ".glr h1{font:600 20px 'Space Grotesk',Inter,sans-serif;margin:0}.glr .sub{color:#95a0ae;font-size:13px;margin:0}" +
    ".glr label{display:grid;gap:6px;font-size:13px;color:#c9d1da}.glr input,.glr select,.glr textarea{font:inherit;color:#e7ecf2;background:#0b0e13;border:1px solid #2e3744;border-radius:8px;padding:10px}" +
    ".glr textarea{min-height:110px;resize:vertical}.glr button{font:600 15px Inter,sans-serif;padding:12px;border-radius:8px;border:0;background:#4ade80;color:#06210f;cursor:pointer}" +
    ".glr button[disabled]{opacity:.5;cursor:default}.glr .msg{padding:10px 12px;border-radius:8px;background:#18202a}.glr .err{background:#3a1717;color:#ffd5d5}.glr .ok{background:#123222;color:#c9f5d9}" +
    "#gl-dock{position:fixed;left:12px;bottom:12px;z-index:2147483000;font:13px/1.4 Inter,system-ui,sans-serif}" +
    "#gl-dock .gl-pill{display:flex;gap:8px;align-items:center;background:#10151b;color:#e7ecf2;border:1px solid #3a4350;border-radius:999px;padding:7px 12px;cursor:pointer;box-shadow:0 4px 18px #0008}" +
    "#gl-dock .gl-dot{width:8px;height:8px;border-radius:50%;background:#5e6876}#gl-dock .gl-dot.on{background:#4ade80}#gl-dock .gl-dot.warn{background:#f5d547}" +
    "#gl-panel{position:fixed;left:12px;bottom:56px;width:min(560px,calc(100vw - 24px));max-height:min(78vh,820px);display:flex;flex-direction:column;background:#10151b;color:#e7ecf2;border:1px solid #3a4350;border-radius:12px;box-shadow:0 10px 40px #000a;z-index:2147483000;font:13px/1.45 Inter,system-ui,sans-serif}" +
    "#gl-panel header{display:flex;gap:8px;align-items:center;padding:10px 12px;border-bottom:1px solid #222a34}#gl-panel header b{flex:1}" +
    "#gl-panel nav{display:flex;gap:4px;padding:6px 8px;border-bottom:1px solid #222a34;overflow-x:auto}#gl-panel nav button{background:none;border:0;color:#95a0ae;padding:6px 10px;border-radius:6px;cursor:pointer;font:inherit;white-space:nowrap}" +
    "#gl-panel nav button[aria-selected=true]{background:#18202a;color:#e7ecf2}#gl-panel .gl-body{overflow:auto;padding:12px;display:grid;gap:10px}" +
    "#gl-panel input,#gl-panel select,#gl-panel textarea{font:inherit;color:#e7ecf2;background:#0b0e13;border:1px solid #2e3744;border-radius:6px;padding:7px 8px;width:100%;box-sizing:border-box}" +
    "#gl-panel button.b{font:600 13px Inter,sans-serif;padding:7px 12px;border-radius:6px;border:1px solid #3a4350;background:#18202a;color:#e7ecf2;cursor:pointer}#gl-panel button.p{background:#4ade80;color:#06210f;border-color:#4ade80}" +
    "#gl-panel button.d{background:#3a1717;border-color:#7f2d2d;color:#ffd5d5}#gl-panel button[disabled]{opacity:.45;cursor:default}" +
    "#gl-panel table{border-collapse:collapse;width:100%;font-size:12px}#gl-panel th,#gl-panel td{text-align:left;padding:5px 6px;border-bottom:1px solid #1c232c;vertical-align:top}#gl-panel th{color:#95a0ae;font-weight:500}" +
    "#gl-panel .tag{display:inline-block;padding:1px 6px;border-radius:999px;font-size:11px;background:#18202a;color:#c9d1da}#gl-panel .tag.exact{background:#123222;color:#a7f3c4}#gl-panel .tag.missing{background:#3a1717;color:#ffb4b4}#gl-panel .tag.ambiguous{background:#3a3214;color:#f5e3a0}" +
    "#gl-panel .card{border:1px solid #222a34;border-radius:8px;padding:10px;display:grid;gap:6px}#gl-panel .dim{color:#95a0ae}#gl-panel .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}" +
    "#gl-panel .note{padding:8px 10px;border-radius:6px;background:#18202a;color:#c9d1da}#gl-panel .err{background:#3a1717;color:#ffd5d5}#gl-panel .ok{background:#123222;color:#c9f5d9}" +
    "#gl-panel .sim{color:#f5d547;font-size:11px}@media (max-width:520px){#gl-panel{left:0;bottom:0;width:100vw;max-height:88vh;border-radius:12px 12px 0 0}}";

  function addCss() { document.head.appendChild(el("style", { text: CSS })); }

  /* ---------------- crew report page (no sign-in, no app) ---------------- */
  function crewPage() {
    addCss();
    var root = document.getElementById("root") || document.body;
    root.textContent = "";
    var wrap = el("main", { class: "glr" }); root.appendChild(wrap);
    var fn = CFG.url + "/functions/v1/crew-report";
    var head = { apikey: CFG.key, "Content-Type": "application/json" };
    var card = el("div", { class: "glr-card" }, el("p", { class: "sub", text: "Loading…" }));
    wrap.appendChild(card);
    fetch(fn + "?t=" + encodeURIComponent(reportToken), { headers: head }).then(function (r) { return r.json(); }).then(function (info) {
      document.title = (info.show_name ? info.show_name + " · " : "") + "Crew report";
      if (!info.ok) { card.textContent = ""; card.appendChild(el("h1", { text: info.show_name || "Crew report" })); card.appendChild(el("p", { class: "msg err", text: info.error || "This link isn't accepting reports." })); return; }
      wrap.textContent = "";
      var status = el("p", { class: "msg", hidden: true });
      var f = el("form", { onsubmit: function (e) {
          e.preventDefault(); var b = f.querySelector("button"); b.disabled = true; status.hidden = true;
          fetch(fn, { method: "POST", headers: head, body: JSON.stringify({ t: reportToken, name: f.name.value, kind: f.kind.value, target: f.target.value, description: f.description.value }) })
            .then(function (r) { return r.json(); }).then(function (res) {
              status.hidden = false; status.className = "msg " + (res.ok ? "ok" : "err");
              status.textContent = res.ok ? "Sent. The show lead sees it now. It doesn't change the show plan until a lead reviews it." : (res.error || "Not sent.");
              if (res.ok) { f.target.value = ""; f.description.value = ""; }
            }).catch(function () { status.hidden = false; status.className = "msg err"; status.textContent = "Not sent: no connection. Try again."; })
            .finally(function () { b.disabled = false; });
        } },
        el("h1", { text: info.show_name }),
        el("p", { class: "sub", text: "Crew report. Tell the show lead about a fault, shortage or damage." }),
        el("label", null, "Your name (optional)", el("input", { name: "name", autocomplete: "name", maxlength: "80" })),
        el("label", null, "What kind of report", el("select", { name: "kind" }, el("option", { value: "fault", text: "Fault: something isn't working" }), el("option", { value: "shortage", text: "Shortage: something is missing" }), el("option", { value: "damage", text: "Damage" }), el("option", { value: "other", text: "Other" }))),
        el("label", null, "Item, serial or case label", el("input", { name: "target", required: true, maxlength: "120", placeholder: "e.g. XD 2, serial 11621-0042, N16-XD-1" })),
        el("label", null, "What happened", el("textarea", { name: "description", required: true, maxlength: "2000" })),
        el("button", { type: "submit", text: "Send report" }), status);
      wrap.appendChild(f);
    }).catch(function () { card.textContent = ""; card.appendChild(el("p", { class: "msg err", text: "Couldn't reach the report service. Check your connection and reload." })); });
  }

  if (reportToken) { document.addEventListener("DOMContentLoaded", crewPage); if (document.readyState !== "loading") crewPage(); return; }

  /* ---------------- connected app ---------------- */
  // boot the GENLOCK app itself
  /*glp:loader*/var glp = document.createElement("script"); glp.src = "production.js"; glp.async = false; document.body.appendChild(glp);
  var app = document.createElement("script"); app.src = "app.js"; app.async = false; document.body.appendChild(app);

  var sb = null, S = { user: null, shows: [], show: null, role: null, rev: null, tab: "shows", open: false, lines: [], conf: [], units: [], cases: [], reports: [], changes: [], revs: [], links: [], transfers: [], rex: [], msg: null, chan: null };
  var store = function () { return window.__glStore && window.__glStore(); };

  function setMsg(t, kind) { S.msg = t ? { t: t, k: kind || "" } : null; render(); }

  async function init() {
    addCss();
    try { await loadScript(CFG.sdk); } catch (e) { dock("offline", "Connection unavailable"); return; }
    sb = window.supabase.createClient(CFG.url, CFG.key, { auth: { persistSession: true, detectSessionInUrl: true, flowType: "implicit" } });
    var s = await sb.auth.getSession(); S.user = s.data.session ? s.data.session.user : null;
    sb.auth.onAuthStateChange(function (_e, sess) { var u = sess ? sess.user : null; if ((u && u.id) !== (S.user && S.user.id)) { S.user = u; S.show = null; loadShows(); } });
    await loadShows();
  }

  async function loadShows() {
    if (!S.user) { S.shows = []; render(); return; }
    var r = await sb.from("show_members").select("role, shows(id,name,status,closed_at)").eq("user_id", S.user.id);
    S.shows = (r.data || []).map(function (m) { return { id: m.shows.id, name: m.shows.name, status: m.shows.status, role: m.role }; });
    if (!S.shows.length) { try { await sb.rpc("crew_accept_invites"); var c = await sb.rpc("crew_my_shows"); if ((c.data || []).length) setMsg("You are on a crew list. Crew use the crew portal: " + portalUrl(), "ok"); } catch (e) {} }
    render();
  }

  async function openShow(id) {
    var sh = S.shows.find(function (x) { return x.id === id; }); if (!sh) return;
    S.show = sh; S.role = sh.role; setMsg("Opening " + sh.name + "…");
    var r = await sb.from("revisions").select("id,number,title,file,published_at").eq("show_id", id).eq("status", "published").order("number", { ascending: false }).limit(1).maybeSingle();
    if (r.error || !r.data) { setMsg(r.error ? r.error.message : "No published revision yet.", "err"); return; }
    S.rev = { id: r.data.id, number: r.data.number, title: r.data.title };
    openFile(r.data.file, "R" + r.data.number);
    await refresh(); subscribe(); S.tab = "lines"; setMsg(null);
  }
  function openFile(file, label) {
    var st = store(); if (!st) { setMsg("GENLOCK is still loading. Try again in a second.", "err"); return; }
    var f = JSON.parse(JSON.stringify(file));
    f.show = Object.assign({}, f.show, { name: f.show.name + " · " + label + " (server)" });
    st.getState().openShow(f, "Open " + label + " from the server");
  }

  async function refresh() {
    if (!S.show) return; var id = S.show.id;
    var q = await Promise.all([
      sb.from("show_lines").select("*").eq("show_id", id).order("line_key"),
      sb.from("rw_confirmations").select("*").eq("show_id", id).order("verified_at", { ascending: false }),
      sb.from("units").select("*, cases(label)").eq("show_id", id).order("icode"),
      sb.from("reports").select("*").eq("show_id", id).order("created_at", { ascending: false }).limit(100),
      sb.from("change_requests").select("*").eq("show_id", id).order("created_at", { ascending: false }),
      sb.from("revisions").select("id,number,status,title,published_at,patch_notes").eq("show_id", id).order("number", { ascending: false, nullsFirst: true }),
      S.role === "lead" ? sb.from("crew_links").select("*").eq("show_id", id).order("created_at", { ascending: false }) : Promise.resolve({ data: [] }),
      S.role !== "viewer" ? sb.rpc("refresh_webhook_deliveries").then(function () { return sb.from("transfer_log").select("*").order("id", { ascending: false }).limit(40); }) : Promise.resolve({ data: [] }),
      sb.from("cases").select("*").eq("show_id", id).order("label"),
      sb.from("return_exceptions").select("*").eq("show_id", id).order("reported_at", { ascending: false })
    ]);
    S.lines = q[0].data || []; S.conf = q[1].data || []; S.units = q[2].data || []; S.reports = q[3].data || []; S.changes = q[4].data || [];
    S.revs = q[5].data || []; S.links = q[6].data || []; S.transfers = q[7].data || []; S.cases = q[8].data || []; S.rex = q[9].data || [];
    var cur = S.revs.find(function (x) { return x.status === "published"; });
    if (cur && S.rev && cur.number !== S.rev.number) S.newer = cur.number; else S.newer = null;
    render();
  }

  function subscribe() {
    if (S.chan) sb.removeChannel(S.chan);
    var f = "show_id=eq." + S.show.id, again = function () { refresh(); };
    S.chan = sb.channel("show-" + S.show.id)
      .on("postgres_changes", { event: "*", schema: "public", table: "reports", filter: f }, again)
      .on("postgres_changes", { event: "*", schema: "public", table: "change_requests", filter: f }, again)
      .on("postgres_changes", { event: "*", schema: "public", table: "rw_confirmations", filter: f }, again)
      .on("postgres_changes", { event: "*", schema: "public", table: "revisions", filter: f }, again)
      .on("postgres_changes", { event: "*", schema: "public", table: "units", filter: f }, again)
      .on("postgres_changes", { event: "*", schema: "public", table: "return_exceptions", filter: f }, again)
      .subscribe();
  }

  /* ---------- UI ---------- */
  var dockEl, panelEl;
  function dock(state, label) {
    if (!dockEl) { dockEl = el("div", { id: "gl-dock" }); document.body.appendChild(dockEl); }
    dockEl.textContent = "";
    dockEl.appendChild(el("button", { class: "gl-pill", "aria-expanded": S.open ? "true" : "false", onclick: function () { S.open = !S.open; render(); } },
      el("span", { class: "gl-dot " + (state || "") }), label));
  }
  function render() {
    var label = !S.user ? "Sign in to shared shows" : S.show ? S.show.name + (S.rev ? " · R" + S.rev.number : "") : "Shared shows";
    var pend = S.reports.filter(function (r) { return r.status === "open"; }).length;
    dock(S.user ? (S.newer ? "warn" : "on") : "", label + (pend ? " · " + pend + " open report" + (pend > 1 ? "s" : "") : ""));
    if (panelEl) panelEl.remove(); panelEl = null;
    if (!S.open) return;
    panelEl = el("section", { id: "gl-panel", role: "dialog", "aria-label": "Shared show" });
    var hdr = el("header", null, el("b", { text: S.show ? S.show.name : "GENLOCK · shared shows" }),
      S.user ? el("span", { class: "dim", text: S.user.email + (S.role ? " · " + S.role : "") }) : null,
      el("button", { class: "b", text: "Close", onclick: function () { S.open = false; render(); } }));
    panelEl.appendChild(hdr);
    if (S.user && S.show) {
      var tabs = [["shows", "Shows"], ["lines", "Pull lines"], ["reports", "Reports"], ["review", "Review"], ["revisions", "Revisions"]];
      if (S.role === "lead") tabs.push(["links", "Crew link"], ["crew", "Crew portal"]);
      if (S.role !== "viewer") tabs.push(["sync", "Sync log"]);
      panelEl.appendChild(el("nav", { role: "tablist" }, tabs.map(function (t) { return el("button", { role: "tab", "aria-selected": S.tab === t[0] ? "true" : "false", text: t[1], onclick: function () { S.tab = t[0]; render(); } }); })));
    }
    var body = el("div", { class: "gl-body" });
    if (S.msg) body.appendChild(el("div", { class: "note " + S.msg.k, text: S.msg.t }));
    if (S.newer) body.appendChild(el("div", { class: "note", role: "status" }, "Revision R" + S.newer + " has been published. ", el("button", { class: "b", text: "Open R" + S.newer, onclick: function () { openShow(S.show.id); } })));
    if (!S.user) body.appendChild(signIn());
    else if (!S.show || S.tab === "shows") body.appendChild(showsTab());
    else body.appendChild(({ lines: linesTab, reports: reportsTab, review: reviewTab, revisions: revisionsTab, links: linksTab, sync: syncTab, crew: crewTab })[S.tab]());
    panelEl.appendChild(body);
    document.body.appendChild(panelEl);
  }

  function signIn() {
    var f = el("form", { class: "card", onsubmit: async function (e) {
        e.preventDefault(); var em = f.email.value.trim(), pw = f.password.value;
        if (pw) { var r = await sb.auth.signInWithPassword({ email: em, password: pw }); if (r.error) setMsg(r.error.message, "err"); else { setMsg(null); } return; }
        var o = await sb.auth.signInWithOtp({ email: em, options: { emailRedirectTo: location.origin + location.pathname, shouldCreateUser: true } });
        setMsg(o.error ? o.error.message : "Check " + em + " for a sign-in link. Open it on this device.", o.error ? "err" : "ok");
      } },
      el("b", { text: "Sign in" }),
      el("p", { class: "dim", text: "Leads and operations sign in individually. You only see shows you're assigned to." }),
      el("p", { class: "dim" }, "Crew: sign in at the ", el("a", { href: portalUrl(), text: "crew portal", style: "color:#7fd6cf;text-decoration:underline" }), " instead."),
      el("label", null, "Email", el("input", { name: "email", type: "email", required: true, autocomplete: "email" })),
      el("label", null, "Password (leave blank to get an email link)", el("input", { name: "password", type: "password", autocomplete: "current-password" })),
      el("div", { class: "row" }, el("button", { class: "b p", type: "submit", text: "Sign in" })));
    return f;
  }

  function showsTab() {
    var w = el("div", { class: "card" }, el("div", { class: "row" }, el("b", { text: "Your shows" }), el("span", { style: "flex:1" }), el("button", { class: "b", text: "Sign out", onclick: async function () { await sb.auth.signOut(); S.show = null; S.user = null; render(); } })));
    if (!S.shows.length) w.appendChild(el("p", { class: "dim", text: "No shows are assigned to you yet. Operations assigns leads to shows." }));
    S.shows.forEach(function (s) {
      w.appendChild(el("div", { class: "row" }, el("span", { style: "flex:1" }, s.name, " ", el("span", { class: "tag", text: s.status }), " ", el("span", { class: "dim", text: s.role })),
        el("button", { class: "b p", text: S.show && S.show.id === s.id ? "Reopen latest" : "Open", onclick: function () { openShow(s.id); } })));
    });
    return w;
  }

  function confFor(key) { return S.conf.filter(function (c) { return c.line_key === key; }); }
  function linesTab() {
    var w = el("div", null);
    w.appendChild(el("p", { class: "dim", text: "Quantities come from the released plan (R" + (S.rev ? S.rev.number : "?") + "). Confirmed quantities come from operations' RentalWorks confirmations, recorded in Airtable." }));
    var t = el("table", null, el("thead", null, el("tr", null, ["Line", "Item", "iCode", "Plan", "Confirmed", "Match"].map(function (h) { return el("th", { text: h }); }))));
    var tb = el("tbody"); t.appendChild(tb);
    S.lines.filter(function (l) { return l.match_status !== "kit_component"; }).forEach(function (l) {
      var c = confFor(l.line_key), res = c.find(function (x) { return x.kind === "reservation"; }), ret = c.find(function (x) { return x.kind === "return"; });
      var conf = el("td", null, res ? el("div", null, String(res.confirmed_qty) + " reserved · " + res.order_ref, res.simulated ? el("span", { class: "sim", text: " test" }) : null) : el("span", { class: "dim", text: "—" }),
        ret ? el("div", null, String(ret.confirmed_qty) + " returned · " + ret.order_ref) : null);
      tb.appendChild(el("tr", null, el("td", { text: l.line_key.replace(/^N16:/, "") }),
        el("td", null, l.genlock_item, l.ops_flag ? el("div", { class: "sim", text: "⚑ " + l.ops_flag }) : null),
        el("td", { text: l.icode || "—" }), el("td", { text: l.planned_qty == null ? "—" : String(l.planned_qty) }), conf,
        el("td", null, el("span", { class: "tag " + l.match_status, text: l.match_status }))));
    });
    w.appendChild(t);
    // serialized units and cases
    var u = el("table", null, el("thead", null, el("tr", null, ["Serial", "iCode", "GENLOCK device", "Case", "Status"].map(function (h) { return el("th", { text: h }); }))));
    var ub = el("tbody"); u.appendChild(ub);
    S.units.forEach(function (x) { ub.appendChild(el("tr", null, el("td", null, x.serial, x.simulated ? el("span", { class: "sim", text: " test" }) : null), el("td", { text: x.icode }), el("td", { text: x.genlock_device_label || "—" }), el("td", { text: x.cases ? x.cases.label : "—" }), el("td", { text: x.status }))); });
    w.appendChild(el("b", { text: "Serialized units" })); w.appendChild(u);
    // return exceptions recorded by operations in Airtable
    w.appendChild(el("b", { text: "Return exceptions" }));
    if (!S.rex.length) w.appendChild(el("p", { class: "dim", text: "None recorded." }));
    else {
      var rt = el("table", null, el("thead", null, el("tr", null, ["When", "Type", "Item", "Case", "Qty", "What happened", "By"].map(function (h) { return el("th", { text: h }); }))));
      var rb = el("tbody"); rt.appendChild(rb);
      S.rex.forEach(function (x) { rb.appendChild(el("tr", null, el("td", { text: fmt(x.reported_at) }), el("td", null, el("span", { class: "tag missing", text: x.type }), x.simulated ? el("span", { class: "sim", text: " test" }) : null),
        el("td", { text: (x.icode || "") + (x.serial ? " #" + x.serial : "") }), el("td", { text: x.case_label || "—" }), el("td", { text: x.qty == null ? "—" : String(x.qty) }), el("td", { text: x.description || "" }), el("td", { text: x.reported_by }))); });
      w.appendChild(rt);
    }
    return w;
  }

  function reportsTab() {
    var w = el("div", null);
    var f = el("form", { class: "card", onsubmit: async function (e) {
        e.preventDefault();
        var r = await sb.from("reports").insert({ show_id: S.show.id, reporter_user: S.user.id, kind: f.kind.value, target: f.target.value.trim(), description: f.description.value.trim(), seen_revision: S.rev ? S.rev.number : null, simulated: f.sim.checked });
        if (r.error) setMsg(r.error.message, "err"); else { f.reset(); setMsg("Report filed. It's on the show now and in the Airtable review queue.", "ok"); refresh(); }
      } },
      el("b", { text: "File a report" }),
      el("div", { class: "row" }, el("select", { name: "kind", style: "width:auto" }, ["fault", "shortage", "damage", "other"].map(function (k) { return el("option", { value: k, text: k }); })), el("input", { name: "target", required: true, placeholder: "Item, serial or case label", style: "flex:1;width:auto" })),
      el("textarea", { name: "description", required: true, placeholder: "What happened" }),
      el("label", { class: "row dim" }, el("input", { type: "checkbox", name: "sim", style: "width:auto" }), "Pilot test record (simulated)"),
      el("div", { class: "row" }, el("button", { class: "b p", type: "submit", text: "File report" }), el("span", { class: "dim", text: "Reports show immediately and never change the released plan." })));
    w.appendChild(f);
    if (!S.reports.length) w.appendChild(el("p", { class: "dim", text: "No reports yet." }));
    S.reports.forEach(function (r) {
      w.appendChild(el("div", { class: "card" }, el("div", { class: "row" }, el("span", { class: "tag " + (r.kind === "fault" || r.kind === "damage" ? "missing" : "ambiguous"), text: r.kind }), el("b", { text: r.target }), el("span", { class: "tag", text: r.status }), r.simulated ? el("span", { class: "sim", text: "test" }) : null),
        el("div", { text: r.description }), el("div", { class: "dim", text: fmt(r.created_at) + " · " + (r.link_id ? "crew link" + (r.reporter_name ? " · " + r.reporter_name : "") : "signed in") + " · seen on R" + (r.seen_revision || "?") + " · Airtable: " + (r.airtable_sync || "—") })));
    });
    return w;
  }

  function reviewTab() {
    var w = el("div", null), lead = S.role === "lead";
    w.appendChild(el("p", { class: "dim", text: "Substitutions, patch changes and quantity changes wait here. A lead approves them, then publishes them together as one numbered revision. Approval goes back to review if an affected line changed in a later revision." }));
    // propose
    var opts = S.lines.filter(function (l) { return l.match_status !== "kit_component"; });
    var unitOpts = S.units;
    var f = el("form", { class: "card", onsubmit: async function (e) {
        e.preventDefault();
        var keys = Array.from(f.lines.selectedOptions).map(function (o) { return o.value; });
        var payload = { lines: [], units: [], units_add: [], patch: [] };
        if (f.kind.value === "substitution" && f.unit.value) {
          var u = S.units.find(function (x) { return x.id === f.unit.value; });
          payload.units.push({ icode: u.icode, serial: u.serial, status: "replaced" });
          if (f.newserial.value.trim()) payload.units_add.push({ icode: u.icode, serial: f.newserial.value.trim(), genlock_device_label: u.genlock_device_label, case_label: f.newcase.value || (u.cases ? u.cases.label : null), line_key: (S.lines.find(function (l) { return l.id === u.line_id; }) || {}).line_key, status: "packed" });
          if (u.line_id) { var lk = (S.lines.find(function (l) { return l.id === u.line_id; }) || {}).line_key; if (lk && keys.indexOf(lk) < 0) keys.push(lk); }
        }
        if (f.qty.value !== "" && keys.length === 1) payload.lines.push({ line_key: keys[0], planned_qty: Number(f.qty.value) });
        if (f.patch.value.trim()) payload.patch.push({ note: f.patch.value.trim() });
        var r = await sb.from("change_requests").insert({ show_id: S.show.id, base_revision: S.rev.number, kind: f.kind.value, summary: f.summary.value.trim(), affected_line_keys: keys, payload: payload, requested_by: S.user.id, simulated: f.sim.checked });
        if (r.error) setMsg(r.error.message, "err"); else { setMsg("Change proposed. It's in the review queue and in Airtable.", "ok"); refresh(); }
      } },
      el("b", { text: "Propose a change" }),
      el("div", { class: "row" }, el("select", { name: "kind", style: "width:auto" }, ["substitution", "patch", "quantity", "case"].map(function (k) { return el("option", { value: k, text: k }); })), el("input", { name: "summary", required: true, placeholder: "Summary, e.g. Swap failed XD 2 for spare", style: "flex:1;width:auto" })),
      el("label", null, "Affected pull lines (hold Ctrl/⌘ for several)", el("select", { name: "lines", multiple: true, size: "4" }, opts.map(function (l) { return el("option", { value: l.line_key, text: l.line_key + " · " + l.genlock_item }); }))),
      el("label", null, "Unit to replace (substitution)", el("select", { name: "unit" }, el("option", { value: "", text: "—" }), unitOpts.map(function (u) { return el("option", { value: u.id, text: u.icode + " #" + u.serial + " · " + (u.genlock_device_label || "") + " · " + u.status }); }))),
      el("div", { class: "row" }, el("input", { name: "newserial", placeholder: "Replacement serial", style: "flex:1;width:auto" }), el("select", { name: "newcase", style: "width:auto" }, el("option", { value: "", text: "same case" }), S.cases.map(function (c) { return el("option", { value: c.label, text: c.label }); }))),
      el("div", { class: "row" }, el("input", { name: "qty", type: "number", step: "1", placeholder: "New planned qty (one line)", style: "flex:1;width:auto" })),
      el("input", { name: "patch", placeholder: "Patch change, e.g. F-013..F-018 re-terminated on replacement XD 2" }),
      el("label", { class: "row dim" }, el("input", { type: "checkbox", name: "sim", style: "width:auto" }), "Pilot test record (simulated)"),
      el("div", { class: "row" }, el("button", { class: "b", type: "submit", text: "Propose" })));
    w.appendChild(f);
    S.changes.forEach(function (c) {
      w.appendChild(el("div", { class: "card" }, el("div", { class: "row" }, el("span", { class: "tag", text: c.kind }), el("b", { text: c.summary }), el("span", { class: "tag " + (c.status === "approved" || c.status === "published" ? "exact" : c.status === "stale" || c.status === "rejected" ? "missing" : "ambiguous"), text: c.status + (c.published_revision ? " in R" + c.published_revision : "") }), c.simulated ? el("span", { class: "sim", text: "test" }) : null),
        el("div", { class: "dim", text: "Based on R" + c.base_revision + " · lines " + (c.affected_line_keys.join(", ") || "—") + (c.approved_against_revision ? " · approved against R" + c.approved_against_revision : "") }),
        lead && (c.status === "pending" || c.status === "stale") ? el("div", { class: "row" },
          el("button", { class: "b p", text: c.status === "stale" ? "Re-approve" : "Approve", onclick: async function () { var r = await sb.rpc("decide_change", { p_change: c.id, p_approve: true }); setMsg(r.error ? r.error.message : r.data === "stale" ? "Not approved: an affected line changed after R" + c.base_revision + ". Review it against the current plan." : "Approved.", r.error || r.data === "stale" ? "err" : "ok"); refresh(); } }),
          el("button", { class: "b d", text: "Reject", onclick: async function () { var r = await sb.rpc("decide_change", { p_change: c.id, p_approve: false }); setMsg(r.error ? r.error.message : "Rejected.", r.error ? "err" : "ok"); refresh(); } })) : null));
    });
    if (lead) {
      var approved = S.changes.filter(function (c) { return c.status === "approved"; }).length;
      w.appendChild(el("div", { class: "card" }, el("b", { text: "Publish revision R" + ((S.revs.find(function (r) { return r.status === "published"; }) || { number: 0 }).number + 1) }),
        el("p", { class: "dim", text: approved + " approved change" + (approved === 1 ? "" : "s") + " will be applied together. The GENLOCK plan you have open becomes the new revision's file, so make the matching equipment, patch and case edits in GENLOCK first." }),
        el("input", { id: "gl-revtitle", placeholder: "Revision title" }),
        el("button", { class: "b p", text: "Publish", disabled: !store(), onclick: publish })));
    }
    return w;
  }

  async function publish() {
    var st = store(); if (!st) return;
    var file = JSON.parse(JSON.stringify(st.getState().file));
    file.show = Object.assign({}, file.show, { name: S.show.name });
    var title = (document.getElementById("gl-revtitle") || {}).value || null;
    var d = await sb.from("revisions").insert({ show_id: S.show.id, status: "draft", title: title, file: file, created_by: S.user.id }).select("id").single();
    if (d.error) { setMsg(d.error.message, "err"); return; }
    var p = await sb.rpc("publish_revision", { p_draft: d.data.id, p_title: title });
    if (p.error) { setMsg(p.error.message, "err"); return; }
    S.rev = { id: d.data.id, number: p.data, title: title }; setMsg("Published R" + p.data + ". Operations and touring now see the same revision.", "ok"); refresh();
  }

  function revisionsTab() {
    var w = el("div", null);
    S.revs.forEach(function (r) {
      w.appendChild(el("div", { class: "card" }, el("div", { class: "row" }, el("b", { text: r.number ? "R" + r.number : "Draft" }), el("span", { class: "tag " + (r.status === "published" ? "exact" : ""), text: r.status }), el("span", { style: "flex:1", text: r.title || "" })),
        el("div", { class: "dim", text: r.published_at ? "Published " + fmt(r.published_at) : "" }),
        (r.patch_notes || []).length ? el("div", { class: "dim", text: "Patch: " + r.patch_notes.map(function (n) { return n.note; }).join(" · ") }) : null,
        r.number ? el("div", { class: "row" }, el("button", { class: "b", text: "Open R" + r.number + " for reference", onclick: async function () { var q = await sb.from("revisions").select("file").eq("id", r.id).single(); if (q.data) openFile(q.data.file, "R" + r.number + " reference"); } })) : null));
    });
    return w;
  }

  function linksTab() {
    var w = el("div", null);
    var base = location.origin + location.pathname;
    w.appendChild(el("div", { class: "card" }, el("b", { text: "Crew report link" }),
      el("p", { class: "dim", text: "Anyone with the link can file a report without signing in. It shows only the show name and the form. It stops working when you turn it off or when operations closes the show." }),
      el("div", { class: "row" }, el("button", { class: "b p", text: "Create a link", disabled: S.show.status === "closed", onclick: async function () {
        var r = await sb.rpc("create_crew_link", { p_show: S.show.id });
        if (r.error) { setMsg(r.error.message, "err"); return; }
        var url = base + "?r=" + r.data; S.lastLink = url;
        try { await navigator.clipboard.writeText(url); setMsg("Link created and copied. It's shown once: save it where crew can find it.", "ok"); } catch (e) { setMsg("Link created. Copy it now: it's shown once.", "ok"); }
        refresh();
      } })), S.lastLink ? el("input", { readonly: true, value: S.lastLink, onfocus: function (e) { e.target.select(); } }) : null));
    S.links.forEach(function (l) {
      w.appendChild(el("div", { class: "row card" }, el("span", { style: "flex:1", text: "Created " + fmt(l.created_at) + (l.revoked_at ? " · turned off " + fmt(l.revoked_at) : " · active") }),
        !l.revoked_at ? el("button", { class: "b d", text: "Turn off", onclick: async function () { var r = await sb.rpc("revoke_crew_link", { p_link: l.id }); setMsg(r.error ? r.error.message : "Link turned off. It now rejects reports.", r.error ? "err" : "ok"); refresh(); } }) : null));
    });
    w.appendChild(el("div", { class: "card" }, el("b", { text: "Close the show" }), el("p", { class: "dim", text: "After returns are reconciled. Closing turns off every crew link for this show." }),
      el("button", { class: "b d", text: S.show.status === "closed" ? "Closed" : "Close show", disabled: S.show.status === "closed", onclick: async function () { var r = await sb.rpc("close_show", { p_show: S.show.id }); if (r.error) setMsg(r.error.message, "err"); else { S.show.status = "closed"; setMsg("Show closed.", "ok"); } } })));
    return w;
  }


  /* ---------------- crew portal (lead): send issued plans, crew list and tasks ---------------- */
  function portalUrl() { return location.origin + location.pathname.replace(/[^/]*$/, "") + "crew.html"; }
  function crewTab() {
    var st = store(), f = st && st.getState().file, w = el("div");
    w.appendChild(el("p", { class: "dim", text: "Crew sign in at the crew portal with the email you give them below. They see only the Binder issues you send from here, their department's tasks and updates, and the contacts shared with their department. Drafts, pull lines and change requests stay with leads. The crew report link is separate and unchanged." }));
    w.appendChild(el("div", { class: "card" }, el("b", { text: "Crew portal address" }), el("input", { readonly: true, value: portalUrl(), onfocus: function (e) { e.target.select(); } }), el("div", { class: "row" }, el("a", { class: "b", href: portalUrl(), target: "_blank", rel: "noopener", text: "Open crew portal" }))));
    if (!f) { w.appendChild(el("p", { class: "dim", text: "GENLOCK is still loading." })); return w; }
    var issued = ((f.binder && f.binder.issued) || []).filter(function (r) { return r.crew; }), C = f.crew || {}, M = C.members || [], T = C.tasks || [];
    var mc = el("div", { class: "card" }, el("b", { text: "Crew list in the open show (" + f.show.name + ")" }), el("p", { class: "dim", text: M.length ? "Give each person the email they will sign in with. People without an email are not sent." : "This show has no crew list yet. Open Crew View (#/crew) to start one, or use the Crew View demo." }));
    var inputs = M.map(function (m) { var i = el("input", { type: "email", value: m.email || "", placeholder: "email", "aria-label": "Email for " + m.name }); mc.appendChild(el("div", { class: "row" }, el("span", { style: "flex:1", text: m.name + " · " + m.dept + (m.role === "lead" ? " · lead" : "") }), i)); return [m.id, i]; });
    M.length && mc.appendChild(el("div", { class: "row" }, el("button", { class: "b", text: "Save emails", onclick: function () { st.getState().commit("Crew emails", ["crew"], function (t) { inputs.forEach(function (p) { var m = t.crew.members.find(function (x) { return x.id === p[0]; }); m && (m.email = p[1].value.trim() || void 0); }); }); setMsg("Emails saved in the show file.", "ok"); } })));
    w.appendChild(mc);
    var ready = M.filter(function (m) { return m.email; }).length;
    w.appendChild(el("div", { class: "card" }, el("b", { text: "Send to crew" }),
      el("p", { class: "dim", text: issued.length + " issued Binder revision" + (issued.length === 1 ? "" : "s") + " with crew pages · " + T.length + " tasks · " + ready + " of " + M.length + " people with an email. Target: shared show “" + S.show.name + "”." }),
      el("p", { class: "dim", text: "Issues already on the server are never rewritten. Task status set by crew is kept; titles, owners, times and order update." }),
      el("div", { class: "row" }, el("button", { class: "b p", text: "Send to crew", disabled: !issued.length && !T.length, onclick: function () { sendToCrew(f); } })),
      S.crewSent ? el("p", { class: "dim", text: S.crewSent }) : null));
    return w;
  }
  async function sendToCrew(f) {
    setMsg("Sending to crew…");
    try {
      var id = S.show.id, C = f.crew || {}, M = C.members || [], email = function (uid) { var m = M.find(function (x) { return x.id === uid; }); return m && m.email || ""; };
      var sim = !!(C.simulated || f.show.crewDemo || f.show.qa), issued = ((f.binder && f.binder.issued) || []).filter(function (r) { return r.crew; });
      var all = window.__ocBd ? await window.__ocBd.all() : {}, h = await sb.from("crew_plan_issues").select("issue_n").eq("show_id", id); if (h.error) throw h.error;
      var have = new Set((h.data || []).map(function (x) { return x.issue_n; })), up = 0, contacts = [], latest = issued[issued.length - 1];
      for (var i = 0; i < issued.length; i++) {
        var r = issued[i]; if (have.has(r.n)) continue;
        var pk = JSON.parse(JSON.stringify(r.crew)); delete pk.docs.crewSheet; delete pk.docs.contacts;
        var ins = await sb.from("crew_plan_issues").insert({ show_id: id, issue_n: r.n, rev: r.rev, issued_at: r.at, packet: pk, digest: r.digest || {}, html: (all[r.key] && all[r.key].html) || null, html_sha: r.hash || null, published_by: S.user.id, simulated: sim });
        if (ins.error) throw ins.error; up++;
      }
      if (latest) {
        var D = latest.crew.docs || {}, deptOf = (window.__ocxv && window.__ocxv.deptOf) || function () { return null; };
        if (D.contacts && !D.contacts.withheld) D.contacts.rows.forEach(function (x) { contacts.push({ name: x[1], role: x[0], dept: deptOf(x[0]) || "Production", phone: x[3], email: x[4], visibility: "all", simulated: sim }); });
        if (D.crewSheet && !D.crewSheet.withheld) D.crewSheet.rows.forEach(function (x) { contacts.push({ name: x[1], role: x[0], dept: deptOf(x[0]) || "Video", phone: x[2], email: x[3], visibility: /lead|director|EIC/i.test(x[0]) ? "all" : "dept", simulated: sim }); });
      }
      var ups = (window.__ocxv ? window.__ocxv.updates(f) : []).filter(function (u) { return u.kind === "call" && u.ack && String(u.id).indexOf("call:") === 0; }).map(function (u) { return { key: u.id, kind: "call", title: u.title, text: u.text, dept: u.affects, ack: true, ref: u.ref, simulated: sim }; });
      var payload = { members: M.filter(function (m) { return m.email && m.email.toLowerCase() !== (S.user.email || "").toLowerCase(); }).map(function (m) { return { email: m.email, name: m.name, dept: m.dept, lead: m.role === "lead", phone: m.phone || null }; }),
        tasks: (C.tasks || []).map(function (t) { return { key: t.id, title: t.title, dept: t.dept, owner_email: email(t.owner), location: t.loc || null, due: t.due || "", stage: t.stage, needs: t.needs || [], plan: t.plan || {}, plan_revision: latest ? latest.n : null, status: t.status, note: t.note || "", simulated: sim }; }),
        info: Object.assign({}, C.info || {}, { lead_email: email((C.info || {}).leadOnDuty) }), contacts: contacts, updates: ups };
      var s = await sb.rpc("lead_sync_crew", { p_show: id, p: payload }); if (s.error) throw s.error; if (!s.data.ok) throw new Error(s.data.error);
      var un = (s.data.unmatched_owners || []).length;
      S.crewSent = "Sent " + fmt(new Date()) + ": " + up + " new issue" + (up === 1 ? "" : "s") + ", " + s.data.members + " people, " + s.data.tasks + " tasks, " + contacts.length + " contacts, " + ups.length + " call-time confirms." + (un ? " " + un + " task owner(s) have not signed in yet; assign them again after they do." : "");
      setMsg(S.crewSent, "ok");
    } catch (e) { setMsg("Not sent: " + (e.message || e), "err"); }
  }

  function syncTab() {
    var w = el("div", null, el("p", { class: "dim", text: "Transfers between Airtable and the shared show. Failed and rejected transfers stay here so operations can fix and resend them." }));
    var t = el("table", null, el("thead", null, el("tr", null, ["When", "Direction", "What", "Key", "Result"].map(function (h) { return el("th", { text: h }); }))));
    var b = el("tbody"); t.appendChild(b);
    S.transfers.forEach(function (x) { b.appendChild(el("tr", null, el("td", { text: fmt(x.created_at) }), el("td", { text: x.direction.replace(/_/g, " ") }), el("td", { text: x.endpoint || "" }), el("td", { text: x.idempotency_key || "" }), el("td", null, el("span", { class: "tag " + (x.status === "ok" ? "exact" : x.status === "duplicate" ? "" : "missing"), text: x.status }), x.error ? " " + x.error : ""))); });
    w.appendChild(t); return w;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
