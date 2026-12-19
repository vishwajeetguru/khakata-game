const v9Assets64={"hen":window.KHAssets["animals/hen"],"labrador":window.KHAssets["animals/labrador"],"rooster":window.KHAssets["animals/rooster"],"basenji":window.KHAssets["animals/basenji"],"woman":window.KHAssets["animals/woman"],"cat":window.KHAssets["animals/cat"]}, v9Assets={};
const v9Loader=new V9GLTFLoader();
if(typeof MeshoptDecoder!=='undefined'&&v9Loader.setMeshoptDecoder)v9Loader.setMeshoptDecoder(MeshoptDecoder);
async function kh23ParseAnimal(key){
 const data=v9Assets64[key];delete v9Assets64[key];
 if(kh23Safe)delete window.KHAssets['animals/'+key];
 const bytes=v14Decode(data,Uint8Array);
 v9Assets[key]=await v9Loader.parseAsync(bytes.buffer,'');
}
if(kh47Mobile){/* wait until the player reaches the relevant area */}
else if(kh23Safe){for(const key of Object.keys(v9Assets64))await kh23ParseAnimal(key);}
else await Promise.all(Object.keys(v9Assets64).map(kh23ParseAnimal));
function v9Clone(source){const lookup=new Map(),original=new Map(),copy=source.clone(true);function walk(a,b){lookup.set(a,b);original.set(b,a);for(let i=0;i<a.children.length;i++)walk(a.children[i],b.children[i]);}walk(source,copy);copy.traverse(o=>{if(!o.isSkinnedMesh)return;const a=original.get(o);o.skeleton=a.skeleton.clone();o.skeleton.bones=a.skeleton.bones.map(b=>lookup.get(b));o.bind(o.skeleton,a.bindMatrix);});return copy;}
const v9ColorCache=new Map();
function v9ColorGeometry(geo,key,style,name=''){
 const cacheKey=geo.uuid+'-'+key+'-'+style+'-'+name;if(v9ColorCache.has(cacheKey))return v9ColorCache.get(cacheKey);
 const g=geo.clone(),p=g.attributes.position,box=new T.Box3().setFromBufferAttribute(p),sz=box.getSize(new T.Vector3()),c=new Float32Array(p.count*3);
 const main=new T.Color(style),cream=new T.Color(0xf4e4c9),dark=new T.Color(0x492b22),red=new T.Color(0xc62824),orange=new T.Color(0xf5a13a),black=new T.Color(0x24252c);
 for(let i=0;i<p.count;i++){let x=(p.getX(i)-box.min.x)/(sz.x||1),y=(p.getY(i)-box.min.y)/(sz.y||1),z=(p.getZ(i)-box.min.z)/(sz.z||1),col=main.clone();
 if(key==='basenji'||key==='labrador'){if(y<.16||y<.51&&z>.63||y>.48&&z>.68&&Math.abs(x-.5)<.11)col.copy(cream);if(z>.92&&y>.6&&y<.83)col.copy(dark);}
 if(key==='cat'){if(name==='eyes')col.setHex(0xadbe70);else if(y<.17||z>.75&&y<.49)col.copy(cream);else if(Math.sin(z*44+x*2.5)>.80)col.multiplyScalar(.65);}
 if(key==='hen'||key==='rooster'){// raw bird models have the feet at y≈0, head at negative y.
 const height=1-y;if(height<.17)col.copy(orange);else if(height>.65&&z>.56)col.lerp(red,.82);else if(key==='rooster'&&z<.36)col.lerp(new T.Color(0x193f38),.88);else if(key==='hen')col.lerp(cream,.30+.22*Math.sin(z*18+x*12));}
 col.toArray(c,i*3);}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingSphere();v9ColorCache.set(cacheKey,g);return g;
}
function v9MeshMat(color=0xffffff){return new T.MeshStandardMaterial({color,vertexColors:true,roughness:.84,metalness:0,side:T.DoubleSide});}
function v9Bounds(obj){obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();}});return new T.Box3().setFromObject(obj,true);}
function v9FindClip(key,state){
 let clips=v9Assets[key].animations,match=pattern=>clips.find(c=>pattern.test(c.name));
 if(key==='cat')return clips[0];
 if(state==='walk')return match(/(^| )walk$/i)||match(/walk/i);
 if(state==='run')return match(/^run$/i)||match(/walk/i);
 if(state==='eat')return match(/(^| )eat$/i)||match(/idle/i);
 if(state==='rest')return match(/^idle c$/i)||match(/idle/i);
 return match(/(^| )idle$/i)||match(/idle/i)||clips[0];
}
function v9Rigged(key,height,style,parent=street){
 const root=group(parent),fit=group(root),model=v9Clone(v9Assets[key].scene);fit.add(model);
 model.traverse(o=>{if(!o.isMesh)return;let name=o.material?.name?.includes('eye')?'eyes':'';o.geometry=v9ColorGeometry(o.geometry,key,style,name);if(key==='basenji'){const g=o.geometry;if(!g.morphAttributes.position){let rest=g.clone(),p=rest.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1-T.MathUtils.smoothstep(z,-.44,.27),t=T.MathUtils.clamp(y/.82,0,1);p.setXYZ(i,x*(1+.07*r),y*(1-.53*r),z+.18*r*(1-t));}rest.computeVertexNormals();g.morphAttributes.position=[p.clone()];g.morphAttributes.normal=[rest.attributes.normal.clone()];g.morphTargetsRelative=false;}o.updateMorphTargets();}o.material=v9MeshMat();o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;});
 const mixer=new T.AnimationMixer(model),clip=v9FindClip(key,'idle');if(clip){mixer.clipAction(clip).play();mixer.update(.06);}
 const b=v9Bounds(model),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
 // Normalization uses the posed geometry, preserving uploaded bones, bind matrices and clips.
 const k=height/Math.max(.001,size.y);fit.scale.setScalar(k);fit.position.set(-center.x*k,-b.min.y*k,-center.z*k);
 const actor={root,fit,model,mixer,key,clip,state:'idle',height,phase:0,rawBounds:[size.x,size.y,size.z],lastFitY:fit.position.y};
 return actor;
}
function v9Animate(a,state,dt){
 if(a.key==='labrador'){v9LabPose(a,state,dt);return;}
 let clip=v9FindClip(a.key,state);
 if(clip&&clip!==a.clip){let from=a.clip&&a.mixer.existingAction(a.clip),to=a.mixer.clipAction(clip);to.reset().setEffectiveWeight(1).play();if(from)from.crossFadeTo(to,.19,false);a.clip=clip;}
 if(a.clip){let act=a.mixer.clipAction(a.clip);if(a.key==='cat'){act.paused=state!=='walk'&&state!=='run';if(act.paused&&a.state!==state){act.time=0;a.mixer.update(0);}}else act.setEffectiveTimeScale(state==='run'?1.2:1);a.mixer.update(dt);}
 if(a.key==='basenji'){let target=state==='rest'?1:0;a.model.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences?.length)o.morphTargetInfluences[0]+=(target-o.morphTargetInfluences[0])*Math.min(1,dt*3.8);});}
 a.state=state;
 // Idle cats still breathe. The second Basenji idle clip adds varied resting poses.
 a.phase+=dt;a.fit.rotation.x=0;
}
const v9WomenPalette=[0xa52f50,0x126e67,0xbd842d,0x5a397e,0x9b4530,0x295b89,0x782d61];
const v9WomanBones=[[0,0,0],[0,1.0,0],[0,1.52,0],[-.105,.91,0],[.105,.91,0],[-.105,.49,0],[.105,.49,0],[-.205,1.445,0],[.205,1.445,0],[-.49,1.445,0],[.49,1.445,0]];
const v9WomanParents=[-1,0,1,0,0,3,4,1,1,7,8];
const v9WomanGeo=[];
function kh47PrepareWomen(){v9Assets.woman.scene.traverse(o=>{if(!o.isMesh||o.name.includes('TONGUE'))return;let g=o.geometry.clone(),p=g.attributes.position,idx=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4),saree=/SAREE/.test(o.name),name=o.name;
 for(let i=0;i<p.count;i++){let xx=p.getX(i),yy=p.getY(i),ax=Math.abs(xx),side=xx>0?1:0;
 let arm=T.MathUtils.smoothstep(ax,.14,.34)*T.MathUtils.smoothstep(yy,1.16,1.35),elbow=T.MathUtils.smoothstep(ax,.41,.57),head=T.MathUtils.smoothstep(yy,1.49,1.58),leg=1-T.MathUtils.smoothstep(yy,.83,1.02),right=T.MathUtils.smoothstep(xx,-.06,.06),knee=1-T.MathUtils.smoothstep(yy,.42,.59);
 let influences=[[7+side,arm*(1-elbow)],[9+side,arm*elbow],[2,head*(1-arm)],[1,(1-head)*(1-leg)*(1-arm)],[3,leg*(1-right)*(1-knee)*(1-arm)],[4,leg*right*(1-knee)*(1-arm)],[5,leg*(1-right)*knee*(1-arm)],[6,leg*right*knee*(1-arm)]].sort((a,b)=>b[1]-a[1]).slice(0,4);
 let sum=influences.reduce((s,a)=>s+a[1],0)||1;for(let j=0;j<4;j++){idx[i*4+j]=influences[j][0];weights[i*4+j]=influences[j][1]/sum;}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 if(saree){let colors=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let y=p.getY(i),xx=p.getX(i),border=(name.startsWith('SAREE')&&(y<.16||Math.abs(Math.sin(xx*83+y*2))>.99));let c=new T.Color(border?0xffd089:0xffffff);if(!border)c.multiplyScalar(.85+.15*Math.sin(y*14+xx*39)**2);c.toArray(colors,3*i);}g.setAttribute('color',new T.BufferAttribute(colors,3));}
 v9WomanGeo.push({g,name,saree});
});}
function v9Woman(i){
 let root=group(street),model=group(root),bones=v9WomanBones.map((p,i)=>{let b=new T.Bone();b.name='WomanJoint'+i;return b;});for(let i=0;i<bones.length;i++){const parent=v9WomanParents[i],p=v9WomanBones[i],q=parent<0?[0,0,0]:v9WomanBones[parent];bones[i].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);(parent<0?model:bones[parent]).add(bones[i]);}
 model.updateMatrixWorld(true);const sk=new T.Skeleton(bones),skin=[0xc98b64,0xb97753,0x9e6040,0xd49b73][i%4],sari=v9WomenPalette[i%7];
 for(const {g,name,saree} of v9WomanGeo){let color=saree?sari:name.includes('JEWEL')?0xd7aa49:name.includes('HAIR')?0x231b1a:name.includes('EYES')?0xeee9dd:skin;
 let mat=new T.MeshStandardMaterial({color,vertexColors:saree,metalness:name.includes('JEWEL')?.58:0,roughness:name.includes('JEWEL')?.4:.85,side:T.DoubleSide});
 let m=new T.SkinnedMesh(g,mat);model.add(m);m.updateMatrixWorld(true);m.bind(sk);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
 }
 for(let side of [-1,1]){const iris=new T.Mesh(new T.SphereGeometry(.009,10,7),new T.MeshStandardMaterial({color:0x3a2521,roughness:.42}));iris.scale.set(1,.83,.35);iris.position.set(side*.0305,.134,.091);bones[2].add(iris);}
 model.scale.setScalar(.91+(i%4)*.025);let a={root,model,bones,v9Woman:true,phase:0};v9WomanPose(a,0,false,false,false);return a;
}
function v9WomanPose(a,dt,moving,fallen,talking){
 a.phase+=dt*(moving?6.8:2.1);let f=moving?Math.sin(a.phase):0,b=a.bones;
 b[3].rotation.x=f*.26;b[4].rotation.x=-f*.26;b[5].rotation.x=Math.max(0,-f)*.23;b[6].rotation.x=Math.max(0,f)*.23;
 b[7].rotation.z=1.40;b[8].rotation.z=-1.40;b[7].rotation.x=-f*.19;b[8].rotation.x=f*.19;b[9].rotation.z=.13;b[10].rotation.z=-.13;
 b[1].rotation.y=f*.045;b[1].rotation.z=Math.sin(a.phase)*.012;b[2].rotation.y=talking?Math.sin(a.phase*1.3)*.13:Math.sin(a.phase*.45)*.043;
 a.model.position.y=moving?Math.abs(f)*.026:Math.sin(a.phase)*.003;
}
// Labrador archive contains three distinct static poses. Use its sitting and standing meshes,
// reconstruct material colours, and rig the standing mesh for a small gait/head motion.
const v9LabMeshes={};let v9LabSit,v9LabWalk;
function kh47PrepareLabrador(){v9Assets.labrador.scene.traverse(o=>{if(o.isMesh){let k=o.name.includes('_E_')?'sit':o.name.includes('_C_')?'walk':'lie';v9LabMeshes[k]=o.geometry;}});
function v9LabGeometry(state){const g=v9LabMeshes[state].clone();g.computeBoundingBox();const b=g.boundingBox,center=b.getCenter(new T.Vector3());g.translate(-center.x,-b.min.y,-center.z);g.rotateY(state==='walk'?-2.43:state==='sit'?-1.78:-.87);g.computeBoundingBox();let b2=g.boundingBox,cc=b2.getCenter(new T.Vector3());g.translate(-cc.x,-b2.min.y,-cc.z);g.scale(.78/(b2.max.y-b2.min.y),.78/(b2.max.y-b2.min.y),.78/(b2.max.y-b2.min.y));let p=g.attributes.position,c=new Float32Array(p.count*3),gold=new T.Color(0xd9a34d);for(let i=0;i<p.count;i++)gold.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere();return g;}
v9LabSit=v9LabGeometry('sit');v9LabWalk=v9LabGeometry('walk');}
function v9Labrador(parent=street){
 const root=group(parent),sit=new T.Mesh(v9LabSit,v9MeshMat()),g=v9LabWalk.clone();g.computeBoundingBox();let box=g.boundingBox,size=box.getSize(new T.Vector3()),p=g.attributes.position,idx=new Uint16Array(p.count*4),w=new Float32Array(p.count*4);
 const joints=[[0,0,0],[0,.53,.32],[-.14,.37,.30],[.14,.37,.30],[-.15,.38,-.32],[.15,.38,-.32]],bones=joints.map((q,i)=>{let b=new T.Bone();b.position.set(...q);if(i)b.name='LabJoint'+i;return b;});
 for(let i=1;i<bones.length;i++)bones[0].add(bones[i]);
 for(let i=0;i<p.count;i++){let xx=p.getX(i),y=p.getY(i),z=p.getZ(i),leg=(1-T.MathUtils.smoothstep(y,.25,.43)),head=T.MathUtils.smoothstep(z,.23,.39)*T.MathUtils.smoothstep(y,.42,.59),n=(z>0?2:4)+(xx>0?1:0);idx[i*4]=0;idx[i*4+1]=1;idx[i*4+2]=n;w[i*4]=Math.max(0,1-head-leg);w[i*4+1]=head;w[i*4+2]=leg;let sum=w[i*4]+w[i*4+1]+w[i*4+2]||1;for(let j=0;j<4;j++)w[i*4+j]/=sum;}
 g.setAttribute('skinIndex',new T.BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));let walk=new T.SkinnedMesh(g,v9MeshMat());walk.add(bones[0]);root.add(sit,walk);walk.updateMatrixWorld(true);walk.bind(new T.Skeleton(bones));walk.visible=false;walk.frustumCulled=false;for(let m of [sit,walk]){m.castShadow=true;m.receiveShadow=true;}return {root,sit,walk,bones,key:'labrador',phase:0,state:'rest'};
}
function v9LabPose(a,state,dt){a.phase+=dt*(state==='walk'?9:4);a.sit.visible=state==='rest'||state==='idle';a.walk.visible=!a.sit.visible;let f=state==='walk'?Math.sin(a.phase)*.36:0;a.bones[2].rotation.x=f;a.bones[3].rotation.x=-f;a.bones[4].rotation.x=-f;a.bones[5].rotation.x=f;a.bones[1].rotation.x=state==='bark'?Math.sin(a.phase*3)*.15:Math.sin(a.phase)*.025;a.walk.position.y=state==='walk'?Math.abs(f)*.025:0;a.state=state;}
// Reuse original sandbox animals for interaction locations, no playable mode.
const v9Animals=[],v9DogColors=[0xb37340,0x80502f,0xd6ac72,0x744a38,0xc79450,0xb6a392,0x7f6352];
const v9RestRegions=[];
function v9Safe(u,v,r=.2){if(clearAt(u,v,r,null))return [u,v];for(let radius of [1,2,3,5,7,10])for(let i=0;i<16;i++){let a=i*PI/8,x=u+Math.sin(a)*radius,z=v+Math.cos(a)*radius;if(clearAt(x,z,r,null))return [x,z];}return [u,v];}
function v9AddAnimal(key,u,v,index,range,region,old=null){let [a,b]=v9Safe(u,v),height=key==='basenji'?.70+index%3*.035:key==='cat'?.39:key==='hen'?.37:key==='rooster'?.49:.17;
 const color=key==='basenji'?v9DogColors[index%7]:key==='cat'?[0x9f6e3c,0x6a6a6c,0xd3aa7a][index%3]:key==='hen'?[0xa97746,0xd4b98f][index%2]:key==='rooster'?0xbb6c35:0xe5bb63;
 const rig=v9Rigged(key==='chick'?'hen':key,height,color);let source=old||{name:key==='basenji'?'Dog':key==='cat'?'Cat':key==='hen'?'Hen':key==='rooster'?'Rooster':'Chick',alarm:-100,feather:key==='hen'||key==='rooster'||key==='chick',root:rig.root};
 if(old){old.v9Managed=true;old.parts.length=0;old.root.position.set(a,.01,b);}
 const p=rig.root.position;p.set(a,ridgeHeight(a,b)+.014,b);rig.root.rotation.y=index*1.47;
 const n={key,actor:rig,source,old,u:a,v:b,home:[a,b],goal:[a,b],range,region,index,wait:1.7+index%5*1.35,rest:index%3===0,move:false,cycles:0};v9Animals.push(n);
 if(!old)action(()=>p.x,()=>p.z,1.5,key==='basenji'?'Pet • Dog':key==='cat'?'Pet • Cat':'Observe animal',()=>{v9Call(source,.55);n.wait=2;message(source.name+' • Village NPC');});
 return n;
}
const kh47AnimalJobs=new Map(),kh47AnimalReady=new Set(),kh47AnimalRetry=new Map();
function kh47AddPets(key){
 let i=v9Animals.length;
 for(const a of v9Pack){
  if(a.kh28Defeated||a.v9Managed)continue;
  if(key==='basenji'&&a.name==='Dog'&&Math.abs(a.h-HX)>=10)v9AddAnimal('basenji',a.h,a.k,i++,7,'Village',a);
  else if(a.name.toLowerCase()===key||(key==='hen'&&a.name==='Chick'))v9AddAnimal(a.name.toLowerCase(),a.h,a.k,i++,a.name==='Cat'?7:a.name==='Chick'?1.4:2.3,'Village',a);
 }
}
function kh47Enhance(key){
 if(kh47AnimalReady.has(key)||kh47AnimalJobs.has(key)||performance.now()<(kh47AnimalRetry.get(key)||0))return;
 const job=window.kh47Stream.load('animals/'+key).then(data=>{
  v9Assets64[key]=data;return kh23ParseAnimal(key);
 }).then(()=>{
  if(key==='woman'){kh47PrepareWomen();kh47ExtraWomen();}
  else if(key==='labrador'){kh47PrepareLabrador();kh47StartGuard();}
  else kh47AddPets(key);
  kh47AnimalReady.add(key);
 }).catch(error=>{kh47AnimalRetry.set(key,performance.now()+60000);console.warn('Keeping lightweight animal/NPC',key,error);})
 .finally(()=>kh47AnimalJobs.delete(key));
 kh47AnimalJobs.set(key,job);
}
let kh47AnimalCheckAt=0;
function kh47StreamAnimals(){
 if(!kh47Mobile||kh47Recovery||!window.ready||document.hidden||flight||kh47AnimalJobs.size||performance.now()<kh47AnimalCheckAt)return;
 kh47AnimalCheckAt=performance.now()+2400;
 if(inside||Math.hypot(x-HX,z-HZ)<20){kh47Enhance('labrador');return;}
 if(Math.hypot(x-14.4,z+15.93)<22){
  for(const key of ['hen','rooster','cat'])if(!kh47AnimalReady.has(key)&&performance.now()>=(kh47AnimalRetry.get(key)||0)){kh47Enhance(key);return;}
 }
 if(z>90||z< -85||Math.abs(x)>230)return;
 if(!kh47AnimalReady.has('woman')&&performance.now()>=(kh47AnimalRetry.get('woman')||0)){kh47Enhance('woman');return;}
 if(v9Pack.some(a=>a.name==='Dog'&&!a.v9Managed&&Math.hypot(x-a.h,z-a.k)<25))kh47Enhance('basenji');
}
if(!kh47Mobile){
let petIdx=0,dogs=0;
for(const a of v9Pack){if(a.name==='Dog'){if(Math.abs(a.h-HX)<10){a.v9Managed=true;a.parts.length=0;continue;}v9AddAnimal('basenji',a.h,a.k,dogs++,7,'Village',a);}
 else if(['Cat','Hen','Rooster','Chick'].includes(a.name)){v9AddAnimal(a.name.toLowerCase(),a.h,a.k,petIdx++,a.name==='Cat'?7:a.name==='Chick'?1.4:2.3,a.h>60?'Home lane':'Animal yard',a);}}
for(const [u,v,range,region] of [[-31,-47,9,'Lanes'],[45,13,8,'School / chowk'],[-44,-58,8,'Temple'],[135,-25,15,'Farm'],[158,-36,13,'Orchard'],[hillRoad[Math.floor(hillRoad.length*.35)][0],hillRoad[Math.floor(hillRoad.length*.35)][1],10,'Mountain road'],[hillRoad[Math.floor(hillRoad.length*.77)][0],hillRoad[Math.floor(hillRoad.length*.77)][1],8,'Mountain summit'],[0,112,9,'Village gate'],[78,-14,6,'Home lane']])v9AddAnimal('basenji',u,v,dogs++,range,region);
v9AddAnimal('cat',-6,-7,petIdx++,7,'Market');v9AddAnimal('cat',139,-24,petIdx++,8,'Farm');
}
function kh47ExtraWomen(){
// Woman NPCs occupy pedestrian routes already used by the original crowd, plus three new routes.
for(const p of folk.filter(p=>p.female&&p!==anjali&&!p.mintReplacement&&!p.cartVendor).filter((p,i)=>i%3===0).slice(0,6))p.v9Woman=true;
for(const [u,v,gu,gv,name] of [[9.4,-14.7,20,-14.7,'Savita'],[-27,-50,-15,-50,'Sunita'],[57,-13,46,-13,'Lata']]){
 let a=v9Safe(u,v,.27),b=v9Safe(gu,gv,.27);for(let radius of [0,1.1,2.2,3.3,4.4]){let best=null;for(let j=0;j<12;j++){let q=[u+radius*Math.cos(j*PI/6),v+radius*Math.sin(j*PI/6)],r=[gu+q[0]-u,gv+q[1]-v];if(clearAt(...q,.28,null)&&clearAt(...r,.28,null)&&!folk.some(p=>Math.hypot(p.root.position.x-q[0],p.root.position.z-q[1])<1.35)){best=[q,r];break;}}if(best){[a,b]=best;break;}}person(a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1]),b[0],b[1],'नमस्ते! आज गाँव में फिर से रौनक है।');const p=folk.at(-1);p.female=true;p.sari=true;p.v9Woman=true;p.name=name;
}
}
if(!kh47Mobile){kh47PrepareWomen();kh47ExtraWomen();}
// Guard dog uses the same supplied Labrador in world and house interior (one behaviour state).
let v9Guard=null,oldHomeDog=null;const v9GuardHome=[HX+1.30,HZ-.82],v9GuardGate=[HX+1.30,HZ+1.8],v9GateTrigger=[HX+1.25,HZ+1.2];
const v9GuardSource={name:'Dog',alarm:-100,root:null},v9GuardSM={state:'rest',time:0,visits:0,cooldown:0,inside:null,trigger:false};
function kh47StartGuard(){
v9Guard=v9Labrador();v9GuardSource.root=v9Guard.root;
v9Guard.root.position.set(v9GuardHome[0],ridgeHeight(...v9GuardHome)+.69,v9GuardHome[1]);v9Guard.root.rotation.y=0;
oldHomeDog=v9Pack.find(a=>a.name==='Dog'&&Math.abs(a.h-HX)<10);if(oldHomeDog){oldHomeDog.v9Managed=true;oldHomeDog.parts.length=0;oldHomeDog.root.position.copy(v9Guard.root.position);oldHomeDog.targetAction.label=()=> 'Pet • Home dog';}
}
if(!kh47Mobile){kh47PrepareLabrador();kh47StartGuard();}
function v9GuardBark(){v9GuardSource.alarm=life-2;if(window.kh59EnvironmentCue)window.kh59EnvironmentCue(15,v9Guard.root.position);else v9Call(v9GuardSource,.8).catch(()=>{});v11DogReaction(v9Guard.root.position.x,v9Guard.root.position.z);}
function v9GuardMove(goal,dt,speed){let p=v9Guard.root.position,dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz);if(d<.065){p.x=goal[0];p.z=goal[1];p.y=ridgeHeight(p.x,p.z)+.025+.68*(1-T.MathUtils.clamp((p.z-HZ)/1.29,0,1));return true;}let step=Math.min(d,dt*speed);p.x+=dx/d*step;p.z+=dz/d*step;p.y=ridgeHeight(p.x,p.z)+.025+.68*(1-T.MathUtils.clamp((p.z-HZ)/1.29,0,1));let a=Math.atan2(dx,dz);v9Guard.root.rotation.y+=Math.atan2(Math.sin(a-v9Guard.root.rotation.y),Math.cos(a-v9Guard.root.rotation.y))*Math.min(1,dt*7);return d<.075;}
function v9GuardTick(dt,force=false){
 if(!v9Guard)return;
 let s=v9GuardSM,p=v9Guard.root.position;s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);
 let [u,v]=v9GateTrigger,player=!flight&&!inside&&Math.hypot(x-u,z-v)<3.1,npc=[...folk,...mintPeople].some(n=>n!==anjali&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(n.root.position.x-u,n.root.position.z-v)<2.6),near=force||player||npc;
 if(s.state==='rest'&&near&&!s.cooldown&&(!s.trigger||force)){s.state='bark';s.time=0;s.visits++;v9GuardBark();}
 else if(s.state==='bark'&&s.time>1.3){s.state='out';s.time=0;}
 else if(s.state==='out'&&v9GuardMove(v9GuardGate,dt,1.25)){s.state='watch';s.time=0;}
 else if(s.state==='watch'&&s.time>3.4){s.state='return';s.time=0;}
 else if(s.state==='return'&&v9GuardMove(v9GuardHome,dt,1.08)){s.state='rest';s.time=0;s.cooldown=8;v9Guard.root.rotation.y=0;}
 s.trigger=near;
 // Use the real gate and steps. Keep the house visit animation authoritative when active.
 if(visit<0){let target=['out','watch','return'].includes(s.state)?1.57:0;gate.rotation.y+=(target-gate.rotation.y)*Math.min(1,dt*5);}
 v9Animate(v9Guard,s.state==='rest'?'rest':s.state==='bark'||s.state==='watch'?'bark':'walk',dt);
 if(oldHomeDog)oldHomeDog.root.position.copy(p);v9Guard.root.visible=!inside;
}
function v9IndoorTick(dt){if(!v9Guard)return;if(!v9GuardSM.inside){v9GuardSM.inside=v9Labrador(hall);v9GuardSM.inside.root.position.set(.90,.015,4.62);v9GuardSM.inside.root.rotation.y=.20;}v9GuardTick(dt);let a=v9GuardSM.inside;a.root.visible=true;v9Animate(a,'rest',dt);}
let v9CrowStart=-100;
function v9AnimalTick(dt){
 for(const n of v9Animals){if(n.kh28Defeated)continue;const a=n.actor,p=a.root.position,dist=Math.hypot(p.x-(flight?camera.position.x:x),p.z-(flight?camera.position.z:z));a.root.visible=flight?kh21NearAerial(p.x,p.y,p.z,63):dist<73;
 n.wait-=dt;let dx=n.goal[0]-p.x,dz=n.goal[1]-p.z,d=Math.hypot(dx,dz);
 if(n.wait<=0){n.cycles++;n.rest=!n.rest;if(!n.rest){let valid=null;for(let k=0;k<24;k++){let ang=(n.cycles*2.369+n.index*1.31+k*2.399),r=n.range*(.32+.57*((k*7+n.index*3)%13)/13),u=n.home[0]+Math.sin(ang)*r,v=n.home[1]+Math.cos(ang)*r;if(clearAt(u,v,.17,null)&&[.25,.5,.75].every(t=>clearAt(p.x+(u-p.x)*t,p.z+(v-p.z)*t,.16,null))){valid=[u,v];break;}}n.goal=valid||n.home;n.wait=5+n.range*.6;}
 else n.wait=3.5+n.index%5*1.4;}
 let state=n.rest?(n.key==='basenji'?'rest':n.key==='hen'||n.key==='rooster'||n.key==='chick'?'eat':'idle'):'walk';
 dx=n.goal[0]-p.x;dz=n.goal[1]-p.z;d=Math.hypot(dx,dz);if(!n.rest&&d>.12){let speed=n.key==='basenji'?.95:n.key==='cat'?.60:.29,step=Math.min(d,dt*speed),u=p.x+dx/d*step,v=p.z+dz/d*step;let angle=Math.atan2(dx,dz);a.root.rotation.y+=Math.atan2(Math.sin(angle-a.root.rotation.y),Math.cos(angle-a.root.rotation.y))*Math.min(1,dt*6);
 if(clearAt(u,v,.15,null)){p.x=u;p.z=v;p.y=ridgeHeight(u,v)+.014;n.move=true;}else {n.wait=0;state='idle';n.move=false;}}
 else{if(!n.rest){n.wait=0;state='idle';}n.move=false;}
 if(n.old){n.old.root.position.copy(p);n.old.root.rotation.y=a.root.rotation.y;}
 if(a.root.visible)v9Animate(a,state,dt);else a.state=state;
 if(n.key==='basenji'&&dist<4&&life-n.source.alarm>38&&villageSounds.bus){v9Call(n.source,.32).catch(()=>{});v11DogReaction(p.x,p.z);}
 if(n.key==='rooster'&&n.region==='Animal yard'&&hour===0&&dist<18&&life-v9CrowStart>55&&villageSounds.bus){if(window.kh59EnvironmentCue){if(window.kh59EnvironmentCue(16,p))v9CrowStart=life;}else{v9Call(n.source,.55).catch(()=>{});v9CrowStart=life;}}
 }
 v9GuardTick(dt);
}
// Every existing power pole has a physical street lamp. All poles are instanced to keep draw calls low.
const v9Lamps=[],v9LampBulbs=new T.InstancedMesh(new T.BoxGeometry(.32,.085,.24),new T.MeshBasicMaterial({color:0xfff1bb}),villagePower.lamps.length);
const v9LampArms=new T.InstancedMesh(new T.BoxGeometry(.075,.075,1.16),new T.MeshStandardMaterial({color:0x4b5152,roughness:.76}),villagePower.lamps.length),v9LampCases=new T.InstancedMesh(new T.BoxGeometry(.35,.11,.26),new T.MeshStandardMaterial({color:0x515758,roughness:.69}),villagePower.lamps.length);
const v9Matrix=new T.Matrix4(),v9Rot=new T.Quaternion(),v9Scale=new T.Vector3(1,1,1),v9Axis=new T.Vector3(0,1,0);
for(const q of villagePower.lamps){let sin=Math.sin(q.a),cos=Math.cos(q.a),y=q.y+q.h-1.72,arm=new T.Vector3(q.x+sin*.58,y,q.z+cos*.58),lamp=new T.Vector3(q.x+sin*1.16,y-.12,q.z+cos*1.16);v9Rot.setFromAxisAngle(v9Axis,q.a);v9LampArms.setMatrixAt(q.id,v9Matrix.compose(arm,v9Rot,v9Scale));v9LampCases.setMatrixAt(q.id,v9Matrix.compose(lamp.clone().add(new T.Vector3(0,.07,0)),v9Rot,v9Scale));v9LampBulbs.setMatrixAt(q.id,v9Matrix.compose(lamp,v9Rot,v9Scale));v9Lamps.push({p:lamp,mountain:q.y>3});}
street.add(v9LampArms,v9LampCases,v9LampBulbs);v9LampBulbs.frustumCulled=false;v9LampArms.frustumCulled=false;v9LampCases.frustumCulled=false;
// Actual pooled illumination for dynamic objects, separate from the full-map road illumination.
const v9PointPool=Array.from({length:6},()=>{const l=new T.PointLight(0xffdb9a,0,12,1.65);street.add(l);return l;});
const v9BoatLamp=new T.Mesh(new T.SphereGeometry(.105,12,8),new T.MeshBasicMaterial({color:0x8a8170}));if(v9Boat){v9BoatLamp.position.set(0,.87,1.78);v9Boat.add(v9BoatLamp);rod3(v9Boat,0x544a36,0,.52,1.78,0,.78,1.78,.024);}
const v9HeadMat=new T.MeshBasicMaterial({color:0xfff5dd}),v9TailMat=new T.MeshBasicMaterial({color:0xff3830}),v9LightOff=new T.MeshStandardMaterial({color:0x747f85,roughness:.4}),v9RedOff=new T.MeshStandardMaterial({color:0x6c2020,roughness:.6});
const v9Vehicles=[];
function v9VehicleLights(model,spec,active=()=>true){let o={model,spec,active,head:[],tail:[],root:group(model)};
 const [w,y,f,ry,r,sz,range]=spec;
 for(let side of (w?[1,-1]:[0])){let h=mesh(o.root,new T.SphereGeometry(1,12,8),v9LightOff,side*w,y,f);h.scale.set(sz,sz*.65,sz*.37);let b=mesh(o.root,new T.SphereGeometry(1,10,7),v9RedOff,side*w,ry,r);b.scale.set(sz*.8,sz*.61,sz*.35);o.head.push(h);o.tail.push(b);}
 v9Vehicles.push(o);return o;
}
for(const b of rides){let s=b.cycle?[0,1.01,.435,.74,-.80,.053,10]:b.scoot?[0,1.12,.548,.66,-1.027,.12,15]:[0,1.11,.86,.68,-.92,.115,18];v9VehicleLights(b.model,s,()=>b===mounted);}
for(const p of parkedAutoFleet)v9VehicleLights(p.model,[.36,.75,1.33,.60,-1.42,.10,18],()=>p.f.active||p.f.manual||controlled?.vehicle?.f===p.f);
v9VehicleLights(autoLifeModel,[.36,.74,1.34,.67,-1.43,.10,18]);v9VehicleLights(busLife.model,[.83,.85,4.005,.85,-4.005,.16,28]);v9VehicleLights(cargoModel,[.70,.99,2.37,.75,-2.55,.15,26]);v9VehicleLights(gar,[.78,.88,2.95,.71,-2.95,.13,23]);
v9VehicleLights(transportModel.root,[.47,1.0,1.75,.7,-1.46,.12,21]);v9VehicleLights(fieldModel.root,[.47,1.0,1.75,.7,-1.46,.12,21]);
if(transportModel.trailer)v9VehicleLights(transportModel.trailer,[.75,.65,0,.54,-3.95,.085,0],()=>true);
const v9TmpPos=new T.Vector3(),v9TmpDir=new T.Vector3(),v9Quat=new T.Quaternion();let v9Night=0,v9LitVehicles=0;
function v9LightingTick(){
 v9Night=hour===3?1:hour===2?.65:0;atmosphere.v9Lighting.value=v9Night;v9LampBulbs.material.color.setHex(v9Night?0xfff2c2:0xa0a7a4);v9BoatLamp.material.color.setHex(v9Night?0xffedb7:0x8a8170);
 let pos=flight?camera.position:new T.Vector3(x,ridgeHeight(x,z)+1,z),nearest=v9Lamps.map(q=>({q,d:q.p.distanceToSquared(pos)})).sort((a,b)=>a.d-b.d);
 for(let i=0;i<v9PointPool.length;i++){let light=v9PointPool[i],q=nearest[i];light.position.copy(q.q.p);light.intensity=v9Night&&q.d<600?36*v9Night:0;}
 const beams=[];v9LitVehicles=0;
 for(let o of v9Vehicles){let active=!!v9Night&&o.active();for(let m of o.head)m.material=active&&o.spec[6]?v9HeadMat:v9LightOff;for(let m of o.tail)m.material=active?v9TailMat:v9RedOff;if(!active)continue;v9LitVehicles++;
 let model=o.model;model.updateMatrixWorld(true);v9TmpPos.set(0,o.spec[1],o.spec[2]);model.localToWorld(v9TmpPos);model.getWorldQuaternion(v9Quat);v9TmpDir.set(0,-.13,1).applyQuaternion(v9Quat).normalize();if(o.spec[6])beams.push({p:v9TmpPos.clone(),dir:v9TmpDir.clone(),r:o.spec[6],d:v9TmpPos.distanceToSquared(pos)});}
 beams.sort((a,b)=>a.d-b.d);if(v9Night&&beams[0]&&beams[0].d<210){const b=beams[0],l=v9PointPool.at(-1);l.position.copy(b.p).addScaledVector(b.dir,2.8);l.color.setHex(0xfff3d7);l.intensity=18*v9Night;}else v9PointPool.at(-1).color.setHex(0xffdb9a);
 for(let i=0;i<8;i++){let p=atmosphere.v9BeamPos.value[i],d=atmosphere.v9BeamDir.value[i],b=beams[i];if(b){p.set(b.p.x,b.p.y,b.p.z,b.r);d.set(b.dir.x,b.dir.y,b.dir.z,1.0);}else{p.set(0,0,0,0);d.set(0,0,1,0);}}
}
function v9Tick(dt){kh47StreamAnimals();v9AnimalTick(dt);v9LightingTick();}
v9LightingTick();
window.v9Test={state(){return {assets:Object.entries(v9Assets).map(([id,a])=>({id,clips:a.animations.map(c=>c.name)})),women:folk.filter(p=>p.v9Woman).length,womenVisible:[...khNPCs.values()].filter(a=>a.v9Woman&&a.root.visible).length,poles:v9Lamps.length,mountainLamps:v9Lamps.filter(q=>q.mountain).length,night:v9Night,vehicles:v9Vehicles.length,litVehicles:v9LitVehicles,beamCount:atmosphere.v9BeamPos.value.filter(q=>q.w>0).length,guard:{state:v9GuardSM.state,visits:v9GuardSM.visits,position:v9Guard?.root.position.toArray()??null,inside:!!v9GuardSM.inside},animals:v9Animals.map(n=>({key:n.key,region:n.region,pos:n.actor.root.position.toArray(),state:n.actor.state,clip:n.actor.clip?.name,bounds:n.actor.rawBounds,visible:n.actor.root.visible,sit:n.key==='basenji'?n.actor.model.children.length&&(()=>{let v=0;n.actor.model.traverse(o=>{if(o.morphTargetInfluences?.length)v=o.morphTargetInfluences[0]});return v})():0})),animalControlActions:actions.filter(a=>typeof a.label==='function'&&String(a.label()).startsWith('Play •')).length};},time(h){autoClock=false;gameMinutes=[420,780,1080,1320][h];setClock(h);v9LightingTick();return this.state();},step(secs){for(let i=0;i<secs*10;i++){life+=.1;v9AnimalTick(.1);}return this.state();},guard(secs){for(let i=0;i<secs*10;i++){life+=.1;v9GuardTick(.1,true);}return this.state().guard;},pet(){let a=v9Pack.find(a=>a.name==='Dog');a.targetAction.fn();return {controlled:controlled?.name||null,label:a.targetAction.label()};},go(key,region){let n=v9Animals.find(n=>n.key===key&&(!region||n.region===region));if(!n)return null;let p=n.actor.root.position;let [u,v]=v9Safe(p.x+2.1,p.z+2.1,.3);x=u;z=v;yaw=Math.atan2(u-p.x,v-p.z);pitch=-.4;thirdPerson=false;v9Tick(.05);return p.toArray();},inside(){indoors(true);v9IndoorTick(.1);return this.state().guard;}};

// V10: localized user-supplied audio, guard visibility correction, and lightweight windblown litter.
// Audio files are embedded in this standalone HTML; no downloads or internet are required in play.
