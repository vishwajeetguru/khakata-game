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
function draw(now){if(settings.open){v12MusicTick(0);v10StopAudio();v11Stop();last=now;if(!window.freeze)requestAnimationFrame(draw);return}if(mapOpen){v12MusicTick(0);v10StopAudio();v11Stop();window.silenceFalls?.();if(typeof stopVendorVoice==='function')stopVendorVoice();if(typeof truckAudio!=='undefined')for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);last=now;if(!window.freeze)requestAnimationFrame(draw);return}
 // Let the HUD paint on the preserved ground frame before any cold aerial shader work.
 if(kh21PaintBeforeLift&&!window.freeze){kh21PaintBeforeLift=false;last=now;requestAnimationFrame(draw);return;}
 let dt=Math.min((now-last)*.001,.125);last=now;
if(inside){v12MusicTick(dt);v10StopAudio();v11Stop();v7Weather(dt);window.silenceFalls?.();stopVendorVoice();for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);if($('photos').hidden)houseFrame(dt);if(!window.freeze)requestAnimationFrame(draw);return}
$('enterHouse').hidden=!atHouse();life+=dt;v7Weather(dt);for(let fn of updates)fn(dt);v7Traffic(dt);v8FallTick(dt);v8Yield(dt);let oldX=x,oldZ=z;walk(dt);v8Impact(oldX,oldZ,dt);v7Park();updateTrafficDrivers(dt);v9Tick(dt);v18CattleSafety();v18CartTick(dt);v10Tick(dt,oldX,oldZ);v11HorseTick(dt);v11Environment(dt,oldX,oldZ);v13Update(dt);v12MusicTick(dt);try{playerCamera(dt);contacts19()}catch(e){if(!window.khCameraError)console.error("Camera fallback",e);window.khCameraError=String(e);avatar.r.visible=thirdPerson&&!flight;headBone.scale.copy(headScale);if(mounted)mounted.model.visible=true;if(thirdPerson&&!flight)vehicleCamera(ridgeHeight(x,z),4.8,2.65);}v18Inspect();v12PlayerProps(avatar,dt);if(frames%5===0)radarDraw();if(!mounted)rideStart=life;document.getElementById('tips').style.opacity=mounted&&life-rideStart>4?'0':'';pumpTick();visitTick(dt);if(controlled)$('ring').hidden=true;updateFullNPCs(dt);v8FallVisual(dt);crowdTick(dt);v8GrassRefresh();if(!mapOpen&&frames%3===0)dirty=true
 if(!mode&&frames>12){
 slow=dt>.041?slow+1:Math.max(0,slow-1);fast=dt<.018?fast+1:0
 if(slow>25&&scale>.61){scale=Math.max(.6,scale*.82);slow=0;resize()}
 if(fast>200&&scale<1){scale=Math.min(1,scale+.07);fast=0;resize()}
 }
 exposure.value+=(goal-exposure.value)*(1-Math.exp(-dt*1.45));time.value=life;atmosphere.t.value=life
 if(!kh23Safe&&atmosphere.rainRoad.value&&!flight&&(dirty||!mirrorPose.equals(camera.matrixWorld))){
 dirty=false;mirrorPose.copy(camera.matrixWorld)
 reverse.projectionMatrix.copy(camera.projectionMatrix);reverse.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
 reverse.matrixWorld.multiplyMatrices(flip,camera.matrixWorld).multiply(horizontal).decompose(reverse.position,reverse.quaternion,reverse.scale)
 wet.forEach(a=>a.visible=false);atmosphere.mirror.value=null
 renderer.setRenderTarget(reflection);renderer.render(street,reverse)
 wet.forEach(a=>a.visible=true);atmosphere.mirror.value=reflection.texture
 }
 if(mounted&&(!kh23Safe||!thirdPerson)&&life-rearTime>(kh23Safe?.38:.15)){
 rearTime=life;rearCam.position.copy(camera.position);rearCam.rotation.set(-.04,yaw+PI,0,'YXZ')
 renderer.setRenderTarget(rearRT);renderer.render(street,rearCam)}
 let nearPlane=flight?Math.max(.5,camera.position.y*.025):.045;if(camera.near!==nearPlane){camera.near=nearPlane;camera.updateProjectionMatrix();}post.uniforms.nearPlane.value=nearPlane;
 const target=kh21FlightTarget();
 post.uniforms.pic.value=target.texture;post.uniforms.depthMap.value=target.depthTexture;
 post.uniforms.pix.value=flight?kh21Pixels.set(target.width,target.height):atmosphere.screenSize.value;
 renderer.setRenderTarget(target);renderer.render(street,camera);if(mounted&&!thirdPerson&&!avatar.r.visible)showBars()
 if(hdr&&!flight&&frames>=36&&frames%18===0){measuring.value=true;renderer.setRenderTarget(meter);renderer.render(screen,ortho);renderer.readRenderTargetPixels(meter,0,0,1,1,out);measuring.value=false;goal=clamp(.116/Math.max(.01,(out[0]/255)**2),.73,1.29)}
 renderer.setRenderTarget(null);renderer.render(screen,ortho)
 
 badgeTick();frames++;if(!window.freeze)requestAnimationFrame(draw)
}
window.review={get tractors(){return tractorStatus()},tractorStep(seconds){for(let i=0;i<Math.ceil(seconds/.1);i++)tractorsStep(.1,true);return tractorStatus()},get market(){return marketUpdate},get power(){return villagePower},get traffic(){let b=villageTraffic.bus,v=villageTraffic.vendor;const info=f=>({position:[f.u,f.v],heading:f.heading,progress:f.i,routeLength:f.route.length,stops:f.data.stops.length,stopped:f.wait,stop:f.stop,visited:f.visited,laps:f.laps,speed:f.speed,signs:f.signs});return {bus:info(b),vendor:info(v),stall:villageTraffic.stall,audio:v.audio()}},trafficStep(seconds){for(let i=0;i<Math.ceil(seconds*8);i++){life+=.125;villageTraffic.bus.testStep(.125);villageTraffic.vendor.testStep(.125)}},get vehicleAssets(){return {autos:autoModels.map(n=>({position:n.position.toArray(),model:n.userData.vehicleAsset})),bikes:rides.filter(n=>!n.scoot&&n.model.userData.vehicleAsset).map(n=>({name:n.name,position:n.model.position.toArray(),model:n.model.userData.vehicleAsset,visible:n.model.visible})),panipuri:paniInfo}},get lifeNPC(){return mintPeople.map(n=>({name:n.name,id:n.id,pos:n.root.position.toArray(),route:n.route?.targets.length,target:n.route?.targets[n.route.index]?.kind,visited:n.route?.visited,waiting:n.route?.wait,phase:n.gait,walking:n.route?.moving,fail:n.route?.failures}))},get homes(){return houseDoors},get homeApproach(){return homes.map(h=>{let id=snap(h.point);return {house:[h.x,h.z],wanted:h.point,actual:id>=0?coords(id):null,distance:id>=0?Math.hypot(coords(id)[0]-h.point[0],coords(id)[1]-h.point[1]):null}})},get roadway(){return roadWorkInfo},npcStep(seconds){for(let i=0;i<Math.ceil(seconds*20);i++){life+=.05;lifeWalkTick(.05)}},npcAt(i){let n=mintPeople[i];x=n.root.position.x+Math.sin(n.root.rotation.y)*3.2;z=n.root.position.z+Math.cos(n.root.rotation.y)*3.2;yaw=n.root.rotation.y;pitch=-.12;sway=0},get mint(){return mintInstances.map(n=>({id:n.id,name:n.name,pos:n.root.position.toArray(),angle:n.angle,height:n.height,foot:n.foot,visible:n.model.visible,triangles:n.model.geometry.index.count/3,prop:n.prop}))},mintView(i,dist=2.5){const n=mintInstances[i],a=n.root.rotation.y;x=n.root.position.x+Math.sin(a)*dist;z=n.root.position.z+Math.cos(a)*dist;yaw=a;pitch=Math.atan2(n.height*.54-1.65,dist);sway=0},get nearbyMint(){return nearestPerson()?.name},get cattle(){return [...companions.values()].filter(a=>a.realistic).map(a=>({name:a.name,position:a.root.position.toArray(),heading:a.root.rotation.y,visible:a.realistic.model.visible,triangles:a.realistic.model.geometry.index.count/3,feed:a.fed,phase:a.phase}))},get room(){return [inside,px,pz]},toggleMap,get keys(){return keys},hillRoad,sites,outskirts,ridgeHeight,clearAt,blocks,stops,travel,get control(){return controlled?.name},get active(){return valOf(nearestAct()?.label)},get voice(){return [!!speechBuffer,!!speaker,spoken]},visitTick,get visit(){return visit},get hour(){return hour},get crowd(){return folk.map(n=>[n.name,n.root.position.x,n.root.position.z])},get ride(){return [mounted?.name,velocity,rides.map(b=>[b.x,b.z,b.model.visible])]},walk,draw,camera,get state(){return [x,z,yaw,pitch,goal,frames,out[0]]},pose(u,v,w,h){x=center(v)+u;z=v;yaw=w;pitch=h;sway=0},move(code,n){keys[code]=true;for(let i=0;i<n;i++){life+=1/60;walk(1/60);crowdTick(1/60)};keys[code]=false}}

window.KHMobile.install({getKeys:()=>keys,look:(dx,dy)=>{yaw-=dx*.035*v7Sensitivity;pitch=clamp(pitch-dy*.025*v7Sensitivity,flight?-PI/2:-1.37,flight?.42:1.45)},blocked:()=>settings.open||mapOpen||!v12Panel.hidden,flight:()=>flight,enabled:()=>!document.body.classList.contains('kh21PadOff')});
window.kh20InstallMenu?.(settings,{cue:villageSounds.menuCue,renderSize:()=>[frame.width,frame.height]});
await kh20Phase(98,'Opening the road','Drawing the first playable frame.');
radarDraw();
const requestedFreeze=!!window.freeze;window.freeze=true;
draw(performance.now());
window.v20FirstFrameMs=Math.round(performance.now());
if(gl.isContextLost())throw Error('Graphics connection lost during startup. Close other tabs and retry.');
v11Loading(100,'Ready to play','Welcome to Khakata.');
await new Promise(r=>setTimeout(r,180));
if(gl.isContextLost())throw Error('Graphics connection lost during startup. Close other tabs and retry.');
$('loader').remove();window.ready=true;window.freeze=requestedFreeze;
if(!requestedFreeze){
 requestAnimationFrame(draw);
 // Run the original lighting calculation after the player can move.
 setTimeout(kh24StartLights,700);
}
})().catch(e=>{console.error(e);window.kh24ShowError?.(e.message);})

