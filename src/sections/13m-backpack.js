// V29: school pickup, persistent backpack, four favorites and a separate equipment wheel.
const kh29Key='khakata-v29-backpack-v1',kh29Slots=[null,null,null,null],kh29Found=new Set(),kh29Stash=new Map(),kh29Drops=new Map(),kh29DropModels=new Map();
let kh29HasBag=false,kh29Overlay='',kh29FocusBack=null,kh29WheelAt=-100,kh29Ready=false,kh29PersistOK=true;
const kh29ID=id=>Number.isInteger(id)&&id>=0&&id<kh28Gear.length;
const kh29Qty=(id,n)=>kh29ID(id)&&[2,3].includes(id)?Infinity:Math.max(0,Math.min(kh28Gear[id]?.m??kh28Gear[id]?.a??0,Number.isInteger(n)?n:0));
const kh29Pairs=m=>[...m].map(([id,n])=>[id,Number.isFinite(n)?n:null]);
function kh29Save(){
 try{localStorage.setItem(kh29Key,JSON.stringify({bag:kh29HasBag,found:[...kh29Found],bagItems:kh29Pairs(kh28Bag),stash:kh29Pairs(kh29Stash),slots:kh29Slots,hand:kh28Selected,drops:[...kh29Drops].map(([id,o])=>[id,o.u,o.v,Number.isFinite(o.n)?o.n:null])}));}
 catch{kh29PersistOK=false;}
}
try{
 const s=JSON.parse(localStorage.getItem(kh29Key)||'null');
 if(s?.bag===true){
  kh29HasBag=true;
  for(const id of (Array.isArray(s.found)?s.found:[]))if(kh29ID(id))kh29Found.add(id);
  for(const [raw,map] of [[s.bagItems,kh28Bag],[s.stash,kh29Stash]])for(const p of (Array.isArray(raw)?raw:[]))if(Array.isArray(p)&&kh29ID(p[0])&&!kh28Bag.has(p[0])&&!kh29Stash.has(p[0])){kh29Found.add(p[0]);map.set(p[0],kh29Qty(p[0],p[1]));}
  for(const p of (Array.isArray(s.drops)?s.drops:[]))if(Array.isArray(p)&&kh29ID(p[0])&&p.slice(1,3).length===2&&p.slice(1,3).every(n=>Number.isFinite(n)&&Math.abs(n)<1000)&&!kh28Bag.has(p[0])&&!kh29Stash.has(p[0])){kh29Found.add(p[0]);kh29Drops.set(p[0],{u:p[1],v:p[2],n:kh29Qty(p[0],p[3])});}
  for(let i=0;i<4;i++){const id=Array.isArray(s.slots)?s.slots[i]:null;if(kh28Bag.has(id)&&!kh29Slots.includes(id))kh29Slots[i]=id;}
  kh28Selected=kh28Bag.has(s.hand)?s.hand:null;
 }
}catch{}
const kh29Icons=[
 '<path d="M3 9h15l3 2v3h-9l-1 6H7l1-7H3z"/>',
 '<path d="M2 12h4l2-3h8l2 2h4v2h-7l-2 5h-3l1-5H6l-4 2z"/>',
 '<path d="m5 20 13-15 2 2L7 22z"/>',
 '<path d="m3 20 5-5 3 3-5 5zM8 14 20 3l1 5-8 10z"/>',
 '<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M9 8V5h6v3m-5 5h4m-4 3h4"/>',
 '<circle cx="11" cy="14" r="7"/><path d="m14 8 3-4m0 0 2-1m-2 1 3 2"/>',
 '<path d="M10 3h4v6l3 4v7H7v-7l3-4zm4 0 5-1m-4 14h-6"/>'
],kh29HandArt='<path d="M6 14V9a1 1 0 0 1 2 0v3-7a1 1 0 0 1 2 0v6-7a1 1 0 0 1 2 0v7-5a1 1 0 0 1 2 0v6-3a1 1 0 0 1 2 0v7l-2 5H8l-3-5a1.5 1.5 0 0 1 1-2z"/>',
 kh29BagArt='<path d="M8 6V5a4 4 0 0 1 8 0v1M6 10V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2M6 10h12l2 3v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6zm2 7h8"/>',
 kh29WheelArt='<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6m0 6v6M3 12h6m6 0h6"/>';
const kh29SVG=s=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+s+'</svg>';
const kh29El=(tag,cls='',txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;};
const kh29Button=(label,fn,cls='')=>{const b=kh29El('button',cls,label);b.type='button';b.onclick=fn;return b;};
const kh29Mat=(c,roughness=.75)=>new T.MeshStandardMaterial({color:c,roughness});
const kh29CanvasCloth=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;
 const k=c.getContext('2d');k.fillStyle='#9b9d8f';k.fillRect(0,0,64,64);k.fillStyle='#abb09e';
 for(let i=0;i<64;i+=4){k.fillRect(i,0,1,64);k.fillRect(0,i,64,1);}
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=2;return m;
})();
const kh31BagCenter=new T.Vector3(0,1.235,-.155);
function kh29MakeBag(){
 const g=new T.Group(),cloth=kh29Mat(0x535f45,.92),back=kh29Mat(0x252b24,.95),tape=kh29Mat(0x394034,.89),cord=kh29Mat(0xcabc94,.86),zinc=kh29Mat(0x77705a,.5);
 cloth.map=kh29CanvasCloth;tape.map=kh29CanvasCloth;
 const solid=(m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 function panel(mat,w,h,depth,rear,b=.010){
  const s=new T.Shape(),lo=-h*.51,hi=h*.49;
  s.moveTo(-w*.40,lo);s.quadraticCurveTo(-w*.50,lo,-w*.50,lo+.026);
  s.quadraticCurveTo(-w*.51,-h*.12,-w*.47,h*.23);s.quadraticCurveTo(-w*.43,hi,-w*.26,hi);
  s.quadraticCurveTo(0,hi+.013,w*.26,hi);s.quadraticCurveTo(w*.43,hi,w*.47,h*.23);
  s.quadraticCurveTo(w*.51,-h*.12,w*.50,lo+.026);s.quadraticCurveTo(w*.5,lo,w*.40,lo);
  s.lineTo(-w*.40,lo);
  const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth,curveSegments:6,steps:1,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2}),mat);
  m.position.z=rear;m.castShadow=true;g.add(m);return m;
 }
 function seam(mat,coords,r=.0033){
  const path=new T.CatmullRomCurve3(coords.map(c=>new T.Vector3(...c)));
  const o=new T.Mesh(new T.TubeGeometry(path,Math.max(8,coords.length*3),r,5,false),mat);g.add(o);return o;
 }
 panel(back,.299,.343,.033,-.018,.008);
 panel(cloth,.290,.340,.075,-.088,.010);
 panel(tape,.248,.154,.013,-.092,.007).position.y=-.065;
 seam(back,[[-.128,-.163,-.085],[-.147,-.127,-.081],[-.142,.081,-.082],[-.113,.151,-.088],[0,.164,-.090],[.113,.151,-.088],[.142,.081,-.082],[.147,-.127,-.081],[.128,-.163,-.085]],.0037);
 seam(cord,[[-.102,-.115,-.106],[-.110,-.086,-.106],[-.110,-.015,-.106],[-.072,.012,-.106],[.044,.014,-.106],[.109,-.005,-.106]],.0023);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)solid(tape,side*.086,.100-i*.052,-.105,.025,.015,.009);
  seam(cord,[[side*.087,.102,-.112],[-side*.082,.051,-.118],[side*.083,.001,-.118],[-side*.083,-.052,-.117]],.0034);
 }
 solid(tape,0,-.054,-.116,.023,.014,.007);solid(zinc,.091,-.011,-.111,.012,.018,.007).rotation.z=-.32;
 seam(back,[[-.047,.158,-.010],[-.038,.193,-.027],[.035,.193,-.027],[.046,.158,-.010]],.0069);
 solid(cord,-.079,.131,-.102,.046,.016,.004);
 return g;
}
const kh29School=[-76,39.14],kh29SchoolRoot=new T.Group(),kh29WorldBag=kh29MakeBag(),kh29Worn=kh29MakeBag();
kh29SchoolRoot.add(kh29WorldBag);street.add(kh29SchoolRoot,kh29Worn);kh29SchoolRoot.visible=kh29Worn.visible=false;
const kh31Rest=new Map(),kh31Spine=avatar.nodes.find(n=>n.name==='Spine2');
function kh31BindNode(i){
 const data=khPlayerModelData.nodes[i],m=new T.Matrix4();
 if(data.matrix)m.fromArray(data.matrix);else m.compose(new T.Vector3(...(data.translation||[0,0,0])),new T.Quaternion(...(data.rotation||[0,0,0,1])),new T.Vector3(...(data.scale||[1,1,1])));
 const parent=khPlayerModelData.nodes.findIndex(n=>n.children?.includes(i));
 if(parent>=0)m.premultiply(kh31BindNode(parent));
 return m;
}
function kh31Joint(name){
 const node=avatar.nodes.find(n=>n.name===name);
 if(!node)return null;
 let q=kh31Rest.get(node);
 if(!q){q={node,inv:kh31BindNode(avatar.nodes.indexOf(node)).invert(),form:new T.Matrix4()};kh31Rest.set(node,q);}
 return q;
}
const kh31Chest=kh31Joint('Spine2'),kh31Tmp=new T.Matrix4(),kh31LocalRoot=new T.Matrix4(),kh31BagM=new T.Matrix4(),kh31Shift=new T.Matrix4().makeTranslation(...kh31BagCenter.toArray());
const kh31BagBounds=new T.Box3(new T.Vector3(-.160,-.184,-.123),new T.Vector3(.160,.202,.024)),kh31TempBounds=new T.Box3();
function kh31PlaceTransform(){
 if(!kh31Spine)return false;
 kh31Spine.updateWorldMatrix(true,false);kh31Chest.form.multiplyMatrices(kh31Spine.matrixWorld,kh31Chest.inv);
 kh31BagM.multiplyMatrices(kh31Chest.form,kh31Shift);return true;
}
window.kh31BackpackBounds=rig=>{
 if(!kh29HasBag||rig!==avatar||!kh31PlaceTransform())return null;
 kh31LocalRoot.copy(avatar.r.matrixWorld).invert();kh31Tmp.multiplyMatrices(kh31LocalRoot,kh31BagM);
 return kh31TempBounds.copy(kh31BagBounds).applyMatrix4(kh31Tmp);
};
const kh31StrapMat=kh29Mat(0x282e23,.91);kh31StrapMat.side=T.DoubleSide;
const kh31StrapEdge=kh29Mat(0xc4ab78,.90);
const kh31StrapSegments=24,kh31StrapWidth=[-1,-.79,0,.79,1],kh31StrapUp=new T.Vector3(1,0,0),kh31StrapA=new T.Vector3(),kh31StrapB=new T.Vector3(),kh31StrapC=new T.Vector3(),kh31StrapTan=new T.Vector3();
const kh31Straps=[-1,1].map(sign=>{
 const top=kh31Joint(sign<0?'RightShoulder':'LeftShoulder'),lo=kh31Joint('Spine1');
 const anchors=[
  [.110,1.390,-.159,0], [.123,1.435,-.116,.45], [.134,1.461,-.021,.84],
  [.138,1.457,.063,.83], [.146,1.405,.148,.35], [.148,1.318,.176,0],
  [.164,1.227,.156,0], [.179,1.145,.110,0], [.174,1.098,.041,0], [.140,1.087,-.139,0]
 ].map(([x,y,z,w],i)=>({v:new T.Vector3(x*sign,y,z),weight:w,low:i>6,p:new T.Vector3()}));
 const pts=new Float32Array((kh31StrapSegments+1)*5*3),geo=new T.BufferGeometry(),middle=[],edges=[];
 const coords=new T.BufferAttribute(pts,3);coords.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',coords);
 for(let i=0;i<kh31StrapSegments;i++)for(let k=0;k<4;k++){
  const v=i*5+k;(k===0||k===3?edges:middle).push(v,v+5,v+1,v+1,v+5,v+6);
 }
 geo.setIndex(middle.concat(edges));geo.addGroup(0,middle.length,0);geo.addGroup(middle.length,edges.length,1);const render=new T.Mesh(geo,[kh31StrapMat,kh31StrapEdge]);render.frustumCulled=false;render.visible=false;street.add(render);
 return {anchors,top,lo,geo,render,path:new T.CatmullRomCurve3(anchors.map(a=>a.p))};
});
function kh31UpdateBackpack(){
 const show=kh29HasBag&&thirdPerson&&avatar.r.visible&&!flight&&!inside&&!controlled&&!mounted&&!prayerActive&&!v18PhotoOn&&!window.kh30PhotoActive?.();
 kh29Worn.visible=show&&kh31PlaceTransform();
 for(const strap of kh31Straps)strap.render.visible=kh29Worn.visible;
 if(!kh29Worn.visible)return;
 kh31BagM.decompose(kh29Worn.position,kh29Worn.quaternion,kh29Worn.scale);
 // Blend near-shoulder anchors toward their own clavicle, with lower loops on the lower spine.
 for(const strap of kh31Straps){
  for(const j of [strap.top,strap.lo])if(j){j.node.updateWorldMatrix(true,false);j.form.multiplyMatrices(j.node.matrixWorld,j.inv);}
  for(const a of strap.anchors){
   a.p.copy(a.v).applyMatrix4(a.low&&strap.lo?strap.lo.form:kh31Chest.form);
   if(a.weight&&strap.top)a.p.lerp(kh31StrapA.copy(a.v).applyMatrix4(strap.top.form),a.weight);
  }
  const a=strap.geo.attributes.position;
  for(let i=0;i<=kh31StrapSegments;i++){
   const t=i/kh31StrapSegments,p=strap.path.getPoint(t,kh31StrapB),d=strap.path.getTangent(t,kh31StrapTan);
   kh31StrapC.copy(kh31StrapUp).transformDirection(kh31Chest.form).addScaledVector(d,-d.dot(kh31StrapC)).normalize().multiplyScalar(.016*(t>.72?.78:1));
   for(let j=0;j<5;j++){const n=kh31StrapWidth[j];a.setXYZ(i*5+j,p.x+kh31StrapC.x*n,p.y+kh31StrapC.y*n,p.z+kh31StrapC.z*n);}
  }
  a.needsUpdate=true;strap.geo.computeVertexNormals();
 }
}
window.kh31BagPose=kh31UpdateBackpack;
const kh29Halo=new T.Mesh(new T.RingGeometry(.31,.342,40),new T.MeshBasicMaterial({color:0xffd17a,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));
kh29Halo.rotation.x=-Math.PI/2;kh29SchoolRoot.add(kh29Halo);
const kh29Glint=new T.Mesh(new T.OctahedronGeometry(.085),new T.MeshBasicMaterial({color:0xffe4a1}));kh29SchoolRoot.add(kh29Glint);
function kh29SchoolNear(){return !kh29HasBag&&kh28Allowed()&&Math.hypot(x-kh29School[0],z-kh29School[1])<1.85;}
function kh29ClosestDrop(){if(!kh29HasBag||!kh28Allowed())return null;let d=2.05,best=null;for(const [id,o] of kh29Drops){const a=Math.hypot(x-o.u,z-o.v);if(a<d){d=a;best={id,...o};}}return best;}
function kh29PickSlot(id){if(!kh29Slots.includes(id)){const n=kh29Slots.indexOf(null);if(n>=0)kh29Slots[n]=id;}}
function kh29Select(id){
 if(id!==null&&!kh28Bag.has(id))return false;
 if(kh28Selected!==id){kh28Selected=id;kh28AimLock=false;kh28AimPointer=null;villageSounds.menuCue('select');kh29Save();}return true;
}
function kh29ArmCycle(dir=1){const l=[null,...kh29Slots.filter(n=>kh28Bag.has(n)),...[...kh28Bag.keys()].filter(n=>!kh29Slots.includes(n))];if(l.length<2)return false;const i=Math.max(0,l.indexOf(kh28Selected));return kh29Select(l[(i+dir+l.length)%l.length]);}
function kh29DropModel(id){const o=kh29Drops.get(id);if(!o||kh29DropModels.has(id))return;
 const mesh=new T.Mesh(kh28CacheGeo,kh28CacheMaterial);mesh.position.set(o.u,groundFor(o.u,o.v)+.14,o.v);street.add(mesh);kh29DropModels.set(id,mesh);
}
function kh29RemoveDrop(id){kh29Drops.delete(id);kh29DropModels.get(id)?.removeFromParent();kh29DropModels.delete(id);}
function kh29Take(id,n){kh28Bag.set(id,n);kh29PickSlot(id);kh29Select(id);kh29Save();}
function kh29Remove(id){
 if(!kh28Bag.has(id))return false;kh28Bag.delete(id);const i=kh29Slots.indexOf(id);if(i>=0)kh29Slots[i]=null;
 if(kh28Selected===id)kh29Select(null);kh29Save();return true;
}
function kh29PlaceDrop(id){
 if(!kh28Bag.has(id)||inside)return;
 const step=avatar.r.rotation.y,radius=.92;
 let point=null;
 for(let i=0;i<8;i++){const a=step+i*Math.PI/4,u=x+Math.sin(a)*radius,v=z+Math.cos(a)*radius;
  if(clearAt(u,v,.22,null)&&[...kh29Drops.values()].every(o=>Math.hypot(u-o.u,v-o.v)>.38)){point={u,v,n:kh28Bag.get(id)};break;}}
 if(!point){message('No room to drop here · move to an open spot');return;}
 kh29Drops.set(id,point);kh29Remove(id);kh29DropModel(id);kh29RenderPanel();
}
const kh29BaseAllowed=kh28Allowed;
kh28Allowed=()=>kh29BaseAllowed()&&!kh29Overlay;
const kh29BaseSeed=kh28SeedCaches;
kh28SeedCaches=function(){kh29BaseSeed();if(!kh28Init||kh29Ready)return;kh29Ready=true;
 for(const c of kh28Caches)if(kh29Found.has(c.id)){c.found=true;c.mesh.removeFromParent();}
 for(const id of kh29Drops.keys())kh29DropModel(id);
};
kh28Cycle=()=>kh29ArmCycle(1);
kh28Collect=function(){
 if(!kh28Allowed())return false;
 if(kh29SchoolNear()){kh29HasBag=true;kh29SchoolRoot.visible=false;kh29Save();message('Backpack found · I to open');villageSounds.menuCue('select');return true;}
 const drop=kh29ClosestDrop(),cache=kh28Find();if(!cache&&!drop)return false;
 if(!kh29HasBag){message('Find the backpack inside Seth Bansidhar Vidyalaya first');return true;}
 if(drop){kh29RemoveDrop(drop.id);kh29Take(drop.id,drop.n);message(kh28Gear[drop.id].n+' picked up');return true;}
 cache.found=true;cache.mesh.removeFromParent();kh29Found.add(cache.id);kh29Take(cache.id,kh28Gear[cache.id].a);message(kh28Gear[cache.id].n+' added to backpack');return true;
};
const kh29BaseUse=kh28Use;
kh28Use=()=>{const ok=kh29BaseUse();if(ok)kh29Save();return ok;};
const kh29OldStatus=window.kh28CombatStatus;
window.kh28CombatStatus=()=>({...kh29OldStatus(),near:!!(kh29SchoolNear()||kh29ClosestDrop()||kh28Find()),pack:kh29HasBag});
const kh29Main=document.createElement('div');kh29Main.id='kh29Kit';
const kh29Active=kh29El('div','kh29Active'),kh29Belt=kh29El('div','kh29Belt'),kh29Tools=kh29El('div','kh29Tools'),kh29Pickup=kh29Button('',()=>kh28Collect(),'kh29Pick');kh29Pickup.hidden=true;
kh29Main.append(kh29Pickup,kh29Active,kh29Belt,kh29Tools);
const kh29PackButton=kh29Button('',()=>kh29Open('bag')),kh29WheelButton=kh29Button('',()=>kh29Open('wheel'));
for(const [b,name,svg] of [[kh29PackButton,'Backpack',kh29BagArt],[kh29WheelButton,'Equipment wheel',kh29WheelArt]]){b.innerHTML=kh29SVG(svg);b.setAttribute('aria-label',name);b.title=name;b.setAttribute('aria-haspopup','dialog');kh29Tools.append(b);}
const kh29HUDButtons=[];
for(let i=-1;i<4;i++){
 const b=kh29Button('',()=>{const id=i===-1?null:kh29Slots[i];if(i===-1||id!==null)kh29Select(id);},'kh29Slot');kh29Belt.append(b);kh29HUDButtons.push(b);
}
const kh29Sheet=kh29El('section','kh29Sheet'),kh29Card=kh29El('div','kh29Card');kh29Sheet.hidden=true;kh29Sheet.setAttribute('role','dialog');kh29Sheet.setAttribute('aria-modal','true');kh29Sheet.setAttribute('aria-label','Equipment');kh29Sheet.append(kh29Card);document.body.append(kh29Main,kh29Sheet);
kh29Sheet.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===kh29Sheet)kh29Close();});
function kh29ModalAllowed(mode){return mode==='bag'&&inside?!!window.ready&&!window.freeze&&!settings.open&&!mapOpen&&!v18PhotoOn&&!v12Mode:kh29BaseAllowed();}
function kh29Open(mode){
 if(!kh29HasBag||!kh29ModalAllowed(mode))return false;if(kh29Overlay){kh29Close();return true;}
 kh29FocusBack=document.activeElement;kh29Overlay=mode;kh28AimLock=false;kh28AimPointer=null;keys={};kh29Sheet.hidden=false;kh29RenderPanel();kh29Card.querySelector('button')?.focus({preventScroll:true});villageSounds.menuCue('select');villageSounds.pause(true);return true;
}
function kh29Close(){
 if(!kh29Overlay)return;kh29Overlay='';kh29Sheet.hidden=true;keys={};if(!settings.open&&!mapOpen)villageSounds.pause(false);
 if(kh29FocusBack?.isConnected)kh29FocusBack.focus({preventScroll:true});kh29FocusBack=null;
}
window.kh29LoadoutOpen=()=>!!kh29Overlay;
const kh29AtHome=()=>inside||atHouse();
const kh29Count=n=>Number.isFinite(n)?'×'+n:'∞';
function kh29RenderPanel(){
 if(!kh29Overlay)return;
 const mode=kh29Overlay,title=mode==='bag'?'Backpack':'Equipment wheel';
 kh29Sheet.setAttribute('aria-label',title);
 kh29Card.className='kh29Card '+(mode==='wheel'?'kh29RadialCard':'');
 kh29Card.replaceChildren();
 const header=kh29El('div','kh29Header');header.append(kh29El('strong','',title),kh29Button('Close',kh29Close,'kh29Close'));kh29Card.append(header);
 if(mode==='wheel'){
  const ring=kh29El('div','kh29Radial'),ids=[...kh28Bag.keys()];kh29Card.append(ring);
  const center=kh29Button('Hands',()=>{kh29Select(null);kh29Close();},'kh29Center');center.insertAdjacentHTML('afterbegin',kh29SVG(kh29HandArt));ring.append(center);
  ids.forEach((id,i)=>{const b=kh29Button(kh28Gear[id].n,()=>{kh29Select(id);kh29Close();},'kh29Spoke');
   const a=2*Math.PI*i/Math.max(1,ids.length)-Math.PI/2;b.style.setProperty('--lx',(50+37*Math.cos(a))+'%');b.style.setProperty('--ly',(50+37*Math.sin(a))+'%');
   b.classList.toggle('active',kh28Selected===id);b.insertAdjacentHTML('afterbegin',kh29SVG(kh29Icons[id]));ring.append(b);});
  return;
 }
 kh29Card.append(kh29El('p','kh29Help','Choose equipment, set slots 2–5, or drop it. '+(kh29AtHome()?'Home storage is available.':'Storage is available at Home.')));
 if(!kh29PersistOK)kh29Card.append(kh29El('p','kh29Help','This browser is blocking saves. Changes won’t survive a reload.'));
 const list=kh29El('div','kh29List');kh29Card.append(list);
 if(!kh28Bag.size)list.append(kh29El('p','kh29Help','Backpack empty. Look for equipment caches around Khakata.'));
 for(const [id,n] of kh28Bag){
  const row=kh29El('article','kh29Item'),info=kh29El('strong','',kh28Gear[id].n+' '+kh29Count(n));info.insertAdjacentHTML('afterbegin',kh29SVG(kh29Icons[id]));row.append(info);
  const ops=kh29El('div','kh29Ops');row.append(ops);list.append(row);
  ops.append(kh29Button(kh28Selected===id?'Equipped':'Equip',()=>{kh29Select(id);kh29Close();}));
  for(let j=0;j<4;j++){
   const b=kh29Button(String(j+2),()=>{const i=kh29Slots.indexOf(id);if(i>=0)kh29Slots[i]=null;kh29Slots[j]=id;kh29Save();kh29RenderPanel();});b.title='Assign to slot '+(j+2);b.setAttribute('aria-label',b.title);b.classList.toggle('active',kh29Slots[j]===id);ops.append(b);}
  if(!inside)ops.append(kh29Button('Drop',()=>kh29PlaceDrop(id)));
  if(kh29AtHome())ops.append(kh29Button('Store',()=>{kh29Stash.set(id,n);kh29Remove(id);kh29RenderPanel();}));
 }
 if(kh29AtHome()){
  list.append(kh29El('h3','','Home storage'));
  if(!kh29Stash.size)list.append(kh29El('p','kh29Help','Nothing stored.'));
  for(const [id,n] of kh29Stash){
   const row=kh29El('article','kh29Item');row.append(kh29El('strong','',kh28Gear[id].n+' '+kh29Count(n)),kh29Button('Take',()=>{kh29Stash.delete(id);kh29Take(id,n);kh29RenderPanel();}));list.append(row);
  }
 }
}
let kh29HUDState='';
function kh29Frame(){
 if(!window.ready)return;
 if(kh29Overlay&&!kh29ModalAllowed(kh29Overlay))kh29Close();
 const nearBag=kh29SchoolNear(),drop=kh29ClosestDrop(),cache=kh28Find(),walk=kh28Allowed(),visible=(!kh29Overlay&&(walk||kh29ModalAllowed('bag'))&&!document.body.classList.contains('clean'));
 kh29Main.hidden=!visible||(!walk&&!kh29HasBag);
 kh29Active.hidden=!walk;kh29Belt.hidden=!walk;kh29Tools.hidden=!kh29HasBag;kh29WheelButton.hidden=!walk;
 const supply=window.kh28CombatStatus?.();
 const prompt=supply?.refill?'Paan Tapri · Refill ammo [X]':supply?.starter?'Starter equipment · Pick up [X]':nearBag?'Backpack · Pick up [X]':drop?kh28Gear[drop.id].n+' · Pick up [X]':cache?(kh29HasBag?'Equipment cache · Pick up [X]':'Backpack required · School'):'';
 if(kh29Pickup.textContent!==prompt)kh29Pickup.textContent=prompt;kh29Pickup.hidden=!prompt;
 const state=JSON.stringify([kh28Selected,kh28Bag.get(kh28Selected),kh29Slots,kh29Slots.map(n=>kh29Count(kh28Bag.get(n)))]);
 if(state!==kh29HUDState){
  kh29HUDState=state;const chosen=kh28Gear[kh28Selected];kh29Active.textContent=chosen?chosen.n+' · '+kh29Count(kh28Bag.get(kh28Selected)):'Hands';
  kh29HUDButtons.forEach((b,i)=>{const id=i===0?null:kh29Slots[i-1];const d=id===null?null:kh28Gear[id];const label=i===0?'Unarmed':d?.n||'Empty slot';
   b.dataset.kind=i===0?'hands':d?.n.toLowerCase()||'empty';
   b.innerHTML='<kbd>'+(i+1)+'</kbd>'+kh29SVG(i===0?kh29HandArt:d?kh29Icons[id]:'<path d="M5 12h14"/>')+'<span>'+label+'</span>'+(d?'<small>'+kh29Count(kh28Bag.get(id))+'</small>':'');
   b.disabled=i>0&&id===null;b.title=label;b.classList.toggle('active',i===0?kh28Selected===null:id!==null&&id===kh28Selected);b.setAttribute('aria-pressed',String(b.classList.contains('active')));});
 }
 kh29SchoolRoot.visible=!kh29HasBag&&Math.hypot(x-kh29School[0],z-kh29School[1])<75;
 if(kh29SchoolRoot.visible){
  kh29SchoolRoot.position.set(kh29School[0],Math.max(.09,groundFor(...kh29School))+.045,kh29School[1]);
  kh29WorldBag.position.y=.30+.045*Math.sin(life*3.1);kh29WorldBag.rotation.y=life*.67;
  kh29Glint.position.y=.78+Math.sin(life*3.1)*.056;kh29Glint.rotation.y=life*1.7;kh29Halo.material.opacity=.58+.22*Math.sin(life*3.1);
 }
 kh31UpdateBackpack();
}
const kh29BareHand=new T.Group(),kh29Skin=kh29Mat(0xad765b,.84),kh29Sleeve=kh29Mat(0x64363b,.85);
kh29BareHand.visible=false;street.add(kh29BareHand);
ell(kh29BareHand,kh29Sleeve,0,-.10,.07,.042,.14,.041);
ell(kh29BareHand,kh29Skin,0,.003,.01,.037,.073,.027);
ell(kh29BareHand,kh29Skin,-.026,.031,-.011,.018,.037,.018);
const kh29BareV=new T.Vector3();
function kh29BareHands(){
 kh29BareHand.visible=kh28Allowed()&&kh28Selected===null&&!thirdPerson;
 if(!kh29BareHand.visible)return;
 const swing=window.kh32HandSwing?.()||0;
 kh29BareV.set(.239+Math.sin(life*4.3)*.005-.088*swing,-.37+Math.sin(life*5.9)*.008+.16*swing,-.47-.17*swing).applyQuaternion(camera.quaternion);
 kh29BareHand.position.copy(camera.position).add(kh29BareV);kh29BareHand.quaternion.copy(camera.quaternion);kh29BareHand.rotateZ(-.19);kh29BareHand.rotateX(.6);
}
const kh29CombatFrame=window.kh28CombatFrame;
window.kh28CombatFrame=(...a)=>{kh29CombatFrame(...a);if(kh29HasBag)kh28Hud.hidden=true;kh29Frame();kh29BareHands();};
canvas.addEventListener('wheel',e=>{
 if(!kh29HasBag||!kh28Allowed()||e.ctrlKey||!kh28Bag.size||!e.deltaY)return;
 e.preventDefault();e.stopImmediatePropagation();const now=performance.now();if(now-kh29WheelAt>125){kh29WheelAt=now;kh29ArmCycle(e.deltaY>0?1:-1);}
},{capture:true,passive:false});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
 const c=e.code;
 if(kh29Overlay){
  if(c==='Tab'){
    if(kh29Overlay==='bag'){e.preventDefault();e.stopImmediatePropagation();const focus=[...kh29Card.querySelectorAll('button:not(:disabled)')],i=focus.indexOf(document.activeElement);focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length]?.focus();return;}
    if(e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const focus=[...kh29Card.querySelectorAll('button')],i=focus.indexOf(document.activeElement);focus[(i-1+focus.length)%focus.length]?.focus();return;}
  }
  if(['Enter','Space'].includes(c)&&e.target?.closest?.('#kh29Panel button,.kh29Sheet button'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat&&(c==='Escape'||c==='KeyI'||c==='Tab'))kh29Close();
  return;
 }
 if(e.repeat||kh27Seat)return;
 if(c==='KeyI'&&kh29HasBag&&kh29ModalAllowed('bag')&&!nearestAct('KeyI')){e.preventDefault();e.stopImmediatePropagation();kh29Open('bag');return;}
 if(!kh28Allowed())return;
 if(c==='Tab'&&kh29HasBag&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();kh29Open('wheel');return;}
 if(/^(Digit|Numpad)[0-5]$/.test(c)){const i=Number(c.at(-1));e.preventDefault();e.stopImmediatePropagation();const id=i<2?null:kh29Slots[i-2];if(i<2||id!==null)kh29Select(id);}
},true);
