// The following are fictional arcade values; counts are kept in the existing backpack.
const kh41Guns={
 0:{magSize:15,hipFov:72,adsFov:53,reload:1.05,recoil:.58},
 1:{magSize:24,hipFov:72,adsFov:49,reload:1.28,recoil:.78},
 7:{magSize:1,hipFov:72,adsFov:54,reload:1.12,recoil:.90},
 8:{magSize:5,hipFov:72,adsFov:53,reload:1.37,recoil:1}
};
for(const [key,p] of Object.entries(kh41Guns)){
 const w=kh28Gear[key];Object.assign(p,{hipPos:[.298,-.342,-1.16],adsPos:[0,-.217,-1.16],fireRate:1/w.t,damage:w.d});
}
const kh41Magazine=new Map(),kh41StoredKey='khakata-v41-magazines';
let kh41Reloading=null,kh41LastShot=-60,kh41ShotSlot=-1,kh41SwapAt=-30;
const kh41Opts=id=>kh41Guns[id]??null;
window.kh41CombatConfig=id=>kh41Opts(id);
try{
 const saved=JSON.parse(localStorage.getItem(kh41StoredKey)||'[]');
 if(Array.isArray(saved))for(const pair of saved)if(Array.isArray(pair)&&kh41Opts(pair[0])&&kh28Bag.has(pair[0])&&Number.isInteger(pair[1])&&pair[1]>=0)kh41Magazine.set(pair[0],pair[1]);
}catch{}
function kh41SaveMagazine(){try{localStorage.setItem(kh41StoredKey,JSON.stringify([...kh41Magazine].filter(([id])=>kh28Bag.has(id))));}catch{}}
function kh41Ammo(id){
 const p=kh41Opts(id),total=kh28Bag.get(id);
 if(!p||!Number.isFinite(total))return null;
 if(!kh41Magazine.has(id))kh41Magazine.set(id,Math.min(p.magSize,total));
 const mag=Math.max(0,Math.min(p.magSize,total,kh41Magazine.get(id)));
 return {mag,reserve:Math.max(0,total-mag),size:p.magSize,reloading:kh41Reloading?.id===id};
}
window.kh41AmmoRead=kh41Ammo;
window.kh41SlotChanged=()=>{
 kh41Reloading=null;kh41SwapAt=life;kh41LastShot=-60;
};
window.kh41Removed=id=>{kh41Magazine.delete(id);kh41SaveMagazine();};
function kh41StartReload(){
 if(!kh28Allowed()||!kh41Opts(kh28Selected))return false;
 const id=kh28Selected,a=kh41Ammo(id),p=kh41Opts(id);
 if(!a||kh41Reloading)return true;
 if(a.mag===p.magSize){message('Magazine full');return true;}
 if(a.reserve<=0){message('No reserve ammo · visit Paan Tapri');return true;}
 kh41Reloading={id,at:life,end:life+p.reload};villageSounds.menuCue('select');return true;
}
window.kh41ReloadKey=kh41StartReload;
window.kh41Consume=id=>{
 const a=kh41Ammo(id);if(!a||kh41Reloading||life-kh41SwapAt<.18)return false;
 if(!a.mag){if(a.reserve)message('Magazine empty · R to reload');else message('No ammo · visit Paan Tapri');kh28NextUse=life+.25;return false;}
 kh41Magazine.set(id,a.mag-1);kh41LastShot=life;kh41ShotSlot=id;kh41SaveMagazine();return true;
};
window.kh41ShotState=()=>{
 const p=kh41Opts(kh28Selected),age=life-kh41LastShot,s=kh41Reloading;
 return {allowed:!!p,age,flash:kh41ShotSlot===kh28Selected&&age>=0&&age<.06,
  recoil:p&&kh41ShotSlot===kh28Selected&&age>=0&&age<.22?p.recoil*(1-age/.22)**2:0,
  reload:s&&s.id===kh28Selected?clamp((life-s.at)/(s.end-s.at),.001,.999):0,
  swap:clamp((life-kh41SwapAt)/.30,0,1)};
};
// Real mouse gestures can lock the pointer in first person; browser refusal leaves drag-look available.
window.kh41CaptureLook=e=>{
 if(!e?.isTrusted||thirdPerson||document.pointerLockElement||e.pointerType==='touch'||!kh28Allowed()||!canvas.requestPointerLock)return;
 try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}
};
document.addEventListener('pointerlockchange',()=>{pointer=null;});
function kh41ReleaseLook(){
 if(document.pointerLockElement===canvas&&(!kh28Allowed()||thirdPerson))document.exitPointerLock?.();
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
 const r=kh41AmmoFrame(dt);
 if(!thirdPerson&&kh28Allowed()&&kh41Opts(kh28Selected))kh28Reticle.hidden=(window.kh37AimState?.().mix||0)>.92;
 return r;
};
