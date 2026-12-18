// Optional directional movement and auto-follow, scoped to third person on foot.
const kh40FollowKey='khakata-v40-walk-camera';
let kh40Preference='manual';
try{if(localStorage.getItem(kh40FollowKey)==='follow')kh40Preference='follow';}catch{}
const kh40Input={basis:null,target:null,heading:null,lastYaw:null,lastPitch:null,holdUntil:0,active:false,turn:1};
const kh40Angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
function kh40ResetFollow(){Object.assign(kh40Input,{basis:null,target:null,heading:null,lastYaw:null,lastPitch:null,holdUntil:0,active:false,turn:1});}
window.kh40ResetFollow=kh40ResetFollow;
function kh40FollowOn(){return kh40Preference==='follow'&&thirdPerson&&kh28CameraGround()&&!window.kh31AimWalk?.()&&!(window.kh37ShoulderMix?.()>.08)&&!window.kh30PhotoActive?.()&&!window.kh26PoseLocked?.()&&!window.kh29LoadoutOpen?.()&&!prayerActive&&!v12Mode;}
window.kh40FollowMode=mode=>{
 if(mode===undefined)return kh40Preference;
 if(mode!=='manual'&&mode!=='follow')return false;
 if(kh40Preference!==mode){kh40Preference=mode;kh40ResetFollow();try{localStorage.setItem(kh40FollowKey,mode);}catch{}}
 return kh40Preference;
};
function kh40MoveBasis(amount){
 if(!kh40FollowOn()){if(kh40Input.lastYaw!==null)kh40ResetFollow();return yaw;}
 const s=kh40Input,dy=s.lastYaw===null?0:kh40Angle(yaw-s.lastYaw),dp=s.lastPitch===null?0:pitch-s.lastPitch;
 if(Math.abs(dy)>.0028||Math.abs(dp)>.0028){
  // Only deliberate manual look, not follow motion, modifies a held input direction.
  if(s.basis!==null)s.basis+=dy;
  s.target=null;s.holdUntil=life+1.04;
 }
 if(amount>=.10){if(s.basis===null)s.basis=yaw;}
 else if(amount<.055)s.basis=null;
 s.active=amount>=.055&&s.basis!==null;
 return s.basis??yaw;
}
function kh40YawStep(y,target,dt,turn){
 const d=kh40Angle(target-y),e=Math.abs(d)>Math.PI-.023?Math.abs(d)*turn:d;
 const s=Math.min(.125,Math.max(0,dt));
 return y+clamp(e*(1-Math.exp(-s*4.4)),-s*2.65,s*2.65);
}
function kh40FollowFrame(dt,du,dv){
 if(!kh40FollowOn()){if(kh40Input.lastYaw!==null)kh40ResetFollow();return;}
 const s=kh40Input,d=Math.hypot(du,dv);
 if(d>1.6){kh40ResetFollow();return;}
 if(s.active&&!kh26Locomotion.air&&kh26Locomotion.moving&&d>.002){
  s.heading=Math.atan2(du,dv);s.target=s.heading-Math.PI;
 }
 if(pointer)s.holdUntil=Math.max(s.holdUntil,life+.27);
 if(s.target!==null&&life>=s.holdUntil&&!kh26Locomotion.air&&!window.kh41BoxLockLook?.()){
  const delta=kh40Angle(s.target-yaw);
  if(Math.abs(delta)>.015&&Math.abs(delta)<Math.PI-.024)s.turn=Math.sign(delta);
  yaw=kh40YawStep(yaw,s.target,dt,s.turn);
 }
 s.lastYaw=yaw;s.lastPitch=pitch;
}
window.kh40FollowState=()=>({mode:kh40Preference,enabled:kh40FollowOn(),basis:kh40Input.basis,target:kh40Input.target,heading:kh40Input.heading,yaw,manualFor:Math.max(0,kh40Input.holdUntil-life)});
