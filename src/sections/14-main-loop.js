// Eagle View covers much more terrain than the ground camera. Keep its render buffer
// separate and bounded; the HUD and ground-quality setting remain full-resolution.
const kh21Aerial=target();
kh21Aerial.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
const kh21Pixels=new T.Vector2();
function kh21FlightTarget(){
 if(!flight)return frame;
 const ratio=Math.min(.72,Math.sqrt(540000/(frame.width*frame.height)));
 const w=Math.max(2,Math.round(frame.width*ratio)),h=Math.max(2,Math.round(frame.height*ratio));
 if(kh21Aerial.width!==w||kh21Aerial.height!==h)kh21Aerial.setSize(w,h);
 return kh21Aerial;
}
// One owner of the animation frame. A failed optional pass may not kill the
// frame chain or leave renderer state attached to the wrong framebuffer.
const kh25DisabledPasses=new Set();
let kh25FrameID=0,kh25Errors=0,kh25NextMirror=0,kh25NextMeter=0,kh25LightGraphics=false,kh25ContextFreeze=false,kh25SavedFreeze=false;
function kh25Optional(feature,action){
 if(kh25DisabledPasses.has(feature))return;
 try{action();}
 catch(error){
  kh25DisabledPasses.add(feature);
  console.warn('Khakata skipped optional work:',typeof feature==='string'?feature:feature.name||'scene callback',error);
 }
}
function kh25UseLighterGraphics(){
 kh25LightGraphics=true;atmosphere.mirror.value=null;if(kh47Mobile){kh50HDRRejected=true;kh50MobileFormat(false);}kh20Quality(2);
}
function kh25Schedule(){
 if(!kh25FrameID&&!window.freeze&&!kh25ContextFreeze)kh25FrameID=requestAnimationFrame(kh25Frame);
}
function kh25Frame(now){
 kh25FrameID=0;if(window.freeze||kh25ContextFreeze)return;
 if(window.KHMobileLayout?.portrait()){last=now;kh25Schedule();return;}
 try{draw(now);kh25Errors=0;}
 catch(error){
  if(gl.isContextLost()){window.kh25GraphicsLost();return;}
  console.warn('Khakata frame recovery',error);kh25Errors++;
  if(kh25Errors===1){
   try{renderer.resetState();renderer.setRenderTarget(null);kh25UseLighterGraphics();last=now;}
   catch(recoveryError){console.warn('Khakata recovery setup failed',recoveryError);}
  }else if(kh25Errors>=3){
   window.freeze=true;window.kh24ShowError?.('The graphics frame could not recover. Try Low Graphics.');
  }
 }finally{kh25Schedule();}
}
window.kh25GraphicsLost=()=>{
 if(kh25ContextFreeze)return;
 kh25SavedFreeze=!!window.freeze;kh25ContextFreeze=true;keys={};
 if(kh25FrameID){cancelAnimationFrame(kh25FrameID);kh25FrameID=0;}
 if(!document.querySelector('.kh20RuntimeError')){
  const status=document.createElement('div');status.id='kh25Recovering';status.className='kh20RuntimeError';status.setAttribute('role','status');
  const line=document.createElement('span');line.textContent='Graphics paused. Waiting for the browser to recover…';
  const low=document.createElement('button');low.textContent=kh47Mobile?'Open Mobile Safe mode':'Open Low Graphics';low.onclick=()=>{const u=new URL(location.href);u.searchParams.set('graphics',kh47Mobile?'mobile-safe':'low');location.assign(u.href);};
  status.append(line,low);if(kh47Mobile){const debug=document.createElement('button');debug.textContent='Startup diagnostics';debug.onclick=()=>window.kh49Boot?.showReport();status.append(debug);}document.body.append(status);
 }
};
window.kh25GraphicsRestored=()=>{
 if(!kh25ContextFreeze||gl.isContextLost())return;
 try{
  renderer.setRenderTarget(null);kh25UseLighterGraphics();
  kh25NextMirror=kh25NextMeter=0;kh25Errors=0;last=performance.now();
  kh25ContextFreeze=false;window.freeze=kh25SavedFreeze;
  document.getElementById('kh25Recovering')?.remove();kh25Schedule();
 }catch(error){
  console.warn('Khakata graphics restore failed',error);
  document.querySelector('#kh25Recovering span')?.replaceChildren('Graphics could not resume. Open Low Graphics to keep playing.');
 }
};
function draw(now){kh44FrontTick();window.kh38ExitPaint?.();if(window.kh29LoadoutOpen?.()){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();last=now;return;}if(settings.open){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();v12MusicTick(0);v10StopAudio();v11Stop();last=now;return}if(mapOpen){window.kh28CombatFrame?.(0);window.kh27SeatClose?.();window.kh27VehicleSoundTick?.();v12MusicTick(0);v10StopAudio();v11Stop();window.silenceFalls?.();if(typeof stopVendorVoice==='function')stopVendorVoice();if(typeof truckAudio!=='undefined')for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);last=now;return}
 // Let the HUD paint on the preserved ground frame before any cold aerial shader work.
 if(kh21PaintBeforeLift&&!window.freeze){kh21PaintBeforeLift=false;last=now;return;}
 let dt=Math.max(0,Math.min((now-last)*.001,.125));last=now;
if(inside){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();v12MusicTick(dt);v10StopAudio();v11Stop();v7Weather(dt);window.silenceFalls?.();stopVendorVoice();for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);if($('photos').hidden)houseFrame(dt);return}
$('enterHouse').hidden=!atHouse();life+=dt;v7Weather(dt);for(let fn of updates)kh25Optional(fn,()=>fn(dt));v7Traffic(dt);v8FallTick(dt);v8Yield(dt);window.kh27ResolveVehicleContact?.();let oldX=x,oldZ=z;(window.kh30Walk||walk)(dt);v8Impact(oldX,oldZ,dt);v7Park();updateTrafficDrivers(dt);v9Tick(dt);v18CattleSafety();v18CartTick(dt);v10Tick(dt,oldX,oldZ);v11HorseTick(dt);v11Environment(dt,oldX,oldZ);v13Update(dt);v12MusicTick(dt);try{playerCamera(dt);const roll=window.kh41BoxTilt?.()||0;if(roll&&!thirdPerson){camera.rotateZ(roll);camera.updateMatrixWorld(true);}contacts19()}catch(e){if(!window.khCameraError)console.error("Camera fallback",e);window.khCameraError=String(e);avatar.r.visible=thirdPerson&&!flight;headBone.scale.copy(headScale);if(mounted)mounted.model.visible=true;if(thirdPerson&&!flight)vehicleCamera(ridgeHeight(x,z),4.8,2.65);}window.kh30ApplyCamera?.(dt);v18Inspect();v12PlayerProps(avatar,dt);if(frames%5===0)radarDraw();if(!mounted)rideStart=life;document.getElementById('tips').style.opacity=mounted&&life-rideStart>4?'0':'';pumpTick();visitTick(dt);if(controlled)$('ring').hidden=true;crowdTick(dt);updateFullNPCs(dt);v8FallVisual(dt);kh25Optional('Athletic player',()=>kh43Player.update(dt));kh25Optional('player loadout',()=>window.kh28CombatFrame?.(dt));v8GrassRefresh();if(!mapOpen&&frames%3===0)dirty=true
 const kh41FPOn=!thirdPerson&&kh28Allowed()&&!v18PhotoOn&&!window.kh29LoadoutOpen?.()&&!document.body.classList.contains('clean');
 if(kh41FPOn&&window.kh41FP){avatar.r.visible=false;kh28Held.visible=false;kh29BareHand.visible=false;}
 kh25Optional("TPS muzzle flash",()=>window.kh42ShotFrame?.());

 if(kh47Mobile&&mode===1&&window.ready&&!kh47Recovery){
  slow=dt>.048?slow+1:Math.max(0,slow-1);fast=dt<.028?fast+1:0;
  if(!kh50WarmBudget&&fast>=26){kh50WarmBudget=true;fast=slow=0;resize();}
  else if(kh50WarmBudget&&slow>=18){kh50WarmBudget=false;fast=slow=0;resize();}
 }else if(!mode&&frames>12){
 slow=dt>.041?slow+1:Math.max(0,slow-1);fast=dt<.018?fast+1:0
 if(slow>25&&scale>.61){scale=Math.max(.6,scale*.82);slow=0;resize()}
 if(fast>200&&scale<1){scale=Math.min(1,scale+.07);fast=0;resize()}
 }
 exposure.value+=(goal-exposure.value)*(1-Math.exp(-dt*1.45));time.value=life;atmosphere.t.value=life
 const dew=atmosphere.rainRoad.value;
 if(!kh23Safe&&!kh25LightGraphics&&dew>.01&&!flight&&now>=kh25NextMirror&&(dirty||!mirrorPose.equals(camera.matrixWorld))){
  kh25NextMirror=now+138;
  kh25Optional('road reflection',()=>{
   dirty=false;mirrorPose.copy(camera.matrixWorld);
   reverse.projectionMatrix.copy(camera.projectionMatrix);reverse.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
   reverse.matrixWorld.multiplyMatrices(flip,camera.matrixWorld).multiply(horizontal).decompose(reverse.position,reverse.quaternion,reverse.scale);
   const shadowUpdate=renderer.shadowMap.autoUpdate,prior=wet.map(a=>a.visible);
   try{
    for(const a of wet)a.visible=false;
    atmosphere.mirror.value=null;renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(reflection);renderer.render(street,reverse);
    atmosphere.mirror.value=reflection.texture;
   }finally{
    wet.forEach((a,i)=>{a.visible=prior[i];});renderer.shadowMap.autoUpdate=shadowUpdate;
    renderer.setRenderTarget(null);
   }
  });
 }
 if(mounted&&!thirdPerson&&life-rearTime>((kh23Safe||kh25LightGraphics) ? .38 : .24)){
  rearTime=life;
  kh25Optional('rear mirror',()=>{
   rearCam.position.copy(camera.position);rearCam.rotation.set(-.04,yaw+PI,0,'YXZ');
   const shadowUpdate=renderer.shadowMap.autoUpdate;
   try{renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rearRT);renderer.render(street,rearCam);}
   finally{renderer.shadowMap.autoUpdate=shadowUpdate;renderer.setRenderTarget(null);}
  });
 }
 let nearPlane=flight?Math.max(.5,camera.position.y*.025):.045;if(camera.near!==nearPlane){camera.near=nearPlane;camera.updateProjectionMatrix();}post.uniforms.nearPlane.value=nearPlane;
 const target=kh21FlightTarget();
 post.uniforms.pic.value=target.texture;post.uniforms.depthMap.value=target.depthTexture;
 post.uniforms.pix.value=flight?kh21Pixels.set(target.width,target.height):atmosphere.screenSize.value;
 renderer.setRenderTarget(target);renderer.render(street,camera);if(mounted&&!thirdPerson&&!avatar.r.visible)showBars()
 // Avoid synchronizing the GPU while the wet-road pass is active.
 if(hdr&&!kh47Mobile&&!kh25LightGraphics&&!flight&&dew<=.01&&frames>=36&&now>=kh25NextMeter){
  kh25NextMeter=now+1500;
  kh25Optional('exposure readback',()=>{
   measuring.value=true;
   try{
    renderer.setRenderTarget(meter);renderer.render(screen,ortho);renderer.readRenderTargetPixels(meter,0,0,1,1,out);
    goal=clamp(.116/Math.max(.01,(out[0]/255)**2),.73,1.29);
   }finally{measuring.value=false;renderer.setRenderTarget(null);}
  });
 }
 renderer.setRenderTarget(null);renderer.render(screen,ortho);
 kh25Optional('FPS viewmodel',()=>{
  const shot=window.kh41ShotState?.()||{};
  window.kh41FP?.draw(dt,{active:kh41FPOn,slot:kh43CanFight()?kh28Selected:null,ads:window.kh37AimState?.().mix||0,
   walk:Math.min(1,(kh26Locomotion.speed||0)/2.4),run:kh26Locomotion.sprinting,yaw,pitch,
   recoil:shot.recoil,reload:shot.reload,swap:shot.swap,flash:shot.flash,boxing:window.kh41BoxingState?.(),
   sleeveColor:document.getElementById('v13Shirt')?.value});
 });
 kh25Optional('DSLR photo overlay',()=>window.kh30PhotoFrame?.(dt));
 badgeTick();frames++;
}
window.review={get tractors(){return tractorStatus()},tractorStep(seconds){for(let i=0;i<Math.ceil(seconds/.1);i++)tractorsStep(.1,true);return tractorStatus()},get market(){return marketUpdate},get power(){return villagePower},get traffic(){let b=villageTraffic.bus,v=villageTraffic.vendor;const info=f=>({position:[f.u,f.v],heading:f.heading,progress:f.i,routeLength:f.route.length,stops:f.data.stops.length,stopped:f.wait,stop:f.stop,visited:f.visited,laps:f.laps,speed:f.speed,signs:f.signs});return {bus:info(b),vendor:info(v),stall:villageTraffic.stall,audio:v.audio()}},trafficStep(seconds){for(let i=0;i<Math.ceil(seconds*8);i++){life+=.125;villageTraffic.bus.testStep(.125);villageTraffic.vendor.testStep(.125)}},get vehicleAssets(){return {autos:autoModels.map(n=>({position:n.position.toArray(),model:n.userData.vehicleAsset})),bikes:rides.filter(n=>!n.scoot&&n.model.userData.vehicleAsset).map(n=>({name:n.name,position:n.model.position.toArray(),model:n.model.userData.vehicleAsset,visible:n.model.visible})),panipuri:paniInfo}},get lifeNPC(){return mintPeople.map(n=>({name:n.name,id:n.id,pos:n.root.position.toArray(),route:n.route?.targets.length,target:n.route?.targets[n.route.index]?.kind,visited:n.route?.visited,waiting:n.route?.wait,phase:n.gait,walking:n.route?.moving,fail:n.route?.failures}))},get homes(){return houseDoors},get homeApproach(){return homes.map(h=>{let id=snap(h.point);return {house:[h.x,h.z],wanted:h.point,actual:id>=0?coords(id):null,distance:id>=0?Math.hypot(coords(id)[0]-h.point[0],coords(id)[1]-h.point[1]):null}})},get roadway(){return roadWorkInfo},npcStep(seconds){for(let i=0;i<Math.ceil(seconds*20);i++){life+=.05;lifeWalkTick(.05)}},npcAt(i){let n=mintPeople[i];x=n.root.position.x+Math.sin(n.root.rotation.y)*3.2;z=n.root.position.z+Math.cos(n.root.rotation.y)*3.2;yaw=n.root.rotation.y;pitch=-.12;sway=0},get mint(){return mintInstances.map(n=>({id:n.id,name:n.name,pos:n.root.position.toArray(),angle:n.angle,height:n.height,foot:n.foot,visible:n.model.visible,triangles:n.model.geometry.index.count/3,prop:n.prop}))},mintView(i,dist=2.5){const n=mintInstances[i],a=n.root.rotation.y;x=n.root.position.x+Math.sin(a)*dist;z=n.root.position.z+Math.cos(a)*dist;yaw=a;pitch=Math.atan2(n.height*.54-1.65,dist);sway=0},get nearbyMint(){return nearestPerson()?.name},get cattle(){return [...companions.values()].filter(a=>a.realistic).map(a=>({name:a.name,position:a.root.position.toArray(),heading:a.root.rotation.y,visible:a.realistic.model.visible,triangles:a.realistic.model.geometry.index.count/3,feed:a.fed,phase:a.phase}))},get room(){return [inside,px,pz]},toggleMap,get keys(){return keys},hillRoad,sites,outskirts,ridgeHeight,clearAt,blocks,stops,travel,get control(){return controlled?.name},get active(){return valOf(nearestAct()?.label)},get voice(){return [!!speechBuffer,!!speaker,spoken]},visitTick,get visit(){return visit},get hour(){return hour},get crowd(){return folk.map(n=>[n.name,n.root.position.x,n.root.position.z])},get ride(){return [mounted?.name,velocity,rides.map(b=>[b.x,b.z,b.model.visible])]},walk,draw,camera,get state(){return [x,z,yaw,pitch,goal,frames,out[0]]},pose(u,v,w,h){x=center(v)+u;z=v;yaw=w;pitch=h;sway=0},move(code,n){keys[code]=true;for(let i=0;i<n;i++){life+=1/60;walk(1/60);crowdTick(1/60)};keys[code]=false}}

window.KHMobile.install({getKeys:()=>keys,look:(dx,dy)=>{yaw-=dx*.035*v7Sensitivity;pitch=clamp(pitch-dy*.025*v7Sensitivity,flight?-PI/2:-1.37,flight?.42:1.45)},blocked:()=>settings.open||mapOpen||!kh27Picker.hidden||!v12Panel.hidden||window.kh28WheelOpen?.()||document.body.classList.contains('kh26TakingPhoto'),hasAction:()=>!!nearestAct(),rideNear:()=>!inside&&!controlled&&!mounted&&!!nearby(),flight:()=>flight,vehicle:()=>!!mounted||!!controlled&&!flight,enabled:()=>!document.body.classList.contains('kh21PadOff')});
window.kh20InstallMenu?.(settings,{cue:villageSounds.menuCue,renderSize:()=>[frame.width,frame.height]});
await kh20Phase(98,'Opening the road','Drawing the first playable frame.');
if(kh47Mobile&&window.KHMobileLayout?.portrait()){
 window.kh49Boot?.mark('awaiting-landscape-before-first-frame','Rotated during download or world setup');
 while(window.KHMobileLayout.portrait())await new Promise(r=>setTimeout(r,180));
 resize();
}
radarDraw();
const requestedFreeze=!!window.freeze;window.freeze=true;
if(kh47Mobile&&mode!==2)kh50TryMobileHDR();
function kh50FirstFrame(){
 window.kh49Boot?.mark('first-frame-start',window.kh24Graphics.renderSize?.join('×')+' '+(hdr?'HDR':'SDR'));
 draw(performance.now());window.kh49Boot?.mark('first-frame-returned','JavaScript draw returned');return gl.getError();
}
let kh34FirstError;
try{kh34FirstError=kh50FirstFrame();}
catch(error){if(!kh47Mobile||!hdr||gl.isContextLost())throw error;kh34FirstError=gl.INVALID_FRAMEBUFFER_OPERATION;}
if(kh34Recovering)return;
if(kh47Mobile&&hdr&&!gl.isContextLost()&&(kh34FirstError===gl.OUT_OF_MEMORY||kh34FirstError===gl.INVALID_FRAMEBUFFER_OPERATION)){
 window.kh49Boot?.mark('mobile-hdr-fallback','First HDR draw failed; retrying in SDR without reloading');
 kh50HDRRejected=true;kh50RecordHDRHold();kh50MobileFormat(false);renderer.resetState();
 kh34FirstError=kh50FirstFrame();
}
if(kh34FirstError===gl.OUT_OF_MEMORY||kh34FirstError===gl.INVALID_FRAMEBUFFER_OPERATION){
 if(kh34RetryBoot('The first graphics frame could not be allocated.'))return;
 throw Error('The first graphics frame could not be allocated. Close other heavy tabs and reload.');
}
window.v20FirstFrameMs=Math.round(performance.now());
if(gl.isContextLost()){if(kh34RetryBoot('Graphics connection lost during startup.'))return;throw Error('Graphics connection lost during startup. Close other tabs and retry.');}
await new Promise(r=>setTimeout(r,kh47Mobile?0:180));
if(gl.isContextLost()){if(kh34RetryBoot('Graphics connection lost during startup.'))return;throw Error('Graphics connection lost during startup. Close other tabs and retry.');}
clearTimeout(kh34BootTimer);window.ready=true;window.kh49Boot?.mark('ready','First frame accepted');v11Loading(100,'Ready to play','Welcome to Khakata.');$('loader').remove();window.freeze=requestedFreeze;if(!requestedFreeze)kh50GraphicsHint();window.kh45ApplyInitialCheat?.();
if(!requestedFreeze){
 kh25Schedule();
 // Run the original lighting calculation after the player can move.
 setTimeout(kh24StartLights,700);
}
})().catch(e=>{window.kh49Boot?.mark('startup-error',e.message);console.error(e);window.kh24ShowError?.(e.message);})

