// Styles for the production UI, built only from GENLOCK's own design tokens
// (colours, radii, fonts) so it reads as the same app.
export const CSS = `
.glp{--glp-c:var(--color-brand-seafoam);color:var(--color-text);font-family:var(--font-body)}
.glp *{box-sizing:border-box}
.glp-page{padding:20px 24px 48px;max-width:1440px;margin:0 auto;display:flex;flex-direction:column;gap:16px}
.glp h2,.glp h3,.glp h4{font-family:var(--font-heading);margin:0;font-weight:600}
.glp h2{font-size:20px}.glp h3{font-size:15px}.glp h4{font-size:13px}
.glp-cap{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim)}
.glp-dim{color:var(--color-text-muted);font-size:12.5px}
.glp-faint{color:var(--color-text-dim);font-size:11.5px}
.glp-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.glp-sp{flex:1}
.glp-panel{background:var(--color-panel);border:1px solid var(--color-border);border-radius:var(--radius-card);padding:14px 16px}
.glp-panel>*+*{margin-top:10px}
.glp-head{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.glp-bar{border-top:3px solid var(--glp-c)}
.glp-btn{height:32px;padding:0 12px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-panel-raised);color:var(--color-text);font:inherit;font-size:12.5px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;text-decoration:none}
.glp-btn:hover{background:var(--color-hover)}
.glp-btn:disabled{opacity:.45;cursor:default}
.glp-btn[data-primary]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 16%,var(--color-panel-raised))}
.glp-btn[data-danger]{border-color:color-mix(in srgb,var(--status-fail) 60%,transparent);color:var(--status-fail)}
.glp-btn[data-small]{height:26px;padding:0 8px;font-size:11.5px}
.glp-link{color:var(--color-focus);cursor:pointer;background:none;border:0;padding:0;font:inherit;font-size:12.5px;text-decoration:none}
.glp-link:hover{text-decoration:underline}
.glp-pill{display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:var(--radius-pill);border:1px solid var(--color-control);font-family:var(--font-mono);font-size:10.5px;color:var(--color-text-soft);white-space:nowrap}
.glp-pill[data-tone=ok]{border-color:color-mix(in srgb,var(--status-pass) 55%,transparent);color:var(--status-pass)}
.glp-pill[data-tone=warn]{border-color:color-mix(in srgb,var(--status-marginal) 55%,transparent);color:var(--status-marginal)}
.glp-pill[data-tone=bad]{border-color:color-mix(in srgb,var(--status-fail) 55%,transparent);color:var(--status-fail)}
.glp-pill[data-tone=info]{border-color:color-mix(in srgb,var(--status-info) 55%,transparent);color:var(--status-info)}
.glp-grid{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(250px,1fr))}
.glp-card{background:var(--color-panel);border:1px solid var(--color-border);border-top:3px solid var(--glp-c);border-radius:var(--radius-card);padding:12px 14px;display:flex;flex-direction:column;gap:8px;min-width:0}
.glp-card b{font-family:var(--font-heading);font-size:15px}
.glp-card[data-off]{border-top-color:var(--color-control);opacity:.85}
.glp-stats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
.glp-stat{display:flex;flex-direction:column;gap:1px}
.glp-stat strong{font-family:var(--font-heading);font-size:18px;font-weight:600}
.glp-stat small{font-size:10.5px;color:var(--color-text-dim)}
.glp-meter{height:5px;border-radius:3px;background:var(--color-control);overflow:hidden}
.glp-meter i{display:block;height:100%;background:var(--glp-c)}
.glp-empty{border:1px dashed var(--color-control-strong);border-radius:var(--radius-panel);padding:28px;text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center}
.glp-empty h3{font-size:18px}
.glp-ws{display:grid;grid-template-columns:260px minmax(0,1fr);gap:16px;align-items:start}
@media (width<=900px){.glp-ws{grid-template-columns:minmax(0,1fr)}}
.glp-list{display:flex;flex-direction:column;gap:4px}
.glp-li{display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:var(--radius-control);border:1px solid transparent;background:none;color:var(--color-text);font:inherit;font-size:13px;text-align:left;cursor:pointer;width:100%}
.glp-li:hover{background:var(--color-hover)}
.glp-li[aria-current=true]{border-color:var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,transparent)}
.glp-li small{margin-left:auto;color:var(--color-text-dim);font-family:var(--font-mono);font-size:10.5px}
.glp-tabs{display:flex;gap:2px;border-bottom:1px solid var(--color-border);flex-wrap:wrap}
.glp-tab{background:none;border:0;border-bottom:2px solid transparent;padding:8px 10px;color:var(--color-text-muted);font:inherit;font-size:12.5px;cursor:pointer}
.glp-tab[aria-selected=true]{color:var(--color-text);border-bottom-color:var(--glp-c)}
.glp-table{width:100%;border-collapse:collapse;font-size:12.5px}
.glp-table th{text-align:left;font-family:var(--font-mono);font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500;padding:6px 8px;border-bottom:1px solid var(--color-border)}
.glp-table td{padding:6px 8px;border-bottom:1px solid var(--color-border);vertical-align:middle}
.glp-table tr[data-muted] td{opacity:.55}
.glp-num{font-family:var(--font-mono);text-align:right;white-space:nowrap}
.glp input,.glp select,.glp textarea{background:var(--color-bg-deep);border:1px solid var(--color-control);border-radius:var(--radius-control);color:var(--color-text);font:inherit;font-size:12.5px;padding:5px 8px;min-width:0}
.glp input[type=number]{width:72px}
.glp input[type=checkbox]{width:auto}
.glp textarea{width:100%;min-height:60px}
.glp label.glp-f{display:flex;flex-direction:column;gap:4px;font-size:11.5px;color:var(--color-text-muted)}
.glp-ns input,.glp-ns textarea,.glp label.glp-f>input:not([type=checkbox]),.glp label.glp-f>select,.glp label.glp-f>textarea{width:100%;box-sizing:border-box}
.glp-form{display:grid;gap:10px;grid-template-columns:repeat(auto-fill,minmax(200px,1fr))}
.glp-note{padding:8px 10px;border-radius:var(--radius-control);border:1px solid color-mix(in srgb,var(--status-marginal) 45%,transparent);color:var(--status-marginal);font-size:12px}
.glp-ok{color:var(--status-pass)}.glp-bad{color:var(--status-fail)}.glp-warn{color:var(--status-marginal)}
.glp-req{display:flex;gap:8px;align-items:baseline;font-size:12.5px;padding:4px 0}
.glp-req i{flex:none;width:8px;height:8px;border-radius:50%;background:var(--status-fail);transform:translateY(-1px)}
.glp-req[data-done] i{background:var(--status-pass)}
.glp-veil{position:fixed;inset:0;background:rgba(5,8,12,.72);z-index:1500;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;overflow:auto}
.glp-modal{width:min(760px,100%);background:var(--color-panel);border:1px solid var(--color-border-strong);border-radius:var(--radius-sheet);box-shadow:0 24px 64px rgba(0,0,0,.6)}
.glp-modal>header{display:flex;align-items:center;gap:10px;padding:14px 18px;border-bottom:1px solid var(--color-border)}
.glp-modal>section{padding:16px 18px;display:flex;flex-direction:column;gap:12px;max-height:70vh;overflow:auto}
.glp-modal>footer{display:flex;gap:8px;padding:12px 18px;border-top:1px solid var(--color-border);flex-wrap:wrap}
.glp-dept{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:var(--radius-card);border:1px solid var(--color-control);background:var(--color-panel-raised);cursor:pointer;text-align:left;color:var(--color-text);font:inherit;min-width:0}
.glp-dept[aria-pressed=true]{border-color:var(--glp-c);box-shadow:inset 0 0 0 1px var(--glp-c);background:color-mix(in srgb,var(--glp-c) 10%,var(--color-panel-raised))}
.glp-dept b{font-family:var(--font-heading);font-size:14px}
.glp-dept small{color:var(--color-text-dim);font-size:11px}
.glp-subs{display:flex;gap:10px;flex-wrap:wrap;padding:4px 0 0}
.glp-subs label{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--color-text-soft)}
.glp-ns{display:flex;flex-direction:column;gap:12px;border:1px solid var(--color-border);border-radius:var(--radius-card);padding:12px;margin:4px 0}
.glp-ns legend,.glp-ns h4{font-family:var(--font-mono);font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-dim);font-weight:500}
.glp-ns .glp-depts{display:grid;gap:8px;grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}
.glp-dash{display:flex;flex-direction:column;gap:12px;margin:0 0 14px}
.glp-strip{display:flex;gap:18px;flex-wrap:wrap;font-size:12.5px;color:var(--color-text-muted)}
.glp-strip b{color:var(--color-text);font-family:var(--font-heading)}
.glp-gate{max-width:640px;margin:10vh auto;text-align:center;display:flex;flex-direction:column;gap:12px;align-items:center;padding:24px}
.glp-badge{font-family:var(--font-mono);font-size:9.5px;letter-spacing:.06em;text-transform:uppercase;padding:1px 6px;border-radius:4px;border:1px solid var(--color-control);color:var(--color-text-muted)}
.glp-badge[data-k=calculated]{border-color:color-mix(in srgb,var(--status-info) 50%,transparent);color:var(--status-info)}
.glp-badge[data-k=template],.glp-badge[data-k=package]{border-color:color-mix(in srgb,var(--color-brand-seafoam) 50%,transparent);color:var(--color-brand-seafoam)}
.glp-badge[data-k=migrated]{border-color:color-mix(in srgb,var(--color-cue-amber) 50%,transparent);color:var(--color-cue-amber)}
.glp-badge[data-k=shared]{border-color:color-mix(in srgb,var(--tool-racks) 55%,transparent);color:var(--tool-racks)}
#glp-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2100;max-width:min(560px,calc(100vw - 32px));padding:10px 14px;border-radius:10px;background:#141a21;border:1px solid var(--status-pass);color:var(--color-text);font:13px/1.4 var(--font-body);box-shadow:0 12px 32px rgba(0,0,0,.5)}
#glp-toast[data-bad="1"]{border-color:var(--status-marginal)}
/* ---- engineering (gle-) ---- */
.gle-hdr{display:inline-block;white-space:nowrap;margin-left:6px;padding:1px 6px;border-radius:999px;font:600 10.5px var(--font-mono);border:1px solid color-mix(in srgb,var(--status-pass) 55%,transparent);color:var(--status-pass)}
.gle-hdr[data-bad]{border-color:color-mix(in srgb,var(--status-fail,#e5484d) 60%,transparent);color:var(--status-fail,#e5484d)}
.gle-hdr[data-warn]{border-color:var(--border-subtle,#3a3f45);color:var(--text-muted,#9aa3ad)}
.gle-hdr:hover{text-decoration:none;filter:brightness(1.2)}
.gle-h{font:600 14px var(--font-display,inherit);margin:14px 0 6px}
.gle-ready{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
.gle-rcard{background:var(--color-panel);border:1px solid var(--color-border);border-radius:var(--radius-card);padding:10px 12px;display:grid;gap:6px}
.gle-rcard[data-open]{grid-column:1/-1}
.gle-blockers,.gle-list{margin:4px 0;padding-left:18px;display:grid;gap:4px;font-size:12.5px}
.gle-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:10px;margin-top:10px}
.gle-kv{display:grid;grid-template-columns:max-content 1fr;gap:5px 12px;font-size:12.5px;align-items:center}
.gle-kv>span:nth-child(odd){color:var(--color-text-muted)}
.gle-search{width:100%;max-width:420px;margin:8px 0}
.gle-sig{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;white-space:nowrap}
.gle-tab{margin-top:10px}
.gle-elev-wrap{display:grid;grid-template-columns:minmax(0,auto) minmax(280px,360px);gap:14px;align-items:start}
.gle-elev{max-width:100%;height:auto;background:var(--color-bg-deep);border-radius:6px}
.gle-elev .gle-rail{fill:#0b0e13;stroke:var(--color-control)}.gle-elev .gle-u{fill:transparent;stroke:#1c232c}.gle-elev .gle-u[data-busy=depth]{fill:url(#none);fill:#151b22}
.gle-elev .gle-un{fill:var(--color-text-dim);font:10px var(--font-mono)}
.gle-devbox{fill:#18202a;stroke:#3a4350}.gle-panelbox{fill:#12302d;stroke:#2f6f67}
.gle-dev{cursor:grab}.gle-dev[data-sel] .gle-devbox{stroke:var(--color-focus);stroke-width:2}
.gle-devname{fill:var(--color-text);font:600 11px var(--font-body)}.gle-faint{fill:var(--color-text-dim);font:10px var(--font-body)}
.gle-chip{stroke:#0b0e13}
.gle-insp{display:grid;gap:8px;position:sticky;top:8px}.gle-insp-dev{display:grid;gap:6px;border-top:1px solid var(--color-border);padding-top:8px}
.gle-ports{list-style:none;margin:0;padding:0;display:grid;gap:3px;font-size:12px;max-height:320px;overflow:auto}
.gle-tools{flex-wrap:wrap;gap:10px}
.gle-canvas{overflow:auto;border:1px solid var(--color-border);border-radius:8px;background:var(--color-bg-deep);max-height:70vh}
.gle-wrow{fill:#10151b;stroke:#222a34}.gle-wrow[data-sel]{stroke:var(--color-focus)}
.gle-port rect{fill:#141a21;stroke-width:1.5}.gle-port text{fill:var(--color-text-soft);font:9.5px var(--font-mono);pointer-events:none}
.gle-port{cursor:crosshair}.gle-port[data-pick] rect{fill:#1d3b36;stroke:#7fd6cf;stroke-width:2.5}.gle-port:focus rect{stroke:var(--color-focus)}
.gle-cable{cursor:pointer}.gle-cable:hover path,.gle-cable[data-focus] path{stroke-width:4}
.gle-clbl{fill:var(--color-text);font:9.5px var(--font-mono);paint-order:stroke;stroke:#0b0e13;stroke-width:3px}
.gle-scroll{overflow:auto}.gle-sched tr[data-focus] td{background:#1d3b36}.gle-actions{white-space:nowrap}
.gle-connect{grid-template-columns:repeat(2,minmax(0,1fr))}.gle-connect .gle-kv{grid-column:1/-1}
.gle-trace{display:grid;gap:10px;max-height:70vh;overflow:auto}.gle-path{border:1px solid var(--color-border);border-radius:8px;padding:8px 10px}
.gle-hops{margin:6px 0;padding-left:20px;display:grid;gap:2px;font-size:12.5px}.gle-hops li.gle-hop-cable,.gle-hops li.gle-hop-link,.gle-hops li.gle-hop-route{list-style:'↓  ';color:var(--color-text-muted)}
.gle-assume{margin:4px 0;padding-left:18px;font-size:11.5px;color:var(--status-marginal)}
.gle-board{display:grid;gap:8px}.gle-blocks{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:8px}
.gle-block{background:var(--color-panel);border:1px solid var(--color-border);border-radius:8px;padding:8px 10px;display:grid;gap:6px}
.gle-subblock{display:grid;gap:3px}.gle-chips{display:flex;flex-wrap:wrap;gap:4px}
.gle-pchip{font:10.5px var(--font-mono);padding:4px 6px;min-width:34px;border-radius:5px;border:1.5px solid var(--sig,#555);background:#10151b;color:var(--color-text);cursor:pointer}
.gle-pchip[data-used]{opacity:.45}.gle-pchip[data-pick]{background:#1d3b36;outline:2px solid #7fd6cf}
.gle-pp{display:grid;gap:10px}.gle-ppsvg{background:#0b0e13;border-radius:6px;max-width:100%;height:auto}
.gle-ppbody{fill:#151b22;stroke:#3a4350}.gle-ppc{cursor:pointer}.gle-ppc circle{fill:#0b0e13;stroke-width:3}.gle-ppc circle[data-used]{fill:#1d3b36}.gle-ppc circle[data-spare]{stroke-dasharray:3 2}
.gle-ppc[data-sel] circle,.gle-ppc[data-sel] rect{stroke:#fff;stroke-width:3.5}.gle-ppblank{fill:#222a34;stroke:#3a4350}
.gle-ppn{fill:var(--color-text);font:9px var(--font-mono);pointer-events:none}.gle-ppl{fill:var(--color-text-dim);font:8px var(--font-body);pointer-events:none}.gle-ppx{fill:var(--status-marginal);font:bold 11px sans-serif}
.gle-insp2{display:grid;gap:8px}
.glp-crew-host{padding:24px;color:var(--color-text-muted)}
@media (width<=900px){.gle-elev-wrap{grid-template-columns:1fr}.gle-connect{grid-template-columns:1fr}}

.gle-hdr-add{border-color:color-mix(in srgb,var(--accent,#2dd4bf) 60%,transparent);color:var(--accent,#2dd4bf)}
.gle-split{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(280px,1fr);gap:14px;align-items:start}
@media (max-width:900px){.gle-split{grid-template-columns:1fr}}
.gle-libwrap{max-height:62vh;overflow:auto;margin-top:8px}
.gle-lib tbody tr{cursor:pointer}
.gle-lib tbody tr:hover{background:color-mix(in srgb,var(--accent,#2dd4bf) 7%,transparent)}
.gle-lib tbody tr[data-sel]{background:color-mix(in srgb,var(--accent,#2dd4bf) 16%,transparent)}
.gle-addform{position:sticky;top:64px;display:flex;flex-direction:column;gap:8px}
.gle-addform h3{margin:0}
.gle-result{margin-top:10px;padding:10px 12px;border:1px solid color-mix(in srgb,var(--status-pass,#3ecf8e) 50%,transparent);border-radius:8px;background:color-mix(in srgb,var(--status-pass,#3ecf8e) 8%,transparent)}
.gle-checks{display:flex;flex-wrap:wrap;gap:6px 16px;margin:6px 0 10px}
.gle-paste{width:100%;margin:8px 0;font:12px var(--font-mono,monospace);background:var(--surface-2,#15191d);color:inherit;border:1px solid var(--border-subtle,#2a3036);border-radius:6px;padding:8px}
tr[data-skip]{opacity:.45}
@media (min-width:701px){.ocplan-btn:has(.gle-hdr){max-width:none!important;width:auto!important;flex-shrink:0!important}}
@media (max-width:700px){.gle-hdr{display:none}}

.gle-flow{overflow:auto;max-height:72vh;border:1px solid var(--border-subtle,#2a3036);border-radius:8px;background:var(--surface-1,#0f1215)}
.gle-flow svg{display:block;touch-action:none}
.gle-fn{cursor:grab}
.gle-fn rect{fill:var(--surface-2,#1b2026);stroke:var(--border-subtle,#3a434c);stroke-width:1.2}
.gle-fn[data-panel] rect{stroke-dasharray:4 3}
.gle-fn[data-sel] rect{stroke:var(--accent,#2dd4bf);stroke-width:2}
.gle-fn:focus-visible rect{stroke:var(--accent,#2dd4bf);stroke-width:2}
.gle-fn text{fill:var(--color-text,#e8ecef);font:600 11.5px var(--font-sans,system-ui);pointer-events:none}
.gle-fn .gle-fsub{fill:var(--text-muted,#9aa3ad);font:9.5px var(--font-mono,monospace)}
.gle-fe{cursor:pointer}
.gle-fe .gle-fhit{stroke:transparent;stroke-width:12;fill:none}
.gle-fe[data-dim]{opacity:.18}
.gle-fe:hover path:not(.gle-fhit),.gle-fe:focus-visible path:not(.gle-fhit){stroke-width:3}
.gle-flbl{fill:var(--color-text,#cfd6dc);font:9px var(--font-mono,monospace);paint-order:stroke;stroke:#0b0e13;stroke-width:3px;pointer-events:none}
.gle-fsel{margin-top:10px}
.gle-side{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:12px;display:grid;gap:10px;align-content:start}
.gle-side h3,.gle-card h3{margin:0;font-size:14px}
.gle-card{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:10px 12px;margin:8px 0;display:grid;gap:6px}
.gle-form{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
.gle-form label{display:grid;gap:3px;font-size:12px;color:#9aa3ad}
.gle-form label.glp-row{display:flex;grid-column:1/-1;color:inherit}
.glp .gle-form input,.glp .gle-form select{min-width:0;width:100%;box-sizing:border-box}
.glp .gle-form label.glp-row input{width:auto}
.gle-cand{max-height:300px;display:grid;gap:4px;font-size:12.5px}
.gle-cand label{gap:6px;align-items:center}
.gle-warn{background:#3a2a12;border:1px solid #6b4a1a;color:#f5d9a6;border-radius:8px;padding:8px 10px}
.gle-route-table tr[data-sel] td,.glp-table tr[data-sel] td{background:#1d3b36}
.gle-venue{background:#0f1215;border:1px solid #2a323a;border-radius:8px;max-width:100%;height:auto}
.gle-venue[data-adding]{cursor:crosshair;outline:2px solid #2dd4bf}
.gle-venue rect{fill:#1b2026;stroke:#3a434c}
.gle-venue g[data-end] rect{fill:#134e4a;stroke:#2dd4bf}
.gle-venue text{font:9.5px system-ui,sans-serif;fill:#cfd6dc;paint-order:stroke;stroke:#0b0e13;stroke-width:3px}
.gle-route{fill:none;stroke:#2dd4bf;stroke-width:2.5}
.gle-route[data-est]{stroke-dasharray:6 4;stroke:#fbbf24}
.gle-wp{fill:#2dd4bf;stroke:#0b0e13;stroke-width:1.5}
.gle-exports td{vertical-align:top}.gle-exports td:first-child{max-width:640px}
.gle-card[data-draft]{border-color:#6b4a1a}
.gle-lprev{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px;margin-top:8px}
.gle-lbl{background:#fff;color:#111;border-radius:6px;padding:8px;display:flex;justify-content:space-between;gap:6px;min-height:90px;font-size:11px}
.gle-lbl b{font-size:18px}.gle-lm{font:9px ui-monospace,monospace;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}
.gle-lqr svg{width:78px;height:78px}
.gle-crew{max-width:760px;margin:0 auto}
.gle-crew-top{display:grid;gap:6px;margin-bottom:10px}.gle-crew-top label{display:grid;gap:4px;font-size:12px;color:#9aa3ad}
.glp .gle-crew input,.glp .gle-crew select{font-size:16px;padding:10px 12px;width:100%;box-sizing:border-box}
.gle-crew-filters{background:#14181d;border:1px solid #2a323a;border-radius:10px;padding:8px 12px;margin-bottom:10px}.gle-crew-filters summary{cursor:pointer;font-weight:600;padding:6px 0}
.gle-task{background:#14181d;border:1px solid #2a323a;border-radius:12px;padding:14px;margin:10px 0;display:grid;gap:10px}
.gle-task[data-fault]{border-color:#b45454}
.gle-task header{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.gle-task-id{font-size:22px;letter-spacing:.02em}
.gle-task-ends{display:grid;grid-template-columns:1fr 1fr;gap:10px}.gle-task-ends div{display:grid;gap:2px;background:#0f1215;border-radius:8px;padding:8px}
.gle-task-ends small{color:#2dd4bf;font-weight:700;letter-spacing:.08em}.gle-task-ends b{font-size:15px}
.gle-task-meta{display:grid;gap:2px;font-size:13px;color:#cfd6dc}
.gle-task-actions{display:flex;flex-wrap:wrap;gap:8px}
.glp .gle-task-actions .glp-btn{min-height:48px;min-width:96px;font-size:15px;padding:10px 14px;justify-content:center;display:inline-flex;align-items:center}
.gle-task-report{display:grid;gap:8px}.gle-task-note{display:grid;gap:4px;font-size:12px;color:#9aa3ad}
@media (max-width:520px){.gle-task-ends{grid-template-columns:1fr}.glp .gle-task-actions .glp-btn{flex:1 1 40%}}
.glp-fold-h{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:6px;width:100%;cursor:pointer;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:var(--color-text-soft);padding:6px 10px 2px;border-radius:6px}
.glp-fold-h:hover{color:var(--color-text);background:var(--color-hover)}
.glp-fold-h:focus-visible{outline:2px solid var(--color-focus);outline-offset:-2px}
.glp-fold-car{font-size:9px;display:inline-block;transition:transform .15s}
.glp-fold[data-folded] .glp-fold-car{transform:rotate(-90deg)}
.glp-fold-n{margin-left:auto;font-family:var(--font-mono);font-size:10px;color:var(--color-text-dim);letter-spacing:0}
.glp-fold-list{display:grid;gap:1px}
.glp-trello{width:min(820px,100%)}
.glp-trello textarea{width:100%;min-height:220px;resize:vertical;font-family:var(--font-mono);font-size:12px;line-height:1.5;padding:8px 10px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-bg-deep);color:var(--color-text)}
.glp-trello input,.glp-trello select{height:32px;padding:0 10px;border-radius:var(--radius-control);border:1px solid var(--color-control);background:var(--color-bg-deep);color:var(--color-text);font:inherit;font-size:12.5px;min-width:0}
.glp-trello input[aria-invalid=true]{border-color:var(--status-fail)}
.glp-trello .glp-f{display:flex;flex-direction:column;gap:5px;font-size:12px;color:var(--color-text-soft)}
.glp-trello-mode{margin:0;padding:8px 12px;border-radius:var(--radius-control);border:1px solid color-mix(in srgb,var(--status-info) 50%,transparent);background:color-mix(in srgb,var(--status-info) 8%,transparent);font-size:12.5px;color:var(--color-text-soft)}
.glp-trello-ok{margin:0;color:var(--status-pass);font-size:12.5px}
.glp-trello-links{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:10px}
.glp-tabs{display:inline-flex;gap:2px;padding:3px;border-radius:10px;border:1px solid var(--color-border-strong);background:var(--color-bg-deep);align-self:flex-start}
.glp-tabs button{height:28px;padding:0 12px;border:0;border-radius:7px;background:none;color:var(--color-text-muted);font:inherit;font-size:12px;cursor:pointer}
.glp-tabs button[aria-selected=true]{background:var(--color-hover);color:var(--color-text);box-shadow:inset 0 0 0 1px var(--color-control)}
.occk:has(>.glp-trello-btn){grid-template-columns:1fr auto auto!important}
.glp-trello-btn{background:none;cursor:pointer;font:inherit;color:var(--color-text-soft);opacity:.85}
.glp-trello-btn:hover{opacity:1}
.grf-modes{margin-bottom:8px}
.grf-wrap{display:grid;grid-template-columns:minmax(0,auto) minmax(280px,360px);gap:14px;align-items:start}
.grf-canvas{max-height:78vh;touch-action:none}
.grf{display:block;user-select:none;-webkit-user-select:none}
.grf-hint{min-height:18px;margin:4px 0 6px}.grf-path{color:var(--color-text-soft);font-family:var(--font-mono);font-size:11px}
.grf-case{fill:#07090c;stroke:#2a313b;stroke-width:.05}
.grf-bay{fill:#0b0e12;stroke:#39424e;stroke-width:.05}
.grf-lane rect{fill:#0d1116;stroke:#232a33;stroke-width:.03}.grf-lane line{stroke:#2c343f;stroke-width:.09;stroke-linecap:round}
.grf-uline{stroke:#161c23;stroke-width:.02}
.grf-un{fill:var(--color-text-dim);font:.26px var(--font-mono)}
.grf-floor{stroke:#39424e;stroke-width:.05;stroke-dasharray:.2 .12}
.grf-plate{fill:#1b2028;stroke:#3a434f;stroke-width:.03}.grf-panelplate{fill:#1a2326}
.grf-unit{cursor:pointer}.grf-unit[data-sel] .grf-plate{stroke:var(--color-focus);stroke-width:.06}.grf-unit[data-back] .grf-plate{fill:#161a20}
.grf-screw{fill:#8a929d;stroke:#4a525c;stroke-width:.02}
.grf-name{fill:var(--color-text);font:600 .22px var(--font-body)}.grf-sub{fill:var(--color-text-dim);font:.18px var(--font-mono)}
.grf-jl{fill:#aab3bf;font:.15px var(--font-mono)}
.grf-q{fill:#aab3bf;font:.2px var(--font-mono)}
.grf-jack[data-dim]{opacity:.35}
.grf-jack[data-land=ok] .grf-halo{fill:rgba(63,191,127,.28);stroke:#3fbf7f;stroke-width:.05}
.grf-jack[data-land=warn] .grf-halo{fill:rgba(240,180,60,.22);stroke:#f0b43c;stroke-width:.05}
.grf-jack[data-land=bad]{opacity:.28}.grf-jack[data-land=bad] .grf-halo{display:none}
.grf-spot{fill:none;stroke:#7fd6cf;stroke-width:.07;animation:grf-pulse 1.4s ease-in-out infinite}
@keyframes grf-pulse{50%{stroke-opacity:.25;stroke-width:.16}}
.grf-jackhit{fill:transparent;cursor:crosshair}.grf-jackhit[data-busy]{cursor:grab}.grf-jackhit:focus{outline:none;stroke:var(--color-focus);stroke-width:.05}
.grf-cable{cursor:pointer}
.grf-hit{fill:none;stroke:transparent}
.grf-out{fill:none;stroke:#040507;stroke-linecap:round;stroke-linejoin:round;opacity:.9}
.grf-body{fill:none;stroke-linecap:round;stroke-linejoin:round}
.grf-sheen{fill:none;stroke:#fff;stroke-opacity:.32;stroke-linecap:round}
.grf-shortline{fill:none;stroke:#ff4d4f;stroke-dasharray:.25 .15}
.grf-cable[data-dim],.grf-plug[data-dim],.grf-flag[data-dim],.grf-exit[data-dim]{opacity:.16}
.grf-cable[data-lit] .grf-out{stroke:#fff;stroke-opacity:.55}
.grf-cable[data-kind=wrap] .grf-body{stroke-opacity:.7}
.grf-cable:focus{outline:none}.grf-cable:focus .grf-out{stroke:var(--color-focus)}
.grf-shell{fill:#252a31;stroke-width:.06}
.grf-boot{opacity:.95}
.grf-flag rect{fill:#f4f4f2;stroke:#9aa1ab;stroke-width:.015}.grf-flag text{fill:#111;font:600 .15px var(--font-mono)}.grf-flagline{stroke:#9aa1ab;stroke-width:.02}
.grf-exit{fill:var(--color-text-soft);font:.16px var(--font-mono)}
.grf-len{fill:var(--color-text);font:.17px var(--font-mono);paint-order:stroke;stroke:#07090c;stroke-width:.06px}.grf-len[data-short]{fill:#ff6b6b}
.grf-velcro{fill:#1c1f24;stroke:#5b626d;stroke-width:.02}
.grf-rope[data-far] .grf-body{stroke-dasharray:.3 .15}
.grf-legend{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:8px;font-size:12px}
.grf-tapes{display:flex;flex-wrap:wrap;gap:5px;margin-top:4px}
.grf-swatch{width:22px;height:22px;border-radius:4px;border:1px solid var(--color-control-strong);cursor:pointer;padding:0;color:var(--color-text-dim);background:var(--color-panel-raised);font-size:12px}
.grf-swatch[aria-checked=true]{outline:2px solid var(--color-focus);outline-offset:1px}
@media (prefers-reduced-motion:reduce){.grf-spot{animation:none}}
@media (width<=900px){.grf-wrap{grid-template-columns:1fr}}
`;

export function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('glp-css')) return;
  const s = document.createElement('style');
  s.id = 'glp-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
