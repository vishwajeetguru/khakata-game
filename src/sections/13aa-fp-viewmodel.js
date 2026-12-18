// Display-only arcade viewmodel. World collision/rays/audio live in 13j/13ab.
// To replace the procedural art, load a licensed GLB and call registerAsset(id, gltf.scene).
// Normalize the art around its visual grip origin and face it down local -Z.
(()=>{
 const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),damp=(a,b,s,t)=>T.MathUtils.lerp(a,b,1-Math.exp(-s*t));
 const guns=new Set([0,1,7,8]),assets=new Map(),art=new Map();
 let sc,cam,rig,right,left,prop,flash,flashLight,sleeves,active=false,id,lastYaw,lastPitch,sx=0,sy=0,roll=0,walk=0,step=0,aim=0,boot=0;
 const boxGeo=new T.BoxGeometry(1,1,1),ball=new T.SphereGeometry(1,12,8),rod=new T.CylinderGeometry(1,1,1,10),tip=new T.IcosahedronGeometry(1,0);
 const mat=(color,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness});
 const graphite=mat(0x303943,.28,.85),carbon=mat(0x1a2128,.67,.18),silver=mat(0x7d8b96,.31,.68),warm=mat(0x76523a,.76),brass=mat(0xc5904c,.4,.48),teal=mat(0x385355,.52,.27),rose=mat(0xb35156,.53),cream=mat(0xece1bc,.59),skin=mat(0xaf785d,.72),skin2=mat(0xb98265,.73),nail=mat(0xdca189,.60),cuff=mat(0x4d3133,.91);
 const flare=new T.MeshBasicMaterial({color:0xffffa0,transparent:true,opacity:.92,depthWrite:false,blending:T.AdditiveBlending});
 const V=(x,y,z)=>new T.Vector3(x,y,z),group=p=>{const o=new T.Group();p.add(o);return o;};
 const mesh=(p,g,m,x=0,y=0,z=0,a=1,b=1,c=1)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(a,b,c);p.add(o);return o;};
 const sph=(p,m,x,y,z,a,b,c)=>mesh(p,ball,m,x,y,z,a,b,c);
 const brick=(p,m,x,y,z,a,b,c)=>mesh(p,boxGeo,m,x,y,z,a,b,c);
 function rounded(w,h,l,r){const q=new T.Shape(),x=-w/2,y=-h/2,u=w/2,v=h/2;q.moveTo(x+r,y);q.lineTo(u-r,y);q.quadraticCurveTo(u,y,u,y+r);q.lineTo(u,v-r);q.quadraticCurveTo(u,v,u-r,v);q.lineTo(x+r,v);q.quadraticCurveTo(x,v,x,v-r);q.lineTo(x,y+r);q.quadraticCurveTo(x,y,x+r,y);const g=new T.ExtrudeGeometry(q,{depth:Math.max(.01,l-.018),bevelEnabled:true,bevelSize:.008,bevelThickness:.009,bevelSegments:2,curveSegments:4,steps:1});g.translate(0,0,-(l-.018)/2);return g;}
 const body=(p,m,x,y,z,w,h,l,r=.026)=>mesh(p,rounded(w,h,l,Math.min(r,w*.4,h*.4)),m,x,y,z);
 function link(p,m,a,b,ra,rb=ra){const A=V(...a),B=V(...b),delta=B.clone().sub(A),v=A.clone().lerp(B,.5),g=ra===rb?rod:new T.CylinderGeometry(ra,rb,1,10);const o=mesh(p,g,m,v.x,v.y,v.z,ra===rb?ra:1,delta.length(),ra===rb?ra:1);o.quaternion.setFromUnitVectors(V(0,1,0),delta.normalize());return o;}
 function hand(p,sign,fist=false){
  const o=group(p);sph(o,skin,0,0,0,.092,.088,.114);sph(o,skin2,sign*.026,.022,.018,.064,.064,.098);
  const tipz=fist?-.094:-.082;
  for(let i=0;i<4;i++){
   const x=sign*((i-1.5)*(fist?.038:.041)),r=.023-i*.0015,y=.019-.012*i,a=[x,y,-.032],b=[x,y+(fist?.027:.022),tipz],c=[x-sign*.013,y-(fist?.026:.019),tipz-.021],e=[x-sign*.025,y-(fist?.042:.059),tipz+(fist?.046:.025)];
   link(o,skin2,a,b,r);link(o,skin2,b,c,r*.93);link(o,skin,c,e,r*.84);
   sph(o,skin2,...b,r*(fist?1.16:1.06),r,r);sph(o,skin,...e,r*.83,r*.72,r*.81);if(!fist)sph(o,nail,e[0],e[1]+.008,e[2]-.004,r*.46,r*.30,r*.57);
  }
  const a=[-sign*.055,-.028,.047],b=[-sign*.099,-.007,-.006],c=fist?[-sign*.080,-.026,-.062]:[-sign*.104,.024,-.062],e=fist?[-sign*.031,-.048,-.084]:[-sign*.059,.037,-.081];
  link(o,skin,a,b,.029);link(o,skin2,b,c,.026);link(o,skin2,c,e,.021);sph(o,skin2,...c,.025,.025,.025);
  link(o,skin,[0,-.047,.049],[sign*.033,-.117,.218],.070,.064);
  sph(o,skin,sign*.019,-.087,.15,.068,.066,.091);
  link(o,cuff,[sign*.031,-.112,.202],[sign*.040,-.133,.254],.076,.082);
  link(o,sleeves,[sign*.040,-.128,.244],[sign*.132,-.294,.565],.081,.126);
  return o;
 }
 function newArt(slot){
  const p=group(prop);p.name='kh41-original-slot-'+slot;
  // Original decorative silhouettes. The same props are cloned into the TPS game layer.
  let z;
  if(slot===0){
   z=-.38;
   body(p,graphite,0,.120,-.105,.162,.105,.515,.022);
   body(p,carbon,0,.065,-.082,.151,.065,.453,.019);
   body(p,carbon,0,-.089,.029,.113,.204,.167,.028).rotation.x=-.22;
   for(const k of [-1,1])body(p,silver,k*.079,.133,-.135,.013,.022,.172,.004);
  }else if(slot===1){
   z=-.79;
   body(p,graphite,0,.106,-.080,.167,.123,.50,.023);
   body(p,carbon,0,.063,.262,.127,.117,.213,.025);
   body(p,graphite,0,.104,-.406,.133,.084,.270,.019);
   body(p,carbon,0,.011,-.418,.140,.077,.302,.017);
   body(p,carbon,0,-.105,.016,.112,.181,.143,.022).rotation.x=-.20;
   body(p,graphite,0,-.122,-.214,.118,.181,.147,.021).rotation.x=.21;
   for(let i=0;i<6;i++)body(p,carbon,0,.174,-.067-.055*i,.085,.014,.028,.006);
  }else if(slot===7){
   z=-.49;
   body(p,graphite,0,.096,-.122,.133,.133,.365,.034);
   link(p,silver,[0,.108,-.21],[0,.108,z],.067,.051);
   body(p,warm,0,-.060,.047,.110,.214,.149,.033).rotation.x=-.32;
   body(p,brass,0,.148,-.084,.124,.021,.111,.009);
  }else if(slot===8){
   z=-.92;
   body(p,graphite,0,.083,-.121,.158,.152,.499,.034);
   link(p,graphite,[0,.110,-.33],[0,.110,z],.064,.047);
   body(p,warm,0,-.057,.146,.154,.155,.355,.044).rotation.x=.15;
   body(p,carbon,0,-.084,.31,.151,.118,.057,.038);
   body(p,warm,0,.042,-.543,.153,.102,.235,.031);
   for(let k=0;k<6;k++)body(p,carbon,0,.016,-.456-k*.032,.150,.044,.010,.006);
  }
  else if(slot===2){z=-.67;link(p,warm,[0,0,.20],[0,.045,z],.05,.079);body(p,brass,0,.048,z+.03,.140,.115,.258,.039);}
  else if(slot===3){z=-.45;body(p,carbon,0,-.012,.005,.104,.085,.255,.03);body(p,silver,0,.012,-.24,.142,.051,.385,.028);body(p,teal,0,.002,-.044,.204,.061,.055,.020);}
  else if(slot===4){z=-.30;sph(p,teal,0,.067,-.18,.105,.145,.112);body(p,silver,0,.176,-.182,.113,.072,.097,.018);}
  else if(slot===5){z=-.29;mesh(p,tip,graphite,0,.1,-.15,.13,.124,.13);body(p,brass,0,.206,-.151,.102,.037,.074,.012);}
  else {z=-.28;sph(p,rose,0,.07,-.14,.081,.125,.081);body(p,brass,0,.18,-.14,.070,.065,.068,.017);}
  if(guns.has(slot)){
   const frontY=.108,handleY=-.076;
   link(p,graphite,[0,frontY,z+.045],[0,frontY,z-.035],.050,.041);
   body(p,carbon,0,frontY,z-.038,.058,.055,.006,.016);
   const loop=[[-.01,0,-.085],[-.01,handleY,-.072],[-.01,handleY,.021]];
   for(let k=0;k<2;k++)link(p,graphite,loop[k],loop[k+1],.014,.014);
   for(let k=0;k<6;k++)for(const i of [-1,1])body(p,carbon,i*.053,-.043-.014*k,.042,.014,.008,.080,.003);
   // Purely cosmetic game sight markers. All share a common visual height.
   const rear=slot===8?-.04:.025,near=z+.04;
   for(const s of [-1,1]){body(p,carbon,.049*s,.208,rear,.026,.043,.051,.008);brick(p,silver,.050*s,.220,rear+.030,.012,.014,.005);}
   body(p,carbon,0,.190,near,.038,.041,.063,.009);
   brick(p,cream,0,.216,near+.030,.015,.009,.006);
   for(let k=0;k<6;k++)for(const s of [-1,1])brick(p,carbon,s*(slot===8?.089:.096),.106,-.026-k*.023,.006,.039,.009);
  }
  p.userData.muzzleZ=z-.063;p.userData.sightY=.217;p.visible=false;return p;
 }
 function build(){
  sc=new T.Scene();cam=new T.PerspectiveCamera(50,1,.01,8);sc.add(cam);rig=group(cam);rig.name='viewmodelGroup';
  prop=group(rig);right=group(rig);left=group(rig);sleeves=mat(0x923044,.87);
  right.userData.grip=hand(right,1);left.userData.grip=hand(left,-1);
  right.userData.fist=hand(right,1,true);left.userData.fist=hand(left,-1,true);
  const hemi=new T.HemisphereLight(0xdfedff,0x837278,1.8),key=new T.DirectionalLight(0xffe7cd,1.62),softFill=new T.DirectionalLight(0xc5ddfb,.62);key.position.set(-1.4,1.8,2.1);softFill.position.set(1.4,-.2,1.5);sc.add(hemi,key,softFill);
  flash=group(prop);for(let i=0;i<3;i++){const m=mesh(flash,tip,flare,0,.105,0,.11,.065,.20);m.rotation.z=i*1.047;}
  flashLight=new T.PointLight(0xffbb66,0,1.5);flashLight.position.y=.12;flash.add(flashLight);flash.visible=false;
 }
 function reset(){lastYaw=lastPitch=undefined;id=undefined;active=false;sx=sy=roll=walk=step=aim=boot=0;}
 function select(s){
  id=s;for(const p of art.values())p.visible=false;if(s==null)return;
  let p=art.get(s);if(!p){p=newArt(s);art.set(s,p);}
  const item=assets.get(s);if(item&&!item.parent){p.clear();p.add(item);}p.visible=true;
 }
 function boxPose(b){
  const mode=b?.mode||'idle',f=cl(Number(b?.phase)||0,0,1),hit=mode==='hook'?.52:mode==='cross'?.47:.43;
  const ext=mode==='jab'||mode==='cross'||mode==='hook'?Math.sin(Math.PI*.5*cl(f/hit,0,1))*(1-cl((f-hit)/(1-hit),0,1)**.72):0;
  const guard=mode==='block'?f:0,j=mode==='jab'?ext:0,k=mode==='cross'?ext:0,h=mode==='hook'?ext:0;
  left.position.set(-.26+j*.14+guard*.052,-.20+guard*.16+j*.085,-.02-j*.39);
  right.position.set(.26-k*.13-guard*.052-h*.28,-.21+guard*.16+k*.10+h*.16,.02-k*.40-h*.30);
  left.rotation.set(-.19-j*.12,-.15+j*.11,.17+j*.10);
  right.rotation.set(-.16-k*.16-h*.25,-.12+k*.17-h*.85,-.17-k*.094-h*.70);
  prop.visible=false;
 }
 function registerAsset(slot,object,displayAnchors={}){
  if(!object?.isObject3D||!Number.isInteger(slot))return false;
  const g=object.clone(true);assets.set(slot,g);if(!sc)build();let p=art.get(slot);if(!p){p=newArt(slot);art.set(slot,p);}
  if(Number.isFinite(displayAnchors.sightY))p.userData.sightY=displayAnchors.sightY;
  if(Number.isFinite(displayAnchors.flashZ))p.userData.muzzleZ=displayAnchors.flashZ;
  p.clear();p.add(g);return true;
 }
 function draw(dt,s={}){
  if(!s.active){if(active)reset();return false;}if(!sc)build();dt=cl(Number(dt)||1/60,.001,.08);
  const slot=Number.isInteger(s.slot)?s.slot:null;if(!active||slot!==id)select(slot);active=true;
  const y=Number(s.yaw)||0,p=Number(s.pitch)||0,dy=lastYaw===undefined?0:Math.atan2(Math.sin(y-lastYaw),Math.cos(y-lastYaw)),dp=lastPitch===undefined?0:p-lastPitch;lastYaw=y;lastPitch=p;
  sx=damp(sx,cl(-dy*4,-.085,.085),12,dt);sy=damp(sy,cl(dp*4,-.073,.073),12,dt);roll=damp(roll,cl(-dy*1.7,-.08,.08),9,dt);
  walk=damp(walk,cl(Number(s.walk)||0,0,1),10,dt);
  step=(step+dt*(walk>.035?(s.run?12:8.4):1.8))%628;
  aim=damp(aim,guns.has(slot)?cl(Number(s.ads)||0,0,1):0,15,dt);boot=damp(boot,1,13,dt);
  const recoil=cl(Number(s.recoil)||0,0,1),reload=cl(Number(s.reload)||0,0,1),swap=cl(Number(s.swap)||0,0,1),dip=Math.max(Math.sin(Math.PI*reload),(1-swap)**1.3),size=renderer.getDrawingBufferSize(cam.userData.buff||(cam.userData.buff=new T.Vector2())),ar=size.x/Math.max(1,size.y),portrait=cl(ar/.94,.48,1);
  if(Math.abs(cam.aspect-ar)>.001){cam.aspect=ar;cam.updateProjectionMatrix();}
  const fist=slot==null,po=art.get(slot),sid=1-aim*.96,cfg=window.kh41CombatConfig?.(slot),h=cfg?.hipPos??[.245,-.297,-1.16],a=cfg?.adsPos??[0,-.217,-1.16],sySight=(po?.userData.sightY??-a[1])*portrait;
  rig.scale.setScalar(portrait);
  rig.position.set((fist?0:h[0]*(1-aim)+a[0]*aim)*portrait+sx*sid+Math.sin(step*.5)*.032*walk*sid,
   (fist?-.175:h[1]*(1-aim))*portrait-aim*sySight+sy*sid+Math.sin(step)*(.010+.025*walk)*sid-.075*(1-boot)-dip*.19,
   (h[2]*(1-aim)+a[2]*aim)+recoil*.095+(s.run?.027:0)*sid);
  rig.rotation.set(sy*.70*sid+recoil*.132+dip*.23+(s.run?.06:0)*sid+(fist?0:.032*sid),sx*.60*sid-dip*.20+(fist?0:.084*sid),roll*sid+Math.cos(step*.5)*walk*.024*sid-dip*.33);
  if(s.sleeveColor!=null)sleeves.color.set(s.sleeveColor);
  right.userData.grip.visible=left.userData.grip.visible=!fist;right.userData.fist.visible=left.userData.fist.visible=fist;
  if(fist){left.visible=true;boxPose(s.boxing);flash.visible=false;}
  else{
   prop.visible=true;right.position.set(.067,-.136,.113);right.rotation.set(-.223,.025,-.105);
   const long=slot===1||slot===8;
   left.visible=long||((slot===0||slot===7)&&aim>.27);
   left.position.set(-.081-.053*dip,-.119-.11*dip,long?-.360:-.101);left.rotation.set(-.43+dip*.36,Math.PI*.41,1.04);
   flash.visible=!!s.flash&&guns.has(slot);flash.position.z=po?.userData.muzzleZ??-.51;flash.rotation.z=step*17;flash.scale.setScalar(.73+recoil*.6);
   flashLight.intensity=flash.visible?1.1:0;
  }
  const old=renderer.autoClear;try{renderer.autoClear=false;renderer.clearDepth();renderer.render(sc,cam);}finally{renderer.autoClear=old;}
  return true;
 }
 // Reuse the same original meshes for the third-person player without FP hands.
 function equipWorld(){
  if(!sc)build();
  for(let slot=0;slot<kh28Shapes.length;slot++){
   let p=art.get(slot);if(!p){p=newArt(slot);art.set(slot,p);}
   const source=kh28Shapes[slot],clone=p.clone(true);clone.visible=true;source.clear();source.add(clone);
   const scale=slot===0?.52:slot===1?.52:slot===8?.49:.48;
   clone.rotation.y=Math.PI;clone.scale.setScalar(scale);clone.position.set(0,-.015,0);
   source.userData.kh37Tip=[0,.041,-p.userData.muzzleZ*scale];
  }
 }
 window.kh41FP={draw,reset,registerAsset,state:()=>({active,slot:id,ads:aim,walking:walk,left:!!left?.visible,right:!!right?.visible,flash:!!flash?.visible})};
 equipWorld();
})();
