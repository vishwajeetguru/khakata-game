// Fictional arcade equipment. Quantities, hit rules and effects are game units.
const kh28Gear=[
 {n:'Pistol 9mm',c:0xefd291,r:26,d:38,t:.27,a:20,m:100},
 {n:'Rifle',c:0xc2dfed,r:42,d:58,t:.21,a:20,m:150},
 {n:'Stick',c:0xbf9d69,r:2.3,d:32,t:.47,a:Infinity},
 {n:'Knife',c:0xe4e6d9,r:1.7,d:48,t:.51,a:Infinity},
 {n:'Smoke',c:0xc4c8d5,r:11,d:0,t:.85,a:4,b:3.5},
 {n:'Bomb',c:0xffc377,r:10,d:100,t:1.15,a:3,b:2.4},
 {n:'Molotov',c:0xe88c50,r:9,d:72,t:1.05,a:3,b:2.0},
 {n:'Desi Katta',c:0xbda387,r:16,d:44,t:.52,a:9,m:35},
 {n:'Shotgun',c:0xd6ab78,r:20,d:62,t:.64,a:15,m:65}
];
const kh28Bag=new Map(),kh28Caches=[],kh28Down=new Map(),kh28Health=new WeakMap(),kh28Effects=[];
let kh28Selected=null,kh28AimLock=false,kh28AimPointer=null,kh28Near=null,kh28Init=false,kh28HudState='';
const kh28NextUseById=new Map(),kh28MID=new T.Vector2(),kh28AimRay=new T.Raycaster();
const kh42SpreadRay=new T.Ray(),kh42AxisX=new T.Vector3(),kh42AxisY=new T.Vector3();
const kh28CacheGeo=new T.BoxGeometry(.31,.21,.29),kh28EffectGeo=new T.SphereGeometry(1,8,6);
const kh28CacheMaterial=new T.MeshStandardMaterial({color:0x655137,roughness:.88});
const kh28Style=document.createElement('style');kh28Style.textContent=`
#kh28Kit{z-index:8;position:fixed;left:50%;bottom:clamp(124px,18vh,166px);transform:translateX(-50%);padding:.42em .72em;border:1px solid #95b8b872;border-radius:9px;background:#102730e8;color:#f6eedc;font:600 13px system-ui;pointer-events:none;text-align:center;max-width:min(74vw,560px)}
#kh28Reticle{z-index:8;position:fixed;left:50%;top:50%;width:17px;height:17px;transform:translate(-50%,-50%);border:1px solid #fff0bd;border-radius:50%;box-shadow:0 0 3px #111;pointer-events:none}#kh28Reticle::after{content:'';position:absolute;inset:7px;background:#fff7da;border-radius:50%}#kh28Reticle.khit{border-color:#ffb879;transform:translate(-50%,-50%) rotate(45deg);border-radius:2px}
body.clean #kh28Kit,body.clean #kh28Reticle,body.kh26TakingPhoto #kh28Kit,body.kh26TakingPhoto #kh28Reticle{display:none}
@media(pointer:coarse){#kh28Kit{bottom:max(14px,env(safe-area-inset-bottom));font-size:11px;max-width:47vw}}`;
document.head.append(kh28Style);
const kh28Hud=document.createElement('div'),kh28Reticle=document.createElement('div');
kh28Hud.id='kh28Kit';kh28Hud.hidden=true;kh28Reticle.id='kh28Reticle';kh28Reticle.hidden=true;kh28Reticle.setAttribute('aria-hidden','true');document.body.append(kh28Hud,kh28Reticle);
function kh28Allowed(){return !!window.ready&&!window.freeze&&!inside&&!settings.open&&!mapOpen&&!v18PhotoOn&&!flight&&!mounted&&!controlled&&!kh27Seat&&!prayerActive&&!v12Mode&&!window.kh28WheelOpen?.()&&!window.kh26PoseLocked?.();}
// Only designated in-game precincts holster combat; ordinary movement and items stay usable.
const kh43ProtectedZones=[[-31,-53,7.5],[-75,-24,7.5],[86,-24,8],[-168,-75,8.5],[0,-14,3.8],[45,14.3,4.5]];
function kh43ProtectedAt(u,v){return kh43ProtectedZones.some(([a,b,r])=>(u-a)**2+(v-b)**2<r*r);}
let kh43Notice=-99;
function kh43CanFight(notice=false){
 if(!kh43ProtectedAt(x,z))return true;
 if(notice&&life-kh43Notice>1.2){kh43Notice=life;message('Weapons holstered · protected landmark');}
 return false;
}
function kh28ActiveAim(){return kh43CanFight()&&(kh28AimLock||kh28AimPointer!==null);}
function kh28SeedCaches(){
 if(kh28Init||!window.ready)return;kh28Init=true;
 const locations=[null,null,[-44,-58],[139,-24],[0,-6.1],hillRoad[Math.floor(hillRoad.length*.77)],[80,-16]];
 locations.forEach((point,i)=>{
  if(!point||!Number.isFinite(point[0]+point[1]))return;
  let [a,b]=v9Safe(point[0],point[1],.31);if(!clearAt(a,b,.25,null)){const candidate=[[-101,-50],[83,-14],[16.7,-13.65],[1,120]].find(([u,v])=>clearAt(u,v,.31,null)&&kh28Caches.every(q=>Math.hypot(q.mesh.position.x-u,q.mesh.position.z-v)>5));if(!candidate)return;[a,b]=candidate;}
  const mesh=new T.Mesh(kh28CacheGeo,kh28CacheMaterial);mesh.position.set(a,groundFor(a,b)+.14,b);mesh.rotation.y=i*.83;street.add(mesh);
  kh28Caches.push({id:i,mesh,found:false});
 });
}
function kh28Find(){
 if(!kh28Allowed())return null;let best=null,dist=2.1;
 for(const c of kh28Caches){if(c.found)continue;const p=c.mesh.position,d=Math.hypot(x-p.x,z-p.z);if(d<dist&&Math.abs(p.y-groundFor(x,z))<1.8){best=c;dist=d;}}
 return best;
}
function kh28Cycle(){
 const a=[...kh28Bag.keys()];if(!a.length)return false;
 kh28Selected=a[(a.indexOf(kh28Selected)+1)%a.length];return true;
}
function kh28Collect(){const c=kh28Find();if(!c)return false;c.found=true;c.mesh.removeFromParent();kh28Bag.set(c.id,kh28Gear[c.id].a);kh28Selected=c.id;message(kh28Gear[c.id].n+' added to kit');return true;}
function kh28Puff(p,c,s,ttl,alpha=.65,tag=null,drift=null){
 while(kh28Effects.length>=18)kh28RemoveEffect(kh28Effects.shift());
 const m=new T.Mesh(kh28EffectGeo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:alpha,depthWrite:false}));m.position.copy(p);m.scale.setScalar(drift?s*.74:.09);street.add(m);kh28Effects.push({m,s,ttl,alpha,tag,drift,origin:drift?p.clone():null,start:life});
}
function kh28RemoveEffect(e){e.m.removeFromParent();e.m.material.dispose();}
function kh28Targets(){
 const list=[];
 for(const p of v8Victims()){
  if(kh28Down.has(p)||p.v8Fallen||p.v8Child||p===anjali||p.cartVendor||p.v11Shop)continue;
  const root=khNPCs.get(p)?.root||p.root;if(!root.visible)continue;
  list.push({p,root,h:1,r:.55,human:true});
 }
 for(const p of v9Animals){const root=p.actor.root;if(!kh28Down.has(p)&&root.visible)list.push({p,root,h:p.key==='basenji'?.33:.22,r:p.key==='basenji'?.48:.32,human:false});}
 for(const p of v9Pack){const root=p.root;if(!p.v9Managed&&!kh28Down.has(p)&&root.visible)list.push({p,root,h:p.cattle?.7:.38,r:p.cattle?.8:.48,human:false,legacy:true});}
 window.kh38Targets?.(list);
 return list;
}
function kh28Tone(id){
 if(window.kh29GameCue?.(id))return;
 if(villageSounds.muted)return;const a=villageSounds.wake(),bus=villageSounds.bus;if(!a||!bus)return;
 const f=[350,215,118,510,780,95,175][id],len=[.12,.15,.13,.09,.25,.32,.24][id],at=a.currentTime+.002,o=a.createOscillator(),g=a.createGain();
 o.type=id===1||id===5?'triangle':'sine';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.46,at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.06,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g).connect(bus);o.onended=()=>{o.disconnect();g.disconnect();};o.start(at);o.stop(at+len+.01);
}
function kh28Solid(u,v,y,ignore=null){
 const h=y-groundFor(u,v);if(h<.06)return true;
 if(h<3.2&&(villageTraffic.bus!==ignore&&villageTraffic.bus?.blocksPoint(u,v,.04)||window.kh27VehicleBlocks?.(u,v,.04,ignore)))return true;
 return h<4&&blocks.some(b=>{const [a,z,w,d]=b;return !b.kh23BusProxy&&!ignore?.solids?.includes(b)&&Math.abs(u-a)<w&&Math.abs(v-z)<d&&!window.v13SkipBlock?.(b,u,v);});
}
function kh28Cover(from,to,ignore=null){
 const d=from.distanceTo(to),n=Math.ceil(d/.32);
 for(let j=1;j<n;j++){const f=j/n;if(kh28Solid(from.x+(to.x-from.x)*f,from.z+(to.z-from.z)*f,from.y+(to.y-from.y)*f,ignore))return false;}
 return true;
}
let kh28HitUntil=-1;
function kh28Damage(q,damage,pt){
 if(q.kh38Seat){window.kh38Startle?.(q,pt);return;}
 const was=kh28Health.get(q.p)??(q.human?100:65),hp=was-damage;
 kh28Health.set(q.p,hp);window.kh32HitVoice?.(q,damage);kh28HitUntil=life+.23;if(!window.kh29Impact?.(pt,hp<=0,q.human))kh28Puff(pt,0xffcf8e,hp>0?.27:.45,.38,.57);
 if(hp>0){if(q.human)q.p.kh28YieldUntil=life+.45;else {q.p.wait=.4;q.p.rest=false;}return;}
 const p=q.root.position;q.p.kh28Defeated=true;
 if(q.human){q.p.v8Fallen=true;q.p.khShelter=false;v8Falls.delete(q.p);if(q.p===talkTarget)chatEnd=life;const shelter=rainActors.get(q.p);if(shelter?.umbrella)shelter.umbrella.visible=false;}
 kh28Down.set(q.p,{...q,at:life,pos:p.clone(),heading:q.root.rotation.y});
}
function kh28Use(){
 const id=kh28Selected,gun=window.kh41CombatConfig?.(id);
 if(!kh28Allowed()||!kh43CanFight(true)||id===null||!kh28ActiveAim()&&!gun||life<(kh28NextUseById.get(id)??0)||!kh28Bag.has(id))return false;
 const w=kh28Gear[id],a=kh28Bag.get(id);
 if(gun&&!window.kh41Consume?.(id))return false;
 if(a<=0){message(w.n+' is empty · choose another item');kh28NextUseById.set(id,life+.45);return false;}
 if(Number.isFinite(a))kh28Bag.set(id,a-1);
 kh28NextUseById.set(id,life+(gun?(window.kh42ShotCadence?.(id)??gun.cooldown):w.t));
 if(!gun||!window.kh42ShotAudio?.(gun.soundId))kh28Tone(id===7?0:id===8?1:id);
 window.kh31UsePulse?.(id);if(gun)window.kh42ShotVisual?.(id);
 camera.updateMatrixWorld();kh28AimRay.setFromCamera(kh28MID,camera);const ray=kh28AimRay.ray;
 const start=new T.Vector3(x,groundFor(x,z)+1.25,z);
 const targetPoint=q=>new T.Vector3(q.root.position.x,Math.max(groundFor(q.root.position.x,q.root.position.z),q.root.position.y)+q.h,q.root.position.z);
 const all=kh28Targets().map(q=>({q,p:targetPoint(q)}));
 if(w.b){
  const flat=Math.hypot(ray.direction.x,ray.direction.z)||1;
  const end=new T.Vector3(x,0,z);let lx=x,lz=z;
  for(let j=.65;j<=w.r;j+=.44){const u=x+ray.direction.x*j/flat,v=z+ray.direction.z*j/flat,y=groundFor(u,v)+.4;
   if(kh28Solid(u,v,y))break;lx=u;lz=v;}
  end.set(lx,groundFor(lx,lz)+.4,lz);kh28Puff(end,w.c,w.b,id===4?2.7:id===5?.52:1.5,id===4?.55:.72);
  if(w.d)for(const {q,p} of all)if(Math.hypot(p.x-end.x,p.z-end.z)<w.b&&!q.kh38Seat&&kh28Cover(end,p))kh28Damage(q,w.d,p);
 }else{
  const hits=new Map(),pellets=gun?.pellets??1,spread=gun?.spread??0;
  if(spread){
   kh42AxisX.set(1,0,0).applyQuaternion(camera.quaternion);
   kh42AxisY.set(0,1,0).applyQuaternion(camera.quaternion);
  }
  // Aggregate virtual hits before dispatch, so a volley cannot replay a seated NPC transition.
  for(let i=0;i<pellets;i++){
   let shot=ray;
   if(spread){
    const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*spread;
    kh42SpreadRay.copy(ray);kh42SpreadRay.direction.addScaledVector(kh42AxisX,Math.cos(a)*r).addScaledVector(kh42AxisY,Math.sin(a)*r).normalize();
    shot=kh42SpreadRay;
   }
   const hit=window.kh31ReticleTarget?.(shot,start,all,w);
   if(hit){const old=hits.get(hit.q.p);if(old)old.damage+=gun?.damage??w.d;else hits.set(hit.q.p,{...hit,damage:gun?.damage??w.d});}
  }
  if(hits.size){for(const hit of hits.values())kh28Damage(hit.q,hit.damage,hit.p);}
  else{const fx=start.clone().addScaledVector(ray.direction,id<2?1.1:.75);kh28Puff(fx,w.c,id<2?.14:.23,.18,.5);}
 }
 return true;
}
function kh28RemoveFrom(list,item){const i=list.indexOf(item);if(i>=0)list.splice(i,1);}
function kh28Retire(q){
 if(window.kh38Retire?.(q))return;
 const p=q.p;
 if(q.human){kh28RemoveFrom(folk,p);kh28RemoveFrom(mintPeople,p);const a=khNPCs.get(p);a?.root.removeFromParent();khNPCs.delete(p);p.root.removeFromParent();p.root.position.set(1e5,-100,1e5);}
 else{
  if(q.legacy){kh28RemoveFrom(v9Pack,p);if(p.targetAction)kh28RemoveFrom(actions,p.targetAction);for(const [key,value] of companions)if(value===p)companions.delete(key);}
  else kh28RemoveFrom(v9Animals,p);
  if(p.old){kh28RemoveFrom(v9Pack,p.old);if(p.old.targetAction)kh28RemoveFrom(actions,p.old.targetAction);p.old.root.removeFromParent();p.old.root.position.set(1e5,-100,1e5);}
  q.root.removeFromParent();q.root.position.set(1e5,-100,1e5);
 }
}
function kh28CombatFrame(dt){
 kh28SeedCaches();if(!kh28Allowed()||!kh43CanFight()){kh28AimLock=false;kh28AimPointer=null;}
 for(const [p,q] of kh28Down){let age=life-q.at;
  if(q.human&&age>=.30&&!q.kh34Marked){q.kh34Marked=true;window.kh34MarkFall?.(q.pos,true);}
  if(age>=12){kh28Retire(q);kh28Down.delete(p);continue;}
  const r=(q.human?khNPCs.get(p)?.root:null)||q.root;r.position.copy(q.pos);r.rotation.order='YXZ';r.rotation.y=q.heading;r.rotation.x=-Math.min(1,age/.35)*Math.PI/2;window.kh29DownPose?.(q,r,age);r.visible=Math.hypot(x-q.pos.x,z-q.pos.z)<55;
 }
 for(let i=kh28Effects.length-1;i>=0;i--){const e=kh28Effects[i],t=(life-e.start)/e.ttl;if(t>=1){kh28RemoveEffect(e);kh28Effects.splice(i,1);}else if(e.drift){
  const sec=Math.max(0,life-e.start),d=e.drift,p=e.m.position,o=e.origin;
  p.set(o.x+d.x*sec,o.y+d.y*sec-2.65*sec*sec,o.z+d.z*sec);p.y=Math.max(p.y,groundFor(p.x,p.z)+.042);
  const size=e.s*(.75+.40*Math.sin(Math.PI*t));e.m.scale.set(size*.77,size*1.15,size*.77);e.m.material.opacity=e.alpha*Math.pow(1-t,.67);
 }else{e.m.scale.setScalar(.09+e.s*t);e.m.material.opacity=e.alpha*(1-t);}}
 kh28Near=kh28Find();const off=!kh28Allowed(),aim=!off&&kh28ActiveAim();
 const k=off?'off':kh28Selected===null?'empty':'ready';if(document.body.dataset.kh28Combat!==k)document.body.dataset.kh28Combat=k;
 kh28HeldFrame(aim,off||!kh43CanFight(),dt);window.kh37BeamFrame?.();window.kh29Reactions?.(aim&&kh28Selected!==null);window.kh32AimVoice?.(aim);kh28Reticle.hidden=!aim;kh28Reticle.classList.toggle('khit',life<kh28HitUntil);
 const selected=kh28Gear[kh28Selected],ammo=kh28Bag.get(kh28Selected);
 const s=off?'':[selected?selected.n+' · '+(Number.isFinite(ammo)?ammo:'∞')+' · 7 Switch':''].filter(Boolean).join('    |    ');
 if(s!==kh28HudState){kh28HudState=s;kh28Hud.textContent=s;kh28Hud.hidden=!s;}
}
window.kh28CombatFrame=kh28CombatFrame;
window.kh28CombatStatus=()=>({equipped:kh28Gear[kh28Selected]?.n??null,count:kh28Bag.size,near:!!kh28Near,aiming:kh28ActiveAim(),allowed:kh28Allowed()});
window.kh28CombatTouch=action=>{
 if(!kh28Allowed())return false;
 if(action==='loot')return kh28Collect();if(action==='next')return kh28Cycle();
 if(action==='aim'&&kh28Selected!==null){if(!kh43CanFight(true))return true;kh28AimLock=!kh28AimLock;return true;}
 if(action==='fire')return kh28Use();return false;
};
canvas.addEventListener('contextmenu',e=>{if(kh28Allowed())e.preventDefault();});
let kh42MousePointer=null,kh42MouseFire=null,kh42KeyFire=false;
const kh42FireCode=code=>code==='Digit9'||code==='Numpad9';
const kh42GunInput=()=>kh28Allowed()&&!!window.kh41CombatConfig?.(kh28Selected);
window.kh42InputCancel=()=>{kh42MouseFire=null;kh42KeyFire=false;window.kh42ClearTrigger?.();};
function kh42AimMouse(id){if(!kh43CanFight(true))return;kh28AimPointer=id??kh42MousePointer??-1;}
function kh42DownMouse(e){
 e.preventDefault();e.stopImmediatePropagation();
 if(kh42MouseFire!==null)return;
 kh42MouseFire=e.pointerId??kh42MousePointer??-1;
 window.kh42TriggerDown?.('mouse',kh42MouseFire);
}
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||!kh28Allowed())return;
 if(e.button===0||e.button===2){kh42MousePointer=e.pointerId;window.kh41CaptureLook?.(e);}
 if(window.kh41BoxPointer?.(e))return;
 if(e.button===2){kh42AimMouse(e.pointerId);return;}
 if(e.button!==0)return;
 if(kh42GunInput()){kh42DownMouse(e);return;}
 if(kh28ActiveAim()){e.preventDefault();e.stopImmediatePropagation();kh28Use();}
},true);
// The second physical mouse button only emits mousedown. Handle either chord order.
canvas.addEventListener('mousedown',e=>{
 if(!kh28Allowed())return;
 if((e.button===2||e.button===0&&(e.buttons&2))&&window.kh41BoxPointer?.(e))return;
 if(e.button===2&&kh42GunInput()){
  kh42AimMouse();if(document.pointerLockElement!==canvas&&!pointer)pointer=[e.clientX,e.clientY];return;
 }
 if(e.button!==0)return;
 if(kh42GunInput()){kh42DownMouse(e);return;}
 if((e.buttons&2)&&kh28ActiveAim()){e.preventDefault();e.stopImmediatePropagation();kh28Use();}
},true);
function kh42MouseUp(e){
 if(e.pointerType==='touch')return;
 if((e.button===0||e.buttons===0)&&kh42MouseFire!==null){const id=kh42MouseFire;kh42MouseFire=null;window.kh42TriggerUp?.('mouse',id);}
 if(e.button===2||e.buttons===0){kh28AimPointer=null;if(document.pointerLockElement!==canvas)pointer=null;}
 if(e.buttons===0)kh42MousePointer=null;
}
window.addEventListener('mouseup',kh42MouseUp,true);
window.addEventListener('pointerup',kh42MouseUp,true);
for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>{
 if(e.pointerType==='touch')return;
 const fire=kh42MouseFire!==null&&(kh42MouseFire===e.pointerId||kh42MouseFire===-1&&e.target===canvas);
 const aim=kh28AimPointer!==null&&(kh28AimPointer===e.pointerId||kh28AimPointer===-1&&e.target===canvas);
 if(!fire&&!aim)return;kh42MousePointer=null;kh28AimPointer=null;window.kh42InputCancel();
},true);
function kh42SuspendInput(){kh28AimLock=false;kh28AimPointer=null;kh42MousePointer=null;window.kh42InputCancel();}
window.addEventListener('blur',kh42SuspendInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)kh42SuspendInput();});
let kh42OwnedLock=document.pointerLockElement===canvas;
document.addEventListener('pointerlockchange',()=>{const has=document.pointerLockElement===canvas;if(kh42OwnedLock&&!has)kh42SuspendInput();kh42OwnedLock=has;});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
 if(kh42GunInput()&&(kh42FireCode(e.code)||e.code==='KeyB')){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat)return;
  if(e.code==='KeyB'){window.kh42CycleMode?.();return;}
  if(!kh42KeyFire){kh42KeyFire=true;window.kh42TriggerDown?.('key');}
  return;
 }
 if(e.repeat)return;
 const action={KeyX:'loot',Digit7:'next',Digit8:'aim',Digit9:'fire'}[e.code];if(!action||!kh28Allowed())return;
 if(window.kh28CombatTouch(action)||action==='fire'){e.preventDefault();e.stopImmediatePropagation();}
},true);
window.addEventListener('keyup',e=>{if(kh42FireCode(e.code)&&kh42KeyFire){kh42KeyFire=false;window.kh42TriggerUp?.('key');}},true);

// Stylized held-item silhouettes use the game rig, never external weapon assets.
const kh28Held=new T.Group(),kh28CamRight=new T.Vector3(),kh28CamUp=new T.Vector3(),kh28CamForward=new T.Vector3(),kh28Hand=avatar.nodes.find(n=>n.name==='RightHand');
kh28Held.visible=false;street.add(kh28Held);
const kh28Shapes=kh28Gear.map(({c},i)=>{
 const g=new T.Group();kh28Held.add(g);g.visible=false;
 const shell=new T.MeshStandardMaterial({color:c,roughness:.65}),dark=new T.MeshStandardMaterial({color:0x2d3a35,roughness:.82});
 if(i<2){box(g,shell,0,.027,.075,.065,.08,i===0?.23:.38);box(g,dark,0,-.033,.005,.057,.11,.083);}
 else if(i<4){box(g,shell,0,.007,.12,i===2?.076:.037,i===2?.078:.056,i===2?.54:.22);box(g,dark,0,.008,-.027,.066,.068,.11);}
 else {ell(g,shell,0,.066,0,.048,i===6?.108:.064,.049);box(g,dark,0,i===6?.172:.136,0,.045,.036,.041);}
 return g;
});
const kh28HalfTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
function kh28HeldFrame(aim,off,dt){
 if(window.kh31Grip?.(aim,off,dt))return;
 kh28Held.visible=!off&&kh28Selected!==null;if(!kh28Held.visible)return;
 kh28Shapes.forEach((m,i)=>{m.visible=i===kh28Selected;});
 if(thirdPerson&&kh28Hand&&avatar.r.visible){
  if(aim){const goal=avatar.r.localToWorld(new T.Vector3(-.20,1.28,.46));v12Reach(avatar,['RightArm','RightForeArm','RightHand'],goal);}
  kh28Hand.getWorldPosition(kh28Held.position);kh28Held.rotation.set(aim?-.05:1.17,avatar.r.rotation.y,0,'YXZ');
 }else{
  kh28CamForward.set(0,0,-1).applyQuaternion(camera.quaternion);kh28CamRight.set(1,0,0).applyQuaternion(camera.quaternion);kh28CamUp.set(0,1,0).applyQuaternion(camera.quaternion);
  kh28Held.position.copy(camera.position).addScaledVector(kh28CamForward,.48).addScaledVector(kh28CamRight,aim?.095:.24).addScaledVector(kh28CamUp,aim?-.17:-.29);
  kh28Held.quaternion.copy(camera.quaternion).multiply(kh28HalfTurn);
 }
 window.kh29HeldPose?.(aim,kh28Selected,kh28Held,kh28Hand);
}
