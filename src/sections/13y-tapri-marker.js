// Both tapris mark the actual interaction point, not the middle of the road.
const kh39TapriMarkers=kh33PaanShops.map(({u,v,shop})=>{
 const beacon=kh40WorldBeacon('Paan Tapri',.63,2.46);
 beacon.root.position.set(u,groundFor(u,v)+.035,v);
 beacon.root.visible=false;
 street.add(beacon.root);
 return {beacon,u,v,shop};
});
tick(()=>{
 const near=kh32SupplyNear();
 for(const {beacon,u,v,shop} of kh39TapriMarkers){
  beacon.root.visible=kh40BeaconVisible(u,v,37);
  if(beacon.root.visible)beacon.paint(life,near?.shop===shop);
 }
});
