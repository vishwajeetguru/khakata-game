let inside=false,hall,eye,px,pz,limits=[],roomShots=[window.KHAssets["textures/payload-014"], window.KHAssets["textures/payload-015"], window.KHAssets["textures/payload-016"], window.KHAssets["textures/payload-017"], window.KHAssets["textures/payload-018"], window.KHAssets["textures/payload-019"], window.KHAssets["textures/payload-020"], window.KHAssets["textures/payload-021"], window.KHAssets["textures/payload-022"], window.KHAssets["textures/payload-023"], window.KHAssets["textures/payload-024"], window.KHAssets["textures/payload-025"], window.KHAssets["textures/payload-026"], window.KHAssets["textures/payload-027"], window.KHAssets["textures/payload-028"], window.KHAssets["textures/payload-029"], window.KHAssets["textures/payload-030"], window.KHAssets["textures/payload-031"], window.KHAssets["textures/payload-032"], window.KHAssets["textures/payload-033"], window.KHAssets["textures/payload-034"], window.KHAssets["textures/payload-035"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-036"], window.KHAssets["textures/payload-037"], window.KHAssets["textures/payload-038"], window.KHAssets["textures/payload-039"], window.KHAssets["textures/payload-040"], window.KHAssets["textures/payload-041"], window.KHAssets["textures/payload-042"], window.KHAssets["textures/payload-043"], window.KHAssets["textures/payload-044"], window.KHAssets["textures/payload-045"], window.KHAssets["textures/payload-046"], window.KHAssets["textures/payload-047"], window.KHAssets["textures/payload-048"], window.KHAssets["textures/payload-049"], window.KHAssets["textures/payload-050"], window.KHAssets["textures/payload-051"], window.KHAssets["textures/payload-052"], window.KHAssets["textures/payload-053"], window.KHAssets["textures/payload-054"], window.KHAssets["textures/payload-055"], window.KHAssets["textures/payload-056"], window.KHAssets["textures/payload-057"], window.KHAssets["textures/payload-058"], window.KHAssets["textures/payload-059"], window.KHAssets["textures/payload-060"], window.KHAssets["textures/payload-061"], window.KHAssets["textures/payload-062"], window.KHAssets["textures/payload-063"], window.KHAssets["textures/payload-064"], window.KHAssets["textures/payload-065"], window.KHAssets["textures/payload-066"], window.KHAssets["textures/payload-067"], window.KHAssets["textures/payload-068"], window.KHAssets["textures/payload-069"], window.KHAssets["textures/payload-070"], window.KHAssets["textures/payload-071"], window.KHAssets["textures/payload-072"], window.KHAssets["textures/payload-073"], window.KHAssets["textures/payload-074"], window.KHAssets["textures/payload-075"], window.KHAssets["textures/payload-076"], window.KHAssets["textures/payload-077"], window.KHAssets["textures/payload-078"], window.KHAssets["textures/payload-079"], window.KHAssets["textures/payload-080"], window.KHAssets["textures/payload-081"], window.KHAssets["textures/payload-082"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-083"], window.KHAssets["textures/payload-084"], window.KHAssets["textures/payload-085"], window.KHAssets["textures/payload-086"], window.KHAssets["textures/payload-087"], window.KHAssets["textures/payload-088"], window.KHAssets["textures/payload-089"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-090"], window.KHAssets["textures/payload-091"], window.KHAssets["textures/payload-092"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-093"], window.KHAssets["public/room-placeholder"], window.KHAssets["textures/payload-094"], window.KHAssets["textures/payload-095"], window.KHAssets["textures/payload-096"], window.KHAssets["textures/payload-097"], window.KHAssets["textures/payload-098"], window.KHAssets["textures/payload-099"], window.KHAssets["textures/payload-100"], window.KHAssets["textures/payload-101"], window.KHAssets["textures/payload-102"], window.KHAssets["textures/payload-103"], window.KHAssets["textures/payload-104"], window.KHAssets["textures/payload-105"], window.KHAssets["textures/payload-106"], window.KHAssets["textures/payload-107"], window.KHAssets["textures/payload-108"], window.KHAssets["textures/payload-109"], window.KHAssets["textures/payload-110"], window.KHAssets["textures/payload-111"], window.KHAssets["textures/payload-112"], window.KHAssets["textures/payload-113"], window.KHAssets["textures/payload-114"], window.KHAssets["textures/payload-115"], window.KHAssets["textures/payload-116"], window.KHAssets["textures/payload-117"], window.KHAssets["textures/payload-118"], window.KHAssets["textures/payload-119"], window.KHAssets["textures/payload-120"], window.KHAssets["textures/payload-121"], window.KHAssets["textures/payload-122"]]
function buildHouse(){
 hall=new T.Scene();hall.background=new T.Color(0xf7eee1);eye=new T.PerspectiveCamera(73,1,.045,35)
 hall.add(new T.HemisphereLight(0xfffaff,0xd3b48e,1.62))
 const wood=0x613e32,cream=0xfff7eb,metal=0x93969c,dark=0x282531,maroon=0x702842
 function B(c,x,y,z,w,h,d,solid=false){
 let m=new T.Mesh(new T.BoxGeometry(w,h,d),c.isMaterial?c:new T.MeshLambertMaterial({color:c}));m.position.set(x,y,z);hall.add(m)
 if(solid)limits.push([x,z,w/2+.19,d/2+.19]);return m}
 function wall(x,z,w,d){B(cream,x,1.55,z,w,3.1,d,true);B(0x937b69,x,.075,z,w+.02,.15,d+.02)}
 function fabric(colors,n,style){
 let a=document.createElement('canvas');a.width=a.height=512;let c=a.getContext('2d')
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){let x=i*64,y=j*64;c.fillStyle=colors[(i*5+j*3+i*j)%colors.length];c.fillRect(x,y,65,65);c.strokeStyle='#61413455';c.strokeRect(x,y,64,64)
 if(style){c.fillStyle='#fff5d899';for(let t=0;t<6;t++){c.beginPath();c.arc(x+32+12*Math.sin(t*1.047),y+32+12*Math.cos(t*1.047),7,0,7);c.fill()}}}
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(n,n);return new T.MeshLambertMaterial({map:t})}
 const cover=fabric(['#8c2658','#451757','#df535d','#ffbd54','#157b84'],1,true)
 B(fabric(['#c39e72','#ecd3ae','#dfbc91','#e8c79b','#cda579'],3,false),0,-.08,0,12,.16,14)
 B(cream,0,3.16,0,12,.12,14)
 wall(0,-7,12,.12);wall(0,7,12,.12);for(let s of [-1,1])wall(6*s,0,.12,14)
 for(let [a,b] of [[-6,-3],[-1.65,-.69],[.69,1.65],[3,6]])wall((a+b)/2,-1,b-a,.15)
 wall(-1.4,-4,.14,6);wall(1.4,-4,.14,6)
 for(let [a,b] of [[-6,-.8],[.8,6]])wall((a+b)/2,4,b-a,.15)
 for(let [x,z] of [[0,4],[-2.32,-1],[2.32,-1],[0,-1]]){
 for(let s of [-1,1])B(wood,x+s*.67,1.15,z,.10,2.3,.21)
 B(wood,x,2.32,z,1.44,.13,.21);B(cream,x,2.74,z,1.46,.71,.15)}
 for(let [x,z] of [[0,5.4],[-3,1.6],[3,1.6],[-3.8,-4],[3.8,-4],[0,-4]]){
 let light=new T.PointLight(0xffefd5,3.4,7,1.5);light.position.set(x,2.68,z);hall.add(light);B(new T.MeshBasicMaterial({color:0xffffee}),x,3.06,z,1,.06,.21)}
 function win(x,z){B(wood,x,1.72,z,1.95,1.56,.09);B(new T.MeshBasicMaterial({color:0xc3dde1}),x,1.72,z+.06,1.82,1.41,.05)
 for(let i=-4;i<=4;i++)B(dark,x+i*.2,1.72,z+.1,.022,1.4,.023)}
 win(-3.8,-6.9);win(4,-6.9);win(-3.4,4.1)
 for(let i=0;i<27;i++)B(dark,-3.25+i*.25,1.5,6.89,.041,3,.04)
 for(let i=0;i<8;i++)B(0x968579,3+i*.36,.1+i*.12,5.5,.38,.2+i*.24,1.45,true)
 for(let i=0;i<4;i++)B(wood,-3,.18+.27*i,4.43,1.4,.07,.5,true)
 for(let i=0;i<6;i++)B(i%2?dark:0x81574b,-3.48+i%3*.4,.28+Math.floor(i/3)*.27,4.43,.21,.12,.32)
 // Living room
 for(let z of [.15,1.26,2.37]){
 B(wood,-4.95,.29,z,1.35,.5,1.07,true);B(maroon,-5.52,.79,z,.35,1.09,1.07)
 B(cover,-4.85,.58,z,1,.15,1.04);B(0xb25665,-5.21,.89,z,.32,.56,.71).rotation.z=.2}
 B(wood,-2.92,.42,1.21,1.04,.11,1.89,true);B(0xdacac4,-2.92,.49,1.21,.93,.03,1.75)
 for(let i of [-1,1])for(let j of [-1,1])B(wood,-2.92+i*.4,.21,1.21+j*.8,.08,.42,.08)
 B(wood,2.64,.35,3.66,3.17,.7,.49,true);B(dark,2.64,1.61,3.66,2.42,1.38,.12,true)
 const photo=(i)=>{let map=new T.TextureLoader().load(roomShots[i]);map.colorSpace=T.SRGBColorSpace;return new T.MeshBasicMaterial({map})}
 B(photo(48),2.64,1.61,3.58,2.28,1.24,.02)
 B(wood,5.36,1.12,.51,.94,2.24,2.74,true)
 for(let j=0;j<5;j++){B(metal,4.86,.38+j*.4,.5,.28,.039,2.65);for(let i=0;i<5;i++)B(i%2?0xdfbf72:cream,4.79,.54+j*.4,-.5+i*.5,.14,.25,.15)}
 B(photo(2),-2.61,1.74,3.9,1.7,.92,.03)
 // Kitchen
 B(metal,-5.41,1,-2.12,.98,2,1.03,true);B(dark,-4.9,1.52,-2.12,.04,.04,1)
 for(let j=0;j<4;j++){B(metal,-5.58,.53+j*.47,-4.31,.72,.044,2.3,true)
 for(let i=0;i<6;i++)B(i%2?metal:0xbfc1bd,-5.51,.7+j*.47,-5.19+i*.35,.28,.29,.31)}
 B(0x987453,-3.72,.46,-6.39,4.35,.92,1,true);B(dark,-3.72,.96,-6.39,4.49,.1,1.08)
 B(metal,-2.43,1.07,-6.32,1.19,.15,.69);for(let x of [-2.72,-2.17])B(dark,x,1.17,-6.32,.36,.06,.36)
 B(metal,-4.4,1.03,-6.4,.93,.06,.63);B(metal,-4.4,1.24,-6.76,.07,.45,.09)
 // Washroom
 B(fabric(['#6295a9','#92beca','#bedbe5'],1,false),0,1,-6.88,2.7,2,.09)
 for(let i=0;i<2;i++)cyl(hall,i?0xc34638:0x418daf,i-.5,.26,-6,.31,.24,.51,24)
 B(metal,0,1.09,-6.65,.08,.16,.39);B(cream,.94,.65,-3,.76,1.3,.76,true)
 // Bedroom and study
 B(wood,3.09,.3,-5.28,2.52,.6,3.05,true);B(cover,3.09,.67,-5.28,2.56,.23,3.1)
 for(let x of [2.49,3.69])B(0xffeca3,x,.87,-6.33,1,.2,.58)
 B(wood,1.66,.76,-5.28,.13,1.48,3.1)
 B(0xf3cf84,5.4,.78,-3.86,1,.1,3.58,true)
 for(let z of [-5.45,-2.29])B(wood,5.4,.39,z,.92,.78,.1)
 B(dark,5.47,1.23,-3,.09,.77,1.27);B(photo(136),5.41,1.23,-3,.02,.68,1.15)
 B(dark,5.12,.86,-3,.34,.05,.95);B(dark,4.42,.51,-2.95,.67,.16,.72,true);B(dark,4.13,1,-2.95,.15,1,.71);B(metal,4.42,.25,-2.95,.1,.5,.1)
}
function indoors(on){
 if(on&&!hall)buildHouse()
 inside=on;keys={};pointer=null;document.body.classList.toggle('indoors',on);$('photos').hidden=true
 if(on){px=0;pz=6.31;yaw=0;pitch=-.12;$('ring').hidden=true;rideHint.hidden=true}
 else{x=75.3;z=-19;yaw=.19;pitch=.02;dirty=true}
 $('enterHouse').hidden=on
}
function houseFrame(dt){
 let v=k=>Number(!!keys[k]),a=v('KeyW')-v('KeyS'),b=v('KeyD')-v('KeyA')
 yaw+=dt*1.8*(v('ArrowLeft')-v('ArrowRight'));pitch=clamp(pitch+dt*(v('ArrowUp')-v('ArrowDown')),-1.36,1.36)
 let valid=(x,z)=>!limits.some(([u,w,h,d])=>Math.abs(x-u)<h&&Math.abs(z-w)<d)
 let oldPX=px,oldPZ=pz;let speed=(keys.ShiftLeft||keys.ShiftRight)?3.5:1.96;let u=px+dt*speed*(b*Math.cos(yaw)-a*Math.sin(yaw)),w=pz-dt*speed*(a*Math.cos(yaw)+b*Math.sin(yaw))
 if(valid(u,pz))px=u;if(valid(px,w))pz=w
 if(pz>6.59&&Math.abs(px)<1){indoors(false);return}
 $('stamp').textContent=pz>4?'Veranda':pz>-1?'Living room':px<-1.4?'Kitchen':px>1.4?'Bedroom · Study':'Washroom'
 eye.aspect=camera.aspect;eye.updateProjectionMatrix();eye.position.set(px,1.57,pz);eye.rotation.set(pitch,yaw,0,'YXZ')
 if(!indoorAvatar){indoorAvatar=makeAvatar(hall);v13ApplyAvatar(indoorAvatar);}let ih=indoorAvatar.nodes.find(n=>n.name==="Head");ih.scale.copy(headScale);indoorAvatar.r.visible=true;avatarPose(indoorAvatar,px,pz,0,dt,Math.hypot(px-oldPX,pz-oldPZ)>.002);if(thirdPerson){indoorAvatar.r.updateMatrixWorld(true);chase(eye,px,pz,0,true)}else{indoorAvatar.r.rotation.y=yaw+PI;indoorAvatar.r.updateMatrixWorld(true);eye.position.copy(ih.getWorldPosition(new T.Vector3())).add(new T.Vector3(-Math.sin(yaw)*.24,.09,-Math.cos(yaw)*.24));ih.scale.setScalar(.001);eye.updateMatrixWorld(true);}v9IndoorTick(dt);v12PlayerProps(indoorAvatar,dt,true);renderer.setRenderTarget(null);renderer.render(hall,eye)
}
$('enterHouse').onclick=()=>indoors(true);$('leave').onclick=()=>indoors(false)
$('viewer').onclick=()=>{keys={};$('photos').hidden=false;$('slide').oninput()}
$('slide').max=roomShots.length-1;$('slide').oninput=()=>$('still').src=roomShots[$('slide').value]
$('back3').onclick=()=>$('photos').hidden=true
$('wide').onclick=async()=>{try{if(document.fullscreenElement)return document.exitFullscreen();await document.documentElement.requestFullscreen();await screen.orientation.lock('landscape')}catch{message('Rotate phone to landscape')}}
for(let el of document.querySelectorAll('[data-key]')){
 let code='Key'+el.dataset.key
 el.onpointerdown=e=>{e.preventDefault();el.setPointerCapture(e.pointerId);window.onkeydown({code,preventDefault(){}})}
 el.onlostpointercapture=()=>keys[code]=false
}


// Village life expansion
const expansion={};
function lifePlace(name,u,v,w=0){destination(name,u,v,w);point(u,v,name);iconTypes.push('shop')}
function safeNear(u,v,r=1){for(let d=0;d<22;d+=1.5)for(let i=0;i<16;i++){let a=i*PI/8,X=u+d*Math.sin(a),Z=v+d*Math.cos(a);if(clearAt(X,Z,r,null))return [X,Z]}return [u,v]}
function driveLife(f,mode,model,solids=[],height=2,max=7,passenger=false){
 if(controlled||mounted)return;let vel=0,initial=[f.u,f.v,f.heading,f.i,f.wait];f.manual=!passenger;
 pilot({name:mode,vehicle:{f,model,height,passenger},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
 if(!passenger){let throttle=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(throttle);vel+=(throttle*max*(1+.24*boost)-vel)*Math.min(1,dt*(2.4+.84*boost));if(keys.Space)vel*=Math.max(0,1-dt*8);const heading=f.heading+(+!!keys.KeyD-+!!keys.KeyA)*dt*1.05*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1);let u=f.u+Math.sin(heading)*vel*dt,v=f.v+Math.cos(heading)*vel*dt;let saved=solids.map(b=>b[0]);solids.forEach(b=>b[0]=99999);let ok=kh38CanDrive(f,u,v,heading)&&kh38StaticRoadProbe(()=>clearAt(u,v,.65,f));solids.forEach((b,i)=>b[0]=saved[i]);if(ok){f.u=u;f.v=v;f.heading=heading}else vel=0;f.speed=Math.abs(vel)}
 if(model){model.position.set(f.u,ridgeHeight(f.u,f.v),f.v);model.rotation.y=f.heading}
 x=f.u;z=f.v;yaw=f.heading+PI;camera.position.set(x+Math.sin(f.heading)*.9,ridgeHeight(x,z)+height,z+Math.cos(f.heading)*.9);camera.rotation.set(-.035,yaw,0,'YXZ');where(x,z,yaw)
 },exit(){f.manual=false;let a=f.heading;[x,z]=safeNear(f.u+Math.cos(a)*3.4,f.v-Math.sin(a)*3.4,.4);if(!passenger&&f.route){let best=0,d=Infinity;f.route.forEach((p,i)=>{let q=Math.hypot(p[0]-f.u,p[1]-f.v);if(q<d){d=q;best=i}});f.i=best;f.wait=0}yaw=a+PI;pitch=0}})
}
const busLife=villageTraffic.bus;
action(()=>busLife.u,()=>busLife.v,6,'Ride BEST bus · U',()=>driveLife(busLife,'ST Passenger',null,[],2.65,7,true),'KeyU');
action(()=>busLife.u,()=>busLife.v,6,'Drive BEST bus · I',()=>{if(busLife.speed>.2){message('Wait until the ST bus stops');return;}driveLife(busLife,'ST Driver',null,busLife.solids,2.65,8)},'KeyI');
for(let [f,m] of [[fieldTractor,fieldModel],[mountainTractor,transportModel]])action(()=>f.u,()=>f.v,5,'Drive tractor · U',()=>driveLife(f,'Tractor Driver',null,m.solids,2.45,5),'KeyU');
// Moving auto uses the established bus road loop, with a shorter vehicle and independent timing.
const autoLife=routeFollower(trafficRoutes.bus,5.4,6,Math.floor(trafficRoutes.bus.path.length*.31));
const autoLifeModel=group(street);makeVehicleModel('auto-rickshaw',autoLifeModel,2.58,1.05,1.03);vehicleGroundShadow(autoLifeModel,1.75,3.2);
const autoLive=liveDestination('Auto · Live ride',autoLife,3);
tick(dt=>{if(!autoLife.manual)autoLife.step(dt,Math.hypot(autoLife.u-x,autoLife.v-z)<4&&!controlled&&((x-autoLife.u)*Math.sin(autoLife.heading)+(z-autoLife.v)*Math.cos(autoLife.heading))>0);autoLifeModel.position.set(autoLife.u,ridgeHeight(autoLife.u,autoLife.v),autoLife.v);autoLifeModel.rotation.y=autoLife.heading;autoLive()});
action(()=>autoLife.u,()=>autoLife.v,4,'Auto passenger · U',()=>driveLife(autoLife,'Auto Passenger',autoLifeModel,[],1.65,5,true),'KeyU');action(()=>autoLife.u,()=>autoLife.v,4,'Auto driver · I',()=>driveLife(autoLife,'Auto Driver',autoLifeModel,[],1.65,6),'KeyI');
// Farmhouse and barber, with opening doors and accessible porch.
function lifeBuilding(name,u,v,barber=false){[u,v]=safeNear(u,v,3.2);let g=group(street,u,ridgeHeight(u,v),v);let wall=barber?0xf0d2a0:0xe6d4a6;box(g,wall,-2.45,1.4,0,.2,2.8,4);box(g,wall,2.45,1.4,0,.2,2.8,4);box(g,wall,0,1.4,-2,5,2.8,.2);for(let q of [-1,1])box(g,wall,q*1.55,1.4,2,1.8,2.8,.2);box(g,0xb34d30,0,2.95,0,5.5,.22,4.6);box(g,0x9b8267,0,.06,0,5,.12,4);let hinge=group(g,-.65,0,2.12);box(hinge,0x795139,.65,1.08,0,1.3,2.16,.09);let open=false;let collision=[u,v+2.12,.65,.12];blocks.push(collision);for(let q of [-1,1])blocks.push([u+q*2.45,v,.14,2],[u+q*1.55,v+2,.9,.14]);blocks.push([u,v-2,2.5,.14]);banner(g,name,0,2.55,2.15,3.8,.35);box(g,0x72513b,-1.3,.48,-.9,1.7,.85,.65);if(barber){box(g,0xb9d6dc,0,1.65,-1.85,1.4,1,.04);box(g,0x843b32,0,.65,0,.7,.2,.7);box(g,0x843b32,0,1,.34,.7,.7,.14);cyl(g,0x8d8d8d,0,.3,0,.16,.25,.6)}else{box(g,0xbfae85,1.3,.5,-.8,1.4,.7,1.8);box(g,0xf1e4cf,1.3,.9,-.8,1.4,.12,1.8)}action(u,v+2.7,3,()=>open?'Close door':'Open door',()=>{open=!open;collision[0]=open?99999:u});tick(dt=>{hinge.rotation.y+=((open?-PI/2:0)-hinge.rotation.y)*Math.min(1,dt*7)});lifePlace(name,u,v+4,0);return [u,v]}
expansion.farmhouse=lifeBuilding('Gawarguru Farmhouse',163,-32);// Original low-mid-poly rural salon built from the user's turnaround reference.
function v12SalonBuild(){
 let seed=812734;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(draw,size=512){let c=document.createElement('canvas');c.width=c.height=size;let g=c.getContext('2d');draw(g,size);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 function matTex(t,rough=.9,metal=0){return new T.MeshStandardMaterial({map:t,roughness:rough,metalness:metal})}
 function plaster(base){return tex((g,n)=>{
  g.fillStyle=base;g.fillRect(0,0,n,n);for(let i=0;i<4300;i++){let k=rand();g.fillStyle=k>.52?'rgba(79,55,39,0.055)':'rgba(246,229,191,0.10)';g.fillRect(rand()*n,rand()*n,2+rand()*11,2+rand()*8)}
  // Large worn patches, exposed brick and uneven cracked plaster.
  for(let j=0;j<16;j++){let x=rand()*n,y=j<10?n*(.62+rand()*.38):rand()*n,r=25+rand()*55;g.save();g.beginPath();for(let k=0;k<12;k++){let a=k*Math.PI*2/12,rr=r*(.62+.42*rand());let u=x+Math.cos(a)*rr,v=y+Math.sin(a)*rr;k?g.lineTo(u,v):g.moveTo(u,v)}g.closePath();g.clip();g.fillStyle='#b6a28c';g.fillRect(x-r,y-r,2*r,2*r);for(let row=Math.floor((y-r)/23);row<(y+r)/23;row++){for(let col=-1;col<13;col++){let u=col*48+(row%2)*24,v=row*23;g.fillStyle=['#965f4b','#ac7559','#bf8d70','#a66a52','#b58263'][Math.floor(rand()*5)];g.fillRect(u+1,v+1,45,20);g.fillStyle='#e2b9a044';g.fillRect(u+3,v+2,41,2)}}g.restore()}
  g.strokeStyle='#635c514a';g.lineWidth=1.3;for(let i=0;i<13;i++){let x=rand()*n,y=rand()*n;g.beginPath();g.moveTo(x,y);for(let k=0;k<6;k++){x+=(rand()-.45)*23;y+=6+rand()*17;g.lineTo(x,y)}g.stroke()}let grad=g.createLinearGradient(0,0,0,n);grad.addColorStop(0,'#ffffff10');grad.addColorStop(.8,'#00000000');grad.addColorStop(1,'#34201350');g.fillStyle=grad;g.fillRect(0,0,n,n);
 })}
 const blue=matTex(plaster('#87afa5')),cream=matTex(plaster('#c5b49a')),wood=finish('wood',0x6b4b31),woodLight=finish('wood',0x96744b),concrete=finish('block',0xb7a48a),iron=new T.MeshStandardMaterial({color:0x4b4e49,roughness:.53,metalness:.48}),chrome=new T.MeshStandardMaterial({color:0xb9b9af,roughness:.25,metalness:.72}),leather=new T.MeshStandardMaterial({color:0x392f2d,roughness:.77}),rubber=mat(0x242725,.86),bamboo=finish('wood',0xb08a54),black=mat(0x1b2623,.83);
 let roofMat=matTex(tex((g,n)=>{g.fillStyle='#9c9990';g.fillRect(0,0,n,n);for(let j=0;j<90;j++){g.fillStyle=['#83452950','#ac674856','#debc8b55','#54362444'][Math.floor(rand()*4)];g.fillRect(rand()*n,rand()*n,6+rand()*70,12+rand()*160)}for(let j=0;j<26;j++){let x=j*n/26;let gr=g.createLinearGradient(x,0,x+n/26,0);gr.addColorStop(0,'#3a332d88');gr.addColorStop(.42,'#cfd1cc65');gr.addColorStop(1,'#4a3c2d60');g.fillStyle=gr;g.fillRect(x,0,n/26,n)}for(let i=0;i<1000;i++){g.fillStyle='#52332137';g.fillRect(rand()*n,rand()*n,1+rand()*3,1+rand()*6)}}),.83,.3);
 // Search near the old salon with a clear doorway and enough room for the lean-to.
 const origin=safeNear(-17,19,3.2);let best=null;for(let r=0;r<=15;r+=1.5)for(let k=0;k<(r===0?1:12);k++)for(let a of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  let u=origin[0]+r*Math.cos(k*Math.PI/6),v=origin[1]+r*Math.sin(k*Math.PI/6),C=Math.cos(a),S=Math.sin(a),loc=(lx,lz)=>[u+C*lx+S*lz,v-S*lx+C*lz];
  const corners=[[-2.6,-2.2],[2.6,-2.2],[-2.6,2.6],[2.6,2.6],[4.05,-1.4],[4.05,1.35],[0,3.3],[-3.05,2.0],[0,0]];
  if(!corners.every(([p,q])=>{let [px,pz]=loc(p,q);return clearAt(px,pz,.28,null)&&!fields.some(([fx,fz,fw,fd])=>Math.abs(px-fx)<fw/2+.8&&Math.abs(pz-fz)<fd/2+.8)})||roadNear(u,v,2.1))continue;
  const near=[3.5,4.6,6].some(z=>roadNear(...loc(0,z),.4));let score=r+(near?0:2.5);
  if(!best||score<best.score)best={u,v,a,score};
 }
 const {u,v,a}=best||{u:origin[0],v:origin[1],a:0};let root=group(street,u,ridgeHeight(u,v),v);root.rotation.y=a;root.userData.asset='Rustic village hair salon / Reference build';let C=Math.cos(a),S=Math.sin(a);
 const world=(x,z)=>[u+C*x+S*z,v-S*x+C*z],B=(m,x,y,z,w,h,d,...rot)=>box(root,m,x,y,z,w,h,d,...rot),Y=(m,x,y,z,rt,rb,h,n=12,...r)=>cyl(root,m,x,y,z,rt,rb,h,n,...r),R=(m,x,y,z,x2,y2,z2,r)=>rod3(root,m,x,y,z,x2,y2,z2,r);
 const solid=(x,z,w,d)=>{let [p,q]=world(x,z);blocks.push([p,q,Math.abs(C)*w/2+Math.abs(S)*d/2,Math.abs(S)*w/2+Math.abs(C)*d/2])};
 B(finish('block',0xa28b6c),.6,.035,0,7.25,.07,5.75);B(concrete,0,.105,0,4.95,.21,4.8);B(concrete,0,.065,2.62,2.55,.13,.54);
 // Three walls and open front with weathered columns.
 B(cream,0,1.51,-2.16,4.72,2.62,.22);solid(0,-2.16,4.72,.22);
 B(blue,-2.34,1.51,0,.22,2.62,4.45);solid(-2.34,0,.22,4.45);
 B(cream,2.34,1.51,-.8,.22,2.62,2.85);B(cream,2.34,1.51,1.57,.22,2.62,1.30);solid(2.34,0,.22,4.45);
 B(cream,2.34,.60,.74,.22,.70,1.14);B(cream,2.34,2.46,.74,.22,.72,1.14);
 for(let side of [-1,1]){B(blue,side*2.06,1.51,2.15,.56,2.62,.22);solid(side*2.06,2.15,.56,.22);B(wood,side*1.78,1.50,2.17,.13,2.60,.14);R(wood,side*1.78,2.24,2.18,side*1.35,2.74,2.18,.045)}
 B(wood,0,2.77,2.15,4.80,.18,.19);B(wood,0,2.76,-2.17,4.85,.17,.17);
 // Side window recess with wood bars.
 B(wood,2.47,1.54,.74,.08,1.10,1.16);B(black,2.52,1.54,.74,.025,.91,.95);
 for(let k=0;k<6;k++)B(iron,2.55,1.54,.32+k*.168,.035,.94,.028);
 B(wood,2.58,1.04,.74,.22,.08,1.24);
 // Gable panels and corrugated roof: two sloping sides; real raised ribs.
 for(let sign of [-1,1]){
   const h=group(root,0,3.11,sign*1.30);h.rotation.x=sign*.235;
   box(h,roofMat,0,0,0,5.46,.09,2.85);
   for(let i=0;i<31;i++){let x=-2.63+i*.175;box(h,roofMat,x,.081,0,.078,.077,2.84)}
   for(let x of [-1.9,0,1.9]){rod3(h,bamboo,x,.15,-1.39,x,.15,1.39,.047)}
   rod3(h,bamboo,-2.70,.15,sign*.95,2.70,.15,sign*.95,.046);
   for(let j=0;j<5;j++){let stone=mesh(h,new T.DodecahedronGeometry(.13+rand()*.075,0),mat(0x7d7566,.96),-2.2+j*1.04+(rand()-.5)*.15,.18,sign*(.58+rand()*.17));stone.scale.set(1.35,.76,.90);stone.rotation.y=rand()*3}
 }
 B(roofMat,0,3.49,0,5.58,.12,.20);
 // Fill roof-end triangular gables.
 for(let q of [-1,1]){let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([q*2.34,2.81,-2.14,q*2.34,2.81,2.14,q*2.34,3.34,0],3));geo.computeVertexNormals();let m=cream.clone();m.side=T.DoubleSide;mesh(root,geo,m,0,0,0)}
 for(let q of [-1,1])R(wood,q*1.60,2.77,2.12,q*1.60,2.89,2.88,.045);B(wood,0,2.98,2.88,3.73,.49,.12);banner(root,'गाँव हेयर कटिंग सैलून',0,2.98,2.95,3.61,.40,'#dfd0b7','#71352a');
 // Interior vintage mirror (reflective-tinted surface, no expensive second render).
 let mirrorTex=tex((g,n)=>{let gr=g.createLinearGradient(0,0,n,n);gr.addColorStop(0,'#7c9b99');gr.addColorStop(.28,'#bfcfca');gr.addColorStop(.55,'#95b0b0');gr.addColorStop(1,'#d7ddca');g.fillStyle=gr;g.fillRect(0,0,n,n);g.fillStyle='#ffffff3a';for(let x of [55,180]){g.beginPath();g.moveTo(x,0);g.lineTo(x+45,0);g.lineTo(x+n*.7,n);g.lineTo(x+n*.65,n);g.fill()}},256);
 B(wood,-.48,1.81,-1.985,1.40,1.21,.12);mesh(root,new T.PlaneGeometry(1.22,1.03),new T.MeshStandardMaterial({map:mirrorTex,roughness:.19,metalness:.43}),-.48,1.81,-1.914);
 B(wood,-.20,1.01,-1.76,2.22,.13,.57);for(let x of [-1.1,.75])B(wood,x,.57,-1.85,.10,.77,.12);solid(-.20,-1.77,2.22,.56);
 let whiteGlow=new T.MeshStandardMaterial({color:0xe9eadb,emissive:0xd9e7db,emissiveIntensity:.75,roughness:.45});B(whiteGlow,-.48,2.51,-1.87,1.16,.072,.095);let lamp=new T.PointLight(0xffe4bb,8,5.4,2);lamp.position.set(-.35,2.44,-1.42);root.add(lamp);
 // Radio and stacked shelves with original bottles.
 function bottle(x,y,z,c,h=.19){Y(c,x,y+h*.42,z,.039,.05,h*.84,10);Y(0x32352f,x,y+h*.9,z,.027,.031,h*.24,10)}
 for(let j=0;j<3;j++){B(wood,1.40,1.36+j*.43,-1.95,1.24,.075,.37);for(let i=0;i<5;i++)bottle(.95+i*.21,1.40+j*.43,-1.83,[0x558479,0xbaa05f,0x6b442e,0xb5be9b,0xc0d7cf][(i+j)%5],.15+rand()*.12)}
 for(let i=0;i<5;i++)bottle(-1.00+i*.23,1.08,-1.66,[0x829f82,0xb18746,0x506a51,0xc4c7bb,0x604b3e][i],.16+rand()*.12);
 let radio=group(root,1.37,1.10,-1.44);box(radio,wood,0,0,0,.65,.34,.24);box(radio,black,0,.012,.132,.58,.23,.02);
 for(let i=0;i<14;i++)box(radio,iron,-.225+i*.019,.026,.145,.009,.16,.012);
 box(radio,0xa99f79,.14,.052,.145,.22,.065,.012);for(let q of [-1,1])cyl(radio,chrome,.14+q*.07,-.065,.154,.035,.035,.025,12,Math.PI/2);rod3(radio,chrome,-.23,.15,0,-.43,.64,0,.012);
 B(wood,1.53,.61,-1.80,.66,.76,.52);B(iron,1.53,.66,-1.51,.10,.04,.034);solid(1.53,-1.80,.66,.52);
 B(0xa4b589,-1.89,1.48,-1.10,.071,.54,.32);R(wood,-1.89,1.79,-1.27,-1.89,1.79,-.92,.025);
 // Vintage black hydraulic barber chair, seat, upholstered back, head rest, arms and foot rest.
 const chair=group(root,-.39,.21,-.36);chair.rotation.y=Math.PI;
 cyl(chair,chrome,0,.055,0,.46,.47,.11,28);cyl(chair,iron,0,.30,0,.105,.155,.43,16);cyl(chair,chrome,0,.48,0,.19,.17,.11,16);
 box(chair,chrome,0,.60,0,.65,.10,.64);box(chair,leather,0,.71,0,.64,.17,.64);
 box(chair,chrome,0,1.05,-.33,.63,.72,.10,-.13);box(chair,leather,0,1.10,-.28,.57,.65,.17,-.13);
 rod3(chair,chrome,0,1.37,-.34,0,1.54,-.38,.037);box(chair,leather,0,1.56,-.36,.35,.16,.14,-.13);
 for(let q of [-1,1]){rod3(chair,chrome,q*.32,.69,.16,q*.39,.92,.16,.024);rod3(chair,chrome,q*.39,.92,.16,q*.39,.92,-.22,.024);rod3(chair,chrome,q*.39,.92,-.22,q*.31,.70,-.22,.024);box(chair,leather,q*.39,.945,-.025,.125,.08,.42)}
 box(chair,chrome,0,.43,.39,.46,.39,.075,-.31);box(chair,iron,0,.24,.59,.50,.085,.31);for(let i=0;i<6;i++)box(chair,rubber,-.19+i*.075,.29,.59,.028,.015,.25);
 solid(-.39,-.31,.94,.98);
 // Classic barber pole with helix stripe texture and rotating sleeve.
 const pole=group(root,2.11,1.99,2.37);let poleTex=tex((g,n)=>{g.fillStyle='#e9e9d9';g.fillRect(0,0,n,n);for(let k=-4;k<6;k++){g.fillStyle=k%2?'#b63e36':'#2e638e';g.beginPath();g.moveTo(-n,k*n/3);g.lineTo(-n,k*n/3+n*.105);g.lineTo(2*n,k*n/3+n*1.605);g.lineTo(2*n,k*n/3+n*1.50);g.closePath();g.fill()}},256);
 let poleCore=cyl(pole,matTex(poleTex,.28,.04),0,0,0,.106,.106,.65,20);for(let q of [-1,1]){cyl(pole,chrome,0,q*.36,0,.13,.13,.075,20);ell(pole,chrome,0,q*.44,0,.115,.10,.115)}
 // Side lean-to with posts, sloping tin roof, charpai woven with individual ropes.
 let shed=group(root,3.28,2.12,0);shed.rotation.z=-.28;box(shed,roofMat,0,0,0,2.03,.085,3.24);for(let i=0;i<13;i++)box(shed,roofMat,-.94+i*.155,.078,0,.07,.065,3.23);
 for(let z of [-1.35,1.35]){R(wood,4.12,.13,z,4.12,1.86,z,.067);R(wood,4.10,1.53,z,3.60,1.97,z,.043);solid(4.12,z,.16,.16)}
 let cot=group(root,3.28,.15,.02);for(let q of [-1,1])for(let z of [-.86,.86])cyl(cot,woodLight,q*.39,.23,z,.063,.09,.46,10);
 for(let q of [-1,1]){rod3(cot,woodLight,q*.41,.45,-.90,q*.41,.45,.90,.045);rod3(cot,woodLight,-.43,.45,q*.9,.43,.45,q*.9,.045)}
 for(let i=0;i<28;i++)rod3(cot,i%2?0xb19665:0x947a51,-.38,.47+(i%2)*.006,-.86+i*.064,.38,.47+(i%2)*.006,-.86+i*.064,.012);
 for(let i=0;i<13;i++)rod3(cot,i%2?0xbba77d:0x8e7754,-.35+i*.058,.482,-.87,-.35+i*.058,.482,.87,.010);
 solid(3.28,.02,.95,1.94);
 // Step-side hand pump and bucket.
 const pump=group(root,-2.94,.13,1.79);cyl(pump,iron,0,.55,0,.071,.095,1.1,16);cyl(pump,iron,0,.08,0,.20,.22,.15,16);cyl(pump,iron,0,1.15,0,.106,.09,.12,14);rod3(pump,iron,0,1.08,0,.27,1.08,.025,.046);rod3(pump,iron,.27,1.08,.025,.28,.90,.025,.043);rod3(pump,iron,-.03,1.17,0,-.28,1.42,.025,.034);rod3(pump,iron,-.28,1.42,.025,-.47,.85,.10,.029);
 cyl(pump,chrome,.38,.17,.40,.18,.13,.32,16);cyl(pump,black,.38,.334,.40,.165,.165,.018,16);mesh(pump,new T.TorusGeometry(.175,.012,6,16,Math.PI),iron,.38,.35,.4,0,Math.PI/2);solid(-2.94,1.79,.40,.40);
 // Vintage black rod-brake bicycle (static prop, independent of rideable bicycles).
 let bike=group(root,1.76,.06,2.66);bike.rotation.set(0,Math.PI/2,-.12);
 for(let x of [-.54,.54]){mesh(bike,new T.TorusGeometry(.335,.029,8,28),rubber,x,.36,0);mesh(bike,new T.TorusGeometry(.302,.015,7,28),chrome,x,.36,0);for(let i=0;i<16;i++){let a=i*PI/8;rod3(bike,chrome,x,.36,0,x+.299*Math.cos(a),.36+.299*Math.sin(a),0,.005)}cyl(bike,chrome,x,.36,0,.055,.055,.14,10,PI/2)}
 for(const q of [[-.54,.36,-.15,.80],[-.54,.36,.02,.38],[-.15,.80,.02,.38],[-.15,.80,.42,.72],[.02,.38,.42,.72],[.42,.72,.54,.36]])rod3(bike,black,q[0],q[1],0,q[2],q[3],0,.023);
 rod3(bike,chrome,.42,.72,0,.38,1.03,0,.023);rod3(bike,chrome,.38,1.03,-.19,.38,1.03,.19,.019);for(let z of [-.19,.19])rod3(bike,rubber,.38,1.03,z,.30,1.03,z,.022);
 rod3(bike,chrome,-.15,.80,0,-.19,.95,0,.022);ell(bike,rubber,-.20,.97,0,.15,.043,.09);mesh(bike,new T.TorusGeometry(.10,.015,6,18),iron,.02,.38,.065);rod3(bike,iron,.02,.38,.065,.12,.30,.065,.018);box(bike,rubber,.12,.30,.13,.105,.035,.16);solid(1.76,2.66,.43,1.77);
 // Small grass tufts at the edge of the dusty base.
 for(let i=0;i<10;i++){let x=-3.25+rand()*6.7,z=-2.65+(rand()>.5?5.32:0);for(let q=0;q<3;q++)R(0x68734a,x,.08,z,x+(rand()-.5)*.12,.17+rand()*.12,z+.05,.012)}
 root.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 const [bx,bz]=world(.62,-.53);person(bx,bz,a+Math.PI/2,null,null,'नमस्ते! बाल कटवाओगे?',true);
 const barber=folk.at(-1);barber.name='गणेश नाई';barber.cartVendor=true;barber.v11Shop=true;barber.v12Barber=true;barber.root.position.y=.21;
 const [dx,dz]=world(0,3.31);lifePlace('Ganesh Hair Salon',dx,dz,a);action(...world(.47,.55),2.2,'Haircut · ₹50',()=>message('केस कापून झाले • Haircut complete'));
 return {root,u,v,a,world,barber,poleCore,radio,front:[dx,dz],w:4.95,d:4.8};
}
const v12Salon=v12SalonBuild();
function v12SalonFloor(px,pz){let dx=px-v12Salon.u,dz=pz-v12Salon.v,c=Math.cos(v12Salon.a),s=Math.sin(v12Salon.a),lx=dx*c-dz*s,lz=dx*s+dz*c;return Math.abs(lx)<2.46&&Math.abs(lz)<2.40?.21:Math.abs(lx)<1.28&&lz<2.90&&lz>2.40?.12:0}

expansion.barber=[v12Salon.u,v12Salon.v];
// Walking service NPCs on road paths; stop at house entrances and school.
function servicePerson(name,path,child=false,prop=''){let f=routeFollower({path,stops:path.map((p,i)=>[i,name]).filter((_,i)=>i%7===0)},child?1.3:1.15,1.5);person(f.u,f.v,0,null,null,name,true);let n=folk.at(-1);n.name=name;n.cartVendor=true;n.v8Service=true;n.v8Child=child;if(child)n.root.scale.multiplyScalar(.69);if(prop==='milk')for(let q of [-1,1])cyl(n.root,0xaeb9b9,q*.29,.54,.12,.13,.15,.36,12);if(prop==='post')box(n.root,0x8a502c,.25,.78,.04,.19,.29,.25);if(child)box(n.root,0x254b91,0,.95,-.19,.29,.35,.16);tick(dt=>{if(n.v8Fallen||n.v8DodgeUntil>life){f.u=n.root.position.x;f.v=n.root.position.z;return}const next=f.route[f.i+1],du=next?next[0]-f.u:0,dv=next?next[1]-f.v:0,dist=Math.hypot(du,dv);if(f.wait<=0&&dist>.05&&window.kh60RightOfWay?.(n,n.root.position,du/dist,dv/dist))f.speed=0;else f.step(dt);n.root.position.set(f.u,.013,f.v);n.root.rotation.y=f.heading;for(let l of n.limbs){l.leg.rotation.x=l.s*Math.sin(life*6)*.42*(f.speed>0);l.arm.rotation.x=-l.s*Math.sin(life*6)*.25*(f.speed>0)}});return f}
const serviceRoad=trafficRoutes.bus.path.filter((p,i)=>i%5===0).map(p=>[p[0]+1.65,p[1]]);const milk=servicePerson('दूधवाला',serviceRoad,false,'milk');const postLife=servicePerson('पोस्टमन',serviceRoad.slice(100).concat(serviceRoad.slice(0,100)),false,'post');
for(let i=0;i<8;i++){let a=safeNear(-76+i*.8,51+i*.45,.3),b=safeNear(-76+i*.8,62+i*.45,.3);servicePerson('शाळेतील विद्यार्थी',[a,b,a],true)}
const garbage=routeFollower(trafficRoutes.bus,4.1,4,Math.floor(trafficRoutes.bus.path.length*.48)),gar=group(street);box(gar,0x426b3d,0,1.1,-.65,1.6,1.45,2.2);box(gar,0x91b14b,0,1.2,1.05,1.5,1.5,1.2);box(gar,0x324c55,0,1.48,1.68,1.25,.55,.04);for(let q of [-1,1])for(let v of [-1.1,1.1])cyl(gar,0x252525,q*.8,.39,v,.38,.38,.23,16,0,0,PI/2);banner(gar,'स्वच्छ खाकटा',0,1.2,-1.78,1.45,.35);tick(dt=>{let ahead=(u,v)=>{let dx=u-garbage.u,dz=v-garbage.v;return Math.hypot(dx,dz)<6.5&&dx*Math.sin(garbage.heading)+dz*Math.cos(garbage.heading)>0&&Math.abs(dx*Math.cos(garbage.heading)-dz*Math.sin(garbage.heading))<1.35};garbage.step(dt,(!flight&&ahead(x,z))||[busLife,autoLife,v7Truck].some(f=>ahead(f.u,f.v)));gar.position.set(garbage.u,ridgeHeight(garbage.u,garbage.v),garbage.v);gar.rotation.y=garbage.heading;v8GarbageTick(dt)});
// Original low-poly horse with animated legs.
let hp=safeNear(112,-24,1.2),horse=group(street,hp[0],ridgeHeight(...hp),hp[1]),brown=0x87502d;ell(horse,brown,0,1.15,0,.48,.55,1.05);ell(horse,brown,0,1.56,.66,.28,.65,.35);ell(horse,brown,0,1.94,.94,.24,.28,.43);ell(horse,0x30231b,0,1.68,.42,.12,.55,.22);box(horse,0x493127,0,1.57,-.15,.55,.12,.55);let legs=[];for(let q of [-1,1])for(let v of [-.63,.63]){let l=group(horse,q*.26,1.05,v);cyl(l,brown,0,-.48,0,.085,.065,.95,9);box(l,0x29221d,0,-.96,.035,.16,.15,.23);legs.push(l)}rod3(horse,0x30231b,0,1.3,-.88,0,.55,-1.2,.09);let hf={u:hp[0],v:hp[1],heading:0,speed:0};action(()=>hf.u,()=>hf.v,3,'Horse riding · U',()=>driveLife(hf,'Horse riding',horse,[],2.15,7),'KeyU');lifePlace('Horse riding',hp[0]+2,hp[1]);
// Rain particles and wind motion on existing orchard foliage.
let raining=false,kh24RainAge=0,kh24RoadOverride=null;const rainCount=1000,rainArray=new Float32Array(rainCount*6),rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(rainArray,3));const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xaec7df,transparent:true,opacity:.48,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;street.add(rain);const drops=Array.from({length:rainCount},()=>[Math.random()*36-18,Math.random()*18,Math.random()*36-18]);const rainBtn=document.createElement('button');rainBtn.textContent='Rain OFF · Y';rainBtn.style.cssText='position:fixed;top:100px;right:12px;z-index:8';document.body.append(rainBtn);rainBtn.style.display='none';function toggleRain(){raining=!raining;kh24RainAge=0;kh24RoadOverride=null;rain.visible=raining;rainBtn.textContent='Rain '+(raining?'ON':'OFF')+' · Y';};rainBtn.onclick=toggleRain;window.addEventListener('keydown',e=>{if(e.code==='KeyY'&&!e.repeat&&!mapOpen)toggleRain()});tick(dt=>{if(!raining)return;for(let i=0;i<rainCount;i++){let d=drops[i];d[1]-=dt*13;d[0]+=dt*1.7;if(d[1]<-2||d[0]>18){d[1]=16;d[0]=Math.random()*36-18}let j=i*6;rainArray.set([camera.position.x+d[0],camera.position.y+d[1],camera.position.z+d[2],camera.position.x+d[0]-.09,camera.position.y+d[1]+.55,camera.position.z+d[2]],j)}rainGeo.attributes.position.needsUpdate=true});
// Wind shader applied to orchard foliage material, not trunks or static buildings.
// Bird perches use the actual pole locations; birds periodically fly in loops.
const birds=[];for(let i=0;i<28;i++){let p=villagePower.positions[(i*7)%villagePower.positions.length],g=group(street),w=[];ell(g,0x49433c,0,0,0,.105,.105,.21);ell(g,0x36332f,0,.075,.13,.075,.075,.08);for(let q of [-1,1]){let a=group(g,q*.07,0,0);ell(a,0x655c51,q*.16,0,0,.21,.035,.09);w.push(a)}birds.push({g,w,p,i})}tick(dt=>{for(let {g,w,p,i} of birds){let t=(life+i*2.7)%35,fly=t>16;let a=(t-16)*.42;g.position.set(p[0]+(fly?Math.sin(a)*8:0),p[1]+5.4+(fly?Math.sin((t-16)/19*PI)*6:0),p[2]+(fly?(1-Math.cos(a))*8:0));g.rotation.y=fly?a:0;w.forEach((q,j)=>q.rotation.z=(j?1:-1)*(fly?Math.sin(life*13+i)*.85:.85))}});
const monkeys=[];for(let i=0;i<5;i++){let p=safeNear(-31+i*1.4,-60+i*.6,.4),g=group(street),m=0x887461;ell(g,m,0,.45,0,.19,.32,.16);ell(g,m,0,.78,.04,.17,.18,.16);ell(g,0xb8a18c,0,.74,.16,.13,.12,.08);for(let q of [-1,1]){rod3(g,m,q*.13,.58,0,q*.26,.2,.09,.055);rod3(g,m,q*.09,.27,0,q*.14,.04,.12,.065)}rod3(g,m,0,.35,-.1,0,.65,-.55,.045);monkeys.push({g,p,i})}tick(dt=>{for(let {g,p,i} of monkeys){let a=life*.35+i,u=p[0]+Math.sin(a)*1.5,v=p[1]+Math.cos(a)*1.5;g.position.set(u,ridgeHeight(u,v)+Math.max(0,Math.sin(life*2+i))*.23,v);g.rotation.y=a+PI/2}});
const guide=document.createElement('div');guide.style.cssText='position:fixed;bottom:8px;left:50%;transform:translateX(-50%);z-index:7;background:#16261dcc;color:white;padding:5px 10px;border-radius:6px;font:12px sans-serif;pointer-events:none';guide.textContent='U Ride / Tractor / Horse • I Drive Bus / Auto • E Exit • Y Rain';document.body.append(guide);guide.style.display='none';
for(let [label,key] of [['Ride','KeyU'],['Drive','KeyI']]){let b=document.createElement('button');b.textContent=label;b.style.cssText='position:fixed;right:12px;top:'+(key==='KeyU'?140:180)+'px;z-index:8';b.onclick=()=>{let a=nearestAct(key);if(a)a.fn();else message('Move closer to a vehicle')};document.body.append(b);b.style.display='none'}

window.onkeydown=e=>{keys[e.code]=true;
if(!e.repeat&&e.code==='KeyJ'&&(inside||atHouse())){indoors(!inside);return}
if(inside){if(e.code==='Escape'){if(!$('photos').hidden)$('photos').hidden=true;else indoors(false)}return}
if(e.repeat||controls(e))return;if(e.code==='KeyN'){setClock(hour+1);return}if(e.code==='KeyF'){if(atHouse())bellPress();else useHapsi();return}if(e.code==='KeyT'){talk();return}if(e.code==='KeyB'){toot();return}if(e.code==='KeyE'){interactBike();return}if(e.code==="KeyM")toggleMap();if(e.code==="Escape"&&mapOpen)toggleMap();if(e.code==='KeyH')document.body.classList.toggle('clean');if(e.code==='KeyR'&&!window.kh41ReloadKey?.())reset();if(e.code==='Escape')document.body.classList.remove('clean')}
window.onkeyup=e=>keys[e.code]=false;window.onblur=()=>keys={}
let pointer=null,kh57GroundTilt=0;
function kh57Look(dx,dy){
 yaw-=dx;pitch=clamp(pitch-dy,flight?-PI/2:-1.37,flight?.42:1.45);
 // V17 framing starts level with the original chase angle; manual vertical look is bounded.
 if(thirdPerson&&kh28CameraGround()&&!window.kh44FrontView?.()&&!(window.kh37ShoulderMix?.()>.08)){
  kh57GroundTilt=clamp(kh57GroundTilt-dy,-.18,.22);
 }
}
function kh57LookBlocked(){
 return !window.ready||settings.open||mapOpen||v18PhotoOn||prayerActive||
  !kh27Picker.hidden||window.kh28WheelOpen?.()||window.kh29LoadoutOpen?.()||window.kh26PoseLocked?.();
}
// Register drag before later canvas handlers can consume the same click.
canvas.addEventListener('pointerdown',e=>{
 if(kh57LookBlocked()||e.pointerType==='touch'&&window.KHMobileLayout||![0,1,2].includes(e.button))return;
 pointer=[e.clientX,e.clientY,e.pointerId];try{canvas.setPointerCapture(e.pointerId);}catch{}
},true);
canvas.addEventListener('pointermove',e=>{
 if(kh57LookBlocked()){pointer=null;return;}
 if(document.pointerLockElement===canvas)return;
 if(!pointer||(pointer[2]!==undefined&&pointer[2]!==e.pointerId))return;
 kh57Look((e.clientX-pointer[0])*.004*v7Sensitivity,(e.clientY-pointer[1])*.0036*v7Sensitivity);
 pointer=[e.clientX,e.clientY,e.pointerId];
});
// Pointer Lock guarantees relative mousemove deltas; pointermove is the unlocked drag path.
document.addEventListener('mousemove',e=>{
 if(document.pointerLockElement===canvas&&!kh57LookBlocked()){
  kh57Look(e.movementX*.004*v7Sensitivity,e.movementY*.0036*v7Sensitivity);
 }
});
const kh57StopDrag=()=>{pointer=null;};
for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,kh57StopDrag);
window.addEventListener('blur',kh57StopDrag);
const clamp=T.MathUtils.clamp
let kh26JumpTap=false;
window.addEventListener('keydown',e=>{if(e.code==='Space'&&!e.repeat&&!inside&&!mounted&&!controlled&&!mapOpen&&!settings.open&&!e.target?.closest?.('input,textarea,select,[contenteditable]'))kh26JumpTap=true;});
const kh26Stride={vx:0,vz:0,hold:0,height:0,up:0,air:false,age:0,space:false,land:0,roll:null,vault:null,airSprint:false,landKind:'soft',brake:0};
const kh66RollDuration=.41;
function kh28WalkGround(px,pz){return groundFor(px,pz)+v12SalonFloor(px,pz)+(px>HX-1.88&&px<HX+1.85&&pz>=HZ?.68*Math.max(0,1-(pz-HZ)/(px>HX+.74?1.3:2.7)):0);}
function kh29RiseKind(rise){return rise<=.245?'step':rise<=.82?'vault':'wall';}
function kh29GroundAdvance(ax,az,bx,bz,free,air,clearance){
 const d=Math.hypot(bx-ax,bz-az);if(d<1e-6)return [ax,az];
 const n=Math.ceil(d/.15);let u=ax,v=az,h=kh28WalkGround(ax,az),startH=h;
 for(let i=1;i<=n;i++){
  const U=ax+(bx-ax)*i/n,V=az+(bz-az)*i/n,top=kh28WalkGround(U,V),rise=top-h;
  if(!Number.isFinite(rise)||!free(U,V)||(!air&&(kh29RiseKind(rise)!=='step'||rise<-.43))||(air&&top-startH>Math.max(.14,clearance+.03)))break;
  u=U;v=V;h=top;
 }
 return [u,v];
}
const kh26Locomotion=window.kh26Locomotion={speed:0,moving:false,sprinting:false,gait:'idle',front:0,side:0,height:0,air:false,age:0,landing:false,landingKind:'soft',rollHeading:null,stopWeight:0};
function kh26ResetWalk(){
 kh26JumpTap=false;
 Object.assign(kh26Stride,{vx:0,vz:0,hold:0,height:0,air:false,up:0,age:0,land:0,roll:null,vault:null,space:!!keys.Space,airSprint:false,landKind:'soft',brake:0});
 Object.assign(kh26Locomotion,{speed:0,moving:false,sprinting:false,gait:'idle',front:0,side:0,height:0,air:false,age:0,landing:false,landingKind:'soft',rollHeading:null,stopWeight:0});
}
function walk(dt){
 if(controlled){kh26ResetWalk();controlled.update(dt);camera.updateMatrixWorld();return}
 if(mapOpen){kh26ResetWalk();rideHint.hidden=true;return}
 if(mounted){kh26ResetWalk();drive(dt);return}
 if(window.kh26PoseLocked?.()){kh26ResetWalk();return}
 hint();dt=Math.max(0,Math.min(.125,dt));
 const f=code=>+!!keys[code],touch=window.KHMobile?.axes;
 let front=touch?.active?touch.front:f('KeyW')-f('KeyS'),side=touch?.active?touch.side:f('KeyD')-f('KeyA');
 const raw=Math.hypot(front,side),amount=Math.min(1,raw);
 if(raw>1){front/=raw;side/=raw;}
 kh57Look((f('ArrowRight')-f('ArrowLeft'))*dt*1.4,(f('ArrowDown')-f('ArrowUp'))*dt);
 const aiming=window.kh31AimWalk?.()===true;
 const run=!aiming&&amount>.1&&(f('ShiftLeft')||f('ShiftRight'));
 kh26Stride.hold=run?Math.min(.75,kh26Stride.hold+dt):0;
 const sprint=run&&front>.35&&amount>.68&&kh26Stride.hold>.35&&window.kh26CanSprint?.()!==false;
 if(!kh26Stride.air&&!amount&&kh26Locomotion.sprinting)kh26Stride.brake=.21;
 else kh26Stride.brake=amount||kh26Stride.air?0:Math.max(0,kh26Stride.brake-dt);
 const max=aiming?1.63:sprint?5.7:run&&front>.05?3.55:2.08;
 const u=(side*Math.cos(yaw)-front*Math.sin(yaw))*max,v=(-front*Math.cos(yaw)-side*Math.sin(yaw))*max;
 const ease=1-Math.exp(-dt*(amount?12:kh26Stride.brake>0?23:17));
 kh26Stride.vx+=(u-kh26Stride.vx)*ease;kh26Stride.vz+=(v-kh26Stride.vz)*ease;
 if(!amount&&Math.hypot(kh26Stride.vx,kh26Stride.vz)<.07){kh26Stride.vx=0;kh26Stride.vz=0;}
 const jump=!!keys.Space||kh26JumpTap;kh26JumpTap=false;
 if(jump&&!kh26Stride.space&&!kh26Stride.air&&kh26Stride.land<=0){
  kh26Stride.air=true;kh26Stride.up=4.8;kh26Stride.age=0;kh26Stride.brake=0;kh26Stride.airSprint=sprint&&Math.hypot(kh26Stride.vx,kh26Stride.vz)>4;
  kh26Stride.vault=front>.2?window.kh26TryVault?.()||null:null;
 }
 kh26Stride.space=jump;
 if(kh26Stride.air&&!kh26Stride.vault){
  kh26Stride.age+=dt;kh26Stride.height+=kh26Stride.up*dt-7.2*dt*dt;kh26Stride.up-=14.4*dt;
  if(kh26Stride.height<=0&&kh26Stride.up<=0){kh26Stride.height=0;kh26Stride.air=false;
   const landingSpeed=Math.hypot(kh26Stride.vx,kh26Stride.vz);
   const rolling=kh26Stride.airSprint&&sprint&&landingSpeed>3.85;
   kh26Stride.landKind=rolling?'run':'soft';kh26Stride.land=rolling?kh66RollDuration:.29;
   // Capture the travel direction at touchdown, not later steering or camera yaw.
   kh26Stride.roll=rolling?{ux:kh26Stride.vx/landingSpeed,uz:kh26Stride.vz/landingSpeed,speed:landingSpeed,blocked:false}:null;
  }
 }else if(!kh26Stride.air&&!kh26Stride.roll)kh26Stride.land=Math.max(0,kh26Stride.land-dt);
 // The terrain/collision sweep defines walkable bounds, not the old city size.
 let nx=x+dt*kh26Stride.vx,nz=z+dt*kh26Stride.vz;
 const roll=kh26Stride.roll;
 if(roll){
  const remaining=Math.max(0,kh26Stride.land-dt);
  // Integrate linear deceleration over only the remaining recovery time.
  const distance=roll.blocked?0:roll.speed*(kh26Stride.land-remaining)*(kh26Stride.land+remaining)/(2*kh66RollDuration);
  nx=x+roll.ux*distance;nz=z+roll.uz*distance;
  kh26Stride.land=remaining;
  kh26Stride.vx=kh26Stride.vz=0;
 }
 const free=(u,v)=>clearAt(u,v,.235,null)&&!window.kh58PedNear?.(u,v,.44)&&!folk.some(n=>!n.mintReplacement&&!n.v8Fallen&&Math.hypot(u-n.root.position.x,v-n.root.position.z)<.47)&&!mintPeople.some(n=>n.route&&!n.v8Fallen&&Math.hypot(u-n.root.position.x,v-n.root.position.z)<.53)
 let ox=x,oz=z;const bus=villageTraffic.bus;
 // A saved spawn or a debug teleport can start inside a stopped coach. Recover to
 // the nearest walkable edge rather than trapping the player in the collider.
 if(kh26Stride.vault){
  const q=kh26Stride.vault;kh26Stride.age+=dt;
  const t=Math.min(1,kh26Stride.age/.68),ease01=n=>{const u=clamp(n,0,1);return u*u*(3-2*u);};
  const across=ease01((t-.20)/.57),X=q.start[0]+(q.end[0]-q.start[0])*across,Z=q.start[1]+(q.end[1]-q.start[1])*across;
  const fromX=x,fromZ=z,clear=[.25,.5,.75,1].every(f=>q.clear(fromX+(X-fromX)*f,fromZ+(Z-fromZ)*f));
  if(!clear){const rest=[q.lastFree,q.start].find(p=>p&&free(...p));if(rest)[x,z]=rest;kh26Stride.height=0;kh26Stride.air=false;kh26Stride.vault=null;kh26Stride.landKind='soft';kh26Stride.land=.15;}
  else{x=X;z=Z;if(free(X,Z))q.lastFree=[X,Z];kh26Stride.height=.91*ease01(t/.18)*(1-ease01((t-.77)/.23));if(t>=1){kh26Stride.air=false;kh26Stride.vault=null;kh26Stride.height=0;kh26Stride.landKind='vault';kh26Stride.land=.23;}}
 }else if(bus.penetration(x,z,.22)>0){
  const a=bus.heading,b=bus.bounds,dx=x-bus.u,dz=z-bus.v,si=Math.sin(a),co=Math.cos(a),l=dx*co-dz*si,t=dx*si+dz*co;
  const exits=[[b.left-.39,t],[b.right+.39,t],[l,b.back-.39],[l,b.front+.39]].sort((p,q)=>Math.hypot(p[0]-l,p[1]-t)-Math.hypot(q[0]-l,q[1]-t));
  for(const [u,v] of exits){const X=bus.u+u*co+v*si,Z=bus.v-u*si+v*co;if(free(X,Z)){x=X;z=Z;break;}}
 }else if(roll){
  // Keep the locked roll on one line; a wall, NPC or shoreline stops it.
  [x,z]=kh29GroundAdvance(x,z,nx,nz,free,false,0);
  if(Math.hypot(nx-x,nz-z)>1e-5)roll.blocked=true;
 }else{
  if(kh26Stride.air){
   const airBase=kh28WalkGround(x,z);
   [x,z]=kh29GroundAdvance(x,z,nx,z,free,true,kh26Stride.height);
   const nextHeight=kh26Stride.height+airBase-kh28WalkGround(x,z);
   const nextBase=kh28WalkGround(x,z);
   [x,z]=kh29GroundAdvance(x,z,x,nz,free,true,Math.max(0,nextHeight));
   kh26Stride.height=Math.max(0,nextHeight+nextBase-kh28WalkGround(x,z));
  }else{
   [x,z]=kh29GroundAdvance(x,z,nx,z,free,false,0);
   [x,z]=kh29GroundAdvance(x,z,x,nz,free,false,0);
  }
 }
 const actual=dt>0?Math.min(6,Math.hypot(x-ox,z-oz)/dt):0,moving=actual>.08;
 if(roll&&kh26Stride.land<=0)kh26Stride.roll=null;
 Object.assign(kh26Locomotion,{speed:actual,moving,sprinting:!roll&&sprint&&actual>3.5,gait:!moving?'idle':actual>4.05?'sprint':actual>2.25?'jog':'walk',front,side,height:kh26Stride.height,air:kh26Stride.air,age:kh26Stride.age,landing:kh26Stride.land>0,landingKind:kh26Stride.landKind,rollHeading:roll&&kh26Stride.land>0?Math.atan2(roll.ux,roll.uz):null,stopWeight:kh26Stride.brake/.21});
 if(!kh26Stride.air)villageSounds.step(x,z,x-ox,z-oz,actual>3);where(x,z,yaw);
 sway+=(Math.min(1,actual/2.08)-sway)*Math.min(1,dt*9);
 phase+=dt*(actual>2.25?8.4:5.5)*sway;
 camera.position.set(x+.021*sway*Math.cos(phase),kh28WalkGround(x,z)+1.625+kh26Stride.height+.024*sway*Math.sin(2*phase)+.004*sway*Math.sin(life*1.6),z)
 camera.rotation.set(pitch+.003*sway*Math.sin(phase*2),yaw,.007*sway*Math.sin(phase),'YXZ');camera.updateMatrixWorld()
}
const flip=new T.Matrix4().makeScale(1,-1,1),horizontal=new T.Matrix4().makeScale(-1,1,1)
const markers=document.createElement('div');markers.id='landmarks'
 document.body.append(markers)
 let badges=[[0,'Shivaji Chowk'],[1,'Home'],[9,'School'],[7,'Masjid'],[8,'Mandir'],[15,'Ghat'],[14,'Shops']].map(([i,n])=>{
 const a=document.createElement('button');a.textContent=n;a.onclick=()=>travel(stops[i]);a.style.cssText='position:fixed;transform:translate(-50%,-50%);font-size:11px;border-radius:6px;padding:4px 8px;background:#102220cd;color:#ffde99';markers.append(a);return [a,stops[i]]})
 function badgeTick(){
 markers.hidden=!flight||camera.position.y<78||document.body.classList.contains('clean')
 if(!markers.hidden)for(let [a,o] of badges){
 let v=new T.Vector3(o.a,2,o.b).project(camera),px=(v.x+1)*.5*innerWidth,py=(1-v.y)*.5*innerHeight
 a.hidden=v.z>1||v.z<0||px<45||px>innerWidth-45||py<70||py>innerHeight-80;a.style.left=px+'px';a.style.top=py+'px'}}

// Compact gameplay HUD and selectable player camera.
let thirdPerson=true; try{thirdPerson=localStorage.getItem("khCamera")!=="first"}catch(e){} // Always start in visible third-person mode; C remains an explicit toggle.
const hud=document.createElement('div');hud.id='khHUD';hud.innerHTML='<button id="khEagle" class="kh21Icon" type="button" aria-label="Eagle View" aria-pressed="false" aria-keyshortcuts="Q" title="Eagle View · Q">'+window.kh21Icon('eagle')+'</button><button id="khGear" class="kh21Icon" type="button" aria-label="Settings" aria-haspopup="dialog" aria-keyshortcuts="Escape" title="Settings · Esc">'+window.kh21Icon('settings')+'</button><canvas id="khRadar" width="240" height="240" role="button" tabindex="0" aria-label="Open full village and city map" title="Village and city map · M"></canvas><span id="kh21Flight"></span>';document.body.append(hud);
const settings=document.createElement('dialog');settings.id='khSettings';settings.innerHTML='<h2>Settings</h2><label>Camera <select id="khCamera"><option value="first">First person</option><option value="third">Third person</option></select></label><div class="actions" id="khActions"></div><p>WASD move · F interact · E ride/exit · U passenger · I drive · Q eagle · M map · C camera · O mobile · K salon radio</p><button id="khClose">Resume game</button>';document.body.append(settings);
$('khCamera').value=thirdPerson?'third':'first';function chooseCamera(v){thirdPerson=v==='third';$('khCamera').value=v;try{localStorage.setItem('khCamera',v)}catch(e){}}$('khCamera').onchange=e=>chooseCamera(e.target.value);$('khGear').onclick=()=>{keys={};settings.showModal()};$('khClose').onclick=()=>settings.close();$('khEagle').onclick=()=>$('eagle').click();$('khRadar').onclick=()=>toggleMap();$('khRadar').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggleMap()}};
for(const [id,label] of [['roadBtn','Wet / dry road'],['clock','Time of day'],['quality','Graphics quality'],['wide','Fullscreen'],['family','Home'],['tour','Places']]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{settings.close();$(id).click()};$('khActions').append(b)}for(const [label,fn] of [['Ride / passenger',()=>{let a=nearestAct('KeyU');if(a)a.fn();else message('Move closer to a vehicle')}],['Drive',()=>{let a=nearestAct('KeyI');if(a)a.fn();else message('Move closer to a vehicle')}],['Enter / exit home',()=>{if(inside||atHouse())indoors(!inside)}]]){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{settings.close();fn()};$('khActions').append(b)}let rb=document.createElement('button');rb.textContent='Rain ON / OFF';rb.onclick=()=>{settings.close();toggleRain()};$('khActions').append(rb);
window.addEventListener('keydown',e=>{if(e.code==='KeyC'&&!e.repeat&&!flight&&!mapOpen&&!settings.open)chooseCamera(thirdPerson?'first':'third')});
const khGeometryCache=new Map(),khAccessorCache=new Map();let khMaterials=null;
