(async()=>{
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
const kh34Forced=['low','recovery'].includes(kh34Request),kh34Attrs={antialias:false,alpha:false,preserveDrawingBuffer:false};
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
const kh24HDR=!kh23Phone&&!kh34Forced&&!kh34Caveat&&kh34FloatTarget(),kh23Safe=kh23Phone||kh34Forced||!kh24HDR;
let kh34Recovering=false,kh34BootTimer;
function kh34RetryBoot(reason){
 if(!gl||kh23Phone||kh34Forced||kh34Recovering)return kh34Recovering;
 kh34Recovering=true;clearTimeout(kh34BootTimer);window.freeze=true;
 const u=new URL(location.href);u.searchParams.set('graphics','recovery');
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
window.kh24Graphics={webgl2:!!gl,hdr:kh24HDR,safe:kh23Safe,phone:kh23Phone,compatibility:kh34Caveat,request:kh34Request,profile:kh24HDR?'Auto':kh34Forced||kh23Phone||kh34Caveat?'Low (SDR)':'Auto (SDR)'};
if(!gl){window.kh24BootError='NO_WEBGL2';throw Error('WebGL 2 unavailable. Try an updated system browser with WebGL 2 enabled instead of opening the game inside another app.');}
if(!kh24HDR)document.querySelector('#kh24Profile').textContent='SDR graphics available';
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();
 if(window.ready&&window.kh25GraphicsLost)window.kh25GraphicsLost();
 else if(!kh34RetryBoot('Graphics connection lost during startup.')){window.freeze=true;window.kh24ShowError?.('Graphics connection lost during startup. Close other tabs and reload.');}
});
canvas.addEventListener('webglcontextrestored',()=>{if(window.ready)requestAnimationFrame(()=>window.kh25GraphicsRestored?.());});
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
 v11Loading(p,label,hint);
 if(p===98&&!kh34Forced&&!kh23Phone)kh34BootTimer=setTimeout(()=>{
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
const importedStatues={"ambedkar":window.KHAssets["landmarks/ambedkar"],"shivaji":window.KHAssets["landmarks/shivaji"]};
const unpackImport=(v,Type)=>{const a=atob(v),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new Type(b.buffer)};
function importGeometry(a){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(unpackImport(a.p,Float32Array),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackImport(a.n,Int16Array),v=>v/32767),3));
 if(a.uv)g.setAttribute('uv',new T.BufferAttribute(unpackImport(a.uv,Float32Array),2));
 if(a.c)g.setAttribute('color',new T.BufferAttribute(unpackImport(a.c,Uint8Array),3,true));
 g.setIndex(new T.BufferAttribute(unpackImport(a.i,a.large?Uint32Array:Uint16Array),1));
 return g;
}
function exactStatue(key,p,m){let g=importGeometry(importedStatues[key]),q=mesh(p,g,m,0,0,0);q.userData.sourceModel=key;delete importedStatues[key];return q;}

// Chhatrapati Shivaji Maharaj Chowk, Khakata.
{
 const pl=group(scene,0,0,-14),p=group(pl,0,2.79,0),bronze=mat(0x666a69,.38,5),shadow=mat(0x454b4a,.40,5),gold=mat(0x84887f,.35,5),shine=mat(0xffc563,.38,0,.06),iron=0x26201e,red=0xb56338,base=finish('block',0xba9371),orange=glow(0xff710a,.22)
 p.rotation.y=.63
 const sphere=new T.SphereGeometry(1,14,10),bead=new T.IcosahedronGeometry(1,0)
 function egg(o,m,x,y,z,a,b=a,c=a,rx=0,ry=0,rz=0){let q=mesh(o,a<.045?bead:sphere,m,x,y,z,rx,ry,rz);q.scale.set(a,b,c);return q}
 const E=(...a)=>egg(p,...a)
 function line(m,r,...points){
 let curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 mesh(p,new T.TubeGeometry(curve,points.length*3,r,7,false),m,0,0,0);return curve}
 // Loft sections with independent lateral width and depth.
 function body(m,...rows){
 let pos=[],ix=[],n=22
 for(let [j,[y,z,a,b,x=0]] of rows.entries())for(let i=0;i<n;i++){
 let t=2*PI*i/n,h=n*j+i,k=n*j+(i+1)%n
 pos.push(x+a*Math.sin(t),y,z+b*Math.cos(t))
 if(j)ix.push(h-n,h,k-n,h,k,k-n)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(p,geo,m,0,0,0)}
 function limb(a,b,r,R,m=bronze){
 let start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),q=start.clone().lerp(end,.5)
 let d=cyl(p,m,q.x,q.y,q.z,R,r,v.length(),11)
 d.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 E(m,...a,r,r,r);E(m,...b,R,R,R)}
 // Circular garden, wrought-iron perimeter and saffron standards.
 for(let [h,a,b,m] of [[.11,3.47,.18,iron],[.238,3.46,.075,0xaca397],[.30,3.26,.06,red],[.349,3.21,.048,0xd7be98]])cyl(pl,m,0,h,0,a,a,b,72)
 for(let i=0;i<72;i++){
 let t=i*PI/36,g=group(pl,0,0,0);g.rotation.y=t
 box(g,i%2?0xdfb77d:iron,0,.138,3.468,.304,.205,.048)
 if(i%18<2||i%18>16)continue
 box(g,red,0,.431,2.93,.266,.15,.56)
 egg(g,i%2?0x337427:0x435d1b,0,.584,2.94,.21,.175,.255)
 for(let j=0;j<3;j++)egg(g,j===1?orange:shine,.081*(j-1),.75-.053*(j%2),2.92+.105*Math.sin(i*j+i),.04)
 cyl(g,iron,0,.748,3.26,.014,.019,.81,6)
 egg(g,gold,0,1.18,3.26,.036)
 if(i%18!==16)for(let y of [.61,1.125])box(g,iron,.142,y,3.254,.291,.027,.025,0,.043,0)
 if(i%18===6||i%18===12){
 cyl(g,iron,0,1.66,2.97,.021,.032,2.65)
 egg(g,shine,0,3.01,2.97,.044)
 let fabric=new T.PlaneGeometry(.87,.7,24,1),att=fabric.attributes.position
 for(let j=0;j<att.count;j++){
 let a=(j%25)/24,b=.33*(1-a)+.023
 att.setXYZ(j,-.862+a*.86,2.58+Math.sin(a*4)*.064+(j<25?1:-1)*(.393-b),2.97+.096*Math.sin(a*6))}
 fabric.computeVertexNormals()
 let silk=glow(0xff6208,.18);silk.side=T.DoubleSide;mesh(g,fabric,silk,0,0,0)}
 if(i%18===4||i%18===14){
 cyl(g,iron,0,1.15,3.19,.036,.062,1.66)
 cyl(g,iron,0,.624,3.19,.08,.14,.61)
 cyl(g,gold,0,1.943,3.19,.123,.068,.12)
 cyl(g,glow(0xffda89,2.7),0,2.14,3.19,.137,.096,.295,6)
 cyl(g,iron,0,2.36,3.19,.018,.19,.16,6)
 egg(g,gold,0,2.481,3.19,.041)
 lit(g,0,2.12,3.18,0xffcd7a,1.9,3)}
 }
 for(let j=0;j<4;j++){
 let g=group(pl,0,0,0);g.rotation.y=j*PI/2
 for(let i=0;i<3;i++)box(g,0xb97951,0,.079+.115*i,3.32-i*.187,1.03,.125,.201)
 banner(g,'छत्रपती शिवाजी महाराज',0,.848,1.315,2.35,.399,'#221b18','#ffc76b')
 for(let s of [-1,1])box(g,0xd9b589,s*.976,1.767,1.115,.193,1.22,.15)
 box(g,shadow,0,1.732,1.117,1.52,.781,.055)
 box(g,gold,0,1.732,1.155,1.415,.7,.023)
 box(g,0x492c1e,0,1.732,1.17,1.346,.63,.022)
 banner(g,'स्वराज्य',0,1.732,1.194,1.18,.46,'#45281b','#ffe2a3')
 lit(g,0,3.12,1.863,0xffdb99,4.4,4.4)
 }
 for(let [y,w,h,m] of [[.461,2.94,.17,iron],[.573,2.81,.061,gold],[.835,2.621,.47,iron],[1.104,2.76,.091,shadow],[1.19,2.41,.082,red],[1.761,2.2,1.114,base],[2.325,2.36,.073,gold],[2.401,2.45,.105,red],[2.517,2.64,.148,base],[2.614,2.73,.063,shadow],[2.722,3.15,.144,0x645245]])box(pl,m,0,y,0,w,h,w)
 lit(pl,-1.5,6,2.11,0xffc584,10,4.83)
 lit(pl,1.7,6,-1.85,0xffefbb,10,4.83)
 // Exact user-provided mounted Shivaji Maharaj statue, optimized mesh of the uploaded GLB.
 exactStatue('shivaji',p,mat(0x777b79,.38,5)); 

}

;
{
// North bank: basalt tiers, bathing steps, well, steamboat landings.
let seedW=18282
const r=()=>((seedW=Math.imul(seedW,1664525)+1013904223>>>0)/4294967296),
 rock=new T.DodecahedronGeometry(1,0),boulder=(x,y,z,w,h,d,c)=>{const b=mesh(scene,rock,c,x,y,z,r()*.24,r()*.55-.275,r()*.25);b.scale.set(w,h,d)},
 wood=finish('wood',0x6b3923),stone=finish('block',0x8f725b),iron=finish('metal',0x41372f)
for(let i=-64;i<=64;i++){
 const lean=Math.max(0,20-Math.abs(i-3)),high=2+lean*.74+Math.sin(i*.53)*1.8+r()*2.2
 const z=-116-28*Math.exp(-i*i/680)+Math.sin(i*.321)*2.6+Math.sin(i*.123)*2
 for(let j=0;j<3;j++){
 let y=high*(.16+.30*j)
 boulder(i,y,z-1-j*.7,2+r()*2,high*.42,3+r()*.9,[0x574e46,0x797061,0x534842,0x8d776b][Math.floor(r()*4)])
 }
 boulder(i,high*1.04,z-2,3,high*.18,3.3,0x42511d)
 for(let j=0;j<3;j++){
 const x=i+r()*2-1,d=z-5-r()*5
 cyl(scene,wood,x,high+1,d,.1,.18,5,6)
 boulder(x,high+3+r()*2,d,1.9,2.8,2.1,[0x30502c,0x596625,0x37511e][j])
 }
 if(Math.abs(i)>10)for(let j=0;j<3;j++){
 const zz=-105.7+.28*Math.cos(i*.53)
 boulder(i+r(),.08,zz-j*.4,r()+.12,r()*.69,r()+.3,j===0?0x646127:0x574d47)
 for(let n=0;n<3;n++)rod3(scene,0x8f8e34,i,.01,zz,i+.23*r(),.35+r()*.97,zz-r()*.48,.018)
 }}
for(let n=0;n<100;n++){
 let i=r()*2*PI,h=.14+r()*.72
 if(Math.abs(Math.cos(i))>.64)boulder(3.7+6.4*Math.cos(i),0,-135+3.7*Math.sin(i),1,h,1.2,0x584f42)
}
block(0,-126,130,40)
for(let j=0;j<6;j++){
 box(scene,j%2?0xae886b:stone,0,.315-j*.047,-105.25-j*.42,19,.68-j*.096,.427)
 box(scene,0xd0ba98,0,.627-j*.095,-105.446-j*.42,19,.04,.04)
}
for(let x of [-7.4,7.4]){
 const p=group(scene,x,0,-106.4)
 cyl(p,stone,0,.36,0,1.69,1.91,.75,8)
 for(let j=0;j<8;j++){
 let a=PI*j/4,u=Math.cos(a)*1.29,v=Math.sin(a)*1.29
 cyl(p,0xe8ceb0,u,2.1,v,.088,.142,2.85)
 for(let y of [1,3.38])cyl(p,brick,u,y,v,.19,.19,.27)
 }
 cyl(p,0xb75d3c,0,3.66,0,.39,2.04,.65,8)
 cyl(p,0xe0ad65,0,4.15,0,.03,.28,.64,8)
 cyl(p,glow(0xffbb46,3),0,3,0,.11,.09,.27)
 block(x,-106.36,3.3,3.1)
}
for(let x of [-1.3,1.3]){
 cyl(scene,wood,x,.65,-107.98,.073,.087,1.4)
 cyl(scene,0xfcaa54,x,1.28,-107.98,.079,.079,.065)
}
for(let j=0;j<9;j++)box(scene,wood,0,.204,-107.6-.18*j,2.4,.11,.172)
for(let x of [-4.8,4.8]){
 cyl(scene,wood,x,2.17,-105,.055,.07,4.38)
 cyl(scene,glow(0xffbd7d,2),x,4.35,-105,.095,.095,.23)
}
pennants(-4.8,4.31,-105,4.8,4.31,-105,21)
for(let i=0;i<5;i++){
 let x=-4.7+i*.38
 cyl(scene,0xb77928,x,.51,-106.4,.13,.25,.31,16)
 cyl(scene,0xe9a43b,x,.69,-106.4,.09,.11,.09,16)
 cyl(scene,0x4a311e,x,.74,-106.4,.072,.072,.01,16)
}
for(let x of [-10.6,-16.8])cyl(scene,wood,x,1.19,-105.13,.046,.069,2.5)
rod3(scene,iron,-10.6,2.4,-105.13,-16.8,2.4,-105.13,.018)
for(let j=0;j<6;j++)box(scene,[0xb33817,0xe59035,0xe8e5d3,0xef6b9a,0x349178,0x554395][j],-11.16-j*.98,1.75,-105.13,.91,1.34,.03,.04)
const p=group(scene,12,0,-96)
block(12,-96,2.64,2.64)
for(let j=0;j<5;j++)for(let i=0;i<22;i++){
 const a=(i+.5*(j%2))*PI/11
 box(p,j===4?0xbab7a2:[stone,0x776d5a,0x857b66][Math.floor(r()*3)],Math.sin(a)*1.06,j*.189+.092,Math.cos(a)*1.06,.299,.184,j===4?.35:.26,0,a)
}
cyl(p,0x162b2c,0,.056,0,.974,.974,.038,24)
for(let x of [-1.22,1.22]){
 box(p,wood,x,1.22,0,.16,2.57,.16)
 rod3(p,wood,x,1.69,0,x*.45,2.5,0,.049)
}
box(p,wood,0,2.49,0,2.93,.18,.21)
cyl(p,iron,0,2.27,0,.173,.173,.09,16,0,PI/2,PI/2)
rod3(p,iron,0,2.49,0,0,2.25,0,.027)
rod3(p,0xcbab79,0,2.28,-.16,1.22,1.25,-.24,.018)
banner(p,'गाव विहीर',0,2.51,.125,1.23,.257,'#224940','#ffe8b0')
}

;
// Three gathering places. Streets face positive Z.
{
 const salt=0xf9f8ef,blue=0x1853a2,sky=0x3999cb,iron=0x414956,bronze=0xac6a21,gold=glow(0xffbd48,.43),tile=finish('block',0xe4ddd2),shade=0x262523,mint=0x258565
 const orb=(p,m,x,y,z,w,h=w,d=w)=>{let a=mesh(p,new T.SphereGeometry(1,16,12),m,x,y,z);a.scale.set(w,h,d);return a}
 const p=group(scene,86,0,-24)
 const B=(...a)=>box(p,...a),C=(...a)=>cyl(p,...a),O=(...a)=>orb(p,...a)
 block(86,-24,9.32,8.6);block(86,-19.1,3,1.7)
 B(tile,0,.34,.05,9.5,.69,8.45)
 B(salt,0,2.05,-.89,8.56,2.8,6.52)
 B(tile,0,3.55,0,9.14,.25,8.18)
 B(salt,0,3.46,0,9.19,.22,8.23)
 B(0x685042,0,1.97,2.42,2.72,2.62,.21)
 B(0x39343a,0,1.94,2.55,2.43,2.52,.12)
 for(let i=0;i<5;i++)B(tile,0,.065*(5-i),4.36+.256*i,2.37,.134*(5-i),.26)
 for(let s of [-1,1]){
 for(let x of [1.67,3.75]){
 B(tile,s*x,2.06,3.43,.36,2.81,.34)
 for(let i=0;i<14;i++)B(i%3===0?0xbfae97:0x998e83,s*x,.77+.186*i,3.435,.383,.151,.376)}
 B(salt,3.05*s,.94,4.2,3.36,.65,.21)
 B(salt,4.65*s,.94,.07,.2,.65,8.36)
 for(let j=0;j<2;j++){
 let w=j?4.39:4.22,r=j?4.45:4.66,h=j?3.76:1.28
 for(let i=0;i<3;i++){
 B(iron,(1.43+w)*.5*s,h+.23*i,w-.14,w-1.43,.024,.035);B(iron,r*s,h+.23*i,0,.035,.024,8.23)}
 for(let i=0;i<10;i++)B(iron,r*s,h+.22,i*.89-4,.033,.53,.033)
 for(let i=0;i<5;i++)B(iron,s*(1.53+i*.679),h+.2,w-.14,.033,.54,.033)}
 B(blue,s*1.37,2.11,4.23,.29,4.22,.35);O(salt,s*1.37,4.32,4.23,.164)
 for(let i=0;i<3;i++)B(sky,s*1.64,2.82+.436*i,4.24,.36,.173,.195)
 lit(p,1.2*s,2.3,3.67,0xffbe70,3,4.1)}
 C(salt,0,4.34,-.29,3.48,3.48,1.49,36)
 for(let i=0;i<24;i++){
 let a=i*PI/12,w=group(p,3.48*Math.sin(a),4.39,-.29+3.48*Math.cos(a));w.rotation.y=a
 box(w,iron,0,0,0,.817,1.17,.078);box(w,0x606268,0,0,.046,.765,1.06,.021);box(w,shade,0,0,.064,.028,1.1,.033)}
 for(let j=0;j<4;j++)C(j%2?blue:salt,0,4.95+j*.097,-.29,3.7,3.72,.104,48)
 mesh(p,new T.SphereGeometry(3.59,48,22,0,2*PI,0,PI/2),salt,0,5.26,-.29).scale.y=.755
 C(salt,0,8.17,-.29,.69,.69,.76,24);C(blue,0,8.59,-.29,.72,.76,.12,24)
 for(let i=0;i<10;i++){let a=.2*PI*i;B(iron,.69*Math.sin(a),8.17,-.29+.69*Math.cos(a),.169,.39,.051,0,a)}
 function flag(u,y,z,wide){
 const shades=[0x133fb9,0xffd123,0xd33227,0xffffff,0xff8520]
 C(iron,u,y/2,z,.024,.035,y,10);O(gold,u,y+.021,z,.046)
 let w=wide/6
 for(let i=0;i<5;i++){B(shades[i],u+(i+.5)*w,y-.323,z+.051*Math.sin(i),w+.007,.644,.015,-.01,-.16*Math.cos(i));B(shades[i],u+5.5*w,y-.064-i*.129,z-.043,w,.13,.015)}
 }
 flag(0,10.24,-.29,1.17);flag(2.1,6.24,4.65,1.34)
 B(0x102884,2.74,5.08,4.65,1.27,.718,.015)
 mesh(p,new T.TorusGeometry(.272,.016,6,28),salt,2.74,5.09,4.672)
 for(let j=0;j<12;j++)B(salt,2.74,5.09,4.675,.01,.525,.014,0,0,PI*j/12)
 for(let i=-14;i<=14;i++){
 let q=i/14,yy=3.83+.55*q*q
 for(let j=0;j<5;j++)B([0x1439b1,0xffcd21,0xde2a2d,salt,0xf46f1b][j],4.85*q,yy-.059*j,4.167-Math.abs(q)*1.14,.198,.061,.016)
 }
 banner(p,'बुद्ध विहार • खाकटा',0,3.79,4.425,2.79,.456,'#136aa0','#fffef5')
 banner(p,'नमो बुद्धाय',0,3.235,4.393,2.48,.38,'#247daf','#fffef5')
 // A seated figure on a lotus plinth, with a halo and paired lamps.
 C(bronze,0,.766,3.18,.642,.69,.19,24);C(gold,0,.908,3.18,.68,.63,.1,24)
 mesh(p,new T.TorusGeometry(.419,.019,6,42),gold,0,2.058,2.835)
 O(gold,0,1.492,3.18,.309,.42,.203);O(gold,0,1.762,3.18,.343,.155,.198)
 O(gold,0,1.922,3.18,.112,.17,.107);O(gold,0,2.091,3.18,.169,.213,.155)
 O(bronze,0,2.216,3.154,.174,.133,.162);O(bronze,0,2.354,3.154,.073)
 for(let s of [-1,1]){
 O(gold,s*.234,1.104,3.23,.319,.147,.27)
 O(gold,s*.322,1.551,3.21,.086,.27,.097)
 rod3(p,gold,s*.325,1.332,3.23,s*.066,1.273,3.431,.067)
 O(gold,s*.05,1.28,3.41,.093,.042,.064);O(gold,s*.16,2.044,3.18,.031,.073,.027)
 B(0x633e14,s*.062,2.111,3.325,.057,.012,.014)
 C(bronze,s*.934,1.121,3.18,.023,.064,.832);C(gold,s*.934,1.581,3.18,.153,.038,.133,12);O(sunshine,s*.934,1.69,3.18,.026,.075,.026)}
 const m=group(scene,-75,0,-24),jade=0x146553
 block(-75,-24,10,8.92)
 box(m,tile,0,.242,0,10.04,.486,9.02)
 box(m,salt,0,2.534,-.728,9.44,4.208,6.81)
 for(let n=0;n<4;n++)box(m,tile,0,.059*(4-n),4.59+n*.258,3.01,.118*(4-n),.261)
 block(-75,-19.06,3.08,1.18)
 for(let n=0;n<3;n++)box(m,n%2?jade:salt,0,4.231+n*.171,0,9.83+n*.086,.18,8.35+n*.084)
 for(let k=-1;k<=1;k++){
 let u=k*2.75
 box(m,jade,u,1.656,2.765,2.116,2.43,.117)
 orb(m,jade,u,2.86,2.765,1.054,1.006,.071)
 for(let j=0;j<11;j++)box(m,0x432d25,u+(j-5)*.166,1.613,2.873,.146,2.28,.09)
 for(let s of [-1,1]){
 cyl(m,salt,u+s*1.36,2.317,3.822,.132,.182,3.677,12)
 for(let h of [.68,2.731,4.02])cyl(m,jade,u+s*1.36,h,3.822,.204,.21,.135,12)
 let v=u+s*1.36,h=2.737
 for(let n=1;n<=12;n++){
 let a=n*PI/24,y=2.737+1.209*Math.sin(a),x=u+s*(1.36*Math.cos(a))
 rod3(m,mint,v,h,3.822,x,y,3.822,.107)
 v=x;h=y}}
 lit(m,u,3.849,3.22,0xffdc98,5,4)}
 function cupola(x,y,z,r){
 let o=group(m,x,y,z);o.scale.setScalar(r)
 let lines=[[0,0],[.79,0],[.99,.288],[1,.54],[.901,.86],[.541,1.204],[.174,1.39],[.027,1.561],[0,1.56]]
 mesh(o,new T.LatheGeometry(lines.map(([a,b])=>new T.Vector2(a,b)),36),mint,0,0,0)
 cyl(o,gold,0,1.619,0,.009,.015,.231)
 mesh(o,new T.TorusGeometry(.104,.017,6,24,4.98),gold,0,1.836,0,0,0,1.14)}
 cupola(0,4.77,-.29,2.56)
 for(let s of [-1,1]){
 let u=4.495*s
 cyl(m,salt,u,3.865,3.769,.432,.581,7.705,12)
 for(let y of [.59,3.78,4.832,6.47,6.701,7.77])cyl(m,jade,u,y,3.769,.749,.656,.17,12)
 for(let i=0;i<8;i++){let a=PI*i/4;box(m,shade,u+.446*Math.sin(a),7.212,3.769+.446*Math.cos(a),.171,.593,.03,0,a)}
 cupola(u,7.859,3.769,.67)
 for(let f of [0,.87*s]){
 let speaker=group(m,u,6.014,3.769);speaker.rotation.y=f
 cyl(speaker,0x9c9d99,0,0,.709,.298,.065,.63,18,PI/2)
 cyl(speaker,shade,0,0,1.026,.256,.252,.016,18,PI/2);orb(speaker,0xb3b9b7,0,0,1.051,.059)}
 }
 banner(m,'मस्जिद खाकटा',0,4.473,4.351,3.22,.571,'#105540','#ffefca')
 lit(m,0,5.21,4.345,0xffdd9b,5,4)
 // Rows of earthen lamps on the temple steps
 for(let s of [-1,1])for(let j=0;j<9;j++)cyl(scene,0xad451f,-31+s*(.85+.37*j),.508,-55.88,.129,.065,.128,12)
}

;
// Distributed neighbourhood services. The final column is the direction of the entrance.
const villageServices=[
 ['Post Office',-18,-22,1],
 ['Clinic & Ayurveda',45,4,1],
 ['Tyre Repair',38,30,-1],
 ['Flour Mill',-41,-38,1],
 ['Tailor',-18,-6,1]
]
{
 const ebony=0x262326,wood=finish('wood',0x824423),brickRed=0xad543c,plaster=finish('mortar',0xf1be61),cream=0xffe7b9,sill=0x9d482d,steel=0x737782
 let parent
 const b=(...a)=>box(parent,...a),c=(...a)=>cyl(parent,...a),r=(...a)=>rod3(parent,...a),txt=(...a)=>banner(parent,...a)
 function hoop(x,y,z,R,t,m,arc=2*PI,rx=0){return mesh(parent,new T.TorusGeometry(R,t,6,28,arc),m,x,y,z,rx)}
 function oval(m,x,y,z,a,d,e){const q=mesh(parent,new T.SphereGeometry(1,10,7),m,x,y,z);q.scale.set(a,d,e);return q}
 function arch(x,y,w,h,door=false){
 let a=w/2
 b(sill,x,y+h/2,4.055,w+.2,h,.13);b(wood,x,y+h/2,4.13,w,h,.045)
 if(!door)b(0x2c2a25,x,y+h/2,4.16,w-.11,h-.11,.03)
 for(let i=1;i<6;i++)b(door?sill:ebony,x-a+i*w/6,y+h/2,4.19,.026,h,.025)
 for(let i=1;i<5;i++)b(door?sill:ebony,x,y+i*h/5,4.19,w,.032,.025)
 b(sill,x,y,4.13,w+.36,.11,.24)
 c(0x312821,x,y+h,4.085,a,a,.086,32,PI/2)
 b(0xb86949,x,y+h,4.16,w+.32,.114,.20)
 hoop(x,y+h,4.12,a+.045,.094,brickRed,PI)
 for(let j=1;j<8;j++)r(wood,x,y+h,4.136,x+a*Math.cos(PI*j/8),y+h+a*Math.sin(PI*j/8),4.136,.018)
 b(sill,x,y+h+a+.083,4.21,.16,.29,.14)
 }
 parent=group(scene,-76,0,38)
 sites.push([-76,38,8])
 b(0xbd9067,0,-.033,3,25.5,.08,10)
 b(0xaca08d,0,.04,0,23.2,.1,8.32)
 // Open classroom and front gable
 b(plaster,0,2.79,-4,23,5.58,.18);block(-76,34,23,.18)
 for(let s of [-1,1]){
 b(plaster,s*7.79,2.07,0,7.43,4.14,8);block(-76+s*7.79,38,7.43,8)
 b(plaster,s*2.56,2.84,3.9,3.12,5.68,.2);block(-76+s*2.56,41.9,3.12,.2)
 b(plaster,s*3.98,2.95,0,.18,5.9,8);block(-76+s*3.98,38,.18,8)
 b(0xc67c56,s*3.933,2.99,4.112,.4,5.98,.27)
 for(let j=0;j<14;j++)b(0x954332,s*3.933,.4*j+.41,4.25,.40,.018,.015)
 for(let z of [-1,1]){
 b(finish('roof',0xb55436),s*7.63,4.63,z*2.09,8.05,.165,4.67,z*.27)
 for(let i=0;i<40;i++)r(i%2?0xda714c:0xc75b37,s*(3.74+i*.201),5.30,0,s*(3.74+i*.201),4.087,4.37*z,.056)}
 b(finish('roof',0xb35332),s*2.2,6.42,0,4.92,.159,8.9,0,0,-s*.372)
 for(let i=0;i<37;i++)r(0xce623e,s*4.45,5.63,i*.24-4.32,0,7.36,i*.24-4.32,.047)
 r(sill,s*4.49,5.53,4.43,0,7.28,4.43,.118)
 for(let j=0;j<24;j++)b(plaster,s*(.084+j*.167),5.62+(24-j)*.032,3.9,.169,(24-j)*.065+.3,.2)
 arch(s*2.27,.97,1.28,1.52);arch(s*5.65,.18,1.58,2.34,true);arch(s*9.38,.89,1.95,1.63)
 b(sill,s*.979,1.245,4.03,.141,2.49,.246)
 if(s===1)for(let z of [-1.82,-.08,1.66])for(let side of [-1,1]){
 let x=side*2.10
 for(let dy of [0,.69]){
 b(wood,x,dy?.436:.81,z+dy,1.99,.08,dy?.33:.57)
 for(let sign of [-1,1])b(ebony,x+sign*.82,dy?.24:.416,z+dy,.065,dy?.48:.83,.25)}
 b(wood,x,.57,z+1,.127,.36,.052)
 b(wood,x,.79,z+1,1.98,.212,.064)
 if(z<1&&side===1)b(cream,x-.54,.87,z,.44,.045,.266)
 if(s===1)block(-76+x,38+z+.37,2,1.39)}
 }
 b(plaster,0,4.1,3.9,2.01,3.3,.2)
 hoop(0,2.46,4.04,.994,.102,sill,PI)
 b(0x332527,0,2.48,4.09,2.08,.11,.21)
 c(0x1d2022,0,2.92,4.025,.50,.50,.055,25,PI/2)
 b(0x362721,0,2.76,4.091,1.3,.56,.044)
 for(let i=-3;i<=3;i++)r(wood,0,2.51,4.13,Math.sin(i*.45),2.51+Math.cos(i*.45),4.13,.023)
 txt('सेठ बंसीधर विद्यालय',0,4.27,4.17,6.35,1.05,'#ffc66d','#792b1b')
 arch(0,5.2,2.15,.11)
 b(wood,0,2.08,-3.84,4.34,2,.1)
 txt('अ  आ  इ  ई  उ  ऊ  ए  ऐ',0,2.38,-3.76,4.13,.97,'#15362d','#f0f5dd')
 txt('१  २  ३  ४  ५  ६  ७  ८  ९  १०',0,1.54,-3.76,4.13,.71,'#15362d','#f0f5dd')
 for(let j=0;j<3;j++)r(wood,-4,5.1,j*2.8-2.8,4,5.1,j*2.8-2.8,.105)
 r(ebony,0,5.1,0,0,3.63,0,.036)
 for(let s of [-1,1]){
 b(glow(0xffecaa,2),s*2,3.76,.45,1.44,.07,.14)
 lit(parent,s*2,3.63,.45,0xffebb5,11,7)
 let x=s*7.58
 c(wood,x,1.67,5,.078,.112,3.34);block(-76+x,43,.52,.52)
 for(let j=0;j<6;j++)c(j%2?0x3d6a1e:0x527f25,x,1.66+j*.5,5,.14,.74-j*.075,1.77,8)}
 // Tricolour and Ashoka Chakra
 for(let j=0;j<3;j++){let col=[0xff7d1e,0xfffbef,0x15934a][j];c(col,2.92,.36-.135*j,5.54,.31+j*.12,.31+j*.12,.14,20);b(col,3.71,4.54-j*.346,5.54,1.59,.348,.04)}
 c(0x6b7267,2.92,2.45,5.54,.032,.05,4.9,12);block(-73.08,43.54,.86,.86)
 hoop(3.71,4.194,5.568,.134,.011,0x101765)
 for(let j=0;j<24;j++)r(0x101765,3.71,4.194,5.568,3.71+.132*Math.cos(j*PI/12),4.194+.132*Math.sin(j*PI/12),5.568,.004)
 for(let [idx,[label,bg,wall]] of [['भारतीय डाक  •  खाकटा','#b81213',0xffc2a4],['प्राथमिक आरोग्य केंद्र    |    आयुर्वेद','#085e62',0xd4ecd9],['टायर पंक्चर   •   हवा','#212c3f',0xe19132],['श्री गणेश पीठ गिरणी','#ab3518',0xe2b07e],['काका टेलर्स   •   शिवणकाम','#683454',0x95c5bb]].entries()){
 const [,X,Z,side]=villageServices[idx]
 parent=group(scene,X,0,Z);parent.rotation.y=side<0?PI:0;sites.push([X,Z,4])
 const footprint=(u,v,w,d)=>block(X+u*side,Z+v*side,w,d)
 b(finish('mortar',wall),0,1.96,-1.22,7.9,3.9,6.4)
 b(0x3e3330,0,1.42,2.005,5.49,2.72,.07)
 for(let i=-5;i<=5;i++)b(0x5c4736,i*.48,1.42,2.058,.052,2.71,.058)
 b(0x8c8174,0,.084,.05,8,.19,8.14)
 footprint(0,-1.23,7.9,6.53)
 b(wall,0,3.89,-.7,8.44,.21,7.99);b(0x765d4f,0,3.117,3,8.16,.103,2.79,.094)
 for(let s of [-1,1]){
 b(wood,3.54*s,1.59,4,.144,3.18,.144);footprint(3.54*s,4,.144,.144)
 b(glow(0xffedcf,1.9),s*1.72,3.016,2.8,1.6,.056,.099)
 lit(parent,s*1.72,2.88,2.86,0xffc07e,4.6,4)}
 txt(label,0,3.534,4.4,7.84,.897,bg,'#fff1d2')
 if(idx===0||idx===1){
 b(wood,.87,.658,3.42,3.72,1.03,.71);b(0xdca574,.87,1.2,3.42,3.92,.074,.83)
 footprint(.87,3.42,3.82,.73)
 for(let y of [.87,1.44,1.97,2.48])b(wood,.85,y,2.26,3.76,.069,.42)
 for(let i=0;i<3;i++)for(let j=0;j<12;j++){
 let x=-.77+.291*j,h=1.07+i*.54
 if(idx===0){b(j%2?0xffdaa8:0xb57a41,x,h,2.26,.259,.29,.23);b(cream,x,h,2.38,.145,.084,.01)}
 else {c([0x587339,0xa6542f,0x485756][j%3],x,h,2.26,.091,.09,.24,9);c(cream,x,h+.14,2.26,.061,.06,.065);b(cream,x,h,2.351,.111,.079,.011)}}
 if(idx===0){
 c(0xba1512,-2,.876,4.28,.35,.35,1.25,20);oval(0xcf2622,-2,1.49,4.28,.374,.19,.374)
 b(ebony,-2,1.308,4.621,.34,.078,.024);txt('POST',-2,1.067,4.643,.405,.145,'#b11212');footprint(-2,4.28,.71,.71)
 }else{
 b(0xce2328,-2.03,2.089,2.19,.98,.29,.16);b(0xce2328,-2.03,2.089,2.19,.29,.98,.177)
 for(let j=0;j<4;j++){let x=.14+j*.58;c(0xaa4f24,x,1.371,3.47,.143,.10,.262)
 for(let i=0;i<7;i++)oval(i%2?0x54832b:0x2e6315,x+.112*Math.cos(i),1.57+.068*Math.sin(i),3.5+.09*Math.sin(i),.061,.149,.047)}}
 }else if(idx===2){
 for(let s of [-1,1])for(let j=0;j<5;j++)hoop(s*2.27,.32+j*.238,3.06,.359,.118,0x242125,2*PI,PI/2)
 for(let j=0;j<3;j++)hoop(-1.25+j*1.2,1.93,2.3,.41,.131,0x1d1b1c)
 c(0xa01f14,1.33,.597,3.5,.291,.291,.94,16);b(steel,1.33,1.16,3.5,.43,.22,.42)
 }else if(idx===3){
 for(let i=0;i<9;i++){let x=(i%2===0?1:-1)*(1.47+(i%3)*.57),z=2.84+Math.floor(i/3)*.55
 c(0xd9b87a,x,.517,z,.277,.233,.728,12);c(0xd0a557,x,.884,z,.264,.24,.067,16)}
 b(0x447c73,0,.88,3.04,1.58,1.42,1.1)
 c(steel,0,1.89,3.03,.695,.18,.7,16);c(0xb98138,0,2.23,3.03,.633,.63,.06,16)
 b(steel,.52,.813,3.81,.35,.21,.61,.31)
 c(0xc49e71,.52,.22,4.23,.31,.27,.438,12)
 }else{
 for(let j=0;j<12;j++)b([0xc85938,0xa4cfbb,0xcf408a,0x518eaf][j%4],-2.36+j*.408,1.62,2.26,.365,1.52,.12,0,0,.04*Math.sin(j))
 b(wood,0,.972,3.692,2.12,.119,.75)
 for(let s of [-1,1])b(ebony,s*.87,.56,3.68,.064,.871,.539)
 b(0xd8744c,-.33,1.053,3.72,.648,.04,.82);b(0xd8744c,-.33,.839,4.115,.648,.491,.044)
 b(ebony,.28,1.258,3.7,.177,.448,.211);b(ebony,-.022,1.474,3.7,.81,.146,.204);b(ebony,-.33,1.345,3.7,.14,.259,.136)
 c(0xf5d396,.155,1.629,3.7,.051,.051,.164)
 hoop(.44,1.41,3.7,.192,.029,ebony)
 }
 if(idx>=2)footprint(0,3.045,6.98,2.18)
 }
}


;
{
 // Southern arrival road. Twin brick pylons span the approach.
 const p=group(scene,0,0,113),B=(m,...args)=>box(p,m,...args),C=(m,...args)=>cyl(p,m,...args)
 const terracotta=finish('mortar',0xad4924),sand=finish('mortar',0xffce88),cream=0xffedbd,iron=0x313734,bronze=0xa98143,red=0x992819
 const leafG=new T.DodecahedronGeometry(1,0),petal=new T.IcosahedronGeometry(1,0)
 function tuft(x,y,z,rx,ry,rz,tint){
 let q=mesh(p,leafG,tint,x,y,z,.05,x,.15);q.scale.set(rx,ry,rz)}
 const flower=(x,y,z,r,m)=>mesh(p,petal,m,x,y,z).scale.setScalar(r)
 for(let s of [-1,1]){
 const x=s*4.68
 block(x,113,1.54,1.66)
 B(terracotta,x,2.63,0,1.05,5.21,1.12)
 for(let [h,d,w,c] of [[.17,.36,1.56,iron],[.42,.17,1.37,sand],[.66,.32,1.27,red],[.87,.13,1.38,sand],[3.94,.13,1.27,sand],[4.11,.21,1.43,red],[4.29,.19,1.56,sand],[5.54,.18,1.38,sand],[5.72,.18,1.6,red]])
 B(c,x,h,0,w,d,w)
 for(let t of [-1,1]){
 B(sand,x,2.42,t*.57,.69,2.64,.04)
 B(terracotta,x,2.42,t*.601,.51,2.46,.032)
 for(let j=-1;j<=1;j++)B(cream,x+j*.142,2.43,t*.63,.039,2.19,.028)
 B(cream,x,5.03,t*.563,.61,.61,.049,0,0,Math.PI/4)
 C(bronze,x,5.03,t*.612,.225,.225,.058,18,PI/2)
 }
 C(terracotta,x,6.08,0,.155,.81,.63,8)
 C(bronze,x,6.51,0,.076,.194,.283,12)
 C(iron,x,7.09,0,.017,.026,1.24)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,.03,0,0,-.61,0,s*1.14,-.29,.12],3));g.computeVertexNormals()
 const saffron=glow(0xff6507,.36);saffron.side=T.DoubleSide;mesh(p,g,saffron,x,7.62,0).userData.flag=true
 // Walled flowerbeds, bushes and avenue trees beside the gate.
 B(sand,s*8.4,.38,0,6.54,.78,.34);B(red,s*8.4,.79,0,6.64,.083,.43)
 B(terracotta,s*8.36,.209,.76,6.16,.412,.94)
 block(s*8.36,113.45,6.3,1.65)
 for(let i=0;i<15;i++){
 const u=s*(5.61+i*.403)
 tuft(u,.691,.78,.41,.37,.39,i%2?0x45803d:0x6e9038)
 for(let j=0;j<3;j++)flower(u+.11*(j-1),.99-.09*(j%2),.885+.06*j,.074,j%2?0xf59d19:0xffda36)}
 for(let i=0;i<3;i++){
 let h=4.35+i*.54,xx=s*(6.92+i*2.22)
 v8TreeSlots.push([xx,112.49,h+1.05,"gate"]);block(xx,112.49,.28,.28)
 }
 }
 B(terracotta,0,4.97,0,8.41,1.18,.612)
 for(let y of [4.342,5.598])B(sand,0,y,0,8.78,.15,.89)
 B(red,0,5.726,0,8.94,.117,1.07)
 banner(p,'खाकटा गावात आपले स्वागत आहे',0,4.977,.324,8.012,1.047,'#87211d','#fff2c8')
 let back=group(p,0,0,0);back.rotation.y=PI
 banner(back,'धन्यवाद   •   पुन्हा भेटूया',0,4.977,.324,8.012,1.047,'#87211d','#fff2c8')
 for(let i=0;i<3;i++){
 const x=(i-1)*2.61;C(glow(0xffd788,4),x,4.249,.28,.101,.081,.044,12);lit(p,x,4.11,.52,0xffc369,4,4)
 for(let j=0;j<28;j++)flower(x-1.295+2.61*j/28,4.265-.289*Math.sin(PI*j/28),.419,.064,j%4?0xff8e17:0xeecd37)}
 // Auto stand with covered waiting area, marked bays and three rickshaws
 let q=group(scene,-13,0,121.74)
 const D=(m,...args)=>box(q,m,...args)
 D(0x827c70,0,.011,-.5,10.42,.076,5.21)
 D(0x4f473e,0,.096,-2.5,10,.14,.9)
 D(0x12765f,0,2.772,-.76,10.41,.184,4.48,-.064)
 D(0xffcb39,0,2.664,1.44,10.45,.254,.123)
 D(iron,0,2.88,1.43,5.01,.647,.137)
 banner(q,'खाकटा  •  ऑटो रिक्षा थांबा',0,2.875,1.51,4.86,.565,'#132923','#ffd25a')
 for(let i=-1;i<=1;i++){
 let x=i*3.12
 let car=autoRickshaw(-13+x,121.68,.183);car.position.y=.054
 block(-13+x,121.68,1.92,2.91)
 D(glow(0xffefa7,2.6),x,2.637,-.5,.81,.043,.134)
 lit(q,x,2.55,.33,0xffeeba,2.34,4)
 }
 for(let i=-1.5;i<=1.5;i++){
 let x=i*3.12
 D(cream,x,.061,.015,.057,.009,3.75)
 for(let z of [-2.51,1.28]){
 D(iron,x,1.423,z,.095,2.79,.095)
 for(let j=0;j<3;j++)D(0xffcc33,x,.23+j*.31,z,.101,.154,.101)
 block(-13+x,121.74+z,.12,.12)}
 }
 block(-13,119.25,10,.94)
 for(let s of [-1,1]){
 let x=20*s
 block(x,121,.4,.4)
 C(iron,x,2.36,8,.052,.105,4.76)
 B(iron,x,4.57,8.54,.093,.119,1.14)
 B(glow(0xffe199,3.6),x,4.46,9,.36,.066,.36)
 lit(p,x,4.34,9,0xffd89b,9,7)}
}
{
 const p=group(scene,12,0,121)
 const B=(m,...args)=>box(p,m,...args),red=0xbd2d1d,ivory=0xffecbd,steel=0x374047
 B(0xa59689,0,.11,0,5.7,.23,2.02)
 B(0xc1b8a8,0,.05,1.18,4,.11,.38)
 B(ivory,0,1.26,-.83,5.43,2.34,.14)
 B(red,0,.57,-.738,5.46,.65,.046)
 for(let s of [-1,1]){
 B(red,2.64*s,1.36,.74,.117,2.31,.117)
 B(steel,2.64*s,1.39,-.1,.064,.067,1.74)
 B(steel,1.86*s,.418,-.37,.16,.38,.56)
 B(ivory,2.64*s,1.99,-.1,.08,.73,1.72)
 B(red,2.64*s,1.98,-.1,.102,.115,1.72)}
 B(0x70462d,0,.65,-.37,4.61,.093,.54)
 B(0x785032,0,.98,-.66,4.61,.32,.079,-.06)
 B(red,0,2.49,0,5.86,.14,2.35)
 B(ivory,0,2.54,1.1,5.84,.42,.15)
 banner(p,'एस. टी. बस थांबा  •  खाकटा',0,2.54,1.19,4.15,.41,'#bc261c','#fff8e2')
 banner(p,'महाराष्ट्र राज्य मार्ग परिवहन महामंडळ',0,1.86,-.727,4.94,.43,'#ffeabd','#b11e11')
 lit(p,0,2.31,.03,0xffe9b3,4,4)
 for(let i=0;i<2;i++)B(glow(0xffeec9,2),i*2.5-1.25,2.395,.1,1.23,.029,.064)
 block(12,120.57,5.6,1.19)
 for(let s of [-1,1])block(12+s*2.64,121.37,.16,1)
}


;
{
const ball=new T.SphereGeometry(1,10,8),oval=(p,c,x,y,z,w,h,d,...rot)=>{let o=mesh(p,ball,c,x,y,z,...rot);o.scale.set(w,h,d);return o}
const iron=0x303033,rope=0x9f6835
// Paired municipal bins
for(let [a,b,r] of [[-9.4,-9,0],[4.25,13,-.56],[19,42,0],[-36,-46,0],[67,-20,.3],[56,-17,0],[-58,44,0]]){
 let p=group(scene,a,0,b);p.rotation.y=r;block(a,b,1.29,.6)
 for(let x of [-.64,0,.64])box(p,iron,x,.59,0,.047,1.19,.045)
 for(let h of [.32,1.06])box(p,iron,0,h,0,1.36,.044,.52)
 for(let s of [-1,1]){
 let x=s*.32,c=s===1?0x01885e:0x164bc0
 cyl(p,c,x,.7,0,.301,.242,.78,8)
 oval(p,c,x,1.07,0,.285,.29,.26)
 oval(p,0x191920,x,1.135,.18,.195,.135,.082)
 box(p,c,x,1.073,0,.615,.07,.59)
 banner(p,s<0?'सुका कचरा':'ओला कचरा',x,.82,.277,.438,.157,'#f8efdd','#161818')
 banner(p,'USE ME',x,.605,.258,.345,.118,'#801f28','#fff8ce')}}
for(let [x,z] of [[47,-28],[-49,-40],[20,6],[-76,-4],[75,27],[50,-60]]){
 let p=group(scene,x,0,z)
 cyl(p,timber,0,1.1,0,.041,.043,2.35)
 box(p,timber,0,1.97,0,2.2,.06,.061)
 cyl(p,0xb9a384,0,1.6,0,.23,.357,.994,13)
 for(let s of [-1,1])cyl(p,0xc8b18c,.48*s,1.911,0,.131,.162,.78,10,0,0,s*1.41)
 oval(p,0x7e3624,0,2.37,0,.279,.294,.241)
 cyl(p,0xd88a40,0,2.59,0,.35,.36,.062)
 cyl(p,0xc68436,0,2.68,0,.134,.255,.196)
 for(let s of [-1,1])oval(p,0xffefb9,.106*s,2.41,.217,.041,.04,.015)
 for(let j=-4;j<=4;j++)box(p,iron,j*.028,2.26+j*j*.003,.22,.028,.02,.025)
 box(p,0xb63920,.16,1.891,.203,.146,.53,.033,0,0,.24)
}
// Old valve radio by tea stall
let radio=group(scene,-3.84,0,2.46);radio.rotation.y=PI/2
box(radio,timber,0,.83,0,1.09,.082,.72)
for(let x of [-.44,.44])for(let z of [-.27,.27])box(radio,timber,x,.41,z,.069,.83,.058)
box(radio,0x662c13,0,1.11,0,.853,.484,.29)
box(radio,0xd5ac6d,-.13,1.105,.154,.485,.38,.029)
for(let j=0;j<18;j++)box(radio,0x3f2919,j*.026-.35,1.105,.171,.015,.36,.014)
for(let y of [1.002,1.162])cyl(radio,iron,.271,y,.186,.059,.063,.084,18,PI/2)
box(radio,glow(0xffb536,1.7),.266,1.288,.158,.21,.044,.028)
rod3(radio,iron,-.28,1.35,0,-.529,2,0,.008)
block(-3.84,2.46,.75,1.11)
// Produce stalls
for(let [x,z,name] of [[7,-9.25,'फळे • आंबा • संत्री'],[11,-10,'ताजी भाजी'],[-7,-9.25,'भाजी मंडई']]){
 let p=group(scene,x,0,z)
 banner(p,name,0,2.24,.89,2.69,.4,'#174539','#ffecab')
 for(let a of [-1,1]){box(p,timber,0,.55,a*.54,2.56,.38,.072)
 for(let i=0;i<4;i++)box(p,0xcd8750,0,.389+i*.096,a*.585,2.55,.018,.011)}
 for(let j=0;j<3;j++){
 for(let t of [-1,1])box(p,timber,(j-1)*.84+.408*t,1.08,0,.033,.215,1.11)
 for(let i=0;i<16;i++){
 let c=(x===7?[0xcd2423,0xffad1a,0x87af36]:[0xea4627,0x7d406a,0x488b31])[j]
 oval(p,c,(j-1)*.84+(i%4-1.5)*.167,1.21,Math.floor(i/4)*.2-.31,.092,.098,.104)}
 banner(p,['₹ ४०','₹ ६०','₹ ३०'][j],(j-1)*.84,1.064,.589,.52,.196,'#ffdd8b','#24160d')}}
 // Banyan with aerial roots
let banyan=group(scene,-49,0,-9)
let wood=finish('wood',0x66442c)
block(-49,-9,1.75,1.64)
cyl(banyan,wood,0,2.89,0,.44,.85,5.92,16)
rod3(banyan,wood,0,4.91,0,4.96,5.33,0,.23)
const shape=new T.DodecahedronGeometry(1,0)
for(let i=0;i<15;i++){
 let a=i*2.4,X=Math.sin(a),Z=Math.cos(a),r=3.6+1.6*Math.sin(i*3)
 rod3(banyan,wood,.3*X,3.1,0,r*X,6.32,r*Z,.19)
 rod3(banyan,wood,.4*X,3.7,Z*.383,1.226*X,0,1.19*Z,.145)
 for(let j=0;j<8;j++){
 let q=mesh(banyan,shape,[0x41672b,0x456c23,0x708925,0x315d20][(i+j)%4],X*r+Math.cos(j)*1.65,6.77+Math.sin(j*3+i),Z*r+Math.sin(j)*1.76,i,j,0)
 q.scale.set(1.7,1.01,1.65);q.userData.flag=true
 if(X<.3||Math.abs(Z)>.5)rod3(banyan,wood,X*r+j*.04,6.332,Z*r,X*r+.13+j*.039,1.77+1.46*Math.sin(j+i),Z*r,.024)
 }}
banyan.clear();v8TreeSlots.push([-49,-9,8.4,"grove"]);
for(let i=0;i<7;i++)box(scene,0xded5bb,-2.06+i*.692,.029,-7.37,.33,.008,1.25)
}

// Khakata ghat. All road, terrain and wheel heights reference the same profile.
const peakTemple=[-168,-75],summitLake=[-184,-66,9.7,13],hillRoad=[]
const hillStops=[['Ghat road',-101,-50,1.57,.073],['Hill Mandir',-168,-62,0,.182],['Summit lake',-171,-63,1.37,-.108],['Village overlook',-147,-61,-1.85,-.277]]
let ridgeSample
function ridgeHeight(x,z){return ridgeSample(x,z)}
{
 const curve=new T.CatmullRomCurve3([[-95,-50],[-111,-50],[-125,-40],[-121,-17],[-138,2],[-157,9],[-178,3],[-185,-14],[-204,-27],[-210,-50],[-205,-77],[-211,-100],[-190,-121],[-169,-114],[-146,-121],[-131,-107],[-133,-90],[-149,-85],[-155,-69],[-162,-63]].map(([x,z])=>new T.Vector3(x,0,z)))
 const len=curve.getLength(),count=Math.ceil(len/.89),alt=[],S=Math.sin,C=Math.cos
 const clip=t=>Math.min(1,Math.max(0,t)),ease=t=>clip(t)**2*(3-2*clip(t)),lerp=(a,b,t)=>a+(b-a)*t
 let sd=7253;const rnd=()=>((sd=Math.imul(sd,16807)>>>0)/4294967296)
 curve.arcLengthDivisions=1200;curve.updateArcLengths()
 curve.getSpacedPoints(count).forEach(({x,z},i)=>{
  hillRoad.push([x,z]);let s=clip((i*len/count-9)/(len-34))
  alt.push(53*(s-.045*Math.sin(2*PI*s)))
 })
 const nearest=(x,z)=>{
 let d=Infinity,j=0
 for(let i=0;i<hillRoad.length;i++){
 const p=hillRoad[i],u=x-p[0],v=z-p[1],q=u*u+v*v
 if(q<d){d=q;j=i}}
 let h=alt[j]
 for(let k of [j-1,j+1])if(k>=0&&k<=count){
 let a=hillRoad[j],b=hillRoad[k],u=b[0]-a[0],v=b[1]-a[1],f=clip(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))
 let D=(x-a[0]-u*f)**2+(z-a[1]-v*f)**2
 if(D<d){d=D;h=lerp(alt[j],alt[k],f)}}
 return [Math.sqrt(d),h]}
 const basin=(x,z)=>Math.hypot((x+184)/9.7,(z+66)/13)+.029*S(z*1.1)+.042*S(z*.52+x)
 const hill=(x,z,D,H)=>{
 let u=(x+169)/65,v=(z+67)/103,dist=Math.sqrt(u*u+v*v),wave=3.5*S(x*.136+z*.12)+3*C(z*.215-x*.06)+1.4*S(z*.37+x*.31)+.55*S(x*1.17-z*.84)
 let high=53*ease((1.01-dist)/.73)+wave*ease((1.08-dist)*4)
 high*=ease((-102-x)/26)*ease((x+235)/23)
 let table=ease((34-Math.hypot(x+170,(z+65)*1.23))/8)
 high=lerp(Math.max(0,high),53,table)
 high=lerp(H,high,ease((D-4.85)/16))
 high=lerp(high,53,ease((1.48-basin(x,z))/.37))
 high-=1.2*ease((1.05-basin(x,z))/.25)
 return Math.max(0,high)}
 const dx=134,dz=218,stride=dx+1,pos=[],idx=[],colors=[]
 for(let j=0;j<=dz;j++)for(let i=0;i<=dx;i++){
 let x=i-235,z=j-175,[d,h]=nearest(x,z),y=hill(x,z,d,h),b=basin(x,z),n=i+j*stride
 pos.push(x,y,z)
 let steep=Math.abs(y-(i?pos[n*3-1]:y))+Math.abs(y-(j?pos[(n-stride)*3+1]:y))
 let shade=new T.Color(steep>1.66?0x837467:b<1.085||d<4.2?0xae9567:0x68843d)
 shade.multiplyScalar(.78+.24*rnd()+.19*S(z*.14)*S(x*.44));colors.push(shade.r,shade.g,shade.b)
 if(i&&j&&inland(x-.5,z-.5))idx.push(n-stride-1,n-1,n,n-stride-1,n,n-stride)
 }
 function surface(pos,idx,m,colors){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals();mesh(scene,g,m,0,0,0)}
 surface(pos,idx,0xffffff,colors)
 ridgeSample=(x,z)=>{
 if(x<=-235||x>=-101||z<=-175||z>=43)return 0
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,k=i+235+(j+175)*stride,y=q=>pos[(k+q)*3+1]
 return y(0)*(1-Math.max(u,v))+y(stride+1)*Math.min(u,v)+y(1)*Math.max(0,u-v)+y(stride)*Math.max(0,v-u)
 }
 const across=(i,r)=>{
 let p=hillRoad[i],a=hillRoad[Math.max(0,i-1)],b=hillRoad[Math.min(count,i+1)],u=b[0]-a[0],v=b[1]-a[1],m=Math.hypot(u,v)
 return [p[0]-r*v/m,p[1]+r*u/m]}
 function path(a,b,h,c,dashed=false){
 let vert=[],ix=[]
 for(let i=0;i<=count;i++){
 for(let w of [a,b]){let [x,z]=across(i,w);vert.push(x,alt[i]+h,z)}
 let n=i*2;if(i&&(!dashed||i%7<3))ix.push(n-2,n-1,n,n,n-1,n+1)}
 surface(vert,ix,c)}
 path(-3.43,3.43,.028,0x555255)
 path(-.053,.053,.042,0xffefca,true)
 for(let s of [-1,1]){
 path(s*3.13-.053,s*3.13+.053,.043,0xf3ebd7)
 for(let i=17;i<count-27;i+=6){
 if(i%72<15)continue
 let [x,z]=across(i,s*3.72)
 box(scene,0xded3b3,x,alt[i]+.32,z,.284,.75,.284)
 box(scene,0x191c20,x,alt[i]+.49,z,.30,.176,.30)
 box(scene,0xff9621,x,alt[i]+.59,z,.31,.063,.31)
 }}
 // Water, stony shore and forest.
 const stones=new T.DodecahedronGeometry(1,0),pine=new T.ConeGeometry(1,1,9)
 function rock(m,x,y,z,w,h,d){let q=mesh(scene,stones,m,x,y,z,.08,rnd()*6,0);q.scale.set(w,h,d)}
 let pool=mesh(scene,new T.CircleGeometry(1,80),mat(0x29989f,.16),-184,52.87,-66,-PI/2);pool.scale.set(11.1,14.9,1)
 for(let i=0;i<78;i++){
 let a=rnd()*PI*2,r=Math.sqrt(rnd())
 rock(0x7dc4bc,-184+8.5*r*S(a),52.876,-66+12*r*C(a),.06,.012,.075+rnd()*.7)
 if(i%3===0){let x=-184+S(a)*9.93,z=-66+C(a)*13.26;rock(0x918171,x,52.98,z,.61,.43,.57)}
 }
 for(let i=-8;i<=8;i++)block(-184+i, -66,1.03,24*Math.sqrt(1-(i/9.55)**2))
 for(let i=0;i<720;i++){
 let x=-227+rnd()*119,z=-148+rnd()*168,y=ridgeHeight(x,z)
 if(!inland(x,z)||y<1||nearest(x,z)[0]<6||basin(x,z)<1.1||x>-176&&z>-82&&z<-45)continue
 if(i%3===0){rock(0x786a61,x,y-.45,z,1.8,1.26+rnd()*1.64,2);continue}
 let h=2.25+rnd()*5.38
 cyl(scene,0x4c331a,x,y+h*.154,z,.103,.228,h*.72,6)
 for(let j=0;j<3;j++){
 let q=mesh(scene,pine,[0x254930,0x315b34,0x447039][j],x,y+(.44+j*.226)*h,z,0,rnd(),0)
 let a=h*(.324-j*.055);q.scale.set(a,h*.602,a)}
 if(i%2)block(x,z,.34,.34)
 }
 // Mandir with stepped shikhara.
 const temple=group(scene,-168,53,-75),rust=0xb64c21,cream=0xffd193,gold=0xf7a72d
 const B=(...a)=>box(temple,...a),Y=(...a)=>cyl(temple,...a)
 block(-168,-75,5.42,5.52)
 B(0x655448,0,.2,0,5.52,.46,5.4)
 B(cream,0,1.81,-.97,4.31,2.84,3.04)
 B(0x35190b,0,1.49,.58,1.54,2.21,.08)
 for(let s of [-1,1]){
 for(let z of [.83,2.11]){
 Y(rust,s*1.89,1.76,z,.173,.225,2.69,10)
 for(let y of [.64,.92,2.6,2.9])Y(gold,s*1.89,y,z,.253,.25,.115,10)}
 B(rust,s*.825,1.56,.644,.154,2.34,.174)
 for(let j=0;j<4;j++)Y(glow(0xff9f17,2.4),s*1.22,.53,.99+j*.46,.096,.04,.11,8)
 }
 for(let j=0;j<3;j++)B(0xbe865b,0,.071*(3-j),2.88+j*.29,3.41,.142*(3-j),.34)
 B(rust,0,3.17,0,5.36,.42,5.44)
 B(cream,0,3.45,0,5.55,.158,5.62)
 banner(temple,'श्री महादेव मंदिर',0,3.118,2.75,3.22,.562,'#9c3515','#fff7c3')
 for(let j=0;j<9;j++){
 let w=2.29-j*.20
 Y(j%2?rust:0xee7933,0,3.66+.34*j,-.64,w-.26,w,.37,8)
 Y(cream,0,3.53+.34*j,-.64,w+.03,w+.06,.078,8)}
 Y(gold,0,6.98,-.64,.063,.48,.94,10);Y(0x513e2b,0,7.91,-.64,.026,.026,1.83)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,8.78,-.64,0,7.94,-.64,2,8.49,-.64],3));g.computeVertexNormals()
 let saffron=glow(0xff6512,.18);saffron.side=T.DoubleSide;mesh(temple,g,saffron,0,0,0)
 Y(gold,0,2.59,2.07,.133,.29,.38,14);Y(gold,0,2.31,2.07,.044,.055,.255)
 lit(temple,0,2.36,1.11,0xffae39,8,4)
 // Open panoramic rail.
 for(let i=0;i<9;i++){
 let z=-68+i*1.5,y=ridgeHeight(-144,z)
 box(scene,0x7c4830,-144,y+.415,z,.114,.854,.114)
 if(i<8)for(let h of [.34,.77])rod3(scene,0xad7b4d,-144,y+h,z,-144,ridgeHeight(-144,z+1.5)+h,z+1.5,.043)}
 const sign=group(scene,-111,.12,-54.5);sign.rotation.y=PI/2
 box(sign,0x433b28,0,.99,0,.11,2.04,.11)
 banner(sign,'महादेव घाट  ↑',0,1.58,.092,3,.657,'#245a45','#ffeed1')
}

// Gawarguru Farms — farmyard opens south onto the village road.
{
 const brown=finish('wood',0x9c542c),wheat=0xf3dc99,tea=0x114632,clay=0xac4826
 const S=(c,...a)=>box(scene,c,...a)
 S(mud,149.5,-.11,-72,86,.18,97)
 // Fenced perimeter with an open, drive-through gate.
 for(const [x1,z1,x2,z2] of [[107,-25,140,-25],[148,-25,192,-25],[107,-25,107,-120],[107,-120,192,-120],[192,-120,192,-25]]){
 const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/3.4)
 for(let j=0;j<=n;j++)S(brown,x1+(x2-x1)*j/n,.61,z1+(z2-z1)*j/n,.136,1.25,.136)
 for(let h of [.43,.92])S(brown,(x1+x2)/2,h,(z1+z2)/2,.07+Math.abs(x1-x2),.099,.07+Math.abs(z1-z2))
 block((x1+x2)/2,(z1+z2)/2,Math.abs(x1-x2)+.12,Math.abs(z1-z2)+.12)}
 for(let x of [140,148]){
 S(wheat,x,2.33,-25,.55,4.66,.64)
 for(let h of [.23,.58,3.36,4.72])S(h===.58?tea:clay,x,h,-25,.71,.19,.77)
 S(clay,x,.2,-25,.76,.39,.79);block(x,-25,.81,.85)
 for(let j=0;j<5;j++)cyl(scene,j%2?0xed8420:0xffdc33,x,.44+j*.12,-24.56,.112,.127,.125,10)}
 S(tea,144,4.05,-25,8.06,1.31,.42)
 banner(scene,'GAWARGURU FARMS',144,4.217,-24.766,7.17,.777,'#123e2d','#ffebae')
 banner(scene,'फळबाग   •   खाकटा   •   शेती',144,3.812,-24.758,4.43,.37,'#75441e','#fff4c0')
 for(let s of [-1,1])S(clay,144,4.94,-25+s*.477,9.32,.13,1.06,s*.374)
 for(let j=0;j<39;j++){const x=139.49+j*.236;for(let s of [-1,1])rod3(scene,0xce6231,x,5.16,-25,x,4.79,-25+s*.991,.045)}
 for(let u of [141,144,147]){S(glow(0xffc682,3.2),u,3.365,-25,.24,.067,.14);lit(scene,u,3.2,-24.06,0xffbc79,6,5)}
 // Pump house and produce grading shed.
 for(let j=0;j<2;j++){
 const x=j?186:116,z=j?-36:-29
 S(0xd4b879,x,.1,z,8,.22,5); S(0xeacc85,x,1.489,z-1.8,7.9,2.85,.22)
 for(let s of [-1,1]){
 S(clay,x,3.11,z+1.21*s,8.72,.15,2.72,.30*s)
 for(let r of [-1,1])S(brown,x+3.5*r,1.51,z+s*1.82,.17,2.96,.17)}
 for(let h of [.52,.83])S(brown,x,h,z+1.74,7.2,.293,.78)
 for(let q=0;q<9;q++){let u=x-2.92+q*.72
 S(q%2?0xe69436:0x307153,u,1.09,z+1.74,.69,.236,.62)
 for(let i=0;i<6;i++)cyl(scene,[0xffb516,0xff6f04,0xc62123][q%3],u-.205+i%3*.20,1.24,z+1.59+Math.floor(i/3)*.25,.068,.102,.151,7)}
 banner(scene,j?'ऊस • रसवंती':'फळ विक्री केंद्र',x,2.44,z+2.15,4.67,.61,'#6b2915','#fff5c4')
 block(x,z,8,4.88)}
 // Cross paths, furrows and irrigation lines.
 for(let [i,label] of ['आंबा  •  Mango','संत्री  •  Orange','केळी  •  Banana','पेरू  •  Guava','डाळिंब  •  Pomegranate','ऊस  •  Sugarcane'].entries()){
 let x=i%2?164:124,z=-46-28*Math.floor(i/2),a=x+(i%2?-1:1)*13.77,b=z+11.3
 S(0xa97035,x,-.038,z,30,.073,23)
 for(let u=-12;u<=12;u+=3){
 S(i===5?0x737223:0x84622c,x+u,.016,z,2.44,.067,22)
 S(0x242623,x+u+.27,.071,z,.042,.042,22)}
 for(let s of [-1,1])S(brown,a+s*1.02,.678,b,.084,1.35,.076)
 banner(scene,label,a,1.122,b+.076,2.57,.52,'#214c29','#fff3bf')
 S(tea,a,1.122,b,2.595,.561,.103);block(a,b,2.57,.104)
 if(i!==5)for(let r=-12;r<=12;r+=6)for(let k=-9;k<=9;k+=6)block(x+r,z+k,.36,.36)}
}

{
// Group homes along village lanes. Keep a clear path from every porch to a road.
let sd=22713
const R=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296)
for(let [w,pts] of trails.slice(0,14)){
 for(let i=11;i<pts.length-6;i+=13+Math.floor(R()*10)){
 let [x,z]=pts[i],[x0,z0]=pts[i-1],a=Math.atan2(x-x0,z-z0)
 for(let side of [1,-1]){
 let yaw=a+side*PI*.5,offset=8.8+R()*3.3,u=x-Math.sin(yaw)*offset,v=z-Math.cos(yaw)*offset
 if(Math.hypot(u+31,v+60)<15||!inland(u,v)||v>102||u<-125||v< -103||u< -99&&v<28||u>100&&v< -14||Math.abs(u)<98&&v<49||v>95&&Math.abs(u)<24||R()<.18||roadNear(u,v,5.7)||blocks.some(([a,b,c,d])=>Math.abs(u-a)<c+6&&Math.abs(v-b)<d+6))continue
 if(Math.hypot(u-154.54025899377723,v-9.788071507312885)<.6){
  const ox=u,oz=v;u=-69;v=103;yaw=PI;villagePower.relocated={from:[ox,oz],to:[u,v]};
 }
 let p=group(scene,u,0,v);p.rotation.y=yaw
 let wall=finish('mortar',pick([0xf8d278,0xdcd6b2,0x9dced2,0xf0b49d,0xe4d295])),tile=finish('roof',pick([0xac482d,0xb86142,0x784132])),h=2.8+.56*R()
 box(p,wall,0,h*.5,0,6,h,4.9)
 box(p,0x765039,0,.21,0,6.13,.44,5.05)
 for(let s of [-1,1]){
 box(p,tile,0,h+.43,s*1.49,6.68,.15,3.19,.34*s)
 for(let j=0;j<26;j++)box(p,0x98412b,j*.249-3.1,h+.515,s*1.49,.041,.046,3.19,.34*s)
 box(p,timber,1.85*s,1.75,2.47,1.2,1.12,.1)
 box(p,0x303433,1.85*s,1.75,2.53,.99,.98,.04)
 for(let j=-2;j<=2;j++)box(p,0x604027,1.85*s+j*.181,1.75,2.57,.028,1,.04)
 cyl(p,timber,s*2.65,1.36,3.45,.069,.082,2.7)
 for(let j=0;j<8;j++)box(p,wall,s*2.967,h+j*.11,0,.056,.12,4.9-j*.595)}
 box(p,tile,0,2.72,3.06,6.45,.094,1.58,.135)
 box(p,0x6b3526,0,1.28,2.55,1.11,2.31,.14)
 box(p,0xab9276,0,.129,3.09,6.21,.29,1.44)
 box(p,sunshine,0,2.57,2.59,.32,.089,.12)
 lit(p,0,2.3,3,0xffc678,2.3,4)
 block(u,v,6.9,6);outskirts.push([u,v,yaw]);sites.push([u,v,6]);
 houseDoors.push({x:u,z:v,angle:yaw,door:[u+Math.sin(yaw)*4.65,v+Math.cos(yaw)*4.65]})
 if(outskirts.length>=49)break
 }
 if(outskirts.length>=49)break}
 if(outskirts.length>=49)break}
 // Tree belts beyond the houses.
 const foliage=new T.DodecahedronGeometry(1),wood=0x553827
 for(let i=0;i<1280;i++){
 let u=R()*466-235,v=R()*317-175
 if((Math.abs(u)<101&&v<52&&v>-107)||u<-101&&v<30||u>104&&v<-17||v<-104&&Math.abs(u)<69||v>106&&Math.abs(u)<51||!inland(u,v)||roadNear(u,v,1.9)||blocks.some(([x,z,w,d])=>Math.abs(x-u)<w+2&&Math.abs(z-v)<d+2))continue
 let h=2+R()*4
 v8TreeSlots.push([u,v,h+1.05,"belt"])
 block(u,v,.24,.24)}
}

const pumpX=-5.36,pumpZ=-26.65
{
 const site=group(scene,-10.35,0,-25.25);site.rotation.y=PI/2
 const lime=finish('mortar',0xffdfaa),rust=finish('mortar',0xb04629),plinth=finish('block',0x998e7c),iron=finish('metal',0x48423b),steel=finish('metal',0x999fa2),dark=0x2b2119
 const B=(m,...a)=>box(site,m,...a),C=(m,...a)=>cyl(site,m,...a)
 B(plinth,1.94,.002,1.9,19.45,.054,10.85)
 B(earth,-1.28,.11,.24,11.38,.19,6.58)
 B(plinth,-1.28,.212,.24,11.42,.08,6.61)
 B(plinth,-1.2,.11,3.74,4,.16,.43)
 B(lime,-.08,2.56,-.51,8.46,4.75,4.98)
 B(lime,-5.61,2.13,-.88,2.74,3.79,4.38)
 block(-10.97,-23.95,5.33,11.32)
 sites.push([-10.97,-23.95,2])
 for(let [x,w,y,z,d] of [[-.08,9.31,5.05,-.25,5.95],[-5.74,3.19,4.11,-.73,5.18],[-.07,9.75,2.93,.24,6.49],[-5.78,3.02,2.79,-.56,5.21]]){
 B(lime,x,y,z,w,.14,d);B(rust,x,y+.072,z,w+.07,.088,d+.07)}
 for(let u of [-4.29,4.11]){
 B(rust,u,2.58,2.02,.277,4.91,.24)
 B(rust,u,1.52,3.14,.22,2.63,.22)
 B(lime,u,.403,3.14,.3,.309,.3)
 block(-7.21,-25.25-u,.25,.25)
 for(let y of [2.76,4.81])B(rust,u,y,2.31,.29,.28,.69)}
 B(rust,-6.86,1.51,1.47,.23,2.55,.28)
 B(rust,-.04,.39,2.008,8.23,.29,.076)
 for(let x of [-2.98,-5.71]){
 let z=x< -4?1.33:2.01
 B(dark,x,1.412,z,1.44,2.33,.081)
 for(let j=0;j<8;j++)B(timber,x+(j-3.5)*.159,1.36,z+.054,.154,2.204,.058)
 for(let j of [-1,1]){B(iron,x+j*.093,1.34,z+.101,.038,.237,.04)
 for(let h of [.64,1.95])B(iron,x+j*.529,h,z+.109,.188,.054,.04)}
 B(steel,x,1.23,z+.114,.29,.065,.053)}
 B(dark,2.89,1.5,2.009,2.04,2.51,.067)
 for(let i=0;i<13;i++)B(iron,2.89+(i-6)*.151,1.5,2.078,.031,2.44,.044)
 for(let y of [.38,1.28,2.64])B(iron,2.89,y,2.096,2.04,.044,.066)
 for(let i=0;i<6;i++)B(i%2?0xfff4cd:0xead8bf,2.125+i*.287,2.25-(i%3)*.066,2.142+i*.003,.328,.49,.009,0,0,.11*Math.sin(i*3))
 function sign(x,y,z,w,h,rows,bg='#ecc169',fg='#491e13',em=.75){
 let cv=document.createElement('canvas');cv.width=1536;cv.height=Math.round(1536*h/w)
 let k=cv.getContext('2d'),H=cv.height;k.fillStyle=bg;k.fillRect(0,0,1536,H);k.strokeStyle=k.fillStyle=fg;k.lineWidth=8;k.strokeRect(10,10,1516,H-20)
 k.textAlign='center';k.textBaseline='middle'
 for(let [txt,mid,size] of rows){k.font='bold '+Math.round(H*size)+'px "Noto Sans Devanagari",Mangal,sans-serif';k.fillText(txt,768,mid*H,1450)}
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 let m=new T.MeshBasicMaterial({map:tx});m.userData.em=em;mesh(site,new T.PlaneGeometry(w,h),m,x,y,z)}
 sign(-1.54,3.943,2.035,5.13,1.409,[['कार्यालय',.15,.153],['ग्राम पंचायत खाकटा',.51,.451],['K H A K A T A    •    महाराष्ट्र',.85,.131]])
 sign(2.48,3.943,2.037,2.71,1.409,[['स्वच्छ गाव',.234,.26],['सुंदर गाव',.547,.23],['आपले गाव • आपली जबाबदारी',.837,.109]],'#eac889','#782c15',.57)
 sign(-.01,1.967,2.02,2.73,.544,[['ग्रामसेवक कार्यालय',.54,.58]],'#f1d291','#573014',.46)
 sign(-.014,.97,2.061,2.98,1.016,[['सूचना फलक',.23,.26],['ग्रामसभा  •  पाणीपुरवठा  •  स्वच्छता',.55,.138],['कृपया परिसर स्वच्छ ठेवा',.8,.131]],'#e9b651','#532a1a',.51)
 B(iron,-5.64,3.409,1.327,.92,.341,.069)
 for(let i=0;i<5;i++)B(timber,-5.64,3.281+i*.061,1.374,.91,.024,.031)
 for(let i of [-1,1]){
 B(iron,i*.95,.468,2.905,.08,.46,.41)
 B(iron,i*.95,.867,2.717,.064,.74,.057)}
 for(let i=0;i<3;i++)B(timber,0,.731,2.736+i*.164,2.37,.084,.151)
 for(let i=0;i<2;i++)B(timber,0,.981+i*.181,2.732,2.37,.153,.064)
 block(-7.46,-25.25,.58,2.45)
 for(let x of [-2.71,2.36]){
 B(glow(0xffda96,2.4),x,2.812,2.53,1.03,.046,.072)
 lit(site,x,2.54,3.09,0xffc176,3.25,4.6)}
 // Concrete water tower with a switchback stair and steel gallery.
 const tower=group(site,7.98,0,-.36),cement=finish('block',0xbeb8a0),band=finish('mortar',0xa89c81)
 block(-10.71,-33.23,4.48,4.48)
 const tb=(m,...a)=>box(tower,m,...a),tc=(m,...a)=>cyl(tower,m,...a)
 const bar=(...a)=>rod3(tower,iron,...a)
 tc(plinth,0,.16,0,2.27,2.36,.309,36)
 for(let i of [-1,1])for(let j of [-1,1]){
 tb(cement,i*1.39,4.35,j*1.39,.294,8.4,.294)
 tb(band,i*1.39,.68,j*1.39,.51,.88,.51)}
 for(let y of [2.93,5.54,8.22])for(let s of [-1,1]){
 tb(cement,0,y,s*1.39,3.12,.263,.246)
 tb(cement,s*1.39,y,0,.246,.263,3.12)}
 for(let j=0;j<3;j++){
 let dir=j%2?-1:1,h=.375+j*2.63,z=(j%2?-.59:.59)
 for(let i=0;i<15;i++){
 let k=-1.59+i*.227
 tb(cement,k*dir,h+i*.175,z,.253,.19,.94)
 if(i%3===0)bar(k*dir,h+i*.175,z+.44,k*dir,h+i*.175+.92,z+.44,.021)}
 bar(-1.59*dir,h+.92,z+.44,1.59*dir,h+3.37,z+.44,.026)
 tb(band,1.939*dir,h+2.566,0,.713,.184,2.11)}
 tc(cement,0,8.38,0,2.72,2.45,.339,48)
 tc(band,0,8.569,0,2.72,2.72,.115,48)
 tc(cement,0,10.446,0,2.157,2.157,3.68,64)
 for(let y of [8.698,12.29])tc(band,0,y,0,2.217,2.217,.137,64)
 tc(cement,0,12.495,0,.86,2.19,.312,48)
 tc(iron,0,12.783,0,.595,.595,.32,28)
 for(let y of [8.89,9.347])mesh(tower,new T.TorusGeometry(2.649,.022,6,48),iron,0,y,0,PI/2)
 for(let i=0;i<24;i++){
 let a=i*PI/12;tc(iron,2.649*Math.sin(a),8.989,2.649*Math.cos(a),.023,.023,.848,6)}
 for(let s of [-1,1]){
 tc(iron,s*.29,10.86,2.238,.028,.028,4.557)
 tc(s===1?0x59666a:0x7f5940,s*1.67,4.282,-.65,.104,.104,8.499)}
 for(let i=0;i<15;i++)bar(-.29,8.942+i*.28,2.243,.29,8.942+i*.28,2.243,.021)
 for(let i=0;i<38;i++){
 let a=i*2.4,h=.313+1.9*Math.pow(Math.sin(i*16),4)
 let stain=tb(i%3?0x8c826e:0x786b51,2.159*Math.sin(a),12.2-h/2,2.159*Math.cos(a),.045+(i%4)*.032,h,.009)
 stain.rotation.y=a}
 lit(tower,0,8,2.73,0xffd084,6,8)
 // Hapsi pump, round basin, drain and water pot.
 const pump=group(scene,pumpX,.03,pumpZ);pump.rotation.y=.538
 block(pumpX,pumpZ,1.81,1.81)
 const pc=(m,...a)=>cyl(pump,m,...a)
 pc(plinth,0,.086,0,1.09,1.151,.169,44)
 pc(0x365656,0,.176,0,.951,.951,.022,44)
 mesh(pump,new T.TorusGeometry(1.018,.079,9,48),cement,0,.202,0,PI/2)
 pc(band,0,.219,0,.234,.424,.152)
 pc(steel,0,.764,0,.118,.146,1.012,16)
 for(let y of [.351,1.023,1.25])pc(iron,0,y,0,.164,.164,.047)
 box(pump,steel,0,1.531,0,.293,.563,.26,0,0,.084)
 rod3(pump,steel,.086,1.117,0,.553,1.16,0,.058)
 pc(steel,.553,1.093,0,.064,.064,.179)
 pc(iron,.553,1.005,0,.052,.052,.008)
 rod3(pump,iron,0,1.528,-.181,0,1.528,.181,.057)
 pc(steel,.56,.414,0,.246,.175,.44,24);pc(iron,.56,.636,0,.258,.258,.027,24)
 pc(0x4c8796,.56,.654,0,.222,.222,.012,24)
 lit(pump,.7,2.67,.93,0xffda9e,2.2,4)
}
point(-6.2,-25.8,'Gram Panchayat')

point(-3,1,'Kaka Chai');point(0,-14,'Shivaji Chowk');point(4,-24,'Gram Bank');point(-31,-53,'Ganesh Mandir');point(45,-17,'Farm trail');point(0,-72,'Forest road')
let mapOpen=false
// Painted atlas landmarks in a shared 100-unit coordinate system.
function miniature(k,type,x,y,size){
 k.save()
 k.translate(x,y);k.scale(size/100,size/100);k.translate(-50,-50)
 k.lineJoin='round';k.lineCap='round';k.globalAlpha*=.99
 const ink='#553c29',coal='#3d332b',timber='#955b38',cream='#fff1bf',sand='#dbb16e',blue='#4c7c87',red='#b84b31',leaf='#7d9242',gold='#edaf47',chalk='#fff8da',deep='#354d47'
 const paint=(p,c,s=ink,w=1.65)=>{if(c){k.fillStyle=c;k.fill(p)}if(s){k.strokeStyle=s;k.lineWidth=w;k.stroke(p)}}
 const path=(d,...a)=>paint(new Path2D(d),...a)
 const line=(d,s=ink,w=1.65)=>path(d,null,s,w)
 const rect=(a,b,w,h,...args)=>{let p=new Path2D();p.rect(a,b,w,h);paint(p,...args)}
 const oval=(a,b,r,h,...args)=>{let p=new Path2D();p.ellipse(a,b,r,h,0,0,Math.PI*2);paint(p,...args)}
 const wash=(a,b,w,c,d)=>{let g=k.createLinearGradient(a,b,a+w,b+w*.41);g.addColorStop(0,c);g.addColorStop(1,d);return g}
 function place(a,b,s,fn){k.save();k.translate(a,b);k.scale(s,Math.abs(s));fn();k.restore()}
 function shadow(a=53,b=80,w=44,h=11){k.save();k.translate(a,b);k.scale(w,h);let g=k.createRadialGradient(0,0,.3,0,0,1);g.addColorStop(0,'#422c26a3');g.addColorStop(1,'#492b2210');oval(0,0,1,1,g,null);k.restore()}
 function flag(a,b,t=false){line('M'+a+' '+b+'v-26',ink,1.95);place(a,b-26,1,()=>{
 if(t){for(let i=0;i<3;i++)place(0,i*3.9,1,()=>path('M0 0Q6 -3 16 0V4Q8 1 0 4Z',['#e58938',chalk,'#54813f'][i],null));oval(8,4.4,1.4,1.45,deep,null);line('M0 0Q6 -3 16 0V12Q8 9 0 12',ink,.9)}
 else path('M0 0Q8 3 19 -1L11 5L18 9Q9 12 0 9Z','#f17a24',ink,1.23)})}
 function bush(a,b,s){
 place(a,b,s,()=>{
 path('M-8 7Q-16 4 -11 -2Q-11 -9 -5 -8Q0 -15 6 -8Q13 -9 12 -2Q18 5 8 8Q1 13 -8 7Z',wash(-6,-7,17,'#bbc75c','#517036'), '#4d4c2a',1.4)
 path('M-10 2Q-7 -9 1 -9Q6 -9 7 -5L1 -5L-2 -1L-4 -3Z','#d3cd69aa',null)
 line('M-7 4q4 3 6 1M5 -1q2 3 6 2','#35542599',1.5)})}
 function tree(){
 shadow(55,90,30,8)
 path('M40 91Q46 81 44 65L23 44L46 58L50 35L53 62L75 42L58 64Q50 78 59 91L50 88Z',timber)
 line('M46 85L49 64L46 60',sand)
 for(let [a,b,r] of [[38,34,1.8],[62,32,1.7],[43,49,1.64],[67,46,1.48],[26,43,1.37],[48,22,1.41],[57,39,1.2],[37,30,.98]])bush(a,b,r)
 }
 function dome(a,b,r,col=chalk,shade='#b4ae93'){
 place(a,b,r/25,()=>{
 path('M-25 0Q-24 -22 0 -27Q24 -22 25 0Q0 10 -25 0Z',wash(-16,-18,34,col,shade))
 line('M-17 -6Q-14 -19 -2 -23',col,2);oval(0,1,26,5,shade)
 path('M-26 -1Q0 6 26 -1V4Q0 12 -26 4Z',col)
 line('M0 -27V-34');oval(0,-29,2.25,2.5,gold)})}
 function arch(a,b,w,h,c=deep){
 place(a,b,1,()=>{path('M0 0V-'+(h-w*.55)+'q0 -'+(w*.5)+' '+w*.5+' -'+w*.69+'q'+w*.5+' '+w*.19+' '+w*.5+' '+w*.69+'V0Z',c,ink,1.45)
 line('M2 -1V-'+(h-w*.54),sand,1.1)})}
 function tiles(c=red,d='#783b2b'){
 path('M5 35L30 15L87 28L67 50Z',wash(10,16,56,c,d))
 path('M87 28L97 40L67 50Z',d)
 for(let i=0;i<14;i++){let X=8+i*4.13;line('M'+X+' '+(35+i*.978)+'l'+(24-i*.286)+' -20','#64261e86',1.15)}
 for(let i=1;i<4;i++)line('M'+(6+i*5.6)+' '+(35-5*i)+'l58 13','#ffd17d69',1)
 line('M29 15L87 28','#743b26',3.9);line('M29 14L87 27','#ffc378',1.83)
 line('M5 35L67 50L97 40',ink,2.8)}
 function building(t){
 let flat=['home','clinic','panchayat'].includes(t),store=['market','shop'].includes(t)
 let wall=({school:'#efc060',home:'#fff8df',panchayat:'#efbe78',clinic:'#f7eed8',post:'#eac197',mill:'#d3b483'})[t]||'#e1bb88'
 path('M6 71L66 90L98 75L38 61Z','#aa8962')
 path('M10 70V34L65 47V86Z',wash(12,33,65,wall,flat?'#e6d4ab':'#cb8e58'))
 path('M65 47L86 28L94 38V72L65 86Z',flat?'#b6ac91':'#ab7550')
 path('M11 36L65 47L93 38V44L65 55L11 41Z','#503a284f',null)
 for(let j=0;j<2;j++){let X=70+j*13,Y=57-j*6;place(X,Y,1,()=>{path('M0 0L7 -3V9L0 12Z',deep);line('M3 0V8',sand,1)})}
 k.save();k.transform(1,.27,0,1,10,34)
 rect(0,32,55,4,t==='panchayat'?red:timber)
 if(t==='school'||t==='panchayat'){
 for(let X of [5,23,41]){arch(X,33,10,21,X===23?timber:deep);line('M'+(X+5)+' 18v13',gold,1)}
 for(let X of [0,18,36,53])rect(X,5,2,28,t==='school'?cream:red,ink,1.1)
 }else if(t==='home'){
 for(let X of [4,13])rect(X,13,6,10,deep)
 rect(23,5,16,29,coal);rect(41,12,13,22,'#e0ceb0')
 for(let X=24;X<39;X+=3)rect(X,6,.66,27,'#948574',null)
 for(let Y=14;Y<34;Y+=3)rect(42,Y,11,.64,'#90745e',null)
 }else if(store){rect(4,9,47,24,coal);rect(3,25,49,9,timber)}
 else {rect(21,13,13,21,timber);rect(24,15,7,19,coal)
 for(let X of [5,39]){rect(X,14,10,12,deep);rect(X-1,25,12,2,sand);line('M'+(X+5)+' 14v10',cream,.95)}}
 if(t==='clinic'||t==='post'||t==='panchayat'){
 rect(3,2,49,9,t==='post'?red:cream)
 if(t==='clinic'){rect(22,2,12,9,chalk,null);line('M28 2v9M24 6h8',red,3)}
 if(t==='post')path('M23 4L28 7L34 4V10H23Z',cream,null)
 if(t==='panchayat')for(let X=7;X<49;X+=3.4)rect(X,5,2.4,3,timber,null)}
 k.restore()
 if(flat){
 path('M7 30L36 21L97 34L66 45Z','#d6c7aa')
 path('M7 30L66 45L97 34V40L66 51L7 36Z',t==='home'?deep:t==='clinic'?blue:red)
 line('M8 29L66 44L97 33',chalk,1.8)
 if(t==='home')line('M12 30V22L66 35L93 26V34M66 35V44M34 27V36')
 if(t==='clinic'){rect(24,21,16,16,chalk);line('M32 23V35M26 29H38',red,4)}
 }else tiles(t==='mill'?'#9eab9f':'#cf6c41',t==='mill'?'#647575':'#914b35')
 if(store){
 for(let i=0;i<8;i++)place(11+i*6.56,46+i*1.71,1,()=>{
 path('M0 0L7 2L0 13Q-4 17 -7 11Z',i%2?cream:t==='shop'?blue:red,ink,1)})
 path('M5 63L58 77L58 86L5 71Z',timber)
 for(let i=0;i<11;i++)oval(8+i*4.65,62+i*1.21,2.8,2.6,[gold,'#cf5c2c','#96a93d'][i%3],ink,.67)
 }else path('M29 75L45 80L39 85L22 80Z','#cbb999')
 if(t==='school'||t==='panchayat')flag(70,40,true)
 if(t==='school'){path('M20 40L37 26L55 49L55 52L20 43Z',cream);line('M17 41L37 24L57 50',red,3.8);oval(37,39,4,4,coal)}
 if(t==='home')place(30,30,1,()=>{line('M0 0V-20');path('M0 -20L-11 -17V-7L0 -11Z','#255499')})
 if(t==='post'){rect(76,65,10,15,red);oval(81,65,5,3,red);line('M78 68H84',ink,2)}
 if(t==='mill'){path('M65 51L87 55L79 67V81H72V67Z','#8b8c77');oval(76,53,11,3.2,sand);oval(86,79,5,7,'#e4c280')}
 if(!store)bush(11,70,.67)
 }
 shadow()
 switch(type){
 case 'tree':tree();break
 case 'palm':
 path('M48 91Q57 61 43 30L48 29Q64 58 57 92Z','#a37a47')
 for(let i=0;i<6;i++)line('M'+(52+i*.18)+' '+(50+7*i)+'l4 1','#62492a',1)
 for(let j=0;j<2;j++)place(45,30,j?-1:1,()=>{for(let i=0;i<4;i++){k.save();k.rotate(i*.48-.35);path('M0 0Q24 -22 43 2L28 -4L29 0L15 -4L16 0Z',i%2?leaf:'#98a447','#4b512b');k.restore()}})
 break
 case 'swing':
 place(0,5,.93,tree)
 line('M47 47L87 41',timber,6)
 line('M64 45L61 85M82 42L79 82',ink,1.8)
 path('M56 84L79 80L85 84L60 89Z',timber);break
 case 'vihar':
 path('M11 77L10 55L50 43L90 53V75L53 90Z',chalk)
 path('M53 90V65L90 53V76Z','#c4bfae')
 path('M9 54L49 44L92 53L53 67Z','#b9b49c')
 rect(22,40,56,18,'#ccc7ac');for(let i=0;i<6;i++)rect(24+i*9,42,5,12,deep)
 dome(50,38,30);line('M20 41Q49 50 80 41','#2b648d',4)
 arch(36,86,18,23);oval(45,78,5,4,gold);oval(45,71,3,3,gold)
 for(let X of [31,58])rect(X,59,4,30,blue)
 path('M28 57Q42 48 64 55V63Q45 57 28 64Z','#3981a7')
 line('M81 78V20')
 for(let i=0;i<5;i++)rect(81+i*3,20,3,12,[blue,gold,red,chalk,'#ef862b'][i],null)
 rect(81,34,17,11,'#254a89');oval(89,39,3,3,cream,null);break
 case 'masjid':
 path('M14 72V47L52 37L86 48V73L53 88Z',chalk)
 path('M53 88V61L86 48V73Z','#ccc5a7')
 dome(49,46,24,'#83ac78','#29674f')
 for(let i=0;i<3;i++)arch(21+i*12,75+i*4,10,i===1?22:17)
 for(let a of [12,83])place(a,a===12?70:75,1,()=>{
 path('M-5 0L-4 -48H4L5 0Z',cream);for(let y of [-46,-32,-16])rect(-6,y,12,3,'#34725c')
 dome(0,-48,7,'#69a77d','#306952')})
 break
 case 'mandir':
 path('M7 76L48 61L94 75L57 94Z',sand)
 for(let [a,h] of [[32,35],[70,46],[50,15]])place(a,h,a===50?1:.66,()=>{
 path('M-19 62L-18 40Q-11 33 0 0Q10 32 18 40V62Z',wash(-13,22,30,'#ffc375','#ba5c35'))
 for(let i=0;i<5;i++){let X=3+i*3;line('M-'+X+' '+(10+i*7)+'h'+X*2,'#894a2a',1.7)}
 rect(-20,39,40,5,'#ca663e');arch(-7,64,14,15,coal);oval(0,0,3,3,gold)})
 flag(50,17,false);break
 case 'statue':
 oval(50,78,45,15,'#b39972');oval(50,74,45,15,'#ecdbaa');oval(50,76,32,9,'#9e8a51')
 for(let X of [10,90])flag(X,75)
 path('M28 76V60L66 57L74 63V77L55 83Z',sand);path('M55 83V66L74 63V77Z',timber)
 path('M23 59L48 54L76 59L58 68Z','#b38e5c')
 line('M32 58L39 48L35 41M55 63L61 55L57 41M61 43L72 48L68 55M28 56Q28 38 37 39',coal,4.7)
 oval(48,42,18,9,'#624535',coal)
 path('M54 38L65 21L70 18L77 30L74 32L68 29L64 45Z','#795442',coal)
 path('M36 37L41 21L50 20L54 39L44 38L42 51L37 50L41 39Z','#64412b',coal)
 oval(46,17,5,6,'#684731',coal);oval(45,13,6,3,'#885c3d',coal)
 line('M48 24L53 31L65 32M42 24L31 14',coal,4)
 line('M31 15Q25 10 24 1',ink,2.6);line('M43 22L46 31L50 25M58 35L62 42',gold,2.1)
 break
 case 'bus':
 path('M7 59V33L70 48V77Z',red);path('M7 33L31 23L94 36L70 48Z','#dbc3a2')
 path('M70 48L94 36V66L70 77Z','#973725')
 for(let i=0;i<7;i++)place(10+i*8.5,36+i*2,1,()=>path('M0 0L7 2V12L0 10Z',deep))
 path('M72 50L92 40V53L72 62Z',deep);line('M73 57L82 47M81 59L90 50','#9db1a0',1.5)
 line('M8 49L68 65',sand,2);line('M73 72L93 62',ink,3)
 for(let i of [17,58]){oval(i,58+(i-17)*.28,6,8,coal);oval(i,58+(i-17)*.28,3,4,'#a4997b')}
 for(let i of [75,90])oval(i,i===75?66:59,2,1.8,cream);break
 case 'well':
 path('M17 56V76Q49 97 83 76V56Z','#ac9270');line('M17 65Q50 84 83 65M32 72V82M63 61V72',ink,1.3)
 oval(50,56,34,12,'#dfcca3');oval(50,56,26,8,blue)
 line('M23 59V23H77V59',ink,6);line('M23 59V23H77V59',timber,3)
 oval(51,23,7,8,sand);line('M51 24V54');path('M45 44H58L56 54H47Z',timber);break
 case 'boat':
 path('M4 61Q53 45 96 25Q84 56 66 65Q29 77 4 61Z','#ab693b')
 path('M4 61Q46 29 96 25Q59 60 4 61Z','#71452b')
 for(let j=0;j<4;j++)line('M'+(19+j*15)+' '+(53-j*6)+'l10 5','#d49c55',3)
 line('M64 33L28 80',ink,2.3);line('M33 74L27 81',timber,5);break
 case 'cow':
 for(let i of [25,37,57,66])line('M'+i+' 53l-3 23',coal,5)
 path('M20 45Q24 32 40 39L53 36Q61 21 69 37L73 54Q60 70 29 60Q17 57 20 45Z',cream)
 path('M23 40Q36 34 40 45L32 54L23 50ZM55 42L60 51L55 59L47 50Z',coal)
 line('M21 44Q12 50 14 69M71 39Q59 39 60 25M78 39Q87 36 87 24',ink,3)
 oval(75,45,10,12,chalk);oval(79,54,8,5,'#ad7562');oval(71,43,1.7,1.7,coal)
 line('M63 42L65 56',red,3);oval(65,57,3,3,gold);break
 case 'mountain':
 path('M4 78L25 38L35 46L54 14L91 70L70 84L32 88Z',wash(30,36,40,'#b9bd7d','#76784d'))
 path('M54 14L58 47L45 61L62 80L87 71Z','#69584480',null)
 line('M11 78L60 70L39 57L55 44L49 36','#ead391',4)
 for(let X of [16,32,75])bush(X,78,.8)
 flag(54,20);break
 default:building(type)
 }
 k.restore()
}
const atlas=$('atlas'),pins=[],focusPin=$('pinFocus')
const iconTypes='statue home panchayat well gate panchayat vihar masjid mandir school post clinic shop mill shop boat well bus shop cow market shop swing palm cow cow school cow auto tree tree palm mountain mandir boat mountain house house'.split(' ')
function atlasIcon(k,i,u,v,size){
 if(i!==4&&i!==28)return miniature(k,iconTypes[i],u,v,size)
 k.save();k.translate(u,v);k.scale(size/100,size/100)
 function box(x,y,w,h,c){k.fillStyle=c;k.strokeStyle='#4a3526';k.lineWidth=2;k.fillRect(x,y,w,h);k.strokeRect(x,y,w,h)}
 if(i===4){for(let x of [-39,25]){box(x,-20,14,52,'#d59654');box(x-3,23,20,10,'#865232')}
 box(-44,-27,88,20,'#254d3a');box(-48,-32,96,6,'#efac52');k.fillStyle='#ffe8a2';k.font='bold 13px sans-serif';k.textAlign='center';k.fillText('खाकटा',0,-12)}
 else{box(-35,-21,61,48,'#292e31');box(-39,-26,67,10,'#fdac21');box(-29,-13,32,22,'#92b1ac');box(9,-13,17,22,'#809c91');box(-36,9,72,14,'#ffbf31');for(let x of [-26,14])box(x,21,13,12,'#272826')}
 k.restore()
}
function toggleMap(){
 document.body.classList.remove('clean');mapOpen=!mapOpen;keys={};$('atlasWrap').hidden=!mapOpen;document.body.classList.toggle('mapOn',mapOpen)
 if(mapOpen){where(x,z,yaw);focusPin.hidden=true;paintMap()}
}
$('showMap').onclick=$('atlasExit').onclick=toggleMap
function highlight(i){
 let a=pins.find(p=>p.i===i)
 focusPin.hidden=!a
 if(a){focusPin.style.left=atlas.offsetLeft+a.u*atlas.clientWidth/1600+'px';focusPin.style.top=atlas.offsetTop+a.v*atlas.clientHeight/960+'px'}
}
function makeEntry(o,i){
 let btn=document.createElement('button'),c=document.createElement('canvas')
 c.width=c.height=92;atlasIcon(c.getContext('2d'),i,46,46,90)
 btn.append(c,o.name);btn.onclick=()=>travel(o);btn.onmouseenter=btn.onfocus=()=>highlight(i);btn.onmouseleave=()=>highlight(-1)
 let rank=[0,1,29,4,17,28,2,6,8,9,15,20,32,33,34,35,30,31].indexOf(i)
 btn.style.order=rank<0?100+i:rank;return btn
}
function hitPin(e){
 const r=atlas.getBoundingClientRect(),a=(e.clientX-r.left)*1600/r.width,b=(e.clientY-r.top)*960/r.height
 return pins.find(p=>Math.abs(a-p.u)<p.w&&b>p.v-p.h&&b<p.v+12)
}
atlas.onpointermove=e=>{let p=hitPin(e);atlas.style.cursor=p?'pointer':'default';highlight(p?.i)}
atlas.onclick = e=>{let p=hitPin(e);if(p)travel(stops[p.i])}
let chartCache=null
function paintMap(){
 let mobile=innerHeight>=innerWidth,left=mobile?0:Math.round(($('placesList').parentNode.getBoundingClientRect().right+6)/innerWidth*1600)
 let k=atlas.getContext('2d',{willReadFrequently:true}),W=1600,H=960,f=(W-left)/W
 atlas.width=2880;atlas.height=1728;k.scale(1.8,1.8);k.translate(left,0);k.scale(f,1)

 let seed=1312,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),col=a=>a[Math.floor(R()*a.length)]
 function axis(pts){return t=>{let j=2;while(j<pts.length-2&&t>pts[j])j+=2;return pts[j-1]+(t-pts[j-2])*(pts[j+1]-pts[j-1])/(pts[j]-pts[j-2])}}
 const X=axis([-245,5,-160,224,-100,368,-76,432,-60,495,-41,545,-31,604,-18,673,-9,753,0,831,10,941,30,1055,45,1130,74,1204,95,1308,144,1434,225,1590])
 const Z=axis([-180,8,-130,96,-100,155,-75,212,-50,280,-22,386,-14,463,0,552,18,638,47,718,100,814,145,926])
 function project(a){return a.map(([u,v])=>[X(u),Z(v)])}
 function line(arr,c,w,fill){k.beginPath();for(let a of arr)k.lineTo(...a);if(fill){k.closePath();k.fillStyle=fill;k.fill()}if(w){k.strokeStyle=c;k.lineWidth=w;k.stroke()}}
 function oval(x,y,w,h,c){k.fillStyle=c;k.beginPath();k.ellipse(x,y,w,h,0,0,7);k.fill()}
 function pond(x,y,w,h){for(let j=0;j<3;j++)oval(x,y,w-5*j,h-4*j,['#6f803c','#d7bd7a','#549699'][j])
 for(let i=0;i<60;i++)oval(x+(R()-.5)*w*1.4,y+(R()-.5)*h*1.1,R()*11,.86,'#cff9dc64')}
 k.lineJoin=k.lineCap='round'
 if(chartCache){
 // Rescale the stored panorama and its targets together on viewport changes.
 let scale=(1600-left)/(1600-chartCache.left)
 for(let p of pins){p.u=left+(p.u-chartCache.pinLeft)*f/chartCache.pinScale;p.w*=f/chartCache.pinScale}
 chartCache.pinScale=f;chartCache.pinLeft=left
 
 k.save();k.resetTransform();k.fillStyle='#458184';k.fillRect(0,0,atlas.width,atlas.height);k.drawImage(chartCache,1.8*(left-scale*chartCache.left),0,atlas.width*scale,atlas.height);k.restore()
 }else{
 pins.length=0
 k.fillStyle='#458184';k.fillRect(-900,0,2500,H)
 for(let j=0;j<5000;j++)oval(R()*2400-800,R()*960,1+R()*30,.3+R()*1.8,col(['#1e585e25','#d4f3c923']))
 let coast=project(boundsPath)
 for(let [w,c] of [[47,'#72b0a4'],[29,'#afc8ac'],[21,'#6a6243'],[16,'#dbbb7c']])line(coast,c,w)
 line(coast,'#887544',3,'#a8af5b');k.save();k.clip()
 for(let i=0;i<3700;i++)oval(R()*1600,R()*955,4+R()*50,4+R()*28,col(['#f9d68529','#4f6e3526','#95784d16']))
 const cached={}
 function field(u,v,w,h,t,fruit=false){
 k.save();k.translate(u,v);k.rotate(t)
 let corners=[[1,4],[w,-1],[w-5,h],[6,h-2]]
 line(corners,'#ebc585',6,fruit?'#7c8b39':col(['#d6aa57','#889844','#afbd59','#c88c51','#e4c767','#73944b']))
 line(corners,'#78642f',1.4);k.clip()
 for(let x=4;x<w;x+=7){line([[x,0],[x+7,h]],'#513e253e',3);line([[x+3,0],[x+10,h]],'#fff6a540',2)}
 for(let j=0;j<120;j++)oval(w*R(),h*R(),2,1,'#fff8bd45')
 if(fruit)for(let y=12;y<h;y+=21)for(let x=16;x<w;x+=22){tile(k,'tree',x,y,30);for(let j=0;j<5;j++)oval(x+R()*14-7,y-5+R()*7,2,2,u>1440?'#ff9336':'#ffca45')}
 k.restore()
 }
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){
 let u=i*110+R()*18,v=j*99+R()*18;if(u<400&&v<505||u>1305&&v<445)continue
 field(u,v,90+R()*23,78+R()*19,(R()-.5)*.64)}
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)field(1325+i*114,143+j*86,111,84,-.09,j>0)
 for(let [a,b,w,h] of [[837,477,396,188],[421,453,121,87],[1199,472,149,107],[460,692,158,63],[818,841,237,62],[174,307,179,236]]){
 let g=k.createRadialGradient(a,b,0,a,b,w);g.addColorStop(0,'#f0d197');g.addColorStop(.8,'#dabb7e');g.addColorStop(1,'#dabb7e00')
 k.save();k.translate(a,b);k.scale(1,h/w);k.translate(-a,-b);oval(a,b,w,w,g);k.restore()}
 function tile(k,type,u,v,s){
 let c=cached[type];if(!c){c=cached[type]=document.createElement('canvas');c.width=c.height=180;miniature(c.getContext('2d'),type,90,90,170)}
 k.drawImage(c,u-s*.5,v-s*.5,s,s)}
 for(let i=0;i<430;i++)tile(k,'tree',R()*1640,10+R()*123,34+R()*50)
 for(let i=0;i<60;i++)tile(k,'mountain',50+R()*282,90+R()*320,68+R()*137)
 for(let i=0;i<650;i++){
 let u=R()*1600,v=R()*940
 if(u>1300&&v<390||u>425&&u<1200&&v>325&&v<635)continue
 tile(k,'tree',u,v,21+R()*43)}
 let river=project([[-110,-126],[-75,-117],[-54,-120],[-25,-112],[0,-119],[7,-118],[18,-113],[44,-125],[68,-124],[93,-115]])
 for(let [c,w] of [['#646338',57],['#d1bc86',52],['#447876',44],['#68a5a1',37],['#aad7bb70',13]])line(river,c,w)
 let ways=trails.map(([w,arr,d])=>[project(arr),d?6:7+w*1.32,d]);ways.push([project(hillRoad),10,false])
 for(let j of [0,1,2])for(let [arr,w,d] of ways)line(arr,['#816339','#e5c589',d?'#eac082':'#928770'][j],w+[6,4,0][j])
 for(let [arr,w,d] of ways)if(!d)line(arr,'#f7d89955',w*.59)
 for(let [a,b] of sites)tile(k,'house',X(a),Z(b)-12,34+R()*32)
 for(let i=0;i<65;i++){let u=450+R()*745,v=309+R()*390;tile(k,'tree',u,v,18+R()*32)}
 pond(143,268,76,47)
 for(let i=0;i<4;i++)oval(831,466,77-9*i,52-6*i,['#685831','#e7c778','#867b64','#8b953e'][i])
 k.restore()
 const data=[
 [34,129,277,0,'Summit Lake'],[33,222,174,104,'Hill Mandir'],[35,249,332,59,'Village Overlook'],[32,381,246,0,'Ghat Road'],
 [15,809,104,96,'Nadi Ghat'],[16,973,157,66,'Well'],[8,600,219,112,'Ganesh Mandir'],[13,501,325,72,'Flour Mill'],
 [7,392,431,124,'Masjid'],[22,527,495,87,'Banyan Swing'],[9,424,656,133,'Village School'],
 [2,742,320,103,'Gram Panchayat'],[5,925,318,80,'Gram Bank'],[10,638,406,77,'Post Office'],[14,654,539,69,'Tailor'],
 [19,1024,402,85,'Animal Yard'],[20,1012,530,97,'Fruit Market'],[21,781,581,76,'Kaka Chai'],[11,1141,595,98,'Clinic & Ayurveda'],
 [1,1171,404,104,'Home'],[6,1302,463,102,'Buddha Vihar'],[29,1441,364,73,'Gawarguru Farms'],[31,1464,162,0,'Sugarcane'],[30,1408,240,0,'Mango Orchard'],
 [12,1039,681,71,'Tyre Repair'],[38,562,394,0,'Roadwork'],[37,727,730,70,'South Hamlet'],[4,831,778,91,'Village Gate'],[17,1009,866,89,'ST Bus Stand'],[28,672,860,81,'Auto Stand'],[0,831,431,115,'Shivaji Maharaj Chowk']]
 for(let [i,u,v,s] of data)if(s)atlasIcon(k,i,u,v,s)
 let pixels=k.getImageData(0,0,atlas.width,atlas.height),p=pixels.data
 for(let j=0;j<p.length;j+=4){let n=(R()-.5)*19;p[j]+=n;p[j+1]+=n;p[j+2]+=n}
 k.putImageData(pixels,0,0)
 for(let [i,u,v,s,t] of data){
 let y=v+s*.42+11;k.font='bold '+([0,29,1].includes(i)?23:20)+'px sans-serif';k.textAlign='center';k.textBaseline='middle'
 let w=k.measureText(t).width/2
 k.lineWidth=7;k.strokeStyle='#fff0c8ed';k.shadowColor='#735629';k.shadowBlur=8;k.strokeText(t,u+7,y);k.shadowBlur=0;k.fillStyle='#302417';k.fillText(t,u+7,y)
 oval(u-w-6,y,8,8,'#6d451b');oval(u-w-6,y,6,6,'#ffca47');oval(u-w-7,y-1,3,3,'#ffeda2')
 pins.push({i,u:left+f*u,v:y,w:Math.max(w+19,s*.43)*f,h:s*.88+19})}
 chartCache=document.createElement("canvas");chartCache.width=atlas.width;chartCache.height=atlas.height;chartCache.left=chartCache.pinLeft=left;chartCache.pinScale=f
 chartCache.getContext("2d",{willReadFrequently:true}).drawImage(atlas,0,0)
 }
 let px=X(x),py=Z(z)
 k.translate(px,py);k.rotate(-yaw);k.shadowBlur=12;k.shadowColor='#123'
 line([[0,-20],[14,16],[0,10],[-14,16]],'#fff',4,'#109edd')
}

let previous=''
function where(x,z,yaw){
 let closest=(Math.abs(x-74)<8&&Math.abs(z+23)<12)?places.find(p=>p.name==='Home'):(x<2.1&&x> -14&&Math.abs(z+25.25)<5.9&&Math.sin(yaw)>.63)?places.find(p=>p.name==='Gram Panchayat'):places.find(p=>Math.hypot(p.x-x,p.z-z)<5.1);if(closest)closest.seen=true
 let name=closest?.name||(z<-69?'Forest road':Math.abs(x)>39?'Farmland':Math.abs(x)>12?'Village lanes':'Main road')
 let dest=null,distTo=6.5
 for(let o of stops){let d=Math.hypot(x-o.a,z-o.b);if(d<distTo){distTo=d;dest=o}}
 if(dest)dest.visited=true
 if(dest)name=dest.name
 let text='<strong>KHAKATA　 /　 '+stops.filter(p=>p.visited).length+' OF '+stops.length+'</strong>'+name
 if(previous!==text)$('stamp').innerHTML=previous=text}

// Alley gardens. Each twig atlas stores a different growth habit and alpha silhouette.
{
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,TAU=PI*2,C=Math.cos,S=Math.sin
let state=290117
const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)], range=(a,b)=>a+(b-a)*rand(),j=n=>range(-n,n)
function spray(species){
 const tile=document.createElement('canvas');tile.width=tile.height=512
 const c=tile.getContext('2d');c.lineCap='round'
 function line(x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function leaf(x,y,a,len,w,l){
  c.save();c.translate(x,y);c.rotate(a)
  c.fillStyle='rgb('+l+','+l+','+l+')';c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,-len*.23,-w*.58,-len*.64,0,-len)
  c.bezierCurveTo(w*.25,-len*.64,w,-len*.3,0,0);c.fill()
  if(w>9){c.fillStyle='rgba(50,50,50,.19)';c.closePath();c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-len*.23,-w*.58,-len*.64,0,-len);c.fill();line(0,0,0,-len*.8,1.4,'#b8b8b8')}
  c.restore()
 }
 function twig(x,y,a,len,N,w,pine){
  const u=x+S(a)*len,v=y-C(a)*len
  line(x,y,u,v,w,'#685b48')
  for(let n=0;n<N;n++){
   let t=n/N,dx=x+(u-x)*t,dy=y+(v-y)*t
   if(pine)for(let k=0;k<18;k++)leaf(dx+j(3),dy+j(3),a+j(1.45),range(29,69),range(1,3),Math.floor(range(115,245)))
   else for(let s of [-1,1])leaf(dx+j(7),dy+j(8),a+s*range(.52,1.59),range(26,62)*(1-.22*t),range(10,25),Math.floor(range(142,250)))
  }
  leaf(u,v,a,55,23,220)
 }
 if(species===0||species===1){
  let pine=species===1
  for(let i=0;i<9;i++){
   let f=i/9,x=256+S(f*4)*24,y=512-f*340
   line(x,y,256+S((f+.111)*4)*24,y-38,8-6*f,'#6f6454')
   for(let s of [-1,1])twig(x,y,s*(.73+j(.39)),range(115,185)*(1-.4*f),pine?7:4,4-2*f,pine)
  }
  twig(249,178,0,103,6,3,pine)
 }else if(species===2){
  for(let i=0;i<40;i++)leaf(255+j(138),512,j(.34),range(79,470),range(3,11),Math.floor(range(135,255)))
 }else if(species===3){
  for(let i=0;i<10;i++){
   let x=255+j(42),y=512-i*42;line(255,512,x,y,4,"#989677")
   for(let s of [-1,1]){let u=x+s*range(55,120),v=y-range(12,44)
    line(x,y,u,v,7,'#858580');leaf(u,v,s*range(.4,2),range(46,102),range(43,71),Math.floor(range(137,255)))}
  }
 }else{
  for(let i=0;i<76;i++){
   let t=rand()*TAU,r=Math.sqrt(rand())*197,x=256+C(t)*r,y=256+S(t)*r
   for(let k=0;k<4;k++)leaf(x,y,k*PI/2+t,range(28,55),37,Math.floor(range(155,255)))
   c.fillStyle='#ffebbf';c.fillRect(x-4,y-4,8,8)
  }
 }
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.36,vertexColors:true})
}
const foliage=Array.from({length:5},(_,i)=>spray(i))
const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function batch(){return {p:[],n:[],c:[],uv:[],i:[]}}
function commit(parent,b,m){
 if(!b.i.length)return
 const g=new T.BufferGeometry()
 for(let [name,ar,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(ar,size))
 g.setIndex(b.i)
 const mesh=new T.Mesh(g,m);parent.add(mesh)
}
const tint=(hex,f=1)=>new T.Color(hex).multiplyScalar(f)

for(let z of [-78,-70,-53,-46,-31,-28,-4,5,26,23])for(let sign of [-1,1])treeSpots.push([sign*(z===5?5.38:3.95),(sign<0&&z===-31?-38:z)+rand()*1.1])
for(let i=0;i<335;i++){
 let x=rand()*226-113,z=rand()*192-122;if(x< -91||x>101||roadNear(x,z,1.6))continue; if(Math.abs(x)>64&&Math.abs(x)<94&&z<-5&&z>-34||z<-103||Math.hypot(x-12,z+96)<5||x>-92&&x<19&&z>31&&z<47||Math.abs(x)<26&&z>-31&&z<21||Math.hypot(x+46,z-3)<11)continue
 if(x<0&&x>-16&&z<-17&&z>-38)continue; if(Math.hypot(x+46,z+9)<9)continue;if(Math.abs(x)<57&&z<27&&z>-79&&rand()<.73)continue
 if(ways.some(([X,Z,w,d])=>Math.abs(x-X)<w*.5+1&&Math.abs(z-Z)<d*.5+1)||blocks.some(([X,Z,w,d])=>Math.abs(x-X)<w+1&&Math.abs(z-Z)<d+1)||fields.some(([X,Z,w,d])=>Math.abs(x-X)<w*.51&&Math.abs(z-Z)<d*.51))continue
 treeSpots.push([x,z])
}
for(let idx=0;idx<treeSpots.length;idx++){
 if(roadNear(...treeSpots[idx],.15))continue
 const [X,Z]=treeSpots[idx],base=group(scene,X,0,Z),bs=foliage.map(batch),wood=batch()
 let close=idx<20;if(Z>=5&&Z<6.2)base.scale.set(.6,.86,.6)
 base.rotation.y=close?(X<0?PI:0):rand()*TAU
 block(X,Z,.43,.43)
 function frond(type,p,dir,w,tone,rot=rand()*TAU){
  const b=bs[type],index=b.p.length/3,u=dir.clone().normalize()
  let perp=V(C(rot),0,S(rot));perp.addScaledVector(u,-u.dot(perp)).normalize().multiplyScalar(w*.5)
  const normal=perp.clone().cross(u).normalize()
  if(normal.y<0)normal.negate()
  normal.y+=.34;normal.normalize()
  for(let k=0;k<4;k++){
   const top=k>1,v=p.clone().addScaledVector(perp,k%2?1:-1)
   if(top)v.add(dir)
   b.p.push(v.x,v.y,v.z);b.n.push(normal.x,normal.y,normal.z)
   b.uv.push(k%2,+top)
   const f=top?1.1:.54;b.c.push(tone.r*f,tone.g*f,tone.b*f)
  }
  b.i.push(index,index+1,index+2,index+2,index+1,index+3)
 }
 function branch(from,to,r1,r2){
  let b=wood,n=r1>.09?10:6,a=b.p.length/3
  let dir=to.clone().sub(from).normalize(),x=dir.clone().cross(V(1,0,.36)).normalize(),y=dir.clone().cross(x)
  for(let k=0;k<n;k++){
   let t=TAU*k/n,N=x.clone().multiplyScalar(C(t)).addScaledVector(y,S(t)),col=tint(0x705746,range(.5,1.12))
   for(let i=0;i<2;i++){
    let v=(i?to:from).clone().addScaledVector(N,(i?r2:r1)*range(.96,1.08))
    b.p.push(v.x,v.y,v.z);b.n.push(N.x,N.y,N.z);b.uv.push(k/n,i);b.c.push(col.r,col.g,col.b)
   }
   let l=a+2*k,h=a+2*((k+1)%n);b.i.push(l,h,l+1,h,h+1,l+1)
  }
 }
 function tuft(center,r,pine,hex,count,shade=1){
  for(let i=0;i<count;i++){
   let t=i*2.3999,dist=Math.sqrt(rand()),dx=C(t)*dist,dz=S(t)*dist,up=(1-dist*dist)*(pine?.39:.82)
   let start=center.clone().add(V(dx*r*.32,r*(j(.12)+.28*up),dz*r*.32))
   let dir=V(dx,up+range(-.41,.34),dz).multiplyScalar(range(.67,1.01)*r)
   frond(pine?1:0,start,dir,r*range(.52,.84),tint(hex,range(.63,1.28)*shade*(.81+up*.49)))
  }
 }

 let height=range(4.8,8.2),tip=V(j(.32),height*.62,j(.32)),root=V(0,-.09,0),col=pick([0x728f39,0x49752e,0x64782c,0x668637,0x4e742f])
 branch(root,tip,.195,.088)
 for(let k=0;k<(close?11:6);k++){
 let t=k*2.4,L=range(.72,2.1),p=tip.clone().add(V(C(t)*L,range(-.58,1.85),S(t)*L)),q=tip.clone().multiplyScalar(.76)
 branch(q,p,.082,.016)
 tuft(p,range(1.46,2.12),false,col,close?26:13)
 }
 tuft(V(tip.x,height*.87,tip.z),1.7,false,col,close?32:20)
 if(close){
 for(let i=0;i<24;i++)frond(2,V(j(.49),0,j(1.8)),V(j(.24),range(.11,.49),j(.26)),.36,tint(0x849839))
 for(let i=0;i<2;i++){
 const p=V(-.5,.42,.63+i*.55)
 cyl(base,0xb75c35,p.x,.18,p.z,.205,.136,.43,12)
 cyl(base,0xc1703b,p.x,.39,p.z,.22,.22,.066,12)
 tuft(p,.42,false,0x669028,14)
 }}
 v8TreeSlots.push([X,Z,height*(Z>=5&&Z<6.2?.86:1),"village"]);
}
}

// Original shop and food cart geometry; statues are now supplied GLB geometry:
// https://sketchfab.com/3d-models/indian-street-shop-189a81402bb3442297202aea67c91dc5
// https://sketchfab.com/3d-models/motor-food-cart-rikscioluto-e502a07bf72a4a0daa6458dbe80de942
// https://sketchfab.com/3d-models/dr-bhimrao-ambedkar-730809aec0584d2a92ebd72c6b69e4b9
// https://sketchfab.com/3d-models/chhatrapati-shivaji-maharaj-statue-8246077480254cb49ef7fc8a90a99368
// Dr. Babasaheb Ambedkar Chowk: a small paved rotary outside the PHC.
const marketUpdate={shops:[],schoolCart:null,ambedkar:{x:45,z:14.3,model:'Dr_Bhimrao_Ambedkar-730809ae'},shivaji:{model:'Chhatrapati_shivaji_maharaj_Statue-82460774',location:[0,-14]}};
{
 const X=marketUpdate.ambedkar.x,Z=marketUpdate.ambedkar.z;
 road(X,Z,12.5,12.5,.026);
 const rotary=group(scene,X,.02,Z),ped=group(rotary,0,0,0),stat=group(ped,0,2.13,0);stat.rotation.y=.08;
 const blue=mat(0x194591,.52),blueDark=mat(0x122e60,.67),blueLite=mat(0x295aa4,.56),skin=mat(0xaa825c,.62),lightSkin=mat(0xc0976e,.6),hair=mat(0x252525,.62),black=mat(0x23282b,.53),cream=mat(0xece7d7,.65),tie=mat(0x942826,.58),book=mat(0x382a22,.71),gold=mat(0xcbaf70,.42),dark=mat(0x253343,.61),stone=finish('block',0xa7a7a3),bStone=finish('block',0x415b77),brass=mat(0xb99c56,.4);
 const sphere=new T.SphereGeometry(1,22,16);
 function oval(p,m,x,y,z,a,b,c,rx=0,ry=0,rz=0){let o=mesh(p,sphere,m,x,y,z,rx,ry,rz);o.scale.set(a,b,c);return o}
 function link(p,m,a,b,r0,r1){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),q=new T.Vector3(...a).addScaledVector(v,.5),o=cyl(p,m,q.x,q.y,q.z,r1,r0,v.length(),16);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function curve(p,m,r,points){mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(t=>new T.Vector3(...t))),points.length*5,r,7),m,0,0,0)}
 function shape(p,m,rows){
  let n=32,arr=[],ind=[];
  for(let j=0;j<rows.length;j++){let [y,x,z,rx,rz]=rows[j];for(let i=0;i<n;i++){let a=i*PI*2/n;arr.push(x+rx*Math.cos(a),y,z+rz*Math.sin(a));if(j){let k=j*n+i,l=j*n+(i+1)%n;ind.push(k-n,k,l-n,k,l,l-n);}}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(ind);g.computeVertexNormals();mesh(p,g,m,0,0,0)
 }
 function tri(p,m,a,b,c){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();let mm=m.clone();mm.side=T.DoubleSide;mesh(p,g,mm,0,0,0)}
 // Blue and white stone curb, planting ring, walkable road apron around a compact fenced island.
 for(let [y,r,h,m] of [[.08,2.05,.16,dark],[.19,2.03,.11,cream],[.275,1.95,.06,bStone],[.32,1.8,.055,0x7d8962]])cyl(rotary,m,0,y,0,r,r,h,64);
 for(let i=0;i<40;i++){let a=i*PI/20,g=group(rotary,0,0,0);g.rotation.y=a;
  box(g,i%2?blueLite:cream,0,.14,2.04,.309,.16,.065);
  if(i%10>=2&&i%10<=8){cyl(g,black,0,.61,1.87,.018,.022,.61,8);box(g,black,.146,.84,1.869,.285,.026,.028,0,.035,0);
   oval(g,brass,0,.92,1.87,.035,.035,.035);}
  if(i%5===0){oval(g,0x487b3c,0,.43,1.68,.20,.13,.19);for(let k=0;k<3;k++)oval(g,k%2?0xffcf61:0xe4f0d1,.095*(k-1),.54,1.69,.047,.047,.047)}
 }
 for(let [y,w,h,m] of [[.39,2.66,.15,bStone],[.55,2.43,.17,stone],[.76,2.14,.25,dark],[1.34,1.97,.92,stone],[1.88,2.13,.16,bStone],[2.03,2.27,.15,stone],[2.13,2.16,.05,black]])box(ped,m,0,y,0,w,h,w);
 for(let i=0;i<4;i++){const g=group(ped);g.rotation.y=i*PI/2;
  box(g,blueDark,0,1.31,1.003,1.82,.76,.037);
  banner(g,'डॉ. बाबासाहेब आंबेडकर',0,1.46,1.033,1.74,.34,'#123c7a','#fff8c4');
  banner(g,'संविधान निर्माते',0,1.10,1.033,1.48,.25,'#123c7a','#fff8e8');
 }
 // Exact supplied Ambedkar geometry. The source ZIP has no textures, so use new painted finish.
 exactStatue('ambedkar',stat,mat(0xffffff,.56));
 // Small Dhammachakra medallion and name on the plaza's approach.
 const dh=group(ped,0,.76,1.11);mesh(dh,new T.TorusGeometry(.15,.014,8,36),gold,0,0,0);
 for(let i=0;i<24;i++){let a=i*PI/12;rod3(dh,gold,0,0,0,.145*Math.cos(a),.145*Math.sin(a),0,.005)}
 lit(rotary,-1.4,2.18,1.5,0xffdfa4,5,4.0);lit(rotary,1.4,2.18,-1.5,0xd2e5ff,5,4);
 block(X,Z,4.15,4.15);sites.push([X,Z,8]);
}

{
// Aerial distribution. The three HV phases, bundled LV pairs and telephone
// trunks have different spans and tensions; drops end at individual eaves.
const V=(x,y,z)=>new T.Vector3(x,y,z), coal=mat(0x19191c),line=mat(0x191619,.45),iron=mat(0x454347,.59),oxide=mat(0x714d38),zinc=mat(0x979694,.5),ceramic=mat(0xbabcb2,.31),rubber=mat(0x18191b),porcelain=mat(0x465e54,.22),amber=mat(0xd7912a),silver=mat(0xd6d2c8,.26),graphite=mat(0x283335,.45);
const light=glow(0xffcf84,8), lampWhite=glow(0xffe6b4,6),darkCable=mat(0x0d1114,.61);
function rod(p,m,a,b,r,n=6){
 const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=cyl(p,m,a[0]+d.x*.5,a[1]+d.y*.5,a[2]+d.z*.5,r,r,d.length(),n);
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
// Keep the street-side runs and all poles. Bypass only the marked span
// over the mounted statue in Shivaji Chowk (world position 0, -14).
let kh24ChowkSpansOmitted=0;
function span(p,m,a,b,sag,r,n=11){
 if(p===scene){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,(-a[0]*dx+(-14-a[2])*dz)/len)):0;
  const y=a[1]+(b[1]-a[1])*t-4*sag*t*(1-t);
  if(t>.035&&t<.965&&y>4.15&&Math.hypot(a[0]+dx*t,a[2]+dz*t+14)<2.68){kh24ChowkSpansOmitted++;return;}
 }
 const A=V(...a),B=V(...b),M=A.clone().lerp(B,.5);M.y-=2*sag;
 const geo=new T.TubeGeometry(new T.QuadraticBezierCurve3(A,M,B),n,r,5,false);
 p.add(new T.Mesh(geo,m))
}
function coil(p,x,y,z,size,wire){
 const loop=new T.Mesh(new T.TorusGeometry(size,wire,5,19),darkCable);loop.position.set(x,y,z);loop.rotation.y=Math.PI*.5;p.add(loop)
}
function ins(p,x,y,z,k=1){
 cyl(p,iron,x,y+.095*k,z,.026*k,.026*k,.21*k,6);
 for(let i=0;i<3;i++)cyl(p,porcelain,x,y+(.065+.053*i)*k,z,.042*k,.076*k,.047*k,9)
 cyl(p,ceramic,x,y+.205*k,z,.046*k,.047*k,.045*k,8)
}
function lamp(p,s,h,cold){
 // Curved gooseneck, shallow spun metal bell, opal glass diffusor.
 const x=-s*1.23;
 for(let j of [-.27,.19])cyl(p,iron,0,h+j,0,.174,.174,.055,14);
 rod(p,zinc,[0,h-.27,0],[-s*.8,h+.25,0],.024);
 rod(p,iron,[0,h+.19,0],[-s*.81,h+.27,0],.048,9);
 rod(p,iron,[-s*.81,h+.27,0],[x,h+.19,0],.046,9);
 cyl(p,graphite,x,h+.118,0,.067,.091,.202,12);
 cyl(p,iron,x,h+.02,0,.09,.272,.093,16);
 cyl(p,zinc,x,h-.034,0,.275,.28,.024,16);
 cyl(p,cold?lampWhite:light,x,h-.074,0,.205,.157,.065,16);
 cyl(p,cold?lampWhite:light,x,h-.125,0,.156,.063,.039,16);
 lit(p,x,h-.31,0,cold?0xffddb3:0xffae5c,22,10);
}
const high=[13,-7,-36,-44,-63,-79],low=[1,-20,-38,-59,-75],pos=(s,z)=>center(z)+(s*3.18);
for(const s of [-1,1]){
 const stations=s<0?high:low;
 stations.forEach((z,j)=>{
  const x=pos(s,z),p=group(scene,x,0,z),h=s<0?9.46:6.88;block(x,z,.44,.44);
  cyl(p,s<0?mat(0x969187):mat(0x7a7b78),0,h*.5,0,.108,.178,h,15);
  cyl(p,iron,0,.07,0,.19,.19,.13,14);
  cyl(p,zinc,0,h,0,.114,.114,.055,12);
  for(let k=0;k<9;k++){
   let y=.43+k*.086;
   cyl(p,k%2?coal:amber,0,y,0,.182,.183,.087,13);
  }
  for(let k=0;k<7;k++){
   const y=1.48+k*.755,r=.189-y*.007;
   cyl(p,k%3?iron:zinc,0,y,0,r,r,.043,14);
   box(p,k%2?oxide:zinc,-s*r,y,0,.027,.062,.111)
  }
  // Conduit riser, clamps, utility company survey tag with enamel stripes.
  cyl(p,graphite,.096*s,2.88,.143,.031,.036,5.67,8);
  box(p,iron,-s*.166,1.89,0,.025,.406,.164);
  box(p,ceramic,-s*.183,1.9,0,.014,.36,.142);
  box(p,mat(0x275570),-s*.192,2.041,0,.008,.062,.14);
  for(let m=0;m<6;m++)box(p,iron,-s*.192,1.967-m*.037,0,.006,m===2?.022:.01,m%2?.089:.12);
  for(let i=0;i<Math.floor((h-2.5)/.46);i++){
   const dz=i%2?-.215:.215;
   box(p,iron,0,2.55+.46*i,dz,.031,.031,.213)
  }
  if(s<0){
   for(let y of [9.17,7.84]){
    box(p,iron,.33,y,0,2.49,.091,.086);
    box(p,zinc,.33,y+.044,0,2.49,.018,.145);
    for(let v of [-.83,1.48])rod(p,iron,[0,y-.58,0],[v,y,0],.024)
   }
   for(let xx of [-.67,.52,1.48])ins(p,xx,9.21,0);
   for(let xx of [-.51,.4,.86,1.27])ins(p,xx,7.88,0,.76);
   if(j%2===1){
    // Pole-mounted distribution transformer and bypass leads.
    box(p,iron,-.26,6.53,.32,.84,.091,.175);
    box(p,iron,-.26,7.14,.32,.84,.091,.175);
    cyl(p,mat(0x697271),-.4,6.85,.38,.333,.332,.972,15);
    for(let dy of [-.49,-.41,.37,.49])cyl(p,zinc,-.4,6.85+dy,.38,.353,.354,.046,16);
    for(let k=0;k<10;k++){
     const a=Math.PI*.2+k*.25;
     box(p,graphite,-.4+.34*Math.sin(a),6.83,.38+.34*Math.cos(a),.024,.61,.111,0,a)
    }
    for(let n of [-1,1]){
     ins(p,-.4+n*.163,7.35,.38);
     span(p,line,[-.4+n*.163,7.55,.38],[.3+n*.79,9.39,0],-.27,.014,7)
    }
    box(p,iron,.285,5.29,0,.288,.52,.34);
    box(p,zinc,.433,5.29,0,.021,.482,.302)
   }
  }
  box(p,iron,-s*.11,5.84,0,.868,.083,.095);
  for(let k=0;k<3;k++){
   const y=5.84+k*.275;
   box(p,iron,-s*.245,y,0,.53,.042,.08);
   cyl(p,rubber,-s*.443,y+.035,0,.056,.052,.079,9)
  }
  for(let k=0;k<3;k++)coil(p,-s*(.268+k*.026),5.58,.323,.242-.024*k,.015);
  box(p,coal,-s*.293,5.845,.356,.152,.163,.55);
  if((s<0&&j%2===1)||(s>0&&j%2===0))lamp(p,s,s<0?4.71:4.32,j===3||j===4);
  if(j>0){
   const q=stations[j-1],px=pos(s,q);
   function cable(xx,y,sag,r){
    span(scene,darkCable,[x+xx,y,z],[px+xx,y,q],sag,r,14)
   }
   if(s<0){
    for(let xx of [-.67,.52,1.48])cable(xx,9.431,.72+.073*xx,.016);
    for(let xx of [-.51,.4,.86,1.27])cable(xx,8.047,.553+.068*xx,.012);
   }
   for(let k=0;k<3;k++)cable(-s*.443,5.877+k*.275,.405+.135*k,k===0?.036:.015);
   cable(-s*.4,5.88,.525,.014)
  }
 })
}
// A connected rural distribution network: concrete poles on both main and outer lanes,
// three conductors with realistic catenary sag, low-voltage lines and house service drops.
const distribution=[];
const wireLinks=new Set();
const concrete=mat(0x8b8981,.88),cableMat=mat(0x1c1c20,.58),poleIron=mat(0x4d4d49,.50),poleTag=mat(0xe6ad2b,.62),poleCeramic=mat(0x938c75,.55);
const hardware=(p,a,h)=>{box(p,poleIron,0,h-.34,0,1.22,.08,.10);for(let s of [-.48,0,.48]){
 cyl(p,poleIron,s,h-.205,0,.017,.018,.23,7);cyl(p,poleCeramic,s,h-.09,0,.072,.077,.087,9);cyl(p,poleCeramic,s,h-.015,0,.043,.059,.05,8);
 }box(p,poleIron,0,h-1.31,0,.67,.074,.095);for(let s of [-.27,.27])cyl(p,poleCeramic,s,h-1.22,0,.043,.047,.132,8);
 for(let j=0;j<7;j++)cyl(p,j%2?poleIron:poleTag,0,.43+j*.095,0,.161,.162,.095,10);
 box(p,poleTag,.148,1.64,0,.027,.23,.14);box(p,poleIron,.154,1.64,0,.029,.033,.128);
 if(a){rod(p,poleIron,[0,h-2.54,0],[0,h-2.21,.91],.027);rod(p,poleIron,[0,h-2.21,.91],[0,h-2.28,1.16],.033);
 cyl(p,poleIron,0,h-2.36,1.16,.116,.17,.116,10);cyl(p,lampWhite,0,h-2.43,1.16,.117,.08,.048,10);
 lit(p,0,h-2.53,1.16,0xffd39b,12,8.6)}};
function wireNode(x,z,y,a,h,existing=false){let n={x,z,y,a,h,id:distribution.length,existing};distribution.push(n);return n}
for(let z of high)wireNode(pos(-1,z),z,0,0,8.047,true);
for(let z of low)wireNode(pos(1,z),z,0,0,6.17,true);
const seedPoles=distribution.length;
function wireTo(a,b){if(a===b)return;let key=[a.id,b.id].sort((q,w)=>q-w).join('-');if(wireLinks.has(key))return;
 let d=Math.hypot(a.x-b.x,a.z-b.z);if(d<1.7||d>52)return;wireLinks.add(key);
 const coord=(n,s,k)=>[n.x+Math.cos(n.a)*s,n.y+n.h-k,n.z-Math.sin(n.a)*s];
 for(let s of [-.48,0,.48])span(scene,cableMat,coord(a,s,.02),coord(b,s,.02),Math.min(1.35,.028*d+.19),.015,Math.max(6,Math.ceil(d/3.3)));
 for(let s of [-.27,.27])span(scene,cableMat,coord(a,s,1.15),coord(b,s,1.15),Math.min(1.14,.024*d+.15),.011,Math.max(6,Math.ceil(d/3.5)));
}
for(let i=0;i<seedPoles-1;i++)if(i!==high.length-1)wireTo(distribution[i],distribution[i+1]);
wireTo(distribution[0],distribution[high.length]);
function addRoutePoles(width,chain,idx,hill=false){
 let prior=null,step=hill?26:18+idx%3*2;
 for(let i=4;i<chain.length;i+=step){
  let [x,z]=chain[i],[ax,az]=chain[Math.max(0,i-3)],[bx,bz]=chain[Math.min(chain.length-1,i+3)],angle=Math.atan2(bx-ax,bz-az);
  let n=null;
  // Reuse a pole when two distribution roads meet.
  let close=distribution.find(q=>Math.hypot(q.x-x,q.z-z)<6.5&&Math.abs(ridgeHeight(x,z)-q.y)<3);
  if(close)n=close;
  else for(let side of [idx%2?1:-1,idx%2?-1:1])for(let extra of [.75,1.45,2.30]){
   if(n)continue;
   let d=width/2+extra,u=x+Math.cos(angle)*d*side,v=z-Math.sin(angle)*d*side;
   if(!inland(u,v)||(!hill&&roadNear(u,v,.22))||blocks.some(([X,Z,W,D])=>Math.abs(u-X)<W+.42&&Math.abs(v-Z)<D+.42)||distribution.some(q=>Math.hypot(q.x-u,q.z-v)<5.3))continue;
   let y=ridgeHeight(u,v),h=7.12+(idx%3)*.22,p=group(scene,u,y,v);p.rotation.y=angle;
   cyl(p,concrete,0,h*.5,0,.095,.158,h,10);cyl(p,poleIron,0,.10,0,.177,.177,.18,10);hardware(p,(distribution.length%4===0),h);
   block(u,v,.33,.33);n=wireNode(u,v,y,angle,h);
  }
  if(n){if(prior)wireTo(prior,n);prior=n;}
 }
}
trails.forEach(([w,p],i)=>addRoutePoles(w,p,i));
addRoutePoles(5.4,hillRoad,20,true);
for(let q of distribution.slice(seedPoles)){
 let nearest=distribution.filter(p=>p.id!==q.id&&Math.abs(p.y-q.y)<4&&Math.hypot(p.x-q.x,p.z-q.z)<25).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];if(nearest)wireTo(q,nearest)
}
// Connect separated branches to a nearby feeder, forming a single connected network where possible.
const roots=distribution.map((q,i)=>i);function find(i){while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i]}return i}
for(let k of wireLinks){let [a,b]=k.split('-').map(Number);roots[find(a)]=find(b)}
for(let q of distribution){let near=distribution.filter(p=>find(p.id)!==find(q.id)&&Math.abs(p.y-q.y)<12&&Math.hypot(p.x-q.x,p.z-q.z)<52).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];if(near){wireTo(q,near);roots[find(q.id)]=find(near.id)}}
let houseDrops=0;
for(let home of houseDoors){
 let q=distribution.slice().sort((a,b)=>Math.hypot(a.x-home.x,a.z-home.z)-Math.hypot(b.x-home.x,b.z-home.z))[0];if(!q||Math.hypot(q.x-home.x,q.z-home.z)>43)continue;
 let X=home.x+Math.sin(home.angle)*2.95,Z=home.z+Math.cos(home.angle)*2.95,Y=ridgeHeight(X,Z)+2.80;
 span(scene,cableMat,[q.x,q.y+q.h-1.17,q.z],[X,Y,Z],.52,.011,10);
 houseDrops++;
}
villagePower.poles=distribution.length;villagePower.spans=wireLinks.size;villagePower.houses=houseDrops;villagePower.chowkSpansOmitted=kh24ChowkSpansOmitted;villagePower.positions=distribution.map(n=>[n.x,n.y,n.z]);villagePower.lamps=distribution.map(n=>({...n}));

}
// Physical barriers only on real dead ends, never on a road junction.
const endMarkerPositions=[];
for(let i=0;i<trails.length;i++){
 const [width,chain]=trails[i];
 for(let k of [0,chain.length-1]){
  const [ex,ez]=chain[k];
  if(Math.abs(ex)<2&&ez>139&&ez<148)continue; // V13 gate road connects onward to city
  if(trails.some(([w,a],j)=>j!==i&&a.some(([u,v])=>Math.hypot(u-ex,v-ez)<(width+w)*.5+1.3)))continue;
  if(hillRoad.some(([u,v])=>Math.hypot(u-ex,v-ez)<width*.5+2.5))continue;
  let j=k===0?Math.min(3,chain.length-1):Math.max(0,chain.length-4),[u,v]=chain[j],ang=Math.atan2(ex-u,ez-v);
  if(!inland(u,v)||blocks.some(([a,b,w,d])=>Math.abs(a-u)<w+.8&&Math.abs(b-v)<d+.8))continue;
  const root=group(scene,u,ridgeHeight(u,v),v);root.rotation.y=ang;
  let spanW=Math.max(2.05,width-.45),red=0xa92c20,cream=0xeee4c7,dark=0x302c28;
  for(let s of [-1,1]){box(root,dark,s*spanW*.43,.47,0,.09,.94,.09);box(root,0x76736a,s*spanW*.43,.077,0,.32,.154,.51);}
  box(root,cream,0,.72,0,spanW,.31,.105);for(let i=0;i<Math.floor(spanW/.42);i++){
   let xx=-spanW/2+.24+i*.42;box(root,red,xx,.72,.059,.20,.29,.019,0,0,-.42);box(root,red,xx,.72,-.059,.20,.29,.019,0,0,.42);}
  banner(root,'STOP • रस्ता बंद',0,1.15,0.06,Math.min(2.1,spanW-.12),.43,'#a62a20','#fff9df');
  let rearSign=group(root,0,1.15,-.06);rearSign.rotation.y=PI;banner(rearSign,'STOP • रस्ता बंद',0,0,0,Math.min(2.1,spanW-.12),.43,'#a62a20','#fff9df');
  box(root,0x555555,0,1.11,0,.045,.62,.04);
  for(let i=0;i<9;i++){let dx=(-spanW*.49)+spanW*i/8,rock=mesh(root,new T.DodecahedronGeometry(.17+.055*(i%3)),mat(i%2?0x8c8174:0x989185,.9),dx,.17,.53+(i%3)*.15);rock.scale.y=.77;}
  for(let i=0;i<Math.ceil(spanW/.7);i++){let dx=-spanW/2+.35+i*.65;block(u+Math.cos(ang)*dx,v-Math.sin(ang)*dx,.68,.68)}
  endMarkerPositions.push([u,v]);
 }
}
villagePower.ends=endMarkerPositions;
// One original small corrugated-metal street kiosk on every named lane, outside the carriageway.
{
 const shell=finish('metal',0xa84537),red=finish('metal',0x9f3026),steel=finish('metal',0x55565a),edge=finish('metal',0x78342c),brown=finish('wood',0x805235),yellow=finish('metal',0xd9a44b),dark=mat(0x252622,.92),roof=finish('metal',0x6d6358);
 const labels=['किराणा दुकान','चहा टपरी','पान टपरी','दूध केंद्र','जनरल स्टोअर्स','नाश्ता केंद्र','भाजी दुकान','फळांचे दुकान','किराणा दुकान','चहा टपरी','दूध केंद्र','पान टपरी','शेतकरी दुकान','गावठी नाश्ता','किराणा दुकान','जनरल स्टोअर्स','छोटी टपरी','चहा नाश्ता','फळ विक्री'];
 for(let [idx,[width,chain]] of trails.entries()){
  let pick=null,order=[];
  for(let f of [.42,.58,.27,.71,.16,.83,.08,.91])order.push(Math.max(2,Math.min(chain.length-3,Math.round(chain.length*f))));
  for(let k=5;k<chain.length-4;k+=3)order.push(k);
  for(let k of order){if(pick)break;let [cx,cz]=chain[k],a0=chain[Math.max(0,k-3)],a1=chain[Math.min(chain.length-1,k+3)],a=Math.atan2(a1[0]-a0[0],a1[1]-a0[1]);
   for(let side of [idx%2?-1:1,idx%2?1:-1])for(let extra of [2.25,2.95,3.70,4.4]){
    if(pick)continue;let d=width*.5+extra,x=cx+Math.cos(a)*d*side,z=cz-Math.sin(a)*d*side;
    if(!inland(x,z)||ridgeHeight(x,z)>.22||roadNear(x,z,1.59)||ways.some(([u,v,w,h])=>Math.abs(u-x)<w/2+1.6&&Math.abs(v-z)<h/2+1.6)||blocks.some(([u,v,w,h])=>Math.abs(u-x)<w+1.64&&Math.abs(v-z)<h+1.64)||marketUpdate.shops.some(q=>Math.hypot(q.x-x,q.z-z)<10))continue;
    pick={x,z,a:a-side*PI/2,idx,label:labels[idx]};}
  }
  if(!pick)continue;
  let {x,z,a,label}=pick,shop=group(scene,x,ridgeHeight(x,z),z);shop.rotation.y=a;
  let wall=idx%4===1?finish('metal',0xa84f38):idx%4===3?finish('metal',0x8b473b):shell,H=2.30;
  box(shop,0x716252,0,.05,0,2.45,.10,1.90);
  box(shop,wall,0,1.17,-.82,2.36,2.14,.09);
  for(let s of [-1,1]){box(shop,wall,s*1.14,1.16,0,.094,2.1,1.67);
   for(let z=-.73;z<.8;z+=.22)box(shop,edge,s*1.19,1.16,z,.027,2.02,.036);
   box(shop,edge,s*1.12,1.19,.855,.065,2.18,.095);}
  box(shop,red,0,.46,.862,2.32,.72,.065);box(shop,brown,0,1.47,-.70,2.17,1.05,.07);
  // Original folding shutter: some closed in quiet lanes, most open with shelf merchandise.
  let open=label.includes("पान")||label.includes("किराणा")||label.includes("जनरल")||idx%4!==2;
  if(open){box(shop,brown,0,.89,.78,2.48,.078,.61);box(shop,wall,0,2.02,.83,2.27,.43,.085);
   for(let i=0;i<10;i++)box(shop,edge,-1.03+i*.23,2.02,.89,.019,.39,.025);
   for(let y of [1.20,1.67])box(shop,brown,0,y,-.53,2.0,.051,.29);
   for(let j=0;j<12;j++)for(let k=0;k<2;k++){let c=[0xdab161,0xefd097,0x346e46,0xcb5942,0xeee4cc][(j+k+idx)%5];box(shop,c,-.94+j*.167,1.29+k*.47,-.46,.112,.156,.095);}
   for(let k=0;k<6;k++){let m=[0xcb8e3d,0xc9b36a,0x7d9b43][k%3];box(shop,m,-.55+k*.22,1.02,.74,.15,.19,.18)}
   for(let s of [-1,1]){box(shop,red,s*.84,1.42,1.01,.53,1.02,.07,0,s*.24,0);box(shop,steel,s*.84,1.41,1.055,.045,1.12,.027,0,0,s*.46)}
  }else{box(shop,red,0,1.445,.874,2.20,1.26,.062);for(let s of [-1,1]){box(shop,edge,s*.55,1.445,.916,.037,1.38,.03,0,0,s*.68);box(shop,edge,s*.55,1.445,.918,.037,1.38,.03,0,0,-s*.68)}}
  box(shop,roof,0,2.31,0,2.66,.075,2.09,-.055);
  for(let j=-7;j<=7;j++)box(shop,roof,j*.177,2.36,0,.043,.075,2.11,-.055);
  box(shop,edge,0,2.25,.99,2.55,.08,.055);
  banner(shop,label,0,2.04,.939,1.85,.28,'#6e2420','#ffe1aa');if(open){cyl(shop,glow(0xffc879,1.6),0,1.91,.76,.045,.045,.074,8);lit(shop,0,1.85,1.01,0xffd092,1.6,2.5);}
  let w=1.22*Math.abs(Math.cos(a))+.96*Math.abs(Math.sin(a)),d=1.22*Math.abs(Math.sin(a))+.96*Math.abs(Math.cos(a));block(x,z,w*2,d*2);
  marketUpdate.shops.push({...pick,open});
 }
}


await stage('AFTER RAIN　 /　 Calculating bounce light')
scene.updateMatrixWorld(true)
lights.forEach(l=>l.v.applyMatrix4(l.p.matrixWorld))
const giSize=kh23Safe?[1,1,1]:[64,40,416],grid=kh23Safe?new Uint8Array([0,0,0,215]):new Uint8Array(64*40*416*4),stride=2560,gi=new T.Data3DTexture(grid,...giSize)
gi.format=T.RGBAFormat;gi.type=T.UnsignedByteType;gi.minFilter=gi.magFilter=T.LinearFilter;gi.needsUpdate=true
// Each cell stores albedo during voxelization. The completed volume stores
// RGB indirect irradiance and directional sky visibility in the A channel.
const batches=new Map(),bounds=new T.Box3()
scene.traverse(a=>{
 if(!a.isMesh)return
 const g=a.geometry,m=a.material
 if(!g.boundingBox)g.computeBoundingBox()
 bounds.copy(g.boundingBox).applyMatrix4(a.matrixWorld)
 let lo=bounds.min,hi=bounds.max
 const key=[Math.floor((lo.x+hi.x)/84),Math.floor((lo.z+hi.z)/48),m.side,m.map?m.id:'',m.userData.type===6?'road':''].join('/')
 if(!batches.has(key))batches.set(key,[])
 batches.get(key).push(a)
 if(!kh23Safe&&(g===unit||g.type==='CylinderGeometry')&&hi.y>.06&&hi.y-lo.y>.07&&hi.z-lo.z<14&&(hi.x-lo.x)*(hi.z-lo.z)>.017){
 let color=m.color
 for(let z=Math.max(0,Math.floor((lo.z+88)*4));z<Math.min(416,(hi.z+88)*4);z++)
 for(let y=Math.max(0,Math.floor(lo.y*4));y<Math.min(40,hi.y*4);y++)
 for(let x=Math.max(0,Math.floor((lo.x+8)*4));x<Math.min(64,(hi.x+8)*4);x++){
 let j=(x+64*y+stride*z)*4;grid[j]=color.r*255;grid[j+1]=color.g*255;grid[j+2]=color.b*255;grid[j+3]=255
 }}
})
const field=new Float32Array(416*8*8*16);
let sources=new T.DataTexture(field,256,416,T.RGBAFormat,T.FloatType);sources.needsUpdate=true;
window.kh24LightState='preview';
function kh24StartLights(){
 if(kh23Safe){window.kh24LightState='mobile-preview';return;}
 if(window.kh24LightState!=='preview'||typeof Worker==='undefined')return;
 window.kh24LightState='baking';
 let lightWorker;
 const fallback=err=>{window.kh24LightState='fallback';lightWorker?.terminate();kh24Warn('lighting','Playing with preview lighting; detailed lighting is unavailable.');};
 try{
  lightWorker=new Worker('src/v20-light-worker.js?v=V20-Roadbook');
  let watchdog=setTimeout(()=>fallback('timeout'),180000);
  lightWorker.onerror=()=>{clearTimeout(watchdog);fallback('worker failed');};
  lightWorker.onmessage=e=>{
   clearTimeout(watchdog);
   if(e.data.error||!e.data.volume||!e.data.lights){fallback(e.data.error);return;}
   const volume=new Uint8Array(e.data.volume),f=new Float32Array(e.data.lights);
   if(volume.length!==grid.length||f.length!==field.length){fallback('invalid bake');return;}
   grid.set(volume);field.set(f);gi.needsUpdate=true;sources.needsUpdate=true;
   window.kh24LightState='detailed';dirty=true;lightWorker.terminate();
  };
  lightWorker.postMessage({voxels:kh24Voxels.buffer,lights:kh24Lights},[kh24Voxels.buffer]);
 }catch(e){fallback(e);}
}
await stage('AFTER RAIN　 /　 Focusing the camera')
const hdr=kh24HDR
function target(w=1,h=1,mips=false){return new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter})}
let reflection=target(1,1,true),frame=target(1,1,true),wet=[]
const atmosphere={rainRoad:{value:0},period:{value:0},volume:{value:gi},lightsTex:{value:sources},stoneTex:{value:stone},ageTex:{value:weather},mirror:{value:null},screenSize:{value:new T.Vector2()},t:{value:0}}
const v9LightGrid=new Uint8Array(512*512*4),v9GridX=480/512,v9GridZ=340/512;
for(const q of villagePower.lamps){const a=q.x+Math.sin(q.a)*1.12,b=q.z+Math.cos(q.a)*1.12;const r=10.8;
 for(let j=Math.max(0,Math.floor((b+185-r)/v9GridZ));j<Math.min(512,Math.ceil((b+185+r)/v9GridZ));j++)for(let i=Math.max(0,Math.floor((a+240-r)/v9GridX));i<Math.min(512,Math.ceil((a+240+r)/v9GridX));i++){
 let d=Math.hypot((i+.5)*v9GridX-240-a,(j+.5)*v9GridZ-185-b),k=(j*512+i)*4;let f=Math.pow(Math.max(0,1-d/r),1.6);v9LightGrid[k]=Math.min(255,v9LightGrid[k]+Math.round(f*220));v9LightGrid[k+3]=255;
 }}
const v9LampMap=new T.DataTexture(v9LightGrid,512,512,T.RGBAFormat);v9LampMap.magFilter=T.LinearFilter;v9LampMap.minFilter=T.LinearFilter;v9LampMap.needsUpdate=true;
atmosphere.v9LampMap={value:v9LampMap};atmosphere.v9Lighting={value:0};atmosphere.v9BeamPos={value:Array.from({length:8},()=>new T.Vector4(0,0,0,0))};atmosphere.v9BeamDir={value:Array.from({length:8},()=>new T.Vector4(0,0,1,0))};
const vertexShader=`
uniform float t;
attribute vec3 info;attribute vec3 albedo;
varying vec3 P,N,K,al;varying vec2 v;
void main(){P=position;
 float gust=.47+.4*sin(.71*t+.04*P.z)+.12*sin(t*1.4);
 float sw=gust*sin(t*2.3+P.z*.6+P.y*.55+P.x*.45);
 if(info.x>9.5){P.x+=sw*min(.27,.039*P.y);P.z+=.026*P.y*gust*sin(t*2.1+P.x);}
 if(info.x>8.5&&info.x<9.5){P.z+=.076*gust*sin(5.*t+P.x*7.+P.y*4.);P.x+=.032*sw;}
 N=normal;K=info;al=albedo;v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
`
const fragmentShader=`
precision highp sampler3D;uniform float period,rainRoad;
uniform sampler3D volume;
uniform sampler2D pano;uniform sampler2D stoneTex,ageTex,lightsTex,mirror,leaf;
uniform vec2 screenSize;
uniform float t;uniform sampler2D v9LampMap;uniform float v9Lighting;uniform vec4 v9BeamPos[8],v9BeamDir[8];
varying vec3 P,N,K,al;varying vec2 v;
void main(){
 if(cameraPosition.y<0.&&P.y<.001)discard;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),base=al,V=normalize(cameraPosition-P);
 float ro=K.y,kind=K.x,depth=length(cameraPosition-P),emit=K.z;
 #ifdef MAP
 vec4 m=texture2D(leaf,v);if(m.a<.39)discard;base*=m.rgb;
 #endif
 vec2 coord=abs(n.y)>.79?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
 float wetness=0.,puddle=0.;
 vec2 rip=vec2(0.);
 #ifdef STREET
 vec3 grit=texture2D(stoneTex,P.xz*.178).rgb;
 vec3 fine=texture2D(stoneTex,P.xz*vec2(.89,.94)).rgb;
 float water=grit.g*.72+texture2D(stoneTex,P.zx*.091).g*.42+fine.g*.06;
 puddle=rainRoad*smoothstep(.58,.648,water);
 wetness=rainRoad*(.044+.29*smoothstep(.36,.68,water)+.47*puddle);
 float gravel=clamp(grit.r*.63+fine.r*.44-.045,.08,.95);
 float grain=texture2D(stoneTex,P.xz*2.31).r;
 float edgeWear=smoothstep(.34,.66,texture2D(ageTex,P.xz*.15).r);
 base=mix(vec3(.098,.099,.105),vec3(.168,.148,.122),edgeWear)*(.50+.47*gravel+.36*grain)*(.86+grit.b*.25)*(1.-wetness*.54);
 ro=mix(.93,.18,wetness);
 rip=(vec2(grit.r,grit.b)-.5)*.079+(fine.rb-.5)*.028;
 rip*=1.-.967*puddle;
 n=normalize(n+vec3(rip.x,0.,rip.y)*2.);
 #else
 vec3 stain=texture2D(ageTex,coord*.405).rgb;
 float ao=smoothstep(-.07,.46,P.y);
 float wear=clamp(.4+stain.r*.88+stain.b*.34, .42,1.43);
 if(kind>.5&&kind<1.5)wear*=.42+stain.g*.98;
 if(kind>1.5&&kind<3.5)wear*=.52+stain.g*.67+stain.b*.27;
 if(kind<.5)wear=mix(1.,wear,.45);
 if(kind>1.5&&kind<3.5){
 float runs=smoothstep(.38,.81,stain.g*.76+stain.b*.37);
 wear*=1.-runs*(.15+.31*exp(-abs(P.y-.35)*1.3));
 }
 base*=wear*mix(.47,1.,ao);
 if(kind>.5&&kind<3.5)base=mix(base,vec3(.033,.059,.021),smoothstep(.46,.83,stain.b+.18*stain.r)*(1.-smoothstep(.06,1.1,P.y))*.88);
 #endif
 if(kind>6.5&&kind<7.5){
 vec3 patches=texture2D(ageTex,P.xz*.044).rgb;
 base=mix(vec3(.098,.107,.027),vec3(.24,.125,.052),smoothstep(.28,.65,patches.b))*mix(.45,1.22,patches.r);
 }
 vec3 uvw=(P+n*.245+vec3(8.,0.,88.))/vec3(16.,10.,104.);
 vec4 probe=texture(volume,uvw);
 probe=mix(probe,vec4(.08,.082,.09,.84),smoothstep(6.,8.,abs(P.x)));
 float sky=mix(probe.a,1.,max(smoothstep(8.6,10.,P.y),smoothstep(15.,65.,cameraPosition.y)));
 if(P.y<.01&&kind>6.5&&kind<7.5){
 float grasses=smoothstep(.18,.72,texture2D(ageTex,P.xz*.012).b);
 base=mix(base,vec3(.083,.148,.045)*(.46+grasses),smoothstep(50.,110.,length(P.xz-vec2(0.,-23.)))*.64);
 }
 float nv=max(dot(n,V),.001);
 vec3 bounce=probe.rgb*probe.rgb*.36;
 vec3 ambient=mix(vec3(.064,.061,.079),vec3(.32,.43,.69),n.y*.5+.5)*(.27+.73*sky);
 vec3 col=base*(ambient+bounce+vec3(.19,.077,.046)*max(0.,dot(n,normalize(vec3(.38,.3,-1.))))*sky);
 float daylight=period<1.5?1.:0.;
 if(daylight>.5){
 vec3 dir=normalize(period<.5?vec3(-.62,.51,.65):vec3(.32,.95,.42));
 col=base*(ambient*1.55+bounce+.19+max(dot(dir,n),0.)*sky*(period<.5?vec3(.85,.58,.33):vec3(.88,.83,.75)));
 }else if(period>2.5)col*=vec3(.125,.17,.28);
 if(P.x>67.8&&P.x<80.2&&P.z< -22.91&&P.z> -26.35&&P.y<4.14&&P.x>72.4&&P.x<76.17)col*=.48;
 if(P.y<.07){
 vec2 pc=P.xz-vec2(0.,-14.);
 float island=smoothstep(3.43,4.72,length(pc));
 col*=mix(.42,1.,island);
 float marking=abs(length(pc)-5.68);
 float stripe=step(.13,fract(atan(pc.y,pc.x)*3.81972));
 col=mix(col,vec3(.63,.56,.42)*(period>2.5?.13:1.),(1.-smoothstep(.028,.062,marking))*stripe);
 }
 if(P.x>66.&&P.x<82.&&P.z> -27.&&P.z< -17.){
 float floorShadow=(1.-smoothstep(-23.,-20.6,P.z))*(1.-smoothstep(5.95,6.55,abs(P.x-74.)));
 if(P.y<.05)col*=1.-.51*floorShadow;
 if(P.y<.04)col*=.37+.63*smoothstep(.24,.98,length((P.xz-vec2(68.92,-19.15))*vec2(.75,1.55)));
 if(P.z< -22.77&&P.x>71.93&&P.y<4.1)col*=.59+.41*smoothstep(0.,1.15,4.1-P.y);
 if(P.x>76.8&&P.z< -22.78&&P.y<3.31)col*=.6+.4*smoothstep(0.,1.28,3.31-P.y);
 }
 vec3 spec=vec3(0.);
 int row=int(clamp((P.z+88.)*4.,0.,415.));
 for(int i=0;i<8;i++){
 vec4 a=texelFetch(lightsTex,ivec2(int(clamp(floor(P.x/8.+8.),0.,15.))*16+i*2,row),0);
 vec3 l=a.xyz-P;float dd=dot(l,l);
 if(dd>=a.w*a.w)continue;
 l*=inversesqrt(max(dd,.0001));
 vec3 incident=texelFetch(lightsTex,ivec2(int(clamp(floor(P.x/8.+8.),0.,15.))*16+i*2+1,row),0).rgb*pow(max(0.,1.-dd/(a.w*a.w)),2.)/(dd+.22);
 if(a.w>8.)incident*=.23+.77*smoothstep(-.18,.42,l.y);
 if(a.w>5.&&a.w<7.)incident*=.04+.96*smoothstep(.03,.45,-l.z);
 float nl=max(dot(n,l),0.);
 incident*=mix(1.,.17,daylight);col+=base*incident*nl*.64;
 float nh=max(0.,dot(n,normalize(l+V)));
 float gloss=2./max(.002,ro*ro*ro);
 spec+=incident*pow(nh,gloss)*(.02+.007*gloss)*nl;
 }
 if(kind>8.5&&kind<9.5&&emit>.17&&emit<.19)emit=1.9; if(emit>.1)col*=.16;
 col+=spec*.63+base*emit*mix(1.,.24,daylight);
 if(emit>.1&&emit<1.8)col*=.75+.135*sin(P.z*52.)+.10*cos(P.y*3.7);
 #ifdef STREET
 vec2 st=gl_FragCoord.xy/screenSize;
 st.x=1.-st.x;
 // An occasional drop falls from the eaves onto standing water.
 vec2 cell=floor(P.xz*.87);
 float seed=fract(sin(dot(cell,vec2(12.989,38.77)))*482.45);
 float age=fract(t*.27+seed);
 vec2 delta=fract(P.xz*.87)-vec2(.25+seed*.5,.5);
 float dr=length(delta)-age*1.3;
 rip+=delta*sin(dr*128.)*exp(-abs(dr)*29.)*.023*(1.-smoothstep(.09,.205,age))*puddle;
 float fres=.05+.89*pow(1.-nv,3.3);
 float blur=mix(3.8,.08,puddle)*mix(1.,.64,wetness);
 vec3 image=textureLod(mirror,clamp(st+rip,0.,1.),blur).rgb;
 col+=image*(fres*.46+.018)*wetness;
 vec2 under=abs(P.xz-vec2(2.21,1.));
 col*=.16+.84*smoothstep(.72,1.1,max(under.x,under.y*.51));
 col*=1.-.2*smoothstep(2.3,2.9,abs(P.x));
 
 #else
 col+=vec3(.13,.18,.29)*sky*pow(1.-nv,4.)*(1.-ro);
 if(ro<.26&&emit<.1){
 vec3 ref=reflect(-V,n);
 vec2 st=vec2(atan(ref.z,ref.x)*.159155+.5,asin(ref.y)*.31831+.5);
 float visible=smoothstep(.08,.68,ref.y);
 col+=texture2D(pano,st).rgb*(.02+.24*pow(1.-nv,3.))*visible;
 }
 #endif
 if(v9Lighting>.01){
 float lamp=texture2D(v9LampMap,clamp((P.xz+vec2(240.,185.))/vec2(480.,340.),0.,1.)).r;
 col+=base*vec3(2.65,2.00,1.12)*lamp*v9Lighting*(.32+.68*max(n.y,0.));
 for(int bi=0;bi<8;bi++){vec4 bp=v9BeamPos[bi],bd=v9BeamDir[bi];if(bp.w<.1)continue;vec3 ray=P-bp.xyz;float dist=length(ray),cone=dot(normalize(ray),bd.xyz);if(dist>bp.w||cone<.78)continue;float strength=smoothstep(.78,.97,cone)*pow(max(0.,1.-dist/bp.w),1.35)*max(.21,dot(n,-normalize(ray)))*bd.w;col+=base*vec3(3.9,3.62,2.94)*strength*v9Lighting;}
 }
 vec3 mist=period>2.5?vec3(.023,.033,.075):period<1.5?vec3(.5,.62,.74):vec3(.244,.225,.289);
 float fog=1.-exp(-depth*depth*mix(.000031,.0000011,smoothstep(5.,53.,cameraPosition.y)));
 gl_FragColor=vec4(mix(col,mist,fog),1.);
}
`

// Integrate diffuse irradiance from the actual radiance panorama.
const skySH=new T.SphericalHarmonics3(),vec=new T.Vector3(),basis=new Float32Array(9),im=skyTexture.image
for(let j=0;j<64;j++)for(let i=0;i<128;i++){
 let h=(j/64-.5)*Math.PI,a=(i/128-.5)*2*Math.PI
 vec.set(Math.cos(a)*Math.cos(h),Math.sin(h),Math.sin(a)*Math.cos(h));T.SphericalHarmonics3.getBasisAt(vec,basis)
 let off=4*(Math.floor(j*im.height/64)*im.width+Math.floor(i*im.width/128))
 let c=new T.Vector3(...im.data.slice(off,off+3)).multiplyScalar(1)
 c.set(...c.toArray().map(v=>T.DataUtils.fromHalfFloat(v))).multiplyScalar(Math.max(0,Math.sin(h)*4)*Math.cos(h)*Math.PI**2/4096)
 skySH.coefficients.forEach((v,k)=>v.addScaledVector(c,basis[k]))}
const dome=skySH.getIrradianceAt(new T.Vector3(0,1,0),new T.Vector3()).multiplyScalar(1/Math.PI)
atmosphere.skyFill={value:dome}
const pano=skyTexture.clone();pano.mapping=T.UVMapping;pano.needsUpdate=true;atmosphere.pano={value:pano}
const street=new T.Scene();street.background=hdr?skyTexture:new T.Color(0x91a9b5)
const pumpParts=group(street,pumpX,.03,pumpZ);pumpParts.rotation.y=.538
const lever=group(pumpParts,0,1.53,0),metal=new T.MeshStandardMaterial({color:0x939da1,roughness:.49,metalness:.45})
rod3(lever,metal,0,0,0,-.32,.146,0,.043)
rod3(lever,metal,-.32,.146,0,-1.126,-.781,0,.038)
rod3(lever,0x393638,-1.126,-.781,-.167,-1.126,-.781,.167,.035)
const stream=cyl(pumpParts,new T.MeshBasicMaterial({color:0x9ed5f3,transparent:true,opacity:.77}),.553,.827,0,.024,.031,.349,9)
const splash=mesh(pumpParts,new T.TorusGeometry(.116,.009,6,24),new T.MeshBasicMaterial({color:0xb7f6ff}),.555,.67,0,PI/2)
let pumping=-10
function byPump(){return !mounted&&Math.hypot(x-pumpX,z-pumpZ)<2.74}
function useHapsi(){
 if(!byPump()||mapOpen||life-pumping<3.2)return
 pumping=life;message('हापसी　 •　 Pumping water')
 let c=villageSounds.wake();if(!c)return
 let snd=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime
 snd.buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate);let arr=snd.buffer.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*(.7+.29*Math.cos(i/c.sampleRate*9))
 filter.type='bandpass';filter.frequency.value=1900;filter.Q.value=.56
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.142,t+.5);gain.gain.setValueAtTime(.14,t+2.67);gain.gain.linearRampToValueAtTime(0,t+3)
 snd.connect(filter).connect(gain).connect(villageSounds.bus);snd.start(t+.15)
}
function pumpTick(){
 let t=life-pumping
 lever.rotation.z=t<3?-.334*(1-Math.cos(t*PI*8/3)):0
 splash.visible=stream.visible=t>.18&&t<3.2
 stream.scale.x=stream.scale.z=.85+.28*Math.sin(t*8.37)
 splash.scale.setScalar(.3+1.41*((t*4)%1))
}
$('officeGo').onclick=()=>{
 if(mounted){interactBike();if(mounted)return}
 if(mapOpen)toggleMap()
 keys={};x=1.65;z=-24.86;yaw=1.36;pitch=.247;dirty=true;sway=0;tipUntil=0
}

for(let list of batches.values()){
 let m=list[0].material,road=m.userData.type===6
 let g=new T.BufferGeometry(),count=list.reduce((n,a)=>n+a.geometry.attributes.position.count,0)
 let index=new Uint32Array(list.reduce((n,a)=>n+(a.geometry.index?.count||a.geometry.attributes.position.count),0))
 for(let k of ['position','normal','albedo','info','uv']){let size=k==='uv'?2:3;g.setAttribute(k,new T.BufferAttribute(new Float32Array(count*size),size))}
 let q=g.attributes,j=0,id=0,nm=new T.Matrix3()
 for(let a of list){
 let geo=a.geometry,at=geo.attributes,c=a.material.color,d=a.material.userData
 nm.getNormalMatrix(a.matrixWorld)
 for(let i=0;i<at.position.count;i++){
 let k=i+j
 vec.fromBufferAttribute(at.position,i).applyMatrix4(a.matrixWorld);q.position.setXYZ(k,vec.x,vec.y,vec.z)
 vec.fromBufferAttribute(at.normal,i).applyMatrix3(nm).normalize();q.normal.setXYZ(k,vec.x,vec.y,vec.z)
 if(at.color)q.albedo.setXYZ(k,at.color.getX(i)*c.r,at.color.getY(i)*c.g,at.color.getZ(i)*c.b);else q.albedo.setXYZ(k,c.r,c.g,c.b)
 if(at.uv)q.uv.setXY(k,at.uv.getX(i),at.uv.getY(i))
 q.info.setXYZ(k,m===cropsMat||m.vertexColors?10:(d.em===.18||d.em===.65&&!m.map||a.userData.flag||g===unit&&a.scale.z<=.022&&hi.y>4.99&&((lo.x>84&&hi.x<91&&lo.z>-27&&hi.z< -18)||(lo.x>72&&hi.x<74&&lo.z> -24&&hi.z< -23)))?9:d.type||0,a.material.roughness??.8,d.em||0)}
 if(geo.index){for(let v of geo.index.array)index[id++]=v+j}else for(let i=0;i<at.position.count;i++)index[id++]=i+j
 j+=at.position.count}
 g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere()
 let shader=new T.ShaderMaterial({vertexShader,fragmentShader:('uniform vec3 skyFill;\n'+fragmentShader).replace('vec3(.32,.43,.69)','(vec3(.24,.36,.62)+skyFill*.12)'),uniforms:{...atmosphere,leaf:{value:m.map||null}},defines:road?{STREET:1}:m.map?{MAP:1}:{},side:m.side})
 let a=new T.Mesh(g,shader);street.add(a);if(road)wet.push(a)
}
scene.clear();batches.clear();geos.clear();solids.clear()
frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const reverse=camera.clone(),screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const exposure={value:1.14},time={value:0},meter=new T.WebGLRenderTarget(1,1),measuring={value:false},out=new Uint8Array(4)
const post=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{phase19:atmosphere.period,rain19:atmosphere.rainRoad,nearPlane:{value:.045},depthMap:{value:frame.depthTexture},pix:{value:atmosphere.screenSize.value},pic:{value:frame.texture},time,exposure,measuring,kh30Gain:{value:1},kh30Focus:{value:0},kh30Filter:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;
 uniform float phase19,rain19;uniform vec2 pix;uniform sampler2D depthMap;uniform float nearPlane;
 float zAt(vec2 uv){return nearPlane/(1.-texture2D(depthMap,uv).x*(1.-nearPlane/620.));}
 uniform sampler2D pic;uniform float exposure,time,kh30Gain,kh30Focus,kh30Filter;uniform bool measuring;
 #include <tonemapping_pars_fragment>
 void main(){
 if(measuring){float y=0.;for(int i=0;i<6;i++)for(int j=0;j<4;j++){vec3 s=textureLod(pic,vec2(.16+float(i)*.136,.16+float(j)*.215),5.).rgb;y+=log(.012+dot(s,vec3(.21,.72,.07)));}gl_FragColor=vec4(vec3(sqrt(exp(y/24.))),1.);return;}
 vec2 a=v-.5;float r=dot(a,a);vec2 p=.5+a*(.975+.05*r);
 vec3 c=textureLod(pic,p,0.).rgb;
 vec2 u=1./pix;
 vec3 l=textureLod(pic,p-vec2(u.x,0.),0.).rgb,r1=textureLod(pic,p+vec2(u.x,0.),0.).rgb;
 vec3 d=textureLod(pic,p-vec2(0.,u.y),0.).rgb,b1=textureLod(pic,p+vec2(0.,u.y),0.).rgb;
 vec3 av=(l+r1+d+b1)*.25;
 float edge=length(c-av)/(.034+length(c+av));
 c=mix(c,av,.25*smoothstep(.09,.56,edge));
 float depth=zAt(p);
 if(kh30Focus>0.){
  float b=clamp(abs(1./max(depth,.38)-1./max(kh30Focus,.55))*12.+abs(log(max(depth,.5)/kh30Focus))*.13,0.,3.15);
  if(b>.16){
   vec2 tap=(.0022+b*.0033)*vec2(1.,pix.x/pix.y);
   vec3 dof=textureLod(pic,p+vec2(tap.x,0.),min(3.5,b)).rgb+textureLod(pic,p-vec2(tap.x,0.),min(3.5,b)).rgb;
   dof+=textureLod(pic,p+vec2(0.,tap.y),min(3.5,b)).rgb+textureLod(pic,p-vec2(0.,tap.y),min(3.5,b)).rgb;
   c=mix(c,dof*.25,smoothstep(.14,1.2,b)*.85);
  }
 }
 if(depth<32.){
 float ao=0.;
 for(int i=0;i<7;i++){
 float t=float(i)*2.4;
 vec2 delta=vec2(cos(t),sin(t))*u*max(1.6,min(pix.y*.043,(.013+.014*float(i))*pix.y/depth));
 float f=depth-zAt(p+delta),g=depth-zAt(p-delta);
 ao+=smoothstep(.002,.1,f+g)*exp(-2.4*(abs(f)+abs(g)));
 }
 c*=1.-.68*ao/7.;
 }
 vec3 glow=vec3(0.);
 for(int i=2;i<=6;i++){vec3 b=textureLod(pic,p,float(i)).rgb;glow+=max(vec3(0.),b-.28)*.05;}
 c+=glow*.64;
 float haze19=(1.-exp(-max(0.,depth-14.)*(.0019+.002*rain19)))*(1.-smoothstep(490.,600.,depth));
 vec3 air19=phase19>2.5?vec3(.021,.035,.071):phase19>1.5?vec3(.54,.29,.21):vec3(.52,.61,.71);
 c=mix(c,air19,haze19*.80);
 c+=clamp(c-av,vec3(-.024),vec3(.024))*.24*(1.-smoothstep(.05,.28,edge));
 c*=1.-.85*r;
 c*=mix(vec3(.92,.99,1.07),vec3(1.02,1.01,.976),smoothstep(.02,.52,dot(c,vec3(.21,.72,.07))));
 if(kh30Filter>.5&&kh30Filter<1.5)c*=vec3(1.12,1.01,.87);
 if(kh30Filter>1.5&&kh30Filter<2.5)c*=vec3(.87,1.01,1.14);
 if(kh30Filter>2.5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));
 c=ACESFilmicToneMapping(c*exposure*kh30Gain);
 c=pow(c,vec3(.454545));
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy+fract(time)*109.,vec2(.06711,.005838))));
 gl_FragColor=vec4(c*.993+.004+(noise-.5)*.008,1.);}`.replace('#include <tonemapping_pars_fragment>',T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;','const float toneMappingExposure=1.;'))})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
let mode=kh34Forced||kh23Phone||kh34Caveat?2:0,scale=1,slow=0,fast=0,dirty=true,mirrorPose=new T.Matrix4()
function resize(){
 dirty=true;
 let ratio=Math.min(mode===1&&innerWidth>=1000?Math.max(1.16,devicePixelRatio):devicePixelRatio,mode===1?1.8:mode===2?.72:1.3,Math.sqrt((mode===1?4200000:mode===2?670000:2200000)/(innerWidth*innerHeight)))*scale
 if(kh23Safe){const [dpr,pixels]=[[.90,420000],[1.18,650000],[.70,240000]][mode];ratio=Math.min(ratio,dpr*scale,Math.sqrt(pixels/(innerWidth*innerHeight))*scale);}
 let w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));
 window.kh24Graphics.renderSize=[w,h];
 renderer.setSize(w,h,false);canvas.style.width='100vw';canvas.style.height='100vh'
 camera.aspect=w/h;camera.updateProjectionMatrix();frame.setSize(w,h);
 const reflectScale=Math.min(.5,Math.sqrt(175000/(w*h)));
 reflection.setSize(kh23Safe?2:Math.max(2,Math.floor(w*reflectScale)),kh23Safe?2:Math.max(2,Math.floor(h*reflectScale)));atmosphere.screenSize.value.set(w,h)
}
window.onresize=()=>{resize();if(mapOpen)paintMap()};resize()
function kh20Quality(selection){
 mode=[0,1,2].includes(selection)?selection:0;
 scale=1;slow=fast=0;const label=['Auto','High','Low'][mode]+(hdr?'':' (SDR)');
 window.kh24Graphics.profile=label;$('quality').textContent='Quality · '+label;resize();
}
kh20Quality(mode);$('quality').onclick=()=>kh20Quality((mode+1)%3);
// Dynamic motorcycles are separate from the village's static geometry batches.
const rides=[],cockpit=new T.Scene(),dashCam=new T.PerspectiveCamera(60,1,.01,4),bars=group(cockpit),rearCam=new T.PerspectiveCamera(68,2,.13,115),rearRT=kh23Safe?target(192,96):target(384,192)
function lightRig(sc){
 sc.environment=hdr?skyTexture:null
 sc.add(new T.HemisphereLight(0xffeee4,0xb5bcd4,.89))
 let sun=new T.DirectionalLight(0xffdbbd,1.52);sun.position.set(-4,5,1);sc.add(sun)}
lightRig(street);lightRig(cockpit)
// Vehicle model slots: temporary CC0 models from Mint. Original requested Sketchfab links
// are documented at the end of this file. Replace the templates here when the GLBs are available.
await stage('KHAKATA / Loading detailed 3D vehicles');
const vehiclePack={"auto-rickshaw":window.KHAssets["vehicles/auto-rickshaw"],"red-commuter-motorcycle":window.KHAssets["vehicles/red-commuter-motorcycle"]};
const vehicleTemplates=new Map(),autoModels=[];
const unpackVehicle=(v,Type)=>{let a=atob(v),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new Type(b.buffer)};
async function loadVehicleTexture(url,srgb){const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t}
await Promise.all(Object.entries(vehiclePack).map(async([id,a])=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(unpackVehicle(a.p,Float32Array),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.n,Int16Array),v=>v/32767),3));
 g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.uv,Uint16Array),v=>v/65535),2));
 g.setIndex(new T.BufferAttribute(unpackVehicle(a.i,Uint16Array),1));g.computeBoundingBox();g.computeBoundingSphere();
 const [map,orm,normal]=await Promise.all([loadVehicleTexture(a.color,true),loadVehicleTexture(a.orm,false),loadVehicleTexture(a.normal,false)]);
 const material=new T.MeshStandardMaterial({map,roughnessMap:orm,roughness:1,metalnessMap:orm,metalness:.55,normalMap:normal,normalScale:new T.Vector2(.64,.64),envMapIntensity:.5});
 vehicleTemplates.set(id,{g,material,size:a.size});delete vehiclePack[id];
}));
function makeVehicleModel(id,root,length,wide=1,tall=1){
 const t=vehicleTemplates.get(id),p=new T.Mesh(t.g,t.material),s=length/t.size[2];p.scale.set(s*wide,s*tall,s);
 p.castShadow=p.receiveShadow=true;root.add(p);root.userData.vehicleAsset=id;return p;
}
// Grounded contact shadows under textured vehicles, also move with the motorcycles.
const vehicleShadow=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;let c=cv.getContext('2d'),g=c.createRadialGradient(64,64,8,64,64,62);g.addColorStop(0,'#19150eb3');g.addColorStop(.55,'#19150e69');g.addColorStop(1,'#19150e00');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})})();
function vehicleGroundShadow(p,w,l){let q=new T.Mesh(new T.PlaneGeometry(w,l),vehicleShadow);q.rotation.x=-PI/2;q.position.y=.006;p.add(q)}
for(let slot of autoSlots){const {x,y,z}=slot.position;let root=group(street,x,ridgeHeight(x,z)+y+.012,z);root.rotation.y=slot.rotation.y;makeVehicleModel('auto-rickshaw',root,2.58,1.05,1.03);vehicleGroundShadow(root,1.75,3.2);autoModels.push(root)}

// Reuse the same realistic mesh and textures for the stationary village cattle.
for(const spot of cowSpots){
 const root=group(street,spot.x,ridgeHeight(spot.x,spot.z)+.012,spot.z);root.userData.assetName="Cattle / "+spot.kind;
 root.rotation.y=spot.angle;
 cattleModel.make(root,spot.kind);
}

function enamel(color,metalness=.35,roughness=.23){return new T.MeshStandardMaterial({color,metalness,roughness})}
const silver=enamel(0xe0e4e8,.86,.16),rubber=enamel(0x15151a,.07,.67),golden=enamel(0xf8a534),sleeve=enamel(0x303d52,.0,.82),hand=enamel(0xb36d48,0,.77)
function ell(p,m,x,y,z,w,h,d){
 let a=mesh(p,new T.SphereGeometry(1,26,16),m,x,y,z);a.scale.set(w,h,d);return a}
function decal(p,text,color,s){
 let cv=document.createElement('canvas');cv.width=512;cv.height=166
 let k=cv.getContext('2d');k.fillStyle=color;k.beginPath();k.roundRect(3,3,506,160,64);k.fill()
 k.strokeStyle='#fff2cf';k.lineWidth=6;k.stroke();k.lineWidth=2;k.beginPath();k.roundRect(14,15,484,136,55);k.stroke()
 k.font='bold 65px sans-serif';k.textAlign='center';k.fillStyle='ivory';k.fillText(text,256,108)
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 let plate=new T.MeshBasicMaterial({map:tx,alphaTest:.4})
 mesh(p,new T.PlaneGeometry(.416,.135),plate,s*.214,.797,.173,0,s*PI/2,0)}
// All four rideable motorcycles use the same red commuter model, using the existing E controls.
for(let [bx,bz,a] of [[-100.15,-50,PI/2],[-1.6,9.84,-.103],[-2.38,1.36,-.18],[68.92,-19.15,1.92]]){
 let paint=enamel('#b71f21',.32,.22),model=group(street,bx,ridgeHeight(bx,bz)+.009,bz);
 model.rotation.y=a+PI;makeVehicleModel('red-commuter-motorcycle',model,2.01);vehicleGroundShadow(model,1.12,2.4);
 rides.push({name:'Red Motorcycle 125',paint,model,x:bx,z:bz,a,bx,bz,initial:a});
}
const gaugeNeedles=[]
function gauge(x,label,max){
 let cv=document.createElement('canvas');cv.width=cv.height=384
 let k=cv.getContext('2d');k.translate(192,192);k.fillStyle='#10191e';k.fillRect(-192,-192,384,384)
 for(let j=0;j<=40;j++){
 let a=(j/40*1.5+.75)*PI;k.save();k.rotate(a);k.fillStyle=j>34?'#ff6a3f':'#f7ebcf';k.fillRect(159,j%5?-1:-3,j%5?14:24,j%5?3:6);k.restore()
 if(j%5===0){k.fillStyle='#fdf6de';k.font='bold 31px sans-serif';k.textAlign='center';k.fillText(j*max/40,129*Math.cos(a),129*Math.sin(a)+9)}}
 k.font='bold 22px sans-serif';k.fillStyle='#ded5b7';k.fillText(label,0,72)
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 let p=group(bars,x,-.153,-.68);p.rotation.x=.2
 cyl(p,rubber,0,0,0,.073,.072,.09,40,PI/2)
 mesh(p,new T.TorusGeometry(.068,.005,8,40),silver,0,0,.046)
 mesh(p,new T.CircleGeometry(.066,48),new T.MeshBasicMaterial({map:tx}),0,0,.047)
 let needle=group(p,0,0,.049);box(needle,new T.MeshBasicMaterial({color:0xff4a22}),.022,0,0,.068,.0028,.002)
 cyl(p,silver,0,0,.051,.007,.007,.005,12,PI/2);gaugeNeedles.push(needle)}
gauge(-.083,'km/h',160);gauge(.083,'×1000 rpm',8)
const tank=ell(bars,rides[0].paint,0,-.397,-.317,.212,.178,.347)
cyl(bars,silver,0,-.226,-.431,.049,.053,.024,32,.14)
cyl(bars,rubber,0,-.211,-.434,.035,.036,.004,32,.14)
box(bars,rubber,0,-.24,-.56,.19,.072,.089)
for(let s of [-1,1]){
 const tube=(x,y,z,u,v,w,r,m=silver)=>rod3(bars,m,s*x,y,z,s*u,v,w,r)
 tube(0,-.214,-.542,.135,-.214,-.542,.016)
 tube(.135,-.214,-.542,.223,-.167,-.54,.016)
 tube(.222,-.167,-.54,.38,-.184,-.461,.015)
 tube(.299,-.175,-.502,.439,-.19,-.432,.026,rubber)
 tube(.31,-.149,-.562,.458,-.151,-.531,.007)
 tube(.276,-.15,-.545,.31,-.076,-.57,.006)
 tube(.31,-.076,-.57,.414,-.023,-.568,.006)
 let p=group(bars,s*.443,-.016,-.57);p.rotation.y=-s*.37
 cyl(p,rubber,0,0,0,.076,.074,.024,40,PI/2)
 mesh(p,new T.TorusGeometry(.072,.005,8,40),silver,0,0,.013)
 let g=new T.CircleGeometry(.069,44),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(1-uv.getX(i))*.50+(s<0?0:.5))
 mesh(p,g,new T.MeshBasicMaterial({map:rearRT.texture}),0,0,.014)
 box(bars,rubber,s*.284,-.177,-.511,.048,.066,.073,0,-s*.27,.05)
 box(bars,s>0?enamel(0xb92221):silver,s*.283,-.152,-.476,.023,.018,.012)
 cyl(bars,silver,s*.062,-.216,-.516,.012,.012,.014,8,PI/2)
 // Gripping hand, wrist and cuff
 tube(.388,-.207,-.406,.448,-.293,-.272,.043,hand)
 tube(.421,-.255,-.323,.58,-.425,-.12,.061,sleeve)
 tube(.419,-.249,-.331,.436,-.27,-.307,.064,rubber)
 let palm=ell(bars,hand,s*.372,-.17,-.438,.067,.046,.054);palm.rotation.y=-s*.46
 for(let i=0;i<4;i++){
 let u=.326+i*.025
 ell(bars,hand,s*u,-.157+i*.003,-.486+.012*i,.014,.025,.043).rotation.x=-.37
 ell(bars,hand,s*u,-.177+i*.003,-.514+.012*i,.013,.029,.014)}
 ell(bars,hand,s*.33,-.201,-.444,.037,.016,.02).rotation.y=-s*.6}
// Sea-green step-through with a gently curved leg shield and small pressed wheels.
const scooterPaint=enamel(0x19a997,.29,.24),creamPaint=enamel(0xffefc2,.2,.32)
{
 const bx=1.35,bz=10.62,a=.145,p=group(street,bx,.015,bz)
 p.rotation.y=PI+a
 const head=new T.MeshBasicMaterial({color:0xffefc4}),tail=new T.MeshBasicMaterial({color:0xff3814})
 const bar=(x,y,z,u,v,w,r,m=silver)=>rod3(p,m,x,y,z,u,v,w,r)
 for(let k of [-.593,.607]){
 for(let [r,t,m] of [[.183,.052,rubber],[.139,.016,silver]])mesh(p,new T.TorusGeometry(r,t,10,32),m,0,.23,k,0,PI/2)
 cyl(p,silver,0,.23,k,.127,.127,.12,20,0,0,PI/2)
 for(let s of [-1,1]){
 for(let i=0;i<6;i++)cyl(p,rubber,s*.061,.23+.083*Math.cos(i*PI/3),k+.083*Math.sin(i*PI/3),.027,.027,.005,10,0,0,PI/2)
 cyl(p,silver,s*.072,.23,k,.037,.037,.044,16,0,0,PI/2)}}
 ell(p,scooterPaint,0,.492,-.442,.275,.244,.477)
 ell(p,creamPaint,0,.558,-.492,.28,.105,.424)
 ell(p,scooterPaint,0,.641,-.43,.265,.11,.452)
 ell(p,rubber,0,.747,-.433,.255,.094,.439)
 ell(p,tail,0,.592,-.902,.146,.054,.025)
 box(p,scooterPaint,0,.237,.026,.441,.108,.76);box(p,rubber,0,.298,.065,.426,.023,.706)
 for(let i=-2;i<=2;i++)box(p,0x353333,i*.07,.314,.091,.018,.009,.485)
 for(let s of [-1,1]){
 bar(s*.078,.227,.607,s*.078,.833,.427,.028)
 bar(s*.221,.322,.39,s*.22,.856,.48,.013)
 bar(s*.168,.475,-.23,s*.18,.258,-.805,.049,rubber)
 bar(s*.184,.257,-.43,s*.185,.257,-.81,.031)
 bar(s*.19,.746,-.682,s*.17,.782,-.905,.014)
 bar(s*.16,1.024,.377,s*.375,1.001,.316,.024,rubber)
 bar(s*.208,1.022,.37,s*.302,1.225,.374,.009)
 ell(p,scooterPaint,s*.313,1.232,.376,.083,.056,.031)
 ell(p,silver,s*.313,1.232,.351,.074,.049,.013)
 ell(p,golden,s*.177,.747,.552,.039,.094,.04)
 cyl(p,golden,s*.19,1.013,.48,.031,.031,.046,16,PI/2)
 }
 bar(-.17,.782,-.905,.17,.782,-.905,.015)
 bar(0,.61,.417,0,1.017,.41,.059,rubber)
 ell(p,scooterPaint,0,.49,.61,.114,.072,.257)
 ell(p,scooterPaint,0,.603,.45,.247,.36,.139).rotation.x=.14
 ell(p,creamPaint,0,.628,.555,.125,.261,.055).rotation.x=.14
 for(let i=0;i<4;i++)box(p,rubber,0,.56+i*.03,.611,.118-i*.009,.012,.012)
 ell(p,scooterPaint,0,1.013,.42,.24,.117,.135)
 ell(p,silver,0,1.02,.525,.151,.091,.035)
 ell(p,head,0,1.021,.543,.133,.075,.026)
 box(p,creamPaint,0,.439,-.878,.225,.089,.014,.17)
 rides.push({name:'Monsoon Scooty',paint:scooterPaint,model:p,x:bx,z:bz,a,bx,bz,initial:a,scoot:true})
}
const fairing=group(bars)
ell(fairing,scooterPaint,0,-.217,-.679,.301,.126,.059)
ell(fairing,creamPaint,0,-.177,-.675,.202,.101,.052)
ell(fairing,rubber,0,-.157,-.661,.181,.086,.044)
ell(fairing,scooterPaint,0,-.402,-.54,.173,.145,.081)
for(let i of [-1,1])ell(fairing,golden,i*.215,-.199,-.555,.017,.011,.01)
fairing.visible=false
for(const needle of gaugeNeedles){needle.parent.userData.park=needle.parent.position.clone()}
let lastHorn=-10,hornTime=-10,talkTarget=null,chatEnd=0
function toot(){
 if(!mounted||mapOpen||life-lastHorn<.6)return
 lastHorn=hornTime=life
 let c=villageSounds.wake();if(!c)return
 if(mounted.cycle){tone(1130,.24,.043,'sine');tone(1510,.16,.026,'sine',.026);return;}
 for(let f of mounted.scoot?[565,735]:[397,498]){
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime
 o.type='sawtooth';o.frequency.value=f;o.frequency.setTargetAtTime(f*.97,t+.14,.03)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.064,t+.02);g.gain.setValueAtTime(.061,t+.155);g.gain.exponentialRampToValueAtTime(.0001,t+.215)
 o.connect(g).connect(villageSounds.bus);o.start();o.stop(t+.23)}}

// Articulated pedestrians with shared instanced geometry.
const folk=[],mintPeople=[],kinds=[new T.SphereGeometry(1,12,9),new T.CylinderGeometry(.84,1,1,12),new T.BoxGeometry(),new T.CylinderGeometry(.69,1,1,16)]
const crowdBatches=kinds.map(g=>{
 let m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:false}),3200)
 m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);street.add(m);return m})
const folkNames=['Sanjay','Meera','Asha','Vilas','Shobha','Rahul','Madhav','Kavita','Prakash','Sneha','Mohan','Suman','Amol','Leela','Tara','Vijay','Nisha','Gopal','Ram','Radha','Deepa','Yash','Smita','Kiran','Ajay','Anita','Ravi','Pooja','Suraj','Shaila','Gauri','Suresh','Neeta','Anand','Hari','Lata','Nilesh','Priya','Mahesh','Vaishali','Manisha','Shankar','Maya','Amit','Ramesh','Usha','Kishor','Rekha']
const lines=['नमस्कार! Welcome to Khakata.','Fresh vegetables are on sale at the chowk.','Take the west road for the temple.','The bank is just past the bazaar.','The fields look beautiful after the rain.','Kaka makes the best ginger tea in the village.']
const portraits=await new T.TextureLoader().loadAsync(window.KHAssets["textures/payload-004"])
portraits.colorSpace=T.SRGBColorSpace
const portraitMat=new T.MeshLambertMaterial({map:portraits,emissiveMap:portraits,emissive:0x909090})
const heads=Array.from({length:8},(_,id)=>{
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
 // Jaw, cheeks, brow and forehead. Project the portrait over the front half.
 let profile=[[0,.032,.044,.061],[.035,.054,.065,.049],[.1,.074,.084,.031],[.22,.089,.10,.017],[.38,.099,.114,.006],[.54,.098,.116,0],[.74,.099,.115,-.006],[.89,.081,.09,-.012],[1,.024,.048,-.014]]
 for(let j=0;j<=40;j++){
 let v=j/40,a=profile.findIndex(k=>k[0]>=v);a=Math.max(1,a)
 let r=profile[a-1],b=profile[a],f=(v-r[0])/(b[0]-r[0]),mix=k=>r[k]+(b[k]-r[k])*f
 for(let i=0;i<=56;i++){
 let u=(i/56-.5)*Math.PI*2,c=Math.cos(u),sn=Math.sin(u)
 let nose=.033*Math.exp(-u*u*43-(v-.361)**2*122)+.013*Math.exp(-u*u*72-(v-.47)**2*41)
 pos.push(mix(1)*sn,v*.29-.045,mix(2)*c+mix(3)+nose)
 let tx=.5+.339*Math.sin(Math.max(-1.57,Math.min(1.57,u)))*mix(1)/.099
 let chin=[.856,.908,.905,.933,.914,.94,.893,.904][id]
 uv.push((id%4+tx)/4,1-(Math.floor(id/4)+chin*(1-v)+.009*v)/2)
 let k=pos.length/3-1;if(i&&j)idx.push(k-58,k-57,k,k-58,k,k-1)
 }}
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo
})

function person(X,Z,A,goalX,goalZ,job='',forceMale=false){
 let i=X===HX+1.3?7:folk.length,female=!forceMale&&[1,2,4,7,9,11].includes(i%12),sari=female&&i%3!==1,farmer=!forceMale&&!female&&i%3===0
 let root=new T.Group(),parts=[],torso=group(root,0,.865,0),head=group(torso,0,.632,0),limbs=[]
 let shirt=[0xf2db9c,0xe93a69,0x189489,0xffecd1,0xf88426,0x287dac,0xeee8dc,0x9347ae,0x2d5674,0xb9223b,0x52875a,0xe9b443][i%12]
 if(forceMale&&job.includes('आलू'))shirt=0xc2b18b;
 let skin=X===HX+1.3?0xf6b18a:[0xae603a,0xcb8150,0x925131,0xcb8c62,0xac6040][i%5],pants=farmer?0xf6eddb:female?0x292848:0x263f54,hair=i%10===0?0x534140:0x221819,trim=0xffcf55
 const part=(parent,type,c,x,y,z,w,h,d,r=0)=>{let l=group(parent,x,y,z);l.scale.set(w,h,d);l.rotation.z=r;parts.push([l,type,new T.Color(c)]);return l}
 const ball=(p,c,...a)=>part(p,0,c,...a),cone=(p,c,...a)=>part(p,1,c,...a),slab=(p,c,...a)=>part(p,2,c,...a)
 let stature=.93+(i*7%13)*.011;root.scale.set(stature*(.93+i%4*.043),stature,stature)
 ball(root,0x30271e,0,.017,0,.285,.012,.185)
 ball(torso,shirt,0,.29,0,.207,.315,.137)
 cone(torso,shirt,0,.165,0,.19,.407,.14)
 ball(torso,shirt,0,.478,0,.229,.085,.132)
 cone(torso,skin,0,.563,0,.071,.15,.069)
 if(sari||farmer||female){
 let hem=sari?.789:farmer?.356:.285
 part(torso,3,shirt,0,.025-hem/2,0,.246,hem,.182)
 cone(torso,trim,0,.057-hem,0,.248,.032,.184)}
 if(sari||female){
 let drape=sari?0xeeac32:0xf5d8a5
 slab(torso,drape,0,.279,.137,.128,.624,.027,-.565)
 slab(torso,shirt,0,.28,.155,.087,.61,.016,-.565)
 slab(torso,drape,.17,.141,-.127,.144,.77,.044,.082)
 }else{
 for(let j=0;j<4;j++)ball(torso,0xd1c5a3,0,.435-j*.087,.139,.009,.009,.007)
 for(let s of [-1,1])slab(torso,shirt,s*.046,.483,.105,.069,.095,.031,-s*.57)
 if(farmer){slab(torso,0xc4431d,.141,.31,.116,.071,.481,.04,.08);slab(torso,trim,.146,.107,.143,.069,.025,.01)}
 else slab(torso,shirt,.097,.338,.118,.095,.106,.022)}
 let fid=[0,1,2,5,4,3,6,7,3,1,0,4][i%12]
 if(i>=12)fid=({0:6,6:5,5:3,3:0,1:4,4:2,2:7,7:1})[fid]
 if(forceMale)fid=3
 const mask=head.userData.mask=new T.Mesh(heads[fid],portraitMat);street.add(mask);mask.matrixAutoUpdate=false
 hair=fid===5?0x625650:0x1e1516
 ball(head,hair,0,.193,-.027,.106,.072,.116)
 ball(head,hair,0,.116,-.066,.106,.128,.082)
 if(female){
 ball(head,hair,0,.065,-.135,.085,.088,.082)
 if(i%2)ball(head,hair,0,-.044,-.138,.052,.16,.05)}
 
 if(farmer){
 if(i%2){cone(head,0xfff9e6,0,.241,0,.143,.084,.132);ball(head,0xfff9e6,0,.274,0,.122,.041,.124)}
 else for(let n=0;n<4;n++)ball(head,n%2?0xf58924:0xd14421,0,.199+n*.03,0,.16-n*.009,.051,.155-n*.007,(n%2?1:-1)*.13)}
 for(let s of [-1,1]){
 ball(head,skin,s*.1,.066,-.003,.015,.032,.021)
 if(female)ball(head,trim,s*.105,.023,.005,.009,.019,.012)
 let leg=group(root,s*.095,.863,0),knee=group(leg,0,-.395,0),arm=group(torso,s*.212,.463,0),elbow=group(arm,0,-.288,0)
 limbs.push({leg,knee,arm,elbow,s})
 if(!sari){
 cone(leg,pants,0,-.193,0,.087,.414,.089);ball(leg,pants,0,-.39,0,.078,.083,.079)
 cone(knee,pants,0,-.181,0,.066,.39,.067)}
 ball(knee,0x382723,0,-.409,.042,.072,.05,.138)
 ball(knee,0x241c19,0,-.44,.049,.074,.023,.14)
 arm.rotation.z=s*.1
 ball(arm,shirt,0,-.04,0,.077,.094,.077)
 cone(arm,shirt,0,-.117,0,.072,.215,.071)
 cone(arm,skin,0,-.25,0,.048,.11,.05)
 ball(elbow,skin,0,0,0,.051,.058,.053)
 cone(elbow,skin,0,-.123,0,.043,.246,.046)
 ball(elbow,skin,0,-.288,.01,.047,.078,.041)
 if(female)cone(elbow,trim,0,-.215,0,.047,.025,.05)
 if(s===1&&i%4===1){let bag=group(elbow,0,-.3,0)
 for(let q of [-1,1])slab(bag,0x775135,0,-.081,q*.053,.018,.18,.02).rotation.x=-q*.43
 slab(bag,0xcb8f4d,0,-.269,0,.122,.237,.282)
 slab(bag,0xe7c388,.063,-.264,0,.007,.033,.275)}}
 root.position.set(X,.013,Z);root.rotation.y=A
 folk.push({root,head,limbs,parts,torso,female,home:[X,Z],end:goalX==null?null:[goalX,goalZ],toward:true,phase:i*2.4,angle:A,pause:0,sari,name:folkNames[i]||'Neighbour',line:job||lines[i%lines.length],i})}
// Pairs, stall keepers and people crossing the road.
person(-2.83,7.18,1.26);person(-1.77,7.63,-1.97)
person(1.42,5.32,0,1.42,8.55)
person(-3.55,.17,-1.47,null,null,'गरम चहा! Have a cup of tea before you go.')
person(3.64,-.65,1.46)
person(-1.47,-4,0,-1.47,-.31)
person(1.64,-2.32,PI,1.64,-9)
person(-4.1,-4.6,1.5);person(-3.25,-4.57,-1.68)
person(-4.1,-6,0,-4.1,-3)
person(7,-10.25,0,null,null,'Fresh tomatoes and limes today!')
person(7,-8.19,PI)
person(-7,-10.25,0);person(-7,-8.19,PI)
person(-6,-9.76,1.57,4.81,-9.76)
person(5.78,-18.35,-1.57,-4.65,-18.35)
person(-1.42,-18,PI,-1.42,-40);person(1.3,-32,0,1.3,-19)
person(3.51,-24,-1.4);person(2.54,-23.74,1.85)
person(-1.9,-29.5,1.57,2.32,-29.5)
person(-6.52,-23.42,.8,null,null,'खाकटा ग्रामपंचायतीत आपले स्वागत आहे!');person(-1.4,-45.23,PI,-1.4,-69)
person(1.6,-61,0,1.6,-41)
person(11,-10.99,0);person(21,-17,PI)
person(9.4,-14.7,1.57,28,-14.7);person(30,-12.95,-1.57,13,-12.95)
person(-15,-13,-1.57,-32,-13);person(-25,-15.2,1.57,-16,-15.2)
person(-30,-18,PI,-30,-50);person(-32.25,-41,0,-32.25,-17)
person(-27,-45.1,PI);person(-30,-53.42,2.4);person(-29.32,-54.3,-.84)
person(-26,-50,PI/2,-3,-50);person(-6,-48.6,-PI/2,-28,-48.6)
person(32,-17,PI,32,-47);person(30,-38,0,30,3)
person(40,-16,1.8);person(41,-16.3,-1.26)
person(16,-51,1.5,36,-51);person(22,-49,-1.5,3,-49)
person(-31,8,PI,-31,-8);person(13,18,1.57,34,18)
person(-10,17,-1.57,-32,17)
person(79,-12,1.57,91,-12);person(57,-13,-1.57,42,-13)
person(-78,-15,1.57,-45,-15);person(60,46,3.14,60,22)
const gate=group(street,HX+.79,0,HZ),door=group(street,HX+.82,0,HZ-2.98)
ironGate(gate,0,1.02,.7,2.68)
box(gate,grill,.51,1.68,0,1.02,.04,.045)
box(gate,0xbaa577,.94,1.6,.068,.032,.225,.05)
box(door,0x6c2615,.46,1.86,0,.92,2.34,.076)
for(let i=0;i<9;i++)box(door,0x86381c,.46,.84+i*.25,.044,.84,.23,.012)
box(door,0xdeb358,.814,1.6,.091,.04,.22,.055)
person(HX+1.3,HZ-3.24,0,null,null,'आ गए आप? चाय बनाऊँ?')
const anjali=folk.pop();anjali.name='Resident';anjali.head.userData.mask.visible=false
const faceTile=window.KHAssets["textures/payload-005"],bride=anjali.head.userData.mask
const bridalMap=await new T.TextureLoader().loadAsync(faceTile)
bridalMap.colorSpace=T.SRGBColorSpace
bride.material=new T.MeshLambertMaterial({map:bridalMap,emissiveMap:bridalMap,emissive:0x727272})
bride.geometry=bride.geometry.clone()
const facialUV=bride.geometry.attributes.uv,facialPos=bride.geometry.attributes.position
// Follow the photographed head tilt and perspective along each latitude.
const registration=[[0,836,698,22,48],[.09,829,681,42,77],[.225,822,638,67,118],[.35,813,605,70,134],[.515,812,555,76,131],[.64,804,521,71,133],[.8,809,464,78,128],[1,832,385,44,65]]
for(let j=0;j<=40;j++){
 let v=j/40,i=Math.max(1,registration.findIndex(a=>a[0]>=v)),lo=registration[i-1],hi=registration[i],f=(v-lo[0])/(hi[0]-lo[0]),at=k=>lo[k]*(1-f)+hi[k]*f
 for(let q=0;q<=56;q++){
 let n=j*57+q,u=(q/56-.5)*2*PI,s=Math.sin(Math.max(-1.57,Math.min(1.57,u)))
 let dx=s*at(s<0?3:4),dy=at(2)-dx*.164
 facialUV.setXY(n,(at(1)+dx-703)/284,1-(dy-350)/356)
 }}
const rest=facialPos.array.slice()
let speechBuffer,speaker,meterNode,spoken=0,loadingSpeech
const samples=new Uint8Array(512)
function prepareGreeting(){
 let c=villageSounds.wake()
 if(!c||loadingSpeech||!window.KHAssets["embedded-media/payload-006"])return
 loadingSpeech=c.decodeAudioData(Uint8Array.from(atob(window.KHAssets["embedded-media/payload-006"]),i=>i.charCodeAt(0)).buffer).then(buffer=>speechBuffer=buffer).catch(()=>{loadingSpeech=null})
}
async function speakWelcome(){
 if(speaker)return
 prepareGreeting();await loadingSpeech
 if(!speechBuffer||speaker||!atHouse()||visit<5.7||visit>15)return
 let c=villageSounds.wake(),node=c.createBufferSource(),level=c.createGain()
 meterNode=c.createAnalyser();meterNode.fftSize=512;node.buffer=speechBuffer;level.gain.value=1.32
 node.connect(meterNode).connect(level).connect(villageSounds.bus)
 speaker=node;node.onended=()=>{if(speaker===node)speaker=null;node.disconnect();level.disconnect()}
 node.start();spoken++
}
let openness=0
function updateSpeech(){
 if(!speaker&&!openness)return
 let amount=0
 if(speaker){
 if(!atHouse()){speaker.stop();speaker=null}
 else{meterNode.getByteTimeDomainData(samples);for(let a of samples)amount+=(a-128)**2;amount=Math.min(1,Math.sqrt(amount/512)*.115)}
 }
 openness=openness*.36+amount*.64
 if(openness<.006)openness=0
 for(let j=0;j<16;j++)for(let i=16;i<=40;i++){
 let k=j*57+i
 facialPos.setY(k,rest[k*3+1]-openness*.009*Math.exp(-(((i-28)/5)**2)-(((j-6)/3)**2)))
 }
 facialPos.needsUpdate=true
}

let visit=-1
function ring(){
 if(visit>=0||mounted||mapOpen)return
 prepareGreeting();visit=0;message('घंटी बजी  •  अंजलि आ रही हैं')
 let c=villageSounds.wake();if(!c)return
 for(let [hz,delay] of [[784,0],[622,.49]])for(let r of [1,2,3.01]){
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay
 o.frequency.value=hz*r;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.21/r**2,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+1.65/r)
 o.connect(g).connect(villageSounds.bus);o.start(t);o.stop(t+1.75)}
}
function atHouse(){return !controlled&&!mounted&&!mapOpen&&Math.abs(x-HX)<7&&z>HZ&&z<HZ+12}
function ringHere(){return atHouse()&&Math.hypot(x-HX-2.32,z-HZ)<3.4}
function bellPress(){
 if(!atHouse())return
 if(visit>=0){if(visit>5.8&&visit<15&&atHouse()){speakWelcome();message('निवासी  •  आ गए आप? चाय बनाऊँ?');tipUntil=performance.now()+3500};return}
 if(!ringHere()||z<HZ+2.65||x<HX+.6){x=HX+1.97;z=HZ+4.26;yaw=.32;pitch=-.085;keys={};dirty=true}
 ring()}
$('ring').onclick=bellPress
$('family').onclick=()=>{
 if(mounted){interactBike();if(mounted)return}
 if(mapOpen)toggleMap()
 keys={};x=HX;z=HZ+Math.max(7.9,11.7/camera.aspect);yaw=0;pitch=.113;dirty=true;sway=0;tipUntil=0
}
function visitTick(dt){
 $('ring').hidden=!atHouse()||visit>=0
 updateSpeech();if(visit<0)return
 visit+=dt
 const t=visit,p=anjali,cut=v=>Math.min(1,Math.max(0,v)),ease=v=>cut(v)**2*(3-2*cut(v))
 door.rotation.y=1.56*ease((t-.53)*1.6)*(1-ease((t-21)*1.45))
 gate.rotation.y=1.58*ease((t-2.18)*1.3)*(1-ease((t-18.65)*1.55))
 let f=cut((t-1.31)/4.68)-cut((t-16)/4.68),u=1.3-.42*ease((f-.82)*6),v=-3.36+5.42*f
 if(t>1.25&&!folk.includes(p))folk.push(p)
 if(t>=22){folk.splice(folk.indexOf(p),1);p.head.userData.mask.visible=false;if(typeof khNPCs!=="undefined"&&khNPCs.has(p))khNPCs.get(p).root.visible=false;visit=-1;return}
 p.root.position.set(HX+u,.018+.68*(1-cut(v/1.275)),HZ+v)
 let a=Math.atan2(x-HX-u,z-HZ-v)
 p.root.rotation.y=t<6?0:t>15?PI*ease(t-15)+a*(1-ease(t-15)):a
 let step=(t>1.31&&t<5.99||t>16&&t<20.68)?Math.sin(39*f):0
 p.torso.position.y=.865+.022*Math.abs(step)
 p.head.rotation.x=.045*Math.sin(5*t)
 for(let l of p.limbs){l.leg.rotation.x=l.s*step*.29;l.knee.rotation.x=Math.max(0,-l.s*Math.cos(39*f))*.32
 l.arm.rotation.x=-l.s*step*.21;l.arm.rotation.z=l.s*.12;l.elbow.rotation.x=-.21
 if(l.s===-1&&t>5.8&&t<10){let w=ease((t-5.8)*2)*ease((10-t)*2);l.elbow.rotation.x-=1.47*w;l.arm.rotation.x=-.72*w;l.arm.rotation.z-=w*(.45+.21*Math.sin(6*t))}}
 if(t>=6&&t-dt<6&&atHouse()){speakWelcome();message('निवासी  •  आ गए आप? चाय बनाऊँ?');tipUntil=performance.now()+4200}
}
const hours=['सुबह','दोपहर','शाम','रात']
let hour=0
const skyView=new T.Mesh(new T.SphereGeometry(565,46,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sky:atmosphere.pano,period:atmosphere.period},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
 fragmentShader:`uniform sampler2D sky;uniform float period;varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);float y=max(d.y,0.);
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.5,asin(d.y)*.31831+.5);
 vec3 prev=texture2D(sky,uv).rgb;
 float clouds=smoothstep(.015,.33,prev.r-prev.b*.24);
 vec3 sun=normalize(period<.5?vec3(-.62,.51,.65):vec3(.32,.95,.42));
 float shine=max(0.,dot(d,sun));
 vec3 c=mix(period<.5?vec3(.83,.65,.49):vec3(.67,.87,1.15),vec3(.026,.23,.76),smoothstep(0.,.58,y)*.9+.10);
 c=mix(c,vec3(1.48,1.39,1.26),clouds*.32*smoothstep(.12,.55,y));
 c+=vec3(3.,2.1,1.2)*(pow(shine,90.)*.34+4.*smoothstep(.9996,.99985,shine));
 if(period>1.5)c=prev;
 if(period>2.5){
 float moon=dot(d,normalize(vec3(-.51,.548,-1.)));
 vec2 star=floor(uv*vec2(2250.,1125.));
 float r=fract(sin(dot(star,vec2(37.3,78.1)))*45272.91);
 c=mix(vec3(.034,.057,.141),vec3(.001,.004,.021),sqrt(y))+vec3(.014,.017,.028)*clouds;
 c+=vec3(.55,.72,1.)*(.29*pow(max(moon,0.),260.)+3.*smoothstep(.99945,.99955,moon)+step(.9982,r)*.89*smoothstep(.04,.3,y));}
 gl_FragColor=vec4(c,1.);}`}))
skyView.frustumCulled=false;skyView.renderOrder=-10;street.add(skyView)
function setClock(i){
 hour=i%4;atmosphere.period.value=hour;$('clock').textContent=hours[hour]+'  ·  N'
 street.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=[1.6,1.94,.89,.38][hour];if(o.isDirectionalLight){o.intensity=[2.18,2.45,1.52,.58][hour];o.color.set([0xffdfbd,0xfff4ea,0xffdbbd,0x96bbff][hour])}})
 portraitMat.emissive.set(hour===3?0x575767:0x909090);bride.material.emissive.copy(portraitMat.emissive).multiplyScalar(.70)
 dirty=true
}
$('clock').onclick=()=>setClock(hour+1)

function nearestPerson(){let b=null,d=2.85;for(let p of [...folk,...mintPeople]){if(p.mintReplacement||p.v8Fallen||p.khRainHidden)continue;let r=Math.hypot(p.root.position.x-x,p.root.position.z-z);if(r<d){b=p;d=r}}return b}
function talk(){
 if(mapOpen||mounted)return
 let n=nearestPerson()
 if(!n){message('Walk closer to a villager');return}
 if(n===anjali){message('निवासी  •  '+n.line);tipUntil=performance.now()+3600;return}let repeat=talkTarget===n&&life<chatEnd;talkTarget=n;chatEnd=life+3.6;if(n===teaSeller)v10PlayTea(true);else v11Talk(n,repeat);message(n.name+'  •  '+n.line);tipUntil=performance.now()+3600}
function crowdTick(dt){
 const counts=[0,0,0,0],S=Math.sin,C=Math.cos
 for(let p of folk){
 if(p.mintReplacement||p.khRainHidden){p.head.userData.mask.visible=false;continue}
 let v=p.root.position,dx=v.x-x,dz=v.z-z,d=Math.hypot(dx,dz),t=life+p.i,face=p.angle,speed=0;const aerial=flight&&kh21NearAerial(v.x,ridgeHeight(v.x,v.z)+1,v.z,50)
 if(!p.v8Fallen&&!(p.v8DodgeUntil>life)&&!p.khShelter&&p!==anjali&&!p.tea&&!p.cartVendor&&(flight?aerial:d<36)&&!mapOpen){
 let side=dx*C(yaw)-dz*S(yaw),ahead=-dx*S(yaw)-dz*C(yaw)
 let alert=mounted&&ahead>-1.1&&ahead<(life-hornTime<2?12:Math.max(4,Math.abs(velocity)*.7))&&Math.abs(side)<1.67
 let chat=p===talkTarget&&life<chatEnd&&d<4,turn=chat||d<1.56||alert
 let vx=0,vz=0
 if(alert||d<.84){
 let away=side>=0?1:-1
 vx=alert?away*C(yaw):dx/(d||1);vz=alert?-away*S(yaw):dz/(d||1);speed=alert?2.42:1.36
 }else if(!chat){
 let dest=p.toward&&p.end?p.end:p.home
 let a=dest[0]-v.x,b=dest[1]-v.z,r=Math.hypot(a,b)
 if(p.pause>life){}else if(r<.08){if(p.end){p.toward=!p.toward;p.pause=life+1.3+(p.i%4)*.52}}
 else{vx=a/r;vz=b/r;speed=.84+.085*(p.i%5);face=Math.atan2(vx,vz)}}
 if(speed>0){
 let tryStep=(u,w)=>kh27CrowdStepClear(p,u,w)
 let u=v.x+vx*speed*dt,w=v.z+vz*speed*dt
 if(tryStep(u,w)){v.x=u;v.z=w}else if(kh27CrowdSidestep(p,v,vx,vz,speed*dt)){face=Math.atan2(v.x-(u-vx*speed*dt),v.z-(w-vz*speed*dt));speed*=.76;}
 else if(p.kh28YieldUntil>life){speed=0}
 else if(p.end&&!alert){p.toward=!p.toward;p.pause=life+.39;speed=0}
 else speed=0}
 if(turn)face=Math.atan2(-dx,-dz)
 let diff=face-p.root.rotation.y
 p.root.rotation.y+=Math.atan2(S(diff),C(diff))*Math.min(1,dt*6)
 p.phase+=dt*speed*5.4
 let step=S(p.phase)*Math.min(1,speed),wave=chat||alert||(!p.end&&S(t*.71)>.65)
 p.head.rotation.y=turn?0:S(t*1.24)*.25;p.head.rotation.x=.054*S(t*(wave?5:1.64))
 p.torso.position.y=.865+.019*Math.abs(step)+.004*S(t*2.2);p.torso.rotation.y=.08*step
 for(let l of p.limbs){
 l.leg.rotation.x=l.s*step*(p.sari?.165:.455)
 l.knee.rotation.x=Math.max(0,-l.s*C(p.phase))*.54*Math.min(1,speed)
 l.arm.rotation.x=p.deal&&l.s===1?-1.34:-l.s*step*.37+(wave&&l.s<0?-.55:0)
 l.elbow.rotation.x=wave&&l.s<0?-1.38+.32*S(t*5):-.21-.13*Math.abs(step)
 l.arm.rotation.z=l.s*(wave&&l.s<0?.55:.115)}
 }
 if(p.tea&&!p.v8Fallen){let t=life+p.teaOffset,drink=Math.pow(.5+.5*Math.sin(t*.85),3),arm=p.limbs.find(l=>l.s===-1);
 p.root.rotation.y=p.angle;p.torso.rotation.y=.035*Math.sin(t);p.head.rotation.x=.04-.10*drink;
 arm.arm.rotation.x=-.40-.98*drink;arm.arm.rotation.z=-.13;arm.elbow.rotation.x=-.72-.45*drink;
 p.root.updateMatrixWorld(true);
 let hand=new T.Vector3(0,-.277,.061).applyMatrix4(arm.elbow.matrixWorld);p.cup.position.copy(hand);p.cup.position.y+=.052;
 p.cup.rotation.set(.09+.19*drink,p.root.rotation.y,0);p.cup.visible=flight?aerial:d<36;
 if(p.pani){p.cup.position.y-=.035;p.cup.visible=(flight?aerial:d<36)&&drink<.90;
  let other=p.limbs.find(l=>l.s===1);other.arm.rotation.x=-.46;other.elbow.rotation.x=-1.03;
  p.root.updateMatrixWorld(true);p.plate.position.copy(new T.Vector3(0,-.277,.055).applyMatrix4(other.elbow.matrixWorld));p.plate.position.y+=.04;p.plate.visible=flight?aerial:d<36;}
 }
 let mask=p.head.userData.mask
 mask.visible=flight?aerial:d<=34
 if(p.khFull){mask.visible=false;continue}
 if(flight?!aerial:d>34)continue
 p.root.updateMatrixWorld(true)
 mask.matrix.copy(p.head.matrixWorld);mask.matrixWorldNeedsUpdate=true
 for(let [node,k,c] of p.parts){let batch=crowdBatches[k],n=counts[k]++;batch.setMatrixAt(n,node.matrixWorld);batch.setColorAt(n,c)}
 }
 crowdBatches.forEach((m,i)=>{m.count=counts[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
}

const rideHint=document.createElement('div')
rideHint.style.cssText='position:fixed;bottom:77px;left:50%;transform:translateX(-50%);background:#101c20eb;border-radius:9px;color:#ffdc8c;padding:11px 18px;font:bold 14px system-ui;text-align:center;pointer-events:none;z-index:1;max-width:76vw'
document.body.append(rideHint)
let rideStart=0,mounted=null,velocity=0,lean=0,motor,tipUntil=0,tip='',rearTime=-1
const baseTips=$('tips').innerHTML
function motorSound(on){
 if(!on){if(motor){motor.g.gain.setTargetAtTime(0,motor.c.currentTime,.055);motor.os.forEach(o=>o.stop(motor.c.currentTime+.4));motor=null}return}
 if(mounted?.cycle)return;let c=villageSounds.wake();if(!c)return
 let g=c.createGain(),filter=c.createBiquadFilter();filter.frequency.value=mounted?.scoot?490:300;g.gain.value=.0001;g.gain.setTargetAtTime(.059,c.currentTime,.07)
 filter.connect(g).connect(villageSounds.bus)
 let os=[1,2.02,.51].map((r,i)=>{let o=c.createOscillator();o.type=i?'triangle':'sawtooth';o.frequency.value=55*r;o.connect(filter);o.start();return o})
 motor={g,c,os,filter}}
function nearby(){
 const candidates=rides.filter(b=>Math.hypot(b.x-x,b.z-z)<2.75);
 const score=b=>{let dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);if(d<.18)return d;let forward=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/d;return d-1.5*forward};
 return candidates.sort((a,b)=>score(a)-score(b))[0];
}
function slopeOK(u,v,r){
 if(u>-101)return true
 let dx=ridgeHeight(u+.45,v)-ridgeHeight(u-.45,v),dz=ridgeHeight(u,v+.45)-ridgeHeight(u,v-.45)
 return dx*dx+dz*dz<(r>.29?.37:.72)
}
function clearAt(u,v,r,ignore){
 return Math.hypot(u,v+14)>3.49+r&&inland(u,v)&&slopeOK(u,v,r)&&(ignore===villageTraffic.bus||!villageTraffic.bus?.blocksPoint?.(u,v,r))&&!window.kh27VehicleBlocks?.(u,v,r,ignore)&&!blocks.some(b=>{if(b.kh23BusProxy)return false;let [X,Z,w,d]=b;return Math.abs(u-X)<w+r&&Math.abs(v-Z)<d+r&&!window.v13SkipBlock?.(b,u,v)})&&!rides.some(b=>b!==ignore&&[-.63,0,.63].some(i=>Math.hypot(u-b.x-i*Math.sin(b.a),v-b.z-i*Math.cos(b.a))<r+.3))}
function message(t){tip=t;tipUntil=performance.now()+1750}
function kh26SafeVehicleExit(u,v,heading,half,ride=null){
 const candidates=[];
 for(const gap of [.55,.95,1.5,2.15])for(const sign of [1,-1])for(const forward of [0,-.62,.62,-1.25,1.25]){
  const side=sign*(half+gap),px=u+Math.cos(heading)*side+Math.sin(heading)*forward,pz=v-Math.sin(heading)*side+Math.cos(heading)*forward;
  if(Math.abs(ridgeHeight(px,pz)-ridgeHeight(u,v))>.72||!clearAt(px,pz,.33,ride))continue;
  if(folk.some(n=>!n.mintReplacement&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.61)||mintPeople.some(n=>n.route&&!n.khRainHidden&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.61))continue;
  candidates.push({px,pz,score:gap+Math.abs(forward)*.4+(roadNear(px,pz,.15)?.9:0)});
 }
 candidates.sort((a,b)=>a.score-b.score);const p=candidates[0];return p?[p.px,p.pz]:null;
}
function interactBike(){
 if(mapOpen)return
 if(!mounted){
 let b=nearby();if(!b){message('Walk closer to a bike or scooty • Look for the blue dots on M');return}
 mounted=b;x=b.x;z=b.z;yaw=b.a;pitch=-.081;velocity=lean=0;b.model.visible=false;tank.material=b.paint;rearTime=-1;motorSound(true)
 $('tips').textContent='W Accelerate　 S Brake / reverse　 A D Steer　 Space Stop　 E Get off　 B Horn'+(b.cycle?'':'　 Shift Boost')+'　 G Whistle　 Shift+M Map'
 }else{
 let b=mounted;
 if(Math.abs(velocity)>1.2){message('Stop before getting off');return;}
 const landing=kh26SafeVehicleExit(x,z,yaw+PI,.43,b);
 if(!landing){message('Move to an open spot first');return;}
 kh26StartAlight(b,null);
 b.model.position.set(x,ridgeHeight(x,z)+.027,z);b.model.rotation.set(Math.atan2(ridgeHeight(x+.7*Math.sin(yaw),z+.7*Math.cos(yaw))-ridgeHeight(x-.7*Math.sin(yaw),z-.7*Math.cos(yaw)),1.4),yaw+PI,0,"YXZ");b.model.visible=true;mounted=null;motorSound(false)
 ;[x,z]=landing;yaw=Math.atan2(x-b.x,z-b.z);pitch=-.53;velocity=lean=0;$('tips').innerHTML=baseTips
 }
 dirty=true;tipUntil=0;keys={}}
function hint(){
 let b=nearby(),who=nearestPerson(),msg=performance.now()<tipUntil?tip:byPump()?'F　•　हापसी / Pump water':mounted?mounted.name+'　 •　'+Math.round(Math.abs(velocity)*3.6)+' km/h'+(velocity<0?'　 R':''):b?'E　•　Ride '+b.name:who?'T　•　Talk to '+who.name:''
 let act=nearestAct()
 if(act&&performance.now()>=tipUntil)msg=act.key.replace('Key','')+'　•　'+valOf(act.label)
 const vehicleHint=performance.now()>=tipUntil?window.kh27VehicleHint?.():null;
 if(vehicleHint)msg=vehicleHint;
 rideHint.hidden=!vehicleHint&&atHouse()&&visit<0&&!b&&!act||!msg||mapOpen||document.body.classList.contains('clean')
 rideHint.style.bottom=mounted?'auto':'77px';rideHint.style.top=mounted?'76px':'auto';rideHint.style.left=mounted?'18px':'50%';rideHint.style.transform=mounted?'none':'translateX(-50%)';if(rideHint.textContent!==msg){
 rideHint.textContent=msg
 if(msg.startsWith('निवासी  •')){let icon=document.createElement('img');icon.src=faceTile;icon.style.cssText='width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:50% 62%;vertical-align:middle;margin-right:12px;border:2px solid #f9c476';rideHint.prepend(icon)}
 }}
function drive(dt){
 let f=k=>Number(!!keys[k]),steer=(f('KeyA')||f('ArrowLeft'))-(f('KeyD')||f('ArrowRight')),throttle=f('KeyW')-f('KeyS')
 if(keys.Space||!throttle)velocity=Math.sign(velocity)*Math.max(0,Math.abs(velocity)-dt*(keys.Space?16:3.7))
 else {const boost=kh36Boost(throttle,!mounted.cycle);velocity=clamp(velocity+dt*throttle*(velocity*throttle<0?11:(mounted.scoot?4.8:5.7)*(1+.36*boost)),-3,(mounted.scoot?13:18)*(1+.24*boost));}
 const fits=(u,v,a)=>[-.67,0,.67].every(i=>{
 let U=u+i*Math.sin(a),V=v+i*Math.cos(a)
 return clearAt(U,V,.33,mounted)&&(Math.abs(velocity)>=1.25||(!folk.some(n=>!n.mintReplacement&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.57)&&!mintPeople.some(n=>n.route&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.64)))})
 let angle=yaw+dt*steer*(velocity<-.1?-1:1)*(1.45-.028*Math.abs(velocity))
 if(fits(x,z,angle))yaw=angle
 let n=Math.ceil(Math.abs(velocity)*dt/.13)
 for(let i=0;i<n;i++){let u=x-Math.sin(yaw)*velocity*dt/n,v=z-Math.cos(yaw)*velocity*dt/n
 if(!fits(u,v,yaw)){velocity=0;break}x=u;z=v}
 Object.assign(mounted,{x,z,a:yaw})
 let speed=Math.abs(velocity)
 lean+=(steer*Math.min(.105,speed*.014)-lean)*Math.min(1,dt*6)
 if(motor){
 let t=motor.c.currentTime,hz=(mounted.scoot?71:43)+speed*(mounted.scoot?6.2:4.7)+Math.sin(life*18)*1.7
 motor.os.forEach((o,i)=>o.frequency.setTargetAtTime(hz*[1,2.02,.51][i],t,.075))
 motor.filter.frequency.setTargetAtTime(210+speed*33,t,.1)}
 camera.position.set(x,ridgeHeight(x,z)+1.442+Math.sin(life*19)*speed*.00053,z);let grade=Math.atan2(ridgeHeight(x-2*Math.sin(yaw),z-2*Math.cos(yaw))-ridgeHeight(x,z),2)
 camera.rotation.set(pitch+grade*.84,yaw,lean,'YXZ');camera.updateMatrixWorld()
 bars.rotation.z=lean*.7;bars.position.y=Math.sin(life*24)*.00083
 gaugeNeedles[0].rotation.z=PI*(1.25-speed*3.6/160*1.5);gaugeNeedles[1].rotation.z=PI*(1.25-(1.2+speed*.34)/8*1.5)
 where(x,z,yaw);hint()
}
const riderScene=new T.Scene(),riderCam=new T.OrthographicCamera(-1,1,1,-1,.1,100),rider=group(riderScene)
riderCam.position.z=10
async function makeView(src,isScoot){
 let pic=new Image();pic.src=src;await pic.decode()
 let root=group(rider),w=pic.width,h=pic.height,canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 let ctx=canvas.getContext('2d')
 if(!isScoot){
 let outline=new Path2D('M286 616 L321 599 345 584 353 555 376 508 Q383 483 411 492 Q428 470 443 476 Q458 451 481 465 Q501 453 520 462 Q547 454 555 480 L615 458 621 439 638 437 635 432 583 443 513 451 Q496 450 510 435 L595 426 656 410 700 399 721 397 711 363 Q707 351 693 346 L550 297 557 281 699 334 Q717 340 725 360 L741 406 748 415 Q776 394 811 392 L859 400 900 411 894 385 A55 47 0 0 1 983 349 Q1026 337 1064 349 A55 47 0 0 1 1151 386 L1145 413 1195 399 1241 389 1290 402 1293 367 1308 352 1320 349 Q1326 334 1378 355 L1494 284 1502 298 1387 355 1376 405 1418 423 1480 430 1535 440 Q1554 457 1532 462 L1459 449 1416 441 1431 460 1496 486 Q1495 454 1539 462 Q1564 454 1584 467 Q1607 455 1623 476 Q1652 473 1663 495 Q1686 485 1698 526 L1720 579 1781 616 1638 616 1495 577 Q1455 565 1466 525 L1394 501 1366 518 1317 490 1302 467 1258 461 1253 488 1191 495 1148 516 1137 595 1176 616 874 616 910 593 903 514 845 496 794 487 787 462 744 470 731 493 685 519 657 495 588 523 Q602 552 562 573 L479 615 Z')
 for(let x of [478,1581]){outline.moveTo(x+86,260);outline.ellipse(x,260,86,79,0,0,Math.PI*2)}
 ctx.clip(outline)}
 ctx.drawImage(pic,0,0)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 let mat=new T.MeshBasicMaterial({map:tex,transparent:true,color:0xc8bdc1,depthWrite:false})
 let base=new T.Mesh(new T.PlaneGeometry(w,h),mat);base.position.y=h/2;root.add(base)
 function layer(g,material,x,y,z){
 let m=new T.Mesh(g,material);m.position.set(x-w/2,h-y,z);root.add(m);m.renderOrder=z;return m}
 if(!isScoot)for(let s of [-1,1]){
 let g=new T.CircleGeometry(1,64),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(1-uv.getX(i))*.5+(s<0?0:.5))
 layer(g,new T.MeshBasicMaterial({map:rearRT.texture}),s<0?478:1581,260,1).scale.set(75,69,1)}
 const needles=[]
 function dial(x,y,r,max,unit,stretch){
 let c=document.createElement('canvas');c.width=c.height=512;let p=c.getContext('2d');p.translate(256,256)
 let grad=p.createLinearGradient(0,-255,0,255);grad.addColorStop(0,'#51616b');grad.addColorStop(.6,'#17202a');grad.addColorStop(1,'#090e13');p.fillStyle=grad;p.fillRect(-256,-256,512,512)
 p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff3d6';p.font='bold 28px Arial'
 for(let n=0;n<=40;n++){
 let a=Math.PI*(.75+n*1.5/40);p.save();p.rotate(a);p.fillStyle=n>33?'#ff7148':'#fff4d8';p.fillRect(n%5?216:195,-3,n%5?20:41,6);p.restore()
 if(n%5===0)p.fillText(n*max/40,156*Math.cos(a),156*Math.sin(a))}
 p.font='bold 25px Arial';p.fillText(unit,0,100);p.font='italic bold 24px Arial';p.fillText(isScoot?'CITY':'125',0,-75)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 let disc=layer(new T.CircleGeometry(r,64),new T.MeshBasicMaterial({map:t}),x,y,2);disc.scale.y=stretch
 let pivot=group(root,x-w/2,h-y,3);pivot.scale.y=stretch
 let n=group(pivot),pointer=new T.Mesh(new T.PlaneGeometry(r*.93,r*.045),new T.MeshBasicMaterial({color:0xff491c}));pointer.position.x=.34*r;n.add(pointer);needles.push(n)
 layer(new T.CircleGeometry(r*.093,24),new T.MeshBasicMaterial({color:0xb5b9bf}),x,y,4)}
 if(isScoot)dial(883,297,202,120,'km/h',1)
 else{dial(947,382,46,160,'km/h',.83);dial(1099,382,46,8,'×1000 rpm',.83)}
 return {root,needles}}
const [bikeView,scootView]=await Promise.all([makeView(window.KHAssets["textures/payload-007"],false),makeView(window.KHAssets["textures/payload-008"],true)])
const rideBikeScene=new T.Scene(),rideBikeRoot=group(rideBikeScene),rideBikeEye=new T.PerspectiveCamera(70,1,.045,8);
lightRig(rideBikeScene);rideBikeRoot.rotation.y=PI;makeVehicleModel('red-commuter-motorcycle',rideBikeRoot,2.01);
function showBars(){
 if(!mounted.scoot){
  rideBikeEye.aspect=camera.aspect;rideBikeEye.updateProjectionMatrix();
  rideBikeEye.position.set(0,1.49+.003*Math.sin(life*20),.64);
  rideBikeEye.rotation.set(-.19,0,lean*.60,'YXZ');
  renderer.autoClear=false;renderer.clearDepth();renderer.render(rideBikeScene,rideBikeEye);renderer.autoClear=true;return
 }
 let sc=!!mounted.scoot,v=sc?scootView:bikeView,s=Math.abs(velocity)
 bikeView.root.visible=!sc;scootView.root.visible=sc
 let k=Math.min(camera.aspect/(sc?1050:782),1/(sc?740:395))
 rider.scale.set(k,k,1);rider.position.y=-1-k*(sc?218:8)+.002*Math.sin(life*24);rider.rotation.z=lean*.53
 v.needles[0].rotation.z=-PI*(.75+1.5*s*3.6/(sc?120:160))
 if(!sc)v.needles[1].rotation.z=-PI*(.75+1.5*(1.2+s*.34)/8)
 riderCam.left=-camera.aspect;riderCam.right=camera.aspect;riderCam.updateProjectionMatrix()
 renderer.autoClear=false;renderer.clearDepth();renderer.render(riderScene,riderCam);renderer.autoClear=true
}

let keys={},x,z,yaw,pitch,phase=0,sway=0,life=0,last=0,goal=1,frames=0
function reset(){for(let n of folk){n.root.position.set(n.home[0],.013,n.home[1]);n.toward=true;n.pause=0}if(mapOpen)toggleMap();if(mounted){mounted.model.visible=true;motorSound(false);mounted=null;$('tips').innerHTML=baseTips}
for(let b of rides){b.x=b.bx;b.z=b.bz;b.a=b.initial;b.model.position.set(b.x,ridgeHeight(b.x,b.z)+.009,b.z);b.model.rotation.set(0,b.a+PI,0)}velocity=lean=0;dirty=true;tipUntil=0;keys={};x=0;z=122;yaw=0;pitch=.15;phase=0;sway=0}
reset();setClock(0);$('home').onclick=reset
const updates=[],actions=[],stops=[],companions=new Map();let v9Pack,v9Call,v9Boat;
// Pre-planned collision-aware road routes follow the actual curved road atlas.
const villageTraffic={bus:null,vendor:null,stall:null};
function kh24BusRoute(){
 const a=window.KHAssets["routes/bus"];
 if(Array.isArray(a?.path)&&a.path.length>2000&&Array.isArray(a.stops))return a;
 kh24Warn('bus-route','Bus route pack unavailable. Using the bundled route copy.');
 return {"path":[[11.6,125.8],[10.8,125.8],[10.0,125.8],[9.2,125.8],[8.4,125.8],[7.6,125.8],[6.8,125.8],[6.0,125.8],[5.2,125.8],[4.4,125.8],[3.6,125.8],[2.8,125.8],[2.0,125.8],[1.2,125.8],[0.45,125.75],[-0.1,125.5],[-0.35,124.95],[-0.4,124.2],[-0.4,123.4],[-0.4,122.6],[-0.4,121.8],[-0.4,121.0],[-0.4,120.2],[-0.4,119.4],[-0.4,118.6],[-0.4,117.8],[-0.4,117.0],[-0.4,116.2],[-0.4,115.4],[-0.4,114.6],[-0.4,113.8],[-0.35,113.0],[-0.15,112.2],[0.15,111.4],[0.35,110.6],[0.4,109.8],[0.45,109.0],[0.65,108.2],[0.95,107.4],[1.15,106.6],[1.25,105.8],[1.45,105.0],[1.75,104.2],[2.0,103.4],[2.25,102.6],[2.55,101.8],[2.75,101.0],[2.8,100.2],[2.8,99.4],[2.8,98.6],[2.8,97.8],[2.8,97.0],[2.8,96.2],[2.8,95.4],[2.8,94.6],[2.8,93.8],[2.8,93.0],[2.75,92.2],[2.55,91.5],[2.25,91.2],[2.05,91.5],[2.0,92.2],[1.95,93.0],[1.7,93.8],[1.15,94.6],[0.4,95.35],[-0.4,95.9],[-1.2,96.15],[-2.0,96.2],[-2.8,96.2],[-3.6,96.2],[-4.4,96.2],[-5.2,96.2],[-6.0,96.15],[-6.8,95.9],[-7.6,95.4],[-8.4,94.85],[-9.2,94.35],[-10.0,93.8],[-10.8,93.25],[-11.6,92.75],[-12.4,92.2],[-13.2,91.65],[-14.0,91.15],[-14.8,90.55],[-15.6,89.8],[-16.4,89.05],[-17.2,88.45],[-18.0,87.95],[-18.8,87.35],[-19.6,86.6],[-20.4,85.8],[-21.2,85.0],[-22.0,84.2],[-22.8,83.4],[-23.6,82.6],[-24.4,81.8],[-25.2,81.0],[-26.0,80.2],[-26.75,79.4],[-27.35,78.6],[-27.85,77.8],[-28.45,77.0],[-29.2,76.2],[-29.95,75.4],[-30.55,74.6],[-31.05,73.8],[-31.6,73.0],[-32.15,72.2],[-32.65,71.4],[-33.2,70.6],[-33.75,69.8],[-34.2,69.0],[-34.55,68.2],[-34.75,67.4],[-34.85,66.65],[-35.1,66.1],[-35.65,65.9],[-36.4,66.05],[-37.2,66.35],[-38.0,66.6],[-38.8,66.85],[-39.6,67.15],[-40.4,67.35],[-41.2,67.45],[-42.0,67.65],[-42.8,67.95],[-43.6,68.15],[-44.4,68.25],[-45.2,68.45],[-46.0,68.75],[-46.8,68.95],[-47.6,69.0],[-48.4,69.0],[-49.2,69.0],[-50.0,69.0],[-50.8,69.0],[-51.6,69.0],[-52.4,69.0],[-53.2,69.0],[-54.0,69.0],[-54.8,69.0],[-55.6,68.95],[-56.4,68.7],[-57.15,68.15],[-57.75,67.4],[-58.25,66.6],[-58.8,65.8],[-59.3,65.0],[-59.55,64.2],[-59.65,63.4],[-59.85,62.6],[-60.2,61.8],[-60.6,61.0],[-60.95,60.2],[-61.15,59.4],[-61.2,58.6],[-61.2,57.8],[-61.25,57.0],[-61.45,56.2],[-61.75,55.4],[-61.95,54.6],[-62.05,53.85],[-62.3,53.3],[-62.85,53.05],[-63.6,53.0],[-64.4,53.0],[-65.2,53.0],[-66.0,53.0],[-66.8,53.0],[-67.6,53.0],[-68.4,53.0],[-69.2,53.0],[-70.0,52.95],[-70.8,52.75],[-71.6,52.45],[-72.4,52.25],[-73.2,52.2],[-74.0,52.15],[-74.8,51.9],[-75.6,51.4],[-76.4,50.9],[-77.2,50.65],[-78.0,50.6],[-78.8,50.55],[-79.6,50.35],[-80.4,50.0],[-81.2,49.55],[-82.0,48.95],[-82.8,48.25],[-83.6,47.65],[-84.4,47.15],[-85.2,46.55],[-86.0,45.85],[-86.8,45.25],[-87.6,44.75],[-88.4,44.15],[-89.2,43.4],[-89.95,42.6],[-90.5,41.8],[-90.75,41.0],[-90.85,40.2],[-91.05,39.4],[-91.4,38.6],[-91.8,37.8],[-92.15,37.0],[-92.4,36.2],[-92.65,35.4],[-93.0,34.6],[-93.4,33.8],[-93.75,33.0],[-93.95,32.2],[-94.0,31.4],[-94.05,30.6],[-94.25,29.8],[-94.55,29.0],[-94.75,28.2],[-94.8,27.4],[-94.8,26.6],[-94.8,25.8],[-94.8,25.0],[-94.8,24.2],[-94.8,23.4],[-94.8,22.6],[-94.8,21.8],[-94.8,21.0],[-94.8,20.2],[-94.8,19.4],[-94.8,18.6],[-94.8,17.8],[-94.8,17.0],[-94.75,16.2],[-94.55,15.4],[-94.25,14.6],[-94.05,13.8],[-94.0,13.0],[-94.0,12.2],[-94.0,11.4],[-93.95,10.6],[-93.75,9.8],[-93.45,9.0],[-93.25,8.2],[-93.2,7.4],[-93.2,6.6],[-93.2,5.8],[-93.2,5.0],[-93.2,4.2],[-93.2,3.4],[-93.2,2.6],[-93.2,1.8],[-93.2,1.0],[-93.2,0.2],[-93.2,-0.6],[-93.2,-1.4],[-93.2,-2.2],[-93.2,-3.0],[-93.2,-3.8],[-93.2,-4.6],[-93.2,-5.4],[-93.2,-6.2],[-93.2,-7.0],[-93.2,-7.8],[-93.2,-8.6],[-93.15,-9.4],[-92.9,-10.2],[-92.35,-11.0],[-91.6,-11.8],[-90.8,-12.6],[-90.0,-13.35],[-89.2,-13.9],[-88.4,-14.15],[-87.6,-14.2],[-86.8,-14.2],[-86.0,-14.2],[-85.2,-14.2],[-84.4,-14.2],[-83.6,-14.2],[-82.8,-14.2],[-82.0,-14.2],[-81.2,-14.2],[-80.4,-14.2],[-79.6,-14.2],[-78.8,-14.2],[-78.0,-14.2],[-77.2,-14.2],[-76.4,-14.2],[-75.6,-14.2],[-74.8,-14.2],[-74.0,-14.2],[-73.2,-14.2],[-72.4,-14.2],[-71.6,-14.2],[-70.8,-14.2],[-70.0,-14.2],[-69.2,-14.2],[-68.4,-14.2],[-67.6,-14.2],[-66.8,-14.2],[-66.0,-14.2],[-65.2,-14.2],[-64.4,-14.2],[-63.6,-14.2],[-62.8,-14.2],[-62.05,-14.25],[-61.5,-14.5],[-61.25,-15.05],[-61.2,-15.8],[-61.2,-16.6],[-61.2,-17.4],[-61.2,-18.2],[-61.2,-19.0],[-61.2,-19.8],[-61.2,-20.6],[-61.2,-21.4],[-61.2,-22.2],[-61.2,-23.0],[-61.2,-23.8],[-61.2,-24.6],[-61.2,-25.4],[-61.2,-26.2],[-61.2,-27.0],[-61.2,-27.8],[-61.2,-28.6],[-61.2,-29.4],[-61.2,-30.2],[-61.2,-31.0],[-61.2,-31.8],[-61.2,-32.6],[-61.2,-33.4],[-61.2,-34.2],[-61.2,-35.0],[-61.2,-35.8],[-61.2,-36.6],[-61.2,-37.4],[-61.2,-38.2],[-61.2,-39.0],[-61.2,-39.8],[-61.2,-40.6],[-61.2,-41.4],[-61.2,-42.2],[-61.2,-43.0],[-61.2,-43.8],[-61.2,-44.6],[-61.2,-45.4],[-61.2,-46.2],[-61.2,-47.0],[-61.2,-47.8],[-61.2,-48.6],[-61.2,-49.4],[-61.2,-50.2],[-61.2,-51.0],[-61.2,-51.8],[-61.2,-52.6],[-61.15,-53.4],[-60.95,-54.2],[-60.65,-55.0],[-60.45,-55.8],[-60.4,-56.6],[-60.4,-57.4],[-60.4,-58.2],[-60.4,-59.0],[-60.4,-59.8],[-60.4,-60.6],[-60.4,-61.4],[-60.4,-62.2],[-60.4,-63.0],[-60.4,-63.8],[-60.4,-64.6],[-60.4,-65.4],[-60.4,-66.2],[-60.4,-67.0],[-60.4,-67.8],[-60.45,-68.6],[-60.7,-69.4],[-61.25,-70.2],[-62.0,-71.0],[-62.8,-71.8],[-63.6,-72.55],[-64.4,-73.1],[-65.2,-73.35],[-66.0,-73.4],[-66.8,-73.4],[-67.6,-73.4],[-68.4,-73.45],[-69.2,-73.65],[-70.0,-73.95],[-70.8,-74.15],[-71.6,-74.2],[-72.4,-74.2],[-73.2,-74.2],[-74.0,-74.2],[-74.8,-74.2],[-75.6,-74.2],[-76.4,-74.2],[-77.2,-74.2],[-78.0,-74.2],[-78.8,-74.2],[-79.6,-74.2],[-80.4,-74.2],[-81.2,-74.2],[-82.0,-74.2],[-82.8,-74.2],[-83.6,-74.2],[-84.4,-74.2],[-85.2,-74.2],[-86.0,-74.2],[-86.8,-74.2],[-87.6,-74.2],[-88.4,-74.2],[-89.2,-74.2],[-90.0,-74.2],[-90.8,-74.2],[-91.6,-74.2],[-92.35,-74.25],[-92.9,-74.5],[-93.15,-75.05],[-93.2,-75.8],[-93.2,-76.6],[-93.2,-77.4],[-93.2,-78.2],[-93.2,-79.0],[-93.25,-79.8],[-93.45,-80.6],[-93.8,-81.4],[-94.2,-82.2],[-94.55,-83.0],[-94.75,-83.8],[-94.8,-84.6],[-94.8,-85.4],[-94.8,-86.2],[-94.8,-87.0],[-94.8,-87.8],[-94.8,-88.6],[-94.75,-89.4],[-94.55,-90.2],[-94.2,-91.0],[-93.75,-91.8],[-93.15,-92.6],[-92.4,-93.4],[-91.6,-94.2],[-90.8,-95.0],[-90.0,-95.8],[-89.2,-96.6],[-88.4,-97.4],[-87.6,-98.2],[-86.8,-98.95],[-86.0,-99.55],[-85.2,-100.05],[-84.4,-100.6],[-83.6,-101.15],[-82.8,-101.6],[-82.0,-101.95],[-81.2,-102.2],[-80.4,-102.45],[-79.6,-102.75],[-78.8,-102.95],[-78.0,-103.0],[-77.2,-103.0],[-76.4,-103.0],[-75.6,-103.0],[-74.8,-103.0],[-74.0,-103.0],[-73.2,-103.0],[-72.4,-103.0],[-71.6,-103.0],[-70.8,-103.0],[-70.0,-103.0],[-69.2,-103.0],[-68.4,-103.0],[-67.6,-103.0],[-66.8,-103.0],[-66.0,-103.0],[-65.2,-103.0],[-64.4,-102.95],[-63.6,-102.7],[-62.8,-102.15],[-62.0,-101.4],[-61.2,-100.65],[-60.4,-100.1],[-59.6,-99.85],[-58.8,-99.8],[-58.0,-99.8],[-57.2,-99.8],[-56.4,-99.8],[-55.6,-99.8],[-54.8,-99.8],[-54.0,-99.8],[-53.2,-99.8],[-52.4,-99.8],[-51.6,-99.8],[-50.8,-99.8],[-50.0,-99.8],[-49.2,-99.8],[-48.4,-99.8],[-47.6,-99.75],[-46.8,-99.55],[-46.0,-99.25],[-45.2,-99.05],[-44.4,-99.0],[-43.6,-98.95],[-42.8,-98.75],[-42.0,-98.45],[-41.2,-98.25],[-40.4,-98.2],[-39.6,-98.2],[-38.8,-98.2],[-38.0,-98.2],[-37.2,-98.2],[-36.4,-98.2],[-35.6,-98.2],[-34.8,-98.2],[-34.0,-98.2],[-33.2,-98.2],[-32.4,-98.2],[-31.6,-98.2],[-30.8,-98.2],[-30.0,-98.2],[-29.2,-98.2],[-28.4,-98.2],[-27.6,-98.25],[-26.8,-98.45],[-26.0,-98.75],[-25.2,-98.95],[-24.4,-99.0],[-23.6,-99.0],[-22.8,-99.0],[-22.0,-99.05],[-21.2,-99.25],[-20.4,-99.55],[-19.6,-99.75],[-18.8,-99.8],[-18.0,-99.8],[-17.2,-99.8],[-16.4,-99.8],[-15.6,-99.8],[-14.8,-99.8],[-14.0,-99.8],[-13.2,-99.8],[-12.4,-99.8],[-11.6,-99.8],[-10.8,-99.75],[-10.0,-99.6],[-9.2,-99.55],[-8.4,-99.85],[-7.6,-100.3],[-6.8,-100.55],[-6.0,-100.6],[-5.2,-100.6],[-4.4,-100.6],[-3.6,-100.6],[-2.8,-100.6],[-2.0,-100.65],[-1.2,-100.85],[-0.4,-101.15],[0.4,-101.35],[1.2,-101.4],[2.0,-101.4],[2.8,-101.4],[3.6,-101.4],[4.4,-101.4],[5.2,-101.4],[6.0,-101.4],[6.8,-101.4],[7.6,-101.4],[8.4,-101.4],[9.2,-101.4],[10.0,-101.4],[10.8,-101.4],[11.6,-101.35],[12.4,-101.15],[13.2,-100.85],[14.0,-100.65],[14.8,-100.6],[15.6,-100.6],[16.4,-100.55],[17.2,-100.35],[18.0,-100.05],[18.8,-99.85],[19.6,-99.8],[20.4,-99.8],[21.2,-99.75],[22.0,-99.55],[22.8,-99.25],[23.6,-99.05],[24.4,-99.0],[25.2,-99.0],[26.0,-99.0],[26.8,-99.0],[27.6,-99.0],[28.4,-99.0],[29.2,-98.95],[30.0,-98.8],[30.8,-98.7],[31.6,-98.8],[32.4,-98.95],[33.2,-99.0],[34.0,-99.0],[34.8,-99.05],[35.6,-99.25],[36.4,-99.55],[37.2,-99.75],[38.0,-99.8],[38.8,-99.85],[39.6,-100.05],[40.4,-100.35],[41.2,-100.55],[42.0,-100.65],[42.8,-100.85],[43.6,-101.15],[44.4,-101.35],[45.2,-101.45],[46.0,-101.65],[46.8,-101.95],[47.6,-102.15],[48.4,-102.25],[49.2,-102.45],[50.0,-102.75],[50.8,-102.95],[51.6,-103.0],[52.4,-103.0],[53.2,-103.0],[54.0,-103.0],[54.8,-103.0],[55.6,-103.0],[56.4,-103.0],[57.2,-103.0],[58.0,-103.05],[58.8,-103.25],[59.6,-103.55],[60.4,-103.75],[61.2,-103.8],[62.0,-103.8],[62.8,-103.8],[63.6,-103.8],[64.4,-103.8],[65.2,-103.8],[66.0,-103.8],[66.8,-103.8],[67.6,-103.8],[68.4,-103.8],[69.2,-103.8],[70.0,-103.8],[70.8,-103.8],[71.6,-103.8],[72.4,-103.8],[73.2,-103.8],[74.0,-103.8],[74.8,-103.8],[75.6,-103.8],[76.4,-103.8],[77.2,-103.8],[78.0,-103.8],[78.8,-103.8],[79.6,-103.8],[80.4,-103.8],[81.2,-103.8],[82.0,-103.8],[82.8,-103.8],[83.6,-103.8],[84.4,-103.75],[85.2,-103.55],[86.0,-103.25],[86.8,-103.05],[87.6,-103.0],[88.4,-102.95],[89.2,-102.75],[90.0,-102.45],[90.8,-102.2],[91.6,-101.9],[92.4,-101.35],[93.2,-100.6],[94.0,-99.8],[94.8,-99.0],[95.6,-98.2],[96.35,-97.4],[96.9,-96.6],[97.15,-95.8],[97.2,-95.0],[97.2,-94.2],[97.2,-93.4],[97.2,-92.6],[97.2,-91.8],[97.2,-91.0],[97.2,-90.2],[97.2,-89.4],[97.2,-88.6],[97.2,-87.8],[97.2,-87.0],[97.2,-86.2],[97.2,-85.4],[97.2,-84.6],[97.2,-83.8],[97.15,-83.0],[96.95,-82.2],[96.65,-81.4],[96.45,-80.6],[96.4,-79.8],[96.35,-79.0],[96.15,-78.2],[95.85,-77.4],[95.65,-76.6],[95.55,-75.8],[95.3,-75.05],[94.75,-74.5],[94.0,-74.25],[93.2,-74.2],[92.4,-74.15],[91.6,-73.95],[90.8,-73.65],[90.0,-73.45],[89.2,-73.4],[88.4,-73.4],[87.6,-73.4],[86.8,-73.4],[86.0,-73.4],[85.2,-73.4],[84.4,-73.4],[83.6,-73.35],[82.8,-73.15],[82.0,-72.85],[81.2,-72.65],[80.4,-72.6],[79.6,-72.6],[78.8,-72.6],[78.0,-72.6],[77.2,-72.6],[76.4,-72.6],[75.6,-72.6],[74.8,-72.55],[74.0,-72.35],[73.2,-72.05],[72.4,-71.85],[71.6,-71.8],[70.8,-71.8],[70.0,-71.8],[69.2,-71.8],[68.4,-71.8],[67.6,-71.8],[66.8,-71.8],[66.0,-71.8],[65.2,-71.8],[64.4,-71.8],[63.6,-71.8],[62.8,-71.8],[62.0,-71.8],[61.2,-71.8],[60.4,-71.8],[59.6,-71.8],[58.8,-71.8],[58.0,-71.85],[57.2,-72.05],[56.4,-72.35],[55.6,-72.55],[54.8,-72.6],[54.0,-72.6],[53.2,-72.6],[52.4,-72.6],[51.6,-72.65],[50.8,-72.85],[50.0,-73.15],[49.2,-73.35],[48.4,-73.4],[47.6,-73.45],[46.8,-73.65],[46.0,-73.95],[45.2,-74.2],[44.4,-74.45],[43.6,-74.75],[42.8,-74.95],[42.0,-75.0],[41.2,-75.05],[40.4,-75.25],[39.6,-75.55],[38.8,-75.75],[38.0,-75.8],[37.2,-75.85],[36.4,-76.05],[35.6,-76.35],[34.8,-76.55],[34.0,-76.6],[33.2,-76.65],[32.4,-76.85],[31.6,-77.15],[30.8,-77.35],[30.0,-77.4],[29.2,-77.4],[28.4,-77.45],[27.6,-77.65],[26.8,-77.95],[26.0,-78.15],[25.2,-78.2],[24.4,-78.2],[23.6,-78.2],[22.8,-78.2],[22.0,-78.2],[21.2,-78.2],[20.4,-78.25],[19.6,-78.45],[18.8,-78.75],[18.0,-78.95],[17.2,-79.0],[16.4,-79.0],[15.6,-79.0],[14.8,-79.0],[14.0,-79.0],[13.2,-79.0],[12.4,-79.0],[11.6,-79.0],[10.8,-79.0],[10.0,-79.0],[9.2,-79.0],[8.4,-79.0],[7.6,-79.0],[6.8,-79.0],[6.0,-79.0],[5.2,-79.0],[4.4,-79.0],[3.6,-79.0],[2.8,-79.0],[2.0,-79.05],[1.2,-79.3],[0.4,-79.8],[-0.4,-80.3],[-1.2,-80.55],[-2.0,-80.6],[-2.8,-80.6],[-3.6,-80.6],[-4.35,-80.55],[-4.9,-80.3],[-5.2,-79.8],[-5.5,-79.3],[-6.05,-79.05],[-6.8,-79.0],[-7.6,-79.0],[-8.4,-78.95],[-9.2,-78.75],[-10.0,-78.45],[-10.8,-78.25],[-11.6,-78.2],[-12.4,-78.2],[-13.2,-78.2],[-14.0,-78.2],[-14.8,-78.15],[-15.6,-77.95],[-16.4,-77.65],[-17.2,-77.45],[-18.0,-77.4],[-18.8,-77.4],[-19.6,-77.35],[-20.4,-77.15],[-21.2,-76.85],[-22.0,-76.65],[-22.8,-76.6],[-23.6,-76.6],[-24.4,-76.55],[-25.2,-76.35],[-26.0,-76.05],[-26.8,-75.85],[-27.6,-75.8],[-28.4,-75.8],[-29.2,-75.8],[-30.0,-75.8],[-30.8,-75.8],[-31.6,-75.8],[-32.4,-75.75],[-33.2,-75.55],[-34.0,-75.25],[-34.8,-75.05],[-35.6,-75.0],[-36.4,-75.0],[-37.2,-75.0],[-38.0,-75.0],[-38.8,-75.0],[-39.6,-75.0],[-40.4,-75.0],[-41.2,-75.0],[-42.0,-75.0],[-42.8,-75.0],[-43.6,-75.0],[-44.4,-75.0],[-45.2,-75.0],[-46.0,-75.0],[-46.8,-75.0],[-47.6,-75.0],[-48.4,-75.0],[-49.2,-75.0],[-50.0,-75.0],[-50.8,-74.95],[-51.6,-74.75],[-52.4,-74.4],[-53.2,-73.95],[-54.0,-73.35],[-54.8,-72.6],[-55.6,-71.8],[-56.4,-71.0],[-57.2,-70.2],[-58.0,-69.4],[-58.75,-68.6],[-59.3,-67.8],[-59.55,-67.0],[-59.6,-66.2],[-59.6,-65.4],[-59.6,-64.6],[-59.65,-63.8],[-59.85,-63.0],[-60.15,-62.2],[-60.35,-61.4],[-60.4,-60.6],[-60.4,-59.8],[-60.4,-59.0],[-60.4,-58.2],[-60.4,-57.4],[-60.4,-56.6],[-60.4,-55.8],[-60.45,-55.0],[-60.65,-54.2],[-60.95,-53.4],[-61.15,-52.6],[-61.2,-51.8],[-61.15,-51.05],[-60.9,-50.5],[-60.35,-50.25],[-59.6,-50.2],[-58.8,-50.2],[-58.0,-50.2],[-57.2,-50.2],[-56.4,-50.2],[-55.6,-50.25],[-54.8,-50.45],[-54.0,-50.75],[-53.2,-50.95],[-52.4,-51.0],[-51.6,-51.0],[-50.8,-51.0],[-50.0,-51.0],[-49.2,-51.0],[-48.4,-51.0],[-47.6,-51.0],[-46.8,-51.0],[-46.0,-51.0],[-45.2,-51.0],[-44.4,-51.0],[-43.6,-51.0],[-42.8,-51.0],[-42.0,-51.0],[-41.2,-51.0],[-40.4,-51.0],[-39.6,-51.0],[-38.8,-50.95],[-38.0,-50.75],[-37.2,-50.45],[-36.4,-50.25],[-35.6,-50.2],[-34.8,-50.2],[-34.0,-50.2],[-33.2,-50.2],[-32.4,-50.2],[-31.6,-50.2],[-30.8,-50.2],[-30.0,-50.2],[-29.2,-50.2],[-28.4,-50.2],[-27.6,-50.2],[-26.8,-50.2],[-26.0,-50.2],[-25.2,-50.2],[-24.4,-50.15],[-23.6,-49.9],[-22.8,-49.4],[-22.0,-48.9],[-21.2,-48.65],[-20.4,-48.6],[-19.6,-48.6],[-18.8,-48.6],[-18.0,-48.6],[-17.2,-48.6],[-16.4,-48.6],[-15.6,-48.6],[-14.8,-48.6],[-14.0,-48.6],[-13.2,-48.6],[-12.4,-48.6],[-11.6,-48.6],[-10.8,-48.6],[-10.0,-48.6],[-9.2,-48.6],[-8.4,-48.6],[-7.6,-48.6],[-6.8,-48.6],[-6.0,-48.65],[-5.2,-48.85],[-4.4,-49.15],[-3.6,-49.35],[-2.8,-49.4],[-2.0,-49.45],[-1.2,-49.65],[-0.4,-49.95],[0.4,-50.15],[1.2,-50.2],[2.0,-50.2],[2.8,-50.2],[3.6,-50.2],[4.4,-50.2],[5.2,-50.2],[6.0,-50.2],[6.8,-50.2],[7.6,-50.2],[8.4,-50.2],[9.2,-50.2],[10.0,-50.2],[10.8,-50.2],[11.6,-50.2],[12.4,-50.2],[13.2,-50.2],[14.0,-50.2],[14.8,-50.2],[15.6,-50.2],[16.4,-50.2],[17.2,-50.2],[18.0,-50.2],[18.8,-50.2],[19.6,-50.2],[20.4,-50.2],[21.2,-50.2],[22.0,-50.2],[22.8,-50.2],[23.6,-50.2],[24.4,-50.2],[25.2,-50.2],[26.0,-50.2],[26.8,-50.2],[27.6,-50.2],[28.4,-50.2],[29.2,-50.15],[30.0,-50.0],[30.8,-49.95],[31.6,-50.25],[32.4,-50.7],[33.2,-50.95],[34.0,-51.0],[34.8,-51.0],[35.6,-51.0],[36.4,-51.0],[37.2,-51.0],[38.0,-51.0],[38.8,-51.0],[39.6,-51.0],[40.4,-51.0],[41.2,-51.0],[42.0,-51.0],[42.8,-50.95],[43.6,-50.75],[44.4,-50.45],[45.2,-50.25],[46.0,-50.2],[46.8,-50.2],[47.6,-50.2],[48.4,-50.2],[49.2,-50.2],[50.0,-50.2],[50.8,-50.15],[51.6,-49.95],[52.4,-49.65],[53.2,-49.45],[54.0,-49.4],[54.8,-49.4],[55.6,-49.4],[56.4,-49.4],[57.2,-49.4],[58.0,-49.4],[58.8,-49.4],[59.6,-49.4],[60.4,-49.4],[61.2,-49.4],[62.0,-49.4],[62.8,-49.4],[63.6,-49.4],[64.4,-49.4],[65.2,-49.4],[66.0,-49.4],[66.8,-49.4],[67.6,-49.4],[68.4,-49.4],[69.2,-49.4],[70.0,-49.4],[70.8,-49.4],[71.6,-49.4],[72.4,-49.4],[73.2,-49.4],[74.0,-49.4],[74.8,-49.4],[75.6,-49.4],[76.4,-49.4],[77.2,-49.4],[78.0,-49.4],[78.8,-49.4],[79.6,-49.4],[80.4,-49.4],[81.2,-49.4],[82.0,-49.4],[82.8,-49.4],[83.6,-49.4],[84.4,-49.4],[85.2,-49.4],[86.0,-49.4],[86.8,-49.4],[87.6,-49.4],[88.4,-49.4],[89.2,-49.4],[90.0,-49.4],[90.8,-49.4],[91.6,-49.45],[92.4,-49.65],[93.2,-49.95],[93.95,-50.1],[94.5,-49.9],[94.75,-49.35],[94.8,-48.6],[94.8,-47.8],[94.8,-47.0],[94.8,-46.2],[94.8,-45.4],[94.85,-44.6],[95.05,-43.8],[95.35,-43.0],[95.55,-42.2],[95.6,-41.4],[95.6,-40.6],[95.6,-39.8],[95.6,-39.0],[95.6,-38.2],[95.6,-37.4],[95.6,-36.6],[95.6,-35.8],[95.6,-35.0],[95.6,-34.2],[95.6,-33.4],[95.6,-32.6],[95.6,-31.8],[95.6,-31.0],[95.6,-30.2],[95.6,-29.4],[95.65,-28.6],[95.85,-27.8],[96.15,-27.0],[96.35,-26.2],[96.4,-25.4],[96.4,-24.6],[96.4,-23.8],[96.4,-23.0],[96.4,-22.2],[96.4,-21.4],[96.4,-20.6],[96.4,-19.8],[96.4,-19.0],[96.4,-18.2],[96.4,-17.4],[96.35,-16.6],[96.1,-15.8],[95.55,-15.0],[94.8,-14.25],[94.0,-13.7],[93.2,-13.45],[92.4,-13.4],[91.6,-13.4],[90.8,-13.4],[90.0,-13.4],[89.2,-13.4],[88.4,-13.4],[87.6,-13.4],[86.9,-13.4],[86.6,-13.4],[86.9,-13.4],[87.6,-13.4],[88.4,-13.4],[89.2,-13.4],[90.0,-13.4],[90.8,-13.4],[91.6,-13.4],[92.4,-13.4],[93.2,-13.4],[94.0,-13.4],[94.8,-13.4],[95.6,-13.4],[96.4,-13.4],[97.2,-13.35],[98.0,-13.15],[98.8,-12.85],[99.6,-12.65],[100.4,-12.6],[101.2,-12.6],[102.0,-12.55],[102.8,-12.35],[103.6,-12.0],[104.4,-11.6],[105.2,-11.25],[106.0,-11.05],[106.8,-11.0],[107.6,-10.95],[108.4,-10.75],[109.2,-10.4],[110.0,-10.0],[110.8,-9.65],[111.6,-9.45],[112.4,-9.4],[113.2,-9.4],[114.0,-9.4],[114.8,-9.4],[115.6,-9.4],[116.4,-9.4],[117.2,-9.4],[117.9,-9.35],[118.25,-9.1],[118.15,-8.55],[117.75,-7.8],[117.15,-7.0],[116.4,-6.2],[115.6,-5.4],[114.85,-4.6],[114.25,-3.8],[113.75,-3.0],[113.15,-2.2],[112.4,-1.4],[111.6,-0.6],[110.8,0.2],[110.0,1.0],[109.2,1.8],[108.4,2.6],[107.6,3.4],[106.8,4.2],[106.0,5.0],[105.2,5.8],[104.4,6.6],[103.6,7.4],[102.8,8.15],[102.0,8.75],[101.2,9.2],[100.4,9.6],[99.6,10.0],[98.8,10.4],[98.0,10.85],[97.2,11.4],[96.4,11.9],[95.6,12.2],[94.8,12.45],[94.0,12.75],[93.2,13.0],[92.4,13.25],[91.6,13.6],[90.8,14.05],[90.0,14.6],[89.2,15.1],[88.4,15.35],[87.6,15.4],[86.8,15.4],[86.0,15.4],[85.2,15.4],[84.4,15.4],[83.6,15.4],[82.8,15.4],[82.0,15.4],[81.2,15.45],[80.4,15.65],[79.6,15.95],[78.8,16.15],[78.0,16.2],[77.2,16.2],[76.4,16.2],[75.6,16.2],[74.8,16.2],[74.0,16.2],[73.2,16.2],[72.4,16.2],[71.6,16.2],[70.8,16.2],[70.0,16.2],[69.2,16.2],[68.4,16.2],[67.6,16.2],[66.8,16.2],[66.0,16.2],[65.2,16.2],[64.4,16.2],[63.6,16.25],[62.8,16.45],[62.0,16.75],[61.2,16.95],[60.4,17.0],[59.6,17.0],[58.8,17.0],[58.0,17.0],[57.2,17.0],[56.4,17.0],[55.6,17.0],[54.8,17.05],[54.0,17.25],[53.2,17.55],[52.4,17.75],[51.6,17.85],[50.8,18.05],[50.0,18.4],[49.2,18.8],[48.4,19.15],[47.6,19.35],[46.8,19.45],[46.0,19.65],[45.2,19.95],[44.4,20.15],[43.6,20.2],[42.8,20.25],[42.0,20.45],[41.2,20.75],[40.4,20.95],[39.6,21.0],[38.8,21.0],[38.0,21.0],[37.2,21.0],[36.4,20.95],[35.6,20.75],[34.8,20.45],[34.0,20.25],[33.2,20.15],[32.4,19.9],[31.6,19.35],[30.85,18.6],[30.3,17.8],[30.05,17.0],[30.0,16.2],[29.95,15.4],[29.75,14.6],[29.45,13.8],[29.25,13.0],[29.2,12.2],[29.15,11.4],[28.95,10.6],[28.65,9.8],[28.45,9.0],[28.4,8.2],[28.35,7.4],[28.15,6.6],[27.85,5.8],[27.65,5.0],[27.65,4.2],[27.85,3.4],[28.15,2.6],[28.35,1.8],[28.4,1.0],[28.4,0.2],[28.4,-0.6],[28.4,-1.4],[28.4,-2.2],[28.4,-3.0],[28.45,-3.8],[28.65,-4.6],[28.95,-5.4],[29.15,-6.2],[29.2,-7.0],[29.2,-7.8],[29.25,-8.6],[29.45,-9.4],[29.75,-10.2],[29.95,-11.0],[30.0,-11.8],[30.0,-12.6],[30.0,-13.4],[30.0,-14.2],[30.0,-15.0],[30.0,-15.8],[30.05,-16.6],[30.25,-17.4],[30.55,-18.2],[30.75,-19.0],[30.8,-19.8],[30.8,-20.6],[30.8,-21.4],[30.8,-22.2],[30.8,-23.0],[30.8,-23.8],[30.8,-24.6],[30.8,-25.4],[30.8,-26.2],[30.8,-27.0],[30.8,-27.8],[30.8,-28.6],[30.8,-29.4],[30.8,-30.2],[30.8,-31.0],[30.8,-31.8],[30.8,-32.6],[30.8,-33.4],[30.8,-34.2],[30.8,-35.0],[30.8,-35.8],[30.8,-36.6],[30.8,-37.4],[30.8,-38.2],[30.8,-39.0],[30.8,-39.8],[30.8,-40.6],[30.8,-41.4],[30.8,-42.2],[30.8,-43.0],[30.75,-43.8],[30.5,-44.6],[29.95,-45.4],[29.2,-46.2],[28.4,-47.0],[27.6,-47.8],[26.8,-48.6],[26.0,-49.35],[25.2,-49.9],[24.4,-50.15],[23.6,-50.2],[22.8,-50.2],[22.0,-50.2],[21.2,-50.2],[20.4,-50.2],[19.6,-50.2],[18.8,-50.2],[18.0,-50.2],[17.2,-50.2],[16.4,-50.2],[15.6,-50.2],[14.8,-50.2],[14.0,-50.2],[13.2,-50.2],[12.4,-50.2],[11.6,-50.2],[10.8,-50.2],[10.0,-50.2],[9.2,-50.2],[8.4,-50.2],[7.6,-50.15],[6.8,-49.9],[6.0,-49.35],[5.2,-48.6],[4.4,-47.8],[3.6,-47.0],[2.8,-46.2],[2.0,-45.4],[1.25,-44.6],[0.7,-43.8],[0.45,-43.0],[0.4,-42.2],[0.4,-41.4],[0.4,-40.6],[0.4,-39.8],[0.4,-39.0],[0.4,-38.2],[0.4,-37.4],[0.4,-36.6],[0.4,-35.8],[0.4,-35.0],[0.4,-34.2],[0.4,-33.4],[0.4,-32.6],[0.4,-31.8],[0.4,-31.0],[0.35,-30.2],[0.15,-29.4],[-0.15,-28.6],[-0.35,-27.8],[-0.4,-27.0],[-0.4,-26.2],[-0.4,-25.4],[-0.4,-24.6],[-0.45,-23.8],[-0.7,-23.0],[-1.25,-22.2],[-2.0,-21.4],[-2.75,-20.6],[-3.35,-19.8],[-3.8,-19.0],[-4.15,-18.2],[-4.35,-17.4],[-4.4,-16.7],[-4.4,-16.4],[-4.4,-16.7],[-4.4,-17.4],[-4.35,-18.2],[-4.1,-19.0],[-3.55,-19.8],[-2.8,-20.6],[-2.0,-21.4],[-1.25,-22.2],[-0.7,-23.0],[-0.4,-23.8],[-0.1,-24.6],[0.35,-25.4],[0.65,-26.2],[0.6,-27.0],[0.45,-27.8],[0.4,-28.6],[0.4,-29.4],[0.4,-30.2],[0.4,-31.0],[0.4,-31.8],[0.4,-32.6],[0.4,-33.4],[0.4,-34.2],[0.35,-35.0],[0.15,-35.8],[-0.15,-36.6],[-0.35,-37.4],[-0.4,-38.2],[-0.35,-39.0],[-0.15,-39.8],[0.15,-40.6],[0.35,-41.4],[0.4,-42.2],[0.4,-43.0],[0.4,-43.8],[0.4,-44.6],[0.4,-45.4],[0.45,-46.2],[0.65,-47.0],[0.95,-47.8],[1.15,-48.6],[1.2,-49.4],[1.2,-50.2],[1.2,-51.0],[1.2,-51.8],[1.2,-52.6],[1.2,-53.4],[1.2,-54.2],[1.15,-55.0],[0.95,-55.8],[0.6,-56.6],[0.2,-57.4],[-0.15,-58.2],[-0.35,-59.0],[-0.4,-59.8],[-0.4,-60.6],[-0.4,-61.4],[-0.4,-62.2],[-0.4,-63.0],[-0.45,-63.8],[-0.7,-64.6],[-1.2,-65.4],[-1.75,-66.2],[-2.2,-67.0],[-2.55,-67.8],[-2.75,-68.6],[-2.85,-69.4],[-3.05,-70.2],[-3.35,-71.0],[-3.6,-71.8],[-3.85,-72.6],[-4.15,-73.4],[-4.35,-74.2],[-4.45,-75.0],[-4.65,-75.8],[-4.95,-76.6],[-5.15,-77.4],[-5.25,-78.15],[-5.5,-78.7],[-6.05,-78.95],[-6.8,-79.0],[-7.6,-79.0],[-8.4,-78.95],[-9.2,-78.75],[-10.0,-78.45],[-10.8,-78.25],[-11.6,-78.2],[-12.4,-78.2],[-13.2,-78.2],[-14.0,-78.2],[-14.8,-78.15],[-15.6,-77.95],[-16.4,-77.65],[-17.2,-77.45],[-18.0,-77.4],[-18.8,-77.4],[-19.6,-77.35],[-20.4,-77.15],[-21.2,-76.85],[-22.0,-76.65],[-22.8,-76.6],[-23.6,-76.6],[-24.4,-76.55],[-25.1,-76.4],[-25.4,-76.3],[-25.1,-76.4],[-24.4,-76.55],[-23.6,-76.6],[-22.8,-76.6],[-22.0,-76.6],[-21.2,-76.65],[-20.4,-76.85],[-19.6,-77.15],[-18.8,-77.35],[-18.0,-77.4],[-17.2,-77.4],[-16.4,-77.4],[-15.6,-77.4],[-14.8,-77.4],[-14.0,-77.4],[-13.2,-77.4],[-12.4,-77.4],[-11.6,-77.4],[-10.8,-77.35],[-10.0,-77.1],[-9.2,-76.55],[-8.4,-75.8],[-7.6,-75.0],[-6.8,-74.2],[-6.0,-73.4],[-5.2,-72.6],[-4.4,-71.8],[-3.65,-71.0],[-3.1,-70.2],[-2.85,-69.4],[-2.75,-68.6],[-2.5,-67.8],[-1.95,-67.0],[-1.25,-66.2],[-0.7,-65.4],[-0.45,-64.6],[-0.4,-63.8],[-0.4,-63.0],[-0.4,-62.2],[-0.4,-61.4],[-0.4,-60.6],[-0.4,-59.8],[-0.4,-59.0],[-0.4,-58.2],[-0.4,-57.4],[-0.45,-56.6],[-0.7,-55.8],[-1.25,-55.0],[-2.0,-54.2],[-2.8,-53.4],[-3.6,-52.6],[-4.4,-51.8],[-5.2,-51.0],[-6.0,-50.2],[-6.8,-49.45],[-7.6,-48.9],[-8.4,-48.65],[-9.2,-48.6],[-10.0,-48.6],[-10.8,-48.6],[-11.6,-48.6],[-12.4,-48.6],[-13.2,-48.6],[-14.0,-48.6],[-14.8,-48.6],[-15.6,-48.6],[-16.4,-48.6],[-17.2,-48.6],[-18.0,-48.6],[-18.8,-48.6],[-19.6,-48.6],[-20.4,-48.6],[-21.2,-48.65],[-22.0,-48.85],[-22.8,-49.2],[-23.6,-49.6],[-24.4,-49.95],[-25.2,-50.15],[-26.0,-50.2],[-26.8,-50.2],[-27.6,-50.2],[-28.4,-50.2],[-29.2,-50.2],[-29.95,-50.15],[-30.5,-49.9],[-30.75,-49.35],[-30.8,-48.6],[-30.8,-47.8],[-30.8,-47.0],[-30.8,-46.2],[-30.8,-45.4],[-30.8,-44.6],[-30.8,-43.8],[-30.8,-43.0],[-30.8,-42.2],[-30.8,-41.4],[-30.8,-40.6],[-30.8,-39.8],[-30.8,-39.0],[-30.8,-38.2],[-30.8,-37.4],[-30.8,-36.6],[-30.8,-35.8],[-30.8,-35.0],[-30.8,-34.2],[-30.8,-33.4],[-30.8,-32.6],[-30.8,-31.8],[-30.8,-31.0],[-30.8,-30.2],[-30.8,-29.4],[-30.8,-28.6],[-30.8,-27.8],[-30.8,-27.0],[-30.8,-26.2],[-30.8,-25.4],[-30.8,-24.6],[-30.8,-23.8],[-30.8,-23.0],[-30.8,-22.2],[-30.8,-21.4],[-30.8,-20.6],[-30.75,-19.8],[-30.5,-19.0],[-29.95,-18.2],[-29.2,-17.4],[-28.4,-16.6],[-27.6,-15.8],[-26.8,-15.05],[-26.0,-14.5],[-25.2,-14.25],[-24.4,-14.2],[-23.6,-14.2],[-22.8,-14.2],[-22.0,-14.2],[-21.2,-14.2],[-20.4,-14.2],[-19.6,-14.2],[-18.9,-14.2],[-18.6,-14.2],[-18.9,-14.2],[-19.6,-14.2],[-20.4,-14.2],[-21.2,-14.2],[-22.0,-14.2],[-22.8,-14.2],[-23.6,-14.2],[-24.4,-14.2],[-25.2,-14.2],[-26.0,-14.2],[-26.8,-14.2],[-27.6,-14.2],[-28.4,-14.2],[-29.2,-14.2],[-29.95,-14.15],[-30.5,-13.9],[-30.75,-13.35],[-30.8,-12.6],[-30.8,-11.8],[-30.75,-11.0],[-30.55,-10.2],[-30.25,-9.4],[-30.05,-8.6],[-30.0,-7.8],[-29.95,-7.0],[-29.75,-6.2],[-29.45,-5.4],[-29.25,-4.6],[-29.2,-3.8],[-29.2,-3.0],[-29.2,-2.2],[-29.2,-1.4],[-29.2,-0.6],[-29.2,0.2],[-29.2,1.0],[-29.2,1.8],[-29.2,2.6],[-29.2,3.4],[-29.25,4.2],[-29.45,5.0],[-29.8,5.8],[-30.2,6.6],[-30.6,7.4],[-31.0,8.2],[-31.35,9.0],[-31.6,9.8],[-31.9,10.6],[-32.45,11.4],[-33.15,12.2],[-33.75,13.0],[-34.2,13.8],[-34.6,14.6],[-35.0,15.4],[-35.35,16.2],[-35.6,17.0],[-35.9,17.75],[-36.45,18.3],[-37.2,18.55],[-38.0,18.6],[-38.8,18.6],[-39.6,18.6],[-40.4,18.6],[-41.2,18.6],[-42.0,18.6],[-42.8,18.6],[-43.6,18.55],[-44.4,18.3],[-45.2,17.75],[-46.0,17.05],[-46.8,16.45],[-47.6,16.0],[-48.4,15.65],[-49.2,15.4],[-50.0,15.15],[-50.8,14.85],[-51.6,14.6],[-52.4,14.35],[-53.2,14.05],[-54.0,13.85],[-54.8,13.8],[-55.6,13.75],[-56.4,13.55],[-57.2,13.25],[-58.0,13.05],[-58.8,13.0],[-59.6,13.0],[-60.4,13.0],[-61.2,13.0],[-62.0,13.0],[-62.8,13.0],[-63.6,13.05],[-64.4,13.25],[-65.2,13.55],[-66.0,13.75],[-66.8,13.85],[-67.6,14.05],[-68.4,14.35],[-69.2,14.55],[-70.0,14.65],[-70.8,14.85],[-71.6,15.15],[-72.4,15.35],[-73.2,15.4],[-74.0,15.4],[-74.8,15.4],[-75.6,15.4],[-76.4,15.4],[-77.2,15.4],[-78.0,15.4],[-78.8,15.4],[-79.6,15.4],[-80.4,15.4],[-81.2,15.4],[-82.0,15.4],[-82.8,15.4],[-83.6,15.4],[-84.4,15.4],[-85.2,15.4],[-86.0,15.4],[-86.8,15.35],[-87.6,15.1],[-88.4,14.55],[-89.2,13.8],[-90.0,13.0],[-90.8,12.2],[-91.6,11.4],[-92.35,10.6],[-92.9,9.8],[-93.15,9.0],[-93.2,8.2],[-93.2,7.4],[-93.2,6.6],[-93.2,5.8],[-93.2,5.1],[-93.2,4.8],[-93.2,5.1],[-93.2,5.8],[-93.2,6.6],[-93.2,7.4],[-93.2,8.2],[-93.15,9.0],[-92.9,9.8],[-92.35,10.6],[-91.6,11.4],[-90.8,12.2],[-90.0,13.0],[-89.2,13.8],[-88.4,14.55],[-87.6,15.1],[-86.8,15.35],[-86.0,15.4],[-85.2,15.4],[-84.4,15.45],[-83.6,15.65],[-82.8,15.95],[-82.0,16.15],[-81.2,16.2],[-80.4,16.2],[-79.6,16.2],[-78.8,16.2],[-78.0,16.2],[-77.2,16.2],[-76.4,16.15],[-75.6,15.95],[-74.8,15.65],[-74.0,15.45],[-73.2,15.4],[-72.4,15.35],[-71.6,15.15],[-70.8,14.85],[-70.0,14.65],[-69.2,14.55],[-68.4,14.35],[-67.6,14.05],[-66.8,13.85],[-66.0,13.75],[-65.2,13.55],[-64.4,13.25],[-63.6,13.05],[-62.8,13.0],[-62.0,13.0],[-61.2,13.0],[-60.4,13.0],[-59.6,13.0],[-58.8,13.0],[-58.0,13.0],[-57.2,13.0],[-56.4,13.05],[-55.6,13.25],[-54.8,13.55],[-54.0,13.8],[-53.2,14.05],[-52.4,14.35],[-51.6,14.55],[-50.8,14.65],[-50.0,14.85],[-49.2,15.2],[-48.4,15.6],[-47.6,16.0],[-46.8,16.45],[-46.0,17.0],[-45.2,17.55],[-44.4,18.0],[-43.6,18.35],[-42.8,18.55],[-42.0,18.6],[-41.2,18.6],[-40.4,18.6],[-39.6,18.6],[-38.8,18.6],[-38.0,18.6],[-37.2,18.6],[-36.4,18.6],[-35.6,18.6],[-34.8,18.6],[-34.0,18.6],[-33.2,18.6],[-32.4,18.6],[-31.6,18.6],[-30.8,18.6],[-30.0,18.6],[-29.2,18.6],[-28.4,18.6],[-27.6,18.6],[-26.8,18.6],[-26.0,18.6],[-25.2,18.6],[-24.4,18.6],[-23.6,18.6],[-22.8,18.6],[-22.0,18.6],[-21.2,18.55],[-20.4,18.35],[-19.6,18.05],[-18.8,17.85],[-18.0,17.8],[-17.2,17.8],[-16.4,17.8],[-15.6,17.75],[-14.8,17.55],[-14.0,17.25],[-13.2,17.05],[-12.4,17.0],[-11.6,17.0],[-10.8,17.0],[-10.0,17.0],[-9.2,17.0],[-8.4,17.0],[-7.6,17.0],[-6.8,17.05],[-6.0,17.25],[-5.2,17.55],[-4.4,17.75],[-3.6,17.8],[-2.8,17.8],[-2.0,17.8],[-1.2,17.75],[-0.45,17.5],[0.1,16.95],[0.35,16.2],[0.4,15.4],[0.4,14.6],[0.4,13.9],[0.4,13.6],[0.4,13.9],[0.4,14.6],[0.4,15.4],[0.4,16.2],[0.4,17.0],[0.4,17.8],[0.4,18.6],[0.4,19.4],[0.35,20.2],[0.15,21.0],[-0.15,21.8],[-0.35,22.6],[-0.4,23.4],[-0.4,24.2],[-0.4,25.0],[-0.4,25.8],[-0.4,26.6],[-0.4,27.4],[-0.4,28.2],[-0.4,29.0],[-0.45,29.8],[-0.65,30.6],[-0.95,31.4],[-1.15,32.2],[-1.2,33.0],[-1.2,33.8],[-1.2,34.6],[-1.25,35.4],[-1.45,36.2],[-1.75,37.0],[-1.95,37.8],[-2.0,38.6],[-2.0,39.4],[-2.0,40.2],[-2.0,41.0],[-2.0,41.8],[-2.0,42.6],[-2.05,43.4],[-2.25,44.2],[-2.55,45.0],[-2.75,45.8],[-2.8,46.6],[-2.8,47.4],[-2.8,48.2],[-2.8,49.0],[-2.8,49.8],[-2.8,50.6],[-2.75,51.35],[-2.5,51.9],[-1.95,52.15],[-1.2,52.15],[-0.4,51.95],[0.4,51.65],[1.2,51.45],[2.0,51.4],[2.8,51.4],[3.6,51.4],[4.4,51.4],[5.2,51.4],[6.0,51.4],[6.8,51.4],[7.6,51.4],[8.4,51.4],[9.2,51.4],[10.0,51.4],[10.8,51.4],[11.6,51.4],[12.4,51.4],[13.2,51.4],[14.0,51.4],[14.8,51.4],[15.6,51.4],[16.4,51.4],[17.2,51.4],[18.0,51.4],[18.8,51.4],[19.6,51.4],[20.4,51.4],[21.2,51.4],[22.0,51.4],[22.8,51.4],[23.6,51.35],[24.4,51.15],[25.2,50.85],[26.0,50.65],[26.8,50.6],[27.6,50.6],[28.4,50.6],[29.2,50.6],[30.0,50.6],[30.8,50.55],[31.6,50.35],[32.4,50.05],[33.2,49.85],[34.0,49.8],[34.8,49.8],[35.6,49.8],[36.4,49.8],[37.2,49.75],[38.0,49.55],[38.8,49.25],[39.6,49.05],[40.4,49.0],[41.2,49.0],[42.0,48.95],[42.8,48.75],[43.6,48.45],[44.4,48.25],[45.2,48.2],[46.0,48.2],[46.8,48.15],[47.6,47.95],[48.4,47.65],[49.2,47.45],[50.0,47.4],[50.8,47.4],[51.6,47.4],[52.4,47.4],[53.2,47.4],[54.0,47.4],[54.8,47.4],[55.6,47.35],[56.4,47.15],[57.2,46.85],[58.0,46.7],[58.8,46.85],[59.6,47.15],[60.4,47.35],[61.2,47.4],[62.0,47.4],[62.8,47.4],[63.6,47.4],[64.4,47.4],[65.2,47.45],[66.0,47.65],[66.8,47.95],[67.6,48.15],[68.4,48.2],[69.2,48.2],[70.0,48.25],[70.8,48.45],[71.6,48.75],[72.4,48.95],[73.2,49.0],[74.0,49.0],[74.8,49.0],[75.6,49.0],[76.4,49.0],[77.2,49.0],[78.0,49.0],[78.8,49.0],[79.6,49.0],[80.4,49.0],[81.2,49.0],[82.0,49.0],[82.8,49.0],[83.6,49.0],[84.4,49.0],[85.2,49.0],[86.0,48.95],[86.8,48.7],[87.6,48.15],[88.4,47.4],[89.2,46.6],[90.0,45.8],[90.75,45.0],[91.35,44.2],[91.8,43.4],[92.15,42.6],[92.4,41.8],[92.65,41.0],[93.0,40.2],[93.4,39.4],[93.75,38.6],[93.95,37.8],[94.05,37.0],[94.25,36.2],[94.55,35.4],[94.8,34.6],[95.05,33.8],[95.35,33.0],[95.55,32.2],[95.6,31.4],[95.65,30.6],[95.85,29.8],[96.15,29.0],[96.35,28.2],[96.4,27.4],[96.45,26.6],[96.65,25.8],[96.95,25.0],[97.15,24.2],[97.2,23.4],[97.2,22.6],[97.25,21.8],[97.45,21.0],[97.75,20.2],[97.95,19.4],[98.0,18.6],[98.05,17.8],[98.25,17.0],[98.55,16.2],[98.75,15.4],[98.8,14.6],[98.85,13.8],[99.05,13.0],[99.35,12.2],[99.55,11.4],[99.55,10.7],[99.3,10.35],[98.75,10.45],[98.0,10.85],[97.2,11.4],[96.4,11.9],[95.6,12.2],[94.8,12.45],[94.0,12.75],[93.2,13.0],[92.4,13.25],[91.6,13.6],[90.8,14.05],[90.0,14.6],[89.2,15.1],[88.4,15.35],[87.6,15.4],[86.8,15.4],[86.0,15.4],[85.2,15.4],[84.4,15.4],[83.6,15.4],[82.8,15.4],[82.0,15.4],[81.2,15.45],[80.4,15.65],[79.6,15.95],[78.8,16.15],[78.0,16.2],[77.2,16.2],[76.4,16.2],[75.6,16.2],[74.8,16.2],[74.0,16.2],[73.2,16.2],[72.4,16.2],[71.6,16.2],[70.8,16.2],[70.0,16.2],[69.2,16.2],[68.4,16.2],[67.6,16.2],[66.8,16.2],[66.0,16.2],[65.2,16.2],[64.4,16.2],[63.6,16.25],[62.8,16.45],[62.0,16.75],[61.2,16.95],[60.4,17.0],[59.6,17.0],[58.8,17.0],[58.05,17.05],[57.5,17.3],[57.25,17.85],[57.2,18.6],[57.2,19.4],[57.2,20.2],[57.2,21.0],[57.2,21.8],[57.2,22.6],[57.2,23.4],[57.2,24.2],[57.2,25.0],[57.2,25.8],[57.2,26.6],[57.2,27.4],[57.2,28.2],[57.2,29.0],[57.2,29.8],[57.2,30.6],[57.2,31.4],[57.2,32.2],[57.2,33.0],[57.2,33.8],[57.2,34.6],[57.2,35.4],[57.2,36.2],[57.2,37.0],[57.2,37.8],[57.2,38.6],[57.2,39.4],[57.2,40.2],[57.2,41.0],[57.2,41.8],[57.2,42.6],[57.2,43.4],[57.2,44.2],[57.2,45.0],[57.15,45.8],[56.95,46.6],[56.65,47.4],[56.45,48.2],[56.4,49.0],[56.35,49.8],[56.15,50.6],[55.8,51.4],[55.4,52.2],[55.05,53.0],[54.8,53.8],[54.55,54.6],[54.2,55.4],[53.75,56.2],[53.2,57.0],[52.65,57.8],[52.15,58.6],[51.55,59.4],[50.8,60.2],[50.0,61.0],[49.2,61.75],[48.4,62.35],[47.6,62.8],[46.8,63.15],[46.0,63.4],[45.2,63.65],[44.4,63.95],[43.6,64.15],[42.8,64.2],[42.0,64.2],[41.2,64.2],[40.4,64.2],[39.6,64.25],[38.8,64.45],[38.0,64.75],[37.2,64.95],[36.45,65.05],[35.9,65.3],[35.6,65.85],[35.35,66.6],[35.0,67.4],[34.55,68.2],[33.95,69.0],[33.2,69.8],[32.4,70.6],[31.6,71.4],[30.8,72.2],[30.0,73.0],[29.2,73.8],[28.4,74.6],[27.6,75.4],[26.8,76.15],[26.0,76.75],[25.2,77.25],[24.4,77.8],[23.6,78.35],[22.8,78.85],[22.0,79.4],[21.2,79.95],[20.4,80.4],[19.6,80.8],[18.8,81.25],[18.0,81.8],[17.2,82.35],[16.4,82.85],[15.6,83.4],[14.8,83.95],[14.0,84.45],[13.2,85.0],[12.4,85.55],[11.6,86.05],[10.8,86.65],[10.0,87.35],[9.2,87.95],[8.4,88.45],[7.6,89.0],[6.8,89.55],[6.0,90.0],[5.2,90.35],[4.45,90.6],[3.9,90.9],[3.65,91.45],[3.6,92.2],[3.6,93.0],[3.6,93.8],[3.6,94.6],[3.6,95.4],[3.6,96.2],[3.6,97.0],[3.55,97.8],[3.35,98.6],[3.05,99.4],[2.85,100.2],[2.75,101.0],[2.55,101.8],[2.25,102.6],[2.0,103.4],[1.75,104.2],[1.45,105.0],[1.25,105.8],[1.2,106.6],[1.15,107.4],[0.95,108.2],[0.65,109.0],[0.45,109.8],[0.4,110.6],[0.35,111.4],[0.15,112.2],[-0.15,113.0],[-0.35,113.8],[-0.4,114.6],[-0.4,115.4],[-0.4,116.2],[-0.4,117.0],[-0.4,117.8],[-0.4,118.6],[-0.4,119.4],[-0.4,120.2],[-0.4,121.0],[-0.4,121.8],[-0.4,122.6],[-0.4,123.4],[-0.4,124.2],[-0.35,124.95],[-0.1,125.5],[0.45,125.75],[1.2,125.8],[2.0,125.8],[2.8,125.8],[3.6,125.8],[4.4,125.8],[5.2,125.8],[6.0,125.8],[6.8,125.8],[7.6,125.8],[8.4,125.8],[9.2,125.8],[10.0,125.8],[10.8,125.8],[11.6,125.8]],"stops":[[0,"गाव प्रवेश · ST stand"],[59,"दक्षिण वस्ती"],[181,"शाळा"],[287,"मस्जिद"],[414,"पश्चिम वस्ती"],[542,"नदी घाट"],[672,"उत्तर वस्ती"],[956,"गणेश मंदिर"],[1171,"बुद्ध विहार"],[1212,"शेत रस्ता"],[1315,"आरोग्य केंद्र"],[1489,"ग्रामपंचायत"],[1721,"पोस्ट ऑफिस"],[1985,"बाजार"]]};
}
const trafficRoutes={"bus":window.KHAssets["routes/bus"],"vendor":window.KHAssets["routes/vendor"]};
function routeFollower(data,speed,dwell,initial=0){
 const route=data.path,stops=new Map(data.stops),n=route.length;
 let f={data,route,i:initial,u:route[initial][0],v:route[initial][1],heading:0,wait:initial===0?dwell:0,speed:0,visited:0,laps:0,next:'',stop:initial===0?(stops.get(0)||''):''};
 function bearing(i){let a=route[i],b=route[Math.min(n-1,i+5)];if(i>=n-3){a=route[Math.max(0,i-4)];b=route[i]}return Math.atan2(b[0]-a[0],b[1]-a[1])}
 f.heading=bearing(initial);
 f.nextStop=()=>{let a=data.stops.find(([k])=>k>f.i)||data.stops[0];return a?.[1]||''};
 f.step=(dt,paused=false,fast=false)=>{
  if(f.wait>0){f.wait=Math.max(0,f.wait-dt);f.speed=0;return}
  if(paused||(!fast&&window.v11BlockCheck?.(f))){f.speed=0;return}
  const before=!fast&&f.preventStep?{u:f.u,v:f.v,heading:f.heading,i:f.i,laps:f.laps,visited:f.visited,wait:f.wait,stop:f.stop}:null;
  let targetHeading=bearing(f.i),diff=Math.atan2(Math.sin(targetHeading-f.heading),Math.cos(targetHeading-f.heading));
  f.heading+=Math.sign(diff)*Math.min(Math.abs(diff),dt*1.15);f.steer=T.MathUtils.clamp(diff,-.48,.48);
  let corner=Math.max(.12,1-Math.abs(diff)*.8);f.speed=Math.min(speed*corner,f.speed+dt*2.2);let left=dt*f.speed;
  while(left>0){
   let j=f.i+1;
   if(j>=n){f.i=0;f.u=route[0][0];f.v=route[0][1];f.laps++;f.wait=dwell;f.stop=stops.get(0)||'';f.visited++;break}
   let p=route[j],dx=p[0]-f.u,dz=p[1]-f.v,d=Math.hypot(dx,dz);
   if(d>left){f.u+=dx/d*left;f.v+=dz/d*left;break}
   f.u=p[0];f.v=p[1];f.i=j;left-=d;
   if(stops.has(j)){f.stop=stops.get(j);f.wait=dwell;f.visited++;f.speed=0;break}
  }
  if(before&&f.preventStep(before)){Object.assign(f,before);f.speed=0;f.steer=0;}
 };
 return f;
}
function liveDestination(name,f,side=3){
 const s={name,a:f.u+Math.cos(f.heading)*side,b:f.v-Math.sin(f.heading)*side,w:f.heading-PI/2,h:-.06};
 destination(name,s.a,s.b,s.w,s.h);let stop=stops.at(-1);point(f.u,f.v,name);let mapPoint=places.at(-1);
 return ()=>{let a=f.heading;let cand=[];
 if(name.startsWith('Lal Pari')){for(let t of [3.4,-3.4,4.9,-4.9,0])for(let d of [5.4,-5.4,6.3,-6.3])cand.push([f.u+Math.cos(a)*d+Math.sin(a)*t,f.v-Math.sin(a)*d+Math.cos(a)*t])}
 else for(let d of [side,-side,side+1.2,-side-1.2])cand.push([f.u+Math.cos(a)*d,f.v-Math.sin(a)*d]);
 let p=cand.find(([x,z])=>clearAt(x,z,.38,null)&&[.2,.4,.6].every(t=>clearAt(x+(f.u-x)*t,z+(f.v-z)*t,.02,null)))||cand.find(([x,z])=>clearAt(x,z,.3,null))||cand[0];
 Object.assign(stop,{a:p[0],b:p[1],w:Math.atan2(p[0]-f.u,p[1]-f.v),h:-.065});mapPoint.x=f.u;mapPoint.z=f.v;};
}

let favorite=null,controlled=null,landPose,flight=false,kh21Lift=1,kh21PaintBeforeLift=false;
function kh21NearAerial(u,h,v,r){return (u-camera.position.x)**2+(h-camera.position.y)**2+(v-camera.position.z)**2<r*r;}
function kh21EagleUI(on){const b=$('khEagle');if(!b)return;b.setAttribute('aria-pressed',String(on));b.title=on?'Return to ground · Q':'Eagle View · Q';document.body.classList.toggle('kh21Flying',on);if(!on)$('kh21Flight')?.removeAttribute('data-rising');}
function tick(fn){updates.push(fn)}
function action(a,b,r,label,fn,key='KeyF'){const item={a,b,r,label,fn,key};actions.push(item);return item}
const valOf=q=>typeof q==='function'?q():q
function nearestAct(code){
 if(controlled||mounted||mapOpen)return
 let item,score=Infinity
 if(favorite&&Math.hypot(favorite.x-x,favorite.z-z)>.46)favorite=null
 if(favorite&&(!code||code==='KeyF')){
 const m=favorite.action
 if(Math.hypot(x-valOf(m.a),z-valOf(m.b))<=m.r)return m
 }
 for(let o of actions){if(code&&code!==o.key)continue
 let v=Math.hypot(x-valOf(o.a),z-valOf(o.b))/valOf(o.r)
 if(v>1)continue
 let dx=valOf(o.a)-x,dz=valOf(o.b)-z
 const facing=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/Math.max(.01,Math.hypot(dx,dz))
 v=v*.68+(1-facing)*.61
 if(v<score&&valOf(o.label)){score=v;item=o}}
 return item}
function tone(hz,duration,volume=.08,type='sine',delay=0){
 const c=villageSounds.wake();if(!c)return
 let t=c.currentTime+delay,s=c.createOscillator(),g=c.createGain()
 s.type=type;s.frequency.value=hz
 g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(volume,t+.009);g.gain.exponentialRampToValueAtTime(.00001,t+duration)
 s.connect(g).connect(villageSounds.bus);s.start(t);s.stop(t+duration+.01)}
function pilot(config){
 if(["Dog","Cat","Cow","Ox","Goat","Pig","Hen","Rooster","Chick"].includes(config.name))return;
 if(controlled||mounted)return
 landPose=[x,z,yaw,pitch];controlled=config;keys={};rideHint.hidden=true
 $('tips').textContent=config.help;$('stamp').innerHTML='<strong>खाकटा　/　KHAKATA</strong>'+config.name
 previous='';dirty=true}
function land(){
 if(!controlled)return
 let old=controlled,arrival=null,vehicle=old.vehicle;
 if(vehicle&&!flight&&!/boat/i.test(old.name)&&Number.isFinite(vehicle.f?.u)&&Number.isFinite(vehicle.f?.v)&&Number.isFinite(vehicle.f?.heading)){
  const f=vehicle.f;
  if(Math.abs(f.speed||0)>1.2){message('Wait for the vehicle to stop');return false;}
  const half=f.v15Width?f.v15Width*.5:/Bus|ST |Tractor/i.test(old.name)?1.24:.88;
  arrival=kh26SafeVehicleExit(f.u,f.v,f.heading,half);
  if(!arrival){message('No clear space to get out here');return false;}
 }
 controlled=null;[x,z,yaw,pitch]=landPose;keys={};flight=false
 kh21Lift=1;kh21PaintBeforeLift=false;kh21EagleUI(false);old.exit?.();if(arrival){[x,z]=arrival;kh26StartAlight(null,old);}$('tips').innerHTML=baseTips;dirty=true;tipUntil=0;$('eagle').classList.remove('on');$('eagle').textContent='Eagle · Q'
}
function unseat(){
 if(controlled){land();if(controlled)return false;}
 if(mounted)interactBike()
 if(mapOpen)toggleMap()
 return !mounted}
function destination(name,a,b,w=0,h=0){
 let o={name,a,b,w,h};stops.push(o)
 let btn=makeEntry(o,stops.length-1)
 $('placesList').appendChild(btn)}
function kh20FindArrival(a,b,safe){
 if(!Number.isFinite(a)||!Number.isFinite(b))return null;
 if(safe(a,b))return [a,b];
 for(let r=.65;r<=9.1;r+=.65)for(let i=0;i<24;i++){
  const q=i*Math.PI/12,u=a+Math.sin(q)*r,v=b+Math.cos(q)*r;
  if(safe(u,v))return [u,v];
 }
 return null;
}
function kh20ArrivalSafe(a,b){return clearAt(a,b,.32,null);}
function travel(o){
 const dest=o&&kh20FindArrival(o.a,o.b,kh20ArrivalSafe);
 if(!dest){message('No safe place to arrive. Choose another destination.');return false;}
 if(!unseat())return false;
 if(mapOpen)toggleMap()
 keys={};[x,z]=dest;yaw=Number.isFinite(o.w)?o.w:0;pitch=Number.isFinite(o.h)?o.h:0;sway=0;dirty=true;tipUntil=0
 let animal=companions.get(o.name.split(' · ')[0])
 favorite=null;if(animal){
 let p=animal.root.position,r=animal.name==='Cow'?2.25:1
 for(let a of (animal.name==='Cow'?[animal.root.rotation.y+.92,animal.root.rotation.y-.92,1.15,-1.15,0,PI]:[1.15,-1.15,0,PI,PI*.5])){
 let tx=p.x+Math.sin(a)*r,tz=p.z+Math.cos(a)*r
 if(kh20ArrivalSafe(tx,tz)){x=tx;z=tz;favorite={x,z,action:animal.targetAction};if(animal.name==='Cow'){animal.presentUntil=life+5;animal.walking=false}yaw=a;pitch=animal.name==='Cow'?-.26:-.71;break}
 }}
 return true;
}
function fly(){
 if(flight){land();return}
 if(inside||settings.open||mapOpen||!v12Panel.hidden||!unseat())return
 const origin=camera.position.clone(),oldAngle=camera.quaternion.clone();
 const birdAngle=new T.Quaternion(),birdEuler=new T.Euler(0,0,0,'YXZ');
 let a=z>155?0:-10,b=z>155?290:-12,h=Math.max(258,339/camera.aspect),bank=0,overview=true,lastLabel='';
 h=Math.min(h,Math.max(505,366/camera.aspect));kh21Lift=0;
 pilot({name:'Eagle view',help:'WASD Fly　 Space ↑　 C ↓　 Drag Look　 Shift Boost　 0 Overview　 Q Return',update(dt){
 const f=k=>+!!keys[k],dx=f('KeyD')-f('KeyA'),dz=f('KeyW')-f('KeyS'),rise=f('Space')-f('KeyC'),s=dt*(keys.ShiftLeft?54:23)
 if(f('Digit0')){a=0;b=170;h=Math.max(492,366/camera.aspect);pitch=-PI/2;yaw=0;overview=true}
 yaw+=dt*(f('ArrowLeft')-f('ArrowRight'))*1.45
 pitch=clamp(pitch+dt*(f('ArrowUp')-f('ArrowDown'))*1.2,-PI/2,.42)
 if(overview&&(dx||dz||rise||pitch> -1.56)){overview=false}
 a=clamp(a+s*(dx*Math.cos(yaw)-dz*Math.sin(yaw)),-256,252)
 b=clamp(b-s*(dz*Math.cos(yaw)+dx*Math.sin(yaw)) ,-180,522)
 h=clamp(h+rise*s,10+ridgeHeight(a,b),Math.min(545,Math.max(505,366/camera.aspect)));bank+=(-dx*.085-bank)*Math.min(1,dt*3)
 const lifting=kh21Lift<1;
 if(lifting){kh21Lift=Math.min(1,kh21Lift+Math.max(0,dt)/.88);}
 // Keep the last ground view at the start. Widen into the overview instead of exposing a blank frame.
 const q=kh21Lift*kh21Lift*(3-2*kh21Lift);
 camera.position.set(T.MathUtils.lerp(origin.x,a,q),T.MathUtils.lerp(origin.y,h+.18*Math.sin(life*1.4),q),T.MathUtils.lerp(origin.z,b,q));
 if(lifting){birdAngle.setFromEuler(birdEuler.set(pitch,yaw,bank,'YXZ'));camera.quaternion.copy(oldAngle).slerp(birdAngle,q);}
 else camera.rotation.set(pitch,yaw,bank,'YXZ');
 const label=kh21Lift<1?'Taking flight…':'Eagle View · '+Math.round(camera.position.y)+' m';
 if(label!==lastLabel){const live=$('kh21Flight');live.textContent=label;live.toggleAttribute('data-rising',kh21Lift<1);lastLabel=label;}
 }})
 flight=true;kh21PaintBeforeLift=true;kh21EagleUI(true);$('kh21Flight').textContent='Taking flight…';$('kh21Flight').setAttribute('data-rising','');yaw=0;pitch=-PI/2;$('eagle').classList.add('on');$('eagle').textContent='Return · Q'}
$('eagle').onclick=fly
$('roadBtn').onclick=()=>{let v=atmosphere.rainRoad.value=1-atmosphere.rainRoad.value;dirty=true;$('roadBtn').textContent=(v?'Wet':'Dry')+' road · P'}
$('tour').onclick=toggleMap;
for(let id of ['family','officeGo','home']){
 let fn=$(id).onclick;$(id).onclick=()=>{if(unseat())fn()}}
function controls(e){
 if(mapOpen){if(['Escape','KeyM','KeyL'].includes(e.code))toggleMap();keys={};return true}
 if(e.code==='KeyL'){$('tour').click();return true}
 if(e.code==='KeyP'){$('roadBtn').click();return true}
 if(e.code==='KeyQ'){fly();return true}
 if(controlled){
 if(e.code==='KeyE'||e.code==='Escape'){land();return true}
 if(e.code==='Space')e.preventDefault()
 if(!['KeyN','KeyH'].includes(e.code))return true}
 let use=nearestAct(e.code)
 if(use){e.preventDefault();use.fn();return true}
 return false}
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!mapOpen&&!e.target.closest?.('button,select,input,dialog,[role=button]'))e.preventDefault()},true)
destination('Shivaji Maharaj Chowk',0,-6.1,0,.211)
destination('Home',74,-15.1,0,.113)
destination('Gram Panchayat',1.65,-24.86,1.36,.247)
destination('हापसी · Pump',-3.53,-25.31,1.07,-.29)
destination('Village gate',0,122,0,.15)
destination('Gram Bank',.45,-24,-1.57,.09)


;
{
 const gold=new T.MeshStandardMaterial({color:0xe6a443,metalness:.61,roughness:.28,emissive:0x5b3106,emissiveIntensity:.51})
 const pendulum=group(street,-31,4.019,-56.22)
 const profile=[[.006,-1.15],[.36,-1.37],[.45,-1.38],[.45,-1.325],[.36,-1.247],[.301,-1.114],[.238,-.793],[.196,-.73],[.114,-.671],[.074,-.58],[0,-.58]]
 mesh(pendulum,new T.LatheGeometry(profile.map(([a,b])=>new T.Vector2(a,b)),32),gold,0,0,0)
 cyl(pendulum,gold,0,-.34,0,.027,.031,.695,12)
 cyl(pendulum,gold,0,-1.388,0,.058,.071,.221,12)
 mesh(pendulum,new T.SphereGeometry(.106,14,10),gold,0,-1.509,0)
 for(let [h,r] of [[-.59,.087],[-.783,.245],[-1.19,.337],[-1.348,.448]])mesh(pendulum,new T.TorusGeometry(r,.021,6,30),gold,0,h,0,PI/2)
 const lamps=group(street,-31,.658,-55.88),shine=new T.MeshBasicMaterial({color:new T.Color(6,2.45,.173)})
 for(let s of [-1,1])for(let j=0;j<9;j++)mesh(lamps,new T.SphereGeometry(1,6,5),shine,s*(.85+.37*j),0,0).scale.set(.032,.106,.032)
 const verses=[window.KHAssets["embedded-media/payload-009"],window.KHAssets["embedded-media/payload-010"]]
 let start=-80,busy=0,burning=-80,current
 function recite(n){
 const audio=villageSounds.wake()
 if(!audio||audio.currentTime<busy)return
 busy=audio.currentTime+1
 audio.decodeAudioData(Uint8Array.from(atob(verses[n]),ch=>ch.charCodeAt(0)).buffer).then(buffer=>{
 let a=audio.createBufferSource(),g=audio.createGain(),d=audio.createDelay(),echo=audio.createGain()
 a.buffer=buffer
 let t=audio.currentTime+(n?.09:.79)
 let steps=n?[.87,.85,.859,.83,.85,.865,.869,.82]:[1,1.044,1.093,1.041,.98,.95,1,1.044,1.09,1.065,1,.98,1,1.04,.98,.934,.91]
 steps.forEach((rate,i)=>a.playbackRate.linearRampToValueAtTime(rate,t+i*(n?.914:.474)))
 busy=t+buffer.duration/(n?.84:1)
 d.delayTime.value=.211;echo.gain.value=.19
 a.connect(g);a.connect(d).connect(echo).connect(g)
 g.connect(villageSounds.bus);g.gain.value=1.01
 current={g,a,n};a.start(t);a.onended=()=>{if(current?.a===a)current=null}
 }).catch(()=>{busy=0})
 }
 destination('बुद्ध विहार',86,-13.4,0,.283)
 destination('मस्जिद खाकटा',-75,-13.4,0,.31)
 destination('गणेश मंदिर',-31,-49.65,0,.31)
 action(-31,-55.28,6.4,'घंटा बजाएँ • आरती',()=>{
 if(life-start<1.4)return
 start=life;burning=life+18
 for(let [hz,level,len] of [[448,.114,5.8],[899,.081,4.6],[1124,.051,3.3],[1350,.048,2.4],[1815,.043,1.73],[2555,.029,1.15],[2889,.012,.56]]){
 tone(hz,len,level);tone(hz*1.003,len*.73,level*.37,'sine',.036)}
 let a=villageSounds.wake()
 if(a&&a.currentTime>=busy){
 recite(0)
 const tune=[261.6,329.6,392,392,440,392,329.6,293.7,329.6,392,329.6,293.7,261.6,293.7,329.6,293.7,261.6]
 tune.forEach((f,i)=>{tone(f,.56,.042,'triangle',.79+i*.474);tone(f*2,.34,.022,'sine',.8+i*.474)})
 }
 message('जय देव जय देव जय मंगलमूर्ती')
 })
 action(-75,-18.32,6.2,'अज़ान • शुरुआती तकबीर',()=>{recite(1);message('मस्जिद खाकटा • अज़ान')})
 action(86,-18.32,6.2,'बुद्ध वंदना',()=>{
 tone(218,4,.082);tone(437,4,.044);tone(873,3,.032);tone(439,4,.037,'sine',.051)
 message('नमो तस्स भगवतो अरहतो सम्मासम्बुद्धस्स')
 })
 tick(dt=>{
 let t=life-start
 pendulum.rotation.x=t<6?.341*Math.sin(t*5.46)*Math.exp(-t*.61):0
 lamps.visible=hour>=2||burning>life
 if(lamps.visible)lamps.children.forEach((v,j)=>v.scale.y=.081+.021*Math.sin(life*12+j*1.6)+.011*Math.sin(life*19-j*.65))
 if(current){
 let distance=Math.hypot(x+(current.n?75:31),z+(current.n?18.32:55.28))
 current.g.gain.setTargetAtTime(Math.min(1.08,12/(distance+3)),current.g.context.currentTime,.084)}
 })
}

;
{
 destination('School',-76,51,0,.146)
 for(let [name,u,v,side] of villageServices)destination(name,u,v+8*side,side===1?0:PI,.036)
 const local=villageServices.map(([,u,v,side])=>{const site=group(street,u,0,v);site.rotation.y=side<0?PI:0;return site})
 const serve=(idx,u,v,r,label,fn)=>{let [,X,Z,side]=villageServices[idx];action(X+side*u,Z+side*v,r,label,fn)}
 const distShop=idx=>{let [,u,v,side]=villageServices[idx];return Math.hypot(x-u,z-v-side*4)}
 const fan=group(street,-76,3.65,38),wheel=group(local[3],-.29,.98,3.72),tyre=group(local[2],0,.61,3.91)
 for(let j=0;j<3;j++){let p=group(fan);p.rotation.y=j*2*PI/3;box(p,0x553221,.55,0,0,1.02,.056,.156)}
 for(let j=0;j<4;j++)box(wheel,0x945029,0,0,0,.882,.054,.041,0,0,j*PI/4)
 mesh(wheel,new T.TorusGeometry(.412,.053,7,30),0x762c20,0,0,0)
 mesh(tyre,new T.TorusGeometry(.353,.123,8,30),0x272328,0,0,0)
 cyl(tyre,0x959493,0,0,0,.241,.241,.159,16,PI/2);box(tyre,0xba6331,0,.154,.102,.033,.144,.028)
 const flour=cyl(local[3],0xffe1ab,.52,.543,4.137,.044,.089,.30)
 const stitch=local[4]
 const beam=(m,...a)=>rod3(stitch,m,...a)
 // Seated tailor at the treadle.
 const blue=0x87adc1,slacks=0x273340,skin=0x9f5e3c
 box(stitch,0x604432,0,.57,3.05,.66,.11,.46)
 for(let s of [-1,1]){
 box(stitch,0x382118,.24*s,.36,3.07,.067,.41,.31)
 beam(slacks,s*.14,.68,3.03,s*.18,.69,3.51,.094)
 beam(slacks,s*.18,.69,3.51,s*.18,.267,3.59,.076)
 beam(blue,s*.188,1.23,3.07,s*.27,1.04,3.35,.085)
 beam(skin,s*.27,1.04,3.35,s*.27-.094,1.095,3.64,.047)}
 cyl(stitch,blue,0,1.08,3.045,.234,.176,.78,12);cyl(stitch,skin,-.065,1.507,3.075,.082,.074,.168,12)
 let head=group(stitch,-.088,1.667,3.089);head.rotation.x=.26
 const face=new T.Mesh(heads[0],portraitMat);face.position.y=-.101;head.add(face)
 cyl(head,0x292123,0,.105,-.02,.08,.115,.077,14)
 const pedal=box(stitch,0x41281d,0,.237,3.68,.651,.05,.40),needle=box(stitch,0xd9d8d0,-.33,1.14,3.7,.017,.168,.017)
 let mill=-10,tail=-10,pump=-10,letter=false,next=0
 action(-76,42,3.55,'School bell',()=>{message('शाळेची घंटा • अंदर कक्षा देखिए');for(let j=0;j<4;j++){tone(1050,1,.11,'sine',j*.33);tone(1626,.66,.041,'sine',j*.33)}})
 serve(0,-2,4.45,4.35,'Post a letter',()=>{message(letter?'आपकी चिट्ठी डाक पेटी में है।':'चिट्ठी भेज दी • खाकटा डाकघर');letter=true;tone(388,.14);tone(616,.14,.06,'sine',.14)})
 serve(1,0,4,4.25,'Ayurvedic garden',()=>{message('औषधी वनस्पती • तुलसी, पुदीना, नीम और गिलोय');tone(523,.31)})
 serve(2,0,4,4.25,'Inflate tyre',()=>{pump=life;message('टायर की हवा भर रहे हैं…');for(let i=0;i<7;i++)tone(820,.18,.027,'sawtooth',i*.36)})
 serve(3,0,4,4.25,'Grind grain',()=>{mill=life;message('गेहूँ और ज्वार की पिसाई शुरू')})
 serve(4,0,4,4.25,'Stitch cloth',()=>{tail=life;message('दर्जी काका • सिलाई चल रही है')})
 tick(dt=>{
 fan.rotation.y+=dt*3
 const m=life-mill<6,sew=life-tail<6||life%16<5,press=life-pump<2.6
 let f=sew?Math.sin(life*19):0
 pedal.rotation.x=f*.26;needle.position.y=1.14+.047*f;head.rotation.x=.291+.069*Math.sin(life*2)
 flour.visible=m
 if(m){wheel.rotation.z+=dt*12;flour.scale.x=1+.4*Math.sin(life*19)}
 if(press){tyre.rotation.z+=dt*4;tyre.scale.setScalar(.74+.10*(life-pump))}
 if(life>next){next=life+.156
 if(m&&distShop(3)<9)tone(78+Math.random()*12,.128,.051,'triangle')
 if(sew&&distShop(4)<5)tone(202,.052,.036,'square')}
 })
}


;
{
const surface=new T.ShaderMaterial({
 uniforms:{clock:atmosphere.t,part:atmosphere.period},
 vertexShader:`varying vec3 q;void main(){q=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
 fragmentShader:`varying vec3 q;uniform float clock,part;
 float rand(vec2 a){return fract(sin(dot(a,vec2(24.32,71.14)))*13942.913);}
 float ripple(vec2 a){
 vec2 f=fract(a),i=floor(a);f=f*f*(3.-2.*f);
 return mix(mix(rand(i),rand(i+vec2(1,0)),f.x),mix(rand(i+vec2(0,1)),rand(i+vec2(1,1)),f.x),f.y);}
 void main(){
 float t=clock;
 float shore=-116.-28.*exp(-q.x*q.x/680.)+sin(q.x*.321)*2.6+sin(q.x*.123)*2.;
 if(q.z<shore-1.||abs(q.x)>65.)discard;
 vec2 p=q.xz*vec2(2.,10.);
 float w=ripple(p*.6+vec2(.8*t,t))*.5+ripple(p*1.63-vec2(.51*t,1.56*t))*.34+ripple(p*3.2+vec2(.1*t,-2.*t))*.16;
 float crest=smoothstep(.69,.84,w);
 vec3 view=normalize(cameraPosition-q);
 float f=pow(1.-abs(view.y),4.);
 vec3 sky=part>2.5?vec3(.098,.14,.24):part>1.5?vec3(.76,.36,.36):vec3(.43,.64,.85);
 vec3 water=part>2.5?vec3(.006,.025,.055):vec3(.019,.183,.155);
 float foam=distance((q.xz-vec2(3.7,-134.6))*vec2(.72,1.),vec2(0.));
 float dark=smoothstep(0.,8.,q.z-shore+4.*(w-.5));
 float waves=sin(foam*7.-t*5.+w*4.);
 vec3 col=mix(water*(.37+dark*.66),sky,(.05+f*.43)*dark+max(0.,w-.54)*.54)+sky*crest*.85;
 col=mix(col,sky,(1.-smoothstep(.4,4.+w*1.8,foam))*(.56+w*.34+waves*.08));
 gl_FragColor=vec4(col,1.);}`})
const water=mesh(street,new T.PlaneGeometry(130,44),surface,0,.039,-128,-PI/2)
const falls=new T.ShaderMaterial({side:T.DoubleSide,transparent:true,
 uniforms:{clock:atmosphere.t,part:atmosphere.period},
 vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 v;uniform float clock,part;
 void main(){float u=v.x*110.;float a=sin(u*1.7)+sin(u*.33)+sin(u*2.7)+sin(u*9.3);
 float s=sqrt(max(0.,1.-v.y))*25.-clock*12.;
 float t=.5+.22*sin(s+u*.37)+.17*sin(2.*s-u*1.3)+.11*sin(s*3.+u*1.7);
 float intensity=part>2.5?.16:part>1.5?.67:1.;
 gl_FragColor=vec4(vec3(.69,.89,1.)*(t+.54)*intensity,clamp(.73+.16*a,.2,1.)*smoothstep(0.,.11,min(v.x,1.-v.x)));}`})
const sheet=new T.PlaneGeometry(1,1,60,30),pt=sheet.attributes.position
for(let i=0;i<pt.count;i++){
 let u=pt.getX(i),v=.5-pt.getY(i)
 pt.setXYZ(i,u*(6.3+v*1.3)+.32*Math.sin(18*u),15.8-15.8*v*v,-7+7*Math.min(1,1.9*v)+Math.sin(u*36)*.16+v*1.2)}
mesh(street,sheet,falls,3.7,0,-135.45)
const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial({color:0xc8eaf3,transparent:true,opacity:.34}),105),tmp=new T.Object3D()
mist.frustumCulled=false;street.add(mist)
const boat=group(street,0,.1,-111),hull=0x773821;v9Boat=boat
const oars=[]
for(let s of [-1,1]){
 for(let i=0;i<8;i++){
 let z=(i-3.5)*.46,w=.68-z*z*.155
 box(boat,hull,s*w,.22+z*z*.044,z,.085,.44,.54,0,-s*.30*z,0)
 box(boat,0xe8bf7a,s*w,.48+z*z*.044,z,.113,.062,.54,0,-s*.30*z,0)
 }
 const a=group(boat,s*.71,.44,.12)
 rod3(a,0xc39867,-s*.49,.14,0,s*1.41,-.54,0,.026)
 box(a,0xa46d37,s*1.45,-.56,0,.67,.032,.18,0,0,-s*.36)
 oars.push(a)
}
for(let i=0;i<8;i++){let z=(i-3.5)*.46;box(boat,0x855534,0,.056,z,1.36-z*z*.31,.084,.46)}
for(let z of [-1.81,1.81])box(boat,hull,0,.31,z,.49,.52,.09)
for(let z of [-.85,.69])box(boat,0xdca971,0,.39,z,1.18,.075,.36)
const bucket=group(street,12,.3,-95.84),rope=cyl(street,0xd3ae74,12,1.4,-95.84,.013,.013,1)
cyl(bucket,0x9ca7b5,0,0,0,.158,.131,.28,20)
cyl(bucket,0x378490,0,.142,0,.144,.144,.008,20)
for(let s of [-1,1])rod3(bucket,0x73706a,0,.32,0,s*.16,.11,0,.011)
let haul=-10,rowing=false,bx=0,bz=-111,velocityB=0,stroke=0
action(12,-96,3.75,'विहीर • Draw water',()=>{
 if(life-haul<5)return
 haul=life;message('विहीर  •  बाल्टी भर गई')
 for(let j=0;j<14;j++)tone(330+j*14,.068,.025,'triangle',j*.118)
 for(let j=0;j<10;j++)tone(702+j*87,.14,.032,'sine',1.7+j*.087)
})
action(0,-105.2,4.4,'नाव • Row the boat',()=>{
 rowing=true;bx=0;bz=-111;velocityB=0;yaw=0;pitch=.028
 pilot({name:'नाव • Ghat',help:'W S Row   ·   A D Turn   ·   E Return to ghat',
 update(dt){
 const power=Number(!!keys.KeyW)-Number(!!keys.KeyS),turn=Number(!!keys.KeyA)-Number(!!keys.KeyD)
 yaw+=turn*dt*1.67
 velocityB+=(power*5.1-velocityB)*Math.min(1,2.4*dt)
 let u=clamp(bx-Math.sin(yaw)*velocityB*dt,-57,57),v=bz-Math.cos(yaw)*velocityB*dt
 let north=-116-28*Math.exp(-u*u/680)+Math.sin(u*.321)*2.6+Math.sin(u*.123)*2
 if(v>north+6&&v< -110.8&&Math.hypot(u-3.7,v+135)>8.1){bx=u;bz=v}
 else velocityB=0
 let o=stroke;stroke+=Math.abs(velocityB)*dt*1.17
 if(Math.floor(stroke/6.28)!==Math.floor(o/6.28))tone(174,.21,.047,'triangle')
 camera.position.set(bx+.36*Math.sin(yaw),1.18+.047*Math.sin(life*2.1),bz+.36*Math.cos(yaw))
 camera.rotation.set(clamp(pitch,-1.28,1.23)-.195,yaw,.024*Math.sin(life*2.1),'YXZ');camera.updateMatrixWorld()
 },
 exit(){rowing=false;bx=0;bz=-111;velocityB=0;yaw=0;pitch=.03}})
})
destination('नदी घाट • Boat',0,-102.7,-.08,.08)
destination('Village well',12,-92.5,0,-.12)
person(-3.34,-105.18,-PI*.82,null,null,'नदी किनारे ठंडी हवा चल रही है।')
person(3.5,-105.3,PI,5.3,-105.25,'घाट पर नाव तैयार है।')
person(10.48,-97.3,-.5,7.5,-104.8,'मटके में कुएँ का पानी ठंडा रहता है।')
const washer=folk[folk.length-3],potter=folk[folk.length-2]
let sound
window.silenceFalls=()=>{if(sound)sound.gain.setTargetAtTime(0,sound.context.currentTime,.025)};
tick(dt=>{
 const t=life
 water.visible=falls.visible=mist.visible=rowing||z< -12||camera.position.y>6
 let h=.22+1.18*clamp(Math.min((t-haul)/1.73,(5-(t-haul))/1.75),0,1)
 bucket.position.y=h;rope.scale.y=1.97-h;rope.position.y=(2.58+h)/2
 boat.position.set(bx,.1+.034*Math.sin(t*2.1),bz)
 boat.rotation.set(.023*Math.sin(t*1.63),rowing?yaw:.12,.026*Math.cos(2*t),'YXZ')
 for(let [j,a] of oars.entries())a.rotation.set(0,(j?1:-1)*.62*Math.sin(stroke),(j?1:-1)*.26*Math.cos(stroke))
 washer.root.position.y=.68;potter.root.position.y=.67
 washer.torso.rotation.x=.38+.31*Math.sin(t*2.7)
 for(let l of washer.limbs)l.arm.rotation.x=-1.06-.43*Math.sin(t*2.7)
 if(!mist.visible){if(sound)sound.gain.setTargetAtTime(0,sound.context.currentTime,.1);return}
 for(let i=0;i<mist.count;i++){
 let f=(t*(.49+(i%12)*.041)+i*.718)%1
 tmp.position.set(3.7+Math.sin(i*71)*3.52+Math.cos(i)*f,f*(1-f)*(3+i%7),-134.54+Math.sin(i*37)*f*3.52)
 tmp.scale.setScalar((.05+.26*f)*(1-f*f));tmp.updateMatrix();mist.setMatrixAt(i,tmp.matrix)}
 mist.instanceMatrix.needsUpdate=true
 mist.material.color.setScalar(hour===3?.16:.91)
 if(!sound&&villageSounds.bus){
 let c=villageSounds.bus.context,src=c.createBufferSource(),f=c.createBiquadFilter()
 src.buffer=c.createBuffer(1,c.sampleRate*2,c.sampleRate)
 let a=src.buffer.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1
 src.loop=true;f.type='lowpass';f.frequency.value=1500
 sound=c.createGain();sound.gain.value=0;src.connect(f).connect(sound).connect(villageSounds.bus);src.start()
 }
 if(sound){let d=camera.position.distanceTo(new T.Vector3(3.7,7,-135));sound.gain.setTargetAtTime(d<24?.24*Math.pow(1-d/24,2):0,sound.context.currentTime,.045)}
})
}

;
{
 // Combine rigid painted parts into a single colour mesh per vehicle.
 function coachwork(root){
 const pos=[],nor=[],rgb=[],idx=[],parts=[],a=new T.Vector3(),n=new T.Matrix3()
 root.updateMatrixWorld(true)
 const inv=root.matrixWorld.clone().invert(),transform=new T.Matrix4()
 root.traverse(m=>{
 if(!m.isMesh||m.material.map||m.material.isMeshBasicMaterial)return
 parts.push(m);transform.multiplyMatrices(inv,m.matrixWorld);n.getNormalMatrix(transform)
 let g=m.geometry,p=g.attributes.position,normal=g.attributes.normal,c=m.material.color,start=pos.length/3
 for(let i=0;i<p.count;i++){a.fromBufferAttribute(p,i).applyMatrix4(transform);pos.push(a.x,a.y,a.z);a.fromBufferAttribute(normal,i).applyMatrix3(n).normalize();nor.push(a.x,a.y,a.z);rgb.push(c.r,c.g,c.b)}
 if(g.index){for(let i of g.index.array)idx.push(i+start)}else for(let i=0;i<p.count;i++)idx.push(start+i)})
 parts.forEach(o=>o.removeFromParent())
 const g=new T.BufferGeometry()
 for(let [k,d] of [['position',pos],['normal',nor],['color',rgb]])g.setAttribute(k,new T.Float32BufferAttribute(d,3))
 g.setIndex(idx)
 root.add(new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true})))
 }
 const coach=group(street,12,.012,126),body=group(coach)
 const B=(m,...a)=>box(body,m,...a),red=0xdb1b15,cream=0xffdf8e,black=0x1a1b20,glass=0x25404a,metal=0xb7b5ae
 B(0x27231d,0,.028,0,2.4,.019,8.7)
 B(black,0,.658,0,1.99,.62,8.35)
 B(red,0,1.11,0,2.34,1.19,8.74)
 B(red,0,2.26,0,2.32,1.26,8.67)
 B(cream,0,1.53,0,2.39,.181,8.8)
 B(cream,0,2.86,0,2.39,.09,8.79)
 B(0xccc4b8,0,2.974,0,2.36,.165,8.74)
 B(metal,0,3.088,0,2.13,.085,8.48)
 for(let q of [-1,1]){
 B(black,0,.62,q*4.394,2.43,.23,.178)
 B(metal,0,.67,q*4.495,2.28,.038,.021)
 B(black,q*1.173,.608,0,.023,.106,8.74)
 for(let j=0;j<7;j++){
 let z=2.6-j*1.012
 B(black,q*1.17,2.218,z,.054,1.0,.976)
 B(glass,q*1.20,2.218,z,.023,.91,.88)
 B(0x506672,q*1.214,2.57,z,.012,.184,.87)
 B(metal,q*1.227,2.47,z,.016,.026,.934)
 B(black,q*1.229,2.025,z,.014,.023,.934)
 B(metal,q*1.222,2.24,z,.012,.916,.02)}
 B(black,q*1.18,1.613,3.644,.047,2.166,.94)
 for(let side of [-1,1]){
 B(glass,q*1.213,2.14,3.644+side*.21,.016,.937,.378)
 B(red,q*1.213,1.124,3.644+side*.21,.016,.94,.378)}
 B(black,q*.56,2.145,4.358,1.126,1.057,.06)
 B(glass,q*.56,2.145,4.397,1.031,.967,.02)
 B(0x587384,q*.56,2.524,4.412,1.02,.161,.012)
 B(black,q*.56,2.17,-4.37,1.043,.833,.04)
 B(glass,q*.56,2.17,-4.4,.98,.77,.025)
 B(black,q*.585,1.88,4.425,.023,.865,.019,0,0,-.97)
 B(black,q*1.21,2.522,4.14,.446,.04,.047)
 B(black,q*1.412,2.35,4.14,.166,.368,.08)
 B(black,q*.884,1.074,4.407,.43,.42,.08)
 B(new T.MeshBasicMaterial({color:0xffedbb}),q*.884,1.074,4.457,.331,.263,.033)
 B(0xff9a24,q*.884,1.338,4.445,.304,.104,.033)
 B(0xffbb16,q*1.01,1.27,-4.39,.173,.16,.052)
 B(0xff3213,q*1.01,1.07,-4.39,.173,.21,.052)
 for(let z of [-2.64,2.56]){
 for(let [radius,off,color] of [[.53,1.051,black],[.33,1.242,metal],[.231,1.267,0x484342],[.122,1.292,metal]])cyl(body,color,off*q,.535,z,radius,radius,radius>.5?.39:.045,26,0,0,PI/2)
 for(let j=0;j<8;j++)cyl(body,black,1.294*q,.535+.182*Math.cos(j*.785),z+.182*Math.sin(j*.785),.024,.024,.024,6,0,0,PI/2)}
 let sign=group(body,q*1.191,1.195,.01);sign.rotation.y=q*PI/2
 banner(sign,'महाराष्ट्र राज्य परिवहन',0,0,0,2.97,.42,'#b01616','#ffdc75')}
 B(black,0,1.12,4.394,1.2,.64,.055)
 for(let i=0;i<7;i++)B(metal,0,.873+i*.083,4.43,1.17,.026,.019)
 banner(body,'खाकटा  •  शेगाव',0,2.812,4.418,1.87,.258,'#201b1a','#ffe283')
 banner(body,'MH 30 Y  7131',0,.639,4.516,.631,.153,'#ffc438','#171417')
 banner(group(body,0,1.281,-4.39),'लाल परी',0,0,-.025,1.67,.373)
 body.children.at(-1).rotation.y=PI
 coachwork(body)
 // Compact rural ST bus, preserving the Lal Pari livery and original coachwork.
 coach.scale.set(.91,.96,.74);
 const f=routeFollower(v14BusRoute(trafficRoutes.bus),6.4,10.8);
 const footprints=Array.from({length:3},()=>[f.u,f.v,1.02,1.02]);blocks.push(...footprints);
 villageTraffic.bus=f;f.model=coach;f.solids=footprints;
 footprints.forEach(b=>{b.kh23BusProxy=true;});
 // Keep camera proxies, but test walking/driving against the actual oriented coach body.
 f.bounds={left:-1.27,right:1.27,back:-4.24,front:4.24};
 f.penetration=(u,v,r,pose=f)=>{
  const dx=u-pose.u,dz=v-pose.v;
  if(dx*dx+dz*dz>49||Math.abs(ridgeHeight(u,v)-ridgeHeight(pose.u,pose.v))>2.2)return 0;
  const sin=Math.sin(pose.heading),cos=Math.cos(pose.heading),l=dx*cos-dz*sin,t=dx*sin+dz*cos,b=f.bounds;
  const outside=Math.hypot(Math.max(b.left-l,0,l-b.right),Math.max(b.back-t,0,t-b.front));
  if(outside>0)return Math.max(0,r-outside);
  return r+Math.min(l-b.left,b.right-l,t-b.back,b.front-t);
 };
 f.blocksPoint=(u,v,r)=>f.penetration(u,v,r)>0;
 // Test translation and rotation, including a bumper swinging sideways through a turn.
 f.preventStep=old=>{
  if(flight||inside||controlled?.vehicle?.f===f)return false;
  const r=mounted?.cycle ? .45 : mounted ? .7 : controlled?.vehicle?.f?.v15Width ? controlled.vehicle.f.v15Width*.55 : controlled?.vehicle ? .85 : .34;
  const d=Math.hypot(f.u-old.u,f.v-old.v),angular=Math.atan2(Math.sin(f.heading-old.heading),Math.cos(f.heading-old.heading));
  if(Math.hypot(x-old.u,z-old.v)>7+d)return false;
  const start=f.penetration(x,z,r,old);
  if(d>3)return f.penetration(x,z,r)>0; // Discontinuous route reset is not a sweep.
  const n=Math.max(1,Math.ceil((d+Math.abs(angular)*4.4)/.13));
  for(let j=1;j<=n;j++){let t=j/n;if(f.penetration(x,z,r,{u:old.u+(f.u-old.u)*t,v:old.v+(f.v-old.v)*t,heading:old.heading+angular*t})>start+1e-6)return true;}
  return false;
 };
 let busSound=null,liveBus=null;
 function poseBus(){coach.position.set(f.u,ridgeHeight(f.u,f.v)+.015,f.v);coach.rotation.y=f.heading;
  for(let i=0;i<3;i++){let s=(i-1)*2.15;footprints[i][0]=f.u+Math.sin(f.heading)*s;footprints[i][1]=f.v+Math.cos(f.heading)*s;}
  if(liveBus)liveBus();
 }
 function busTick(dt,force=false){
  const dx=x-f.u,dz=z-f.v,near=Math.hypot(dx,dz),ahead=dx*Math.sin(f.heading)+dz*Math.cos(f.heading),cross=dx*Math.cos(f.heading)-dz*Math.sin(f.heading);
  // The bus slows/stops for the player, but resumes after the road is clear.
  const stop=!force&&!flight&&ahead>-.5&&ahead<5.6&&Math.abs(cross)<1.43;
  if(!f.manual)f.step(dt,stop||!!window.v14TrafficHold?.(f,'bus')||Math.hypot(f.u-v7Truck.u,f.v-v7Truck.v)<7&&Math.abs((v7Truck.u-f.u)*Math.cos(f.heading)-(v7Truck.v-f.v)*Math.sin(f.heading))<1.9&&((v7Truck.u-f.u)*Math.sin(f.heading)+(v7Truck.v-f.v)*Math.cos(f.heading))>0);poseBus();body.position.y=.006*Math.sin(life*14)*(f.speed>0);
  if(near<28&&villageSounds.bus&&!busSound){const ctx=villageSounds.wake();if(ctx){const osc=ctx.createOscillator(),gain=ctx.createGain(),low=ctx.createBiquadFilter();osc.type='sawtooth';osc.frequency.value=42;low.frequency.value=141;gain.gain.value=0;osc.connect(low).connect(gain).connect(villageSounds.bus);osc.start();busSound={osc,gain,ctx}}}
  if(busSound){let {osc,gain,ctx}=busSound;gain.gain.setTargetAtTime(.10*Math.max(0,1-near/27),ctx.currentTime,.11);osc.frequency.setTargetAtTime((f.speed>0?58:38)+Math.sin(life*20)*1.4,ctx.currentTime,.06)}
 }
 f.testStep=(dt)=>busTick(dt,true);poseBus();tick(busTick);
 destination('Lal Pari · ST',19.1,131.1,.913,.042);
 // A visible stop sign at every scheduled stop, at the safe edge of the road.
 for(let [i,name] of trafficRoutes.bus.stops){
  let [a,b]=trafficRoutes.bus.path[i],j=Math.min(trafficRoutes.bus.path.length-1,i+4),p=trafficRoutes.bus.path[j],angle=Math.atan2(p[0]-a,p[1]-b);
  let candidates=[];for(let d of [3.5,-3.5,4.4,-4.4,5.2,-5.2])candidates.push([a+Math.cos(angle)*d,b-Math.sin(angle)*d]);
  let loc=candidates.find(([u,v])=>clearAt(u,v,.33,null)&&!roadNear(u,v,.22))||candidates.find(([u,v])=>clearAt(u,v,.28,null));if(!loc)continue;
  let [u,v]=loc,sign=group(street,u,ridgeHeight(u,v),v);sign.rotation.y=angle+PI/2;
  cyl(sign,0x777873,0,1.08,0,.036,.046,2.16,10);box(sign,0x882924,0,1.90,0,1.1,.52,.07);
  banner(sign,'ST  बस थांबा',0,1.98,.04,1.07,.28,'#ab241b','#fff5d4');
  banner(sign,name,0,1.72,.045,1.06,.18,'#efe9d6','#56271d');let back=group(sign,0,0,-.044);back.rotation.y=PI;banner(back,'ST बस थांबा',0,1.96,0,1.07,.26,'#ab241b','#fff5d4');
  block(u,v,.16,.16);f.signs=(f.signs||0)+1;
 }
 f.installLive=()=>{iconTypes.push('bus');liveBus=liveDestination('Lal Pari · Live bus',f,4.0);poseBus();};
 action(()=>f.u,()=>f.v,5.0,()=>f.wait>0?'ST · थांबा: '+f.stop:'ST · पुढचा थांबा: '+f.nextStop(),()=>message('लाल परी • '+(f.wait>0?f.stop:f.nextStop())));

 person(13.64,122.39,.1,null,null,'शेगावची एस.टी. इथेच थांबते.')
 person(10.32,122.53,-.49,null,null,'तिकीट कंडक्टरकडून घ्या.')
 const graphite=0x232128,leather=0x7a3b20,paint=0x137569
 function roadster(bx,bz,a){
 const model=group(street,bx,.012,bz),p=group(model),r=(x,y,z,u,v,w,R,m=paint)=>rod3(p,m,x,y,z,u,v,w,R)
 model.rotation.y=a+PI
 for(let z of [-.562,.562]){
 for(let [rad,tube,m] of [[.337,.025,graphite],[.304,.013,metal]])mesh(p,new T.TorusGeometry(rad,tube,8,36),m,0,.362,z,0,PI/2)
 cyl(p,metal,0,.362,z,.04,.04,.147,16,0,0,PI/2)
 for(let i=0;i<24;i++){let angle=i*PI/12;r(i%2?.026:-.026,.362,z,0,.362+.303*Math.sin(angle),z+.303*Math.cos(angle),.0026,metal)}
 for(let q of [-1,1]){
 r(.047*q,.362,z,.047*q,.829,z<0?-.164:.39,.012)
 if(z<0){r(.047*q,.362,z,.043*q,.345,-.038,.012);r(.057*q,.362,z,.057*q,.785,-.692,.008,metal)}}
 let arch=new T.TorusGeometry(.375,.021,7,28,2.19)
 mesh(p,arch,graphite,0,.362,z,0,PI/2,.477)}
 r(0,.33,-.04,0,.926,-.193,.022)
 r(0,.33,-.04,0,.794,.397,.022)
 r(0,.827,-.16,0,.827,.387,.021)
 r(0,.785,.427,0,.956,.334,.026)
 r(0,.949,.345,0,1.058,.329,.016,metal)
 r(0,.866,-.176,0,.97,-.207,.017,metal)
 for(let q of [-1,1]){
 r(0,1.058,.329,.243*q,1.107,.26,.013,metal)
 r(.243*q,1.107,.26,.323*q,1.108,.158,.019,graphite)
 r(.06*q,.784,-.772,.06*q,.784,-.377,.009,metal)
 r(.079*q,.345,-.04,.079*q,.345+.137*q,-.04,.009,metal)
 box(p,graphite,.113*q,.345+.137*q,-.04,.097,.02,.059)}
 cyl(p,metal,.073,.345,-.038,.099,.099,.014,24,0,0,PI/2)
 box(p,graphite,.075,.364,-.28,.031,.092,.57)
 box(p,0x9c1812,0,.73,-.811,.069,.078,.02)
 box(p,leather,0,.787,-.587,.108,.031,.411)
 cyl(p,metal,.151,1.122,.294,.04,.04,.026,12)
 ell(p,leather,0,.98,-.172,.098,.043,.145)
 r(.047,.36,-.387,.159,.002,-.425,.009,graphite)
 coachwork(p)
 rides.push({name:'Cycle · साइकिल',cycle:true,paint:silver,model,x:bx,z:bz,a,bx,bz,initial:a})
 }
 roadster(-1.87,14.36,-.284)
 roadster(79,-19,1.19)
 destination('Bicycle',-.46,15.76,.789,-.35)
 const bikeScene=new T.Scene(),rack=group(bikeScene),tube=(...args)=>rod3(rack,silver,...args)
 lightRig(bikeScene)
 for(let s of [-1,1]){
 tube(0,-.232,-.533,s*.144,-.22,-.568,.014)
 tube(s*.144,-.22,-.568,s*.265,-.187,-.525,.014)
 tube(s*.265,-.187,-.525,s*.322,-.188,-.409,.015)
 rod3(rack,rubber,s*.263,-.187,-.525,s*.33,-.193,-.402,.023)
 rod3(rack,silver,s*.189,-.207,-.557,s*.304,-.151,-.578,.007)
 ell(rack,hand,s*.298,-.167,-.458,.057,.043,.073).rotation.y=s*.45
 for(let k=0;k<4;k++)ell(rack,hand,s*(.269+k*.013),-.165,-.519+k*.023,.029,.026,.017)
 rod3(rack,hand,s*.312,-.191,-.43,s*.376,-.322,-.257,.048)
 rod3(rack,sleeve,s*.341,-.248,-.36,s*.43,-.383,-.24,.057)
 let cable=new T.CatmullRomCurve3([new T.Vector3(s*.206,-.206,-.555),new T.Vector3(s*.13,-.234,-.621),new T.Vector3(-s*.044,-.35,-.617),new T.Vector3(-s*.011,-.53,-.701)])
 mesh(rack,new T.TubeGeometry(cable,16,.004,6,false),rubber,0,0,0)}
 tube(0,-.231,-.533,0,-.248,-.429,.024)
 tube(0,-.248,-.429,0,-.54,-.514,.029)
 cyl(rack,silver,0,-.218,-.429,.02,.02,.017,8)
 cyl(rack,rubber,.179,-.177,-.556,.048,.047,.026,24)
 ell(rack,golden,.179,-.168,-.556,.046,.031,.046)
 cyl(rack,silver,.179,-.136,-.556,.008,.008,.009,10)
 const bellLever=group(rack,.179,-.18,-.556)
 rod3(bellLever,rubber,0,0,0,.035,.022,.079,.006)
 ell(bellLever,rubber,.035,.022,.079,.018,.009,.012)
 const oldSound=motorSound,oldToot=toot,oldMount=interactBike,oldRide=drive,oldHUD=showBars
 motorSound=function(on){if(on&&mounted?.cycle)return;oldSound(on)}
 interactBike=function(){
 oldMount()
 if(mounted?.cycle)$('tips').textContent='W Pedal　 S Slow / reverse　 A D Steer　 Space Brake　 B Tring-tring　 E Get off'}
 drive=function(dt){
 if(mounted?.cycle){
 let max=7.35
 if(keys.KeyW&&!keys.Space)velocity=Math.min(velocity+(2.36-5.7)*dt,max-5.7*dt)
 else if(!keys.KeyS&&!keys.Space)velocity+=Math.sign(velocity)*dt*2.31
 }
 oldRide(dt)}
 toot=function(){
 if(!mounted?.cycle)return oldToot()
 if(mapOpen||life-lastHorn<.5)return
 lastHorn=hornTime=life
 const c=villageSounds.wake();if(!c)return
 for(let start of [0,.162])for(let [hz,vol,dur] of [[1293,.14,.55],[2061,.085,.62],[3166,.048,.22],[4150,.021,.19],[5362,.017,.16]]){
 const osc=c.createOscillator(),g=c.createGain(),t=c.currentTime+start
 osc.frequency.value=hz*(start?1.013:1);g.gain.setValueAtTime(.00001,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.exponentialRampToValueAtTime(.00001,t+dur)
 osc.connect(g).connect(villageSounds.bus);osc.start(t);osc.stop(t+dur+.02)}}
 showBars=function(){
 if(!mounted?.cycle)return oldHUD()
 dashCam.aspect=camera.aspect;dashCam.fov=Math.max(62,2*Math.atan(.97/camera.aspect)*180/PI);dashCam.updateProjectionMatrix()
 rack.rotation.z=lean*.56+Math.sin(life*6)*velocity*.0018
 rack.position.y=Math.sin(life*11)*velocity*.00072
 bellLever.rotation.y=.38*Math.sin(30*(life-lastHorn))*Math.exp(-7*(life-lastHorn))
 renderer.autoClear=false;renderer.clearDepth();renderer.render(bikeScene,dashCam);renderer.autoClear=true}
}


;
{
const farm=(()=>{
 const S=Math.sin,C=Math.cos,X=Math.hypot,pack=[],gShapes=[new T.SphereGeometry(1,12,9),new T.CylinderGeometry(.65,1,1,10),new T.ConeGeometry(1,1,9)]
 const heaps=gShapes.map(geometry=>{
 let batch=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),1600);street.add(batch);batch.frustumCulled=false;batch.instanceMatrix.setUsage(T.DynamicDrawUsage);return batch})
 const ebony=0x251b18,bone=0xfbf1da,saffron=0xf09123,skyBlue=0x17747b,scarlet=0xc61a21,brass=0xe8a231
 function spawn(name,h,k,scale,paint,heading,radius=1.45){
 let root=group(new T.Group(),h,.023,k),parts=[],legs=[],id=pack.length,feather=['Hen','Rooster','Chick'].includes(name),cattle=['Cow','Ox'].includes(name),pet=name==='Dog'||name==='Cat',pig=name==='Pig',goat=name==='Goat',cat=name==='Cat',chick=name==='Chick',rooster=name==='Rooster'
 root.rotation.y=heading;root.scale.setScalar(scale)
 function bead(p,c,x,y,z,w,b,d,r=0,theta=0,a=0,t=0){let l=group(p,x,y,z);l.scale.set(w,b,d);l.rotation.set(r,theta,a);parts.push([l,new T.Color(c),t]);return l}
 let height=feather?.47:pig?.62:1.0, hook=group(root,0,height,0),head=group(hook,0,feather?.05:.09,feather?.205:.51),tail=group(hook,0,.107,feather?-.24:-.6),food=group(root,0,.04,1.28)
 bead(root,0x3e3429,0,.002,0,feather?.23:.34,.009,feather?.37:.72)
 if(feather){
 bead(hook,paint,0,0,0,.207,.234,.34,.11)
 for(let dir of [-1,1]){
 bead(hook,chick?0xf5c744:rooster?0xa1350e:0xce8d4a,dir*.157,.022,-.047,.076,.16,.239,.28)
 let l=group(hook,dir*.081,-.09,0);legs.push(l)
 bead(l,saffron,0,-.17,0,.023,.34,.021,0,0,0,1)
 for(let d of [-1,0,1])bead(l,saffron,d*.029,-.355,.048,.011,.011,.084,0,d*.46)}
 for(let j=-2;j<=2;j++)bead(tail,rooster?(j%2?0x133835:0x24262f):paint,.03*j,.044,-.067,.046,.081,rooster?.267:.14,.73,j*.135)
 bead(head,chick?paint:rooster?0xe27915:0xe2b36e,0,.117,.046,.112,.202,.117,.28)
 bead(head,paint,0,.245,.097,.127,.127,.136)
 bead(head,saffron,0,.224,.247,.064,.138,.046,1.57,0,0,2)
 if(!chick){for(let i=0;i<4;i++)bead(head,scarlet,0,.357,.01+i*.047,.038,rooster?.078:.04,.041)
 bead(head,scarlet,0,.16,.203,.042,.071,.027)}
 for(let d of [-1,1])bead(head,ebony,d*.105,.259,.162,.021,.023,.021)
 }else{
 let width=cattle?.349:pet?.208:.282, depth=pet?.626:.766,thick=pet?.236:.356
 bead(hook,paint,0,0,0,width,thick,depth)
 for(let d of [-1,1]){
 for(let j of [-1,1]){
 let l=group(hook,d*width*.58,0,j*(depth*.636));legs.push(l)
 bead(l,paint,0,-.12,0,width*.462,thick*1.03,.187)
 bead(l,paint,0,-height*.52,-.036,.076,height*.742,.076,.075,0,0,1)
 bead(l,pet?bone:ebony,0,-height+.07,.005,.076,.073,.114)}
 if(cattle){for(let [v,r] of [[.01,.23],[-.39,.128],[.43,.135]])bead(hook,name==='Ox'?0xb3a492:0x6b321b,d*width*.883,.064,v,.062,r*.81,r,.47)}
 }
 if(cattle){
 bead(hook,paint,0,.253,.33,.244,.213,.255)
 bead(hook,paint,0,-.129,.625,.125,.297,.172)
 if(name==='Cow')bead(hook,0xe49d81,0,-.306,-.31,.161,.123,.19)}
 if(pig){for(let i=0;i<12;i++)bead(tail,paint,.067*S(i*.79),.041+.071*C(i*.79),-.113-i*.009,.028,.028,.036)}
 else if(pet){for(let j=0;j<8;j++)bead(tail,j===7?bone:paint,0,.085*j,-.06-.17*S(j*.42),.059,.118,.064,-.64*C(j*.42))}
 else{bead(tail,paint,0,-.31,-.175,.036,.66,.032,.064,0,0,1);bead(tail,ebony,0,-.661,-.197,.059,.168,.061,.08)}
 let hy=pig?.036:pet?.329:.293,hz=pig?.215:.344
 bead(head,paint,0,hy*.56,hz*.43,.187,.229,.339,-.61)
 bead(head,paint,0,hy,hz,.205,.249,.215)
 let mz=cat?.156:pig?.19:.265
 bead(head,cat?bone:paint,0,hy-.105,hz+.139,.143,.142,mz,-.04)
 bead(head,pig?0xd0666b:ebony,0,hy-.068,hz+.103+mz,.123,pig?.087:.073,.072)
 if(pig||cattle)for(let d of [-1,1])bead(head,pig?0x813538:0x110d0b,.054*d,hy-.063,hz+.162+mz,.023,.028,.016)
 if(goat)bead(head,0x53382b,0,hy-.273,hz+.183,.057,.138,.062,.21)
 if(!pig){
 bead(head,pet?scarlet:skyBlue,0,hy*.38,.126,.215,.061,.206,-.54,0,0,1)
 bead(head,brass,0,hy*.38-.179,.25,.071,.115,.071,.24,0,0,1)}
 for(let d of [-1,1]){
 bead(head,paint,d*.194,hy+.135,hz-.064,.086,.22,.061,-.23,0,-d*(pet?.46:1.18),2)
 bead(head,pig?0xa4524a:0x915244,d*.215,hy+.155,hz-.019,.042,.138,.022,-.23,0,-d*(pet?.46:1.18),2)
 bead(head,cat?0xb6cc55:ebony,d*.14,hy+.048,hz+.144,.037,.039,.037)
 bead(head,cat?ebony:bone,d*.145,hy+.057,hz+.175,.012,.013,.012)
 if(cattle||goat){let r=name==='Ox'?.508:.238
 bead(head,goat?ebony:bone,d*.191,hy+.147+r*.38,hz-.116,.071,r,.071,-.44,0,-d*.36,2)
 if(name==='Ox')bead(head,scarlet,d*.165,hy+.188,hz-.052,.077,.128,.074,-.44,0,-d*.36,1)}}
 }
 if(cattle||goat){for(let j=-5;j<=5;j++)bead(food,j%2?0x6eb336:0xb2cb32,j*.03,.001,0,.024,.23,.024,.87,0,-j*.27)}
 food.scale.setScalar(.00001)
 let realistic=null;
 if(cattle){
   // Discard the old sphere-based body but preserve the green fodder and existing interactions.
   const keep=parts.filter(([node])=>node.parent===food);
   parts.splice(0,parts.length,...keep);
   street.add(root);
   realistic=cattleModel.make(root,name,true);
   root.position.y=ridgeHeight(h,k)+.015;
 }
 pack.push({name,h,k,scale,root,hook,head,tail,legs,parts,height,food,feather,cattle,goat,id,heading,radius,goal:heading,phase:0,next:0,fed:-10,action:-10,alarm:-100,realistic})
 }
 spawn('Cow',14,-19.7,1.01,bone,-.53,.75)
 spawn('Ox',16.8,-22.65,1.17,0xe5dfd4,-.98,.78)
 spawn('Goat',11.6,-21,.69,0xb8845d,.59,.81)
 spawn('Goat',15.3,-23.6,.57,bone,1.03,.91)
 spawn('Dog',16.8,-18.85,.52,0xd28a48,-.97,.76)
 spawn('Pig',18.9,-20.56,.67,0xf6ad9b,-1.57,.78)
 spawn('Cat',12.05,-18.03,.285,0xd97c25,1.18,.57)
 spawn('Rooster',14,-17.85,.55,0xab420f,-.63,.55)
 spawn('Hen',15.4,-18,.434,0xead9bf,.74,.43)
 for(let j=0;j<4;j++)spawn('Chick',14.84+j*.25,-17.67+.17*S(j*2),.172,0xffdf66,j*.75,.166)
 spawn('Dog',70,-17.5,.52,0xd99558,-.64,.93)
 spawn('Cat',79,-18.63,.33,bone,1.3,.71)
 spawn('Rooster',77.5,-18.5,.52,0xb34716,1.36,.74)
 spawn('Hen',78,-18.12,.44,bone,-.83,.57)
 for(let j=0;j<3;j++)spawn('Chick',77.19+j*.27,-17.72,.167,0xffe675,j,.19)
 spawn('Dog',-2,5,.47,0x985832,-.63,.63)
// Audio credits for the normalized mono MP3 excerpts, licensed separately:
// Amada44, Barking of a dog 2.ogg https://commons.wikimedia.org/wiki/File:Barking_of_a_dog_2.ogg https://creativecommons.org/licenses/by-sa/3.0/
// Filo gèn', Rooster crowing.ogg https://commons.wikimedia.org/wiki/File:Rooster_crowing.ogg https://creativecommons.org/licenses/by-sa/4.0/
const clips={Dog:window.KHAssets["embedded-media/payload-011"],Rooster:window.KHAssets["embedded-media/payload-012"]},cache={}
let chosen=null,alarm=-100,wasMorning=false
async function call(a,v=1){
 let name=a.name,c=villageSounds.wake()
 if(!c||life-a.alarm<1.1)return
 a.alarm=life
 if(name==='Goat'&&window.kh32PlayCue?.('A01',{x:a.root.position.x,z:a.root.position.z,range:10},.88,.85))return;
 if(clips[name]){
 if(!cache[name])cache[name]=c.decodeAudioData(Uint8Array.from(atob(clips[name]),i=>i.charCodeAt(0)).buffer)
 let source=c.createBufferSource(),gain=c.createGain()
 source.buffer=await cache[name];source.playbackRate.value=.97+.07*S(life);gain.gain.value=.82*v;source.connect(gain).connect(villageSounds.bus);source.start();return}
 let [hz,top,len]=({Cow:[131,168,1.14],Ox:[91,113,1.24],Cat:[548,815,.7],Pig:[92,171,.23],Goat:[359,418,.7],Hen:[543,675,.12],Chick:[2400,3100,.116]})[name]
 for(let r of [1,2,3]){
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime
 o.type=a.feather?'sine':'triangle';o.frequency.value=hz*r;o.frequency.exponentialRampToValueAtTime(top*r,t+len*.3);o.frequency.exponentialRampToValueAtTime(hz*r*.71,t+len)
 g.gain.value=.0001;g.gain.linearRampToValueAtTime(.16*v/r,t+len*.14);g.gain.exponentialRampToValueAtTime(.001,t+len)
 o.connect(g).connect(villageSounds.bus);o.start();o.stop(t+len)}
}
function direct(a){if(a.cattle||a.goat){if(life-a.fed>8){a.fed=life;tone(826,.64,.07);if(a.goat)call(a,.65);message('हरा चारा • '+a.name);}else message(a.name+' • Eating');return;}if(a.name==='Dog'||a.name==='Cat'){a.presentUntil=life+2;call(a,.65);message('Pet • '+a.name);}else{call(a,.45);message(a.name+' • Village animal');}}
for(let a of pack){
 let p=a.root.position
 a.targetAction=action(()=>p.x,()=>p.z,Math.max(a.name==='Cow'?2.8:1.36,a.scale*2.15),()=>(a.cattle||a.goat)?'Feed • '+a.name:(a.name==='Dog'||a.name==='Cat')?'Pet • '+a.name:'Observe • '+a.name,()=>direct(a))}
destination('Animal yard',14.4,-15.93,.04,-.32)
tick(dt=>{
 let totals=[0,0,0]
 if(hour!==0)wasMorning=false
 for(let a of pack){
 if(a.v9Managed)continue;
 if(a.kh28Defeated)continue;
 let {root,head,hook,tail,legs,parts,scale,id,name}=a,p=root.position,dist=X(x-p.x,z-p.z),t=life+id*.61
 if(a.realistic)a.realistic.model.visible=flight?kh21NearAerial(p.x,p.y,p.z,75):dist<100||a===chosen;
 if(name==='Goat'&&dist>=5.5)a.kh32GoatNear=false;
 if(a!==chosen&&!flight&&dist>62)continue
 if(a!==chosen&&dist<18&&villageSounds.bus){
 if(hour===0&&name==='Rooster'&&(!wasMorning||life-alarm>63)){call(a,.57);wasMorning=true;alarm=life}
 if(name==='Dog'&&dist<5.3&&life-a.alarm>31)call(a,.4);
 if(name==='Goat'&&!flight){const near=dist<5.5;
  if(near&&!a.kh32GoatNear&&life-a.alarm>8&&window.kh32LocalAudioState?.().ids.includes('A01'))call(a,.5);
  a.kh32GoatNear=near;
 }}
 let fed=life-a.fed<3.7,walking=a.walking
 if(chosen!==a&&!fed&&life>(a.presentUntil||-1)){
 if(life>a.next){a.next=life+2.66+2.2*Math.random();a.targetX=a.h+(Math.random()-.5)*a.radius*2;a.targetZ=a.k+(Math.random()-.5)*a.radius*2}
 let dx=a.targetX-p.x,dz=a.targetZ-p.z,r=X(dx,dz)
 walking=r>.08&&a.next-life>1.53
 let angle=walking?Math.atan2(dx,dz):dist<3?Math.atan2(x-p.x,z-p.z):a.heading,diff=angle-root.rotation.y
 root.rotation.y+=Math.atan2(S(diff),C(diff))*Math.min(1,dt*3.4)
 let len=dt*(.164+.34*scale),nx=p.x+len*S(angle),nz=p.z+len*C(angle)
 if(walking&&clearAt(nx,nz,.18,null)&&!pack.some(q=>a!==q&&X(nx-q.root.position.x,nz-q.root.position.z)<(a.scale+q.scale)*.43)){p.x=nx;p.z=nz}else walking=false}
 if(walking)a.phase+=dt*(chosen===a?11:6.4)
 let step=walking?S(a.phase):0,peck=a.feather&&!walking?Math.pow(Math.max(0,S(t*4)),3):0
 legs.forEach((l,n)=>l.rotation.x=(n===0||n===3?1:-1)*.47*step)
 hook.position.y=a.height+.025*Math.abs(step)-peck*.025
 hook.rotation.x=0
 head.position.y=a.feather?.05-.183*peck:fed?-.376:.09;head.position.z=a.feather?.205:fed?.73:.51;head.rotation.x=peck*1.87+(fed?1.94+.14*S(t*8):.095*S(t*2.44))-(life-a.alarm<1?.23:0)
 head.rotation.y=.18*S(t*1.76);tail.rotation.z=S(t*(name==='Dog'?10:3.2))*.34
 a.food.scale.setScalar(fed?1-(life-a.fed)*.19:.00001)
 if(a.realistic){
   root.position.y=ridgeHeight(p.x,p.z)+.014;
   a.realistic.animate(t,a.phase,walking,fed,dt);
 }
 root.updateMatrixWorld(true)
 for(let [node,c,type] of parts){let m=heaps[type],i=totals[type]++;m.setMatrixAt(i,node.matrixWorld);m.setColorAt(i,c)}
 }
 heaps.forEach((m,i)=>{m.count=totals[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
})
for(let a of pack)if(!companions.has(a.name))companions.set(a.name,a)
v9Pack=pack;v9Call=call;return pack
})()
}

;
{
 destination('फळ बाजार · Market',8.15,-6.41,.34,-.19)
 destination('Kaka Chai · Radio',-1.93,2.43,PI/2,-.21)
 destination('बरगद · Swing',-45.32,-5.63,.13,.17)
 destination('Scarecrow',47,-24,0,.01)
 destination('Cow · चारा',15.4,-19.1,1.15,-.38)
 destination('Dog · कुत्रा',17.7,-18.45,1.15,-.48)
 destination('Classroom',-76,41.21,0,-.08)
 destination('Rooster · कोंबडा',14.9,-17.45,1.15,-.54)
 const swing=group(street,-45.62,5.185,-9)
 for(let s of [-1,1]){
 cyl(swing,0xc39664,.52*s,-2.29,0,.027,.026,4.58)
 for(let j=0;j<3;j++)mesh(swing,new T.TorusGeometry(.054,.019,6,12),0x654427,.52*s,-4.46+j*.047,0,PI*.5,0)}
 box(swing,0x874321,0,-4.56,0,1.27,.105,.54)
 let rocking=false,amplitude=.34,angle=0,swingTime=0
 action(-45.62,-9,3.68,'झूला  ·  Sit on swing',()=>{
 rocking=true;swingTime=0;amplitude=.24
 pilot({name:'बरगद का झूला',help:'W Pump higher　 S Slow　 Drag Look　 E Get off',update(dt){
 swingTime+=dt
 amplitude=clamp(amplitude+dt*(keys.KeyW?.354:keys.KeyS?-.45:.018),.12,1.14)
 angle=Math.sin(swingTime*1.49)*amplitude
 camera.position.set(-45.62,5.185-3.54*Math.cos(angle),-9+3.54*Math.sin(angle))
 camera.rotation.set(pitch+.46*angle,yaw,0,'YXZ')
 },exit(){rocking=false}});yaw=PI;pitch=-.26})
 tick(dt=>{if(!rocking)angle*=Math.exp(-dt*2.5);swing.rotation.x=-angle})
 // Original melody on a brass-reed lead with drone, bass and wooden percussion.
 const station=[0,4,7,9,7,4,2,-1, 0,2,4,7,4,2,0,-1, 7,9,12,14,12,9,7,4, 2,4,7,2,0,-1,0,-1]
 let radioOn=true,noteIndex=0,next=0,windGain,filter
 action(-3.84,2.46,2.88,()=>radioOn?'Radio · Switch off':'Radio · Switch on',()=>{radioOn=!radioOn;message(radioOn?'खाकटा रेडियो • गाँव की धुन':'Radio off');next=life})
 tick(dt=>{
 if(!villageSounds.bus)return
 const c=villageSounds.wake()
 if(!windGain&&c){
 const hiss=c.createBufferSource();hiss.buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate)
 let a=hiss.buffer.getChannelData(0);for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
 filter=c.createBiquadFilter();filter.type='bandpass';filter.Q.value=.65
 windGain=c.createGain();windGain.gain.value=0;hiss.loop=true;hiss.connect(filter).connect(windGain).connect(villageSounds.bus);hiss.start()}
 if(windGain){let gust=.52+.4*Math.sin(.71*life)+.08*Math.sin(life*1.4)
 windGain.gain.setTargetAtTime((flight?.12:.045)*gust**2,c.currentTime,.12)
 filter.frequency.setTargetAtTime(470+gust*1150,c.currentTime,.18)}
 let v=Math.max(0,1-Math.hypot(x+3.84,z-2.46)/10)
 if(!flight&&radioOn&&v>0&&life>=next){
 next=life+.264
 let k=noteIndex++%station.length,m=station[k],hz=294*2**(m/12)
 if(m>=0){tone(hz,.46,.09*v,'triangle');tone(hz*2.003,.3,.014*v,'sine',.03)}
 if(k%4===0)tone(k%8?110:147,.86,.057*v)
 if(k%2===0)tone(k%4?217:85,.109,.092*v,'triangle')
 }})
 // Neighbours browse, pay, carry fruit away and return.
 let purchase=0
 for(let [a,b,produce] of [[7,-9.25,'आंबे'],[11,-10,'भाजी'],[-7,-9.25,'संत्री']]){
 action(a,b,3.5,()=>produce+' खरीदें · Basket '+purchase,()=>{
 purchase++;message(produce+' मिल गए  •  Basket × '+purchase);tone(1190,.28);tone(1730,.41,.065,'sine',.11)})
 let customer=folk.find(o=>Math.abs(o.home[0]-a)<.1&&Math.abs(o.home[1]-b)<1.28)
 if(!customer)continue
 customer.angle=PI;customer.root.rotation.y=PI;customer.home=[a,b+1.18];customer.root.position.set(a,.013,b+1.18)
 customer.line='ताज़े फल और सब्ज़ियाँ यहीं मिलती हैं।'
 person(a-.26,b-1,0,null,null,'आज की ताज़ी फसल ले जाइए।')
 const vendor=folk.at(-1),fruit=group(street),coin=group(street)
 for(let j=-1;j<2;j++)ell(fruit,j?0xffa21c:0xb4bf3c,j*.096,0,.017*j,.067,.076,.075)
 cyl(coin,0xffcc65,0,0,0,.053,.053,.014,14,PI/2)
 tick(dt=>{
 let t=(life+Math.abs(a)+b*4+64)%13,move=clamp((t-4)/3,0,1)-clamp((t-9)/3,0,1),pass=clamp((t-1.5)/1.46,0,1)
 customer.home=[a+.58*move,b+1.18+2.67*move];customer.angle=t>4&&t<9?0:PI
 vendor.phase=t;vendor.angle=0
 coin.visible=t>.6&&t<2.19;coin.position.set(a+.23,1.33,b+.72-1.54*clamp((t-.6)/1.54,0,1))
 fruit.visible=t>1.45&&t<9
 if(pass<1)fruit.position.set(a-.24,1.29+.16*Math.sin(pass*PI),b-.73+1.61*pass)
 else fruit.position.set(customer.root.position.x-.22,1.14+.025*Math.sin(6*t),customer.root.position.z+(t>4?.17:-.18))
 let reach=t>.53&&t<3.54
 customer.deal=reach;vendor.deal=reach})
 }
}

{
 destination('Auto stand',-11.27,127.99,.263,.026)
 person(-14.61,123.7,.763,null,null,'गावात जायचंय? चला, चौकापर्यंत सोडतो.')
 person(-10.93,123.54,-.834,null,null,'गावात जाण्यासाठी इथे रिक्षा मिळतात.')
 person(-18.77,122.99,1.587,-15.44,122.99)
 person(7.6,122.73,1.57,13.87,123.31)
 person(6.85,114.94,1.57,15.25,114.94)
 action(-13,123.21,5.37,'Auto • Shivaji Maharaj Chowk',()=>{tone(391,.178,.052,'triangle');tone(466,.159,.051,'triangle',.19);travel(stops[0]);message('शिवाजी महाराज चौक  •  Khakata')})
}
{
 // Instanced canopies, fruit and sugarcane. A picked tree refills after 45 seconds.
 const plots=[],C=Math.cos,S=Math.sin,M=new T.Object3D(),hide=new T.Matrix4().makeScale(0,0,0)
 let seed=93173
 const rnd=()=>((seed=1664525*seed+1013904223>>>0)/4294967296)
 const foliage=new T.MeshLambertMaterial({side:T.DoubleSide})
 const shapes=[new T.IcosahedronGeometry(1,0),new T.CylinderGeometry(.61,1,1,6),new T.OctahedronGeometry(1,0),new T.IcosahedronGeometry(1,1),new T.CylinderGeometry(1,1,1,5)]
 const pools=shapes.map(()=>[])
 function shape(k,c,a,h,b,w,l,d,rx=0,ry=0,rz=0){
 M.position.set(a,h,b);M.scale.set(w,l,d);M.rotation.set(rx,ry,rz,'YXZ');M.updateMatrix()
 return pools[k].push([M.matrix.clone(),c])-1}
 const colors=[0xffaf13,0xff7518,0xffd02a,0xb2d845,0xec2d21,0xabb449],names=['Mango','Orange','Banana','Guava','Pomegranate','Sugarcane']
 let harvest=0
 for(let i=0;i<6;i++){
 let cx=i%2?164:124,cz=-46-28*Math.floor(i/2)
 let plot={i,cx,cz,nodes:[]};plots.push(plot)
 if(i===5){
 for(let row=0;row<9;row++)for(let g=0;g<7;g++){
 const a=cx-12+row*3,b=cz-9+g*3,n={a,b,parts:[],ready:0}
 plot.nodes.push(n)
 for(let j=0;j<12;j++){
 let x0=a+(rnd()-.5)*1.55,z0=b+(rnd()-.5)*2.94,h=1.86+rnd()*.871
 n.parts.push([4,shape(4,j%3?0xadb53d:0x90a537,x0,h/2,z0,.043,h,.043)])
 for(let s of [1,-1])n.parts.push([2,shape(2,j%2?0x779c21:0x93b338,x0+s*.186,h,z0,.085,.806,.026,0,j*.44,s*.616)])
 }}
 continue}
 for(let row=-12;row<=12;row+=6)for(let g=-9;g<=9;g+=6){
 let a=cx+row,b=cz+g,n={a,b,parts:[],ready:0}
 plot.nodes.push(n)
 let h=1.92+.36*rnd(),banana=i===2
 if(banana)shape(1,0x8da34e,a,h/2,b,.188,h,.188);else v8TreeSlots.push([a,b,h+2.16,"orchard"])
 shape(0,0x755126,a,.053,b,1.77,.017,1.67)
 
 for(let j=0;j<9;j++){
 let t=j*2.39996+g,r=1.18+rnd()*.25,x0=a+S(t)*r,z0=b+C(t)*r
 if(banana){
 shape(2,j%3?0x4d9c32:0x93ba34,x0,h+.36+rnd()*.46,z0,.409,.103,1.63,j%2?.23:-.19,t)
 shape(2,0x528627,a+.5*S(t),h+.63,b+.5*C(t),.26,1.01,.057,.62,t)}
 else{
 rnd();rnd(); /* preserve original random sequence for fruit distribution */}
 for(let p=0;p<(banana?4:3);p++){
 let u=t+p*.09,r1=banana?.46:1.62+rnd()*.36
 let xx=a+S(u)*r1,zz=b+C(u)*r1,y=h-(banana?.32+p*.149:rnd()*.337)
 let w=banana?.061:i===1?.123:.107
 n.parts.push([3,shape(3,colors[i],xx,y,zz,w,i===0?.163:banana?.166:.122,w,.31,t,p*.13)])
 shape(2,0x4f8e1d,xx,y+.17,zz,.063,.147,.025,.61,t,.082)}}
 }}
 let batches=pools.map((pool,i)=>{
 let fm=foliage;if(i===0||i===2){fm=foliage.clone();fm.onBeforeCompile=shader=>{shader.uniforms.windTime=atmosphere.t;shader.vertexShader="uniform float windTime;\n"+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\n transformed.x += sin(windTime*1.7 + instanceMatrix[3].x*.17 + instanceMatrix[3].z*.11)*.055*position.y; ");};fm.customProgramCacheKey=()=>"orchardWind";}let batch=new T.InstancedMesh(shapes[i],fm,pool.length)
 for(let j=0;j<pool.length;j++){batch.setMatrixAt(j,pool[j][0]);batch.setColorAt(j,new T.Color(pool[j][1]))}
 batch.computeBoundingSphere();street.add(batch);return batch})
 function show(n,enabled){for(let [g,j] of n.parts){let q=batches[g];q.setMatrixAt(j,enabled?pools[g][j][0]:hide);q.instanceMatrix.needsUpdate=true}}
 for(let p of plots){
 p.near=p.nodes[0]
 action(()=>p.near.a,()=>p.near.b,p.i===5?2.66:3.44,()=>p.near.ready?'Regrowing · '+Math.ceil(Math.max(0,p.near.ready-life))+' s':'Harvest '+names[p.i]+' · Basket '+harvest,()=>{
 let n=p.near;if(n.ready)return
 n.ready=life+45;show(n,false);harvest++;message(names[p.i]+'  •  Harvested  +1     /     Basket '+harvest)
 tone(641,.24,.079);tone(854,.29,.07,'triangle',.104)})
 }
 const help=['पके हुए आम तोड़ने के लिए F दबाइए।','हमारी संतरों की बाग यहाँ है।','केळीची बाग बघा!','ये अमरूद अभी पके हैं।','झाडावरची डाळिंबं बघा.','ताज़ा गन्ने का रस लीजिए।']
 const crew=[]
 for(let p of plots){
 let a=p.cx+(p.i%2?-10.85:10.85)
 person(a,p.cz+9,PI,a,p.cz-9,help[p.i]);let worker=folk.at(-1);worker.name=['भाऊ','मीरा','प्रकाश','सविता','शंकर','गणेश'][p.i];crew.push(worker)}
 person(116,-25.88,0,null,null,'Gawarguru Farms • आंबे, संत्री आणि डाळिंब इथे मिळतील!')
 person(141,-28.38,1.02,136,-33,'आम, संतरे और गन्ना! F दबाकर फसल चुनिए।')
 tick(()=>{
 for(let p of plots){
 let nearest=Infinity
 for(let n of p.nodes){if(n.ready&&life>=n.ready){n.ready=0;show(n,true)}
 let d=(n.a-x)**2+(n.b-z)**2;if(d<nearest){nearest=d;p.near=n}}}
 for(let n of crew){n.deal=n.pause>life;n.torso.rotation.x=n.deal?.18+.12*Math.sin(life*5):0}
 })
 destination('Gawarguru Farms',144,-19,0,.127)
 destination('Mango orchard',139.1,-36.25,1.33,.091)
 destination('Sugarcane',150.7,-91.74,-.78,-.1)
}

for(let stop of hillStops)destination(...stop)
destination('Orchard lane',120,2,0,0)
destination('South hamlet',2,97,0,.076)
for(let [a,b,c,d] of [[2,40,1,23],[-26,41,-31,25],[58,35,58,20],[92,-46,92,-31],[106,-14,119,-10],[-71,48,-63,51],[24,48,35,49],[-80,15,-90,7],[98,-52,97,-68],[6,94,2,106],[-22,87,-15,92],[39,11,49,12]])person(a,b,0,c,d)
action(-168,-71.6,4.2,'महादेव • घंटी',()=>{for(let f of [425,855,1310,1748])tone(f,4.8,52/f);message('हर हर महादेव')})

// Mint free 3D model collection (CC0 1.0); each original asset page is
// https://mint.gg/free-3d-models/<slug>. Full textured geometry is embedded.
// Models are authored static poses. Existing articulated villagers still roam.
await stage('KHAKATA  /  Loading realistic villagers and market assets');
const mintPack={"indian-old-man-in-dhoti":window.KHAssets["village-npcs/indian-old-man-in-dhoti"],"indian-old-woman-in-sari":window.KHAssets["village-npcs/indian-old-woman-in-sari"],"indian-sadhu-holy-man":window.KHAssets["village-npcs/indian-sadhu-holy-man"],"indian-street-food-cart":window.KHAssets["village-npcs/indian-street-food-cart"],"indian-tea-seller":window.KHAssets["village-npcs/indian-tea-seller"],"indian-tea-stall":window.KHAssets["village-npcs/indian-tea-stall"],"indian-village-woman":window.KHAssets["village-npcs/indian-village-woman"],"indian-yogi-meditating":window.KHAssets["village-npcs/indian-yogi-meditating"],"realistic-young-indian-man":window.KHAssets["village-npcs/realistic-young-indian-man"],"realistic-young-indian-woman":window.KHAssets["village-npcs/realistic-young-indian-woman"]};
const mintTemplates=new Map(),mintInstances=[];
const mintDecode=(s,Type)=>{const b=atob(s),v=new Uint8Array(b.length);for(let i=0;i<b.length;i++)v[i]=b.charCodeAt(i);return new Type(v.buffer)};
const mintLoad=async(url,srgb)=>{const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t};
await Promise.all(Object.entries(mintPack).map(async ([id,a])=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(mintDecode(a.p,Float32Array),3));
 // Convert packed normals and UVs to floats for broad WebGL shader compatibility.
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(mintDecode(a.n,Int16Array),v=>v/32767),3));
 g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(mintDecode(a.uv,Uint16Array),v=>v/65535),2));
 g.setIndex(new T.BufferAttribute(mintDecode(a.i,Uint16Array),1));
 g.computeBoundingBox();g.computeBoundingSphere();
 const [map,orm,normal]=await Promise.all([mintLoad(a.color,true),mintLoad(a.orm,false),mintLoad(a.normal,false)]);
 const prop=id.endsWith('cart')||id.endsWith('stall');
 const material=new T.MeshStandardMaterial({map,roughnessMap:orm,roughness:1,metalnessMap:orm,metalness:prop?.55:0,normalMap:normal,normalScale:new T.Vector2(.68,.68),envMapIntensity:.35,color:0xf2ede5});
 mintTemplates.set(id,{g,material,size:a.size});
 // Asset payload has already been decoded and uploaded on demand, release its base64 strings.
 delete mintPack[id];
}));
const mintShadow=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),grad=c.createRadialGradient(64,64,11,64,64,62);
 grad.addColorStop(0,'rgba(26,22,16,.48)');grad.addColorStop(.55,'rgba(26,22,16,.25)');grad.addColorStop(1,'rgba(26,22,16,0)');c.fillStyle=grad;c.fillRect(0,0,128,128);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
})();
function mintReplace(a,b){
 const p=folk.find(q=>Math.hypot(q.root.position.x-a,q.root.position.z-b)<.09);
 if(p)p.mintReplacement=true;
}
function mintAdd(id,name,line,height,x,z,angle=0,lift=0,prop=false){
 const t=mintTemplates.get(id),s=height/t.size[1],w=t.size[0]*s,d=t.size[2]*s;
 const root=group(street,x,ridgeHeight(x,z)+lift+.012,z);root.rotation.y=angle;
 const model=new T.Mesh(t.g,t.material);model.scale.setScalar(s);model.castShadow=true;model.receiveShadow=true;root.add(model);
 const shade=new T.Mesh(new T.PlaneGeometry(w+.26,d+.34),mintShadow);shade.rotation.x=-PI/2;shade.position.y=-.002;root.add(shade);
 let width=Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*d,depth=Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*d;
 block(x,z,prop?width:Math.max(.34,width*.68),prop?depth:Math.max(.31,depth*.7));
 let n={id,name,line,root,angle,model,prop,height,foot:[width,depth],collision:blocks.at(-1)};mintInstances.push(n);
 if(!prop)mintPeople.push(n);
 return n;
}
function mintPick(id,h,angle,positions,extra=.10){
 const t=mintTemplates.get(id),s=h/t.size[1],w=(Math.abs(Math.cos(angle))*t.size[0]+Math.abs(Math.sin(angle))*t.size[2])*s*.5,d=(Math.abs(Math.sin(angle))*t.size[0]+Math.abs(Math.cos(angle))*t.size[2])*s*.5;
 const ok=([a,b])=>clearAt(a,b,.11,null)&&!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+w+extra&&Math.abs(b-Z)<D+d+extra)&&!folk.some(p=>!p.mintReplacement&&Math.abs(a-p.root.position.x)<w+.3&&Math.abs(b-p.root.position.z)<d+.3);
 const pick=positions.find(ok);
 if(pick)return pick;
 // Search a short distance around the preferred roadside position, never inside a building.
 const [a,b]=positions[0];for(let r=.6;r<5;r+=.6)for(let j=0;j<12;j++){const q=[a+Math.cos(j*PI/6)*r,b+Math.sin(j*PI/6)*r];if(ok(q))return q}
 console.warn('Mint placement fallback',id,a,b);return positions[0];
}
function mintAt(id,name,line,h,angle,positions,prop=false){
 const [a,b]=mintPick(id,h,angle,positions);return mintAdd(id,name,line,h,a,b,angle,0,prop)
}
// Village Life — the previous textured Mint meshes now have procedural walk cycles,
// real destinations, timed daily itineraries and an obstacle-aware path planner.
const SMath=Math.sin,CMath=Math.cos;
const clip01=v=>Math.max(0,Math.min(1,v)),blend=(a,b,t)=>a+(b-a)*t,
 smooth=(a,b,v)=>{let t=clip01((v-a)/(b-a));return t*t*(3-2*t)};
function groundFor(u,v){let h=ridgeHeight(u,v);
 if(Math.abs(u)<9.48&&v<=-105.035&&v>=-107.9){let step=Math.max(0,Math.min(5,Math.floor((-105.035-v)/.42)));h=Math.max(h,.655-step*.095)}
 return h;
}
function sphereLife(p,m,x,y,z,rx,ry,rz){const g=mesh(p,new T.IcosahedronGeometry(1,2),m,x,y,z);g.scale.set(rx,ry,rz);return g}
const groveLeaves=(()=>{let cv=document.createElement('canvas');cv.width=cv.height=256;let c=cv.getContext('2d');for(let j=0;j<175;j++){let a=j*2.399963,r=115*Math.sqrt((j+1)/175),x=128+r*CMath(a),y=128+r*.73*SMath(a);c.save();c.translate(x,y);c.rotate(a);c.fillStyle=['#37582c','#496b35','#5c7c3c','#789446'][j%4];c.beginPath();c.ellipse(0,0,9,4.8,0,0,PI*2);c.fill();c.restore()}let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:m,side:T.DoubleSide,alphaTest:.36})})();
function groveTree(x,z,scale=1,seed=0){
 const r=group(street,x,ridgeHeight(x,z),z);r.scale.setScalar(scale);
 const bark=finish('wood',0x66503b),dark=finish('wood',0x4d3929),leafs=[0x2e542b,0x426933,0x527a3b,0x648540];
 cyl(r,bark,0,1.8,0,.30,.61,3.6,12);cyl(r,dark,0,.35,0,.46,.76,.70,11);
 for(let i=0;i<8;i++){const a=i*PI*.25+seed,c=CMath(a),s=SMath(a),end=[3.0*c,3.9+.4*SMath(i*2),2.3*s];
  rod3(r,bark,0,2.4,0,end[0],end[1],end[2],.18);
  rod3(r,dark,.22*c,.34,.22*s,1.36*c,.025,1.36*s,.09);
  for(let j=0;j<4;j++){let aa=a+(j-1.5)*.37,u=end[0]+.78*CMath(aa),v=end[2]+.8*SMath(aa),y=end[1]+.9+SMath(i+j)*.38;
   rod3(r,bark,end[0],end[1],end[2],u,y,v,.067);
   sphereLife(r,leafs[(i+j)%4],u,y+.35,v,1.38+.26*SMath(i+j*2),.82+.16*CMath(i*j),1.39);
   let c2=group(r,u,y-.14,v);for(let k=0;k<4;k++){let a2=k*1.57+i;let q=mesh(c2,new T.PlaneGeometry(2.5,1.55),groveLeaves,0,0,0,.19*SMath(k),a2,.15*CMath(k));}
  }
  for(let j=0;j<3;j++){let u=end[0]+.11*j,v=end[2]+.13*j,h=1.2+.63*j;rod3(r,bark,u,end[1]+.1,v,u+.08,h,v+.06,.031)}
 }
 r.clear();v8TreeSlots.push([x,z,6.15*scale,"grove"]);block(x,z,1.35*scale,1.35*scale);return r;
}
function ashramHut(x,z){
 const p=group(street,x,ridgeHeight(x,z),z),mudwall=finish('mortar',0xb68b53),wood=finish('wood',0x704322);
 box(p,finish('block',0x88806a),0,.14,0,4.7,.28,3.8);
 box(p,mudwall,0,1.24,-.18,4.05,2.15,3.06);box(p,0x1b1a11,0,1.2,1.38,1.10,1.75,.043);
 for(let j of [-1,1]){box(p,0x2a261b,j*1.35,1.45,1.40,.63,.65,.052);for(let t=-2;t<=2;t++)box(p,wood,j*1.35+t*.103,1.45,1.45,.025,.67,.052)}
 for(let j of [-1,1]){const roof=group(p,0,2.79,j*.93);roof.rotation.x=j*.36;
  box(roof,0x8e7040,0,0,0,4.72,.16,2.05);
  for(let k=0;k<47;k++)cyl(roof,k%3===0?0x987f46:0xa48a52,-2.3+k*.10,.11,0,.031,.041,2.08,5,PI/2);
 }
 for(let a of [-1,1])cyl(p,wood,a*1.92,1.3,1.9,.055,.08,2.6,7);
 banner(p,'साधूंची कुटी',0,2.27,1.49,1.82,.32,'#79502b','#fff0bc');
 cyl(p,0x9a5732,1.4,.49,2.04,.22,.27,.46,12);cyl(p,0x6c4428,1.4,.75,2.04,.12,.23,.07,12);
 block(x,z,4.35,3.4);return p;
}
// A wooded sacred precinct in place of the adjoining residential houses.
const mainTree=groveTree(-39.1,-60.9,1.06,0.4);
ashramHut(-43.2,-65.4);
groveTree(-23.8,-61.5,.60,1.3);groveTree(-28.7,-68.9,.65,2.2);
for(let i=0;i<15;i++){let a=i*2.399,r=5.4+(i%4)*1.05,u=-39+r*CMath(a),v=-62+r*.64*SMath(a);
 if(Math.hypot(u+31,v+60)<5.8||roadNear(u,v,.25))continue;
 sphereLife(street,[0x416132,0x577440,0x6b853f][i%3],u,.27,v,.55+(i%3)*.14,.29,.52)}
// Summit tree and the second meditation spot.
groveTree(-162.4,-73.3,.55,1.15);
function matCircle(x,z,rad,c){const h=groundFor(x,z),m=mesh(street,new T.CircleGeometry(rad,36),new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),x,h+.023,z,-PI/2);return m}
matCircle(-38.7,-58.7,.80,0x9e6c3a);matCircle(-162.3,-71.25,.67,0x93733e);
// Standing models from the earlier version are replaced by animated versions.
mintReplace(-30,-53.42);mintReplace(-29.32,-54.3);
const oldMan=mintAt('indian-old-man-in-dhoti','आजोबा','गणपतीचे दर्शन करून घरी चाललो आहे.',1.67,.3,[[-33.9,-52.05],[-33.6,-51.7],[-34.1,-51.15]]);
const oldWoman=mintAt('indian-old-woman-in-sari','आजी','गणपती बाप्पा मोरया! देवाचे दर्शन घेऊन घरी जाते.',1.54,.08,[[-32.5,-51.85],[-32.7,-51.3],[-32.8,-51.3]]);
const templeYogi=mintAdd('indian-yogi-meditating','तपस्वी योगी','बरगदाखाली ध्यान करत आहे.',1.04,-38.7,-58.7,.22,0,false);
const hillSadhu=mintAt('indian-sadhu-holy-man','महादेवाचे साधू','हर हर महादेव! डोंगरावर स्वागत आहे.',1.74,.2,[[-170.8,-70.5],[-171.1,-69.6],[-166,-70]]);
const hillYogi=mintAdd('indian-yogi-meditating','डोंगरावरील योगी','शांतता आणि ध्यान.',1.04,-162.3,-71.25,0,0,false);
const wandering=mintAt('indian-sadhu-holy-man','भिक्षा मागणारे साधू','ॐ नमः शिवाय. भिक्षा देही.',1.74,0,[[-5.4,5.4],[-4.8,6.0],[-5.1,8.8]]);
const waterWoman=mintAt('indian-village-woman','पाणी भरणारी महिला','नदीतून पाणी भरून घरी नेते.',1.62,-.35,[[3,-103.8],[3.45,-103.55],[4.55,-103.35]]);
const ghatYogi=mintAt('indian-yogi-meditating','घाटावरील योगी','नदीकाठी ध्यान करत आहे.',1.04,.3,[[-3.35,-103.8],[-3.8,-103.75],[-5.15,-103.65]]);
mintReplace(7,-8.19);mintReplace(-7,-8.19);
const buyerMan=mintAt('realistic-young-indian-man','राहुल','फळे घेऊन घरी जात आहे.',1.77,.5,[[7.2,-7.65],[8.7,-7.3],[9.2,-6.9]]);
const buyerWoman=mintAt('realistic-young-indian-woman','स्नेहा','भाजी व फळे घेऊन घरी जाते.',1.65,-.50,[[9.9,-8.15],[10.55,-7.45],[8.9,-5.9]]);
const farmWoman=mintAt('realistic-young-indian-woman','सविता · Gawarguru Farms','शेतातली फळे घेऊन गणेश मंदिराजवळ घरी जाते.',1.64,0,[[144,-31],[144,-28.1],[143.2,-32]]);
const foodCart=mintAt('indian-street-food-cart','खाऊची गाडी','',2.32,0,[[10.4,-5.2],[12.4,-6.1],[7.5,-4.4],[-8.2,-6.2]],true);
mintReplace(-3.55,.17);
const chaiStall=mintAt('indian-tea-stall','चहाची टपरी','',2.46,PI/2,[[-5.9,3.6],[-6.2,.6],[-5.55,5.15],[-7.2,3.25],[-6.5,-2.1]],true);
const sx=chaiStall.root.position.x,sz=chaiStall.root.position.z;
const teaSeller=mintAt('indian-tea-seller','चहावाले काका','गरमागरम चहा तयार आहे! या, चहा घ्या.',1.70,PI/2,[[sx+1.6,sz-.65],[sx+1.6,sz+.65],[sx+1.45,sz+1.6],[sx+2,sz-1.3]]);
// Holding a cup and actually lifting it to the mouth with the old articulated arm rig.
function teaCup(p,scale=1){
 const q=group(p);q.scale.setScalar(scale);cyl(q,0xdac3a0,0,.047,0,.045,.034,.09,12);
 cyl(q,0x694027,0,.092,0,.039,.039,.007,12);
 const g=mesh(q,new T.TorusGeometry(.027,.008,7,12),0xdac3a0,.051,.049,0,0,PI/2);return q;
}
function chaiCustomer(a,b,angle,i){
 if(!clearAt(a,b,.29,null))return false;
 person(a,b,angle,null,null,'काकांचा चहा मस्त आहे!');let p=folk.at(-1);p.name=i?'विलास':'गणेश';p.tea=true;p.teaOffset=i*2.8;p.cup=teaCup(street,1.1);return true;
}
let teaCount=0;
for(let [a,b,angle] of [[sx+2.05,sz-1.55,1.4],[sx+1.8,sz+1.9,1.9],[sx+2.55,sz+1.35,-1.5],[sx+2.35,sz-1.7,1.5],[sx+.8,sz+1.9,1.1]])if(teaCount<2&&chaiCustomer(a,b,angle,teaCount))teaCount++;
const chaiTable=group(street,sx+.4,.0,sz+1.55);
if(clearAt(sx+.4,sz+1.55,.20,null)){
 box(chaiTable,timber,0,.71,0,.58,.06,.69);for(let a of [-1,1])for(let b of [-1,1])box(chaiTable,timber,a*.23,.35,b*.26,.052,.7,.052);
 for(let a of [-.16,.13]){const q=teaCup(chaiTable,1.2);q.position.set(a,.75,.07)}
 cyl(chaiTable,0x7e7770,0,.767,-.17,.173,.17,.015,18);block(sx+.4,sz+1.55,.6,.7);
}
const steam=[];
for(let i=0;i<5;i++){const m=new T.MeshBasicMaterial({color:0xf7f5e9,transparent:true,opacity:0,depthWrite:false});const q=sphereLife(street,m,0,0,0,.035,.065,.035);steam.push(q)}
// Original roadwork marker: handmade game asset; the linked Free3D original restricts redistribution.
const workX=-43,workZ=-30.6;
const roadWorkInfo={position:[workX,workZ],blocked:true,marker:'Original road worker and STOP sign',customers:teaCount};
const work=group(street,workX,groundFor(workX,workZ),workZ);work.rotation.y=PI/2;
// Orange-black striped barricade, cones, broken road stones and gravel mound.
const warning=0xe8a323,black=0x272827,steel=finish('metal',0x5a615f);
for(let s of [-1,1]){box(work,steel,s*1.96,.51,0,.095,1.025,.095);box(work,black,s*1.96,.07,0,.45,.13,.57)}
box(work,warning,0,.84,0,4.26,.36,.12);
for(let k=0;k<9;k++){let u=-1.94+k*.485;
 box(work,black,u,.84,.07,.22,.35,.018,0,0,-.42);box(work,black,u,.84,-.07,.22,.35,.018,0,0,.42)}
for(let a of [-2.3,2.3,-1.62,1.62])for(let b of [-.67,.67]){
 box(work,black,a,.035,b,.36,.07,.36);cyl(work,0xf86b20,a,.26,b,.045,.17,.46,12);cyl(work,0xfff2d9,a,.23,b,.104,.134,.08,12)
}
for(let j=0;j<27;j++){let a=(j*2.399),u=SMath(a)*(1.95+(j%3)*.4),v=-.55-CMath(a)*.44;
 sphereLife(work,[0xa69a85,0x857c70,0x6c635c,0x90806c][j%4],u,.12+(j%3)*.08,v,.21+(j%5)*.065,.14+(j%3)*.09,.28+(j%4)*.07)}
box(work,0x73491d,0,.036,-1.3,3.71,.045,1.68);
for(let signSide of [-1,1]){
 const sign=group(work,0,0,signSide*1.15);sign.rotation.y=signSide===1?0:PI;
 for(let a of [-.65,.65])box(sign,steel,a,.72,0,.05,1.44,.05);
 box(sign,0x4a3324,0,1.39,0,1.71,.63,.054);
 banner(sign,'रस्ता बंद • WORK',0,1.39,.034,1.65,.58,'#f5b92b','#382313')
}
// Real collision spans the secondary lane; adjacent main streets remain available as detours.
block(workX,workZ,2.3,5.4);
const roadWorker=mintAt('realistic-young-indian-man','रस्ता कामगार','पुढे रस्त्याचे काम चालू आहे. दुसऱ्या रस्त्याने जा.',1.76,PI/2,[[-41.0,-29.15],[-40.9,-32.0],[-40.25,-28.5]]);
const rw=roadWorker.root;
cyl(rw,0xffba2b,0,1.69,0,.145,.16,.06,20);
sphereLife(rw,0xffbf2b,0,1.735,0,.134,.075,.13);
box(rw,0xf1a025,0,1.13,.091,.34,.37,.045);box(rw,0xf1a025,0,1.13,-.09,.34,.37,.048);
for(let a of [-.11,.11])box(rw,0xfff2c1,a,1.13,.118,.047,.37,.021);
box(rw,0xfff2c1,0,1.1,.122,.33,.045,.021);
rod3(rw,steel,.43,.025,.15,.43,1.35,.15,.025);
const marker=group(rw,.43,1.39,.15);cyl(marker,0xb21c19,0,0,0,.246,.246,.045,8,PI/2);banner(marker,'STOP',0,0,.025,.39,.25,'#af191c','#ffffff');
iconTypes.push('shop');destination('Road work · रस्ता बंद',-38.25,-30.6,PI/2,-.065);
action(-40,-30.6,2.5,'रस्ता बंद · Detour',()=>message('रस्त्याचे काम चालू आहे. बाजूच्या मुख्य रस्त्याने जा.'));
point(workX,workZ,'Road work · रस्ता बंद');

// Original blue, green and brass three-wheeled panipuri bicycle cart.
const cartCandidates=[[92.8,-17.1],[79.5,-17.1],[93.2,-18.1],[78.6,-18.0],[92.8,-10.8],[78.4,-10.8]];
let pc=cartCandidates.find(([a,b])=>!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+1.79&&Math.abs(b-Z)<D+1.66));
if(!pc)pc=mintPick('indian-street-food-cart',2.0,PI/2,cartCandidates);
const [paniX,paniZ]=pc,cart=group(street,paniX,groundFor(paniX,paniZ)+.018,paniZ);
const paniMetal=enamel(0x81878a,.77,.32),cartBlue=enamel(0x235993,.45,.29),cartGreen=enamel(0x184e32,.45,.38),cartGold=enamel(0xc6a14d,.28,.49),cartTire=mat(0x222227,.9);
const paniGlass=new T.MeshStandardMaterial({color:0xdde6e2,roughness:.12,metalness:.03,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
function cartRod(m,a,b,r){return rod3(cart,m,...a,...b,r)}
function cartWheel(x,z,r){
 mesh(cart,new T.TorusGeometry(r-.036,.036,10,40),cartTire,x,r,z);
 mesh(cart,new T.TorusGeometry(r-.073,.014,8,36),paniMetal,x,r,z);
 cyl(cart,paniMetal,x,r,z,.042,.042,.13,12,PI/2);
 for(let i=0;i<20;i++){let a=i*PI/10;cartRod(paniMetal,[x,r,z+(i%2?.03:-.03)],[x+(r-.075)*Math.cos(a),r+(r-.075)*Math.sin(a),z],.0045)}
}
cartWheel(-.89,-.59,.39);cartWheel(-.89,.59,.39);cartWheel(1.32,0,.405);
cartRod(paniMetal,[-.89,.39,-.67],[-.89,.39,.67],.039);
for(let side of [-1,1]){
 cartRod(cartGreen,[-.92,.39,side*.55],[.28,.51,side*.48],.031);
 cartRod(cartGreen,[-.92,.39,side*.55],[-.94,.79,side*.49],.031);
 cartRod(paniMetal,[1.32,.405,side*.041],[.97,1.00,side*.042],.024);
}
cartRod(cartGreen,[.25,.53,0],[.97,.99,0],.036);
cartRod(cartGreen,[.25,.53,0],[.44,.99,0],.036);
cartRod(cartGreen,[.44,.99,0],[.97,.99,0],.033);
cartRod(cartGreen,[-.91,.39,0],[.25,.53,0],.035);
cartRod(paniMetal,[.97,.98,0],[.92,1.27,0],.018);
cartRod(cartTire,[.92,1.27,-.23],[.92,1.27,.23],.024);
for(let z of [-.22,.22])cartRod(cartTire,[.92,1.27,z],[.79,1.31,z*1.19],.024);
box(cart,cartTire,.44,1.04,0,.26,.067,.19);
cyl(cart,paniMetal,.25,.52,0,.09,.09,.064,16,PI/2);
cartRod(paniMetal,[.25,.52,0],[.37,.38,.14],.017);box(cart,cartTire,.37,.38,.16,.14,.04,.07);
cartRod(paniMetal,[.25,.52,0],[.13,.65,-.14],.017);box(cart,cartTire,.13,.65,-.16,.14,.04,.07);
for(let z of [-.59,.59])mesh(cart,new T.TorusGeometry(.4,.017,6,24,PI*.99),cartBlue,-.89,.405,z);
mesh(cart,new T.TorusGeometry(.421,.018,6,30,PI*.94),cartBlue,1.32,.42,0);
box(cart,cartBlue,-.56,.82,0,1.86,.105,1.14);
box(cart,cartBlue,-.56,.743,0,1.76,.066,1.08);
box(cart,cartGold,-.47,.936,0,1.04,.085,.85);
for(let x of [-.95,.01])for(let z of [-.39,.39])box(cart,cartGold,x,1.395,z,.055,.90,.055);
for(let y of [1.00,1.83]){
 for(let z of [-.39,.39])box(cart,cartGold,-.47,y,z,1.005,.049,.049);
 for(let x of [-.95,.01])box(cart,cartGold,x,y,0,.049,.049,.82);
}
// Four low-opacity storefront glass panes, not an opaque metal box.
for(let z of [-.402,.402])box(cart,paniGlass,-.47,1.415,z,.94,.79,.012);
for(let x of [-.96,.02])box(cart,paniGlass,x,1.415,0,.012,.79,.75);
box(cart,cartGold,-.47,1.865,0,1.10,.065,.90);
box(cart,0x8c6b2e,-.47,1.904,0,1.06,.018,.87);
banner(cart,'पाणीपुरी  •  ₹१०',-.47,.799,.585,1.39,.134,'#193b6b','#fff0b2');
banner(cart,'पाणीपुरी',-.47,1.867,.463,1.06,.104,'#8c601e','#fff4d4');
// Shared irregular puri shells, realistically golden and piled inside the glass case.
const puriColors=[0xdca04d,0xe5ad61,0xca8b3a,0xeec17a,0xb9782f];
let puriGeo=new T.IcosahedronGeometry(1,2),pv=puriGeo.attributes.position;
for(let i=0;i<pv.count;i++){let sx=pv.getX(i),sy=pv.getY(i),sz=pv.getZ(i),f=1+.075*Math.sin(11*sx+9*sy-13*sz);pv.setXYZ(i,sx*f,sy*f,sz*f)}
puriGeo.computeVertexNormals();
const pile=new T.InstancedMesh(puriGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),95);
const dummyPuri=new T.Object3D();let pi=0;
for(let layer=0;layer<4;layer++)for(let row=0;row<5-layer;row++)for(let col=0;col<7-layer;col++){
 if(pi===pile.count)break;
 let x=-.47+(col-(6-layer)/2)*.118+.017*Math.sin(pi*2.3),z=(row-(4-layer)/2)*.124+.012*Math.cos(pi*3.7),y=1.075+layer*.099+.012*Math.sin(pi);
 dummyPuri.position.set(x,y,z);dummyPuri.rotation.set(pi*.13,pi*.59,pi*.29);dummyPuri.scale.set(.062,.052,.064);dummyPuri.updateMatrix();pile.setMatrixAt(pi,dummyPuri.matrix);pile.setColorAt(pi,new T.Color(puriColors[pi%5]));pi++;
}
pile.count=pi;cart.add(pile);
function paniPot(x,z,red=false){let y=.875,steel=red?enamel(0xd93828,.25,.38):paniMetal;
 cyl(cart,steel,x,y+.13,z,.145,.10,.26,22);cyl(cart,steel,x,y+.262,z,.16,.16,.038,22);
 cyl(cart,red?0xa72c24:0x604e29,x,y+.285,z,.15,.15,.018,22);cyl(cart,steel,x,y+.32,z,.035,.035,.052,12);
}
paniPot(-1.14,-.22,true);paniPot(-1.15,.20,false);
for(let i=0;i<3;i++){cyl(cart,paniMetal,.22,.916,-.30+i*.28,.116,.082,.065,18);cyl(cart,[0x596d29,0xbda34d,0xc79d5e][i],.22,.951,-.30+i*.28,.10,.10,.012,18)}
// Vendor and a customer: one textured male model, one articulated male able to raise a puri and plate.
block(paniX,paniZ,3.14,1.30);
const vendor=mintAt('realistic-young-indian-man','पाणीपुरीवाले भाऊ','या भाऊ! तिखट, गोड आणि खट्टी पाणीपुरी तयार आहे.',1.74,0,[[paniX-.25,paniZ-1.08],[paniX-.9,paniZ-1.10],[paniX+.28,paniZ-1.20]]);
const venMat=vendor.model.material.clone();venMat.color.set(0xe4cf9d);vendor.model.material=venMat;
const servingDish=group(vendor.root,0,.91,.28);
cyl(servingDish,paniMetal,0,0,0,.13,.095,.026,18);
for(let i=0;i<3;i++){let m=mesh(servingDish,puriGeo,mat(puriColors[(i+1)%5],.85),Math.cos(i*2.094)*.05,.043,Math.sin(i*2.094)*.05);m.scale.set(.049,.041,.049)}
tick(()=>{let t=(1+Math.sin(life*.72))*.5;vendor.model.rotation.x=.035+.045*t;servingDish.rotation.x=-.07*t;servingDish.position.y=.91+.035*t;});
let customerPos=[[paniX-.45,paniZ+1.17],[paniX+.25,paniZ+1.3],[paniX-1.07,paniZ+1.35]].find(([a,b])=>clearAt(a,b,.26,null))||[paniX+.6,paniZ+1.5];
person(customerPos[0],customerPos[1],Math.atan2(paniX-.45-customerPos[0],paniZ-customerPos[1]),null,null,'पाणीपुरी एकदम मस्त आहे!',true);
const paniCustomer=folk.at(-1);paniCustomer.name='अमोल';paniCustomer.tea=true;paniCustomer.pani=true;paniCustomer.teaOffset=.7;
paniCustomer.cup=group(street);const heldPuri=mesh(paniCustomer.cup,puriGeo,mat(0xe0a752,.81),0,0,0);heldPuri.scale.set(.052,.043,.052);
paniCustomer.plate=group(street);cyl(paniCustomer.plate,paniMetal,0,0,0,.133,.092,.034,22);
for(let i=0;i<3;i++){let m=mesh(paniCustomer.plate,puriGeo,mat(puriColors[i],.85),Math.cos(i*2.094)*.065,.050,Math.sin(i*2.094)*.065);m.scale.set(.049,.044,.049)}
const paniInfo={cart:cart.position.toArray(),vendor:vendor.root.position.toArray(),customer:paniCustomer.root.position.toArray(),puriCount:pi,model:'Original reference-inspired tricycle cart'};
let lookX=paniX+3.25,lookZ=paniZ+3.05;
for(let [dx,dz] of [[3.25,3.05],[-3.4,3.2],[.6,4.3],[3.8,-.4],[-3.8,.1]])if(clearAt(paniX+dx,paniZ+dz,.26,null)){lookX=paniX+dx;lookZ=paniZ+dz;break}
destination('पाणीपुरी · Buddha Vihar',lookX,lookZ,Math.atan2(lookX-paniX,lookZ-paniZ),-.06);
iconTypes.push('shop');point(paniX,paniZ,'पाणीपुरी · Buddha Vihar');
action(paniX-.35,paniZ+1.0,2.3,'पाणीपुरी खा · Enjoy',()=>{message('पाणीपुरीवाले भाऊ • एक प्लेट तयार आहे!');tone(520,.13,.04);tone(680,.17,.025)});

villageTraffic.bus.installLive();
// Two independent thelas: an outside-gate snack stall and a roaming vegetable seller.
const snackCandidates=[[24.5,130.6],[26.4,121.5],[-23.8,130.4],[-28,121.6]];
let snackPos=snackCandidates.find(([a,b])=>!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+1.5&&Math.abs(b-Z)<D+1.3))||snackCandidates[0];
const [snackX,snackZ]=snackPos,snackRoot=group(street,snackX,ridgeHeight(snackX,snackZ)+.01,snackZ);
const stallRed=enamel(0x903c27,.13,.56),stallYellow=enamel(0xe8b82d,.18,.55),stallBlue=enamel(0x37729c,.36,.48),stallWood=mat(0x765333,.86),stallSteel=enamel(0x969b99,.64,.35),stallTire=mat(0x282726,.87);
function pushWheel(root,x,z,r=.38){
 const w=group(root,x,r,z);w.rotation.y=PI/2;
 mesh(w,new T.TorusGeometry(r-.034,.035,8,32),stallTire,0,0,0);mesh(w,new T.TorusGeometry(r-.069,.012,6,32),stallSteel,0,0,0);cyl(w,stallSteel,0,0,0,.045,.045,.12,12,PI/2);
 for(let i=0;i<14;i++){let t=i*2*PI/14;rod3(w,stallSteel,0,0,(i%2?.027:-.027),Math.cos(t)*(r-.075),Math.sin(t)*(r-.075),0,.005);}
 return w
}
function foodBlob(parent,geo,m,x,y,z,rx,ry,rz){let o=mesh(parent,geo,m,x,y,z);o.scale.set(rx,ry,rz);return o}
const snackBall=new T.IcosahedronGeometry(1,1);
for(let s of [-1,1])for(let z of [-.68,.68])pushWheel(snackRoot,s*.62,z,.37);
box(snackRoot,stallWood,0,.78,0,1.37,.14,2.10);
box(snackRoot,stallYellow,0,.92,0,1.41,.27,2.17);
for(let s of [-1,1])for(let z of [-.97,.97])box(snackRoot,stallBlue,s*.63,1.56,z,.071,1.21,.071);
box(snackRoot,stallRed,0,2.18,0,1.61,.11,2.35);box(snackRoot,stallRed,0,2.25,0,1.55,.044,2.28);
for(let s of [-1,1]){
 const q=group(snackRoot,s*.705,.92,0);q.rotation.y=s*PI/2;banner(q,'खाकटा • चविष्ट भजी',0,0,.006,2.07,.236,'#edbc2e','#7e261c');
 const top=group(snackRoot,s*.811,2.18,0);top.rotation.y=s*PI/2;banner(top,'भेळ • वडापाव • भजी',0,0,.009,2.34,.23,'#d4a521','#76291c')
}
banner(snackRoot,'गरम नाश्ता',0,2.15,1.19,1.55,.22,'#d4a521','#6b301b');
box(snackRoot,stallSteel,0,1.09,.36,1.30,.055,1.21);
// Counter with a stainless steel kadai, snacks, jars and glass display.
const snackGlass=new T.MeshStandardMaterial({color:0xcfdedc,transparent:true,opacity:.15,roughness:.13,depthWrite:false,side:T.DoubleSide});
for(let s of [-1,1])box(snackRoot,snackGlass,s*.55,1.35,.47,.016,.49,.82);
box(snackRoot,snackGlass,0,1.35,.89,1.12,.49,.016);box(snackRoot,stallSteel,0,1.61,.47,1.14,.032,.83);
for(let i=0;i<28;i++){let x=(i%7-3)*.145,z=.18+Math.floor(i/7)*.18;foodBlob(snackRoot,snackBall,mat(i%2?0xca8b32:0xe1a344,.83),x,1.18,z,.073,.055,.073)}
cyl(snackRoot,stallSteel,-.25,1.22,-.54,.28,.16,.19,24);cyl(snackRoot,0x4f3924,-.25,1.318,-.54,.265,.265,.018,24);
for(let i=0;i<6;i++)foodBlob(snackRoot,snackBall,mat(0xf0ae46),-.42+(i%3)*.155,1.345,-.65+Math.floor(i/3)*.19,.07,.04,.07);
for(let z of [-.74,-.43]){cyl(snackRoot,0x976d32,.43,1.27,z,.09,.09,.29,15);cyl(snackRoot,stallRed,.43,1.43,z,.095,.095,.035,15)}
block(snackX,snackZ,1.50,2.28);
const snackSeller=mintAt('realistic-young-indian-man','नाश्तेवाले भाऊ','गरम भजी, वडापाव, भेळ मिळेल.',1.72,PI/2,[[snackX+1.43,snackZ-.28],[snackX+1.29,snackZ+.25],[snackX,snackZ-1.7],[snackX-.99,snackZ-.65]]);
villageTraffic.stall={location:[snackX,snackZ],vendor:snackSeller.root.position.toArray()};
let sxView=snackX+3.1,szView=snackZ+2.3;iconTypes.push('shop');destination('नाश्ता · Outside gate',sxView,szView,Math.atan2(3.1,2.3),-.05);point(snackX,snackZ,'नाश्ता · Outside gate');
action(snackX,snackZ,2.7,'गरम भजी · स्नॅक्स',()=>message('नाश्तेवाले भाऊ • गरम वडापाव तयार आहे!'));
// Moving four-wheel wooden vegetable handcart.
const vf=routeFollower(trafficRoutes.vendor,1.36,3.2);
villageTraffic.vendor=vf;
const vegRoot=group(street,vf.u,ridgeHeight(vf.u,vf.v),vf.v);
const vegWheels=[];for(let s of [-1,1])for(let z of [-.70,.70])vegWheels.push(pushWheel(vegRoot,s*.59,z,.41));
box(vegRoot,stallWood,0,.78,0,1.33,.115,2.18);
for(let s of [-1,1]){for(let z of [-1.02,1.02])box(vegRoot,stallWood,s*.63,.92,z,.065,.27,.065);
 box(vegRoot,stallWood,s*.64,.915,0,.062,.22,2.11);rod3(vegRoot,stallWood,s*.44,.83,-.98,s*.44,.88,-1.66,.036);}
for(let z of [-1.05,1.05])box(vegRoot,stallWood,0,.915,z,1.33,.22,.055);
rod3(vegRoot,stallSteel,-.60,.40,-.70,.60,.40,-.70,.026);rod3(vegRoot,stallSteel,-.60,.40,.70,.60,.40,.70,.026);
for(let z of [-.36,.36])box(vegRoot,stallWood,0,.93,z,1.24,.18,.046);box(vegRoot,stallWood,0,.93,0,.046,.18,2.06);
const produceTypes=[
 {c:[0xb98a4e,0xcba36c,0x967248],scale:[.075,.052,.055],x:-.31,z:-.69,kind:'आलू'},
 {c:[0x8c3e63,0xb2678b,0x9f497a],scale:[.061,.064,.061],x:.31,z:-.69,kind:'कांदा'},
 {c:[0xd43c27,0xc12b1e,0xec5337],scale:[.058,.056,.058],x:-.31,z:0,kind:'टोमॅटो'},
 {c:[0x41652a,0x557b2e,0x7f9d36],scale:[.070,.062,.07],x:.31,z:0,kind:'कोबी'},
 {c:[0x4b2955,0x674173,0x302039],scale:[.048,.084,.05],x:-.31,z:.69,kind:'वांगी'},
 {c:[0x5e8b2a,0x84a73b,0xa4b642],scale:[.025,.09,.025],x:.31,z:.69,kind:'मिरची'}
];
for(let tp of produceTypes){let count=30,g=new T.InstancedMesh(snackBall,new T.MeshStandardMaterial({color:0xffffff,roughness:.75}),count),o=new T.Object3D();
 for(let i=0;i<count;i++){let row=i%5,col=Math.floor(i/5)%4,layer=Math.floor(i/20);
  let dx=(row-2)*.108,dz=(col-1.5)*.141;o.position.set(tp.x+dx+.018*Math.sin(i*2.5),.918+tp.scale[1]+layer*.089,tp.z+dz+.014*Math.cos(i*3.23));o.rotation.set(i*.45,i*1.57,i*.22);o.scale.set(...tp.scale.map(v=>v*(.88+.22*Math.sin(i*1.4)**2)));o.updateMatrix();g.setMatrixAt(i,o.matrix);g.setColorAt(i,new T.Color(tp.c[i%3]));}
 vegRoot.add(g);
}
banner(vegRoot,'ताजी भाजी • आलू • कांदा',0,.915,1.083,1.27,.18,'#376332','#fff1bc');
person(vf.u,vf.v,0,null,null,'आलू ले लो! कांदा ले लो! ताजी भाजी!',true);
const veggieSeller=folk.at(-1);veggieSeller.name='भाजीवाले काका';veggieSeller.cartVendor=true;
let vegBlocks=[[vf.u,vf.v,.62,.68],[vf.u,vf.v,.62,.68]];blocks.push(...vegBlocks);
let liveVeg=null,callCount=0,nextCall=0,recordedVoice=null,activeVoice=null,voiceGain=null,utterance=null,voiceStatus='embedded-pending';
const embeddedVendorAudio=window.KHAssets["embedded-media/payload-013"];let voiceDecode=null;
// A supplied recording is loaded by the file input as a WebAudio buffer.
function audioDistance(){return Math.hypot(vf.u-x,vf.v-z)}
async function loadVendorAudio(file){
 const c=villageSounds.wake();if(!c||!file)return;
 try{recordedVoice=await c.decodeAudioData(await file.arrayBuffer());voiceStatus='recording';nextCall=0;message('सब्जी वाले की ऑडियो लग गई');}
 catch(e){message('Audio file नहीं चल सकी — MP3, WAV या M4A इस्तेमाल करें');}
}
const attachVoice=document.createElement('input');attachVoice.type='file';attachVoice.accept='audio/*,.m4a,.mp3,.wav';attachVoice.hidden=true;document.body.append(attachVoice);attachVoice.onchange=()=>loadVendorAudio(attachVoice.files[0]);
const attachBtn=document.createElement('button');attachBtn.textContent='सब्ज़ीवाले की रिकॉर्डिंग बदलें';attachBtn.style.cssText='margin:8px 0;padding:8px 11px;border-radius:8px;border:1px solid #98794b;color:#ffdea1;background:#21322c;cursor:pointer;font:12px system-ui';attachBtn.onclick=()=>attachVoice.click();$('placesList').append(attachBtn);
function stopVendorVoice(){if(activeVoice){try{activeVoice.stop()}catch{}activeVoice=null}if(utterance&&window.speechSynthesis){speechSynthesis.cancel();utterance=null}}
function vendorCall(dt){
 const d=audioDistance(),audible=d<15&&!inside&&!mapOpen&&villageSounds.audible;
 if(!audible){stopVendorVoice();return}
 if(!recordedVoice&&voiceStatus!=='decode-error'){
  if(!voiceDecode){let ctx=villageSounds.wake();if(ctx&&ctx.state==='running'){
   const data=Uint8Array.from(atob(embeddedVendorAudio),c=>c.charCodeAt(0)).buffer;
   voiceDecode=ctx.decodeAudioData(data).then(b=>{if(!recordedVoice){recordedVoice=b;voiceStatus='embedded';nextCall=0;}if(audioDistance()<15)vendorCall(0)}).catch(e=>{voiceStatus='decode-error';voiceDecode=null});
  }}
  return;
 }
 if(voiceGain&&activeVoice){voiceGain.gain.setTargetAtTime(.84*Math.max(0,1-d/16),voiceGain.context.currentTime,.12)}
 if(life<nextCall||activeVoice||utterance||window.v11VoiceBusy?.())return;
 nextCall=life+9;callCount++;if(window.v11VendorAlt?.(callCount))return;
 if(recordedVoice){
  const ctx=villageSounds.wake();if(!ctx||ctx.state!=='running')return;
  let src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner();src.buffer=recordedVoice;g.gain.value=.84*Math.max(0,1-d/16);pan.pan.value=Math.max(-.94,Math.min(.94,((vf.u-x)*Math.cos(yaw)-(vf.v-z)*Math.sin(yaw))/14));
  src.connect(g).connect(pan).connect(villageSounds.bus);activeVoice=src;voiceGain=g;src.onended=()=>{if(activeVoice===src)activeVoice=null};src.start();
 }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('hi'))||speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('mr'));
  if(voice){const u=new SpeechSynthesisUtterance('आलू ले लो, कांदा ले लो, ताज़ी सब्ज़ी ले लो!');u.voice=voice;u.lang=voice.lang;u.rate=.84;u.pitch=.91;u.volume=.75*Math.max(.12,1-d/17);utterance=u;u.onend=u.onerror=()=>{if(utterance===u)utterance=null};speechSynthesis.speak(u);}
 }
}
function poseVendor(dt){
 let a=vf.heading;vegRoot.position.set(vf.u,ridgeHeight(vf.u,vf.v)+.018,vf.v);vegRoot.rotation.y=a;
 for(let w of vegWheels)w.rotateZ(-vf.speed*dt/.41);
 for(let i=0;i<2;i++){let z=(i-.5)*1.14;vegBlocks[i][0]=vf.u+Math.sin(a)*z;vegBlocks[i][1]=vf.v+Math.cos(a)*z}
 let ux=vf.u-Math.sin(a)*1.94,uz=vf.v-Math.cos(a)*1.94,p=veggieSeller;
 p.root.position.set(ux,ridgeHeight(ux,uz)+.012,uz);p.root.rotation.y=a;p.angle=a;p.phase+=dt*vf.speed*6.1;
 let gait=Math.sin(p.phase)*Math.min(1,vf.speed),step=Math.abs(gait);
 p.torso.position.y=.865+.025*step;p.torso.rotation.x=.13;
 for(const l of p.limbs){l.leg.rotation.x=l.s*gait*.40;l.knee.rotation.x=Math.max(0,-l.s*Math.cos(p.phase))*.37*Math.min(1,vf.speed);l.arm.rotation.x=-.83;l.arm.rotation.z=l.s*.13;l.elbow.rotation.x=-.18}
 p.head.rotation.x=-.08;p.head.rotation.y=.13*Math.sin(life*.9);
 if(liveVeg)liveVeg();
}
function vendorTick(dt,force=false){
 let dx=x-vf.u,dz=z-vf.v,front=dx*Math.sin(vf.heading)+dz*Math.cos(vf.heading),side=dx*Math.cos(vf.heading)-dz*Math.sin(vf.heading);
 vf.step(dt,!force&&!flight&&front>0&&front<1.7&&Math.abs(side)<1.04);poseVendor(dt);if(!force)vendorCall(dt)
}
vf.testStep=dt=>vendorTick(dt,true);vf.audio=()=>({status:voiceStatus,duration:recordedVoice?.duration??0,distance:audioDistance(),calls:callCount,withinRange:audioDistance()<15,playing:!!activeVoice||!!utterance});poseVendor(0);tick(vendorTick);
iconTypes.push('market');liveVeg=liveDestination('भाजीवाले · Live vegetable cart',vf,2.8);poseVendor(0);
action(()=>vf.u,()=>vf.v,2.9,'ताजी भाजी • आलू कांदा',()=>{message('भाजीवाले काका • आलू, कांदा, टमाटर, कोबी, वांगी');nextCall=0;vendorCall(0)});

// School canteen auto: original blue motorised food kiosk with open serving counter.
{
 const candidates=[[-66.0,46.1],[-85.9,46.1],[-64.1,47.1],[-87.4,46.1],[-64.3,57.1]];
 const chosen=candidates.find(([u,v])=>inland(u,v)&&!roadNear(u,v,1.25)&&!blocks.some(([X,Z,W,D])=>Math.abs(u-X)<W+1.7&&Math.abs(v-Z)<D+1.15))||candidates[0];
 const [X,Z]=chosen,root=group(street,X,ridgeHeight(X,Z)+.018,Z);root.rotation.y=PI/2;
 const aqua=enamel(0x529db5,.36,.38),ivory=enamel(0xede7d5,.18,.5),canopy=enamel(0x155da8,.22,.49),rubber=mat(0x242326,.88),steel=enamel(0x969fa1,.72,.28),dark=mat(0x39474a,.65),plywood=mat(0x986a39,.84),glass=new T.MeshStandardMaterial({color:0xa7c6d3,transparent:true,opacity:.33,roughness:.2,depthWrite:false,side:T.DoubleSide});
 function B(m,x,y,z,w,h,d,...r){return box(root,m,x,y,z,w,h,d,...r)}
 function wheel(x,z,r=.285){
  mesh(root,new T.TorusGeometry(r-.05,.055,10,36),rubber,x,r,z,0,PI/2);cyl(root,steel,x,r,z,r*.62,r*.62,.09,24,0,0,PI/2);cyl(root,dark,x,r,z,r*.23,r*.23,.13,18,0,0,PI/2);
 }
 wheel(0,1.03,.30);wheel(-.56,-.94,.30);wheel(.56,-.94,.30);
 B(aqua,0,.48,-.2,1.3,.35,2.17);B(aqua,0,.61,-.66,1.35,.44,1.38);
 B(aqua,0,.72,.89,1.01,.58,.37,-.12);B(ivory,0,1.06,.88,1.12,.15,.11,-.27);
 B(glass,0,1.38,.89,1.00,.61,.042,-.27);B(ivory,0,1.79,.72,1.20,.11,.49);
 B(dark,0,.98,.39,.67,.104,.45);B(dark,0,1.14,.76,.68,.43,.12);
 for(let s of [-1,1]){B(ivory,s*.533,1.384,.858,.071,.70,.09,-.27);B(aqua,s*.53,.68,.40,.06,.32,.59);
  rod3(root,steel,s*.56,1.08,.70,s*.68,1.39,.77,.018);let m=mesh(root,new T.SphereGeometry(1,12,8),dark,s*.69,1.41,.76);m.scale.set(.09,.13,.035);}
 cyl(root,glow(0xffe4bb,1.0),0,.86,1.10,.127,.127,.07,18,PI/2);
 // Side body, wood-panel serving bay, blue cloth canopy and display shelves
 B(plywood,0,1.02,-.74,1.39,.085,1.56);B(aqua,0,.64,-1.45,1.31,.62,.09);
 for(let s of [-1,1])for(let z of [-1.40,.01])rod3(root,steel,s*.62,1.02,z,s*.62,2.01,z,.027);
 B(plywood,0,1.53,-.78,1.29,.048,.67);B(plywood,0,1.85,-.78,1.29,.042,.61);
 for(let s of [-1,1]){B(plywood,s*.63,.76,-.70,.04,.45,1.52);B(aqua,s*.67,.56,-.70,.045,.18,1.56);
  const sign=group(root,s*.665,.79,-.72);sign.rotation.y=s*PI/2;banner(sign,'शाळा • नाश्ता',0,0,.012,1.41,.37,'#deb77e','#1e4f77');
  for(let i=0;i<9;i++){let q=mesh(root,new T.SphereGeometry(1,12,8),canopy,s*.74,1.981,-1.42+i*.182);q.scale.set(.045,.09,.105)}
 }
 B(canopy,0,2.045,-.72,1.52,.11,1.63);B(canopy,0,2.07,-.72,1.38,.09,1.57);
 for(let s of [-1,1])B(aqua,s*.71,1.99,-.72,.05,.12,1.66);
 for(let k=0;k<5;k++)for(let s of [-1,1]){let m=mat([0xd7af6a,0xc06b41,0xf6d887,0x9cbd66,0xdee7c4][k],.72);cyl(root,m,s*.43,1.66,-1.04+k*.14,.048,.05,.18,12);cyl(root,0x9e4938,s*.43,1.765,-1.04+k*.14,.052,.052,.025,12)}
 cyl(root,steel,0,1.17,-.82,.25,.15,.24,24);cyl(root,0x745633,0,1.29,-.82,.23,.23,.015,24);
 for(let i=0;i<12;i++){let g=mesh(root,new T.IcosahedronGeometry(1,1),mat(0xc89343,.8),-.48+i%4*.10,1.10,-.25-Math.floor(i/4)*.12);g.scale.set(.045,.035,.047)}
 cyl(root,0xb4362c,.54,.63,.11,.104,.104,.32,16);cyl(root,0xe2bd52,.54,.81,.11,.096,.096,.047,16);
 block(X,Z,2.98,1.54);
 const staff=mintAt('realistic-young-indian-man','शाळेचा नाश्तेवाला','गरम वडापाव, पोहे आणि नाश्ता मिळेल!',1.70,0,[[X-.2,Z+1.42],[X-1.55,Z+.7],[X+1.57,Z+.7]]);
 marketUpdate.schoolCart={position:[X,Z],vendor:staff.root.position.toArray()};
 iconTypes.push('shop');let vX=X+3.5,vZ=Z+3.1;destination('शाळा · Motor Food Cart',vX,vZ,Math.atan2(3.5,3.1),-.09);point(X,Z,'School · Motor Food Cart');
 action(X,Z+1.0,3,'गरम पोहे • वडापाव',()=>message('नाश्तेवाले भाऊ • गरम पोहे आणि वडापाव तयार आहेत!'));
}
// Landmarks and first lane kiosk are discoverable in Places without crowding the menu.
iconTypes.push('statue');destination('डॉ. बाबासाहेब आंबेडकर चौक',45,21.3,0,.14);point(45,14.3,'डॉ. बाबासाहेब आंबेडकर चौक');
action(45,17.2,3.2,'डॉ. बाबासाहेब आंबेडकर • जय भीम',()=>message('जय भीम • डॉ. बाबासाहेब आंबेडकर चौक'));
const clinicDestination=stops.find(q=>q.name==='Clinic & Ayurveda');if(clinicDestination)Object.assign(clinicDestination,{a:41.7,b:10.9,w:Math.atan2(-3.3,2.9),h:.04});
if(marketUpdate.shops.length){let s=marketUpdate.shops[0];iconTypes.push('shop');destination('गल्ली दुकान · Street Shop',s.x+Math.sin(s.a)*3.1,s.z+Math.cos(s.a)*3.1,s.a,-.04);point(s.x,s.z,'गल्ली दुकान')}
for(let q of marketUpdate.shops){if(q.open)action(q.x+Math.sin(q.a)*1.3,q.z+Math.cos(q.a)*1.3,1.65,q.label,()=>message(q.label+' • नमस्कार, काय पाहिजे?'))}

// Uploaded textured tractor and trailer: Bilal Creation Production, Old Farm Tractor.
// https://sketchfab.com/3d-models/old-farm-tractor-a95eedfc48964cff9f43b1a4d0ac5cbb
await stage('KHAKATA / Loading tractors and farm work');
const tractorAsset=window.KHAssets["vehicles/tractorAsset"];
const flatTractorRoad=[[-94.8,-50.2],[-94.0,-49.938],[-93.2,-49.694],[-92.4,-49.516],[-91.6,-49.428],[-90.8,-49.403],[-90.0,-49.397],[-89.2,-49.372],[-88.4,-49.284],[-87.6,-49.109],[-86.8,-48.891],[-86.0,-48.716],[-85.2,-48.628],[-84.4,-48.603],[-83.6,-48.597],[-82.8,-48.572],[-82.0,-48.484],[-81.2,-48.309],[-80.4,-48.091],[-79.6,-47.916],[-78.8,-47.828],[-78.0,-47.803],[-77.2,-47.8],[-76.4,-47.8],[-75.6,-47.803],[-74.8,-47.828],[-74.0,-47.916],[-73.2,-48.091],[-72.4,-48.309],[-71.6,-48.484],[-70.8,-48.572],[-70.0,-48.597],[-69.2,-48.6],[-68.4,-48.603],[-67.6,-48.628],[-66.8,-48.716],[-66.0,-48.891],[-65.2,-49.109],[-64.4,-49.288],[-63.6,-49.4],[-62.8,-49.512],[-62.0,-49.691],[-61.2,-49.909],[-60.4,-50.084],[-59.6,-50.172],[-58.8,-50.197],[-58.0,-50.2],[-57.2,-50.203],[-56.4,-50.228],[-55.6,-50.316],[-54.8,-50.491],[-54.0,-50.709],[-53.2,-50.884],[-52.4,-50.972],[-51.6,-50.997],[-50.8,-51.0],[-50.0,-51.0],[-49.2,-51.0],[-48.4,-51.0],[-47.6,-51.0],[-46.8,-51.0],[-46.0,-51.0],[-45.2,-51.0],[-44.4,-51.0],[-43.6,-51.0],[-42.8,-51.0],[-42.0,-51.0],[-41.2,-51.0],[-40.4,-50.997],[-39.6,-50.972],[-38.8,-50.884],[-38.0,-50.709],[-37.2,-50.491],[-36.4,-50.316],[-35.6,-50.228],[-34.8,-50.203],[-34.0,-50.2],[-33.2,-50.2],[-32.4,-50.2],[-31.6,-50.2],[-30.8,-50.2],[-30.0,-50.2],[-29.2,-50.2],[-28.4,-50.2],[-27.6,-50.2],[-26.8,-50.2],[-26.0,-50.197],[-25.2,-50.169],[-24.4,-50.056],[-23.6,-49.794],[-22.8,-49.4],[-22.0,-49.006],[-21.2,-48.744],[-20.4,-48.631],[-19.6,-48.6],[-18.8,-48.572],[-18.0,-48.484],[-17.2,-48.309],[-16.4,-48.091],[-15.6,-47.916],[-14.8,-47.828],[-14.0,-47.803],[-13.2,-47.8],[-12.4,-47.8],[-11.6,-47.803],[-10.8,-47.828],[-10.0,-47.916],[-9.2,-48.091],[-8.4,-48.309],[-7.6,-48.488],[-6.8,-48.6],[-6.0,-48.712],[-5.2,-48.891],[-4.4,-49.109],[-3.6,-49.288],[-2.8,-49.4],[-2.0,-49.512],[-1.2,-49.691],[-0.4,-49.909],[0.4,-50.084],[1.2,-50.172],[2.0,-50.197],[2.8,-50.2],[3.6,-50.2],[4.4,-50.2],[5.2,-50.2],[6.0,-50.2],[6.8,-50.2],[7.6,-50.2],[8.4,-50.2],[9.2,-50.2],[10.0,-50.2],[10.8,-50.2],[11.6,-50.2],[12.4,-50.2],[13.2,-50.2],[14.0,-50.2],[14.8,-50.2],[15.6,-50.2],[16.4,-50.2],[17.2,-50.2],[18.0,-50.2],[18.8,-50.2],[19.6,-50.2],[20.4,-50.2],[21.2,-50.2],[22.0,-50.2],[22.8,-50.2],[23.6,-50.2],[24.4,-50.2],[25.2,-50.2],[26.0,-50.2],[26.8,-50.2],[27.6,-50.197],[28.4,-50.175],[29.2,-50.116],[30.0,-50.053],[30.8,-50.097],[31.6,-50.316],[32.4,-50.622],[33.2,-50.859],[34.0,-50.969],[34.8,-50.997],[35.6,-51.0],[36.4,-51.0],[37.2,-51.0],[38.0,-51.0],[38.8,-51.0],[39.6,-51.0],[40.4,-51.0],[41.2,-50.997],[42.0,-50.972],[42.8,-50.884],[43.6,-50.709],[44.4,-50.491],[45.2,-50.316],[46.0,-50.228],[46.8,-50.203],[47.6,-50.2],[48.4,-50.2],[49.2,-50.197],[50.0,-50.172],[50.8,-50.084],[51.6,-49.909],[52.4,-49.691],[53.2,-49.516],[54.0,-49.428],[54.8,-49.403],[55.6,-49.4],[56.4,-49.4],[57.2,-49.4],[58.0,-49.4],[58.8,-49.4],[59.6,-49.4],[60.4,-49.4],[61.2,-49.4],[62.0,-49.4],[62.8,-49.4],[63.6,-49.4],[64.4,-49.4],[65.2,-49.4],[66.0,-49.4],[66.8,-49.4],[67.6,-49.4],[68.4,-49.4],[69.2,-49.4],[70.0,-49.4],[70.8,-49.4],[71.6,-49.4],[72.4,-49.4],[73.2,-49.4],[74.0,-49.4],[74.8,-49.4],[75.6,-49.4],[76.4,-49.4],[77.2,-49.4],[78.0,-49.4],[78.8,-49.4],[79.6,-49.4],[80.4,-49.4],[81.2,-49.4],[82.0,-49.4],[82.8,-49.4],[83.6,-49.4],[84.4,-49.4],[85.2,-49.4],[86.0,-49.4],[86.8,-49.4],[87.6,-49.4],[88.4,-49.4],[89.2,-49.4],[90.0,-49.403],[90.8,-49.428],[91.6,-49.516],[92.397,-49.687],[93.169,-49.878],[93.853,-49.938],[94.362,-49.734],[94.653,-49.25],[94.769,-48.569],[94.797,-47.797],[94.8,-47.0],[94.803,-46.2],[94.828,-45.4],[94.916,-44.6],[95.091,-43.8],[95.309,-43.0],[95.484,-42.2],[95.572,-41.4],[95.597,-40.6],[95.6,-39.8],[95.6,-39.0],[95.6,-38.2],[95.6,-37.4],[95.6,-36.6],[95.6,-35.8],[95.6,-35.0],[95.6,-34.2],[95.6,-33.4],[95.6,-32.6],[95.6,-31.8],[95.6,-31.0],[95.603,-30.2],[95.628,-29.4],[95.716,-28.6],[95.891,-27.8],[96.109,-27.0],[96.284,-26.2],[96.372,-25.4],[96.397,-24.6],[96.4,-23.8],[96.4,-23.0],[96.4,-22.2],[96.4,-21.4],[96.4,-20.6],[96.4,-19.8],[96.4,-19.0],[96.397,-18.2],[96.369,-17.4],[96.259,-16.6],[96.025,-15.803],[95.747,-15.031],[95.644,-14.347],[95.891,-13.834],[96.462,-13.519],[97.206,-13.316],[98.0,-13.112],[98.8,-12.891],[99.6,-12.716],[100.4,-12.625],[101.2,-12.575],[102.0,-12.481],[102.8,-12.281],[103.6,-11.975],[104.4,-11.625],[105.2,-11.319],[106.0,-11.116],[106.8,-11.0],[107.6,-10.884],[108.4,-10.681],[109.2,-10.375],[110.0,-10.025],[110.8,-9.719],[111.6,-9.519],[112.4,-9.428],[113.2,-9.403],[114.0,-9.4],[114.8,-9.4],[115.6,-9.4],[116.4,-9.4],[117.2,-9.4],[118.0,-9.4],[118.8,-9.4],[119.6,-9.4],[120.4,-9.4],[121.2,-9.4],[122.0,-9.403],[122.8,-9.428],[123.6,-9.516],[124.4,-9.691],[125.2,-9.909],[126.0,-10.087],[126.8,-10.2],[127.6,-10.312],[128.4,-10.494],[129.2,-10.738],[130.0,-11.0],[130.8,-11.266],[131.6,-11.534],[132.4,-11.8],[133.2,-12.066],[134.0,-12.334],[134.8,-12.603],[135.6,-12.891],[136.4,-13.222],[137.2,-13.578],[138.0,-13.912],[138.8,-14.228],[139.6,-14.609],[140.4,-15.144],[141.197,-15.831],[141.969,-16.603],[142.653,-17.4],[143.163,-18.2],[143.453,-19.0],[143.569,-19.8],[143.597,-20.6],[143.6,-21.4],[143.6,-22.2],[143.6,-23.0],[143.6,-23.8]];
const tractorMaterials=await Promise.all(tractorAsset.textures.map(async url=>{
 const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return new T.MeshStandardMaterial({map:t,roughness:.8,metalness:.13,side:T.DoubleSide,envMapIntensity:.45})
}));
const tractorTemplates=tractorAsset.parts.map(a=>{
 let g=importGeometry(a);g.computeBoundingBox();g.computeBoundingSphere();return {...a,g,material:tractorMaterials[a.material]}
});
function newTractor(trolley){
 let root=group(street),trailer=trolley?group(street):null,wheels=[],towheels=[];
 for(let a of tractorTemplates){
  if(a.trailer&&!trailer)continue;
  const parent=a.trailer?trailer:root,m=mesh(parent,a.g,a.material,...a.pivot);m.castShadow=m.receiveShadow=true;
  if(a.wheel)(a.trailer?towheels:wheels).push({m,r:a.radius});
 }
 // A seated farm operator, upper body and hands on the steering wheel.
 const driver=group(root,0,1.34,.63),skin=mat(0xad8058,.74),shirt=mat(trolley?0xd5ccb2:0x507a55,.83),pants=mat(0x35434a,.87),hair=mat(0x292421,.85),boot=mat(0x392b24,.82);
 function D(m,x,y,z,a,b,c){let q=mesh(driver,new T.SphereGeometry(1,12,9),m,x,y,z);q.scale.set(a,b,c);return q;}
 D(pants,0,.015,-.055,.23,.115,.18);D(shirt,0,.28,-.065,.23,.30,.14);
 D(skin,0,.62,-.03,.13,.16,.128);D(hair,0,.72,-.052,.13,.082,.123);
 for(let s of [-1,1]){
 rod3(driver,shirt,s*.18,.42,-.04,s*.245,.22,.20,.075);rod3(driver,skin,s*.245,.22,.20,s*.17,.19,.40,.045);
 D(skin,s*.17,.19,.4,.055,.044,.072);rod3(driver,pants,s*.10,.02,-.05,s*.17,-.15,.28,.095);
 rod3(driver,pants,s*.17,-.15,.28,s*.17,-.40,.37,.08);D(boot,s*.17,-.42,.46,.089,.07,.17)
 }
 vehicleGroundShadow(root,2.28,4.0);if(trailer){let sh=group(trailer,0,0,-2.01);vehicleGroundShadow(sh,2.65,4.5)}
 // Three moving collision zones represent body, front axle, and trailer.
 let solids=Array.from({length:trailer?4:2},()=>[0,0,.9,.94]);blocks.push(...solids);
 return {root,trailer,wheels,towheels,driver,solids,trailerYaw:null,turn:0};
}
function groundGrade(u,v,a,span=1.3){return Math.atan2(ridgeHeight(u+Math.sin(a)*span,v+Math.cos(a)*span)-ridgeHeight(u-Math.sin(a)*span,v-Math.cos(a)*span),span*2)}
function tractorPose(m,f,dt){
 let a=f.heading,y=ridgeHeight(f.u,f.v)+.044,grade=groundGrade(f.u,f.v,a);
 m.root.position.set(f.u,y,f.v);m.root.rotation.set(-grade,a,0,'YXZ');
 m.driver.rotation.z=.018*Math.sin(f.u*2+f.v);
 for(let w of m.wheels)w.m.rotation.x+=f.speed*dt/w.r;
 let s=Math.sin(a),c=Math.cos(a);m.solids[0][0]=f.u+s*.27;m.solids[0][1]=f.v+c*.27;m.solids[1][0]=f.u+s*1.87;m.solids[1][1]=f.v+c*1.87;
 if(m.trailer){
  if(m.trailerYaw===null)m.trailerYaw=a;
  let delta=Math.atan2(Math.sin(a-m.trailerYaw),Math.cos(a-m.trailerYaw));
  m.trailerYaw+=Math.sin(delta)*f.speed*dt/3.05;
  let joint=Math.atan2(Math.sin(m.trailerYaw-a),Math.cos(m.trailerYaw-a));
  m.trailerYaw=a+Math.max(-1.08,Math.min(1.08,joint));
  let t=m.trailerYaw,hit=new T.Vector3(...tractorAsset.hitch);m.root.updateMatrixWorld(true);hit.applyMatrix4(m.root.matrixWorld);
  let tx=hit.x-Math.sin(t)*3.0,tz=hit.z-Math.cos(t)*3.0,ty=ridgeHeight(tx,tz)+.044;
  let tilt=Math.atan2(hit.y-ty,3.0);
  m.trailer.position.copy(hit);m.trailer.rotation.set(-tilt,t,0,'YXZ');
  for(let w of m.towheels)w.m.rotation.x+=f.speed*dt/w.r;
  for(let i=0;i<2;i++){let d=1.75+i*1.38;m.solids[i+2][0]=hit.x-Math.sin(t)*d;m.solids[i+2][1]=hit.z-Math.cos(t)*d;m.solids[i+2][2]=1.12;m.solids[i+2][3]=1.0}
 }
}
// Drive down the actual winding ghat, use the main roads, pause inside Gawarguru Farms,
// turn around in the broad farm aisle, and return uphill. The loop is never teleported.
const downhill=hillRoad.slice().reverse().map(p=>[...p]),villageRoad=flatTractorRoad.slice();
const insideFarm=trace([[143.6,-23.8],[144,-27],[143.2,-30],[140.9,-34],[140.8,-37],[142,-39.6],[144.2,-40.3],[146.5,-39.4],[147.1,-36.5],[146.3,-32.5],[144,-28],[143.6,-23.8]],false,80);
const summitTurn=trace([[-162,-63],[-164,-59],[-163.5,-55.8],[-160.5,-54.9],[-157.7,-57.4],[-157.8,-60.4],[-160.6,-63.2],[-162,-63]],false,52);
const transportPath=[...downhill,...villageRoad.slice(1),...insideFarm.slice(1),...villageRoad.slice(0,-1).reverse(),...downhill.slice(0,-1).reverse(),...summitTurn.slice(1)];
const arrivalIndex=downhill.length+villageRoad.length-1+Math.floor(insideFarm.length*.53);
const mountainTractor=routeFollower({path:transportPath,stops:[[0,'पहाड़ी मंदिर'],[arrivalIndex,'Gawarguru Farms']]},5.5,7);
const transportModel=newTractor(true);
mountainTractor.wait=2;
const farmTractorPath=trace([[182.6,-64],[182.4,-78],[182.6,-98],[183.7,-104],[185.6,-106],[188.25,-103.25],[188.4,-97],[188.4,-78],[188.3,-64],[187.2,-61.6],[185.4,-60.3],[183.5,-61.45],[182.6,-64]],true,240);
const fieldTractor=routeFollower({path:farmTractorPath,stops:[]},2.05,0);
fieldTractor.wait=0;
const fieldModel=newTractor(false);
// A separate cultivation plot between the orchard and eastern farm fence. The furrow strips
// darken under the lowered plough as the working tractor makes repeated passes.
const soil=group(street,185.5,0,-83.5),soilBrown=mat(0x895b35,.94),worked=mat(0x573921,.98);
box(soil,soilBrown,0,.029,0,11.2,.048,48);
for(let i=0;i<36;i++)box(soil,mat(i%2?0x97653c:0x81522f,.97),-5.32+i*.3,.057,0,.16,.013,47.8);
const furrows=[];
for(let row of [182.6,188.4])for(let i=0;i<21;i++){
 let z=-64-2*i;let part=box(street,worked,row,.075,z,1.68,.018,1.98);part.visible=false;furrows.push({x:row,z,part});
}
const plow=group(fieldModel.root,0,.56,-.65);
const iron=mat(0x67696a,.51),rust=mat(0x9d4933,.72);
for(let s of [-1,1])rod3(plow,rust,s*.35,.09,.13,s*.64,0,-.92,.066);
box(plow,iron,0,0,-.86,1.72,.115,.14);
for(let i=0;i<4;i++){let u=(i-1.5)*.42;
 rod3(plow,iron,u,0,-.84,u,-.38,-1.10,.041);
 let q=mesh(plow,new T.CylinderGeometry(.23,.23,.075,14),iron,u,-.38,-1.16,0,0,PI/2);q.rotation.y=.27;
}
const dustRoot=group(street),dust=[];
for(let i=0;i<18;i++){let matDust=new T.MeshStandardMaterial({color:0x9f7850,transparent:true,opacity:0,depthWrite:false,roughness:1});let d=mesh(dustRoot,new T.SphereGeometry(1,6,4),matDust,0,0,0);dust.push(d)}
const truckAudio=[null,null];
function tractorAudio(f,index){
 if(!villageSounds.audible)return;
 let dist=Math.hypot(f.u-x,f.v-z),sound=truckAudio[index];
 if(!sound&&dist<25){let ctx=villageSounds.wake();if(!ctx||ctx.state!=='running')return;
  let osc=ctx.createOscillator(),pulse=ctx.createOscillator(),level=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();
  osc.type='sawtooth';pulse.type='triangle';pulse.frequency.value=28;osc.frequency.value=49;filter.type='lowpass';filter.frequency.value=165;level.gain.value=0;osc.connect(filter);pulse.connect(filter);filter.connect(level).connect(pan).connect(villageSounds.bus);osc.start();pulse.start();sound=truckAudio[index]={ctx,osc,pulse,level,pan};}
 if(sound){let t=sound.ctx.currentTime;let g=dist<25&&!inside&&!mapOpen?.026*(1-dist/25):0;sound.level.gain.setTargetAtTime(g,t,.15);
 sound.osc.frequency.setTargetAtTime(33+f.speed*4,t,.1);sound.pulse.frequency.setTargetAtTime(19+f.speed*1.8,t,.1);
 sound.pan.pan.setTargetAtTime(clamp(((f.u-x)*Math.cos(yaw)-(f.v-z)*Math.sin(yaw))/22,-1,1),t,.1)}
}
function tractorDestination(name,f,trolley){
 iconTypes.push('auto');destination(name,f.u,f.v,0,0);let stop=stops.at(-1);point(f.u,f.v,name);let marker=places.at(-1);
 return ()=>{let a=f.heading,s=Math.sin(a),c=Math.cos(a),target=trolley?-1.05:.45,tx=f.u+s*target,tz=f.v+c*target,options=[];
 for(let d of (trolley?[6.2,-6.2,5.15,-5.15,4.1,-4.1,3.4,-3.4]:[4.8,-4.8,4.0,-4.0,3.2,-3.2]))for(let along of [target,target+1,target-1])options.push([f.u+c*d+s*along,f.v-s*d+c*along]);
 let p=options.find(q=>clearAt(q[0],q[1],.3,null)&&Math.abs(ridgeHeight(q[0],q[1])-ridgeHeight(f.u,f.v))<1.65)||options.find(q=>clearAt(q[0],q[1],.23,null))||[f.u+c*3.4,f.v-s*3.4];
 Object.assign(stop,{a:p[0],b:p[1],w:Math.atan2(p[0]-tx,p[1]-tz),h:-.055});marker.x=f.u;marker.z=f.v;
 }
}
const travelMountain=tractorDestination('ट्रॅक्टर-ट्रॉली · Hill to Farm',mountainTractor,true);
const travelField=tractorDestination('शेती · Working Tractor',fieldTractor,false);
action(()=>mountainTractor.u,()=>mountainTractor.v,4,'ट्रॅक्टर-ट्रॉली · Gawarguru Farms',()=>message('पहाड़ से Gawarguru Farms • माल वाहतूक'));
action(()=>fieldTractor.u,()=>fieldTractor.v,4,'शेतीचा ट्रॅक्टर',()=>message('शेतात नांगरणी चालू आहे'));
let farmWork=0;
function tractorsStep(dt,force=false){
 const close=(f,speed)=>{let dx=x-f.u,dz=z-f.v;return !force&&!flight&&Math.abs(dx*Math.cos(f.heading)-dz*Math.sin(f.heading))<1.3&&dx*Math.sin(f.heading)+dz*Math.cos(f.heading)>0&&dx*Math.sin(f.heading)+dz*Math.cos(f.heading)<2.9};
 if(!mountainTractor.manual)mountainTractor.step(dt,close(mountainTractor,5.5));
 if(!fieldTractor.manual)fieldTractor.step(dt,close(fieldTractor,2.05));
 tractorPose(transportModel,mountainTractor,dt);tractorPose(fieldModel,fieldTractor,dt);
 const till=Math.abs(Math.cos(fieldTractor.heading))>.85&&fieldTractor.speed>.2;plow.rotation.x=till?0:-.18;
 let fx=fieldTractor.u-Math.sin(fieldTractor.heading)*1.55,fz=fieldTractor.v-Math.cos(fieldTractor.heading)*1.55;
 if(till){for(let f of furrows)if(!f.part.visible&&Math.abs(f.x-fx)<1.15&&Math.abs(f.z-fz)<1.8){f.part.visible=true;farmWork++}}
 let near=Math.hypot(fieldTractor.u-x,fieldTractor.v-z)<45;
 for(let [i,d] of dust.entries()){let t=(life*1.2+i*.139)%1;d.visible=near&&till;
 if(d.visible){let a=fieldTractor.heading;d.position.set(fx-Math.sin(a)*t*1.8+Math.cos(a)*Math.sin(i*4.2)*(.3+t*.56),.15+t*.47,fz-Math.cos(a)*t*1.8-Math.sin(a)*Math.sin(i*4.2)*(.3+t*.56));d.scale.setScalar(.06+t*.19);d.material.opacity=.22*(1-t)}}
 travelMountain();travelField();if(!force){tractorAudio(mountainTractor,0);tractorAudio(fieldTractor,1)}
}
tractorsStep(0,true);tick(tractorsStep);
const tractorStatus=()=>({mountain:{position:[mountainTractor.u,mountainTractor.v],height:transportModel.root.position.y,trailer:transportModel.trailer.position.toArray(),speed:mountainTractor.speed,progress:mountainTractor.i,routeLength:mountainTractor.route.length,stop:mountainTractor.stop,laps:mountainTractor.laps,visited:mountainTractor.visited,heading:mountainTractor.heading,wheel:transportModel.wheels[0].m.rotation.x},field:{position:[fieldTractor.u,fieldTractor.v],speed:fieldTractor.speed,progress:fieldTractor.i,laps:fieldTractor.laps,furrows:farmWork,wheel:fieldModel.wheels[0].m.rotation.x},route:{count:transportPath.length,arrivalIndex}});

// Build a shared grid from the actual collision/road data. It is cheap enough for
// offline playback, and A* avoids buildings, vehicles, field fences and roadwork.
const moving=[oldMan,oldWoman,wandering,waterWoman,buyerMan,buyerWoman,farmWoman];
for(let n of moving){let i=blocks.indexOf(n.collision);if(i>=0)blocks.splice(i,1)}
const nav={x0:-128,z0:-121,w:326,h:257};
const navN=nav.w*nav.h,solid=new Uint8Array(navN),roadCost=new Uint8Array(navN);roadCost.fill(4);
const gridId=(x,z)=>(Math.round(z)-nav.z0)*nav.w+Math.round(x)-nav.x0;
function inNav(x,z){return x>=nav.x0&&x<nav.x0+nav.w&&z>=nav.z0&&z<nav.z0+nav.h}
function coords(i){return [i%nav.w+nav.x0,Math.floor(i/nav.w)+nav.z0]}
function markRect(x,z,w,d){
 for(let v=Math.max(nav.z0,Math.ceil(z-d-.37));v<=Math.min(nav.z0+nav.h-1,Math.floor(z+d+.37));v++)
 for(let u=Math.max(nav.x0,Math.ceil(x-w-.37));u<=Math.min(nav.x0+nav.w-1,Math.floor(x+w+.37));u++)solid[gridId(u,v)]=1;
}
for(let [x,z,w,d] of blocks)markRect(x,z,w,d);
for(let b of rides)markRect(b.x,b.z,.73,1.15);
for(let j=0;j<navN;j++){let [u,v]=coords(j);if(!inland(u,v)||u<-101&&(v<20||!slopeOK(u,v,.22))||Math.hypot(u,v+14)<3.85)solid[j]=1;}
for(let [width,chain] of trails)for(let [u,v] of chain){let r=width*.5+1.1;
 for(let b=Math.ceil(v-r);b<=v+r;b++)for(let a=Math.ceil(u-r);a<=u+r;a++)if(inNav(a,b)&&Math.hypot(a-u,b-v)<=r)roadCost[gridId(a,b)]=1}
for(let b=-118;b<=-25;b++)for(let a=109;a<=190;a++)if(inNav(a,b)&&roadCost[gridId(a,b)]>2)roadCost[gridId(a,b)]=3;
// Only cells connected to the common street network are eligible front-door positions.
const accessible=new Uint8Array(navN),queue=new Int32Array(navN);let qh=0,qt=0,source=gridId(0,4);
if(solid[source]){for(let k=1;k<20;k++){let a=gridId(k,4);if(!solid[a]){source=a;break}}}
accessible[source]=1;queue[qt++]=source;
while(qh<qt){let a=queue[qh++],x=a%nav.w,z=Math.floor(a/nav.w);
 for(let b of [x>0?a-1:-1,x<nav.w-1?a+1:-1,z>0?a-nav.w:-1,z<nav.h-1?a+nav.w:-1])if(b>=0&&!solid[b]&&!accessible[b]){accessible[b]=1;queue[qt++]=b}}
for(let j=0;j<navN;j++)if(!accessible[j])solid[j]=1;
function snap(p,max=20){let [x,z]=p,best=-1,d=Infinity;
 for(let r=0;r<=max;r++){
  for(let b=Math.round(z)-r;b<=Math.round(z)+r;b++)for(let a=Math.round(x)-r;a<=Math.round(x)+r;a++){
   if(!inNav(a,b))continue;let id=gridId(a,b),dd=(a-x)**2+(b-z)**2;
   if(!solid[id]&&dd<d){d=dd;best=id}
  }
  if(best>=0&&r>Math.sqrt(d)+.05)break
 }return best;
}
class NavHeap{constructor(){this.items=[]}push(n,f){const q=this.items;let j=q.length;q.push([n,f]);while(j){let k=(j-1)>>1;if(q[k][1]<=f)break;q[j]=q[k];j=k}q[j]=[n,f]}
 pop(){const q=this.items,r=q[0],t=q.pop();if(q.length){let i=0;while(true){let k=i*2+1;if(k>=q.length)break;if(k+1<q.length&&q[k+1][1]<q[k][1])k++;if(q[k][1]>=t[1])break;q[i]=q[k];i=k}q[i]=t}return r}}
const ng=new Float32Array(navN),nprev=new Int32Array(navN),seen=new Uint32Array(navN),closed=new Uint32Array(navN);let stampNav=0;
function navPath(start,goal,limit=Infinity){
 const from=snap(start),end=snap(goal);if(from<0||end<0)return null;
 if(from===end)return [coords(end)];
 let stamp=++stampNav,heap=new NavHeap(),[ex,ez]=coords(end);
 ng[from]=0;seen[from]=stamp;nprev[from]=-1;heap.push(from,0);
 const deltas=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
 let expanded=0;
 while(heap.items.length&&expanded<limit){let [id]=heap.pop();if(closed[id]===stamp)continue;closed[id]=stamp;expanded++;
  if(id===end){let path=[];for(let p=id;p>=0;p=nprev[p])path.push(coords(p));path.reverse();return path}
  let [x,z]=coords(id);
  for(let [dx,dz] of deltas){let a=x+dx,b=z+dz;if(!inNav(a,b))continue;let v=gridId(a,b);
   if(solid[v]||closed[v]===stamp||dx&&dz&&(solid[gridId(x+dx,z)]||solid[gridId(x,z+dz)]))continue;
   let k=(dx&&dz?1.4142:1)*(1+(roadCost[v]-1)*.18),cost=ng[id]+k;
   if(seen[v]!==stamp||cost<ng[v]){seen[v]=stamp;ng[v]=cost;nprev[v]=id;heap.push(v,cost+Math.hypot(a-ex,b-ez))}
  }
 }return null;
}
// Anatomical skinning of the downloaded, unrigged standing meshes. Arm/cane and
// sari weights are kept restrained; the lower legs, knees, torso and head are weighted.
function rigWalker(n){
 const t=mintTemplates.get(n.id),g=t.g.clone(),H=t.size[1],p=g.attributes.position.array,
  skinIdx=new Uint16Array(p.length/3*4),skinW=new Float32Array(p.length/3*4);
 const joints=[[0,0,0],[0,H*.49,0],[0,H*.85,0],[-H*.091,H*.49,0],[H*.091,H*.49,0],[-H*.091,H*.258,0],[H*.091,H*.258,0]];
 let bones=joints.map((v,i)=>{let b=new T.Bone();b.name=['root','torso','head','leftHip','rightHip','leftKnee','rightKnee'][i];return b});
 bones[0].add(bones[1],bones[3],bones[4]);bones[1].add(bones[2]);bones[3].add(bones[5]);bones[4].add(bones[6]);
 for(let i=0;i<bones.length;i++){let par=[-1,0,1,0,0,3,4][i];let v=joints[i],q=par<0?[0,0,0]:joints[par];bones[i].position.set(v[0]-q[0],v[1]-q[1],v[2]-q[2])}
 const robe=n.id.includes('sari')||n.id.includes('sadhu')||n.id.includes('dhoti')||n.id.includes('village-woman');
 for(let i=0;i<p.length/3;i++){
  let X=p[i*3]/H,Y=p[i*3+1]/H;
  let low=1-smooth(.395,.57,Y),head=smooth(.77,.9,Y)*(1-low),torso=1-low-head;
  if(Math.abs(X)>.175&&n.id.includes('dhoti')){torso+=low;low=0}
  let right=smooth(-.033,.033,X),left=1-right,knee=1-smooth(.205,.31,Y);
  let a=[[1,torso],[2,head],[3,low*left*(1-knee)],[4,low*right*(1-knee)],[5,low*left*knee],[6,low*right*knee]].sort((a,b)=>b[1]-a[1]).slice(0,4);
  let sum=a.reduce((v,k)=>v+k[1],0)||1;for(let j=0;j<4;j++){skinIdx[i*4+j]=a[j][0];skinW[i*4+j]=a[j][1]/sum}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(skinIdx,4));g.setAttribute('skinWeight',new T.BufferAttribute(skinW,4));
 const model=new T.SkinnedMesh(g,t.material);model.add(bones[0]);model.updateMatrixWorld(true);model.bind(new T.Skeleton(bones));
 model.scale.setScalar(n.height/H);model.castShadow=true;model.receiveShadow=true;model.frustumCulled=false;
 n.root.remove(n.model);n.root.add(model);n.model=model;n.bones=bones;n.robe=robe;n.gait=0;n.stride=0;
}
function fruitBasket(n,side=1){
 const p=group(n.root,side*.23,.72,.13);cyl(p,0xa87940,0,0,0,.16,.117,.17,16);cyl(p,0x684321,0,.09,0,.161,.161,.038,16);
 for(let i=0;i<9;i++)sphereLife(p,[0xe99223,0xb94428,0x7a9637][i%3],(i%3-1)*.075,.115+Math.floor(i/3)*.024,(Math.floor(i/3)-1)*.069,.049,.047,.05);
 mesh(p,new T.TorusGeometry(.145,.014,6,18,PI),0xbe9055,0,.074,0,0,0,0);
 p.visible=false;n.basket=p;
}
const homes=houseDoors.map(h=>({...h,point:h.door}));homes.push({x:74,z:-23,angle:0,door:[74.8,-20.5],point:[74.8,-20.5]});
function closestHome(p,exclude){
 return homes.filter(h=>h!==exclude).reduce((best,h)=>!best||Math.hypot(h.point[0]-p[0],h.point[1]-p[1])<Math.hypot(best.point[0]-p[0],best.point[1]-p[1])?h:best,null);
}
const homeTemple=closestHome([-43,-60]),homeWater=closestHome([14,-94]),homeMarket=closestHome([10,0]),homeMarket2=closestHome([-8,0],homeMarket);
const homeFarm=closestHome([-16,-64],homeTemple);
const lifeTarget=(point,kind,wait,face=null)=>({point,kind,wait,face});
const homeTarget=(h,kind='home',pause=8,offset=0)=>lifeTarget([h.point[0]+CMath(h.angle)*offset,h.point[1]-SMath(h.angle)*offset],kind,pause,h.angle+PI);
function itinerary(n,speed,targets,startWait=0){
 rigWalker(n);n.route={speed,targets,index:0,wait:startWait,path:null,seg:0,moving:false,visited:0,failures:0,state:'start',arrival:null};
}
itinerary(oldMan,1.03,[lifeTarget([-32.2,-54.25],'darshan',5.5,PI),homeTarget(homeTemple,'home',11,-.6)],.15);
itinerary(oldWoman,.94,[lifeTarget([-30.9,-54.25],'darshan',5.7,PI),homeTarget(homeTemple,'home',11,.65)],.8);
// Every generated residential door, including the player's house, is visited once per circuit.
let remaining=[...homes],ordered=[],cur=[wandering.root.position.x,wandering.root.position.z];
while(remaining.length){let at=0,dist=Infinity;for(let j=0;j<remaining.length;j++){let q=remaining[j].point,d=Math.hypot(q[0]-cur[0],q[1]-cur[1]);if(d<dist){dist=d;at=j}}
 let h=remaining.splice(at,1)[0];ordered.push(homeTarget(h,'bhiksha',1.65+(ordered.length%3)*.15));cur=h.point}
itinerary(wandering,1.23,ordered,.1);
// Water vessel is part of the original model. Model walks, bows to fill, then carries it home.
itinerary(waterWoman,1.17,[lifeTarget([2.4,-107.28],'fill water',4.2,PI),homeTarget(homeWater,'deliver water',8)],.2);
fruitBasket(buyerMan,1);fruitBasket(buyerWoman,-1);fruitBasket(farmWoman,-1);farmWoman.basket.visible=true;
itinerary(buyerMan,1.36,[lifeTarget([8.3,-8.0],'buy fruit',3.6,PI),homeTarget(homeMarket,'home',9)],.1);
itinerary(buyerWoman,1.25,[lifeTarget([10.0,-8.5],'buy fruit',4.7,PI),homeTarget(homeMarket2,'home',10)],.75);
itinerary(farmWoman,1.56,[lifeTarget([144,-22],'farm gate',.3,0),homeTarget(homeFarm,'deliver produce',10),lifeTarget([144,-22],'farm gate',.3,PI),lifeTarget([144,-33],'collect produce',7,PI)],.3);
// Initial state position is snapped onto the nav mesh only if the original position is obstructed.
for(let n of moving){let id=snap([n.root.position.x,n.root.position.z]);if(id>=0&&!clearAt(n.root.position.x,n.root.position.z,.22,null)){let [a,b]=coords(id);n.root.position.set(a,groundFor(a,b)+.012,b)}}
function faceNPC(n,a,dt){let d=a-n.root.rotation.y;n.root.rotation.y+=Math.atan2(SMath(d),CMath(d))*Math.min(1,dt*5.7)}
function lifeWalkTick(dt){
 for(let n of moving){
  if(n.khShelter||n.v8Fallen||n.v8DodgeUntil>life)continue;const r=n.route,p=n.root.position;let t=r.targets[r.index];
  let motion=false,activity=r.state;
  if(r.wait>0){r.wait=Math.max(0,r.wait-dt);if(r.arrival&&t.face!==null)faceNPC(n,t.face,dt);
   if(r.wait===0&&r.arrival){r.index=(r.index+1)%r.targets.length;r.arrival=null;r.state='walking';r.path=null;t=r.targets[r.index]}
  }else{
   if(!r.path){
    const steps=[[2.4,-105.0],[2.4,-105.18],[2.4,-105.60],[2.4,-106.02],[2.4,-106.44],[2.4,-106.86],[2.4,-107.28]];
    if(n===waterWoman&&t.kind==='fill water'){r.path=navPath([p.x,p.z],steps[0]);if(r.path)r.path.push(...steps)}
    else if(n===waterWoman&&p.z<-105.07){r.path=navPath(steps[0],t.point);if(r.path)r.path=[...steps.slice().reverse(),...r.path]}
    else r.path=navPath([p.x,p.z],t.point);
    r.seg=0;
    if(!r.path){r.failures++;r.index=(r.index+1)%r.targets.length;r.wait=.35;continue}
    r.state='walking';
   }
   let remain=r.speed*dt;
   while(remain>0&&r.seg<r.path.length){
    let [a,b]=r.path[r.seg],dx=a-p.x,dz=b-p.z,d=Math.hypot(dx,dz);
    if(d<.035){r.seg++;continue}
    const step=Math.min(remain,d);
    faceNPC(n,Math.atan2(dx,dz),dt);
    p.x+=dx/d*step;p.z+=dz/d*step;remain-=step;motion=true;
    if(d-step<.04)r.seg++;
   }
   if(r.seg>=r.path.length){
    r.path=null;r.arrival=true;r.wait=t.wait;r.state=t.kind;r.visited++;activity=t.kind;motion=false;
    if(n.basket&&t.kind==='buy fruit')n.basket.visible=true;
    if(n.basket&&(t.kind==='home'||t.kind==='deliver produce'))n.basket.visible=false;
    if(n.basket&&t.kind==='collect produce')n.basket.visible=true;
   }
  }
  p.y=blend(p.y,groundFor(p.x,p.z)+.012,Math.min(1,dt*11));
  r.moving=motion;n.gait+=dt*(motion?r.speed*6.0:0);
  n.stride=blend(n.stride,motion?1:0,Math.min(1,dt*8));let s=n.stride,phase=n.gait,b=n.bones,amp=n.robe?.27:.46;
  const wave=SMath(phase),k=CMath(phase);
  b[3].rotation.x=amp*wave*s;b[4].rotation.x=-amp*wave*s;
  b[5].rotation.x=.52*Math.max(0,-k)*s;b[6].rotation.x=.52*Math.max(0,k)*s;
  let bow=r.state==='fill water'&&r.wait>0?SMath(PI*clip01(r.wait/4.2))*.69:r.state==='darshan'&&r.wait>0?.11:r.state==='bhiksha'&&r.wait>0?.08:0;
  b[1].rotation.x=bow+.023*wave*s;b[1].rotation.y=.06*wave*s;b[2].rotation.x=-bow*.38+.025*SMath(life*1.8);
  n.model.position.y=.014*Math.abs(wave)*s-(r.state==='fill water'?bow*.12:0);
  if(n.basket){n.basket.rotation.x=.08*wave*s;n.basket.position.y=.72+.014*Math.abs(wave)*s}
 }
 for(let i=0;i<steam.length;i++){let q=steam[i],t=(life*.52+i*.2)%1;q.position.set(sx+1.18+SMath(t*3+i)*.035,1.14+t*.57,sz+.34+CMath(t*4+i)*.04);q.scale.set(.034+t*.075,.06+t*.056,.034+t*.075);q.material.opacity=.15*(1-t)}
}
tick(lifeWalkTick);
// Keep the original fast-travel points but frame the new locations naturally.
const templeStop=stops.find(s=>s.name==='गणेश मंदिर');Object.assign(templeStop,{a:-32.2,b:-49.25,w:.045,h:.055});
const ghatStop=stops.find(s=>s.name.startsWith('नदी घाट'));Object.assign(ghatStop,{a:0,b:-100.92,w:0,h:-.035});
const marketStop=stops.find(s=>s.name.startsWith('फळ बाजार'));if(clearAt(5.25,-4.1,.25,null))Object.assign(marketStop,{a:5.25,b:-4.1,w:-.78,h:-.06});
const chaiStop=stops.find(s=>s.name.startsWith('Kaka Chai'));
for(let a of [3.8,3.4,2.9]){const tx=sx+a,tz=sz;if(clearAt(tx,tz,.26,null)){Object.assign(chaiStop,{a:tx,b:tz,w:PI/2,h:-.06});break}}

travel(stops[4]);
let inside=false,hall,eye,px,pz,limits=[],roomShots=[window.KHAssets["textures/payload-014"], window.KHAssets["textures/payload-015"], window.KHAssets["textures/payload-016"], window.KHAssets["textures/payload-017"], window.KHAssets["textures/payload-018"], window.KHAssets["textures/payload-019"], window.KHAssets["textures/payload-020"], window.KHAssets["textures/payload-021"], window.KHAssets["textures/payload-022"], window.KHAssets["textures/payload-023"], window.KHAssets["textures/payload-024"], window.KHAssets["textures/payload-025"], window.KHAssets["textures/payload-026"], window.KHAssets["textures/payload-027"], window.KHAssets["textures/payload-028"], window.KHAssets["textures/payload-029"], window.KHAssets["textures/payload-030"], window.KHAssets["textures/payload-031"], window.KHAssets["textures/payload-032"], window.KHAssets["textures/payload-033"], window.KHAssets["textures/payload-034"], window.KHAssets["textures/payload-035"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-036"], window.KHAssets["textures/payload-037"], window.KHAssets["textures/payload-038"], window.KHAssets["textures/payload-039"], window.KHAssets["textures/payload-040"], window.KHAssets["textures/payload-041"], window.KHAssets["textures/payload-042"], window.KHAssets["textures/payload-043"], window.KHAssets["textures/payload-044"], window.KHAssets["textures/payload-045"], window.KHAssets["textures/payload-046"], window.KHAssets["textures/payload-047"], window.KHAssets["textures/payload-048"], window.KHAssets["textures/payload-049"], window.KHAssets["textures/payload-050"], window.KHAssets["textures/payload-051"], window.KHAssets["textures/payload-052"], window.KHAssets["textures/payload-053"], window.KHAssets["textures/payload-054"], window.KHAssets["textures/payload-055"], window.KHAssets["textures/payload-056"], window.KHAssets["textures/payload-057"], window.KHAssets["textures/payload-058"], window.KHAssets["textures/payload-059"], window.KHAssets["textures/payload-060"], window.KHAssets["textures/payload-061"], window.KHAssets["textures/payload-062"], window.KHAssets["textures/payload-063"], window.KHAssets["textures/payload-064"], window.KHAssets["textures/payload-065"], window.KHAssets["textures/payload-066"], window.KHAssets["textures/payload-067"], window.KHAssets["textures/payload-068"], window.KHAssets["textures/payload-069"], window.KHAssets["textures/payload-070"], window.KHAssets["textures/payload-071"], window.KHAssets["textures/payload-072"], window.KHAssets["textures/payload-073"], window.KHAssets["textures/payload-074"], window.KHAssets["textures/payload-075"], window.KHAssets["textures/payload-076"], window.KHAssets["textures/payload-077"], window.KHAssets["textures/payload-078"], window.KHAssets["textures/payload-079"], window.KHAssets["textures/payload-080"], window.KHAssets["textures/payload-081"], window.KHAssets["textures/payload-082"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-083"], window.KHAssets["textures/payload-084"], window.KHAssets["textures/payload-085"], window.KHAssets["textures/payload-086"], window.KHAssets["textures/payload-087"], window.KHAssets["textures/payload-088"], window.KHAssets["textures/payload-089"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-090"], window.KHAssets["textures/payload-091"], window.KHAssets["textures/payload-092"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-093"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-094"], window.KHAssets["textures/payload-095"], window.KHAssets["textures/payload-096"], window.KHAssets["textures/payload-097"], window.KHAssets["textures/payload-098"], window.KHAssets["textures/payload-099"], window.KHAssets["textures/payload-100"], window.KHAssets["textures/payload-101"], window.KHAssets["textures/payload-102"], window.KHAssets["textures/payload-103"], window.KHAssets["textures/payload-104"], window.KHAssets["textures/payload-105"], window.KHAssets["textures/payload-106"], window.KHAssets["textures/payload-107"], window.KHAssets["textures/payload-108"], window.KHAssets["textures/payload-109"], window.KHAssets["textures/payload-110"], window.KHAssets["textures/payload-111"], window.KHAssets["textures/payload-112"], window.KHAssets["textures/payload-113"], window.KHAssets["textures/payload-114"], window.KHAssets["textures/payload-115"], window.KHAssets["textures/payload-116"], window.KHAssets["textures/payload-117"], window.KHAssets["textures/payload-118"], window.KHAssets["textures/payload-119"], window.KHAssets["textures/payload-120"], window.KHAssets["textures/payload-121"], window.KHAssets["textures/payload-122"]]
function buildHouse(){
 hall=new T.Scene();hall.background=new T.Color(0xf7eee1);eye=new T.PerspectiveCamera(73,1,.045,35)
 hall.add(new T.HemisphereLight(0xfffaff,0xd3b48e,1.62))
 const wood=0x613e32,cream=0xfff7eb,metal=0x93969c,dark=0x282531,maroon=0x702842
 function B(c,x,y,z,w,h,d,solid=false){
 let m=new T.Mesh(new T.BoxGeometry(w,h,d),c.isMaterial?c:new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);hall.add(m)
 if(solid)limits.push([x,z,w/2+.19,d/2+.19]);return m}
 function wall(x,z,w,d){B(cream,x,1.55,z,w,3.1,d,true);B(0x937b69,x,.075,z,w+.02,.15,d+.02)}
 function fabric(colors,n,style){
 let a=document.createElement('canvas');a.width=a.height=512;let c=a.getContext('2d')
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){let x=i*64,y=j*64;c.fillStyle=colors[(i*5+j*3+i*j)%colors.length];c.fillRect(x,y,65,65);c.strokeStyle='#61413455';c.strokeRect(x,y,64,64)
 if(style){c.fillStyle='#fff5d899';for(let t=0;t<6;t++){c.beginPath();c.arc(x+32+12*Math.sin(t*1.047),y+32+12*Math.cos(t*1.047),7,0,7);c.fill()}}}
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);return new T.MeshLambertMaterial({map:t})}
 const cover=fabric(['#8c2658','#451757','#df535d','#ffbd54','#157b84'],1,true)
 B(fabric(['#c39e72','#ecd3ae','#dfbc91','#e8c79b','#cda579'],3,false),0,-.08,0,12,.16,14)
 B(cream,0,3.16,0,12,.12,14)
 wall(0,-7,12,.12);wall(0,7,12,.12);for(let s of [-1,1])wall(6*s,0,.12,14)
 for(let [a,b] of [[-6,-3],[-1.65,-.69],[.69,1.65],[3,6]])wall((a+b)/2,-1,b-a,.15)
 wall(-1.4,-4,.14,6);wall(1.4,-4,.14,6)
 for(let [a,b] of [[-6,-.8],[.8,6]])wall((a+b)/2,4,b-a,.15)
 for(let [x,z] of [[0,4],[-2.32,-1],[2.32,-1],[0,-1]]){
 for(let s of [-1,1])B(wood,x+s*.67,1.15,z,.10,2.3,.21)
 B(wood,x,2.32,z,1.44,.13,.21);B(cream,x,2.74,z,1.46,.71,.15)}
 for(let [x,z] of [[0,5.4],[-3,1.6],[3,1.6],[-3.8,-4],[3.8,-4],[0,-4]]){
 let light=new T.PointLight(0xffefd5,3.4,7,1.5);light.position.set(x,2.68,z);hall.add(light);B(new T.MeshBasicMaterial({color:0xffffee}),x,3.06,z,1,.06,.21)}
 function win(x,z){B(wood,x,1.72,z,1.95,1.56,.09);B(new T.MeshBasicMaterial({color:0xc3dde1}),x,1.72,z+.06,1.82,1.41,.05)
 for(let i=-4;i<=4;i++)B(dark,x+i*.2,1.72,z+.1,.022,1.4,.023)}
 win(-3.8,-6.9);win(4,-6.9);win(-3.4,4.1)
 for(let i=0;i<27;i++)B(dark,-3.25+i*.25,1.5,6.89,.041,3,.04)
 for(let i=0;i<8;i++)B(0x968579,3+i*.36,.1+i*.12,5.5,.38,.2+i*.24,1.45,true)
 for(let i=0;i<4;i++)B(wood,-3,.18+.27*i,4.43,1.4,.07,.5,true)
 for(let i=0;i<6;i++)B(i%2?dark:0x81574b,-3.48+i%3*.4,.28+Math.floor(i/3)*.27,4.43,.21,.12,.32)
 // Living room
 for(let z of [.15,1.26,2.37]){
 B(wood,-4.95,.29,z,1.35,.5,1.07,true);B(maroon,-5.52,.79,z,.35,1.09,1.07)
 B(cover,-4.85,.58,z,1,.15,1.04);B(0xb25665,-5.21,.89,z,.32,.56,.71).rotation.z=.2}
 B(wood,-2.92,.42,1.21,1.04,.11,1.89,true);B(0xdacac4,-2.92,.49,1.21,.93,.03,1.75)
 for(let i of [-1,1])for(let j of [-1,1])B(wood,-2.92+i*.4,.21,1.21+j*.8,.08,.42,.08)
 B(wood,2.64,.35,3.66,3.17,.7,.49,true);B(dark,2.64,1.61,3.66,2.42,1.38,.12,true)
 const photo=(i)=>{let map=new T.TextureLoader().load(roomShots[i]);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map})}
 B(photo(48),2.64,1.61,3.58,2.28,1.24,.02)
 B(wood,5.36,1.12,.51,.94,2.24,2.74,true)
 for(let j=0;j<5;j++){B(metal,4.86,.38+j*.4,.5,.28,.039,2.65);for(let i=0;i<5;i++)B(i%2?0xdfbf72:cream,4.79,.54+j*.4,-.5+i*.5,.14,.25,.15)}
 B(photo(2),-2.61,1.74,3.9,1.7,.92,.03)
 // Kitchen
 B(metal,-5.41,1,-2.12,.98,2,1.03,true);B(dark,-4.9,1.52,-2.12,.04,.04,1)
 for(let j=0;j<4;j++){B(metal,-5.58,.53+j*.47,-4.31,.72,.044,2.3,true)
 for(let i=0;i<6;i++)B(i%2?metal:0xbfc1bd,-5.51,.7+j*.47,-5.19+i*.35,.28,.29,.31)}
 B(0x987453,-3.72,.46,-6.39,4.35,.92,1,true);B(dark,-3.72,.96,-6.39,4.49,.1,1.08)
 B(metal,-2.43,1.07,-6.32,1.19,.15,.69);for(let x of [-2.72,-2.17])B(dark,x,1.17,-6.32,.36,.06,.36)
 B(metal,-4.4,1.03,-6.4,.93,.06,.63);B(metal,-4.4,1.24,-6.76,.07,.45,.09)
 // Washroom
 B(fabric(['#6295a9','#92beca','#bedbe5'],1,false),0,1,-6.88,2.7,2,.09)
 for(let i=0;i<2;i++)cyl(hall,i?0xc34638:0x418daf,i-.5,.26,-6,.31,.24,.51,24)
 B(metal,0,1.09,-6.65,.08,.16,.39);B(cream,.94,.65,-3,.76,1.3,.76,true)
 // Bedroom and study
 B(wood,3.09,.3,-5.28,2.52,.6,3.05,true);B(cover,3.09,.67,-5.28,2.56,.23,3.1)
 for(let x of [2.49,3.69])B(0xffeca3,x,.87,-6.33,1,.2,.58)
 B(wood,1.66,.76,-5.28,.13,1.48,3.1)
 B(0xf3cf84,5.4,.78,-3.86,1,.1,3.58,true)
 for(let z of [-5.45,-2.29])B(wood,5.4,.39,z,.92,.78,.1)
 B(dark,5.47,1.23,-3,.09,.77,1.27);B(photo(136),5.41,1.23,-3,.02,.68,1.15)
 B(dark,5.12,.86,-3,.34,.05,.95);B(dark,4.42,.51,-2.95,.67,.16,.72,true);B(dark,4.13,1,-2.95,.15,1,.71);B(metal,4.42,.25,-2.95,.1,.5,.1)
}
function indoors(on){
 if(on&&!hall)buildHouse()
 inside=on;keys={};pointer=null;document.body.classList.toggle('indoors',on);$('photos').hidden=true
 if(on){px=0;pz=6.31;yaw=0;pitch=-.12;$('ring').hidden=true;rideHint.hidden=true}
 else{x=75.3;z=-19;yaw=.19;pitch=.02;dirty=true}
 $('enterHouse').hidden=on
}
function houseFrame(dt){
 let v=k=>Number(!!keys[k]),a=v('KeyW')-v('KeyS'),b=v('KeyD')-v('KeyA')
 yaw+=dt*1.8*(v('ArrowLeft')-v('ArrowRight'));pitch=clamp(pitch+dt*(v('ArrowUp')-v('ArrowDown')),-1.36,1.36)
 let valid=(x,z)=>!limits.some(([u,w,h,d])=>Math.abs(x-u)<h&&Math.abs(z-w)<d)
 let oldPX=px,oldPZ=pz;let speed=(keys.ShiftLeft||keys.ShiftRight)?3.5:1.96;let u=px+dt*speed*(b*Math.cos(yaw)-a*Math.sin(yaw)),w=pz-dt*speed*(a*Math.cos(yaw)+b*Math.sin(yaw))
 if(valid(u,pz))px=u;if(valid(px,w))pz=w
 if(pz>6.59&&Math.abs(px)<1){indoors(false);return}
 $('stamp').textContent=pz>4?'Veranda':pz>-1?'Living room':px<-1.4?'Kitchen':px>1.4?'Bedroom · Study':'Washroom'
 eye.aspect=camera.aspect;eye.updateProjectionMatrix();eye.position.set(px,1.57,pz);eye.rotation.set(pitch,yaw,0,'YXZ')
 if(!indoorAvatar){indoorAvatar=makeAvatar(hall);v13ApplyAvatar(indoorAvatar);}let ih=indoorAvatar.nodes.find(n=>n.name==="Head");ih.scale.copy(headScale);indoorAvatar.r.visible=true;avatarPose(indoorAvatar,px,pz,0,dt,Math.hypot(px-oldPX,pz-oldPZ)>.002);if(thirdPerson){indoorAvatar.r.updateMatrixWorld(true);chase(eye,px,pz,0,true)}else{indoorAvatar.r.rotation.y=yaw+PI;indoorAvatar.r.updateMatrixWorld(true);eye.position.copy(ih.getWorldPosition(new T.Vector3())).add(new T.Vector3(-Math.sin(yaw)*.24,.09,-Math.cos(yaw)*.24));ih.scale.setScalar(.001);eye.updateMatrixWorld(true);}v9IndoorTick(dt);v12PlayerProps(indoorAvatar,dt,true);renderer.setRenderTarget(null);renderer.render(hall,eye)
}
$('enterHouse').onclick=()=>indoors(true);$('leave').onclick=()=>indoors(false)
$('viewer').onclick=()=>{keys={};$('photos').hidden=false;$('slide').oninput()}
$('slide').max=roomShots.length-1;$('slide').oninput=()=>$('still').src=roomShots[$('slide').value]
$('back3').onclick=()=>$('photos').hidden=true
$('wide').onclick=async()=>{try{if(document.fullscreenElement)return document.exitFullscreen();await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{message('Rotate phone to landscape')}}
for(let el of document.querySelectorAll('[data-key]')){
 let code='Key'+el.dataset.key
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);window.onkeydown({code,preventDefault(){}})}
 el.onlostpointercapture=()=>keys[code]=false
}


// Village life expansion
const expansion={};
function lifePlace(name,u,v,w=0){destination(name,u,v,w);point(u,v,name);iconTypes.push('shop')}
function safeNear(u,v,r=1){for(let d=0;d<22;d+=1.5)for(let i=0;i<16;i++){let a=i*PI/8,X=u+d*Math.sin(a),Z=v+d*Math.cos(a);if(clearAt(X,Z,r,null))return [X,Z]}return [u,v]}
function driveLife(f,mode,model,solids=[],height=2,max=7,passenger=false){
 if(controlled||mounted)return;let vel=0,initial=[f.u,f.v,f.heading,f.i,f.wait];f.manual=!passenger;
 pilot({name:mode,vehicle:{f,model,height,passenger},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
 if(!passenger){let throttle=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(throttle);vel+=(throttle*max*(1+.24*boost)-vel)*Math.min(1,dt*(2.4+.84*boost));if(keys.Space)vel*=Math.max(0,1-dt*8);f.heading+=(+!!keys.KeyD-+!!keys.KeyA)*dt*1.05*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1);let u=f.u+Math.sin(f.heading)*vel*dt,v=f.v+Math.cos(f.heading)*vel*dt;let saved=solids.map(b=>b[0]);solids.forEach(b=>b[0]=99999);let ok=clearAt(u,v,.65,f);solids.forEach((b,i)=>b[0]=saved[i]);if(ok){f.u=u;f.v=v}else vel=0;f.speed=Math.abs(vel)}
 if(model){model.position.set(f.u,ridgeHeight(f.u,f.v),f.v);model.rotation.y=f.heading}
 x=f.u;z=f.v;yaw=f.heading+PI;camera.position.set(x+Math.sin(f.heading)*.9,ridgeHeight(x,z)+height,z+Math.cos(f.heading)*.9);camera.rotation.set(-.035,yaw,0,'YXZ');where(x,z,yaw)
 },exit(){f.manual=false;let a=f.heading;[x,z]=safeNear(f.u+Math.cos(a)*3.4,f.v-Math.sin(a)*3.4,.4);if(!passenger&&f.route){let best=0,d=Infinity;f.route.forEach((p,i)=>{let q=Math.hypot(p[0]-f.u,p[1]-f.v);if(q<d){d=q;best=i}});f.i=best;f.wait=0}yaw=a+PI;pitch=0}})
}
const busLife=villageTraffic.bus;
action(()=>busLife.u,()=>busLife.v,6,'Ride BEST bus · U',()=>driveLife(busLife,'ST Passenger',null,[],2.65,7,true),'KeyU');
action(()=>busLife.u,()=>busLife.v,6,'Drive BEST bus · I',()=>{if(busLife.speed>.2){message('Wait until the ST bus stops');return;}driveLife(busLife,'ST Driver',null,busLife.solids,2.65,8)},'KeyI');
for(let [f,m] of [[fieldTractor,fieldModel],[mountainTractor,transportModel]])action(()=>f.u,()=>f.v,5,'Drive tractor · U',()=>driveLife(f,'Tractor Driver',null,m.solids,2.45,5),'KeyU');
// Moving auto uses the established bus road loop, with a shorter vehicle and independent timing.
const autoLife=routeFollower(trafficRoutes.bus,5.4,6,Math.floor(trafficRoutes.bus.path.length*.31));
const autoLifeModel=group(street);makeVehicleModel('auto-rickshaw',autoLifeModel,2.58,1.05,1.03);vehicleGroundShadow(autoLifeModel,1.75,3.2);
const autoLive=liveDestination('Auto · Live ride',autoLife,3);
tick(dt=>{if(!autoLife.manual)autoLife.step(dt,Math.hypot(autoLife.u-x,autoLife.v-z)<4&&!controlled&&((x-autoLife.u)*Math.sin(autoLife.heading)+(z-autoLife.v)*Math.cos(autoLife.heading))>0);autoLifeModel.position.set(autoLife.u,ridgeHeight(autoLife.u,autoLife.v),autoLife.v);autoLifeModel.rotation.y=autoLife.heading;autoLive()});
action(()=>autoLife.u,()=>autoLife.v,4,'Auto passenger · U',()=>driveLife(autoLife,'Auto Passenger',autoLifeModel,[],1.65,5,true),'KeyU');action(()=>autoLife.u,()=>autoLife.v,4,'Auto driver · I',()=>driveLife(autoLife,'Auto Driver',autoLifeModel,[],1.65,6),'KeyI');
// Farmhouse and barber, with opening doors and accessible porch.
function lifeBuilding(name,u,v,barber=false){[u,v]=safeNear(u,v,3.2);let g=group(street,u,ridgeHeight(u,v),v);let wall=barber?0xf0d2a0:0xe6d4a6;box(g,wall,-2.45,1.4,0,.2,2.8,4);box(g,wall,2.45,1.4,0,.2,2.8,4);box(g,wall,0,1.4,-2,5,2.8,.2);for(let q of [-1,1])box(g,wall,q*1.55,1.4,2,1.8,2.8,.2);box(g,0xb34d30,0,2.95,0,5.5,.22,4.6);box(g,0x9b8267,0,.06,0,5,.12,4);let hinge=group(g,-.65,0,2.12);box(hinge,0x795139,.65,1.08,0,1.3,2.16,.09);let open=false;let collision=[u,v+2.12,.65,.12];blocks.push(collision);for(let q of [-1,1])blocks.push([u+q*2.45,v,.14,2],[u+q*1.55,v+2,.9,.14]);blocks.push([u,v-2,2.5,.14]);banner(g,name,0,2.55,2.15,3.8,.35);box(g,0x72513b,-1.3,.48,-.9,1.7,.85,.65);if(barber){box(g,0xb9d6dc,0,1.65,-1.85,1.4,1,.04);box(g,0x843b32,0,.65,0,.7,.2,.7);box(g,0x843b32,0,1,.34,.7,.7,.14);cyl(g,0x8d8d8d,0,.3,0,.16,.25,.6)}else{box(g,0xbfae85,1.3,.5,-.8,1.4,.7,1.8);box(g,0xf1e4cf,1.3,.9,-.8,1.4,.12,1.8)}action(u,v+2.7,3,()=>open?'Close door':'Open door',()=>{open=!open;collision[0]=open?99999:u});tick(dt=>{hinge.rotation.y+=((open?-PI/2:0)-hinge.rotation.y)*Math.min(1,dt*7)});lifePlace(name,u,v+4,0);return [u,v]}
expansion.farmhouse=lifeBuilding('Gawarguru Farmhouse',163,-32);// Original low-mid-poly rural salon built from the user's turnaround reference.
function v12SalonBuild(){
 let seed=812734;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(draw,size=512){let c=document.createElement('canvas');c.width=c.height=size;let g=c.getContext('2d');draw(g,size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 function matTex(t,rough=.9,metal=0){return new T.MeshStandardMaterial({map:t,roughness:rough,metalness:metal})}
 function plaster(base){return tex((g,n)=>{
  g.fillStyle=base;g.fillRect(0,0,n,n);for(let i=0;i<4300;i++){let k=rand();g.fillStyle=k>.52?'rgba(79,55,39,0.055)':'rgba(246,229,191,0.10)';g.fillRect(rand()*n,rand()*n,2+rand()*11,2+rand()*8)}
  // Large worn patches, exposed brick and uneven cracked plaster.
  for(let j=0;j<16;j++){let x=rand()*n,y=j<10?n*(.62+rand()*.38):rand()*n,r=25+rand()*55;g.save();g.beginPath();for(let k=0;k<12;k++){let a=k*Math.PI*2/12,rr=r*(.62+.42*rand());let u=x+Math.cos(a)*rr,v=y+Math.sin(a)*rr;k?g.lineTo(u,v):g.moveTo(u,v)}g.closePath();g.clip();g.fillStyle='#b6a28c';g.fillRect(x-r,y-r,2*r,2*r);for(let row=Math.floor((y-r)/23);row<(y+r)/23;row++){for(let col=-1;col<13;col++){let u=col*48+(row%2)*24,v=row*23;g.fillStyle=['#965f4b','#ac7559','#bf8d70','#a66a52','#b58263'][Math.floor(rand()*5)];g.fillRect(u+1,v+1,45,20);g.fillStyle='#e2b9a044';g.fillRect(u+3,v+2,41,2)}}g.restore()}
  g.strokeStyle='#635c514a';g.lineWidth=1.3;for(let i=0;i<13;i++){let x=rand()*n,y=rand()*n;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rand()-.45)*23;y+=6+rand()*17;g.lineTo(x,y)}g.stroke()}let grad=g.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#ffffff10');grad.addColorStop(.8,'#00000000');grad.addColorStop(1,'#34201350');g.fillStyle=grad;g.fillRect(0,0,n,n);
 })}
 const blue=matTex(plaster('#87afa5')),cream=matTex(plaster('#c5b49a')),wood=finish('wood',0x6b4b31),woodLight=finish('wood',0x96744b),concrete=finish('block',0xb7a48a),iron=new T.MeshStandardMaterial({color:0x4b4e49,roughness:.53,metalness:.48}),chrome=new T.MeshStandardMaterial({color:0xb9b9af,roughness:.25,metalness:.72}),leather=new T.MeshStandardMaterial({color:0x392f2d,roughness:.77}),rubber=mat(0x242725,.86),bamboo=finish('wood',0xb08a54),black=mat(0x1b2623,.83);
 let roofMat=matTex(tex((g,n)=>{g.fillStyle='#9c9990';g.fillRect(0,0,n,n);for(let j=0;j<90;j++){g.fillStyle=['#83452950','#ac674856','#debc8b55','#54362444'][Math.floor(rand()*4)];g.fillRect(rand()*n,rand()*n,6+rand()*70,12+rand()*160)}for(let j=0;j<26;j++){let x=j*n/26;let gr=g.createLinearGradient(x,0,x+n/26,0);gr.addColorStop(0,'#3a332d88');gr.addColorStop(.42,'#cfd1cc65');gr.addColorStop(1,'#4a3c2d60');g.fillStyle=gr;g.fillRect(x,0,n/26,n)}for(let i=0;i<1000;i++){g.fillStyle='#52332137';g.fillRect(rand()*n,rand()*n,1+rand()*3,1+rand()*6)}}),.83,.3);
 // Search near the old salon with a clear doorway and enough room for the lean-to.
 const origin=safeNear(-17,19,3.2);let best=null;for(let r=0;r<=15;r+=1.5)for(let k=0;k<(r===0?1:12);k++)for(let a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  let u=origin[0]+r*Math.cos(k*Math.PI/6),v=origin[1]+r*Math.sin(k*Math.PI/6),C=Math.cos(a),S=Math.sin(a),loc=(lx,lz)=>[u+C*lx+S*lz,v-S*lx+C*lz];
  const corners=[[-2.6,-2.2],[2.6,-2.2],[-2.6,2.6],[2.6,2.6],[4.05,-1.4],[4.05,1.35],[0,3.3],[-3.05,2.0],[0,0]];
  if(!corners.every(([p,q])=>{let [px,pz]=loc(p,q);return clearAt(px,pz,.28,null)&&!fields.some(([fx,fz,fw,fd])=>Math.abs(px-fx)<fw/2+.8&&Math.abs(pz-fz)<fd/2+.8)})||roadNear(u,v,2.1))continue;
  const near=[3.5,4.6,6].some(z=>roadNear(...loc(0,z),.4));let score=r+(near?0:2.5);
  if(!best||score<best.score)best={u,v,a,score};
 }
 const {u,v,a}=best||{u:origin[0],v:origin[1],a:0};let root=group(street,u,ridgeHeight(u,v),v);root.rotation.y=a;root.userData.asset='Rustic village hair salon / Reference build';let C=Math.cos(a),S=Math.sin(a);
 const world=(x,z)=>[u+C*x+S*z,v-S*x+C*z],B=(m,x,y,z,w,h,d,...rot)=>box(root,m,x,y,z,w,h,d,...rot),Y=(m,x,y,z,rt,rb,h,n=12,...r)=>cyl(root,m,x,y,z,rt,rb,h,n,...r),R=(m,x,y,z,x2,y2,z2,r)=>rod3(root,m,x,y,z,x2,y2,z2,r);
 const solid=(x,z,w,d)=>{let [p,q]=world(x,z);blocks.push([p,q,Math.abs(C)*w/2+Math.abs(S)*d/2,Math.abs(S)*w/2+Math.abs(C)*d/2])};
 B(finish('block',0xa28b6c),.6,.035,0,7.25,.07,5.75);B(concrete,0,.105,0,4.95,.21,4.8);B(concrete,0,.065,2.62,2.55,.13,.54);
 // Three walls and open front with weathered columns.
 B(cream,0,1.51,-2.16,4.72,2.62,.22);solid(0,-2.16,4.72,.22);
 B(blue,-2.34,1.51,0,.22,2.62,4.45);solid(-2.34,0,.22,4.45);
 B(cream,2.34,1.51,-.8,.22,2.62,2.85);B(cream,2.34,1.51,1.57,.22,2.62,1.30);solid(2.34,0,.22,4.45);
 B(cream,2.34,.60,.74,.22,.70,1.14);B(cream,2.34,2.46,.74,.22,.72,1.14);
 for(let side of [-1,1]){B(blue,side*2.06,1.51,2.15,.56,2.62,.22);solid(side*2.06,2.15,.56,.22);B(wood,side*1.78,1.50,2.17,.13,2.60,.14);R(wood,side*1.78,2.24,2.18,side*1.35,2.74,2.18,.045)}
 B(wood,0,2.77,2.15,4.80,.18,.19);B(wood,0,2.76,-2.17,4.85,.17,.17);
 // Side window recess with wood bars.
 B(wood,2.47,1.54,.74,.08,1.10,1.16);B(black,2.52,1.54,.74,.025,.91,.95);
 for(let k=0;k<6;k++)B(iron,2.55,1.54,.32+k*.168,.035,.94,.028);
 B(wood,2.58,1.04,.74,.22,.08,1.24);
 // Gable panels and corrugated roof: two sloping sides; real raised ribs.
 for(let sign of [-1,1]){
   const h=group(root,0,3.11,sign*1.30);h.rotation.x=sign*.235;
   box(h,roofMat,0,0,0,5.46,.09,2.85);
   for(let i=0;i<31;i++){let x=-2.63+i*.175;box(h,roofMat,x,.081,0,.078,.077,2.84)}
   for(let x of [-1.9,0,1.9]){rod3(h,bamboo,x,.15,-1.39,x,.15,1.39,.047)}
   rod3(h,bamboo,-2.70,.15,sign*.95,2.70,.15,sign*.95,.046);
   for(let j=0;j<5;j++){let stone=mesh(h,new T.DodecahedronGeometry(.13+rand()*.075,0),mat(0x7d7566,.96),-2.2+j*1.04+(rand()-.5)*.15,.18,sign*(.58+rand()*.17));stone.scale.set(1.35,.76,.90);stone.rotation.y=rand()*3}
 }
 B(roofMat,0,3.49,0,5.58,.12,.20);
 // Fill roof-end triangular gables.
 for(let q of [-1,1]){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([q*2.34,2.81,-2.14,q*2.34,2.81,2.14,q*2.34,3.34,0],3));geo.computeVertexNormals();let m=cream.clone();m.side=T.DoubleSide;mesh(root,geo,m,0,0,0)}
 for(let q of [-1,1])R(wood,q*1.60,2.77,2.12,q*1.60,2.89,2.88,.045);B(wood,0,2.98,2.88,3.73,.49,.12);banner(root,'गाँव हेयर कटिंग सैलून',0,2.98,2.95,3.61,.40,'#dfd0b7','#71352a');
 // Interior vintage mirror (reflective-tinted surface, no expensive second render).
 let mirrorTex=tex((g,n)=>{let gr=g.createLinearGradient(0,0,n,n);gr.addColorStop(0,'#7c9b99');gr.addColorStop(.28,'#bfcfca');gr.addColorStop(.55,'#95b0b0');gr.addColorStop(1,'#d7ddca');g.fillStyle=gr;g.fillRect(0,0,n,n);g.fillStyle='#ffffff3a';for(let x of [55,180]){g.beginPath();g.moveTo(x,0);g.lineTo(x+45,0);g.lineTo(x+n*.7,n);g.lineTo(x+n*.65,n);g.fill()}},256);
 B(wood,-.48,1.81,-1.985,1.40,1.21,.12);mesh(root,new T.PlaneGeometry(1.22,1.03),new T.MeshStandardMaterial({map:mirrorTex,roughness:.19,metalness:.43}),-.48,1.81,-1.914);
 B(wood,-.20,1.01,-1.76,2.22,.13,.57);for(let x of [-1.1,.75])B(wood,x,.57,-1.85,.10,.77,.12);solid(-.20,-1.77,2.22,.56);
 let whiteGlow=new T.MeshStandardMaterial({color:0xe9eadb,emissive:0xd9e7db,emissiveIntensity:.75,roughness:.45});B(whiteGlow,-.48,2.51,-1.87,1.16,.072,.095);let lamp=new T.PointLight(0xffe4bb,8,5.4,2);lamp.position.set(-.35,2.44,-1.42);root.add(lamp);
 // Radio and stacked shelves with original bottles.
 function bottle(x,y,z,c,h=.19){Y(c,x,y+h*.42,z,.039,.05,h*.84,10);Y(0x32352f,x,y+h*.9,z,.027,.031,h*.24,10)}
 for(let j=0;j<3;j++){B(wood,1.40,1.36+j*.43,-1.95,1.24,.075,.37);for(let i=0;i<5;i++)bottle(.95+i*.21,1.40+j*.43,-1.83,[0x558479,0xbaa05f,0x6b442e,0xb5be9b,0xc0d7cf][(i+j)%5],.15+rand()*.12)}
 for(let i=0;i<5;i++)bottle(-1.00+i*.23,1.08,-1.66,[0x829f82,0xb18746,0x506a51,0xc4c7bb,0x604b3e][i],.16+rand()*.12);
 let radio=group(root,1.37,1.10,-1.44);box(radio,wood,0,0,0,.65,.34,.24);box(radio,black,0,.012,.132,.58,.23,.02);
 for(let i=0;i<14;i++)box(radio,iron,-.225+i*.019,.026,.145,.009,.16,.012);
 box(radio,0xa99f79,.14,.052,.145,.22,.065,.012);for(let q of [-1,1])cyl(radio,chrome,.14+q*.07,-.065,.154,.035,.035,.025,12,Math.PI/2);rod3(radio,chrome,-.23,.15,0,-.43,.64,0,.012);
 B(wood,1.53,.61,-1.80,.66,.76,.52);B(iron,1.53,.66,-1.51,.10,.04,.034);solid(1.53,-1.80,.66,.52);
 B(0xa4b589,-1.89,1.48,-1.10,.071,.54,.32);R(wood,-1.89,1.79,-1.27,-1.89,1.79,-.92,.025);
 // Vintage black hydraulic barber chair, seat, upholstered back, head rest, arms and foot rest.
 const chair=group(root,-.39,.21,-.36);chair.rotation.y=Math.PI;
 cyl(chair,chrome,0,.055,0,.46,.47,.11,28);cyl(chair,iron,0,.30,0,.105,.155,.43,16);cyl(chair,chrome,0,.48,0,.19,.17,.11,16);
 box(chair,chrome,0,.60,0,.65,.10,.64);box(chair,leather,0,.71,0,.64,.17,.64);
 box(chair,chrome,0,1.05,-.33,.63,.72,.10,-.13);box(chair,leather,0,1.10,-.28,.57,.65,.17,-.13);
 rod3(chair,chrome,0,1.37,-.34,0,1.54,-.38,.037);box(chair,leather,0,1.56,-.36,.35,.16,.14,-.13);
 for(let q of [-1,1]){rod3(chair,chrome,q*.32,.69,.16,q*.39,.92,.16,.024);rod3(chair,chrome,q*.39,.92,.16,q*.39,.92,-.22,.024);rod3(chair,chrome,q*.39,.92,-.22,q*.31,.70,-.22,.024);box(chair,leather,q*.39,.945,-.025,.125,.08,.42)}
 box(chair,chrome,0,.43,.39,.46,.39,.075,-.31);box(chair,iron,0,.24,.59,.50,.085,.31);for(let i=0;i<6;i++)box(chair,rubber,-.19+i*.075,.29,.59,.028,.015,.25);
 solid(-.39,-.31,.94,.98);
 // Classic barber pole with helix stripe texture and rotating sleeve.
 const pole=group(root,2.11,1.99,2.37);let poleTex=tex((g,n)=>{g.fillStyle='#e9e9d9';g.fillRect(0,0,n,n);for(let k=-4;k<6;k++){g.fillStyle=k%2?'#b63e36':'#2e638e';g.beginPath();g.moveTo(-n,k*n/3);g.lineTo(-n,k*n/3+n*.105);g.lineTo(2*n,k*n/3+n*1.605);g.lineTo(2*n,k*n/3+n*1.50);g.closePath();g.fill()}},256);
 let poleCore=cyl(pole,matTex(poleTex,.28,.04),0,0,0,.106,.106,.65,20);for(let q of [-1,1]){cyl(pole,chrome,0,q*.36,0,.13,.13,.075,20);ell(pole,chrome,0,q*.44,0,.115,.10,.115)}
 // Side lean-to with posts, sloping tin roof, charpai woven with individual ropes.
 let shed=group(root,3.28,2.12,0);shed.rotation.z=-.28;box(shed,roofMat,0,0,0,2.03,.085,3.24);for(let i=0;i<13;i++)box(shed,roofMat,-.94+i*.155,.078,0,.07,.065,3.23);
 for(let z of [-1.35,1.35]){R(wood,4.12,.13,z,4.12,1.86,z,.067);R(wood,4.10,1.53,z,3.60,1.97,z,.043);solid(4.12,z,.16,.16)}
 let cot=group(root,3.28,.15,.02);for(let q of [-1,1])for(let z of [-.86,.86])cyl(cot,woodLight,q*.39,.23,z,.063,.09,.46,10);
 for(let q of [-1,1]){rod3(cot,woodLight,q*.41,.45,-.90,q*.41,.45,.90,.045);rod3(cot,woodLight,-.43,.45,q*.9,.43,.45,q*.9,.045)}
 for(let i=0;i<28;i++)rod3(cot,i%2?0xb19665:0x947a51,-.38,.47+(i%2)*.006,-.86+i*.064,.38,.47+(i%2)*.006,-.86+i*.064,.012);
 for(let i=0;i<13;i++)rod3(cot,i%2?0xbba77d:0x8e7754,-.35+i*.058,.482,-.87,-.35+i*.058,.482,.87,.010);
 solid(3.28,.02,.95,1.94);
 // Step-side hand pump and bucket.
 const pump=group(root,-2.94,.13,1.79);cyl(pump,iron,0,.55,0,.071,.095,1.1,16);cyl(pump,iron,0,.08,0,.20,.22,.15,16);cyl(pump,iron,0,1.15,0,.106,.09,.12,14);rod3(pump,iron,0,1.08,0,.27,1.08,.025,.046);rod3(pump,iron,.27,1.08,.025,.28,.90,.025,.043);rod3(pump,iron,-.03,1.17,0,-.28,1.42,.025,.034);rod3(pump,iron,-.28,1.42,.025,-.47,.85,.10,.029);
 cyl(pump,chrome,.38,.17,.40,.18,.13,.32,16);cyl(pump,black,.38,.334,.40,.165,.165,.018,16);mesh(pump,new T.TorusGeometry(.175,.012,6,16,Math.PI),iron,.38,.35,.4,0,Math.PI/2);solid(-2.94,1.79,.40,.40);
 // Vintage black rod-brake bicycle (static prop, independent of rideable bicycles).
 let bike=group(root,1.76,.06,2.66);bike.rotation.set(0,Math.PI/2,-.12);
 for(let x of [-.54,.54]){mesh(bike,new T.TorusGeometry(.335,.029,8,28),rubber,x,.36,0);mesh(bike,new T.TorusGeometry(.302,.015,7,28),chrome,x,.36,0);for(let i=0;i<16;i++){let a=i*PI/8;rod3(bike,chrome,x,.36,0,x+.299*Math.cos(a),.36+.299*Math.sin(a),0,.005)}cyl(bike,chrome,x,.36,0,.055,.055,.14,10,PI/2)}
 for(const q of [[-.54,.36,-.15,.80],[-.54,.36,.02,.38],[-.15,.80,.02,.38],[-.15,.80,.42,.72],[.02,.38,.42,.72],[.42,.72,.54,.36]])rod3(bike,black,q[0],q[1],0,q[2],q[3],0,.023);
 rod3(bike,chrome,.42,.72,0,.38,1.03,0,.023);rod3(bike,chrome,.38,1.03,-.19,.38,1.03,.19,.019);for(let z of [-.19,.19])rod3(bike,rubber,.38,1.03,z,.30,1.03,z,.022);
 rod3(bike,chrome,-.15,.80,0,-.19,.95,0,.022);ell(bike,rubber,-.20,.97,0,.15,.043,.09);mesh(bike,new T.TorusGeometry(.10,.015,6,18),iron,.02,.38,.065);rod3(bike,iron,.02,.38,.065,.12,.30,.065,.018);box(bike,rubber,.12,.30,.13,.105,.035,.16);solid(1.76,2.66,.43,1.77);
 // Small grass tufts at the edge of the dusty base.
 for(let i=0;i<10;i++){let x=-3.25+rand()*6.7,z=-2.65+(rand()>.5?5.32:0);for(let q=0;q<3;q++)R(0x68734a,x,.08,z,x+(rand()-.5)*.12,.17+rand()*.12,z+.05,.012)}
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const [bx,bz]=world(.62,-.53);person(bx,bz,a+Math.PI/2,null,null,'नमस्ते! बाल कटवाओगे? रेडियो चालू है।',true);
 const barber=folk.at(-1);barber.name='गणेश नाई';barber.cartVendor=true;barber.v11Shop=true;barber.v12Barber=true;barber.root.position.y=.21;
 const [dx,dz]=world(0,3.31);lifePlace('Ganesh Hair Salon',dx,dz,a);action(...world(.47,.55),2.2,'Haircut · ₹50',()=>message('केस कापून झाले • Haircut complete'));
 action(...world(.25,1.55),2.2,'Salon radio · K',()=>window.v12OpenSalon?.(),'KeyK');
 return {root,u,v,a,world,barber,poleCore,radio,front:[dx,dz],w:4.95,d:4.8};
}
const v12Salon=v12SalonBuild();
function v12SalonFloor(px,pz){let dx=px-v12Salon.u,dz=pz-v12Salon.v,c=Math.cos(v12Salon.a),s=Math.sin(v12Salon.a),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<2.46&&Math.abs(lz)<2.40?.21:Math.abs(lx)<1.28&&lz<2.90&&lz>2.40?.12:0}

expansion.barber=[v12Salon.u,v12Salon.v];
// Walking service NPCs on road paths; stop at house entrances and school.
function servicePerson(name,path,child=false,prop=''){let f=routeFollower({path,stops:path.map((p,i)=>[i,name]).filter((_,i)=>i%7===0)},child?1.3:1.15,1.5);person(f.u,f.v,0,null,null,name,true);let n=folk.at(-1);n.name=name;n.cartVendor=true;n.v8Service=true;n.v8Child=child;if(child)n.root.scale.multiplyScalar(.69);if(prop==='milk')for(let q of [-1,1])cyl(n.root,0xaeb9b9,q*.29,.54,.12,.13,.15,.36,12);if(prop==='post')box(n.root,0x8a502c,.25,.78,.04,.19,.29,.25);if(child)box(n.root,0x254b91,0,.95,-.19,.29,.35,.16);tick(dt=>{if(n.v8Fallen||n.v8DodgeUntil>life){f.u=n.root.position.x;f.v=n.root.position.z;return}f.step(dt);n.root.position.set(f.u,.013,f.v);n.root.rotation.y=f.heading;for(let l of n.limbs){l.leg.rotation.x=l.s*Math.sin(life*6)*.42*(f.speed>0);l.arm.rotation.x=-l.s*Math.sin(life*6)*.25*(f.speed>0)}});return f}
const serviceRoad=trafficRoutes.bus.path.filter((p,i)=>i%5===0).map(p=>[p[0]+1.65,p[1]]);const milk=servicePerson('दूधवाला',serviceRoad,false,'milk');const postLife=servicePerson('पोस्टमन',serviceRoad.slice(100).concat(serviceRoad.slice(0,100)),false,'post');
for(let i=0;i<8;i++){let a=safeNear(-76+i*.8,51+i*.45,.3),b=safeNear(-76+i*.8,62+i*.45,.3);servicePerson('शाळेतील विद्यार्थी',[a,b,a],true)}
const garbage=routeFollower(trafficRoutes.bus,4.1,4,Math.floor(trafficRoutes.bus.path.length*.48)),gar=group(street);box(gar,0x426b3d,0,1.1,-.65,1.6,1.45,2.2);box(gar,0x91b14b,0,1.2,1.05,1.5,1.5,1.2);box(gar,0x324c55,0,1.48,1.68,1.25,.55,.04);for(let q of [-1,1])for(let v of [-1.1,1.1])cyl(gar,0x252525,q*.8,.39,v,.38,.38,.23,16,0,0,PI/2);banner(gar,'स्वच्छ खाकटा',0,1.2,-1.78,1.45,.35);tick(dt=>{let ahead=(u,v)=>{let dx=u-garbage.u,dz=v-garbage.v;return Math.hypot(dx,dz)<6.5&&dx*Math.sin(garbage.heading)+dz*Math.cos(garbage.heading)>0&&Math.abs(dx*Math.cos(garbage.heading)-dz*Math.sin(garbage.heading))<1.35};garbage.step(dt,(!flight&&ahead(x,z))||[busLife,autoLife,v7Truck].some(f=>ahead(f.u,f.v)));gar.position.set(garbage.u,ridgeHeight(garbage.u,garbage.v),garbage.v);gar.rotation.y=garbage.heading;v8GarbageTick(dt)});
// Original low-poly horse with animated legs.
let hp=safeNear(112,-24,1.2),horse=group(street,hp[0],ridgeHeight(...hp),hp[1]),brown=0x87502d;ell(horse,brown,0,1.15,0,.48,.55,1.05);ell(horse,brown,0,1.56,.66,.28,.65,.35);ell(horse,brown,0,1.94,.94,.24,.28,.43);ell(horse,0x30231b,0,1.68,.42,.12,.55,.22);box(horse,0x493127,0,1.57,-.15,.55,.12,.55);let legs=[];for(let q of [-1,1])for(let v of [-.63,.63]){let l=group(horse,q*.26,1.05,v);cyl(l,brown,0,-.48,0,.085,.065,.95,9);box(l,0x29221d,0,-.96,.035,.16,.15,.23);legs.push(l)}rod3(horse,0x30231b,0,1.3,-.88,0,.55,-1.2,.09);let hf={u:hp[0],v:hp[1],heading:0,speed:0};action(()=>hf.u,()=>hf.v,3,'Horse riding · U',()=>driveLife(hf,'Horse riding',horse,[],2.15,7),'KeyU');lifePlace('Horse riding',hp[0]+2,hp[1]);
// Rain particles and wind motion on existing orchard foliage.
let raining=false,kh24RainAge=0,kh24RoadOverride=null;const rainCount=1000,rainArray=new Float32Array(rainCount*6),rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainArray,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xaec7df,transparent:true,opacity:.48,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;street.add(rain);const drops=Array.from({length:rainCount},()=>[Math.random()*36-18,Math.random()*18,Math.random()*36-18]);const rainBtn=document.createElement('button');rainBtn.textContent='Rain OFF · Y';rainBtn.style.cssText='position:fixed;top:100px;right:12px;z-index:8';document.body.append(rainBtn);rainBtn.style.display='none';function toggleRain(){raining=!raining;kh24RainAge=0;kh24RoadOverride=null;rain.visible=raining;rainBtn.textContent='Rain '+(raining?'ON':'OFF')+' · Y';};rainBtn.onclick=toggleRain;window.addEventListener('keydown',e=>{if(e.code==='KeyY'&&!e.repeat&&!mapOpen)toggleRain()});tick(dt=>{if(!raining)return;for(let i=0;i<rainCount;i++){let d=drops[i];d[1]-=dt*13;d[0]+=dt*1.7;if(d[1]<-2||d[0]>18){d[1]=16;d[0]=Math.random()*36-18}let j=i*6;rainArray.set([camera.position.x+d[0],camera.position.y+d[1],camera.position.z+d[2],camera.position.x+d[0]-.09,camera.position.y+d[1]+.55,camera.position.z+d[2]],j)}rainGeo.attributes.position.needsUpdate=true});
// Wind shader applied to orchard foliage material, not trunks or static buildings.
// Bird perches use the actual pole locations; birds periodically fly in loops.
const birds=[];for(let i=0;i<28;i++){let p=villagePower.positions[(i*7)%villagePower.positions.length],g=group(street),w=[];ell(g,0x49433c,0,0,0,.105,.105,.21);ell(g,0x36332f,0,.075,.13,.075,.075,.08);for(let q of [-1,1]){let a=group(g,q*.07,0,0);ell(a,0x655c51,q*.16,0,0,.21,.035,.09);w.push(a)}birds.push({g,w,p,i})}tick(dt=>{for(let {g,w,p,i} of birds){let t=(life+i*2.7)%35,fly=t>16;let a=(t-16)*.42;g.position.set(p[0]+(fly?Math.sin(a)*8:0),p[1]+5.4+(fly?Math.sin((t-16)/19*PI)*6:0),p[2]+(fly?(1-Math.cos(a))*8:0));g.rotation.y=fly?a:0;w.forEach((q,j)=>q.rotation.z=(j?1:-1)*(fly?Math.sin(life*13+i)*.85:.85))}});
const monkeys=[];for(let i=0;i<5;i++){let p=safeNear(-31+i*1.4,-60+i*.6,.4),g=group(street),m=0x887461;ell(g,m,0,.45,0,.19,.32,.16);ell(g,m,0,.78,.04,.17,.18,.16);ell(g,0xb8a18c,0,.74,.16,.13,.12,.08);for(let q of [-1,1]){rod3(g,m,q*.13,.58,0,q*.26,.2,.09,.055);rod3(g,m,q*.09,.27,0,q*.14,.04,.12,.065)}rod3(g,m,0,.35,-.1,0,.65,-.55,.045);monkeys.push({g,p,i})}tick(dt=>{for(let {g,p,i} of monkeys){let a=life*.35+i,u=p[0]+Math.sin(a)*1.5,v=p[1]+Math.cos(a)*1.5;g.position.set(u,ridgeHeight(u,v)+Math.max(0,Math.sin(life*2+i))*.23,v);g.rotation.y=a+PI/2}});
const guide=document.createElement('div');guide.style.cssText='position:fixed;bottom:8px;left:50%;transform:translateX(-50%);z-index:7;background:#16261dcc;color:white;padding:5px 10px;border-radius:6px;font:12px sans-serif;pointer-events:none';guide.textContent='U Ride / Tractor / Horse • I Drive Bus / Auto • E Exit • Y Rain';document.body.append(guide);guide.style.display='none';
for(let [label,key] of [['Ride','KeyU'],['Drive','KeyI']]){let b=document.createElement('button');b.textContent=label;b.style.cssText='position:fixed;right:12px;top:'+(key==='KeyU'?140:180)+'px;z-index:8';b.onclick=()=>{let a=nearestAct(key);if(a)a.fn();else message('Move closer to a vehicle')};document.body.append(b);b.style.display='none'}

window.onkeydown=e=>{keys[e.code]=true;
if(!e.repeat&&e.code==='KeyJ'&&(inside||atHouse())){indoors(!inside);return}
if(inside){if(e.code==='Escape'){if(!$('photos').hidden)$('photos').hidden=true;else indoors(false)}return}
if(e.repeat||controls(e))return;if(e.code==='KeyN'){setClock(hour+1);return}if(e.code==='KeyF'){if(atHouse())bellPress();else useHapsi();return}if(e.code==='KeyT'){talk();return}if(e.code==='KeyB'){toot();return}if(e.code==='KeyE'){interactBike();return}if(e.code==="KeyM")toggleMap();if(e.code==="Escape"&&mapOpen)toggleMap();if(e.code==='KeyH')document.body.classList.toggle('clean');if(e.code==='KeyR')reset();if(e.code==='Escape')document.body.classList.remove('clean')}
window.onkeyup=e=>keys[e.code]=false;window.onblur=()=>keys={}
let pointer=null
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointer=[e.clientX,e.clientY]}
canvas.onpointermove=e=>{if(!pointer)return;yaw-=(e.clientX-pointer[0])*.004*v7Sensitivity;pitch-=(e.clientY-pointer[1])*.0036*v7Sensitivity;pointer=[e.clientX,e.clientY]}
canvas.onlostpointercapture=()=>pointer=null
const clamp=T.MathUtils.clamp
let kh26JumpTap=false;
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!inside&&!mounted&&!controlled&&!mapOpen&&!settings.open&&!e.target?.closest?.('input,textarea,select,[contenteditable]'))kh26JumpTap=true;});
const kh26Stride={vx:0,vz:0,hold:0,height:0,up:0,air:false,age:0,space:false,land:0,vault:null,airSprint:false,landKind:'soft',brake:0};
function kh28WalkGround(px,pz){return groundFor(px,pz)+v12SalonFloor(px,pz)+(px>HX-1.88&&px<HX+1.85&&pz>=HZ?.68*Math.max(0,1-(pz-HZ)/(px>HX+.74?1.3:2.7)):0);}
function kh29RiseKind(rise){return rise<=.245?'step':rise<=.82?'vault':'wall';}
function kh29GroundAdvance(ax,az,bx,bz,free,air,clearance){
 const d=Math.hypot(bx-ax,bz-az);if(d<1e-6)return [ax,az];
 const n=Math.ceil(d/.15);let u=ax,v=az,h=kh28WalkGround(ax,az),startH=h;
 for(let i=1;i<=n;i++){
  const U=ax+(bx-ax)*i/n,V=az+(bz-az)*i/n,top=kh28WalkGround(U,V),rise=top-h;
  if(!Number.isFinite(rise)||!free(U,V)||(!air&&(kh29RiseKind(rise)!=='step'||rise<-.43))||(air&&top-startH>Math.max(.14,clearance+.03)))break;
  u=U;v=V;h=top;
 }
 return [u,v];
}
const kh26Locomotion=window.kh26Locomotion={speed:0,moving:false,sprinting:false,gait:'idle',front:0,side:0,height:0,air:false,age:0,landing:false,landingKind:'soft',stopWeight:0};
function kh26ResetWalk(){
 kh26JumpTap=false;
 Object.assign(kh26Stride,{vx:0,vz:0,hold:0,height:0,air:false,up:0,age:0,land:0,vault:null,space:!!keys.Space,airSprint:false,landKind:'soft',brake:0});
 Object.assign(kh26Locomotion,{speed:0,moving:false,sprinting:false,gait:'idle',front:0,side:0,height:0,air:false,age:0,landing:false,landingKind:'soft',stopWeight:0});
}
function walk(dt){
 if(controlled){kh26ResetWalk();controlled.update(dt);camera.updateMatrixWorld();return}
 if(mapOpen){kh26ResetWalk();rideHint.hidden=true;return}
 if(mounted){kh26ResetWalk();drive(dt);return}
 if(window.kh26PoseLocked?.()){kh26ResetWalk();return}
 hint();dt=Math.max(0,Math.min(.125,dt));
 const f=code=>+!!keys[code],touch=window.KHMobile?.axes;
 let front=touch?.active?touch.front:f('KeyW')-f('KeyS'),side=touch?.active?touch.side:f('KeyD')-f('KeyA');
 const raw=Math.hypot(front,side),amount=Math.min(1,raw);
 if(raw>1){front/=raw;side/=raw;}
 yaw+=(f('ArrowLeft')-f('ArrowRight'))*dt*1.4;pitch=clamp(pitch+(f('ArrowUp')-f('ArrowDown'))*dt,-1.37,1.45)
 const aiming=window.kh31AimWalk?.()===true;
 const run=!aiming&&amount>.1&&(f('ShiftLeft')||f('ShiftRight'));
 kh26Stride.hold=run?Math.min(.75,kh26Stride.hold+dt):0;
 const sprint=run&&front>.35&&amount>.68&&kh26Stride.hold>.35&&window.kh26CanSprint?.()!==false;
 if(!kh26Stride.air&&!amount&&kh26Locomotion.sprinting)kh26Stride.brake=.21;
 else kh26Stride.brake=amount||kh26Stride.air?0:Math.max(0,kh26Stride.brake-dt);
 const max=aiming?1.63:sprint?5.7:run&&front>.05?3.55:2.08;
 const u=(side*Math.cos(yaw)-front*Math.sin(yaw))*max,v=(-front*Math.cos(yaw)-side*Math.sin(yaw))*max;
 const ease=1-Math.exp(-dt*(amount?12:kh26Stride.brake>0?23:17));
 kh26Stride.vx+=(u-kh26Stride.vx)*ease;kh26Stride.vz+=(v-kh26Stride.vz)*ease;
 if(!amount&&Math.hypot(kh26Stride.vx,kh26Stride.vz)<.07){kh26Stride.vx=0;kh26Stride.vz=0;}
 const nx=x+dt*kh26Stride.vx,nz=clamp(z+dt*kh26Stride.vz,-175,389.7);
 const jump=!!keys.Space||kh26JumpTap;kh26JumpTap=false;
 if(jump&&!kh26Stride.space&&!kh26Stride.air&&kh26Stride.land<=0){
  kh26Stride.air=true;kh26Stride.up=4.8;kh26Stride.age=0;kh26Stride.brake=0;kh26Stride.airSprint=sprint&&Math.hypot(kh26Stride.vx,kh26Stride.vz)>4;
  kh26Stride.vault=front>.2?window.kh26TryVault?.()||null:null;
 }
 kh26Stride.space=jump;
 if(kh26Stride.air&&!kh26Stride.vault){
  kh26Stride.age+=dt;kh26Stride.height+=kh26Stride.up*dt-7.2*dt*dt;kh26Stride.up-=14.4*dt;
  if(kh26Stride.height<=0&&kh26Stride.up<=0){kh26Stride.height=0;kh26Stride.air=false;
   kh26Stride.landKind=kh26Stride.airSprint&&sprint&&Math.hypot(kh26Stride.vx,kh26Stride.vz)>3.85?'run':'soft';kh26Stride.land=kh26Stride.landKind==='run'?.41:.29;}
 }else if(!kh26Stride.air)kh26Stride.land=Math.max(0,kh26Stride.land-dt);
 const free=(u,v)=>clearAt(u,v,.235,null)&&!folk.some(n=>!n.mintReplacement&&!n.v8Fallen&&Math.hypot(u-n.root.position.x,v-n.root.position.z)<.47)&&!mintPeople.some(n=>n.route&&!n.v8Fallen&&Math.hypot(u-n.root.position.x,v-n.root.position.z)<.53)
 let ox=x,oz=z;const bus=villageTraffic.bus;
 // A saved spawn or a debug teleport can start inside a stopped coach. Recover to
 // the nearest walkable edge rather than trapping the player in the collider.
 if(kh26Stride.vault){
  const q=kh26Stride.vault;kh26Stride.age+=dt;
  const t=Math.min(1,kh26Stride.age/.68),ease01=n=>{const u=clamp(n,0,1);return u*u*(3-2*u);};
  const across=ease01((t-.20)/.57),X=q.start[0]+(q.end[0]-q.start[0])*across,Z=q.start[1]+(q.end[1]-q.start[1])*across;
  const fromX=x,fromZ=z,clear=[.25,.5,.75,1].every(f=>q.clear(fromX+(X-fromX)*f,fromZ+(Z-fromZ)*f));
  if(!clear){const rest=[q.lastFree,q.start].find(p=>p&&free(...p));if(rest)[x,z]=rest;kh26Stride.height=0;kh26Stride.air=false;kh26Stride.vault=null;kh26Stride.landKind='soft';kh26Stride.land=.15;}
  else{x=X;z=Z;if(free(X,Z))q.lastFree=[X,Z];kh26Stride.height=.91*ease01(t/.18)*(1-ease01((t-.77)/.23));if(t>=1){kh26Stride.air=false;kh26Stride.vault=null;kh26Stride.height=0;kh26Stride.landKind='vault';kh26Stride.land=.23;}}
 }else if(bus.penetration(x,z,.22)>0){
  const a=bus.heading,b=bus.bounds,dx=x-bus.u,dz=z-bus.v,si=Math.sin(a),co=Math.cos(a),l=dx*co-dz*si,t=dx*si+dz*co;
  const exits=[[b.left-.39,t],[b.right+.39,t],[l,b.back-.39],[l,b.front+.39]].sort((p,q)=>Math.hypot(p[0]-l,p[1]-t)-Math.hypot(q[0]-l,q[1]-t));
  for(const [u,v] of exits){const X=bus.u+u*co+v*si,Z=bus.v-u*si+v*co;if(free(X,Z)){x=X;z=Z;break;}}
 }else{
  if(kh26Stride.air){
   const airBase=kh28WalkGround(x,z);
   [x,z]=kh29GroundAdvance(x,z,nx,z,free,true,kh26Stride.height);
   const nextHeight=kh26Stride.height+airBase-kh28WalkGround(x,z);
   const nextBase=kh28WalkGround(x,z);
   [x,z]=kh29GroundAdvance(x,z,x,nz,free,true,Math.max(0,nextHeight));
   kh26Stride.height=Math.max(0,nextHeight+nextBase-kh28WalkGround(x,z));
  }else{
   [x,z]=kh29GroundAdvance(x,z,nx,z,free,false,0);
   [x,z]=kh29GroundAdvance(x,z,x,nz,free,false,0);
  }
 }
 const actual=dt>0?Math.min(6,Math.hypot(x-ox,z-oz)/dt):0,moving=actual>.08;
 Object.assign(kh26Locomotion,{speed:actual,moving,sprinting:sprint&&actual>3.5,gait:!moving?'idle':actual>4.05?'sprint':actual>2.25?'jog':'walk',front,side,height:kh26Stride.height,air:kh26Stride.air,age:kh26Stride.age,landing:kh26Stride.land>0,landingKind:kh26Stride.landKind,stopWeight:kh26Stride.brake/.21});
 if(!kh26Stride.air)villageSounds.step(x,z,x-ox,z-oz,actual>3);where(x,z,yaw);
 sway+=(Math.min(1,actual/2.08)-sway)*Math.min(1,dt*9);
 phase+=dt*(actual>2.25?8.4:5.5)*sway;
 camera.position.set(x+.021*sway*Math.cos(phase),kh28WalkGround(x,z)+1.625+kh26Stride.height+.024*sway*Math.sin(2*phase)+.004*sway*Math.sin(life*1.6),z)
 camera.rotation.set(pitch+.003*sway*Math.sin(phase*2),yaw,.007*sway*Math.sin(phase),'YXZ');camera.updateMatrixWorld()
}
const flip=new T.Matrix4().makeScale(1,-1,1),horizontal=new T.Matrix4().makeScale(-1,1,1)
const markers=document.createElement('div');markers.id='landmarks'
 document.body.append(markers)
 let badges=[[0,'Shivaji Chowk'],[1,'Home'],[9,'School'],[7,'Masjid'],[8,'Mandir'],[15,'Ghat'],[14,'Shops']].map(([i,n])=>{
 const a=document.createElement('button');a.textContent=n;a.onclick=()=>travel(stops[i]);a.style.cssText='position:fixed;transform:translate(-50%,-50%);font-size:11px;border-radius:6px;padding:4px 8px;background:#102220cd;color:#ffde99';markers.append(a);return [a,stops[i]]})
 function badgeTick(){
 markers.hidden=!flight||camera.position.y<78||document.body.classList.contains('clean')
 if(!markers.hidden)for(let [a,o] of badges){
 let v=new T.Vector3(o.a,2,o.b).project(camera),px=(v.x+1)*.5*innerWidth,py=(1-v.y)*.5*innerHeight
 a.hidden=v.z>1||v.z<0||px<45||px>innerWidth-45||py<70||py>innerHeight-80;a.style.left=px+'px';a.style.top=py+'px'}}

// Compact gameplay HUD and selectable player camera.
let thirdPerson=true; try{thirdPerson=localStorage.getItem("khCamera")!=="first"}catch(e){} // Always start in visible third-person mode; C remains an explicit toggle.
const hud=document.createElement('div');hud.id='khHUD';hud.innerHTML='<button id="khEagle" class="kh21Icon" type="button" aria-label="Eagle View" aria-pressed="false" aria-keyshortcuts="Q" title="Eagle View · Q">'+window.kh21Icon('eagle')+'</button><button id="khGear" class="kh21Icon" type="button" aria-label="Settings" aria-haspopup="dialog" aria-keyshortcuts="Escape" title="Settings · Esc">'+window.kh21Icon('settings')+'</button><canvas id="khRadar" width="240" height="240" role="button" tabindex="0" aria-label="Open full village and city map" title="Village and city map · M"></canvas><span id="kh21Flight"></span>';document.body.append(hud);
const settings=document.createElement('dialog');settings.id='khSettings';settings.innerHTML='<h2>Settings</h2><label>Camera <select id="khCamera"><option value="first">First person</option><option value="third">Third person</option></select></label><div class="actions" id="khActions"></div><p>WASD move · F interact · E ride/exit · U passenger · I drive · Q eagle · M map · C camera · O mobile · K salon radio</p><button id="khClose">Resume game</button>';document.body.append(settings);
$('khCamera').value=thirdPerson?'third':'first';function chooseCamera(v){thirdPerson=v==='third';$('khCamera').value=v;try{localStorage.setItem('khCamera',v)}catch(e){}}$('khCamera').onchange=e=>chooseCamera(e.target.value);$('khGear').onclick=()=>{keys={};settings.showModal()};$('khClose').onclick=()=>settings.close();$('khEagle').onclick=()=>$('eagle').click();$('khRadar').onclick=()=>toggleMap();$('khRadar').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMap()}};
for(const [id,label] of [['roadBtn','Wet / dry road'],['clock','Time of day'],['quality','Graphics quality'],['wide','Fullscreen'],['family','Home'],['tour','Places']]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{settings.close();$(id).click()};$('khActions').append(b)}for(const [label,fn] of [['Ride / passenger',()=>{let a=nearestAct('KeyU');if(a)a.fn();else message('Move closer to a vehicle')}],['Drive',()=>{let a=nearestAct('KeyI');if(a)a.fn();else message('Move closer to a vehicle')}],['Enter / exit home',()=>{if(inside||atHouse())indoors(!inside)}]]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{settings.close();fn()};$('khActions').append(b)}let rb=document.createElement('button');rb.textContent='Rain ON / OFF';rb.onclick=()=>{settings.close();toggleRain()};$('khActions').append(rb);
window.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!flight&&!mapOpen&&!settings.open)chooseCamera(thirdPerson?'first':'third')});
const khGeometryCache=new Map(),khAccessorCache=new Map();let khMaterials=null;
const khPlayerModelData=JSON.parse(atob(window.KHAssets["player/veer-gltf"]));const khPlayerModelBin=Uint8Array.from(atob(window.KHAssets["player/veer-buffer"]),c=>c.charCodeAt(0)).buffer;
function khPlayerAccessor(i){if(khAccessorCache.has(i))return khAccessorCache.get(i);const a=khPlayerModelData.accessors[i],v=khPlayerModelData.bufferViews[a.bufferView],size={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT4:16}[a.type],C={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array,5122:Int16Array,5120:Int8Array}[a.componentType];const offset=(v.byteOffset||0)+(a.byteOffset||0),stride=v.byteStride||size*C.BYTES_PER_ELEMENT;let arr=new C(a.count*size);for(let k=0;k<a.count;k++)arr.set(new C(khPlayerModelBin,offset+k*stride,size),k*size);const attr=new T.BufferAttribute(arr,size,!!a.normalized);khAccessorCache.set(i,attr);return attr}
function makeAvatar(parent,npc=false){const r=group(parent,0,0,0),model=new T.Group();r.add(model);const jointSet=new Set(khPlayerModelData.skins.flatMap(s=>s.joints));const nodes=khPlayerModelData.nodes.map((n,i)=>{let o=jointSet.has(i)?new T.Bone():new T.Group();o.name=n.name||'';if(n.matrix)new T.Matrix4().fromArray(n.matrix).decompose(o.position,o.quaternion,o.scale);if(n.translation)o.position.fromArray(n.translation);if(n.rotation)o.quaternion.fromArray(n.rotation);if(n.scale)o.scale.fromArray(n.scale);return o});khPlayerModelData.nodes.forEach((n,i)=>(n.children||[]).forEach(c=>nodes[i].add(nodes[c])));khPlayerModelData.scenes[0].nodes.forEach(i=>model.add(nodes[i]));model.updateMatrixWorld(true);const mats=khMaterials||(khMaterials=khPlayerModelData.materials.map(m=>{const p=m.pbrMetallicRoughness||{},c=p.baseColorFactor||[1,1,1,1];let mat=new T.MeshStandardMaterial({color:new T.Color(c[0],c[1],c[2]),roughness:p.roughnessFactor??1,metalness:p.metallicFactor??0,side:T.DoubleSide,transparent:m.alphaMode==='BLEND',alphaTest:m.alphaMode==='MASK'?.5:0,depthWrite:m.alphaMode!=='BLEND'});if(p.baseColorTexture){let im=khPlayerModelData.images[khPlayerModelData.textures[p.baseColorTexture.index].source],v=khPlayerModelData.bufferViews[im.bufferView];let url=URL.createObjectURL(new Blob([new Uint8Array(khPlayerModelBin,v.byteOffset||0,v.byteLength)],{type:im.mimeType}));mat.map=new T.TextureLoader().load(url,t=>{t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.needsUpdate=true;URL.revokeObjectURL(url)});mat.map.flipY=false;mat.map.colorSpace=T.SRGBColorSpace;}return mat}));khPlayerModelData.nodes.forEach((n,i)=>{if(n.mesh===undefined)return;const sk=khPlayerModelData.skins[n.skin];for(const p of khPlayerModelData.meshes[n.mesh].primitives){let g=khGeometryCache.get(p);if(!g){g=new T.BufferGeometry();for(const [k,v] of Object.entries(p.attributes)){const name={POSITION:'position',NORMAL:'normal',TEXCOORD_0:'uv',JOINTS_0:'skinIndex',WEIGHTS_0:'skinWeight'}[k];if(name)g.setAttribute(name,khPlayerAccessor(v))}g.setIndex(khPlayerAccessor(p.indices));khGeometryCache.set(p,g);}const mesh=new T.SkinnedMesh(g,mats[p.material]);nodes[i].add(mesh);mesh.updateMatrixWorld(true);const inv=khPlayerAccessor(sk.inverseBindMatrices).array;mesh.bind(new T.Skeleton(sk.joints.map(k=>nodes[k]),sk.joints.map((k,j)=>new T.Matrix4().fromArray(inv,j*16))),mesh.matrixWorld);mesh.normalizeSkinWeights();mesh.frustumCulled=false;mesh.castShadow=true;mesh.receiveShadow=true;}});const mixer=new T.AnimationMixer(model),actions={};for(const clip of khPlayerModelData.animations){if(npc&&! ["Idle","Walk","Run","Talk","Wave","Sit idle (chair)","Fall"].includes(clip.name))continue;let tracks=[];for(const ch of clip.channels){const sp=clip.samplers[ch.sampler],path=ch.target.path;if(!['rotation','translation','scale'].includes(path))continue;let times=khPlayerAccessor(sp.input).array,values=khPlayerAccessor(sp.output).array.slice();if(path==='translation'&&ch.target.node===2){for(let k=0;k<values.length;k+=3){values[k]=0;values[k+2]=0;}}let C=path==='rotation'?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack;tracks.push(new C(nodes[ch.target.node].uuid+'.'+({rotation:'quaternion',translation:'position',scale:'scale'}[path]),times,values));}actions[clip.name]=mixer.clipAction(new T.AnimationClip(clip.name,-1,tracks));}actions.Idle.play();r.visible=false;return {r,model,nodes,mixer,actions,current:'Idle',heading:0};}
function setAvatarAction(a,name,dt,rate=1){if(!a.actions[name])name='Idle';if(name!==a.current){a.mixer.stopAllAction();a.actions[name].reset().setEffectiveWeight(1).setEffectiveTimeScale(rate).play();a.current=name;}a.actions[name].setEffectiveTimeScale(rate);a.mixer.update(dt);}
function avatarPose(a,u,v,h,dt,moving){
 const lp=a===avatar&&!inside?kh26Locomotion:null,dx=u-a.r.position.x,dz=v-a.r.position.z;
 a.r.position.set(u,h+(lp?.height||0),v);
 if(!lp){if(moving&&Math.hypot(dx,dz)<1){let target=Math.atan2(dx,dz);a.heading+=Math.atan2(Math.sin(target-a.heading),Math.cos(target-a.heading))*(1-Math.exp(-dt*16));}else if(!moving)a.heading=yaw+Math.PI;a.r.rotation.y=a.heading;setAvatarAction(a,moving?(keys.ShiftLeft||keys.ShiftRight?'Run':'Walk'):'Idle',dt);return;}
 let clip='Idle',heading=yaw+Math.PI,rate=1;
 const exitClip=typeof kh26RideExitPose==='function'?kh26RideExitPose(lp.moving):null;
 if(lp.air){clip=lp.age<.22?'Jump start':'Jump (in air)';rate=lp.age<.22?1.9:1;}
 else if(lp.landing){clip=lp.landingKind==='run'&&a.actions['Forward roll']?'Forward roll':'Jump land';rate=clip==='Forward roll'?3.15:lp.landingKind==='vault'?2.58:1.95;}
 else if(lp.stopWeight>.05){clip=lp.stopWeight>.22?'Walk':'Idle';rate=.55+lp.stopWeight*.35;}
 else if(!lp.moving&&exitClip)clip=exitClip;
 else if(lp.moving){
  if(lp.gait==='sprint'||lp.gait==='jog'){clip='Run';if(Math.hypot(dx,dz)>.001&&Math.hypot(dx,dz)<1)heading=Math.atan2(dx,dz);rate=Math.max(.66,Math.min(1.25,lp.speed/5.1));}
  else if(lp.front<-.36){clip='Walk backwards';rate=Math.max(.55,Math.min(1.22,lp.speed/1.9));}
  else if(Math.abs(lp.side)>.36&&Math.abs(lp.front)<.56){clip=lp.side<0?'Strafe left':'Strafe right';rate=Math.max(.55,Math.min(1.22,lp.speed/1.9));}
  else{clip='Walk';if(Math.hypot(dx,dz)>.001&&Math.hypot(dx,dz)<1)heading=Math.atan2(dx,dz);rate=Math.max(.42,Math.min(1.28,lp.speed/2.08));}
 }
 if(lp.moving&&lp.front>.22&&!lp.air&&Math.hypot(dx,dz)>.002&&Math.hypot(dx,dz)<1)kh28TravelHeading=Math.atan2(dx,dz);
 if(window.kh26LifePose)({clip,heading}=window.kh26LifePose(clip,heading));
 if(a===avatar&&window.kh31AimWalk?.()){heading=yaw+PI;if(!lp.air&&lp.moving&&(clip==='Run'||clip==='Walk')){clip='Walk';rate=Math.min(rate,.85);}}
 const turn=kh29TurnDelta(heading,a.heading,dt,lp.moving,lp.air);
 const resetTurn=Math.hypot(dx,dz)>1.6;
 a.kh29Pivot=lp.moving||lp.air||resetTurn?0:turn/Math.max(.004,dt);
 a.heading=resetTurn?heading:a.heading+turn;a.r.rotation.y=a.heading;
 if(!a.actions[clip])clip=a.actions.Walk&&lp.moving?'Walk':'Idle';
 const action=a.actions[clip],fades=a.kh26Fades??(a.kh26Fades=new Map());
 for(const [name,left] of fades){if(name===a.current||left<=dt){if(name!==a.current)a.actions[name]?.stop();fades.delete(name);}else fades.set(name,left-dt);}
 if(a.current!==clip){const last=a.actions[a.current];const once=/^(Jump start|Jump land|Forward roll|Alight from)/.test(clip);
  action.reset().setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity).setEffectiveWeight(1).setEffectiveTimeScale(rate);action.clampWhenFinished=once;action.play();
  if(last?.isRunning()){action.crossFadeFrom(last,.15,false);fades.set(a.current,.16);}else last?.stop();fades.delete(clip);a.current=clip;
 }
 action.setEffectiveTimeScale(rate);a.mixer.update(dt);
 if(lp.stopWeight>.05){const spine=a.nodes.find(n=>n.name==='Spine');spine?.rotateX(-.11*Math.sin(Math.PI*lp.stopWeight));}
}

const avatar=makeAvatar(street);let indoorAvatar=null;
const parkedAutoFleet=autoModels.map((model,i)=>{let f={u:model.position.x,v:model.position.z,heading:model.rotation.y,speed:0};let solids=blocks.filter(b=>Math.hypot(b[0]-f.u,b[1]-f.v)<.08&&b[2]>.5&&b[3]>.5);if(!solids.length){solids=[[f.u,f.v,.85,1.3]];blocks.push(...solids);}f.solids=solids;action(()=>f.u,()=>f.v,4,'Drive parked auto · I',()=>driveLife(f,'Auto Driver',model,solids,1.65,6),'KeyI');action(()=>f.u,()=>f.v,4,'Auto passenger · U',()=>driveLife(f,'Auto Passenger',model,solids,1.65,5,true),'KeyU');return {f,model};});
const trafficDrivers=[{f:autoLife,model:autoLifeModel,bus:false},{f:busLife,model:busLife.model,bus:true}].map((o,i)=>{let rig=makeAvatar(street,true);return {...o,rig};});
function updateTrafficDrivers(dt){for(let {f,model,bus,rig} of trafficDrivers){let r=rig.r;r.visible=!(controlled?.vehicle?.f===f&&!controlled.vehicle.passenger);if(!r.visible)continue;r.position.copy(model.position);r.rotation.y=f.heading;setAvatarAction(rig,'Sit idle (chair)',dt);r.updateMatrixWorld(true);let hip=rig.nodes.find(n=>n.name==='Hips').getWorldPosition(new T.Vector3());let seat=model.localToWorld(new T.Vector3(bus?.62:0,bus?1.24:.88,bus?3.34:.22));r.position.add(seat.sub(hip));}}

const khNPCs=new Map();
const npcPalette=[0xf0e4cd,0x79a8d0,0x456c43,0xd4a54c,0x6f537c,0xc3c7c9,0x8c583d,0x31465b];
function styleVillager(rig,i){let j=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let k=j++;if(k>=8&&k<=13){o.material=o.material.clone();o.material.map=null;o.material.color.setHex(k>=12?npcPalette[i%8]:[0x354354,0x78674e,0x343332,0x687b8a][i%4]);}});rig.r.scale.set(.94+(i%4)*.035,.91+(i%5)*.035,.94+(i%4)*.035);}
function fullTemplate(id,height){let t=mintTemplates.get(id),root=group(street),model=new T.Mesh(t.g,t.material);root.add(model);let a={id,root,model,height};rigWalker(a);return a;}

function updateFullNPCs(dt){
 for(const [p,a] of khNPCs){if(!folk.includes(p)||p.mintReplacement)a.root.visible=false;}
 for(const p of folk){if(p.mintReplacement||p.khRainHidden){let a=khNPCs.get(p);if(a)a.root.visible=false;continue}let v=p.root.position,near=flight?kh21NearAerial(v.x,ridgeHeight(v.x,v.z)+1,v.z,45):Math.hypot(v.x-x,v.z-z)<42;let a=khNPCs.get(p);
 if(!a&&near&&!flight){try{if(p.v14Npc!==undefined){a=v14NPC(p.v14Npc);}else if(p.v11Shop){let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}else if(p.v9Woman){a=v9Woman(p.i); }else if(p.female){a=fullTemplate(p!==anjali&&p.i%2===0?'indian-village-woman':'realistic-young-indian-woman',1.55+(p.i%5)*.025);}else if(p.i%5===0){a=fullTemplate('indian-old-man-in-dhoti',1.65);}else if(p.i%5===1){a=fullTemplate('realistic-young-indian-man',1.72);}else{let rig=makeAvatar(street,true);styleVillager(rig,p.i);a={root:rig.r,rig};}khNPCs.set(p,a);p.khFull=true;}catch(e){console.warn('NPC model fallback',p.name,e);continue;}}
 if(!a)continue;a.root.visible=near;if(!near)continue;let moving=a.prev&&Math.hypot(v.x-a.prev[0],v.z-a.prev[1])>.001;a.prev=[v.x,v.z];a.root.position.set(v.x,p===anjali?v.y:ridgeHeight(v.x,v.z)+v.y,v.z);a.root.rotation.y=p.root.rotation.y;
 if(a.v14NPC){v14NPCPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd||p.cartVendor&&Math.sin(life+p.i)>.5,!!p.khShelter||p.v8DodgeUntil>life);}else if(a.v9Woman){v9WomanPose(a,dt,moving,p.v8Fallen,p===talkTarget&&life<chatEnd);}else if(a.rig){setAvatarAction(a.rig,p.v8Fallen?'Fall':(p===talkTarget&&life<chatEnd||p.v11Shop&&!p.v11Customer&&Math.sin(life*.9+p.i)>.76)?'Talk':moving?(p.khShelter||p.v8DodgeUntil>life?'Run':'Walk'):'Idle',dt);}else{a.gait+=dt*(moving?5:0);let step=moving?Math.sin(a.gait)*.23:0;a.bones[3].rotation.x=step;a.bones[4].rotation.x=-step;a.bones[5].rotation.x=Math.max(0,-step);a.bones[6].rotation.x=Math.max(0,step);}
 p.head.userData.mask.visible=false;
 }
}
window.criticalNPCDebug=()=>({legacy:folk.filter(p=>!p.mintReplacement&&!p.khFull).length,converted:khNPCs.size,fullMale:[...khNPCs.values()].filter(a=>a.rig).length,approxFemale:[...khNPCs.values()].filter(a=>!a.rig).length});let lastPX=x,lastPZ=z;
const kh26CameraSpring=new WeakMap();
function kh26CamDistance(cam,u,v,h,d,lift,focus,dt,indoor=false,ignore=null){
 const bx=Math.sin(yaw),bz=Math.cos(yaw),pad=indoor?.15:.23;
 let safe=d;
 for(const box of indoor?limits:blocks){
  if(ignore?.solids?.includes(box)||box.kh23BusProxy||(!indoor&&window.v13SkipBlock?.(box,u,v)))continue;
  const [X,Z,w,l]=box,minX=X-w-pad,maxX=X+w+pad,minZ=Z-l-pad,maxZ=Z+l+pad;
  let enter=-Infinity,leave=Infinity;
  if(Math.abs(bx)<1e-6){if(u<minX||u>maxX)continue;}else{const a=(minX-u)/bx,b=(maxX-u)/bx;enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));}
  if(Math.abs(bz)<1e-6){if(v<minZ||v>maxZ)continue;}else{const a=(minZ-v)/bz,b=(maxZ-v)/bz;enter=Math.max(enter,Math.min(a,b));leave=Math.min(leave,Math.max(a,b));}
  if(leave>=Math.max(.035,enter)&&enter<safe){
   if(enter<0&&leave<pad+.12)continue;
   safe=Math.max(.035,enter-.09);
  }
 }
 if(!indoor){
  const bus=villageTraffic.bus;
  for(let t=.16;t<safe;t+=.16){
   const px=u+bx*t,pz=v+bz*t,py=h+focus+(lift-focus)*t/d;
   if(py<ridgeHeight(px,pz)+.20||(bus&&bus!==ignore&&py<ridgeHeight(bus.u,bus.v)+3.3&&bus.blocksPoint?.(px,pz,.23))){safe=Math.max(.035,t-.16);break;}
  }
 }
 const old=kh26CameraSpring.get(cam);
 if(old&&old.indoor===indoor&&old.d===d&&Math.hypot(old.u-u,old.v-v)<3){safe=Math.min(safe,old.safe+(safe-old.safe)*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*8)));}
 kh26CameraSpring.set(cam,{u,v,safe,d,indoor});
 cam.position.set(u+bx*safe,h+focus+(lift-focus)*Math.min(1,safe/d),v+bz*safe);
 cam.lookAt(u,h+focus,v);cam.rotateX(pitch);cam.updateMatrixWorld(true);
}
function chase(cam,u,v,h,indoor=false,dt=1/60){kh26CamDistance(cam,u,v,h,indoor?2.1:4.2,indoor?1.95:2.35,.95,dt,indoor);}
function kh26FirstPerson(tilt=0,walking=false){
 avatar.r.updateMatrixWorld(true);const eye=headBone.getWorldPosition(new T.Vector3());
 headBone.scale.setScalar(.001);
 camera.position.copy(eye).add(new T.Vector3(-Math.sin(yaw)*.15,.09,-Math.cos(yaw)*.15));
 camera.rotation.set(pitch,yaw,tilt,'YXZ');camera.updateMatrixWorld(true);
 if(walking&&!kh26Locomotion.air&&!kh26Locomotion.landing&&!kh26RideExitPose(false)&&!window.kh26PoseLocked?.()){
  const stride=Math.min(1,Math.hypot(x-lastPX,z-lastPZ)*24);
  for(const [name,side] of [['Left',-1],['Right',1]]){
   const bob=Math.sin(life*13+(side>0?Math.PI:0))*.05*stride;
   const grip=new T.Vector3(side*.23,-.37+bob,-.42+bob).applyMatrix4(camera.matrixWorld);
   reach([bone(name+'Arm'),bone(name+'ForeArm'),bone(name+'Hand')],grip,3);
  }
  avatar.r.updateMatrixWorld(true);
 }
}
const kh27FootCamera=new WeakMap();
let kh28TravelHeading=null,kh28ShoulderPreference='center';
try{const saved=localStorage.getItem('kh28Shoulder');if(['left','right','center'].includes(saved))kh28ShoulderPreference=saved;}catch{}
function kh28CameraGround(){return !flight&&!inside&&!mounted&&!controlled&&!mapOpen&&!settings.open&&!v18PhotoOn&&!window.kh28WheelOpen?.();}
window.kh28Shoulder=side=>{
 if(side===undefined){if(!kh28CameraGround()||!thirdPerson)return false;side=kh28ShoulderPreference==='right'?'left':'right';}
 if(!['left','right','center'].includes(side))return false;
 kh28ShoulderPreference=side;try{localStorage.setItem('kh28Shoulder',side);}catch{}return side;
};
window.kh28CameraRecenter=()=>{
 if(!kh28CameraGround())return false;
 const h=kh28TravelHeading??avatar.heading;yaw=Number.isFinite(h)?h-Math.PI:yaw;pitch=-.065;kh27FootCamera.delete(camera);return true;
};
window.kh28CameraOptions=()=>({shoulder:kh28ShoulderPreference,look:v7Sensitivity});
window.addEventListener('keydown',e=>{
 if(!window.ready||!['Backquote','BracketLeft','BracketRight'].includes(e.code))return;
 if(e.repeat||e.altKey||e.ctrlKey||e.metaKey||e.target?.closest?.('input,textarea,select,[contenteditable]')||!kh28CameraGround())return;
 if(e.code==='Backquote'){e.preventDefault();window.kh28CameraRecenter();}
 if(thirdPerson&&['BracketLeft','BracketRight'].includes(e.code)){e.preventDefault();window.kh28Shoulder(e.code==='BracketLeft'?'left':'right');}
});
const kh27FootOptions=[[0,0],[0,.72],[-.55,0],[.55,0],[-1.02,.20],[1.02,.20],[0,-.75],[-.55,-.68],[.55,-.68],[0,1.48],[-.55,1.14],[.55,1.14],[-1.38,.35],[1.38,.35],[-1.10,-.66],[1.10,-.66]];
const kh27Overhead=[Object.assign([-26,259,5.2,1.375],{kh27CameraBand:[2.75,2.99]}),Object.assign([-25,343,16.5,1.65],{kh27CameraBand:[3.08,3.43]})];
function kh27FootArm(u,y,v,dx,dy,dz,near,bus){
 let safe=1;
 for(const b of near){
  const [X,Z,w,l]=b,pad=.22,band=b.kh27CameraBand;
  let enter=0,leave=1;
  const axes=[[u,dx,X-w-pad,X+w+pad],[v,dz,Z-l-pad,Z+l+pad]];
  if(band)axes.push([y,dy,band[0]-.17,band[1]+.17]);
  for(const [pos,velocity,low,high] of axes){
   if(Math.abs(velocity)<.00001){if(pos<low||pos>high){leave=-1;break;}}
   else{const a=(low-pos)/velocity,c=(high-pos)/velocity;enter=Math.max(enter,Math.min(a,c));leave=Math.min(leave,Math.max(a,c));}
   if(enter>leave)break;
  }
  if(enter<=leave&&enter<safe&&!(enter<.01&&leave<.11))safe=Math.max(.012,enter-.035);
 }
 const n=Math.max(2,Math.ceil(Math.hypot(dx,dz)/.21));
 const inspectBus=bus&&Math.hypot(u-bus.u,v-bus.v)<24,roof=inspectBus?ridgeHeight(bus.u,bus.v)+3.3:0;
 for(let i=1;i<=n&&i/n<=safe;i++){
  const t=i/n,a=u+dx*t,b=v+dz*t,h=y+dy*t;
  if(h<ridgeHeight(a,b)+.21||(inspectBus&&h<roof&&bus.blocksPoint?.(a,b,.23))){safe=Math.max(.012,(i-1)/n-.013);break;}
 }
 return safe;
}
function kh27GroundChase(cam,u,v,h,dt){
 const pivot=h+1.02,d=4.2,near=[];
 for(const source of [blocks,kh27Overhead])for(const b of source){if(b.kh23BusProxy||window.v13SkipBlock?.(b,u,v)||Math.abs(b[0]-u)>b[2]+d+.4||Math.abs(b[1]-v)>b[3]+d+.4)continue;near.push(b);}
 const bus=villageTraffic.bus,old=kh27FootCamera.get(cam);
 let chosen=null;
 const shoulder=kh28ShoulderPreference==='left'?-.72:kh28ShoulderPreference==='right'?.72:0,c=Math.cos(yaw),s=Math.sin(yaw);
 for(const offset of shoulder?[shoulder,0]:[0]){
  for(let i=0;i<kh27FootOptions.length;i++){
   const [turn,lift]=kh27FootOptions[i],dx=Math.sin(yaw+turn)*d+c*offset,dz=Math.cos(yaw+turn)*d-s*offset,dy=1.33+lift;
   const clear=kh27FootArm(u,pivot,v,dx,dy,dz,near,bus);
   const score=d*clear-.57*Math.abs(turn)-.36*Math.abs(lift)-(offset===shoulder?0:.24)+(i===old?.option? .09:0);
   if(!chosen||score>chosen.score)chosen={dx:dx*clear,dy:dy*clear,dz:dz*clear,score,option:i,aim:offset*.35*clear};
   if(i===0&&clear>.999)break;
  }
  if(chosen.score>=d-.09)break;
 }
 let {dx,dy,dz}=chosen;
 if(old&&Math.hypot(old.u-u,old.v-v)<2.4&&Math.abs(old.h-h)<1.12){
  const a=1-Math.exp(-Math.min(.125,Math.max(0,dt))*11),X=old.dx+(dx-old.dx)*a,Y=old.dy+(dy-old.dy)*a,Z=old.dz+(dz-old.dz)*a;
  const clear=kh27FootArm(u,pivot,v,X,Y,Z,near,bus);
  if(Math.hypot(X,Y,Z)*clear>Math.min(1.17,Math.hypot(dx,dy,dz)*.72)){dx=X*clear;dy=Y*clear;dz=Z*clear;}
 }
 const aim=old&&Math.hypot(old.u-u,old.v-v)<2.4?(old.aim||0)+(chosen.aim-(old.aim||0))*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*12)):chosen.aim;
 kh27FootCamera.set(cam,{u,v,h,dx,dy,dz,aim,option:chosen.option});
 cam.position.set(u+dx,pivot+dy,v+dz);cam.lookAt(u+c*aim,pivot,v-s*aim);cam.rotateX(pitch);cam.updateMatrixWorld(true);
 return Math.hypot(dx,dy,dz)>1.04;
}
function walkingCamera(dt){let active=!flight&&!controlled&&!mounted&&!inside;avatar.r.visible=active;if(active){const h=kh28WalkGround(x,z);avatarPose(avatar,x,z,h,dt,Math.hypot(x-lastPX,z-lastPZ)>.002);if(!kh26Locomotion.air&&!kh26Locomotion.landing&&!window.kh26PoseLocked?.())kh26SlopeFeet(h,dt);else{kh28FootOffsets.Left=0;kh28FootOffsets.Right=0;}
 if(thirdPerson){avatar.r.updateMatrixWorld(true);avatar.r.visible=kh27GroundChase(camera,x,z,avatar.r.position.y,dt);}
 else{avatar.r.rotation.y=yaw+PI;kh26FirstPerson(0,true);}
 }lastPX=x;lastPZ=z;
}
const kh28FootOffsets={Left:0,Right:0};
function kh28FootTarget(y,surface,standing,previous,dt){
 const lift=y-standing,planted=1-clamp((lift-.05)/.18,0,1);
 const correction=clamp((surface-standing)*planted,-.21,.25);
 const smoothed=previous+(correction-previous)*(1-Math.exp(-Math.min(.125,Math.max(0,dt))*24));
 return surface+.011>y?Math.max(smoothed,clamp(surface+.011-y,0,.25)*planted):smoothed;
}
function kh29TurnDelta(target,at,dt,moving,air){
 const error=Math.atan2(Math.sin(target-at),Math.cos(target-at));
 const seconds=clamp(dt,0,.125),limit=(air?8.4:moving?7.5:5.3)*seconds;
 return clamp(error*(1-Math.exp(-seconds*(moving?15:11))),-limit,limit);
}
const kh29Feet={Left:{},Right:{}};
function kh29FootPoint(raw,toe,surface,body,prior,delta,pivot,side){
 const floor=surface(raw.x,raw.z),toeFloor=toe?surface(toe.x,toe.z):floor;
 if(!Number.isFinite(floor+toeFloor+raw.y))return null;
 const ankle=toe?clamp(raw.y-toe.y,.043,.102):.063;
 const support=Math.max(floor,toeFloor-.055)+ankle;
 const movingUp=prior.y===undefined?0:(raw.y-body-prior.y)/Math.max(.008,delta);
 const lift=raw.y-body,isPivotFoot=pivot*side>.80;
 const swing=lift>.22||(movingUp>.44&&raw.y>support+.05)||isPivotFoot;
 const active=!swing&&raw.y-support<.12;
 prior.y=raw.y-body;
 const ease=1-Math.exp(-delta*(active?19:27));
 if(active&&!prior.anchor)prior.anchor=[raw.x,raw.z];
 if(prior.anchor&&Math.hypot(raw.x-prior.anchor[0],raw.z-prior.anchor[1])>.22)prior.anchor=active?[raw.x,raw.z]:null;
 prior.weight=(prior.weight||0)+((active?1:0)-(prior.weight||0))*ease;
 if(!active&&prior.weight<.05)prior.anchor=null;
 const vertical=swing?Math.max(0,support-raw.y):clamp(support-raw.y,-.19,.25);
 prior.lift=(prior.lift||0)+(vertical-(prior.lift||0))*ease;
 const liftSafe=clamp(Math.max(prior.lift,Math.min(.26,support-raw.y)),-.19,.26);
 return [raw.x+clamp((prior.anchor?.[0]??raw.x)-raw.x,-.15,.15)*prior.weight*.66,
  raw.y+liftSafe+(isPivotFoot?Math.min(.032,Math.abs(pivot)*.006):0),
  raw.z+clamp((prior.anchor?.[1]??raw.z)-raw.z,-.15,.15)*prior.weight*.66];
}
function kh26SlopeFeet(h,dt){
 if(dt<=0)return;
 avatar.r.updateMatrixWorld(true);
 for(const [side,sign] of [['Left',-1],['Right',1]]){
  const foot=bone(side+'Foot'),toe=bone(side+'ToeBase');if(!foot)continue;
  const raw=foot.getWorldPosition(new T.Vector3()),front=toe?.getWorldPosition(new T.Vector3());
  let state=kh29Feet[side];
  if(state.at===undefined||life-state.at>.18||Math.hypot(x-(state.x??x),z-(state.z??z))>.82)state=kh29Feet[side]={};
  state.at=life;state.x=x;state.z=z;
  const point=kh29FootPoint(raw,front,kh28WalkGround,h,state,dt,avatar.kh29Pivot||0,sign);if(!point)continue;
  kh28FootOffsets[side]=point[1]-raw.y;
  if(Math.hypot(point[0]-raw.x,point[1]-raw.y,point[2]-raw.z)<.007)continue;
  reach([bone(side+'UpLeg'),bone(side+'Leg'),foot],new T.Vector3(...point),4);
 }
}
// Unified vehicle view: world vehicle and rig share the same camera mode.
let lastRide=null,footDown=0;
const bone=(name)=>avatar.nodes.find(n=>n.name===name);
const headBone=bone('Head'),headScale=headBone.scale.clone();
function rideAction(name,dt,rate=1){setAvatarAction(avatar,name,dt,rate);}
function reach(chain,target,iterations=7){if(chain.some(b=>!b)||!target.toArray().every(Number.isFinite))return;for(let k=0;k<iterations;k++)for(let i=chain.length-2;i>=0;i--){let b=chain[i],end=chain[chain.length-1];avatar.r.updateMatrixWorld(true);let o=b.getWorldPosition(new T.Vector3()),a=end.getWorldPosition(new T.Vector3()).sub(o),d=target.clone().sub(o);if(a.lengthSq()<1e-8||d.lengthSq()<1e-8)continue;let q=new T.Quaternion().setFromUnitVectors(a.normalize(),d.normalize()),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));}}
function vehicleCamera(h,d,lift,dt=1/60){kh26CamDistance(camera,x,z,h,d,lift,lift*.42,dt,false,controlled?.vehicle?.f);}
let kh26Boarding=null,kh26BoardStart=0,kh26ExitAnim=null;
function kh26RideExitPose(moving){
 if(moving||kh26ExitAnim&&life>kh26ExitAnim.until)kh26ExitAnim=null;
 return kh26ExitAnim?.clip||null;
}
function kh26StartAlight(ride,vehicle){
 const name=vehicle?.name||'';
 kh26ExitAnim={clip:ride?(ride.cycle?'Alight from bicycle':'Alight from motorcycle'):/Horse/.test(name)?'Alight from horse':'Stand up (chair)',until:life+.56};
}
function kh26BoardPose(ride,clip,steady){
 if(kh26Boarding!==ride){kh26Boarding=ride;kh26BoardStart=life;kh26ExitAnim=null;}
 return life-kh26BoardStart<.58?clip:steady;
}
function playerCamera(dt){
 headBone.scale.copy(headScale);
 if(lastRide&&lastRide!==mounted){lastRide.model.visible=true;lastRide=null;footDown=0;}
 if(mounted&&!flight){lastRide=mounted;let b=mounted,h=ridgeHeight(x,z),speed=Math.abs(velocity),cycle=!!b.cycle,sc=!!b.scoot;
 b.model.visible=true;b.model.position.set(x,h+.012,z);b.model.rotation.set(0,yaw+PI,-lean,'YXZ');
 avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,yaw+PI,0);const steady=cycle?'Ride bicycle':'Ride motorcycle',action=kh26BoardPose(b,cycle?'Board bicycle':'Board motorcycle',steady);rideAction(action,dt,action!==steady?1:cycle?Math.min(2,speed*.35):0);
 // Align the pelvis to the saddle, then solve hands and feet against vehicle contact points.
 avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3());let seat=b.model.localToWorld(new T.Vector3(0,cycle?.95:sc?.80:.88,cycle?-.28:sc?-.42:-.22));avatar.r.position.add(seat.sub(hip));avatar.r.updateMatrixWorld(true);
 footDown+=(Number(speed<.18)-footDown)*Math.min(1,dt*8);
 for(let side of ['Left','Right']){let q=side==='Left'?1:-1;let grip=b.model.localToWorld(new T.Vector3(q*(cycle?.30:sc?.35:.36),cycle?1.06:sc?1.13:1.12,cycle?.35:sc?.31:.46));reach([bone(side+'Arm'),bone(side+'ForeArm'),bone(side+'Hand')],grip);let phase=life*speed*2+(q<0?PI:0),peg=new T.Vector3(q*(sc?.15:.17),cycle?.35+Math.sin(phase)*.12:sc?.34:.32,cycle?-.04+Math.cos(phase)*.12:sc?.06:-.08);if(side==='Left')peg.lerp(new T.Vector3(.36,.045,-.16),footDown);let target=b.model.localToWorld(peg);reach([bone(side+'UpLeg'),bone(side+'Leg'),bone(side+'Foot')],target);}
 avatar.r.updateMatrixWorld(true);if(thirdPerson)vehicleCamera(h,4.8,2.65,dt);else kh26FirstPerson(lean*.4);lastPX=x;lastPZ=z;return;
 }
 if(controlled?.vehicle&&!flight){let {f,height,passenger}=controlled.vehicle,h=ridgeHeight(x,z),name=controlled.name,horse=name.includes('Horse'),bus=name.includes('ST')||controlled.vehicle.v13Kind==='bus',tractor=name.includes('Tractor'),cityTaxi=controlled.vehicle.v13Kind==='taxi',cityCar=controlled.vehicle.v13Kind==='car'||cityTaxi;avatar.r.visible=true;avatar.r.position.set(x,h,z);avatar.r.rotation.set(0,f.heading,0);const steady=horse?'Ride horse (trot)':'Sit idle (chair)',action=kh26BoardPose(controlled,horse?'Board horse':'Sit down (chair)',steady);rideAction(action,dt,action!==steady?1:horse?Math.min(1.5,(f.speed||0)*.3):1);avatar.r.updateMatrixWorld(true);let hip=bone('Hips').getWorldPosition(new T.Vector3()),seat=new T.Vector3(cityCar?(cityTaxi?(passenger?-.38:.40):(passenger?.38:-.38)):bus?(passenger?-.55:.62):0,cityCar?(cityTaxi?.62:.66):horse?v11HorseSeat[1]+.06:tractor?1.52:bus?1.22:.88,cityCar?(cityTaxi?(passenger?-.73:.37):-.13):bus?(passenger?2.0:3.34):horse?v11HorseSeat[2]:tractor?-.35:passenger?-.62:.22);if(controlled.vehicle.v15Seat)seat.set(...controlled.vehicle.v15Seat);const localSeat=seat.clone(),up=new T.Vector3(0,1,0),base=new T.Vector3(x,h,z);seat.applyAxisAngle(up,f.heading).add(base);avatar.r.position.add(seat.sub(hip));
 if(!passenger){
  const steer=Math.max(-1,Math.min(1,(+!!keys.KeyA-+!!keys.KeyD)*.45));
  for(const [side,sign] of [['Left',1],['Right',-1]]){
   const grip=new T.Vector3(localSeat.x+sign*.19,localSeat.y+(bus?.35:.31)+steer*sign*.14,localSeat.z+(horse?.44:.50)).applyAxisAngle(up,f.heading).add(base);
   reach([bone(side+'Arm'),bone(side+'ForeArm'),bone(side+'Hand')],grip,4);
  }
 }
 if(thirdPerson)vehicleCamera(h,bus?9:tractor?6:5.5,bus?4.8:3.2,dt);else kh26FirstPerson();lastPX=x;lastPZ=z;return;}
 kh26Boarding=null;walkingCamera(dt);
}
window.criticalTest={camera:chooseCamera,step(dt=1/60){walk(dt);playerCamera(dt);updateFullNPCs(dt);},mount(i){if(mounted)interactBike();if(mounted||controlled)return false;let b=rides[i];x=b.x;z=b.z;interactBike();return !!mounted;},exit(){if(mounted)interactBike();else if(controlled)land();},get rides(){return rides.map(b=>b.name)}};
window.vehicleViewDebug=()=>({mode:thirdPerson?'third':'first',mounted:mounted?.name,controlled:controlled?.name,vehicleVisible:mounted?.model.visible,playerVisible:avatar.r.visible,animation:avatar.current,footDown,camera:camera.position.toArray()});

window.playerDebug=()=>({thirdPerson,visible:avatar.r.visible,animation:avatar.current,position:avatar.r.position.toArray(),camera:camera.position.toArray(),inside,indoorVisible:indoorAvatar?.r.visible,indoorAnimation:indoorAvatar?.current});const radar=$('khRadar'),rk=radar.getContext('2d');function radarDraw(){let k=rk;k.clearRect(0,0,240,240);k.save();k.beginPath();k.arc(120,120,120,0,Math.PI*2);k.clip();k.fillStyle='#77965b';k.fillRect(0,0,240,240);k.translate(120,120);let scale=2.7;k.scale(scale,scale);k.translate(-x,-z);k.lineCap=k.lineJoin='round';for(let [w,arr,d] of trails){k.beginPath();arr.forEach(([u,v],i)=>i?k.lineTo(u,v):k.moveTo(u,v));k.strokeStyle='#25292a';k.lineWidth=w+1.6;k.stroke();k.strokeStyle=d?'#b7a383':'#d6d4c9';k.lineWidth=w;k.stroke()}k.fillStyle='#eee9d9';for(let [u,v] of sites)k.fillRect(u-2,v-2,4,4);for(let o of stops){if(Math.hypot(o.a-x,o.b-z)>48)continue;k.fillStyle='#eab64b';k.strokeStyle='#202323';k.lineWidth=.6;k.beginPath();k.arc(o.a,o.b,1.7,0,7);k.fill();k.stroke()}k.restore();k.save();k.translate(120,120);k.rotate(-yaw);k.fillStyle='white';k.strokeStyle='#171b1b';k.lineWidth=2;k.beginPath();k.moveTo(0,-13);k.lineTo(9,9);k.lineTo(0,5);k.lineTo(-9,9);k.closePath();k.fill();k.stroke();k.restore();k.font='bold 19px sans-serif';k.textAlign='center';k.strokeStyle='#101719';k.lineWidth=5;k.strokeText('N',120,23);k.fillStyle='white';k.fillText('N',120,23)}

// V7 — supplied vehicles, traffic and village atmosphere.
const v7Pack={"bus":window.KHAssets["vehicles/bus"],"scooter":window.KHAssets["vehicles/scooter"],"cycle":window.KHAssets["vehicles/cycle"]};
const v7Geo={};
function v7Material(color,rough=.66,metal=.12,opts={}){return new T.MeshStandardMaterial({color,roughness:rough,metalness:metal,side:T.DoubleSide,...opts})}
// V14: compact quantized meshes from the supplied GLBs, decoded once and shared.
const v14Assets=window.akolaModels||null,v14Cache=new Map();
function v14Decode(s,C){let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return new C(a.buffer)}
function v14Geometry(key,a){if(v14Cache.has(key))return v14Cache.get(key);let g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(Float32Array.from(v14Decode(a[0],Int16Array),n=>n/1000),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(v14Decode(a[1],Int8Array),n=>n/127),3));g.setAttribute('color',new T.BufferAttribute(v14Decode(a[2],Uint8Array),3,true));g.setIndex(new T.BufferAttribute(v14Decode(a[3],a[4]<65536?Uint16Array:Uint32Array),1));g.computeBoundingSphere();v14Cache.set(key,g);return g}
const v14Paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.71,metalness:.08,side:T.DoubleSide}),v14Glazing=new T.MeshStandardMaterial({vertexColors:true,metalness:.05,roughness:.18,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
function v14Part(parent,key,a,glass=false){let m=new T.Mesh(v14Geometry(key,a),glass?v14Glazing:v14Paint);m.castShadow=!glass;m.receiveShadow=!glass;parent.add(m);return m}
function kh24BackupBus(root,why){
 kh24Warn('bus-detail','Detailed bus unavailable. Bus service is running with a simpler model.');
 const packRoot=group(root);
 try{
  if(!Array.isArray(v7Pack.bus)||!v7Pack.bus.length)throw Error('Missing backup bus mesh');
  const original=v7Model('bus',packRoot);root.userData.kh24BusSource='backup';return original;
 }catch(e){
  packRoot.removeFromParent();
  kh24Warn('bus-backup','Backup bus also unavailable. A lightweight bus keeps the routes playable.');
  const meshRoot=group(root),door=group(meshRoot,1.25,0,0);
  box(meshRoot,0xb5342a,0,1.38,0,2.55,1.67,7.82);
  box(meshRoot,0xe9d6ac,0,2.51,0,2.48,.39,7.75);
  box(meshRoot,0x4a6571,0,2.06,3.93,2.17,.61,.041);
  for(const side of [-1,1]){
   for(let n=0;n<6;n++)box(meshRoot,0x4a6571,side*1.29,2.05,-3.03+n*1.16,.033,.46,.91);
   for(const z of [-2.52,2.55])cyl(meshRoot,0x252828,side*1.28,.48,z,.47,.47,.26,14,0,0,Math.PI/2);
   box(meshRoot,0xe8bd69,side*.80,.84,3.95,.25,.19,.041);
  }
  box(door,0xe1cfaa,0,1.42,2.42,.08,1.56,.76);
  root.userData.kh24BusSource='lightweight';
  return {root:meshRoot,door};
 }
}
function v14BusModel(root){
 const valid=a=>a&&typeof a==='object'&&Object.keys(a).length>0;
 if(!valid(v14Assets?.bus)||!valid(v14Assets?.busFar))return kh24BackupBus(root,'Missing bus detail or distance model');
 let r=group(root),near=group(r),door=group(near),far=group(r);
 try{
  for(let [key,a] of Object.entries(v14Assets.bus))v14Part(key.startsWith('door')?door:near,'bus'+key,a,key.toLowerCase().includes('glass'));
  for(let [key,a] of Object.entries(v14Assets.busFar))v14Part(far,'busFar'+key,a,key.toLowerCase().includes('glass'));
  far.visible=false;root.userData.v14Bus={near,far,door};root.userData.kh24BusSource='detailed';return {root:r,door};
 }catch(e){r.removeFromParent();return kh24BackupBus(root,String(e));}
}
function v14TaxiModel(){if(!v14Assets)return v13Car(0xe4b633);let r=group(street);for(let [k,a] of Object.entries(v14Assets.taxi))v14Part(r,'taxi'+k,a,k==='glass');return r}
function v14LOD(model,dist){let a=model.userData.v14Bus;if(a){let near=dist<38;a.near.visible=near;a.far.visible=!near}}
function v14BusRoute(data){
 let path=data.path.slice(),stops=data.stops.slice(),last=path.at(-1);
 let points=[[last[0],last[1]],[4,125.8],[-1.7,126.9],[-1.7,143],[-1.7,195],[-1.7,215],[-1.7,262],[-26,262],[-49,262],[-49,217],[-2,217],[2.0,212],[1.8,195],[1.8,143],[1.8,128],[4,125.8],[11.6,125.8]];
 for(let i=1;i<points.length;i++){let a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.8));for(let k=1;k<=n;k++)path.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n]);if(i===7)stops.push([path.length-1,'अकोला बस डेपो · Akola']);}
 return {path,stops}
}
function v14NPC(i){
 if(!v14Assets){let rig=makeAvatar(street,true);styleVillager(rig,i);return {root:rig.r,rig}}
 let a=v14Assets.npcs[i],geo=v14Geometry('npc'+i,a).clone(),root=group(street),m=new T.Mesh(geo,v14Paint);m.castShadow=true;m.receiveShadow=true;root.add(m);
 let p=geo.attributes.position,original=p.array.slice(),h=geo.boundingSphere?Math.max(...Array.from(original).filter((_,j)=>j%3===1)):1.7;
 return {root,v14NPC:true,mesh:m,original,h,phase:i*.63,gait:0,role:i};
}
function v14NPCPose(a,dt,moving,fallen,talking,running){
 let p=a.mesh.geometry.attributes.position,base=a.original,h=a.h; a.gait+=dt*(running?12:moving?7:2);let phase=a.gait,amp=moving?(running?.34:.21):.025;
 for(let j=0;j<base.length;j+=3){let X=base[j],Y=base[j+1],Z=base[j+2],y=Y/h,q=X<0?-1:1;let leg=y<.48?Math.pow((.48-y)/.48,1.2):0;let arm=y>.39&&y<.79&&Math.abs(X)>.19?Math.min(1,(Math.abs(X)-.19)*13)*Math.sin((y-.39)/.40*Math.PI):0;let wave=Math.sin(phase+q*Math.PI/2),step=wave*amp*leg,swing=-wave*amp*.59*arm; p.array[j]=X+(talking?Math.sin(phase*1.3)*.04*arm:0);p.array[j+1]=Y+Math.max(0,wave)*amp*.16*leg+(talking?.04*Math.abs(Math.sin(phase))*arm:0);p.array[j+2]=Z+step+swing+(talking?.12*arm:0)}
 p.needsUpdate=true;a.root.rotation.x=fallen?Math.PI/2:0;if(fallen)a.root.position.y+=.12;else a.mesh.position.y=moving?.018*Math.abs(Math.sin(phase)):0;
}

function v7Model(kind,root,paint=0xf4eee3){
 let g=group(root);if(!v7Geo[kind])v7Geo[kind]=v7Pack[kind].map(a=>{let h=new T.BufferGeometry();h.setAttribute('position',new T.BufferAttribute(unpackVehicle(a.p,Float32Array),3));h.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.n,Int16Array),v=>v/32767),3));h.setIndex(new T.BufferAttribute(unpackVehicle(a.i,Uint16Array),1));h.computeBoundingSphere();return h});
 const busColors={0:0xb8b9b5,1:0x252725,2:0xb8b9b5,3:0x252725,4:0xb8b9b5,5:0x252725,6:0xb8b9b5,7:0x252725,8:0xb32728,9:0xe0c89e,10:0xe8c665,11:0xb52323,12:0xfce9c7,13:0x464b4a,14:0x575a54,15:0xcfc4a5,16:0x444544,17:0xe4dccc,18:0xbc2929,19:0x3f494b,20:0x8caab6,21:0x343837,22:0xf4c96b,23:0xf4c96b,24:0x424b4d,25:0x8caab6,26:0xe0bb52,27:0xc82d2d,28:0x3b3e3c,29:0x3b3e3c,30:0x262a29,31:0x444444,32:0x373a3a,33:0x6d6b62,34:0x53433c,35:0x59473d,36:0x383b38,37:0x383b38,38:0x6c5747,39:0x7b6552,40:0x8a8170,41:0x64665e,42:0x534a45,43:0x534a45};
 const palette=[v7Material(paint,.32,.25),v7Material(0x242729,.88,.03),v7Material(0xa4a7a2,.38,.6)];
 let door;v7Pack[kind].forEach((a,j)=>{let i=+a.name,glass=kind==='bus'&&[20,25].includes(i),mat=kind==='bus'?v7Material(busColors[i]||0x59564f,glass?.18:.62,glass?.04:.16,glass?{transparent:true,opacity:.22,depthWrite:false}:{}):palette[i];let m=new T.Mesh(v7Geo[kind][j],mat);m.castShadow=!glass;m.receiveShadow=true;g.add(m);if(kind==='bus'&&i===18)door=m;});root.userData.vehicleAsset={bus:'Mumbai BEST Bus',scooter:'Honda Activa',cycle:'Cycle Bike Lowpoly'}[kind];return {g,door};
}
busLife.model.clear();busLife.model.scale.setScalar(1);const v7Bus=v14BusModel(busLife.model);window.kh24BusSource=busLife.model.userData.kh24BusSource;vehicleGroundShadow(busLife.model,3.2,8.9);
banner(busLife.model,'BEST  •  खाकटा',0,2.31,3.99,1.33,.25,'#272827','#ffcf57');
for(let q of [-1,1]){let s=group(busLife.model,q*1.15,.97,-.35);s.rotation.y=q*PI/2;banner(s,'BEST  •  खाकटा',0,0,0,2.65,.24,'#a22526','#fff1ce')}
busLife.solids.forEach(b=>{b[2]=1.25;b[3]=1.25});
{
 // Mesh dimensions before world transforms. Exclude the separate door, decals and shadow.
 const model=busLife.model.userData.v14Bus?.near||v7Bus.root||v7Bus.g,bounds=new T.Box3();
 model?.traverse(m=>{if(!m.isMesh||!m.geometry||m.parent===v7Bus.door)return;m.geometry.computeBoundingBox();m.updateMatrix();bounds.union(m.geometry.boundingBox.clone().applyMatrix4(m.matrix));});
 if(!bounds.isEmpty()){
  const {min,max}=bounds;
  if(max.z-min.z>5&&max.z-min.z<12&&max.x-min.x>1.3&&max.x-min.x<4.5)busLife.bounds={left:min.x,right:max.x,back:min.z,front:max.z};
 }
}
const v7Seats=[[.62,1.24,3.34],[.62,1.20,.95],[-.64,1.20,-.65],[.62,1.20,-1.80],[-.65,1.20,-2.70],[.62,1.20,-.50]];
function v7Sit(rig,model,seat,dt){rig.r.position.copy(model.position);rig.r.rotation.y=model.rotation.y;setAvatarAction(rig,'Sit idle (chair)',dt);rig.r.updateMatrixWorld(true);let hip=rig.nodes.find(n=>n.name==='Hips').getWorldPosition(new T.Vector3());rig.r.position.add(model.localToWorld(new T.Vector3(...seat)).sub(hip))}
const busPeople=Array.from({length:5},(_,i)=>{let rig=makeAvatar(street,true);styleVillager(rig,i+2);rig.r.scale.multiplyScalar(.90);return {rig,seat:v7Seats[i+1],state:'seat'}});
let v7StopToken='',v7Dwell=0,v7Door=0,v7Boarded=0,v7Alighted=0;
function v7BusTick(dt){
 let f=busLife,m=f.model,atStop=!f.manual&&f.wait>0&&f.speed<.1,token=f.laps+':'+f.i+':'+f.visited;
 if(atStop&&token!==v7StopToken){let first=!v7StopToken;v7StopToken=token;v7Dwell=0;f.wait=Math.max(f.wait,10.8);let exit=0,board=0;
 busPeople.forEach((p,i)=>{if(first&&i>=2&&i<4||p.state!== 'seat'){if(board<2){p.state='board';p.queueSlot=board;p.stage=board++*1.65;p.counted=false;p.curb=null;p.queueSide=null}}else if(exit<2){p.state='alight';p.stage=exit++*.72;p.counted=false}else p.state='seat';});
 busPeople.filter(p=>p.state==='board').sort((a,b)=>a.seat[2]-b.seat[2]).forEach((p,i)=>{p.queueSlot=i;p.stage=i*1.65;});}
 if(atStop)v7Dwell+=dt;v7Door+=(+(atStop&&v7Dwell<9.6)-v7Door)*Math.min(1,dt*5);if(v7Bus.door){v7Bus.door.position.z=-.78*v7Door;v7Bus.door.position.x=-.05*v7Door;}
 let near=Math.hypot(x-f.u,z-f.v)<55||flight;
 for(let p of busPeople){
 if(p.state==='curb'){let c=p.curb;c.age+=dt;let d=Math.min(.9*dt,Math.max(0,4-c.age*.68)),u=c.x+Math.sin(c.a)*d,v=c.z+Math.cos(c.a)*d;if(clearAt(u,v,.18,null)){c.x=u;c.z=v}p.rig.r.position.set(c.x,ridgeHeight(c.x,c.z),c.z);p.rig.r.rotation.y=c.a;p.rig.r.visible=c.age<9&&(flight||Math.hypot(x-c.x,z-c.z)<55);if(p.rig.r.visible)setAvatarAction(p.rig,d>.01?'Walk':'Idle',dt);continue}
 p.rig.r.visible=near;if(!atStop||p.state==='seat'){if(near)v7Sit(p.rig,m,p.seat,dt);continue}
 let t=v7Dwell-p.stage,board=p.state==='board';
 if(board&&p.queueSide===null){p.queueSide=[-3,-3.55,-4.1].find(side=>[0,1,2].every(n=>{const w=m.localToWorld(new T.Vector3(side,0,3.64-n*1.02));return clearAt(w.x,w.z,.26,f);}))??0;}
 const lead=board?p.queueSlot||0:0,queueStart=3.7+lead*1.65,queueEnd=4.55+lead*1.65,advance=board?T.MathUtils.smoothstep(v7Dwell,queueStart,queueEnd):0;
 let points=board?[p.queueSide?[p.queueSide,0,3.64-(lead+1)*1.02*(1-advance)]:[-2.6,0,3.64],[-1.55,0,3.64],[-.90,.55,3.64],[p.seat[0],.78,p.seat[2]]]:[[p.seat[0],.78,p.seat[2]],[-.90,.55,3.64],[-1.55,0,3.64],[-2.7,0,3.64]];
 let q=Math.max(0,Math.min(2.999,((t-(board?4.65:.7))/(board?4.25:3.75))*3)),k=Math.floor(q),a=new T.Vector3(...points[k]),b=new T.Vector3(...points[k+1]),pos=a.clone().lerp(b,q-k);
 if(t<(board?4.65:.7)&&!board){if(near)v7Sit(p.rig,m,p.seat,dt);continue}
 if(q>=2.998){if(!p.counted){p.counted=true;if(board)v7Boarded++;else v7Alighted++}if(board){p.state='seat';if(near)v7Sit(p.rig,m,p.seat,dt);continue}}
 let wp=m.localToWorld(pos);if(pos.y<.1)wp.y=ridgeHeight(wp.x,wp.z);p.rig.r.position.copy(wp);p.rig.r.rotation.y=f.heading+Math.atan2(b.x-a.x,b.z-a.z);if(near)setAvatarAction(p.rig,q>=2.998||(t<(board?4.65:.7)&&!(board&&p.queueSide&&v7Dwell>queueStart&&v7Dwell<queueEnd))?'Idle':'Walk',dt);
 if(!board&&q>=2.998){p.state='curb';p.curb={x:wp.x,z:wp.z,a:f.heading-PI/2,age:0}}
 }
}
// Replace parked and moving bikes with the supplied geometry, keeping the original controls.
const scooterColors=[0xe9e9df,0x8a2338,0x203b62,0x49605b,0xa3a8ac,0x272832,0xc7a46d];
let v7Scooters=0;
function v7RideAsset(b){if(!b.scoot&&!b.cycle)return;b.model.clear();let p=b.scoot?scooterColors[v7Scooters++%scooterColors.length]:0x314c53;v7Model(b.scoot?'scooter':'cycle',b.model,p);let stand=group(b.model);rod3(stand,0x323638,.11,.35,-.22,.32,.015,-.27,.024);b.stand=stand;b.model.userData.parkLean=b.scoot?-.13:-.17;vehicleGroundShadow(b.model,b.scoot?1.05:.68,b.scoot?2.25:2.0);if(b.scoot)b.name='Honda Activa';else b.name='Cycle · साइकिल'}
for(let b of rides)v7RideAsset(b);
for(let [i,site] of [...marketUpdate.shops.slice(0,10),...homes.slice(0,10)].entries()){
 if(i%2)continue;let a=site.a??site.angle??0,found;
 for(let side of [-1,1])for(let d of [3.6,4.9,6.1]){let u=site.x+Math.cos(a)*d*side,z=site.z-Math.sin(a)*d*side;if(!found&&!roadNear(u,z,.75)&&[-.7,0,.7].every(t=>clearAt(u+Math.sin(a)*t,z+Math.cos(a)*t,.46,null)))found=[u,z]}
 if(found){let [bx,bz]=found,model=group(street,bx,ridgeHeight(bx,bz),bz),b={name:'Honda Activa',scoot:true,paint:v7Material(scooterColors[i%7]),model,x:bx,z:bz,a:a+PI,bx,bz,initial:a+PI};rides.push(b);v7RideAsset(b)}
}
function v7Park(){for(let b of rides){if(!b.stand)continue;let active=b===mounted;b.stand.visible=!active;if(!active){b.model.rotation.z=b.model.userData.parkLean;b.model.position.y=ridgeHeight(b.x,b.z)+.035}else{b.stand.visible=false}}}
v7Park();
// Road truck: independently moving cargo vehicle with a driver and a real localized footprint.
const cargoModel=group(street),v7Truck=routeFollower({...trafficRoutes.bus,stops:[]},5.8,1.2,Math.floor(trafficRoutes.bus.path.length*.66));
let truckWhite=0xe0bc7d,truckRust=0x91513a,truckDark=0x292c2c;box(cargoModel,truckDark,0,.42,0,1.85,.30,5.05);box(cargoModel,truckWhite,0,1.02,1.48,1.92,.83,1.62);box(cargoModel,truckWhite,0,1.90,.70,1.92,.79,.10);for(let q of [-1,1]){box(cargoModel,truckWhite,q*.91,1.78,2.23,.12,1.01,.12);box(cargoModel,truckWhite,q*.91,1.78,.73,.12,1.01,.12)}let truckGlass=v7Material(0x789da7,.15,.05,{transparent:true,opacity:.27,depthWrite:false});box(cargoModel,truckGlass,0,1.89,2.306,1.64,.64,.055);box(cargoModel,truckWhite,0,2.30,1.48,2.02,.15,1.78);box(cargoModel,0x594d3b,0,.9,-.73,2.03,.22,2.92);for(let q of [-1,1]){box(cargoModel,truckRust,q*.96,1.35,-.76,.12,.8,3.0);box(cargoModel,truckGlass,q*.977,1.88,1.49,.04,.53,1.16);for(let j=0;j<6;j++)box(cargoModel,0xd2a36c,q*1.04,1.35,-2.13+j*.53,.05,.64,.055);box(cargoModel,0xe4dfb6,q*.70,.99,2.32,.34,.24,.08);for(let z of [-1.68,1.7]){cyl(cargoModel,truckDark,q*.97,.48,z,.46,.46,.29,22,0,0,PI/2);cyl(cargoModel,0xb4ab96,q*1.13,.48,z,.25,.25,.045,18,0,0,PI/2)}}box(cargoModel,truckRust,0,1.35,-2.24,1.86,.8,.14);box(cargoModel,0x4b5944,0,1.79,-.8,1.9,.23,2.81);banner(cargoModel,'GOODS CARRIER',0,2.24,2.34,1.55,.18,'#332b23','#ffebba');vehicleGroundShadow(cargoModel,2.6,5.8);
const cargoRig=makeAvatar(street,true);let cargoSolid=[[v7Truck.u,v7Truck.v,1.05,1.05],[v7Truck.u,v7Truck.v,1.05,1.05]];blocks.push(...cargoSolid);
function v7TruckTick(dt){cargoModel.visible=false;cargoRig.r.visible=false;cargoSolid.forEach(b=>b[0]=99999);v7Truck.u=99999;v7Truck.v=99999;return;const f=v7Truck;let d=Math.hypot(f.u-x,f.v-z),ahead=(x-f.u)*Math.sin(f.heading)+(z-f.v)*Math.cos(f.heading),cross=(x-f.u)*Math.cos(f.heading)-(z-f.v)*Math.sin(f.heading);f.step(dt,(!flight&&d<5&&ahead>0&&Math.abs(cross)<1.5)||[busLife,autoLife,...parkedAutoFleet.filter(a=>a.f.active||a.f.manual).map(a=>a.f)].some(o=>Math.hypot(o.u-f.u,o.v-f.v)<7&&Math.abs((o.u-f.u)*Math.cos(f.heading)-(o.v-f.v)*Math.sin(f.heading))<1.9&&((o.u-f.u)*Math.sin(f.heading)+(o.v-f.v)*Math.cos(f.heading))>0));cargoModel.position.set(f.u,ridgeHeight(f.u,f.v),f.v);cargoModel.rotation.y=f.heading;cargoSolid.forEach((b,i)=>{let k=i?1.18:-1.18;b[0]=f.u+Math.sin(f.heading)*k;b[1]=f.v+Math.cos(f.heading)*k});cargoRig.r.visible=d<50||flight;if(cargoRig.r.visible)v7Sit(cargoRig,cargoModel,[-.56,1.20,1.57],dt)}
// Auto dispatch and drive collision handling. Reuse the existing parked collisions.
function v7OwnClear(f,u,v,r=.55){let s=f.solids||[],save=s.map(b=>b[0]);try{s.forEach(b=>b[0]=1e6);return clearAt(u,v,r,f)}finally{s.forEach((b,i)=>b[0]=save[i])}}
function v7AutoPose(f,model){model.position.set(f.u,ridgeHeight(f.u,f.v)+.015,f.v);model.rotation.y=f.heading;for(let b of f.solids||[]){b[0]=f.u;b[1]=f.v}}
function v7Connect(f){let route=trafficRoutes.bus.path,choices=route.map((p,i)=>({i,p,d:Math.hypot(p[0]-f.u,p[1]-f.v)})).sort((a,b)=>a.d-b.d),target;
 for(let o of choices.filter((o,j)=>j%4===0).slice(0,12)){let path=navPath([f.u,f.v],o.p);if(path&&path.length>0){target={...o,path};break}}
 if(!target)return false;f.connector=target.path;f.connectIndex=0;f.runner=routeFollower(trafficRoutes.bus,4.4,4,target.i);f.runner.wait=0;f.active=true;return true
}
function v7AutoTick(f,dt){if(f.manual||!f.active)return;if(window.v11BlockCheck?.(f)){f.speed=0;return;}if(f.connector){let p=f.connector[f.connectIndex];if(!p){f.connector=null;return}let dx=p[0]-f.u,dz=p[1]-f.v,d=Math.hypot(dx,dz);if(d<.16){f.connectIndex++;return}let a=Math.atan2(dx,dz);f.heading+=Math.atan2(Math.sin(a-f.heading),Math.cos(a-f.heading))*Math.min(1,dt*5);let step=Math.min(d,dt*2.5),u=f.u+dx/d*step,v=f.v+dz/d*step;if(v7OwnClear(f,u,v,.44)){f.u=u;f.v=v;f.speed=2.5}else{f.speed=0;f.connector=null;f.active=false;message('Auto stopped: exit or drive around obstruction')}return}
 let r=f.runner;if(r){let before=[r.u,r.v,r.i,r.heading];r.step(dt,[busLife,v7Truck,autoLife].some(o=>o!==f&&Math.hypot(o.u-f.u,o.v-f.v)<4&&Math.abs((o.u-f.u)*Math.cos(f.heading)-(o.v-f.v)*Math.sin(f.heading))<1.4&&((o.u-f.u)*Math.sin(f.heading)+(o.v-f.v)*Math.cos(f.heading))>0));if(v7OwnClear(f,r.u,r.v,.48)){Object.assign(f,{u:r.u,v:r.v,heading:r.heading,speed:r.speed})}else{[r.u,r.v,r.i,r.heading]=before;f.speed=0}}
}
autoLife.model=autoLifeModel;autoLife.solids=[[autoLife.u,autoLife.v,.68,1.03]];blocks.push(...autoLife.solids);
for(let o of parkedAutoFleet){o.f.model=o.model;o.f.active=false;o.rig=makeAvatar(street,true);o.rig.r.scale.multiplyScalar(.91);}
function v7Traffic(dt){v7BusTick(dt);v7TruckTick(dt);v7AutoPose(autoLife,autoLifeModel);for(let o of parkedAutoFleet){v7AutoTick(o.f,dt);v7AutoPose(o.f,o.model);o.rig.r.visible=!(controlled?.vehicle?.f===o.f&&!controlled.vehicle.passenger)&&Math.hypot(o.f.u-x,o.f.v-z)<45;if(o.rig.r.visible)v7Sit(o.rig,o.model,[0,.88,.22],dt)}v7Park()}
const v7OrigDrive=driveLife;
driveLife=function(f,mode,model,solids=[],height=2,max=7,passenger=false){
 if(controlled||mounted)return;let auto=mode.includes('Auto'),bus=mode.includes('ST');if(!auto&&!bus)return v7OrigDrive(f,mode,model,solids,height,max,passenger);
 model=model||f.model;f.solids=f.solids||solids;if(bus&&f.speed>.25){message('Wait until the bus stops');return}
 let parked=parkedAutoFleet.some(o=>o.f===f);
 if(passenger&&parked&&!f.active){if(!v7Connect(f)){message('No clear road · use E to drive');return}}
 let vel=0;f.manual=!passenger;if(!passenger)f.speed=0;
 pilot({name:mode,vehicle:{f,model,height,passenger},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
 if(!passenger){if(f.v8Brake){vel*=.55;f.v8Brake=false}let throttle=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(throttle);vel+=(throttle*max*(1+.24*boost)-vel)*Math.min(1,dt*(3+boost));if(keys.Space)vel*=Math.max(0,1-dt*12);let a=f.heading+(+!!keys.KeyA-+!!keys.KeyD)*dt*(bus?.65:1.15)*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1);let u=f.u+Math.sin(a)*vel*dt,v=f.v+Math.cos(a)*vel*dt;let fits=(bus?[-2.4,0,2.4]:[-.64,0,.64]).every(k=>v7OwnClear(f,u+Math.sin(a)*k,v+Math.cos(a)*k,bus?.83:.39));if(fits){f.u=u;f.v=v;f.heading=a}else vel=0;f.speed=Math.abs(vel);if(bus){model.position.set(f.u,ridgeHeight(f.u,f.v),f.v);model.rotation.y=f.heading;f.solids.forEach((b,i)=>{let k=(i-1)*2.15;b[0]=f.u+Math.sin(a)*k;b[1]=f.v+Math.cos(a)*k})}else v7AutoPose(f,model)}
 x=f.u;z=f.v;yaw=f.heading+PI;where(x,z,yaw);
 },exit(){f.manual=false;f.speed=0;let a=f.heading,landing;for(let d of [2.0,-2.0,2.9,-2.9,4,-4]){let u=f.u+Math.cos(a)*d,v=f.v-Math.sin(a)*d;if(clearAt(u,v,.3,null)){landing=[u,v];break}}[x,z]=landing||safeNear(f.u+Math.cos(a)*3.4,f.v-Math.sin(a)*3.4,.35);if(!passenger){if(parked){f.active=false;f.connector=null;f.runner=null}else if(f.route){let best=0,d=Infinity;f.route.forEach((p,i)=>{let q=Math.hypot(p[0]-f.u,p[1]-f.v);if(q<d){d=q;best=i}});f.i=Math.max(0,best-1);f.wait=1.5}}yaw=a+PI;pitch=0}})
}
// Automatic clock and localized weather reactions.
let v7Sensitivity=1;
try{const look=Number(localStorage.getItem('kh28Sensitivity'));if([.45,.7,1,1.35,1.7].includes(look))v7Sensitivity=look;}catch{}let gameMinutes=7*60,autoClock=true,autoWeather=true,weatherLeft=80,wetLevel=0,wasRain=false;
const v7Clock=$('clock');document.body.append(v7Clock);v7Clock.className='v7clock';v7Clock.title='Click to advance time • N';const v7Periods=['Morning','Afternoon','Evening','Night'],v7Icons=['☀','☀','◐','☾'];
function v7Period(t){return t>=360&&t<720?0:t>=720&&t<1020?1:t>=1020&&t<1200?2:3}
let v7ClockCache="";function v7TimeLabel(){let t=Math.floor(gameMinutes),i=v7Period(t),cache=t+":"+raining;if(v7ClockCache===cache)return;v7ClockCache=cache;const [clock,suffix]=window.kh21Time(t).split(' ');v7Clock.innerHTML='<span aria-hidden="true">'+v7Icons[i]+'</span><b>'+clock+' <em>'+suffix+'</em></b><small>'+v7Periods[i]+(raining?' · Rain':'')+'</small>';if($('v7Time'))$('v7Time').textContent=v7Periods[i]+' · '+clock+' '+suffix}
function v7NextTime(){let i=(v7Period(gameMinutes)+1)%4;gameMinutes=[7*60,13*60,18*60,22*60][i];setClock(i);v7TimeLabel()}
v7Clock.onclick=v7NextTime;
let lastRoster=-10;let rainActors=new Map(),v7UmbrellaColors=[0x602938,0x24595e,0x354862,0xd49a35,0x424140];
function v7Umbrella(i){let root=group(street);cyl(root,v7UmbrellaColors[i%5],0,2.03,0,.08,.58,.24,12);rod3(root,0x454746,.11,1.12,0,.11,2.04,0,.013);root.visible=false;return root}
// Queue nearby NPC rain reactions instead of routing an entire crowd on one frame.
const v25RainQueue=new Map();
function v25RainNear(p){
 const v=p.root?.position;if(!v)return false;
 if(!flight)return Math.hypot(v.x-x,v.z-z)<=48;
 return camera.position.y-ridgeHeight(camera.position.x,camera.position.z)<65&&Math.hypot(v.x-camera.position.x,v.z-camera.position.z)<=48;
}
function v7RainRoster(){
 const list=[...folk.filter(p=>p!==anjali&&!p.mintReplacement&&!p.tea&&!p.cartVendor),...mintPeople.filter(p=>p.route)];
 for(const [i,p] of list.entries())if(!p.v8Fallen&&!rainActors.has(p)&&!v25RainQueue.has(p)&&v25RainNear(p))v25RainQueue.set(p,i);
}
function v25RainStepRoster(){
 let registered=0;
 for(const [p,i] of v25RainQueue){
  v25RainQueue.delete(p);
  if(p.v8Fallen||rainActors.has(p)||!v25RainNear(p))continue;
  const v=p.root.position,s={i,p,path:null,n:0,hidden:false,umbrella:null,home:[v.x,v.z]};
  let searched=false;
  if(i%3===0){
   let door=null,best=28;
   for(const h of homes){const d=Math.hypot(h.point[0]-v.x,h.point[1]-v.z);if(d<best){best=d;door=h;}}
   if(door){searched=true;s.path=navPath([v.x,v.z],door.point,2400);}
  }
  if(!s.path?.length){s.path=null;s.umbrella=v7Umbrella(i);}
  rainActors.set(p,s);
  if(++registered>=2||searched)break;
 }
}
// Rain particles appear immediately; roads only start collecting water after sustained rain.
function kh24AdvanceWetness(wet,age,rain,dt){
 const time=Math.max(0,dt),delay=3.5;
 if(!rain)return Math.max(0,wet-time/55);
 const wetTime=Math.max(0,age+time-delay)-Math.max(0,age-delay);
 return Math.min(1,wet+wetTime/12);
}
function kh24SetRoadWetness(level){
 if(wetLevel===0&&level>0)dirty=true;
 wetLevel=level;atmosphere.rainRoad.value=level;
 const road=$('roadBtn'),label=(level>.5?'Wet':level>0?'Damp':'Dry')+' road · P';
 if(road.textContent!==label)road.textContent=label;
}
function kh24ManualRoad(){kh24RoadOverride=wetLevel>.5?0:1;kh24SetRoadWetness(kh24RoadOverride);dirty=true;}
function v7Weather(dt){
 if(autoClock){gameMinutes=(gameMinutes+dt)%1440;let p=v7Period(gameMinutes);if(p!==hour)setClock(p)}v7TimeLabel();
 if(autoWeather){weatherLeft-=dt;if(weatherLeft<=0){toggleRain();weatherLeft=raining?37:100}}
 if(raining){if(!wasRain||life-lastRoster>2){lastRoster=life;v7RainRoster()}v25RainStepRoster()}else if(v25RainQueue.size){v25RainQueue.clear()}
 if(!raining&&wasRain){for(let [p,s] of rainActors){p.khShelter=false;p.khRainHidden=false;if(s.umbrella)street.remove(s.umbrella);if(p.route){p.root.visible=true;p.route.path=null}}rainActors.clear()}
 wasRain=raining;
 kh24SetRoadWetness(kh24RoadOverride??kh24AdvanceWetness(wetLevel,kh24RainAge,raining,dt));
 if(raining)kh24RainAge+=Math.max(0,dt);
 for(let [p,s] of rainActors){if(p.v8Fallen){if(s.umbrella)s.umbrella.visible=false;continue}let v=p.root.position;if(s.path){p.khShelter=true;let dest=s.path[s.n];if(!dest){s.hidden=true;p.khRainHidden=true;p.root.visible=false;if(p.head)p.head.userData.mask.visible=false;continue}let dx=dest[0]-v.x,dz=dest[1]-v.z,d=Math.hypot(dx,dz);if(d<.13){s.n++;continue}let k=Math.min(d,dt*2.65);v.x+=dx/d*k;v.z+=dz/d*k;if(p.route)v.y=ridgeHeight(v.x,v.z);p.root.rotation.y=Math.atan2(dx,dz)}else if(s.umbrella){s.umbrella.position.set(v.x+.11,ridgeHeight(v.x,v.z),v.z);s.umbrella.visible=Math.hypot(v.x-x,v.z-z)<45||flight}}
}
for(let shop of marketUpdate.shops.filter(s=>s.label.includes('पान'))){person(shop.x-Math.sin(shop.a)*.12,shop.z-Math.cos(shop.a)*.12,shop.a,null,null,'पानवाला',true);let p=folk.at(-1);p.cartVendor=true;p.angle=shop.a;p.root.rotation.y=shop.a}
// Full-screen game pause/settings UI, preserving the existing live world.
settings.innerHTML=`<div class="v7setting"><div class="v7wordmark"><small>खाकटा गाउँ</small><strong>KHAKATA</strong><span>VILLAGE OPEN WORLD</span></div><div class="v7pause">Ⅱ &nbsp; GAME PAUSED</div><button id="khClose" class="v7resume">▶ &nbsp; RESUME GAME <span>ESC</span></button><nav id="v7Tabs"><button data-tab="visual" class="active">Graphics</button><button data-tab="game">Game</button><button data-tab="controls">Controls</button><button data-tab="audio">Audio</button></nav><div class="v7panel" data-panel="visual"><h2>Graphics & camera</h2><label>Quality<select id="v7Quality"><option value="0">Automatic</option><option value="1">High</option><option value="2">Low</option></select></label><button class="kh21Choice" id="kh34GraphicsRetry" type="button" hidden>Retry standard graphics</button><label>Camera<select id="khCamera"><option value="first">First person</option><option value="third">Third person</option></select></label><label>Shoulder view<select id="v7Shoulder"><option value="left">Left</option><option value="center" selected>Center</option><option value="right">Right</option></select></label><button id="v7Recenter" type="button">Recenter camera</button><button id="v7Full">Toggle fullscreen</button></div><div class="v7panel" data-panel="game" hidden><h2>Village settings</h2><label>Automatic clock<input type="checkbox" id="v7AutoTime" checked></label><label>Time<button id="v7Time">Morning</button></label><label>Automatic weather<input type="checkbox" id="v7AutoRain" checked></label><label>Rain<button id="v7Rain">Toggle rain</button></label><button id="v7Wet">Wet / dry road</button><div class="v7row"><button id="v7Home">Home</button><button id="v7Map">Village map</button></div></div><div class="v7panel" data-panel="controls" hidden><h2>Controls</h2><label>On-screen controls<input id="v7Pad" type="checkbox"></label><label>Look sensitivity<select id="v7Look"><option value="0.45">Very low</option><option value="0.7">Low</option><option value="1" selected>Normal</option><option value="1.35">High</option><option value="1.7">Very high</option></select></label><div class="v7controls"><span><kbd>W A S D</kbd> Walk / drive</span><span><kbd>SHIFT</kbd> Run</span><span><kbd>E</kbd> Ride / exit</span><span><kbd>I</kbd> Drive bus / auto</span><span><kbd>U</kbd> Passenger</span><span><kbd>C</kbd> Camera</span><span><kbd>Q</kbd> Eagle view</span><span><kbd>M</kbd> Map</span><span><kbd>F</kbd> Interact</span><span><kbd>Y</kbd> Rain</span><span><kbd>B</kbd> Horn</span><span><kbd>N</kbd> Time</span></div><div class="v7row"><button id="v7Ride">Ride / passenger</button><button id="v7Drive">Drive nearby</button></div></div><div class="v7panel" data-panel="audio" hidden><h2>Audio</h2><label>Village sound<button id="v7Sound">Toggle sound</button></label></div><footer>V13 &nbsp; • &nbsp; KHAKATA / NAGAR</footer></div>`;
const kh34RetryButton=$('kh34GraphicsRetry');
kh34RetryButton.hidden=!kh34Forced||kh23Phone;
kh34RetryButton.onclick=()=>{const u=new URL(location.href);u.searchParams.delete('graphics');location.replace(u.href);};
function v7Open(){if(settings.open)return;window.kh27SeatClose?.();keys={};$('v7Quality').value=mode;$('v7Quality').title=hdr?'Resolution and performance preset':'SDR · resolution and performance preset';for(const [i,name] of ['Automatic','High','Low'].entries())$('v7Quality').options[i].textContent=name+(hdr?'':' (SDR)');$('khCamera').value=thirdPerson?'third':'first';$('v7AutoTime').checked=autoClock;$('v7AutoRain').checked=autoWeather;$('v7Rain').textContent=raining?'Rain on':'Rain off';v7TimeLabel();villageSounds.pause(true);$('v7Sound').textContent=villageSounds.muted?'Unmute sound':'Mute sound';$('v7Pad').checked=window.KHMobile.isMobile()&&!document.body.classList.contains('kh21PadOff');$('v7Look').value=String(v7Sensitivity);$('v7Shoulder').value=window.kh28CameraOptions().shoulder;settings.showModal();window.kh20MenuOpen?.(settings,gameMinutes,raining);}
function v7Close(){settings.close();keys={};villageSounds.pause(false);last=performance.now();$('khGear').focus({preventScroll:true});}
$('khGear').onclick=v7Open;$('khClose').onclick=v7Close;settings.addEventListener('cancel',e=>{e.preventDefault();v7Close()});
settings.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{settings.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));settings.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab)});
$('v7Pad').onchange=e=>{document.body.classList.toggle('kh21PadOff',!e.target.checked);$('pad').style.display=e.target.checked?'grid':'none';};$('v7Look').onchange=e=>{v7Sensitivity=+e.target.value;try{localStorage.setItem('kh28Sensitivity',String(v7Sensitivity));}catch{}};$('v7Shoulder').onchange=e=>window.kh28Shoulder(e.target.value);$('v7Recenter').onclick=()=>{v7Close();window.kh28CameraRecenter();};$('khCamera').onchange=e=>chooseCamera(e.target.value);$('v7Quality').onchange=e=>kh20Quality(+e.target.value);$('v7Full').onclick=()=>$('wide').click();$('v7AutoTime').onchange=e=>autoClock=e.target.checked;$('v7Time').onclick=v7NextTime;$('v7AutoRain').onchange=e=>autoWeather=e.target.checked;$('v7Rain').onclick=()=>{toggleRain();weatherLeft=raining?37:100;$('v7Rain').textContent=raining?'Rain on':'Rain off'};$('v7Wet').onclick=kh24ManualRoad;$('v7Home').onclick=()=>{v7Close();$('family').click()};$('v7Map').onclick=()=>{v7Close();toggleMap()};$('v7Ride').onclick=()=>{v7Close();let a=nearestAct('KeyU');a?a.fn():interactBike()};$('v7Drive').onclick=()=>{v7Close();let a=nearestAct('KeyI');a?a.fn():message('Move closer to a vehicle')};$('v7Sound').onclick=()=>{$('khSound').click();$('v7Sound').textContent=villageSounds.muted?'Unmute sound':'Mute sound'};
document.addEventListener('keydown',e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat){if(settings.open)v7Close();else if(mapOpen)toggleMap();else v7Open();}return}if(settings.open){if(settings.kh22Key?.(e)){e.preventDefault();e.stopImmediatePropagation();return;}if(e.target.tagName!=='SELECT'&&e.target.tagName!=='INPUT'&&e.target.tagName!=='BUTTON')e.preventDefault();e.stopPropagation();return}if(e.target?.closest?.('input,textarea,[contenteditable]'))return;if(e.code==='KeyN'&&!e.repeat){e.stopImmediatePropagation();v7NextTime()}if(e.code==='KeyY'&&!e.repeat){weatherLeft=raining?100:37}},true);
$('roadBtn').onclick=kh24ManualRoad;
v7TimeLabel();
window.v7Test={state(){return {time:gameMinutes,rain:raining,wet:wetLevel,umbrellas:[...rainActors.values()].filter(s=>s.umbrella).length,shelter:[...rainActors.values()].filter(s=>s.path).length,hidden:[...rainActors.values()].filter(s=>s.hidden).length,boarded:v7Boarded,alighted:v7Alighted,busDoor:v7Door,bus:[busLife.u,busLife.v],truck:[v7Truck.u,v7Truck.v],autos:parkedAutoFleet.map(o=>({p:[o.f.u,o.f.v],active:o.f.active,manual:o.f.manual,solids:o.f.solids.length,heading:o.f.heading,connector:o.f.connector?.length})),scooters:rides.filter(b=>b.scoot).length,cycles:rides.filter(b=>b.cycle).length,panVendors:marketUpdate.shops.filter(s=>s.label.includes('पान')).length,parkedLean:rides.filter(b=>b.stand&&b!==mounted).map(b=>b.model.rotation.z),settings:settings.open,player:window.vehicleViewDebug()}},auto(i,passenger){if(controlled)land();let o=parkedAutoFleet[i];x=o.f.u;z=o.f.v;driveLife(o.f,passenger?'Auto Passenger':'Auto Driver',o.model,o.f.solids,1.65,6,passenger);return !!controlled},step(s,drive=false){for(let k=0;k<s*10;k++){life+=.1;if(drive)keys.KeyW=true;v7Weather(.1);busLife.testStep(.1);v7Traffic(.1);if(controlled)controlled.update(.1);playerCamera(.1)}keys={}},rain(v){if(raining!==v)toggleRain()},clock(v){gameMinutes=v;v7Weather(0)},busStop(){busLife.wait=12;busLife.speed=0;},exit(){if(controlled)land()},menu:v7Open};

// V8: geometry from the three supplied GLB archives. Source images were not included.
// Reconstruct foliage textures and materials without altering the shared original game world.
const v8AssetPack={"trees":window.KHAssets["environment/trees"],"grass":window.KHAssets["environment/grass"],"truck":window.KHAssets["environment/truck"]};
function v8Geometry(a){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(unpackVehicle(a.p,Float32Array),3));g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.n,Int16Array),v=>v/32767),3));g.setAttribute('uv',new T.BufferAttribute(unpackVehicle(a.uv,Float32Array),2));g.setIndex(new T.BufferAttribute(unpackVehicle(a.i,a.large?Uint32Array:Uint16Array),1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
let v8Seed=109273;function v8Random(){v8Seed=(Math.imul(v8Seed,1664525)+1013904223)>>>0;return v8Seed/4294967296}
const v8Texture=(draw,size=512,repeat=false)=>{let c=document.createElement('canvas');c.width=c.height=size;draw(c.getContext('2d'),size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const v8BarkMap=v8Texture((c,n)=>{c.fillStyle='#564733';c.fillRect(0,0,n,n);for(let k=0;k<1900;k++){let x=v8Random()*n,y=v8Random()*n,w=.8+v8Random()*5,h=8+v8Random()*83;c.strokeStyle=['#39312499','#87725799','#75604399','#aa957044','#2e291f77'][k%5];c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+5,y+h*.28,x-6,y+h*.64,x+4,y+h);c.stroke()}},256,true);
function v8LeafTexture(pine){return v8Texture((c,n)=>{
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  let x0=(col+.5)*n/4,y0=(row+.5)*n/4;
  for(let j=0;j<105;j++){
   let a=v8Random()*Math.PI*2,r=Math.sqrt(v8Random())*n*.090,x=x0+Math.cos(a)*r,y=y0+Math.sin(a)*r;
   c.save();c.translate(x,y);c.rotate(a+v8Random()*.9);let hue=74+v8Random()*38,sat=37+v8Random()*26,lum=24+v8Random()*28;
   c.fillStyle='hsl('+hue+','+sat+'%,'+lum+'%)';c.beginPath();if(pine){c.moveTo(-2,-13);c.lineTo(3,14);c.lineTo(-2,10)}else c.ellipse(0,0,5+v8Random()*9,2.6+v8Random()*6,0,0,Math.PI*2);c.fill();c.strokeStyle='#b4cc7270';c.lineWidth=.6;c.beginPath();c.moveTo(-5,0);c.lineTo(5,0);c.stroke();c.restore();
  }
 }
},512)}
const v8Leaves=v8LeafTexture(false),v8Needles=v8LeafTexture(true);
const v8TreeMats=[new T.MeshLambertMaterial({map:v8BarkMap,color:0xbaa98a,side:T.DoubleSide}),new T.MeshLambertMaterial({map:v8Needles,alphaTest:.32,side:T.DoubleSide,color:0xb3c997}),new T.MeshLambertMaterial({map:v8BarkMap,color:0xd2bd9f,side:T.DoubleSide}),new T.MeshLambertMaterial({map:v8Leaves,alphaTest:.32,side:T.DoubleSide,color:0xf0f2ce})];
const v8TreeGeometry=v8AssetPack.trees.map(v=>v.parts.map(a=>({g:v8Geometry(a),m:v8TreeMats[a.mat]})));
const v8TreeLists=new Map();let v8TreesCount=0;
for(let [i,site] of v8TreeSlots.entries()){
 let [u,v,h,kind]=site;if(!inland(u,v))continue;
 // Same known tree footprints; choose broadleaf orchard & village trees and taller mixed woodland at distance.
 let opts=kind==='orchard'?[2,3,5,6,11]:kind==='grove'?[12,7,5]:kind==='gate'?[2,3,5]:u<-105?[0,2,3,5,6,7,8,9,11,12]:[2,3,4,5,6,7,10,11,13,14];
 let id=opts[(i*17+Math.floor(Math.abs(u*3+v)))%opts.length],asset=v8AssetPack.trees[id],sz=h*(kind==='belt'?.96:1);
 let width=kind==='grove'?Math.min(1.75,1.05/asset.width):kind==='gate'?.78:kind==='orchard'?Math.min(1.5,1.02/asset.width):1.0;
 let mat=new T.Matrix4().compose(new T.Vector3(u,ridgeHeight(u,v)+.01,v),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),(i*2.39996)%(Math.PI*2)),new T.Vector3(sz*width,sz,sz*width));
 let key=id+':'+Math.floor(u/95)+':'+Math.floor(v/95);if(!v8TreeLists.has(key))v8TreeLists.set(key,{id,instances:[]});v8TreeLists.get(key).instances.push({mat,i});v8TreesCount++;
}
for(let {id,instances} of v8TreeLists.values())for(let {g,m} of v8TreeGeometry[id]){
 let treeMesh=new T.InstancedMesh(g,m,instances.length);treeMesh.name='Supplied tree pack';instances.forEach(({mat,i},n)=>{treeMesh.setMatrixAt(n,mat);let c=new T.Color().setHSL(.21+(i%5)*.009,.09,.81+(i%4)*.045);treeMesh.setColorAt(n,c)});treeMesh.computeBoundingSphere();treeMesh.receiveShadow=true;street.add(treeMesh);
}
// Reuse grass patches across the actual terrain, with an adaptive nearby 3D grass layer.
// The world soil / grass base shader remains visible beyond grass detail range.
const v8GrassMap=v8Texture((c,n)=>{
 for(let r=0;r<2;r++){let base=(r+1)*n/2-2;for(let j=0;j<40;j++){let x=v8Random()*n,w=2.4+v8Random()*6,h=32+v8Random()*n*.40,lean=(v8Random()-.5)*65;
 let g=c.createLinearGradient(x,base,x+lean,base-h);g.addColorStop(0,'#414f25');g.addColorStop(.4,['#758f36','#6b8a42','#89a74a','#576f34'][j%4]);g.addColorStop(1,'#b1c069');c.fillStyle=g;c.beginPath();c.moveTo(x-w,base);c.quadraticCurveTo(x+lean*.3,base-h*.55,x+lean,base-h);c.quadraticCurveTo(x+lean*.48+w,base-h*.42,x+w,base);c.fill()}
 }
},256);
const v8GrassMat=new T.MeshLambertMaterial({map:v8GrassMap,alphaTest:.35,side:T.DoubleSide,color:0xc2cfa3});
let v8GrassMeshes=v8AssetPack.grass.map(a=>{let m=new T.InstancedMesh(v8Geometry(a),v8GrassMat,720);m.count=0;m.frustumCulled=false;m.name='Supplied grass patch';m.receiveShadow=true;street.add(m);return m});
let v8GrassCount=0,v8GrassLast='',v8GrassCache=new Map();
function v8GrassEligible(u,v){let dx=u-v12Salon.u,dz=v-v12Salon.v,c=Math.cos(v12Salon.a),s=Math.sin(v12Salon.a),lx=dx*c-dz*s,lz=dx*s+dz*c;if(lx>-4.75&&lx<5.55&&Math.abs(lz)<4.35)return false;
 if(!inland(u,v)||v<-106&&Math.abs(u)<71||Math.hypot(u+184,v+66)<15||Math.hypot(u,v+14)<9)return false;
 if(roadNear(u,v,1.35)||ways.some(([a,b,w,h])=>Math.abs(u-a)<w/2+1.4&&Math.abs(v-b)<h/2+1.4)||hillRoad.some(p=>Math.hypot(p[0]-u,p[1]-v)<3.1))return false;
 if(blocks.some(([a,b,w,h])=>Math.abs(u-a)<w+1.25&&Math.abs(v-b)<h+1.25)||fields.some(([a,b,w,h])=>Math.abs(u-a)<w/2+1.4&&Math.abs(v-b)<h/2+1.4))return false;
 if(u>106&&u<200&&v>-122&&v<-25)return false; // cultivation beds and orchard aisles are not lawns
 let y=ridgeHeight(u,v);if(!Number.isFinite(y)||Math.abs(ridgeHeight(u+1.2,v)-y)>.70||Math.abs(ridgeHeight(u,v+1.2)-y)>.70)return false;
 return true
}
function v8GrassRefresh(force=false){
 let u=flight?camera.position.x:x,v=flight?camera.position.z:z;let high=flight&&camera.position.y-ridgeHeight(u,v)>65,key=Math.floor(u/6)+':'+Math.floor(v/6)+':'+high+':'+mode;
 if(key===v8GrassLast&&!force)return;v8GrassLast=key;v8GrassMeshes.forEach(m=>m.count=0);v8GrassCount=0;if(high)return;
 let rad=mode===2?26:mode===0?34:42,step=2.3,o=new T.Object3D();
 for(let a=Math.floor((u-rad)/step);a<=Math.ceil((u+rad)/step);a++)for(let b=Math.floor((v-rad)/step);b<=Math.ceil((v+rad)/step);b++){
  let hash=(Math.imul(a,73856093)^Math.imul(b,19349663))>>>0,r=(hash%1009)/1009,X=a*step+(r-.5)*.9,Z=b*step+(Math.sin(hash)*.49);
  if((X-u)**2+(Z-v)**2>rad*rad)continue;
  // Keep bare earth within the crowded village and densely place original patches on meadow verges.
  if(Math.abs(X)<82&&Z>-102&&Z<55&&r<.31)continue;
  let k=a+':'+b,ok=v8GrassCache.get(k);if(ok===undefined){ok=v8GrassEligible(X,Z);v8GrassCache.set(k,ok)}
  if(!ok)continue;let mesh=v8GrassMeshes[hash%v8GrassMeshes.length];if(mesh.count>=mesh.instanceMatrix.count)continue;
  let s=.82+r*.35;o.position.set(X,ridgeHeight(X,Z)+.025,Z);o.rotation.set(0,r*6.283,0);o.scale.set(s,.51+r*.50,s);o.updateMatrix();mesh.setMatrixAt(mesh.count,o.matrix);mesh.setColorAt(mesh.count,new T.Color().setHSL(.19+r*.025,.11,.77+r*.20));mesh.count++;v8GrassCount++;
 }
 v8GrassMeshes.forEach(m=>{m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
}
v8GrassRefresh(true);
// Replace the moving sanitation truck, retaining the route and wheel meshes from the supplied geometry.
gar.clear();let v8GarbageWheels=new Map();
function v8TruckColor(a){
 let n=a.name;if(n.includes('Glass'))return 'glass';if(a.mat===1)return 'hub';if(a.mat===2)return 'tire';if(/LightF[LR]01/.test(n))return 'headlight';if(/LightB[RL]/.test(n))return 'tail';if(/LightS|Siren/.test(n))return 'amber';
 if(/Head_I_Head_01|fdoor_I_Lfdoor_01/.test(n))return 'cab';if(/Head_I_Head_04|fdoor_I_Lfdoor_02/.test(n))return 'cab';if(/Wiper|Seatbelt|BodyINT|Clutch|Gear|Start|Stop|Wheel_I_Wheel/.test(n))return 'interior';
 if(/Body_I_Body_0[12]|Lbdoor|Garbage_Auto/.test(n)||a.mat===4)return 'body';return 'metal';
}
const v8TruckMats={glass:v7Material(0x90b4c5,.18,.02,{transparent:true,opacity:.27,depthWrite:false}),hub:v7Material(0xa7ada8,.35,.68),tire:v7Material(0x262927,.94,.0),headlight:v7Material(0xfff3c1,.24,.15,{emissive:0xe5bb65,emissiveIntensity:.32}),tail:v7Material(0x9e211d,.35,.08),amber:v7Material(0xebaa35,.42,.10),cab:v7Material(0xe5dfbf,.4,.22),interior:v7Material(0x424b45,.88,.05),body:v7Material(0x45824c,.65,.18),metal:v7Material(0x6d7770,.5,.38)};
for(let a of v8AssetPack.truck){let g=v8Geometry(a),mat=v8TruckMats[v8TruckColor(a)],m=new T.Mesh(g,mat);m.receiveShadow=true;m.castShadow=mat!==v8TruckMats.glass;
 if(a.mat===1||a.mat===2){let c=g.boundingBox.getCenter(new T.Vector3()),key=(c.x<0?'L':'R')+Math.round(c.z*2);let wheel=v8GarbageWheels.get(key);if(!wheel){wheel=group(gar,c.x,c.y,c.z);v8GarbageWheels.set(key,wheel)}g.translate(-wheel.position.x,-wheel.position.y,-wheel.position.z);wheel.add(m)}else gar.add(m);
}
gar.userData.vehicleAsset='HK Garbage Truck 001';vehicleGroundShadow(gar,2.7,6.3);for(let q of [-1,1]){let sign=group(gar,q*1.06,1.73,-.40);sign.rotation.y=q*PI/2;banner(sign,'स्वच्छ खाकटा',0,0,.01,2.1,.37,'#215d35','#fff2c3')}
const v8GarbageRig=makeAvatar(street,true);styleVillager(v8GarbageRig,3);v8GarbageRig.r.scale.multiplyScalar(.92);
const v8GarbageBlocks=Array.from({length:3},()=>[garbage.u,garbage.v,.79,.79]);blocks.push(...v8GarbageBlocks);
function v8GarbageTick(dt){
 for(let [i,b] of v8GarbageBlocks.entries()){let a=(i-1)*1.8;b[0]=garbage.u+Math.sin(garbage.heading)*a;b[1]=garbage.v+Math.cos(garbage.heading)*a}
 for(let w of v8GarbageWheels.values())w.rotation.x+=garbage.speed*dt/.35;
 v8GarbageRig.r.visible=flight||Math.hypot(x-garbage.u,z-garbage.v)<46;if(v8GarbageRig.r.visible)v7Sit(v8GarbageRig,gar,[-.51,1.12,2.10],dt);
}
// Non-graphic pedestrian yield, knockdown and recovery for manual driving.
let v8Hits=0,v8Avoided=0,v8Falls=new Map();
function v8Victims(){return [...folk.filter(p=>!p.kh28Defeated&&!p.mintReplacement&&p!==anjali&&!p.v8Child&&!p.khRainHidden&&(!p.cartVendor||p.v8Service)),...mintPeople.filter(p=>!p.kh28Defeated&&!p.khRainHidden&&!p.id?.includes('meditating')&&p.root.visible)]}
function v8Driving(){if(flight||inside)return null;if(mounted)return {speed:Math.abs(velocity),heading:yaw+PI+(velocity<0?PI:0),half:.36,front:.77,solids:[]};let v=controlled?.vehicle;if(v&&!v.passenger&&v.f){let large=controlled.name.includes('ST'),tractor=controlled.name.includes('Tractor');return {speed:Math.abs(v.f.speed||0),heading:v.f.heading,half:large?1.06:tractor?.83:.65,front:large?3.15:tractor?1.48:1.05,solids:v.f.solids||[]}}return null}
function v8Clear(u,v,r,solid=[]){let saved=solid.map(b=>b[0]);try{solid.forEach(b=>b[0]=999999);return clearAt(u,v,r,mounted)}finally{solid.forEach((b,i)=>b[0]=saved[i])}}
function v8Yield(dt){
 let d=v8Driving();if(!d||d.speed<.65)return;let fx=Math.sin(d.heading),fz=Math.cos(d.heading),sx=fz,sz=-fx;
 for(let p of v8Victims()){if(v8Falls.has(p)||p.khShelter)continue;let pos=p.root.position,du=pos.x-x,dv=pos.z-z,front=du*fx+dv*fz,side=du*sx+dv*sz;
  if(front<d.front+.45||front>d.front+Math.min(6,1.9+d.speed*.58)||Math.abs(side)>d.half+.65)continue;
  let q=Math.abs(side)<.05?(p.i%2?1:-1):Math.sign(side),k=dt*(d.speed>4?3.2:2.45),u=pos.x+sx*q*k,v=pos.z+sz*q*k;
  if(v8Clear(u,v,.23,d.solids)){pos.x=u;pos.z=v;p.root.rotation.y=Math.atan2(sx*q,sz*q);p.v8DodgeUntil=life+.25;if(!p.v8Avoiding){p.v8Avoiding=true;v8Avoided++}}
 }
}
function v8Segment(px,pz,ax,az,bx,bz){let dx=bx-ax,dz=bz-az,t=T.MathUtils.clamp(((px-ax)*dx+(pz-az)*dz)/Math.max(.000001,dx*dx+dz*dz),0,1);return Math.hypot(px-ax-t*dx,pz-az-t*dz)}
function v8Knock(p,d){if(v8Falls.has(p)||p.v8Immune>life)return false;let pos=p.root.position,fx=Math.sin(d.heading),fz=Math.cos(d.heading),side=(pos.x-x)*fz-(pos.z-z)*fx,sign=side>=0?1:-1;
 let away=.38+Math.min(.66,d.speed*.055),nx=pos.x+fx*.21+fz*sign*away,nz=pos.z+fz*.21-fx*sign*away;
 let state={time:0,duration:2.45+Math.min(.75,d.speed*.055),yaw:d.heading+sign*PI/2,px:pos.x,pz:pos.z,nx:pos.x,nz:pos.z};
 if(v8Clear(nx,nz,.2,d.solids)){state.nx=nx;state.nz=nz}
 v8Falls.set(p,state);p.v8Fallen=true;p.v8DodgeUntil=0;p.khShelter=false;if(rainActors.has(p)){let a=rainActors.get(p);if(a.umbrella)a.umbrella.visible=false}
 if(p.route){p.route.path=null;p.route.wait=0}
 p.root.rotation.y=state.yaw;v8Hits++;v10ImpactVoice(pos.x,pos.z);message('Pedestrian collision · Slow down');return true
}
function v8Impact(ax,az,dt){
 let d=v8Driving();if(!d)return;let speed=Math.max(d.speed,Math.hypot(x-ax,z-az)/Math.max(dt,.001));if(speed<1.25)return;d.speed=speed;
 let fx=Math.sin(d.heading),fz=Math.cos(d.heading),front=d.front;let avx=ax+fx*front,avz=az+fz*front,bvx=x+fx*front,bvz=z+fz*front;
 for(let p of v8Victims()){if(v8Falls.has(p))continue;let v=p.root.position;if(Math.hypot(v.x-x,v.z-z)>front+3+speed*dt)continue;
  let dist=Math.min(v8Segment(v.x,v.z,avx,avz,bvx,bvz),v8Segment(v.x,v.z,ax,az,x,z));if(dist<d.half+.27&&v8Knock(p,d)){if(mounted)velocity*=.58;else if(controlled?.vehicle?.f)controlled.vehicle.f.v8Brake=true}
 }
}
function v8FallTick(dt){
 for(let [p,s] of v8Falls){s.time+=dt;let t=Math.min(1,s.time/.21);p.root.position.x=s.px+(s.nx-s.px)*t;p.root.position.z=s.pz+(s.nz-s.pz)*t;
 if(s.time>=s.duration){p.v8Fallen=false;p.v8Immune=life+1.0;p.root.rotation.x=0;p.root.rotation.z=0;let a=khNPCs.get(p);if(a){a.root.rotation.x=0;a.root.rotation.z=0}p.root.rotation.y=s.yaw;p.v8Avoiding=false;if(p.route){p.route.path=null;p.route.wait=.35}v8Falls.delete(p);continue}
 let tilt=Math.min(1,s.time/.24,(s.duration-s.time)/.66)*PI/2;p.root.rotation.order='YXZ';p.root.rotation.y=s.yaw;p.root.rotation.x=-tilt;
 if(p.route)p.root.position.y=groundFor(p.root.position.x,p.root.position.z)+.12*Math.sin(tilt);
 }
 for(let p of v8Victims())if(p.v8DodgeUntil<life)p.v8Avoiding=false;
}
function v8FallVisual(dt){
 for(let [p,s] of v8Falls){let a=khNPCs.get(p);if(a){let tilt=Math.min(1,s.time/.24,(s.duration-s.time)/.66)*PI/2;a.root.rotation.order='YXZ';a.root.rotation.y=s.yaw;a.root.rotation.x=-tilt;a.root.position.y=ridgeHeight(p.root.position.x,p.root.position.z)+.13*Math.sin(tilt);}
  else if(p.route){p.root.rotation.x=-Math.min(1,s.time/.24,(s.duration-s.time)/.66)*PI/2}
 }
}
window.v8Test={state(){return {trees:v8TreesCount,treeVariants:new Set([...v8TreeLists.values()].map(t=>t.id)).size,grass:v8GrassCount,garbageAsset:gar.userData.vehicleAsset,garbage:[garbage.u,garbage.v],wheels:v8GarbageWheels.size,hits:v8Hits,avoids:v8Avoided,fallen:v8Falls.size,people:folk.length,mint:mintPeople.length}},npc(){return [...folk,...mintPeople].map(p=>({name:p.name,line:p.line,pos:[p.root.position.x,p.root.position.z],type:p.id||'villager'}))},grass(){v8GrassRefresh(true);return v8GrassCount},step(n){for(let i=0;i<n*10;i++){life+=.1;garbage.step(.1);gar.position.set(garbage.u,ridgeHeight(garbage.u,garbage.v),garbage.v);gar.rotation.y=garbage.heading;v8GarbageTick(.1);v8FallTick(.1);v8FallVisual(.1)}return this.state()},collision(){let p=v8Victims().find(p=>!p.cartVendor&&Math.hypot(x-p.root.position.x,z-p.root.position.z)<150)||v8Victims()[0];if(!p)return false;let prev=[x,z],u=p.root.position.x,v=p.root.position.z;x=u;z=v-.6;let d={heading:0,speed:6,solids:[],half:.36,front:.77};let dist=v8Segment(u,v,u,v-1.4,u,v+.17);let hit=dist<d.half+.27&&v8Knock(p,d);[x,z]=prev;return hit},driveScenario(){if(controlled)land();if(mounted)interactBike();let b=rides.find(b=>!b.cycle),p=v8Victims().find(p=>!p.cartVendor&&p.i>0&&roadNear(p.root.position.x,p.root.position.z,0)&&clearAt(p.root.position.x,p.root.position.z+1.1,.36,b));if(!b||!p)return {available:false};mounted=b;x=p.root.position.x;z=p.root.position.z+1.1;yaw=0;velocity=6;keys={KeyW:true};let ox=x,oz=z,before=v8Hits;v8Yield(.10);walk(.10);v8Impact(ox,oz,.10);updateFullNPCs(.1);v8FallVisual(.1);keys={};return {available:true,hit:v8Hits>before,delta:Math.hypot(x-ox,z-oz),victim:p.name,fallen:v8Falls.size}},vehicle(){return {pos:gar.position.toArray(),heading:gar.rotation.y}}};

// V9: supplied animated village models, animal NPC-only controls, home guard, street & vehicle lighting.
await stage('KHAKATA / Indian villagers, animals and night lighting');
const V9GLTFLoader=(()=>{
const {
	AnimationClip,
	Bone,
	Box3,
	BufferAttribute,
	BufferGeometry,
	ClampToEdgeWrapping,
	Color,
	ColorManagement,
	DirectionalLight,
	DoubleSide,
	FileLoader,
	FrontSide,
	Group,
	ImageBitmapLoader,
	InstancedMesh,
	InterleavedBuffer,
	InterleavedBufferAttribute,
	Interpolant,
	InterpolateDiscrete,
	InterpolateLinear,
	Line,
	LineBasicMaterial,
	LineLoop,
	LineSegments,
	LinearFilter,
	LinearMipmapLinearFilter,
	LinearMipmapNearestFilter,
	LinearSRGBColorSpace,
	Loader,
	LoaderUtils,
	Material,
	MathUtils,
	Matrix4,
	Mesh,
	MeshBasicMaterial,
	MeshPhysicalMaterial,
	MeshStandardMaterial,
	MirroredRepeatWrapping,
	NearestFilter,
	NearestMipmapLinearFilter,
	NearestMipmapNearestFilter,
	NumberKeyframeTrack,
	Object3D,
	OrthographicCamera,
	PerspectiveCamera,
	PointLight,
	Points,
	PointsMaterial,
	PropertyBinding,
	Quaternion,
	QuaternionKeyframeTrack,
	RepeatWrapping,
	Skeleton,
	SkinnedMesh,
	Sphere,
	SpotLight,
	Texture,
	TextureLoader,
	TriangleFanDrawMode,
	TriangleStripDrawMode,
	Vector2,
	Vector3,
	VectorKeyframeTrack,
	SRGBColorSpace,
	InstancedBufferAttribute
}=T;
function toTrianglesDrawMode(g){return g;}

class GLTFLoader extends Loader {

	constructor( manager ) {

		super( manager );

		this.dracoLoader = null;
		this.ktx2Loader = null;
		this.meshoptDecoder = null;

		this.pluginCallbacks = [];

		this.register( function ( parser ) {

			return new GLTFMaterialsClearcoatExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureBasisUExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureWebPExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFTextureAVIFExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsSheenExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsTransmissionExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsVolumeExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsIorExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsEmissiveStrengthExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsSpecularExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsIridescenceExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsAnisotropyExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMaterialsBumpExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFLightsExtension( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMeshoptCompression( parser );

		} );

		this.register( function ( parser ) {

			return new GLTFMeshGpuInstancing( parser );

		} );

	}

	load( url, onLoad, onProgress, onError ) {

		const scope = this;

		let resourcePath;

		if ( this.resourcePath !== '' ) {

			resourcePath = this.resourcePath;

		} else if ( this.path !== '' ) {

			// If a base path is set, resources will be relative paths from that plus the relative path of the gltf file
			// Example  path = 'https://my-cnd-server.com/', url = 'assets/models/model.gltf'
			// resourcePath = 'https://my-cnd-server.com/assets/models/'
			// referenced resource 'model.bin' will be loaded from 'https://my-cnd-server.com/assets/models/model.bin'
			// referenced resource '../textures/texture.png' will be loaded from 'https://my-cnd-server.com/assets/textures/texture.png'
			const relativeUrl = LoaderUtils.extractUrlBase( url );
			resourcePath = LoaderUtils.resolveURL( relativeUrl, this.path );

		} else {

			resourcePath = LoaderUtils.extractUrlBase( url );

		}

		// Tells the LoadingManager to track an extra item, which resolves after
		// the model is fully loaded. This means the count of items loaded will
		// be incorrect, but ensures manager.onLoad() does not fire early.
		this.manager.itemStart( url );

		const _onError = function ( e ) {

			if ( onError ) {

				onError( e );

			} else {

				console.error( e );

			}

			scope.manager.itemError( url );
			scope.manager.itemEnd( url );

		};

		const loader = new FileLoader( this.manager );

		loader.setPath( this.path );
		loader.setResponseType( 'arraybuffer' );
		loader.setRequestHeader( this.requestHeader );
		loader.setWithCredentials( this.withCredentials );

		loader.load( url, function ( data ) {

			try {

				scope.parse( data, resourcePath, function ( gltf ) {

					onLoad( gltf );

					scope.manager.itemEnd( url );

				}, _onError );

			} catch ( e ) {

				_onError( e );

			}

		}, onProgress, _onError );

	}

	setDRACOLoader( dracoLoader ) {

		this.dracoLoader = dracoLoader;
		return this;

	}

	setDDSLoader() {

		throw new Error(

			'THREE.GLTFLoader: "MSFT_texture_dds" no longer supported. Please update to "KHR_texture_basisu".'

		);

	}

	setKTX2Loader( ktx2Loader ) {

		this.ktx2Loader = ktx2Loader;
		return this;

	}

	setMeshoptDecoder( meshoptDecoder ) {

		this.meshoptDecoder = meshoptDecoder;
		return this;

	}

	register( callback ) {

		if ( this.pluginCallbacks.indexOf( callback ) === - 1 ) {

			this.pluginCallbacks.push( callback );

		}

		return this;

	}

	unregister( callback ) {

		if ( this.pluginCallbacks.indexOf( callback ) !== - 1 ) {

			this.pluginCallbacks.splice( this.pluginCallbacks.indexOf( callback ), 1 );

		}

		return this;

	}

	parse( data, path, onLoad, onError ) {

		let json;
		const extensions = {};
		const plugins = {};
		const textDecoder = new TextDecoder();

		if ( typeof data === 'string' ) {

			json = JSON.parse( data );

		} else if ( data instanceof ArrayBuffer ) {

			const magic = textDecoder.decode( new Uint8Array( data, 0, 4 ) );

			if ( magic === BINARY_EXTENSION_HEADER_MAGIC ) {

				try {

					extensions[ EXTENSIONS.KHR_BINARY_GLTF ] = new GLTFBinaryExtension( data );

				} catch ( error ) {

					if ( onError ) onError( error );
					return;

				}

				json = JSON.parse( extensions[ EXTENSIONS.KHR_BINARY_GLTF ].content );

			} else {

				json = JSON.parse( textDecoder.decode( data ) );

			}

		} else {

			json = data;

		}

		if ( json.asset === undefined || json.asset.version[ 0 ] < 2 ) {

			if ( onError ) onError( new Error( 'THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.' ) );
			return;

		}

		const parser = new GLTFParser( json, {

			path: path || this.resourcePath || '',
			crossOrigin: this.crossOrigin,
			requestHeader: this.requestHeader,
			manager: this.manager,
			ktx2Loader: this.ktx2Loader,
			meshoptDecoder: this.meshoptDecoder

		} );

		parser.fileLoader.setRequestHeader( this.requestHeader );

		for ( let i = 0; i < this.pluginCallbacks.length; i ++ ) {

			const plugin = this.pluginCallbacks[ i ]( parser );

			if ( ! plugin.name ) console.error( 'THREE.GLTFLoader: Invalid plugin found: missing name' );

			plugins[ plugin.name ] = plugin;

			// Workaround to avoid determining as unknown extension
			// in addUnknownExtensionsToUserData().
			// Remove this workaround if we move all the existing
			// extension handlers to plugin system
			extensions[ plugin.name ] = true;

		}

		if ( json.extensionsUsed ) {

			for ( let i = 0; i < json.extensionsUsed.length; ++ i ) {

				const extensionName = json.extensionsUsed[ i ];
				const extensionsRequired = json.extensionsRequired || [];

				switch ( extensionName ) {

					case EXTENSIONS.KHR_MATERIALS_UNLIT:
						extensions[ extensionName ] = new GLTFMaterialsUnlitExtension();
						break;

					case EXTENSIONS.KHR_DRACO_MESH_COMPRESSION:
						extensions[ extensionName ] = new GLTFDracoMeshCompressionExtension( json, this.dracoLoader );
						break;

					case EXTENSIONS.KHR_TEXTURE_TRANSFORM:
						extensions[ extensionName ] = new GLTFTextureTransformExtension();
						break;

					case EXTENSIONS.KHR_MESH_QUANTIZATION:
						extensions[ extensionName ] = new GLTFMeshQuantizationExtension();
						break;

					default:

						if ( extensionsRequired.indexOf( extensionName ) >= 0 && plugins[ extensionName ] === undefined ) {

							console.warn( 'THREE.GLTFLoader: Unknown extension "' + extensionName + '".' );

						}

				}

			}

		}

		parser.setExtensions( extensions );
		parser.setPlugins( plugins );
		parser.parse( onLoad, onError );

	}

	parseAsync( data, path ) {

		const scope = this;

		return new Promise( function ( resolve, reject ) {

			scope.parse( data, path, resolve, reject );

		} );

	}

}

/* GLTFREGISTRY */

function GLTFRegistry() {

	let objects = {};

	return	{

		get: function ( key ) {

			return objects[ key ];

		},

		add: function ( key, object ) {

			objects[ key ] = object;

		},

		remove: function ( key ) {

			delete objects[ key ];

		},

		removeAll: function () {

			objects = {};

		}

	};

}

/*********************************/
/********** EXTENSIONS ***********/
/*********************************/

const EXTENSIONS = {
	KHR_BINARY_GLTF: 'KHR_binary_glTF',
	KHR_DRACO_MESH_COMPRESSION: 'KHR_draco_mesh_compression',
	KHR_LIGHTS_PUNCTUAL: 'KHR_lights_punctual',
	KHR_MATERIALS_CLEARCOAT: 'KHR_materials_clearcoat',
	KHR_MATERIALS_IOR: 'KHR_materials_ior',
	KHR_MATERIALS_SHEEN: 'KHR_materials_sheen',
	KHR_MATERIALS_SPECULAR: 'KHR_materials_specular',
	KHR_MATERIALS_TRANSMISSION: 'KHR_materials_transmission',
	KHR_MATERIALS_IRIDESCENCE: 'KHR_materials_iridescence',
	KHR_MATERIALS_ANISOTROPY: 'KHR_materials_anisotropy',
	KHR_MATERIALS_UNLIT: 'KHR_materials_unlit',
	KHR_MATERIALS_VOLUME: 'KHR_materials_volume',
	KHR_TEXTURE_BASISU: 'KHR_texture_basisu',
	KHR_TEXTURE_TRANSFORM: 'KHR_texture_transform',
	KHR_MESH_QUANTIZATION: 'KHR_mesh_quantization',
	KHR_MATERIALS_EMISSIVE_STRENGTH: 'KHR_materials_emissive_strength',
	EXT_MATERIALS_BUMP: 'EXT_materials_bump',
	EXT_TEXTURE_WEBP: 'EXT_texture_webp',
	EXT_TEXTURE_AVIF: 'EXT_texture_avif',
	EXT_MESHOPT_COMPRESSION: 'EXT_meshopt_compression',
	EXT_MESH_GPU_INSTANCING: 'EXT_mesh_gpu_instancing'
};

/**
 * Punctual Lights Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_lights_punctual
 */
class GLTFLightsExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_LIGHTS_PUNCTUAL;

		// Object3D instance caches
		this.cache = { refs: {}, uses: {} };

	}

	_markDefs() {

		const parser = this.parser;
		const nodeDefs = this.parser.json.nodes || [];

		for ( let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex ++ ) {

			const nodeDef = nodeDefs[ nodeIndex ];

			if ( nodeDef.extensions
					&& nodeDef.extensions[ this.name ]
					&& nodeDef.extensions[ this.name ].light !== undefined ) {

				parser._addNodeRef( this.cache, nodeDef.extensions[ this.name ].light );

			}

		}

	}

	_loadLight( lightIndex ) {

		const parser = this.parser;
		const cacheKey = 'light:' + lightIndex;
		let dependency = parser.cache.get( cacheKey );

		if ( dependency ) return dependency;

		const json = parser.json;
		const extensions = ( json.extensions && json.extensions[ this.name ] ) || {};
		const lightDefs = extensions.lights || [];
		const lightDef = lightDefs[ lightIndex ];
		let lightNode;

		const color = new Color( 0xffffff );

		if ( lightDef.color !== undefined ) color.setRGB( lightDef.color[ 0 ], lightDef.color[ 1 ], lightDef.color[ 2 ], LinearSRGBColorSpace );

		const range = lightDef.range !== undefined ? lightDef.range : 0;

		switch ( lightDef.type ) {

			case 'directional':
				lightNode = new DirectionalLight( color );
				lightNode.target.position.set( 0, 0, - 1 );
				lightNode.add( lightNode.target );
				break;

			case 'point':
				lightNode = new PointLight( color );
				lightNode.distance = range;
				break;

			case 'spot':
				lightNode = new SpotLight( color );
				lightNode.distance = range;
				// Handle spotlight properties.
				lightDef.spot = lightDef.spot || {};
				lightDef.spot.innerConeAngle = lightDef.spot.innerConeAngle !== undefined ? lightDef.spot.innerConeAngle : 0;
				lightDef.spot.outerConeAngle = lightDef.spot.outerConeAngle !== undefined ? lightDef.spot.outerConeAngle : Math.PI / 4.0;
				lightNode.angle = lightDef.spot.outerConeAngle;
				lightNode.penumbra = 1.0 - lightDef.spot.innerConeAngle / lightDef.spot.outerConeAngle;
				lightNode.target.position.set( 0, 0, - 1 );
				lightNode.add( lightNode.target );
				break;

			default:
				throw new Error( 'THREE.GLTFLoader: Unexpected light type: ' + lightDef.type );

		}

		// Some lights (e.g. spot) default to a position other than the origin. Reset the position
		// here, because node-level parsing will only override position if explicitly specified.
		lightNode.position.set( 0, 0, 0 );

		lightNode.decay = 2;

		assignExtrasToUserData( lightNode, lightDef );

		if ( lightDef.intensity !== undefined ) lightNode.intensity = lightDef.intensity;

		lightNode.name = parser.createUniqueName( lightDef.name || ( 'light_' + lightIndex ) );

		dependency = Promise.resolve( lightNode );

		parser.cache.add( cacheKey, dependency );

		return dependency;

	}

	getDependency( type, index ) {

		if ( type !== 'light' ) return;

		return this._loadLight( index );

	}

	createNodeAttachment( nodeIndex ) {

		const self = this;
		const parser = this.parser;
		const json = parser.json;
		const nodeDef = json.nodes[ nodeIndex ];
		const lightDef = ( nodeDef.extensions && nodeDef.extensions[ this.name ] ) || {};
		const lightIndex = lightDef.light;

		if ( lightIndex === undefined ) return null;

		return this._loadLight( lightIndex ).then( function ( light ) {

			return parser._getNodeRef( self.cache, lightIndex, light );

		} );

	}

}

/**
 * Unlit Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_unlit
 */
class GLTFMaterialsUnlitExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_MATERIALS_UNLIT;

	}

	getMaterialType() {

		return MeshBasicMaterial;

	}

	extendParams( materialParams, materialDef, parser ) {

		const pending = [];

		materialParams.color = new Color( 1.0, 1.0, 1.0 );
		materialParams.opacity = 1.0;

		const metallicRoughness = materialDef.pbrMetallicRoughness;

		if ( metallicRoughness ) {

			if ( Array.isArray( metallicRoughness.baseColorFactor ) ) {

				const array = metallicRoughness.baseColorFactor;

				materialParams.color.setRGB( array[ 0 ], array[ 1 ], array[ 2 ], LinearSRGBColorSpace );
				materialParams.opacity = array[ 3 ];

			}

			if ( metallicRoughness.baseColorTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'map', metallicRoughness.baseColorTexture, SRGBColorSpace ) );

			}

		}

		return Promise.all( pending );

	}

}

/**
 * Materials Emissive Strength Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/blob/5768b3ce0ef32bc39cdf1bef10b948586635ead3/extensions/2.0/Khronos/KHR_materials_emissive_strength/README.md
 */
class GLTFMaterialsEmissiveStrengthExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_EMISSIVE_STRENGTH;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const emissiveStrength = materialDef.extensions[ this.name ].emissiveStrength;

		if ( emissiveStrength !== undefined ) {

			materialParams.emissiveIntensity = emissiveStrength;

		}

		return Promise.resolve();

	}

}

/**
 * Clearcoat Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_clearcoat
 */
class GLTFMaterialsClearcoatExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_CLEARCOAT;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.clearcoatFactor !== undefined ) {

			materialParams.clearcoat = extension.clearcoatFactor;

		}

		if ( extension.clearcoatTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatMap', extension.clearcoatTexture ) );

		}

		if ( extension.clearcoatRoughnessFactor !== undefined ) {

			materialParams.clearcoatRoughness = extension.clearcoatRoughnessFactor;

		}

		if ( extension.clearcoatRoughnessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatRoughnessMap', extension.clearcoatRoughnessTexture ) );

		}

		if ( extension.clearcoatNormalTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'clearcoatNormalMap', extension.clearcoatNormalTexture ) );

			if ( extension.clearcoatNormalTexture.scale !== undefined ) {

				const scale = extension.clearcoatNormalTexture.scale;

				materialParams.clearcoatNormalScale = new Vector2( scale, scale );

			}

		}

		return Promise.all( pending );

	}

}

/**
 * Iridescence Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_iridescence
 */
class GLTFMaterialsIridescenceExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_IRIDESCENCE;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.iridescenceFactor !== undefined ) {

			materialParams.iridescence = extension.iridescenceFactor;

		}

		if ( extension.iridescenceTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'iridescenceMap', extension.iridescenceTexture ) );

		}

		if ( extension.iridescenceIor !== undefined ) {

			materialParams.iridescenceIOR = extension.iridescenceIor;

		}

		if ( materialParams.iridescenceThicknessRange === undefined ) {

			materialParams.iridescenceThicknessRange = [ 100, 400 ];

		}

		if ( extension.iridescenceThicknessMinimum !== undefined ) {

			materialParams.iridescenceThicknessRange[ 0 ] = extension.iridescenceThicknessMinimum;

		}

		if ( extension.iridescenceThicknessMaximum !== undefined ) {

			materialParams.iridescenceThicknessRange[ 1 ] = extension.iridescenceThicknessMaximum;

		}

		if ( extension.iridescenceThicknessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'iridescenceThicknessMap', extension.iridescenceThicknessTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Sheen Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/main/extensions/2.0/Khronos/KHR_materials_sheen
 */
class GLTFMaterialsSheenExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_SHEEN;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		materialParams.sheenColor = new Color( 0, 0, 0 );
		materialParams.sheenRoughness = 0;
		materialParams.sheen = 1;

		const extension = materialDef.extensions[ this.name ];

		if ( extension.sheenColorFactor !== undefined ) {

			const colorFactor = extension.sheenColorFactor;
			materialParams.sheenColor.setRGB( colorFactor[ 0 ], colorFactor[ 1 ], colorFactor[ 2 ], LinearSRGBColorSpace );

		}

		if ( extension.sheenRoughnessFactor !== undefined ) {

			materialParams.sheenRoughness = extension.sheenRoughnessFactor;

		}

		if ( extension.sheenColorTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'sheenColorMap', extension.sheenColorTexture, SRGBColorSpace ) );

		}

		if ( extension.sheenRoughnessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'sheenRoughnessMap', extension.sheenRoughnessTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Transmission Materials Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_transmission
 * Draft: https://github.com/KhronosGroup/glTF/pull/1698
 */
class GLTFMaterialsTransmissionExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_TRANSMISSION;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.transmissionFactor !== undefined ) {

			materialParams.transmission = extension.transmissionFactor;

		}

		if ( extension.transmissionTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'transmissionMap', extension.transmissionTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Materials Volume Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_volume
 */
class GLTFMaterialsVolumeExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_VOLUME;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.thickness = extension.thicknessFactor !== undefined ? extension.thicknessFactor : 0;

		if ( extension.thicknessTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'thicknessMap', extension.thicknessTexture ) );

		}

		materialParams.attenuationDistance = extension.attenuationDistance || Infinity;

		const colorArray = extension.attenuationColor || [ 1, 1, 1 ];
		materialParams.attenuationColor = new Color().setRGB( colorArray[ 0 ], colorArray[ 1 ], colorArray[ 2 ], LinearSRGBColorSpace );

		return Promise.all( pending );

	}

}

/**
 * Materials ior Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_ior
 */
class GLTFMaterialsIorExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_IOR;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const extension = materialDef.extensions[ this.name ];

		materialParams.ior = extension.ior !== undefined ? extension.ior : 1.5;

		return Promise.resolve();

	}

}

/**
 * Materials specular Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_specular
 */
class GLTFMaterialsSpecularExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_SPECULAR;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.specularIntensity = extension.specularFactor !== undefined ? extension.specularFactor : 1.0;

		if ( extension.specularTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'specularIntensityMap', extension.specularTexture ) );

		}

		const colorArray = extension.specularColorFactor || [ 1, 1, 1 ];
		materialParams.specularColor = new Color().setRGB( colorArray[ 0 ], colorArray[ 1 ], colorArray[ 2 ], LinearSRGBColorSpace );

		if ( extension.specularColorTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'specularColorMap', extension.specularColorTexture, SRGBColorSpace ) );

		}

		return Promise.all( pending );

	}

}


/**
 * Materials bump Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/EXT_materials_bump
 */
class GLTFMaterialsBumpExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_MATERIALS_BUMP;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		materialParams.bumpScale = extension.bumpFactor !== undefined ? extension.bumpFactor : 1.0;

		if ( extension.bumpTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'bumpMap', extension.bumpTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * Materials anisotropy Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_materials_anisotropy
 */
class GLTFMaterialsAnisotropyExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_MATERIALS_ANISOTROPY;

	}

	getMaterialType( materialIndex ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) return null;

		return MeshPhysicalMaterial;

	}

	extendMaterialParams( materialIndex, materialParams ) {

		const parser = this.parser;
		const materialDef = parser.json.materials[ materialIndex ];

		if ( ! materialDef.extensions || ! materialDef.extensions[ this.name ] ) {

			return Promise.resolve();

		}

		const pending = [];

		const extension = materialDef.extensions[ this.name ];

		if ( extension.anisotropyStrength !== undefined ) {

			materialParams.anisotropy = extension.anisotropyStrength;

		}

		if ( extension.anisotropyRotation !== undefined ) {

			materialParams.anisotropyRotation = extension.anisotropyRotation;

		}

		if ( extension.anisotropyTexture !== undefined ) {

			pending.push( parser.assignTexture( materialParams, 'anisotropyMap', extension.anisotropyTexture ) );

		}

		return Promise.all( pending );

	}

}

/**
 * BasisU Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_texture_basisu
 */
class GLTFTextureBasisUExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.KHR_TEXTURE_BASISU;

	}

	loadTexture( textureIndex ) {

		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ this.name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ this.name ];
		const loader = parser.options.ktx2Loader;

		if ( ! loader ) {

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( this.name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures' );

			} else {

				// Assumes that the extension is optional and that a fallback texture is present
				return null;

			}

		}

		return parser.loadTextureImage( textureIndex, extension.source, loader );

	}

}

/**
 * WebP Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_texture_webp
 */
class GLTFTextureWebPExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_TEXTURE_WEBP;
		this.isSupported = null;

	}

	loadTexture( textureIndex ) {

		const name = this.name;
		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ name ];
		const source = json.images[ extension.source ];

		let loader = parser.textureLoader;
		if ( source.uri ) {

			const handler = parser.options.manager.getHandler( source.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.detectSupport().then( function ( isSupported ) {

			if ( isSupported ) return parser.loadTextureImage( textureIndex, extension.source, loader );

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: WebP required by asset but unsupported.' );

			}

			// Fall back to PNG or JPEG.
			return parser.loadTexture( textureIndex );

		} );

	}

	detectSupport() {

		if ( ! this.isSupported ) {

			this.isSupported = new Promise( function ( resolve ) {

				const image = new Image();

				// Lossy test image. Support for lossy images doesn't guarantee support for all
				// WebP images, unfortunately.
				image.src = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';

				image.onload = image.onerror = function () {

					resolve( image.height === 1 );

				};

			} );

		}

		return this.isSupported;

	}

}

/**
 * AVIF Texture Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_texture_avif
 */
class GLTFTextureAVIFExtension {

	constructor( parser ) {

		this.parser = parser;
		this.name = EXTENSIONS.EXT_TEXTURE_AVIF;
		this.isSupported = null;

	}

	loadTexture( textureIndex ) {

		const name = this.name;
		const parser = this.parser;
		const json = parser.json;

		const textureDef = json.textures[ textureIndex ];

		if ( ! textureDef.extensions || ! textureDef.extensions[ name ] ) {

			return null;

		}

		const extension = textureDef.extensions[ name ];
		const source = json.images[ extension.source ];

		let loader = parser.textureLoader;
		if ( source.uri ) {

			const handler = parser.options.manager.getHandler( source.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.detectSupport().then( function ( isSupported ) {

			if ( isSupported ) return parser.loadTextureImage( textureIndex, extension.source, loader );

			if ( json.extensionsRequired && json.extensionsRequired.indexOf( name ) >= 0 ) {

				throw new Error( 'THREE.GLTFLoader: AVIF required by asset but unsupported.' );

			}

			// Fall back to PNG or JPEG.
			return parser.loadTexture( textureIndex );

		} );

	}

	detectSupport() {

		if ( ! this.isSupported ) {

			this.isSupported = new Promise( function ( resolve ) {

				const image = new Image();

				// Lossy test image.
				image.src = 'data:image/avif;base64,AAAAIGZ0eXBhdmlmAAAAAGF2aWZtaWYxbWlhZk1BMUIAAADybWV0YQAAAAAAAAAoaGRscgAAAAAAAAAAcGljdAAAAAAAAAAAAAAAAGxpYmF2aWYAAAAADnBpdG0AAAAAAAEAAAAeaWxvYwAAAABEAAABAAEAAAABAAABGgAAABcAAAAoaWluZgAAAAAAAQAAABppbmZlAgAAAAABAABhdjAxQ29sb3IAAAAAamlwcnAAAABLaXBjbwAAABRpc3BlAAAAAAAAAAEAAAABAAAAEHBpeGkAAAAAAwgICAAAAAxhdjFDgQAMAAAAABNjb2xybmNseAACAAIABoAAAAAXaXBtYQAAAAAAAAABAAEEAQKDBAAAAB9tZGF0EgAKCBgABogQEDQgMgkQAAAAB8dSLfI=';
				image.onload = image.onerror = function () {

					resolve( image.height === 1 );

				};

			} );

		}

		return this.isSupported;

	}

}

/**
 * meshopt BufferView Compression Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_meshopt_compression
 */
class GLTFMeshoptCompression {

	constructor( parser ) {

		this.name = EXTENSIONS.EXT_MESHOPT_COMPRESSION;
		this.parser = parser;

	}

	loadBufferView( index ) {

		const json = this.parser.json;
		const bufferView = json.bufferViews[ index ];

		if ( bufferView.extensions && bufferView.extensions[ this.name ] ) {

			const extensionDef = bufferView.extensions[ this.name ];

			const buffer = this.parser.getDependency( 'buffer', extensionDef.buffer );
			const decoder = this.parser.options.meshoptDecoder;

			if ( ! decoder || ! decoder.supported ) {

				if ( json.extensionsRequired && json.extensionsRequired.indexOf( this.name ) >= 0 ) {

					throw new Error( 'THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files' );

				} else {

					// Assumes that the extension is optional and that fallback buffer data is present
					return null;

				}

			}

			return buffer.then( function ( res ) {

				const byteOffset = extensionDef.byteOffset || 0;
				const byteLength = extensionDef.byteLength || 0;

				const count = extensionDef.count;
				const stride = extensionDef.byteStride;

				const source = new Uint8Array( res, byteOffset, byteLength );

				if ( decoder.decodeGltfBufferAsync ) {

					return decoder.decodeGltfBufferAsync( count, stride, source, extensionDef.mode, extensionDef.filter ).then( function ( res ) {

						return res.buffer;

					} );

				} else {

					// Support for MeshoptDecoder 0.18 or earlier, without decodeGltfBufferAsync
					return decoder.ready.then( function () {

						const result = new ArrayBuffer( count * stride );
						decoder.decodeGltfBuffer( new Uint8Array( result ), count, stride, source, extensionDef.mode, extensionDef.filter );
						return result;

					} );

				}

			} );

		} else {

			return null;

		}

	}

}

/**
 * GPU Instancing Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Vendor/EXT_mesh_gpu_instancing
 *
 */
class GLTFMeshGpuInstancing {

	constructor( parser ) {

		this.name = EXTENSIONS.EXT_MESH_GPU_INSTANCING;
		this.parser = parser;

	}

	createNodeMesh( nodeIndex ) {

		const json = this.parser.json;
		const nodeDef = json.nodes[ nodeIndex ];

		if ( ! nodeDef.extensions || ! nodeDef.extensions[ this.name ] ||
			nodeDef.mesh === undefined ) {

			return null;

		}

		const meshDef = json.meshes[ nodeDef.mesh ];

		// No Points or Lines + Instancing support yet

		for ( const primitive of meshDef.primitives ) {

			if ( primitive.mode !== WEBGL_CONSTANTS.TRIANGLES &&
				 primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_STRIP &&
				 primitive.mode !== WEBGL_CONSTANTS.TRIANGLE_FAN &&
				 primitive.mode !== undefined ) {

				return null;

			}

		}

		const extensionDef = nodeDef.extensions[ this.name ];
		const attributesDef = extensionDef.attributes;

		// @TODO: Can we support InstancedMesh + SkinnedMesh?

		const pending = [];
		const attributes = {};

		for ( const key in attributesDef ) {

			pending.push( this.parser.getDependency( 'accessor', attributesDef[ key ] ).then( accessor => {

				attributes[ key ] = accessor;
				return attributes[ key ];

			} ) );

		}

		if ( pending.length < 1 ) {

			return null;

		}

		pending.push( this.parser.createNodeMesh( nodeIndex ) );

		return Promise.all( pending ).then( results => {

			const nodeObject = results.pop();
			const meshes = nodeObject.isGroup ? nodeObject.children : [ nodeObject ];
			const count = results[ 0 ].count; // All attribute counts should be same
			const instancedMeshes = [];

			for ( const mesh of meshes ) {

				// Temporal variables
				const m = new Matrix4();
				const p = new Vector3();
				const q = new Quaternion();
				const s = new Vector3( 1, 1, 1 );

				const instancedMesh = new InstancedMesh( mesh.geometry, mesh.material, count );

				for ( let i = 0; i < count; i ++ ) {

					if ( attributes.TRANSLATION ) {

						p.fromBufferAttribute( attributes.TRANSLATION, i );

					}

					if ( attributes.ROTATION ) {

						q.fromBufferAttribute( attributes.ROTATION, i );

					}

					if ( attributes.SCALE ) {

						s.fromBufferAttribute( attributes.SCALE, i );

					}

					instancedMesh.setMatrixAt( i, m.compose( p, q, s ) );

				}

				// Add instance attributes to the geometry, excluding TRS.
				for ( const attributeName in attributes ) {

					if ( attributeName === '_COLOR_0' ) {

						const attr = attributes[ attributeName ];
						instancedMesh.instanceColor = new InstancedBufferAttribute( attr.array, attr.itemSize, attr.normalized );

					} else if ( attributeName !== 'TRANSLATION' &&
						 attributeName !== 'ROTATION' &&
						 attributeName !== 'SCALE' ) {

						mesh.geometry.setAttribute( attributeName, attributes[ attributeName ] );

					}

				}

				// Just in case
				Object3D.prototype.copy.call( instancedMesh, mesh );

				this.parser.assignFinalMaterial( instancedMesh );

				instancedMeshes.push( instancedMesh );

			}

			if ( nodeObject.isGroup ) {

				nodeObject.clear();

				nodeObject.add( ... instancedMeshes );

				return nodeObject;

			}

			return instancedMeshes[ 0 ];

		} );

	}

}

/* BINARY EXTENSION */
const BINARY_EXTENSION_HEADER_MAGIC = 'glTF';
const BINARY_EXTENSION_HEADER_LENGTH = 12;
const BINARY_EXTENSION_CHUNK_TYPES = { JSON: 0x4E4F534A, BIN: 0x004E4942 };

class GLTFBinaryExtension {

	constructor( data ) {

		this.name = EXTENSIONS.KHR_BINARY_GLTF;
		this.content = null;
		this.body = null;

		const headerView = new DataView( data, 0, BINARY_EXTENSION_HEADER_LENGTH );
		const textDecoder = new TextDecoder();

		this.header = {
			magic: textDecoder.decode( new Uint8Array( data.slice( 0, 4 ) ) ),
			version: headerView.getUint32( 4, true ),
			length: headerView.getUint32( 8, true )
		};

		if ( this.header.magic !== BINARY_EXTENSION_HEADER_MAGIC ) {

			throw new Error( 'THREE.GLTFLoader: Unsupported glTF-Binary header.' );

		} else if ( this.header.version < 2.0 ) {

			throw new Error( 'THREE.GLTFLoader: Legacy binary file detected.' );

		}

		const chunkContentsLength = this.header.length - BINARY_EXTENSION_HEADER_LENGTH;
		const chunkView = new DataView( data, BINARY_EXTENSION_HEADER_LENGTH );
		let chunkIndex = 0;

		while ( chunkIndex < chunkContentsLength ) {

			const chunkLength = chunkView.getUint32( chunkIndex, true );
			chunkIndex += 4;

			const chunkType = chunkView.getUint32( chunkIndex, true );
			chunkIndex += 4;

			if ( chunkType === BINARY_EXTENSION_CHUNK_TYPES.JSON ) {

				const contentArray = new Uint8Array( data, BINARY_EXTENSION_HEADER_LENGTH + chunkIndex, chunkLength );
				this.content = textDecoder.decode( contentArray );

			} else if ( chunkType === BINARY_EXTENSION_CHUNK_TYPES.BIN ) {

				const byteOffset = BINARY_EXTENSION_HEADER_LENGTH + chunkIndex;
				this.body = data.slice( byteOffset, byteOffset + chunkLength );

			}

			// Clients must ignore chunks with unknown types.

			chunkIndex += chunkLength;

		}

		if ( this.content === null ) {

			throw new Error( 'THREE.GLTFLoader: JSON content not found.' );

		}

	}

}

/**
 * DRACO Mesh Compression Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_draco_mesh_compression
 */
class GLTFDracoMeshCompressionExtension {

	constructor( json, dracoLoader ) {

		if ( ! dracoLoader ) {

			throw new Error( 'THREE.GLTFLoader: No DRACOLoader instance provided.' );

		}

		this.name = EXTENSIONS.KHR_DRACO_MESH_COMPRESSION;
		this.json = json;
		this.dracoLoader = dracoLoader;
		this.dracoLoader.preload();

	}

	decodePrimitive( primitive, parser ) {

		const json = this.json;
		const dracoLoader = this.dracoLoader;
		const bufferViewIndex = primitive.extensions[ this.name ].bufferView;
		const gltfAttributeMap = primitive.extensions[ this.name ].attributes;
		const threeAttributeMap = {};
		const attributeNormalizedMap = {};
		const attributeTypeMap = {};

		for ( const attributeName in gltfAttributeMap ) {

			const threeAttributeName = ATTRIBUTES[ attributeName ] || attributeName.toLowerCase();

			threeAttributeMap[ threeAttributeName ] = gltfAttributeMap[ attributeName ];

		}

		for ( const attributeName in primitive.attributes ) {

			const threeAttributeName = ATTRIBUTES[ attributeName ] || attributeName.toLowerCase();

			if ( gltfAttributeMap[ attributeName ] !== undefined ) {

				const accessorDef = json.accessors[ primitive.attributes[ attributeName ] ];
				const componentType = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];

				attributeTypeMap[ threeAttributeName ] = componentType.name;
				attributeNormalizedMap[ threeAttributeName ] = accessorDef.normalized === true;

			}

		}

		return parser.getDependency( 'bufferView', bufferViewIndex ).then( function ( bufferView ) {

			return new Promise( function ( resolve, reject ) {

				dracoLoader.decodeDracoFile( bufferView, function ( geometry ) {

					for ( const attributeName in geometry.attributes ) {

						const attribute = geometry.attributes[ attributeName ];
						const normalized = attributeNormalizedMap[ attributeName ];

						if ( normalized !== undefined ) attribute.normalized = normalized;

					}

					resolve( geometry );

				}, threeAttributeMap, attributeTypeMap, LinearSRGBColorSpace, reject );

			} );

		} );

	}

}

/**
 * Texture Transform Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_texture_transform
 */
class GLTFTextureTransformExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_TEXTURE_TRANSFORM;

	}

	extendTexture( texture, transform ) {

		if ( ( transform.texCoord === undefined || transform.texCoord === texture.channel )
			&& transform.offset === undefined
			&& transform.rotation === undefined
			&& transform.scale === undefined ) {

			// See https://github.com/mrdoob/three.js/issues/21819.
			return texture;

		}

		texture = texture.clone();

		if ( transform.texCoord !== undefined ) {

			texture.channel = transform.texCoord;

		}

		if ( transform.offset !== undefined ) {

			texture.offset.fromArray( transform.offset );

		}

		if ( transform.rotation !== undefined ) {

			texture.rotation = transform.rotation;

		}

		if ( transform.scale !== undefined ) {

			texture.repeat.fromArray( transform.scale );

		}

		texture.needsUpdate = true;

		return texture;

	}

}

/**
 * Mesh Quantization Extension
 *
 * Specification: https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_mesh_quantization
 */
class GLTFMeshQuantizationExtension {

	constructor() {

		this.name = EXTENSIONS.KHR_MESH_QUANTIZATION;

	}

}

/*********************************/
/********** INTERPOLATION ********/
/*********************************/

// Spline Interpolation
// Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#appendix-c-spline-interpolation
class GLTFCubicSplineInterpolant extends Interpolant {

	constructor( parameterPositions, sampleValues, sampleSize, resultBuffer ) {

		super( parameterPositions, sampleValues, sampleSize, resultBuffer );

	}

	copySampleValue_( index ) {

		// Copies a sample value to the result buffer. See description of glTF
		// CUBICSPLINE values layout in interpolate_() function below.

		const result = this.resultBuffer,
			values = this.sampleValues,
			valueSize = this.valueSize,
			offset = index * valueSize * 3 + valueSize;

		for ( let i = 0; i !== valueSize; i ++ ) {

			result[ i ] = values[ offset + i ];

		}

		return result;

	}

	interpolate_( i1, t0, t, t1 ) {

		const result = this.resultBuffer;
		const values = this.sampleValues;
		const stride = this.valueSize;

		const stride2 = stride * 2;
		const stride3 = stride * 3;

		const td = t1 - t0;

		const p = ( t - t0 ) / td;
		const pp = p * p;
		const ppp = pp * p;

		const offset1 = i1 * stride3;
		const offset0 = offset1 - stride3;

		const s2 = - 2 * ppp + 3 * pp;
		const s3 = ppp - pp;
		const s0 = 1 - s2;
		const s1 = s3 - pp + p;

		// Layout of keyframe output values for CUBICSPLINE animations:
		//   [ inTangent_1, splineVertex_1, outTangent_1, inTangent_2, splineVertex_2, ... ]
		for ( let i = 0; i !== stride; i ++ ) {

			const p0 = values[ offset0 + i + stride ]; // splineVertex_k
			const m0 = values[ offset0 + i + stride2 ] * td; // outTangent_k * (t_k+1 - t_k)
			const p1 = values[ offset1 + i + stride ]; // splineVertex_k+1
			const m1 = values[ offset1 + i ] * td; // inTangent_k+1 * (t_k+1 - t_k)

			result[ i ] = s0 * p0 + s1 * m0 + s2 * p1 + s3 * m1;

		}

		return result;

	}

}

const _q = new Quaternion();

class GLTFCubicSplineQuaternionInterpolant extends GLTFCubicSplineInterpolant {

	interpolate_( i1, t0, t, t1 ) {

		const result = super.interpolate_( i1, t0, t, t1 );

		_q.fromArray( result ).normalize().toArray( result );

		return result;

	}

}


/*********************************/
/********** INTERNALS ************/
/*********************************/

/* CONSTANTS */

const WEBGL_CONSTANTS = {
	FLOAT: 5126,
	//FLOAT_MAT2: 35674,
	FLOAT_MAT3: 35675,
	FLOAT_MAT4: 35676,
	FLOAT_VEC2: 35664,
	FLOAT_VEC3: 35665,
	FLOAT_VEC4: 35666,
	LINEAR: 9729,
	REPEAT: 10497,
	SAMPLER_2D: 35678,
	POINTS: 0,
	LINES: 1,
	LINE_LOOP: 2,
	LINE_STRIP: 3,
	TRIANGLES: 4,
	TRIANGLE_STRIP: 5,
	TRIANGLE_FAN: 6,
	UNSIGNED_BYTE: 5121,
	UNSIGNED_SHORT: 5123
};

const WEBGL_COMPONENT_TYPES = {
	5120: Int8Array,
	5121: Uint8Array,
	5122: Int16Array,
	5123: Uint16Array,
	5125: Uint32Array,
	5126: Float32Array
};

const WEBGL_FILTERS = {
	9728: NearestFilter,
	9729: LinearFilter,
	9984: NearestMipmapNearestFilter,
	9985: LinearMipmapNearestFilter,
	9986: NearestMipmapLinearFilter,
	9987: LinearMipmapLinearFilter
};

const WEBGL_WRAPPINGS = {
	33071: ClampToEdgeWrapping,
	33648: MirroredRepeatWrapping,
	10497: RepeatWrapping
};

const WEBGL_TYPE_SIZES = {
	'SCALAR': 1,
	'VEC2': 2,
	'VEC3': 3,
	'VEC4': 4,
	'MAT2': 4,
	'MAT3': 9,
	'MAT4': 16
};

const ATTRIBUTES = {
	POSITION: 'position',
	NORMAL: 'normal',
	TANGENT: 'tangent',
	TEXCOORD_0: 'uv',
	TEXCOORD_1: 'uv1',
	TEXCOORD_2: 'uv2',
	TEXCOORD_3: 'uv3',
	COLOR_0: 'color',
	WEIGHTS_0: 'skinWeight',
	JOINTS_0: 'skinIndex',
};

const PATH_PROPERTIES = {
	scale: 'scale',
	translation: 'position',
	rotation: 'quaternion',
	weights: 'morphTargetInfluences'
};

const INTERPOLATION = {
	CUBICSPLINE: undefined, // We use a custom interpolant (GLTFCubicSplineInterpolation) for CUBICSPLINE tracks. Each
		                        // keyframe track will be initialized with a default interpolation type, then modified.
	LINEAR: InterpolateLinear,
	STEP: InterpolateDiscrete
};

const ALPHA_MODES = {
	OPAQUE: 'OPAQUE',
	MASK: 'MASK',
	BLEND: 'BLEND'
};

/**
 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#default-material
 */
function createDefaultMaterial( cache ) {

	if ( cache[ 'DefaultMaterial' ] === undefined ) {

		cache[ 'DefaultMaterial' ] = new MeshStandardMaterial( {
			color: 0xFFFFFF,
			emissive: 0x000000,
			metalness: 1,
			roughness: 1,
			transparent: false,
			depthTest: true,
			side: FrontSide
		} );

	}

	return cache[ 'DefaultMaterial' ];

}

function addUnknownExtensionsToUserData( knownExtensions, object, objectDef ) {

	// Add unknown glTF extensions to an object's userData.

	for ( const name in objectDef.extensions ) {

		if ( knownExtensions[ name ] === undefined ) {

			object.userData.gltfExtensions = object.userData.gltfExtensions || {};
			object.userData.gltfExtensions[ name ] = objectDef.extensions[ name ];

		}

	}

}

/**
 * @param {Object3D|Material|BufferGeometry} object
 * @param {GLTF.definition} gltfDef
 */
function assignExtrasToUserData( object, gltfDef ) {

	if ( gltfDef.extras !== undefined ) {

		if ( typeof gltfDef.extras === 'object' ) {

			Object.assign( object.userData, gltfDef.extras );

		} else {

			console.warn( 'THREE.GLTFLoader: Ignoring primitive type .extras, ' + gltfDef.extras );

		}

	}

}

/**
 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#morph-targets
 *
 * @param {BufferGeometry} geometry
 * @param {Array<GLTF.Target>} targets
 * @param {GLTFParser} parser
 * @return {Promise<BufferGeometry>}
 */
function addMorphTargets( geometry, targets, parser ) {

	let hasMorphPosition = false;
	let hasMorphNormal = false;
	let hasMorphColor = false;

	for ( let i = 0, il = targets.length; i < il; i ++ ) {

		const target = targets[ i ];

		if ( target.POSITION !== undefined ) hasMorphPosition = true;
		if ( target.NORMAL !== undefined ) hasMorphNormal = true;
		if ( target.COLOR_0 !== undefined ) hasMorphColor = true;

		if ( hasMorphPosition && hasMorphNormal && hasMorphColor ) break;

	}

	if ( ! hasMorphPosition && ! hasMorphNormal && ! hasMorphColor ) return Promise.resolve( geometry );

	const pendingPositionAccessors = [];
	const pendingNormalAccessors = [];
	const pendingColorAccessors = [];

	for ( let i = 0, il = targets.length; i < il; i ++ ) {

		const target = targets[ i ];

		if ( hasMorphPosition ) {

			const pendingAccessor = target.POSITION !== undefined
				? parser.getDependency( 'accessor', target.POSITION )
				: geometry.attributes.position;

			pendingPositionAccessors.push( pendingAccessor );

		}

		if ( hasMorphNormal ) {

			const pendingAccessor = target.NORMAL !== undefined
				? parser.getDependency( 'accessor', target.NORMAL )
				: geometry.attributes.normal;

			pendingNormalAccessors.push( pendingAccessor );

		}

		if ( hasMorphColor ) {

			const pendingAccessor = target.COLOR_0 !== undefined
				? parser.getDependency( 'accessor', target.COLOR_0 )
				: geometry.attributes.color;

			pendingColorAccessors.push( pendingAccessor );

		}

	}

	return Promise.all( [
		Promise.all( pendingPositionAccessors ),
		Promise.all( pendingNormalAccessors ),
		Promise.all( pendingColorAccessors )
	] ).then( function ( accessors ) {

		const morphPositions = accessors[ 0 ];
		const morphNormals = accessors[ 1 ];
		const morphColors = accessors[ 2 ];

		if ( hasMorphPosition ) geometry.morphAttributes.position = morphPositions;
		if ( hasMorphNormal ) geometry.morphAttributes.normal = morphNormals;
		if ( hasMorphColor ) geometry.morphAttributes.color = morphColors;
		geometry.morphTargetsRelative = true;

		return geometry;

	} );

}

/**
 * @param {Mesh} mesh
 * @param {GLTF.Mesh} meshDef
 */
function updateMorphTargets( mesh, meshDef ) {

	mesh.updateMorphTargets();

	if ( meshDef.weights !== undefined ) {

		for ( let i = 0, il = meshDef.weights.length; i < il; i ++ ) {

			mesh.morphTargetInfluences[ i ] = meshDef.weights[ i ];

		}

	}

	// .extras has user-defined data, so check that .extras.targetNames is an array.
	if ( meshDef.extras && Array.isArray( meshDef.extras.targetNames ) ) {

		const targetNames = meshDef.extras.targetNames;

		if ( mesh.morphTargetInfluences.length === targetNames.length ) {

			mesh.morphTargetDictionary = {};

			for ( let i = 0, il = targetNames.length; i < il; i ++ ) {

				mesh.morphTargetDictionary[ targetNames[ i ] ] = i;

			}

		} else {

			console.warn( 'THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.' );

		}

	}

}

function createPrimitiveKey( primitiveDef ) {

	let geometryKey;

	const dracoExtension = primitiveDef.extensions && primitiveDef.extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ];

	if ( dracoExtension ) {

		geometryKey = 'draco:' + dracoExtension.bufferView
				+ ':' + dracoExtension.indices
				+ ':' + createAttributesKey( dracoExtension.attributes );

	} else {

		geometryKey = primitiveDef.indices + ':' + createAttributesKey( primitiveDef.attributes ) + ':' + primitiveDef.mode;

	}

	if ( primitiveDef.targets !== undefined ) {

		for ( let i = 0, il = primitiveDef.targets.length; i < il; i ++ ) {

			geometryKey += ':' + createAttributesKey( primitiveDef.targets[ i ] );

		}

	}

	return geometryKey;

}

function createAttributesKey( attributes ) {

	let attributesKey = '';

	const keys = Object.keys( attributes ).sort();

	for ( let i = 0, il = keys.length; i < il; i ++ ) {

		attributesKey += keys[ i ] + ':' + attributes[ keys[ i ] ] + ';';

	}

	return attributesKey;

}

function getNormalizedComponentScale( constructor ) {

	// Reference:
	// https://github.com/KhronosGroup/glTF/tree/master/extensions/2.0/Khronos/KHR_mesh_quantization#encoding-quantized-data

	switch ( constructor ) {

		case Int8Array:
			return 1 / 127;

		case Uint8Array:
			return 1 / 255;

		case Int16Array:
			return 1 / 32767;

		case Uint16Array:
			return 1 / 65535;

		default:
			throw new Error( 'THREE.GLTFLoader: Unsupported normalized accessor component type.' );

	}

}

function getImageURIMimeType( uri ) {

	if ( uri.search( /\.jpe?g($|\?)/i ) > 0 || uri.search( /^data\:image\/jpeg/ ) === 0 ) return 'image/jpeg';
	if ( uri.search( /\.webp($|\?)/i ) > 0 || uri.search( /^data\:image\/webp/ ) === 0 ) return 'image/webp';

	return 'image/png';

}

const _identityMatrix = new Matrix4();

/* GLTF PARSER */

class GLTFParser {

	constructor( json = {}, options = {} ) {

		this.json = json;
		this.extensions = {};
		this.plugins = {};
		this.options = options;

		// loader object cache
		this.cache = new GLTFRegistry();

		// associations between Three.js objects and glTF elements
		this.associations = new Map();

		// BufferGeometry caching
		this.primitiveCache = {};

		// Node cache
		this.nodeCache = {};

		// Object3D instance caches
		this.meshCache = { refs: {}, uses: {} };
		this.cameraCache = { refs: {}, uses: {} };
		this.lightCache = { refs: {}, uses: {} };

		this.sourceCache = {};
		this.textureCache = {};

		// Track node names, to ensure no duplicates
		this.nodeNamesUsed = {};

		// Use an ImageBitmapLoader if imageBitmaps are supported. Moves much of the
		// expensive work of uploading a texture to the GPU off the main thread.

		let isSafari = false;
		let isFirefox = false;
		let firefoxVersion = - 1;

		if ( typeof navigator !== 'undefined' ) {

			isSafari = /^((?!chrome|android).)*safari/i.test( navigator.userAgent ) === true;
			isFirefox = navigator.userAgent.indexOf( 'Firefox' ) > - 1;
			firefoxVersion = isFirefox ? navigator.userAgent.match( /Firefox\/([0-9]+)\./ )[ 1 ] : - 1;

		}

		if ( typeof createImageBitmap === 'undefined' || isSafari || ( isFirefox && firefoxVersion < 98 ) ) {

			this.textureLoader = new TextureLoader( this.options.manager );

		} else {

			this.textureLoader = new ImageBitmapLoader( this.options.manager );

		}

		this.textureLoader.setCrossOrigin( this.options.crossOrigin );
		this.textureLoader.setRequestHeader( this.options.requestHeader );

		this.fileLoader = new FileLoader( this.options.manager );
		this.fileLoader.setResponseType( 'arraybuffer' );

		if ( this.options.crossOrigin === 'use-credentials' ) {

			this.fileLoader.setWithCredentials( true );

		}

	}

	setExtensions( extensions ) {

		this.extensions = extensions;

	}

	setPlugins( plugins ) {

		this.plugins = plugins;

	}

	parse( onLoad, onError ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;

		// Clear the loader cache
		this.cache.removeAll();
		this.nodeCache = {};

		// Mark the special nodes/meshes in json for efficient parse
		this._invokeAll( function ( ext ) {

			return ext._markDefs && ext._markDefs();

		} );

		Promise.all( this._invokeAll( function ( ext ) {

			return ext.beforeRoot && ext.beforeRoot();

		} ) ).then( function () {

			return Promise.all( [

				parser.getDependencies( 'scene' ),
				parser.getDependencies( 'animation' ),
				parser.getDependencies( 'camera' ),

			] );

		} ).then( function ( dependencies ) {

			const result = {
				scene: dependencies[ 0 ][ json.scene || 0 ],
				scenes: dependencies[ 0 ],
				animations: dependencies[ 1 ],
				cameras: dependencies[ 2 ],
				asset: json.asset,
				parser: parser,
				userData: {}
			};

			addUnknownExtensionsToUserData( extensions, result, json );

			assignExtrasToUserData( result, json );

			return Promise.all( parser._invokeAll( function ( ext ) {

				return ext.afterRoot && ext.afterRoot( result );

			} ) ).then( function () {

				onLoad( result );

			} );

		} ).catch( onError );

	}

	/**
	 * Marks the special nodes/meshes in json for efficient parse.
	 */
	_markDefs() {

		const nodeDefs = this.json.nodes || [];
		const skinDefs = this.json.skins || [];
		const meshDefs = this.json.meshes || [];

		// Nothing in the node definition indicates whether it is a Bone or an
		// Object3D. Use the skins' joint references to mark bones.
		for ( let skinIndex = 0, skinLength = skinDefs.length; skinIndex < skinLength; skinIndex ++ ) {

			const joints = skinDefs[ skinIndex ].joints;

			for ( let i = 0, il = joints.length; i < il; i ++ ) {

				nodeDefs[ joints[ i ] ].isBone = true;

			}

		}

		// Iterate over all nodes, marking references to shared resources,
		// as well as skeleton joints.
		for ( let nodeIndex = 0, nodeLength = nodeDefs.length; nodeIndex < nodeLength; nodeIndex ++ ) {

			const nodeDef = nodeDefs[ nodeIndex ];

			if ( nodeDef.mesh !== undefined ) {

				this._addNodeRef( this.meshCache, nodeDef.mesh );

				// Nothing in the mesh definition indicates whether it is
				// a SkinnedMesh or Mesh. Use the node's mesh reference
				// to mark SkinnedMesh if node has skin.
				if ( nodeDef.skin !== undefined ) {

					meshDefs[ nodeDef.mesh ].isSkinnedMesh = true;

				}

			}

			if ( nodeDef.camera !== undefined ) {

				this._addNodeRef( this.cameraCache, nodeDef.camera );

			}

		}

	}

	/**
	 * Counts references to shared node / Object3D resources. These resources
	 * can be reused, or "instantiated", at multiple nodes in the scene
	 * hierarchy. Mesh, Camera, and Light instances are instantiated and must
	 * be marked. Non-scenegraph resources (like Materials, Geometries, and
	 * Textures) can be reused directly and are not marked here.
	 *
	 * Example: CesiumMilkTruck sample model reuses "Wheel" meshes.
	 */
	_addNodeRef( cache, index ) {

		if ( index === undefined ) return;

		if ( cache.refs[ index ] === undefined ) {

			cache.refs[ index ] = cache.uses[ index ] = 0;

		}

		cache.refs[ index ] ++;

	}

	/** Returns a reference to a shared resource, cloning it if necessary. */
	_getNodeRef( cache, index, object ) {

		if ( cache.refs[ index ] <= 1 ) return object;

		const ref = object.clone();

		// Propagates mappings to the cloned object, prevents mappings on the
		// original object from being lost.
		const updateMappings = ( original, clone ) => {

			const mappings = this.associations.get( original );
			if ( mappings != null ) {

				this.associations.set( clone, mappings );

			}

			for ( const [ i, child ] of original.children.entries() ) {

				updateMappings( child, clone.children[ i ] );

			}

		};

		updateMappings( object, ref );

		ref.name += '_instance_' + ( cache.uses[ index ] ++ );

		return ref;

	}

	_invokeOne( func ) {

		const extensions = Object.values( this.plugins );
		extensions.push( this );

		for ( let i = 0; i < extensions.length; i ++ ) {

			const result = func( extensions[ i ] );

			if ( result ) return result;

		}

		return null;

	}

	_invokeAll( func ) {

		const extensions = Object.values( this.plugins );
		extensions.unshift( this );

		const pending = [];

		for ( let i = 0; i < extensions.length; i ++ ) {

			const result = func( extensions[ i ] );

			if ( result ) pending.push( result );

		}

		return pending;

	}

	/**
	 * Requests the specified dependency asynchronously, with caching.
	 * @param {string} type
	 * @param {number} index
	 * @return {Promise<Object3D|Material|THREE.Texture|AnimationClip|ArrayBuffer|Object>}
	 */
	getDependency( type, index ) {

		const cacheKey = type + ':' + index;
		let dependency = this.cache.get( cacheKey );

		if ( ! dependency ) {

			switch ( type ) {

				case 'scene':
					dependency = this.loadScene( index );
					break;

				case 'node':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadNode && ext.loadNode( index );

					} );
					break;

				case 'mesh':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadMesh && ext.loadMesh( index );

					} );
					break;

				case 'accessor':
					dependency = this.loadAccessor( index );
					break;

				case 'bufferView':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadBufferView && ext.loadBufferView( index );

					} );
					break;

				case 'buffer':
					dependency = this.loadBuffer( index );
					break;

				case 'material':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadMaterial && ext.loadMaterial( index );

					} );
					break;

				case 'texture':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadTexture && ext.loadTexture( index );

					} );
					break;

				case 'skin':
					dependency = this.loadSkin( index );
					break;

				case 'animation':
					dependency = this._invokeOne( function ( ext ) {

						return ext.loadAnimation && ext.loadAnimation( index );

					} );
					break;

				case 'camera':
					dependency = this.loadCamera( index );
					break;

				default:
					dependency = this._invokeOne( function ( ext ) {

						return ext != this && ext.getDependency && ext.getDependency( type, index );

					} );

					if ( ! dependency ) {

						throw new Error( 'Unknown type: ' + type );

					}

					break;

			}

			this.cache.add( cacheKey, dependency );

		}

		return dependency;

	}

	/**
	 * Requests all dependencies of the specified type asynchronously, with caching.
	 * @param {string} type
	 * @return {Promise<Array<Object>>}
	 */
	getDependencies( type ) {

		let dependencies = this.cache.get( type );

		if ( ! dependencies ) {

			const parser = this;
			const defs = this.json[ type + ( type === 'mesh' ? 'es' : 's' ) ] || [];

			dependencies = Promise.all( defs.map( function ( def, index ) {

				return parser.getDependency( type, index );

			} ) );

			this.cache.add( type, dependencies );

		}

		return dependencies;

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
	 * @param {number} bufferIndex
	 * @return {Promise<ArrayBuffer>}
	 */
	loadBuffer( bufferIndex ) {

		const bufferDef = this.json.buffers[ bufferIndex ];
		const loader = this.fileLoader;

		if ( bufferDef.type && bufferDef.type !== 'arraybuffer' ) {

			throw new Error( 'THREE.GLTFLoader: ' + bufferDef.type + ' buffer type is not supported.' );

		}

		// If present, GLB container is required to be the first buffer.
		if ( bufferDef.uri === undefined && bufferIndex === 0 ) {

			return Promise.resolve( this.extensions[ EXTENSIONS.KHR_BINARY_GLTF ].body );

		}

		const options = this.options;

		return new Promise( function ( resolve, reject ) {

			loader.load( LoaderUtils.resolveURL( bufferDef.uri, options.path ), resolve, undefined, function () {

				reject( new Error( 'THREE.GLTFLoader: Failed to load buffer "' + bufferDef.uri + '".' ) );

			} );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#buffers-and-buffer-views
	 * @param {number} bufferViewIndex
	 * @return {Promise<ArrayBuffer>}
	 */
	loadBufferView( bufferViewIndex ) {

		const bufferViewDef = this.json.bufferViews[ bufferViewIndex ];

		return this.getDependency( 'buffer', bufferViewDef.buffer ).then( function ( buffer ) {

			const byteLength = bufferViewDef.byteLength || 0;
			const byteOffset = bufferViewDef.byteOffset || 0;
			return buffer.slice( byteOffset, byteOffset + byteLength );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#accessors
	 * @param {number} accessorIndex
	 * @return {Promise<BufferAttribute|InterleavedBufferAttribute>}
	 */
	loadAccessor( accessorIndex ) {

		const parser = this;
		const json = this.json;

		const accessorDef = this.json.accessors[ accessorIndex ];

		if ( accessorDef.bufferView === undefined && accessorDef.sparse === undefined ) {

			const itemSize = WEBGL_TYPE_SIZES[ accessorDef.type ];
			const TypedArray = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];
			const normalized = accessorDef.normalized === true;

			const array = new TypedArray( accessorDef.count * itemSize );
			return Promise.resolve( new BufferAttribute( array, itemSize, normalized ) );

		}

		const pendingBufferViews = [];

		if ( accessorDef.bufferView !== undefined ) {

			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.bufferView ) );

		} else {

			pendingBufferViews.push( null );

		}

		if ( accessorDef.sparse !== undefined ) {

			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.sparse.indices.bufferView ) );
			pendingBufferViews.push( this.getDependency( 'bufferView', accessorDef.sparse.values.bufferView ) );

		}

		return Promise.all( pendingBufferViews ).then( function ( bufferViews ) {

			const bufferView = bufferViews[ 0 ];

			const itemSize = WEBGL_TYPE_SIZES[ accessorDef.type ];
			const TypedArray = WEBGL_COMPONENT_TYPES[ accessorDef.componentType ];

			// For VEC3: itemSize is 3, elementBytes is 4, itemBytes is 12.
			const elementBytes = TypedArray.BYTES_PER_ELEMENT;
			const itemBytes = elementBytes * itemSize;
			const byteOffset = accessorDef.byteOffset || 0;
			const byteStride = accessorDef.bufferView !== undefined ? json.bufferViews[ accessorDef.bufferView ].byteStride : undefined;
			const normalized = accessorDef.normalized === true;
			let array, bufferAttribute;

			// The buffer is not interleaved if the stride is the item size in bytes.
			if ( byteStride && byteStride !== itemBytes ) {

				// Each "slice" of the buffer, as defined by 'count' elements of 'byteStride' bytes, gets its own InterleavedBuffer
				// This makes sure that IBA.count reflects accessor.count properly
				const ibSlice = Math.floor( byteOffset / byteStride );
				const ibCacheKey = 'InterleavedBuffer:' + accessorDef.bufferView + ':' + accessorDef.componentType + ':' + ibSlice + ':' + accessorDef.count;
				let ib = parser.cache.get( ibCacheKey );

				if ( ! ib ) {

					array = new TypedArray( bufferView, ibSlice * byteStride, accessorDef.count * byteStride / elementBytes );

					// Integer parameters to IB/IBA are in array elements, not bytes.
					ib = new InterleavedBuffer( array, byteStride / elementBytes );

					parser.cache.add( ibCacheKey, ib );

				}

				bufferAttribute = new InterleavedBufferAttribute( ib, itemSize, ( byteOffset % byteStride ) / elementBytes, normalized );

			} else {

				if ( bufferView === null ) {

					array = new TypedArray( accessorDef.count * itemSize );

				} else {

					array = new TypedArray( bufferView, byteOffset, accessorDef.count * itemSize );

				}

				bufferAttribute = new BufferAttribute( array, itemSize, normalized );

			}

			// https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#sparse-accessors
			if ( accessorDef.sparse !== undefined ) {

				const itemSizeIndices = WEBGL_TYPE_SIZES.SCALAR;
				const TypedArrayIndices = WEBGL_COMPONENT_TYPES[ accessorDef.sparse.indices.componentType ];

				const byteOffsetIndices = accessorDef.sparse.indices.byteOffset || 0;
				const byteOffsetValues = accessorDef.sparse.values.byteOffset || 0;

				const sparseIndices = new TypedArrayIndices( bufferViews[ 1 ], byteOffsetIndices, accessorDef.sparse.count * itemSizeIndices );
				const sparseValues = new TypedArray( bufferViews[ 2 ], byteOffsetValues, accessorDef.sparse.count * itemSize );

				if ( bufferView !== null ) {

					// Avoid modifying the original ArrayBuffer, if the bufferView wasn't initialized with zeroes.
					bufferAttribute = new BufferAttribute( bufferAttribute.array.slice(), bufferAttribute.itemSize, bufferAttribute.normalized );

				}

				for ( let i = 0, il = sparseIndices.length; i < il; i ++ ) {

					const index = sparseIndices[ i ];

					bufferAttribute.setX( index, sparseValues[ i * itemSize ] );
					if ( itemSize >= 2 ) bufferAttribute.setY( index, sparseValues[ i * itemSize + 1 ] );
					if ( itemSize >= 3 ) bufferAttribute.setZ( index, sparseValues[ i * itemSize + 2 ] );
					if ( itemSize >= 4 ) bufferAttribute.setW( index, sparseValues[ i * itemSize + 3 ] );
					if ( itemSize >= 5 ) throw new Error( 'THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.' );

				}

			}

			return bufferAttribute;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#textures
	 * @param {number} textureIndex
	 * @return {Promise<THREE.Texture|null>}
	 */
	loadTexture( textureIndex ) {

		const json = this.json;
		const options = this.options;
		const textureDef = json.textures[ textureIndex ];
		const sourceIndex = textureDef.source;
		const sourceDef = json.images[ sourceIndex ];

		let loader = this.textureLoader;

		if ( sourceDef.uri ) {

			const handler = options.manager.getHandler( sourceDef.uri );
			if ( handler !== null ) loader = handler;

		}

		return this.loadTextureImage( textureIndex, sourceIndex, loader );

	}

	loadTextureImage( textureIndex, sourceIndex, loader ) {

		const parser = this;
		const json = this.json;

		const textureDef = json.textures[ textureIndex ];
		const sourceDef = json.images[ sourceIndex ];

		const cacheKey = ( sourceDef.uri || sourceDef.bufferView ) + ':' + textureDef.sampler;

		if ( this.textureCache[ cacheKey ] ) {

			// See https://github.com/mrdoob/three.js/issues/21559.
			return this.textureCache[ cacheKey ];

		}

		const promise = this.loadImageSource( sourceIndex, loader ).then( function ( texture ) {

			texture.flipY = false;

			texture.name = textureDef.name || sourceDef.name || '';

			if ( texture.name === '' && typeof sourceDef.uri === 'string' && sourceDef.uri.startsWith( 'data:image/' ) === false ) {

				texture.name = sourceDef.uri;

			}

			const samplers = json.samplers || {};
			const sampler = samplers[ textureDef.sampler ] || {};

			texture.magFilter = WEBGL_FILTERS[ sampler.magFilter ] || LinearFilter;
			texture.minFilter = WEBGL_FILTERS[ sampler.minFilter ] || LinearMipmapLinearFilter;
			texture.wrapS = WEBGL_WRAPPINGS[ sampler.wrapS ] || RepeatWrapping;
			texture.wrapT = WEBGL_WRAPPINGS[ sampler.wrapT ] || RepeatWrapping;

			parser.associations.set( texture, { textures: textureIndex } );

			return texture;

		} ).catch( function () {

			return null;

		} );

		this.textureCache[ cacheKey ] = promise;

		return promise;

	}

	loadImageSource( sourceIndex, loader ) {

		const parser = this;
		const json = this.json;
		const options = this.options;

		if ( this.sourceCache[ sourceIndex ] !== undefined ) {

			return this.sourceCache[ sourceIndex ].then( ( texture ) => texture.clone() );

		}

		const sourceDef = json.images[ sourceIndex ];

		const URL = self.URL || self.webkitURL;

		let sourceURI = sourceDef.uri || '';
		let isObjectURL = false;

		if ( sourceDef.bufferView !== undefined ) {

			// Load binary image data from bufferView, if provided.

			sourceURI = parser.getDependency( 'bufferView', sourceDef.bufferView ).then( function ( bufferView ) {

				isObjectURL = true;
				const blob = new Blob( [ bufferView ], { type: sourceDef.mimeType } );
				sourceURI = URL.createObjectURL( blob );
				return sourceURI;

			} );

		} else if ( sourceDef.uri === undefined ) {

			throw new Error( 'THREE.GLTFLoader: Image ' + sourceIndex + ' is missing URI and bufferView' );

		}

		const promise = Promise.resolve( sourceURI ).then( function ( sourceURI ) {

			return new Promise( function ( resolve, reject ) {

				let onLoad = resolve;

				if ( loader.isImageBitmapLoader === true ) {

					onLoad = function ( imageBitmap ) {

						const texture = new Texture( imageBitmap );
						texture.needsUpdate = true;

						resolve( texture );

					};

				}

				loader.load( LoaderUtils.resolveURL( sourceURI, options.path ), onLoad, undefined, reject );

			} );

		} ).then( function ( texture ) {

			// Clean up resources and configure Texture.

			if ( isObjectURL === true ) {

				URL.revokeObjectURL( sourceURI );

			}

			texture.userData.mimeType = sourceDef.mimeType || getImageURIMimeType( sourceDef.uri );

			return texture;

		} ).catch( function ( error ) {

			console.error( 'THREE.GLTFLoader: Couldn\'t load texture', sourceURI );
			throw error;

		} );

		this.sourceCache[ sourceIndex ] = promise;
		return promise;

	}

	/**
	 * Asynchronously assigns a texture to the given material parameters.
	 * @param {Object} materialParams
	 * @param {string} mapName
	 * @param {Object} mapDef
	 * @return {Promise<Texture>}
	 */
	assignTexture( materialParams, mapName, mapDef, colorSpace ) {

		const parser = this;

		return this.getDependency( 'texture', mapDef.index ).then( function ( texture ) {

			if ( ! texture ) return null;

			if ( mapDef.texCoord !== undefined && mapDef.texCoord > 0 ) {

				texture = texture.clone();
				texture.channel = mapDef.texCoord;

			}

			if ( parser.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ] ) {

				const transform = mapDef.extensions !== undefined ? mapDef.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ] : undefined;

				if ( transform ) {

					const gltfReference = parser.associations.get( texture );
					texture = parser.extensions[ EXTENSIONS.KHR_TEXTURE_TRANSFORM ].extendTexture( texture, transform );
					parser.associations.set( texture, gltfReference );

				}

			}

			if ( colorSpace !== undefined ) {

				texture.colorSpace = colorSpace;

			}

			materialParams[ mapName ] = texture;

			return texture;

		} );

	}

	/**
	 * Assigns final material to a Mesh, Line, or Points instance. The instance
	 * already has a material (generated from the glTF material options alone)
	 * but reuse of the same glTF material may require multiple threejs materials
	 * to accommodate different primitive types, defines, etc. New materials will
	 * be created if necessary, and reused from a cache.
	 * @param  {Object3D} mesh Mesh, Line, or Points instance.
	 */
	assignFinalMaterial( mesh ) {

		const geometry = mesh.geometry;
		let material = mesh.material;

		const useDerivativeTangents = geometry.attributes.tangent === undefined;
		const useVertexColors = geometry.attributes.color !== undefined;
		const useFlatShading = geometry.attributes.normal === undefined;

		if ( mesh.isPoints ) {

			const cacheKey = 'PointsMaterial:' + material.uuid;

			let pointsMaterial = this.cache.get( cacheKey );

			if ( ! pointsMaterial ) {

				pointsMaterial = new PointsMaterial();
				Material.prototype.copy.call( pointsMaterial, material );
				pointsMaterial.color.copy( material.color );
				pointsMaterial.map = material.map;
				pointsMaterial.sizeAttenuation = false; // glTF spec says points should be 1px

				this.cache.add( cacheKey, pointsMaterial );

			}

			material = pointsMaterial;

		} else if ( mesh.isLine ) {

			const cacheKey = 'LineBasicMaterial:' + material.uuid;

			let lineMaterial = this.cache.get( cacheKey );

			if ( ! lineMaterial ) {

				lineMaterial = new LineBasicMaterial();
				Material.prototype.copy.call( lineMaterial, material );
				lineMaterial.color.copy( material.color );
				lineMaterial.map = material.map;

				this.cache.add( cacheKey, lineMaterial );

			}

			material = lineMaterial;

		}

		// Clone the material if it will be modified
		if ( useDerivativeTangents || useVertexColors || useFlatShading ) {

			let cacheKey = 'ClonedMaterial:' + material.uuid + ':';

			if ( useDerivativeTangents ) cacheKey += 'derivative-tangents:';
			if ( useVertexColors ) cacheKey += 'vertex-colors:';
			if ( useFlatShading ) cacheKey += 'flat-shading:';

			let cachedMaterial = this.cache.get( cacheKey );

			if ( ! cachedMaterial ) {

				cachedMaterial = material.clone();

				if ( useVertexColors ) cachedMaterial.vertexColors = true;
				if ( useFlatShading ) cachedMaterial.flatShading = true;

				if ( useDerivativeTangents ) {

					// https://github.com/mrdoob/three.js/issues/11438#issuecomment-507003995
					if ( cachedMaterial.normalScale ) cachedMaterial.normalScale.y *= - 1;
					if ( cachedMaterial.clearcoatNormalScale ) cachedMaterial.clearcoatNormalScale.y *= - 1;

				}

				this.cache.add( cacheKey, cachedMaterial );

				this.associations.set( cachedMaterial, this.associations.get( material ) );

			}

			material = cachedMaterial;

		}

		mesh.material = material;

	}

	getMaterialType( /* materialIndex */ ) {

		return MeshStandardMaterial;

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#materials
	 * @param {number} materialIndex
	 * @return {Promise<Material>}
	 */
	loadMaterial( materialIndex ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;
		const materialDef = json.materials[ materialIndex ];

		let materialType;
		const materialParams = {};
		const materialExtensions = materialDef.extensions || {};

		const pending = [];

		if ( materialExtensions[ EXTENSIONS.KHR_MATERIALS_UNLIT ] ) {

			const kmuExtension = extensions[ EXTENSIONS.KHR_MATERIALS_UNLIT ];
			materialType = kmuExtension.getMaterialType();
			pending.push( kmuExtension.extendParams( materialParams, materialDef, parser ) );

		} else {

			// Specification:
			// https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#metallic-roughness-material

			const metallicRoughness = materialDef.pbrMetallicRoughness || {};

			materialParams.color = new Color( 1.0, 1.0, 1.0 );
			materialParams.opacity = 1.0;

			if ( Array.isArray( metallicRoughness.baseColorFactor ) ) {

				const array = metallicRoughness.baseColorFactor;

				materialParams.color.setRGB( array[ 0 ], array[ 1 ], array[ 2 ], LinearSRGBColorSpace );
				materialParams.opacity = array[ 3 ];

			}

			if ( metallicRoughness.baseColorTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'map', metallicRoughness.baseColorTexture, SRGBColorSpace ) );

			}

			materialParams.metalness = metallicRoughness.metallicFactor !== undefined ? metallicRoughness.metallicFactor : 1.0;
			materialParams.roughness = metallicRoughness.roughnessFactor !== undefined ? metallicRoughness.roughnessFactor : 1.0;

			if ( metallicRoughness.metallicRoughnessTexture !== undefined ) {

				pending.push( parser.assignTexture( materialParams, 'metalnessMap', metallicRoughness.metallicRoughnessTexture ) );
				pending.push( parser.assignTexture( materialParams, 'roughnessMap', metallicRoughness.metallicRoughnessTexture ) );

			}

			materialType = this._invokeOne( function ( ext ) {

				return ext.getMaterialType && ext.getMaterialType( materialIndex );

			} );

			pending.push( Promise.all( this._invokeAll( function ( ext ) {

				return ext.extendMaterialParams && ext.extendMaterialParams( materialIndex, materialParams );

			} ) ) );

		}

		if ( materialDef.doubleSided === true ) {

			materialParams.side = DoubleSide;

		}

		const alphaMode = materialDef.alphaMode || ALPHA_MODES.OPAQUE;

		if ( alphaMode === ALPHA_MODES.BLEND ) {

			materialParams.transparent = true;

			// See: https://github.com/mrdoob/three.js/issues/17706
			materialParams.depthWrite = false;

		} else {

			materialParams.transparent = false;

			if ( alphaMode === ALPHA_MODES.MASK ) {

				materialParams.alphaTest = materialDef.alphaCutoff !== undefined ? materialDef.alphaCutoff : 0.5;

			}

		}

		if ( materialDef.normalTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'normalMap', materialDef.normalTexture ) );

			materialParams.normalScale = new Vector2( 1, 1 );

			if ( materialDef.normalTexture.scale !== undefined ) {

				const scale = materialDef.normalTexture.scale;

				materialParams.normalScale.set( scale, scale );

			}

		}

		if ( materialDef.occlusionTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'aoMap', materialDef.occlusionTexture ) );

			if ( materialDef.occlusionTexture.strength !== undefined ) {

				materialParams.aoMapIntensity = materialDef.occlusionTexture.strength;

			}

		}

		if ( materialDef.emissiveFactor !== undefined && materialType !== MeshBasicMaterial ) {

			const emissiveFactor = materialDef.emissiveFactor;
			materialParams.emissive = new Color().setRGB( emissiveFactor[ 0 ], emissiveFactor[ 1 ], emissiveFactor[ 2 ], LinearSRGBColorSpace );

		}

		if ( materialDef.emissiveTexture !== undefined && materialType !== MeshBasicMaterial ) {

			pending.push( parser.assignTexture( materialParams, 'emissiveMap', materialDef.emissiveTexture, SRGBColorSpace ) );

		}

		return Promise.all( pending ).then( function () {

			const material = new materialType( materialParams );

			if ( materialDef.name ) material.name = materialDef.name;

			assignExtrasToUserData( material, materialDef );

			parser.associations.set( material, { materials: materialIndex } );

			if ( materialDef.extensions ) addUnknownExtensionsToUserData( extensions, material, materialDef );

			return material;

		} );

	}

	/** When Object3D instances are targeted by animation, they need unique names. */
	createUniqueName( originalName ) {

		const sanitizedName = PropertyBinding.sanitizeNodeName( originalName || '' );

		if ( sanitizedName in this.nodeNamesUsed ) {

			return sanitizedName + '_' + ( ++ this.nodeNamesUsed[ sanitizedName ] );

		} else {

			this.nodeNamesUsed[ sanitizedName ] = 0;

			return sanitizedName;

		}

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#geometry
	 *
	 * Creates BufferGeometries from primitives.
	 *
	 * @param {Array<GLTF.Primitive>} primitives
	 * @return {Promise<Array<BufferGeometry>>}
	 */
	loadGeometries( primitives ) {

		const parser = this;
		const extensions = this.extensions;
		const cache = this.primitiveCache;

		function createDracoPrimitive( primitive ) {

			return extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ]
				.decodePrimitive( primitive, parser )
				.then( function ( geometry ) {

					return addPrimitiveAttributes( geometry, primitive, parser );

				} );

		}

		const pending = [];

		for ( let i = 0, il = primitives.length; i < il; i ++ ) {

			const primitive = primitives[ i ];
			const cacheKey = createPrimitiveKey( primitive );

			// See if we've already created this geometry
			const cached = cache[ cacheKey ];

			if ( cached ) {

				// Use the cached geometry if it exists
				pending.push( cached.promise );

			} else {

				let geometryPromise;

				if ( primitive.extensions && primitive.extensions[ EXTENSIONS.KHR_DRACO_MESH_COMPRESSION ] ) {

					// Use DRACO geometry if available
					geometryPromise = createDracoPrimitive( primitive );

				} else {

					// Otherwise create a new geometry
					geometryPromise = addPrimitiveAttributes( new BufferGeometry(), primitive, parser );

				}

				// Cache this geometry
				cache[ cacheKey ] = { primitive: primitive, promise: geometryPromise };

				pending.push( geometryPromise );

			}

		}

		return Promise.all( pending );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/blob/master/specification/2.0/README.md#meshes
	 * @param {number} meshIndex
	 * @return {Promise<Group|Mesh|SkinnedMesh>}
	 */
	loadMesh( meshIndex ) {

		const parser = this;
		const json = this.json;
		const extensions = this.extensions;

		const meshDef = json.meshes[ meshIndex ];
		const primitives = meshDef.primitives;

		const pending = [];

		for ( let i = 0, il = primitives.length; i < il; i ++ ) {

			const material = primitives[ i ].material === undefined
				? createDefaultMaterial( this.cache )
				: this.getDependency( 'material', primitives[ i ].material );

			pending.push( material );

		}

		pending.push( parser.loadGeometries( primitives ) );

		return Promise.all( pending ).then( function ( results ) {

			const materials = results.slice( 0, results.length - 1 );
			const geometries = results[ results.length - 1 ];

			const meshes = [];

			for ( let i = 0, il = geometries.length; i < il; i ++ ) {

				const geometry = geometries[ i ];
				const primitive = primitives[ i ];

				// 1. create Mesh

				let mesh;

				const material = materials[ i ];

				if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLES ||
						primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP ||
						primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN ||
						primitive.mode === undefined ) {

					// .isSkinnedMesh isn't in glTF spec. See ._markDefs()
					mesh = meshDef.isSkinnedMesh === true
						? new SkinnedMesh( geometry, material )
						: new Mesh( geometry, material );

					if ( mesh.isSkinnedMesh === true ) {

						// normalize skin weights to fix malformed assets (see #15319)
						mesh.normalizeSkinWeights();

					}

					if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLE_STRIP ) {

						mesh.geometry = toTrianglesDrawMode( mesh.geometry, TriangleStripDrawMode );

					} else if ( primitive.mode === WEBGL_CONSTANTS.TRIANGLE_FAN ) {

						mesh.geometry = toTrianglesDrawMode( mesh.geometry, TriangleFanDrawMode );

					}

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINES ) {

					mesh = new LineSegments( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINE_STRIP ) {

					mesh = new Line( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.LINE_LOOP ) {

					mesh = new LineLoop( geometry, material );

				} else if ( primitive.mode === WEBGL_CONSTANTS.POINTS ) {

					mesh = new Points( geometry, material );

				} else {

					throw new Error( 'THREE.GLTFLoader: Primitive mode unsupported: ' + primitive.mode );

				}

				if ( Object.keys( mesh.geometry.morphAttributes ).length > 0 ) {

					updateMorphTargets( mesh, meshDef );

				}

				mesh.name = parser.createUniqueName( meshDef.name || ( 'mesh_' + meshIndex ) );

				assignExtrasToUserData( mesh, meshDef );

				if ( primitive.extensions ) addUnknownExtensionsToUserData( extensions, mesh, primitive );

				parser.assignFinalMaterial( mesh );

				meshes.push( mesh );

			}

			for ( let i = 0, il = meshes.length; i < il; i ++ ) {

				parser.associations.set( meshes[ i ], {
					meshes: meshIndex,
					primitives: i
				} );

			}

			if ( meshes.length === 1 ) {

				if ( meshDef.extensions ) addUnknownExtensionsToUserData( extensions, meshes[ 0 ], meshDef );

				return meshes[ 0 ];

			}

			const group = new Group();

			if ( meshDef.extensions ) addUnknownExtensionsToUserData( extensions, group, meshDef );

			parser.associations.set( group, { meshes: meshIndex } );

			for ( let i = 0, il = meshes.length; i < il; i ++ ) {

				group.add( meshes[ i ] );

			}

			return group;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#cameras
	 * @param {number} cameraIndex
	 * @return {Promise<THREE.Camera>}
	 */
	loadCamera( cameraIndex ) {

		let camera;
		const cameraDef = this.json.cameras[ cameraIndex ];
		const params = cameraDef[ cameraDef.type ];

		if ( ! params ) {

			console.warn( 'THREE.GLTFLoader: Missing camera parameters.' );
			return;

		}

		if ( cameraDef.type === 'perspective' ) {

			camera = new PerspectiveCamera( MathUtils.radToDeg( params.yfov ), params.aspectRatio || 1, params.znear || 1, params.zfar || 2e6 );

		} else if ( cameraDef.type === 'orthographic' ) {

			camera = new OrthographicCamera( - params.xmag, params.xmag, params.ymag, - params.ymag, params.znear, params.zfar );

		}

		if ( cameraDef.name ) camera.name = this.createUniqueName( cameraDef.name );

		assignExtrasToUserData( camera, cameraDef );

		return Promise.resolve( camera );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#skins
	 * @param {number} skinIndex
	 * @return {Promise<Skeleton>}
	 */
	loadSkin( skinIndex ) {

		const skinDef = this.json.skins[ skinIndex ];

		const pending = [];

		for ( let i = 0, il = skinDef.joints.length; i < il; i ++ ) {

			pending.push( this._loadNodeShallow( skinDef.joints[ i ] ) );

		}

		if ( skinDef.inverseBindMatrices !== undefined ) {

			pending.push( this.getDependency( 'accessor', skinDef.inverseBindMatrices ) );

		} else {

			pending.push( null );

		}

		return Promise.all( pending ).then( function ( results ) {

			const inverseBindMatrices = results.pop();
			const jointNodes = results;

			// Note that bones (joint nodes) may or may not be in the
			// scene graph at this time.

			const bones = [];
			const boneInverses = [];

			for ( let i = 0, il = jointNodes.length; i < il; i ++ ) {

				const jointNode = jointNodes[ i ];

				if ( jointNode ) {

					bones.push( jointNode );

					const mat = new Matrix4();

					if ( inverseBindMatrices !== null ) {

						mat.fromArray( inverseBindMatrices.array, i * 16 );

					}

					boneInverses.push( mat );

				} else {

					console.warn( 'THREE.GLTFLoader: Joint "%s" could not be found.', skinDef.joints[ i ] );

				}

			}

			return new Skeleton( bones, boneInverses );

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#animations
	 * @param {number} animationIndex
	 * @return {Promise<AnimationClip>}
	 */
	loadAnimation( animationIndex ) {

		const json = this.json;
		const parser = this;

		const animationDef = json.animations[ animationIndex ];
		const animationName = animationDef.name ? animationDef.name : 'animation_' + animationIndex;

		const pendingNodes = [];
		const pendingInputAccessors = [];
		const pendingOutputAccessors = [];
		const pendingSamplers = [];
		const pendingTargets = [];

		for ( let i = 0, il = animationDef.channels.length; i < il; i ++ ) {

			const channel = animationDef.channels[ i ];
			const sampler = animationDef.samplers[ channel.sampler ];
			const target = channel.target;
			const name = target.node;
			const input = animationDef.parameters !== undefined ? animationDef.parameters[ sampler.input ] : sampler.input;
			const output = animationDef.parameters !== undefined ? animationDef.parameters[ sampler.output ] : sampler.output;

			if ( target.node === undefined ) continue;

			pendingNodes.push( this.getDependency( 'node', name ) );
			pendingInputAccessors.push( this.getDependency( 'accessor', input ) );
			pendingOutputAccessors.push( this.getDependency( 'accessor', output ) );
			pendingSamplers.push( sampler );
			pendingTargets.push( target );

		}

		return Promise.all( [

			Promise.all( pendingNodes ),
			Promise.all( pendingInputAccessors ),
			Promise.all( pendingOutputAccessors ),
			Promise.all( pendingSamplers ),
			Promise.all( pendingTargets )

		] ).then( function ( dependencies ) {

			const nodes = dependencies[ 0 ];
			const inputAccessors = dependencies[ 1 ];
			const outputAccessors = dependencies[ 2 ];
			const samplers = dependencies[ 3 ];
			const targets = dependencies[ 4 ];

			const tracks = [];

			for ( let i = 0, il = nodes.length; i < il; i ++ ) {

				const node = nodes[ i ];
				const inputAccessor = inputAccessors[ i ];
				const outputAccessor = outputAccessors[ i ];
				const sampler = samplers[ i ];
				const target = targets[ i ];

				if ( node === undefined ) continue;

				if ( node.updateMatrix ) {

					node.updateMatrix();

				}

				const createdTracks = parser._createAnimationTracks( node, inputAccessor, outputAccessor, sampler, target );

				if ( createdTracks ) {

					for ( let k = 0; k < createdTracks.length; k ++ ) {

						tracks.push( createdTracks[ k ] );

					}

				}

			}

			return new AnimationClip( animationName, undefined, tracks );

		} );

	}

	createNodeMesh( nodeIndex ) {

		const json = this.json;
		const parser = this;
		const nodeDef = json.nodes[ nodeIndex ];

		if ( nodeDef.mesh === undefined ) return null;

		return parser.getDependency( 'mesh', nodeDef.mesh ).then( function ( mesh ) {

			const node = parser._getNodeRef( parser.meshCache, nodeDef.mesh, mesh );

			// if weights are provided on the node, override weights on the mesh.
			if ( nodeDef.weights !== undefined ) {

				node.traverse( function ( o ) {

					if ( ! o.isMesh ) return;

					for ( let i = 0, il = nodeDef.weights.length; i < il; i ++ ) {

						o.morphTargetInfluences[ i ] = nodeDef.weights[ i ];

					}

				} );

			}

			return node;

		} );

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#nodes-and-hierarchy
	 * @param {number} nodeIndex
	 * @return {Promise<Object3D>}
	 */
	loadNode( nodeIndex ) {

		const json = this.json;
		const parser = this;

		const nodeDef = json.nodes[ nodeIndex ];

		const nodePending = parser._loadNodeShallow( nodeIndex );

		const childPending = [];
		const childrenDef = nodeDef.children || [];

		for ( let i = 0, il = childrenDef.length; i < il; i ++ ) {

			childPending.push( parser.getDependency( 'node', childrenDef[ i ] ) );

		}

		const skeletonPending = nodeDef.skin === undefined
			? Promise.resolve( null )
			: parser.getDependency( 'skin', nodeDef.skin );

		return Promise.all( [
			nodePending,
			Promise.all( childPending ),
			skeletonPending
		] ).then( function ( results ) {

			const node = results[ 0 ];
			const children = results[ 1 ];
			const skeleton = results[ 2 ];

			if ( skeleton !== null ) {

				// This full traverse should be fine because
				// child glTF nodes have not been added to this node yet.
				node.traverse( function ( mesh ) {

					if ( ! mesh.isSkinnedMesh ) return;

					mesh.bind( skeleton, _identityMatrix );

				} );

			}

			for ( let i = 0, il = children.length; i < il; i ++ ) {

				node.add( children[ i ] );

			}

			return node;

		} );

	}

	// ._loadNodeShallow() parses a single node.
	// skin and child nodes are created and added in .loadNode() (no '_' prefix).
	_loadNodeShallow( nodeIndex ) {

		const json = this.json;
		const extensions = this.extensions;
		const parser = this;

		// This method is called from .loadNode() and .loadSkin().
		// Cache a node to avoid duplication.

		if ( this.nodeCache[ nodeIndex ] !== undefined ) {

			return this.nodeCache[ nodeIndex ];

		}

		const nodeDef = json.nodes[ nodeIndex ];

		// reserve node's name before its dependencies, so the root has the intended name.
		const nodeName = nodeDef.name ? parser.createUniqueName( nodeDef.name ) : '';

		const pending = [];

		const meshPromise = parser._invokeOne( function ( ext ) {

			return ext.createNodeMesh && ext.createNodeMesh( nodeIndex );

		} );

		if ( meshPromise ) {

			pending.push( meshPromise );

		}

		if ( nodeDef.camera !== undefined ) {

			pending.push( parser.getDependency( 'camera', nodeDef.camera ).then( function ( camera ) {

				return parser._getNodeRef( parser.cameraCache, nodeDef.camera, camera );

			} ) );

		}

		parser._invokeAll( function ( ext ) {

			return ext.createNodeAttachment && ext.createNodeAttachment( nodeIndex );

		} ).forEach( function ( promise ) {

			pending.push( promise );

		} );

		this.nodeCache[ nodeIndex ] = Promise.all( pending ).then( function ( objects ) {

			let node;

			// .isBone isn't in glTF spec. See ._markDefs
			if ( nodeDef.isBone === true ) {

				node = new Bone();

			} else if ( objects.length > 1 ) {

				node = new Group();

			} else if ( objects.length === 1 ) {

				node = objects[ 0 ];

			} else {

				node = new Object3D();

			}

			if ( node !== objects[ 0 ] ) {

				for ( let i = 0, il = objects.length; i < il; i ++ ) {

					node.add( objects[ i ] );

				}

			}

			if ( nodeDef.name ) {

				node.userData.name = nodeDef.name;
				node.name = nodeName;

			}

			assignExtrasToUserData( node, nodeDef );

			if ( nodeDef.extensions ) addUnknownExtensionsToUserData( extensions, node, nodeDef );

			if ( nodeDef.matrix !== undefined ) {

				const matrix = new Matrix4();
				matrix.fromArray( nodeDef.matrix );
				node.applyMatrix4( matrix );

			} else {

				if ( nodeDef.translation !== undefined ) {

					node.position.fromArray( nodeDef.translation );

				}

				if ( nodeDef.rotation !== undefined ) {

					node.quaternion.fromArray( nodeDef.rotation );

				}

				if ( nodeDef.scale !== undefined ) {

					node.scale.fromArray( nodeDef.scale );

				}

			}

			if ( ! parser.associations.has( node ) ) {

				parser.associations.set( node, {} );

			}

			parser.associations.get( node ).nodes = nodeIndex;

			return node;

		} );

		return this.nodeCache[ nodeIndex ];

	}

	/**
	 * Specification: https://github.com/KhronosGroup/glTF/tree/master/specification/2.0#scenes
	 * @param {number} sceneIndex
	 * @return {Promise<Group>}
	 */
	loadScene( sceneIndex ) {

		const extensions = this.extensions;
		const sceneDef = this.json.scenes[ sceneIndex ];
		const parser = this;

		// Loader returns Group, not Scene.
		// See: https://github.com/mrdoob/three.js/issues/18342#issuecomment-578981172
		const scene = new Group();
		if ( sceneDef.name ) scene.name = parser.createUniqueName( sceneDef.name );

		assignExtrasToUserData( scene, sceneDef );

		if ( sceneDef.extensions ) addUnknownExtensionsToUserData( extensions, scene, sceneDef );

		const nodeIds = sceneDef.nodes || [];

		const pending = [];

		for ( let i = 0, il = nodeIds.length; i < il; i ++ ) {

			pending.push( parser.getDependency( 'node', nodeIds[ i ] ) );

		}

		return Promise.all( pending ).then( function ( nodes ) {

			for ( let i = 0, il = nodes.length; i < il; i ++ ) {

				scene.add( nodes[ i ] );

			}

			// Removes dangling associations, associations that reference a node that
			// didn't make it into the scene.
			const reduceAssociations = ( node ) => {

				const reducedAssociations = new Map();

				for ( const [ key, value ] of parser.associations ) {

					if ( key instanceof Material || key instanceof Texture ) {

						reducedAssociations.set( key, value );

					}

				}

				node.traverse( ( node ) => {

					const mappings = parser.associations.get( node );

					if ( mappings != null ) {

						reducedAssociations.set( node, mappings );

					}

				} );

				return reducedAssociations;

			};

			parser.associations = reduceAssociations( scene );

			return scene;

		} );

	}

	_createAnimationTracks( node, inputAccessor, outputAccessor, sampler, target ) {

		const tracks = [];

		const targetName = node.name ? node.name : node.uuid;
		const targetNames = [];

		if ( PATH_PROPERTIES[ target.path ] === PATH_PROPERTIES.weights ) {

			node.traverse( function ( object ) {

				if ( object.morphTargetInfluences ) {

					targetNames.push( object.name ? object.name : object.uuid );

				}

			} );

		} else {

			targetNames.push( targetName );

		}

		let TypedKeyframeTrack;

		switch ( PATH_PROPERTIES[ target.path ] ) {

			case PATH_PROPERTIES.weights:

				TypedKeyframeTrack = NumberKeyframeTrack;
				break;

			case PATH_PROPERTIES.rotation:

				TypedKeyframeTrack = QuaternionKeyframeTrack;
				break;

			case PATH_PROPERTIES.position:
			case PATH_PROPERTIES.scale:

				TypedKeyframeTrack = VectorKeyframeTrack;
				break;

			default:

				switch ( outputAccessor.itemSize ) {

					case 1:
						TypedKeyframeTrack = NumberKeyframeTrack;
						break;
					case 2:
					case 3:
					default:
						TypedKeyframeTrack = VectorKeyframeTrack;
						break;

				}

				break;

		}

		const interpolation = sampler.interpolation !== undefined ? INTERPOLATION[ sampler.interpolation ] : InterpolateLinear;


		const outputArray = this._getArrayFromAccessor( outputAccessor );

		for ( let j = 0, jl = targetNames.length; j < jl; j ++ ) {

			const track = new TypedKeyframeTrack(
				targetNames[ j ] + '.' + PATH_PROPERTIES[ target.path ],
				inputAccessor.array,
				outputArray,
				interpolation
			);

			// Override interpolation with custom factory method.
			if ( sampler.interpolation === 'CUBICSPLINE' ) {

				this._createCubicSplineTrackInterpolant( track );

			}

			tracks.push( track );

		}

		return tracks;

	}

	_getArrayFromAccessor( accessor ) {

		let outputArray = accessor.array;

		if ( accessor.normalized ) {

			const scale = getNormalizedComponentScale( outputArray.constructor );
			const scaled = new Float32Array( outputArray.length );

			for ( let j = 0, jl = outputArray.length; j < jl; j ++ ) {

				scaled[ j ] = outputArray[ j ] * scale;

			}

			outputArray = scaled;

		}

		return outputArray;

	}

	_createCubicSplineTrackInterpolant( track ) {

		track.createInterpolant = function InterpolantFactoryMethodGLTFCubicSpline( result ) {

			// A CUBICSPLINE keyframe in glTF has three output values for each input value,
			// representing inTangent, splineVertex, and outTangent. As a result, track.getValueSize()
			// must be divided by three to get the interpolant's sampleSize argument.

			const interpolantType = ( this instanceof QuaternionKeyframeTrack ) ? GLTFCubicSplineQuaternionInterpolant : GLTFCubicSplineInterpolant;

			return new interpolantType( this.times, this.values, this.getValueSize() / 3, result );

		};

		// Mark as CUBICSPLINE. `track.getInterpolation()` doesn't support custom interpolants.
		track.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline = true;

	}

}

/**
 * @param {BufferGeometry} geometry
 * @param {GLTF.Primitive} primitiveDef
 * @param {GLTFParser} parser
 */
function computeBounds( geometry, primitiveDef, parser ) {

	const attributes = primitiveDef.attributes;

	const box = new Box3();

	if ( attributes.POSITION !== undefined ) {

		const accessor = parser.json.accessors[ attributes.POSITION ];

		const min = accessor.min;
		const max = accessor.max;

		// glTF requires 'min' and 'max', but VRM (which extends glTF) currently ignores that requirement.

		if ( min !== undefined && max !== undefined ) {

			box.set(
				new Vector3( min[ 0 ], min[ 1 ], min[ 2 ] ),
				new Vector3( max[ 0 ], max[ 1 ], max[ 2 ] )
			);

			if ( accessor.normalized ) {

				const boxScale = getNormalizedComponentScale( WEBGL_COMPONENT_TYPES[ accessor.componentType ] );
				box.min.multiplyScalar( boxScale );
				box.max.multiplyScalar( boxScale );

			}

		} else {

			console.warn( 'THREE.GLTFLoader: Missing min/max properties for accessor POSITION.' );

			return;

		}

	} else {

		return;

	}

	const targets = primitiveDef.targets;

	if ( targets !== undefined ) {

		const maxDisplacement = new Vector3();
		const vector = new Vector3();

		for ( let i = 0, il = targets.length; i < il; i ++ ) {

			const target = targets[ i ];

			if ( target.POSITION !== undefined ) {

				const accessor = parser.json.accessors[ target.POSITION ];
				const min = accessor.min;
				const max = accessor.max;

				// glTF requires 'min' and 'max', but VRM (which extends glTF) currently ignores that requirement.

				if ( min !== undefined && max !== undefined ) {

					// we need to get max of absolute components because target weight is [-1,1]
					vector.setX( Math.max( Math.abs( min[ 0 ] ), Math.abs( max[ 0 ] ) ) );
					vector.setY( Math.max( Math.abs( min[ 1 ] ), Math.abs( max[ 1 ] ) ) );
					vector.setZ( Math.max( Math.abs( min[ 2 ] ), Math.abs( max[ 2 ] ) ) );


					if ( accessor.normalized ) {

						const boxScale = getNormalizedComponentScale( WEBGL_COMPONENT_TYPES[ accessor.componentType ] );
						vector.multiplyScalar( boxScale );

					}

					// Note: this assumes that the sum of all weights is at most 1. This isn't quite correct - it's more conservative
					// to assume that each target can have a max weight of 1. However, for some use cases - notably, when morph targets
					// are used to implement key-frame animations and as such only two are active at a time - this results in very large
					// boxes. So for now we make a box that's sometimes a touch too small but is hopefully mostly of reasonable size.
					maxDisplacement.max( vector );

				} else {

					console.warn( 'THREE.GLTFLoader: Missing min/max properties for accessor POSITION.' );

				}

			}

		}

		// As per comment above this box isn't conservative, but has a reasonable size for a very large number of morph targets.
		box.expandByVector( maxDisplacement );

	}

	geometry.boundingBox = box;

	const sphere = new Sphere();

	box.getCenter( sphere.center );
	sphere.radius = box.min.distanceTo( box.max ) / 2;

	geometry.boundingSphere = sphere;

}

/**
 * @param {BufferGeometry} geometry
 * @param {GLTF.Primitive} primitiveDef
 * @param {GLTFParser} parser
 * @return {Promise<BufferGeometry>}
 */
function addPrimitiveAttributes( geometry, primitiveDef, parser ) {

	const attributes = primitiveDef.attributes;

	const pending = [];

	function assignAttributeAccessor( accessorIndex, attributeName ) {

		return parser.getDependency( 'accessor', accessorIndex )
			.then( function ( accessor ) {

				geometry.setAttribute( attributeName, accessor );

			} );

	}

	for ( const gltfAttributeName in attributes ) {

		const threeAttributeName = ATTRIBUTES[ gltfAttributeName ] || gltfAttributeName.toLowerCase();

		// Skip attributes already provided by e.g. Draco extension.
		if ( threeAttributeName in geometry.attributes ) continue;

		pending.push( assignAttributeAccessor( attributes[ gltfAttributeName ], threeAttributeName ) );

	}

	if ( primitiveDef.indices !== undefined && ! geometry.index ) {

		const accessor = parser.getDependency( 'accessor', primitiveDef.indices ).then( function ( accessor ) {

			geometry.setIndex( accessor );

		} );

		pending.push( accessor );

	}

	if ( ColorManagement.workingColorSpace !== LinearSRGBColorSpace && 'COLOR_0' in attributes ) {

		console.warn( `THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${ColorManagement.workingColorSpace}" not supported.` );

	}

	assignExtrasToUserData( geometry, primitiveDef );

	computeBounds( geometry, primitiveDef, parser );

	return Promise.all( pending ).then( function () {

		return primitiveDef.targets !== undefined
			? addMorphTargets( geometry, primitiveDef.targets, parser )
			: geometry;

	} );

}

return GLTFLoader;

})();
const v9Assets64={"hen":window.KHAssets["animals/hen"],"labrador":window.KHAssets["animals/labrador"],"rooster":window.KHAssets["animals/rooster"],"basenji":window.KHAssets["animals/basenji"],"woman":window.KHAssets["animals/woman"],"cat":window.KHAssets["animals/cat"]}, v9Assets={};
const v9Loader=new V9GLTFLoader();
if(typeof MeshoptDecoder!=='undefined'&&v9Loader.setMeshoptDecoder)v9Loader.setMeshoptDecoder(MeshoptDecoder);
async function kh23ParseAnimal(key){
 const data=v9Assets64[key];delete v9Assets64[key];
 if(kh23Safe)delete window.KHAssets['animals/'+key];
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 v9Assets[key]=await v9Loader.parseAsync(bytes.buffer,'');
}
if(kh23Safe){for(const key of Object.keys(v9Assets64))await kh23ParseAnimal(key);}
else await Promise.all(Object.keys(v9Assets64).map(kh23ParseAnimal));
function v9Clone(source){const lookup=new Map(),original=new Map(),copy=source.clone(true);function walk(a,b){lookup.set(a,b);original.set(b,a);for(let i=0;i<a.children.length;i++)walk(a.children[i],b.children[i]);}walk(source,copy);copy.traverse(o=>{if(!o.isSkinnedMesh)return;const a=original.get(o);o.skeleton=a.skeleton.clone();o.skeleton.bones=a.skeleton.bones.map(b=>lookup.get(b));o.bind(o.skeleton,a.bindMatrix);});return copy;}
const v9ColorCache=new Map();
function v9ColorGeometry(geo,key,style,name=''){
 const cacheKey=geo.uuid+'-'+key+'-'+style+'-'+name;if(v9ColorCache.has(cacheKey))return v9ColorCache.get(cacheKey);
 const g=geo.clone(),p=g.attributes.position,box=new T.Box3().setFromBufferAttribute(p),sz=box.getSize(new T.Vector3()),c=new Float32Array(p.count*3);
 const main=new T.Color(style),cream=new T.Color(0xf4e4c9),dark=new T.Color(0x492b22),red=new T.Color(0xc62824),orange=new T.Color(0xf5a13a),black=new T.Color(0x24252c);
 for(let i=0;i<p.count;i++){let x=(p.getX(i)-box.min.x)/(sz.x||1),y=(p.getY(i)-box.min.y)/(sz.y||1),z=(p.getZ(i)-box.min.z)/(sz.z||1),col=main.clone();
 if(key==='basenji'||key==='labrador'){if(y<.16||y<.51&&z>.63||y>.48&&z>.68&&Math.abs(x-.5)<.11)col.copy(cream);if(z>.92&&y>.6&&y<.83)col.copy(dark);}
 if(key==='cat'){if(name==='eyes')col.setHex(0xadbe70);else if(y<.17||z>.75&&y<.49)col.copy(cream);else if(Math.sin(z*44+x*2.5)>.80)col.multiplyScalar(.65);}
 if(key==='hen'||key==='rooster'){// raw bird models have the feet at y≈0, head at negative y.
 const height=1-y;if(height<.17)col.copy(orange);else if(height>.65&&z>.56)col.lerp(red,.82);else if(key==='rooster'&&z<.36)col.lerp(new T.Color(0x193f38),.88);else if(key==='hen')col.lerp(cream,.30+.22*Math.sin(z*18+x*12));}
 col.toArray(c,i*3);}
 g.setAttribute('color',new T.BufferAttribute(c,3));g.computeBoundingSphere();v9ColorCache.set(cacheKey,g);return g;
}
function v9MeshMat(color=0xffffff){return new T.MeshStandardMaterial({color,vertexColors:true,roughness:.84,metalness:0,side:T.DoubleSide});}
function v9Bounds(obj){obj.updateMatrixWorld(true);obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();}});return new T.Box3().setFromObject(obj,true);}
function v9FindClip(key,state){
 let clips=v9Assets[key].animations,match=pattern=>clips.find(c=>pattern.test(c.name));
 if(key==='cat')return clips[0];
 if(state==='walk')return match(/(^| )walk$/i)||match(/walk/i);
 if(state==='run')return match(/^run$/i)||match(/walk/i);
 if(state==='eat')return match(/(^| )eat$/i)||match(/idle/i);
 if(state==='rest')return match(/^idle c$/i)||match(/idle/i);
 return match(/(^| )idle$/i)||match(/idle/i)||clips[0];
}
function v9Rigged(key,height,style,parent=street){
 const root=group(parent),fit=group(root),model=v9Clone(v9Assets[key].scene);fit.add(model);
 model.traverse(o=>{if(!o.isMesh)return;let name=o.material?.name?.includes('eye')?'eyes':'';o.geometry=v9ColorGeometry(o.geometry,key,style,name);if(key==='basenji'){const g=o.geometry;if(!g.morphAttributes.position){let rest=g.clone(),p=rest.attributes.position;for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1-T.MathUtils.smoothstep(z,-.44,.27),t=T.MathUtils.clamp(y/.82,0,1);p.setXYZ(i,x*(1+.07*r),y*(1-.53*r),z+.18*r*(1-t));}rest.computeVertexNormals();g.morphAttributes.position=[p.clone()];g.morphAttributes.normal=[rest.attributes.normal.clone()];g.morphTargetsRelative=false;}o.updateMorphTargets();}o.material=v9MeshMat();o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;});
 const mixer=new T.AnimationMixer(model),clip=v9FindClip(key,'idle');if(clip){mixer.clipAction(clip).play();mixer.update(.06);}
 const b=v9Bounds(model),size=b.getSize(new T.Vector3()),center=b.getCenter(new T.Vector3());
 // Normalization uses the posed geometry, preserving uploaded bones, bind matrices and clips.
 const k=height/Math.max(.001,size.y);fit.scale.setScalar(k);fit.position.set(-center.x*k,-b.min.y*k,-center.z*k);
 const actor={root,fit,model,mixer,key,clip,state:'idle',height,phase:0,rawBounds:[size.x,size.y,size.z],lastFitY:fit.position.y};
 return actor;
}
function v9Animate(a,state,dt){
 if(a.key==='labrador'){v9LabPose(a,state,dt);return;}
 let clip=v9FindClip(a.key,state);
 if(clip&&clip!==a.clip){let from=a.clip&&a.mixer.existingAction(a.clip),to=a.mixer.clipAction(clip);to.reset().setEffectiveWeight(1).play();if(from)from.crossFadeTo(to,.19,false);a.clip=clip;}
 if(a.clip){let act=a.mixer.clipAction(a.clip);if(a.key==='cat'){act.paused=state!=='walk'&&state!=='run';if(act.paused&&a.state!==state){act.time=0;a.mixer.update(0);}}else act.setEffectiveTimeScale(state==='run'?1.2:1);a.mixer.update(dt);}
 if(a.key==='basenji'){let target=state==='rest'?1:0;a.model.traverse(o=>{if(o.isMesh&&o.morphTargetInfluences?.length)o.morphTargetInfluences[0]+=(target-o.morphTargetInfluences[0])*Math.min(1,dt*3.8);});}
 a.state=state;
 // Idle cats still breathe. The second Basenji idle clip adds varied resting poses.
 a.phase+=dt;a.fit.rotation.x=0;
}
const v9WomenPalette=[0xa52f50,0x126e67,0xbd842d,0x5a397e,0x9b4530,0x295b89,0x782d61];
const v9WomanBones=[[0,0,0],[0,1.0,0],[0,1.52,0],[-.105,.91,0],[.105,.91,0],[-.105,.49,0],[.105,.49,0],[-.205,1.445,0],[.205,1.445,0],[-.49,1.445,0],[.49,1.445,0]];
const v9WomanParents=[-1,0,1,0,0,3,4,1,1,7,8];
const v9WomanGeo=[];
v9Assets.woman.scene.traverse(o=>{if(!o.isMesh||o.name.includes('TONGUE'))return;let g=o.geometry.clone(),p=g.attributes.position,idx=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4),saree=/SAREE/.test(o.name),name=o.name;
 for(let i=0;i<p.count;i++){let xx=p.getX(i),yy=p.getY(i),ax=Math.abs(xx),side=xx>0?1:0;
 let arm=T.MathUtils.smoothstep(ax,.14,.34)*T.MathUtils.smoothstep(yy,1.16,1.35),elbow=T.MathUtils.smoothstep(ax,.41,.57),head=T.MathUtils.smoothstep(yy,1.49,1.58),leg=1-T.MathUtils.smoothstep(yy,.83,1.02),right=T.MathUtils.smoothstep(xx,-.06,.06),knee=1-T.MathUtils.smoothstep(yy,.42,.59);
 let influences=[[7+side,arm*(1-elbow)],[9+side,arm*elbow],[2,head*(1-arm)],[1,(1-head)*(1-leg)*(1-arm)],[3,leg*(1-right)*(1-knee)*(1-arm)],[4,leg*right*(1-knee)*(1-arm)],[5,leg*(1-right)*knee*(1-arm)],[6,leg*right*knee*(1-arm)]].sort((a,b)=>b[1]-a[1]).slice(0,4);
 let sum=influences.reduce((s,a)=>s+a[1],0)||1;for(let j=0;j<4;j++){idx[i*4+j]=influences[j][0];weights[i*4+j]=influences[j][1]/sum;}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
 if(saree){let colors=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){let y=p.getY(i),xx=p.getX(i),border=(name.startsWith('SAREE')&&(y<.16||Math.abs(Math.sin(xx*83+y*2))>.99));let c=new T.Color(border?0xffd089:0xffffff);if(!border)c.multiplyScalar(.85+.15*Math.sin(y*14+xx*39)**2);c.toArray(colors,3*i);}g.setAttribute('color',new T.BufferAttribute(colors,3));}
 v9WomanGeo.push({g,name,saree});
});
function v9Woman(i){
 let root=group(street),model=group(root),bones=v9WomanBones.map((p,i)=>{let b=new T.Bone();b.name='WomanJoint'+i;return b;});for(let i=0;i<bones.length;i++){const parent=v9WomanParents[i],p=v9WomanBones[i],q=parent<0?[0,0,0]:v9WomanBones[parent];bones[i].position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);(parent<0?model:bones[parent]).add(bones[i]);}
 model.updateMatrixWorld(true);const sk=new T.Skeleton(bones),skin=[0xc98b64,0xb97753,0x9e6040,0xd49b73][i%4],sari=v9WomenPalette[i%7];
 for(const {g,name,saree} of v9WomanGeo){let color=saree?sari:name.includes('JEWEL')?0xd7aa49:name.includes('HAIR')?0x231b1a:name.includes('EYES')?0xeee9dd:skin;
 let mat=new T.MeshStandardMaterial({color,vertexColors:saree,metalness:name.includes('JEWEL')?.58:0,roughness:name.includes('JEWEL')?.4:.85,side:T.DoubleSide});
 let m=new T.SkinnedMesh(g,mat);model.add(m);m.updateMatrixWorld(true);m.bind(sk);m.frustumCulled=false;m.castShadow=true;m.receiveShadow=true;
 }
 for(let side of [-1,1]){const iris=new T.Mesh(new T.SphereGeometry(.009,10,7),new T.MeshStandardMaterial({color:0x3a2521,roughness:.42}));iris.scale.set(1,.83,.35);iris.position.set(side*.0305,.134,.091);bones[2].add(iris);}
 model.scale.setScalar(.91+(i%4)*.025);let a={root,model,bones,v9Woman:true,phase:0};v9WomanPose(a,0,false,false,false);return a;
}
function v9WomanPose(a,dt,moving,fallen,talking){
 a.phase+=dt*(moving?6.8:2.1);let f=moving?Math.sin(a.phase):0,b=a.bones;
 b[3].rotation.x=f*.26;b[4].rotation.x=-f*.26;b[5].rotation.x=Math.max(0,-f)*.23;b[6].rotation.x=Math.max(0,f)*.23;
 b[7].rotation.z=1.40;b[8].rotation.z=-1.40;b[7].rotation.x=-f*.19;b[8].rotation.x=f*.19;b[9].rotation.z=.13;b[10].rotation.z=-.13;
 b[1].rotation.y=f*.045;b[1].rotation.z=Math.sin(a.phase)*.012;b[2].rotation.y=talking?Math.sin(a.phase*1.3)*.13:Math.sin(a.phase*.45)*.043;
 a.model.position.y=moving?Math.abs(f)*.026:Math.sin(a.phase)*.003;
}
// Labrador archive contains three distinct static poses. Use its sitting and standing meshes,
// reconstruct material colours, and rig the standing mesh for a small gait/head motion.
const v9LabMeshes={};v9Assets.labrador.scene.traverse(o=>{if(o.isMesh){let k=o.name.includes('_E_')?'sit':o.name.includes('_C_')?'walk':'lie';v9LabMeshes[k]=o.geometry;}});
function v9LabGeometry(state){const g=v9LabMeshes[state].clone();g.computeBoundingBox();const b=g.boundingBox,center=b.getCenter(new T.Vector3());g.translate(-center.x,-b.min.y,-center.z);g.rotateY(state==='walk'?-2.43:state==='sit'?-1.78:-.87);g.computeBoundingBox();let b2=g.boundingBox,cc=b2.getCenter(new T.Vector3());g.translate(-cc.x,-b2.min.y,-cc.z);g.scale(.78/(b2.max.y-b2.min.y),.78/(b2.max.y-b2.min.y),.78/(b2.max.y-b2.min.y));let p=g.attributes.position,c=new Float32Array(p.count*3),gold=new T.Color(0xd9a34d);for(let i=0;i<p.count;i++)gold.toArray(c,i*3);g.setAttribute('color',new T.BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere();return g;}
const v9LabSit=v9LabGeometry('sit'),v9LabWalk=v9LabGeometry('walk');
function v9Labrador(parent=street){
 const root=group(parent),sit=new T.Mesh(v9LabSit,v9MeshMat()),g=v9LabWalk.clone();g.computeBoundingBox();let box=g.boundingBox,size=box.getSize(new T.Vector3()),p=g.attributes.position,idx=new Uint16Array(p.count*4),w=new Float32Array(p.count*4);
 const joints=[[0,0,0],[0,.53,.32],[-.14,.37,.30],[.14,.37,.30],[-.15,.38,-.32],[.15,.38,-.32]],bones=joints.map((q,i)=>{let b=new T.Bone();b.position.set(...q);if(i)b.name='LabJoint'+i;return b;});
 for(let i=1;i<bones.length;i++)bones[0].add(bones[i]);
 for(let i=0;i<p.count;i++){let xx=p.getX(i),y=p.getY(i),z=p.getZ(i),leg=(1-T.MathUtils.smoothstep(y,.25,.43)),head=T.MathUtils.smoothstep(z,.23,.39)*T.MathUtils.smoothstep(y,.42,.59),n=(z>0?2:4)+(xx>0?1:0);idx[i*4]=0;idx[i*4+1]=1;idx[i*4+2]=n;w[i*4]=Math.max(0,1-head-leg);w[i*4+1]=head;w[i*4+2]=leg;let sum=w[i*4]+w[i*4+1]+w[i*4+2]||1;for(let j=0;j<4;j++)w[i*4+j]/=sum;}
 g.setAttribute('skinIndex',new T.BufferAttribute(idx,4));g.setAttribute('skinWeight',new T.BufferAttribute(w,4));let walk=new T.SkinnedMesh(g,v9MeshMat());walk.add(bones[0]);root.add(sit,walk);walk.updateMatrixWorld(true);walk.bind(new T.Skeleton(bones));walk.visible=false;walk.frustumCulled=false;for(let m of [sit,walk]){m.castShadow=true;m.receiveShadow=true;}return {root,sit,walk,bones,key:'labrador',phase:0,state:'rest'};
}
function v9LabPose(a,state,dt){a.phase+=dt*(state==='walk'?9:4);a.sit.visible=state==='rest'||state==='idle';a.walk.visible=!a.sit.visible;let f=state==='walk'?Math.sin(a.phase)*.36:0;a.bones[2].rotation.x=f;a.bones[3].rotation.x=-f;a.bones[4].rotation.x=-f;a.bones[5].rotation.x=f;a.bones[1].rotation.x=state==='bark'?Math.sin(a.phase*3)*.15:Math.sin(a.phase)*.025;a.walk.position.y=state==='walk'?Math.abs(f)*.025:0;a.state=state;}
// Reuse original sandbox animals for interaction locations, no playable mode.
const v9Animals=[],v9DogColors=[0xb37340,0x80502f,0xd6ac72,0x744a38,0xc79450,0xb6a392,0x7f6352];
const v9RestRegions=[];
function v9Safe(u,v,r=.2){if(clearAt(u,v,r,null))return [u,v];for(let radius of [1,2,3,5,7,10])for(let i=0;i<16;i++){let a=i*PI/8,x=u+Math.sin(a)*radius,z=v+Math.cos(a)*radius;if(clearAt(x,z,r,null))return [x,z];}return [u,v];}
function v9AddAnimal(key,u,v,index,range,region,old=null){let [a,b]=v9Safe(u,v),height=key==='basenji'?.70+index%3*.035:key==='cat'?.39:key==='hen'?.37:key==='rooster'?.49:.17;
 const color=key==='basenji'?v9DogColors[index%7]:key==='cat'?[0x9f6e3c,0x6a6a6c,0xd3aa7a][index%3]:key==='hen'?[0xa97746,0xd4b98f][index%2]:key==='rooster'?0xbb6c35:0xe5bb63;
 const rig=v9Rigged(key==='chick'?'hen':key,height,color);let source=old||{name:key==='basenji'?'Dog':key==='cat'?'Cat':key==='hen'?'Hen':key==='rooster'?'Rooster':'Chick',alarm:-100,feather:key==='hen'||key==='rooster'||key==='chick',root:rig.root};
 if(old){old.v9Managed=true;old.parts.length=0;old.root.position.set(a,.01,b);}
 const p=rig.root.position;p.set(a,ridgeHeight(a,b)+.014,b);rig.root.rotation.y=index*1.47;
 const n={key,actor:rig,source,old,u:a,v:b,home:[a,b],goal:[a,b],range,region,index,wait:1.7+index%5*1.35,rest:index%3===0,move:false,cycles:0};v9Animals.push(n);
 if(!old)action(()=>p.x,()=>p.z,1.5,key==='basenji'?'Pet • Dog':key==='cat'?'Pet • Cat':'Observe animal',()=>{v9Call(source,.55);n.wait=2;message(source.name+' • Village NPC');});
 return n;
}
let petIdx=0,dogs=0;
for(const a of v9Pack){if(a.name==='Dog'){if(Math.abs(a.h-HX)<10){a.v9Managed=true;a.parts.length=0;continue;}v9AddAnimal('basenji',a.h,a.k,dogs++,7,'Village',a);}
 else if(['Cat','Hen','Rooster','Chick'].includes(a.name)){v9AddAnimal(a.name.toLowerCase(),a.h,a.k,petIdx++,a.name==='Cat'?7:a.name==='Chick'?1.4:2.3,a.h>60?'Home lane':'Animal yard',a);}}
for(const [u,v,range,region] of [[-31,-47,9,'Lanes'],[45,13,8,'School / chowk'],[-44,-58,8,'Temple'],[135,-25,15,'Farm'],[158,-36,13,'Orchard'],[hillRoad[Math.floor(hillRoad.length*.35)][0],hillRoad[Math.floor(hillRoad.length*.35)][1],10,'Mountain road'],[hillRoad[Math.floor(hillRoad.length*.77)][0],hillRoad[Math.floor(hillRoad.length*.77)][1],8,'Mountain summit'],[0,112,9,'Village gate'],[78,-14,6,'Home lane']])v9AddAnimal('basenji',u,v,dogs++,range,region);
v9AddAnimal('cat',-6,-7,petIdx++,7,'Market');v9AddAnimal('cat',139,-24,petIdx++,8,'Farm');
// Woman NPCs occupy pedestrian routes already used by the original crowd, plus three new routes.
for(const p of folk.filter(p=>p.female&&p!==anjali&&!p.mintReplacement&&!p.cartVendor).filter((p,i)=>i%3===0).slice(0,6))p.v9Woman=true;
for(const [u,v,gu,gv,name] of [[9.4,-14.7,20,-14.7,'Savita'],[-27,-50,-15,-50,'Sunita'],[57,-13,46,-13,'Lata']]){
 let a=v9Safe(u,v,.27),b=v9Safe(gu,gv,.27);for(let radius of [0,1.1,2.2,3.3,4.4]){let best=null;for(let j=0;j<12;j++){let q=[u+radius*Math.cos(j*PI/6),v+radius*Math.sin(j*PI/6)],r=[gu+q[0]-u,gv+q[1]-v];if(clearAt(...q,.28,null)&&clearAt(...r,.28,null)&&!folk.some(p=>Math.hypot(p.root.position.x-q[0],p.root.position.z-q[1])<1.35)){best=[q,r];break;}}if(best){[a,b]=best;break;}}person(a[0],a[1],Math.atan2(b[0]-a[0],b[1]-a[1]),b[0],b[1],'नमस्ते! आज गाँव में फिर से रौनक है।');const p=folk.at(-1);p.female=true;p.sari=true;p.v9Woman=true;p.name=name;
}
// Guard dog uses the same supplied Labrador in world and house interior (one behaviour state).
const v9Guard=v9Labrador(),v9GuardHome=[HX+1.30,HZ-.82],v9GuardGate=[HX+1.30,HZ+1.8],v9GateTrigger=[HX+1.25,HZ+1.2];
const v9GuardSource={name:'Dog',alarm:-100,root:v9Guard.root},v9GuardSM={state:'rest',time:0,visits:0,cooldown:0,inside:null,trigger:false};
v9Guard.root.position.set(v9GuardHome[0],ridgeHeight(...v9GuardHome)+.69,v9GuardHome[1]);v9Guard.root.rotation.y=0;
let oldHomeDog=v9Pack.find(a=>a.name==='Dog'&&Math.abs(a.h-HX)<10);if(oldHomeDog){oldHomeDog.root.position.copy(v9Guard.root.position);oldHomeDog.targetAction.label=()=> 'Pet • Home dog';}
function v9GuardBark(){v9GuardSource.alarm=life-2;v9Call(v9GuardSource,.8).catch(()=>{});v11DogReaction(v9Guard.root.position.x,v9Guard.root.position.z);}
function v9GuardMove(goal,dt,speed){let p=v9Guard.root.position,dx=goal[0]-p.x,dz=goal[1]-p.z,d=Math.hypot(dx,dz);if(d<.065){p.x=goal[0];p.z=goal[1];p.y=ridgeHeight(p.x,p.z)+.025+.68*(1-T.MathUtils.clamp((p.z-HZ)/1.29,0,1));return true;}let step=Math.min(d,dt*speed);p.x+=dx/d*step;p.z+=dz/d*step;p.y=ridgeHeight(p.x,p.z)+.025+.68*(1-T.MathUtils.clamp((p.z-HZ)/1.29,0,1));let a=Math.atan2(dx,dz);v9Guard.root.rotation.y+=Math.atan2(Math.sin(a-v9Guard.root.rotation.y),Math.cos(a-v9Guard.root.rotation.y))*Math.min(1,dt*7);return d<.075;}
function v9GuardTick(dt,force=false){
 let s=v9GuardSM,p=v9Guard.root.position;s.time+=dt;s.cooldown=Math.max(0,s.cooldown-dt);
 let [u,v]=v9GateTrigger,player=!flight&&!inside&&Math.hypot(x-u,z-v)<3.1,npc=[...folk,...mintPeople].some(n=>n!==anjali&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(n.root.position.x-u,n.root.position.z-v)<2.6),near=force||player||npc;
 if(s.state==='rest'&&near&&!s.cooldown&&(!s.trigger||force)){s.state='bark';s.time=0;s.visits++;v9GuardBark();}
 else if(s.state==='bark'&&s.time>1.3){s.state='out';s.time=0;}
 else if(s.state==='out'&&v9GuardMove(v9GuardGate,dt,1.25)){s.state='watch';s.time=0;}
 else if(s.state==='watch'&&s.time>3.4){s.state='return';s.time=0;}
 else if(s.state==='return'&&v9GuardMove(v9GuardHome,dt,1.08)){s.state='rest';s.time=0;s.cooldown=8;v9Guard.root.rotation.y=0;}
 s.trigger=near;
 // Use the real gate and steps. Keep the house visit animation authoritative when active.
 if(visit<0){let target=['out','watch','return'].includes(s.state)?1.57:0;gate.rotation.y+=(target-gate.rotation.y)*Math.min(1,dt*5);}
 v9Animate(v9Guard,s.state==='rest'?'rest':s.state==='bark'||s.state==='watch'?'bark':'walk',dt);
 if(oldHomeDog)oldHomeDog.root.position.copy(p);v9Guard.root.visible=!inside;
}
function v9IndoorTick(dt){if(!v9GuardSM.inside){v9GuardSM.inside=v9Labrador(hall);v9GuardSM.inside.root.position.set(.90,.015,4.62);v9GuardSM.inside.root.rotation.y=.20;}v9GuardTick(dt);let a=v9GuardSM.inside;a.root.visible=true;v9Animate(a,'rest',dt);}
let v9CrowStart=-100;
function v9AnimalTick(dt){
 for(const n of v9Animals){if(n.kh28Defeated)continue;const a=n.actor,p=a.root.position,dist=Math.hypot(p.x-(flight?camera.position.x:x),p.z-(flight?camera.position.z:z));a.root.visible=flight?kh21NearAerial(p.x,p.y,p.z,63):dist<73;
 n.wait-=dt;let dx=n.goal[0]-p.x,dz=n.goal[1]-p.z,d=Math.hypot(dx,dz);
 if(n.wait<=0){n.cycles++;n.rest=!n.rest;if(!n.rest){let valid=null;for(let k=0;k<24;k++){let ang=(n.cycles*2.369+n.index*1.31+k*2.399),r=n.range*(.32+.57*((k*7+n.index*3)%13)/13),u=n.home[0]+Math.sin(ang)*r,v=n.home[1]+Math.cos(ang)*r;if(clearAt(u,v,.17,null)&&[.25,.5,.75].every(t=>clearAt(p.x+(u-p.x)*t,p.z+(v-p.z)*t,.16,null))){valid=[u,v];break;}}n.goal=valid||n.home;n.wait=5+n.range*.6;}
 else n.wait=3.5+n.index%5*1.4;}
 let state=n.rest?(n.key==='basenji'?'rest':n.key==='hen'||n.key==='rooster'||n.key==='chick'?'eat':'idle'):'walk';
 dx=n.goal[0]-p.x;dz=n.goal[1]-p.z;d=Math.hypot(dx,dz);if(!n.rest&&d>.12){let speed=n.key==='basenji'?.95:n.key==='cat'?.60:.29,step=Math.min(d,dt*speed),u=p.x+dx/d*step,v=p.z+dz/d*step;let angle=Math.atan2(dx,dz);a.root.rotation.y+=Math.atan2(Math.sin(angle-a.root.rotation.y),Math.cos(angle-a.root.rotation.y))*Math.min(1,dt*6);
 if(clearAt(u,v,.15,null)){p.x=u;p.z=v;p.y=ridgeHeight(u,v)+.014;n.move=true;}else {n.wait=0;state='idle';n.move=false;}}
 else{if(!n.rest){n.wait=0;state='idle';}n.move=false;}
 if(n.old){n.old.root.position.copy(p);n.old.root.rotation.y=a.root.rotation.y;}
 if(a.root.visible)v9Animate(a,state,dt);else a.state=state;
 if(n.key==='basenji'&&dist<4&&life-n.source.alarm>38&&villageSounds.bus){v9Call(n.source,.32).catch(()=>{});v11DogReaction(p.x,p.z);}
 if(n.key==='rooster'&&hour===0&&dist<18&&life-v9CrowStart>65&&villageSounds.bus){v9Call(n.source,.55).catch(()=>{});v9CrowStart=life;}
 }
 v9GuardTick(dt);
}
// Every existing power pole has a physical street lamp. All poles are instanced to keep draw calls low.
const v9Lamps=[],v9LampBulbs=new T.InstancedMesh(new T.BoxGeometry(.32,.085,.24),new T.MeshBasicMaterial({color:0xfff1bb}),villagePower.lamps.length);
const v9LampArms=new T.InstancedMesh(new T.BoxGeometry(.075,.075,1.16),new T.MeshStandardMaterial({color:0x4b5152,roughness:.76}),villagePower.lamps.length),v9LampCases=new T.InstancedMesh(new T.BoxGeometry(.35,.11,.26),new T.MeshStandardMaterial({color:0x515758,roughness:.69}),villagePower.lamps.length);
const v9Matrix=new T.Matrix4(),v9Rot=new T.Quaternion(),v9Scale=new T.Vector3(1,1,1),v9Axis=new T.Vector3(0,1,0);
for(const q of villagePower.lamps){let sin=Math.sin(q.a),cos=Math.cos(q.a),y=q.y+q.h-1.72,arm=new T.Vector3(q.x+sin*.58,y,q.z+cos*.58),lamp=new T.Vector3(q.x+sin*1.16,y-.12,q.z+cos*1.16);v9Rot.setFromAxisAngle(v9Axis,q.a);v9LampArms.setMatrixAt(q.id,v9Matrix.compose(arm,v9Rot,v9Scale));v9LampCases.setMatrixAt(q.id,v9Matrix.compose(lamp.clone().add(new T.Vector3(0,.07,0)),v9Rot,v9Scale));v9LampBulbs.setMatrixAt(q.id,v9Matrix.compose(lamp,v9Rot,v9Scale));v9Lamps.push({p:lamp,mountain:q.y>3});}
street.add(v9LampArms,v9LampCases,v9LampBulbs);v9LampBulbs.frustumCulled=false;v9LampArms.frustumCulled=false;v9LampCases.frustumCulled=false;
// Actual pooled illumination for dynamic objects, separate from the full-map road illumination.
const v9PointPool=Array.from({length:6},()=>{const l=new T.PointLight(0xffdb9a,0,12,1.65);street.add(l);return l;});
const v9BoatLamp=new T.Mesh(new T.SphereGeometry(.105,12,8),new T.MeshBasicMaterial({color:0x8a8170}));if(v9Boat){v9BoatLamp.position.set(0,.87,1.78);v9Boat.add(v9BoatLamp);rod3(v9Boat,0x544a36,0,.52,1.78,0,.78,1.78,.024);}
const v9HeadMat=new T.MeshBasicMaterial({color:0xfff5dd}),v9TailMat=new T.MeshBasicMaterial({color:0xff3830}),v9LightOff=new T.MeshStandardMaterial({color:0x747f85,roughness:.4}),v9RedOff=new T.MeshStandardMaterial({color:0x6c2020,roughness:.6});
const v9Vehicles=[];
function v9VehicleLights(model,spec,active=()=>true){let o={model,spec,active,head:[],tail:[],root:group(model)};
 const [w,y,f,ry,r,sz,range]=spec;
 for(let side of (w?[1,-1]:[0])){let h=mesh(o.root,new T.SphereGeometry(1,12,8),v9LightOff,side*w,y,f);h.scale.set(sz,sz*.65,sz*.37);let b=mesh(o.root,new T.SphereGeometry(1,10,7),v9RedOff,side*w,ry,r);b.scale.set(sz*.8,sz*.61,sz*.35);o.head.push(h);o.tail.push(b);}
 v9Vehicles.push(o);return o;
}
for(const b of rides){let s=b.cycle?[0,1.01,.435,.74,-.80,.053,10]:b.scoot?[0,1.12,.548,.66,-1.027,.12,15]:[0,1.11,.86,.68,-.92,.115,18];v9VehicleLights(b.model,s,()=>b===mounted);}
for(const p of parkedAutoFleet)v9VehicleLights(p.model,[.36,.75,1.33,.60,-1.42,.10,18],()=>p.f.active||p.f.manual||controlled?.vehicle?.f===p.f);
v9VehicleLights(autoLifeModel,[.36,.74,1.34,.67,-1.43,.10,18]);v9VehicleLights(busLife.model,[.83,.85,4.005,.85,-4.005,.16,28]);v9VehicleLights(cargoModel,[.70,.99,2.37,.75,-2.55,.15,26]);v9VehicleLights(gar,[.78,.88,2.95,.71,-2.95,.13,23]);
v9VehicleLights(transportModel.root,[.47,1.0,1.75,.7,-1.46,.12,21]);v9VehicleLights(fieldModel.root,[.47,1.0,1.75,.7,-1.46,.12,21]);
if(transportModel.trailer)v9VehicleLights(transportModel.trailer,[.75,.65,0,.54,-3.95,.085,0],()=>true);
const v9TmpPos=new T.Vector3(),v9TmpDir=new T.Vector3(),v9Quat=new T.Quaternion();let v9Night=0,v9LitVehicles=0;
function v9LightingTick(){
 v9Night=hour===3?1:hour===2?.65:0;atmosphere.v9Lighting.value=v9Night;v9LampBulbs.material.color.setHex(v9Night?0xfff2c2:0xa0a7a4);v9BoatLamp.material.color.setHex(v9Night?0xffedb7:0x8a8170);
 let pos=flight?camera.position:new T.Vector3(x,ridgeHeight(x,z)+1,z),nearest=v9Lamps.map(q=>({q,d:q.p.distanceToSquared(pos)})).sort((a,b)=>a.d-b.d);
 for(let i=0;i<v9PointPool.length;i++){let light=v9PointPool[i],q=nearest[i];light.position.copy(q.q.p);light.intensity=v9Night&&q.d<600?36*v9Night:0;}
 const beams=[];v9LitVehicles=0;
 for(let o of v9Vehicles){let active=!!v9Night&&o.active();for(let m of o.head)m.material=active&&o.spec[6]?v9HeadMat:v9LightOff;for(let m of o.tail)m.material=active?v9TailMat:v9RedOff;if(!active)continue;v9LitVehicles++;
 let model=o.model;model.updateMatrixWorld(true);v9TmpPos.set(0,o.spec[1],o.spec[2]);model.localToWorld(v9TmpPos);model.getWorldQuaternion(v9Quat);v9TmpDir.set(0,-.13,1).applyQuaternion(v9Quat).normalize();if(o.spec[6])beams.push({p:v9TmpPos.clone(),dir:v9TmpDir.clone(),r:o.spec[6],d:v9TmpPos.distanceToSquared(pos)});}
 beams.sort((a,b)=>a.d-b.d);if(v9Night&&beams[0]&&beams[0].d<210){const b=beams[0],l=v9PointPool.at(-1);l.position.copy(b.p).addScaledVector(b.dir,2.8);l.color.setHex(0xfff3d7);l.intensity=18*v9Night;}else v9PointPool.at(-1).color.setHex(0xffdb9a);
 for(let i=0;i<8;i++){let p=atmosphere.v9BeamPos.value[i],d=atmosphere.v9BeamDir.value[i],b=beams[i];if(b){p.set(b.p.x,b.p.y,b.p.z,b.r);d.set(b.dir.x,b.dir.y,b.dir.z,1.0);}else{p.set(0,0,0,0);d.set(0,0,1,0);}}
}
function v9Tick(dt){v9AnimalTick(dt);v9LightingTick();}
v9LightingTick();
window.v9Test={state(){return {assets:Object.entries(v9Assets).map(([id,a])=>({id,clips:a.animations.map(c=>c.name)})),women:folk.filter(p=>p.v9Woman).length,womenVisible:[...khNPCs.values()].filter(a=>a.v9Woman&&a.root.visible).length,poles:v9Lamps.length,mountainLamps:v9Lamps.filter(q=>q.mountain).length,night:v9Night,vehicles:v9Vehicles.length,litVehicles:v9LitVehicles,beamCount:atmosphere.v9BeamPos.value.filter(q=>q.w>0).length,guard:{state:v9GuardSM.state,visits:v9GuardSM.visits,position:v9Guard.root.position.toArray(),inside:!!v9GuardSM.inside},animals:v9Animals.map(n=>({key:n.key,region:n.region,pos:n.actor.root.position.toArray(),state:n.actor.state,clip:n.actor.clip?.name,bounds:n.actor.rawBounds,visible:n.actor.root.visible,sit:n.key==='basenji'?n.actor.model.children.length&&(()=>{let v=0;n.actor.model.traverse(o=>{if(o.morphTargetInfluences?.length)v=o.morphTargetInfluences[0]});return v})():0})),animalControlActions:actions.filter(a=>typeof a.label==='function'&&String(a.label()).startsWith('Play •')).length};},time(h){autoClock=false;gameMinutes=[420,780,1080,1320][h];setClock(h);v9LightingTick();return this.state();},step(secs){for(let i=0;i<secs*10;i++){life+=.1;v9AnimalTick(.1);}return this.state();},guard(secs){for(let i=0;i<secs*10;i++){life+=.1;v9GuardTick(.1,true);}return this.state().guard;},pet(){let a=v9Pack.find(a=>a.name==='Dog');a.targetAction.fn();return {controlled:controlled?.name||null,label:a.targetAction.label()};},go(key,region){let n=v9Animals.find(n=>n.key===key&&(!region||n.region===region));if(!n)return null;let p=n.actor.root.position;let [u,v]=v9Safe(p.x+2.1,p.z+2.1,.3);x=u;z=v;yaw=Math.atan2(u-p.x,v-p.z);pitch=-.4;thirdPerson=false;v9Tick(.05);return p.toArray();},inside(){indoors(true);v9IndoorTick(.1);return this.state().guard;}};

// V10: localized user-supplied audio, guard visibility correction, and lightweight windblown litter.
// Audio files are embedded in this standalone HTML; no downloads or internet are required in play.
const v10AudioData={tea:window.KHAssets["audio/tea-seller"],impact:window.KHAssets["audio/pedestrian-impact"]},v10AudioBuffers={},v10AudioJobs={};
const v10Stats={teaPlays:0,impactPlays:0,impactEvents:0,litterContacts:0,litterSounds:0};
let v10TeaSource=null,v10TeaGain=null,v10TeaPan=null,v10TeaPending=false,v10TeaNext=-1,v10ImpactSource=null,v10ImpactPending=false,v10ImpactNext=-1;
function v10Decode(kind){
 if(v10AudioBuffers[kind])return Promise.resolve(v10AudioBuffers[kind]);
 if(v10AudioJobs[kind])return v10AudioJobs[kind];
 const ctx=villageSounds.wake();if(!ctx)return Promise.resolve(null);
 const bytes=Uint8Array.from(atob(v10AudioData[kind]),c=>c.charCodeAt(0)).buffer;
 return v10AudioJobs[kind]=ctx.decodeAudioData(bytes).then(buf=>{v10AudioBuffers[kind]=buf;return buf;}).catch(e=>{console.warn('V10 audio decode',kind,e);delete v10AudioJobs[kind];return null;});
}
function v10AudioPan(u,v){return T.MathUtils.clamp(((u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw))/9,-.9,.9);}
function v10TeaDist(){const p=teaSeller.root.position;return Math.hypot(p.x-x,p.z-z);}
function v10TeaAllowed(){return !flight&&!inside&&!mapOpen&&!settings.open&&!teaSeller.v8Fallen&&!teaSeller.khRainHidden&&v10TeaDist()<13.5&&villageSounds.audible;}
function v10StopTea(){if(v10TeaSource){const old=v10TeaSource;v10TeaSource=null;try{old.stop()}catch{}}}
function v10StopAudio(){v10StopTea();if(v10ImpactSource){const old=v10ImpactSource;v10ImpactSource=null;try{old.stop()}catch{}}}
async function v10PlayTea(force=false){
 if(v10TeaSource||v10TeaPending||!v10TeaAllowed()||(!force&&life<v10TeaNext))return false;
 v10TeaPending=true;const buffer=await v10Decode('tea');v10TeaPending=false;if(!buffer||!v10TeaAllowed()||v10TeaSource)return false;
 const ctx=villageSounds.wake(),src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner(),p=teaSeller.root.position;
 src.buffer=buffer;g.gain.value=.93*T.MathUtils.clamp(1-v10TeaDist()/15,.0,1);pan.pan.value=v10AudioPan(p.x,p.z);
 src.connect(g).connect(pan).connect(villageSounds.bus);v10TeaSource=src;v10TeaGain=g;v10TeaPan=pan;
 src.onended=()=>{if(v10TeaSource===src)v10TeaSource=null};src.start();v10TeaNext=life+Math.max(19,buffer.duration+9);v10Stats.teaPlays++;return true;
}
function v10TeaTick(){
 if(!v10TeaAllowed()){v10StopTea();return;}
 if(v10TeaSource){const d=v10TeaDist(),p=teaSeller.root.position,ctx=v10TeaGain.context;v10TeaGain.gain.setTargetAtTime(.93*T.MathUtils.clamp(1-d/15,0,1),ctx.currentTime,.14);v10TeaPan.pan.setTargetAtTime(v10AudioPan(p.x,p.z),ctx.currentTime,.16);return;}
 if(life>=v10TeaNext)v10PlayTea();
}
async function v10ImpactVoice(px,pz){
 v10Stats.impactEvents++;if(v10ImpactSource||v10ImpactPending||life<v10ImpactNext||!villageSounds.audible||inside||mapOpen||settings.open)return false;
 v10ImpactNext=life+3.4;v10ImpactPending=true;const buffer=await v10Decode('impact');v10ImpactPending=false;
 if(!buffer||!villageSounds.audible||inside||mapOpen||settings.open||v10ImpactSource)return false;
 const ctx=villageSounds.wake(),src=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();src.buffer=buffer;g.gain.value=.86;p.pan.value=v10AudioPan(px,pz)*.5;src.connect(g).connect(p).connect(villageSounds.bus);v10ImpactSource=src;src.onended=()=>{if(v10ImpactSource===src)v10ImpactSource=null};src.start();v10Stats.impactPlays++;return true;
}
// Three actual 3D debris shapes: crumpled wrapper, folded dry leaf, and thin aluminum can.
function v10FoldedGeometry(points,indices,colors){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));g.setIndex(indices);g.setAttribute('color',new T.Float32BufferAttribute(colors.flatMap(c=>new T.Color(c).toArray()),3));g.computeVertexNormals();g.computeBoundingSphere();return g;}
const v10WrapperGeo=v10FoldedGeometry([[-.10,0,-.066],[0,.015,-.075],[.10,-.001,-.062],[-.085,.002,.065],[0,-.008,.072],[.098,.011,.061],[-.038,.024,.008],[.042,.017,-.008]],[0,1,6,0,6,3,1,2,7,1,7,6,2,5,7,3,6,4,4,6,7,4,7,5],[0xb0b0b0,0xffffff,0xeeeeee,0xffffff,0xdadada,0xffffff,0xf2e9dc,0xffffff]);
const v10LeafGeo=v10FoldedGeometry([[0,.01,-.125],[-.062,0,-.033],[-.057,.004,.035],[0,0,.115],[.054,.002,.043],[.057,.005,-.035],[0,.019,0]],[0,1,6,1,2,6,2,3,6,3,4,6,4,5,6,5,0,6],[0xc0aa76,0x968d50,0xb49c5b,0xd1b98b,0xbb9e6a,0xe1c18d,0xffffff]);
const v10CanGeo=new T.CylinderGeometry(.049,.047,.123,12,3,false);{const a=v10CanGeo.attributes.position,c=[];for(let i=0;i<a.count;i++){const h=Math.abs(a.getY(i));new T.Color(h>.049?0xeeeeee:0xbfbfbf).toArray(c,c.length);}v10CanGeo.setAttribute('color',new T.Float32BufferAttribute(c,3));v10CanGeo.rotateZ(Math.PI/2);}
const v10LitterTypes=[{name:'wrapper',geo:v10WrapperGeo,count:14,colors:[0xd0bf50,0x3f79ab,0xe9ded4,0xae4d37,0x9baf5d],rough:.57,metal:.02},{name:'leaf',geo:v10LeafGeo,count:16,colors:[0x9a6b35,0xb58a4c,0x8f652b,0xb7a257,0x706329],rough:.94,metal:0},{name:'can',geo:v10CanGeo,count:8,colors:[0xa94c40,0x8399a3,0x629986,0xbdc1c4,0xd8a749],rough:.43,metal:.58}];
const v10Litter=[],v10Dummy=new T.Object3D(),v10LitterAnchor=new T.Vector2(Infinity,Infinity);let v10LitterRoads=[],v10LitterClock=0,v10LitterGust=0,v10LitterAudioNext=-1,v10Noise=null;
for(let k=0;k<v10LitterTypes.length;k++){const d=v10LitterTypes[k],m=new T.InstancedMesh(d.geo,new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,side:T.DoubleSide,roughness:d.rough,metalness:d.metal}),d.count);
 m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;street.add(m);d.mesh=m;
 for(let i=0;i<d.count;i++){m.setColorAt(i,new T.Color(d.colors[(i*3+k)%d.colors.length]));v10Litter.push({type:k,i,mesh:m,x:0,z:0,h:0,vx:0,vz:0,roll:i*1.1,angle:i*2.399,scale:.75+(i%5)*.10,seed:(i+1)*2.399+k*3.1,active:false,contact:-1,check:0,age:0});}
}
function v10LitterCandidates(){
 v10LitterRoads=[];for(let [w,pts] of [...trails,[5.4,hillRoad]])for(let i=0;i<pts.length;i+=3){let [u,v]=pts[i],dist=Math.hypot(u-x,v-z);if(dist>3&&dist<38){let [a,b]=pts[Math.min(pts.length-1,i+1)];let dx=a-u,dz=b-v,len=Math.hypot(dx,dz)||1;v10LitterRoads.push({u,v,w,nx:-dz/len,nz:dx/len});}}
}
function v10LitterSpawn(p){
 const rnd=Math.random;for(let j=0;j<25;j++){let q=v10LitterRoads[Math.floor(rnd()*v10LitterRoads.length)],a,b;
  if(q){let d=(rnd()<.5?-1:1)*(q.w*.5*(.45+rnd()*.65));a=q.u+q.nx*d;b=q.v+q.nz*d;}
  else{let angle=rnd()*Math.PI*2,r=4+rnd()*24;a=x+Math.cos(angle)*r;b=z+Math.sin(angle)*r;}
  if(Math.hypot(a-x,b-z)<2.5||!clearAt(a,b,.07,null))continue;
  if(v10Litter.some(o=>o!==p&&o.active&&Math.hypot(o.x-a,o.z-b)<.46))continue;
  p.x=a;p.z=b;p.h=0;p.vx=p.vz=0;p.active=true;p.age=0;p.contact=-1;p.check=.13+rnd()*.25;return true;
 }
 p.active=false;return false;
}
function v10LitterRustle(p,strong=false){
 if(!villageSounds.audible||inside||mapOpen||settings.open||flight||life<v10LitterAudioNext)return;
 const d=Math.hypot(p.x-x,p.z-z);if(d>(strong?10:6))return;
 const ctx=villageSounds.wake();if(!ctx||ctx.state!=='running')return;
 v10LitterAudioNext=life+(strong?.42:.85)+Math.random()*.55;const t=ctx.currentTime+.01,volume=(strong?.18:.10)*Math.max(.10,1-d/12);
 const pan=ctx.createStereoPanner();pan.pan.value=v10AudioPan(p.x,p.z);pan.connect(villageSounds.bus);const g=ctx.createGain();g.connect(pan);
 if(!v10Noise){v10Noise=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.44),ctx.sampleRate);let a=v10Noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
 if(p.type===2){g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+.27);
  for(let [f,v] of [[735,.6],[1420,.38],[2410,.20]]){let o=ctx.createOscillator(),a=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.79,t+.1);a.gain.value=v;o.connect(a).connect(g);o.start(t);o.stop(t+.28);}
 }else{const b=ctx.createBufferSource(),filter=ctx.createBiquadFilter();b.buffer=v10Noise;filter.type='bandpass';filter.frequency.setValueAtTime(p.type===0?2350:1200,t);filter.frequency.exponentialRampToValueAtTime(p.type===0?1450:680,t+.20);filter.Q.value=.85;
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(volume,t+.025);g.gain.linearRampToValueAtTime(volume*.32,t+.06);g.gain.linearRampToValueAtTime(volume*.72,t+.10);g.gain.exponentialRampToValueAtTime(.0001,t+.29);b.connect(filter).connect(g);b.start(t);b.stop(t+.31);}
 v10Stats.litterSounds++;
}
function v10LitterTick(dt,oldX=x,oldZ=z){
 if(flight){for(const d of v10LitterTypes)d.mesh.visible=false;return;}for(const d of v10LitterTypes)d.mesh.visible=true;
 if(v10LitterAnchor.distanceTo(new T.Vector2(x,z))>15||!Number.isFinite(v10LitterAnchor.x)){v10LitterAnchor.set(x,z);v10LitterCandidates();for(const p of v10Litter)if(!p.active||Math.hypot(p.x-x,p.z-z)>41)v10LitterSpawn(p);}
 v10LitterClock+=dt;let windAngle=.68+Math.sin(life*.043)*.75,gust=.22+.98*Math.pow(Math.max(0,Math.sin(life*.63)),2)+(raining?.27:0),wx=Math.cos(windAngle),wz=Math.sin(windAngle);v10LitterGust=gust;
 const speed=Math.hypot(x-oldX,z-oldZ)/Math.max(dt,.001),moving=speed>.08;
 for(const p of v10Litter){if(!p.active){v10Dummy.position.set(0,-300,0);v10Dummy.scale.setScalar(.0001);v10Dummy.updateMatrix();p.mesh.setMatrixAt(p.i,v10Dummy.matrix);continue;}
  p.age+=dt;let dist=Math.hypot(p.x-x,p.z-z);if(dist>42){v10LitterSpawn(p);continue;}
  const push=(p.type===2?.24:p.type===0?.78:1.05)*gust*(.68+.28*Math.sin(p.seed+life*.9));
  const pull=1-Math.exp(-dt*(p.type===2?2.5:1.8));p.vx+=(wx*push-p.vx)*pull;p.vz+=(wz*push-p.vz)*pull;
  if(moving&&dist<(mounted||controlled?.vehicle?1.15:.62)&&life>p.contact){let ax=p.x-x,az=p.z-z,d=Math.max(.03,Math.hypot(ax,az));p.vx+=ax/d*(.8+Math.min(3,speed*.22));p.vz+=az/d*(.8+Math.min(3,speed*.22));p.contact=life+1.2;v10Stats.litterContacts++;v10LitterRustle(p,true);}
  let a=p.x+p.vx*dt,b=p.z+p.vz*dt;p.check-=dt;if(p.check<=0){p.check=.17+(p.i%3)*.075;if(!clearAt(a,b,.055,null)){p.vx*=-.32;p.vz*=-.32;a=p.x;b=p.z;if(p.type===2)v10LitterRustle(p);}}
  p.x=a;p.z=b;const vel=Math.hypot(p.vx,p.vz),oldH=p.h,target=p.type===2?0:Math.max(0,gust-.57)*(.2+.38*Math.pow(Math.max(0,Math.sin(life*(p.type===0?4.8:3.7)+p.seed)),2))*(raining?.38:1);
  p.h+=(target-p.h)*Math.min(1,dt*6);if(oldH>.07&&p.h<.066&&dist<6)v10LitterRustle(p);
  if(p.type===2){p.roll+=vel*dt/.049;p.angle=Math.atan2(p.vx,p.vz)+Math.PI*.5; if(vel>.32&&Math.sin(p.roll)>.985&&dist<5)v10LitterRustle(p);}
  else{p.roll+=dt*(.75+gust*2.1);p.angle+=dt*(.18+.35*gust)*Math.sin(p.seed);}
  v10Dummy.position.set(p.x,ridgeHeight(p.x,p.z)+(p.type===2?.051:.016)+p.h,p.z);v10Dummy.scale.setScalar(p.scale);
  if(p.type===2)v10Dummy.rotation.set(p.roll,p.angle,0,'YXZ');
  else v10Dummy.rotation.set(Math.sin(p.roll)*(.12+Math.min(1,p.h*3)),p.angle,Math.cos(p.roll*.8)*(.06+Math.min(1,p.h*2.4)),'YXZ');
  v10Dummy.updateMatrix();p.mesh.setMatrixAt(p.i,v10Dummy.matrix);
 }
 for(const d of v10LitterTypes)d.mesh.instanceMatrix.needsUpdate=true;
}
function v10Tick(dt,oldX,oldZ){v10TeaTick();v10LitterTick(dt,oldX,oldZ);}
teaSeller.line='गरम चाय पी लो! अदरक वाली चाय तैयार है।';
// Debug checks exercise the actual gameplay event hooks and audio buffers.
window.v10Test={
 state(){return {tea:{pos:teaSeller.root.position.toArray(),playing:!!v10TeaSource,plays:v10Stats.teaPlays,duration:v10AudioBuffers.tea?.duration||0},impact:{playing:!!v10ImpactSource,events:v10Stats.impactEvents,plays:v10Stats.impactPlays,duration:v10AudioBuffers.impact?.duration||0},guard:{state:v9GuardSM.state,worldVisible:v9Guard.root.visible,worldPos:v9Guard.root.position.toArray(),insideVisible:!!v9GuardSM.inside?.root.visible,insidePos:v9GuardSM.inside?.root.position.toArray(),coat:[...new Set(Array.from(v9LabSit.attributes.color.array).map(x=>x.toFixed(4)))],sitVisible:v9Guard.sit.visible,walkVisible:v9Guard.walk.visible},litter:{count:v10Litter.filter(p=>p.active).length,types:v10LitterTypes.map(d=>d.name),lifted:v10Litter.filter(p=>p.h>.03).length,rolling:v10Litter.filter(p=>p.type===2&&Math.hypot(p.vx,p.vz)>.02).length,contacts:v10Stats.litterContacts,sounds:v10Stats.litterSounds,gust:v10LitterGust},audioAudible:villageSounds.audible};},
 async decode(){await Promise.all([v10Decode('tea'),v10Decode('impact')]);return this.state();},
 async tea(){let p=teaSeller.root.position;let [u,v]=v9Safe(p.x+2.15,p.z+.5,.26);x=u;z=v;v10TeaNext=-1;await v10PlayTea(true);return this.state();},
 async impact(){await v10Decode('impact');return v8Test.driveScenario();},
 step(sec){let before=v10Litter.map(p=>[p.x,p.z]);for(let i=0;i<sec*10;i++){life+=.1;v10LitterTick(.1);}return {...this.state().litter,moved:v10Litter.filter((p,i)=>p.active&&Math.hypot(p.x-before[i][0],p.z-before[i][1])>.05).length}},
 litterClose(){let p=v10Litter.find(p=>p.active&&p.type===0);if(!p)return null;return [p.x,p.z];},
 contact(){let p=v10Litter.find(p=>p.active&&p.type===0);if(!p)return null;x=p.x+.25;z=p.z;v10LitterAudioNext=-1;v10LitterTick(.05,x-.12,z);return this.state().litter;}
};

await stage("KHAKATA / Loading horse and NPC dialogue");
// V11: embedded, original dialogue alternatives to the approved reference clips.
const v11VoiceData={"rom":window.KHAssets["audio/rom"],"chalo":window.KHAssets["audio/chalo"],"wah":window.KHAssets["audio/wah"],"abe":window.KHAssets["audio/abe"],"ayain":window.KHAssets["audio/ayain"],"baigan":window.KHAssets["audio/baigan"],"bhajan":window.KHAssets["audio/bhajan"],"ruko":window.KHAssets["audio/ruko"],"achha":window.KHAssets["audio/achha"],"ammi":window.KHAssets["audio/ammi"],"ohno":window.KHAssets["audio/ohno"],"road":window.KHAssets["audio/road"]},v11Buffers={},v11Decodes={},v11Plays={},v11History=[],v11Cooldown=new Map();
let v11VoiceSource=null,v11VoiceGain=null,v11VoicePan=null,v11Native=null,v11VoiceInfo=null,v11Pending=false,v11VoiceSerial=0,v11NextVoice=0,v11Horns=0,v11HornEvents=[],v11HornNodes=new Set(),v11TalkFinish=null,v11NearNext=-10,v11Stuck=0,v11BhajanNext=0,v11DogNext=0,v11AltVeg=0;
function v11Allowed(){return !flight&&!inside&&!mapOpen&&!settings.open&&villageSounds.audible;}
function v11Decode(key){if(v11Buffers[key])return Promise.resolve(v11Buffers[key]);if(v11Decodes[key])return v11Decodes[key];let ctx=villageSounds.wake(),d=v11VoiceData[key];if(!ctx||!d)return Promise.resolve(null);
 return v11Decodes[key]=ctx.decodeAudioData(Uint8Array.from(atob(d.mp3),l=>l.charCodeAt(0)).buffer).then(b=>v11Buffers[key]=b).catch(e=>{console.warn('Dialogue decode',key,e);return null});}
function v11ClearVoice(){v11VoiceSerial++;v11Pending=false;if(v11VoiceSource){try{v11VoiceSource.stop()}catch{}v11VoiceSource=null}if(v11Native){try{speechSynthesis.cancel()}catch{}v11Native=null}v11VoiceInfo=null;}
function v11Stop(){v11ClearVoice();for(const s of v11HornNodes){try{s.stop()}catch{}}v11HornNodes.clear();}
function v11Record(key,px,pz){v11Plays[key]=(v11Plays[key]||0)+1;v11History.push({key,px,pz,t:life});if(v11History.length>50)v11History.shift();}
async function v11Voice(key,px,pz,range=13,force=false){
 if(!v11Allowed()||!v11VoiceData[key]||Math.hypot(x-px,z-pz)>range||(!force&&(life<v11NextVoice||v11VoiceSource||v11Native||v11Pending||v10ImpactSource||v10ImpactPending||v10TeaSource||vf.audio().playing)))return false;
 if(force)v11ClearVoice();let serial=++v11VoiceSerial;v11Pending=true;let ctx=villageSounds.wake(),d=v11VoiceData[key];let distance=Math.hypot(x-px,z-pz),volume=.85*Math.max(.15,1-distance/range);
 // Prefer device-provided Hindi speech, without cloning the voices of known performers. Fallback recordings are embedded.
 let nativeVoice=key!=='bhajan'&&typeof speechSynthesis!=='undefined'&&speechSynthesis.getVoices().find(a=>/^hi([-_]|$)/i.test(a.lang)&&a.localService);
 if(nativeVoice&&!force){try{let u=new SpeechSynthesisUtterance(d.text);u.voice=nativeVoice;u.lang='hi-IN';u.rate=key==='road'||key==='abe'?1.08:.95;u.pitch=key==='ammi'?1.2:.91;u.volume=volume;v11Native=u;v11VoiceInfo={key,px,pz,range};u.onend=u.onerror=()=>{if(v11Native===u){v11Native=null;v11VoiceInfo=null}};speechSynthesis.speak(u);v11Pending=false;v11NextVoice=life+2.6;v11Record(key,px,pz);return true}catch{v11Native=null;}}
 let b=await v11Decode(key);if(serial!==v11VoiceSerial)return false;v11Pending=false;if(!b||!v11Allowed()||Math.hypot(x-px,z-pz)>range||(!force&&(v10ImpactSource||v10ImpactPending||v10TeaSource||vf.audio().playing)))return false;
 let src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner();src.buffer=b;g.gain.value=volume;pan.pan.value=v10AudioPan(px,pz);src.connect(g).connect(pan).connect(villageSounds.bus);v11VoiceSource=src;v11VoiceGain=g;v11VoicePan=pan;v11VoiceInfo={key,px,pz,range};src.onended=()=>{if(v11VoiceSource===src){v11VoiceSource=null;v11VoiceInfo=null}};src.start();v11NextVoice=life+b.duration+.4;v11Record(key,px,pz);return true;
}
function v11SoundTick(){if(!v11Allowed()){if(v11VoiceSource||v11Native||v11Pending||v11HornNodes.size)v11Stop();return}if(v11VoiceInfo){let {px,pz,range}=v11VoiceInfo,dist=Math.hypot(x-px,z-pz);if(dist>range+1||v10ImpactSource){v11ClearVoice();return}if(v11VoiceSource){let t=villageSounds.wake().currentTime;v11VoiceGain.gain.setTargetAtTime(.85*Math.max(0,1-dist/range),t,.10);v11VoicePan.pan.setTargetAtTime(v10AudioPan(px,pz),t,.1)}}}
function v11Horn(f,spec){if(!v11Allowed())return false;let ctx=villageSounds.wake(),dist=Math.hypot(x-f.u,z-f.v);if(dist>16)return false;let gain=.115*Math.max(.22,1-dist/19),now=ctx.currentTime,pan=ctx.createStereoPanner();pan.pan.value=v10AudioPan(f.u,f.v);pan.connect(villageSounds.bus);
 let freq=spec.kind==='bus'||spec.kind==='truck'?[335,415]:spec.kind==='tractor'?[380,475]:spec.kind==='auto'?[655,835]:[490,605],total=0;
 for(let delay of [0,.31])for(let hz of freq){let a=ctx.createOscillator(),g=ctx.createGain(),lp=ctx.createBiquadFilter(),t=now+delay;a.type='sawtooth';a.frequency.setValueAtTime(hz,t);lp.type='lowpass';lp.frequency.value=hz*3.4;g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(gain,t+.025);g.gain.setValueAtTime(gain*.85,t+.12);g.gain.exponentialRampToValueAtTime(.0001,t+.23);a.connect(lp).connect(g).connect(pan);v11HornNodes.add(a);total++;a.onended=()=>{v11HornNodes.delete(a);a.disconnect();g.disconnect();lp.disconnect();if(!--total)pan.disconnect()};a.start(t);a.stop(t+.24)}
 v11Horns++;v11HornEvents.push({kind:spec.kind,time:life,px:f.u,pz:f.v});if(v11HornEvents.length>35)v11HornEvents.shift();return true;
}
const v11TrafficSpecs=new Map();
function v11Register(f,kind,front,half,enabled=()=>true){v11TrafficSpecs.set(f,{kind,front,half,enabled,blocked:0,nextHorn:0,said:false,was:false,departed:false,prevWait:0});}
v11Register(busLife,'bus',3.96,1.22);v11Register(autoLife,'auto',1.32,.79);v11Register(garbage,'truck',2.15,1.06);v11Register(mountainTractor,'tractor',1.7,.9);v11Register(fieldTractor,'tractor',1.45,.8);
for(const o of parkedAutoFleet)v11Register(o.f,'auto',1.3,.78,()=>o.f.active);
function v11InFront(f,spec){
 if(!spec||!spec.enabled()||flight||inside||mapOpen||settings.open||f.manual||controlled?.vehicle?.f===f||Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))>2.05)return false;
 let dx=x-f.u,dz=z-f.v,front=dx*Math.sin(f.heading)+dz*Math.cos(f.heading),cross=dx*Math.cos(f.heading)-dz*Math.sin(f.heading),pad=mounted||controlled?.vehicle?1.0:.36;
 return front>Math.max(.22,spec.front-.45)&&front<spec.front+3.0+pad&&Math.abs(cross)<spec.half+pad;
}
function v11Blocking(f){return v11InFront(f,v11TrafficSpecs.get(f));}
function v11TrafficSound(dt){
 for(const [f,s] of v11TrafficSpecs){let wait=f.wait||f.runner?.wait||0,scheduled=wait>0.65;
 const blocked=!scheduled&&v11InFront(f,s);
 if(blocked){s.blocked+=dt;if(s.blocked>.35&&life>=s.nextHorn){if(v11Horn(f,s))s.nextHorn=life+4.5}
 if(s.blocked>1.8&&!s.said&&v11Allowed()&&life>=v11NextVoice){s.said=true;v11Voice((v11Horns%3===0)?'abe':'road',f.u,f.v,15).then(ok=>{if(!ok)s.said=false});}
 }else{if(s.blocked>2.2&&v11Horns%5===0&&Math.hypot(f.u-x,f.v-z)<10)v11Voice('wah',f.u,f.v,12);s.blocked=0;s.said=false;}
 if((s.kind==='bus'||s.kind==='auto')&&!f.manual&&s.enabled()){
  if(wait>1.5&&s.prevWait<=1.5){s.departed=false;v11Voice('ruko',f.u,f.v,12);}
  if(wait<=1.1&&s.prevWait>1.1&&!s.departed&&!blocked){s.departed=true;if(s.kind==='bus'&&!window.kh32PlayCue?.('A05',{x:f.u,z:f.v,range:15},1,1.4))v11Voice('chalo',f.u,f.v,14);}
 }s.prevWait=wait;
 }
}
const v11Shops=[];
function v11ShopNpc(site,lx,lz,y,id,customer=false){
 let a=site.a,px=site.x+Math.cos(a)*lx+Math.sin(a)*lz,pz=site.z-Math.sin(a)*lx+Math.cos(a)*lz;person(px,pz,a+(customer?PI:0),null,null,customer?'किराणा खरीद रहा हूँ।':'नमस्ते! क्या चाहिए? चावल, दाल, तेल सब मिलेगा।',true);
 let p=folk.at(-1);p.name=customer?'किराणा ग्राहक':('किराणा दुकानदार '+(id+1));p.cartVendor=true;p.v11Shop=true;p.v11Customer=customer;p.root.position.y=y;p.root.rotation.y=a+(customer?PI:0);p.angle=p.root.rotation.y;
 if(!customer){let q={...site,p,actor:p.root,px,pz};v11Shops.push(q);action(()=>site.x+Math.sin(a)*(site.main?3.25:1.48),()=>site.z+Math.cos(a)*(site.main?3.25:1.48),2.3,'किराणा · Talk',()=>{talkTarget=p;chatEnd=life+3.6;v11Talk(p,false);message(p.name+' • '+p.line);});}
 return p;
}
for(const site of v11MainShops){v11ShopNpc(site,.12,2.10,.31,v11Shops.length);v11ShopNpc(site,-1.65,3.04,.31,v11Shops.length,true);}
for(const site of marketUpdate.shops.filter(q=>q.label.includes('किराणा')||q.label.includes('जनरल')))v11ShopNpc(site,0,.05,.11,v11Shops.length);
function v11Talk(n,repeat){if(!n||n===teaSeller)return;let pos=n.root.position;
 if(repeat){v11Voice('ayain',pos.x,pos.z,9);return;}
 let key=n===veggieSeller?'baigan':n.v11Shop?'rom':n.name.includes('पान')?'rom':n.i%6===2?'wah':'rom';v11Voice(key,pos.x,pos.z,9);v11TalkFinish={n,time:life+3.9};}
function v11DogReaction(px,pz){
 if(life<v11DogNext)return;let n=[...folk,...mintPeople].filter(p=>!p.cartVendor&&!p.khRainHidden&&!p.v8Fallen&&p!==anjali&&Math.hypot(p.root.position.x-px,p.root.position.z-pz)<4.8).sort((a,b)=>a.root.position.distanceToSquared(new T.Vector3(px,a.root.position.y,pz))-b.root.position.distanceToSquared(new T.Vector3(px,b.root.position.y,pz)))[0];if(!n)return;
 v11DogNext=life+25;let p=n.root.position;v11Voice('ammi',p.x,p.z,13);
}
function v11Environment(dt,oldX,oldZ){
 v11SoundTick();v11TrafficSound(dt);
 if(v11TalkFinish&&life>=v11TalkFinish.time){let n=v11TalkFinish.n;v11TalkFinish=null;if(!n.v8Fallen&&!n.khRainHidden&&Math.hypot(x-n.root.position.x,z-n.root.position.z)<4.8)v11Voice('achha',n.root.position.x,n.root.position.z,8);}
 
 if(life>v11BhajanNext){let near=[[-31,-53],[-168,-75]].sort((a,b)=>Math.hypot(a[0]-x,a[1]-z)-Math.hypot(b[0]-x,b[1]-z))[0];if(Math.hypot(x-near[0],z-near[1])<14){v11BhajanNext=life+30;v11Voice('bhajan',...near,18);}}
 let d=v8Driving();if(d&&life>v11NearNext){
 let movement=Math.hypot(x-oldX,z-oldZ),speed=d.speed,stepping=keys.KeyW||keys.KeyS;let near=speed>1.35&&v8Victims().some(p=>!p.v8Fallen&&p.v8DodgeUntil>life&&Math.hypot(p.root.position.x-x,p.root.position.z-z)<2.3+d.front);
 if(stepping&&movement<dt*.10&&speed<.25&&!keys.Space)v11Stuck+=dt;else v11Stuck=0;
 if((near||v11Stuck>2.5)&&!v10ImpactSource&&!v10ImpactPending){v11NearNext=life+9;v11Stuck=0;v11Voice('ohno',x,z,10);}
 }else if(!d)v11Stuck=0;
}
// Replace the old primitives with the supplied, animated GLB. Preserve ride location and controls.
const v11HorseBytes=Uint8Array.from(atob(window.KHAssets["animals/horse"]),l=>l.charCodeAt(0));
const v11HorseAsset=await v9Loader.parseAsync(v11HorseBytes.buffer,'');
const v11HorseModel=v11HorseAsset.scene, v11HorseFit=new T.Group();horse.clear();horse.add(v11HorseFit);v11HorseFit.add(v11HorseModel);horse.userData.vehicleAsset='Horse.glb • kenchoo';
v11HorseModel.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,c=new Float32Array(p.count*3),b=new T.Color(0x774323),dark=new T.Color(0x2b1a13),light=new T.Color(0xaa7146);
 for(let i=0;i<p.count;i++){let y=p.getY(i),z=p.getZ(i),col=o.isSkinnedMesh?b.clone():new T.Color(0x171511);if(o.isSkinnedMesh){col.lerp(light,T.MathUtils.clamp((y-.4)*.25,0,.34));if(y<.17||z<-.47&&y>.65||y>1.67&&z>.25&&z<.97)col.lerp(dark,.84);if(z>1.19)col.lerp(dark,.53);col.multiplyScalar(.91+.09*Math.sin(y*25+z*14)**2)}col.toArray(c,i*3)}
 o.geometry.setAttribute('color',new T.BufferAttribute(c,3));o.material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.82,metalness:0,side:T.DoubleSide});o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
});
const v11HorseMixer=new T.AnimationMixer(v11HorseModel),v11HorseClip=v11HorseAsset.animations[0],v11HorseAction=v11HorseClip&&v11HorseMixer.clipAction(v11HorseClip);
if(v11HorseAction){v11HorseAction.play();v11HorseMixer.update(0);v11HorseAction.paused=true;}
const v11HorseBox=v9Bounds(v11HorseModel),v11HorseSize=v11HorseBox.getSize(new T.Vector3()),v11HorseCenter=v11HorseBox.getCenter(new T.Vector3()),v11HorseScale=1.95/Math.max(.01,v11HorseSize.y);
v11HorseFit.scale.setScalar(v11HorseScale);v11HorseFit.position.set(-v11HorseCenter.x*v11HorseScale,-v11HorseBox.min.y*v11HorseScale,-v11HorseCenter.z*v11HorseScale);
const v11HorseSeat=[0,1.49,-.23];let saddle=group(horse,...v11HorseSeat);ell(saddle,0x4a2c1a,0,-.047,0,.27,.085,.34);box(saddle,0x69412b,0,.022,-.03,.41,.065,.39);for(let q of [-1,1]){rod3(saddle,0x3a251a,q*.20,.02,0,q*.26,-.56,-.025,.019);mesh(saddle,new T.TorusGeometry(.075,.012,6,12),0x544c40,q*.26,-.59,-.025,0,PI/2)}
vehicleGroundShadow(horse,1.15,2.35);
function v11HorseTick(dt){if(!v11HorseAction)return;let speed=controlled?.vehicle?.f===hf?Math.abs(hf.speed||0):0;if(!speed)hf.speed=0;v11HorseAction.paused=speed<.08;v11HorseAction.setEffectiveTimeScale(Math.min(2.5,Math.max(.32,speed*.53)));v11HorseMixer.update(dt);if(speed<.08){v11HorseAction.time=0;v11HorseMixer.update(0);}saddle.position.y=v11HorseSeat[1]+(speed>.08?Math.sin(v11HorseAction.time*PI*2/v11HorseClip.duration)*.035:0);}
window.v11VoiceBusy=()=>!!(v11VoiceSource||v11Native||v11Pending);
window.v11VendorAlt=(count)=>{if(count%3!==0||!v11Allowed()||v11VoiceSource||v11Native||v11Pending||v10TeaSource||v10ImpactSource||life<v11NextVoice)return false;let p=veggieSeller.root.position;v11Voice('baigan',p.x,p.z,16);return true;};
window.v11Test={
 state(){return {shops:v11Shops.map(s=>({label:s.label,main:!!s.main,position:[s.px,s.pz],angle:s.a,actor:s.p.name,full:!!khNPCs.get(s.p),visible:!!khNPCs.get(s.p)?.root.visible})),horse:{asset:horse.userData.vehicleAsset,position:[hf.u,hf.v],clip:v11HorseClip?.name,time:v11HorseAction?.time,paused:v11HorseAction?.paused,scale:v11HorseScale,size:v11HorseSize.toArray(),skinned:v11HorseModel.getObjectsByProperty('isSkinnedMesh',true).length},voices:Object.keys(v11VoiceData),plays:v11Plays,history:v11History,horns:v11Horns,hornEvents:v11HornEvents,traffic:[...v11TrafficSpecs].map(([f,s])=>({kind:s.kind,position:[f.u,f.v],heading:f.heading,blocked:s.blocked,enabled:s.enabled(),wait:f.wait||0}))}},
 async decode(){await Promise.all(Object.keys(v11VoiceData).map(k=>v11Decode(k)));return Object.fromEntries(Object.entries(v11Buffers).map(([k,b])=>[k,b.duration]));},
 async play(key){return v11Voice(key,x,z,13,true)}, 
 async block(kind='auto'){let [f,s]=[...v11TrafficSpecs].find(([f,s])=>s.kind===kind&&s.enabled());f.wait=0;let a=f.heading,ox=x,oz=z;x=f.u+Math.sin(a)*(s.front+.9);z=f.v+Math.cos(a)*(s.front+.9);let b=v11Blocking(f),pre=[f.u,f.v];f.step(.1);let stopped=f.speed===0&&f.u===pre[0]&&f.v===pre[1];v11NextVoice=-1;for(let i=0;i<23;i++){life+=.1;v11TrafficSound(.1)}await new Promise(r=>setTimeout(r,180));let during={blocked:b,stopped,horns:v11Horns,voice:v11VoiceInfo?.key,seconds:s.blocked};x=f.u+Math.sin(a)*(s.front+.9)+Math.cos(a)*4;z=f.v+Math.cos(a)*(s.front+.9)-Math.sin(a)*4;v11TrafficSound(.1);let clear=!v11Blocking(f);let before=[f.u,f.v];f.step(.1);return {...during,clear,resumed:Math.hypot(f.u-before[0],f.v-before[1])>0,clearedSeconds:s.blocked};},
 shop(i=0){let s=v11Shops[i],dist=s.main?4.05:2.65;review.pose(s.x+Math.sin(s.a)*dist,s.z+Math.cos(s.a)*dist,s.a,-.05);updateFullNPCs(.1);return this.state().shops[i]},
 horseRide(){if(controlled||mounted)criticalTest.exit();x=hf.u+1.1;z=hf.v;let act=actions.find(a=>a.label==='Horse riding · U');act.fn();return controlled?.name},
 horseStep(){hf.speed=2.3;v11HorseTick(.4);return this.state().horse;},
};

window.v11BlockCheck=v11Blocking;
await stage("KHAKATA / Finalizing world");
// One supplied MP3, external relative URL; one shared playhead, no embedded audio or duplicate playback.
const v12TrackStarts=[0,329.07,804.88,1163.68,1451.58,1776.36,2249.04,2606.60,2967.24,3302.69,3677.20,4040.78,4339.18,4699.30,5032.48,5437.20,5871.42,6243.60,6585.13,6988.01];
const v12MusicFile=null,v12Duration=7305.456327;
const v12Audio=document.createElement('audio');v12Audio.id='v12ExternalAudio';v12Audio.preload='metadata';if(v12MusicFile)v12Audio.src=v12MusicFile;v12Audio.loop=true;v12Audio.volume=.65;document.body.append(v12Audio);
const v12Hud=document.createElement('div');v12Hud.id='v12MusicHUD';v12Hud.innerHTML='<button type="button" id="v12PhoneButton" class="kh21Icon" aria-label="Mobile phone" aria-controls="v12MusicPanel" aria-expanded="false" aria-keyshortcuts="O" title="Mobile phone · O">'+window.kh21Icon('phone')+'</button><button id="v12RadioButton" title="Control salon radio · K" hidden>♫ Salon radio · K</button><span id="v12MusicHint" hidden></span>';document.body.append(v12Hud);
const v12Panel=document.createElement('section');v12Panel.id='v12MusicPanel';v12Panel.hidden=true;v12Panel.setAttribute('aria-label','Music controls');
v12Panel.innerHTML='<div class="v12top"><span id="v12PhoneClock">07:00</span><span id="v12Device">KHAKATA PHONE</span></div><div class="v12app"><div><h2 id="v12PanelTitle">Music</h2><p id="v12PanelSubtitle">Local jukebox</p></div><button id="v12Close" aria-label="Close music controls">×</button></div><div class="v12art"><strong>90s<br>HINDI HITS<small>RETRO JUKEBOX</small></strong></div><div class="v12trackhead"><strong id="v12TrackTitle">Track 01</strong><small id="v12TrackCount">01 / 20</small></div><div id="v12Output" class="v12out">Choose Play to connect earphones</div><label id="v12Carry" hidden style="font-size:11px;display:flex;align-items:center;gap:5px;color:#ded4b6"><input id="v12CarryCheck" type="checkbox"> Continue on earphones when leaving salon</label><input id="v12Seek" type="range" min="0" max="1000" value="0" aria-label="Seek current track"><div class="v12times"><span id="v12Elapsed">0:00</span><span id="v12TrackLength">0:00</span></div><div class="v12controls"><button id="v12Prev" aria-label="Previous track">◀◀</button><button id="v12Play" aria-label="Play or pause">▶ Play</button><button id="v12Next" aria-label="Next track">▶▶</button></div><div class="v12vol"><span>Volume</span><input id="v12Volume" type="range" min="0" max="100" value="65" aria-label="Music volume"><output id="v12VolLabel">65%</output></div><div class="v12playlist-label"><span>PLAYLIST</span><span>Approx. track markers</span></div><div id="v12TrackList"></div><div id="v12MusicError" role="status" hidden></div><div class="v12foot"><span id="v12MusicFileText">External MP3 · shared playback</span><button id="v12ChooseFile">Choose MP3</button><input id="v12File" type="file" accept="audio/*,.mp3" hidden></div>';
document.body.append(v12Panel);
let v12Mode=null,v12Near=false,v12Personal=false,v12SalonPaused=false,v12Source='off',v12Vol=.65,v12PlayPending=false,v12Blocked=false,v12MediaError=false,v12SeekPending=null,v12UIAt=0,v12EarPoseAt=-100,v12WasEar=false,v12BlobUrl=null;
let v12PreviousTrack=-1,v12PlayerStartCount=0,v12Transitions=[],v12LastTime=0;
const v12Fmt=t=>{t=Math.max(0,Math.floor(t||0));let h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
function v12DurationNow(){return Number.isFinite(v12Audio.duration)&&v12Audio.duration>0?v12Audio.duration:v12Duration}
function v12Tracks(){return v12TrackStarts.filter(t=>t<v12DurationNow()-.1)}
function v12TrackIndex(time=v12Audio.currentTime){let l=v12Tracks(),i=l.findIndex(t=>t>time+.06);return i<0?l.length-1:Math.max(0,i-1)}
function v12TrackEnd(i){return v12Tracks()[i+1]??v12DurationNow()}
function v12Name(i){return 'Track '+String(i+1).padStart(2,'0')}
function v12NearDistance(){return Math.hypot(x-v12Salon.u,z-v12Salon.v)}
function v12SetOutput(source){if(v12Source===source)return;v12Transitions.push({from:v12Source,to:source,time:v12Audio.currentTime});if(v12Transitions.length>30)v12Transitions.shift();v12Source=source;}
function v12SetError(msg){let q=$('v12MusicError');q.hidden=!msg;q.textContent=msg||''}
function v12UseAudio(){return villageSounds.audible&&!settings.open&&!mapOpen&&!document.hidden;}
function v12Wanted(){return v12Source==='salon'?!v12SalonPaused:v12Source==='earphones'&&v12Personal;}
function v12EarActive(){return v12Source==='earphones'&&v12Personal&&!v12Audio.paused&&v12UseAudio()}
function v12ApplyAudio(gesture=false){
 if(gesture){v12Blocked=false;villageSounds.wake();}
 let distance=v12NearDistance(),near=!inside&&!flight&&(v12Near?distance<15.5:distance<=11.5);
 if(near!==v12Near){v12Near=near;if(near){v12SalonPaused=false;v12SetOutput('salon')}else if(v12Mode==='radio')v12ClosePanel();}
 v12SetOutput(v12Near?'salon':v12Personal?'earphones':'off');
 let wanted=!!(v12MusicFile||v12BlobUrl)&&!window.yt16active&&v12Wanted()&&v12UseAudio()&&!v12MediaError;
 let volume=v12Source==='salon'?v12Vol*Math.max(.04,1-distance/16.5):v12Source==='earphones'?v12Vol:0;
 v12Audio.volume=Math.max(0,Math.min(1,volume));
 if(wanted){if(v12Audio.paused&&!v12PlayPending&&!v12Blocked){v12PlayPending=true;let promise=v12Audio.play();if(promise?.then)promise.then(()=>{v12PlayPending=false;v12PlayerStartCount++;if(!v12Wanted()||!v12UseAudio())v12Audio.pause();v12SetError('')}).catch(e=>{v12PlayPending=false;if(e.name==='NotAllowedError'){v12Blocked=true;v12SetError('Press Play or click the game to enable music.')}else if(e.name!=='AbortError'){v12MediaError=true;v12SetError('Audio unavailable. Choose the original MP3 file.')}});else v12PlayPending=false}}
 else if(!v12Audio.paused)v12Audio.pause();
 let ear=v12EarActive();if(ear&&!v12WasEar)v12EarPoseAt=performance.now();v12WasEar=ear;
 $('v12RadioButton').hidden=!v12Near;let hint=$('v12MusicHint');hint.hidden=v12Source==='off';hint.textContent=v12Source==='salon'?(v12Audio.paused?'Salon radio · paused':'♫ Salon speaker · earphones off'):(v12Audio.paused?'Headphones · paused':'♫ Earphones · '+v12Name(v12TrackIndex()));
}
function v12RefreshTracks(){let list=$('v12TrackList');list.innerHTML='';for(let [i,t] of v12Tracks().entries()){let b=document.createElement('button');b.textContent=v12Name(i);let small=document.createElement('small');small.textContent=v12Fmt(t)+' · '+v12Fmt(v12TrackEnd(i)-t);b.append(small);b.onclick=()=>{v12Select(i,true)};list.append(b)}v12PreviousTrack=-1;}
function v12UI(force=false){let now=performance.now();if(!force&&now-v12UIAt<180)return;v12UIAt=now;if(v12Panel.hidden)return;
 let time=v12Audio.currentTime||0,i=v12TrackIndex(time),list=v12Tracks(),start=list[i],end=v12TrackEnd(i),len=Math.max(.01,end-start);
 $('v12PhoneClock').textContent=String(Math.floor(gameMinutes/60)%24).padStart(2,'0')+':'+String(Math.floor(gameMinutes%60)).padStart(2,'0');
 $('v12TrackTitle').textContent=v12Name(i);$('v12TrackCount').textContent=String(i+1).padStart(2,'0')+' / '+list.length;$('v12Elapsed').textContent=v12Fmt(Math.max(0,time-start));$('v12TrackLength').textContent=v12Fmt(len);
 if(document.activeElement!==$('v12Seek'))$('v12Seek').value=String(Math.round(Math.min(1,Math.max(0,(time-start)/len))*1000));
 let out=!v12MusicFile&&!v12BlobUrl?'No music bundled. Choose a local MP3.':v12MediaError?'MP3 file not connected':v12Source==='salon'?'Salon speaker · earphones disconnected':v12Source==='earphones'?(v12Audio.paused?'Earphones · paused':'Earphones connected'):'Personal music · ready';if(v12Source==='salon'&&v12Mode==='phone'&&v12Personal)out+=' · resumes on exit';
 $('v12Output').textContent=out;$('v12Carry').hidden=!(v12Mode==='phone'&&v12Near);$('v12CarryCheck').checked=v12Personal;$('v12Play').textContent=v12Audio.paused?'▶ Play':'Ⅱ Pause';$('v12Play').setAttribute('aria-label',v12Audio.paused?'Play':'Pause');
 if(v12PreviousTrack!==i){v12PreviousTrack=i;[...$('v12TrackList').children].forEach((b,j)=>b.classList.toggle('active',j===i));}
}
function v12PlayIntent(){if(v12Mode==='phone')v12Personal=true;if(v12Near)v12SalonPaused=false;else v12Personal=true;v12ApplyAudio(true);v12UI(true)}
function v12Toggle(){if(v12Audio.paused){v12PlayIntent()}else{if(v12Near)v12SalonPaused=true;else v12Personal=false;v12ApplyAudio(true);v12UI(true)}}
function v12SeekTo(t){let target=Math.max(0,Math.min(v12DurationNow()-.10,t));try{if(v12Audio.readyState===0){v12SeekPending=target;}else{v12Audio.currentTime=target;v12SeekPending=null}}catch{v12SeekPending=target;}}
function v12Select(i,play=false){let list=v12Tracks();i=(i%list.length+list.length)%list.length;v12SeekTo(list[i]+.07);if(play)v12PlayIntent();else{v12ApplyAudio();v12UI(true)}}
function v12Open(mode){if(settings.open||mapOpen||flight)return false;if(mode==='radio'&&!v12Near){message('Move closer to the hair salon');return false}
 window.endYT16?.();v12Mode=mode;v12Panel.hidden=false;$('v12PhoneButton').setAttribute('aria-expanded',String(mode==='phone'));keys={};v12Panel.classList.toggle('radio',mode==='radio');$('v12Device').textContent=mode==='radio'?'GANESH SALON':'KHAKATA PHONE';$('v12PanelTitle').textContent=mode==='radio'?'Salon radio':'Music';$('v12PanelSubtitle').textContent=mode==='radio'?'Village jukebox · local speaker':'Personal MP3 player';v12ApplyAudio(true);v12UI(true);return true}
function v12ClosePanel(){window.endYT16?.();v12Mode=null;v12Panel.hidden=true;$('v12PhoneButton').setAttribute('aria-expanded','false');keys={};}
window.v12OpenSalon=()=>v12Open('radio');
$('v12PhoneButton').onclick=()=>v12Mode==='phone'?v12ClosePanel():v12Open('phone');$('v12RadioButton').onclick=()=>v12Mode==='radio'?v12ClosePanel():v12Open('radio');$('v12Close').onclick=v12ClosePanel;
$('v12CarryCheck').onchange=e=>{v12Personal=e.target.checked;v12ApplyAudio(true);v12UI(true)};$('v12Play').onclick=v12Toggle;$('v12Prev').onclick=()=>{let i=v12TrackIndex();v12Select(i-1,true)};$('v12Next').onclick=()=>v12Select(v12TrackIndex()+1,true);
$('v12Seek').addEventListener('input',e=>{let i=v12TrackIndex(),a=v12Tracks()[i];v12SeekTo(a+Math.min(.999,Number(e.target.value)/1000)*(v12TrackEnd(i)-a));v12UI(true)});$('v12Seek').addEventListener('change',()=>{$('v12Seek').blur();v12UI(true)});
$('v12Volume').oninput=e=>{v12Vol=Number(e.target.value)/100;$('v12VolLabel').value=Math.round(v12Vol*100)+'%';v12ApplyAudio(true)};
$('v12ChooseFile').onclick=()=>$('v12File').click();
$('v12File').onchange=e=>{let f=e.target.files?.[0];if(!f)return;if(v12BlobUrl)URL.revokeObjectURL(v12BlobUrl);let old=v12Audio.currentTime;v12Audio.pause();v12BlobUrl=URL.createObjectURL(f);v12Audio.src=v12BlobUrl;v12MediaError=false;v12Blocked=false;v12SeekPending=old;v12Audio.load();v12SetError('');$('v12MusicFileText').textContent='Local MP3 selected';v12ApplyAudio(true)};
v12Audio.addEventListener('loadedmetadata',()=>{v12MediaError=false;v12RefreshTracks();if(v12SeekPending!==null)v12SeekTo(v12SeekPending);v12UI(true);v12ApplyAudio()});
v12Audio.addEventListener('error',()=>{v12MediaError=true;v12PlayPending=false;v12SetError('MP3 missing. Extract the game with the assets folder, or Choose MP3.');v12UI(true)});
v12Audio.addEventListener('play',()=>v12UI(true));v12Audio.addEventListener('pause',()=>v12UI(true));v12Audio.addEventListener('seeked',()=>v12UI(true));
document.addEventListener('visibilitychange',()=>v12ApplyAudio());document.addEventListener('pointerdown',()=>{if(v12Blocked||v12Wanted())v12ApplyAudio(true)},true);
// Window capture precedes existing document capture for Escape. Prevent game keys while controlling the phone.
window.addEventListener('keydown',e=>{
 if(settings.open||mapOpen)return;
 if(e.target.id==='url16'&&e.code!=='Escape')return;if(e.code==='KeyO'||e.code==='KeyK'){if(e.repeat)return;e.preventDefault();e.stopImmediatePropagation();let mode=e.code==='KeyO'?'phone':'radio';if(v12Mode===mode)v12ClosePanel();else v12Open(mode);return}
 if(v12Mode){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();v12ClosePanel();return}if(e.code==='KeyV'){setTimeout(()=>v12ApplyAudio(),30);return}if(e.target.closest?.('#v12MusicPanel')){e.stopPropagation();return}if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();v12Toggle();return}if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();v12Select(v12TrackIndex()+(e.code==='ArrowRight'?1:-1),true);return}e.preventDefault();e.stopImmediatePropagation()}
},true);
v12Panel.addEventListener('pointerdown',e=>e.stopPropagation());v12Panel.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
v12RefreshTracks();if(v12Audio.error){v12MediaError=true;v12SetError('MP3 missing. Extract both files, or Choose MP3.')}
function v12MusicTick(dt){v12Salon.poleCore.rotation.y+=dt*.65;if(settings.open||mapOpen){if(v12Mode)v12ClosePanel();}v12ApplyAudio();v12UI();}

// Worn-in white in-ear earbuds and a handheld phone: actual game meshes, not only HUD icons.
const v12Accessories=new WeakMap(),v12PhoneWorld=group(street),v12PhoneBody=new T.MeshStandardMaterial({color:0x202627,roughness:.56,metalness:.33}),v12ScreenMaterial=new T.MeshStandardMaterial({color:0x41615d,emissive:0x253b34,emissiveIntensity:.9,roughness:.24});
box(v12PhoneWorld,v12PhoneBody,0,0,0,.077,.151,.012);box(v12PhoneWorld,v12ScreenMaterial,0,0,-.007,.068,.137,.003);box(v12PhoneWorld,0xceb887,0,-.014,-.009,.049,.003,.001);box(v12PhoneWorld,0xdee0cc,0,.042,-.009,.046,.034,.001);box(v12PhoneWorld,0x242c2e,.020,.056,.008,.017,.021,.005);
v12PhoneWorld.visible=false;
function v12Accessory(a){let got=v12Accessories.get(a);if(got)return got;let head=a.nodes.find(n=>n.name==='Head'),ear=group(head);let white=new T.MeshStandardMaterial({color:0xf4f1dc,roughness:.34});for(let q of [-1,1]){ell(ear,white,q*.095,.107,-.008,.017,.022,.015);box(ear,white,q*.105,.079,-.002,.012,.043,.013,0,0,q*.12);box(ear,0x292d25,q*.105,.065,-.001,.009,.006,.008)}ear.visible=false;got={ear,head};v12Accessories.set(a,got);return got}
function v12Reach(a,ids,target){let chain=ids.map(name=>a.nodes.find(n=>n.name===name));if(chain.some(b=>!b))return;for(let k=0;k<6;k++)for(let i=chain.length-2;i>=0;i--){let b=chain[i],end=chain.at(-1);a.r.updateMatrixWorld(true);let o=b.getWorldPosition(new T.Vector3()),d=end.getWorldPosition(new T.Vector3()).sub(o),g=target.clone().sub(o);if(d.lengthSq()<1e-8||g.lengthSq()<1e-8)continue;let q=new T.Quaternion().setFromUnitVectors(d.normalize(),g.normalize()),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));}}
function v12PlayerProps(a,dt,indoor=false){
 if(!a)return;let p=v12Accessory(a),ear=v12EarActive(),elapsed=performance.now()-v12EarPoseAt;let phone=v12Mode==='phone'&&!mounted&&!controlled&&!flight;
 p.ear.visible=ear&&(elapsed>380||!thirdPerson);let parent=indoor?hall:street;if(v12PhoneWorld.parent!==parent)parent.add(v12PhoneWorld);
 let playingEquip=ear&&elapsed<780&&thirdPerson&&!mounted&&!controlled&&!flight;
 if((phone||playingEquip)&&a.r.visible&&!flight&&!mounted&&!controlled){
  a.r.updateMatrixWorld(true);let at=(u,v,w)=>a.r.localToWorld(new T.Vector3(u,v,w));
  if(playingEquip){for(let [side,sign] of [['Right',-1],['Left',1]]){v12Reach(a,[side+'Arm',side+'ForeArm',side+'Hand'],at(sign*.11,1.59,.04));}}
  else{v12Reach(a,['RightArm','RightForeArm','RightHand'],at(-.15,1.24,.35));v12Reach(a,['LeftArm','LeftForeArm','LeftHand'],at(.04,1.19,.34));}
  a.r.updateMatrixWorld(true);
  if(phone&&!playingEquip){let h=a.nodes.find(n=>n.name==='RightHand').getWorldPosition(new T.Vector3());v12PhoneWorld.position.copy(h).add(new T.Vector3(.012,.06,.008).applyAxisAngle(new T.Vector3(0,1,0),a.r.rotation.y));v12PhoneWorld.rotation.set(-.47,a.r.rotation.y,0,'YXZ');v12PhoneWorld.visible=true}
  else v12PhoneWorld.visible=false;
 }else v12PhoneWorld.visible=false;
}
window.v12Test={
 state(){let props=v12Accessories.get(avatar);return {salon:{position:[v12Salon.u,v12Salon.v],front:v12Salon.front,angle:v12Salon.a,asset:v12Salon.root.userData.asset,npc:v12Salon.barber.name,objects:v12Salon.root.children.length},source:v12Source,near:v12Near,personal:v12Personal,paused:v12Audio.paused,volume:v12Audio.volume,time:v12Audio.currentTime,duration:v12Audio.duration,track:v12TrackIndex(),tracks:v12Tracks().length,mediaError:v12MediaError,ready:v12Audio.readyState,panel:v12Mode,earphones:v12EarActive(),meshEar:props?.ear.visible,phoneMesh:v12PhoneWorld.visible,starts:v12PlayerStartCount,transitions:v12Transitions,src:v12Audio.getAttribute('src')}},
 async ready(){v12Audio.load();if(v12Audio.readyState>0)return this.state();await new Promise((resolve,reject)=>{v12Audio.addEventListener('loadedmetadata',resolve,{once:true});v12Audio.addEventListener('error',reject,{once:true})});return this.state()},
 atSalon(){let [px,pz]=v12Salon.front;review.pose(px,pz,v12Salon.a,0);v12MusicTick(.1);return this.state()},
 nearSalon(){let [px,pz]=v12Salon.world(0,5.1);review.pose(px,pz,v12Salon.a,0);v12MusicTick(.1);return this.state()},
 away(){let [px,pz]=v12Salon.world(0,25);review.pose(px,pz,0,0);v12MusicTick(.1);return this.state()},
 open(mode){return v12Open(mode)},select(i){v12Select(i,true);return this.state()},toggle(){v12Toggle();return this.state()},close(){v12ClosePanel();return this.state()}
};

// V13: separate original city district, reached by the existing south-gate road.
const v13City={roads:[],footprints:[],parks:[],rail:[],lamps:[],traffic:[],signals:[],train:null,region:[-111,111,190,390],bridge:[0,143,188],buildings:0};
window.v13ExpansionReady=true;
const v13CityRoot=group(street),v13CityGeo=new T.BoxGeometry(1,1,1),v13CityBatches=new Map();
let v13Seed=342781;const v13Rand=()=>((v13Seed=Math.imul(v13Seed,1664525)+1013904223>>>0)/4294967296);
const v13Mat=(color,rough=.83,metalness=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness});
const v13Asphalt=v13Mat(0x393d42,.87),v13Concrete=v13Mat(0xa9aaa0),v13Kerb=v13Mat(0xd7cdb5),v13Line=v13Mat(0xf8e8bb),v13Steel=v13Mat(0x484c51,.5,.35),v13Ground=v13Mat(0x8b936e),v13Glass=v13Mat(0x537b85,.34,.3),v13Dark=v13Mat(0x28373c),v13Green=v13Mat(0x547750),v13Trunk=v13Mat(0x72553b),v13Red=v13Mat(0xb34237),v13Gold=v13Mat(0xdbb25d);
const v13Bulb=new T.MeshStandardMaterial({color:0xafb5b0,emissive:0xffd698,emissiveIntensity:0});
// V15: externally loaded, quantized geometry from all ten supplied asset archives.
// All city geometry uses shared BufferGeometry; only the near LOD is shown near camera.
const v15Assets=window.akolaV15Models;
if(!v15Assets){document.body.innerHTML='<div style="background:#111;color:#fff;padding:40px;font:22px system-ui;height:100vh"><h1>KHAKATA V16</h1><p>City assets are missing. Extract the full V15 ZIP and open the HTML with the assets folder beside it.</p></div>';throw new Error('Missing assets/akola-v15-models.js')}
const v15Buildings=[],v15RoadMeshes=[],v15VehicleSet=[],v15TintMats=new Map();
const v15Solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.025,side:T.DoubleSide});
const v15VehiclePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.13,side:T.DoubleSide});
const v15VehicleGlass=new T.MeshStandardMaterial({vertexColors:true,color:0x788995,roughness:.27,metalness:.07,transparent:true,opacity:.86,depthWrite:true,side:T.DoubleSide});
const v15TrafficWheel=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
const v15RoadMat=new T.MeshStandardMaterial({color:0x38393c,vertexColors:false,roughness:.88,metalness:0,side:T.DoubleSide});
const v15Yellow=v13Mat(0xd9b54e,.86);
function v15Mesh(parent,key,packed,material=v15Solid){
 const m=new T.Mesh(v14Geometry('v15-'+key,packed),material);m.receiveShadow=true;parent.add(m);return m
}
// Textureless source roadway: restore an understated asphalt grain in the local UVs.
{
 const cn=document.createElement('canvas');cn.width=cn.height=128;const c=cn.getContext('2d'),im=c.createImageData(128,128);let seed=9137;for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let p=225+(seed%31);im.data[i]=p;im.data[i+1]=p;im.data[i+2]=p;im.data[i+3]=255;}c.putImageData(im,0,0);let tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,24);tex.anisotropy=4;v15RoadMat.map=tex;
 const g=v14Geometry('v15-road',v15Assets.road),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)+.5;uv[i*2+1]=p.getZ(i)+.5}g.setAttribute('uv',new T.BufferAttribute(uv,2))
}
function street16Material(){return v15RoadMat;}
function v15RoadSurface(parent,x,y,z,w,len,angle=0,pitch=0){
 let m=new T.Mesh(new T.PlaneGeometry(w,len+.06),street16Material());parent.add(m);m.position.set(x,y,z);m.rotation.set(pitch-Math.PI/2,angle,0,'YXZ');v15RoadMeshes.push(m);return m
}
const V15_DECK=2.5;
function v15BridgeHeight(z){return z<129||z>209?0:z<142?V15_DECK*(z-129)/13:z<=196?V15_DECK:V15_DECK*(209-z)/13}
function v15Bridge(){
 let g=group(v13CityRoot,0,V15_DECK,169);let m=v15Mesh(g,'bridge',v15Assets.bridge);m.castShadow=true;
 // Keep the original passable deck and edge collision dimensions, but replace the old visible structure.
 v15RoadSurface(g,0,.035,0,7.6,54.35);v13City.roads.push({x:0,z:169,w:7.6,d:54,vertical:true,bridge:true});ways.push([0,169,7.6,54]);trails.push([7.6,Array.from({length:28},(_,i)=>[0,142+i*2]),false]);
 for(let z=146;z<193;z+=7){v13B(v15Yellow,0,V15_DECK+.051,z,.125,.013,3.3);for(let q of [-1,1])v13B(v13Line,q*3.53,V15_DECK+.051,z,.11,.013,7)}
 for(let [a,b] of [[129,142],[196,209]]){let y1=v15BridgeHeight(a),y2=v15BridgeHeight(b),pitch=-Math.atan2(y2-y1,b-a),span=Math.hypot(b-a,y2-y1),r=group(v13CityRoot,0,(y1+y2)/2,(a+b)/2);r.rotation.x=pitch;
  box(r,v13Concrete,0,-.18,0,8.8,.35,span);v15RoadSurface(v13CityRoot,0,(y1+y2)/2+.035,(a+b)/2,7.6,span+.05,0,pitch);
  for(let q of [-1,1]){box(r,v13Concrete,q*4.2,.31,0,.25,.65,span);v13BoxBlock(q*4.25,(a+b)/2,.14,b-a)}
  box(r,v15Yellow,0,.05,0,.13,.013,3.2);v13City.roads.push({x:0,z:(a+b)/2,w:7.6,d:b-a,vertical:true,bridge:true});ways.push([0,(a+b)/2,7.6,b-a]);
 }
 for(let q of [-1,1]){v13BoxBlock(q*4.85,170,.32,54);for(let z=150;z<194;z+=10)v13Lamp(q*4.38,z,4.6+V15_DECK)}
 g.userData.v15Source='Bridge';return g
}
function v15Road(x,z,w,d,vertical=true){
 let length=vertical?d:w,width=vertical?w:d,angle=vertical?0:PI/2;
 // Offset crossing surfaces by a few millimetres to avoid overlapping/depth-fighting.
 v15RoadSurface(v13CityRoot,x,vertical?.033:.041,z,width,length+.012,angle);
 v13City.roads.push({x,z,w,d,vertical,source:'American Road'});ways.push([x,z,w,d]);
 trails.push([width,Array.from({length:Math.ceil(length/2)+1},(_,i)=>vertical?[x,z-length*.5+Math.min(length,i*2)]:[x-length*.5+Math.min(length,i*2),z]),false]);
 for(let j=-(length/2)+3;j<length/2-2;j+=7){
  if(vertical&&[215,265,315,365].some(v=>Math.abs(z+j-v)<8)||!vertical&&[-98,-52,0,52,98].some(v=>Math.abs(x+j-v)<8))continue;
  v13B(v15Yellow,vertical?x:x+j,.053,vertical?z+j:z,vertical?.14:3.3,.013,vertical?3.3:.14);
  for(let q of [-1,1])v13B(v13Line,vertical?x+q*(width/2-.26):x+j,.054,vertical?z+j:z+q*(width/2-.26),vertical?.10:6.8,.012,vertical?6.8:.10);
 }
}
function v15Tint(i){
 let key=i%6;if(v15TintMats.has(key))return v15TintMats.get(key);
 let m=v15Solid.clone();m.color.setHex([0xffffff,0xe8f1ff,0xffe7d2,0xe2e8d8,0xf1dfd7,0xe3eafa][key]);v15TintMats.set(key,m);return m
}
function v15Building(x,z,w,d,h,style,name='',face=1,forced=null){
 let serial=v15Buildings.length,key=forced;
 if(!key){
  if(name.includes('सेंट्रल मॉल'))key='mall2';
  else if(name.includes('सुपर मॉल'))key='mall1';
  else if(name.includes('बस डेपो')||name.includes('जंक्शन रेलवे'))key='multi';
  else if(name.includes('अस्पताल'))key='residential';
  else if(z>=325&&h>16)key='moscow';
  else key=['nadezhin0','residential','nadezhin1','stylized','nadezhin2','nadezhin3','residential','nadezhin4','stylized','nadezhin5','residential','moscow'][serial%12]
 }
 let a=v15Assets.buildings[key],dim=a.size,fit=Math.min(w/dim[0],d/dim[2]),sx=fit,sz=fit;
 // Long residential slab is deliberately fitted into full-width plots; all footprints fit on their original city lots.
 let sy=T.MathUtils.clamp(h/dim[1],fit*.8,fit*(key==='multi'?1.52:1.32));if(key.startsWith('mall'))sy=fit*(key==='mall1'?1.16:1.03);
 if(key.startsWith('nadezhin')||key==='moscow')sy=T.MathUtils.clamp(h/dim[1],fit*.76,fit*1.13);
 let width=dim[0]*sx,depth=dim[2]*sz,height=dim[1]*sy;
 let g=group(v13CityRoot,x,.145,z);g.rotation.y=face===1?0:PI;g.scale.set(sx,sy,sz);
 let mat=key.startsWith('mall')||key==='multi'?v15Solid:v15Tint((style+serial)%6);
 let fine=v15Mesh(g,key+'-near',a.near,mat),low=v15Mesh(g,key+'-far',a.far,mat);fine.castShadow=true;low.visible=true;fine.visible=false;
 v15Buildings.push({root:g,fine,low,key,source:a.source,x,z,w:width,d:depth,h:height,name});g.userData.v15Source=key;
 v13B(v13Concrete,x,.065,z,width+.5,.13,depth+.5);
 // Use the true fitted footprint for the collision and live map, not the old cube's lot.
 v13BoxBlock(x,z,width+.1,depth+.1);v13City.footprints.push({x,z,w:width,d:depth,h:height,type:name?'shop':'building',name,source:key});v13City.buildings++;
 if(name){
  let fz=z+face*(depth/2+.09),isMall=key.startsWith('mall'),signW=Math.min(width*.83,isMall?12:7.6),signY=isMall?Math.min(height*.67,3.8):Math.min(2.65,height*.64);
  v13Sign(name,x,signY,fz,signW,isMall?.76:.43,face===1?0:PI,isMall?'#234c61':style%2?'#315562':'#754d38','#fff3cc');
 }
}
function v15CityObjects(dt){
 const u=flight?camera.position.x:x,v=flight?camera.position.z:z;
 if(v>55||flight){for(let o of v15Buildings){let range=Math.hypot(u-o.x,v-o.z);o.root.visible=range<(flight?550:235);let near=range<35; o.fine.visible=near;o.low.visible=!near;}}
 street16.roughness=v15RoadMat.roughness=.88-wetLevel*.58;
}

// Akola Clock Tower, original game model constructed from the supplied elevation reference.
const v14ClockHands=[],v14Signs=[];
function v14ClockTower(X,Z){
 const r=group(v13CityRoot,X,0,Z),c=document.createElement('canvas');c.width=c.height=512;let k=c.getContext('2d');k.fillStyle='#a1937b';k.fillRect(0,0,512,512);
 for(let y=0;y<512;y+=32){for(let x=-64;x<512;x+=64){let xx=x+((y/32)%2)*32,shade=112+Math.floor(v13Rand()*45);k.fillStyle='rgb('+[shade+18,shade+10,shade-2].join(',')+')';k.fillRect(xx+2,y+2,62,30);for(let i=0;i<9;i++){k.fillStyle='#dfd4bf22';k.fillRect(xx+v13Rand()*60,y+v13Rand()*28,2+v13Rand()*7,1+v13Rand()*3)}}}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,5);let stone=new T.MeshStandardMaterial({map:tex,roughness:.94}),trim=v13Mat(0xbdb199),rail=v13Mat(0xd6cbbc),dark=v13Mat(0x403c35),rust=v13Mat(0x775746),gold=v13Mat(0x9b8353);
 v13B(v13Kerb,X,.13,Z,39,.25,37);v13B(v13Concrete,X,.23,Z,33,.20,31);v13City.parks.push({x:X,z:Z,w:39,d:37,type:'park'});
 v13City.footprints.push({x:X,z:Z,w:5.7,d:5.7,h:23,type:'landmark',name:'Akola Clock Tower'});v13City.buildings++;block(X,Z,6,6);
 for(let j=0;j<4;j++)box(r,trim,0,.09+j*.14,0,6.5-j*.27,.18,6.5-j*.27);
 box(r,stone,0,9.4,0,4.7,17.4,4.7);
 for(let q of [-1,1])for(let s of [-1,1])box(r,stone,q*2.25,9.2,s*2.25,.52,17.2,.52);
 const arches=new T.Shape();arches.moveTo(-.49,0);arches.lineTo(.49,0);arches.lineTo(.49,.83);arches.quadraticCurveTo(.49,1.23,0,1.62);arches.quadraticCurveTo(-.49,1.23,-.49,.83);arches.closePath();let ag=new T.ShapeGeometry(arches,10);
 for(let level of [3.1,6.7,10.3,13.9]){box(r,trim,0,level,0,5.8,.27,5.8);box(r,stone,0,level-.23,0,5.35,.23,5.35);for(let side=0;side<4;side++){let s=group(r,0,level+.14,0);s.rotation.y=side*Math.PI/2;box(s,rail,0,.80,2.84,5.81,.10,.13);box(s,rail,0,.07,2.84,5.81,.13,.13);for(let j=0;j<12;j++){let px=X+Math.cos(s.rotation.y)*(j-5.5)*.46+Math.sin(s.rotation.y)*2.84,pz=Z-Math.sin(s.rotation.y)*(j-5.5)*.46+Math.cos(s.rotation.y)*2.84;v13B(rust,px,level+.58,pz,.09,.66,.095,s.rotation.y);}let a=new T.Mesh(ag,dark);a.position.set(0,.25,2.37);s.add(a);for(let j of [-1,1])box(s,trim,j*.45,-.20,2.63,.20,.32,.36);}}
 for(let side=0;side<4;side++){let s=group(r,0,0,0);s.rotation.y=side*PI/2;let door=new T.Mesh(ag,dark);door.scale.set(1.5,1.35,1);door.position.set(0,.65,2.37);s.add(door);for(let j=-4;j<=4;j++)box(s,rail,j*.075,1.24,2.40,.025,1.24,.022);
  cyl(s,trim,0,16.35,2.42,.89,.89,.13,48,PI/2);
  let canvas=document.createElement('canvas');canvas.width=canvas.height=256;let g=canvas.getContext('2d');g.fillStyle='#fff5d9';g.fillRect(0,0,256,256);g.strokeStyle='#423e35';g.lineWidth=8;g.beginPath();g.arc(128,128,114,0,2*PI);g.stroke();g.fillStyle='#302d2b';g.font='bold 22px Georgia';g.textAlign='center';g.textBaseline='middle';[12,1,2,3,4,5,6,7,8,9,10,11].forEach((n,j)=>{let a=j*PI/6;g.fillText(n,128+91*Math.sin(a),128-91*Math.cos(a))});let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;let face=new T.Mesh(new T.CircleGeometry(.77,48),new T.MeshBasicMaterial({map:tx}));face.position.set(0,16.35,2.51);s.add(face);let hand=group(s,0,16.35,2.55),hour=group(hand),minute=group(hand);box(hour,dark,0,.22,0,.065,.48,.035);box(minute,dark,0,.30,.015,.037,.65,.026);v14ClockHands.push({hour,minute});}
 box(r,trim,0,17.77,0,5.0,.32,5.0);box(r,stone,0,18.07,0,4.55,.35,4.55);
 const profile=[[2.2,0],[2.25,.30],[2.12,1.0],[1.82,1.73],[1.35,2.48],[.78,3.15],[.32,3.75],[.08,4.2]].map(([a,b])=>new T.Vector2(a,b));let dome=new T.Mesh(new T.LatheGeometry(profile,24),stone);dome.position.y=18.22;r.add(dome);for(let q of [-1,1])for(let s of [-1,1]){ell(r,stone,q*1.99,18.42,s*1.99,.40,.68,.40)}
 cyl(r,gold,0,22.5,0,.06,.19,.7,12);ell(r,gold,0,22.87,0,.17,.17,.17);cyl(r,gold,0,23.31,0,.018,.08,.72,12);
 banner(r,'सुंदराबाई खंडेलवाल टॉवर',0,2.71,2.39,3.1,.36,'#574a39','#efe3c6');
 for(let q of [-1,1])for(let s of [-1,1]){v13Tree(X+q*13,Z+s*12);v13Lamp(X+q*10,Z+s*9);v13B(v13Green,X+q*13,.30,Z+s*12,5,.27,5)}
 // Map marker is in the open plaza, not inside the tower collision.
 v13Poi('अकोला Clock Tower',X,Z-5.5,PI);
}
function v14Billboard(x,z,a,headline,sub,col){
 let r=group(v13CityRoot,x,0,z);r.rotation.y=a;box(r,v13Steel,0,4.18,0,.42,8.36,.52);for(let q of [-1,1])box(r,v13Steel,q*3.1,7.11,0,.13,2.7,.18);box(r,v13Dark,0,8.18,0,8.7,3.33,.29);
 let c=document.createElement('canvas');c.width=1024;c.height=384;let g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,1024,384);g.fillStyle='#ffffff15';for(let i=0;i<8;i++){g.beginPath();g.arc(80+i*167,390,190+i*9,0,PI*2);g.fill()}g.fillStyle='#fff2cc';g.font='bold 94px sans-serif';g.textAlign='center';g.fillText(headline,512,165,940);g.font='bold 42px sans-serif';g.fillText(sub,512,260,940);g.fillStyle='#f0ba54';g.fillRect(175,301,674,12);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:tx});for(let q of [-1,1]){let face=new T.Mesh(new T.PlaneGeometry(8.4,3.10),m);face.position.set(0,8.18,q*.155);face.rotation.y=q===1?0:PI;r.add(face)}v14Signs.push(r);
}

const v14Junctions=[],v14TaxiPassengers=[],v14People=[];
function v14SignalPhase(j,axis,clock=life){let t=(clock+j.phase)%26;return axis==='NS'?(t<10?'green':t<12?'amber':'red'):(t>=13&&t<23?'green':t>=23&&t<25?'amber':'red')}
function v14BuildSignals(){
 for(let X of [-98,-52,0,52,98])for(let Z of [215,265,315,365]){
  if(X===0&&Z===365)continue;let j={x:X,z:Z,phase:(Math.abs(X)+Z)%7,heads:[]};v14Junctions.push(j);
  for(let a=0;a<4;a++){let angle=a*PI/2,dx=Math.sin(angle),dz=Math.cos(angle),lateralX=dz,lateralZ=-dx,gr=group(v13CityRoot,X+dx*6.0+lateralX*6.05,0,Z+dz*6.0+lateralZ*6.05);gr.rotation.y=angle;
   cyl(gr,v13Steel,0,1.67,0,.055,.08,3.34,9);box(gr,v13Dark,0,3.47,0,.34,.95,.24);
   let heads=[];for(let i=0;i<3;i++){let color=[0x3e1d1d,0x46361b,0x1e3827][i],m=new T.MeshBasicMaterial({color});let lens=ell(gr,m,0,3.78-i*.30,.145,.108,.108,.065);heads.push(lens);box(gr,v13Dark,0,3.89-i*.30,.17,.27,.055,.17)}
   j.heads.push({axis:a%2?'EW':'NS',heads});v13City.signals.push(j.heads.at(-1));
   for(let n=0;n<10;n++)v13B(v13Line,X+dx*6.8+lateralX*(n-4.5)*.8,.059,Z+dz*6.8+lateralZ*(n-4.5)*.8,.43,.013,1.45,angle);
   v13B(v13Line,X+dx*8.2,.06,Z+dz*8.2,9.0,.014,.18,angle);
  }
 }
}
function v14SignalHold(f,kind,clock=life){
 if(f.v<200||f.v>373)return false;let sx=Math.sin(f.heading),sz=Math.cos(f.heading),axis=Math.abs(sx)>Math.abs(sz)?'EW':'NS',front=f.v15Length?f.v15Length/2:kind==='bus'?4.35:2.0;
 return v14Junctions.some(j=>{let dx=j.x-f.u,dz=j.z-f.v,dist=dx*sx+dz*sz,side=Math.abs(dx*sz-dz*sx);return side<4.8&&dist>6.1&&dist<9.0+front&&v14SignalPhase(j,axis,clock)!=='green'});
}
const v14HornState=new WeakMap();let v14PedHorns=0,v14PedStops=0;
function v14PedHold(f,kind){
 if(f.v<197||f.v>390||f.manual||f.wait>0)return false;
 let sx=Math.sin(f.heading),sz=Math.cos(f.heading),front=f.v15Length?f.v15Length/2:kind==='bus'?4.3:kind==='auto'?1.35:2.1,half=f.v15Width?f.v15Width/2:kind==='bus'?1.45:kind==='auto'?.85:1.15;
 let blocker=v14People.find(p=>{let v=p.root.position,dx=v.x-f.u,dz=v.z-f.v,d=dx*sx+dz*sz;return !p.khRainHidden&&!p.v8Fallen&&d>front-.3&&d<front+3.4&&Math.abs(dx*sz-dz*sx)<half+.22});
 if(!blocker)return false;v14PedStops++;let state=v14HornState.get(f)||{next:0};
 if(life>=state.next){state.next=life+2.7;v14HornState.set(f,state);v14PedHorns++;v11Horn(f,{kind});}
 // Pedestrian responds to approaching traffic and clears the travel lane.
 if(!blocker.cartVendor){let v=blocker.root.position,side=(v.x-f.u)*sz-(v.z-f.v)*sx>0?1:-1;for(let q of [side,-side]){let u=v.x+sz*q*.15,w=v.z-sx*q*.15;if(clearAt(u,w,.18,null)){v.x=u;v.z=w;blocker.v8DodgeUntil=life+.18;break}}}
 return true;
}
function v14Queue(f,kind){
 const sx=Math.sin(f.heading),sz=Math.cos(f.heading),front=f.v15Length?f.v15Length/2:kind==='bus'?4.3:kind==='auto'?1.4:2.0;
 return [...v13City.traffic.map(o=>[o.f,o.kind]),[busLife,'bus']].some(([o,k])=>{if(o===f)return false;let dx=o.u-f.u,dz=o.v-f.v,d=dx*sx+dz*sz,l=Math.abs(dx*sz-dz*sx),len=o.v15Length?o.v15Length/2:k==='bus'?4.3:k==='auto'?1.4:2.0;let half=(f.v15Width||2.2)/2+(o.v15Width||2.2)/2;let align=Math.cos(o.heading-f.heading);return align>.55&&d>0&&d<front+len+1.3&&l<Math.min(2.2,half*.78)})
}
window.v14TrafficHold=(f,k)=>f.v>=197&&(v14SignalHold(f,k)||v14PedHold(f,k)||v14Queue(f,k)||(f.v15Length&&v15RailHold(f)));
function v14TrafficTick(dt){
 for(let j of v14Junctions)for(let h of j.heads){let c=v14SignalPhase(j,h.axis);h.heads.forEach((m,i)=>m.material.color.setHex(c===['red','amber','green'][i]?[0xff3829,0xffb52b,0x48ff84][i]:[0x481e1d,0x483917,0x20462d][i]))}
 for(let h of v14ClockHands){h.hour.rotation.z=-gameMinutes/720*2*PI;h.minute.rotation.z=-gameMinutes/60*2*PI}
 let bdist=flight?camera.position.distanceTo(busLife.model.position):Math.hypot(x-busLife.u,z-busLife.v);v14LOD(busLife.model,bdist);
}
function v14SpawnPeople(){
 // Each index corresponds to a unique source mesh. Vary walkers, waiting commuters, vendors and staff.
 const zones=[
  [-26,257, 'बस स्टॉप यात्री'],[52,257,'बाजार खरीदार'],[-26,321,'रेलवे यात्री'],[8,230,'दुकानदार'],[26,222,'अस्पताल आगंतुक'],
  [-26,284,'घंटाघर आगंतुक'],[-75,307,'पार्क में घूमते लोग'],[75,272,'मॉल ग्राहक'],[-45,283,'स्थानीय कर्मचारी'],[8,306,'रहवासी']
 ];
 const assignments=[0,2,3,4,7,10,11,12,13,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,37,38,39,40,42,44,45,46,47,48,49,1,5,6,8,9,14,18,36,41,43];
 const major=[[ -36,257],[-31,257],[-26,257],[-20,257],[-15,257],[44,258],[38,258],[61,258],[65,258],[70,258],[-37,321],[-32,321],[-26,321],[-20,321],[-15,321],[7.4,227],[7.4,234],[7.4,243],[-7.4,231],[-7.4,248],[16,222],[22,222],[28,222],[34,222],[40,222],[-34,281],[-18,281],[-34,299],[-18,299],[-26,280],[-84,306],[-78,306],[-72,306],[-66,306],[-60,306],[63,272],[69,272],[75,272],[81,272],[87,272],[-44,275],[-44,284],[-44,294],[-44,303],[-60,286],[7.4,274],[7.4,283],[7.4,294],[7.4,303],[-7.4,307]];
 for(let i=0;i<50;i++){let id=assignments[i],zone=zones[Math.floor(i/5)],pos=major[i],role=zone[2];if(id===41||id===9)role='ट्रैफिक कर्मचारी';else if([1,6,14,18].includes(id))role='स्थानीय कर्मचारी';else if(id===5)role='चाय ग्राहक';let [u,v]=pos;
  let candidates=[[u,v],[u+.7,v],[u-.7,v],[u,v+.7],[u,v-.7]];let safe=candidates.find(([a,b])=>clearAt(a,b,.23,null))||pos;u=safe[0];v=safe[1];let stationary=(i%5===0||i%5===3||role==='ट्रैफिक कर्मचारी'),gx=u+(Math.abs(u)===7.4?0:3.1),gz=v+(Math.abs(u)===7.4?5.2:0);if(!clearAt(gx,gz,.23,null)){gx=u;gz=v-3.1}if(!clearAt(gx,gz,.23,null))stationary=true;
  person(u,v,(i%4)*PI/2,stationary?null:gx,stationary?null:gz,'नमस्ते! '+role+' · अकोला',true);let p=folk.at(-1);p.name=role;p.v14Npc=id;p.v13City=true;p.v14Role=role;p.female=[4,11,17,19,21,24,25,29,31,32,33,34,39,42,44,49].includes(id);p.cartVendor=stationary&&i>=15&&i<20;v14People.push(p);
 }
}

function v13B(m,x,y,z,w,h,d,ry=0){let arr=v13CityBatches.get(m);if(!arr)v13CityBatches.set(m,arr=[]);let q=new T.Object3D();q.position.set(x,y,z);q.rotation.y=ry;q.scale.set(w,h,d);q.updateMatrix();arr.push(q.matrix.clone());}
function v13BoxBlock(x,z,w,d){block(x,z,w,d)}
function v13Sign(text,x,y,z,w,h,angle=0,c='#253c49',f='#f8e7be'){let r=group(v13CityRoot,x,y,z);r.rotation.y=angle;banner(r,text,0,0,.018,w,h,c,f);}
function v13Facade(kind,c1,c2){let cn=document.createElement('canvas');cn.width=512;cn.height=512;let k=cn.getContext('2d');k.fillStyle=c1;k.fillRect(0,0,512,512);
 for(let i=0;i<1400;i++){k.fillStyle=i%2?'#fff1bc0b':'#222b340a';k.fillRect(v13Rand()*512,v13Rand()*512,2+v13Rand()*12,2+v13Rand()*5)}
 k.fillStyle=c2;k.fillRect(0,0,512,28);k.fillRect(0,484,512,28);k.fillRect(0,0,15,512);k.fillRect(497,0,15,512);
 for(let j=0;j<4;j++){let x=32+j*123;k.fillStyle='#273b48';k.fillRect(x,93,80,243);let gr=k.createLinearGradient(x,90,x+80,336);gr.addColorStop(0,kind===2?'#94b4bd':'#577887');gr.addColorStop(.46,'#3c5664');gr.addColorStop(1,'#73939c');k.fillStyle=gr;k.fillRect(x+5,98,70,230);k.fillStyle='#b8ced3';k.fillRect(x+39,98,3,230);k.fillRect(x+5,209,70,3);k.fillStyle='#a6aaa2';k.fillRect(x-7,336,94,13);if(kind===1){k.fillStyle='#776a60';k.fillRect(x-12,352,104,22);k.fillStyle='#35494b';for(let r=0;r<8;r++)k.fillRect(x-7+r*13,351,3,39)}}
 let t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const v13FacadeMats=[['#c9b79b','#8d7059',0],['#d2d6cf','#9ba9aa',1],['#9daeb7','#546e7e',2],['#c5a394','#8e7769',0],['#e0d8c3','#a69b82',1],['#879ba3','#4f6672',2]].map(([a,b,k])=>{let t=v13Facade(k,a,b);return new T.MeshStandardMaterial({map:t,roughness:.72,color:0xffffff})});
function v13FacadeMaterial(i,w,h){let m=v13FacadeMats[i%v13FacadeMats.length].clone(),t=m.map.clone();t.repeat.set(Math.max(1,Math.round(w/7)),Math.max(1,Math.round(h/3.5)));t.needsUpdate=true;m.map=t;return m;}
const v13FrontMats=new Map();function v13Front(i,w,h){let key=i+':'+Math.round(w/7)+':'+Math.round(h/3.5);if(!v13FrontMats.has(key))v13FrontMats.set(key,v13FacadeMaterial(i,w,h));return v13FrontMats.get(key)}
function v13Building(x,z,w,d,h,style,name='',face=1,forced=null){return v15Building(x,z,w,d,h,style,name,face,forced)}
function v13Road(x,z,w,d,vertical=true){return v15Road(x,z,w,d,vertical)}
function v13Tree(x,z){let id=[2,3,5,6,7][Math.abs(Math.floor(x*13+z*7))%5],n=group(v13CityRoot,x,0,z);n.scale.setScalar(4.5);for(let {g,m} of v8TreeGeometry[id]){let a=new T.Mesh(g,m);n.add(a);a.receiveShadow=true;a.castShadow=true;}}
function v13Lamp(x,z,h=5.1){v13B(v13Steel,x,h/2,z,.14,h,.14);v13B(v13Steel,x+.6,h-.1,z,1.2,.12,.13);v13B(v13Bulb,x+1.16,h-.12,z,.54,.12,.35);let p=new T.Vector3(x+1.1,h-.25,z);v13City.lamps.push(p);v9Lamps.push({p,mountain:false});}
function v13RailTrack(z){v13B(v13Concrete,0,.017,z,218,.034,5.1);for(let x=-108;x<=108;x+=1.4)v13B(v13Trunk,x,.09,z,.22,.13,3.1);for(let q of [-.83,.83])v13B(v13Steel,0,.19,z+q,219,.12,.11);v13City.rail.push([[-109,z],[109,z]]);}
function v13FlyHeight(z){return z<320||z>386?0:z<341?(z-320)*5.3/21:z<=359?5.3:(386-z)*5.3/27}
function v13Flyover(){
 const path=[];for(let z=320;z<=386;z+=1)path.push([0,z]);trails.push([10.5,path,false]);v13City.roads.push({x:0,z:353,w:10.5,d:66,vertical:true,fly:true});
 for(let [a,b] of [[320,341],[341,359],[359,386]]){let y1=v13FlyHeight(a),y2=v13FlyHeight(b);v15RoadSurface(v13CityRoot,0,(y1+y2)/2+.028,(a+b)/2,10.5,Math.hypot(b-a,y2-y1)+.01,0,-Math.atan2(y2-y1,b-a))}
 for(let z=320;z<386;z+=2){let a=v13FlyHeight(z),b=v13FlyHeight(z+2),r=group(v13CityRoot,0,(a+b)/2,z+1);r.rotation.x=-Math.atan2(b-a,2);box(r,v13Concrete,0,-.12,0,10.5,.20,Math.hypot(2,b-a)+.055);for(let q of [-1,1])box(r,v13Concrete,q*5.16,.36,0,.26,.72,Math.hypot(2,b-a)+.04);if(z%6===2)box(r,v13Line,0,.016,0,.13,.025,1.5);if(z>338&&z<364&&z%8===2)v13B(v13Concrete,0,a/2-.15,z,.95,a+.1,1.2)}
 for(let q of [-1,1]){for(let z=322;z<385;z+=3)v13BoxBlock(q*5.3,z,.27,3.12)}
 v13Sign('रेलवे फ्लाईओवर',0,3.3,319,5.4,.58,PI,'#244c42');
}
// Continuous gate road. The only removed closure is the old south endpoint.

const v15BridgeRoot=v15Bridge();
v13Sign('शहर मार्ग   •   अकोला',0,4.65+V15_DECK,150,7,.68,PI,'#235846');
for(let xx of [-5.25,5.25])v13B(v13Steel,xx,(4.5+V15_DECK)/2,150,.16,4.5+V15_DECK,.16);
v13Road(0,257,12,126,true);v13Road(0,388,10.5,4,true);
for(let x of [-98,-52,52,98])v13Road(x,290,10,190,true);
for(let z of [215,265,315,365])v13Road(0,z,211,10,false);
for(let x of [-98,-52,0,52,98])for(let z=192;z<388;z+=17){if([215,265,315,365].some(v=>Math.abs(v-z)<8)||x===0&&z>317)continue;for(let q of [-1,1])v13Lamp(x+q*(x===0?6.8:5.9),z)}
for(let z of [215,265,315,365])for(let x=-98;x<101;x+=16){if([-98,-52,0,52,98].some(v=>Math.abs(v-x)<7))continue;v13Lamp(x,z+6.2);}
for(let x of [-75,-26,26,75])for(let z of [240,290,340]){if(z===340)continue;if(x===-26&&z===290){v14ClockTower(x,z);continue;}let w=Math.abs(x)===75?34:40;
 v13B(v13Kerb,x,.12,z,w,.24,38);v13City.parks.push({x,z,w,d:38,type:'block'});
 for(let side of [-1,1]){let nz=z+side*9;let h=4.2+v13Rand()*12;let wh=w/2-2;
  if(x===26&&z===240&&side===-1){v13Building(x,nz,w-4,14,11.2,2,'अकोला अस्पताल',-1);continue}
  if(x===-26&&z===240&&side===1){v13Building(x,nz,w-4,14,9.5,1,'अकोला बस डेपो',1);continue}
  if(x===75&&z===290&&side===-1){v13Building(x,nz,w-2,15.5,14.5,2,'अकोला सेंट्रल मॉल',-1,'mall2');continue}
  if(x===-75&&z===240&&side===-1){v13Building(x,nz,w-2,15.5,9.5,1,'अकोला वेस्ट सुपर मॉल',-1,'mall1');continue}
  if(x===26&&z===240&&side===1||x===-75&&z===290&&side===-1){v13Building(x,nz,w-3,14.5,12.0,4,'रेज़िडेंसी',side,'multi');continue}
  if(x===-75&&z===290&&side===1){v13B(v13Green,x,.28,nz,w-3,.3,15);v13City.parks.push({x,z:nz,w:w-3,d:15,type:'park'});for(let j=0;j<5;j++)v13Tree(x-12+j*6,nz);continue}
  let names=['किराणा स्टोर','मोबाइल गैलरी','मेडिकल','चाय & नाश्ता','कपड़ा बाजार','बेकरी','ऑटो पार्ट्स','रेस्टोरेंट','बैंक','कैफे','सुपर मार्केट','होटल'];
  for(let j of [-1,1]){let px=x+j*w*.235,style=Math.floor(v13Rand()*6),name=names[(v13City.buildings+Math.floor(v13Rand()*4))%names.length];v13Building(px,nz,wh,14,h+(j===1?4:0),style,name,side)}
 }
 for(let j=0;j<3;j++)v13Tree(x-w*.34+j*w*.34,z+(j%2?2:-2));
}
// skyline blocks, station forecourt, park, services.
for(let px of [-75,-26,26,75]){
 v13B(v13Kerb,px,.11,329,Math.abs(px)===75?34:40,.22,18);
 if(px===-26){v13Building(px,329,34,11.5,6.5,4,'अकोला जंक्शन रेलवे स्टेशन',-1);v13B(v13Concrete,px,.3,341,34,.6,6);v13Sign('अकोला जंक्शन',px,2.45,344,8,.7,0,'#e0b94e','#182126');}
 else if(px===26){v13Building(px,329,34,11.5,9.8,0,'रेलवे मार्केट',-1);}
 else{v13Building(px,329,28,11.5,19+v13Rand()*12,2,px<0?'अकोला कार्यालय':'सिटी होटल',-1)}
}
for(let px of [-75,-26,26,75]){v13B(v13Kerb,px,.11,379,Math.abs(px)===75?34:39,.22,15);if(px===26){for(let j=0;j<5;j++)v13Tree(px-14+j*7,379);v13B(v13Green,px,.24,379,32,.25,13);v13City.parks.push({x:px,z:379,w:32,d:13,type:'park'})}else v13Building(px,379,Math.abs(px)===75?28:34,11,12+v13Rand()*16,2,px===-26?'अकोला आवास':'अपार्टमेंट',-1)}
v13RailTrack(350);v13RailTrack(354);v13Flyover();
// Crossing stripes and signals at four major junctions.
v14BuildSignals();
for(let x of [-98,-52,52,98])for(let q of [-1,1]){v13Sign('रेलवे क्रॉसिंग',x+6,2.5,352+q*5,2.6,.4,q===1?0:PI,'#af4135');}
function v13Poi(name,x,z,angle=0){lifePlace(name,x,z,angle)}
v13Poi('अकोला प्रवेश • City entrance',0,205,PI);v13Poi('City hospital',26,222,PI);v13Poi('City bus depot',-26,257,0);v13Poi('Central market',52,265,PI/2);v13Poi('Akola Central Mall',75,271.4,PI);v13Poi('Akola West Super Mall',-75,221.8,PI);v13Poi('City park',-75,307,0);action(75,271.4,3.7,'अकोला सेंट्रल मॉल · F',()=>message('अकोला सेंट्रल मॉल • आपका स्वागत है।'));action(-75,221.8,3.7,'अकोला वेस्ट सुपर मॉल · F',()=>message('अकोला वेस्ट सुपर मॉल • आपका स्वागत है।'));v13Poi('अकोला जंक्शन रेलवे स्टेशन',-26,319,0);v13Poi('Railway flyover',0,330,PI);v13Poi('City residential',-27,372,0);
// Urban curb furniture, storefronts and bus stop shelter along the actual street network.
for(let z of [225,247,275,297])for(let q of [-1,1]){
 v13B(v13Concrete,q*7.10,.13,z,.95,.26,1.5);v13Tree(q*7.2,z);
 v13B(v13Steel,q*7.0,.30,z+3,.48,.51,.55);v13B(v13Gold,q*7.0,.62,z+3,.51,.12,.58);
}
for(let q of [-1,1]){v13B(v13Kerb,q*27,.12,202,34,.24,13);v13B(v13Green,q*27,.25,202,31,.28,11);for(let i=0;i<4;i++)v13Tree(q*27-11+i*7.2,202);}
v13B(v13Concrete,-26,.15,259,12,.25,2.6);for(let q of [-1,1]){v13B(v13Steel,-26+q*4.8,1.42,258,.14,2.8,.14);v13B(v13Steel,-26+q*4.8,1.42,260,.14,2.8,.14)}
v13B(v13Gold,-26,2.87,259,10.4,.24,2.75);v13B(v13Dark,-26,.68,258.1,7,.14,.43);v13Sign('अकोला बस स्टॉप',-26,2.5,260.18,5.4,.46,0,'#315c72');
for(let x of [-40,-32,-24,-16,-10]){v13B(v13Steel,x,1.55,342,.12,3.10,.12);v13B(v13Steel,x,1.55,344,.12,3.10,.12)}
v13B(v13Steel,-25,3.18,343,33,.18,3.1);v13B(v13Gold,-25,3.34,343,33,.16,3.3);v13Sign('प्लेटफॉर्म १',-24,2.55,344.6,4.5,.45,0,'#243d52');
for(let [n,px,pz] of [['चाय और नाश्ता',-7.6,231],['अकोला बाजार',7.6,243],['मेडिकल स्टोर',7.6,281],['रेलवे टिकट काउंटर',-26,321]])action(px,pz,2.5,n+' · F',()=>message(n+' • आपका स्वागत है।'));
for(let [bx,bz,ang,title,sub,co] of [[-12,199,PI,'अकोला','WELCOME TO AKOLA','#245450'],[17,208,0,'GAWARGURU FARMS','ताज़ा • स्थानीय • स्वादिष्ट','#3b6544'],[-39,276,PI/2,'अकोला बाजार','कपड़े • खरीदारी • खानपान','#853b3c'],[38,276,-PI/2,'CITY MALL','Shopping  •  Food  •  Cinema','#21445e'],[-86,252,0,'चाय कट्टा','गरम चाय और नाश्ता','#885532'],[85,306,PI,'अकोला जंक्शन','रेलवे स्टेशन  →','#365870'],[16,319,PI,'KHAKATA','गाँव से शहर तक','#554659']])v14Billboard(bx,bz,ang,title,sub,co);
const shore16=trace([[-120,180],[-70,169],[-25,186],[40,177],[90,161],[151,166],[211,209],[242,276],[226,315],[191,342],[182,401],[146,454],[78,464],[31,503],[-28,518],[-104,496],[-127,439],[-194,404],[-240,357],[-250,287],[-220,255],[-199,210]],true,320)
const routes16=[],links16=[],trees16=[],outer16=[]
function land16(a,b){let hit=false;for(let i=1;i<shore16.length;i++){let [u,v]=shore16[i-1],[j,k]=shore16[i];if((v>b)!=(k>b)&&a<u+(j-u)*(b-v)/(k-v))hit=!hit}return hit}
function gap16(a,b,path){let d=1e6;for(let p of path)d=Math.min(d,(p[0]-a)**2+(p[1]-b)**2);return Math.sqrt(d)}
window.in16=(a,b)=>b>118&&(land16(a,b)||links16.some(p=>gap16(a,b,p)<4.65))
const bank16=new T.Shape(shore16.map(([a,b])=>new T.Vector2(a,-b)))
mesh(v13CityRoot,new T.ShapeGeometry(bank16),v13Ground,0,-.005,0,-PI/2)
function band16(chain,width,offset,h,m,parent=v13CityRoot){
 let pos=[],uv=[],idx=[],sum=0;chain.forEach(([a,b],i)=>{let l=chain[Math.max(i-1,0)],r=chain[Math.min(i+1,chain.length-1)],dx=r[0]-l[0],dz=r[1]-l[1],d=Math.hypot(dx,dz)||1;if(i)sum+=Math.hypot(a-l[0],b-l[1]);for(let q of [-1,1]){let s=offset+width*.5*q;pos.push(a+s*dz/d,h,b-s*dx/d);uv.push((q+1)/2,sum/10)}let j=i*2;if(i)idx.push(j-2,j,j-1,j-1,j,j+1)})
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(parent,g,m,0,0,0)
}
band16(shore16,4,0,-.06,v13Mat(0xb3a07b))
const sea16=new T.ShaderMaterial({uniforms:{t:atmosphere.t,dark:atmosphere.v9Lighting},vertexShader:'varying vec3 P;void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`
varying vec3 P;uniform float t,dark;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.1)))*43758.5);}
float n(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
void main(){vec2 q=P.xz;vec3 eye=normalize(cameraPosition-P);float r=n(q*vec2(.68,3.)+t*.42)+.52*n(q.yx*vec2(6.,1.4)-t*.7)+.22*n(q*11.+t);
vec3 normal=normalize(vec3(.14*(n(q*2.+t)-.5),1.,.24*(r-.86)));float f=pow(1.-max(0.,dot(normal,eye)),3.);
vec3 c=mix(vec3(.017,.115,.123),vec3(.038,.24,.235),n(q*.055)*.7+r*.18);
c=mix(c,vec3(.42,.62,.72),.13+f*.84);c+=vec3(1.,.82,.57)*pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(-.32,.33,.88)))),180.)*.93;
gl_FragColor=vec4(c*(1.-dark*.87),1.);}`})
mesh(street,new T.PlaneGeometry(1500,1500),sea16,0,-.215,100,-PI/2)
const street16=v15RoadMat,dash16=new T.MeshBasicMaterial({color:0xe6c279})
function boulevard16(points,bridge=false){
 let p=trace(points,false,Math.ceil(points.slice(1).reduce((t,[a,b],i)=>t+Math.hypot(a-points[i][0],b-points[i][1]),0)*1.45))
 routes16.push(p);trails.push([9,p,false]);if(bridge)links16.push(p)
 band16(p,10,0,.021,v13Concrete);band16(p,9,0,.044+routes16.length*.0006,street16)
 for(let q of [-1,1])band16(p,.095,q*4.1,.058,v13Line)
 for(let i=1;i<p.length;i++){let [a,b]=p[i],[u,v]=p[i-1],ang=Math.atan2(a-u,b-v),d=Math.hypot(a-u,b-v)
 if(i%10===4)v13B(dash16,a,.064,b,.12,.01,3,ang)
 if(i%31===15)v13Lamp(a+Math.cos(ang)*4.72,b-Math.sin(ang)*4.72,5.8)
 if(bridge&&i>9&&i<p.length-10){v13B(v13Concrete,a,-.24,b,9.9,.5,d+.24,ang)
 for(let q of [-1,1]){let X=a+q*4.7*Math.cos(ang),Z=b-q*4.7*Math.sin(ang);v13B(v13Steel,X,.89,Z,.12,.13,d+.12,ang);if(i%4===0)v13B(v13Concrete,X,.46,Z,.22,.91,.22,ang);block(X,Z,.5,.5)}}
 }return p
}
boulevard16([[-35,126],[-43,134],[-57,139],[-86,146],[-121,164],[-141,190],[-145,215]],true)
boulevard16([[32,126],[40,134],[56,139],[91,137],[126,156],[143,181],[145,215]],true)
for(let q of [-1,1]){
 let route=boulevard16([[q*98,215],[q*145,215],[q*179,235],[q*200,281],[q*178,307],[q*146,315],[q*98,315]])
 outer16.push(route)
 boulevard16([[q*98,265],[q*144,265],[q*200,281]])
 boulevard16([[q*145,215],[q*144,265],[q*146,315],[q*144,365],[q*98,365]])
}
outer16.push(boulevard16([[-98,365],[-94,409],[-67,450],[-21,471],[22,453],[53,417],[98,399],[98,365]]))
boulevard16([[0,387],[0,412],[-21,471]])
boulevard16([[-94,409],[-48,411],[0,412],[53,417],[119,422],[144,365]])
boulevard16([[-144,365],[-193,357],[-207,328],[-178,307]])
function safe16(a,b,r){return [[a-r,b-r],[a+r,b-r],[a-r,b+r],[a+r,b+r]].every(([x,z])=>land16(x,z))&&routes16.every(p=>gap16(a,b,p)>r+5.6)&&gap16(a,b,shore16)>r+3}
for(let a=-218;a<215;a+=18)for(let b=189;b<490;b+=18){
 if(Math.abs(a)<122&&b<400||!safe16(a,b,8.3)||v13Rand()<.09)continue;
 let h=9+v13Rand()*24;v13Building(a,b,15,15,h,Math.floor(v13Rand()*6),'',b%3?1:-1,['nadezhin0','nadezhin1','nadezhin3','moscow','nadezhin4','nadezhin5'][Math.floor(v13Rand()*6)])
}
for(let [name,a,b] of [['West River Bridge',-86,146],['East River Bridge',91,137],['Riverside Gardens',-193,357],['Lakeview Drive',200,281],['Akola Heights',-21,471],['South Avenue',53,417],['West Market',-145,215],['East Market',145,215]])v13Poi(name,a,b)
const leaf16=new T.IcosahedronGeometry(1,1),grove16=[]
for(let i=0;i<1800;i++){let a=v13Rand()*485-245,b=160+v13Rand()*355;if(Math.abs(a)<114&&b>188&&b<394||!land16(a,b)||routes16.some(p=>gap16(a,b,p)<6.3)||v15Buildings.some(o=>Math.abs(o.x-a)<o.w/2+2&&Math.abs(o.z-b)<o.d/2+2)||Math.abs(a)<8&&b<210)continue;
 let h=2+v13Rand()*3;trees16.push([a,b]);let obj=new T.Object3D();obj.position.set(a,0,b);obj.scale.setScalar(h);obj.rotation.y=i*2.399;obj.updateMatrix();grove16.push(obj.matrix.clone());}
for(let {g,m} of v8TreeGeometry[5]){let im=new T.InstancedMesh(g,m,grove16.length);grove16.forEach((q,i)=>im.setMatrixAt(i,q));im.computeBoundingSphere();v13CityRoot.add(im);}
// Project materials in metres, independent of the source meshes' missing UVs.
function coat16(m,kind){
 m.customProgramCacheKey=()=>kind
 m.onBeforeCompile=s=>{
 s.uniforms.night16=atmosphere.v9Lighting;s.uniforms.rain16=atmosphere.rainRoad
 s.vertexShader='varying vec3 w16; varying vec3 norm16;\n'+s.vertexShader.replace('#include <project_vertex>','w16=(modelMatrix*vec4(transformed,1.)).xyz;norm16=normalize(mat3(modelMatrix)*normal);\n#include <project_vertex>')
 s.fragmentShader='varying vec3 w16; varying vec3 norm16;uniform float night16,rain16;float rnd16(vec2 p){return fract(sin(dot(p,vec2(17.31,91.43)))*21539.17);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='wall'?`
 vec2 face16=vec2(abs(norm16.x)>.67?w16.z:w16.x,w16.y);
 vec2 tile16=face16/vec2(2.75,3.08);vec2 cell16=fract(tile16);float seed16=rnd16(floor(tile16));
 diffuseColor.rgb*=.94+.06*rnd16(floor(face16*19.));
 if(abs(norm16.y)<.25&&w16.y>1.3){
 vec2 edge16=abs(cell16-.5);float border16=max(edge16.x*1.08,edge16.y);
 if(border16<.325){vec3 win16=mix(vec3(.032,.064,.084),vec3(.19,.31,.39),cell16.y*.78+seed16*.22);
 if(seed16>.62)win16=mix(win16,vec3(1.,.64,.24),night16);
 diffuseColor.rgb=border16>.292||edge16.x<.014?vec3(.105,.12,.12):win16;}
 if(cell16.y<.045)diffuseColor.rgb*=.61;
 }` : kind==='grass'?`
 vec2 p16=w16.xz;diffuseColor.rgb*=.78+.12*sin(p16.x*.4+sin(p16.y))+.09*cos(p16.y*.54)+.21*rnd16(floor(p16*18.));`:`
 vec2 p16=w16.xz;float grain16=rnd16(floor(p16*75.));float grime16=sin(p16.x*.43+sin(p16.y*.39))*cos(p16.y*.76);
 diffuseColor.rgb*=.88+.26*grain16+.1*grime16;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.61,.73,.88),rain16);
 float line16=abs(sin(p16.x*.41+p16.y*.33+sin(p16.y*1.75)*.31+sin(p16.x*7.)*.07));
 if(line16<.012&&grime16>.27)diffuseColor.rgb*=.48;`))
 if(kind==='wall')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(night16>.05 && diffuseColor.r>.62 && diffuseColor.b<.33)totalEmissiveRadiance+=diffuseColor.rgb*night16*.85;')
 }}
for(let mat of v15TintMats.values())coat16(mat,'wall')
coat16(v13Ground,'grass');coat16(street16,'road');coat16(v15RoadMat,'road')
let shade16=document.createElement('canvas');shade16.width=shade16.height=128;let pen16=shade16.getContext('2d'),grad16=pen16.createRadialGradient(64,64,3,64,64,64);grad16.addColorStop(0,'#081822ba');grad16.addColorStop(.58,'#08182270');grad16.addColorStop(1,'#08182200');pen16.fillStyle=grad16;pen16.fillRect(0,0,128,128)
let shadows16=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade16),transparent:true,depthWrite:false}),trees16.length+v15Buildings.length)
;[...v15Buildings.map(o=>[o.x,o.z,o.w*1.95,o.d*1.9,.255]),...trees16.map(([a,b])=>[a,b,7,6,.009])].forEach(([a,b,w,d,h],i)=>{let o=new T.Object3D();o.position.set(a+1,h,b+1);o.rotation.x=-PI/2;o.scale.set(w,d,1);o.updateMatrix();shadows16.setMatrixAt(i,o.matrix)});v13CityRoot.add(shadows16)

for(let [m,arr] of v13CityBatches){let im=new T.InstancedMesh(v13CityGeo,m,arr.length);arr.forEach((q,i)=>im.setMatrixAt(i,q));im.computeBoundingSphere();im.receiveShadow=true;v13CityRoot.add(im);}v13CityBatches.clear();
// Complete Traffic Rider pack: one moving instance of each distinct model.
const v15Routes=[[-98,0,215,265],[-52,52,215,265],[0,98,215,265],[-98,-52,265,315],[-52,52,265,315],[52,98,265,315],[-98,-52,315,365],[0,52,315,365],[-52,0,315,365],[52,98,315,365],[-98,98,215,315],[-98,98,215,365]];
function v15Loop(rect,reverse,radius){
 let [x0,x1,z0,z1]=rect,l=2.5,pts=reverse?[[x0-l,z0-l],[x0-l,z1+l],[x1+l,z1+l],[x1+l,z0-l]]:[[x0+l,z0+l],[x1-l,z0+l],[x1-l,z1-l],[x0+l,z1-l]];
 let path=[];
 const norm=(a,b)=>{let len=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/len,(b[1]-a[1])/len]};
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 let corner=pts.map((p,i)=>{let a=norm(p,pts[(i+3)%4]),b=norm(p,pts[(i+1)%4]);return {p,in:[p[0]+a[0]*radius,p[1]+a[1]*radius],out:[p[0]+b[0]*radius,p[1]+b[1]*radius]}});
 for(let i=0;i<4;i++){let a=corner[i],b=corner[(i+1)%4];let n=Math.max(5,Math.ceil(radius*3));for(let j=0;j<n;j++){let t=j/n;path.push(lerp(lerp(a.in,a.p,t),lerp(a.p,a.out,t),t))}
  let count=Math.max(2,Math.ceil(Math.hypot(a.out[0]-b.in[0],a.out[1]-b.in[1])/.72));for(let j=0;j<count;j++)path.push(lerp(a.out,b.in,j/count))
 }path.push(path[0].slice());return path;
}
function v15NewVehicle(data,index){
 const kind=data.large?'truck':'car',size=data.size,[w,h,l]=size;
 // Keep seated heads inside compact cabins, preserving distinct source proportions.
 if(h<1.7){data.seat=[w*.18,Math.min(data.seat[1],h-.86),data.seat[2]*.62];}else data.seat[0]*=.89;
 // Put full-length tractor trailers on wide perimeter circuits; other cars cover every district.
 let routeIdx=data.long?10+(index%2):index%10,path=v15Loop(v15Routes[routeIdx],index%2===1,data.long?5.7:data.large?4.1:2.8),len=path.length;
 if([2,3,5,6,7,8].includes(index)){let route=outer16[index%3],rev=index%2===0;path=route.concat(route.slice(1,-1).reverse()).map(([a,b],i,ps)=>{let A=ps[(i+ps.length-1)%ps.length],B=ps[(i+1)%ps.length],dx=B[0]-A[0],dz=B[1]-A[1],d=Math.hypot(dx,dz)||1;return [a+dz/d*2,b-dx/d*2]});path.push(path[0]);len=path.length}
 let start=Math.floor((.12+(index*.383)%0.76)*len);let choices=Array.from({length:50},(_,i)=>(start+i*Math.floor(len/50+1))%(len-1));
 let safe=choices.find(j=>v13City.traffic.every(o=>Math.hypot(path[j][0]-o.f.u,path[j][1]-o.f.v)>(l+o.data.size[2])/2+3.3));
 if(safe===undefined)safe=start;
 let f=routeFollower({path,stops:[]},data.large?5.2+(index%3)*.35:6.5+(index%4)*.45,0,safe),model=group(street),wheels=[];
 for(let [k,g] of Object.entries(data.body))v15Mesh(model,'veh'+data.id+k,g,k==='glass'?v15VehicleGlass:v15VehiclePaint);
 for(let [i,q] of data.wheels.entries()){let wheel=v15Mesh(model,'veh'+data.id+'wheel'+i,q.g,v15TrafficWheel);wheel.position.set(...q.p);let pivot=group(model,...q.p);model.remove(wheel);pivot.add(wheel);wheel.position.set(0,0,0);wheels.push({wheel,pivot,front:q.p[2]>0,rad:q.r})}
 model.userData.v15Vehicle=data.name;f.v15Length=l;f.v15Width=w;
 // Segmented oriented approximation gives long trucks working collision without the old car-sized collider.
 let count=Math.ceil(l/1.7);f.solids=Array.from({length:count},()=>[f.u,f.v,w*.48,l/count*.51]);blocks.push(...f.solids);
 let entry={model,f,kind,data,wheels,rig:null,passenger:null,parked:false,index,initial:[f.u,f.v],distance:0};v13City.traffic.push(entry);v15VehicleSet.push(entry);
 v11Register(f,kind,l/2,w/2,()=>!entry.parked);
 v9VehicleLights(model,[w*.36,h*.33,l*.50-.035,h*.35,-l*.50+.025,Math.min(.17,w*.082),data.large?28:23],()=>model.visible);
 action(()=>f.u,()=>f.v,Math.max(3.5,l/2+1.6),data.name+' · I चलाएँ',()=>v15Drive(entry,false),'KeyI');
 action(()=>f.u,()=>f.v,Math.max(3.5,l/2+1.6),data.name+' · U बैठें',()=>v15Drive(entry,true),'KeyU');
 v15PoseVehicle(entry);return entry
}
function v15PoseVehicle(o){
 let f=o.f,[w,h,l]=o.data.size,sin=Math.sin(f.heading),cos=Math.cos(f.heading);o.model.position.set(f.u,ridgeHeight(f.u,f.v)+.035,f.v);o.model.rotation.y=f.heading;
 let n=f.solids.length,dl=l/n;
 for(let i=0;i<n;i++){let q=(i+.5-n/2)*dl,b=f.solids[i];b[0]=f.u+sin*q;b[1]=f.v+cos*q;b[2]=Math.abs(cos)*w*.49+Math.abs(sin)*dl*.50;b[3]=Math.abs(sin)*w*.49+Math.abs(cos)*dl*.50;}
}
function v15Drive(o,passenger){
 if(controlled||mounted)return;let {f,model,data}=o,vel=0;f.manual=!passenger;
 // Joining a parked AI vehicle resumes the closest valid point on its route.
 if(passenger&&o.parked){let n=f.route.reduce((best,p,i)=>Math.hypot(p[0]-f.u,p[1]-f.v)<Math.hypot(f.route[best][0]-f.u,f.route[best][1]-f.v)?i:best,0);if(Math.hypot(f.route[n][0]-f.u,f.route[n][1]-f.v)<4){f.i=n;o.parked=false}}
 pilot({name:data.name,vehicle:{f,model,height:data.size[1],passenger,v13Kind:'car',v15Seat:[passenger?-data.seat[0]:data.seat[0],data.seat[1],data.seat[2]]},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
   if(!passenger){let t=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(t);vel+=(t*(data.large?8.6:14)*(1+.24*boost)-vel)*Math.min(1,dt*(3+boost));if(keys.Space)vel*=Math.max(0,1-dt*10);let a=f.heading+(+!!keys.KeyA-+!!keys.KeyD)*dt*(data.long?.68:1.25)*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1),u=f.u+Math.sin(a)*vel*dt,v=f.v+Math.cos(a)*vel*dt;
    let half=data.size[2]*.42,rr=data.size[0]*.44,fit=true;
    let count=Math.ceil(data.size[2]/1.3);fit=true;for(let i=0;i<count;i++){let q=-half+2*half*i/Math.max(1,count-1);if(!v7OwnClear(f,u+Math.sin(a)*q,v+Math.cos(a)*q,rr)){fit=false;break}}
    if(fit&&v8Victims().some(p=>{let q=p.root.position,dx=q.x-u,dz=q.z-v;return Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<data.size[2]/2+.35&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<data.size[0]/2+.35}))fit=false;if(fit){f.u=u;f.v=v;f.heading=a}else vel=0;f.speed=Math.abs(vel);f.v15Reverse=vel<0;v15PoseVehicle(o);
   }
   x=f.u;z=f.v;yaw=f.heading+PI;where(x,z,yaw);
 },exit(){
   f.manual=false;f.speed=0;f.v15Reverse=false;let shift=data.size[0]*.5+.72;
   outer:for(let q of [0,.95,-.95,2,-2])for(let d of [shift,-shift,shift+1,-shift-1,shift+2,-shift-2]){let u=f.u+Math.cos(f.heading)*d+Math.sin(f.heading)*q,v=f.v-Math.sin(f.heading)*d+Math.cos(f.heading)*q;if(clearAt(u,v,.32,null)){x=u;z=v;break outer}}
   yaw=f.heading+PI;pitch=0;if(!passenger)o.parked=true;
 }});
}
function v15TickVehicle(o,dt,visible){
 let f=o.f,model=o.model;model.visible=visible;let dist=flight?camera.position.distanceTo(model.position):Math.hypot(x-f.u,z-f.v),close=visible&&dist<45;
 if(visible&&dist<110)for(let q of o.wheels){q.wheel.rotation.x+=(f.v15Reverse?-1:1)*f.speed*dt/q.rad;if(q.front)q.pivot.rotation.y+=( (f.manual?(+!!keys.KeyA-+!!keys.KeyD)*.45:(f.steer||0))-q.pivot.rotation.y)*Math.min(1,dt*8);}
 if(close&&!o.rig){o.rig=makeAvatar(street,true);styleVillager(o.rig,o.index+6);o.rig.r.scale.multiplyScalar(o.data.large?.88:.77)}
 if(o.rig){o.rig.r.visible=close&&!(controlled?.vehicle?.f===f&&!controlled.vehicle.passenger);if(o.rig.r.visible)v7Sit(o.rig,model,o.data.seat,dt)}
 if(!o.data.large&&o.index%3===0){if(close&&!o.passenger){o.passenger=makeAvatar(street,true);styleVillager(o.passenger,o.index+24);o.passenger.r.scale.multiplyScalar(.77)}if(o.passenger){o.passenger.r.visible=close&&!(controlled?.vehicle?.f===f&&controlled.vehicle.passenger);if(o.passenger.r.visible)v7Sit(o.passenger,model,[-o.data.seat[0],o.data.seat[1],o.data.seat[2]],dt)}}
 if(!o.parked)o.distance+=f.speed*dt;
}
function v15RailHold(f){
 if(Math.abs(f.u)<5.25||Math.abs(Math.cos(f.heading))<.7)return false;
 let sign=Math.cos(f.heading)>0?1:-1,dist=sign>0?350-f.v:f.v-354,front=f.v15Length/2;
 if(dist<1||dist>front+5)return false;
 let train=v13TrainState,dx=train.u-f.u;
 return Math.abs(dx)<22||Math.abs(dx+train.dir*12)<22
}

for(let [i,a] of v15Assets.vehicles.entries())v15NewVehicle(a,i);
// Railway: four coach train, moves between map edges and pauses at the station.
const v13Train=group(street),v13TrainParts=[],v13TrainState={u:-85,v:350,speed:6,dir:1,wait:0,served:false};
for(let i=0;i<4;i++){let p=group(v13Train,(1.5-i)*8.7,0,0);box(p,(i===0||i===3)?0x355578:0x527c92,0,1.66,0,8.1,2.25,2.65);box(p,0xd9d4c5,0,2.88,0,8.18,.3,2.75);box(p,0xd9c297,0,1.0,0,8.18,.29,2.69);
for(let q of [-1,1])for(let j=0;j<6;j++){box(p,v13Dark,-3.2+j*1.25,1.97,q*1.34,.86,.75,.035);box(p,0x9ac3d0,-3.2+j*1.25,2.0,q*1.366,.70,.59,.018)}
for(let x of [-2.6,2.6])for(let q of [-1,1])cyl(p,v13Dark,x,.45,q*.92,.41,.41,.18,14,PI/2);v13TrainParts.push(p)}
v13Train.position.set(-85,.03,350);v13City.train=v13TrainState;v13TrainState.solids=Array.from({length:4},()=>[9999,9999,4.2,1.3]);blocks.push(...v13TrainState.solids);window.v13SkipBlock=(b,u,v)=>Math.abs(u)<5.25&&v13FlyHeight(v)>3.7&&v13TrainState.solids.includes(b);
v14SpawnPeople();
const v13OriginalRidge=ridgeSample;ridgeSample=(u,v)=>Math.abs(u)<5.25&&v>=320&&v<=386?v13FlyHeight(v):Math.abs(u)<5.25&&v>=129&&v<=209?v15BridgeHeight(v):v13OriginalRidge(u,v);
function v13Update(dt){
 const aerialCity=flight&&(kh21Lift>=.42||z>65);let near=flight?aerialCity:z>65;v13CityRoot.visible=near;
 v13Train.visible=near;let t=v13TrainState;if(t.wait>0)t.wait=Math.max(0,t.wait-dt);else{const next=t.u+t.dir*dt*8;if(!window.kh27TrainClear||window.kh27TrainClear(t,next))t.u=next;if(!t.served&&Math.abs(t.u+18)<1.4){t.wait=8;t.served=true}if(t.u>88||t.u< -88){t.dir*=-1;t.served=false;}}
 v13Train.position.x=t.u;v13Train.rotation.y=0;for(let i=0;i<4;i++){let b=t.solids[i];b[0]=t.u+(1.5-i)*8.7;b[1]=350;}
 // The elevated flyover is right above the railway; do not apply train collision on its deck.
 v14TrafficTick(dt);
 v13Bulb.emissiveIntensity=v9Night*1.6;v13Asphalt.roughness=.87-wetLevel*.52;
 v15CityObjects(dt);light19();villageSun19();
 for(let o of v13City.traffic){let f=o.f;
  if(!f.manual&&!o.parked){let ahead=(x-f.u)*Math.sin(f.heading)+(z-f.v)*Math.cos(f.heading),cross=Math.abs((x-f.u)*Math.cos(f.heading)-(z-f.v)*Math.sin(f.heading));
   let stop=!flight&&controlled?.vehicle?.f!==f&&ahead>0&&ahead<f.v15Length/2+2.8&&cross<f.v15Width/2+.45;
   stop=stop||window.v14TrafficHold(f,o.kind);f.step(dt,stop);v15PoseVehicle(o);
  }
  v15TickVehicle(o,dt,near);
 }
}

// V13 world map: one coordinate projection for full map and radar, no illustrated/guessed atlas.
let v13MapCenter={x:-8,z:104},v13MapZoom=1,v13MapSelected=null,v13Waypoint=null,v13MapMode='all',v13MapDrag=null,v13MapProject=null,v13MapHits=[];
const v13MapWrap=$('atlasWrap');v13MapWrap.classList.add('v13MapWrap');v13MapWrap.querySelector('aside').hidden=true;v13MapWrap.querySelector('footer').hidden=true;focusPin.hidden=true;
const v13MapTop=document.createElement('div');v13MapTop.className='v13MapTop';v13MapTop.innerHTML='<div><h2>MAP</h2></div><div class="v13MapModes"><button data-map="all" class="active">All</button><button data-map="shops">Shops</button><button data-map="activities">Activities</button><button data-map="travel">Fast Travel</button></div><button id="v13MapClose" type="button" aria-label="Close map" title="Close map (Esc or M)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';v13MapWrap.append(v13MapTop);
const v13MapTools=document.createElement('div');v13MapTools.className='v13MapTools';v13MapTools.innerHTML='<button id="v13MapPlus" title="Zoom in">+</button><button id="v13MapMinus" title="Zoom out">−</button><button id="v13MapHere" title="Center on player">◎</button><button id="v13MapFit" title="Fit full world">⛶</button>';v13MapWrap.append(v13MapTools);
// Same compact arcade gear glyph for the Canvas atlas and its accessible DOM legend.
const v36GearGlyph=[[1,2],[10,2],[12,3.5],[12,5.3],[7,5.3],[5.4,8.6],[3,8.6],[3.9,5.3],[1,5.3]];
const v36GearSVG='<svg viewBox="0 0 13 10" aria-hidden="true" focusable="false"><polygon points="'+v36GearGlyph.map(p=>p.join(',')).join(' ')+'"/></svg>';
const v36IsGearShop=o=>/^Paan\s+Tapri\b/i.test(String(o?.name||''));
function v36DrawGearGlyph(k,x,y,scale=1){
 k.beginPath();v36GearGlyph.forEach(([u,v],i)=>{k[i?'lineTo':'moveTo'](x+(u-6.5)*scale,y+(v-5)*scale)});k.closePath();k.fillStyle='#fff0bc';k.fill();
}
const v13Legend=document.createElement('div');v13Legend.className='v13MapLegend';v13Legend.innerHTML='<span><b style="color:#5ad4ff">▲</b> Player</span><span><b style="color:#f5c56d">●</b> Places</span><span><b style="color:#60dfae">●</b> Live traffic</span><span><b style="color:#d8ba86">━</b> Roads</span><span><b style="color:#cba5e3">━</b> Railway</span><span><b style="color:#ff8694">◆</b> Waypoint</span><small>Drag to pan · scroll to zoom · pick a place</small><span class="v36AtlasGear">'+v36GearSVG+'<span>Gear &amp; Ammo</span></span><span class="v25AtlasDrain"><b>◆</b> Storm drains</span><span class="v24AtlasSurvey" title="Landscape outside the village is reference artwork only">Survey terrain is non-playable</span>';v13MapWrap.append(v13Legend);
const v13MapCard=document.createElement('div');v13MapCard.className='v13MapCard';v13MapCard.hidden=true;v13MapCard.innerHTML='<div class="v13CardTop"><span id="v13MapPlace"></span><button id="v13MapDismiss">×</button></div><p id="v13MapDistance"></p><div><button id="v13SetPoint">Set waypoint</button><button id="v13FastTravel">Visit place</button></div>';v13MapWrap.append(v13MapCard);
const v13MapTheme={water:'#153a49',land:'#77845c',city:'#8b9482',road:'#d1c3a3',roadBorder:'#434c44',dirt:'#a5916c',field:'#738254',building:'#8f9290',rail:'#bca9a1',marker:'#eac481'};
const v13MapCityRoads=v13City.roads;const v13VillageFootprints=blocks.filter(([a,b,w,d])=>b<150&&w>=1.5&&d>=1.5&&w*d<135).map(([x,z,w,d])=>({x,z,w:2*w,d:2*d}));
const v13MapPoi=()=>stops.filter(o=>Number.isFinite(o.a)&&Number.isFinite(o.b));
function v13MapPath(k,chain,project){if(!chain.length)return;k.beginPath();chain.forEach(([x,z],i)=>{let [a,b]=project(x,z);i?k.lineTo(a,b):k.moveTo(a,b)});}
function v13MapRect(k,project,x,z,w,d,fill,stroke){let [a,b]=project(x-w/2,z-d/2),[c,e]=project(x+w/2,z+d/2);k.fillStyle=fill;k.fillRect(a,b,c-a,e-b);if(stroke){k.strokeStyle=stroke;k.lineWidth=.7;k.strokeRect(a,b,c-a,e-b)}}
function v13MapFeatures(k,project,scale,detail=true,isRadar=false){
 const theme=v13MapTheme,rect=(x,z,w,d,c,s)=>v13MapRect(k,project,x,z,w,d,c,s);
 k.lineJoin='round';k.lineCap='round';v13MapPath(k,boundsPath,project);k.closePath();k.fillStyle=theme.land;k.fill();k.lineWidth=1.8;k.strokeStyle='#90a67d';k.stroke();
 v13MapPath(k,shore16,project);k.fillStyle=theme.city;k.fill();rect(0,169,10.8,54,'#9b9b93');
 // Actual cultivation plots, blocks and major water features.
 for(let [a,b,w,h] of ways)rect(a,b,w,h,theme.road);for(let [a,b,w,h] of fields)rect(a,b,w,h,theme.field,'#566b45');
 for(let q of v13City.parks)rect(q.x,q.z,q.w,q.d,q.type==='park'?'#59764e':'#777c76');
 for(let i=0;i<treeSpots.length;i+=2){let [a,b]=treeSpots[i],p=project(a,b);k.fillStyle='#364b3a';k.beginPath();k.arc(...p,Math.max(1,scale*.8),0,PI*2);k.fill()}
 let p=project(-184,-66);k.fillStyle='#45849c';k.beginPath();k.ellipse(p[0],p[1],9.7*scale,13*scale,0,0,PI*2);k.fill();
 // Real ridge path and all existing lane traces, plus new urban grid.
 for(let [w,path,dirt] of trails){v13MapPath(k,path,project);k.lineWidth=Math.max(1,w*scale);k.strokeStyle=theme.road;k.stroke();v13MapPath(k,path,project);k.lineWidth=Math.max(.7,w*scale);k.strokeStyle=dirt?theme.dirt:theme.road;k.stroke()}
 v13MapPath(k,hillRoad,project);k.lineWidth=6*scale+1.6;k.strokeStyle=theme.roadBorder;k.stroke();v13MapPath(k,hillRoad,project);k.lineWidth=6*scale;k.strokeStyle='#ddd2b5';k.stroke();
 for(const r of v13MapCityRoads){if(!r.fly)continue;rect(r.x,r.z,r.w,r.d,'#dfc99c','#6a5c4b')}
 for(const a of v13VillageFootprints)rect(a.x,a.z,a.w,a.d,'#9c9c83','#555d51');for(const a of v13City.footprints)rect(a.x,a.z,a.w,a.d,a.type==='shop'?'#b7b5a8':'#9cabb2','#464d51');
 for(const rail of v13City.rail){v13MapPath(k,rail,project);k.strokeStyle='#2f293b';k.lineWidth=3.4*scale;k.stroke();v13MapPath(k,rail,project);k.strokeStyle=theme.rail;k.lineWidth=Math.max(1,1.1*scale);k.setLineDash([Math.max(2,2*scale),Math.max(2,2*scale)]);k.stroke();k.setLineDash([])}
 // Draw flyover above the mapped railway with the same footprint as 3D ramp.
 rect(0,353,10.5,66,'#d5cbb5','#605f56');
 if(!isRadar){for(let [x,z,label] of [[-111,-128,'KHAKATA VILLAGE'],[0,189,'CITY LINK'],[0,201,'AKOLA CITY']]){let p=project(x,z);k.fillStyle='#f4f5e5c9';k.font='800 '+Math.min(19,Math.max(10,scale*5))+'px system-ui';k.textAlign='center';k.fillText(label,...p)}}
}
function v13MapLive(k,project,scale,isRadar=false){
 const dot=(x,z,c,r=3)=>{let [a,b]=project(x,z);k.beginPath();k.fillStyle=c;k.arc(a,b,r,0,2*PI);k.fill();k.strokeStyle='#142533';k.lineWidth=.8;k.stroke()};
 for(let b of rides)dot(b.x,b.z,'#77b9eb',isRadar?1.7:2.5);
 for(let f of [busLife,autoLife,garbage,...parkedAutoFleet.map(a=>a.f),...v13City.traffic.map(a=>a.f)])if(Number.isFinite(f.u)&&Number.isFinite(f.v))dot(f.u,f.v,'#72e4b5',isRadar?2.1:3);
 for(let a of v9Animals)dot(a.u,a.v,'#c5a879',isRadar?1:1.3);for(let p of folk)if(!p.mintReplacement&&!p.khRainHidden){let v=p.root.position;dot(v.x,v.z,'#e1e0b88f',isRadar?1:1.35)}
 for(let i=0;i<4;i++){let t=v13TrainState;dot(t.u+(1.5-i)*8.7,350,'#d8b3fb',isRadar?2:3)}
}
function v13Arrow(k,p,heading,size=12){k.save();k.translate(...p);k.rotate(-heading);k.beginPath();k.moveTo(0,-size);k.lineTo(size*.65,size*.75);k.lineTo(0,size*.38);k.lineTo(-size*.65,size*.75);k.closePath();k.fillStyle='#5ad4ff';k.fill();k.strokeStyle='#fff';k.lineWidth=1.7;k.stroke();k.restore();}
function v13MapWay(k,project){if(!v13Waypoint)return;const p=project(v13Waypoint.x,v13Waypoint.z);k.save();k.translate(...p);k.rotate(PI/4);k.fillStyle='#ff7585';k.fillRect(-5,-5,10,10);k.strokeStyle='#fff';k.strokeRect(-5,-5,10,10);k.restore();}
function v13PaintMap(){
 const W=innerWidth,H=innerHeight,dpr=Math.min(1.65,devicePixelRatio||1);atlas.width=Math.round(W*dpr);atlas.height=Math.round(H*dpr);atlas.style.width=W+'px';atlas.style.height=H+'px';
 let k=atlas.getContext('2d');k.scale(dpr,dpr);k.fillStyle=v13MapTheme.water;k.fillRect(0,0,W,H);
 let fit=Math.min((W-64)/490,(H-135)/579),scale=Math.max(.25,fit*v13MapZoom),cx=W/2,cy=H/2+15;
 const project=(x,z)=>[cx+(x-v13MapCenter.x)*scale,cy+(z-v13MapCenter.z)*scale];v13MapProject={project,scale,cx,cy};v13MapHits=[];
 k.strokeStyle='#bcbec40e';k.lineWidth=1;for(let a=-500;a<=500;a+=25){let p=project(a,0);k.beginPath();k.moveTo(p[0],0);k.lineTo(p[0],H);k.stroke()}for(let b=-400;b<650;b+=25){let p=project(0,b);k.beginPath();k.moveTo(0,p[1]);k.lineTo(W,p[1]);k.stroke()}
 v13MapFeatures(k,project,scale,true);v13MapLive(k,project,scale);let labels=[];
 const visible=(a,b)=>a>8&&a<W-8&&b>68&&b<H-76;
 let sorted=v13MapPoi().slice().sort((a,b)=>(a.b>=190?0:1)-(b.b>=190?0:1));
 for(let o of sorted){let p=project(o.a,o.b);if(!visible(...p))continue;let major=o.b>=190||/Home|Gate|Chowk|School|Mandir|Stand|Salon|Farm|Panchayat|Bank|Lake|Ghat/i.test(o.name);let r=major?4.6:3.1;k.beginPath();k.fillStyle=o===v13MapSelected?'#ffffff':'#ffd079';k.arc(...p,r,0,2*PI);k.fill();k.strokeStyle='#24332d';k.lineWidth=1.2;k.stroke();v13MapHits.push({o,p,rad:10});
  if(!major&&v13MapZoom<1.8)continue;let label=o.name.replace(' • ',' · '),font=v13MapZoom<1.3?10:12;k.font='600 '+font+'px system-ui';let w=k.measureText(label).width+6;let px=p[0]+7,py=p[1]-6,bb=[px,py-8,px+w,py+5];if(labels.some(a=>!(bb[2]<a[0]||bb[0]>a[2]||bb[3]<a[1]||bb[1]>a[3])))continue;labels.push(bb);k.textAlign='left';k.lineWidth=3;k.strokeStyle='#182a2be8';k.strokeText(label,px,py+4);k.fillStyle='#f1eadb';k.fillText(label,px,py+4)
 }
 v13MapWay(k,project);v13Arrow(k,project(x,z),yaw,12);
 k.fillStyle='#cde9ea';k.font='600 12px system-ui';k.textAlign='center';k.fillText('N ↑',W-45,103);
 k.strokeStyle='#e1d9c6';k.lineWidth=2;let bar=50*scale;k.beginPath();k.moveTo(W-26-bar,H-78);k.lineTo(W-26,H-78);k.stroke();k.fillStyle='#e1d9c6';k.font='11px system-ui';k.fillText('50 m',W-26-bar/2,H-84);
}
// Survey context is paint only: no change to boundsPath, physics, world coordinates or stops.
const v22AtlasSource={x:-448,z:-1000,w:896,h:2240,density:1.42};
// A viewport-size-independent camera guard. It clamps translation at the edge of
// the survey, never clips/repositions actual world geometry or travel coordinates.
function v25AtlasCamera(W,H,cx,cy,wide,fit,zoom,center){
 const {x,z,w,h}=v22AtlasSource,pad=8;
 const lower=Math.max(.70,(wide?H:W)/((w-2*pad)*fit),(wide?W:H)/((h-2*pad)*fit));
 const upper=Math.max(7,lower),zv=T.MathUtils.clamp(zoom,lower,upper),scale=fit*zv;
 const a=wide?H-cy:cx,b=wide?cy:W-cx,c=wide?cx:cy,d=wide?W-cx:H-cy;
 const inside=(value,min,max)=>min<=max?T.MathUtils.clamp(value,min,max):(min+max)*.5;
 center.x=inside(center.x,x+pad+a/scale,x+w-pad-b/scale);
 center.z=inside(center.z,z+pad+c/scale,z+h-pad-d/scale);
 return {zoom:zv,scale,lower,upper};
}
const v25DrainMark=o=>o.feature==='drain'&&Number.isFinite(o.markA)&&Number.isFinite(o.markB)?[o.markA,o.markB]:[o.a,o.b];

function v24MainlandOutline(){
 const nearest=(a,b)=>boundsPath.reduce((best,[x,z],i)=>Math.hypot(x-a,z-b)<best[0]?[Math.hypot(x-a,z-b),i]:best,[Infinity,0])[1];
 const a=nearest(-228,-132),b=nearest(219,-106);
 if(a>=b)return boundsPath;
 const sweep=trace([boundsPath[a],[-255,-145],[-302,-158],[-345,-192],[-393,-288],[-465,-455],[-508,-649],[-531,-897],[-529,-1195],[-199,-1300],[290,-1300],[532,-1195],[519,-897],[503,-625],[462,-447],[405,-293],[339,-194],[291,-145],[251,-118],boundsPath[b]],false,218);
 return [...boundsPath.slice(0,a+1),...sweep.slice(1,-1),...boundsPath.slice(b)];
}
let v22AtlasCache=null;
function v22AtlasBase(){
 if(v22AtlasCache)return v22AtlasCache;
 const {x:X,z:Z,w:W,h:H,density}=v22AtlasSource,D=matchMedia('(pointer:coarse)').matches?Math.min(1.08,density):density,c=document.createElement('canvas');c.width=Math.round(W*D);c.height=Math.round(H*D);
 let k=c.getContext('2d',{willReadFrequently:true});const pr=(x,z)=>[x,z],world=()=>k.setTransform(c.width/W,0,0,c.height/H,-X*c.width/W,-Z*c.height/H);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
 const rnd=(x,z)=>{let h=Math.imul(x,73856093)^Math.imul(z,19349663);h=Math.imul(h^(h>>>16),2246822519);return (h>>>0)/4294967295};
 const noise=(x,z)=>{let a=Math.floor(x),b=Math.floor(z),t=x-a,u=z-b;t=t*t*(3-2*t);u=u*u*(3-2*u);return mix(mix(rnd(a,b),rnd(a+1,b),t),mix(rnd(a,b+1),rnd(a+1,b+1),t),u)};
 const fillPath=(path)=>{v13MapPath(k,path,pr);k.closePath()};
 function stroke(path,w,color,closed=false){v13MapPath(k,path,pr);if(closed)k.closePath();k.lineWidth=w;k.strokeStyle=color;k.stroke()}
 const mainland=v24MainlandOutline(),landLayers=[{path:mainland,city:false},{path:shore16,city:true}];
 world();k.lineJoin=k.lineCap='round';
 let sea=k.createLinearGradient(-302,-222,302,576);sea.addColorStop(0,'#103344');sea.addColorStop(.31,'#1c5767');sea.addColorStop(.65,'#12506a');sea.addColorStop(1,'#0a2a41');k.fillStyle=sea;k.fillRect(X,Z,W,H);
 // Subtle tidal striation, then shallow water and sand against the true island outlines.
 for(let i=0;i<1700;i++){let x=X+rnd(i,108)*W,z=Z+rnd(i,109)*H;k.strokeStyle=i%3?'#a4dfd509':'#071d290b';k.lineWidth=.35+rnd(i,7);k.beginPath();k.moveTo(x,z);k.lineTo(x+5+rnd(i,9)*19,z+1+rnd(i,10)*5);k.stroke()}
 for(const {path} of landLayers){
  for(let w=60;w>=5;w-=2){const t=(60-w)/55;stroke(path,w,'rgba('+Math.round(20+98*t)+','+Math.round(99+65*t)+','+Math.round(120+45*t)+','+(.023+t*.024)+')',true)}
  stroke(path,5.5,'#b4ae8c9f',true);stroke(path,2.7,'#dfc49de8',true);
 }
 // Offline relief texture. Height samples use the engine terrain, while noise only styles the surface.
 const tex=document.createElement('canvas'), N=530,M=1140;tex.width=N;tex.height=M;const tc=tex.getContext('2d'),sample=tc.createImageData(N,M), heights=new Float32Array(N*M);
 const g=(x,z,a,b,rx,rz)=>Math.exp(-(((x-a)/rx)**2+((z-b)/rz)**2));
 const edge=(x,z)=>{const d=clamp((-z-176-9*(1+Math.sin(x*.045+z*.019)))/(76+16*Math.cos(x*.036)),0,1);return d*d*(3-2*d)};
 for(let j=0;j<M;j++){
  const z=Z+j*H/(M-1);
  for(let i=0;i<N;i++){const x=X+i*W/(N-1),real=x< -60&&z<126?Math.max(0,ridgeHeight(x,z)||0):0;
   const west=z< -176?edge(x,z):0;if(!west){heights[j*N+i]=real;continue;}
   const ridges=west*(g(x,z,-206,-255,106,124)*63+g(x,z,-285,-365,94,175)*46+g(x,z,222,-480,165,149)*29+g(x,z,-68,-564,145,131)*28+g(x,z,-296,-812,134,149)*37+g(x,z,262,-949,172,151)*22);
   heights[j*N+i]=real+ridges*(.64+.36*noise((x+z*.28)*.067,z*.044));
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const at=j*N+i,x=X+i*W/(N-1),z=Z+j*H/(M-1),e=heights[at];
  const dx=heights[j*N+Math.min(N-1,i+1)]-heights[j*N+Math.max(0,i-1)],dz=heights[Math.min(M-1,j+1)*N+i]-heights[Math.max(0,j-1)*N+i];
  const slope=Math.hypot(dx,dz)*.24,look=clamp((-dx*.51-dz*.75)/Math.sqrt(.87+dx*dx+dz*dz),-.6,.52);
  const fine=(rnd(i,j)-.5)*12,meadow=noise(x*.033,z*.033),grain=(noise(x*.44,z*.44)-.5)*24,
   strata=(noise((x+z*.32)*.35,z*.18)-.5)*29,treeCover=clamp((noise(x*.023+21,z*.023-11)-.44)*2.6,0,1),
   rockMix=clamp(e/78+slope*.28+strata*.006,0,.95),urban=clamp((z-159)/22,0,1);
  const west=z< -176?edge(x,z):0;
  const low=[110-6*west,119+8*west,74-6*west],green=[61-8*west,80+3*west,48-7*west],rock=[154,149,133],city=[108,114,101];
  const seam=clamp((slope-.5)*.9,0,.75)*strata;
  for(let q=0;q<3;q++)sample.data[at*4+q]=clamp(mix(mix(mix(low[q],green[q],treeCover),rock[q],rockMix),city[q],urban)+look*85+(meadow-.5)*32+fine+grain+seam,0,255);
  sample.data[at*4+3]=255;
 }
 tc.putImageData(sample,0,0);
 for(const {path} of landLayers){k.save();fillPath(path);k.clip();k.drawImage(tex,X,Z,W,H);k.restore();stroke(path,.9,'#e1d3ad79',true)}
 // Paint survey details on an unclipped tile. Composite just once under the two geographic masks.
 const survey=document.createElement('canvas'),surveyH=-129-Z;
 survey.width=Math.ceil(W*1.37);survey.height=Math.ceil(surveyH*1.37);
 const base=k;k=survey.getContext('2d',{willReadFrequently:true});
 k.setTransform(survey.width/W,0,0,survey.height/surveyH,-X*survey.width/W,-Z*survey.height/surveyH);
 k.lineJoin=k.lineCap='round';
 const riverControls=[[322,-186],[254,-224],[194,-249],[133,-255],[88,-277],[60,-309],[31,-319],[2,-304],[-40,-275],[-91,-269],[-130,-289],[-150,-325],[-174,-358],[-212,-367],[-256,-347],[-305,-362],[-365,-427]];
 const river=trace(riverControls,false,125);
 const fork=trace([[341,-982],[323,-901],[295,-846],[290,-771],[250,-719],[214,-678],[205,-628],[220,-585],[192,-544],[163,-501],[127,-484],[98,-446],[99,-420],[124,-386],[126,-346],[109,-302],[88,-277]],false,98);
 const riverDist=(x,z,path)=>{let d=Infinity;for(let i=0;i<path.length;i+=3){const p=path[i],dx=x-p[0],dz=z-p[1];d=Math.min(d,dx*dx+dz*dz)}return Math.sqrt(d)};
 function landPlot(points,color){k.beginPath();points.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b));k.closePath();k.fillStyle=color;k.fill()}
 // Local field blocks follow gently warped terraces; darker seams read as hedgerows, not roads.
 const paint=['#9a9a60','#817d48','#7c8c4a','#a49864','#a99f69','#6d874e','#8e8a58','#7f714c','#a78a55'];
 let fieldNo=0;
 for(let z=-977;z<-168;z+=25)for(let x=-424;x<=424;x+=27){
  const seed=fieldNo++,nz=z+Math.sin(x*.025+z*.012)*11+(.5-rnd(seed,174))*4,nx=x+Math.cos(z*.018)*4;
  const feather=clamp((-nz-157+15*Math.sin(nx*.064+z*.035))/58,0,1);
  if(nz>=-150||rnd(seed,318)>(.20+.80*feather)||riverDist(nx,nz,river)<15.5||riverDist(nx,nz,fork)<12)continue;
  if(nx< -107&&nz> -415&&rnd(seed,175)<.91||noise(nx*.018+3,nz*.018)>.65&&rnd(seed,177)<.91)continue;
  const w=8+rnd(seed,176)*5.2,h=8+rnd(seed,179)*5.4,sh=3.4*Math.sin(nz*.034+nx*.021),dy=3.9*(rnd(seed,188)-.5);
  const pts=[[nx-w+sh,nz-h-dy],[nx+w+sh,nz-h+dy],[nx+w-sh,nz+h+dy],[nx-w-sh,nz+h-dy]];
  k.globalAlpha=.28+.72*feather;landPlot(pts,paint[seed%paint.length]);
  for(let i=1;i<16;i++){const t=i/16;k.strokeStyle=i%2?'#e2d2976d':'#3340214e';k.lineWidth=.31;k.beginPath();k.moveTo(mix(pts[0][0],pts[3][0],t)+.5,mix(pts[0][1],pts[3][1],t));k.lineTo(mix(pts[1][0],pts[2][0],t)-.5,mix(pts[1][1],pts[2][1],t));k.stroke()}
  k.beginPath();pts.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b));k.closePath();k.lineWidth=.42;k.strokeStyle='#cab68479';k.stroke();k.globalAlpha=1;
 }
 // A river cut with wet banks and shallows. It exits the survey crop naturally away from Akola.
 for(const [path,s] of [[river,1],[fork,.67]]){
  for(const [w,col] of [[18,'#253e2e55'],[14,'#3d614a96'],[10.8,'#b2a77e'],[8.9,'#7f9d8c'],[7.7,'#448897'],[5.3,'#2b677f'],[2.45,'#285c72']])stroke(path,w*s,col);
 }
 for(let i=0;i<2850;i++){
  const x=-433+rnd(i,241)*866,z=-985+rnd(i,245)*826;
  const chance=noise(x*.031+36,z*.030),g=riverDist(x,z,river),f=riverDist(x,z,fork);
  if(g<4.9||f<3.8||(g>16&&f>12&&chance<.56)||g>35&&f>23&&rnd(i,249)>.80)continue;
  const r=1+rnd(i,251)*2.35,crowns=['#243b2b','#344830','#455a38','#637447','#6b814f'];
  k.fillStyle='#1429254d';k.beginPath();k.ellipse(x+r*.44,z+r*.39,r*1.11,r*.8,.36,0,PI*2);k.fill();
  for(let j=0;j<3;j++){let q=j*2.4+i*.8;k.fillStyle=crowns[(i+j)%crowns.length];k.beginPath();k.arc(x+Math.cos(q)*r*.36,z+Math.sin(q)*r*.37,r*(.62+.15*rnd(i,j)),0,PI*2);k.fill()}
 }
 k=base;k.save();fillPath(mainland);k.clip();
 const outside=new Path2D();outside.rect(X,Z,W,H);boundsPath.forEach(([x,z],i)=>i?outside.lineTo(x,z):outside.moveTo(x,z));outside.closePath();
 k.clip(outside,'evenodd');k.drawImage(survey,X,Z,W,surveyH);k.restore();
 function rect(x,z,w,h,color){k.fillStyle=color;k.fillRect(x-w/2,z-h/2,w,h)}
 // Fields are the real crop plots. Draw furrows a meter apart at this map scale.
 for(let i=0;i<fields.length;i++){
  let [x,z,w,d]=fields[i],col=['#80834d','#878050','#697649','#948353','#78774c'][i%5];rect(x,z,w,d,col);k.strokeStyle='#c0ad796e';k.lineWidth=.42;k.strokeRect(x-w/2,z-d/2,w,d);
  for(let v=1;v<w-.5;v+=1.55){k.fillStyle=i%3===0?'#e6d59564':'#36472670';k.fillRect(x-w/2+v,z-d/2+.55,.45,Math.max(0,d-1.1))}
 }
 for(const q of v13City.parks)rect(q.x,q.z,q.w,q.d,q.type==='park'?'#6e8256':'#878680');
 // Engine lake footprint and inner shallows.
 for(const [w,h,col] of [[11.2,14.3,'#a49b76'],[10.35,13.45,'#519394'],[9.7,13,'#2e6878']]){k.fillStyle=col;k.beginPath();k.ellipse(-184,-66,w,h,0,0,PI*2);k.fill()}
 // Mottled tree crowns with short directional shadows, only at actual vegetation positions.
 let ti=0;
 const foliage=new Set();
 for(const [x,z,h] of [...treeSpots,...v8TreeSlots,...trees16]){const id=Math.round(x)+','+Math.round(z);if(foliage.has(id))continue;foliage.add(id);
  const s=1.45+rnd(ti,8)*1.95+(Number.isFinite(h)?Math.min(6,h)*.07:0);
  k.fillStyle='#16292b5e';k.beginPath();k.ellipse(x+s*.68,z+s*.65,s*1.45,s*.74,.55,0,PI*2);k.fill();
  for(let l=0;l<6;l++){const theta=2.4*l+ti*.8,o=l===5?.02:.52+s*.08;k.fillStyle=['#2c3f28','#415332','#54613a','#64754b','#354a2e'][(ti+l)%5];k.beginPath();k.arc(x+Math.cos(theta)*s*o,z+Math.sin(theta)*s*o,s*(.48+.24*rnd(ti,l)),0,PI*2);k.fill()}
  k.fillStyle='#acb87849';k.beginPath();k.ellipse(x-s*.32,z-s*.34,s*.45,s*.26,-.31,0,PI*2);k.fill();ti++;
 }
 // Road hierarchy uses existing widths and existing world traces, not the reference graphic.
 for(const [x,z,w,d] of ways){let city=z>194;rect(x,z,w+1,d+1,city?'#454c46':'#786d54');rect(x,z,w,d,city?'#888980':'#bdb28d')}
 for(const [w,p,d] of trails){let city=p[Math.floor(p.length*.5)]?.[1]>193;stroke(p,w+1.25,city?'#414d46':'#776850');stroke(p,w,city?'#83867c':d?'#b4a280':'#c9bea1');
  if(w>=7&&!d){k.setLineDash([2.2,2.4]);stroke(p,.34,city?'#ded9c3':'#f2e6be');k.setLineDash([])}}
 stroke(hillRoad,6.8,'#544e3e');stroke(hillRoad,5.35,'#bdad8c');stroke(hillRoad,.42,'#dfcead');
 for(const p of v13City.rail){stroke(p,3.1,'#313c3b');k.setLineDash([.85,.9]);stroke(p,1.6,'#bdb6a0');k.setLineDash([])}
 for(const p of [...links16,[[0,129],[0,209]]]){stroke(p,9.1,'#384146');stroke(p,7.6,'#a9aaa0');stroke(p,.6,'#dfd3a7')}
 for(const r of v13MapCityRoads){if(!r.fly)continue;rect(r.x,r.z,r.w+1.2,r.d,'#494e48');rect(r.x,r.z,r.w,r.d,'#a39f93')}
 // Actual roofs, shaded facades and cast shadows. Draw in sunlight depth order.
 const roofs=[...v13VillageFootprints,...v13City.footprints].sort((a,b)=>(a.x*.46+a.z*.73)-(b.x*.46+b.z*.73));
 function polygon(pts,color){k.beginPath();pts.forEach(([x,z],i)=>i?k.lineTo(x,z):k.moveTo(x,z));k.closePath();k.fillStyle=color;k.fill()}
 for(const [i,o] of roofs.entries()){
  const {x,z,w,d}=o,h=o.h||2.4,city=z>180;if(!w||!d)continue;
  const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2,s=Math.min(city?11:5,.65+h*.25),lift=Math.min(city?3.6:.9,s*.55);
  const shade=['#9d9d94','#b2aa9c','#a5abb0','#868b87','#b4a38d','#969a93'],rural=['#b0a083','#a47258','#bea584','#94856d'];
  polygon([[l,t],[r,t],[r+s*.7,t+s],[r+s*.7,b+s],[l+s*.7,b+s],[l,b]],'#182b2f60');
  polygon([[r-lift*.3,t-lift],[r,t],[r,b],[r-lift*.3,b-lift]],'#535f5c');
  polygon([[l-lift*.3,b-lift],[r-lift*.3,b-lift],[r,b],[l,b]],city?'#626965':'#685345');
  k.save();k.translate(-lift*.3,-lift);rect(x,z,w,d,city?shade[i%shade.length]:rural[i%rural.length]);
  k.lineWidth=.42;k.strokeStyle=city?'#505b566e':'#6557499a';k.strokeRect(l,t,w,d);
  k.fillStyle='#f9ecd38c';k.fillRect(l+.20,t+.18,Math.max(0,w-.35),.42);k.fillRect(l+.15,t+.20,.32,Math.max(0,d-.4));
  if(city){
   k.fillStyle='#263b456f';k.fillRect(l+w*.16,t+d*.69,w*.68,Math.min(.55,d*.10));
   if(w>4&&d>4){const inset=.68;let roofDepth=d-2*inset,roofWidth=w-2*inset;k.strokeStyle='#b9bab08f';k.strokeRect(l+inset,t+inset,roofWidth,roofDepth);k.fillStyle='#4652567a';k.fillRect(l+w*.59,t+d*.38,Math.min(w*.26,2.4),Math.min(d*.35,3.4))}
   if(w>8&&d>7)for(let j=0;j<3;j++){k.fillStyle=j%2?'#9fb1ac96':'#4355587e';k.fillRect(l+1.4+j*w*.18,t+1.5,Math.min(w*.14,1.8),Math.min(d*.25,1.7))}
  }else if(w>1.8&&d>1.8){
   k.fillStyle='#765c4a69';k.fillRect(l+.18,z,w-.36,d*.46);k.fillStyle='#e1c7a16b';k.fillRect(l+.18,z+.04,w-.36,.30);
  }
  k.restore();
 }
 // The atlas camera stays inside the surveyed raster; no translucent seam across its margins.
 return v22AtlasCache=c;
}
function v22DrawAtlasBase(k,project){
 const {x,z,w,h}=v22AtlasSource,p=project(x,z),a=project(x+w,z),b=project(x,z+h),c=v22AtlasBase();
 k.save();k.transform((a[0]-p[0])/w,(a[1]-p[1])/w,(b[0]-p[0])/h,(b[1]-p[1])/h,p[0],p[1]);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='medium';k.drawImage(c,0,0,w,h);k.restore();
}
const v22AtlasCategory=o=>o.feature==='drain'?'activities':v36IsGearShop(o)?'shops':/shop|market|mall|salon|bazaar|store|tea|kirana/i.test(o.name)?'shops':/mandir|temple|masjid|ghat|lake|park|ground|garden|school|farm/i.test(o.name)?'activities':'travel';
function v22AtlasAccept(o){if(v13MapMode==='village')return o.b<190;if(v13MapMode==='city')return o.b>=190;return ['all','travel'].includes(v13MapMode)||v22AtlasCategory(o)===v13MapMode}
v13PaintMap=function(){
 const W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(4500000/Math.max(1,W*H)));
 if(atlas.width!==Math.round(W*dpr)||atlas.height!==Math.round(H*dpr)){atlas.width=Math.round(W*dpr);atlas.height=Math.round(H*dpr)}
 atlas.style.width=W+'px';atlas.style.height=H+'px';
 const k=atlas.getContext('2d'),wide=W/H>1.10,top=Math.round(v13MapTop.getBoundingClientRect().bottom),bottom=H-Math.round(v13Legend.getBoundingClientRect().height);
 const cx=W/2,cy=(top+bottom)/2,fit=Math.max(.08,Math.min((W-40)/(wide?738:524),(bottom-top-18)/(wide?505:728)));
 const view=v25AtlasCamera(W,H,cx,cy,wide,fit,v13MapZoom,v13MapCenter),scale=view.scale;v13MapZoom=view.zoom;
 $('v13MapMinus').disabled=v13MapZoom<=view.lower+1e-6;$('v13MapPlus').disabled=v13MapZoom>=view.upper-1e-6;
 const project=(a,b)=>wide?[cx+(b-v13MapCenter.z)*scale,cy-(a-v13MapCenter.x)*scale]:[cx+(a-v13MapCenter.x)*scale,cy+(b-v13MapCenter.z)*scale];
 v13MapProject={project,scale,cx,cy,wide,lower:view.lower,upper:view.upper};v13MapHits=[];k.setTransform(dpr,0,0,dpr,0,0);const margin=k.createLinearGradient(0,0,W,H);margin.addColorStop(0,'#163f4f');margin.addColorStop(.52,'#113b51');margin.addColorStop(1,'#0b2b43');k.fillStyle=margin;k.fillRect(0,0,W,H);k.lineJoin=k.lineCap='round';
 v22DrawAtlasBase(k,project);
 // Visible grid and grid references use the same world projection as coordinates and markers.
 k.strokeStyle='#e8f5e833';k.fillStyle='#edf7e09c';k.lineWidth=.8;k.font='500 10px system-ui';k.textAlign='left';
 const step=scale>2.6?40:80;
 const gridLabel=(n,base,alpha=false)=>{const i=(n-base)/step;return alpha&&i>=0&&i<26?String.fromCharCode(65+i):String(i+1)};
 for(let a=-440;a<=448;a+=step){const [u,v]=project(a,0);k.beginPath();if(wide){k.moveTo(0,v);k.lineTo(W,v);if(v>top&&v<bottom)k.fillText(gridLabel(a,-440),7,v-5)}else{k.moveTo(u,top);k.lineTo(u,bottom);if(u>0&&u<W)k.fillText(gridLabel(a,-440,true),u+4,top+13)}k.stroke()}
 for(let b=-960;b<=1200;b+=step){const [u,v]=project(0,b);k.beginPath();if(wide){k.moveTo(u,top);k.lineTo(u,bottom);if(u>0&&u<W)k.fillText(gridLabel(b,-960,true),u+4,top+13)}else{k.moveTo(0,v);k.lineTo(W,v);if(v>top&&v<bottom)k.fillText(gridLabel(b,-960),6,v-5)}k.stroke()}
 if(v13MapZoom>1.55)v13MapLive(k,project,scale);
 const used=[],rank=o=>o===v13MapSelected?20:o.feature==='drain'?8:/Home|Clock Tower|Village Gate|Bridge|Mall|School|Panchayat|Mandir|Summit Lake|Farmhouse|Salon|Ghat|Akola Heights/i.test(o.name)?3:v36IsGearShop(o)?2:1;
 const items=v13MapPoi().filter(v22AtlasAccept).sort((a,b)=>rank(b)-rank(a)), clean=o=>o.feature==='drain'?o.name.replace(/^Drain · /,'Drain: '):o.name.split(' · ')[0].replace('अकोला Clock Tower','Clock Tower');
 const box=(l,t,r,b)=>{k.beginPath();k.roundRect(l,t,r-l,b-t,4)};
 for(const o of items){
  const [u,v]=project(...v25DrainMark(o));if(u<7||u>W-10||v<top+15||v>bottom-8)continue;
  const selected=o===v13MapSelected,drain=o.feature==='drain',gear=v36IsGearShop(o),home=/^Home\b/i.test(o.name),tint=selected?'#efc374':drain?'#2bbbd2':home?'#e5b95b':'#6198b2',rad=selected?7:rank(o)>1?6:3;
  if(gear){
   k.beginPath();k.roundRect(u-8,v-10,16,16,4);
   k.fillStyle=selected?'#765424':'#292936';k.fill();k.strokeStyle=selected?'#ffda82':'#edca79';k.lineWidth=selected?1.8:1.15;k.stroke();
   v36DrawGearGlyph(k,u,v-2,1.03);
  }else{
    k.beginPath();if(drain){k.moveTo(u,v-rad);k.lineTo(u+rad,v);k.lineTo(u,v+rad);k.lineTo(u-rad,v);k.closePath()}else if(rad>3){k.arc(u,v-4,rad,Math.PI*.86,Math.PI*2.14);k.lineTo(u,v+6);k.closePath()}else{k.arc(u,v,rad,0,PI*2)}
  k.fillStyle=tint;k.fill();k.strokeStyle='#ecf0e8';k.lineWidth=rad>3?1.15:.65;k.stroke();
  if(rad>3){k.beginPath();k.arc(u,drain?v:v-4,1.65,0,PI*2);k.fillStyle='#f8f4e6';k.fill()}
  }
  let label=clean(o),bounds=null,font=innerWidth<620?10:11;k.font='650 '+font+'px system-ui';
  const w=k.measureText(label).width+11;
  if(rank(o)>1||v13MapZoom>1.85||!['all','village','city','travel'].includes(v13MapMode))for(const [l,t] of (drain?[[u-w*.5,v-30],[u+12,v-12],[u-w-12,v-12],[u-w*.5,v+10],[u+12,v-31],[u-w-12,v-31],[u+12,v+9],[u-w-12,v+9]]:[[u-w*.5,v-29],[u+10,v-12],[u-w-10,v-12],[u-w*.5,v+9]])){
   const b=[l,t,l+w,t+17];
   if(l>4&&l+w<W-50&&t>top+6&&t+17<bottom-4&&!used.some(a=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1])){bounds=b;used.push(b);break}
  }
  if(bounds){box(...bounds);k.fillStyle=selected?'#372f22ef':'#102834ed';k.fill();k.strokeStyle=selected?'#f1bf66':drain?'#50c9dbb0':gear?'#eac477bc':'#bcd2cd62';k.lineWidth=.7;k.stroke();k.fillStyle='#f1eee1';k.textAlign='left';k.fillText(label,bounds[0]+5,bounds[1]+12)}
  v13MapHits.push({o,p:[u,v],label:bounds});
 }
 v13MapWay(k,project);const player=project(x,z);
 if(player[0]>0&&player[0]<W&&player[1]>top+12&&player[1]<bottom-12){v13Arrow(k,player,yaw+(wide?PI/2:0),11);k.textAlign='center';k.font='800 9px system-ui';k.lineWidth=3;k.strokeStyle='#142834';k.strokeText('YOU',player[0],player[1]+22);k.fillStyle='#e2f9ff';k.fillText('YOU',player[0],player[1]+22)}
 const compassX=W-44,compassY=bottom-47;k.save();k.translate(compassX,compassY);k.strokeStyle='#a6c2c8b0';k.fillStyle='#c7d9d7';k.lineWidth=1;k.beginPath();k.arc(0,0,21,0,PI*2);k.stroke();k.rotate(wide?-PI/2:0);
 for(let i=0;i<4;i++){k.beginPath();k.moveTo(0,-17);k.lineTo(3.8,-4);k.lineTo(0,0);k.lineTo(-3.8,-4);k.closePath();k.fillStyle=i===0?'#e8e4c9':'#aecacf80';k.fill();k.rotate(PI/2)}
 k.restore();k.font='700 11px system-ui';k.textAlign='center';k.fillStyle='#f2ecd5';k.fillText('N',compassX+(wide?-30:0),compassY+(wide?4:-27));
};
v13MapCenter={x:-3,z:170}

paintMap=v13PaintMap;
function v13MapPreset(mode){v13MapMode=mode;let mobile=innerWidth<600;v13MapCenter=mode==='village'?{x:-8,z:-15}:mode==='city'?{x:0,z:337}:{x:-3,z:170};v13MapZoom=!['village','city'].includes(mode)?1:mode==='city'?(mobile?1.08:1.12):(mobile?1.15:1.17);v13MapTop.querySelectorAll('[data-map]').forEach(b=>{b.classList.toggle('active',b.dataset.map===mode);b.setAttribute('aria-pressed',String(b.dataset.map===mode))});v13PaintMap();}
function v13MapZoomAt(d,xp=innerWidth/2,yp=innerHeight/2){if(!v13MapProject)return;let {scale,cx,cy}=v13MapProject,dx=v13MapProject.wide?cy-yp:xp-cx,dz=v13MapProject.wide?xp-cx:yp-cy,wx=v13MapCenter.x+dx/scale,wz=v13MapCenter.z+dz/scale,old=v13MapZoom;v13MapZoom=T.MathUtils.clamp(v13MapZoom*d,v13MapProject.lower||.7,v13MapProject.upper||7);let ns=scale*v13MapZoom/old;v13MapCenter.x=wx-dx/ns;v13MapCenter.z=wz-dz/ns;v13PaintMap();}
v13MapTop.querySelectorAll('[data-map]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.map==='all'));b.onclick=()=>v13MapPreset(b.dataset.map)});$('v13MapClose').onclick=toggleMap;$('v13MapPlus').onclick=()=>v13MapZoomAt(1.3);$('v13MapMinus').onclick=()=>v13MapZoomAt(1/1.3);$('v13MapFit').onclick=()=>v13MapPreset('all');$('v13MapHere').onclick=()=>{v13MapCenter={x,z};v13MapZoom=2.5;v13PaintMap()};
$('v13MapDismiss').onclick=()=>{v13MapSelected=null;v13MapCard.hidden=true;v13PaintMap()};$('v13SetPoint').onclick=()=>{if(!v13MapSelected)return;v13Waypoint={x:v13MapSelected.a,z:v13MapSelected.b,name:v13MapSelected.name};v13PaintMap();v13MapCard.hidden=true;message('Waypoint · '+v13Waypoint.name)};$('v13FastTravel').onclick=()=>{if(!v13MapSelected)return;const o=v13MapSelected;if(travel(o)){v13MapCard.hidden=true;}else{$('v13MapPlace').textContent='No safe arrival nearby · choose another place';}};
atlas.onpointerdown=e=>{v13MapDrag={x:e.clientX,y:e.clientY,moved:false};atlas.setPointerCapture(e.pointerId);atlas.style.cursor='grabbing'};
atlas.onpointermove=e=>{if(!v13MapDrag)return;let dx=e.clientX-v13MapDrag.x,dy=e.clientY-v13MapDrag.y;if(Math.abs(dx)+Math.abs(dy)>1){v13MapDrag.moved=true;v13MapCenter.x-=(v13MapProject.wide?-dy:dx)/v13MapProject.scale;v13MapCenter.z-=(v13MapProject.wide?dx:dy)/v13MapProject.scale;v13MapDrag.x=e.clientX;v13MapDrag.y=e.clientY;v13PaintMap()}};
atlas.onpointerup=e=>{let moved=v13MapDrag?.moved;v13MapDrag=null;atlas.style.cursor='grab';if(moved)return;let hit=v13MapHits.find(({label:b})=>b&&e.clientX>b[0]&&e.clientX<b[2]&&e.clientY>b[1]&&e.clientY<b[3])||v13MapHits.filter(h=>Math.hypot(h.p[0]-e.clientX,h.p[1]-e.clientY)<13).sort((a,b)=>Math.hypot(a.p[0]-e.clientX,a.p[1]-e.clientY)-Math.hypot(b.p[0]-e.clientX,b.p[1]-e.clientY))[0];if(!hit){v13MapCard.hidden=true;return}v13MapSelected=hit.o;$('v13MapPlace').textContent=hit.o.name;$('v13MapDistance').textContent=Math.round(Math.hypot(x-hit.o.a,z-hit.o.b))+' m away · '+(hit.o.b>=190?'City':'Village');if(hit.o.feature==='drain'&&hit.o.details){const detail=document.createElement('span');detail.className='v25DrainDetails';detail.textContent=hit.o.details;$('v13MapDistance').append(detail)}v13MapCard.hidden=false;v13PaintMap()};
atlas.onpointercancel=()=>v13MapDrag=null;atlas.onclick=null;atlas.onwheel=e=>{if(mapOpen){e.preventDefault();v13MapZoomAt(e.deltaY<0?1.17:1/1.17,e.clientX,e.clientY)}};
window.addEventListener('resize',()=>{if(mapOpen)v13PaintMap()});
window.addEventListener('keydown',e=>{if(mapOpen&&['Escape','KeyM','KeyL'].includes(e.code)&&(e.code==='Escape'||!e.target.closest?.('input,textarea,[contenteditable]'))){e.preventDefault();e.stopImmediatePropagation();toggleMap()}},true);
radarDraw=function(){let k=rk,W=240,H=240,sc=3.4;k.clearRect(0,0,W,H);k.save();k.beginPath();k.arc(120,120,117,0,PI*2);k.clip();k.fillStyle='#153a49';k.fillRect(0,0,W,H);let px=flight?camera.position.x:x,pz=flight?camera.position.z:z;const project=(a,b)=>[120+(a-px)*sc,120+(b-pz)*sc];v13MapFeatures(k,project,sc,false,true);v13MapLive(k,project,sc,true);
 for(let o of v13MapPoi()){let p=project(...v25DrainMark(o));if(p[0]<0||p[0]>240||p[1]<0||p[1]>240)continue;k.beginPath();k.arc(...p,3,0,2*PI);k.fillStyle=o.feature==='drain'?'#49cbdf':'#ffd17c';k.fill()}
 if(v13Waypoint){let dx=v13Waypoint.x-px,dz=v13Waypoint.z-pz,d=Math.hypot(dx,dz);if(d<5)v13Waypoint=null;else if(d*sc>94){let p=[120+dx/d*93,120+dz/d*93];k.fillStyle='#ff8294';k.beginPath();k.arc(...p,5,0,2*PI);k.fill()}else v13MapWay(k,project);}
 v13Arrow(k,[120,120],yaw,12);k.fillStyle='#f6f5e6';k.font='bold 13px system-ui';k.textAlign='center';k.fillText('N',120,15);k.restore();
};

// Player wardrobe customizer. Only player materials are cloned; NPCs retain their existing materials.
const v13DefaultAvatar={preset:'original',skin:'original',shirt:'#d0d0d0',pants:'#344d69',shoe:'#d9d5c9',hair:'#282423',style:'plain'};
const v13Presets={original:{...v13DefaultAvatar},casual:{skin:'original',shirt:'#456f92',pants:'#30374c',shoe:'#e5e2d9',hair:'#211d1b',style:'plain'},village:{skin:'original',shirt:'#e5d3ad',pants:'#70614b',shoe:'#4a3e36',hair:'#292421',style:'stripe'},sport:{skin:'original',shirt:'#ad4c35',pants:'#252d35',shoe:'#e8e9e5',hair:'#1d1d1b',style:'contrast'},street:{skin:'original',shirt:'#293a38',pants:'#5f635c',shoe:'#a39586',hair:'#2c241e',style:'plain'}};
let v13AvatarConfig={...v13DefaultAvatar};
try{
 const old=JSON.parse(localStorage.getItem('khAvatarV13')||'null');
 if(old&&typeof old==='object'&&!Array.isArray(old)){
  const {accessory:discarded,...outfit}=old;
  v13AvatarConfig={...v13DefaultAvatar,...outfit};
  if(Object.hasOwn(old,'accessory'))localStorage.setItem('khAvatarV13',JSON.stringify(v13AvatarConfig));
 }
}catch{}
const v13SkinPresets=['original','#e2b091','#cc956c','#b4774e','#94603e','#694731','#4e3228'],v13PlayerMaterialCache=new WeakMap(),v13ClothTextures=new Map();
function v13NeutralTexture(t){if(!t?.image?.width)return t;if(v13ClothTextures.has(t))return v13ClothTextures.get(t);try{let c=document.createElement('canvas'),w=Math.min(t.image.width,512),h=Math.min(t.image.height,512);c.width=w;c.height=h;let k=c.getContext('2d');k.drawImage(t.image,0,0,w,h);let d=k.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let g=.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2];g=155+g*.39;d.data[i]=d.data[i+1]=d.data[i+2]=g;}k.putImageData(d,0,0);let nt=new T.CanvasTexture(c);nt.flipY=t.flipY;nt.colorSpace=T.SRGBColorSpace;nt.needsUpdate=true;v13ClothTextures.set(t,nt);return nt}catch(e){return t}}
function v13ApplyAvatar(rig){if(!rig)return;let data=v13PlayerMaterialCache.get(rig);if(!data){data=[];let i=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let source=khMaterials[i];o.material=o.material.clone();data.push({m:o.material,source,i});i++});v13PlayerMaterialCache.set(rig,data)}
 let C=v13AvatarConfig,original=C.preset==='original';for(let {m,source,i} of data){m.color.copy(source.color);m.map=source.map;
  if(i===0&&C.skin!=='original')m.color.set(C.skin);
  if(!original){if(i>=8&&i<=11){m.color.set(C.pants);m.map=v13NeutralTexture(source.map)}else if(i===12||i===13){m.color.set(i===13&&C.style==='contrast'?'#d6e1e0':C.shirt);m.map=C.style==='stripe'?v13StripeTexture(C.shirt):v13NeutralTexture(source.map);if(C.style==='stripe')m.color.set(0xffffff)}else if(i===14||i===18){m.color.set(C.shoe);m.map=v13NeutralTexture(source.map)}else if(i===19)m.color.set(C.hair);}
  m.needsUpdate=true;
 }
}
const v13PatternTextures=new Map();function v13StripeTexture(c){if(v13PatternTextures.has(c))return v13PatternTextures.get(c);let cn=document.createElement('canvas');cn.width=cn.height=256;let k=cn.getContext('2d');k.fillStyle=c;k.fillRect(0,0,256,256);k.fillStyle='#ffffff38';for(let y=12;y<256;y+=36)k.fillRect(0,y,256,8);let t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.flipY=false;v13PatternTextures.set(c,t);return t;}
const v13Nav=$('v7Tabs');const v13AvatarTab=document.createElement('button');v13AvatarTab.dataset.tab='avatar';v13AvatarTab.textContent='Avatar';v13Nav.append(v13AvatarTab);const v13FeatureTab=document.createElement('button');v13FeatureTab.dataset.tab='features';v13FeatureTab.textContent='Features / फीचर्स';v13Nav.append(v13FeatureTab);
const v13AvatarPanel=document.createElement('div');v13AvatarPanel.className='v7panel v13AvatarPanel';v13AvatarPanel.dataset.panel='avatar';v13AvatarPanel.hidden=true;
v13AvatarPanel.innerHTML='<h2>VISHWAJWET · Avatar studio</h2><div class="v13AvatarLayout"><div class="v13Preview"><canvas id="v13AvatarCanvas"></canvas><div><button id="v13TurnLeft" title="Rotate left">↶</button><span>LIVE PREVIEW</span><button id="v13TurnRight" title="Rotate right">↷</button></div></div><div class="v13Wardrobe"><label>Outfit<select id="v13Preset"><option value="original">Original outfit</option><option value="casual">Casual</option><option value="village">Village</option><option value="sport">Sport</option><option value="street">Street</option><option value="custom">Custom</option></select></label><div class="v13Skin"><span>Skin tone</span><div id="v13SkinSwatches"></div></div><label>T-shirt <input type="color" id="v13Shirt"></label><label>Jeans <input type="color" id="v13Pants"></label><label>Shoes <input type="color" id="v13Shoe"></label><label>Hair <input type="color" id="v13Hair"></label><label>Shirt style<select id="v13Style"><option value="plain">Plain</option><option value="stripe">Striped</option><option value="contrast">Contrast collar</option></select></label><div class="v13AvatarButtons"><button id="v13ResetAvatar">Reset</button><button id="v13SaveAvatar">✓ Apply &amp; Save</button></div></div></div><small id="v13AvatarStatus">Changes appear on your player. Clothing uses the existing player model.</small>';
settings.querySelector('.v7setting').insertBefore(v13AvatarPanel,settings.querySelector('footer'));
const v13Guide=[
 ['खेलना और कैमरा',[['W A S D','चलें या वाहन चलाएँ। दिशा कैमरे के अनुसार बदलती है।'],['Shift','दौड़ें।'],['माउस खींचें / Arrow keys','दृश्य और दिशा बदलें।'],['C','पहले व्यक्ति और तीसरे व्यक्ति का कैमरा बदलें। तीसरे व्यक्ति में खिलाड़ी का पूरा शरीर दिखता है।'],['Q','ईगल व्यू खोलें। WASD से उड़ें, Space ऊपर, C नीचे, Shift तेज़; Q से वापस।'],['H','HUD छिपाएँ या वापस दिखाएँ।'],['R','खेल की वर्तमान स्थिति रीसेट करें।']]],
 ['नक्शा और यात्रा',[['M','सटीक विश्व नक्शा खोलें। गाँव, शहर, वास्तविक सड़कें, रेलवे, खिलाड़ी, वाहन और प्रमुख जगहें दिखती हैं।'],['नक्शे पर ड्रैग / स्क्रोल','नक्शा खिसकाएँ और ज़ूम करें। Village / City से क्षेत्र चुनें।'],['स्थान चुनें','Set waypoint से लक्ष्य बनता है; Visit place से वहाँ जाएँ। मिनीमैप पर गुलाबी बिंदु लक्ष्य दिखाता है।'],['गाँव का गेट','मुख्य सड़क पर गाँव से बाहर सीधे पुल पार करें। नया अकोला शहर सड़क से जुड़ा है।']]],
 ['वाहन और ट्रैफिक',[['E','पास खड़ी बाइक, स्कूटी या साइकिल पर बैठें / उतरें।'],['I','पास खड़े या रुके ऑटो, कार अथवा बस को चलाएँ।'],['U','ऑटो / बस / शहर के वाहन में यात्री बनकर बैठें।'],['W / S / A / D','गति बढ़ाएँ, ब्रेक / पीछे जाएँ, मोड़ें। Space वाहन रोकता है।'],['B','हॉर्न या साइकिल की घंटी बजाएँ।'],['बस स्टैंड','बस स्टेशन और मार्ग के स्टॉप पर रुकती है; गाँव में यात्री चढ़ते और उतरते हैं।'],['शहर और रेलवे','शहर की कारें, ऑटो और बस सड़क के मार्ग पर चलती हैं। रेलवे स्टेशन पर ट्रेन रुकती है, फ्लाईओवर से रेल के ऊपर जाएँ।'],['ट्रैक्टर, घोड़ा, नाव','इनके पास स्क्रीन पर दिखने वाला interaction key दबाएँ; अलग वाहन/सवारी उपलब्ध होने पर उसका नियंत्रण लें।'],['सड़क पर NPC','लोग रास्ते से हटने की कोशिश करते हैं; वाहन की टक्कर पर गिरने की प्रतिक्रिया होती है।']]],
 ['गाँव के लोग और जगहें',[['T','पास वाले NPC से बात करें; उसकी स्थानीय प्रतिक्रिया सुनें/देखें।'],['F','स्क्रीन पर दिखने वाले काम से संपर्क करें: दुकानदार, पानी, फसल, मंदिर और अन्य स्थान।'],['बाजार','फल, सब्जी, पान, चाय, किराना, दर्जी और रिपेयर दुकान पर जाएँ; संकेत मिलने पर F दबाएँ।'],['घर','घर के पास F से घंटी दबाएँ; J से उपलब्ध होने पर अंदर/बाहर जाएँ।'],['घर का कुत्ता','गेट पर कोई आए तो भौंकता है, बाहर देखकर वापस जाता है।'],['जानवर','गाँव में कुत्ते, बिल्ली, मुर्गी व दूसरे जानवर अपने व्यवहार में घूमते हैं। आप केवल अपने खिलाड़ी को नियंत्रित करते हैं।'],['खेती और पहाड़','Gawarguru Farms, नदी घाट, पहाड़ी मंदिर और झील तक सड़क से जाएँ।']]],
 ['संगीत और मोबाइल',[['K','सलून के पास रेडियो खोलें। पास आते ही बाहरी MP3 अपने आप बजती है।'],['O','अपना इन-गेम मोबाइल खोलें। Play दबाने से earphones पर संगीत चलता है।'],['Space / ← / →','Music panel खुला हो तो Play/Pause या पिछला/अगला track।'],['Playlist / Volume / Seek','गाना चुनें, आवाज कम/ज्यादा करें, समय बदलें। Track markers अनुमानित हैं।'],['सलून के पास जाएँ','Earphones बंद होते हैं, वही गाना सलून के speaker पर जारी रहता है। व्यक्तिगत mode चालू हो तो बाहर फिर earphones से चलता है।'],['V','पूरे गेम का sound चालू/बंद करें; यदि MP3 नहीं मिली तो Choose MP3 से file चुनें।']]],
 ['मौसम और समय',[['N / घड़ी','सुबह, दोपहर, शाम और रात का समय बदलें।'],['Y','बारिश चालू या बंद करें; बारिश में सड़कें गीली और NPC छाते/आश्रय का उपयोग करते हैं।'],['Settings → Game','Automatic clock, automatic weather, बारिश तथा गीली सड़क के विकल्प बदलें।'],['रात','गली, पहाड़ और शहर में लैंप जलते हैं; वाहनों के head और tail lights दिखाई देते हैं।']]],
 ['वाहन और फोटो',[['E / U','रुके वाहन के पास E से ड्राइवर, U से सवारी बनें। मोबाइल में सीट चुनें।'],['E · Get out','गाड़ी रुकी हो तो उतरें। रास्ता बंद हो तो दूसरी जगह रुकें।'],['Shift','आगे चलाते समय मोटर वाहन की गति बढ़ाएँ।'],['📷 · Photo Mode','फ़ोन के पास कैमरा दबाएँ; फोटो मोड में माउस व्हील से ज़ूम करें।']]],
 ['सेटिंग और अवतार',[['Esc / ⚙','गेम का pause और settings menu खोलें; Esc से खेल में लौटें।'],['Graphics','Quality और first/third-person camera समायोजित करें।'],['Controls','माउस की sensitivity और स्क्रीन पर controls बदलें।'],['Avatar','खिलाड़ी का skin tone, shirt, jeans, shoes, hair color और style चुनें। लाइव preview घुमाएँ और Apply & Save करें।'],['Audio','गेम की आवाज चालू या बंद करें।'],['Features / फीचर्स','इस हिंदी सूची से किसी भी उपलब्ध सुविधा को समझें।']]]
];
v13Guide.push(['अकोला शहर V16',[['बस','गाँव की लाल बस नए पुल से अकोला बस डेपो तक जाती है।'],['E / U','शहर में कार, SUV, वैन, पिकअप और ट्रक चलते हैं। E से ड्राइव या बाहर निकलें, U से यात्री बनें।'],['ट्रैफिक','लाल और पीली बत्ती पर AI वाहन रुकते हैं; हरी बत्ती पर चलते हैं। पैदल यात्री होने पर हॉर्न देते हैं।'],['Shift+M','अकोला Clock Tower, दोनों मॉल, बस डेपो और दूसरे शहर के स्थान नक्शे पर देखें।']]]);
const v13FeaturePanel=document.createElement('div');v13FeaturePanel.className='v7panel v13FeaturePanel';v13FeaturePanel.dataset.panel='features';v13FeaturePanel.hidden=true;v13FeaturePanel.innerHTML='<h2>सभी फीचर्स और कैसे खेलें</h2><label class="v13Search">फीचर खोजें<input id="v13FeatureSearch" type="search" placeholder="जैसे: बस, मोबाइल, नक्शा"></label><div id="v13Guide"></div>';settings.querySelector('.v7setting').insertBefore(v13FeaturePanel,settings.querySelector('footer'));
v13Guide.push(['नया अकोला और संगीत',[['M','नक्शे में जगह का नाम चुनें। Visit place से वहाँ जाएँ या Set waypoint से निशान रखें। बड़े स्क्रीन पर उत्तर बाईं ओर है।'],['तीन पुल','गाँव के स्टैंड से सीधे मुख्य पुल पर जाएँ या बाएँ और दाएँ मुड़कर नदी के किनारे वाले रास्ते लें।'],['O','YouTube चुनें, वीडियो का लिंक डालें और Add & play दबाएँ। इंटरनेट चाहिए। फोन बंद करने पर वीडियो रुकता है। MP3 से पुराने गानों पर लौटें।']]]);function v13RenderGuide(query=''){let list=$('v13Guide');list.replaceChildren();for(let [title,rows] of v13Guide){let filtered=rows.filter(r=>(title+' '+r.join(' ')).toLowerCase().includes(query.toLowerCase()));if(!filtered.length)continue;let group=document.createElement('details');group.open=!!query||title===v13Guide[0][0];let sum=document.createElement('summary');sum.textContent=title+'  ·  '+filtered.length;group.append(sum);for(let [key,desc] of filtered){let a=document.createElement('div');a.className='v13GuideRow';let b=document.createElement('b');b.textContent=key;let p=document.createElement('p');p.textContent=desc;a.append(b,p);group.append(a)}list.append(group)}if(!list.children.length)list.textContent='कोई फीचर नहीं मिला।'}
$('v13FeatureSearch').oninput=e=>v13RenderGuide(e.target.value);v13RenderGuide();
let v13PreviewScene,v13PreviewRenderer,v13PreviewCam,v13PreviewRig,v13PreviewYaw=0,v13AvatarRAF=0;
function v13Preview(){if(v13PreviewRenderer)return;try{v13PreviewScene=new T.Scene();v13PreviewScene.background=new T.Color(0x1c292f);let hemi=new T.HemisphereLight(0xe7f1ff,0x8c725a,2.0);v13PreviewScene.add(hemi);let sun=new T.DirectionalLight(0xffecd3,2.5);sun.position.set(3,5,4);v13PreviewScene.add(sun);v13PreviewCam=new T.PerspectiveCamera(38,1,.04,20);v13PreviewCam.position.set(0,1.03,3.5);v13PreviewCam.lookAt(0,.94,0);v13PreviewRenderer=new T.WebGLRenderer({canvas:$('v13AvatarCanvas'),antialias:true,alpha:false});v13PreviewRenderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));v13PreviewRenderer.outputColorSpace=T.SRGBColorSpace;v13PreviewRig=makeAvatar(v13PreviewScene,true);v13PreviewRig.r.visible=true;v13ApplyAvatar(v13PreviewRig);v13PreviewRig.r.rotation.y=v13PreviewYaw;let pl=mesh(v13PreviewScene,new T.CylinderGeometry(.55,.62,.09,32),v13Mat(0x43595c),0,-.065,0);v13PreviewTick()}catch(e){$('v13AvatarStatus').textContent='Preview unavailable; avatar changes still apply to the player.'}}
function v13PreviewTick(){if(!settings.open||v13AvatarPanel.hidden){v13AvatarRAF=0;return}let el=$('v13AvatarCanvas'),w=Math.max(120,el.clientWidth),h=Math.max(230,el.clientHeight);if(el.width!==Math.round(w*v13PreviewRenderer.getPixelRatio())||el.height!==Math.round(h*v13PreviewRenderer.getPixelRatio())){v13PreviewRenderer.setSize(w,h,false);v13PreviewCam.aspect=w/h;v13PreviewCam.updateProjectionMatrix()}v13PreviewRig.r.rotation.y=v13PreviewYaw;setAvatarAction(v13PreviewRig,'Idle',.055);v13PreviewRenderer.render(v13PreviewScene,v13PreviewCam);v13AvatarRAF=requestAnimationFrame(v13PreviewTick)}
function v13SyncAvatar(){let c=v13AvatarConfig;$('v13Preset').value=c.preset;for(let [id,key] of [['v13Shirt','shirt'],['v13Pants','pants'],['v13Shoe','shoe'],['v13Hair','hair'],['v13Style','style']])$(id).value=c[key];$('v13SkinSwatches').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.skin===c.skin));}
function v13ApplyAll(){v13ApplyAvatar(avatar);v13ApplyAvatar(indoorAvatar);v13ApplyAvatar(v13PreviewRig);v13SyncAvatar();$('v13AvatarStatus').textContent='Preview updated. Apply & Save to retain your look.'}
for(let [i,col] of v13SkinPresets.entries()){let b=document.createElement('button');b.dataset.skin=col;b.style.background=col==='original'?'#a47a5b':col;b.title=col==='original'?'Original skin':('Skin tone '+i);b.setAttribute('aria-label',b.title);b.onclick=()=>{v13AvatarConfig.skin=col;v13ApplyAll()};$('v13SkinSwatches').append(b)}
$('v13Preset').onchange=e=>{let p=e.target.value;if(p!=='custom'){let skin=v13AvatarConfig.skin;v13AvatarConfig={...v13Presets[p],preset:p,skin:p==='original'?'original':skin}}else v13AvatarConfig.preset=p;v13ApplyAll()};
for(let [id,key] of [['v13Shirt','shirt'],['v13Pants','pants'],['v13Shoe','shoe'],['v13Hair','hair'],['v13Style','style']])$(id).oninput=e=>{v13AvatarConfig[key]=e.target.value;v13AvatarConfig.preset='custom';v13ApplyAll()};
$('v13ResetAvatar').onclick=()=>{v13AvatarConfig={...v13DefaultAvatar};v13ApplyAll()};$('v13SaveAvatar').onclick=()=>{v13ApplyAll();try{localStorage.setItem('khAvatarV13',JSON.stringify(v13AvatarConfig));$('v13AvatarStatus').textContent='✓ Avatar saved on this browser.'}catch(e){$('v13AvatarStatus').textContent='Avatar applied for this session.'}};
$('v13TurnLeft').onclick=()=>v13PreviewYaw+=PI/4;$('v13TurnRight').onclick=()=>v13PreviewYaw-=PI/4;
let v13PreviewDrag=null;$('v13AvatarCanvas').onpointerdown=e=>{v13PreviewDrag=e.clientX;e.target.setPointerCapture(e.pointerId)};$('v13AvatarCanvas').onpointermove=e=>{if(v13PreviewDrag!==null){v13PreviewYaw+=(e.clientX-v13PreviewDrag)*.012;v13PreviewDrag=e.clientX}};$('v13AvatarCanvas').onpointerup=$('v13AvatarCanvas').onpointercancel=()=>v13PreviewDrag=null;
settings.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{settings.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));settings.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab);if(b.dataset.tab==='avatar'){v13Preview();if(v13PreviewRenderer&&!v13AvatarRAF)v13PreviewTick();v13SyncAvatar()}});
v13SyncAvatar();v13ApplyAvatar(avatar);

window.v13Test={
  state(){return {cityBuildings:v13City.buildings,roads:v13City.roads.length,lamps:v13City.lamps.length,traffic:v13City.traffic.map(o=>({kind:o.kind,x:o.f.u,z:o.f.v,visible:o.model.visible})),train:{x:v13TrainState.u,z:v13TrainState.v,wait:v13TrainState.wait},clearGate:[[0,138],[0,143],[0,155],[0,170],[0,189],[0,200],[0,215]].map(p=>[...p,clearAt(...p,.25,null)]),flyover:[320,330,343,350,365,386].map(z=>[z,ridgeHeight(0,z),clearAt(0,z,.23,null)]),avatar:{...v13AvatarConfig},map:mapOpen,stops:stops.length,guide:v13Guide.reduce((a,[_,r])=>a+r.length,0)}},
  step(n=10){for(let i=0;i<n;i++){life+=.1;v13Update(.1)}return this.state()},
  at(u,v,a=0){review.pose(u,v,a,0);v13Update(.016);review.draw(performance.now()+16);return {x,z,clear:clearAt(x,z,.22,null),camera:camera.position.toArray()}},
  map(mode='all'){if(!mapOpen)toggleMap();v13MapPreset(mode);return {mode:v13MapMode,hits:v13MapHits.length,scale:v13MapProject.scale,center:v13MapCenter}},
  walkGate(){review.pose(0,138,PI,0);keys={KeyW:true,ShiftLeft:true};for(let i=0;i<110;i++)walk(.1);keys={};playerCamera(.1);return {x,z,passed:z>190};},
  testDrive(){let o=v13City.traffic.at(-1);review.pose(o.f.u+1.8,o.f.v,0,0);v15Drive(o,false);keys.KeyW=true;for(let i=0;i<15;i++){walk(.1);v13Update(.1);playerCamera(.1)}keys={};return {before:'parked',vehicle:controlled?.name,x,z,visible:avatar.r.visible,cam:camera.position.toArray()}},
  exit(){if(controlled)land();return {x,z,controlled:!!controlled}},
  avatarState(){return {config:v13AvatarConfig,cloned:v13PlayerMaterialCache.get(avatar)?.length,colors:v13PlayerMaterialCache.get(avatar)?.map(x=>x.m.color.getHexString()),preview:!!v13PreviewRig}},
};
window.v14Test={
 state(){return {assets:!!v14Assets,stats:v14Assets?.stats,npcs:v14People.length,unique:new Set(v14People.map(p=>p.v14Npc)).size,roles:[...new Set(v14People.map(p=>p.v14Role))],taxis:v13City.traffic.filter(o=>o.kind==='taxi').map(o=>({i:o.taxiIndex,u:o.f.u,v:o.f.v,driver:!!o.rig,passenger:!!o.passenger,model:o.model.children.length})),busRoute:{length:busLife.route.length,stops:busLife.data.stops,furthest:Math.max(...busLife.route.map(p=>p[1])),model:!!busLife.model.userData.v14Bus},signals:v14Junctions.length,billboards:v14Signs.length,clocks:v14ClockHands.length,horns:v14PedHorns,pedStops:v14PedStops}},
 signal(){let j=v14Junctions.find(j=>j.x===0&&j.z===265),f={u:-2,v:254,heading:0};return {ns:[0,11,15].map(t=>v14SignalPhase(j,'NS',t-j.phase)),ew:[0,11,15].map(t=>v14SignalPhase(j,'EW',t-j.phase)),hold:[0,11,15].map(t=>v14SignalHold(f,'bus',t-j.phase))}},
 busCity(){let idx=busLife.data.stops.at(-1)[0];busLife.i=idx;[busLife.u,busLife.v]=busLife.route[idx];busLife.heading=-PI/2;busLife.wait=10.8;busLife.speed=0;busLife.stop=busLife.data.stops.at(-1)[1];busLife.model.position.set(busLife.u,.02,busLife.v);busLife.model.rotation.y=busLife.heading;return [busLife.u,busLife.v,busLife.stop]},
 npcAt(i){let p=v14People[i];review.pose(p.root.position.x+2,p.root.position.z+3,0,0);updateFullNPCs(.1);return {id:p.v14Npc,role:p.v14Role,mesh:!!khNPCs.get(p)?.v14NPC};},
 taxiAt(i){let o=v13City.traffic.filter(o=>o.kind==='taxi')[i];review.pose(o.f.u+4,o.f.v,0,0);v14TrafficTick(.1);return {x:o.f.u,z:o.f.v,driver:!!o.rig,passenger:!!o.passenger}},
 view(pos,target){camera.position.set(...pos);camera.lookAt(...target);camera.updateMatrixWorld(true);v13CityRoot.visible=true;renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);return {pos:camera.position.toArray()}},
 routeTest(){let begin=2424,idx=busLife.data.stops.at(-1)[0];busLife.i=begin;[busLife.u,busLife.v]=busLife.route[begin];busLife.heading=PI/2;busLife.wait=0;let visited=false,signalStops=0;for(let i=0;i<2800;i++){life+=.15;v13Update(.15);let old=busLife.i;busLife.testStep(.15);if(old===busLife.i&&v14SignalHold(busLife,'bus'))signalStops++;if(busLife.i===idx&&busLife.wait>0){visited=true;break}}return {visited,signalStops,position:[busLife.u,busLife.v],stop:busLife.stop,progress:busLife.i,wait:busLife.wait}},
 pedTest(){let p=v14People[0],f={u:0,v:230,heading:0,manual:false,wait:0};let prev=p.root.position.clone();p.root.position.set(0,0,233.2);let blocked=v14PedHold(f,'taxi');p.root.position.copy(prev);return {blocked,horns:v14PedHorns,pedStops:v14PedStops};},
 snap(u,v,a=0){return v13Test.at(u,v,a)},
};
window.v16QA=()=>links16.map(p=>p.filter(([a,b])=>!clearAt(a,b,.34,null)).slice(0,6));window.v15Test={
 state(){return {assetStats:v15Assets.stats,buildingCount:v15Buildings.length,buildingModels:[...new Set(v15Buildings.map(o=>o.key))],buildingSources:[...new Set(v15Buildings.map(o=>o.source))],malls:v15Buildings.filter(o=>o.key.startsWith('mall')).map(o=>[o.key,o.x,o.z,o.w,o.d]),roadMeshes:v15RoadMeshes.length,bridge:v15BridgeRoot.userData.v15Source,vehicles:v15VehicleSet.map(o=>({id:o.data.id,name:o.data.name,x:o.f.u,z:o.f.v,length:o.data.size[2],speed:o.f.speed,wheels:o.wheels.length,driver:!!o.rig,distance:o.distance,parked:o.parked})),signals:v14Junctions.length,cityNPCs:v14People.length,busStops:busLife.data.stops.length};},
 move(n=300){for(let i=0;i<n;i++){life+=.10;v13Update(.1)}return this.state().vehicles},
 locate(i){let o=v15VehicleSet[i];review.pose(o.f.u+3,o.f.v+3,0,0);v15TickVehicle(o,.03,true);return [o.f.u,o.f.v,o.f.heading,!!o.rig]},
 view(pos,target){v13CityRoot.visible=true;camera.position.set(...pos);camera.lookAt(...target);camera.updateMatrixWorld(true);renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);return {pos:pos}},
 snap(u,v,a=0){return v13Test.at(u,v,a)},
 bridgePass(){return Array.from({length:41},(_,i)=>{let z=129+i*2;return [z,clearAt(0,z,.25,null),ridgeHeight(0,z)]})},
 checkSignals(){return v14Test.signal()},
 diagnostic(){let f=busLife,sx=Math.sin(f.heading),sz=Math.cos(f.heading);return {coords:[f.u,f.v,f.heading],at:life,signal:v14SignalHold(f,'bus'),ped:v14PedHold(f,'bus'),queue:v14Queue(f,'bus'),player:v11BlockCheck(f),truck:[v7Truck.u,v7Truck.v],cars:v15VehicleSet.map(o=>[o.index,o.f.u,o.f.v,o.f.heading,o.f.speed,o.parked,Math.cos(o.f.heading-f.heading),(o.f.u-f.u)*sx+(o.f.v-f.v)*sz,Math.abs((o.f.u-f.u)*sz-(o.f.v-f.v)*sx)]).filter(a=>Math.hypot(a[1]-f.u,a[2]-f.v)<20),nearP:v14People.map(p=>[p.root.position.x,p.root.position.z]).filter(p=>Math.hypot(p[0]-f.u,p[1]-f.v)<12)}},

 drive(i,passenger=false){const o=v15VehicleSet[i];review.pose(o.f.u+3,o.f.v,0,0);v15Drive(o,passenger);playerCamera(.1);return {name:controlled?.name,seat:controlled?.vehicle?.v15Seat,model:controlled?.vehicle?.model?.userData?.v15Vehicle}},
 exit(){if(controlled)land();return !!controlled},
};
const phoneStyle16=document.createElement('style');phoneStyle16.textContent=`
#v12MusicPanel.yt16{width:min(418px,calc(100vw - 18px));overflow-y:auto}
#v12MusicPanel.yt16>:not(.v12top):not(.v12app):not(#yt16){display:none!important}
#v12MusicPanel.radio #switch16{display:none}
#v12MusicPanel #switch16{color:#fff;background:#a83437;margin-left:auto;margin-right:7px;padding:7px 10px}
#yt16 input,#yt16 select{box-sizing:border-box;display:block;margin:8px 0;width:100%;padding:10px;background:#203745;color:white;border:1px solid #63808b;border-radius:9px}
#yt16 iframe{display:block;width:100%;height:210px;border:none;background:black;margin:10px 0}
#yt16 a{color:#ffd888}#yt16 p{line-height:1.5;color:#c9dce3}
`;document.head.append(phoneStyle16)
$('v12Close').insertAdjacentHTML('beforebegin','<button id="switch16">YouTube</button>')
v12Panel.insertAdjacentHTML('beforeend','<div id="yt16" hidden><form id="add16"><input autocomplete="off" type="url" id="url16" placeholder="Paste a YouTube video link" required><button>＋ Add &amp; play</button></form><select id="list16" aria-label="Saved YouTube videos"></select><div id="screen16"></div><button id="play16">Play</button> <button id="del16">Remove</button> <a id="web16" target="_blank" rel="noopener noreferrer" hidden>Open YouTube ↗</a><p id="note16" role="status"></p></div>')
let ids16=[]
try{ids16=JSON.parse(localStorage.getItem('khYT16')||'[]').filter(t=>typeof t==='string'&&/^[\w-]{11}$/.test(t))}catch{}
function refresh16(){let list=$('list16');list.replaceChildren();ids16.forEach((id,i)=>list.add(new Option('Video '+(i+1)+'  ·  '+id,id)));for(let k of ['list16','play16','del16'])$(k).hidden=!ids16.length;try{localStorage.setItem('khYT16',JSON.stringify(ids16))}catch{}}
window.kh21AudioChanged=muted=>{if($('v7Sound'))$('v7Sound').textContent=muted?'Unmute sound':'Mute sound';v12ApplyAudio();if(muted&&window.yt16active){end16();$('note16').textContent='Game muted. Unmute and press Play to restart the video.';}};
function end16(){window.yt16active=false;$('screen16').replaceChildren();$('web16').hidden=true}
window.endYT16=()=>{end16();v12Panel.classList.remove('yt16');$('yt16').hidden=true;$('switch16').textContent='YouTube'}
$('switch16').onclick=()=>{if(!$('yt16').hidden){window.endYT16();v12ApplyAudio(true);return}v12Panel.classList.add('yt16');$('yt16').hidden=false;$('switch16').textContent='MP3';refresh16();$('note16').textContent='Paste a video URL or select a saved video. Closing the phone stops YouTube.'}
function play16(){
 if(villageSounds.muted){$('note16').textContent='Turn game sound on before playing a video.';return;}let id=$('list16').value;if(!ids16.includes(id))return;end16();window.yt16active=true;v12Audio.pause()
 let f=document.createElement('iframe');f.title='YouTube player';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';f.src='https://www.youtube.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0';$('screen16').append(f);$('web16').href='https://www.youtube.com/watch?v='+id;$('web16').hidden=false
 $('note16').textContent=location.protocol==='file:'?'For embedded playback launch with Start-Game.cmd or use Open YouTube.':'Tap ▶ if needed. If playback is restricted, use Open YouTube.'
}
$('add16').onsubmit=e=>{e.preventDefault();let u;try{u=new URL($('url16').value.trim())}catch{}let id='',host=u?.hostname.replace(/^(www\.|m\.|music\.)/,'');if(host==='youtu.be')id=u.pathname.split('/')[1];else if(host==='youtube.com')id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
 if(!id||!/^[\w-]{11}$/.test(id)||!/^https?:$/.test(u.protocol)){$('note16').textContent='Enter a valid YouTube video link.';return}
 ids16=[id,...ids16.filter(t=>t!==id)];refresh16();$('url16').value='';play16()}
$('play16').onclick=play16;$('list16').onchange=play16;$('del16').onclick=()=>{end16();ids16=ids16.filter(t=>t!==$('list16').value);refresh16();$('note16').textContent='Removed from phone.'}
window.addEventListener('keydown',e=>{if(e.target.id==='url16'&&e.key!=='Escape')e.stopImmediatePropagation()},true)

// V18: shared traffic safety, camera tool and inspection metadata.
const v18HornTimes=new WeakMap();
function v18TrafficHold(f){
 const spec=v11TrafficSpecs.get(f);if(!spec||!spec.enabled()||f.manual)return false;
 const sx=Math.sin(f.heading),sz=Math.cos(f.heading),front=spec.front,half=spec.half;
 const ahead=(u,v,r,l=r)=>{let dx=u-f.u,dz=v-f.v,d=dx*sx+dz*sz;return d>-.15&&d<front+l+1.3+Math.min(3,(f.speed||0)*.45)&&Math.abs(dx*sz-dz*sx)<half+r+.18};
 let blocked=!flight&&!inside&&controlled?.vehicle?.f!==f&&ahead(x,z,.4);
 for(let p of v8Victims()){let q=p.root.position;if(!ahead(q.x,q.z,.35))continue;blocked=true;let side=Math.sign((q.x-f.u)*sz-(q.z-f.v)*sx)||1;for(let s of [side,-side]){let u=q.x+sz*s*.065,v=q.z-sx*s*.065;if(v8Clear(u,v,.22,f.solids||[])){q.x=u;q.z=v;p.v8DodgeUntil=life+.3;break}}}
 if(blocked&&life>=(v18HornTimes.get(f)||0)){v11Horn(f,spec);v18HornTimes.set(f,life+3)}
 for(let [o,s] of v11TrafficSpecs){if(o===f||!s.enabled()||!Number.isFinite(o.u))continue;if(Math.abs(ridgeHeight(o.u,o.v)-ridgeHeight(f.u,f.v))>2)continue;let a=o.heading-f.heading,r=Math.abs(Math.cos(a))*s.half+Math.abs(Math.sin(a))*s.front,l=Math.abs(Math.cos(a))*s.front+Math.abs(Math.sin(a))*s.half;if(ahead(o.u,o.v,r,l))return true;}
 return blocked;
}
const v18OldBlock=window.v11BlockCheck;window.v11BlockCheck=f=>v18TrafficHold(f)||v18OldBlock(f);
// Keep a conservative exclusion around the well for all cattle agents.
function v18CattleSafety(){for(let a of companions.values()){if(!a.cattle)continue;let q=a.root.position,dx=q.x-12,dz=q.z+96,d=Math.hypot(dx,dz);if(d<3.1){let k=3.1/Math.max(.01,d);q.x=12+(d<.01?3.1:dx*k);q.z=-96+dz*k;}}}
const v18Photo=document.createElement('div');v18Photo.id="v18Photo";v18Photo.hidden=true;v18Photo.style.cssText='position:fixed;inset:0;z-index:90;pointer-events:none;border:2px solid #ffffff88;color:white;font:14px system-ui';v18Photo.innerHTML='<div style="position:absolute;top:65px;left:18px;background:#102020dd;padding:12px;border-radius:9px"><button id="v18Rec">● REC</button> <button id="v18Snap">PHOTO</button><br><span id="v18Detect">Aim at an object</span></div><div style="position:absolute;left:50%;top:50%;font-size:28px;transform:translate(-50%,-50%)">+</div><div style="position:absolute;bottom:85px;right:20px"><button id="v18Minus">−</button> <button id="v18Plus">+</button> <button id="v18Close">Close</button></div>';document.body.append(v18Photo);v18Photo.querySelectorAll('button').forEach(b=>b.style.pointerEvents='auto');
let v18PhotoOn=false,v18PrevThird=false,v18Fov=72,v18Recorder=null,v18Chunks=[];const v18Ray=new T.Raycaster();
function v18Toggle(){if(!v18PhotoOn&&(inside||flight||settings.open||mapOpen))return;v18PhotoOn=!v18PhotoOn;v18Photo.hidden=!v18PhotoOn;if(v18PhotoOn){v18PrevThird=thirdPerson;v18Fov=camera.fov;chooseCamera('first')}else{chooseCamera(v18PrevThird?'third':'first');camera.fov=v18Fov;camera.updateProjectionMatrix();if(v18Recorder?.state==='recording')v18Recorder.stop()}}
function v18Save(blob,name){let a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('v18Close').onclick=v18Toggle;for(let [id,d] of [['v18Minus',8],['v18Plus',-8]])$(id).onclick=()=>{camera.fov=clamp(camera.fov+d,18,85);camera.updateProjectionMatrix()};
$('v18Snap').onclick=()=>{renderer.render(screen,ortho);renderer.domElement.toBlob(b=>{if(b)v18Save(b,'Khakata-photo.png')})};
$('v18Rec').onclick=()=>{try{if(v18Recorder?.state==='recording'){v18Recorder.stop();return}v18Chunks=[];v18Recorder=new MediaRecorder(renderer.domElement.captureStream(24));v18Recorder.ondataavailable=e=>{if(e.data.size)v18Chunks.push(e.data)};v18Recorder.onstop=()=>{let type=v18Recorder.mimeType;v18Save(new Blob(v18Chunks,{type}),'Khakata-recording.'+(type.includes('mp4')?'mp4':'webm'));$('v18Rec').textContent='● REC'};v18Recorder.start();$('v18Rec').textContent='■ STOP'}catch(e){message('Recording unsupported in this browser')}};
window.addEventListener('keydown',e=>{if(window.kh30PhotoKey?.(e))return;if(e.target.matches?.('input,textarea,select')||e.repeat)return;if(e.code==='Semicolon'||(e.code==='Escape'&&v18PhotoOn)){e.preventDefault();e.stopImmediatePropagation();v18Toggle()}},true);
function v18Inspect(){if(window.kh30PhotoActive?.()||!v18PhotoOn||frames%12)return;let candidates=[];for(let p of [...folk,...mintPeople])if(p.root.visible)candidates.push([p.root,p.id||p.name||'NPC']);for(let o of v13City.traffic)candidates.push([o.model,'city-vehicles/vehicles-'+String(o.index+1).padStart(2,'0')+' · '+o.data.name]);for(let a of companions.values())candidates.push([a.root,a.name]);for(let b of rides)candidates.push([b.model,b.name]);for(let o of v15Buildings)candidates.push([o.root,o.key]);candidates.push([busLife.model,'vehicles/akolaModels-bus'],[autoLifeModel,'vehicles/auto-rickshaw']);v18Ray.setFromCamera(new T.Vector2(),camera);let best=Infinity,label='No identified asset';for(let [root,name] of candidates){if(!root||!root.visible||root.position.distanceTo(camera.position)>65)continue;let hit=v18Ray.intersectObject(root,true)[0];if(hit&&hit.distance<best){best=hit.distance;label=name+' · '+best.toFixed(1)+' m'}}$('v18Detect').textContent=label;}
const v18Cart= bullCart(0,0,0);street.add(v18Cart);v18Cart.userData.assetName='Bullock cart';const v18CartDriver=makeAvatar(street,true);styleVillager(v18CartDriver,9);for(let i of [-1,1]){let ox=group(v18Cart,i*.56,0,2.05);cattleModel.make(ox,i<0?'Cow':'Brown')}
const v18CartRoute=trafficRoutes.vendor.path;const v18CartF=routeFollower({path:v18CartRoute,stops:[]},1.6,2,Math.floor(v18CartRoute.length*.52));v11Register(v18CartF,'cart',3.4,1.0);const v18CartSolid=[99999,99999,1.0,2.4];blocks.push(v18CartSolid);function v18CartTick(dt){v18CartF.step(dt);v18Cart.position.set(v18CartF.u,ridgeHeight(v18CartF.u,v18CartF.v),v18CartF.v);v18Cart.rotation.y=v18CartF.heading;v18CartSolid[0]=v18CartF.u;v18CartSolid[1]=v18CartF.v;v7Sit(v18CartDriver,v18Cart,[0,1.15,-.7],dt)}
// V19 | Local, sun-aligned city shadows. Village light volume stays intact.
const sun19=street.children.find(o=>o.isDirectionalLight);
street.add(sun19.target);
const fr19=sun19.shadow.camera;
Object.assign(fr19,{left:-61,right:61,top:61,bottom:-61,near:1,far:230});
fr19.updateProjectionMatrix();
sun19.shadow.mapSize.set(2048,2048);
sun19.shadow.bias=-.00022;
sun19.shadow.normalBias=.052;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const far19=new Map();
for(const b of v15Buildings){
 b.low.castShadow=true;
 const m=b.low.material;
 if(m!==v15Solid){
 if(!far19.has(m))far19.set(m,m.clone());
 b.low.material=far19.get(m);
 }
}
for(const o of v15RoadMeshes)o.receiveShadow=true;
wet.push(...v15RoadMeshes);
const reflect19={value:0};
v13CityRoot.traverse(o=>{
 if(!o.isMesh)return;
 o.receiveShadow=true;
 if(o.isInstancedMesh && (o.geometry!==v13CityGeo && o!==shadows16 || [v13Steel,v13Dark,v13Trunk].includes(o.material)))o.castShadow=true;
 if(o.material===v15VehiclePaint)o.castShadow=true;
});
const sunPath19=[[-.62,.51,.65],[.32,.95,.42],[.81,.42,-.37],[-.4,.8,.23]];
const aim19=new T.Vector3();
function light19(){
 reflect19.value=mode===1&&!flight?wetLevel:0;
 const active=mode===1 && v13CityRoot.visible && hour!==3 && !flight && z>115;
 sun19.castShadow=renderer.shadowMap.enabled=active;
 const a=sunPath19[hour];
 aim19.set(Math.round(x/4)*4,0,Math.round(z/4)*4);
 sun19.target.position.copy(aim19);
 sun19.position.set(...a).normalize().multiplyScalar(115).add(aim19);
}
v13Kerb.color.setHex(0xa8a197);
v13Concrete.color.setHex(0x99978f);
v15VehiclePaint.roughness=.34;
v15VehiclePaint.metalness=.18;
// Wet asphalt and paving use the same local stone scans as the village.
function surface19(m,kind){
 m.customProgramCacheKey=()=>'kh19-'+kind;
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{rock19:atmosphere.stoneTex,age19:atmosphere.ageTex,wet19:atmosphere.rainRoad,dusk19:atmosphere.v9Lighting});
 s.vertexShader='varying vec3 pos19;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 world19=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 world19=instanceMatrix*world19;
 #endif
 pos19=(modelMatrix*world19).xyz;
 #include <project_vertex>`);
 s.fragmentShader='varying vec3 pos19; uniform sampler2D rock19,age19; uniform float wet19,dusk19;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 uv19=pos19.xz;
 vec3 grit19=texture2D(rock19,uv19*.178).rgb;
 float stain19=texture2D(age19,uv19*.081).r;
 float fine19=texture2D(rock19,uv19*.97).r;
 float pool19=wet19*smoothstep(.46,.69,grit19.g*.7+.38*stain19);
 `+(kind==='road'?`
 diffuseColor.rgb=mix(vec3(.079,.082,.09),vec3(.152,.135,.116),smoothstep(.27,.74,stain19))*(.47+.54*grit19.r+.49*fine19)*(1.-.48*pool19);
 `:kind==='stone'?`
 vec2 q19=uv19*vec2(.8,1.6);
 vec2 dist19=abs(fract(q19)-.5);
 vec2 seam19=smoothstep(vec2(.472),vec2(.49),dist19)*(1.-smoothstep(vec2(.015),vec2(.20),fwidth(q19)));
 diffuseColor.rgb*=(.54+.46*stain19+.38*fine19)*(1.-.31*max(seam19.x,seam19.y))*(1.-.3*pool19);
 `:`
 vec2 face19=vec2(pos19.x+pos19.z,pos19.y);
 float patina19=texture2D(age19,face19*vec2(.16,.08)).r;
 float speck19=texture2D(rock19,face19*.57).r;
 float lum19=dot(diffuseColor.rgb,vec3(.21,.72,.07));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum19),.18)*(.72+.35*patina19+.19*speck19)*(.62+.38*smoothstep(.0,2.4,pos19.y));
 `));
 if(kind==='far'||kind==='wall')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec2 bay19=face19/vec2(2.94,3.06);
 vec2 cell19=abs(fract(bay19)-.5);
 float lamp19=fract(sin(dot(floor(bay19),vec2(12.73,76.43)))*27834.3);
 float glass19=1.-smoothstep(.27,.34,max(cell19.x,cell19.y));
 if(abs(normalize(cross(dFdx(pos19),dFdy(pos19))).y)<.22 && pos19.y>1.35){
 float tint19=${kind==='far'?'smoothstep(.12,.28,lum19)':'0.'};
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.061,.099,.132)*(.68+lamp19*.52),tint19*glass19*.81);
 float lit19=${kind==='far'?'glass19':'(1.-smoothstep(.055,.135,lum19))'};
 totalEmissiveRadiance+=vec3(.95,.54,.21)*dusk19*lit19*smoothstep(.67,.71,lamp19)*.68;
 }`);
 if(kind==='road'){
 Object.assign(s.uniforms,{mirror19:atmosphere.mirror,view19:atmosphere.screenSize,strength19:reflect19});
 s.fragmentShader='uniform sampler2D mirror19;uniform vec2 view19;uniform float strength19;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(strength19>.001 && pos19.y<.16 && pool19>.005){
 vec2 screen19=gl_FragCoord.xy/view19;
 screen19.x=1.-screen19.x;
 vec2 wave19=(grit19.rb-.5)*(.024-.021*pool19);
 vec3 reflected19=textureLod(mirror19,clamp(screen19+wave19,vec2(.001),vec2(.999)),mix(3.7,.6,pool19)).rgb;
 float angle19=1.-abs(normalize(cameraPosition-pos19).y);
 totalEmissiveRadiance+=reflected19*pool19*(.036+.32*pow(angle19,4.));
 }`);
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(.89,.23,pool19);`);
 }
 };
 m.needsUpdate=true;
}
for(const m of [v13Kerb,v13Concrete])surface19(m,'stone');
surface19(v15RoadMat,'road');
for(const m of far19.values())surface19(m,'far');
for(const m of [...v15TintMats.values(),v15Solid])surface19(m,'wall');

// The village is merged static geometry. Refresh its sun depth only on time
// changes or after crossing a 40 m cache boundary, never on every frame.
const village19=new T.Scene(), eye19=new T.OrthographicCamera(-86,86,86,-86,1,360);
const depth19=new T.WebGLRenderTarget(2048,2048);
depth19.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);
const villageLight19={value:0}, villageMatrix19={value:new T.Matrix4()};
const casters19=new Map();
for(const o of street.children){
 const m=o.material;
 if(!m?.isShaderMaterial || !m.uniforms.volume || !o.geometry.attributes.albedo)continue;
 const leaf=m.uniforms.leaf.value;
 if(!casters19.has(leaf))casters19.set(leaf,new T.MeshBasicMaterial({side:T.DoubleSide,map:leaf,alphaTest:leaf? .4:0,colorWrite:false}));
 village19.add(new T.Mesh(o.geometry,casters19.get(leaf)));
 Object.assign(m.uniforms,{sunMap19:{value:depth19.depthTexture},sunMatrix19:villageMatrix19,sunPower19:villageLight19});
 m.fragmentShader=`uniform sampler2D sunMap19;uniform mat4 sunMatrix19;uniform float sunPower19;
 `+m.fragmentShader.replace('vec3 mist=',`
 if(sunPower19>0. && emit<.1){
 vec3 coord19=(sunMatrix19*vec4(P+.075*n,1.)).xyz*.5+.5;
 float rim19=max(abs(coord19.x-.5),abs(coord19.y-.5));
 if(rim19<.499){
 float occl19=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float d19=texture2D(sunMap19,coord19.xy+vec2(float(i),float(j))/2048.).r;
 occl19+=smoothstep(.00027,.00063,coord19.z-d19);
 }
 col*=1.-vec3(.55,.49,.41)*sunPower19*(occl19/9.)*(1.-smoothstep(.39,.499,rim19));
 }}
 vec3 mist=`);
 m.needsUpdate=true;
}
let tile19='';
function villageSun19(){
 villageLight19.value=mode===1 && hour!==3 && z<165 && !flight ? 1.-.63*wetLevel : 0;
 if(!villageLight19.value)return;
 const u=Math.round(x/40)*40,v=Math.round(z/40)*40,key=[u,v,hour].join('/');
 if(key===tile19)return;
 const center19=new T.Vector3(u,0,v);
 eye19.position.set(...sunPath19[hour]).normalize().multiplyScalar(175).add(center19);
 eye19.lookAt(center19);eye19.updateMatrixWorld();
 villageMatrix19.value.multiplyMatrices(eye19.projectionMatrix,eye19.matrixWorldInverse);
 const previous=renderer.getRenderTarget();
 renderer.setRenderTarget(depth19);renderer.render(village19,eye19);renderer.setRenderTarget(previous);
 tile19=key;
}

// Cars are children of street, outside the city batch.
for(const {model,data} of v15VehicleSet){
 model.traverse(o=>{if(o.material===v15VehiclePaint || o.material===v15TrafficWheel)o.castShadow=true});
 vehicleGroundShadow(model,data.size[0]*1.48,data.size[2]*1.25);
 model.children.at(-1).position.y=.022;
}
v15TrafficWheel.color.setHex(0x62676c);
const feet19=new T.Mesh(new T.PlaneGeometry(1.12,.87),vehicleShadow);
feet19.rotation.x=-Math.PI/2;street.add(feet19);
// Warm light footprints at each actual pole, one draw for the whole district.
const poolMat19=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power19:atmosphere.v9Lighting},
 vertexShader:`varying vec2 local19;void main(){local19=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 local19;uniform float power19;void main(){
 float fade19=max(0.,1.-length(local19));gl_FragColor=vec4(.34,.187,.063,fade19*fade19*power19);}`
});
const pools19=new T.InstancedMesh(new T.PlaneGeometry(16,16),poolMat19,v13City.lamps.length);
v13City.lamps.forEach((p,i)=>{
 const o=new T.Object3D();o.rotation.x=-Math.PI/2;
 o.position.set(p.x,Math.max(.066,p.y-4.85+.066),p.z);o.updateMatrix();pools19.setMatrixAt(i,o.matrix);
});
pools19.computeBoundingSphere();v13CityRoot.add(pools19);
function contacts19(){
 pools19.visible=v9Night>0;
 feet19.visible=avatar.r.visible&&!mounted&&!controlled&&!flight;
 if(feet19.visible)feet19.position.set(x,ridgeHeight(x,z)+(z>145?.064:.018),z);
}
// V19 prayer interaction. The supplied GLB is kept external so it can be
// replaced without rebuilding the rest of the world.
const prayerSites=[
 {name:'मंदिर',x:-168,z:-75},
 {name:'बुद्ध विहार',x:86,z:-24}
];
const prayerRoot=group(street), prayerActors=[], prayerModelUrl='assets/Praying%20(1)-compressed.glb';
let prayerAsset=null, prayerPlayer=null, prayerActive=false, prayerSite=null, prayerCooldown=0;
const prayerButton=document.createElement('button');
prayerButton.textContent='🙏 प्रार्थना  ·  P';
prayerButton.style.cssText='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:12;display:none;border:1px solid #f5d88a;background:#18272ddd;color:#ffe9ae;border-radius:22px;padding:11px 18px;font:600 14px system-ui;cursor:pointer;box-shadow:0 4px 22px #0008;';
document.body.append(prayerButton);
function prayerClone(source){return v9Clone(source);}
function prayerMake(root,height=1.7){
 const model=prayerClone(prayerAsset.scene), fit=group(root), mixer=new T.AnimationMixer(model);
 fit.add(model); model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const b=new T.Box3().setFromObject(model), size=b.getSize(new T.Vector3()), center=b.getCenter(new T.Vector3());
 const scale=height/Math.max(.001,size.y);fit.scale.setScalar(scale);fit.position.set(-center.x*scale,-b.min.y*scale,-center.z*scale);
 const clip=prayerAsset.animations.find(a=>/pray|praying|idle|default/i.test(a.name))||prayerAsset.animations[0];
 const action=clip?mixer.clipAction(clip):null;if(action)action.play();
 return {root,fit,model,mixer,action,clip,site:0,t:0,active:false};
}
function prayerShowMessage(text){
 let el=document.getElementById('prayer-status');if(!el){el=document.createElement('div');el.id='prayer-status';el.style.cssText='position:fixed;left:50%;bottom:145px;transform:translateX(-50%);z-index:12;color:#ffe9ae;background:#122028d9;border:1px solid #f5d88a66;border-radius:18px;padding:8px 14px;font:13px system-ui;pointer-events:none;';document.body.append(el);}
 el.textContent=text;el.hidden=false;clearTimeout(el._timer);el._timer=setTimeout(()=>el.hidden=true,2600);
}
function prayerStart(){
 if(!prayerPlayer||!prayerSite||prayerCooldown>0)return;
 prayerActive=true;prayerPlayer.root.visible=true;avatar.r.visible=false;prayerPlayer.root.position.set(x,ridgeHeight(x,z)+.012,z);prayerPlayer.root.rotation.y=yaw+PI;prayerPlayer.mixer.stopAllAction();if(prayerPlayer.action)prayerPlayer.action.reset().play();
 prayerShowMessage('प्रार्थना शुरू हुई · रोकने के लिए P या क्लिक करें');
}
function prayerStop(){if(!prayerActive)return;prayerActive=false;if(prayerPlayer){prayerPlayer.root.visible=false;prayerPlayer.mixer.stopAllAction();}prayerCooldown=.35;prayerShowMessage('प्रार्थना समाप्त');}
function prayerToggle(){if(prayerActive)prayerStop();else prayerStart();}
function prayerTick(dt){
 prayerCooldown=Math.max(0,prayerCooldown-dt);
 let nearest=prayerSites.map((s,i)=>({s,i,d:Math.hypot(x-s.x,z-s.z)})).sort((a,b)=>a.d-b.d)[0];
 prayerSite=nearest&&nearest.d<5.2?nearest.s:null;
 prayerButton.style.display=prayerSite&&!mounted&&!inside&&!flight?'block':'none';
 if(prayerActive){if(!prayerSite||mounted||inside||flight){prayerStop();}else{prayerPlayer.root.position.set(x,ridgeHeight(x,z)+.012,z);prayerPlayer.root.rotation.y=yaw+PI;prayerPlayer.mixer.update(dt);}}
 for(const a of prayerActors){a.t+=dt;let target=prayerSites[a.site],next=prayerSites[1-a.site],phase=a.t%28;
  if(phase<7){a.root.position.lerp(new T.Vector3(target.x,ridgeHeight(target.x,target.z)+.012,target.z),Math.min(1,dt*.7));a.root.rotation.y=Math.atan2(target.x-a.root.position.x,target.z-a.root.position.z);a.active=false;}
  else if(phase<19){a.root.position.set(target.x,ridgeHeight(target.x,target.z)+.012,target.z);a.root.rotation.y=Math.PI;a.active=true;}
  else {a.root.position.lerp(new T.Vector3(next.x,ridgeHeight(next.x,next.z)+.012,next.z),Math.min(1,dt*.7));a.root.rotation.y=Math.atan2(next.x-a.root.position.x,next.z-a.root.position.z);a.active=false;}
  a.root.visible=true;if(a.action){a.action.paused=!a.active;if(a.active)a.mixer.update(dt);}
  if(phase>=27&&phase<27+dt)a.site=1-a.site;
 }
}
updates.push(prayerTick);
// The camera pass runs after updates; keep the normal avatar hidden while the
// prayer overlay is active so both meshes never render on top of each other.
const prayerCameraBase=playerCamera;
playerCamera=(dt)=>{prayerCameraBase(dt);if(prayerActive&&prayerPlayer){avatar.r.visible=false;prayerPlayer.root.visible=true;prayerPlayer.root.position.set(x,ridgeHeight(x,z)+.012,z);prayerPlayer.root.rotation.y=yaw+PI;}};
prayerButton.onclick=prayerToggle;
window.addEventListener('keydown',e=>{if(e.code==='KeyP'&&!e.repeat&&!settings.open&&!mapOpen){e.preventDefault();prayerToggle();}});
try{
 const prayerLoader=new V9GLTFLoader();
 if(typeof MeshoptDecoder!=='undefined'&&prayerLoader.setMeshoptDecoder)prayerLoader.setMeshoptDecoder(MeshoptDecoder);
 await new Promise((resolve,reject)=>prayerLoader.load(prayerModelUrl,g=>{prayerAsset=g;resolve(g)},undefined,reject));
 prayerPlayer=prayerMake(group(street),1.76);prayerPlayer.root.visible=false;
 for(let i=0;i<4;i++){let a=prayerMake(group(prayerRoot),1.58+(i%2)*.08);a.site=i%2;a.t=i*6.2;a.root.visible=true;prayerActors.push(a);}
}catch(e){console.warn('Prayer GLB unavailable',e);prayerButton.title='Prayer model unavailable';}
window.prayerDebug=()=>({loaded:!!prayerAsset,player:!!prayerPlayer,npcs:prayerActors.length,site:prayerSite,active:prayerActive,button:prayerButton.style.display,avatarVisible:avatar.r.visible,prayerVisible:!!prayerPlayer?.root.visible});
// V24: reversible, small village drainage pilot. Two open runs feed a buried
// collector; only the headwall and apron are visible where it meets the river.
const kh24DrainRoot=group(street);
kh24DrainRoot.name='Khakata — pilot village drains';
const kh24DrainStone=new T.MeshStandardMaterial({color:0x746f60,roughness:.94,side:T.DoubleSide});
const kh24DrainBed=new T.MeshStandardMaterial({color:0x373831,roughness:.97,side:T.DoubleSide});
const kh24DrainIron=new T.MeshStandardMaterial({color:0x3b413d,roughness:.86});
const kh24DrainWater=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{clock:atmosphere.t,part:atmosphere.period,runoff:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float clock,part,runoff;
 void main(){float rip=sin(p.y*23.-clock*(3.+6.*runoff)+sin(p.x*14.+p.y*8.))*.5+.5;
 float streak=pow(rip,8.)*(.22+.78*abs(sin(p.x*9.+p.y*4.2)));
 float bank=smoothstep(.01,.27,min(p.x,1.-p.x));
 vec3 c=mix(vec3(.16,.17,.103),vec3(.24,.36,.31),bank);
 c+=vec3(.22,.27,.22)*streak*(.30+runoff*.7);
 float light=part>2.5?.36:part>1.5?.68:1.;
 gl_FragColor=vec4(c*light,1.);
 #include <colorspace_fragment>
 }`
});
function kh24DrainStrip(path,profile,material){
 const pos=[],uv=[],ix=[];
 let length=0;
 for(let i=0;i<path.length;i++){
  const [x,z,h]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
  if(i)length+=Math.hypot(x-a[0],z-a[1]);
  profile.forEach(([l,y],j)=>{pos.push(x+l*dz/d,h+y,z-l*dx/d);uv.push(j/(profile.length-1),length);});
  if(i)for(let j=1;j<profile.length;j++){const k=i*profile.length+j,n=profile.length;ix.push(k-n-1,k-1,k,k-n-1,k,k-n);}
 }
 const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return mesh(kh24DrainRoot,g,material,0,0,0);
}
function kh24DrainCover(p,a,b,grate=false){
 const h=p[2],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),g=group(kh24DrainRoot,p[0],h,p[1]);g.rotation.y=yaw;
 if(!grate)box(g,kh24DrainStone,0,.172,0,.97,.108,.98);
 else{
  for(const k of [-1,1])box(g,kh24DrainIron,0,.123,k*.215,.80,.032,.044);
  for(let k=-4;k<=4;k++)box(g,kh24DrainIron,k*.087,.123,0,.032,.033,.46);
 }
}
function kh24DrainBuild(path,covers=[]){
 const side=[[-.47,.016],[-.47,.143],[-.32,.143],[-.28,.028]];
 kh24DrainStrip(path,side,kh24DrainStone);
 kh24DrainStrip(path,side.map(([x,y])=>[-x,y]).reverse(),kh24DrainStone);
 kh24DrainStrip(path,[[-.30,.013],[.30,.013]],kh24DrainBed);
 kh24DrainStrip(path,[[-.264,.034],[.264,.034]],kh24DrainWater);
 covers.forEach(i=>kh24DrainCover(path[i],path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)],i===0||i===path.length-1));
}
const kh24DrainRuns=[];
function kh24DrainRoad(index,lo,hi,side){
 const [w,road]=trails[index],path=[];
 for(let i=1;i<road.length-1;i++){
  const [x,z]=road[i];if(x<lo||x>hi)continue;
  const dx=road[i+1][0]-road[i-1][0],dz=road[i+1][1]-road[i-1][1],d=Math.hypot(dx,dz),offset=(w*.5+.80)*side;
  const u=x+dz/d*offset,v=z-dx/d*offset;
  path.push([u,v,ridgeHeight(u,v)-.007]);
 }
 if(path.length>4){kh24DrainBuild(path,[0,Math.floor(path.length*.47),path.length-1]);kh24DrainRuns.push(path);}
}
kh24DrainRoad(2,10.5,23.2,-1); // the houses just east of the chowk
kh24DrainRoad(8,-23.6,-10.3,1); // north lane, set back from the junction
// The existing Ghat water plane is at y=.039 and begins at z=-106.
// The last apron ends inside that water, not at the village boundary.
const kh24DrainOutfall=[[-20.8,-103.7,.05],[-20.6,-105.0,.04],[-20.2,-106.8,.022],[-19.7,-108.3,.006],[-19.4,-109.5,-.012]];
kh24DrainBuild(kh24DrainOutfall);
{
 const h=group(kh24DrainRoot,-20.8,.04,-103.68);h.rotation.y=.15;
 for(const a of [-1,1])box(h,kh24DrainStone,.51*a,.22,0,.26,.45,.34);
 box(h,kh24DrainStone,0,.414,0,1.27,.18,.52);
 box(h,kh24DrainBed,0,.19,.105,.73,.32,.025);
 for(let j=-3;j<=3;j++)box(h,kh24DrainIron,j*.097,.19,.131,.021,.32,.023);
}
let kh24DrainsVisible=true;
try{kh24DrainsVisible=localStorage.getItem('kh24VillageDrains')!=='off';}catch{}
kh24DrainRoot.visible=kh24DrainsVisible;
const kh24DrainSetting=document.createElement('label');
kh24DrainSetting.append('Village drains');
const kh24DrainSwitch=document.createElement('input');kh24DrainSwitch.type='checkbox';kh24DrainSwitch.id='kh24VillageDrains';kh24DrainSwitch.checked=kh24DrainsVisible;kh24DrainSetting.append(kh24DrainSwitch);
$('v7Wet').before(kh24DrainSetting);
kh24DrainSwitch.addEventListener('change',()=>{
 kh24DrainRoot.visible=kh24DrainSwitch.checked;
 try{localStorage.setItem('kh24VillageDrains',kh24DrainSwitch.checked?'on':'off');}catch{}
 dirty=true;
});
tick(()=>{if(kh24DrainRoot.visible)kh24DrainWater.uniforms.runoff.value=wetLevel;});

// Map pins follow the actual centerlines; visiting uses a separate clear spot on the road.
for(const [name,path,arrival,details] of [
 ['Drain · Shivaji Chowk East',kh24DrainRuns[0],[16.7,-13.65,Math.PI,-.20],'East of Shivaji Maharaj Chowk, by the houses on the south side of the lane.'],
 ['Drain · North Village Lane',kh24DrainRuns[1],[-17.8,-76.4,0,-.24],'On the northern lane, along its north shoulder.'],
 ['Drain · Ghat River Outlet',kh24DrainOutfall,[-20.7,-101.3,0,-.25],'At the village riverbank, just beyond the northern road.']
]){
 if(!path?.length)continue;
 const p=path[Math.floor(path.length/2)];
 destination(name,...arrival);
 Object.assign(stops.at(-1),{feature:'drain',markA:p[0],markB:p[1],details});
}
// V27 player tools: safe checkpoints, photo poses and opt-in stamina.
const kh27PlayerTools=(()=>{
 const finitePose=p=>p&&[p.a,p.b,p.w,p.h].every(Number.isFinite)&&Math.abs(p.a)<500&&p.b>=-175&&p.b<=389.7;
 const get=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('kh26.'+key))??fallback}catch{return fallback}};
 const save=(key,value)=>{try{localStorage.setItem('kh26.'+key,JSON.stringify(value))}catch{}};
 let saved=get('checkpoint',null),points=finitePose(saved)?[saved]:[],nextCheckpoint=0,nextStore=0;
 let staminaOn=get('stamina',false)===true,stamina=100,winded=false;
 let poseName='',poseHeading=0,orbitTurn=0,orbitLift=.16,orbitDrag=null,photoClean=false;

 const ownButton=(id,txt,fn)=>{
  const b=document.createElement('button');b.id=id;b.type='button';b.textContent=txt;b.addEventListener('click',fn);return b;
 };
 const layer=document.createElement('style');layer.textContent=[
 '#kh26PhotoModes button{background:#203c45;color:#f5f0de;border:1px solid #a6c5bc70;border-radius:6px;padding:4px 8px;cursor:pointer;font:650 11px system-ui}',
 '#kh26Stamina{position:fixed;z-index:17;left:50%;bottom:10px;transform:translateX(-50%);color:#f4f4ed;border:1px solid #8caea695;background:#112c36ed;border-radius:10px;box-shadow:0 4px 17px #00111565;font:10px system-ui;display:flex;align-items:center;gap:7px;width:128px;padding:4px 7px;pointer-events:none}',
 '#kh26Stamina meter{width:84px;accent-color:#a8ca9b}',
 '#kh26Stamina[hidden],body.mapOn #kh26Stamina,body.indoors #kh26Stamina,body.clean #kh26Stamina,body.kh26TakingPhoto #kh26Stamina,body:has(#khSettings[open]) #kh26Stamina,body.indoors #kh27PhotoHUD{display:none!important}',
 '#v12MusicHUD #kh27PhotoHUD svg{width:21px;height:21px}',
 '#kh26PhotoModes{display:flex;flex-wrap:wrap;gap:5px;align-items:center;max-width:min(350px,calc(100vw - 36px));margin-top:8px;pointer-events:auto}',
 '#kh26PhotoModes button[aria-pressed=true]{background:#cfb977;color:#182620;border-color:#f6e4ac}#v18Photo button{pointer-events:auto}',
 '#kh26ActivitiesPanel{display:grid;gap:4px;margin-top:11px}#kh26ActivitiesPanel h3{margin:6px 0 1px;font:750 14px system-ui}#kh26ActivitiesPanel .v7row{margin:0}',
 ].join('\n');document.head.append(layer);

 const bar=document.createElement('div');bar.id='kh26Stamina';bar.hidden=true;
 const meter=document.createElement('meter');meter.max=100;meter.value=100;meter.setAttribute('aria-label','Player stamina');
 bar.append('Stamina ',meter);document.body.append(bar);

 const home=()=>stops.find(o=>o.name==='Home')||{a:74,b:-15.1,w:0,h:.113};
 const repl=(e,str)=>{if(e.textContent!==str)e.textContent=str};
 const notify=message;
 const walking=()=>!inside&&!flight&&!mounted&&!controlled;
 function occupied(u,v){
  return folk.some(q=>!q.mintReplacement&&!q.khRainHidden&&q.root.position.distanceToSquared({x:u,y:q.root.position.y,z:v})<.40)||
   mintPeople.some(q=>q.route&&Math.hypot(q.root.position.x-u,q.root.position.z-v)<.52);
 }
 function ground(u,v,r=.33){return Number.isFinite(u)&&Number.isFinite(v)&&v>=-175&&v<=389.7&&clearAt(u,v,r,null)&&!occupied(u,v)}
 function checkpoint(dt){
  if(!walking()||v18PhotoOn||window.kh26Locomotion?.air||life<nextCheckpoint)return;
  nextCheckpoint=life+1.28;
  if(!ground(x,z,.39))return;
  if(points.length&&Math.hypot(x-points.at(-1).a,z-points.at(-1).b)<2.7)return;
  const p={a:x,b:z,w:yaw,h:pitch};points.push(p);if(points.length>6)points.shift();
  if(life>nextStore){save('checkpoint',p);nextStore=life+10;}
 }
 function resetTo(which='safe'){
  const base=which==='home'?[home()]:[...points].reverse().sort((a,b)=>(Math.hypot(x-a.a,z-a.b)<1.2?1:0)-(Math.hypot(x-b.a,z-b.b)<1.2?1:0));
  // Fallback rules recheck live objects and terrain; a saved location is never blindly trusted.
  let row;for(const look of [...base,home(),{a:0,b:122,w:0,h:.15}]){const p=kh20FindArrival(look.a,look.b,(u,v)=>ground(u,v,.36));if(p){row=[look,p];break;}}
  if(!row){notify('No safe landing nearby. Move to open ground.');return false;}
  const [look,p]=row;
  if(v18PhotoOn)v18Toggle();
  if(mapOpen)toggleMap();
  if(inside)indoors(false);
  if(controlled)land();
  if(mounted){
   interactBike();
   if(mounted){
    const bike=mounted,here=kh20FindArrival(p[0],p[1],(u,v)=>Math.hypot(u-p[0],v-p[1])>1.7&&clearAt(u,v,.73,bike)&&!occupied(u,v));
    if(!here){notify('No space to park the bike safely.');return false;}
    [bike.x,bike.z]=here;bike.a=yaw;bike.model.position.set(bike.x,ridgeHeight(bike.x,bike.z)+.027,bike.z);bike.model.rotation.set(0,bike.a+PI,0);bike.model.visible=true;mounted=null;motorSound(false);
   }
  }
  // Recheck after parking or exiting. No world/traffic resets.
  const next=ground(p[0],p[1],.36)?p:kh20FindArrival(p[0],p[1],(u,v)=>ground(u,v,.36));
  if(!next){notify('Arrival blocked. Try again when the area clears.');return false;}
  [x,z]=next;yaw=Number.isFinite(look.w)?look.w:0;pitch=Number.isFinite(look.h)?look.h:0;
  keys={};pointer=null;favorite=null;velocity=lean=phase=sway=0;dirty=true;tipUntil=0;if(typeof kh26ResetWalk==='function')kh26ResetWalk();where(x,z,yaw);nextCheckpoint=life+1.5;
  $('tips').innerHTML=baseTips;
  notify(which==='home'?((look===base[0])?'Returned home':'Home was blocked · moved to safe ground'):'Returned to a safe spot');
  return true;
 }
 window.kh26CanSprint=()=>!staminaOn||!winded;
 const orbitOn=()=>!!poseName&&v18PhotoOn&&walking();
 window.kh26PoseLocked=()=>orbitOn()||!!window.kh28WheelOpen?.();
 function updateStamina(dt){
  if(!staminaOn)return;
  const active=window.kh26Locomotion,sprinting=walking()&&!v18PhotoOn&&!!active?.moving&&!!active?.sprinting&&!winded;
  stamina=Math.max(0,Math.min(100,stamina+dt*(sprinting?-15.5:walking()?10.8:14)));
  if(stamina<.7)winded=true;
  if(winded&&stamina>=27)winded=false;
  if(meter.value!==Math.round(stamina))meter.value=Math.round(stamina);
  bar.hidden=!!window.kh32SupplyState||inside||flight||!!mounted||!!controlled;
 }

 const poses=[['Free lens',''],['Stand','Idle'],['Wave','Wave'],['Look around','Look around'],['Clap','Clap']];
 const poseControls=document.createElement('div');poseControls.id='kh26PhotoModes';poseControls.setAttribute('role','group');poseControls.setAttribute('aria-label','Photo poses');
 function syncPoses(){for(const b of poseControls.querySelectorAll('button')){b.disabled=!!b.dataset.pose&&(!walking()||!!window.kh26Locomotion?.air);b.setAttribute('aria-pressed',String(b.dataset.pose===poseName));}}
 function pose(name){
  if(!v18PhotoOn||name&&(!walking()||window.kh26Locomotion?.air)||!poses.some(p=>p[1]===name))return false;
  if(name&&!poseName){poseHeading=avatar.heading;orbitTurn=yaw;orbitLift=.16;}poseName=name;
  // Temporary camera selection does not overwrite the chosen gameplay preference.
  thirdPerson=!!poseName;$('khCamera').value=thirdPerson?'third':'first';keys={};syncPoses();return true;
 }
 for(const [label,name] of poses){const b=ownButton('kh26Pose'+label.replace(' ',''),label,()=>pose(name));b.dataset.pose=name;poseControls.append(b)}
 v18Photo.firstElementChild?.append(poseControls);
 rideHint.classList.add('kh28GameplayPrompt');
 const photoButton=ownButton('kh27PhotoHUD','',()=>v18Toggle());
 photoButton.className='kh21Icon';photoButton.title='Photo mode · ;';photoButton.setAttribute('aria-label','Photo mode');
 photoButton.setAttribute('aria-controls','v18Photo');photoButton.setAttribute('aria-expanded','false');
 photoButton.setAttribute('aria-keyshortcuts',';');
 photoButton.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="M3 6.5h4l1.8-2.2h6.4L17 6.5h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1v-11a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/></svg>';
 $('v12PhoneButton')?.after(photoButton);
 // A real wheel on the scene or photo controls, not a map, menu, trackpad pinch or browser zoom.
 window.addEventListener('wheel',e=>{
  if(window.kh30PhotoActive?.()||!v18PhotoOn||mapOpen||settings.open||!v12Panel.hidden||e.ctrlKey||e.metaKey||!e.deltaY)return;
  e.preventDefault();e.stopImmediatePropagation();
  const px=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?Math.max(400,innerHeight):1);
  camera.fov=clamp(camera.fov+clamp(px*.07,-9,9),18,85);camera.updateProjectionMatrix();
 },{capture:true,passive:false});
 const restore=ownButton('kh28PhotoRestore','Show photo controls',()=>cleanPhoto(false));
 restore.hidden=true;v18Photo.append(restore);
 const hide=ownButton('kh28PhotoHide','Hide photo controls',()=>cleanPhoto(true));
 const note=document.createElement('span');note.textContent='Drag to orbit · Scroll or + / − to zoom';note.style.cssText='display:block;margin-top:7px;font-size:11px;';
 v18Photo.firstElementChild?.append(hide,note);
 function cleanPhoto(on){
  photoClean=!!on&&v18PhotoOn;
  document.body.classList.toggle('kh28PhotoClean',photoClean);restore.hidden=!photoClean;
  if(photoClean)restore.focus({preventScroll:true});
 }
 const stopDrag=e=>{if(orbitDrag&&(!e||e.pointerId===orbitDrag.id)){const id=orbitDrag.id;orbitDrag=null;if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);}};
 window.addEventListener('pointerdown',e=>{
  if(window.kh30PhotoActive?.()||!v18PhotoOn||e.target!==canvas)return;
  if(orbitOn()){
   e.preventDefault();e.stopImmediatePropagation();
   if(orbitDrag||e.button!==0)return;
   orbitDrag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
  }
 },true);
 window.addEventListener('pointermove',e=>{
  if(!orbitDrag||e.pointerId!==orbitDrag.id)return;
  e.preventDefault();e.stopImmediatePropagation();
  orbitTurn=(orbitTurn-(e.clientX-orbitDrag.x)*.006)% (2*Math.PI);
  orbitLift=clamp(orbitLift+(e.clientY-orbitDrag.y)*.006,-.26,1.31);
  orbitDrag.x=e.clientX;orbitDrag.y=e.clientY;
 },true);
 function endPhotoDrag(e){if(orbitDrag&&e.pointerId===orbitDrag.id){e.stopImmediatePropagation();stopDrag(e);}}
 window.addEventListener('pointerup',endPhotoDrag,true);window.addEventListener('pointercancel',endPhotoDrag,true);
 canvas.addEventListener('lostpointercapture',stopDrag);window.addEventListener('blur',()=>stopDrag());
 const oldPhotoToggle=v18Toggle;
 v18Toggle=function(){
  let preference=null;try{preference=localStorage.getItem('khCamera')}catch{}
  const before=v18PhotoOn;
  if(!before){if(!window.ready||prayerActive||!v12Panel.hidden)return;window.kh28OpenWheel?.(false);}
  oldPhotoToggle();
  if(before!==v18PhotoOn){
   photoButton.setAttribute('aria-expanded',String(v18PhotoOn));
   try{if(preference===null)localStorage.removeItem('khCamera');else localStorage.setItem('khCamera',preference)}catch{}
   poseName='';keys={};pointer=null;cleanPhoto(false);stopDrag();document.body.classList.toggle('kh26TakingPhoto',v18PhotoOn);
   if(v18PhotoOn&&walking()&&!window.kh26Locomotion?.air){pose('Idle');if(typeof kh26ResetWalk==='function')kh26ResetWalk();}else syncPoses();
  }
 };
 $('v18Close').onclick=()=>v18Toggle();
 const oldMap=toggleMap;toggleMap=function(){if(!mapOpen&&v18PhotoOn)v18Toggle();return oldMap()};
 const oldSettings=v7Open;v7Open=function(){if(v18PhotoOn)v18Toggle();return oldSettings()};$('khGear').onclick=()=>v7Open();
 const gameplayCamera=playerCamera;
 playerCamera=function(dt){
  if(!orbitOn())return gameplayCamera(dt);
  headBone.scale.copy(headScale);avatar.r.visible=true;
  const h=ridgeHeight(x,z)+v12SalonFloor(x,z)+(x>HX-1.88&&x<HX+1.85&&z>=HZ?.68*Math.max(0,1-(z-HZ)/(x>HX+.74?1.3:2.7)):0);
  avatar.r.position.set(x,h,z);avatar.r.rotation.y=avatar.heading=poseHeading;
  const name=avatar.actions[poseName]?poseName:'Idle',anim=avatar.actions[name];setAvatarAction(avatar,name,0,0);
  if(anim){anim.time=anim.getClip().duration*(name==='Idle'?.15:name==='Wave'?.28:name==='Clap'?.30:.29);avatar.mixer.update(0);}
  avatar.r.updateMatrixWorld(true);
  const saveYaw=yaw,savePitch=pitch,radius=4.6;
  yaw=orbitTurn;pitch=0;
  try{kh26CamDistance(camera,x,z,h,radius*Math.cos(orbitLift),1.12+Math.sin(orbitLift)*radius,1.12,dt);}
  finally{yaw=saveYaw;pitch=savePitch;}
  lastPX=x;lastPZ=z;
 };
 window.addEventListener('keydown',e=>{
  if(window.kh30PhotoActive?.()||!window.ready||settings.open||mapOpen||!v12Panel.hidden||e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  if(e.code==='KeyR'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();resetTo('safe');return;}
  if(v18PhotoOn&&e.code==='KeyH'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();cleanPhoto(!photoClean);return;}
  if(v18PhotoOn&&['KeyF','KeyE','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','KeyZ'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();return;}
  if(orbitOn()&&['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'].includes(e.code)){e.preventDefault();e.stopImmediatePropagation();}
 },true);

 const panel=settings.querySelector('[data-panel="game"]'),controls=settings.querySelector('[data-panel="controls"] .v7controls');
 const box=document.createElement('section');box.id='kh26ActivitiesPanel';
 const add=(title,buttons)=>{const h=document.createElement('h3');h.textContent=title;const row=document.createElement('div');row.className='v7row';row.append(...buttons);box.append(h,row)};
 const resume=fn=>()=>{if(settings.open)v7Close();fn()};
 const staminaButton=ownButton('kh26ToggleStamina','',()=>setStamina(!staminaOn));
 function setStamina(on){staminaOn=!!on;stamina=100;winded=false;bar.hidden=!staminaOn;save('stamina',staminaOn);staminaButton.setAttribute('aria-pressed',String(staminaOn));repl(staminaButton,'Stamina: '+(staminaOn?'On':'Off'));}
 setStamina(staminaOn);
 add('Player tools',[
  ownButton('kh26ReturnHome','Return home',resume(()=>resetTo('home'))),
  ownButton('kh26ReturnSafe','Last safe spot',resume(()=>resetTo('safe'))),
  ownButton('kh26StartPhoto','Photo mode',resume(()=>v18Toggle())),
  staminaButton
 ]);
 panel?.append(box);
 if(controls)for(const [key,words] of [['R','Last safe spot'],['M','DSLR Photo Mode'],['Shift + M','World map']]){
  const entry=document.createElement('span'),kbd=document.createElement('kbd');kbd.textContent=key;entry.append(kbd,' '+words);controls.append(entry);
 }
 tick(dt=>{
  if(orbitOn()){for(const k of ['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyI','KeyU','KeyJ','KeyC','KeyQ','KeyP','Space'])keys[k]=false;}
  if(inside&&v18PhotoOn)v18Toggle();
  checkpoint(dt);updateStamina(dt);
 });
 return {resetTo,pose,setStamina,
  state:()=>({position:[x,z],checkpoint:points.at(-1)||null,staminaOn,stamina,winded,photo:v18PhotoOn,pose:poseName,cameraThird:thirdPerson,fov:camera.fov,orbit:orbitOn()?{azimuth:orbitTurn,elevation:orbitLift}:null,photoClean})};
})();
window.kh26PlayerTest=kh27PlayerTools;
// Player life: nearby prompts, social poses, wet clothing and footsteps.
const kh26LifePanel=document.createElement('section'),kh26LifeMenu=document.createElement('div'),kh26LifeToggle=document.createElement('button');
const kh28Emotes=[
 ['wave','Wave','Wave',2.3,'✋'],['namaste','Namaste','Idle',1.8,'◇'],
 ['clap','Clap','Clap',2.6,'✦'],['dance','Dance','Dance (groove)',5.5,'♫'],
 ['look','Look around','Look around',2.5,'◎'],['sit','Sit / stand','Sit idle (chair)',12,'▰'],
 ['tea','Sip tea','Idle',3.2,'☕'],['handshake','Handshake','Handshake',2.5,'↔']
,['salute','Salute','Idle',2.1,'▲'],['stretch','Stretch','Idle',3.2,'↟'],['point','Point','Idle',2.15,'➜'],['crouch','Crouch pose','Crouch idle',3.5,'▽'],
 ['pickup','Check ground','Pick up (ground)',1.8,'↓'],['inspect','Inspect','Use / press',1.55,'◉'],['talk','Talk gesture','Talk',3.2,'◌'],['rise','Stand up','Stand up (chair)',1.45,'↑']
];
const kh26SocialClips=Object.fromEntries(kh28Emotes.map(([k,label,clip,secs])=>[k,[clip,secs,label]]));
let kh26Social='',kh26SocialUntil=0,kh26IdleAt=5,kh26IdleTill=0,kh26Focus=null,kh28Focus=0,kh28Page=0,kh28PriorFocus=null;
function kh26FreeFeet(){return !inside&&!flight&&!mounted&&!controlled&&!mapOpen&&!settings.open&&!prayerActive&&!v12Mode&&!v18PhotoOn;}
kh26LifePanel.className='kh26Life';kh26LifePanel.setAttribute('aria-label','Player actions');document.body.append(kh26LifePanel);
kh26LifeToggle.type='button';kh26LifeToggle.textContent='Actions · Z';kh26LifeToggle.setAttribute('aria-controls','kh28Wheel');
kh26LifePanel.append(kh26LifeToggle);kh26LifeMenu.id='kh28Wheel';kh26LifeMenu.hidden=true;kh26LifeMenu.setAttribute('role','dialog');kh26LifeMenu.setAttribute('aria-modal','true');kh26LifeMenu.setAttribute('aria-label','Action wheel');document.body.append(kh26LifeMenu);
const kh28WheelArt=document.createElement('div');kh28WheelArt.className='kh28WheelArt';kh26LifeMenu.append(kh28WheelArt);
const kh28Svg=(n)=>document.createElementNS('http://www.w3.org/2000/svg',n);
const kh28SvgRing=kh28Svg('svg');kh28SvgRing.setAttribute('viewBox','0 0 400 400');kh28SvgRing.setAttribute('aria-hidden','true');kh28WheelArt.append(kh28SvgRing);
const kh28Arc=(r,a)=>[200+Math.sin(a)*r,200-Math.cos(a)*r].join(' ');
const kh28Slots=[],kh28Segments=[],kh28Pages=[];
const kh28PageTabs=document.createElement('div');kh28PageTabs.className='kh28PageTabs';kh26LifeMenu.append(kh28PageTabs);
function kh28Select(i,move=false){
 kh28Focus=(i+8)%8;
 const name=kh28Emotes[kh28Page*8+kh28Focus][1];
 kh28WheelClose.textContent=name;
 kh28Slots.forEach((n,j)=>{n.tabIndex=j===kh28Focus?0:-1;n.dataset.hot=j===kh28Focus?'1':'0';kh28Segments[j].classList.toggle('hot',j===kh28Focus);});
 if(move)kh28Slots[kh28Focus]?.focus({preventScroll:true});
}
function kh26LifeShow(on){
 if(on&&!kh26FreeFeet())return false;
 if(on&&!kh26LifeMenu.hidden)return true;
 if(on){kh28PriorFocus=document.activeElement;keys={};pointer=null;kh26ResetWalk();}
 kh26LifeMenu.hidden=!on;kh26LifeToggle.setAttribute('aria-expanded',String(on));document.body.classList.toggle('kh28WheelUp',on);
 if(on)kh28Select(0,true);else if(kh28PriorFocus){const focus=kh28PriorFocus;kh28PriorFocus=null;if(focus.isConnected&&focus!==document.body)focus.focus({preventScroll:true});}
 return on;
}
window.kh28OpenWheel=(on=kh26LifeMenu.hidden)=>kh26LifeShow(on);
window.kh28WheelOpen=()=>!kh26LifeMenu.hidden;
kh26LifeToggle.onclick=()=>window.kh28OpenWheel();
function kh28Emote(i){
 if(!kh26FreeFeet())return;
 const [name,label,,seconds]=kh28Emotes[kh28Page*8+i];
 kh26LifeShow(false);
 if(!thirdPerson)chooseCamera('third');
 kh26ExitAnim=null;kh26ResetWalk();
 kh26Social=kh26Social===name?'':name;kh26SocialUntil=life+seconds;message(kh26Social?label:'Standing');
}
kh28Emotes.slice(0,8).forEach(([name,label,,,symbol],i)=>{
 const angle=i*Math.PI/4,lo=angle-Math.PI/8+.013,hi=angle+Math.PI/8-.013,ring=kh28Svg('path');
 ring.setAttribute('d','M '+kh28Arc(197,lo)+' A 197 197 0 0 1 '+kh28Arc(197,hi)+' L '+kh28Arc(73,hi)+' A 73 73 0 0 0 '+kh28Arc(73,lo)+' Z');
 ring.addEventListener('pointerenter',()=>kh28Select(i));ring.addEventListener('click',()=>kh28Emote(i));kh28SvgRing.append(ring);kh28Segments.push(ring);
 const b=document.createElement('button'),glyph=document.createElement('span');b.type='button';b.dataset.social=name;b.className='kh28WheelSlot';glyph.textContent=symbol;glyph.setAttribute('aria-hidden','true');b.append(glyph,label);
 b.style.left=50+Math.sin(angle)*34+'%';b.style.top=50-Math.cos(angle)*34+'%';b.onpointerenter=()=>kh28Select(i);b.onfocus=()=>kh28Select(i);b.onclick=()=>kh28Emote(i);kh28WheelArt.append(b);kh28Slots.push(b);
});
const kh28WheelClose=document.createElement('button');kh28WheelClose.type='button';kh28WheelClose.className='kh28WheelClose';kh28WheelClose.textContent='Actions';kh28WheelClose.setAttribute('aria-label','Close action wheel');kh28WheelClose.onclick=()=>kh26LifeShow(false);kh28WheelArt.append(kh28WheelClose);
function kh28SelectPage(page,move=true){
 kh28Page=page;
 for(let i=0;i<8;i++){
  const [name,label,,,symbol]=kh28Emotes[page*8+i];const b=kh28Slots[i];b.dataset.social=name;b.firstElementChild.textContent=symbol;b.lastChild.textContent=label;
 }
 kh28Pages.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===page)));kh28Select(0,move);
}
for(let i=0;i<2;i++){const b=document.createElement('button');b.type='button';b.textContent=String(i+1);b.setAttribute('aria-label','Emote page '+(i+1));b.onclick=()=>kh28SelectPage(i);kh28Pages.push(b);kh28PageTabs.append(b);}
kh28SelectPage(0,false);
kh26LifeMenu.addEventListener('click',e=>{if(e.target===kh26LifeMenu)kh26LifeShow(false);});
kh26LifeShow(false);
const kh26OldHint=hint;
function kh26Interaction(){
 let best=null,score=Infinity;
 function offer(dx,dz,r,label,run,always=false){const d=Math.hypot(dx,dz),f=d>.01?(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/d:1,s=d/Math.max(.1,r)+(1-f)*.52;if(d<=r&&(always||d<.62||f>-.24)&&s<score&&label){score=s;best={label,run};}}
 for(const o of actions){if(!['KeyF','KeyI','KeyU','KeyE','KeyX'].includes(o.key))continue;offer(valOf(o.a)-x,valOf(o.b)-z,valOf(o.r),valOf(o.label),()=>o.fn());}
 const bike=nearby();if(bike)offer(bike.x-x,bike.z-z,2.75,'Ride '+bike.name,interactBike);
 const p=nearestPerson();if(p){const q=p.root.position;offer(q.x-x,q.z-z,2.85,'Talk to '+p.name,talk);}
 if(byPump())offer(pumpX-x,pumpZ-z,2.74,'Pump water',useHapsi);
 if(atHouse())offer(HX-x,HZ-z,12,'Ring doorbell',bellPress,true);
 return best;
}
hint=function(){
 if(!kh26FreeFeet()||performance.now()<tipUntil){kh26Focus=null;return kh26OldHint();}
 if(window.kh36PickupAction?.()&&!kh29Overlay&&kh26LifeMenu.hidden){kh26Focus=null;rideHint.hidden=true;return;}
 const p=kh26Focus=kh26Interaction();
 if(!p||window.kh27VehicleHint?.())return kh26OldHint();
 const label='F · '+p.label.replace(/\s*[·•]\s*[FIUTE]$/,'');
 rideHint.hidden=document.body.classList.contains('clean');
 Object.assign(rideHint.style,{bottom:'77px',top:'auto',left:'50%',transform:'translateX(-50%)'});
 if(rideHint.textContent!==label)rideHint.textContent=label;
};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target?.closest?.('input,textarea,select,[contenteditable]')||window.kh29LoadoutOpen?.())return;
 if(!kh26LifeMenu.hidden){
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Digit1'||e.code==='Digit2'){kh28SelectPage(e.code==='Digit1'?0:1);return;}
  if(e.code==='Escape'||e.code==='KeyZ'){kh26LifeShow(false);return;}
  if(e.code==='ArrowRight'||e.code==='ArrowDown'||e.code==='Tab'&&!e.shiftKey)kh28Select(kh28Focus+1,true);
  else if(e.code==='ArrowLeft'||e.code==='ArrowUp'||e.code==='Tab'&&e.shiftKey)kh28Select(kh28Focus-1,true);
  else if(e.code==='Space'||e.code==='Enter')kh28Emote(kh28Focus);
  return;
 }
 if(!mapOpen&&!settings.open&&!v18PhotoOn&&!v12Mode&&window.kh27VehicleKey?.(e.code)){e.preventDefault();e.stopImmediatePropagation();kh26LifeShow(false);return;}
 if(!kh26FreeFeet())return;
 if(e.code==='KeyZ'){e.preventDefault();e.stopImmediatePropagation();kh26LifeShow(kh26LifeMenu.hidden);}
 if(e.code==='KeyF'){const f=kh26Interaction();if(f){e.preventDefault();e.stopImmediatePropagation();kh26LifeShow(false);f.run();}}
},true);
window.kh26LifePose=(clip,heading)=>{
 if(clip!=='Idle'||!kh26FreeFeet()||!thirdPerson){
  kh26Social='';kh26IdleTill=0;kh26IdleAt=life+4;return {clip,heading};
 }
 if(life>=kh26SocialUntil)kh26Social='';
 const target=talkTarget?.root?.position;
 if(kh26Social)return {clip:kh26SocialClips[kh26Social][0],heading};
 if(target&&life<chatEnd&&Math.hypot(target.x-x,target.z-z)<3.3)return {clip:'Talk',heading:Math.atan2(target.x-x,target.z-z)};
 if(life>=kh26IdleAt){kh26IdleAt=life+14+Math.random()*6;kh26IdleTill=life+2.3;}
 return {clip:life<kh26IdleTill?'Look around':'Idle',heading};
};
const kh26WetArt=new WeakMap();let kh26Dirt=0,kh26BodyWet=0,kh26WeatherAt=0,kh26LastSurface='dry';
// Retire the old standalone preference without touching avatar or backpack saves.
try{localStorage.removeItem('kh26Weatherwear');}catch{}
const kh26Tin=new T.MeshStandardMaterial({color:0xe8e1c8,roughness:.46});
function kh26PlayerArt(rig){
 let w=kh26WetArt.get(rig);if(w)return w;
 const hand=rig.nodes.find(n=>n.name==='RightHand');if(!hand)return null;
 const cup=group(hand,.045,.09,.015);
 cyl(cup,kh26Tin,0,0,0,.039,.032,.075,12);cyl(cup,0x794c31,0,.038,0,.035,.035,.003,10);
 const cloth=(v13PlayerMaterialCache.get(rig)||[]).filter(({i})=>i>=8&&i<=13);
 w={cup,cloth,base:cloth.map(({m})=>[m.color.clone(),m.roughness])};
 cup.visible=false;kh26WetArt.set(rig,w);return w;
}
const kh26AvatarApply=v13ApplyAvatar;
v13ApplyAvatar=function(rig){
 const q=kh26AvatarApply(rig);
 const w=rig&&kh26WetArt.get(rig);
 if(w)w.base=w.cloth.map(({m},i)=>[m.color.clone(),w.base[i][1]]);
 return q;
};
kh26PlayerArt(avatar);
const kh26BaseStep=villageSounds.step,kh26SparkN=32,kh26SparkPos=new Float32Array(kh26SparkN*3).fill(-1000),kh26SparkGeo=new T.BufferGeometry();
kh26SparkGeo.setAttribute('position',new T.BufferAttribute(kh26SparkPos,3));
const kh26SparkObj=new T.Points(kh26SparkGeo,new T.PointsMaterial({color:0xb7dbe3,size:.037,transparent:true,opacity:.64,depthWrite:false}));kh26SparkObj.frustumCulled=false;kh26SparkObj.visible=false;street.add(kh26SparkObj);
const kh26Sparks=Array.from({length:kh26SparkN},()=>[0,0,0,0,0,0,0]);let kh26SparkAt=0,kh26StepDistance=0,kh26BreatheAt=0,kh26Noise=null;
function kh26Puff(u,v){for(let i=0;i<8;i++){const p=kh26Sparks[kh26SparkAt++%kh26SparkN],a=Math.random()*2*PI;p[0]=u;p[1]=ridgeHeight(u,v)+.035;p[2]=v;p[3]=Math.sin(a)*.7;p[4]=.6+Math.random()*.85;p[5]=Math.cos(a)*.7;p[6]=.15+Math.random()*.2;}}
function kh26Hiss(type,run){
 if(!villageSounds.audible)return;const c=villageSounds.wake();if(!c)return;
 if(!kh26Noise){kh26Noise=c.createBuffer(1,c.sampleRate,c.sampleRate);const a=kh26Noise.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;}
 const b=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(),now=c.currentTime,len=type==='breath'?.27:type==='wet'?.19:.135;
 b.buffer=kh26Noise;f.type='bandpass';f.frequency.value={wet:1550,stone:225,dirt:660,breath:410}[type];f.Q.value=type==='wet'?.55:.85;
 g.gain.setValueAtTime(.0001,now);g.gain.linearRampToValueAtTime(type==='breath'?.075:run?.27:.18,now+.016);g.gain.exponentialRampToValueAtTime(.0001,now+len);
 b.connect(f).connect(g).connect(villageSounds.bus);b.onended=()=>{b.disconnect();f.disconnect();g.disconnect();};b.start(now,Math.random()*.6);b.stop(now+len+.02);
}
function kh26Surface(u,v){
 const hard=roadNear(u,v,-.12)||(v>185&&v13City.roads.some(a=>Math.abs(u-a.x)<a.w/2&&Math.abs(v-a.z)<a.d/2));
 return (wetLevel>.30&&hard)||(Math.abs(u)<64&&v>-111&&v<-105)?'wet':hard?'stone':'dirt';
}
villageSounds.step=function(u,v,dx,dz,run,ride=''){
 if(ride||inside||controlled||mounted||prayerActive||flight){kh26StepDistance=0;return kh26BaseStep.call(villageSounds,u,v,dx,dz,run,ride);}
 kh26BaseStep.call(villageSounds,u,v,0,0,run);const d=Math.hypot(dx,dz);
 if(d<.001){kh26StepDistance=0;return;}kh26StepDistance+=d;if(kh26StepDistance<(run?1.2:.76))return;
 kh26StepDistance=0;const s=kh26LastSurface=kh26Surface(u,v);
 kh25Optional('player surface audio',()=>{kh26Hiss(s,run);if(run&&life>=kh26BreatheAt){kh26Hiss('breath',true);kh26BreatheAt=life+.91;}});
 if(s==='wet')kh26Puff(u,v);if(s==='dirt')kh26Dirt=Math.min(1,kh26Dirt+.035);
};
const kh26OldProps=v12PlayerProps;
v12PlayerProps=function(rig,dt,indoor=false){
 kh26OldProps(rig,dt,indoor);
 if(rig!==avatar||!kh26FreeFeet()||!thirdPerson){const w=rig&&kh26WetArt.get(rig);if(w)w.cup.visible=false;return;}
 const w=kh26PlayerArt(rig);if(!w)return;w.cup.visible=kh26Social==='tea';
 const chain=(s,u,v,f)=>reach([bone(s+'Arm'),bone(s+'ForeArm'),bone(s+'Hand')],rig.r.localToWorld(new T.Vector3(u,v,f)),4);
 if(kh26Social==='namaste'){chain('Left',.036,1.31,.20);chain('Right',-.038,1.31,.20);}
 else if(kh26Social==='tea')chain('Right',-.10,1.53,.19);
 else if(kh26Social==='salute')chain('Right',-.13,1.71,.133);
 else if(kh26Social==='point')chain('Right',-.25,1.34,.61);
 else if(kh26Social==='stretch'){chain('Right',-.29,1.94,.043);chain('Left',.29,1.94,.043);}
 else if(raining&&rig.current==='Look around'&&Math.sin(life*.55)>.7)chain('Left',.12,1.63,.16);
};
tick(dt=>{
 const show=kh26FreeFeet()&&!document.body.classList.contains('clean');kh26LifePanel.hidden=!show;if(!show&&!kh26LifeMenu.hidden)kh26LifeShow(false);
 let active=false;for(let i=0;i<kh26SparkN;i++){const p=kh26Sparks[i],j=i*3;if(p[6]>0){p[6]-=dt;p[0]+=p[3]*dt;p[1]+=p[4]*dt;p[2]+=p[5]*dt;p[4]-=4.8*dt;kh26SparkPos[j]=p[0];kh26SparkPos[j+1]=p[1];kh26SparkPos[j+2]=p[2];active=true;}else kh26SparkPos[j+1]=-1000;}
 kh26SparkObj.visible=active;if(active)kh26SparkGeo.attributes.position.needsUpdate=true;
 kh26BodyWet=T.MathUtils.damp(kh26BodyWet,raining&&!inside?1:0,raining?.32:.045,dt);if(raining)kh26Dirt=Math.max(0,kh26Dirt-dt*.014);
 if(life<kh26WeatherAt)return;kh26WeatherAt=life+.32;const w=kh26WetArt.get(avatar);if(!w)return;
 const face=(v13PlayerMaterialCache.get(avatar)||[]).find(({i})=>i===0)?.m;
 if(face?.emissive){face.emissive.setRGB(.032,.018,.012);face.emissiveIntensity=(!inside&&!flight&&hour===3)? .71 : 0;}
 w.cloth.forEach(({m,i},j)=>{const [color,rough]=w.base[j];m.color.copy(color).multiplyScalar(1-kh26BodyWet*.17-(i<12?kh26Dirt*.15:0));m.roughness=Math.max(.28,rough-kh26BodyWet*.24);});
});
v13Guide.push(['Player life',[['Z · Actions','Action wheel में Wave, Namaste, Clap, Dance और बाकी actions चुनें। तीर से चुनें, Enter से चलाएँ।'],['F · Focused action','सामने वाले prompt का काम करें। वाहन और बात के पुराने controls भी चलते हैं।']]]);
v13RenderGuide();
window.kh26LifeTest=()=>({surface:kh26LastSurface,pose:kh26Social,focus:kh26Focus?.label,dirt:kh26Dirt,wet:kh26BodyWet});
// V26 player identity. The asset key stays stable; only the player-facing name changes.
const kh26DefaultName='VISHWAJWET',kh26ProfileKey='kh26PlayerName';
function kh26CleanName(value){
 return Array.from(String(value??'').normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/gu,' ').trim()).slice(0,24).join('').trim();
}
let kh26Name=kh26DefaultName;
try{const saved=kh26CleanName(localStorage.getItem(kh26ProfileKey));if(/^(veer|[व]ीर)$/iu.test(saved)){localStorage.removeItem(kh26ProfileKey);}else if(saved){kh26Name=saved;}}catch{}
window.kh26GetPlayerName=()=>kh26Name;
const kh26AvatarHeading=v13AvatarPanel.querySelector('h2');
const kh26NameRow=document.createElement('div');kh26NameRow.className='kh21OptionRow kh26NameRow';
const kh26NameLabel=document.createElement('label');kh26NameLabel.setAttribute('for','kh26PlayerName');kh26NameLabel.className='kh21OptionName';kh26NameLabel.textContent='Player name';
const kh26NameGroup=document.createElement('div');kh26NameGroup.className='kh21Options';
const kh26NameInput=document.createElement('input');kh26NameInput.id='kh26PlayerName';kh26NameInput.type='text';kh26NameInput.maxLength=48;kh26NameInput.autocomplete='off';kh26NameInput.spellcheck=false;kh26NameInput.setAttribute('aria-describedby','kh26NameStatus');
const kh26NameSave=document.createElement('button');kh26NameSave.className='kh21Choice';kh26NameSave.type='button';kh26NameSave.textContent='Save name';
const kh26NameReset=document.createElement('button');kh26NameReset.className='kh21Choice';kh26NameReset.type='button';kh26NameReset.textContent='Default';
const kh26NameStatus=document.createElement('small');kh26NameStatus.id='kh26NameStatus';kh26NameStatus.setAttribute('role','status');kh26NameStatus.textContent='Saved on this browser. Up to 24 characters.';
kh26NameGroup.append(kh26NameInput,kh26NameSave,kh26NameReset);kh26NameRow.append(kh26NameLabel,kh26NameGroup,kh26NameStatus);kh26AvatarHeading.after(kh26NameRow);
function kh26SyncName(){
 kh26AvatarHeading.textContent=kh26Name+' · Avatar studio';
 kh26NameInput.value=kh26Name;
 document.querySelectorAll('[data-kh26-player-name]').forEach(n=>n.textContent=kh26Name);
}
function kh26SaveName(raw){
 kh26Name=kh26CleanName(raw)||kh26DefaultName;
 let saved=false;
 try{if(kh26Name===kh26DefaultName)localStorage.removeItem(kh26ProfileKey);else localStorage.setItem(kh26ProfileKey,kh26Name);saved=true;}catch{}
 kh26SyncName();
 kh26NameStatus.textContent=saved?'Name saved on this browser.':'Name changed for this session.';
 window.dispatchEvent(new CustomEvent('kh26playername',{detail:{name:kh26Name}}));
}
kh26NameSave.onclick=()=>kh26SaveName(kh26NameInput.value);
kh26NameReset.onclick=()=>kh26SaveName(kh26DefaultName);
window.addEventListener('keydown',e=>{if(e.target===kh26NameInput&&e.key==='Enter'){e.preventDefault();e.stopPropagation();kh26NameSave.click();}},true);
v13RenderGuide();
kh26SyncName();

// The practice rail is deliberately the only vaultable collider; homes, walls,
// people and vehicle collision remain intact during the entire arc.
const kh26PracticeVault=(()=>{
 const farm=expansion.farmhouse?.position?.isVector3?expansion.farmhouse.position:null;
 const seed=[farm?.x??163,farm?.z??-32];let selected=null;
 for(const r of [7,9,12,15,18]){for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5,Math.PI*.25,Math.PI*1.25]){
  const x=seed[0]+Math.sin(a)*r,z=seed[1]+Math.cos(a)*r;
  if(roadNear(x,z,1.2)||![[-.95,-1.4],[.95,-1.4],[-.95,1.4],[.95,1.4],[0,0],[0,1.8],[0,-1.8]].every(([u,v])=>clearAt(x+u,z+v,.40,null)))continue;
  if(Math.abs(ridgeHeight(x,z+1.6)-ridgeHeight(x,z-1.6))>.21)continue;
  selected={x,z};break;
 }if(selected)break;}
 if(!selected)return null;
 const {x,z}=selected,h=ridgeHeight(x,z),g=group(street,x,h,z);
 g.name='Farmhouse vault practice';
 for(const p of [-.82,.82]){box(g,0x6a432a,p,.31,0,.105,.62,.15);box(g,0xc39254,p,.59,0,.15,.08,.18);}
 box(g,0xa77a48,0,.43,0,1.69,.145,.115);
 const collider=[x,z,.91,.095];collider.kh27CameraBand=[h,h+.65];blocks.push(collider);
 destination('Vault Practice · Farmhouse',x,z+1.95,0,-.16);
 return {x,z,collider};
})();
function kh26VaultClear(px,pz,rail){
 const saved=rail.collider[0];rail.collider[0]=Infinity;
 try{return clearAt(px,pz,.24,null)&&!folk.some(n=>!n.mintReplacement&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.49)&&!mintPeople.some(n=>n.route&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.50);}
 finally{rail.collider[0]=saved;}
}
window.kh26TryVault=()=>{
 const rail=kh26PracticeVault;if(!rail)return null;
 const distance=z-rail.z,side=Math.sign(distance);
 if(Math.abs(x-rail.x)>.59||Math.abs(distance)<.32||Math.abs(distance)>1.24||Math.cos(yaw)*side<.78)return null;
 const end=[x,rail.z-side*1.07],start=[x,z],clear=(px,pz)=>kh26VaultClear(px,pz,rail);
 const top=rail.collider.kh27CameraBand?.[1],rise=top-kh28WalkGround(x,z),landing=kh28WalkGround(...end)-kh28WalkGround(...start);
 if(!Number.isFinite(rise+landing)||kh29RiseKind(rise)!=='vault'||Math.abs(landing)>.32)return null;
 if(![.16,.32,.48,.64,.8,1].every(t=>clear(x,z+(end[1]-z)*t)))return null;
 return {start,end,clear};
};
// Nearby crowd spacing for village and Akola. Never repositions mounted drivers.
let kh27CrowdGrid=null,kh27CrowdList=[];
const kh27CrowdCell=(u,v)=>Math.floor(u)+','+Math.floor(v);
function kh27CrowdMovable(p){return p!==anjali&&!p.tea&&!p.cartVendor&&!p.v8Fallen&&!p.khShelter&&!(p.v8DodgeUntil>life)&&(p.route||p.limbs)&&!(p===talkTarget&&life<chatEnd);}
function kh27CrowdSetup(){
 const u=flight?camera.position.x:x,v=flight?camera.position.z:z;
 kh27CrowdGrid=new Map();kh27CrowdList=[];
 if(flight&&camera.position.y-ridgeHeight(u,v)>115)return;
 for(const p of [...folk,...mintPeople]){
  if(p.mintReplacement||p.khRainHidden||p.v8Fallen||!p.root?.position)continue;
  const q=p.root.position;if(!Number.isFinite(q.x+q.z)||Math.abs(q.x-u)>57||Math.abs(q.z-v)>57)continue;
  const k=kh27CrowdCell(q.x,q.z),row={p,q,i:kh27CrowdList.length,gu:0,gv:0,move:!!kh27CrowdMovable(p)};
  if(!kh27CrowdGrid.has(k))kh27CrowdGrid.set(k,[]);kh27CrowdGrid.get(k).push(row);kh27CrowdList.push(row);
 }
}
function kh27CrowdNear(u,v,fn){
 const a=Math.floor(u),b=Math.floor(v);
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(const q of kh27CrowdGrid?.get((a+dx)+','+(b+dz))||[])if(fn(q))return true;
 return false;
}
function kh27CrowdStepClear(p,u,v){
 if(!clearAt(u,v,.215,mounted)||Math.hypot(u-x,v-z)<.49)return false;
 const o=p.root.position;
 return !kh27CrowdNear(u,v,b=>b.p!==p&&Math.hypot(b.q.x-u,b.q.z-v)<.62&&Math.hypot(b.q.x-u,b.q.z-v)<Math.hypot(b.q.x-o.x,b.q.z-o.z)+.007);
}
function kh27CrowdSidestep(p,q,vx,vz,d){
 if(d<=0)return false;
 const occupied=kh27CrowdNear(q.x,q.z,k=>k.p!==p&&(k.q.x-q.x)*vx+(k.q.z-q.z)*vz>-.12&&Math.hypot(k.q.x-q.x,k.q.z-q.z)<.84);
 if(!occupied){p.kh28YieldUntil=0;return false;}
 if(!p.kh28YieldUntil||p.kh28YieldUntil<life)p.kh28YieldUntil=life+.27;
 // Opposite headings prefer opposite sides of the path.
 for(const f of [-.78,-1.18,-1.57,.78,1.18,1.57]){
  const dx=vx*Math.cos(f)-vz*Math.sin(f),dz=vx*Math.sin(f)+vz*Math.cos(f);
  const u=q.x+dx*d*.72,v=q.z+dz*d*.72;
  if(kh27CrowdStepClear(p,u,v)&&clearAt(q.x+dx*.23,q.z+dz*.23,.215,mounted)){q.x=u;q.z=v;p.kh28YieldUntil=0;return true;}
 }
 return false;
}
function kh27CrowdSeparate(dt){
 for(const a of kh27CrowdList)kh27CrowdNear(a.q.x,a.q.z,b=>{
  if(b.i<=a.i||!a.move&&!b.move)return false;
  let dx=a.q.x-b.q.x,dz=a.q.z-b.q.z,d=Math.hypot(dx,dz);
  const target=.69;if(d>=target)return false;
  if(d<1e-6){const f=(a.i*131+b.i*73)*2.399963;dx=Math.cos(f);dz=Math.sin(f);d=0;}
  const w=(target-d)*(1-Math.exp(-dt*9))/(a.move&&b.move?2:1)/(d||1);
  if(a.move){a.gu+=dx*w;a.gv+=dz*w;}if(b.move){b.gu-=dx*w;b.gv-=dz*w;}
  return false;
 });
 for(const a of kh27CrowdList){
  const mag=Math.hypot(a.gu,a.gv);if(!a.move||mag<1e-6)continue;
  const ratio=Math.min(1,dt*1.28/mag),dx=a.gu*ratio,dz=a.gv*ratio,q=a.q;
  const free=(u,v)=>clearAt(u,v,.215,mounted)&&Math.hypot(u-x,v-z)>.54;
  if(free(q.x+dx,q.z+dz)){q.x+=dx;q.z+=dz;}
  else if(free(q.x+dx,q.z))q.x+=dx;
  else if(free(q.x,q.z+dz))q.z+=dz;
 }
}
const kh27OldCrowdTick=crowdTick;
crowdTick=function(dt){
 kh27CrowdSetup();kh27OldCrowdTick(dt);
 if(dt>0){kh27CrowdSetup();kh27CrowdSeparate(Math.min(dt,.085));}
};
// Oriented footprints, explicit boarding choices, and cabin sound.
const kh27Bodies=new Map();
function kh27Distance(body,u,v,pose=body.f){
 const dx=u-pose.u,dz=v-pose.v,s=Math.sin(pose.heading),c=Math.cos(pose.heading);
 const a=Math.abs(dx*c-dz*s)-body.width,b=Math.max(dx*s+dz*c-body.front,-dx*s-dz*c-body.back);
 return Math.hypot(Math.max(0,a),Math.max(0,b))+Math.min(0,Math.max(a,b));
}
function kh27HitsPlayer(body,old,next=body.f){
 if(flight||inside||mounted||controlled||!body.visible()||Math.abs(ridgeHeight(x,z)-ridgeHeight(next.u,next.v))>2.05)return false;
 const dx=next.u-old.u,dz=next.v-old.v;
 if(Math.hypot(next.u-x,next.v-z)>Math.max(body.front,body.back)+3+Math.hypot(dx,dz))return false;
 const dh=Math.atan2(Math.sin(next.heading-old.heading),Math.cos(next.heading-old.heading));
 const floor=Math.min(.36,kh27Distance(body,x,z,old)-.002);
 const ticks=Math.hypot(dx,dz)>12?1:Math.max(1,Math.min(16,Math.ceil((Math.hypot(dx,dz)+Math.max(body.front,body.back)*Math.abs(dh))/.17)));
 for(let i=1;i<=ticks;i++){const t=i/ticks;
  if(kh27Distance(body,x,z,{u:old.u+t*dx,v:old.v+t*dz,heading:old.heading+t*dh})<floor)return true;
 }
 return false;
}
function kh27Body(f,kind,front,width,visible=()=>true,back=front){
 const b={f,kind,front,back,width,visible};kh27Bodies.set(f,b);
 const former=f.preventStep;f.preventStep=old=>!!former?.(old)||kh27HitsPlayer(b,old);
 return b;
}
for(const [f,s] of v11TrafficSpecs){if(f!==busLife)kh27Body(f,s.kind,s.front,s.half,()=>!f.model||f.model.visible);}
for(const o of v13City.traffic){const [w,,l]=o.data.size;kh27Body(o.f,o.data.large?'truck':o.kind,l*.5,w*.5,()=>o.model.visible);}
kh27Body(villageTraffic.vendor,'cart',1.2,.72);
window.kh27VehicleBlocks=(u,v,r,ignore)=>{
 for(const b of kh27Bodies.values()){
  const {f}=b,ext=Math.max(b.front,b.back,b.width)+r+1;
  if(f===ignore||Math.abs(u-f.u)>ext||Math.abs(v-f.v)>ext||!b.visible())continue;
  if(kh27Distance(b,u,v)<r&&Math.abs(ridgeHeight(u,v)-ridgeHeight(f.u,f.v))<2.05)return true;
 }
 return false;
};
const kh27OriginalAutoTick=v7AutoTick;
v7AutoTick=function(f,dt){
 if(f.manual||!f.active)return kh27OriginalAutoTick(f,dt);
 const b=kh27Bodies.get(f),old={u:f.u,v:f.v,heading:f.heading},runner=f.runner;
 const state=runner&&{u:runner.u,v:runner.v,heading:runner.heading,speed:runner.speed,wait:runner.wait,i:runner.i,stop:runner.stop,laps:runner.laps,visited:runner.visited};
 const connector=f.connector,connectIndex=f.connectIndex,active=f.active;
 kh27OriginalAutoTick(f,dt);
 if(b&&kh27HitsPlayer(b,old)){Object.assign(f,old,{speed:0,connector,connectIndex,active});if(runner&&state)Object.assign(runner,state);}
};
window.kh27TrainClear=(t,next)=>{
 if(flight||inside||mounted||controlled||v13FlyHeight(z)>3.7&&Math.abs(x)<5.25||Math.abs(z-350)>1.7)return true;
 for(let i=0;i<4;i++){const off=(1.5-i)*8.7,a=Math.abs(x-(t.u+off)),b=Math.abs(x-(next+off));if(b<4.48&&b<a-.001)return false;}
 return true;
};
const kh27Choices=[
 {f:busLife,name:'BEST bus',options:[['Passenger',()=>driveLife(busLife,'ST Passenger',busLife.model,busLife.solids,2.65,7,true)],['Driver',()=>driveLife(busLife,'ST Driver',busLife.model,busLife.solids,2.65,8)]]},
 ...[autoLife,...parkedAutoFleet.map(o=>o.f)].map(f=>({f,name:'Auto rickshaw',options:[['Passenger',()=>driveLife(f,'Auto Passenger',f.model,f.solids,1.65,5,true)],['Driver',()=>driveLife(f,'Auto Driver',f.model,f.solids,1.65,6)]]})),
 ...v13City.traffic.map(o=>({f:o.f,name:o.data.name,visible:()=>o.model.visible,options:[['Passenger',()=>v15Drive(o,true)],['Driver',()=>v15Drive(o,false)]]})),
 ...[[fieldTractor,fieldModel],[mountainTractor,transportModel]].map(([f,m])=>({f,name:'Tractor',options:[['Driver',()=>driveLife(f,'Tractor Driver',null,m.solids,2.45,5)]]}))
];
function kh27NearbySeat(){
 if(inside||flight||mapOpen||settings.open||mounted||controlled||prayerActive||v18PhotoOn||v12Mode||window.kh29LoadoutOpen?.())return null;
 let best=null,max=2.40;
 for(const p of kh27Choices){const f=p.f;if(p.visible&&!p.visible())continue;
  const b=kh27Bodies.get(f);
  const dist=b?kh27Distance(b,x,z):f===busLife?kh27Distance({f,width:1.31,front:4.1,back:4.1},x,z):Math.hypot(x-f.u,z-f.v)-1.4;
  if(dist<max&&dist>-.7&&Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))<1.7){best=p;max=dist;}
 }
 return best;
}
let kh27Seat=null;const kh27Picker=document.createElement('section');
kh27Picker.id='kh27SeatPicker';kh27Picker.hidden=true;kh27Picker.setAttribute('role','dialog');kh27Picker.setAttribute('aria-label','Choose a vehicle seat');
document.body.append(kh27Picker);
function kh27PickerClose(){kh27Seat=null;kh27Picker.hidden=true;kh27Picker.replaceChildren();}
function kh27ChooseSeat(i,p=kh27Seat){
 if(!p)return;
 if(Math.abs(p.f.speed||0)>.25){message('Wait for the vehicle to stop');return;}
 const task=p.options[i];if(!task)return;if(kh27Seat)kh27PickerClose();task[1]();
}
function kh27PickerOpen(p){
 kh27Seat=p;keys={};kh27Picker.hidden=false;const title=document.createElement('div');title.textContent=p.name+' · Choose a seat';kh27Picker.append(title);
 p.options.forEach(([label],i)=>{const el=document.createElement('button');el.type='button';el.textContent=(i+1)+' · '+label;el.onclick=()=>kh27ChooseSeat(i);kh27Picker.append(el);});
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.onclick=kh27PickerClose;kh27Picker.append(cancel);
}
const kh27PreviousBlock=window.v11BlockCheck;
window.v11BlockCheck=f=>f===kh27Seat?.f||!!kh27PreviousBlock?.(f);
function kh36Boost(throttle,motor=true){return motor&&throttle>0&&(keys.ShiftLeft||keys.ShiftRight)?1:0;}
function kh36BikeFirst(p,b){
 if(!b)return false;if(!p)return true;
 const f=p.f,body=kh27Bodies.get(f),seatDistance=body?kh27Distance(body,x,z):Math.hypot(x-f.u,z-f.v)-1.4;
 return Math.hypot(x-b.x,z-b.z)<Math.max(.95,seatDistance+.35);
}
window.kh27VehicleHint=()=>{
 if(controlled?.vehicle||mounted)return 'E · Get out';if(kh27Seat)return null;
 const p=kh27NearbySeat();if(!p)return null;
 const b=nearby();if(kh36BikeFirst(p,b))return 'E · Ride '+b.name+(p.options.some(o=>o[0]==='Passenger')?'  |  U · Passenger':'');
 return p.name+'  |  E · Drive'+(p.options.some(o=>o[0]==='Passenger')?'  |  U · Passenger':'');
};
window.kh36DriverBoost=()=>!!((mounted&&!mounted.cycle)||controlled?.vehicle&&!controlled.vehicle.passenger);
window.kh27VehicleKey=code=>{
 if(window.kh29LoadoutOpen?.())return false;
 if(kh27Seat){
  if(code==='Digit1'||code==='Digit2'){kh27ChooseSeat(Number(code.at(-1))-1);return true;}
  if(['KeyF','Escape','KeyE'].includes(code)){kh27PickerClose();return true;}
  if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(code)){keys={};return true;}
 }
 if(code==='KeyE'||code==='KeyU'){
  if(controlled?.vehicle||mounted){if(code==='KeyE'){if(mounted)interactBike();else land();}return true;}
  if(inside||flight||mapOpen||settings.open||controlled||prayerActive||v18PhotoOn||v12Mode)return false;
  const p=kh27NearbySeat(),b=code==='KeyE'?nearby():null;
  if(kh36BikeFirst(p,b)){interactBike();return true;}
  if(p){const role=code==='KeyE'?'Driver':'Passenger',i=p.options.findIndex(o=>o[0]===role);if(i>=0)kh27ChooseSeat(i,p);else message('This vehicle has no passenger seat');return true;}
  // U is passenger only: do not fall through to legacy distant driver bindings.
  if(code==='KeyU')return true;
 }
 if(code==='KeyF'){
  if(controlled?.vehicle){land();return true;}
  if(mounted){interactBike();return true;}
  const p=kh27NearbySeat();if(p){kh27PickerOpen(p);return true;}
 }
 if(code==='KeyB'&&controlled?.vehicle&&!controlled.vehicle.passenger){const f=controlled.vehicle.f;
  if(f&&life-lastHorn>.6){lastHorn=life;v11Horn(f,v11TrafficSpecs.get(f)||{kind:kh27Bodies.get(f)?.kind||'car'});}return true;}
 return false;
};
let kh27Engine=null;
const kh27EngineTones={auto:[48,'triangle',2.05,460],bus:[32,'sawtooth',1.53,230],truck:[34,'sawtooth',1.48,270],tractor:[29,'square',1.93,205],car:[56,'triangle',2.1,580]};
function kh27VehicleSound(){
 const v=controlled?.vehicle,f=v?.f,b=f&&kh27Bodies.get(f),kind=f===busLife?'bus':b?.kind;
 const profile=f&&kind!=='auto'&&v?.model?.userData?.vehicleAsset!=='auto-rickshaw'?(kh27EngineTones[kind]||kh27EngineTones.car):null,active=profile&&villageSounds.audible&&!inside&&!flight&&!mapOpen&&!settings.open;
 if(kh27Engine&&(!active||f!==kh27Engine.f)){
  const n=kh27Engine;kh27Engine=null;const t=n.ctx.currentTime;n.g.gain.setTargetAtTime(.0001,t,.06);n.os.forEach(o=>o.stop(t+.26));
 }
 if(!active)return;
 if(!kh27Engine){
  const ctx=villageSounds.wake();if(!ctx)return;
  const g=ctx.createGain(),lp=ctx.createBiquadFilter();g.gain.value=.0001;lp.type='lowpass';lp.frequency.value=profile[3];lp.connect(g).connect(villageSounds.bus);
  const os=[0,1].map(i=>{const o=ctx.createOscillator();o.type=i?'sine':profile[1];o.connect(lp);o.start();return o;});os[1].onended=()=>{os.forEach(o=>o.disconnect());lp.disconnect();g.disconnect();};kh27Engine={f,kind,ctx,g,lp,os};
 }
 const {ctx,g,lp,os}=kh27Engine,t=ctx.currentTime,speed=Math.min(13,Math.abs(f.speed||0)),hz=profile[0]+speed*(kind==='auto'?5:3.6);
 os[0].frequency.setTargetAtTime(hz,t,.065);os[1].frequency.setTargetAtTime(hz*profile[2],t,.075);lp.frequency.setTargetAtTime(profile[3]+speed*19,t,.09);g.gain.setTargetAtTime((v.passenger?.60:1)*(.012+speed*.0016),t,.12);
}
tick(()=>{if(kh27Seat&&(kh27NearbySeat()!==kh27Seat||Math.hypot(x-kh27Seat.f.u,z-kh27Seat.f.v)>12))kh27PickerClose();kh27VehicleSound();});
window.kh27SeatClose=kh27PickerClose;
window.kh27VehicleSoundTick=kh27VehicleSound;
window.kh27ResolveVehicleContact=()=>{
 if(inside||flight||mounted||controlled)return;
 for(const b of kh27Bodies.values()){
  const f=b.f;if(Math.hypot(x-f.u,z-f.v)>Math.max(b.front,b.back)+1||!b.visible()||Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))>=2.05||kh27Distance(b,x,z)>-.04)continue;
  const exit=kh26SafeVehicleExit(f.u,f.v,f.heading,b.width);
  if(exit){[x,z]=exit;return true;}
 }
 return false;
};
// Fictional arcade equipment. Quantities, hit rules and effects are game units.
const kh28Gear=[
 {n:'Pistol',c:0xefd291,r:26,d:38,t:.27,a:20,m:100},
 {n:'Rifle',c:0xc2dfed,r:42,d:58,t:.21,a:20,m:150},
 {n:'Stick',c:0xbf9d69,r:2.3,d:32,t:.47,a:Infinity},
 {n:'Knife',c:0xe4e6d9,r:1.7,d:48,t:.51,a:Infinity},
 {n:'Smoke',c:0xc4c8d5,r:11,d:0,t:.85,a:4,b:3.5},
 {n:'Bomb',c:0xffc377,r:10,d:100,t:1.15,a:3,b:2.4},
 {n:'Molotov',c:0xe88c50,r:9,d:72,t:1.05,a:3,b:2.0}
];
const kh28Bag=new Map(),kh28Caches=[],kh28Down=new Map(),kh28Health=new WeakMap(),kh28Effects=[];
let kh28Selected=null,kh28AimLock=false,kh28AimPointer=null,kh28NextUse=0,kh28Near=null,kh28Init=false,kh28HudState='';
const kh28MID=new T.Vector2(),kh28AimRay=new T.Raycaster();
const kh28CacheGeo=new T.BoxGeometry(.31,.21,.29),kh28EffectGeo=new T.SphereGeometry(1,8,6);
const kh28CacheMaterial=new T.MeshStandardMaterial({color:0x655137,roughness:.88});
const kh28Style=document.createElement('style');kh28Style.textContent=`
#kh28Kit{z-index:8;position:fixed;left:50%;bottom:clamp(124px,18vh,166px);transform:translateX(-50%);padding:.42em .72em;border:1px solid #95b8b872;border-radius:9px;background:#102730e8;color:#f6eedc;font:600 13px system-ui;pointer-events:none;text-align:center;max-width:min(74vw,560px)}
#kh28Reticle{z-index:8;position:fixed;left:50%;top:50%;width:17px;height:17px;transform:translate(-50%,-50%);border:1px solid #fff0bd;border-radius:50%;box-shadow:0 0 3px #111;pointer-events:none}#kh28Reticle::after{content:'';position:absolute;inset:7px;background:#fff7da;border-radius:50%}#kh28Reticle.khit{border-color:#ffb879;transform:translate(-50%,-50%) rotate(45deg);border-radius:2px}
body.clean #kh28Kit,body.clean #kh28Reticle,body.kh26TakingPhoto #kh28Kit,body.kh26TakingPhoto #kh28Reticle{display:none}
@media(pointer:coarse){#kh28Kit{bottom:max(14px,env(safe-area-inset-bottom));font-size:11px;max-width:47vw}}`;
document.head.append(kh28Style);
const kh28Hud=document.createElement('div'),kh28Reticle=document.createElement('div');
kh28Hud.id='kh28Kit';kh28Hud.hidden=true;kh28Reticle.id='kh28Reticle';kh28Reticle.hidden=true;kh28Reticle.setAttribute('aria-hidden','true');document.body.append(kh28Hud,kh28Reticle);
function kh28Allowed(){return !!window.ready&&!window.freeze&&!inside&&!settings.open&&!mapOpen&&!v18PhotoOn&&!flight&&!mounted&&!controlled&&!kh27Seat&&!prayerActive&&!v12Mode&&!window.kh28WheelOpen?.()&&!window.kh26PoseLocked?.();}
function kh28ActiveAim(){return kh28AimLock||kh28AimPointer!==null;}
function kh28SeedCaches(){
 if(kh28Init||!window.ready)return;kh28Init=true;
 const locations=[null,null,[-44,-58],[139,-24],[0,-6.1],hillRoad[Math.floor(hillRoad.length*.77)],[80,-16]];
 locations.forEach((point,i)=>{
  if(!point||!Number.isFinite(point[0]+point[1]))return;
  let [a,b]=v9Safe(point[0],point[1],.31);if(!clearAt(a,b,.25,null)){const candidate=[[-101,-50],[83,-14],[16.7,-13.65],[1,120]].find(([u,v])=>clearAt(u,v,.31,null)&&kh28Caches.every(q=>Math.hypot(q.mesh.position.x-u,q.mesh.position.z-v)>5));if(!candidate)return;[a,b]=candidate;}
  const mesh=new T.Mesh(kh28CacheGeo,kh28CacheMaterial);mesh.position.set(a,groundFor(a,b)+.14,b);mesh.rotation.y=i*.83;street.add(mesh);
  kh28Caches.push({id:i,mesh,found:false});
 });
}
function kh28Find(){
 if(!kh28Allowed())return null;let best=null,dist=2.1;
 for(const c of kh28Caches){if(c.found)continue;const p=c.mesh.position,d=Math.hypot(x-p.x,z-p.z);if(d<dist&&Math.abs(p.y-groundFor(x,z))<1.8){best=c;dist=d;}}
 return best;
}
function kh28Cycle(){
 const a=[...kh28Bag.keys()];if(!a.length)return false;
 kh28Selected=a[(a.indexOf(kh28Selected)+1)%a.length];return true;
}
function kh28Collect(){const c=kh28Find();if(!c)return false;c.found=true;c.mesh.removeFromParent();kh28Bag.set(c.id,kh28Gear[c.id].a);kh28Selected=c.id;message(kh28Gear[c.id].n+' added to kit');return true;}
function kh28Puff(p,c,s,ttl,alpha=.65,tag=null){
 while(kh28Effects.length>=18)kh28RemoveEffect(kh28Effects.shift());
 const m=new T.Mesh(kh28EffectGeo,new T.MeshBasicMaterial({color:c,transparent:true,opacity:alpha,depthWrite:false}));m.position.copy(p);m.scale.setScalar(.09);street.add(m);kh28Effects.push({m,s,ttl,alpha,tag,start:life});
}
function kh28RemoveEffect(e){e.m.removeFromParent();e.m.material.dispose();}
function kh28Targets(){
 const list=[];
 for(const p of v8Victims()){
  if(kh28Down.has(p)||p.v8Fallen||p.v8Child||p===anjali||p.cartVendor||p.v11Shop)continue;
  const root=khNPCs.get(p)?.root||p.root;if(!root.visible)continue;
  list.push({p,root,h:1,r:.55,human:true});
 }
 for(const p of v9Animals){const root=p.actor.root;if(!kh28Down.has(p)&&root.visible)list.push({p,root,h:p.key==='basenji'?.33:.22,r:p.key==='basenji'?.48:.32,human:false});}
 for(const p of v9Pack){const root=p.root;if(!p.v9Managed&&!kh28Down.has(p)&&root.visible)list.push({p,root,h:p.cattle?.7:.38,r:p.cattle?.8:.48,human:false,legacy:true});}
 return list;
}
function kh28Tone(id){
 if(window.kh29GameCue?.(id))return;
 if(villageSounds.muted)return;const a=villageSounds.wake(),bus=villageSounds.bus;if(!a||!bus)return;
 const f=[350,215,118,510,780,95,175][id],len=[.12,.15,.13,.09,.25,.32,.24][id],at=a.currentTime+.002,o=a.createOscillator(),g=a.createGain();
 o.type=id===1||id===5?'triangle':'sine';o.frequency.setValueAtTime(f,at);o.frequency.exponentialRampToValueAtTime(f*.46,at+len);
 g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(.06,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+len);
 o.connect(g).connect(bus);o.onended=()=>{o.disconnect();g.disconnect();};o.start(at);o.stop(at+len+.01);
}
function kh28Solid(u,v,y){
 const h=y-groundFor(u,v);if(h<.06)return true;
 if(h<3.2&&(villageTraffic.bus?.blocksPoint(u,v,.04)||window.kh27VehicleBlocks?.(u,v,.04,null)))return true;
 return h<4&&blocks.some(b=>{const [a,z,w,d]=b;return !b.kh23BusProxy&&Math.abs(u-a)<w&&Math.abs(v-z)<d&&!window.v13SkipBlock?.(b,u,v);});
}
function kh28Cover(from,to){
 const d=from.distanceTo(to),n=Math.ceil(d/.32);
 for(let j=1;j<n;j++){const f=j/n;if(kh28Solid(from.x+(to.x-from.x)*f,from.z+(to.z-from.z)*f,from.y+(to.y-from.y)*f))return false;}
 return true;
}
let kh28HitUntil=-1;
function kh28Damage(q,damage,pt){
 const was=kh28Health.get(q.p)??(q.human?100:65),hp=was-damage;
 kh28Health.set(q.p,hp);window.kh32HitVoice?.(q,damage);kh28HitUntil=life+.23;if(!window.kh29Impact?.(pt,hp<=0))kh28Puff(pt,0xffcf8e,hp>0?.27:.45,.38,.57);
 if(hp>0){if(q.human)q.p.kh28YieldUntil=life+.45;else {q.p.wait=.4;q.p.rest=false;}return;}
 const p=q.root.position;q.p.kh28Defeated=true;
 if(q.human){q.p.v8Fallen=true;q.p.khShelter=false;v8Falls.delete(q.p);if(q.p===talkTarget)chatEnd=life;const shelter=rainActors.get(q.p);if(shelter?.umbrella)shelter.umbrella.visible=false;}
 kh28Down.set(q.p,{...q,at:life,pos:p.clone(),heading:q.root.rotation.y});
}
function kh28Use(){
 if(!kh28Allowed()||kh28Selected===null||!kh28ActiveAim()||life<kh28NextUse||!kh28Bag.has(kh28Selected))return false;
 const id=kh28Selected,w=kh28Gear[id],a=kh28Bag.get(id);if(a<=0){message(w.n+' is empty · choose another item');kh28NextUse=life+.45;return false;}
 if(Number.isFinite(a))kh28Bag.set(id,a-1);kh28NextUse=life+w.t;kh28Tone(id);window.kh31UsePulse?.(id);
 camera.updateMatrixWorld();kh28AimRay.setFromCamera(kh28MID,camera);const ray=kh28AimRay.ray;
 const start=new T.Vector3(x,groundFor(x,z)+1.25,z);
 const targetPoint=q=>new T.Vector3(q.root.position.x,Math.max(groundFor(q.root.position.x,q.root.position.z),q.root.position.y)+q.h,q.root.position.z);
 const canReach=p=>Math.hypot(p.x-x,p.z-z)<=w.r;
 const all=kh28Targets().map(q=>({q,p:targetPoint(q)}));
 if(w.b){
  const flat=Math.hypot(ray.direction.x,ray.direction.z)||1;
  const end=new T.Vector3(x,0,z);let lx=x,lz=z;
  for(let j=.65;j<=w.r;j+=.44){const u=x+ray.direction.x*j/flat,v=z+ray.direction.z*j/flat,y=groundFor(u,v)+.4;
   if(kh28Solid(u,v,y))break;lx=u;lz=v;}
  end.set(lx,groundFor(lx,lz)+.4,lz);kh28Puff(end,w.c,w.b,id===4?2.7:id===5?.52:1.5,id===4?.55:.72);
  if(w.d)for(const {q,p} of all)if(Math.hypot(p.x-end.x,p.z-end.z)<w.b&&kh28Cover(end,p))kh28Damage(q,w.d,p);
 }else{
  const hit=window.kh31ReticleTarget?.(ray,start,all,w);
  if(hit)kh28Damage(hit.q,w.d,hit.p);
  else{const fx=start.clone().addScaledVector(ray.direction,id<2?1.1:.75);kh28Puff(fx,w.c,id<2?.14:.23,.18,.5);}
 }
 return true;
}
function kh28RemoveFrom(list,item){const i=list.indexOf(item);if(i>=0)list.splice(i,1);}
function kh28Retire(q){
 const p=q.p;
 if(q.human){kh28RemoveFrom(folk,p);kh28RemoveFrom(mintPeople,p);const a=khNPCs.get(p);a?.root.removeFromParent();khNPCs.delete(p);p.root.removeFromParent();p.root.position.set(1e5,-100,1e5);}
 else{
  if(q.legacy){kh28RemoveFrom(v9Pack,p);if(p.targetAction)kh28RemoveFrom(actions,p.targetAction);for(const [key,value] of companions)if(value===p)companions.delete(key);}
  else kh28RemoveFrom(v9Animals,p);
  if(p.old){kh28RemoveFrom(v9Pack,p.old);if(p.old.targetAction)kh28RemoveFrom(actions,p.old.targetAction);p.old.root.removeFromParent();p.old.root.position.set(1e5,-100,1e5);}
  q.root.removeFromParent();q.root.position.set(1e5,-100,1e5);
 }
}
function kh28CombatFrame(dt){
 kh28SeedCaches();if(!kh28Allowed()){kh28AimLock=false;kh28AimPointer=null;}
 for(const [p,q] of kh28Down){let age=life-q.at;
  if(q.human&&age>=.30&&!q.kh34Marked){q.kh34Marked=true;window.kh34MarkFall?.(q.pos);}
  if(age>=12){kh28Retire(q);kh28Down.delete(p);continue;}
  const r=(q.human?khNPCs.get(p)?.root:null)||q.root;r.position.copy(q.pos);r.rotation.order='YXZ';r.rotation.y=q.heading;r.rotation.x=-Math.min(1,age/.35)*Math.PI/2;window.kh29DownPose?.(q,r,age);r.visible=Math.hypot(x-q.pos.x,z-q.pos.z)<55;
 }
 for(let i=kh28Effects.length-1;i>=0;i--){const e=kh28Effects[i],t=(life-e.start)/e.ttl;if(t>=1){kh28RemoveEffect(e);kh28Effects.splice(i,1);}else{e.m.scale.setScalar(.09+e.s*t);e.m.material.opacity=e.alpha*(1-t);}}
 kh28Near=kh28Find();const off=!kh28Allowed(),aim=!off&&kh28ActiveAim();
 const k=off?'off':kh28Selected===null?'empty':'ready';if(document.body.dataset.kh28Combat!==k)document.body.dataset.kh28Combat=k;
 kh28HeldFrame(aim,off,dt);window.kh29Reactions?.(aim&&kh28Selected!==null);window.kh32AimVoice?.(aim);kh28Reticle.hidden=!aim;kh28Reticle.classList.toggle('khit',life<kh28HitUntil);
 const selected=kh28Gear[kh28Selected],ammo=kh28Bag.get(kh28Selected);
 const s=off?'':[selected?selected.n+' · '+(Number.isFinite(ammo)?ammo:'∞')+' · 7 Switch':''].filter(Boolean).join('    |    ');
 if(s!==kh28HudState){kh28HudState=s;kh28Hud.textContent=s;kh28Hud.hidden=!s;}
}
window.kh28CombatFrame=kh28CombatFrame;
window.kh28CombatStatus=()=>({equipped:kh28Gear[kh28Selected]?.n??null,count:kh28Bag.size,near:!!kh28Near,aiming:kh28ActiveAim(),allowed:kh28Allowed()});
window.kh28CombatTouch=action=>{
 if(!kh28Allowed())return false;
 if(action==='loot')return kh28Collect();if(action==='next')return kh28Cycle();
 if(action==='aim'&&kh28Selected!==null){kh28AimLock=!kh28AimLock;return true;}
 if(action==='fire')return kh28Use();return false;
};
canvas.addEventListener('contextmenu',e=>{if(kh28Allowed())e.preventDefault();});
canvas.addEventListener('pointerdown',e=>{
 if(e.pointerType==='touch'||!kh28Allowed())return;
 if(e.button===2){kh28AimPointer=e.pointerId;}
 else if(e.button===0&&kh28ActiveAim()){e.preventDefault();e.stopImmediatePropagation();kh28Use();}
},true);
// A physical mouse chord emits mousedown for the second button, not pointerdown.
canvas.addEventListener('mousedown',e=>{
 if(e.button!==0||!(e.buttons&2)||!kh28Allowed()||!kh28ActiveAim())return;
 e.preventDefault();e.stopImmediatePropagation();kh28Use();
},true);
window.addEventListener('mouseup',e=>{if(e.button===2)kh28AimPointer=null;},true);
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{if(e.pointerId===kh28AimPointer&&(type!=='pointerup'||e.button===2))kh28AimPointer=null;},true);
window.addEventListener('blur',()=>{kh28AimLock=false;kh28AimPointer=null;});
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
 const action={KeyX:'loot',Digit7:'next',Digit8:'aim',Digit9:'fire'}[e.code];if(!action||!kh28Allowed())return;
 if(window.kh28CombatTouch(action)||action==='fire'){e.preventDefault();e.stopImmediatePropagation();}
},true);

// Stylized held-item silhouettes use the game rig, never external weapon assets.
const kh28Held=new T.Group(),kh28CamRight=new T.Vector3(),kh28CamUp=new T.Vector3(),kh28CamForward=new T.Vector3(),kh28Hand=avatar.nodes.find(n=>n.name==='RightHand');
kh28Held.visible=false;street.add(kh28Held);
const kh28Shapes=kh28Gear.map(({c},i)=>{
 const g=new T.Group();kh28Held.add(g);g.visible=false;
 const shell=new T.MeshStandardMaterial({color:c,roughness:.65}),dark=new T.MeshStandardMaterial({color:0x2d3a35,roughness:.82});
 if(i<2){box(g,shell,0,.027,.075,.065,.08,i===0?.23:.38);box(g,dark,0,-.033,.005,.057,.11,.083);}
 else if(i<4){box(g,shell,0,.007,.12,i===2?.076:.037,i===2?.078:.056,i===2?.54:.22);box(g,dark,0,.008,-.027,.066,.068,.11);}
 else {ell(g,shell,0,.066,0,.048,i===6?.108:.064,.049);box(g,dark,0,i===6?.172:.136,0,.045,.036,.041);}
 return g;
});
const kh28HalfTurn=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
function kh28HeldFrame(aim,off,dt){
 if(window.kh31Grip?.(aim,off,dt))return;
 kh28Held.visible=!off&&kh28Selected!==null;if(!kh28Held.visible)return;
 kh28Shapes.forEach((m,i)=>{m.visible=i===kh28Selected;});
 if(thirdPerson&&kh28Hand&&avatar.r.visible){
  if(aim){const goal=avatar.r.localToWorld(new T.Vector3(-.20,1.28,.46));v12Reach(avatar,['RightArm','RightForeArm','RightHand'],goal);}
  kh28Hand.getWorldPosition(kh28Held.position);kh28Held.rotation.set(aim?-.05:1.17,avatar.r.rotation.y,0,'YXZ');
 }else{
  kh28CamForward.set(0,0,-1).applyQuaternion(camera.quaternion);kh28CamRight.set(1,0,0).applyQuaternion(camera.quaternion);kh28CamUp.set(0,1,0).applyQuaternion(camera.quaternion);
  kh28Held.position.copy(camera.position).addScaledVector(kh28CamForward,.48).addScaledVector(kh28CamRight,aim?.095:.24).addScaledVector(kh28CamUp,aim?-.17:-.29);
  kh28Held.quaternion.copy(camera.quaternion).multiply(kh28HalfTurn);
 }
 window.kh29HeldPose?.(aim,kh28Selected,kh28Held,kh28Hand);
}
// V29 original arcade presentation only. No real-world weapon models or recordings.
(()=>{
 const material=(color,roughness=.55)=>new T.MeshStandardMaterial({color,roughness});
 const basalt=material(0x182d3d),wood=material(0x61432b),cream=material(0xe4e6d3),teal=material(0x45aeb2),copper=material(0xa65632),rose=material(0xd24b64);
 const softGlow=new T.MeshBasicMaterial({color:0xffcd74});
 function shape(parent,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m;
 }
 const sphere=new T.IcosahedronGeometry(1,0),round=new T.SphereGeometry(1,12,8);
 const orb=(p,m,x,y,z,a,b,c)=>{const o=shape(p,round,m,x,y,z);o.scale.set(a,b,c);return o;};
 const crystal=(p,m,x,y,z,a,b,c)=>{const o=shape(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;};
 function ring(p,m,y,z,r,t){return shape(p,new T.TorusGeometry(r,t,5,12),m,0,y,z);}
 const hues=[0xffb946,0x79dcf4,0xc18a50,0xbdd6f5,0x9ba5da,0xff7470,0xff9450];
 window.kh29GearArt=(i,g,color)=>{
  if(i<0||i>=hues.length)return false;
  const tint=material(hues[i]||color);
  // The two sci-fi blasters have a luminous crystal, solid faces and blocky profiles, not a replicable mechanism.
  if(i<2){
   crystal(g,tint,0,.062,i===0?.062:.147,.067,.066,i===0?.20:.35);
   box(g,basalt,0,-.047,-.028,.073,.137,.092);
   box(g,cream,0,.115,.034,.102,.014,.092);
   orb(g,softGlow,0,.056,i===0?.232:.43,.03,.029,.032);
   for(const q of [-1,1])box(g,copper,.053*q,.037,.095,.014,.035,i===0?.12:.22);
   if(i===1){
    crystal(g,basalt,0,.044,-.28,.069,.081,.18);
    box(g,teal,0,.075,-.08,.075,.056,.142);
    ring(g,basalt,.055,.26,.059,.009);
   }
  }else if(i===2){
   crystal(g,wood,0,.01,.17,.062,.064,.43);
   crystal(g,tint,0,.01,.42,.071,.073,.17);
   for(let j=0;j<4;j++){let r=ring(g,j%2?cream:basalt,.008,-.057+j*.034,.054,.012);r.scale.y=.87;}
  }else if(i===3){
   crystal(g,tint,0,.028,.14,.014,.075,.23);
   crystal(g,cream,.013,.037,.21,.017,.037,.131);
   box(g,basalt,0,.017,-.074,.055,.053,.147);
   box(g,copper,0,.014,.016,.092,.066,.023);
  }else if(i===4){
   orb(g,tint,0,.04,.045,.084,.101,.071);
   ring(g,cream,.081,.045,.081,.008).rotation.x=PI/2;
   for(let j=-1;j<=1;j++)crystal(g,basalt,.04*j,.112,.045,.019,.039,.027);
  }else if(i===5){
   crystal(g,tint,0,.039,.03,.09,.097,.09);
   crystal(g,basalt,0,.048,.035,.081,.103,.07).rotation.y=.75;
   crystal(g,softGlow,0,.129,.029,.034,.038,.034);
   ring(g,rose,.04,.03,.076,.012).rotation.x=1.1;
  }else{
   orb(g,tint,0,.038,.033,.052,.103,.055);
   orb(g,copper,0,.126,.033,.027,.072,.026);
   crystal(g,softGlow,0,.186,.033,.026,.031,.026);
   ring(g,cream,.041,.036,.052,.008).rotation.x=PI/2;
  }
  return true;
 };
 // 13j has initialized the display roots. Override existing geometry without touching inventory.
 if(typeof kh28Shapes!=='undefined')kh28Shapes.forEach((group,i)=>{
  const original=group.children.slice();group.clear();
  if(!window.kh29GearArt(i,group,kh28Gear[i].c))group.add(...original);
 });
 const sound=[
  // Waveform + dimensionless arcade pitch sweep and filtered noise; no source samples.
  ['triangle',720,420,.14,2100,.035],['square',390,160,.16,830,.03],
  ['sine',180,74,.20,560,.044],['triangle',920,400,.13,2900,.030],
  ['sine',650,270,.36,1200,.064],['triangle',170,42,.46,390,.078],
  ['sawtooth',250,105,.33,740,.043]
 ];
 let noiseCtx=null,noiseClip=null,kh29ImpulseAt=-99,kh29ImpulseId=-1;
 window.kh29GameCue=id=>{
  if(!sound[id])return false;
  kh29ImpulseAt=life;kh29ImpulseId=id;
  if(villageSounds.muted||villageSounds.audible===false)return true;
  try{
   const a=villageSounds.wake(),out=villageSounds.bus;if(!a||!out)return true;
   if(noiseCtx!==a){noiseCtx=a;noiseClip=a.createBuffer(1,Math.round(a.sampleRate*.5),a.sampleRate);const s=noiseClip.getChannelData(0);let seed=81493;for(let i=0;i<s.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;s[i]=seed/2147483648-1;}}
   const [kind,hi,lo,sec,filter,vol]=sound[id],at=a.currentTime+.008;
   const o=a.createOscillator(),ng=a.createGain(),n=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();
   o.type=kind;o.frequency.setValueAtTime(hi,at);o.frequency.exponentialRampToValueAtTime(lo,at+sec*.9);
   f.type='bandpass';f.frequency.setValueAtTime(filter,at);f.frequency.exponentialRampToValueAtTime(filter*.48,at+sec);f.Q.value=id===4?.55:1.1;
   n.buffer=noiseClip;n.connect(f).connect(ng).connect(out);o.connect(g).connect(out);
   for(const [node,peak,decay] of [[g,vol*.67,sec],[ng,vol,sec*(id===4?.98:.67)]]){
    node.gain.setValueAtTime(.0001,at);node.gain.exponentialRampToValueAtTime(peak,at+(id===4?.044:.008));node.gain.exponentialRampToValueAtTime(.0001,at+decay);
   }
   o.onended=()=>{o.disconnect();g.disconnect()};n.onended=()=>{n.disconnect();f.disconnect();ng.disconnect();};
   o.start(at);o.stop(at+sec+.016);n.start(at);n.stop(at+sec+.014);
  }catch{}
  return true;
 };
 let blood=true;
 try{const pref=localStorage.getItem('kh29.impactColor');blood=pref!=='light'&&pref!=='off'&&pref!=='false';}catch{}
 const marks=[],markMax=10,markHold=2.5,markLife=7.5;
 let markTex;
 function kh34Texture(){
  if(markTex)return markTex;
  const cv=document.createElement('canvas');cv.width=cv.height=48;
  const c=cv.getContext('2d');if(!c)return null;
  const g=c.createRadialGradient(24,24,2,24,24,22);
  g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.64,'rgba(255,255,255,.82)');g.addColorStop(1,'rgba(255,255,255,0)');
  c.fillStyle=g;c.fillRect(0,0,48,48);markTex=new T.CanvasTexture(cv);return markTex;
 }
 function kh34Remove(mark){mark.mesh.removeFromParent();mark.mesh.geometry.dispose();mark.mesh.material.dispose();}
 function kh34ResetRed(){
  while(marks.length)kh34Remove(marks.pop());
  for(let i=kh28Effects.length-1;i>=0;i--)if(kh28Effects[i].tag==='red-hit'){kh28RemoveEffect(kh28Effects[i]);kh28Effects.splice(i,1);}
 }
 window.kh34MarkFall=point=>{
  if(!blood||!point||![point.x,point.y,point.z].every(Number.isFinite))return false;
  const u=point.x,v=point.z,ground=groundFor(u,v),sheet=kh34Texture();
  if(!sheet||!Number.isFinite(ground)||Math.abs(point.y-ground)>1.05)return false;
  while(marks.length>=markMax)kh34Remove(marks.shift());
  const geo=new T.PlaneGeometry(.92,.64,3,3),p=geo.getAttribute('position');geo.rotateX(-Math.PI/2);
  const f=(u*.23+v*.07)%6.283,co=Math.cos(f),si=Math.sin(f);
  for(let i=0;i<p.count;i++){const dx=p.getX(i),dz=p.getZ(i),xx=dx*co-dz*si,zz=dx*si+dz*co;p.setXYZ(i,xx,groundFor(u+xx,v+zz)-ground+.048,zz);}
  const mat=new T.MeshBasicMaterial({color:0xb02e4b,map:sheet,transparent:true,opacity:.73,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new T.Mesh(geo,mat);mesh.name='kh34-temporary-impact-mark';mesh.position.set(u,ground,v);mesh.renderOrder=1;street.add(mesh);marks.push({mesh,at:life});return true;
 };
 tick(()=>{for(let i=marks.length-1;i>=0;i--){const m=marks[i],age=life-m.at;if(age>=markLife){kh34Remove(m);marks.splice(i,1);}else if(age>markHold)m.mesh.material.opacity=.73*(1-(age-markHold)/(markLife-markHold));}});
 const display=document.createElement('div'),text=document.createElement('span'),button=document.createElement('button');
 display.className='v7row';text.textContent='Impact effects';button.type='button';button.id='kh29BloodToggle';button.title='Stylized red particles and temporary ground marks. Off uses simple sparks.';
 const sync=()=>{button.textContent=blood?'On · red effects':'Off · sparks';button.setAttribute('aria-pressed',String(blood));};
 window.kh29SetBlood=on=>{blood=!!on;if(!blood)kh34ResetRed();try{localStorage.setItem('kh29.impactColor',blood?'red':'light');}catch{}sync();return blood;};
 button.onclick=()=>window.kh29SetBlood(!blood);sync();display.append(text,button);settings.querySelector('[data-panel="game"]')?.append(display);
 window.kh29Impact=(point,final)=>{
  const color=blood?0xdf526a:0xffcf8e,edge=blood?0xaf3554:0xc4efff,tag=blood?'red-hit':null;
  kh28Puff(point,color,final?.46:.29,blood?.40:.26,blood?.85:.76,tag);
  for(let i=0;i<3;i++){const phase=i*2.094+.5,p=point.clone();p.x+=Math.sin(phase)*.17;p.z+=Math.cos(phase)*.17;p.y+=.045+i*.045;kh28Puff(p,edge,.14,(blood?.22:.13)+i*.027,blood?.63:.71,tag);}
  return true;
 };
 const axis=new T.Vector3(),side=new T.Vector3(),handGoal=new T.Vector3();
 window.kh29HeldPose=(aim,id,held,hand)=>{
  const age=life-kh29ImpulseAt,flash=id===kh29ImpulseId&&age<.27?Math.sin(Math.PI*Math.max(0,age)/.27):0;
  if(thirdPerson&&hand&&avatar.r.visible){
   if(aim){
    handGoal.set(-.22,1.23-(flash*.055),.39-(flash*.09));avatar.r.localToWorld(handGoal);
    v12Reach(avatar,['RightArm','RightForeArm','RightHand'],handGoal);
    if(id===1){handGoal.set(-.050,1.29-(flash*.055),.57-(flash*.09));avatar.r.localToWorld(handGoal);v12Reach(avatar,['LeftArm','LeftForeArm','LeftHand'],handGoal);}
    hand.getWorldPosition(held.position);
    // Align with the view vertically without rolling the player root.
    held.rotation.x=clamp(-pitch*.72,-.8,.75)+(id>=4?-.46:0)+flash*(id<2?-.15:.64);
   }else if(flash){held.rotation.x+=flash*(id<4?-.46:.34);}
  }else if(flash){
   axis.set(0,0,-1).applyQuaternion(camera.quaternion);side.set(1,0,0).applyQuaternion(camera.quaternion);
   held.position.addScaledVector(axis,-.072*flash).addScaledVector(side,.029*flash);
   held.rotateX(flash*(id<2?-.14:.39));
  }
 };
 const caution=new Map(),center=new T.Vector2();let nextCaution=0,cautionT=life;
 window.kh29Reactions=aim=>{
  const dt=Math.max(0,Math.min(.12,life-cautionT));cautionT=life;
  if(aim&&life>=nextCaution){
   nextCaution=life+.18;camera.updateMatrixWorld();kh28AimRay.setFromCamera(center,camera);const ray=kh28AimRay.ray;
   for(const npc of kh28Targets()){
    if(!npc.human)continue;
    const p=npc.root.position,d=Math.hypot(p.x-x,p.z-z);
    if(d<1.35||d>11.5)continue;
    handGoal.set(p.x,p.y+.84,p.z);if(ray.distanceSqToPoint(handGoal)>1.68||axis.copy(handGoal).sub(ray.origin).dot(ray.direction)<0||!kh28Cover(ray.origin,handGoal))continue;
    const old=caution.get(npc.p);npc.p.kh28YieldUntil=life+.72;caution.set(npc.p,{until:life+.73,at:old?.at??life,root:npc.root});
   }
  }
  for(const [npc,e] of caution){
   if(e.until<=life||npc.v8Fallen||!e.root.visible){if(!npc.v8Fallen&&!khNPCs.get(npc)?.rig)e.root.rotation.x=0;caution.delete(npc);continue;}
   const a=khNPCs.get(npc),rig=a?.rig;const strength=Math.min(1,(life-e.at)*6.2,(e.until-life)*5);
   if(rig?.actions['Crouch idle'])setAvatarAction(rig,life-e.at>.28?'Crouch idle':'Look around',dt,.83);
   else if(a?.mesh)e.root.rotation.x=.16*strength;
   else{e.root.rotation.x=.21*strength;}
  }
 };
 window.kh29DownPose=(q,root,age)=>{
  const t=clamp(age/.62,0,1),roll=t*t*(3-2*t);root.rotation.x=-PI*.49*roll;root.rotation.z=.17*Math.sin(roll*PI*.92);
  if(q.human){
   const rig=khNPCs.get(q.p)?.rig;
   if(rig?.actions.Fall){
    const anim=rig.actions.Fall;setAvatarAction(rig,'Fall',0,0);anim.time=Math.min(anim.getClip().duration*.94,age*.98);rig.mixer.update(0);
    // The rig's authored clip already tilts its own bones. Avoid a second rotation of the whole body.
    root.rotation.x=-roll*.18;root.rotation.z=.08*roll;
   }
  }
 };
 window.kh29FXState=()=>({blood,marks:marks.length,redParticles:kh28Effects.filter(e=>e.tag==='red-hit').length,caution:caution.size,lastCue:kh29ImpulseId,shapes:typeof kh28Shapes!=='undefined'?kh28Shapes.map(m=>m.children.length):[]});
})();
// V29: school pickup, persistent backpack, four favorites and a separate equipment wheel.
const kh29Key='khakata-v29-backpack-v1',kh29Slots=[null,null,null,null],kh29Found=new Set(),kh29Stash=new Map(),kh29Drops=new Map(),kh29DropModels=new Map();
let kh29HasBag=false,kh29Overlay='',kh29FocusBack=null,kh29WheelAt=-100,kh29Ready=false,kh29PersistOK=true;
const kh29ID=id=>Number.isInteger(id)&&id>=0&&id<kh28Gear.length;
const kh29Qty=(id,n)=>kh29ID(id)&&[2,3].includes(id)?Infinity:Math.max(0,Math.min(kh28Gear[id]?.m??kh28Gear[id]?.a??0,Number.isInteger(n)?n:0));
const kh29Pairs=m=>[...m].map(([id,n])=>[id,Number.isFinite(n)?n:null]);
function kh29Save(){
 try{localStorage.setItem(kh29Key,JSON.stringify({bag:kh29HasBag,found:[...kh29Found],bagItems:kh29Pairs(kh28Bag),stash:kh29Pairs(kh29Stash),slots:kh29Slots,hand:kh28Selected,drops:[...kh29Drops].map(([id,o])=>[id,o.u,o.v,Number.isFinite(o.n)?o.n:null])}));}
 catch{kh29PersistOK=false;}
}
try{
 const s=JSON.parse(localStorage.getItem(kh29Key)||'null');
 if(s?.bag===true){
  kh29HasBag=true;
  for(const id of (Array.isArray(s.found)?s.found:[]))if(kh29ID(id))kh29Found.add(id);
  for(const [raw,map] of [[s.bagItems,kh28Bag],[s.stash,kh29Stash]])for(const p of (Array.isArray(raw)?raw:[]))if(Array.isArray(p)&&kh29ID(p[0])&&!kh28Bag.has(p[0])&&!kh29Stash.has(p[0])){kh29Found.add(p[0]);map.set(p[0],kh29Qty(p[0],p[1]));}
  for(const p of (Array.isArray(s.drops)?s.drops:[]))if(Array.isArray(p)&&kh29ID(p[0])&&p.slice(1,3).length===2&&p.slice(1,3).every(n=>Number.isFinite(n)&&Math.abs(n)<1000)&&!kh28Bag.has(p[0])&&!kh29Stash.has(p[0])){kh29Found.add(p[0]);kh29Drops.set(p[0],{u:p[1],v:p[2],n:kh29Qty(p[0],p[3])});}
  for(let i=0;i<4;i++){const id=Array.isArray(s.slots)?s.slots[i]:null;if(kh28Bag.has(id)&&!kh29Slots.includes(id))kh29Slots[i]=id;}
  kh28Selected=kh28Bag.has(s.hand)?s.hand:null;
 }
}catch{}
const kh29Icons=[
 '<path d="M3 9h15l3 2v3h-9l-1 6H7l1-7H3z"/>',
 '<path d="M2 12h4l2-3h8l2 2h4v2h-7l-2 5h-3l1-5H6l-4 2z"/>',
 '<path d="m5 20 13-15 2 2L7 22z"/>',
 '<path d="m3 20 5-5 3 3-5 5zM8 14 20 3l1 5-8 10z"/>',
 '<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M9 8V5h6v3m-5 5h4m-4 3h4"/>',
 '<circle cx="11" cy="14" r="7"/><path d="m14 8 3-4m0 0 2-1m-2 1 3 2"/>',
 '<path d="M10 3h4v6l3 4v7H7v-7l3-4zm4 0 5-1m-4 14h-6"/>'
],kh29HandArt='<path d="M6 14V9a1 1 0 0 1 2 0v3-7a1 1 0 0 1 2 0v6-7a1 1 0 0 1 2 0v7-5a1 1 0 0 1 2 0v6-3a1 1 0 0 1 2 0v7l-2 5H8l-3-5a1.5 1.5 0 0 1 1-2z"/>',
 kh29BagArt='<path d="M8 6V5a4 4 0 0 1 8 0v1M6 10V8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v2M6 10h12l2 3v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-6zm2 7h8"/>',
 kh29WheelArt='<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><path d="M12 3v6m0 6v6M3 12h6m6 0h6"/>';
const kh29SVG=s=>'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+s+'</svg>';
const kh29El=(tag,cls='',txt='')=>{const e=document.createElement(tag);e.className=cls;e.textContent=txt;return e;};
const kh29Button=(label,fn,cls='')=>{const b=kh29El('button',cls,label);b.type='button';b.onclick=fn;return b;};
const kh29Mat=(c,roughness=.75)=>new T.MeshStandardMaterial({color:c,roughness});
const kh29CanvasCloth=(()=>{
 const c=document.createElement('canvas');c.width=c.height=64;
 const k=c.getContext('2d');k.fillStyle='#9b9d8f';k.fillRect(0,0,64,64);k.fillStyle='#abb09e';
 for(let i=0;i<64;i+=4){k.fillRect(i,0,1,64);k.fillRect(0,i,64,1);}
 const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=2;return m;
})();
const kh31BagCenter=new T.Vector3(0,1.235,-.155);
function kh29MakeBag(){
 const g=new T.Group(),cloth=kh29Mat(0x535f45,.92),back=kh29Mat(0x252b24,.95),tape=kh29Mat(0x394034,.89),cord=kh29Mat(0xcabc94,.86),zinc=kh29Mat(0x77705a,.5);
 cloth.map=kh29CanvasCloth;tape.map=kh29CanvasCloth;
 const solid=(m,x,y,z,w,h,d)=>{const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);g.add(o);return o;};
 function panel(mat,w,h,depth,rear,b=.010){
  const s=new T.Shape(),lo=-h*.51,hi=h*.49;
  s.moveTo(-w*.40,lo);s.quadraticCurveTo(-w*.50,lo,-w*.50,lo+.026);
  s.quadraticCurveTo(-w*.51,-h*.12,-w*.47,h*.23);s.quadraticCurveTo(-w*.43,hi,-w*.26,hi);
  s.quadraticCurveTo(0,hi+.013,w*.26,hi);s.quadraticCurveTo(w*.43,hi,w*.47,h*.23);
  s.quadraticCurveTo(w*.51,-h*.12,w*.50,lo+.026);s.quadraticCurveTo(w*.5,lo,w*.40,lo);
  s.lineTo(-w*.40,lo);
  const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth,curveSegments:6,steps:1,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:2}),mat);
  m.position.z=rear;m.castShadow=true;g.add(m);return m;
 }
 function seam(mat,coords,r=.0033){
  const path=new T.CatmullRomCurve3(coords.map(c=>new T.Vector3(...c)));
  const o=new T.Mesh(new T.TubeGeometry(path,Math.max(8,coords.length*3),r,5,false),mat);g.add(o);return o;
 }
 panel(back,.299,.343,.033,-.018,.008);
 panel(cloth,.290,.340,.075,-.088,.010);
 panel(tape,.248,.154,.013,-.092,.007).position.y=-.065;
 seam(back,[[-.128,-.163,-.085],[-.147,-.127,-.081],[-.142,.081,-.082],[-.113,.151,-.088],[0,.164,-.090],[.113,.151,-.088],[.142,.081,-.082],[.147,-.127,-.081],[.128,-.163,-.085]],.0037);
 seam(cord,[[-.102,-.115,-.106],[-.110,-.086,-.106],[-.110,-.015,-.106],[-.072,.012,-.106],[.044,.014,-.106],[.109,-.005,-.106]],.0023);
 for(const side of [-1,1]){
  for(let i=0;i<4;i++)solid(tape,side*.086,.100-i*.052,-.105,.025,.015,.009);
  seam(cord,[[side*.087,.102,-.112],[-side*.082,.051,-.118],[side*.083,.001,-.118],[-side*.083,-.052,-.117]],.0034);
 }
 solid(tape,0,-.054,-.116,.023,.014,.007);solid(zinc,.091,-.011,-.111,.012,.018,.007).rotation.z=-.32;
 seam(back,[[-.047,.158,-.010],[-.038,.193,-.027],[.035,.193,-.027],[.046,.158,-.010]],.0069);
 solid(cord,-.079,.131,-.102,.046,.016,.004);
 return g;
}
const kh29School=[-76,39.14],kh29SchoolRoot=new T.Group(),kh29WorldBag=kh29MakeBag(),kh29Worn=kh29MakeBag();
kh29SchoolRoot.add(kh29WorldBag);street.add(kh29SchoolRoot,kh29Worn);kh29SchoolRoot.visible=kh29Worn.visible=false;
const kh31Rest=new Map(),kh31Spine=avatar.nodes.find(n=>n.name==='Spine2');
function kh31BindNode(i){
 const data=khPlayerModelData.nodes[i],m=new T.Matrix4();
 if(data.matrix)m.fromArray(data.matrix);else m.compose(new T.Vector3(...(data.translation||[0,0,0])),new T.Quaternion(...(data.rotation||[0,0,0,1])),new T.Vector3(...(data.scale||[1,1,1])));
 const parent=khPlayerModelData.nodes.findIndex(n=>n.children?.includes(i));
 if(parent>=0)m.premultiply(kh31BindNode(parent));
 return m;
}
function kh31Joint(name){
 const node=avatar.nodes.find(n=>n.name===name);
 if(!node)return null;
 let q=kh31Rest.get(node);
 if(!q){q={node,inv:kh31BindNode(avatar.nodes.indexOf(node)).invert(),form:new T.Matrix4()};kh31Rest.set(node,q);}
 return q;
}
const kh31Chest=kh31Joint('Spine2'),kh31Tmp=new T.Matrix4(),kh31LocalRoot=new T.Matrix4(),kh31BagM=new T.Matrix4(),kh31Shift=new T.Matrix4().makeTranslation(...kh31BagCenter.toArray());
const kh31BagBounds=new T.Box3(new T.Vector3(-.160,-.184,-.123),new T.Vector3(.160,.202,.024)),kh31TempBounds=new T.Box3();
function kh31PlaceTransform(){
 if(!kh31Spine)return false;
 kh31Spine.updateWorldMatrix(true,false);kh31Chest.form.multiplyMatrices(kh31Spine.matrixWorld,kh31Chest.inv);
 kh31BagM.multiplyMatrices(kh31Chest.form,kh31Shift);return true;
}
window.kh31BackpackBounds=rig=>{
 if(!kh29HasBag||rig!==avatar||!kh31PlaceTransform())return null;
 kh31LocalRoot.copy(avatar.r.matrixWorld).invert();kh31Tmp.multiplyMatrices(kh31LocalRoot,kh31BagM);
 return kh31TempBounds.copy(kh31BagBounds).applyMatrix4(kh31Tmp);
};
const kh31StrapMat=kh29Mat(0x282e23,.91);kh31StrapMat.side=T.DoubleSide;
const kh31StrapEdge=kh29Mat(0xc4ab78,.90);
const kh31StrapSegments=24,kh31StrapWidth=[-1,-.79,0,.79,1],kh31StrapUp=new T.Vector3(1,0,0),kh31StrapA=new T.Vector3(),kh31StrapB=new T.Vector3(),kh31StrapC=new T.Vector3(),kh31StrapTan=new T.Vector3();
const kh31Straps=[-1,1].map(sign=>{
 const top=kh31Joint(sign<0?'RightShoulder':'LeftShoulder'),lo=kh31Joint('Spine1');
 const anchors=[
  [.110,1.390,-.159,0], [.123,1.435,-.116,.45], [.134,1.461,-.021,.84],
  [.138,1.457,.063,.83], [.146,1.405,.148,.35], [.148,1.318,.176,0],
  [.164,1.227,.156,0], [.179,1.145,.110,0], [.174,1.098,.041,0], [.140,1.087,-.139,0]
 ].map(([x,y,z,w],i)=>({v:new T.Vector3(x*sign,y,z),weight:w,low:i>6,p:new T.Vector3()}));
 const pts=new Float32Array((kh31StrapSegments+1)*5*3),geo=new T.BufferGeometry(),middle=[],edges=[];
 const coords=new T.BufferAttribute(pts,3);coords.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',coords);
 for(let i=0;i<kh31StrapSegments;i++)for(let k=0;k<4;k++){
  const v=i*5+k;(k===0||k===3?edges:middle).push(v,v+5,v+1,v+1,v+5,v+6);
 }
 geo.setIndex(middle.concat(edges));geo.addGroup(0,middle.length,0);geo.addGroup(middle.length,edges.length,1);const render=new T.Mesh(geo,[kh31StrapMat,kh31StrapEdge]);render.frustumCulled=false;render.visible=false;street.add(render);
 return {anchors,top,lo,geo,render,path:new T.CatmullRomCurve3(anchors.map(a=>a.p))};
});
function kh31UpdateBackpack(){
 const show=kh29HasBag&&thirdPerson&&avatar.r.visible&&!flight&&!inside&&!controlled&&!mounted&&!prayerActive&&!v18PhotoOn&&!window.kh30PhotoActive?.();
 kh29Worn.visible=show&&kh31PlaceTransform();
 for(const strap of kh31Straps)strap.render.visible=kh29Worn.visible;
 if(!kh29Worn.visible)return;
 kh31BagM.decompose(kh29Worn.position,kh29Worn.quaternion,kh29Worn.scale);
 // Blend near-shoulder anchors toward their own clavicle, with lower loops on the lower spine.
 for(const strap of kh31Straps){
  for(const j of [strap.top,strap.lo])if(j){j.node.updateWorldMatrix(true,false);j.form.multiplyMatrices(j.node.matrixWorld,j.inv);}
  for(const a of strap.anchors){
   a.p.copy(a.v).applyMatrix4(a.low&&strap.lo?strap.lo.form:kh31Chest.form);
   if(a.weight&&strap.top)a.p.lerp(kh31StrapA.copy(a.v).applyMatrix4(strap.top.form),a.weight);
  }
  const a=strap.geo.attributes.position;
  for(let i=0;i<=kh31StrapSegments;i++){
   const t=i/kh31StrapSegments,p=strap.path.getPoint(t,kh31StrapB),d=strap.path.getTangent(t,kh31StrapTan);
   kh31StrapC.copy(kh31StrapUp).transformDirection(kh31Chest.form).addScaledVector(d,-d.dot(kh31StrapC)).normalize().multiplyScalar(.016*(t>.72?.78:1));
   for(let j=0;j<5;j++){const n=kh31StrapWidth[j];a.setXYZ(i*5+j,p.x+kh31StrapC.x*n,p.y+kh31StrapC.y*n,p.z+kh31StrapC.z*n);}
  }
  a.needsUpdate=true;strap.geo.computeVertexNormals();
 }
}
window.kh31BagPose=kh31UpdateBackpack;
const kh29Halo=new T.Mesh(new T.RingGeometry(.31,.342,40),new T.MeshBasicMaterial({color:0xffd17a,transparent:true,opacity:.8,side:T.DoubleSide,depthWrite:false}));
kh29Halo.rotation.x=-Math.PI/2;kh29SchoolRoot.add(kh29Halo);
const kh29Glint=new T.Mesh(new T.OctahedronGeometry(.085),new T.MeshBasicMaterial({color:0xffe4a1}));kh29SchoolRoot.add(kh29Glint);
function kh29SchoolNear(){return !kh29HasBag&&kh28Allowed()&&Math.hypot(x-kh29School[0],z-kh29School[1])<1.85;}
function kh29ClosestDrop(){if(!kh29HasBag||!kh28Allowed())return null;let d=2.05,best=null;for(const [id,o] of kh29Drops){const a=Math.hypot(x-o.u,z-o.v);if(a<d){d=a;best={id,...o};}}return best;}
function kh29PickSlot(id){if(!kh29Slots.includes(id)){const n=kh29Slots.indexOf(null);if(n>=0)kh29Slots[n]=id;}}
function kh29Select(id){
 if(id!==null&&!kh28Bag.has(id))return false;
 if(kh28Selected!==id){kh28Selected=id;kh28AimLock=false;kh28AimPointer=null;villageSounds.menuCue('select');kh29Save();}return true;
}
function kh29ArmCycle(dir=1){const l=[null,...kh29Slots.filter(n=>kh28Bag.has(n)),...[...kh28Bag.keys()].filter(n=>!kh29Slots.includes(n))];if(l.length<2)return false;const i=Math.max(0,l.indexOf(kh28Selected));return kh29Select(l[(i+dir+l.length)%l.length]);}
function kh29DropModel(id){const o=kh29Drops.get(id);if(!o||kh29DropModels.has(id))return;
 const mesh=new T.Mesh(kh28CacheGeo,kh28CacheMaterial);mesh.position.set(o.u,groundFor(o.u,o.v)+.14,o.v);street.add(mesh);kh29DropModels.set(id,mesh);
}
function kh29RemoveDrop(id){kh29Drops.delete(id);kh29DropModels.get(id)?.removeFromParent();kh29DropModels.delete(id);}
function kh29Take(id,n){kh28Bag.set(id,n);kh29PickSlot(id);kh29Select(id);kh29Save();}
function kh29Remove(id){
 if(!kh28Bag.has(id))return false;kh28Bag.delete(id);const i=kh29Slots.indexOf(id);if(i>=0)kh29Slots[i]=null;
 if(kh28Selected===id)kh29Select(null);kh29Save();return true;
}
function kh29PlaceDrop(id){
 if(!kh28Bag.has(id)||inside)return false;
 const step=avatar.r.rotation.y,radius=.92;
 let point=null;
 for(let i=0;i<8;i++){const a=step+i*Math.PI/4,u=x+Math.sin(a)*radius,v=z+Math.cos(a)*radius;
  if(clearAt(u,v,.22,null)&&[...kh29Drops.values()].every(o=>Math.hypot(u-o.u,v-o.v)>.38)){point={u,v,n:kh28Bag.get(id)};break;}}
 if(!point){kh35Notice='No room to drop here. Close the bag and move to open ground.';kh29RenderPanel();return false;}
 kh29Drops.set(id,point);kh29Remove(id);kh29DropModel(id);kh35Notice='Item dropped nearby.';kh29RenderPanel();return true;
}
const kh29BaseAllowed=kh28Allowed;
kh28Allowed=()=>kh29BaseAllowed()&&!kh29Overlay;
const kh29BaseSeed=kh28SeedCaches;
kh28SeedCaches=function(){kh29BaseSeed();if(!kh28Init||kh29Ready)return;kh29Ready=true;
 for(const c of kh28Caches)if(kh29Found.has(c.id)){c.found=true;c.mesh.removeFromParent();}
 for(const id of kh29Drops.keys())kh29DropModel(id);
};
kh28Cycle=()=>kh29ArmCycle(1);
kh28Collect=function(){
 if(!kh28Allowed())return false;
 if(kh29SchoolNear()){kh29HasBag=true;kh29SchoolRoot.visible=false;kh29Save();message('Backpack found · I to open');villageSounds.menuCue('select');return true;}
 const drop=kh29ClosestDrop(),cache=kh28Find();if(!cache&&!drop)return false;
 if(!kh29HasBag){message('Find the backpack inside Seth Bansidhar Vidyalaya first');return true;}
 if(drop){kh29RemoveDrop(drop.id);kh29Take(drop.id,drop.n);message(kh28Gear[drop.id].n+' picked up');return true;}
 cache.found=true;cache.mesh.removeFromParent();kh29Found.add(cache.id);kh29Take(cache.id,kh28Gear[cache.id].a);message(kh28Gear[cache.id].n+' added to backpack');return true;
};
const kh29BaseUse=kh28Use;
kh28Use=()=>{const ok=kh29BaseUse();if(ok)kh29Save();return ok;};
const kh29OldStatus=window.kh28CombatStatus;
window.kh28CombatStatus=()=>({...kh29OldStatus(),near:!!(kh29SchoolNear()||kh29ClosestDrop()||kh28Find()),pack:kh29HasBag});
const kh29Main=document.createElement('div');kh29Main.id='kh29Kit';
const kh29Active=kh29El('div','kh29Active'),kh29Belt=kh29El('div','kh29Belt'),kh29Tools=kh29El('div','kh29Tools');
kh29Main.append(kh29Active,kh29Belt,kh29Tools);
const kh29PackButton=kh29Button('',()=>kh29Open('bag')),kh29WheelButton=kh29Button('',()=>kh29Open('wheel'));
for(const [b,name,svg] of [[kh29PackButton,'Backpack',kh29BagArt],[kh29WheelButton,'Equipment wheel',kh29WheelArt]]){b.innerHTML=kh29SVG(svg);b.setAttribute('aria-label',name);b.title=name;b.setAttribute('aria-haspopup','dialog');kh29Tools.append(b);}
const kh29HUDButtons=[];
for(let i=-1;i<4;i++){
 const b=kh29Button('',()=>{const id=i===-1?null:kh29Slots[i];if(i===-1||id!==null)kh29Select(id);},'kh29Slot');kh29Belt.append(b);kh29HUDButtons.push(b);
}
const kh29Sheet=kh29El('section','kh29Sheet'),kh29Card=kh29El('div','kh29Card');kh29Sheet.hidden=true;kh29Sheet.setAttribute('role','dialog');kh29Sheet.setAttribute('aria-modal','true');kh29Sheet.setAttribute('aria-label','Equipment');kh29Sheet.append(kh29Card);document.body.append(kh29Main,kh29Sheet);
kh29Sheet.addEventListener('pointerdown',e=>{e.stopPropagation();if(e.target===kh29Sheet)kh29Close();});
function kh29ModalAllowed(mode){return mode==='bag'&&inside?!!window.ready&&!window.freeze&&!settings.open&&!mapOpen&&!v18PhotoOn&&!v12Mode:kh29BaseAllowed();}
function kh29Open(mode){
 if(!kh29HasBag||!kh29ModalAllowed(mode))return false;if(kh29Overlay){kh29Close();return true;}
 kh29FocusBack=document.activeElement;kh29Overlay=mode;if(mode==='bag')kh35Reset();kh28AimLock=false;kh28AimPointer=null;keys={};kh29Sheet.hidden=false;kh29RenderPanel();kh29Card.querySelector('button')?.focus({preventScroll:true});villageSounds.menuCue('select');villageSounds.pause(true);return true;
}
function kh29Close(){
 if(!kh29Overlay)return;kh29Overlay='';kh29Sheet.hidden=true;keys={};if(!settings.open&&!mapOpen)villageSounds.pause(false);
 if(kh29FocusBack?.isConnected)kh29FocusBack.focus({preventScroll:true});kh29FocusBack=null;
}
window.kh29LoadoutOpen=()=>!!kh29Overlay;
const kh29AtHome=()=>inside||atHouse();
const kh29Count=n=>Number.isFinite(n)?'×'+n:'∞';
const kh35Tabs=[['all','All'],['weapons','Weapons'],['ammo','Ammo'],['health','Health'],['supplies','Supplies']];
const kh35Text=['Sidearm · refills at Paan Tapri.','Primary gear · refills at Paan Tapri.','Reusable melee item.','Reusable melee item.','Throwable · creates a brief smoke effect.','Throwable · limited uses.','Throwable · limited uses.'];
const kh35AmmoArt='<rect x="3" y="8" width="17" height="12" rx="2"/><path d="m3 10 5-5h13v12m-13-5h8m-8 4h4m6-1v4"/>';
const kh35HealthArt='<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>';
let kh35Filter='all',kh35Choice=null,kh35Confirm=false,kh35Notice='';
function kh35Items(){
 const out=[];
 for(const [id,qty] of kh28Bag){
  const title=kh28Gear[id].n;
  out.push({key:'gear'+id,id,title,category:id<4?'weapons':'supplies',art:kh29Icons[id],qty});
  if(id<2&&qty>0)out.push({key:'ammo'+id,id,title:title+' ammo',category:'ammo',art:kh35AmmoArt,qty});
 }
 return out;
}
function kh35Reset(){
 kh35Filter='all';kh35Choice=kh28Selected===null?null:'gear'+kh28Selected;kh35Confirm=false;kh35Notice='';
}
function kh35DropAll(){
 if(inside||!kh28Bag.size)return;
 const todo=[],a=avatar.r.rotation.y,occupied=[...kh29Drops.values()];
 for(const [id,n] of kh28Bag){
  let q=null;
  for(const r of [.92,1.20,1.49]){
   for(let i=0;i<12;i++){
    const w=a+i*Math.PI/6,u=x+Math.sin(w)*r,v=z+Math.cos(w)*r;
    if(clearAt(u,v,.22,null)&&!occupied.some(z=>Math.hypot(u-z.u,v-z.v)<.38)){q={u,v,n};break;}
   }
   if(q)break;
  }
  if(!q){kh35Notice='Not enough room to drop items. Close the bag and move to open ground.';kh35Confirm=false;kh29RenderPanel();return;}
  occupied.push(q);todo.push([id,q]);
 }
 for(const [id,q] of todo){kh29Drops.set(id,q);kh28Bag.delete(id);kh29DropModel(id);}
 kh29Slots.fill(null);kh29Select(null);kh29Save();kh35Choice=null;kh35Confirm=false;kh35Notice='All carried items dropped. Pick them back up nearby.';kh29RenderPanel();
}
function kh35RenderBag(){
 const oldFocus=document.activeElement?.dataset.kh35Focus;
 const scroll=[...kh29Card.querySelectorAll('.kh35Body,.kh35Equip,.kh35Inventory,.kh35Details')].map(e=>e.scrollTop);
 const all=kh35Items(),shown=all.filter(e=>kh35Filter==='all'||e.category===kh35Filter);
 const active=shown.find(e=>e.key===kh35Choice)||shown[0]||null;
 kh35Choice=active?.key??null;
 kh29Card.className='kh29Card kh35Bag';kh29Card.replaceChildren();
 const art=(value,cls='kh35Art')=>{const el=kh29El('div',cls);el.innerHTML=kh29SVG(value);return el;};
 const press=(b,on)=>{b.setAttribute('aria-pressed',String(!!on));return b;};
 const button=(key,label,fn,cls='')=>{const b=kh29Button(label,fn,cls);b.dataset.kh35Focus=key;return b;};
 const pick=(key,filter=null,scrollToDetails=false)=>{
  kh35Choice=key;kh35Confirm=false;kh35Notice='';if(filter)kh35Filter=filter;kh29RenderPanel();
  if(scrollToDetails&&matchMedia('(max-width: 620px) and (orientation: portrait)').matches)
   kh29Card.querySelector('.kh35Details')?.scrollIntoView({block:'nearest'});
 };
 const head=kh29El('header','kh35Head'),title=kh29El('div','kh35Title');
 const h=kh29El('h2','','Backpack'),cap=kh29El('div','kh35Capacity');
 const capacity=kh29El('progress');capacity.max=kh28Gear.length;capacity.value=kh28Bag.size;capacity.setAttribute('aria-label','Gear types carried');cap.append(kh29El('span','',kh28Bag.size+' / '+kh28Gear.length+' gear types'),capacity);
 const heading=kh29El('div');heading.append(h,cap);title.append(art(kh29BagArt),heading);
 head.append(title,button('close','×  Close [Esc]',kh29Close,'kh35Close'));
 const body=kh29El('div','kh35Body'),equip=kh29El('aside','kh35Equip'),inv=kh29El('section','kh35Inventory'),details=kh29El('aside','kh35Details');
 equip.append(kh29El('h3','','Equipped'));
 const secondary=kh29El('div','kh35Secondary');
 const firstOwned=list=>list.includes(kh28Selected)?kh28Selected:list.find(id=>kh28Bag.has(id));
 for(const [i,label,id,icon] of [[0,'Primary gear',firstOwned([1]),kh29Icons[1]],[1,'Sidearm',firstOwned([0]),kh29Icons[0]],[2,'Melee',firstOwned([2,3]),kh29Icons[3]],[3,'Throwable',firstOwned([4,5,6]),kh29Icons[4]],[4,'Health item',undefined,kh35HealthArt]]){
  const filled=kh28Bag.has(id),on=filled&&kh28Selected===id;
  const tile=filled?press(button('equip'+i,'',()=>pick('gear'+id,'all',true),'kh35EquippedTile'),on):kh29El('div','kh35EquippedTile kh35Empty');
  tile.append(art(filled?kh29Icons[id]:icon),kh29El('strong','',filled?kh28Gear[id].n:label),kh29El('small','',filled?(on?'Equipped':label)+(kh29Slots.includes(id)?' · Slot '+(kh29Slots.indexOf(id)+2):''):'Empty'));
  (i<3?equip:secondary).append(tile);
 }
 equip.append(secondary);
 const tabs=kh29El('div','kh35Tabs');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Inventory categories');
 for(const [id,label] of kh35Tabs)tabs.append(press(button('tab'+id,label,()=>{kh35Filter=id;kh35Choice=null;kh35Confirm=false;kh35Notice='';kh29RenderPanel();}),id===kh35Filter));
 inv.append(tabs);
 const grid=kh29El('div','kh35Grid');
 if(!shown.length)grid.append(kh29El('p','kh35Feedback',kh35Notice||(kh35Filter==='health'?'No health items in this build.':kh35Filter==='all'?'Backpack empty. Pick up gear around Khakata.':'Nothing carried in this category.')));
 for(const e of shown){
  const tile=press(button(e.key,'',()=>pick(e.key,null,true),'kh35Item'),e.key===active?.key);
  const count=e.category==='ammo'||e.category==='supplies'?kh29Count(e.qty):kh28Selected===e.id?'Equipped':e.id<2?e.qty+' rounds':'Reusable';
  tile.append(art(e.art),kh29El('strong','',e.title),kh29El('small','',count));grid.append(tile);
 }
 if(shown.length)for(let i=shown.length;i<Math.ceil(Math.max(shown.length,8)/4)*4;i++)grid.append(kh29El('div','kh35Empty',''));
 inv.append(grid);
 if(kh29AtHome()){
  const storage=kh29El('section','kh35Storage');storage.append(kh29El('h3','','Home storage'));
  if(!kh29Stash.size)storage.append(kh29El('small','','Nothing stored.'));
  for(const [id,n] of kh29Stash){
   const r=kh29El('div','kh35Stashed');r.append(kh29El('span','',kh28Gear[id].n+' · '+kh29Count(n)),button('take'+id,'Take',()=>{kh29Stash.delete(id);kh29Take(id,n);pick('gear'+id,'all');}));storage.append(r);
  }
  inv.append(storage);
 }
 if(active){
  const {id,title,qty,category}=active,real=category!=='ammo',slot=kh29Slots.indexOf(id);
  const hero=art(active.art,'kh35Hero');details.append(hero,kh29El('h3','',title));
  details.append(kh29El('p','kh35Meta',real?(id<2?qty+' rounds · ':id>=4?qty+' carried · ':'')+kh35Text[id]:(qty+' rounds · shared with your '+kh28Gear[id].n.toLowerCase()+'.')));
  const actions=kh29El('div','kh35Actions');
  if(real){
   actions.append(kh29El('p','kh35SlotStatus',kh28Selected===id?'Equipped'+(slot>=0?' in slot '+(slot+2):''):slot>=0?'Assigned to slot '+(slot+2):'Not assigned'));
   const use=button('use',kh28Selected===id?'Unequip':'Equip / Swap',()=>{kh29Select(kh28Selected===id?null:id);kh35Confirm=false;kh29RenderPanel();},'kh35Gold');
   actions.append(use);
   const slots=kh29El('div','kh35Slots');slots.setAttribute('role','group');slots.setAttribute('aria-label','Quick slots');
   const hands=press(button('hands','1',()=>{kh29Select(null);kh29RenderPanel();}),kh28Selected===null);hands.title='Slot 1: Hands';hands.setAttribute('aria-label',hands.title);slots.append(hands);
   for(let j=0;j<4;j++){
    const other=kh29Slots[j],b=press(button('slot'+j,''+(j+2),()=>{if(slot>=0)kh29Slots[slot]=other;kh29Slots[j]=id;kh29Save();kh35Confirm=false;kh29RenderPanel();}),slot===j);
    b.title='Assign to slot '+(j+2)+(other===null?' · Empty':' · '+kh28Gear[other].n);b.setAttribute('aria-label',b.title);slots.append(b);
   }
   actions.append(slots);
   if(!inside)actions.append(button('drop','Drop',()=>{kh35Confirm=false;kh29PlaceDrop(id);}));
   if(kh29AtHome())actions.append(button('store','Store at Home',()=>{kh29Stash.set(id,qty);kh29Remove(id);kh35Confirm=false;kh29RenderPanel();}));
  }else{
   actions.append(button('gear','View '+kh28Gear[id].n,()=>pick('gear'+id,'weapons')));
   actions.append(kh29El('small','','Ammo stays with its gear when stored or dropped.'));
  }
  details.append(actions);
 }else{details.append(kh29El('h3','','Item details'),kh29El('p','kh35Meta','Choose a carried item to view it.'));}
 if(!inside&&kh28Bag.size){
  const drop=kh29El('div','kh35DropAll');
  if(kh35Confirm){drop.append(kh29El('small','','Drop every carried item here?'),button('allConfirm','Confirm drop all',kh35DropAll),button('allCancel','Cancel',()=>{kh35Confirm=false;kh29RenderPanel();}));}
  else drop.append(button('allDrop','Drop all',()=>{kh35Confirm=true;kh35Notice='';kh29RenderPanel();kh29Card.querySelector('[data-kh35-focus="allConfirm"]')?.focus();}));
  details.append(drop);
 }
 if(kh35Notice&&shown.length){const n=kh29El('p','kh35Feedback',kh35Notice);n.setAttribute('role','status');details.append(n);}
 details.append(kh29El('small','kh35StorageHint',kh29AtHome()?'Home storage available.':'Storage available at Home.'));
 if(!kh29PersistOK)details.append(kh29El('small','kh35Feedback','Browser saves are unavailable.'));
 body.append(equip,inv,details);kh29Card.append(head,body);
 [body,equip,inv,details].forEach((el,i)=>{if(scroll[i])el.scrollTop=scroll[i];});
 if(oldFocus)kh29Card.querySelector('[data-kh35-focus="'+oldFocus+'"]')?.focus({preventScroll:true});
}
function kh29RenderPanel(){
 if(!kh29Overlay)return;
 const mode=kh29Overlay,title=mode==='bag'?'Backpack':'Equipment wheel';
 kh29Sheet.setAttribute('aria-label',title);
 if(mode==='bag'){kh35RenderBag();return;}
 kh29Card.className='kh29Card '+(mode==='wheel'?'kh29RadialCard':'');
 kh29Card.replaceChildren();
 const header=kh29El('div','kh29Header');header.append(kh29El('strong','',title),kh29Button('Close',kh29Close,'kh29Close'));kh29Card.append(header);
 if(mode==='wheel'){
  const ring=kh29El('div','kh29Radial'),ids=[...kh28Bag.keys()];kh29Card.append(ring);
  const center=kh29Button('Hands',()=>{kh29Select(null);kh29Close();},'kh29Center');center.insertAdjacentHTML('afterbegin',kh29SVG(kh29HandArt));ring.append(center);
  ids.forEach((id,i)=>{const b=kh29Button(kh28Gear[id].n,()=>{kh29Select(id);kh29Close();},'kh29Spoke');
   const a=2*Math.PI*i/Math.max(1,ids.length)-Math.PI/2;b.style.setProperty('--lx',(50+37*Math.cos(a))+'%');b.style.setProperty('--ly',(50+37*Math.sin(a))+'%');
   b.classList.toggle('active',kh28Selected===id);b.insertAdjacentHTML('afterbegin',kh29SVG(kh29Icons[id]));ring.append(b);});
  return;
 }
}
let kh29HUDState='';
function kh29Frame(){
 if(!window.ready)return;
 if(kh29Overlay&&!kh29ModalAllowed(kh29Overlay))kh29Close();
 const walk=kh28Allowed(),visible=(!kh29Overlay&&(walk||kh29ModalAllowed('bag'))&&!document.body.classList.contains('clean'));
 kh29Main.hidden=!visible||(!walk&&!kh29HasBag);
 kh29Active.hidden=!walk;kh29Belt.hidden=!walk;kh29Tools.hidden=!kh29HasBag;kh29WheelButton.hidden=!walk;
 const state=JSON.stringify([kh28Selected,kh28Bag.get(kh28Selected),kh29Slots,kh29Slots.map(n=>kh29Count(kh28Bag.get(n)))]);
 if(state!==kh29HUDState){
  kh29HUDState=state;const chosen=kh28Gear[kh28Selected];kh29Active.textContent=chosen?chosen.n+' · '+kh29Count(kh28Bag.get(kh28Selected)):'Hands';
  kh29HUDButtons.forEach((b,i)=>{const id=i===0?null:kh29Slots[i-1];const d=id===null?null:kh28Gear[id];const label=i===0?'Unarmed':d?.n||'Empty slot';
   b.dataset.kind=i===0?'hands':d?.n.toLowerCase()||'empty';
   b.innerHTML='<kbd>'+(i+1)+'</kbd>'+kh29SVG(i===0?kh29HandArt:d?kh29Icons[id]:'<path d="M5 12h14"/>')+'<span>'+label+'</span>'+(d?'<small>'+kh29Count(kh28Bag.get(id))+'</small>':'');
   b.disabled=i>0&&id===null;b.title=label;b.classList.toggle('active',i===0?kh28Selected===null:id!==null&&id===kh28Selected);b.setAttribute('aria-pressed',String(b.classList.contains('active')));});
 }
 kh29SchoolRoot.visible=!kh29HasBag&&Math.hypot(x-kh29School[0],z-kh29School[1])<75;
 if(kh29SchoolRoot.visible){
  kh29SchoolRoot.position.set(kh29School[0],Math.max(.09,groundFor(...kh29School))+.045,kh29School[1]);
  kh29WorldBag.position.y=.30+.045*Math.sin(life*3.1);kh29WorldBag.rotation.y=life*.67;
  kh29Glint.position.y=.78+Math.sin(life*3.1)*.056;kh29Glint.rotation.y=life*1.7;kh29Halo.material.opacity=.58+.22*Math.sin(life*3.1);
 }
 kh31UpdateBackpack();
}
const kh29BareHand=new T.Group(),kh29Skin=kh29Mat(0xad765b,.84),kh29Sleeve=kh29Mat(0x64363b,.85);
kh29BareHand.visible=false;street.add(kh29BareHand);
ell(kh29BareHand,kh29Sleeve,0,-.10,.07,.042,.14,.041);
ell(kh29BareHand,kh29Skin,0,.003,.01,.037,.073,.027);
ell(kh29BareHand,kh29Skin,-.026,.031,-.011,.018,.037,.018);
const kh29BareV=new T.Vector3();
function kh29BareHands(){
 kh29BareHand.visible=kh28Allowed()&&kh28Selected===null&&!thirdPerson;
 if(!kh29BareHand.visible)return;
 const swing=window.kh32HandSwing?.()||0;
 kh29BareV.set(.239+Math.sin(life*4.3)*.005-.088*swing,-.37+Math.sin(life*5.9)*.008+.16*swing,-.47-.17*swing).applyQuaternion(camera.quaternion);
 kh29BareHand.position.copy(camera.position).add(kh29BareV);kh29BareHand.quaternion.copy(camera.quaternion);kh29BareHand.rotateZ(-.19);kh29BareHand.rotateX(.6);
}
const kh29CombatFrame=window.kh28CombatFrame;
window.kh28CombatFrame=(...a)=>{kh29CombatFrame(...a);kh28Hud.hidden=true;kh29Frame();kh29BareHands();};
canvas.addEventListener('wheel',e=>{
 if(!kh29HasBag||!kh28Allowed()||e.ctrlKey||!kh28Bag.size||!e.deltaY)return;
 e.preventDefault();e.stopImmediatePropagation();const now=performance.now();if(now-kh29WheelAt>125){kh29WheelAt=now;kh29ArmCycle(e.deltaY>0?1:-1);}
},{capture:true,passive:false});
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
 const c=e.code;
 if(kh29Overlay){
  if(c==='Tab'){
    if(kh29Overlay==='bag'){e.preventDefault();e.stopImmediatePropagation();const focus=[...kh29Card.querySelectorAll('button:not(:disabled)')],i=focus.indexOf(document.activeElement);focus[(i+(e.shiftKey?-1:1)+focus.length)%focus.length]?.focus();return;}
    if(e.shiftKey){e.preventDefault();e.stopImmediatePropagation();const focus=[...kh29Card.querySelectorAll('button')],i=focus.indexOf(document.activeElement);focus[(i-1+focus.length)%focus.length]?.focus();return;}
  }
  if(['Enter','Space'].includes(c)&&e.target?.closest?.('#kh29Panel button,.kh29Sheet button'))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!e.repeat&&(c==='Escape'||c==='KeyI'||c==='Tab'))kh29Close();
  return;
 }
 if(e.repeat||kh27Seat)return;
 if(c==='KeyI'&&kh29HasBag&&kh29ModalAllowed('bag')&&!nearestAct('KeyI')){e.preventDefault();e.stopImmediatePropagation();kh29Open('bag');return;}
 if(!kh28Allowed())return;
 if(c==='Tab'&&kh29HasBag&&!e.shiftKey){e.preventDefault();e.stopImmediatePropagation();kh29Open('wheel');return;}
 if(/^(Digit|Numpad)[0-5]$/.test(c)){const i=Number(c.at(-1));e.preventDefault();e.stopImmediatePropagation();const id=i<2?null:kh29Slots[i-2];if(i<2||id!==null)kh29Select(id);}
},true);
// Original procedural DSLR and articulated grips. Viewmodel never enters scene captures.
(()=>{
 let sc,cam,rig,index,lcd,phase=0,lastYaw,lastPitch,sx=0,sy=0,roll=0,bob=0,kick=0;
 const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),d=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt)),wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
 function build(){
  sc=new T.Scene();cam=new T.PerspectiveCamera(42,1,.04,12);rig=new T.Group();sc.add(rig);
  const fill=new T.HemisphereLight(0xf5f2ec,0x71859c,2.05),key=new T.DirectionalLight(0xffecd7,2.3),edge=new T.DirectionalLight(0xb6e4ff,.67);
  key.position.set(-2,4,3);edge.position.set(1,-.4,-2);sc.add(fill,key,edge);
  const mat=(color,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),
  body=mat(0x23252a,.49),rubber=mat(0x111419,.88),silver=mat(0x828c97,.29,.54),dark=mat(0x34414a,.44,.30),glass=mat(0x17333c,.19,.42),light=mat(0xc2ccc9),red=mat(0xa83d33),skin=mat(0xaf795d,.73),finger=mat(0xb68063,.69),nail=mat(0xd2a08a,.56),sleeve=mat(0x9d2940,.85);
  const sphere=new T.SphereGeometry(1,12,9),mk=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
  const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
  const pill=(p,m,x,y,z,a,b,c)=>{const o=mk(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;};
  const box=(p,m,x,y,z,w,h,l)=>mk(p,new T.BoxGeometry(w,h,l),m,x,y,z);
  const rounded=(p,m,x,y,z,w,h,l,r=.04)=>{const s=new T.Shape(),a=-w/2,b=w/2,c=-h/2,e=h/2;
   s.moveTo(a+r,c);s.lineTo(b-r,c);s.quadraticCurveTo(b,c,b,c+r);s.lineTo(b,e-r);s.quadraticCurveTo(b,e,b-r,e);s.lineTo(a+r,e);s.quadraticCurveTo(a,e,a,e-r);s.lineTo(a,c+r);s.quadraticCurveTo(a,c,a+r,c);
   const g=new T.ExtrudeGeometry(s,{depth:l,steps:1,curveSegments:4,bevelEnabled:false});g.translate(0,0,-l/2);return mk(p,g,m,x,y,z);};
  const cy=(p,m,x,y,z,r,q,h,n=24)=>mk(p,new T.CylinderGeometry(r,q,h,n),m,x,y,z);
  const cz=(p,m,x,y,z,r,q,h,n)=>{const o=cy(p,m,x,y,z,r,q,h,n);o.rotation.x=PI/2;return o;};
  const link=(p,m,a,b,r,t)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=cy(p,m,...A.lerp(B,.5).toArray(),t,r,v.length(),10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
  function digit(g,pts,r){for(let i=1;i<pts.length;i++){const a=r*(1-(i-1)*.13),b=r*(1-i*.13);link(g,finger,pts[i-1],pts[i],a,b);pill(g,finger,...pts[i],b,b,b);}const f=pts.at(-1);pill(g,nail,f[0],f[1]+r*.36,f[2]+r*.48,r*.49,r*.33,r*.44);}
  const b=group(rig);
  rounded(b,body,-.025,0,0,1.04,.61,.34,.087);rounded(b,rubber,.503,-.025,-.061,.253,.595,.425,.074);
  rounded(b,dark,-.026,.299,-.04,1.02,.075,.28,.027);rounded(b,body,-.13,.365,-.028,.32,.162,.275,.055);
  rounded(b,rubber,-.13,.354,.146,.216,.112,.058,.025);rounded(b,glass,-.13,.354,.18,.143,.061,.010,.011);
  rounded(b,silver,-.13,.372,-.021,.134,.013,.124,.003);rounded(b,dark,-.126,-.025,.176,.682,.435,.045,.028);
  rounded(b,rubber,-.126,-.026,.202,.628,.380,.022,.018);lcd=mat(0x0d2928,.32,.16);lcd.emissive.setHex(0x1f3941);
  rounded(b,lcd,-.126,-.026,.217,.587,.343,.011,.012);
  for(const a of [-1,1])for(const s of [-1,1]){box(b,light,-.126+a*.111,-.024+s*.059,.224,.024,.0028,.0025);box(b,light,-.126+a*.122,-.024+s*.047,.224,.003,.024,.0025);}
  box(b,light,.104,.113,.224,.031,.013,.002);box(b,light,.123,.113,.224,.005,.006,.002);box(b,red,-.382,.119,.224,.007,.006,.002);
  for(const [x,y,r] of [[.26,.158,.023],[.34,.155,.024],[.288,.078,.022],[.29,-.175,.025],[.38,-.163,.018],[-.47,.159,.021],[-.47,.083,.018]])cz(b,silver,x,y,.194,r,r,.022,12);
  cz(b,rubber,.289,-.054,.19,.074,.079,.026,20);cz(b,dark,.289,-.054,.21,.049,.051,.012,18);cz(b,silver,.289,-.054,.219,.013,.013,.006,12);
  for(const [x,z,r,h] of [[.39,-.01,.076,.044],[-.396,-.062,.084,.055],[.532,-.163,.048,.027]]){cy(b,rubber,x,.328,z,r,r,h,22);for(let i=0;i<16;i++){const a=2*PI*i/16;pill(b,dark,x+Math.cos(a)*r,.33,z+Math.sin(a)*r,.007,h*.32,.007);}}
  cy(b,silver,.532,.347,-.163,.036,.035,.013,20);
  const lens=group(b,-.105,-.021,-.228);
  cz(lens,silver,0,0,-.003,.239,.239,.069);cz(lens,body,0,0,-.117,.226,.241,.182);cz(lens,rubber,0,0,-.249,.238,.238,.106);cz(lens,body,0,0,-.352,.259,.236,.102);cz(lens,dark,0,0,-.404,.259,.259,.031);cz(lens,glass,0,0,-.427,.211,.211,.013);
  for(let i=0;i<20;i++){const a=2*PI*i/20;pill(lens,dark,.238*Math.cos(a),.238*Math.sin(a),-.249,.006,.006,.044);}
  const right=group(rig,.557,-.064,.015);
  pill(right,skin,.052,-.087,.005,.127,.207,.118);pill(right,skin,.032,.032,.10,.076,.106,.052);
  link(right,skin,[.215,-.589,.204],[.089,-.209,.082],.112,.081);link(right,sleeve,[.325,-.804,.306],[.167,-.426,.164],.155,.122);
  digit(right,[[.091,.080,.057],[.008,.119,.131],[-.088,.104,.119],[-.133,.078,.076]],.043);
  for(let i=0;i<3;i++)digit(right,[[.092,.025-i*.063,-.016],[.100,.027-i*.066,-.116],[.064,.037-i*.068,-.209],[-.020,.048-i*.066,-.216]],.037-i*.003);
  index=group(right,0,.108,-.135);digit(index,[[.074,0,0],[.084,.120,-.005],[.042,.164,-.020],[-.013,.171,-.028]],.039);
  const left=group(rig,-.424,-.283,-.102);pill(left,skin,.014,-.015,-.009,.103,.096,.145);pill(left,skin,.067,.008,-.058,.087,.071,.135);
  link(left,skin,[-.203,-.486,.365],[-.071,-.082,.061],.112,.081);link(left,sleeve,[-.319,-.713,.532],[-.132,-.282,.198],.157,.122);
  digit(left,[[-.045,.007,-.011],[-.104,.076,-.048],[-.108,.148,-.088],[-.088,.166,-.111]],.045);
  for(let i=0;i<4;i++)digit(left,[[.035+i*.039,-.010,-.074-i*.020],[.066+i*.045,-.022,-.163-i*.027],[.074+i*.045,.022,-.233-i*.026],[.064+i*.043,.067,-.265-i*.023]],.038-i*.003);
  function batch(parent,except){
   parent.updateMatrixWorld(true);const inv=parent.matrixWorld.clone().invert(),groups=new Map();
   parent.traverse(o=>{if(!o.isMesh||except&&o.parent===except)return;
    if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o);});
   for(const [m,meshes] of groups){
    const p=[],n=[],indices=[];let base=0;
    for(const o of meshes){const g=o.geometry,a=g.getAttribute('position'),b=g.getAttribute('normal'),ix=g.index;
     const w=inv.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(w),v=new T.Vector3();
     for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(w);p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);}
     for(let i=0;i<(ix?.count??a.count);i++)indices.push(base+(ix?ix.getX(i):i));base+=a.count;o.removeFromParent();
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(indices);parent.add(new T.Mesh(g,m));
   }
  }
  batch(rig,index);batch(index,null);
 }
 const size=new T.Vector2();
 function reset(){lastYaw=lastPitch=undefined;sx=sy=roll=bob=kick=phase=0;}
 function draw(dt,s={}){
  if(!s.active){if(lastYaw!==undefined)reset();return false;}if(!sc)build();
  dt=cl(Number(dt)||1/60,.001,.05);const y=Number(s.yaw)||0,p=Number(s.pitch)||0,amount=typeof s.walking==='number'?cl(s.walking,0,1):+!!s.walking,run=+!!s.sprinting;
  const dx=lastYaw===undefined?0:wrap(y-lastYaw),dy=lastPitch===undefined?0:p-lastPitch;lastYaw=y;lastPitch=p;
  sx=d(sx,cl(-dx*6,-.11,.11),13,dt);sy=d(sy,cl(dy*6,-.092,.092),13,dt);roll=d(roll,cl(-dx*3.6,-.105,.105),10,dt);bob=d(bob,amount,10,dt);phase=s.steady?0:(phase+dt*(bob>.05?7.8+run*3:2.1))%628;
  kick=d(kick,cl(Number(s.shutter)||0,0,1),s.shutter?24:17,dt);const zoom=cl(Number(s.zoom)||0,0,1);
  renderer.getDrawingBufferSize(size);const aspect=size.x/Math.max(1,size.y);if(Math.abs(cam.aspect-aspect)>.002){cam.aspect=aspect;cam.updateProjectionMatrix();}
  const scale=cl(aspect/.94,.39,1);rig.scale.setScalar(scale);
  rig.position.set(sx+Math.sin(phase*.50)*bob*.044,-.47*scale+sy+Math.sin(phase)*(.013+bob*.018)-kick*.034,-2.16+zoom*.085+kick*.035);
  rig.rotation.set(-.18+sy*.9+Math.sin(phase)*(.01+bob*.015)-kick*.065,-.076+sx*.7,roll+Math.cos(phase*.50)*bob*.018);
  index.rotation.x=-kick*.20;lcd.emissiveIntensity=.24+kick*.60;
  const auto=renderer.autoClear,expo=renderer.toneMappingExposure;
  try{renderer.toneMappingExposure=1;renderer.autoClear=false;renderer.clearDepth();renderer.render(sc,cam);}finally{renderer.autoClear=auto;renderer.toneMappingExposure=expo;}
  return true;
 }
 window.kh30ViewModel={draw,reset};
})();
// V30 Photo Mode. Owns camera inputs only while open; world and capture share the final light pass.
(()=>{
 const zooms=[24,35,50,75,105], angles=['eye','low','high','free'], filters=['Natural','Warm','Cool','Mono'], modes=['photo','video','panorama'];
 const st={focal:50,zoom:2,ev:0,focusMode:'AF-C',focus:50,afLocked:false,levelAngle:0,grid:true,level:true,flash:false,filter:'Natural',cameraAngle:'eye',mode:'photo',recording:false,recordSeconds:0,recent:'',recentType:'',time:'',battery:'100%',remaining:'999+',format:'PNG',iso:100,aperture:'3.5',shutter:'1/250s',wb:'AUTO',lens:'24–105mm f/2.8',hidden:false};
 let ui=null,pre=null,drag=null,clickTime=0,zoomAt=-1,updated=-1,afAt=-1,focusDistance=7,targetFocus=7,actualEV=0,actualFov=50,currentHeight=0,desiredRoll=0,roll=0,focusShot=true,filterId=0,pending='',captureURL='',clipUrl='',flashAt=-1,rec=null,recCanvas=null,recContext=null,recStream=null,recChunks=null,recStart=0,recFrame=0,recType='',shot=0;
 const offset=new T.Vector3(),axis=new T.Vector3(),forward=new T.Vector3(),center=new T.Vector2(),baseQ=new T.Quaternion(),rotQ=new T.Quaternion(),photoKeys=new Set();
 const clamp30=(n,a,b)=>Math.max(a,Math.min(b,n));
 const lerp30=(a,b,s,d)=>a+(b-a)*(1-Math.exp(-s*d));
 const number30=(n,d)=>Number.isFinite(Number(n))?Number(n):d;
 const normalFov=()=>2*Math.atan(18/(st.focal*camera.aspect))*180/PI;
 const cameraOptions=document.createElement('div');cameraOptions.className='kh30CameraOptions kh30Glass';cameraOptions.hidden=true;cameraOptions.setAttribute('aria-label','Camera settings');
 let showHands=true,steady=false,modelError=false;
 const canOpen=()=>window.ready&&!window.freeze&&!inside&&!flight&&!settings.open&&!mapOpen&&!prayerActive&&!mounted&&!controlled&&!kh27Seat&&!v12Mode&&v12Panel.hidden&&!window.kh29LoadoutOpen?.()&&!kh26Locomotion.air;
 function label(text){if(ui?.announce)ui.announce(text);else if(ui?.status)ui.status.textContent=text;}
 function paint(force=false){if(!ui)return;const now=performance.now();if(!force&&now-updated<70)return;updated=now;
  st.time=window.kh21Time(Math.floor(gameMinutes));st.levelAngle=roll*180/PI;st.focal=zooms[st.zoom];
  st.recordSeconds=st.recording?Math.floor((now-recStart)/1000):0;
  st.iso=hour===3?800:hour===2?200:100;st.shutter=hour===3?'1/60s':hour===2?'1/125s':'1/250s';
  st.format=st.mode==='video'?'VIDEO':'PNG';st.battery='100%';st.remaining='999+';
  ui.update({...st,focus:st.focus/100,focusMeters:focusDistance,shutterPulse:shot,recordSupported:typeof MediaRecorder!=='undefined'&&!!HTMLCanvasElement.prototype.captureStream});
 }
 function setZoom(i){st.zoom=Math.round(clamp30(number30(i,st.zoom),0,4));st.focal=zooms[st.zoom];paint(true);}
 function setValue(name,value){
  if(name==='focal'){const i=zooms.indexOf(Number(value));if(i>=0)setZoom(i);return;}
  if(name==='zoom'){setZoom(value);return;}
  if(name==='ev')st.ev=clamp30(number30(value,st.ev),-2,2);
  else if(['grid','level','flash','hidden'].includes(name))st[name]=typeof value==='boolean'?value:!st[name];
  else if(name==='filter'){const s=String(value),i=filters.findIndex(f=>f.toLowerCase()===s.toLowerCase());filterId=i<0?(filterId+1)%filters.length:i;st.filter=filters[filterId];}
  else if(name==='focusMode'){
   const f=String(value).toUpperCase(),q=f==='MANUAL'?'Manual':['AF-C','AF-S'].includes(f)?f:st.focusMode;
   if(q!==st.focusMode){st.focusMode=q;st.afLocked=q==='Manual';focusShot=q!=='Manual';if(q==='Manual')st.focus=clamp30(Math.log(Math.max(.7,focusDistance)/.7)/Math.log(160/.7)*100,0,100);}
  }
  else if(name==='focus'){st.focus=clamp30(number30(value,st.focus),0,100);st.focusMode='Manual';targetFocus=.7*Math.pow(160/.7,st.focus/100);st.afLocked=true;focusShot=false;}
  else if(name==='cameraAngle'){
   const next=angles.includes(value)?value:angles[(angles.indexOf(st.cameraAngle)+1)%3];
   if((st.cameraAngle==='free')!==(next==='free'))offset.set(0,0,0);st.cameraAngle=next;
  }
  else if(name==='mode'){const q=String(value).toLowerCase();if(modes.includes(q)&&q!==st.mode){if(st.recording&&q!=='video')stopVideo();st.mode=q;}}
  paint(true);
 }
 function changeStep(k,d){if(k==='ev')setValue('ev',Math.round((st.ev+d*.25)*100)/100);else if(k==='zoom'||k==='focal')setZoom(st.zoom+d);else if(k==='focus'){focusShot=true;afAt=-1;}else if(k==='cameraAngle')setValue('cameraAngle',null);}
 function freeLens(){setValue('cameraAngle',st.cameraAngle==='free'?'eye':'free');}
 function openSettings(){cameraOptions.hidden=!cameraOptions.hidden;if(!cameraOptions.hidden)cameraOptions.querySelector('button')?.focus({preventScroll:true});}
 function settingsButton(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=()=>fn(b);cameraOptions.append(b);return b;}
 settingsButton('Reset lens and tilt',()=>{setZoom(2);setValue('ev',0);setValue('focusMode','AF-C');setValue('filter','Natural');setValue('cameraAngle','eye');desiredRoll=0;cameraOptions.hidden=true;});
 settingsButton('Hands: shown',b=>{showHands=!showHands;b.textContent='Hands: '+(showHands?'shown':'hidden');});
 settingsButton('Sway: on',b=>{steady=!steady;b.textContent='Sway: '+(steady?'off':'on');});
 settingsButton('Close settings',()=>{cameraOptions.hidden=true;ui?.get('kh30CameraSettings')?.focus({preventScroll:true});});
 function recent(){if(clipUrl&&st.recentType==='video'){saveURL(clipUrl,'Khakata-DSLR-'+nameTime()+'.'+(recType.includes('mp4')?'mp4':'webm'));return;}
  if(captureURL)saveURL(captureURL,'Khakata-DSLR-'+nameTime()+'.png');}
 function hide(on){cameraOptions.hidden=true;setValue('hidden',typeof on==='boolean'?on:!st.hidden);}
 function shutter(){
  if(!v18PhotoOn)return false;
  if(st.mode==='video'){record();return true;}if(pending||st.recording)return false;
  pending=st.mode;shot=1;flashAt=st.flash?performance.now():-1;paint(true);return true;
 }
 function ensureUI(){
  if(ui)return true;if(!window.kh30PhotoUI)return false;
  ui=window.kh30PhotoUI(v18Photo,{capture:shutter,record,close:toggle,hide,settings:openSettings,recent,focus:()=>{focusShot=true;afAt=-1;},change:(n,v)=>setValue(n,n==='focus'?100*Number(v):v),step:changeStep,zoom:v=>changeStep('zoom',v),freeLens,filters:()=>setValue('filter',null)});
  if(ui)ui.view.append(cameraOptions);
  return !!ui;
 }
 function toggle(){
  if(v18PhotoOn){
   stopVideo();pending='';cameraOptions.hidden=true;photoKeys.clear();drag=null;pointer=null;v18PhotoOn=false;v18Photo.hidden=true;
   document.body.classList.remove('kh26TakingPhoto','kh30CameraOn','kh28PhotoClean');$('kh27PhotoHUD')?.setAttribute('aria-expanded','false');keys={};
   if(pre){thirdPerson=pre.third;$('khCamera').value=thirdPerson?'third':'first';yaw=pre.yaw;pitch=pre.pitch;camera.fov=pre.fov;camera.rotation.z=pre.roll;renderer.toneMappingExposure=pre.exposure;camera.updateProjectionMatrix();}
   post.uniforms.kh30Gain.value=1;post.uniforms.kh30Focus.value=0;post.uniforms.kh30Filter.value=0;window.kh30ViewModel?.reset();pre=null;$('kh27PhotoHUD')?.focus({preventScroll:true});return true;
  }
  if(!canOpen()||!ensureUI())return false;
  pre={third:thirdPerson,yaw,pitch,fov:camera.fov,roll:camera.rotation.z,exposure:renderer.toneMappingExposure};
  window.kh28OpenWheel?.(false);
  v18PhotoOn=true;v18Photo.hidden=false;thirdPerson=false;$('khCamera').value='first';pointer=null;keys={};kh26ResetWalk();
  offset.set(0,0,0);actualFov=normalFov();actualEV=st.ev;desiredRoll=roll=currentHeight=0;focusShot=true;afAt=updated=-1;drag=null;st.hidden=false;
  if(st.cameraAngle==='free')st.cameraAngle='eye';$('kh27PhotoHUD')?.setAttribute('aria-expanded','true');document.body.classList.add('kh26TakingPhoto','kh30CameraOn');window.kh30ViewModel?.reset();paint(true);return true;
 }
 v18Toggle=toggle;window.kh30PhotoActive=()=>v18PhotoOn;
 function keyboard(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return false;
  const c=e.code;
  if(!v18PhotoOn){if(!e.repeat&&(c==='Semicolon'||c==='KeyM'&&!e.shiftKey)&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){if(toggle()){e.preventDefault();e.stopImmediatePropagation();return true;}}
   return false;}
  const form=e.target?.closest?.('#v18Photo button,#v18Photo input,#v18Photo select,[contenteditable]');
  if(c==='Tab')return false;
  if(form&&['Enter','Space'].includes(c)&&!e.repeat)return false;
  if(form?.matches?.('input,select')&&['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(c))return false;
  e.preventDefault();e.stopImmediatePropagation();
  if(['KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyQ','KeyE'].includes(c)){photoKeys.add(c);return true;}
  if(c==='KeyW'||c==='KeyS'||c==='Equal'||c==='Minus'||c==='NumpadAdd'||c==='NumpadSubtract'){
   changeStep('zoom',['KeyW','Equal','NumpadAdd'].includes(c)?1:-1);return true;}
  if(e.repeat)return true;
  if(c==='Escape'||c==='Semicolon'||c==='KeyM'){toggle();if(c==='KeyM'&&e.shiftKey)toggleMap();}
  else if(c==='Enter'||c==='Space')shutter();else if(c==='KeyR'){if(st.focusMode==='Manual')setValue('focusMode','AF-S');focusShot=true;afAt=-1;}
  else if(c==='KeyF')setValue('mode',modes[(modes.indexOf(st.mode)+1)%modes.length]);
  else if(c==='KeyV')record();else if(c==='KeyH')hide();else if(c==='KeyL')freeLens();else if(c==='KeyT'){desiredRoll=0;}
  return true;
 }
 window.kh30PhotoKey=keyboard;
 window.addEventListener('keyup',e=>{if(v18PhotoOn){photoKeys.delete(e.code);e.stopImmediatePropagation();}},true);
 window.addEventListener('blur',()=>{photoKeys.clear();drag=null;if(st.recording)stopVideo()});
 window.addEventListener('wheel',e=>{if(!v18PhotoOn||e.ctrlKey||e.metaKey||!e.deltaY||e.target?.closest?.('input[type=range]'))return;
  e.preventDefault();e.stopImmediatePropagation();const t=performance.now();if(t-zoomAt>115){changeStep('zoom',e.deltaY<0?1:-1);zoomAt=t;}
 },{capture:true,passive:false});
 window.addEventListener('pointerdown',e=>{
  if(!v18PhotoOn||e.target!==canvas||e.button!==0&&e.pointerType!=='touch')return;
  e.preventDefault();e.stopImmediatePropagation();if(drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,dist:0};canvas.setPointerCapture(e.pointerId);
 },true);
 window.addEventListener('pointermove',e=>{
  if(!v18PhotoOn||drag?.id!==e.pointerId)return;
  e.preventDefault();e.stopImmediatePropagation();const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.dist+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
  yaw-=dx*.0036*v7Sensitivity;pitch=clamp(pitch-dy*.0032*v7Sensitivity,-1.22,1.15);
 },true);
 for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>{
  if(!v18PhotoOn||drag?.id!==e.pointerId)return;const snap=type==='pointerup'&&drag.dist<5;drag=null;e.stopImmediatePropagation();if(snap&&performance.now()-clickTime>180){clickTime=performance.now();shutter();}
 },true);
 window.kh30Walk=dt=>{
  if(!v18PhotoOn)return walk(dt);
  const left=photoKeys.has('KeyA')||photoKeys.has('ArrowLeft'),right=photoKeys.has('KeyD')||photoKeys.has('ArrowRight'),up=photoKeys.has('ArrowUp'),down=photoKeys.has('ArrowDown');
  if(st.cameraAngle==='free'){
   const r=+right-+left,f=+up-+down;forward.set(Math.cos(yaw)*r-Math.sin(yaw)*f,0,-Math.sin(yaw)*r-Math.cos(yaw)*f);
   if(forward.lengthSq()>0){axis.copy(offset).addScaledVector(forward.normalize(),dt*2.25);if(axis.length()>7)axis.setLength(7);
    if(!kh28Solid(x+axis.x,z+axis.z,kh28WalkGround(x,z)+1.65))offset.copy(axis);}
   keys={};
  }else keys={KeyA:left,KeyD:right,KeyW:up,KeyS:down};
  walk(dt);keys={};
 };
 function measureFocus(){
  forward.set(0,0,-1).applyQuaternion(camera.quaternion);
  let best=Infinity;
  function prox(root,r,h){
   if(!root?.visible)return;const p=root.position,ox=p.x-camera.position.x,oy=p.y+h-camera.position.y,oz=p.z-camera.position.z;
   const d=ox*forward.x+oy*forward.y+oz*forward.z;
   if(d>.35&&d<best&&ox*ox+oy*oy+oz*oz-d*d<r*r)best=d;
  }
  for(const q of folk)if(!q.v8Fallen&&!q.mintReplacement)prox(q.root,.56,1);
  for(const q of mintPeople)if(!q.v8Fallen)prox(q.root,.54,.9);
  for(const q of v13City.traffic)prox(q.model,1.18,.85);
  prox(busLife.model,1.7,1.27);
  // One ray-box pass, not a full list of building colliders at every distance sample.
  const o=camera.position,dx=forward.x,dz=forward.z;
  for(const b of blocks){
   if(b.kh23BusProxy)continue;
   const [u,v,w,h]=b;if(Math.abs(u-o.x)>105+w||Math.abs(v-o.z)>105+h)continue;
   if(Math.abs(dx)<1e-5&&Math.abs(u-o.x)>w||Math.abs(dz)<1e-5&&Math.abs(v-o.z)>h)continue;
   const tx1=Math.abs(dx)<1e-5?-Infinity:(u-w-o.x)/dx,tx2=Math.abs(dx)<1e-5?Infinity:(u+w-o.x)/dx;
   const tz1=Math.abs(dz)<1e-5?-Infinity:(v-h-o.z)/dz,tz2=Math.abs(dz)<1e-5?Infinity:(v+h-o.z)/dz;
   const enter=Math.max(.55,Math.min(tx1,tx2),Math.min(tz1,tz2)),leave=Math.min(Math.max(tx1,tx2),Math.max(tz1,tz2));
   if(enter>=best||enter>105||enter>leave)continue;
   const X=o.x+dx*enter,Z=o.z+dz*enter,Y=o.y+forward.y*enter,gr=groundFor(X,Z),band=b.kh27CameraBand;
   if((band?Y>=band[0]&&Y<=band[1]:Y>=gr&&Y<=gr+4)&&!window.v13SkipBlock?.(b,X,Z))best=enter;
  }
  if(forward.y<.04)for(let i=.75;i<Math.min(105,best);i+=i<18?.67:1.9){
   const X=o.x+dx*i,Z=o.z+dz*i,Y=o.y+forward.y*i;
   if(Y<=groundFor(X,Z)+.06){best=i;break;}
  }
  return best;
 }
 window.kh30ApplyCamera=dt=>{
  if(!v18PhotoOn)return;
  // Derive the view from the normal first-person camera, with no head mesh in frame.
  const dd=+photoKeys.has('KeyE')-+photoKeys.has('KeyQ');desiredRoll=clamp30(desiredRoll+dd*dt*.75,-PI/3,PI/3);roll=lerp30(roll,desiredRoll,13,dt);
  const height=st.cameraAngle==='low'?-.72:st.cameraAngle==='high'?.67:0;currentHeight=lerp30(currentHeight,height,8,dt);
  camera.position.y+=currentHeight;camera.position.add(offset);camera.rotation.z=roll;camera.updateMatrixWorld();
  actualFov=lerp30(actualFov,normalFov(),12,dt);if(Math.abs(camera.fov-actualFov)>.001){camera.fov=actualFov;camera.updateProjectionMatrix();}
  if(st.focusMode!=='Manual'&&(st.focusMode==='AF-C'||focusShot)&&life>=afAt){
   const m=measureFocus();afAt=life+.18;targetFocus=Number.isFinite(m)?Math.min(160,m):120;st.afLocked=Number.isFinite(m);
   if(st.focusMode==='AF-S')focusShot=false;
  }
  focusDistance=lerp30(focusDistance,targetFocus,8,dt);
  if(st.focusMode!=='Manual')st.focus=clamp30(Math.log(Math.max(.7,focusDistance)/.7)/Math.log(160/.7)*100,0,100);
  actualEV=lerp30(actualEV,st.ev,11,dt);post.uniforms.kh30Gain.value=2**actualEV;renderer.toneMappingExposure=2**actualEV;
  post.uniforms.kh30Focus.value=focusDistance;post.uniforms.kh30Filter.value=filterId;
 };
 function saveURL(url,name){const a=document.createElement('a');a.download=name;a.href=url;document.body.append(a);a.click();a.remove();}
 const nameTime=()=>new Date().toISOString().slice(0,19).replace(/[:T]/g,'-');
 function thumb(c){const a=document.createElement('canvas'),r=Math.min(1,400/c.width,300/c.height);a.width=Math.max(1,Math.floor(c.width*r));a.height=Math.max(1,Math.floor(c.height*r));a.getContext('2d').drawImage(c,0,0,a.width,a.height);return a.toDataURL('image/jpeg',.86);}
 function image(c,kind){
  captureURL=c.toDataURL('image/png');st.recent=thumb(c);st.recentType='photo';
  saveURL(captureURL,'Khakata-'+kind+'-'+nameTime()+'.png');window.kh32PlayCue?.('A07',null,1,.28);paint(true);label(kind==='panorama'?'Panorama saved':'Photo saved');
 }
 function pano(){
  const baseFov=camera.fov,basePos=camera.position.clone(),draw=renderer.domElement,w=draw.width,h=draw.height,nearAspect=w/h;
  const hf=60*PI/180,step=40*PI/180,dir=[-step,0,step],slices=[],f=w/(2*Math.tan(hf/2));
  const ow=Math.min(2048,Math.round(2.70*w)),oh=Math.max(80,Math.min(740,Math.round(.67*h))),out=document.createElement('canvas');out.width=ow;out.height=oh;
  const ctx=out.getContext('2d'),t=renderer.getRenderTarget(),shadow=renderer.shadowMap.autoUpdate;
  baseQ.copy(camera.quaternion);
  try{
   renderer.shadowMap.autoUpdate=false;camera.fov=2*Math.atan(Math.tan(hf/2)/nearAspect)*180/PI;camera.updateProjectionMatrix();
   for(const q of dir){
    camera.quaternion.copy(baseQ).multiply(rotQ.setFromAxisAngle(axis.set(0,1,0),-q));camera.updateMatrixWorld();
    renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);
    const c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(draw,0,0);slices.push(c);
   }
   const theta=step+21*PI/180;
   for(let i=0;i<ow;i++){
    const a=(2*(i+.5)/ow-1)*theta,slot=a< -step*.5?0:a>step*.5?2:1,delta=a-dir[slot];
    const cx=Math.round(w/2+f*Math.tan(delta)),take=Math.min(h,Math.round(h*.69/Math.cos(delta)));
    ctx.drawImage(slices[slot],clamp30(cx,0,w-1),(h-take)/2,1,take,i,0,1,oh);
   }
  }finally{
   camera.position.copy(basePos);camera.quaternion.copy(baseQ);camera.fov=baseFov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
   renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);renderer.setRenderTarget(t);renderer.shadowMap.autoUpdate=shadow;
  }
  image(out,'panorama');
 }
 function stopVideo(){if(rec&&rec.state==='recording')rec.stop();st.recording=false;paint(true);}
 function record(){
  if(!v18PhotoOn)return;
  if(st.recording){stopVideo();return;}
  if(rec)return;
  if(typeof MediaRecorder==='undefined'||!HTMLCanvasElement.prototype.captureStream){label('Video recording is unavailable in this browser. Photo and panorama still work.');return;}
  try{
   st.mode='video';const orig=renderer.domElement,ratio=Math.min(1,1280/orig.width,720/orig.height);
   recCanvas=document.createElement('canvas');recCanvas.width=Math.max(2,Math.floor(orig.width*ratio));recCanvas.height=Math.max(2,Math.floor(orig.height*ratio));
   recContext=recCanvas.getContext('2d',{alpha:false});recStream=recCanvas.captureStream(24);
   const type=['video/webm;codecs=vp8','video/webm','video/mp4'].find(x=>MediaRecorder.isTypeSupported?.(x));
   const r=new MediaRecorder(recStream,type?{mimeType:type,videoBitsPerSecond:3000000}:{videoBitsPerSecond:3000000});rec=r;recType=r.mimeType||type||'video/webm';recChunks=[];
   r.ondataavailable=e=>{if(e.data.size)recChunks.push(e.data);};
   r.onstop=()=>{
    try{const b=new Blob(recChunks,{type:recType});if(b.size){if(clipUrl)URL.revokeObjectURL(clipUrl);clipUrl=URL.createObjectURL(b);st.recent=thumb(recCanvas);st.recentType='video';saveURL(clipUrl,'Khakata-video-'+nameTime()+'.'+(recType.includes('mp4')?'mp4':'webm'));label('Video saved · muted scene recording');}else label('No video frames captured');}
    finally{for(const t of recStream?.getTracks()||[])t.stop();rec=recCanvas=recContext=recStream=recChunks=null;st.recording=false;paint(true);}
   };
   r.onerror=()=>{label('Recording stopped: browser encoder error');stopVideo();};
   recStart=performance.now();recFrame=0;r.start(500);st.recording=true;paint(true);
  }catch(e){for(const t of recStream?.getTracks()||[])t.stop();rec=recCanvas=recContext=recStream=null;st.recording=false;label('Unable to start video in this browser');paint(true);}
 }
 window.kh30PhotoFrame=dt=>{
  if(!v18PhotoOn)return;
  const orig=renderer.domElement,now=performance.now(),task=pending;pending='';
  if(task){
   const save=post.uniforms.kh30Gain.value;
   try{
    if(st.flash){post.uniforms.kh30Gain.value=save*1.33;renderer.render(screen,ortho);}
    if(task==='panorama')pano();else image(orig,'photo');
   }catch(e){console.warn('DSLR capture failed',e);label('Capture failed · try again in Low Graphics');}
   finally{if(st.flash){post.uniforms.kh30Gain.value=save;renderer.setRenderTarget(null);renderer.render(screen,ortho);}}
  }
  if(st.recording&&recContext&&now-recFrame>=39){
   recFrame=now;recContext.drawImage(orig,0,0,recCanvas.width,recCanvas.height);if(now-recStart>=60000)stopVideo();
  }
  const isFlash=st.flash&&flashAt>0&&now-flashAt<180;
  v18Photo.classList.toggle('kh30Flashed',isFlash);
  if(!modelError)try{window.kh30ViewModel?.draw(dt,{active:showHands&&st.cameraAngle!=='free',yaw:steady?0:yaw,pitch:steady?0:pitch,walking:steady?0:Math.min(1,kh26Locomotion.speed/3),sprinting:!steady&&kh26Locomotion.sprinting,steady,zoom:st.zoom/4,shutter:shot});}catch(e){modelError=true;console.warn('DSLR hands unavailable',e);}
  shot=lerp30(shot,0,15,dt);paint();
 };
 $('kh27PhotoHUD')?.setAttribute('aria-keyshortcuts','M ;');if($('kh27PhotoHUD'))$('kh27PhotoHUD').title='Photo mode · M';
 window.kh30PhotoState=()=>({...st,active:v18PhotoOn,fov:camera.fov,roll,focusDistance,evScale:post.uniforms.kh30Gain.value,video:rec?.state||null,hasRecent:!!(captureURL||clipUrl)});
})();
// V31 game-only avatar posing and reticle picking. No real weapon simulation.
(()=>{
 const bones=new Map(avatar.nodes.map(n=>[n.name,n])),up=new T.Vector3(0,1,0);
 const b0=new T.Vector3(),b1=new T.Vector3(),point=new T.Vector3(),anchor=new T.Vector3(),direction=new T.Vector3(),
  right=new T.Vector3(),wish=new T.Vector3(),guide=new T.Vector3(),contact=new T.Vector3(),fit=new T.Vector3(),
  p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),oldHand=new T.Vector3();
 const worldQ=new T.Quaternion(),worldP=new T.Quaternion(),targetQ=new T.Quaternion(),parentQ=new T.Quaternion(),turnQ=new T.Quaternion(),rot=new T.Matrix4();
 const playerRay=new T.Raycaster(),mid=new T.Vector2(),snap=new Map();
 let mix=0,oldId=-1,lastPulse=-10,pulseId=-1,gripDist=0,supportDist=0;
 const left=['LeftArm','LeftForeArm','LeftHand'].map(n=>bones.get(n)),rightArm=['RightArm','RightForeArm','RightHand'].map(n=>bones.get(n));
 const sockets=[{strong:[0,-.047,-.028],support:[.039,-.055,.01]},{strong:[0,-.043,-.028],support:[.024,.001,.206]}];
 const sleepH=new T.MeshStandardMaterial({color:0x936044,roughness:.74}),sleeve=new T.MeshStandardMaterial({color:0x67303b,roughness:.87});
 const hands=new T.Group();kh28Held.add(hands);hands.visible=false;
 function pill(x,y,z,a,b,c,m){
  const o=new T.Mesh(new T.SphereGeometry(1,10,7),m);o.position.set(x,y,z);o.scale.set(a,b,c);hands.add(o);return o;
 }
 pill(-.029,-.083,-.052,.038,.094,.043,sleepH).rotation.x=-.6;
 pill(-.035,-.159,-.075,.050,.109,.065,sleeve).rotation.x=-.65;
 for(let i=0;i<3;i++)pill(.016,-.04-i*.022,-.007,.027,.014,.034,sleepH).rotation.y=-.31;
 const supportArt= pill(.047,-.034,.172,.048,.045,.071,sleepH);
 const armArt=pill(.115,-.105,.052,.047,.09,.085,sleeve);armArt.rotation.x=-.47;
 function liftJoint(b,end,t){
  b.getWorldPosition(p0);end.getWorldPosition(p1);p1.sub(p0);p2.copy(t).sub(p0);
  if(p1.lengthSq()<1e-9||p2.lengthSq()<1e-9||!b.parent)return;
  turnQ.setFromUnitVectors(p1.normalize(),p2.normalize());b.parent.getWorldQuaternion(parentQ);
  b.quaternion.premultiply(parentQ.clone().invert().multiply(turnQ).multiply(parentQ));
  b.updateWorldMatrix(false,true);
 }
 function solve(chain,t){
  const [a,b,c]=chain;if(!a||!b||!c)return;
  for(let i=0;i<5;i++){liftJoint(b,c,t);liftJoint(a,c,t);}
 }
 function wrist(chain,goalDir,side,w){
  const [a,b,c]=chain;if(!b||!c)return;
  b.getWorldPosition(p0);c.getWorldPosition(p1);const y=p1.sub(p0).normalize();
  y.lerp(goalDir,.42).normalize();const z=new T.Vector3().crossVectors(y,up).normalize().multiplyScalar(side);
  if(z.lengthSq()<1e-7)return;const x=new T.Vector3().crossVectors(y,z).normalize();
  worldP.setFromRotationMatrix(rot.makeBasis(x,y,z));c.parent.getWorldQuaternion(parentQ);
  worldP.premultiply(parentQ.invert());c.quaternion.slerp(worldP,w);c.updateWorldMatrix(false,true);
 }
 function fingers(side,on){
  for(const d of ['Index','Middle','Ring','Pinky','Thumb'])for(let i=1;i<=3;i++){
   const n=bones.get(side+'Hand'+d+i);if(!n)continue;
   if(!on){if(snap.has(n)){n.quaternion.copy(snap.get(n));snap.delete(n);}continue;}
   if(!snap.has(n))snap.set(n,n.quaternion.clone());
   // Local visual curl of the existing character skeleton, independent of item mechanics.
   const bend=d==='Thumb'?.28:d==='Index'?.24:i===1?.61:.42;
   n.quaternion.copy(snap.get(n)).multiply(turnQ.setFromAxisAngle(axisZ,(side==='Right'?1:-1)*bend*Math.min(1,mix+.40)));
  }
 }
 const axisZ=new T.Vector3(0,0,1);
 window.kh31AimWalk=()=>kh28Allowed()&&kh28Selected!==null&&kh28ActiveAim();
 window.kh31UsePulse=id=>{pulseId=id;lastPulse=life;};
 window.kh31GripState=()=>({mix,gripDist,supportDist});
 window.kh31Grip=(aim,off,dt)=>{
  const id=kh28Selected;
  if(off||id!==0&&id!==1){
   mix=0;oldId=-1;hands.visible=false;fingers('Right',false);fingers('Left',false);return false;
  }
  const d=Math.max(.001,Math.min(.07,dt||.016));if(oldId!==id){mix=0;oldId=id;}
  mix+=(Number(aim)-mix)*(1-Math.exp(-d*15));
  const age=life-lastPulse,recoil=id===pulseId&&age>=0&&age<.20?Math.sin(PI*age/.20):0;
  kh28Held.visible=true;kh28Shapes.forEach((m,i)=>{m.visible=i===id;});
  const useRig=thirdPerson&&avatar.r.visible&&rightArm.every(Boolean)&&left.every(Boolean);
  hands.visible=!useRig;supportArt.visible=!useRig&&(id===1||mix>.24);armArt.visible=supportArt.visible;
  camera.getWorldDirection(guide).normalize();
  if(!useRig){
   fingers('Right',false);fingers('Left',false);
   right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion);
   kh28Held.position.copy(camera.position).addScaledVector(guide,.56-recoil*.025).addScaledVector(right,.23-.126*mix)
    .addScaledVector(up,-.29+.078*mix+Math.sin(life*5)*.003);
   kh28Held.quaternion.copy(camera.quaternion).multiply(kh28HalfTurn);kh28Held.rotateX(recoil*.11);
   return true;
  }
  up.set(0,1,0);
  const directionForward=direction.set(-Math.sin(yaw),0,-Math.cos(yaw)),bodyFwd=b0.set(0,0,1).applyQuaternion(avatar.r.quaternion);
  directionForward.lerp(bodyFwd,1-mix).normalize();
  right.crossVectors(up,directionForward).normalize();
  avatar.r.updateWorldMatrix(true,true);
  rightArm[0].getWorldPosition(anchor);
  anchor.addScaledVector(directionForward,.15+.18*mix-.041*recoil).addScaledVector(right,.026+.079*mix);
  anchor.y-=.33-.24*mix-.15*clamp(pitch,-.62,.66)*mix;
  targetQ.setFromAxisAngle(up,avatar.r.rotation.y);
  targetQ.multiply(worldP.setFromAxisAngle(new T.Vector3(1,0,0),.99));
  point.copy(camera.position).addScaledVector(guide,12);
  wish.copy(point).sub(anchor).normalize();wish.y=clamp(wish.y,-.73,.69);wish.normalize();
  b1.crossVectors(up,wish).normalize();if(b1.lengthSq()<1e-6)b1.copy(right);
  contact.crossVectors(wish,b1).normalize();
  worldQ.setFromRotationMatrix(rot.makeBasis(b1,contact,wish));targetQ.slerp(worldQ,mix);
  targetQ.multiply(worldP.setFromAxisAngle(new T.Vector3(1,0,0),-.10*recoil));
  kh28Held.quaternion.copy(targetQ);
  const s=sockets[id],palm=.064;
  direction.set(0,.23,.97).normalize().applyQuaternion(targetQ);
  oldHand.copy(anchor).addScaledVector(direction,-palm);solve(rightArm,oldHand);
  wrist(rightArm,direction,1,.62+.25*mix);rightArm[2].getWorldPosition(fit);
  kh28Held.position.copy(fit).addScaledVector(direction,palm).sub(contact.fromArray(s.strong).applyQuaternion(targetQ));
  gripDist=fit.distanceTo(oldHand);
  if(id===1||mix>.19){
   contact.fromArray(s.support).applyQuaternion(targetQ).add(kh28Held.position);
   const leftDir=new T.Vector3(-.18,.18,.94).normalize().applyQuaternion(targetQ);
   contact.addScaledVector(leftDir,-.063);
   left[2].getWorldPosition(oldHand);contact.lerp(oldHand,1-Math.max(mix,id===1?.64:0));solve(left,contact);
   wrist(left,leftDir,-1,.65+.19*mix);left[2].getWorldPosition(fit);supportDist=contact.distanceTo(fit);
  }else supportDist=0;
  fingers('Right',true);fingers('Left',id===1||mix>.19);
  avatar.r.updateWorldMatrix(true,true);return true;
 };
 // The UI reticle uses the same center ray as hit selection. Vertical game
 // target capsules keep hits consistent across different animated poses.
 window.kh31ReticleTarget=(ray,origin,targets,item)=>{
  const low=new T.Vector3(),high=new T.Vector3(),onRay=new T.Vector3(),onAxis=new T.Vector3();
  let found=null,best=Infinity;
  for(const {q,p} of targets){
   if(Math.hypot(p.x-x,p.z-z)>item.r)continue;
   const base=p.y-q.h,melee=kh28Selected===2||kh28Selected===3,r=q.human?(melee?.61:.39):q.r+(melee?.36:0);
   low.set(p.x,base+(q.human?.30:.14),p.z);high.set(p.x,base+(q.human?1.47:q.h+.13),p.z);
   const sep=ray.distanceSqToSegment(low,high,onRay,onAxis),along=b0.copy(onRay).sub(ray.origin).dot(ray.direction);
   if(sep>r*r||along<.08||along>=best||!kh28Cover(ray.origin,onAxis)||!kh28Cover(origin,onAxis))continue;
   found={q,p:onAxis.clone()};best=along;
  }
  return found;
 };
})();
// Paan Tapri gear, shared refills, contextual pickup, and the game HUD.
const kh32Caps=[100,150];
let kh32SupplyNext=-1,kh32HandsNext=-1,kh32HandAt=-10,kh32HP=100,kh32PrevAir=false,kh32Peak=0,kh32HpAt=-20;
const kh33PaanShops=marketUpdate.shops.filter(s=>s.open&&s.label.includes('पान')).flatMap(shop=>{
 const su=Math.sin(shop.a),cv=Math.cos(shop.a),choices=[];
 for(const d of [1.40,1.65,1.95,2.25,2.60,2.95,3.30]){
  for(const lateral of [0,-.50,.50,-.84,.84]){
   const u=shop.x+su*d+cv*lateral,v=shop.z+cv*d-su*lateral;
   if(clearAt(u,v,.33,null)&&Math.abs(groundFor(u,v)-groundFor(shop.x,shop.z))<.45)
    choices.push({u,v,shop,score:d+.55*Math.abs(lateral)+(roadNear(u,v,.12)?1.1:0)});
  }
 }
 choices.sort((a,b)=>a.score-b.score);return choices.slice(0,1);
});
kh33PaanShops.forEach(({u,v,shop},i)=>destination('Paan Tapri Shop '+(i+1)+' · Gear & Ammo',u,v,shop.a,-.11));
function kh32SupplyNear(){
 if(!kh28Allowed())return null;
 return kh33PaanShops.find(({u,v,shop})=>Math.hypot(x-u,z-v)<2.25&&(x-shop.x)*Math.sin(shop.a)+(z-shop.z)*Math.cos(shop.a)>.68)||null;
}
const kh36StarterNeeded=id=>!kh28Bag.has(id)&&!kh29Found.has(id)&&!kh29Stash.has(id)&&!kh29Drops.has(id);
const kh36SchoolHint='Backpack first: find it in the open classroom at Seth Bansidhar Vidyalaya. Open the map and choose School.';
function kh36TapriCollect(){
 if(!kh32SupplyNear())return false;
 if(!kh29HasBag){message(kh36SchoolHint);return true;}
 const needed=[0,1].filter(kh36StarterNeeded);
 if(needed.length){
  for(const id of needed){kh28Bag.set(id,kh28Gear[id].a);kh29Found.add(id);kh29PickSlot(id);}
  if(kh28Selected===null)kh29Select(needed[0]);
  kh29Save();villageSounds.menuCue('select');message('Gear collected · come back to the Paan Tapri for ammo');return true;
 }
 const id=kh28Selected;
 if((id!==0&&id!==1)||!kh28Bag.has(id)){message('Equip your pistol or rifle to refill its ammo');return true;}
 if(kh28Bag.get(id)>=kh32Caps[id]){message(kh28Gear[id].n+' ammo is full');return true;}
 if(life<kh32SupplyNext){message('Paan Tapri restocks in '+Math.ceil(kh32SupplyNext-life)+' s');return true;}
 kh28Bag.set(id,kh32Caps[id]);kh32SupplyNext=life+18;kh29Save();villageSounds.menuCue('select');
 message('Paan Tapri · '+kh28Gear[id].n+' refilled to '+kh32Caps[id]);return true;
}
const kh32OriginalCollect=kh28Collect;
kh28Collect=()=>kh36TapriCollect()||kh32OriginalCollect();
function kh36PickupAction(){
 if(!kh28Allowed())return null;
 if(kh32SupplyNear()){
  if(!kh29HasBag)return {label:'Backpack first',tip:'Find it in the School classroom'};
  if([0,1].some(kh36StarterNeeded))return {label:'Collect gear',tip:'Paan Tapri'};
  return {label:'Collect ammo',tip:''};
 }
 if(kh29SchoolNear())return {label:'Pick up backpack',tip:''};
 const drop=kh29ClosestDrop();
 if(drop)return {label:'Pick up '+kh28Gear[drop.id].n,tip:''};
 if(kh28Find())return kh29HasBag?{label:'Collect item',tip:''}:{label:'Backpack first',tip:'Find it in the School classroom'};
 return null;
}
const kh36Prompt=kh29Button('',()=>kh28Collect(),'kh34AmmoPrompt kh36PickupPrompt');
kh36Prompt.hidden=true;
const kh36PromptCopy=kh29El('div','kh36PromptCopy'),kh36Label=kh29El('span'),kh36Tip=kh29El('small');
kh36PromptCopy.append(kh36Label,kh36Tip);
kh36Prompt.append(kh29El('kbd','','X'),kh36PromptCopy);
kh36Prompt.addEventListener('pointerdown',e=>e.stopPropagation());
document.body.append(kh36Prompt);
window.kh36PickupAction=kh36PickupAction;
const kh32PriorStatus=window.kh28CombatStatus;
window.kh28CombatStatus=()=>{const s=kh32PriorStatus(),pick=kh36PickupAction();return {...s,near:!!pick,pickLabel:pick?.label,pickHint:pick?.tip,hands:kh28Allowed()&&kh28Selected===null};};
const kh32Vitals=kh29El('div','kh32Vitals');kh32Vitals.id='kh32Vitals';
function kh32MakeMeter(key,label){
 const row=kh29El('div','kh32Meter'),name=kh29El('span','',label),meter=document.createElement('progress'),output=kh29El('output','','100');
 meter.id='kh32'+key;meter.max=100;meter.value=100;meter.setAttribute('aria-label',label);output.id=meter.id+'Text';row.append(name,meter,output);kh32Vitals.append(row);return {meter,output};
}
const kh32Endurance=kh32MakeMeter('Stamina','Stamina'),kh32Health=kh32MakeMeter('HP','HP');
kh29Main.append(kh32Vitals);
const kh32Quick=kh29El('div','kh32Quick');
const kh32Throw=kh29Button('',()=>{
 const items=[4,5,6].filter(id=>kh28Bag.has(id));if(items.length)kh29Select(items[(items.indexOf(kh28Selected)+1)%items.length]);
});
const kh32Med=kh29Button('',()=>{});kh32Med.disabled=true;kh32Med.title='No medkit equipped';kh32Med.setAttribute('aria-label','No medkit equipped');kh32Med.innerHTML=kh29SVG('<rect x="6" y="10" width="12" height="10" rx="2"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>')+'<span>Medkit</span>';
kh32Quick.append(kh32Throw,kh32Med);kh29Main.append(kh32Quick);
let kh32QuickSig='';
function kh32MeterVal(widget,n){
 const v=Math.max(0,Math.min(100,Math.round(n)));
 if(widget.meter.value!==v)widget.meter.value=v;
 if(widget.output.textContent!==String(v))widget.output.textContent=String(v);
}
function kh32VItalStep(dt){
 if(!window.ready)return;
 const air=!!kh26Locomotion.air,isWalking=!flight&&!inside&&!mounted&&!controlled&&!v18PhotoOn;
 if(isWalking&&air){const h=kh28WalkGround(x,z)+kh26Locomotion.height;kh32Peak=kh32PrevAir?Math.max(h,kh32Peak):h;}
 if(isWalking&&kh32PrevAir&&!air){
  const delta=kh32Peak-kh28WalkGround(x,z);
  if(delta>=2.2&&delta<45){kh32HP=Math.max(1,kh32HP-Math.min(35,(delta-1.25)*7));kh32HpAt=life;}
 }
 kh32PrevAir=isWalking&&air;
 if(!air&&life-kh32HpAt>5&&kh32HP<100)kh32HP=Math.min(100,kh32HP+dt*8);
}
tick(kh32VItalStep);
function kh32HUD(){
 const pick=kh36PickupAction(),show=!!pick&&!kh29Overlay&&kh26LifeMenu.hidden&&!document.body.classList.contains('clean');
 if(kh36Prompt.hidden===show)kh36Prompt.hidden=!show;
 if(show&&(kh36Label.textContent!==pick.label||kh36Tip.textContent!==pick.tip)){
  kh36Label.textContent=pick.label;kh36Tip.textContent=pick.tip;
  kh36Tip.hidden=!pick.tip;kh36Prompt.setAttribute('aria-label',pick.label+' (X)'+(pick.tip?' · '+pick.tip:''));
 }
 const walk=kh28Allowed(),s=window.kh26PlayerTest?.state?.();
 kh32Vitals.hidden=!walk;kh32Quick.hidden=!walk;
 kh32MeterVal(kh32Endurance,s?.staminaOn?s.stamina:100);kh32Endurance.meter.title=s?.staminaOn?'Sprint stamina':'Stamina limit is off in Settings';
 kh32MeterVal(kh32Health,kh32HP);
 const ids=[4,5,6].filter(id=>kh28Bag.has(id)),id=ids.includes(kh28Selected)?kh28Selected:ids[0],n=kh28Bag.get(id)||0;
 const sig=String(id)+':'+n+':'+kh28Selected;
 if(kh32QuickSig!==sig){
  kh32QuickSig=sig;kh32Throw.disabled=id===undefined;kh32Throw.classList.toggle('active',id!==undefined&&id===kh28Selected);
  const text=id===undefined?'Throwable':kh28Gear[id].n+' ×'+n;
  kh32Throw.innerHTML=kh29SVG(kh29Icons[id??4])+'<span>'+text+'</span>';kh32Throw.setAttribute('aria-label',text);kh32Throw.title=text;
 }
}
const kh32Frame=window.kh28CombatFrame;
window.kh28CombatFrame=(dt)=>{kh32Frame(dt);kh32HUD();
 const f=window.kh32HandSwing?.()||0;
 if(f>.06&&thirdPerson&&avatar.r.visible&&kh28Selected===null&&kh28Allowed()){
  const hand=avatar.r.localToWorld(new T.Vector3(-.19,1.26+.03*f,.22+.31*f));v12Reach(avatar,['RightArm','RightForeArm','RightHand'],hand);
 }
};
function kh32HandUse(){
 if(!kh28Allowed()||kh28Selected!==null||!kh28ActiveAim()||life<kh32HandsNext)return false;
 kh32HandsNext=life+.60;kh32HandAt=life;
 camera.updateMatrixWorld();kh28AimRay.setFromCamera(kh28MID,camera);
 const start=new T.Vector3(x,kh28WalkGround(x,z)+1.19,z);
 const all=kh28Targets().map(q=>({q,p:new T.Vector3(q.root.position.x,Math.max(groundFor(q.root.position.x,q.root.position.z),q.root.position.y)+q.h,q.root.position.z)}));
 const hit=window.kh31ReticleTarget?.(kh28AimRay.ray,start,all,{r:2.12});
 if(hit){kh28Damage(hit.q,20,hit.p);kh28Tone(2);}
 return true;
}
window.kh32HandSwing=()=>{
 const d=life-kh32HandAt;return d>=0&&d<.35?Math.sin(Math.PI*d/.35):0;
};
const kh32OldCombatTouch=window.kh28CombatTouch;
window.kh28CombatTouch=action=>{
 if(kh28Allowed()&&kh28Selected===null){
  if(action==='aim'){kh28AimLock=!kh28AimLock;return true;}
  if(action==='fire')return kh32HandUse();
 }
 return kh32OldCombatTouch(action);
};
const kh32OldUse=kh28Use;
kh28Use=()=>kh28Selected===null?kh32HandUse():kh32OldUse();
window.kh32SupplyState=()=>({shops:kh33PaanShops.map(({u,v,shop})=>({label:shop.label,lane:shop.idx,spot:[u,v]})),next:kh32SupplyNext,hp:kh32HP,stamina:window.kh26PlayerTest?.state?.().stamina,near:!!kh32SupplyNear(),pick:kh36PickupAction()});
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
 window.addEventListener('pointerdown',warm,{once:true,passive:true});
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
// Bounded rickshaw exhaust and original in-game engine loop.
(()=>{
 const N=42,xyz=new Float32Array(N*3),alpha=new Float32Array(N),diam=new Float32Array(N),g=new T.BufferGeometry();
 const pa=new T.BufferAttribute(xyz,3),aa=new T.BufferAttribute(alpha,1),da=new T.BufferAttribute(diam,1);
 for(const a of [pa,aa,da])a.setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',pa);g.setAttribute('wispAlpha',aa);g.setAttribute('wispSize',da);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{pixels:{value:720}},vertexShader:`attribute float wispAlpha,wispSize; varying float opacityV; uniform float pixels; void main(){vec4 mv=modelViewMatrix*vec4(position,1.); opacityV=wispAlpha; gl_PointSize=clamp(wispSize*pixels/max(1.,-mv.z),1.,58.);gl_Position=projectionMatrix*mv;}`,fragmentShader:`varying float opacityV;void main(){vec2 p=gl_PointCoord*2.-1.;float r=length(p);float f=(1.-smoothstep(.10,1.,r))*(.94+.06*cos(p.x*17.+p.y*13.));gl_FragColor=vec4(.59,.60,.60,opacityV*f);}`});
 const smoke=new T.Points(g,mat);smoke.name='kh36-auto-exhaust-wisps';smoke.frustumCulled=false;smoke.visible=false;street.add(smoke);
 const dots=Array.from({length:N},()=>({age:3})),next=new WeakMap();let at=0,voice=null,cacheCtx,buffer,nearest=null,audioRate=0;
 const tail=new T.Vector3(),screen=new T.Vector2(),cl=T.MathUtils.clamp;
 const autos=[{f:autoLife,model:autoLifeModel},...parkedAutoFleet];
 const modal=()=>inside||flight||mapOpen||settings.open||window.kh29LoadoutOpen?.();
 function nearbyAutos(){
  const me=controlled?.vehicle?.f,near=[];
  if(!modal())for(const a of autos){const f=a.f;if(!a.model.visible||!(f===autoLife||f.active||f===me))continue;const dist=Math.hypot(f.u-x,f.v-z);if(dist<33||f===me)near.push({a,d:f===me?-1:dist});}
  near.sort((a,b)=>a.d-b.d);nearest=near[0]||null;return near.slice(0,2);
 }
 function add(a){const {f,model}=a;model.updateWorldMatrix(true,false);tail.set(.31,.255,-1.29);model.localToWorld(tail);
  const q=dots[at++%N],speed=cl(Math.abs(f.speed||0),0,12),s=Math.sin(f.heading),c=Math.cos(f.heading);
  Object.assign(q,{x:tail.x,y:tail.y,z:tail.z,dx:-s*(.17+speed*.071)+c*(Math.random()-.5)*.21,dy:.13+Math.random()*.13,dz:-c*(.17+speed*.071)-s*(Math.random()-.5)*.21,age:0,ttl:.63+Math.random()*.37,scale:.095+Math.random()*.038});
 }
 function makeLoop(ctx){
  const sample=ctx.sampleRate,size=Math.floor(sample/2),b=ctx.createBuffer(1,size,sample),p=b.getChannelData(0);let seed=9217;
  for(let i=0;i<size;i++){const iTime=i/size,k=12*iTime,z=k%1,cycle=Math.floor(k);seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1,thud=Math.exp(-z*8)*Math.sin(z*8.8),chop=Math.exp(-z*13)*Math.sin(z*32.2),alternating=cycle%2===0?1:.68,buzz=Math.sin(2*Math.PI*(36*iTime))*.10+Math.sin(2*Math.PI*(60*iTime))*.06;p[i]=.60*alternating*thud+.26*chop+.23*buzz+.095*n*Math.exp(-z*4);}
  const blend=Math.min(64,size/8);for(let i=0;i<blend;i++){const f=i/blend;p[size-blend+i]=p[size-blend+i]*(1-f)+p[0]*f;}return b;
 }
 function quiet(){if(!voice)return;const v=voice;voice=null;audioRate=0;const t=v.ctx.currentTime;v.g.gain.cancelScheduledValues(t);v.g.gain.setTargetAtTime(.0001,t,.065);try{v.os.stop(t+.24);}catch{}}
 function sound(entry){
  if(!entry||entry.d>24||!villageSounds.audible||document.hidden||modal()){quiet();return;}
  const f=entry.a.f,local=entry.d<0,speed=cl(Math.abs(f.speed||0),0,12),load=local&&!controlled?.vehicle?.passenger&&!!(keys.KeyW||keys.KeyS);
  if(!voice){const ctx=villageSounds.wake();if(!ctx||ctx.state!=='running'||!villageSounds.bus)return;
   if(cacheCtx!==ctx){cacheCtx=ctx;buffer=makeLoop(ctx);}const os=ctx.createBufferSource(),lp=ctx.createBiquadFilter(),g=ctx.createGain(),pan=ctx.createStereoPanner?.();os.buffer=buffer;os.loop=true;lp.type='lowpass';lp.Q.value=.72;g.gain.value=.0001;os.connect(lp).connect(g);if(pan)g.connect(pan).connect(villageSounds.bus);else g.connect(villageSounds.bus);os.onended=()=>{os.disconnect();lp.disconnect();g.disconnect();pan?.disconnect();};os.start();voice={ctx,os,lp,g,pan};
  }
  const {ctx,os,lp,g,pan}=voice,t=ctx.currentTime;
  audioRate=.78+speed*.078+(load?.18:0)+.023*Math.sin(life*5.5);
  os.playbackRate.setTargetAtTime(audioRate,t,.10);lp.frequency.setTargetAtTime(330+speed*36+(load?170:0),t,.13);
  const atten=local?1:Math.pow(cl(1-entry.d/25,0,1),1.55)*.48;
  g.gain.setTargetAtTime((.060+speed*.006+(load?.015:0))*atten*(local&&controlled?.vehicle?.passenger ? .78 : 1),t,.15);
  pan?.pan.setTargetAtTime(local?0:v10AudioPan(f.u,f.v),t,.13);
 }
 function step(dt){
  const shown=nearbyAutos();sound(nearest);dt=cl(dt,0,.05);
  for(const {a,d} of shown){if(d>=30||life<(next.get(a.f)||0))continue;const speed=cl(Math.abs(a.f.speed||0),0,12);next.set(a.f,life+(.32-speed*.010)*(d>19?1.55:1));add(a);}
  let n=0;for(let i=0;i<N;i++){const q=dots[i];q.age+=dt;if(!q.ttl||q.age>=q.ttl){alpha[i]=0;diam[i]=0;continue;}const k=q.age/q.ttl;n++;pa.setXYZ(i,q.x+q.dx*q.age,q.y+q.dy*q.age,q.z+q.dz*q.age);alpha[i]=.22*(1-k)*(1-Math.exp(-25*(q.age+.025)));diam[i]=q.scale*(1+k*2.35);}
  smoke.visible=n>0&&!modal();if(n){renderer.getDrawingBufferSize(screen);mat.uniforms.pixels.value=screen.y*.76;}
  if(n||smoke.userData.n){pa.needsUpdate=aa.needsUpdate=da.needsUpdate=true;}smoke.userData.n=n;
 }
 tick(step);
 const old=window.kh27VehicleSoundTick;window.kh27VehicleSoundTick=()=>{old?.();if(modal()){quiet();smoke.visible=false;}};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet();});
 window.kh36AutoState=()=>({wisps:smoke.userData.n||0,sound:!!voice,rate:audioRate,range:nearest?.d??null});
})();
// Eagle View covers much more terrain than the ground camera. Keep its render buffer
// separate and bounded; the HUD and ground-quality setting remain full-resolution.
const kh21Aerial=target();
kh21Aerial.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
const kh21Pixels=new T.Vector2();
function kh21FlightTarget(){
 if(!flight)return frame;
 const ratio=Math.min(.72,Math.sqrt(540000/(frame.width*frame.height)));
 const w=Math.max(2,Math.round(frame.width*ratio)),h=Math.max(2,Math.round(frame.height*ratio));
 if(kh21Aerial.width!==w||kh21Aerial.height!==h)kh21Aerial.setSize(w,h);
 return kh21Aerial;
}
// One owner of the animation frame. A failed optional pass may not kill the
// frame chain or leave renderer state attached to the wrong framebuffer.
const kh25DisabledPasses=new Set();
let kh25FrameID=0,kh25Errors=0,kh25NextMirror=0,kh25NextMeter=0,kh25LightGraphics=false,kh25ContextFreeze=false,kh25SavedFreeze=false;
function kh25Optional(feature,action){
 if(kh25DisabledPasses.has(feature))return;
 try{action();}
 catch(error){
  kh25DisabledPasses.add(feature);
  console.warn('Khakata skipped optional work:',typeof feature==='string'?feature:feature.name||'scene callback',error);
 }
}
function kh25UseLighterGraphics(){
 kh25LightGraphics=true;atmosphere.mirror.value=null;kh20Quality(2);
}
function kh25Schedule(){
 if(!kh25FrameID&&!window.freeze&&!kh25ContextFreeze)kh25FrameID=requestAnimationFrame(kh25Frame);
}
function kh25Frame(now){
 kh25FrameID=0;if(window.freeze||kh25ContextFreeze)return;
 try{draw(now);kh25Errors=0;}
 catch(error){
  if(gl.isContextLost()){window.kh25GraphicsLost();return;}
  console.warn('Khakata frame recovery',error);kh25Errors++;
  if(kh25Errors===1){
   try{renderer.resetState();renderer.setRenderTarget(null);kh25UseLighterGraphics();last=now;}
   catch(recoveryError){console.warn('Khakata recovery setup failed',recoveryError);}
  }else if(kh25Errors>=3){
   window.freeze=true;window.kh24ShowError?.('The graphics frame could not recover. Try Low Graphics.');
  }
 }finally{kh25Schedule();}
}
window.kh25GraphicsLost=()=>{
 if(kh25ContextFreeze)return;
 kh25SavedFreeze=!!window.freeze;kh25ContextFreeze=true;keys={};
 if(kh25FrameID){cancelAnimationFrame(kh25FrameID);kh25FrameID=0;}
 if(!document.querySelector('.kh20RuntimeError')){
  const status=document.createElement('div');status.id='kh25Recovering';status.className='kh20RuntimeError';status.setAttribute('role','status');
  const line=document.createElement('span');line.textContent='Graphics paused. Waiting for the browser to recover…';
  const low=document.createElement('button');low.textContent='Open Low Graphics';low.onclick=()=>{const u=new URL(location.href);u.searchParams.set('graphics','low');location.assign(u.href);};
  status.append(line,low);document.body.append(status);
 }
};
window.kh25GraphicsRestored=()=>{
 if(!kh25ContextFreeze||gl.isContextLost())return;
 try{
  renderer.setRenderTarget(null);kh25UseLighterGraphics();
  kh25NextMirror=kh25NextMeter=0;kh25Errors=0;last=performance.now();
  kh25ContextFreeze=false;window.freeze=kh25SavedFreeze;
  document.getElementById('kh25Recovering')?.remove();kh25Schedule();
 }catch(error){
  console.warn('Khakata graphics restore failed',error);
  document.querySelector('#kh25Recovering span')?.replaceChildren('Graphics could not resume. Open Low Graphics to keep playing.');
 }
};
function draw(now){if(window.kh29LoadoutOpen?.()){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();last=now;return;}if(settings.open){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();v12MusicTick(0);v10StopAudio();v11Stop();last=now;return}if(mapOpen){window.kh28CombatFrame?.(0);window.kh27SeatClose?.();window.kh27VehicleSoundTick?.();v12MusicTick(0);v10StopAudio();v11Stop();window.silenceFalls?.();if(typeof stopVendorVoice==='function')stopVendorVoice();if(typeof truckAudio!=='undefined')for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);last=now;return}
 // Let the HUD paint on the preserved ground frame before any cold aerial shader work.
 if(kh21PaintBeforeLift&&!window.freeze){kh21PaintBeforeLift=false;last=now;return;}
 let dt=Math.max(0,Math.min((now-last)*.001,.125));last=now;
if(inside){window.kh28CombatFrame?.(0);window.kh27VehicleSoundTick?.();v12MusicTick(dt);v10StopAudio();v11Stop();v7Weather(dt);window.silenceFalls?.();stopVendorVoice();for(let a of truckAudio)if(a)a.level.gain.setTargetAtTime(0,a.ctx.currentTime,.08);if($('photos').hidden)houseFrame(dt);return}
$('enterHouse').hidden=!atHouse();life+=dt;v7Weather(dt);for(let fn of updates)kh25Optional(fn,()=>fn(dt));v7Traffic(dt);v8FallTick(dt);v8Yield(dt);window.kh27ResolveVehicleContact?.();let oldX=x,oldZ=z;(window.kh30Walk||walk)(dt);v8Impact(oldX,oldZ,dt);v7Park();updateTrafficDrivers(dt);v9Tick(dt);v18CattleSafety();v18CartTick(dt);v10Tick(dt,oldX,oldZ);v11HorseTick(dt);v11Environment(dt,oldX,oldZ);v13Update(dt);v12MusicTick(dt);try{playerCamera(dt);contacts19()}catch(e){if(!window.khCameraError)console.error("Camera fallback",e);window.khCameraError=String(e);avatar.r.visible=thirdPerson&&!flight;headBone.scale.copy(headScale);if(mounted)mounted.model.visible=true;if(thirdPerson&&!flight)vehicleCamera(ridgeHeight(x,z),4.8,2.65);}window.kh30ApplyCamera?.(dt);v18Inspect();v12PlayerProps(avatar,dt);if(frames%5===0)radarDraw();if(!mounted)rideStart=life;document.getElementById('tips').style.opacity=mounted&&life-rideStart>4?'0':'';pumpTick();visitTick(dt);if(controlled)$('ring').hidden=true;crowdTick(dt);updateFullNPCs(dt);v8FallVisual(dt);kh25Optional('player loadout',()=>window.kh28CombatFrame?.(dt));v8GrassRefresh();if(!mapOpen&&frames%3===0)dirty=true
 if(!mode&&frames>12){
 slow=dt>.041?slow+1:Math.max(0,slow-1);fast=dt<.018?fast+1:0
 if(slow>25&&scale>.61){scale=Math.max(.6,scale*.82);slow=0;resize()}
 if(fast>200&&scale<1){scale=Math.min(1,scale+.07);fast=0;resize()}
 }
 exposure.value+=(goal-exposure.value)*(1-Math.exp(-dt*1.45));time.value=life;atmosphere.t.value=life
 const dew=atmosphere.rainRoad.value;
 if(!kh23Safe&&!kh25LightGraphics&&dew>.01&&!flight&&now>=kh25NextMirror&&(dirty||!mirrorPose.equals(camera.matrixWorld))){
  kh25NextMirror=now+138;
  kh25Optional('road reflection',()=>{
   dirty=false;mirrorPose.copy(camera.matrixWorld);
   reverse.projectionMatrix.copy(camera.projectionMatrix);reverse.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
   reverse.matrixWorld.multiplyMatrices(flip,camera.matrixWorld).multiply(horizontal).decompose(reverse.position,reverse.quaternion,reverse.scale);
   const shadowUpdate=renderer.shadowMap.autoUpdate,prior=wet.map(a=>a.visible);
   try{
    for(const a of wet)a.visible=false;
    atmosphere.mirror.value=null;renderer.shadowMap.autoUpdate=false;
    renderer.setRenderTarget(reflection);renderer.render(street,reverse);
    atmosphere.mirror.value=reflection.texture;
   }finally{
    wet.forEach((a,i)=>{a.visible=prior[i];});renderer.shadowMap.autoUpdate=shadowUpdate;
    renderer.setRenderTarget(null);
   }
  });
 }
 if(mounted&&!thirdPerson&&life-rearTime>((kh23Safe||kh25LightGraphics) ? .38 : .24)){
  rearTime=life;
  kh25Optional('rear mirror',()=>{
   rearCam.position.copy(camera.position);rearCam.rotation.set(-.04,yaw+PI,0,'YXZ');
   const shadowUpdate=renderer.shadowMap.autoUpdate;
   try{renderer.shadowMap.autoUpdate=false;renderer.setRenderTarget(rearRT);renderer.render(street,rearCam);}
   finally{renderer.shadowMap.autoUpdate=shadowUpdate;renderer.setRenderTarget(null);}
  });
 }
 let nearPlane=flight?Math.max(.5,camera.position.y*.025):.045;if(camera.near!==nearPlane){camera.near=nearPlane;camera.updateProjectionMatrix();}post.uniforms.nearPlane.value=nearPlane;
 const target=kh21FlightTarget();
 post.uniforms.pic.value=target.texture;post.uniforms.depthMap.value=target.depthTexture;
 post.uniforms.pix.value=flight?kh21Pixels.set(target.width,target.height):atmosphere.screenSize.value;
 renderer.setRenderTarget(target);renderer.render(street,camera);if(mounted&&!thirdPerson&&!avatar.r.visible)showBars()
 // Avoid synchronizing the GPU while the wet-road pass is active.
 if(hdr&&!kh25LightGraphics&&!flight&&dew<=.01&&frames>=36&&now>=kh25NextMeter){
  kh25NextMeter=now+1500;
  kh25Optional('exposure readback',()=>{
   measuring.value=true;
   try{
    renderer.setRenderTarget(meter);renderer.render(screen,ortho);renderer.readRenderTargetPixels(meter,0,0,1,1,out);
    goal=clamp(.116/Math.max(.01,(out[0]/255)**2),.73,1.29);
   }finally{measuring.value=false;renderer.setRenderTarget(null);}
  });
 }
 renderer.setRenderTarget(null);renderer.render(screen,ortho);
 kh25Optional('DSLR photo overlay',()=>window.kh30PhotoFrame?.(dt));
 badgeTick();frames++;
}
window.review={get tractors(){return tractorStatus()},tractorStep(seconds){for(let i=0;i<Math.ceil(seconds/.1);i++)tractorsStep(.1,true);return tractorStatus()},get market(){return marketUpdate},get power(){return villagePower},get traffic(){let b=villageTraffic.bus,v=villageTraffic.vendor;const info=f=>({position:[f.u,f.v],heading:f.heading,progress:f.i,routeLength:f.route.length,stops:f.data.stops.length,stopped:f.wait,stop:f.stop,visited:f.visited,laps:f.laps,speed:f.speed,signs:f.signs});return {bus:info(b),vendor:info(v),stall:villageTraffic.stall,audio:v.audio()}},trafficStep(seconds){for(let i=0;i<Math.ceil(seconds*8);i++){life+=.125;villageTraffic.bus.testStep(.125);villageTraffic.vendor.testStep(.125)}},get vehicleAssets(){return {autos:autoModels.map(n=>({position:n.position.toArray(),model:n.userData.vehicleAsset})),bikes:rides.filter(n=>!n.scoot&&n.model.userData.vehicleAsset).map(n=>({name:n.name,position:n.model.position.toArray(),model:n.model.userData.vehicleAsset,visible:n.model.visible})),panipuri:paniInfo}},get lifeNPC(){return mintPeople.map(n=>({name:n.name,id:n.id,pos:n.root.position.toArray(),route:n.route?.targets.length,target:n.route?.targets[n.route.index]?.kind,visited:n.route?.visited,waiting:n.route?.wait,phase:n.gait,walking:n.route?.moving,fail:n.route?.failures}))},get homes(){return houseDoors},get homeApproach(){return homes.map(h=>{let id=snap(h.point);return {house:[h.x,h.z],wanted:h.point,actual:id>=0?coords(id):null,distance:id>=0?Math.hypot(coords(id)[0]-h.point[0],coords(id)[1]-h.point[1]):null}})},get roadway(){return roadWorkInfo},npcStep(seconds){for(let i=0;i<Math.ceil(seconds*20);i++){life+=.05;lifeWalkTick(.05)}},npcAt(i){let n=mintPeople[i];x=n.root.position.x+Math.sin(n.root.rotation.y)*3.2;z=n.root.position.z+Math.cos(n.root.rotation.y)*3.2;yaw=n.root.rotation.y;pitch=-.12;sway=0},get mint(){return mintInstances.map(n=>({id:n.id,name:n.name,pos:n.root.position.toArray(),angle:n.angle,height:n.height,foot:n.foot,visible:n.model.visible,triangles:n.model.geometry.index.count/3,prop:n.prop}))},mintView(i,dist=2.5){const n=mintInstances[i],a=n.root.rotation.y;x=n.root.position.x+Math.sin(a)*dist;z=n.root.position.z+Math.cos(a)*dist;yaw=a;pitch=Math.atan2(n.height*.54-1.65,dist);sway=0},get nearbyMint(){return nearestPerson()?.name},get cattle(){return [...companions.values()].filter(a=>a.realistic).map(a=>({name:a.name,position:a.root.position.toArray(),heading:a.root.rotation.y,visible:a.realistic.model.visible,triangles:a.realistic.model.geometry.index.count/3,feed:a.fed,phase:a.phase}))},get room(){return [inside,px,pz]},toggleMap,get keys(){return keys},hillRoad,sites,outskirts,ridgeHeight,clearAt,blocks,stops,travel,get control(){return controlled?.name},get active(){return valOf(nearestAct()?.label)},get voice(){return [!!speechBuffer,!!speaker,spoken]},visitTick,get visit(){return visit},get hour(){return hour},get crowd(){return folk.map(n=>[n.name,n.root.position.x,n.root.position.z])},get ride(){return [mounted?.name,velocity,rides.map(b=>[b.x,b.z,b.model.visible])]},walk,draw,camera,get state(){return [x,z,yaw,pitch,goal,frames,out[0]]},pose(u,v,w,h){x=center(v)+u;z=v;yaw=w;pitch=h;sway=0},move(code,n){keys[code]=true;for(let i=0;i<n;i++){life+=1/60;walk(1/60);crowdTick(1/60)};keys[code]=false}}

window.KHMobile.install({getKeys:()=>keys,look:(dx,dy)=>{yaw-=dx*.035*v7Sensitivity;pitch=clamp(pitch-dy*.025*v7Sensitivity,flight?-PI/2:-1.37,flight?.42:1.45)},blocked:()=>settings.open||mapOpen||!v12Panel.hidden||window.kh28WheelOpen?.()||document.body.classList.contains('kh26TakingPhoto'),flight:()=>flight,vehicle:()=>!!mounted||!!controlled&&!flight,enabled:()=>!document.body.classList.contains('kh21PadOff')});
window.kh20InstallMenu?.(settings,{cue:villageSounds.menuCue,renderSize:()=>[frame.width,frame.height]});
await kh20Phase(98,'Opening the road','Drawing the first playable frame.');
radarDraw();
const requestedFreeze=!!window.freeze;window.freeze=true;
draw(performance.now());
if(kh34Recovering)return;
const kh34FirstError=gl.getError();
if(kh34FirstError===gl.OUT_OF_MEMORY||kh34FirstError===gl.INVALID_FRAMEBUFFER_OPERATION){
 if(kh34RetryBoot('The first graphics frame could not be allocated.'))return;
 throw Error('The first graphics frame could not be allocated. Close other heavy tabs and reload.');
}
window.v20FirstFrameMs=Math.round(performance.now());
if(gl.isContextLost()){if(kh34RetryBoot('Graphics connection lost during startup.'))return;throw Error('Graphics connection lost during startup. Close other tabs and retry.');}
v11Loading(100,'Ready to play','Welcome to Khakata.');
await new Promise(r=>setTimeout(r,180));
if(gl.isContextLost()){if(kh34RetryBoot('Graphics connection lost during startup.'))return;throw Error('Graphics connection lost during startup. Close other tabs and retry.');}
clearTimeout(kh34BootTimer);$('loader').remove();window.ready=true;window.freeze=requestedFreeze;
if(!requestedFreeze){
 kh25Schedule();
 // Run the original lighting calculation after the player can move.
 setTimeout(kh24StartLights,700);
}
})().catch(e=>{console.error(e);window.kh24ShowError?.(e.message);})

