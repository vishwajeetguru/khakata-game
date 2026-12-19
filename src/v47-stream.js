// Lightweight manifest: detailed buildings and enhanced animals are not startup dependencies on phones.
(() => {
 const query=new URLSearchParams(location.search);
 const phone=window.KHMobile?.isMobile?.()===true||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 const recovery=query.get('graphics')==='mobile-safe';
 const mobile=phone||recovery;
 const buildingMeta={"mall1":{"size":[10.0,1.622,3.53],"source":"mall1"},"mall2":{"size":[10.0,3.445,5.231],"source":"mall2"},"moscow":{"size":[10.0,11.849,8.277],"source":"moscow"},"multi":{"size":[10.0,2.042,2.195],"source":"multi"},"nadezhin0":{"size":[10.0,9.007,6.914],"source":"nadezhin"},"nadezhin1":{"size":[9.102,16.006,10.0],"source":"nadezhin"},"nadezhin2":{"size":[10.0,13.644,8.118],"source":"nadezhin"},"nadezhin3":{"size":[10.0,13.356,7.41],"source":"nadezhin"},"nadezhin4":{"size":[10.0,13.356,7.345],"source":"nadezhin"},"nadezhin5":{"size":[10.0,11.852,6.518],"source":"nadezhin"},"residential":{"size":[8.935,6.323,10.0],"source":"residential"},"stylized":{"size":[10.0,6.345,8.885],"source":"stylized"}};
 const groups={'city-buildings':Object.keys(buildingMeta),animals:["hen", "labrador", "rooster", "basenji", "woman", "cat"]};
 let queue=Promise.resolve();
 const pending=new Map(),failedAt=new Map();
 function load(key){
  if(window.KHAssets[key]!==undefined)return Promise.resolve(window.KHAssets[key]);
  if(pending.has(key))return pending.get(key);
  if(performance.now()-(failedAt.get(key)??-Infinity)<45000)return Promise.reject(new Error('Pack is cooling down'));
  const job=queue.then(()=>new Promise((resolve,reject)=>{
   const tag=document.createElement('script');let done=false;
   const finish=(error)=>{
    if(done)return;done=true;clearTimeout(timer);tag.remove();
    if(error||window.KHAssets[key]===undefined)reject(error||new Error('Missing '+key));
    else resolve(window.KHAssets[key]);
   };
   const timer=setTimeout(()=>finish(new Error('Timed out: '+key)),16000);
   tag.async=true;tag.src='assets/models/'+key+'.js';
   tag.onload=()=>finish();tag.onerror=()=>finish(new Error('Could not load '+key));
   document.head.append(tag);
  }));
  pending.set(key,job);queue=job.catch(()=>{});
  job.then(()=>pending.delete(key),()=>{pending.delete(key);failedAt.set(key,performance.now());});
  return job;
 }
 function preloadDesktop(group){
  if(mobile)return;
  // The whitelist is bundled, not derived from the URL or user input. Preserve the original parser order.
  for(const name of groups[group])document.write('<script src="assets/models/'+group+'/'+name+'.js"><\/script>');
 }
 // Keep at most two city visual upgrades queued. The asset pipeline still
 // fetches and parses in sequence; no city geometry is required to start.
 let kh56InFlight=0;
 const kh56Retry=new Map(),kh56Pending=new Set();
 function requestCity(group,index,apply){
  if(!/^(city-npcs|city-vehicles)$/.test(group)||!Number.isInteger(index)||index<0||index>=(group==='city-npcs'?50:23))return false;
  const key=group+'/'+(group==='city-npcs'?'npcs':'vehicles')+'-'+String(index+1).padStart(2,'0');
  if(!window.ready||document.hidden||kh56InFlight>=2||kh56Pending.has(key)||performance.now()<(kh56Retry.get(key)||0))return false;
  kh56InFlight++;kh56Pending.add(key);
  load(key).then(apply).then(()=>{delete window.KHAssets[key];kh56Retry.delete(key);})
   .catch(()=>{delete window.KHAssets[key];kh56Retry.set(key,performance.now()+60000);})
   .finally(()=>{kh56InFlight--;kh56Pending.delete(key);});
  return true;
 }
 window.kh47Stream={mobile,recovery,buildingMeta,load,preloadDesktop,requestCity};
})();
