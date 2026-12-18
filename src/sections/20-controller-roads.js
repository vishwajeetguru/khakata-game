await kh24Phase(96,'Preparing the map','Checking arrival locations and main vehicle routes.');
// V23. Release every input on a focus change, including held mobile sticks.
avatar.heading=yaw+PI;
function release23(){keys={};pointer=null;combatTrigger=false;combatAim=false;lean=0;}
document.addEventListener('visibilitychange',()=>{if(document.hidden)release23()});
window.addEventListener('blur',release23);
canvas.addEventListener('pointercancel',release23);
const handle23=window.onkeydown;
window.onkeydown=e=>{
 if(e.target?.matches?.('input,select,textarea,[contenteditable=true]')||settings.open)return;
 if(veerState==='Fall Flat'&&['KeyI','KeyE','KeyU','KeyJ','KeyQ'].includes(e.code))return;
 if(e.repeat&&['KeyZ','Space'].includes(e.code)&&veerOnFoot())return;
 return handle23(e);
};
// Build the menu from the final list including post-initialisation destinations.
const police23=stops.find(o=>/Police Chowki/.test(o.name));
if(police23)Object.assign(police23,{a:v22PX,b:v22PZ+9,w:0,h:-.10});
const water23=stops.filter(o=>/fountain/i.test(o.name));
water23.forEach((o,i)=>{const f=kh21Fountains[i];if(f)Object.assign(o,{a:f.g.position.x+f.r+3.2,b:f.g.position.z,w:PI/2,h:-.14});});
const priority23=/Police Chowki|fountain|Mobile network|Armoury|Shooting range|trauma|Factory bridge|Old factory|Gawarguru east|School|Mill|गिरणी/i;
function refreshPlaces23(){
 const all=v13MapPoi().slice().sort((a,b)=>Number(priority23.test(b.name))-Number(priority23.test(a.name))||a.name.localeCompare(b.name));
 choices16.splice(0,choices16.length,...all);places16.replaceChildren(new Option('जगह चुनें · Places',''));
 all.forEach((o,i)=>places16.add(new Option(o.name,i)));
}
refreshPlaces23();
const go23=travel;
function kh24FindArrival(a,b,safe){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 if(safe(a,b))return [a,b];
 for(let radius=.65;radius<=9;radius+=.65){
  for(let i=0;i<24;i++){let angle=i*PI/12,u=a+radius*Math.sin(angle),v=b+radius*Math.cos(angle);
   if(safe(u,v))return [u,v];
  }
 }
 return null;
}
function kh24ArrivalSafe(u,v){
 return clearAt(u,v,.32,null)&&!v22PedList.some(p=>!p.carried&&Math.hypot(p.root.position.x-u,p.root.position.z-v)<.73)
  &&![...v11TrafficSpecs].some(([f,s])=>v22Active(f,s)&&v22PointRect(v22Rect(f),u,v,.4));
}
travel=o=>{
 if(!o)return false;
 const destination=kh24FindArrival(o.a,o.b,kh24ArrivalSafe);
 if(!destination){message('आसपास सुरक्षित जगह नहीं मिली। दूसरी जगह चुनें।');return false;}
 if(v18PhotoOn)v18Toggle();
 release23();veerState='Idle';veerTime=0;veerBlockedTime=0;veerCooldown=0;
 go23({...o,a:destination[0],b:destination[1]});
 if(controlled||mounted){message('पहले सुरक्षित जगह पर वाहन से उतरें।');return false;}
 // An animal interaction in the legacy handler can offset the player's
 // position from the safe point. Check that final location as well.
 if(!kh24ArrivalSafe(x,z)){[x,z]=destination;favorite=null;}
 lastPX=x;lastPZ=z;avatar.heading=yaw+PI;v13MapCard.hidden=true;v13MapSelected=null;
 return true;
};
window.kh24TravelAudit=()=>({count:choices16.length,unreachable:choices16.filter(o=>!kh24FindArrival(o.a,o.b,kh24ArrivalSafe)).map(o=>o.name)});
window.addEventListener('keydown',e=>{if(mapOpen&&places16===e.target&&e.code!=='Escape'&&e.code!=='KeyM')e.stopImmediatePropagation();},true);
places16.addEventListener('change',()=>places16.blur());
const css23=document.createElement('style');css23.textContent='#places16{border-color:#efbf63;color:#fff1bf} @media(max-height:500px){#atlasWrap .v13MapCard{bottom:12px;right:64px;padding:9px;width:min(270px,70vw)}#atlasWrap .v13MapLegend{display:none}#atlasWrap .v13MapTools{top:72px}}';document.head.append(css23);
// Reflective segmented medians. Leave crossings, tight bends and driveways open.
const median23=[],grid23=new Map();
function medianRun23(path,clearance=6){
 for(let i=1;i<path.length-1;i++){
 const [u,v]=path[i],[a,b]=path[i-1],[c,d]=path[i+1],len=Math.hypot(c-a,d-b);if(!len||i<clearance||i>path.length-clearance)continue;
 const dx=(c-a)/len,dz=(d-b)/len;
 if([...v22Near(v22Roads,u,v,6)].some(t=>Math.abs(t.dx*dx+t.dz*dz)<.86&&Math.hypot(u-t.a,v-t.b)<t.w/2+4))continue;
 if(!clearAt(u,v,.38,null)||Math.abs(ridgeHeight(u,v))>.08)continue;
 if([...v22Near(grid23,u,v,1)].some(t=>Math.hypot(t.u-u,t.v-v)<.69))continue;
 const part={u,v,dx,dz,y:ridgeHeight(u,v),hl:Math.min(.54,len/4),hw:.13};median23.push(part);v22Index(grid23,part,u,v,1,1);
 }
}
for(let i of [0,1,2,3,6,8,11])medianRun23(trails[i][1]);
for(let z0 of [215,265,315,365])for(let [l,r] of [[-98,-52],[-52,0],[0,52],[52,98]])medianRun23(Array.from({length:r-l+1},(_,i)=>[l+i,z0]));
for(let x0 of [-98,-52,0,52,98])for(let z0 of [215,265,315])if(x0!==0||z0!==315)medianRun23(Array.from({length:51},(_,i)=>[x0,z0+i]));
const curb23=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.77}),median23.length),temp23=new T.Object3D();
median23.forEach((m,i)=>{temp23.position.set(m.u,m.y+.095,m.v);temp23.rotation.y=Math.atan2(m.dx,m.dz);temp23.scale.set(.26,.15,m.hl*1.98);temp23.updateMatrix();curb23.setMatrixAt(i,temp23.matrix);curb23.setColorAt(i,new T.Color(i%2?0xf1bd46:0x31343a))});street.add(curb23);
function hitsMedian23(u,v,r){for(const m of grid23.get(v22Cell(u,v))||[])if(v22PointRect(m,u,v,r))return true;return false;}
window.khMedian23=hitsMedian23;
window.kh23=()=>({x,z,yaw,pitch,view:thirdPerson?'third':'first',action:avatar.current,mode:controlled?.name||mounted?.name||'foot',places:choices16.length,medians:median23.length,water:water23,police:police23,playerVisible:avatar.r.visible,cam:camera.position.toArray()});
// Reproducible three-vehicle regression with actual dimensions and shared road centre.
window.crossing23=()=>{
 const original=[...v11TrafficSpecs],people=v22PedList,stats={...v22Stats},result=[];
 try{
  v22PedList=[];v11TrafficSpecs.clear();
  const road=trails[1][1].filter(([u])=>u>34&&u<82);
  for(const [source,reverse,start,speed] of [[mountainTractor,false,1,4],[garbage,true,15,4.2],[rescueF,true,3,6]]){
   let p=reverse?[...road].reverse():road;let f=routeFollower({path:p,stops:[]},speed,0,start);
   v11TrafficSpecs.set(f,{...original.find(([k])=>k===source)[1],enabled:()=>true});v22Attach(f);result.push(f);
  }
  let start=result.map(f=>f.u),pen=0;
  for(let i=0;i<125;i++){
   for(let f of result){if(f.i<f.route.length-3)f.step(.1);else f.speed=0;}
   for(let a of result)for(let b of result)if(a!==b)pen=Math.max(pen,v22SAT(v22Rect(a),v22Rect(b)));
  }
  return {start,end:result.map(f=>f.u),pen,passed:result[0].u>Math.max(result[1].u,result[2].u)};
 }finally{v11TrafficSpecs.clear();for(const [k,s] of original)v11TrafficSpecs.set(k,s);v22PedList=people;Object.assign(v22Stats,stats);}
};
// Vehicle free look is independent of the steering heading.
let look23=0,lookRide23=null;
function rotate23(dx,dy){
 if(mounted||controlled?.vehicle)look23=clamp(look23-dx,thirdPerson?-PI:-1.48,thirdPerson?PI:1.48);
 else yaw-=dx;
 pitch=clamp(pitch-dy,flight?-PI/2:-1.37,flight?.42:1.41);
}
let pointer23=null;
canvas.onpointerdown=e=>{
 if(pointer23!==null||mapOpen||settings.open||!combatShop.hidden)return;
 pointer23=e.pointerId;canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY];
};
canvas.onpointermove=e=>{
 if(!pointer||pointer23!==e.pointerId)return;
 rotate23((e.clientX-pointer[0])*.004*v7Sensitivity,(e.clientY-pointer[1])*.0036*v7Sensitivity);
 pointer=[e.clientX,e.clientY];
};
canvas.onlostpointercapture=e=>{if(pointer23===e.pointerId){pointer=null;pointer23=null;}};
window.addEventListener('blur',()=>pointer23=null);
const view23=playerCamera;
playerCamera=dt=>{
 const ride=mounted||controlled?.vehicle||null;
 if(ride!==lookRide23){lookRide23=ride;look23=0;}
 if(ride){
  if(keys.ArrowUp||keys.ArrowDown)rotate23(0,dt*(+!!keys.ArrowDown-+!!keys.ArrowUp));
  if(!thirdPerson)look23=clamp(look23,-1.48,1.48);
  const heading=yaw;
  try{yaw+=look23;view23(dt);}finally{yaw=heading;}
 }else view23(dt);
};
const originalWalk23=walk;
walk=dt=>{
 if(!combatShop.hidden||mapOpen||settings.open)return;
 const movingVehicle=mounted||controlled?.vehicle&&!controlled.vehicle.passenger;
 if(!movingVehicle)return originalWalk23(dt);
 const count=Math.max(1,Math.ceil(dt/.032));
 for(let i=0;i<count;i++){
  const oldX=x,oldZ=z,f=controlled?.vehicle?.f,prior=f&&v11TrafficSpecs.has(f)?{u:f.u,v:f.v,heading:f.heading}:null;
  originalWalk23(dt/count);
  if(mounted)v22ManualSafety(oldX,oldZ);
  if(prior){
   const prev=v22Rect(f,prior.u,prior.v,prior.heading),now=v22Rect(f);
   if(v22TrafficBlock(f,now,prev,true)||v22StaticDepth(now)>Math.max(.02,v22StaticDepth(prev)+.003)){
    Object.assign(f,prior);f.speed=0;f.v8Brake=true;x=f.u;z=f.v;yaw=f.heading+PI;v22Sync(f);break;
   }
  }
 }
};
v13Guide.unshift(['V23 · नियंत्रण और रास्ते',[
 ['W A S D','चलें। Shift के साथ दौड़ें। Space से कूदें, Z से झुकें।'],
 ['C · कैमरा','गाड़ी चलाते समय माउस खींचें या दायाँ जॉयस्टिक घुमाएँ। गाड़ी की दिशा स्टीयरिंग से बदलती है।'],
 ['M · जगह चुनें','Police Chowki या fountain चुनें और Visit place दबाएँ। गाड़ी से उतरकर वीर वहाँ पहुँचेगा।'],
 ['डिवाइडर','बाईं लेन में चलें। चौराहे पर खुली जगह से मुड़ें।']
]]);v13RenderGuide();
// Keep the map keyboard focus out of hidden controls after fast travel.
const visit23=$('v13FastTravel');
visit23.addEventListener('click',()=>{visit23.blur();places16.blur();});
const toggle23=toggleMap;
toggleMap=()=>{if(!mapOpen){refreshPlaces23();v13MapCard.hidden=true;v13MapSelected=null;}toggle23();if(!mapOpen)document.activeElement?.blur?.();};
$('khRadar').onclick=()=>toggleMap();
// Preflight long vehicles against static scenery. Ease back to the original
// lane gradually around the tight mill bend and the farm turning area.
function fitLane23(f,lo,hi){
 const p=f.v22Route,offsets=[];
 if(!p||p.length<=hi)return;
 for(let i=lo;i<=hi;i++){
  const a=p[Math.max(0,i-4)],b=p[Math.min(p.length-1,i+4)],h=Math.atan2(b[0]-a[0],b[1]-a[1]),[u,v]=p[i];
  let best=Infinity,choice=[0,0];
  for(let j=0;j<=32;j++){
   const d=Math.ceil(j/2)*(j%2?-.25:.25),x=d*Math.cos(h),z=-d*Math.sin(h);
   if(f!==v18CartF&&j&&!v22RoadAt(u+x,v+z,Math.sin(h),Math.cos(h)))continue;
   const cost=v22StaticDepth(v22Rect(f,u+x,v+z,h,.35))*80+Math.abs(d);
   if(cost<best){choice=[x,z];best=cost;if(!cost)break;}
  }
  offsets.push(choice);
 }
 for(let i=lo;i<=hi;i++)for(let k=0;k<2;k++){
  let delta=0;
  for(let j=-4;j<=4;j++)delta+=(offsets[i-lo+j]?.[k]||0)*(5-Math.abs(j))/25;
  p[i][k]+=delta;
 }
}
fitLane23(garbage,1380,1450);
// Refuse collection follows the through street instead of the bus-only
// out-and-back service stops. The public bus keeps its scheduled stops.
{
 const p=garbage.v22Route;
 if(p.length>1651&&Math.abs(p[1416][0]-20)<5&&Math.abs(p[1650][0]+18)<5){
  const through=v22LanePath(trace([trafficRoutes.bus.path[1416],[12,-50],[0,-50],[-12,-48],trafficRoutes.bus.path[1650]],false,48),garbage);
  p.splice(1417,233,...through.slice(1,-1));
  garbage.v22Stops=new Map([...garbage.v22Stops].filter(([i])=>i<=1416||i>=1650).map(([i,o])=>[i>=1650?i-186:i,o]));
 }
}
// Turn on the approach road in front of the farm, clear of the fence.
{
 const p=v18CartF.v22Route,n=p.length-1;
 const loop=trace([p[n-22],[130,-14.9],[136,-17],[140,-18.4],[142,-17.2],[141,-15.5],[137,-14.2],[128,-11.1],p[22]],false,44);
 loop.forEach((point,i)=>p[(n-22+i)%n]=point);
 p[n]=p[0].slice();
}
fitLane23(busLife,445,511);
// Check the new join as well as the approach after the route is shortened.
fitLane23(garbage,1430,1530);
