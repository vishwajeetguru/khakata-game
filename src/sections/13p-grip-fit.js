// V31 game-only avatar posing and reticle picking. No real weapon simulation.
(()=>{
 const legacyBones=new Map(avatar.nodes.map(n=>[n.name,n]));let bones=legacyBones;const up=new T.Vector3(0,1,0);
 const b0=new T.Vector3(),b1=new T.Vector3(),point=new T.Vector3(),anchor=new T.Vector3(),direction=new T.Vector3(),
  right=new T.Vector3(),wish=new T.Vector3(),guide=new T.Vector3(),contact=new T.Vector3(),fit=new T.Vector3(),
  p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),oldHand=new T.Vector3();
 const worldQ=new T.Quaternion(),worldP=new T.Quaternion(),targetQ=new T.Quaternion(),parentQ=new T.Quaternion(),turnQ=new T.Quaternion(),rot=new T.Matrix4();
 const playerRay=new T.Raycaster(),mid=new T.Vector2(),snap=new Map();
 let mix=0,oldId=-1,lastPulse=-10,pulseId=-1,gripDist=0,supportDist=0;
 const arm=(map,side)=>['Arm','ForeArm','Hand'].map(n=>map.get(side+n));
 const sockets=[{strong:[0,-.047,-.028],support:[.039,-.055,.01]},{strong:[0,-.043,-.028],support:[.024,.001,.206]}];
 const longSet=new Set([1,8]);
 const sleepH=new T.MeshStandardMaterial({color:0xa96e51,roughness:.72}),sleeve=new T.MeshStandardMaterial({color:0x672c3a,roughness:.83});
 const hands=new T.Group();kh28Held.add(hands);hands.visible=false;
 function pill(x,y,z,a,b,c,m){
  const o=new T.Mesh(new T.SphereGeometry(1,10,7),m);o.position.set(x,y,z);o.scale.set(a,b,c);hands.add(o);return o;
 }
 pill(-.029,-.083,-.052,.038,.094,.043,sleepH).rotation.x=-.6;
 pill(-.035,-.159,-.075,.050,.109,.065,sleeve).rotation.x=-.65;
 for(let i=0;i<4;i++)pill(.019,-.03-i*.022,-.004,.025,.012,.035,sleepH).rotation.y=-.29;
 pill(-.026,-.027,.020,.015,.022,.044,sleepH).rotation.y=-.30;
 const supportArt=pill(.045,-.045,.033,.039,.064,.045,sleepH);supportArt.rotation.z=.30;
 const armArt=pill(.085,-.150,-.045,.037,.118,.045,sleeve);armArt.rotation.set(-.58,0,-.32);
 const supportFingers=[];
 for(let i=0;i<4;i++){const o=pill(.031,-.018-i*.017,.074,.028,.010,.013,sleepH);o.rotation.y=.25;supportFingers.push(o);}
 function liftJoint(b,end,t){
  b.getWorldPosition(p0);end.getWorldPosition(p1);p1.sub(p0);p2.copy(t).sub(p0);
  if(p1.lengthSq()<1e-9||p2.lengthSq()<1e-9||!b.parent)return;
  turnQ.setFromUnitVectors(p1.normalize(),p2.normalize());b.parent.getWorldQuaternion(parentQ);
  b.quaternion.premultiply(parentQ.clone().invert().multiply(turnQ).multiply(parentQ));
  b.updateWorldMatrix(false,true);
 }
 function solve(chain,t){
  const [a,b,c]=chain;if(!a||!b||!c)return;
  for(let i=0;i<5;i++){liftJoint(b,c,t);liftJoint(a,c,t);}
 }
 function wrist(chain,goalDir,side,w){
  const [a,b,c]=chain;if(!b||!c)return;
  b.getWorldPosition(p0);c.getWorldPosition(p1);const y=p1.sub(p0).normalize();
  y.lerp(goalDir,.42).normalize();const z=new T.Vector3().crossVectors(y,up).normalize().multiplyScalar(side);
  if(z.lengthSq()<1e-7)return;const x=new T.Vector3().crossVectors(y,z).normalize();
  worldP.setFromRotationMatrix(rot.makeBasis(x,y,z));c.parent.getWorldQuaternion(parentQ);
  worldP.premultiply(parentQ.invert());c.quaternion.slerp(worldP,w);c.updateWorldMatrix(false,true);
 }
 function fingers(side,on){
  for(const d of ['Index','Middle','Ring','Pinky','Thumb'])for(let i=1;i<=3;i++){
   const n=bones.get(side+'Hand'+d+i);if(!n)continue;
   if(!on){if(snap.has(n)){n.quaternion.copy(snap.get(n));snap.delete(n);}continue;}
   if(!snap.has(n))snap.set(n,n.quaternion.clone());
   // Local visual curl of the existing character skeleton, independent of item mechanics.
   const bend=d==='Thumb'?.28:d==='Index'?.24:i===1?.61:.42;
   n.quaternion.copy(snap.get(n)).multiply(turnQ.setFromAxisAngle(axisZ,(side==='Right'?1:-1)*bend*Math.min(1,mix+.40)));
  }
 }
 const axisZ=new T.Vector3(0,0,1);
 window.kh31AimWalk=()=>kh28Allowed()&&kh28Selected!==null&&kh28ActiveAim();
 window.kh31UsePulse=id=>{pulseId=id;lastPulse=life;};
 window.kh31GripState=()=>({mix,gripDist,supportDist});
 window.kh31Grip=(aim,off,dt)=>{
  const id=kh28Selected;
  const activeBones=kh43Player.bones()||legacyBones;
  if(activeBones!==bones){fingers('Right',false);fingers('Left',false);bones=activeBones;}
  const left=arm(bones,'Left'),rightArm=arm(bones,'Right');
  if(off||!(id===0||longSet.has(id)||window.kh41CombatConfig?.(id))){
   mix=0;oldId=-1;hands.visible=false;fingers('Right',false);fingers('Left',false);return false;
  }
  const d=Math.max(.001,Math.min(.07,dt||.016));if(oldId!==id){mix=0;oldId=id;}
  mix+=(Number(aim)-mix)*(1-Math.exp(-d*15));
  const age=life-lastPulse,recoil=id===pulseId&&age>=0&&age<.20?Math.sin(PI*age/.20):0;
  kh28Held.visible=true;kh28Shapes.forEach((m,i)=>{m.visible=i===id;});
  const useRig=thirdPerson&&avatar.r.visible&&rightArm.every(Boolean)&&left.every(Boolean);
  hands.visible=!useRig;supportArt.visible=!useRig&&(longSet.has(id)||mix>.035);armArt.visible=supportArt.visible;for(const o of supportFingers)o.visible=supportArt.visible;
  camera.getWorldDirection(guide).normalize();
  if(!useRig){
   fingers('Right',false);fingers('Left',false);
   right.set(1,0,0).applyQuaternion(camera.quaternion);up.set(0,1,0).applyQuaternion(camera.quaternion);
   const step=Math.min(.024,Math.abs(kh26Locomotion?.speed||0)*.005);
   kh28Held.position.copy(camera.position).addScaledVector(guide,.49+.12*mix-recoil*.023)
    .addScaledVector(right,.245*(1-mix)+Math.sin(life*7)*step*(1-mix))
    .addScaledVector(up,-.28+.167*mix+Math.sin(life*4.3)*(.004+(1-mix)*step*.7));
   kh28Held.quaternion.copy(camera.quaternion).multiply(kh28HalfTurn);
   kh28Held.rotateY(-.10*(1-mix));
   kh28Held.rotateZ(.045*(1-mix));kh28Held.rotateX(recoil*.10+.12*(1-mix));

   return true;
  }
  up.set(0,1,0);
  const directionForward=direction.set(-Math.sin(yaw),0,-Math.cos(yaw)),bodyFwd=b0.set(0,0,1).applyQuaternion(avatar.r.quaternion);
  directionForward.lerp(bodyFwd,1-mix).normalize();
  right.crossVectors(up,directionForward).normalize();
  avatar.r.updateWorldMatrix(true,true);
  rightArm[0].getWorldPosition(anchor);
  anchor.addScaledVector(directionForward,.15+.18*mix-.041*recoil).addScaledVector(right,.026+.079*mix);
  anchor.y-=.33-.24*mix-.15*clamp(pitch,-.62,.66)*mix;
  targetQ.setFromAxisAngle(up,avatar.r.rotation.y);
  targetQ.multiply(worldP.setFromAxisAngle(new T.Vector3(1,0,0),.99));
  const visual=window.kh37AimVisualTarget?.();point.copy(visual||camera.position);if(!visual)point.addScaledVector(guide,12);
  wish.copy(point).sub(anchor).normalize();wish.y=clamp(wish.y,-.73,.69);wish.normalize();
  b1.crossVectors(up,wish).normalize();if(b1.lengthSq()<1e-6)b1.copy(right);
  contact.crossVectors(wish,b1).normalize();
  worldQ.setFromRotationMatrix(rot.makeBasis(b1,contact,wish));targetQ.slerp(worldQ,mix);
  targetQ.multiply(worldP.setFromAxisAngle(new T.Vector3(1,0,0),-.10*recoil));
  kh28Held.quaternion.copy(targetQ);
  const s=sockets[longSet.has(id)?1:0],palm=.064;
  direction.set(0,.23,.97).normalize().applyQuaternion(targetQ);
  oldHand.copy(anchor).addScaledVector(direction,-palm);solve(rightArm,oldHand);
  wrist(rightArm,direction,1,.62+.25*mix);rightArm[2].getWorldPosition(fit);
  kh28Held.position.copy(fit).addScaledVector(direction,palm).sub(contact.fromArray(s.strong).applyQuaternion(targetQ));
  gripDist=fit.distanceTo(oldHand);
  if(longSet.has(id)||mix>.19){
   contact.fromArray(s.support).applyQuaternion(targetQ).add(kh28Held.position);
   const leftDir=new T.Vector3(-.18,.18,.94).normalize().applyQuaternion(targetQ);
   contact.addScaledVector(leftDir,-.063);
   left[2].getWorldPosition(oldHand);contact.lerp(oldHand,1-Math.max(mix,longSet.has(id)?.64:0));solve(left,contact);
   wrist(left,leftDir,-1,.65+.19*mix);left[2].getWorldPosition(fit);supportDist=contact.distanceTo(fit);
  }else supportDist=0;
  fingers('Right',true);fingers('Left',longSet.has(id)||mix>.19);
  avatar.r.updateWorldMatrix(true,true);kh43Player.anchor(kh28Held);return true;
 };
 // The UI reticle uses the same center ray as hit selection. Vertical game
 // target capsules keep hits consistent across different animated poses.
 window.kh31ReticleTarget=(ray,origin,targets,item)=>{
  const low=new T.Vector3(),high=new T.Vector3(),onRay=new T.Vector3(),onAxis=new T.Vector3();
  let found=null,best=Infinity;
  for(const {q,p} of targets){
   if(Math.hypot(p.x-x,p.z-z)>item.r)continue;
   const base=p.y-q.h,melee=kh28Selected===2||kh28Selected===3,r=q.human?(melee?.61:.39):q.r+(melee?.36:0);
   low.set(p.x,base+(q.human?.30:.14),p.z);high.set(p.x,base+(q.human?1.47:q.h+.13),p.z);
   if(q.kh38Seat)window.kh38SeatedAxis?.(q,low,high);
   const sep=ray.distanceSqToSegment(low,high,onRay,onAxis),along=b0.copy(onRay).sub(ray.origin).dot(ray.direction);
   if(sep>r*r||along<.08||along>=best)continue;
   if(!(q.kh38Seat?window.kh38SeatCover?.(q,ray.origin,onAxis)&&window.kh38SeatCover?.(q,origin,onAxis):kh28Cover(ray.origin,onAxis)&&kh28Cover(origin,onAxis)))continue;
   found={q,p:onAxis.clone()};best=along;
  }
  return found;
 };
})();
