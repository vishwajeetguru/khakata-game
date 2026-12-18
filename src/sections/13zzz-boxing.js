// Slot 1: animation-clock contact for fictional boxing.
const kh41BoxClips={jab:{seconds:.39,peak:.43,r:2.05,d:13},cross:{seconds:.48,peak:.47,r:2.20,d:17},hook:{seconds:.55,peak:.52,r:1.9,d:17}};
let kh41Punch=null,kh41NextJab=true,kh41GuardPointer=null,kh41TouchGuard=false,kh41GuardAt=-99;
function kh41BoxAllowed(){return kh28Selected===null&&kh28Allowed()&&kh43CanFight()&&!window.kh30PhotoActive?.()&&!window.kh29LoadoutOpen?.()&&!kh26Locomotion.air;}
function kh41Guarding(){return kh41GuardPointer!==null||kh41TouchGuard;}
function kh41ResetBox(){kh41Punch=null;kh41GuardPointer=null;kh41TouchGuard=false;kh41GuardAt=-99;kh41NextJab=true;}
window.kh41BoxReset=kh41ResetBox;
function kh41BoxState(){
 const active=kh41BoxAllowed(),s=active?kh41Punch:null,guarding=active&&kh41Guarding()&&!s;
 return {mode:s?s.mode:guarding?'block':'idle',phase:s?clamp((life-s.at)/s.clip.seconds,0,1):guarding?clamp((life-kh41GuardAt)/.14,0,1):0,active,guarding,hit:!!s?.hit};
}
window.kh41BoxingState=kh41BoxState;
window.kh41BoxLockLook=()=>kh41BoxAllowed()&&(!!kh41Punch||kh41Guarding());
function kh41StartPunch(hook=false){
 if(!kh41BoxAllowed())return false;
 if((kh41Guarding()&&!hook)||kh41Punch)return true;
 const mode=hook?'hook':kh41NextJab?'jab':'cross';if(!hook)kh41NextJab=!kh41NextJab;
 kh41Punch={mode,clip:kh41BoxClips[mode],at:life,resolved:false,hit:false};return true;
}
function kh41Stagger(q,fx,fz){
 if(q.p.v8Fallen||q.p.kh28Defeated)return;
 const p=q.p.root?.position;if(!p)return;
 let u=p.x,v=p.z;const people=v8Victims();
 for(let i=0;i<3;i++){
  const U=u+fx*.075,V=v+fz*.075;
  if(Math.abs(groundFor(U,V)-groundFor(u,v))>.11||!clearAt(U,V,.32,null)||people.some(q2=>q2!==q.p&&!q2.v8Fallen&&Math.hypot(U-q2.root.position.x,V-q2.root.position.z)<.53))break;
  u=U;v=V;
 }
 if(q.root.position!==p){q.root.position.x+=u-p.x;q.root.position.z+=v-p.z;}
 p.x=u;p.z=v;
}
function kh41ResolvePunch(s){
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),origin=new T.Vector3(x,kh28WalkGround(x,z)+1.17,z),targets=[];
 camera.updateMatrixWorld();kh28AimRay.setFromCamera(kh28MID,camera);
 for(const q of kh28Targets()){
  if(!q.human||q.p.v8Child||q.kh38Seat||!q.root?.visible)continue;
  const p=q.root.position,dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);
  if(d<.075||d>s.clip.r||dx*fx+dz*fz<d*.70)continue;
  targets.push({q,p:new T.Vector3(p.x,Math.max(groundFor(p.x,p.z),p.y)+q.h,p.z)});
 }
 const hit=window.kh31ReticleTarget?.(kh28AimRay.ray,origin,targets,{r:s.clip.r});
 if(!hit)return;
 kh28Damage(hit.q,s.clip.d,hit.p);kh41Stagger(hit.q,fx,fz);kh28Tone(2);s.hit=true;
}
function kh41BoxTick(){
 if(!kh41BoxAllowed()){if(kh41Punch||kh41Guarding())kh41ResetBox();return;}
 const s=kh41Punch;if(!s)return;const elapsed=life-s.at;
 if(!s.resolved&&elapsed>=s.clip.seconds*s.clip.peak&&elapsed<s.clip.seconds){s.resolved=true;kh41ResolvePunch(s);}
 if(elapsed>=s.clip.seconds)kh41Punch=null;
}
window.kh41BoxTilt=()=>{
 const p=kh41BoxAllowed()?kh41Punch:null;if(!p)return 0;
 const t=clamp((life-p.at)/p.clip.seconds,0,1);
 return (p.mode==='jab'?-1:1)*(.023+(p.hit?.008:0))*Math.sin(Math.PI*t)**2;
};
window.kh41BoxingTouch=action=>{
 if(!kh41BoxAllowed())return false;
 if(action==='fire'||action==='punch')return kh41StartPunch(kh41TouchGuard);
 if(action==='aim'||action==='guard'||action==='block'){
  kh41TouchGuard=!kh41TouchGuard;if(kh41TouchGuard)kh41GuardAt=life;return true;
 }
 return false;
};
window.kh41BoxPointer=e=>{
 if(e.pointerType==='touch'||!kh41BoxAllowed())return false;
 if(e.button===2){if(kh41GuardPointer===null){kh41GuardPointer=e.pointerId??-1;kh41GuardAt=life;}return true;}
 if(e.button===0){e.preventDefault();e.stopImmediatePropagation();return kh41StartPunch(e.shiftKey);}
 return false;
};
window.addEventListener('mouseup',e=>{if(e.button===2)kh41GuardPointer=null;},true);
for(const name of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(name,e=>{
 if(e.pointerId===kh41GuardPointer&&(name!=='pointerup'||e.button===2))kh41GuardPointer=null;
},true);
window.addEventListener('blur',kh41ResetBox);
document.addEventListener('visibilitychange',()=>{if(document.hidden)kh41ResetBox();});
const kh41PrevCombatFrame=window.kh28CombatFrame;
window.kh28CombatFrame=(dt)=>{kh41BoxTick();return kh41PrevCombatFrame(dt);};
