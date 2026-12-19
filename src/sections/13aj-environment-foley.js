// Original synthesized calls. Buffers are generated only on the first eligible play.
(()=>{
 const clips={15:[.81,13,.36,9],16:[1.11,19,.40,55],17:[.72,24,.35,1.1],18:[1.24,14,.30,18],19:[1.96,30,.27,5.2],20:[3.1,105,.68,21]};
 const cache=new WeakMap(),voices=new Map(),last=new Map(),count={};let eagle=null,nextCheck=0,wasStorm=false,thunderAt=0;
 const gate=()=>villageSounds.audible&&!villageSounds.muted&&!document.hidden&&!inside&&!flight&&!mapOpen&&!settings.open&&!window.kh30PhotoActive?.()&&!window.kh29LoadoutOpen?.();
 const storm=()=>raining&&kh24RainAge>=12&&wetLevel>=.62&&kh24RoadOverride===null;
 const night=()=>hour===3&&!raining;
 const calmHorse=()=>!(controlled?.vehicle?.f===hf&&Math.abs(hf.speed||0)>.9);
 const cap=(n,a,b)=>Math.max(a,Math.min(n,b)),tau=2*Math.PI;
 function sceneOK(id){return id===17?!!(window.kh54EagleControlState?.().enabled&&window.kh54EagleControlState?.().called):id===19?night():id===20?storm():id===18?calmHorse():true;}
 function buffer(ctx,id){
  let c=cache.get(ctx);if(!c){c=new Map();cache.set(ctx,c);}if(c.has(id))return c.get(id);
  const rate=Math.min(32000,ctx.sampleRate),len=Math.ceil(rate*clips[id][0]),b=ctx.createBuffer(1,len,rate),out=b.getChannelData(0),S=Math.sin;
  let fast=0,slow=0,p=0,seed=Math.imul(id,0x2f079aae);
  const smooth=(x,a,b)=>{const v=cap((x-a)/(b-a),0,1);return v*v*(3-2*v);};
  const burst=(t,start,len)=>smooth(t,start,start+.017)*(1-smooth(t,start+.033,start+len));
  for(let i=0;i<len;i++){
   const t=i/rate;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;
   fast+=(n-fast)*Math.min(.64,tau*1050/rate);slow+=(fast-slow)*Math.min(.16,tau*(id===20?46:190)/rate);
   let e=0,f=100,s=0;
   if(id===15){const k=t<.34?t:t-.37;e=burst(k,0,.27);f=177-104*cap(k/.27,0,1)+27*S(38*k);p+=tau*f/rate;s=e*(.56*S(p)+.21*S(2.3*p)+.27*fast+.34*(n-fast))*1.3;}
   else if(id===16){const k=t<.29?t:t<.55?t-.31:t-.55;e=burst(k,0,t<.55?.22:.53);f=(t<.55?552:655)+155*S(9*k)+68*S(47*k);p+=tau*f/rate;s=e*(.70*S(p)+.31*S(2.03*p)+.16*S(3.18*p)+.09*fast);}
   else if(id===17){const k=t<.29?t:t-.34;e=burst(k,0,t<.29?.25:.36);f=1380-620*k+146*S(24*k);p+=tau*f/rate;s=e*(.81*S(p)+.19*S(2.09*p)+.06*fast);}
   else if(id===18){e=burst(t,.08,1.13);f=218+115*S(4.2*t)-85*t+18*S(66*t);p+=tau*f/rate;s=e*(.54*S(p)+.22*S(2.04*p)+.16*S(3.3*p)+.22*fast)*(.66+.34*S(44*t)**2);}
   else if(id===19){const j=Math.floor(t/.24),k=t-j*.24;e=(j===3||j===4||j===7)?0:burst(k,0,.103)*(.36+.64*S(tau*45*k)**2);p+=tau*(3610+280*S(j*4.17))/rate;s=e*(.63*S(p)+.19*S(1.35*p)+.08*(n-fast));}
   else{const roll=smooth(t,.01,.23)*Math.exp(-1.1*t),bump=burst(t,.31,.83)+.54*burst(t,.87,1.37)+.34*burst(t,1.39,1.8);p+=tau*(44-19*smooth(t,0,3))/rate;s=1.7*slow*(roll+.31*bump)+.13*S(p)*roll+.10*fast*burst(t,.12,.45);}
   out[i]=Math.tanh(s*.8)*Math.min(1,t*1100,(len-1-i)/(rate*.02));
  }
  c.set(id,b);return b;
 }
 function off(id){const v=voices.get(id);if(!v)return;voices.delete(id);try{v.src.stop();}catch{}}
 const inRange=(id,u,v)=>Math.hypot(x-u,z-v)<clips[id][1];
 function play(id,u,v){
  if(!clips[id]||!gate()||!sceneOK(id)||!Number.isFinite(u+v)||!inRange(id,u,v)||life-(last.get(id)??-1e6)<clips[id][3]||voices.size>=3)return false;
  const c=villageSounds.wake(),out=villageSounds.bus;if(!c||!out||c.state!=='running')return false;
  const d=Math.hypot(x-u,z-v),g=c.createGain(),src=c.createBufferSource(),pan=c.createStereoPanner();
  g.gain.value=clips[id][2]*(1-d/clips[id][1])**(id===20?1.1:1.55);
  src.buffer=buffer(c,id);pan.pan.value=cap(((u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw))/clips[id][1]*1.7,-.83,.83);
  src.connect(g).connect(pan).connect(out);
  const voice={src,u,v};voices.set(id,voice);src.onended=()=>{if(voices.get(id)===voice)voices.delete(id);src.disconnect();g.disconnect();pan.disconnect();};
  src.start();last.set(id,life);count[id]=(count[id]||0)+1;return true;
 }
 window.kh59EnvironmentCue=(id,pos)=>Number.isFinite(pos?.x+pos?.z)&&play(id,pos.x,pos.z);
 window.kh59EagleResponse=pos=>{if(pos&&sceneOK(17))eagle={u:pos.x,v:pos.z,at:life+.88};};
 window.kh59EnvironmentState=()=>({storm:storm(),night:night(),playing:[...voices.keys()],last:Object.fromEntries(last),count:{...count}});
 const fields=[[144,-58],[45,-20],[1,-84]];
 tick(()=>{
  const ok=gate();for(const [id,v] of voices)if(!ok||!sceneOK(id)||!inRange(id,v.u,v.v))off(id);
  if(eagle&&life>=eagle.at){const e=eagle;eagle=null;play(17,e.u,e.v);}
  if(life<nextCheck)return;nextCheck=life+.32;
  if(!ok){wasStorm=false;return;}
  const hp=horse?.position;if(hp&&horse.visible&&calmHorse()&&inRange(18,hp.x,hp.z))play(18,hp.x,hp.z);
  if(night()){
   let best=null,d=31;for(const [u,v] of fields){const dist=Math.hypot(x-u,z-v);if(dist<d){d=dist;best=[u,v];}}
   if(best)play(19,...best);
  }
  const heavy=storm();if(heavy&&!wasStorm)thunderAt=life+.8;
  if(heavy&&life>=thunderAt){if(play(20,6,-26))thunderAt=life+25;else thunderAt=life+1.4;}
  wasStorm=heavy;
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden){for(const id of voices.keys())off(id);eagle=null;}});
})();

// Mahadev entrance has its own bell; the village Ganesh bell is unchanged.
{
 let lastBell=-10;
 action(-171.45,-69.81,1.70,()=>!flight&&!inside?'महादेव मंदिर · घंटा वाजवा':null,()=>{
  if(life-lastBell<3||!villageSounds.audible||villageSounds.muted)return;
  lastBell=life;message('महादेव मंदिर · घंटा');
  for(const [hz,vol,len] of [[403,.095,2.3],[641,.035,1.9],[1019,.040,1.65],[1483,.028,.97],[2256,.012,.56]])tone(hz,len,vol);
 });
}
