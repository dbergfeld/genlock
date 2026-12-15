/* Venue 3D: realistic models for screens, racks, rack-mounted boxes, cameras, FOH, video world and stage deck.
   Injected by tools/apply-ui.mjs. Units are feet, z up, the piece's own group already placed and rotated. */

/* LED face: lit content in the screen's hue under a pixel grid, with dark seams between cabinets */
function ocR3LedContent(g,W,H,c1,c2){
 let bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,`#05070a`);bg.addColorStop(.55,c2);bg.addColorStop(1,`#030405`);g.fillStyle=bg;g.fillRect(0,0,W,H);
 let r=g.createRadialGradient(W*.5,H*.38,0,W*.5,H*.38,Math.max(W,H)*.55);r.addColorStop(0,c1);r.addColorStop(.45,c2+`cc`);r.addColorStop(1,`rgba(0,0,0,0)`);g.globalAlpha=.9;g.fillStyle=r;g.fillRect(0,0,W,H);
 g.globalAlpha=.22;g.fillStyle=`#ffffff`;for(let i=0;i<5;i++){let x=W*(.12+i*.19);g.beginPath();g.moveTo(x-W*.02,H);g.lineTo(x+W*.02,H);g.lineTo(x+W*.07,0);g.lineTo(x-W*.07,0);g.closePath();g.fill()}
 g.globalAlpha=1;g.fillStyle=`rgba(0,0,0,.42)`;for(let x=0;x<W;x+=4)g.fillRect(x,0,1.4,H);for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.4)}
function ocR3LedFace(g,W,H,c1,c2,hs,u,cols){ocR3LedContent(g,W,H,c1,c2);
 let y=0;g.strokeStyle=`rgba(0,0,0,.85)`;g.lineWidth=1.6;hs.forEach(hh=>{for(let i=0;i<cols;i++)g.strokeRect(i*u+.8,y+.8,u-1.6,hh-1.6);y+=hh})}
/* mixed tile sizes: the same content, only inside the cabinets that are there */
function ocR3LedFaceCells(g,W,H,c1,c2,rects){g.save();g.beginPath();for(let[a,b,w,h]of rects)g.rect(a,b,w,h);g.clip();ocR3LedContent(g,W,H,c1,c2);g.restore();
 g.strokeStyle=`rgba(0,0,0,.85)`;g.lineWidth=1.6;for(let[a,b,w,h]of rects)g.strokeRect(a+.8,b+.8,w-1.6,h-1.6)}

function ocR3Emit(K,key,color,intensity){return K[key]??=K.M({color:0x050608,emissive:color,emissiveIntensity:intensity??.9,roughness:.4})}

/* a stick between two points (tripod legs, rails) */
function ocR3Stick(K,G,mat,a,b,r){let T=K.T,v=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length();if(L<1e-4)return;let g=new T.CylinderGeometry(r,r,L,10),o=new T.Mesh(g,mat);o.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());o.castShadow=!0;G.add(o)}

/* a rack from the show's Rack builder: case shell, rails and every unit at its RU, in feet */
function ocR3VenueRack(K,file,p){
 let T=K.T,m=K.mats,rack=p.rackId&&file.racks?.[p.rackId];
 if(!rack)return p.deviceId?ocR3VenueBox(K,file,p):null;
 try{typeof YW===`function`&&YW()}catch(e){}
 let prev=OcBB.r,units=[],s;OcBB.r=[rack];
 try{units=k_(file,rack.id);s=Sne(rack,0)}catch(e){OcBB.r=prev;console.error(`GENLOCK venue rack model`,e);return null}
 let P=K.Parts(),x=0,y=0,w=s.w,d=s.d,h=s.h,e=1.1,t=.8,led=ocR3Emit(K,`ocLedG`,0x33ff88,1.2),ledA=ocR3Emit(K,`ocLedA`,0xffb020,1.1),scr=ocR3Emit(K,`ocScr`,0x2b6fb3,.75);
 P.box(w,d,t,m.abs,x,y,t/2);P.box(w,d,t,m.abs,x,y,h-t/2);for(let sx of[-1,1])P.box(t,d,h,m.abs,x+sx*(w-t)/2,y,h/2);
 for(let sx of[-1,1])for(let sy of[-1,1])P.box(e,e,h,m.alu,x+sx*(w-e)/2,y+sy*(d-e)/2,h/2);
 for(let zz of[e/2,h-e/2]){for(let sy of[-1,1])P.box(w,e,e,m.alu,x,y+sy*(d-e)/2,zz);for(let sx of[-1,1])P.box(e,d,e,m.alu,x+sx*(w-e)/2,y,zz)}
 for(let sx of[-1,1])for(let sy of[-1,1])for(let zz of[.8,h-.8])P.ball(1.2,m.steel,x+sx*(w/2-.6),y+sy*(d/2-.6),zz);
 for(let sx of[-1,1])for(let sy of[-1,1])P.box(.6,.25,h-2*t,m.zinc,x+sx*(w/2-t-.5),y+sy*(d/2-1.1),h/2);
 for(let sx of[-1,1]){P.box(.4,7.5,5,m.dark,x+sx*(w/2+.02),y,h*.6);P.box(.2,6.7,4.2,m.zinc,x+sx*(w/2+.16),y,h*.6)}
  for(let u of units){let b;try{b=Cne(u,0).box}catch{continue}let fy=-(b.y+(u.side===`front`?1:-1)*b.d/2),dir=u.side===`front`?-1:1;
  if(u.kind===`panel`){P.box(b.w,.3,b.h,m.body,b.x,fy-dir*.15,b.z+b.h/2);let n=Math.max(4,Math.min(16,Math.round(b.w/1.1)));for(let i=0;i<n;i++)P.cyl(.32,.25,m.zinc,b.x-b.w/2+(i+.5)*b.w/n,fy+dir*.12,b.z+b.h/2,`y`);continue}
  P.box(b.w,b.d,b.h,m.body,b.x,-b.y,b.z+b.h/2);P.box(b.w+.9,.14,b.h,m.dark,b.x,fy,b.z+b.h/2);
  let face=fy+dir*.09;for(let sx of[-1,1])P.box(.35,.25,Math.min(b.h*.7,3.5),m.zinc,b.x+sx*(b.w/2-.6),face+dir*.12,b.z+b.h/2);
  let nm=`${u.name??``} ${u.label??``}`;
  if(b.h>=3.4&&/monitor|lilliput|display|multiview|preview/i.test(nm))P.box(b.w*.7,.05,b.h*.75,scr,b.x,face+dir*.03,b.z+b.h/2);
  else{P.box(.22,.06,.22,led,b.x-b.w/2+1.6,face+dir*.03,b.z+b.h*.7);P.box(.22,.06,.22,/backup|ups|distro|power/i.test(nm)?ledA:led,b.x-b.w/2+2.1,face+dir*.03,b.z+b.h*.7);
   b.h>=3.4&&P.box(b.w*.32,.05,b.h*.38,m.dark,b.x+b.w*.18,face+dir*.03,b.z+b.h/2)}}
 OcBB.r=prev;let g=P.group();g.scale.setScalar(1/12);g.position.z=p.z??0;return g}

/* a device placed on its own (XD box on a screen, small processor): case with handles and status lights */
function ocR3VenueBox(K,file,p){let m=K.mats,P=K.Parts(),w=p.w,d=p.d,h=p.h,z=p.z??0,led=ocR3Emit(K,`ocLedG`,0x33ff88,1.2),nm=`${p.name??``}`;
 P.box(w,d,h,m.body,0,0,z+h/2);P.box(w*1.04,d*.06,h*1.02,m.dark,0,-d/2,z+h/2);
 for(let i=1;i<8;i++)P.box(.015,.02,h*.6,m.zinc,-w*.4+i*w*.06,-d/2-.03,z+h/2);
 P.box(.05,.02,.05,led,w*.28,-d/2-.03,z+h*.72);P.box(.05,.02,.05,/backup/i.test(nm)?ocR3Emit(K,`ocLedA`,0xffb020,1.1):led,w*.36,-d/2-.03,z+h*.72);
 for(let sx of[-1,1])P.cyl(.035,h*.7,m.zinc,sx*w*.47,-d/2-.06,z+h/2,`z`);
 P.box(w*.9,d*.9,.04,m.zinc,0,0,z+h+.02);
 return P.group()}

/* camera position: platform if raised, tripod, fluid head, body, lens and viewfinder; the lens points at the stage */
function ocR3VenueCam(K,p){let T=K.T,m=K.mats,G=new T.Group,P=K.Parts(),w=p.w,d=p.d,h=Math.max(0,p.h??0),z=p.z??0,top=z+h;
 if(h>.3){P.box(w,d,h,m.tube,0,0,z+h/2);P.box(w+.2,d+.2,.12,m.dark,0,0,top+.06)}
 let hh=4.4,spread=1.5,legs=[0,120,240].map(a=>[Math.sin(a*Math.PI/180)*spread,-Math.cos(a*Math.PI/180)*spread,top]);
 for(let L of legs){ocR3Stick(K,G,m.alu,L,[0,0,top+hh-.4],.06);ocR3Stick(K,G,m.dark,L,[L[0]*.45,L[1]*.45,top+hh*.42],.03)}
 P.box(.5,.5,.4,m.tube,0,0,top+hh-.2);P.box(.7,.9,.35,m.dark,0,0,top+hh+.15);
 let cz=top+hh+.75;P.box(.85,1.7,.95,m.body,0,-.1,cz);P.box(.9,.15,1.0,m.dark,0,-.95,cz);
 P.cyl(.32,1.8,m.dark,0,1.6,cz-.05,`y`);P.cyl(.36,.25,m.zinc,0,2.45,cz-.05,`y`);P.cyl(.38,.08,ocR3Emit(K,`ocGlass`,0x16324a,.5),0,2.6,cz-.05,`y`);
 P.box(.7,.5,.5,m.body,-.2,-.55,cz+.72);P.box(.62,.04,.42,ocR3Emit(K,`ocScr`,0x2b6fb3,.75),-.2,-.82,cz+.72);
 for(let sx of[-1,1])ocR3Stick(K,G,m.tube,[sx*.3,-.4,top+hh+.1],[sx*.7,-2.6,top+hh-.4],.05);
 P.box(.12,.12,.12,ocR3Emit(K,`ocTally`,0xff3b30,1.3),.32,.7,cz+.55);
 G.add(P.group());return G}

/* FOH riser: skirted deck, front rail, consoles and monitors facing the stage */
function ocR3VenueFoh(K,p){let m=K.mats,P=K.Parts(),w=p.w,d=p.d,h=p.h??2,z=p.z??0,top=z+h,scr=ocR3Emit(K,`ocScr`,0x2b6fb3,.75),btn=ocR3Emit(K,`ocBtn`,0xffb020,.55);
 P.box(w,d,h,K.ocDeck??=K.M({color:0x111214,roughness:.85,metalness:.05}),0,0,z+h/2);P.box(w+.1,d+.1,h*.98,K.ocSkirt??=K.M({color:0x060607,roughness:1}),0,0,z+h/2-.05);
 for(let i=0;i<=Math.round(w/4);i++)P.cyl(.05,3.4,m.alu,-w/2+i*w/Math.round(w/4),d/2-.2,top+1.7,`z`);P.cyl(.06,w,m.alu,0,d/2-.2,top+3.4,`x`);
 let tables=Math.max(2,Math.round(w/9));
 for(let i=0;i<tables;i++){let tx=-w/2+(i+.5)*w/tables,tw=Math.min(7.5,w/tables-.8);P.box(tw,2.6,.15,m.cf,tx,1.2,top+2.5);for(let sx of[-1,1])for(let sy of[-1,1])P.cyl(.06,2.45,m.zinc,tx+sx*(tw/2-.3),1.2+sy*1.1,top+1.25,`z`);
  P.box(tw*.8,1.4,.35,m.body,tx,1,top+2.75);P.box(tw*.76,1.3,.02,m.dark,tx,1,top+2.94);for(let r=0;r<3;r++)P.box(tw*.6,.05,.02,btn,tx-tw*.06,.55+r*.3,top+2.96);P.box(tw*.14,.5,.02,scr,tx+tw*.3,1.15,top+2.96);
  for(let k=-1;k<=1;k++){P.box(1.9,.12,1.15,m.dark,tx+k*2.1,2.2,top+3.7);P.box(1.8,.03,1.05,scr,tx+k*2.1,2.13,top+3.7);P.box(.15,.15,.6,m.tube,tx+k*2.1,2.15,top+2.9)}}
 return P.group()}

/* video world: drape on three sides, carpet, tables with monitors and a multiviewer wall */
function ocR3VenueVw(K,T,p){let m=K.mats,P=K.Parts(),w=p.w,d=p.d,h=p.h,z=p.z??0,dr=K.drape??=K.M({color:0x0b0b0d,roughness:.95,side:T.DoubleSide}),scr=ocR3Emit(K,`ocScr`,0x2b6fb3,.75),mv=ocR3Emit(K,`ocMv`,0x3a8fd0,.6);
 P.box(w,d,.12,K.ocCarpet??=K.M({color:0x1a1c20,roughness:1}),0,0,z+.06);
 let pl=(x,y,len,ax)=>{for(let i=0;i<=Math.max(1,Math.round(len/8));i++){let t=-len/2+i*len/Math.max(1,Math.round(len/8));ax===`x`?P.cyl(.05,h,m.zinc,x+t,y,z+h/2,`z`):P.cyl(.05,h,m.zinc,x,y+t,z+h/2,`z`)}};
 for(let sx of[-1,1]){P.box(.2,d,h,dr,sx*w/2,0,z+h/2);pl(sx*w/2,0,d,`y`)}P.box(w,.2,h,dr,0,d/2,z+h/2);pl(0,d/2,w,`x`);P.cyl(.05,w,m.zinc,0,d/2,z+h,`x`);
 let tw=Math.min(8,w*.7);P.box(tw,2.5,.15,m.cf,0,d/2-2.2,z+2.5);for(let sx of[-1,1])for(let sy of[-1,1])P.cyl(.06,2.45,m.zinc,sx*(tw/2-.3),d/2-2.2+sy*1,z+1.25,`z`);
 for(let k=-1;k<=1;k++){P.box(2.2,.12,1.3,m.dark,k*2.4,d/2-1.3,z+3.4);P.box(2.1,.03,1.2,scr,k*2.4,d/2-1.37,z+3.4)}
 let mw=Math.min(w*.6,9);P.box(mw,.25,mw*.32,m.dark,0,d/2-.4,z+5.6);P.box(mw*.96,.03,mw*.29,mv,0,d/2-.55,z+5.6);
 for(let sx of[-1,1]){P.box(2.8,1.8,.12,m.cf,sx*(w/2-2),-d/4,z+2.5);P.box(1.8,.1,1.1,m.dark,sx*(w/2-2),-d/4+.6,z+3.3);P.box(1.7,.03,1,scr,sx*(w/2-2),-d/4+.54,z+3.3)}
 return P.group()}

/* stage deck: 4×8 platforms with seams, black skirt and legs at the front edge */
function ocR3VenueDeck(K,p){let m=K.mats,P=K.Parts(),w=p.w,d=p.d,h=p.h,z=p.z??0,top=z+h,deck=K.deck??=K.M({color:0x0c0d0f,roughness:.5,metalness:.2});
 P.box(w,d,.25,deck,0,0,top-.125);P.box(w+.05,d+.05,h-.25,K.ocSkirt??=K.M({color:0x060607,roughness:1}),0,0,z+(h-.25)/2);
 let seam=K.ocSeam??=K.M({color:0x020203,roughness:.8});for(let x=-w/2+8;x<w/2-.5;x+=8)P.box(.06,d,.02,seam,x,0,top+.01);for(let y=-d/2+4;y<d/2-.5;y+=4)P.box(w,.06,.02,seam,0,y,top+.01);
 P.box(w+.3,.3,.3,m.dark,0,-d/2,top+.05);
 for(let sx of[-1,1]){let sw=4,sx0=sx*(w/2-4);for(let i=0;i<Math.max(1,Math.round(h/.6));i++){let st=Math.max(1,Math.round(h/.6)),th=h/st;P.box(sw,1,th*(st-i),m.dark,sx0,-d/2-1.05*(i+.5)+0,z+th*(st-i)/2)}}
 return P.group()}
