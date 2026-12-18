await kh24Phase(94,'Checking traffic lanes','Preparing vehicle clearances and junctions.');
// V22 shared road safety: left-hand lanes, swept oriented footprints, local yielding.
// Route data / scheduled stops stay separate from the real pose.
const v22Clamp=T.MathUtils.clamp, v22Angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const v22Stats={moves:0,holds:0,yields:0,reverse:0,contacts:0,rollbacks:0,pedAvoid:0,reroutes:0};
let v22PedList=[],v22TrafficPrevious=new Map();
const v22DynamicBlocks=new Set();
function v22MarkDynamic(){
 for(const [f] of v11TrafficSpecs)for(const b of f.solids||[])v22DynamicBlocks.add(b);
 for(const a of [cargoSolid,v8GarbageBlocks,transportModel.solids,fieldModel.solids,v13TrainState.solids,[v18CartSolid]])for(const b of a||[])v22DynamicBlocks.add(b);
 for(const n of mintPeople)if(n.collision)v22DynamicBlocks.add(n.collision);
}
v22MarkDynamic();
villageTraffic.vendor.solids=vegBlocks;v11Register(villageTraffic.vendor,'vendor',1.25,.68);
v11Register(hf,'horse',1.15,.48,()=>true);
for(const [f,s] of v11TrafficSpecs){s.rear=s.front;s.priority=s.kind==='bus'?4:s.kind==='truck'?3:s.kind==='tractor'?2:s.kind==='cart'?1:2;}
Object.assign(v11TrafficSpecs.get(busLife),{front:4.35,rear:4.35,half:1.21,priority:5});
Object.assign(v11TrafficSpecs.get(garbage),{kind:'garbage',front:3.05,rear:3.05,half:1.08});
Object.assign(v11TrafficSpecs.get(mountainTractor),{front:2.25,rear:5.65,half:1.16});
Object.assign(v11TrafficSpecs.get(fieldTractor),{front:2.0,rear:2.2,half:.89});
Object.assign(v11TrafficSpecs.get(v18CartF),{front:3.35,rear:2.2,half:1.06});
Object.assign(v11TrafficSpecs.get(rescueF),{rear:2.35,priority:7});Object.assign(v11TrafficSpecs.get(villageTraffic.vendor),{rear:2.1,half:.72});
let v22Id=0;
function v22Spec(f){const s=v11TrafficSpecs.get(f);if(s&&s.id===undefined)s.id=v22Id++;return s;}
function v22Active(f,s){return !!s&&Number.isFinite(f.u+f.v+f.heading)&&Math.abs(f.u)<1000&&Math.abs(f.v)<1000&&(s.enabled()||f.v22Parked||f===rescueF||parkedAutoFleet.some(o=>o.f===f)||v13City.traffic.some(o=>o.f===f));}
function v22Ground(f,u,v,h){
 if(f?.v15Length&&v>=320&&v<=386&&(f.v22GroundLevel??Math.abs(Math.cos(h))<.64))return v13OriginalRidge(u,v);
 return ridgeHeight(u,v);
}
function v22Rect(f,u=f.u,v=f.v,h=f.heading,pad=.08){
 const s=v22Spec(f),front=s?.front||1.3,rear=s?.rear??front,half=s?.half||.8,dx=Math.sin(h),dz=Math.cos(h),shift=(front-rear)/2;
 return {u:u+dx*shift,v:v+dz*shift,dx,dz,hl:(front+rear)/2+pad,hw:half+pad,y:v22Ground(f,u,v,h)};
}
function v22SAT(a,b){
 if(Math.abs(a.y-b.y)>1.7)return 0;let dx=b.u-a.u,dz=b.v-a.v,min=Infinity;
 for(const [ux,uz] of [[a.dx,a.dz],[a.dz,-a.dx],[b.dx,b.dz],[b.dz,-b.dx]]){
  const r=a.hl*Math.abs(a.dx*ux+a.dz*uz)+a.hw*Math.abs(a.dz*ux-a.dx*uz)+b.hl*Math.abs(b.dx*ux+b.dz*uz)+b.hw*Math.abs(b.dz*ux-b.dx*uz),p=r-Math.abs(dx*ux+dz*uz);
  if(p<=0)return 0;min=Math.min(min,p);
 }return min;
}
function v22PointRect(a,u,v,r=.27){let dx=u-a.u,dz=v-a.v;return Math.abs(dx*a.dx+dz*a.dz)<a.hl+r&&Math.abs(dx*a.dz-dz*a.dx)<a.hw+r;}
const v22Cell=(u,v,s=8)=>Math.floor(u/s)+','+Math.floor(v/s),v22Static=new Map(),v22Roads=new Map();
function v22Index(m,o,x,z,w,d){for(let i=Math.floor((x-w)/8);i<=Math.floor((x+w)/8);i++)for(let j=Math.floor((z-d)/8);j<=Math.floor((z+d)/8);j++){let k=i+','+j;if(!m.has(k))m.set(k,[]);m.get(k).push(o);}}
function v22Near(m,u,v,r){let set=new Set();for(let i=Math.floor((u-r)/8);i<=Math.floor((u+r)/8);i++)for(let j=Math.floor((v-r)/8);j<=Math.floor((v+r)/8);j++)for(let a of m.get(i+','+j)||[])set.add(a);return set;}
function v22BuildStatic(){
 v22Static.clear();v22MarkDynamic();
 for(const b of blocks){if(v22DynamicBlocks.has(b)||!Number.isFinite(b[0]+b[1])||Math.abs(b[0])>1000||Math.abs(b[1])>1000)continue;
  v22Index(v22Static,b,b[0],b[1],b[2],b[3]);
 }
}
function v22RoadIndex(path,w){for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[c,d]=path[i],L=Math.hypot(c-a,d-b);if(L<.005)continue;const o={a,b,c,d,L,w,dx:(c-a)/L,dz:(d-b)/L};v22Index(v22Roads,o,(a+c)/2,(b+d)/2,Math.abs(c-a)/2+w*.6,Math.abs(d-b)/2+w*.6);}}
for(const [w,p] of trails)if(w>=3.3)v22RoadIndex(p,w);
v22RoadIndex(hillRoad,6.8);
for(const p of links16)v22RoadIndex(p,7.4);
for(const q of v13City.roads){if(q.fly)continue;const a=q.w>q.d;v22RoadIndex(a?[[q.x-q.w/2,q.z],[q.x+q.w/2,q.z]]:[[q.x,q.z-q.d/2],[q.x,q.z+q.d/2]],a?q.d:q.w);}
v22RoadIndex([[0,129],[0,209]],10.5);
function v22RoadAt(u,v,dx,dz){
 let best=null,score=Infinity;for(const p of v22Near(v22Roads,u,v,4.5)){
  let t=v22Clamp(((u-p.a)*p.dx+(v-p.b)*p.dz)/p.L,0,1),a=p.a+(p.c-p.a)*t,b=p.b+(p.d-p.b)*t,dist=Math.hypot(u-a,v-b),align=Math.abs(dx*p.dx+dz*p.dz),s=dist+(1-align)*2.8;
  if(dist<p.w/2+1.4&&align>.42&&s<score){score=s;best={u:a,v:b,w:p.w,dist,align};}}
 return best;
}
function v22LanePath(path,f){
 const s=v22Spec(f),width=s?.half||.9;
 let out=path.map((p,i)=>{let a=path[Math.max(0,i-4)],b=path[Math.min(path.length-1,i+4)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);if(d<.04)return p.slice();dx/=d;dz/=d;
  const r=v22RoadAt(p[0],p[1],dx,dz);if(!r||r.dist>r.w*.48||r.w<2*width+1.4)return p.slice();
  let offset=Math.min(r.w*.25,Math.max(.35,r.w/2-width-.28)),side=(p[0]-r.u)*dz-(p[1]-r.v)*dx,shift=v22Clamp(offset-side,-5.5,5.5);
  if(r.w<4.3)shift*=.48;let u=p[0]+dz*shift,v=p[1]-dx*shift;if(!inland(u,v)||Math.abs(ridgeHeight(u,v)-ridgeHeight(...p))>1.1)return p.slice();return [u,v];
 });
 // 5-point smoothing of the lane-offset only. Preserve the real route corners.
 out=out.map((p,i)=>{let u=0,v=0,n=0;for(let j=Math.max(0,i-2);j<=Math.min(out.length-1,i+2);j++){u+=out[j][0]-path[j][0];v+=out[j][1]-path[j][1];n++;}return [path[i][0]+u/n,path[i][1]+v/n];});
 if(Math.hypot(...path[0].map((q,i)=>q-path.at(-1)[i]))<1.2)out[out.length-1]=out[0].slice();
 return out;
}
function v22StaticDepth(a){
 if(!inland(a.u,a.v))return 999;
 let value=0;for(const b of v22Near(v22Static,a.u,a.v,a.hl+a.hw+1)){
  if(b[2]<.10||b[3]<.10||window.v13SkipBlock?.(b,a.u,a.v))continue;
  const n=v22SAT(a,{u:b[0],v:b[1],dx:0,dz:1,hl:b[3],hw:b[2],y:ridgeHeight(b[0],b[1])});
  if(n>0)value+=n;
 }return value;
}
function v22TrafficBlock(f,a,old,includePeople=true){
 let other=null,bad=0;const own=v22Spec(f);
 for(const [o,s] of v11TrafficSpecs){if(o===f||!v22Active(o,s))continue; if(Math.hypot(o.u-a.u,o.v-a.v)>a.hl+(s.front||2)+(s.rear||2)+3)continue;
  const r=v22Rect(o),p=v22SAT(a,r),was=v22SAT(old,r);if(p>0&&p>=was-.002&&p>bad){bad=p;other=o;}
 }
 // The player, mounted bike/scooter and stationary parked bikes also reserve space.
 if(!flight&&!inside&&controlled?.vehicle?.f!==f){let r=mounted?.model?{u:x,v:z,dx:Math.sin(yaw+PI),dz:Math.cos(yaw+PI),hl:1.05,hw:.39,y:ridgeHeight(x,z)}:null;
  let hit=r?v22SAT(a,r)>0:v22PointRect(a,x,z,.32);if(hit&&(r?v22SAT(a,r)>=v22SAT(old,r)-.001:!v22PointRect(old,x,z,.32)||Math.hypot(a.u-x,a.v-z)<=Math.hypot(old.u-x,old.v-z)+.001))return {other:null,why:'player'};}
 for(const b of rides){if(b===mounted)continue;let r={u:b.x,v:b.z,dx:Math.sin(b.a),dz:Math.cos(b.a),hl:.92,hw:.34,y:ridgeHeight(b.x,b.z)};if(v22SAT(a,r)>.02&&v22SAT(a,r)>=v22SAT(old,r)-.001)return {other:null,why:'parked'};}
 if(other)return {other,why:'vehicle'};
 if(includePeople)for(const p of v22PedList){if(p.hidden||p.carried)continue;let q=p.root.position;if(Math.abs(q.x-a.u)>a.hl+a.hw+1||Math.abs(q.z-a.v)>a.hl+a.hw+1||Math.abs(ridgeHeight(q.x,q.z)-a.y)>1.5)continue;
  if(v22PointRect(a,q.x,q.z,p.radius)&&!v22PointRect(old,q.x,q.z,p.radius*.72))return {other:null,ped:p,why:'pedestrian'};
 }
 return null;
}
function v22Try(f,u,v,h,old,baseDepth,includePeople=true){
 let a=v22Rect(f,u,v,h);if(!inland(u,v)||Math.abs(v22Ground(f,u,v,h)-v22Ground(f,f.u,f.v,f.heading))>1.4)return {why:'terrain'};
 let d=v22StaticDepth(a);if(d>Math.max(.012,baseDepth)+.004)return {why:'static'};
 // At most 1.1m per substep in the game; test the midpoint as well.
 let mid=v22Rect(f,(u+f.u)/2,(v+f.v)/2,f.heading+v22Angle(h,f.heading)*.5);
 return v22TrafficBlock(f,mid,old,includePeople)||v22TrafficBlock(f,a,old,includePeople);
}
function v22SwervePed(f,p,dt){
 if(!p||p.fallen||p.fixed&&(p.actor?.v11Shop||p.actor?.tea||p.actor?.v22PoliceFixed))return;let q=p.root.position,fx=Math.sin(f.heading),fz=Math.cos(f.heading),side=Math.sign((q.x-f.u)*fz-(q.z-f.v)*fx)||1;
 for(let sign of [side,-side]){let u=q.x+fz*sign*Math.min(.18,dt*2.4),v=q.z-fx*sign*Math.min(.18,dt*2.4);
  if(v22PedClear(p,u,v,f)){q.x=u;q.z=v;if(p.actor)p.actor.v8DodgeUntil=life+.4;v22Stats.pedAvoid++;return;}}
}
function v22AllowedSpeed(f,s,max){
 let speed=max,fx=Math.sin(f.heading),fz=Math.cos(f.heading);
 for(const [o,os] of v11TrafficSpecs){if(o===f||!v22Active(o,os)||Math.abs(v22Ground(o,o.u,o.v,o.heading)-v22Ground(f,f.u,f.v,f.heading))>1.6)continue;
  let dx=o.u-f.u,dz=o.v-f.v,fore=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
  if(fore<=0||Math.cos(o.heading-f.heading)<.66||side>s.half+os.half+.17)continue;
  let gap=fore-s.front-(os.rear??os.front);if(gap<5.5)speed=Math.min(speed,Math.max(.15,(o.speed||0)+Math.max(-1.5,(gap-1.0)*.82)));
 }
 return speed;
}
function v22Move(f,u,v,dt,max,gapClose=false){
 const s=v22Spec(f),old=v22Rect(f),depth=v22StaticDepth(old),dx=u-f.u,dz=v-f.v,d=Math.hypot(dx,dz);
 if(d<.16)return true;
 const a=Math.atan2(dx,dz),diff=v22Angle(a,f.heading),nominal=Math.min(max,Math.max(.65,max*(1-Math.abs(diff)*.52)));
 let wanted=v22AllowedSpeed(f,s,nominal),velocity=Math.min(wanted,Math.max(.55,(f.speed||0)+dt*2.6)),dist=Math.min(d,velocity*dt,0.85);
 if(f.v22Back>0){
  const h=f.heading,step=Math.min(f.v22Back,dt*1.4),U=f.u-Math.sin(h)*step,V=f.v-Math.cos(h)*step;
  if(!v22Try(f,U,V,h,old,depth)){f.u=U;f.v=V;f.speed=1.4;f.v22Reverse=true;f.v15Reverse=true;f.v22Back-=step;v22Stats.reverse++;return false;}f.v22Back=0;
 }
 f.v22Reverse=false;if(!f.manual)f.v15Reverse=false;
 let blocker=null;
 // First try route tangent. If its swept footprint is blocked, search a legal
 // steering arc. The left side is preferred for opposing traffic in India.
 for(let da of [0,.30,-.30,.65,-.65,1.05,-1.05]){
  let target=a+da,h=f.heading+v22Clamp(v22Angle(target,f.heading),-dt*2.0,dt*2.0);
  if(Math.abs(diff)>.95&&da===0&&(f.speed<1||d<1.4)){ // slow, continuous turn in place only if clearance permits
   if(!v22Try(f,f.u,f.v,h,old,depth)){f.heading=h;f.steer=v22Clamp(diff,-.48,.48);f.speed=0;f.v22Held=0;return false;}
  }
  // No instantaneous lateral teleport; direction follows the vehicle heading.
  let step=dist*(da===0?1:.66);if(step<.001)continue;
  let U=f.u+Math.sin(h)*step,V=f.v+Math.cos(h)*step;
  let fail=v22Try(f,U,V,h,old,depth);if(fail){blocker=blocker||fail;continue;}
  if(Math.hypot(U-u,V-v)>d+.025&&da===0&&Math.abs(diff)<.95&&!gapClose)continue;
  f.u=U;f.v=V;f.heading=h;f.speed=step/Math.max(dt,.001);f.steer=v22Clamp(v22Angle(target,h),-.48,.48);f.v22LastBlock=null;f.v22Held=0;f.v22StuckTotal=Math.max(0,(f.v22StuckTotal||0)-dt*.6);v22Stats.moves++;if(da)v22Stats.yields++;return Math.hypot(u-U,v-V)<.18;
 }
 f.v22LastBlock=blocker?.why||"turn";f.v22LastOther=blocker?.other?v22Spec(blocker.other)?.kind:null;f.speed=0;f.v22Held=(f.v22Held||0)+dt;f.v22StuckTotal=(f.v22StuckTotal||0)+dt;v22Stats.holds++;if(blocker?.ped)v22SwervePed(f,blocker.ped,dt);if(blocker&&life>(f.v22HornAt||0)&&(blocker.ped||blocker.why==='player'||blocker.other)){f.v22HornAt=life+3.5;v11Horn(f,s);}
 // Give the lower-priority vehicle an actual reverse manoeuvre, not a
 // forward teleport. Priority + stable id breaks a symmetric head-on lock.
 if(f.v22Held>1.4&&blocker?.other){let o=blocker.other,os=v22Spec(o),opposed=Math.cos(o.heading-f.heading)<.2;
  if((opposed||f.v22Held>5)&&(s.priority<os.priority||s.priority===os.priority&&s.id>os.id||f.v22Held>8&&!(o.v22Back>0))){f.v22Back=Math.min(4.2,Math.max(2.4,s.rear*.8));f.v22Held=0;v22Stats.yields++;}
 }
 if(f.v22Held>2.4&&blocker?.other&&!(f.v22Back>0)){for(let sign of [1,-1]){let h=f.heading+sign*dt*.9;if(!v22Try(f,f.u,f.v,h,old,depth)){f.heading=h;f.steer=sign*.48;break;}}}
 if(f.v22Held>2&&blocker?.why==='static'){f.v22Back=1.8;f.v22Held=0;v22Stats.yields++;}
 return false;
}
// Collision-aware local recovery path. Rejoin an upcoming waypoint only
// after a physically traversable route around the obstruction has been found.
function v22Bypass(f,p){
 const spec=v22Spec(f),n=p.length,base=f.i,head=f.heading,fx=Math.sin(head),fz=Math.cos(head);
 let candidates=[];
 for(let k=base+9;k<Math.min(n-2,base+140);k+=5){let q=p[k],d=Math.hypot(q[0]-f.u,q[1]-f.v);if(d>9&&d<28)candidates.push([k,q,d]);if(candidates.length>=10)break;}
 const legal=(a,b)=>{let dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);if(len<.04)return true;let h=Math.atan2(dx,dz);
  for(let j=1,N=Math.max(2,Math.ceil(len/.76));j<=N;j++){let t=j/N,u=a[0]+dx*t,v=a[1]+dz*t,r=v22Rect(f,u,v,h);if(v22StaticDepth(r)>.020||!inland(u,v))return false;
   if(!v22RoadAt(u,v,Math.sin(h),Math.cos(h))&&f!==v18CartF&&f!==villageTraffic.vendor)return false;
   for(const [o,s] of v11TrafficSpecs)if(o!==f&&v22Active(o,s)&&(!s.enabled()||o.speed<.2)&&v22SAT(r,v22Rect(o))>.03)return false;
  }return true;};
 let start=[f.u,f.v];
 for(const [k,end,d] of candidates)for(const side of [1,-1])for(const offset of [2.4,3.5,4.4]){
  const a=[f.u+fx*2.2+fz*offset*side,f.v+fz*2.2-fx*offset*side],b=[end[0]+fz*offset*side-fx*3.5,end[1]-fx*offset*side-fz*3.5];
  if(legal(start,a)&&legal(a,b)&&legal(b,end))return {path:[a,b,end],k};
 }
 return null;
}
function v22RoadStep(f,dt){
 if(f.manual)return;
 if(f.wait>0){f.wait=Math.max(0,f.wait-dt);f.speed=0;return;}
 const s=v22Spec(f);if(f.v>=197&&(v14SignalHold(f,s.kind)||(f.v15Length&&v15RailHold(f)))){f.speed=0;return;}
 let p=f.v22Route,goal=f.v22Detour?.[0],n=p.length,j=f.i+1;
 if(f.v15Length){let a=p[f.i],b=p[Math.min(n-1,f.i+7)];if(a&&b&&Math.abs(f.u)>7)f.v22GroundLevel=Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]);}
 if(j>=n)j=0;
 if(goal){if((f.v22Held||0)>7||life-(f.detourSince23??life)>12){f.v22Detour=null;f.v22Held=0;return;}if(v22Move(f,...goal,dt,Math.min(3.4,f.maxSpeed||5),true)){f.v22Detour.shift();if(!f.v22Detour.length){f.v22Detour=null;f.i=f.v22Rejoin;}}return;}
 // Use a look-ahead to avoid stalling over closely spaced sample points.
 let passes=0;while(passes++<n&&Math.hypot(p[j][0]-f.u,p[j][1]-f.v)<.25){
  f.i=j;if(j===0)f.laps++;
  if(f.v22Stops.has(j)){f.wait=f.dwell;f.stop=f.v22Stops.get(j);f.visited++;f.speed=0;return;}
  j=(j+1)%n;if(j===0&&f.i===0)break;
 }
 // Follow a smooth rolling look-ahead instead of steering toward every
 // sub-meter sample. Keep the next scheduled stop as a hard boundary.
 let look=j,dist=Math.hypot(p[j][0]-f.u,p[j][1]-f.v),ahead=Math.min(3.0,1.15+(f.speed||0)*.42),lastPoint=p[j],limit=0;
 if(dist<3.5)while(dist<ahead&&limit++<12&&!f.v22Stops.has(look)){const k=(look+1)%n;if(k===0)break;dist+=Math.hypot(p[k][0]-lastPoint[0],p[k][1]-lastPoint[1]);look=k;lastPoint=p[k];}
 let target=p[look],reached=v22Move(f,target[0],target[1],dt,f.maxSpeed||5,true);
 let next=j,nearest=Math.hypot(p[j][0]-f.u,p[j][1]-f.v);
 for(let k=j;k!==look&&!f.v22Stops.has(k);){let t=(k+1)%n,d=Math.hypot(p[t][0]-f.u,p[t][1]-f.v);if(d<nearest){nearest=d;next=t;}k=t;}
 if(reached&&look!==j)next=look;
 if(nearest<1.20||reached){if(next!==j||Math.hypot(p[j][0]-f.u,p[j][1]-f.v)<.43||reached){
  if(f.v22Stops.has(next)&&Math.hypot(p[next][0]-f.u,p[next][1]-f.v)>.32){f.i=(next+n-1)%n;}
  else {f.i=next;if(next===0)f.laps++;if(f.v22Stops.has(next)){f.wait=f.dwell;f.stop=f.v22Stops.get(next);f.visited++;f.speed=0;}}
 }}
 // A blocked lane gets a short graph-based alternate route where available.
 if(f.lastIndex23!==f.i){f.lastIndex23=f.i;f.noProgress23=0;}else f.noProgress23=(f.noProgress23||0)+dt;
 if((f.noProgress23||0)>6){f.v22StuckTotal=6;f.noProgress23=0;}
 if((f.v22StuckTotal||0)>5&&!f.v22Detour&&(f.v22Retry||0)<life){
  f.detourSince23=life;f.v22Retry=life+8;const bypass=v22Bypass(f,p);if(bypass){f.v22Detour=bypass.path;f.v22Rejoin=bypass.k;f.v22Held=0;f.v22StuckTotal=0;v22Stats.reroutes++;return;}const ahead=Math.min(n-1,f.i+Math.max(12,Math.round((f.maxSpeed||4)*4))),dest=p[ahead],route=rescueRoute(f.u,f.v,dest[0],dest[1]);
  if(route&&route.offroad<3&&route.length<75&&route.path.length>2){f.detourSince23=life;f.v22Detour=v22LanePath(route.path,f).slice(1);f.v22Detour.push(dest);f.v22Rejoin=ahead;f.v22Held=0;f.v22StuckTotal=0;v22Stats.reroutes++;}
 }
}
function v22Attach(f){
 if(!f.route||f.v22Route)return;f.v22Route=f.v15Length?f.route.map(p=>p.slice()):v22LanePath(f.route,f);f.v22Stops=new Map(f.data.stops||[]);const p=f.v22Route[f.i];if(p){f.u=p[0];f.v=p[1];let q=f.v22Route[Math.min(f.i+4,f.v22Route.length-1)];if(Math.hypot(q[0]-p[0],q[1]-p[1])>.01)f.heading=Math.atan2(q[0]-p[0],q[1]-p[1]);}
 f.step=(dt)=>v22RoadStep(f,dt);
}
// Keep all traffic rules under one controller. Traffic signals and crossings
// are still respected; obsolete proximity-only stop rules no longer compound.
window.v11BlockCheck=f=>false;
window.v14TrafficHold=(f,k)=>f.v>=197&&(v14SignalHold(f,k)||(f.v15Length&&v15RailHold(f)));
for(const [f] of v11TrafficSpecs)v22Attach(f);
v22BuildStatic();
// Parked-autos that join a route use the same registered footprint. No
// invisible runner competing with the actual rickshaw.
const v22OldAutoTick=v7AutoTick;
v7AutoTick=(f,dt)=>{
 if(f.manual||!f.active)return;
 if(f.connector){let p=f.connector[f.connectIndex];if(!p){f.connector=null;return;}if(v22Move(f,...p,dt,2.6))f.connectIndex++;return;}
 if(f.runner&&!f.v22Route){f.visited=0;f.laps=0;f.wait=0;f.route=f.runner.route;f.data=f.runner.data;f.i=f.runner.i;f.maxSpeed=4.4;f.dwell=4;f.v22Route=v22LanePath(f.route,f);f.v22Stops=new Map(f.data.stops);f.runner=null;}
 if(f.v22Route)v22RoadStep(f,dt);
};
function v22Sync(f,dt=0){
 if(f===busLife){f.model.position.set(f.u,ridgeHeight(f.u,f.v)+.015,f.v);f.model.rotation.y=f.heading;for(let i=0;i<f.solids.length;i++){let q=(i-1)*2.65,b=f.solids[i];b[0]=f.u+Math.sin(f.heading)*q;b[1]=f.v+Math.cos(f.heading)*q;b[2]=Math.abs(Math.cos(f.heading))*1.24+Math.abs(Math.sin(f.heading))*1.36;b[3]=Math.abs(Math.sin(f.heading))*1.24+Math.abs(Math.cos(f.heading))*1.36;}return;}
 if(f===garbage){gar.position.set(f.u,ridgeHeight(f.u,f.v),f.v);gar.rotation.y=f.heading;v8GarbageTick(dt);return;}
 if(f===mountainTractor){tractorPose(transportModel,f,dt);return;}if(f===fieldTractor){tractorPose(fieldModel,f,dt);return;}
 if(f===autoLife){v7AutoPose(f,autoLifeModel);return;}
 if(f===v18CartF){v18Cart.position.set(f.u,ridgeHeight(f.u,f.v),f.v);v18Cart.rotation.y=f.heading;v18CartSolid[0]=f.u;v18CartSolid[1]=f.v;v18CartDriver.r.visible=flight||Math.hypot(x-f.u,z-f.v)<90;if(v18CartDriver.r.visible)v7Sit(v18CartDriver,v18Cart,[0,1.12,-.17],dt);return;}
 if(f===rescueF){rescueAmbulance.position.set(f.u,ridgeHeight(f.u,f.v),f.v);rescueAmbulance.rotation.y=f.heading;return;}
 let c=v13City.traffic.find(o=>o.f===f);if(c){v15PoseVehicle(c);return;}
 let a=parkedAutoFleet.find(o=>o.f===f);if(a){v7AutoPose(f,a.model);return;}
 if(f.v22Sync)f.v22Sync(dt);
}
for(const [f] of v11TrafficSpecs)v22Sync(f);
// Emergency service now uses the same movement guard and lane rules.
const v22RescuePlan=rescueDriveTo;
rescueDriveTo=(u,v)=>{let ok=v22RescuePlan(u,v);if(ok){let p=v22LanePath(rescuePlan.path,rescueF);p[0]=[rescueF.u,rescueF.v];p[p.length-1]=rescuePlan.path.at(-1);rescuePlan.path=p;}return ok;};
rescueMove=dt=>{if(!rescuePlan||rescueIndex>=rescuePlan.path.length)return true;
 let p=rescuePlan.path[rescueIndex];if(v22Move(rescueF,...p,dt,9.5)){rescueIndex++;}v22Sync(rescueF);for(let w of rescueWheels)w.rotation.x+=rescueF.speed*dt/.39;
 if(rescueIndex>=rescuePlan.path.length){rescueF.speed=0;return true;}return false;};
// Unified pedestrian collision: logical roots, not duplicate rendered meshes.
function v22People(){
 let list=[],seen=new Set(),add=(root,actor,rad=.29,fixed=false)=>{if(!root||seen.has(root))return;seen.add(root);
  const hidden=!!actor?.khRainHidden||actor?.mintReplacement||actor?.rig?.khInjured&&combatInjured.get(actor)?.hidden||combatInjured.get(actor)?.hidden;
  if(hidden)return;list.push({root,actor,radius:rad,fixed,frozen:!!actor?.v8Fallen,fallen:!!actor?.v8Fallen,carried:!!combatInjured.get(actor)?.carry,hidden:false});};
 for(const p of folk){if(p===anjali||p===veggieSeller||p.mintReplacement||p.khRainHidden)continue;add(p.root,p,p.v8Child?.22:.28,!!(p.cartVendor&&!p.v8Service||p.tea));}
 for(const p of mintPeople)if(!p.khRainHidden)add(p.root,p,.28,!p.route);
 for(const p of combatWorkers)add(p.root,p,.30,false);
 for(const p of veerVisitors){const actor=p.rig.combatNPC||p;add(p.rig.r,actor,.29,false);}
 for(const p of window.kh22ExtraPeople||[])add(p.root,p,p.radius||.29,!!p.fixed);
 return list;
}
function v22PedClear(p,u,v,ignoreVehicle=null){
 if(!inland(u,v)||Math.abs(ridgeHeight(u,v)-ridgeHeight(p.root.position.x,p.root.position.z))>1.2)return false;
 for(const b of v22Near(v22Static,u,v,p.radius+.8))if(Math.abs(u-b[0])<b[2]+p.radius*.72&&Math.abs(v-b[1])<b[3]+p.radius*.72)return false;
 for(const [f,s] of v11TrafficSpecs){if(f===ignoreVehicle||!v22Active(f,s))continue;if(v22PointRect(v22Rect(f),u,v,p.radius*.8))return false;}
 return true;
}
function v22MovePed(p,u,v){
 if(p.fixed||p.frozen||p.carried||!v22PedClear(p,u,v))return false;
 p.root.position.x=u;p.root.position.z=v;return true;
}
function v22PedResolve(dt){
 v22PedList=v22People();
 for(const p of v22PedList){
  if(p.fixed||p.frozen||p.carried)continue;let q=p.root.position;
  for(const [f,s] of v11TrafficSpecs){if(!v22Active(f,s))continue;let r=v22Rect(f);if(!v22PointRect(r,q.x,q.z,p.radius))continue;
   let side=(q.x-r.u)*r.dz-(q.z-r.v)*r.dx,sign=side<0?-1:1,off=r.hw+p.radius+.13;
   for(let dir of [sign,-sign]){let u=q.x+r.dz*(off*dir-side),v=q.z-r.dx*(off*dir-side);if(v22MovePed(p,u,v)){v22Stats.pedAvoid++;break;}}
  }
 }
 for(let iter=0;iter<3;iter++){
  let grid=new Map();
  for(let p of v22PedList){if(p.carried)continue;const q=p.root.position,key=v22Cell(q.x,q.z,1.2),cx=Math.floor(q.x/1.2),cz=Math.floor(q.z/1.2);
   for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const o of grid.get((cx+a)+','+(cz+b))||[]){
    const v=o.root.position;if(Math.abs(ridgeHeight(q.x,q.z)-ridgeHeight(v.x,v.z))>1.2)continue;let dx=q.x-v.x,dz=q.z-v.z,d=Math.hypot(dx,dz),min=p.radius+o.radius+.035;if(d>=min)continue;
    if(d<.0001){dx=.001;dz=.001;d=Math.hypot(dx,dz);}let s=min-d+.012,moved=false;
    for(let k of [0,.55,-.55,1.2,-1.2,PI]){let nx=(dx*Math.cos(k)-dz*Math.sin(k))/d,nz=(dx*Math.sin(k)+dz*Math.cos(k))/d;
     if(v22MovePed(p,q.x+nx*s,q.z+nz*s)){moved=true;break;}
     if(v22MovePed(o,v.x-nx*s,v.z-nz*s)){moved=true;break;}
    }if(moved)v22Stats.pedAvoid++;
   }
   if(!grid.has(key))grid.set(key,[]);grid.get(key).push(p);
  }
 }
}
// A final guard also covers the user-controlled vehicles and previously
// independent movement scripts. Rolling back a conflicting step is safer than
// leaving two meshes intersecting. No route-index advancement on rollback.
function v22Before(dt=.10){
 v22TrafficPrevious.clear();for(const [f,s] of v11TrafficSpecs)if(v22Active(f,s))v22TrafficPrevious.set(f,{u:f.u,v:f.v,heading:f.heading,i:f.i,wait:f.wait,visited:f.visited,laps:f.laps});
 v22PedList=v22People();
 // Proactive sidewalk yield before the bumper arrives, rather than waiting
 // for collision. A horn is rate-limited and stationary shop interiors stay put.
 for(const [f,s] of v11TrafficSpecs){if(!v22Active(f,s)||f.manual||f.wait>0||!s.enabled()||!f.v22Route)continue;const fx=Math.sin(f.heading),fz=Math.cos(f.heading);
  for(const p of v22PedList){if(p.fallen||p.carried||p.fixed&&(p.actor?.v11Shop||p.actor?.tea||p.actor?.v22PoliceFixed))continue;
   const q=p.root.position,dx=q.x-f.u,dz=q.z-f.v,front=dx*fx+dz*fz,side=Math.abs(dx*fz-dz*fx);
   if(front>s.front-.25&&front<s.front+2.4+Math.min(4,f.speed*.55)&&side<s.half+p.radius+.20&&Math.abs(ridgeHeight(q.x,q.z)-v22Ground(f,f.u,f.v,f.heading))<1.3)v22SwervePed(f,p,dt);
  }
 }
}
function v22AfterTraffic(){
 const arr=[...v11TrafficSpecs].filter(([f,s])=>v22Active(f,s));
 for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++){
  const [f,s]=arr[i],[o,t]=arr[j],a=v22Rect(f),b=v22Rect(o),d=v22SAT(a,b);if(d<.045)continue;
  for(const k of [f.manual?f:o.manual?o:s.priority<t.priority?f:o,s.priority<t.priority?o:f]){
   let before=v22TrafficPrevious.get(k);if(!before)continue;const other=k===f?o:f,rect=v22Rect(k,before.u,before.v,before.heading);
   if(v22SAT(rect,v22Rect(other))<d-.005){Object.assign(k,before);k.speed=0;v22Sync(k);if(controlled?.vehicle?.f===k){x=k.u;z=k.v;}v22Stats.rollbacks++;break;}
  }
 }
 // Actual vehicle models and colliders share the final accepted transforms.
 v22Sync(busLife);v22Sync(v18CartF);
}
function v22OverlapCount(){let rows=[...v11TrafficSpecs].filter(([f,s])=>v22Active(f,s)),pairs=[];for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){let [a,s]=rows[i],[b,t]=rows[j],p=v22SAT(v22Rect(a),v22Rect(b));if(p>.09)pairs.push({a:s.kind,b:t.kind,depth:p,at:[a.u,a.v],other:[b.u,b.v]});}return pairs;}

function v22ManualSafety(oldX,oldZ){
 if(flight||inside||controlled)return;
 if(Math.hypot(x-oldX,z-oldZ)<.001)return;
 if(mounted){
  const a={u:x,v:z,dx:Math.sin(yaw+PI),dz:Math.cos(yaw+PI),hl:1.03,hw:.40,y:ridgeHeight(x,z)},before={...a,u:oldX,v:oldZ,y:ridgeHeight(oldX,oldZ)};
  for(const [f,s] of v11TrafficSpecs){if(!v22Active(f,s))continue;const r=v22Rect(f);if(v22SAT(a,r)>.01&&v22SAT(a,r)>=v22SAT(before,r)-.001){x=oldX;z=oldZ;mounted.x=x;mounted.z=z;velocity=0;return;}}
 }else for(const p of v22PedList){if(p.carried||p.fallen)continue;const q=p.root.position,min=p.radius+.28;if(Math.hypot(x-q.x,z-q.z)<min&&Math.hypot(x-q.x,z-q.z)>=0&&Math.hypot(x-q.x,z-q.z)>=Math.hypot(oldX-q.x,oldZ-q.z)-.002)continue;else if(Math.hypot(x-q.x,z-q.z)<min){x=oldX;z=oldZ;return;}}
}
function v22ClearSpawn(){
 for(const [f,s] of v11TrafficSpecs){if(!f.v22Route||!v22Active(f,s))continue;const safe=(u,v,h)=>{let r=v22Rect(f,u,v,h);if(v22StaticDepth(r)>.06)return false;for(const [o,t] of v11TrafficSpecs){if(o!==f&&v22Active(o,t)&&v22SAT(r,v22Rect(o))>.025)return false;}return true;};
 if(safe(f.u,f.v,f.heading))continue;const p=f.v22Route,n=p.length;for(let k=2;k<Math.min(160,n);k+=2){let found=false;for(let dir of [1,-1]){let i=(f.i+dir*k+n)%n,j=(i+Math.min(4,n-1))%n,h=Math.atan2(p[j][0]-p[i][0],p[j][1]-p[i][1]);if(safe(...p[i],h)){f.i=i;[f.u,f.v]=p[i];f.heading=h;v22Sync(f);found=true;break;}}if(found)break;}
 }
}

function v22ParkClear(){
 const path=villageTraffic.vendor.v22Route;
 for(const b of rides){
  if(!path.some(q=>Math.hypot(b.x-q[0],b.z-q[1])<1.3))continue;let old=[b.x,b.z],chosen=null;
  for(let d of [2,2.8,3.5,4.2,5.2]){for(let i=0;i<16;i++){let a=i*PI/8,u=old[0]+Math.sin(a)*d,v=old[1]+Math.cos(a)*d;
   if(!roadNear(u,v,.35)&&clearAt(u,v,.62,b)&&!path.some(q=>Math.hypot(q[0]-u,q[1]-v)<1.65)){chosen=[u,v];break;}}if(chosen)break;}
  if(chosen){[b.x,b.z]=chosen;b.bx=b.x;b.bz=b.z;b.model.position.set(b.x,ridgeHeight(b.x,b.z)+.025,b.z);}
 }
}
function v22PedOverlapCount(){let p=v22People(),pairs=0;for(let i=0;i<p.length;i++)for(let j=i+1;j<p.length;j++){let a=p[i].root.position,b=p[j].root.position;if(Math.abs(a.y-b.y)<1&&Math.hypot(a.x-b.x,a.z-b.z)<p[i].radius+p[j].radius-.09)pairs++;}return pairs;}
