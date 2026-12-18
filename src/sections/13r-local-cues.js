// V32: file picker applies the owner's five local cues. No audio binaries shipped in public builds.
(()=>{
 const permitted=['A01','A02','A05','A06','A07'],map=new Map(),liveCues=new Map(),cool=new Map();
 const gains={A01:.72,A02:.78,A05:.83,A06:.43,A07:.62};
 const sourceDB='khakata-local-voice-v1';let storage=null,reading=false,activeMale=null,maleNext=0,lastScan=0,lastImpact=-10;
 const geoRay=new T.Raycaster(),geoMid=new T.Vector2(),origin=new T.Vector3(),mark=new T.Vector3();
 const hits=new WeakMap(),heard=new WeakMap();
 let importButton,removeButton,desc;
 function status(message){if(desc)desc.textContent=message;}
 async function openDb(){
  if(storage)return storage;
  if(!window.indexedDB)throw new Error('local storage unavailable');
  storage=await new Promise((resolve,reject)=>{const req=indexedDB.open(sourceDB,1);
   req.onupgradeneeded=()=>req.result.createObjectStore('voice');
   req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});
  return storage;
 }
 async function transfer(mode,value){
  const db=await openDb();return new Promise((resolve,reject)=>{
   const t=db.transaction('voice',mode==='read'?'readonly':'readwrite'),s=t.objectStore('voice');
   const req=mode==='read'?s.get('pack'):mode==='remove'?s.delete('pack'):s.put(value,'pack');
   t.oncomplete=()=>resolve(req.result);t.onerror=()=>reject(t.error);t.onabort=()=>reject(t.error);
  });
 }
 function parsePack(pack){
  if(!pack||pack.schema!=='khakata-local-cues-v1'||!pack.clips||Object.keys(pack.clips).length!==5)throw new Error('bad manifest');
  return permitted.map(id=>{
   const s=pack.clips[id];
   if(typeof s!=='string'||s.length<200||s.length>320000||!(/^[A-Za-z0-9+/]+={0,2}$/).test(s))throw new Error('bad clip');
   return [id,Uint8Array.from(atob(s),a=>a.charCodeAt(0)).buffer];
  });
 }
 function replace(bytes){
  map.clear();for(const [id,buffer] of bytes)map.set(id,{buffer,decoded:null});
 }
 async function importPack(f){
  if(!f||reading)return false;
  if(f.size>820000){status('Pack is too large. Choose the Khakata V32 JSON file.');return false;}
  reading=true;
  try{
   const json=JSON.parse(await f.text()),rows=parsePack(json);
   const c=villageSounds.wake();
   const decoded=c?await Promise.all(rows.map(async ([id,b])=>[id,await c.decodeAudioData(b.slice(0))])):null;
   if(decoded?.some(([,b])=>!b.duration||b.duration>5.2))throw new Error('clip length');
   replace(rows);if(decoded)for(const [id,b] of decoded)map.get(id).decoded=b;
   try{await transfer('save',json);status('5 sounds ready · saved in this browser');}catch{status('5 sounds ready · reload will require import');}
   removeButton.disabled=false;return true;
  }catch(e){status('Could not read the sound pack. Choose Khakata-V32-Local-Sounds.json.');return false;}
  finally{reading=false;}
 }
 function cue(id,pos=null,mult=1,gap=.2){
  if(!map.has(id)||villageSounds.muted||!villageSounds.audible||life<(cool.get(id)??-1))return false;
  if(pos&&Math.hypot(pos.x-x,pos.z-z)>pos.range)return false;
  const d=map.get(id),ctx=villageSounds.wake(),out=villageSounds.bus;if(!ctx||!out)return false;
  if(liveCues.has(id))return false;
  const plays=(buffer)=>{
   if(!buffer||!villageSounds.audible||villageSounds.muted||map.get(id)!==d)return;
   const src=ctx.createBufferSource(),g=ctx.createGain();let pan=null;src.buffer=buffer;
   const dist=pos?Math.hypot(pos.x-x,pos.z-z):0;
   if(pos&&dist>pos.range)return;
   g.gain.value=gains[id]*mult*(pos?Math.max(.12,1-dist/pos.range):1);
   if(pos){pan=ctx.createStereoPanner();pan.pan.value=v10AudioPan(pos.x,pos.z);src.connect(g).connect(pan).connect(out);}else src.connect(g).connect(out);
   liveCues.set(id,src);src.onended=()=>{if(liveCues.get(id)===src)liveCues.delete(id);src.disconnect();g.disconnect();pan?.disconnect();};src.start();
  };
  cool.set(id,life+gap);if(d.decoded)plays(d.decoded);
  else{
   d.pending??=ctx.decodeAudioData(d.buffer.slice(0)).then(b=>d.decoded=b).catch(()=>null);
   const seen=performance.now();d.pending.then(b=>{if(performance.now()-seen<700)plays(b);});
  }
  return true;
 }
 const row=document.createElement('section');row.className='v7row kh32LocalAudio';
 const title=document.createElement('span');title.textContent='Optional local sound pack';
 desc=document.createElement('small');desc.setAttribute('aria-live','polite');status('No sound pack loaded');
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json';picker.hidden=true;
 importButton=document.createElement('button');importButton.type='button';importButton.textContent='Load local sounds';importButton.onclick=()=>picker.click();
 removeButton=document.createElement('button');removeButton.type='button';removeButton.textContent='Remove sounds';removeButton.disabled=true;
 removeButton.onclick=async()=>{map.clear();for(const s of liveCues.values())try{s.stop()}catch{}liveCues.clear();removeButton.disabled=true;try{await transfer('remove');}catch{}status('No sound pack loaded');};
 picker.onchange=async()=>{const f=picker.files?.[0];await importPack(f);picker.value='';};
 const settingsPanel=settings.querySelector('[data-panel="audio"]');if(settingsPanel){row.append(title,importButton,removeButton,desc,picker);settingsPanel.append(row);}
 transfer('read').then(j=>{if(j&&!map.size&&!reading){replace(parsePack(j));removeButton.disabled=false;status('5 sounds ready · saved in this browser');}}).catch(()=>{});
 window.kh32PlayCue=cue;
 const isFemale=p=>p.female===true||p.v9Woman===true||typeof p.id==='string'&&/(?:woman|female|aaji)/i.test(p.id);
 const knownMale=p=>!isFemale(p)&&(p.female===false||typeof p.id==='string'&&/(?:man|sadhu|yogi)/i.test(p.id)&&!/woman|female/i.test(p.id));
 window.kh32HitVoice=(q,damage)=>{
  if(!q.human||!isFemale(q.p)||q.p.v8Child||damage<=0||life-(hits.get(q.p)??-20)<7||life-lastImpact<1.3)return;
  if(cue('A06',{x:q.root.position.x,z:q.root.position.z,range:11},1,1.3)){hits.set(q.p,life);lastImpact=life;}
 };
 window.kh32AimVoice=aim=>{
  if(!aim||kh28Selected!==0&&kh28Selected!==1||!map.has('A02')){activeMale=null;return;}
  if(life<lastScan)return;lastScan=life+.16;
  camera.updateMatrixWorld();geoRay.setFromCamera(geoMid,camera);
  let best=Infinity,found=null;
  for(const t of kh28Targets()){
   if(!t.human||!knownMale(t.p)||t.p.v8Child)continue;const p=t.root.position,d=Math.hypot(p.x-x,p.z-z);
   if(d>10||d<.8||d>=best)continue;
   mark.set(p.x,p.y+.99,p.z);origin.copy(mark).sub(geoRay.ray.origin);
   if(origin.dot(geoRay.ray.direction)<=0||geoRay.ray.distanceSqToPoint(mark)>.44||!kh28Cover(geoRay.ray.origin,mark))continue;
   best=d;found=t;
  }
  if(found?.p!==activeMale){activeMale=found?.p??null;maleNext=life+.25;return;}
  if(!found||life<maleNext||life-(heard.get(found.p)??-25)<15)return;
  if(cue('A02',{x:found.root.position.x,z:found.root.position.z,range:11},1,4.8))heard.set(found.p,life);
 };
 window.kh32LocalAudioState=()=>({ids:[...map.keys()],playing:[...liveCues.keys()]});
})();
