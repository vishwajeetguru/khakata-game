// V29: school pickup, persistent backpack, four favorites and a separate equipment wheel.
const kh29Key='khakata-v29-backpack-v1',kh29Slots=[null,null,null,null],kh29Found=new Set(),kh29Stash=new Map(),kh29Drops=new Map(),kh29DropModels=new Map();
let kh29HasBag=false,kh29Overlay='',kh29FocusBack=null,kh29WheelAt=-100,kh29Ready=false,kh29PersistOK=true;
const kh29ID=id=>Number.isInteger(id)&&id>=0&&id<kh28Gear.length;
const kh29Qty=(id,n)=>kh29ID(id)&&[2,3].includes(id)?Infinity:Math.max(0,Math.min(kh28Gear[id]?.a||0,Number.isInteger(n)?n:0));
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
const kh29CanvasCloth=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const k=c.getContext('2d');k.fillStyle='#84917b';k.fillRect(0,0,64,64);k.fillStyle='#8f9c86';for(let i=0;i<64;i+=4){k.fillRect(i,0,1,64);k.fillRect(0,i,64,1);}let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;return m;})();
function kh29MakeBag(){
 const g=new T.Group(),body=kh29Mat(0x618064),edge=kh29Mat(0x26352c),trim=kh29Mat(0xdbb871),metal=kh29Mat(0x58656a,.35);
 body.map=kh29CanvasCloth;
 const solid=(m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 const soft=(m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.SphereGeometry(1,12,8),m);o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o;};
 soft(edge,0,.015,0,.205,.244,.103);soft(body,0,.025,-.037,.197,.238,.119);
 soft(edge,0,-.076,-.126,.156,.122,.066);soft(body,0,-.072,-.145,.15,.114,.058);
 solid(trim,0,-.041,-.195,.222,.009,.007);solid(metal,.103,-.055,-.201,.014,.029,.013);
 solid(trim,0,.079,-.148,.065,.033,.014);solid(edge,0,.243,-.01,.104,.026,.029);
 for(const s of [-1,1]){solid(edge,s*.143,.207,.032,.027,.098,.018);solid(edge,s*.164,-.12,.074,.028,.163,.018).rotation.z=s*.18;}
 return g;
}
const kh29School=[-76,39.14],kh29SchoolRoot=new T.Group(),kh29WorldBag=kh29MakeBag(),kh29Worn=kh29MakeBag(),kh29BagPeg=new T.Vector3(),kh29BagLook=new T.Vector3();
kh29SchoolRoot.add(kh29WorldBag);street.add(kh29SchoolRoot,kh29Worn);kh29SchoolRoot.visible=kh29Worn.visible=false;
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
 kh29Card.append(kh29El('p','kh29Help','Choose equipment, set slots 1–4, or drop it. '+(kh29AtHome()?'Home storage is available.':'Storage is available at Home.')));
 if(!kh29PersistOK)kh29Card.append(kh29El('p','kh29Help','This browser is blocking saves. Changes won’t survive a reload.'));
 const list=kh29El('div','kh29List');kh29Card.append(list);
 if(!kh28Bag.size)list.append(kh29El('p','kh29Help','Backpack empty. Look for equipment caches around Khakata.'));
 for(const [id,n] of kh28Bag){
  const row=kh29El('article','kh29Item'),info=kh29El('strong','',kh28Gear[id].n+' '+kh29Count(n));info.insertAdjacentHTML('afterbegin',kh29SVG(kh29Icons[id]));row.append(info);
  const ops=kh29El('div','kh29Ops');row.append(ops);list.append(row);
  ops.append(kh29Button(kh28Selected===id?'Equipped':'Equip',()=>{kh29Select(id);kh29Close();}));
  for(let j=0;j<4;j++){
   const b=kh29Button(String(j+1),()=>{const i=kh29Slots.indexOf(id);if(i>=0)kh29Slots[i]=null;kh29Slots[j]=id;kh29Save();kh29RenderPanel();});b.title='Assign to slot '+(j+1);b.setAttribute('aria-label',b.title);b.classList.toggle('active',kh29Slots[j]===id);ops.append(b);}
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
 kh29Main.hidden=!visible||(!nearBag&&!drop&&!cache&&!kh29HasBag);
 kh29Active.hidden=!walk;kh29Belt.hidden=!kh29HasBag||!walk;kh29Tools.hidden=!kh29HasBag;kh29WheelButton.hidden=!walk;
 const prompt=nearBag?'Backpack · Pick up [X]':drop?kh28Gear[drop.id].n+' · Pick up [X]':cache?(kh29HasBag?'Equipment cache · Pick up [X]':'Backpack required · School'):'';
 if(kh29Pickup.textContent!==prompt)kh29Pickup.textContent=prompt;kh29Pickup.hidden=!prompt;
 const state=JSON.stringify([kh28Selected,kh28Bag.get(kh28Selected),kh29Slots,kh29Slots.map(n=>kh29Count(kh28Bag.get(n)))]);
 if(state!==kh29HUDState){
  kh29HUDState=state;const chosen=kh28Gear[kh28Selected];kh29Active.textContent=chosen?chosen.n+' · '+kh29Count(kh28Bag.get(kh28Selected)):'Hands';
  kh29HUDButtons.forEach((b,i)=>{const id=i===0?null:kh29Slots[i-1];const d=id===null?null:kh28Gear[id];const label=i===0?'Hands':d?.n||'Empty slot';
   b.innerHTML='<kbd>'+i+'</kbd>'+kh29SVG(i===0?kh29HandArt:d?kh29Icons[id]:'<path d="M5 12h14"/>')+'<span>'+label+'</span>'+(d?'<small>'+kh29Count(kh28Bag.get(id))+'</small>':'');
   b.disabled=i>0&&id===null;b.title=label;b.classList.toggle('active',i===0?kh28Selected===null:id!==null&&id===kh28Selected);b.setAttribute('aria-pressed',String(b.classList.contains('active')));});
 }
 kh29SchoolRoot.visible=!kh29HasBag&&Math.hypot(x-kh29School[0],z-kh29School[1])<75;
 if(kh29SchoolRoot.visible){
  kh29SchoolRoot.position.set(kh29School[0],Math.max(.09,groundFor(...kh29School))+.045,kh29School[1]);
  kh29WorldBag.position.y=.30+.045*Math.sin(life*3.1);kh29WorldBag.rotation.y=life*.67;
  kh29Glint.position.y=.78+Math.sin(life*3.1)*.056;kh29Glint.rotation.y=life*1.7;kh29Halo.material.opacity=.58+.22*Math.sin(life*3.1);
 }
 kh29Worn.visible=kh29HasBag&&thirdPerson&&avatar.r.visible&&!flight&&!inside&&!controlled&&!mounted&&!prayerActive;
 if(kh29Worn.visible){
  const spine=avatar.nodes.find(n=>n.name==='Spine2');avatar.r.updateMatrixWorld(true);
  if(spine){spine.getWorldPosition(kh29BagPeg);kh29BagPeg.y-=.17;}
  else kh29BagPeg.copy(avatar.r.localToWorld(kh29BagLook.set(0,1.22,0)));
  kh29BagLook.set(-Math.sin(avatar.r.rotation.y)*.19,0,-Math.cos(avatar.r.rotation.y)*.19);
  kh29Worn.position.copy(kh29BagPeg).add(kh29BagLook);kh29Worn.rotation.set(0,avatar.r.rotation.y,0,'YXZ');
 }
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
 kh29BareV.set(.239+Math.sin(life*4.3)*.005,-.37+Math.sin(life*5.9)*.008,-.47).applyQuaternion(camera.quaternion);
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
 if(e.repeat||!kh29HasBag||kh27Seat)return;
 if(c==='KeyI'&&kh29ModalAllowed('bag')&&!nearestAct('KeyI')){e.preventDefault();e.stopImmediatePropagation();kh29Open('bag');return;}
 if(!kh28Allowed())return;
 if(c==='Tab'&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();kh29Open('wheel');return;}
 if(/^(Digit|Numpad)[0-4]$/.test(c)){const i=Number(c.at(-1));e.preventDefault();e.stopImmediatePropagation();const id=i===0?null:kh29Slots[i-1];if(i===0||id!==null)kh29Select(id);}
},true);
