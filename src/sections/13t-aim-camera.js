// Camera-only aiming presentation for the game's existing props.
(()=>{
 const target=new T.Vector3(),right=new T.Vector3(),aimQ=new T.Quaternion(),aimEuler=new T.Euler(0,0,0,'YXZ');
 const centerRay=new T.Raycaster(),mid=new T.Vector2(),sample=new T.Vector3(),muzzle=new T.Vector3(),beamEnd=new T.Vector3(),beamVec=new T.Vector3();
 const verts=new Float32Array(6),geo=new T.BufferGeometry(),attr=new T.BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',attr);
 const mat=new T.LineBasicMaterial({color:0xff544c,transparent:true,opacity:.52,depthWrite:false,toneMapped:false});
 const beam=new T.Line(geo,mat);beam.name='kh37-aim-visual';beam.frustumCulled=false;beam.visible=false;street.add(beam);
 let mix=0,limit=0,current=false,kind=-1,haveTarget=false,lastTargetAt=-10,hitDistance=24;
 const armed=()=>kh28Selected===0||kh28Selected===1||!!window.kh41CombatConfig?.(kh28Selected);
 window.kh37ShoulderMix=()=>thirdPerson?mix:0;
 window.kh37AlignShoulder=(cam,t)=>{
  if(t<.001)return;
  aimEuler.set(pitch,yaw,0,'YXZ');aimQ.setFromEuler(aimEuler);
  cam.quaternion.slerp(aimQ,t);
 };
 function updateFov(f){if(Math.abs(camera.fov-f)>.006){camera.fov=f;camera.updateProjectionMatrix();}}
 function trace(o,d,max,skip=.25){
  let first=Math.min(skip,max),last=first;
  for(let t=first;t<max;t+=.31){
   sample.copy(o).addScaledVector(d,t);
   if(kh28Solid(sample.x,sample.z,sample.y)){
    let a=last,b=t;
    for(let j=0;j<4;j++){const m=(a+b)*.5;sample.copy(o).addScaledVector(d,m);if(kh28Solid(sample.x,sample.z,sample.y))b=m;else a=m;}
    return Math.max(.16,b-.025);
   }
   last=t;
  }
  return max;
 }
 const baseCamera=playerCamera;
 playerCamera=function(dt){
  if(v18PhotoOn){mix=0;current=false;haveTarget=false;lastTargetAt=-10;beam.visible=false;return baseCamera(dt);}
  const can=kh28Allowed()&&!window.kh29LoadoutOpen?.()&&armed();
  current=can&&kh28ActiveAim();kind=can?kh28Selected:-1;
  const ease=1-Math.exp(-Math.min(.07,Math.max(0,dt||0))*13);
  mix=can?mix+(Number(current)-mix)*ease:0;
  if(!current&&mix<.002)mix=0;
  baseCamera(dt);
  const profile=window.kh41CombatConfig?.(kh28Selected),hip=profile?.hipFov??72,ads=thirdPerson?49:profile?.adsFov??56;updateFov(hip+(ads-hip)*mix);
  if(can&&!thirdPerson)avatar.r.visible=false; // the separate held-view arms replace the body arms
  camera.updateMatrixWorld(true);
  haveTarget=can&&thirdPerson&&mix>.035;
  if(haveTarget){
   centerRay.setFromCamera(mid,camera);
   const ray=centerRay.ray;
   if(life-lastTargetAt>.075){
    const hit=window.kh31ReticleTarget?.(ray,avatar.r.position.clone().add(new T.Vector3(0,1.18,0)),kh28Targets().map(q=>{
     const p=q.root.position;return {q,p:new T.Vector3(p.x,Math.max(groundFor(p.x,p.z),p.y)+q.h,p.z)};
    }),kh28Gear[kind]);
    hitDistance=hit?Math.max(.2,sample.copy(hit.p).sub(ray.origin).dot(ray.direction)):24;
    lastTargetAt=life;
   }
   target.copy(ray.origin).addScaledVector(ray.direction,trace(ray.origin,ray.direction,hitDistance));
  }else lastTargetAt=-10;
 };
 window.kh37AimVisualTarget=()=>haveTarget?target:null;
 window.kh37BeamFrame=()=>{
  beam.visible=false;
  if(!current||!thirdPerson||kind!==0||!kh28Allowed()||!haveTarget||mix<.12||!kh28Held.visible)return;
  const model=kh28Shapes[0],tip=model?.userData.kh37Tip;
  if(!tip)return;
  model.updateWorldMatrix(true,false);muzzle.fromArray(tip);model.localToWorld(muzzle);
  beamVec.copy(target).sub(muzzle);const distance=beamVec.length();if(distance<.16)return;
  beamVec.multiplyScalar(1/distance);limit=trace(muzzle,beamVec,distance,.16);
  beamEnd.copy(muzzle).addScaledVector(beamVec,limit);
  attr.setXYZ(0,muzzle.x,muzzle.y,muzzle.z);attr.setXYZ(1,beamEnd.x,beamEnd.y,beamEnd.z);attr.needsUpdate=true;
  mat.opacity=.48*Math.min(1,mix*1.7);beam.visible=true;
 };
 window.kh37AimState=()=>({mix,armed:kind,aim:current,fov:camera.fov,beam:beam.visible,limit,view:thirdPerson?'third':'first'});
 const style=document.createElement('style');
 style.textContent='#kh28Reticle{width:27px;height:27px;border:1.35px solid #fff7e7;box-shadow:0 0 2px #101719,0 0 4px #0e101a99}#kh28Reticle::after{inset:auto;top:50%;left:50%;width:3px;height:3px;transform:translate(-50%,-50%);background:#fff9ed}#kh28Reticle.khit{transform:translate(-50%,-50%);border-radius:50%;border-color:#ffd394}';
 document.head.append(style);
})();
