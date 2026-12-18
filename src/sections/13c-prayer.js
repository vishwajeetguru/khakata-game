await kh24Phase(89,'Preparing Veer','Loading the main character and animations.');
// Veer V20: one character, independent animation assets and sacred-site actions.
const veerSites=[
 {name:'गणेश मंदिर',kind:'temple',x:-31,z:-49.65,faceX:-31,faceZ:-56},
 {name:'मस्जिद खाकटा',kind:'mosque',x:-75,z:-13.4,faceX:-75,faceZ:-24},
 {name:'बुद्ध विहार',kind:'buddha',x:86,z:-13.4,faceX:86,faceZ:-24},
 {name:'पहाड़ी मंदिर',kind:'hill',x:-168,z:-62,faceX:-168,faceZ:-75}
];
const veerClips=new Map(),veerVisitors=[],veerLegacyFactory=makeAvatar;
let veerTemplate=null,veerFit=1,veerGround=0,veerLoaded=false,veerSite=null,veerState='Idle',veerTime=0,veerDuration=0,veerCooldown=0,veerImpactCooldown=0,veerBlockedTime=0;
const veerNormalize=n=>n.replace(/^mixamorig[:_]?/i,'');
const veerLoader=new V9GLTFLoader();veerLoader.setMeshoptDecoder(MeshoptDecoder);
async function veerLoad(path){
 const base='assets/player/';
 if(path!=='Veer.glb')return new Promise((resolve,reject)=>veerLoader.load(base+path,resolve,undefined,reject));
 const names=["Veer.glb.part00", "Veer.glb.part01", "Veer.glb.part02", "Veer.glb.part03"];
 const chunks=await Promise.all(names.map(async name=>{
   const res=await fetch(base+name);
   if(!res.ok)throw new Error('Could not load '+name+' ('+res.status+')');
   return new Uint8Array(await res.arrayBuffer());
 }));
 const data=new Uint8Array(chunks.reduce((n,c)=>n+c.length,0));
 let offset=0;
 for(const chunk of chunks){data.set(chunk,offset);offset+=chunk.length;}
 return veerLoader.parseAsync(data.buffer,base);
}

function veerBoneMap(root){const out=new Map();root.traverse(o=>{if(o.isBone||/^mixamorig/i.test(o.name))out.set(veerNormalize(o.name),o)});return out;}
function veerRest(root,bones){
 root.updateMatrixWorld(true);return new Map([...bones].map(([name,b])=>[name,{q:b.quaternion.clone(),p:b.position.clone(),w:b.getWorldQuaternion(new T.Quaternion()),wp:b.getWorldPosition(new T.Vector3()),parent:b.parent.getWorldQuaternion(new T.Quaternion())}]));
}
// Identical Mixamo skeletons in the supplied GLBs use different root axes.
// Retain relative hip vertical movement; remove horizontal root motion so the
// game collision controller, not the animation file, owns world coordinates.
function veerSuppliedClip(g,name,target,rest){
 const src=veerBoneMap(g.scene),sr=veerRest(g.scene,src),tracks=[];
 for(const t of g.animations[0].tracks){
  const dot=t.name.lastIndexOf('.'),key=veerNormalize(t.name.slice(0,dot)),prop=t.name.slice(dot+1),s=sr.get(key),d=rest.get(key);
  if(!s||!d||!target.has(key))continue;
  if(prop==='quaternion'){
   const vals=t.values.slice(),delta=d.q.clone().multiply(s.q.clone().invert());
   for(let i=0;i<vals.length;i+=4){const q=new T.Quaternion().fromArray(vals,i);q.premultiply(delta).normalize().toArray(vals,i);}
   tracks.push(new T.QuaternionKeyframeTrack(key+'.quaternion',t.times.slice(),vals));
  }else if(prop==='position'&&key==='Hips'){
   const vals=t.values.slice(),axis=d.parent.clone().invert().multiply(s.parent);
   for(let i=0;i<vals.length;i+=3){const v=new T.Vector3().fromArray(vals,i).sub(s.p);
    // Strip horizontal drift in source world axes.
    v.applyQuaternion(s.parent);v.x=0;v.z=0;v.applyQuaternion(d.parent.clone().invert()).add(d.p).toArray(vals,i);
   }
   tracks.push(new T.VectorKeyframeTrack(key+'.position',t.times.slice(),vals));
  }
 }
 if(tracks.length<20)throw new Error('Insufficient mapped joints for '+name+': '+tracks.length);
 return new T.AnimationClip(name,g.animations[0].duration,tracks);
}
// Bake the existing gait/seat animations onto the new proportions using
// world-space rest-pose rotation deltas. Only the action data is reused.
function veerRetargetLegacy(old,target,destRest){
 old.mixer.stopAllAction();const source=new Map(old.nodes.filter(n=>n.isBone).map(n=>[n.name,n]));
 const sr=veerRest(old.model,source),root=veerTemplate.scene;
 const ordered=[...target].sort(([,a],[,b])=>{const depth=o=>{let d=0;while(o.parent){d++;o=o.parent}return d};return depth(a)-depth(b)});
 const inverseFit=1/veerFit;
 for(const name of ['Idle','Walk','Run','Sit idle (chair)','Ride bicycle','Ride motorcycle','Ride horse (trot)','Wave','Use / press']){
  const action=old.actions[name];if(!action)continue;const duration=action.getClip().duration;
  const steps=Math.max(2,Math.ceil(duration*24)),times=Array.from({length:steps+1},(_,i)=>duration*i/steps);
  const vals=new Map(ordered.map(([k])=>[k,[]])),hipVals=[];
  old.mixer.stopAllAction();action.reset().setLoop(T.LoopOnce,1);action.clampWhenFinished=true;action.play();
  for(const time of times){
   old.mixer.setTime(time);old.model.updateMatrixWorld(true);
   const desired=new Map();
   for(const [key,b] of ordered){
    const d=destRest.get(key),s=sr.get(key),sBone=source.get(key);
    const parentKey=veerNormalize(b.parent.name),pq=desired.get(parentKey)||d.parent;
    let w=pq.clone().multiply(d.q);
    if(s&&sBone){
     // Both skeletons use +Y down each bone. Preserve the target's rest
     // twist, but align its limb axis to the animated source limb, even
     // where the source is A-pose and the replacement is T-pose.
     const pose=sBone.getWorldQuaternion(new T.Quaternion());
     w=pose.clone().multiply(s.w.clone().invert()).multiply(d.w);
     const from=new T.Vector3(0,1,0).applyQuaternion(w),to=new T.Vector3(0,1,0).applyQuaternion(pose);
     w.premultiply(new T.Quaternion().setFromUnitVectors(from,to)).normalize();
    }
    desired.set(key,w);const q=pq.clone().invert().multiply(w).normalize();let arr=vals.get(key);
    if(arr.length&&q.dot(new T.Quaternion().fromArray(arr,arr.length-4))<0)q.set(-q.x,-q.y,-q.z,-q.w);
    arr.push(...q.toArray());
   }
   const sHip=source.get('Hips'),d=destRest.get('Hips'),ds=sr.get('Hips');
   const h=sHip.getWorldPosition(new T.Vector3()).sub(ds.wp);h.x=0;h.z=0;
   const factor=inverseFit/Math.max(.00001,target.get('Hips').parent.getWorldScale(new T.Vector3()).y);
   h.multiplyScalar(factor).applyQuaternion(d.parent.clone().invert()).add(d.p);hipVals.push(...h.toArray());
  }
  const tracks=ordered.map(([k])=>new T.QuaternionKeyframeTrack(k+'.quaternion',times,vals.get(k)));
  tracks.push(new T.VectorKeyframeTrack('Hips.position',times,hipVals));
  veerClips.set(name,new T.AnimationClip(name,duration,tracks));
 }
 old.mixer.stopAllAction();
}
function veerMake(parent){
 const r=group(parent),model=v9Clone(veerTemplate.scene),fit=group(r);
 fit.scale.setScalar(veerFit);fit.position.y=veerGround;fit.add(model);
 const nodes=[...veerBoneMap(model).values()];nodes.forEach(n=>n.name=veerNormalize(n.name));fit.updateMatrixWorld(true);
 model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;}});
 const mixer=new T.AnimationMixer(model),actions={};
 for(const [name,clip] of veerClips)actions[name]=mixer.clipAction(clip);
 actions.Idle.play();r.visible=false;
 return {r,model,nodes,mixer,actions,current:'Idle',heading:0,veerNew:true,veerBoneScale:nodes.find(n=>n.name==='Head').getWorldScale(new T.Vector3()).x};
}
const veerLegacySetAction=setAvatarAction;
setAvatarAction=(a,name,dt,rate=1)=>{
 if(!a.veerNew)return veerLegacySetAction(a,name,dt,rate);
 if((a===avatar||a===indoorAvatar)&&!mounted&&!controlled&&!flight&&veerState!=='Idle')name=veerState;
 if(!a.actions[name])name='Idle';
 if(a.current!==name){
  const previous=a.actions[a.current],next=a.actions[name];next.reset().setEffectiveWeight(1).setEffectiveTimeScale(rate);
  next.setLoop(['Jump','Ducking','Fall Flat','Wave','Use / press'].includes(name)?T.LoopOnce:T.LoopRepeat,['Jump','Ducking','Fall Flat','Wave','Use / press'].includes(name)?1:Infinity);
  next.clampWhenFinished=true;next.play();if(previous&&previous!==next){previous.fadeOut(.12);next.fadeIn(.12);}a.current=name;
 }
 a.actions[name].setEffectiveTimeScale(rate);a.mixer.update(dt);
};
const veerLegacyApply=v13ApplyAvatar;
v13ApplyAvatar=rig=>{
 if(!rig?.veerNew)return veerLegacyApply(rig);
 let entries=v13PlayerMaterialCache.get(rig);
 if(!entries){entries=[];rig.model.traverse(o=>{if(!o.isMesh)return;const source=o.material;o.material=source.clone();entries.push({m:o.material,source,name:o.name.toLowerCase()+' '+source.name.toLowerCase()});});v13PlayerMaterialCache.set(rig,entries);}
 const c=v13AvatarConfig;
 for(const {m,source,name} of entries){m.color.copy(source.color);m.map=source.map;if(c.skin!=='original'&&/body/.test(name)&&!/eyelash|eye/.test(name))m.color.set(c.skin);if(c.preset!=='original'){
  const color=/bottom/.test(name)?c.pants:/top/.test(name)?c.shirt:/shoe/.test(name)?c.shoe:/hair/.test(name)?c.hair:null;
  if(color){m.color.set(color);m.map=/top/.test(name)&&c.style==='stripe'?v13StripeTexture(c.shirt):v13NeutralTexture(source.map);if(/top/.test(name)&&c.style==='stripe')m.color.setHex(0xffffff);}
 }m.needsUpdate=true;}
 const props=v13Accessories(rig),size=1/Math.max(.0001,rig.veerBoneScale);
 props.cap.scale.setScalar(size);props.glasses.scale.setScalar(size);props.cap.visible=c.accessory==='cap';props.glasses.visible=c.accessory==='glasses';
};
const veerOldAccessory=v12Accessory;
v12Accessory=a=>{const prop=veerOldAccessory(a);if(a.veerNew)prop.ear.scale.setScalar(1/Math.max(.0001,a.veerBoneScale));return prop;};
// Three site actions are independent. Mosques use greeting and azan rather
// than a temple bell. The supplied generic prayer gesture is shared.
const veerPanel=document.createElement('section');
veerPanel.id='veerSacred';veerPanel.hidden=true;veerPanel.style.cssText='position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:12;max-width:min(620px,94vw);padding:10px 14px;background:#122225ed;border:1px solid #e4bf7580;border-radius:14px;color:#fff4d2;font:600 13px system-ui;text-align:center;box-shadow:0 5px 24px #0006';
document.body.append(veerPanel);
const veerTitle=document.createElement('div'),veerButtons=document.createElement('div');veerTitle.style.marginBottom='7px';veerButtons.style.cssText='display:flex;gap:8px;justify-content:center;flex-wrap:wrap';veerPanel.append(veerTitle,veerButtons);
const veerButton=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.style.cssText='background:#344139;border:1px solid #e4bf7588;color:#fff4d2;border-radius:8px;padding:8px 12px;cursor:pointer;font:inherit';b.onclick=fn;return b;};
const veerPrayBtn=veerButton('P · प्रार्थना',()=>veerSacredAction('KeyP')),veerBellBtn=veerButton('B · घंटी',()=>veerSacredAction('KeyB')),veerAudioBtn=veerButton('X · आरती',()=>veerSacredAction('KeyX'));veerButtons.append(veerPrayBtn,veerBellBtn,veerAudioBtn);
const veerOnFoot=()=>!mounted&&!controlled&&!flight&&!mapOpen&&!settings.open&&!v18PhotoOn&&v12Panel.hidden;
function veerBegin(name){
 if(!veerLoaded||!veerOnFoot()||veerCooldown>0||!veerClips.has(name))return false;
 if(veerState==='Fall Flat'||veerState==='Jump')return false;
 if(veerState===name){if(name==='Praying'){veerState='Idle';veerTime=0;message('प्रार्थना समाप्त');return true;}return false;}
 veerState=name;veerTime=0;veerDuration=veerClips.get(name).duration;veerBlockedTime=0;return true;
}
function veerFall(){
 if(!veerLoaded||!veerOnFoot()||veerState==='Fall Flat'||veerImpactCooldown>0)return false;
 veerState='Fall Flat';veerTime=0;veerDuration=veerClips.get('Fall Flat').duration+.6;veerImpactCooldown=3;message('वीर गिर गया · उठने का इंतज़ार करें');return true;
}
function veerSacredAction(key){
 if(!veerSite||!veerOnFoot()||inside)return false;
 const s=veerSite,a=window.khSacredAudio;
 if(key==='KeyP'){if(veerBegin('Praying')){if(veerState==='Praying'){yaw=Math.atan2(x-s.faceX,z-s.faceZ);message('प्रार्थना · P से समाप्त करें');}}return true;}
 if(key==='KeyB'){
  if(veerState==='Jump'||veerState==='Fall Flat')return true;
  if(s.kind==='mosque'){veerBegin('Wave');message('अस्सलामु अलैकुम');}
  else{if(s.kind==='temple')a.bell();else{tone(440,3,.11);tone(881,2,.045);tone(1321,1.1,.022);message('घंटी');}if(veerState!=='Praying')veerBegin('Use / press');}
  return true;
 }
 if(key==='KeyX'){if(s.kind==='mosque')a.azan();else if(s.kind==='buddha')a.vandana();else a.aarti();return true;}
 return false;
}
const veerOldKeydown=window.onkeydown;
window.onkeydown=e=>{
 if(!e.repeat&&!inside&&veerOnFoot()&&!e.target?.matches?.('input,textarea,select')){
  if(!inside&&veerSacredAction(e.code)){e.preventDefault?.();return;}
  if(e.code==='Space'){e.preventDefault?.();veerBegin('Jump');return;}
  if(e.code==='KeyZ'){e.preventDefault?.();veerBegin('Ducking');return;}
 }
 return veerOldKeydown(e);
};
const veerOldWalk=walk;
walk=dt=>{
 if(!veerOnFoot()||inside){if(veerState!=='Idle'){veerState='Idle';veerTime=0;}return veerOldWalk(dt);}
 const locked=['Praying','Fall Flat','Use / press','Wave'].includes(veerState),moveCodes=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'],saved=moveCodes.map(k=>keys[k]);
 if(locked)moveCodes.forEach(k=>keys[k]=false);
 const ox=x,oz=z,h=ridgeHeight(x,z);
 veerOldWalk(veerState==='Ducking'?dt*.35:dt);
 if(locked)moveCodes.forEach((k,i)=>keys[k]=saved[i]);
 const moving=!!saved[0]!==!!saved[2]||!!saved[1]!==!!saved[3],blocked=moving&&Math.hypot(x-ox,z-oz)<dt*.14;
 if(veerState==='Jump'&&veerTime>.3&&veerTime<veerDuration-.25&&blocked)veerBlockedTime+=dt;else veerBlockedTime=0;
 if(veerBlockedTime>.16||h-ridgeHeight(x,z)>1.15)veerFall();
};
function veerTick(dt){
 veerCooldown=Math.max(0,veerCooldown-dt);veerImpactCooldown=Math.max(0,veerImpactCooldown-dt);
 const nearest=veerSites.map(s=>({s,d:Math.hypot(x-s.x,z-s.z)})).sort((a,b)=>a.d-b.d)[0];
 veerSite=nearest.d<9&&veerOnFoot()&&!inside?nearest.s:null;
 veerPanel.hidden=!veerSite||!veerLoaded;
 if(veerSite){veerTitle.textContent=veerSite.name;veerPrayBtn.textContent=veerState==='Praying'?'P · प्रार्थना समाप्त':'P · प्रार्थना';veerBellBtn.textContent=veerSite.kind==='mosque'?'B · अभिवादन':'B · घंटी';veerAudioBtn.textContent=veerSite.kind==='mosque'?'X · अज़ान':veerSite.kind==='buddha'?'X · बुद्ध वंदना':'X · आरती';}
 if(veerState!=='Idle'){
  if(!veerOnFoot()||(veerState==='Praying'&&!veerSite)){veerState='Idle';veerTime=0;}
  else{veerTime+=dt;if(veerState!=='Praying'&&veerTime>=veerDuration){veerState='Idle';veerTime=0;veerCooldown=.12;}}
 }
 if(veerOnFoot()&&!inside&&veerState!=='Fall Flat'&&veerImpactCooldown<=0){
  for(const [f,s] of v11TrafficSpecs){if(!s.enabled()||f.manual||!(Math.abs(f.speed)>1.5))continue;const dx=x-f.u,dz=z-f.v,fx=Math.sin(f.heading),fz=Math.cos(f.heading);
   if(Math.abs(dx*fx+dz*fz)<s.front+.16&&Math.abs(dx*fz-dz*fx)<s.half+.12&&Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))<1.2){veerFall();break;}}
 }
 for(const v of veerVisitors){
  if(v.rig.khInjured)continue;
  const phase=(life+v.offset)%38,praying=phase>=11&&phase<27;
  const to=praying?v.pray:phase<11?v.pray:v.home,dx=to[0]-v.rig.r.position.x,dz=to[1]-v.rig.r.position.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*1.05);
  if(d>.06){const nx=v.rig.r.position.x+dx/d*step,nz=v.rig.r.position.z+dz/d*step;if(clearAt(nx,nz,.15,null)){v.rig.r.position.set(nx,ridgeHeight(nx,nz),nz);v.rig.r.rotation.y=Math.atan2(dx,dz);}}
  if(praying&&d<.2)v.rig.r.rotation.y=Math.atan2(v.site.faceX-v.pray[0],v.site.faceZ-v.pray[1]);
  v.rig.r.visible=Math.hypot(x-v.rig.r.position.x,z-v.rig.r.position.z)<90||flight;
  if(v.rig.r.visible)setAvatarAction(v.rig,praying&&d<.2?'Praying':d>.2?'Walk':'Idle',dt);
 }
}
updates.push(veerTick);
// The indoor branch skips world updates. Keep actions advancing and the site
// panel hidden there while preserving the indoor camera and navigation.
const veerOldHouseFrame=houseFrame;
houseFrame=dt=>{veerTick(dt);veerOldHouseFrame(dt);};
try{
 const [body,jump,fall,pray]=await Promise.all(['Veer.glb','Jump.glb','Fall-Flat.glb','Praying.glb'].map(veerLoad));
 veerTemplate=body;body.scene.updateMatrixWorld(true);
 const box=new T.Box3().setFromObject(body.scene,true);veerFit=1.76/Math.max(.001,box.max.y-box.min.y);veerGround=-box.min.y*veerFit;
 const target=veerBoneMap(body.scene),rest=veerRest(body.scene,target);
 veerRetargetLegacy(avatar,target,rest);
 for(const [g,name] of [[jump,'Jump'],[fall,'Fall Flat'],[pray,'Praying'],[body,'Ducking']])veerClips.set(name,veerSuppliedClip(g,name,target,rest));
 const replacement=veerMake(street),prior=avatar.r;
 v13PlayerMaterialCache.delete(avatar);v13HeadAccessories.delete(avatar);v12Accessories.delete(avatar);
 Object.assign(avatar,replacement);prior.removeFromParent();
 headBone=avatar.nodes.find(n=>n.name==='Head');headScale=headBone.scale.clone();
 v13ApplyAvatar(avatar);
 // The original NPC factory remains unchanged. Only player/wardrobe rigs
 // switch to the new FBX character.
 makeAvatar=(parent,npc=false)=>(!npc||parent===v13PreviewScene)?veerMake(parent):veerLegacyFactory(parent,npc);
 for(const s of veerSites){
  for(let i=0;i<2;i++){
   const p=safeNear(s.x+(i?1.7:-1.7),s.z-.8,.27);
   let h=p.slice();for(let a of [i?.58:-.58,i?1.12:-1.12,0,1.57,-1.57,Math.PI]){
    const candidate=[p[0]+Math.sin(a)*4.3,p[1]+Math.cos(a)*4.3];
    if(Array.from({length:15},(_,j)=>j/14).every(t=>clearAt(T.MathUtils.lerp(p[0],candidate[0],t),T.MathUtils.lerp(p[1],candidate[1],t),.27,null))){h=candidate;break;}
   }
   const rig=veerMake(street);rig.r.position.set(h[0],ridgeHeight(h[0],h[1]),h[1]);rig.r.visible=true;
   rig.model.traverse(o=>{if(o.isMesh&&/top/i.test(o.name+' '+o.material.name)){o.material=o.material.clone();o.material.color.setHex(i?0x89a9ba:0xc9ad82);}});
   veerVisitors.push({site:s,rig,pray:p,home:h,offset:i*8+(s.kind==='hill'?11:0)});
  }
 }
 veerLoaded=true;
}catch(e){console.error('Veer character integration failed; original avatar retained',e);window.veerError=String(e);}
v13Guide.unshift(['वीर · एनिमेशन और धार्मिक स्थान',[['Space','पैदल चलते समय जंप। वाहन में ब्रेक और ईगल व्यू में ऊपर उड़ना पहले जैसा है।'],['Z','झुकने (Ducking) का एनिमेशन।'],['Fall Flat','कठोर टक्कर या बाधा से टकराते हुए जंप करने पर गिरना। फिर वीर स्वतः उठता है।'],['P','मंदिर, मस्जिद या बुद्ध विहार के पास प्रार्थना शुरू / बंद करें।'],['B','पास के मंदिर या विहार में घंटी; मस्जिद में अभिवादन।'],['X','स्थान के अनुसार आरती, अज़ान या बुद्ध वंदना।']]]);v13RenderGuide();
window.veerDebug=()=>({loaded:veerLoaded,error:window.veerError,model:avatar.veerNew?'Veer.glb':'legacy',clips:[...veerClips].map(([name,c])=>[name,c.duration,c.tracks.length]),state:veerState,animation:avatar.current,site:veerSite?.name,buttons:!veerPanel.hidden,visible:avatar.r.visible,position:avatar.r.position.toArray(),head:headBone?.getWorldPosition(new T.Vector3()).toArray(),visitors:veerVisitors.map(v=>({site:v.site.name,animation:v.rig.current,position:v.rig.r.position.toArray()}))});
window.veerTest={fall:veerFall,tick(dt){life+=dt;veerTick(dt);walk(dt);playerCamera(dt);},site(i){const s=veerSites[i];return v13Test.at(s.x,s.z,0);},render(){review.draw(performance.now()+16);},pose(){avatar.r.updateMatrixWorld(true);return Object.fromEntries(['Hips','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightHand','LeftFoot','RightFoot'].map(n=>[n,bone(n).getWorldPosition(new T.Vector3()).toArray()]));},
 obstacleJump(){
  const hit=blocks.find(b=>Math.hypot(b[0]+31,b[1]+50)<15&&b[2]>.2&&b[3]>.2&&clearAt(b[0]+b[2]+.31,b[1],.235,null)&&!clearAt(b[0]+b[2]-.1,b[1],.235,null));
  if(!hit)return {error:'No clear obstacle approach'};
  review.pose(hit[0]+hit[2]+.31,hit[1],Math.PI/2,0);veerState='Idle';veerCooldown=0;veerImpactCooldown=0;veerBegin('Jump');keys.KeyW=true;
  for(let i=0;i<16&&veerState!=='Fall Flat';i++)this.tick(.12);
  keys.KeyW=false;return {state:veerState,animation:avatar.current,x,z};
 }
};
