// Original spatial transport one-shots. Other vehicles still use their existing sounds.
(()=>{
 const profiles={
  bus:[.83,23,.29,[[0,.49,171,.92],[.014,.485,228,.76],[.56,.255,171,.69],[.574,.244,228,.53]]],
  bicycle:[.69,11,.155,[[0,.52,1650,1],[.125,.55,1650,.69]]],
  auto:[.52,15,.215,[[0,.155,520,.95],[.224,.25,495,.96]]],
  taxi:[.41,17,.225,[[0,.335,389,.79],[.006,.327,472,.66]]]
 };
 const cache=new WeakMap(),count={bus:0,bicycle:0,auto:0,taxi:0},tau=2*Math.PI;
 function clip(c,k){
  let bank=cache.get(c);if(!bank){bank=new Map();cache.set(c,bank);}if(bank.has(k))return bank.get(k);
  const [len,,,notes]=profiles[k],rate=Math.min(32000,c.sampleRate),b=c.createBuffer(1,Math.ceil(rate*len),rate),out=b.getChannelData(0);
  const bell=k==='bicycle',air=k==='bus',reed=k==='auto';
  for(const [off,hold,hz,level] of notes){
   const j=Math.round(off*rate),n=Math.min(out.length-j,Math.ceil(hold*rate));let phase=0;
   for(let i=0;i<n;i++){
    const t=i/rate,end=hold-t;
    if(bell){
     const e=Math.min(1,t/.0017,end/.037),w=tau*hz*t;
     out[j+i]+=level*e*(.64*Math.sin(w)*Math.exp(-8.1*t)+.30*Math.sin(w*1.386)*Math.exp(-14.5*t)+.19*Math.sin(w*2.031)*Math.exp(-32*t)+.10*Math.sin(w*2.68)*Math.exp(-63*t));continue;
    }
    const a=Math.min(1,t/(air?.047:.018)),z=Math.min(1,end/(air?.082:.039)),e=a*a*(3-2*a)*z*z*(3-2*z);
    phase+=tau*hz*(air?.978+.024*a:reed?.96+.063*a-.056*(t/hold)**2:.995-.022*t/hold)/rate;
    out[j+i]+=e*level*(.63*Math.sin(phase)+(reed?.05:.23)*Math.sin(phase*2+.17)+(air?.20:.13)*Math.sin(phase*3+.23)+.086*Math.sin(phase*5))*(1-(reed?.19:.07)*Math.sin(tau*21*t)**2);
   }
  }
  let peak=0;for(const v of out)peak=Math.max(peak,Math.abs(v));if(peak)for(let i=0;i<out.length;i++)out[i]*=.87/peak;
  bank.set(k,b);return b;
 }
 function play(k,u,v){
  if(!v11Allowed()||villageSounds.muted||document.hidden||window.kh29LoadoutOpen?.())return false;
  const [,range,gain]=profiles[k],d=Math.hypot(x-u,z-v);
  if(!(d<range)||Math.abs(groundFor(x,z)-groundFor(u,v))>3)return false;
  const c=villageSounds.wake(),bus=villageSounds.bus;if(!c||!bus)return false;
  const src=c.createBufferSource(),vol=c.createGain(),pan=c.createStereoPanner();src.buffer=clip(c,k);vol.gain.value=gain*(1-d/range)**1.35;pan.pan.value=v10AudioPan(u,v);
  src.connect(vol).connect(pan).connect(bus);v11HornNodes.add(src);
  src.onended=()=>{v11HornNodes.delete(src);src.disconnect();vol.disconnect();pan.disconnect();};
  src.start();count[k]++;return true;
 }
 const oldHorn=v11Horn;
 v11Horn=(f,spec)=>{
  const k=spec.kind;if(!Object.hasOwn(profiles,k)||k==='bicycle')return oldHorn(f,spec);
  if(!play(k,f.u,f.v))return false;
  v11Horns++;v11HornEvents.push({kind:k,time:life,px:f.u,pz:f.v});if(v11HornEvents.length>35)v11HornEvents.shift();return true;
 };
 const oldToot=toot;
 toot=()=>{
  if(!mounted?.cycle)return oldToot();
  if(mapOpen||life-lastHorn<.6)return;
  lastHorn=hornTime=life;play('bicycle',x,z);
 };
 window.kh59VehicleCueState=()=>({...count});
})();
