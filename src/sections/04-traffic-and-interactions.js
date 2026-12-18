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

let favorite=null,controlled=null,landPose,flight=false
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
 let old=controlled;controlled=null;[x,z,yaw,pitch]=landPose;keys={};flight=false
 old.exit?.();$('tips').innerHTML=baseTips;dirty=true;tipUntil=0;$('eagle').classList.remove('on');$('eagle').textContent='Eagle · Q'
}
function unseat(){
 if(controlled)land()
 if(mounted)interactBike()
 if(mapOpen)toggleMap()
 return !mounted}
function destination(name,a,b,w=0,h=0){
 let o={name,a,b,w,h};stops.push(o)
 let btn=makeEntry(o,stops.length-1)
 $('placesList').appendChild(btn)}
function travel(o){
 if(!unseat())return
 if(mapOpen)toggleMap()
 keys={};x=o.a;z=o.b;yaw=o.w;pitch=o.h;sway=0;dirty=true;tipUntil=0
 for(let i=0;!clearAt(x,z,.25,null)&&i<10;i++){x+=Math.sin(yaw)*.34;z+=Math.cos(yaw)*.34}
 if(!clearAt(x,z,.25,null)){x=o.a;z=o.b}
 let animal=companions.get(o.name.split(' · ')[0])
 favorite=null;if(animal){
 let p=animal.root.position,r=animal.name==='Cow'?2.25:1
 for(let a of (animal.name==='Cow'?[animal.root.rotation.y+.92,animal.root.rotation.y-.92,1.15,-1.15,0,PI]:[1.15,-1.15,0,PI,PI*.5])){
 let tx=p.x+Math.sin(a)*r,tz=p.z+Math.cos(a)*r
 if(clearAt(tx,tz,.27,null)){x=tx;z=tz;favorite={x,z,action:animal.targetAction};if(animal.name==='Cow'){animal.presentUntil=life+5;animal.walking=false}yaw=a;pitch=animal.name==='Cow'?-.26:-.71;break}
 }}

}
function fly(){
 if(flight){land();return}
 if(!unseat())return
 let a=z>155?0:-10,b=z>155?290:-12,h=Math.max(258,339/camera.aspect),bank=0,overview=true
 pilot({name:'Eagle view',help:'WASD Fly　 Space ↑　 C ↓　 Drag Look　 Shift Boost　 0 Overview　 Q Return',update(dt){
 const f=k=>+!!keys[k],dx=f('KeyD')-f('KeyA'),dz=f('KeyW')-f('KeyS'),rise=f('Space')-f('KeyC'),s=dt*(keys.ShiftLeft?54:23)
 if(f('Digit0')){a=0;b=170;h=Math.max(492,366/camera.aspect);pitch=-PI/2;yaw=0;overview=true}
 yaw+=dt*(f('ArrowLeft')-f('ArrowRight'))*1.45
 pitch=clamp(pitch+dt*(f('ArrowUp')-f('ArrowDown'))*1.2,-PI/2,.42)
 if(overview&&(dx||dz||rise||pitch> -1.56)){overview=false}
 a=clamp(a+s*(dx*Math.cos(yaw)-dz*Math.sin(yaw)),-256,252)
 b=clamp(b-s*(dz*Math.cos(yaw)+dx*Math.sin(yaw)) ,-180,522)
 h=clamp(h+rise*s,10+ridgeHeight(a,b),Math.min(545,Math.max(505,366/camera.aspect)));bank+=(-dx*.085-bank)*Math.min(1,dt*3)
 camera.position.set(a,h+.18*Math.sin(life*1.4),b);camera.rotation.set(pitch,yaw,bank,'YXZ')
 $('stamp').innerHTML='<strong>EAGLE　/　'+Math.round(h)+' m</strong>'+(overview?'खाकटा  ·  Overview':'खाकटा  ·  Flight')
 }})
 flight=true;yaw=0;pitch=-PI/2;$('eagle').classList.add('on');$('eagle').textContent='Return · Q'}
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
document.addEventListener('keydown',e=>{if(e.code==='Space'&&!mapOpen)e.preventDefault()},true)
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
function direct(a){if(a.cattle||a.goat){if(life-a.fed>8){a.fed=life;tone(826,.64,.07);message('हरा चारा • '+a.name);}else message(a.name+' • Eating');return;}if(a.name==='Dog'||a.name==='Cat'){a.presentUntil=life+2;call(a,.65);message('Pet • '+a.name);}else{call(a,.45);message(a.name+' • Village animal');}}
for(let a of pack){
 let p=a.root.position
 a.targetAction=action(()=>p.x,()=>p.z,Math.max(a.name==='Cow'?2.8:1.36,a.scale*2.15),()=>(a.cattle||a.goat)?'Feed • '+a.name:(a.name==='Dog'||a.name==='Cat')?'Pet • '+a.name:'Observe • '+a.name,()=>direct(a))}
destination('Animal yard',14.4,-15.93,.04,-.32)
tick(dt=>{
 let totals=[0,0,0]
 if(hour!==0)wasMorning=false
 for(let a of pack){
 if(a.v9Managed)continue;
 let {root,head,hook,tail,legs,parts,scale,id,name}=a,p=root.position,dist=X(x-p.x,z-p.z),t=life+id*.61
 if(a.realistic)a.realistic.model.visible=dist<100||flight||a===chosen;
 if(a!==chosen&&!flight&&dist>62)continue
 if(a!==chosen&&dist<18&&villageSounds.bus){
 if(hour===0&&name==='Rooster'&&(!wasMorning||life-alarm>63)){call(a,.57);wasMorning=true;alarm=life}
 if(name==='Dog'&&dist<5.3&&life-a.alarm>31)call(a,.4)}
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
