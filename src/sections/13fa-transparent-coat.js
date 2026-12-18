// Clear rain film over the actual clothes, rebuilt from sampled skeletal joints.
const kh29Coats=new WeakMap();
const kh29Film=new T.MeshStandardMaterial({color:0xd2e8e7,transparent:true,opacity:.26,roughness:.32,metalness:.025,depthWrite:false,side:T.FrontSide});
const kh29Edge=new T.LineBasicMaterial({color:0xe4f4ed,transparent:true,opacity:.32,depthWrite:false});
function kh29CoatPanel(parent,rings,divs,edge){
 const n=divs+1,g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(rings*n*3),3),ix=[];
 p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);
 for(let i=0;i<rings-1;i++)for(let j=0;j<divs;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n);}g.setIndex(ix);
 const m=new T.Mesh(g,kh29Film);m.frustumCulled=false;m.renderOrder=2;parent.add(m);
 let lp;if(edge){const lg=new T.BufferGeometry();lp=new T.BufferAttribute(new Float32Array((edge==='hem'?divs:2*(rings-1)+divs)*6),3);lp.setUsage(T.DynamicDrawUsage);lg.setAttribute('position',lp);const l=new T.LineSegments(lg,kh29Edge);l.frustumCulled=false;l.renderOrder=3;parent.add(l);}
 return {p,g,lp,rings,divs,n,edge};
}
function kh29CoatWrite(panel,point){
 const {p,g,lp,rings,divs,n}=panel;for(let i=0;i<rings;i++)for(let j=0;j<=divs;j++){const v=point(i,j/divs);p.setXYZ(i*n+j,...v);}
 p.needsUpdate=true;g.computeVertexNormals();if(!lp)return;
 let k=0;const add=(a,b)=>{lp.setXYZ(k++,p.getX(a),p.getY(a),p.getZ(a));lp.setXYZ(k++,p.getX(b),p.getY(b),p.getZ(b));};
 if(panel.edge!=='hem')for(let i=0;i<rings-1;i++){add(i*n,(i+1)*n);add(i*n+divs,(i+1)*n+divs);}for(let j=0;j<divs;j++)add(j,j+1);lp.needsUpdate=true;
}
function kh29MakeCoat(rig){
 const names=['Hips','Spine2','Neck','Head','HeadTop_End','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'];
 const bones=Object.fromEntries(names.map(n=>[n,rig.nodes.find(b=>b.name.toLowerCase()===n.toLowerCase())]));
 if(names.some(n=>!bones[n]))return null;
 const root=new T.Group();root.name='kh29-translucent-raincoat';rig.model.add(root);
 const w={root,bones,inv:new T.Matrix4(),last:-1,v:Object.fromEntries(names.map(n=>[n,new T.Vector3()])),body:kh29CoatPanel(root,9,36,'hem'),hood:kh29CoatPanel(root,6,36,true),left:kh29CoatPanel(root,6,16,false),right:kh29CoatPanel(root,6,16,false)};kh29Coats.set(rig,w);return w;
}
function kh29Raincoat(rig,enabled){
 let a=kh29Coats.get(rig);if(!enabled){if(a){a.root.visible=false;a.last=-1;}return;}
 if(!a)a=kh29MakeCoat(rig);if(!a)return;a.root.visible=true;
 
 rig.model.updateWorldMatrix(true,true);a.inv.copy(rig.model.matrixWorld).invert();const v=a.v;
 for(const n in a.bones)v[n].setFromMatrixPosition(a.bones[n].matrixWorld).applyMatrix4(a.inv);
 const l=v.LeftLeg,r=v.RightLeg,h=v.Hips,n=v.Neck,s=v.Spine2;
 const center=(p,q,t)=>p.clone().lerp(q,t), knees=center(l,r,.5),thigh=center(v.LeftUpLeg,v.RightUpLeg,.5);
 const shL=v.LeftArm,shR=v.RightArm,shoulders=center(shL,shR,.5),top=v.HeadTop_End,head=v.Head;
 const pack=window.kh31BackpackBounds?.(rig), wave=.003*Math.sin(life*3.8);
 const rows=[
  [center(knees,h,.10),Math.max(.286,Math.abs(l.x-r.x)/2+.14),Math.max(.226,(Math.max(l.z,r.z)-knees.z)+.142),Math.max(.204,(knees.z-Math.min(l.z,r.z))+.122)],
  [center(knees,thigh,.38),Math.max(.280,Math.abs(l.x-r.x)*.31+.177),.233+Math.abs(l.z-r.z)*.14,.210+Math.abs(l.z-r.z)*.15],
  [center(h,knees,.22),.267,.250,.199],
  [h.clone(),.262,.250,.191],
  [center(h,s,.75),.268,.253,.184],
  [center(s,shoulders,.42),.282,.255,.184],
  [center(s,shoulders,.86),.324,.249,.179],
  [center(shoulders,n,.44),.253,.204,.156],
  [n.clone().add(new T.Vector3(0,-.012,0)),.132,.109,.110]
 ];
 const signedPow=(x,p)=>Math.sign(x)*Math.pow(Math.abs(x),p),shape=(c,rx,fwd,back,ang,amount=0)=>{
  const co=Math.cos(ang),si=Math.sin(ang),px=c.x+(rx+amount)*signedPow(si,.62);
  return [px,c.y,c.z+(co>=0?fwd:back)*signedPow(co,.56)];
 };
 kh29CoatWrite(a.body,(i,f)=>{
  const [c,rx,fwd,back]=rows[i],ang=f*Math.PI*2,co=Math.cos(ang),q=shape(c,rx,fwd,back,ang,wave*(1-i/8));
  if(pack&&co<0){
   const widthFade=1-T.MathUtils.smoothstep(Math.max(pack.min.x-q[0],q[0]-pack.max.x),0,.14);
   const vGap=Math.max(pack.min.y-c.y,c.y-pack.max.y);
   const heightFade=1-T.MathUtils.smoothstep(vGap,.03,.175);
   const rearFade=T.MathUtils.smoothstep(-co,.12,.48);
   q[2]=T.MathUtils.lerp(q[2],Math.min(q[2],pack.min.z-.035),widthFade*heightFade*rearFade);
  }
  return q;
 });
 const hoodRows=[rows.at(-1),[center(n,head,.54),.134,.121,.128],[center(head,top,.12),.149,.155,.134],[center(head,top,.52),.158,.158,.144],[center(head,top,.89),.125,.146,.123],[top.clone().add(new T.Vector3(0,.051,0)),.024,.047,.047]];
 const aperture=[0,.72,1.07,1.06,.68,.15];
 kh29CoatWrite(a.hood,(i,f)=>{
  if(i===0){const p=a.body.p,k=(a.body.rings-1)*a.body.n+Math.round(f*a.body.divs);return [p.getX(k),p.getY(k),p.getZ(k)];}
  const [c,rx,front,back]=hoodRows[i],cut=aperture[i];return shape(c,rx,front,back,cut+(Math.PI*2-cut*2)*f);
 });
 for(const [side,panel] of [['Left',a.left],['Right',a.right]]){
  const sh=v[side+'Arm'],el=v[side+'ForeArm'],ha=v[side+'Hand'];
  const centers=[center(sh,shoulders,.44),center(sh,el,.12),center(sh,el,.54),el,center(el,ha,.50),center(el,ha,.93)];
  const up=el.clone().sub(sh).normalize(),low=ha.clone().sub(el).normalize();
  const anchor=new T.Vector3(0,0,1),uBasis=new T.Vector3().crossVectors(up,anchor);
  if(uBasis.lengthSq()<.09)uBasis.crossVectors(up,new T.Vector3(0,1,0));uBasis.normalize();
  kh29CoatWrite(panel,(i,f)=>{
   const bend=[0,0,.1,.58,1,1][i],axis=up.clone().lerp(low,bend).normalize();
   const basis=uBasis.clone().addScaledVector(axis,-uBasis.dot(axis));
   if(basis.lengthSq()<.02)basis.crossVectors(axis,new T.Vector3(0,1,0));if(basis.lengthSq()<.02)basis.crossVectors(axis,anchor);basis.normalize();
   const jAxis=new T.Vector3().crossVectors(axis,basis),c=centers[i],ang=f*Math.PI*2,rad=[.154,.165,.140,.112,.091,.074][i];
   return c.clone().addScaledVector(basis,rad*Math.cos(ang)).addScaledVector(jAxis,rad*Math.sin(ang)).toArray();
  });
 }
}
