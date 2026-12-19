// Dismount corridor and vehicle camera safety. Existing route selection is unchanged.
window.kh44RideHalf=(f,fallback)=>kh38Bodies.get(f)?.width??fallback;
function kh44ExitFeet(u,v,px,pz,heading,half,owner,avoid){
 const sin=Math.sin(heading),cos=Math.cos(heading),dx=px-u,dz=pz-v,s=dx*cos-dz*sin,t=dx*sin+dz*cos;
 const edge=Math.sign(s)*Math.min(Math.abs(s),half+.30);
 const a=u+cos*edge+sin*t,b=v-sin*edge+cos*t;
 const steps=Math.max(1,Math.ceil(Math.hypot(px-a,pz-b)/.17));let last=kh28WalkGround(a,b);
 for(let i=0;i<=steps;i++){
  const U=a+(px-a)*i/steps,V=b+(pz-b)*i/steps,h=kh28WalkGround(U,V);
  if(Math.abs(h-last)>.25||avoid?.(U,V)||window.kh37DriverGroundNear?.(U,V,.55)||window.kh58PedNear?.(U,V,.54)||!clearAt(U,V,i===steps?.33:.24,owner))return false;
  if(folk.some(n=>!n.mintReplacement&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.49)||mintPeople.some(n=>n.route&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.49))return false;
  last=h;
 }
 return true;
}
function kh44ExitPassing(u,v,owner){
 const h=ridgeHeight(u,v);
 for(const b of kh38Bodies.values()){
  const f=b.f,dist=Math.hypot(u-f.u,v-f.v),speed=Math.abs(f.speed||0);
  if(f===owner||speed<.45||dist>kh38Extent(b)+speed*.42+.65||!b.visible()||Math.abs(ridgeHeight(f.u,f.v)-h)>1.65)continue;
  const dir=f.v15Reverse?-1:1;
  for(const t of [.13,.26,.39]){
   const m=speed*t*dir,heading=f.heading;
   if(kh27Distance(b,u,v,{u:f.u+Math.sin(heading)*m,v:f.v+Math.cos(heading)*m,heading})<.42)return true;
  }
 }
 return false;
}
window.kh44SafeExitSwept=(u,v,heading,half,owner,px,pz,avoid)=>kh44ExitFeet(u,v,px,pz,heading,half,owner,avoid)&&!kh44ExitPassing(px,pz,owner);
const kh44VehicleHeights={auto:1.76,bus:3.20,truck:3.32,tractor:2.58,car:1.76,taxi:1.77,cart:1.72};
window.kh44ChaseLimit=(u,v,h,dx,dz,want,distance,focus,lift,ignore)=>{
 const bodies=[];
 for(const b of kh38Bodies.values()){
  const f=b.f;if(f===ignore||Math.hypot(u-f.u,v-f.v)>want+kh38Extent(b)+.36||!b.visible())continue;
  const y=ridgeHeight(f.u,f.v);bodies.push({b,y,top:y+(kh44VehicleHeights[b.kind]||1.95)});
 }
 const pieces=Math.max(1,Math.ceil(want/.13));
 for(let i=1;i<=pieces;i++){
  const t=want*i/pieces,px=u+dx*t,pz=v+dz*t,py=h+focus+(lift-focus)*t/Math.max(.035,distance);
  for(const q of bodies)if(py>=q.y-.15&&py<=q.top+.18&&kh27Distance(q.b,px,pz)<.22)return Math.max(.035,t-.15);
 }
 return want;
};
window.kh44AutoStaticSweep=(f,u,v,a,span=.72,r=.53)=>kh38StaticRoadProbe(()=>{
 const turn=Math.atan2(Math.sin(a-f.heading),Math.cos(a-f.heading)),du=u-f.u,dv=v-f.v;
 const fits=(x,z,h)=>[-span,0,span].every(k=>v7OwnClear(f,x+Math.sin(h)*k,z+Math.cos(h)*k,r));
 if(!fits(f.u,f.v,f.heading))return fits(u,v,a);
 const n=Math.max(1,Math.ceil((Math.hypot(du,dv)+Math.abs(turn)*span)/.16));
 for(let i=1;i<=n;i++){const t=i/n;if(!fits(f.u+du*t,f.v+dv*t,f.heading+turn*t))return false;}
 return true;
});
