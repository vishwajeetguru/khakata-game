(async()=>{
// The playtest mode never reads or writes the normal game's saved state.
const kh44TestMode=new URLSearchParams(location.search).get('test')==='1';
const kh44TestSave=new Map();
const localStorage={
 getItem:k=>kh44TestMode?(kh44TestSave.get(String(k))??null):window.localStorage.getItem(k),
 setItem:(k,v)=>kh44TestMode?kh44TestSave.set(String(k),String(v)):window.localStorage.setItem(k,v),
 removeItem:k=>kh44TestMode?kh44TestSave.delete(String(k)):window.localStorage.removeItem(k)
};
const villageSounds=(()=>{
 let ctx,bus,noise,send,last=-1,dist=0,foot=1,enabled=true,active=true,muted=false,place=[0,0],nextBird=0,nextBell=0,nextDrop=0
 try{muted=localStorage.getItem('khakataQuiet')==='yes'}catch{}
 const button=document.createElement('button')
 button.id='khSound';button.className='kh21Icon';button.type='button';
 button.setAttribute('aria-keyshortcuts','V');
 document.body.append(button)
 function refresh(){const active=enabled&&!muted;button.innerHTML=window.kh21Icon(active?'speaker':'mute');button.title=enabled?(muted?'Turn sound on · V':'Mute sound · V'):'Audio unavailable';button.disabled=!enabled;button.setAttribute('aria-label','Game sound');button.setAttribute('aria-pressed',String(active))}
 refresh()
 function gain(){if(ctx)bus.gain.setTargetAtTime(muted||!active||document.hidden?0:.65,ctx.currentTime,.018)}
 function wake(){
 if(!enabled)return
 if(!ctx){
 try{ctx=new (window.AudioContext||window.webkitAudioContext)()}catch{enabled=false;refresh();return}
 bus=ctx.createGain();bus.gain.value=0;bus.connect(ctx.destination)
 noise=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate)
 let a=noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 send=ctx.createDelay();send.delayTime.value=.154;let echo=ctx.createGain();echo.gain.value=.135;send.connect(echo).connect(bus)
 for(let [freq,vol,pan] of [[600,.05,-.58],[830,.039,.58],[4100,.009,0]]){
 let s=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),level=ctx.createGain(),p=ctx.createStereoPanner()
 s.buffer=noise;s.loop=true;filter.frequency.value=freq;level.gain.value=vol;p.pan.value=pan
 let breeze=ctx.createOscillator(),amp=ctx.createGain();breeze.frequency.value=.07+Math.random()*.11;amp.gain.value=vol*.34;breeze.connect(amp).connect(level.gain);breeze.start()
 s.connect(filter).connect(level).connect(p).connect(bus);s.start(0,Math.random()*3)}
 gain();setInterval(ambient,165)
 }
 if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 return ctx}
 function voice(node,at,len,vol,pan,attack,delay=false){
 let g=ctx.createGain(),p=ctx.createStereoPanner();p.pan.value=pan
 g.gain.setValueAtTime(.00001,at);g.gain.linearRampToValueAtTime(vol,at+attack);g.gain.exponentialRampToValueAtTime(.00001,at+len)
 node.connect(g).connect(p).connect(bus);if(delay)p.connect(send)
 return g.gain}
 function note(at,len,vol,pan,freq,whistle=false){
 let s=ctx.createOscillator()
 freq.forEach((f,i)=>s.frequency.linearRampToValueAtTime(f,at+len*i/(freq.length-1)))
 let g=voice(s,at,len,vol,pan,whistle?.036:.007,whistle)
 if(whistle){g.setValueAtTime(vol*.84,at+len*.69);g.exponentialRampToValueAtTime(.00001,at+len)
 let lfo=ctx.createOscillator(),v=ctx.createGain();lfo.frequency.value=5.8;v.gain.value=13;lfo.connect(v).connect(s.frequency);lfo.start(at);lfo.stop(at+len)}
 s.start(at);s.stop(at+len)}
 function hiss(at,len,vol,freq,pan){
 let s=ctx.createBufferSource(),f=ctx.createBiquadFilter();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;f.Q.value=.85;s.connect(f)
 voice(f,at,len,vol,pan,.012);s.start(at,Math.random()*3);s.stop(at+len)}
 function whistle(){
 if(!wake()||muted||!active||ctx.currentTime-last<.72)return
 let t=last=ctx.currentTime+.01
 for(let [offset,len,curve] of [[0,.29,[840,1100,1370,1430,1390]],[.34,.45,[1190,1480,1450,1330,1040,895]]]){
 note(t+offset,len,.155,0,curve,true);note(t+offset,len,.009,0,curve.map(f=>2*f),true);hiss(t+offset,len,.049,1800,0)}}
 function ambient(){
 if(!ctx||muted||document.hidden||!active||ctx.state!=='running')return
 let t=ctx.currentTime+.025,r=Math.random
 if(t>nextBird){let p=r()*1.6-.8,f=1950+r()*800
 for(let i=0;i<3;i++)note(t+i*.145,.21,.021,p,[f,f+550,f+320,f-220]);nextBird=t+4+r()*8}
 if(t>nextDrop){let p=r()*1.8-.9;note(t,.12,.015,p,[570,980,1450]);hiss(t,.1,.019,3400,p);nextDrop=t+.65+r()*2.4}
 if(t>nextBell){
 let [x,z]=place,d=Math.hypot(x+31,z+60),p=Math.max(-.8,Math.min(.8,(-31-x)/25))
 for(let f of [482,967,1430,2108])note(t,3.6,.062*Math.exp(-d/38)*482/f,p,[f,f])
 nextBell=t+11+r()*10}}
 function step(x,z,dx,dz,run,ride=''){
 place=[x,z];if(!ctx||muted||!active)return
 let delta=Math.hypot(dx,dz);if(delta<.001){dist=0;return}
 dist+=delta
 if(dist<(ride?2.85:run?1.32:.84))return
 dist=0;foot=-foot;let p=foot*.17,t=ctx.currentTime+.012
 if(ride==='bike'){hiss(t,.51,.24,145,0);note(t,.42,.053,0,[86,94,89]);return}
 if(ride==='horse'){for(let i of [0,.087])note(t+i,.15,.13,p,[240,111,82]);return}
 hiss(t,.24,.34,165+Math.random()*60,p);hiss(t+.045,.22,.067,1750+Math.random()*900,p)
 note(t,.125,.086,p,[103,63,46])
 if(Math.abs(x)<3||Math.abs(z+14)<3)hiss(t+.078,.25,.043,4300,p)}
 // A separate short UI cue stays audible while the world bus is paused, but obeys global mute.
 function menuCue(kind){
  if(muted||!enabled||document.hidden)return;
  const c=wake();if(!c)return;
  const now=c.currentTime+.009;
  for(const [freq,delay] of (kind==='select'?[[460,0],[660,.047]]:[[420,0]])){
   const at=now+delay,o=c.createOscillator(),g=c.createGain();o.type='triangle';o.frequency.setValueAtTime(freq,at);
   g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.045,at+.009);
   g.gain.exponentialRampToValueAtTime(.0001,at+.085);o.connect(g).connect(c.destination);o.start(at);o.stop(at+.09);
  }
 }
 function toggle(){muted=!muted;try{localStorage.setItem('khakataQuiet',muted?'yes':'no')}catch{}wake();refresh();gain();window.kh21AudioChanged?.(muted)}
 button.onclick=toggle
 window.addEventListener('pointerdown',wake,true)
 window.addEventListener('keydown',e=>{if(window.kh30PhotoActive?.()||e.target?.closest?.('input,textarea,[contenteditable]')||e.repeat)return;wake();if(e.code==='KeyG')whistle();if(e.code==='KeyV')toggle()},true)
 document.addEventListener('visibilitychange',gain)
 return {step,wake,menuCue,get bus(){return bus},get muted(){return muted},get audible(){return !!ctx&&ctx.state==='running'&&!muted&&active&&!document.hidden},pause(v){active=!v;gain()}}
})()

const T=THREE,$=x=>document.getElementById(x),scene=new T.Scene(),camera=new T.PerspectiveCamera(72,1,.045,620)
let seed=6717;const rng=()=> (seed=seed*16807%2147483647)/2147483647
const kh23Phone=window.KHMobile?.isMobile?.()===true||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
const kh34Request=new URLSearchParams(location.search).get('graphics');
const kh47Mobile=window.kh47Stream?.mobile===true,kh47Recovery=window.kh47Stream?.recovery===true;
const kh34Forced=['low','recovery','mobile-safe'].includes(kh34Request),kh34Attrs={antialias:false,alpha:false,preserveDrawingBuffer:false};
let canvas=document.createElement('canvas'),gl=null,kh34Caveat=false;
if(!kh23Phone&&!kh34Forced)try{gl=canvas.getContext('webgl2',{...kh34Attrs,powerPreference:'default',failIfMajorPerformanceCaveat:true});}catch{}
if(!gl){
 kh34Caveat=!kh23Phone&&!kh34Forced;canvas=document.createElement('canvas');
 try{gl=canvas.getContext('webgl2',{...kh34Attrs,powerPreference:'low-power'});}catch{}
}
function kh34FloatTarget(){
 if(!gl||!gl.getExtension('EXT_color_buffer_float'))return false;
 let f,t;
 try{
  f=gl.createFramebuffer();t=gl.createTexture();if(!f||!t)return false;
  gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,4,4,0,gl.RGBA,gl.HALF_FLOAT,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);
  return gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
 }catch{return false;}finally{gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.bindTexture(gl.TEXTURE_2D,null);if(f)gl.deleteFramebuffer(f);if(t)gl.deleteTexture(t);}
}
window.kh49Boot?.mark(gl?'webgl2-created':'webgl2-unavailable',kh47Mobile?'mobile SDR':'desktop');
const kh50HDRHoldKey='kh50HDRRetryAfter';
function kh50RecordHDRHold(){
 if(kh47Mobile)try{localStorage.setItem(kh50HDRHoldKey,String(Date.now()+12*60*60*1000));}catch{}
}
let kh50PreviousHDRFailed=false;
if(kh47Mobile){
 const prev=window.kh49Boot?.snapshot().previous;
 if(prev?.build==='V50-High-Graphics'&&prev.mobile&&!prev.complete&&Date.now()-Date.parse(prev.started)<12*60*60*1000&&prev.events?.some(e=>e.stage==='first-frame-start'&&e.detail?.endsWith(' HDR'))){
  kh50PreviousHDRFailed=true;kh50RecordHDRHold();
 }
 try{kh50PreviousHDRFailed=kh50PreviousHDRFailed||Number(localStorage.getItem(kh50HDRHoldKey))>Date.now();}catch{}
 if(kh50PreviousHDRFailed)window.kh49Boot?.mark('mobile-hdr-on-hold','Starting High SDR after a previous HDR interruption');
}
const kh50HDRCapable=!kh34Forced&&!kh34Caveat&&kh34FloatTarget();
const kh24HDR=!kh47Mobile&&kh50HDRCapable,kh23Safe=kh47Mobile||kh23Phone||kh34Forced||!kh24HDR;
let kh34Recovering=false,kh34BootTimer;
function kh34RetryBoot(reason){
 if(kh47Mobile){window.kh49Boot?.mark('graphics-startup-failed',reason);return false;}
 if(!gl||kh34Recovering||kh47Recovery||kh34Forced)return kh34Recovering;
 kh34Recovering=true;clearTimeout(kh34BootTimer);window.freeze=true;
 const u=new URL(location.href);u.searchParams.set('graphics',kh47Mobile?'mobile-safe':'recovery');
 if($('step'))$('step').textContent='Switching to compatible graphics';
 if($('v11Hint'))$('v11Hint').textContent=reason;
 setTimeout(()=>location.replace(u.href),80);return true;
}
if(kh23Safe){
 const load=T.TextureLoader.prototype.load;
 T.TextureLoader.prototype.load=function(url,loaded,progress,error){
  return load.call(this,url,texture=>{
   const image=texture.image,w=image?.width||0,h=image?.height||0,largest=Math.max(w,h);
   if(largest>1024){
    const scaled=document.createElement('canvas');scaled.width=Math.max(1,Math.round(w*1024/largest));scaled.height=Math.max(1,Math.round(h*1024/largest));
    const ctx=scaled.getContext('2d');if(ctx){ctx.drawImage(image,0,0,scaled.width,scaled.height);texture.image=scaled;texture.needsUpdate=true;}
   }
   loaded?.(texture);
  },progress,error);
 };
}
window.kh24Graphics={webgl2:!!gl,hdrCapable:kh50HDRCapable,hdr:kh24HDR,safe:kh23Safe,phone:kh23Phone,compatibility:kh34Caveat,request:kh34Request,profile:kh24HDR?'Auto':kh34Forced||kh23Phone||kh34Caveat?'Low (SDR)':'Auto (SDR)'};
if(!gl){window.kh24BootError='NO_WEBGL2';throw Error('WebGL 2 unavailable. Try an updated system browser with WebGL 2 enabled instead of opening the game inside another app.');}
if(!kh24HDR)document.querySelector('#kh24Profile').textContent='SDR graphics available';
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();if(window.kh24Graphics.hdr)kh50RecordHDRHold();window.kh49Boot?.mark('webgl-context-lost',window.ready?'during play':'during startup');
 if(window.ready&&window.kh25GraphicsLost)window.kh25GraphicsLost();
 else if(!kh34RetryBoot('Graphics connection lost during startup.')){window.freeze=true;window.kh24ShowError?.('Graphics connection lost during startup. Close other tabs and reload.');}
});
canvas.addEventListener('webglcontextrestored',()=>{window.kh49Boot?.mark('webgl-context-restored','');if(window.ready)requestAnimationFrame(()=>window.kh25GraphicsRestored?.());});
const renderer=new T.WebGLRenderer({canvas,context:gl});document.body.append(canvas)
const tex=async url=>{let t=await new T.TextureLoader().loadAsync(url);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const solids=new Map,geos=new Map,lights=[],unit=new T.BoxGeometry()
function mat(c,r=.8,type=0,em=0){let k=[c,r,type,em].join('/');if(!solids.has(k)){let m=new T.MeshStandardMaterial({color:c,roughness:r});m.userData={type,em};solids.set(k,m)}return solids.get(k)}
function glow(c,intensity){return mat(c,.42,0,intensity)}
function finish(kind,c){return mat(c,kind==='metal'?.35:.8,({wood:1,mortar:2,block:3,roof:4,metal:5})[kind])}
function put(p,a,x,y,z,rx=0,ry=0,rz=0){a.position.set(x,y,z);a.rotation.set(rx,ry,rz);p.add(a);return a}
function group(p,x=0,y=0,z=0){return put(p,new T.Group(),x,y,z)}
function mesh(p,g,m,x,y,z,rx,ry,rz){return put(p,new T.Mesh(g,m.isMaterial?m:mat(m)),x,y,z,rx,ry,rz)}
function box(p,m,x,y,z,w,h,d,...rot){let a=mesh(p,unit,m,x,y,z,...rot);a.scale.set(w,h,d);return a}
function cyl(p,m,x,y,z,rt,rb,h,n=8,...rot){let k=[rt,rb,h,n].join('/');if(!geos.has(k))geos.set(k,new T.CylinderGeometry(rt,rb,h,n));return mesh(p,geos.get(k),m,x,y,z,...rot)}
function lit(p,x,y,z,c,power,range){lights.push({p,v:new T.Vector3(x,y,z),c:new T.Color(c),power,range})}
const center=z=>0
function lot(s,z){let a=group(scene,center(z),0,z);a.rotation.y=(s===1?0:Math.PI)+Math.atan((center(z+5)-center(z-5))*.1);return a}
let v11LoadIndex=0;const v11LoadingStages=[
 [8,'Reading the village terrain','Preparing the roads, fields and village gate.'],
 [24,'Preparing the morning light','The detailed light bake continues separately after the world opens.'],
 [38,'Opening the road ahead','Joining the village streets and the Akola highway.'],
 [49,'Bringing vehicles onto the road','Loading your original vehicle models and interiors.'],
 [58,'Waking up Khakata','Adding the village characters and their routines.'],
 [65,'Setting up farms and tractors','Loading fields, tractors and animals.'],
 [73,'Lighting the streets','Preparing traffic and roadside lights.'],
 [81,'Getting the player ready','Loading the character and local sound effects.'],
 [88,'Connecting to Akola','Preparing city streets, buildings and traffic.'],
 [95,'Getting the map ready','Placing destinations and interaction prompts.']];
function v11Loading(p,label,hint){if(!$('loader'))return;
 $('step').textContent=label;$('v11Percent').textContent=p+'%';$('v11Fill').style.width=p+'%';
 $('loader').querySelector('[role=progressbar]').setAttribute('aria-valuenow',p);$('v11Hint').textContent=hint;
 window.v20Stages??=[];window.v20Stages.push({progress:p,label,ms:Math.round(performance.now())});
}
async function kh20Phase(p,label,hint){
 v11Loading(p,label,hint);window.kh49Boot?.mark('world-'+p,label);
 if(p===98&&!kh47Mobile&&!kh34Forced)kh34BootTimer=setTimeout(()=>{
  if(!window.ready&&!document.hidden&&$('loader')?.dataset.state!=='error')kh34RetryBoot('The first frame took too long.');
 },40000);
 await new Promise(resolve=>setTimeout(resolve,18));
}
function stage(str){return kh20Phase(...v11LoadingStages[Math.min(v11LoadIndex++,v11LoadingStages.length-1)]);}
function kh24Warn(area,msg){const a=(window.kh24Warnings??=[]);if(a.some(x=>x.area===area))return;
 a.push({area,message:msg});console.warn('[Khakata V20]',area,msg);
 const el=$('kh24Status');if(el){el.hidden=false;el.textContent=msg;}
}
await stage('AFTER RAIN　 /　 Building Khakata')
// Realistic cattle model: "Brahman Cow" by Mint, CC0 1.0 Universal.
// https://mint.gg/free-3d-models/brahman-cow
// Adapted for Khakata: packed glTF geometry and maps, custom lightweight bone rig, grazing and gait.
// Model and textures are embedded, not fetched from the internet.
const cattleAsset=window.KHAssets["animals/cattleAsset"];
const cowSpots=[];
const cattleModel=await (async()=>{
 const decode=(s,Class)=>new Class(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
 const g=new T.BufferGeometry(),pos=decode(cattleAsset.p,Float32Array),norm=decode(cattleAsset.n,Float32Array),uv=decode(cattleAsset.uv,Float32Array),ind=decode(cattleAsset.i,Uint32Array);
 const ground=.770912766456604;
 const sm=(a,b,v)=>{let k=Math.max(0,Math.min(1,(v-a)/(b-a)));return k*k*(3-2*k)};
 // Anatomical pivots in the downloaded GLB coordinate system; +Z is toward the head.
 const pivots=[[0,0,0],[0,.08,.35],[-.19,-.12,.14],[.19,-.12,.14],[-.19,-.12,-.73],[.19,-.12,-.73],[0,.14,-.88]];
 const indices=new Uint16Array(pos.length/3*4),weights=new Float32Array(indices.length);
 for(let i=0;i<pos.length/3;i++){
   let x=pos[3*i],y=pos[3*i+1],z=pos[3*i+2];
   let head=sm(.29,.52,z)*sm(-.20,.12,y);
   let tail=(1-sm(-.91,-.83,z))*sm(-.68,-.48,y);
   if(z<-.87&&Math.abs(x)<.12)tail=Math.max(tail,1-sm(-.89,-.83,z));
   let leg=(1-sm(-.41,-.12,y))*sm(.045,.14,Math.abs(x))*(1-tail);
   // Keep the belly and udder attached to the torso, rather than assigning them to a leg.
   leg*=z<-.36?1-sm(-.57,-.38,z):sm(-.04,.08,z)*(1-sm(.28,.43,z));
   const li=z<-.36?(x<0?4:5):(x<0?2:3);
   const w0=Math.max(0,1-head-tail-leg),sum=w0+head+tail+leg||1;
   indices.set([0,1,6,li],i*4);weights.set([w0/sum,head/sum,tail/sum,leg/sum],i*4);
   pos[i*3+1]+=ground;
 }
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('normal',new T.BufferAttribute(norm,3));g.setAttribute('uv',new T.BufferAttribute(uv,2));g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));g.setIndex(new T.BufferAttribute(ind,1));g.computeBoundingBox();g.computeBoundingSphere();
 const load=async (url,srgb)=>{let tx=await new T.TextureLoader().loadAsync(url);tx.flipY=false;tx.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;tx.anisotropy=4;return tx};
 const [map,orm,normal]=await Promise.all([load(cattleAsset.color,true),load(cattleAsset.orm,false),load(cattleAsset.normal,false)]);
 const white=new T.MeshStandardMaterial({map,roughnessMap:orm,roughness:.94,metalness:0,normalMap:normal,normalScale:new T.Vector2(.66,.66),envMapIntensity:.30,color:0xe9e4dc});
 const brown=white.clone();brown.color.set(0xb49679);
 const grey=white.clone();grey.color.set(0xc6c0b6);
 // Soft contact shadow, kept close to the ground and beneath the hooves.
 const cv=document.createElement('canvas');cv.width=cv.height=128;
 const cx=cv.getContext('2d'),grad=cx.createRadialGradient(64,64,10,64,64,64);grad.addColorStop(0,'rgba(20,17,12,0.50)');grad.addColorStop(.6,'rgba(20,17,12,0.27)');grad.addColorStop(1,'rgba(20,17,12,0)');cx.fillStyle=grad;cx.fillRect(0,0,128,128);
 const shade=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 function shadow(root){let a=new T.Mesh(new T.PlaneGeometry(1.1,2.38),shade);a.rotation.x=-Math.PI/2;a.position.set(0,.012,0);root.add(a)}
 function make(root,kind='Cow',animated=false){
   const appearance=kind==='Ox'?grey:kind==='Brown'?brown:white;
   let model;
   if(animated){
     model=new T.SkinnedMesh(g,appearance);
     const bones=pivots.map((p,i)=>{let b=new T.Bone();b.position.set(p[0],i===0?0:p[1]+ground,p[2]);return b});
     model.add(bones[0]);for(let i=1;i<bones.length;i++)bones[0].add(bones[i]);model.updateMatrixWorld(true);model.bind(new T.Skeleton(bones));model.frustumCulled=false;root.add(model);shadow(root);
     model.scale.set(1.03,1,1.19);
     // Scale the bone system with the body; the original asset has no animation.
     return {model,bones,animate(t,phase,walking,fed,dt){
       const blend=Math.min(1,dt*5),toward=(a,b)=>a+(b-a)*blend;
       let s=walking?Math.sin(phase):0;
       for(let i=2;i<=5;i++){
         let diagonal=i===2||i===5;
         bones[i].rotation.x=toward(bones[i].rotation.x,(diagonal?1:-1)*s*.28);
       }
       bones[1].rotation.x=toward(bones[1].rotation.x,fed?1.08+.035*Math.sin(t*6):.025*Math.sin(t*2));
       bones[1].rotation.y=toward(bones[1].rotation.y,fed?0:.09*Math.sin(t*1.5));
       bones[6].rotation.z=.16*Math.sin(t*2.5);bones[6].rotation.x=.035*Math.sin(t*3);
       model.position.y=walking?.012*Math.abs(s):0;
     }};
   }
   model=new T.Mesh(g,appearance);model.scale.set(1.03,1,1.19);root.add(model);shadow(root);return {model};
 }
 return {make,geometry:g};
})();


const stone=await tex(window.KHAssets["textures/payload-001"])
const weather=await tex(window.KHAssets["textures/payload-002"])

// Precomputed volumetric thunderheads. The panorama stores log-compressed radiance, not display colors.
const skyTexture=await (async()=>{
  const im=new Image();
  im.src=window.KHAssets["textures/payload-003"];
  await im.decode();
  const c=document.createElement('canvas'),limit=kh23Safe?Math.min(1,512/Math.max(im.width,im.height)):1;
  const w=c.width=Math.max(1,Math.round(im.width*limit)),h=c.height=Math.max(1,Math.round(im.height*limit));
  const ctx=c.getContext('2d');
  ctx.drawImage(im,0,0,w,h);
  const bytes=ctx.getImageData(0,0,w,h).data;
  const hdr=new Uint16Array(bytes.length),table=new Uint16Array(256);
  for(let i=0;i<256;i++)table[i]=T.DataUtils.toHalfFloat(.028*Math.expm1(Math.log1p(23/.028)*i/255));
  for(let i=0;i<bytes.length;i+=4){
    hdr[i]=table[bytes[i]];hdr[i+1]=table[bytes[i+1]];hdr[i+2]=table[bytes[i+2]];hdr[i+3]=15360;
  }
  c.width=c.height=1;
  const texture=new T.DataTexture(hdr,w,h,T.RGBAFormat,T.HalfFloatType);
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.wrapS=T.RepeatWrapping;
  texture.magFilter=texture.minFilter=T.LinearFilter;
  texture.colorSpace=T.LinearSRGBColorSpace;
  texture.needsUpdate=true;
  return texture;
})();

const blocks=[],places=[],ways=[],sites=[],fields=[],treeSpots=[],PI=Math.PI;const v8TreeSlots=[]
function block(x,z,w,d){blocks.push([x,z,w*.5,d*.5])}
const pick=a=>a[Math.floor(rng()*a.length)]
const mud=mat(0x97724d,.9,7),wetTar=mat(0x38393c,.46,6),earth=finish('block',0xad7950),timber=finish('wood',0x633b24),brick=finish('mortar',0xb84224),sunshine=glow(0xffbf69,3.2)

function road(x,z,w,d,level=0){
 ways.push([x,z,w,d]);let plane=new T.PlaneGeometry(w,d)
 mesh(scene,plane,wetTar,x,level,z,-PI/2)
 box(scene,earth,x,-.07,z,w+.96,.10,d+.96)
}
// The same curved lanes and shoreline drive the atlas, collision and 3D landscape.
const trails=[],outskirts=[],trace=(arr,closed=false,n=0)=>new T.CatmullRomCurve3(arr.map(([u,v])=>new T.Vector3(u,0,v)),closed).getSpacedPoints(n||arr.length*12).map(v=>[v.x,v.z])
const boundsPath=trace([[-239,-69],[-228,-132],[-184,-173],[-116,-174],[-55,-145],[-28,-141],[3,-152],[44,-135],[126,-167],[187,-156],[219,-106],[220,-51],[192,8],[148,44],[72,106],[18,143],[-16,147],[-83,108],[-154,61],[-216,6]],true,240)
function inland(x,z){
 if(window.v13ExpansionReady&&((Math.abs(x)<5.35&&z>=129&&z<=209)||(window.in16?.(x,z))))return true;
 let inside=false
 for(let i=1;i<boundsPath.length;i++){const [a,b]=boundsPath[i-1],[c,d]=boundsPath[i];if(b>z!==d>z&&x<a+(c-a)*(z-b)/(d-b))inside=!inside}
 return inside
}
{
 const shape=new T.Shape(boundsPath.map(([u,v])=>new T.Vector2(u,-v)))
 mesh(scene,new T.ShapeGeometry(shape),mud,0,-.035,0,-PI/2)
 box(scene,mat(0x357780,.56),0,-.93,0,1350,1.32,1200)
 for(let [x,z] of boundsPath)cyl(scene,0x978461,x,-.22,z,3,3.4,.34,9)
}
function lane(width,arr,dirt=false){
 const chain=trace(arr,false,Math.ceil(arr.slice(1).reduce((q,[x,z],i)=>q+Math.hypot(x-arr[i][0],z-arr[i][1]),0)))
 trails.push([width,chain,dirt])
 function ribbon(w,h,m){
 const verts=[],uv=[],ids=[]
 for(let i=0;i<chain.length;i++){
 let [x,z]=chain[i],[u,v]=chain[Math.max(0,i-1)],[a,b]=chain[Math.min(chain.length-1,i+1)],len=Math.hypot(a-u,b-v)
 for(let s of [-1,1]){verts.push(x-s*w*(b-v)/len/2,h,z+s*w*(a-u)/len/2);uv.push((s+1)/2,i)}
 if(i){let k=i*2;ids.push(k-2,k-1,k,k,k-1,k+1)}}
 let g=new T.BufferGeometry();g.setIndex(ids);g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();mesh(scene,g,m,0,0,0)
 }
 ribbon(width+.85,-.022+trails.length*.00011,0xa58962)
 ribbon(width,(dirt?-.014:.001)+.00059*trails.length,dirt?0xb28b59:wetTar)
}
lane(7.6,[[0,143],[0,113],[4,91],[-4,67],[-2,41],[0,22],[0,6],[0,-13],[0,-37],[1,-56],[-5,-79],[0,-103]])
lane(6.5,[[-95,-50],[-76,-48],[-50,-51],[-31,-50],[-12,-48],[0,-50],[15,-50],[37,-51],[63,-49],[95,-50],[106,-52]])
lane(6.3,[[-98,-38],[-94,-19],[-75,-14],[-52,-16],[-31,-14],[0,-14],[30,-14],[59,-13],[76,-14],[98,-13],[119,-9],[144,-18],[144,-25]])
lane(5.4,[[-104,5],[-82,16],[-59,13],[-36,19],[-8,17],[0,18],[21,16],[38,21],[56,17],[79,16],[100,10],[119,-9]])
lane(4.6,[[-31,-50],[-31,-24],[-31,-14],[-29,3],[-36,19],[-29,42],[-35,66],[-20,86],[1,101]])
lane(4.8,[[31,-98],[27,-78],[31,-49],[31,-28],[30,-14],[28,5],[30,18],[26,39],[36,65],[12,86],[4,91]])
lane(5.1,[[-94,-19],[-93,4],[-95,30],[-82,49],[-62,53],[-40,47],[-19,54],[-3,52],[25,51],[57,47],[88,48],[100,10]])
lane(4.5,[[-95,-50],[-89,-68],[-95,-89],[-79,-103],[-35,-98],[0,-102],[31,-99],[60,-104],[96,-99],[95,-70],[95,-50],[97,-15],[100,10]])
lane(4.5,[[-93,-74],[-53,-74],[-27,-76],[-5,-79],[26,-78],[59,-72],[95,-74]])
lane(4.6,[[-60,-100],[-59,-75],[-61,-50],[-61,-14],[-59,13],[-62,53],[-56,69],[-35,66]])
lane(4.4,[[60,-104],[59,-72],[63,-49],[59,-13],[57,17],[57,47],[49,62],[36,65]])
lane(6,[[-47,126],[0,126],[43,126]])
lane(4.3,[[97,-15],[119,-9],[145,9],[135,36],[110,59],[79,79],[51,87],[12,86]],true)
lane(3.5,[[-93,4],[-119,17],[-117,45],[-88,73],[-64,92],[-23,114],[0,113]],true)
lane(3.4,[[-31,-36],[-41,-30],[-53,-34],[-61,-32]],true)
lane(3.5,[[-29,3],[-16,1],[0,2]],true)
lane(3.5,[[29,7],[45,12],[56,17]],true)
lane(3.4,[[-31,-14],[-29,-24],[-22,-28]],true)
lane(3.4,[[95,-99],[104,-123],[145,-131],[184,-122],[199,-84],[195,-42],[174,-17],[144,-18]],true)
road(0,-14,16,14,.022)
road(-31,-50,13,12,.023)
const roadNear=(x,z,d)=>trails.some(([w,pts])=>pts.some(([a,b])=>(x-a)**2+(z-b)**2<(d+w*.5)**2))

function rod3(p,m,x,y,z,X,Y,Z,r){
 let v=new T.Vector3(X-x,Y-y,Z-z),a=cyl(p,m,(x+X)/2,(y+Y)/2,(z+Z)/2,r,r,v.length(),7)
 a.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return a}
function banner(p,words,x,y,z,w,h,bg='#86220f',fg='#fff2bb'){
 let a=document.createElement('canvas');a.width=1024;a.height=Math.round(1024*h/w);let c=a.getContext('2d')
 c.fillStyle=bg;c.fillRect(0,0,a.width,a.height);c.lineWidth=6;c.strokeStyle=c.fillStyle=fg;c.strokeRect(9,9,a.width-18,a.height-18);c.font='bold '+Math.round(a.height*.66)+'px "Noto Sans Devanagari",sans-serif';c.textAlign='center';c.fillText(words,512,a.height*.75,945)
 let m=new T.MeshBasicMaterial({map:new T.CanvasTexture(a),color:0xffffff});m.map.colorSpace=T.SRGBColorSpace;m.userData.em=.65
 mesh(p,new T.PlaneGeometry(w,h),m,x,y,z)}
function point(x,z,name){places.push({x,z,name,seen:false})}
function pennants(ax,ay,az,bx,by,bz,n){
 for(let i=0;i<n;i++){
 let u=i/n,v=(i+1)/n,a=ax+u*(bx-ax),b=az+u*(bz-az),h=ay+u*(by-ay)-Math.sin(PI*u)*.75
 let A=ax+v*(bx-ax),B=az+v*(bz-az),H=ay+v*(by-ay)-Math.sin(PI*v)*.75
 rod3(scene,0x2e2013,a,h,b,A,H,B,.008)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a,h,b,A,H,B,(a+A)/2+.04,h-.43,(b+B)/2+.04],3));g.computeVertexNormals()
 let flag=mat([0xff6424,0xffce42,0xcc2143,0x07989b,0xffeec4][i%5],.93);flag.side=T.DoubleSide;mesh(scene,g,flag,0,0,0)
 }}
// Layered basalt ridges
for(let level=0;level<3;level++){
 let g=new T.BufferGeometry(),a=[],ii=[]
 for(let i=0;i<=260;i++){
 let t=PI*2*i/260,peak=13+level*9+7*Math.sin(5*t+level)+4*Math.cos(12*t+level*4)+2*Math.sin(t*23)+rng()*1.5
 for(let j=0;j<5;j++){let south=T.MathUtils.smoothstep(Math.cos(t),.78,.94),r=302+level*17+6*j+Math.sin(t*6)*6+165*south;a.push(Math.sin(t)*r,j*peak/4-4,Math.cos(t)*r-25)
 let k=i*5+j;if(i&&j)ii.push(k-6,k-1,k,k,k-5,k-6)}}
 g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(ii);g.computeVertexNormals();let m=mat([0x334c29,0x29383a,0x322b41][level]);m.side=T.DoubleSide;mesh(scene,g,m,0,0,0)}
const seedling=document.createElement('canvas');seedling.width=seedling.height=256
{
 const k=seedling.getContext('2d')
 for(let i=0;i<135;i++){
 let x=rng()*256,h=32+rng()*162,bend=(rng()-.5)*93
 k.lineWidth=2.4;k.strokeStyle=pick(['#e2e681','#f7e894','#cbf276','#b6d654','#cbeeaa'])
 k.beginPath();k.moveTo(x,256);k.quadraticCurveTo(x,248-h*.75,x+bend,256-h);k.stroke()
 k.fillStyle='#ffefac'
 if(i%3===0){k.beginPath();k.ellipse(x+bend,256-h,2,13,bend*.01,0,PI*2);k.fill()}}
}
const cropsMap=new T.CanvasTexture(seedling);cropsMap.colorSpace=T.SRGBColorSpace;cropsMap.wrapS=T.RepeatWrapping;cropsMap.anisotropy=2
const cropsMat=new T.MeshLambertMaterial({map:cropsMap,color:0xb5b83f,side:T.DoubleSide})
function grow(x,z,d,c){
 let g=new T.PlaneGeometry(d,1.02);let uv=g.attributes.uv;for(let i=0;i<4;i++)uv.setX(i,uv.getX(i)*d)
 mesh(scene,g,cropsMat,x,.51,z,0,PI*.5,0)
 for(let i=0;i<d;i++){let a=mesh(scene,new T.PlaneGeometry(.72,.93),cropsMat,x,.465,z-d/2+i+.5,0,rng()-.5,0)}
}

// Maharashtra village streets. The public frontage faces local +Z.
const v11MainShops=[];
function home(X,Z,angle,style=4){
 if(style===1)v11MainShops.push({x:X,z:Z,a:angle,label:'श्री गणेश किराणा',main:true,open:true});
 const h=group(scene,X,0,Z);h.rotation.y=angle
 const b=(m,...args)=>box(h,m,...args),c=(m,...args)=>cyl(h,m,...args),pi=Math.PI
 let state=(Math.floor(X*131+Z*1777+style*19)+99878182)>>>0
 const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296),pick=a=>a[Math.floor(rand()*a.length)]
 const palette=[[0xffc173,0x982d1a],[0xb4d6ab,0x145e60],[0xffefbe,0x9c4f25],[0xcbdad8,0x245392],[0x6cbdcf,0x105572],[0xe7a96f,0x8f2f20],[0x9bdac2,0x195a53],[0xe2aaaa,0x814351],[0xf0daac,0x984023]]
 const [wallColor,bandColor]=palette[style%9],wall=finish('mortar',wallColor),band=finish('mortar',bandColor),lime=finish('mortar',0xffecca),stone=finish('block',0x70594e)
 const wood=finish('wood',pick([0x78402a,0x5c301e,0x4a3026])),iron=finish('metal',0x28252a),brass=finish('metal',0xd5a24c),shade=mat(0x141415),tile=finish('roof',pick([0xa34125,0x91452e,0xbe522c,0x984531])),fire=glow(0xffc57c,3.9),glass=glow(pick([0xffbd68,0xffdc98,0xffcd8a]),.33+rand()*.5)
 const business=style<4,stall=style<2,upper=style===3||style===6||style===8&&rand()<.5,flat=style===3||style===6||style===1||style===7&&rand()<.5
 let w=business?6.7:5.82+rand()*.95,H=upper?5.82:3.18+rand()*.27
 function sign(x,y,z,W,D,main,sub,bg,fg){
  const el=document.createElement('canvas');el.width=1152;el.height=256
  const g=el.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,1152,256);g.strokeStyle=g.fillStyle=fg;g.lineWidth=6;g.strokeRect(10,10,1132,236)
  g.textAlign='center';g.font='bold 133px "Noto Sans Devanagari", Mangal, sans-serif';g.fillText(main,576,150,1090)
  g.font='bold 48px "Noto Sans Devanagari", Mangal, sans-serif';g.fillText(sub,576,218,1080)
  const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  const m=new T.MeshBasicMaterial({map:tex});m.color.setRGB(2.1,2.05,1.95)
  b(wood,x,y,z-.05,W+.07,D+.06,.087)
  const panel=new T.Mesh(new T.PlaneGeometry(W,D),m);panel.position.set(x,y,z);h.add(panel)
 }
 // Raised otla, layered corner borders and limewash.
 b(stone,0,.153,0,w+.27,.306,6.11)
 b(stone,0,.077,3.19,1.82,.154,.31)
 b(band,0,.302,0,w+.29,.058,6.16)
 b(wall,0,H/2,-.71,w,H,4.43)
 for(const [y,t,m] of [[.51,.4,band],[.76,.054,lime],[.836,.048,band],[H-.134,.21,band],[H-.29,.048,lime]])b(m,0,y,-.71,w+.05,t,4.48)
 for(let side of [-1,1])for(let z of [-2.9,1.48])b(band,side*(w/2-.056),H/2,z,.18,H,.18)
 function win(x,y,z,r=0,on=true){
  const f=group(h,x,y,z);f.rotation.y=r
  const q=(m,u,v,t,a,b,d)=>box(f,m,u,v,t,a,b,d)
  q(lime,0,0,.033,1.52,1.53,.08);q(wood,0,0,.08,1.36,1.36,.08)
  q(on?glass:shade,0,0,.133,1.2,1.19,.037)
  for(let i=-3;i<=3;i++)q(iron,i*.156,0,.182,i?.018:.064,1.25,.039)
  for(let j of [-.31,.31])q(iron,0,j,.185,1.21,.021,.033)
  q(band,0,-.763,.109,1.65,.108,.26);q(band,0,.845,.164,1.75,.1,.39)
 }
 for(let s of [-1,1]){
  win(s*w/2,1.69,-.66,s*pi/2,rand()>.48)
  if(!stall)win(s*2.06,1.71,1.51,0,rand()>.28)
  if(upper)win(1.84*s,4.33,1.51,0,rand()>.36)
 }
 if(!stall){
  b(lime,0,1.476,1.556,1.61,2.29,.105);b(wood,0,1.435,1.641,1.43,2.22,.092)
  b(shade,0,1.435,1.703,1.23,2.16,.044)
  for(let i of [-1,1]){
   b(band,i*.311,1.423,1.744,.597,2.134,.05)
   for(let j=0;j<3;j++){
    b(wood,i*.311,.777+j*.63,1.781,.483,.535,.042)
    b(band,i*.311,.777+j*.63,1.81,.421,.475,.029)
   }
   b(brass,i*.102,1.365,1.844,.038,.215,.066)
  }
  for(let i=-8;i<=8;i++){
   let y=2.58-.09*Math.cos(i*pi*.25)
   c(i%2===0?0xffa810:0xe34710,i*.091,y,1.855,.059,.053,.087,7,0,0,pi/2)
   if(i%2===0)c(0x599429,i*.091,y-.118,1.849,.046,.002,.18,5)
  }
 }
 const pc=flat||business?band:wood
 for(let x of [-w*.454,-1.13,1.13,w*.454]){
  const a=stall&&Math.abs(x)<1.2
  if(a)continue
  b(pc,x,1.529,2.833,.154,2.409,.164)
  for(let [y,W,t,m] of [[.49,.29,.32,band],[.683,.32,.078,lime],[.78,.22,.146,pc],[2.43,.244,.14,lime],[2.544,.34,.102,pc],[2.66,.481,.163,band]])b(m,x,y,2.833,W,t,W)
  if(!business)for(let s of [-1,1])b(wood,x+s*.23,2.434,2.823,.085,.604,.12,0,0,-s*.81)
 }
 b(wood,0,2.78,2.84,w+.234,.217,.23)
 b(flat?band:tile,0,2.973,2.226,w+.385,.136,1.961,.158)
 for(let k=-16;k<=16;k++)c(flat?lime:tile,k*(w+.244)/32,3.048,2.226,.051,.051,2.01,7,pi/2+.158)
 if(flat){
  b(lime,0,H,-.7,w+.4,.183,4.98)
  for(let j of [-1,1]){
   b(wall,0,H+.32,-.7+j*2.2,w,.53,.154)
   b(band,0,H+.618,-.7+j*2.2,w+.096,.087,.214)
   b(wall,j*(w/2-.073),H+.31,-.7,.152,.54,4.4)
  }
  // Black rooftop water tank with moulded rings.
  let x=w*.29;c(iron,x,H+.63,-1,.581,.565,1.18,20)
  for(let j=0;j<5;j++)c(shade,x,H+.244+j*.211,-1,.595,.595,.041,20)
  c(iron,x,H+1.28,-1,.32,.566,.15,20);c(shade,x,H+1.39,-1,.326,.326,.094,20)
 }else{
  let rise=1.02+rand()*.44,base=2.54,rr=Math.atan(rise/base),span=Math.hypot(rise,base)
  for(let j=0;j<18;j++)b(wall,0,H+rise*(j+.5)/18,-.7,w,rise/18,4.41*(1-j/18))
  for(let s of [-1,1]){
   let g=group(h,0,H+rise*.5,-.7+s*base*.5);g.rotation.x=s*rr
   box(g,tile,0,0,0,w+.55,.15,span)
   box(g,wood,0,-.08,s*(span/2-.046),w+.57,.15,.101)
   for(let j=-17;j<=17;j++)cyl(g,tile,j*(w+.4)/34,.081,0,.074,.074,span+.023,7,pi/2)
   for(let i=-3;i<=3;i++)box(g,tile,0,.081,span*i/7,w+.53,.039,.061)
  }
  c(tile,0,H+rise+.09,-.7,.143,.143,w+.59,10,0,0,pi/2)
 }
 if(upper){
  b(lime,0,3.224,2.239,w+.147,.124,1.771)
  for(let i=-15;i<=15;i++)b(iron,w*i/30,3.735,3,.036,.88,.039)
  for(let y of [3.49,4.138])b(iron,0,y,3,w+.04,.048,.053)
  if(!business)for(let k=0;k<3;k++){
   let x=-1.85+k*.86,m=[0xf3541e,0x158c77,0xca2461][k]
   for(let j=-4;j<=4;j++)b(m,x+j*.083,3.646,3.052+.023*Math.cos(j*pi),.087,1.064,.029)
   for(let y of [3.18,3.234,4.14])b(0xfac45a,x,y,3.105,.743,.024,.013)
  }
 }
 if(business){
  const title=['काका चहा','श्री गणेश किराणा','ग्रामपंचायत खाकटा','ग्राम सहकारी बँक'][style]
  sign(0,3.15,3.28,style===0?3.64:4.68,.934,title,['गरम चहा  •  पोहे  •  भजी','धान्य  •  साखर  •  तेल','ग्रामपंचायत कार्यालय','खाकटा शाखा'][style],['#9c170e','#163d31','#073869','#0a3374'][style],'#fff0af')
  lit(h,0,3.71,4.6,0xffe1ae,3.3,3.5)
 }
 if(stall){
  b(shade,0,1.486,1.601,5.57,2.27,.157)
  for(let j=0;j<3;j++){
   b(wood,0,1.17+j*.44,1.85,5.39,.066,.395)
   for(let k=-11;k<=11;k++){
    let y=1.19+j*.44,x=.221*k,h=.156+rand()*.217
    b(pick([0xec8321,0xf5bc2f,0xc93712,0x217656,0xffe2a9]),x,y+h/2,1.816,.186,h,.189)
    b(lime,x,y+h*.46,1.915,.132,.064,.012)
   }
  }
  b(wood,0,.714,2.534,4.93,.755,.636);b(iron,0,1.129,2.534,5.071,.102,.754)
  b(band,0,.723,2.861,4.769,.616,.046)
  if(style===0){
   for(let x of [-1.79,-1.282]){
    c(iron,x,1.364,2.47,.205,.211,.367,14);c(brass,x,1.589,2.47,.066,.227,.104,14);c(wood,x,1.674,2.47,.044,.046,.084,9)
    c(iron,x+.212,1.397,2.47,.036,.075,.281,8,0,0,-.59)
   }
   for(let i=0;i<8;i++)c(lime,-.47+.127*i,1.257,2.73,.052,.036,.15,10)
  }
  for(let x of [1.115,1.503,1.878]){
   c(0xa95921,x,1.411,2.58,.169,.158,.449,14);c(brass,x,1.656,2.58,.179,.178,.052,14)
   b(lime,x,1.431,2.747,.185,.11,.014)
  }
 }
 if(!business&&rand()<.75){
  let x=pick([-1,1])*2.34
  c(band,x,.532,2.5,.237,.195,.393,8);c(lime,x,.737,2.5,.269,.266,.069,8)
  for(let j=0;j<15;j++)c(pick([0x537e31,0x82a241,0x226432]),x,.821,2.5,.011,.065,.303+rand()*.23,5,rand()-.5,0,rand()*1.9-.95)
 }
 b(iron,0,2.747,2.179,.091,.354,.091)
 c(fire,0,2.498,2.179,.087,.103,.151,10)
 lit(h,0,2.386,2.38,0xffb659,stall?8.1:3.4,4.62)
 return h
}

// Vehicle axes follow the local +Z route direction. The cart has a loose yoke.
const autoSlots=[];
const {autoRickshaw,motorcycle,bullCart,cow}=(()=>{
 const PI=Math.PI,Q=PI/2,V=(...xyz)=>new T.Vector3(...xyz),sides=[-1,1]
 const tyre=mat(0x181619,.91),canvas=mat(0x252329),iron=mat(0x43434a,.49),chrome=mat(0xbebdb9,.19),glass=mat(0x324356,.12),gold=mat(0xffae12,.29),black=mat(0x24242a,.36),red=mat(0x982119,.22),ruby=glow(0xfe3319,.58),amber=glow(0xff8e10,.58)
 const sphere=new T.SphereGeometry(1,12,9)
 function body(x,z,angle){
  const p=group(scene,x,0,z);p.rotation.y=angle
  function oval(m,x,y,z,w,h,d,rx=0,ry=0,rz=0){const a=mesh(p,sphere,m,x,y,z,rx,ry,rz);a.scale.set(w/2,h/2,d/2);return a}
  function beam(m,start,end,r,r2=r){
   const v=V(...end).sub(V(...start)),c=v.clone().multiplyScalar(.5).add(V(...start))
   const a=cyl(p,m,c.x,c.y,c.z,r2,r,v.length(),8)
   a.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());return a
  }
  function rim(m,x,y,z,r,tube){return mesh(p,new T.TorusGeometry(r,tube,8,28),m,x,y,z,0,Q,0)}
  function hub(m,x,y,z,r,w){return cyl(p,m,x,y,z,r,r,w,18,0,0,Q)}
  function lamp(m,x,y,z,r){cyl(p,chrome,x,y,z,r,r,.05,18,Q);cyl(p,m,x,y,z+.032,r*.84,r*.84,.02,18,Q)}
  const B=(...v)=>box(p,...v)
  return {p,oval,beam,rim,hub,lamp,B}
 }
 function autoRickshaw(x,z,angle=0){
  const p=group(scene,x,0,z);p.rotation.y=angle;autoSlots.push(p);return p;
 }
 function motorcycle(x,z,angle=0,red){
  const {p,oval,beam,rim,hub,lamp,B}=body(x,z,angle)
  for(let k of [-.661,.661]){
   rim(tyre,0,.322,k,.269,.054)
   rim(chrome,0,.322,k,.232,.016)
   hub(chrome,0,.322,k,.099,.141);hub(iron,0,.322,k,.064,.174)
   for(let i=0;i<20;i++){
    let a=i*PI/10
    beam(chrome,[.038*(i%2?1:-1),.322,k],[0,.322+.232*Math.cos(a),k+.232*Math.sin(a)],.0034)
   }
   for(let j=-6;j<=6;j++){
    let a=j*.185
    B(k>0?red:chrome,0,.322+.345*Math.cos(a),k+.345*Math.sin(a),.144,.017,.071,a)
   }
  }
  oval(red,0,.794,.182,.422,.329,.637,.091)
  oval(tyre,0,.809,-.423,.382,.168,1.02,-.048)
  B(tyre,0,.791,-.392,.325,.104,.892)
  B(red,0,.575,-.222,.326,.265,.344)
  hub(iron,0,.362,-.016,.141,.39)
  for(let i=0;i<7;i++)B(i%2?iron:chrome,0,.466+.036*i,.136,.26,.033,.196,.19)
  cyl(p,chrome,0,.949,.199,.052,.055,.03,16)
  lamp(glow(0xffe6bc,1.4),0,.889,.616,.126)
  oval(black,0,.898,.529,.254,.241,.224)
  B(ruby,0,.704,-.928,.166,.09,.084)
  B(0xddd7c5,0,.594,-.942,.195,.099,.03)
  for(let s of sides){
   beam(chrome,[s*.081,.308,.661],[s*.081,1.022,.426],.022)
   beam(iron,[s*.081,.297,.661],[s*.081,.57,.575],.036)
   beam(chrome,[s*.099,.34,-.661],[s*.099,.721,-.448],.035)
   beam(iron,[s*.096,.325,-.661],[s*.096,.334,0],.033)
   beam(iron,[s*.088,.338,0],[s*.088,.829,.481],.026)
   beam(iron,[s*.096,.414,.015],[s*.096,.746,-.403],.021)
   beam(chrome,[0,.982,.431],[s*.259,1.088,.287],.015)
   beam(tyre,[s*.246,1.089,.284],[s*.386,1.087,.249],.023)
   beam(chrome,[s*.237,1.078,.291],[s*.327,1.294,.338],.009)
   oval(chrome,s*.327,1.294,.338,.123,.123,.056)
   lamp(amber,s*.163,.829,.55,.042)
   oval(chrome,s*.174,.364,-.004,.116,.231,.243)
   oval(0xe4c379,s*.203,.798,.183,.009,.069,.193)
   B(tyre,s*.194,.276,-.171,.177,.046,.059)
   beam(chrome,[s*.128,.39,.141],[s*.179,.246,-.301],.023)
   beam(chrome,[s*.179,.246,-.301],[s*.179,.311,-.927],.048)
  }
  beam(iron,[-.122,.325,-.169],[-.282,.017,-.263],.018)
  return p
 }
 function bullCart(x,z,angle=0){
  const {p,rim,hub,beam,B}=body(x,z,angle)
  const oak=finish('wood',0x9b5931),pine=finish('wood',0xc4894b),green=finish('wood',0x196a63)
  for(let j=0;j<12;j++)B(j%3?oak:pine,0,.81,-2.061+.19*j,1.483,.081,.181)
  B(iron,0,.657,-.918,1.827,.107,.107)
  for(let s of sides){
   rim(iron,s*.857,.668,-.918,.635,.036)
   rim(green,s*.857,.668,-.918,.594,.051)
   hub(oak,s*.841,.668,-.918,.123,.232)
   hub(iron,s*.949,.668,-.918,.082,.064)
   for(let j=0;j<8;j++)B(j%2?pine:green,s*.857,.668,-.918,.046,.042,1.164,j*PI/8)
   for(let j=0;j<6;j++)B(oak,s*.721,1.131,-2.087+.438*j,.054,.771,.053)
   for(let j=0;j<3;j++)B(j%2?green:pine,s*.718,.943+j*.225,-1.004,.067,.076,2.339)
   beam(oak,[s*.546,.726,-2.109],[s*.054,1.203,1.937],.065)
  }
  beam(green,[-.984,1.268,1.937],[.984,1.268,1.937],.052)
  for(let j=0;j<7;j++)cyl(p,0xc79858,0,1.141+j*.027,1.921,.104,.104,.022,10)
  return p
 }
 function cow(x,z,angle=0,white=true){
  cowSpots.push({x,z,angle,kind:white?'Cow':'Brown'});
  // These animals will be added to the live scene after static geometry batching.
 }

 return {autoRickshaw,motorcycle,bullCart,cow}
})();

const houseDoors=[];const villagePower={poles:0,spans:0,houses:0,ends:[],relocated:null};
function plot(x,z,angle,style){
 if(x===-38&&z===-62){x=-51;z=-61;angle=0}
 if(x===-20&&z===-57){x=-17;z=-70;angle=0}
 if(x===-23&&z===-23||x===-18&&z===-7||x===38&&z===5||roadNear(x,z,3.25))return
 home(x,z,angle,style);sites.push([x,z,style]);block(x,z,angle%PI?6.08:7.36,angle%PI?7.36:6.08);
 if(style>=4)houseDoors.push({x,z,angle,door:[x+Math.sin(angle)*4.5,z+Math.cos(angle)*4.5]});}
for(let s of [-1,1]){
 let n=0
 for(let z of [10,1,-24,-41,-62]){
 if(z===-6)z=-6.95
 let style=z===1?(s<0?0:1):z===-24?(s<0?2:3):4+((n+(s+1))%5)
 if(!(s===-1&&(z===-24||z===-34)))plot(s*(style<4?7.7:9.4),z,-s*PI/2,style);n++}
 for(let z of [-23,-41])plot(s*23,z,s*PI/2,4+Math.floor(rng()*5))
 for(let z of [5,-62])plot(s*38,z,-s*PI/2,pick([4,5,6,7,8]))
 plot(s*18,-7,PI,4);plot(s*20,-57,0,6)}
for(let a of [-1,1]){
 for(let [u,v,r] of [[18,39,0],[46,40,0],[74,38,0],[84,9,0],[50,-91,PI],[16,-92,PI],[77,-91,PI],[82,-62,PI],[70,-40,PI],[86,-40,PI ]])if(!(a<0&&v>=38))plot(a*u,v,r,4+Math.abs(u+v)%5)
 for(let [u,v,w,d] of [[77,27,22,9],[44,-84,17,8],[74,-82,20,8],[17,-86,17,8],[78,-4,22,9],[45,29,17,10],[81,-32,21,5]]){
 if(a===1&&u===45)continue;fields.push([a*u,v,w,d])
 for(let j=0;j<w;j++){let X=a*u+j-w/2;box(scene,0x71902a,X,.03,v,.55,.12,d);grow(X,v,d,0x80952b)}}
 for(let v of [-96,-86,-66,-56,-42,-26,-4,8,25,43])treeSpots.push([a*91,v])
}

for(let z of [3.7,-21,-39,-68])pennants(-5,3.92,z,5,4.3,z-1.9,26)

autoRickshaw(2.19,.95,-.13);block(2.19,.95,1.64,2.85)


autoRickshaw(-27,-22,2.8);block(-27,-22,1.68,2.94)
// V18: replaced static cart with live cart.
for(let [x,z] of [[-3,-33],[16,-47],[38,-22],[41,-28],[-42,14],[-23,-67]]){
 cow(x,z,.45,rng()>.3);block(x,z,1.45,2.24)}
// Hemadpanti-inspired shrine and lamp pillars.
{
 let p=group(scene,-31,0,-60),wall=finish('mortar',0xffc87e),trim=finish('mortar',0xbb481e)
 block(-31,-60,9.6,9.7)
 for(let i=0;i<4;i++)box(p,finish('block',0x696061),0,.12+i*.21,0,9.4-i*.47,.22,9.4-i*.47)
 box(p,wall,0,2.61,-.64,6.4,3.53,5.22)
 box(p,0x3c1b18,0,2.19,2,2.1,2.76,.18);box(p,glow(0xff9528,1.4),0,2.25,2.11,1.37,2.37,.05)
 for(let x of [-3,-1.36,1.36,3]){
 cyl(p,trim,x,2.52,3.36,.19,.24,3.4,8)
 for(let y of [1,1.52,3.62,3.94])cyl(p,wall,x,y,3.36,.32,.32,.17,8)}
 for(let j=0;j<3;j++)box(p,j===1?trim:wall,0,4.14+j*.18,0,7.8-j*.28,.2,7.9-j*.28)
 for(let j=0;j<10;j++){
 let r=3.18-j*.275; cyl(p,j%2?wall:trim,0,4.92+j*.56,-.4,r-.32,r,.6,8)
 for(let i=0;i<12;i++){let a=i*PI/6;cyl(p,wall,Math.sin(a)*r,4.87+j*.56,Math.cos(a)*r-.4,.095,.24,.6,6)}}
 cyl(p,0xfdb32e,0,10.67,-.4,.04,.68,1.33,10);cyl(p,timber,0,11.91,-.4,.037,.045,2)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,12.86,-.4,0,11.92,-.4,2,12.41,-.48],3));g.computeVertexNormals()
 let m=glow(0xff5d13,.65);m.side=T.DoubleSide;mesh(p,g,m,0,0,0)
 for(let s of [-1,1]){lit(p,s*2,2,4,0xff9034,5,7);lit(p,s*2,5.2,3.2,0xff9934,6,8)}
 banner(p,'श्री गणेश मंदिर',0,4.21,4.01,3.24,.57)
}
// Countryside
for(let s of [-1,1])for(let [x,z,w,d] of [[47,-32,20,27],[50,-60,14,16],[19,6,12,15],[17,-33,7,20],[48,3,9,19],[17,25,20,7]]){
 if(s<0&&[47,19].includes(x)||s===1&&x===48)continue;if(s===1&&x===17&&z===-33)d=8;fields.push([x*s,z,w,d]);box(scene,0x704521,x*s,-.044,z,w,.038,d)
 for(let i=0;i<w*2;i++){
 let u=x*s-w*.5+i*.5,green=pick([0x859a26,0x909d29,0x596e1e,0xb4ab35])
 box(scene,green,u,.035,z,.32,.14,d-.12)
 grow(u,z,d,green)}
 for(let i of [-1,1]){for(let j=0;j<=d;j+=3)cyl(scene,timber,x*s+i*w*.5,.45,z-d/2+j,.048,.069,.98)
 for(let y of [.31,.77])box(scene,timber,x*s+i*w*.5,y,z,.03,.043,d)}}
// Market carts
for(let [x,z] of [[7,-9.25],[-7,-9.25],[11,-10],[-27,-46],[21,-18]]){
 let p=group(scene,x,0,z);block(x,z,2.86,1.48)
 box(p,timber,0,.8,0,2.7,.22,1.31)
 for(let s of [-1,1])for(let u of [-1,1])cyl(p,timber,s*1.25,1.15,u*.57,.035,.055,2.46)
 for(let i=0;i<13;i++)box(p,i%2?0xffdca1:0xb52216,i*.229-1.375,2.44,0,.23,.12,1.8,.08)
 for(let i=0;i<3;i++){
 box(p,earth,i*.84-.84,.93,0,.82,.14,1.12)
 for(let j=0;j<23;j++)cyl(p,[0xe03418,0xfc9a17,0x739724][i],i*.84-1.15+(j%4)*.2,1.061+rng()*.051,Math.floor(j/4)*.17-.42,.063,.08,.146,7)}
 lit(p,0,2,0,0xffc86f,4,4);box(p,sunshine,0,2.27,0,.74,.04,.07)}
for(let [x,z] of [[-44,7],[17,-46],[-48,-70],[14,-63],[-14,-35]]){
 let p=group(scene,x,0,z);block(x,z,3.8,3.8)
 cyl(p,0x142832,0,.49,0,1.47,1.47,.04,24)
 for(let i=0;i<22;i++){let a=i*PI/11;box(p,finish('block',0x837364),1.61*Math.sin(a),.42,1.61*Math.cos(a),.45,.9,.34,0,a)}
 for(let s of [-1,1])cyl(p,timber,s*1.51,1.29,0,.089,.11,2.67)
 cyl(p,timber,0,2.5,0,.104,.104,3.4,10,0,0,PI/2);cyl(p,0xc1a56d,0,1.68,0,.016,.016,1.67)}
// Khakata gram panchayat compound. Local +Z faces the main road.
// House front faces south, towards the crossroad.
const HX=74,HZ=-23,porch=.68,grill=0x201f24
function ironGate(g,a,b,base,top){
 let w=b-a,c=(a+b)/2
 for(let x of [a,b])box(g,grill,x,(base+top)/2,0,.047,top-base,.055)
 for(let y of [base,top])box(g,grill,c,y,0,w,.051,.056)
 for(let y=base+.09;y<top-.025;y+=.088)box(g,grill,c,y,-.006,w,.010,.016)
 for(let x=a+.32;x<b-.12;x+=.32)box(g,grill,x,(base+top)/2,0,.012,top-base,.012)
}
{
 const p=group(scene,HX,0,HZ),B=(m,...a)=>box(p,m,...a),C=(m,...a)=>cyl(p,m,...a)
 const ivory=0xfffaf1,slate=0x35363c,stone=0xada497,shade=0x80766d,coffee=0x532e24,wood=finish('wood',0x793222),dark=0x14171c
 B(earth,0,-.055,1,18,.10,11)
 B(ivory,0,.32,-3.6,12,.64,7.2)
 B(0xc1b5a5,0,.65,-3.58,12,.06,7.16)
 B(ivory,-3.8,2.59,-3.62,4.4,4.47,7.16)
 B(ivory,4.07,2.47,-3.63,3.86,4.38,7.1)
 B(0xc6b59a,.27,2.43,-5.2,3.77,3.6,4)
 B(0xf3ecd9,.22,4.215,-1.69,3.85,.18,3.58)
 B(ivory,0,4.49,-3.63,12,.39,7.17)
 B(slate,-3.83,4.875,-3.61,4.4,.09,7.24)
 block(HX,HZ-3.59,12,7.2)
 block(HX+4.1,HZ+.57,4.01,1.15)
 block(HX-3.95,HZ+.47,3.92,.93)
 function windowAt(x,y,z,w,h){
 B(slate,x,y,z,w,h,.14);B(dark,x,y,z+.08,w-.21,h-.22,.028)
 B(0x435451,x+.09,y,z+.10,w*.48,h-.26,.022)
 for(let j=-4;j<=4;j++)B(grill,x+j*w*.078,y,z+.123,.016,h-.19,.018)
 for(let j=-5;j<=5;j++)B(grill,x,y+j*h*.071,z+.13,w-.18,.015,.02)}
 for(let x of [-4.65,-2.47]){
 windowAt(x,2.58,0,1.17,1.35)
 for(let a of [-.22,0,.22])B(ivory,x+a,4.1,.024,.101,1.77,.176)}
 windowAt(-.43,2.25,-3.16,1.02,1.04)
 B(dark,1.28,1.87,-3.146,1.10,2.4,.11)
 B(0x2c1812,1.28,1.86,-3.056,.9,2.30,.01)
 for(let x of [.79,1.77])B(coffee,x,1.84,-3.01,.081,2.32,.15)
 B(0x282426,3.78,3.91,-.06,.42,.35,.08)
 // Garage shutter and sheet-metal sun shade
 B(coffee,4.05,1.92,0,2.33,2.5,.14)
 for(let i=0;i<35;i++)B(i%2?0xe9dfd2:0xe0d7cc,4.05,.84+.061*i,.112,2.17,.058,.055,.13)
 B(slate,4.05,3.059,.102,2.46,.365,.33)
 for(let x of [2.97,5.36]){C(coffee,x,1.67,1.39,.024,.026,3.38);block(HX+x,HZ+1.39,.08,.08)}
 for(let j=0;j<34;j++)B(0x694036,2.49+j*.096,3.31,.718,.099,.021,1.61,.049,0,j%2?.15:-.15)
 B(ivory,4.17,.32,.52,4.03,.63,1.19)
 B(stone,4.17,.647,.52,4.03,.044,1.19)
 B(dark,4.27,.24,1.14,1.94,.43,.045)
 B(0x824738,4.27,.154,1.49,1.76,.31,.68)
 // Perforated fascia and terrace
 B(ivory,2.02,4.56,.22,8.22,.13,.91)
 B(slate,2.02,4.165,.22,8.22,.16,.91)
 let prev=-2.09
 for(let x of [-1.26,-.77,-.28,.21,.70,3.79,4.28,4.77,5.26,6.30]){
 let edge=x-.17
 B(slate,(prev+edge)/2,4.37,.22,edge-prev,.25,.91)
 if(x<6){for(let a of [-.139,.139])B(ivory,x+a,4.37,.633,.055,.25,.12)
 B(ivory,x,4.27,.633,.34,.05,.12)}
 prev=x+.17}
 for(let i=0;i<=6;i++)for(let d of [0,.096])B(grill,-2.04+i*1.32+d,4.93,-.13,.026,.58,.032)
 for(let y of [4.72,4.95,5.19]){
 B(grill,1.96,y,-.13,8.045,.03,.032)
 for(let x of [-2.04,5.98])B(grill,x,y,-3.65,.025,.033,7.05)}
 C(grill,-.99,5.5,-.29,.018,.02,1.96)
 for(let j=0;j<20;j++)B(0x0652cb,-1-j*.024,6.24-.014*j,-.29+.066*Math.sin(j*.31),.027,.31,.019)
 for(let x of [-1.1,-.05,1.18,2.68,4.05,5.13])C(glow(0xffdb99,6),x,4.079,.42,.059,.05,.018,14)
 for(let x of [-.52,1.52,4.12])lit(p,x,3.96,.54,0xffc77f,3.6,4)
 lit(p,.43,3.59,-1.74,0xffc580,4.7,4)
 lit(p,1.63,2.38,1,0xffd8a8,1.5,3.6)
 // Fixed panels leaving the pedestrian gate on the right
 for(let [a,b] of [[-1.58,-.46],[-.46,.79],[1.82,2.14]]){
 ironGate(p,a,b,.7,4.08)
 for(let y of [1.68,2.42])B(grill,(a+b)/2,y,.008,b-a,.052,.05)}
 ironGate(p,.79,1.82,2.68,4.08)
 B(0x757a80,2.57,2.32,.031,.37,.32,.16)
 for(let j=0;j<14;j++)rod3(p,grill,2.49+.092*Math.sin(j*.65),2.14+j*.138,.045,2.49+.092*Math.sin((j+1)*.65),2.14+(j+1)*.138,.045,.006)
 B(slate,2.32,1.835,.039,.134,.215,.093)
 C(glow(0xffbd52,2.8),2.32,1.828,.109,.046,.046,.033,18,PI/2)
 for(let j=0;j<5;j++)B(stone,1.31,.067*(5-j),.148+j*.259,1.14,.134*(5-j),.265)
 B(stone,-.56,.298,1.34,2.55,.087,2.785,.245)
 for(let x of [-1.86,.747])B(ivory,x,.337,1.34,.097,.13,2.788,.245)
 B(ivory,-3.97,.17,.897,3.92,.34,.122)
 B(0x50371b,-3.97,.25,.465,3.9,.088,.73)
 function bush(x,z,y,s){
 for(let j=0;j<17;j++){let t=j*2.4,h=s*(.23+.016*j),u=x+Math.sin(t)*s*.21,v=z+Math.cos(t)*s*.21
 rod3(p,0x3b6420,x,y,z,u,y+h,v,.007)
 let leaf=mesh(p,new T.SphereGeometry(1,6,4),j%2?0x417528:0x70a42b,u,y+h,v,.34,t,.76);leaf.scale.set(.042*s,.131*s,.037*s)}}
 for(let i=0;i<8;i++)bush(-5.8+i*.48,.53,.29,.61+.4*Math.cos(i))
 for(let x of [-1.34,1.98]){C(0xb74b23,x,.83,-.22,.14,.098,.29,12);bush(x,-.22,.963,.86)}
 // Parked scooter seen through the grille
 for(let z of [-1,-2.14])C(dark,-.26,.907,z,.224,.224,.126,22,0,0,PI/2)
 B(0x283c43,-.26,1.21,-1.22,.51,.42,.79);B(dark,-.26,1.465,-1.29,.52,.105,.92)
 B(0xaa1c13,-.26,1.31,-.816,.292,.107,.036);B(ivory,-.26,1.16,-.814,.219,.09,.031)
 B(slate,-.26,1.32,-2.07,.442,.66,.155);B(dark,-.26,1.68,-2,.762,.069,.097)
 for(let s of [-1,1])rod3(p,grill,-.26+s*.255,1.67,-2,-.26+s*.373,1.937,-2,.014)
 point(HX+1,HZ+1,'Home')
}

// User-supplied original models: Snkr_ankhiya (Dr Bhimrao Ambedkar) and designimationstudio01 (Shivaji statue).
