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
`;

export function injectCss() {
  if (typeof document === 'undefined' || document.getElementById('glp-css')) return;
  const s = document.createElement('style');
  s.id = 'glp-css';
  s.textContent = CSS;
  document.head.appendChild(s);
}
