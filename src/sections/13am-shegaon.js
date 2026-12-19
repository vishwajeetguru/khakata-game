// Shegaon: a playable northern shore, with two separate real vehicle crossings.
// The 3D landscape and map share these exact sampled shore/road coordinates.
const kh64Shegaon=(()=>{
 const scope=group(street);scope.name='Shegaon · northern settlement';
 const shore=trace([[228,-17],[266,-33],[300,-27],[326,-11],[343,18],[348,54],[334,91],[321,119],[296,141],[256,150],[226,136],[213,114],[210,83],[218,56],[225,29],[221,6]],true,150);
 const ruralBase=inland,terrainBase=ridgeSample;
 function polygonContains(path,x,z){
  let yes=false;
  for(let i=1;i<path.length;i++){let [a,b]=path[i-1],[c,d]=path[i];if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes;}
  return yes;
 }
 const land=(x,z)=>x>=209&&x<=351&&z>=-36&&z<=154&&polygonContains(shore,x,z);
 const lot=[];
 const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 function path(raw,meters=1.04){return trace(raw,false,Math.ceil(raw.slice(1).reduce((s,p,i)=>s+Math.hypot(p[0]-raw[i][0],p[1]-raw[i][1]),0)/meters));}
 const staticBoxes=blocks.filter(b=>!b.kh38VehicleProxy&&!b.kh23BusProxy&&b[0]>=135&&b[0]<220&&b[1]>=-26&&b[1]<245);
 // Pick an unobstructed connection to an existing Akola road; never delete city buildings or bridge rails.
 function clearance(route){
  let closest=Infinity;
  for(const [x,z] of route){
   if(x>224)break;
   for(const [u,v,w,h] of staticBoxes){
    const q=Math.hypot(Math.max(0,Math.abs(u-x)-w),Math.max(0,Math.abs(v-z)-h));
    if(q<closest)closest=q;
   }
  }
  return closest;
 }
 const westChoices=[
  [[144,-18],[154,-16],[169,-15],[187,-13],[205,-10],[224,-8],[240,1],[253,14]],
  [[145,9],[152,7],[165,0],[185,-5],[205,-8],[225,-8],[240,1],[253,14]],
  [[145,9],[152,13],[166,15],[186,14],[207,9],[228,7],[242,8],[253,14]],
  [[143.3,-7],[147,-4],[154,-2],[164,-3],[184,-5],[205,-8],[225,-8],[240,1],[253,14]],
  [[144.1,-15],[151,-9],[163,-8],[181,-9],[205,-9],[224,-8],[240,1],[253,14]],
  [[143.7,.4],[150,1],[160,3],[182,2],[204,-2],[228,2],[241,6],[253,14]],
  [[144.6,8],[152,17.6],[165,21],[185,19],[205,13],[226,8],[241,8],[253,14]],
  [[144.1,6],[149,4],[156,5],[169,8],[187,7],[209,3],[229,1],[241,6],[253,14]]
 ];
 const eastChoices=[
  [[145,215],[153,212],[166,204],[185,193],[202,177],[218,153],[229,134],[243,119],[259,111]],
  [[160.7,223.3],[169,217],[179,210],[192,199],[211,173],[222,148],[236,125],[259,111]],
  [[178.8,235],[188,227],[201,214],[216,188],[228,160],[239,133],[259,111]],
  [[187.4,250],[196,246],[207,233],[221,202],[229,166],[241,136],[259,111]],
  [[143.3,208],[148,208],[158,210],[172,215],[186,212],[205,190],[221,158],[239,133],[259,111]],
  [[175,233],[173,224],[174,213],[183,200],[199,177],[217,155],[238,128],[259,111]]
 ];
 function choose(raw){
  const candidates=raw.map((p,i)=>({p:path(p),i})).map(c=>({...c,gap:clearance(c.p)}));
  return candidates.find(q=>q.gap>=4.92)??candidates.sort((a,b)=>b.gap-a.gap)[0];
 }
 // The farmhouse road has fences/kiosks unique to the existing village. If
 // the hand-shaped spurs are too narrow, trace a short, fully open local easement.
 function westDetour(candidate){
  const ax=140,az=-29,w=48,h=41,step=1.8,goal=[223,-3],end=[[239,2],[253,14]];
  const point=i=>[ax+(i%w)*step,az+Math.floor(i/w)*step];
  const index=(u,v)=>Math.round((u-ax)/step)+Math.round((v-az)/step)*w;
  const local=staticBoxes.filter(([x,z])=>x<225&&z<46);
  const gap=(x,z)=>local.reduce((a,[u,v,w,h])=>Math.min(a,Math.hypot(Math.max(0,Math.abs(u-x)-w),Math.max(0,Math.abs(v-z)-h))),999);
  const safe=(a,b,clear)=>{
   const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.56));
   for(let i=0;i<=n;i++){const t=i/n;if(gap(a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t)<clear)return false;}
   return true;
  };
  const starts=[[144,-18],[144,-12],[144,-6],[144,0],[145,9],[145.9,10.6]];
  for(const clear of [3.0,2.7,2.35,1.95]){
   const target=index(...goal),source=new Map(),prev=new Int16Array(w*h).fill(-2),heap=new Int16Array(w*h);
   let r=0,n=0;
   for(const s of starts){
    const i=index(...s),u=i%w,v=Math.floor(i/w);
    for(let y=Math.max(0,v-1);y<=Math.min(h-1,v+1);y++)for(let x=Math.max(0,u-1);x<=Math.min(w-1,u+1);x++){
     const j=x+y*w;if(prev[j]!==-2||!safe(s,point(j),clear))continue;
     source.set(j,s);prev[j]=-1;heap[n++]=j;
    }
   }
   while(r<n&&prev[target]===-2){
    const i=heap[r++],u=i%w,v=Math.floor(i/w),p=point(i);
    for(const [x,y] of [[1,0],[1,1],[1,-1],[0,1],[0,-1],[-1,1],[-1,-1],[-1,0]]){
     const uu=u+x,vv=v+y,j=uu+vv*w;
     if(uu<0||uu>=w||vv<0||vv>=h||prev[j]!==-2||!safe(p,point(j),clear))continue;
     prev[j]=i;heap[n++]=j;
    }
   }
   if(prev[target]===-2)continue;
   let chain=[];for(let i=target;i>=0;i=prev[i]){chain.push(point(i));if(prev[i]===-1)chain.push(source.get(i));}
   chain.reverse().push(...end);
   const simple=[chain[0]];
   for(let i=0,j;i<chain.length-1;i=j){
    j=chain.length-1;while(j>i+1&&!safe(chain[i],chain[j],clear))j--;
    simple.push(chain[j]);
   }
   // Keep the geometric ease at corners when the curve also clears the exact old collision boxes.
   const curved=path(simple),linear=[];
   for(let i=0;i<simple.length-1;i++){
    const a=simple[i],b=simple[i+1],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1]));
    for(let j=0;j<n;j++){const t=j/n;linear.push([a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t]);}
   }
   linear.push(simple.at(-1));
   const c=clearance(curved),l=clearance(linear),d=Math.max(c,l);
   if(d>candidate.gap)return {p:c>=l-.04?curved:linear,gap:d,i:-1};
  }
  return candidate;
 }
 const rawWest=choose(westChoices),west=rawWest.gap>=2.8?rawWest:westDetour(rawWest),east=choose(eastChoices);
 function buildRoute(p,bridge=false){
  const spans=[],n=p.length;let wetStart=-1,wetEnd=-1;
  if(bridge){
   for(let i=0;i<n;i++){
    if(!ruralBase(...p[i])&&!land(...p[i])){if(wetStart<0)wetStart=i;wetEnd=i;}
   }
  }
  const h=p.map(([x,z],i)=>wetStart<0?0:1.35*Math.min(smooth((i-wetStart+13)/13),smooth((wetEnd+13-i)/13)));
  for(let i=0;i<n-1;i++){
   const [a,b]=p[i],[x,z]=p[i+1];spans.push({a,b,x,z,d:(x-a)**2+(z-b)**2,i});
  }
  return {p,h,spans,bridge,wetStart,wetEnd,w:bridge?8.0:6.6,
   bounds:[Math.min(...p.map(v=>v[0]))-5,Math.min(...p.map(v=>v[1]))-5,Math.max(...p.map(v=>v[0]))+5,Math.max(...p.map(v=>v[1]))+5]};
 }
 const roads=[buildRoute(west.p,true),buildRoute(east.p,true),
  buildRoute(path([[253,14],[264,33],[271,62],[269,88],[259,111]])),
  buildRoute(path([[253,14],[280,9],[307,21],[321,48],[316,79],[295,101],[277,107],[259,111]])),
  buildRoute(path([[271,62],[294,62],[320.2,61.6]]))];
 function nearRoute(x,z,max=4.55){
  let best=null,d=max*max;
  for(const r of roads){
   const [a,b,c,e]=r.bounds;if(x<a||x>c||z<b||z>e)continue;
   for(const s of r.spans){
    const t=Math.max(0,Math.min(1,((x-s.a)*(s.x-s.a)+(z-s.b)*(s.z-s.b))/s.d)),
     q=(x-s.a-t*(s.x-s.a))**2+(z-s.b-t*(s.z-s.b))**2;
    if(q<d){d=q;best={r,i:s.i,t};}
   }
  }
  return best;
 }
 inland=function(x,z){return ruralBase(x,z)||x>138&&z>-42&&z<261&&(land(x,z)||!!nearRoute(x,z));};
 ridgeSample=function(x,z){
  if(x>138&&z>-42&&z<261){
   const q=nearRoute(x,z,4.50);
   if(q?.r.bridge)return terrainBase(x,z)+q.r.h[q.i]*(1-q.t)+q.r.h[q.i+1]*q.t;
  }
  return terrainBase(x,z);
 };
 const ground=mat(0x748458,.95),sand=mat(0xb1a078,.94),paving=mat(0x424749,.93,6),shoulder=mat(0x969183,.92),rail=mat(0x909a97,.80),amber=mat(0xe7c27c,.84),white=mat(0xe3e0cc,.87);
 const meshGround=mesh(scope,new T.ShapeGeometry(new T.Shape(shore.map(([x,z])=>new T.Vector2(x,-z)))),ground,0,-.023,0,-PI/2);
 meshGround.receiveShadow=true;
 function strip(r,a,b,rise,m,start=0,end=r.p.length-1,paint=false,riseB=rise){
  let verts=[],faces=[];
  for(let i=start;i<=end;i++){
   const p=r.p[i],prev=r.p[Math.max(0,i-1)],next=r.p[Math.min(r.p.length-1,i+1)],dx=next[0]-prev[0],dz=next[1]-prev[1],d=Math.hypot(dx,dz)||1;
   for(const [offset,height] of [[a,rise],[b,riseB]])verts.push(p[0]+dz/d*offset,(r.h?.[i]??0)+height,p[1]-dx/d*offset);
   const q=(i-start)*2;if(i>start&&(!paint||i%8<4))faces.push(q-2,q,q-1,q-1,q,q+1);
  }
  if(faces.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setIndex(faces);g.computeVertexNormals();
   const o=mesh(scope,g,m,0,0,0);o.receiveShadow=true;
  }
 }
 const both=m=>{const o=m.clone();o.side=T.DoubleSide;return o;};
 strip({p:shore},-2.0,2.0,-.03,both(sand));
 for(const route of roads){
  const {p,w,wetStart,wetEnd}=route;
  trails.push([w,p,false]);
  strip(route,-w/2-.45,w/2+.45,.019,shoulder);
  strip(route,-w/2,w/2,.036,paving);
  strip(route,-.067,.067,.048,amber,0,p.length-1,true);
  for(const s of [-1,1])strip(route,s*(w/2-.29)-.052,s*(w/2-.29)+.052,.047,white);
  if(wetStart>=0){
   const first=Math.max(2,wetStart-2),last=Math.min(p.length-3,wetEnd+2);
   strip(route,-4.43,4.43,-.12,shoulder,first,last);
   const postCount=2*(Math.ceil((last-first+1)/4)+1),posts=new T.InstancedMesh(new T.BoxGeometry(.13,.98,.13),rail,postCount),matrix=new T.Matrix4();
   let count=0;
   for(const s of [-1,1]){
    strip(route,s*4.34-.083,s*4.34+.083,.75,both(rail),first,last);
    strip(route,s*4.34,s*4.34,.62,both(rail),first,last,false,.75);
    for(let i=first;i<=last;i++){
     const [x,z]=p[i],[u,v]=p[i-1],[a,b]=p[i+1],d=Math.hypot(a-u,b-v)||1;
     const px=x+s*4.40*(b-v)/d,pz=z-s*4.40*(a-u)/d;
     block(px,pz,1.15,1.15);
     if((i-first)%4===0)posts.setMatrixAt(count++,matrix.makeTranslation(px,route.h[i]+.49,pz));
     if(s===1&&(i-first)%16===5){
      box(scope,shoulder,x,route.h[i]*.5-.76,z,1.26,route.h[i]+1.36,1.26);
     }
    }
   }
   posts.count=count;posts.computeBoundingSphere();scope.add(posts);
  }
 }
 // Small roadside houses use the village palette and shared materials, not an imported town pack.
 const homes=[[279,28],[287,40],[283,51],[280,79],[293,85],[298,49],[309,38],[305,77],[260,82],[281,119]];
 const roofColor=[0xb45d3b,0xa95c42,0x807459];
 const housePositions=[];
 for(const [i,[x,z]] of homes.entries()){
  if(!land(x,z)||nearRoute(x,z,7.25))continue;
  const w=4.8+i%3*.57,d=4.45+i%2*.43,h=2.48+i%2*.17;
  const q=group(scope,x,0,z);const wall=finish('mortar',[0xd4c3a5,0xc9ab77,0xbbcfb5,0xaebfc5,0xd9bb97][i%5]),roof=finish('roof',roofColor[i%3]),wood=mat(0x63473a,.87);
  box(q,wall,0,h*.50,0,w,h,d);
  box(q,wood,0,.90,d*.5+.021,.83,1.66,.08);
  for(const s of [-1,1]){
   box(q,0x45676c,s*1.37,1.33,d*.5+.022,.69,.71,.08);
   box(q,roof,0,h+.34,s*d*.267,w+.57,.13,d*.615,-s*.29);
  }
  rod3(q,roof,-w*.54,h+.65,0,w*.54,h+.65,0,.065);
  box(q,0xac9876,0,.06,d*.57,1.78,.13,.66);
  block(x,z,w,d);housePositions.push({x,z,w,d,h});
 }
 const roadside=[[251,41],[260,47],[246,59],[230,67],[235,86],[243,98],[298,2],[322,12],[331,29],[334,43],[326,76],[316,95],[311,115],[294,123],[277,128],[301,107],[247,124],[242,18],[250,4],[275,4],[274,-12],[289,-11],[309,10],[317,29]];
 const species=[13,2,5],groups=species.map(()=>[]),matrix=new T.Matrix4(),o=new T.Object3D();
 for(const [i,[x,z]] of roadside.entries()){
  if((kh47Mobile&&i%3===2)||!land(x,z)||nearRoute(x,z,5.65)||housePositions.some(h=>Math.hypot(x-h.x,z-h.z)<4.8))continue;
  const h=3.3+(i*17%9)*.35;groups[i%3].push({x,z,h});trees16.push([x,z,h]);block(x,z,.45,.45);
 }
 for(const [i,coords] of groups.entries()){
  if(!coords.length)continue;
  for(const {g,m} of v8TreeGeometry[species[i]]){
   const batch=new T.InstancedMesh(g,m,coords.length);
   coords.forEach(({x,z,h},j)=>{o.position.set(x,0,z);o.rotation.y=j*2.4;o.scale.setScalar(h);o.updateMatrix();batch.setMatrixAt(j,o.matrix);});
   batch.computeBoundingSphere();scope.add(batch);
  }
 }
 const fieldBoxes=[[257,73,10,15],[244,78,10,16],[267,103,8,10],[298,33,8,9]].filter(([x,z,w,h])=>[[-1,-1],[-1,1],[1,-1],[1,1],[0,0]].every(([u,v])=>land(x+u*w/2,z+v*h/2)&&!nearRoute(x+u*w/2,z+v*h/2,5.0)));
 for(const [i,[x,z,w,d]] of fieldBoxes.entries()){
  box(scope,[0x89944e,0x988c57,0x758743,0xa09351][i],x,-.009,z,w,.041,d);fields.push([x,z,w,d]);
 }
 for(const [name,x,z,yaw] of [['Shegaon · शेगाव',277.48,64.2,PI/2],['Shegaon Farm Bridge',232.45,-5.1,PI/2],['Shegaon Akola Bridge',242.93,119.2,PI/2]]){
  // Use only true mapped pavement or an adjacent walkable apron.
  destination(name,x,z,yaw,-.07);iconTypes.push(name.includes('Bridge')?'gate':'home');point(x,z,name);
 }
 const sign=group(scope,264.5,0,52.2);sign.rotation.y=PI;
 for(const s of [-1,1])box(sign,0x6a6456,s*.89,1.17,0,.13,2.32,.13);
 banner(sign,'शेगाव  ·  SHEGAON',0,2.13,.04,3.5,.55,'#214e43','#fff0c8');
 // Debug snapshot only, never used by collision or map controls.
 return {shore,roads,homes:housePositions,land,west,east};
})();

window.kh64ShegaonState=()=>({shore:kh64Shegaon.shore.map(p=>[...p]),roads:kh64Shegaon.roads.map(r=>({centerline:r.p.map(p=>[...p]),heights:[...r.h],width:r.w,bridge:r.bridge,water:[r.wetStart,r.wetEnd]})),homes:kh64Shegaon.homes.length});
