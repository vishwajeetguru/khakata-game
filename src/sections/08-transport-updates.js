const v7Pack={"bus":window.KHAssets["vehicles/bus"],"scooter":window.KHAssets["vehicles/scooter"],"cycle":window.KHAssets["vehicles/cycle"]};
const v7Geo={};
function v7Material(color,rough=.66,metal=.12,opts={}){return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:T.DoubleSide,...opts})}
// V14: compact quantized meshes from the supplied GLBs, decoded once and shared.
const v14Assets=window.akolaModels||null,v14Cache=new Map();
function v14Decode(s,C){if(Uint8Array.fromBase64)return new C(Uint8Array.fromBase64(s).buffer);let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)}
function v14Geometry(key,a){if(v14Cache.has(key))return v14Cache.get(key);let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(v14Decode(a[0],Int16Array),n=>n/1000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(v14Decode(a[1],Int8Array),n=>n/127),3));g.setAttribute('color',new T.BufferAttribute(v14Decode(a[2],Uint8Array),3,true));g.setIndex(new T.BufferAttribute(v14Decode(a[3],a[4]<65536?Uint16Array:Uint32Array),1));g.computeBoundingSphere();v14Cache.set(key,g);return g}
const v14Paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.08,side:T.DoubleSide}),v14Glazing=new T.MeshStandardMaterial({vertexColors:true,metalness:.05,roughness:.18,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
function v14Part(parent,key,a,glass=false){let m=new T.Mesh(v14Geometry(key,a),glass?v14Glazing:v14Paint);m.castShadow=!glass;m.receiveShadow=!glass;parent.add(m);return m}
function kh24BackupBus(root,why){
 kh24Warn('bus-detail','Detailed bus unavailable. Bus service is running with a simpler model.');
 const packRoot=group(root);
 try{
  if(!Array.isArray(v7Pack.bus)||!v7Pack.bus.length)throw Error('Missing backup bus mesh');
  const original=v7Model('bus',packRoot);root.userData.kh24BusSource='backup';return original;
 }catch(e){
  packRoot.removeFromParent();
  kh24Warn('bus-backup','Backup bus also unavailable. A lightweight bus keeps the routes playable.');
  const meshRoot=group(root),door=group(meshRoot,1.25,0,0);
  box(meshRoot,0xb5342a,0,1.38,0,2.55,1.67,7.82);
  box(meshRoot,0xe9d6ac,0,2.51,0,2.48,.39,7.75);
  box(meshRoot,0x4a6571,0,2.06,3.93,2.17,.61,.041);
  for(const side of [-1,1]){
   for(let n=0;n<6;n++)box(meshRoot,0x4a6571,side*1.29,2.05,-3.03+n*1.16,.033,.46,.91);
   for(const z of [-2.52,2.55])cyl(meshRoot,0x252828,side*1.28,.48,z,.47,.47,.26,14,0,0,Math.PI/2);
   box(meshRoot,0xe8bd69,side*.80,.84,3.95,.25,.19,.041);
  }
  box(door,0xe1cfaa,0,1.42,2.42,.08,1.56,.76);
  root.userData.kh24BusSource='lightweight';
  return {root:meshRoot,door};
 }
}
function v14BusModel(root){
 const valid=a=>a&&typeof a==='object'&&Object.keys(a).length>0;
 if(!valid(v14Assets?.bus)||!valid(v14Assets?.busFar))return kh24BackupBus(root,'Missing bus detail or distance model');
 let r=group(root),near=group(r),door=group(near),far=group(r);
 try{
  for(let [key,a] of Object.entries(v14Assets.bus))v14Part(key.startsWith('door')?door:near,'bus'+key,a,key.toLowerCase().includes('glass'));
  for(let [key,a] of Object.entries(v14Assets.busFar))v14Part(far,'busFar'+key,a,key.toLowerCase().includes('glass'));
  far.visible=false;root.userData.v14Bus={near,far,door};root.userData.kh24BusSource='detailed';return {root:r,door};
 }catch(e){r.removeFromParent();return kh24BackupBus(root,String(e));}
}
function v14TaxiModel(){if(!v14Assets)return v13Car(0xe4b633);let r=group(street);for(let [k,a] of Object.entries(v14Assets.taxi))v14Part(r,'taxi'+k,a,k==='glass');return r}
function v14LOD(model,dist){let a=model.userData.v14Bus;if(a){let near=dist<38;a.near.visible=near;a.far.visible=!near}}
function v14BusRoute(data){
 let path=data.path.slice(),stops=data.stops.slice(),last=path.at(-1);
 let points=[[last[0],last[1]],[4,125.8],[-1.7,126.9],[-1.7,143],[-1.7,195],[-1.7,215],[-1.7,262],[-26,262],[-49,262],[-49,217],[-2,217],[2.0,212],[1.8,195],[1.8,143],[1.8,128],[4,125.8],[11.6,125.8]];
 for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.8));for(let k=1;k<=n;k++)path.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);if(i===7)stops.push([path.length-1,'अकोला बस डेपो · Akola']);}
 return {path,stops}
}
function v14NPC(i){
 if(!v14Assets){let rig=makeAvatar(street,true);styleVillager(rig,i);return {root:rig.r,rig}}
 let a=v14Assets.npcs[i],geo=v14Geometry('npc'+i,a).clone(),root=group(street),m=new T.Mesh(geo,v14Paint);m.castShadow=true;m.receiveShadow=true;root.add(m);
 let p=geo.attributes.position,original=p.array.slice(),h=geo.boundingSphere?Math.max(...Array.from(original).filter((_,j)=>j%3===1)):1.7;
 return {root,v14NPC:true,mesh:m,original,h,phase:i*.63,gait:0,role:i};
}
function v14NPCPose(a,dt,moving,fallen,talking,running){
 let p=a.mesh.geometry.attributes.position,base=a.original,h=a.h; a.gait+=dt*(running?12:moving?7:2);let phase=a.gait,amp=moving?(running?.34:.21):.025;
 for(let j=0;j<base.length;j+=3){let X=base[j],Y=base[j+1],Z=base[j+2],y=Y/h,q=X<0?-1:1;let leg=y<.48?Math.pow((.48-y)/.48,1.2):0;let arm=y>.39&&y<.79&&Math.abs(X)>.19?Math.min(1,(Math.abs(X)-.19)*13)*Math.sin((y-.39)/.40*Math.PI):0;let wave=Math.sin(phase+q*Math.PI/2),step=wave*amp*leg,swing=-wave*amp*.59*arm; p.array[j]=X+(talking?Math.sin(phase*1.3)*.04*arm:0);p.array[j+1]=Y+Math.max(0,wave)*amp*.16*leg+(talking?.04*Math.abs(Math.sin(phase))*arm:0);p.array[j+2]=Z+step+swing+(talking?.12*arm:0)}
 p.needsUpdate=true;a.root.rotation.x=fallen?Math.PI/2:0;if(fallen)a.root.position.y+=.12;else a.mesh.position.y=moving?.018*Math.abs(Math.sin(phase)):0;
}

function v7Model(kind,root,paint=0xf4eee3){
 let g=group(root);if(!v7Geo[kind])v7Geo[kind]=v7Pack[kind].map(a=>{let h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(unpackVehicle(a.p,Float32Array),3));h.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.n,Int16Array),v=>v/32767),3));h.setIndex(new T.BufferAttribute(unpackVehicle(a.i,Uint16Array),1));h.computeBoundingSphere();return h});
 const busColors={0:0xb8b9b5,1:0x252725,2:0xb8b9b5,3:0x252725,4:0xb8b9b5,5:0x252725,6:0xb8b9b5,7:0x252725,8:0xb32728,9:0xe0c89e,10:0xe8c665,11:0xb52323,12:0xfce9c7,13:0x464b4a,14:0x575a54,15:0xcfc4a5,16:0x444544,17:0xe4dccc,18:0xbc2929,19:0x3f494b,20:0x8caab6,21:0x343837,22:0xf4c96b,23:0xf4c96b,24:0x424b4d,25:0x8caab6,26:0xe0bb52,27:0xc82d2d,28:0x3b3e3c,29:0x3b3e3c,30:0x262a29,31:0x444444,32:0x373a3a,33:0x6d6b62,34:0x53433c,35:0x59473d,36:0x383b38,37:0x383b38,38:0x6c5747,39:0x7b6552,40:0x8a8170,41:0x64665e,42:0x534a45,43:0x534a45};
 const palette=[v7Material(paint,.32,.25),v7Material(0x242729,.88,.03),v7Material(0xa4a7a2,.38,.6)];
 let door;v7Pack[kind].forEach((a,j)=>{let i=+a.name,glass=kind==='bus'&&[20,25].includes(i),mat=kind==='bus'?v7Material(busColors[i]||0x59564f,glass?.18:.62,glass?.04:.16,glass?{transparent:true,opacity:.22,depthWrite:false}:{}):palette[i];let m=new T.Mesh(v7Geo[kind][j],mat);m.castShadow=!glass;m.receiveShadow=true;g.add(m);if(kind==='bus'&&i===18)door=m;});root.userData.vehicleAsset={bus:'Mumbai BEST Bus',scooter:'Honda Activa',cycle:'Cycle Bike Lowpoly'}[kind];return {g,door};
}
busLife.model.clear();busLife.model.scale.setScalar(1);const v7Bus=v14BusModel(busLife.model);window.kh24BusSource=busLife.model.userData.kh24BusSource;vehicleGroundShadow(busLife.model,3.2,8.9);
banner(busLife.model,'BEST  •  खाकटा',0,2.31,3.99,1.33,.25,'#272827','#ffcf57');
for(let q of [-1,1]){let s=group(busLife.model,q*1.15,.97,-.35);s.rotation.y=q*PI/2;banner(s,'BEST  •  खाकटा',0,0,0,2.65,.24,'#a22526','#fff1ce')}
busLife.solids.forEach(b=>{b[2]=1.25;b[3]=1.25});
{
 // Mesh dimensions before world transforms. Exclude the separate door, decals and shadow.
 const model=busLife.model.userData.v14Bus?.near||v7Bus.root||v7Bus.g,bounds=new T.Box3();
 model?.traverse(m=>{if(!m.isMesh||!m.geometry||m.parent===v7Bus.door)return;m.geometry.computeBoundingBox();m.updateMatrix();bounds.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));});
 if(!bounds.isEmpty()){
  const {min,max}=bounds;
  if(max.z-min.z>5&&max.z-min.z<12&&max.x-min.x>1.3&&max.x-min.x<4.5)busLife.bounds={left:min.x,right:max.x,back:min.z,front:max.z};
 }
}
const v7Seats=[[.62,1.24,3.34],[.62,1.20,.95],[-.64,1.20,-.65],[.62,1.20,-1.80],[-.65,1.20,-2.70],[.62,1.20,-.50]];
function v7Sit(rig,model,seat,dt){rig.r.position.copy(model.position);rig.r.rotation.y=model.rotation.y;setAvatarAction(rig,'Sit idle (chair)',dt);rig.r.updateMatrixWorld(true);let hip=rig.nodes.find(n=>n.name==='Hips').getWorldPosition(new T.Vector3());rig.r.position.add(model.localToWorld(new T.Vector3(...seat)).sub(hip))}
const busPeople=Array.from({length:5},(_,i)=>{let rig=makeAvatar(street,true);styleVillager(rig,i+2);rig.r.scale.multiplyScalar(.90);return {rig,seat:v7Seats[i+1],state:'seat'}});
let v7StopToken='',v7Dwell=0,v7Door=0,v7Boarded=0,v7Alighted=0;
function v7BusTick(dt){
 let f=busLife,m=f.model,atStop=!f.manual&&f.wait>0&&f.speed<.1,token=f.laps+':'+f.i+':'+f.visited;
 if(atStop&&token!==v7StopToken){let first=!v7StopToken;v7StopToken=token;v7Dwell=0;f.wait=Math.max(f.wait,10.8);let exit=0,board=0;
 busPeople.forEach((p,i)=>{if(p.kh38Gone)return;if(first&&i>=2&&i<4||p.state!== 'seat'){if(board<2){p.state='board';p.queueSlot=board;p.stage=board++*1.65;p.counted=false;p.curb=null;p.queueSide=null}}else if(exit<2){p.state='alight';p.stage=exit++*.72;p.counted=false}else p.state='seat';});
 busPeople.filter(p=>p.state==='board').sort((a,b)=>a.seat[2]-b.seat[2]).forEach((p,i)=>{p.queueSlot=i;p.stage=i*1.65;});}
 if(atStop)v7Dwell+=dt;v7Door+=(+(atStop&&v7Dwell<9.6)-v7Door)*Math.min(1,dt*5);if(v7Bus.door){v7Bus.door.position.z=-.78*v7Door;v7Bus.door.position.x=-.05*v7Door;}
 let near=Math.hypot(x-f.u,z-f.v)<55||flight;
 for(let p of busPeople){
 if(p.kh38Gone)continue;
 if(p.state==='curb'){let c=p.curb;c.age+=dt;let d=Math.min(.9*dt,Math.max(0,4-c.age*.68)),u=c.x+Math.sin(c.a)*d,v=c.z+Math.cos(c.a)*d;if(clearAt(u,v,.18,null)){c.x=u;c.z=v}p.rig.r.position.set(c.x,ridgeHeight(c.x,c.z),c.z);p.rig.r.rotation.y=c.a;p.rig.r.visible=c.age<9&&(flight||Math.hypot(x-c.x,z-c.z)<55);if(p.rig.r.visible)setAvatarAction(p.rig,d>.01?'Walk':'Idle',dt);continue}
 p.rig.r.visible=near;if(!atStop||p.state==='seat'){if(near)v7Sit(p.rig,m,p.seat,dt);continue}
 let t=v7Dwell-p.stage,board=p.state==='board';
 if(board&&p.queueSide===null){p.queueSide=[-3,-3.55,-4.1].find(side=>[0,1,2].every(n=>{const w=m.localToWorld(new T.Vector3(side,0,3.64-n*1.02));return clearAt(w.x,w.z,.26,f);}))??0;}
 const lead=board?p.queueSlot||0:0,queueStart=3.7+lead*1.65,queueEnd=4.55+lead*1.65,advance=board?T.MathUtils.smoothstep(v7Dwell,queueStart,queueEnd):0;
 let points=board?[p.queueSide?[p.queueSide,0,3.64-(lead+1)*1.02*(1-advance)]:[-2.6,0,3.64],[-1.55,0,3.64],[-.90,.55,3.64],[p.seat[0],.78,p.seat[2]]]:[[p.seat[0],.78,p.seat[2]],[-.90,.55,3.64],[-1.55,0,3.64],[-2.7,0,3.64]];
 let q=Math.max(0,Math.min(2.999,((t-(board?4.65:.7))/(board?4.25:3.75))*3)),k=Math.floor(q),a=new T.Vector3(...points[k]),b=new T.Vector3(...points[k+1]),pos=a.clone().lerp(b,q-k);
 if(t<(board?4.65:.7)&&!board){if(near)v7Sit(p.rig,m,p.seat,dt);continue}
 if(q>=2.998){if(!p.counted){p.counted=true;if(board)v7Boarded++;else v7Alighted++}if(board){p.state='seat';if(near)v7Sit(p.rig,m,p.seat,dt);continue}}
 let wp=m.localToWorld(pos);if(pos.y<.1)wp.y=ridgeHeight(wp.x,wp.z);p.rig.r.position.copy(wp);p.rig.r.rotation.y=f.heading+Math.atan2(b.x-a.x,b.z-a.z);if(near)setAvatarAction(p.rig,q>=2.998||(t<(board?4.65:.7)&&!(board&&p.queueSide&&v7Dwell>queueStart&&v7Dwell<queueEnd))?'Idle':'Walk',dt);
 if(!board&&q>=2.998){p.state='curb';p.curb={x:wp.x,z:wp.z,a:f.heading-PI/2,age:0}}
 }
}
// Replace parked and moving bikes with the supplied geometry, keeping the original controls.
const scooterColors=[0xe9e9df,0x8a2338,0x203b62,0x49605b,0xa3a8ac,0x272832,0xc7a46d];
let v7Scooters=0;
function v7RideAsset(b){if(!b.scoot&&!b.cycle)return;b.model.clear();let p=b.scoot?scooterColors[v7Scooters++%scooterColors.length]:0x314c53;v7Model(b.scoot?'scooter':'cycle',b.model,p);let stand=group(b.model);rod3(stand,0x323638,.11,.35,-.22,.32,.015,-.27,.024);b.stand=stand;b.model.userData.parkLean=b.scoot?-.13:-.17;vehicleGroundShadow(b.model,b.scoot?1.05:.68,b.scoot?2.25:2.0);if(b.scoot)b.name='Honda Activa';else b.name='Cycle · साइकिल'}
for(let b of rides)v7RideAsset(b);
for(let [i,site] of [...marketUpdate.shops.slice(0,10),...homes.slice(0,10)].entries()){
 if(i%2)continue;let a=site.a??site.angle??0,found;
 for(let side of [-1,1])for(let d of [3.6,4.9,6.1]){let u=site.x+Math.cos(a)*d*side,z=site.z-Math.sin(a)*d*side;if(!found&&!roadNear(u,z,.75)&&[-.7,0,.7].every(t=>clearAt(u+Math.sin(a)*t,z+Math.cos(a)*t,.46,null)))found=[u,z]}
 if(found){let [bx,bz]=found,model=group(street,bx,ridgeHeight(bx,bz),bz),b={name:'Honda Activa',scoot:true,paint:v7Material(scooterColors[i%7]),model,x:bx,z:bz,a:a+PI,bx,bz,initial:a+PI};rides.push(b);v7RideAsset(b)}
}
function v7Park(){for(let b of rides){if(!b.stand)continue;let active=b===mounted;b.stand.visible=!active;if(!active){b.model.rotation.z=b.model.userData.parkLean;b.model.position.y=ridgeHeight(b.x,b.z)+.035}else{b.stand.visible=false}}}
v7Park();
// Road truck: independently moving cargo vehicle with a driver and a real localized footprint.
const cargoModel=group(street),v7Truck=routeFollower({...trafficRoutes.bus,stops:[]},5.8,1.2,Math.floor(trafficRoutes.bus.path.length*.66));
let truckWhite=0xe0bc7d,truckRust=0x91513a,truckDark=0x292c2c;box(cargoModel,truckDark,0,.42,0,1.85,.30,5.05);box(cargoModel,truckWhite,0,1.02,1.48,1.92,.83,1.62);box(cargoModel,truckWhite,0,1.90,.70,1.92,.79,.10);for(let q of [-1,1]){box(cargoModel,truckWhite,q*.91,1.78,2.23,.12,1.01,.12);box(cargoModel,truckWhite,q*.91,1.78,.73,.12,1.01,.12)}let truckGlass=v7Material(0x789da7,.15,.05,{transparent:true,opacity:.27,depthWrite:false});box(cargoModel,truckGlass,0,1.89,2.306,1.64,.64,.055);box(cargoModel,truckWhite,0,2.30,1.48,2.02,.15,1.78);box(cargoModel,0x594d3b,0,.9,-.73,2.03,.22,2.92);for(let q of [-1,1]){box(cargoModel,truckRust,q*.96,1.35,-.76,.12,.8,3.0);box(cargoModel,truckGlass,q*.977,1.88,1.49,.04,.53,1.16);for(let j=0;j<6;j++)box(cargoModel,0xd2a36c,q*1.04,1.35,-2.13+j*.53,.05,.64,.055);box(cargoModel,0xe4dfb6,q*.70,.99,2.32,.34,.24,.08);for(let z of [-1.68,1.7]){cyl(cargoModel,truckDark,q*.97,.48,z,.46,.46,.29,22,0,0,PI/2);cyl(cargoModel,0xb4ab96,q*1.13,.48,z,.25,.25,.045,18,0,0,PI/2)}}box(cargoModel,truckRust,0,1.35,-2.24,1.86,.8,.14);box(cargoModel,0x4b5944,0,1.79,-.8,1.9,.23,2.81);banner(cargoModel,'GOODS CARRIER',0,2.24,2.34,1.55,.18,'#332b23','#ffebba');vehicleGroundShadow(cargoModel,2.6,5.8);
const cargoRig=makeAvatar(street,true);let cargoSolid=[[v7Truck.u,v7Truck.v,1.05,1.05],[v7Truck.u,v7Truck.v,1.05,1.05]];blocks.push(...cargoSolid);
function v7TruckTick(dt){cargoModel.visible=false;cargoRig.r.visible=false;cargoSolid.forEach(b=>b[0]=99999);v7Truck.u=99999;v7Truck.v=99999;return;const f=v7Truck;let d=Math.hypot(f.u-x,f.v-z),ahead=(x-f.u)*Math.sin(f.heading)+(z-f.v)*Math.cos(f.heading),cross=(x-f.u)*Math.cos(f.heading)-(z-f.v)*Math.sin(f.heading);f.step(dt,(!flight&&d<5&&ahead>0&&Math.abs(cross)<1.5)||[busLife,autoLife,...parkedAutoFleet.filter(a=>a.f.active||a.f.manual).map(a=>a.f)].some(o=>Math.hypot(o.u-f.u,o.v-f.v)<7&&Math.abs((o.u-f.u)*Math.cos(f.heading)-(o.v-f.v)*Math.sin(f.heading))<1.9&&((o.u-f.u)*Math.sin(f.heading)+(o.v-f.v)*Math.cos(f.heading))>0));cargoModel.position.set(f.u,ridgeHeight(f.u,f.v),f.v);cargoModel.rotation.y=f.heading;cargoSolid.forEach((b,i)=>{let k=i?1.18:-1.18;b[0]=f.u+Math.sin(f.heading)*k;b[1]=f.v+Math.cos(f.heading)*k});cargoRig.r.visible=d<50||flight;if(cargoRig.r.visible)v7Sit(cargoRig,cargoModel,[-.56,1.20,1.57],dt)}
// Auto dispatch and drive collision handling. Reuse the existing parked collisions.
function v7OwnClear(f,u,v,r=.55){let s=f.solids||[],save=s.map(b=>b[0]);try{s.forEach(b=>b[0]=1e6);return clearAt(u,v,r,f)}finally{s.forEach((b,i)=>b[0]=save[i])}}
function v7AutoPose(f,model){model.position.set(f.u,ridgeHeight(f.u,f.v)+.015,f.v);model.rotation.y=f.heading;for(let b of f.solids||[]){b[0]=f.u;b[1]=f.v}}
function v7Connect(f){let route=trafficRoutes.bus.path,choices=route.map((p,i)=>({i,p,d:Math.hypot(p[0]-f.u,p[1]-f.v)})).sort((a,b)=>a.d-b.d),target;
 for(let o of choices.filter((o,j)=>j%4===0).slice(0,12)){let path=navPath([f.u,f.v],o.p);if(path&&path.length>0){target={...o,path};break}}
 if(!target)return false;f.connector=target.path;f.connectIndex=0;f.runner=routeFollower(trafficRoutes.bus,4.4,4,target.i);f.runner.wait=0;f.active=true;return true
}
function v7AutoTick(f,dt){if(f.manual||!f.active||f.kh37DriverOut){if(f.kh37DriverOut&&!f.manual)f.speed=0;return;}if(window.v11BlockCheck?.(f)){f.speed=0;return;}if(f.connector){let p=f.connector[f.connectIndex];if(!p){f.connector=null;return}let dx=p[0]-f.u,dz=p[1]-f.v,d=Math.hypot(dx,dz);if(d<.16){f.connectIndex++;return}let a=Math.atan2(dx,dz);f.heading+=Math.atan2(Math.sin(a-f.heading),Math.cos(a-f.heading))*Math.min(1,dt*5);let step=Math.min(d,dt*2.5),u=f.u+dx/d*step,v=f.v+dz/d*step;if(kh38StaticRoadProbe(()=>v7OwnClear(f,u,v,.44))){f.u=u;f.v=v;f.speed=2.5}else{f.speed=0;f.connector=null;f.active=false;message('Auto stopped: exit or drive around obstruction')}return}
 let r=f.runner;if(r){let before=[r.u,r.v,r.i,r.heading];r.step(dt,[busLife,v7Truck,autoLife].some(o=>o!==f&&Math.hypot(o.u-f.u,o.v-f.v)<4&&Math.abs((o.u-f.u)*Math.cos(f.heading)-(o.v-f.v)*Math.sin(f.heading))<1.4&&((o.u-f.u)*Math.sin(f.heading)+(o.v-f.v)*Math.cos(f.heading))>0));if(kh38StaticRoadProbe(()=>v7OwnClear(f,r.u,r.v,.48))){Object.assign(f,{u:r.u,v:r.v,heading:r.heading,speed:r.speed})}else{[r.u,r.v,r.i,r.heading]=before;f.speed=0}}
}
autoLife.model=autoLifeModel;autoLife.solids=[[autoLife.u,autoLife.v,.68,1.03]];blocks.push(...autoLife.solids);
for(let o of parkedAutoFleet){o.f.model=o.model;o.f.active=false;o.rig=makeAvatar(street,true);o.rig.r.scale.multiplyScalar(.91);}
function v7Traffic(dt){v7BusTick(dt);v7TruckTick(dt);v7AutoPose(autoLife,autoLifeModel);for(let o of parkedAutoFleet){v7AutoTick(o.f,dt);v7AutoPose(o.f,o.model);if(o.f.kh37DriverOut)continue;o.rig.r.visible=!(controlled?.vehicle?.f===o.f&&!controlled.vehicle.passenger)&&Math.hypot(o.f.u-x,o.f.v-z)<45;if(o.rig.r.visible)v7Sit(o.rig,o.model,[0,.88,.22],dt)}v7Park()}
const v7OrigDrive=driveLife;
driveLife=function(f,mode,model,solids=[],height=2,max=7,passenger=false){
 if(controlled||mounted)return;let auto=mode.includes('Auto'),bus=mode.includes('ST');if(!auto&&!bus)return v7OrigDrive(f,mode,model,solids,height,max,passenger);
 model=model||f.model;f.solids=f.solids||solids;if(bus&&f.speed>.25){message('Wait until the bus stops');return}
 const standing=parkedAutoFleet.find(o=>o.f===f),parked=!!standing;
 if(passenger&&f.kh37DriverOut){message('No driver available for this vehicle');return;}
 if(!passenger&&!kh37Relinquish(f,()=>standing?.rig||trafficDrivers.find(o=>o.f===f)?.rig,bus?1.31:.88))return;
 if(passenger&&parked&&!f.active){if(!v7Connect(f)){message('No clear road · use E to drive');return}}
 let vel=0;f.manual=!passenger;if(!passenger)f.speed=0;
 pilot({name:mode,vehicle:{f,model,height,passenger},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
 if(!passenger){if(f.v8Brake){vel*=.55;f.v8Brake=false}let throttle=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(throttle);vel+=(throttle*max*(1+.24*boost)-vel)*Math.min(1,dt*(3+boost));if(keys.Space)vel*=Math.max(0,1-dt*12);let a=f.heading+(+!!keys.KeyA-+!!keys.KeyD)*dt*(bus?.65:1.15)*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1);let u=f.u+Math.sin(a)*vel*dt,v=f.v+Math.cos(a)*vel*dt;let fits=kh38CanDrive(f,u,v,a)&&(!auto||window.kh44AutoStaticSweep?.(f,u,v,a,.64,.39)!==false)&&kh38StaticRoadProbe(()=>(bus?[-2.4,0,2.4]:[-.64,0,.64]).every(k=>v7OwnClear(f,u+Math.sin(a)*k,v+Math.cos(a)*k,bus?.83:.39)));if(fits){f.u=u;f.v=v;f.heading=a}else vel=0;f.speed=Math.abs(vel);if(bus){model.position.set(f.u,ridgeHeight(f.u,f.v),f.v);model.rotation.y=f.heading;f.solids.forEach((b,i)=>{let k=(i-1)*2.15;b[0]=f.u+Math.sin(a)*k;b[1]=f.v+Math.cos(a)*k})}else v7AutoPose(f,model)}
 x=f.u;z=f.v;yaw=f.heading+PI;where(x,z,yaw);
 },exit(){f.manual=false;f.speed=0;let a=f.heading,landing;for(let d of [2.0,-2.0,2.9,-2.9,4,-4]){let u=f.u+Math.cos(a)*d,v=f.v-Math.sin(a)*d;if(clearAt(u,v,.3,null)){landing=[u,v];break}}[x,z]=landing||safeNear(f.u+Math.cos(a)*3.4,f.v-Math.sin(a)*3.4,.35);if(!passenger){if(parked){f.active=false;f.connector=null;f.runner=null}else if(f.route){let best=0,d=Infinity;f.route.forEach((p,i)=>{let q=Math.hypot(p[0]-f.u,p[1]-f.v);if(q<d){d=q;best=i}});f.i=Math.max(0,best-1);f.wait=1.5}}yaw=a+PI;pitch=0}})
}
// Automatic clock and localized weather reactions.
let v7Sensitivity=1;
try{const look=Number(localStorage.getItem('kh28Sensitivity'));if([.45,.7,1,1.35,1.7].includes(look))v7Sensitivity=look;}catch{}let gameMinutes=7*60,autoClock=true,autoWeather=true,weatherLeft=80,wetLevel=0,wasRain=false;
const v7Clock=$('clock');document.body.append(v7Clock);v7Clock.className='v7clock';v7Clock.title='Click to advance time • N';const v7Periods=['Morning','Afternoon','Evening','Night'],v7Icons=['☀','☀','◐','☾'];
function v7Period(t){return t>=360&&t<720?0:t>=720&&t<1020?1:t>=1020&&t<1200?2:3}
let v7ClockCache="";function v7TimeLabel(){let t=Math.floor(gameMinutes),i=v7Period(t),cache=t+":"+raining;if(v7ClockCache===cache)return;v7ClockCache=cache;const [clock,suffix]=window.kh21Time(t).split(' ');v7Clock.innerHTML='<span aria-hidden="true">'+v7Icons[i]+'</span><b>'+clock+' <em>'+suffix+'</em></b><small>'+v7Periods[i]+(raining?' · Rain':'')+'</small>';if($('v7Time'))$('v7Time').textContent=v7Periods[i]+' · '+clock+' '+suffix}
function v7NextTime(){let i=(v7Period(gameMinutes)+1)%4;gameMinutes=[7*60,13*60,18*60,22*60][i];setClock(i);v7TimeLabel()}
v7Clock.onclick=v7NextTime;
let lastRoster=-10;let rainActors=new Map(),v7UmbrellaColors=[0x602938,0x24595e,0x354862,0xd49a35,0x424140];
function v7Umbrella(i){let root=group(street);cyl(root,v7UmbrellaColors[i%5],0,2.03,0,.08,.58,.24,12);rod3(root,0x454746,.11,1.12,0,.11,2.04,0,.013);root.visible=false;return root}
// Queue nearby NPC rain reactions instead of routing an entire crowd on one frame.
const v25RainQueue=new Map();
function v25RainNear(p){
 const v=p.root?.position;if(!v)return false;
 if(!flight)return Math.hypot(v.x-x,v.z-z)<=48;
 return camera.position.y-ridgeHeight(camera.position.x,camera.position.z)<65&&Math.hypot(v.x-camera.position.x,v.z-camera.position.z)<=48;
}
function v7RainRoster(){
 const list=[...folk.filter(p=>p!==anjali&&!p.mintReplacement&&!p.tea&&!p.cartVendor),...mintPeople.filter(p=>p.route)];
 for(const [i,p] of list.entries())if(!p.v8Fallen&&!rainActors.has(p)&&!v25RainQueue.has(p)&&v25RainNear(p))v25RainQueue.set(p,i);
}
function v25RainStepRoster(){
 let registered=0;
 for(const [p,i] of v25RainQueue){
  v25RainQueue.delete(p);
  if(p.v8Fallen||rainActors.has(p)||!v25RainNear(p))continue;
  const v=p.root.position,s={i,p,path:null,n:0,hidden:false,umbrella:null,home:[v.x,v.z]};
  let searched=false;
  if(i%3===0){
   let door=null,best=28;
   for(const h of homes){const d=Math.hypot(h.point[0]-v.x,h.point[1]-v.z);if(d<best){best=d;door=h;}}
   if(door){searched=true;s.path=navPath([v.x,v.z],door.point,2400);}
  }
  if(!s.path?.length){s.path=null;s.umbrella=v7Umbrella(i);}
  rainActors.set(p,s);
  if(++registered>=2||searched)break;
 }
}
// Rain particles appear immediately; roads only start collecting water after sustained rain.
function kh24AdvanceWetness(wet,age,rain,dt){
 const time=Math.max(0,dt),delay=3.5;
 if(!rain)return Math.max(0,wet-time/55);
 const wetTime=Math.max(0,age+time-delay)-Math.max(0,age-delay);
 return Math.min(1,wet+wetTime/12);
}
function kh24SetRoadWetness(level){
 if(wetLevel===0&&level>0)dirty=true;
 wetLevel=level;atmosphere.rainRoad.value=level;
 const road=$('roadBtn'),label=(level>.5?'Wet':level>0?'Damp':'Dry')+' road · P';
 if(road.textContent!==label)road.textContent=label;
}
function kh24ManualRoad(){kh24RoadOverride=wetLevel>.5?0:1;kh24SetRoadWetness(kh24RoadOverride);dirty=true;}
function v7Weather(dt){
 if(autoClock){gameMinutes=(gameMinutes+dt)%1440;let p=v7Period(gameMinutes);if(p!==hour)setClock(p)}v7TimeLabel();
 if(autoWeather){weatherLeft-=dt;if(weatherLeft<=0){toggleRain();weatherLeft=raining?37:100}}
 if(raining){if(!wasRain||life-lastRoster>2){lastRoster=life;v7RainRoster()}v25RainStepRoster()}else if(v25RainQueue.size){v25RainQueue.clear()}
 if(!raining&&wasRain){for(let [p,s] of rainActors){p.khShelter=false;p.khRainHidden=false;if(s.umbrella)street.remove(s.umbrella);if(p.route){p.root.visible=true;p.route.path=null}}rainActors.clear()}
 wasRain=raining;
 kh24SetRoadWetness(kh24RoadOverride??kh24AdvanceWetness(wetLevel,kh24RainAge,raining,dt));
 if(raining)kh24RainAge+=Math.max(0,dt);
 for(let [p,s] of rainActors){if(p.v8Fallen){if(s.umbrella)s.umbrella.visible=false;continue}let v=p.root.position;if(s.path){p.khShelter=true;let dest=s.path[s.n];if(!dest){s.hidden=true;p.khRainHidden=true;p.root.visible=false;if(p.head)p.head.userData.mask.visible=false;continue}let dx=dest[0]-v.x,dz=dest[1]-v.z,d=Math.hypot(dx,dz);if(d<.13){s.n++;continue}let k=Math.min(d,dt*2.65);v.x+=dx/d*k;v.z+=dz/d*k;if(p.route)v.y=ridgeHeight(v.x,v.z);p.root.rotation.y=Math.atan2(dx,dz)}else if(s.umbrella){s.umbrella.position.set(v.x+.11,ridgeHeight(v.x,v.z),v.z);s.umbrella.visible=Math.hypot(v.x-x,v.z-z)<45||flight}}
}
for(let shop of marketUpdate.shops.filter(s=>s.label.includes('पान'))){person(shop.x-Math.sin(shop.a)*.12,shop.z-Math.cos(shop.a)*.12,shop.a,null,null,'पानवाला',true);let p=folk.at(-1);p.cartVendor=true;p.angle=shop.a;p.root.rotation.y=shop.a}
// Full-screen game pause/settings UI, preserving the existing live world.
settings.innerHTML=`<div class="v7setting"><div class="v7wordmark"><small>खाकटा गाउँ</small><strong>KHAKATA</strong><span>VILLAGE OPEN WORLD</span></div><div class="v7pause">Ⅱ &nbsp; GAME PAUSED</div><button id="khClose" class="v7resume">▶ &nbsp; RESUME GAME <span>ESC</span></button><nav id="v7Tabs"><button data-tab="visual" class="active">Graphics</button><button data-tab="game">Game</button><button data-tab="controls">Controls</button><button data-tab="audio">Audio</button></nav><div class="v7panel" data-panel="visual"><h2>Graphics & camera</h2><label>Quality<select id="v7Quality"><option value="0">Automatic</option><option value="1">High</option><option value="2">Low</option></select></label><button class="kh21Choice" id="kh34GraphicsRetry" type="button" hidden>Retry standard graphics</button><label>Camera<select id="khCamera"><option value="first">First person</option><option value="third">Third person</option></select></label><label>Shoulder view<select id="v7Shoulder"><option value="left">Left</option><option value="center" selected>Center</option><option value="right">Right</option></select></label><label>Third-person movement camera<select id="kh40WalkCamera"><option value="manual">Manual</option><option value="follow">GTA-style Follow</option></select></label><button id="v7Recenter" type="button">Recenter camera</button><button id="v7Full">Toggle fullscreen</button></div><div class="v7panel" data-panel="game" hidden><h2>Village settings</h2><label>Automatic clock<input type="checkbox" id="v7AutoTime" checked></label><label>Time<button id="v7Time">Morning</button></label><label>Automatic weather<input type="checkbox" id="v7AutoRain" checked></label><label>Rain<button id="v7Rain">Toggle rain</button></label><button id="v7Wet">Wet / dry road</button><div class="v7row"><button id="v7Home">Home</button><button id="v7Map">Village map</button></div></div><div class="v7panel" data-panel="controls" hidden><h2>Controls</h2><label>On-screen controls<input id="v7Pad" type="checkbox"></label><label>Look sensitivity<select id="v7Look"><option value="0.45">Very low</option><option value="0.7">Low</option><option value="1" selected>Normal</option><option value="1.35">High</option><option value="1.7">Very high</option></select></label><div class="v7controls"><span><kbd>W A S D</kbd> Walk / drive</span><span><kbd>SHIFT</kbd> Run</span><span><kbd>E</kbd> Ride / exit</span><span><kbd>I</kbd> Drive bus / auto</span><span><kbd>U</kbd> Passenger</span><span><kbd>C</kbd> Camera</span><span><kbd>Q</kbd> Eagle view</span><span><kbd>M</kbd> Map</span><span><kbd>F</kbd> Interact</span><span><kbd>Y</kbd> Rain</span><span><kbd>B</kbd> Horn</span><span><kbd>N</kbd> Time</span></div><div class="v7row"><button id="v7Ride">Ride / passenger</button><button id="v7Drive">Drive nearby</button></div></div><div class="v7panel" data-panel="audio" hidden><h2>Audio</h2><label>Village sound<button id="v7Sound">Toggle sound</button></label></div><footer>V13 &nbsp; • &nbsp; KHAKATA / NAGAR</footer></div>`;
const kh34RetryButton=$('kh34GraphicsRetry');
kh34RetryButton.hidden=!kh34Forced;
if(kh34Forced)kh34RetryButton.textContent='Restart with High graphics';
kh34RetryButton.onclick=()=>{const u=new URL(location.href);u.searchParams.set('graphics','high');location.replace(u.href);};
function v7Open(){if(settings.open)return;window.kh27SeatClose?.();keys={};kh50RefreshGraphics();$('v7Quality').title='Resolution and performance preset';$('khCamera').value=thirdPerson?'third':'first';$('v7AutoTime').checked=autoClock;$('v7AutoRain').checked=autoWeather;$('v7Rain').textContent=raining?'Rain on':'Rain off';v7TimeLabel();villageSounds.pause(true);$('v7Sound').textContent=villageSounds.muted?'Unmute sound':'Mute sound';$('v7Pad').checked=window.KHMobile.isMobile()&&!document.body.classList.contains('kh21PadOff');$('v7Look').value=String(v7Sensitivity);$('v7Shoulder').value=window.kh28CameraOptions().shoulder;$('kh40WalkCamera').value=window.kh40FollowMode?.()??'manual';settings.showModal();window.kh20MenuOpen?.(settings,gameMinutes,raining);}
function v7Close(){settings.close();settings.classList.remove('kh48Editing');keys={};villageSounds.pause(false);last=performance.now();$('khGear').focus({preventScroll:true});}
$('khGear').onclick=v7Open;$('khClose').onclick=v7Close;
const kh50Close=document.createElement('button');kh50Close.type='button';kh50Close.id='kh50CloseSettings';kh50Close.setAttribute('aria-label','Close settings');
kh50Close.innerHTML='<span aria-hidden="true">×</span><span>Close</span>';
kh50Close.onclick=()=>{if(settings.open)v7Close();};settings.append(kh50Close);
function kh50GraphicsHint(){
 const b=document.createElement('button');b.type='button';b.id='kh50GraphicsHint';b.setAttribute('aria-label','Open graphics settings');
 const dot=document.createElement('span');dot.className='kh50ProfileDot';dot.textContent='◈ ';
 const label=document.createElement('span');label.className='kh50ProfileText';b.append(dot,label);
 b.onclick=()=>{b.remove();v7Open();settings.querySelector('[data-tab="visual"]')?.click();};
 document.body.append(b);kh50RefreshGraphics();setTimeout(()=>b.remove(),8500);
}
settings.addEventListener('cancel',e=>{e.preventDefault();v7Close()});
settings.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{settings.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));settings.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)});
$('v7Pad').onchange=e=>{document.body.classList.toggle('kh21PadOff',!e.target.checked);$('pad').style.display=e.target.checked?'grid':'none';};$('v7Look').onchange=e=>{v7Sensitivity=+e.target.value;try{localStorage.setItem('kh28Sensitivity',String(v7Sensitivity));}catch{}};$('v7Shoulder').onchange=e=>window.kh28Shoulder(e.target.value);$('kh40WalkCamera').onchange=e=>window.kh40FollowMode?.(e.target.value);$('v7Recenter').onclick=()=>{v7Close();window.kh28CameraRecenter();};$('khCamera').onchange=e=>chooseCamera(e.target.value);$('v7Quality').onchange=e=>{const n=+e.target.value;kh20Quality(n);try{localStorage.setItem('kh50Quality',String(n));}catch{}};$('v7Full').onclick=()=>$('wide').click();$('v7AutoTime').onchange=e=>autoClock=e.target.checked;$('v7Time').onclick=v7NextTime;$('v7AutoRain').onchange=e=>autoWeather=e.target.checked;$('v7Rain').onclick=()=>{toggleRain();weatherLeft=raining?37:100;$('v7Rain').textContent=raining?'Rain on':'Rain off'};$('v7Wet').onclick=kh24ManualRoad;$('v7Home').onclick=()=>{v7Close();$('family').click()};$('v7Map').onclick=()=>{v7Close();toggleMap()};$('v7Ride').onclick=()=>{v7Close();let a=nearestAct('KeyU');a?a.fn():interactBike()};$('v7Drive').onclick=()=>{v7Close();let a=nearestAct('KeyI');a?a.fn():message('Move closer to a vehicle')};$('v7Sound').onclick=()=>{$('khSound').click();$('v7Sound').textContent=villageSounds.muted?'Unmute sound':'Mute sound'};
document.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(settings.open)v7Close();else if(mapOpen)toggleMap();else v7Open();}return}if(settings.open){if(settings.kh22Key?.(e)){e.preventDefault();e.stopImmediatePropagation();return;}if(e.target.tagName!=='SELECT'&&e.target.tagName!=='INPUT'&&e.target.tagName!=='BUTTON')e.preventDefault();e.stopPropagation();return}if(e.target?.closest?.('input,textarea,[contenteditable]'))return;if(e.code==='KeyN'&&!e.repeat){e.stopImmediatePropagation();v7NextTime()}if(e.code==='KeyY'&&!e.repeat){weatherLeft=raining?100:37}},true);
$('roadBtn').onclick=kh24ManualRoad;
v7TimeLabel();
window.v7Test={state(){return {time:gameMinutes,rain:raining,wet:wetLevel,umbrellas:[...rainActors.values()].filter(s=>s.umbrella).length,shelter:[...rainActors.values()].filter(s=>s.path).length,hidden:[...rainActors.values()].filter(s=>s.hidden).length,boarded:v7Boarded,alighted:v7Alighted,busDoor:v7Door,bus:[busLife.u,busLife.v],truck:[v7Truck.u,v7Truck.v],autos:parkedAutoFleet.map(o=>({p:[o.f.u,o.f.v],active:o.f.active,manual:o.f.manual,solids:o.f.solids.length,heading:o.f.heading,connector:o.f.connector?.length})),scooters:rides.filter(b=>b.scoot).length,cycles:rides.filter(b=>b.cycle).length,panVendors:marketUpdate.shops.filter(s=>s.label.includes('पान')).length,parkedLean:rides.filter(b=>b.stand&&b!==mounted).map(b=>b.model.rotation.z),settings:settings.open,player:window.vehicleViewDebug()}},auto(i,passenger){if(controlled)land();let o=parkedAutoFleet[i];x=o.f.u;z=o.f.v;driveLife(o.f,passenger?'Auto Passenger':'Auto Driver',o.model,o.f.solids,1.65,6,passenger);return !!controlled},step(s,drive=false){for(let k=0;k<s*10;k++){life+=.1;if(drive)keys.KeyW=true;v7Weather(.1);busLife.testStep(.1);v7Traffic(.1);if(controlled)controlled.update(.1);playerCamera(.1)}keys={}},rain(v){if(raining!==v)toggleRain()},clock(v){gameMinutes=v;v7Weather(0)},busStop(){busLife.wait=12;busLife.speed=0;},exit(){if(controlled)land()},menu:v7Open};

// V8: geometry from the three supplied GLB archives. Source images were not included.
// Reconstruct foliage textures and materials without altering the shared original game world.
