// Passenger destinations reuse the occupied vehicle's real forward route.
let kh37Trip=null,kh37RideMessage='',kh37RideMessageUntil=0;
function kh37Passenger(){const v=controlled?.vehicle;return v?.passenger&&v.f&&(v.f.runner?.route?.length||v.f.route?.length)?v:null;}
function kh37Half(f){return f.v15Width?f.v15Width*.5:f===busLife?1.31:.88;}
function kh37ShowNote(note){kh37RideMessage=note;kh37RideMessageUntil=life+6;}
function kh37TripClear(reached=false){
 if(!kh37Trip)return;
 if(!reached&&v13Waypoint===kh37Trip.pin)v13Waypoint=kh37Trip.prevPin;
 kh37Trip=null;
}
function kh37RouteStop(f,w,exclude=-1){
 const follower=f.runner||f,route=follower.route,n=route?.length,joined=!!f.connector,fu=joined?follower.u:f.u,fv=joined?follower.v:f.v;
 if(!n||!Number.isInteger(follower.i)||f.kh37DriverOut||![w.a,w.b,fu,fv].every(Number.isFinite))return null;
 const start=((follower.i%n)+n)%n,bus=f===busLife,authored=bus?new Set((f.data?.stops||[]).map(s=>s[0])):null;
 let u=fu,v=fv,run=0;const pool=[];
 for(let k=0;k<n;k++){
  const i=(start+k)%n,point=route[i],du=point[0]-u,dv=point[1]-v,d=Math.hypot(du,dv);
  if(k){if(!Number.isFinite(d)||d>24)break;run+=d;u=point[0];v=point[1];}
  if(i===exclude||authored&&!authored.has(i)||k===0&&Math.hypot(point[0]-fu,point[1]-fv)>1.1)continue;
  const off=Math.hypot(w.a-u,w.b-v);if(off>(bus?38:26))continue;
  const h=groundFor(u,v);if(!Number.isFinite(h)||Math.abs(h-groundFor(w.a,w.b))>3.5)continue;
  const ahead=route[(i+1)%n],heading=k===0?follower.heading:Math.atan2(ahead[0]-u,ahead[1]-v);
  pool.push({i,u,v,heading,off,run});
 }
 pool.sort((a,b)=>a.off-b.off+(a.run-b.run)*.021);
 for(const p of pool.slice(0,24)){
  const exit=kh26SafeVehicleExit(p.u,p.v,p.heading,kh37Half(f),f);
  if(exit&&Math.hypot(w.a-exit[0],w.b-exit[1])<=(bus?42:30))return p;
 }
 return null;
}
function kh37SetTrip(o){
 const v=kh37Passenger();if(!v||v.f.kh37DriverOut)return 'This vehicle has no available driver.';
 const f=v.f,c=kh39PickStop(f,o);
 if(!c)return f===busLife?'No reachable bus stop near that pin. Choose a place closer to the bus route.':'No safe short route to that pin. Choose a nearby roadside location.';
 const previous=kh37Trip&&v13Waypoint===kh37Trip.pin?kh37Trip.prevPin:v13Waypoint;
 const pin={x:o.a,z:o.b,name:o.name};v13Waypoint=pin;
 kh37Trip={f,o:{a:o.a,b:o.b,name:o.name},c,pin,prevPin:previous,lastMove:life,u:f.u,v:f.v,alternates:0};
 kh37RideMessage='';return '';
}
function kh37AtArrival(trip){
 const {f,c}=trip;if(c.short)return c.done===true;if(f.connector)return false;
 const follower=f.runner||f,n=follower.route?.length;if(!n)return false;
 const previous=(c.i-1+n)%n;
 return (follower.i===c.i||f!==busLife&&follower.i===previous)&&Math.hypot(f.u-c.u,f.v-c.v)<(f===busLife?.65:1.05);
}
const kh37PrevTrafficHold=window.v11BlockCheck;
window.v11BlockCheck=f=>{
 const p=kh37Passenger(),own=p?.f===f;
 return !!(own&&!f.kh37DriverOut&&(!kh37Trip||kh37Trip.f===f&&kh37AtArrival(kh37Trip)))||!!kh37PrevTrafficHold?.(f);
};
function kh37RideTick(){
 kh37UI();const trip=kh37Trip,v=kh37Passenger();if(!trip)return;
 if(v?.f!==trip.f){kh37TripClear();return;}
 const {f,o,c}=trip;
 if(f.kh37DriverOut){kh37TripClear();kh37ShowNote('Ride cancelled · no driver available');return;}
 if(Math.hypot(f.u-trip.u,f.v-trip.v)>.4){trip.u=f.u;trip.v=f.v;trip.lastMove=life;}
 if(kh37AtArrival(trip)&&Math.abs(f.speed||0)<.35){
  const exit=kh26SafeVehicleExit(f.u,f.v,f.heading,kh37Half(f),f);
  if(exit){land();if(!kh37Passenger()){kh37TripClear(true);kh37UI();message('Dropped off near '+o.name);return;}}
  if(trip.alternates<2){const alt=kh39PickStop(f,o,c.i);if(alt){trip.c=alt;trip.lastMove=life;trip.alternates++;kh37ShowNote('Finding another safe drop-off');return;}}
  kh37TripClear();kh37ShowNote('No safe drop-off here. Choose another stop.');return;
 }
 if(life-trip.lastMove>32){kh37TripClear();kh37ShowNote('Ride paused by traffic. Choose another stop when clear.');}
}
const kh37Hud=document.createElement('section'),kh37TripLabel=document.createElement('span'),kh37MapBtn=document.createElement('button'),kh37CancelBtn=document.createElement('button');
kh37Hud.id='kh37Passenger';kh37Hud.className='kh39Interact';kh37Hud.hidden=true;
kh37TripLabel.setAttribute('aria-live','polite');kh37MapBtn.type=kh37CancelBtn.type='button';
kh37MapBtn.className='kh39CTA';kh37MapBtn.setAttribute('aria-keyshortcuts','M');
const kh39RideKey=document.createElement('kbd'),kh39RideText=document.createElement('span');kh39RideKey.textContent='M';kh39RideText.textContent='Choose destination';kh37MapBtn.append(kh39RideKey,kh39RideText);kh37CancelBtn.textContent='Cancel ride';kh37CancelBtn.hidden=true;
kh37Hud.append(kh37TripLabel,kh37MapBtn,kh37CancelBtn);document.body.append(kh37Hud);
const kh37MapBanner=document.createElement('p');kh37MapBanner.id='kh37MapBanner';kh37MapBanner.hidden=true;kh37MapBanner.setAttribute('role','status');v13MapWrap.append(kh37MapBanner);
const kh37Style=document.createElement('style');kh37Style.textContent=`#kh37Passenger,#kh37MapBanner{position:fixed;z-index:14;left:50%;transform:translateX(-50%);display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.48em;padding:.46em .55em;max-width:min(96vw,580px);width:max-content;border:1px solid #4d8488;border-radius:10px;background:#142d36f2;color:#fff5db;font:600 12px system-ui}#kh37Passenger{top:max(10px,env(safe-area-inset-top))}#kh37Passenger[hidden],#kh37MapBanner[hidden],#kh37Passenger button[hidden],#v13FastTravel[hidden]{display:none!important}#kh37Passenger button{border:1px solid #8cbaba;border-radius:6px;padding:.32em .6em;background:#284a52;color:#f9e9cb;cursor:pointer}#kh37MapBanner{position:absolute;z-index:7;top:auto;bottom:43px;margin:0;text-align:center;pointer-events:none}@media(max-width:600px){#kh37Passenger{top:66px;max-width:82vw}#kh37Passenger button{min-height:36px}#kh37MapBanner{bottom:49px;max-width:76vw}}`;
document.head.append(kh37Style);
const kh37WaypointButton=$('v13SetPoint'),kh37FastButton=$('v13FastTravel'),kh37MapDistance=$('v13MapDistance');
const kh37OldSetPoint=kh37WaypointButton.onclick,kh37OldFast=kh37FastButton.onclick,kh37OldPointerUp=atlas.onpointerup;
function kh37UI(){
 const v=kh37Passenger(),show=!!v&&!settings.open&&!inside&&!flight&&!v18PhotoOn&&!window.kh29LoadoutOpen?.();
 kh37Hud.hidden=!show||mapOpen||document.body.classList.contains('clean');kh37CancelBtn.hidden=!kh37Trip;kh37MapBtn.hidden=!!v?.f.kh37DriverOut;
 if(show){
  const label=kh37Trip?'Riding to '+kh37Trip.o.name:life<kh37RideMessageUntil?kh37RideMessage:v.f.kh37DriverOut?'No driver available':'Passenger';
  const action=kh37Trip?'Change destination':'Choose destination';if(kh39RideText.textContent!==action)kh39RideText.textContent=action;
  if(kh37TripLabel.textContent!==label)kh37TripLabel.textContent=label;
 }
 kh37MapBanner.hidden=!show||!mapOpen;
 if(show&&mapOpen){const line=kh37Trip?'Riding to '+kh37Trip.o.name+' · choose a new pin to change it':'Pick a map pin or tap a road, then select Ride here';if(kh37MapBanner.textContent!==line)kh37MapBanner.textContent=line;}
 const label=show&&mapOpen?'Ride here':'Set waypoint';if(kh37WaypointButton.textContent!==label)kh37WaypointButton.textContent=label;
 const hideFast=show&&mapOpen;if(kh37FastButton.hidden!==hideFast)kh37FastButton.hidden=kh37FastButton.disabled=hideFast;
}
const kh37BaseMap=toggleMap;
toggleMap=(...args)=>{const r=kh37BaseMap(...args);kh37UI();return r;};
function kh37OpenRideMap(){if(!kh37Passenger()||settings.open||inside||flight||v18PhotoOn)return false;if(!mapOpen)toggleMap();kh37UI();return true;}
kh37MapBtn.onclick=kh37OpenRideMap;
kh37CancelBtn.onclick=()=>{kh37TripClear();kh37ShowNote('Destination cancelled · still on board');kh37UI();};
window.addEventListener('keydown',e=>{
 if(!e.repeat&&e.code==='KeyM'&&!mapOpen&&!e.target?.closest?.('input,textarea,select,[contenteditable]')&&kh37OpenRideMap()){e.preventDefault();e.stopImmediatePropagation();}
},true);
kh37WaypointButton.onclick=function(e){
 if(!kh37Passenger())return kh37OldSetPoint?.call(this,e);
 if(!v13MapSelected)return;
 const why=kh37SetTrip(v13MapSelected);if(why){kh37MapDistance.textContent=why;return;}
 v13MapCard.hidden=true;toggleMap();kh37UI();message('Driver heading toward '+kh37Trip.o.name);
};
kh37FastButton.onclick=function(e){if(kh37Passenger()){kh37MapDistance.textContent='Use Ride here to travel with your driver.';return;}return kh37OldFast?.call(this,e);};
atlas.onpointerup=function(e){
 const moved=v13MapDrag?.moved,hit=v13MapHits.some(({p,label:b})=>b&&e.clientX>b[0]&&e.clientX<b[2]&&e.clientY>b[1]&&e.clientY<b[3]||Math.hypot(p[0]-e.clientX,p[1]-e.clientY)<13);
 kh37OldPointerUp?.call(this,e);if(!kh37Passenger()||moved||hit||!v13MapProject)return;
 kh37UI();
 const {scale,cx,cy,wide}=v13MapProject,a=v13MapCenter.x+(wide?cy-e.clientY:e.clientX-cx)/scale,b=v13MapCenter.z+(wide?e.clientX-cx:e.clientY-cy)/scale;
 v13MapSelected={a,b,name:'Road waypoint'};$('v13MapPlace').textContent='Road waypoint';kh37MapDistance.textContent=Math.round(Math.hypot(x-a,z-b))+' m away';v13MapCard.hidden=false;
};
tick(kh37RideTick);
window.kh37PassengerState=()=>({passenger:!!kh37Passenger(),trip:kh37Trip?{name:kh37Trip.o.name,index:kh37Trip.c.i,stop:[kh37Trip.c.u,kh37Trip.c.v],destination:[kh37Trip.o.a,kh37Trip.o.b]}:null});
