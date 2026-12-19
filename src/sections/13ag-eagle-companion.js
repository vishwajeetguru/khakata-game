// V55 preview: one licensed Animundo eagle. The shoulder pose follows the original skeleton; the
// bird-eye rig uses the established Eagle View controller and bounds unchanged.
(()=>{
 const KEY='kh54EagleCompanion',area=settings.querySelector('[data-panel="game"]');
 let enabled=true,state='waiting',summoned=true,age=0,bird=null,eyeError=null;
 try{enabled=localStorage.getItem(KEY)!=='off';}catch{}summoned=enabled;
 const setting=document.createElement('button');setting.id='kh54EagleCompanion';setting.type='button';
 const row=document.createElement('label');row.textContent='Eagle companion ';row.append(setting);area?.append(row);
 const at=new T.Vector3(),aim=new T.Vector3(),offset=new T.Vector3(),origin=new T.Vector3(),eyeWorld=new T.Vector3(),cameraPoint=new T.Vector3();
 const bodyQ=new T.Quaternion(),headQ=new T.Quaternion(),eyeQ=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const shoulder=avatar.nodes.find(n=>n.name==='RightShoulder'),arm=avatar.nodes.find(n=>n.name==='RightArm');
 const MODEL='assets/models/animals/harpy-eagle-animundo.glb';
 let modelState='unrequested',modelError=null;
 function sculpt(){
  if(bird)return bird;
  const root=new T.Group(),torso=new T.Group(),eyes=new T.Object3D();
  root.name='kh54-companion-eagle';root.visible=false;root.add(torso);torso.add(eyes);
  eyes.position.set(0,.282,.165);street.add(root);
  return bird={root,torso,eyes,actor:null,mixer:null,clips:null,action:null};
 }
 function requestModel(){
  if(modelState!=='unrequested')return;
  modelState='loading';
  const b=sculpt();
  // Never await this from the launch path. The existing camera remains usable
  // while the real model downloads, or if the preview asset is unavailable.
  void v9Loader.loadAsync(MODEL).then(({scene,animations})=>{
   const head=scene.getObjectByName('head'),idle=animations.find(a=>a.name.toLowerCase()==='idle'),fly=animations.find(a=>a.name.toLowerCase()==='fly');
   if(!head||!idle||!fly)throw new Error('The eagle is missing head, idle or flight data.');
   const actor=new T.Group();actor.name='Animundo harpy-eagle';actor.scale.setScalar(.45);actor.add(scene);
   const mixer=new T.AnimationMixer(scene),a=mixer.clipAction(idle),f=mixer.clipAction(fly);a.play();mixer.update(0);
   actor.updateMatrixWorld(true);
   scene.traverse(o=>{if(o.isSkinnedMesh){o.computeBoundingBox();o.frustumCulled=false;}});
   const bounds=new T.Box3().setFromObject(actor);
   if(Number.isFinite(bounds.min.y))actor.position.y=-bounds.min.y;
   b.actor=actor;b.mixer=mixer;b.clips={idle:a,fly:f};b.action='idle';b.torso.add(actor);
   head.add(b.eyes);
   // Midpoint between the eye meshes in the animated head bone frame.
   b.eyes.position.set(0,.195,.080);
   b.eyes.quaternion.identity();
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
   begin('approach');message('Eagle called');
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
  if(!bird.mixer)return;
  const next=spread>.24?'fly':'idle';
  if(next!==bird.action){
   const old=bird.clips[bird.action],fresh=bird.clips[next];
   fresh.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
   old.crossFadeTo(fresh,.20,false);bird.action=next;
  }
  bird.mixer.update(Math.max(0,Math.min(.075,dt)));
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
  enabled,summoned,state,asset:modelState,source:modelState==='ready'?'Harpy eagle by Animundo':null,error:modelError,clip:bird?.action??null,visible:!!bird?.root.visible,flight,eyeError,
  position:bird?.root.position.toArray()??null,
  eye:flight&&bird?bird.eyes.getWorldPosition(eyeWorld).toArray():null,
  camera:camera.position.toArray(),
  shoulder:isGround()?(target(),at.toArray()):null
 });
})();
