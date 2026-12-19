// V62: a resident elephant off the Mahadev road. Load its mesh only near the summit.
(()=>{
 const u=-161.55,w=-77.10,heading=.42,scale=2.72/709.0618656,base=ridgeHeight(u,w);
 let state='unloaded',actor=null,trunk=null,bind=null,next=0,age=0,beat=-1,mood='idle';
 const path=new URL('assets/models/v62-india-elephant.glb',document.baseURI).href, ss=T.MathUtils.smoothstep;
 function wrinkles(){
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');if(!g)return null;
  const im=g.createImageData(256,256),a=im.data,p=Math.PI*2;
  for(let j=0;j<256;j++)for(let i=0;i<256;i++){
   const x=i*p/256,y=j*p/256,warp=.9*Math.sin(x*3+y*2)+.7*Math.sin(x*5-y*3);
   const f=Math.abs(Math.sin(y*14+warp)),h=Math.abs(Math.sin(x*19+y*9+warp*1.3));
   const grain=(Math.imul(i+59,12582917)^Math.imul(j+97,2246822519))>>>24;
   const v=129-29*(1-f)**4-13*(1-h)**6+11*Math.sin(x*7+y*6)+(grain%15)-7;
   const k=(j*256+i)*4;a[k]=a[k+1]=a[k+2]=v;a[k+3]=255;
  }
  g.putImageData(im,0,0);
  const tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(3,3);tx.anisotropy=2;return tx;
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
    const t=wrinkles(),skin=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.94,bumpMap:t,bumpScale:.014});
    const teeth=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.68});
    for(const [j,m] of parts.entries()){
     const p=m.geometry.attributes.position,a=new Float32Array(p.count*3),col=new T.Color();
     for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const fleck=.045*Math.sin(x*.057+z*.02)*Math.sin(y*.062-z*.02)+.038*Math.sin(x*.022-y*.01+z*.019);
      col.setHex(j===4?0xc0b699:j===2?0x2c2621:j===1?0x8b7e78:0x77746e);
      col.multiplyScalar(.82+.17*ss(y,12,420)+fleck);col.toArray(a,i*3);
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
    actor=group(street,u,base+.011,w);actor.rotation.y=heading;actor.name='Mahadev Temple Elephant';
    const fit=group(actor);fit.scale.setScalar(scale);fit.position.set(0,2.77616*scale,45*scale);fit.add(model);
    fodder(actor);block(u+.19,w+.24,1.76,2.58);state='ready';
   }catch(err){actor?.removeFromParent();actor=null;state='failed';console.warn('KHAKATA: elephant could not initialize',err);}
  },undefined,()=>{state='failed';});
 }
 function pose(t){
  const p=trunk.attributes.position,n=trunk.attributes.normal,{pos,normal,weights}=bind;
  const cycle=t%31,reach=ss(cycle,5.4,8.4)*(1-ss(cycle,11.7,14.8));
  const rise=ss(cycle,21.1,22.9)*(1-ss(cycle,24.5,27.1)),lick=reach*(.5+.5*Math.sin(t*3.7));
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
  const distance=flight?Math.hypot(camera.position.x-u,camera.position.y-base,camera.position.z-w):Math.hypot(x-u,z-w);
  if(!inside&&distance<68&&window.ready&&state==='unloaded')load();
  if(!actor)return;
  actor.visible=!inside&&distance<125;
  if(!actor.visible||distance>72)return;
  age+=Math.min(.08,Math.max(0,dt));
  if(age<next)return;
  next=age+1/(kh47Mobile?12:20);mood=pose(age);
  const cycle=age%31,count=Math.floor(age/31);
  if(cycle>22.85&&cycle<23.8&&count!==beat&&distance<23&&!flight&&villageSounds.audible&&!villageSounds.muted){
   beat=count;const vol=.039*(1-distance/23)**1.5;
   tone(246,.28,vol,'sawtooth');tone(327,.34,vol*.68,'triangle',.095);tone(241,.25,vol*.49,'triangle',.28);
  }
 });
 window.kh62ElephantState=()=>({state,mood,x:u,z:w,visible:!!actor?.visible});
})();
