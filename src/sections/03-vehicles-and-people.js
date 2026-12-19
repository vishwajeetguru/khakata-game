const vehiclePack={"auto-rickshaw":window.KHAssets["vehicles/auto-rickshaw"],"red-commuter-motorcycle":window.KHAssets["vehicles/red-commuter-motorcycle"]};
const vehicleTemplates=new Map(),autoModels=[];
const unpackVehicle=(v,Type)=>{let a=atob(v),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new Type(b.buffer)};
async function loadVehicleTexture(url,srgb){const t=await new T.TextureLoader().loadAsync(url);t.flipY=false;t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;t.anisotropy=4;return t}
await kh52AssetBatch(Object.entries(vehiclePack),async([id,a])=>{
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(unpackVehicle(a.p,Float32Array),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.n,Int16Array),v=>v/32767),3));
 g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(unpackVehicle(a.uv,Uint16Array),v=>v/65535),2));
 g.setIndex(new T.BufferAttribute(unpackVehicle(a.i,Uint16Array),1));g.computeBoundingBox();g.computeBoundingSphere();
 const [map,orm,normal]=await kh52AssetBatch([[a.color,true],[a.orm,false],[a.normal,false]],([url,srgb])=>loadVehicleTexture(url,srgb));
 const material=new T.MeshStandardMaterial({map,roughnessMap:orm,roughness:1,metalnessMap:orm,metalness:.55,normalMap:normal,normalScale:new T.Vector2(.64,.64),envMapIntensity:.5});
 vehicleTemplates.set(id,{g,material,size:a.size});delete vehiclePack[id];if(kh52IOS)delete window.KHAssets['vehicles/'+id];
});
let kh37AutoGlass;
function kh37SplitAuto(g){
 const p=g.getAttribute('position'),ix=g.index.array,parent=Int32Array.from({length:p.count},(_,i)=>i),find=i=>{while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i];}return i;};
 if(p.count!==18220||ix.length!==58284)return null;
 for(let i=0;i<ix.length;i+=3){const r=find(ix[i]);parent[find(ix[i+1])]=r;parent[find(ix[i+2])]=r;}
 const outer=find(8761),inside=find(9463),body=[],glass=[];let removed=0;
 for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],r=find(a);
  if(r===outer){glass.push(a,b,c);continue;}
  if(r===inside){const ax=p.getX(a),bx=p.getX(b),cx=p.getX(c),ay=p.getY(a),by=p.getY(b),cy=p.getY(c),az=p.getZ(a),bz=p.getZ(b),cz=p.getZ(c);
   if(Math.abs(ax+bx+cx)<.355*3&&Math.min(ay,by,cy)>.867&&(ay+by+cy)<1.275*3&&Math.min(az,bz,cz)>.443&&Math.max(az,bz,cz)<.501){removed++;continue;}}
  body.push(a,b,c);
 }
 if(glass.length!==699||removed!==237)return null;
 const geo=indices=>{const q=new T.BufferGeometry();for(const [name,attr] of Object.entries(g.attributes))q.setAttribute(name,attr);q.setIndex(indices);q.computeBoundingSphere();q.computeBoundingBox();return q;};
 return {body:geo(body),glass:geo(glass),material:new T.MeshStandardMaterial({color:0xc6e7e4,metalness:.10,roughness:.20,transparent:true,opacity:.14,side:T.DoubleSide,depthWrite:false,envMapIntensity:.27})};
}
function makeVehicleModel(id,root,length,wide=1,tall=1){
 const t=vehicleTemplates.get(id),p=new T.Mesh(t.g,t.material),s=length/t.size[2];p.scale.set(s*wide,s*tall,s);
 p.castShadow=p.receiveShadow=true;root.add(p);
 if(id==='auto-rickshaw'){
  if(kh37AutoGlass===undefined)kh37AutoGlass=kh37SplitAuto(t.g);
  if(kh37AutoGlass){p.geometry=kh37AutoGlass.body;const pane=new T.Mesh(kh37AutoGlass.glass,kh37AutoGlass.material);pane.name='kh37-clear-auto-windshield';pane.renderOrder=2;p.add(pane);}
 }
 root.userData.vehicleAsset=id;return p;
}
// Grounded contact shadows under textured vehicles, also move with the motorcycles.
const vehicleShadow=(()=>{const cv=document.createElement('canvas');cv.width=cv.height=128;let c=cv.getContext('2d'),g=c.createRadialGradient(64,64,8,64,64,62);g.addColorStop(0,'#19150eb3');g.addColorStop(.55,'#19150e69');g.addColorStop(1,'#19150e00');c.fillStyle=g;c.fillRect(0,0,128,128);return new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})})();
function vehicleGroundShadow(p,w,l){let q=new T.Mesh(new T.PlaneGeometry(w,l),vehicleShadow);q.rotation.x=-PI/2;q.position.y=.006;p.add(q)}
for(let slot of autoSlots){const {x,y,z}=slot.position;let root=group(street,x,ridgeHeight(x,z)+y+.012,z);root.rotation.y=slot.rotation.y;makeVehicleModel('auto-rickshaw',root,2.58,1.05,1.03);vehicleGroundShadow(root,1.75,3.2);autoModels.push(root)}

// Reuse the same realistic mesh and textures for the stationary village cattle.
for(const spot of cowSpots){
 const root=group(street,spot.x,ridgeHeight(spot.x,spot.z)+.012,spot.z);root.userData.assetName="Cattle / "+spot.kind;
 root.rotation.y=spot.angle;
 cattleModel.make(root,spot.kind);
}

function enamel(color,metalness=.35,roughness=.23){return new T.MeshStandardMaterial({color,metalness,roughness})}
const silver=enamel(0xe0e4e8,.86,.16),rubber=enamel(0x15151a,.07,.67),golden=enamel(0xf8a534),sleeve=enamel(0x303d52,.0,.82),hand=enamel(0xb36d48,0,.77)
function ell(p,m,x,y,z,w,h,d){
 let a=mesh(p,new T.SphereGeometry(1,26,16),m,x,y,z);a.scale.set(w,h,d);return a}
function decal(p,text,color,s){
 let cv=document.createElement('canvas');cv.width=512;cv.height=166
 let k=cv.getContext('2d');k.fillStyle=color;k.beginPath();k.roundRect(3,3,506,160,64);k.fill()
 k.strokeStyle='#fff2cf';k.lineWidth=6;k.stroke();k.lineWidth=2;k.beginPath();k.roundRect(14,15,484,136,55);k.stroke()
 k.font='bold 65px sans-serif';k.textAlign='center';k.fillStyle='ivory';k.fillText(text,256,108)
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 let plate=new T.MeshBasicMaterial({map:tx,alphaTest:.4})
 mesh(p,new T.PlaneGeometry(.416,.135),plate,s*.214,.797,.173,0,s*PI/2,0)}
// All four rideable motorcycles use the same red commuter model, using the existing E controls.
for(let [bx,bz,a] of [[-100.15,-50,PI/2],[-1.6,9.84,-.103],[-2.38,1.36,-.18],[68.92,-19.15,1.92]]){
 let paint=enamel('#b71f21',.32,.22),model=group(street,bx,ridgeHeight(bx,bz)+.009,bz);
 model.rotation.y=a+PI;makeVehicleModel('red-commuter-motorcycle',model,2.01);vehicleGroundShadow(model,1.12,2.4);
 rides.push({name:'Red Motorcycle 125',paint,model,x:bx,z:bz,a,bx,bz,initial:a});
}
const gaugeNeedles=[]
function gauge(x,label,max){
 let cv=document.createElement('canvas');cv.width=cv.height=384
 let k=cv.getContext('2d');k.translate(192,192);k.fillStyle='#10191e';k.fillRect(-192,-192,384,384)
 for(let j=0;j<=40;j++){
 let a=(j/40*1.5+.75)*PI;k.save();k.rotate(a);k.fillStyle=j>34?'#ff6a3f':'#f7ebcf';k.fillRect(159,j%5?-1:-3,j%5?14:24,j%5?3:6);k.restore()
 if(j%5===0){k.fillStyle='#fdf6de';k.font='bold 31px sans-serif';k.textAlign='center';k.fillText(j*max/40,129*Math.cos(a),129*Math.sin(a)+9)}}
 k.font='bold 22px sans-serif';k.fillStyle='#ded5b7';k.fillText(label,0,72)
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace
 let p=group(bars,x,-.153,-.68);p.rotation.x=.2
 cyl(p,rubber,0,0,0,.073,.072,.09,40,PI/2)
 mesh(p,new T.TorusGeometry(.068,.005,8,40),silver,0,0,.046)
 mesh(p,new T.CircleGeometry(.066,48),new T.MeshBasicMaterial({map:tx}),0,0,.047)
 let needle=group(p,0,0,.049);box(needle,new T.MeshBasicMaterial({color:0xff4a22}),.022,0,0,.068,.0028,.002)
 cyl(p,silver,0,0,.051,.007,.007,.005,12,PI/2);gaugeNeedles.push(needle)}
gauge(-.083,'km/h',160);gauge(.083,'×1000 rpm',8)
const tank=ell(bars,rides[0].paint,0,-.397,-.317,.212,.178,.347)
cyl(bars,silver,0,-.226,-.431,.049,.053,.024,32,.14)
cyl(bars,rubber,0,-.211,-.434,.035,.036,.004,32,.14)
box(bars,rubber,0,-.24,-.56,.19,.072,.089)
for(let s of [-1,1]){
 const tube=(x,y,z,u,v,w,r,m=silver)=>rod3(bars,m,s*x,y,z,s*u,v,w,r)
 tube(0,-.214,-.542,.135,-.214,-.542,.016)
 tube(.135,-.214,-.542,.223,-.167,-.54,.016)
 tube(.222,-.167,-.54,.38,-.184,-.461,.015)
 tube(.299,-.175,-.502,.439,-.19,-.432,.026,rubber)
 tube(.31,-.149,-.562,.458,-.151,-.531,.007)
 tube(.276,-.15,-.545,.31,-.076,-.57,.006)
 tube(.31,-.076,-.57,.414,-.023,-.568,.006)
 let p=group(bars,s*.443,-.016,-.57);p.rotation.y=-s*.37
 cyl(p,rubber,0,0,0,.076,.074,.024,40,PI/2)
 mesh(p,new T.TorusGeometry(.072,.005,8,40),silver,0,0,.013)
 let g=new T.CircleGeometry(.069,44),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(1-uv.getX(i))*.50+(s<0?0:.5))
 mesh(p,g,new T.MeshBasicMaterial({map:rearRT.texture}),0,0,.014)
 box(bars,rubber,s*.284,-.177,-.511,.048,.066,.073,0,-s*.27,.05)
 box(bars,s>0?enamel(0xb92221):silver,s*.283,-.152,-.476,.023,.018,.012)
 cyl(bars,silver,s*.062,-.216,-.516,.012,.012,.014,8,PI/2)
 // Gripping hand, wrist and cuff
 tube(.388,-.207,-.406,.448,-.293,-.272,.043,hand)
 tube(.421,-.255,-.323,.58,-.425,-.12,.061,sleeve)
 tube(.419,-.249,-.331,.436,-.27,-.307,.064,rubber)
 let palm=ell(bars,hand,s*.372,-.17,-.438,.067,.046,.054);palm.rotation.y=-s*.46
 for(let i=0;i<4;i++){
 let u=.326+i*.025
 ell(bars,hand,s*u,-.157+i*.003,-.486+.012*i,.014,.025,.043).rotation.x=-.37
 ell(bars,hand,s*u,-.177+i*.003,-.514+.012*i,.013,.029,.014)}
 ell(bars,hand,s*.33,-.201,-.444,.037,.016,.02).rotation.y=-s*.6}
// Sea-green step-through with a gently curved leg shield and small pressed wheels.
const scooterPaint=enamel(0x19a997,.29,.24),creamPaint=enamel(0xffefc2,.2,.32)
{
 const bx=1.35,bz=10.62,a=.145,p=group(street,bx,.015,bz)
 p.rotation.y=PI+a
 const head=new T.MeshBasicMaterial({color:0xffefc4}),tail=new T.MeshBasicMaterial({color:0xff3814})
 const bar=(x,y,z,u,v,w,r,m=silver)=>rod3(p,m,x,y,z,u,v,w,r)
 for(let k of [-.593,.607]){
 for(let [r,t,m] of [[.183,.052,rubber],[.139,.016,silver]])mesh(p,new T.TorusGeometry(r,t,10,32),m,0,.23,k,0,PI/2)
 cyl(p,silver,0,.23,k,.127,.127,.12,20,0,0,PI/2)
 for(let s of [-1,1]){
 for(let i=0;i<6;i++)cyl(p,rubber,s*.061,.23+.083*Math.cos(i*PI/3),k+.083*Math.sin(i*PI/3),.027,.027,.005,10,0,0,PI/2)
 cyl(p,silver,s*.072,.23,k,.037,.037,.044,16,0,0,PI/2)}}
 ell(p,scooterPaint,0,.492,-.442,.275,.244,.477)
 ell(p,creamPaint,0,.558,-.492,.28,.105,.424)
 ell(p,scooterPaint,0,.641,-.43,.265,.11,.452)
 ell(p,rubber,0,.747,-.433,.255,.094,.439)
 ell(p,tail,0,.592,-.902,.146,.054,.025)
 box(p,scooterPaint,0,.237,.026,.441,.108,.76);box(p,rubber,0,.298,.065,.426,.023,.706)
 for(let i=-2;i<=2;i++)box(p,0x353333,i*.07,.314,.091,.018,.009,.485)
 for(let s of [-1,1]){
 bar(s*.078,.227,.607,s*.078,.833,.427,.028)
 bar(s*.221,.322,.39,s*.22,.856,.48,.013)
 bar(s*.168,.475,-.23,s*.18,.258,-.805,.049,rubber)
 bar(s*.184,.257,-.43,s*.185,.257,-.81,.031)
 bar(s*.19,.746,-.682,s*.17,.782,-.905,.014)
 bar(s*.16,1.024,.377,s*.375,1.001,.316,.024,rubber)
 bar(s*.208,1.022,.37,s*.302,1.225,.374,.009)
 ell(p,scooterPaint,s*.313,1.232,.376,.083,.056,.031)
 ell(p,silver,s*.313,1.232,.351,.074,.049,.013)
 ell(p,golden,s*.177,.747,.552,.039,.094,.04)
 cyl(p,golden,s*.19,1.013,.48,.031,.031,.046,16,PI/2)
 }
 bar(-.17,.782,-.905,.17,.782,-.905,.015)
 bar(0,.61,.417,0,1.017,.41,.059,rubber)
 ell(p,scooterPaint,0,.49,.61,.114,.072,.257)
 ell(p,scooterPaint,0,.603,.45,.247,.36,.139).rotation.x=.14
 ell(p,creamPaint,0,.628,.555,.125,.261,.055).rotation.x=.14
 for(let i=0;i<4;i++)box(p,rubber,0,.56+i*.03,.611,.118-i*.009,.012,.012)
 ell(p,scooterPaint,0,1.013,.42,.24,.117,.135)
 ell(p,silver,0,1.02,.525,.151,.091,.035)
 ell(p,head,0,1.021,.543,.133,.075,.026)
 box(p,creamPaint,0,.439,-.878,.225,.089,.014,.17)
 rides.push({name:'Monsoon Scooty',paint:scooterPaint,model:p,x:bx,z:bz,a,bx,bz,initial:a,scoot:true})
}
const fairing=group(bars)
ell(fairing,scooterPaint,0,-.217,-.679,.301,.126,.059)
ell(fairing,creamPaint,0,-.177,-.675,.202,.101,.052)
ell(fairing,rubber,0,-.157,-.661,.181,.086,.044)
ell(fairing,scooterPaint,0,-.402,-.54,.173,.145,.081)
for(let i of [-1,1])ell(fairing,golden,i*.215,-.199,-.555,.017,.011,.01)
fairing.visible=false
for(const needle of gaugeNeedles){needle.parent.userData.park=needle.parent.position.clone()}
let lastHorn=-10,hornTime=-10,talkTarget=null,chatEnd=0
function toot(){
 if(!mounted||mapOpen||life-lastHorn<.6)return
 lastHorn=hornTime=life
 let c=villageSounds.wake();if(!c)return
 if(mounted.cycle){tone(1130,.24,.043,'sine');tone(1510,.16,.026,'sine',.026);return;}
 for(let f of mounted.scoot?[565,735]:[397,498]){
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime
 o.type='sawtooth';o.frequency.value=f;o.frequency.setTargetAtTime(f*.97,t+.14,.03)
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.064,t+.02);g.gain.setValueAtTime(.061,t+.155);g.gain.exponentialRampToValueAtTime(.0001,t+.215)
 o.connect(g).connect(villageSounds.bus);o.start();o.stop(t+.23)}}

// Articulated pedestrians with shared instanced geometry.
const folk=[],mintPeople=[],kinds=[new T.SphereGeometry(1,12,9),new T.CylinderGeometry(.84,1,1,12),new T.BoxGeometry(),new T.CylinderGeometry(.69,1,1,16)]
const crowdBatches=kinds.map(g=>{
 let m=new T.InstancedMesh(g,new T.MeshLambertMaterial({vertexColors:false}),3200)
 m.frustumCulled=false;m.instanceMatrix.setUsage(T.DynamicDrawUsage);street.add(m);return m})
const folkNames=['Sanjay','Meera','Asha','Vilas','Shobha','Rahul','Madhav','Kavita','Prakash','Sneha','Mohan','Suman','Amol','Leela','Tara','Vijay','Nisha','Gopal','Ram','Radha','Deepa','Yash','Smita','Kiran','Ajay','Anita','Ravi','Pooja','Suraj','Shaila','Gauri','Suresh','Neeta','Anand','Hari','Lata','Nilesh','Priya','Mahesh','Vaishali','Manisha','Shankar','Maya','Amit','Ramesh','Usha','Kishor','Rekha']
const lines=['नमस्कार! Welcome to Khakata.','Fresh vegetables are on sale at the chowk.','Take the west road for the temple.','The bank is just past the bazaar.','The fields look beautiful after the rain.','Kaka makes the best ginger tea in the village.']
const portraits=await new T.TextureLoader().loadAsync(window.KHAssets["textures/payload-004"])
portraits.colorSpace=T.SRGBColorSpace
const portraitMat=new T.MeshLambertMaterial({map:portraits,emissiveMap:portraits,emissive:0x909090})
const heads=Array.from({length:8},(_,id)=>{
 const geo=new T.BufferGeometry(),pos=[],uv=[],idx=[]
 // Jaw, cheeks, brow and forehead. Project the portrait over the front half.
 let profile=[[0,.032,.044,.061],[.035,.054,.065,.049],[.1,.074,.084,.031],[.22,.089,.10,.017],[.38,.099,.114,.006],[.54,.098,.116,0],[.74,.099,.115,-.006],[.89,.081,.09,-.012],[1,.024,.048,-.014]]
 for(let j=0;j<=40;j++){
 let v=j/40,a=profile.findIndex(k=>k[0]>=v);a=Math.max(1,a)
 let r=profile[a-1],b=profile[a],f=(v-r[0])/(b[0]-r[0]),mix=k=>r[k]+(b[k]-r[k])*f
 for(let i=0;i<=56;i++){
 let u=(i/56-.5)*Math.PI*2,c=Math.cos(u),sn=Math.sin(u)
 let nose=.033*Math.exp(-u*u*43-(v-.361)**2*122)+.013*Math.exp(-u*u*72-(v-.47)**2*41)
 pos.push(mix(1)*sn,v*.29-.045,mix(2)*c+mix(3)+nose)
 let tx=.5+.339*Math.sin(Math.max(-1.57,Math.min(1.57,u)))*mix(1)/.099
 let chin=[.856,.908,.905,.933,.914,.94,.893,.904][id]
 uv.push((id%4+tx)/4,1-(Math.floor(id/4)+chin*(1-v)+.009*v)/2)
 let k=pos.length/3-1;if(i&&j)idx.push(k-58,k-57,k,k-58,k,k-1)
 }}
 geo.setIndex(idx);geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals();return geo
})

function person(X,Z,A,goalX,goalZ,job='',forceMale=false){
 let i=X===HX+1.3?7:folk.length,female=!forceMale&&[1,2,4,7,9,11].includes(i%12),sari=female&&i%3!==1,farmer=!forceMale&&!female&&i%3===0
 let root=new T.Group(),parts=[],torso=group(root,0,.865,0),head=group(torso,0,.632,0),limbs=[]
 let shirt=[0xf2db9c,0xe93a69,0x189489,0xffecd1,0xf88426,0x287dac,0xeee8dc,0x9347ae,0x2d5674,0xb9223b,0x52875a,0xe9b443][i%12]
 if(forceMale&&job.includes('आलू'))shirt=0xc2b18b;
 let skin=X===HX+1.3?0xf6b18a:[0xae603a,0xcb8150,0x925131,0xcb8c62,0xac6040][i%5],pants=farmer?0xf6eddb:female?0x292848:0x263f54,hair=i%10===0?0x534140:0x221819,trim=0xffcf55
 const part=(parent,type,c,x,y,z,w,h,d,r=0)=>{let l=group(parent,x,y,z);l.scale.set(w,h,d);l.rotation.z=r;parts.push([l,type,new T.Color(c)]);return l}
 const ball=(p,c,...a)=>part(p,0,c,...a),cone=(p,c,...a)=>part(p,1,c,...a),slab=(p,c,...a)=>part(p,2,c,...a)
 let stature=.93+(i*7%13)*.011;root.scale.set(stature*(.93+i%4*.043),stature,stature)
 ball(root,0x30271e,0,.017,0,.285,.012,.185)
 ball(torso,shirt,0,.29,0,.207,.315,.137)
 cone(torso,shirt,0,.165,0,.19,.407,.14)
 ball(torso,shirt,0,.478,0,.229,.085,.132)
 cone(torso,skin,0,.563,0,.071,.15,.069)
 if(sari||farmer||female){
 let hem=sari?.789:farmer?.356:.285
 part(torso,3,shirt,0,.025-hem/2,0,.246,hem,.182)
 cone(torso,trim,0,.057-hem,0,.248,.032,.184)}
 if(sari||female){
 let drape=sari?0xeeac32:0xf5d8a5
 slab(torso,drape,0,.279,.137,.128,.624,.027,-.565)
 slab(torso,shirt,0,.28,.155,.087,.61,.016,-.565)
 slab(torso,drape,.17,.141,-.127,.144,.77,.044,.082)
 }else{
 for(let j=0;j<4;j++)ball(torso,0xd1c5a3,0,.435-j*.087,.139,.009,.009,.007)
 for(let s of [-1,1])slab(torso,shirt,s*.046,.483,.105,.069,.095,.031,-s*.57)
 if(farmer){slab(torso,0xc4431d,.141,.31,.116,.071,.481,.04,.08);slab(torso,trim,.146,.107,.143,.069,.025,.01)}
 else slab(torso,shirt,.097,.338,.118,.095,.106,.022)}
 let fid=[0,1,2,5,4,3,6,7,3,1,0,4][i%12]
 if(i>=12)fid=({0:6,6:5,5:3,3:0,1:4,4:2,2:7,7:1})[fid]
 if(forceMale)fid=3
 const mask=head.userData.mask=new T.Mesh(heads[fid],portraitMat);street.add(mask);mask.matrixAutoUpdate=false
 hair=fid===5?0x625650:0x1e1516
 ball(head,hair,0,.193,-.027,.106,.072,.116)
 ball(head,hair,0,.116,-.066,.106,.128,.082)
 if(female){
 ball(head,hair,0,.065,-.135,.085,.088,.082)
 if(i%2)ball(head,hair,0,-.044,-.138,.052,.16,.05)}
 
 if(farmer){
 if(i%2){cone(head,0xfff9e6,0,.241,0,.143,.084,.132);ball(head,0xfff9e6,0,.274,0,.122,.041,.124)}
 else for(let n=0;n<4;n++)ball(head,n%2?0xf58924:0xd14421,0,.199+n*.03,0,.16-n*.009,.051,.155-n*.007,(n%2?1:-1)*.13)}
 for(let s of [-1,1]){
 ball(head,skin,s*.1,.066,-.003,.015,.032,.021)
 if(female)ball(head,trim,s*.105,.023,.005,.009,.019,.012)
 let leg=group(root,s*.095,.863,0),knee=group(leg,0,-.395,0),arm=group(torso,s*.212,.463,0),elbow=group(arm,0,-.288,0)
 limbs.push({leg,knee,arm,elbow,s})
 if(!sari){
 cone(leg,pants,0,-.193,0,.087,.414,.089);ball(leg,pants,0,-.39,0,.078,.083,.079)
 cone(knee,pants,0,-.181,0,.066,.39,.067)}
 ball(knee,0x382723,0,-.409,.042,.072,.05,.138)
 ball(knee,0x241c19,0,-.44,.049,.074,.023,.14)
 arm.rotation.z=s*.1
 ball(arm,shirt,0,-.04,0,.077,.094,.077)
 cone(arm,shirt,0,-.117,0,.072,.215,.071)
 cone(arm,skin,0,-.25,0,.048,.11,.05)
 ball(elbow,skin,0,0,0,.051,.058,.053)
 cone(elbow,skin,0,-.123,0,.043,.246,.046)
 ball(elbow,skin,0,-.288,.01,.047,.078,.041)
 if(female)cone(elbow,trim,0,-.215,0,.047,.025,.05)
 if(s===1&&i%4===1){let bag=group(elbow,0,-.3,0)
 for(let q of [-1,1])slab(bag,0x775135,0,-.081,q*.053,.018,.18,.02).rotation.x=-q*.43
 slab(bag,0xcb8f4d,0,-.269,0,.122,.237,.282)
 slab(bag,0xe7c388,.063,-.264,0,.007,.033,.275)}}
 root.position.set(X,.013,Z);root.rotation.y=A
 folk.push({root,head,limbs,parts,torso,female,home:[X,Z],end:goalX==null?null:[goalX,goalZ],toward:true,phase:i*2.4,angle:A,pause:0,sari,name:folkNames[i]||'Neighbour',line:job||lines[i%lines.length],i})}
// Pairs, stall keepers and people crossing the road.
person(-2.83,7.18,1.26);person(-1.77,7.63,-1.97)
person(1.42,5.32,0,1.42,8.55)
person(-3.55,.17,-1.47,null,null,'गरम चहा! Have a cup of tea before you go.')
person(3.64,-.65,1.46)
person(-1.47,-4,0,-1.47,-.31)
person(1.64,-2.32,PI,1.64,-9)
person(-4.1,-4.6,1.5);person(-3.25,-4.57,-1.68)
person(-4.1,-6,0,-4.1,-3)
person(7,-10.25,0,null,null,'Fresh tomatoes and limes today!')
person(7,-8.19,PI)
person(-7,-10.25,0);person(-7,-8.19,PI)
person(-6,-9.76,1.57,4.81,-9.76)
person(5.78,-18.35,-1.57,-4.65,-18.35)
person(-1.42,-18,PI,-1.42,-40);person(1.3,-32,0,1.3,-19)
person(3.51,-24,-1.4);person(2.54,-23.74,1.85)
person(-1.9,-29.5,1.57,2.32,-29.5)
person(-6.52,-23.42,.8,null,null,'खाकटा ग्रामपंचायतीत आपले स्वागत आहे!');person(-1.4,-45.23,PI,-1.4,-69)
person(1.6,-61,0,1.6,-41)
person(11,-10.99,0);person(21,-17,PI)
person(9.4,-14.7,1.57,28,-14.7);person(30,-12.95,-1.57,13,-12.95)
person(-15,-13,-1.57,-32,-13);person(-25,-15.2,1.57,-16,-15.2)
person(-30,-18,PI,-30,-50);person(-32.25,-41,0,-32.25,-17)
person(-27,-45.1,PI);person(-30,-53.42,2.4);person(-29.32,-54.3,-.84)
person(-26,-50,PI/2,-3,-50);person(-6,-48.6,-PI/2,-28,-48.6)
person(32,-17,PI,32,-47);person(30,-38,0,30,3)
person(40,-16,1.8);person(41,-16.3,-1.26)
person(16,-51,1.5,36,-51);person(22,-49,-1.5,3,-49)
person(-31,8,PI,-31,-8);person(13,18,1.57,34,18)
person(-10,17,-1.57,-32,17)
person(79,-12,1.57,91,-12);person(57,-13,-1.57,42,-13)
person(-78,-15,1.57,-45,-15);person(60,46,3.14,60,22)
const gate=group(street,HX+.79,0,HZ),door=group(street,HX+.82,0,HZ-2.98)
ironGate(gate,0,1.02,.7,2.68)
box(gate,grill,.51,1.68,0,1.02,.04,.045)
box(gate,0xbaa577,.94,1.6,.068,.032,.225,.05)
box(door,0x6c2615,.46,1.86,0,.92,2.34,.076)
for(let i=0;i<9;i++)box(door,0x86381c,.46,.84+i*.25,.044,.84,.23,.012)
box(door,0xdeb358,.814,1.6,.091,.04,.22,.055)
person(HX+1.3,HZ-3.24,0,null,null,'आ गए आप? चाय बनाऊँ?')
const anjali=folk.pop();anjali.name='Resident';anjali.head.userData.mask.visible=false
const faceTile=window.KHAssets["textures/payload-005"],bride=anjali.head.userData.mask
const bridalMap=await new T.TextureLoader().loadAsync(faceTile)
bridalMap.colorSpace=T.SRGBColorSpace
bride.material=new T.MeshLambertMaterial({map:bridalMap,emissiveMap:bridalMap,emissive:0x727272})
bride.geometry=bride.geometry.clone()
const facialUV=bride.geometry.attributes.uv,facialPos=bride.geometry.attributes.position
// Follow the photographed head tilt and perspective along each latitude.
const registration=[[0,836,698,22,48],[.09,829,681,42,77],[.225,822,638,67,118],[.35,813,605,70,134],[.515,812,555,76,131],[.64,804,521,71,133],[.8,809,464,78,128],[1,832,385,44,65]]
for(let j=0;j<=40;j++){
 let v=j/40,i=Math.max(1,registration.findIndex(a=>a[0]>=v)),lo=registration[i-1],hi=registration[i],f=(v-lo[0])/(hi[0]-lo[0]),at=k=>lo[k]*(1-f)+hi[k]*f
 for(let q=0;q<=56;q++){
 let n=j*57+q,u=(q/56-.5)*2*PI,s=Math.sin(Math.max(-1.57,Math.min(1.57,u)))
 let dx=s*at(s<0?3:4),dy=at(2)-dx*.164
 facialUV.setXY(n,(at(1)+dx-703)/284,1-(dy-350)/356)
 }}
const rest=facialPos.array.slice()
let speechBuffer,speaker,meterNode,spoken=0,loadingSpeech
const samples=new Uint8Array(512)
function prepareGreeting(){
 let c=villageSounds.wake()
 if(!c||speechBuffer||loadingSpeech||!window.kh59DecodeVoice)return
 loadingSpeech=window.kh59DecodeVoice("home",c).then(buffer=>{speechBuffer=buffer;}).finally(()=>{loadingSpeech=null;})
}
async function speakWelcome(){
 if(speaker)return
 prepareGreeting();await loadingSpeech
 if(!speechBuffer||speaker||!villageSounds.audible||villageSounds.muted||!atHouse()||visit<5.7||visit>15)return
 let c=villageSounds.wake(),node=c.createBufferSource(),level=c.createGain()
 meterNode=c.createAnalyser();meterNode.fftSize=512;node.buffer=speechBuffer;level.gain.value=1.32
 node.connect(meterNode).connect(level).connect(villageSounds.bus)
 speaker=node;node.onended=()=>{if(speaker===node)speaker=null;node.disconnect();level.disconnect()}
 node.start();spoken++
}
let openness=0
function updateSpeech(){
 if(!speaker&&!openness)return
 let amount=0
 if(speaker){
 if(!atHouse()){speaker.stop();speaker=null}
 else{meterNode.getByteTimeDomainData(samples);for(let a of samples)amount+=(a-128)**2;amount=Math.min(1,Math.sqrt(amount/512)*.115)}
 }
 openness=openness*.36+amount*.64
 if(openness<.006)openness=0
 for(let j=0;j<16;j++)for(let i=16;i<=40;i++){
 let k=j*57+i
 facialPos.setY(k,rest[k*3+1]-openness*.009*Math.exp(-(((i-28)/5)**2)-(((j-6)/3)**2)))
 }
 facialPos.needsUpdate=true
}

let visit=-1
function ring(){
 if(visit>=0||mounted||mapOpen)return
 prepareGreeting();visit=0;message('घंटी बजी  •  अंजलि आ रही हैं')
 let c=villageSounds.wake();if(!c)return
 for(let [hz,delay] of [[784,0],[622,.49]])for(let r of [1,2,3.01]){
 let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay
 o.frequency.value=hz*r;g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.21/r**2,t+.014);g.gain.exponentialRampToValueAtTime(.0001,t+1.65/r)
 o.connect(g).connect(villageSounds.bus);o.start(t);o.stop(t+1.75)}
}
function atHouse(){return !controlled&&!mounted&&!mapOpen&&Math.abs(x-HX)<7&&z>HZ&&z<HZ+12}
function ringHere(){return atHouse()&&Math.hypot(x-HX-2.32,z-HZ)<3.4}
function bellPress(){
 if(!atHouse())return
 if(visit>=0){if(visit>5.8&&visit<15&&atHouse()){speakWelcome();message('निवासी  •  आ रही हूँ, एक मिनट रुकिए।');tipUntil=performance.now()+3500};return}
 if(!ringHere()||z<HZ+2.65||x<HX+.6){x=HX+1.97;z=HZ+4.26;yaw=.32;pitch=-.085;keys={};dirty=true}
 ring()}
$('ring').onclick=bellPress
$('family').onclick=()=>{
 if(mounted){interactBike();if(mounted)return}
 if(mapOpen)toggleMap()
 keys={};x=HX;z=HZ+Math.max(7.9,11.7/camera.aspect);yaw=0;pitch=.113;dirty=true;sway=0;tipUntil=0
}
function visitTick(dt){
 $('ring').hidden=!atHouse()||visit>=0
 updateSpeech();if(visit<0)return
 visit+=dt
 const t=visit,p=anjali,cut=v=>Math.min(1,Math.max(0,v)),ease=v=>cut(v)**2*(3-2*cut(v))
 door.rotation.y=1.56*ease((t-.53)*1.6)*(1-ease((t-21)*1.45))
 gate.rotation.y=1.58*ease((t-2.18)*1.3)*(1-ease((t-18.65)*1.55))
 let f=cut((t-1.31)/4.68)-cut((t-16)/4.68),u=1.3-.42*ease((f-.82)*6),v=-3.36+5.42*f
 if(t>1.25&&!folk.includes(p))folk.push(p)
 if(t>=22){folk.splice(folk.indexOf(p),1);p.head.userData.mask.visible=false;if(typeof khNPCs!=="undefined"&&khNPCs.has(p))khNPCs.get(p).root.visible=false;visit=-1;return}
 p.root.position.set(HX+u,.018+.68*(1-cut(v/1.275)),HZ+v)
 let a=Math.atan2(x-HX-u,z-HZ-v)
 p.root.rotation.y=t<6?0:t>15?PI*ease(t-15)+a*(1-ease(t-15)):a
 let step=(t>1.31&&t<5.99||t>16&&t<20.68)?Math.sin(39*f):0
 p.torso.position.y=.865+.022*Math.abs(step)
 p.head.rotation.x=.045*Math.sin(5*t)
 for(let l of p.limbs){l.leg.rotation.x=l.s*step*.29;l.knee.rotation.x=Math.max(0,-l.s*Math.cos(39*f))*.32
 l.arm.rotation.x=-l.s*step*.21;l.arm.rotation.z=l.s*.12;l.elbow.rotation.x=-.21
 if(l.s===-1&&t>5.8&&t<10){let w=ease((t-5.8)*2)*ease((10-t)*2);l.elbow.rotation.x-=1.47*w;l.arm.rotation.x=-.72*w;l.arm.rotation.z-=w*(.45+.21*Math.sin(6*t))}}
 if(t>=6&&t-dt<6&&atHouse()){speakWelcome();message('निवासी  •  आ रही हूँ, एक मिनट रुकिए।');tipUntil=performance.now()+4200}
}
const hours=['सुबह','दोपहर','शाम','रात']
let hour=0
const skyView=new T.Mesh(new T.SphereGeometry(565,46,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,uniforms:{sky:atmosphere.pano,period:atmosphere.period},
 vertexShader:'varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
 fragmentShader:`uniform sampler2D sky;uniform float period;varying vec3 dir;
 void main(){
 vec3 d=normalize(dir);float y=max(d.y,0.);
 vec2 uv=vec2(atan(d.z,d.x)*.159155+.5,asin(d.y)*.31831+.5);
 vec3 prev=texture2D(sky,uv).rgb;
 ${kh47Mobile?'prev=.028*(exp('+kh51SkyLogGLSL+'*prev)-1.);':''}
 float clouds=smoothstep(.015,.33,prev.r-prev.b*.24);
 vec3 sun=normalize(period<.5?vec3(-.62,.51,.65):vec3(.32,.95,.42));
 float shine=max(0.,dot(d,sun));
 vec3 c=mix(period<.5?vec3(.83,.65,.49):vec3(.67,.87,1.15),vec3(.026,.23,.76),smoothstep(0.,.58,y)*.9+.10);
 c=mix(c,vec3(1.48,1.39,1.26),clouds*.32*smoothstep(.12,.55,y));
 c+=vec3(3.,2.1,1.2)*(pow(shine,90.)*.34+4.*smoothstep(.9996,.99985,shine));
 if(period>1.5)c=prev;
 if(period>2.5){
 float moon=dot(d,normalize(vec3(-.51,.548,-1.)));
 vec2 star=floor(uv*vec2(2250.,1125.));
 float r=fract(sin(dot(star,vec2(37.3,78.1)))*45272.91);
 c=mix(vec3(.034,.057,.141),vec3(.001,.004,.021),sqrt(y))+vec3(.014,.017,.028)*clouds;
 c+=vec3(.55,.72,1.)*(.29*pow(max(moon,0.),260.)+3.*smoothstep(.99945,.99955,moon)+step(.9982,r)*.89*smoothstep(.04,.3,y));}
 gl_FragColor=vec4(c,1.);}`}))
skyView.frustumCulled=false;skyView.renderOrder=-10;street.add(skyView)
function setClock(i){
 hour=i%4;atmosphere.period.value=hour;$('clock').textContent=hours[hour]+'  ·  N'
 street.children.forEach(o=>{if(o.isHemisphereLight)o.intensity=[1.6,1.94,.89,.38][hour];if(o.isDirectionalLight){o.intensity=[2.18,2.45,1.52,.58][hour];o.color.set([0xffdfbd,0xfff4ea,0xffdbbd,0x96bbff][hour])}})
 portraitMat.emissive.set(hour===3?0x575767:0x909090);bride.material.emissive.copy(portraitMat.emissive).multiplyScalar(.70)
 dirty=true
}
$('clock').onclick=()=>setClock(hour+1)

function nearestPerson(){let b=null,d=2.85;for(let p of [...folk,...mintPeople]){if(p.mintReplacement||p.v8Fallen||p.khRainHidden)continue;let r=Math.hypot(p.root.position.x-x,p.root.position.z-z);if(r<d){b=p;d=r}}return b}
function talk(){
 if(mapOpen||mounted)return
 let n=nearestPerson()
 if(!n){message('Walk closer to a villager');return}
 if(n===anjali){message('निवासी  •  '+n.line);tipUntil=performance.now()+3600;return}let repeat=talkTarget===n&&life<chatEnd;talkTarget=n;chatEnd=life+3.6;if(n===teaSeller)v10PlayTea(true);else v11Talk(n,repeat);message(n.name+'  •  '+n.line);tipUntil=performance.now()+3600}
function crowdTick(dt){
 const counts=[0,0,0,0],S=Math.sin,C=Math.cos
 for(let p of folk){
 if(p.mintReplacement||p.khRainHidden){p.head.userData.mask.visible=false;continue}
 let v=p.root.position,dx=v.x-x,dz=v.z-z,d=Math.hypot(dx,dz),t=life+p.i,face=p.angle,speed=0;const aerial=flight&&kh21NearAerial(v.x,ridgeHeight(v.x,v.z)+1,v.z,50)
 if(!p.v8Fallen&&!(p.v8DodgeUntil>life)&&!p.khShelter&&p!==anjali&&!p.tea&&!p.cartVendor&&(flight?aerial:d<36)&&!mapOpen){
 let side=dx*C(yaw)-dz*S(yaw),ahead=-dx*S(yaw)-dz*C(yaw)
 let alert=mounted&&ahead>-1.1&&ahead<(life-hornTime<2?12:Math.max(4,Math.abs(velocity)*.7))&&Math.abs(side)<1.67
 let chat=p===talkTarget&&life<chatEnd&&d<4,turn=chat||d<1.56||alert
 let vx=0,vz=0
 const target=p.toward&&p.end?p.end:p.home,tx=target[0]-v.x,tz=target[1]-v.z,td=Math.hypot(tx,tz);
 const pathHeld=!!(p.end&&!alert&&!chat&&!(p.pause>life)&&td>.11&&window.kh60RightOfWay?.(p,v,tx/td,tz/td));
 if(pathHeld){face=Math.atan2(tx,tz);}else if(alert||d<.84){
 let away=side>=0?1:-1
 vx=alert?away*C(yaw):dx/(d||1);vz=alert?-away*S(yaw):dz/(d||1);speed=alert?2.42:1.36
 }else if(!chat){
 let dest=p.toward&&p.end?p.end:p.home
 let a=dest[0]-v.x,b=dest[1]-v.z,r=Math.hypot(a,b)
 if(p.pause>life){}else if(r<.08){if(p.end){p.toward=!p.toward;p.pause=life+1.3+(p.i%4)*.52}}
 else{vx=a/r;vz=b/r;speed=.84+.085*(p.i%5);face=Math.atan2(vx,vz)}}
 if(speed>0){
 let tryStep=(u,w)=>kh27CrowdStepClear(p,u,w)
 let u=v.x+vx*speed*dt,w=v.z+vz*speed*dt
 if(tryStep(u,w)){v.x=u;v.z=w}else if(kh27CrowdSidestep(p,v,vx,vz,speed*dt)){face=Math.atan2(v.x-(u-vx*speed*dt),v.z-(w-vz*speed*dt));speed*=.76;}
 else if(p.kh28YieldUntil>life){speed=0}
 else if(p.end&&!alert){p.toward=!p.toward;p.pause=life+.39;speed=0}
 else speed=0}
 if(turn)face=Math.atan2(-dx,-dz)
 let diff=face-p.root.rotation.y
 p.root.rotation.y+=Math.atan2(S(diff),C(diff))*Math.min(1,dt*6)
 p.phase+=dt*speed*5.4
 let step=S(p.phase)*Math.min(1,speed),wave=chat||alert||(!p.end&&S(t*.71)>.65)
 p.head.rotation.y=turn?0:S(t*1.24)*.25;p.head.rotation.x=.054*S(t*(wave?5:1.64))
 p.torso.position.y=.865+.019*Math.abs(step)+.004*S(t*2.2);p.torso.rotation.y=.08*step
 for(let l of p.limbs){
 l.leg.rotation.x=l.s*step*(p.sari?.165:.455)
 l.knee.rotation.x=Math.max(0,-l.s*C(p.phase))*.54*Math.min(1,speed)
 l.arm.rotation.x=p.deal&&l.s===1?-1.34:-l.s*step*.37+(wave&&l.s<0?-.55:0)
 l.elbow.rotation.x=wave&&l.s<0?-1.38+.32*S(t*5):-.21-.13*Math.abs(step)
 l.arm.rotation.z=l.s*(wave&&l.s<0?.55:.115)}
 }
 if(p.tea&&!p.v8Fallen){let t=life+p.teaOffset,drink=Math.pow(.5+.5*Math.sin(t*.85),3),arm=p.limbs.find(l=>l.s===-1);
 p.root.rotation.y=p.angle;p.torso.rotation.y=.035*Math.sin(t);p.head.rotation.x=.04-.10*drink;
 arm.arm.rotation.x=-.40-.98*drink;arm.arm.rotation.z=-.13;arm.elbow.rotation.x=-.72-.45*drink;
 p.root.updateMatrixWorld(true);
 let hand=new T.Vector3(0,-.277,.061).applyMatrix4(arm.elbow.matrixWorld);p.cup.position.copy(hand);p.cup.position.y+=.052;
 p.cup.rotation.set(.09+.19*drink,p.root.rotation.y,0);p.cup.visible=flight?aerial:d<36;
 if(p.pani){p.cup.position.y-=.035;p.cup.visible=(flight?aerial:d<36)&&drink<.90;
  let other=p.limbs.find(l=>l.s===1);other.arm.rotation.x=-.46;other.elbow.rotation.x=-1.03;
  p.root.updateMatrixWorld(true);p.plate.position.copy(new T.Vector3(0,-.277,.055).applyMatrix4(other.elbow.matrixWorld));p.plate.position.y+=.04;p.plate.visible=flight?aerial:d<36;}
 }
 let mask=p.head.userData.mask
 mask.visible=flight?aerial:d<=34
 if(p.khFull){mask.visible=false;continue}
 if(flight?!aerial:d>34)continue
 p.root.updateMatrixWorld(true)
 mask.matrix.copy(p.head.matrixWorld);mask.matrixWorldNeedsUpdate=true
 for(let [node,k,c] of p.parts){let batch=crowdBatches[k],n=counts[k]++;batch.setMatrixAt(n,node.matrixWorld);batch.setColorAt(n,c)}
 }
 crowdBatches.forEach((m,i)=>{m.count=counts[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true})
}

const rideHint=document.createElement('div')
rideHint.style.cssText='position:fixed;bottom:77px;left:50%;transform:translateX(-50%);background:#101c20eb;border-radius:9px;color:#ffdc8c;padding:11px 18px;font:bold 14px system-ui;text-align:center;pointer-events:none;z-index:1;max-width:76vw'
rideHint.id='kh39WorldPrompt';rideHint.classList.add('kh39Interact');rideHint.setAttribute('role','status');rideHint.hidden=true;
document.body.append(rideHint)
let rideStart=0,mounted=null,velocity=0,lean=0,motor,tipUntil=0,tip='',rearTime=-1
const baseTips=$('tips').innerHTML
function motorSound(on){
 if(!on){if(motor){motor.g.gain.setTargetAtTime(0,motor.c.currentTime,.055);motor.os.forEach(o=>o.stop(motor.c.currentTime+.4));motor=null}return}
 if(mounted?.cycle)return;let c=villageSounds.wake();if(!c)return
 let g=c.createGain(),filter=c.createBiquadFilter();filter.frequency.value=mounted?.scoot?490:300;g.gain.value=.0001;g.gain.setTargetAtTime(.059,c.currentTime,.07)
 filter.connect(g).connect(villageSounds.bus)
 let os=[1,2.02,.51].map((r,i)=>{let o=c.createOscillator();o.type=i?'triangle':'sawtooth';o.frequency.value=55*r;o.connect(filter);o.start();return o})
 motor={g,c,os,filter}}
function nearby(){
 const candidates=rides.filter(b=>Math.hypot(b.x-x,b.z-z)<2.75);
 const score=b=>{let dx=b.x-x,dz=b.z-z,d=Math.hypot(dx,dz);if(d<.18)return d;let forward=(-dx*Math.sin(yaw)-dz*Math.cos(yaw))/d;return d-1.5*forward};
 return candidates.sort((a,b)=>score(a)-score(b))[0];
}
function slopeOK(u,v,r){
 if(u>-101)return true
 let dx=ridgeHeight(u+.45,v)-ridgeHeight(u-.45,v),dz=ridgeHeight(u,v+.45)-ridgeHeight(u,v-.45)
 return dx*dx+dz*dz<(r>.29?.37:.72)
}
function clearAt(u,v,r,ignore){
 return Math.hypot(u,v+14)>3.49+r&&inland(u,v)&&slopeOK(u,v,r)&&(window.kh38RoadProbe?.()||ignore===villageTraffic.bus||!villageTraffic.bus?.blocksPoint?.(u,v,r))&&(window.kh38RoadProbe?.()||!window.kh27VehicleBlocks?.(u,v,r,ignore))&&!blocks.some(b=>{if(b.kh23BusProxy||ignore?.solids?.includes(b)||b.kh38VehicleProxy&&window.kh38RoadProbe?.())return false;let [X,Z,w,d]=b;return Math.abs(u-X)<w+r&&Math.abs(v-Z)<d+r&&!window.v13SkipBlock?.(b,u,v)})&&!rides.some(b=>b!==ignore&&[-.63,0,.63].some(i=>Math.hypot(u-b.x-i*Math.sin(b.a),v-b.z-i*Math.cos(b.a))<r+.3))}
function message(t){tip=t;tipUntil=performance.now()+1750}
function kh26SafeVehicleExit(u,v,heading,half,ride=null,avoid=null){
 const candidates=[];
 for(const gap of [.55,.95,1.5,2.15])for(const sign of [1,-1])for(const forward of [0,-.62,.62,-1.25,1.25]){
  const side=sign*(half+gap),px=u+Math.cos(heading)*side+Math.sin(heading)*forward,pz=v-Math.sin(heading)*side+Math.cos(heading)*forward;
  if(avoid?.(px,pz)||window.kh37DriverGroundNear?.(px,pz,.70))continue;
  if(Math.abs(ridgeHeight(px,pz)-ridgeHeight(u,v))>.72||!clearAt(px,pz,.33,ride))continue;
  if(folk.some(n=>!n.mintReplacement&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.61)||mintPeople.some(n=>n.route&&!n.khRainHidden&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.61))continue;
  candidates.push({px,pz,score:gap+Math.abs(forward)*.4+(roadNear(px,pz,.15)?.9:0)});
 }
 candidates.sort((a,b)=>a.score-b.score);const p=candidates.find(q=>window.kh44SafeExitSwept?.(u,v,heading,half,ride,q.px,q.pz,avoid)!==false);return p?[p.px,p.pz]:null;
}
function interactBike(){
 if(mapOpen)return
 if(!mounted){
 let b=nearby();if(!b){message('Walk closer to a bike or scooty • Look for the blue dots on M');return}
 mounted=b;x=b.x;z=b.z;yaw=b.a;pitch=-.081;velocity=lean=0;b.model.visible=false;tank.material=b.paint;rearTime=-1;motorSound(true)
 $('tips').textContent='W Accelerate　 S Brake / reverse　 A D Steer　 Space Stop　 E Get off　 B Horn'+(b.cycle?'':'　 Shift Boost')+'　 G Whistle　 Shift+M Map'
 }else{
 let b=mounted;
 if(Math.abs(velocity)>.45){message('Stop before getting off');return;}
 const landing=kh26SafeVehicleExit(x,z,yaw+PI,.43,b);
 if(!landing){message('Move to an open spot first');return;}
 kh26StartAlight(b,null);
 b.model.position.set(x,ridgeHeight(x,z)+.027,z);b.model.rotation.set(Math.atan2(ridgeHeight(x+.7*Math.sin(yaw),z+.7*Math.cos(yaw))-ridgeHeight(x-.7*Math.sin(yaw),z-.7*Math.cos(yaw)),1.4),yaw+PI,0,"YXZ");b.model.visible=true;mounted=null;motorSound(false)
 ;[x,z]=landing;yaw=Math.atan2(x-b.x,z-b.z);pitch=-.53;velocity=lean=0;$('tips').innerHTML=baseTips
 }
 dirty=true;tipUntil=0;keys={}}
function hint(){
 if((mounted||controlled?.vehicle)&&performance.now()>=tipUntil){rideHint.hidden=true;return;}
 let b=nearby(),who=nearestPerson(),msg=performance.now()<tipUntil?tip:byPump()?'F　•　हापसी / Pump water':mounted?mounted.name+'　 •　'+Math.round(Math.abs(velocity)*3.6)+' km/h'+(velocity<0?'　 R':''):b?'E　•　Ride '+b.name:who?'T　•　Talk to '+who.name:''
 let act=nearestAct()
 if(act&&performance.now()>=tipUntil)msg=act.key.replace('Key','')+'　•　'+valOf(act.label)
 const vehicleHint=performance.now()>=tipUntil?window.kh27VehicleHint?.():null;
 if(vehicleHint)msg=vehicleHint;
 rideHint.hidden=!vehicleHint&&atHouse()&&visit<0&&!b&&!act||!msg||mapOpen||document.body.classList.contains('clean')
 rideHint.style.bottom=mounted?'auto':'77px';rideHint.style.top=mounted?'76px':'auto';rideHint.style.left=mounted?'18px':'50%';rideHint.style.transform=mounted?'none':'translateX(-50%)';if(rideHint.textContent!==msg){
 rideHint.textContent=msg
 if(msg.startsWith('निवासी  •')){let icon=document.createElement('img');icon.src=faceTile;icon.style.cssText='width:56px;height:56px;border-radius:50%;object-fit:cover;object-position:50% 62%;vertical-align:middle;margin-right:12px;border:2px solid #f9c476';rideHint.prepend(icon)}
 }}
function drive(dt){
 let f=k=>Number(!!keys[k]),steer=(f('KeyA')||f('ArrowLeft'))-(f('KeyD')||f('ArrowRight')),throttle=f('KeyW')-f('KeyS')
 if(keys.Space||!throttle)velocity=Math.sign(velocity)*Math.max(0,Math.abs(velocity)-dt*(keys.Space?16:3.7))
 else {const boost=kh36Boost(throttle,!mounted.cycle);velocity=clamp(velocity+dt*throttle*(velocity*throttle<0?11:(mounted.scoot?4.8:5.7)*(1+.36*boost)),-3,(mounted.scoot?13:18)*(1+.24*boost));}
 const fits=(u,v,a)=>kh38CanRide(u,v,a)&&kh38StaticRoadProbe(()=>[-.67,0,.67].every(i=>{
 let U=u+i*Math.sin(a),V=v+i*Math.cos(a)
 return clearAt(U,V,.33,mounted)&&(Math.abs(velocity)>=1.25||(!folk.some(n=>!n.mintReplacement&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.57)&&!mintPeople.some(n=>n.route&&!n.v8Fallen&&!n.khRainHidden&&Math.hypot(U-n.root.position.x,V-n.root.position.z)<.64)))}))
 let angle=yaw+dt*steer*(velocity<-.1?-1:1)*(1.45-.028*Math.abs(velocity))
 if(fits(x,z,angle))yaw=angle
 let n=Math.ceil(Math.abs(velocity)*dt/.13)
 for(let i=0;i<n;i++){let u=x-Math.sin(yaw)*velocity*dt/n,v=z-Math.cos(yaw)*velocity*dt/n
 if(!fits(u,v,yaw)){velocity=0;break}x=u;z=v}
 Object.assign(mounted,{x,z,a:yaw})
 let speed=Math.abs(velocity)
 lean+=(steer*Math.min(.105,speed*.014)-lean)*Math.min(1,dt*6)
 if(motor){
 let t=motor.c.currentTime,hz=(mounted.scoot?71:43)+speed*(mounted.scoot?6.2:4.7)+Math.sin(life*18)*1.7
 motor.os.forEach((o,i)=>o.frequency.setTargetAtTime(hz*[1,2.02,.51][i],t,.075))
 motor.filter.frequency.setTargetAtTime(210+speed*33,t,.1)}
 camera.position.set(x,ridgeHeight(x,z)+1.442+Math.sin(life*19)*speed*.00053,z);let grade=Math.atan2(ridgeHeight(x-2*Math.sin(yaw),z-2*Math.cos(yaw))-ridgeHeight(x,z),2)
 camera.rotation.set(pitch+grade*.84,yaw,lean,'YXZ');camera.updateMatrixWorld()
 bars.rotation.z=lean*.7;bars.position.y=Math.sin(life*24)*.00083
 gaugeNeedles[0].rotation.z=PI*(1.25-speed*3.6/160*1.5);gaugeNeedles[1].rotation.z=PI*(1.25-(1.2+speed*.34)/8*1.5)
 where(x,z,yaw);hint()
}
const riderScene=new T.Scene(),riderCam=new T.OrthographicCamera(-1,1,1,-1,.1,100),rider=group(riderScene)
riderCam.position.z=10
async function makeView(src,isScoot){
 let pic=new Image();pic.src=src;await pic.decode()
 let root=group(rider),w=pic.width,h=pic.height,canvas=document.createElement('canvas');
 const ratio=kh47Mobile?Math.min(1,768/Math.max(w,h)):1;
 canvas.width=Math.max(1,Math.round(w*ratio));canvas.height=Math.max(1,Math.round(h*ratio));
 let ctx=canvas.getContext('2d');ctx.scale(ratio,ratio)
 if(!isScoot){
 let outline=new Path2D('M286 616 L321 599 345 584 353 555 376 508 Q383 483 411 492 Q428 470 443 476 Q458 451 481 465 Q501 453 520 462 Q547 454 555 480 L615 458 621 439 638 437 635 432 583 443 513 451 Q496 450 510 435 L595 426 656 410 700 399 721 397 711 363 Q707 351 693 346 L550 297 557 281 699 334 Q717 340 725 360 L741 406 748 415 Q776 394 811 392 L859 400 900 411 894 385 A55 47 0 0 1 983 349 Q1026 337 1064 349 A55 47 0 0 1 1151 386 L1145 413 1195 399 1241 389 1290 402 1293 367 1308 352 1320 349 Q1326 334 1378 355 L1494 284 1502 298 1387 355 1376 405 1418 423 1480 430 1535 440 Q1554 457 1532 462 L1459 449 1416 441 1431 460 1496 486 Q1495 454 1539 462 Q1564 454 1584 467 Q1607 455 1623 476 Q1652 473 1663 495 Q1686 485 1698 526 L1720 579 1781 616 1638 616 1495 577 Q1455 565 1466 525 L1394 501 1366 518 1317 490 1302 467 1258 461 1253 488 1191 495 1148 516 1137 595 1176 616 874 616 910 593 903 514 845 496 794 487 787 462 744 470 731 493 685 519 657 495 588 523 Q602 552 562 573 L479 615 Z')
 for(let x of [478,1581]){outline.moveTo(x+86,260);outline.ellipse(x,260,86,79,0,0,Math.PI*2)}
 ctx.clip(outline)}
 ctx.drawImage(pic,0,0)
 let tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 let mat=new T.MeshBasicMaterial({map:tex,transparent:true,color:0xc8bdc1,depthWrite:false})
 let base=new T.Mesh(new T.PlaneGeometry(w,h),mat);base.position.y=h/2;root.add(base)
 function layer(g,material,x,y,z){
 let m=new T.Mesh(g,material);m.position.set(x-w/2,h-y,z);root.add(m);m.renderOrder=z;return m}
 if(!isScoot)for(let s of [-1,1]){
 let g=new T.CircleGeometry(1,64),uv=g.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setX(i,(1-uv.getX(i))*.5+(s<0?0:.5))
 layer(g,new T.MeshBasicMaterial({map:rearRT.texture}),s<0?478:1581,260,1).scale.set(75,69,1)}
 const needles=[]
 function dial(x,y,r,max,unit,stretch){
 let c=document.createElement('canvas');c.width=c.height=512;let p=c.getContext('2d');p.translate(256,256)
 let grad=p.createLinearGradient(0,-255,0,255);grad.addColorStop(0,'#51616b');grad.addColorStop(.6,'#17202a');grad.addColorStop(1,'#090e13');p.fillStyle=grad;p.fillRect(-256,-256,512,512)
 p.textAlign='center';p.textBaseline='middle';p.fillStyle='#fff3d6';p.font='bold 28px Arial'
 for(let n=0;n<=40;n++){
 let a=Math.PI*(.75+n*1.5/40);p.save();p.rotate(a);p.fillStyle=n>33?'#ff7148':'#fff4d8';p.fillRect(n%5?216:195,-3,n%5?20:41,6);p.restore()
 if(n%5===0)p.fillText(n*max/40,156*Math.cos(a),156*Math.sin(a))}
 p.font='bold 25px Arial';p.fillText(unit,0,100);p.font='italic bold 24px Arial';p.fillText(isScoot?'CITY':'125',0,-75)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace
 let disc=layer(new T.CircleGeometry(r,64),new T.MeshBasicMaterial({map:t}),x,y,2);disc.scale.y=stretch
 let pivot=group(root,x-w/2,h-y,3);pivot.scale.y=stretch
 let n=group(pivot),pointer=new T.Mesh(new T.PlaneGeometry(r*.93,r*.045),new T.MeshBasicMaterial({color:0xff491c}));pointer.position.x=.34*r;n.add(pointer);needles.push(n)
 layer(new T.CircleGeometry(r*.093,24),new T.MeshBasicMaterial({color:0xb5b9bf}),x,y,4)}
 if(isScoot)dial(883,297,202,120,'km/h',1)
 else{dial(947,382,46,160,'km/h',.83);dial(1099,382,46,8,'×1000 rpm',.83)}
 return {root,needles}}
// The motorcycle already uses its 3D cockpit. Only the scooter still needs a picture.
let scootView=null,scootViewPending=false,scootViewRetryAt=0;
if(!kh47Mobile)scootView=await makeView(window.KHAssets["textures/payload-008"],true);
function kh53LoadScooterView(){
 if(scootViewPending||performance.now()<scootViewRetryAt)return;
 scootViewPending=true;
 window.kh47Stream.load('textures/payload-008').then(src=>makeView(src,true)).then(view=>{
  scootView=view;delete window.KHAssets['textures/payload-008'];
 }).catch(()=>{scootViewRetryAt=performance.now()+45000;}).finally(()=>{scootViewPending=false;});
}
const rideBikeScene=new T.Scene(),rideBikeRoot=group(rideBikeScene),rideBikeEye=new T.PerspectiveCamera(70,1,.045,8);
lightRig(rideBikeScene);rideBikeRoot.rotation.y=PI;makeVehicleModel('red-commuter-motorcycle',rideBikeRoot,2.01);
function showBars(){
 if(!mounted.scoot){
  rideBikeEye.aspect=camera.aspect;rideBikeEye.updateProjectionMatrix();
  rideBikeEye.position.set(0,1.49+.003*Math.sin(life*20),.64);
  rideBikeEye.rotation.set(-.19,0,lean*.60,'YXZ');
  renderer.autoClear=false;renderer.clearDepth();renderer.render(rideBikeScene,rideBikeEye);renderer.autoClear=true;return
 }
 if(!scootView){kh53LoadScooterView();return;}
 let k=Math.min(camera.aspect/1050,1/740)
 rider.scale.set(k,k,1);rider.position.y=-1-k*218+.002*Math.sin(life*24);rider.rotation.z=lean*.53
 scootView.needles[0].rotation.z=-PI*(.75+1.5*Math.abs(velocity)*3.6/120)
 riderCam.left=-camera.aspect;riderCam.right=camera.aspect;riderCam.updateProjectionMatrix()
 renderer.autoClear=false;renderer.clearDepth();renderer.render(riderScene,riderCam);renderer.autoClear=true
}

let keys={},x,z,yaw,pitch,phase=0,sway=0,life=0,last=0,goal=1,frames=0
function reset(){for(let n of folk){n.root.position.set(n.home[0],.013,n.home[1]);n.toward=true;n.pause=0}if(mapOpen)toggleMap();if(mounted){mounted.model.visible=true;motorSound(false);mounted=null;$('tips').innerHTML=baseTips}
for(let b of rides){b.x=b.bx;b.z=b.bz;b.a=b.initial;b.model.position.set(b.x,ridgeHeight(b.x,b.z)+.009,b.z);b.model.rotation.set(0,b.a+PI,0)}velocity=lean=0;dirty=true;tipUntil=0;keys={};x=0;z=122;yaw=0;pitch=.15;phase=0;sway=0}
reset();setClock(0);$('home').onclick=reset
const updates=[],actions=[],stops=[],companions=new Map();let v9Pack,v9Call,v9Boat;
// Pre-planned collision-aware road routes follow the actual curved road atlas.
const villageTraffic={bus:null,vendor:null,stall:null};
