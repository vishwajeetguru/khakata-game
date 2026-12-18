// Paan Tapri gear, shared refills, contextual pickup, and the game HUD.
const kh32Caps={0:100,1:150,7:35,8:65},kh41TapriGear=[0,1,7,8];
let kh32SupplyNext=-1,kh32HandsNext=-1,kh32HandAt=-10,kh32HP=100,kh32PrevAir=false,kh32Peak=0,kh32HpAt=-20;
const kh33PaanShops=marketUpdate.shops.filter(s=>s.open&&s.label.includes('पान')).flatMap(shop=>{
 const su=Math.sin(shop.a),cv=Math.cos(shop.a),choices=[];
 for(const d of [1.40,1.65,1.95,2.25,2.60,2.95,3.30]){
  for(const lateral of [0,-.50,.50,-.84,.84]){
   const u=shop.x+su*d+cv*lateral,v=shop.z+cv*d-su*lateral;
   if(clearAt(u,v,.33,null)&&Math.abs(groundFor(u,v)-groundFor(shop.x,shop.z))<.45)
    choices.push({u,v,shop,score:d+.55*Math.abs(lateral)+(roadNear(u,v,.12)?1.1:0)});
  }
 }
 choices.sort((a,b)=>a.score-b.score);return choices.slice(0,1);
});
kh33PaanShops.forEach(({u,v,shop},i)=>destination('Paan Tapri Shop '+(i+1)+' · Gear & Ammo',u,v,shop.a,-.11));
function kh32SupplyNear(){
 if(!kh28Allowed())return null;
 return kh33PaanShops.find(({u,v,shop})=>Math.hypot(x-u,z-v)<2.25&&(x-shop.x)*Math.sin(shop.a)+(z-shop.z)*Math.cos(shop.a)>.68)||null;
}
const kh36StarterNeeded=id=>!kh28Bag.has(id)&&!kh29Found.has(id)&&!kh29Stash.has(id)&&!kh29Drops.has(id);
function kh36TapriCollect(){
 if(!kh32SupplyNear())return false;
 if(!kh29HasBag)return true;
 const needed=kh41TapriGear.filter(kh36StarterNeeded);
 if(needed.length){
  for(const id of needed){kh28Bag.set(id,kh28Gear[id].a);kh29Found.add(id);kh29PickSlot(id);}
  if(kh28Selected===null)kh29Select(needed[0]);
  kh29Save();villageSounds.menuCue('select');message('Gear collected · come back to the Paan Tapri for ammo');return true;
 }
 const id=kh28Selected;
 if(!kh32Caps[id]||!kh28Bag.has(id)){message('Equip a firearm to refill its ammo');return true;}
 if(kh28Bag.get(id)>=kh32Caps[id]){message(kh28Gear[id].n+' ammo is full');return true;}
 if(life<kh32SupplyNext){message('Paan Tapri restocks in '+Math.ceil(kh32SupplyNext-life)+' s');return true;}
 kh28Bag.set(id,kh32Caps[id]);kh32SupplyNext=life+18;kh29Save();villageSounds.menuCue('select');
 message('Paan Tapri · '+kh28Gear[id].n+' refilled to '+kh32Caps[id]);return true;
}
const kh32OriginalCollect=kh28Collect;
kh28Collect=()=>kh36TapriCollect()||kh32OriginalCollect();
function kh36PickupAction(){
 if(!kh28Allowed())return null;
 if(kh32SupplyNear()){
  if(!kh29HasBag)return {label:'Backpack first',tip:'School classroom · Seth Bansidhar Vidyalaya',blocked:true};
  if(kh41TapriGear.some(kh36StarterNeeded))return {label:'Collect gear',tip:'Paan Tapri'};
  return {label:'Collect ammo',tip:''};
 }
 if(kh29SchoolNear())return {label:'Pick up backpack',tip:''};
 const drop=kh29ClosestDrop();
 if(drop)return {label:'Pick up '+kh28Gear[drop.id].n,tip:''};
 if(kh28Find())return kh29HasBag?{label:'Collect item',tip:''}:{label:'Backpack first',tip:'School classroom · Seth Bansidhar Vidyalaya',blocked:true};
 return null;
}
const kh36Prompt=kh29Button('',()=>{if(kh36PickupAction()?.blocked){if(!mapOpen)toggleMap();return;}kh28Collect();},'kh34AmmoPrompt kh36PickupPrompt kh39Interact');
kh36Prompt.hidden=true;
const kh36PromptCopy=kh29El('div','kh36PromptCopy'),kh36Label=kh29El('span'),kh36Tip=kh29El('small');
kh36PromptCopy.append(kh36Label,kh36Tip);
const kh39PromptKey=kh29El('kbd','','X');kh36Prompt.append(kh39PromptKey,kh36PromptCopy);
kh36Prompt.addEventListener('pointerdown',e=>e.stopPropagation());
document.body.append(kh36Prompt);
window.kh36PickupAction=kh36PickupAction;
const kh32PriorStatus=window.kh28CombatStatus;
window.kh28CombatStatus=()=>{const s=kh32PriorStatus(),pick=kh36PickupAction();return {...s,itemId:kh28Selected,near:!!pick&&!pick.blocked,pickLabel:pick?.label,pickHint:pick?.tip,hands:kh28Allowed()&&kh28Selected===null};};
const kh32Vitals=kh29El('div','kh32Vitals');kh32Vitals.id='kh32Vitals';
function kh32MakeMeter(key,label){
 const row=kh29El('div','kh32Meter'),name=kh29El('span','',label),meter=document.createElement('progress'),output=kh29El('output','','100');
 meter.id='kh32'+key;meter.max=100;meter.value=100;meter.setAttribute('aria-label',label);output.id=meter.id+'Text';row.append(name,meter,output);kh32Vitals.append(row);return {meter,output};
}
const kh32Endurance=kh32MakeMeter('Stamina','Stamina'),kh32Health=kh32MakeMeter('HP','HP');
kh29Main.append(kh32Vitals);
const kh32Quick=kh29El('div','kh32Quick');
const kh32Throw=kh29Button('',()=>{
 const items=[4,5,6].filter(id=>Number(kh28Bag.get(id))>0);if(items.length)kh29Select(items[(items.indexOf(kh28Selected)+1)%items.length]);
});
const kh32Med=kh29Button('',()=>{});kh32Med.disabled=true;kh32Med.title='No medkit equipped';kh32Med.setAttribute('aria-label','No medkit equipped');kh32Med.innerHTML=kh29SVG('<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M9 8V5h6v3m-3 3v6m-3-3h6"/>')+'<span>Medkit</span>';
kh32Quick.append(kh32Throw,kh32Med);kh29Main.append(kh32Quick);
let kh32QuickSig='';
function kh32MeterVal(widget,n){
 const v=Math.max(0,Math.min(100,Math.round(n)));
 if(widget.meter.value!==v)widget.meter.value=v;
 if(widget.output.textContent!==String(v))widget.output.textContent=String(v);
}
function kh32VItalStep(dt){
 if(!window.ready)return;
 const air=!!kh26Locomotion.air,isWalking=!flight&&!inside&&!mounted&&!controlled&&!v18PhotoOn;
 if(isWalking&&air){const h=kh28WalkGround(x,z)+kh26Locomotion.height;kh32Peak=kh32PrevAir?Math.max(h,kh32Peak):h;}
 if(isWalking&&kh32PrevAir&&!air){
  const delta=kh32Peak-kh28WalkGround(x,z);
  if(delta>=2.2&&delta<45){kh32HP=Math.max(1,kh32HP-Math.min(35,(delta-1.25)*7));kh32HpAt=life;}
 }
 kh32PrevAir=isWalking&&air;
 if(!air&&life-kh32HpAt>5&&kh32HP<100)kh32HP=Math.min(100,kh32HP+dt*8);
}
tick(kh32VItalStep);
function kh32HUD(){
 const pick=kh36PickupAction(),show=!!pick&&!kh29Overlay&&kh26LifeMenu.hidden&&!settings.open&&!mapOpen&&!v18PhotoOn&&performance.now()>=tipUntil&&!document.body.classList.contains('clean');
 if(kh36Prompt.hidden===show)kh36Prompt.hidden=!show;
 if(show&&(kh36Label.textContent!==pick.label||kh36Tip.textContent!==pick.tip)){
  kh36Label.textContent=pick.label;kh36Tip.textContent=pick.tip;
  kh36Tip.hidden=!pick.tip;kh36Prompt.dataset.blocked=String(!!pick.blocked);kh39PromptKey.textContent=pick.blocked?'⇧ M':'X';
  kh36Prompt.setAttribute('aria-keyshortcuts',pick.blocked?'Shift+M':'X');
  kh36Prompt.setAttribute('aria-label',pick.blocked?'Backpack first. Open map to find the school.':pick.label+' (X)'+(pick.tip?' · '+pick.tip:''));
 }
 const walk=kh28Allowed(),s=window.kh26PlayerTest?.state?.();
 kh32Vitals.hidden=!walk;kh32Quick.hidden=!walk;
 kh32MeterVal(kh32Endurance,s?.staminaOn?s.stamina:100);kh32Endurance.meter.title=s?.staminaOn?'Sprint stamina':'Stamina limit is off in Settings';
 kh32MeterVal(kh32Health,kh32HP);
 const ids=[4,5,6].filter(id=>Number(kh28Bag.get(id))>0),id=ids.includes(kh28Selected)?kh28Selected:ids[0],n=kh28Bag.get(id)||0;
 const sig=String(id)+':'+n+':'+kh28Selected;
 if(kh32QuickSig!==sig){
  kh32QuickSig=sig;kh32Throw.disabled=id===undefined;kh32Throw.classList.toggle('active',id!==undefined&&id===kh28Selected);
  const text=id===undefined?'Throwable':kh28Gear[id].n+' ×'+n;
  kh32Throw.innerHTML=kh29SVG(kh29Icons[id??4])+'<span>'+text+'</span>';kh32Throw.setAttribute('aria-label',text);kh32Throw.title=text;
 }
}
const kh32Frame=window.kh28CombatFrame;
window.kh28CombatFrame=(dt)=>{kh32Frame(dt);kh32HUD();
 const f=window.kh32HandSwing?.()||0;
 if(f>.06&&thirdPerson&&avatar.r.visible&&kh28Selected===null&&kh28Allowed()){
  const hand=avatar.r.localToWorld(new T.Vector3(-.19,1.26+.03*f,.22+.31*f));v12Reach(avatar,['RightArm','RightForeArm','RightHand'],hand);
 }
};
function kh32HandUse(){
 if(window.kh41BoxingTouch)return window.kh41BoxingTouch('punch');
 if(!kh28Allowed()||kh28Selected!==null||!kh28ActiveAim()||life<kh32HandsNext)return false;
 kh32HandsNext=life+.60;kh32HandAt=life;
 camera.updateMatrixWorld();kh28AimRay.setFromCamera(kh28MID,camera);
 const start=new T.Vector3(x,kh28WalkGround(x,z)+1.19,z);
 const all=kh28Targets().map(q=>({q,p:new T.Vector3(q.root.position.x,Math.max(groundFor(q.root.position.x,q.root.position.z),q.root.position.y)+q.h,q.root.position.z)}));
 const hit=window.kh31ReticleTarget?.(kh28AimRay.ray,start,all,{r:2.12});
 if(hit){kh28Damage(hit.q,20,hit.p);kh28Tone(2);}
 return true;
}
window.kh32HandSwing=()=>{
 if(window.kh41BoxingState)return 0;
 const d=life-kh32HandAt;return d>=0&&d<.35?Math.sin(Math.PI*d/.35):0;
};
const kh32OldCombatTouch=window.kh28CombatTouch;
window.kh28CombatTouch=action=>{
 if(kh28Allowed()&&kh28Selected===null){
  if(action==='aim'){if(window.kh41BoxingTouch)return window.kh41BoxingTouch('guard');kh28AimLock=!kh28AimLock;return true;}
  if(action==='fire')return kh32HandUse();
 }
 return kh32OldCombatTouch(action);
};
const kh32OldUse=kh28Use;
kh28Use=()=>kh28Selected===null?kh32HandUse():kh32OldUse();
window.kh32SupplyState=()=>({shops:kh33PaanShops.map(({u,v,shop})=>({label:shop.label,lane:shop.idx,spot:[u,v]})),next:kh32SupplyNext,hp:kh32HP,stamina:window.kh26PlayerTest?.state?.().stamina,near:!!kh32SupplyNear(),pick:kh36PickupAction()});
