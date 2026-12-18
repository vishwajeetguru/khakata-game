// Vehicle occupants react to a clear, in-game first impact before normal health applies.
(()=>{
 const actors=new WeakMap(),escaped=new Set(),rr=new T.Raycaster(),dir=new T.Vector3(),opaqueProbe=new T.MeshBasicMaterial({side:T.DoubleSide});
 function actor(rig){let p=actors.get(rig);if(!p){p={root:rig.r,rig,name:'Vehicle occupant',kh38Actor:true};actors.set(rig,p);}return p;}
 function visible(o,root){for(let a=o;a;a=a.parent){if(!a.visible)return false;if(a===root)return true;}return false;}
 function add(list,f,rig,model,half,pass=null){
  if(!rig?.r.visible||!model?.visible||!f||Math.hypot(f.u-x,f.v-z)>34||(!pass&&f.kh37DriverOut)||pass?.kh38Gone)return;
  const p=actor(rig);if(p.v8Fallen||p.kh38Fled||kh28Down.has(p))return;
  list.push({p,root:rig.r,h:.86,r:.32,human:true,kh38Seat:{f,rig,model,half,pass}});
 }
 window.kh38Targets=list=>{
  if(kh28Selected===0||kh28Selected===1||window.kh41CombatConfig?.(kh28Selected)){
   for(const o of trafficDrivers)add(list,o.f,o.rig,o.model,o.bus?1.31:.88);
   for(const o of parkedAutoFleet)add(list,o.f,o.rig,o.model,.88);
   for(const o of v13City.traffic){
    const half=Math.max(.74,o.data.size[0]*.5);
    if(o.rig)add(list,o.f,o.rig,o.model,half);
    if(o.passenger)add(list,o.f,o.passenger,o.model,half,o.passenger);
   }
   for(const p of busPeople)if(p.state==='seat')add(list,busLife,p.rig,busLife.model,1.31,p);
  }
  for(const p of escaped)if(p.root.visible&&!p.v8Fallen&&!kh28Down.has(p))list.push({p,root:p.root,h:1,r:.52,human:true});
 };
 window.kh38SeatedAxis=(q,low,high)=>{
  const b=q.kh38Seat.rig.nodes,lowBone=b.find(n=>n.name==='Spine2'),head=b.find(n=>n.name==='Head');
  if(lowBone&&head){lowBone.getWorldPosition(low);head.getWorldPosition(high);high.y+=.09;}
 };
 function blocks(o,m){return !!m&&m.visible!==false&&!(m.transparent&&m.opacity<.63)&&o.name!=='kh37-clear-auto-windshield';}
 window.kh38SeatCover=(q,from,to)=>{
  const {f,model}=q.kh38Seat;if(!kh28Cover(from,to,f))return false;
  dir.subVectors(to,from);const length=dir.length();if(length<.12)return false;rr.set(from,dir.multiplyScalar(1/length));rr.near=.015;rr.far=length-.08;
  model.updateWorldMatrix(true,true);
  let blocked=false;
  model.traverse(o=>{
   if(blocked||!o.isMesh||!visible(o,model))return;
   const old=o.material;
   if(Array.isArray(old)){
    // Test each opaque group from either side without changing the persistent render material.
    const test=old.map(m=>blocks(o,m)?opaqueProbe:m);
    try{o.material=test;blocked=rr.intersectObject(o,false).some(hit=>blocks(o,old[hit.face?.materialIndex||0]));}finally{o.material=old;}
   }else if(blocks(o,old)){
    try{o.material=opaqueProbe;blocked=rr.intersectObject(o,false).length>0;}finally{o.material=old;}
   }
  });
  return !blocked;
 };
 window.kh38Startle=(q,where)=>{
  const {p}=q,{f,rig,half,pass}=q.kh38Seat;if(p.kh38Fled||p.v8Fallen)return false;
  const oldSpeed=f.speed||0;let px,pz;
  if(pass){
   const pos=kh26SafeVehicleExit(f.u,f.v,f.heading,half,f,(u,v)=>Math.hypot(u-x,v-z)<.80||[...escaped].some(p=>Math.hypot(u-p.root.position.x,v-p.root.position.z)<.65));
   if(!pos)return false;[px,pz]=pos;pass.kh38Gone=true;f.kh38StopUntil=life+.85;f.speed=0;
  }else{
   f.speed=0;if(!kh37Relinquish(f,()=>rig,half)){f.speed=oldSpeed;return false;}
   const d=kh37DriverDepartures.get(f);if(!d)return false;({px,pz}=d);
  }
  const away=Math.atan2(px-x,pz-z),root=rig.r;p.kh38Fled=true;p.kh38FleeUntil=life+5.5;p.kh38Start=life;p.kh38Vehicle=f;p.kh38Driver=!pass;rig.kh38Flee=true;
  root.position.set(px,groundFor(px,pz),pz);root.rotation.set(0,away,0);root.visible=true;
  setAvatarAction(rig,rig.actions['Stand up (chair)']?'Stand up (chair)':'Idle',0);
  escaped.add(p);kh28HitUntil=life+.15;if(where)kh28Puff(where,0xffcf8e,.18,.22,.62);message('The occupant got out and ran');return true;
 };
 const prev=window.v11BlockCheck;window.v11BlockCheck=f=>!!(f.kh38StopUntil>life)||!!prev?.(f);
 tick(function kh38FleeTick(dt){
  for(const p of escaped){
   if(p.v8Fallen||p.kh28Defeated)continue;
   const r=p.root,q=r.position,near=Math.hypot(q.x-x,q.z-z)<60;r.visible=near;if(!near)continue;
   let move=false;
   if(life>p.kh38Start+.30&&life<p.kh38FleeUntil){
    const a=Math.atan2(q.x-x,q.z-z),step=2.85*Math.min(dt,.065);
    for(const off of [0,-.48,.48,-.96,.96,-1.43,1.43]){
     const heading=a+off,u=q.x+Math.sin(heading)*step,v=q.z+Math.cos(heading)*step;
     if(!clearAt(u,v,.26,null)||Math.abs(groundFor(u,v)-q.y)>.35||Math.hypot(u-x,v-z)<.65||[...escaped].some(o=>o!==p&&Math.hypot(u-o.root.position.x,v-o.root.position.z)<.45))continue;
     q.set(u,groundFor(u,v),v);r.rotation.y+=Math.atan2(Math.sin(heading-r.rotation.y),Math.cos(heading-r.rotation.y))*Math.min(1,dt*8);move=true;break;
    }
   }
   const state=kh37DriverDepartures.get(p.kh38Vehicle);if(p.kh38Driver&&state){state.px=q.x;state.pz=q.z;state.heading=r.rotation.y;}
   setAvatarAction(p.rig,move?'Run':life<p.kh38Start+.30&&p.rig.actions['Stand up (chair)']?'Stand up (chair)':'Idle',dt);
  }
 });
 window.kh38Retire=q=>{
  const p=q.p;if(!p.kh38Actor)return false;escaped.delete(p);
  if(p.kh38Driver)kh37DriverDepartures.delete(p.kh38Vehicle);
  p.root.removeFromParent();p.root.position.set(1e5,-100,1e5);return true;
 };
 window.kh38State=()=>({seated:kh28Targets().filter(t=>t.kh38Seat).length,fled:[...escaped].map(p=>({id:p.root.uuid,driver:p.kh38Driver,health:kh28Health.get(p)??100,down:!!p.v8Fallen,position:p.root.position.toArray()}))});
})();
