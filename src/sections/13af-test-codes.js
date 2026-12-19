// Playtest actions never affect the normal save. Normal Controls launch a separate session.
(()=>{
 const gear={KHAGUNS:[0,1,7,8],KHAPISTOL:[0],KHARIFLE:[1],KHAKATTA:[7],KHASHOTGUN:[8]};
 const tools={KHAAUTO:'Bring a parked auto',KHABIKE:'Bring a motorcycle',KHASCOOT:'Bring a scooter',KHACYCLE:'Bring a bicycle',KHABUS:'Go near the existing bus',KHACAR:'Go near an existing city car'};
 const allowed=fromSettings=>window.ready&&!inside&&!flight&&!mapOpen&&(!settings.open||fromSettings)&&!mounted&&!controlled&&!prayerActive&&!v18PhotoOn&&!kh27Seat&&!window.kh29LoadoutOpen?.()&&!window.kh28WheelOpen?.();
 const choices=[
  ['KHAGUNS','All firearms + backpack'],['KHAPISTOL','Pistol'],['KHARIFLE','Rifle'],['KHAKATTA','Desi Katta'],['KHASHOTGUN','Shotgun'],
  ['KHAREFILL','Refill equipped ammo'],...Object.entries(tools)
 ];
 const known=new Set(choices.map(([code])=>code));
 function refill(){
  const id=kh28Selected,p=window.kh41CombatConfig(id);
  if(!p||!kh28Bag.has(id))return 'Equip a firearm before refilling.';
  kh28Bag.set(id,kh29Qty(id,2*p.magSize));kh41Magazine.set(id,p.magSize);
  window.kh41SlotChanged();kh41SaveMagazine();kh29Save();
  return kh28Gear[id].n+' refilled for this test session';
 }
 function loadout(ids){
  kh29HasBag=true;
  for(const [i,id] of ids.entries()){
   const p=window.kh41CombatConfig(id);if(!p)continue;
   const n=2*p.magSize;
   kh29Stash.delete(id);kh29Drops.delete(id);kh29DropModels.get(id)?.removeFromParent();kh29DropModels.delete(id);
   kh29Found.add(id);kh28Bag.set(id,kh29Qty(id,n));kh41Magazine.set(id,Math.min(p.magSize,kh28Bag.get(id)));
   if(ids.length===4)kh29Slots[i]=id;else kh29PickSlot(id);
  }
  kh29Select(ids[0]);kh41SaveMagazine();kh29Save();
  return ids.length===4?'Four firearms + backpack added to this test session':kh28Gear[ids[0]].n+' + ammo added to this test session';
 }
 function spawnSpot(owner,front,half){
  for(const d of [5,6.5,8,9.5])for(const off of [0,.56,-.56,1.15,-1.15,1.75,-1.75,Math.PI]){
   const a=yaw+Math.PI+off,U=x+Math.sin(a)*d,V=z+Math.cos(a)*d;
   const h=kh28WalkGround(U,V);if(Math.abs(h-kh28WalkGround(x,z))>.85||kh43ProtectedAt(U,V))continue;
   const candidate={u:U,v:V,heading:a};
   const footprint={width:half,front,back:front};
   if([...kh38Bodies.values()].some(b=>b.f!==owner&&b.visible()&&Math.hypot(U-b.f.u,V-b.f.v)<kh38Extent(b)+front+1&&kh38Gap(kh38Box(footprint,candidate),kh38Box(b,b.f))<.7))continue;
   if(![-front,0,front].every(k=>clearAt(U+Math.sin(a)*k,V+Math.cos(a)*k,half+.22,owner)))continue;
   if(!kh26SafeVehicleExit(U,V,a,half,owner))continue;
   return candidate;
  }
  return null;
 }
 function bringAuto(){
  const autos=parkedAutoFleet.filter(o=>!o.f.manual&&!o.f.active&&!o.f.kh37DriverOut);
  const car=autos.find(o=>o.f.kh44TestCar)||autos.at(-1);
  if(!car)return 'No parked test auto is free';
  const f=car.f,p=spawnSpot(f,1.35,.72);if(!p)return 'No safe space here. Walk to an open road and try again.';
  Object.assign(f,p,{speed:0,kh44TestCar:true,connector:null,runner:null});
  v7AutoPose(f,car.model);dirty=true;
  return 'Test auto nearby · E drive / U ride';
 }
 function bringBike(mode){
  const b=rides.find(o=>mode==='KHASCOOT'?o.scoot:mode==='KHACYCLE'?o.cycle:!o.scoot&&!o.cycle);
  if(!b)return 'That vehicle is not available in this build';
  const p=spawnSpot(b,1.02,.38);if(!p)return 'No safe space here. Walk to an open road and try again.';
  b.x=p.u;b.z=p.v;b.a=p.heading+Math.PI;
  b.model.position.set(p.u,kh28WalkGround(p.u,p.v)+.035,p.v);b.model.rotation.y=p.heading;b.model.visible=true;dirty=true;
  return b.name+' nearby · E to ride';
 }
 function approach(code){
  const bus=code==='KHABUS';
  const list=bus?[busLife]:v13City.traffic.filter(o=>['car','taxi','sedan','kalibiri','suv'].includes(o.kind)).map(o=>o.f);
  const sorted=list.filter(f=>Number.isFinite(f.u+f.v+f.heading)).sort((a,b)=>Math.abs(a.speed||0)-Math.abs(b.speed||0)||Math.hypot(a.u-x,a.v-z)-Math.hypot(b.u-x,b.v-z));
  for(const f of sorted){
   const p=kh26SafeVehicleExit(f.u,f.v,f.heading,window.kh44RideHalf(f,bus?1.3:1),f);
   if(!p||Math.hypot(f.u-p[0],f.v-p[1])>3.6)continue;
   [x,z]=p;yaw=Math.atan2(x-f.u,z-f.v);pitch=-.08;where(x,z,yaw);dirty=true;
   return bus?'Near the existing bus. Board when stopped.':'Near an existing city car. Wait for it to stop.';
  }
  return 'No safe approach found. Try again in a moment.';
 }
 function run(value,fromSettings=false){
  if(!kh44TestMode)return 'Test mode is off';
  const code=value.trim().toUpperCase();
  if(!allowed(fromSettings))return 'Close other menus and get on foot before using a cheat.';
  if(Object.hasOwn(gear,code))return loadout(gear[code]);
  if(code==='KHAREFILL')return refill();
  if(code==='KHAAUTO')return bringAuto();
  if(['KHABIKE','KHASCOOT','KHACYCLE'].includes(code))return bringBike(code);
  if(code==='KHABUS'||code==='KHACAR')return approach(code);
  return 'Unknown cheat code';
 }
 function testURL(enabled,code){
  const u=new URL(location.href);u.searchParams.set('v','V52-Mobile-Performance');
  u.searchParams.delete('cheat');u.searchParams.delete('test');
  if(enabled){u.searchParams.set('test','1');if(known.has(code))u.searchParams.set('cheat',code);}
  return u.href;
 }
 function installMenu(){
  const pane=settings.querySelector('[data-panel="controls"]');
  if(!pane||pane.querySelector('#kh45Cheats'))return;
  const box=document.createElement('section');box.id='kh45Cheats';box.setAttribute('aria-labelledby','kh45CheatsTitle');
  const title=document.createElement('h3');title.id='kh45CheatsTitle';title.textContent='Cheat codes';
  const info=document.createElement('p');info.textContent=kh44TestMode?'TEST MODE ON · Selecting a code applies it now. The normal save is untouched.':'TEST MODE OFF · Selecting a code starts a separate, fresh test session and applies it automatically.';
  const actions=document.createElement('div');actions.className='kh45Actions';
  const status=document.createElement('p');status.setAttribute('role','status');
  function btn(parent,label,fn){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.addEventListener('click',fn);parent.append(b);return b;
  }
  if(kh44TestMode){
   btn(actions,'Reset test session',()=>location.replace(testURL(true)));
   btn(actions,'Turn off & return to normal game',()=>location.replace(testURL(false)));
  }else btn(actions,'Enable test mode',()=>location.assign(testURL(true)));
  const grid=document.createElement('div');grid.className='kh45Grid';
  for(const [code,label] of choices){
   if(!kh44TestMode&&code==='KHAREFILL')continue;
   btn(grid,label,()=>{
    if(!kh44TestMode){location.assign(testURL(true,code));return;}
    const result=run(code,true);status.textContent=result;message(result);
    if(!/^(Close|No |Equip|That )/.test(result))v7Close();
   }).dataset.cheat=code;
  }
  box.append(title,info,actions,grid,status);
  const heading=pane.querySelector('h3,h2');if(heading)heading.after(box);else pane.prepend(box);
  const css=document.createElement('style');css.textContent='#kh45Cheats{display:grid;gap:10px;margin:10px 0 18px;padding:14px;background:#152d35;border:1px solid #749ca271;border-radius:10px}#kh45Cheats h3,#kh45Cheats p{margin:0}#kh45Cheats p{font-size:13px;line-height:1.4;color:#d9e6dd}#kh45Cheats [role=status]:empty{display:none}#kh45Cheats [role=status]{color:#ffdb8e}#kh45Cheats .kh45Actions{display:flex;gap:7px;flex-wrap:wrap}#kh45Cheats .kh45Grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,145px),1fr));gap:7px}#kh45Cheats button{min-height:44px;border-radius:7px;border:1px solid #8ba9a7;color:#f9efdb;background:#25454b;font:650 13px/1.2 system-ui;cursor:pointer;padding:7px 10px}#kh45Cheats .kh45Actions button{border-color:#caab65;color:#ffe5ac}#kh45Cheats button:focus-visible{outline:2px solid #ffdd87;outline-offset:2px}';document.head.append(css);
 }
 installMenu();
 if(!kh44TestMode)return;
 window.kh45ApplyInitialCheat=()=>{
  const u=new URL(location.href),code=u.searchParams.get('cheat');
  if(code===null)return;
  u.searchParams.delete('cheat');history.replaceState(history.state,'',u.href);
  if(known.has(code))message(run(code));
 };
 const panel=document.createElement('dialog');panel.id='kh44TestPanel';panel.setAttribute('aria-labelledby','kh44TestTitle');
 panel.innerHTML='<form><h2 id="kh44TestTitle">Khakata · Playtest</h2><p>Temporary test session. Refresh clears it. Your normal game save is untouched.</p><label for="kh44Code">Cheat code</label><div class="kh44Input"><input id="kh44Code" maxlength="24" autocomplete="off" spellcheck="false" placeholder="KHAAUTO"><button type="submit">Run</button></div><div id="kh44Codes"></div><p role="status"></p><button class="kh44Close" type="button">Back to game</button></form>';
 const button=document.createElement('button');button.id='kh44TestLauncher';button.type='button';button.textContent='TEST · Cheats';button.setAttribute('aria-keyshortcuts','Shift+K');
 const style=document.createElement('style');
 style.textContent='#kh44TestLauncher{position:fixed;top:clamp(165px,23svh,204px);left:9px;z-index:34;min-height:38px;border:1px solid #b9a36f;border-radius:8px;background:#17282e;color:#ffdfa5;padding:.35em .75em;font:700 13px system-ui;cursor:pointer}body.clean #kh44TestLauncher{display:none}#kh44TestPanel{z-index:3000;background:#15272e;color:#f4eedc;border:1px solid #a38d5d;border-radius:14px;width:min(520px,calc(100vw - 24px));max-height:90svh;box-sizing:border-box;font:15px system-ui;color-scheme:dark}#kh44TestPanel::backdrop{background:#081216b8;backdrop-filter:blur(2px)}#kh44TestPanel form{display:grid;gap:10px}#kh44TestPanel p,#kh44TestPanel h2{margin:0}#kh44TestPanel [role=status]{color:#f5d392;min-height:21px}#kh44TestPanel input,#kh44TestPanel button{font:inherit;min-height:42px;border:1px solid #799497;border-radius:7px;color:#faf1dd;background:#243b42;padding:5px 10px}#kh44TestPanel button{cursor:pointer}#kh44Codes{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px}.kh44Input{display:flex;gap:6px}.kh44Input input{width:100%;min-width:0}';
 document.head.append(style);document.body.append(button,panel);
 const input=panel.querySelector('input'),status=panel.querySelector('[role=status]');
 const submit=code=>{status.textContent=run(code);message(status.textContent);};
 for(const [code,label] of [['KHAGUNS','All four firearms'],['KHAREFILL','Refill equipped ammo'],...Object.entries(tools)]){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.title=code;b.onclick=()=>{input.value=code;submit(code);};panel.querySelector('#kh44Codes').append(b);
 }
 let priorFreeze=false;
 function open(){
  if(panel.open)return;
  if(!allowed()){message('Get on foot to open the test panel');return;}
  priorFreeze=!!window.freeze;window.freeze=true;keys={};window.kh42InputCancel?.();document.exitPointerLock?.();
  status.textContent='';panel.showModal();input.focus();
 }
 button.onclick=open;
 panel.querySelector('.kh44Close').onclick=()=>panel.close();
 panel.querySelector('form').onsubmit=e=>{e.preventDefault();submit(input.value);};
 panel.addEventListener('close',()=>{window.freeze=priorFreeze;keys={};last=performance.now();if(!priorFreeze)kh25Schedule();button.focus();});
 // Capture only the toggle and stop ordinary game controls from seeing typed codes.
 window.addEventListener('keydown',e=>{
  if(panel.open&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();panel.close();return;}
  if(e.code==='KeyK'&&e.shiftKey&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();if(panel.open)panel.close();else open();}
 },true);
 panel.addEventListener('keydown',e=>e.stopPropagation());panel.addEventListener('keyup',e=>e.stopPropagation());
 window.kh44TestStatus=()=>({active:true,save:'temporary'});
})();
