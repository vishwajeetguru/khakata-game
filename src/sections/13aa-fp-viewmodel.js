// Display-only arcade viewmodel. World collision/rays/audio live in 13j/13ab.
// To replace the procedural art, load a licensed GLB and call registerAsset(id, gltf.scene).
// Normalize the art around its visual grip origin and face it down local -Z.
(()=>{
 const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),damp=(a,b,s,t)=>T.MathUtils.lerp(a,b,1-Math.exp(-s*t));
 const guns=new Set([0,1,7,8]),assets=new Map(),art=new Map();
 const handFit={0:[[.061,-.116,.102],[-.063,-.111,-.102]],1:[[.060,-.116,.108],[-.062,-.061,-.393]],7:[[.058,-.123,.105],[-.057,-.114,-.087]],8:[[.061,-.117,.101],[-.066,-.056,-.442]]};
 const validGrip=a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite);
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
 function softLimb(p,m,knots,radii,sides=9,steps=14){
  const curve=new T.CatmullRomCurve3(knots.map(k=>V(...k))),frames=curve.computeFrenetFrames(steps,false),pos=[],idx=[];
  const c=new T.Vector3();for(let i=0;i<=steps;i++){
   const first=Math.max(0,i-1),last=Math.min(steps,i+1),bend=frames.tangents[last].clone().sub(frames.tangents[first]);
   const chord=curve.getPointAt(last/steps).distanceTo(curve.getPointAt(first/steps));
   const t=i/steps,k=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(k)),r=T.MathUtils.lerp(radii[j],radii[j+1],k-j);curve.getPointAt(t,c);
   for(let n=0;n<sides;n++){const a=n/sides*Math.PI*2,u=frames.normals[i],v=frames.binormals[i],cos=Math.cos(a),sin=Math.sin(a),rad=Math.min(r,.50*chord/Math.max(.0001,cos*u.dot(bend)+sin*v.dot(bend))),co=cos*rad,si=sin*rad;pos.push(c.x+u.x*co+v.x*si,c.y+u.y*co+v.y*si,c.z+u.z*co+v.z*si);}
  }
  for(let i=0;i<steps;i++)for(let j=0;j<sides;j++){const a=i*sides+j,b=i*sides+(j+1)%sides;idx.push(a,b,a+sides,b,b+sides,a+sides);}
  for(let j=1;j<sides-1;j++){idx.push(0,j+1,j);const a=steps*sides;idx.push(a,a+j,a+j+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return mesh(p,g,m);
 }
 function hand(p,sign,fist=false){
  const o=group(p),isRight=sign===1;
  sph(o,skin,0,-.008,.008,.077,.058,.096);
  sph(o,skin2,sign*.022,.017,.005,.055,.036,.078).rotation.z=sign*.15;
  sph(o,skin,-sign*.036,-.027,.029,.041,.032,.057).rotation.z=-sign*.26;
  for(let i=0;i<4;i++){
   const x=sign*((i-1.5)*(fist?.035:.036)),r=.0217-i*.00145,y=.014-.008*i,front=(fist?-.101:-.093)+(i===3?.014:i===0?.007:0),index=i===0&&isRight&&!fist;
   const a=[x*.83,y,-.040],b=[x,y+.014,front+.025],c=[x-sign*.008,y-(index?.006:.017),front],e=[x-sign*(index?.002:.018),y-(index?.024:.047),front+(index?-.008:.030)];
   const end=e.map((n,j)=>n+(n-c[j])*.19);
   softLimb(o,skin2,[a,b,c,e,end],[r*.92,r,r*.86,r*.57,.0026],9,13);
   if(!fist)sph(o,nail,e[0],e[1]+.008,e[2]-.002,r*.46,r*.21,r*.45);
  }
  const a=[-sign*.045,-.028,.040],b=[-sign*.077,-.025,.004],c=[-sign*(fist?.065:.072),fist?-.035:-.014,-.052],e=[-sign*(fist?.029:.030),fist?-.045:-.015,-.081];
  softLimb(o,skin,[a,b,c,e,[e[0]+sign*.009,e[1],e[2]+.002]],[.028,.028,.024,.017,.004],10,15);
  softLimb(o,skin,[[0,-.020,.050],[sign*.017,-.051,.105],[sign*.029,-.071,.168],[sign*.037,-.113,.244]],[.054,.055,.061,.068],13,14);
  softLimb(o,sleeves,[[sign*.034,-.103,.218],[sign*.043,-.123,.263],[sign*.075,-.183,.401],[sign*.130,-.276,.566]],[.070,.077,.100,.123],13,14);
  link(o,cuff,[sign*.035,-.106,.225],[sign*.042,-.122,.257],.074,.078);
  return o;
 }
 // Fictional art profiles. Coordinates are only decorative camera units.
 let kh46Materials;
 function propTexture(kind){
  const tex=document.createElement('canvas');tex.width=tex.height=128;
  const ctx=tex.getContext('2d');if(!ctx)return null;
  let seed=8729;
  function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  const img=ctx.createImageData(128,128);
  for(let y=0;y<128;y++)for(let x=0;x<128;x++){
   const i=(y*128+x)*4;let c;
   if(kind==='wood'){
    const p=y*.52+2.3*Math.sin(x*.082+y*.046)+1.6*Math.sin(x*.027-y*.094);
    c=174+24*Math.sin(p)+8*(rand()-.5);
    img.data[i]=c;img.data[i+1]=c*.70;img.data[i+2]=c*.48;
   }else{
    const diamond=kind==='polymer'?Math.abs(Math.sin((x+y)*.44)*Math.sin((x-y)*.44)):0;
    c=(kind==='steel'?194:145)+15*(rand()-.5)-diamond*26+3*Math.cos(y*1.9);
    img.data[i]=c;img.data[i+1]=c;img.data[i+2]=c;
   }
   img.data[i+3]=255;
  }
  ctx.putImageData(img,0,0);
  const t=new T.CanvasTexture(tex);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
 }
 function artMaterials(){
  if(kh46Materials)return kh46Materials;
  const steel=propTexture('steel'),grain=propTexture('wood'),poly=propTexture('polymer');
  const make=(color,roughness,metalness,map,relief=0)=>new T.MeshStandardMaterial({color,roughness,metalness,map,bumpMap:relief?map:null,bumpScale:relief});
  return kh46Materials={
   mid:make(0x53616a,.46,.59,steel),edge:make(0x929da3,.37,.65,steel),dark:make(0x35434b,.55,.54,steel),
   poly:make(0x4d504e,.87,.03,poly,.005),wood:make(0x9a7f68,.79,.02,grain,.0018),
   recess:mat(0x15191b,.78,.1),ivory:mat(0xcec2a0,.64,.08),accent:mat(0x695e47,.53,.55)
  };
 }
 function profile(p,material,rings){
  // The 8-sided rings and shoulder transitions create sculpted surfaces, not stacked boxes.
  const v=[],uv=[],ix=[];
  for(let i=0;i<rings.length;i++){
   const [z,w,h,y,r=.20]=rings[i],a=w/2,b=h/2,k=Math.min(a,b)*r;
   const ring=[[-a+k,-b],[-a,-b+k],[-a,b-k],[-a+k,b],[a-k,b],[a,b-k],[a,-b+k],[a-k,-b]];
   for(let j=0;j<8;j++){v.push(ring[j][0],y+ring[j][1],z);uv.push(j/8,i/(rings.length-1));}
  }
  for(let i=0;i<rings.length-1;i++)for(let j=0;j<8;j++){
   const a=i*8+j,b=i*8+(j+1)%8;ix.push(a,b,a+8,b,b+8,a+8);
  }
  for(let j=1;j<7;j++){ix.push(0,j+1,j);const k=(rings.length-1)*8;ix.push(k,k+j,k+j+1);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  return mesh(p,g,material);
 }
 function strap(p,m,points,r){
  const curve=new T.CatmullRomCurve3(points.map(a=>V(...a)));
  return mesh(p,new T.TubeGeometry(curve,12,r,7,false),m);
 }
 function rivet(p,m,s,x,y,z){const o=mesh(p,rod,m,s*x,y,z,.013,.008,.013);o.rotation.z=Math.PI/2;}
 function faceInset(p,m,x,y,z,r){
  // A shallow dark graphic, intentionally not an interior or working mechanism.
  const rim=mesh(p,new T.TorusGeometry(r,.007,8,20),m.edge,x,y,z);
  const disc=mesh(p,new T.CircleGeometry(r-.004,20),m.recess,x,y,z+.002);
  disc.rotation.y=Math.PI;return rim;
 }
 function mark(p,s,x,y,z,word){
  const c=document.createElement('canvas');c.width=256;c.height=48;
  const ctx=c.getContext('2d');if(!ctx)return;
  ctx.fillStyle='#cec5ad';ctx.font='600 23px monospace';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(word,128,24);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;
  const o=mesh(p,new T.PlaneGeometry(.15,.027),new T.MeshBasicMaterial({map:t,transparent:true,opacity:.56,depthWrite:false}),s*x,y,z);
  o.rotation.y=s*Math.PI*.5;
 }
 function modelProp(p,slot){
  const m=artMaterials();let z=-.42;
  if(slot===0){
   profile(p,m.mid,[[.140,.139,.087,.119],[.113,.164,.105,.122],[-.112,.174,.112,.117],[-.255,.158,.091,.115],[-.401,.112,.071,.114],[-.420,.101,.059,.114]]);
   body(p,m.dark,0,.060,-.104,.144,.071,.441,.017);
   body(p,m.poly,0,-.072,.051,.116,.239,.164,.026).rotation.x=-.25;
   body(p,m.edge,0,-.199,.088,.111,.023,.124,.007).rotation.x=-.18;
   for(const s of [-1,1]){
    body(p,m.recess,s*.076,.135,-.154,.010,.026,.170,.005);
    for(let k=0;k<6;k++)body(p,m.dark,s*.080,.131,.095-.014*k,.008,.055,.010,.003).rotation.x=-.22;
    rivet(p,m.edge,s,.064,.042,.061);mark(p,s,.085,.105,-.186,'MH30 · 09');
   }
  }else if(slot===1){
   z=-.81;
   profile(p,m.mid,[[.286,.102,.083,.077],[.205,.157,.112,.102],[-.088,.176,.124,.11],[-.284,.132,.101,.102],[-.558,.129,.067,.106],[-.656,.080,.059,.106],[-.787,.067,.056,.106],[-.806,.071,.056,.106]]);
   body(p,m.poly,0,.057,.230,.113,.102,.172,.018);
   body(p,m.poly,0,.022,-.428,.136,.094,.277,.024);
   body(p,m.poly,0,-.087,.019,.106,.206,.143,.025).rotation.x=-.23;
   body(p,m.dark,0,-.104,-.236,.116,.207,.168,.03).rotation.x=.24;
   for(let k=0;k<11;k++)body(p,m.dark,0,.169,-.052-.040*k,.094,.026,.024,.006);
   for(const s of [-1,1]){
    for(let k=0;k<6;k++)body(p,m.recess,s*.068,.050,-.322-.031*k,.010,.023,.020,.005).rotation.x=-.26;
    rivet(p,m.edge,s,.085,.097,-.070);mark(p,s,.088,.104,-.142,'ROADLINE');
   }
  }else if(slot===7){
   z=-.50;
   profile(p,m.dark,[[.136,.119,.107,.086],[.061,.153,.131,.086],[-.179,.133,.111,.098],[-.272,.082,.091,.108],[-.471,.081,.082,.108],[-.500,.073,.075,.108]]);
   body(p,m.wood,0,-.069,.041,.122,.231,.162,.04).rotation.x=-.31;
   for(const s of [-1,1]){body(p,m.dark,s*.058,-.116,.065,.018,.118,.100,.014).rotation.x=-.31;rivet(p,m.accent,s,.061,-.109,.063);}
   body(p,m.accent,0,.143,-.116,.126,.020,.072,.007);
  }else if(slot===8){
   z=-.93;
   profile(p,m.mid,[[.220,.144,.125,.069],[.090,.188,.146,.084],[-.255,.174,.110,.102],[-.504,.105,.078,.108],[-.823,.089,.064,.108],[-.930,.081,.061,.108]]);
   body(p,m.wood,0,-.046,.176,.152,.153,.398,.039).rotation.x=.18;
   body(p,m.poly,0,-.080,.343,.155,.128,.065,.027);
   body(p,m.wood,0,.025,-.540,.166,.117,.286,.039);
   for(let k=0;k<8;k++)body(p,m.wood,0,.020,-.434-.030*k,.173,.109,.015,.011);
   for(const s of [-1,1]){rivet(p,m.edge,s,.091,.089,-.059);mark(p,s,.086,.101,-.151,'GHAT · 12');}
  }
  const long=slot===1||slot===8;
  strap(p,m.dark,[[0,.023,-.065],[0,-.058,-.099],[0,-.090,-.048],[0,-.080,.012]],long?.014:.012);
  faceInset(p,m,0,.109,z-.011,long?.031:.033);
  const rear=slot===8?-.04:.025,near=z+.04;
  for(const s of [-1,1]){
   brick(p,m.dark,s*.034,.201,rear,.024,.033,.042);
   brick(p,m.edge,s*.034,.219,rear+.019,.013,.005,.008);
  }
  body(p,m.dark,0,.191,near,.023,.036,.046,.006);
  body(p,m.ivory,0,.212,near+.025,.011,.006,.008,.003);
  return z;
 }
 function newArt(slot){
  const p=group(prop);p.name='kh46-game-prop-'+slot;
  // Original decorative silhouettes. The same props are cloned into the TPS game layer.
  let z;
  if(guns.has(slot))z=modelProp(p,slot);
  else if(slot===2){z=-.67;link(p,warm,[0,0,.20],[0,.045,z],.05,.079);body(p,brass,0,.048,z+.03,.140,.115,.258,.039);}
  else if(slot===3){z=-.45;body(p,carbon,0,-.012,.005,.104,.085,.255,.03);body(p,silver,0,.012,-.24,.142,.051,.385,.028);body(p,teal,0,.002,-.044,.204,.061,.055,.020);}
  else if(slot===4){z=-.30;sph(p,teal,0,.067,-.18,.105,.145,.112);body(p,silver,0,.176,-.182,.113,.072,.097,.018);}
  else if(slot===5){z=-.29;mesh(p,tip,graphite,0,.1,-.15,.13,.124,.13);body(p,brass,0,.206,-.151,.102,.037,.074,.012);}
  else {z=-.28;sph(p,rose,0,.07,-.14,.081,.125,.081);body(p,brass,0,.18,-.14,.070,.065,.068,.017);}
  p.userData.muzzleZ=z-.063;p.userData.sightY=.217;p.visible=false;return p;
 }
 function build(){
  sc=new T.Scene();cam=new T.PerspectiveCamera(50,1,.01,8);sc.add(cam);rig=group(cam);rig.name='viewmodelGroup';
  prop=group(rig);right=group(rig);left=group(rig);sleeves=mat(0x923044,.87);
  right.userData.grip=hand(right,1);left.userData.grip=hand(left,-1);
  right.userData.fist=hand(right,1,true);left.userData.fist=hand(left,-1,true);
  const hemi=new T.HemisphereLight(0xdfedff,0x837278,1.83),key=new T.DirectionalLight(0xffe7cd,1.58),softFill=new T.DirectionalLight(0xc5ddfb,.71),rim=new T.DirectionalLight(0xb1ccd3,.41);key.position.set(-1.4,1.8,2.1);softFill.position.set(1.4,-.2,1.5);rim.position.set(-.6,1.3,-2);sc.add(hemi,key,softFill,rim);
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
  for(const k of ['leftGrip','rightGrip'])if(validGrip(displayAnchors[k]))p.userData[k]=displayAnchors[k].slice();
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
  const fist=slot==null,po=art.get(slot),sid=1-aim*.96,carryYaw=guns.has(slot)?(slot===0||slot===7?.245:.167):.084,cfg=window.kh41CombatConfig?.(slot),h=cfg?.hipPos??[.245,-.297,-1.16],a=cfg?.adsPos??[0,-.217,-1.16],sySight=(po?.userData.sightY??-a[1])*portrait;
  rig.scale.setScalar(portrait);
  rig.position.set((fist?0:h[0]*(1-aim)+a[0]*aim)*portrait+sx*sid+Math.sin(step*.5)*.032*walk*sid,
   (fist?-.137:(h[1]+(guns.has(slot)?.034:0))*(1-aim))*portrait-aim*sySight+sy*sid+Math.sin(step)*(.010+.025*walk)*sid-.075*(1-boot)-dip*.19,
   (h[2]*(1-aim)+a[2]*aim)+recoil*.095+(s.run?.027:0)*sid);
  rig.rotation.set(sy*.70*sid+recoil*.132+dip*.23+(s.run?.06:0)*sid+(fist?0:.032*sid),sx*.60*sid-dip*.20+(fist?0:carryYaw*sid),roll*sid-(guns.has(slot)?.052*sid:0)+Math.cos(step*.5)*walk*.024*sid-dip*.33);
  if(s.sleeveColor!=null)sleeves.color.set(s.sleeveColor);
  right.userData.grip.visible=left.userData.grip.visible=!fist;right.userData.fist.visible=left.userData.fist.visible=fist;
  if(fist){left.visible=true;boxPose(s.boxing);flash.visible=false;}
  else{
   prop.visible=true;
   const [defaultRight,defaultLeft]=handFit[slot]||[[.068,-.134,.108],[-.074,-.118,-.095]];
   const R=po?.userData.rightGrip||defaultRight,L=po?.userData.leftGrip||defaultLeft,long=slot===1||slot===8;
   right.position.set(...R);right.rotation.set(-.167,.042,-.087);
   left.visible=long||((slot===0||slot===7)&&aim>.27);
   left.position.set(L[0]-.036*dip,L[1]-.105*dip,L[2]+.034*dip);
   left.rotation.set(-.36+dip*.34,Math.PI*.43,long?.88:1.05);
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
