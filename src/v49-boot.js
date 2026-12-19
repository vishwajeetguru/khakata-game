// Wait for a stable landscape viewport before loading anything from the 3D world.
(() => {
 const template=document.getElementById('kh49Scripts'),mobile=!!window.KHMobileLayout;
 let failed=false,started=false,stableTimer,rotationProbe;
 const $=id=>document.getElementById(id);
 // Remove only the retired graphics-diagnostic records. Do not touch profiles or game saves.
 try{localStorage.removeItem('kh49StartupTrace-1');localStorage.removeItem('kh50HDRRetryAfter');}catch{}
 const elements=Array.from(template.content.querySelectorAll('script'));
 if(!mobile){
  document.write(template.innerHTML);
  return;
 }
 const ios=/iPhone|iPad|iPod/i.test(navigator.userAgent)||(/Mac/i.test(navigator.platform)&&navigator.maxTouchPoints>1);
 // A browser-process restart can bypass JavaScript error handlers. Keep one
 // short-lived tab-local marker, never an account setting or a game save.
 const launchKey='kh53LaunchPending',launchTTL=3*60*1000;
 const rescue=new URLSearchParams(location.search).get('graphics')==='mobile-safe';
 let hold=false;
 if(ios)try{
  const age=Date.now()-Number(sessionStorage.getItem(launchKey));
  hold=age>=0&&age<launchTTL;
 }catch{}
 function clearLaunch(){try{sessionStorage.removeItem(launchKey);}catch{}}
 if(ios){
  window.kh53ClearLaunch=clearLaunch;
  // A normal navigation is not an interrupted launch.
  window.addEventListener('pagehide',clearLaunch);
 }
 function offerResume(){
  safeLabel('Launch interrupted','The last start did not finish. Choose how to open Khakata.');
  const button=document.createElement('button');
  button.id='kh53Continue';button.type='button';button.className='kh20Retry';button.textContent=rescue?'Continue in Mobile Safe':'Continue with High Graphics';
  button.addEventListener('click',()=>{hold=false;clearLaunch();button.remove();const safe=$('kh20Reload');safe.hidden=true;queue();},{once:true});
  const retry=$('kh20Reload');retry.before(button);retry.textContent='Try Mobile Safe mode';retry.hidden=rescue;
 }
 function addScript(src){
  return new Promise((resolve,reject)=>{
   if(ios&&src==='assets/models/textures/payload-003.js')src='assets/models/textures/payload-003-mobile.js?v=V53-Stable-Launch';
   const tag=document.createElement('script');let done=false;
   const timer=setTimeout(()=>finish(new Error('Download timed out: '+src)),25000);
   function finish(err){if(done)return;done=true;clearTimeout(timer);tag.remove();if(err)reject(err);else resolve();}
   tag.async=false;tag.src=src;tag.onload=()=>finish();tag.onerror=()=>finish(new Error('Download failed: '+src));
   document.head.append(tag);
  });
 }
 function safeLabel(label,body){
  if($('step'))$('step').textContent=label;
  if($('v11Hint'))$('v11Hint').textContent=body;
 }
 async function rig(){
  const urls=Array.from({length:4},(_,i)=>'assets/models/player/veer-mobile-'+i+'.bin?v=V49-Stable-Start');
  const ctrl=new AbortController();const timer=setTimeout(()=>ctrl.abort(),25000);
  let parts;
  try{
   parts=await Promise.all(urls.map(async path=>{const r=await fetch(path,{signal:ctrl.signal});if(!r.ok)throw new Error('Mobile player asset HTTP '+r.status);return r.blob();}));
  }finally{clearTimeout(timer);}
  const data=await new Response(new Blob(parts).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  const size=new DataView(data).getUint32(0,true);
  if(size<100||size>data.byteLength-4)throw new Error('Mobile player data is incomplete');
  const model=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)));
  const buffer=data.slice(4+size);
  if(buffer.byteLength!==model.buffers[0].byteLength)throw new Error('Mobile player buffer length mismatch');
  window.kh49Player={model,buffer};
 }
 async function start(){
  if(started||hold||document.hidden||window.KHMobileLayout.portrait())return;
  if(ios)try{sessionStorage.setItem(launchKey,String(Date.now()));}catch{}
  started=true;clearInterval(rotationProbe);const useRig=typeof DecompressionStream==='function'&&typeof Blob.prototype.stream==='function';
  const sources=elements.map(x=>x.getAttribute('src')).filter(src=>src&&
   src!=='assets/models/textures/payload-008.js'&&
   !(ios&&src==='assets/models/vehicles/bus.js'));
  const active=sources.filter(src=>!useRig||!src.startsWith('assets/models/player/veer-'));
  let count=0;
  safeLabel('Downloading game files','Landscape ready. Loading required game files.');
  try{
   const first=sources.findIndex(src=>src.startsWith('assets/models/player/veer-'));
   const anchor=useRig?sources[first]:null;
   for(let i=0;i<sources.length;){
    if(sources[i]===anchor){
     // Unsupported decoder uses the original assets. Broken downloads show the ordinary loader error, without auto-reloading.
     await rig();while(sources[i]?.startsWith('assets/models/player/veer-'))i++;
     resumeLabel();continue;
    }
    const batch=[];
    while(i<sources.length&&batch.length<3&&sources[i]!==anchor)batch.push(sources[i++]);
    await Promise.all(batch.map(src=>addScript(src).then(()=>{count++;})));
    resumeLabel();
   }
  }catch(error){
   failed=true;window.kh24ShowError?.(error.message);
  }
  function resumeLabel(){
   if(!window.v20Stages?.length&&!failed)safeLabel('Downloading game files',count+' / '+active.length+' files loaded.');
  }
 }
 function queue(){
  if(started||hold)return;clearTimeout(stableTimer);stableTimer=null;
  if(!document.hidden&&!window.KHMobileLayout.portrait())stableTimer=setTimeout(()=>{stableTimer=null;start();},420);
 }
 const landscape=matchMedia('(orientation:landscape)');
 if(landscape.addEventListener)landscape.addEventListener('change',queue);else landscape.addListener(queue);
 window.addEventListener('resize',queue,{passive:true});
 window.addEventListener('orientationchange',queue,{passive:true});
 window.visualViewport?.addEventListener('resize',queue,{passive:true});
 document.addEventListener('visibilitychange',queue);
 // Some embedded WebKit views settle their media query after the last resize event.
 rotationProbe=setInterval(()=>{if(!stableTimer&&!started)queue();},250);
 if(hold)offerResume();else queue();
})();
