// Hill Mandir bazaar. Reuses village cart art without moving any original vendor.
(()=>{
 const plaza=[-168,-65],junction=[-168,-62.4],entrance=[-168,-71.37],scope=group(street);
 scope.name='Hill Mandir bazaar';scope.visible=false;
 const stalls=[
  {id:'marigold',at:[-171.00,-69.62],a:PI/2,half:[1.16,.76],name:'झेंडू · शेवंती',order:'झेंडू आणि शेवंतीचा हार',say:'ताजे झेंडू आणि शेवंतीचे हार!'},
  {id:'rose',at:[-171.00,-66.72],a:PI/2,half:[1.16,.76],name:'गुलाब · मोगरा',order:'गुलाब आणि मोगऱ्याचा गजरा',say:'गुलाब, मोगरा आणि गजरे मिळतील!'},
  {id:'puja',at:[-171.00,-63.82],a:PI/2,half:[1.16,.76],name:'पूजा साहित्य',order:'नारळ, गुलाल आणि कुंकू',say:'नारळ, गुलाल, कुंकू, उदबत्ती आणि दिवे!'},
  {id:'snack',at:[-164.45,-66.74],a:-PI/2,half:[1.16,.82],name:'गरम नाश्ता',order:'वडापाव आणि भजी',say:'गरम भजी, वडापाव आणि भेळ!'},
  {id:'pani',at:[-164.71,-70.00],a:-PI/2,half:[.81,1.76],name:'पाणीपुरी',order:'एक प्लेट पाणीपुरी',say:'एक प्लेट पाणीपुरी तयार आहे!'}
 ];
 const service=(s,depth=1.75,side=0)=>[s.at[0]+Math.sin(s.a)*depth+Math.cos(s.a)*side,s.at[1]+Math.cos(s.a)*depth-Math.sin(s.a)*side];
 const planar=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const v=new T.Vector3(),q=new T.Vector3(),pot=new T.IcosahedronGeometry(1,1);
 const walkers=[],vendors=[],vehicles=[],seatCount=2,orders={};
 const states={built:false,visible:false,arrivals:{auto:0,taxi:0,foot:0},departures:0,darshan:0,eating:0,shops:{}};
 const marketName='Hill Mandir Bazaar';
 destination(marketName,-168,-62.3,0,-.05);iconTypes.push('market');point(...plaza,marketName);
 for(const s of stalls){
  block(...s.at,s.half[0]*2,s.half[1]*2);
  const [u,w]=service(s);
  action(u,w,1.35,()=>states.built?s.name+' · घ्या':null,()=>{
   orders[s.id]=(orders[s.id]||0)+1;message(s.order+' मिळाले · '+orders[s.id]);
   tone(s.id==='pani'?655:545,.10,.026);
  });
 }
 function flowerStock(cart,colors){
  const flowers=new T.InstancedMesh(pot,new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),108),tmp=new T.Object3D();let n=0;
  for(let c=0;c<6;c++){
   const X=c%2?.312:-.312,Z=(Math.floor(c/2)-1)*.67,col=colors[c%colors.length];
   box(cart,0x6f5234,X,.932,Z,.55,.13,.56);
   box(cart,0x597447,X,1.005,Z,.48,.055,.50);
   for(let j=0;j<18;j++){
    const angle=j*2.4,r=.235*Math.sqrt(j/18);
    tmp.position.set(X+Math.cos(angle)*r,1.049+.046*(j%3),Z+Math.sin(angle)*r);
    tmp.rotation.set(j*.65,j*.33,j*.42);tmp.scale.set(.07,.038,.067);tmp.updateMatrix();
    flowers.setMatrixAt(n,tmp.matrix);flowers.setColorAt(n++,new T.Color(col).multiplyScalar(.83+(j%4)*.10));
   }
  }
  cart.add(flowers);
 }
 function poojaStock(cart){
  for(let i=0;i<12;i++){
   const u=-.43+i%4*.27,w=-.71+Math.floor(i/4)*.26;
   foodBlob(cart,pot,i%3===0?0x87a14e:0x785137,u,1.065,w,.115,.10,.133);
  }
  for(let i=0;i<6;i++){
   const u=-.43+i%4*.28,w=.30+Math.floor(i/4)*.31,colour=[0xfa435f,0xd81739,0xfec338,0xeba138,0x7d5cb8,0xe08fc3][i];
   cyl(cart,0xb08662,u,1.032,w,.128,.088,.065,10);foodBlob(cart,pot,colour,u,1.077,w,.106,.034,.092);
  }
  for(let i=0;i<4;i++){const u=-.45+i*.188;cyl(cart,0xbc6035,u,1.02,.91,.071,.036,.04,10);}
  box(cart,0x98744f,.43,1.01,.83,.19,.07,.24);
  for(let i=0;i<6;i++){const u=.35+i*.026;rod3(cart,0x4d3128,u,1.05,.76,u+.013,1.094,.97,.006);}
 }
 function stallArt(s){
  const [u,w]=s.at;let r;
  if(s.id==='pani'||s.id==='snack'){
   r=(s.id==='pani'?cart:snackRoot).clone(true);scope.add(r);
   // The panipuri counter runs along its long X axis and faces +Z.
  }else{
   r=group(scope);makeVillageThelaFrame(r);
   if(s.id==='puja')poojaStock(r);
   else flowerStock(r,s.id==='marigold'?[0xfa9216,0xffca2e,0xffed8b]:[0xd33b66,0xf580a4,0xfdf4d6]);
  }
  r.position.set(u,ridgeHeight(u,w)+.018,w);r.rotation.set(0,s.a,0);r.name='Hill Bazaar / '+s.id;
  const cloned=s.id==='pani'||s.id==='snack';
  if(!cloned)for(const u of [-.54,.54])box(r,stallWood,u,1.19,1.02,.052,.39,.05);
  const sign=group(r,0,s.id==='snack'?2.40:s.id==='pani'?2.17:1.38,0);
  banner(sign,s.name,0,0,s.id==='pani'?.61:s.id==='snack'?1.2:1.06,cloned?1.52:1.38,.28,'#462319','#ffe2a4');
  return r;
 }
 function rig(i,parent=scope){
  const a=makeAvatar(parent,true);styleVillager(a,i);a.r.visible=true;return a;
 }
 function pose(a,p,h,angle,clip,dt){
  a.r.position.set(p[0],h,p[1]);
  const da=Math.atan2(Math.sin(angle-a.r.rotation.y),Math.cos(angle-a.r.rotation.y));
  a.r.rotation.y+=da*Math.min(1,dt*7+Number(dt===0));setAvatarAction(a,clip,dt);
 }
 function ghost(a){a.r.visible=false;}
 function ground(a,p,angle,clip,dt){a.r.visible=true;pose(a,p,ridgeHeight(...p)+.024,angle,clip,dt);}
 function hand(a,side,xyz){
  const chain=['Arm','ForeArm','Hand'].map(n=>a.nodes.find(o=>o.name===side+n));if(chain.some(o=>!o))return;
  a.r.updateWorldMatrix(true,true);a.r.localToWorld(v.set(...xyz));reach(chain,v,3);
 }
 function anim(a,k,dt){
  if(k==='darshan'){hand(a,'Left',[.027,1.27,.19]);hand(a,'Right',[-.027,1.27,.19]);}
  if(k==='eat'){
   const phase=(1+Math.sin(life*3.05))*.5;
   hand(a,'Left',[.15,1.05,.25]);hand(a,'Right',[-.10,1.05+phase*.41,.24-phase*.10]);
   if(!a.plate){
    a.plate=group(scope);cyl(a.plate,0xaaa7a0,0,0,0,.117,.091,.022,12);
    for(let i=0;i<3;i++)foodBlob(a.plate,pot,0xdca14e,.051*Math.cos(i*2.1),.047,.051*Math.sin(i*2.1),.036,.032,.035);
   }
   const wrist=a.nodes.find(o=>o.name==='LeftHand');wrist?.getWorldPosition(q);a.plate.position.copy(q);a.plate.position.y+=.035;a.plate.visible=a.r.visible;
  }else if(a.plate)a.plate.visible=false;
 }
 // Use the real ghat centerline. Walkers use the shoulder, vehicles take opposite lanes.
 function lane(points,shift){
  return points.map((p,i)=>{
   const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
   const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
   return [p[0]+dz/d*shift,p[1]-dx/d*shift];
  });
 }
 const approach=hillRoad.slice(-85),footPath=lane(approach,-4.38);
 const roadIn=lane(approach,1.95),roadOut=lane(approach,-1.95).reverse(),southWalk=[[-165.68,-65.55],[-167.70,-65.08]];
 // The tractor trailer swings wider than two opposing lanes at the tightest bends.
 const hillTractorNear=(m)=>{
  const near=(p)=>Math.hypot(p[0]-mountainTractor.u,p[1]-mountainTractor.v)<m;
  return approach.some((p,i)=>i%2===0&&near(p))||toBay.some(near)||fromBay.some(near)||bays.some(b=>near(b.stop)||near(b.turn)||near(b.leave));
 };
 const points=arr=>arr.map((p,i)=>({p,s:i===0?0:null}));
 function line(arr){
  const ps=points(arr);for(let i=1;i<ps.length;i++)ps[i].s=ps[i-1].s+planar(ps[i].p,ps[i-1].p);
  return {ps,length:ps.at(-1).s};
 }
 function onLine(route,d){
  const ps=route.ps;let i=1;while(i<ps.length-1&&ps[i].s<d)i++;
  const a=ps[i-1],b=ps[i],f=clamp((d-a.s)/(b.s-a.s||1),0,1);
  return {p:[a.p[0]+(b.p[0]-a.p[0])*f,a.p[1]+(b.p[1]-a.p[1])*f],a:Math.atan2(b.p[0]-a.p[0],b.p[1]-a.p[1])};
 }
 // Vehicle pull-off north of the existing tractor's turnaround, not at the shrine entrance.
 const bays=[
  {id:'auto',stop:[-169.72,-57.64],turn:[-170.4,-54.65],leave:[-168.7,-53.5],wait:.95,speed:4.8},
  {id:'taxi',stop:[-169.72,-57.64],turn:[-170.25,-54.55],leave:[-168.15,-53.48],wait:11.5,speed:5.2}
 ];
 const toBay=[[-163.70,-63.18],[-165.55,-63.12],[-168.22,-60.38]],fromBay=[[-166.45,-54.24],[-164.55,-56.00],[-162.45,-60.40]];
 function surface(path,width,color,dy=.031){
  const pts=[],ids=[];
  for(let i=0;i<path.length;i++){
   const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
   for(let side of [-1,1]){
    const u=path[i][0]+side*dz/d*width*.5,w=path[i][1]-side*dx/d*width*.5;
    pts.push(u,ridgeHeight(u,w)+dy,w);
   }
   if(i){const j=2*i;ids.push(j-2,j-1,j,j-1,j+1,j);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals();
  mesh(scope,g,new T.MeshStandardMaterial({color,roughness:.94,side:T.DoubleSide}),0,0,0);
 }
 const mark=(p,top,msg)=>{const s=group(scope,p[0],ridgeHeight(...p),p[1]);s.rotation.y=PI;cyl(s,0x6a5542,0,.94,0,.047,.057,1.88,8);banner(s,msg,0,1.78,.07,top,.37,'#304a3c','#f7dfaa');};
 const queue=(s,i)=>service(s,s.id==='pani'?1.72:1.59,(i%3-1)*.55);
 const stepDef=(p,k='walk',wait=0,face=null)=>({p,k,wait,face});
 function visitor(a,id,mode){
  const p={a,id,mode,pos:null,path:[],stage:'hidden',wait:0,angle:0,speed:.94+(id%3)*.077,visits:0};
  walkers.push(p);ghost(a);return p;
 }
 function marketSteps(p){
  const i=p.id,tem=[entrance[0]+((i%3)-1)*.87,entrance[1]+Math.floor(i/3)*.43];
  const flower=stalls[i%2],eat=stalls[i%3===2?3:4],steps=[stepDef([plaza[0]+(i%2?.63:-.63),plaza[1]+(i%3-1)*.55]),stepDef(queue(flower,i),'shop',2.2+i%2*.8,flower.at)];
  if(i%2===1)steps.push(stepDef(queue(stalls[2],i),'shop',2.2,stalls[2].at));
  steps.push(stepDef([-168+(i%2?.65:-.65),-68.85]),stepDef(tem,'darshan',4.2+(i%4)*.9,peakTemple),stepDef([-168+(i%2?.8:-.8),-68.3]),
    stepDef(queue(eat,i),eat.id==='pani'?'eat':'shop',eat.id==='pani'?5.7:3.2,eat.at),...southWalk.slice().reverse().map(q=>stepDef(q)),
    ...footPath.slice(-51).reverse().map(q=>stepDef(q)));
  return steps;
 }
 function assign(p,start,steps){
  p.pos=[...start];p.path=steps.slice();p.stage='walk';p.wait=0;p.a.r.visible=true;
 }
 function crossFromBay(p,start,idx){
  assign(p,start,[stepDef([-171.15-idx*.42,-59.35]),stepDef([-171.14-idx*.35,-61.18]),stepDef([-169.40-idx*.39,-62.55]),...marketSteps(p)]);
 }
 function newVehicle(bay,i){
  const model=bay.id==='auto'?group(scope):v14Assets?.taxi?v14TaxiModel():group(scope);
  scope.add(model);model.name='Hill Mandir '+bay.id;
  if(bay.id==='auto')makeVehicleModel('auto-rickshaw',model,2.58,1.05,1.03);
  else if(!v14Assets?.taxi){
   box(model,0x212325,0,.48,0,1.62,.69,3.55);box(model,0xdfad2c,0,.96,-.26,1.36,.45,1.92);
   box(model,0x94aeb0,0,1.007,.68,1.25,.35,.10);box(model,0x22272a,0,1.25,-.26,1.46,.10,1.98);
   for(let a of [-.82,.82])for(let z of [-1.05,1.06])pushWheel(model,a,z,.30);
  }
  vehicleGroundShadow(model,bay.id==='auto'?1.7:2.01,bay.id==='auto'?2.85:4.3);
  const driver=rig(i+10);driver.r.scale.multiplyScalar(.82);const pax=Array.from({length:seatCount},(_,j)=>visitor(rig(i*4+j+15),i*2+j,bay.id));
  const f={u:99999,v:99999,heading:0,speed:0,solids:[]};
  for(let j=0;j<(bay.id==='taxi'?3:2);j++){const shape=[99999,99999,.77,.74];shape.kh38VehicleProxy=true;blocks.push(shape);f.solids.push(shape);}
  const approachPath=[...roadIn,...toBay,bay.stop],departPath=[bay.stop,bay.turn,bay.leave,...fromBay,...roadOut];
  const o={bay,model,driver,pax,f,arrive:line(approachPath),depart:line(departPath),stage:'wait',remain:bay.wait,distance:0,t:0,unload:null,nextUnload:0,blocked:null};
  const half=bay.id==='taxi'?2.05:1.32,width=bay.id==='taxi'?.89:.78;
  const body=kh27Body(f,bay.id,half,width,()=>scope.visible&&o.model.visible);body.kh38Rank=++kh38Order;kh38Bodies.set(f,body);o.body=body;
  vehicles.push(o);model.visible=false;ghost(driver);return o;
 }
 function clearVehicle(o){
  o.model.visible=false;ghost(o.driver);o.f.u=o.f.v=99999;o.f.speed=0;
  for(const b of o.f.solids)b[0]=b[1]=99999;
 }
 function vehiclePose(o,p,a,dt){
  o.model.visible=true;o.f.u=p[0];o.f.v=p[1];o.f.heading=a;
  const n=o.bay.id==='taxi'?1.48:1.02,y=ridgeHeight(...p)+.035,s=Math.sin(a),c=Math.cos(a);
  o.model.position.set(p[0],y,p[1]);o.model.rotation.set(-Math.atan2(ridgeHeight(p[0]+s*n,p[1]+c*n)-ridgeHeight(p[0]-s*n,p[1]-c*n),n*2),a,0,'YXZ');
  o.f.solids.forEach((b,i)=>{const d=(i-(o.f.solids.length-1)*.5)*n;b[0]=p[0]+s*d;b[1]=p[1]+c*d;});
  const auto=o.bay.id==='auto';o.driver.r.visible=true;v7Sit(o.driver,o.model,auto?[0,.77,.62]:[-.34,.62,.63],dt);
  o.pax.forEach((p,i)=>{if(p.stage!=='riding')return;p.a.r.visible=true;v7Sit(p.a,o.model,[(i-.5)*(auto?.59:.65),auto?.73:.61,auto?-.52:-.76],dt);});
 }
 function tryUnload(o){
  const idx=o.pax.findIndex(p=>p.stage==='riding'),f=o.f;if(idx<0)return;
  const p=o.pax[idx],w=o.body.width;
  const spot=kh26SafeVehicleExit(f.u,f.v,f.heading,w,f,(u,v)=>u>f.u-.21||(!flight&&Math.hypot(u-x,v-z)<.72)||walkers.some(q=>q!==p&&q.pos&&planar(q.pos,[u,v])<.64));
  if(!spot)return;
  const old=p.a.r.position;p.stage='unload';p.pos=[old.x,old.z];
  o.unload={p,idx,start:[old.x,old.z],oldY:old.y,spot,at:0};
 }
 function unloadStep(o,dt){
  const u=o.unload;if(!u)return;
  const {p,idx,spot,start}=u;
  if((!flight&&Math.hypot(x-spot[0],z-spot[1])<.59)||walkers.some(q=>q!==p&&q.pos&&planar(q.pos,spot)<.50))return;
  u.at+=dt;const t=clamp(u.at/.84,0,1),s=t*t*(3-2*t),y=ridgeHeight(...spot)+.024;
  p.pos=[start[0]+(spot[0]-start[0])*s,start[1]+(spot[1]-start[1])*s];
  p.angle=Math.atan2(spot[0]-start[0],spot[1]-start[1]);pose(p.a,p.pos,u.oldY+(y-u.oldY)*s,p.angle,'Walk',dt);
  if(t>=1){crossFromBay(p,spot,idx);o.unload=null;o.nextUnload=o.t+.25;states.arrivals[o.bay.id]++;}
 }
 function transport(o,dt){
  const f=o.f;
  if(o.stage==='wait'){
   o.remain-=dt;clearVehicle(o);
   if(o.remain>0||o.pax.some(p=>p.stage!=='hidden')||vehicles.some(t=>t!==o&&t.stage!=='wait'))return;
   if(hillTractorNear(11.4)){o.blocked='tractor';return;}
   const at=onLine(o.arrive,0);
   if(!kh38CanDrive(f,...at.p,at.a)||!flight&&Math.hypot(x-at.p[0],z-at.p[1])<4||walkers.some(p=>p.pos&&planar(p.pos,at.p)<2.1))return;
   o.stage='in';o.distance=0;for(const p of o.pax)p.stage='riding';vehiclePose(o,at.p,at.a,0);
  }
  const isIn=o.stage==='in',route=isIn?o.arrive:o.depart;
  if(o.stage==='park'){
   const {p,a}=onLine(o.arrive,o.arrive.length);f.speed=0;vehiclePose(o,p,a,dt);o.t+=dt;unloadStep(o,dt);
   if(!o.unload&&o.t>=o.nextUnload&&o.t<7.9){tryUnload(o);o.nextUnload=o.t+.30;}
   if(!o.unload&&(o.t>4.75&&!o.pax.some(p=>p.stage==='riding')||o.t>=8.2)){o.stage='out';o.distance=0;}
   return;
  }
  const left=route.length-o.distance,amount=Math.min(left,dt*Math.min(o.bay.speed,Math.max(1.15,Math.sqrt(left*4.5))));
  const next=onLine(route,o.distance+amount),to={u:next.p[0],v:next.p[1],heading:next.a};
  const hit=kh27HitsPlayer(o.body,f,to)||walkers.some(p=>p.pos&&p.stage!=='riding'&&kh27Distance(o.body,...p.pos,to)<.42&&kh27Distance(o.body,...p.pos,to)<kh27Distance(o.body,...p.pos,f)-.002);
  const solid=kh38StaticRoadProbe(()=>[-.78,0,.78].every(k=>v7OwnClear(f,to.u+Math.sin(to.heading)*k,to.v+Math.cos(to.heading)*k,.51)));
  const good=solid&&!hit&&kh38CanDrive(f,...next.p,next.a);o.blocked=good?null:!solid?'terrain':hit?'person':'vehicle';
  if(good)o.distance+=amount;
  const {p,a}=onLine(route,o.distance);f.speed=good?amount/Math.max(.001,dt):0;vehiclePose(o,p,a,dt);
  if(o.distance>=route.length-1e-5){
   if(isIn){o.stage='park';o.t=0;o.nextUnload=.70;o.unload=null;f.speed=0;}
   else{for(const p of o.pax)if(p.stage==='riding'){p.stage='hidden';ghost(p.a);}o.stage='wait';o.remain=12+o.bay.wait*.22;clearVehicle(o);}
  }
 }
 // The village NPC grid stops below the mountain. Use a tiny local grid only
 // for a blocked segment, keeping the original village routes untouched.
 const navStart=[-175.2,-72.3],navW=43,navH=36,spacing=.55;
 let terrainBoxes=null;
 function indexTerrain(){
  terrainBoxes=new Map();const size=3;
  for(const b of blocks){
   if(b.kh38VehicleProxy||b.kh23BusProxy)continue;
   const [u,w,hw,hd]=b;
   if(u+hw< -221||u-hw> -140||w+hd< -124||w-hd> -44)continue;
   for(let i=Math.floor((u-hw-.24)/size);i<=Math.floor((u+hw+.24)/size);i++)
    for(let j=Math.floor((w-hd-.24)/size);j<=Math.floor((w+hd+.24)/size);j++){
     const k=i*256+j;if(!terrainBoxes.has(k))terrainBoxes.set(k,[]);terrainBoxes.get(k).push(b);
    }
  }
 }
 const staticFree=p=>inland(...p)&&!(terrainBoxes?.get(Math.floor(p[0]/3)*256+Math.floor(p[1]/3))??[]).some(b=>
  Math.abs(b[0]-p[0])<b[2]+.23&&Math.abs(b[1]-p[1])<b[3]+.23)&&slopeOK(...p,.14);
 const segmentFree=(a,b)=>{
  const n=Math.max(1,Math.ceil(planar(a,b)/.23));
  for(let i=1;i<=n;i++){const q=i/n;if(!staticFree([a[0]*(1-q)+b[0]*q,a[1]*(1-q)+b[1]*q]))return false;}
  return true;
 };
 const gridPoint=i=>[navStart[0]+(i%navW)*spacing,navStart[1]+Math.floor(i/navW)*spacing];
 function nearestGrid(p,reverse=false){
  let id=-1,best=1.7;
  const u=Math.round((p[0]-navStart[0])/spacing),v=Math.round((p[1]-navStart[1])/spacing);
  for(let y=Math.max(0,v-3);y<Math.min(navH,v+4);y++)for(let x=Math.max(0,u-3);x<Math.min(navW,u+4);x++){
   const g=x+y*navW,q=gridPoint(g),d=planar(q,p);
   if(d<best&&(reverse?segmentFree(q,p):segmentFree(p,q))){id=g;best=d;}
  }
  return id;
 }
 function routeAround(a,b){
  const start=nearestGrid(a),goal=nearestGrid(b,true);if(start<0||goal<0)return null;
  const prev=new Int16Array(navW*navH).fill(-2),queue=new Int16Array(prev.length);
  prev[start]=-1;queue[0]=start;let h=0,t=1;
  while(h<t&&prev[goal]===-2){
   const i=queue[h++],u=i%navW,v=Math.floor(i/navW),p=gridPoint(i);
   for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,1],[1,1],[-1,-1],[1,-1]]){
    const xx=u+dx,yy=v+dy,j=xx+navW*yy;
    if(xx<0||xx>=navW||yy<0||yy>=navH||prev[j]!==-2||!segmentFree(p,gridPoint(j)))continue;
    prev[j]=i;queue[t++]=j;
   }
  }
  if(prev[goal]===-2)return null;
  const path=[];for(let i=goal;i>=0;i=prev[i])path.push(gridPoint(i));path.reverse();
  const smooth=[];let at=a;
  for(let k=0;k<path.length;){let i=path.length-1;while(i>k&&!segmentFree(at,path[i]))i--;at=path[i];smooth.push(stepDef(at));k=i+1;}
  return smooth;
 }
 function walkStep(p,dt){
  if(p.stage==='hidden'||p.stage==='riding'||p.stage==='unload')return;
  let s=p.path[0];
  if(!s){ghost(p.a);if(p.a.plate)p.a.plate.visible=false;p.stage='hidden';p.pos=null;states.departures++;return;}
  if(!s.checked){
   if(!staticFree(s.p)){
    const q=s.p,options=[.27,.55,.86].flatMap(r=>Array.from({length:8},(_,i)=>[q[0]+r*Math.cos(i*PI/4),q[1]+r*Math.sin(i*PI/4)]));
    const alternative=options.find(staticFree);if(alternative)s.p=alternative;
   }
   s.checked=true;
   if(!segmentFree(p.pos,s.p)){
    const route=routeAround(p.pos,s.p);
    if(route?.length){route.forEach(n=>n.checked=true);p.path.unshift(...route);s=p.path[0];}
    else{p.path.shift();return;}
   }
  }
  const dx=s.p[0]-p.pos[0],dz=s.p[1]-p.pos[1],d=Math.hypot(dx,dz);
  if(d<.10){
   if(staticFree(s.p))p.pos=[...s.p];
   if(p.wait===0&&s.wait>0){
    if(s.k==='darshan')states.darshan++;
    if(s.k==='eat')states.eating++;
    if(s.k==='shop'||s.k==='eat'){
     const t=[...stalls].sort((a,b)=>planar(a.at,p.pos)-planar(b.at,p.pos))[0];
     states.shops[t.id]=(states.shops[t.id]||0)+1;
    }
   }
   p.stage=s.k;
   if(s.face)p.angle=Math.atan2(s.face[0]-p.pos[0],s.face[1]-p.pos[1]);
   ground(p.a,p.pos,p.angle,s.k==='shop'?'Talk':'Idle',dt);anim(p.a,s.k,dt);
   p.wait+=dt;if(p.wait>=s.wait){p.path.shift();p.wait=0;}
  }else{
   if(window.kh60RightOfWay?.(p,p.a.r.position,dx/d,dz/d)){p.stage='walk';ground(p.a,p.pos,Math.atan2(dx,dz),'Idle',dt);return;}
   let step=Math.min(d,p.speed*dt);
   const next=[p.pos[0]+dx/d*step,p.pos[1]+dz/d*step];
   const playerGap=Math.hypot(x-next[0],z-next[1]);
   if(!flight&&playerGap<.56&&playerGap<Math.hypot(x-p.pos[0],z-p.pos[1])-.002){
    const sidestep=[1,-1].map(dir=>[p.pos[0]-dz/d*dir*.79+dx/d*.16,p.pos[1]+dx/d*dir*.79+dz/d*.16])
      .find(q=>Math.hypot(x-q[0],z-q[1])>.59&&segmentFree(p.pos,q)&&walkers.every(w=>w===p||!w.pos||planar(w.pos,q)>.46));
    if(sidestep){const detour=stepDef(sidestep);detour.checked=true;p.path.unshift(detour);return;}
    step=0;
   }
   const crowd=walkers.filter(w=>w!==p&&w.pos&&w.stage!=='hidden'&&w.stage!=='riding');
   const held=crowd.find(w=>planar(w.pos,next)<.45&&planar(w.pos,next)<planar(w.pos,p.pos)-.002);
   if(held&&step>0){
    // Yield to an approaching visitor by taking a complete lateral step,
    // not by squeezing two actors through the same waypoint every frame.
    const goals=[1,-1].flatMap(dir=>[.76,1.07].map(width=>[p.pos[0]-dz/d*dir*width+dx/d*.18,p.pos[1]+dx/d*dir*width+dz/d*.18]));
    const q=goals.find(q=>!s.yield&&segmentFree(p.pos,q)&&crowd.every(w=>planar(w.pos,q)>.52)&&
      (flight||Math.hypot(x-q[0],z-q[1])>.61));
    if(q){const detour=stepDef(q);detour.checked=true;detour.yield=true;p.path.unshift(detour);return;}
    const near=crowd.filter(w=>planar(w.pos,p.pos)<.85);
    const slide=[1,-1].map(dir=>[p.pos[0]-dz/d*dir*step,p.pos[1]+dx/d*dir*step]).filter(q=>staticFree(q));
    const nr=slide.sort((a,b)=>Math.min(...near.map(w=>planar(b,w.pos)))-Math.min(...near.map(w=>planar(a,w.pos))))[0];
    if(nr&&near.every(w=>planar(w.pos,nr)>planar(w.pos,p.pos)-.015))p.pos=nr;
    else if(planar(held.pos,next)>.31&&staticFree(next))p.pos=next;
    else step=0;
   }else if(step>0){
    if(staticFree(next))p.pos=next;
    else {p.path[0].checked=false;step=0;}
   }
   p.angle=Math.atan2(dx,dz);p.stage='walk';ground(p.a,p.pos,p.angle,step>0?'Walk':'Idle',dt);anim(p.a,'walk',dt);
  }
 }
 const foot=[];
 function load(){
  states.built=true;indexTerrain();
  surface([[-168,-62.9],[-168,-69.1],[-168,-71.7]],7.58,0xa18f72,.075);
  surface(southWalk,2.18,0xa69a81,.083);
  surface([[-171.13,-57.26],[-171.15,-60.0],[-170.80,-61.5],[-169.30,-62.83]],1.55,0xac9c80,.083);
  surface([...toBay,bays[0].stop,bays[0].turn,bays[0].leave,...fromBay],3.44,0x80786a,.073);
  mark([-170.95,-56.15],2.40,'ऑटो · टॅक्सी थांबा');
  mark([-170.1,-61.4],2.95,'महादेव मंदिर बाजार');
  for(const [i,s] of stalls.entries()){
   const root=stallArt(s),p=[[1.37,.24],[1.42,-.53],[1.50,.70],[1.67,-.2],[1.83,.3],[.63,-1.16],[.63,1.16],[.80,-1.22],[.80,1.22]]
    .map(([d,q])=>service(s,-d,q)).find(staticFree)??service(s,-1.37,.24),a=rig(i+21);
   ground(a,p,s.a,'Idle',0);
   vendors.push({a,root,s,p});
  }
  for(const [i,b] of bays.entries())newVehicle(b,i);
  for(let i=0;i<(kh47Mobile?4:5);i++){
   const p=visitor(rig(27+i),4+i,'foot');p.next=7+i*13;foot.push(p);
   const start=i===0?[-167.75,-69.4]:i===1?[-169.6,-65.6]:footPath.at(-12-i*6);
   if(i<2){assign(p,start,i===0?marketSteps(p).slice(2):marketSteps(p));states.arrivals.foot++;}
   else{assign(p,start,[...footPath.slice(-11-i*6).map(q=>stepDef(q)),...southWalk.map(q=>stepDef(q)),...marketSteps(p)]);states.arrivals.foot++;}
  }
 }
 let age=0,enabled=false;
 function tickHill(dt){
  const d=flight?Math.hypot(camera.position.x-plaza[0],camera.position.y-53,camera.position.z-plaza[1]):Math.hypot(x-plaza[0],z-plaza[1]);
  enabled=d<(flight?115:103)&&!inside;
  if(!states.built&&enabled&&window.ready)load();
  scope.visible=states.visible=enabled&&states.built;
  if(!scope.visible){
   for(const o of vehicles){
    if(o.stage!=='wait'){
     o.stage='wait';o.unload=null;o.remain=2;
     for(const p of o.pax)if(p.stage==='riding'||p.stage==='unload'){p.stage='hidden';p.pos=null;ghost(p.a);}
    }
    clearVehicle(o);
   }
   return;
  }
  age+=dt;
  for(const o of vehicles)transport(o,dt);
  for(const p of foot)if(p.stage==='hidden'&&age>p.next){
   const tail=footPath.slice(10+(p.id%3)*6),start=tail[0];assign(p,start,[...tail.slice(1).map(q=>stepDef(q)),...southWalk.map(q=>stepDef(q)),...marketSteps(p)]);p.next=age+31+p.id;states.arrivals.foot++;
  }
  for(const p of walkers)walkStep(p,dt);
  let nearestVendor=null,best=Infinity;
  for(const v of vendors){const d=Math.hypot(x-v.s.at[0],z-v.s.at[1]);if(d<best){best=d;nearestVendor=v;}}
  for(const [i,v] of vendors.entries()){
   // Observe all zones so leaving and coming back rearms each stall; only the closest may speak.
   window.kh60VoiceApproach?.('hill-'+v.s.id,v.s.at[0],v.s.at[1],5.0,v.s,null,v===nearestVendor);
   const active=walkers.some(p=>p.pos&&(p.stage==='eat'||p.stage==='shop')&&planar(p.pos,service(v.s))<1.7);
   setAvatarAction(v.a,active||((life+i*2.0)%11)<1.7?'Talk':'Idle',dt);
  }
 }
 window.kh58PedNear=(u,w,r)=>scope.visible&&
  (vendors.some(n=>Math.hypot(n.p[0]-u,n.p[1]-w)<r)||
   walkers.some(n=>n.pos&&n.stage!=='hidden'&&n.stage!=='riding'&&Math.hypot(n.pos[0]-u,n.pos[1]-w)<r));
 const previousTrafficCheck=window.v11BlockCheck;
 window.v11BlockCheck=f=>(f===mountainTractor&&!f.manual&&scope.visible&&
  vehicles.some(o=>o.stage!=='wait')&&hillTractorNear(11.4))||!!previousTrafficCheck?.(f);
 tick(tickHill);
 window.kh58HillState=()=>({...states,arrivals:{...states.arrivals},shops:{...states.shops},orders:{...orders},carts:stalls.map(s=>({id:s.id,at:s.at,atService:service(s)})),people:walkers.map(p=>({id:p.id,mode:p.mode,stage:p.stage,pos:p.pos})),
   trips:vehicles.map(o=>({id:o.bay.id,stage:o.stage,visible:o.model.visible,distance:o.distance,blocked:o.blocked,speed:o.f.speed,pos:o.model.position.toArray()}))});
})();
