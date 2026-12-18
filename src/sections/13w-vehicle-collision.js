// Continuous oriented footprints for game traffic. Keep the existing roads and AI routes.
function kh38Box(body,p){
 const sin=Math.sin(p.heading),cos=Math.cos(p.heading),front=body.front,back=body.back,d=(front-back)*.5;
 return {u:p.u+sin*d,v:p.v+cos*d,fx:sin,fz:cos,rx:cos,rz:-sin,h:(front+back)*.5,w:body.width};
}
function kh38Gap(a,b){
 const du=b.u-a.u,dv=b.v-a.v;
 const axis=(x,z)=>Math.abs(du*x+dv*z)-a.h*Math.abs(a.fx*x+a.fz*z)-a.w*Math.abs(a.rx*x+a.rz*z)-b.h*Math.abs(b.fx*x+b.fz*z)-b.w*Math.abs(b.rx*x+b.rz*z);
 return Math.max(axis(a.fx,a.fz),axis(a.rx,a.rz),axis(b.fx,b.fz),axis(b.rx,b.rz));
}
function kh38Extent(b){return Math.hypot(b.width,Math.max(b.front,b.back));}
function kh38BlocksSweep(a,p,q,b,r=b.f){
 const du=q.u-p.u,dv=q.v-p.v,d=Math.hypot(du,dv),ra=kh38Extent(a),rb=kh38Extent(b);
 if(Math.hypot(p.u-r.u,p.v-r.v)>ra+rb+d+.20)return false;
 const dh=Math.atan2(Math.sin(q.heading-p.heading),Math.cos(q.heading-p.heading)),ob=kh38Box(b,r),deck=ridgeHeight(r.u,r.v);
 const gap=(f)=>{const sample={u:p.u+du*f,v:p.v+dv*f,heading:p.heading+dh*f};return Math.abs(ridgeHeight(sample.u,sample.v)-deck)>1.65?Infinity:kh38Gap(kh38Box(a,sample),ob);};
 const start=gap(0),end=gap(1),overlap=start<-.015,limit=overlap?start-.006:-.015;
 if(d>14)return end<limit||overlap&&end<=start+.0002;
 const ticks=Math.max(1,Math.ceil((d+Math.abs(dh)*ra)/.105));
 for(let i=1;i<=ticks;i++)if(gap(i/ticks)<limit)return true;
 return overlap&&end<=start+.0002;
}
const kh38Bodies=new Map(kh27Bodies);
kh38Bodies.set(busLife,{f:busLife,kind:'bus',front:busLife.bounds.front,back:-busLife.bounds.back,width:Math.max(busLife.bounds.right,-busLife.bounds.left),visible:()=>busLife.model.visible});
kh38Bodies.set(fieldTractor,{f:fieldTractor,kind:'tractor',front:2.75,back:1.28,width:1.01,visible:()=>fieldModel.root.visible});
kh38Bodies.set(mountainTractor,{f:mountainTractor,kind:'tractor',front:2.75,back:5.45,width:1.19,visible:()=>transportModel.root.visible});
let kh38Probe=false;
window.kh38RoadProbe=()=>kh38Probe;
function kh38StaticRoadProbe(task){const prior=kh38Probe;kh38Probe=true;try{return task();}finally{kh38Probe=prior;}}
for(const b of kh38Bodies.values())for(const s of b.f.solids||[])s.kh38VehicleProxy=true;
for(const s of [...fieldModel.solids,...transportModel.solids])s.kh38VehicleProxy=true;
let kh38Order=0;for(const b of kh38Bodies.values())b.kh38Rank=b.kind==='bus'?0:++kh38Order;
const kh38TwoWheel={front:1.02,back:1.02,width:.36,kh38Rank:-1};
function kh38NearTraffic(a,old,next,auto=false){
 if(!Number.isFinite(old.u+old.v+old.heading+next.u+next.v+next.heading))return false;
 if(Math.hypot(next.u-old.u,next.v-old.v)<1e-6&&Math.abs(Math.atan2(Math.sin(next.heading-old.heading),Math.cos(next.heading-old.heading)))<1e-6)return false;
 for(const b of kh38Bodies.values()){
  if(b.f===a.f||!b.visible()||!Number.isFinite(b.f.u+b.f.v+b.f.heading))continue;
  if(kh38BlocksSweep(a,old,next,b)||auto&&kh38Yield(a,old,next,b))return true;
 }
 if(mounted&&a!==kh38TwoWheel&&kh38BlocksSweep(a,old,next,kh38TwoWheel,{u:x,v:z,heading:yaw}))return true;
 return false;
}
function kh38Yield(a,p,q,b){
 const f=a.f,r=b.f;if(a.kh38Rank<=b.kh38Rank||f.manual||r.manual||r.kh37DriverOut||r.wait>0||!(r.speed>.45)||!(f.speed>.3))return false;
 const ax=Math.sin(q.heading),az=Math.cos(q.heading),bx=Math.sin(r.heading),bz=Math.cos(r.heading);
 if(Math.abs(ax*bz-az*bx)<.48||Math.hypot(q.u-r.u,q.v-r.v)>kh38Extent(a)+kh38Extent(b)+8||Math.abs(ridgeHeight(q.u,q.v)-ridgeHeight(r.u,r.v))>1.35)return false;
 const now=kh38Gap(kh38Box(a,q),kh38Box(b,r));if(now<.30)return false;
 for(const t of [.30,.55,.80,1.05,1.3]){
  const left=kh38Box(a,{u:q.u+ax*f.speed*t,v:q.v+az*f.speed*t,heading:q.heading});
  const right=kh38Box(b,{u:r.u+bx*r.speed*t,v:r.v+bz*r.speed*t,heading:r.heading});
  if(kh38Gap(left,right)<.12)return true;
 }
 return false;
}
window.kh38TrafficSweep=(f,old)=>{const b=kh38Bodies.get(f);return !!b&&kh38NearTraffic(b,old,f,true);};
function kh38CanDrive(f,u,v,heading){const b=kh38Bodies.get(f);return !b||!kh38NearTraffic(b,f,{u,v,heading});}
function kh38CanRide(u,v,heading){return !kh38NearTraffic(kh38TwoWheel,{u:x,v:z,heading:yaw},{u,v,heading});}
for(const [f,b] of kh38Bodies){
 const prev=f.preventStep;
 f.preventStep=old=>!!prev?.(old)||kh38NearTraffic(b,old,f,true);
}
