const importedStatues={"ambedkar":window.KHAssets["landmarks/ambedkar"],"shivaji":window.KHAssets["landmarks/shivaji"]};
const unpackImport=(v,Type)=>{const a=atob(v),b=new Uint8Array(a.length);for(let i=0;i<a.length;i++)b[i]=a.charCodeAt(i);return new Type(b.buffer)};
function importGeometry(a){
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(unpackImport(a.p,Float32Array),3));
 g.setAttribute('normal',new T.BufferAttribute(Float32Array.from(unpackImport(a.n,Int16Array),v=>v/32767),3));
 if(a.uv)g.setAttribute('uv',new T.BufferAttribute(unpackImport(a.uv,Float32Array),2));
 if(a.c)g.setAttribute('color',new T.BufferAttribute(unpackImport(a.c,Uint8Array),3,true));
 g.setIndex(new T.BufferAttribute(unpackImport(a.i,a.large?Uint32Array:Uint16Array),1));
 return g;
}
function exactStatue(key,p,m){let g=importGeometry(importedStatues[key]),q=mesh(p,g,m,0,0,0);q.userData.sourceModel=key;delete importedStatues[key];return q;}

// Chhatrapati Shivaji Maharaj Chowk, Khakata.
{
 const pl=group(scene,0,0,-14),p=group(pl,0,2.79,0),bronze=mat(0x666a69,.38,5),shadow=mat(0x454b4a,.40,5),gold=mat(0x84887f,.35,5),shine=mat(0xffc563,.38,0,.06),iron=0x26201e,red=0xb56338,base=finish('block',0xba9371),orange=glow(0xff710a,.22)
 p.rotation.y=.63
 const sphere=new T.SphereGeometry(1,14,10),bead=new T.IcosahedronGeometry(1,0)
 function egg(o,m,x,y,z,a,b=a,c=a,rx=0,ry=0,rz=0){let q=mesh(o,a<.045?bead:sphere,m,x,y,z,rx,ry,rz);q.scale.set(a,b,c);return q}
 const E=(...a)=>egg(p,...a)
 function line(m,r,...points){
 let curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
 mesh(p,new T.TubeGeometry(curve,points.length*3,r,7,false),m,0,0,0);return curve}
 // Loft sections with independent lateral width and depth.
 function body(m,...rows){
 let pos=[],ix=[],n=22
 for(let [j,[y,z,a,b,x=0]] of rows.entries())for(let i=0;i<n;i++){
 let t=2*PI*i/n,h=n*j+i,k=n*j+(i+1)%n
 pos.push(x+a*Math.sin(t),y,z+b*Math.cos(t))
 if(j)ix.push(h-n,h,k-n,h,k,k-n)}
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();mesh(p,geo,m,0,0,0)}
 function limb(a,b,r,R,m=bronze){
 let start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start),q=start.clone().lerp(end,.5)
 let d=cyl(p,m,q.x,q.y,q.z,R,r,v.length(),11)
 d.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 E(m,...a,r,r,r);E(m,...b,R,R,R)}
 // Circular garden, wrought-iron perimeter and saffron standards.
 for(let [h,a,b,m] of [[.11,3.47,.18,iron],[.238,3.46,.075,0xaca397],[.30,3.26,.06,red],[.349,3.21,.048,0xd7be98]])cyl(pl,m,0,h,0,a,a,b,72)
 for(let i=0;i<72;i++){
 let t=i*PI/36,g=group(pl,0,0,0);g.rotation.y=t
 box(g,i%2?0xdfb77d:iron,0,.138,3.468,.304,.205,.048)
 if(i%18<2||i%18>16)continue
 box(g,red,0,.431,2.93,.266,.15,.56)
 egg(g,i%2?0x337427:0x435d1b,0,.584,2.94,.21,.175,.255)
 for(let j=0;j<3;j++)egg(g,j===1?orange:shine,.081*(j-1),.75-.053*(j%2),2.92+.105*Math.sin(i*j+i),.04)
 cyl(g,iron,0,.748,3.26,.014,.019,.81,6)
 egg(g,gold,0,1.18,3.26,.036)
 if(i%18!==16)for(let y of [.61,1.125])box(g,iron,.142,y,3.254,.291,.027,.025,0,.043,0)
 if(i%18===6||i%18===12){
 cyl(g,iron,0,1.66,2.97,.021,.032,2.65)
 egg(g,shine,0,3.01,2.97,.044)
 let fabric=new T.PlaneGeometry(.87,.7,24,1),att=fabric.attributes.position
 for(let j=0;j<att.count;j++){
 let a=(j%25)/24,b=.33*(1-a)+.023
 att.setXYZ(j,-.862+a*.86,2.58+Math.sin(a*4)*.064+(j<25?1:-1)*(.393-b),2.97+.096*Math.sin(a*6))}
 fabric.computeVertexNormals()
 let silk=glow(0xff6208,.18);silk.side=T.DoubleSide;mesh(g,fabric,silk,0,0,0)}
 if(i%18===4||i%18===14){
 cyl(g,iron,0,1.15,3.19,.036,.062,1.66)
 cyl(g,iron,0,.624,3.19,.08,.14,.61)
 cyl(g,gold,0,1.943,3.19,.123,.068,.12)
 cyl(g,glow(0xffda89,2.7),0,2.14,3.19,.137,.096,.295,6)
 cyl(g,iron,0,2.36,3.19,.018,.19,.16,6)
 egg(g,gold,0,2.481,3.19,.041)
 lit(g,0,2.12,3.18,0xffcd7a,1.9,3)}
 }
 for(let j=0;j<4;j++){
 let g=group(pl,0,0,0);g.rotation.y=j*PI/2
 for(let i=0;i<3;i++)box(g,0xb97951,0,.079+.115*i,3.32-i*.187,1.03,.125,.201)
 banner(g,'छत्रपती शिवाजी महाराज',0,.848,1.315,2.35,.399,'#221b18','#ffc76b')
 for(let s of [-1,1])box(g,0xd9b589,s*.976,1.767,1.115,.193,1.22,.15)
 box(g,shadow,0,1.732,1.117,1.52,.781,.055)
 box(g,gold,0,1.732,1.155,1.415,.7,.023)
 box(g,0x492c1e,0,1.732,1.17,1.346,.63,.022)
 banner(g,'स्वराज्य',0,1.732,1.194,1.18,.46,'#45281b','#ffe2a3')
 lit(g,0,3.12,1.863,0xffdb99,4.4,4.4)
 }
 for(let [y,w,h,m] of [[.461,2.94,.17,iron],[.573,2.81,.061,gold],[.835,2.621,.47,iron],[1.104,2.76,.091,shadow],[1.19,2.41,.082,red],[1.761,2.2,1.114,base],[2.325,2.36,.073,gold],[2.401,2.45,.105,red],[2.517,2.64,.148,base],[2.614,2.73,.063,shadow],[2.722,3.15,.144,0x645245]])box(pl,m,0,y,0,w,h,w)
 lit(pl,-1.5,6,2.11,0xffc584,10,4.83)
 lit(pl,1.7,6,-1.85,0xffefbb,10,4.83)
 // Exact user-provided mounted Shivaji Maharaj statue, optimized mesh of the uploaded GLB.
 exactStatue('shivaji',p,mat(0x777b79,.38,5)); 

}

;
{
// North bank: basalt tiers, bathing steps, well, steamboat landings.
let seedW=18282
const r=()=>((seedW=Math.imul(seedW,1664525)+1013904223>>>0)/4294967296),
 rock=new T.DodecahedronGeometry(1,0),boulder=(x,y,z,w,h,d,c)=>{const b=mesh(scene,rock,c,x,y,z,r()*.24,r()*.55-.275,r()*.25);b.scale.set(w,h,d)},
 wood=finish('wood',0x6b3923),stone=finish('block',0x8f725b),iron=finish('metal',0x41372f)
for(let i=-64;i<=64;i++){
 const lean=Math.max(0,20-Math.abs(i-3)),high=2+lean*.74+Math.sin(i*.53)*1.8+r()*2.2
 const z=-116-28*Math.exp(-i*i/680)+Math.sin(i*.321)*2.6+Math.sin(i*.123)*2
 for(let j=0;j<3;j++){
 let y=high*(.16+.30*j)
 boulder(i,y,z-1-j*.7,2+r()*2,high*.42,3+r()*.9,[0x574e46,0x797061,0x534842,0x8d776b][Math.floor(r()*4)])
 }
 boulder(i,high*1.04,z-2,3,high*.18,3.3,0x42511d)
 for(let j=0;j<3;j++){
 const x=i+r()*2-1,d=z-5-r()*5
 cyl(scene,wood,x,high+1,d,.1,.18,5,6)
 boulder(x,high+3+r()*2,d,1.9,2.8,2.1,[0x30502c,0x596625,0x37511e][j])
 }
 if(Math.abs(i)>10)for(let j=0;j<3;j++){
 const zz=-105.7+.28*Math.cos(i*.53)
 boulder(i+r(),.08,zz-j*.4,r()+.12,r()*.69,r()+.3,j===0?0x646127:0x574d47)
 for(let n=0;n<3;n++)rod3(scene,0x8f8e34,i,.01,zz,i+.23*r(),.35+r()*.97,zz-r()*.48,.018)
 }}
for(let n=0;n<100;n++){
 let i=r()*2*PI,h=.14+r()*.72
 if(Math.abs(Math.cos(i))>.64)boulder(3.7+6.4*Math.cos(i),0,-135+3.7*Math.sin(i),1,h,1.2,0x584f42)
}
block(0,-126,130,40)
for(let j=0;j<6;j++){
 box(scene,j%2?0xae886b:stone,0,.315-j*.047,-105.25-j*.42,19,.68-j*.096,.427)
 box(scene,0xd0ba98,0,.627-j*.095,-105.446-j*.42,19,.04,.04)
}
for(let x of [-7.4,7.4]){
 const p=group(scene,x,0,-106.4)
 cyl(p,stone,0,.36,0,1.69,1.91,.75,8)
 for(let j=0;j<8;j++){
 let a=PI*j/4,u=Math.cos(a)*1.29,v=Math.sin(a)*1.29
 cyl(p,0xe8ceb0,u,2.1,v,.088,.142,2.85)
 for(let y of [1,3.38])cyl(p,brick,u,y,v,.19,.19,.27)
 }
 cyl(p,0xb75d3c,0,3.66,0,.39,2.04,.65,8)
 cyl(p,0xe0ad65,0,4.15,0,.03,.28,.64,8)
 cyl(p,glow(0xffbb46,3),0,3,0,.11,.09,.27)
 block(x,-106.36,3.3,3.1)
}
for(let x of [-1.3,1.3]){
 cyl(scene,wood,x,.65,-107.98,.073,.087,1.4)
 cyl(scene,0xfcaa54,x,1.28,-107.98,.079,.079,.065)
}
for(let j=0;j<9;j++)box(scene,wood,0,.204,-107.6-.18*j,2.4,.11,.172)
for(let x of [-4.8,4.8]){
 cyl(scene,wood,x,2.17,-105,.055,.07,4.38)
 cyl(scene,glow(0xffbd7d,2),x,4.35,-105,.095,.095,.23)
}
pennants(-4.8,4.31,-105,4.8,4.31,-105,21)
for(let i=0;i<5;i++){
 let x=-4.7+i*.38
 cyl(scene,0xb77928,x,.51,-106.4,.13,.25,.31,16)
 cyl(scene,0xe9a43b,x,.69,-106.4,.09,.11,.09,16)
 cyl(scene,0x4a311e,x,.74,-106.4,.072,.072,.01,16)
}
for(let x of [-10.6,-16.8])cyl(scene,wood,x,1.19,-105.13,.046,.069,2.5)
rod3(scene,iron,-10.6,2.4,-105.13,-16.8,2.4,-105.13,.018)
for(let j=0;j<6;j++)box(scene,[0xb33817,0xe59035,0xe8e5d3,0xef6b9a,0x349178,0x554395][j],-11.16-j*.98,1.75,-105.13,.91,1.34,.03,.04)
const p=group(scene,12,0,-96)
block(12,-96,2.64,2.64)
for(let j=0;j<5;j++)for(let i=0;i<22;i++){
 const a=(i+.5*(j%2))*PI/11
 box(p,j===4?0xbab7a2:[stone,0x776d5a,0x857b66][Math.floor(r()*3)],Math.sin(a)*1.06,j*.189+.092,Math.cos(a)*1.06,.299,.184,j===4?.35:.26,0,a)
}
cyl(p,0x162b2c,0,.056,0,.974,.974,.038,24)
for(let x of [-1.22,1.22]){
 box(p,wood,x,1.22,0,.16,2.57,.16)
 rod3(p,wood,x,1.69,0,x*.45,2.5,0,.049)
}
box(p,wood,0,2.49,0,2.93,.18,.21)
cyl(p,iron,0,2.27,0,.173,.173,.09,16,0,PI/2,PI/2)
rod3(p,iron,0,2.49,0,0,2.25,0,.027)
rod3(p,0xcbab79,0,2.28,-.16,1.22,1.25,-.24,.018)
banner(p,'गाव विहीर',0,2.51,.125,1.23,.257,'#224940','#ffe8b0')
}

;
// Three gathering places. Streets face positive Z.
{
 const salt=0xf9f8ef,blue=0x1853a2,sky=0x3999cb,iron=0x414956,bronze=0xac6a21,gold=glow(0xffbd48,.43),tile=finish('block',0xe4ddd2),shade=0x262523,mint=0x258565
 const orb=(p,m,x,y,z,w,h=w,d=w)=>{let a=mesh(p,new T.SphereGeometry(1,16,12),m,x,y,z);a.scale.set(w,h,d);return a}
 const p=group(scene,86,0,-24)
 const B=(...a)=>box(p,...a),C=(...a)=>cyl(p,...a),O=(...a)=>orb(p,...a)
 block(86,-24,9.32,8.6);block(86,-19.1,3,1.7)
 B(tile,0,.34,.05,9.5,.69,8.45)
 B(salt,0,2.05,-.89,8.56,2.8,6.52)
 B(tile,0,3.55,0,9.14,.25,8.18)
 B(salt,0,3.46,0,9.19,.22,8.23)
 B(0x685042,0,1.97,2.42,2.72,2.62,.21)
 B(0x39343a,0,1.94,2.55,2.43,2.52,.12)
 for(let i=0;i<5;i++)B(tile,0,.065*(5-i),4.36+.256*i,2.37,.134*(5-i),.26)
 for(let s of [-1,1]){
 for(let x of [1.67,3.75]){
 B(tile,s*x,2.06,3.43,.36,2.81,.34)
 for(let i=0;i<14;i++)B(i%3===0?0xbfae97:0x998e83,s*x,.77+.186*i,3.435,.383,.151,.376)}
 B(salt,3.05*s,.94,4.2,3.36,.65,.21)
 B(salt,4.65*s,.94,.07,.2,.65,8.36)
 for(let j=0;j<2;j++){
 let w=j?4.39:4.22,r=j?4.45:4.66,h=j?3.76:1.28
 for(let i=0;i<3;i++){
 B(iron,(1.43+w)*.5*s,h+.23*i,w-.14,w-1.43,.024,.035);B(iron,r*s,h+.23*i,0,.035,.024,8.23)}
 for(let i=0;i<10;i++)B(iron,r*s,h+.22,i*.89-4,.033,.53,.033)
 for(let i=0;i<5;i++)B(iron,s*(1.53+i*.679),h+.2,w-.14,.033,.54,.033)}
 B(blue,s*1.37,2.11,4.23,.29,4.22,.35);O(salt,s*1.37,4.32,4.23,.164)
 for(let i=0;i<3;i++)B(sky,s*1.64,2.82+.436*i,4.24,.36,.173,.195)
 lit(p,1.2*s,2.3,3.67,0xffbe70,3,4.1)}
 C(salt,0,4.34,-.29,3.48,3.48,1.49,36)
 for(let i=0;i<24;i++){
 let a=i*PI/12,w=group(p,3.48*Math.sin(a),4.39,-.29+3.48*Math.cos(a));w.rotation.y=a
 box(w,iron,0,0,0,.817,1.17,.078);box(w,0x606268,0,0,.046,.765,1.06,.021);box(w,shade,0,0,.064,.028,1.1,.033)}
 for(let j=0;j<4;j++)C(j%2?blue:salt,0,4.95+j*.097,-.29,3.7,3.72,.104,48)
 mesh(p,new T.SphereGeometry(3.59,48,22,0,2*PI,0,PI/2),salt,0,5.26,-.29).scale.y=.755
 C(salt,0,8.17,-.29,.69,.69,.76,24);C(blue,0,8.59,-.29,.72,.76,.12,24)
 for(let i=0;i<10;i++){let a=.2*PI*i;B(iron,.69*Math.sin(a),8.17,-.29+.69*Math.cos(a),.169,.39,.051,0,a)}
 function flag(u,y,z,wide){
 const shades=[0x133fb9,0xffd123,0xd33227,0xffffff,0xff8520]
 C(iron,u,y/2,z,.024,.035,y,10);O(gold,u,y+.021,z,.046)
 let w=wide/6
 for(let i=0;i<5;i++){B(shades[i],u+(i+.5)*w,y-.323,z+.051*Math.sin(i),w+.007,.644,.015,-.01,-.16*Math.cos(i));B(shades[i],u+5.5*w,y-.064-i*.129,z-.043,w,.13,.015)}
 }
 flag(0,10.24,-.29,1.17);flag(2.1,6.24,4.65,1.34)
 B(0x102884,2.74,5.08,4.65,1.27,.718,.015)
 mesh(p,new T.TorusGeometry(.272,.016,6,28),salt,2.74,5.09,4.672)
 for(let j=0;j<12;j++)B(salt,2.74,5.09,4.675,.01,.525,.014,0,0,PI*j/12)
 for(let i=-14;i<=14;i++){
 let q=i/14,yy=3.83+.55*q*q
 for(let j=0;j<5;j++)B([0x1439b1,0xffcd21,0xde2a2d,salt,0xf46f1b][j],4.85*q,yy-.059*j,4.167-Math.abs(q)*1.14,.198,.061,.016)
 }
 banner(p,'बुद्ध विहार • खाकटा',0,3.79,4.425,2.79,.456,'#136aa0','#fffef5')
 banner(p,'नमो बुद्धाय',0,3.235,4.393,2.48,.38,'#247daf','#fffef5')
 // A seated figure on a lotus plinth, with a halo and paired lamps.
 C(bronze,0,.766,3.18,.642,.69,.19,24);C(gold,0,.908,3.18,.68,.63,.1,24)
 mesh(p,new T.TorusGeometry(.419,.019,6,42),gold,0,2.058,2.835)
 O(gold,0,1.492,3.18,.309,.42,.203);O(gold,0,1.762,3.18,.343,.155,.198)
 O(gold,0,1.922,3.18,.112,.17,.107);O(gold,0,2.091,3.18,.169,.213,.155)
 O(bronze,0,2.216,3.154,.174,.133,.162);O(bronze,0,2.354,3.154,.073)
 for(let s of [-1,1]){
 O(gold,s*.234,1.104,3.23,.319,.147,.27)
 O(gold,s*.322,1.551,3.21,.086,.27,.097)
 rod3(p,gold,s*.325,1.332,3.23,s*.066,1.273,3.431,.067)
 O(gold,s*.05,1.28,3.41,.093,.042,.064);O(gold,s*.16,2.044,3.18,.031,.073,.027)
 B(0x633e14,s*.062,2.111,3.325,.057,.012,.014)
 C(bronze,s*.934,1.121,3.18,.023,.064,.832);C(gold,s*.934,1.581,3.18,.153,.038,.133,12);O(sunshine,s*.934,1.69,3.18,.026,.075,.026)}
 const m=group(scene,-75,0,-24),jade=0x146553
 block(-75,-24,10,8.92)
 box(m,tile,0,.242,0,10.04,.486,9.02)
 box(m,salt,0,2.534,-.728,9.44,4.208,6.81)
 for(let n=0;n<4;n++)box(m,tile,0,.059*(4-n),4.59+n*.258,3.01,.118*(4-n),.261)
 block(-75,-19.06,3.08,1.18)
 for(let n=0;n<3;n++)box(m,n%2?jade:salt,0,4.231+n*.171,0,9.83+n*.086,.18,8.35+n*.084)
 for(let k=-1;k<=1;k++){
 let u=k*2.75
 box(m,jade,u,1.656,2.765,2.116,2.43,.117)
 orb(m,jade,u,2.86,2.765,1.054,1.006,.071)
 for(let j=0;j<11;j++)box(m,0x432d25,u+(j-5)*.166,1.613,2.873,.146,2.28,.09)
 for(let s of [-1,1]){
 cyl(m,salt,u+s*1.36,2.317,3.822,.132,.182,3.677,12)
 for(let h of [.68,2.731,4.02])cyl(m,jade,u+s*1.36,h,3.822,.204,.21,.135,12)
 let v=u+s*1.36,h=2.737
 for(let n=1;n<=12;n++){
 let a=n*PI/24,y=2.737+1.209*Math.sin(a),x=u+s*(1.36*Math.cos(a))
 rod3(m,mint,v,h,3.822,x,y,3.822,.107)
 v=x;h=y}}
 lit(m,u,3.849,3.22,0xffdc98,5,4)}
 function cupola(x,y,z,r){
 let o=group(m,x,y,z);o.scale.setScalar(r)
 let lines=[[0,0],[.79,0],[.99,.288],[1,.54],[.901,.86],[.541,1.204],[.174,1.39],[.027,1.561],[0,1.56]]
 mesh(o,new T.LatheGeometry(lines.map(([a,b])=>new T.Vector2(a,b)),36),mint,0,0,0)
 cyl(o,gold,0,1.619,0,.009,.015,.231)
 mesh(o,new T.TorusGeometry(.104,.017,6,24,4.98),gold,0,1.836,0,0,0,1.14)}
 cupola(0,4.77,-.29,2.56)
 for(let s of [-1,1]){
 let u=4.495*s
 cyl(m,salt,u,3.865,3.769,.432,.581,7.705,12)
 for(let y of [.59,3.78,4.832,6.47,6.701,7.77])cyl(m,jade,u,y,3.769,.749,.656,.17,12)
 for(let i=0;i<8;i++){let a=PI*i/4;box(m,shade,u+.446*Math.sin(a),7.212,3.769+.446*Math.cos(a),.171,.593,.03,0,a)}
 cupola(u,7.859,3.769,.67)
 for(let f of [0,.87*s]){
 let speaker=group(m,u,6.014,3.769);speaker.rotation.y=f
 cyl(speaker,0x9c9d99,0,0,.709,.298,.065,.63,18,PI/2)
 cyl(speaker,shade,0,0,1.026,.256,.252,.016,18,PI/2);orb(speaker,0xb3b9b7,0,0,1.051,.059)}
 }
 banner(m,'मस्जिद खाकटा',0,4.473,4.351,3.22,.571,'#105540','#ffefca')
 lit(m,0,5.21,4.345,0xffdd9b,5,4)
 // Rows of earthen lamps on the temple steps
 for(let s of [-1,1])for(let j=0;j<9;j++)cyl(scene,0xad451f,-31+s*(.85+.37*j),.508,-55.88,.129,.065,.128,12)
}

;
// Distributed neighbourhood services. The final column is the direction of the entrance.
const villageServices=[
 ['Post Office',-18,-22,1],
 ['Clinic & Ayurveda',45,4,1],
 ['Tyre Repair',38,30,-1],
 ['Flour Mill',-41,-38,1],
 ['Tailor',-18,-6,1]
]
{
 const ebony=0x262326,wood=finish('wood',0x824423),brickRed=0xad543c,plaster=finish('mortar',0xf1be61),cream=0xffe7b9,sill=0x9d482d,steel=0x737782
 let parent
 const b=(...a)=>box(parent,...a),c=(...a)=>cyl(parent,...a),r=(...a)=>rod3(parent,...a),txt=(...a)=>banner(parent,...a)
 function hoop(x,y,z,R,t,m,arc=2*PI,rx=0){return mesh(parent,new T.TorusGeometry(R,t,6,28,arc),m,x,y,z,rx)}
 function oval(m,x,y,z,a,d,e){const q=mesh(parent,new T.SphereGeometry(1,10,7),m,x,y,z);q.scale.set(a,d,e);return q}
 function arch(x,y,w,h,door=false){
 let a=w/2
 b(sill,x,y+h/2,4.055,w+.2,h,.13);b(wood,x,y+h/2,4.13,w,h,.045)
 if(!door)b(0x2c2a25,x,y+h/2,4.16,w-.11,h-.11,.03)
 for(let i=1;i<6;i++)b(door?sill:ebony,x-a+i*w/6,y+h/2,4.19,.026,h,.025)
 for(let i=1;i<5;i++)b(door?sill:ebony,x,y+i*h/5,4.19,w,.032,.025)
 b(sill,x,y,4.13,w+.36,.11,.24)
 c(0x312821,x,y+h,4.085,a,a,.086,32,PI/2)
 b(0xb86949,x,y+h,4.16,w+.32,.114,.20)
 hoop(x,y+h,4.12,a+.045,.094,brickRed,PI)
 for(let j=1;j<8;j++)r(wood,x,y+h,4.136,x+a*Math.cos(PI*j/8),y+h+a*Math.sin(PI*j/8),4.136,.018)
 b(sill,x,y+h+a+.083,4.21,.16,.29,.14)
 }
 parent=group(scene,-76,0,38)
 sites.push([-76,38,8])
 b(0xbd9067,0,-.033,3,25.5,.08,10)
 b(0xaca08d,0,.04,0,23.2,.1,8.32)
 // Open classroom and front gable
 b(plaster,0,2.79,-4,23,5.58,.18);block(-76,34,23,.18)
 for(let s of [-1,1]){
 b(plaster,s*7.79,2.07,0,7.43,4.14,8);block(-76+s*7.79,38,7.43,8)
 b(plaster,s*2.56,2.84,3.9,3.12,5.68,.2);block(-76+s*2.56,41.9,3.12,.2)
 b(plaster,s*3.98,2.95,0,.18,5.9,8);block(-76+s*3.98,38,.18,8)
 b(0xc67c56,s*3.933,2.99,4.112,.4,5.98,.27)
 for(let j=0;j<14;j++)b(0x954332,s*3.933,.4*j+.41,4.25,.40,.018,.015)
 for(let z of [-1,1]){
 b(finish('roof',0xb55436),s*7.63,4.63,z*2.09,8.05,.165,4.67,z*.27)
 for(let i=0;i<40;i++)r(i%2?0xda714c:0xc75b37,s*(3.74+i*.201),5.30,0,s*(3.74+i*.201),4.087,4.37*z,.056)}
 b(finish('roof',0xb35332),s*2.2,6.42,0,4.92,.159,8.9,0,0,-s*.372)
 for(let i=0;i<37;i++)r(0xce623e,s*4.45,5.63,i*.24-4.32,0,7.36,i*.24-4.32,.047)
 r(sill,s*4.49,5.53,4.43,0,7.28,4.43,.118)
 for(let j=0;j<24;j++)b(plaster,s*(.084+j*.167),5.62+(24-j)*.032,3.9,.169,(24-j)*.065+.3,.2)
 arch(s*2.27,.97,1.28,1.52);arch(s*5.65,.18,1.58,2.34,true);arch(s*9.38,.89,1.95,1.63)
 b(sill,s*.979,1.245,4.03,.141,2.49,.246)
 if(s===1)for(let z of [-1.82,-.08,1.66])for(let side of [-1,1]){
 let x=side*2.10
 for(let dy of [0,.69]){
 b(wood,x,dy?.436:.81,z+dy,1.99,.08,dy?.33:.57)
 for(let sign of [-1,1])b(ebony,x+sign*.82,dy?.24:.416,z+dy,.065,dy?.48:.83,.25)}
 b(wood,x,.57,z+1,.127,.36,.052)
 b(wood,x,.79,z+1,1.98,.212,.064)
 if(z<1&&side===1)b(cream,x-.54,.87,z,.44,.045,.266)
 if(s===1)block(-76+x,38+z+.37,2,1.39)}
 }
 b(plaster,0,4.1,3.9,2.01,3.3,.2)
 hoop(0,2.46,4.04,.994,.102,sill,PI)
 b(0x332527,0,2.48,4.09,2.08,.11,.21)
 c(0x1d2022,0,2.92,4.025,.50,.50,.055,25,PI/2)
 b(0x362721,0,2.76,4.091,1.3,.56,.044)
 for(let i=-3;i<=3;i++)r(wood,0,2.51,4.13,Math.sin(i*.45),2.51+Math.cos(i*.45),4.13,.023)
 txt('सेठ बंसीधर विद्यालय',0,4.27,4.17,6.35,1.05,'#ffc66d','#792b1b')
 arch(0,5.2,2.15,.11)
 b(wood,0,2.08,-3.84,4.34,2,.1)
 txt('अ  आ  इ  ई  उ  ऊ  ए  ऐ',0,2.38,-3.76,4.13,.97,'#15362d','#f0f5dd')
 txt('१  २  ३  ४  ५  ६  ७  ८  ९  १०',0,1.54,-3.76,4.13,.71,'#15362d','#f0f5dd')
 for(let j=0;j<3;j++)r(wood,-4,5.1,j*2.8-2.8,4,5.1,j*2.8-2.8,.105)
 r(ebony,0,5.1,0,0,3.63,0,.036)
 for(let s of [-1,1]){
 b(glow(0xffecaa,2),s*2,3.76,.45,1.44,.07,.14)
 lit(parent,s*2,3.63,.45,0xffebb5,11,7)
 let x=s*7.58
 c(wood,x,1.67,5,.078,.112,3.34);block(-76+x,43,.52,.52)
 for(let j=0;j<6;j++)c(j%2?0x3d6a1e:0x527f25,x,1.66+j*.5,5,.14,.74-j*.075,1.77,8)}
 // Tricolour and Ashoka Chakra
 for(let j=0;j<3;j++){let col=[0xff7d1e,0xfffbef,0x15934a][j];c(col,2.92,.36-.135*j,5.54,.31+j*.12,.31+j*.12,.14,20);b(col,3.71,4.54-j*.346,5.54,1.59,.348,.04)}
 c(0x6b7267,2.92,2.45,5.54,.032,.05,4.9,12);block(-73.08,43.54,.86,.86)
 hoop(3.71,4.194,5.568,.134,.011,0x101765)
 for(let j=0;j<24;j++)r(0x101765,3.71,4.194,5.568,3.71+.132*Math.cos(j*PI/12),4.194+.132*Math.sin(j*PI/12),5.568,.004)
 for(let [idx,[label,bg,wall]] of [['भारतीय डाक  •  खाकटा','#b81213',0xffc2a4],['प्राथमिक आरोग्य केंद्र    |    आयुर्वेद','#085e62',0xd4ecd9],['टायर पंक्चर   •   हवा','#212c3f',0xe19132],['श्री गणेश पीठ गिरणी','#ab3518',0xe2b07e],['काका टेलर्स   •   शिवणकाम','#683454',0x95c5bb]].entries()){
 const [,X,Z,side]=villageServices[idx]
 parent=group(scene,X,0,Z);parent.rotation.y=side<0?PI:0;sites.push([X,Z,4])
 const footprint=(u,v,w,d)=>block(X+u*side,Z+v*side,w,d)
 b(finish('mortar',wall),0,1.96,-1.22,7.9,3.9,6.4)
 b(0x3e3330,0,1.42,2.005,5.49,2.72,.07)
 for(let i=-5;i<=5;i++)b(0x5c4736,i*.48,1.42,2.058,.052,2.71,.058)
 b(0x8c8174,0,.084,.05,8,.19,8.14)
 footprint(0,-1.23,7.9,6.53)
 b(wall,0,3.89,-.7,8.44,.21,7.99);b(0x765d4f,0,3.117,3,8.16,.103,2.79,.094)
 for(let s of [-1,1]){
 b(wood,3.54*s,1.59,4,.144,3.18,.144);footprint(3.54*s,4,.144,.144)
 b(glow(0xffedcf,1.9),s*1.72,3.016,2.8,1.6,.056,.099)
 lit(parent,s*1.72,2.88,2.86,0xffc07e,4.6,4)}
 txt(label,0,3.534,4.4,7.84,.897,bg,'#fff1d2')
 if(idx===0||idx===1){
 b(wood,.87,.658,3.42,3.72,1.03,.71);b(0xdca574,.87,1.2,3.42,3.92,.074,.83)
 footprint(.87,3.42,3.82,.73)
 for(let y of [.87,1.44,1.97,2.48])b(wood,.85,y,2.26,3.76,.069,.42)
 for(let i=0;i<3;i++)for(let j=0;j<12;j++){
 let x=-.77+.291*j,h=1.07+i*.54
 if(idx===0){b(j%2?0xffdaa8:0xb57a41,x,h,2.26,.259,.29,.23);b(cream,x,h,2.38,.145,.084,.01)}
 else {c([0x587339,0xa6542f,0x485756][j%3],x,h,2.26,.091,.09,.24,9);c(cream,x,h+.14,2.26,.061,.06,.065);b(cream,x,h,2.351,.111,.079,.011)}}
 if(idx===0){
 c(0xba1512,-2,.876,4.28,.35,.35,1.25,20);oval(0xcf2622,-2,1.49,4.28,.374,.19,.374)
 b(ebony,-2,1.308,4.621,.34,.078,.024);txt('POST',-2,1.067,4.643,.405,.145,'#b11212');footprint(-2,4.28,.71,.71)
 }else{
 b(0xce2328,-2.03,2.089,2.19,.98,.29,.16);b(0xce2328,-2.03,2.089,2.19,.29,.98,.177)
 for(let j=0;j<4;j++){let x=.14+j*.58;c(0xaa4f24,x,1.371,3.47,.143,.10,.262)
 for(let i=0;i<7;i++)oval(i%2?0x54832b:0x2e6315,x+.112*Math.cos(i),1.57+.068*Math.sin(i),3.5+.09*Math.sin(i),.061,.149,.047)}}
 }else if(idx===2){
 for(let s of [-1,1])for(let j=0;j<5;j++)hoop(s*2.27,.32+j*.238,3.06,.359,.118,0x242125,2*PI,PI/2)
 for(let j=0;j<3;j++)hoop(-1.25+j*1.2,1.93,2.3,.41,.131,0x1d1b1c)
 c(0xa01f14,1.33,.597,3.5,.291,.291,.94,16);b(steel,1.33,1.16,3.5,.43,.22,.42)
 }else if(idx===3){
 for(let i=0;i<9;i++){let x=(i%2===0?1:-1)*(1.47+(i%3)*.57),z=2.84+Math.floor(i/3)*.55
 c(0xd9b87a,x,.517,z,.277,.233,.728,12);c(0xd0a557,x,.884,z,.264,.24,.067,16)}
 b(0x447c73,0,.88,3.04,1.58,1.42,1.1)
 c(steel,0,1.89,3.03,.695,.18,.7,16);c(0xb98138,0,2.23,3.03,.633,.63,.06,16)
 b(steel,.52,.813,3.81,.35,.21,.61,.31)
 c(0xc49e71,.52,.22,4.23,.31,.27,.438,12)
 }else{
 for(let j=0;j<12;j++)b([0xc85938,0xa4cfbb,0xcf408a,0x518eaf][j%4],-2.36+j*.408,1.62,2.26,.365,1.52,.12,0,0,.04*Math.sin(j))
 b(wood,0,.972,3.692,2.12,.119,.75)
 for(let s of [-1,1])b(ebony,s*.87,.56,3.68,.064,.871,.539)
 b(0xd8744c,-.33,1.053,3.72,.648,.04,.82);b(0xd8744c,-.33,.839,4.115,.648,.491,.044)
 b(ebony,.28,1.258,3.7,.177,.448,.211);b(ebony,-.022,1.474,3.7,.81,.146,.204);b(ebony,-.33,1.345,3.7,.14,.259,.136)
 c(0xf5d396,.155,1.629,3.7,.051,.051,.164)
 hoop(.44,1.41,3.7,.192,.029,ebony)
 }
 if(idx>=2)footprint(0,3.045,6.98,2.18)
 }
}


;
{
 // Southern arrival road. Twin brick pylons span the approach.
 const p=group(scene,0,0,113),B=(m,...args)=>box(p,m,...args),C=(m,...args)=>cyl(p,m,...args)
 const terracotta=finish('mortar',0xad4924),sand=finish('mortar',0xffce88),cream=0xffedbd,iron=0x313734,bronze=0xa98143,red=0x992819
 const leafG=new T.DodecahedronGeometry(1,0),petal=new T.IcosahedronGeometry(1,0)
 function tuft(x,y,z,rx,ry,rz,tint){
 let q=mesh(p,leafG,tint,x,y,z,.05,x,.15);q.scale.set(rx,ry,rz)}
 const flower=(x,y,z,r,m)=>mesh(p,petal,m,x,y,z).scale.setScalar(r)
 for(let s of [-1,1]){
 const x=s*4.68
 block(x,113,1.54,1.66)
 B(terracotta,x,2.63,0,1.05,5.21,1.12)
 for(let [h,d,w,c] of [[.17,.36,1.56,iron],[.42,.17,1.37,sand],[.66,.32,1.27,red],[.87,.13,1.38,sand],[3.94,.13,1.27,sand],[4.11,.21,1.43,red],[4.29,.19,1.56,sand],[5.54,.18,1.38,sand],[5.72,.18,1.6,red]])
 B(c,x,h,0,w,d,w)
 for(let t of [-1,1]){
 B(sand,x,2.42,t*.57,.69,2.64,.04)
 B(terracotta,x,2.42,t*.601,.51,2.46,.032)
 for(let j=-1;j<=1;j++)B(cream,x+j*.142,2.43,t*.63,.039,2.19,.028)
 B(cream,x,5.03,t*.563,.61,.61,.049,0,0,Math.PI/4)
 C(bronze,x,5.03,t*.612,.225,.225,.058,18,PI/2)
 }
 C(terracotta,x,6.08,0,.155,.81,.63,8)
 C(bronze,x,6.51,0,.076,.194,.283,12)
 C(iron,x,7.09,0,.017,.026,1.24)
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,.03,0,0,-.61,0,s*1.14,-.29,.12],3));g.computeVertexNormals()
 const saffron=glow(0xff6507,.36);saffron.side=T.DoubleSide;mesh(p,g,saffron,x,7.62,0).userData.flag=true
 // Walled flowerbeds, bushes and avenue trees beside the gate.
 B(sand,s*8.4,.38,0,6.54,.78,.34);B(red,s*8.4,.79,0,6.64,.083,.43)
 B(terracotta,s*8.36,.209,.76,6.16,.412,.94)
 block(s*8.36,113.45,6.3,1.65)
 for(let i=0;i<15;i++){
 const u=s*(5.61+i*.403)
 tuft(u,.691,.78,.41,.37,.39,i%2?0x45803d:0x6e9038)
 for(let j=0;j<3;j++)flower(u+.11*(j-1),.99-.09*(j%2),.885+.06*j,.074,j%2?0xf59d19:0xffda36)}
 for(let i=0;i<3;i++){
 let h=4.35+i*.54,xx=s*(6.92+i*2.22)
 v8TreeSlots.push([xx,112.49,h+1.05,"gate"]);block(xx,112.49,.28,.28)
 }
 }
 B(terracotta,0,4.97,0,8.41,1.18,.612)
 for(let y of [4.342,5.598])B(sand,0,y,0,8.78,.15,.89)
 B(red,0,5.726,0,8.94,.117,1.07)
 banner(p,'खाकटा गावात आपले स्वागत आहे',0,4.977,.324,8.012,1.047,'#87211d','#fff2c8')
 let back=group(p,0,0,0);back.rotation.y=PI
 banner(back,'धन्यवाद   •   पुन्हा भेटूया',0,4.977,.324,8.012,1.047,'#87211d','#fff2c8')
 for(let i=0;i<3;i++){
 const x=(i-1)*2.61;C(glow(0xffd788,4),x,4.249,.28,.101,.081,.044,12);lit(p,x,4.11,.52,0xffc369,4,4)
 for(let j=0;j<28;j++)flower(x-1.295+2.61*j/28,4.265-.289*Math.sin(PI*j/28),.419,.064,j%4?0xff8e17:0xeecd37)}
 // Auto stand with covered waiting area, marked bays and three rickshaws
 let q=group(scene,-13,0,121.74)
 const D=(m,...args)=>box(q,m,...args)
 D(0x827c70,0,.011,-.5,10.42,.076,5.21)
 D(0x4f473e,0,.096,-2.5,10,.14,.9)
 D(0x12765f,0,2.772,-.76,10.41,.184,4.48,-.064)
 D(0xffcb39,0,2.664,1.44,10.45,.254,.123)
 D(iron,0,2.88,1.43,5.01,.647,.137)
 banner(q,'खाकटा  •  ऑटो रिक्षा थांबा',0,2.875,1.51,4.86,.565,'#132923','#ffd25a')
 for(let i=-1;i<=1;i++){
 let x=i*3.12
 let car=autoRickshaw(-13+x,121.68,.183);car.position.y=.054
 block(-13+x,121.68,1.92,2.91)
 D(glow(0xffefa7,2.6),x,2.637,-.5,.81,.043,.134)
 lit(q,x,2.55,.33,0xffeeba,2.34,4)
 }
 for(let i=-1.5;i<=1.5;i++){
 let x=i*3.12
 D(cream,x,.061,.015,.057,.009,3.75)
 for(let z of [-2.51,1.28]){
 D(iron,x,1.423,z,.095,2.79,.095)
 for(let j=0;j<3;j++)D(0xffcc33,x,.23+j*.31,z,.101,.154,.101)
 block(-13+x,121.74+z,.12,.12)}
 }
 block(-13,119.25,10,.94)
 for(let s of [-1,1]){
 let x=20*s
 block(x,121,.4,.4)
 C(iron,x,2.36,8,.052,.105,4.76)
 B(iron,x,4.57,8.54,.093,.119,1.14)
 B(glow(0xffe199,3.6),x,4.46,9,.36,.066,.36)
 lit(p,x,4.34,9,0xffd89b,9,7)}
}
{
 const p=group(scene,12,0,121)
 const B=(m,...args)=>box(p,m,...args),red=0xbd2d1d,ivory=0xffecbd,steel=0x374047
 B(0xa59689,0,.11,0,5.7,.23,2.02)
 B(0xc1b8a8,0,.05,1.18,4,.11,.38)
 B(ivory,0,1.26,-.83,5.43,2.34,.14)
 B(red,0,.57,-.738,5.46,.65,.046)
 for(let s of [-1,1]){
 B(red,2.64*s,1.36,.74,.117,2.31,.117)
 B(steel,2.64*s,1.39,-.1,.064,.067,1.74)
 B(steel,1.86*s,.418,-.37,.16,.38,.56)
 B(ivory,2.64*s,1.99,-.1,.08,.73,1.72)
 B(red,2.64*s,1.98,-.1,.102,.115,1.72)}
 B(0x70462d,0,.65,-.37,4.61,.093,.54)
 B(0x785032,0,.98,-.66,4.61,.32,.079,-.06)
 B(red,0,2.49,0,5.86,.14,2.35)
 B(ivory,0,2.54,1.1,5.84,.42,.15)
 banner(p,'एस. टी. बस थांबा  •  खाकटा',0,2.54,1.19,4.15,.41,'#bc261c','#fff8e2')
 banner(p,'महाराष्ट्र राज्य मार्ग परिवहन महामंडळ',0,1.86,-.727,4.94,.43,'#ffeabd','#b11e11')
 lit(p,0,2.31,.03,0xffe9b3,4,4)
 for(let i=0;i<2;i++)B(glow(0xffeec9,2),i*2.5-1.25,2.395,.1,1.23,.029,.064)
 block(12,120.57,5.6,1.19)
 for(let s of [-1,1])block(12+s*2.64,121.37,.16,1)
}


;
{
const ball=new T.SphereGeometry(1,10,8),oval=(p,c,x,y,z,w,h,d,...rot)=>{let o=mesh(p,ball,c,x,y,z,...rot);o.scale.set(w,h,d);return o}
const iron=0x303033,rope=0x9f6835
// Paired municipal bins
for(let [a,b,r] of [[-9.4,-9,0],[4.25,13,-.56],[19,42,0],[-36,-46,0],[67,-20,.3],[56,-17,0],[-58,44,0]]){
 let p=group(scene,a,0,b);p.rotation.y=r;block(a,b,1.29,.6)
 for(let x of [-.64,0,.64])box(p,iron,x,.59,0,.047,1.19,.045)
 for(let h of [.32,1.06])box(p,iron,0,h,0,1.36,.044,.52)
 for(let s of [-1,1]){
 let x=s*.32,c=s===1?0x01885e:0x164bc0
 cyl(p,c,x,.7,0,.301,.242,.78,8)
 oval(p,c,x,1.07,0,.285,.29,.26)
 oval(p,0x191920,x,1.135,.18,.195,.135,.082)
 box(p,c,x,1.073,0,.615,.07,.59)
 banner(p,s<0?'सुका कचरा':'ओला कचरा',x,.82,.277,.438,.157,'#f8efdd','#161818')
 banner(p,'USE ME',x,.605,.258,.345,.118,'#801f28','#fff8ce')}}
for(let [x,z] of [[47,-28],[-49,-40],[20,6],[-76,-4],[75,27],[50,-60]]){
 let p=group(scene,x,0,z)
 cyl(p,timber,0,1.1,0,.041,.043,2.35)
 box(p,timber,0,1.97,0,2.2,.06,.061)
 cyl(p,0xb9a384,0,1.6,0,.23,.357,.994,13)
 for(let s of [-1,1])cyl(p,0xc8b18c,.48*s,1.911,0,.131,.162,.78,10,0,0,s*1.41)
 oval(p,0x7e3624,0,2.37,0,.279,.294,.241)
 cyl(p,0xd88a40,0,2.59,0,.35,.36,.062)
 cyl(p,0xc68436,0,2.68,0,.134,.255,.196)
 for(let s of [-1,1])oval(p,0xffefb9,.106*s,2.41,.217,.041,.04,.015)
 for(let j=-4;j<=4;j++)box(p,iron,j*.028,2.26+j*j*.003,.22,.028,.02,.025)
 box(p,0xb63920,.16,1.891,.203,.146,.53,.033,0,0,.24)
}
// Old valve radio by tea stall
let radio=group(scene,-3.84,0,2.46);radio.rotation.y=PI/2
box(radio,timber,0,.83,0,1.09,.082,.72)
for(let x of [-.44,.44])for(let z of [-.27,.27])box(radio,timber,x,.41,z,.069,.83,.058)
box(radio,0x662c13,0,1.11,0,.853,.484,.29)
box(radio,0xd5ac6d,-.13,1.105,.154,.485,.38,.029)
for(let j=0;j<18;j++)box(radio,0x3f2919,j*.026-.35,1.105,.171,.015,.36,.014)
for(let y of [1.002,1.162])cyl(radio,iron,.271,y,.186,.059,.063,.084,18,PI/2)
box(radio,glow(0xffb536,1.7),.266,1.288,.158,.21,.044,.028)
rod3(radio,iron,-.28,1.35,0,-.529,2,0,.008)
block(-3.84,2.46,.75,1.11)
// Produce stalls
for(let [x,z,name] of [[7,-9.25,'फळे • आंबा • संत्री'],[11,-10,'ताजी भाजी'],[-7,-9.25,'भाजी मंडई']]){
 let p=group(scene,x,0,z)
 banner(p,name,0,2.24,.89,2.69,.4,'#174539','#ffecab')
 for(let a of [-1,1]){box(p,timber,0,.55,a*.54,2.56,.38,.072)
 for(let i=0;i<4;i++)box(p,0xcd8750,0,.389+i*.096,a*.585,2.55,.018,.011)}
 for(let j=0;j<3;j++){
 for(let t of [-1,1])box(p,timber,(j-1)*.84+.408*t,1.08,0,.033,.215,1.11)
 for(let i=0;i<16;i++){
 let c=(x===7?[0xcd2423,0xffad1a,0x87af36]:[0xea4627,0x7d406a,0x488b31])[j]
 oval(p,c,(j-1)*.84+(i%4-1.5)*.167,1.21,Math.floor(i/4)*.2-.31,.092,.098,.104)}
 banner(p,['₹ ४०','₹ ६०','₹ ३०'][j],(j-1)*.84,1.064,.589,.52,.196,'#ffdd8b','#24160d')}}
 // Banyan with aerial roots
let banyan=group(scene,-49,0,-9)
let wood=finish('wood',0x66442c)
block(-49,-9,1.75,1.64)
cyl(banyan,wood,0,2.89,0,.44,.85,5.92,16)
rod3(banyan,wood,0,4.91,0,4.96,5.33,0,.23)
const shape=new T.DodecahedronGeometry(1,0)
for(let i=0;i<15;i++){
 let a=i*2.4,X=Math.sin(a),Z=Math.cos(a),r=3.6+1.6*Math.sin(i*3)
 rod3(banyan,wood,.3*X,3.1,0,r*X,6.32,r*Z,.19)
 rod3(banyan,wood,.4*X,3.7,Z*.383,1.226*X,0,1.19*Z,.145)
 for(let j=0;j<8;j++){
 let q=mesh(banyan,shape,[0x41672b,0x456c23,0x708925,0x315d20][(i+j)%4],X*r+Math.cos(j)*1.65,6.77+Math.sin(j*3+i),Z*r+Math.sin(j)*1.76,i,j,0)
 q.scale.set(1.7,1.01,1.65);q.userData.flag=true
 if(X<.3||Math.abs(Z)>.5)rod3(banyan,wood,X*r+j*.04,6.332,Z*r,X*r+.13+j*.039,1.77+1.46*Math.sin(j+i),Z*r,.024)
 }}
banyan.clear();v8TreeSlots.push([-49,-9,8.4,"grove"]);
for(let i=0;i<7;i++)box(scene,0xded5bb,-2.06+i*.692,.029,-7.37,.33,.008,1.25)
}

// Khakata ghat. All road, terrain and wheel heights reference the same profile.
const peakTemple=[-168,-75],summitLake=[-184,-66,9.7,13],hillRoad=[]
const hillStops=[['Ghat road',-101,-50,1.57,.073],['Hill Mandir',-168,-62,0,.182],['Summit lake',-171,-63,1.37,-.108],['Village overlook',-147,-61,-1.85,-.277]]
let ridgeSample
function ridgeHeight(x,z){return ridgeSample(x,z)}
{
 const curve=new T.CatmullRomCurve3([[-95,-50],[-111,-50],[-125,-40],[-121,-17],[-138,2],[-157,9],[-178,3],[-185,-14],[-204,-27],[-210,-50],[-205,-77],[-211,-100],[-190,-121],[-169,-114],[-146,-121],[-131,-107],[-133,-90],[-149,-85],[-155,-69],[-162,-63]].map(([x,z])=>new T.Vector3(x,0,z)))
 const len=curve.getLength(),count=Math.ceil(len/.89),alt=[],S=Math.sin,C=Math.cos
 const clip=t=>Math.min(1,Math.max(0,t)),ease=t=>clip(t)**2*(3-2*clip(t)),lerp=(a,b,t)=>a+(b-a)*t
 let sd=7253;const rnd=()=>((sd=Math.imul(sd,16807)>>>0)/4294967296)
 curve.arcLengthDivisions=1200;curve.updateArcLengths()
 curve.getSpacedPoints(count).forEach(({x,z},i)=>{
  hillRoad.push([x,z]);let s=clip((i*len/count-9)/(len-34))
  alt.push(53*(s-.045*Math.sin(2*PI*s)))
 })
 const nearest=(x,z)=>{
 let d=Infinity,j=0
 for(let i=0;i<hillRoad.length;i++){
 const p=hillRoad[i],u=x-p[0],v=z-p[1],q=u*u+v*v
 if(q<d){d=q;j=i}}
 let h=alt[j]
 for(let k of [j-1,j+1])if(k>=0&&k<=count){
 let a=hillRoad[j],b=hillRoad[k],u=b[0]-a[0],v=b[1]-a[1],f=clip(((x-a[0])*u+(z-a[1])*v)/(u*u+v*v))
 let D=(x-a[0]-u*f)**2+(z-a[1]-v*f)**2
 if(D<d){d=D;h=lerp(alt[j],alt[k],f)}}
 return [Math.sqrt(d),h]}
 const basin=(x,z)=>Math.hypot((x+184)/9.7,(z+66)/13)+.029*S(z*1.1)+.042*S(z*.52+x)
 const hill=(x,z,D,H)=>{
 let u=(x+169)/65,v=(z+67)/103,dist=Math.sqrt(u*u+v*v),wave=3.5*S(x*.136+z*.12)+3*C(z*.215-x*.06)+1.4*S(z*.37+x*.31)+.55*S(x*1.17-z*.84)
 let high=53*ease((1.01-dist)/.73)+wave*ease((1.08-dist)*4)
 high*=ease((-102-x)/26)*ease((x+235)/23)
 let table=ease((34-Math.hypot(x+170,(z+65)*1.23))/8)
 high=lerp(Math.max(0,high),53,table)
 high=lerp(H,high,ease((D-4.85)/16))
 high=lerp(high,53,ease((1.48-basin(x,z))/.37))
 high-=1.2*ease((1.05-basin(x,z))/.25)
 return Math.max(0,high)}
 const dx=134,dz=218,stride=dx+1,pos=[],idx=[],colors=[]
 for(let j=0;j<=dz;j++)for(let i=0;i<=dx;i++){
 let x=i-235,z=j-175,[d,h]=nearest(x,z),y=hill(x,z,d,h),b=basin(x,z),n=i+j*stride
 pos.push(x,y,z)
 let steep=Math.abs(y-(i?pos[n*3-1]:y))+Math.abs(y-(j?pos[(n-stride)*3+1]:y))
 let shade=new T.Color(steep>1.66?0x837467:b<1.085||d<4.2?0xae9567:0x68843d)
 shade.multiplyScalar(.78+.24*rnd()+.19*S(z*.14)*S(x*.44));colors.push(shade.r,shade.g,shade.b)
 if(i&&j&&inland(x-.5,z-.5))idx.push(n-stride-1,n-1,n,n-stride-1,n,n-stride)
 }
 function surface(pos,idx,m,colors){
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 if(colors)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(idx);g.computeVertexNormals();mesh(scene,g,m,0,0,0)}
 surface(pos,idx,0xffffff,colors)
 ridgeSample=(x,z)=>{
 if(x<=-235||x>=-101||z<=-175||z>=43)return 0
 const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j,k=i+235+(j+175)*stride,y=q=>pos[(k+q)*3+1]
 return y(0)*(1-Math.max(u,v))+y(stride+1)*Math.min(u,v)+y(1)*Math.max(0,u-v)+y(stride)*Math.max(0,v-u)
 }
 const across=(i,r)=>{
 let p=hillRoad[i],a=hillRoad[Math.max(0,i-1)],b=hillRoad[Math.min(count,i+1)],u=b[0]-a[0],v=b[1]-a[1],m=Math.hypot(u,v)
 return [p[0]-r*v/m,p[1]+r*u/m]}
 function path(a,b,h,c,dashed=false){
 let vert=[],ix=[]
 for(let i=0;i<=count;i++){
 for(let w of [a,b]){let [x,z]=across(i,w);vert.push(x,ridgeHeight(x,z)+h,z)}
 let n=i*2;if(i&&(!dashed||i%7<3))ix.push(n-2,n-1,n,n,n-1,n+1)}
 surface(vert,ix,c)}
 // Ground-conforming, asphalt and gravel shoulders with worn road paint.
 path(-3.81,3.81,.027,finish('block',0x8a806f))
 path(-3.46,3.46,.038,mat(0x44484a,.94,6))
 path(-.055,.055,.051,0xdfc17e,true)
 for(let s of [-1,1]){
 path(s*3.13-.046,s*3.13+.046,.051,0xe4dfcb)
 for(let i=17;i<count-27;i+=6){
 if(i%72<15)continue
 let [x,z]=across(i,s*3.72)
 box(scene,0xded3b3,x,alt[i]+.32,z,.284,.75,.284)
 box(scene,0x191c20,x,alt[i]+.49,z,.30,.176,.30)
 box(scene,0xff9621,x,alt[i]+.59,z,.31,.063,.31)
 }}
 // Shore is a closed retaining wall with steel tube rails. Keep the temple/plaza side clear.
 const [lakeX,lakeZ]=summitLake,waterY=52.87,shore=[];
 for(let i=0;i<=112;i++){
  const a=(i%112)*PI/56,dx=S(a)*11.1,dz=C(a)*14.9;
  // Follow the visible shoreline rather than the outer (mostly buried) water mesh.
  let wet=0;
  for(let f=.25;f<=1;f+=.0125)if(ridgeHeight(lakeX+dx*f,lakeZ+dz*f)<waterY+.009)wet=f;
  const f=Math.min(1.022,wet+.054),x=Math.min(-174.42,lakeX+dx*f),z=lakeZ+dz*f;
  shore.push([x,Math.max(waterY+.08,ridgeHeight(x,z)),z]);
 }
 let pool=mesh(scene,new T.CircleGeometry(1,80),mat(0x258a86,.27),lakeX,waterY,lakeZ,-PI/2);pool.scale.set(11.1,14.9,1);
 function rim(offsetA,offsetB,raiseA,raiseB,material){
  const verts=[],ix=[];
  for(let i=0;i<shore.length;i++){
   const [x,y,z]=shore[i],d=Math.hypot(x-lakeX,z-lakeZ),u=(x-lakeX)/d,v=(z-lakeZ)/d;
   const grain=((i%112)*53%17-8)*.009;
   for(const [offset,raise] of [[offsetA,raiseA],[offsetB,raiseB]])verts.push(x+offset*u,y+raise+grain,z+offset*v);
   if(i){const n=i*2;ix.push(n-2,n-1,n,n,n-1,n+1)}
  }
  surface(verts,ix,material);
 }
 const stoneSide=mat(0x74665b,.94),stoneCap=mat(0xa99a86,.91),galvanized=mat(0x9da8a5,.66);
 // Both faces need to render when observed from the ground or in Eagle View.
 const double=m=>{const q=m.clone();q.side=T.DoubleSide;return q;};
 rim(-.24,-.24,-.38,.40,double(stoneSide));
 rim( .24, .24,-.31,.40,double(stoneSide));
 rim(-.24, .24,.40,.40,double(stoneCap));
 rim(.01,.01,.83,.94,double(galvanized));
 rim(.01,.01,1.12,1.20,double(galvanized));
 const posts=new T.InstancedMesh(new T.BoxGeometry(.092,.84,.092),galvanized,37),pm=new T.Matrix4();
 let pi=0;
 for(let i=0;i<shore.length-1;i++){
  const [x,y,z]=shore[i],[u,v,w]=shore[i+1],d=Math.hypot(u-x,w-z),n=Math.ceil(d/.49);
  for(let j=0;j<n;j++){
   const f=(j+.5)/n;block(lerp(x,u,f),lerp(z,w,f),.53,.53);
  }
  if(i%4===0)posts.setMatrixAt(pi++,pm.makeTranslation(x,y+.81,z));
 }
 posts.count=pi;posts.computeBoundingSphere();posts.receiveShadow=true;posts.name='Summit lake safety rail';scene.add(posts);
 // Keep a rear basin fallback for teleports/saved poses while the continuous rim protects live movement.
 for(let i=-8;i<=8;i++)block(lakeX+i,lakeZ,1.03,24*Math.sqrt(1-(i/9.55)**2));
 const stones=new T.DodecahedronGeometry(1,0),rockBatch=new T.InstancedMesh(stones,mat(0xffffff,.93),155),rockPose=new T.Object3D();
 let rocks=0,trees=0;
 function rock(m,x,y,z,w,h,d){
  if(rocks>=rockBatch.instanceMatrix.count)return;
  rockPose.position.set(x,y,z);rockPose.rotation.set(.08,rnd()*6,0);rockPose.scale.set(w,h,d);rockPose.updateMatrix();
  rockBatch.setMatrixAt(rocks,rockPose.matrix);rockBatch.setColorAt(rocks++,new T.Color(m));
 }
 for(let i=0;i<29;i++){
  const a=rnd()*PI*2,r=.997+rnd()*.04,x=lakeX+9.7*r*S(a),z=lakeZ+13*r*C(a);
  rock(0x938779,x,ridgeHeight(x,z)-.14,z,.35+rnd()*.40,.30,.32+rnd()*.34);
 }
 // Use the existing, tiled village tree pack instead of hand-built cone pyramids.
 const treeLimit=kh47Mobile?28:48;
 for(let i=0;i<720;i++){
  const x=-227+rnd()*119,z=-148+rnd()*168,y=ridgeHeight(x,z);
  if(!inland(x,z)||y<1||nearest(x,z)[0]<6.6||basin(x,z)<1.21||x>-176&&z>-83&&z<-45)continue;
  if(i%3===0){
   rock(0x756e62,x,y-.42,z,1.65,.93+rnd()*1.34,1.7);continue;
  }
  const h=2.8+rnd()*4.4;
  if(trees>=treeLimit||Math.abs(ridgeHeight(x+1,z)-y)>.92||Math.abs(ridgeHeight(x,z+1)-y)>.92||v8TreeSlots.some(p=>p[3]==='ghat'&&Math.hypot(x-p[0],z-p[1])<5.2))continue;
  v8TreeSlots.push([x,z,h,'ghat']);trees++;block(x,z,.38,.38);
 }
 rockBatch.count=rocks;rockBatch.computeBoundingSphere();rockBatch.receiveShadow=true;rockBatch.name='Ghat rock clusters';scene.add(rockBatch);
 // Mandir with stepped shikhara.
 const temple=group(scene,-168,53,-75),rust=0xb64c21,cream=0xffd193,gold=0xf7a72d
 const B=(...a)=>box(temple,...a),Y=(...a)=>cyl(temple,...a)
 block(-168,-75,5.42,5.52)
 B(0x655448,0,.2,0,5.52,.46,5.4)
 B(cream,0,1.81,-.97,4.31,2.84,3.04)
 B(0x35190b,0,1.49,.58,1.54,2.21,.08)
 for(let s of [-1,1]){
 for(let z of [.83,2.11]){
 Y(rust,s*1.89,1.76,z,.173,.225,2.69,10)
 for(let y of [.64,.92,2.6,2.9])Y(gold,s*1.89,y,z,.253,.25,.115,10)}
 B(rust,s*.825,1.56,.644,.154,2.34,.174)
 for(let j=0;j<4;j++)Y(glow(0xff9f17,2.4),s*1.22,.53,.99+j*.46,.096,.04,.11,8)
 }
 for(let j=0;j<3;j++)B(0xbe865b,0,.071*(3-j),2.88+j*.29,3.41,.142*(3-j),.34)
 B(rust,0,3.17,0,5.36,.42,5.44)
 B(cream,0,3.45,0,5.55,.158,5.62)
 banner(temple,'श्री महादेव मंदिर',0,3.118,2.75,3.22,.562,'#9c3515','#fff7c3')
 for(let j=0;j<9;j++){
 let w=2.29-j*.20
 Y(j%2?rust:0xee7933,0,3.66+.34*j,-.64,w-.26,w,.37,8)
 Y(cream,0,3.53+.34*j,-.64,w+.03,w+.06,.078,8)}
 Y(gold,0,6.98,-.64,.063,.48,.94,10);Y(0x513e2b,0,7.91,-.64,.026,.026,1.83)
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,8.78,-.64,0,7.94,-.64,2,8.49,-.64],3));g.computeVertexNormals()
 let saffron=glow(0xff6512,.18);saffron.side=T.DoubleSide;mesh(temple,g,saffron,0,0,0)
 Y(gold,0,2.59,2.07,.133,.29,.38,14);Y(gold,0,2.31,2.07,.044,.055,.255)
 lit(temple,0,2.36,1.11,0xffae39,8,4)
 // Open panoramic rail.
 for(let i=0;i<9;i++){
 let z=-68+i*1.5,y=ridgeHeight(-144,z)
 box(scene,0x7c4830,-144,y+.415,z,.114,.854,.114)
 if(i<8)for(let h of [.34,.77])rod3(scene,0xad7b4d,-144,y+h,z,-144,ridgeHeight(-144,z+1.5)+h,z+1.5,.043)}
 const sign=group(scene,-111,.12,-54.5);sign.rotation.y=PI/2
 box(sign,0x433b28,0,.99,0,.11,2.04,.11)
 banner(sign,'महादेव घाट  ↑',0,1.58,.092,3,.657,'#245a45','#ffeed1')
}

// Gawarguru Farms — farmyard opens south onto the village road.
{
 const brown=finish('wood',0x9c542c),wheat=0xf3dc99,tea=0x114632,clay=0xac4826
 const S=(c,...a)=>box(scene,c,...a)
 S(mud,149.5,-.11,-72,86,.18,97)
 // Fenced perimeter with an open, drive-through gate.
 for(const [x1,z1,x2,z2] of [[107,-25,140,-25],[148,-25,192,-25],[107,-25,107,-120],[107,-120,192,-120],[192,-120,192,-25]]){
 const n=Math.ceil(Math.hypot(x1-x2,z1-z2)/3.4)
 for(let j=0;j<=n;j++)S(brown,x1+(x2-x1)*j/n,.61,z1+(z2-z1)*j/n,.136,1.25,.136)
 for(let h of [.43,.92])S(brown,(x1+x2)/2,h,(z1+z2)/2,.07+Math.abs(x1-x2),.099,.07+Math.abs(z1-z2))
 block((x1+x2)/2,(z1+z2)/2,Math.abs(x1-x2)+.12,Math.abs(z1-z2)+.12)}
 for(let x of [140,148]){
 S(wheat,x,2.33,-25,.55,4.66,.64)
 for(let h of [.23,.58,3.36,4.72])S(h===.58?tea:clay,x,h,-25,.71,.19,.77)
 S(clay,x,.2,-25,.76,.39,.79);block(x,-25,.81,.85)
 for(let j=0;j<5;j++)cyl(scene,j%2?0xed8420:0xffdc33,x,.44+j*.12,-24.56,.112,.127,.125,10)}
 S(tea,144,4.05,-25,8.06,1.31,.42)
 banner(scene,'GAWARGURU FARMS',144,4.217,-24.766,7.17,.777,'#123e2d','#ffebae')
 banner(scene,'फळबाग   •   खाकटा   •   शेती',144,3.812,-24.758,4.43,.37,'#75441e','#fff4c0')
 for(let s of [-1,1])S(clay,144,4.94,-25+s*.477,9.32,.13,1.06,s*.374)
 for(let j=0;j<39;j++){const x=139.49+j*.236;for(let s of [-1,1])rod3(scene,0xce6231,x,5.16,-25,x,4.79,-25+s*.991,.045)}
 for(let u of [141,144,147]){S(glow(0xffc682,3.2),u,3.365,-25,.24,.067,.14);lit(scene,u,3.2,-24.06,0xffbc79,6,5)}
 // Pump house and produce grading shed.
 for(let j=0;j<2;j++){
 const x=j?186:116,z=j?-36:-29
 S(0xd4b879,x,.1,z,8,.22,5); S(0xeacc85,x,1.489,z-1.8,7.9,2.85,.22)
 for(let s of [-1,1]){
 S(clay,x,3.11,z+1.21*s,8.72,.15,2.72,.30*s)
 for(let r of [-1,1])S(brown,x+3.5*r,1.51,z+s*1.82,.17,2.96,.17)}
 for(let h of [.52,.83])S(brown,x,h,z+1.74,7.2,.293,.78)
 for(let q=0;q<9;q++){let u=x-2.92+q*.72
 S(q%2?0xe69436:0x307153,u,1.09,z+1.74,.69,.236,.62)
 for(let i=0;i<6;i++)cyl(scene,[0xffb516,0xff6f04,0xc62123][q%3],u-.205+i%3*.20,1.24,z+1.59+Math.floor(i/3)*.25,.068,.102,.151,7)}
 banner(scene,j?'ऊस • रसवंती':'फळ विक्री केंद्र',x,2.44,z+2.15,4.67,.61,'#6b2915','#fff5c4')
 block(x,z,8,4.88)}
 // Cross paths, furrows and irrigation lines.
 for(let [i,label] of ['आंबा  •  Mango','संत्री  •  Orange','केळी  •  Banana','पेरू  •  Guava','डाळिंब  •  Pomegranate','ऊस  •  Sugarcane'].entries()){
 let x=i%2?164:124,z=-46-28*Math.floor(i/2),a=x+(i%2?-1:1)*13.77,b=z+11.3
 S(0xa97035,x,-.038,z,30,.073,23)
 for(let u=-12;u<=12;u+=3){
 S(i===5?0x737223:0x84622c,x+u,.016,z,2.44,.067,22)
 S(0x242623,x+u+.27,.071,z,.042,.042,22)}
 for(let s of [-1,1])S(brown,a+s*1.02,.678,b,.084,1.35,.076)
 banner(scene,label,a,1.122,b+.076,2.57,.52,'#214c29','#fff3bf')
 S(tea,a,1.122,b,2.595,.561,.103);block(a,b,2.57,.104)
 if(i!==5)for(let r=-12;r<=12;r+=6)for(let k=-9;k<=9;k+=6)block(x+r,z+k,.36,.36)}
}

{
// Group homes along village lanes. Keep a clear path from every porch to a road.
let sd=22713
const R=()=>((sd=Math.imul(sd,1664525)+1013904223>>>0)/4294967296)
for(let [w,pts] of trails.slice(0,14)){
 for(let i=11;i<pts.length-6;i+=13+Math.floor(R()*10)){
 let [x,z]=pts[i],[x0,z0]=pts[i-1],a=Math.atan2(x-x0,z-z0)
 for(let side of [1,-1]){
 let yaw=a+side*PI*.5,offset=8.8+R()*3.3,u=x-Math.sin(yaw)*offset,v=z-Math.cos(yaw)*offset
 if(Math.hypot(u+31,v+60)<15||!inland(u,v)||v>102||u<-125||v< -103||u< -99&&v<28||u>100&&v< -14||Math.abs(u)<98&&v<49||v>95&&Math.abs(u)<24||R()<.18||roadNear(u,v,5.7)||blocks.some(([a,b,c,d])=>Math.abs(u-a)<c+6&&Math.abs(v-b)<d+6))continue
 if(Math.hypot(u-154.54025899377723,v-9.788071507312885)<.6){
  const ox=u,oz=v;u=-69;v=103;yaw=PI;villagePower.relocated={from:[ox,oz],to:[u,v]};
 }
 let p=group(scene,u,0,v);p.rotation.y=yaw
 let wall=finish('mortar',pick([0xf8d278,0xdcd6b2,0x9dced2,0xf0b49d,0xe4d295])),tile=finish('roof',pick([0xac482d,0xb86142,0x784132])),h=2.8+.56*R()
 box(p,wall,0,h*.5,0,6,h,4.9)
 box(p,0x765039,0,.21,0,6.13,.44,5.05)
 for(let s of [-1,1]){
 box(p,tile,0,h+.43,s*1.49,6.68,.15,3.19,.34*s)
 for(let j=0;j<26;j++)box(p,0x98412b,j*.249-3.1,h+.515,s*1.49,.041,.046,3.19,.34*s)
 box(p,timber,1.85*s,1.75,2.47,1.2,1.12,.1)
 box(p,0x303433,1.85*s,1.75,2.53,.99,.98,.04)
 for(let j=-2;j<=2;j++)box(p,0x604027,1.85*s+j*.181,1.75,2.57,.028,1,.04)
 cyl(p,timber,s*2.65,1.36,3.45,.069,.082,2.7)
 for(let j=0;j<8;j++)box(p,wall,s*2.967,h+j*.11,0,.056,.12,4.9-j*.595)}
 box(p,tile,0,2.72,3.06,6.45,.094,1.58,.135)
 box(p,0x6b3526,0,1.28,2.55,1.11,2.31,.14)
 box(p,0xab9276,0,.129,3.09,6.21,.29,1.44)
 box(p,sunshine,0,2.57,2.59,.32,.089,.12)
 lit(p,0,2.3,3,0xffc678,2.3,4)
 block(u,v,6.9,6);outskirts.push([u,v,yaw]);sites.push([u,v,6]);
 houseDoors.push({x:u,z:v,angle:yaw,door:[u+Math.sin(yaw)*4.65,v+Math.cos(yaw)*4.65]})
 if(outskirts.length>=49)break
 }
 if(outskirts.length>=49)break}
 if(outskirts.length>=49)break}
 // Tree belts beyond the houses.
 const foliage=new T.DodecahedronGeometry(1),wood=0x553827
 for(let i=0;i<1280;i++){
 let u=R()*466-235,v=R()*317-175
 if((Math.abs(u)<101&&v<52&&v>-107)||u<-101&&v<30||u>104&&v<-17||v<-104&&Math.abs(u)<69||v>106&&Math.abs(u)<51||!inland(u,v)||roadNear(u,v,1.9)||blocks.some(([x,z,w,d])=>Math.abs(x-u)<w+2&&Math.abs(z-v)<d+2))continue
 let h=2+R()*4
 v8TreeSlots.push([u,v,h+1.05,"belt"])
 block(u,v,.24,.24)}
}

const pumpX=-5.36,pumpZ=-26.65
{
 const site=group(scene,-10.35,0,-25.25);site.rotation.y=PI/2
 const lime=finish('mortar',0xffdfaa),rust=finish('mortar',0xb04629),plinth=finish('block',0x998e7c),iron=finish('metal',0x48423b),steel=finish('metal',0x999fa2),dark=0x2b2119
 const B=(m,...a)=>box(site,m,...a),C=(m,...a)=>cyl(site,m,...a)
 B(plinth,1.94,.002,1.9,19.45,.054,10.85)
 B(earth,-1.28,.11,.24,11.38,.19,6.58)
 B(plinth,-1.28,.212,.24,11.42,.08,6.61)
 B(plinth,-1.2,.11,3.74,4,.16,.43)
 B(lime,-.08,2.56,-.51,8.46,4.75,4.98)
 B(lime,-5.61,2.13,-.88,2.74,3.79,4.38)
 block(-10.97,-23.95,5.33,11.32)
 sites.push([-10.97,-23.95,2])
 for(let [x,w,y,z,d] of [[-.08,9.31,5.05,-.25,5.95],[-5.74,3.19,4.11,-.73,5.18],[-.07,9.75,2.93,.24,6.49],[-5.78,3.02,2.79,-.56,5.21]]){
 B(lime,x,y,z,w,.14,d);B(rust,x,y+.072,z,w+.07,.088,d+.07)}
 for(let u of [-4.29,4.11]){
 B(rust,u,2.58,2.02,.277,4.91,.24)
 B(rust,u,1.52,3.14,.22,2.63,.22)
 B(lime,u,.403,3.14,.3,.309,.3)
 block(-7.21,-25.25-u,.25,.25)
 for(let y of [2.76,4.81])B(rust,u,y,2.31,.29,.28,.69)}
 B(rust,-6.86,1.51,1.47,.23,2.55,.28)
 B(rust,-.04,.39,2.008,8.23,.29,.076)
 for(let x of [-2.98,-5.71]){
 let z=x< -4?1.33:2.01
 B(dark,x,1.412,z,1.44,2.33,.081)
 for(let j=0;j<8;j++)B(timber,x+(j-3.5)*.159,1.36,z+.054,.154,2.204,.058)
 for(let j of [-1,1]){B(iron,x+j*.093,1.34,z+.101,.038,.237,.04)
 for(let h of [.64,1.95])B(iron,x+j*.529,h,z+.109,.188,.054,.04)}
 B(steel,x,1.23,z+.114,.29,.065,.053)}
 B(dark,2.89,1.5,2.009,2.04,2.51,.067)
 for(let i=0;i<13;i++)B(iron,2.89+(i-6)*.151,1.5,2.078,.031,2.44,.044)
 for(let y of [.38,1.28,2.64])B(iron,2.89,y,2.096,2.04,.044,.066)
 for(let i=0;i<6;i++)B(i%2?0xfff4cd:0xead8bf,2.125+i*.287,2.25-(i%3)*.066,2.142+i*.003,.328,.49,.009,0,0,.11*Math.sin(i*3))
 function sign(x,y,z,w,h,rows,bg='#ecc169',fg='#491e13',em=.75){
 const ratio=kh47Mobile?.5:1;
 let cv=document.createElement('canvas');cv.width=Math.round(1536*ratio);cv.height=Math.max(1,Math.round(1536*h/w*ratio))
 let k=cv.getContext('2d'),H=1536*h/w;k.scale(ratio,ratio);k.fillStyle=bg;k.fillRect(0,0,1536,H);k.strokeStyle=k.fillStyle=fg;k.lineWidth=8;k.strokeRect(10,10,1516,H-20)
 k.textAlign='center';k.textBaseline='middle'
 for(let [txt,mid,size] of rows){k.font='bold '+Math.round(H*size)+'px "Noto Sans Devanagari",Mangal,sans-serif';k.fillText(txt,768,mid*H,1450)}
 let tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4
 let m=new T.MeshBasicMaterial({map:tx});m.userData.em=em;mesh(site,new T.PlaneGeometry(w,h),m,x,y,z)}
 sign(-1.54,3.943,2.035,5.13,1.409,[['कार्यालय',.15,.153],['ग्राम पंचायत खाकटा',.51,.451],['K H A K A T A    •    महाराष्ट्र',.85,.131]])
 sign(2.48,3.943,2.037,2.71,1.409,[['स्वच्छ गाव',.234,.26],['सुंदर गाव',.547,.23],['आपले गाव • आपली जबाबदारी',.837,.109]],'#eac889','#782c15',.57)
 sign(-.01,1.967,2.02,2.73,.544,[['ग्रामसेवक कार्यालय',.54,.58]],'#f1d291','#573014',.46)
 sign(-.014,.97,2.061,2.98,1.016,[['सूचना फलक',.23,.26],['ग्रामसभा  •  पाणीपुरवठा  •  स्वच्छता',.55,.138],['कृपया परिसर स्वच्छ ठेवा',.8,.131]],'#e9b651','#532a1a',.51)
 B(iron,-5.64,3.409,1.327,.92,.341,.069)
 for(let i=0;i<5;i++)B(timber,-5.64,3.281+i*.061,1.374,.91,.024,.031)
 for(let i of [-1,1]){
 B(iron,i*.95,.468,2.905,.08,.46,.41)
 B(iron,i*.95,.867,2.717,.064,.74,.057)}
 for(let i=0;i<3;i++)B(timber,0,.731,2.736+i*.164,2.37,.084,.151)
 for(let i=0;i<2;i++)B(timber,0,.981+i*.181,2.732,2.37,.153,.064)
 block(-7.46,-25.25,.58,2.45)
 for(let x of [-2.71,2.36]){
 B(glow(0xffda96,2.4),x,2.812,2.53,1.03,.046,.072)
 lit(site,x,2.54,3.09,0xffc176,3.25,4.6)}
 // Concrete water tower with a switchback stair and steel gallery.
 const tower=group(site,7.98,0,-.36),cement=finish('block',0xbeb8a0),band=finish('mortar',0xa89c81)
 block(-10.71,-33.23,4.48,4.48)
 const tb=(m,...a)=>box(tower,m,...a),tc=(m,...a)=>cyl(tower,m,...a)
 const bar=(...a)=>rod3(tower,iron,...a)
 tc(plinth,0,.16,0,2.27,2.36,.309,36)
 for(let i of [-1,1])for(let j of [-1,1]){
 tb(cement,i*1.39,4.35,j*1.39,.294,8.4,.294)
 tb(band,i*1.39,.68,j*1.39,.51,.88,.51)}
 for(let y of [2.93,5.54,8.22])for(let s of [-1,1]){
 tb(cement,0,y,s*1.39,3.12,.263,.246)
 tb(cement,s*1.39,y,0,.246,.263,3.12)}
 for(let j=0;j<3;j++){
 let dir=j%2?-1:1,h=.375+j*2.63,z=(j%2?-.59:.59)
 for(let i=0;i<15;i++){
 let k=-1.59+i*.227
 tb(cement,k*dir,h+i*.175,z,.253,.19,.94)
 if(i%3===0)bar(k*dir,h+i*.175,z+.44,k*dir,h+i*.175+.92,z+.44,.021)}
 bar(-1.59*dir,h+.92,z+.44,1.59*dir,h+3.37,z+.44,.026)
 tb(band,1.939*dir,h+2.566,0,.713,.184,2.11)}
 tc(cement,0,8.38,0,2.72,2.45,.339,48)
 tc(band,0,8.569,0,2.72,2.72,.115,48)
 tc(cement,0,10.446,0,2.157,2.157,3.68,64)
 for(let y of [8.698,12.29])tc(band,0,y,0,2.217,2.217,.137,64)
 tc(cement,0,12.495,0,.86,2.19,.312,48)
 tc(iron,0,12.783,0,.595,.595,.32,28)
 for(let y of [8.89,9.347])mesh(tower,new T.TorusGeometry(2.649,.022,6,48),iron,0,y,0,PI/2)
 for(let i=0;i<24;i++){
 let a=i*PI/12;tc(iron,2.649*Math.sin(a),8.989,2.649*Math.cos(a),.023,.023,.848,6)}
 for(let s of [-1,1]){
 tc(iron,s*.29,10.86,2.238,.028,.028,4.557)
 tc(s===1?0x59666a:0x7f5940,s*1.67,4.282,-.65,.104,.104,8.499)}
 for(let i=0;i<15;i++)bar(-.29,8.942+i*.28,2.243,.29,8.942+i*.28,2.243,.021)
 for(let i=0;i<38;i++){
 let a=i*2.4,h=.313+1.9*Math.pow(Math.sin(i*16),4)
 let stain=tb(i%3?0x8c826e:0x786b51,2.159*Math.sin(a),12.2-h/2,2.159*Math.cos(a),.045+(i%4)*.032,h,.009)
 stain.rotation.y=a}
 lit(tower,0,8,2.73,0xffd084,6,8)
 // Hapsi pump, round basin, drain and water pot.
 const pump=group(scene,pumpX,.03,pumpZ);pump.rotation.y=.538
 block(pumpX,pumpZ,1.81,1.81)
 const pc=(m,...a)=>cyl(pump,m,...a)
 pc(plinth,0,.086,0,1.09,1.151,.169,44)
 pc(0x365656,0,.176,0,.951,.951,.022,44)
 mesh(pump,new T.TorusGeometry(1.018,.079,9,48),cement,0,.202,0,PI/2)
 pc(band,0,.219,0,.234,.424,.152)
 pc(steel,0,.764,0,.118,.146,1.012,16)
 for(let y of [.351,1.023,1.25])pc(iron,0,y,0,.164,.164,.047)
 box(pump,steel,0,1.531,0,.293,.563,.26,0,0,.084)
 rod3(pump,steel,.086,1.117,0,.553,1.16,0,.058)
 pc(steel,.553,1.093,0,.064,.064,.179)
 pc(iron,.553,1.005,0,.052,.052,.008)
 rod3(pump,iron,0,1.528,-.181,0,1.528,.181,.057)
 pc(steel,.56,.414,0,.246,.175,.44,24);pc(iron,.56,.636,0,.258,.258,.027,24)
 pc(0x4c8796,.56,.654,0,.222,.222,.012,24)
 lit(pump,.7,2.67,.93,0xffda9e,2.2,4)
}
point(-6.2,-25.8,'Gram Panchayat')

point(-3,1,'Kaka Chai');point(0,-14,'Shivaji Chowk');point(4,-24,'Gram Bank');point(-31,-53,'Ganesh Mandir');point(45,-17,'Farm trail');point(0,-72,'Forest road')
let mapOpen=false
// Painted atlas landmarks in a shared 100-unit coordinate system.
function miniature(k,type,x,y,size){
 k.save()
 k.translate(x,y);k.scale(size/100,size/100);k.translate(-50,-50)
 k.lineJoin='round';k.lineCap='round';k.globalAlpha*=.99
 const ink='#553c29',coal='#3d332b',timber='#955b38',cream='#fff1bf',sand='#dbb16e',blue='#4c7c87',red='#b84b31',leaf='#7d9242',gold='#edaf47',chalk='#fff8da',deep='#354d47'
 const paint=(p,c,s=ink,w=1.65)=>{if(c){k.fillStyle=c;k.fill(p)}if(s){k.strokeStyle=s;k.lineWidth=w;k.stroke(p)}}
 const path=(d,...a)=>paint(new Path2D(d),...a)
 const line=(d,s=ink,w=1.65)=>path(d,null,s,w)
 const rect=(a,b,w,h,...args)=>{let p=new Path2D();p.rect(a,b,w,h);paint(p,...args)}
 const oval=(a,b,r,h,...args)=>{let p=new Path2D();p.ellipse(a,b,r,h,0,0,Math.PI*2);paint(p,...args)}
 const wash=(a,b,w,c,d)=>{let g=k.createLinearGradient(a,b,a+w,b+w*.41);g.addColorStop(0,c);g.addColorStop(1,d);return g}
 function place(a,b,s,fn){k.save();k.translate(a,b);k.scale(s,Math.abs(s));fn();k.restore()}
 function shadow(a=53,b=80,w=44,h=11){k.save();k.translate(a,b);k.scale(w,h);let g=k.createRadialGradient(0,0,.3,0,0,1);g.addColorStop(0,'#422c26a3');g.addColorStop(1,'#492b2210');oval(0,0,1,1,g,null);k.restore()}
 function flag(a,b,t=false){line('M'+a+' '+b+'v-26',ink,1.95);place(a,b-26,1,()=>{
 if(t){for(let i=0;i<3;i++)place(0,i*3.9,1,()=>path('M0 0Q6 -3 16 0V4Q8 1 0 4Z',['#e58938',chalk,'#54813f'][i],null));oval(8,4.4,1.4,1.45,deep,null);line('M0 0Q6 -3 16 0V12Q8 9 0 12',ink,.9)}
 else path('M0 0Q8 3 19 -1L11 5L18 9Q9 12 0 9Z','#f17a24',ink,1.23)})}
 function bush(a,b,s){
 place(a,b,s,()=>{
 path('M-8 7Q-16 4 -11 -2Q-11 -9 -5 -8Q0 -15 6 -8Q13 -9 12 -2Q18 5 8 8Q1 13 -8 7Z',wash(-6,-7,17,'#bbc75c','#517036'), '#4d4c2a',1.4)
 path('M-10 2Q-7 -9 1 -9Q6 -9 7 -5L1 -5L-2 -1L-4 -3Z','#d3cd69aa',null)
 line('M-7 4q4 3 6 1M5 -1q2 3 6 2','#35542599',1.5)})}
 function tree(){
 shadow(55,90,30,8)
 path('M40 91Q46 81 44 65L23 44L46 58L50 35L53 62L75 42L58 64Q50 78 59 91L50 88Z',timber)
 line('M46 85L49 64L46 60',sand)
 for(let [a,b,r] of [[38,34,1.8],[62,32,1.7],[43,49,1.64],[67,46,1.48],[26,43,1.37],[48,22,1.41],[57,39,1.2],[37,30,.98]])bush(a,b,r)
 }
 function dome(a,b,r,col=chalk,shade='#b4ae93'){
 place(a,b,r/25,()=>{
 path('M-25 0Q-24 -22 0 -27Q24 -22 25 0Q0 10 -25 0Z',wash(-16,-18,34,col,shade))
 line('M-17 -6Q-14 -19 -2 -23',col,2);oval(0,1,26,5,shade)
 path('M-26 -1Q0 6 26 -1V4Q0 12 -26 4Z',col)
 line('M0 -27V-34');oval(0,-29,2.25,2.5,gold)})}
 function arch(a,b,w,h,c=deep){
 place(a,b,1,()=>{path('M0 0V-'+(h-w*.55)+'q0 -'+(w*.5)+' '+w*.5+' -'+w*.69+'q'+w*.5+' '+w*.19+' '+w*.5+' '+w*.69+'V0Z',c,ink,1.45)
 line('M2 -1V-'+(h-w*.54),sand,1.1)})}
 function tiles(c=red,d='#783b2b'){
 path('M5 35L30 15L87 28L67 50Z',wash(10,16,56,c,d))
 path('M87 28L97 40L67 50Z',d)
 for(let i=0;i<14;i++){let X=8+i*4.13;line('M'+X+' '+(35+i*.978)+'l'+(24-i*.286)+' -20','#64261e86',1.15)}
 for(let i=1;i<4;i++)line('M'+(6+i*5.6)+' '+(35-5*i)+'l58 13','#ffd17d69',1)
 line('M29 15L87 28','#743b26',3.9);line('M29 14L87 27','#ffc378',1.83)
 line('M5 35L67 50L97 40',ink,2.8)}
 function building(t){
 let flat=['home','clinic','panchayat'].includes(t),store=['market','shop'].includes(t)
 let wall=({school:'#efc060',home:'#fff8df',panchayat:'#efbe78',clinic:'#f7eed8',post:'#eac197',mill:'#d3b483'})[t]||'#e1bb88'
 path('M6 71L66 90L98 75L38 61Z','#aa8962')
 path('M10 70V34L65 47V86Z',wash(12,33,65,wall,flat?'#e6d4ab':'#cb8e58'))
 path('M65 47L86 28L94 38V72L65 86Z',flat?'#b6ac91':'#ab7550')
 path('M11 36L65 47L93 38V44L65 55L11 41Z','#503a284f',null)
 for(let j=0;j<2;j++){let X=70+j*13,Y=57-j*6;place(X,Y,1,()=>{path('M0 0L7 -3V9L0 12Z',deep);line('M3 0V8',sand,1)})}
 k.save();k.transform(1,.27,0,1,10,34)
 rect(0,32,55,4,t==='panchayat'?red:timber)
 if(t==='school'||t==='panchayat'){
 for(let X of [5,23,41]){arch(X,33,10,21,X===23?timber:deep);line('M'+(X+5)+' 18v13',gold,1)}
 for(let X of [0,18,36,53])rect(X,5,2,28,t==='school'?cream:red,ink,1.1)
 }else if(t==='home'){
 for(let X of [4,13])rect(X,13,6,10,deep)
 rect(23,5,16,29,coal);rect(41,12,13,22,'#e0ceb0')
 for(let X=24;X<39;X+=3)rect(X,6,.66,27,'#948574',null)
 for(let Y=14;Y<34;Y+=3)rect(42,Y,11,.64,'#90745e',null)
 }else if(store){rect(4,9,47,24,coal);rect(3,25,49,9,timber)}
 else {rect(21,13,13,21,timber);rect(24,15,7,19,coal)
 for(let X of [5,39]){rect(X,14,10,12,deep);rect(X-1,25,12,2,sand);line('M'+(X+5)+' 14v10',cream,.95)}}
 if(t==='clinic'||t==='post'||t==='panchayat'){
 rect(3,2,49,9,t==='post'?red:cream)
 if(t==='clinic'){rect(22,2,12,9,chalk,null);line('M28 2v9M24 6h8',red,3)}
 if(t==='post')path('M23 4L28 7L34 4V10H23Z',cream,null)
 if(t==='panchayat')for(let X=7;X<49;X+=3.4)rect(X,5,2.4,3,timber,null)}
 k.restore()
 if(flat){
 path('M7 30L36 21L97 34L66 45Z','#d6c7aa')
 path('M7 30L66 45L97 34V40L66 51L7 36Z',t==='home'?deep:t==='clinic'?blue:red)
 line('M8 29L66 44L97 33',chalk,1.8)
 if(t==='home')line('M12 30V22L66 35L93 26V34M66 35V44M34 27V36')
 if(t==='clinic'){rect(24,21,16,16,chalk);line('M32 23V35M26 29H38',red,4)}
 }else tiles(t==='mill'?'#9eab9f':'#cf6c41',t==='mill'?'#647575':'#914b35')
 if(store){
 for(let i=0;i<8;i++)place(11+i*6.56,46+i*1.71,1,()=>{
 path('M0 0L7 2L0 13Q-4 17 -7 11Z',i%2?cream:t==='shop'?blue:red,ink,1)})
 path('M5 63L58 77L58 86L5 71Z',timber)
 for(let i=0;i<11;i++)oval(8+i*4.65,62+i*1.21,2.8,2.6,[gold,'#cf5c2c','#96a93d'][i%3],ink,.67)
 }else path('M29 75L45 80L39 85L22 80Z','#cbb999')
 if(t==='school'||t==='panchayat')flag(70,40,true)
 if(t==='school'){path('M20 40L37 26L55 49L55 52L20 43Z',cream);line('M17 41L37 24L57 50',red,3.8);oval(37,39,4,4,coal)}
 if(t==='home')place(30,30,1,()=>{line('M0 0V-20');path('M0 -20L-11 -17V-7L0 -11Z','#255499')})
 if(t==='post'){rect(76,65,10,15,red);oval(81,65,5,3,red);line('M78 68H84',ink,2)}
 if(t==='mill'){path('M65 51L87 55L79 67V81H72V67Z','#8b8c77');oval(76,53,11,3.2,sand);oval(86,79,5,7,'#e4c280')}
 if(!store)bush(11,70,.67)
 }
 shadow()
 switch(type){
 case 'tree':tree();break
 case 'palm':
 path('M48 91Q57 61 43 30L48 29Q64 58 57 92Z','#a37a47')
 for(let i=0;i<6;i++)line('M'+(52+i*.18)+' '+(50+7*i)+'l4 1','#62492a',1)
 for(let j=0;j<2;j++)place(45,30,j?-1:1,()=>{for(let i=0;i<4;i++){k.save();k.rotate(i*.48-.35);path('M0 0Q24 -22 43 2L28 -4L29 0L15 -4L16 0Z',i%2?leaf:'#98a447','#4b512b');k.restore()}})
 break
 case 'swing':
 place(0,5,.93,tree)
 line('M47 47L87 41',timber,6)
 line('M64 45L61 85M82 42L79 82',ink,1.8)
 path('M56 84L79 80L85 84L60 89Z',timber);break
 case 'vihar':
 path('M11 77L10 55L50 43L90 53V75L53 90Z',chalk)
 path('M53 90V65L90 53V76Z','#c4bfae')
 path('M9 54L49 44L92 53L53 67Z','#b9b49c')
 rect(22,40,56,18,'#ccc7ac');for(let i=0;i<6;i++)rect(24+i*9,42,5,12,deep)
 dome(50,38,30);line('M20 41Q49 50 80 41','#2b648d',4)
 arch(36,86,18,23);oval(45,78,5,4,gold);oval(45,71,3,3,gold)
 for(let X of [31,58])rect(X,59,4,30,blue)
 path('M28 57Q42 48 64 55V63Q45 57 28 64Z','#3981a7')
 line('M81 78V20')
 for(let i=0;i<5;i++)rect(81+i*3,20,3,12,[blue,gold,red,chalk,'#ef862b'][i],null)
 rect(81,34,17,11,'#254a89');oval(89,39,3,3,cream,null);break
 case 'masjid':
 path('M14 72V47L52 37L86 48V73L53 88Z',chalk)
 path('M53 88V61L86 48V73Z','#ccc5a7')
 dome(49,46,24,'#83ac78','#29674f')
 for(let i=0;i<3;i++)arch(21+i*12,75+i*4,10,i===1?22:17)
 for(let a of [12,83])place(a,a===12?70:75,1,()=>{
 path('M-5 0L-4 -48H4L5 0Z',cream);for(let y of [-46,-32,-16])rect(-6,y,12,3,'#34725c')
 dome(0,-48,7,'#69a77d','#306952')})
 break
 case 'mandir':
 path('M7 76L48 61L94 75L57 94Z',sand)
 for(let [a,h] of [[32,35],[70,46],[50,15]])place(a,h,a===50?1:.66,()=>{
 path('M-19 62L-18 40Q-11 33 0 0Q10 32 18 40V62Z',wash(-13,22,30,'#ffc375','#ba5c35'))
 for(let i=0;i<5;i++){let X=3+i*3;line('M-'+X+' '+(10+i*7)+'h'+X*2,'#894a2a',1.7)}
 rect(-20,39,40,5,'#ca663e');arch(-7,64,14,15,coal);oval(0,0,3,3,gold)})
 flag(50,17,false);break
 case 'statue':
 oval(50,78,45,15,'#b39972');oval(50,74,45,15,'#ecdbaa');oval(50,76,32,9,'#9e8a51')
 for(let X of [10,90])flag(X,75)
 path('M28 76V60L66 57L74 63V77L55 83Z',sand);path('M55 83V66L74 63V77Z',timber)
 path('M23 59L48 54L76 59L58 68Z','#b38e5c')
 line('M32 58L39 48L35 41M55 63L61 55L57 41M61 43L72 48L68 55M28 56Q28 38 37 39',coal,4.7)
 oval(48,42,18,9,'#624535',coal)
 path('M54 38L65 21L70 18L77 30L74 32L68 29L64 45Z','#795442',coal)
 path('M36 37L41 21L50 20L54 39L44 38L42 51L37 50L41 39Z','#64412b',coal)
 oval(46,17,5,6,'#684731',coal);oval(45,13,6,3,'#885c3d',coal)
 line('M48 24L53 31L65 32M42 24L31 14',coal,4)
 line('M31 15Q25 10 24 1',ink,2.6);line('M43 22L46 31L50 25M58 35L62 42',gold,2.1)
 break
 case 'bus':
 path('M7 59V33L70 48V77Z',red);path('M7 33L31 23L94 36L70 48Z','#dbc3a2')
 path('M70 48L94 36V66L70 77Z','#973725')
 for(let i=0;i<7;i++)place(10+i*8.5,36+i*2,1,()=>path('M0 0L7 2V12L0 10Z',deep))
 path('M72 50L92 40V53L72 62Z',deep);line('M73 57L82 47M81 59L90 50','#9db1a0',1.5)
 line('M8 49L68 65',sand,2);line('M73 72L93 62',ink,3)
 for(let i of [17,58]){oval(i,58+(i-17)*.28,6,8,coal);oval(i,58+(i-17)*.28,3,4,'#a4997b')}
 for(let i of [75,90])oval(i,i===75?66:59,2,1.8,cream);break
 case 'well':
 path('M17 56V76Q49 97 83 76V56Z','#ac9270');line('M17 65Q50 84 83 65M32 72V82M63 61V72',ink,1.3)
 oval(50,56,34,12,'#dfcca3');oval(50,56,26,8,blue)
 line('M23 59V23H77V59',ink,6);line('M23 59V23H77V59',timber,3)
 oval(51,23,7,8,sand);line('M51 24V54');path('M45 44H58L56 54H47Z',timber);break
 case 'boat':
 path('M4 61Q53 45 96 25Q84 56 66 65Q29 77 4 61Z','#ab693b')
 path('M4 61Q46 29 96 25Q59 60 4 61Z','#71452b')
 for(let j=0;j<4;j++)line('M'+(19+j*15)+' '+(53-j*6)+'l10 5','#d49c55',3)
 line('M64 33L28 80',ink,2.3);line('M33 74L27 81',timber,5);break
 case 'cow':
 for(let i of [25,37,57,66])line('M'+i+' 53l-3 23',coal,5)
 path('M20 45Q24 32 40 39L53 36Q61 21 69 37L73 54Q60 70 29 60Q17 57 20 45Z',cream)
 path('M23 40Q36 34 40 45L32 54L23 50ZM55 42L60 51L55 59L47 50Z',coal)
 line('M21 44Q12 50 14 69M71 39Q59 39 60 25M78 39Q87 36 87 24',ink,3)
 oval(75,45,10,12,chalk);oval(79,54,8,5,'#ad7562');oval(71,43,1.7,1.7,coal)
 line('M63 42L65 56',red,3);oval(65,57,3,3,gold);break
 case 'mountain':
 path('M4 78L25 38L35 46L54 14L91 70L70 84L32 88Z',wash(30,36,40,'#b9bd7d','#76784d'))
 path('M54 14L58 47L45 61L62 80L87 71Z','#69584480',null)
 line('M11 78L60 70L39 57L55 44L49 36','#ead391',4)
 for(let X of [16,32,75])bush(X,78,.8)
 flag(54,20);break
 default:building(type)
 }
 k.restore()
}
const atlas=$('atlas'),pins=[],focusPin=$('pinFocus')
const iconTypes='statue home panchayat well gate panchayat vihar masjid mandir school post clinic shop mill shop boat well bus shop cow market shop swing palm cow cow school cow auto tree tree palm mountain mandir boat mountain house house'.split(' ')
function atlasIcon(k,i,u,v,size){
 if(i!==4&&i!==28)return miniature(k,iconTypes[i],u,v,size)
 k.save();k.translate(u,v);k.scale(size/100,size/100)
 function box(x,y,w,h,c){k.fillStyle=c;k.strokeStyle='#4a3526';k.lineWidth=2;k.fillRect(x,y,w,h);k.strokeRect(x,y,w,h)}
 if(i===4){for(let x of [-39,25]){box(x,-20,14,52,'#d59654');box(x-3,23,20,10,'#865232')}
 box(-44,-27,88,20,'#254d3a');box(-48,-32,96,6,'#efac52');k.fillStyle='#ffe8a2';k.font='bold 13px sans-serif';k.textAlign='center';k.fillText('खाकटा',0,-12)}
 else{box(-35,-21,61,48,'#292e31');box(-39,-26,67,10,'#fdac21');box(-29,-13,32,22,'#92b1ac');box(9,-13,17,22,'#809c91');box(-36,9,72,14,'#ffbf31');for(let x of [-26,14])box(x,21,13,12,'#272826')}
 k.restore()
}
function toggleMap(){
 document.body.classList.remove('clean');mapOpen=!mapOpen;keys={};$('atlasWrap').hidden=!mapOpen;document.body.classList.toggle('mapOn',mapOpen)
 if(mapOpen){where(x,z,yaw);focusPin.hidden=true;paintMap()}
}
$('showMap').onclick=$('atlasExit').onclick=toggleMap
function highlight(i){
 let a=pins.find(p=>p.i===i)
 focusPin.hidden=!a
 if(a){focusPin.style.left=atlas.offsetLeft+a.u*atlas.clientWidth/1600+'px';focusPin.style.top=atlas.offsetTop+a.v*atlas.clientHeight/960+'px'}
}
function makeEntry(o,i){
 let btn=document.createElement('button'),c=document.createElement('canvas')
 c.width=c.height=92;atlasIcon(c.getContext('2d'),i,46,46,90)
 btn.append(c,o.name);btn.onclick=()=>travel(o);btn.onmouseenter=btn.onfocus=()=>highlight(i);btn.onmouseleave=()=>highlight(-1)
 let rank=[0,1,29,4,17,28,2,6,8,9,15,20,32,33,34,35,30,31].indexOf(i)
 btn.style.order=rank<0?100+i:rank;return btn
}
function hitPin(e){
 const r=atlas.getBoundingClientRect(),a=(e.clientX-r.left)*1600/r.width,b=(e.clientY-r.top)*960/r.height
 return pins.find(p=>Math.abs(a-p.u)<p.w&&b>p.v-p.h&&b<p.v+12)
}
atlas.onpointermove=e=>{let p=hitPin(e);atlas.style.cursor=p?'pointer':'default';highlight(p?.i)}
atlas.onclick = e=>{let p=hitPin(e);if(p)travel(stops[p.i])}
let chartCache=null
function paintMap(){
 let mobile=innerHeight>=innerWidth,left=mobile?0:Math.round(($('placesList').parentNode.getBoundingClientRect().right+6)/innerWidth*1600)
 let k=atlas.getContext('2d',{willReadFrequently:true}),W=1600,H=960,f=(W-left)/W
 atlas.width=2880;atlas.height=1728;k.scale(1.8,1.8);k.translate(left,0);k.scale(f,1)

 let seed=1312,R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),col=a=>a[Math.floor(R()*a.length)]
 function axis(pts){return t=>{let j=2;while(j<pts.length-2&&t>pts[j])j+=2;return pts[j-1]+(t-pts[j-2])*(pts[j+1]-pts[j-1])/(pts[j]-pts[j-2])}}
 const X=axis([-245,5,-160,224,-100,368,-76,432,-60,495,-41,545,-31,604,-18,673,-9,753,0,831,10,941,30,1055,45,1130,74,1204,95,1308,144,1434,225,1590])
 const Z=axis([-180,8,-130,96,-100,155,-75,212,-50,280,-22,386,-14,463,0,552,18,638,47,718,100,814,145,926])
 function project(a){return a.map(([u,v])=>[X(u),Z(v)])}
 function line(arr,c,w,fill){k.beginPath();for(let a of arr)k.lineTo(...a);if(fill){k.closePath();k.fillStyle=fill;k.fill()}if(w){k.strokeStyle=c;k.lineWidth=w;k.stroke()}}
 function oval(x,y,w,h,c){k.fillStyle=c;k.beginPath();k.ellipse(x,y,w,h,0,0,7);k.fill()}
 function pond(x,y,w,h){for(let j=0;j<3;j++)oval(x,y,w-5*j,h-4*j,['#6f803c','#d7bd7a','#549699'][j])
 for(let i=0;i<60;i++)oval(x+(R()-.5)*w*1.4,y+(R()-.5)*h*1.1,R()*11,.86,'#cff9dc64')}
 k.lineJoin=k.lineCap='round'
 if(chartCache){
 // Rescale the stored panorama and its targets together on viewport changes.
 let scale=(1600-left)/(1600-chartCache.left)
 for(let p of pins){p.u=left+(p.u-chartCache.pinLeft)*f/chartCache.pinScale;p.w*=f/chartCache.pinScale}
 chartCache.pinScale=f;chartCache.pinLeft=left
 
 k.save();k.resetTransform();k.fillStyle='#458184';k.fillRect(0,0,atlas.width,atlas.height);k.drawImage(chartCache,1.8*(left-scale*chartCache.left),0,atlas.width*scale,atlas.height);k.restore()
 }else{
 pins.length=0
 k.fillStyle='#458184';k.fillRect(-900,0,2500,H)
 for(let j=0;j<5000;j++)oval(R()*2400-800,R()*960,1+R()*30,.3+R()*1.8,col(['#1e585e25','#d4f3c923']))
 let coast=project(boundsPath)
 for(let [w,c] of [[47,'#72b0a4'],[29,'#afc8ac'],[21,'#6a6243'],[16,'#dbbb7c']])line(coast,c,w)
 line(coast,'#887544',3,'#a8af5b');k.save();k.clip()
 for(let i=0;i<3700;i++)oval(R()*1600,R()*955,4+R()*50,4+R()*28,col(['#f9d68529','#4f6e3526','#95784d16']))
 const cached={}
 function field(u,v,w,h,t,fruit=false){
 k.save();k.translate(u,v);k.rotate(t)
 let corners=[[1,4],[w,-1],[w-5,h],[6,h-2]]
 line(corners,'#ebc585',6,fruit?'#7c8b39':col(['#d6aa57','#889844','#afbd59','#c88c51','#e4c767','#73944b']))
 line(corners,'#78642f',1.4);k.clip()
 for(let x=4;x<w;x+=7){line([[x,0],[x+7,h]],'#513e253e',3);line([[x+3,0],[x+10,h]],'#fff6a540',2)}
 for(let j=0;j<120;j++)oval(w*R(),h*R(),2,1,'#fff8bd45')
 if(fruit)for(let y=12;y<h;y+=21)for(let x=16;x<w;x+=22){tile(k,'tree',x,y,30);for(let j=0;j<5;j++)oval(x+R()*14-7,y-5+R()*7,2,2,u>1440?'#ff9336':'#ffca45')}
 k.restore()
 }
 for(let j=0;j<10;j++)for(let i=0;i<16;i++){
 let u=i*110+R()*18,v=j*99+R()*18;if(u<400&&v<505||u>1305&&v<445)continue
 field(u,v,90+R()*23,78+R()*19,(R()-.5)*.64)}
 for(let i=0;i<2;i++)for(let j=0;j<3;j++)field(1325+i*114,143+j*86,111,84,-.09,j>0)
 for(let [a,b,w,h] of [[837,477,396,188],[421,453,121,87],[1199,472,149,107],[460,692,158,63],[818,841,237,62],[174,307,179,236]]){
 let g=k.createRadialGradient(a,b,0,a,b,w);g.addColorStop(0,'#f0d197');g.addColorStop(.8,'#dabb7e');g.addColorStop(1,'#dabb7e00')
 k.save();k.translate(a,b);k.scale(1,h/w);k.translate(-a,-b);oval(a,b,w,w,g);k.restore()}
 function tile(k,type,u,v,s){
 let c=cached[type];if(!c){c=cached[type]=document.createElement('canvas');c.width=c.height=180;miniature(c.getContext('2d'),type,90,90,170)}
 k.drawImage(c,u-s*.5,v-s*.5,s,s)}
 for(let i=0;i<430;i++)tile(k,'tree',R()*1640,10+R()*123,34+R()*50)
 for(let i=0;i<60;i++)tile(k,'mountain',50+R()*282,90+R()*320,68+R()*137)
 for(let i=0;i<650;i++){
 let u=R()*1600,v=R()*940
 if(u>1300&&v<390||u>425&&u<1200&&v>325&&v<635)continue
 tile(k,'tree',u,v,21+R()*43)}
 let river=project([[-110,-126],[-75,-117],[-54,-120],[-25,-112],[0,-119],[7,-118],[18,-113],[44,-125],[68,-124],[93,-115]])
 for(let [c,w] of [['#646338',57],['#d1bc86',52],['#447876',44],['#68a5a1',37],['#aad7bb70',13]])line(river,c,w)
 let ways=trails.map(([w,arr,d])=>[project(arr),d?6:7+w*1.32,d]);ways.push([project(hillRoad),10,false])
 for(let j of [0,1,2])for(let [arr,w,d] of ways)line(arr,['#816339','#e5c589',d?'#eac082':'#928770'][j],w+[6,4,0][j])
 for(let [arr,w,d] of ways)if(!d)line(arr,'#f7d89955',w*.59)
 for(let [a,b] of sites)tile(k,'house',X(a),Z(b)-12,34+R()*32)
 for(let i=0;i<65;i++){let u=450+R()*745,v=309+R()*390;tile(k,'tree',u,v,18+R()*32)}
 pond(143,268,76,47)
 for(let i=0;i<4;i++)oval(831,466,77-9*i,52-6*i,['#685831','#e7c778','#867b64','#8b953e'][i])
 k.restore()
 const data=[
 [34,129,277,0,'Summit Lake'],[33,222,174,104,'Hill Mandir'],[35,249,332,59,'Village Overlook'],[32,381,246,0,'Ghat Road'],
 [15,809,104,96,'Nadi Ghat'],[16,973,157,66,'Well'],[8,600,219,112,'Ganesh Mandir'],[13,501,325,72,'Flour Mill'],
 [7,392,431,124,'Masjid'],[22,527,495,87,'Banyan Swing'],[9,424,656,133,'Village School'],
 [2,742,320,103,'Gram Panchayat'],[5,925,318,80,'Gram Bank'],[10,638,406,77,'Post Office'],[14,654,539,69,'Tailor'],
 [19,1024,402,85,'Animal Yard'],[20,1012,530,97,'Fruit Market'],[21,781,581,76,'Kaka Chai'],[11,1141,595,98,'Clinic & Ayurveda'],
 [1,1171,404,104,'Home'],[6,1302,463,102,'Buddha Vihar'],[29,1441,364,73,'Gawarguru Farms'],[31,1464,162,0,'Sugarcane'],[30,1408,240,0,'Mango Orchard'],
 [12,1039,681,71,'Tyre Repair'],[38,562,394,0,'Roadwork'],[37,727,730,70,'South Hamlet'],[4,831,778,91,'Village Gate'],[17,1009,866,89,'ST Bus Stand'],[28,672,860,81,'Auto Stand'],[0,831,431,115,'Shivaji Maharaj Chowk']]
 for(let [i,u,v,s] of data)if(s)atlasIcon(k,i,u,v,s)
 let pixels=k.getImageData(0,0,atlas.width,atlas.height),p=pixels.data
 for(let j=0;j<p.length;j+=4){let n=(R()-.5)*19;p[j]+=n;p[j+1]+=n;p[j+2]+=n}
 k.putImageData(pixels,0,0)
 for(let [i,u,v,s,t] of data){
 let y=v+s*.42+11;k.font='bold '+([0,29,1].includes(i)?23:20)+'px sans-serif';k.textAlign='center';k.textBaseline='middle'
 let w=k.measureText(t).width/2
 k.lineWidth=7;k.strokeStyle='#fff0c8ed';k.shadowColor='#735629';k.shadowBlur=8;k.strokeText(t,u+7,y);k.shadowBlur=0;k.fillStyle='#302417';k.fillText(t,u+7,y)
 oval(u-w-6,y,8,8,'#6d451b');oval(u-w-6,y,6,6,'#ffca47');oval(u-w-7,y-1,3,3,'#ffeda2')
 pins.push({i,u:left+f*u,v:y,w:Math.max(w+19,s*.43)*f,h:s*.88+19})}
 chartCache=document.createElement("canvas");chartCache.width=atlas.width;chartCache.height=atlas.height;chartCache.left=chartCache.pinLeft=left;chartCache.pinScale=f
 chartCache.getContext("2d",{willReadFrequently:true}).drawImage(atlas,0,0)
 }
 let px=X(x),py=Z(z)
 k.translate(px,py);k.rotate(-yaw);k.shadowBlur=12;k.shadowColor='#123'
 line([[0,-20],[14,16],[0,10],[-14,16]],'#fff',4,'#109edd')
}

let previous=''
function where(x,z,yaw){
 let closest=(Math.abs(x-74)<8&&Math.abs(z+23)<12)?places.find(p=>p.name==='Home'):(x<2.1&&x> -14&&Math.abs(z+25.25)<5.9&&Math.sin(yaw)>.63)?places.find(p=>p.name==='Gram Panchayat'):places.find(p=>Math.hypot(p.x-x,p.z-z)<5.1);if(closest)closest.seen=true
 let name=closest?.name||(z<-69?'Forest road':Math.abs(x)>39?'Farmland':Math.abs(x)>12?'Village lanes':'Main road')
 let dest=null,distTo=6.5
 for(let o of stops){let d=Math.hypot(x-o.a,z-o.b);if(d<distTo){distTo=d;dest=o}}
 if(dest)dest.visited=true
 if(dest)name=dest.name
 let text='<strong>KHAKATA　 /　 '+stops.filter(p=>p.visited).length+' OF '+stops.length+'</strong>'+name
 if(previous!==text)$('stamp').innerHTML=previous=text}

// Alley gardens. Each twig atlas stores a different growth habit and alpha silhouette.
{
const V=(x,y,z)=>new T.Vector3(x,y,z),PI=Math.PI,TAU=PI*2,C=Math.cos,S=Math.sin
let state=290117
const rand=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
const pick=a=>a[Math.floor(rand()*a.length)], range=(a,b)=>a+(b-a)*rand(),j=n=>range(-n,n)
function spray(species){
 const tile=document.createElement('canvas');tile.width=tile.height=512
 const c=tile.getContext('2d');c.lineCap='round'
 function line(x,y,u,v,w,col){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
 function leaf(x,y,a,len,w,l){
  c.save();c.translate(x,y);c.rotate(a)
  c.fillStyle='rgb('+l+','+l+','+l+')';c.beginPath();c.moveTo(0,0)
  c.bezierCurveTo(-w,-len*.23,-w*.58,-len*.64,0,-len)
  c.bezierCurveTo(w*.25,-len*.64,w,-len*.3,0,0);c.fill()
  if(w>9){c.fillStyle='rgba(50,50,50,.19)';c.closePath();c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-w,-len*.23,-w*.58,-len*.64,0,-len);c.fill();line(0,0,0,-len*.8,1.4,'#b8b8b8')}
  c.restore()
 }
 function twig(x,y,a,len,N,w,pine){
  const u=x+S(a)*len,v=y-C(a)*len
  line(x,y,u,v,w,'#685b48')
  for(let n=0;n<N;n++){
   let t=n/N,dx=x+(u-x)*t,dy=y+(v-y)*t
   if(pine)for(let k=0;k<18;k++)leaf(dx+j(3),dy+j(3),a+j(1.45),range(29,69),range(1,3),Math.floor(range(115,245)))
   else for(let s of [-1,1])leaf(dx+j(7),dy+j(8),a+s*range(.52,1.59),range(26,62)*(1-.22*t),range(10,25),Math.floor(range(142,250)))
  }
  leaf(u,v,a,55,23,220)
 }
 if(species===0||species===1){
  let pine=species===1
  for(let i=0;i<9;i++){
   let f=i/9,x=256+S(f*4)*24,y=512-f*340
   line(x,y,256+S((f+.111)*4)*24,y-38,8-6*f,'#6f6454')
   for(let s of [-1,1])twig(x,y,s*(.73+j(.39)),range(115,185)*(1-.4*f),pine?7:4,4-2*f,pine)
  }
  twig(249,178,0,103,6,3,pine)
 }else if(species===2){
  for(let i=0;i<40;i++)leaf(255+j(138),512,j(.34),range(79,470),range(3,11),Math.floor(range(135,255)))
 }else if(species===3){
  for(let i=0;i<10;i++){
   let x=255+j(42),y=512-i*42;line(255,512,x,y,4,"#989677")
   for(let s of [-1,1]){let u=x+s*range(55,120),v=y-range(12,44)
    line(x,y,u,v,7,'#858580');leaf(u,v,s*range(.4,2),range(46,102),range(43,71),Math.floor(range(137,255)))}
  }
 }else{
  for(let i=0;i<76;i++){
   let t=rand()*TAU,r=Math.sqrt(rand())*197,x=256+C(t)*r,y=256+S(t)*r
   for(let k=0;k<4;k++)leaf(x,y,k*PI/2+t,range(28,55),37,Math.floor(range(155,255)))
   c.fillStyle='#ffebbf';c.fillRect(x-4,y-4,8,8)
  }
 }
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace;map.anisotropy=2
 return new T.MeshLambertMaterial({map,side:T.DoubleSide,alphaTest:.36,vertexColors:true})
}
const foliage=Array.from({length:5},(_,i)=>spray(i))
const bark=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
function batch(){return {p:[],n:[],c:[],uv:[],i:[]}}
function commit(parent,b,m){
 if(!b.i.length)return
 const g=new T.BufferGeometry()
 for(let [name,ar,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(ar,size))
 g.setIndex(b.i)
 const mesh=new T.Mesh(g,m);parent.add(mesh)
}
const tint=(hex,f=1)=>new T.Color(hex).multiplyScalar(f)

for(let z of [-78,-70,-53,-46,-31,-28,-4,5,26,23])for(let sign of [-1,1])treeSpots.push([sign*(z===5?5.38:3.95),(sign<0&&z===-31?-38:z)+rand()*1.1])
for(let i=0;i<335;i++){
 let x=rand()*226-113,z=rand()*192-122;if(x< -91||x>101||roadNear(x,z,1.6))continue; if(Math.abs(x)>64&&Math.abs(x)<94&&z<-5&&z>-34||z<-103||Math.hypot(x-12,z+96)<5||x>-92&&x<19&&z>31&&z<47||Math.abs(x)<26&&z>-31&&z<21||Math.hypot(x+46,z-3)<11)continue
 if(x<0&&x>-16&&z<-17&&z>-38)continue; if(Math.hypot(x+46,z+9)<9)continue;if(Math.abs(x)<57&&z<27&&z>-79&&rand()<.73)continue
 if(ways.some(([X,Z,w,d])=>Math.abs(x-X)<w*.5+1&&Math.abs(z-Z)<d*.5+1)||blocks.some(([X,Z,w,d])=>Math.abs(x-X)<w+1&&Math.abs(z-Z)<d+1)||fields.some(([X,Z,w,d])=>Math.abs(x-X)<w*.51&&Math.abs(z-Z)<d*.51))continue
 treeSpots.push([x,z])
}
for(let idx=0;idx<treeSpots.length;idx++){
 if(roadNear(...treeSpots[idx],.15))continue
 const [X,Z]=treeSpots[idx],base=group(scene,X,0,Z),bs=foliage.map(batch),wood=batch()
 let close=idx<20;if(Z>=5&&Z<6.2)base.scale.set(.6,.86,.6)
 base.rotation.y=close?(X<0?PI:0):rand()*TAU
 block(X,Z,.43,.43)
 function frond(type,p,dir,w,tone,rot=rand()*TAU){
  const b=bs[type],index=b.p.length/3,u=dir.clone().normalize()
  let perp=V(C(rot),0,S(rot));perp.addScaledVector(u,-u.dot(perp)).normalize().multiplyScalar(w*.5)
  const normal=perp.clone().cross(u).normalize()
  if(normal.y<0)normal.negate()
  normal.y+=.34;normal.normalize()
  for(let k=0;k<4;k++){
   const top=k>1,v=p.clone().addScaledVector(perp,k%2?1:-1)
   if(top)v.add(dir)
   b.p.push(v.x,v.y,v.z);b.n.push(normal.x,normal.y,normal.z)
   b.uv.push(k%2,+top)
   const f=top?1.1:.54;b.c.push(tone.r*f,tone.g*f,tone.b*f)
  }
  b.i.push(index,index+1,index+2,index+2,index+1,index+3)
 }
 function branch(from,to,r1,r2){
  let b=wood,n=r1>.09?10:6,a=b.p.length/3
  let dir=to.clone().sub(from).normalize(),x=dir.clone().cross(V(1,0,.36)).normalize(),y=dir.clone().cross(x)
  for(let k=0;k<n;k++){
   let t=TAU*k/n,N=x.clone().multiplyScalar(C(t)).addScaledVector(y,S(t)),col=tint(0x705746,range(.5,1.12))
   for(let i=0;i<2;i++){
    let v=(i?to:from).clone().addScaledVector(N,(i?r2:r1)*range(.96,1.08))
    b.p.push(v.x,v.y,v.z);b.n.push(N.x,N.y,N.z);b.uv.push(k/n,i);b.c.push(col.r,col.g,col.b)
   }
   let l=a+2*k,h=a+2*((k+1)%n);b.i.push(l,h,l+1,h,h+1,l+1)
  }
 }
 function tuft(center,r,pine,hex,count,shade=1){
  for(let i=0;i<count;i++){
   let t=i*2.3999,dist=Math.sqrt(rand()),dx=C(t)*dist,dz=S(t)*dist,up=(1-dist*dist)*(pine?.39:.82)
   let start=center.clone().add(V(dx*r*.32,r*(j(.12)+.28*up),dz*r*.32))
   let dir=V(dx,up+range(-.41,.34),dz).multiplyScalar(range(.67,1.01)*r)
   frond(pine?1:0,start,dir,r*range(.52,.84),tint(hex,range(.63,1.28)*shade*(.81+up*.49)))
  }
 }

 let height=range(4.8,8.2),tip=V(j(.32),height*.62,j(.32)),root=V(0,-.09,0),col=pick([0x728f39,0x49752e,0x64782c,0x668637,0x4e742f])
 branch(root,tip,.195,.088)
 for(let k=0;k<(close?11:6);k++){
 let t=k*2.4,L=range(.72,2.1),p=tip.clone().add(V(C(t)*L,range(-.58,1.85),S(t)*L)),q=tip.clone().multiplyScalar(.76)
 branch(q,p,.082,.016)
 tuft(p,range(1.46,2.12),false,col,close?26:13)
 }
 tuft(V(tip.x,height*.87,tip.z),1.7,false,col,close?32:20)
 if(close){
 for(let i=0;i<24;i++)frond(2,V(j(.49),0,j(1.8)),V(j(.24),range(.11,.49),j(.26)),.36,tint(0x849839))
 for(let i=0;i<2;i++){
 const p=V(-.5,.42,.63+i*.55)
 cyl(base,0xb75c35,p.x,.18,p.z,.205,.136,.43,12)
 cyl(base,0xc1703b,p.x,.39,p.z,.22,.22,.066,12)
 tuft(p,.42,false,0x669028,14)
 }}
 v8TreeSlots.push([X,Z,height*(Z>=5&&Z<6.2?.86:1),"village"]);
}
}

// Original shop and food cart geometry; statues are now supplied GLB geometry:
// https://sketchfab.com/3d-models/indian-street-shop-189a81402bb3442297202aea67c91dc5
// https://sketchfab.com/3d-models/motor-food-cart-rikscioluto-e502a07bf72a4a0daa6458dbe80de942
// https://sketchfab.com/3d-models/dr-bhimrao-ambedkar-730809aec0584d2a92ebd72c6b69e4b9
// https://sketchfab.com/3d-models/chhatrapati-shivaji-maharaj-statue-8246077480254cb49ef7fc8a90a99368
// Dr. Babasaheb Ambedkar Chowk: a small paved rotary outside the PHC.
const marketUpdate={shops:[],schoolCart:null,ambedkar:{x:45,z:14.3,model:'Dr_Bhimrao_Ambedkar-730809ae'},shivaji:{model:'Chhatrapati_shivaji_maharaj_Statue-82460774',location:[0,-14]}};
{
 const X=marketUpdate.ambedkar.x,Z=marketUpdate.ambedkar.z;
 road(X,Z,12.5,12.5,.026);
 const rotary=group(scene,X,.02,Z),ped=group(rotary,0,0,0),stat=group(ped,0,2.13,0);stat.rotation.y=.08;
 const blue=mat(0x194591,.52),blueDark=mat(0x122e60,.67),blueLite=mat(0x295aa4,.56),skin=mat(0xaa825c,.62),lightSkin=mat(0xc0976e,.6),hair=mat(0x252525,.62),black=mat(0x23282b,.53),cream=mat(0xece7d7,.65),tie=mat(0x942826,.58),book=mat(0x382a22,.71),gold=mat(0xcbaf70,.42),dark=mat(0x253343,.61),stone=finish('block',0xa7a7a3),bStone=finish('block',0x415b77),brass=mat(0xb99c56,.4);
 const sphere=new T.SphereGeometry(1,22,16);
 function oval(p,m,x,y,z,a,b,c,rx=0,ry=0,rz=0){let o=mesh(p,sphere,m,x,y,z,rx,ry,rz);o.scale.set(a,b,c);return o}
 function link(p,m,a,b,r0,r1){let v=new T.Vector3(...b).sub(new T.Vector3(...a)),q=new T.Vector3(...a).addScaledVector(v,.5),o=cyl(p,m,q.x,q.y,q.z,r1,r0,v.length(),16);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return o}
 function curve(p,m,r,points){mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(t=>new T.Vector3(...t))),points.length*5,r,7),m,0,0,0)}
 function shape(p,m,rows){
  let n=32,arr=[],ind=[];
  for(let j=0;j<rows.length;j++){let [y,x,z,rx,rz]=rows[j];for(let i=0;i<n;i++){let a=i*PI*2/n;arr.push(x+rx*Math.cos(a),y,z+rz*Math.sin(a));if(j){let k=j*n+i,l=j*n+(i+1)%n;ind.push(k-n,k,l-n,k,l,l-n);}}}
  let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));g.setIndex(ind);g.computeVertexNormals();mesh(p,g,m,0,0,0)
 }
 function tri(p,m,a,b,c){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3));g.computeVertexNormals();let mm=m.clone();mm.side=T.DoubleSide;mesh(p,g,mm,0,0,0)}
 // Blue and white stone curb, planting ring, walkable road apron around a compact fenced island.
 for(let [y,r,h,m] of [[.08,2.05,.16,dark],[.19,2.03,.11,cream],[.275,1.95,.06,bStone],[.32,1.8,.055,0x7d8962]])cyl(rotary,m,0,y,0,r,r,h,64);
 for(let i=0;i<40;i++){let a=i*PI/20,g=group(rotary,0,0,0);g.rotation.y=a;
  box(g,i%2?blueLite:cream,0,.14,2.04,.309,.16,.065);
  if(i%10>=2&&i%10<=8){cyl(g,black,0,.61,1.87,.018,.022,.61,8);box(g,black,.146,.84,1.869,.285,.026,.028,0,.035,0);
   oval(g,brass,0,.92,1.87,.035,.035,.035);}
  if(i%5===0){oval(g,0x487b3c,0,.43,1.68,.20,.13,.19);for(let k=0;k<3;k++)oval(g,k%2?0xffcf61:0xe4f0d1,.095*(k-1),.54,1.69,.047,.047,.047)}
 }
 for(let [y,w,h,m] of [[.39,2.66,.15,bStone],[.55,2.43,.17,stone],[.76,2.14,.25,dark],[1.34,1.97,.92,stone],[1.88,2.13,.16,bStone],[2.03,2.27,.15,stone],[2.13,2.16,.05,black]])box(ped,m,0,y,0,w,h,w);
 for(let i=0;i<4;i++){const g=group(ped);g.rotation.y=i*PI/2;
  box(g,blueDark,0,1.31,1.003,1.82,.76,.037);
  banner(g,'डॉ. बाबासाहेब आंबेडकर',0,1.46,1.033,1.74,.34,'#123c7a','#fff8c4');
  banner(g,'संविधान निर्माते',0,1.10,1.033,1.48,.25,'#123c7a','#fff8e8');
 }
 // Exact supplied Ambedkar geometry. The source ZIP has no textures, so use new painted finish.
 exactStatue('ambedkar',stat,mat(0xffffff,.56));
 // Small Dhammachakra medallion and name on the plaza's approach.
 const dh=group(ped,0,.76,1.11);mesh(dh,new T.TorusGeometry(.15,.014,8,36),gold,0,0,0);
 for(let i=0;i<24;i++){let a=i*PI/12;rod3(dh,gold,0,0,0,.145*Math.cos(a),.145*Math.sin(a),0,.005)}
 lit(rotary,-1.4,2.18,1.5,0xffdfa4,5,4.0);lit(rotary,1.4,2.18,-1.5,0xd2e5ff,5,4);
 block(X,Z,4.15,4.15);sites.push([X,Z,8]);
}

{
// Aerial distribution. The three HV phases, bundled LV pairs and telephone
// trunks have different spans and tensions; drops end at individual eaves.
const V=(x,y,z)=>new T.Vector3(x,y,z), coal=mat(0x19191c),line=mat(0x191619,.45),iron=mat(0x454347,.59),oxide=mat(0x714d38),zinc=mat(0x979694,.5),ceramic=mat(0xbabcb2,.31),rubber=mat(0x18191b),porcelain=mat(0x465e54,.22),amber=mat(0xd7912a),silver=mat(0xd6d2c8,.26),graphite=mat(0x283335,.45);
const light=glow(0xffcf84,8), lampWhite=glow(0xffe6b4,6),darkCable=mat(0x0d1114,.61);
function rod(p,m,a,b,r,n=6){
 const d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]),o=cyl(p,m,a[0]+d.x*.5,a[1]+d.y*.5,a[2]+d.z*.5,r,r,d.length(),n);
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
// Keep the street-side runs and all poles. Bypass only the marked span
// over the mounted statue in Shivaji Chowk (world position 0, -14).
let kh24ChowkSpansOmitted=0;
function span(p,m,a,b,sag,r,n=11){
 if(p===scene){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=dx*dx+dz*dz;
  const t=len?Math.max(0,Math.min(1,(-a[0]*dx+(-14-a[2])*dz)/len)):0;
  const y=a[1]+(b[1]-a[1])*t-4*sag*t*(1-t);
  if(t>.035&&t<.965&&y>4.15&&Math.hypot(a[0]+dx*t,a[2]+dz*t+14)<2.68){kh24ChowkSpansOmitted++;return;}
 }
 const A=V(...a),B=V(...b),M=A.clone().lerp(B,.5);M.y-=2*sag;
 const geo=new T.TubeGeometry(new T.QuadraticBezierCurve3(A,M,B),n,r,5,false);
 p.add(new T.Mesh(geo,m))
}
function coil(p,x,y,z,size,wire){
 const loop=new T.Mesh(new T.TorusGeometry(size,wire,5,19),darkCable);loop.position.set(x,y,z);loop.rotation.y=Math.PI*.5;p.add(loop)
}
function ins(p,x,y,z,k=1){
 cyl(p,iron,x,y+.095*k,z,.026*k,.026*k,.21*k,6);
 for(let i=0;i<3;i++)cyl(p,porcelain,x,y+(.065+.053*i)*k,z,.042*k,.076*k,.047*k,9)
 cyl(p,ceramic,x,y+.205*k,z,.046*k,.047*k,.045*k,8)
}
function lamp(p,s,h,cold){
 // Curved gooseneck, shallow spun metal bell, opal glass diffusor.
 const x=-s*1.23;
 for(let j of [-.27,.19])cyl(p,iron,0,h+j,0,.174,.174,.055,14);
 rod(p,zinc,[0,h-.27,0],[-s*.8,h+.25,0],.024);
 rod(p,iron,[0,h+.19,0],[-s*.81,h+.27,0],.048,9);
 rod(p,iron,[-s*.81,h+.27,0],[x,h+.19,0],.046,9);
 cyl(p,graphite,x,h+.118,0,.067,.091,.202,12);
 cyl(p,iron,x,h+.02,0,.09,.272,.093,16);
 cyl(p,zinc,x,h-.034,0,.275,.28,.024,16);
 cyl(p,cold?lampWhite:light,x,h-.074,0,.205,.157,.065,16);
 cyl(p,cold?lampWhite:light,x,h-.125,0,.156,.063,.039,16);
 lit(p,x,h-.31,0,cold?0xffddb3:0xffae5c,22,10);
}
const high=[13,-7,-36,-44,-63,-79],low=[1,-20,-38,-59,-75],pos=(s,z)=>center(z)+(s*3.18);
for(const s of [-1,1]){
 const stations=s<0?high:low;
 stations.forEach((z,j)=>{
  const x=pos(s,z),p=group(scene,x,0,z),h=s<0?9.46:6.88;block(x,z,.44,.44);
  cyl(p,s<0?mat(0x969187):mat(0x7a7b78),0,h*.5,0,.108,.178,h,15);
  cyl(p,iron,0,.07,0,.19,.19,.13,14);
  cyl(p,zinc,0,h,0,.114,.114,.055,12);
  for(let k=0;k<9;k++){
   let y=.43+k*.086;
   cyl(p,k%2?coal:amber,0,y,0,.182,.183,.087,13);
  }
  for(let k=0;k<7;k++){
   const y=1.48+k*.755,r=.189-y*.007;
   cyl(p,k%3?iron:zinc,0,y,0,r,r,.043,14);
   box(p,k%2?oxide:zinc,-s*r,y,0,.027,.062,.111)
  }
  // Conduit riser, clamps, utility company survey tag with enamel stripes.
  cyl(p,graphite,.096*s,2.88,.143,.031,.036,5.67,8);
  box(p,iron,-s*.166,1.89,0,.025,.406,.164);
  box(p,ceramic,-s*.183,1.9,0,.014,.36,.142);
  box(p,mat(0x275570),-s*.192,2.041,0,.008,.062,.14);
  for(let m=0;m<6;m++)box(p,iron,-s*.192,1.967-m*.037,0,.006,m===2?.022:.01,m%2?.089:.12);
  for(let i=0;i<Math.floor((h-2.5)/.46);i++){
   const dz=i%2?-.215:.215;
   box(p,iron,0,2.55+.46*i,dz,.031,.031,.213)
  }
  if(s<0){
   for(let y of [9.17,7.84]){
    box(p,iron,.33,y,0,2.49,.091,.086);
    box(p,zinc,.33,y+.044,0,2.49,.018,.145);
    for(let v of [-.83,1.48])rod(p,iron,[0,y-.58,0],[v,y,0],.024)
   }
   for(let xx of [-.67,.52,1.48])ins(p,xx,9.21,0);
   for(let xx of [-.51,.4,.86,1.27])ins(p,xx,7.88,0,.76);
   if(j%2===1){
    // Pole-mounted distribution transformer and bypass leads.
    box(p,iron,-.26,6.53,.32,.84,.091,.175);
    box(p,iron,-.26,7.14,.32,.84,.091,.175);
    cyl(p,mat(0x697271),-.4,6.85,.38,.333,.332,.972,15);
    for(let dy of [-.49,-.41,.37,.49])cyl(p,zinc,-.4,6.85+dy,.38,.353,.354,.046,16);
    for(let k=0;k<10;k++){
     const a=Math.PI*.2+k*.25;
     box(p,graphite,-.4+.34*Math.sin(a),6.83,.38+.34*Math.cos(a),.024,.61,.111,0,a)
    }
    for(let n of [-1,1]){
     ins(p,-.4+n*.163,7.35,.38);
     span(p,line,[-.4+n*.163,7.55,.38],[.3+n*.79,9.39,0],-.27,.014,7)
    }
    box(p,iron,.285,5.29,0,.288,.52,.34);
    box(p,zinc,.433,5.29,0,.021,.482,.302)
   }
  }
  box(p,iron,-s*.11,5.84,0,.868,.083,.095);
  for(let k=0;k<3;k++){
   const y=5.84+k*.275;
   box(p,iron,-s*.245,y,0,.53,.042,.08);
   cyl(p,rubber,-s*.443,y+.035,0,.056,.052,.079,9)
  }
  for(let k=0;k<3;k++)coil(p,-s*(.268+k*.026),5.58,.323,.242-.024*k,.015);
  box(p,coal,-s*.293,5.845,.356,.152,.163,.55);
  if((s<0&&j%2===1)||(s>0&&j%2===0))lamp(p,s,s<0?4.71:4.32,j===3||j===4);
  if(j>0){
   const q=stations[j-1],px=pos(s,q);
   function cable(xx,y,sag,r){
    span(scene,darkCable,[x+xx,y,z],[px+xx,y,q],sag,r,14)
   }
   if(s<0){
    for(let xx of [-.67,.52,1.48])cable(xx,9.431,.72+.073*xx,.016);
    for(let xx of [-.51,.4,.86,1.27])cable(xx,8.047,.553+.068*xx,.012);
   }
   for(let k=0;k<3;k++)cable(-s*.443,5.877+k*.275,.405+.135*k,k===0?.036:.015);
   cable(-s*.4,5.88,.525,.014)
  }
 })
}
// A connected rural distribution network: concrete poles on both main and outer lanes,
// three conductors with realistic catenary sag, low-voltage lines and house service drops.
const distribution=[];
const wireLinks=new Set();
const concrete=mat(0x8b8981,.88),cableMat=mat(0x1c1c20,.58),poleIron=mat(0x4d4d49,.50),poleTag=mat(0xe6ad2b,.62),poleCeramic=mat(0x938c75,.55);
const hardware=(p,a,h)=>{box(p,poleIron,0,h-.34,0,1.22,.08,.10);for(let s of [-.48,0,.48]){
 cyl(p,poleIron,s,h-.205,0,.017,.018,.23,7);cyl(p,poleCeramic,s,h-.09,0,.072,.077,.087,9);cyl(p,poleCeramic,s,h-.015,0,.043,.059,.05,8);
 }box(p,poleIron,0,h-1.31,0,.67,.074,.095);for(let s of [-.27,.27])cyl(p,poleCeramic,s,h-1.22,0,.043,.047,.132,8);
 for(let j=0;j<7;j++)cyl(p,j%2?poleIron:poleTag,0,.43+j*.095,0,.161,.162,.095,10);
 box(p,poleTag,.148,1.64,0,.027,.23,.14);box(p,poleIron,.154,1.64,0,.029,.033,.128);
 if(a){rod(p,poleIron,[0,h-2.54,0],[0,h-2.21,.91],.027);rod(p,poleIron,[0,h-2.21,.91],[0,h-2.28,1.16],.033);
 cyl(p,poleIron,0,h-2.36,1.16,.116,.17,.116,10);cyl(p,lampWhite,0,h-2.43,1.16,.117,.08,.048,10);
 lit(p,0,h-2.53,1.16,0xffd39b,12,8.6)}};
function wireNode(x,z,y,a,h,existing=false){let n={x,z,y,a,h,id:distribution.length,existing};distribution.push(n);return n}
for(let z of high)wireNode(pos(-1,z),z,0,0,8.047,true);
for(let z of low)wireNode(pos(1,z),z,0,0,6.17,true);
const seedPoles=distribution.length;
function wireTo(a,b){if(a===b)return;let key=[a.id,b.id].sort((q,w)=>q-w).join('-');if(wireLinks.has(key))return;
 let d=Math.hypot(a.x-b.x,a.z-b.z);if(d<1.7||d>52)return;wireLinks.add(key);
 const coord=(n,s,k)=>[n.x+Math.cos(n.a)*s,n.y+n.h-k,n.z-Math.sin(n.a)*s];
 for(let s of [-.48,0,.48])span(scene,cableMat,coord(a,s,.02),coord(b,s,.02),Math.min(1.35,.028*d+.19),.015,Math.max(6,Math.ceil(d/3.3)));
 for(let s of [-.27,.27])span(scene,cableMat,coord(a,s,1.15),coord(b,s,1.15),Math.min(1.14,.024*d+.15),.011,Math.max(6,Math.ceil(d/3.5)));
}
for(let i=0;i<seedPoles-1;i++)if(i!==high.length-1)wireTo(distribution[i],distribution[i+1]);
wireTo(distribution[0],distribution[high.length]);
function addRoutePoles(width,chain,idx,hill=false){
 let prior=null,step=hill?26:18+idx%3*2;
 for(let i=4;i<chain.length;i+=step){
  let [x,z]=chain[i],[ax,az]=chain[Math.max(0,i-3)],[bx,bz]=chain[Math.min(chain.length-1,i+3)],angle=Math.atan2(bx-ax,bz-az);
  let n=null;
  // Reuse a pole when two distribution roads meet.
  let close=distribution.find(q=>Math.hypot(q.x-x,q.z-z)<6.5&&Math.abs(ridgeHeight(x,z)-q.y)<3);
  if(close)n=close;
  else for(let side of [idx%2?1:-1,idx%2?-1:1])for(let extra of [.75,1.45,2.30]){
   if(n)continue;
   let d=width/2+extra,u=x+Math.cos(angle)*d*side,v=z-Math.sin(angle)*d*side;
   if(!inland(u,v)||(!hill&&roadNear(u,v,.22))||blocks.some(([X,Z,W,D])=>Math.abs(u-X)<W+.42&&Math.abs(v-Z)<D+.42)||distribution.some(q=>Math.hypot(q.x-u,q.z-v)<5.3))continue;
   let y=ridgeHeight(u,v),h=7.12+(idx%3)*.22,p=group(scene,u,y,v);p.rotation.y=angle;
   cyl(p,concrete,0,h*.5,0,.095,.158,h,10);cyl(p,poleIron,0,.10,0,.177,.177,.18,10);hardware(p,(distribution.length%4===0),h);
   block(u,v,.33,.33);n=wireNode(u,v,y,angle,h);
  }
  if(n){if(prior)wireTo(prior,n);prior=n;}
 }
}
trails.forEach(([w,p],i)=>addRoutePoles(w,p,i));
addRoutePoles(5.4,hillRoad,20,true);
for(let q of distribution.slice(seedPoles)){
 let nearest=distribution.filter(p=>p.id!==q.id&&Math.abs(p.y-q.y)<4&&Math.hypot(p.x-q.x,p.z-q.z)<25).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];if(nearest)wireTo(q,nearest)
}
// Connect separated branches to a nearby feeder, forming a single connected network where possible.
const roots=distribution.map((q,i)=>i);function find(i){while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i]}return i}
for(let k of wireLinks){let [a,b]=k.split('-').map(Number);roots[find(a)]=find(b)}
for(let q of distribution){let near=distribution.filter(p=>find(p.id)!==find(q.id)&&Math.abs(p.y-q.y)<12&&Math.hypot(p.x-q.x,p.z-q.z)<52).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0];if(near){wireTo(q,near);roots[find(q.id)]=find(near.id)}}
let houseDrops=0;
for(let home of houseDoors){
 let q=distribution.slice().sort((a,b)=>Math.hypot(a.x-home.x,a.z-home.z)-Math.hypot(b.x-home.x,b.z-home.z))[0];if(!q||Math.hypot(q.x-home.x,q.z-home.z)>43)continue;
 let X=home.x+Math.sin(home.angle)*2.95,Z=home.z+Math.cos(home.angle)*2.95,Y=ridgeHeight(X,Z)+2.80;
 span(scene,cableMat,[q.x,q.y+q.h-1.17,q.z],[X,Y,Z],.52,.011,10);
 houseDrops++;
}
villagePower.poles=distribution.length;villagePower.spans=wireLinks.size;villagePower.houses=houseDrops;villagePower.chowkSpansOmitted=kh24ChowkSpansOmitted;villagePower.positions=distribution.map(n=>[n.x,n.y,n.z]);villagePower.lamps=distribution.map(n=>({...n}));

}
// Physical barriers only on real dead ends, never on a road junction.
const endMarkerPositions=[];
for(let i=0;i<trails.length;i++){
 const [width,chain]=trails[i];
 for(let k of [0,chain.length-1]){
  const [ex,ez]=chain[k];
  if(Math.abs(ex)<2&&ez>139&&ez<148)continue; // V13 gate road connects onward to city
  if(trails.some(([w,a],j)=>j!==i&&a.some(([u,v])=>Math.hypot(u-ex,v-ez)<(width+w)*.5+1.3)))continue;
  if(hillRoad.some(([u,v])=>Math.hypot(u-ex,v-ez)<width*.5+2.5))continue;
  let j=k===0?Math.min(3,chain.length-1):Math.max(0,chain.length-4),[u,v]=chain[j],ang=Math.atan2(ex-u,ez-v);
  if(!inland(u,v)||blocks.some(([a,b,w,d])=>Math.abs(a-u)<w+.8&&Math.abs(b-v)<d+.8))continue;
  const root=group(scene,u,ridgeHeight(u,v),v);root.rotation.y=ang;
  let spanW=Math.max(2.05,width-.45),red=0xa92c20,cream=0xeee4c7,dark=0x302c28;
  for(let s of [-1,1]){box(root,dark,s*spanW*.43,.47,0,.09,.94,.09);box(root,0x76736a,s*spanW*.43,.077,0,.32,.154,.51);}
  box(root,cream,0,.72,0,spanW,.31,.105);for(let i=0;i<Math.floor(spanW/.42);i++){
   let xx=-spanW/2+.24+i*.42;box(root,red,xx,.72,.059,.20,.29,.019,0,0,-.42);box(root,red,xx,.72,-.059,.20,.29,.019,0,0,.42);}
  banner(root,'STOP • रस्ता बंद',0,1.15,0.06,Math.min(2.1,spanW-.12),.43,'#a62a20','#fff9df');
  let rearSign=group(root,0,1.15,-.06);rearSign.rotation.y=PI;banner(rearSign,'STOP • रस्ता बंद',0,0,0,Math.min(2.1,spanW-.12),.43,'#a62a20','#fff9df');
  box(root,0x555555,0,1.11,0,.045,.62,.04);
  for(let i=0;i<9;i++){let dx=(-spanW*.49)+spanW*i/8,rock=mesh(root,new T.DodecahedronGeometry(.17+.055*(i%3)),mat(i%2?0x8c8174:0x989185,.9),dx,.17,.53+(i%3)*.15);rock.scale.y=.77;}
  for(let i=0;i<Math.ceil(spanW/.7);i++){let dx=-spanW/2+.35+i*.65;block(u+Math.cos(ang)*dx,v-Math.sin(ang)*dx,.68,.68)}
  endMarkerPositions.push([u,v]);
 }
}
villagePower.ends=endMarkerPositions;
// One original small corrugated-metal street kiosk on every named lane, outside the carriageway.
{
 const shell=finish('metal',0xa84537),red=finish('metal',0x9f3026),steel=finish('metal',0x55565a),edge=finish('metal',0x78342c),brown=finish('wood',0x805235),yellow=finish('metal',0xd9a44b),dark=mat(0x252622,.92),roof=finish('metal',0x6d6358);
 const labels=['किराणा दुकान','चहा टपरी','पान टपरी','दूध केंद्र','जनरल स्टोअर्स','नाश्ता केंद्र','भाजी दुकान','फळांचे दुकान','किराणा दुकान','चहा टपरी','दूध केंद्र','पान टपरी','शेतकरी दुकान','गावठी नाश्ता','किराणा दुकान','जनरल स्टोअर्स','छोटी टपरी','चहा नाश्ता','फळ विक्री'];
 for(let [idx,[width,chain]] of trails.entries()){
  let pick=null,order=[];
  for(let f of [.42,.58,.27,.71,.16,.83,.08,.91])order.push(Math.max(2,Math.min(chain.length-3,Math.round(chain.length*f))));
  for(let k=5;k<chain.length-4;k+=3)order.push(k);
  for(let k of order){if(pick)break;let [cx,cz]=chain[k],a0=chain[Math.max(0,k-3)],a1=chain[Math.min(chain.length-1,k+3)],a=Math.atan2(a1[0]-a0[0],a1[1]-a0[1]);
   for(let side of [idx%2?-1:1,idx%2?1:-1])for(let extra of [2.25,2.95,3.70,4.4]){
    if(pick)continue;let d=width*.5+extra,x=cx+Math.cos(a)*d*side,z=cz-Math.sin(a)*d*side;
    if(!inland(x,z)||ridgeHeight(x,z)>.22||roadNear(x,z,1.59)||ways.some(([u,v,w,h])=>Math.abs(u-x)<w/2+1.6&&Math.abs(v-z)<h/2+1.6)||blocks.some(([u,v,w,h])=>Math.abs(u-x)<w+1.64&&Math.abs(v-z)<h+1.64)||marketUpdate.shops.some(q=>Math.hypot(q.x-x,q.z-z)<10))continue;
    pick={x,z,a:a-side*PI/2,idx,label:labels[idx]};}
  }
  if(!pick)continue;
  let {x,z,a,label}=pick,shop=group(scene,x,ridgeHeight(x,z),z);shop.rotation.y=a;
  let wall=idx%4===1?finish('metal',0xa84f38):idx%4===3?finish('metal',0x8b473b):shell,H=2.30;
  box(shop,0x716252,0,.05,0,2.45,.10,1.90);
  box(shop,wall,0,1.17,-.82,2.36,2.14,.09);
  for(let s of [-1,1]){box(shop,wall,s*1.14,1.16,0,.094,2.1,1.67);
   for(let z=-.73;z<.8;z+=.22)box(shop,edge,s*1.19,1.16,z,.027,2.02,.036);
   box(shop,edge,s*1.12,1.19,.855,.065,2.18,.095);}
  box(shop,red,0,.46,.862,2.32,.72,.065);box(shop,brown,0,1.47,-.70,2.17,1.05,.07);
  // Original folding shutter: some closed in quiet lanes, most open with shelf merchandise.
  let open=label.includes("पान")||label.includes("किराणा")||label.includes("जनरल")||idx%4!==2;
  if(open){box(shop,brown,0,.89,.78,2.48,.078,.61);box(shop,wall,0,2.02,.83,2.27,.43,.085);
   for(let i=0;i<10;i++)box(shop,edge,-1.03+i*.23,2.02,.89,.019,.39,.025);
   for(let y of [1.20,1.67])box(shop,brown,0,y,-.53,2.0,.051,.29);
   for(let j=0;j<12;j++)for(let k=0;k<2;k++){let c=[0xdab161,0xefd097,0x346e46,0xcb5942,0xeee4cc][(j+k+idx)%5];box(shop,c,-.94+j*.167,1.29+k*.47,-.46,.112,.156,.095);}
   for(let k=0;k<6;k++){let m=[0xcb8e3d,0xc9b36a,0x7d9b43][k%3];box(shop,m,-.55+k*.22,1.02,.74,.15,.19,.18)}
   for(let s of [-1,1]){box(shop,red,s*.84,1.42,1.01,.53,1.02,.07,0,s*.24,0);box(shop,steel,s*.84,1.41,1.055,.045,1.12,.027,0,0,s*.46)}
  }else{box(shop,red,0,1.445,.874,2.20,1.26,.062);for(let s of [-1,1]){box(shop,edge,s*.55,1.445,.916,.037,1.38,.03,0,0,s*.68);box(shop,edge,s*.55,1.445,.918,.037,1.38,.03,0,0,-s*.68)}}
  box(shop,roof,0,2.31,0,2.66,.075,2.09,-.055);
  for(let j=-7;j<=7;j++)box(shop,roof,j*.177,2.36,0,.043,.075,2.11,-.055);
  box(shop,edge,0,2.25,.99,2.55,.08,.055);
  banner(shop,label,0,2.04,.939,1.85,.28,'#6e2420','#ffe1aa');if(open){cyl(shop,glow(0xffc879,1.6),0,1.91,.76,.045,.045,.074,8);lit(shop,0,1.85,1.01,0xffd092,1.6,2.5);}
  let w=1.22*Math.abs(Math.cos(a))+.96*Math.abs(Math.sin(a)),d=1.22*Math.abs(Math.sin(a))+.96*Math.abs(Math.cos(a));block(x,z,w*2,d*2);
  marketUpdate.shops.push({...pick,open});
 }
}


await stage('AFTER RAIN　 /　 Calculating bounce light')
scene.updateMatrixWorld(true)
lights.forEach(l=>l.v.applyMatrix4(l.p.matrixWorld))
const giSize=kh23Safe?[1,1,1]:[64,40,416],grid=kh23Safe?new Uint8Array([0,0,0,215]):new Uint8Array(64*40*416*4),stride=2560,gi=new T.Data3DTexture(grid,...giSize)
gi.format=T.RGBAFormat;gi.type=T.UnsignedByteType;gi.minFilter=gi.magFilter=T.LinearFilter;gi.needsUpdate=true
// Each cell stores albedo during voxelization. The completed volume stores
// RGB indirect irradiance and directional sky visibility in the A channel.
const batches=new Map(),bounds=new T.Box3()
scene.traverse(a=>{
 if(!a.isMesh)return
 const g=a.geometry,m=a.material
 if(!g.boundingBox)g.computeBoundingBox()
 bounds.copy(g.boundingBox).applyMatrix4(a.matrixWorld)
 let lo=bounds.min,hi=bounds.max
 const key=[Math.floor((lo.x+hi.x)/84),Math.floor((lo.z+hi.z)/48),m.side,m.map?m.id:'',m.userData.type===6?'road':''].join('/')
 if(!batches.has(key))batches.set(key,[])
 batches.get(key).push(a)
 if(!kh23Safe&&(g===unit||g.type==='CylinderGeometry')&&hi.y>.06&&hi.y-lo.y>.07&&hi.z-lo.z<14&&(hi.x-lo.x)*(hi.z-lo.z)>.017){
 let color=m.color
 for(let z=Math.max(0,Math.floor((lo.z+88)*4));z<Math.min(416,(hi.z+88)*4);z++)
 for(let y=Math.max(0,Math.floor(lo.y*4));y<Math.min(40,hi.y*4);y++)
 for(let x=Math.max(0,Math.floor((lo.x+8)*4));x<Math.min(64,(hi.x+8)*4);x++){
 let j=(x+64*y+stride*z)*4;grid[j]=color.r*255;grid[j+1]=color.g*255;grid[j+2]=color.b*255;grid[j+3]=255
 }}
})
// Compatibility mode never bakes this volume: don't allocate the 1.7MB empty float atlas.
const field=kh23Safe?new Uint8Array(4):new Float32Array(416*8*8*16);
const sources=new T.DataTexture(field,kh23Safe?1:256,kh23Safe?1:416,T.RGBAFormat,kh23Safe?T.UnsignedByteType:T.FloatType);sources.needsUpdate=true;
window.kh24LightState='preview';
function kh24StartLights(){
 if(kh23Safe){window.kh24LightState='mobile-preview';return;}
 if(window.kh24LightState!=='preview'||typeof Worker==='undefined')return;
 window.kh24LightState='baking';
 let lightWorker;
 const fallback=err=>{window.kh24LightState='fallback';lightWorker?.terminate();kh24Warn('lighting','Playing with preview lighting; detailed lighting is unavailable.');};
 try{
  lightWorker=new Worker('src/v20-light-worker.js?v=V20-Roadbook');
  let watchdog=setTimeout(()=>fallback('timeout'),180000);
  lightWorker.onerror=()=>{clearTimeout(watchdog);fallback('worker failed');};
  lightWorker.onmessage=e=>{
   clearTimeout(watchdog);
   if(e.data.error||!e.data.volume||!e.data.lights){fallback(e.data.error);return;}
   const volume=new Uint8Array(e.data.volume),f=new Float32Array(e.data.lights);
   if(volume.length!==grid.length||f.length!==field.length){fallback('invalid bake');return;}
   grid.set(volume);field.set(f);gi.needsUpdate=true;sources.needsUpdate=true;
   window.kh24LightState='detailed';dirty=true;lightWorker.terminate();
  };
  lightWorker.postMessage({voxels:kh24Voxels.buffer,lights:kh24Lights},[kh24Voxels.buffer]);
 }catch(e){fallback(e);}
}
await stage('AFTER RAIN　 /　 Focusing the camera')
const hdr=kh24HDR
function target(w=1,h=1,mips=false){return new T.WebGLRenderTarget(w,h,{type:hdr?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:mips,minFilter:mips?T.LinearMipmapLinearFilter:T.LinearFilter})}
let reflection=target(1,1,true),frame=target(1,1,!kh47Mobile),wet=[]
const atmosphere={rainRoad:{value:0},period:{value:0},volume:{value:gi},lightsTex:{value:sources},stoneTex:{value:stone},ageTex:{value:weather},mirror:{value:null},screenSize:{value:new T.Vector2()},t:{value:0}}
const v9LightGrid=new Uint8Array(512*512*4),v9GridX=480/512,v9GridZ=340/512;
for(const q of villagePower.lamps){const a=q.x+Math.sin(q.a)*1.12,b=q.z+Math.cos(q.a)*1.12;const r=10.8;
 for(let j=Math.max(0,Math.floor((b+185-r)/v9GridZ));j<Math.min(512,Math.ceil((b+185+r)/v9GridZ));j++)for(let i=Math.max(0,Math.floor((a+240-r)/v9GridX));i<Math.min(512,Math.ceil((a+240+r)/v9GridX));i++){
 let d=Math.hypot((i+.5)*v9GridX-240-a,(j+.5)*v9GridZ-185-b),k=(j*512+i)*4;let f=Math.pow(Math.max(0,1-d/r),1.6);v9LightGrid[k]=Math.min(255,v9LightGrid[k]+Math.round(f*220));v9LightGrid[k+3]=255;
 }}
const v9LampMap=new T.DataTexture(v9LightGrid,512,512,T.RGBAFormat);v9LampMap.magFilter=T.LinearFilter;v9LampMap.minFilter=T.LinearFilter;v9LampMap.needsUpdate=true;
atmosphere.v9LampMap={value:v9LampMap};atmosphere.v9Lighting={value:0};atmosphere.v9BeamPos={value:Array.from({length:8},()=>new T.Vector4(0,0,0,0))};atmosphere.v9BeamDir={value:Array.from({length:8},()=>new T.Vector4(0,0,1,0))};
const vertexShader=`
uniform float t;
attribute vec3 info;attribute vec3 albedo;
varying vec3 P,N,K,al;varying vec2 v;
void main(){P=position;
 float gust=.47+.4*sin(.71*t+.04*P.z)+.12*sin(t*1.4);
 float sw=gust*sin(t*2.3+P.z*.6+P.y*.55+P.x*.45);
 if(info.x>9.5){P.x+=sw*min(.27,.039*P.y);P.z+=.026*P.y*gust*sin(t*2.1+P.x);}
 if(info.x>8.5&&info.x<9.5){P.z+=.076*gust*sin(5.*t+P.x*7.+P.y*4.);P.x+=.032*sw;}
 N=normal;K=info;al=albedo;v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}
`
const fragmentShader=`
precision highp sampler3D;uniform float period,rainRoad;
uniform sampler3D volume;
uniform sampler2D pano;uniform sampler2D stoneTex,ageTex,lightsTex,mirror,leaf;
uniform vec2 screenSize;
uniform float t;uniform sampler2D v9LampMap;uniform float v9Lighting;uniform vec4 v9BeamPos[8],v9BeamDir[8];
varying vec3 P,N,K,al;varying vec2 v;
void main(){
 if(cameraPosition.y<0.&&P.y<.001)discard;
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),base=al,V=normalize(cameraPosition-P);
 float ro=K.y,kind=K.x,depth=length(cameraPosition-P),emit=K.z;
 #ifdef MAP
 vec4 m=texture2D(leaf,v);if(m.a<.39)discard;base*=m.rgb;
 #endif
 vec2 coord=abs(n.y)>.79?P.xz:vec2(abs(n.x)>abs(n.z)?P.z:P.x,P.y);
 float wetness=0.,puddle=0.;
 vec2 rip=vec2(0.);
 #ifdef STREET
 vec3 grit=texture2D(stoneTex,P.xz*.178).rgb;
 vec3 fine=texture2D(stoneTex,P.xz*vec2(.89,.94)).rgb;
 float water=grit.g*.72+texture2D(stoneTex,P.zx*.091).g*.42+fine.g*.06;
 puddle=rainRoad*smoothstep(.58,.648,water);
 wetness=rainRoad*(.044+.29*smoothstep(.36,.68,water)+.47*puddle);
 float gravel=clamp(grit.r*.63+fine.r*.44-.045,.08,.95);
 float grain=texture2D(stoneTex,P.xz*2.31).r;
 float edgeWear=smoothstep(.34,.66,texture2D(ageTex,P.xz*.15).r);
 base=mix(vec3(.098,.099,.105),vec3(.168,.148,.122),edgeWear)*(.50+.47*gravel+.36*grain)*(.86+grit.b*.25)*(1.-wetness*.54);
 ro=mix(.93,.18,wetness);
 rip=(vec2(grit.r,grit.b)-.5)*.079+(fine.rb-.5)*.028;
 rip*=1.-.967*puddle;
 n=normalize(n+vec3(rip.x,0.,rip.y)*2.);
 #else
 vec3 stain=texture2D(ageTex,coord*.405).rgb;
 float ao=smoothstep(-.07,.46,P.y);
 float wear=clamp(.4+stain.r*.88+stain.b*.34, .42,1.43);
 if(kind>.5&&kind<1.5)wear*=.42+stain.g*.98;
 if(kind>1.5&&kind<3.5)wear*=.52+stain.g*.67+stain.b*.27;
 if(kind<.5)wear=mix(1.,wear,.45);
 if(kind>1.5&&kind<3.5){
 float runs=smoothstep(.38,.81,stain.g*.76+stain.b*.37);
 wear*=1.-runs*(.15+.31*exp(-abs(P.y-.35)*1.3));
 }
 base*=wear*mix(.47,1.,ao);
 if(kind>.5&&kind<3.5)base=mix(base,vec3(.033,.059,.021),smoothstep(.46,.83,stain.b+.18*stain.r)*(1.-smoothstep(.06,1.1,P.y))*.88);
 #endif
 if(kind>6.5&&kind<7.5){
 vec3 patches=texture2D(ageTex,P.xz*.044).rgb;
 base=mix(vec3(.098,.107,.027),vec3(.24,.125,.052),smoothstep(.28,.65,patches.b))*mix(.45,1.22,patches.r);
 }
 vec3 uvw=(P+n*.245+vec3(8.,0.,88.))/vec3(16.,10.,104.);
 vec4 probe=texture(volume,uvw);
 probe=mix(probe,vec4(.08,.082,.09,.84),smoothstep(6.,8.,abs(P.x)));
 float sky=mix(probe.a,1.,max(smoothstep(8.6,10.,P.y),smoothstep(15.,65.,cameraPosition.y)));
 if(P.y<.01&&kind>6.5&&kind<7.5){
 float grasses=smoothstep(.18,.72,texture2D(ageTex,P.xz*.012).b);
 base=mix(base,vec3(.083,.148,.045)*(.46+grasses),smoothstep(50.,110.,length(P.xz-vec2(0.,-23.)))*.64);
 }
 float nv=max(dot(n,V),.001);
 vec3 bounce=probe.rgb*probe.rgb*.36;
 vec3 ambient=mix(vec3(.064,.061,.079),vec3(.32,.43,.69),n.y*.5+.5)*(.27+.73*sky);
 vec3 col=base*(ambient+bounce+vec3(.19,.077,.046)*max(0.,dot(n,normalize(vec3(.38,.3,-1.))))*sky);
 float daylight=period<1.5?1.:0.;
 if(daylight>.5){
 vec3 dir=normalize(period<.5?vec3(-.62,.51,.65):vec3(.32,.95,.42));
 col=base*(ambient*1.55+bounce+.19+max(dot(dir,n),0.)*sky*(period<.5?vec3(.85,.58,.33):vec3(.88,.83,.75)));
 }else if(period>2.5)col*=vec3(.125,.17,.28);
 if(P.x>67.8&&P.x<80.2&&P.z< -22.91&&P.z> -26.35&&P.y<4.14&&P.x>72.4&&P.x<76.17)col*=.48;
 if(P.y<.07){
 vec2 pc=P.xz-vec2(0.,-14.);
 float island=smoothstep(3.43,4.72,length(pc));
 col*=mix(.42,1.,island);
 float marking=abs(length(pc)-5.68);
 float stripe=step(.13,fract(atan(pc.y,pc.x)*3.81972));
 col=mix(col,vec3(.63,.56,.42)*(period>2.5?.13:1.),(1.-smoothstep(.028,.062,marking))*stripe);
 }
 if(P.x>66.&&P.x<82.&&P.z> -27.&&P.z< -17.){
 float floorShadow=(1.-smoothstep(-23.,-20.6,P.z))*(1.-smoothstep(5.95,6.55,abs(P.x-74.)));
 if(P.y<.05)col*=1.-.51*floorShadow;
 if(P.y<.04)col*=.37+.63*smoothstep(.24,.98,length((P.xz-vec2(68.92,-19.15))*vec2(.75,1.55)));
 if(P.z< -22.77&&P.x>71.93&&P.y<4.1)col*=.59+.41*smoothstep(0.,1.15,4.1-P.y);
 if(P.x>76.8&&P.z< -22.78&&P.y<3.31)col*=.6+.4*smoothstep(0.,1.28,3.31-P.y);
 }
 vec3 spec=vec3(0.);
 ${kh23Safe?'#if 0':'#if 1'}
 int row=int(clamp((P.z+88.)*4.,0.,415.));
 for(int i=0;i<8;i++){
 vec4 a=texelFetch(lightsTex,ivec2(int(clamp(floor(P.x/8.+8.),0.,15.))*16+i*2,row),0);
 vec3 l=a.xyz-P;float dd=dot(l,l);
 if(dd>=a.w*a.w)continue;
 l*=inversesqrt(max(dd,.0001));
 vec3 incident=texelFetch(lightsTex,ivec2(int(clamp(floor(P.x/8.+8.),0.,15.))*16+i*2+1,row),0).rgb*pow(max(0.,1.-dd/(a.w*a.w)),2.)/(dd+.22);
 if(a.w>8.)incident*=.23+.77*smoothstep(-.18,.42,l.y);
 if(a.w>5.&&a.w<7.)incident*=.04+.96*smoothstep(.03,.45,-l.z);
 float nl=max(dot(n,l),0.);
 incident*=mix(1.,.17,daylight);col+=base*incident*nl*.64;
 float nh=max(0.,dot(n,normalize(l+V)));
 float gloss=2./max(.002,ro*ro*ro);
 spec+=incident*pow(nh,gloss)*(.02+.007*gloss)*nl;
 }
 #endif
 if(kind>8.5&&kind<9.5&&emit>.17&&emit<.19)emit=1.9; if(emit>.1)col*=.16;
 col+=spec*.63+base*emit*mix(1.,.24,daylight);
 if(emit>.1&&emit<1.8)col*=.75+.135*sin(P.z*52.)+.10*cos(P.y*3.7);
 #ifdef STREET
 vec2 st=gl_FragCoord.xy/screenSize;
 st.x=1.-st.x;
 // An occasional drop falls from the eaves onto standing water.
 vec2 cell=floor(P.xz*.87);
 float seed=fract(sin(dot(cell,vec2(12.989,38.77)))*482.45);
 float age=fract(t*.27+seed);
 vec2 delta=fract(P.xz*.87)-vec2(.25+seed*.5,.5);
 float dr=length(delta)-age*1.3;
 rip+=delta*sin(dr*128.)*exp(-abs(dr)*29.)*.023*(1.-smoothstep(.09,.205,age))*puddle;
 float fres=.05+.89*pow(1.-nv,3.3);
 float blur=mix(3.8,.08,puddle)*mix(1.,.64,wetness);
 vec3 image=textureLod(mirror,clamp(st+rip,0.,1.),blur).rgb;
 col+=image*(fres*.46+.018)*wetness;
 vec2 under=abs(P.xz-vec2(2.21,1.));
 col*=.16+.84*smoothstep(.72,1.1,max(under.x,under.y*.51));
 col*=1.-.2*smoothstep(2.3,2.9,abs(P.x));
 
 #else
 col+=vec3(.13,.18,.29)*sky*pow(1.-nv,4.)*(1.-ro);
 if(ro<.26&&emit<.1){
 vec3 ref=reflect(-V,n);
 vec2 st=vec2(atan(ref.z,ref.x)*.159155+.5,asin(ref.y)*.31831+.5);
 float visible=smoothstep(.08,.68,ref.y);
 vec3 envRadiance=texture2D(pano,st).rgb;
 ${kh47Mobile?'envRadiance=.028*(exp('+kh51SkyLogGLSL+'*envRadiance)-1.);':''}
 col+=envRadiance*(.02+.24*pow(1.-nv,3.))*visible;
 }
 #endif
 if(v9Lighting>.01){
 float lamp=texture2D(v9LampMap,clamp((P.xz+vec2(240.,185.))/vec2(480.,340.),0.,1.)).r;
 col+=base*vec3(2.65,2.00,1.12)*lamp*v9Lighting*(.32+.68*max(n.y,0.));
 for(int bi=0;bi<8;bi++){vec4 bp=v9BeamPos[bi],bd=v9BeamDir[bi];if(bp.w<.1)continue;vec3 ray=P-bp.xyz;float dist=length(ray),cone=dot(normalize(ray),bd.xyz);if(dist>bp.w||cone<.78)continue;float strength=smoothstep(.78,.97,cone)*pow(max(0.,1.-dist/bp.w),1.35)*max(.21,dot(n,-normalize(ray)))*bd.w;col+=base*vec3(3.9,3.62,2.94)*strength*v9Lighting;}
 }
 vec3 mist=period>2.5?vec3(.023,.033,.075):period<1.5?vec3(.5,.62,.74):vec3(.244,.225,.289);
 float fog=1.-exp(-depth*depth*mix(.000031,.0000011,smoothstep(5.,53.,cameraPosition.y)));
 gl_FragColor=vec4(mix(col,mist,fog),1.);
}
`

// Integrate diffuse irradiance from the actual radiance panorama.
const skySH=new T.SphericalHarmonics3(),vec=new T.Vector3(),basis=new Float32Array(9),im=skyTexture.image
for(let j=0;j<64;j++)for(let i=0;i<128;i++){
 let h=(j/64-.5)*Math.PI,a=(i/128-.5)*2*Math.PI
 vec.set(Math.cos(a)*Math.cos(h),Math.sin(h),Math.sin(a)*Math.cos(h));T.SphericalHarmonics3.getBasisAt(vec,basis)
 let off=4*(Math.floor(j*im.height/64)*im.width+Math.floor(i*im.width/128))
 let c=new T.Vector3(...im.data.slice(off,off+3)).multiplyScalar(1)
 c.set(...c.toArray().map(kh47Mobile?kh51SkyRadiance:T.DataUtils.fromHalfFloat)).multiplyScalar(Math.max(0,Math.sin(h)*4)*Math.cos(h)*Math.PI**2/4096)
 skySH.coefficients.forEach((v,k)=>v.addScaledVector(c,basis[k]))}
const dome=skySH.getIrradianceAt(new T.Vector3(0,1,0),new T.Vector3()).multiplyScalar(1/Math.PI)
atmosphere.skyFill={value:dome}
const pano=skyTexture.clone();pano.mapping=T.UVMapping;pano.needsUpdate=true;atmosphere.pano={value:pano}
const street=new T.Scene();street.background=hdr?skyTexture:new T.Color(0x91a9b5)
const pumpParts=group(street,pumpX,.03,pumpZ);pumpParts.rotation.y=.538
const lever=group(pumpParts,0,1.53,0),metal=new T.MeshStandardMaterial({color:0x939da1,roughness:.49,metalness:.45})
rod3(lever,metal,0,0,0,-.32,.146,0,.043)
rod3(lever,metal,-.32,.146,0,-1.126,-.781,0,.038)
rod3(lever,0x393638,-1.126,-.781,-.167,-1.126,-.781,.167,.035)
const stream=cyl(pumpParts,new T.MeshBasicMaterial({color:0x9ed5f3,transparent:true,opacity:.77}),.553,.827,0,.024,.031,.349,9)
const splash=mesh(pumpParts,new T.TorusGeometry(.116,.009,6,24),new T.MeshBasicMaterial({color:0xb7f6ff}),.555,.67,0,PI/2)
let pumping=-10
function byPump(){return !mounted&&Math.hypot(x-pumpX,z-pumpZ)<2.74}
function useHapsi(){
 if(!byPump()||mapOpen||life-pumping<3.2)return
 pumping=life;message('हापसी　 •　 Pumping water')
 let c=villageSounds.wake();if(!c)return
 let snd=c.createBufferSource(),filter=c.createBiquadFilter(),gain=c.createGain(),t=c.currentTime
 snd.buffer=c.createBuffer(1,c.sampleRate*3,c.sampleRate);let arr=snd.buffer.getChannelData(0)
 for(let i=0;i<arr.length;i++)arr[i]=(Math.random()*2-1)*(.7+.29*Math.cos(i/c.sampleRate*9))
 filter.type='bandpass';filter.frequency.value=1900;filter.Q.value=.56
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.142,t+.5);gain.gain.setValueAtTime(.14,t+2.67);gain.gain.linearRampToValueAtTime(0,t+3)
 snd.connect(filter).connect(gain).connect(villageSounds.bus);snd.start(t+.15)
}
function pumpTick(){
 let t=life-pumping
 lever.rotation.z=t<3?-.334*(1-Math.cos(t*PI*8/3)):0
 splash.visible=stream.visible=t>.18&&t<3.2
 stream.scale.x=stream.scale.z=.85+.28*Math.sin(t*8.37)
 splash.scale.setScalar(.3+1.41*((t*4)%1))
}
$('officeGo').onclick=()=>{
 if(mounted){interactBike();if(mounted)return}
 if(mapOpen)toggleMap()
 keys={};x=1.65;z=-24.86;yaw=1.36;pitch=.247;dirty=true;sway=0;tipUntil=0
}

for(let list of batches.values()){
 let m=list[0].material,road=m.userData.type===6
 let g=new T.BufferGeometry(),count=list.reduce((n,a)=>n+a.geometry.attributes.position.count,0)
 // Preserve positions, UVs, topology and High materials. On phones pack the
 // lighting attributes to 16-bit so the first frame uploads less geometry.
 const Index=kh47Mobile&&count<=65536?Uint16Array:Uint32Array;
 let index=new Index(list.reduce((n,a)=>n+(a.geometry.index?.count||a.geometry.attributes.position.count),0))
 for(let k of ['position','normal','albedo','info','uv']){
  let size=k==='uv'?2:3, len=count*size;
  const attribute=kh47Mobile&&k==='normal'?new T.BufferAttribute(new Int16Array(len),size,true)
   :kh47Mobile&&(k==='albedo'||k==='info')?new T.Float16BufferAttribute(new Uint16Array(len),size)
   :new T.BufferAttribute(new Float32Array(len),size);
  g.setAttribute(k,attribute);
 }
 let q=g.attributes,j=0,id=0,nm=new T.Matrix3()
 for(let a of list){
 let geo=a.geometry,at=geo.attributes,c=a.material.color,d=a.material.userData
 nm.getNormalMatrix(a.matrixWorld)
 for(let i=0;i<at.position.count;i++){
 let k=i+j
 vec.fromBufferAttribute(at.position,i).applyMatrix4(a.matrixWorld);q.position.setXYZ(k,vec.x,vec.y,vec.z)
 vec.fromBufferAttribute(at.normal,i).applyMatrix3(nm).normalize();q.normal.setXYZ(k,vec.x,vec.y,vec.z)
 if(at.color)q.albedo.setXYZ(k,at.color.getX(i)*c.r,at.color.getY(i)*c.g,at.color.getZ(i)*c.b);else q.albedo.setXYZ(k,c.r,c.g,c.b)
 if(at.uv)q.uv.setXY(k,at.uv.getX(i),at.uv.getY(i))
 q.info.setXYZ(k,m===cropsMat||m.vertexColors?10:(d.em===.18||d.em===.65&&!m.map||a.userData.flag||g===unit&&a.scale.z<=.022&&hi.y>4.99&&((lo.x>84&&hi.x<91&&lo.z>-27&&hi.z< -18)||(lo.x>72&&hi.x<74&&lo.z> -24&&hi.z< -23)))?9:d.type||0,a.material.roughness??.8,d.em||0)}
 if(geo.index){for(let v of geo.index.array)index[id++]=v+j}else for(let i=0;i<at.position.count;i++)index[id++]=i+j
 j+=at.position.count}
 g.setIndex(new T.BufferAttribute(index,1));g.computeBoundingSphere()
 let shader=new T.ShaderMaterial({vertexShader,fragmentShader:('uniform vec3 skyFill;\n'+fragmentShader).replace('vec3(.32,.43,.69)','(vec3(.24,.36,.62)+skyFill*.12)'),uniforms:{...atmosphere,leaf:{value:m.map||null}},defines:road?{STREET:1}:m.map?{MAP:1}:{},side:m.side})
 let a=new T.Mesh(g,shader);street.add(a);if(road)wet.push(a)
}
scene.clear();batches.clear();geos.clear();solids.clear()
frame.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
const reverse=camera.clone(),screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
const exposure={value:1.14},time={value:0},meter=new T.WebGLRenderTarget(1,1),measuring={value:false},out=new Uint8Array(4)
// Mobile composes the identical color grade and haze without desktop SSAO, mip bloom or metering.
const kh52MobilePost=`
 varying vec2 v;uniform sampler2D pic,depthMap;
 uniform float nearPlane,exposure,phase19,rain19,kh30Gain,kh30Focus,kh30Filter;uniform vec2 pix;
 #include <tonemapping_pars_fragment>
 void main(){
 vec2 a=v-.5;float radius=dot(a,a);vec2 p=.5+a*(.975+.05*radius);
 vec3 c=texture2D(pic,p).rgb;
 float depth=nearPlane/(1.-texture2D(depthMap,p).x*(1.-nearPlane/620.));
 if(kh30Focus>0.){
  float blur=clamp(abs(1./max(depth,.38)-1./max(kh30Focus,.55))*12.+abs(log(max(depth,.5)/kh30Focus))*.13,0.,3.15);
  if(blur>.16){
   vec2 q=(.0022+blur*.0033)*vec2(1.,pix.x/pix.y);
   vec3 soft=texture2D(pic,p+vec2(q.x,0.)).rgb+texture2D(pic,p-vec2(q.x,0.)).rgb+
             texture2D(pic,p+vec2(0.,q.y)).rgb+texture2D(pic,p-vec2(0.,q.y)).rgb;
   c=mix(c,soft*.25,smoothstep(.14,1.2,blur)*.85);
  }
 }
 float haze=(1.-exp(-max(0.,depth-14.)*(.0019+.002*rain19)))*(1.-smoothstep(490.,600.,depth));
 vec3 air=phase19>2.5?vec3(.021,.035,.071):phase19>1.5?vec3(.54,.29,.21):vec3(.52,.61,.71);
 c=mix(c,air,haze*.8)*(1.-.85*radius);
 c*=mix(vec3(.92,.99,1.07),vec3(1.02,1.01,.976),smoothstep(.02,.52,dot(c,vec3(.21,.72,.07))));
 if(kh30Filter>.5&&kh30Filter<1.5)c*=vec3(1.12,1.01,.87);
 if(kh30Filter>1.5&&kh30Filter<2.5)c*=vec3(.87,1.01,1.14);
 if(kh30Filter>2.5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));
 gl_FragColor=vec4(pow(ACESFilmicToneMapping(c*exposure*kh30Gain),vec3(.454545))*.993+.004,1.);
 }`.replace('#include <tonemapping_pars_fragment>',T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;','const float toneMappingExposure=1.;'));
const post=new T.ShaderMaterial({depthWrite:false,depthTest:false,uniforms:{phase19:atmosphere.period,rain19:atmosphere.rainRoad,nearPlane:{value:.045},depthMap:{value:frame.depthTexture},pix:{value:atmosphere.screenSize.value},pic:{value:frame.texture},time,exposure,measuring,kh30Gain:{value:1},kh30Focus:{value:0},kh30Filter:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:kh47Mobile?kh52MobilePost:`varying vec2 v;
 uniform float phase19,rain19;uniform vec2 pix;uniform sampler2D depthMap;uniform float nearPlane;
 float zAt(vec2 uv){return nearPlane/(1.-texture2D(depthMap,uv).x*(1.-nearPlane/620.));}
 uniform sampler2D pic;uniform float exposure,time,kh30Gain,kh30Focus,kh30Filter;uniform bool measuring;
 #include <tonemapping_pars_fragment>
 void main(){
 if(measuring){float y=0.;for(int i=0;i<6;i++)for(int j=0;j<4;j++){vec3 s=textureLod(pic,vec2(.16+float(i)*.136,.16+float(j)*.215),5.).rgb;y+=log(.012+dot(s,vec3(.21,.72,.07)));}gl_FragColor=vec4(vec3(sqrt(exp(y/24.))),1.);return;}
 vec2 a=v-.5;float r=dot(a,a);vec2 p=.5+a*(.975+.05*r);
 vec3 c=textureLod(pic,p,0.).rgb;
 vec2 u=1./pix;
 vec3 l=textureLod(pic,p-vec2(u.x,0.),0.).rgb,r1=textureLod(pic,p+vec2(u.x,0.),0.).rgb;
 vec3 d=textureLod(pic,p-vec2(0.,u.y),0.).rgb,b1=textureLod(pic,p+vec2(0.,u.y),0.).rgb;
 vec3 av=(l+r1+d+b1)*.25;
 float edge=length(c-av)/(.034+length(c+av));
 c=mix(c,av,.25*smoothstep(.09,.56,edge));
 float depth=zAt(p);
 if(kh30Focus>0.){
  float b=clamp(abs(1./max(depth,.38)-1./max(kh30Focus,.55))*12.+abs(log(max(depth,.5)/kh30Focus))*.13,0.,3.15);
  if(b>.16){
   vec2 tap=(.0022+b*.0033)*vec2(1.,pix.x/pix.y);
   vec3 dof=textureLod(pic,p+vec2(tap.x,0.),min(3.5,b)).rgb+textureLod(pic,p-vec2(tap.x,0.),min(3.5,b)).rgb;
   dof+=textureLod(pic,p+vec2(0.,tap.y),min(3.5,b)).rgb+textureLod(pic,p-vec2(0.,tap.y),min(3.5,b)).rgb;
   c=mix(c,dof*.25,smoothstep(.14,1.2,b)*.85);
  }
 }
 if(depth<32.){
 float ao=0.;
 for(int i=0;i<7;i++){
 float t=float(i)*2.4;
 vec2 delta=vec2(cos(t),sin(t))*u*max(1.6,min(pix.y*.043,(.013+.014*float(i))*pix.y/depth));
 float f=depth-zAt(p+delta),g=depth-zAt(p-delta);
 ao+=smoothstep(.002,.1,f+g)*exp(-2.4*(abs(f)+abs(g)));
 }
 c*=1.-.68*ao/7.;
 }
 vec3 glow=vec3(0.);
 for(int i=2;i<=6;i++){vec3 b=textureLod(pic,p,float(i)).rgb;glow+=max(vec3(0.),b-.28)*.05;}
 c+=glow*.64;
 float haze19=(1.-exp(-max(0.,depth-14.)*(.0019+.002*rain19)))*(1.-smoothstep(490.,600.,depth));
 vec3 air19=phase19>2.5?vec3(.021,.035,.071):phase19>1.5?vec3(.54,.29,.21):vec3(.52,.61,.71);
 c=mix(c,air19,haze19*.80);
 c+=clamp(c-av,vec3(-.024),vec3(.024))*.24*(1.-smoothstep(.05,.28,edge));
 c*=1.-.85*r;
 c*=mix(vec3(.92,.99,1.07),vec3(1.02,1.01,.976),smoothstep(.02,.52,dot(c,vec3(.21,.72,.07))));
 if(kh30Filter>.5&&kh30Filter<1.5)c*=vec3(1.12,1.01,.87);
 if(kh30Filter>1.5&&kh30Filter<2.5)c*=vec3(.87,1.01,1.14);
 if(kh30Filter>2.5)c=vec3(dot(c,vec3(.2126,.7152,.0722)));
 c=ACESFilmicToneMapping(c*exposure*kh30Gain);
 c=pow(c,vec3(.454545));
 float noise=fract(52.982*fract(dot(gl_FragCoord.xy+fract(time)*109.,vec2(.06711,.005838))));
 gl_FragColor=vec4(c*.993+.004+(noise-.5)*.008,1.);}`.replace('#include <tonemapping_pars_fragment>',T.ShaderChunk.tonemapping_pars_fragment.replace('uniform float toneMappingExposure;','const float toneMappingExposure=1.;'))})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),post))
let kh49ResizeTimer=0,kh50WarmBudget=false,kh51BudgetRescue=false;
let kh50Saved=null;
try{const value=localStorage.getItem('kh50Quality');if(['0','1','2'].includes(value))kh50Saved=Number(value);}catch{}
let mode=kh34Forced||kh34Caveat?2:(kh34Request==='high'?1:kh50Saved??1),scale=1,slow=0,fast=0,dirty=true,mirrorPose=new T.Matrix4()
function kh50RefreshGraphics(){
 const label=['Auto','High','Low'][mode]+(hdr?' (HDR)':' (SDR)');
 window.kh24Graphics.profile=label;window.kh24Graphics.hdr=hdr;
 if($('quality'))$('quality').textContent='Quality · '+label;
 if($('v7Quality')){
  const opts=$('v7Quality').options;
  for(const [i,name] of ['Automatic','High','Low'].entries())opts[i].textContent=name+(hdr?' (HDR)':' (SDR)');
  $('v7Quality').value=String(mode);
 }
 if($('kh50GraphicsHint'))$('kh50GraphicsHint').querySelector('.kh50ProfileText').textContent=label+' · Graphics';
 $('khSettings')?.kh21Sync?.();
}
function resize(){
 dirty=true;
 let ratio=Math.min(mode===1&&innerWidth>=1000?Math.max(1.16,devicePixelRatio):devicePixelRatio,mode===1?1.8:mode===2?.72:1.3,Math.sqrt((mode===1?4200000:mode===2?670000:2200000)/(innerWidth*innerHeight)))*scale
 if(kh23Safe){const [dpr,pixels]=(kh47Recovery||kh51BudgetRescue)?[.51,90000]:kh47Mobile?(kh50WarmBudget?[[.66,145000],[.78,176000],[.61,118000]][mode]:[.61,118000]):[[.90,420000],[1.18,650000],[.70,240000]][mode];ratio=Math.min(ratio,dpr*scale,Math.sqrt(pixels/(innerWidth*innerHeight))*scale);}
 let w=Math.max(2,Math.floor(innerWidth*ratio)),h=Math.max(2,Math.floor(innerHeight*ratio));
 const prior=window.kh24Graphics.renderSize;if(prior&&prior[0]===w&&prior[1]===h)return;
 window.kh24Graphics.renderSize=[w,h];
 renderer.setSize(w,h,false);canvas.style.width='100vw';canvas.style.height='100vh'
 camera.aspect=w/h;camera.updateProjectionMatrix();frame.setSize(w,h);
 const reflectScale=Math.min(.5,Math.sqrt(175000/(w*h)));
 reflection.setSize(kh23Safe?2:Math.max(2,Math.floor(w*reflectScale)),kh23Safe?2:Math.max(2,Math.floor(h*reflectScale)));atmosphere.screenSize.value.set(w,h)
}
window.onresize=()=>{if(!kh47Mobile){resize();if(mapOpen)paintMap();return;}clearTimeout(kh49ResizeTimer);kh49ResizeTimer=setTimeout(()=>{if(window.KHMobileLayout?.portrait())return;resize();if(mapOpen)paintMap();},240);};resize()
function kh20Quality(selection){
 mode=[0,1,2].includes(selection)?selection:0;
 scale=1;slow=fast=0;resize();
 kh50RefreshGraphics();
}
kh20Quality(mode);$('quality').onclick=()=>kh20Quality((mode+1)%3);
// Dynamic motorcycles are separate from the village's static geometry batches.
const rides=[],cockpit=new T.Scene(),dashCam=new T.PerspectiveCamera(60,1,.01,4),bars=group(cockpit),rearCam=new T.PerspectiveCamera(68,2,.13,115),rearRT=kh23Safe?target(192,96):target(384,192)
function lightRig(sc){
 sc.environment=hdr?skyTexture:null
 sc.add(new T.HemisphereLight(0xffeee4,0xb5bcd4,.89))
 let sun=new T.DirectionalLight(0xffdbbd,1.52);sun.position.set(-4,5,1);sc.add(sun)}
lightRig(street);lightRig(cockpit)
// Vehicle model slots: temporary CC0 models from Mint. Original requested Sketchfab links
// are documented at the end of this file. Replace the templates here when the GLBs are available.
await stage('KHAKATA / Loading detailed 3D vehicles');
