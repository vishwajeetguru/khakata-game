// Oriented footprints, explicit boarding choices, and cabin sound.
const kh27Bodies=new Map();
function kh27Distance(body,u,v,pose=body.f){
 const dx=u-pose.u,dz=v-pose.v,s=Math.sin(pose.heading),c=Math.cos(pose.heading);
 const a=Math.abs(dx*c-dz*s)-body.width,b=Math.max(dx*s+dz*c-body.front,-dx*s-dz*c-body.back);
 return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b));
}
function kh27HitsPlayer(body,old,next=body.f){
 if(flight||inside||mounted||controlled||!body.visible()||Math.abs(ridgeHeight(x,z)-ridgeHeight(next.u,next.v))>2.05)return false;
 const dx=next.u-old.u,dz=next.v-old.v;
 if(Math.hypot(next.u-x,next.v-z)>Math.max(body.front,body.back)+3+Math.hypot(dx,dz))return false;
 const dh=Math.atan2(Math.sin(next.heading-old.heading),Math.cos(next.heading-old.heading));
 const floor=Math.min(.36,kh27Distance(body,x,z,old)-.002);
 const ticks=Math.hypot(dx,dz)>12?1:Math.max(1,Math.min(16,Math.ceil((Math.hypot(dx,dz)+Math.max(body.front,body.back)*Math.abs(dh))/.17)));
 for(let i=1;i<=ticks;i++){const t=i/ticks;
  if(kh27Distance(body,x,z,{u:old.u+t*dx,v:old.v+t*dz,heading:old.heading+t*dh})<floor)return true;
 }
 return false;
}
function kh27Body(f,kind,front,width,visible=()=>true,back=front){
 const b={f,kind,front,back,width,visible};kh27Bodies.set(f,b);
 const former=f.preventStep;f.preventStep=old=>!!former?.(old)||kh27HitsPlayer(b,old);
 return b;
}
for(const [f,s] of v11TrafficSpecs){if(f!==busLife)kh27Body(f,s.kind,s.front,s.half,()=>!f.model||f.model.visible);}
for(const o of v13City.traffic){const [w,,l]=o.data.size;kh27Body(o.f,o.data.large?'truck':o.kind,l*.5,w*.5,()=>o.model.visible);}
kh27Body(villageTraffic.vendor,'cart',1.2,.72);
window.kh27VehicleBlocks=(u,v,r,ignore)=>{
 for(const b of kh27Bodies.values()){
  const {f}=b,ext=Math.max(b.front,b.back,b.width)+r+1;
  if(f===ignore||Math.abs(u-f.u)>ext||Math.abs(v-f.v)>ext||!b.visible())continue;
  if(kh27Distance(b,u,v)<r&&Math.abs(ridgeHeight(u,v)-ridgeHeight(f.u,f.v))<2.05)return true;
 }
 return false;
};
const kh27OriginalAutoTick=v7AutoTick;
v7AutoTick=function(f,dt){
 if(f.manual||!f.active)return kh27OriginalAutoTick(f,dt);
 const b=kh27Bodies.get(f),old={u:f.u,v:f.v,heading:f.heading},runner=f.runner;
 const state=runner&&{u:runner.u,v:runner.v,heading:runner.heading,speed:runner.speed,wait:runner.wait,i:runner.i,stop:runner.stop,laps:runner.laps,visited:runner.visited};
 const connector=f.connector,connectIndex=f.connectIndex,active=f.active;
 kh27OriginalAutoTick(f,dt);
 if(b&&(kh27HitsPlayer(b,old)||window.kh38TrafficSweep?.(f,old))){Object.assign(f,old,{speed:0,connector,connectIndex,active});if(runner&&state)Object.assign(runner,state);}
};
window.kh27TrainClear=(t,next)=>{
 if(flight||inside||mounted||controlled||v13FlyHeight(z)>3.7&&Math.abs(x)<5.25||Math.abs(z-350)>1.7)return true;
 for(let i=0;i<4;i++){const off=(1.5-i)*8.7,a=Math.abs(x-(t.u+off)),b=Math.abs(x-(next+off));if(b<4.48&&b<a-.001)return false;}
 return true;
};
const kh27Choices=[
 {f:busLife,name:'BEST bus',options:[['Passenger',()=>driveLife(busLife,'ST Passenger',busLife.model,busLife.solids,2.65,7,true)],['Driver',()=>driveLife(busLife,'ST Driver',busLife.model,busLife.solids,2.65,8)]]},
 ...[autoLife,...parkedAutoFleet.map(o=>o.f)].map(f=>({f,name:'Auto rickshaw',options:[['Passenger',()=>driveLife(f,'Auto Passenger',f.model,f.solids,1.65,5,true)],['Driver',()=>driveLife(f,'Auto Driver',f.model,f.solids,1.65,6)]]})),
 ...v13City.traffic.map(o=>({f:o.f,name:o.data.name,visible:()=>o.model.visible,options:[['Passenger',()=>v15Drive(o,true)],['Driver',()=>v15Drive(o,false)]]})),
 ...[[fieldTractor,fieldModel],[mountainTractor,transportModel]].map(([f,m])=>({f,name:'Tractor',options:[['Driver',()=>driveLife(f,'Tractor Driver',null,m.solids,2.45,5)]]}))
];
function kh27NearbySeat(){
 if(inside||flight||mapOpen||settings.open||mounted||controlled||prayerActive||v18PhotoOn||v12Mode||window.kh29LoadoutOpen?.())return null;
 let best=null,max=2.40;
 for(const p of kh27Choices){const f=p.f;if(p.visible&&!p.visible())continue;
  const b=kh27Bodies.get(f);
  const dist=b?kh27Distance(b,x,z):f===busLife?kh27Distance({f,width:1.31,front:4.1,back:4.1},x,z):Math.hypot(x-f.u,z-f.v)-1.4;
  if(dist<max&&dist>-.7&&Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))<1.7){best=p;max=dist;}
 }
 return best;
}
let kh27Seat=null;const kh27Picker=document.createElement('section');
kh27Picker.id='kh27SeatPicker';kh27Picker.hidden=true;kh27Picker.setAttribute('role','dialog');kh27Picker.setAttribute('aria-label','Choose a vehicle seat');
document.body.append(kh27Picker);
function kh27PickerClose(){kh27Seat=null;kh27Picker.hidden=true;kh27Picker.replaceChildren();}
function kh27ChooseSeat(i,p=kh27Seat){
 if(!p)return;
 if(Math.abs(p.f.speed||0)>.25){message('Wait for the vehicle to stop');return;}
 const task=p.options[i];if(!task)return;if(task[0]==='Passenger'&&p.f.kh37DriverOut){message('No driver available for this vehicle');return;}if(kh27Seat)kh27PickerClose();task[1]();
}
function kh27PickerOpen(p){
 kh27Seat=p;keys={};kh27Picker.hidden=false;const title=document.createElement('div');title.textContent=p.name+' · Choose a seat';kh27Picker.append(title);
 p.options.forEach(([label],i)=>{const el=document.createElement('button');el.type='button';el.textContent=(i+1)+' · '+label;el.disabled=label==='Passenger'&&p.f.kh37DriverOut;el.onclick=()=>kh27ChooseSeat(i);kh27Picker.append(el);});
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=kh27PickerClose;kh27Picker.append(cancel);
}
const kh27PreviousBlock=window.v11BlockCheck;
window.v11BlockCheck=f=>f===kh27Seat?.f||!!kh27PreviousBlock?.(f);
function kh36Boost(throttle,motor=true){return motor&&throttle>0&&(keys.ShiftLeft||keys.ShiftRight)?1:0;}
function kh36BikeFirst(p,b){
 if(!b)return false;if(!p)return true;
 const f=p.f,body=kh27Bodies.get(f),seatDistance=body?kh27Distance(body,x,z):Math.hypot(x-f.u,z-f.v)-1.4;
 return Math.hypot(x-b.x,z-b.z)<Math.max(.95,seatDistance+.35);
}
window.kh27VehicleHint=()=>{
 if(controlled?.vehicle||mounted)return null;if(kh27Seat)return null;
 const p=kh27NearbySeat();if(!p)return null;
 const b=nearby();if(kh36BikeFirst(p,b))return 'E · Ride '+b.name+(!p.f.kh37DriverOut&&p.options.some(o=>o[0]==='Passenger')?'  |  U · Passenger':'');
 return p.name+'  |  E · Drive'+(!p.f.kh37DriverOut&&p.options.some(o=>o[0]==='Passenger')?'  |  U · Passenger':'');
};
window.kh36DriverBoost=()=>!!((mounted&&!mounted.cycle)||controlled?.vehicle&&!controlled.vehicle.passenger);
window.kh27VehicleKey=code=>{
 if(window.kh29LoadoutOpen?.())return false;
 if(kh27Seat){
  if(code==='Digit1'||code==='Digit2'){kh27ChooseSeat(Number(code.at(-1))-1);return true;}
  if(['KeyF','Escape','KeyE'].includes(code)){kh27PickerClose();return true;}
  if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){keys={};return true;}
 }
 if(code==='KeyE'||code==='KeyU'){
  if(controlled?.vehicle||mounted){if(code==='KeyE'){if(mounted)interactBike();else land();}return true;}
  if(inside||flight||mapOpen||settings.open||controlled||prayerActive||v18PhotoOn||v12Mode)return false;
  const p=kh27NearbySeat(),b=code==='KeyE'?nearby():null;
  if(kh36BikeFirst(p,b)){interactBike();return true;}
  if(p){const role=code==='KeyE'?'Driver':'Passenger',i=p.options.findIndex(o=>o[0]===role);if(i>=0)kh27ChooseSeat(i,p);else message('This vehicle has no passenger seat');return true;}
  // U is passenger only: do not fall through to legacy distant driver bindings.
  if(code==='KeyU')return true;
 }
 if(code==='KeyF'){
  if(controlled?.vehicle){land();return true;}
  if(mounted){interactBike();return true;}
  const p=kh27NearbySeat();if(p){kh27PickerOpen(p);return true;}
 }
 if(code==='KeyB'&&controlled?.vehicle&&!controlled.vehicle.passenger){const f=controlled.vehicle.f;
  if(f&&life-lastHorn>.6){lastHorn=life;v11Horn(f,v11TrafficSpecs.get(f)||{kind:kh27Bodies.get(f)?.kind||'car'});}return true;}
 return false;
};
let kh27Engine=null;
const kh27EngineTones={auto:[48,'triangle',2.05,460],bus:[32,'sawtooth',1.53,230],truck:[34,'sawtooth',1.48,270],tractor:[29,'square',1.93,205],taxi:[50,'triangle',1.82,420],car:[56,'triangle',2.1,580]};
function kh27VehicleSound(){
 const v=controlled?.vehicle,f=v?.f,b=f&&kh27Bodies.get(f),kind=f===busLife?'bus':b?.kind;
 const profile=f&&kind!=='auto'&&v?.model?.userData?.vehicleAsset!=='auto-rickshaw'?(kh27EngineTones[kind]||kh27EngineTones.car):null,active=profile&&villageSounds.audible&&!inside&&!flight&&!mapOpen&&!settings.open;
 if(kh27Engine&&(!active||f!==kh27Engine.f)){
  const n=kh27Engine;kh27Engine=null;const t=n.ctx.currentTime;n.g.gain.setTargetAtTime(.0001,t,.06);n.os.forEach(o=>o.stop(t+.26));
 }
 if(!active)return;
 if(!kh27Engine){
  const ctx=villageSounds.wake();if(!ctx)return;
  const g=ctx.createGain(),lp=ctx.createBiquadFilter();g.gain.value=.0001;lp.type='lowpass';lp.frequency.value=profile[3];lp.connect(g).connect(villageSounds.bus);
  const os=[0,1].map(i=>{const o=ctx.createOscillator();o.type=i?'sine':profile[1];o.connect(lp);o.start();return o;});os[1].onended=()=>{os.forEach(o=>o.disconnect());lp.disconnect();g.disconnect();};kh27Engine={f,kind,ctx,g,lp,os};
 }
 const {ctx,g,lp,os}=kh27Engine,t=ctx.currentTime,speed=Math.min(13,Math.abs(f.speed||0)),hz=profile[0]+speed*(kind==='auto'?5:3.6);
 os[0].frequency.setTargetAtTime(hz,t,.065);os[1].frequency.setTargetAtTime(hz*profile[2],t,.075);lp.frequency.setTargetAtTime(profile[3]+speed*19,t,.09);g.gain.setTargetAtTime((v.passenger?.60:1)*(.012+speed*.0016),t,.12);
}
tick(()=>{if(kh27Seat&&(kh27NearbySeat()!==kh27Seat||Math.hypot(x-kh27Seat.f.u,z-kh27Seat.f.v)>12))kh27PickerClose();kh27VehicleSound();});
window.kh27SeatClose=kh27PickerClose;
window.kh27VehicleSoundTick=kh27VehicleSound;
window.kh27ResolveVehicleContact=()=>{
 if(inside||flight||mounted||controlled)return;
 for(const b of kh27Bodies.values()){
  const f=b.f;if(Math.hypot(x-f.u,z-f.v)>Math.max(b.front,b.back)+1||!b.visible()||Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))>=2.05||kh27Distance(b,x,z)>-.04)continue;
  const exit=kh26SafeVehicleExit(f.u,f.v,f.heading,b.width);
  if(exit){[x,z]=exit;return true;}
 }
 return false;
};
