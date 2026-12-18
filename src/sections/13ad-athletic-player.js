// V43: nonblocking, local Ara character. Existing collision, vehicles, and special-action
// rigs remain authoritative; this layer replaces only the on-foot third-person artwork.
const kh43Player=(()=>{
 const legacyClips=new Set(['Idle','Walk','Run','Walk backwards','Strafe left','Strafe right','Jump start','Jump (in air)','Jump land','Forward roll']);
 let root,mixer,bones,socket,loaded=false,active=false,current=null,phase=0,actionKey='',shirt=[],shirtKey,mountedProp=false,loadError='';
 let seatBinding=null,seatMode=false,seatHipError=null,seatHandsError=null,seatFailed=false;
 const actions=new Map(),dying=new Map(),basis=new T.Quaternion(),offset=new T.Vector3(),jointScale=new T.Vector3(),bagBase=new T.Quaternion();
 const format='assets/models/player.glb?v=V43-Athletic-Rig';
 const loader=new V9GLTFLoader();
 if(typeof MeshoptDecoder!=='undefined')loader.setMeshoptDecoder(MeshoptDecoder);
 loader.load(format,g=>{
  try{
   const rig=g.scene,all=new Map();rig.traverse(o=>{if(o.isBone)all.set(o.name,o);});
   const hand=all.get('RightHand'),head=all.get('Head');
   if(!hand||!head||!all.has('Hips')||!all.has('Spine2'))throw new Error('Incomplete player skeleton');
   const weapon=rig.getObjectByName('WeaponR')||new T.Group();
   weapon.name='WeaponR';if(weapon.parent!==hand)hand.add(weapon);
   rig.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
    if(o.material?.name==='Oversized tee'||o.material?.name==='Tee rib')shirt.push([o.material,o.material.color.clone()]);
   });
   rig.updateMatrixWorld(true);
   const aabb=new T.Box3().setFromObject(rig,true),height=aabb.max.y-aabb.min.y;
   if(!Number.isFinite(height)||height<1||height>2.2)throw new Error('Bad player bounds '+[...aabb.min.toArray(),...aabb.max.toArray()].join(','));
   const scale=1.78/height;
   rig.scale.setScalar(scale);rig.position.y=-aabb.min.y*scale;rig.name='Khakata Athletic player';rig.visible=false;
   avatar.r.add(rig);rig.updateWorldMatrix(true,true);
   seatBinding=bindSeat(rig,all);
   all.get('Spine2').getWorldQuaternion(bagBase);
   avatar.r.getWorldQuaternion(basis);bagBase.premultiply(basis.invert()).invert();
   mixer=new T.AnimationMixer(rig);
   for(const clip of g.animations)actions.set(clip.name,mixer.clipAction(clip));
   if(!actions.has('Idle'))throw new Error('Idle clip is missing');
   root=rig;bones=all;socket=weapon;loaded=true;
  }catch(e){loadError=String(e);console.warn('Athletic player fallback:',e);}
 },undefined,e=>{loadError=String(e);console.warn('Athletic player fallback:',e);});
 function play(name,dt,scrub){
  let next=actions.get(name)||actions.get('Idle');
  if(name!==actionKey){
   // Avoid fading an action that has just become active again during aim toggles.
   dying.delete(next);next.reset().setEffectiveWeight(1).setEffectiveTimeScale(1).play();
   if(current&&next!==current){
    if(scrub!=null)current.stop();
    else{next.crossFadeFrom(current,.14,false);dying.set(current,.15);}
   }
   current=next;actionKey=name;
  }
  for(const [old,time] of dying)if(time<=dt||scrub!=null){old.stop();dying.delete(old);}else dying.set(old,time-dt);
  if(scrub!=null){
   next.setEffectiveWeight(1);next.stopFading();next.paused=true;
   next.time=Math.min(.999,Math.max(0,scrub))*next.getClip().duration;
  }else next.paused=false;
  mixer.update(dt);
 }
 function bindSeat(rig,targets){
  const sk=avatar.model.getObjectByProperty('isSkinnedMesh',true)?.skeleton;if(!sk?.boneInverses?.length)return null;
  const source=new Map(),bindPos=new T.Vector3(),bindScale=new T.Vector3(),inverseRoot=new T.Quaternion();
  avatar.r.getWorldQuaternion(inverseRoot).invert();
  for(let i=0;i<sk.bones.length;i++){
   const b=sk.bones[i],q=new T.Quaternion(),inv=sk.boneInverses[i];if(!inv)continue;
   new T.Matrix4().copy(inv).invert().decompose(bindPos,q,bindScale);
   source.set(b.name,{bone:b,invBindQ:q.invert()});
  }
  const nodes=[],byName=new Map();
  rig.traverse(b=>{
   if(!b.isBone)return;const s=source.get(b.name);if(!s)return;
   const q=new T.Quaternion();b.getWorldQuaternion(q).premultiply(inverseRoot);
   const entry={s,b,q,local:b.position.clone(),localScale:b.scale.clone(),localQ:b.quaternion.clone()};nodes.push(entry);byName.set(b.name,entry);
  });
  const must=['Hips','Spine2','Head','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg'];
  return must.every(n=>byName.has(n))?{nodes,byName,start:rig.position.clone(),rig:{r:rig,nodes:[...targets.values()]}}:null;
 }
 function restoreSeat(){
  if(!seatMode)return;
  for(const n of seatBinding.nodes)n.b.quaternion.copy(n.localQ);
  root.position.copy(seatBinding.start);seatMode=false;seatHipError=seatHandsError=null;
 }
 const seatRootQ=new T.Quaternion(),seatRootInv=new T.Quaternion(),seatWorld=new T.Quaternion(),seatParentQ=new T.Quaternion(),seatSrc=new T.Vector3(),seatDst=new T.Vector3();
 function applySeat(){
  const st=seatBinding,hs=st.byName.get('Hips');
  if(!seatMode){mixer.stopAllAction();current=null;actionKey='';dying.clear();}
  seatMode=true;root.position.copy(st.start);avatar.r.updateWorldMatrix(true,true);avatar.r.getWorldQuaternion(seatRootQ);seatRootInv.copy(seatRootQ).invert();
  for(const n of st.nodes){n.b.position.copy(n.local);n.b.scale.copy(n.localScale);}
  root.updateWorldMatrix(true,true);
  for(const n of st.nodes){
   n.s.bone.getWorldQuaternion(seatWorld).premultiply(seatRootInv).multiply(n.s.invBindQ).multiply(n.q).premultiply(seatRootQ);
   n.b.parent.getWorldQuaternion(seatParentQ).invert();n.b.quaternion.copy(seatParentQ).multiply(seatWorld).normalize();
  }
  hs.s.bone.getWorldPosition(seatSrc);hs.b.getWorldPosition(seatDst);avatar.r.worldToLocal(seatSrc);avatar.r.worldToLocal(seatDst);
  root.position.add(seatSrc.sub(seatDst));root.updateWorldMatrix(true,true);
  seatHipError=hs.s.bone.getWorldPosition(seatSrc).distanceTo(hs.b.getWorldPosition(seatDst));
  let max=0;
  if(!controlled.vehicle.passenger){
   for(const side of ['Left','Right']){
    const n=st.byName.get(side+'Hand');n.s.bone.getWorldPosition(seatSrc);const amount=n.b.getWorldPosition(seatDst).distanceTo(seatSrc);
    if(amount>.008&&amount<.30)v12Reach(st.rig,[side+'Arm',side+'ForeArm',side+'Hand'],seatSrc);
    max=Math.max(max,n.b.getWorldPosition(seatDst).distanceTo(seatSrc));
   }
  }
  root.updateWorldMatrix(true,true);seatHandsError=controlled.vehicle.passenger?null:max;
  if(!Number.isFinite(seatHipError)||seatHipError>.04||seatHandsError!=null&&(!Number.isFinite(seatHandsError)||seatHandsError>.13))throw new Error('Seated pose did not match legacy rig');
  actionKey=avatar.current;phase=0;
 }
 function update(dt){
  if(!loaded)return;
  const v=controlled?.vehicle,seatOK=!!(seatBinding&&!seatFailed&&v?.model?.userData?.vehicleAsset==='auto-rickshaw'&&(avatar.current==='Sit idle (chair)'||avatar.current==='Sit down (chair)'));
  const allowed=thirdPerson&&avatar.r.visible&&!inside&&!flight&&!prayerActive&&!kh26Social&&!v18PhotoOn&&!window.kh26PoseLocked?.();
  active=allowed&&(seatOK||!controlled&&!mounted&&legacyClips.has(avatar.current));
  root.visible=active;avatar.model.visible=!active;
  if(active&&(!window.kh41CombatConfig?.(kh28Selected)||!kh43CanFight()))mountArt(false);
  if(!active){restoreSeat();mountArt(false);if(current)mixer.stopAllAction();current=null;actionKey='';dying.clear();return;}
  const color=document.getElementById('v13Shirt')?.value;
  if(shirtKey!==color){
   shirtKey=color;
   for(const [mat,base] of shirt)color&&color.toLowerCase()!=='#9f263c'?mat.color.set(color):mat.color.copy(base);
  }
  if(seatOK){
   mountArt(false);
   try{applySeat();}
   catch(e){restoreSeat();seatFailed=true;active=false;actionKey='';root.visible=false;avatar.model.visible=true;console.warn('Athletic seated fallback:',e);}
   return;
  }
  if(seatMode){restoreSeat();actionKey='';}
  let name=avatar.current,scrub=null;
  if(!kh26Locomotion.air&&!kh26Locomotion.landing){
   const moving=kh26Locomotion.moving,id=kh28Selected,gun=window.kh41CombatConfig?.(id),
    shot=window.kh41ShotState?.()||{},box=window.kh41BoxingState?.();
   if(gun&&!kh43ProtectedAt(x,z)){
    const long=id===1||id===8,aim=kh28ActiveAim(),p=long?'Rifle':'Pistol';
    if(shot.reload>0){name='Rifle reload';scrub=shot.reload;}
    else if(shot.recoil>.02){name=long?'Rifle fire (single)':'Pistol fire';scrub=Math.min(.94,shot.age/.24);}
    else if(moving&&aim)name=long?'Rifle walk (aiming)':'Pistol walk';
    else if(!moving)name=aim?(long?'Rifle aim idle':'Pistol aim'):p+' idle (low ready)';
   }else if(box?.active&&box.mode!=='idle'){
    if(box.mode==='block')name='Block (unarmed)';
    else{
     name='Punch combo (jab, cross, hook)';
     scrub=box.mode==='cross'?.34+.32*box.phase:box.mode==='hook'?.67+.32*box.phase:.33*box.phase;
    }
   }
  }
  if(!actions.has(name)){name=avatar.current;scrub=null;}
  play(name,dt,scrub);phase=scrub??current?.time??0;root.updateWorldMatrix(true,true);
 }
 function mountArt(on){
  if(mountedProp===on)return;
  const target=on?socket:kh28Held;
  for(const model of kh28Shapes)target.add(model);
  mountedProp=on;
 }
 function anchor(prop){
  if(!active||!socket||seatMode)return;
  // Keep the legacy scene-layer transform as a proxy for reticle/hit/flash code.
  // The actual visible meshes are children of WeaponR on the animated right hand.
  socket.position.copy(prop.position);socket.parent.worldToLocal(socket.position);
  socket.parent.getWorldQuaternion(basis);
  socket.quaternion.copy(basis.invert()).multiply(prop.quaternion);
  socket.parent.getWorldScale(jointScale);socket.scale.set(1/jointScale.x,1/jointScale.y,1/jointScale.z);
  mountArt(true);socket.updateWorldMatrix(true,true);
 }
 function bagPose(matrix){
  if(!active)return null;
  const spine=bones.get('Spine2');
  spine.getWorldPosition(offset);spine.getWorldQuaternion(basis).multiply(bagBase);
  offset.add(new T.Vector3(0,.12,-.183).applyQuaternion(basis));
  return matrix.compose(offset,basis,new T.Vector3(1,1,1));
 }
 return {update,anchor,bagPose,bones:()=>active?bones:null,state:()=>({loaded,active,clip:actionKey,phase,socket:socket?.parent?.name,mountedProp,seatedAuto:seatMode,seatHipError,seatHandsError,seatFallback:seatFailed,error:loadError})};
})();
window.kh43RigState=kh43Player.state;
