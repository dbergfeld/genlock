/* GENLOCK Crew portal · standalone build (no planning app). Shims for the few planning helpers Crew View uses. */
var O={getState:()=>({file:null,commit(){}}),subscribe:()=>()=>{},setState(){}};
function ocRelNow(){let d=new Date,p=n=>String(n).padStart(2,`0`);return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`}
function ws(){return crypto.randomUUID()}
function ocIssuedAll(){return Promise.resolve({})}
function Ku(){return`/`}

function ocDigestDiff(A,B){let grp=(k,label)=>{let a=A?.[k]??{},b=B?.[k]??{},out=[];for(let[id,x]of Object.entries(b))!a[id]?out.push({t:`added`,n:x.n}):a[id].h!==x.h&&out.push({t:`changed`,n:x.n,to:x.to,from:a[id].to});for(let[id,x]of Object.entries(a))b[id]||out.push({t:`removed`,n:x.n});return{k,label,items:out}};
  let G=[{cat:`Diagrams`,parts:[grp(`walls`,`Screen power, data and output diagrams`),grp(`racks`,`Rack elevations`)]},{cat:`Patch sheets`,parts:[grp(`cables`,`Cable schedule`),grp(`routes`,`Router and switcher crosspoints`),grp(`panels`,`Patch panels`)]},
    {cat:`Pack instructions`,parts:[grp(`cases`,`Cases and contents`),{k:`layout`,label:`Truck plan and load order`,items:A&&A.layout!==B.layout?[{t:`changed`,n:`Placements changed`}]:[]}]},{cat:`Department sections`,parts:[grp(`sections`,`Binder sections`)]}];
  return G.map(g=>({...g,n:g.parts.reduce((s,p)=>s+p.items.length,0)}))}

/* ================= Crew View (#/crew): phone-first view of the ISSUED plan + live field records =================
   Reads plans only from Binder issues (frozen copies + the crew packet frozen with them). Drafts never show.
   Live field records (tasks, blockers, case states, confirms, notices) live in f.crew of this show file.
   In this build there is no server: the crew identity picker is a simulated sign-in and every edit is saved on this device. */
var OCXV={tab:`today`,sheet:null,view:null,q:{plans:``,truck:``},truckView:`unload`,truckIx:0,scope:`mine`,task:null,kase:null,uf:`all`,refreshed:null,root:null,unsub:null,html:{},last:``,toast:null,dept:null};
var OCXV_DEPTS={led:`LED`,ppu:`Cameras`,cam:`Cameras`,cab:`Cable`,rack:`Video world`,racks:`Video world`,pwr:`Power`,power:`Power`,srv:`Video world`,servers:`Video world`};
var OCXV_DEST={LED:`Stage · LED wall`,Cameras:`Camera positions / video world`,Cable:`Cable paths · per loom`,"Video world":`Video world`,Power:`Distro · power`};
function ocxvEsc(s){return String(s??``)}
function ocxvH(tag,a,...kids){let n=document.createElement(tag);if(a)for(let[k,v]of Object.entries(a)){if(v==null||v===!1)continue;if(k===`text`)n.textContent=v;else if(k===`class`)n.className=v;else if(k===`style`)n.style.cssText=v;else if(k.startsWith(`on`))n.addEventListener(k.slice(2).toLowerCase(),v);else n.setAttribute(k,v===!0?``:v)}
  for(let c of kids.flat(9)){if(c==null||c===!1||c===``)continue;n.appendChild(typeof c===`string`||typeof c===`number`?document.createTextNode(String(c)):c)}return n}
function ocxvTbl(f,sid,page,title){let s=(f.binder?.sections??[]).find(x=>x.id===sid);if(!s)return null;let pg=(s.pages??[]).find(p=>p.name===page),b=pg?.blocks?.find(b=>b.title===title);if(!b)return null;
  return{sid,section:`${s.id} ${s.name}`,title,status:s.status,withheld:s.status!==`final`,kind:b.t,head:s.status===`final`?(b.head??[]):[],rows:s.status===`final`?(b.rows??[]).map(r=>r.map(c=>String(c??``))):[]}}
var OCXV_DOCS=[[`runOfShow`,`12`,`Run of show`,`Run of show`,`Show ops`],[`callTimes`,`11`,`Call times`,`Call times`,`Show ops`],[`schedule`,`03`,`Master schedule`,`Master schedule`,`Show ops`],[`contacts`,`02`,`Contacts master`,`Contacts master`,`Contacts`],[`radio`,`02`,`Radio channels`,`Radio channels`,`Contacts`],[`emergency`,`10`,`Emergency action plan`,`Emergency contacts`,`Safety`],[`procedures`,`10`,`Emergency action plan`,`Procedures`,`Safety`],[`crewSheet`,`T3`,`Crew sheet`,`Crew sheet`,`Contacts`],[`trucks`,`T8`,`Trucking`,`Trucks`,`Truck`]];
function ocxvPacket(f){let docs={};for(let[k,sid,page,title,grp]of OCXV_DOCS){let d=ocxvTbl(f,sid,page,title);d&&(docs[k]={...d,grp})}
  let trucks=[];try{let T=Vo(f.truck),cases=f.truck.cases;T.forEach((t,i)=>{let spec=wa[t.truck],placed=zo(t.layout,cases).slice().sort((a,b)=>a.x-b.x||a.y-b.y),rows=[],seq=0;
    for(let p of placed){let us=p.stack?.units??[];us.forEach((u,lv)=>{seq++;let c=cases.find(c=>c.id===u.id)??u,dn=OCXV_DEPTS[c.dept]??(Ta?.[c.dept]?.name)??`Other`,lb=Math.round(c.lb??u.lb??0);
      rows.push({seq,id:c.id,label:c.label||c.name,name:c.name,dept:c.dept,deptName:dn,ft:+(p.x/12).toFixed(1),side:p.y<(spec?.W??96)/2?`left`:`right`,level:lv+1,of:us.length,lb,est:!!(c.est||u.est),note:[c.note,c.handling].filter(Boolean).join(` · `)+(lb>=400?`${c.note||c.handling?` · `:``}2 people · wheels to the ramp`:``),dest:c.dest??OCXV_DEST[dn]??`Per department`,destBy:c.dest?`case`:`department`})})}
    trucks.push({ix:i,name:Go(t.name,i,T.length,spec?.name??`Truck`),cases:rows,lb:rows.reduce((s,r)=>s+r.lb,0)})})}catch(e){console.error(`crew packet truck`,e)}
  let pages=[...document.querySelectorAll(`[data-ocbook] [id^="book-h-"]`)].map(h=>({id:h.id.replace(`book-h-`,`book-`),title:(h.textContent||``).replace(/From [^→]*→.*/,``).replace(/\s+/g,` `).trim().replace(/^(\d+)\s*/,`$1 `)})).filter(p=>p.title);
  return{v:1,at:ocRelNow(),show:{name:f.show.name,venue:f.show.venueName??``,city:f.show.city??``,date:f.show.showDate??``,loadIn:f.show.loadIn??``,doors:f.show.doors??``,showTime:f.show.showTime??``,tz:f.show.tz??``},docs,trucks,pages}}
function ocxvDg(d,k){try{return(d??[]).flatMap(g=>g.parts??[]).find(p=>p.k===k)?.items??[]}catch{return[]}}
function ocxvIssues(f){return(f.binder?.issued??[]).filter(r=>r&&r.crew)}
function ocxvCur(f){let I=ocxvIssues(f);return I[I.length-1]??null}
function ocxvFile(){return OCXV.remote?OCXV.remote.file:O.getState().file}
function ocxvMe(f){if(OCXV.remote)return OCXV.remote.me;let M=f.crew?.members??[];let id=null;try{id=localStorage.getItem(`oc.crew.me.${f.show.id}`)}catch{}return M.find(m=>m.id===id)??M[0]??null}
function ocxvSetMe(f,id){try{localStorage.setItem(`oc.crew.me.${f.show.id}`,id)}catch{}OCXV.task=null;OCXV.kase=null;OCXV.dept=null;ocxvRender()}
function ocxvLead(me){return!!me&&me.role===`lead`}
function ocxvDeptOf(text){let t=String(text??``);return/LED/i.test(t)?`LED`:/director|server|engineer/i.test(t)?`Video`:/camera|EIC|shad|jib|PPU/i.test(t)?`Cameras`:/video/i.test(t)?`Video`:/rig/i.test(t)?`Rigging`:/power|electric/i.test(t)?`Power`:null}
function ocxvSees(me,depts){if(!depts||depts===`all`||ocxvLead(me))return!0;let A=[].concat(depts);return A.includes(`all`)||A.includes(me?.dept)}
function ocxvTime(t){return t&&/\d{1,2}:\d{2}/.test(t)?t:`Time TBD`}
function ocxvDay(d){if(!d)return`Date TBD`;try{let x=new Date(d+`T12:00:00`);return x.toLocaleDateString(`en-US`,{weekday:`short`,day:`numeric`,month:`short`})}catch{return d}}
function ocxvName(f,id){return(f.crew?.members??[]).find(m=>m.id===id)?.name??`Unassigned`}
/* ---- updates: issues, call-time and run-of-show diffs, truck changes, and the live log ---- */
function ocxvRowsDiff(A,B,keyCols,valCol){let key=(h,r)=>keyCols.map(k=>r[h.indexOf(k)]??``).join(` · `),out=[];if(!A||!B||A.withheld||B.withheld)return out;let a=new Map(A.rows.map(r=>[key(A.head,r),r])),vi=B.head.indexOf(valCol);
  for(let r of B.rows){let k=key(B.head,r),o=a.get(k);if(!o)out.push({t:`added`,k,to:r[vi]});else if((o[A.head.indexOf(valCol)]??``)!==(r[vi]??``))out.push({t:`changed`,k,from:o[A.head.indexOf(valCol)],to:r[vi]})}
  for(let[k]of a)B.rows.some(r=>key(B.head,r)===k)||out.push({t:`removed`,k});return out}
function ocxvUpdates(f){let I=ocxvIssues(f),U=[];
  I.forEach((r,i)=>{let p=I[i-1],d=p?ocDigestDiff(p.digest,r.digest):null,bits=[];
    d&&[`walls`,`racks`,`cables`].forEach(k=>{for(let it of ocxvDg(d,k))bits.push(it.t===`changed`&&it.from&&it.to?`${it.n}: ${it.from.split(` · `).pop()} → ${it.to.split(` · `).pop()}`:`${it.n} ${it.t}`)});
    U.push({id:`iss:${r.n}`,kind:`plan`,at:r.at,title:`Binder issue ${r.n} · ${r.rev}${p?` replaces issue ${p.n}`:``}`,text:p?(bits.length?bits.slice(0,4).join(` · `)+(bits.length>4?` · +${bits.length-4} more`:``):`No drawing or cable changes; see call times and run of show.`):`First plan issued to crew.`,affects:`all`,ref:{tab:`plans`}});
    if(!p)return;let pc=p.crew.docs,cc=r.crew.docs;
    for(let x of ocxvRowsDiff(pc.callTimes,cc.callTimes,[`Department`,`Name / role`],`Call time`)){let dep=ocxvDeptOf(x.k)??`all`;x.t===`changed`&&U.push({id:`call:${r.n}:${x.k}`,kind:`call`,at:r.at,title:`${x.k.split(` · `).pop()} call ${x.from||`Time TBD`} → ${x.to||`Time TBD`}`,text:`From Binder issue ${r.n}`,affects:dep,ack:!0,ref:{tab:`plans`,doc:`callTimes`}})}
    for(let x of ocxvRowsDiff(pc.runOfShow,cc.runOfShow,[`Segment`],`Time`))U.push({id:`ros:${r.n}:${x.k}`,kind:`plan`,at:r.at,title:x.t===`changed`?`Run of show: ${x.k} ${x.from} → ${x.to}`:`Run of show: ${x.k} ${x.t}`,text:`From Binder issue ${r.n}`,affects:`all`,ref:{tab:`plans`,doc:`runOfShow`}});
    let tr=(c,ix)=>new Map((c.trucks?.[ix]?.cases??[]).map(k=>[k.id,k]));(r.crew.trucks??[]).forEach((t,ix)=>{let a=tr(p.crew,ix),b=tr(r.crew,ix);for(let[id,k]of b){let o=a.get(id);!o?U.push({id:`tk:${r.n}:${id}`,kind:`truck`,at:r.at,title:`${k.label} added to ${t.name}`,text:`Position ${k.ft} ft from nose`,affects:k.deptName,ref:{tab:`truck`,kase:id}}):o.seq!==k.seq&&U.push({id:`tk:${r.n}:${id}`,kind:`truck`,at:r.at,title:`${k.label} moved: #${o.seq} → #${k.seq}`,text:t.name,affects:k.deptName,ref:{tab:`truck`,kase:id}})}})});
  if(f.crew?.serverKeys){U=U.filter(u=>!f.crew.serverKeys.has(u.id));U.forEach(u=>{u.ack=!1})}
  for(let e of f.crew?.log??[])U.push(e);
  return U.map((u,i)=>({...u,_i:i})).sort((a,b)=>String(b.at).localeCompare(String(a.at))||b._i-a._i)}
function ocxvSeen(f,me){try{return localStorage.getItem(`oc.crew.read.${f.show.id}.${me?.id}`)??``}catch{return``}}
function ocxvVisibleUpdates(f,me){return ocxvUpdates(f).filter(u=>ocxvSees(me,u.affects))}
function ocxvUnread(f,me){let s=ocxvSeen(f,me);return ocxvVisibleUpdates(f,me).filter(u=>String(u.at)>s&&u.by!==me?.id)}
function ocxvAcked(f,u,me){return!!f.crew?.acks?.[u.id]?.[me?.id]}
/* ---- writes: one commit per action, logged as an update ---- */
function ocxvCommit(label,fn){O.getState().commit(`Crew: ${label}`,[`crew`],t=>{t.crew??={v:1,members:[],tasks:[],log:[],cases:{},acks:{},info:{}};fn(t.crew,t)});OCXV.toast=`Saved on this device · ${ocRelNow().slice(11)}`;ocxvRender()}
function ocxvLog(C,e){(C.log??=[]).push({id:ws(),at:ocRelNow(),...e});C.log.length>400&&C.log.splice(0,C.log.length-400)}
function ocxvTaskState(f,t){let need=(t.needs??[]).map(id=>(f.crew.tasks??[]).find(x=>x.id===id)).filter(Boolean),open=need.filter(x=>x.status!==`done`);return{need,open,ready:open.length===0}}
function ocxvAct(f,me,t,act,note){if(OCXV.remote)return OCXV.remote.act(f,me,t,act,note);let who=me?.name??`Someone`;
  if(act===`start`)ocxvCommit(`start ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.status=`doing`;x.at=ocRelNow();x.by=me?.id;ocxvLog(C,{kind:`task`,title:`${t.title} started`,text:`By ${who}`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})});
  if(act===`block`)ocxvCommit(`block ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.status=`blocked`;x.note=note;x.at=ocRelNow();x.by=me?.id;x.next??=(C.members.find(m=>m.role===`lead`&&(m.dept===t.dept||m.crewLead))??C.members.find(m=>m.role===`lead`))?.id??null;ocxvLog(C,{kind:`blocked`,title:`${t.title} is blocked`,text:`“${note}” · by ${who} · next to act: ${(C.members.find(m=>m.id===x.next)?.name)??`lead`}`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})});
  if(act===`resume`)ocxvCommit(`resume ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.status=`doing`;x.at=ocRelNow();x.by=me?.id;x.resolved=x.note;x.note=``;x.next=null;ocxvLog(C,{kind:`task`,title:`${t.title} unblocked`,text:`By ${who}`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})});
  if(act===`done`)ocxvCommit(`complete ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.status=`done`;x.at=ocRelNow();x.by=me?.id;ocxvLog(C,{kind:`task`,title:`${t.title} done`,text:`By ${who} · crew task only, not an engineering sign-off`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})});
  if(act===`next`)ocxvCommit(`next to act on ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.next=note||null;x.at=ocRelNow();x.by=me?.id;ocxvLog(C,{kind:`blocked`,title:`${t.title}: ${ocxvName(f,note)} acts next`,text:`Set by ${who}`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})});
  if(act===`assign`)ocxvCommit(`assign ${t.title}`,C=>{let x=C.tasks.find(x=>x.id===t.id);x.owner=note;x.at=ocRelNow();x.by=me?.id;ocxvLog(C,{kind:`task`,title:`${t.title} assigned to ${ocxvName(f,note)}`,text:`By ${who}`,affects:t.dept,by:me?.id,ref:{tab:`tasks`,task:t.id}})})}
function ocxvAck(f,u,me){if(OCXV.remote)return OCXV.remote.ack(f,u,me);ocxvCommit(`confirm ${u.title}`,C=>{((C.acks??={})[u.id]??={})[me.id]=ocRelNow()})}
function ocxvNotice(f,me,n){if(OCXV.remote)return OCXV.remote.notice(f,me,n);ocxvCommit(`notice`,C=>ocxvLog(C,{kind:n.ack?`call`:`notice`,title:n.title,text:`From ${me.name}`,affects:n.dept,by:me.id,ack:n.ack||void 0,ref:{tab:`today`}}))}
function ocxvSendReport(f,me,r){if(OCXV.remote)return OCXV.remote.report(f,me,r);ocxvCommit(`report ${r.kind} ${r.target}`,C=>{(C.reports??=[]).push(r);ocxvLog(C,{kind:`report`,title:`${r.kind[0].toUpperCase()+r.kind.slice(1)}: ${r.target}`,text:`“${r.text}” · by ${me.name}`,affects:me.dept,by:me.id,ref:{tab:`more`}})})}
function ocxvNewTask(f,me,t){if(OCXV.remote)return OCXV.remote.newTask(f,me,t);ocxvCommit(`new task ${t.title}`,C=>{(C.tasks??=[]).push({id:ws(),...t,status:`todo`,note:``,next:null,at:ocRelNow(),by:me.id});ocxvLog(C,{kind:`task`,title:`${t.title} assigned to ${ocxvName(f,t.owner)}`,text:`By ${me.name}`,affects:t.dept,by:me.id})})}
async function ocxvHtml(issue){if(OCXV.remote)return OCXV.remote.html(issue);try{return(await ocIssuedAll())[issue?.key]?.html??null}catch{return null}}
function ocxvNewTaskForm(f,me,cur){let M=f.crew.members??[],pages=cur?.crew?.pages??[],ti=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Task, e.g. Fly Wall B`,"aria-label":`Task title`}),dp=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Department`},[...new Set([...M.map(x=>x.dept),`LED`,`Cameras`,`Video`])].map(d=>ocxvH(`option`,{value:d,text:d}))),ow=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Owner`},ocxvH(`option`,{value:``,text:`Unassigned`}),M.map(x=>ocxvH(`option`,{value:x.id,text:`${x.name} · ${x.dept}`}))),
  st=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Stage`},[`unload`,`stage`,`build`,`patch`,`test`,`ready`].map(x=>ocxvH(`option`,{value:x,text:x}))),lo=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Where`,"aria-label":`Location`}),du=ocxvH(`input`,{class:`ocxv-in`,type:`time`,"aria-label":`Due (venue time)`}),
  pr=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Needs first`},ocxvH(`option`,{value:``,text:`Needs first: nothing`}),(f.crew.tasks??[]).filter(t=>t.status!==`done`).map(t=>ocxvH(`option`,{value:t.id,text:`Needs first: ${t.title}`}))),
  pl=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Plan page`},ocxvH(`option`,{value:``,text:`No drawing linked`}),pages.map(p=>ocxvH(`option`,{value:p.title.replace(/^\d+\s*/,``),text:`Plan: ${p.title}`})));
  return ocxvH(`details`,{class:`ocxv-card`},ocxvH(`summary`,{style:`min-height:40px;cursor:pointer;font-weight:600`,text:`New task (lead)`}),ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px;margin-top:6px`},ti,dp,ow,st,lo,du,pr,pl,
    ocxvH(`button`,{type:`button`,class:`ocxv-b p`,onclick:()=>{if(!ti.value.trim()){ti.focus();return}ocxvNewTask(f,me,{title:ti.value.trim(),dept:dp.value,owner:ow.value||null,stage:st.value,loc:lo.value.trim(),due:du.value||``,needs:pr.value?[pr.value]:[],plan:pl.value?{re:pl.value}:null})}},`Add task`)))}
var OCXV_CASE=[[`staged`,`Staged`],[`loaded`,`Loaded`],[`unloaded`,`Unloaded`],[`delivered`,`Delivered`]];
function ocxvCaseSet(f,me,k,st){if(OCXV.remote)return OCXV.remote.caseSet(f,me,k,st);ocxvCommit(`${k.label} ${st}`,C=>{(C.cases??={})[k.id]={state:st,at:ocRelNow(),by:me?.id};ocxvLog(C,{kind:`truck`,title:`${k.label} recorded ${st}`,text:`${st===`delivered`?`To ${k.dest} · `:``}by ${me?.name??`crew`}`,affects:k.deptName,by:me?.id,ref:{tab:`truck`,kase:k.id}})})}
/* ---- disposable demo show ---- */
async function ocxvDemoOpen(){let note=t=>{OCXV.toast=t;ocxvRender()};
  location.hash=`#/crew`;OCXV.tab=`today`;ocxvMount();note(`Building the Crew View demo (simulated)…`);
  try{await jS()}catch{}
  let f=ocQaFile(),stamp=new Date().toISOString().slice(0,16).replace(`T`,` `);f.show.name=`Crew View demo (simulated)`;f.show.tz=`America/New_York`;f.show.crewDemo={simulated:!0,created:stamp};delete f.show.qa;
  let S=id=>f.binder.sections.find(s=>s.id===id),T=(sid,page,title)=>S(sid)?.pages?.find(p=>p.name===page)?.blocks?.find(b=>b.title===title);
  for(let id of[`02`,`03`,`10`,`11`,`12`,`T3`,`T8`])S(id)&&(S(id).status=`final`);
  let day=ocxvDay(f.show.showDate),ct=T(`11`,`Call times`,`Call times`);ct&&(ct.rows=[[day,`Video`,`Video Director / EIC`,`06:00`,`02:30`,`Lead on duty`],[day,`LED`,`LED crew (R. Chen, K. Diaz)`,`08:00`,`01:30`,`Dock B`],[day,`Cameras`,`Camera ops (A. Novak)`,`12:00`,`23:00`,`Fax at 13:00`],[day,`Local`,`Video hands ×6`,`06:00`,`10:00`,`Back 22:30 for out`],[day,`Video`,`Load-out call`,``,``,`Set by PM after show`]]);
  let ros=T(`12`,`Run of show`,`Run of show`);ros&&(ros.rows=[[`18:30`,`Doors · walk-in loop`,`PB 1`,`Playback`,`—`],[`19:25`,`House to half · lockout`,`—`,`Director`,`—`],[`19:30`,`Show open · IMAG up`,`CUE 1`,`Director`,`—`],[`20:45`,`Encore`,`CUE 22`,`Director`,`—`],[`21:00`,`Walk-out loop`,`PB 9`,`Playback`,`—`],[``,`Load-out`,`—`,`Crew chief`,`Time TBD`]]);
  let tk=T(`T8`,`Trucking`,`Trucks`);tk&&(tk.rows=[[`Truck 1 · 53′`,`Driver A · 555-0130`,`07:00`,`LED, racks, distro, cable, camera kits`,`Record at seal`,`Unload first`]]);
  let lead=f.people[0]?.id??ws(),M=[{id:lead,name:f.people[0]?.name??`Video Director`,role:`lead`,dept:`Video`,phone:`555-0110`},{id:ws(),name:`R. Chen`,role:`lead`,crewLead:!0,dept:`LED`,phone:`555-0111`},{id:ws(),name:`K. Diaz`,role:`crew`,dept:`LED`,phone:`555-0112`},{id:ws(),name:`A. Novak`,role:`crew`,dept:`Cameras`,phone:`555-0114`}];
  let pageOf=re=>null,mk=(title,dept,owner,stage,loc,due,needs,plan,status)=>({id:ws(),title,dept,owner,stage,loc,due,needs,plan,status,note:``,next:null,at:ocRelNow(),by:lead});
  let t1=mk(`Unload LED carts from truck 1`,`LED`,M[2].id,`unload`,`Dock B`,`08:00`,[],{key:`truck`},`done`),t2=mk(`Stage LED carts upstage left`,`LED`,M[2].id,`stage`,`Upstage left`,`08:30`,[t1.id],{key:`truck`},`done`),
    t3=mk(`Build Wall A`,`LED`,M[2].id,`build`,`Upstage`,`10:30`,[t2.id],{re:`Screens · surfaces`},`doing`),t4=mk(`Patch LED Proc A → XD 1 (F-304)`,`LED`,M[2].id,`patch`,`Video world · LED Proc A`,`11:30`,[t3.id],{re:`Screens · data`},`todo`),
    t5=mk(`Test Wall A data path`,`LED`,M[1].id,`test`,`Video world`,``,[t4.id],{re:`Screens · data`},`todo`),t6=mk(`Wall A ready`,`LED`,M[1].id,`ready`,`Upstage`,`14:00`,[t5.id],{re:`Screens · surfaces`},`todo`),
    t7=mk(`Run SMPTE V-001 CAM 1 → CCU 1`,`Cameras`,M[3].id,`patch`,`FOH riser → video world`,`12:30`,[],{re:`Cable schedule`},`todo`),t8=mk(`Fax CAM 1`,`Cameras`,M[3].id,`test`,`FOH riser`,`13:00`,[t7.id],{re:`Cables · audio and cameras`},`todo`);
  f.crew={v:1,simulated:!0,members:M,tasks:[t1,t2,t3,t4,t5,t6,t7,t8],log:[],cases:{},acks:{},info:{dock:`Dock B · east ramp`,checkin:`Dock B security desk · laminates`,parking:`Crew lot C · enter from 5th St`,access:`AA laminate for stage and video world`,leadOnDuty:lead,tz:`America/New_York`},reports:[]};
  O.getState().openShow(f,`Open the Crew View demo`);O.setState({past:[],future:[]});
  try{let o=await g_();o.shows[f.show.id]={file:O.getState().file,updatedAt:new Date().toISOString()};await __(o)}catch{}
  let pub=v=>O.getState().publishBinder(v),wait=async(n)=>{for(let i=0;i<80&&(O.getState().file.binder.issued??[]).length<n;i++)await new Promise(r=>setTimeout(r,150));return(O.getState().file.binder.issued??[]).length>=n};
  note(`Issuing Binder revision 1 (simulated)…`);location.hash=`#${Ku(`binder`)}`;await new Promise(r=>setTimeout(r,900));ocIssue(pub,!0);if(!await wait(1)){location.hash=`#/crew`;note(`Could not issue revision 1. Open the Binder to see what blocks it.`);return}
  await new Promise(r=>setTimeout(r,500));ocIssue(pub,!1);
  O.getState().commit(`Demo: LED call moves to 07:30 and V-001 re-measured (simulated)`,[`binder`,`cables`],F=>{let row=F.binder.sections.find(s=>s.id===`11`).pages[0].blocks[0].rows.find(r=>r[1]===`LED`);row&&(row[3]=`07:30`);let c=Object.values(F.cables).find(c=>c.cable_tag===`V-001`);if(c){let ft=c.length_feet+50;c.length_feet=ft;c.length_measured_ft=ft;c.length_evidence={...c.length_evidence,ft,note:`Crew demo · simulated re-measure`};let L=Object.values(F.looms??{}).find(L=>Object.values(L.members).some(m=>m.ref.id===c.id));if(L){let m=Object.values(L.members).find(m=>m.ref.id===c.id);L.stock[m.id]={ft,simulated:!0}}}});
  try{let F=O.getState().file,c=Object.values(F.cables).find(c=>c.cable_tag===`V-001`),L=c&&Object.values(F.looms??{}).find(L=>Object.values(L.members).some(m=>m.ref.id===c.id));L&&oclIssue(L.id)}catch(e){console.error(e)}
  note(`Issuing Binder revision 2 (simulated)…`);location.hash=`#${Ku(`binder`)}`;await new Promise(r=>setTimeout(r,900));ocIssue(pub,!0);await wait(2);
  O.getState().commit(`Demo: field records (simulated)`,[`crew`],F=>{let C=F.crew,cur=F.binder.issued[F.binder.issued.length-1],tr=cur?.crew?.trucks?.[0]?.cases??[];tr.forEach((k,i)=>{C.cases[k.id]={state:i>=tr.length-2?`unloaded`:`loaded`,at:ocRelNow(),by:M[2].id}});tr.length>1&&ocxvLog(C,{kind:`truck`,title:`${tr[tr.length-1].label} recorded unloaded`,text:`By K. Diaz`,affects:tr[tr.length-1].deptName,by:M[2].id,ref:{tab:`truck`,kase:tr[tr.length-1].id}})});
  O.setState({past:[],future:[]});try{let o=await g_();o.shows[f.show.id]={file:O.getState().file,updatedAt:new Date().toISOString()};await __(o)}catch{}
  try{localStorage.setItem(`oc.crew.me.${f.show.id}`,M[2].id)}catch{}
  OCXV.tab=`today`;OCXV.task=null;OCXV.view=null;OCXV.sheet=null;location.hash=`#/crew`;note(`Demo ready · simulated show, people and field records`)}
/* ---- styles ---- */
var OCXV_CSS=`
.ocxv{position:fixed;inset:0;z-index:2147480000;background:#0b0e13;color:#e7ecf2;font:15px/1.45 Inter,system-ui,sans-serif;display:flex;justify-content:center}
.ocxv *{box-sizing:border-box}
.ocxv-app{width:100%;max-width:760px;height:100%;display:flex;flex-direction:column;background:#0d1117;position:relative}
.ocxv-hd{display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 14px 10px;border-bottom:1px solid #1c232c}
.ocxv-hd .t{flex:1;min-width:0}.ocxv-hd .t b{display:block;font:600 17px/1.25 'Space Grotesk',Inter,sans-serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ocxv-cap{font:500 11px/1.4 'JetBrains Mono',monospace;letter-spacing:.1em;text-transform:uppercase;color:#7e8896;margin:0}
.ocxv-b{min-height:48px;min-width:48px;border-radius:12px;border:1px solid #2e3744;background:#141a21;color:#e7ecf2;font:600 15px/1.1 Inter,sans-serif;padding:0 14px;display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;text-decoration:none;position:relative}
.ocxv-b:disabled{opacity:.55;cursor:not-allowed}.ocxv-b.p{background:#7fd6cf;border-color:#7fd6cf;color:#0d1117}.ocxv-b.bad{border-color:#ff6b5a;color:#ff6b5a}.ocxv-b.ok{background:#3fbf7f;border-color:#3fbf7f;color:#0d1117}.ocxv-b.sel{background:#e7ecf2;color:#0d1117;border-color:#e7ecf2}
.ocxv-b:focus-visible,.ocxv a:focus-visible,.ocxv input:focus-visible,.ocxv select:focus-visible,.ocxv textarea:focus-visible{outline:2px solid #8fb6ff;outline-offset:2px}
.ocxv-cnt{position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#ff6b5a;color:#0d1117;font:700 12px/22px Inter,sans-serif;text-align:center;padding:0 5px}
.ocxv-strip{display:flex;align-items:center;gap:8px;padding:6px 14px;background:#10151b;border-bottom:1px solid #1c232c;font-size:12.5px;color:#95a0ae;flex-wrap:wrap}
.ocxv-strip{flex-wrap:nowrap}.ocxv-strip .sp{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ocxv-st{display:inline-block;font:600 11px/1 'JetBrains Mono',monospace;letter-spacing:.06em;padding:5px 8px;border-radius:999px;white-space:nowrap;background:#18202a;color:#c9d1da}
.ocxv-st.ok{background:rgba(63,191,127,.15);color:#3fbf7f}.ocxv-st.bad{background:#ff6b5a;color:#0d1117}.ocxv-st.warn{background:rgba(255,197,61,.16);color:#ffc53d}.ocxv-st.info{background:rgba(143,182,255,.15);color:#8fb6ff}.ocxv-st.tk{background:rgba(245,213,71,.15);color:#f5d547}.ocxv-st.sim{background:rgba(242,163,58,.16);color:#f2a33a}
.ocxv-main{flex:1;overflow:auto;padding:14px 14px 24px;display:flex;flex-direction:column;gap:12px;-webkit-overflow-scrolling:touch}
.ocxv-card{background:#10151b;border:1px solid #1c232c;border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:6px;color:inherit;text-decoration:none;text-align:left;font:inherit;width:100%}
button.ocxv-card{cursor:pointer}.ocxv-card.warn{border-color:#ffc53d;background:rgba(255,197,61,.06)}.ocxv-card.bad{border-color:#ff6b5a;background:rgba(255,107,90,.06)}.ocxv-card.on{border-color:#7fd6cf}
.ocxv-row{display:flex;align-items:center;gap:8px}.ocxv-row .g{flex:1;min-width:0}
.ocxv-dim{color:#95a0ae;font-size:13px}.ocxv-mono{font-family:'JetBrains Mono',monospace}
.ocxv-grid2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.ocxv-nav{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));border-top:1px solid #1c232c;background:#10151b;padding-bottom:env(safe-area-inset-bottom,0px)}
.ocxv-nav button{min-height:64px;background:none;border:0;color:#95a0ae;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font:500 12px/1 Inter,sans-serif;cursor:pointer}
.ocxv-nav button[aria-current=page]{color:#7fd6cf}
.ocxv-in{width:100%;min-height:48px;background:#0b0e13;border:1px solid #2e3744;border-radius:12px;color:#e7ecf2;font:16px Inter,sans-serif;padding:10px 12px}
.ocxv-seg{display:flex;gap:6px}.ocxv-seg .ocxv-b{flex:1;padding:0 8px;font-size:14px}
.ocxv-sheet{position:absolute;inset:0;background:#0d1117;display:flex;flex-direction:column;z-index:5}
.ocxv-foot{display:flex;gap:8px;padding:10px 14px calc(14px + env(safe-area-inset-bottom,0px));background:#10151b;border-top:1px solid #1c232c}.ocxv-foot .ocxv-b{flex:1}
.ocxv-tbl{border-collapse:collapse;width:100%;font-size:14px}.ocxv-tbl th,.ocxv-tbl td{padding:9px 8px;border-bottom:1px solid #222a34;text-align:left;vertical-align:top}.ocxv-tbl th{font:500 11px 'JetBrains Mono',monospace;letter-spacing:.06em;color:#7e8896;text-transform:uppercase}
.ocxv-kv{display:grid;grid-template-columns:110px 1fr;gap:8px 10px;margin:0}.ocxv-kv dt{font:500 11px/1.9 'JetBrains Mono',monospace;letter-spacing:.06em;text-transform:uppercase;color:#7e8896}.ocxv-kv dd{margin:0}
.ocxv-flow{display:flex;gap:4px;align-items:center;flex-wrap:wrap;font:500 11px 'JetBrains Mono',monospace;color:#7e8896}.ocxv-flow span{padding:4px 6px;border-radius:6px;background:#18202a;color:#c9d1da}.ocxv-flow span.on{background:rgba(143,182,255,.18);color:#8fb6ff}
.ocxv-toast{pointer-events:none;position:absolute;left:14px;right:14px;bottom:84px;background:#1c2633;border:1px solid #2e3744;border-radius:12px;padding:10px 12px;font-size:13px;z-index:9}
.ocxv-frame{flex:1;border:0;width:100%;background:#0d1117}
.ocxv-banner{padding:8px 14px;font-size:13px;border-bottom:1px solid #1c232c}.ocxv-banner.off{background:rgba(255,107,90,.12);color:#ffb3a9}.ocxv-banner.stale{background:rgba(255,197,61,.1);color:#ffd77a}.ocxv-banner.sim{background:rgba(242,163,58,.08);color:#f2c27a}
@media (min-width:700px){.ocxv-list2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}}
`;
var OCXV_IC={today:`<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>`,plans:`<path d="M6 3h9l4 4v14H6z"/><path d="M9 12h7M9 16h7"/>`,truck:`<path d="M2 6h12v10H2zM14 10h4l3 3v3h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>`,tasks:`<path d="M9 6h11M9 12h11M9 18h11"/><path d="M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11"/>`,more:`<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>`,bell:`<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>`,back:`<path d="M15 6l-6 6 6 6"/>`,close:`<path d="M6 6l12 12M18 6L6 18"/>`};
function ocxvIcon(k,sz=24){let s=document.createElementNS(`http://www.w3.org/2000/svg`,`svg`);s.setAttribute(`width`,sz);s.setAttribute(`height`,sz);s.setAttribute(`viewBox`,`0 0 24 24`);s.setAttribute(`fill`,`none`);s.setAttribute(`stroke`,`currentColor`);s.setAttribute(`stroke-width`,`1.8`);s.setAttribute(`stroke-linecap`,`round`);s.setAttribute(`stroke-linejoin`,`round`);s.setAttribute(`aria-hidden`,`true`);s.innerHTML=OCXV_IC[k];return s}
/* ---- mount / route ---- */
function ocxvMount(){if(!/^#\/crew/.test(location.hash)){ocxvUnmount();return}
  if(!document.getElementById(`ocxv-css`)){let st=document.createElement(`style`);st.id=`ocxv-css`;st.textContent=OCXV_CSS;document.head.appendChild(st)}
  if(!OCXV.root){OCXV.root=ocxvH(`div`,{class:`ocxv`,role:`application`,"aria-label":`GENLOCK Crew View`});document.body.appendChild(OCXV.root);OCXV.refreshed=new Date();OCXV.unsub=OCXV.remote?null:O.subscribe((s,p)=>{s.file!==p.file&&ocxvRender()})}
  ocxvRender()}
function ocxvUnmount(){if(OCXV.root){OCXV.root.remove();OCXV.root=null;OCXV.unsub&&OCXV.unsub();OCXV.unsub=null}}
window.addEventListener(`hashchange`,ocxvMount);window.addEventListener(`online`,()=>ocxvRender());window.addEventListener(`offline`,()=>ocxvRender());
setTimeout(ocxvMount,0);setInterval(()=>OCXV.root&&!OCXV.sheet&&!OCXV.view&&document.activeElement?.tagName!==`INPUT`&&document.activeElement?.tagName!==`TEXTAREA`&&document.activeElement?.tagName!==`SELECT`&&ocxvRender(),60000);
function ocxvGo(tab,extra){OCXV.tab=tab;OCXV.sheet=null;OCXV.view=null;Object.assign(OCXV,extra??{});ocxvRender();let m=OCXV.root?.querySelector(`.ocxv-main`);m&&(m.scrollTop=0)}
function ocxvOpenRef(f,ref,from){if(!ref)return;if(ref.doc){ocxvView({doc:ref.doc,from});return}if(ref.page){ocxvView({page:ref.page,from});return}ocxvGo(ref.tab??`today`,{task:ref.task??null,kase:ref.kase??null})}
function ocxvView(v){OCXV.view=v;ocxvRender()}
/* ---- render ---- */
function ocxvRender(){let R=OCXV.root;if(!R)return;let f=ocxvFile();if(!f){R.textContent=``;return}let me=ocxvMe(f),cur=ocxvCur(f),pk=cur?.crew,keep=R.querySelector(`.ocxv-main`)?.scrollTop??0,sameTab=OCXV.last===OCXV.tab+`|`+(OCXV.task??``)+`|`+(OCXV.kase??``);
  R.textContent=``;let app=ocxvH(`div`,{class:`ocxv-app`});R.appendChild(app);
  let unread=me?ocxvUnread(f,me):[];
  app.appendChild(ocxvH(`header`,{class:`ocxv-hd`},ocxvH(`div`,{class:`t`},ocxvH(`p`,{class:`ocxv-cap`,style:`color:#7fd6cf`,text:`Crew View${me?` · ${me.dept}${ocxvLead(me)?` · lead`:``}`:``}`}),ocxvH(`b`,{text:f.show.name})),
    ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Updates, ${unread.length} unread`,onclick:()=>{OCXV.sheet=`updates`;ocxvRender()}},ocxvIcon(`bell`,22),unread.length?ocxvH(`span`,{class:`ocxv-cnt`,text:String(unread.length)}):null)));
  let mins=Math.round((Date.now()-(OCXV.refreshed?.getTime()??Date.now()))/60000),stale=mins>=15,hh=d=>String(d.getHours()).padStart(2,`0`)+`:`+String(d.getMinutes()).padStart(2,`0`);
  !navigator.onLine&&app.appendChild(ocxvH(`div`,{class:`ocxv-banner off`,role:`status`},OCXV.remote?OCXV.remote.offlineText():`Offline. Read from this device: ${cur?.stored?`issue ${cur.n} plans (cached), `:``}tasks and truck. Edits still save on this device; nothing waits for a server in this build.`));
  !OCXV.remote&&stale&&navigator.onLine&&app.appendChild(ocxvH(`div`,{class:`ocxv-banner stale`,role:`status`},`Last refreshed ${mins} min ago. Refresh to re-read the show file.`));
  (f.crew?.simulated||f.show.crewDemo)&&app.appendChild(ocxvH(`div`,{class:`ocxv-banner sim`},`SIMULATED demo show · people, times and field records`));
  app.appendChild(ocxvH(`div`,{class:`ocxv-strip`},cur?ocxvH(`span`,{class:`ocxv-st ok`,text:`ISSUE ${cur.n} · ${cur.rev}`}):ocxvH(`span`,{class:`ocxv-st warn`,text:`NO ISSUE YET`}),ocxvH(`span`,{class:`sp`,text:OCXV.remote?OCXV.remote.statusText():`Refreshed ${hh(OCXV.refreshed??new Date())} · on this device`}),OCXV.remote?.pending?.().length?ocxvH(`span`,{class:`ocxv-st warn`,title:OCXV.remote.pending().map(x=>x.label).join(`\n`),text:`${OCXV.remote.pending().length} PENDING`}):null,
    ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`min-height:44px;padding:0 12px`,onclick:()=>{if(OCXV.remote){OCXV.remote.refresh(!0);return}OCXV.refreshed=new Date();OCXV.html={};OCXV.toast=`Refreshed from the show file at ${hh(OCXV.refreshed)}`;ocxvRender()}},`Refresh`)));
  let main=ocxvH(`main`,{class:`ocxv-main`});app.appendChild(main);
  if(!f.crew||!me){main.appendChild(ocxvNoCrew(f));}
  else({today:ocxvToday,plans:ocxvPlans,truck:ocxvTruck,tasks:ocxvTasks,more:ocxvMore}[OCXV.tab]??ocxvToday)(main,f,me,cur,pk);
  let nav=ocxvH(`nav`,{class:`ocxv-nav`,"aria-label":`Crew View`});[[`today`,`Today`],[`plans`,`Plans`],[`truck`,`Truck`],[`tasks`,`Tasks`],[`more`,`More`]].forEach(([k,l])=>nav.appendChild(ocxvH(`button`,{type:`button`,"aria-current":OCXV.tab===k?`page`:null,onclick:()=>ocxvGo(k,{task:null,kase:null})},ocxvIcon(k),l)));app.appendChild(nav);
  if(OCXV.sheet===`updates`)app.appendChild(ocxvUpdatesSheet(f,me));
  if(OCXV.view)app.appendChild(ocxvViewer(f,me,cur,OCXV.view));
  if(OCXV.toast){let t=ocxvH(`div`,{class:`ocxv-toast`,role:`status`,text:OCXV.toast});app.appendChild(t);let msg=OCXV.toast;clearTimeout(OCXV.tt);OCXV.tt=setTimeout(()=>{if(OCXV.toast===msg){OCXV.toast=null;OCXV.root?.querySelectorAll(`.ocxv-toast`).forEach(x=>x.remove())}},2500)}
  if(sameTab)main.scrollTop=keep;OCXV.last=OCXV.tab+`|`+(OCXV.task??``)+`|`+(OCXV.kase??``)}
function ocxvNoCrew(f){let w=ocxvH(`div`,{class:`ocxv-card`},ocxvH(`p`,{class:`ocxv-cap`,text:`No crew list on this show`}),ocxvH(`b`,{text:`Crew View needs a crew list before anyone can use it.`}),
  ocxvH(`span`,{class:`ocxv-dim`,text:`A lead adds people and departments. Crew then see only issued plans, their department’s tasks and the contacts shared with them.`}),
  ocxvH(`button`,{type:`button`,class:`ocxv-b p`,onclick:()=>ocxvCommit(`start crew list`,C=>{C.members=(f.people??[]).map(p=>({id:p.id,name:p.name,role:`lead`,dept:`Video`}));C.info={}})},`Start crew list (you as lead)`),
  ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>void ocxvDemoOpen()},`Open the disposable demo show`),
  ocxvH(`a`,{class:`ocxv-b`,href:`#/`},`Back to GENLOCK planning`));return w}
function ocxvStatus(t){return t.status===`done`?[`DONE`,`ok`]:t.status===`blocked`?[`BLOCKED`,`bad`]:t.status===`doing`?[`IN PROGRESS`,`info`]:[`NOT STARTED`,``]}
function ocxvTaskCard(f,t,me){let[s,c]=ocxvStatus(t),st=ocxvTaskState(f,t),wait=t.status===`todo`&&!st.ready;
  return ocxvH(`button`,{type:`button`,class:`ocxv-card${t.status===`blocked`?` bad`:``}`,onclick:()=>ocxvGo(`tasks`,{task:t.id})},ocxvH(`div`,{class:`ocxv-row`},ocxvH(`span`,{class:`ocxv-st ${wait?``:c}`,text:wait?`WAITING`:s}),ocxvH(`span`,{class:`g`}),ocxvH(`span`,{class:`ocxv-mono ocxv-dim`,text:ocxvTime(t.due)})),
    ocxvH(`b`,{style:`font-size:16px`,text:t.title}),ocxvH(`span`,{class:`ocxv-dim`,text:t.status===`blocked`?`Next to act: ${ocxvName(f,t.next)}`:wait?`Needs first: ${st.open.map(x=>x.title).join(`, `)}`:`${t.loc||`Location TBD`} · ${t.stage} · ${ocxvName(f,t.owner)}`}))}
function ocxvToday(m,f,me,cur,pk){let S=pk?.show??{name:f.show.name,venue:f.show.venueName,city:f.show.city,date:f.show.showDate,loadIn:f.show.loadIn,doors:f.show.doors,showTime:f.show.showTime,tz:f.show.tz},tz=S.tz||f.crew.info?.tz;
  m.appendChild(ocxvH(`div`,null,ocxvH(`p`,{class:`ocxv-cap`,text:[S.venue,S.city].filter(Boolean).join(` · `)||`Venue TBD`}),ocxvH(`div`,{class:`ocxv-row`,style:`align-items:baseline`},ocxvH(`b`,{style:`font:600 28px/1.1 'Space Grotesk',Inter,sans-serif`,text:ocxvDay(S.date)}),ocxvH(`span`,{class:`ocxv-mono ocxv-dim`,text:tz?`Times: ${tz}`:`Time zone not set · times as written in the plan`}))));
  let U=ocxvVisibleUpdates(f,me),need=ocxvLead(me)?[]:U.filter(u=>u.ack&&!ocxvAcked(f,u,me)).slice(0,3);
  for(let u of need)m.appendChild(ocxvH(`button`,{type:`button`,class:`ocxv-card warn`,onclick:()=>{OCXV.sheet=`updates`;ocxvRender()}},ocxvH(`p`,{class:`ocxv-cap`,style:`color:#ffc53d`,text:`Changed · needs your confirm`}),ocxvH(`b`,{style:`font-size:16px`,text:u.title}),ocxvH(`span`,{class:`ocxv-dim`,text:`${u.text} · ${u.at.slice(11)}`})));
  let T=(f.crew.tasks??[]).filter(t=>ocxvLead(me)?!0:t.owner===me.id||t.dept===me.dept),bl=T.filter(t=>t.status===`blocked`);
  for(let t of bl.slice(0,3))m.appendChild(ocxvH(`button`,{type:`button`,class:`ocxv-card bad`,onclick:()=>ocxvGo(`tasks`,{task:t.id})},ocxvH(`div`,{class:`ocxv-row`},ocxvH(`span`,{class:`ocxv-st bad`,text:`BLOCKED`}),ocxvH(`span`,{class:`g`,text:t.title})),ocxvH(`span`,{class:`ocxv-dim`,text:`“${t.note}” · next to act: ${ocxvName(f,t.next)}`})));
  let ct=pk?.docs?.callTimes,mine=ct&&!ct.withheld?ct.rows.filter(r=>ocxvDeptOf(r.join(` `))===me.dept||r[1]===me.dept):[],ms=[];
  mine.forEach(r=>ms.push({t:r[3],l:`${r[2]} call`}));S.loadIn&&ms.push({t:S.loadIn,l:`Load-in`});S.doors&&ms.push({t:S.doors,l:`Doors`});S.showTime&&ms.push({t:S.showTime,l:`Show`});
  let known=ms.filter(x=>/\d{1,2}:\d{2}/.test(x.t)).sort((a,b)=>a.t.localeCompare(b.t)),now=new Date(),isToday=S.date===`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,`0`)}-${String(now.getDate()).padStart(2,`0`)}`,hm=`${String(now.getHours()).padStart(2,`0`)}:${String(now.getMinutes()).padStart(2,`0`)}`,nx=(isToday?known.find(x=>x.t>=hm):null)??known.find(x=>/call/.test(x.l))??known[0];
  m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`p`,{class:`ocxv-cap`,text:isToday?`Next call or milestone`:`Your call · show day`}),nx?ocxvH(`div`,{class:`ocxv-row`,style:`align-items:baseline;gap:10px`},ocxvH(`b`,{class:`ocxv-mono`,style:`font-size:32px;color:#7fd6cf`,text:nx.t}),ocxvH(`span`,{text:nx.l})):ocxvH(`b`,{text:`Time TBD`}),
    ocxvH(`span`,{class:`ocxv-dim`,text:known.filter(x=>x!==nx).map(x=>`${x.t} ${x.l.toLowerCase()}`).join(` · `)||(ct?.withheld?`Call times are still a draft and not issued to crew.`:`No other times issued.`)}),
    ms.some(x=>!/\d{1,2}:\d{2}/.test(x.t))?ocxvH(`span`,{class:`ocxv-dim`,text:`Time TBD: ${ms.filter(x=>!/\d{1,2}:\d{2}/.test(x.t)).map(x=>x.l).join(`, `)}`}):null));
  let my=T.filter(t=>t.owner===me.id&&t.status!==`done`).sort((a,b)=>(a.due||`99`).localeCompare(b.due||`99`)).slice(0,3);
  m.appendChild(ocxvH(`p`,{class:`ocxv-cap`,text:`My next tasks`}));my.length?my.forEach(t=>m.appendChild(ocxvTaskCard(f,t,me))):m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`,text:`Nothing assigned to you right now.`}));
  let I=f.crew.info??{},q=[];I.dock&&q.push(ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>ocxvGo(`more`)},`Dock: ${I.dock.split(` · `)[0]}`));I.checkin&&q.push(ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>ocxvGo(`more`)},`Check-in`));
  pk?.docs?.runOfShow&&!pk.docs.runOfShow.withheld&&q.push(ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`border-color:#7fd6cf;color:#7fd6cf`,onclick:()=>ocxvView({doc:`runOfShow`,from:`today`})},`Run of show`));
  let L=(f.crew.members??[]).find(x=>x.id===I.leadOnDuty);L&&q.push(ocxvH(`a`,{class:`ocxv-b`,href:L.phone?`tel:${L.phone.replace(/[^\d+]/g,``)}`:`#/crew`},`Lead: ${L.name.split(` `)[0]}`));
  q.length&&m.appendChild(ocxvH(`div`,{class:`ocxv-grid2`},q))}
function ocxvDocList(f,pk,cur,U){let D=[],chg=new Set(U.filter(u=>u.id.endsWith?.(``)&&String(u.id).startsWith(`call:${cur?.n}`)).map(()=>`callTimes`));
  U.filter(u=>String(u.id).startsWith(`ros:${cur?.n}`)).length&&chg.add(`runOfShow`);
  let prev=ocxvIssues(f).slice(-2)[0],d=prev&&prev!==cur?ocDigestDiff(prev.digest,cur.digest):null,dg=k=>ocxvDg(d,k);
  for(let[k,,,,grp]of OCXV_DOCS){let x=pk.docs[k];if(!x||[`crewSheet`,`contacts`,`radio`,`emergency`,`procedures`].includes(k))continue;D.push({key:k,title:x.title,grp,sub:x.section,doc:k,withheld:x.withheld,changed:chg.has(k)?(k===`callTimes`?U.filter(u=>String(u.id).startsWith(`call:${cur.n}`)).map(u=>u.title).join(` · `):`Changed in issue ${cur.n}`):null})}
  for(let p of pk.pages??[]){let g=/Screens/.test(p.title)?`LED`:/Rack/.test(p.title)?`Racks & patch`:/Cable/.test(p.title)?`Cables & patch`:/Power/.test(p.title)?`Power`:/Truck/.test(p.title)?`Truck`:`General`,c=null;
    if(g===`LED`&&dg(`walls`).length)c=dg(`walls`).map(i=>`${i.n} ${i.t}`).join(` · `);if(g===`Racks & patch`&&dg(`racks`).length)c=dg(`racks`).map(i=>`${i.n} ${i.t}`).join(` · `);if(g===`Cables & patch`&&dg(`cables`).length)c=dg(`cables`).slice(0,3).map(i=>i.t===`changed`&&i.from&&i.to?`${i.n}: ${i.from.split(` · `).pop()} → ${i.to.split(` · `).pop()}`:`${i.n} ${i.t}`).join(` · `);
    D.push({key:p.id,title:p.title.replace(/^\d+\s*/,``),grp:g,sub:`Binder page ${p.id.replace(`book-`,`p.`)}`,page:p.id,changed:c})}
  return D}
function ocxvPlans(m,f,me,cur,pk){if(!cur){m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`b`,{text:`No plan issued to crew yet.`}),ocxvH(`span`,{class:`ocxv-dim`,text:`Drafts stay in GENLOCK planning. Plans appear here when a lead issues the Binder.`})));return}
  let U=ocxvUpdates(f),all=ocxvDocList(f,pk,cur,U),box=ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px`});
  m.appendChild(ocxvH(`div`,{class:`ocxv-row`},ocxvH(`b`,{class:`g`,style:`font:600 20px 'Space Grotesk',Inter,sans-serif`,text:`Plans`}),ocxvH(`span`,{class:`ocxv-st ok`,text:`ISSUE ${cur.n} · CURRENT`})));
  m.appendChild(ocxvH(`span`,{class:`ocxv-dim`,text:`Issued ${cur.at} · ${cur.rev} · frozen copy${cur.stored?``:` missing on this device`}`}));
  let inp=ocxvH(`input`,{type:`search`,class:`ocxv-in`,placeholder:`Search plans, pages, departments`,"aria-label":`Search plans`,value:OCXV.q.plans});m.appendChild(inp);
  let changes=U.filter(u=>String(u.id).startsWith(`iss:${cur.n}`)||String(u.id).startsWith(`call:${cur.n}`)||String(u.id).startsWith(`ros:${cur.n}`));cur.n>1&&changes.length&&m.appendChild(ocxvH(`div`,{class:`ocxv-card`,style:`border-color:rgba(143,182,255,.4)`},ocxvH(`b`,{style:`color:#8fb6ff`,text:`What changed in issue ${cur.n}`}),changes.map(u=>ocxvH(`span`,{class:`ocxv-dim`,text:u.id.startsWith(`iss:`)?u.text:u.title}))));
  m.appendChild(box);let draw=()=>{box.textContent=``;let q=OCXV.q.plans.trim().toLowerCase(),L=all.filter(d=>!q||`${d.title} ${d.grp} ${d.sub}`.toLowerCase().includes(q));if(!L.length){box.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`Nothing matches “${OCXV.q.plans}”.`}));return}
    let G=[...new Set(L.map(d=>d.grp))];for(let g of G){box.appendChild(ocxvH(`p`,{class:`ocxv-cap`,style:`margin-top:6px`,text:g}));let w=ocxvH(`div`,{class:`ocxv-list2`,style:`display:flex;flex-direction:column;gap:8px`});
      for(let d of L.filter(d=>d.grp===g))w.appendChild(ocxvH(`button`,{type:`button`,class:`ocxv-card`,disabled:d.withheld||null,style:d.withheld?`opacity:.6`:``,onclick:()=>d.withheld||ocxvView({doc:d.doc,page:d.page,from:`plans`})},ocxvH(`div`,{class:`ocxv-row`},ocxvH(`b`,{class:`g`,text:d.title}),d.withheld?ocxvH(`span`,{class:`ocxv-st`,text:`DRAFT · NOT ISSUED`}):d.changed?ocxvH(`span`,{class:`ocxv-st warn`,text:`CHANGED`}):null),ocxvH(`span`,{class:`ocxv-dim`,text:d.withheld?`${d.sub} is still a draft. Crew see it after it is final and issued.`:`${d.sub} · issue ${cur.n} · ${cur.at.slice(5)}`}),d.changed?ocxvH(`span`,{style:`font-size:13px;color:#ffd77a`,text:d.changed}):null));box.appendChild(w)}};
  inp.addEventListener(`input`,()=>{OCXV.q.plans=inp.value;draw()});draw();
  let old=ocxvIssues(f).filter(r=>r!==cur);old.length&&m.appendChild(ocxvH(`details`,{class:`ocxv-card`},ocxvH(`summary`,{style:`min-height:40px;cursor:pointer`,text:`Earlier issues (${old.length}) · superseded`}),old.reverse().map(r=>ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`width:100%;margin-top:6px`,onclick:()=>ocxvView({page:`book-title`,issue:r.n,from:`plans`})},`Issue ${r.n} · ${r.at} · SUPERSEDED`))))}
function ocxvTruck(m,f,me,cur,pk){let TR=pk?.trucks??[];if(!cur){m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`b`,{text:`No truck manifest issued yet.`}),ocxvH(`span`,{class:`ocxv-dim`,text:`The manifest comes with the Binder issue.`})));return}
  if(!TR.length){m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`b`,{text:`This issue has no truck manifest.`})));return}
  OCXV.truckIx=Math.min(OCXV.truckIx,TR.length-1);let T=TR[OCXV.truckIx],C=f.crew.cases??{},st=k=>C[k.id]?.state??`expected`;
  let sel=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Truck`,onchange:e=>{OCXV.truckIx=+e.target.value;ocxvRender()}},TR.map(t=>ocxvH(`option`,{value:t.ix,selected:t.ix===OCXV.truckIx||null,text:`${t.name} · ${t.cases.length} cases`})));
  let dock=pk.docs?.trucks&&!pk.docs.trucks.withheld?pk.docs.trucks.rows[OCXV.truckIx]:null;
  m.appendChild(ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px`},sel,ocxvH(`span`,{class:`ocxv-dim`,text:`${T.cases.length} cases · ${T.lb.toLocaleString()} lb${dock?` · dock ${ocxvTime(dock[2])} · ${dock[5]}`:``} · issue ${cur.n}`})));
  m.appendChild(ocxvH(`div`,{class:`ocxv-seg`,role:`group`,"aria-label":`Order`},[[`unload`,`Unload order`],[`load`,`Load order`],[`manifest`,`Manifest`]].map(([k,l])=>ocxvH(`button`,{type:`button`,class:`ocxv-b${OCXV.truckView===k?` sel`:``}`,"aria-pressed":OCXV.truckView===k?`true`:`false`,onclick:()=>{OCXV.truckView=k;ocxvRender()}},l))));
  let cnt=s=>T.cases.filter(k=>st(k)===s).length;
  m.appendChild(ocxvH(`div`,{class:`ocxv-row`,style:`flex-wrap:wrap;gap:6px`},ocxvH(`span`,{class:`ocxv-st`,text:`ON MANIFEST ${T.cases.length}`}),ocxvH(`span`,{class:`ocxv-st info`,text:`STAGED ${cnt(`staged`)}`}),ocxvH(`span`,{class:`ocxv-st tk`,text:`LOADED ${cnt(`loaded`)}`}),ocxvH(`span`,{class:`ocxv-st warn`,text:`UNLOADED ${cnt(`unloaded`)}`}),ocxvH(`span`,{class:`ocxv-st ok`,text:`DELIVERED ${cnt(`delivered`)}`})));
  let inp=ocxvH(`input`,{type:`search`,class:`ocxv-in ocxv-mono`,placeholder:`Find a case: label, name or department`,"aria-label":`Find a case`,value:OCXV.q.truck});m.appendChild(inp);
  let box=ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px`});m.appendChild(box);
  let stc={expected:[`ON MANIFEST`,``],staged:[`STAGED`,`info`],loaded:[`LOADED`,`tk`],unloaded:[`UNLOADED`,`warn`],delivered:[`DELIVERED`,`ok`]};
  let card=(k,n)=>{let s=st(k),open=OCXV.kase===k.id,rec=C[k.id];return ocxvH(`div`,{class:`ocxv-card${open?` on`:``}`,"data-case":k.label},ocxvH(`button`,{type:`button`,style:`all:unset;cursor:pointer;display:flex;flex-direction:column;gap:4px`,"aria-expanded":open?`true`:`false`,onclick:()=>{OCXV.kase=open?null:k.id;draw()}},
      ocxvH(`div`,{class:`ocxv-row`},ocxvH(`b`,{class:`ocxv-mono`,style:`color:#f5d547;font-size:16px;width:40px`,text:`#${n}`}),ocxvH(`b`,{class:`g ocxv-mono`,text:k.label}),ocxvH(`span`,{class:`ocxv-st ${stc[s][1]}`,text:stc[s][0]})),
      ocxvH(`span`,{class:`ocxv-dim`,text:`${k.name} · ${k.ft} ft from nose, ${k.side} · stack level ${k.level} of ${k.of} · ${k.lb} lb${k.est?` est.`:``}`}),
      ocxvH(`span`,{style:`font-size:13.5px`,text:`→ ${k.dest}${k.destBy===`department`?` (by department)`:``} · ${k.deptName}`})),
    open?ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px;margin-top:6px`},k.note?ocxvH(`span`,{class:`ocxv-dim`,text:`Handling: ${k.note}`}):null,ocxvH(`span`,{class:`ocxv-dim`,text:`Load #${k.seq} · unload #${T.cases.length-k.seq+1} · ${rec?`${s} ${rec.at.slice(11)} by ${ocxvName(f,rec.by)} · ${OCXV.remote?`synced`:`saved on this device`}`:`Not recorded yet`}`}),
      ocxvH(`div`,{class:`ocxv-grid2`},OCXV_CASE.map(([v,l])=>ocxvH(`button`,{type:`button`,class:`ocxv-b${s===v?` sel`:``}`,"aria-pressed":s===v?`true`:`false`,onclick:()=>ocxvCaseSet(f,me,k,v)},l)))):null)};
  let draw=()=>{box.textContent=``;let q=OCXV.q.truck.trim().toLowerCase(),L=T.cases.filter(k=>!q||`${k.label} ${k.name} ${k.deptName} ${k.id}`.toLowerCase().includes(q));if(!L.length){box.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`No case matches “${OCXV.q.truck}”.`}));return}
    if(OCXV.truckView===`manifest`){for(let g of[...new Set(L.map(k=>k.deptName))]){box.appendChild(ocxvH(`p`,{class:`ocxv-cap`,text:`${g} · ${L.filter(k=>k.deptName===g).length}`}));L.filter(k=>k.deptName===g).forEach(k=>box.appendChild(card(k,OCXV.truckView===`unload`?T.cases.length-k.seq+1:k.seq)))}return}
    let O2=OCXV.truckView===`unload`?L.slice().reverse():L;O2.forEach(k=>box.appendChild(card(k,OCXV.truckView===`unload`?T.cases.length-k.seq+1:k.seq)))};
  inp.addEventListener(`input`,()=>{OCXV.q.truck=inp.value;draw()});draw();
  m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`,text:`Manifest and positions are frozen with issue ${cur.n}. Staged, loaded, unloaded and delivered are field records ${OCXV.remote?`on the server`:`saved on this device`}.`}))}
function ocxvTasks(m,f,me,cur,pk){let A=f.crew.tasks??[];if(OCXV.task){let t=A.find(x=>x.id===OCXV.task);if(t)return ocxvTaskDetail(m,f,me,cur,pk,t);OCXV.task=null}
  let lead=ocxvLead(me),depts=[...new Set(A.map(t=>t.dept))],dsel=OCXV.dept&&(lead||OCXV.dept===me.dept)?OCXV.dept:me.dept;
  m.appendChild(ocxvH(`b`,{style:`font:600 20px 'Space Grotesk',Inter,sans-serif`,text:`Tasks`}));
  let mine=A.filter(t=>t.owner===me.id),dep=A.filter(t=>t.dept===dsel);
  m.appendChild(ocxvH(`div`,{class:`ocxv-seg`},ocxvH(`button`,{type:`button`,class:`ocxv-b${OCXV.scope===`mine`?` sel`:``}`,"aria-pressed":OCXV.scope===`mine`?`true`:`false`,onclick:()=>{OCXV.scope=`mine`;ocxvRender()}},`My tasks · ${mine.filter(t=>t.status!==`done`).length}`),ocxvH(`button`,{type:`button`,class:`ocxv-b${OCXV.scope===`dept`?` sel`:``}`,"aria-pressed":OCXV.scope===`dept`?`true`:`false`,onclick:()=>{OCXV.scope=`dept`;ocxvRender()}},`Department · ${dsel}`)));
  OCXV.scope===`dept`&&m.appendChild(lead?ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Department`,onchange:e=>{OCXV.dept=e.target.value;ocxvRender()}},depts.map(d=>ocxvH(`option`,{value:d,selected:d===dsel||null,text:d}))):ocxvH(`span`,{class:`ocxv-dim`,text:`You can see the ${me.dept} department. Other departments: ask your lead.`}));
  let L=(OCXV.scope===`mine`?mine:dep).slice(),stg=[`unload`,`stage`,`build`,`patch`,`test`,`ready`];
  m.appendChild(ocxvH(`div`,{class:`ocxv-flow`,"aria-label":`Workflow`},stg.flatMap((s,i)=>[i?`→`:null,ocxvH(`span`,{class:L.some(t=>t.stage===s&&t.status!==`done`)?`on`:``,text:s[0].toUpperCase()+s.slice(1)})])));
  let rank=t=>t.status===`blocked`?0:t.status===`doing`?1:t.status===`todo`?2:3;L.sort((a,b)=>rank(a)-rank(b)||(a.due||`99`).localeCompare(b.due||`99`));
  L.length?m.appendChild(ocxvH(`div`,{class:`ocxv-list2`,style:`display:flex;flex-direction:column;gap:8px`},L.map(t=>ocxvTaskCard(f,t,me)))):m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:OCXV.scope===`mine`?`Nothing assigned to you.`:`No tasks for ${dsel}.`}));
  lead&&m.appendChild(ocxvNewTaskForm(f,me,cur));
  m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`,text:`Done means the crew task is finished. Commissioning, engineering and release sign-off stay in GENLOCK planning.`}))}
function ocxvPlanFor(pk,t){if(!t.plan||!pk)return null;if(t.plan.key===`truck`)return{label:`Truck manifest`,ref:{tab:`truck`}};let p=(pk.pages??[]).find(p=>p.title.includes(t.plan.re));return p?{label:p.title.replace(/^\d+\s*/,``),ref:{page:p.id}}:null}
function ocxvTaskDetail(m,f,me,cur,pk,t){let[s,c]=ocxvStatus(t),st=ocxvTaskState(f,t),own=t.owner===me.id,lead=ocxvLead(me),can=own||lead,pl=ocxvPlanFor(pk,t);
  m.appendChild(ocxvH(`div`,{class:`ocxv-row`},ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>ocxvGo(`tasks`,{task:null})},ocxvIcon(`back`,20),`Tasks`),ocxvH(`span`,{class:`g`}),ocxvH(`span`,{class:`ocxv-st ${c}`,text:s})));
  m.appendChild(ocxvH(`div`,null,ocxvH(`p`,{class:`ocxv-cap`,style:`color:#ff8a3d`,text:`${t.dept} · ${t.stage}`}),ocxvH(`h2`,{style:`margin:0;font:600 22px/1.2 'Space Grotesk',Inter,sans-serif`,text:t.title})));
  let dl=ocxvH(`dl`,{class:`ocxv-kv`}),kv=(k,v)=>{dl.appendChild(ocxvH(`dt`,{text:k}));dl.appendChild(ocxvH(`dd`,null,v))};
  kv(`Owner`,`${ocxvName(f,t.owner)}${own?` (you)`:``}`);kv(`Where`,t.loc||`Location TBD`);kv(`Due`,ocxvH(`span`,{class:`ocxv-mono`,text:`${ocxvTime(t.due)}${t.due&&f.crew.info?.tz?` · ${f.crew.info.tz}`:``}`}));
  kv(`Needs first`,st.need.length?ocxvH(`span`,null,st.need.map(x=>ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`min-height:40px;margin:0 6px 6px 0;font-size:13px`,onclick:()=>ocxvGo(`tasks`,{task:x.id})},`${x.title} · ${ocxvStatus(x)[0]}`))):`Nothing`);
  kv(`Plan`,pl?ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`min-height:40px;border-color:#7fd6cf;color:#7fd6cf`,onclick:()=>ocxvOpenRef(f,pl.ref,`task`)},`${pl.label} · issue ${cur?.n??`—`} →`):cur?`No drawing linked`:`No plan issued yet`);
  kv(`Updated`,`${t.at} by ${ocxvName(f,t.by)} · ${OCXV.remote?`synced`:`saved on this device`}`);m.appendChild(dl);
  if(t.status===`blocked`||t.resolved)m.appendChild(ocxvH(`div`,{class:`ocxv-card${t.status===`blocked`?` bad`:``}`},ocxvH(`p`,{class:`ocxv-cap`,style:`color:${t.status===`blocked`?`#ff6b5a`:`#95a0ae`}`,text:t.status===`blocked`?`Blocker note`:`Last blocker (resolved)`}),ocxvH(`span`,{text:t.status===`blocked`?t.note:t.resolved}),
    t.status===`blocked`?ocxvH(`span`,{class:`ocxv-dim`,text:`Your lead sees this in Updates and on their Today. Next to act: ${ocxvName(f,t.next)}`}):null,
    t.status===`blocked`&&lead?ocxvH(`label`,{class:`ocxv-dim`,style:`display:flex;flex-direction:column;gap:6px`},`Who acts next`,ocxvH(`select`,{class:`ocxv-in`,onchange:e=>ocxvAct(f,me,t,`next`,e.target.value)},(f.crew.members??[]).map(x=>ocxvH(`option`,{value:x.id,selected:x.id===t.next||null,text:`${x.name} · ${x.dept}${x.role===`lead`?` · lead`:``}`})))):null));
  if(lead)m.appendChild(ocxvH(`label`,{class:`ocxv-dim`,style:`display:flex;flex-direction:column;gap:6px`},`Owner (lead)`,ocxvH(`select`,{class:`ocxv-in`,onchange:e=>ocxvAct(f,me,t,`assign`,e.target.value)},(f.crew.members??[]).map(x=>ocxvH(`option`,{value:x.id,selected:x.id===t.owner||null,text:`${x.name} · ${x.dept}`})))));
  let ta=ocxvH(`textarea`,{class:`ocxv-in`,rows:`2`,placeholder:t.status===`blocked`?`Add to the blocker note`:`What is stopping you, in a few words`,"aria-label":`Blocker note`});
  if(can&&t.status!==`done`)m.appendChild(ocxvH(`label`,{class:`ocxv-dim`,style:`display:flex;flex-direction:column;gap:6px`},t.status===`blocked`?`Update the blocker`:`Blocker note (needed to block)`,ta));
  !can&&m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`Only ${ocxvName(f,t.owner)} or a lead can change this task.`}));
  m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`,text:`Complete marks the crew task done. It is not a commissioning, engineering or release sign-off.`}));
  let ft=ocxvH(`div`,{class:`ocxv-foot`,style:`position:sticky;bottom:-24px;margin:0 -14px -24px`});
  let blk=()=>{let n=ta.value.trim();if(!n){ta.focus();OCXV.toast=`Add a short note so your lead knows what is stopping you.`;ocxvRender();return}ocxvAct(f,me,t,`block`,t.status===`blocked`?`${t.note} · ${n}`:n)};
  if(t.status===`todo`)ft.append(ocxvH(`button`,{type:`button`,class:`ocxv-b p`,disabled:!can||!st.ready||null,title:st.ready?``:`Needs first: ${st.open.map(x=>x.title).join(`, `)}`,onclick:()=>ocxvAct(f,me,t,`start`)},st.ready?`Start`:`Waiting`),ocxvH(`button`,{type:`button`,class:`ocxv-b bad`,disabled:!can||null,onclick:blk},`Block`));
  if(t.status===`doing`)ft.append(ocxvH(`button`,{type:`button`,class:`ocxv-b bad`,disabled:!can||null,onclick:blk},`Block`),ocxvH(`button`,{type:`button`,class:`ocxv-b ok`,disabled:!can||!st.ready||null,onclick:()=>ocxvAct(f,me,t,`done`)},`Complete`));
  if(t.status===`blocked`)ft.append(ocxvH(`button`,{type:`button`,class:`ocxv-b`,disabled:!can||null,onclick:()=>ocxvAct(f,me,t,`resume`)},`Resume`),ocxvH(`button`,{type:`button`,class:`ocxv-b bad`,disabled:!can||null,onclick:blk},`Update block`));
  if(t.status===`done`)ft.append(ocxvH(`span`,{class:`ocxv-dim`,style:`flex:1;align-self:center`,text:`Done ${t.at.slice(11)} by ${ocxvName(f,t.by)}`}));
  m.appendChild(ft)}
function ocxvMore(m,f,me,cur,pk){let D=pk?.docs??{},lead=ocxvLead(me),I=f.crew.info??{};
  m.appendChild(ocxvH(`div`,{class:`ocxv-row`},ocxvH(`b`,{class:`g`,style:`font:600 20px 'Space Grotesk',Inter,sans-serif`,text:`More`})));
  let em=D.emergency&&!D.emergency.withheld?D.emergency:null,pr=D.procedures&&!D.procedures.withheld?D.procedures:null;
  m.appendChild(ocxvH(`details`,{class:`ocxv-card bad`,open:!0},ocxvH(`summary`,{style:`min-height:36px;cursor:pointer;font-weight:700;color:#ff6b5a`,text:`Emergency`}),em?em.rows.map(r=>ocxvH(`div`,{class:`ocxv-row`},ocxvH(`b`,{class:`g`,text:r[0]}),ocxvH(`span`,{text:r[1]}))):ocxvH(`span`,{class:`ocxv-dim`,text:`Emergency plan not issued yet. Ask your lead and follow venue staff.`}),pr?pr.rows.map(r=>ocxvH(`div`,{class:`ocxv-dim`,style:`margin-top:4px`,text:`${r[0]}: ${r[1]}`})):null));
  m.appendChild(ocxvReport(f,me,cur));
  if(OCXV.remote){OCXV.remote.moreCards(m,f,me)}else{let who=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Acting as (preview)`,onchange:e=>ocxvSetMe(f,e.target.value)},(f.crew.members??[]).map(x=>ocxvH(`option`,{value:x.id,selected:x.id===me.id||null,text:`${x.name} · ${x.dept} · ${x.role===`lead`?`lead`:`crew`}`})));
  m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`p`,{class:`ocxv-cap`,text:`Signed in as (preview · simulated sign-in)`}),who,ocxvH(`span`,{class:`ocxv-dim`,text:`This build has no server sign-in. Switch people to check what each one can see. The server’s crew access rules are in place (GENLOCK · Connected); this view does not sign in to them yet.`})))}
  let rows=[],hidden=0;if(OCXV.remote){for(let c of f.crew.contacts??[])rows.push({n:c.name,role:c.role??c.dept??``,ph:c.phone,src:c.visibility===`all`?`Shared with all crew`:c.visibility===`leads`?`Leads only`:`${c.dept} department`});hidden=-1}
  else if(D.contacts&&!D.contacts.withheld)for(let r of D.contacts.rows)rows.push({n:r[1],role:r[0],ph:r[3],src:`Contacts master`});
  if(!OCXV.remote&&D.crewSheet&&!D.crewSheet.withheld)for(let r of D.crewSheet.rows){let d=ocxvDeptOf(r[0]),ok=lead||d===me.dept||/lead|director|EIC/i.test(r[0]);ok?rows.push({n:r[1],role:r[0],ph:r[2],src:`Crew sheet`}):hidden++}
  m.appendChild(ocxvH(`p`,{class:`ocxv-cap`,text:`Contacts${lead?` · all departments`:` · ${me.dept} and production`}`}));
  rows.length?rows.forEach(c=>m.appendChild(ocxvH(`div`,{class:`ocxv-card`,style:`flex-direction:row;align-items:center`},ocxvH(`span`,{class:`g`,style:`flex:1`},ocxvH(`b`,{text:c.n}),ocxvH(`span`,{class:`ocxv-dim`,style:`display:block`,text:`${c.role} · ${c.src}`})),c.ph&&/\d/.test(c.ph)?ocxvH(`a`,{class:`ocxv-b`,href:`tel:${c.ph.replace(/[^\d+]/g,``)}`,"aria-label":`Call ${c.n}`},`Call`):null))):m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`No contacts issued to crew yet.`}));
  hidden>0&&m.appendChild(ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`,text:`${hidden} crew-sheet contact${hidden===1?``:`s`} in other departments ${hidden===1?`is`:`are`} hidden. Ask your lead if you need them.`}));
  let doc=(k,l)=>D[k]?D[k].withheld?ocxvH(`div`,{class:`ocxv-card`,style:`opacity:.7`},ocxvH(`b`,{text:l}),ocxvH(`span`,{class:`ocxv-dim`,text:`Still a draft. Not issued to crew.`})):ocxvH(`button`,{type:`button`,class:`ocxv-card`,onclick:()=>ocxvView({doc:k,from:`more`})},ocxvH(`b`,{text:l}),ocxvH(`span`,{class:`ocxv-dim`,text:`${D[k].rows.length} rows · issue ${cur.n}`})):null;
  m.appendChild(ocxvH(`p`,{class:`ocxv-cap`,text:`Radio, calls and access`}));
  if(D.radio&&!D.radio.withheld)m.appendChild(ocxvH(`div`,{class:`ocxv-grid2`},D.radio.rows.slice(0,6).map(r=>ocxvH(`div`,{class:`ocxv-card`,style:`gap:2px`},ocxvH(`b`,{class:`ocxv-mono`,style:`font-size:20px;color:${ocxvDeptOf(r[1])===me.dept||/video/i.test(r[1])?`#7fd6cf`:`#e7ecf2`}`,text:r[0]}),ocxvH(`span`,{class:`ocxv-dim`,text:`${r[1]} · ${r[2]}`})))));
  [doc(`callTimes`,`Call times`),doc(`radio`,`Radio channels · full list`)].forEach(x=>x&&m.appendChild(x));
  m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`b`,{text:`Access and parking`}),[[`Dock`,I.dock],[`Check-in`,I.checkin],[`Parking`,I.parking],[`Access`,I.access]].map(([k,v])=>ocxvH(`span`,{class:v?``:`ocxv-dim`,text:`${k}: ${v||`not set by your lead`}`}))));
  OCXV.remote||m.appendChild(ocxvH(`a`,{class:`ocxv-b`,href:`#/`,style:`width:100%`},`Exit Crew View · back to planning`))}
function ocxvReport(f,me,cur){let k=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Kind`},[`fault`,`shortage`,`damage`,`other`].map(x=>ocxvH(`option`,{value:x,text:x[0].toUpperCase()+x.slice(1)}))),tg=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Item, cable or case label`,"aria-label":`What`}),d=ocxvH(`textarea`,{class:`ocxv-in`,rows:`2`,placeholder:`What happened`,"aria-label":`What happened`});
  let mine=(f.crew.reports??[]).filter(r=>r.by===me.id||ocxvLead(me)).slice(-3).reverse();
  return ocxvH(`details`,{class:`ocxv-card`},ocxvH(`summary`,{style:`min-height:40px;cursor:pointer;font-weight:600`,text:`Report a fault or shortage`}),ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px;margin-top:6px`},k,tg,d,
    ocxvH(`button`,{type:`button`,class:`ocxv-b p`,onclick:()=>{if(!tg.value.trim()||!d.value.trim()){OCXV.toast=`Say what it is and what happened.`;ocxvRender();return}let r={id:ws(),kind:k.value,target:tg.value.trim(),text:d.value.trim(),by:me.id,at:ocRelNow(),seen:cur?.n??null,status:`open`};
      ocxvSendReport(f,me,r)}},`Send to lead`),
    ocxvH(`span`,{class:`ocxv-dim`,text:OCXV.remote?`Goes to your lead’s report list on the server. The separate crew report link (no sign-in) is unchanged.`:`Saved in this show file for your lead. The separate crew report link (no sign-in) is unchanged.`}),mine.map(r=>ocxvH(`span`,{class:`ocxv-dim`,text:`${r.at.slice(11)} · ${r.kind} · ${r.target} · ${r.status.toUpperCase()}`}))))}
function ocxvUpdatesSheet(f,me){let U=ocxvVisibleUpdates(f,me),seen=ocxvSeen(f,me),lead=ocxvLead(me),F=OCXV.uf,kinds={all:`All`,call:`Call times`,task:`Tasks`,plan:`Plans`,truck:`Truck`};
  let L=U.filter(u=>F===`all`||(F===`task`?[`task`,`blocked`,`report`].includes(u.kind):u.kind===F));
  let sh=ocxvH(`div`,{class:`ocxv-sheet`,role:`dialog`,"aria-modal":`true`,"aria-label":`Updates`});
  sh.appendChild(ocxvH(`header`,{class:`ocxv-hd`},ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Close updates`,onclick:()=>{OCXV.sheet=null;ocxvRender()}},ocxvIcon(`close`,22)),ocxvH(`div`,{class:`t`},ocxvH(`b`,{text:`Updates`}),ocxvH(`span`,{class:`ocxv-dim`,text:`${ocxvUnread(f,me).length} unread · refreshed ${String(OCXV.refreshed?.getHours()).padStart(2,`0`)}:${String(OCXV.refreshed?.getMinutes()).padStart(2,`0`)} · no live push in this build`})),
    ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>{try{localStorage.setItem(`oc.crew.read.${f.show.id}.${me.id}`,ocRelNow())}catch{}ocxvRender()}},`Mark read`)));
  sh.appendChild(ocxvH(`div`,{class:`ocxv-row`,style:`padding:8px 14px;gap:6px;overflow-x:auto;border-bottom:1px solid #1c232c`},Object.entries(kinds).map(([k,l])=>ocxvH(`button`,{type:`button`,class:`ocxv-b${F===k?` sel`:``}`,style:`min-height:40px;font-size:13px;white-space:nowrap`,"aria-pressed":F===k?`true`:`false`,onclick:()=>{OCXV.uf=k;ocxvRender()}},l))));
  let body=ocxvH(`div`,{class:`ocxv-main`});sh.appendChild(body);
  if(!L.length)body.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`No updates${F===`all`?``:` of this kind`} for you.`}));
  let col={call:[`CALL TIME`,`warn`],plan:[`PLAN`,`info`],task:[`TASK`,``],blocked:[`BLOCKED`,`bad`],truck:[`TRUCK`,`tk`],report:[`REPORT`,`bad`],notice:[`NOTICE`,`info`]};
  for(let u of L){let un=String(u.at)>seen&&u.by!==me.id,c=col[u.kind]??[`UPDATE`,``],acked=ocxvAcked(f,u,me),ac=Object.keys(f.crew?.acks?.[u.id]??{}).length;
    let card=ocxvH(`div`,{class:`ocxv-card${u.ack&&!acked?` warn`:u.kind===`blocked`?` bad`:``}`},ocxvH(`div`,{class:`ocxv-row`},ocxvH(`span`,{class:`ocxv-st ${c[1]}`,text:c[0]}),ocxvH(`span`,{class:`g`}),ocxvH(`span`,{class:`ocxv-mono ocxv-dim`,text:`${u.at.slice(5)}${un?` · unread`:``}`})),
      ocxvH(`button`,{type:`button`,style:`all:unset;cursor:pointer;display:flex;flex-direction:column;gap:4px`,onclick:()=>{OCXV.sheet=null;ocxvOpenRef(f,u.ref,`updates`)}},ocxvH(`b`,{style:`font-size:16px;line-height:1.35`,text:u.title}),ocxvH(`span`,{class:`ocxv-dim`,text:`${u.text} · affects ${u.affects===`all`?`all departments`:[].concat(u.affects).join(`, `)}`})));
    if(u.ack)card.appendChild(ocxvH(`div`,{class:`ocxv-row`},lead&&!acked?null:acked?ocxvH(`span`,{class:`ocxv-st ok`,text:`CONFIRMED ${f.crew.acks[u.id][me.id].slice(11)}`}):ocxvH(`button`,{type:`button`,class:`ocxv-b p`,onclick:()=>ocxvAck(f,u,me)},`Confirm`),lead?ocxvH(`span`,{class:`ocxv-dim`,text:`${ac} of ${(f.crew.members??[]).filter(x=>ocxvSees(x,u.affects)&&x.role!==`lead`).length} crew confirmed`}):null));
    body.appendChild(card)}
  if(lead){let tx=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Notice to crew, e.g. Doors moved to 18:45`,"aria-label":`Notice`}),dp=ocxvH(`select`,{class:`ocxv-in`,"aria-label":`Who it affects`},[`all`,...new Set((f.crew.members??[]).map(x=>x.dept))].map(d=>ocxvH(`option`,{value:d,text:d===`all`?`All departments`:d}))),ak=ocxvH(`input`,{type:`checkbox`,id:`ocxv-ak`});
    body.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`p`,{class:`ocxv-cap`,text:`Post a notice (lead)`}),tx,dp,ocxvH(`label`,{for:`ocxv-ak`,class:`ocxv-row`,style:`min-height:44px`},ak,`Crew must confirm`),ocxvH(`button`,{type:`button`,class:`ocxv-b p`,onclick:()=>{if(!tx.value.trim())return;ocxvNotice(f,me,{title:tx.value.trim(),dept:dp.value,ack:ak.checked})}},`Post`)))}
  return sh}
function ocxvViewer(f,me,cur,v){let pk=cur?.crew,issue=v.issue?ocxvIssues(f).find(r=>r.n===v.issue):cur,from={task:`Back to task`,plans:`Back to plans`,updates:`Back to updates`,today:`Back to today`,more:`Back to more`}[v.from]??`Back`;
  let sh=ocxvH(`div`,{class:`ocxv-sheet`,role:`dialog`,"aria-modal":`true`,"aria-label":`Plan viewer`}),zoom=v.zoom??1,title,body;
  let back=()=>{OCXV.view=null;if(v.from===`updates`)OCXV.sheet=`updates`;ocxvRender()};
  if(v.doc){let d=pk?.docs?.[v.doc];title=d?.title??`Document`;body=ocxvH(`div`,{class:`ocxv-main`,style:`font-size:${Math.round(15*zoom)}px`});
    if(!d||d.withheld)body.appendChild(ocxvH(`p`,{class:`ocxv-dim`,text:`Not issued to crew. It is still a draft.`}));
    else body.appendChild(ocxvH(`div`,{class:`ocxv-card`,style:`overflow-x:auto`},ocxvH(`p`,{class:`ocxv-cap`,text:`${d.section} · frozen with issue ${cur.n}`}),ocxvH(`table`,{class:`ocxv-tbl`,style:`font-size:inherit`},ocxvH(`thead`,null,ocxvH(`tr`,null,d.head.map(h=>ocxvH(`th`,{scope:`col`,text:h})))),ocxvH(`tbody`,null,d.rows.map(r=>ocxvH(`tr`,null,r.map((c,i)=>ocxvH(`td`,{class:i===0&&/time/i.test(d.head[0])?`ocxv-mono`:null,text:i===0&&/time/i.test(d.head[0])?ocxvTime(c):(c||`—`)}))))))));let rel={callTimes:[`runOfShow`,`Open the current run of show →`],runOfShow:[`callTimes`,`Open call times →`],schedule:[`runOfShow`,`Open the current run of show →`]}[v.doc];rel&&pk.docs[rel[0]]&&!pk.docs[rel[0]].withheld&&body.appendChild(ocxvH(`button`,{type:`button`,class:`ocxv-b`,style:`border-color:#7fd6cf;color:#7fd6cf;width:100%`,onclick:()=>{v.doc=rel[0];ocxvRender()}},rel[1]))}
  else{let pages=issue?.crew?.pages??[],ix=Math.max(0,pages.findIndex(p=>p.id===v.page));title=pages[ix]?.title??`Binder`;
    body=ocxvH(`div`,{style:`flex:1;display:flex;flex-direction:column;min-height:0;position:relative`});let fr=ocxvH(`iframe`,{class:`ocxv-frame`,title:`Issued Binder ${issue?.n}: ${title}`,sandbox:`allow-same-origin`});
    let msg=ocxvH(`p`,{class:`ocxv-dim`,style:`position:absolute;left:14px;top:10px`,role:`status`,text:`Loading issue ${issue?.n} from this device…`});body.append(fr,msg);
    let go=html=>{if(!html){msg.textContent=`The frozen copy of issue ${issue?.n} is not stored on this device.`;return}fr.srcdoc=html;fr.onload=()=>{msg.remove();try{let d=fr.contentDocument,w=d.documentElement.scrollWidth||1,fit=fr.clientWidth/w;d.body.style.zoom=String((v.zoom??fit));let el=d.getElementById(pages[ix]?.id??v.page);el&&el.scrollIntoView();v.fit=fit}catch(e){console.error(e)}}};
    OCXV.html[issue?.key]!=null?go(OCXV.html[issue.key]):ocxvHtml(issue).then(h=>{h&&(OCXV.html[issue?.key]=h);go(h)});
    v.prev=ix>0?pages[ix-1].id:null;v.next=ix<pages.length-1?pages[ix+1]?.id:null;v.pos=pages.length?`p.${ix+1} of ${pages.length}`:``}
  sh.appendChild(ocxvH(`header`,{class:`ocxv-hd`},ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:back},ocxvIcon(`back`,20),from),ocxvH(`div`,{class:`t`},ocxvH(`b`,{text:title}),ocxvH(`span`,{class:`ocxv-mono`,style:`font-size:11px;color:${issue===cur?`#3fbf7f`:`#ffc53d`}`,text:issue?`ISSUE ${issue.n} · ${issue===cur?`CURRENT`:`SUPERSEDED`} · ${issue.at.slice(5)}`:`NO ISSUE`}))));
  sh.appendChild(body);
  let z=d=>{v.zoom=Math.max(.2,Math.min(4,+((v.zoom??v.fit??1)*d).toFixed(2)));ocxvRender()};
  sh.appendChild(ocxvH(`div`,{class:`ocxv-foot`},v.page?ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Previous page`,disabled:!v.prev||null,onclick:()=>{v.page=v.prev;ocxvRender()}},ocxvIcon(`back`,20)):null,v.pos?ocxvH(`span`,{class:`ocxv-mono ocxv-dim`,style:`flex:1.4;align-self:center;text-align:center;white-space:nowrap;font-size:12px`,text:v.pos}):ocxvH(`span`,{style:`flex:1`}),
    ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Zoom out`,onclick:()=>z(1/1.25)},`−`),ocxvH(`button`,{type:`button`,class:`ocxv-b`,onclick:()=>{delete v.zoom;ocxvRender()}},`Fit`),ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Zoom in`,onclick:()=>z(1.25)},`+`),
    v.page?ocxvH(`button`,{type:`button`,class:`ocxv-b`,"aria-label":`Next page`,disabled:!v.next||null,onclick:()=>{v.page=v.next;ocxvRender()}},ocxvH(`span`,{style:`display:inline-block;transform:scaleX(-1)`},ocxvIcon(`back`,20))):null));
  return sh}
window.__ocxv={updates:f=>ocxvUpdates(f),deptOf:t=>ocxvDeptOf(t)};


/* ================= GENLOCK Crew portal: sign-in + server data source for Crew View =================
   Crew sign in individually. Everything they read comes through row-level security on the GENLOCK
   database: issued Binder plans handed to crew, their department's tasks and updates, contacts shared
   with them. Edits queue on the phone (PENDING) and show as synced only after the server confirms. */
var GLC={url:`https://hclwxbhpgdnqaheoeazj.supabase.co`,key:`sb_publishable_8AOtnTcLpkUoqXXtluF1gg_eOV0K3xp`};
var P={sb:null,user:null,shows:[],show:null,rows:null,cachedAt:null,syncedAt:null,live:!1,chan:null,q:[],flushing:!1,html:{},msg:null,loading:!1,err:null};
var $=id=>document.getElementById(id);
if(/^#\/crew/.test(location.hash))history.replaceState(null,``,location.pathname+location.search);
function glHH(d){d=d instanceof Date?d:new Date(d);return isNaN(d)?`—`:String(d.getHours()).padStart(2,`0`)+`:`+String(d.getMinutes()).padStart(2,`0`)}
function glFmt(ts,tz){if(!ts)return``;try{let d=new Date(ts),o={year:`numeric`,month:`2-digit`,day:`2-digit`,hour:`2-digit`,minute:`2-digit`,hour12:!1};tz&&(o.timeZone=tz);let p=Object.fromEntries(new Intl.DateTimeFormat(`en-CA`,o).formatToParts(d).map(x=>[x.type,x.value]));return`${p.year}-${p.month}-${p.day} ${p.hour===`24`?`00`:p.hour}:${p.minute}`}catch{return String(ts).slice(0,16).replace(`T`,` `)}}
function glLS(k,v){try{if(v===void 0){let x=localStorage.getItem(k);return x?JSON.parse(x):null}v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{return null}}
function glNet(e){return/fetch|network|load failed|timeout|offline/i.test(String(e?.message??e??``))}
function glToast(t){OCXV.toast=t;ocxvRender()}
/* ---------- sign-in screens ---------- */
function glScreen(...kids){let r=$(`glc`);r.textContent=``;r.hidden=!1;r.append(...kids);ocxvUnmount();location.hash&&history.replaceState(null,``,location.pathname+location.search)}
function glCard(...k){return ocxvH(`div`,{class:`glc-card`},...k)}
function glSignIn(){let em=ocxvH(`input`,{class:`ocxv-in`,type:`email`,autocomplete:`email`,required:!0,"aria-label":`Email`,placeholder:`you@company.com`}),pw=ocxvH(`input`,{class:`ocxv-in`,type:`password`,autocomplete:`current-password`,"aria-label":`Password`,placeholder:`Password (optional)`}),msg=ocxvH(`p`,{class:`glc-msg`,role:`status`,text:P.msg??``});
  let go=async e=>{e.preventDefault();msg.className=`glc-msg`;let a=em.value.trim();if(!a){em.focus();return}
    if(pw.value){msg.textContent=`Signing in…`;let r=await P.sb.auth.signInWithPassword({email:a,password:pw.value});if(r.error){msg.className=`glc-msg err`;msg.textContent=r.error.message}return}
    msg.textContent=`Sending a sign-in link…`;let r=await P.sb.auth.signInWithOtp({email:a,options:{emailRedirectTo:location.origin+location.pathname,shouldCreateUser:!0}});
    if(r.error){msg.className=`glc-msg err`;msg.textContent=r.error.message}else msg.textContent=`Check ${a} for a sign-in link and open it on this phone.`};
  glScreen(ocxvH(`form`,{class:`glc-card`,onsubmit:go},ocxvH(`p`,{class:`ocxv-cap`,style:`color:#7fd6cf`,text:`GENLOCK · Crew`}),ocxvH(`h1`,{text:`Sign in to your show`}),
    ocxvH(`p`,{class:`ocxv-dim`,text:`Use the email your lead invited. You will see the issued plan, your department’s tasks, the truck and updates. Planning drafts stay with the leads.`}),
    ocxvH(`label`,{class:`glc-l`},`Email`,em),ocxvH(`label`,{class:`glc-l`},`Password · leave blank to get an email link`,pw),ocxvH(`button`,{class:`ocxv-b p`,type:`submit`,style:`width:100%`},`Sign in`),msg,
    ocxvH(`p`,{class:`ocxv-dim`,style:`margin:0`},`Only reporting a fault from a crew link? That link still works on its own, no sign-in.`)))}
async function glShows(){glScreen(glCard(ocxvH(`p`,{class:`ocxv-dim`,text:`Loading your shows…`})));
  try{await P.sb.rpc(`crew_accept_invites`)}catch{}
  let r=await P.sb.rpc(`crew_my_shows`);if(r.error){let c=glLS(`gl.crew.last`);if(c&&glNet(r.error)){P.shows=[c];return glOpen(c)}return glScreen(glCard(ocxvH(`b`,{text:`Couldn’t load your shows.`}),ocxvH(`p`,{class:`ocxv-dim`,text:r.error.message}),ocxvH(`button`,{class:`ocxv-b`,onclick:glShows},`Try again`)))}
  P.shows=(r.data??[]).map(x=>({id:x.show_id,name:x.name,status:x.status,role:x.role,dept:x.dept}));
  let last=glLS(`gl.crew.last`),pick=P.shows.find(s=>s.id===last?.id);
  if(P.shows.length===1)return glOpen(P.shows[0]);if(pick&&!P.forcePick)return glOpen(pick);
  if(!P.shows.length)return glScreen(glCard(ocxvH(`p`,{class:`ocxv-cap`,text:`No crew list yet`}),ocxvH(`b`,{text:`You’re signed in as ${P.user.email}, but no show has you on its crew list.`}),ocxvH(`p`,{class:`ocxv-dim`,text:`Ask your lead to invite this exact email in GENLOCK, then come back and tap Check again.`}),ocxvH(`button`,{class:`ocxv-b p`,onclick:glShows},`Check again`),ocxvH(`button`,{class:`ocxv-b`,onclick:glSignOut},`Sign out`)));
  glScreen(glCard(ocxvH(`p`,{class:`ocxv-cap`,text:`Your shows`}),P.shows.map(s=>ocxvH(`button`,{class:`ocxv-card`,onclick:()=>glOpen(s)},ocxvH(`b`,{text:s.name}),ocxvH(`span`,{class:`ocxv-dim`,text:`${s.role.replace(`_`,` `)} · ${s.dept} · ${s.status}`}))),ocxvH(`button`,{class:`ocxv-b`,onclick:glSignOut},`Sign out`)))}
async function glSignOut(){try{P.chan&&P.sb.removeChannel(P.chan)}catch{}await P.sb.auth.signOut();P.show=null;P.rows=null;OCXV.remote=null;ocxvUnmount();location.hash=``;glSignIn()}
/* ---------- load / cache / realtime ---------- */
async function glOpen(s){P.show=s;P.user?.id&&glLS(`gl.crew.uid`,P.user.id);P.forcePick=!1;glLS(`gl.crew.last`,s);P.q=glLS(`gl.crew.q.${s.id}`)??[];OCXV.remote=glRemote();OCXV.tab=`today`;OCXV.task=null;OCXV.view=null;OCXV.sheet=null;
  $(`glc`).hidden=!0;location.hash=`#/crew`;await glRefresh();ocxvMount();glSub();glFlush()}
async function glRefresh(manual){if(!P.show)return;P.loading=!0;let id=P.show.id,sb=P.sb,lead=P.show.role===`lead`;
  try{let[iss,ros,tk,up,ca,inf,ct,inv]=await Promise.all([sb.from(`crew_plan_issues`).select(`issue_n,rev,issued_at,packet,digest,simulated`).eq(`show_id`,id).order(`issue_n`),sb.rpc(`crew_roster`,{p_show:id}),sb.from(`crew_tasks`).select(`*`).eq(`show_id`,id),sb.from(`crew_updates`).select(`*`).eq(`show_id`,id).order(`created_at`),
      sb.from(`crew_case_events`).select(`case_key,case_label,state,recorded_by,recorded_at`).eq(`show_id`,id).order(`recorded_at`),sb.from(`crew_info`).select(`*`).eq(`show_id`,id).maybeSingle(),sb.from(`crew_contacts`).select(`name,role,dept,phone,visibility`).eq(`show_id`,id).order(`name`),lead?sb.from(`crew_invites`).select(`email,dept,is_crew_lead,display_name,accepted_at`).eq(`show_id`,id).order(`email`):Promise.resolve({data:[]})]);
    let bad=[iss,ros,tk,up,ca,inf,ct,inv].find(x=>x.error);if(bad)throw bad.error;
    let ids=(up.data??[]).map(u=>u.id),ak=ids.length?await sb.from(`crew_update_acks`).select(`*`).in(`update_id`,ids):{data:[]};if(ak.error)throw ak.error;
    P.rows={issues:iss.data??[],roster:ros.data??[],tasks:tk.data??[],updates:up.data??[],cases:ca.data??[],info:inf.data??null,contacts:ct.data??[],invites:inv.data??[],acks:ak.data??[]};
    P.syncedAt=new Date();P.cachedAt=P.syncedAt;P.err=null;glLS(`gl.crew.cache.${id}`,{at:P.cachedAt.toISOString(),rows:P.rows});manual&&glToast(`Refreshed from the server · ${glHH(P.syncedAt)}`)}
  catch(e){let c=glLS(`gl.crew.cache.${id}`);P.err=e?.message??String(e);if(c){P.rows=c.rows;P.cachedAt=new Date(c.at)}manual&&glToast(c?`Couldn’t reach the server. Showing the copy cached at ${glHH(P.cachedAt)}.`:`Couldn’t reach the server: ${P.err}`)}
  P.loading=!1;glBuild();OCXV.refreshed=P.syncedAt??P.cachedAt??new Date();ocxvRender()}
var glSubT=null;function glSub(){try{P.chan&&P.sb.removeChannel(P.chan)}catch{}let id=P.show.id,ch=P.sb.channel(`crew-${id}`),kick=()=>{clearTimeout(glSubT);glSubT=setTimeout(()=>glRefresh(),400)};
  for(let t of[`crew_tasks`,`crew_updates`,`crew_case_events`,`crew_plan_issues`])ch.on(`postgres_changes`,{event:`*`,schema:`public`,table:t,filter:`show_id=eq.${id}`},kick);
  ch.on(`postgres_changes`,{event:`*`,schema:`public`,table:`crew_update_acks`},kick);
  ch.subscribe(st=>{P.live=st===`SUBSCRIBED`;ocxvRender()});P.chan=ch}
function glBuild(){let r=P.rows;if(!r){OCXV.remote.file=null;return}let id=P.show.id,I=r.issues.map(x=>({n:x.issue_n,key:`${id}|${x.issue_n}`,rev:x.rev,at:x.issued_at,digest:x.digest??{},crew:x.packet,stored:!0})),last=I[I.length-1]?.crew?.show??{},tz=r.info?.tz||last.tz||``,F=ts=>glFmt(ts,tz);
  let members=r.roster.map(m=>({id:m.user_id,name:m.name||`Crew`,dept:m.dept,role:m.role,phone:m.phone,crewLead:m.role===`lead`})),log=r.updates.map(u=>({id:u.id,key:u.local_key,at:F(u.created_at),kind:u.kind,title:u.summary,text:u.detail??``,affects:u.dept||`all`,by:u.created_by,ack:u.ack_required||void 0,ref:u.ref??{}})),acks={},cases={};
  for(let a of r.acks)(acks[a.update_id]??={})[a.user_id]=F(a.acked_at);for(let e of r.cases)cases[e.case_key]={state:e.state,at:F(e.recorded_at),by:e.recorded_by};
  let f={show:{id,name:P.show.name,venueName:last.venue??``,city:last.city??``,showDate:last.date??``,loadIn:last.loadIn??``,doors:last.doors??``,showTime:last.showTime??``,tz},binder:{issued:I},
    crew:{v:1,members,tasks:r.tasks.map(t=>({id:t.id,title:t.title,dept:t.dept,owner:t.owner_user,stage:t.stage,loc:t.location??``,due:t.due_local??``,needs:t.prereq??[],plan:t.plan_ref&&Object.keys(t.plan_ref).length?t.plan_ref:null,status:t.status,note:t.blocker_note??``,next:t.next_actor,at:F(t.updated_at),by:t.updated_by})),
      log,acks,cases,contacts:r.contacts,invites:r.invites,serverKeys:new Set(log.map(l=>l.key).filter(Boolean)),simulated:r.issues.some(x=>x.simulated)||r.tasks.some(t=>t.simulated),
      info:{dock:r.info?.dock??``,checkin:r.info?.checkin??``,parking:r.info?.parking??``,access:r.info?.access??``,tz,leadOnDuty:r.info?.lead_on_duty??null}}};
  OCXV.remote.file=f;OCXV.remote.me=members.find(m=>m.id===P.user.id)??{id:P.user.id,name:P.user.email,dept:P.show.dept,role:P.show.role===`lead`?`lead`:`crew`}}
/* ---------- writes: queue → server → synced ---------- */
var GLOPS={
  act:a=>P.sb.rpc(`crew_task_act`,{p_task:a.task,p_action:a.action,p_note:a.note??null}).then(r=>r.error?r:r.data?.ok?{}:{error:{message:r.data?.error??`Refused`}}),
  setNext:a=>P.sb.from(`crew_tasks`).update({next_actor:a.user,updated_by:P.user.id,updated_at:new Date().toISOString()}).eq(`id`,a.task).select(`id`).then(r=>r.error?r:r.data?.length?{}:{error:{message:`Only a lead can do that`}}),
  assign:a=>P.sb.from(`crew_tasks`).update({owner_user:a.user,updated_by:P.user.id,updated_at:new Date().toISOString()}).eq(`id`,a.task).select(`id`).then(r=>r.error?r:r.data?.length?{}:{error:{message:`Only a lead can do that`}}),
  caseEvent:a=>P.sb.from(`crew_case_events`).insert({show_id:a.show,case_key:a.key,case_label:a.label,state:a.state,destination:a.dest,recorded_by:P.user.id,idempotency_key:a.idem}).then(r=>r.error?.code===`23505`?{}:r),
  ack:a=>P.sb.from(`crew_update_acks`).insert({update_id:a.update,user_id:P.user.id}).then(r=>r.error?.code===`23505`?{}:r),
  notice:a=>P.sb.from(`crew_updates`).insert({show_id:a.show,local_key:a.idem,kind:a.ack?`call`:`notice`,summary:a.title,detail:`From ${a.from}`,dept:a.dept===`all`?null:a.dept,ack_required:!!a.ack,created_by:P.user.id,ref:{tab:`today`}}).then(r=>r.error?.code===`23505`?{}:r),
  report:a=>P.sb.rpc(`crew_report`,{p_show:a.show,p_kind:a.kind,p_target:a.target,p_description:a.text,p_seen:a.seen}).then(r=>r.error?r:r.data?.ok?{}:{error:{message:r.data?.error??`Refused`}}),
  newTask:a=>P.sb.from(`crew_tasks`).insert({show_id:a.show,local_key:a.idem,title:a.title,dept:a.dept,owner_user:a.owner||null,location:a.loc||null,due_local:a.due||null,stage:a.stage,prereq:a.needs??[],plan_ref:a.plan??{},updated_by:P.user.id}).then(r=>r.error?.code===`23505`?{}:r),
  invite:a=>P.sb.from(`crew_invites`).insert({show_id:a.show,email:a.email,dept:a.dept,is_crew_lead:!!a.lead,display_name:a.name||null,phone:a.phone||null,invited_by:P.user.id}).then(r=>r.error?.code===`23505`?{error:{message:`${a.email} is already invited`}}:r)};
function glQ(label,op,args){let id=crypto.randomUUID();P.q.push({id,label,op,args:{show:P.show.id,...args,idem:id},at:Date.now()});glLS(`gl.crew.q.${P.show.id}`,P.q);
  OCXV.toast=navigator.onLine?`Sending · ${label} (not synced yet)`:`Offline · ${label} is PENDING and will send when you’re back online`;ocxvRender();glFlush()}
async function glFlush(){if(P.flushing||!navigator.onLine||!P.q.length||!P.show)return;P.flushing=!0;let did=0,last=``;
  while(P.q.length){let it=P.q[0],res;try{res=await GLOPS[it.op](it.args)}catch(e){res={error:e}}
    if(res?.error&&glNet(res.error))break;P.q.shift();glLS(`gl.crew.q.${P.show.id}`,P.q);
    if(res?.error){await glRefresh();glToast(`Not saved: ${it.label} · ${res.error.message??res.error}`);continue}did++;last=it.label}
  P.flushing=!1;if(did){await glRefresh();glToast(`Synced ${glHH(new Date())} · ${did>1?`${did} changes`:last}`)}else ocxvRender()}
window.addEventListener(`online`,()=>{glFlush();P.show&&glRefresh()});
function glRemote(){return{file:null,me:null,
  act:(f,me,t,act,note)=>{if(act===`next`)return glQ(`${t.title}: next to act`,`setNext`,{task:t.id,user:note||null});if(act===`assign`)return glQ(`Assign ${t.title}`,`assign`,{task:t.id,user:note||null});glQ(`${{start:`Start`,block:`Block`,resume:`Resume`,done:`Complete`}[act]} ${t.title}`,`act`,{task:t.id,action:act===`done`?`complete`:act,note})},
  caseSet:(f,me,k,st)=>glQ(`${k.label} ${st}`,`caseEvent`,{key:k.id,label:k.label,state:st,dest:k.dest}),
  ack:(f,u,me)=>glQ(`Confirm: ${u.title}`,`ack`,{update:u.id}),
  notice:(f,me,n)=>glQ(`Notice: ${n.title}`,`notice`,{title:n.title,dept:n.dept,ack:n.ack,from:me.name}),
  report:(f,me,r)=>glQ(`Report ${r.kind}: ${r.target}`,`report`,{kind:r.kind,target:r.target,text:r.text,seen:r.seen}),
  newTask:(f,me,t)=>glQ(`New task: ${t.title}`,`newTask`,t),
  html:async issue=>{let k=issue?.key;if(P.html[k])return P.html[k];let c=glLS(`gl.crew.html.${k}`);if(c)return P.html[k]=c;
    try{let r=await P.sb.from(`crew_plan_issues`).select(`html`).eq(`show_id`,P.show.id).eq(`issue_n`,issue.n).maybeSingle();if(r.error||!r.data?.html)return null;P.html[k]=r.data.html;try{localStorage.setItem(`gl.crew.html.${k}`,JSON.stringify(r.data.html))}catch{}return r.data.html}catch{return null}},
  refresh:m=>{glFlush();glRefresh(m)},
  pending:()=>P.q,
  statusText:()=>!navigator.onLine?`Offline · cached ${glHH(P.cachedAt)}`:P.err?`Server unreachable · cached ${glHH(P.cachedAt)}`:`${P.live?`Live`:`Synced`} · ${glHH(P.syncedAt)}`,
  offlineText:()=>`Offline. Showing the copy saved on this phone at ${glHH(P.cachedAt)}: issued plans, tasks, truck and updates. Changes wait as PENDING and send when you’re back online. Drawings open only if you viewed them before.`,
  moreCards:(m,f,me)=>{let lead=P.show.role===`lead`;
    P.q.length&&m.appendChild(ocxvH(`div`,{class:`ocxv-card warn`},ocxvH(`p`,{class:`ocxv-cap`,style:`color:#ffc53d`,text:`Pending · not synced yet`}),P.q.map(x=>ocxvH(`span`,{text:`${glHH(x.at)} · ${x.label}`})),ocxvH(`button`,{class:`ocxv-b`,onclick:()=>glFlush()},`Send now`)));
    m.appendChild(ocxvH(`div`,{class:`ocxv-card`},ocxvH(`p`,{class:`ocxv-cap`,text:`Signed in`}),ocxvH(`b`,{text:P.user.email}),ocxvH(`span`,{class:`ocxv-dim`,text:`${me.name} · ${me.dept} · ${P.show.role.replace(`_`,` `)} on ${P.show.name}`}),
      ocxvH(`div`,{class:`ocxv-grid2`},P.shows.length>1?ocxvH(`button`,{class:`ocxv-b`,onclick:()=>{P.forcePick=!0;P.show=null;OCXV.remote=null;glShows()}},`Switch show`):null,ocxvH(`button`,{class:`ocxv-b`,onclick:glSignOut},`Sign out`))));
    if(!lead)return;let inv=P.rows?.invites??[],em=ocxvH(`input`,{class:`ocxv-in`,type:`email`,placeholder:`crew@email`,"aria-label":`Crew email`}),nm=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Name`,"aria-label":`Name`}),dp=ocxvH(`input`,{class:`ocxv-in`,placeholder:`Department, e.g. LED`,"aria-label":`Department`,list:`glc-depts`}),ph=ocxvH(`input`,{class:`ocxv-in`,type:`tel`,placeholder:`Phone (optional)`,"aria-label":`Phone`}),cl=ocxvH(`input`,{type:`checkbox`,id:`glc-cl`});
    m.appendChild(ocxvH(`details`,{class:`ocxv-card`},ocxvH(`summary`,{style:`min-height:40px;cursor:pointer;font-weight:600`,text:`Crew list · ${inv.length} invited (lead)`}),ocxvH(`div`,{style:`display:flex;flex-direction:column;gap:8px;margin-top:6px`},
      inv.map(i=>ocxvH(`div`,{class:`ocxv-row`},ocxvH(`span`,{class:`g`,text:`${i.display_name||i.email} · ${i.dept}${i.is_crew_lead?` · crew lead`:``}`}),ocxvH(`span`,{class:`ocxv-st ${i.accepted_at?`ok`:``}`,text:i.accepted_at?`SIGNED IN`:`INVITED`}))),
      ocxvH(`datalist`,{id:`glc-depts`},[`LED`,`Cameras`,`Video`,`Racks`,`Power`].map(d=>ocxvH(`option`,{value:d}))),em,nm,dp,ph,ocxvH(`label`,{for:`glc-cl`,class:`ocxv-row`,style:`min-height:44px`},cl,`Crew lead for the department`),
      ocxvH(`button`,{class:`ocxv-b p`,onclick:()=>{if(!/^[^@\s]+@[^@\s]+$/.test(em.value.trim())||!dp.value.trim()){glToast(`Add an email and a department.`);return}glQ(`Invite ${em.value.trim()}`,`invite`,{email:em.value.trim(),name:nm.value.trim(),dept:dp.value.trim(),lead:cl.checked,phone:ph.value.trim()})}},`Invite to crew`),
      ocxvH(`span`,{class:`ocxv-dim`,text:`They sign in here with that email. Until they do, they see nothing about this show.`}))));
    m.appendChild(ocxvH(`a`,{class:`ocxv-b`,href:`./`,style:`width:100%`},`Open GENLOCK planning`))}}}
/* ---------- boot ---------- */
async function glBoot(){if(!document.getElementById(`ocxv-css`)){let st=document.createElement(`style`);st.id=`ocxv-css`;st.textContent=OCXV_CSS;document.head.appendChild(st)}if(!window.supabase){$(`glc`).textContent=`Couldn’t load sign-in. Check the connection and reload.`;return}
  P.sb=window.supabase.createClient(GLC.url,GLC.key,{auth:{persistSession:!0,detectSessionInUrl:!0,flowType:`implicit`}});
  let s=await P.sb.auth.getSession();P.user=s.data.session?.user??null;
  P.sb.auth.onAuthStateChange((ev,sess)=>{let u=sess?.user??null;if((u?.id)!==(P.user?.id)){P.user=u;u?glShows():glSignIn()}});
  P.user?glShows():(navigator.onLine||!glLS(`gl.crew.last`)?glSignIn():glOffline())}
function glOffline(){let c=glLS(`gl.crew.last`);P.user={id:glLS(`gl.crew.uid`)??``,email:``};glOpen(c)}
window.addEventListener(`hashchange`,()=>{if(!/^#\/crew/.test(location.hash)&&P.show)location.hash=`#/crew`});
document.readyState===`loading`?document.addEventListener(`DOMContentLoaded`,glBoot):glBoot();
