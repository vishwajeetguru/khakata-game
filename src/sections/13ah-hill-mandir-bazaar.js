// Hill Mandir bazaar. Reuses village cart art without moving any original vendor.
(()=>{
 const plaza=[-168,-65],junction=[-168,-62.4],entrance=[-168,-71.37],scope=group(street);
 scope.name='Hill Mandir bazaar';scope.visible=false;
 const stalls=[
  {id:'marigold',at:[-159.60,-50.95],a:PI,half:[1.16,.76],name:'झेंडू · शेवंती',order:'झेंडू आणि शेवंतीचा हार',say:'ताजे झेंडू आणि शेवंतीचे हार!'},
  {id:'rose',at:[-156.72,-50.95],a:PI,half:[1.16,.76],name:'गुलाब · मोगरा',order:'गुलाब आणि मोगऱ्याचा गजरा',say:'गुलाब, मोगरा आणि गजरे मिळतील!'},
  {id:'puja',at:[-153.84,-50.95],a:PI,half:[1.16,.76],name:'पूजा साहित्य',order:'नारळ, गुलाल आणि कुंकू',say:'नारळ, गुलाल, कुंकू, उदबत्ती आणि दिवे!'},
  {id:'snack',at:[-150.96,-50.95],a:PI,half:[1.16,.82],name:'गरम नाश्ता',order:'वडापाव आणि भजी',say:'गरम भजी, वडापाव आणि भेळ!'},
  {id:'pani',at:[-148.08,-50.95],a:PI,half:[1.76,.81],name:'पाणीपुरी',order:'एक प्लेट पाणीपुरी',say:'एक प्लेट पाणीपुरी तयार आहे!'}
 ];
 const service=(s,depth=1.75,side=0)=>[s.at[0]+Math.sin(s.a)*depth+Math.cos(s.a)*side,s.at[1]+Math.cos(s.a)*depth-Math.sin(s.a)*side];
 const planar=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
 const v=new T.Vector3(),q=new T.Vector3(),pot=new T.IcosahedronGeometry(1,1);
 const walkers=[],vendors=[],vehicles=[],seatCount=2,orders={};
 const states={built:false,visible:false,arrivals:{auto:0,taxi:0,foot:0},departures:0,darshan:0,eating:0,shops:{}};
 const marketName='Hill Mandir Bazaar';
 destination(marketName,-158.25,-53.17,PI,-.05);iconTypes.push('market');point(-154.25,-51.08,marketName);
 const parkingName='Mahadev Ridge Parking',hattiName='हत्तीखाना · Hattikhana';
 destination(parkingName,-165.8,-51.63,0,-.07);iconTypes.push('auto');point(-166.1,-48.8,parkingName);
 destination(hattiName,-173.83,-45.43,PI/2,-.10);iconTypes.push('cow');point(-181.7,-45.5,hattiName);
 const parkSpots=[
  {u:-171.90,w:-47.62,kind:'taxi'},{u:-169.25,w:-47.52,kind:'auto'},
  {u:-167.20,w:-47.35,kind:'moto'},{u:-165.50,w:-47.35,kind:'scoot'},
  {u:-163.91,w:-47.35,kind:'cycle'}
 ];
 const parked64=[];
 const siteRails=[
  [-173.60,-52.55,-169.95,-52.55],[-163.7,-52.55,-162.36,-52.55],
  [-173.60,-52.55,-173.60,-44.50],[-173.60,-44.50,-162.36,-44.50],[-162.36,-44.50,-162.36,-52.55],
  [-188.40,-50,-175,-50],[-175,-50,-175,-41],[-175,-41,-188.40,-41],[-188.40,-41,-188.40,-50],
 ];
 for(const [ax,az,bx,bz] of siteRails){
  const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.55);
  for(let j=0;j<n;j++){const t=(j+.5)/n;block(ax+(bx-ax)*t,az+(bz-az)*t,.60,.60);}
 }
 // Protected pen fixtures, leaving the mid-pen roaming corridor open.
 for(const u of [-187.9,-184.14])for(const w of [-46.8,-42.7])block(u,w,.20,.20);
 block(-179,-42.20,1.72,.62);
 const ridgeConnect=trace([[-166.45,-54.24],[-162.65,-56.77],[-156.08,-57.68],[-151.31,-58.55],[-149.27,-61.94],[-151.02,-65.36],[-155.775905,-68.010011]],false,74);
 const ridgeParking=trace([[-166.45,-54.24],[-166.18,-52.62],[-166.16,-51.36]],false,18);
 trails.push([3.75,ridgeConnect,false],[3.32,ridgeParking,false]);
 const marketWalk=[[-165.80,-65.40],[-163.82,-61.02],[-161.60,-55.95],[-160.74,-53.66]];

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
 const bayRoad=trace([...toBay,bays[0].stop,bays[0].turn,bays[0].leave,...fromBay],false,66);
 const courtWalls=[[-172.77,-72.10,-172.77,-63.1],[-172.77,-63.10,-170.20,-63.10],[-163.27,-72.10,-163.27,-67.25]];
 const round64=[-166.70,-57.70],bell64=[-171.45,-70.32];
 const gateIndex=hillRoad.length-18,gate64=hillRoad[gateIndex],gateNext=hillRoad[gateIndex+1],gatePrev=hillRoad[gateIndex-1];
 const gateYaw=Math.atan2(gateNext[0]-gatePrev[0],gateNext[1]-gatePrev[1]);
 const gatePoint=u=>[gate64[0]+Math.cos(gateYaw)*u,gate64[1]-Math.sin(gateYaw)*u];
 for(const d of [-1,1])block(...gatePoint(d*4.96),1.30,1.30);
 for(const [au,aw,bu,bw] of courtWalls){
  const n=Math.ceil(Math.hypot(bu-au,bw-aw)/.44);
  for(let j=0;j<n;j++){const f=(j+.5)/n;block(au+(bu-au)*f,aw+(bw-aw)*f,.49,.49);}
 }
 block(...bell64,.71,.42);block(...round64,1.55,1.55);
 function surface(path,width,color,dy=.031){
  if(path.length<2)return;
  const weather=color===0x494a43,base=weather?new T.Color(color):null,colors=[],center=[path[0]],pts=[],ids=[],cols=Math.max(1,Math.min(25,Math.ceil(width/.25)));
  for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],n=Math.ceil(planar(a,b)/.24);
   for(let j=1;j<=n;j++){const t=j/n;center.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]);}
  }
  for(let i=0;i<center.length;i++){
   const a=center[Math.max(0,i-1)],b=center[Math.min(center.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
   for(let j=0;j<=cols;j++){
    const side=(j/cols-.5)*width,u=center[i][0]+side*dz/d,w=center[i][1]-side*dx/d;
    const k=pts.length/3;pts.push(u,ridgeHeight(u,w)+dy,w);
    if(weather){const v=1+.065*Math.sin(u*2.45+w*1.2)*Math.sin(w*3.8-u*.45)+.055*Math.sin(u*.8+w*1.5)+.09*Math.abs(side/width*2)**3;colors.push(base.r*v,base.g*v,base.b*v);}
    if(i&&j){const k0=k-cols-1;ids.push(k0-1,k0,k-1,k-1,k0,k);}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(ids);g.computeVertexNormals();
  if(weather)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return mesh(scope,g,new T.MeshStandardMaterial({color:weather?0xffffff:color,vertexColors:weather,roughness:.96,side:T.DoubleSide}),0,0,0);
 }
 function disc64(u,w,r,color,dy){
  const p=[u,ridgeHeight(u,w)+dy,w],indices=[],sides=32,rings=Math.max(2,Math.ceil(r/.24));
  for(let j=1;j<=rings;j++)for(let i=0;i<sides;i++){
   const a=i*PI*2/sides,x=u+r*j/rings*Math.cos(a),z=w+r*j/rings*Math.sin(a);
   const k=1+(j-1)*sides+i,n=1+(j-1)*sides+(i+1)%sides;
   p.push(x,ridgeHeight(x,z)+dy,z);
   if(j===1)indices.push(0,n,k);else indices.push(k-sides,n-sides,k,k,n-sides,n);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals();
  return mesh(scope,g,new T.MeshStandardMaterial({color,roughness:.96,side:T.DoubleSide}),0,0,0);
 }
 // Everything here uses the same terrain height function as feet and suspension.
 function quilt(ax,az,bx,bz,step,col,y,stone=false){
  const w=Math.ceil((bx-ax)/step),h=Math.ceil((bz-az)/step),p=[],ix=[],colors=[];
  const base=new T.Color(col),c=new T.Color();
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const u=ax+(bx-ax)*i/w,v=az+(bz-az)*j/h,u2=ax+(bx-ax)*(i+1)/w,v2=az+(bz-az)*(j+1)/h,gap=stone?.014:0;
   const start=p.length/3;
   c.copy(base).multiplyScalar(.91+((i*23+j*41)%17)*.012);
   for(const [a,b] of [[u+gap,v+gap],[u+gap,v2-gap],[u2-gap,v+gap],[u2-gap,v2-gap]]){
    p.push(a,ridgeHeight(a,b)+y,b);colors.push(c.r,c.g,c.b);
   }
   ix.push(start,start+1,start+2,start+2,start+1,start+3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(ix);g.computeVertexNormals();
  return mesh(scope,g,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94}),0,0,0);
 }
 const paintRoad=(points,width,dashes=true)=>{
  surface(points,width+.58,0x817969,.041);surface(points,width,0x494a43,.055);
  for(const d of [-1,1])surface(lane(points,d*(width*.5-.17)),.06,0xdcd4bd,.062);
  if(dashes)for(let i=3;i<points.length-3;i+=9)surface(points.slice(i,i+4),.071,0xe8e1d0,.064);
 };
 function fence63([ax,az,bx,bz],wood){
  const n=Math.ceil(Math.hypot(bx-ax,bz-az)/2.45),color=wood?0x765139:0x7e8981;
  for(let q=0;q<=n;q++){
   const u=ax+(bx-ax)*q/n,w=az+(bz-az)*q/n,y=ridgeHeight(u,w);
   if(q<n){const u2=ax+(bx-ax)*(q+1)/n,w2=az+(bz-az)*(q+1)/n,y2=ridgeHeight(u2,w2);
    for(const h of wood?[.48,.91,1.36]:[.50,.99])rod3(scope,color,u,y+h,w,u2,y2+h,w2,wood?.078:.034);}
   box(scope,color,u,y+(wood?.73:.52),w,wood?.15:.10,wood?1.49:1.12,wood?.15:.10);
  }
 }
 // All parking copies use the existing drivable assets. No original vehicle is moved.
 function parkGround64(u,w){return ridgeHeight(u,w)+(u>-173.59&&u<-162.37&&w>-52.54&&w<-44.51?.069:.035);}
 function parked63(p){
  const id='hill-parking-'+p.kind,a=PI;
  if(/^(moto|scoot|cycle)$/.test(p.kind)){
   const orig=rides.find(b=>!b.kh64Id&&(p.kind==='cycle'?b.cycle:p.kind==='scoot'?b.scoot:!b.scoot&&!b.cycle));
   if(!orig)return;
   const model=orig.model.clone(true);street.add(model);model.name=id;model.visible=true;
   const stand=orig.stand&&model.children[orig.model.children.indexOf(orig.stand)];
   const copy={name:orig.name+' · Hill parking',kh64Id:id,paint:orig.paint,model,stand,scoot:!!orig.scoot,cycle:!!orig.cycle,x:p.u,z:p.w,a:0,bx:p.u,bz:p.w,initial:0,parkHeight:parkGround64};
   model.position.set(p.u,parkGround64(p.u,p.w),p.w);model.rotation.set(0,a,model.userData.parkLean||0,'YXZ');
   rides.push(copy);parked64.push({id,model,ride:copy});return;
  }
  const auto=p.kind==='auto';if(!auto&&!v14Assets?.taxi)return;
  const model=auto?group(street):v14TaxiModel();model.name=id;
  if(auto)makeVehicleModel('auto-rickshaw',model,2.58,1.05,1.03);
  else model.userData.vehicleAsset='taxi';
  vehicleGroundShadow(model,auto?1.7:2.01,auto?2.85:4.3);
  const f={u:p.u,v:p.w,heading:a,speed:0,model,solids:[],kh64Id:id};
  const name=(auto?'Auto rickshaw':'Taxi')+' · Hill parking';
  const body=kh27Body(f,p.kind,auto?1.32:2.05,auto?.78:.89,()=>model.visible);body.kh38Rank=++kh38Order;kh38Bodies.set(f,body);
  function pose64(){
   const n=auto?1.01:1.53,s=Math.sin(f.heading),c=Math.cos(f.heading),u=f.u,w=f.v;
   model.position.set(u,parkGround64(u,w),w);
   model.rotation.set(-Math.atan2(parkGround64(u+s*n,w+c*n)-parkGround64(u-s*n,w-c*n),2*n),f.heading,0,'YXZ');
  }
  pose64();
  function driver64(){
   if(controlled||mounted)return;
   let vel=0;f.manual=true;
   pilot({name,vehicle:{f,model,height:auto?1.65:1.55,passenger:false,v13Kind:p.kind,v15Seat:auto?[0,.77,.62]:[-.34,.62,.63]},help:'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
    const thrust=+!!keys.KeyW-+!!keys.KeyS,boost=kh36Boost(thrust);
    vel+=(thrust*(thrust<0?3.9:auto?6.4:9.4)*(1+.24*boost)-vel)*Math.min(1,dt*(2.8+boost));
    if(keys.Space)vel*=Math.max(0,1-dt*11);
    const heading=f.heading+(+!!keys.KeyD-+!!keys.KeyA)*dt*1.19*Math.min(1,Math.abs(vel)/.8)*Math.sign(vel||1);
    const u=f.u+Math.sin(heading)*vel*dt,w=f.v+Math.cos(heading)*vel*dt;
    const pad=auto?.61:.71,reach=auto?.78:1.31;
    const clear=kh38CanDrive(f,u,w,heading)&&window.kh44AutoStaticSweep(f,u,w,heading,reach,pad);
    const crowds=window.kh58PedNear?.(u+Math.sin(heading)*reach,w+Math.cos(heading)*reach,pad+.39)||v8Victims().some(q=>{const r=q.root?.position;if(!r)return false;return Math.abs(r.x-model.position.x)<4&&Math.abs(r.z-model.position.z)<4&&kh27Distance(body,r.x,r.z,{u,v:w,heading})<.30;});
    if(clear&&!crowds){f.u=u;f.v=w;f.heading=heading;}else vel=0;
    f.speed=Math.abs(vel);f.v15Reverse=vel<0;pose64();x=f.u;z=f.v;yaw=f.heading+PI;where(x,z,yaw);
   },exit(){f.manual=false;f.speed=0;f.v15Reverse=false;yaw=f.heading+PI;pitch=0;}});
  }
  kh27Choices.push({f,name,visible:()=>model.visible,options:[['Driver',driver64]]});parked64.push({id,model,f,body});
 }
 window.kh64ParkingState=()=>parked64.map(({id,model,ride,f,body})=>({id,asset:model.userData.vehicleAsset||ride?.name,position:model.position.toArray(),active:!!(ride?mounted===ride:controlled?.vehicle?.f===f),speed:f?.speed??(mounted===ride?Math.abs(velocity):0),heading:f?.heading??ride?.a,halfwidth:body?.width,visible:model.visible}));
 function flag64(parent,x,y,z,size,flip=1){
  rod3(parent,0x5a503c,x,y-.83*size,z,x,y+.09*size,z,.026);
  const s=size*flip,g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute([x,y,z,x,y-.48*size,z,x+.49*s,y-.10*size,z+.16*size,x,y-.48*size,z,x+.97*s,y-.31*size,z-.028*size,x+.49*s,y-.10*size,z+.16*size],3));
  g.computeVertexNormals();mesh(parent,g,new T.MeshStandardMaterial({color:0xef7625,roughness:.96,side:T.DoubleSide}),0,0,0);
 }
 function terrace64(){
  // Traditional stone torana: both pillars are outside the drivable lanes.
  const y=Math.max(...[-4.1,0,4.1].map(d=>ridgeHeight(...gatePoint(d)))),g=group(scope,gate64[0],y,gate64[1]);
  g.rotation.y=gateYaw;g.name='Mahadev stone torana';
  const rock=[0xb2a490,0xbcb098,0xc0b39c,0xa99e88].map(c=>finish('block',c));
  for(const d of [-1,1]){
   const x=d*4.96,ground=ridgeHeight(...gatePoint(x))-y;
   box(g,rock[0],x,ground+.14,0,1.30,.29,1.28);
   for(let j=0;j<15;j++){
    const cy=.36+j*.326;box(g,rock[(j+1+(d===1?2:0))%4],x,cy,0,j<2?1.10:.88,.319,j<2?1.05:.89);
   }
   box(g,rock[1],x,5.01,0,1.13,.18,1.11);flag64(g,x,6.12,0,.79,d);
  }
  for(let j=0;j<19;j++){
   const a=j*PI/19+.002,b=(j+1)*PI/19-.002,shape=new T.Shape();
   const p=(t,r,h)=>[Math.cos(t)*r,5.12+Math.sin(t)*h];
   shape.moveTo(...p(a,4.52,1.43));shape.lineTo(...p(b,4.52,1.43));
   shape.lineTo(...p(b,5.39,2.15));shape.lineTo(...p(a,5.39,2.15));shape.closePath();
   mesh(g,new T.ExtrudeGeometry(shape,{depth:.92,bevelEnabled:false}),rock[j%4],0,0,-.46);
  }
  for(const d of [-1,1]){const plaque=group(g,0,6.88,d*.471);plaque.rotation.y=d===1?0:PI;banner(plaque,'श्री महादेव घाट',0,0,0,2.78,.40,'#77674e','#fff3d3');}
  flag64(g,0,7.96,0,.88,1);
  for(const [a,b,c,d] of courtWalls){
   const n=Math.ceil(Math.hypot(c-a,d-b)/.69),yaw=Math.atan2(d-b,c-a);
   for(let i=0;i<n;i++){
    const t=(i+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t,h=ridgeHeight(x,z),l=Math.hypot(c-a,d-b)/n;
    box(scope,rock[(i+1)%4],x,h+.20,z,l-.009,.40,.33,0,-yaw,0);
    box(scope,rock[1],x,h+.43,z,l-.012,.07,.43,0,-yaw,0);
   }
  }
  const [x,z]=bell64,b=group(scope,x,ridgeHeight(x,z),z);b.name='Mahadev courtyard bell stand';
  box(b,rock[0],0,.13,0,.83,.26,.60);
  for(const d of [-1,1])box(b,rock[1],d*.33,1.27,0,.14,2.37,.18);
  box(b,rock[2],0,2.44,0,.93,.20,.56);
  cyl(b,0xb79337,0,1.95,0,.12,.245,.43,14);
  cyl(b,0xd2a94e,0,1.73,0,.272,.275,.065,14);
  rod3(b,0x674b2b,0,1.90,0,0,1.51,0,.022);flag64(b,.37,2.93,0,.48,1);
  const [u,w]=round64,h=ridgeHeight(u,w);
  disc64(u,w,.94,0x786547,.18);
  for(let j=0;j<20;j++){
   const a=j*PI/10,ax=u+Math.cos(a)*.99,az=w+Math.sin(a)*.99,yy=ridgeHeight(ax,az);
   box(scope,rock[j%4],ax,yy+.143,az,.20,.286,.307,0,-a,0);
  }
  const tree=group(scope,u,h+.15,w);tree.name='Hattikhana road island tree';tree.scale.setScalar(4.90);
  for(const {g,m} of v8TreeGeometry[13])tree.add(new T.Mesh(g,m));
  for(const d of [-1,1])flag64(scope,u+d*.58,h+1.13,w+.59,.48,d);
  surface([[-174.27,-50.64],[-174.29,-49.0],[-174.27,-45.1]],.82,0x9a8866,.047);
 }
 function build63Layout(){
  terrace64();
  // Quiet courtyard: stone courses and a central path, no market objects on the shrine axis.
  quilt(-172.82,-72.28,-163.20,-62.66,.69,0xadada5,.062,true);
  quilt(-169.03,-72.67,-166.91,-62.64,.53,0xc3c3bb,.073,true);
  quilt(-161.12,-54.22,-145.95,-49.78,.78,0x9d9380,.060,true);
  quilt(-173.63,-52.6,-162.35,-44.45,.85,0x575d58,.064);
  paintRoad(ridgeConnect,3.75);
  paintRoad(ridgeParking,3.32,false);
  for(const p of [ridgeConnect[0],ridgeConnect.at(-1),ridgeParking[0]])disc64(...p,1.77,0x494a43,.057);
  // Mark crossings and separate the parked rows from the market walkway.
  surface([[-161.25,-53.72],[-146.15,-53.72]],.112,0xc4b998,.081);
  for(let j=0;j<6;j++)surface([[-162.68+j*.26,-57.82],[-162.68+j*.26,-55.23]],.106,0xe8dfc4,.100);
  for(const u of [-173.28,-170.66,-167.59,-165.95,-164.70,-163.64,-162.61]){
   surface([[u,-44.94],[u,-48.61]],.055,0xe5dac1,.081);
  }
  surface([[-173.28,-48.61],[-162.64,-48.61]],.052,0xe5dac1,.081);
  for(let i=0;i<siteRails.length;i++)fence63(siteRails[i],i>=5);
  for(const p of parkSpots)parked63(p);
  mark([-169.04,-52.58],2.65,'P · वाहनतळ');
  mark([-174.70,-45.30],2.55,'हत्तीखाना');
  // Lakeside shelter pedestal follows measured ground; each of the four posts has a separate terrain contact.
  quilt(-188.31,-49.89,-175.14,-41.09,1.1,0x978b59,.016);
  const ux=-186.03,wz=-44.75,roofY=Math.max(...[-187.9,-184.14].flatMap(u=>[-46.8,-42.7].map(w=>ridgeHeight(u,w))))+2.75;
  const shelter=group(scope,ux,roofY,wz);shelter.name='Hattikhana shade shelter';
  const roof=finish('metal',0x7f4b38);
  for(const d of [-1,1])box(shelter,roof,d*.98,0,0,2.11,.115,4.62,0,0,-d*.16);
  rod3(shelter,0x5c4c3c,0,.21,-2.31,0,.21,2.31,.075);
  for(const u of [-187.9,-184.14])for(const w of [-46.8,-42.7]){
   const ground=ridgeHeight(u,w),y=roofY-.17;box(scope,0x664c32,u,(ground+y)*.5,w,.18,y-ground,.18);
  }
  const h=group(scope,-184.8,ridgeHeight(-184.8,-43.05),-43.05);
  for(let j=0;j<4;j++)box(h,j%2?0xb59a51:0xc8ab63,(j%2-.5)*.68,.20+Math.floor(j/2)*.31,0,.62,.32,.53);
  const t=group(scope,-179,ridgeHeight(-179,-42.20)+.016,-42.20);
  box(t,0x797469,0,.14,0,1.72,.21,.62);
  box(t,0x497c73,0,.274,0,1.51,.04,.46);
  for(const d of [-1,1]){
   box(t,0xaaa292,0,.28,d*.27,1.73,.28,.09);box(t,0xaaa292,d*.814,.28,0,.09,.28,.53);
  }
  const foliage=[[-172.25,-71.77],[-163.74,-71.72],[-159.23,-69.32],[-145.85,-57.48],[-145.4,-51.8],[-174.14,-47.67],[-173.3,-41.8],[-162.35,-42.8],[-157.2,-48.7],[-151.62,-48.82]];
  const shrub=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),mat(0xffffff,.93),foliage.length*3),pose=new T.Object3D();
  const colors=[0x325f38,0x4e7139,0x627944];let n=0;
  for(const [u,w] of foliage)for(let j=0;j<3;j++){
   const x=u+(j-1)*.34,z=w+Math.sin(j*2.1)*.24,y=ridgeHeight(x,z);
   pose.position.set(x,y+.28+j*.13,z);pose.rotation.y=j*1.8;pose.scale.set(.48+j*.07,.44+j*.08,.48);pose.updateMatrix();
   shrub.setMatrixAt(n,pose.matrix);shrub.setColorAt(n++,new T.Color(colors[j]));
  }
  shrub.computeBoundingSphere();scope.add(shrub);
  // Small batched grass patches only on bare margins. Never cover the roads, stalls or lake.
  const margins=[[-173.2,-73.1],[-164.9,-74.5],[-160.3,-71.5],[-158.0,-47.0],[-154.2,-47.0],
   [-149.8,-47.6],[-145.4,-59.1],[-170.7,-41.7],[-174.5,-41.25],[-187.0,-39.9],[-184.6,-40.0]];
  const blade=new T.BufferGeometry();
  blade.setAttribute('position',new T.Float32BufferAttribute([-.15,0,0,.09,0,.01,-.14,.45,-.027,-.08,0,-.12,.07,0,-.08,.16,.36,-.20,-.05,0,.13,.08,0,.17,.06,.4,.26],3));
  blade.computeVertexNormals();
  const count=kh47Mobile?9:15;
  const grass=new T.InstancedMesh(blade,new T.MeshStandardMaterial({color:0xffffff,roughness:.98,side:T.DoubleSide}),margins.length*count);
  let g=0;
  for(const [u,w] of margins)for(let i=0;i<count;i++){
   const a=g*2.399963,r=.27*Math.sqrt(i),x=u+r*Math.cos(a),z=w+.82*r*Math.sin(a);
   pose.position.set(x,ridgeHeight(x,z)+.013,z);pose.rotation.y=a;pose.scale.setScalar(.49+(i%5)*.095);pose.updateMatrix();
   grass.setMatrixAt(g,pose.matrix);grass.setColorAt(g++,new T.Color([0x3b5523,0x657b3b,0x4e692a][i%3]));
  }
  grass.computeBoundingSphere();scope.add(grass);
  const trees=[[-176.02,-51.32],[-176.48,-40.21],[-168.64,-42.78],[-158.12,-44.64],[-145.5,-55.23],[-146.63,-62.71]].slice(0,kh47Mobile?4:6);
  for(const [i,[u,w]] of trees.entries()){
   const anchor=group(scope,u,ridgeHeight(u,w),w);anchor.scale.setScalar(3.15+i%3*.37);anchor.rotation.y=i*1.76;
   for(const {g,m} of v8TreeGeometry[[13,2,5][i%3]])anchor.add(new T.Mesh(g,m));
  }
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
  const flower=stalls[i%2],eat=stalls[i%3===2?3:4];
  const steps=[stepDef([plaza[0]+(i%2?.63:-.63),plaza[1]+(i%3-1)*.55]),
   stepDef([-168+(i%2?.65:-.65),-68.85]),stepDef(tem,'darshan',4.2+(i%4)*.9,peakTemple),
   stepDef([-168+(i%2?.8:-.8),-68.3]),...marketWalk.map(q=>stepDef(q)),stepDef(queue(flower,i),'shop',2.2+i%2*.8,flower.at)];
  if(i%2===1)steps.push(stepDef(queue(stalls[2],i),'shop',2.2,stalls[2].at));
  steps.push(stepDef(queue(eat,i),eat.id==='pani'?'eat':'shop',eat.id==='pani'?5.7:3.2,eat.at),
   ...marketWalk.slice().reverse().map(q=>stepDef(q)),...southWalk.slice().reverse().map(q=>stepDef(q)),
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
 const navStart=[-175.2,-72.3],navW=58,navH=60,spacing=.55;
 let terrainBoxes=null;
 function indexTerrain(){
  terrainBoxes=new Map();const size=3;
  for(const b of blocks){
   if(b.kh38VehicleProxy||b.kh23BusProxy)continue;
   const [u,w,hw,hd]=b;
   if(u+hw< -221||u-hw> -140||w+hd< -124||w-hd> -39)continue;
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
  build63Layout();
  surface(southWalk,2.18,0xa69a81,.083);
  surface([[-171.13,-57.26],[-171.15,-60.0],[-170.80,-61.5],[-169.30,-62.83]],1.55,0xac9c80,.083);
  paintRoad(bayRoad,3.44);for(const p of [bayRoad[0],bayRoad.at(-1)])disc64(...p,1.67,0x494a43,.057);
  mark([-170.95,-56.15],2.40,'ऑटो · टॅक्सी थांबा');
  mark([-160.15,-52.43],2.53,'महादेव घाट बाजार');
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
 window.kh58HillState=()=>({...states,arrivals:{...states.arrivals},shops:{...states.shops},orders:{...orders},layout:{temple:[-168,-75],court:[-172.78,-71.90,-163.20,-62.67],parking:parkSpots,pen:[-188.4,-50,-175,-41],ridge:ridgeConnect},carts:stalls.map(s=>({id:s.id,at:s.at,atService:service(s)})),people:walkers.map(p=>({id:p.id,mode:p.mode,stage:p.stage,pos:p.pos})),
   trips:vehicles.map(o=>({id:o.bay.id,stage:o.stage,visible:o.model.visible,distance:o.distance,blocked:o.blocked,speed:o.f.speed,pos:o.model.position.toArray()}))});
})();
