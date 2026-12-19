// The following are fictional arcade values; counts are kept in the existing backpack.
const kh41Guns={
 0:{fireMode:'semi',modes:['semi','burst'],burstCount:3,burstInterval:.08,cooldown:.20,magSize:15,reload:1.05,recoil:.58,damage:38,pellets:1,spread:0,soundId:'pistol',hipFov:72,adsFov:53},
 1:{fireMode:'auto',modes:['auto','burst','semi'],burstCount:3,burstInterval:.08,cooldown:.11,magSize:24,starterTotal:48,reload:1.28,recoil:.72,damage:42,pellets:1,spread:0,soundId:'rifle',hipFov:72,adsFov:49},
 7:{fireMode:'semi',modes:['semi'],burstCount:1,burstInterval:0,cooldown:.52,magSize:1,reload:1.12,recoil:.95,damage:58,pellets:1,spread:.03,soundId:'katta',hipFov:72,adsFov:54},
 8:{fireMode:'semi',modes:['semi'],burstCount:1,burstInterval:0,cooldown:.64,magSize:5,reload:1.37,recoil:1.05,damage:14,pellets:7,spread:.055,soundId:'shotgun',hipFov:72,adsFov:53}
};
for(const [key,p] of Object.entries(kh41Guns)){
 const gear=kh28Gear[key];gear.t=p.cooldown;gear.d=p.damage;
 if(p.starterTotal!=null)gear.a=p.starterTotal;
 Object.assign(p,{hipPos:[.298,-.342,-1.16],adsPos:[0,-.217,-1.16],fireRate:1/p.cooldown});
}
const kh41Magazine=new Map(),kh41StoredKey='khakata-v41-magazines';
let kh41Reloading=null,kh41LastShot=-60,kh41ShotSlot=-1,kh41SwapAt=-30;
const kh41Opts=id=>kh41Guns[id]??null;
window.kh41CombatConfig=id=>kh41Opts(id);

// Keep input ownership separate from a committed burst. Ordinary release stops
// Auto immediately, but cancels a burst only on lost focus, swap, or reload.
const kh42Held=new Map(),kh42Modes=new Map();
let kh42TriggerId=null,kh42Burst=null;
const kh42Mode=id=>kh42Modes.get(id)??kh41Opts(id)?.fireMode;
const kh42Due=id=>Math.max(kh28NextUseById.get(id)??0,kh41SwapAt+.18);
window.kh42FireMode=kh42Mode;
window.kh42ShotCadence=id=>kh42Burst?.id===id&&kh42Burst.remaining>1?kh41Opts(id).burstInterval:kh41Opts(id)?.cooldown;
window.kh42ClearTrigger=()=>{kh42Held.clear();kh42TriggerId=null;kh42Burst=null;};
window.kh42TriggerUp=(source,pid)=>{
 if(!kh42Held.has(source))return false;
 if(pid!=null&&kh42Held.get(source)!=null&&pid!==kh42Held.get(source))return false;
 kh42Held.delete(source);
 if(!kh42Held.size)kh42TriggerId=null;
 return true;
};
function kh42BurstStep(){
 const b=kh42Burst;if(!b)return;
 if(kh28Selected!==b.id||kh41Reloading){kh42Burst=null;return;}
 if(life<b.nextAt||life<kh42Due(b.id))return;
 const fired=kh28Use();
 if(!fired||--b.remaining<=0){kh42Burst=null;return;}
 b.nextAt=life+kh41Opts(b.id).burstInterval;
}
window.kh42TriggerDown=(source,pid)=>{
 const id=kh28Selected,p=kh41Opts(id);
 if(!p||!kh28Allowed()||!kh43CanFight(true))return false;
 if(kh42Held.has(source))return true;
 kh42Held.set(source,pid??null);if(kh42Held.size>1)return true;
 kh42TriggerId=id;
 if(kh42Mode(id)==='burst'){
  if(!kh42Burst&&!kh41Reloading){
   kh42Burst={id,remaining:p.burstCount,nextAt:Math.max(life,kh42Due(id))};
   kh42BurstStep();
  }
 }else if(life>=kh42Due(id))kh28Use();
 return true;
};
window.kh42CycleMode=()=>{
 const id=kh28Selected,p=kh41Opts(id);if(!p||!kh28Allowed())return false;
 const m=p.modes[(p.modes.indexOf(kh42Mode(id))+1)%p.modes.length];
 window.kh42ClearTrigger();kh42Modes.set(id,m);
 message(p.soundId==='katta'?'Desi Katta · Semi':kh28Gear[id].n+' · '+m[0].toUpperCase()+m.slice(1));
 return true;
};
function kh42TriggerFrame(){
 if(!kh28Allowed()||!kh43CanFight()||!kh41Opts(kh28Selected)||kh42TriggerId!==null&&kh42TriggerId!==kh28Selected){
  window.kh42ClearTrigger();return;
 }
 if(kh42Burst){kh42BurstStep();return;}
 if(!kh41Reloading&&kh42Held.size&&kh42TriggerId===kh28Selected&&kh42Mode(kh28Selected)==='auto'&&life>=kh42Due(kh28Selected))kh28Use();
}
const kh42Known=id=>kh28Bag.has(id)||kh29Found.has(id)||kh29Stash.has(id)||kh29Drops.has(id);
try{
 const saved=JSON.parse(localStorage.getItem(kh41StoredKey)||'[]');
 if(Array.isArray(saved))for(const pair of saved)if(Array.isArray(pair)&&kh41Opts(pair[0])&&kh42Known(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=0)kh41Magazine.set(pair[0],pair[1]);
}catch{}
function kh41SaveMagazine(){try{localStorage.setItem(kh41StoredKey,JSON.stringify([...kh41Magazine].filter(([id])=>kh42Known(id))));}catch{}}
function kh41Ammo(id){
 const p=kh41Opts(id),total=kh28Bag.get(id);
 if(!p||!Number.isFinite(total))return null;
 if(!kh41Magazine.has(id))kh41Magazine.set(id,Math.min(p.magSize,total));
 const mag=Math.max(0,Math.min(p.magSize,total,kh41Magazine.get(id)));
 return {mag,reserve:Math.max(0,total-mag),size:p.magSize,reloading:kh41Reloading?.id===id};
}
window.kh41AmmoRead=kh41Ammo;
window.kh41SlotChanged=()=>{
 window.kh42ClearTrigger();kh41Reloading=null;kh41SwapAt=life;kh41LastShot=-60;
};
// Dropped or stored gear keeps its loaded rounds, including an empty magazine.
window.kh41Removed=id=>{if(kh41Opts(id))kh41SaveMagazine();};
function kh41StartReload(){
 if(!kh28Allowed()||!kh41Opts(kh28Selected))return false;
 const id=kh28Selected,a=kh41Ammo(id),p=kh41Opts(id);
 if(!a||kh41Reloading)return true;
 if(a.mag===p.magSize){message('Magazine full');return true;}
 if(a.reserve<=0){message('No reserve ammo · visit Paan Tapri');return true;}
 kh42Burst=null;kh41Reloading={id,at:life,end:life+p.reload};villageSounds.menuCue('select');return true;
}
window.kh41ReloadKey=kh41StartReload;
window.kh41Consume=id=>{
 const a=kh41Ammo(id);if(!a||kh41Reloading||life-kh41SwapAt<.18)return false;
 if(!a.mag){
  if(a.reserve>0)kh41StartReload();
  else{message('No ammo · visit Paan Tapri');window.kh42ClearTrigger();kh28NextUseById.set(id,life+.25);}
  return false;
 }
 kh41Magazine.set(id,a.mag-1);kh41LastShot=life;kh41ShotSlot=id;kh41SaveMagazine();return true;
};
window.kh41ShotState=()=>{
 const p=kh41Opts(kh28Selected),age=life-kh41LastShot,s=kh41Reloading;
 return {allowed:!!p,age,flash:kh41ShotSlot===kh28Selected&&age>=0&&age<.06,
  recoil:p&&kh41ShotSlot===kh28Selected&&age>=0&&age<.22?p.recoil*(1-age/.22)**2:0,
  reload:s&&s.id===kh28Selected?clamp((life-s.at)/(s.end-s.at),.001,.999):0,
  swap:clamp((life-kh41SwapAt)/.30,0,1)};
};
// Real mouse gestures can lock the pointer in both on-foot camera views; browser refusal leaves drag-look available.
window.kh41CaptureLook=e=>{
 if(!e?.isTrusted||document.pointerLockElement||e.pointerType==='touch'||!kh28Allowed()||!canvas.requestPointerLock)return;
 try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}
};
document.addEventListener('pointerlockchange',()=>{pointer=null;});
function kh41ReleaseLook(){
 if(document.pointerLockElement===canvas&&(!kh28Allowed()||kh57LookBlocked()))document.exitPointerLock?.();
}
const kh41AmmoFrame=window.kh28CombatFrame;
window.kh28CombatFrame=(dt)=>{
 kh41ReleaseLook();
 const s=kh41Reloading;
 if(s){
  if(!kh28Allowed()||kh28Selected!==s.id||!kh28Bag.has(s.id))kh41Reloading=null;
  else if(life>=s.end){
   kh41Magazine.set(s.id,Math.min(kh41Opts(s.id).magSize,kh28Bag.get(s.id)));kh41Reloading=null;
   kh41SaveMagazine();kh29Save();villageSounds.menuCue('select');
  }
 }
 kh42TriggerFrame();
 const r=kh41AmmoFrame(dt);
 if(!thirdPerson&&kh28Allowed()&&kh41Opts(kh28Selected))kh28Reticle.hidden=(window.kh37AimState?.().mix||0)>.92;
 return r;
};
