// V63: Hattikhana elephant. Existing model; no additional downloads or rig.
(()=>{
 const cx=-180.1,cz=-46.1,rx=2.8,rz=1.43,stop=[1.45,3.55,Math.PI*2],wait=[8,7,3.2];
 const scale=2.72/709.0618656,base=ridgeHeight(cx,cz),ss=T.MathUtils.smoothstep;
 const path=new URL('assets/models/v62-india-elephant.glb',document.baseURI).href;
 let state='unloaded',actor=null,trunk=null,bind=null,body=null,legs=null,step=0,phase=0,target=0,rest=3.2,speed=0,mood='idle',age=0,next=0,played=false;
 let u=cx+rx,w=cz,y=base,turn=Math.PI,hold='idle';
 const proxies=[];
 function sample(t){
  const s=Math.sin(t),c=Math.cos(t),dx=-rx*s,dz=rz*c;
  return {u:cx+rx*c,w:cz+rz*s,turn:Math.atan2(-dx,-dz),rate:Math.hypot(dx,dz)};
 }
 function wrinkles(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');if(!g)return null;
  const im=g.createImageData(256,256),a=im.data,p=Math.PI*2;
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const x=i*p/256,y=j*p/256;
   const warp=Math.sin(x*4-y*3)+.45*Math.sin(x*7+y*5)+.22*Math.sin(x*11-y*13);
   const f=Math.abs(Math.sin(y*19+warp*1.75)),h=Math.abs(Math.sin(x*23+y*5+warp*1.6));
   const grain=(Math.imul(i+59,12582917)^Math.imul(j+97,2246822519))>>>24;
   const v=140-31*(1-f)**5-21*(1-h)**6+9*Math.sin(x*3+y*5)+(grain%19)-9;
   const k=(j*256+i)*4;a[k]=a[k+1]=a[k+2]=v;a[k+3]=255;
  }
  g.putImageData(im,0,0);
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(2,2);tx.anisotropy=2;return tx;
 }
 function placement(){
  const pose=sample(phase);u=pose.u;w=pose.w;turn=pose.turn;y=ridgeHeight(u,w);
  actor.position.set(u,y+.014,w);actor.rotation.y=turn;
  const c=Math.cos(turn),s=Math.sin(turn);
  for(let i=0;i<3;i++){
   const f=[-.88,-.18,.77][i],hw=[.47,.60,.56][i],hd=[.41,.57,.53][i],b=proxies[i];
   b[0]=u+s*f;b[1]=w+c*f;b[2]=Math.abs(c)*hw+Math.abs(s)*hd;b[3]=Math.abs(s)*hw+Math.abs(c)*hd;
  }
 }
 function gait(){
  const a=body.attributes.position,{pos,weight,group}=legs,amp=ss(speed,0,.55);
  const c=Math.cos(turn),s=Math.sin(turn),feet=[];
  for(let i=0;i<4;i++){
   const x=[-.27,-.27,.30,.30][i],z=[-.56,.82,-.56,.82][i],k=(step+[0,.25,.5,.75][i])%1;
   const swing=k<.28?k/.28:-1;
   const travel=(swing>=0?Math.cos(swing*Math.PI):(-1+2*(k-.28)/.72))*.142*amp;
   const lift=swing>=0?.105*amp*Math.sin(swing*Math.PI)**1.6:0;
   const ground=ridgeHeight(u+c*x+s*(z+travel),w-s*x+c*(z+travel))-y;
   feet.push([travel/scale,(lift+ground)/scale]);
  }
  for(let i=0;i<a.count;i++){
   if(!weight[i])continue;
   const j=3*i,f=feet[group[i]];a.setXYZ(i,pos[j],pos[j+1]+f[1]*weight[i],pos[j+2]+f[0]*weight[i]);
  }
  a.needsUpdate=true;
 }
 function fodder(root){
  const xyz=[],colors=[],color=new T.Color();
  for(let i=0;i<31;i++){
   const a=i*2.399963,r=.036*Math.sqrt(i),x=Math.cos(a)*r,z=Math.sin(a)*r-1.7,h=.04+(i%6)*.017;
   xyz.push(x-.018,.018,z,x+.019,.021,z+.012,x+.072*Math.cos(a+.4),h,z+.078*Math.sin(a+.4));
   color.setHex([0x698744,0x829953,0x516a32,0x9e9b58][i%4]);for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals();
  const grass=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:1}));grass.receiveShadow=true;root.add(grass);
 }
 function load(){
  state='loading';
  v9Loader.load(path,({scene:model})=>{
   try{
    const parts=[];model.traverse(o=>{if(o.isMesh)parts.push(o);});
    const candidate=parts.find(o=>o.geometry.attributes.position.count===3177);
    if(parts.length!==5||!candidate)throw new Error('Unexpected elephant geometry');
    const t=wrinkles(),skin=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:1,metalness:0,bumpMap:t,bumpScale:.009});
    const teeth=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.68});
    for(const [j,m] of parts.entries()){
     const p=m.geometry.attributes.position,a=new Float32Array(p.count*3),col=new T.Color();
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const fleck=.085*Math.sin(x*.036+z*.019)*Math.sin(y*.045-z*.024)+.062*Math.sin(x*.012-y*.009+z*.017);
      col.setHex(j===4?0xc0b699:j===2?0x2c2621:j===1?0x877b75:0x706d68);
      col.multiplyScalar(.73+.26*ss(y,12,470)+fleck);col.toArray(a,i*3);
     }
     m.geometry.setAttribute('color',new T.BufferAttribute(a,3));
     m.material=j===4?teeth:skin;m.receiveShadow=true;m.castShadow=!kh47Mobile;
    }
    trunk=candidate.geometry;const p=trunk.attributes.position,pos=p.array.slice(),weights=new Float32Array(p.count*2);
    const tw=trunk.attributes.normal;bind={pos,normal:tw.array.slice(),weights};
    for(let i=0;i<p.count;i++){
     const y=p.getY(i),z=p.getZ(i),q=T.MathUtils.clamp((395-y)/375,0,1);
     weights[2*i]=q;weights[2*i+1]=ss(-z,358,421)*(1-ss(Math.abs(p.getX(i)-4),29,67));
    }
    p.setUsage(T.DynamicDrawUsage);tw.setUsage(T.DynamicDrawUsage);candidate.frustumCulled=false;
    body=parts.find(o=>o.geometry.attributes.position.count===3850)?.geometry;
    if(!body)throw new Error('Unexpected elephant body geometry');
    const b=body.attributes.position;legs={pos:b.array.slice(),weight:new Float32Array(b.count),group:new Uint8Array(b.count)};
    for(let i=0;i<b.count;i++){
     legs.group[i]=(b.getX(i)>4?2:0)+(b.getZ(i)>0?1:0);
     legs.weight[i]=1-ss(b.getY(i),38,302);
    }
    b.setUsage(T.DynamicDrawUsage);
    actor=group(street);actor.name='Hattikhana Elephant';
    const fit=group(actor);fit.scale.setScalar(scale);fit.position.set(0,2.77616*scale,45*scale);fit.add(model);
    for(let i=0;i<3;i++){const box=[0,0,0,0];proxies.push(box);blocks.push(box);}
    placement();
    const f=sample(stop[0]),grassU=f.u-Math.sin(f.turn)*1.7,grassZ=f.w-Math.cos(f.turn)*1.7;
    const patch=group(actor.parent,grassU,ridgeHeight(grassU,grassZ)+.012,grassZ+1.7);patch.name='Hattikhana fodder';
    fodder(patch);state='ready';
   }catch(err){actor?.removeFromParent();actor=null;for(const b of proxies){const i=blocks.indexOf(b);if(i>=0)blocks.splice(i,1);}proxies.length=0;state='failed';console.warn('KHAKATA: elephant could not initialize',err);}
  },undefined,()=>{state='failed';});
 }
 function pose(t,reach,rise){
  const p=trunk.attributes.position,n=trunk.attributes.normal,{pos,normal,weights}=bind;
  const lick=reach*(.5+.5*Math.sin(t*3.7));
  for(let i=0;i<p.count;i++){
   const q=weights[2*i],m=weights[2*i+1],j=3*i;if(q===0||m===0)continue;
   const a=q*q*m,L=375*q,angle=2.55*rise*q,arcY=angle<1e-5?0:L*(1-Math.sin(angle)/angle),arcZ=angle<1e-5?0:-L*(1-Math.cos(angle))/angle;
   p.setXYZ(i,pos[j]+a*(Math.sin(t*1.46)*13+reach*34*lick+rise*5),pos[j+1]+m*arcY+a*(reach*(10+24*lick)-3),pos[j+2]+m*arcZ+a*(Math.sin(t*1.09)*14-reach*(68-39*lick)));
   const rot=m*(angle+reach*.26*q),c=Math.cos(rot),s=Math.sin(rot);
   n.setXYZ(i,normal[j],normal[j+1]*c-normal[j+2]*s,normal[j+1]*s+normal[j+2]*c);
  }
  p.needsUpdate=n.needsUpdate=true;
  return rise>.25?'trunk-up':reach>.24?'feeding':'idle';
 }
 tick(dt=>{
  const distance=flight?Math.hypot(camera.position.x-u,camera.position.y-y,camera.position.z-w):Math.hypot(x-u,z-w);
  if(!inside&&distance<68&&window.ready&&state==='unloaded')load();
  if(!actor)return;
  actor.visible=!inside&&distance<125;
  if(!actor.visible||distance>72)return;
  const d=Math.min(.08,Math.max(0,dt));age+=d;
  if(rest>0){
   rest=Math.max(0,rest-d);speed=Math.max(0,speed-d*1.15);
   if(rest===0)hold='idle';
  }else{
   const p=sample(phase),future=sample(phase+.21);
   const nearPlayer=!flight&&Math.abs((avatar?.r?.position.y??y)-y)<2.5&&
     Math.hypot(x-future.u+Math.sin(future.turn)*.95,z-future.w+Math.cos(future.turn)*.95)<1.28;
   const desired=nearPlayer?0:Math.min(.76,Math.sqrt(Math.max(.015,(stop[target]-phase)*p.rate)*1.6));
   speed+=T.MathUtils.clamp(desired-speed,-d*1.95,d*.94);
   const old=phase;phase=Math.min(stop[target],phase+speed*d/p.rate);
   step+=(phase-old)*p.rate/.91;
   if(stop[target]-phase<.00001){
    rest=wait[target];hold=['feeding','trunk-up','idle'][target];played=false;
    target=(target+1)%3;if(target===0)phase=0;
   }
  }
  placement();
  if(age<next)return;next=age+1/(kh47Mobile?13:22);gait();
  const reach=hold==='feeding'?ss(8-rest,0,1.1)*(1-ss(8-rest,6.5,8)):0;
  const rise=hold==='trunk-up'?ss(7-rest,1,2.9)*(1-ss(7-rest,4.2,6.0)):0;
  const poseMood=pose(age,reach,rise);mood=speed>.09?'walking':poseMood;
  if(rise>.85&&!played&&!flight&&distance<23&&villageSounds.audible&&!villageSounds.muted){
   played=true;const vol=.039*(1-distance/23)**1.5;
   tone(246,.28,vol,'sawtooth');tone(327,.34,vol*.68,'triangle',.095);tone(241,.25,vol*.49,'triangle',.28);
  }
 });
 window.kh62ElephantState=()=>({state,mood,x:u,z:w,speed,visible:!!actor?.visible});
})();
