// Mobile starts once, after the landscape viewport has settled. Diagnostics remain on this device.
(() => {
 const template=document.getElementById('kh49Scripts');
 const query=new URLSearchParams(location.search),mobile=!!window.KHMobileLayout;
 const diagOnly=query.get('debug')==='1',key='kh49StartupTrace-1',build='V50-High-Graphics';
 const session={build,mobile,started:new Date().toISOString(),complete:false,events:[]};
 let previous=null,failed=false,started=false,stableTimer,rotationProbe,writing=true;
 try{previous=JSON.parse(localStorage.getItem(key)||'null');}catch{}
 const $=id=>document.getElementById(id);
 const getView=()=>[innerWidth,innerHeight,Math.round(devicePixelRatio*100)/100];
 const localeMode=()=>document.visibilityState;
 const entryPath=label=>String(label??'').replace(/[\x00-\x1F]/g,' ').slice(0,120);
 function snapshot(){return {current:session,...(previous?{previous}:{}),viewport:getView(),visibility:localeMode()};}
 function mark(stage,detail){
  session.events.push({ms:Math.round(performance.now()),stage,detail:entryPath(detail)});
  if(session.events.length>44)session.events.shift();
  if(stage==='ready')session.complete=true;
  if(!diagOnly&&writing)try{localStorage.setItem(key,JSON.stringify(session));}catch{writing=false;}
  updateReport();
 }
 function updateReport(){const field=$('kh49Report');if(field&&!field.hidden)field.value=JSON.stringify(snapshot(),null,2);}
 function showReport(){
  const dialog=$('kh49Debug'),opener=$('kh49DebugOpen');
  // If orientation is blocking game input, the diagnostic dialog can sit above it.
  if(!dialog.open)dialog.showModal?.();if(!dialog.open){dialog.open=true;}
  $('kh49Report').hidden=false;updateReport();opener?.setAttribute('aria-expanded','true');
 }
 function safeURL(){
  const url=new URL(location.href);url.searchParams.delete('debug');url.searchParams.set('v',build);url.searchParams.set('graphics','mobile-safe');return url.href;
 }
 const markup='<dialog id="kh49Debug" aria-labelledby="kh49DebugTitle"><h2 id="kh49DebugTitle">Startup diagnostics</h2><p>Local to this browser. Copy the report to share it if the game fails.</p><textarea id="kh49Report" aria-label="Startup report" readonly hidden></textarea><div><button id="kh49Copy" type="button">Copy report</button><a id="kh49Safe">Open Mobile Safe mode</a><button id="kh49DebugClose" type="button">Close</button></div><small id="kh49CopyStatus" role="status"></small></dialog>';
 if(mobile||diagOnly){
  document.body.insertAdjacentHTML('beforeend',markup);
  const open=document.createElement('button');open.type='button';open.id='kh49DebugOpen';open.textContent='Startup diagnostics';open.onclick=showReport;
  ($('loader')?.querySelector('.kh20Retry')?.parentElement||document.body).append(open);
  if(previous&&!previous.complete&&previous.events?.length&&!diagOnly){
   const last=previous.events.at(-1);
   if(last&&$('v11Hint'))$('v11Hint').textContent='Previous startup ended at '+entryPath(last.stage)+'. Startup diagnostics can show the details.';
  }
  const copy=$('kh49Copy'),close=$('kh49DebugClose'),report=$('kh49Report'),rotate=$('kh48Rotate');
  if(rotate){const b=document.createElement('button');b.type='button';b.textContent='Startup diagnostics';b.onclick=showReport;rotate.append(b);}
  $('kh49Safe').href=safeURL();
  close.onclick=()=>{const d=$('kh49Debug');if(d.close)d.close();else d.open=false;open.setAttribute('aria-expanded','false');};
  copy.onclick=async()=>{
   updateReport();
   try{await navigator.clipboard.writeText(report.value);$('kh49CopyStatus').textContent='Report copied.';}
   catch{report.focus();report.select();$('kh49CopyStatus').textContent='Report selected. Tap Copy in your browser.';}
  };
 }
 const graphics=query.get('graphics')||'default';
 window.kh49Boot={mobile,mark,snapshot,showReport,safeURL,started:()=>started};
 if(diagOnly){
  document.body.classList.add('kh49DiagOnly');$('kh48Rotate')?.close?.();
  $('step').textContent='Diagnostics only · 3D game not started';$('v11Hint').textContent='Read the previous startup state or try Mobile Safe mode.';
  showReport();return;
 }
 mark(mobile?'waiting-landscape':'desktop-entry','viewport '+getView().join('×')+'; '+graphics);
 if(mobile){
  const onUnhandled=e=>{
   if(session.complete)return;
   mark('javascript-error',e.message||e.reason?.message||'Unhandled startup error');
  };
  window.addEventListener('error',onUnhandled);
  window.addEventListener('unhandledrejection',onUnhandled);
  window.addEventListener('pagehide',()=>{if(!session.complete)mark('page-hidden','Startup left this page');});
  document.addEventListener('visibilitychange',()=>{if(!session.complete)mark(document.hidden?'backgrounded':'foregrounded','viewport '+getView().join('×'));});
 }
 const elements=Array.from(template.content.querySelectorAll('script'));
 if(!mobile){
  // Preserve the desktop's synchronous order, including its full-detail packs.
  document.write(template.innerHTML);
  return;
 }
 function addScript(src){
  return new Promise((resolve,reject)=>{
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
  const urls=Array.from({length:4},(_,i)=>'assets/models/player/veer-mobile-'+i+'.bin?v='+build);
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
  if(started||document.hidden||window.KHMobileLayout.portrait())return;
  started=true;clearInterval(rotationProbe);const useRig=typeof DecompressionStream==='function'&&typeof Blob.prototype.stream==='function';
  const sources=elements.map(x=>x.getAttribute('src')).filter(Boolean);
  const active=sources.filter(src=>!useRig||!src.startsWith('assets/models/player/veer-'));
  let count=0;
  mark('asset-download','landscape '+getView().join('×')+'; '+active.length+' scripts; '+(useRig?'compact rig':'legacy rig'));
  safeLabel('Downloading game files','Landscape ready. Loading required game files.');
  try{
   const first=sources.findIndex(src=>src.startsWith('assets/models/player/veer-'));
   const anchor=useRig?sources[first]:null;
   for(let i=0;i<sources.length;){
    if(sources[i]===anchor){
     mark('compact-player','Decoding mobile animation and textures');
     // Unsupported decoder uses the original assets. Broken downloads stop with a report, rather than auto-reloading.
     await rig();while(sources[i]?.startsWith('assets/models/player/veer-'))i++;
     resumeLabel();continue;
    }
    const batch=[];
    while(i<sources.length&&batch.length<4&&sources[i]!==anchor)batch.push(sources[i++]);
    if(batch.some(src=>src.includes('/game.js?')))mark('engine-script','Loading game JavaScript');
    await Promise.all(batch.map(src=>addScript(src).then(()=>{count++;})));
    if(count%20<4||i>=sources.length)mark('asset-progress',count+'/'+active.length+' · '+batch.at(-1)?.split('/').at(-1)?.split('?')[0]);
    resumeLabel();
   }
  }catch(error){
   failed=true;mark('asset-error',error.message);window.kh24ShowError?.(error.message);
  }
  function resumeLabel(){
   if(!window.v20Stages?.length&&!failed)safeLabel('Downloading game files',count+' / '+active.length+' files loaded.');
  }
 }
 function queue(){
  if(started)return;clearTimeout(stableTimer);stableTimer=null;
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
 queue();
})();
