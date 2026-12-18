// Clear rain film over the actual clothes, rebuilt from sampled skeletal joints.
const kh29Coats=new WeakMap();
const kh29Film=new T.MeshStandardMaterial({color:0xd2e8e7,transparent:true,opacity:.26,roughness:.32,metalness:.025,depthWrite:false,side:T.FrontSide});
const kh29Edge=new T.LineBasicMaterial({color:0xe4f4ed,transparent:true,opacity:.48,depthWrite:false});
function kh29CoatPanel(parent,rings,divs,edge){
 const n=divs+1,g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(rings*n*3),3),ix=[];
 p.setUsage(T.DynamicDrawUsage);g.setAttribute('position',p);
 for(let i=0;i<rings-1;i++)for(let j=0;j<divs;j++){const a=i*n+j;ix.push(a,a+1,a+n,a+1,a+n+1,a+n);}g.setIndex(ix);
 const m=new T.Mesh(g,kh29Film);m.frustumCulled=false;m.renderOrder=2;parent.add(m);
 let lp;if(edge){const lg=new T.BufferGeometry();lp=new T.BufferAttribute(new Float32Array((2*(rings-1)+divs)*6),3);lp.setUsage(T.DynamicDrawUsage);lg.setAttribute('position',lp);const l=new T.LineSegments(lg,kh29Edge);l.frustumCulled=false;l.renderOrder=3;parent.add(l);}
 return {p,g,lp,rings,divs,n};
}
function kh29CoatWrite(panel,point){
 const {p,g,lp,rings,divs,n}=panel;for(let i=0;i<rings;i++)for(let j=0;j<=divs;j++){const v=point(i,j/divs);p.setXYZ(i*n+j,...v);}
 p.needsUpdate=true;g.computeVertexNormals();if(!lp)return;
 let k=0;const add=(a,b)=>{lp.setXYZ(k++,p.getX(a),p.getY(a),p.getZ(a));lp.setXYZ(k++,p.getX(b),p.getY(b),p.getZ(b));};
 for(let i=0;i<rings-1;i++){add(i*n,(i+1)*n);add(i*n+divs,(i+1)*n+divs);}for(let j=0;j<divs;j++)add(j,j+1);lp.needsUpdate=true;
}
function kh29MakeCoat(rig){
 const names=['Hips','Spine2','Neck','Head','HeadTop_End','LeftUpLeg','RightUpLeg','LeftLeg','RightLeg','LeftArm','RightArm','LeftForeArm','RightForeArm','LeftHand','RightHand'];
 const bones=Object.fromEntries(names.map(n=>[n,rig.nodes.find(b=>b.name.toLowerCase()===n.toLowerCase())]));
 if(names.some(n=>!bones[n]))return null;
 const root=new T.Group();root.name='kh29-translucent-raincoat';rig.model.add(root);
 const w={root,bones,inv:new T.Matrix4(),last:-1,v:Object.fromEntries(names.map(n=>[n,new T.Vector3()])),body:kh29CoatPanel(root,7,26,true),hood:kh29CoatPanel(root,5,24,true),left:kh29CoatPanel(root,5,10,false),right:kh29CoatPanel(root,5,10,false)};kh29Coats.set(rig,w);return w;
}
function kh29Raincoat(rig,enabled){
 let a=kh29Coats.get(rig);if(!enabled){if(a){a.root.visible=false;a.last=-1;}return;}
 if(!a)a=kh29MakeCoat(rig);if(!a)return;a.root.visible=true;
 const now=performance.now();if(now-a.last<30&&a.last>=0)return;a.last=now;
 rig.model.updateWorldMatrix(true,true);a.inv.copy(rig.model.matrixWorld).invert();const v=a.v;
 for(const n in a.bones)v[n].setFromMatrixPosition(a.bones[n].matrixWorld).applyMatrix4(a.inv);
 const l=v.LeftLeg,r=v.RightLeg,h=v.Hips,n=v.Neck,s=v.Spine2;
 const center=(p,q,t)=>p.clone().lerp(q,t);
 const knees=center(l,r,.5),thigh=center(v.LeftUpLeg,v.RightUpLeg,.5),flap=.004*Math.sin(life*4);
 const rows=[
  [knees.clone().lerp(h,.10),Math.max(.238,Math.abs(l.x-r.x)/2+.098),Math.max(.158,Math.abs(l.z-r.z)/2+.102),.26],
  [knees.clone().lerp(thigh,.37),Math.max(.225,Math.abs(l.x-r.x)*.31+.115),Math.max(.15,Math.abs(l.z-r.z)*.30+.109),.21],
  [h.clone().lerp(knees,.21),.224,.158,.15],[h.clone(),.223,.155,.13],
  [center(h,s,.74),.228,.161,.13],[center(s,n,.73),.262,.142,.16],[center(s,n,.93),.182,.117,.25]
 ];
 kh29CoatWrite(a.body,(i,f)=>{const [c,rx,rz,cut]=rows[i],ang=cut+(Math.PI*2-cut*2)*f;return [c.x+(rx+flap*(1-i/6))*Math.sin(ang),c.y,c.z+rz*Math.cos(ang)];});
 const top=v.HeadTop_End,head=v.Head,hoodRows=[[center(n,head,.55),.126,.109,1.0],[center(head,top,.12),.151,.138,1.10],[center(head,top,.55),.154,.142,1.04],[center(head,top,.94),.118,.121,.78],[top.clone().add(new T.Vector3(0,.046,0)),.038,.058,.35]];
 kh29CoatWrite(a.hood,(i,f)=>{const [c,rx,rz,cut]=hoodRows[i],ang=cut+(Math.PI*2-cut*2)*f;return [c.x+rx*Math.sin(ang),c.y,c.z-.018+rz*Math.cos(ang)];});
 for(const [side,panel] of [['Left',a.left],['Right',a.right]]){
  const sh=v[side+'Arm'],el=v[side+'ForeArm'],ha=v[side+'Hand'],rows=[center(sh,el,.04),center(sh,el,.56),el,center(el,ha,.52),center(el,ha,.90)];
  const axis=ha.clone().sub(sh).normalize(),ref=Math.abs(axis.y)>.88?new T.Vector3(0,0,1):new T.Vector3(0,1,0),iAxis=new T.Vector3().crossVectors(axis,ref).normalize(),jAxis=new T.Vector3().crossVectors(axis,iAxis);
  kh29CoatWrite(panel,(i,f)=>{const a=f*Math.PI*2,rad=[.133,.097,.084,.071,.062][i],p=rows[i];return [p.x+rad*(iAxis.x*Math.cos(a)+jAxis.x*Math.sin(a)),p.y+rad*(iAxis.y*Math.cos(a)+jAxis.y*Math.sin(a)),p.z+rad*(iAxis.z*Math.cos(a)+jAxis.z*Math.sin(a))];});
 }
}
