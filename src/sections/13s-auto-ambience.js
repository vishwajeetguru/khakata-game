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
  if(!modal())for(const a of autos){const f=a.f;if(!a.model.visible||!(f===me||!f.kh37DriverOut&&(f===autoLife||f.active)))continue;const dist=Math.hypot(f.u-x,f.v-z);if(dist<33||f===me)near.push({a,d:f===me?-1:dist});}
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
