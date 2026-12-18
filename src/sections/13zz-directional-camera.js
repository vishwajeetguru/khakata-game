// Optional directional movement and auto-follow, scoped to third person on foot.
const kh40FollowKey='khakata-v40-walk-camera';
let kh40Preference='follow';
try{const saved=localStorage.getItem(kh40FollowKey);if(saved==='manual'||saved==='follow')kh40Preference=saved;}catch{}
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
  if(s.active)pitch+=( -.065-pitch)*(1-Math.exp(-dt*2.15));
 }
 s.lastYaw=yaw;s.lastPitch=pitch;
}
window.kh40FollowState=()=>({mode:kh40Preference,enabled:kh40FollowOn(),basis:kh40Input.basis,target:kh40Input.target,heading:kh40Input.heading,yaw,manualFor:Math.max(0,kh40Input.holdUntil-life)});


// Face view orbits the presentation camera without changing movement yaw.
let kh44Face=false,kh44OrbitYaw=null;
const kh44FaceButton=document.createElement('button');
kh44FaceButton.id='kh44FaceView';kh44FaceButton.type='button';kh44FaceButton.hidden=true;
kh44FaceButton.textContent='Face view';kh44FaceButton.title='Face view · F2';
kh44FaceButton.setAttribute('aria-keyshortcuts','F2');kh44FaceButton.setAttribute('aria-pressed','false');
document.body.append(kh44FaceButton);
const kh44FaceStyle=document.createElement('style');
kh44FaceStyle.textContent='#kh44FaceView{position:fixed;left:9px;top:clamp(122px,16svh,152px);z-index:12;min-height:37px;border:1px solid #85aab3;border-radius:7px;background:#142c34eb;color:#efeee1;padding:6px 10px;font:700 12px system-ui;cursor:pointer}#kh44FaceView[hidden],body.clean #kh44FaceView{display:none!important}#kh44FaceView[aria-pressed=true]{background:#3d4840;color:#ffdd91;border-color:#ffdb89}';
document.head.append(kh44FaceStyle);
function kh44CanShowFace(){return !!window.ready&&thirdPerson&&kh28CameraGround()&&!prayerActive&&!v12Mode&&!window.kh30PhotoActive?.()&&!window.kh26PoseLocked?.()&&!window.kh29LoadoutOpen?.()&&!window.kh31AimWalk?.();}
window.kh44FrontView=value=>{
 if(value===undefined)return kh44Face;
 if(value&&!kh44CanShowFace())return false;
 if(kh44Face===!!value)return kh44Face;
 if(value&&kh44OrbitYaw===null)kh44OrbitYaw=yaw;
 kh44Face=!!value;kh44FaceButton.setAttribute('aria-pressed',String(kh44Face));
 return kh44Face;
};
kh44FaceButton.onclick=()=>window.kh44FrontView(!kh44Face);
window.addEventListener('keydown',e=>{
 if(e.code!=='F2'||e.repeat||e.altKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]')||!kh44CanShowFace())return;
 e.preventDefault();e.stopImmediatePropagation();window.kh44FrontView(!kh44Face);
},true);
function kh44FrontTick(){
 kh44FaceButton.hidden=!kh44CanShowFace();
 if(kh44FaceButton.hidden&&kh44OrbitYaw!==null){window.kh44FrontView(false);kh44OrbitYaw=null;kh27FootCamera.delete(camera);}
}
function kh44VisualCamera(dt){
 if(kh44OrbitYaw===null)return {yaw,pitch,front:0,orbit:false};
 const heading=kh44Face?avatar.heading:yaw,err=kh40Angle(heading-kh44OrbitYaw);
 const step=dt*5.4;
 kh44OrbitYaw+=clamp(err,-step,step);
 if(!kh44Face&&Math.abs(err)<.018){kh44OrbitYaw=null;return {yaw,pitch,front:0,orbit:false};}
 const front=clamp(1-Math.abs(kh40Angle(kh44OrbitYaw-avatar.heading))/Math.PI,0,1);
 return {yaw:kh44OrbitYaw,pitch:pitch*(1-front)-.025*front,front,orbit:true};
}
