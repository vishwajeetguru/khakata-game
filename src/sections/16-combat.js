// V21 combat. All ammunition, rates and effects are fictional gameplay values.
// Weapon definitions are independent JSON assets; no external game IP.
const combatWeapons=[{id:'hands',name:'Unarmed',kind:'hands',magazine:0,reserve:0,cadence:.52,reload:0,reach:1.75,color:'#d9bb98',accent:'#896b49'}];
for(const id of ['pistol','compact','shotgun','rifle']){
 const r=await fetch('assets/weapons/'+id+'.json');if(!r.ok)throw Error('Weapon definition '+id+' unavailable');combatWeapons.push(await r.json());
}
const combatInventory=new Map([['hands',{mag:0,reserve:0}]]),combatInjured=new Map(),combatQueue=[],combatWorkers=[],combatBlood=[],combatHits=new Map();
let combatSelected=0,combatAim=false,combatTrigger=false,combatShotCooldown=0,combatReload=0,combatRecoil=0,combatPunch=0,combatLastHit=0,combatTotalShots=0,combatTotalHits=0;
const combatWeaponRoot=group(street),combatGunModels=new Map(),combatTrace=group(street);
const combatSphere=new T.Sphere(),combatRay=new T.Ray(),combatTmp=new T.Vector3(),combatFloor=new T.Vector3(0,1,0);
const combatAimDir=()=>new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).normalize();
function combatWeaponModel(parent,w){
 const g=group(parent),dark=new T.MeshStandardMaterial({color:w.color,roughness:.46,metalness:.33}),accent=new T.MeshStandardMaterial({color:w.accent,roughness:.73}),steel=new T.MeshStandardMaterial({color:0x22272b,roughness:.43,metalness:.48});
 if(w.kind==='hands')return g;
 const pistol=w.kind==='pistol',shot=w.kind==='shotgun',compact=w.kind==='compact',L=pistol?.25:compact?.45:shot?.77:.68;
 // Readable original low-poly game silhouettes; no functional internals.
 box(g,dark,0,.065,L*.35,.085,.105,L*.56);
 box(g,steel,0,.087,L*.82,.056,.058,L*.39);
 box(g,accent,0,-.034,.022,.077,.147,.092,-.24);
 box(g,steel,0,.033,L*.11,.07,.114,.10);
 box(g,steel,0,.135,L*.18,.037,.021,.052);
 box(g,steel,0,.135,L*.75,.028,.021,.032);
 if(!pistol){box(g,accent,0,.048,-.19,.086,.11,.29);box(g,dark,0,.055,-.33,.10,.15,.09);box(g,accent,0,.031,L*.50,.094,.092,L*.31);box(g,steel,0,-.056,L*.27,.08,.18,.11,-.14);}
 if(shot){box(g,accent,0,.045,L*.57,.098,.13,.22);box(g,steel,0,.06,L*.89,.077,.076,.20);}
 if(compact)box(g,accent,0,-.025,L*.14,.09,.12,.11);
 g.userData.muzzle=L*1.03;g.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});return g;
}
for(const w of combatWeapons){const g=combatWeaponModel(combatWeaponRoot,w);g.visible=false;combatGunModels.set(w.id,g);}
// Visual weapon samples outside the counter. Models remain separate.
combatWeapons.slice(1).forEach((w,i)=>{const g=combatWeaponModel(kh21District,w);g.position.set(303.8+i*2.1,1.61,-53.2);g.rotation.set(0,PI/2,-PI/2);});
const combatHUD=document.createElement('div');combatHUD.id='khCombatHud';combatHUD.innerHTML='<div class="khCombatTop"><canvas width="110" height="52" id="khWeaponIcon"></canvas><div><small>VEER / EQUIPMENT</small><strong id="khWeaponName">Unarmed</strong><div id="khAmmo">Hands</div></div></div><div class="khAmmoRail"><i id="khAmmoFill"></i></div><div class="khCombatKeys"><button id="khWeaponCycle">TAB · Weapon</button><button id="khAim">Aim</button><button id="khFire">Fire</button><button id="khReload">R · Reload</button></div><small id="khCombatStatus"></small>';
document.body.append(combatHUD);
const combatCross=document.createElement('div');combatCross.id='khCombatCross';combatCross.innerHTML='<i></i><i></i><i></i><i></i><b></b>';combatCross.hidden=true;document.body.append(combatCross);
const combatShop=document.createElement('div');combatShop.id='khArmouryShop';combatShop.hidden=true;combatShop.innerHTML='<div class="khShopCard"><header><div><small>KHĀKATA INDUSTRIAL DISTRICT</small><h2>आयुध एवं एम्युनिशन</h2><p>Armoury · Collect equipment and refill ammunition</p></div><button id="khShopClose" aria-label="Close armoury">✕</button></header><div id="khShopItems"></div><footer>Weapons are fictional in-game equipment. Use the marked practice range.</footer></div>';document.body.append(combatShop);
const combatRangeHUD=document.createElement('div');combatRangeHUD.id='khRangeHUD';combatRangeHUD.hidden=true;combatRangeHUD.innerHTML='<strong>SHOOTING RANGE</strong><span id="khRangeScore">Targets 0 / Shots 0</span><button id="khRangeReset">Reset score</button>';document.body.append(combatRangeHUD);
const combatRescueHUD=document.createElement('div');combatRescueHUD.id='khRescueHUD';combatRescueHUD.hidden=true;document.body.append(combatRescueHUD);
const combatStyle=document.createElement('style');combatStyle.textContent=`
#khCombatHud{position:fixed;z-index:11;left:14px;top:87px;width:244px;padding:10px 12px;background:linear-gradient(140deg,#12262bea,#1a2723db);border:1px solid #b4c9c36a;border-radius:13px;color:#f7f2df;font:12px system-ui;box-shadow:0 5px 18px #0006}#khCombatHud[hidden],#khCombatCross[hidden],#khArmouryShop[hidden],#khRangeHUD[hidden],#khRescueHUD[hidden]{display:none!important}.khCombatTop{display:flex;align-items:center;gap:8px}.khCombatTop canvas{width:92px;height:43px}.khCombatTop small{display:block;letter-spacing:.11em;font-size:8px;color:#a6c9c2}.khCombatTop strong{font-size:15px;display:block}.khCombatTop #khAmmo{font-size:21px;font-weight:800;color:#f1d481;font-variant-numeric:tabular-nums}.khAmmoRail{height:3px;background:#ffffff24;margin:7px 0;border-radius:4px;overflow:hidden}.khAmmoRail i{display:block;height:100%;background:#f0bd66}.khCombatKeys{display:flex;gap:4px;flex-wrap:wrap}.khCombatKeys button,#khRangeReset,#khShopClose{padding:5px 7px;border:1px solid #a0b5af65;border-radius:6px;color:white;background:#334642;font:600 11px system-ui;cursor:pointer;touch-action:none}.khCombatKeys button.active{color:#102222;background:#e3c077}.khCombatKeys button:disabled{opacity:.4}#khCombatStatus{display:block;color:#bed4d0;margin-top:4px;min-height:14px}#khCombatCross{position:fixed;pointer-events:none;z-index:15;left:50%;top:50%;width:32px;height:32px;transform:translate(-50%,-50%)}#khCombatCross i{position:absolute;background:#fffce9;box-shadow:0 0 2px #000;width:2px;height:8px;left:15px;top:0}#khCombatCross i:nth-child(2){top:24px}#khCombatCross i:nth-child(3){top:12px;left:3px;transform:rotate(90deg)}#khCombatCross i:nth-child(4){top:12px;left:27px;transform:rotate(90deg)}#khCombatCross b{position:absolute;left:14px;top:14px;width:4px;height:4px;background:#fff8df;border-radius:50%}#khCombatCross.hit i,#khCombatCross.hit b{background:#f0ba65}#khArmouryShop{position:fixed;inset:0;background:#101b21c8;z-index:100;display:grid;place-items:center;backdrop-filter:blur(4px)}.khShopCard{width:min(620px,92vw);max-height:88vh;overflow:auto;background:#15282d;border:1px solid #8da59b;border-radius:15px;padding:20px;color:#eee6d3;font:14px system-ui}.khShopCard header{display:flex;justify-content:space-between;align-items:flex-start}.khShopCard h2{margin:4px 0}.khShopCard p{margin:4px 0 13px;color:#b9ceca}.khShopCard small{font-size:10px;letter-spacing:1px;color:#d4bf83}.khShopCard footer{font-size:11px;color:#b4c6c0;margin-top:11px}.khShopRow{display:grid;grid-template-columns:1fr auto auto;gap:7px;align-items:center;padding:10px 0;border-top:1px solid #b4cbc32b}.khShopRow b{display:block}.khShopRow small{letter-spacing:0}.khShopRow button{border:1px solid #d1b56b;border-radius:7px;background:#3a4435;color:#fff5d2;font:600 12px system-ui;padding:7px 10px;cursor:pointer}.khShopRow button:disabled{opacity:.45}#khRangeHUD{position:fixed;left:50%;top:64px;transform:translateX(-50%);display:flex;align-items:center;gap:10px;z-index:10;color:#fff3d5;background:#192d2adf;padding:7px 12px;border-radius:9px;font:12px system-ui;border:1px solid #dfc07477}#khRescueHUD{position:fixed;left:50%;top:112px;transform:translateX(-50%);background:#283c41eb;border:1px solid #eac9b27d;color:white;padding:7px 14px;z-index:11;font:12px system-ui;border-radius:9px}
@media(max-height:520px){#khCombatHud{top:76px;width:205px;padding:7px 8px}.khCombatTop canvas{width:67px;height:34px}.khCombatTop strong{font-size:12px}.khCombatTop #khAmmo{font-size:17px}.khCombatKeys button{font-size:10px;padding:6px}#khRangeHUD{top:44px;font-size:10px}#khRescueHUD{top:82px}}
`;document.head.append(combatStyle);
const combatAllowed=()=>veerOnFoot()&&!inside&&combatShop.hidden&&veerState!=='Praying'&&veerState!=='Fall Flat';
const combatCurrent=()=>combatWeapons[combatSelected];
function combatIcon(w){
 const c=$('khWeaponIcon'),k=c.getContext('2d');k.clearRect(0,0,c.width,c.height);k.fillStyle='#e9d6ad';k.strokeStyle='#243839';k.lineWidth=1;
 if(w.kind==='hands'){k.beginPath();k.roundRect(29,10,39,24,7);k.fill();for(let i=0;i<4;i++){k.beginPath();k.roundRect(29+i*10,5,10,22,4);k.fill();}k.fillRect(40,29,27,11);return;}
 const pistol=w.kind==='pistol',L=pistol?54:78,x=pistol?19:25;k.fillRect(x,13,L,12);k.fillRect(x+L-4,15,12,6);k.save();k.translate(x+12,26);k.rotate(.2);k.fillRect(-3,-2,13,20);k.restore();if(!pistol){k.fillRect(4,17,25,9);k.fillRect(47,25,12,w.kind==='shotgun'?6:15);k.fillRect(35,8,20,5);}k.fillStyle='#a9a08b';k.fillRect(x+1,13,L-2,3);
}
let combatHudKey='';
function combatUpdateHUD(){
 const w=combatCurrent(),a=combatInventory.get(w.id),status=combatReload>0?'Reloading… '+Math.ceil(combatReload*10)/10+' s':!combatAllowed()?'Equipment stowed':combatAim?'Aim active · left click / Fire':'Right mouse or Aim · 1–5 select';
 const key=[w.id,a.mag,a.reserve,combatAim,status,combatReload>0].join(':');if(key!==combatHudKey){combatHudKey=key;combatIcon(w);$('khWeaponName').textContent=w.name;$('khAmmo').textContent=w.kind==='hands'?'Hands':a.mag+' / '+a.reserve;$('khAmmoFill').style.width=w.magazine?100*a.mag/w.magazine+'%':'100%';$('khCombatStatus').textContent=status;$('khAim').classList.toggle('active',combatAim);$('khReload').disabled=w.id==='hands'||combatReload>0||a.mag===w.magazine||a.reserve===0;}
 combatHUD.hidden=mapOpen||settings.open||flight||inside||!v12Panel.hidden||v18PhotoOn;combatCross.hidden=!combatAim||!combatAllowed();combatCross.classList.toggle('hit',combatLastHit>0);
 const rangeNear=Math.hypot(x-kh21Range.x,z-kh21Range.z)<25&&!flight&&!mapOpen;combatRangeHUD.hidden=!rangeNear;const score='Targets '+kh21Range.hits+' / Shots '+kh21Range.shots;$('khRangeScore').textContent=score;
}
function combatEquip(i){const w=combatWeapons[i];if(!w||!combatInventory.has(w.id)){message('Collect equipment at the armoury first');return false;}combatSelected=i;combatReload=0;combatTrigger=false;combatRecoil=0;combatUpdateHUD();return true;}
function combatCycle(){for(let i=1;i<=combatWeapons.length;i++){let n=(combatSelected+i)%combatWeapons.length;if(combatInventory.has(combatWeapons[n].id)){combatEquip(n);break;}}}
function combatAcquire(i){if(!combatNearShop())return false;const w=combatWeapons[i];if(!w||i===0)return false;if(!combatInventory.has(w.id))combatInventory.set(w.id,{mag:w.magazine,reserve:w.reserve});combatEquip(i);combatShopRender();return true;}
function combatRefill(i){if(!combatNearShop())return false;const w=combatWeapons[i],a=combatInventory.get(w.id);if(!a||i===0)return false;a.reserve=w.reserve;combatShopRender();combatUpdateHUD();message('Ammunition replenished');return true;}
const combatNearShop=()=>Math.hypot(x-kh21Shop.door[0],z-kh21Shop.door[1])<6&&!mounted&&!controlled&&!flight&&!inside;
function combatShopRender(){let list=$('khShopItems');list.replaceChildren();combatWeapons.slice(1).forEach((w,j)=>{let i=j+1,a=combatInventory.get(w.id),r=document.createElement('div');r.className='khShopRow';const desc=document.createElement('div'),b=document.createElement('b'),sm=document.createElement('small');b.textContent=w.name;sm.textContent=a?'Loaded '+a.mag+' · Reserve '+a.reserve:'Magazine '+w.magazine+' · Reserve '+w.reserve;desc.append(b,sm);let pick=document.createElement('button'),ammo=document.createElement('button');pick.textContent=a?'Equip':'Collect';ammo.textContent='Refill ammo';ammo.disabled=!a;pick.onclick=()=>combatAcquire(i);ammo.onclick=()=>combatRefill(i);r.append(desc,pick,ammo);list.append(r);});}
function combatOpenShop(){if(!combatNearShop())return false;combatAim=false;combatTrigger=false;keys={};combatShop.hidden=false;combatShopRender();return true;}
function combatCloseShop(){combatShop.hidden=true;keys={};combatUpdateHUD();}
action(kh21Shop.door[0],kh21Shop.door[1],5.5,'आयुध दुकान · F',combatOpenShop,'KeyF');
$('khShopClose').onclick=combatCloseShop;$('khWeaponCycle').onclick=combatCycle;
function combatToggleAim(){if(!combatAllowed())return;combatAim=!combatAim;combatUpdateHUD();if(combatAim)combatAimCamera();}
$('khAim').onclick=combatToggleAim;
function combatReloadStart(){
 if(!combatAllowed()||combatReload>0)return false;const w=combatCurrent(),a=combatInventory.get(w.id);if(w.kind==='hands'||a.mag>=w.magazine||a.reserve<=0)return false;combatReload=w.reload;combatTrigger=false;combatUpdateHUD();return true;
}
$('khReload').onclick=combatReloadStart;
$('khFire').onpointerdown=e=>{e.preventDefault();e.target.setPointerCapture(e.pointerId);if(combatAllowed()){if(!combatAim){combatAim=true;combatAimCamera();}combatTrigger=true;combatFire();}};
$('khFire').onpointerup=$('khFire').onpointercancel=$('khFire').onlostpointercapture=()=>combatTrigger=false;
$('khRangeReset').onclick=()=>{if(Math.hypot(x-kh21Range.x,z-kh21Range.z)>25)return;kh21Range.shots=kh21Range.hits=0;kh21Range.targets.forEach(t=>{t.hits=0;t.flash=0;t.root.rotation.x=0;});combatUpdateHUD();};
const combatPreviousKey=window.onkeydown;
window.onkeydown=e=>{
 if(!combatShop.hidden){if(e.code==='Escape'||e.code==='KeyF')combatCloseShop();e.preventDefault?.();return;}
 if(!e.target?.matches?.('input,textarea,select')&&!e.repeat&&!mapOpen&&!settings.open&&!flight&&!inside){
  if(e.code==='Tab'){e.preventDefault?.();combatCycle();return;}
  if(/^Digit[1-5]$/.test(e.code)){e.preventDefault?.();combatEquip(Number(e.code.slice(-1))-1);return;}
  if(e.code==='KeyR'&&!e.shiftKey&&combatSelected!==0&&combatAllowed()){e.preventDefault?.();combatReloadStart();return;}
  if(e.code==='KeyF'&&combatNearShop()){e.preventDefault?.();combatOpenShop();return;}
 }
 return combatPreviousKey(e);
};
window.addEventListener('keydown',e=>{if(!combatShop.hidden){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();combatCloseShop();}else if(!e.target.closest?.('#khArmouryShop')){e.preventDefault();e.stopImmediatePropagation();}}},true);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
canvas.addEventListener('pointerdown',e=>{
 if(!combatAllowed())return;
 if(e.button===2){e.preventDefault();combatAim=true;combatAimCamera();combatUpdateHUD();}
 if(e.button===0&&combatAim){e.preventDefault();e.stopImmediatePropagation();combatTrigger=true;combatFire();}
},true);
window.addEventListener('pointerup',e=>{if(e.button===0)combatTrigger=false;if(e.button===2){combatAim=false;combatUpdateHUD();}},true);
window.addEventListener('blur',()=>{combatTrigger=false;combatAim=false;});
// Original game audio consists of a short synthesized effect and a dry reload
// cue, no externally downloaded sound or copied game audio.
let combatNoise=null;
function combatSound(kind){
 const a=villageSounds.wake();if(!a)return;
 if(kind==='reload'){tone(235,.08,.035,'triangle');tone(520,.065,.045,'triangle',.17);return;}
 if(!combatNoise){combatNoise=a.createBuffer(1,Math.ceil(a.sampleRate*.16),a.sampleRate);let d=combatNoise.getChannelData(0),seed=4832;for(let i=0;i<d.length;i++){seed=(Math.imul(seed,1664525)+1013904223)>>>0;d[i]=(seed/2147483648-1)*Math.exp(-i/(a.sampleRate*.024));}}
 const source=a.createBufferSource(),gain=a.createGain(),filter=a.createBiquadFilter();source.buffer=combatNoise;filter.type='lowpass';filter.frequency.value=kind==='hands'?360:kind==='shotgun'?1300:2600;gain.gain.value=kind==='hands'?.15:.36;source.connect(filter).connect(gain).connect(villageSounds.bus);source.start();tone(kind==='hands'?105:kind==='shotgun'?77:130,.075,kind==='hands'?.035:.08,'triangle');
}
function combatAimCamera(){
 if(!combatAim||!combatAllowed()||!thirdPerson)return;
 const f=combatAimDir(),right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),base=new T.Vector3(x,ridgeHeight(x,z)+1.61,z);
 let desired=base.clone().add(right.multiplyScalar(.59)).addScaledVector(new T.Vector3(-Math.sin(yaw),0,-Math.cos(yaw)),-2.45);desired.y+=.22;
 const safe=(a,b)=>clearAt(a,b,.12,null);if(!safe(desired.x,desired.z))desired=base.clone().add(new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)).multiplyScalar(.38));
 camera.position.copy(desired);camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld(true);
}
function combatPose(dt){
 const w=combatCurrent(),g=combatGunModels.get(w.id);for(const m of combatGunModels.values())m.visible=false;
 if(!combatAllowed()||!avatar.r.visible||!veerLoaded||veerState==='Jump'||veerState==='Ducking')return;
 if(w.kind==='hands'&&!combatAim&&combatPunch<=0)return;
 const f=combatAimDir(),right=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw)),base=new T.Vector3(x,ridgeHeight(x,z),z);
 if(combatAim||combatPunch>0||combatReload>0)avatar.r.rotation.y=yaw+PI;
 avatar.r.updateMatrixWorld(true);
 const aiming=combatAim||combatPunch>0,reachD=w.kind==='hands'?.24:aiming?.45:.28;
 let aimHeight=aiming?1.34:1.05;if(combatReload>0)aimHeight=1.16;
 const r=base.clone().addScaledVector(right,.23).addScaledVector(f,reachD+combatPunch*.12-combatRecoil*.07);r.y+=aimHeight+f.y*.32;
 reach([bone('RightArm'),bone('RightForeArm'),bone('RightHand')],r);
 if(w.kind!=='pistol'&&w.kind!=='hands'||w.kind==='hands'&&aiming){const l=base.clone().addScaledVector(right,-.15).addScaledVector(f,w.kind==='hands'?.20:reachD+.13);l.y+=aimHeight+f.y*.32-.045;reach([bone('LeftArm'),bone('LeftForeArm'),bone('LeftHand')],l);}
 avatar.r.updateMatrixWorld(true);
 if(w.kind!=='hands'){g.visible=true;g.position.copy(bone('RightHand').getWorldPosition(new T.Vector3()));g.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),f.clone());if(!aiming)g.rotateX(-.29);}
}
const combatCameraBase=playerCamera;
playerCamera=dt=>{combatCameraBase(dt);combatAimCamera();combatPose(dt);};
// Adult NPCs and the district workers use the same damage/transport system.
for(let i=0;i<6;i++){
 const rig=veerMake(street),u=286+i*12,v=i%2?-36:-46;const p=safeNear(u,v,.35);
 rig.r.position.set(p[0],ridgeHeight(...p),p[1]);rig.r.visible=true;
 rig.model.traverse(o=>{if(o.isMesh&&/top/i.test(o.name+' '+o.material.name)){o.material=o.material.clone();o.material.color.setHex([0xbd9158,0x7f9c9a,0x596671][i%3]);}});
 combatWorkers.push({root:rig.r,rig,name:'Factory worker '+(i+1),home:p,phase:i*7,combatAdult:true});
}
const combatOriginalVictims=v8Victims;
v8Victims=()=>combatOriginalVictims().filter(p=>!combatInjured.has(p));
function combatNPCs(){return [...combatOriginalVictims().filter(p=>!p.v8Child&&!/child|kid|boy|girl/i.test((p.id||'')+' '+(p.name||''))),...combatWorkers,...veerVisitors.map(v=>v.rig.combatNPC||(v.rig.combatNPC={root:v.rig.r,rig:v.rig,visitor:v,name:'Temple visitor',combatAdult:true}))].filter(p=>!combatInjured.has(p)&&!p.v8Fallen);}
function combatNPCPoint(p){const v=p.root.position,ground=ridgeHeight(v.x,v.z);return new T.Vector3(v.x,ground+.92,v.z);}
function combatBlockDistance(ray,max){
 let nearest=max;for(const [u,v,w,d] of blocks){if(Math.hypot(u-ray.origin.x,v-ray.origin.z)>max+Math.max(w,d)+3)continue;const h=ridgeHeight(u,v);const b=new T.Box3(new T.Vector3(u-w,h-.07,v-d),new T.Vector3(u+w,h+Math.min(8,Math.max(.75,Math.min(w,d)*2.4)),v+d));const p=ray.intersectBox(b,combatTmp);if(p){const dist=p.distanceTo(ray.origin);if(dist>.18&&dist<nearest)nearest=dist;}}return nearest;
}
function combatRaycast(origin,direction,range,melee=false){
 const ray=combatRay.set(origin,direction),blockD=melee?range:combatBlockDistance(ray,range);let best=blockD,result=null;
 if(!melee)for(const t of kh21Range.targets){combatSphere.set(t.point,.63);const p=ray.intersectSphere(combatSphere,combatTmp);if(p){const d=p.distanceTo(origin);if(d<best){best=d;result={type:'target',target:t,point:p.clone(),distance:d};}}}
 for(const npc of combatNPCs()){
  const p=combatNPCPoint(npc);if(p.distanceTo(origin)>range+2)continue;combatSphere.set(p,melee?.72:.53);const h=ray.intersectSphere(combatSphere,combatTmp);if(h){const d=h.distanceTo(origin);if(d<best){best=d;result={type:'npc',npc,point:h.clone(),distance:d};}}
 }
 return result||{type:'miss',point:origin.clone().addScaledVector(direction,best),distance:best};
}
function combatBloodMark(u,v){
 // Restrained stylized ground decal, no gore or body dismemberment.
 const g=group(street,u,ridgeHeight(u,v)+.037,v),m=new T.MeshBasicMaterial({color:0x7b302c,transparent:true,opacity:.66,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2});
 const a=mesh(g,new T.CircleGeometry(.30,20),m,0,0,0,-PI/2);a.scale.set(1.4,.76,1);
 for(let i=0;i<5;i++){let t=i*2.4;mesh(g,new T.CircleGeometry(.045+(i%3)*.015,10),m,Math.sin(t)*.32,0,Math.cos(t)*.20,-PI/2);}
 combatBlood.push(g);if(combatBlood.length>60){combatBlood.shift().removeFromParent();}
}
function combatIncapacitate(p,kind){
 if(combatInjured.has(p))return false;let v=p.root.position,caseInfo={p,x:v.x,z:v.z,heading:p.root.rotation.y,state:'down',time:life,kind,carry:null,hidden:false};
 p.v8Fallen=true;v8Falls.delete(p);if(p.route){p.route.path=null;p.route.wait=0;}if(p.rig)p.rig.khInjured=true;
 if(kind!=='hands')combatBloodMark(v.x,v.z);
 combatInjured.set(p,caseInfo);combatQueue.push(caseInfo);message('NPC injured · emergency service requested');return true;
}
function combatDamage(hit,w){
 if(hit.type==='target'){hit.target.hits++;hit.target.flash=.7;kh21Range.hits++;combatTotalHits++;combatLastHit=.3;return;}
 if(hit.type!=='npc')return;
 combatTotalHits++;combatLastHit=.3;const p=hit.npc;
 if(w.kind==='hands'){let n=(combatHits.get(p)||0)+1;combatHits.set(p,n);if(n<2){message('Melee hit');return;}}
 combatIncapacitate(p,w.kind);
}
const combatFlash=mesh(combatTrace,new T.SphereGeometry(.085,7,6),new T.MeshBasicMaterial({color:0xffd58e}),0,0,0);combatFlash.visible=false;
const combatLineGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3()]),combatLine=new T.Line(combatLineGeo,new T.LineBasicMaterial({color:0xffd69a,transparent:true,opacity:.65}));combatTrace.add(combatLine);combatLine.visible=false;let combatFX=0;
function combatFire(){
 if(!combatAllowed()||combatShotCooldown>0||combatReload>0||veerState!=='Idle')return false;
 const w=combatCurrent(),a=combatInventory.get(w.id),melee=w.kind==='hands';
 if(!melee&&a.mag<=0){combatShotCooldown=.35;message('Empty · R to reload');return false;}
 if(!melee){a.mag--;combatRecoil=1;combatTotalShots++;if(Math.hypot(x-kh21Range.x,z-kh21Range.z)<25)kh21Range.shots++;}
 else combatPunch=1;
 combatShotCooldown=w.cadence;combatSound(w.kind);
 const direction=combatAimDir(),origin=melee?new T.Vector3(x,ridgeHeight(x,z)+.96,z):camera.position.clone();if(melee)direction.y=0,direction.normalize();
 const hit=combatRaycast(origin,direction,w.reach,melee);combatDamage(hit,w);
 if(!melee){const g=combatGunModels.get(w.id),m=g.localToWorld(new T.Vector3(0,.08,g.userData.muzzle||.3));combatFlash.position.copy(m);combatLineGeo.attributes.position.setXYZ(0,m.x,m.y,m.z);combatLineGeo.attributes.position.setXYZ(1,hit.point.x,hit.point.y,hit.point.z);combatLineGeo.attributes.position.needsUpdate=true;combatLineGeo.computeBoundingSphere();combatFX=.075;combatFlash.visible=true;combatLine.visible=true;}
 combatUpdateHUD();return true;
}
function combatAfter(dt){
 // Called after the existing NPC animation update so injured people cannot
 // resume walking or reappear inside the ambulance.
 for(const c of combatInjured.values()){
  const p=c.p,visual=p.rig?.r||khNPCs.get(p)?.root||p.root;
  if(!visual)continue;
  if(c.hidden||c.state==='hospital'){visual.visible=false;if(p.root!==visual)p.root.visible=false;continue;}
  if(p.root!==visual)p.root.visible=false;
  visual.visible=flight||Math.hypot(x-c.x,z-c.z)<110;
  const t=Math.min(1,Math.max(0,(life-c.time)/.34)),q=c.carry;
  visual.position.set(q?q.x:c.x,q?q.y:ridgeHeight(c.x,c.z)+.19,q?q.z:c.z);
  visual.rotation.order='YXZ';visual.rotation.set(-PI/2*t,q?q.yaw:c.heading,0);
 }
}
function combatTick(dt){
 combatShotCooldown=Math.max(0,combatShotCooldown-dt);combatRecoil=Math.max(0,combatRecoil-dt*7);combatPunch=Math.max(0,combatPunch-dt*4);combatLastHit=Math.max(0,combatLastHit-dt);combatFX=Math.max(0,combatFX-dt);combatFlash.visible=combatLine.visible=combatFX>0;
 if(!combatAllowed()){combatTrigger=false;combatAim=false;}
 if(combatReload>0){if(!combatAllowed()){combatReload=0;}else{combatReload-=dt;if(combatReload<=0){combatReload=0;const w=combatCurrent(),a=combatInventory.get(w.id),n=Math.min(w.magazine-a.mag,a.reserve);a.mag+=n;a.reserve-=n;combatSound('reload');}}}
 if(combatTrigger&&combatAllowed()&&combatAim&&combatCurrent().kind==='compact')combatFire();
 if(!combatShop.hidden&&!combatNearShop())combatCloseShop();
 for(const t of kh21Range.targets){t.flash=Math.max(0,t.flash-dt);t.root.rotation.x=-Math.sin(t.flash*PI*2)*t.flash*.46;}
 for(const w of combatWorkers){if(combatInjured.has(w))continue;const u=w.home[0],v=w.home[1]+Math.sin(life*.19+w.phase)*1.7,old=w.root.position.z;if(clearAt(u,v,.22,null))w.root.position.set(u,ridgeHeight(u,v),v);w.root.rotation.y=v>old?0:PI;w.root.visible=flight||Math.hypot(w.root.position.x-x,w.root.position.z-z)<100;if(w.root.visible)setAvatarAction(w.rig,Math.abs(w.root.position.z-old)>.001?'Walk':'Idle',dt);}
 combatUpdateHUD();
}
updates.push(combatTick);
v13Guide.unshift(['कॉम्बैट और शूटिंग रेंज',[['M','Armoury & ammo / Shooting range चुनें। गाँव से Gawarguru Farms के पूर्व वाले पुल से भी जाएँ।'],['F','आयुध दुकान के सामने उपकरण और ammunition लें।'],['1–5 / Tab','मिले हुए weapons चुनें। 1 = हाथ।'],['Right mouse / Aim','निशाना लगाएँ; left click / Fire से हमला।'],['R','मैगज़ीन रीलोड; पहले जैसा रीसेट Shift+R से।'],['Range','पाँच लक्ष्य, hits/shots और reset score।'],['NPC rescue','घायल adult NPC के लिए ambulance आती है और hospital ले जाती है।']]]);v13RenderGuide();
window.khCombatDebug=()=>({allowed:combatAllowed(),state:veerState,cooldown:combatShotCooldown,foot:veerOnFoot(),weapon:combatCurrent().id,ammo:{...combatInventory.get(combatCurrent().id)},owned:[...combatInventory.keys()],aim:combatAim,reload:combatReload,shots:combatTotalShots,hits:combatTotalHits,range:{shots:kh21Range.shots,hits:kh21Range.hits},injured:[...combatInjured.values()].map(c=>({name:c.p.name,state:c.state,x:c.x,z:c.z})),queued:combatQueue.length,blood:combatBlood.length,shop:!combatShop.hidden});
