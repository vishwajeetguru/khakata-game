const khPlayerModelData=window.kh49Player?.model??JSON.parse(atob(window.KHAssets["player/veer-gltf"]));const khPlayerModelBin=window.kh49Player?.buffer??v14Decode(window.KHAssets["player/veer-buffer"],Uint8Array).buffer;
if(kh47Mobile){delete window.kh49Player;delete window.KHAssets["player/veer-gltf"];delete window.KHAssets["player/veer-buffer"];}
function khPlayerAccessor(i){if(khAccessorCache.has(i))return khAccessorCache.get(i);const a=khPlayerModelData.accessors[i],v=khPlayerModelData.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],C={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array,5122:Int16Array,5120:Int8Array}[a.componentType];const offset=(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||size*C.BYTES_PER_ELEMENT;let arr;
 if(stride===size*C.BYTES_PER_ELEMENT&&offset%C.BYTES_PER_ELEMENT===0)arr=new C(khPlayerModelBin,offset,a.count*size);
 else{arr=new C(a.count*size);for(let k=0;k<a.count;k++)arr.set(new C(khPlayerModelBin,offset+k*stride,size),k*size);}const attr=new T.BufferAttribute(arr,size,!!a.normalized);khAccessorCache.set(i,attr);return attr}
const kh56NpcBound=new T.Vector3(0,.88,0);
function makeAvatar(parent,npc=false){const r=group(parent,0,0,0),model=new T.Group();r.add(model);const jointSet=new Set(khPlayerModelData.skins.flatMap(s=>s.joints));const nodes=khPlayerModelData.nodes.map((n,i)=>{let o=jointSet.has(i)?new T.Bone():new T.Group();o.name=n.name||'';if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o});khPlayerModelData.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));khPlayerModelData.scenes[0].nodes.forEach(i=>model.add(nodes[i]));model.updateMatrixWorld(true);const mats=khMaterials||(khMaterials=khPlayerModelData.materials.map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1];let mat=new T.MeshStandardMaterial({color:new T.Color(c[0],c[1],c[2]),roughness:p.roughnessFactor??1,metalness:p.metallicFactor??0,side:T.DoubleSide,transparent:m.alphaMode==='BLEND',alphaTest:m.alphaMode==='MASK'?.5:0,depthWrite:m.alphaMode!=='BLEND'});if(p.baseColorTexture){let im=khPlayerModelData.images[khPlayerModelData.textures[p.baseColorTexture.index].source],v=khPlayerModelData.bufferViews[im.bufferView];let url=URL.createObjectURL(new Blob([new Uint8Array(khPlayerModelBin,v.byteOffset||0,v.byteLength)],{type:im.mimeType}));mat.map=new T.TextureLoader().load(url,t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;URL.revokeObjectURL(url)});mat.map.flipY=false;mat.map.colorSpace=T.SRGBColorSpace;}return mat}));khPlayerModelData.nodes.forEach((n,i)=>{if(n.mesh===undefined)return;const sk=khPlayerModelData.skins[n.skin];for(const p of khPlayerModelData.meshes[n.mesh].primitives){let g=khGeometryCache.get(p);if(!g){g=new T.BufferGeometry();for(const [k,v] of Object.entries(p.attributes)){const name={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}[k];if(name)g.setAttribute(name,khPlayerAccessor(v))}g.setIndex(khPlayerAccessor(p.indices));khGeometryCache.set(p,g);}const mesh=new T.SkinnedMesh(g,mats[p.material]);nodes[i].add(mesh);mesh.updateMatrixWorld(true);const inv=khPlayerAccessor(sk.inverseBindMatrices).array;mesh.bind(new T.Skeleton(sk.joints.map(k=>nodes[k]),sk.joints.map((k,j)=>new T.Matrix4().fromArray(inv,j*16))),mesh.matrixWorld);mesh.normalizeSkinWeights();// NPC rigs use a loose bound that includes limbs, boarding and fall poses.
 // It avoids drawing off-screen rigs without culling the local player.
 if(npc){mesh.boundingSphere=new T.Sphere(kh56NpcBound,2.65);mesh.frustumCulled=true;}else mesh.frustumCulled=false;
 mesh.castShadow=true;mesh.receiveShadow=true;}});const mixer=new T.AnimationMixer(model),actions={};for(const clip of khPlayerModelData.animations){if(npc&&! ["Idle","Walk","Run","Talk","Wave","Sit idle (chair)","Fall"].includes(clip.name))continue;let tracks=[];for(const ch of clip.channels){const sp=clip.samplers[ch.sampler],path=ch.target.path;if(!['rotation','translation','scale'].includes(path))continue;let times=khPlayerAccessor(sp.input).array,values=khPlayerAccessor(sp.output).array.slice();if(path==='translation'&&ch.target.node===2){for(let k=0;k<values.length;k+=3){values[k]=0;values[k+2]=0;}}let C=path==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;tracks.push(new C(nodes[ch.target.node].uuid+'.'+({rotation:'quaternion',translation:'position',scale:'scale'}[path]),times,values));}actions[clip.name]=mixer.clipAction(new T.AnimationClip(clip.name,-1,tracks));}actions.Idle.play();r.visible=false;return {r,model,nodes,mixer,actions,current:'Idle',heading:0};}
function setAvatarAction(a,name,dt,rate=1){if(!a.actions[name])name='Idle';if(name!==a.current){a.mixer.stopAllAction();a.actions[name].reset().setEffectiveWeight(1).setEffectiveTimeScale(rate).play();a.current=name;}a.actions[name].setEffectiveTimeScale(rate);a.mixer.update(dt);}
function avatarPose(a,u,v,h,dt,moving){
 const lp=a===avatar&&!inside?kh26Locomotion:null,dx=u-a.r.position.x,dz=v-a.r.position.z;
 a.r.position.set(u,h+(lp?.height||0),v);
 if(!lp){if(moving&&Math.hypot(dx,dz)<1){let target=Math.atan2(dx,dz);a.heading+=Math.atan2(Math.sin(target-a.heading),Math.cos(target-a.heading))*(1-Math.exp(-dt*16));}else if(!moving)a.heading=yaw+Math.PI;a.r.rotation.y=a.heading;setAvatarAction(a,moving?(keys.ShiftLeft||keys.ShiftRight?'Run':'Walk'):'Idle',dt);return;}
 let clip='Idle',heading=yaw+Math.PI,rate=1;
 const exitClip=typeof kh26RideExitPose==='function'?kh26RideExitPose(lp.moving):null;
 if(lp.air){clip=lp.age<.22?'Jump start':'Jump (in air)';rate=lp.age<.22?1.9:1;}
 else if(lp.landing){clip=lp.landingKind==='run'&&a.actions['Forward roll']?'Forward roll':'Jump land';rate=clip==='Forward roll'?3.15:lp.landingKind==='vault'?2.58:1.95;}
 else if(lp.stopWeight>.05){clip=lp.stopWeight>.22?'Walk':'Idle';rate=.55+lp.stopWeight*.35;}
 else if(!lp.moving&&exitClip)clip=exitClip;
 else if(lp.moving){
  if(lp.gait==='sprint'||lp.gait==='jog'){clip='Run';if(Math.hypot(dx,dz)>.001&&Math.hypot(dx,dz)<1)heading=Math.atan2(dx,dz);rate=Math.max(.66,Math.min(1.25,lp.speed/5.1));}
  else if(lp.front<-.36){clip='Walk backwards';rate=Math.max(.55,Math.min(1.22,lp.speed/1.9));}
  else if(Math.abs(lp.side)>.36&&Math.abs(lp.front)<.56){clip=lp.side<0?'Strafe left':'Strafe right';rate=Math.max(.55,Math.min(1.22,lp.speed/1.9));}
  else{clip='Walk';if(Math.hypot(dx,dz)>.001&&Math.hypot(dx,dz)<1)heading=Math.atan2(dx,dz);rate=Math.max(.42,Math.min(1.28,lp.speed/2.08));}
 }
 if(lp.moving&&lp.front>.22&&!lp.air&&Math.hypot(dx,dz)>.002&&Math.hypot(dx,dz)<1)kh28TravelHeading=Math.atan2(dx,dz);
 if(window.kh26LifePose)({clip,heading}=window.kh26LifePose(clip,heading));
 if(a===avatar&&window.kh31AimWalk?.()){heading=yaw+PI;if(!lp.air&&lp.moving&&(clip==='Run'||clip==='Walk')){clip='Walk';rate=Math.min(rate,.85);}}
 if(a===avatar&&window.kh41BoxLockLook?.())heading=yaw+PI;
 if(clip==='Forward roll'&&Number.isFinite(lp.rollHeading))heading=lp.rollHeading;
 const turn=kh29TurnDelta(heading,a.heading,dt,lp.moving,lp.air);
 const resetTurn=Math.hypot(dx,dz)>1.6;
 a.kh29Pivot=lp.moving||lp.air||resetTurn?0:turn/Math.max(.004,dt);
 a.heading=resetTurn?heading:a.heading+turn;a.r.rotation.y=a.heading;
 if(!a.actions[clip])clip=a.actions.Walk&&lp.moving?'Walk':'Idle';
 const action=a.actions[clip],fades=a.kh26Fades??(a.kh26Fades=new Map());
 for(const [name,left] of fades){if(name===a.current||left<=dt){if(name!==a.current)a.actions[name]?.stop();fades.delete(name);}else fades.set(name,left-dt);}
 if(a.current!==clip){const last=a.actions[a.current];const once=/^(Jump start|Jump land|Forward roll|Alight from)/.test(clip);
  action.reset().setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity).setEffectiveWeight(1).setEffectiveTimeScale(rate);action.clampWhenFinished=once;action.play();
  if(last?.isRunning()){action.crossFadeFrom(last,.15,false);fades.set(a.current,.16);}else last?.stop();fades.delete(clip);a.current=clip;
 }
 action.setEffectiveTimeScale(rate);a.mixer.update(dt);
 if(lp.stopWeight>.05){const spine=a.nodes.find(n=>n.name==='Spine');spine?.rotateX(-.11*Math.sin(Math.PI*lp.stopWeight));}
}

const avatar=makeAvatar(street);let indoorAvatar=null;
const parkedAutoFleet=autoModels.map((model,i)=>{let f={u:model.position.x,v:model.position.z,heading:model.rotation.y,speed:0};let solids=blocks.filter(b=>Math.hypot(b[0]-f.u,b[1]-f.v)<.08&&b[2]>.5&&b[3]>.5);if(!solids.length){solids=[[f.u,f.v,.85,1.3]];blocks.push(...solids);}f.solids=solids;action(()=>f.u,()=>f.v,4,'Drive parked auto · I',()=>driveLife(f,'Auto Driver',model,solids,1.65,6),'KeyI');action(()=>f.u,()=>f.v,4,'Auto passenger · U',()=>driveLife(f,'Auto Passenger',model,solids,1.65,5,true),'KeyU');return {f,model};});
const trafficDrivers=[{f:autoLife,model:autoLifeModel,bus:false},{f:busLife,model:busLife.model,bus:true}].map((o,i)=>{let rig=makeAvatar(street,true);return {...o,rig};});
const kh37DriverDepartures=new Map();
window.kh37DriverGroundNear=(px,pz,r)=>[...kh37DriverDepartures.values()].some(d=>Math.abs(ridgeHeight(px,pz)-ridgeHeight(d.px,d.pz))<.85&&Math.hypot(d.px-px,d.pz-pz)<r);
function kh37Relinquish(f,driver,half){
 if(!driver||f.kh37DriverOut)return true;
 if(Math.abs(f.speed||0)>.25){message('Wait for the vehicle to stop');return false;}
 const spot=kh26SafeVehicleExit(f.u,f.v,f.heading,half,f,(px,pz)=>Math.hypot(px-x,pz-z)<.8);
 if(!spot){message('No clear space for the driver to get out');return false;}
 const [px,pz]=spot,rig=driver(),heading=Math.atan2(px-f.u,pz-f.v);
 if(!rig)return false;
 f.kh37DriverOut=true;f.speed=0;
 kh37DriverDepartures.set(f,{rig,px,pz,heading,at:life});
 rig.r.position.set(px,ridgeHeight(px,pz),pz);rig.r.rotation.y=heading;rig.r.visible=true;
 setAvatarAction(rig,rig.actions['Stand up (chair)']?'Stand up (chair)':'Idle',0);
 return true;
}
function kh37TickDepartures(dt){
 for(const {rig,px,pz,at} of kh37DriverDepartures.values()){
  if(rig.kh38Flee)continue;
  rig.r.visible=Math.hypot(x-px,z-pz)<65;
  if(rig.r.visible)setAvatarAction(rig,life-at<.56&&rig.actions['Stand up (chair)']?'Stand up (chair)':'Idle',dt);
 }
}
window.kh37DriverState=()=>Array.from(kh37DriverDepartures,([f,{px,pz,rig}])=>({vehicle:[f.u,f.v],position:[px,pz],rig:rig.r.uuid,seated:!f.kh37DriverOut}));
function updateTrafficDrivers(dt){kh37TickDepartures(dt);for(let {f,model,bus,rig} of trafficDrivers){if(f.kh37DriverOut)continue;let r=rig.r;r.visible=!(controlled?.vehicle?.f===f&&!controlled.vehicle.passenger);if(!r.visible)continue;r.position.copy(model.position);r.rotation.y=f.heading;setAvatarAction(rig,'Sit idle (chair)',dt);r.updateMatrixWorld(true);let hip=rig.nodes.find(n=>n.name==='Hips').getWorldPosition(new T.Vector3());let seat=model.localToWorld(new T.Vector3(bus?.62:0,bus?1.24:.88,bus?3.34:.22));r.position.add(seat.sub(hip));}}

const khNPCs=new Map();
const npcPalette=[0xf0e4cd,0x79a8d0,0x456c43,0xd4a54c,0x6f537c,0xc3c7c9,0x8c583d,0x31465b];
function styleVillager(rig,i){let j=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let k=j++;if(k>=8&&k<=13){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(k>=12?npcPalette[i%8]:[0x354354,0x78674e,0x343332,0x687b8a][i%4]);}});rig.r.scale.set(.94+(i%4)*.035,.91+(i%5)*.035,.94+(i%4)*.035);}
function fullTemplate(id,height){let t=mintTemplates.get(id),root=group(street),model=new T.Mesh(t.g,t.material);root.add(model);let a={id,root,model,height};rigWalker(a);return a;}

function updateFullNPCs(dt){
 for(const [p,a] of khNPCs){if(!folk.includes(p)||p.mintReplacement)a.root.visible=false;}
 for(const p of folk){if(p.mintReplacement||p.khRainHidden){let a=khNPCs.get(p);if(a)a.root.visible=false;continue}let v=p.root.position,near=flight?kh21NearAerial(v.x,ridgeHeight(v.x,v.z)+1,v.z,45):Math.hypot(v.x-x,v.z-z)<42;let a=khNPCs.get(p);
 // The simplified live actor remains visible/interactable until its detail is available.
 if(p.v14Npc!==undefined&&!a&&!v14Assets?.npcs?.[p.v14Npc]){
  if(!flight&&Math.hypot(v.x-x,v.z-z)<78){
   const index=p.v14Npc;
   window.kh47Stream?.requestCity('city-npcs',index,asset=>{
    if(!Array.isArray(asset)||asset.length<4||!asset.slice(0,4).every(a=>typeof a==='string'&&a.length))throw Error('Invalid Akola NPC pack');
    v14Assets.npcs[index]=asset;
   });
  }
  continue;
 }
 if(!a&&near&&!flight){try{if(p.v14Npc!==undefined){a=v14NPC(p.v14Npc);}else if(p.v11Shop){let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}else if(p.v9Woman){a=v9Woman(p.i); }else if(p.female){a=fullTemplate(p!==anjali&&p.i%2===0?'indian-village-woman':'realistic-young-indian-woman',1.55+(p.i%5)*.025);}else if(p.i%5===0){a=fullTemplate('indian-old-man-in-dhoti',1.65);}else if(p.i%5===1){a=fullTemplate('realistic-young-indian-man',1.72);}else{let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}khNPCs.set(p,a);p.khFull=true;}catch(e){console.warn('NPC model fallback',p.name,e);continue;}}
 if(!a)continue;a.root.visible=near;if(!near)continue;let moving=a.prev&&Math.hypot(v.x-a.prev[0],v.z-a.prev[1])>.001;a.prev=[v.x,v.z];a.root.position.set(v.x,p===anjali?v.y:ridgeHeight(v.x,v.z)+v.y,v.z);a.root.rotation.y=p.root.rotation.y;
 if(a.v14NPC){v14NPCPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd||p.cartVendor&&Math.sin(life+p.i)>.5,!!p.khShelter||p.v8DodgeUntil>life);}else if(a.v9Woman){v9WomanPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd);}else if(a.rig){setAvatarAction(a.rig,p.v8Fallen?'Fall':(p===talkTarget&&life<chatEnd||p.v11Shop&&!p.v11Customer&&Math.sin(life*.9+p.i)>.76)?'Talk':moving?(p.khShelter||p.v8DodgeUntil>life?'Run':'Walk'):'Idle',dt);}else{a.gait+=dt*(moving?5:0);let step=moving?Math.sin(a.gait)*.23:0;a.bones[3].rotation.x=step;a.bones[4].rotation.x=-step;a.bones[5].rotation.x=Math.max(0,-step);a.bones[6].rotation.x=Math.max(0,step);}
 p.head.userData.mask.visible=false;
 }
}
window.criticalNPCDebug=()=>({legacy:folk.filter(p=>!p.mintReplacement&&!p.khFull).length,converted:khNPCs.size,fullMale:[...khNPCs.values()].filter(a=>a.rig).length,approxFemale:[...khNPCs.values()].filter(a=>!a.rig).length});let lastPX=x,lastPZ=z;
const kh26CameraSpring=new WeakMap();
function kh26CamDistance(cam,u,v,h,d,lift,focus,dt,indoor=false,ignore=null,vehicle=false){
 const bx=Math.sin(yaw),bz=Math.cos(yaw),pad=indoor?.15:.23;
 let safe=d;
 for(const box of indoor?limits:blocks){
  if(ignore?.solids?.includes(box)||box.kh23BusProxy||vehicle&&box.kh38VehicleProxy||(!indoor&&window.v13SkipBlock?.(box,u,v)))continue;
  const [X,Z,w,l]=box,minX=X-w-pad,maxX=X+w+pad,minZ=Z-l-pad,maxZ=Z+l+pad;
  let enter=-Infinity,leave=Infinity;
  if(Math.abs(bx)<1e-6){if(u<minX||u>maxX)continue;}else{const a=(minX-u)/bx,b=(maxX-u)/bx;enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));}
  if(Math.abs(bz)<1e-6){if(v<minZ||v>maxZ)continue;}else{const a=(minZ-v)/bz,b=(maxZ-v)/bz;enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));}
  if(leave>=Math.max(.035,enter)&&enter<safe){
   if(enter<0&&leave<pad+.12)continue;
   safe=Math.max(.035,enter-.09);
  }
 }
 if(!indoor){
  const bus=villageTraffic.bus;
  for(let t=.16;t<safe;t+=.16){
   const px=u+bx*t,pz=v+bz*t,py=h+focus+(lift-focus)*t/d;
   if(py<ridgeHeight(px,pz)+.20||(bus&&bus!==ignore&&py<ridgeHeight(bus.u,bus.v)+3.3&&bus.blocksPoint?.(px,pz,.23))){safe=Math.max(.035,t-.16);break;}
  }
 }
 if(vehicle)safe=Math.min(safe,window.kh44ChaseLimit?.(u,v,h,bx,bz,safe,d,focus,lift,ignore)??safe);
 const old=kh26CameraSpring.get(cam);
 if(old&&old.indoor===indoor&&old.d===d&&Math.hypot(old.u-u,old.v-v)<3){safe=Math.min(safe,old.safe+(safe-old.safe)*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*8)));}
 kh26CameraSpring.set(cam,{u,v,safe,d,indoor});
 cam.position.set(u+bx*safe,h+focus+(lift-focus)*Math.min(1,safe/d),v+bz*safe);
 cam.lookAt(u,h+focus,v);cam.rotateX(pitch);cam.updateMatrixWorld(true);
}
function chase(cam,u,v,h,indoor=false,dt=1/60){kh26CamDistance(cam,u,v,h,indoor?2.1:4.2,indoor?1.95:2.35,.95,dt,indoor);}
function kh26FirstPerson(tilt=0,walking=false){
 avatar.r.updateMatrixWorld(true);const eye=headBone.getWorldPosition(new T.Vector3());
 headBone.scale.setScalar(.001);
 camera.position.copy(eye).add(new T.Vector3(-Math.sin(yaw)*.15,.09,-Math.cos(yaw)*.15));
 camera.rotation.set(pitch,yaw,tilt,'YXZ');camera.updateMatrixWorld(true);
 if(walking&&!kh26Locomotion.air&&!kh26Locomotion.landing&&!kh26RideExitPose(false)&&!window.kh26PoseLocked?.()){
  const stride=Math.min(1,Math.hypot(x-lastPX,z-lastPZ)*24);
  for(const [name,side] of [['Left',-1],['Right',1]]){
   const bob=Math.sin(life*13+(side>0?Math.PI:0))*.05*stride;
   const grip=new T.Vector3(side*.23,-.37+bob,-.42+bob).applyMatrix4(camera.matrixWorld);
   reach([bone(name+'Arm'),bone(name+'ForeArm'),bone(name+'Hand')],grip,3);
  }
  avatar.r.updateMatrixWorld(true);
 }
}
const kh27FootCamera=new WeakMap();
let kh28TravelHeading=null,kh28ShoulderPreference='center';
try{const saved=localStorage.getItem('kh28Shoulder');if(['left','right','center'].includes(saved))kh28ShoulderPreference=saved;}catch{}
function kh28CameraGround(){return !flight&&!inside&&!mounted&&!controlled&&!mapOpen&&!settings.open&&!v18PhotoOn&&!window.kh28WheelOpen?.();}
window.kh28Shoulder=side=>{
 if(side===undefined){if(!kh28CameraGround()||!thirdPerson)return false;side=kh28ShoulderPreference==='right'?'left':'right';}
 if(!['left','right','center'].includes(side))return false;
 kh28ShoulderPreference=side;try{localStorage.setItem('kh28Shoulder',side);}catch{}return side;
};
window.kh28CameraRecenter=()=>{
 if(!kh28CameraGround())return false;
 const h=kh28TravelHeading??avatar.heading;yaw=Number.isFinite(h)?h-Math.PI:yaw;pitch=-.065;kh57GroundTilt=0;kh27FootCamera.delete(camera);return true;
};
window.kh28CameraOptions=()=>({shoulder:kh28ShoulderPreference,look:v7Sensitivity});
window.addEventListener('keydown',e=>{
 if(!window.ready||!['Backquote','BracketLeft','BracketRight'].includes(e.code))return;
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]')||!kh28CameraGround())return;
 if(e.code==='Backquote'){e.preventDefault();window.kh28CameraRecenter();}
 if(thirdPerson&&['BracketLeft','BracketRight'].includes(e.code)){e.preventDefault();window.kh28Shoulder(e.code==='BracketLeft'?'left':'right');}
});
const kh27FootOptions=[[0,0],[0,.72],[-.55,0],[.55,0],[-1.02,.20],[1.02,.20],[0,-.75],[-.55,-.68],[.55,-.68],[0,1.48],[-.55,1.14],[.55,1.14],[-1.38,.35],[1.38,.35],[-1.10,-.66],[1.10,-.66]];
const kh27Overhead=[Object.assign([-26,259,5.2,1.375],{kh27CameraBand:[2.75,2.99]}),Object.assign([-25,343,16.5,1.65],{kh27CameraBand:[3.08,3.43]})];
function kh27FootArm(u,y,v,dx,dy,dz,near,bus){
 let safe=1;
 for(const b of near){
  const [X,Z,w,l]=b,pad=.22,band=b.kh27CameraBand;
  let enter=0,leave=1;
  const axes=[[u,dx,X-w-pad,X+w+pad],[v,dz,Z-l-pad,Z+l+pad]];
  if(band)axes.push([y,dy,band[0]-.17,band[1]+.17]);
  for(const [pos,velocity,low,high] of axes){
   if(Math.abs(velocity)<.00001){if(pos<low||pos>high){leave=-1;break;}}
   else{const a=(low-pos)/velocity,c=(high-pos)/velocity;enter=Math.max(enter,Math.min(a,c));leave=Math.min(leave,Math.max(a,c));}
   if(enter>leave)break;
  }
  if(enter<=leave&&enter<safe&&!(enter<.01&&leave<.11))safe=Math.max(.012,enter-.035);
 }
 const n=Math.max(2,Math.ceil(Math.hypot(dx,dz)/.21));
 const inspectBus=bus&&Math.hypot(u-bus.u,v-bus.v)<24,roof=inspectBus?ridgeHeight(bus.u,bus.v)+3.3:0;
 for(let i=1;i<=n&&i/n<=safe;i++){
  const t=i/n,a=u+dx*t,b=v+dz*t,h=y+dy*t;
  if(h<ridgeHeight(a,b)+.21||(inspectBus&&h<roof&&bus.blocksPoint?.(a,b,.23))){safe=Math.max(.012,(i-1)/n-.013);break;}
 }
 return safe;
}
function kh27GroundChase(cam,u,v,h,dt){
 const view=kh44VisualCamera(dt),aYaw=view.yaw,front=view.front;
 const ads=window.kh37ShoulderMix?.()||0;
 // Reference: the original V17 chase uses 4.2 m back, 2.35 m above ground and a .95 m target.
 // Interpolate into the existing close/face views without replacing their camera behavior.
 const classic=(1-ads)*(1-front),pivot=h+1.02-.07*classic+.17*ads+.31*front;
 const d=4.2-2.20*ads-1.50*front,raise=1.33+.07*classic-.96*ads-.91*front-classic*d*Math.tan(kh57GroundTilt),near=[];
 for(const source of [blocks,kh27Overhead])for(const b of source){if(b.kh23BusProxy||window.v13SkipBlock?.(b,u,v)||Math.abs(b[0]-u)>b[2]+d+.4||Math.abs(b[1]-v)>b[3]+d+.4)continue;near.push(b);}
 const bus=villageTraffic.bus,old=kh27FootCamera.get(cam);
 let chosen=null;
 const normalSide=(1-front)*(kh28ShoulderPreference==='left'?-.72:kh28ShoulderPreference==='right'?.72:0);
 const shoulder=normalSide*(1-ads)+(kh28ShoulderPreference==='left'?-1:1)*.82*ads,c=Math.cos(aYaw),s=Math.sin(aYaw);
 for(const offset of shoulder?[shoulder,0]:[0]){
  for(let i=0;i<kh27FootOptions.length;i++){
   const [turn,lift]=kh27FootOptions[i];
   // In Classic, walls shorten the arm rather than steering the view away from the mouse.
   if(classic>.995&&turn!==0)continue;
   const dx=Math.sin(aYaw+turn)*d+c*offset,dz=Math.cos(aYaw+turn)*d-s*offset,dy=raise+lift;
   const clear=kh27FootArm(u,pivot,v,dx,dy,dz,near,bus);
   const score=d*clear-.57*Math.abs(turn)-.36*Math.abs(lift)-(offset===shoulder?0:.24)+(i===old?.option? .09:0);
   if(!chosen||score>chosen.score)chosen={dx:dx*clear,dy:dy*clear,dz:dz*clear,score,option:i,aim:offset*.35*clear};
   if(i===0&&clear>.999)break;
  }
  if(chosen.score>=d-.09)break;
 }
 let {dx,dy,dz}=chosen;
 if(classic>.995&&Math.hypot(dx,dz)<1.1){
  // Match the original tight-space lift when the overhead path is clear.
  const lift=Math.max(raise,3.3-(pivot-h));
  if(kh27FootArm(u,pivot,v,dx,lift,dz,near,bus)>.99)dy=lift;
 }
 if(classic<.995&&!view.orbit&&old&&Math.hypot(old.u-u,old.v-v)<2.4&&Math.abs(old.h-h)<1.12){
  const a=1-Math.exp(-Math.min(.125,Math.max(0,dt))*11),X=old.dx+(dx-old.dx)*a,Y=old.dy+(dy-old.dy)*a,Z=old.dz+(dz-old.dz)*a;
  const clear=kh27FootArm(u,pivot,v,X,Y,Z,near,bus);
  if(Math.hypot(X,Y,Z)*clear>Math.min(1.17,Math.hypot(dx,dy,dz)*.72)){dx=X*clear;dy=Y*clear;dz=Z*clear;}
 }
 const aim=old&&Math.hypot(old.u-u,old.v-v)<2.4?(old.aim||0)+(chosen.aim-(old.aim||0))*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*12)):chosen.aim;
 kh27FootCamera.set(cam,{u,v,h,dx,dy,dz,aim,option:chosen.option});
 cam.position.set(u+dx,pivot+dy,v+dz);cam.lookAt(u+c*aim,pivot,v-s*aim);cam.rotateX(view.pitch*(1-classic));window.kh37AlignShoulder?.(cam,ads);cam.updateMatrixWorld(true);
 return Math.hypot(dx,dy,dz)>1.04;
}
function walkingCamera(dt){let active=!flight&&!controlled&&!mounted&&!inside;avatar.r.visible=active;if(active){const h=kh28WalkGround(x,z);avatarPose(avatar,x,z,h,dt,Math.hypot(x-lastPX,z-lastPZ)>.002);if(!kh26Locomotion.air&&!kh26Locomotion.landing&&!window.kh26PoseLocked?.())kh26SlopeFeet(h,dt);else{kh28FootOffsets.Left=0;kh28FootOffsets.Right=0;}
 if(thirdPerson){avatar.r.updateMatrixWorld(true);avatar.r.visible=kh27GroundChase(camera,x,z,avatar.r.position.y,dt);}
 else{avatar.r.rotation.y=yaw+PI;kh26FirstPerson(0,true);}
 }lastPX=x;lastPZ=z;
}
const kh28FootOffsets={Left:0,Right:0};
function kh28FootTarget(y,surface,standing,previous,dt){
 const lift=y-standing,planted=1-clamp((lift-.05)/.18,0,1);
 const correction=clamp((surface-standing)*planted,-.21,.25);
 const smoothed=previous+(correction-previous)*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*24));
 return surface+.011>y?Math.max(smoothed,clamp(surface+.011-y,0,.25)*planted):smoothed;
}
function kh29TurnDelta(target,at,dt,moving,air){
 const error=Math.atan2(Math.sin(target-at),Math.cos(target-at));
 const seconds=clamp(dt,0,.125),limit=(air?8.4:moving?7.5:5.3)*seconds;
 return clamp(error*(1-Math.exp(-seconds*(moving?15:11))),-limit,limit);
}
const kh29Feet={Left:{},Right:{}};
function kh29FootPoint(raw,toe,surface,body,prior,delta,pivot,side){
 const floor=surface(raw.x,raw.z),toeFloor=toe?surface(toe.x,toe.z):floor;
 if(!Number.isFinite(floor+toeFloor+raw.y))return null;
 const ankle=toe?clamp(raw.y-toe.y,.043,.102):.063;
 const support=Math.max(floor,toeFloor-.055)+ankle;
 const movingUp=prior.y===undefined?0:(raw.y-body-prior.y)/Math.max(.008,delta);
 const lift=raw.y-body,isPivotFoot=pivot*side>.80;
 const swing=lift>.22||(movingUp>.44&&raw.y>support+.05)||isPivotFoot;
 const active=!swing&&raw.y-support<.12;
 prior.y=raw.y-body;
 const ease=1-Math.exp(-delta*(active?19:27));
 if(active&&!prior.anchor)prior.anchor=[raw.x,raw.z];
 if(prior.anchor&&Math.hypot(raw.x-prior.anchor[0],raw.z-prior.anchor[1])>.22)prior.anchor=active?[raw.x,raw.z]:null;
 prior.weight=(prior.weight||0)+((active?1:0)-(prior.weight||0))*ease;
 if(!active&&prior.weight<.05)prior.anchor=null;
 const vertical=swing?Math.max(0,support-raw.y):clamp(support-raw.y,-.19,.25);
 prior.lift=(prior.lift||0)+(vertical-(prior.lift||0))*ease;
 const liftSafe=clamp(Math.max(prior.lift,Math.min(.26,support-raw.y)),-.19,.26);
 return [raw.x+clamp((prior.anchor?.[0]??raw.x)-raw.x,-.15,.15)*prior.weight*.66,
  raw.y+liftSafe+(isPivotFoot?Math.min(.032,Math.abs(pivot)*.006):0),
  raw.z+clamp((prior.anchor?.[1]??raw.z)-raw.z,-.15,.15)*prior.weight*.66];
}
function kh26SlopeFeet(h,dt){
 if(dt<=0)return;
 avatar.r.updateMatrixWorld(true);
 for(const [side,sign] of [['Left',-1],['Right',1]]){
  const foot=bone(side+'Foot'),toe=bone(side+'ToeBase');if(!foot)continue;
  const raw=foot.getWorldPosition(new T.Vector3()),front=toe?.getWorldPosition(new T.Vector3());
  let state=kh29Feet[side];
  if(state.at===undefined||life-state.at>.18||Math.hypot(x-(state.x??x),z-(state.z??z))>.82)state=kh29Feet[side]={};
  state.at=life;state.x=x;state.z=z;
  const point=kh29FootPoint(raw,front,kh28WalkGround,h,state,dt,avatar.kh29Pivot||0,sign);if(!point)continue;
  kh28FootOffsets[side]=point[1]-raw.y;
  if(Math.hypot(point[0]-raw.x,point[1]-raw.y,point[2]-raw.z)<.007)continue;
  reach([bone(side+'UpLeg'),bone(side+'Leg'),foot],new T.Vector3(...point),4);
 }
}
// Unified vehicle view: world vehicle and rig share the same camera mode.
let lastRide=null,footDown=0;
const bone=(name)=>avatar.nodes.find(n=>n.name===name);
const headBone=bone('Head'),headScale=headBone.scale.clone();
function rideAction(name,dt,rate=1){setAvatarAction(avatar,name,dt,rate);}
function reach(chain,target,iterations=7){if(chain.some(b=>!b)||!target.toArray().every(Number.isFinite))return;for(let k=0;k<iterations;k++)for(let i=chain.length-2;i>=0;i--){let b=chain[i],end=chain[chain.length-1];avatar.r.updateMatrixWorld(true);let o=b.getWorldPosition(new T.Vector3()),a=end.getWorldPosition(new T.Vector3()).sub(o),d=target.clone().sub(o);if(a.lengthSq()<1e-8||d.lengthSq()<1e-8)continue;let q=new T.Quaternion().setFromUnitVectors(a.normalize(),d.normalize()),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));}}
function vehicleCamera(h,d,lift,dt=1/60){kh26CamDistance(camera,x,z,h,d,lift,lift*.42,dt,false,controlled?.vehicle?.f,true);}
let kh26Boarding=null,kh26BoardStart=0,kh26ExitAnim=null;
function kh26RideExitPose(moving){
 if(moving||kh26ExitAnim&&life>kh26ExitAnim.until)kh26ExitAnim=null;
 return kh26ExitAnim?.clip||null;
}
function kh26StartAlight(ride,vehicle){
 const name=vehicle?.name||'';
 kh26ExitAnim={clip:ride?(ride.cycle?'Alight from bicycle':'Alight from motorcycle'):/Horse/.test(name)?'Alight from horse':'Stand up (chair)',until:life+.56};
}
function kh26BoardPose(ride,clip,steady){
 if(kh26Boarding!==ride){kh26Boarding=ride;kh26BoardStart=life;kh26ExitAnim=null;}
 return life-kh26BoardStart<.58?clip:steady;
}
function playerCamera(dt){
 headBone.scale.copy(headScale);
 if(lastRide&&lastRide!==mounted){lastRide.model.visible=true;lastRide=null;footDown=0;}
 if(mounted&&!flight){lastRide=mounted;let b=mounted,h=ridgeHeight(x,z),speed=Math.abs(velocity),cycle=!!b.cycle,sc=!!b.scoot;
 b.model.visible=true;b.model.position.set(x,h+.012,z);b.model.rotation.set(0,yaw+PI,-lean,'YXZ');
 avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,yaw+PI,0);const steady=cycle?'Ride bicycle':'Ride motorcycle',action=kh26BoardPose(b,cycle?'Board bicycle':'Board motorcycle',steady);rideAction(action,dt,action!==steady?1:cycle?Math.min(2,speed*.35):0);
 // Align the pelvis to the saddle, then solve hands and feet against vehicle contact points.
 avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3());let seat=b.model.localToWorld(new T.Vector3(0,cycle?.95:sc?.80:.88,cycle?-.28:sc?-.42:-.22));avatar.r.position.add(seat.sub(hip));avatar.r.updateMatrixWorld(true);
 footDown+=(Number(speed<.18)-footDown)*Math.min(1,dt*8);
 for(let side of ['Left','Right']){let q=side==='Left'?1:-1;let grip=b.model.localToWorld(new T.Vector3(q*(cycle?.30:sc?.35:.36),cycle?1.06:sc?1.13:1.12,cycle?.35:sc?.31:.46));reach([bone(side+'Arm'),bone(side+'ForeArm'),bone(side+'Hand')],grip);let phase=life*speed*2+(q<0?PI:0),peg=new T.Vector3(q*(sc?.15:.17),cycle?.35+Math.sin(phase)*.12:sc?.34:.32,cycle?-.04+Math.cos(phase)*.12:sc?.06:-.08);if(side==='Left')peg.lerp(new T.Vector3(.36,.045,-.16),footDown);let target=b.model.localToWorld(peg);reach([bone(side+'UpLeg'),bone(side+'Leg'),bone(side+'Foot')],target);}
 avatar.r.updateMatrixWorld(true);if(thirdPerson)vehicleCamera(h,4.8,2.65,dt);else kh26FirstPerson(lean*.4);lastPX=x;lastPZ=z;return;
 }
 if(controlled?.vehicle&&!flight){let {f,height,passenger}=controlled.vehicle,h=ridgeHeight(x,z),name=controlled.name,horse=name.includes('Horse'),bus=name.includes('ST')||controlled.vehicle.v13Kind==='bus',tractor=name.includes('Tractor'),cityTaxi=controlled.vehicle.v13Kind==='taxi',cityCar=controlled.vehicle.v13Kind==='car'||cityTaxi;avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,f.heading,0);const steady=horse?'Ride horse (trot)':'Sit idle (chair)',action=kh26BoardPose(controlled,horse?'Board horse':'Sit down (chair)',steady);rideAction(action,dt,action!==steady?1:horse?Math.min(1.5,(f.speed||0)*.3):1);avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3()),seat=new T.Vector3(cityCar?(cityTaxi?(passenger?-.38:.40):(passenger?.38:-.38)):bus?(passenger?-.55:.62):0,cityCar?(cityTaxi?.62:.66):horse?v11HorseSeat[1]+.06:tractor?1.52:bus?1.22:.88,cityCar?(cityTaxi?(passenger?-.73:.37):-.13):bus?(passenger?2.0:3.34):horse?v11HorseSeat[2]:tractor?-.35:passenger?-.62:.22);if(controlled.vehicle.v15Seat)seat.set(...controlled.vehicle.v15Seat);const localSeat=seat.clone(),up=new T.Vector3(0,1,0),base=new T.Vector3(x,h,z);seat.applyAxisAngle(up,f.heading).add(base);avatar.r.position.add(seat.sub(hip));
 if(!passenger){
  const steer=Math.max(-1,Math.min(1,(+!!keys.KeyA-+!!keys.KeyD)*.45));
  for(const [side,sign] of [['Left',1],['Right',-1]]){
   const grip=new T.Vector3(localSeat.x+sign*.19,localSeat.y+(bus?.35:.31)+steer*sign*.14,localSeat.z+(horse?.44:.50)).applyAxisAngle(up,f.heading).add(base);
   reach([bone(side+'Arm'),bone(side+'ForeArm'),bone(side+'Hand')],grip,4);
  }
 }
 if(thirdPerson)vehicleCamera(h,bus?9:tractor?6:5.5,bus?4.8:3.2,dt);
 else{kh26FirstPerson();const vm=controlled.vehicle.model;if(passenger&&vm?.userData?.vehicleAsset==='auto-rickshaw'){/* Use game-space cabin measurements, not the imported model’s scaled coordinates. */camera.position.set(-.24,1.49,-.60).applyAxisAngle(up,f.heading).add(base);camera.updateMatrixWorld(true);}}lastPX=x;lastPZ=z;return;}
 kh26Boarding=null;walkingCamera(dt);
}
window.criticalTest={camera:chooseCamera,step(dt=1/60){walk(dt);playerCamera(dt);updateFullNPCs(dt);},mount(i){if(mounted)interactBike();if(mounted||controlled)return false;let b=rides[i];x=b.x;z=b.z;interactBike();return !!mounted;},exit(){if(mounted)interactBike();else if(controlled)land();},get rides(){return rides.map(b=>b.name)}};
window.vehicleViewDebug=()=>({mode:thirdPerson?'third':'first',mounted:mounted?.name,controlled:controlled?.name,vehicleVisible:mounted?.model.visible,playerVisible:avatar.r.visible,animation:avatar.current,footDown,camera:camera.position.toArray()});

window.playerDebug=()=>({thirdPerson,visible:avatar.r.visible,animation:avatar.current,position:avatar.r.position.toArray(),camera:camera.position.toArray(),inside,indoorVisible:indoorAvatar?.r.visible,indoorAnimation:indoorAvatar?.current});const radar=$('khRadar'),rk=radar.getContext('2d');function radarDraw(){let k=rk;k.clearRect(0,0,240,240);k.save();k.beginPath();k.arc(120,120,120,0,Math.PI*2);k.clip();k.fillStyle='#77965b';k.fillRect(0,0,240,240);k.translate(120,120);let scale=2.7;k.scale(scale,scale);k.translate(-x,-z);k.lineCap=k.lineJoin='round';for(let [w,arr,d] of trails){k.beginPath();arr.forEach(([u,v],i)=>i?k.lineTo(u,v):k.moveTo(u,v));k.strokeStyle='#25292a';k.lineWidth=w+1.6;k.stroke();k.strokeStyle=d?'#b7a383':'#d6d4c9';k.lineWidth=w;k.stroke()}k.fillStyle='#eee9d9';for(let [u,v] of sites)k.fillRect(u-2,v-2,4,4);for(let o of stops){if(Math.hypot(o.a-x,o.b-z)>48)continue;k.fillStyle='#eab64b';k.strokeStyle='#202323';k.lineWidth=.6;k.beginPath();k.arc(o.a,o.b,1.7,0,7);k.fill();k.stroke()}k.restore();k.save();k.translate(120,120);k.rotate(-yaw);k.fillStyle='white';k.strokeStyle='#171b1b';k.lineWidth=2;k.beginPath();k.moveTo(0,-13);k.lineTo(9,9);k.lineTo(0,5);k.lineTo(-9,9);k.closePath();k.fill();k.stroke();k.restore();k.font='bold 19px sans-serif';k.textAlign='center';k.strokeStyle='#101719';k.lineWidth=5;k.strokeText('N',120,23);k.fillStyle='white';k.fillText('N',120,23)}

// V7 — supplied vehicles, traffic and village atmosphere.
