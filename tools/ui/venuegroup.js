/* Venue: select several pieces, move them together, group them. Injected by tools/apply-ui.mjs.
   Ctrl/⌘- or Shift-click a piece adds it to the selection (or takes it out). Dragging any selected piece
   moves them all. Right-click a selected piece to group the selection; clicking any piece of a group
   selects the whole group, so the group moves as one. Groups are saved on the pieces (groupId). */
var OcMS=(()=>{let ids=new Set,subs=new Set,v=0,emit=()=>{v++;subs.forEach(f=>f())},pieces=()=>O.getState().file.venue?.pieces??[];
 let api={sub:f=>(subs.add(f),()=>subs.delete(f)),ver:()=>v,has:id=>ids.has(id),size:()=>ids.size,list:()=>[...ids],
  set:L=>{ids=new Set(L);emit()},clear:()=>{if(ids.size){ids=new Set;emit()}},
  toggle:(id,cur)=>{if(!ids.size&&cur&&cur!==id)api.groupOf(cur).forEach(x=>ids.add(x));let g=api.groupOf(id);if(ids.has(id))g.forEach(x=>ids.delete(x));else g.forEach(x=>ids.add(x));emit()},
  groupOf:id=>{let p=pieces().find(x=>x.id===id);return p?.groupId?pieces().filter(x=>x.groupId===p.groupId).map(x=>x.id):[id]},
  /* plain click: keep a multi-selection that already holds the piece; otherwise select its group, or nothing extra */
  pick:id=>{if(ids.size>1&&ids.has(id))return;let g=api.groupOf(id);g.length>1?api.set(g):api.clear()},
  /* drop: move every selected piece by the dragged piece's offset; true when it handled the move */
  moveWith:s=>{if(!s||ids.size<2||!ids.has(s.id))return!1;let ps=pieces(),p0=ps.find(x=>x.id===s.id);if(!p0)return!1;
   let dx=s.x-p0.x,dy=s.y-p0.y,dz=(s.z??p0.z)-p0.z;if(!dx&&!dy&&!dz&&s.rot===p0.rot)return!0;let n=0;
   Qx(`Move ${ids.size} pieces together`,f=>{for(let p of f.venue.pieces){if(!ids.has(p.id)||p.locked)continue;n++;if(p.id===s.id){p.x=qx(s.x);p.y=qx(s.y);p.z=qx(s.z??p.z);p.rot=s.rot}else{p.x=qx(p.x+dx);p.y=qx(p.y+dy);p.z=Math.max(0,qx(p.z+dz))}}});return!0},
  /* while dragging: where a selected piece is drawn */
  live:(e,s,all)=>{if(!s||!ids.has(s.id)||!ids.has(e.id)||e.id===s.id||e.locked)return e;let p0=all.find(x=>x.id===s.id);if(!p0)return e;return{...e,x:e.x+(s.x-p0.x),y:e.y+(s.y-p0.y),z:Math.max(0,(e.z??0)+((s.z??p0.z)-p0.z))}}};
 return api})();
function useOcMS(){return _a.useSyncExternalStore(OcMS.sub,OcMS.ver)}
function ocVenueGroupItems(menu,close,h){let ps=O.getState().file.venue?.pieces??[],p=ps.find(x=>x.id===menu.pid),out=[];if(!p)return out;
 let sel=OcMS.has(p.id)&&OcMS.size()>1?OcMS.list():null,gid=p.groupId,grp=gid?ps.filter(x=>x.groupId===gid):[];
 if(sel){let groups=new Set(ps.filter(x=>sel.includes(x.id)).map(x=>x.groupId).filter(Boolean)),same=groups.size===1&&ps.filter(x=>sel.includes(x.id)).every(x=>x.groupId===[...groups][0])&&grp.length===sel.length;
  same||out.push(h(`button`,{key:`grp`,type:`button`,role:`menuitem`,onClick:()=>{let id=`grp-${Date.now().toString(36)}`;Qx(`Group ${sel.length} pieces`,f=>{for(let x of f.venue.pieces)sel.includes(x.id)&&(x.groupId=id)});close()}},`⧉ Group ${sel.length} pieces`,h(`small`,null,`Click any of them later to select the whole group`)));
  out.push(h(`button`,{key:`clr`,type:`button`,role:`menuitem`,onClick:()=>{OcMS.clear();close()}},`Clear selection · ${sel.length}`,h(`small`,null,`Drag any selected piece to move them together`)))}
 else out.push(h(`button`,{key:`add`,type:`button`,role:`menuitem`,onClick:()=>{OcMS.toggle(p.id);close()}},`＋ Add ${p.name} to a selection`,h(`small`,null,`Or Ctrl/⌘- or Shift-click pieces to select several`)));
 grp.length>1&&out.push(h(`button`,{key:`ugr`,type:`button`,role:`menuitem`,onClick:()=>{Qx(`Ungroup ${grp.length} pieces`,f=>{for(let x of f.venue.pieces)x.groupId===gid&&delete x.groupId});OcMS.clear();close()}},`Ungroup · ${grp.length} pieces`,h(`small`,null,`They select and move on their own again`)));
 return out}
