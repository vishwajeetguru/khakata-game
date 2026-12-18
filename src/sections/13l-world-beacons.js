// One world-space interaction beacon for shops and the classroom pickup.
const kh40BeaconAssets=(()=>{
 function texture(w,h,paint){
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
  paint(canvas.getContext('2d'),w,h);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;return map;
 }
 function disk(glow){
  return texture(128,128,(ctx,w)=>{
   const g=ctx.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);
   const stops=glow?[[0,'rgba(255,212,40,.12)'],[.50,'rgba(255,208,31,.15)'],[.66,'rgba(255,204,24,.42)'],[.728,'#ffef6a'],[.75,'#fffcc7'],[.775,'#fff48c'],[.81,'rgba(255,225,54,.74)'],[.87,'rgba(255,205,30,.33)'],[1,'rgba(255,200,20,0)']]:
    [[0,'rgba(255,214,46,0)'],[.62,'rgba(255,214,46,0)'],[.70,'rgba(255,206,27,.35)'],[.755,'#fffcc4'],[.805,'#fff07e'],[.86,'rgba(255,215,40,.24)'],[1,'rgba(255,207,25,0)']];
   for(const [x,c] of stops)g.addColorStop(x,c);
   ctx.fillStyle=g;ctx.fillRect(0,0,w,w);
  });
 }
 const curtain=texture(16,128,(ctx,w,h)=>{
  const g=ctx.createLinearGradient(0,0,0,h);
  for(const [f,a] of [[0,.26],[.08,.12],[.35,.08],[.68,.16],[.90,.36],[1,.50]])g.addColorStop(f,'rgba(255,216,40,'+a+')');
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 });
 return {floor:disk(true),crown:disk(false),curtain,plane:new T.PlaneGeometry(2,2),cylinder:new T.CylinderGeometry(.95,1,1,32,1,true)};
})();
function kh40WorldBeacon(label,radius,height){
 const {floor,crown,curtain,plane,cylinder}=kh40BeaconAssets;
 const root=new T.Group();root.name=label+' · Yellow beacon';
 const art=(geometry,map,order,side=T.DoubleSide)=>{
  const o=new T.Mesh(geometry,new T.MeshBasicMaterial({map,side,transparent:true,depthWrite:false,toneMapped:false}));
  o.renderOrder=order;root.add(o);return o;
 };
 const ring=art(plane,floor,6);ring.rotation.x=-Math.PI/2;ring.scale.setScalar(radius/.75);
 const tube=art(cylinder,curtain,5,T.FrontSide);tube.position.y=height*.5;tube.scale.set(radius,height,radius);
 const top=art(plane,crown,6);top.rotation.x=-Math.PI/2;top.scale.setScalar(radius*1.00/.77);top.position.y=height;
 function paint(time,near){
  const p=.5+.5*Math.sin(time*2.8);
  ring.material.opacity=.82+.15*p;
  tube.material.opacity=(near?.92:.75)*(.85+.15*p);
  top.material.opacity=.70+.23*p;top.position.y=height+.025*Math.sin(time*2.8);
  tube.scale.y=top.position.y;tube.position.y=top.position.y*.5;
 }
 return {root,ring,tube,top,paint};
}
function kh40BeaconVisible(u,v,range){
 return !flight&&!inside&&!v18PhotoOn&&!document.body.classList.contains('clean')&&
  (x-u)**2+(z-v)**2<range**2;
}
