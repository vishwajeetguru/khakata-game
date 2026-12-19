const kh44Angle=a=>Math.atan2(Math.sin(a),Math.cos(a));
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
 const heading=kh44Face?avatar.heading:yaw,err=kh44Angle(heading-kh44OrbitYaw);
 const step=dt*5.4;
 kh44OrbitYaw+=clamp(err,-step,step);
 if(!kh44Face&&Math.abs(err)<.018){kh44OrbitYaw=null;return {yaw,pitch,front:0,orbit:false};}
 const front=clamp(1-Math.abs(kh44Angle(kh44OrbitYaw-avatar.heading))/Math.PI,0,1);
 return {yaw:kh44OrbitYaw,pitch:pitch*(1-front)-.025*front,front,orbit:true};
}
