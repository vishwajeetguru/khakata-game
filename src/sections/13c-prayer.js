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
