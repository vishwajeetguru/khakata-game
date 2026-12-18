// Nearby crowd spacing for village and Akola. Never repositions mounted drivers.
let kh27CrowdGrid=null,kh27CrowdList=[];
const kh27CrowdCell=(u,v)=>Math.floor(u)+','+Math.floor(v);
function kh27CrowdMovable(p){return p!==anjali&&!p.tea&&!p.cartVendor&&!p.v8Fallen&&!p.khShelter&&!(p.v8DodgeUntil>life)&&(p.route||p.limbs)&&!(p===talkTarget&&life<chatEnd);}
function kh27CrowdSetup(){
 const u=flight?camera.position.x:x,v=flight?camera.position.z:z;
 kh27CrowdGrid=new Map();kh27CrowdList=[];
 if(flight&&camera.position.y-ridgeHeight(u,v)>115)return;
 for(const p of [...folk,...mintPeople]){
  if(p.mintReplacement||p.khRainHidden||p.v8Fallen||!p.root?.position)continue;
  const q=p.root.position;if(!Number.isFinite(q.x+q.z)||Math.abs(q.x-u)>57||Math.abs(q.z-v)>57)continue;
  const k=kh27CrowdCell(q.x,q.z),row={p,q,i:kh27CrowdList.length,gu:0,gv:0,move:!!kh27CrowdMovable(p)};
  if(!kh27CrowdGrid.has(k))kh27CrowdGrid.set(k,[]);kh27CrowdGrid.get(k).push(row);kh27CrowdList.push(row);
 }
}
function kh27CrowdNear(u,v,fn){
 const a=Math.floor(u),b=Math.floor(v);
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++)for(const q of kh27CrowdGrid?.get((a+dx)+','+(b+dz))||[])if(fn(q))return true;
 return false;
}
function kh27CrowdStepClear(p,u,v){
 if(!clearAt(u,v,.215,mounted)||Math.hypot(u-x,v-z)<.49)return false;
 const o=p.root.position;
 return !kh27CrowdNear(u,v,b=>b.p!==p&&Math.hypot(b.q.x-u,b.q.z-v)<.62&&Math.hypot(b.q.x-u,b.q.z-v)<Math.hypot(b.q.x-o.x,b.q.z-o.z)+.007);
}
function kh27CrowdSidestep(p,q,vx,vz,d){
 if(d<=0)return false;
 const occupied=kh27CrowdNear(q.x,q.z,k=>k.p!==p&&(k.q.x-q.x)*vx+(k.q.z-q.z)*vz>-.12&&Math.hypot(k.q.x-q.x,k.q.z-q.z)<.84);
 if(!occupied){p.kh28YieldUntil=0;return false;}
 if(!p.kh28YieldUntil||p.kh28YieldUntil<life)p.kh28YieldUntil=life+.27;
 // Opposite headings prefer opposite sides of the path.
 for(const f of [-.78,-1.18,-1.57,.78,1.18,1.57]){
  const dx=vx*Math.cos(f)-vz*Math.sin(f),dz=vx*Math.sin(f)+vz*Math.cos(f);
  const u=q.x+dx*d*.72,v=q.z+dz*d*.72;
  if(kh27CrowdStepClear(p,u,v)&&clearAt(q.x+dx*.23,q.z+dz*.23,.215,mounted)){q.x=u;q.z=v;p.kh28YieldUntil=0;return true;}
 }
 return false;
}
function kh27CrowdSeparate(dt){
 for(const a of kh27CrowdList)kh27CrowdNear(a.q.x,a.q.z,b=>{
  if(b.i<=a.i||!a.move&&!b.move)return false;
  let dx=a.q.x-b.q.x,dz=a.q.z-b.q.z,d=Math.hypot(dx,dz);
  const target=.69;if(d>=target)return false;
  if(d<1e-6){const f=(a.i*131+b.i*73)*2.399963;dx=Math.cos(f);dz=Math.sin(f);d=0;}
  const w=(target-d)*(1-Math.exp(-dt*9))/(a.move&&b.move?2:1)/(d||1);
  if(a.move){a.gu+=dx*w;a.gv+=dz*w;}if(b.move){b.gu-=dx*w;b.gv-=dz*w;}
  return false;
 });
 for(const a of kh27CrowdList){
  const mag=Math.hypot(a.gu,a.gv);if(!a.move||mag<1e-6)continue;
  const ratio=Math.min(1,dt*1.28/mag),dx=a.gu*ratio,dz=a.gv*ratio,q=a.q;
  const free=(u,v)=>clearAt(u,v,.215,mounted)&&Math.hypot(u-x,v-z)>.54;
  if(free(q.x+dx,q.z+dz)){q.x+=dx;q.z+=dz;}
  else if(free(q.x+dx,q.z))q.x+=dx;
  else if(free(q.x,q.z+dz))q.z+=dz;
 }
}
const kh27OldCrowdTick=crowdTick;
crowdTick=function(dt){
 kh27CrowdSetup();kh27OldCrowdTick(dt);
 if(dt>0){kh27CrowdSetup();kh27CrowdSeparate(Math.min(dt,.085));}
};
