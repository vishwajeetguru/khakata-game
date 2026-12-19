// The supplied GLB contains skin weights and bones, but no animation clips.
// Pose the original rig in its native coordinates, interpolating the fold at landing.
function kh56RigEagle(T,scene){
 scene.updateMatrixWorld(true);
 const get=(pattern)=>{let result;scene.traverse(o=>{if(o.isBone&&pattern.test(o.name))result=o;});return result;};
 const head=get(/^Bip01_Head_00$/),tail=get(/^Bip01_Tail_045$/);
 const wings=[
  [/^Bone05_051$/, /^Bone06_053$/, /^Bone07_055$/, /^Bone08_057$/],
  [/^Bone05\(mirrored\)_052$/, /^Bone06\(mirrored\)_054$/, /^Bone07\(mirrored\)_056$/, /^Bone08\(mirrored\)_058$/],
 ].map(side=>side.map(get));
 if(!head||!tail||wings.some(side=>side.some(n=>!n)))throw new Error('Eagle rig is missing required bones.');
 const actor=new T.Group(),frame=new T.Group(),eyes=new T.Object3D();
 actor.name='Asim3d animated EAGLE'; actor.scale.setScalar(.00545); // About 20% smaller than V56; keep the talon anchor.
 frame.position.set(100,-69,-70);actor.add(frame);frame.add(scene);
 // Native axes are already Y-up / +Z-forward. Anchor at the planted feet.
 actor.updateMatrixWorld(true);
 head.add(eyes);eyes.position.copy(head.worldToLocal(new T.Vector3(0,12.8,62).multiplyScalar(actor.scale.x)));
 const part=o=>({o,base:o.quaternion.clone(),inv:o.getWorldQuaternion(new T.Quaternion()).invert()});
 const parts=wings.map(side=>side.map(part)),tailPart=part(tail),headPart=part(head);
 const legs=[get(/^Bip01_L_Foot_03$/),get(/^Bip01_R_Foot_025$/)].filter(Boolean).map(part);
 const axis=new T.Vector3(),turn=new T.Quaternion(),pitch=new T.Quaternion(),pull=new T.Quaternion();
 function rotate(p,x,y,z){
  pitch.setFromAxisAngle(axis.set(1,0,0),x);
  pull.setFromAxisAngle(axis.set(0,1,0),y);
  turn.setFromAxisAngle(axis.set(0,0,1),z).multiply(pull).multiply(pitch);
  axis.set(turn.x,turn.y,turn.z).applyQuaternion(p.inv);
  p.o.quaternion.copy(p.base).multiply(turn.set(axis.x,axis.y,axis.z,turn.w));
 }
 // These four joint rotations tuck the upper wing, elbow, wrist and primaries along the flank.
 const tucked=[[-.292,-.130,-.169],[-.867,-.894,2.700],[-1.334,-.869,1.882],[-.303,2.700,-.440]];
 const wingBase=[];
 for(let i=0;i<2;i++)wingBase.push(parts[i].map((p,j)=>{
  const [x,y,z]=tucked[j],side=i===0?1:-1;
  rotate(p,x,side*y,side*z);
  return p.o.quaternion.clone();
 }));
 let time=0;
 function pose(dt,spread){
  time=(time+Math.max(0,Math.min(.075,dt)))%60;
  const tuck=1-spread,flap=Math.sin(time*12.8),lag=Math.sin(time*12.8-.85);
  actor.rotation.x=-.83*tuck+.035*flap*spread;
  actor.position.y=.0152*tuck;actor.position.z=-.028*tuck;
  for(let i=0;i<2;i++){
   const side=i===0?1:-1, p=parts[i];
   rotate(p[0],0,0,side*(.61+.43*flap));
   rotate(p[1],0,0,side*.29*lag);
   rotate(p[2],0,0,side*.19*lag);
   p[3].o.quaternion.copy(p[3].base);
   for(let j=0;j<p.length;j++)p[j].o.quaternion.slerp(wingBase[i][j],tuck);
  }
  rotate(tailPart,-.30*tuck+.055*flap*spread,0,0);
  rotate(headPart,.76*tuck-.04*flap*spread,.095*Math.sin(time*1.6)*tuck,0);
  for(const p of legs)rotate(p,.79*tuck,0,0);
 }
 scene.traverse(o=>{if(o.isSkinnedMesh){o.frustumCulled=false;}});
 pose(0,0);
 return {actor,eyes,pose};
}

(()=>{
 const KEY='kh54EagleCompanion',area=settings.querySelector('[data-panel="game"]');
 let enabled=true,state='waiting',summoned=true,age=0,bird=null,eyeError=null;
 try{enabled=localStorage.getItem(KEY)!=='off';}catch{}summoned=enabled;
 const setting=document.createElement('button');setting.id='kh54EagleCompanion';setting.type='button';
 const row=document.createElement('label');row.textContent='Eagle companion ';row.append(setting);area?.append(row);
 const at=new T.Vector3(),aim=new T.Vector3(),offset=new T.Vector3(),origin=new T.Vector3(),eyeWorld=new T.Vector3(),cameraPoint=new T.Vector3();
 const bodyQ=new T.Quaternion(),headQ=new T.Quaternion(),eyeQ=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const shoulder=avatar.nodes.find(n=>n.name==='RightShoulder'),arm=avatar.nodes.find(n=>n.name==='RightArm');
 const MODEL='assets/models/animals/animated-eagle-asim3d.glb';
 let modelState='unrequested',modelError=null;
 function sculpt(){
  if(bird)return bird;
  const root=new T.Group(),torso=new T.Group(),eyes=new T.Object3D();
  root.name='kh54-companion-eagle';root.visible=false;root.add(torso);torso.add(eyes);
  eyes.position.set(0,.282,.165);street.add(root);
  return bird={root,torso,eyes,actor:null,pose:null,action:null};
 }
 function requestModel(){
  if(modelState!=='unrequested')return;
  modelState='loading';
  const b=sculpt();
  // Never await this from the launch path. The existing camera remains usable
  // while the real model downloads, or if the preview asset is unavailable.
  void v9Loader.loadAsync(MODEL).then(({scene})=>{
   const rig=kh56RigEagle(T,scene);
   b.eyes.removeFromParent();
   b.actor=rig.actor;b.eyes=rig.eyes;b.pose=rig.pose;b.action='idle';b.torso.add(b.actor);
   modelState='ready';
  }).catch(error=>{modelState='unavailable';modelError=String(error?.message||error);});
 }
 function isGround(){return !flight&&!inside&&!mounted&&!controlled&&!prayerActive&&!v18PhotoOn;}
 function canCall(){return window.ready&&isGround()&&!mapOpen&&!settings.open&&v12Panel.hidden&&!window.kh29LoadoutOpen?.()&&!window.kh28WheelOpen?.();}
 function target(){
  const heading=Number.isFinite(avatar.heading)?avatar.heading:avatar.r.rotation.y;
  if(shoulder&&arm){
   shoulder.getWorldPosition(at);arm.getWorldPosition(aim);at.lerp(aim,.82);at.y+=.064;
   at.x+=Math.sin(heading)*.01;at.z+=Math.cos(heading)*.01;
  }else avatar.r.localToWorld(at.set(-.205,1.48,.01));
  return heading;
 }
 function paint(){
  const text=!enabled?'Off':'On';if(setting.textContent!==text)setting.textContent=text;
  if(setting.getAttribute('aria-pressed')!==String(enabled))setting.setAttribute('aria-pressed',String(enabled));

 }
 function begin(next){
  if((next==='approach'||next==='depart')&&!bird)sculpt();
  state=next;age=0;if(bird)origin.copy(bird.root.position);
 }
 function activate(){if(!enabled||!canCall())return false;
  summoned=!summoned;
  requestModel();const b=sculpt(),heading=target();
  if(summoned){
   b.root.position.copy(at).add(offset.set(Math.cos(heading)*3,2,-3*Math.sin(heading)));
   begin('approach');window.kh59EagleResponse?.(b.root.position);message('Eagle called');
  }else{
   if(state!=='approach')b.root.position.copy(at);begin('depart');message('Eagle dismissed');
  }
  paint();return true;
 }
 function setEnabled(next){
  enabled=!!next;summoned=enabled;state=enabled?'waiting':'idle';age=0;
  try{localStorage.setItem(KEY,enabled?'on':'off');}catch{}
  if(bird)bird.root.visible=false;
  paint();return enabled;
 }
 setting.onclick=()=>setEnabled(!enabled);
 window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target?.closest?.('input,textarea,select,[contenteditable]'))activate();},true);
 window.kh54EagleTouch=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',key:'g',bubbles:true}));
 window.kh54EagleControlState=()=>({enabled,called:summoned,ground:isGround()});
 function animate(dt,spread){
  if(!bird.pose)return;
  bird.pose(dt,spread);
  bird.action=spread>.24?'fly':'idle';
 }
 function ground(dt){
  if(flight)return;
  if(!isGround()||!enabled){
   if(bird)bird.root.visible=false;
   if(state!=='idle')state=summoned?'waiting':'idle';paint();return;
  }
  if(state==='idle'||!summoned&&state!=='depart'){if(bird)bird.root.visible=false;return;}
  if(frames>=8)requestModel();
  const b=sculpt(),heading=target();age+=Math.min(.07,Math.max(0,dt));let spread=0;
  b.root.quaternion.setFromAxisAngle(up,heading);
  if(state==='waiting'||state==='flight'){state=summoned?'perched':'idle';age=0;}
  if(state==='approach'){
   const s=Math.min(1,age/1.4),e=s*s*(3-2*s);
   b.root.position.copy(origin).lerp(at,e);b.root.position.y+=.48*Math.sin(Math.PI*s);
   spread=1-s*s;if(s>=1){state='perched';age=0;}
  }else if(state==='depart'){
   const s=Math.min(1,age/1.25);
   b.root.position.copy(origin).add(offset.set(Math.cos(heading)*s*3.9,s*2.1,-Math.sin(heading)*s*3.9));spread=1;
   if(s>=1){state='idle';age=0;}
  }else b.root.position.copy(at);
  if(thirdPerson&&avatar.r.visible)animate(dt,spread);
  b.root.visible=modelState==='ready'&&state!=='idle'&&avatar.r.visible&&thirdPerson;
  paint();
 }
 function followEyes(dt=0){
  requestModel();const b=sculpt();state='flight';b.root.visible=false;
  cameraPoint.copy(camera.position);eyeQ.copy(camera.quaternion);
  animate(dt,1);
  b.root.quaternion.copy(bodyQ.setFromAxisAngle(up,yaw+Math.PI));
  b.root.position.set(0,0,0);
  // Camera is attached to the bird's physical eye midpoint. Rebase the bird to
  // the controller's bounded eye point, so ascent and steering remain identical.
  b.eyes.parent.getWorldQuaternion(headQ);
  b.eyes.quaternion.copy(headQ.invert()).multiply(eyeQ);
  b.eyes.getWorldPosition(eyeWorld);b.root.position.copy(cameraPoint).sub(eyeWorld);
  b.eyes.getWorldPosition(camera.position);b.eyes.getWorldQuaternion(camera.quaternion);
  eyeError=b.eyes.getWorldPosition(eyeWorld).distanceTo(camera.position);
 }
 function resetFlight(){state=summoned?'waiting':'idle';eyeError=null;paint();}
 const oldLand=land;
 land=function(){const before=flight,result=oldLand.apply(this,arguments);if(before&&!flight)resetFlight();return result;};
 const oldFly=fly;
 fly=function(){
  const before=flight;const result=oldFly.apply(this,arguments);
  if(!before&&flight&&controlled?.update){
   const step=controlled.update;controlled.update=function(dt){const result=step.call(this,dt);followEyes(dt);return result;};
   followEyes();paint();
  }else if(before&&!flight)resetFlight();
  return result;
 };
 $('eagle').onclick=()=>fly();
 const oldCamera=playerCamera;
 playerCamera=function(dt){const result=oldCamera(dt);if(window.ready)ground(dt);return result;};
 v13Guide.push(['Eagle companion',[['G / Whistle','Call or dismiss the eagle on foot. Turn the companion on or off in World & Weather.'],['Q / Eagle View','Fly from the eagle’s eyes. This also works with the shoulder companion off.']]]);
 v13RenderGuide();paint();
 window.kh54EagleState=()=>({
  enabled,summoned,state,asset:modelState,source:modelState==='ready'?'animated EAGLE by Asim3d':null,error:modelError,clip:bird?.action??null,visible:!!bird?.root.visible,flight,eyeError,
  position:bird?.root.position.toArray()??null,
  eye:flight&&bird?bird.eyes.getWorldPosition(eyeWorld).toArray():null,
  camera:camera.position.toArray(),
  shoulder:isGround()?(target(),at.toArray()):null
 });
})();
