// V21 emergency service: route graph from actual drivable road traces.
// One ambulance processes incidents in order; injured NPCs are held until
// the crew physically arrives with a stretcher and loads them.
const rescueGraph=[],rescueCells=new Map(),rescueCell=(u,v,s=4)=>Math.floor(u/s)+','+Math.floor(v/s);
function rescueAdd(u,v){
 if(!clearAt(u,v,.53,null))return;
 const key=rescueCell(u,v,1.05);if(rescueCells.has(key))return;
 rescueCells.set(key,rescueGraph.length);rescueGraph.push({u,v,edges:[]});
}
function rescueTrace(path){
 for(let i=1;i<path.length;i++){const [a,b]=path[i-1],[c,d]=path[i],L=Math.hypot(c-a,d-b);if(L<.001)continue;let n=Math.ceil(L/2.7);for(let j=0;j<=n;j++){let t=j/n,u=a+(c-a)*t,v=b+(d-b)*t;rescueAdd(u,v);for(let side of [-1,1])rescueAdd(u+side*(d-b)/L*1.35,v-side*(c-a)/L*1.35);}}
}
// Trace sparse waypoints instead of sampling every dense ribbon vertex.
for(const [w,p] of trails){if(w<3.4)continue;let a=[],last=null;for(const q of p){if(!last||Math.hypot(q[0]-last[0],q[1]-last[1])>=2.55){a.push(q);last=q;}}if(a.at(-1)!==p.at(-1))a.push(p.at(-1));rescueTrace(a);}
for(const p of [...links16,hillRoad,[[0,129],[0,209]]])rescueTrace(p);
for(const r of v13City.roads){if(!Number.isFinite(r.x+r.z+r.w+r.d)||r.fly)continue;const horizontal=r.w>r.d;rescueTrace(horizontal?[[r.x-r.w/2,r.z],[r.x+r.w/2,r.z]]:[[r.x,r.z-r.d/2],[r.x,r.z+r.d/2]]);}
const rescueBuckets=new Map();
for(let i=0;i<rescueGraph.length;i++){const a=rescueGraph[i],k=rescueCell(a.u,a.v);if(!rescueBuckets.has(k))rescueBuckets.set(k,[]);rescueBuckets.get(k).push(i);}
for(let i=0;i<rescueGraph.length;i++){
 const a=rescueGraph[i],cx=Math.floor(a.u/4),cz=Math.floor(a.v/4);
 for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++)for(const j of rescueBuckets.get((cx+dx)+','+(cz+dz))||[]){
  if(j<=i)continue;const b=rescueGraph[j],d=Math.hypot(a.u-b.u,a.v-b.v);if(d>4.25||d<.4)continue;
  if(!clearAt((a.u+b.u)/2,(a.v+b.v)/2,.48,null))continue;
  if(Math.abs(ridgeHeight(a.u,a.v)-ridgeHeight(b.u,b.v))>d*.65+.1)continue;
  a.edges.push([j,d]);b.edges.push([i,d]);
 }
}
// Label graph components once. Choose a reachable pickup road, not a
// straight-line teleport over rivers or through buildings.
let rescueComponents=0;for(let i=0;i<rescueGraph.length;i++){if(rescueGraph[i].component!==undefined)continue;let q=[i];rescueGraph[i].component=rescueComponents;for(let j=0;j<q.length;j++)for(const [n] of rescueGraph[q[j]].edges)if(rescueGraph[n].component===undefined){rescueGraph[n].component=rescueComponents;q.push(n);}rescueComponents++;}
function rescueNearest(u,v,component=null){let best=-1,d=Infinity;for(let i=0;i<rescueGraph.length;i++){const a=rescueGraph[i];if(component!==null&&a.component!==component)continue;let k=(a.u-u)**2+(a.v-v)**2;if(k<d){d=k;best=i;}}return best;}
function rescueRoute(au,av,bu,bv){
 let s=rescueNearest(au,av);if(s<0)return null;let goal=rescueNearest(bu,bv,rescueGraph[s].component);if(goal<0)return null;
 const N=rescueGraph.length,cost=new Float64Array(N).fill(Infinity),prev=new Int32Array(N).fill(-1),closed=new Uint8Array(N),heap=[];
 function push(id,f){let k=heap.length;heap.push([id,f]);while(k){let p=(k-1)>>1;if(heap[p][1]<=f)break;heap[k]=heap[p];k=p;}heap[k]=[id,f];}
 function pop(){let v=heap[0],last=heap.pop();if(heap.length){let k=0;while(k*2+1<heap.length){let j=k*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=last[1])break;heap[k]=heap[j];k=j;}heap[k]=last;}return v[0];}
 const target=rescueGraph[goal],h=i=>Math.hypot(rescueGraph[i].u-target.u,rescueGraph[i].v-target.v);
 cost[s]=0;push(s,h(s));while(heap.length){let i=pop();if(closed[i])continue;closed[i]=1;if(i===goal)break;for(const [j,d] of rescueGraph[i].edges){const n=cost[i]+d;if(n<cost[j]){cost[j]=n;prev[j]=i;push(j,n+h(j));}}}
 if(!Number.isFinite(cost[goal]))return null;let nodes=[];for(let i=goal;i>=0;i=prev[i]){nodes.push([rescueGraph[i].u,rescueGraph[i].v]);if(i===s)break;}nodes.reverse();
 return {path:nodes,length:cost[goal],start:s,goal,offroad:Math.hypot(target.u-bu,target.v-bv)};
}
const rescueAmbulance=group(street),rescueWhite=mat(0xecebe1,.52),rescueRed=mat(0xb73532,.61),rescueBlue=glow(0x257bff,2.5),rescueGlass=mat(0x4e6268,.28),rescueRubber=mat(0x202329,.92),rescueChrome=mat(0x9ba2a1,.42),rescueWheels=[];
// Original stylized ambulance with working lights and rolling wheels.
{
 box(rescueAmbulance,rescueRubber,0,.33,0,1.89,.3,4.7);box(rescueAmbulance,rescueWhite,0,1.16,-.43,1.95,1.73,3.55);box(rescueAmbulance,rescueWhite,0,.89,1.46,1.84,1.22,1.28);
 box(rescueAmbulance,rescueWhite,0,1.53,.93,1.84,.88,1.05);box(rescueAmbulance,rescueGlass,0,1.50,1.48,1.61,.59,.085,-.24);
 box(rescueAmbulance,rescueRubber,0,.7,2.14,1.83,.28,.15);box(rescueAmbulance,rescueChrome,0,.43,2.2,1.86,.14,.19);
 for(const side of [-1,1]){
  box(rescueAmbulance,rescueRed,side*.985,.98,-.42,.04,.29,3.53);box(rescueAmbulance,rescueGlass,side*.925,1.54,1.0,.045,.60,.83);box(rescueAmbulance,rescueGlass,side*.982,1.6,-.95,.044,.65,1.11);
  box(rescueAmbulance,rescueRed,side*1.008,1.48,-.12,.04,.6,.20);box(rescueAmbulance,rescueRed,side*1.008,1.48,-.12,.04,.20,.60);
  const label=group(rescueAmbulance,side*1.013,1.17,-.72);label.rotation.y=side*PI/2;banner(label,'AMBULANCE • 108',0,0,0,2.1,.23,'#b73532','#fff7dd');
  for(const z of [-1.40,1.42]){const pivot=group(rescueAmbulance,side*.91,.40,z);const wheel=cyl(pivot,rescueRubber,0,0,0,.39,.39,.23,18,0,0,PI/2);cyl(pivot,rescueChrome,side*.13,0,0,.21,.21,.038,12,0,0,PI/2);rescueWheels.push(pivot);}
  box(rescueAmbulance,sunshine,side*.64,.85,2.15,.37,.19,.08);box(rescueAmbulance,rescueRed,side*.78,.82,-2.24,.19,.37,.08);
 }
 box(rescueAmbulance,rescueGlass,-.47,1.55,-2.22,.70,.58,.045);box(rescueAmbulance,rescueGlass,.47,1.55,-2.22,.70,.58,.045);
 box(rescueAmbulance,rescueRed,0,1.0,-2.23,.26,.72,.03);box(rescueAmbulance,rescueRed,0,1.0,-2.24,.72,.26,.03);
 box(rescueAmbulance,rescueChrome,0,.54,-2.25,1.98,.16,.22);
}
const rescueLights=[box(rescueAmbulance,glow(0xf63837,3),-.46,2.19,.53,.49,.19,.23),box(rescueAmbulance,rescueBlue,.46,2.19,.53,.49,.19,.23)];
const rescueCrew=[veerMake(street),veerMake(street)];
for(const rig of rescueCrew){rig.model.traverse(o=>{if(!o.isMesh)return;let name=(o.name+' '+o.material.name).toLowerCase();if(/top|bottom/.test(name)){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(/top/.test(name)?0xe1e9dc:0x445b64);}});rig.r.visible=false;}
const rescueStretcher=group(street),rescueCot=mat(0x497d7c,.8);
box(rescueStretcher,rescueChrome,0,.64,0,.66,.12,1.92);box(rescueStretcher,rescueCot,0,.75,0,.61,.14,1.82);
for(let side of [-1,1]){for(let z of [-.68,.68]){rod3(rescueStretcher,rescueChrome,side*.28,.64,z,side*.28,.15,z,.035);cyl(rescueStretcher,rescueRubber,side*.28,.12,z,.105,.105,.075,12,0,0,PI/2);}box(rescueStretcher,rescueChrome,side*.34,.87,0,.046,.045,1.55);}
for(let z of [-1,1])box(rescueStretcher,rescueChrome,0,.72,z,.68,.062,.10);
rescueStretcher.visible=false;
const rescueF={u:kh21Hospital.bay[0],v:kh21Hospital.bay[1],heading:0,speed:0,wait:0,manual:false};
let rescueState='idle',rescueCase=null,rescuePlan=null,rescueIndex=0,rescuePhase=0,rescueSirenAt=0,rescueDelivered=0,rescueMissed=0,rescueWalk=null,rescueWalkIndex=0,rescueCurrentCot=null,rescueRouteLog=[];
rescueAmbulance.position.set(rescueF.u,ridgeHeight(rescueF.u,rescueF.v),rescueF.v);
v11Register(rescueF,'ambulance',2.25,.95,()=>rescueState!=='idle');
window.khAmbulanceMap=()=>({x:rescueF.u,z:rescueF.v,active:rescueState!=='idle'});
function rescueSetState(s){rescueState=s;rescuePhase=0;rescueRouteLog.push(s);if(rescueRouteLog.length>45)rescueRouteLog.shift();}
function rescueDriveTo(u,v){
 rescuePlan=rescueRoute(rescueF.u,rescueF.v,u,v);rescueIndex=0;return !!rescuePlan;
}
function rescueMove(dt){
 if(!rescuePlan||rescueIndex>=rescuePlan.path.length)return true;
 let remaining=dt*rescueF.speed,turn=0;
 const target=rescuePlan.path[rescueIndex],heading=Math.atan2(target[0]-rescueF.u,target[1]-rescueF.v);turn=Math.atan2(Math.sin(heading-rescueF.heading),Math.cos(heading-rescueF.heading));
 rescueF.heading+=turn*Math.min(1,dt*5.3);
 let blocked=false;
 for(const [f,s] of v11TrafficSpecs){if(f===rescueF||!s.enabled()||!Number.isFinite(f.u+f.v)||Math.abs(ridgeHeight(f.u,f.v)-ridgeHeight(rescueF.u,rescueF.v))>1.7)continue;let dx=f.u-rescueF.u,dz=f.v-rescueF.v,forward=dx*Math.sin(rescueF.heading)+dz*Math.cos(rescueF.heading),lateral=Math.abs(dx*Math.cos(rescueF.heading)-dz*Math.sin(rescueF.heading));if(forward>.25&&forward<2.5+s.front&&lateral<s.half+.83){blocked=true;break;}}
 if(!flight&&!inside&&Math.hypot(x-rescueF.u,z-rescueF.v)<3.6){let dx=x-rescueF.u,dz=z-rescueF.v;if(dx*Math.sin(rescueF.heading)+dz*Math.cos(rescueF.heading)>.3&&Math.abs(dx*Math.cos(rescueF.heading)-dz*Math.sin(rescueF.heading))<1.1)blocked=true;}
 // Remain stopped while blocked. Traffic normally yields to registered
 // ambulance like other live vehicles.
 const targetSpeed=blocked?0:12.5*Math.max(.22,1-Math.abs(turn)*.56);rescueF.speed+=(targetSpeed-rescueF.speed)*Math.min(1,dt*3.2);remaining=dt*rescueF.speed;
 while(remaining>0&&rescueIndex<rescuePlan.path.length){const [u,v]=rescuePlan.path[rescueIndex],dx=u-rescueF.u,dz=v-rescueF.v,d=Math.hypot(dx,dz);if(d<=remaining+.015){rescueF.u=u;rescueF.v=v;rescueIndex++;remaining-=d;}else{rescueF.u+=dx/d*remaining;rescueF.v+=dz/d*remaining;remaining=0;}}
 rescueAmbulance.position.set(rescueF.u,ridgeHeight(rescueF.u,rescueF.v),rescueF.v);rescueAmbulance.rotation.y=rescueF.heading;for(const w of rescueWheels)w.rotation.x+=dt*rescueF.speed/.39;
 if(rescueIndex>=rescuePlan.path.length){rescueF.speed=0;return true;}return false;
}
const rescueRear=()=>[rescueF.u-Math.sin(rescueF.heading)*2.7,rescueF.v-Math.cos(rescueF.heading)*2.7];
// Short walking path: use local grid A* where possible, fall back to a
// direct approach only if it remains collision-clear.
function rescueFootPath(start,end){
 const dist=Math.hypot(start[0]-end[0],start[1]-end[1]);
 let steps=Math.max(2,Math.ceil(dist/.6)),direct=true;for(let i=1;i<steps;i++){let t=i/steps;if(!clearAt(T.MathUtils.lerp(start[0],end[0],t),T.MathUtils.lerp(start[1],end[1],t),.22,null)){direct=false;break;}}
 if(direct)return [end];
 let minX=Math.floor(Math.min(start[0],end[0])-9),minZ=Math.floor(Math.min(start[1],end[1])-9),maxX=Math.ceil(Math.max(start[0],end[0])+9),maxZ=Math.ceil(Math.max(start[1],end[1])+9);
 if((maxX-minX)*(maxZ-minZ)>24000)return null;
 let W=maxX-minX+1,H=maxZ-minZ+1,key=(u,v)=>(v-minZ)*W+u-minX,xy=i=>[minX+i%W,minZ+Math.floor(i/W)],s=key(Math.round(start[0]),Math.round(start[1])),goal=key(Math.round(end[0]),Math.round(end[1]));
 let prev=new Int32Array(W*H).fill(-2),queue=[s];prev[s]=-1;
 for(let j=0;j<queue.length;j++){const i=queue[j];if(i===goal)break;let [u,v]=xy(i);for(let [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){let a=u+dx,b=v+dz;if(a<minX||a>maxX||b<minZ||b>maxZ)continue;let k=key(a,b);if(prev[k]!==-2||k!==goal&&!clearAt(a,b,.22,null))continue;prev[k]=i;queue.push(k);}}
 if(prev[goal]===-2)return null;let out=[];for(let i=goal;i!==s&&i>=0;i=prev[i])out.push(xy(i));out.reverse();out.push(end);return out;
}
function rescueStartWalk(from,to){
 rescueCurrentCot={u:from[0],v:from[1],yaw:rescueF.heading};rescueWalk=rescueFootPath(from,to);rescueWalkIndex=0;return !!rescueWalk;
}
function rescueCrewPose(moving,loaded,dt){
 if(!rescueCurrentCot)return;
 const c=rescueCurrentCot,dir=new T.Vector3(Math.sin(c.yaw),0,Math.cos(c.yaw)),center=new T.Vector3(c.u,ridgeHeight(c.u,c.v),c.v);
 rescueStretcher.visible=true;rescueStretcher.position.copy(center);rescueStretcher.rotation.y=c.yaw;
 rescueCrew.forEach((r,i)=>{r.r.visible=true;r.r.position.copy(center).addScaledVector(dir,i?1.25:-1.25);r.r.position.y=ridgeHeight(r.r.position.x,r.r.position.z);r.r.rotation.y=c.yaw;setAvatarAction(r,moving?'Walk':'Idle',dt);const side=new T.Vector3(dir.z,0,-dir.x);for(const [hand,sign] of [['Left',-1],['Right',1]]){const t=center.clone().addScaledVector(dir,i?1:-1).addScaledVector(side,sign*.23);t.y+=.83;v12Reach(r,[hand+'Arm',hand+'ForeArm',hand+'Hand'],t);}});
 if(loaded&&rescueCase){rescueCase.carry={x:c.u+dir.x*.78,z:c.v+dir.z*.78,y:center.y+.88,yaw:c.yaw};rescueCase.hidden=false;}
}
function rescueWalkStep(dt,loaded){
 if(!rescueWalk||!rescueCurrentCot)return true;let c=rescueCurrentCot,left=dt*(loaded?1.9:2.25);
 while(left>0&&rescueWalkIndex<rescueWalk.length){let [u,v]=rescueWalk[rescueWalkIndex],dx=u-c.u,dz=v-c.v,d=Math.hypot(dx,dz);if(d<.025){rescueWalkIndex++;continue;}let a=Math.atan2(dx,dz);c.yaw+=Math.atan2(Math.sin(a-c.yaw),Math.cos(a-c.yaw))*Math.min(1,dt*8);let m=Math.min(left,d);c.u+=dx/d*m;c.v+=dz/d*m;left-=m;if(m>=d-.005)rescueWalkIndex++;}
 rescueCrewPose(rescueWalkIndex<rescueWalk.length,loaded,dt);return rescueWalkIndex>=rescueWalk.length;
}
function rescueCrewHide(){rescueCrew.forEach(r=>r.r.visible=false);rescueStretcher.visible=false;rescueCurrentCot=null;}
function rescueFinish(){if(!rescueCase)return;rescueCase.state='hospital';rescueCase.hidden=true;rescueCase.carry=null;rescueDelivered++;rescueCrewHide();rescueCase=null;rescueSetState('idle');message('Ambulance · patient delivered to trauma centre');}
function rescueTick(dt){
 rescuePhase+=dt;
 if(rescueState==='idle'){
  rescueLights.forEach(o=>o.visible=false);
  if(combatQueue.length){const c=combatQueue.shift();rescueCase=c;if(!rescueDriveTo(c.x,c.z)||rescuePlan.offroad>32){rescueMissed++;c.state='waiting';combatQueue.push(c);rescueCase=null;rescueSetState('retry');}else{c.state='ambulance en route';rescueSetState('dispatch');message('Ambulance dispatched');}}
 }else if(rescueState==='retry'){if(rescuePhase>8)rescueSetState('idle');}
 else if(rescueState==='dispatch'){if(rescueMove(dt)){rescueCase.state='crew approaching';let rear=rescueRear();if(!rescueStartWalk(rear,[rescueCase.x,rescueCase.z])){rescueCase.state='waiting';combatQueue.push(rescueCase);rescueCase=null;rescueSetState('retry');rescueMissed++;}else rescueSetState('walk-to');}}
 else if(rescueState==='walk-to'){if(rescueWalkStep(dt,false))rescueSetState('lift');}
 else if(rescueState==='lift'){rescueCrewPose(false,false,dt);if(rescuePhase>=1.0){rescueCase.state='on stretcher';rescueCase.carry={x:rescueCase.x,z:rescueCase.z,y:ridgeHeight(rescueCase.x,rescueCase.z)+.88,yaw:rescueCurrentCot.yaw};let from=[rescueCurrentCot.u,rescueCurrentCot.v],to=rescueRear();if(!rescueStartWalk(from,to)){rescueWalk=[to];rescueWalkIndex=0;}rescueSetState('walk-back');}}
 else if(rescueState==='walk-back'){if(rescueWalkStep(dt,true))rescueSetState('load');}
 else if(rescueState==='load'){rescueCrewPose(false,true,dt);if(rescuePhase>=.9){rescueCase.hidden=true;rescueCase.state='in ambulance';rescueCase.carry=null;rescueCrewHide();if(rescueDriveTo(...kh21Hospital.bay))rescueSetState('return');else rescueSetState('retry-return');}}
 else if(rescueState==='retry-return'){if(rescuePhase>4&&rescueDriveTo(...kh21Hospital.bay))rescueSetState('return');}
 else if(rescueState==='return'){if(rescueMove(dt)){rescueCase.state='hospital unloading';let from=rescueRear();if(!rescueStartWalk(from,kh21Hospital.door)){rescueCurrentCot={u:from[0],v:from[1],yaw:rescueF.heading};rescueWalk=[kh21Hospital.door];rescueWalkIndex=0;}rescueSetState('unload');}}
 else if(rescueState==='unload'){if(rescueWalkStep(dt,true))rescueFinish();}
 let active=!['idle','retry'].includes(rescueState);if(active){rescueLights[0].visible=Math.floor(life*7)%2===0;rescueLights[1].visible=!rescueLights[0].visible;if((rescueState==='dispatch'||rescueState==='return')&&life>=rescueSirenAt&&Math.hypot(x-rescueF.u,z-rescueF.v)<34){rescueSirenAt=life+1.05;tone(580,.26,.035,'triangle');tone(770,.27,.035,'triangle',.26);}}
 combatRescueHUD.hidden=(!active&&!combatQueue.length)||mapOpen||settings.open||flight;
 if(!combatRescueHUD.hidden)combatRescueHUD.textContent='🚑 '+({dispatch:'Ambulance en route','walk-to':'Paramedics approaching',lift:'Preparing stretcher','walk-back':'Patient on stretcher',load:'Loading ambulance',return:'Transporting to hospital',unload:'Hospital arrival',retry:'Waiting for accessible road','retry-return':'Waiting for route'}[rescueState]||'Emergency service')+(combatQueue.length?' · '+combatQueue.length+' waiting':'');
}
updates.push(rescueTick);
window.khRescueDebug=()=>({state:rescueState,position:[rescueF.u,rescueF.v],speed:rescueF.speed,route:rescuePlan?{length:rescuePlan.length,steps:rescuePlan.path.length,index:rescueIndex,offroad:rescuePlan.offroad}:null,crew:rescueCrew.map(r=>r.r.visible),stretcher:rescueStretcher.visible,delivered:rescueDelivered,missed:rescueMissed,graph:rescueGraph.length,components:rescueComponents,history:rescueRouteLog.slice(),patient:rescueCase?.state});
window.kh21Test={
 place(u,v,a=0){review.pose(u,v,a,0);playerCamera(.1);combatUpdateHUD();return {x,z,clear:clearAt(x,z,.24,null)};},
 step(n,dt=.1){for(let i=0;i<n;i++){life+=dt;combatTick(dt);rescueTick(dt);combatAfter(dt);}return {combat:khCombatDebug(),rescue:khRescueDebug()};},
 shop(){return combatOpenShop();},equip(i){return combatEquip(i);},acquire(i){return combatAcquire(i);},close(){combatCloseShop();},reload(){return combatReloadStart();},
 aim(u,v,h=1.1){combatAim=true;for(let j=0;j<5;j++){const at=camera.position,dx=u-at.x,dz=v-at.z;yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(h-at.y,Math.hypot(dx,dz));playerCamera(.06);}return camera.position.toArray();},
 fire(){return combatFire();},route(u,v){const r=rescueRoute(...kh21Hospital.bay,u,v);return r&&{length:r.length,offroad:r.offroad,steps:r.path.length};},
 target(i=2){return kh21Range.targets[i].point.toArray();},
 worker(i=0){const p=combatWorkers[i];return {name:p.name,pos:p.root.position.toArray()};},
 crossBridge(){review.pose(200,-42,-PI/2,0);keys={KeyW:true,ShiftLeft:true};for(let i=0;i<140;i++)walk(.1);keys={};playerCamera(.1);return {x,z,crossed:x>265};},
 aimWorker(i=0,melee=false){const p=combatWorkers[i],q=combatNPCPoint(p),r=melee?1.35:4.5;for(let j=0;j<12;j++){let a=j*PI/6,u=q.x+Math.sin(a)*r,v=q.z+Math.cos(a)*r;if(!clearAt(u,v,.25,null))continue;this.place(u,v,a);this.aim(q.x,q.z,q.y);let origin=melee?new T.Vector3(x,ridgeHeight(x,z)+.96,z):camera.position.clone(),dir=combatAimDir();if(melee){dir.y=0;dir.normalize();}let h=combatRaycast(origin,dir,combatCurrent().reach,melee);if(h.npc===p)return {success:true,name:p.name,pos:[x,z]};}return {success:false};},
 // Test-only explicit case injection exercises the same real rescue state
 // machine; combat tests separately use aim and hit detection.
 injury(i=0){return combatIncapacitate(combatWorkers[i],'pistol');},
 render(){review.draw(performance.now()+16);},capture(){review.draw(performance.now()+16);return canvas.toDataURL('image/png');}
};
