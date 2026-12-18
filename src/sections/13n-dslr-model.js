// Original procedural DSLR and articulated grips. Viewmodel never enters scene captures.
(()=>{
 let sc,cam,rig,index,lcd,phase=0,lastYaw,lastPitch,sx=0,sy=0,roll=0,bob=0,kick=0;
 const cl=(n,a,b)=>Math.max(a,Math.min(b,n)),d=(a,b,s,dt)=>a+(b-a)*(1-Math.exp(-s*dt)),wrap=n=>Math.atan2(Math.sin(n),Math.cos(n));
 function build(){
  sc=new T.Scene();cam=new T.PerspectiveCamera(42,1,.04,12);rig=new T.Group();sc.add(rig);
  const fill=new T.HemisphereLight(0xf5f2ec,0x71859c,2.05),key=new T.DirectionalLight(0xffecd7,2.3),edge=new T.DirectionalLight(0xb6e4ff,.67);
  key.position.set(-2,4,3);edge.position.set(1,-.4,-2);sc.add(fill,key,edge);
  const mat=(color,roughness=.62,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness}),
  body=mat(0x23252a,.49),rubber=mat(0x111419,.88),silver=mat(0x828c97,.29,.54),dark=mat(0x34414a,.44,.30),glass=mat(0x17333c,.19,.42),light=mat(0xc2ccc9),red=mat(0xa83d33),skin=mat(0xaf795d,.73),finger=mat(0xb68063,.69),nail=mat(0xd2a08a,.56),sleeve=mat(0x9d2940,.85);
  const sphere=new T.SphereGeometry(1,12,9),mk=(p,g,m,x,y,z)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o;};
  const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o;};
  const pill=(p,m,x,y,z,a,b,c)=>{const o=mk(p,sphere,m,x,y,z);o.scale.set(a,b,c);return o;};
  const box=(p,m,x,y,z,w,h,l)=>mk(p,new T.BoxGeometry(w,h,l),m,x,y,z);
  const rounded=(p,m,x,y,z,w,h,l,r=.04)=>{const s=new T.Shape(),a=-w/2,b=w/2,c=-h/2,e=h/2;
   s.moveTo(a+r,c);s.lineTo(b-r,c);s.quadraticCurveTo(b,c,b,c+r);s.lineTo(b,e-r);s.quadraticCurveTo(b,e,b-r,e);s.lineTo(a+r,e);s.quadraticCurveTo(a,e,a,e-r);s.lineTo(a,c+r);s.quadraticCurveTo(a,c,a+r,c);
   const g=new T.ExtrudeGeometry(s,{depth:l,steps:1,curveSegments:4,bevelEnabled:false});g.translate(0,0,-l/2);return mk(p,g,m,x,y,z);};
  const cy=(p,m,x,y,z,r,q,h,n=24)=>mk(p,new T.CylinderGeometry(r,q,h,n),m,x,y,z);
  const cz=(p,m,x,y,z,r,q,h,n)=>{const o=cy(p,m,x,y,z,r,q,h,n);o.rotation.x=PI/2;return o;};
  const link=(p,m,a,b,r,t)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A),o=cy(p,m,...A.lerp(B,.5).toArray(),t,r,v.length(),10);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o;};
  function digit(g,pts,r){for(let i=1;i<pts.length;i++){const a=r*(1-(i-1)*.13),b=r*(1-i*.13);link(g,finger,pts[i-1],pts[i],a,b);pill(g,finger,...pts[i],b,b,b);}const f=pts.at(-1);pill(g,nail,f[0],f[1]+r*.36,f[2]+r*.48,r*.49,r*.33,r*.44);}
  const b=group(rig);
  rounded(b,body,-.025,0,0,1.04,.61,.34,.087);rounded(b,rubber,.503,-.025,-.061,.253,.595,.425,.074);
  rounded(b,dark,-.026,.299,-.04,1.02,.075,.28,.027);rounded(b,body,-.13,.365,-.028,.32,.162,.275,.055);
  rounded(b,rubber,-.13,.354,.146,.216,.112,.058,.025);rounded(b,glass,-.13,.354,.18,.143,.061,.010,.011);
  rounded(b,silver,-.13,.372,-.021,.134,.013,.124,.003);rounded(b,dark,-.126,-.025,.176,.682,.435,.045,.028);
  rounded(b,rubber,-.126,-.026,.202,.628,.380,.022,.018);lcd=mat(0x0d2928,.32,.16);lcd.emissive.setHex(0x1f3941);
  rounded(b,lcd,-.126,-.026,.217,.587,.343,.011,.012);
  for(const a of [-1,1])for(const s of [-1,1]){box(b,light,-.126+a*.111,-.024+s*.059,.224,.024,.0028,.0025);box(b,light,-.126+a*.122,-.024+s*.047,.224,.003,.024,.0025);}
  box(b,light,.104,.113,.224,.031,.013,.002);box(b,light,.123,.113,.224,.005,.006,.002);box(b,red,-.382,.119,.224,.007,.006,.002);
  for(const [x,y,r] of [[.26,.158,.023],[.34,.155,.024],[.288,.078,.022],[.29,-.175,.025],[.38,-.163,.018],[-.47,.159,.021],[-.47,.083,.018]])cz(b,silver,x,y,.194,r,r,.022,12);
  cz(b,rubber,.289,-.054,.19,.074,.079,.026,20);cz(b,dark,.289,-.054,.21,.049,.051,.012,18);cz(b,silver,.289,-.054,.219,.013,.013,.006,12);
  for(const [x,z,r,h] of [[.39,-.01,.076,.044],[-.396,-.062,.084,.055],[.532,-.163,.048,.027]]){cy(b,rubber,x,.328,z,r,r,h,22);for(let i=0;i<16;i++){const a=2*PI*i/16;pill(b,dark,x+Math.cos(a)*r,.33,z+Math.sin(a)*r,.007,h*.32,.007);}}
  cy(b,silver,.532,.347,-.163,.036,.035,.013,20);
  const lens=group(b,-.105,-.021,-.228);
  cz(lens,silver,0,0,-.003,.239,.239,.069);cz(lens,body,0,0,-.117,.226,.241,.182);cz(lens,rubber,0,0,-.249,.238,.238,.106);cz(lens,body,0,0,-.352,.259,.236,.102);cz(lens,dark,0,0,-.404,.259,.259,.031);cz(lens,glass,0,0,-.427,.211,.211,.013);
  for(let i=0;i<20;i++){const a=2*PI*i/20;pill(lens,dark,.238*Math.cos(a),.238*Math.sin(a),-.249,.006,.006,.044);}
  const right=group(rig,.557,-.064,.015);
  pill(right,skin,.052,-.087,.005,.127,.207,.118);pill(right,skin,.032,.032,.10,.076,.106,.052);
  link(right,skin,[.215,-.589,.204],[.089,-.209,.082],.112,.081);link(right,sleeve,[.325,-.804,.306],[.167,-.426,.164],.155,.122);
  digit(right,[[.091,.080,.057],[.008,.119,.131],[-.088,.104,.119],[-.133,.078,.076]],.043);
  for(let i=0;i<3;i++)digit(right,[[.092,.025-i*.063,-.016],[.100,.027-i*.066,-.116],[.064,.037-i*.068,-.209],[-.020,.048-i*.066,-.216]],.037-i*.003);
  index=group(right,0,.108,-.135);digit(index,[[.074,0,0],[.084,.120,-.005],[.042,.164,-.020],[-.013,.171,-.028]],.039);
  const left=group(rig,-.424,-.283,-.102);pill(left,skin,.014,-.015,-.009,.103,.096,.145);pill(left,skin,.067,.008,-.058,.087,.071,.135);
  link(left,skin,[-.203,-.486,.365],[-.071,-.082,.061],.112,.081);link(left,sleeve,[-.319,-.713,.532],[-.132,-.282,.198],.157,.122);
  digit(left,[[-.045,.007,-.011],[-.104,.076,-.048],[-.108,.148,-.088],[-.088,.166,-.111]],.045);
  for(let i=0;i<4;i++)digit(left,[[.035+i*.039,-.010,-.074-i*.020],[.066+i*.045,-.022,-.163-i*.027],[.074+i*.045,.022,-.233-i*.026],[.064+i*.043,.067,-.265-i*.023]],.038-i*.003);
  function batch(parent,except){
   parent.updateMatrixWorld(true);const inv=parent.matrixWorld.clone().invert(),groups=new Map();
   parent.traverse(o=>{if(!o.isMesh||except&&o.parent===except)return;
    if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(o);});
   for(const [m,meshes] of groups){
    const p=[],n=[],indices=[];let base=0;
    for(const o of meshes){const g=o.geometry,a=g.getAttribute('position'),b=g.getAttribute('normal'),ix=g.index;
     const w=inv.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(w),v=new T.Vector3();
     for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(w);p.push(v.x,v.y,v.z);v.fromBufferAttribute(b,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);}
     for(let i=0;i<(ix?.count??a.count);i++)indices.push(base+(ix?ix.getX(i):i));base+=a.count;o.removeFromParent();
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(indices);parent.add(new T.Mesh(g,m));
   }
  }
  batch(rig,index);batch(index,null);
 }
 const size=new T.Vector2();
 function reset(){lastYaw=lastPitch=undefined;sx=sy=roll=bob=kick=phase=0;}
 function draw(dt,s={}){
  if(!s.active){if(lastYaw!==undefined)reset();return false;}if(!sc)build();
  dt=cl(Number(dt)||1/60,.001,.05);const y=Number(s.yaw)||0,p=Number(s.pitch)||0,amount=typeof s.walking==='number'?cl(s.walking,0,1):+!!s.walking,run=+!!s.sprinting;
  const dx=lastYaw===undefined?0:wrap(y-lastYaw),dy=lastPitch===undefined?0:p-lastPitch;lastYaw=y;lastPitch=p;
  sx=d(sx,cl(-dx*6,-.11,.11),13,dt);sy=d(sy,cl(dy*6,-.092,.092),13,dt);roll=d(roll,cl(-dx*3.6,-.105,.105),10,dt);bob=d(bob,amount,10,dt);phase=s.steady?0:(phase+dt*(bob>.05?7.8+run*3:2.1))%628;
  kick=d(kick,cl(Number(s.shutter)||0,0,1),s.shutter?24:17,dt);const zoom=cl(Number(s.zoom)||0,0,1);
  renderer.getDrawingBufferSize(size);const aspect=size.x/Math.max(1,size.y);if(Math.abs(cam.aspect-aspect)>.002){cam.aspect=aspect;cam.updateProjectionMatrix();}
  const scale=cl(aspect/.94,.39,1);rig.scale.setScalar(scale);
  rig.position.set(sx+Math.sin(phase*.50)*bob*.044,-.47*scale+sy+Math.sin(phase)*(.013+bob*.018)-kick*.034,-2.16+zoom*.085+kick*.035);
  rig.rotation.set(-.18+sy*.9+Math.sin(phase)*(.01+bob*.015)-kick*.065,-.076+sx*.7,roll+Math.cos(phase*.50)*bob*.018);
  index.rotation.x=-kick*.20;lcd.emissiveIntensity=.24+kick*.60;
  const auto=renderer.autoClear,expo=renderer.toneMappingExposure;
  try{renderer.toneMappingExposure=1;renderer.autoClear=false;renderer.clearDepth();renderer.render(sc,cam);}finally{renderer.autoClear=auto;renderer.toneMappingExposure=expo;}
  return true;
 }
 window.kh30ViewModel={draw,reset};
})();
