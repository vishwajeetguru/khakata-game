const v10AudioData={tea:window.KHAssets["audio/tea-seller"],impact:window.KHAssets["audio/pedestrian-impact"]},v10AudioBuffers={},v10AudioJobs={};
const v10Stats={teaPlays:0,impactPlays:0,impactEvents:0,litterContacts:0,litterSounds:0};
let v10TeaSource=null,v10TeaGain=null,v10TeaPan=null,v10TeaPending=false,v10TeaNext=-1,v10ImpactSource=null,v10ImpactPending=false,v10ImpactNext=-1;
function v10Decode(kind){
 if(v10AudioBuffers[kind])return Promise.resolve(v10AudioBuffers[kind]);
 if(v10AudioJobs[kind])return v10AudioJobs[kind];
 const ctx=villageSounds.wake();if(!ctx)return Promise.resolve(null);
 if(kind==='tea'&&window.kh59DecodeVoice)return window.kh59DecodeVoice('tea',ctx);
 if(typeof v10AudioData[kind]!=='string')return Promise.resolve(null);
 const bytes=Uint8Array.from(atob(v10AudioData[kind]),c=>c.charCodeAt(0)).buffer;
 return v10AudioJobs[kind]=ctx.decodeAudioData(bytes).then(buf=>{v10AudioBuffers[kind]=buf;return buf;}).catch(e=>{console.warn('V10 audio decode',kind,e);delete v10AudioJobs[kind];return null;});
}
function v10AudioPan(u,v){return T.MathUtils.clamp(((u-x)*Math.cos(yaw)-(v-z)*Math.sin(yaw))/9,-.9,.9);}
function v10TeaDist(){const p=teaSeller.root.position;return Math.hypot(p.x-x,p.z-z);}
function v10TeaAllowed(){return !flight&&!inside&&!mapOpen&&!settings.open&&!teaSeller.v8Fallen&&!teaSeller.khRainHidden&&v10TeaDist()<13.5&&villageSounds.audible;}
function v10StopTea(){if(v10TeaSource){const old=v10TeaSource;v10TeaSource=null;try{old.stop()}catch{}}}
function v10StopAudio(){v10StopTea();if(v10ImpactSource){const old=v10ImpactSource;v10ImpactSource=null;try{old.stop()}catch{}}}
async function v10PlayTea(force=false){
 if(window.kh59VoiceBusy?.()||v10TeaSource||v10TeaPending||!v10TeaAllowed()||(!force&&life<v10TeaNext))return false;
 v10TeaPending=true;const buffer=await v10Decode('tea');v10TeaPending=false;if(!buffer||!v10TeaAllowed()||v10TeaSource||window.kh59VoiceBusy?.())return false;
 const ctx=villageSounds.wake(),src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner(),p=teaSeller.root.position;
 src.buffer=buffer;g.gain.value=.93*T.MathUtils.clamp(1-v10TeaDist()/15,.0,1);pan.pan.value=v10AudioPan(p.x,p.z);
 src.connect(g).connect(pan).connect(villageSounds.bus);v10TeaSource=src;v10TeaGain=g;v10TeaPan=pan;
 src.onended=()=>{if(v10TeaSource===src)v10TeaSource=null};src.start();v10TeaNext=life+Math.max(19,buffer.duration+9);v10Stats.teaPlays++;return true;
}
let kh60TeaArmed=true,kh60TeaOfferAt=0;
function v10TeaTick(){
 const meters=v10TeaDist();if(meters>15.2)kh60TeaArmed=true;
 if(!v10TeaAllowed()){v10StopTea();return;}
 if(v10TeaSource){const d=v10TeaDist(),p=teaSeller.root.position,ctx=v10TeaGain.context;v10TeaGain.gain.setTargetAtTime(.93*T.MathUtils.clamp(1-d/15,0,1),ctx.currentTime,.14);v10TeaPan.pan.setTargetAtTime(v10AudioPan(p.x,p.z),ctx.currentTime,.16);return;}
 if(kh60TeaArmed&&meters<10.4&&life>=v10TeaNext&&life>=kh60TeaOfferAt){kh60TeaOfferAt=life+.45;v10PlayTea().then(ok=>{if(ok)kh60TeaArmed=false;});}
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
 state(){return {tea:{pos:teaSeller.root.position.toArray(),playing:!!v10TeaSource,plays:v10Stats.teaPlays,duration:v10AudioBuffers.tea?.duration||0},impact:{playing:!!v10ImpactSource,events:v10Stats.impactEvents,plays:v10Stats.impactPlays,duration:v10AudioBuffers.impact?.duration||0},guard:{state:v9GuardSM.state,worldVisible:v9Guard?.root.visible??false,worldPos:v9Guard?.root.position.toArray()??null,insideVisible:!!v9GuardSM.inside?.root.visible,insidePos:v9GuardSM.inside?.root.position.toArray(),coat:[...new Set(Array.from(v9LabSit?.attributes.color.array??[]).map(x=>x.toFixed(4)))],sitVisible:!!v9Guard?.sit.visible,walkVisible:!!v9Guard?.walk.visible},litter:{count:v10Litter.filter(p=>p.active).length,types:v10LitterTypes.map(d=>d.name),lifted:v10Litter.filter(p=>p.h>.03).length,rolling:v10Litter.filter(p=>p.type===2&&Math.hypot(p.vx,p.vz)>.02).length,contacts:v10Stats.litterContacts,sounds:v10Stats.litterSounds,gust:v10LitterGust},audioAudible:villageSounds.audible};},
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
 if(window.kh59VoiceBusy?.()||!v11Allowed()||!v11VoiceData[key]||Math.hypot(x-px,z-pz)>range||(!force&&(life<v11NextVoice||v11VoiceSource||v11Native||v11Pending||v10ImpactSource||v10ImpactPending||v10TeaSource||vf.audio().playing)))return false;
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
