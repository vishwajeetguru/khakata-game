await kh24Phase(89,'Preparing Veer','Loading the main character and animations.');
// Veer V20: one character, independent animation assets and sacred-site actions.
const veerSites=[
 {name:'गणेश मंदिर',kind:'temple',x:-31,z:-49.65,faceX:-31,faceZ:-56},
 {name:'मस्जिद खाकटा',kind:'mosque',x:-75,z:-13.4,faceX:-75,faceZ:-24},
 {name:'बुद्ध विहार',kind:'buddha',x:86,z:-13.4,faceX:86,faceZ:-24},
 {name:'पहाड़ी मंदिर',kind:'hill',x:-168,z:-62,faceX:-168,faceZ:-75}
];
const veerClips=new Map(),veerVisitors=[],veerLegacyFactory=makeAvatar;
let veerTemplate=null,veerFit=1,veerGround=0,veerLoaded=false,veerSite=null,veerState='Idle',veerTime=0,veerDuration=0,veerCooldown=0,veerImpactCooldown=0,veerBlockedTime=0;
function veerMake(parent){const rig=makeAvatar(parent);return rig;}
const veerLegacySetAction=setAvatarAction;
setAvatarAction=(a,name,dt,rate=1)=>{
 if(!a.veerNew)return veerLegacySetAction(a,name,dt,rate);
 if((a===avatar||a===indoorAvatar)&&!mounted&&!controlled&&!flight&&veerState!=='Idle')name=veerState;
 if(!a.actions[name])name='Idle';
 if(a.current!==name){
  const previous=a.actions[a.current],next=a.actions[name];next.reset().setEffectiveWeight(1).setEffectiveTimeScale(rate);
  next.setLoop(['Jump','Ducking','Fall Flat','Wave','Use / press'].includes(name)?T.LoopOnce:T.LoopRepeat,['Jump','Ducking','Fall Flat','Wave','Use / press'].includes(name)?1:Infinity);
  next.clampWhenFinished=true;next.play();if(previous&&previous!==next){previous.fadeOut(.12);next.fadeIn(.12);}a.current=name;
 }
 a.actions[name].setEffectiveTimeScale(rate);a.mixer.update(dt);
};
const veerLegacyApply=v13ApplyAvatar;
v13ApplyAvatar=rig=>{
 if(!rig?.veerNew)return veerLegacyApply(rig);
 let entries=v13PlayerMaterialCache.get(rig);
 if(!entries){entries=[];rig.model.traverse(o=>{if(!o.isMesh)return;const source=o.material;o.material=source.clone();entries.push({m:o.material,source,name:o.name.toLowerCase()+' '+source.name.toLowerCase()});});v13PlayerMaterialCache.set(rig,entries);}
 const c=v13AvatarConfig;
 for(const {m,source,name} of entries){m.color.copy(source.color);m.map=source.map;if(c.skin!=='original'&&/body/.test(name)&&!/eyelash|eye/.test(name))m.color.set(c.skin);if(c.preset!=='original'){
  const color=/bottom/.test(name)?c.pants:/top/.test(name)?c.shirt:/shoe/.test(name)?c.shoe:/hair/.test(name)?c.hair:null;
  if(color){m.color.set(color);m.map=/top/.test(name)&&c.style==='stripe'?v13StripeTexture(c.shirt):v13NeutralTexture(source.map);if(/top/.test(name)&&c.style==='stripe')m.color.setHex(0xffffff);}
 }m.needsUpdate=true;}
 const props=v13Accessories(rig),size=1/Math.max(.0001,rig.veerBoneScale);
 props.cap.scale.setScalar(size);props.glasses.scale.setScalar(size);props.cap.visible=c.accessory==='cap';props.glasses.visible=c.accessory==='glasses';
};
const veerOldAccessory=v12Accessory;
v12Accessory=a=>{const prop=veerOldAccessory(a);if(a.veerNew)prop.ear.scale.setScalar(1/Math.max(.0001,a.veerBoneScale));return prop;};
// Three site actions are independent. Mosques use greeting and azan rather
// than a temple bell. The supplied generic prayer gesture is shared.
const veerPanel=document.createElement('section');
veerPanel.id='veerSacred';veerPanel.hidden=true;veerPanel.style.cssText='position:fixed;left:50%;bottom:76px;transform:translateX(-50%);z-index:12;max-width:min(620px,94vw);padding:10px 14px;background:#122225ed;border:1px solid #e4bf7580;border-radius:14px;color:#fff4d2;font:600 13px system-ui;text-align:center;box-shadow:0 5px 24px #0006';
document.body.append(veerPanel);
const veerTitle=document.createElement('div'),veerButtons=document.createElement('div');veerTitle.style.marginBottom='7px';veerButtons.style.cssText='display:flex;gap:8px;justify-content:center;flex-wrap:wrap';veerPanel.append(veerTitle,veerButtons);
const veerButton=(label,fn)=>{let b=document.createElement('button');b.textContent=label;b.style.cssText='background:#344139;border:1px solid #e4bf7588;color:#fff4d2;border-radius:8px;padding:8px 12px;cursor:pointer;font:inherit';b.onclick=fn;return b;};
const veerPrayBtn=veerButton('P · प्रार्थना',()=>veerSacredAction('KeyP')),veerBellBtn=veerButton('B · घंटी',()=>veerSacredAction('KeyB')),veerAudioBtn=veerButton('X · आरती',()=>veerSacredAction('KeyX'));veerButtons.append(veerPrayBtn,veerBellBtn,veerAudioBtn);
const veerOnFoot=()=>!mounted&&!controlled&&!flight&&!mapOpen&&!settings.open&&!v18PhotoOn&&v12Panel.hidden;
function veerBegin(name){
 if(!veerLoaded||!veerOnFoot()||veerCooldown>0||!veerClips.has(name))return false;
 if(veerState==='Fall Flat'||veerState==='Jump')return false;
 if(veerState===name){if(name==='Praying'){veerState='Idle';veerTime=0;message('प्रार्थना समाप्त');return true;}return false;}
 veerState=name;veerTime=0;veerDuration=veerClips.get(name).duration;veerBlockedTime=0;return true;
}
function veerFall(){
 if(!veerLoaded||!veerOnFoot()||veerState==='Fall Flat'||veerImpactCooldown>0)return false;
 veerState='Fall Flat';veerTime=0;veerDuration=veerClips.get('Fall Flat').duration+.6;veerImpactCooldown=3;message('वीर गिर गया · उठने का इंतज़ार करें');return true;
}
function veerSacredAction(key){
 if(!veerSite||!veerOnFoot()||inside)return false;
 const s=veerSite,a=window.khSacredAudio;
 if(key==='KeyP'){if(veerBegin('Praying')){if(veerState==='Praying'){yaw=Math.atan2(x-s.faceX,z-s.faceZ);message('प्रार्थना · P से समाप्त करें');}}return true;}
 if(key==='KeyB'){
  if(veerState==='Jump'||veerState==='Fall Flat')return true;
  if(s.kind==='mosque'){veerBegin('Wave');message('अस्सलामु अलैकुम');}
  else{if(s.kind==='temple')a.bell();else{tone(440,3,.11);tone(881,2,.045);tone(1321,1.1,.022);message('घंटी');}if(veerState!=='Praying')veerBegin('Use / press');}
  return true;
 }
 if(key==='KeyX'){if(s.kind==='mosque')a.azan();else if(s.kind==='buddha')a.vandana();else a.aarti();return true;}
 return false;
}
const veerOldKeydown=window.onkeydown;
window.onkeydown=e=>{
 if(!e.repeat&&!inside&&veerOnFoot()&&!e.target?.matches?.('input,textarea,select')){
  if(!inside&&veerSacredAction(e.code)){e.preventDefault?.();return;}
  if(e.code==='Space'){e.preventDefault?.();veerBegin('Jump');return;}
  if(e.code==='KeyZ'){e.preventDefault?.();veerBegin('Ducking');return;}
 }
 return veerOldKeydown(e);
};
const veerOldWalk=walk;
walk=dt=>{
 if(!veerOnFoot()||inside){if(veerState!=='Idle'){veerState='Idle';veerTime=0;}return veerOldWalk(dt);}
 const locked=['Praying','Fall Flat','Use / press','Wave'].includes(veerState),moveCodes=['KeyW','KeyA','KeyS','KeyD','ShiftLeft','ShiftRight'],saved=moveCodes.map(k=>keys[k]);
 if(locked)moveCodes.forEach(k=>keys[k]=false);
 const ox=x,oz=z,h=ridgeHeight(x,z);
 veerOldWalk(veerState==='Ducking'?dt*.35:dt);
 if(locked)moveCodes.forEach((k,i)=>keys[k]=saved[i]);
 const moving=!!saved[0]!==!!saved[2]||!!saved[1]!==!!saved[3],blocked=moving&&Math.hypot(x-ox,z-oz)<dt*.14;
 if(veerState==='Jump'&&veerTime>.3&&veerTime<veerDuration-.25&&blocked)veerBlockedTime+=dt;else veerBlockedTime=0;
 if(veerBlockedTime>.16||h-ridgeHeight(x,z)>1.15)veerFall();
};
function veerTick(dt){
 veerCooldown=Math.max(0,veerCooldown-dt);veerImpactCooldown=Math.max(0,veerImpactCooldown-dt);
 const nearest=veerSites.map(s=>({s,d:Math.hypot(x-s.x,z-s.z)})).sort((a,b)=>a.d-b.d)[0];
 veerSite=nearest.d<9&&veerOnFoot()&&!inside?nearest.s:null;
 veerPanel.hidden=!veerSite||!veerLoaded;
 if(veerSite){veerTitle.textContent=veerSite.name;veerPrayBtn.textContent=veerState==='Praying'?'P · प्रार्थना समाप्त':'P · प्रार्थना';veerBellBtn.textContent=veerSite.kind==='mosque'?'B · अभिवादन':'B · घंटी';veerAudioBtn.textContent=veerSite.kind==='mosque'?'X · अज़ान':veerSite.kind==='buddha'?'X · बुद्ध वंदना':'X · आरती';}
 if(veerState!=='Idle'){
  if(!veerOnFoot()||(veerState==='Praying'&&!veerSite)){veerState='Idle';veerTime=0;}
  else{veerTime+=dt;if(veerState!=='Praying'&&veerTime>=veerDuration){veerState='Idle';veerTime=0;veerCooldown=.12;}}
 }
 if(veerOnFoot()&&!inside&&veerState!=='Fall Flat'&&veerImpactCooldown<=0){
  for(const [f,s] of v11TrafficSpecs){if(!s.enabled()||f.manual||!(Math.abs(f.speed)>1.5))continue;const dx=x-f.u,dz=z-f.v,fx=Math.sin(f.heading),fz=Math.cos(f.heading);
   if(Math.abs(dx*fx+dz*fz)<s.front+.16&&Math.abs(dx*fz-dz*fx)<s.half+.12&&Math.abs(ridgeHeight(x,z)-ridgeHeight(f.u,f.v))<1.2){veerFall();break;}}
 }
 for(const v of veerVisitors){
  if(v.rig.khInjured)continue;
  const phase=(life+v.offset)%38,praying=phase>=11&&phase<27;
  const to=praying?v.pray:phase<11?v.pray:v.home,dx=to[0]-v.rig.r.position.x,dz=to[1]-v.rig.r.position.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*1.05);
  if(d>.06){const nx=v.rig.r.position.x+dx/d*step,nz=v.rig.r.position.z+dz/d*step;if(clearAt(nx,nz,.15,null)){v.rig.r.position.set(nx,ridgeHeight(nx,nz),nz);v.rig.r.rotation.y=Math.atan2(dx,dz);}}
  if(praying&&d<.2)v.rig.r.rotation.y=Math.atan2(v.site.faceX-v.pray[0],v.site.faceZ-v.pray[1]);
  v.rig.r.visible=Math.hypot(x-v.rig.r.position.x,z-v.rig.r.position.z)<90||flight;
  if(v.rig.r.visible)setAvatarAction(v.rig,praying&&d<.2?'Praying':d>.2?'Walk':'Idle',dt);
 }
}
updates.push(veerTick);
// The indoor branch skips world updates. Keep actions advancing and the site
// panel hidden there while preserving the indoor camera and navigation.
const veerOldHouseFrame=houseFrame;
houseFrame=dt=>{veerTick(dt);veerOldHouseFrame(dt);};
for(const [name,action] of Object.entries(avatar.actions))veerClips.set(name,action.getClip());
veerLoaded=true;
for(const s of veerSites)for(let i=0;i<2;i++){
 const p=safeNear(s.x+(i?1.7:-1.7),s.z-.8,.27),h=safeNear(p[0]+(i?2.4:-2.4),p[1]+2.7,.27),rig=makeAvatar(street,true);
 rig.r.position.set(h[0],ridgeHeight(h[0],h[1]),h[1]);veerVisitors.push({site:s,rig,pray:p,home:h,offset:i*8+(s.kind==='hill'?11:0)});
}
v13Guide.unshift(['वीर · एनिमेशन और धार्मिक स्थान',[['Space','पैदल चलते समय जंप। वाहन में ब्रेक और ईगल व्यू में ऊपर उड़ना पहले जैसा है।'],['Z','झुकने (Ducking) का एनिमेशन।'],['Fall Flat','कठोर टक्कर या बाधा से टकराते हुए जंप करने पर गिरना। फिर वीर स्वतः उठता है।'],['P','मंदिर, मस्जिद या बुद्ध विहार के पास प्रार्थना शुरू / बंद करें।'],['B','पास के मंदिर या विहार में घंटी; मस्जिद में अभिवादन।'],['X','स्थान के अनुसार आरती, अज़ान या बुद्ध वंदना।']]]);v13RenderGuide();
window.veerDebug=()=>({loaded:veerLoaded,error:window.veerError,model:'Original procedural Veer',clips:[...veerClips].map(([name,c])=>[name,c.duration,c.tracks.length]),state:veerState,animation:avatar.current,site:veerSite?.name,buttons:!veerPanel.hidden,visible:avatar.r.visible,position:avatar.r.position.toArray(),head:headBone?.getWorldPosition(new T.Vector3()).toArray(),visitors:veerVisitors.map(v=>({site:v.site.name,animation:v.rig.current,position:v.rig.r.position.toArray()}))});
window.veerTest={fall:veerFall,tick(dt){life+=dt;veerTick(dt);walk(dt);playerCamera(dt);},site(i){const s=veerSites[i];return v13Test.at(s.x,s.z,0);},render(){review.draw(performance.now()+16);},pose(){avatar.r.updateMatrixWorld(true);return Object.fromEntries(['Hips','Head','LeftArm','LeftForeArm','LeftHand','RightArm','RightHand','LeftFoot','RightFoot'].map(n=>[n,bone(n).getWorldPosition(new T.Vector3()).toArray()]));},
 obstacleJump(){
  const hit=blocks.find(b=>Math.hypot(b[0]+31,b[1]+50)<15&&b[2]>.2&&b[3]>.2&&clearAt(b[0]+b[2]+.31,b[1],.235,null)&&!clearAt(b[0]+b[2]-.1,b[1],.235,null));
  if(!hit)return {error:'No clear obstacle approach'};
  review.pose(hit[0]+hit[2]+.31,hit[1],Math.PI/2,0);veerState='Idle';veerCooldown=0;veerImpactCooldown=0;veerBegin('Jump');keys.KeyW=true;
  for(let i=0;i<16&&veerState!=='Fall Flat';i++)this.tick(.12);
  keys.KeyW=false;return {state:veerState,animation:avatar.current,x,z};
 }
};
