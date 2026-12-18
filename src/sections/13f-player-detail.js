// Player life: nearby prompts, social poses, weatherwear and footsteps.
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
 const p=kh26Focus=kh26Interaction();
 if(!p||window.kh27VehicleHint?.())return kh26OldHint();
 const label='F · '+p.label.replace(/\s*[·•]\s*[FIUTE]$/,'');
 rideHint.hidden=document.body.classList.contains('clean');
 Object.assign(rideHint.style,{bottom:'77px',top:'auto',left:'50%',transform:'translateX(-50%)'});
 if(rideHint.textContent!==label)rideHint.textContent=label;
};
window.addEventListener('keydown',e=>{
 if(e.repeat||e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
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
const kh26WetArt=new WeakMap();let kh26Wear='none',kh26Dirt=0,kh26BodyWet=0,kh26WeatherAt=0,kh26LastSurface='dry';
try{const v=localStorage.getItem('kh26Weatherwear');if(['none','gamcha','coat'].includes(v))kh26Wear=v;}catch{}
const kh26Wardrobe=v13AvatarPanel.querySelector('.v13Wardrobe'),kh26Layer=document.createElement('fieldset');kh26Layer.className='kh26Weatherwear';
const kh26WearTitle=document.createElement('legend');kh26WearTitle.textContent='Weatherwear';kh26Layer.append(kh26WearTitle);
function kh26WearUI(){for(const b of kh26Layer.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.wear===kh26Wear));}
for(const [id,label] of [['none','None'],['gamcha','Gamcha'],['coat','Raincoat (in rain)']]){
 const b=document.createElement('button');b.type='button';b.dataset.wear=id;b.textContent=label;b.onclick=()=>{kh26Wear=id;try{localStorage.setItem('kh26Weatherwear',id);}catch{}kh26WearUI();kh26UpdateWear(avatar);kh26UpdateWear(indoorAvatar);kh26UpdateWear(v13PreviewRig);};kh26Layer.append(b);
}
(kh26Wardrobe||v13AvatarPanel).insertBefore(kh26Layer,kh26Wardrobe?.querySelector('.v13AvatarButtons')||null);kh26WearUI();
const kh26Mat=(color,roughness)=>new T.MeshStandardMaterial({color,roughness});
const kh26Tin=kh26Mat(0xe8e1c8,.46);
const kh28FabricClock={value:0};
function kh27FabricMaterial(original,kind){
 const m=original.clone();
 if(kind==='coat'){m.map=null;m.color.setHex(0x627454);m.roughness=.47;}
 m.customProgramCacheKey=()=>`kh27-weatherwear-${kind}`;
 m.onBeforeCompile=(shader)=>{
  shader.uniforms.kh28FabricClock=kh28FabricClock;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 kh27Bind;').replace('#include <begin_vertex>','#include <begin_vertex>\nkh27Bind = position;');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 kh27Bind;\nuniform float kh28FabricClock;');
  const art=kind==='coat'?`vec3 p = kh27Bind;
   float isFront=smoothstep(.05,.108,p.z), zip=(1.-smoothstep(.006,.013,abs(p.x)))*isFront;
   float teeth=.86+.14*sin(p.y*660.);
   float stormFlap=smoothstep(.012,.018,abs(p.x))*(1.-smoothstep(.021,.031,abs(p.x)))*isFront;
   float pocketLine=(1.-smoothstep(.005,.012,abs(p.y-(1.055+abs(p.x)*.16))))*smoothstep(.068,.095,abs(p.x))*(1.-smoothstep(.126,.166,abs(p.x)))*isFront;
   float hem=1.-smoothstep(.858,.892,p.y);
   diffuseColor.rgb*=1.-hem*.16-stormFlap*.1-pocketLine*.31;
   diffuseColor.rgb=mix(diffuseColor.rgb, vec3(.10,.12,.078)*teeth, zip*.83);`
  :kind==='coat-skirt'?`vec3 p=kh27Bind; float shell=smoothstep(.505,.520,p.y); float edge=(1.-smoothstep(.507,.530,p.y))*shell; float front=smoothstep(.025,.10,p.z); float zip=(1.-smoothstep(.006,.013,abs(p.x)))*front; vec3 green=vec3(.124,.174,.089)*(1.-.32*edge-.40*zip); diffuseColor.rgb=mix(diffuseColor.rgb,green,shell);`
  :`vec3 p = kh27Bind;
   float drapeX = .135 + .035 * clamp((1.42-p.y)*2.1,0.,1.) + .009*sin(kh28FabricClock*2.5+p.y*8.)*(1.-smoothstep(1.06,1.43,p.y));
   float edge = abs(p.x-drapeX);
   float drape=(1.-smoothstep(.052,.057,edge))*smoothstep(1.012,1.032,p.y)*smoothstep(.018,.07,p.z);
   float stripe=max(smoothstep(.040,.048,edge),(1.-smoothstep(.063,.10,abs(sin((p.y-1.018)*125.))))*.72);
   vec3 cloth=mix(vec3(.72,.40,.145),vec3(.31,.078,.033),stripe);
   float weave=.92+.06*sin(p.y*290.)*sin(p.x*450.)+.028*sin(kh28FabricClock*3.2+p.y*22.)*(1.-smoothstep(1.08,1.41,p.y));
   diffuseColor.rgb=mix(diffuseColor.rgb,cloth*weave,drape);`;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+art);
 };
 return m;
}
function kh26GetWear(rig){
 let w=kh26WetArt.get(rig);if(w)return w;
 const neck=rig.nodes.find(n=>n.name==='Neck'),spine=rig.nodes.find(n=>n.name==='Spine2'),hand=rig.nodes.find(n=>n.name==='RightHand');if(!neck||!spine||!hand)return null;
 const scarf=group(neck),coat=group(spine),cup=group(hand,.045,.09,.015);
 cyl(cup,kh26Tin,0,0,0,.039,.032,.075,12);cyl(cup,0x794c31,0,.038,0,.035,.035,.003,10);
 const cloth=(v13PlayerMaterialCache.get(rig)||[]).filter(({i})=>i>=8&&i<=13);
 const shirts=[];let meshIndex=0;
 rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;const i=meshIndex++;if(i===12||i===13)shirts.push({o,original:o.material,coat:kh27FabricMaterial(o.material,'coat'),gamcha:kh27FabricMaterial(o.material,'gamcha')});else if(i>=8&&i<=11)shirts.push({o,original:o.material,coat:kh27FabricMaterial(o.material,'coat-skirt'),gamcha:o.material});});
 w={scarf,coat,cup,cloth,shirts,base:cloth.map(({m})=>[m.color.clone(),m.roughness])};cup.visible=false;kh26WetArt.set(rig,w);return w;
}
function kh26UpdateWear(rig){
 kh28FabricClock.value=life;
 if(!rig)return;const w=kh26GetWear(rig);if(!w)return;
 w.scarf.visible=kh26Wear==='gamcha';w.coat.visible=kh26Wear==='coat'&&(rig===v13PreviewRig||(raining&&!inside&&!controlled&&!mounted));
 for(const s of w.shirts){
  const next=w.scarf.visible?s.gamcha:s.original;
  if(next===s.gamcha&&next!==s.original){if(next.map!==s.original.map){next.map=s.original.map;next.needsUpdate=true;}next.color.copy(s.original.color);next.roughness=s.original.roughness;}
  if(s.o.material!==next)s.o.material=next;
 }
 kh29Raincoat(rig,w.coat.visible&&(rig===v13PreviewRig||(raining&&thirdPerson)));
}
const kh26AvatarApply=v13ApplyAvatar;
v13ApplyAvatar=function(rig){
 const q=kh26AvatarApply(rig);if(rig){const w=kh26WetArt.get(rig);if(w)w.base=w.cloth.map(({m},i)=>[m.color.clone(),w.base[i][1]]);kh26UpdateWear(rig);}return q;
};
kh26UpdateWear(avatar);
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
 const w=kh26GetWear(rig);if(!w)return;w.cup.visible=kh26Social==='tea';
 const chain=(s,u,v,f)=>reach([bone(s+'Arm'),bone(s+'ForeArm'),bone(s+'Hand')],rig.r.localToWorld(new T.Vector3(u,v,f)),4);
 if(kh26Social==='namaste'){chain('Left',.036,1.31,.20);chain('Right',-.038,1.31,.20);}
 else if(kh26Social==='tea')chain('Right',-.10,1.53,.19);
 else if(kh26Social==='salute')chain('Right',-.13,1.71,.133);
 else if(kh26Social==='point')chain('Right',-.25,1.34,.61);
 else if(kh26Social==='stretch'){chain('Right',-.29,1.94,.043);chain('Left',.29,1.94,.043);}
 else if(raining&&kh26Wear!=='coat'&&rig.current==='Look around'&&Math.sin(life*.55)>.7)chain('Left',.12,1.63,.16);
};
tick(dt=>{
 const show=kh26FreeFeet()&&!document.body.classList.contains('clean');kh26LifePanel.hidden=!show;if(!show&&!kh26LifeMenu.hidden)kh26LifeShow(false);
 let active=false;for(let i=0;i<kh26SparkN;i++){const p=kh26Sparks[i],j=i*3;if(p[6]>0){p[6]-=dt;p[0]+=p[3]*dt;p[1]+=p[4]*dt;p[2]+=p[5]*dt;p[4]-=4.8*dt;kh26SparkPos[j]=p[0];kh26SparkPos[j+1]=p[1];kh26SparkPos[j+2]=p[2];active=true;}else kh26SparkPos[j+1]=-1000;}
 kh26SparkObj.visible=active;if(active)kh26SparkGeo.attributes.position.needsUpdate=true;
 kh26UpdateWear(avatar);kh26BodyWet=T.MathUtils.damp(kh26BodyWet,raining&&!inside?1:0,raining?.32:.045,dt);if(raining)kh26Dirt=Math.max(0,kh26Dirt-dt*.014);
 if(life<kh26WeatherAt)return;kh26WeatherAt=life+.32;const w=kh26WetArt.get(avatar);if(!w)return;
 const face=(v13PlayerMaterialCache.get(avatar)||[]).find(({i})=>i===0)?.m;
 if(face?.emissive){face.emissive.setRGB(.032,.018,.012);face.emissiveIntensity=(!inside&&!flight&&hour===3)? .71 : 0;}
 w.cloth.forEach(({m,i},j)=>{const [color,rough]=w.base[j];m.color.copy(color).multiplyScalar(1-kh26BodyWet*.17-(i<12?kh26Dirt*.15:0));m.roughness=Math.max(.28,rough-kh26BodyWet*.24);});
});
v13Guide.push(['Player life',[['Z · Actions','Action wheel में Wave, Namaste, Clap, Dance और बाकी actions चुनें। तीर से चुनें, Enter से चलाएँ।'],['F · Focused action','सामने वाले prompt का काम करें। वाहन और बात के पुराने controls भी चलते हैं।'],['Avatar · Weatherwear','Gamcha या Raincoat चुनें। Raincoat बारिश में दिखता है; पसंद इसी browser में रहती है।']]]);
v13RenderGuide();
window.kh26LifeTest=()=>({wear:kh26Wear,surface:kh26LastSurface,pose:kh26Social,focus:kh26Focus?.label,coat:kh26WetArt.get(avatar)?.coat.visible,scarf:kh26WetArt.get(avatar)?.scarf.visible,dirt:kh26Dirt,wet:kh26BodyWet});
