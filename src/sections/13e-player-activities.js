// V26: optional errands, safe checkpoints, portrait poses and stamina. No campaign state.
const kh26Activities=(()=>{
 const finitePose=p=>p&&[p.a,p.b,p.w,p.h].every(Number.isFinite)&&Math.abs(p.a)<500&&p.b>=-175&&p.b<=389.7;
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('kh26.'+key))??fallback}catch{return fallback}};
 const save=(key,value)=>{try{localStorage.setItem('kh26.'+key,JSON.stringify(value))}catch{}};
 let saved=get('checkpoint',null),points=finitePose(saved)?[saved]:[],nextCheckpoint=0,nextStore=0;
 let staminaOn=get('stamina',false)===true,stamina=100,winded=false;
 let job=null,done=new Set(),toast='',toastUntil=0,tracked=null,poseName='',poseHeading=0;

 const ownButton=(id,txt,fn)=>{
  const b=document.createElement('button');b.id=id;b.type='button';b.textContent=txt;b.addEventListener('click',fn);return b;
 };
 const layer=document.createElement('style');layer.textContent=[
 '#kh26Errand,#kh26Stamina{position:fixed;z-index:17;left:50%;transform:translateX(-50%);color:#f4f4ed;border:1px solid #8caea695;background:#112c36ed;border-radius:10px;padding:7px 10px;box-shadow:0 4px 17px #00111565;font:12px system-ui;}',
 '#kh26Errand{bottom:17px;width:min(360px,calc(100vw - 22px));display:grid;gap:4px;box-sizing:border-box;}',
 '#kh26Errand h2{font:800 12px system-ui;line-height:1.15;margin:0;color:#ffe2a0}#kh26Errand p{margin:0;color:#dceadc;line-height:1.25}',
 '#kh26Errand .kh26Actions{display:flex;gap:5px;margin-top:2px}#kh26Errand .kh26Actions[hidden]{display:none!important}',
 '#kh26Errand button,#kh26PhotoModes button{background:#203c45;color:#f5f0de;border:1px solid #a6c5bc70;border-radius:6px;padding:4px 8px;cursor:pointer;font:650 11px system-ui}',
 '#kh26Stamina{bottom:10px;display:flex;align-items:center;gap:7px;width:128px;padding:4px 7px;font-size:10px;pointer-events:none}',
 '#kh26Stamina meter{width:84px;accent-color:#a8ca9b}body.kh26ErrandOpen #kh26Stamina{bottom:116px}',
 '#kh26Errand[hidden],#kh26Stamina[hidden],body.mapOn #kh26Errand,body.mapOn #kh26Stamina,body.indoors #kh26Errand,body.indoors #kh26Stamina,body.clean #kh26Errand,body.clean #kh26Stamina,body.kh26TakingPhoto #kh26Errand,body.kh26TakingPhoto #kh26Stamina{display:none!important}',
 'body:has(#khSettings[open]) #kh26Errand,body:has(#khSettings[open]) #kh26Stamina,body:has(#v12MusicPanel:not([hidden])) #kh26Errand{display:none!important}',
 '#kh26PhotoModes{display:flex;flex-wrap:wrap;gap:5px;align-items:center;max-width:min(350px,calc(100vw - 36px));margin-top:8px;pointer-events:auto}',
 '#kh26PhotoModes button[aria-pressed=true]{background:#cfb977;color:#182620;border-color:#f6e4ac}#v18Photo button{pointer-events:auto}',
 '#kh26ActivitiesPanel{display:grid;gap:4px;margin-top:11px}#kh26ActivitiesPanel h3{margin:6px 0 1px;font:750 14px system-ui}#kh26ActivitiesPanel .v7row{margin:0}',
 '@media(pointer:coarse),(max-width:620px){#kh26Errand{bottom:auto;top:clamp(89px,17dvh,125px);width:min(255px,calc(100vw - 36px));font-size:11px}#kh26Stamina,body.kh26ErrandOpen #kh26Stamina{bottom:12px}}',
 ].join('\n');document.head.append(layer);

 const hud=document.createElement('section');hud.id='kh26Errand';hud.hidden=true;hud.setAttribute('aria-label','Village errand');
 const heading=document.createElement('h2'),desc=document.createElement('p'),hudButtons=document.createElement('div');hudButtons.className='kh26Actions';desc.setAttribute('role','status');
 const actButton=ownButton('kh26DoErrand','Interact',()=>act()),trackButton=ownButton('kh26TrackErrand','Set waypoint',()=>track());
 hudButtons.append(actButton,trackButton);hud.append(heading,desc,hudButtons);document.body.append(hud);
 const bar=document.createElement('div');bar.id='kh26Stamina';bar.hidden=true;
 const meter=document.createElement('meter');meter.max=100;meter.value=100;meter.setAttribute('aria-label','Player stamina');
 bar.append('Stamina ',meter);document.body.append(bar);

 const data={
  shop:{title:'Shop pickup',site:'Market',label:'Pick up the order',target:/Market$/i,fallback:{a:8.15,b:-6.41,w:.34,h:-.19}},
  parcel:{title:'Parcel delivery',site:'Gram Panchayat',label:'Deliver the parcel',target:/^Gram Panchayat$/i,fallback:{a:1.65,b:-24.86,w:1.36,h:.247}},
  pickup:{title:'Parcel delivery',site:'Market',label:'Pick up the parcel',target:/Market$/i,fallback:{a:8.15,b:-6.41,w:.34,h:-.19}},
  bus:{title:'Ride to Akola'}
 };
 const home=()=>stops.find(o=>o.name==='Home')||{a:74,b:-15.1,w:0,h:.113};
 const findSite=q=>stops.find(o=>q.target.test(o.name))||q.fallback;
 const repl=(e,str)=>{if(e.textContent!==str)e.textContent=str};
 const notify=s=>{toast=s;toastUntil=performance.now()+3300;message(s);refresh()};
 const walking=()=>!inside&&!flight&&!mounted&&!controlled;
 function occupied(u,v){
  return folk.some(q=>!q.mintReplacement&&!q.khRainHidden&&q.root.position.distanceToSquared({x:u,y:q.root.position.y,z:v})<.40)||
   mintPeople.some(q=>q.route&&Math.hypot(q.root.position.x-u,q.root.position.z-v)<.52);
 }
 function ground(u,v,r=.33){return Number.isFinite(u)&&Number.isFinite(v)&&v>=-175&&v<=389.7&&clearAt(u,v,r,null)&&!occupied(u,v)}
 function stopPick(city){
  const stopsMap=busLife.data.stops.map(([i,name])=>{const p=busLife.route[i];return p&&{a:p[0],b:p[1],name}});
  const available=stopsMap.filter(o=>o&&(city?o.b>=190:o.b<145));
  if(!available.length)return city?{a:-26,b:259,name:'Akola bus stop'}:{a:0,b:122,name:'Village gate bus stop'};
  available.sort(city?(a,b)=>b.b-a.b:(a,b)=>Math.hypot(a.a-x,a.b-z)-Math.hypot(b.a-x,b.b-z));
  return available[0];
 }
 function waypoint(){if(!job)return null;
  if(job.kind==='bus'){
   const o=job.boarded?stopPick(true):job.board;
   const pt=kh20FindArrival(o.a,o.b,ground);
   return {a:pt?.[0]??o.a,b:pt?.[1]??o.b,name:o.name};
  }
  const q=job.kind==='parcel'&&!job.picked?data.pickup:data[job.kind],o=findSite(q);
  return {a:o.a,b:o.b,name:q.site};
 }
 function track(){
  let o=waypoint();if(!o)return;
  tracked={x:o.a,z:o.b,name:o.name};v13Waypoint=tracked;notify('Waypoint set · '+o.name);
 }
 function clearOwnWaypoint(){if(tracked&&v13Waypoint===tracked)v13Waypoint=null;tracked=null;}
 function start(kind){
  if(!['shop','parcel','bus'].includes(kind))return false;
  clearOwnWaypoint();toast='';toastUntil=0;
  job={kind,picked:false,boarded:false,board:kind==='bus'?stopPick(false):null};
  // The board goal never starts aboard an unrelated vehicle or outside the village.
  if(kind==='bus'&&controlled?.vehicle?.f===busLife&&controlled.vehicle.passenger&&z<180)job.boarded=true;
  refresh();return true;
 }
 function finish(){
  if(!job)return false;
  const title=data[job.kind].title;done.add(job.kind);job=null;clearOwnWaypoint();notify(title+' complete');return true;
 }
 function cancel(){
  if(!job)return;job=null;clearOwnWaypoint();notify('Errand cancelled');
 }
 function act(){
  if(!job||job.kind==='bus'||mapOpen||settings.open||v18PhotoOn||!walking())return false;
  const q=job.kind==='parcel'&&!job.picked?data.pickup:data[job.kind],o=findSite(q);
  if(Math.hypot(x-o.a,z-o.b)>3.7){notify('Move closer to '+q.site);return false;}
  if(job.kind==='parcel'&&!job.picked){job.picked=true;if(tracked&&v13Waypoint===tracked)track();notify('Parcel collected · Deliver to Gram Panchayat');return true;}
  return finish();
 }
 const actSite=()=>job&&job.kind!=='bus'?waypoint():null;
 action(()=>actSite()?.a??1e6,()=>actSite()?.b??1e6,3.7,()=>job&&job.kind!=='bus'&&!v18PhotoOn?(job.kind==='parcel'&&!job.picked?data.pickup:data[job.kind]).label:'',act,'KeyX');
 function refresh(){
  const open=!!job||!!toast&&performance.now()<toastUntil;
  if(hud.hidden===open)hud.hidden=!open;
  document.body.classList.toggle('kh26ErrandOpen',open);
  if(!open)return;
  repl(heading,job?data[job.kind].title:'Khakata');
  if(!job){repl(desc,toast);hudButtons.hidden=true;return;}
  hudButtons.hidden=false;
  let str,canAct=false;
  if(job.kind==='bus'){
   str=job.boarded?'2 / 2 · Stay aboard until the Akola stop.':'1 / 2 · Wait at '+job.board.name+' and board a stopped bus with U or Passenger.';
  }else{
   const q=job.kind==='parcel'&&!job.picked?data.pickup:data[job.kind],o=findSite(q);
   const d=Math.round(Math.hypot(x-o.a,z-o.b));canAct=walking()&&!v18PhotoOn&&d<=4;
   str=(job.kind==='parcel'?(job.picked?'2 / 2 · ':'1 / 2 · '):'')+q.label+' at '+q.site+' · '+d+' m'+(canAct?' · X':'');
   repl(actButton,q.label);
  }
  repl(desc,str);actButton.hidden=!canAct;
 }
 function tickBus(){
  if(job?.kind!=='bus')return;
  const aboard=controlled?.vehicle?.f===busLife&&controlled.vehicle.passenger;
  if(!job.boarded){if(aboard&&z<180){job.boarded=true;if(tracked&&v13Waypoint===tracked)track();}return;}
  if(!aboard){job.boarded=false;job.board=stopPick(false);return;}
  const town=stopPick(true);
  if(busLife.v>=190&&busLife.wait>0&&busLife.speed<.25&&Math.hypot(busLife.u-town.a,busLife.v-town.b)<24)finish();
 }

 function checkpoint(dt){
  if(!walking()||v18PhotoOn||window.kh26Locomotion?.air||life<nextCheckpoint)return;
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
 window.kh26PoseLocked=()=>!!poseName&&v18PhotoOn&&walking();
 function updateStamina(dt){
  if(!staminaOn)return;
  const active=window.kh26Locomotion,sprinting=walking()&&!v18PhotoOn&&!!active?.moving&&!!active?.sprinting&&!winded;
  stamina=Math.max(0,Math.min(100,stamina+dt*(sprinting?-15.5:walking()?10.8:14)));
  if(stamina<.7)winded=true;
  if(winded&&stamina>=27)winded=false;
  if(meter.value!==Math.round(stamina))meter.value=Math.round(stamina);
  bar.hidden=inside||flight||!!mounted||!!controlled;
 }

 const poses=[['Free lens',''],['Stand','Idle'],['Wave','Wave'],['Look around','Look around'],['Clap','Clap']];
 const poseControls=document.createElement('div');poseControls.id='kh26PhotoModes';poseControls.setAttribute('role','group');poseControls.setAttribute('aria-label','Photo poses');
 function syncPoses(){for(const b of poseControls.querySelectorAll('button')){b.disabled=!!b.dataset.pose&&(!walking()||!!window.kh26Locomotion?.air);b.setAttribute('aria-pressed',String(b.dataset.pose===poseName));}}
 function pose(name){
  if(!v18PhotoOn||name&&(!walking()||window.kh26Locomotion?.air)||!poses.some(p=>p[1]===name))return false;
  poseName=name;if(name)poseHeading=yaw;
  // Temporary camera selection does not overwrite the chosen gameplay preference.
  thirdPerson=!!poseName;$('khCamera').value=thirdPerson?'third':'first';keys={};syncPoses();return true;
 }
 for(const [label,name] of poses){const b=ownButton('kh26Pose'+label.replace(' ',''),label,()=>pose(name));b.dataset.pose=name;poseControls.append(b)}
 v18Photo.firstElementChild?.append(poseControls);
 const oldPhotoToggle=v18Toggle;
 v18Toggle=function(){
  let preference=null;try{preference=localStorage.getItem('khCamera')}catch{}
  const before=v18PhotoOn;oldPhotoToggle();
  if(before!==v18PhotoOn){
   try{if(preference===null)localStorage.removeItem('khCamera');else localStorage.setItem('khCamera',preference)}catch{}
   poseName='';keys={};pointer=null;document.body.classList.toggle('kh26TakingPhoto',v18PhotoOn);syncPoses();
  }
 };
 $('v18Close').onclick=()=>v18Toggle();
 const oldMap=toggleMap;toggleMap=function(){if(!mapOpen&&v18PhotoOn)v18Toggle();return oldMap()};
 const oldSettings=v7Open;v7Open=function(){if(v18PhotoOn)v18Toggle();return oldSettings()};$('khGear').onclick=()=>v7Open();
 const gameplayCamera=playerCamera;
 playerCamera=function(dt){
  if(!window.kh26PoseLocked())return gameplayCamera(dt);
  headBone.scale.copy(headScale);avatar.r.visible=true;
  const h=ridgeHeight(x,z)+v12SalonFloor(x,z)+(x>HX-1.88&&x<HX+1.85&&z>=HZ?.68*Math.max(0,1-(z-HZ)/(x>HX+.74?1.3:2.7)):0);
  avatar.r.position.set(x,h,z);avatar.r.rotation.y=avatar.heading=poseHeading;
  const name=avatar.actions[poseName]?poseName:'Idle',anim=avatar.actions[name];setAvatarAction(avatar,name,0,0);
  if(anim){anim.time=anim.getClip().duration*(name==='Idle'?.15:name==='Wave'?.28:name==='Clap'?.30:.29);avatar.mixer.update(0);}
  avatar.r.updateMatrixWorld(true);chase(camera,x,z,h);lastPX=x;lastPZ=z;
 };
 window.addEventListener('keydown',e=>{
  if(!window.ready||settings.open||mapOpen||!v12Panel.hidden||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(e.code==='KeyR'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();resetTo('safe');return;}
  if(window.kh26PoseLocked()&&['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();}
 },true);

 const panel=settings.querySelector('[data-panel="game"]'),controls=settings.querySelector('[data-panel="controls"] .v7controls');
 const box=document.createElement('section');box.id='kh26ActivitiesPanel';
 const add=(title,buttons)=>{const h=document.createElement('h3');h.textContent=title;const row=document.createElement('div');row.className='v7row';row.append(...buttons);box.append(h,row)};
 const resume=fn=>()=>{if(settings.open)v7Close();fn()};
 add('Village errands',[
  ownButton('kh26StartShop','Shop pickup',resume(()=>start('shop'))),
  ownButton('kh26StartParcel','Parcel delivery',resume(()=>start('parcel'))),
  ownButton('kh26StartBus','Ride to Akola',resume(()=>start('bus'))),
  ownButton('kh26CancelErrand','Cancel errand',resume(cancel))
 ]);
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
 if(controls)for(const [key,words] of [['X','Errand interact'],['R','Last safe spot']]){
  const entry=document.createElement('span'),kbd=document.createElement('kbd');kbd.textContent=key;entry.append(kbd,' '+words);controls.append(entry);
 }
 tick(dt=>{
  if(window.kh26PoseLocked()){for(const k of ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'])keys[k]=false;}
  if(inside&&v18PhotoOn)v18Toggle();
  tickBus();checkpoint(dt);updateStamina(dt);refresh();
 });
 refresh();
 return {start,cancel,act,track,resetTo,pose,setStamina,
  state:()=>({position:[x,z],checkpoint:points.at(-1)||null,job:job?{...job}:null,next:waypoint(),completed:[...done],staminaOn,stamina,winded,photo:v18PhotoOn,pose:poseName,cameraThird:thirdPerson})};
})();
window.kh26PlayerTest=kh26Activities;

