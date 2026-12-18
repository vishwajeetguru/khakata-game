/* Khakata public playtest: original procedural meshes. World logic stays in game.js. */
(() => {
  const T=THREE,A=window.KHAssets;
  const box=(w,h,d,x=0,y=0,z=0)=>new T.BoxGeometry(w,h,d).translate(x,y,z);
  const ball=(w,h,d,x=0,y=0,z=0)=>new T.SphereGeometry(1,9,6).scale(w,h,d).translate(x,y,z);
  const cyl=(rt,rb,h,x=0,y=0,z=0)=>new T.CylinderGeometry(rt,rb,h,12).translate(x,y,z);
  const tire=(r,w)=>new T.CylinderGeometry(r,r,w,14).rotateZ(Math.PI/2);
  const b64=a=>{const bytes=new Uint8Array(a.buffer);let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(s);};
  function joined(parts){
    const p=[],n=[],uv=[],i=[],c=[];
    for(const [g,color=0xffffff] of parts){const base=p.length/3, a=g.attributes.position,b=g.attributes.normal,u=g.attributes.uv;
      for(let j=0;j<a.count;j++){p.push(a.getX(j),a.getY(j),a.getZ(j));n.push(b.getX(j),b.getY(j),b.getZ(j));uv.push(u?.getX(j)||0,u?.getY(j)||0);c.push(color>>16&255,color>>8&255,color&255);}
      for(let j=0;j<(g.index?.count??a.count);j++)i.push(base+(g.index?.getX(j)??j));g.dispose();
    }return {p,n,uv,i,c};
  }
  const quant=(a,k,Type)=>Type.from(a,x=>Math.round(x*k));
  function packed(parts){const {p,n,i,c}=joined(parts);return [b64(quant(p,1000,Int16Array)),b64(quant(n,127,Int8Array)),b64(Uint8Array.from(c)),b64(Uint16Array.from(i)),p.length/3,i.length/3];}
  const plain=(col)=>{let c=document.createElement('canvas');c.width=c.height=4;let g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,4,4);return c.toDataURL();};
  const orm=plain('#e8db1f'),normal=plain('#8080ff');
  function obj(parts,{name='',mat=0,size=[1,1,1],color='#b58c64',float=false,statue=false}={}){
    const {p,n,uv,i,c}=joined(parts);
    return {name,mat,size,p:b64(Float32Array.from(p)),n:b64(float?Float32Array.from(n):quant(n,32767,Int16Array)),uv:b64(float||statue?Float32Array.from(uv):quant(uv,65535,Uint16Array)),i:b64(Uint16Array.from(i)),large:false,c:b64(Uint8Array.from(c)),color:plain(color),orm,normal};
  }
  function person(coat=0xaf6948,skirt=false){
    return [[ball(.13,.17,.116,0,1.57,.024),0xb97d52],[ball(.135,.104,.122,0,1.667,.005),0x282725],[box(.39,.49,.22,0,1.16,0),coat],
      [ball(.078,.33,.074,-.244,1.10,0),coat],[ball(.078,.33,.074,.244,1.10,0),coat],
      ...(skirt?[[cyl(.175,.245,.73,0,.54,0),coat]]:[[-.105,.105].map(x=>[box(.15,.78,.17,x,.47,0),0x495159])].flat()),
      ...[-.1,.1].map(x=>[box(.16,.10,.24,x,.057,.044),0x2b2726])];
  }
  for(let i=1;i<=50;i++)A['city-npcs/npcs-'+String(i).padStart(2,'0')]=packed(person([0x9d554e,0x597b91,0x689178,0xb98340,0x695d8a,0xd2baa2][i%6],i%3===0));
  for(const [i,k] of ['indian-old-man-in-dhoti','indian-old-woman-in-sari','indian-sadhu-holy-man','indian-street-food-cart','indian-tea-seller','indian-tea-stall','indian-village-woman','indian-yogi-meditating','realistic-young-indian-man','realistic-young-indian-woman'].entries()){
    const stall=k.endsWith('stall')||k.endsWith('cart');
    const parts=stall?[[box(1.55,.55,.92,0,.6,0)],[box(1.83,.14,1.19,0,1.95,0)],...[[-.7,-.43],[-.7,.43],[.7,-.43],[.7,.43]].map(([x,z])=>[box(.05,1.39,.05,x,1.18,z)]),...[-.8,.8].map(x=>[tire(.25,.10).translate(x,.25,0)])]:person(0xc09161,i%2===1);
    A['village-npcs/'+k]=obj(parts,{size:stall?[1.9,2,1.2]:[.62,1.76,.35],color:['#b79665','#a34f57','#c6823e','#9d7147','#788665'][i%5]});
  }
  for(const k of ['ambedkar','shivaji'])A['landmarks/'+k]=obj(person(0x8d713c),{statue:true});
  function car(w,h,l,col,type='sedan'){
    const b=[[box(w*.95,h*.39,l*.94,0,h*.38,0),col],[box(w*.98,h*.135,l*.95,0,h*.25,0),0x33373a],[box(w*.95,h*.11,l*.1,0,h*.28,-l*.45),0xb8b9b3],[box(w*.95,h*.11,l*.1,0,h*.28,l*.45),0xb8b9b3]];
    let glass;
    if(type==='truck'){
      b.push([box(w*.94,h*.67,l*.53,0,h*.62,-l*.19),0xb2ad92],[box(w*.83,h*.61,l*.30,0,h*.67,l*.332),col]);
      glass=[[box(w*.71,h*.24,.025,0,h*.77,l*.483),0x738e97]];
    }else{
      b.push([box(w*.81,h*.1,l*.51,0,h*.955,-l*.045),col],[box(w*.86,h*.085,l*.59,0,h*.61,-l*.045),col]);
      for(let x of [-1,1])for(let z of [-1,1])b.push([box(w*.035,h*.3,.08,x*w*.393,h*.78,z*l*.24-l*.045),col]);
      glass=[[box(w*.79,h*.27,l*.51,0,h*.78,-l*.045),0x799bb0]];
    }
    for(let s of [-1,1]){
      b.push([box(w*.19,h*.09,.033,s*w*.32,h*.465,-l*.48),0xc0422d],[box(w*.18,h*.10,.034,s*w*.32,h*.47,l*.48),0xf3db9c]);
    }
    const r=Math.min(.51,h*.221),wg=packed([[tire(r,.24),0x262728],[tire(r*.52,.258),0x909690]]);
    const wheels=[-1,1].flatMap(s=>[-.312,.312].map(z=>({p:[s*w*.43,r,l*z],r,g:wg})));
    return {body:{body:packed(b),glass:packed(glass)},wheels,size:[w,h,l]};
  }
  const palette=[0x864935,0x416573,0xb9a875,0x577560,0x8f9099,0x56566c];
  for(let i=1;i<=23;i++){
    const large=i>=17,long=i>=20, hatch=i%4===0;
    const d=car(large?2.38:1.77,large?2.76:hatch?1.62:1.49,long?8.9:large?6.35:hatch?3.65:4.34,palette[i%palette.length],large?'truck':'sedan');
    A['city-vehicles/vehicles-'+String(i).padStart(2,'0')]={...d,name:large?'Freight truck':hatch?'City hatchback':'Vidarbha sedan',id:i,large,long,seat:[.32,large?1.33:.68,large?1.8:.31]};
  }
  const taxi=car(1.77,1.51,4.22,0xd3a742);A['vehicles/akolaModels-taxi']=taxi.body;
  const busParts=[[box(2.51,.83,7.82,0,.86,0),0xb23727],[box(2.49,.30,7.82,0,2.65,0),0xf1d6a6],[box(2.48,.22,7.8,0,1.46,0),0xd8ad70]];
  for(let s of [-1,1])for(let z of [-2.56,2.57])busParts.push([tire(.44,.25).translate(s*1.12,.44,z),0x252825]);
  const panes=[[box(2.38,.87,7.58,0,2.05,0),0x7195a7]];
  for(let s of [-1,1])for(let z=-3.3;z<3.7;z+=1.1)busParts.push([box(.09,.98,.09,s*1.21,2.00,z),0xe0cc9b]);
  const bus={body:packed(busParts),glass:packed(panes)};
  // Use the game's original lightweight bus adapter to preserve boarding and routes.
  A['vehicles/bus']=[...busParts.map(([g,c],i)=>obj([[g]],{name:String(i<3?[8,12,9][i]:(i<7?1:12))})),obj([[box(.12,1.1,.68,-1.26,1.56,3.16)]],{name:'18'}),...panes.map(([g])=>obj([[g]],{name:'20'}))];
  function twoWheeler(scooter=false){
    const r=scooter?.29:.36,z=scooter?.70:.59;
    return [obj([[box(scooter?.35:.105,scooter?.30:.16,scooter?1.52:1.1,0,r+.28,0)],[box(scooter?.27:.16,.37,.23,0,r+.55,z*.74)],[box(.22,.077,.43,0,r+.50,-z*.38)]],{name:'0'}),
       obj([-z,z].map(a=>[tire(r,scooter?.11:.054).translate(0,r,a)]),{name:'1'}),
       obj([[box(.49,.035,.038,0,r+.79,z*.77)],...[-z,z].map(a=>[tire(r*.65,.13).translate(0,r,a)])],{name:'2'})];
  }
  A['vehicles/scooter']=twoWheeler(true);A['vehicles/cycle']=twoWheeler();
  A['vehicles/red-commuter-motorcycle']=obj([[box(.31,.25,1.54,0,.67,0)],[box(.23,.14,.5,0,.877,-.32)],[box(.50,.082,.09,0,1.08,.70)],...[-.68,.68].map(z=>[tire(.32,.12).translate(0,.32,z)])],{size:[.54,1.15,2.01],color:'#a84330'});
  A['vehicles/auto-rickshaw']=obj([[box(1.17,.35,2.35,0,.61,0)],[box(1.02,.13,1.48,0,1.78,-.22)],[box(.94,.35,.63,0,1.07,-.77)],[box(.09,1.03,.12,-.48,1.19,.48)],[box(.09,1.03,.12,.48,1.19,.48)],...[[-.49,-.67],[.49,-.67],[0,.87]].map(([x,z])=>[tire(.27,.13).translate(x,.27,z)])],{size:[1.24,1.85,2.41],color:'#a89039'});
  A['vehicles/tractorAsset']={hitch:[0,.42,-1.12],textures:[plain('#bc5639'),plain('#78876a')],parts:[
    {...obj([[box(.83,.59,2.17,0,.78,.16)],[box(.81,.24,.75,0,1.08,-.43)],[box(.13,.55,.15,.25,1.3,.82)]]),material:0,trailer:false,wheel:false,id:0,pivot:[0,0,0]},
    {...obj([[box(1.67,.22,2.60,0,.76,-1.63)],[box(1.67,.42,.10,0,1.0,-2.92)],[box(.095,.42,2.55,-.80,1.0,-1.63)],[box(.095,.42,2.55,.80,1.0,-1.63)]]),material:1,trailer:true,wheel:false,id:1,pivot:[0,0,0]},
    ...[[.63,.61,-.54],[-.63,.61,-.54],[.54,.37,.89],[-.54,.37,.89],[.86,.41,-1.8],[-.86,.41,-1.8]].map(([x,y,z],i)=>({...obj([[tire(y,.22)]]),id:i+2,pivot:[x,y,z],radius:y,material:0,wheel:true,trailer:i>=4}))
  ]};
  A['environment/truck']=[obj([[box(2.0,1.42,3.14,0,1.28,-.62)]],{name:'Body_I_Body_01',mat:4}),obj([[box(1.86,1.45,1.69,0,1.25,1.64)]],{name:'Head_I_Head_01'}),obj([[box(1.61,.51,.04,0,1.56,2.495)]],{name:'Glass'}),...[-.87,.87].flatMap(x=>[-1.48,1.68].map(z=>obj([[tire(.41,.23).translate(x,.41,z)]],{name:'tire',mat:2})))];
  A['animals/cattleAsset']=obj([[ball(.37,.43,.78,0,1.02,0)],[ball(.23,.23,.32,0,1.29,.80)],[ball(.19,.12,.18,0,1.21,1.02)],...[-.23,.23].flatMap(x=>[-.42,.40].map(z=>[cyl(.072,.058,.77,x,.44,z)]))],{color:'#bd8e6b',float:true});
  function building(i,mall=false){
    const w=mall?9:5+(i%3),d=mall?6.2:4+(i%2),floors=mall?2:3+i%5,h=floors*2.7;
    const plaster=[0xd6b885,0xbbb38f,0xddc4a7,0xa7b6ac,0xc49170,0xa5acb7][i%6];
    const far=()=>[[box(w,h,d,0,h/2,0),plaster],[box(w*1.04,.24,d*1.04,0,h,.0),0x656763],[box(w*.96,2.32,.12,0,1.3,d*.5),0x665749]];
    const near=far();
    for(let y=1;y<floors;y++){
      near.push([box(w*1.02,.105,d*1.015,0,y*2.7,0),0xe3d4b0]);
      for(let j=1;j<=3;j++)for(let s of [-1,1]){
        const x=(j-2)*w*.29,z=s*(d/2+.031),Y=y*2.7+1.17;
        near.push([box(w*.194,1.23,.08,x,Y,z),0x535c59],[box(w*.159,.98,.086,x,Y,z+s*.018),0x617980],[box(w*.22,.095,.19,x,Y-.67,z+s*.045),0xc0b69b]);
      }
    }
    if(mall)near.push([box(w*.8,1.9,.13,0,1.13,d/2+.1),0x678486],[box(w*.83,.14,.7,0,2.2,d/2+.35),0x556e79]);
    return {size:[w,h,d],source:'Khakata procedural',near:packed(near),far:packed(far())};
  }
  for(const [i,k] of ['nadezhin0','nadezhin1','nadezhin2','nadezhin3','nadezhin4','nadezhin5','multi','residential','stylized','moscow','mall1','mall2'].entries())A['city-buildings/'+k]=building(i,k.startsWith('mall'));
  A['environment/akolaV15Models-road']=packed([[box(1,.035,1),0x47494a]]);
  // Bridge deck geometry is authored at the existing map's span and shoulder widths.
  const bridge=[[box(8.1,.36,54.4,0,-.23,0),0x999a91]];
  for(let s of [-1,1]){for(let z=-26;z<=26;z+=4)bridge.push([box(.14,1,.17,s*3.94,.51,z),0xc2ba9f]);for(let z of [-18,0,18])bridge.push([box(.15,.12,17.98,s*3.94,.95,z),0xb8b19a]);}
  // Bridge exceeds the Int16 pack's ±32.7m only if translated; its own extent is ±27.2m.
  A['environment/akolaV15Models-bridge']=packed(bridge);
  A['environment/trees']=Array.from({length:18},(_,i)=>({width:.58,parts:[
    obj([[cyl(.026,.063,.68,0,.34,0)]],{mat:0}),
    obj([[ball(.325,.295,.314,0,.715,0)],[ball(.24,.242,.223,-.18,.70,.02)],[ball(.23,.255,.23,.17,.79,.02)]],{mat:1})
  ]}));
  A['environment/grass']=Array.from({length:4},(_,i)=>obj([[new T.PlaneGeometry(.26,.43).translate(0,.22,0)],[new T.PlaneGeometry(.23,.40).rotateY(Math.PI/2).translate(0,.20,0)]],{mat:i%2}));
  A['metadata/akolaV15Models-stats']={source:'Khakata procedural',vehicles:{models:23}};
  A['metadata/akolaModels-stats']={source:'Khakata procedural',npcs:[0,50]};
  const rawMat=x=>new T.MeshStandardMaterial({color:x,roughness:.82});
  const attach=(p,g,c,n='')=>{const m=new T.Mesh(g,rawMat(c));m.name=n;m.castShadow=m.receiveShadow=true;p.add(m);return m;};
  function animal(k){
    const root=new T.Group(),legs=[];
    const bird=/hen|rooster/.test(k),horse=k==='horse',color=bird?0xae6c36:horse?0x784828:0x9c693e;
    if(k==='woman'){for(const [g,c] of person(0xa64766,true))attach(root,g,c,'SAREE');return {scene:root,animations:[]};}
    const by=bird?.28:horse?1.26:.42;
    attach(root,ball(bird?.18:horse?.32:.21,bird?.16:horse?.37:.22,bird?.24:horse?.78:.43,0,by,0),color,'body');
    attach(root,ball(bird?.098:horse?.18:.143,bird?.103:horse?.29:.16,bird?.11:horse?.24:.20,0,by+(horse?.61:.14),bird?.18:horse?.64:.35),color,'head');
    if(bird){attach(root,new T.ConeGeometry(.057,.17,8).rotateX(Math.PI/2).translate(0,by+.14,.32),0xf1ad36,'beak');attach(root,ball(.048,.062,.062,0,by+.246,.19),0xb83b2f,'comb');}
    else{
      for(let x of [-1,1])attach(root,new T.ConeGeometry(horse?.075:.092,.21,6).rotateZ(-x*.35).translate(x*.10,by+(horse?.88:.31),horse?.65:.30),0x453122,'ear');
      attach(root,box(horse?.095:.061,.11,horse?.44:.32,0,by+.13,horse?-.84:-.47).rotateX(.07),0x573b2c,'tail');
      if(horse)attach(root,ball(.15,.38,.27,0,1.56,.45),color,'neck');
    }
    for(let x of [-1,1])for(let z of (bird?[0]:[-1,1])){
      const s=legs.length,p=new T.Group();p.name='Step'+s;p.position.set(x*(bird?.08:horse?.20:.135),by-(bird?.12:horse?.27:.13),z*(horse?.49:.27));root.add(p);legs.push(p);
      const h=p.position.y;attach(p,cyl(bird?.018:horse?.065:.045,bird?.017:horse?.057:.039,h,0,-h/2,0),bird?0xc4903c:color,'leg');
    }
    const tf=[0,.20,.40,.60,.80];
    const tracks=legs.map((p,i)=>new T.NumberKeyframeTrack(p.name+'.rotation[x]',tf,[0,(i===0||i===3?.43:-.43),0,(i===0||i===3?-.43:.43),0]));
    return {scene:root,animations:[new T.AnimationClip(horse?'Walk':'Idle',.8,horse?tracks:[]),new T.AnimationClip('Walk',.8,tracks),new T.AnimationClip('Run',.8,tracks)]};
  }
  window.khPublicAnimal=animal;
  window.khPublicGeometry={box,ball,cyl,attach};
})();
