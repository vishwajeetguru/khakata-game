// V30 Photo Mode. Owns camera inputs only while open; world and capture share the final light pass.
(()=>{
 const zooms=[24,35,50,75,105], angles=['eye','low','high','free'], filters=['Natural','Warm','Cool','Mono'], modes=['photo','video','panorama'];
 const st={focal:50,zoom:2,ev:0,focusMode:'AF-C',focus:50,afLocked:false,levelAngle:0,grid:true,level:true,flash:false,filter:'Natural',cameraAngle:'eye',mode:'photo',recording:false,recordSeconds:0,recent:'',recentType:'',time:'',battery:'100%',remaining:'999+',format:'PNG',iso:100,aperture:'3.5',shutter:'1/250s',wb:'AUTO',lens:'24–105mm f/2.8',hidden:false};
 let ui=null,pre=null,drag=null,clickTime=0,zoomAt=-1,updated=-1,afAt=-1,focusDistance=7,targetFocus=7,actualEV=0,actualFov=50,currentHeight=0,desiredRoll=0,roll=0,focusShot=true,filterId=0,pending='',captureURL='',clipUrl='',flashAt=-1,rec=null,recCanvas=null,recContext=null,recStream=null,recChunks=null,recStart=0,recFrame=0,recType='',shot=0;
 const offset=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3(),center=new T.Vector2(),baseQ=new T.Quaternion(),rotQ=new T.Quaternion(),photoKeys=new Set();
 const clamp30=(n,a,b)=>Math.max(a,Math.min(b,n));
 const lerp30=(a,b,s,d)=>a+(b-a)*(1-Math.exp(-s*d));
 const number30=(n,d)=>Number.isFinite(Number(n))?Number(n):d;
 const normalFov=()=>2*Math.atan(18/(st.focal*camera.aspect))*180/PI;
 const cameraOptions=document.createElement('div');cameraOptions.className='kh30CameraOptions kh30Glass';cameraOptions.hidden=true;cameraOptions.setAttribute('aria-label','Camera settings');
 let showHands=true,steady=false,modelError=false;
 const canOpen=()=>window.ready&&!window.freeze&&!inside&&!flight&&!settings.open&&!mapOpen&&!prayerActive&&!mounted&&!controlled&&!kh27Seat&&!v12Mode&&v12Panel.hidden&&!window.kh29LoadoutOpen?.()&&!kh26Locomotion.air;
 function label(text){if(ui?.announce)ui.announce(text);else if(ui?.status)ui.status.textContent=text;}
 function paint(force=false){if(!ui)return;const now=performance.now();if(!force&&now-updated<70)return;updated=now;
  st.time=window.kh21Time(Math.floor(gameMinutes));st.levelAngle=roll*180/PI;st.focal=zooms[st.zoom];
  st.recordSeconds=st.recording?Math.floor((now-recStart)/1000):0;
  st.iso=hour===3?800:hour===2?200:100;st.shutter=hour===3?'1/60s':hour===2?'1/125s':'1/250s';
  st.format=st.mode==='video'?'VIDEO':'PNG';st.battery='100%';st.remaining='999+';
  ui.update({...st,focus:st.focus/100,focusMeters:focusDistance,shutterPulse:shot,recordSupported:typeof MediaRecorder!=='undefined'&&!!HTMLCanvasElement.prototype.captureStream});
 }
 function setZoom(i){st.zoom=Math.round(clamp30(number30(i,st.zoom),0,4));st.focal=zooms[st.zoom];paint(true);}
 function setValue(name,value){
  if(name==='focal'){const i=zooms.indexOf(Number(value));if(i>=0)setZoom(i);return;}
  if(name==='zoom'){setZoom(value);return;}
  if(name==='ev')st.ev=clamp30(number30(value,st.ev),-2,2);
  else if(['grid','level','flash','hidden'].includes(name))st[name]=typeof value==='boolean'?value:!st[name];
  else if(name==='filter'){const s=String(value),i=filters.findIndex(f=>f.toLowerCase()===s.toLowerCase());filterId=i<0?(filterId+1)%filters.length:i;st.filter=filters[filterId];}
  else if(name==='focusMode'){
   const f=String(value).toUpperCase(),q=f==='MANUAL'?'Manual':['AF-C','AF-S'].includes(f)?f:st.focusMode;
   if(q!==st.focusMode){st.focusMode=q;st.afLocked=q==='Manual';focusShot=q!=='Manual';if(q==='Manual')st.focus=clamp30(Math.log(Math.max(.7,focusDistance)/.7)/Math.log(160/.7)*100,0,100);}
  }
  else if(name==='focus'){st.focus=clamp30(number30(value,st.focus),0,100);st.focusMode='Manual';targetFocus=.7*Math.pow(160/.7,st.focus/100);st.afLocked=true;focusShot=false;}
  else if(name==='cameraAngle'){
   const next=angles.includes(value)?value:angles[(angles.indexOf(st.cameraAngle)+1)%3];
   if((st.cameraAngle==='free')!==(next==='free'))offset.set(0,0,0);st.cameraAngle=next;
  }
  else if(name==='mode'){const q=String(value).toLowerCase();if(modes.includes(q)&&q!==st.mode){if(st.recording&&q!=='video')stopVideo();st.mode=q;}}
  paint(true);
 }
 function changeStep(k,d){if(k==='ev')setValue('ev',Math.round((st.ev+d*.25)*100)/100);else if(k==='zoom'||k==='focal')setZoom(st.zoom+d);else if(k==='focus'){focusShot=true;afAt=-1;}else if(k==='cameraAngle')setValue('cameraAngle',null);}
 function freeLens(){setValue('cameraAngle',st.cameraAngle==='free'?'eye':'free');}
 function openSettings(){cameraOptions.hidden=!cameraOptions.hidden;if(!cameraOptions.hidden)cameraOptions.querySelector('button')?.focus({preventScroll:true});}
 function settingsButton(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>fn(b);cameraOptions.append(b);return b;}
 settingsButton('Reset lens and tilt',()=>{setZoom(2);setValue('ev',0);setValue('focusMode','AF-C');setValue('filter','Natural');setValue('cameraAngle','eye');desiredRoll=0;cameraOptions.hidden=true;});
 settingsButton('Hands: shown',b=>{showHands=!showHands;b.textContent='Hands: '+(showHands?'shown':'hidden');});
 settingsButton('Sway: on',b=>{steady=!steady;b.textContent='Sway: '+(steady?'off':'on');});
 settingsButton('Close settings',()=>{cameraOptions.hidden=true;ui?.get('kh30CameraSettings')?.focus({preventScroll:true});});
 function recent(){if(clipUrl&&st.recentType==='video'){saveURL(clipUrl,'Khakata-DSLR-'+nameTime()+'.'+(recType.includes('mp4')?'mp4':'webm'));return;}
  if(captureURL)saveURL(captureURL,'Khakata-DSLR-'+nameTime()+'.png');}
 function hide(on){cameraOptions.hidden=true;setValue('hidden',typeof on==='boolean'?on:!st.hidden);}
 function shutter(){
  if(!v18PhotoOn)return false;
  if(st.mode==='video'){record();return true;}if(pending||st.recording)return false;
  pending=st.mode;shot=1;flashAt=st.flash?performance.now():-1;paint(true);return true;
 }
 function ensureUI(){
  if(ui)return true;if(!window.kh30PhotoUI)return false;
  ui=window.kh30PhotoUI(v18Photo,{capture:shutter,record,close:toggle,hide,settings:openSettings,recent,focus:()=>{focusShot=true;afAt=-1;},change:(n,v)=>setValue(n,n==='focus'?100*Number(v):v),step:changeStep,zoom:v=>changeStep('zoom',v),freeLens,filters:()=>setValue('filter',null)});
  if(ui)ui.view.append(cameraOptions);
  return !!ui;
 }
 function toggle(){
  if(v18PhotoOn){
   stopVideo();pending='';cameraOptions.hidden=true;photoKeys.clear();drag=null;pointer=null;v18PhotoOn=false;v18Photo.hidden=true;
   document.body.classList.remove('kh26TakingPhoto','kh30CameraOn','kh28PhotoClean');$('kh27PhotoHUD')?.setAttribute('aria-expanded','false');keys={};
   if(pre){thirdPerson=pre.third;$('khCamera').value=thirdPerson?'third':'first';yaw=pre.yaw;pitch=pre.pitch;camera.fov=pre.fov;camera.rotation.z=pre.roll;renderer.toneMappingExposure=pre.exposure;camera.updateProjectionMatrix();}
   post.uniforms.kh30Gain.value=1;post.uniforms.kh30Focus.value=0;post.uniforms.kh30Filter.value=0;window.kh30ViewModel?.reset();pre=null;$('kh27PhotoHUD')?.focus({preventScroll:true});return true;
  }
  if(!canOpen()||!ensureUI())return false;
  pre={third:thirdPerson,yaw,pitch,fov:camera.fov,roll:camera.rotation.z,exposure:renderer.toneMappingExposure};
  window.kh28OpenWheel?.(false);
  v18PhotoOn=true;v18Photo.hidden=false;thirdPerson=false;$('khCamera').value='first';pointer=null;keys={};kh26ResetWalk();
  offset.set(0,0,0);actualFov=normalFov();actualEV=st.ev;desiredRoll=roll=currentHeight=0;focusShot=true;afAt=updated=-1;drag=null;st.hidden=false;
  if(st.cameraAngle==='free')st.cameraAngle='eye';$('kh27PhotoHUD')?.setAttribute('aria-expanded','true');document.body.classList.add('kh26TakingPhoto','kh30CameraOn');window.kh30ViewModel?.reset();paint(true);return true;
 }
 v18Toggle=toggle;window.kh30PhotoActive=()=>v18PhotoOn;
 function keyboard(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return false;
  const c=e.code;
  if(!v18PhotoOn){if(!e.repeat&&(c==='Semicolon'||c==='KeyM'&&!e.shiftKey)&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){if(toggle()){e.preventDefault();e.stopImmediatePropagation();return true;}}
   return false;}
  const form=e.target?.closest?.('#v18Photo button,#v18Photo input,#v18Photo select,[contenteditable]');
  if(c==='Tab')return false;
  if(form&&['Enter','Space'].includes(c)&&!e.repeat)return false;
  if(form?.matches?.('input,select')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(c))return false;
  e.preventDefault();e.stopImmediatePropagation();
  if(['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE'].includes(c)){photoKeys.add(c);return true;}
  if(c==='KeyW'||c==='KeyS'||c==='Equal'||c==='Minus'||c==='NumpadAdd'||c==='NumpadSubtract'){
   changeStep('zoom',['KeyW','Equal','NumpadAdd'].includes(c)?1:-1);return true;}
  if(e.repeat)return true;
  if(c==='Escape'||c==='Semicolon'||c==='KeyM'){toggle();if(c==='KeyM'&&e.shiftKey)toggleMap();}
  else if(c==='Enter'||c==='Space')shutter();else if(c==='KeyR'){if(st.focusMode==='Manual')setValue('focusMode','AF-S');focusShot=true;afAt=-1;}
  else if(c==='KeyF')setValue('mode',modes[(modes.indexOf(st.mode)+1)%modes.length]);
  else if(c==='KeyV')record();else if(c==='KeyH')hide();else if(c==='KeyL')freeLens();else if(c==='KeyT'){desiredRoll=0;}
  return true;
 }
 window.kh30PhotoKey=keyboard;
 window.addEventListener('keyup',e=>{if(v18PhotoOn){photoKeys.delete(e.code);e.stopImmediatePropagation();}},true);
 window.addEventListener('blur',()=>{photoKeys.clear();drag=null;if(st.recording)stopVideo()});
 window.addEventListener('wheel',e=>{if(!v18PhotoOn||e.ctrlKey||e.metaKey||!e.deltaY||e.target?.closest?.('input[type=range]'))return;
  e.preventDefault();e.stopImmediatePropagation();const t=performance.now();if(t-zoomAt>115){changeStep('zoom',e.deltaY<0?1:-1);zoomAt=t;}
 },{capture:true,passive:false});
 window.addEventListener('pointerdown',e=>{
  if(!v18PhotoOn||e.target!==canvas||e.button!==0&&e.pointerType!=='touch')return;
  e.preventDefault();e.stopImmediatePropagation();if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};canvas.setPointerCapture(e.pointerId);
 },true);
 window.addEventListener('pointermove',e=>{
  if(!v18PhotoOn||drag?.id!==e.pointerId)return;
  e.preventDefault();e.stopImmediatePropagation();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
  yaw-=dx*.0036*v7Sensitivity;pitch=clamp(pitch-dy*.0032*v7Sensitivity,-1.22,1.15);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
  if(!v18PhotoOn||drag?.id!==e.pointerId)return;const snap=type==='pointerup'&&drag.dist<5;drag=null;e.stopImmediatePropagation();if(snap&&performance.now()-clickTime>180){clickTime=performance.now();shutter();}
 },true);
 window.kh30Walk=dt=>{
  if(!v18PhotoOn)return walk(dt);
  const left=photoKeys.has('KeyA')||photoKeys.has('ArrowLeft'),right=photoKeys.has('KeyD')||photoKeys.has('ArrowRight'),up=photoKeys.has('ArrowUp'),down=photoKeys.has('ArrowDown');
  if(st.cameraAngle==='free'){
   const r=+right-+left,f=+up-+down;forward.set(Math.cos(yaw)*r-Math.sin(yaw)*f,0,-Math.sin(yaw)*r-Math.cos(yaw)*f);
   if(forward.lengthSq()>0){axis.copy(offset).addScaledVector(forward.normalize(),dt*2.25);if(axis.length()>7)axis.setLength(7);
    if(!kh28Solid(x+axis.x,z+axis.z,kh28WalkGround(x,z)+1.65))offset.copy(axis);}
   keys={};
  }else keys={KeyA:left,KeyD:right,KeyW:up,KeyS:down};
  walk(dt);keys={};
 };
 function measureFocus(){
  forward.set(0,0,-1).applyQuaternion(camera.quaternion);
  let best=Infinity;
  function prox(root,r,h){
   if(!root?.visible)return;const p=root.position,ox=p.x-camera.position.x,oy=p.y+h-camera.position.y,oz=p.z-camera.position.z;
   const d=ox*forward.x+oy*forward.y+oz*forward.z;
   if(d>.35&&d<best&&ox*ox+oy*oy+oz*oz-d*d<r*r)best=d;
  }
  for(const q of folk)if(!q.v8Fallen&&!q.mintReplacement)prox(q.root,.56,1);
  for(const q of mintPeople)if(!q.v8Fallen)prox(q.root,.54,.9);
  for(const q of v13City.traffic)prox(q.model,1.18,.85);
  prox(busLife.model,1.7,1.27);
  // One ray-box pass, not a full list of building colliders at every distance sample.
  const o=camera.position,dx=forward.x,dz=forward.z;
  for(const b of blocks){
   if(b.kh23BusProxy)continue;
   const [u,v,w,h]=b;if(Math.abs(u-o.x)>105+w||Math.abs(v-o.z)>105+h)continue;
   if(Math.abs(dx)<1e-5&&Math.abs(u-o.x)>w||Math.abs(dz)<1e-5&&Math.abs(v-o.z)>h)continue;
   const tx1=Math.abs(dx)<1e-5?-Infinity:(u-w-o.x)/dx,tx2=Math.abs(dx)<1e-5?Infinity:(u+w-o.x)/dx;
   const tz1=Math.abs(dz)<1e-5?-Infinity:(v-h-o.z)/dz,tz2=Math.abs(dz)<1e-5?Infinity:(v+h-o.z)/dz;
   const enter=Math.max(.55,Math.min(tx1,tx2),Math.min(tz1,tz2)),leave=Math.min(Math.max(tx1,tx2),Math.max(tz1,tz2));
   if(enter>=best||enter>105||enter>leave)continue;
   const X=o.x+dx*enter,Z=o.z+dz*enter,Y=o.y+forward.y*enter,gr=groundFor(X,Z),band=b.kh27CameraBand;
   if((band?Y>=band[0]&&Y<=band[1]:Y>=gr&&Y<=gr+4)&&!window.v13SkipBlock?.(b,X,Z))best=enter;
  }
  if(forward.y<.04)for(let i=.75;i<Math.min(105,best);i+=i<18?.67:1.9){
   const X=o.x+dx*i,Z=o.z+dz*i,Y=o.y+forward.y*i;
   if(Y<=groundFor(X,Z)+.06){best=i;break;}
  }
  return best;
 }
 window.kh30ApplyCamera=dt=>{
  if(!v18PhotoOn)return;
  // Derive the view from the normal first-person camera, with no head mesh in frame.
  const dd=+photoKeys.has('KeyE')-+photoKeys.has('KeyQ');desiredRoll=clamp30(desiredRoll+dd*dt*.75,-PI/3,PI/3);roll=lerp30(roll,desiredRoll,13,dt);
  const height=st.cameraAngle==='low'?-.72:st.cameraAngle==='high'?.67:0;currentHeight=lerp30(currentHeight,height,8,dt);
  camera.position.y+=currentHeight;camera.position.add(offset);camera.rotation.z=roll;camera.updateMatrixWorld();
  actualFov=lerp30(actualFov,normalFov(),12,dt);if(Math.abs(camera.fov-actualFov)>.001){camera.fov=actualFov;camera.updateProjectionMatrix();}
  if(st.focusMode!=='Manual'&&(st.focusMode==='AF-C'||focusShot)&&life>=afAt){
   const m=measureFocus();afAt=life+.18;targetFocus=Number.isFinite(m)?Math.min(160,m):120;st.afLocked=Number.isFinite(m);
   if(st.focusMode==='AF-S')focusShot=false;
  }
  focusDistance=lerp30(focusDistance,targetFocus,8,dt);
  if(st.focusMode!=='Manual')st.focus=clamp30(Math.log(Math.max(.7,focusDistance)/.7)/Math.log(160/.7)*100,0,100);
  actualEV=lerp30(actualEV,st.ev,11,dt);post.uniforms.kh30Gain.value=2**actualEV;renderer.toneMappingExposure=2**actualEV;
  post.uniforms.kh30Focus.value=focusDistance;post.uniforms.kh30Filter.value=filterId;
 };
 function saveURL(url,name){const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();}
 const nameTime=()=>new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
 function thumb(c){const a=document.createElement('canvas'),r=Math.min(1,400/c.width,300/c.height);a.width=Math.max(1,Math.floor(c.width*r));a.height=Math.max(1,Math.floor(c.height*r));a.getContext('2d').drawImage(c,0,0,a.width,a.height);return a.toDataURL('image/jpeg',.86);}
 function image(c,kind){
  captureURL=c.toDataURL('image/png');st.recent=thumb(c);st.recentType='photo';
  saveURL(captureURL,'Khakata-'+kind+'-'+nameTime()+'.png');window.kh32PlayCue?.('A07',null,1,.28);paint(true);label(kind==='panorama'?'Panorama saved':'Photo saved');
 }
 function pano(){
  const baseFov=camera.fov,basePos=camera.position.clone(),draw=renderer.domElement,w=draw.width,h=draw.height,nearAspect=w/h;
  const hf=60*PI/180,step=40*PI/180,dir=[-step,0,step],slices=[],f=w/(2*Math.tan(hf/2));
  const ow=Math.min(2048,Math.round(2.70*w)),oh=Math.max(80,Math.min(740,Math.round(.67*h))),out=document.createElement('canvas');out.width=ow;out.height=oh;
  const ctx=out.getContext('2d'),t=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
  baseQ.copy(camera.quaternion);
  try{
   renderer.shadowMap.autoUpdate=false;camera.fov=2*Math.atan(Math.tan(hf/2)/nearAspect)*180/PI;camera.updateProjectionMatrix();
   for(const q of dir){
    camera.quaternion.copy(baseQ).multiply(rotQ.setFromAxisAngle(axis.set(0,1,0),-q));camera.updateMatrixWorld();
    renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(draw,0,0);slices.push(c);
   }
   const theta=step+21*PI/180;
   for(let i=0;i<ow;i++){
    const a=(2*(i+.5)/ow-1)*theta,slot=a< -step*.5?0:a>step*.5?2:1,delta=a-dir[slot];
    const cx=Math.round(w/2+f*Math.tan(delta)),take=Math.min(h,Math.round(h*.69/Math.cos(delta)));
    ctx.drawImage(slices[slot],clamp30(cx,0,w-1),(h-take)/2,1,take,i,0,1,oh);
   }
  }finally{
   camera.position.copy(basePos);camera.quaternion.copy(baseQ);camera.fov=baseFov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
   renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);renderer.setRenderTarget(t);renderer.shadowMap.autoUpdate=shadow;
  }
  image(out,'panorama');
 }
 function stopVideo(){if(rec&&rec.state==='recording')rec.stop();st.recording=false;paint(true);}
 function record(){
  if(!v18PhotoOn)return;
  if(st.recording){stopVideo();return;}
  if(rec)return;
  if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream){label('Video recording is unavailable in this browser. Photo and panorama still work.');return;}
  try{
   st.mode='video';const orig=renderer.domElement,ratio=Math.min(1,1280/orig.width,720/orig.height);
   recCanvas=document.createElement('canvas');recCanvas.width=Math.max(2,Math.floor(orig.width*ratio));recCanvas.height=Math.max(2,Math.floor(orig.height*ratio));
   recContext=recCanvas.getContext('2d',{alpha:false});recStream=recCanvas.captureStream(24);
   const type=['video/webm;codecs=vp8','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported?.(x));
   const r=new MediaRecorder(recStream,type?{mimeType:type,videoBitsPerSecond:3000000}:{videoBitsPerSecond:3000000});rec=r;recType=r.mimeType||type||'video/webm';recChunks=[];
   r.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data);};
   r.onstop=()=>{
    try{const b=new Blob(recChunks,{type:recType});if(b.size){if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=URL.createObjectURL(b);st.recent=thumb(recCanvas);st.recentType='video';saveURL(clipUrl,'Khakata-video-'+nameTime()+'.'+(recType.includes('mp4')?'mp4':'webm'));label('Video saved · muted scene recording');}else label('No video frames captured');}
    finally{for(const t of recStream?.getTracks()||[])t.stop();rec=recCanvas=recContext=recStream=recChunks=null;st.recording=false;paint(true);}
   };
   r.onerror=()=>{label('Recording stopped: browser encoder error');stopVideo();};
   recStart=performance.now();recFrame=0;r.start(500);st.recording=true;paint(true);
  }catch(e){for(const t of recStream?.getTracks()||[])t.stop();rec=recCanvas=recContext=recStream=null;st.recording=false;label('Unable to start video in this browser');paint(true);}
 }
 window.kh30PhotoFrame=dt=>{
  if(!v18PhotoOn)return;
  const orig=renderer.domElement,now=performance.now(),task=pending;pending='';
  if(task){
   const save=post.uniforms.kh30Gain.value;
   try{
    if(st.flash){post.uniforms.kh30Gain.value=save*1.33;renderer.render(screen,ortho);}
    if(task==='panorama')pano();else image(orig,'photo');
   }catch(e){console.warn('DSLR capture failed',e);label('Capture failed · try again in Low Graphics');}
   finally{if(st.flash){post.uniforms.kh30Gain.value=save;renderer.setRenderTarget(null);renderer.render(screen,ortho);}}
  }
  if(st.recording&&recContext&&now-recFrame>=39){
   recFrame=now;recContext.drawImage(orig,0,0,recCanvas.width,recCanvas.height);if(now-recStart>=60000)stopVideo();
  }
  const isFlash=st.flash&&flashAt>0&&now-flashAt<180;
  v18Photo.classList.toggle('kh30Flashed',isFlash);
  if(!modelError)try{window.kh30ViewModel?.draw(dt,{active:showHands&&st.cameraAngle!=='free',yaw:steady?0:yaw,pitch:steady?0:pitch,walking:steady?0:Math.min(1,kh26Locomotion.speed/3),sprinting:!steady&&kh26Locomotion.sprinting,steady,zoom:st.zoom/4,shutter:shot});}catch(e){modelError=true;console.warn('DSLR hands unavailable',e);}
  shot=lerp30(shot,0,15,dt);paint();
 };
 $('kh27PhotoHUD')?.setAttribute('aria-keyshortcuts','M ;');if($('kh27PhotoHUD'))$('kh27PhotoHUD').title='Photo mode · M';
 window.kh30PhotoState=()=>({...st,active:v18PhotoOn,fov:camera.fov,roll,focusDistance,evScale:post.uniforms.kh30Gain.value,video:rec?.state||null,hasRecent:!!(captureURL||clipUrl)});
})();
