// V59 original dialogue: one nearby speaker at a time, lazy assets, no external calls.
(()=>{
 const ids=new Set(['remember','tapri-agree','tapri-curious','surprise','boast','school-good','excuse','home','tea','produce','st-tea','hill-marigold','hill-rose','hill-puja','hill-snack','hill-pani']);
 const cache=new Map(),downs=new Map(),plays={};let active=null,pending=null,lastSpot=null;
 const valid=()=>v11Allowed()&&!villageSounds.muted&&!document.hidden&&!window.kh29LoadoutOpen?.()&&!window.kh30PhotoActive?.();
 function decode(id,ctx){
  if(!ids.has(id)||!ctx)return Promise.resolve(null);
  if(cache.has(id))return cache.get(id);
  const job=fetch(new URL('assets/audio/v59/'+id+'.mp3',document.baseURI)).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer();})
    .then(b=>{if(b.byteLength<200||b.byteLength>160000)throw Error('invalid cue size');return ctx.decodeAudioData(b);})
    .catch(()=>{cache.delete(id);return null;});
  cache.set(id,job);return job;
 }
 window.kh59DecodeVoice=decode;
 function hush(){
  pending=null;
  if(!active)return;
  const {src}=active;active=null;try{src.stop();}catch{}
 }
 function available(u,v,range){return valid()&&Math.hypot(u-x,v-z)<range&&Math.abs(groundFor(u,v)-groundFor(x,z))<3;}
 function cue(id,u,v,range=9,gap=10,after=null){
  if(!ids.has(id)||active||pending||v11VoiceSource||v11Pending||v11Native||vf.audio().playing||v10TeaSource||v10TeaPending||v10ImpactSource||v10ImpactPending||speaker||
     !available(u,v,range)||life<(downs.get(id)??-1))return false;
  const c=villageSounds.wake(),bus=villageSounds.bus;if(!c||!bus)return false;
  const token={u,v,range,id};pending=token;
  const began=performance.now();
  decode(id,c).then(b=>{
   if(pending!==token)return;
   pending=null;
   if(!b||performance.now()-began>1600||!available(u,v,range)||v11VoiceSource||v11Pending||v11Native||vf.audio().playing||v10TeaSource||v10ImpactSource||speaker)return;
   const src=c.createBufferSource(),amp=c.createGain(),pan=c.createStereoPanner();
   src.buffer=b;amp.gain.value=.79*Math.max(0,1-Math.hypot(u-x,v-z)/range);pan.pan.value=v10AudioPan(u,v);
   src.connect(amp).connect(pan).connect(bus);
   active={...token,src,amp,pan};
   src.onended=()=>{if(active?.src===src)active=null;src.disconnect();amp.disconnect();pan.disconnect();};
   src.start();downs.set(id,life+gap);lastSpot={...token,t:life};plays[id]=(plays[id]||0)+1;if(after)after(c,bus,u,v);
  }).catch(()=>{if(pending===token)pending=null;});
  return true;
 }
 window.kh59Voice=cue;
 window.kh59VoiceBusy=()=>!!(active||pending);
 window.kh59VoiceState=()=>({playing:active?.id??null, last:lastSpot, count:{...plays}, cached:[...cache.keys()]});
 tick(()=>{
  if(pending&&!available(pending.u,pending.v,pending.range))pending=null;
  if(!active)return;
  const {u,v,range,pan,amp}=active;
  if(!available(u,v,range)){hush();return;}
  const t=amp.context.currentTime;amp.gain.setTargetAtTime(.79*Math.max(0,1-Math.hypot(u-x,v-z)/range),t,.12);
  pan.pan.setTargetAtTime(v10AudioPan(u,v),t,.10);
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hush()});
 // No blanket voice replacement. Only these clearly labelled, optional conversations.
 function scratch(c,bus,u,v){
  const n=Math.floor(c.sampleRate*.19),b=c.createBuffer(1,n,c.sampleRate),a=b.getChannelData(0);
  let k=42169,p=0;
  for(let i=0;i<n;i++){const t=i/n;k=(Math.imul(k,1664525)+1013904223)>>>0;
   p+=(185+410*(1-t))/c.sampleRate*6.2831853;
   a[i]=(.48*Math.sin(p)+.30*(k/2147483648-1))*Math.sin(Math.PI*t)**1.6*(.55+.45*Math.cos(t*62)**2);}
  const src=c.createBufferSource(),g=c.createGain(),pan=c.createStereoPanner();
  src.buffer=b;g.gain.value=.13;pan.pan.value=v10AudioPan(u,v);src.connect(g).connect(pan).connect(bus);
  src.onended=()=>{src.disconnect();g.disconnect();pan.disconnect();};src.start();
 }
 const zones=new Map(),approachStats={},anchors=new WeakMap();let checkAt=0;
 function pass(id,u,v,r=6,source=id,after=null,offer=true){
  if(!ids.has(id)||![u,v,r].every(Number.isFinite)||r<=0)return false;
  const key=source??id,d=Math.hypot(x-u,z-v);let s=zones.get(key);
  if(!s){s={armed:true,seen:life,next:0};zones.set(key,s);}else if(life-s.seen>1||d>r+1.5)s.armed=true;
  s.seen=life;
  if(!offer||!s.armed||life<s.next||d>r*.79||!valid())return false;
  s.next=life+.55;
  // A rushed pass may leave before decoding finishes. Only a real audible start consumes the entry.
  return cue(id,u,v,r+1.7,5.5,(...audio)=>{
   s.armed=false;s.next=life+7;approachStats[id]=(approachStats[id]||0)+1;after?.(...audio);
  });
 }
 window.kh60VoiceApproach=pass;
 const approaching=(()=>{
  let samples=[],sx=x,sz=z,checked=-1e6;
  return ()=>{
   if(x!==sx||z!==sz){if(Math.hypot(x-sx,z-sz)>1.4)samples=[];sx=x;sz=z;}
   while(samples.length&&samples[0].at<life-.42)samples.shift();
   if(life>=checked+.055){samples.push({x,z,at:life});checked=life;}
   return samples.find(p=>life-p.at>.13&&Math.hypot(x-p.x,z-p.z)>.085)||null;
  };
 })();
 function checkPath(actor,p,vx,vz){
  if(!p||!actor||actor.v8Fallen||actor.khRainHidden||actor.khShelter||(actor.cartVendor&&!actor.v8Service)||actor===talkTarget&&life<chatEnd||Math.abs(p.x-x)>1.1||Math.abs(p.z-z)>1.1||!valid()||mounted||controlled)return false;
  const dx=x-p.x,dz=z-p.z,f=dx*vx+dz*vz,s=Math.abs(dx*vz-dz*vx);
  if(f<.17||f>.98||s>.40||Math.abs(groundFor(p.x,p.z)-groundFor(x,z))>.46){anchors.delete(actor);return false;}
  // Reject parallel passers and blockers separated by a wall or fence.
  if(!clearAt(p.x+vx*Math.min(.48,f*.72),p.z+vz*Math.min(.48,f*.72),.19,null)){anchors.delete(actor);return false;}
  let state=anchors.get(actor);
  if(!state||life-state.seen>.22||state.vx*vx+state.vz*vz<.82){
   const old=approaching();let entered=false;
   if(old){const u=old.x-p.x,v=old.z-p.z,priorAhead=u*vx+v*vz,priorSide=Math.abs(u*vz-v*vx);entered=priorSide>.425||priorAhead>1.04||priorAhead<.105;}
   state={since:life,seen:life,vx,vz,entered,spoken:false,next:0};anchors.set(actor,state);
  }
  state.seen=life;
  if(state.entered&&!state.spoken&&life-state.since>=.31&&life-state.since<=1.8&&life>=state.next){state.next=life+.24;if(cue('excuse',p.x,p.z,5.6,15))state.spoken=true;}
  return true;
 }
 window.kh60RightOfWay=checkPath;
 const towerActor=()=>v14People.find(p=>p.name==='घंटाघर आगंतुक'&&!p.khRainHidden&&!p.v8Fallen&&p.root.visible&&Math.hypot(p.root.position.x+30,p.root.position.z-282)<10.1);
 const resident=()=>folk.find(p=>!p.mintReplacement&&!p.v8Fallen&&!p.khRainHidden&&!p.cartVendor&&p.root.visible&&Math.hypot(p.root.position.x,p.root.position.z+14)<13);
 let towerNext=0;const tapriNext=new WeakMap();
 tick(()=>{
  approaching();if(life<checkAt)return;checkAt=life+.18;
  for(const [k,d] of zones)if(life-d.seen>50)zones.delete(k);
  if(!valid())return;
  const clock=towerActor();if(clock){const p=clock.root.position,alt=!!(towerNext%2);if(pass(alt?'surprise':'remember',p.x,p.z,6,clock,alt?scratch:null))towerNext++;}
  const who=resident();if(who){const p=who.root.position;pass('boast',p.x,p.z,5.7,who);}
  for(const {u,v,shop} of kh33PaanShops){const alt=!!tapriNext.get(shop);if(pass(alt?'tapri-curious':'tapri-agree',shop.x??u,shop.z??v,6,shop))tapriNext.set(shop,!alt);}
  pass('st-tea',snackX,snackZ,7,'village-snack');
 });
 const voiceState=window.kh59VoiceState;
 window.kh59VoiceState=()=>({...voiceState(),approach:{...approachStats}});
})();
