/* Rack builder 3D: the cables that leave each rack. Injected by tools/apply-ui.mjs.
   Scene units are inches in the Rack builder's own space (x along the row, +y the rack front, z up).
   Every cable climbs or drops inside the rear rails to the strain-relief bar 2 RU from the top of its
   rack. Cables to another rack stay at strain-relief height between the racks. Cables to anything else
   (screens, cameras, distro…) drop to the floor behind the rack and run along the floor to a tag for
   their loom or destination. Any stretch hidden behind a rack is drawn dashed. */
function OcRackCables({cam:o,racks:R,note}){let h=_a.createElement,f=O(e=>e.file);
 let L=_a.useMemo(()=>{try{let at=new Map,box=[],rear=-(zW.depth/2)-1.5,out=rear-3;
  for(let{rack,index}of R){let s=Sne(rack,index);box.push({x0:s.x-s.w/2,x1:s.x+s.w/2,y0:-s.d/2,y1:s.d/2,z0:0,z1:s.h})}
  for(let{rack,units,index}of R){let zs=zW.base+(Math.max(2,+rack.ru||2)-2)*V_+V_/2,s=Sne(rack,index);
   for(let u of units){if(u.kind!==`device`)continue;let b=Cne(u,index).box,z=b.z+b.h/2;
    at.set(u.id,{rack,index,zs,cx:s.x,w:s.w,p:[b.x,u.side===`front`?b.y-b.d/2:b.y+b.d/2,z],r:[b.x,rear,z],s:[b.x,rear,zs],o:[b.x,out,zs]})}}
  let groups=new Map,inter=new Map;
  for(let c of Object.values(f.cables??{})){let sp=f.ports?.[c.source_port_id],dp=f.ports?.[c.destination_port_id],A=sp&&at.get(sp.deviceId),Bq=dp&&at.get(dp.deviceId);if(!A&&!Bq)continue;
   if(A&&Bq){if(A.rack.id===Bq.rack.id)continue;let k=[sp.deviceId,dp.deviceId].sort().join(`|`),x=inter.get(k);x?x.n++:inter.set(k,{k,a:A,b:Bq,n:1,col:c.cable_color_hex||null});continue}
   let ins=A||Bq,far=A?dp:sp,d=far?f.devices?.[far.deviceId]:null,key=c.loom||(d?`${d.zone?d.zone.toUpperCase()+` · `:``}${d.label}`:`Far end not patched`),g=groups.get(key);
   g||groups.set(key,g={key,loom:!!c.loom,n:0,col:c.cable_color_hex||null,dests:new Set,from:new Map});g.n++;d&&g.dests.add(d.label);let fk=A?sp.deviceId:dp.deviceId;g.from.set(fk,{s:ins,n:(g.from.get(fk)?.n??0)+1})}
  return{box,rear,out,G:[...groups.values()].sort((a,b)=>b.n-a.n||a.key.localeCompare(b.key)),I:[...inter.values()]}}catch(e){console.error(`rack cables 3D`,e);return null}},[f,R]);
 if(!L)return null;let total=L.G.reduce((a,g)=>a+g.n,0)+L.I.reduce((a,x)=>a+x.n,0);if(!total)return null;
 /* hidden test: walk from the point toward the camera; if that ray passes through a rack, a rack is in front of it */
 let C=o.c??[0,0,1],cl=Math.hypot(...C)||1,v=C.map(x=>x/cl),hid=P=>L.box.some(B=>{let t0=.6,t1=1e6;for(let k=0;k<3;k++){let lo=[B.x0,B.y0,B.z0][k],hi=[B.x1,B.y1,B.z1][k];if(Math.abs(v[k])<1e-9){if(P[k]<lo||P[k]>hi)return!1;continue}let a=(lo-P[k])/v[k],b=(hi-P[k])/v[k];if(a>b)[a,b]=[b,a];t0=Math.max(t0,a);t1=Math.min(t1,b);if(t0>t1)return!1}return!0});
 /* split a polyline into visible (solid) and hidden (dashed) runs */
 let runs=pts=>{let seg=[],cur=null;for(let i=0;i<pts.length-1;i++){let a=pts[i],b=pts[i+1],len=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),n=Math.max(1,Math.ceil(len/1.5));for(let j=0;j<n;j++){let t0=j/n,t1=(j+1)/n,p0=a.map((x,k)=>x+(b[k]-x)*t0),p1=a.map((x,k)=>x+(b[k]-x)*t1),m=p0.map((x,k)=>(x+p1[k])/2),hd=hid(m);if(!cur||cur.hd!==hd){cur={hd,p:[p0]};seg.push(cur)}cur.p.push(p1)}}return seg.map(r=>({hd:r.hd,d:ng(o,r.p)}))};
 let w=k=>Math.min(4.5,1.4+k*.45),draw=(key,pts,col,k)=>runs(pts).map((r,i)=>h(`path`,{key:key+i,d:r.d,fill:`none`,stroke:col,strokeWidth:w(k),strokeOpacity:r.hd?.55:.9,strokeDasharray:r.hd?`5 4`:void 0,strokeLinejoin:`round`,strokeLinecap:`round`}));
 let x0=OcBX(0)-26,x1=OcBX(Math.max(0,R.length-1))+26,ty=L.out-40,n=L.G.length,T=L.G.map((g,i)=>({...g,pt:[n===1?(x0+x1)/2:x0+(x1-x0)*i/(n-1),ty-(i%3)*12,0]}));
 let bars=R.map(({rack,index})=>{let s=Sne(rack,index),zs=zW.base+(Math.max(2,+rack.ru||2)-2)*V_+V_/2;return draw(`bar`+rack.id,[[s.x-s.w/2+1.5,L.rear,zs],[s.x+s.w/2-1.5,L.rear,zs]],`#9AA6B2`,4)});
 return h(`g`,{pointerEvents:`none`,role:`img`,"aria-label":`External cables: ${total} leave the racks at the strain relief 2 RU from the top${L.G.length?`, to ${L.G.map(g=>g.key).join(`, `)}`:``}`},
  bars,
  L.I.map(x=>draw(x.k,[x.a.p,x.a.r,x.a.s,x.a.o,x.b.o,x.b.s,x.b.r,x.b.p],x.col||`#A47BFF`,x.n)),
  T.map(g=>[...g.from.values()].map(({s,n},i)=>draw(g.key+`|`+i,[s.p,s.r,s.s,s.o,[s.o[0],s.o[1],0],[s.o[0],g.pt[1],0],g.pt],g.col||`#7FD6CF`,n))),
  T.map(g=>{let[x,y]=o.P(...g.pt),ds=[...g.dests];return h(`g`,{key:`t`+g.key,pointerEvents:`auto`},h(`title`,null,`${g.key} · ${g.n} cable${g.n===1?``:`s`}${ds.length?` → ${ds.join(`, `)}`:``}`),h(`circle`,{cx:x,cy:y,r:5,fill:g.col||`#7FD6CF`,stroke:`#0B0E13`,strokeWidth:2}),
   h(`text`,{x:x,y:y-10,textAnchor:`middle`,fill:`#E7ECF2`,fontSize:11.5,fontWeight:600,style:{paintOrder:`stroke`,stroke:`#0B0E13`,strokeWidth:4}},`${g.key} · ${g.n}`))}),
  h(`text`,{x:14,y:74,className:note},`EXTERNAL CABLES · ${total} · STRAIN RELIEF 2 RU FROM THE TOP · DASHED WHERE A RACK HIDES THEM`))}
