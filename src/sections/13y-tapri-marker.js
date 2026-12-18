// A matching world-space interaction marker at each real Paan Tapri approach.
const kh39TapriRingGeo=new T.RingGeometry(.42,.46,40);
const kh39TapriDiamondGeo=new T.OctahedronGeometry(.135);
const kh39TapriDiamondMat=new T.MeshBasicMaterial({color:0xffd381});
const kh39TapriMarkers=kh33PaanShops.map(({u,v})=>{
 const marker=new T.Group();
 marker.name='Paan Tapri · Interaction marker';
 const ring=new T.Mesh(kh39TapriRingGeo,new T.MeshBasicMaterial({color:0xffcf77,transparent:true,opacity:.64,side:T.DoubleSide,depthWrite:false}));
 const diamond=new T.Mesh(kh39TapriDiamondGeo,kh39TapriDiamondMat);
 ring.rotation.x=-Math.PI/2;
 marker.position.set(u,groundFor(u,v)+.055,v);
 diamond.position.y=2.12;
 marker.add(ring,diamond);
 marker.visible=false;
 street.add(marker);
 return {marker,ring,diamond,u,v};
});
tick(()=>{
 for(const {marker,ring,diamond,u,v} of kh39TapriMarkers){
  const d=(x-u)*(x-u)+(z-v)*(z-v);
  marker.visible=!flight&&!inside&&!v18PhotoOn&&!document.body.classList.contains('clean')&&d<37*37;
  if(!marker.visible)continue;
  const pulse=Math.sin(life*3.1);
  ring.material.opacity=.60+.19*pulse;
  diamond.position.y=2.12+.09*pulse;
  diamond.rotation.y=life*1.45;
 }
});
