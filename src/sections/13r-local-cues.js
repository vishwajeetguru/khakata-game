// V33: approved gameplay cues are served with the game; no local pack, cache, or input is required.
(()=>{
 const permitted=['A01','A02','A05','A06','A07'],map=new Map(),liveCues=new Map(),cool=new Map();
 const gains={A01:.72,A02:.78,A05:.83,A06:.43,A07:.62};
 let activeMale=null,maleNext=0,lastScan=0,lastImpact=-10;
 const geoRay=new T.Raycaster(),geoMid=new T.Vector2(),origin=new T.Vector3(),mark=new T.Vector3();
 const hits=new WeakMap(),heard=new WeakMap();
 const row=document.createElement('section');row.className='v7row kh32LocalAudio';
 const title=document.createElement('span');title.textContent='Gameplay sounds';
 const desc=document.createElement('small');desc.setAttribute('aria-live','polite');desc.textContent='Loading game sounds…';
 const settingsPanel=settings.querySelector('[data-panel="audio"]');if(settingsPanel){row.append(title,desc);settingsPanel.append(row);}
 function status(){
  const ready=[...map.values()].filter(d=>d.buffer).length;
  const failed=[...map.values()].some(d=>d.failed);
  desc.textContent=ready===permitted.length?'5 sounds ready · included with the game':failed?'Some game sounds could not load · retrying when used':'Loading game sounds…';
 }
 const paths={A01:'goat-bleats',A02:'mujhe-apne-ghar-jana-hai',A05:'chalo',A06:'anime-ahh-girl',A07:'photo-capture-sound'};
 for(const id of permitted)map.set(id,{buffer:null,decoded:null,fetching:null,pending:null,failed:false,next:0});
 function load(id){
  const d=map.get(id);if(d.buffer)return Promise.resolve(d.buffer);
  if(d.fetching)return d.fetching;
  if(performance.now()<d.next)return Promise.resolve(null);
  d.fetching=fetch(new URL('assets/audio/v33/'+paths[id]+'.mp3',document.baseURI)).then(r=>{
   if(!r.ok)throw new Error('game sound unavailable');
   return r.arrayBuffer();
  }).then(b=>{
   if(b.byteLength<200||b.byteLength>240000)throw new Error('invalid game sound');
   d.failed=false;d.buffer=b;return b;
  }).catch(()=>{d.failed=true;d.next=performance.now()+2500;return null;}).finally(()=>{d.fetching=null;status();});
  return d.fetching;
 }
 function decode(id,ctx){
  const d=map.get(id);
  if(d.decoded)return Promise.resolve(d.decoded);
  d.pending??=load(id).then(b=>b?ctx.decodeAudioData(b.slice(0)):null).then(b=>{if(b)d.decoded=b;return b;})
    .catch(()=>null).finally(()=>{d.pending=null;});
  return d.pending;
 }
 for(const id of permitted)load(id);
 function warm(){
  const ctx=villageSounds.wake();if(ctx)for(const id of permitted)decode(id,ctx);
 }
 window.addEventListener('pointerdown',warm,{once:true,passive:true,capture:true});
 window.addEventListener('keydown',warm,{once:true});
 function cue(id,pos=null,mult=1,gap=.2){
  if(!map.has(id)||villageSounds.muted||!villageSounds.audible||life<(cool.get(id)??-1))return false;
  if(pos&&Math.hypot(pos.x-x,pos.z-z)>pos.range)return false;
  const d=map.get(id),ctx=villageSounds.wake(),out=villageSounds.bus;if(!ctx||!out)return false;
  if(liveCues.has(id))return false;
  const plays=(buffer)=>{
   if(!buffer||!villageSounds.audible||villageSounds.muted||liveCues.has(id))return;
   const src=ctx.createBufferSource(),g=ctx.createGain();let pan=null;src.buffer=buffer;
   const dist=pos?Math.hypot(pos.x-x,pos.z-z):0;
   if(pos&&dist>pos.range)return;
   g.gain.value=gains[id]*mult*(pos?Math.max(.12,1-dist/pos.range):1);
   if(pos){pan=ctx.createStereoPanner();pan.pan.value=v10AudioPan(pos.x,pos.z);src.connect(g).connect(pan).connect(out);}else src.connect(g).connect(out);
   liveCues.set(id,src);src.onended=()=>{if(liveCues.get(id)===src)liveCues.delete(id);src.disconnect();g.disconnect();pan?.disconnect();};src.start();
  };
  cool.set(id,life+gap);if(d.decoded)plays(d.decoded);
  else{
   const seen=performance.now();decode(id,ctx).then(b=>{if(performance.now()-seen<700)plays(b);});
  }
  return true;
 }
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
 window.kh32LocalAudioState=()=>({ids:[...map].filter(([,d])=>d.buffer).map(([id])=>id),playing:[...liveCues.keys()]});
})();
