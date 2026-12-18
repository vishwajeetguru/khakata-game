// Original arcade Web Audio voices and a display-only third-person flash.
(()=>{
 const profiles={
  pistol:{length:.168,click:.67,body:.37,fall:15,lows:112,highs:182,rough:.19,echo:.085,hue:0xffc880,size:.90},
  rifle:{length:.211,click:.84,body:.30,fall:17,lows:92,highs:152,rough:.30,echo:.055,hue:0xffd080,size:1.03},
  katta:{length:.260,click:.47,body:.55,fall:11,lows:76,highs:133,rough:.51,echo:.071,hue:0xffb668,size:.99},
  shotgun:{length:.326,click:.43,body:.67,fall:8,lows:51,highs:107,rough:.25,echo:.13,hue:0xffb05f,size:1.27}
 };
 const slots={0:'pistol',1:'rifle',7:'katta',8:'shotgun'};
 const keyFor=id=>{const s=String(id??'');return Object.hasOwn(profiles,s)?s:slots[s];};
 const cache=new WeakMap(),voices=new Set();let shots=0,latest=null;
 function samples(ctx,key){
  let c=cache.get(ctx);if(!c){c=new Map();cache.set(ctx,c);}if(c.has(key))return c.get(key);
  const p=profiles[key],sr=ctx.sampleRate,len=Math.ceil(sr*p.length),b=ctx.createBuffer(1,len,sr),data=b.getChannelData(0);
  let seed=0x457b11+p.length*10000,low=0,mid=0,phase=0;
  const damp1=1-Math.exp(-2*Math.PI*510/sr),damp2=1-Math.exp(-2*Math.PI*2500/sr);
  for(let i=0;i<len;i++){
   const t=i/sr;seed=(Math.imul(seed,1664525)+1013904223)>>>0;const n=seed/2147483648-1;
   low+=(n-low)*damp1;mid+=(n-mid)*damp2;const top=n-mid,band=mid-low;
   phase+=2*Math.PI*(p.lows+(p.highs-p.lows)*Math.exp(-t*(key==='shotgun'?25:43)))/sr;
   const snap=p.click*(band*.63+top*.24)*Math.exp(-t*(key==='rifle'?95:69));
   const thump=p.body*(Math.sin(phase)*.73+Math.sin(phase*1.91)*.15+low*.38)*Math.exp(-t*p.fall);
   const rough=p.rough*(band*.7+low*.38)*Math.exp(-t*19)*(.54+.46*Math.cos(2*Math.PI*(key==='katta'?31:67)*t));
   const past=Math.max(0,t-(key==='shotgun'?.094:.052)),echo=p.echo*(Math.sin(phase*.85)*.18+low*.65+band*.16)*Math.min(1,past*150)*Math.exp(-past*16);
   // Two quiet, stylized action clicks on the shotgun's tail, not a recording.
   const pump=key==='shotgun'?(band*.78+top*.17)*(.22*Math.exp(-(((t-.155)/.015)**2))+.18*Math.exp(-(((t-.225)/.010)**2))):0;
   data[i]=Math.tanh((snap+thump+rough+echo+pump)*1.64)*Math.min(1,t*1650)*Math.min(1,(len-1-i)/(sr*.016));
  }
  c.set(key,b);return b;
 }
 window.kh42ShotAudio=id=>{
  const key=keyFor(id);if(!Object.hasOwn(profiles,key??''))return false;
  latest=key;shots++;
  if(villageSounds.muted||villageSounds.audible===false||document.hidden)return true;
  try{
   const ctx=villageSounds.wake(),out=villageSounds.bus;if(!ctx||!out)return true;
   if(voices.size>=5){const old=voices.values().next().value;voices.delete(old);try{old.os.stop();}catch{}}
   const os=ctx.createBufferSource(),g=ctx.createGain();g.gain.value=.40;
   os.buffer=samples(ctx,key);os.playbackRate.value=.98+(shots%5)*.012;os.connect(g).connect(out);
   const q={os,g};voices.add(q);os.onended=()=>{voices.delete(q);os.disconnect();g.disconnect();};os.start();
  }catch{}
  return true;
 };
 const art=new T.Group();art.name='kh42-tps-flash';kh28Held.add(art);art.visible=false;
 const coreMat=new T.MeshBasicMaterial({color:0xffffda,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const petalMat=new T.MeshBasicMaterial({color:0xffb271,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:T.AdditiveBlending});
 const diamond=new T.IcosahedronGeometry(1,0),core=new T.Mesh(diamond,coreMat);core.scale.set(.043,.041,.081);core.position.z=.052;art.add(core);
 for(let i=0;i<5;i++){const p=new T.Mesh(diamond,petalMat),a=i*2.399963;p.position.set(.010*Math.cos(a),.010*Math.sin(a),.059+(i%2)*.015);p.scale.set(.024,.052,.094);p.rotation.set(.53*Math.sin(a),.51*Math.cos(a),a);art.add(p);}
 const light=new T.PointLight(0xffc887,0,3.2,2);light.position.z=.08;light.castShadow=false;art.add(light);
 let fireId=null,at=-99,serial=0,painted=false,active=false;
 window.kh42ShotVisual=id=>{
  if(!Object.hasOwn(profiles,keyFor(id)??'')||!thirdPerson)return false;
  fireId=id;at=life;painted=false;serial++;return true;
 };
 window.kh42ShotFrame=()=>{
  const age=life-at,p=profiles[keyFor(fireId)],valid=!!p&&thirdPerson&&kh28Allowed()&&kh28Held.visible&&kh28Selected===fireId&&!window.kh30PhotoActive?.()&&!window.kh29LoadoutOpen?.();
  if(!valid||painted&&age>.064||age>.15){active=art.visible=false;light.intensity=0;if(!valid)painted=true;return false;}
  const tip=kh28Shapes[fireId]?.userData?.kh37Tip;if(!tip){active=art.visible=false;light.intensity=0;return false;}
  active=art.visible=painted=true;const a=Math.max(.145,1-age/.073);
  art.position.set(tip[0],tip[1],tip[2]+.01);art.rotation.z=serial*2.399963;art.scale.setScalar(p.size*(.86+.32*a));
  coreMat.opacity=.95*a;petalMat.opacity=.77*a;petalMat.color.setHex(p.hue);light.color.setHex(p.hue);light.intensity=2.6*a*p.size;
  return true;
 };
 window.kh42ShotFXState=()=>({audio:latest,shots,voices:voices.size,tpsFlash:active,slot:fireId});
})();
