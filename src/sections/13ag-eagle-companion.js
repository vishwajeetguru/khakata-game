// V54: one procedural eagle. The shoulder pose follows the original skeleton; the
// bird-eye rig uses the established Eagle View controller and bounds unchanged.
(()=>{
 const KEY='kh54EagleCompanion',area=settings.querySelector('[data-panel="game"]');
 let enabled=true,state='waiting',summoned=true,age=0,bird=null,eyeError=null;
 try{enabled=localStorage.getItem(KEY)!=='off';}catch{}summoned=enabled;
 const setting=document.createElement('button');setting.id='kh54EagleCompanion';setting.type='button';
 const row=document.createElement('label');row.textContent='Eagle companion ';row.append(setting);area?.append(row);
 const at=new T.Vector3(),aim=new T.Vector3(),offset=new T.Vector3(),origin=new T.Vector3(),eyeWorld=new T.Vector3(),cameraPoint=new T.Vector3();
 const bodyQ=new T.Quaternion(),headQ=new T.Quaternion(),eyeQ=new T.Quaternion(),up=new T.Vector3(0,1,0);
 const shoulder=avatar.nodes.find(n=>n.name==='RightShoulder'),arm=avatar.nodes.find(n=>n.name==='RightArm');
 function sculpt(){
  if(bird)return bird;
  const root=new T.Group(),torso=new T.Group(),neck=new T.Group(),eyes=new T.Object3D();
  root.name='kh54-companion-eagle';root.visible=false;root.add(torso);torso.add(neck);neck.position.set(0,.205,.128);neck.add(eyes);eyes.position.set(0,.046,.113);
  const palette=[0x664734,0x34302a,0xa5845f,0xd9a24c,0xf5c779,0x1e1a16].map(color=>new T.MeshStandardMaterial({color,roughness:.84,flatShading:true}));
  const glob=new T.IcosahedronGeometry(1,1),small=new T.IcosahedronGeometry(1,0),cone=new T.ConeGeometry(1,1,5);
  function mesh(parent,geo,m,x,y,z,a,b,c){const o=new T.Mesh(geo,palette[m]);o.position.set(x,y,z);o.scale.set(a,b,c);parent.add(o);return o;}
  mesh(torso,glob,0,0,.136,-.005,.113,.161,.172);
  mesh(torso,glob,2,0,.166,.062,.090,.119,.121);
  mesh(neck,glob,2,0,.027,.013,.076,.075,.093);
  const beak=mesh(neck,cone,3,0,.005,.105,.039,.115,.043);beak.rotation.x=Math.PI/2.5;
  mesh(neck,small,1,0,-.021,.150,.019,.018,.025);
  for(const s of [-1,1]){
   mesh(neck,small,5,s*.061,.049,.055,.018,.016,.018);
   mesh(neck,small,4,s*.070,.054,.058,.0095,.009,.009);
   const foot=mesh(root,glob,3,s*.055,.020,.039,.026,.022,.058);
   foot.rotation.y=s*.19;
   for(let j=-1;j<=1;j++)mesh(root,small,5,s*.055+j*.014,.008,.078-Math.abs(j)*.008,.007,.009,.021);
  }
  const tail=new T.Group();tail.position.set(0,.074,-.15);torso.add(tail);
  for(let i=-2;i<=2;i++){const f=mesh(tail,small,Math.abs(i)===2?0:1,i*.024,0,-.064,.029,.023,.145-Math.abs(i)*.012);f.rotation.y=-i*.125;}
  const wings=[-1,1].map(s=>{
   const w=new T.Group();w.position.set(s*.070,.168,-.015);torso.add(w);
   const cover=mesh(w,glob,0,s*.086,-.006,0,.132,.040,.111);cover.rotation.y=s*.07;
   for(let i=0;i<5;i++){
    const ob=mesh(w,small,i<2?0:1,s*(.162+i*.038),-.012,-.034-i*.014,.115+i*.012,.023,.043);ob.rotation.y=s*(.37+i*.12);
   }
   return {w,s};
  });
  street.add(root);
  return bird={root,torso,neck,eyes,eyesQ:eyeQ,wings,tail};
 }
 function isGround(){return !flight&&!inside&&!mounted&&!controlled&&!prayerActive&&!v18PhotoOn;}
 function canCall(){return window.ready&&isGround()&&!mapOpen&&!settings.open&&v12Panel.hidden&&!window.kh29LoadoutOpen?.()&&!window.kh28WheelOpen?.();}
 function target(){
  const heading=Number.isFinite(avatar.heading)?avatar.heading:avatar.r.rotation.y;
  if(shoulder&&arm){
   shoulder.getWorldPosition(at);arm.getWorldPosition(aim);at.lerp(aim,.82);at.y+=.064;
   at.x+=Math.sin(heading)*.01;at.z+=Math.cos(heading)*.01;
  }else avatar.r.localToWorld(at.set(-.205,1.48,.01));
  return heading;
 }
 function paint(){
  const text=!enabled?'Off':'On';if(setting.textContent!==text)setting.textContent=text;
  if(setting.getAttribute('aria-pressed')!==String(enabled))setting.setAttribute('aria-pressed',String(enabled));

 }
 function begin(next){
  if((next==='approach'||next==='depart')&&!bird)sculpt();
  state=next;age=0;if(bird)origin.copy(bird.root.position);
 }
 function activate(){if(!enabled||!canCall())return false;
  summoned=!summoned;
  const b=sculpt(),heading=target();
  if(summoned){
   b.root.position.copy(at).add(offset.set(Math.cos(heading)*3,2,-3*Math.sin(heading)));
   begin('approach');message('Eagle called');
  }else{
   if(state!=='approach')b.root.position.copy(at);begin('depart');message('Eagle dismissed');
  }
  paint();return true;
 }
 function setEnabled(next){
  enabled=!!next;summoned=enabled;state=enabled?'waiting':'idle';age=0;
  try{localStorage.setItem(KEY,enabled?'on':'off');}catch{}
  if(bird)bird.root.visible=false;
  paint();return enabled;
 }
 setting.onclick=()=>setEnabled(!enabled);
 window.addEventListener('keydown',e=>{if(e.code==='KeyG'&&!e.repeat&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target?.closest?.('input,textarea,select,[contenteditable]'))activate();},true);
 window.kh54EagleTouch=()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyG',key:'g',bubbles:true}));
 window.kh54EagleControlState=()=>({enabled,called:summoned,ground:isGround()});
 function animate(t,spread){
  for(const {w,s} of bird.wings){
   w.rotation.y=s*(1.19*(1-spread));w.rotation.z=s*(-.57*(1-spread)+Math.sin(t*15)*.66*spread);
  }
  bird.tail.rotation.x=.18+.08*Math.sin(t*5)*spread;
  bird.torso.rotation.x=-.025*Math.sin(t*3.6)*(1-spread);
  bird.neck.rotation.set(.09*Math.sin(t*2.5),.29*Math.sin(t*1.2),.05*Math.cos(t*2.2));
 }
 function ground(dt){
  if(flight)return;
  if(!isGround()||!enabled){
   if(bird)bird.root.visible=false;
   if(state!=='idle')state=summoned?'waiting':'idle';paint();return;
  }
  if(state==='idle'||!summoned&&state!=='depart'){if(bird)bird.root.visible=false;return;}
  const b=sculpt(),heading=target();age+=Math.min(.07,Math.max(0,dt));let spread=0;
  b.root.quaternion.setFromAxisAngle(up,heading);
  if(state==='waiting'||state==='flight'){state=summoned?'perched':'idle';age=0;}
  if(state==='approach'){
   const s=Math.min(1,age/1.4),e=s*s*(3-2*s);
   b.root.position.copy(origin).lerp(at,e);b.root.position.y+=.48*Math.sin(Math.PI*s);
   spread=1-s*s;if(s>=1){state='perched';age=0;}
  }else if(state==='depart'){
   const s=Math.min(1,age/1.25);
   b.root.position.copy(origin).add(offset.set(Math.cos(heading)*s*3.9,s*2.1,-Math.sin(heading)*s*3.9));spread=1;
   if(s>=1){state='idle';age=0;}
  }else b.root.position.copy(at);
  animate(life,spread);
  b.root.visible=state!=='idle'&&avatar.r.visible&&thirdPerson;
  paint();
 }
 function followEyes(){
  const b=sculpt();state='flight';b.root.visible=false;
  cameraPoint.copy(camera.position);eyeQ.copy(camera.quaternion);
  animate(life,1);
  b.root.quaternion.copy(bodyQ.setFromAxisAngle(up,yaw+Math.PI));
  b.root.position.set(0,0,0);
  // Camera is attached to the bird's physical eye midpoint. Rebase the bird to
  // the controller's bounded eye point, so ascent and steering remain identical.
  b.neck.getWorldQuaternion(headQ);
  b.eyes.quaternion.copy(headQ.invert()).multiply(eyeQ);
  b.eyes.getWorldPosition(eyeWorld);b.root.position.copy(cameraPoint).sub(eyeWorld);
  b.eyes.getWorldPosition(camera.position);b.eyes.getWorldQuaternion(camera.quaternion);
  eyeError=b.eyes.getWorldPosition(eyeWorld).distanceTo(camera.position);
 }
 function resetFlight(){state=summoned?'waiting':'idle';eyeError=null;paint();}
 const oldLand=land;
 land=function(){const before=flight,result=oldLand.apply(this,arguments);if(before&&!flight)resetFlight();return result;};
 const oldFly=fly;
 fly=function(){
  const before=flight;const result=oldFly.apply(this,arguments);
  if(!before&&flight&&controlled?.update){
   const step=controlled.update;controlled.update=function(dt){const result=step.call(this,dt);followEyes();return result;};
   followEyes();paint();
  }else if(before&&!flight)resetFlight();
  return result;
 };
 $('eagle').onclick=()=>fly();
 const oldCamera=playerCamera;
 playerCamera=function(dt){const result=oldCamera(dt);if(window.ready)ground(dt);return result;};
 v13Guide.push(['Eagle companion',[['G / Whistle','Call or dismiss the eagle on foot. Turn the companion on or off in World & Weather.'],['Q / Eagle View','Fly from the eagle’s eyes. This also works with the shoulder companion off.']]]);
 v13RenderGuide();paint();
 window.kh54EagleState=()=>({
  enabled,summoned,state,visible:!!bird?.root.visible,flight,eyeError,
  position:bird?.root.position.toArray()??null,
  eye:flight&&bird?bird.eyes.getWorldPosition(eyeWorld).toArray():null,
  camera:camera.position.toArray(),
  shoulder:isGround()?(target(),at.toArray()):null
 });
})();
