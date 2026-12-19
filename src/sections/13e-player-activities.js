// V27 player tools: safe checkpoints, photo poses and opt-in stamina.
const kh27PlayerTools=(()=>{
 const finitePose=p=>p&&[p.a,p.b,p.w,p.h].every(Number.isFinite);
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('kh26.'+key))??fallback}catch{return fallback}};
 const save=(key,value)=>{try{localStorage.setItem('kh26.'+key,JSON.stringify(value))}catch{}};
 let saved=get('checkpoint',null),points=finitePose(saved)?[saved]:[],nextCheckpoint=0,nextStore=0;
 let preserveSaved=points.length>0,resumeOrigin=null;
 let staminaOn=get('stamina',false)===true,stamina=100,winded=false;
 let poseName='',poseHeading=0,orbitTurn=0,orbitLift=.16,orbitDrag=null,photoClean=false;

 const ownButton=(id,txt,fn)=>{
  const b=document.createElement('button');b.id=id;b.type='button';b.textContent=txt;b.addEventListener('click',fn);return b;
 };
 const layer=document.createElement('style');layer.textContent=[
 '#kh26PhotoModes button{background:#203c45;color:#f5f0de;border:1px solid #a6c5bc70;border-radius:6px;padding:4px 8px;cursor:pointer;font:650 11px system-ui}',
 '#kh26Stamina{position:fixed;z-index:17;left:50%;bottom:10px;transform:translateX(-50%);color:#f4f4ed;border:1px solid #8caea695;background:#112c36ed;border-radius:10px;box-shadow:0 4px 17px #00111565;font:10px system-ui;display:flex;align-items:center;gap:7px;width:128px;padding:4px 7px;pointer-events:none}',
 '#kh26Stamina meter{width:84px;accent-color:#a8ca9b}',
 '#kh26Stamina[hidden],body.mapOn #kh26Stamina,body.indoors #kh26Stamina,body.clean #kh26Stamina,body.kh26TakingPhoto #kh26Stamina,body:has(#khSettings[open]) #kh26Stamina,body.indoors #kh27PhotoHUD{display:none!important}',
 '#khHUD #kh27PhotoHUD svg{width:21px;height:21px}',
 '#kh26PhotoModes{display:flex;flex-wrap:wrap;gap:5px;align-items:center;max-width:min(350px,calc(100vw - 36px));margin-top:8px;pointer-events:auto}',
 '#kh26PhotoModes button[aria-pressed=true]{background:#cfb977;color:#182620;border-color:#f6e4ac}#v18Photo button{pointer-events:auto}',
 '#kh26ActivitiesPanel{display:grid;gap:4px;margin-top:11px}#kh26ActivitiesPanel h3{margin:6px 0 1px;font:750 14px system-ui}#kh26ActivitiesPanel .v7row{margin:0}',
 ].join('\n');document.head.append(layer);

 const bar=document.createElement('div');bar.id='kh26Stamina';bar.hidden=true;
 const meter=document.createElement('meter');meter.max=100;meter.value=100;meter.setAttribute('aria-label','Player stamina');
 bar.append('Stamina ',meter);document.body.append(bar);

 const home=()=>stops.find(o=>o.name==='Home')||{a:74,b:-15.1,w:0,h:.113};
 const repl=(e,str)=>{if(e.textContent!==str)e.textContent=str};
 const notify=message;
 const walking=()=>!inside&&!flight&&!mounted&&!controlled;
 function occupied(u,v){
  return folk.some(q=>!q.mintReplacement&&!q.khRainHidden&&q.root.position.distanceToSquared({x:u,y:q.root.position.y,z:v})<.40)||
   mintPeople.some(q=>q.route&&Math.hypot(q.root.position.x-u,q.root.position.z-v)<.52);
 }
 function ground(u,v,r=.33){return Number.isFinite(u)&&Number.isFinite(v)&&clearAt(u,v,r,null)&&!occupied(u,v)}
 function checkpoint(dt){
  if(!walking()||v18PhotoOn||window.kh26Locomotion?.air||life<nextCheckpoint)return;
  // A reload starts at Village Gate. Do not overwrite the recovered spot just
  // for rendering or standing there; start recording once the player leaves.
  if(preserveSaved){
   resumeOrigin??=[x,z];
   if(Math.hypot(x-resumeOrigin[0],z-resumeOrigin[1])<2.7)return;
   preserveSaved=false;
  }
  nextCheckpoint=life+1.28;
  if(!ground(x,z,.39))return;
  if(points.length&&Math.hypot(x-points.at(-1).a,z-points.at(-1).b)<2.7)return;
  const p={a:x,b:z,w:yaw,h:pitch};points.push(p);if(points.length>6)points.shift();
  if(life>nextStore){save('checkpoint',p);nextStore=life+10;}
 }
 function resetTo(which='safe'){
  const base=which==='home'?[home()]:[...points].reverse().sort((a,b)=>(Math.hypot(x-a.a,z-a.b)<1.2?1:0)-(Math.hypot(x-b.a,z-b.b)<1.2?1:0));
  // Fallback rules recheck live objects and terrain; a saved location is never blindly trusted.
  let row;for(const look of [...base,home(),{a:0,b:122,w:0,h:.15}]){const p=kh20FindArrival(look.a,look.b,(u,v)=>ground(u,v,.36));if(p){row=[look,p];break;}}
  if(!row){notify('No safe landing nearby. Move to open ground.');return false;}
  const [look,p]=row;
  if(v18PhotoOn)v18Toggle();
  if(mapOpen)toggleMap();
  if(inside)indoors(false);
  if(controlled)land();
  if(mounted){
   interactBike();
   if(mounted){
    const bike=mounted,here=kh20FindArrival(p[0],p[1],(u,v)=>Math.hypot(u-p[0],v-p[1])>1.7&&clearAt(u,v,.73,bike)&&!occupied(u,v));
    if(!here){notify('No space to park the bike safely.');return false;}
    [bike.x,bike.z]=here;bike.a=yaw;bike.model.position.set(bike.x,ridgeHeight(bike.x,bike.z)+.027,bike.z);bike.model.rotation.set(0,bike.a+PI,0);bike.model.visible=true;mounted=null;motorSound(false);
   }
  }
  // Recheck after parking or exiting. No world/traffic resets.
  const next=ground(p[0],p[1],.36)?p:kh20FindArrival(p[0],p[1],(u,v)=>ground(u,v,.36));
  if(!next){notify('Arrival blocked. Try again when the area clears.');return false;}
  [x,z]=next;yaw=Number.isFinite(look.w)?look.w:0;pitch=Number.isFinite(look.h)?look.h:0;
  keys={};pointer=null;favorite=null;velocity=lean=phase=sway=0;dirty=true;tipUntil=0;if(typeof kh26ResetWalk==='function')kh26ResetWalk();where(x,z,yaw);nextCheckpoint=life+1.5;
  $('tips').innerHTML=baseTips;
  notify(which==='home'?((look===base[0])?'Returned home':'Home was blocked · moved to safe ground'):'Returned to a safe spot');
  return true;
 }
 window.kh26CanSprint=()=>!staminaOn||!winded;
 const orbitOn=()=>!!poseName&&v18PhotoOn&&walking();
 window.kh26PoseLocked=()=>orbitOn()||!!window.kh28WheelOpen?.();
 function updateStamina(dt){
  if(!staminaOn)return;
  const active=window.kh26Locomotion,sprinting=walking()&&!v18PhotoOn&&!!active?.moving&&!!active?.sprinting&&!winded;
  stamina=Math.max(0,Math.min(100,stamina+dt*(sprinting?-15.5:walking()?10.8:14)));
  if(stamina<.7)winded=true;
  if(winded&&stamina>=27)winded=false;
  if(meter.value!==Math.round(stamina))meter.value=Math.round(stamina);
  bar.hidden=!!window.kh32SupplyState||inside||flight||!!mounted||!!controlled;
 }

 const poses=[['Free lens',''],['Stand','Idle'],['Wave','Wave'],['Look around','Look around'],['Clap','Clap']];
 const poseControls=document.createElement('div');poseControls.id='kh26PhotoModes';poseControls.setAttribute('role','group');poseControls.setAttribute('aria-label','Photo poses');
 function syncPoses(){for(const b of poseControls.querySelectorAll('button')){b.disabled=!!b.dataset.pose&&(!walking()||!!window.kh26Locomotion?.air);b.setAttribute('aria-pressed',String(b.dataset.pose===poseName));}}
 function pose(name){
  if(!v18PhotoOn||name&&(!walking()||window.kh26Locomotion?.air)||!poses.some(p=>p[1]===name))return false;
  if(name&&!poseName){poseHeading=avatar.heading;orbitTurn=yaw;orbitLift=.16;}poseName=name;
  // Temporary camera selection does not overwrite the chosen gameplay preference.
  thirdPerson=!!poseName;$('khCamera').value=thirdPerson?'third':'first';keys={};syncPoses();return true;
 }
 for(const [label,name] of poses){const b=ownButton('kh26Pose'+label.replace(' ',''),label,()=>pose(name));b.dataset.pose=name;poseControls.append(b)}
 v18Photo.firstElementChild?.append(poseControls);
 rideHint.classList.add('kh28GameplayPrompt');
 const photoButton=ownButton('kh27PhotoHUD','',()=>v18Toggle());
 photoButton.className='kh21Icon';photoButton.title='Photo mode · ;';photoButton.setAttribute('aria-label','Photo mode');
 photoButton.setAttribute('aria-controls','v18Photo');photoButton.setAttribute('aria-expanded','false');
 photoButton.setAttribute('aria-keyshortcuts',';');
 photoButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5h4l1.8-2.2h6.4L17 6.5h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/></svg>';
 $('khHUD').append(photoButton);
 // A real wheel on the scene or photo controls, not a map, menu, trackpad pinch or browser zoom.
 window.addEventListener('wheel',e=>{
  if(window.kh30PhotoActive?.()||!v18PhotoOn||mapOpen||settings.open||e.ctrlKey||e.metaKey||!e.deltaY)return;
  e.preventDefault();e.stopImmediatePropagation();
  const px=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(400,innerHeight):1);
  camera.fov=clamp(camera.fov+clamp(px*.07,-9,9),18,85);camera.updateProjectionMatrix();
 },{capture:true,passive:false});
 const restore=ownButton('kh28PhotoRestore','Show photo controls',()=>cleanPhoto(false));
 restore.hidden=true;v18Photo.append(restore);
 const hide=ownButton('kh28PhotoHide','Hide photo controls',()=>cleanPhoto(true));
 const note=document.createElement('span');note.textContent='Drag to orbit · Scroll or + / − to zoom';note.style.cssText='display:block;margin-top:7px;font-size:11px;';
 v18Photo.firstElementChild?.append(hide,note);
 function cleanPhoto(on){
  photoClean=!!on&&v18PhotoOn;
  document.body.classList.toggle('kh28PhotoClean',photoClean);restore.hidden=!photoClean;
  if(photoClean)restore.focus({preventScroll:true});
 }
 const stopDrag=e=>{if(orbitDrag&&(!e||e.pointerId===orbitDrag.id)){const id=orbitDrag.id;orbitDrag=null;if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}};
 window.addEventListener('pointerdown',e=>{
  if(window.kh30PhotoActive?.()||!v18PhotoOn||e.target!==canvas)return;
  if(orbitOn()){
   e.preventDefault();e.stopImmediatePropagation();
   if(orbitDrag||e.button!==0)return;
   orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  }
 },true);
 window.addEventListener('pointermove',e=>{
  if(!orbitDrag||e.pointerId!==orbitDrag.id)return;
  e.preventDefault();e.stopImmediatePropagation();
  orbitTurn=(orbitTurn-(e.clientX-orbitDrag.x)*.006)% (2*Math.PI);
  orbitLift=clamp(orbitLift+(e.clientY-orbitDrag.y)*.006,-.26,1.31);
  orbitDrag.x=e.clientX;orbitDrag.y=e.clientY;
 },true);
 function endPhotoDrag(e){if(orbitDrag&&e.pointerId===orbitDrag.id){e.stopImmediatePropagation();stopDrag(e);}}
 window.addEventListener('pointerup',endPhotoDrag,true);window.addEventListener('pointercancel',endPhotoDrag,true);
 canvas.addEventListener('lostpointercapture',stopDrag);window.addEventListener('blur',()=>stopDrag());
 const oldPhotoToggle=v18Toggle;
 v18Toggle=function(){
  let preference=null;try{preference=localStorage.getItem('khCamera')}catch{}
  const before=v18PhotoOn;
  if(!before){if(!window.ready||prayerActive)return;window.kh28OpenWheel?.(false);}
  oldPhotoToggle();
  if(before!==v18PhotoOn){
   photoButton.setAttribute('aria-expanded',String(v18PhotoOn));
   try{if(preference===null)localStorage.removeItem('khCamera');else localStorage.setItem('khCamera',preference)}catch{}
   poseName='';keys={};pointer=null;cleanPhoto(false);stopDrag();document.body.classList.toggle('kh26TakingPhoto',v18PhotoOn);
   if(v18PhotoOn&&walking()&&!window.kh26Locomotion?.air){pose('Idle');if(typeof kh26ResetWalk==='function')kh26ResetWalk();}else syncPoses();
  }
 };
 $('v18Close').onclick=()=>v18Toggle();
 const oldMap=toggleMap;toggleMap=function(){if(!mapOpen&&v18PhotoOn)v18Toggle();return oldMap()};
 const oldSettings=v7Open;v7Open=function(){if(v18PhotoOn)v18Toggle();return oldSettings()};$('khGear').onclick=()=>v7Open();
 const gameplayCamera=playerCamera;
 playerCamera=function(dt){
  if(!orbitOn())return gameplayCamera(dt);
  headBone.scale.copy(headScale);avatar.r.visible=true;
  const h=ridgeHeight(x,z)+v12SalonFloor(x,z)+(x>HX-1.88&&x<HX+1.85&&z>=HZ?.68*Math.max(0,1-(z-HZ)/(x>HX+.74?1.3:2.7)):0);
  avatar.r.position.set(x,h,z);avatar.r.rotation.y=avatar.heading=poseHeading;
  const name=avatar.actions[poseName]?poseName:'Idle',anim=avatar.actions[name];setAvatarAction(avatar,name,0,0);
  if(anim){anim.time=anim.getClip().duration*(name==='Idle'?.15:name==='Wave'?.28:name==='Clap'?.30:.29);avatar.mixer.update(0);}
  avatar.r.updateMatrixWorld(true);
  const saveYaw=yaw,savePitch=pitch,radius=4.6;
  yaw=orbitTurn;pitch=0;
  try{kh26CamDistance(camera,x,z,h,radius*Math.cos(orbitLift),1.12+Math.sin(orbitLift)*radius,1.12,dt);}
  finally{yaw=saveYaw;pitch=savePitch;}
  lastPX=x;lastPZ=z;
 };
 window.addEventListener('keydown',e=>{
  if(window.kh30PhotoActive?.()||!window.ready||settings.open||mapOpen||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
  if(e.code==='KeyR'&&!e.repeat&&window.kh41ReloadKey?.()){e.preventDefault();e.stopImmediatePropagation();return;}
  if(e.code==='KeyR'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();resetTo('safe');return;}
  if(v18PhotoOn&&e.code==='KeyH'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();cleanPhoto(!photoClean);return;}
  if(v18PhotoOn&&['KeyF','KeyE','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','KeyZ'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();return;}
  if(orbitOn()&&['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();}
 },true);

 const panel=settings.querySelector('[data-panel="game"]'),controls=settings.querySelector('[data-panel="controls"] .v7controls');
 const box=document.createElement('section');box.id='kh26ActivitiesPanel';
 const add=(title,buttons)=>{const h=document.createElement('h3');h.textContent=title;const row=document.createElement('div');row.className='v7row';row.append(...buttons);box.append(h,row)};
 const resume=fn=>()=>{if(settings.open)v7Close();fn()};
 const staminaButton=ownButton('kh26ToggleStamina','',()=>setStamina(!staminaOn));
 function setStamina(on){staminaOn=!!on;stamina=100;winded=false;bar.hidden=!staminaOn;save('stamina',staminaOn);staminaButton.setAttribute('aria-pressed',String(staminaOn));repl(staminaButton,'Stamina: '+(staminaOn?'On':'Off'));}
 setStamina(staminaOn);
 add('Player tools',[
  ownButton('kh26ReturnHome','Return home',resume(()=>resetTo('home'))),
  ownButton('kh26ReturnSafe','Last safe spot',resume(()=>resetTo('safe'))),
  ownButton('kh26StartPhoto','Photo mode',resume(()=>v18Toggle())),
  staminaButton
 ]);
 panel?.append(box);
 if(controls)for(const [key,words] of [['R','Last safe spot'],['M','DSLR Photo Mode'],['Shift + M','World map']]){
  const entry=document.createElement('span'),kbd=document.createElement('kbd');kbd.textContent=key;entry.append(kbd,' '+words);controls.append(entry);
 }
 tick(dt=>{
  if(orbitOn()){for(const k of ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'])keys[k]=false;}
  if(inside&&v18PhotoOn)v18Toggle();
  checkpoint(dt);updateStamina(dt);
 });
 return {resetTo,pose,setStamina,
  state:()=>({position:[x,z],checkpoint:points.at(-1)||null,staminaOn,stamina,winded,photo:v18PhotoOn,pose:poseName,cameraThird:thirdPerson,fov:camera.fov,orbit:orbitOn()?{azimuth:orbitTurn,elevation:orbitLift}:null,photoClean})};
})();
window.kh26PlayerTest=kh27PlayerTools;
