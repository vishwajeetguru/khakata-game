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
  if(!ids.has(id)||active||pending||v11VoiceSource||v11Pending||v11Native||vf.audio().playing||v10TeaSource||speaker||
     !available(u,v,range)||life<(downs.get(id)??-1))return false;
  const c=villageSounds.wake(),bus=villageSounds.bus;if(!c||!bus)return false;
  const token={u,v,range,id};pending=token;downs.set(id,life+gap);lastSpot={...token,t:life};
  const began=performance.now();
  decode(id,c).then(b=>{
   if(pending!==token)return;
   pending=null;
   if(!b||performance.now()-began>1600||!available(u,v,range))return;
   const src=c.createBufferSource(),amp=c.createGain(),pan=c.createStereoPanner();
   src.buffer=b;amp.gain.value=.79*Math.max(0,1-Math.hypot(u-x,v-z)/range);pan.pan.value=v10AudioPan(u,v);
   src.connect(amp).connect(pan).connect(bus);
   active={...token,src,amp,pan};
   src.onended=()=>{if(active?.src===src)active=null;src.disconnect();amp.disconnect();pan.disconnect();};
   src.start();plays[id]=(plays[id]||0)+1;if(after)after(c,bus,u,v);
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
 const towerActor=()=>v14People.find(p=>p.name==='घंटाघर आगंतुक'&&!p.khRainHidden&&!p.v8Fallen&&p.root.visible&&p.root.position.distanceToSquared(new T.Vector3(-30,p.root.position.y,282))<102);
 const resident=()=>folk.find(p=>!p.mintReplacement&&!p.v8Fallen&&!p.khRainHidden&&!p.cartVendor&&p.root.visible&&Math.hypot(p.root.position.x,p.root.position.z+14)<13);
 const positions=()=>towerActor()?.root.position;
 const localAction=(who,r,label,fn)=>action(()=>who()?.x??1000,()=>who()?.z??1000,r,()=>who()?label:null,()=>{const p=who();if(p)fn(p);});
 let towerNext=0,tapriNext=new WeakMap();
 localAction(positions,2.15,'घंटाघर · गप्पा',p=>{
  const line=towerNext%2?'अरे! यह तो मेरी अपनी चाबी है।':'अरे बाप रे, याद आया! चाबी तो घर पर है।';
  if(cue(towerNext%2?'surprise':'remember',p.x,p.z,8,9,towerNext%2?scratch:null)){towerNext++;message(line);}
 });
 const nearResident=()=>resident()?.root.position;
 localAction(nearResident,2.05,'चौक · गप्पा',p=>{
  if(cue('boast',p.x,p.z,8,18))message('अपना धंधा चल पड़ा तो पैसे ही पैसे होंगे!');
 });
 for(const {u,v,shop} of kh33PaanShops)action(u,v,1.68,'पान टपरी · गप्पा',()=>{
  const alternate=!!tapriNext.get(shop);
  if(cue(alternate?'tapri-curious':'tapri-agree',shop.x,shop.z,8,8)){
   message(alternate?'अच्छा जी? ऐसा है क्या?':'हाँ, बात तो सही है।');tapriNext.set(shop,!alternate);
  }
 });
 // #08 use the implied reaction only if a nearby walking villager is blocked.
 let wayCheck=0;
 tick(()=>{
  if(life<wayCheck||!valid()||controlled||mounted||Math.abs(x)>21||Math.abs(z+14)>19)return;
  wayCheck=life+.35;
  const n=folk.find(p=>!p.v13City&&!p.v8Fallen&&!p.cartVendor&&!p.mintReplacement&&!p.khRainHidden&&p.root.visible&&Number.isFinite(p.angle)&&Math.hypot(p.root.position.x-x,p.root.position.z-z)<.97&&
    (x-p.root.position.x)*Math.sin(p.angle)+(z-p.root.position.z)*Math.cos(p.angle)>.34);
  if(n){const p=n.root.position;cue('excuse',p.x,p.z,7,24);}
 });
})();
