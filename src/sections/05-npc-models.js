const mintPack={"indian-old-man-in-dhoti":window.KHAssets["village-npcs/indian-old-man-in-dhoti"],"indian-old-woman-in-sari":window.KHAssets["village-npcs/indian-old-woman-in-sari"],"indian-sadhu-holy-man":window.KHAssets["village-npcs/indian-sadhu-holy-man"],"indian-street-food-cart":window.KHAssets["village-npcs/indian-street-food-cart"],"indian-tea-seller":window.KHAssets["village-npcs/indian-tea-seller"],"indian-tea-stall":window.KHAssets["village-npcs/indian-tea-stall"],"indian-village-woman":window.KHAssets["village-npcs/indian-village-woman"],"indian-yogi-meditating":window.KHAssets["village-npcs/indian-yogi-meditating"],"realistic-young-indian-man":window.KHAssets["village-npcs/realistic-young-indian-man"],"realistic-young-indian-woman":window.KHAssets["village-npcs/realistic-young-indian-woman"]};
const mintTemplates=new Map(),mintInstances=[];
const mintDecode=(s,Type)=>{const b=atob(s),v=new Uint8Array(b.length);for(let i=0;i<b.length;i++)v[i]=b.charCodeAt(i);return new Type(v.buffer)};
const mintLoad=async(url,srgb)=>{const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t};
await kh52AssetBatch(Object.entries(mintPack),async([id,a])=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(mintDecode(a.p,Float32Array),3));
 // Convert packed normals and UVs to floats for broad WebGL shader compatibility.
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(mintDecode(a.n,Int16Array),v=>v/32767),3));
 g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(mintDecode(a.uv,Uint16Array),v=>v/65535),2));
 g.setIndex(new T.BufferAttribute(mintDecode(a.i,Uint16Array),1));
 g.computeBoundingBox();g.computeBoundingSphere();
 const [map,orm,normal]=await kh52AssetBatch([[a.color,true],[a.orm,false],[a.normal,false]],([url,srgb])=>mintLoad(url,srgb));
 const prop=id.endsWith('cart')||id.endsWith('stall');
 const material=new T.MeshStandardMaterial({map,roughnessMap:orm,roughness:1,metalnessMap:orm,metalness:prop?.55:0,normalMap:normal,normalScale:new T.Vector2(.68,.68),envMapIntensity:.35,color:0xf2ede5});
 mintTemplates.set(id,{g,material,size:a.size});
 // Asset payload has already been decoded and uploaded on demand, release its base64 strings.
 delete mintPack[id];if(kh52IOS)delete window.KHAssets['village-npcs/'+id];
});
const mintShadow=(()=>{
 const cv=document.createElement('canvas');cv.width=cv.height=128;const c=cv.getContext('2d'),grad=c.createRadialGradient(64,64,11,64,64,62);
 grad.addColorStop(0,'rgba(26,22,16,.48)');grad.addColorStop(.55,'rgba(26,22,16,.25)');grad.addColorStop(1,'rgba(26,22,16,0)');c.fillStyle=grad;c.fillRect(0,0,128,128);
 return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
})();
function mintReplace(a,b){
 const p=folk.find(q=>Math.hypot(q.root.position.x-a,q.root.position.z-b)<.09);
 if(p)p.mintReplacement=true;
}
function mintAdd(id,name,line,height,x,z,angle=0,lift=0,prop=false){
 const t=mintTemplates.get(id),s=height/t.size[1],w=t.size[0]*s,d=t.size[2]*s;
 const root=group(street,x,ridgeHeight(x,z)+lift+.012,z);root.rotation.y=angle;
 const model=new T.Mesh(t.g,t.material);model.scale.setScalar(s);model.castShadow=true;model.receiveShadow=true;root.add(model);
 const shade=new T.Mesh(new T.PlaneGeometry(w+.26,d+.34),mintShadow);shade.rotation.x=-PI/2;shade.position.y=-.002;root.add(shade);
 let width=Math.abs(Math.cos(angle))*w+Math.abs(Math.sin(angle))*d,depth=Math.abs(Math.sin(angle))*w+Math.abs(Math.cos(angle))*d;
 block(x,z,prop?width:Math.max(.34,width*.68),prop?depth:Math.max(.31,depth*.7));
 let n={id,name,line,root,angle,model,prop,height,foot:[width,depth],collision:blocks.at(-1)};mintInstances.push(n);
 if(!prop)mintPeople.push(n);
 return n;
}
function mintPick(id,h,angle,positions,extra=.10){
 const t=mintTemplates.get(id),s=h/t.size[1],w=(Math.abs(Math.cos(angle))*t.size[0]+Math.abs(Math.sin(angle))*t.size[2])*s*.5,d=(Math.abs(Math.sin(angle))*t.size[0]+Math.abs(Math.cos(angle))*t.size[2])*s*.5;
 const ok=([a,b])=>clearAt(a,b,.11,null)&&!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+w+extra&&Math.abs(b-Z)<D+d+extra)&&!folk.some(p=>!p.mintReplacement&&Math.abs(a-p.root.position.x)<w+.3&&Math.abs(b-p.root.position.z)<d+.3);
 const pick=positions.find(ok);
 if(pick)return pick;
 // Search a short distance around the preferred roadside position, never inside a building.
 const [a,b]=positions[0];for(let r=.6;r<5;r+=.6)for(let j=0;j<12;j++){const q=[a+Math.cos(j*PI/6)*r,b+Math.sin(j*PI/6)*r];if(ok(q))return q}
 console.warn('Mint placement fallback',id,a,b);return positions[0];
}
function mintAt(id,name,line,h,angle,positions,prop=false){
 const [a,b]=mintPick(id,h,angle,positions);return mintAdd(id,name,line,h,a,b,angle,0,prop)
}
// Village Life — the previous textured Mint meshes now have procedural walk cycles,
// real destinations, timed daily itineraries and an obstacle-aware path planner.
const SMath=Math.sin,CMath=Math.cos;
const clip01=v=>Math.max(0,Math.min(1,v)),blend=(a,b,t)=>a+(b-a)*t,
 smooth=(a,b,v)=>{let t=clip01((v-a)/(b-a));return t*t*(3-2*t)};
function groundFor(u,v){let h=ridgeHeight(u,v);
 if(Math.abs(u)<9.48&&v<=-105.035&&v>=-107.9){let step=Math.max(0,Math.min(5,Math.floor((-105.035-v)/.42)));h=Math.max(h,.655-step*.095)}
 return h;
}
function sphereLife(p,m,x,y,z,rx,ry,rz){const g=mesh(p,new T.IcosahedronGeometry(1,2),m,x,y,z);g.scale.set(rx,ry,rz);return g}
const groveLeaves=(()=>{let cv=document.createElement('canvas');cv.width=cv.height=256;let c=cv.getContext('2d');for(let j=0;j<175;j++){let a=j*2.399963,r=115*Math.sqrt((j+1)/175),x=128+r*CMath(a),y=128+r*.73*SMath(a);c.save();c.translate(x,y);c.rotate(a);c.fillStyle=['#37582c','#496b35','#5c7c3c','#789446'][j%4];c.beginPath();c.ellipse(0,0,9,4.8,0,0,PI*2);c.fill();c.restore()}let m=new T.CanvasTexture(cv);m.colorSpace=T.SRGBColorSpace;return new T.MeshLambertMaterial({map:m,side:T.DoubleSide,alphaTest:.36})})();
function groveTree(x,z,scale=1,seed=0){
 const r=group(street,x,ridgeHeight(x,z),z);r.scale.setScalar(scale);
 const bark=finish('wood',0x66503b),dark=finish('wood',0x4d3929),leafs=[0x2e542b,0x426933,0x527a3b,0x648540];
 cyl(r,bark,0,1.8,0,.30,.61,3.6,12);cyl(r,dark,0,.35,0,.46,.76,.70,11);
 for(let i=0;i<8;i++){const a=i*PI*.25+seed,c=CMath(a),s=SMath(a),end=[3.0*c,3.9+.4*SMath(i*2),2.3*s];
  rod3(r,bark,0,2.4,0,end[0],end[1],end[2],.18);
  rod3(r,dark,.22*c,.34,.22*s,1.36*c,.025,1.36*s,.09);
  for(let j=0;j<4;j++){let aa=a+(j-1.5)*.37,u=end[0]+.78*CMath(aa),v=end[2]+.8*SMath(aa),y=end[1]+.9+SMath(i+j)*.38;
   rod3(r,bark,end[0],end[1],end[2],u,y,v,.067);
   sphereLife(r,leafs[(i+j)%4],u,y+.35,v,1.38+.26*SMath(i+j*2),.82+.16*CMath(i*j),1.39);
   let c2=group(r,u,y-.14,v);for(let k=0;k<4;k++){let a2=k*1.57+i;let q=mesh(c2,new T.PlaneGeometry(2.5,1.55),groveLeaves,0,0,0,.19*SMath(k),a2,.15*CMath(k));}
  }
  for(let j=0;j<3;j++){let u=end[0]+.11*j,v=end[2]+.13*j,h=1.2+.63*j;rod3(r,bark,u,end[1]+.1,v,u+.08,h,v+.06,.031)}
 }
 r.clear();v8TreeSlots.push([x,z,6.15*scale,"grove"]);block(x,z,1.35*scale,1.35*scale);return r;
}
function ashramHut(x,z){
 const p=group(street,x,ridgeHeight(x,z),z),mudwall=finish('mortar',0xb68b53),wood=finish('wood',0x704322);
 box(p,finish('block',0x88806a),0,.14,0,4.7,.28,3.8);
 box(p,mudwall,0,1.24,-.18,4.05,2.15,3.06);box(p,0x1b1a11,0,1.2,1.38,1.10,1.75,.043);
 for(let j of [-1,1]){box(p,0x2a261b,j*1.35,1.45,1.40,.63,.65,.052);for(let t=-2;t<=2;t++)box(p,wood,j*1.35+t*.103,1.45,1.45,.025,.67,.052)}
 for(let j of [-1,1]){const roof=group(p,0,2.79,j*.93);roof.rotation.x=j*.36;
  box(roof,0x8e7040,0,0,0,4.72,.16,2.05);
  for(let k=0;k<47;k++)cyl(roof,k%3===0?0x987f46:0xa48a52,-2.3+k*.10,.11,0,.031,.041,2.08,5,PI/2);
 }
 for(let a of [-1,1])cyl(p,wood,a*1.92,1.3,1.9,.055,.08,2.6,7);
 banner(p,'साधूंची कुटी',0,2.27,1.49,1.82,.32,'#79502b','#fff0bc');
 cyl(p,0x9a5732,1.4,.49,2.04,.22,.27,.46,12);cyl(p,0x6c4428,1.4,.75,2.04,.12,.23,.07,12);
 block(x,z,4.35,3.4);return p;
}
// A wooded sacred precinct in place of the adjoining residential houses.
const mainTree=groveTree(-39.1,-60.9,1.06,0.4);
ashramHut(-43.2,-65.4);
groveTree(-23.8,-61.5,.60,1.3);groveTree(-28.7,-68.9,.65,2.2);
for(let i=0;i<15;i++){let a=i*2.399,r=5.4+(i%4)*1.05,u=-39+r*CMath(a),v=-62+r*.64*SMath(a);
 if(Math.hypot(u+31,v+60)<5.8||roadNear(u,v,.25))continue;
 sphereLife(street,[0x416132,0x577440,0x6b853f][i%3],u,.27,v,.55+(i%3)*.14,.29,.52)}
// Summit tree and the second meditation spot.
groveTree(-162.4,-73.3,.55,1.15);
function matCircle(x,z,rad,c){const h=groundFor(x,z),m=mesh(street,new T.CircleGeometry(rad,36),new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),x,h+.023,z,-PI/2);return m}
matCircle(-38.7,-58.7,.80,0x9e6c3a);matCircle(-162.3,-71.25,.67,0x93733e);
// Standing models from the earlier version are replaced by animated versions.
mintReplace(-30,-53.42);mintReplace(-29.32,-54.3);
const oldMan=mintAt('indian-old-man-in-dhoti','आजोबा','गणपतीचे दर्शन करून घरी चाललो आहे.',1.67,.3,[[-33.9,-52.05],[-33.6,-51.7],[-34.1,-51.15]]);
const oldWoman=mintAt('indian-old-woman-in-sari','आजी','गणपती बाप्पा मोरया! देवाचे दर्शन घेऊन घरी जाते.',1.54,.08,[[-32.5,-51.85],[-32.7,-51.3],[-32.8,-51.3]]);
const templeYogi=mintAdd('indian-yogi-meditating','तपस्वी योगी','बरगदाखाली ध्यान करत आहे.',1.04,-38.7,-58.7,.22,0,false);
const hillSadhu=mintAt('indian-sadhu-holy-man','महादेवाचे साधू','हर हर महादेव! डोंगरावर स्वागत आहे.',1.74,.2,[[-170.8,-70.5],[-171.1,-69.6],[-166,-70]]);
const hillYogi=mintAdd('indian-yogi-meditating','डोंगरावरील योगी','शांतता आणि ध्यान.',1.04,-162.3,-71.25,0,0,false);
const wandering=mintAt('indian-sadhu-holy-man','भिक्षा मागणारे साधू','ॐ नमः शिवाय. भिक्षा देही.',1.74,0,[[-5.4,5.4],[-4.8,6.0],[-5.1,8.8]]);
const waterWoman=mintAt('indian-village-woman','पाणी भरणारी महिला','नदीतून पाणी भरून घरी नेते.',1.62,-.35,[[3,-103.8],[3.45,-103.55],[4.55,-103.35]]);
const ghatYogi=mintAt('indian-yogi-meditating','घाटावरील योगी','नदीकाठी ध्यान करत आहे.',1.04,.3,[[-3.35,-103.8],[-3.8,-103.75],[-5.15,-103.65]]);
mintReplace(7,-8.19);mintReplace(-7,-8.19);
const buyerMan=mintAt('realistic-young-indian-man','राहुल','फळे घेऊन घरी जात आहे.',1.77,.5,[[7.2,-7.65],[8.7,-7.3],[9.2,-6.9]]);
const buyerWoman=mintAt('realistic-young-indian-woman','स्नेहा','भाजी व फळे घेऊन घरी जाते.',1.65,-.50,[[9.9,-8.15],[10.55,-7.45],[8.9,-5.9]]);
const farmWoman=mintAt('realistic-young-indian-woman','सविता · Gawarguru Farms','शेतातली फळे घेऊन गणेश मंदिराजवळ घरी जाते.',1.64,0,[[144,-31],[144,-28.1],[143.2,-32]]);
const foodCart=mintAt('indian-street-food-cart','खाऊची गाडी','',2.32,0,[[10.4,-5.2],[12.4,-6.1],[7.5,-4.4],[-8.2,-6.2]],true);
mintReplace(-3.55,.17);
const chaiStall=mintAt('indian-tea-stall','चहाची टपरी','',2.46,PI/2,[[-5.9,3.6],[-6.2,.6],[-5.55,5.15],[-7.2,3.25],[-6.5,-2.1]],true);
const sx=chaiStall.root.position.x,sz=chaiStall.root.position.z;
const teaSeller=mintAt('indian-tea-seller','चहावाले काका','गरमागरम चहा तयार आहे! या, चहा घ्या.',1.70,PI/2,[[sx+1.6,sz-.65],[sx+1.6,sz+.65],[sx+1.45,sz+1.6],[sx+2,sz-1.3]]);
// Holding a cup and actually lifting it to the mouth with the old articulated arm rig.
function teaCup(p,scale=1){
 const q=group(p);q.scale.setScalar(scale);cyl(q,0xdac3a0,0,.047,0,.045,.034,.09,12);
 cyl(q,0x694027,0,.092,0,.039,.039,.007,12);
 const g=mesh(q,new T.TorusGeometry(.027,.008,7,12),0xdac3a0,.051,.049,0,0,PI/2);return q;
}
function chaiCustomer(a,b,angle,i){
 if(!clearAt(a,b,.29,null))return false;
 person(a,b,angle,null,null,'काकांचा चहा मस्त आहे!');let p=folk.at(-1);p.name=i?'विलास':'गणेश';p.tea=true;p.teaOffset=i*2.8;p.cup=teaCup(street,1.1);return true;
}
let teaCount=0;
for(let [a,b,angle] of [[sx+2.05,sz-1.55,1.4],[sx+1.8,sz+1.9,1.9],[sx+2.55,sz+1.35,-1.5],[sx+2.35,sz-1.7,1.5],[sx+.8,sz+1.9,1.1]])if(teaCount<2&&chaiCustomer(a,b,angle,teaCount))teaCount++;
const chaiTable=group(street,sx+.4,.0,sz+1.55);
if(clearAt(sx+.4,sz+1.55,.20,null)){
 box(chaiTable,timber,0,.71,0,.58,.06,.69);for(let a of [-1,1])for(let b of [-1,1])box(chaiTable,timber,a*.23,.35,b*.26,.052,.7,.052);
 for(let a of [-.16,.13]){const q=teaCup(chaiTable,1.2);q.position.set(a,.75,.07)}
 cyl(chaiTable,0x7e7770,0,.767,-.17,.173,.17,.015,18);block(sx+.4,sz+1.55,.6,.7);
}
const steam=[];
for(let i=0;i<5;i++){const m=new T.MeshBasicMaterial({color:0xf7f5e9,transparent:true,opacity:0,depthWrite:false});const q=sphereLife(street,m,0,0,0,.035,.065,.035);steam.push(q)}
// Original roadwork marker: handmade game asset; the linked Free3D original restricts redistribution.
const workX=-43,workZ=-30.6;
const roadWorkInfo={position:[workX,workZ],blocked:true,marker:'Original road worker and STOP sign',customers:teaCount};
const work=group(street,workX,groundFor(workX,workZ),workZ);work.rotation.y=PI/2;
// Orange-black striped barricade, cones, broken road stones and gravel mound.
const warning=0xe8a323,black=0x272827,steel=finish('metal',0x5a615f);
for(let s of [-1,1]){box(work,steel,s*1.96,.51,0,.095,1.025,.095);box(work,black,s*1.96,.07,0,.45,.13,.57)}
box(work,warning,0,.84,0,4.26,.36,.12);
for(let k=0;k<9;k++){let u=-1.94+k*.485;
 box(work,black,u,.84,.07,.22,.35,.018,0,0,-.42);box(work,black,u,.84,-.07,.22,.35,.018,0,0,.42)}
for(let a of [-2.3,2.3,-1.62,1.62])for(let b of [-.67,.67]){
 box(work,black,a,.035,b,.36,.07,.36);cyl(work,0xf86b20,a,.26,b,.045,.17,.46,12);cyl(work,0xfff2d9,a,.23,b,.104,.134,.08,12)
}
for(let j=0;j<27;j++){let a=(j*2.399),u=SMath(a)*(1.95+(j%3)*.4),v=-.55-CMath(a)*.44;
 sphereLife(work,[0xa69a85,0x857c70,0x6c635c,0x90806c][j%4],u,.12+(j%3)*.08,v,.21+(j%5)*.065,.14+(j%3)*.09,.28+(j%4)*.07)}
box(work,0x73491d,0,.036,-1.3,3.71,.045,1.68);
for(let signSide of [-1,1]){
 const sign=group(work,0,0,signSide*1.15);sign.rotation.y=signSide===1?0:PI;
 for(let a of [-.65,.65])box(sign,steel,a,.72,0,.05,1.44,.05);
 box(sign,0x4a3324,0,1.39,0,1.71,.63,.054);
 banner(sign,'रस्ता बंद • WORK',0,1.39,.034,1.65,.58,'#f5b92b','#382313')
}
// Real collision spans the secondary lane; adjacent main streets remain available as detours.
block(workX,workZ,2.3,5.4);
const roadWorker=mintAt('realistic-young-indian-man','रस्ता कामगार','पुढे रस्त्याचे काम चालू आहे. दुसऱ्या रस्त्याने जा.',1.76,PI/2,[[-41.0,-29.15],[-40.9,-32.0],[-40.25,-28.5]]);
const rw=roadWorker.root;
cyl(rw,0xffba2b,0,1.69,0,.145,.16,.06,20);
sphereLife(rw,0xffbf2b,0,1.735,0,.134,.075,.13);
box(rw,0xf1a025,0,1.13,.091,.34,.37,.045);box(rw,0xf1a025,0,1.13,-.09,.34,.37,.048);
for(let a of [-.11,.11])box(rw,0xfff2c1,a,1.13,.118,.047,.37,.021);
box(rw,0xfff2c1,0,1.1,.122,.33,.045,.021);
rod3(rw,steel,.43,.025,.15,.43,1.35,.15,.025);
const marker=group(rw,.43,1.39,.15);cyl(marker,0xb21c19,0,0,0,.246,.246,.045,8,PI/2);banner(marker,'STOP',0,0,.025,.39,.25,'#af191c','#ffffff');
iconTypes.push('shop');destination('Road work · रस्ता बंद',-38.25,-30.6,PI/2,-.065);
action(-40,-30.6,2.5,'रस्ता बंद · Detour',()=>message('रस्त्याचे काम चालू आहे. बाजूच्या मुख्य रस्त्याने जा.'));
point(workX,workZ,'Road work · रस्ता बंद');

// Original blue, green and brass three-wheeled panipuri bicycle cart.
const cartCandidates=[[92.8,-17.1],[79.5,-17.1],[93.2,-18.1],[78.6,-18.0],[92.8,-10.8],[78.4,-10.8]];
let pc=cartCandidates.find(([a,b])=>!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+1.79&&Math.abs(b-Z)<D+1.66));
if(!pc)pc=mintPick('indian-street-food-cart',2.0,PI/2,cartCandidates);
const [paniX,paniZ]=pc,cart=group(street,paniX,groundFor(paniX,paniZ)+.018,paniZ);
const paniMetal=enamel(0x81878a,.77,.32),cartBlue=enamel(0x235993,.45,.29),cartGreen=enamel(0x184e32,.45,.38),cartGold=enamel(0xc6a14d,.28,.49),cartTire=mat(0x222227,.9);
const paniGlass=new T.MeshStandardMaterial({color:0xdde6e2,roughness:.12,metalness:.03,transparent:true,opacity:.13,depthWrite:false,side:T.DoubleSide});
function cartRod(m,a,b,r){return rod3(cart,m,...a,...b,r)}
function cartWheel(x,z,r){
 mesh(cart,new T.TorusGeometry(r-.036,.036,10,40),cartTire,x,r,z);
 mesh(cart,new T.TorusGeometry(r-.073,.014,8,36),paniMetal,x,r,z);
 cyl(cart,paniMetal,x,r,z,.042,.042,.13,12,PI/2);
 for(let i=0;i<20;i++){let a=i*PI/10;cartRod(paniMetal,[x,r,z+(i%2?.03:-.03)],[x+(r-.075)*Math.cos(a),r+(r-.075)*Math.sin(a),z],.0045)}
}
cartWheel(-.89,-.59,.39);cartWheel(-.89,.59,.39);cartWheel(1.32,0,.405);
cartRod(paniMetal,[-.89,.39,-.67],[-.89,.39,.67],.039);
for(let side of [-1,1]){
 cartRod(cartGreen,[-.92,.39,side*.55],[.28,.51,side*.48],.031);
 cartRod(cartGreen,[-.92,.39,side*.55],[-.94,.79,side*.49],.031);
 cartRod(paniMetal,[1.32,.405,side*.041],[.97,1.00,side*.042],.024);
}
cartRod(cartGreen,[.25,.53,0],[.97,.99,0],.036);
cartRod(cartGreen,[.25,.53,0],[.44,.99,0],.036);
cartRod(cartGreen,[.44,.99,0],[.97,.99,0],.033);
cartRod(cartGreen,[-.91,.39,0],[.25,.53,0],.035);
cartRod(paniMetal,[.97,.98,0],[.92,1.27,0],.018);
cartRod(cartTire,[.92,1.27,-.23],[.92,1.27,.23],.024);
for(let z of [-.22,.22])cartRod(cartTire,[.92,1.27,z],[.79,1.31,z*1.19],.024);
box(cart,cartTire,.44,1.04,0,.26,.067,.19);
cyl(cart,paniMetal,.25,.52,0,.09,.09,.064,16,PI/2);
cartRod(paniMetal,[.25,.52,0],[.37,.38,.14],.017);box(cart,cartTire,.37,.38,.16,.14,.04,.07);
cartRod(paniMetal,[.25,.52,0],[.13,.65,-.14],.017);box(cart,cartTire,.13,.65,-.16,.14,.04,.07);
for(let z of [-.59,.59])mesh(cart,new T.TorusGeometry(.4,.017,6,24,PI*.99),cartBlue,-.89,.405,z);
mesh(cart,new T.TorusGeometry(.421,.018,6,30,PI*.94),cartBlue,1.32,.42,0);
box(cart,cartBlue,-.56,.82,0,1.86,.105,1.14);
box(cart,cartBlue,-.56,.743,0,1.76,.066,1.08);
box(cart,cartGold,-.47,.936,0,1.04,.085,.85);
for(let x of [-.95,.01])for(let z of [-.39,.39])box(cart,cartGold,x,1.395,z,.055,.90,.055);
for(let y of [1.00,1.83]){
 for(let z of [-.39,.39])box(cart,cartGold,-.47,y,z,1.005,.049,.049);
 for(let x of [-.95,.01])box(cart,cartGold,x,y,0,.049,.049,.82);
}
// Four low-opacity storefront glass panes, not an opaque metal box.
for(let z of [-.402,.402])box(cart,paniGlass,-.47,1.415,z,.94,.79,.012);
for(let x of [-.96,.02])box(cart,paniGlass,x,1.415,0,.012,.79,.75);
box(cart,cartGold,-.47,1.865,0,1.10,.065,.90);
box(cart,0x8c6b2e,-.47,1.904,0,1.06,.018,.87);
banner(cart,'पाणीपुरी  •  ₹१०',-.47,.799,.585,1.39,.134,'#193b6b','#fff0b2');
banner(cart,'पाणीपुरी',-.47,1.867,.463,1.06,.104,'#8c601e','#fff4d4');
// Shared irregular puri shells, realistically golden and piled inside the glass case.
const puriColors=[0xdca04d,0xe5ad61,0xca8b3a,0xeec17a,0xb9782f];
let puriGeo=new T.IcosahedronGeometry(1,2),pv=puriGeo.attributes.position;
for(let i=0;i<pv.count;i++){let sx=pv.getX(i),sy=pv.getY(i),sz=pv.getZ(i),f=1+.075*Math.sin(11*sx+9*sy-13*sz);pv.setXYZ(i,sx*f,sy*f,sz*f)}
puriGeo.computeVertexNormals();
const pile=new T.InstancedMesh(puriGeo,new T.MeshStandardMaterial({color:0xffffff,roughness:.85}),95);
const dummyPuri=new T.Object3D();let pi=0;
for(let layer=0;layer<4;layer++)for(let row=0;row<5-layer;row++)for(let col=0;col<7-layer;col++){
 if(pi===pile.count)break;
 let x=-.47+(col-(6-layer)/2)*.118+.017*Math.sin(pi*2.3),z=(row-(4-layer)/2)*.124+.012*Math.cos(pi*3.7),y=1.075+layer*.099+.012*Math.sin(pi);
 dummyPuri.position.set(x,y,z);dummyPuri.rotation.set(pi*.13,pi*.59,pi*.29);dummyPuri.scale.set(.062,.052,.064);dummyPuri.updateMatrix();pile.setMatrixAt(pi,dummyPuri.matrix);pile.setColorAt(pi,new T.Color(puriColors[pi%5]));pi++;
}
pile.count=pi;cart.add(pile);
function paniPot(x,z,red=false){let y=.875,steel=red?enamel(0xd93828,.25,.38):paniMetal;
 cyl(cart,steel,x,y+.13,z,.145,.10,.26,22);cyl(cart,steel,x,y+.262,z,.16,.16,.038,22);
 cyl(cart,red?0xa72c24:0x604e29,x,y+.285,z,.15,.15,.018,22);cyl(cart,steel,x,y+.32,z,.035,.035,.052,12);
}
paniPot(-1.14,-.22,true);paniPot(-1.15,.20,false);
for(let i=0;i<3;i++){cyl(cart,paniMetal,.22,.916,-.30+i*.28,.116,.082,.065,18);cyl(cart,[0x596d29,0xbda34d,0xc79d5e][i],.22,.951,-.30+i*.28,.10,.10,.012,18)}
// Vendor and a customer: one textured male model, one articulated male able to raise a puri and plate.
block(paniX,paniZ,3.14,1.30);
const vendor=mintAt('realistic-young-indian-man','पाणीपुरीवाले भाऊ','या भाऊ! तिखट, गोड आणि खट्टी पाणीपुरी तयार आहे.',1.74,0,[[paniX-.25,paniZ-1.08],[paniX-.9,paniZ-1.10],[paniX+.28,paniZ-1.20]]);
const venMat=vendor.model.material.clone();venMat.color.set(0xe4cf9d);vendor.model.material=venMat;
const servingDish=group(vendor.root,0,.91,.28);
cyl(servingDish,paniMetal,0,0,0,.13,.095,.026,18);
for(let i=0;i<3;i++){let m=mesh(servingDish,puriGeo,mat(puriColors[(i+1)%5],.85),Math.cos(i*2.094)*.05,.043,Math.sin(i*2.094)*.05);m.scale.set(.049,.041,.049)}
tick(()=>{let t=(1+Math.sin(life*.72))*.5;vendor.model.rotation.x=.035+.045*t;servingDish.rotation.x=-.07*t;servingDish.position.y=.91+.035*t;});
let customerPos=[[paniX-.45,paniZ+1.17],[paniX+.25,paniZ+1.3],[paniX-1.07,paniZ+1.35]].find(([a,b])=>clearAt(a,b,.26,null))||[paniX+.6,paniZ+1.5];
person(customerPos[0],customerPos[1],Math.atan2(paniX-.45-customerPos[0],paniZ-customerPos[1]),null,null,'पाणीपुरी एकदम मस्त आहे!',true);
const paniCustomer=folk.at(-1);paniCustomer.name='अमोल';paniCustomer.tea=true;paniCustomer.pani=true;paniCustomer.teaOffset=.7;
paniCustomer.cup=group(street);const heldPuri=mesh(paniCustomer.cup,puriGeo,mat(0xe0a752,.81),0,0,0);heldPuri.scale.set(.052,.043,.052);
paniCustomer.plate=group(street);cyl(paniCustomer.plate,paniMetal,0,0,0,.133,.092,.034,22);
for(let i=0;i<3;i++){let m=mesh(paniCustomer.plate,puriGeo,mat(puriColors[i],.85),Math.cos(i*2.094)*.065,.050,Math.sin(i*2.094)*.065);m.scale.set(.049,.044,.049)}
const paniInfo={cart:cart.position.toArray(),vendor:vendor.root.position.toArray(),customer:paniCustomer.root.position.toArray(),puriCount:pi,model:'Original reference-inspired tricycle cart'};
let lookX=paniX+3.25,lookZ=paniZ+3.05;
for(let [dx,dz] of [[3.25,3.05],[-3.4,3.2],[.6,4.3],[3.8,-.4],[-3.8,.1]])if(clearAt(paniX+dx,paniZ+dz,.26,null)){lookX=paniX+dx;lookZ=paniZ+dz;break}
destination('पाणीपुरी · Buddha Vihar',lookX,lookZ,Math.atan2(lookX-paniX,lookZ-paniZ),-.06);
iconTypes.push('shop');point(paniX,paniZ,'पाणीपुरी · Buddha Vihar');
action(paniX-.35,paniZ+1.0,2.3,'पाणीपुरी खा · Enjoy',()=>{message('पाणीपुरीवाले भाऊ • एक प्लेट तयार आहे!');tone(520,.13,.04);tone(680,.17,.025)});

villageTraffic.bus.installLive();
// Two independent thelas: an outside-gate snack stall and a roaming vegetable seller.
const snackCandidates=[[24.5,130.6],[26.4,121.5],[-23.8,130.4],[-28,121.6]];
let snackPos=snackCandidates.find(([a,b])=>!blocks.some(([X,Z,W,D])=>Math.abs(a-X)<W+1.5&&Math.abs(b-Z)<D+1.3))||snackCandidates[0];
const [snackX,snackZ]=snackPos,snackRoot=group(street,snackX,ridgeHeight(snackX,snackZ)+.01,snackZ);
const stallRed=enamel(0x903c27,.13,.56),stallYellow=enamel(0xe8b82d,.18,.55),stallBlue=enamel(0x37729c,.36,.48),stallWood=mat(0x765333,.86),stallSteel=enamel(0x969b99,.64,.35),stallTire=mat(0x282726,.87);
function pushWheel(root,x,z,r=.38){
 const w=group(root,x,r,z);w.rotation.y=PI/2;
 mesh(w,new T.TorusGeometry(r-.034,.035,8,32),stallTire,0,0,0);mesh(w,new T.TorusGeometry(r-.069,.012,6,32),stallSteel,0,0,0);cyl(w,stallSteel,0,0,0,.045,.045,.12,12,PI/2);
 for(let i=0;i<14;i++){let t=i*2*PI/14;rod3(w,stallSteel,0,0,(i%2?.027:-.027),Math.cos(t)*(r-.075),Math.sin(t)*(r-.075),0,.005);}
 return w
}
function foodBlob(parent,geo,m,x,y,z,rx,ry,rz){let o=mesh(parent,geo,m,x,y,z);o.scale.set(rx,ry,rz);return o}
const snackBall=new T.IcosahedronGeometry(1,1);
for(let s of [-1,1])for(let z of [-.68,.68])pushWheel(snackRoot,s*.62,z,.37);
box(snackRoot,stallWood,0,.78,0,1.37,.14,2.10);
box(snackRoot,stallYellow,0,.92,0,1.41,.27,2.17);
for(let s of [-1,1])for(let z of [-.97,.97])box(snackRoot,stallBlue,s*.63,1.56,z,.071,1.21,.071);
box(snackRoot,stallRed,0,2.18,0,1.61,.11,2.35);box(snackRoot,stallRed,0,2.25,0,1.55,.044,2.28);
for(let s of [-1,1]){
 const q=group(snackRoot,s*.705,.92,0);q.rotation.y=s*PI/2;banner(q,'खाकटा • चविष्ट भजी',0,0,.006,2.07,.236,'#edbc2e','#7e261c');
 const top=group(snackRoot,s*.811,2.18,0);top.rotation.y=s*PI/2;banner(top,'भेळ • वडापाव • भजी',0,0,.009,2.34,.23,'#d4a521','#76291c')
}
banner(snackRoot,'गरम नाश्ता',0,2.15,1.19,1.55,.22,'#d4a521','#6b301b');
box(snackRoot,stallSteel,0,1.09,.36,1.30,.055,1.21);
// Counter with a stainless steel kadai, snacks, jars and glass display.
const snackGlass=new T.MeshStandardMaterial({color:0xcfdedc,transparent:true,opacity:.15,roughness:.13,depthWrite:false,side:T.DoubleSide});
for(let s of [-1,1])box(snackRoot,snackGlass,s*.55,1.35,.47,.016,.49,.82);
box(snackRoot,snackGlass,0,1.35,.89,1.12,.49,.016);box(snackRoot,stallSteel,0,1.61,.47,1.14,.032,.83);
for(let i=0;i<28;i++){let x=(i%7-3)*.145,z=.18+Math.floor(i/7)*.18;foodBlob(snackRoot,snackBall,mat(i%2?0xca8b32:0xe1a344,.83),x,1.18,z,.073,.055,.073)}
cyl(snackRoot,stallSteel,-.25,1.22,-.54,.28,.16,.19,24);cyl(snackRoot,0x4f3924,-.25,1.318,-.54,.265,.265,.018,24);
for(let i=0;i<6;i++)foodBlob(snackRoot,snackBall,mat(0xf0ae46),-.42+(i%3)*.155,1.345,-.65+Math.floor(i/3)*.19,.07,.04,.07);
for(let z of [-.74,-.43]){cyl(snackRoot,0x976d32,.43,1.27,z,.09,.09,.29,15);cyl(snackRoot,stallRed,.43,1.43,z,.095,.095,.035,15)}
block(snackX,snackZ,1.50,2.28);
const snackSeller=mintAt('realistic-young-indian-man','नाश्तेवाले भाऊ','गरम भजी, वडापाव, भेळ मिळेल.',1.72,PI/2,[[snackX+1.43,snackZ-.28],[snackX+1.29,snackZ+.25],[snackX,snackZ-1.7],[snackX-.99,snackZ-.65]]);
villageTraffic.stall={location:[snackX,snackZ],vendor:snackSeller.root.position.toArray()};
let sxView=snackX+3.1,szView=snackZ+2.3;iconTypes.push('shop');destination('नाश्ता · Outside gate',sxView,szView,Math.atan2(3.1,2.3),-.05);point(snackX,snackZ,'नाश्ता · Outside gate');
action(snackX,snackZ,2.7,'गरम भजी · स्नॅक्स',()=>{message('नाश्तेवाले भाऊ • चहा घ्या, गरम चहा!');});
// Moving four-wheel wooden vegetable handcart.
const vf=routeFollower(trafficRoutes.vendor,1.36,3.2);
villageTraffic.vendor=vf;
const vegRoot=group(street,vf.u,ridgeHeight(vf.u,vf.v),vf.v);
function makeVillageThelaFrame(root){
const wheels=[];for(let s of [-1,1])for(let z of [-.70,.70])wheels.push(pushWheel(root,s*.59,z,.41));
box(root,stallWood,0,.78,0,1.33,.115,2.18);
for(let s of [-1,1]){for(let z of [-1.02,1.02])box(root,stallWood,s*.63,.92,z,.065,.27,.065);
 box(root,stallWood,s*.64,.915,0,.062,.22,2.11);rod3(root,stallWood,s*.44,.83,-.98,s*.44,.88,-1.66,.036);}
for(let z of [-1.05,1.05])box(root,stallWood,0,.915,z,1.33,.22,.055);
rod3(root,stallSteel,-.60,.40,-.70,.60,.40,-.70,.026);rod3(root,stallSteel,-.60,.40,.70,.60,.40,.70,.026);
for(let z of [-.36,.36])box(root,stallWood,0,.93,z,1.24,.18,.046);box(root,stallWood,0,.93,0,.046,.18,2.06);
 return wheels;
}
const vegWheels=makeVillageThelaFrame(vegRoot);
const produceTypes=[
 {c:[0xb98a4e,0xcba36c,0x967248],scale:[.075,.052,.055],x:-.31,z:-.69,kind:'आलू'},
 {c:[0x8c3e63,0xb2678b,0x9f497a],scale:[.061,.064,.061],x:.31,z:-.69,kind:'कांदा'},
 {c:[0xd43c27,0xc12b1e,0xec5337],scale:[.058,.056,.058],x:-.31,z:0,kind:'टोमॅटो'},
 {c:[0x41652a,0x557b2e,0x7f9d36],scale:[.070,.062,.07],x:.31,z:0,kind:'कोबी'},
 {c:[0x4b2955,0x674173,0x302039],scale:[.048,.084,.05],x:-.31,z:.69,kind:'वांगी'},
 {c:[0x5e8b2a,0x84a73b,0xa4b642],scale:[.025,.09,.025],x:.31,z:.69,kind:'मिरची'}
];
for(let tp of produceTypes){let count=30,g=new T.InstancedMesh(snackBall,new T.MeshStandardMaterial({color:0xffffff,roughness:.75}),count),o=new T.Object3D();
 for(let i=0;i<count;i++){let row=i%5,col=Math.floor(i/5)%4,layer=Math.floor(i/20);
  let dx=(row-2)*.108,dz=(col-1.5)*.141;o.position.set(tp.x+dx+.018*Math.sin(i*2.5),.918+tp.scale[1]+layer*.089,tp.z+dz+.014*Math.cos(i*3.23));o.rotation.set(i*.45,i*1.57,i*.22);o.scale.set(...tp.scale.map(v=>v*(.88+.22*Math.sin(i*1.4)**2)));o.updateMatrix();g.setMatrixAt(i,o.matrix);g.setColorAt(i,new T.Color(tp.c[i%3]));}
 vegRoot.add(g);
}
banner(vegRoot,'ताजी भाजी • आलू • कांदा',0,.915,1.083,1.27,.18,'#376332','#fff1bc');
person(vf.u,vf.v,0,null,null,'आलू ले लो! कांदा ले लो! ताजी भाजी!',true);
const veggieSeller=folk.at(-1);veggieSeller.name='भाजीवाले काका';veggieSeller.cartVendor=true;
let vegBlocks=[[vf.u,vf.v,.62,.68],[vf.u,vf.v,.62,.68]];blocks.push(...vegBlocks);
let liveVeg=null,callCount=0,nextCall=0,recordedVoice=null,activeVoice=null,voiceGain=null,utterance=null,voiceStatus='embedded-pending';
const embeddedVendorAudio=window.KHAssets["embedded-media/payload-013"];let voiceDecode=null;
// A supplied recording is loaded by the file input as a WebAudio buffer.
function audioDistance(){return Math.hypot(vf.u-x,vf.v-z)}
async function loadVendorAudio(file){
 const c=villageSounds.wake();if(!c||!file)return;
 try{recordedVoice=await c.decodeAudioData(await file.arrayBuffer());voiceStatus='recording';nextCall=0;message('सब्जी वाले की ऑडियो लग गई');}
 catch(e){message('Audio file नहीं चल सकी — MP3, WAV या M4A इस्तेमाल करें');}
}
const attachVoice=document.createElement('input');attachVoice.type='file';attachVoice.accept='audio/*,.m4a,.mp3,.wav';attachVoice.hidden=true;document.body.append(attachVoice);attachVoice.onchange=()=>loadVendorAudio(attachVoice.files[0]);
const attachBtn=document.createElement('button');attachBtn.textContent='सब्ज़ीवाले की रिकॉर्डिंग बदलें';attachBtn.style.cssText='margin:8px 0;padding:8px 11px;border-radius:8px;border:1px solid #98794b;color:#ffdea1;background:#21322c;cursor:pointer;font:12px system-ui';attachBtn.onclick=()=>attachVoice.click();$('placesList').append(attachBtn);
function stopVendorVoice(){if(activeVoice){try{activeVoice.stop()}catch{}activeVoice=null}if(utterance&&window.speechSynthesis){speechSynthesis.cancel();utterance=null}}
let kh60ProduceArmed=true;
function vendorCall(dt){
 const d=audioDistance(),audible=d<15&&!inside&&!mapOpen&&villageSounds.audible;
 if(d>17)kh60ProduceArmed=true;
 if(!audible){stopVendorVoice();return}
 if(!recordedVoice&&voiceStatus!=='decode-error'){
  if(!voiceDecode){let ctx=villageSounds.wake();if(ctx&&ctx.state==='running'){
   const job=embeddedVendorAudio?Promise.resolve().then(()=>ctx.decodeAudioData(Uint8Array.from(atob(embeddedVendorAudio),c=>c.charCodeAt(0)).buffer)):window.kh59DecodeVoice?.('produce',ctx);
   voiceDecode=Promise.resolve(job).then(b=>{if(!recordedVoice&&b){recordedVoice=b;voiceStatus='bundled';nextCall=0;}else if(!b&&!recordedVoice)voiceStatus='decode-error';}).catch(()=>{voiceStatus='decode-error';voiceDecode=null});
  }}
  return;
 }
 if(voiceGain&&activeVoice){voiceGain.gain.setTargetAtTime(.84*Math.max(0,1-d/16),voiceGain.context.currentTime,.12)}
 if(!kh60ProduceArmed||d>11.5||life<nextCall||activeVoice||utterance||window.kh59VoiceBusy?.()||window.v11VoiceBusy?.())return;
 nextCall=life+9;callCount++;kh60ProduceArmed=false;if(window.v11VendorAlt?.(callCount))return;
 if(recordedVoice){
  const ctx=villageSounds.wake();if(!ctx||ctx.state!=='running')return;
  let src=ctx.createBufferSource(),g=ctx.createGain(),pan=ctx.createStereoPanner();src.buffer=recordedVoice;g.gain.value=.84*Math.max(0,1-d/16);pan.pan.value=Math.max(-.94,Math.min(.94,((vf.u-x)*Math.cos(yaw)-(vf.v-z)*Math.sin(yaw))/14));
  src.connect(g).connect(pan).connect(villageSounds.bus);activeVoice=src;voiceGain=g;src.onended=()=>{if(activeVoice===src)activeVoice=null};src.start();
 }else if(window.speechSynthesis&&window.SpeechSynthesisUtterance){
  const voice=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('hi'))||speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith('mr'));
  if(voice){const u=new SpeechSynthesisUtterance('आलू ले लो, कांदा ले लो, ताज़ी सब्ज़ी ले लो!');u.voice=voice;u.lang=voice.lang;u.rate=.84;u.pitch=.91;u.volume=.75*Math.max(.12,1-d/17);utterance=u;u.onend=u.onerror=()=>{if(utterance===u)utterance=null};speechSynthesis.speak(u);}
 }
}
function poseVendor(dt){
 let a=vf.heading;vegRoot.position.set(vf.u,ridgeHeight(vf.u,vf.v)+.018,vf.v);vegRoot.rotation.y=a;
 for(let w of vegWheels)w.rotateZ(-vf.speed*dt/.41);
 for(let i=0;i<2;i++){let z=(i-.5)*1.14;vegBlocks[i][0]=vf.u+Math.sin(a)*z;vegBlocks[i][1]=vf.v+Math.cos(a)*z}
 let ux=vf.u-Math.sin(a)*1.94,uz=vf.v-Math.cos(a)*1.94,p=veggieSeller;
 p.root.position.set(ux,ridgeHeight(ux,uz)+.012,uz);p.root.rotation.y=a;p.angle=a;p.phase+=dt*vf.speed*6.1;
 let gait=Math.sin(p.phase)*Math.min(1,vf.speed),step=Math.abs(gait);
 p.torso.position.y=.865+.025*step;p.torso.rotation.x=.13;
 for(const l of p.limbs){l.leg.rotation.x=l.s*gait*.40;l.knee.rotation.x=Math.max(0,-l.s*Math.cos(p.phase))*.37*Math.min(1,vf.speed);l.arm.rotation.x=-.83;l.arm.rotation.z=l.s*.13;l.elbow.rotation.x=-.18}
 p.head.rotation.x=-.08;p.head.rotation.y=.13*Math.sin(life*.9);
 if(liveVeg)liveVeg();
}
function vendorTick(dt,force=false){
 let dx=x-vf.u,dz=z-vf.v,front=dx*Math.sin(vf.heading)+dz*Math.cos(vf.heading),side=dx*Math.cos(vf.heading)-dz*Math.sin(vf.heading);
 vf.step(dt,!force&&!flight&&front>0&&front<1.7&&Math.abs(side)<1.04);poseVendor(dt);if(!force)vendorCall(dt)
}
vf.testStep=dt=>vendorTick(dt,true);vf.audio=()=>({status:voiceStatus,duration:recordedVoice?.duration??0,distance:audioDistance(),calls:callCount,withinRange:audioDistance()<15,playing:!!activeVoice||!!utterance});poseVendor(0);tick(vendorTick);
iconTypes.push('market');liveVeg=liveDestination('भाजीवाले · Live vegetable cart',vf,2.8);poseVendor(0);
action(()=>vf.u,()=>vf.v,2.9,'ताजी भाजी • आलू कांदा',()=>{message('भाजीवाले काका • आलू, कांदा, टमाटर, कोबी, वांगी');nextCall=0;vendorCall(0)});

// School canteen auto: original blue motorised food kiosk with open serving counter.
{
 const candidates=[[-66.0,46.1],[-85.9,46.1],[-64.1,47.1],[-87.4,46.1],[-64.3,57.1]];
 const chosen=candidates.find(([u,v])=>inland(u,v)&&!roadNear(u,v,1.25)&&!blocks.some(([X,Z,W,D])=>Math.abs(u-X)<W+1.7&&Math.abs(v-Z)<D+1.15))||candidates[0];
 const [X,Z]=chosen,root=group(street,X,ridgeHeight(X,Z)+.018,Z);root.rotation.y=PI/2;
 const aqua=enamel(0x529db5,.36,.38),ivory=enamel(0xede7d5,.18,.5),canopy=enamel(0x155da8,.22,.49),rubber=mat(0x242326,.88),steel=enamel(0x969fa1,.72,.28),dark=mat(0x39474a,.65),plywood=mat(0x986a39,.84),glass=new T.MeshStandardMaterial({color:0xa7c6d3,transparent:true,opacity:.33,roughness:.2,depthWrite:false,side:T.DoubleSide});
 function B(m,x,y,z,w,h,d,...r){return box(root,m,x,y,z,w,h,d,...r)}
 function wheel(x,z,r=.285){
  mesh(root,new T.TorusGeometry(r-.05,.055,10,36),rubber,x,r,z,0,PI/2);cyl(root,steel,x,r,z,r*.62,r*.62,.09,24,0,0,PI/2);cyl(root,dark,x,r,z,r*.23,r*.23,.13,18,0,0,PI/2);
 }
 wheel(0,1.03,.30);wheel(-.56,-.94,.30);wheel(.56,-.94,.30);
 B(aqua,0,.48,-.2,1.3,.35,2.17);B(aqua,0,.61,-.66,1.35,.44,1.38);
 B(aqua,0,.72,.89,1.01,.58,.37,-.12);B(ivory,0,1.06,.88,1.12,.15,.11,-.27);
 B(glass,0,1.38,.89,1.00,.61,.042,-.27);B(ivory,0,1.79,.72,1.20,.11,.49);
 B(dark,0,.98,.39,.67,.104,.45);B(dark,0,1.14,.76,.68,.43,.12);
 for(let s of [-1,1]){B(ivory,s*.533,1.384,.858,.071,.70,.09,-.27);B(aqua,s*.53,.68,.40,.06,.32,.59);
  rod3(root,steel,s*.56,1.08,.70,s*.68,1.39,.77,.018);let m=mesh(root,new T.SphereGeometry(1,12,8),dark,s*.69,1.41,.76);m.scale.set(.09,.13,.035);}
 cyl(root,glow(0xffe4bb,1.0),0,.86,1.10,.127,.127,.07,18,PI/2);
 // Side body, wood-panel serving bay, blue cloth canopy and display shelves
 B(plywood,0,1.02,-.74,1.39,.085,1.56);B(aqua,0,.64,-1.45,1.31,.62,.09);
 for(let s of [-1,1])for(let z of [-1.40,.01])rod3(root,steel,s*.62,1.02,z,s*.62,2.01,z,.027);
 B(plywood,0,1.53,-.78,1.29,.048,.67);B(plywood,0,1.85,-.78,1.29,.042,.61);
 for(let s of [-1,1]){B(plywood,s*.63,.76,-.70,.04,.45,1.52);B(aqua,s*.67,.56,-.70,.045,.18,1.56);
  const sign=group(root,s*.665,.79,-.72);sign.rotation.y=s*PI/2;banner(sign,'शाळा • नाश्ता',0,0,.012,1.41,.37,'#deb77e','#1e4f77');
  for(let i=0;i<9;i++){let q=mesh(root,new T.SphereGeometry(1,12,8),canopy,s*.74,1.981,-1.42+i*.182);q.scale.set(.045,.09,.105)}
 }
 B(canopy,0,2.045,-.72,1.52,.11,1.63);B(canopy,0,2.07,-.72,1.38,.09,1.57);
 for(let s of [-1,1])B(aqua,s*.71,1.99,-.72,.05,.12,1.66);
 for(let k=0;k<5;k++)for(let s of [-1,1]){let m=mat([0xd7af6a,0xc06b41,0xf6d887,0x9cbd66,0xdee7c4][k],.72);cyl(root,m,s*.43,1.66,-1.04+k*.14,.048,.05,.18,12);cyl(root,0x9e4938,s*.43,1.765,-1.04+k*.14,.052,.052,.025,12)}
 cyl(root,steel,0,1.17,-.82,.25,.15,.24,24);cyl(root,0x745633,0,1.29,-.82,.23,.23,.015,24);
 for(let i=0;i<12;i++){let g=mesh(root,new T.IcosahedronGeometry(1,1),mat(0xc89343,.8),-.48+i%4*.10,1.10,-.25-Math.floor(i/4)*.12);g.scale.set(.045,.035,.047)}
 cyl(root,0xb4362c,.54,.63,.11,.104,.104,.32,16);cyl(root,0xe2bd52,.54,.81,.11,.096,.096,.047,16);
 block(X,Z,2.98,1.54);
 const staff=mintAt('realistic-young-indian-man','शाळेचा नाश्तेवाला','गरम वडापाव, पोहे आणि नाश्ता मिळेल!',1.70,0,[[X-.2,Z+1.42],[X-1.55,Z+.7],[X+1.57,Z+.7]]);
 marketUpdate.schoolCart={position:[X,Z],vendor:staff.root.position.toArray()};
 iconTypes.push('shop');let vX=X+3.5,vZ=Z+3.1;destination('शाळा · Motor Food Cart',vX,vZ,Math.atan2(3.5,3.1),-.09);point(X,Z,'School · Motor Food Cart');
 action(X,Z+1.0,3,'गरम पोहे • वडापाव',()=>message('नाश्तेवाले भाऊ • गरम पोहे आणि वडापाव तयार आहेत!'));
}
// Landmarks and first lane kiosk are discoverable in Places without crowding the menu.
iconTypes.push('statue');destination('डॉ. बाबासाहेब आंबेडकर चौक',45,21.3,0,.14);point(45,14.3,'डॉ. बाबासाहेब आंबेडकर चौक');
action(45,17.2,3.2,'डॉ. बाबासाहेब आंबेडकर • जय भीम',()=>message('जय भीम • डॉ. बाबासाहेब आंबेडकर चौक'));
const clinicDestination=stops.find(q=>q.name==='Clinic & Ayurveda');if(clinicDestination)Object.assign(clinicDestination,{a:41.7,b:10.9,w:Math.atan2(-3.3,2.9),h:.04});
if(marketUpdate.shops.length){let s=marketUpdate.shops[0];iconTypes.push('shop');destination('गल्ली दुकान · Street Shop',s.x+Math.sin(s.a)*3.1,s.z+Math.cos(s.a)*3.1,s.a,-.04);point(s.x,s.z,'गल्ली दुकान')}
for(let q of marketUpdate.shops){if(q.open)action(q.x+Math.sin(q.a)*1.3,q.z+Math.cos(q.a)*1.3,1.65,q.label,()=>message(q.label+' • नमस्कार, काय पाहिजे?'))}

// Uploaded textured tractor and trailer: Bilal Creation Production, Old Farm Tractor.
// https://sketchfab.com/3d-models/old-farm-tractor-a95eedfc48964cff9f43b1a4d0ac5cbb
await stage('KHAKATA / Loading tractors and farm work');
const tractorAsset=window.KHAssets["vehicles/tractorAsset"];
const flatTractorRoad=[[-94.8,-50.2],[-94.0,-49.938],[-93.2,-49.694],[-92.4,-49.516],[-91.6,-49.428],[-90.8,-49.403],[-90.0,-49.397],[-89.2,-49.372],[-88.4,-49.284],[-87.6,-49.109],[-86.8,-48.891],[-86.0,-48.716],[-85.2,-48.628],[-84.4,-48.603],[-83.6,-48.597],[-82.8,-48.572],[-82.0,-48.484],[-81.2,-48.309],[-80.4,-48.091],[-79.6,-47.916],[-78.8,-47.828],[-78.0,-47.803],[-77.2,-47.8],[-76.4,-47.8],[-75.6,-47.803],[-74.8,-47.828],[-74.0,-47.916],[-73.2,-48.091],[-72.4,-48.309],[-71.6,-48.484],[-70.8,-48.572],[-70.0,-48.597],[-69.2,-48.6],[-68.4,-48.603],[-67.6,-48.628],[-66.8,-48.716],[-66.0,-48.891],[-65.2,-49.109],[-64.4,-49.288],[-63.6,-49.4],[-62.8,-49.512],[-62.0,-49.691],[-61.2,-49.909],[-60.4,-50.084],[-59.6,-50.172],[-58.8,-50.197],[-58.0,-50.2],[-57.2,-50.203],[-56.4,-50.228],[-55.6,-50.316],[-54.8,-50.491],[-54.0,-50.709],[-53.2,-50.884],[-52.4,-50.972],[-51.6,-50.997],[-50.8,-51.0],[-50.0,-51.0],[-49.2,-51.0],[-48.4,-51.0],[-47.6,-51.0],[-46.8,-51.0],[-46.0,-51.0],[-45.2,-51.0],[-44.4,-51.0],[-43.6,-51.0],[-42.8,-51.0],[-42.0,-51.0],[-41.2,-51.0],[-40.4,-50.997],[-39.6,-50.972],[-38.8,-50.884],[-38.0,-50.709],[-37.2,-50.491],[-36.4,-50.316],[-35.6,-50.228],[-34.8,-50.203],[-34.0,-50.2],[-33.2,-50.2],[-32.4,-50.2],[-31.6,-50.2],[-30.8,-50.2],[-30.0,-50.2],[-29.2,-50.2],[-28.4,-50.2],[-27.6,-50.2],[-26.8,-50.2],[-26.0,-50.197],[-25.2,-50.169],[-24.4,-50.056],[-23.6,-49.794],[-22.8,-49.4],[-22.0,-49.006],[-21.2,-48.744],[-20.4,-48.631],[-19.6,-48.6],[-18.8,-48.572],[-18.0,-48.484],[-17.2,-48.309],[-16.4,-48.091],[-15.6,-47.916],[-14.8,-47.828],[-14.0,-47.803],[-13.2,-47.8],[-12.4,-47.8],[-11.6,-47.803],[-10.8,-47.828],[-10.0,-47.916],[-9.2,-48.091],[-8.4,-48.309],[-7.6,-48.488],[-6.8,-48.6],[-6.0,-48.712],[-5.2,-48.891],[-4.4,-49.109],[-3.6,-49.288],[-2.8,-49.4],[-2.0,-49.512],[-1.2,-49.691],[-0.4,-49.909],[0.4,-50.084],[1.2,-50.172],[2.0,-50.197],[2.8,-50.2],[3.6,-50.2],[4.4,-50.2],[5.2,-50.2],[6.0,-50.2],[6.8,-50.2],[7.6,-50.2],[8.4,-50.2],[9.2,-50.2],[10.0,-50.2],[10.8,-50.2],[11.6,-50.2],[12.4,-50.2],[13.2,-50.2],[14.0,-50.2],[14.8,-50.2],[15.6,-50.2],[16.4,-50.2],[17.2,-50.2],[18.0,-50.2],[18.8,-50.2],[19.6,-50.2],[20.4,-50.2],[21.2,-50.2],[22.0,-50.2],[22.8,-50.2],[23.6,-50.2],[24.4,-50.2],[25.2,-50.2],[26.0,-50.2],[26.8,-50.2],[27.6,-50.197],[28.4,-50.175],[29.2,-50.116],[30.0,-50.053],[30.8,-50.097],[31.6,-50.316],[32.4,-50.622],[33.2,-50.859],[34.0,-50.969],[34.8,-50.997],[35.6,-51.0],[36.4,-51.0],[37.2,-51.0],[38.0,-51.0],[38.8,-51.0],[39.6,-51.0],[40.4,-51.0],[41.2,-50.997],[42.0,-50.972],[42.8,-50.884],[43.6,-50.709],[44.4,-50.491],[45.2,-50.316],[46.0,-50.228],[46.8,-50.203],[47.6,-50.2],[48.4,-50.2],[49.2,-50.197],[50.0,-50.172],[50.8,-50.084],[51.6,-49.909],[52.4,-49.691],[53.2,-49.516],[54.0,-49.428],[54.8,-49.403],[55.6,-49.4],[56.4,-49.4],[57.2,-49.4],[58.0,-49.4],[58.8,-49.4],[59.6,-49.4],[60.4,-49.4],[61.2,-49.4],[62.0,-49.4],[62.8,-49.4],[63.6,-49.4],[64.4,-49.4],[65.2,-49.4],[66.0,-49.4],[66.8,-49.4],[67.6,-49.4],[68.4,-49.4],[69.2,-49.4],[70.0,-49.4],[70.8,-49.4],[71.6,-49.4],[72.4,-49.4],[73.2,-49.4],[74.0,-49.4],[74.8,-49.4],[75.6,-49.4],[76.4,-49.4],[77.2,-49.4],[78.0,-49.4],[78.8,-49.4],[79.6,-49.4],[80.4,-49.4],[81.2,-49.4],[82.0,-49.4],[82.8,-49.4],[83.6,-49.4],[84.4,-49.4],[85.2,-49.4],[86.0,-49.4],[86.8,-49.4],[87.6,-49.4],[88.4,-49.4],[89.2,-49.4],[90.0,-49.403],[90.8,-49.428],[91.6,-49.516],[92.397,-49.687],[93.169,-49.878],[93.853,-49.938],[94.362,-49.734],[94.653,-49.25],[94.769,-48.569],[94.797,-47.797],[94.8,-47.0],[94.803,-46.2],[94.828,-45.4],[94.916,-44.6],[95.091,-43.8],[95.309,-43.0],[95.484,-42.2],[95.572,-41.4],[95.597,-40.6],[95.6,-39.8],[95.6,-39.0],[95.6,-38.2],[95.6,-37.4],[95.6,-36.6],[95.6,-35.8],[95.6,-35.0],[95.6,-34.2],[95.6,-33.4],[95.6,-32.6],[95.6,-31.8],[95.6,-31.0],[95.603,-30.2],[95.628,-29.4],[95.716,-28.6],[95.891,-27.8],[96.109,-27.0],[96.284,-26.2],[96.372,-25.4],[96.397,-24.6],[96.4,-23.8],[96.4,-23.0],[96.4,-22.2],[96.4,-21.4],[96.4,-20.6],[96.4,-19.8],[96.4,-19.0],[96.397,-18.2],[96.369,-17.4],[96.259,-16.6],[96.025,-15.803],[95.747,-15.031],[95.644,-14.347],[95.891,-13.834],[96.462,-13.519],[97.206,-13.316],[98.0,-13.112],[98.8,-12.891],[99.6,-12.716],[100.4,-12.625],[101.2,-12.575],[102.0,-12.481],[102.8,-12.281],[103.6,-11.975],[104.4,-11.625],[105.2,-11.319],[106.0,-11.116],[106.8,-11.0],[107.6,-10.884],[108.4,-10.681],[109.2,-10.375],[110.0,-10.025],[110.8,-9.719],[111.6,-9.519],[112.4,-9.428],[113.2,-9.403],[114.0,-9.4],[114.8,-9.4],[115.6,-9.4],[116.4,-9.4],[117.2,-9.4],[118.0,-9.4],[118.8,-9.4],[119.6,-9.4],[120.4,-9.4],[121.2,-9.4],[122.0,-9.403],[122.8,-9.428],[123.6,-9.516],[124.4,-9.691],[125.2,-9.909],[126.0,-10.087],[126.8,-10.2],[127.6,-10.312],[128.4,-10.494],[129.2,-10.738],[130.0,-11.0],[130.8,-11.266],[131.6,-11.534],[132.4,-11.8],[133.2,-12.066],[134.0,-12.334],[134.8,-12.603],[135.6,-12.891],[136.4,-13.222],[137.2,-13.578],[138.0,-13.912],[138.8,-14.228],[139.6,-14.609],[140.4,-15.144],[141.197,-15.831],[141.969,-16.603],[142.653,-17.4],[143.163,-18.2],[143.453,-19.0],[143.569,-19.8],[143.597,-20.6],[143.6,-21.4],[143.6,-22.2],[143.6,-23.0],[143.6,-23.8]];
const tractorMaterials=await kh52AssetBatch(tractorAsset.textures,async url=>{
 const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
 return new T.MeshStandardMaterial({map:t,roughness:.8,metalness:.13,side:T.DoubleSide,envMapIntensity:.45})
});
const tractorTemplates=tractorAsset.parts.map(a=>{
 let g=importGeometry(a);g.computeBoundingBox();g.computeBoundingSphere();return {...a,g,material:tractorMaterials[a.material]}
});
function newTractor(trolley){
 let root=group(street),trailer=trolley?group(street):null,wheels=[],towheels=[];
 for(let a of tractorTemplates){
  if(a.trailer&&!trailer)continue;
  const parent=a.trailer?trailer:root,m=mesh(parent,a.g,a.material,...a.pivot);m.castShadow=m.receiveShadow=true;
  if(a.wheel)(a.trailer?towheels:wheels).push({m,r:a.radius});
 }
 // A seated farm operator, upper body and hands on the steering wheel.
 const driver=group(root,0,1.34,.63),skin=mat(0xad8058,.74),shirt=mat(trolley?0xd5ccb2:0x507a55,.83),pants=mat(0x35434a,.87),hair=mat(0x292421,.85),boot=mat(0x392b24,.82);
 function D(m,x,y,z,a,b,c){let q=mesh(driver,new T.SphereGeometry(1,12,9),m,x,y,z);q.scale.set(a,b,c);return q;}
 D(pants,0,.015,-.055,.23,.115,.18);D(shirt,0,.28,-.065,.23,.30,.14);
 D(skin,0,.62,-.03,.13,.16,.128);D(hair,0,.72,-.052,.13,.082,.123);
 for(let s of [-1,1]){
 rod3(driver,shirt,s*.18,.42,-.04,s*.245,.22,.20,.075);rod3(driver,skin,s*.245,.22,.20,s*.17,.19,.40,.045);
 D(skin,s*.17,.19,.4,.055,.044,.072);rod3(driver,pants,s*.10,.02,-.05,s*.17,-.15,.28,.095);
 rod3(driver,pants,s*.17,-.15,.28,s*.17,-.40,.37,.08);D(boot,s*.17,-.42,.46,.089,.07,.17)
 }
 vehicleGroundShadow(root,2.28,4.0);if(trailer){let sh=group(trailer,0,0,-2.01);vehicleGroundShadow(sh,2.65,4.5)}
 // Three moving collision zones represent body, front axle, and trailer.
 let solids=Array.from({length:trailer?4:2},()=>[0,0,.9,.94]);blocks.push(...solids);
 return {root,trailer,wheels,towheels,driver,solids,trailerYaw:null,turn:0};
}
function groundGrade(u,v,a,span=1.3){return Math.atan2(ridgeHeight(u+Math.sin(a)*span,v+Math.cos(a)*span)-ridgeHeight(u-Math.sin(a)*span,v-Math.cos(a)*span),span*2)}
function tractorPose(m,f,dt){
 let a=f.heading,y=ridgeHeight(f.u,f.v)+.044,grade=groundGrade(f.u,f.v,a);
 m.root.position.set(f.u,y,f.v);m.root.rotation.set(-grade,a,0,'YXZ');
 m.driver.rotation.z=.018*Math.sin(f.u*2+f.v);
 for(let w of m.wheels)w.m.rotation.x+=f.speed*dt/w.r;
 let s=Math.sin(a),c=Math.cos(a);m.solids[0][0]=f.u+s*.27;m.solids[0][1]=f.v+c*.27;m.solids[1][0]=f.u+s*1.87;m.solids[1][1]=f.v+c*1.87;
 if(m.trailer){
  if(m.trailerYaw===null)m.trailerYaw=a;
  let delta=Math.atan2(Math.sin(a-m.trailerYaw),Math.cos(a-m.trailerYaw));
  m.trailerYaw+=Math.sin(delta)*f.speed*dt/3.05;
  let joint=Math.atan2(Math.sin(m.trailerYaw-a),Math.cos(m.trailerYaw-a));
  m.trailerYaw=a+Math.max(-1.08,Math.min(1.08,joint));
  let t=m.trailerYaw,hit=new T.Vector3(...tractorAsset.hitch);m.root.updateMatrixWorld(true);hit.applyMatrix4(m.root.matrixWorld);
  let tx=hit.x-Math.sin(t)*3.0,tz=hit.z-Math.cos(t)*3.0,ty=ridgeHeight(tx,tz)+.044;
  let tilt=Math.atan2(hit.y-ty,3.0);
  m.trailer.position.copy(hit);m.trailer.rotation.set(-tilt,t,0,'YXZ');
  for(let w of m.towheels)w.m.rotation.x+=f.speed*dt/w.r;
  for(let i=0;i<2;i++){let d=1.75+i*1.38;m.solids[i+2][0]=hit.x-Math.sin(t)*d;m.solids[i+2][1]=hit.z-Math.cos(t)*d;m.solids[i+2][2]=1.12;m.solids[i+2][3]=1.0}
 }
}
// Drive down the actual winding ghat, use the main roads, pause inside Gawarguru Farms,
// turn around in the broad farm aisle, and return uphill. The loop is never teleported.
const downhill=hillRoad.slice().reverse().map(p=>[...p]),villageRoad=flatTractorRoad.slice();
const insideFarm=trace([[143.6,-23.8],[144,-27],[143.2,-30],[140.9,-34],[140.8,-37],[142,-39.6],[144.2,-40.3],[146.5,-39.4],[147.1,-36.5],[146.3,-32.5],[144,-28],[143.6,-23.8]],false,80);
const summitTurn=trace([[-162,-63],[-164,-59],[-163.5,-55.8],[-160.5,-54.9],[-157.7,-57.4],[-157.8,-60.4],[-160.6,-63.2],[-162,-63]],false,52);
const transportPath=[...downhill,...villageRoad.slice(1),...insideFarm.slice(1),...villageRoad.slice(0,-1).reverse(),...downhill.slice(0,-1).reverse(),...summitTurn.slice(1)];
const arrivalIndex=downhill.length+villageRoad.length-1+Math.floor(insideFarm.length*.53);
const mountainTractor=routeFollower({path:transportPath,stops:[[0,'पहाड़ी मंदिर'],[arrivalIndex,'Gawarguru Farms']]},5.5,7);
const transportModel=newTractor(true);
mountainTractor.wait=2;
const farmTractorPath=trace([[182.6,-64],[182.4,-78],[182.6,-98],[183.7,-104],[185.6,-106],[188.25,-103.25],[188.4,-97],[188.4,-78],[188.3,-64],[187.2,-61.6],[185.4,-60.3],[183.5,-61.45],[182.6,-64]],true,240);
const fieldTractor=routeFollower({path:farmTractorPath,stops:[]},2.05,0);
fieldTractor.wait=0;
const fieldModel=newTractor(false);
// A separate cultivation plot between the orchard and eastern farm fence. The furrow strips
// darken under the lowered plough as the working tractor makes repeated passes.
const soil=group(street,185.5,0,-83.5),soilBrown=mat(0x895b35,.94),worked=mat(0x573921,.98);
box(soil,soilBrown,0,.029,0,11.2,.048,48);
for(let i=0;i<36;i++)box(soil,mat(i%2?0x97653c:0x81522f,.97),-5.32+i*.3,.057,0,.16,.013,47.8);
const furrows=[];
for(let row of [182.6,188.4])for(let i=0;i<21;i++){
 let z=-64-2*i;let part=box(street,worked,row,.075,z,1.68,.018,1.98);part.visible=false;furrows.push({x:row,z,part});
}
const plow=group(fieldModel.root,0,.56,-.65);
const iron=mat(0x67696a,.51),rust=mat(0x9d4933,.72);
for(let s of [-1,1])rod3(plow,rust,s*.35,.09,.13,s*.64,0,-.92,.066);
box(plow,iron,0,0,-.86,1.72,.115,.14);
for(let i=0;i<4;i++){let u=(i-1.5)*.42;
 rod3(plow,iron,u,0,-.84,u,-.38,-1.10,.041);
 let q=mesh(plow,new T.CylinderGeometry(.23,.23,.075,14),iron,u,-.38,-1.16,0,0,PI/2);q.rotation.y=.27;
}
const dustRoot=group(street),dust=[];
for(let i=0;i<18;i++){let matDust=new T.MeshStandardMaterial({color:0x9f7850,transparent:true,opacity:0,depthWrite:false,roughness:1});let d=mesh(dustRoot,new T.SphereGeometry(1,6,4),matDust,0,0,0);dust.push(d)}
const truckAudio=[null,null];
function tractorAudio(f,index){
 if(!villageSounds.audible)return;
 let dist=Math.hypot(f.u-x,f.v-z),sound=truckAudio[index];
 if(!sound&&dist<25){let ctx=villageSounds.wake();if(!ctx||ctx.state!=='running')return;
  let osc=ctx.createOscillator(),pulse=ctx.createOscillator(),level=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner();
  osc.type='sawtooth';pulse.type='triangle';pulse.frequency.value=28;osc.frequency.value=49;filter.type='lowpass';filter.frequency.value=165;level.gain.value=0;osc.connect(filter);pulse.connect(filter);filter.connect(level).connect(pan).connect(villageSounds.bus);osc.start();pulse.start();sound=truckAudio[index]={ctx,osc,pulse,level,pan};}
 if(sound){let t=sound.ctx.currentTime;let g=dist<25&&!inside&&!mapOpen?.026*(1-dist/25):0;sound.level.gain.setTargetAtTime(g,t,.15);
 sound.osc.frequency.setTargetAtTime(33+f.speed*4,t,.1);sound.pulse.frequency.setTargetAtTime(19+f.speed*1.8,t,.1);
 sound.pan.pan.setTargetAtTime(clamp(((f.u-x)*Math.cos(yaw)-(f.v-z)*Math.sin(yaw))/22,-1,1),t,.1)}
}
function tractorDestination(name,f,trolley){
 iconTypes.push('auto');destination(name,f.u,f.v,0,0);let stop=stops.at(-1);point(f.u,f.v,name);let marker=places.at(-1);
 return ()=>{let a=f.heading,s=Math.sin(a),c=Math.cos(a),target=trolley?-1.05:.45,tx=f.u+s*target,tz=f.v+c*target,options=[];
 for(let d of (trolley?[6.2,-6.2,5.15,-5.15,4.1,-4.1,3.4,-3.4]:[4.8,-4.8,4.0,-4.0,3.2,-3.2]))for(let along of [target,target+1,target-1])options.push([f.u+c*d+s*along,f.v-s*d+c*along]);
 let p=options.find(q=>clearAt(q[0],q[1],.3,null)&&Math.abs(ridgeHeight(q[0],q[1])-ridgeHeight(f.u,f.v))<1.65)||options.find(q=>clearAt(q[0],q[1],.23,null))||[f.u+c*3.4,f.v-s*3.4];
 Object.assign(stop,{a:p[0],b:p[1],w:Math.atan2(p[0]-tx,p[1]-tz),h:-.055});marker.x=f.u;marker.z=f.v;
 }
}
const travelMountain=tractorDestination('ट्रॅक्टर-ट्रॉली · Hill to Farm',mountainTractor,true);
const travelField=tractorDestination('शेती · Working Tractor',fieldTractor,false);
action(()=>mountainTractor.u,()=>mountainTractor.v,4,'ट्रॅक्टर-ट्रॉली · Gawarguru Farms',()=>message('पहाड़ से Gawarguru Farms • माल वाहतूक'));
action(()=>fieldTractor.u,()=>fieldTractor.v,4,'शेतीचा ट्रॅक्टर',()=>message('शेतात नांगरणी चालू आहे'));
let farmWork=0;
function tractorsStep(dt,force=false){
 const close=(f,speed)=>{let dx=x-f.u,dz=z-f.v;return !force&&!flight&&Math.abs(dx*Math.cos(f.heading)-dz*Math.sin(f.heading))<1.3&&dx*Math.sin(f.heading)+dz*Math.cos(f.heading)>0&&dx*Math.sin(f.heading)+dz*Math.cos(f.heading)<2.9};
 if(!mountainTractor.manual)mountainTractor.step(dt,close(mountainTractor,5.5));
 if(!fieldTractor.manual)fieldTractor.step(dt,close(fieldTractor,2.05));
 tractorPose(transportModel,mountainTractor,dt);tractorPose(fieldModel,fieldTractor,dt);
 const till=Math.abs(Math.cos(fieldTractor.heading))>.85&&fieldTractor.speed>.2;plow.rotation.x=till?0:-.18;
 let fx=fieldTractor.u-Math.sin(fieldTractor.heading)*1.55,fz=fieldTractor.v-Math.cos(fieldTractor.heading)*1.55;
 if(till){for(let f of furrows)if(!f.part.visible&&Math.abs(f.x-fx)<1.15&&Math.abs(f.z-fz)<1.8){f.part.visible=true;farmWork++}}
 let near=Math.hypot(fieldTractor.u-x,fieldTractor.v-z)<45;
 for(let [i,d] of dust.entries()){let t=(life*1.2+i*.139)%1;d.visible=near&&till;
 if(d.visible){let a=fieldTractor.heading;d.position.set(fx-Math.sin(a)*t*1.8+Math.cos(a)*Math.sin(i*4.2)*(.3+t*.56),.15+t*.47,fz-Math.cos(a)*t*1.8-Math.sin(a)*Math.sin(i*4.2)*(.3+t*.56));d.scale.setScalar(.06+t*.19);d.material.opacity=.22*(1-t)}}
 travelMountain();travelField();if(!force){tractorAudio(mountainTractor,0);tractorAudio(fieldTractor,1)}
}
tractorsStep(0,true);tick(tractorsStep);
const tractorStatus=()=>({mountain:{position:[mountainTractor.u,mountainTractor.v],height:transportModel.root.position.y,trailer:transportModel.trailer.position.toArray(),speed:mountainTractor.speed,progress:mountainTractor.i,routeLength:mountainTractor.route.length,stop:mountainTractor.stop,laps:mountainTractor.laps,visited:mountainTractor.visited,heading:mountainTractor.heading,wheel:transportModel.wheels[0].m.rotation.x},field:{position:[fieldTractor.u,fieldTractor.v],speed:fieldTractor.speed,progress:fieldTractor.i,laps:fieldTractor.laps,furrows:farmWork,wheel:fieldModel.wheels[0].m.rotation.x},route:{count:transportPath.length,arrivalIndex}});

// Build a shared grid from the actual collision/road data. It is cheap enough for
// offline playback, and A* avoids buildings, vehicles, field fences and roadwork.
const moving=[oldMan,oldWoman,wandering,waterWoman,buyerMan,buyerWoman,farmWoman];
for(let n of moving){let i=blocks.indexOf(n.collision);if(i>=0)blocks.splice(i,1)}
const nav={x0:-128,z0:-121,w:326,h:257};
const navN=nav.w*nav.h,solid=new Uint8Array(navN),roadCost=new Uint8Array(navN);roadCost.fill(4);
const gridId=(x,z)=>(Math.round(z)-nav.z0)*nav.w+Math.round(x)-nav.x0;
function inNav(x,z){return x>=nav.x0&&x<nav.x0+nav.w&&z>=nav.z0&&z<nav.z0+nav.h}
function coords(i){return [i%nav.w+nav.x0,Math.floor(i/nav.w)+nav.z0]}
function markRect(x,z,w,d){
 for(let v=Math.max(nav.z0,Math.ceil(z-d-.37));v<=Math.min(nav.z0+nav.h-1,Math.floor(z+d+.37));v++)
 for(let u=Math.max(nav.x0,Math.ceil(x-w-.37));u<=Math.min(nav.x0+nav.w-1,Math.floor(x+w+.37));u++)solid[gridId(u,v)]=1;
}
for(let [x,z,w,d] of blocks)markRect(x,z,w,d);
for(let b of rides)markRect(b.x,b.z,.73,1.15);
for(let j=0;j<navN;j++){let [u,v]=coords(j);if(!inland(u,v)||u<-101&&(v<20||!slopeOK(u,v,.22))||Math.hypot(u,v+14)<3.85)solid[j]=1;}
for(let [width,chain] of trails)for(let [u,v] of chain){let r=width*.5+1.1;
 for(let b=Math.ceil(v-r);b<=v+r;b++)for(let a=Math.ceil(u-r);a<=u+r;a++)if(inNav(a,b)&&Math.hypot(a-u,b-v)<=r)roadCost[gridId(a,b)]=1}
for(let b=-118;b<=-25;b++)for(let a=109;a<=190;a++)if(inNav(a,b)&&roadCost[gridId(a,b)]>2)roadCost[gridId(a,b)]=3;
// Only cells connected to the common street network are eligible front-door positions.
const accessible=new Uint8Array(navN),queue=new Int32Array(navN);let qh=0,qt=0,source=gridId(0,4);
if(solid[source]){for(let k=1;k<20;k++){let a=gridId(k,4);if(!solid[a]){source=a;break}}}
accessible[source]=1;queue[qt++]=source;
while(qh<qt){let a=queue[qh++],x=a%nav.w,z=Math.floor(a/nav.w);
 for(let b of [x>0?a-1:-1,x<nav.w-1?a+1:-1,z>0?a-nav.w:-1,z<nav.h-1?a+nav.w:-1])if(b>=0&&!solid[b]&&!accessible[b]){accessible[b]=1;queue[qt++]=b}}
for(let j=0;j<navN;j++)if(!accessible[j])solid[j]=1;
function snap(p,max=20){let [x,z]=p,best=-1,d=Infinity;
 for(let r=0;r<=max;r++){
  for(let b=Math.round(z)-r;b<=Math.round(z)+r;b++)for(let a=Math.round(x)-r;a<=Math.round(x)+r;a++){
   if(!inNav(a,b))continue;let id=gridId(a,b),dd=(a-x)**2+(b-z)**2;
   if(!solid[id]&&dd<d){d=dd;best=id}
  }
  if(best>=0&&r>Math.sqrt(d)+.05)break
 }return best;
}
class NavHeap{constructor(){this.items=[]}push(n,f){const q=this.items;let j=q.length;q.push([n,f]);while(j){let k=(j-1)>>1;if(q[k][1]<=f)break;q[j]=q[k];j=k}q[j]=[n,f]}
 pop(){const q=this.items,r=q[0],t=q.pop();if(q.length){let i=0;while(true){let k=i*2+1;if(k>=q.length)break;if(k+1<q.length&&q[k+1][1]<q[k][1])k++;if(q[k][1]>=t[1])break;q[i]=q[k];i=k}q[i]=t}return r}}
const ng=new Float32Array(navN),nprev=new Int32Array(navN),seen=new Uint32Array(navN),closed=new Uint32Array(navN);let stampNav=0;
function navPath(start,goal,limit=Infinity){
 const from=snap(start),end=snap(goal);if(from<0||end<0)return null;
 if(from===end)return [coords(end)];
 let stamp=++stampNav,heap=new NavHeap(),[ex,ez]=coords(end);
 ng[from]=0;seen[from]=stamp;nprev[from]=-1;heap.push(from,0);
 const deltas=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]];
 let expanded=0;
 while(heap.items.length&&expanded<limit){let [id]=heap.pop();if(closed[id]===stamp)continue;closed[id]=stamp;expanded++;
  if(id===end){let path=[];for(let p=id;p>=0;p=nprev[p])path.push(coords(p));path.reverse();return path}
  let [x,z]=coords(id);
  for(let [dx,dz] of deltas){let a=x+dx,b=z+dz;if(!inNav(a,b))continue;let v=gridId(a,b);
   if(solid[v]||closed[v]===stamp||dx&&dz&&(solid[gridId(x+dx,z)]||solid[gridId(x,z+dz)]))continue;
   let k=(dx&&dz?1.4142:1)*(1+(roadCost[v]-1)*.18),cost=ng[id]+k;
   if(seen[v]!==stamp||cost<ng[v]){seen[v]=stamp;ng[v]=cost;nprev[v]=id;heap.push(v,cost+Math.hypot(a-ex,b-ez))}
  }
 }return null;
}
// Anatomical skinning of the downloaded, unrigged standing meshes. Arm/cane and
// sari weights are kept restrained; the lower legs, knees, torso and head are weighted.
function rigWalker(n){
 const t=mintTemplates.get(n.id),g=t.g.clone(),H=t.size[1],p=g.attributes.position.array,
  skinIdx=new Uint16Array(p.length/3*4),skinW=new Float32Array(p.length/3*4);
 const joints=[[0,0,0],[0,H*.49,0],[0,H*.85,0],[-H*.091,H*.49,0],[H*.091,H*.49,0],[-H*.091,H*.258,0],[H*.091,H*.258,0]];
 let bones=joints.map((v,i)=>{let b=new T.Bone();b.name=['root','torso','head','leftHip','rightHip','leftKnee','rightKnee'][i];return b});
 bones[0].add(bones[1],bones[3],bones[4]);bones[1].add(bones[2]);bones[3].add(bones[5]);bones[4].add(bones[6]);
 for(let i=0;i<bones.length;i++){let par=[-1,0,1,0,0,3,4][i];let v=joints[i],q=par<0?[0,0,0]:joints[par];bones[i].position.set(v[0]-q[0],v[1]-q[1],v[2]-q[2])}
 const robe=n.id.includes('sari')||n.id.includes('sadhu')||n.id.includes('dhoti')||n.id.includes('village-woman');
 for(let i=0;i<p.length/3;i++){
  let X=p[i*3]/H,Y=p[i*3+1]/H;
  let low=1-smooth(.395,.57,Y),head=smooth(.77,.9,Y)*(1-low),torso=1-low-head;
  if(Math.abs(X)>.175&&n.id.includes('dhoti')){torso+=low;low=0}
  let right=smooth(-.033,.033,X),left=1-right,knee=1-smooth(.205,.31,Y);
  let a=[[1,torso],[2,head],[3,low*left*(1-knee)],[4,low*right*(1-knee)],[5,low*left*knee],[6,low*right*knee]].sort((a,b)=>b[1]-a[1]).slice(0,4);
  let sum=a.reduce((v,k)=>v+k[1],0)||1;for(let j=0;j<4;j++){skinIdx[i*4+j]=a[j][0];skinW[i*4+j]=a[j][1]/sum}
 }
 g.setAttribute('skinIndex',new T.BufferAttribute(skinIdx,4));g.setAttribute('skinWeight',new T.BufferAttribute(skinW,4));
 const model=new T.SkinnedMesh(g,t.material);model.add(bones[0]);model.updateMatrixWorld(true);model.bind(new T.Skeleton(bones));
 model.scale.setScalar(n.height/H);model.castShadow=true;model.receiveShadow=true;model.frustumCulled=false;
 n.root.remove(n.model);n.root.add(model);n.model=model;n.bones=bones;n.robe=robe;n.gait=0;n.stride=0;
}
function fruitBasket(n,side=1){
 const p=group(n.root,side*.23,.72,.13);cyl(p,0xa87940,0,0,0,.16,.117,.17,16);cyl(p,0x684321,0,.09,0,.161,.161,.038,16);
 for(let i=0;i<9;i++)sphereLife(p,[0xe99223,0xb94428,0x7a9637][i%3],(i%3-1)*.075,.115+Math.floor(i/3)*.024,(Math.floor(i/3)-1)*.069,.049,.047,.05);
 mesh(p,new T.TorusGeometry(.145,.014,6,18,PI),0xbe9055,0,.074,0,0,0,0);
 p.visible=false;n.basket=p;
}
const homes=houseDoors.map(h=>({...h,point:h.door}));homes.push({x:74,z:-23,angle:0,door:[74.8,-20.5],point:[74.8,-20.5]});
function closestHome(p,exclude){
 return homes.filter(h=>h!==exclude).reduce((best,h)=>!best||Math.hypot(h.point[0]-p[0],h.point[1]-p[1])<Math.hypot(best.point[0]-p[0],best.point[1]-p[1])?h:best,null);
}
const homeTemple=closestHome([-43,-60]),homeWater=closestHome([14,-94]),homeMarket=closestHome([10,0]),homeMarket2=closestHome([-8,0],homeMarket);
const homeFarm=closestHome([-16,-64],homeTemple);
const lifeTarget=(point,kind,wait,face=null)=>({point,kind,wait,face});
const homeTarget=(h,kind='home',pause=8,offset=0)=>lifeTarget([h.point[0]+CMath(h.angle)*offset,h.point[1]-SMath(h.angle)*offset],kind,pause,h.angle+PI);
function itinerary(n,speed,targets,startWait=0){
 rigWalker(n);n.route={speed,targets,index:0,wait:startWait,path:null,seg:0,moving:false,visited:0,failures:0,state:'start',arrival:null};
}
itinerary(oldMan,1.03,[lifeTarget([-32.2,-54.25],'darshan',5.5,PI),homeTarget(homeTemple,'home',11,-.6)],.15);
itinerary(oldWoman,.94,[lifeTarget([-30.9,-54.25],'darshan',5.7,PI),homeTarget(homeTemple,'home',11,.65)],.8);
// Every generated residential door, including the player's house, is visited once per circuit.
let remaining=[...homes],ordered=[],cur=[wandering.root.position.x,wandering.root.position.z];
while(remaining.length){let at=0,dist=Infinity;for(let j=0;j<remaining.length;j++){let q=remaining[j].point,d=Math.hypot(q[0]-cur[0],q[1]-cur[1]);if(d<dist){dist=d;at=j}}
 let h=remaining.splice(at,1)[0];ordered.push(homeTarget(h,'bhiksha',1.65+(ordered.length%3)*.15));cur=h.point}
itinerary(wandering,1.23,ordered,.1);
// Water vessel is part of the original model. Model walks, bows to fill, then carries it home.
itinerary(waterWoman,1.17,[lifeTarget([2.4,-107.28],'fill water',4.2,PI),homeTarget(homeWater,'deliver water',8)],.2);
fruitBasket(buyerMan,1);fruitBasket(buyerWoman,-1);fruitBasket(farmWoman,-1);farmWoman.basket.visible=true;
itinerary(buyerMan,1.36,[lifeTarget([8.3,-8.0],'buy fruit',3.6,PI),homeTarget(homeMarket,'home',9)],.1);
itinerary(buyerWoman,1.25,[lifeTarget([10.0,-8.5],'buy fruit',4.7,PI),homeTarget(homeMarket2,'home',10)],.75);
itinerary(farmWoman,1.56,[lifeTarget([144,-22],'farm gate',.3,0),homeTarget(homeFarm,'deliver produce',10),lifeTarget([144,-22],'farm gate',.3,PI),lifeTarget([144,-33],'collect produce',7,PI)],.3);
// Initial state position is snapped onto the nav mesh only if the original position is obstructed.
for(let n of moving){let id=snap([n.root.position.x,n.root.position.z]);if(id>=0&&!clearAt(n.root.position.x,n.root.position.z,.22,null)){let [a,b]=coords(id);n.root.position.set(a,groundFor(a,b)+.012,b)}}
function faceNPC(n,a,dt){let d=a-n.root.rotation.y;n.root.rotation.y+=Math.atan2(SMath(d),CMath(d))*Math.min(1,dt*5.7)}
function lifeWalkTick(dt){
 for(let n of moving){
  if(n.khShelter||n.v8Fallen||n.v8DodgeUntil>life)continue;const r=n.route,p=n.root.position;let t=r.targets[r.index];
  let motion=false,activity=r.state;
  if(r.wait>0){r.wait=Math.max(0,r.wait-dt);if(r.arrival&&t.face!==null)faceNPC(n,t.face,dt);
   if(r.wait===0&&r.arrival){r.index=(r.index+1)%r.targets.length;r.arrival=null;r.state='walking';r.path=null;t=r.targets[r.index]}
  }else{
   if(!r.path){
    const steps=[[2.4,-105.0],[2.4,-105.18],[2.4,-105.60],[2.4,-106.02],[2.4,-106.44],[2.4,-106.86],[2.4,-107.28]];
    if(n===waterWoman&&t.kind==='fill water'){r.path=navPath([p.x,p.z],steps[0]);if(r.path)r.path.push(...steps)}
    else if(n===waterWoman&&p.z<-105.07){r.path=navPath(steps[0],t.point);if(r.path)r.path=[...steps.slice().reverse(),...r.path]}
    else r.path=navPath([p.x,p.z],t.point);
    r.seg=0;
    if(!r.path){r.failures++;r.index=(r.index+1)%r.targets.length;r.wait=.35;continue}
    r.state='walking';
   }
   let remain=r.speed*dt;
   while(remain>0&&r.seg<r.path.length){
    let [a,b]=r.path[r.seg],dx=a-p.x,dz=b-p.z,d=Math.hypot(dx,dz);
    if(d<.035){r.seg++;continue}
    if(window.kh60RightOfWay?.(n,p,dx/d,dz/d)){remain=0;break;}
    const step=Math.min(remain,d);
    faceNPC(n,Math.atan2(dx,dz),dt);
    p.x+=dx/d*step;p.z+=dz/d*step;remain-=step;motion=true;
    if(d-step<.04)r.seg++;
   }
   if(r.seg>=r.path.length){
    r.path=null;r.arrival=true;r.wait=t.wait;r.state=t.kind;r.visited++;activity=t.kind;motion=false;
    if(n.basket&&t.kind==='buy fruit')n.basket.visible=true;
    if(n.basket&&(t.kind==='home'||t.kind==='deliver produce'))n.basket.visible=false;
    if(n.basket&&t.kind==='collect produce')n.basket.visible=true;
   }
  }
  p.y=blend(p.y,groundFor(p.x,p.z)+.012,Math.min(1,dt*11));
  r.moving=motion;n.gait+=dt*(motion?r.speed*6.0:0);
  n.stride=blend(n.stride,motion?1:0,Math.min(1,dt*8));let s=n.stride,phase=n.gait,b=n.bones,amp=n.robe?.27:.46;
  const wave=SMath(phase),k=CMath(phase);
  b[3].rotation.x=amp*wave*s;b[4].rotation.x=-amp*wave*s;
  b[5].rotation.x=.52*Math.max(0,-k)*s;b[6].rotation.x=.52*Math.max(0,k)*s;
  let bow=r.state==='fill water'&&r.wait>0?SMath(PI*clip01(r.wait/4.2))*.69:r.state==='darshan'&&r.wait>0?.11:r.state==='bhiksha'&&r.wait>0?.08:0;
  b[1].rotation.x=bow+.023*wave*s;b[1].rotation.y=.06*wave*s;b[2].rotation.x=-bow*.38+.025*SMath(life*1.8);
  n.model.position.y=.014*Math.abs(wave)*s-(r.state==='fill water'?bow*.12:0);
  if(n.basket){n.basket.rotation.x=.08*wave*s;n.basket.position.y=.72+.014*Math.abs(wave)*s}
 }
 for(let i=0;i<steam.length;i++){let q=steam[i],t=(life*.52+i*.2)%1;q.position.set(sx+1.18+SMath(t*3+i)*.035,1.14+t*.57,sz+.34+CMath(t*4+i)*.04);q.scale.set(.034+t*.075,.06+t*.056,.034+t*.075);q.material.opacity=.15*(1-t)}
}
tick(lifeWalkTick);
// Keep the original fast-travel points but frame the new locations naturally.
const templeStop=stops.find(s=>s.name==='गणेश मंदिर');Object.assign(templeStop,{a:-32.2,b:-49.25,w:.045,h:.055});
const ghatStop=stops.find(s=>s.name.startsWith('नदी घाट'));Object.assign(ghatStop,{a:0,b:-100.92,w:0,h:-.035});
const marketStop=stops.find(s=>s.name.startsWith('फळ बाजार'));if(clearAt(5.25,-4.1,.25,null))Object.assign(marketStop,{a:5.25,b:-4.1,w:-.78,h:-.06});
const chaiStop=stops.find(s=>s.name.startsWith('Kaka Chai'));
for(let a of [3.8,3.4,2.9]){const tx=sx+a,tz=sz;if(clearAt(tx,tz,.26,null)){Object.assign(chaiStop,{a:tx,b:tz,w:PI/2,h:-.06});break}}

travel(stops[4]);
