function makeAvatar(parent,npc=false){
 const root=group(parent),model=group(root),nodes=[],mixer=new T.AnimationMixer(model);
 const {box,ball,cyl,attach}=window.khPublicGeometry;
 function joint(name,p,x,y,z){const b=new T.Bone();b.name=name;b.position.set(x,y,z);p.add(b);nodes.push(b);return b;}
 const skin=0xbc845b,top=npc?[0x938449,0x8c6058,0x50736d,0x647d9c,0xa79170][Math.floor(hashPose(root.id)*5)]:0x7e3431,bottom=0x36465a,shoe=0x282a2c;
 function hashPose(i){return ((Math.imul(i,1664525)+1013904223)>>>0)%1021/1021;}
 const H=joint('Hips',model,0,.932,0),S=joint('Spine',H,0,.16,0),C=joint('Chest',S,0,.23,0),N=joint('Neck',C,0,.13,0),head=joint('Head',N,0,.105,0);
 attach(H,box(.30,.19,.214,0,.012,0),bottom,'bottom');
 attach(S,ball(.18,.245,.109,0,.104,0),top,'top');
 attach(N,cyl(.053,.057,.13),skin,'body');
 attach(head,ball(.121,.154,.11,0,.029,.01),skin,'body-face');
 attach(head,ball(.126,.086,.111,0,.112,-.012),0x2c231d,'hair');
 attach(head,ball(.031,.036,.04,0,.013,.106),skin,'body-nose');
 for(const [s,side] of [[-1,'Left'],[1,'Right']]){
  attach(head,ball(.023,.039,.021,s*.115,.013,-.006),skin,'body-ear');
  attach(head,ball(.014,.010,.008,s*.043,.042,.108),0x3a3029,'eye');
  const a=joint(side+'Shoulder',C,s*.164,.035,0),u=joint(side+'Arm',a,s*.053,0,0),l=joint(side+'ForeArm',u,s*.052,-.24,0),hand=joint(side+'Hand',l,s*.018,-.24,0);
  attach(u,ball(.067,.146,.065,s*.025,-.118,0),top,'top-sleeve');attach(l,cyl(.047,.037,.229,s*.007,-.116,0),skin,'body-forearm');attach(hand,ball(.040,.064,.032,0,-.025,0),skin,'body-hand');
  const thigh=joint(side+'UpLeg',H,s*.093,-.035,0),shin=joint(side+'Leg',thigh,0,-.42,0),foot=joint(side+'Foot',shin,0,-.38,0);
  attach(thigh,cyl(.087,.067,.42,0,-.209,0),bottom,'bottom-thigh');attach(shin,cyl(.065,.048,.374,0,-.19,0),bottom,'bottom-shin');attach(foot,box(.136,.088,.24,0,-.05,.059),shoe,'shoe');
 }
 const clips={},actions={};
 function clip(name,d,fn){const ts=Array.from({length:13},(_,i)=>i*d/12),dict=new Map();
  for(const t of ts){const data=fn(t/d);for(const key of Object.keys(data)){const a=dict.get(key)||[];a.push(data[key]);dict.set(key,a);}}
  const tracks=[...dict].map(([k,vals])=>new T.NumberKeyframeTrack(k,ts,vals));
  clips[name]=new T.AnimationClip(name,d,tracks);actions[name]=mixer.clipAction(clips[name]);
 }
 const key=(bone,axis='x')=>bone+'.rotation['+axis+']', y='Hips.position[y]';
 clip('Idle',2,u=>({[y]:.932+.009*Math.sin(u*Math.PI*2),[key('Chest','z')]:.023*Math.sin(u*Math.PI*2)}));
 for(const [name,d,a] of [['Walk',.84,.50],['Run',.60,.83]]){
  clip(name,d,u=>{const v=Math.sin(u*Math.PI*2),h=Math.cos(u*Math.PI*2);return {[y]:.929+.033*Math.abs(h),[key('LeftUpLeg')]:a*v,[key('RightUpLeg')]:-a*v,[key('LeftLeg')]:-Math.max(0,-v)*a*.81,[key('RightLeg')]:-Math.max(0,v)*a*.81,[key('LeftArm')]:-a*.65*v,[key('RightArm')]:a*.65*v,[key('Chest','y')]:v*.10};});
 }
 clip('Sit idle (chair)',1,()=>({[y]:.932,[key('LeftUpLeg')]:-1.32,[key('RightUpLeg')]:-1.32,[key('LeftLeg')]:1.32,[key('RightLeg')]:1.32,[key('LeftArm')]:-.45,[key('RightArm')]:-.45,[key('LeftForeArm')]:-.58,[key('RightForeArm')]:-.58}));
 clip('Jump',.78,u=>({[y]:.932+Math.sin(u*Math.PI)*.43,[key('LeftUpLeg')]:-.42*Math.sin(u*Math.PI),[key('RightUpLeg')]:-.53*Math.sin(u*Math.PI),[key('RightArm')]:-.72*Math.sin(u*Math.PI),[key('LeftArm')]:-.72*Math.sin(u*Math.PI)}));
 clip('Ducking',.8,u=>({[y]:.932-Math.sin(u*Math.PI)*.26,[key('LeftLeg')]:.67*Math.sin(u*Math.PI),[key('RightLeg')]:.67*Math.sin(u*Math.PI),[key('Chest')]:.32*Math.sin(u*Math.PI)}));
 for(const name of ['Fall','Fall Flat'])clip(name,.85,u=>({[y]:.932-.81*Math.sin(u*Math.PI/2),[key('Hips')]:-1.52*Math.sin(u*Math.PI/2)}));
 for(const [name,d,a] of [['Talk',1,.6],['Wave',1.3,1.40],['Use / press',.9,.84],['Praying',2,.58]])clip(name,d,u=>({[y]:.932,[key('RightArm')]:-a*Math.sin(Math.PI*u),[key('LeftArm')]:name==='Praying'?-.58:0,[key('RightForeArm')]:-.63*Math.sin(Math.PI*u),[key('Head')]:name==='Praying'?.19:.07*Math.sin(6.28*u)}));
 actions.Idle.play();root.visible=false;return {r:root,model,nodes,mixer,actions,current:'Idle',heading:0,veerNew:!npc,veerBoneScale:1};
}
function setAvatarAction(a,name,dt,rate=1){if(!a.actions[name])name='Idle';if(name!==a.current){a.mixer.stopAllAction();a.actions[name].reset().setEffectiveWeight(1).setEffectiveTimeScale(rate).play();a.current=name;}a.actions[name].setEffectiveTimeScale(rate);a.mixer.update(dt);}
function avatarPose(a,u,v,h,dt,moving){let dx=u-a.r.position.x,dz=v-a.r.position.z;a.r.position.set(u,h,v);if(moving&&Math.hypot(dx,dz)<1.1){let target=Math.atan2(dx,dz);a.heading+=Math.atan2(Math.sin(target-a.heading),Math.cos(target-a.heading))*(1-Math.exp(-dt*16));}else if(!moving&&(!thirdPerson||veerState==="Praying"||!Number.isFinite(a.heading)))a.heading=yaw+Math.PI;a.r.rotation.y=a.heading;setAvatarAction(a,moving?(keys.ShiftLeft||keys.ShiftRight?'Run':'Walk'):'Idle',dt);}

const avatar=makeAvatar(street);let indoorAvatar=null;
const parkedAutoFleet=autoModels.map((model,i)=>{let f={u:model.position.x,v:model.position.z,heading:model.rotation.y,speed:0};let solids=blocks.filter(b=>Math.hypot(b[0]-f.u,b[1]-f.v)<.08&&b[2]>.5&&b[3]>.5);if(!solids.length){solids=[[f.u,f.v,.85,1.3]];blocks.push(...solids);}f.solids=solids;action(()=>f.u,()=>f.v,4,'Drive parked auto · I',()=>driveLife(f,'Auto Driver',model,solids,1.65,6),'KeyI');action(()=>f.u,()=>f.v,4,'Auto passenger · U',()=>driveLife(f,'Auto Passenger',model,solids,1.65,5,true),'KeyU');return {f,model};});
const trafficDrivers=[{f:autoLife,model:autoLifeModel,bus:false},{f:busLife,model:busLife.model,bus:true}].map((o,i)=>{let rig=makeAvatar(street,true);return {...o,rig};});
function updateTrafficDrivers(dt){for(let {f,model,bus,rig} of trafficDrivers){let r=rig.r;r.visible=!(controlled?.vehicle?.f===f&&!controlled.vehicle.passenger);if(!r.visible)continue;r.position.copy(model.position);r.rotation.y=f.heading;setAvatarAction(rig,'Sit idle (chair)',dt);r.updateMatrixWorld(true);let hip=rig.nodes.find(n=>n.name==='Hips').getWorldPosition(new T.Vector3());let seat=model.localToWorld(new T.Vector3(bus?.62:0,bus?1.24:.88,bus?3.34:.22));r.position.add(seat.sub(hip));}}

const khNPCs=new Map();
const npcPalette=[0xf0e4cd,0x79a8d0,0x456c43,0xd4a54c,0x6f537c,0xc3c7c9,0x8c583d,0x31465b];
function styleVillager(rig,i){let j=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let k=j++;if(k>=8&&k<=13){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(k>=12?npcPalette[i%8]:[0x354354,0x78674e,0x343332,0x687b8a][i%4]);}});rig.r.scale.set(.94+(i%4)*.035,.91+(i%5)*.035,.94+(i%4)*.035);}
function fullTemplate(id,height){let t=mintTemplates.get(id),root=group(street),model=new T.Mesh(t.g,t.material);root.add(model);let a={id,root,model,height};rigWalker(a);return a;}

function updateFullNPCs(dt){
 for(const [p,a] of khNPCs){if(!folk.includes(p)||p.mintReplacement)a.root.visible=false;}
 for(const p of folk){if(p.mintReplacement||p.khRainHidden){let a=khNPCs.get(p);if(a)a.root.visible=false;continue}let v=p.root.position,near=Math.hypot(v.x-(flight?camera.position.x:x),v.z-(flight?camera.position.z:z))<(flight?85:42);let a=khNPCs.get(p);
 if(!a&&near){try{if(p.v22Pupil){let rig=makeAvatar(street,true);rig.r.scale.setScalar(.74);let j=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let k=j++;if(k>=8&&k<=13){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(k>=12?0x8eb9da:0x263f63);}});a={root:rig.r,rig};}else if(p.v14Npc!==undefined){a=v14NPC(p.v14Npc);}else if(p.v11Shop){let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}else if(p.v9Woman){a=v9Woman(p.i); }else if(p.female){a=fullTemplate(p!==anjali&&p.i%2===0?'indian-village-woman':'realistic-young-indian-woman',1.55+(p.i%5)*.025);}else if(p.i%5===0){a=fullTemplate('indian-old-man-in-dhoti',1.65);}else if(p.i%5===1){a=fullTemplate('realistic-young-indian-man',1.72);}else{let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}khNPCs.set(p,a);p.khFull=true;}catch(e){console.warn('NPC model fallback',p.name,e);continue;}}
 if(!a)continue;a.root.visible=near;if(!near)continue;let moving=a.prev&&Math.hypot(v.x-a.prev[0],v.z-a.prev[1])>.001;a.prev=[v.x,v.z];a.root.position.set(v.x,p===anjali?v.y:ridgeHeight(v.x,v.z)+v.y,v.z);a.root.rotation.y=p.root.rotation.y;
 if(a.v14NPC){v14NPCPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd||p.cartVendor&&Math.sin(life+p.i)>.5,!!p.khShelter||p.v8DodgeUntil>life);}else if(a.v9Woman){v9WomanPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd);}else if(a.rig){setAvatarAction(a.rig,p.v8Fallen?'Fall':(p===talkTarget&&life<chatEnd||p.v11Shop&&!p.v11Customer&&Math.sin(life*.9+p.i)>.76)?'Talk':moving?(p.khShelter||p.v8DodgeUntil>life?'Run':'Walk'):'Idle',dt);}else{a.gait+=dt*(moving?5:0);let step=moving?Math.sin(a.gait)*.23:0;a.bones[3].rotation.x=step;a.bones[4].rotation.x=-step;a.bones[5].rotation.x=Math.max(0,-step);a.bones[6].rotation.x=Math.max(0,step);}
 p.head.userData.mask.visible=false;
 }
}
window.criticalNPCDebug=()=>({legacy:folk.filter(p=>!p.mintReplacement&&!p.khFull).length,converted:khNPCs.size,fullMale:[...khNPCs.values()].filter(a=>a.rig).length,approxFemale:[...khNPCs.values()].filter(a=>!a.rig).length});let lastPX=x,lastPZ=z;
function chase(cam,u,v,h,indoor=false){let bx=Math.sin(yaw),bz=Math.cos(yaw),d=indoor?2.1:4.2;let valid=(a,b)=>indoor?!limits.some(([X,Z,w,l])=>Math.abs(a-X)<w+.08&&Math.abs(b-Z)<l+.08):!blocks.some(([X,Z,w,l])=>Math.abs(a-X)<w+.12&&Math.abs(b-Z)<l+.12);let safe=0;for(let t=.15;t<=d;t+=.15){if(!valid(u+bx*t,v+bz*t))break;safe=t}let lift=indoor?1.95:2.35;if(safe<1.1){lift=indoor?2.55:3.3;safe=Math.max(.05,safe)}cam.position.set(u+bx*safe,h+lift,v+bz*safe);cam.lookAt(u,h+.95,v);cam.rotateX(pitch);cam.updateMatrixWorld();}
function walkingCamera(dt){let active=!flight&&!controlled&&!mounted&&!inside;avatar.r.visible=active;if(active){const h=ridgeHeight(x,z)+v12SalonFloor(x,z)+(x>HX-1.88&&x<HX+1.85&&z>=HZ?.68*Math.max(0,1-(z-HZ)/(x>HX+.74?1.3:2.7)):0);avatarPose(avatar,x,z,h,dt,Math.hypot(x-lastPX,z-lastPZ)>.002);if(thirdPerson){avatar.r.updateMatrixWorld(true);chase(camera,x,z,h)}else{avatar.r.rotation.y=yaw+PI;avatar.r.updateMatrixWorld(true);let eye=headBone.getWorldPosition(new T.Vector3());headBone.scale.setScalar(.001);camera.position.copy(eye).add(new T.Vector3(-Math.sin(yaw)*.24,.09,-Math.cos(yaw)*.24));camera.rotation.set(pitch,yaw,0,"YXZ");camera.updateMatrixWorld(true);}}lastPX=x;lastPZ=z;}

// Unified vehicle view: world vehicle and rig share the same camera mode.
let lastRide=null,footDown=0;
const bone=(name)=>avatar.nodes.find(n=>n.name===name);
let headBone=bone('Head'),headScale=headBone.scale.clone();
function rideAction(name,dt,rate=1){setAvatarAction(avatar,name,dt,rate);}
function reach(chain,target){if(chain.some(b=>!b)||!target.toArray().every(Number.isFinite))return;for(let k=0;k<7;k++)for(let i=chain.length-2;i>=0;i--){let b=chain[i],end=chain[chain.length-1];avatar.r.updateMatrixWorld(true);let o=b.getWorldPosition(new T.Vector3()),a=end.getWorldPosition(new T.Vector3()).sub(o),d=target.clone().sub(o);if(a.lengthSq()<1e-8||d.lengthSq()<1e-8)continue;let q=new T.Quaternion().setFromUnitVectors(a.normalize(),d.normalize()),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));}}
function vehicleCamera(h,d,lift){let bx=Math.sin(yaw),bz=Math.cos(yaw),safe=d;for(let t=.3;t<d;t+=.2){if(blocks.some(b=>!controlled?.vehicle?.f?.solids?.includes(b)&&Math.abs(x+bx*t-b[0])<b[2]+.12&&Math.abs(z+bz*t-b[1])<b[3]+.12)){safe=Math.max(.25,t-.25);break;}}camera.position.set(x+bx*safe,h+lift+(safe<1?1:0),z+bz*safe);camera.lookAt(x,h+lift*.42,z);camera.rotateX(pitch);camera.updateMatrixWorld(true);}
function playerCamera(dt){
 headBone.scale.copy(headScale);
 if(lastRide&&lastRide!==mounted){lastRide.model.visible=true;lastRide=null;footDown=0;}
 if(mounted&&!flight){lastRide=mounted;let b=mounted,h=ridgeHeight(x,z),speed=Math.abs(velocity),cycle=!!b.cycle,sc=!!b.scoot;
 b.model.visible=true;b.model.position.set(x,h+.012,z);b.model.rotation.set(0,yaw+PI,-lean,'YXZ');
 avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,yaw+PI,0);rideAction(cycle?'Ride bicycle':'Ride motorcycle',dt,cycle?Math.min(2,speed*.35):0);
 // Align the pelvis to the saddle, then solve hands and feet against vehicle contact points.
 avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3());let seat=b.model.localToWorld(new T.Vector3(0,cycle?.95:sc?.80:.88,cycle?-.28:sc?-.42:-.22));avatar.r.position.add(seat.sub(hip));avatar.r.updateMatrixWorld(true);
 footDown+=(Number(speed<.18)-footDown)*Math.min(1,dt*8);
 for(let side of ['Left','Right']){let q=side==='Left'?1:-1;let grip=b.model.localToWorld(new T.Vector3(q*(cycle?.30:sc?.35:.36),cycle?1.06:sc?1.13:1.12,cycle?.35:sc?.31:.46));reach([bone(side+'Arm'),bone(side+'ForeArm'),bone(side+'Hand')],grip);let phase=life*speed*2+(q<0?PI:0),peg=new T.Vector3(q*(sc?.15:.17),cycle?.35+Math.sin(phase)*.12:sc?.34:.32,cycle?-.04+Math.cos(phase)*.12:sc?.06:-.08);if(side==='Left')peg.lerp(new T.Vector3(.36,.045,-.16),footDown);let target=b.model.localToWorld(peg);reach([bone(side+'UpLeg'),bone(side+'Leg'),bone(side+'Foot')],target);}
 avatar.r.updateMatrixWorld(true);if(thirdPerson)vehicleCamera(h,4.8,2.65);else{let eye=headBone.getWorldPosition(new T.Vector3());headBone.scale.setScalar(.001);camera.position.copy(eye).add(new T.Vector3(-Math.sin(yaw)*.23,.09,-Math.cos(yaw)*.23));camera.rotation.set(pitch,yaw,lean*.4,'YXZ');camera.updateMatrixWorld(true);}lastPX=x;lastPZ=z;return;
 }
 if(controlled?.vehicle&&!flight){let {f,height,passenger}=controlled.vehicle,h=ridgeHeight(x,z),name=controlled.name,horse=name.includes('Horse'),bus=name.includes('ST')||controlled.vehicle.v13Kind==='bus',tractor=name.includes('Tractor'),cityTaxi=controlled.vehicle.v13Kind==='taxi',cityCar=controlled.vehicle.v13Kind==='car'||cityTaxi;avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,f.heading,0);rideAction(horse?'Ride horse (trot)':'Sit idle (chair)',dt,horse?Math.min(1.5,(f.speed||0)*.3):1);avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3()),seat=new T.Vector3(cityCar?(cityTaxi?(passenger?-.38:.40):(passenger?.38:-.38)):bus?(passenger?-.55:.62):0,cityCar?(cityTaxi?.62:.66):horse?v11HorseSeat[1]+.06:tractor?1.52:bus?1.22:.88,cityCar?(cityTaxi?(passenger?-.73:.37):-.13):bus?(passenger?2.0:3.34):horse?v11HorseSeat[2]:tractor?-.35:passenger?-.62:.22);if(controlled.vehicle.v15Seat)seat.set(...controlled.vehicle.v15Seat);seat.applyAxisAngle(new T.Vector3(0,1,0),f.heading).add(new T.Vector3(x,h,z));avatar.r.position.add(seat.sub(hip));if(thirdPerson)vehicleCamera(h,bus?9:tractor?6:5.5,bus?4.8:3.2);else{avatar.r.updateMatrixWorld(true);let eye=headBone.getWorldPosition(new T.Vector3());headBone.scale.setScalar(.001);camera.position.copy(eye).add(new T.Vector3(-Math.sin(yaw)*.24,.09,-Math.cos(yaw)*.24));camera.rotation.set(pitch,yaw,0,"YXZ");camera.updateMatrixWorld(true);}lastPX=x;lastPZ=z;return;}
 walkingCamera(dt);
}
window.criticalTest={camera:chooseCamera,step(dt=1/60){walk(dt);playerCamera(dt);updateFullNPCs(dt);},mount(i){if(mounted)interactBike();if(mounted||controlled)return false;let b=rides[i];x=b.x;z=b.z;interactBike();return !!mounted;},exit(){if(mounted)interactBike();else if(controlled)land();},get rides(){return rides.map(b=>b.name)}};
window.vehicleViewDebug=()=>({mode:thirdPerson?'third':'first',mounted:mounted?.name,controlled:controlled?.name,vehicleVisible:mounted?.model.visible,playerVisible:avatar.r.visible,animation:avatar.current,footDown,camera:camera.position.toArray()});

window.playerDebug=()=>({thirdPerson,visible:avatar.r.visible,animation:avatar.current,position:avatar.r.position.toArray(),camera:camera.position.toArray(),inside,indoorVisible:indoorAvatar?.r.visible,indoorAnimation:indoorAvatar?.current});const radar=$('khRadar'),rk=radar.getContext('2d');function radarDraw(){let k=rk;k.clearRect(0,0,240,240);k.save();k.beginPath();k.arc(120,120,120,0,Math.PI*2);k.clip();k.fillStyle='#77965b';k.fillRect(0,0,240,240);k.translate(120,120);let scale=2.7;k.scale(scale,scale);k.translate(-x,-z);k.lineCap=k.lineJoin='round';for(let [w,arr,d] of trails){k.beginPath();arr.forEach(([u,v],i)=>i?k.lineTo(u,v):k.moveTo(u,v));k.strokeStyle='#25292a';k.lineWidth=w+1.6;k.stroke();k.strokeStyle=d?'#b7a383':'#d6d4c9';k.lineWidth=w;k.stroke()}k.fillStyle='#eee9d9';for(let [u,v] of sites)k.fillRect(u-2,v-2,4,4);for(let o of stops){if(Math.hypot(o.a-x,o.b-z)>48)continue;k.fillStyle='#eab64b';k.strokeStyle='#202323';k.lineWidth=.6;k.beginPath();k.arc(o.a,o.b,1.7,0,7);k.fill();k.stroke()}k.restore();k.save();k.translate(120,120);k.rotate(-yaw);k.fillStyle='white';k.strokeStyle='#171b1b';k.lineWidth=2;k.beginPath();k.moveTo(0,-13);k.lineTo(9,9);k.lineTo(0,5);k.lineTo(-9,9);k.closePath();k.fill();k.stroke();k.restore();k.font='bold 19px sans-serif';k.textAlign='center';k.strokeStyle='#101719';k.lineWidth=5;k.strokeText('N',120,23);k.fillStyle='white';k.fillText('N',120,23)}

// V7 — supplied vehicles, traffic and village atmosphere.
