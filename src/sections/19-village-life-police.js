// V22 village-life extension. All locations use the existing world coordinate system.
window.kh22Ground=v22Ground;
const v22School=[],v22SchoolUsed=[];
function v22FindSpot(cx,cz,range=4,avoidRoad=true,rad=.34,used=[]){
 for(let i=0;i<180;i++){let r=i===0?0:Math.min(range,.5+Math.sqrt(i)*range/13),a=i*2.399963;let u=cx+Math.cos(a)*r,v=cz+Math.sin(a)*r;
 if(clearAt(u,v,rad,null)&&(!avoidRoad||!roadNear(u,v,.30))&&used.every(q=>Math.hypot(q[0]-u,q[1]-v)>.95))return [u,v];}
 return null;
}
for(let i=0;i<7;i++){
 const court=v22FindSpot(-75+(i%4)*1.6,44.6+Math.floor(i/4)*1.7,5,true,.26,v22SchoolUsed);
 const home=v22FindSpot(-89+(i%3)*2,49+Math.floor(i/3)*3.3,5,true,.26,v22SchoolUsed);
 if(!court||!home)continue;v22SchoolUsed.push(court,home);
 const staff=i===6;person(...(staff?court:home),0,null,null,staff?'विद्यालय शिक्षक':'विद्यालय छात्र',true);const p=folk.at(-1);
 p.name=staff?'School teacher':'Student '+(i+1);p.v8Child=!staff;p.v22Pupil=!staff;p.v8Service=true;p.cartVendor=true;p.v22School=true;
 p.root.scale.multiplyScalar(staff?1:.74);
 v22School.push({p,home,court,staff,goal:null,path:[],phase:'initial',offset:i*11,nextReplan:0});
}
function v22SchoolTick(dt){
 for(const k of v22School){let p=k.p,q=p.root.position;if(p.v8Fallen)continue;
  const time=gameMinutes,phase=k.staff?'staff':time>=390+k.offset&&time<540+k.offset?'arriving':time<390+k.offset||time>=920+k.offset?'home':time<900+k.offset?'class':'leaving';
  const goal=phase==='arriving'||phase==='class'||phase==='staff'?k.court:k.home;
  if(k.phase!==phase){k.phase=phase;k.path=[];k.nextReplan=0;}
  let d=Math.hypot(q.x-goal[0],q.z-goal[1]);if(d<.32){p.root.rotation.y=k.staff?0:Math.atan2(-76-q.x,42-q.z);continue;}
  if(!k.path.length&&life>=k.nextReplan){k.nextReplan=life+4;try{k.path=(rescueFootPath([q.x,q.z],goal)||[]).map(a=>[a[0],a[1]]);}catch(e){k.path=[];}}
  let dest=k.path[0]||goal,dx=dest[0]-q.x,dz=dest[1]-q.z,L=Math.hypot(dx,dz);if(L<.3){k.path.shift();continue;}
  const pp={root:p.root,radius:k.staff?.29:.23,actor:p};
  let heading=Math.atan2(dx,dz),step=Math.min(L,dt*(k.staff?.9:1.28)),moved=false;
  for(const delta of [0,.55,-.55,1.05,-1.05]){let h=heading+delta,u=q.x+Math.sin(h)*step,v=q.z+Math.cos(h)*step;
   if(v22PedClear(pp,u,v)&&!v22PedList.some(o=>o.root!==p.root&&Math.hypot(u-o.root.position.x,v-o.root.position.z)<pp.radius+o.radius*.85)){q.x=u;q.z=v;p.root.rotation.y+=v22Clamp(v22Angle(h,p.root.rotation.y),-dt*4,dt*4);moved=true;break;}}
  if(!moved&&life>=k.nextReplan){k.path=[];k.nextReplan=life+.6;}
 }
}
const v22PoliceMat={plaster:mat(0xe1d2b3,.88),blue:mat(0x3b5057,.8),brick:mat(0x9b5344,.91),roof:mat(0x555c61,.82),steel:mat(0x242d35,.65),wood:mat(0x78513b,.86),glass:mat(0x344854,.38),wheel:mat(0x25272a,.95),rubber:mat(0x17191b,.96),khaki:mat(0xa49c74,.85),white:mat(0xe8e6dd,.62),red:glow(0xf44d32,0),blueLamp:glow(0x3a93ff,0)};
const PM=v22PoliceMat;const v22JeepGlass=new T.MeshStandardMaterial({color:0x78909a,roughness:.22,metalness:.03,transparent:true,opacity:.38,depthWrite:false});
let v22PoliceSite=null;
for(const [u,v] of [[-24,113],[-38,112],[-48,111],[29,109],[37,111],[-36,101],[40,101],[-26,122],[25,122],[-11,111],[42,117]]){
 if([-3.8,0,3.8].every(a=>[-2.7,0,2.7].every(b=>clearAt(u+a,v+b,.42,null)&&!roadNear(u+a,v+b,.25)))){v22PoliceSite=[u,v];break;}
}
if(!v22PoliceSite){for(let i=0;i<600&&!v22PoliceSite;i++){let u=-64+i%30*4,v=83+Math.floor(i/30)*2; if([-4,0,4].every(a=>[-3,0,3].every(b=>clearAt(u+a,v+b,.4,null)&&!roadNear(u+a,v+b,.25))))v22PoliceSite=[u,v];}}
if(!v22PoliceSite)v22PoliceSite=[-24,113];
const [v22PX,v22PZ]=v22PoliceSite,v22Station=group(street,v22PX,ridgeHeight(v22PX,v22PZ),v22PZ);
v22Station.userData.assetName='Khakata Police Chowki';
box(v22Station,PM.blue,0,.12,0,8.2,.24,6.5);
box(v22Station,PM.plaster,0,1.66,-.30,7.8,3.10,5.7);
box(v22Station,PM.blue,0,.49,2.57,7.82,.75,.13);
box(v22Station,PM.roof,0,3.25,-.22,8.25,.25,6.0);
box(v22Station,PM.brick,0,3.49,-.22,8.08,.30,5.86);
box(v22Station,PM.roof,0,2.90,3.12,8.44,.16,1.5);
for(let u of [-3.65,3.65])box(v22Station,PM.blue,u,1.46,3.6,.22,2.92,.22);
box(v22Station,PM.wood,0,1.19,2.60,1.25,2.10,.11);
for(let u of [-2.35,2.35]){box(v22Station,PM.steel,u,1.76,2.62,1.67,1.14,.11);box(v22Station,PM.glass,u,1.76,2.69,1.44,.91,.045);
 for(let j=-2;j<=2;j++)box(v22Station,PM.steel,u+j*.28,1.76,2.75,.035,.92,.043);
 for(let h of [1.48,1.84,2.05])box(v22Station,PM.steel,u,h,2.75,1.45,.04,.04);}
banner(v22Station,'खाकटा पोलीस चौकी',0,3.44,2.80,5.4,.46,'#243f59','#fff6de');
banner(v22Station,'POLICE · 112',0,2.40,2.82,1.55,.28,'#e5dfcd','#243f59');
for(let u of [-2.75,2.75]){box(v22Station,PM.wood,u,.62,3.08,1.43,.12,.42);for(let j of [-.58,.58])box(v22Station,PM.steel,u+j,.33,3.08,.09,.57,.32);}
box(v22Station,PM.plaster,0,.13,3.75,2.25,.24,1.5);
const v22StationLamp=mesh(v22Station,new T.SphereGeometry(.095,10,6),glow(0xffdfad,.0),0,2.79,3.63);
const lamp22=new T.PointLight(0xffd6a4,0,8,2);lamp22.position.set(0,2.75,3.85);v22Station.add(lamp22);
block(v22PX,v22PZ-.3,7.8,5.7);
// A compact station forecourt and approach, matching the village asphalt.
const v22Apron=kh21Road([[v22PX-4.1,v22PZ+4.5],[v22PX+6.0,v22PZ+4.5]],3.2,true);v22RoadIndex(v22Apron,3.2);
lifePlace('पोलीस चौकी · Police Chowki',v22PX,v22PZ+4.3,1);
if(typeof v13VillageFootprints!=='undefined')v13VillageFootprints.push({x:v22PX,z:v22PZ,w:7.8,d:5.7});
function v22Uniform(rig){
 let i=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let k=i++;if(k>=8&&k<=13){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(k>=12?0xb3a07b:0x938364);o.material.roughness=.88;}});
 const cap=v13Accessories(rig).cap;cap.visible=true;cap.traverse(a=>{if(a.isMesh){a.material=a.material.clone();a.material.color.setHex(0x8b7753);}});rig.r.visible=true;return rig;
}
const v22Officers=[];
for(let i=0;i<2;i++){const q=v22FindSpot(v22PX+(i?2:-2),v22PZ+4.1,3,true,.32,v22SchoolUsed)||[v22PX+(i?2:-2),v22PZ+4.1];
 const r=v22Uniform(makeAvatar(street,true));r.r.position.set(q[0],ridgeHeight(...q),q[1]);r.r.rotation.y=i?-.3:.3;setAvatarAction(r,'Idle',.01);
 const o={root:r.r,rig:r,name:'Police officer '+(i+1),radius:.31,fixed:true,v22PoliceFixed:true};v22Officers.push(o);}
window.kh22ExtraPeople=v22Officers;
function v22Jeep(parent){
 const root=group(parent);root.userData.assetName='Police patrol jeep';let w=1.76,l=4.26;
 box(root,PM.steel,0,.51,0,w,.22,l-.19);box(root,PM.khaki,0,.91,0,w,.57,l);box(root,PM.khaki,0,1.04,1.17,w-.06,.30,1.84);
 box(root,PM.khaki,0,1.20,-1.42,w,.38,1.04);box(root,PM.khaki,0,1.89,-.32,w,.13,2.51);
 for(let side of [-1,1]){for(let pos of [-1.48,.86])box(root,PM.steel,side*.81,1.53,pos,.075,.73,.09);
  for(let pos of [-1.4,.92])box(root,v22JeepGlass,side*.82,1.54,pos,.035,.52,.74);
  box(root,PM.blue,side*.89,1.03,-.29,.03,.24,2);
  const g=group(root,side*.914,1.05,-.31);g.rotation.y=side*PI/2;banner(g,'POLICE',0,0,0,.88,.23,'#334a5e','#f8f2d9');
  box(root,PM.steel,side*1.02,1.54,.84,.19,.12,.22);
 }
 box(root,v22JeepGlass,0,1.55,.87,1.53,.59,.035);
 box(root,v22JeepGlass,0,1.55,-1.51,1.47,.52,.035);box(root,PM.steel,0,.75,2.16,1.83,.23,.13);box(root,PM.steel,0,.72,-2.16,1.8,.22,.14);box(root,PM.steel,0,1.06,2.17,.75,.39,.055);
 for(let i=-3;i<=3;i++)box(root,PM.white,i*.1,1.06,2.20,.028,.36,.03);
 for(let s of [-1,1]){box(root,PM.white,s*.65,1.04,2.18,.32,.24,.08);box(root,mat(0xb63124,.65),s*.66,.95,-2.16,.25,.20,.05);}
 box(root,PM.steel,0,2.02,-.11,.94,.08,.25);const lamps=[];
 for(let s of [-1,1]){let m=new T.MeshStandardMaterial({color:s<0?0x235fa5:0xe32926,emissive:s<0?0x236bff:0xff1717,emissiveIntensity:0,roughness:.36});let a=box(root,m,s*.25,2.12,-.11,.44,.17,.25);lamps.push(a);}
 const wheels=[];for(let z of [-1.31,1.34])for(let s of [-1,1]){let hub=group(root,s*.90,.39,z),wheel=group(hub);cyl(wheel,PM.rubber,0,0,0,.39,.39,.25,20,0,0,PI/2);cyl(wheel,PM.steel,s*.14,0,0,.235,.235,.035,12,0,0,PI/2);wheels.push({hub,wheel,front:z>0});}
 for(let s of [-1,1]){box(root,PM.steel,s*.43,1.03,.19,.59,.12,.57);box(root,PM.steel,s*.43,1.30,-.05,.57,.50,.12);}
 return {root,wheels,lamps};
}
const v22ParkSpot=v22FindSpot(v22PX+6.4,v22PZ+3.2,6,true,1.3)||[v22PX+6.4,v22PZ+3.2],v22ParkJeep=v22Jeep(street);
const v22ParkF={u:v22ParkSpot[0],v:v22ParkSpot[1],heading:PI/2,speed:0,v22Parked:true};v11Register(v22ParkF,'police parked',2.25,1.0,()=>false);Object.assign(v11TrafficSpecs.get(v22ParkF),{rear:2.25,priority:3});
box(street,mat(0x9c9b8d,.93),v22ParkF.u,ridgeHeight(v22ParkF.u,v22ParkF.v)+.025,v22ParkF.v,5.1,.035,2.85);
v22ParkJeep.root.position.set(v22ParkF.u,ridgeHeight(v22ParkF.u,v22ParkF.v),v22ParkF.v);v22ParkJeep.root.rotation.y=v22ParkF.heading;
const v22JeepBlock=[v22ParkF.u,v22ParkF.v,2.26,.99];blocks.push(v22JeepBlock);v22ParkF.solids=[v22JeepBlock];
const v22PoliceCar=v22Jeep(street),v22Patrol=routeFollower({path:v15Loop(v15Routes[11],false,4.7),stops:[]},5.8,0,80),v22PatrolDriver=v22Uniform(makeAvatar(street,true));
v11Register(v22Patrol,'police',2.25,1.0,()=>true);Object.assign(v11TrafficSpecs.get(v22Patrol),{rear:2.25,priority:4});
v9VehicleLights(v22PoliceCar.root,[.65,1.04,2.19,.95,-2.16,.13,24],()=>v22PoliceCar.root.visible);
v22Patrol.v15Length=4.4;v22Patrol.v15Width=2;v22Patrol.solids=[[v22Patrol.u,v22Patrol.v,1.05,2.2]];blocks.push(...v22Patrol.solids);v22Attach(v22Patrol);
v22Patrol.v22Sync=(dt=0)=>{let f=v22Patrol,root=v22PoliceCar.root;root.position.set(f.u,v22Ground(f,f.u,f.v,f.heading),f.v);root.rotation.y=f.heading;
 const b=f.solids[0];b[0]=f.u;b[1]=f.v;b[2]=Math.abs(Math.cos(f.heading))*1+Math.abs(Math.sin(f.heading))*2.25;b[3]=Math.abs(Math.sin(f.heading))*1+Math.abs(Math.cos(f.heading))*2.25;
 for(let o of v22PoliceCar.wheels){o.wheel.rotation.x+=f.speed*dt/.39*(f.v22Reverse?-1:1);o.hub.rotation.y=o.front?(f.steer||0):0;}
 v22PatrolDriver.r.visible=flight||Math.hypot(x-f.u,z-f.v)<80;if(v22PatrolDriver.r.visible)v7Sit(v22PatrolDriver,root,[.43,1.16,.21],dt);
};
let v22NextSiren=0;
function v22PoliceTick(dt){
 v22Patrol.step(dt);v22Patrol.v22Sync(dt);
 const f=v22Patrol,active=f.speed>.7&&(life%16)<3.5;
 for(let i=0;i<2;i++)v22PoliceCar.lamps[i].material.emissiveIntensity=active&&Math.floor(life*5)%2===i?3.8:0;
 if(active&&v11Allowed()&&Math.hypot(x-f.u,z-f.v)<48&&life>=v22NextSiren){v22NextSiren=life+.7;let a=.075*(1-Math.hypot(x-f.u,z-f.v)/49);tone(790,.30,a,'triangle');tone(1050,.33,a,'triangle',.35);}
 lamp22.intensity=v9Night*11;v22StationLamp.material.emissiveIntensity=v9Night*1.7;
 for(const p of v22Officers){p.rig.r.visible=flight||Math.hypot(x-p.root.position.x,z-p.root.position.z)<72;if(p.rig.r.visible)setAvatarAction(p.rig,'Idle',dt);}
}
box(v18Cart,mat(0x865334,.9),0,.96,-.17,1.31,.24,.42);
v22BuildStatic();v22ParkClear();v22ClearSpawn();v22Patrol.v22Sync();updates.push(v22SchoolTick,v22PoliceTick);
// Reference clothing: preserve actual Body/Top/Bottom/Shoes textures and rig.
try{if(!localStorage.getItem('khAvatarV22Reference')){v13AvatarConfig={...v13DefaultAvatar};localStorage.setItem('khAvatarV13',JSON.stringify(v13AvatarConfig));localStorage.setItem('khAvatarV22Reference','1');}}catch(e){}
const v22OriginalWardrobe=v13ApplyAvatar;
v13ApplyAvatar=rig=>{v22OriginalWardrobe(rig);if(!rig?.veerNew)return;for(const {m,name} of v13PlayerMaterialCache.get(rig)||[]){m.metalness=0;m.metalnessMap=null;m.roughness=.87;m.roughnessMap=null;m.envMapIntensity=.32;
  if(/body/.test(name)&&!/eye|lash/.test(name)&&v13AvatarConfig.skin==='original')m.color.multiply(new T.Color(.83,.94,1));
  if(m.normalScale)m.normalScale.set(.32,.32);m.needsUpdate=true;}};
v13ApplyAll();
window.kh22Debug=()=>({traffic:[...v11TrafficSpecs].filter(([f,s])=>v22Active(f,s)).map(([f,s])=>({kind:s.kind,id:s.id,u:f.u,v:f.v,i:f.i,speed:f.speed,held:f.v22Held||0,stuck:f.v22StuckTotal||0,staticDepth:v22StaticDepth(v22Rect(f)),block:f.v22LastBlock,other:f.v22LastOther,route:f.v22Route?.length})),overlaps:v22OverlapCount(),pedOverlaps:v22PedOverlapCount(),stats:{...v22Stats},cart:{visible:v18CartDriver.r.visible,driver:v18CartDriver.r.position.toArray(),position:v18Cart.position.toArray()},school:v22School.map(k=>({name:k.p.name,phase:k.phase,home:k.home,court:k.court,at:k.p.root.position.toArray()})),police:{site:v22PoliceSite,officers:v22Officers.length,parked:v22ParkSpot,patrol:[v22Patrol.u,v22Patrol.v]},avatar:window.veerDebug?.()});
window.kh22Test={advance(n=60,dt=.10){for(let i=0;i<n;i++){life+=dt;v22Before(dt);for(const [f,s] of v11TrafficSpecs)if(f.v22Route&&s.enabled()&&!f.manual){f.step(dt);v22Sync(f,dt);}v22SchoolTick(dt);v22AfterTraffic();v22PedResolve(dt);}return window.kh22Debug();},time(t){gameMinutes=t;},capture(u,v){x=u;z=v;return window.kh21Test?.capture?.();}};

window.kh22Test.scenario=kind=>{
 const saved=[...v11TrafficSpecs],ped=v22PedList,prevStats={...v22Stats};v11TrafficSpecs.clear();v22PedList=[];
 try{
 const path=(a,b,z)=>Array.from({length:Math.ceil(Math.abs(b-a)*2)+1},(_,i,ps)=>[a+(b-a)*i/(Math.ceil(Math.abs(b-a)*2)),z]);
 const A=kind==='headOn'?routeFollower({path:path(288,336,-44.1),stops:[]},5,0):routeFollower({path:path(302,350,-44.1),stops:[]},2.2,0);
 const B=kind==='headOn'?routeFollower({path:path(336,288,-39.9),stops:[]},4,0):routeFollower({path:path(288,350,-44.1),stops:[]},5,0);
 v11Register(A,'test-leading-bus',4.2,1.18);v11Register(B,'test-truck',2.8,1.08);for(const f of [A,B]){Object.assign(v11TrafficSpecs.get(f),{rear:f===A?4.2:2.8,priority:f===A?4:3});f.v22Route=f.route;f.v22Stops=new Map();f.wait=0;}
 const start=[A.u,B.u];let maxPen=0,frames=0,minGap=100;
 for(let k=0;k<140;k++){for(const f of [A,B])if(f.i<f.route.length-3)v22RoadStep(f,.1);maxPen=Math.max(maxPen,v22SAT(v22Rect(A),v22Rect(B)));minGap=Math.min(minGap,Math.abs(A.u-B.u));frames++;}
 return {kind,start,end:[A.u,B.u],maxPen,frames,crossed:kind==='headOn'?A.u>B.u:A.u>B.u&&A.u-start[0]>10&&B.u-start[1]>10,minGap};
 }finally{v11TrafficSpecs.clear();for(const [f,s] of saved)v11TrafficSpecs.set(f,s);v22PedList=ped;Object.assign(v22Stats,prevStats);}
};

window.kh22Test.inspect=(kind)=>{
 let u,v,h,dist=7;
 if(kind==='cart'){u=v18CartF.u;v=v18CartF.v;h=v18CartF.heading;review.pose(u+6,v+5,0,0);v22Sync(v18CartF,.02);dist=6.5;}
 else if(kind==='police'){u=v22PX;v=v22PZ;h=0;dist=11;}
 else if(kind==='patrol'){u=v22Patrol.u;v=v22Patrol.v;h=v22Patrol.heading;review.pose(u+5,v+6,0,0);v22Patrol.v22Sync(.02);dist=6.5;}
 else if(kind==='mill'){u=workX;v=workZ;h=.1;dist=10;}
 else {u=-76;v=44;h=0;dist=9;}
 v13CityRoot.visible=true;let angle=h+.78;camera.position.set(u+Math.sin(angle)*dist,ridgeHeight(u,v)+dist*.60,v+Math.cos(angle)*dist);camera.lookAt(u,ridgeHeight(u,v)+1.4,v);camera.updateMatrixWorld(true);
 renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);return canvas.toDataURL('image/png');
};
v13Guide.push(['V22 · यातायात, स्कूल और पुलिस',[
 ['यातायात','गाड़ियाँ बाईं तरफ की लेन, सुरक्षित दूरी और बाधा मिलने पर वैकल्पिक रास्ता या धीरे पीछे हटने का प्रयास करती हैं। लाल बत्ती, बस स्टॉप और पैदल यात्री के लिए रुकती हैं।'],
 ['बैलगाड़ी','खेत और गाँव की सड़क पर बैलगाड़ी के साथ बैठा किसान दिखेगा।'],
 ['विद्यालय','सुबह अलग-अलग समय पर बच्चे स्कूल आते हैं, दिन में प्रांगण में रहते हैं और छुट्टी के बाद घर जाते हैं।'],
 ['M · पोलीस चौकी','नक्शे में पोलीस चौकी चुनें। गाँव की चौकी के बाहर अधिकारी और जीप हैं; अकोला में नीले रंग का patrol marker चलता है।'],
 ['आवाज़','Sound on रखें; पुलिस जीप के पास आने पर बीच-बीच में सायरन सुनाई देगा।'],
 ['Avatar','वीर के मूल काले टी-शर्ट, स्लेटी कार्गो शॉर्ट्स और जूते वापस रखे गए हैं; Settings से कपड़े और रंग बदल सकते हैं।']
]]);v13RenderGuide();
