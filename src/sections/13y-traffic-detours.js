// NPC roadway recovery. Each proposed meter is checked against the V38 oriented footprints.
(()=>{
 const plans=new WeakMap(),limit=.34,bin=12;
 const fwd=a=>[Math.sin(a),Math.cos(a)],turn=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
 const pos=f=>({u:f.u,v:f.v,heading:f.heading});
 const finite=f=>f&&Number.isFinite(f.u+f.v+f.heading);
 const roadGrid=new Map();
 function grid(rect,fn){
  for(let i=Math.floor(rect[0]/bin);i<=Math.floor(rect[2]/bin);i++)
   for(let j=Math.floor(rect[1]/bin);j<=Math.floor(rect[3]/bin);j++){
    const key=i+':'+j;if(!roadGrid.has(key))roadGrid.set(key,[]);roadGrid.get(key).push(fn);
   }
 }
 for(const [width,points] of trails){
  const radius=width*.5-.11;if(radius<=.3)continue;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i],dx=u-x,dz=v-z,l=dx*dx+dz*dz;
   if(!l)continue;
   grid([Math.min(x,u)-radius,Math.min(z,v)-radius,Math.max(x,u)+radius,Math.max(z,v)+radius],(a,b)=>{
    const t=Math.max(0,Math.min(1,((a-x)*dx+(b-z)*dz)/l));
    return (a-x-dx*t)**2+(b-z-dz*t)**2<radius**2;
   });
  }
 }
 for(const o of v13City.roads){
  const w=o.w*.5-.11,d=o.d*.5-.11;if(w<=0||d<=0)continue;
  grid([o.x-w,o.z-d,o.x+w,o.z+d],(a,b)=>Math.abs(a-o.x)<=w&&Math.abs(b-o.z)<=d);
 }
 const onRoad=(a,b)=>roadGrid.get(Math.floor(a/bin)+':'+Math.floor(b/bin))?.some(road=>road(a,b))===true;
 const owned=f=>!!(window.kh39RideOwns?.(f)||f.kh39RideRouteActive||f.kh39RideActive);
 function hard(f,kind){
  const passenger=typeof kh37Passenger==='function'&&kh37Passenger()?.f===f;
  return f.manual||f.kh37DriverOut||owned(f)||passenger&&(!kh37Trip||kh37AtArrival(kh37Trip))||f.wait>0||f.runner?.wait>0||
   f.kh38StopUntil>life||controlled?.vehicle?.f===f&&!controlled.vehicle.passenger||
   v14SignalHold(f,kind)||f.v15Length&&v15RailHold(f)||
   (!mounted&&!controlled&&v11InFront(f,v11TrafficSpecs.get(f)));
 }
 const approaching=new WeakMap(),staticBlock={};
 function roadObstacle(f,a){
  const [fx,fz]=fwd(f.heading);
  return kh38StaticRoadProbe(()=>{
   for(let d=a.front+2;d<a.front+11;d+=.85){
    const u=f.u+fx*d,v=f.v+fz*d;
    if(!onRoad(u,v)||Math.abs(ridgeHeight(u,v)-ridgeHeight(f.u,f.v))>1.4)break;
    if(!v7OwnClear(f,u,v,Math.min(.8,a.width)))return {o:{f:staticBlock},df:d,dl:0,gap:d-a.front-.52,extent:.52,wide:.85};
   }
   return null;
  });
 }
 function closest(f,a){
  const [fx,fz]=fwd(f.heading),p=kh38Box(a,f),terrain=ridgeHeight(f.u,f.v);
  let found=null,best=Infinity;
  for(const o of kh38Bodies.values()){
   const b=o.f;if(b===f||!o.visible()||!finite(b))continue;
   const dx=b.u-f.u,dz=b.v-f.v,df=dx*fx+dz*fz,dl=dx*fz-dz*fx;
   if(df<.4||df>a.front+Math.max(o.front,o.back)+13||Math.abs(dl)>a.width+kh38Extent(o)+.25||Math.abs(ridgeHeight(b.u,b.v)-terrain)>1.25)continue;
   const q=kh38Box(o,b),extent=q.h*Math.abs(q.fx*fx+q.fz*fz)+q.w*Math.abs(q.rx*fx+q.rz*fz);
   const wide=q.h*Math.abs(q.fx*fz-q.fz*fx)+q.w*Math.abs(q.rx*fz-q.rz*fx);
   const gap=df-a.front-extent;
   if(Math.abs(dl)>a.width+wide+.35||gap>9||gap>=best||kh38Gap(p,q)<-.025)continue;
   best=gap;found={o,df,dl,gap,extent,wide};
  }
  if(!found||found.o.f.speed>.28||found.o.f.kh38StopUntil>life||v14SignalHold(found.o.f,found.o.kind)||found.o.f.v15Length&&v15RailHold(found.o.f))return null;
  return found;
 }
 function points(a,p,old,road){
  const [fx,fz]=fwd(p.heading),y=ridgeHeight(p.u,p.v);
  if(!Number.isFinite(y)||old&&Math.abs(y-ridgeHeight(old.u,old.v))>.54)return false;
  for(const l of [-a.back+.10,0,a.front-.10])for(const t of [-a.width-.04,0,a.width+.04]){
   const x=p.u+l*fx+t*fz,z=p.v+l*fz-t*fx;
   if(road&&!onRoad(x,z)||Math.abs(ridgeHeight(x,z)-y)>1.22||!v7OwnClear(a.f,x,z,.11))return false;
  }
  return true;
 }
 function safe(a,old,next,road=true,pedestrians=null){
  if(!kh38StaticRoadProbe(()=>points(a,next,old,road)))return false;
  const b=kh27Bodies.get(a.f);if(b&&kh27HitsPlayer(b,old,next))return false;
  if(a.f===busLife&&!flight&&!inside&&controlled?.vehicle?.f!==a.f&&Math.abs(ridgeHeight(x,z)-ridgeHeight(next.u,next.v))<1.65){
   if(a.f.penetration(x,z,.47,next)>a.f.penetration(x,z,.47,old)+1e-6)return false;
  }
  if(kh38NearTraffic(a,old,next,true))return false;
  const w=kh38Box(a,next);
  if(pedestrians?.some(p=>{
   const d=p.root.position,dx=d.x-w.u,dz=d.z-w.v;
   return Math.abs(ridgeHeight(d.x,d.z)-ridgeHeight(next.u,next.v))<1.3&&Math.abs(dx*w.fx+dz*w.fz)<w.h+.38&&Math.abs(dx*w.rx+dz*w.rz)<w.w+.36;
  }))return false;
  return !v14SignalHold(next,a.kind)&&!(a.f.v15Length&&v15RailHold({...next,v15Length:a.f.v15Length}));
 }
 function cubic(a,b,c,d,t){const s=1-t;return [s*s*s*a[0]+3*s*s*t*b[0]+3*s*t*t*c[0]+t*t*t*d[0],s*s*s*a[1]+3*s*s*t*b[1]+3*s*t*t*c[1]+t*t*t*d[1]];}
 function curves(points0){
  const path=[];
  for(const [a,b,c,d] of points0){
   const n=Math.max(3,Math.ceil((Math.hypot(b[0]-a[0],b[1]-a[1])+Math.hypot(c[0]-b[0],c[1]-b[1])+Math.hypot(d[0]-c[0],d[1]-c[1]))/limit));
   for(let i=1;i<=n;i++){
    const t=i/n,[u,v]=cubic(a,b,c,d,t),s=Math.max(0,t-.002),l=Math.min(1,t+.002),q=cubic(a,b,c,d,s),r=cubic(a,b,c,d,l);
    path.push({u,v,heading:Math.atan2(r[0]-q[0],r[1]-q[1])});
   }
  }
  return path;
 }
 function routeCandidates(r,a,f,obs){
  if(!Array.isArray(r?.route)||r.route.length<5||!Number.isInteger(r.i))return [];
  const max=Math.min(r.route.length-3,r.data?.stops?.find(s=>s[0]>r.i)?.[0]-1||Infinity),result=[];
  const [fx,fz]=fwd(f.heading);let last=-10;
  for(let i=r.i+1;i<=max&&i<r.i+130;i++){
   const [u,v]=r.route[i],d=Math.hypot(u-f.u,v-f.v),along=(u-f.u)*fx+(v-f.v)*fz;
   if(d>45||d<obs.df+obs.extent+a.back+3||along<obs.df+obs.extent||i-last<4)continue;
   const q=r.route[i+2],heading=Math.atan2(q[0]-u,q[1]-v);
   if(Math.abs(turn(heading,f.heading))>1.1)continue;
   last=i;result.push({u,v,heading,i});
   if(result.length>=5)break;
  }
  return result;
 }
 function makePass(f,a,target,block,side,extra){
  const [fx,fz]=fwd(f.heading),[tx,tz]=fwd(target.heading),lat=side*(block.wide+a.width+.47+extra)+(block.dl*1);
  const at=(forward,offset=0)=>[f.u+fx*forward+fz*offset,f.v+fz*forward-fx*offset];
  const s=[f.u,f.v],e=[target.u,target.v],early=Math.max(2.2,block.df-block.extent-a.front*.82-.25);
  const m1=at(early,lat),m2=at(Math.min(block.df+block.extent+a.back+.6,Math.hypot(target.u-f.u,target.v-f.v)-2),lat);
  if(Math.hypot(m1[0]-m2[0],m1[1]-m2[1])<2)return [];
  const t=Math.max(1.03,Math.min(3.6,early*.49)),after=Math.max(1.45,Math.min(3.5,Math.hypot(e[0]-m2[0],e[1]-m2[1])*.43));
  return curves([[s,at(t),[m1[0]-fx*t,m1[1]-fz*t],m1],[m1,[m1[0]+fx,m1[1]+fz],[m2[0]-fx,m2[1]-fz],m2],
   [m2,[m2[0]+fx*after,m2[1]+fz*after],[e[0]-tx*after,e[1]-tz*after],e]]);
 }
 function makeDetour(f,a,target,peds){
  // A small heading-aware search on the actual road mask. Occupied positions
  // are rejected during expansion, not after calculating a walking route.
  const step=a.kind==='bus'?1.18:1.04,angle=Math.PI/12;
  const first={...pos(f),after:null,g:0},heap=new NavHeap(),seen=new Map();
  const key=o=>Math.round(o.u/.82)+':'+Math.round(o.v/.82)+':'+((Math.round(o.heading/angle)%24+24)%24);
  const h=o=>Math.hypot(o.u-target.u,o.v-target.v);
  heap.push(first,h(first));seen.set(key(first),0);
  const pad=a.kind==='bus'?12:10;
  let count=0;
  while(heap.items.length&&count++<355){
   const [p]=heap.pop(),d=h(p);
   if(d<step*1.65&&Math.abs(turn(target.heading,p.heading))<.40){
    const [fx,fz]=fwd(p.heading),[tx,tz]=fwd(target.heading),r=Math.max(.28,d*.32);
    const tail=d<.08?[{u:target.u,v:target.v,heading:target.heading}]:curves([[[p.u,p.v],[p.u+fx*r,p.v+fz*r],[target.u-tx*r,target.v-tz*r],[target.u,target.v]]]);
    let q=p;
    if(tail.every(n=>{const ok=Math.abs(turn(n.heading,q.heading))<.36&&safe(a,q,n,true,peds);q=n;return ok;})){
     const path=[];for(let o=p;o.after;o=o.after)path.push({u:o.u,v:o.v,heading:o.heading});
     return path.reverse().concat(tail);
    }
   }
   if(p.g>58||p.g>Math.hypot(f.u-target.u,f.v-target.v)+27)continue;
   for(const side of [0,-1,1]){
    const heading=p.heading+side*angle,bearing=(heading+p.heading)*.5,ss=Math.sin(bearing),cc=Math.cos(bearing);
    const dest={u:p.u+ss*step,v:p.v+cc*step,heading,after:p,g:p.g+step+(side?.23:0)};
    if(dest.u<Math.min(f.u,target.u)-pad||dest.u>Math.max(f.u,target.u)+pad||dest.v<Math.min(f.v,target.v)-pad||dest.v>Math.max(f.v,target.v)+pad)continue;
    const k=key(dest);if((seen.get(k)??Infinity)<=dest.g)continue;
    const mid={u:p.u+ss*step*.5,v:p.v+cc*step*.5,heading:bearing};
    if(!safe(a,p,mid,true,peds)||!safe(a,mid,dest,true,peds))continue;
    seen.set(k,dest.g);heap.push(dest,dest.g+h(dest)*1.12+Math.abs(turn(target.heading,heading))*.12);
   }
  }
  return [];
 }
 function makeUTurn(f,a,target,side,peds){
  // Fallback starts with a broad forward arc, changes direction without
  // turning in place, then joins road-graph coordinates behind the queue.
  const rad=a.kind==='bus'?6.2:Math.max(2.7,a.front*1.45);
  const [fx,fz]=fwd(f.heading),rx=fz*side,rz=-fx*side;
  const n=Math.ceil(Math.PI*rad/limit);
  const arc=Array.from({length:n},(_,i)=>{
   const t=(i+1)*Math.PI/n;return {u:f.u+rad*(fx*Math.sin(t)+rx*(1-Math.cos(t))),v:f.v+rad*(fz*Math.sin(t)+rz*(1-Math.cos(t))),heading:f.heading+side*t};
  });
  let old=pos(f);if(!arc.every(p=>{const ok=safe(a,old,p,true,peds);old=p;return ok;}))return [];
  const tail=makeDetour(arc.at(-1),a,target,peds);
  if(!tail.length)return [];
  return [...arc,...tail];
 }
 function findPlan(f,a,r,block,peds){
  const candidates=routeCandidates(r,a,f,block),initial=pos(f),reverse=f.heading;
  let checks=0;
  function accepted(path,target,mode){
   if(!path.length||path.length>250)return null;
   let old=initial;
   for(const p of path){
    if(++checks>1250||Math.abs(turn(p.heading,old.heading))>.36||!safe(a,old,p,true,peds))return null;
    old=p;
   }
   return {path,target,r,mode,i:0,jamAt:0};
  }
  for(const e of candidates.slice(0,3)){
   // Prefer the left side of the game road when both sides truly fit.
   for(const d of [-1,1])for(const extra of [0,.65]){
    const found=accepted(makePass(f,a,e,block,d,extra),e,'pass');if(found)return found;
   }
  }
  if(block.gap>2&&checks<800)for(const e of candidates.slice(0,2)){
   const detour=accepted(makeDetour(f,a,e,peds),e,'connected route');if(detour)return detour;
   for(const d of [-1,1]){
    f.heading=reverse;
    const uturn=accepted(makeUTurn(f,a,e,d,peds),e,'U-turn');if(uturn)return uturn;
   }
  }
  return null;
 }
 function nearbyPeople(f){
  if(flight&&Math.hypot(x-f.u,z-f.v)>130)return [];
  const p=v8Victims().filter(q=>!q.v8Fallen&&!q.khRainHidden);
  if(typeof busPeople!=='undefined')for(const actor of busPeople)if(actor.state!=='seat'&&actor.rig.r.visible)p.push({root:actor.rig.r});
  return p.filter(q=>Math.hypot(q.root.position.x-f.u,q.root.position.z-f.v)<34);
 }
 function step(f,r,dt,fast){
  if(fast||dt<=0)return false;
  const a=kh38Bodies.get(f);
  if(!a||!a.visible()||!finite(f))return false;
  let plan=plans.get(f);
  if(f.manual||f.kh37DriverOut||owned(f)){if(plan)plans.delete(f);approaching.delete(f);return false;}
  if(hard(f,a.kind)){if(plan)f.speed=0;return !!plan;}
  if(!plan){
   if(Math.hypot(f.u-x,f.v-z)>130||f.connector&&!f.kh39DetourAllowed)return false;
   let s=approaching.get(f);if(!s){s={id:null,observed:0,retry:0};approaching.set(f,s);}
   if(life<s.retry)return false;
   const block=closest(f,a)||(f.speed<.42?roadObstacle(f,a):null);
   if(!block){s.id=null;s.retry=life+.24;return false;}
   if(s.id!==block.o.f){s.id=block.o.f;s.observed=life;s.retry=life+.28;return false;}
   if(life-s.observed<.60||f.speed>2.8){s.retry=life+.20;return false;}
   s.retry=life+1.8;
   plan=findPlan(f,a,r,block,nearbyPeople(f));
   if(!plan)return false;
   plans.set(f,plan);
  }
  const peds=nearbyPeople(f),pace=Math.min(plan.mode==='pass'?2.3:1.65,(f.speed||0)+dt*2.1);
  let remain=Math.min(.75,Math.max(0,dt*pace)),moved=0;
  while(remain>1e-6&&plan.i<plan.path.length){
   const dst=plan.path[plan.i],old=pos(f),d=Math.hypot(dst.u-f.u,dst.v-f.v),part=d<1e-6?1:Math.min(1,remain/d);
   const next={u:f.u+(dst.u-f.u)*part,v:f.v+(dst.v-f.v)*part,heading:f.heading+turn(dst.heading,f.heading)*part};
   if(!safe(a,old,next,true,peds))break;
   Object.assign(f,next);const h=turn(next.heading,old.heading);
   f.steer=Math.max(-.48,Math.min(.48,h*6));moved+=d*part;remain-=d*part;
   if(part>=1)plan.i++;
  }
  f.speed=moved>1e-6?pace:0;
  if(plan.i>=plan.path.length){
   // Feet never jump to a route point; the last traversed point already is the rejoin.
   r.i=plan.target.i;Object.assign(r,{u:f.u,v:f.v,heading:f.heading,speed:f.speed});
   plans.delete(f);
  }else if(moved>1e-6)plan.jamAt=0;
  else{
   plan.jamAt=plan.jamAt||life;
   // A new obstacle stops the car in the detour lane. Never jump back to its native path.
   if(life-plan.jamAt>3.5&&life>(plan.replanAt||0)){
    plan.replanAt=life+1.75;
    const rejoin=makeDetour(pos(f),a,plan.target,peds);
    let old=pos(f);
    if(rejoin.length&&rejoin.every(p=>{const legal=Math.abs(turn(p.heading,old.heading))<.36&&safe(a,old,p,true,peds);old=p;return legal;})){plan.path=rejoin;plan.i=0;plan.mode='connected route';}
   }
  }
  return true;
 }
 function wrap(f){
  if(!f?.step)return;const original=f.step;
  f.step=(dt,paused=false,fast=false)=>{if(step(f,f,dt,fast))return;return original(dt,paused,fast);};
 }
 wrap(busLife);wrap(autoLife);
 for(const vehicle of v13City.traffic)if(!vehicle.parked)wrap(vehicle.f);
 const auto=v7AutoTick;
 v7AutoTick=function(f,dt){if(f.runner&&!f.connector&&f.active&&step(f,f.runner,dt,false))return;return auto(f,dt);};
 window.kh39DetourStatus=f=>{const s=plans.get(f);return s?{mode:s.mode,index:s.i,total:s.path.length}:null;};
})();
