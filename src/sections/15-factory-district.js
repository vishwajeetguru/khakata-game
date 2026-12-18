await kh24Phase(92,'Connecting Akola','Preparing the industrial district and its roads.');
// V21 — east of Gawarguru Farms, a physically connected industrial district.
const kh21District=group(street),kh21Z=-42;
const kh21Shore=trace([[249,-48],[252,-76],[266,-96],[298,-108],[338,-106],[367,-94],[385,-65],[383,-26],[371,7],[346,17],[306,15],[267,3],[248,-17]],true,110);
window.khDistrictMapPath=kh21Shore;
const kh21GrassBefore=v8GrassEligible;
v8GrassEligible=(u,v)=>{if(u>334&&u<366&&v>-27&&v<9||u>272&&u<288&&v>-35&&v<-23||u>299&&u<315&&v>-61&&v<-47)return false;return kh21GrassBefore(u,v);};
v8GrassCache.clear();
const kh21Inside=(u,v)=>{let yes=false;for(let i=1;i<kh21Shore.length;i++){let [a,b]=kh21Shore[i-1],[c,d]=kh21Shore[i];if(b>v!==d>v&&u<a+(c-a)*(v-b)/(d-b))yes=!yes;}return yes;};
const kh21OldInland=inland;
inland=(u,v)=>kh21OldInland(u,v)||kh21Inside(u,v)||(u>=205&&u<=268&&Math.abs(v-kh21Z)<=4.05);
const kh21Deck=u=>u<209||u>265?0:u<223?1.75*(u-209)/14:u<=251?1.75:1.75*(265-u)/14;
const kh21OldRidge=ridgeSample;
ridgeSample=(u,v)=>u>=209&&u<=265&&Math.abs(v-kh21Z)<4.7?kh21Deck(u):kh21Inside(u,v)?0:kh21OldRidge(u,v);
const kh21Concrete=finish('block',0x8b8a7e),kh21Rust=mat(0x854c35,.87),kh21Steel=mat(0x515d60,.62),kh21Roof=mat(0x606965,.79),kh21Dark=mat(0x22292b,.85),kh21Ground=finish('block',0x9a8e71),kh21Window=mat(0x45575b,.35),kh21Red=mat(0xa44c35,.79);
const kh21Windows=mat(0x687d81,.32),kh21Yellow=mat(0xd7b04e,.75);
const kh21Shape=new T.Shape(kh21Shore.map(([u,v])=>new T.Vector2(u,-v)));
mesh(kh21District,new T.ShapeGeometry(kh21Shape),kh21Ground,0,-.035,0,-PI/2);
for(let i=0;i<kh21Shore.length;i+=3){const [u,v]=kh21Shore[i];cyl(kh21District,0x8a8271,u,-.21,v,2,2.7,.34,8);}
function kh21Road(path,width=7.4,villageStyle=false){
 const pts=trace(path,false,Math.max(3,Math.ceil(path.slice(1).reduce((n,[a,b],i)=>n+Math.hypot(a-path[i][0],b-path[i][1]),0))));
 const vertices=[],uv=[],indices=[];
 for(let i=0;i<pts.length;i++){const [u,v]=pts[i],[a,b]=pts[Math.max(i-1,0)],[c,d]=pts[Math.min(i+1,pts.length-1)],len=Math.hypot(c-a,d-b)||1;
  for(const s of [-1,1])vertices.push(u-s*(d-b)/len*width/2,ridgeHeight(u,v)+.028,v+s*(c-a)/len*width/2),uv.push((s+1)/2,i/5);
  if(i){let j=i*2;indices.push(j-2,j-1,j,j,j-1,j+1);}
 }
 const geo=new T.BufferGeometry();geo.setIndex(indices);geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();
 let surface=wetTar;if(villageStyle&&wet[0]?.material?.isShaderMaterial){const n=geo.attributes.position.count,col=[],info=[];for(let i=0;i<n;i++){col.push(wetTar.color.r,wetTar.color.g,wetTar.color.b);info.push(6,.46,0);}geo.setAttribute("albedo",new T.Float32BufferAttribute(col,3));geo.setAttribute("info",new T.Float32BufferAttribute(info,3));surface=wet[0].material;}
 const m=mesh(kh21District,geo,surface,0,0,0);m.receiveShadow=true;wet.push(m);trails.push([width,pts,false]);return pts;
}
// Continuous asphalt across the formerly blocked mill lane.
kh21Road([[-31,-36],[-41,-30],[-53,-34],[-61,-32]],4.3,true);
const kh21Approach=kh21Road([[195,-42],[204,-42],[209,-42],[223,-42],[251,-42],[265,-42],[281,-42],[307,-42],[335,-42],[362,-42]]);
kh21Road([[280,-42],[280,-30],[280,-24]],5.6);
kh21Road([[307,-42],[307,-49]],5.6);
kh21Road([[350,-42],[350,-30],[350,-24]],5.6);
kh21Road([[274,-42],[274,-67],[274,-94],[320,-94],[362,-94],[362,-42]],5.4);
// Bridge beams and parapets follow the same road deck and ridge sampler.
for(let u=210;u<265;u+=2){let mid=u+.9,h=kh21Deck(mid),slope=Math.atan2(kh21Deck(u+2)-kh21Deck(u),2),g=group(kh21District,mid,h-.11,kh21Z);g.rotation.z=slope;
 box(g,kh21Concrete,0,-.12,0,2.04,.28,8.55);
 for(let q of [-1,1]){box(g,kh21Concrete,0,.22,q*4.05,2.04,.64,.24);box(g,kh21Steel,0,.65,q*4.05,2.04,.09,.10);if(Math.round(u)%8===2)box(g,kh21Steel,0,.45,q*4.05,.11,.50,.11);}
}
for(let q of [-1,1])block(237,kh21Z+q*4.12,56,.23);
for(const u of [224,238,251]){box(kh21District,kh21Concrete,u,-.24,-42,2.2,3.55,2.2);box(kh21District,kh21Concrete,u,1.36,-42,3.4,.54,8.8);}
for(let u=215;u<263;u+=12){let h=kh21Deck(u);cyl(kh21District,kh21Steel,u,h+2,-38.15,.045,.09,4,8);box(kh21District,kh21Yellow,u,h+4,-38.45,.55,.12,.22);}
// Independent industrial buildings, not modifications to the existing farm.
function kh21Footprint(u,v,w,d,h,kind='factory'){block(u,v,w,d);v13VillageFootprints.push({x:u,z:v,w,d,h,type:kind});}
function kh21Factory(u,v,w,d,h,label){
 const g=group(kh21District,u,0,v);
 box(g,kh21Concrete,0,.18,0,w+.62,.36,d+.62);
 box(g,kh21Red,0,h/2,0,w,h,d);
 box(g,kh21Concrete,0,h-.2,0,w+.15,.42,d+.15);
 for(let s of [-1,1]){box(g,kh21Roof,0,h+.86,s*d*.25,w+.8,.25,d*.56,s*.16);for(let a=-w/2+1.3;a<w/2;a+=3.7){box(g,kh21Concrete,a,h*.46,s*(d/2+.035),.28,h*.85,.22);box(g,kh21Dark,a+1.5,h*.69,s*(d/2+.08),2.43,1.65,.13);box(g,kh21Windows,a+1.5,h*.69,s*(d/2+.16),2.20,1.42,.04);for(let j=-1;j<=1;j++)box(g,kh21Steel,a+1.5+j*.72,h*.69,s*(d/2+.20),.057,1.52,.04);}}
 for(let a of [-w*.23,w*.23]){box(g,kh21Dark,a,1.65,d/2+.12,w*.32,3.3,.16);for(let j=0;j<10;j++)box(g,kh21Steel,a,.17+j*.33,d/2+.22,w*.31,.045,.075);box(g,kh21Concrete,a,3.48,d/2+.55,w*.37,.25,1.3);}
 banner(g,label,0,h-.74,d/2+.14,Math.min(w*.8,15),.9,'#343c39','#e8d8ad');
 for(let j=0;j<2;j++){const x=w*.29+j*2.6;cyl(g,kh21Rust,x,h+4,0,.58,.8,8.5,12);cyl(g,kh21Steel,x,h+8.2,0,.68,.68,.20,12);for(let l=0;l<3;l++)cyl(g,kh21Concrete,x,h+1+l*2.7,0,.68,.68,.23,12);}
 kh21Footprint(u,v,w+.5,d+.5,h+2);
}
kh21Factory(292,-76,30,23,8.2,'KHAKATA TEXTILE WORKS • 1978');
kh21Factory(339,-76,32,23,10,'OLD ENGINEERING & FOUNDRY');
for(let i=0;i<4;i++){const u=317+i*4.5,v=-81;cyl(kh21District,kh21Steel,u,2.4,v,1.6,1.6,4.8,20);cyl(kh21District,kh21Roof,u,4.85,v,1.5,1.6,.32,16);block(u,v,3.3,3.3);}
for(let i=0;i<8;i++){let u=286+(i%4)*3.2,v=-58-Math.floor(i/4)*2.2;box(kh21District,timber,u,.6,v,2.6,1.2,1.65);for(let z of [-.8,.8])box(kh21District,kh21Steel,u,.65,v+z,2.66,.12,.06);block(u,v,2.6,1.65);}
// Ammo counter with accessible exterior pickup porch.
const kh21Shop={x:307,z:-53,door:[307,-48]};
{
 const g=group(kh21District,307,0,-55.5);box(g,kh21Concrete,0,.12,0,13,.24,7.8);
 box(g,kh21Concrete,0,1.7,-3.6,13,3.4,.26);for(let q of [-1,1])box(g,kh21Red,q*6.35,1.7,0,.25,3.4,7.2);
 box(g,kh21Roof,0,3.62,0,13.6,.37,8.2);box(g,kh21Rust,0,3.12,3.85,13.4,.25,.34);
 for(let u of [-5.8,5.8])box(g,kh21Steel,u,1.6,3.55,.18,3.2,.18);
 box(g,timber,0,.68,2.2,9.6,1.35,1.2);box(g,kh21Dark,0,1.39,2.2,9.8,.11,1.28);
 for(let i=0;i<6;i++){box(g,kh21Steel,-4.5+i*1.8,.4,-2.45,1.45,.8,.8);box(g,kh21Yellow,-4.5+i*1.8,.68,-2.0,.63,.14,.035);}
 banner(g,'आयुध एवं एम्युनिशन • ARMOURY',0,3.32,4.01,12.5,.65,'#252b29','#f2ce75');
 block(307,-56,13,5.8);v13VillageFootprints.push({x:307,z:-55.5,w:13,d:7.8,h:3.8,type:'shop'});
}
// District trauma centre. Ambulances can enter the open apron south of the
// road; the hospital is a separate, visible destination and return point.
const kh21Hospital={x:280,z:-17,bay:[280,-30],door:[280,-24]};
{
 const g=group(kh21District,280,0,-14);box(g,0xe2e0d8,0,2.65,0,19,5.3,17);box(g,0x8da7a8,0,5.44,0,19.6,.32,17.6);
 box(g,kh21Steel,0,2.2,-8.57,5,4.4,.13);box(g,kh21Windows,0,2.2,-8.65,4.6,4.1,.05);
 for(let a of [-7,-4,4,7])for(let y of [1.45,3.9]){box(g,kh21Steel,a,y,-8.56,2.15,1.25,.13);box(g,kh21Windows,a,y,-8.64,1.94,1.08,.08);}
 box(g,0x9da7a5,0,3,-10,8.8,.24,3.4);for(let a of [-4,4])box(g,kh21Concrete,a,1.46,-11,.3,2.92,.3);
 const sign=group(g,0,4.89,-8.78);sign.rotation.y=PI;banner(sign,'DISTRICT TRAUMA CENTRE',0,0,0,16,.7,'#e8e4d8','#8c2827');
 box(g,0xc53230,-7.8,5.91,-8.45,.37,1.3,.16);box(g,0xc53230,-7.8,5.91,-8.45,1.3,.37,.16);
 box(kh21District,kh21Concrete,280,.04,-29,14,.09,10);for(let a of [-5,5])box(kh21District,0xf1e5c1,280+a,.095,-29,.13,.016,8);
 kh21Footprint(280,-14,19,17,5.6,'hospital');
}
// Range: targets face a well-defined marked firing line and a solid backstop.
const kh21Range={x:350,z:-20,targets:[],hits:0,shots:0};
{
 const g=group(kh21District,350,0,-9);box(g,kh21Concrete,0,.04,0,29,.08,34);
 box(g,kh21Dark,0,2,14,29,4,.7);block(350,5,29,.7);
 for(let q of [-1,1]){box(g,kh21Concrete,q*14.7,1.0,0,.4,2,34);block(350+q*14.7,-9,.4,34);}
 for(let i=0;i<5;i++){let a=-10+i*5;box(g,kh21Steel,a,.8,8,.105,1.6,.12);let frame=group(g,a,1.45,7.95);frame.rotation.y=PI;box(frame,kh21Steel,0,0,0,1.26,1.45,.09);
  for(let [r,c] of [[.57,0xe5cf9e],[.43,0x4b5654],[.31,0xdfc66f],[.17,0xac4f36],[.065,0xf4e3c0]]){let disc=mesh(frame,new T.CircleGeometry(r,32),new T.MeshStandardMaterial({color:c,roughness:.84}),0,0,.058+(0.58-r)*.025);disc.material.side=T.DoubleSide;}
  kh21Range.targets.push({root:frame,point:new T.Vector3(350+a,1.45,-1.05),hits:0,flash:0});
 }
 for(let i=0;i<5;i++){let a=-10+i*5;box(g,kh21Yellow,a,.098,-15,3.3,.018,.17);box(g,kh21Steel,a,1.11,-16,3.2,.11,.7);}
 banner(g,'TARGET PRACTICE • SHOOTING RANGE',0,3.06,-16.9,15,.65,'#343932','#f1d27b');
}
// Original small civic fountains: animated water arcs, basin, and collision.
const kh21Fountains=[];
function kh21Fountain(u,v,r,label){
 const g=group(kh21District,u,ridgeHeight(u,v),v),water=new T.MeshStandardMaterial({color:0x559bab,roughness:.19,metalness:.16,transparent:true,opacity:.82});
 cyl(g,kh21Concrete,0,.18,0,r+.3,r+.35,.36,40);cyl(g,water,0,.40,0,r-.23,r-.23,.05,48);
 const rim=mesh(g,new T.TorusGeometry(r,.16,9,48),kh21Concrete,0,.51,0,PI/2);cyl(g,kh21Concrete,0,.62,0,.28,.48,.75,16);cyl(g,kh21Concrete,0,1.05,0,.43,.35,.19,16);
 const n=72,points=new Float32Array(n*3),geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(points,3));
 const jets=new T.Points(geo,new T.PointsMaterial({color:0xbce7eb,size:.075,transparent:true,opacity:.88,sizeAttenuation:true}));g.add(jets);
 kh21Fountains.push({g,geo,points,r,n});block(u,v,r*2+.3,r*2+.3);lifePlace(label,u+r+1.7,v,PI/2);
}
const kh21FountainSpot=[[10,-7],[-11,-6],[12,-21],[-12,-21],[16,-8],[-16,-8]].find(([u,v])=>clearAt(u,v,2.2,null)&&!roadNear(u,v,1.1))||[326,-25];
kh21Fountain(...kh21FountainSpot,1.55,'Chowk water fountain');
if(kh21FountainSpot[0]!==326)kh21Fountain(326,-24,2.0,'Industrial plaza fountain');
else kh21Fountain(-75,303,1.4,'Akola park fountain');
// A recognisable telecom lattice mast with antenna arrays, cabinet and beacon.
{
 const u=369,v=-63,g=group(kh21District,u,0,v),steel=mat(0x737c7d,.58),H=26;
 box(g,kh21Concrete,0,.20,0,4.2,.4,4.2);for(let y=0;y<H;y+=3.1){const r1=1.65*(1-y/H)+.25,r2=1.65*(1-Math.min(H,y+3.1)/H)+.25;
  for(const q of [-1,1])for(const s of [-1,1]){rod3(g,steel,q*r1,y,s*r1,q*r2,Math.min(y+3.1,H),s*r2,.067);rod3(g,steel,q*r1,y,s*r1,-q*r2,Math.min(y+3.1,H),s*r2,.042);rod3(g,steel,q*r1,y,s*r1,q*r2,Math.min(y+3.1,H),-s*r2,.042);}
 }
 for(const a of [0,2*PI/3,4*PI/3]){let r=group(g,0,H-2,0);r.rotation.y=a;box(r,steel,0,0,.6,.16,.16,1.15);box(r,0xe1dfd4,0,.2,1.15,.43,2.25,.18);}
 cyl(g,kh21Steel,0,H+.65,0,.06,.09,1.4,8);const beacon=ell(g,glow(0xe33430,2.6),0,H+1.5,0,.15,.15,.15);
 box(g,kh21Steel,2.4,.85,0,1.2,1.7,1.1);block(u,v,4.5,4.5);lifePlace('Mobile network tower',u-4,v,PI/2);
 updates.push(dt=>{beacon.visible=Math.sin(life*4)>.05;});
}
// Roadside lighting and markings along the expansion.
for(let u=269;u<369;u+=12){let g=group(kh21District,u,0,-37.7);cyl(g,kh21Steel,0,2.1,0,.065,.11,4.2,9);rod3(g,kh21Steel,0,4.15,0,0,4.15,-1.1,.055);box(g,sunshine,0,4.07,-1.05,.31,.12,.43);}
for(let u=267;u<365;u+=7)box(kh21District,kh21Yellow,u,.044,-42,3.1,.014,.11);
for(const [label,u,v,a] of [['Factory bridge',237,-42,-PI/2],['Old factory district',313,-42,PI],['Armoury & ammo',307,-48,0],['Shooting range',350,-24,PI],['District trauma centre',280,-30,PI],['Gawarguru east link',199,-42,-PI/2]])lifePlace(label,u,v,a);
for(const o of stops){if(!choices16.includes(o)){choices16.push(o);places16.add(new Option(o.name,choices16.length-1));}}
for(const [u,v,w,d,h] of [[307,-55.5,13,7.8,3.8],[280,-14,19,17,5.6],[350,-9,29,34,2]])if(!v13VillageFootprints.some(p=>p.x===u&&p.z===v))v13VillageFootprints.push({x:u,z:v,w,d,h});
// No full-world per-frame geometry generation: only 72 small water points
// per fountain; skip when distant and update no more than the game tick.
updates.push(dt=>{for(const f of kh21Fountains){f.g.visible=flight||Math.hypot(x-f.g.position.x,z-f.g.position.z)<135;if(!f.g.visible)continue;for(let i=0;i<f.n;i++){let a=i%9*2*PI/9,t=(life*.65+Math.floor(i/9)/8)%1,r=t*f.r*.72;f.points[i*3]=Math.sin(a)*r;f.points[i*3+1]=1.12+Math.sin(t*PI)*(.75+(.22*(i%3)))-t*.65;f.points[i*3+2]=Math.cos(a)*r;}f.geo.attributes.position.needsUpdate=true;f.geo.computeBoundingSphere();}});
window.kh21DistrictDebug=()=>({factory:[292,-76,339,-76],bridge:[209,265,-42],bridgeHeight:kh21Deck(237),connected:[195,202,209,223,237,251,265,281,307,350,362].map(u=>[u,clearAt(u,-42,.33,null)]),fountains:kh21Fountains.map(f=>f.g.position.toArray()),targets:kh21Range.targets.length,hospital:kh21Hospital,shop:kh21Shop});
