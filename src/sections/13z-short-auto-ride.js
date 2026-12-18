// Explicit passenger trips take the shortest checked path on the village road grid.
const kh39Runs=new WeakMap(),kh39Autos=new Set([autoLife,...parkedAutoFleet.map(a=>a.f)]);
const kh39Cell=(u,v)=>inNav(u,v)&&!solid[gridId(u,v)]&&roadCost[gridId(u,v)]===1;
function kh39RoadLine(f,a,b,connector=false){
 const dx=b[0]-a[0],dz=b[1]-a[1],n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.37));
 return kh38StaticRoadProbe(()=>{
  let old=groundFor(...a);
  for(let i=1;i<=n;i++){
   const u=a[0]+dx*i/n,v=a[1]+dz*i/n,h=groundFor(u,v);
   if((!connector&&!kh39Cell(Math.round(u),Math.round(v)))||Math.abs(h-old)>.45||!v7OwnClear(f,u,v,.69))return false;
   old=h;
  }
  return true;
 });
}
function kh39RoadCells(f,u,v,range,from=[u,v],limit=5){
 const result=[];
 for(let b=Math.floor(v-range);b<=Math.ceil(v+range);b++)for(let a=Math.floor(u-range);a<=Math.ceil(u+range);a++){
  const d=Math.hypot(u-a,v-b);if(d<=range&&kh39Cell(a,b))result.push({id:gridId(a,b),p:[a,b],d});
 }
 result.sort((a,b)=>a.d-b.d);
 return result.filter(o=>kh39RoadLine(f,from,o.p,true)).slice(0,limit);
}
const kh39Directions=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
function kh39Shortest(starts,goals,walk,edge){
 if(!starts.length||!goals.size)return null;
 const g=new Map(),prev=new Map(),closedNodes=new Set(),heap=new NavHeap(),entries=[...goals.values()];
 const estimate=(u,v)=>{let d=Infinity;for(const o of entries)d=Math.min(d,Math.hypot(u-o.p[0],v-o.p[1])+o.terminal);return d;};
 for(const s of starts){if(s.d>=(g.get(s.id)??Infinity))continue;g.set(s.id,s.d);prev.set(s.id,-1);heap.push(s.id,s.d+estimate(...s.p));}
 let best=null;
 while(heap.items.length&&closedNodes.size<18000){
  const [i,score]=heap.pop();if(closedNodes.has(i))continue;if(best&&score>=best.cost-1e-6)break;
  closedNodes.add(i);const at=coords(i),step=g.get(i),end=goals.get(i);
  if(end&&(!best||step+end.terminal<best.cost))best={i,end,cost:step+end.terminal};
  for(const [a,b] of kh39Directions){
   const u=at[0]+a,v=at[1]+b,j=gridId(u,v);
   if(closedNodes.has(j)||!walk(u,v)||a&&b&&(!walk(at[0]+a,at[1])||!walk(at[0],at[1]+b))||!edge(at,[u,v]))continue;
   const next=step+(a&&b?Math.SQRT2:1);if(next>580||next>=(g.get(j)??Infinity))continue;
   g.set(j,next);prev.set(j,i);heap.push(j,next+estimate(u,v));
  }
 }
 if(!best)return null;
 const grid=[];for(let i=best.i;i!==-1;i=prev.get(i))grid.push(coords(i));
 return {path:grid.reverse(),stop:best.end.stop,cost:best.cost};
}
function kh39AutoFits(f,u,v,a){
 return kh38CanDrive(f,u,v,a)&&window.kh44AutoStaticSweep?.(f,u,v,a,.72,.53)!==false&&kh38StaticRoadProbe(()=>[-.72,0,.72].every(k=>v7OwnClear(f,u+Math.sin(a)*k,v+Math.cos(a)*k,.53)));
}
function kh39CanStart(f,o){
 const du=o.p[0]-f.u,dv=o.p[1]-f.v;
 if(Math.hypot(du,dv)<.12)return true;
 const a=Math.atan2(du,dv),err=Math.atan2(Math.sin(a-f.heading),Math.cos(a-f.heading));
 return [1/3,2/3,1].every(t=>kh39AutoFits(f,f.u,f.v,f.heading+err*t));
}
function kh39AutoPath(f,w,exclude=-1,rejoin=false,avoid=[]){
 const follower=f.runner||f,route=follower.route,n=route?.length;
 if(!n||!Number.isFinite(w.a+w.b+f.u+f.v)||f.kh37DriverOut)return null;
 const empty=(u,v)=>avoid.every(o=>{
  const dx=u-o.u,dz=v-o.v;
  return Math.abs(dx*o.fx+dz*o.fz)>o.h+1.10||Math.abs(dx*o.rx+dz*o.rz)>o.w+.88;
 });
 const starts=kh39RoadCells(f,f.u,f.v,3.4).filter(o=>empty(...o.p)&&kh39CanStart(f,o));if(!starts.length)return null;
 const pool=[];
 for(let i=0;i<n;i++){
  if(i===exclude)continue;const [u,v]=route[i],off=Math.hypot(u-w.a,v-w.b);if(!empty(u,v))continue;
  if(off>(rejoin?44:27)||Math.abs(groundFor(u,v)-groundFor(w.a,w.b))>2.7)continue;
  const q=route[(i+1)%n];pool.push({i,u,v,heading:Math.atan2(q[0]-u,q[1]-v),off});
 }
 pool.sort((a,b)=>a.off-b.off);let nearest=Infinity;
 const goals=new Map();
 for(const c of pool.slice(0,80)){
  if(c.off>nearest+(rejoin?9:3.6)||goals.size>=22)break;
  if(!rejoin&&!kh26SafeVehicleExit(c.u,c.v,c.heading,kh37Half(f),f))continue;
  for(const o of kh39RoadCells(f,c.u,c.v,1.55,[c.u,c.v],2)){
   if(!empty(...o.p))continue;
   const old=goals.get(o.id);if(!old||o.d<old.terminal)goals.set(o.id,{p:o.p,stop:c,terminal:o.d});
   nearest=Math.min(nearest,c.off);
  }
 }
 // Memoize physical edge clearance while A* considers grid choices.
 const edgeCache=new Map(),edge=(a,b)=>{
  const ai=gridId(...a),bi=gridId(...b),id=Math.min(ai,bi)*navN+Math.max(ai,bi);
  if(!edgeCache.has(id))edgeCache.set(id,kh39RoadLine(f,a,b));return edgeCache.get(id);
 };
 const found=kh39Shortest(starts,goals,(u,v)=>kh39Cell(u,v)&&empty(u,v),edge);if(!found)return null;
 const {stop}=found,g=found.path,path=[[f.u,f.v],g[0]];
 for(let i=0;i<g.length-1;){
  let j=Math.min(g.length-1,i+(avoid.length?1:11));while(j>i+1&&!kh39RoadLine(f,g[i],g[j]))j--;
  path.push(g[j]);i=j;
 }
 path.push([stop.u,stop.v]);const compact=path.filter((p,i)=>!i||Math.hypot(p[0]-path[i-1][0],p[1]-path[i-1][1])>.06);
 const run=compact.slice(1).reduce((d,p,i)=>d+Math.hypot(p[0]-compact[i][0],p[1]-compact[i][1]),0);
 return {...stop,short:true,path:compact,run,done:false};
}
function kh39PickStop(f,o,exclude=-1){
 if(!kh39Autos.has(f))return kh37RouteStop(f,o,exclude);
 const short=kh39AutoPath(f,o,exclude);if(short)return short;
 const native=kh37RouteStop(f,o,exclude),direct=Math.hypot(f.u-o.a,f.v-o.b);
 return native&&native.run<=Math.max(36,direct*1.65+14)?native:null;
}
function kh39Completed(f,run){
 const c=run.c,r=f.runner||f;
 Object.assign(r,{i:c.i,u:f.u,v:f.v,heading:f.heading,wait:0,speed:0});
 if(f.runner){f.connector=null;f.connectIndex=0;}
 f.speed=0;c.done=true;kh39Runs.delete(f);
}
function kh39OwnRun(f){const t=kh37Trip,c=t?.f===f&&t.c.short?t.c:null;return c&&!c.done?c:null;}
window.kh39RideOwns=f=>!!(kh39OwnRun(f)||kh39Runs.has(f));
function kh39AutoReplan(f,run){
 const t=kh37Trip;if(t?.f!==f||run.returning)return;
 run.stalledAt??=life;
 if(life-run.stalledAt<1.8||life<(run.replanAt||0))return;
 run.replanAt=life+4;
 const obstacles=[],y=ridgeHeight(f.u,f.v);
 for(const b of kh38Bodies.values()){
  const q=b.f;if(q===f||!b.visible()||q.speed>.5||Math.hypot(q.u-f.u,q.v-f.v)>16||Math.abs(ridgeHeight(q.u,q.v)-y)>1.25)continue;
  obstacles.push(kh38Box(b,q));
 }
 if(!obstacles.length)return;
 const p=kh39AutoPath(f,t.o,-1,false,obstacles);
 if(p?.path.length>1&&p.run<=Math.max(36,run.c.run*1.75+16)){
  t.c=p;run.c=p;run.k=1;run.stalledAt=null;
 }
}
function kh39RunStep(f,dt,paused=false){
 if(f.manual||f.kh37DriverOut){kh39Runs.delete(f);return false;}
 const c=kh39OwnRun(f),r=kh39Runs.get(f),own=kh37Passenger()?.f===f;
 if(!c&&!r)return false;
 if(!c&&own){f.speed=0;return true;}
 let run=r;
 if(!run||c&&run.c!==c){run={c,k:1,returning:false};kh39Runs.set(f,run);}
 if(!c&&!run.returning){
  if(run.retry>life){f.speed=0;return true;}
  const fallback=kh39AutoPath(f,{a:f.u,b:f.v},-1,true);
  if(!fallback){f.speed=0;run.retry=life+4;return true;}
  run={c:fallback,k:1,returning:true};kh39Runs.set(f,run);
 }
 if(paused||f.kh38StopUntil>life||kh27Seat?.f===f||v11Blocking(f)||window.v14TrafficHold?.(f,'auto')){f.speed=0;return true;}
 const path=run.c.path;
 while(path[run.k]&&Math.hypot(path[run.k][0]-f.u,path[run.k][1]-f.v)<.085)run.k++;
 if(!path[run.k]){kh39Completed(f,run);return true;}
 const [u,v]=path[run.k],dx=u-f.u,dz=v-f.v,d=Math.hypot(dx,dz),target=Math.atan2(dx,dz);
 const err=Math.atan2(Math.sin(target-f.heading),Math.cos(target-f.heading)),a=f.heading+Math.sign(err)*Math.min(Math.abs(err),dt*2.65);
 let distance=d;for(let i=run.k+1;i<path.length;i++)distance+=Math.hypot(path[i][0]-path[i-1][0],path[i][1]-path[i-1][1]);
 const next=path[run.k+1],turn=next?Math.atan2(next[0]-u,next[1]-v)-target:0;
 const bend=next&&d<4?Math.max(2.45,8.6-5.9*Math.abs(Math.sin(turn*.5))):8.6;
 const cap=Math.min(bend,Math.max(.65,Math.sqrt(distance*6.8)));
 let speed=Math.min(cap,(f.speed||0)+dt*3.35);
 if(Math.abs(err)>.60)speed=0;else speed*=1-.50*Math.abs(err);
 const su=Math.sin(target),cv=Math.cos(target),deck=groundFor(f.u,f.v);
 const foot=v8Victims().some(p=>{const q=p.root.position,du=q.x-f.u,dv=q.z-f.v,s=du*su+dv*cv;
  return Math.abs(groundFor(q.x,q.z)-deck)<1.5&&s>-.15&&s<1.70+speed*.26&&Math.abs(du*cv-dv*su)<.94;
 });
 if(foot){speed=0;if(life-(run.lastHonk||-8)>3){const spec=v11TrafficSpecs.get(f);if(spec)v11Horn(f,spec);run.lastHonk=life;}}
 const move=Math.min(d,dt*speed),nu=f.u+su*move,nv=f.v+cv*move;
 const open=kh39AutoFits(f,nu,nv,a);
 if(!open){f.speed=0;kh39AutoReplan(f,run);return true;}
 if(move>.005)run.stalledAt=null;
 f.u=nu;f.v=nv;f.heading=a;f.steer=Math.max(-.48,Math.min(.48,err));f.speed=move/Math.max(.001,dt);
 return true;
}
const kh39NativeAutoStep=autoLife.step;
autoLife.step=function(dt,paused,fast){if(!fast&&kh39RunStep(this,dt,paused))return;return kh39NativeAutoStep.call(this,dt,paused,fast);};
const kh39NativeParkedStep=v7AutoTick;
v7AutoTick=function(f,dt){if(kh39RunStep(f,dt))return;return kh39NativeParkedStep(f,dt);};
