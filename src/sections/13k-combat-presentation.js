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
 const steel=material(0x394348,.39),rail=material(0x6d7779,.37),rubber=material(0x192229,.88),guard=material(0x232f38,.53),inset=material(0x141d25,.75);
 const hues=[0xffb946,0x79dcf4,0xc18a50,0xbdd6f5,0x9ba5da,0xff7470,0xff9450];
 window.kh29GearArt=(i,g,color)=>{
  if(i<0||i>=hues.length)return false;
  const tint=material(hues[i]||color);
  // Fictional solid props, using cool gray highlights instead of luminous toy colors.
  if(i===0){
   box(g,steel,0,.060,.070,.092,.061,.318);
   box(g,rail,0,.091,.077,.087,.010,.298);
   box(g,guard,0,.022,.048,.082,.032,.294);
   box(g,rubber,0,-.055,-.042,.067,.151,.096,.27);
   box(g,inset,0,-.126,-.018,.075,.014,.107);
   for(const side of [-1,1])for(let j=0;j<4;j++)box(g,inset,.047*side,.065,-.061+j*.015,.004,.036,.006,.13);
   for(const side of [-1,1])box(g,rail,.031*side,.102,-.079,.017,.015,.023);
   box(g,rail,0,.102,.191,.016,.018,.027);
   box(g,inset,0,.059,.231,.042,.035,.010);
   g.userData.kh37Tip=[0,.059,.237];
  }else if(i===1){
   box(g,steel,0,.061,.155,.087,.067,.493);
   box(g,rail,0,.096,.158,.065,.011,.438);
   box(g,guard,0,.027,.146,.088,.039,.410);
   box(g,rubber,0,-.051,-.033,.071,.146,.098,.18);
   box(g,basalt,0,.035,-.198,.096,.119,.248);
   box(g,inset,0,-.018,.205,.076,.067,.173);
   box(g,rail,0,.103,.362,.015,.019,.039);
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
 let kh40PoolMap;
 function kh40PoolTexture(){
  if(kh40PoolMap)return kh40PoolMap;
  const cv=document.createElement('canvas');cv.width=cv.height=96;const c=cv.getContext('2d');if(!c)return kh34Texture();
  c.beginPath();for(let i=0;i<48;i++){
   const a=i/48*Math.PI*2,r=34+4*Math.sin(3*a+.8)+3.5*Math.sin(5*a-.4)+2.4*Math.sin(8*a+1.3);
   const x=48+Math.cos(a)*r*1.08,y=48+Math.sin(a)*r*.87;i?c.lineTo(x,y):c.moveTo(x,y);
  }c.closePath();
  const ink=c.createRadialGradient(46,49,1,48,48,50);
  ink.addColorStop(0,'rgba(255,255,255,.94)');ink.addColorStop(.72,'rgba(255,255,255,.95)');ink.addColorStop(1,'rgba(255,255,255,.48)');c.fillStyle=ink;c.fill();
  c.fillStyle='rgba(255,255,255,.65)';for(const [x,y,rx,ry,a] of [[81,54,2.5,1.4,.3],[19,74,3,1.5,-.3],[12,35,2.1,1.25,.5],[64,15,2,1.7,.2]]){c.beginPath();c.ellipse(x,y,rx,ry,a,0,Math.PI*2);c.fill();}
  kh40PoolMap=new T.CanvasTexture(cv);return kh40PoolMap;
 }
 function kh40Drape(mark,factor){
  const {geo,ground,u,v,co,si}=mark,p=geo.getAttribute('position'),orig=mark.flat;
  for(let i=0;i<p.count;i++){
   const dx=orig[i*3]*factor,dz=orig[i*3+2]*factor,xx=dx*co-dz*si,zz=dx*si+dz*co,h=groundFor(u+xx,v+zz);
   p.setXYZ(i,xx,(Number.isFinite(h)?h:ground)-ground+.048,zz);
  }
  p.needsUpdate=true;mark.size=factor;
 }
 function kh34Remove(mark){mark.mesh.removeFromParent();mark.mesh.geometry.dispose();mark.mesh.material.dispose();}
 function kh34ResetRed(){
  while(marks.length)kh34Remove(marks.pop());
  for(let i=kh28Effects.length-1;i>=0;i--)if(kh28Effects[i].tag==='red-hit'){kh28RemoveEffect(kh28Effects[i]);kh28Effects.splice(i,1);}
 }
 window.kh34MarkFall=(point,pool=false)=>{
  if(!blood||!point||![point.x,point.y,point.z].every(Number.isFinite))return false;
  const u=point.x,v=point.z,ground=groundFor(u,v),sheet=pool?kh40PoolTexture():kh34Texture();
  if(!sheet||!Number.isFinite(ground)||Math.abs(point.y-ground)>1.05)return false;
  while(marks.length>=markMax)kh34Remove(marks.shift());
  const geo=new T.PlaneGeometry(pool?1.72:.92,pool?1.24:.64,pool?5:3,pool?5:3);geo.rotateX(-Math.PI/2);
  const a=(u*.23+v*.07)%6.283,opacity=pool?.86:.73;
  const mat=new T.MeshBasicMaterial({color:pool?0x9a1435:0xb02e4b,map:sheet,transparent:true,opacity,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const mesh=new T.Mesh(geo,mat);mesh.name=pool?'kh40-growing-impact-pool':'kh34-temporary-impact-mark';mesh.position.set(u,ground,v);mesh.renderOrder=1;mesh.frustumCulled=false;
  const entry={mesh,geo,flat:geo.getAttribute('position').array.slice(),at:life,u,v,ground,co:Math.cos(a),si:Math.sin(a),opacity,pool,size:0};
  kh40Drape(entry,pool?.36:1);street.add(mesh);marks.push(entry);return true;
 };
 tick(()=>{
  for(let i=marks.length-1;i>=0;i--){
   const m=marks[i],age=life-m.at,hold=m.pool?4.1:markHold,ttl=m.pool?9.6:markLife;
   if(age>=ttl){kh34Remove(m);marks.splice(i,1);continue;}
   if(m.pool&&m.size<1){const t=T.MathUtils.smoothstep(age,0,1.25),size=.36+.64*t;if(size===1||size-m.size>.018)kh40Drape(m,size);}
   if(age>hold)m.mesh.material.opacity=m.opacity*(1-(age-hold)/(ttl-hold));
  }
 });
 const display=document.createElement('div'),text=document.createElement('span'),button=document.createElement('button');
 display.className='v7row';text.textContent='Impact effects';button.type='button';button.id='kh29BloodToggle';button.title='Stylized red particles and temporary ground marks. Off uses simple sparks.';
 const sync=()=>{button.textContent=blood?'On · red effects':'Off · sparks';button.setAttribute('aria-pressed',String(blood));};
 window.kh29SetBlood=on=>{blood=!!on;if(!blood)kh34ResetRed();try{localStorage.setItem('kh29.impactColor',blood?'red':'light');}catch{}sync();return blood;};
 button.onclick=()=>window.kh29SetBlood(!blood);sync();display.append(text,button);settings.querySelector('[data-panel="game"]')?.append(display);
 window.kh29Impact=(point,final,human=true)=>{
  if(!blood||!human){
   const color=blood?0xdf526a:0xffcf8e,edge=blood?0xaf3554:0xc4efff,tag=blood?'red-hit':null;
   kh28Puff(point,color,final?.43:.28,blood?.40:.26,blood?.85:.76,tag);
   for(let i=0;i<3;i++){const a=i*2.094+.5,p=point.clone();p.x+=Math.sin(a)*.17;p.z+=Math.cos(a)*.17;p.y+=.045+i*.045;kh28Puff(p,edge,.13,(blood?.22:.13)+i*.027,blood?.65:.71,tag);}return true;
  }
  const d=Math.atan2(point.x-x,point.z-z),count=final?8:6;
  for(let i=0;i<count;i++){
   const a=d+(i/(count-1)-.5)*2.5,vel=.72+(i%4)*.28,up=.64+(i*3%5)*.19;
   const p=point.clone();p.y+=.055;p.x+=Math.sin(a)*.079;p.z+=Math.cos(a)*.079;
   kh28Puff(p,i%3===0?0xf34b63:i%3===1?0xca173a:0x921232,(final?.096:.079)-(i%4)*.011,.24+(i%4)*.055,.93,'red-hit',{x:Math.sin(a)*vel,y:up,z:Math.cos(a)*vel});
  }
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
