(() => {
 const mobile=()=>!!navigator.maxTouchPoints&&(/Android|iPhone|iPad|iPod|Windows Phone|Mobile/i.test(navigator.userAgent)||navigator.userAgentData?.mobile===true||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1));
 const paths={run:'<circle cx="15" cy="4.5" r="2"/><path d="m6 10 4-3 3 1 3 4h4M5 19h4l3-5 4 3v4M10 7l-3 6-4 1"/>',passenger:'<circle cx="8" cy="5" r="2"/><path d="M7 9v6h5l3 5m5 1-4-7h-5V9M3 10v8h7"/>',interact:'<path d="M9 13V7a2 2 0 0 1 4 0v5-1c0-2 3-2 3 0v1c0-2 3-2 3 0v1c0-1 3-1 3 1v3c0 3-2 5-5 5h-4l-7-7c-2-2 0-4 2-3l1 1Z"/><path d="M5 7a6 6 0 0 1 11-3"/>',talk:'<path d="M21 11c0 5-4 8-9 8a10 10 0 0 1-4-1l-5 2 1-4a7 7 0 0 1-2-5c0-5 4-8 10-8s9 3 9 8Z"/><path stroke-width="2.4" d="M8 11h.1m4 0h.1m4 0h.1"/>',drive:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.2"/><path d="M3 11h6m6 0h6m-9 4v6"/>',horn:'<path d="M3 8h4c4 0 8-2 12-5v15c-4-3-8-5-12-5H3zM7 13l2 7h3l-2-6m11-5 2-1m-2 4 2 1"/>',brake:'<rect x="6" y="3" width="12" height="18" rx="3"/><path d="M9 8h6M9 12h6m-6 4h6"/>',camera:'<path d="M3 7h5l2-3h4l2 3h5v13H3z"/><circle cx="12" cy="13" r="3.5"/>',jump:'<path d="m5 13 7-7 7 7M12 6v13m-5 2h10"/>',ride:'<path d="M15 3h5v18h-5M3 12h13m-4-4 4 4-4 4"/>',up:'<path d="m5 14 7-7 7 7M12 7v14"/>',down:'<path d="m5 11 7 7 7-7M12 3v15"/>',boost:'<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>'};
 const icon=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+paths[n]+'</svg>';
 const keyName=code=>code==='Space'?' ':code==='ShiftLeft'?'Shift':code.startsWith('Key')?code.slice(3).toLowerCase():code;
 const axes={active:false,front:0,side:0};
 window.KHMobile={isMobile:mobile,axes,install(api){
   const phone=mobile();document.body.classList.toggle('kh22Mobile',phone);
   if(!phone||document.getElementById('khTouch'))return;
   const root=document.createElement('div');root.id='khTouch';root.hidden=true;
   root.setAttribute('role','group');root.setAttribute('aria-label','Touch gameplay controls');
   root.innerHTML='<div class="kh22Stick kh22Move" aria-label="Movement joystick"><div class="kh22Knob"></div><i class="kh22Tick north"></i><i class="kh22Tick east"></i><i class="kh22Tick south"></i><i class="kh22Tick west"></i><small>MOVE</small></div><div class="kh22Stick kh22Look" aria-label="Camera joystick"><div class="kh22Knob"></div><small>LOOK</small></div><div class="kh22Actions"></div>';
   document.body.append(root);
   const movement=['KeyW','KeyA','KeyS','KeyD'],resets=[];
   let look=[0,0], prev=performance.now(), flight;
   const fire=(el,type,code)=>el.dispatchEvent(new KeyboardEvent(type,{bubbles:true,cancelable:true,code,key:keyName(code)}));
   function clear(){for(const reset of resets)reset();look=[0,0];}
   function stick(el,aim){
     let id=null;
     const knob=el.querySelector('.kh22Knob');
     function move(e){if(e.pointerId!==id)return;const r=el.getBoundingClientRect(),radius=r.width*.34;let x=(e.clientX-r.left-r.width*.5)/radius,y=(e.clientY-r.top-r.height*.5)/radius,mag=Math.max(1,Math.hypot(x,y));x/=mag;y/=mag;knob.style.setProperty('--kx',x*radius+'px');knob.style.setProperty('--ky',y*radius+'px');if(aim)look=[Math.abs(x)>.12?x:0,Math.abs(y)>.12?y:0];else{const magnitude=Math.hypot(x,y),gain=magnitude>.16?Math.min(1,(magnitude-.16)/.84)/magnitude:0;Object.assign(axes,{active:true,front:-y*gain,side:x*gain});Object.assign(api.getKeys(),{KeyW:y<-.22,KeyA:x<-.22,KeyS:y>.22,KeyD:x>.22});}}
     function end(e){if(id===null||e&&e.pointerId!==id)return;const active=id;id=null;if(el.hasPointerCapture(active))el.releasePointerCapture(active);knob.style.removeProperty('--kx');knob.style.removeProperty('--ky');if(aim)look=[0,0];else{Object.assign(axes,{active:false,front:0,side:0});for(const k of movement)api.getKeys()[k]=false;}}
     el.onpointerdown=e=>{if(e.button!==0||id!==null)return;e.preventDefault();id=e.pointerId;el.setPointerCapture(id);move(e)};
     el.onpointermove=move;el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;resets.push(()=>end());
   }
   stick(root.querySelector('.kh22Move'),false);stick(root.querySelector('.kh22Look'),true);
   const ground=[['run','Run','ShiftLeft',true],['passenger','Passenger','KeyU'],['interact','Interact','KeyF'],['talk','Talk','KeyT'],['drive','Drive','KeyE'],['ride','Ride / exit','KeyE'],['horn','Horn','KeyB'],['brake','Brake','Space',true],['camera','Camera','KeyC']];
   const aerial=[['boost','Boost','ShiftLeft',true],['up','Ascend','Space',true],['down','Descend','KeyC',true]];
   const actions=root.querySelector('.kh22Actions');
   function makeButton([name,label,code,hold],air){
     const button=document.createElement('button');button.type='button';button.className='kh22Action';button.dataset.action=name;button.dataset.air=air?'yes':'no';button.setAttribute('aria-label',label);button.title=label;button.innerHTML=icon(name)+'<span>'+label+'</span>';actions.append(button);
     let id=null;
     function release(e){if(id===null||e&&e.pointerId!==id)return;const active=id;id=null;if(button.hasPointerCapture(active))button.releasePointerCapture(active);api.getKeys()[code]=false;fire(button,'keyup',code);button.classList.remove('held');}
     function tap(){const target=name==='interact'&&!window.kh38ExitState?.()&&!window.kh27VehicleHint?.()&&api.rideNear?.()?'KeyE':code;fire(button,'keydown',target);fire(button,'keyup',target);api.getKeys()[target]=false;}
     button.onpointerdown=e=>{if(e.button!==0||id!==null||button.disabled)return;e.preventDefault();if(!hold){tap();return;}id=e.pointerId;button.setPointerCapture(id);fire(button,'keydown',code);api.getKeys()[code]=true;button.classList.add('held');};
     button.onpointerup=button.onpointercancel=button.onlostpointercapture=release;
     button.onclick=e=>{if(e.detail===0&&e.pointerType!=='touch')tap()};
     resets.push(()=>release());
   }
   ground.forEach(spec=>makeButton(spec,false));aerial.forEach(spec=>makeButton(spec,true));
   const extras=document.createElement('div');extras.className='kh28TouchExtras';root.append(extras);
   const extra=(id,label,path,fn)=>{
    const b=document.createElement('button');b.type='button';b.className='kh22Action kh28TouchAction';
    b.dataset.extra=id;b.setAttribute('aria-label',label);b.title=label;
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'+path+'</svg><span>'+label+'</span>';
    // Do not let a touch begin a game-camera drag. Click also supports keyboard focus.
    b.addEventListener('pointerdown',e=>e.stopPropagation());b.addEventListener('click',e=>fn(b,e));extras.append(b);return b;
   };
   const wheel=extra('wheel','Emotes','<circle cx="12" cy="12" r="9"/><path d="M8 13c1 4 7 4 8 0m-7-4h.01m6 0h.01"/>',b=>{if(window.kh28OpenWheel)window.kh28OpenWheel();else{fire(b,'keydown','KeyZ');fire(b,'keyup','KeyZ');}});
   const shoulder=extra('shoulder','Shoulder','<path d="M6 6h12v12H6zM2 12h8m4 0h8m-3-3 3 3-3 3M5 9l-3 3 3 3"/>',()=>window.kh28Shoulder?.());
   const center=extra('center','Center view','<circle cx="12" cy="12" r="6"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>',()=>window.kh28CameraRecenter?.());
   const aim=extra('aim','Aim','<circle cx="12" cy="12" r="7"/><path d="M12 7v10m-5-5h10"/>',()=>window.kh28CombatTouch?.('aim'));
   let kh42TouchID=null,kh42PointerClick=false;
   const kh42TouchGun=()=>!!window.kh41CombatConfig?.(window.kh28CombatStatus?.()?.itemId);
   const fireButton=extra('fire','Use item','<path d="M12 2l2.2 6.2 6.5-2.2-3.1 6 4.4 4-6.3.4L12 22l-3.7-5.6-6.3-.4 4.4-4-3.1-6 6.5 2.2z"/>',(_,e)=>{
    const pointerClick=e.detail!==0||e.pointerType==='touch'||e.pointerType==='pen'||e.pointerType==='mouse';
    if(pointerClick&&kh42PointerClick){kh42PointerClick=false;return;}
    if(kh42TouchGun()){
     if(pointerClick)return;
     window.kh42TriggerDown?.('touch');window.kh42TriggerUp?.('touch');return;
    }
    window.kh28CombatTouch?.('fire');
   });
   function kh42FinishTouch(e,abort=false){
    if(kh42TouchID===null||e&&e.pointerId!==kh42TouchID)return;
    const id=kh42TouchID;kh42TouchID=null;
    if(fireButton.hasPointerCapture?.(id))fireButton.releasePointerCapture(id);
    if(abort)window.kh42ClearTrigger?.();else window.kh42TriggerUp?.('touch',id);
    fireButton.classList.remove('held');
   }
   fireButton.addEventListener('pointerdown',e=>{
    if(e.button!==0||kh42TouchID!==null)return;
    kh42PointerClick=false;
    if(!kh42TouchGun()||root.hidden||extras.hidden||fireButton.hidden||api.blocked?.())return;
    e.preventDefault();kh42TouchID=e.pointerId;kh42PointerClick=true;
    try{fireButton.setPointerCapture?.(e.pointerId);}catch{}
    fireButton.classList.add('held');window.kh42TriggerDown?.('touch',e.pointerId);
   });
   window.addEventListener('pointerup',e=>kh42FinishTouch(e),true);
   for(const name of ['pointercancel','lostpointercapture'])window.addEventListener(name,e=>kh42FinishTouch(e,true),true);
   resets.push(()=>kh42FinishTouch(null,true));
   const eagleCall=extra('eagleCall','Whistle','<path d="M2 7c4 1 7 3 10 5 3-2 6-4 10-5l-2 5-4 2 1 4-5-3-5 3 1-4-4-2z"/>',()=>window.kh54EagleTouch?.());
   eagleCall.id='kh54EagleCall';
   const gear=extra('gear','Next item','<path d="M4 8h15m-4-4 4 4-4 4M20 16H5m4-4-4 4 4 4"/>',()=>window.kh28CombatTouch?.('next'));
   const reload=extra('reload','Reload','<path d="M19 9a7 7 0 1 0 1 6M19 5v5h-5"/>',()=>window.kh41ReloadKey?.());
   const loot=extra('loot','Pick up','<rect x="4" y="6" width="16" height="13" rx="2"/><path d="M4 11h16m-8-1v4"/>',()=>window.kh28CombatTouch?.('loot'));

   const jumpOrBrake=actions.querySelector('[data-action=brake]'),interact=actions.querySelector('[data-action=interact]'),run=actions.querySelector('[data-action=run]');let groundAction='',interactAction='',runAction='';
   function frame(now){const speedAction=window.kh36DriverBoost?.()?'Boost':'Run';if(run&&speedAction!==runAction){runAction=speedAction;run.innerHTML=icon(speedAction.toLowerCase())+'<span>'+speedAction+'</span>';run.title=speedAction;run.setAttribute('aria-label',speedAction);}const exitState=window.kh38ExitState?.(),riding=!!api.vehicle?.(),seatHint=window.kh27VehicleHint?.();const action=exitState?(exitState.stopped?'Get out':'Stop to exit'):seatHint?'Choose seat':api.rideNear?.()&&!riding?'Ride':'Interact';interact.disabled=!!exitState&&!exitState.stopped;for(const b of actions.querySelectorAll('[data-action=drive],[data-action=ride],[data-action=passenger]'))b.hidden=riding||!(b.dataset.action==='drive'?seatHint?.includes('E · Drive'):b.dataset.action==='ride'?seatHint?.includes('E · Ride')||api.rideNear?.():seatHint?.includes('U · Passenger'));
   actions.querySelector('[data-action=horn]').hidden=!riding;
   interact.hidden=!exitState&&!seatHint&&!api.rideNear?.()&&!api.hasAction?.();if(action!==interactAction){interactAction=action;interact.querySelector('span').textContent=action;interact.title=action;interact.setAttribute('aria-label',action);}const nextAction=api.vehicle?.()?'Brake':'Jump';if(nextAction!==groundAction){groundAction=nextAction;jumpOrBrake.innerHTML=icon(nextAction.toLowerCase())+'<span>'+nextAction+'</span>';jumpOrBrake.title=nextAction;jumpOrBrake.setAttribute('aria-label',nextAction);}const dt=Math.min(2,Math.max(0,(now-prev)/16.67));prev=now;const next=api.flight?.()??document.body.classList.contains('kh21Flying');if(next!==flight){clear();flight=next;root.classList.toggle('kh22Flight',flight);}const show=!window.KHMobileLayout?.portrait()&&!document.hidden&&(api.enabled?.()??true)&&!api.blocked?.()&&!document.body.classList.contains('clean');if(!show&&!root.hidden)clear();root.hidden=!show;document.body.classList.toggle('khTouchActive',show);if(show){
      const status=window.kh28CombatStatus?.()||{},onFoot=!api.vehicle?.()&&!flight,gestureOwnsUI=!!(window.kh28WheelOpen?.()||window.kh29LoadoutOpen?.());
      extras.hidden=!onFoot||gestureOwnsUI;if(extras.hidden||kh42TouchID!==null&&!window.kh41CombatConfig?.(status.itemId))kh42FinishTouch(null,true);
      wheel.hidden=false;
      const bird=window.kh54EagleControlState?.();
      eagleCall.hidden=!bird?.enabled||!bird.ground;
      const birdTitle=bird?.called?'Dismiss eagle':'Call eagle';
      if(eagleCall.getAttribute('aria-label')!==birdTitle){eagleCall.setAttribute('aria-label',birdTitle);eagleCall.title=birdTitle;eagleCall.querySelector('span').textContent=bird?.called?'Dismiss':'Whistle';}
      shoulder.hidden=!window.kh28Shoulder;center.hidden=!window.kh28CameraRecenter;
      const equipped=!!status.equipped||!!status.hands;aim.hidden=!equipped;fireButton.hidden=!equipped;gear.hidden=!(status.count>1);loot.hidden=!status.near;const lootLabel=status.pickLabel||'Pick up';if(loot.getAttribute('aria-label')!==lootLabel){loot.setAttribute('aria-label',lootLabel);loot.title=status.pickHint?lootLabel+' · '+status.pickHint:lootLabel;loot.querySelector('span').textContent=status.pickHint?.includes('School')?'Backpack at School':lootLabel;}
      const boxing=!!(status.hands&&window.kh41BoxingState?.()?.active);reload.hidden=!window.kh41CombatConfig?.(status.itemId);
      for(const [button,label] of [[aim,boxing?'Block':'Aim'],[fireButton,boxing?'Punch':'Use item']])if(button.getAttribute('aria-label')!==label){button.setAttribute('aria-label',label);button.title=label;button.querySelector('span').textContent=label;}
      const pressed=String(boxing?!!window.kh41BoxingState?.()?.guarding:!!status.aiming);if(aim.getAttribute('aria-pressed')!==pressed)aim.setAttribute('aria-pressed',pressed);
      if(!gestureOwnsUI&&(look[0]||look[1]))api.look(look[0]*dt,look[1]*dt);
    }requestAnimationFrame(frame)}
   window.KHMobile.releaseControls=clear;window.KHMobileLayout?.mount(root);requestAnimationFrame(frame);window.addEventListener('blur',clear);document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 }};
})();
