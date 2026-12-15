/* Screens › Cabling: Power and data report (the Pixel & Patch calculations), injected by tools/apply-ui.mjs.
   Reads the derived screen (d) only; the report's own choices (planning basis, frame rate, bit depth, headroom,
   fibre type) are kept per screen in this browser and never change the show file. */
function OcPPReport({d,side}){let w=d?.wall,id=w?.id??`none`,K=k=>`oc.pp.${k}.${id}`,get=(k,v)=>{try{let x=localStorage.getItem(K(k));return x==null?v:JSON.parse(x)}catch{return v}};
 let[st,setSt]=_a.useState(()=>({basis:get(`basis`,`peak`),pct:get(`pct`,75),fps:get(`fps`,`60`),bits:get(`bits`,8),head:get(`head`,100),fibre:get(`fibre`,`duo`)}));
 let set=(k,v)=>{setSt(s=>({...s,[k]:v}));try{localStorage.setItem(K(k),JSON.stringify(v))}catch{}};
 if(!w||!d.tile)return null;
 try{return ocPPBody(d,side,st,set)}catch(e){console.error(`GENLOCK power and data report`,e);return null}}
function ocPPBody(d,side,st,set){let h=_a.createElement,w=d.wall,arr=x=>Array.isArray(x)?x:x&&typeof x===`object`?Object.values(x):[];
 let f1=n=>Number(n).toLocaleString(void 0,{minimumFractionDigits:1,maximumFractionDigits:1}),fi=n=>Math.round(Number(n)).toLocaleString(),pl=(n,s,p)=>`${n} ${n===1?s:p??s+`s`}`;
 let row=(key,label,value,sev,body)=>h(`details`,{key,className:`ocpp-row`},h(`summary`,null,h(`span`,{className:`ocpp-k`},label),h(`span`,{className:`ocpp-v`,"data-sev":sev||void 0},value)),h(`div`,{className:`ocpp-b`},body));
 let table=(head,rows)=>h(`table`,{className:`ocpp-t`},h(`thead`,null,h(`tr`,null,head.map(x=>h(`th`,{key:x},x)))),h(`tbody`,null,rows.map((r,i)=>h(`tr`,{key:i},r.map((c,j)=>h(`td`,{key:j},c))))));
 let seg=(opts,cur,k)=>opts.map(([v,t,dis])=>h(`button`,{key:v,type:`button`,"aria-pressed":cur===v,disabled:dis,onClick:()=>set(k,v)},t));
 let tip=(...p)=>h(OcTip,{label:`How this is worked out`,end:!0},...p.map((x,i)=>h(`p`,{key:i},x)));

 if(side===`power`){
  let V=+w.power?.volts||208,max=+d.tileWatts||+d.tile.w||0;if(!max)return null;
  let am=arr(d.tile.rows).map(r=>/(\d+(?:\.\d+)?)\s*W\s*avg/i.exec(String(r?.[1]??``))).find(Boolean),avg=am?+am[1]:null;
  let basis=st.basis===`avg`&&!avg?`peak`:st.basis,pct=Math.max(1,Math.min(100,+st.pct||100)),planW=basis===`avg`?avg:basis===`pct`?max*pct/100:max;
  let C=arr(w.power?.circuits).filter(c=>c?.length),delta=V===208,pair=[`A–B`,`B–C`,`C–A`],one=[`A`,`B`,`C`];
  let ck=C.map((c,i)=>({i,n:c.length,pA:c.length*planW/V,kA:c.length*max/V,ph:i%3}));
  let legs=key=>{if(!delta){let L=[0,0,0];ck.forEach(x=>L[x.ph]+=x[key]);return L}let ang=[30,-90,150].map(a=>a*Math.PI/180),I=[[0,0],[0,0],[0,0]];ck.forEach(x=>{I[x.ph][0]+=x[key]*Math.cos(ang[x.ph]);I[x.ph][1]+=x[key]*Math.sin(ang[x.ph])});let dd=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);return[dd(I[0],I[2]),dd(I[1],I[0]),dd(I[2],I[1])]};
  let LP=legs(`pA`),LK=legs(`kA`),la=(LP[0]+LP[1]+LP[2])/3,imb=la>0?(Math.max(...LP)-Math.min(...LP))/la:0;
  let planTot=(d.tiles||0)*planW,safeW=planTot*1.2,V3=V===230?400:208,aph=safeW/(Math.sqrt(3)*V3*.95);
  let disc=[60,100,200,400,600,800].find(r=>aph<=r*.8),cee=[16,32,63,125].find(a=>aph<=a),feed=cee?`CEE ${cee} A 3-phase`:aph<=400?`Powerlock 400 A`:`several Powerlock 400 A feeds`;
  let safeA=(+w.power?.breakerAmps||20)*.8,peakCk=Math.max(0,...ck.map(x=>x.kA)),hot=ck.filter(x=>x.kA>safeA+1e-6);
  let socas=arr(d.homeruns).map(r=>{let[a,b]=r.circuits??[1,0],xs=ck.slice(a-1,b);return{hr:r.hr,port:r.port||`Not patched`,used:xs.length,spare:Math.max(0,6-xs.length),tiles:r.tiles,pA:xs.reduce((s,x)=>s+x.pA,0),peak:Math.max(0,...xs.map(x=>x.kA))}});
  let spare=socas.reduce((s,x)=>s+x.spare,0),pj=Math.max(0,(d.tiles||0)-C.length);
  return h(`section`,{className:`ocpp`,"aria-label":`Power report`},
   h(`h3`,{className:`ocpp-h`},`Power report`,h(`small`,null,`Pixel & Patch`),tip(`Same working as Pixel & Patch, on this screen's circuits as GENLOCK has them.`,`Circuits rotate through the phases in Socapex order (6 per run). ${delta?`At 208 V each circuit sits across two phases (A–B, B–C, C–A), so leg current is the phasor sum.`:`Each circuit is phase to neutral.`}`,`Service: planned load plus 20 % headroom, divided by √3 × ${V3} V × 0.95. The disconnect is the smallest size that stays at or under 80 %.`)),
   h(`div`,{className:`ocpp-seg`,role:`group`,"aria-label":`Plan power at`},h(`span`,null,`Plan at`),seg([[`peak`,`Peak ${fi(max)} W`],[`avg`,avg?`Average ${fi(avg)} W`:`Average · not listed`,!avg],[`pct`,`% of peak`]],basis,`basis`),basis===`pct`&&h(`input`,{type:`number`,min:1,max:100,step:5,value:pct,"aria-label":`Percent of peak`,style:{width:64},onChange:e=>set(`pct`,+e.target.value)})),
   row(`ph`,`Phase balance`,`${one.map((l,i)=>`${l} ${f1(LP[i])}`).join(` · `)} A · ${Math.round(imb*100)} % imbalance`,imb>.1?`warn`:null,[
    table([`Leg`,`Planned A`,`Peak A`],one.map((l,i)=>[l,f1(LP[i]),f1(LK[i])])),
    h(`p`,{key:`c`,className:`ocpp-note`},ck.map(x=>`C${x.i+1} ${(delta?pair:one)[x.ph]}`).join(` · `)),
    imb>.1&&h(`p`,{key:`w`,className:`ocpp-note`},`More than 10 % between legs. Moving a short circuit to the lightest leg evens it out.`)]),
   row(`sv`,`Service`,`${f1(aph)} A per phase → ${disc?`${disc} A`:`over 800 A`} disconnect · ${feed}`,disc?null:`fail`,[
    table([``,`kW`],[[`Planned load`,f1(planTot/1000)],[`Peak load`,f1((d.tiles||0)*max/1000)],[`With 20 % headroom`,f1(safeW/1000)]])]),
   row(`so`,`Socapex runs`,`${pl(socas.length,`run`)} · ${pl(spare,`spare circuit`)} · heaviest circuit ${f1(peakCk)} A of ${f1(safeA)} A`,hot.length?`fail`:null,[
    table([`Run`,`Distro`,`Used`,`Spare`,`Plan A`,`Peak ckt`],socas.map(x=>[x.hr,x.port.replace(/^Soca /i,``),x.used,x.spare,f1(x.pA),f1(x.peak)])),
    hot.length>0&&h(`p`,{key:`h`,className:`ocpp-note`},`${pl(hot.length,`circuit`)} over ${f1(safeA)} A at peak: ${hot.map(x=>`C${x.i+1}`).join(`, `)}.`)]),
   row(`pj`,`Power jumpers`,`${fi(pj)} tile-to-tile links`,null,[h(`p`,{key:`p`,className:`ocpp-note`},`${fi(d.tiles||0)} tiles on ${pl(C.length,`circuit`)}: every tile after the first on a circuit takes one jumper.`)]))}

 let fpsMap={"23.98":24000/1001,"24":24,"25":25,"29.97":30000/1001,"30":30,"50":50,"59.94":60000/1001,"60":60,"100":100,"119.88":120000/1001,"120":120};
 let fps=fpsMap[st.fps]??60,bits=+st.bits||8,bitF=({8:1,10:.75,12:.5})[bits]??1,head=Math.max(10,Math.min(100,+st.head||100));
 let cap=+w.data?.pxPerPort||525000,capPort=Math.floor(cap*(60/fps)*bitF),capEff=Math.floor(capPort*head/100),tp=+d.tilePx||0,per=tp?Math.floor(capEff/tp):0;
 let runsL=Object.values(d.manual??{}).map(a=>a?.length??0),longest=runsL.length?Math.max(...runsL):+d.tilesPerPort||0,over=per>0&&longest>per;
 let back=Object.keys(d.backup??{}).length,links=arr(w.data?.fibre).filter(Boolean).length||d.xds||0;
 let FT={duo:[`opticalCON DUO`,1,2],tac4:[`Tactical 4-strand`,2,4],tac12:[`Tactical 12-strand`,6,12]},ft=FT[st.fibre]?st.fibre:`duo`,[fl,perC,strands]=FT[ft],cables=Math.ceil(links/perC),used=links*2,have=cables*strands;
 let dj=Math.max(0,(d.tiles||0)-(d.runs||0));
 return h(`section`,{className:`ocpp`,"aria-label":`Data report`},
  h(`h3`,{className:`ocpp-h`},`Data report`,h(`small`,null,`Pixel & Patch`),tip(`Port capacity is the processor's pixels per port at 60 Hz, 8-bit (${fi(cap)} here), scaled by frame rate (60 ÷ fps) and bit depth (10-bit × 0.75, 12-bit × 0.5), then by headroom.`,`Fibre: each XD link takes two strands. DUO carries one link per cable, 4-strand tactical two, 12-strand tactical six.`)),
  h(`div`,{className:`ocpp-seg`},h(`label`,null,`Frame rate `,h(`select`,{value:st.fps,onChange:e=>set(`fps`,e.target.value)},Object.keys(fpsMap).map(k=>h(`option`,{key:k,value:k},k)))),h(`label`,null,`Bit depth `,h(`select`,{value:bits,onChange:e=>set(`bits`,+e.target.value)},[8,10,12].map(b=>h(`option`,{key:b,value:b},`${b}-bit`)))),h(`label`,null,`Headroom `,h(`input`,{type:`number`,min:10,max:100,step:5,value:head,style:{width:60},onChange:e=>set(`head`,+e.target.value)}),` %`)),
  row(`pc`,`Port capacity`,`${fi(capEff)} px per port → ${per} tiles · longest run ${longest}${over?` · too long`:``}`,over?`fail`:null,[
   table([``,`Pixels`],[[`Port at 60 Hz 8-bit`,fi(cap)],[`At ${st.fps} Hz ${bits}-bit`,fi(capPort)],[`With ${head} % headroom`,fi(capEff)],[`One tile`,fi(tp)]]),
   over&&h(`p`,{key:`o`,className:`ocpp-note`},`The longest run has ${longest} tiles; at these settings a port carries ${per}. Shorten the runs in the data map, or drop the frame rate or bit depth.`)]),
  row(`pr`,`Ports and processors`,`${pl(d.runs||0,`run`)}${back?` + ${back} backup`:``} · ${pl(d.xds||0,`XD`)} · ${pl(d.processors||0,`processor`)}${d.procBackup?` (with backup)`:``}`,null,[
   table([``,`Count`],[[`Main ports`,d.runs||0],[`Backup ports`,back],[`XD boxes`,d.xds||0],[`Processors`,d.processors||0]])]),
  h(`div`,{className:`ocpp-seg`,role:`group`,"aria-label":`Fibre`},h(`span`,null,`Fibre`),seg([[`duo`,`DUO`],[`tac4`,`Tac 4`],[`tac12`,`Tac 12`]],ft,`fibre`)),
  row(`fb`,`Fibre plan`,`${pl(links,`link`)} · ${pl(cables,`${fl} cable`)} · ${used} of ${have} strands used`,have<used?`fail`:null,[
   table([``,`Count`],[[`XD links`,links],[`Cables`,cables],[`Strands used`,used],[`Spare strands`,Math.max(0,have-used)]])]),
  row(`js`,`Jumpers and spares`,`${fi(dj)} data jumpers · ${pl(d.spares||0,`spare tile`)}`,null,[h(`p`,{key:`p`,className:`ocpp-note`},`${fi(d.tiles||0)} tiles on ${pl(d.runs||0,`run`)}: every tile after the first on a run takes one jumper. Spares: ${d.spares||0} × ${d.tileName||`tile`}.`)]))}
