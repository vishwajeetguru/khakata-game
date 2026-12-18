function draw(now){if(settings.open){v12MusicTick(0);v10StopAudio();v11Stop();last=now;if(!window.freeze)requestAnimationFrame(draw);return}if(mapOpen){v12MusicTick(0);v10StopAudio();v11Stop();window.silenceFalls?.();if(typeof stopVendorVoice==='function')stopVendorVoice();if(typeof truckAudio!=='undefined')for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);last=now;if(!window.freeze)requestAnimationFrame(draw);return}
 let dt=Math.max(0,Math.min((now-last)*.001,.125));last=now;
if(inside){v12MusicTick(dt);v10StopAudio();v11Stop();v7Weather(dt);window.silenceFalls?.();stopVendorVoice();for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);if($('photos').hidden)houseFrame(dt);if(!window.freeze)requestAnimationFrame(draw);return}
v22Before(dt);$('enterHouse').hidden=!atHouse();life+=dt;v7Weather(dt);for(let fn of updates)fn(dt);v7Traffic(dt);v8FallTick(dt);v8Yield(dt);let oldX=x,oldZ=z;walk(dt);v22ManualSafety(oldX,oldZ);v8Impact(oldX,oldZ,dt);v7Park();updateTrafficDrivers(dt);v9Tick(dt);v18CattleSafety();v18CartTick(dt);v10Tick(dt,oldX,oldZ);v11HorseTick(dt);v11Environment(dt,oldX,oldZ);v13Update(dt);v22AfterTraffic();v12MusicTick(dt);try{playerCamera(dt);contacts19()}catch(e){if(!window.khCameraError)console.error("Camera fallback",e);window.khCameraError=String(e);avatar.r.visible=thirdPerson&&!flight;headBone.scale.copy(headScale);if(mounted)mounted.model.visible=true;if(thirdPerson&&!flight)vehicleCamera(ridgeHeight(x,z),4.8,2.65);}v18Inspect();v12PlayerProps(avatar,dt);if(frames%5===0)radarDraw();if(!mounted)rideStart=life;document.getElementById('tips').style.opacity=mounted&&life-rideStart>4?'0':'';pumpTick();visitTick(dt);if(controlled)$('ring').hidden=true;crowdTick(dt);v22PedResolve(dt);updateFullNPCs(dt);v8FallVisual(dt);v8GrassRefresh();if(!mapOpen&&frames%3===0)dirty=true
 combatAfter(dt);
 if(!mode&&frames>12){
 slow=dt>.041?slow+1:Math.max(0,slow-1);fast=dt<.018?fast+1:0
 if(slow>25&&scale>.61){scale=Math.max(.6,scale*.82);slow=0;resize()}
 if(fast>200&&scale<1){scale=Math.min(1,scale+.07);fast=0;resize()}
 }
 exposure.value+=(goal-exposure.value)*(1-Math.exp(-dt*1.45));time.value=life;atmosphere.t.value=life
 if(hdr&&mode===1&&atmosphere.rainRoad.value&&!flight&&(dirty||!mirrorPose.equals(camera.matrixWorld))){
 dirty=false;mirrorPose.copy(camera.matrixWorld)
 reverse.projectionMatrix.copy(camera.projectionMatrix);reverse.projectionMatrixInverse.copy(camera.projectionMatrixInverse)
 reverse.matrixWorld.multiplyMatrices(flip,camera.matrixWorld).multiply(horizontal).decompose(reverse.position,reverse.quaternion,reverse.scale)
 wet.forEach(a=>a.visible=false);atmosphere.mirror.value=null
 renderer.setRenderTarget(reflection);renderer.render(street,reverse)
 wet.forEach(a=>a.visible=true);atmosphere.mirror.value=reflection.texture
 }else if(!hdr||mode!==1){atmosphere.mirror.value=null;}
 if(mounted&&life-rearTime>.15){
 rearTime=life;rearCam.position.copy(camera.position);rearCam.rotation.set(-.04,yaw+PI,0,'YXZ')
 renderer.setRenderTarget(rearRT);renderer.render(street,rearCam)}
 let nearPlane=flight?Math.max(.5,camera.position.y*.025):.045;if(camera.near!==nearPlane){camera.near=nearPlane;camera.updateProjectionMatrix();}post.uniforms.nearPlane.value=nearPlane;renderer.setRenderTarget(frame);renderer.render(street,camera);if(mounted&&!thirdPerson&&!avatar.r.visible)showBars()
 if(hdr&&mode===1&&frames>0&&frames%45===0){measuring.value=true;renderer.setRenderTarget(meter);renderer.render(screen,ortho);renderer.readRenderTargetPixels(meter,0,0,1,1,out);measuring.value=false;goal=clamp(.116/Math.max(.01,(out[0]/255)**2),.73,1.29)}
 if(window.kh25Renderer==='Fast'&&street.background?.isColor)street.background.setHex(hour===3?0x17253b:hour===2?0xaf976c:0xa9bbbf);renderer.setRenderTarget(null);renderer.render(screen,ortho)
 
 badgeTick();frames++;if(!window.freeze)requestAnimationFrame(draw)
}
window.review={get tractors(){return tractorStatus()},tractorStep(seconds){for(let i=0;i<Math.ceil(seconds/.1);i++)tractorsStep(.1,true);return tractorStatus()},get market(){return marketUpdate},get power(){return villagePower},get traffic(){let b=villageTraffic.bus,v=villageTraffic.vendor;const info=f=>({position:[f.u,f.v],heading:f.heading,progress:f.i,routeLength:f.route.length,stops:f.data.stops.length,stopped:f.wait,stop:f.stop,visited:f.visited,laps:f.laps,speed:f.speed,signs:f.signs});return {bus:info(b),vendor:info(v),stall:villageTraffic.stall,audio:v.audio()}},trafficStep(seconds){for(let i=0;i<Math.ceil(seconds*8);i++){life+=.125;villageTraffic.bus.testStep(.125);villageTraffic.vendor.testStep(.125)}},get vehicleAssets(){return {autos:autoModels.map(n=>({position:n.position.toArray(),model:n.userData.vehicleAsset})),bikes:rides.filter(n=>!n.scoot&&n.model.userData.vehicleAsset).map(n=>({name:n.name,position:n.model.position.toArray(),model:n.model.userData.vehicleAsset,visible:n.model.visible})),panipuri:paniInfo}},get lifeNPC(){return mintPeople.map(n=>({name:n.name,id:n.id,pos:n.root.position.toArray(),route:n.route?.targets.length,target:n.route?.targets[n.route.index]?.kind,visited:n.route?.visited,waiting:n.route?.wait,phase:n.gait,walking:n.route?.moving,fail:n.route?.failures}))},get homes(){return houseDoors},get homeApproach(){return homes.map(h=>{let id=snap(h.point);return {house:[h.x,h.z],wanted:h.point,actual:id>=0?coords(id):null,distance:id>=0?Math.hypot(coords(id)[0]-h.point[0],coords(id)[1]-h.point[1]):null}})},get roadway(){return roadWorkInfo},npcStep(seconds){for(let i=0;i<Math.ceil(seconds*20);i++){life+=.05;lifeWalkTick(.05)}},npcAt(i){let n=mintPeople[i];x=n.root.position.x+Math.sin(n.root.rotation.y)*3.2;z=n.root.position.z+Math.cos(n.root.rotation.y)*3.2;yaw=n.root.rotation.y;pitch=-.12;sway=0},get mint(){return mintInstances.map(n=>({id:n.id,name:n.name,pos:n.root.position.toArray(),angle:n.angle,height:n.height,foot:n.foot,visible:n.model.visible,triangles:n.model.geometry.index.count/3,prop:n.prop}))},mintView(i,dist=2.5){const n=mintInstances[i],a=n.root.rotation.y;x=n.root.position.x+Math.sin(a)*dist;z=n.root.position.z+Math.cos(a)*dist;yaw=a;pitch=Math.atan2(n.height*.54-1.65,dist);sway=0},get nearbyMint(){return nearestPerson()?.name},get cattle(){return [...companions.values()].filter(a=>a.realistic).map(a=>({name:a.name,position:a.root.position.toArray(),heading:a.root.rotation.y,visible:a.realistic.model.visible,triangles:a.realistic.model.geometry.index.count/3,feed:a.fed,phase:a.phase}))},get room(){return [inside,px,pz]},toggleMap,get keys(){return keys},hillRoad,sites,outskirts,ridgeHeight,clearAt,blocks,stops,travel,get control(){return controlled?.name},get active(){return valOf(nearestAct()?.label)},get voice(){return [!!speechBuffer,!!speaker,spoken]},visitTick,get visit(){return visit},get hour(){return hour},get crowd(){return folk.map(n=>[n.name,n.root.position.x,n.root.position.z])},get ride(){return [mounted?.name,velocity,rides.map(b=>[b.x,b.z,b.model.visible])]},walk,draw,camera,get state(){return [x,z,yaw,pitch,goal,frames,out[0]]},pose(u,v,w,h){x=center(v)+u;z=v;yaw=w;pitch=h;sway=0},move(code,n){keys[code]=true;for(let i=0;i<n;i++){life+=1/60;walk(1/60);crowdTick(1/60)};keys[code]=false}}

window.KHMobile.install({getKeys:()=>keys,look:(dx,dy)=>{rotate23(dx*.035*v7Sensitivity,dy*.025*v7Sensitivity)},blocked:()=>settings.open||mapOpen||!v12Panel.hidden||!combatShop.hidden,enabled:()=>getComputedStyle($('pad')).display!=='none'||matchMedia('(pointer:coarse)').matches});
await kh24Phase(98,'Drawing the first frame','The village is assembled. The camera is opening at the gate.');
kh25ApplyQuality();radarDraw();
const requestedFreeze=!!window.freeze;window.freeze=true;
draw(performance.now());
window.kh24Timing={firstFrameMs:Math.round(performance.now()),profile:window.kh24Graphics.profile,lightState:window.kh24LightState};
v11Loading(100,'Ready to play','Welcome to Khakata');
$('loader').remove();window.ready=true;
window.freeze=requestedFreeze;
if(!requestedFreeze){
 requestAnimationFrame(draw);
 if(mode===1)setTimeout(kh24StartLights,900);
}
})().catch(e=>{console.error(e);window.kh24ShowError?.(e.message);})
