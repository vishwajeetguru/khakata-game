// V24: reversible, small village drainage pilot. Two open runs feed a buried
// collector; only the headwall and apron are visible where it meets the river.
const kh24DrainRoot=group(street);
kh24DrainRoot.name='Khakata — pilot village drains';
const kh24DrainStone=new T.MeshStandardMaterial({color:0x746f60,roughness:.94,side:T.DoubleSide});
const kh24DrainBed=new T.MeshStandardMaterial({color:0x373831,roughness:.97,side:T.DoubleSide});
const kh24DrainIron=new T.MeshStandardMaterial({color:0x3b413d,roughness:.86});
const kh24DrainWater=new T.ShaderMaterial({
 side:T.DoubleSide,uniforms:{clock:atmosphere.t,part:atmosphere.period,runoff:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 p;uniform float clock,part,runoff;
 void main(){float rip=sin(p.y*23.-clock*(3.+6.*runoff)+sin(p.x*14.+p.y*8.))*.5+.5;
 float streak=pow(rip,8.)*(.22+.78*abs(sin(p.x*9.+p.y*4.2)));
 float bank=smoothstep(.01,.27,min(p.x,1.-p.x));
 vec3 c=mix(vec3(.16,.17,.103),vec3(.24,.36,.31),bank);
 c+=vec3(.22,.27,.22)*streak*(.30+runoff*.7);
 float light=part>2.5?.36:part>1.5?.68:1.;
 gl_FragColor=vec4(c*light,1.);
 #include <colorspace_fragment>
 }`
});
function kh24DrainStrip(path,profile,material){
 const pos=[],uv=[],ix=[];
 let length=0;
 for(let i=0;i<path.length;i++){
  const [x,z,h]=path[i],a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
  if(i)length+=Math.hypot(x-a[0],z-a[1]);
  profile.forEach(([l,y],j)=>{pos.push(x+l*dz/d,h+y,z-l*dx/d);uv.push(j/(profile.length-1),length);});
  if(i)for(let j=1;j<profile.length;j++){const k=i*profile.length+j,n=profile.length;ix.push(k-n-1,k-1,k,k-n-1,k,k-n);}
 }
 const g=new T.BufferGeometry();g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();
 return mesh(kh24DrainRoot,g,material,0,0,0);
}
function kh24DrainCover(p,a,b,grate=false){
 const h=p[2],yaw=Math.atan2(b[0]-a[0],b[1]-a[1]),g=group(kh24DrainRoot,p[0],h,p[1]);g.rotation.y=yaw;
 if(!grate)box(g,kh24DrainStone,0,.172,0,.97,.108,.98);
 else{
  for(const k of [-1,1])box(g,kh24DrainIron,0,.123,k*.215,.80,.032,.044);
  for(let k=-4;k<=4;k++)box(g,kh24DrainIron,k*.087,.123,0,.032,.033,.46);
 }
}
function kh24DrainBuild(path,covers=[]){
 const side=[[-.47,.016],[-.47,.143],[-.32,.143],[-.28,.028]];
 kh24DrainStrip(path,side,kh24DrainStone);
 kh24DrainStrip(path,side.map(([x,y])=>[-x,y]).reverse(),kh24DrainStone);
 kh24DrainStrip(path,[[-.30,.013],[.30,.013]],kh24DrainBed);
 kh24DrainStrip(path,[[-.264,.034],[.264,.034]],kh24DrainWater);
 covers.forEach(i=>kh24DrainCover(path[i],path[Math.max(0,i-1)],path[Math.min(path.length-1,i+1)],i===0||i===path.length-1));
}
const kh24DrainRuns=[];
function kh24DrainRoad(index,lo,hi,side){
 const [w,road]=trails[index],path=[];
 for(let i=1;i<road.length-1;i++){
  const [x,z]=road[i];if(x<lo||x>hi)continue;
  const dx=road[i+1][0]-road[i-1][0],dz=road[i+1][1]-road[i-1][1],d=Math.hypot(dx,dz),offset=(w*.5+.80)*side;
  const u=x+dz/d*offset,v=z-dx/d*offset;
  path.push([u,v,ridgeHeight(u,v)-.007]);
 }
 if(path.length>4){kh24DrainBuild(path,[0,Math.floor(path.length*.47),path.length-1]);kh24DrainRuns.push(path);}
}
kh24DrainRoad(2,10.5,23.2,-1); // the houses just east of the chowk
kh24DrainRoad(8,-23.6,-10.3,1); // north lane, set back from the junction
// The existing Ghat water plane is at y=.039 and begins at z=-106.
// The last apron ends inside that water, not at the village boundary.
const kh24DrainOutfall=[[-20.8,-103.7,.05],[-20.6,-105.0,.04],[-20.2,-106.8,.022],[-19.7,-108.3,.006],[-19.4,-109.5,-.012]];
kh24DrainBuild(kh24DrainOutfall);
{
 const h=group(kh24DrainRoot,-20.8,.04,-103.68);h.rotation.y=.15;
 for(const a of [-1,1])box(h,kh24DrainStone,.51*a,.22,0,.26,.45,.34);
 box(h,kh24DrainStone,0,.414,0,1.27,.18,.52);
 box(h,kh24DrainBed,0,.19,.105,.73,.32,.025);
 for(let j=-3;j<=3;j++)box(h,kh24DrainIron,j*.097,.19,.131,.021,.32,.023);
}
let kh24DrainsVisible=true;
try{kh24DrainsVisible=localStorage.getItem('kh24VillageDrains')!=='off';}catch{}
kh24DrainRoot.visible=kh24DrainsVisible;
const kh24DrainSetting=document.createElement('label');
kh24DrainSetting.append('Village drains');
const kh24DrainSwitch=document.createElement('input');kh24DrainSwitch.type='checkbox';kh24DrainSwitch.id='kh24VillageDrains';kh24DrainSwitch.checked=kh24DrainsVisible;kh24DrainSetting.append(kh24DrainSwitch);
$('v7Wet').before(kh24DrainSetting);
kh24DrainSwitch.addEventListener('change',()=>{
 kh24DrainRoot.visible=kh24DrainSwitch.checked;
 try{localStorage.setItem('kh24VillageDrains',kh24DrainSwitch.checked?'on':'off');}catch{}
 dirty=true;
});
tick(()=>{if(kh24DrainRoot.visible)kh24DrainWater.uniforms.runoff.value=wetLevel;});

// Map pins follow the actual centerlines; visiting uses a separate clear spot on the road.
for(const [name,path,arrival,details] of [
 ['Drain · Shivaji Chowk East',kh24DrainRuns[0],[16.7,-13.65,Math.PI,-.20],'East of Shivaji Maharaj Chowk, by the houses on the south side of the lane.'],
 ['Drain · North Village Lane',kh24DrainRuns[1],[-17.8,-76.4,0,-.24],'On the northern lane, along its north shoulder.'],
 ['Drain · Ghat River Outlet',kh24DrainOutfall,[-20.7,-101.3,0,-.25],'At the village riverbank, just beyond the northern road.']
]){
 if(!path?.length)continue;
 const p=path[Math.floor(path.length/2)];
 destination(name,...arrival);
 Object.assign(stops.at(-1),{feature:'drain',markA:p[0],markB:p[1],details});
}
