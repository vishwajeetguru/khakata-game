// V19 | Local, sun-aligned city shadows. Village light volume stays intact.
const sun19=street.children.find(o=>o.isDirectionalLight);
street.add(sun19.target);
const fr19=sun19.shadow.camera;
Object.assign(fr19,{left:-61,right:61,top:61,bottom:-61,near:1,far:230});
fr19.updateProjectionMatrix();
sun19.shadow.mapSize.set(kh47Mobile?512:2048,kh47Mobile?512:2048);
sun19.shadow.bias=-.00022;
sun19.shadow.normalBias=.052;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const far19=new Map();
for(const b of v15Buildings){
 b.low.castShadow=true;
 const m=b.low.material;
 if(m!==v15Solid){
 if(!far19.has(m))far19.set(m,m.clone());
 b.low.material=far19.get(m);
 }
}
for(const o of v15RoadMeshes)o.receiveShadow=true;
wet.push(...v15RoadMeshes);
const reflect19={value:0};
v13CityRoot.traverse(o=>{
 if(!o.isMesh)return;
 o.receiveShadow=true;
 if(o.isInstancedMesh && (o.geometry!==v13CityGeo && o!==shadows16 || [v13Steel,v13Dark,v13Trunk].includes(o.material)))o.castShadow=true;
 if(o.material===v15VehiclePaint)o.castShadow=true;
});
const sunPath19=[[-.62,.51,.65],[.32,.95,.42],[.81,.42,-.37],[-.4,.8,.23]];
const aim19=new T.Vector3();
function light19(){
 reflect19.value=mode===1&&!flight?wetLevel:0;
 const active=mode===1 && v13CityRoot.visible && hour!==3 && !flight && !kh52IOS && (kh47Mobile?kh50WarmBudget&&z>185:z>115);
 sun19.castShadow=renderer.shadowMap.enabled=active;
 const a=sunPath19[hour];
 aim19.set(Math.round(x/4)*4,0,Math.round(z/4)*4);
 sun19.target.position.copy(aim19);
 sun19.position.set(...a).normalize().multiplyScalar(115).add(aim19);
}
v13Kerb.color.setHex(0xa8a197);
v13Concrete.color.setHex(0x99978f);
v15VehiclePaint.roughness=.34;
v15VehiclePaint.metalness=.18;
// Wet asphalt and paving use the same local stone scans as the village.
function surface19(m,kind){
 m.customProgramCacheKey=()=>'kh19-'+kind;
 m.onBeforeCompile=s=>{
 Object.assign(s.uniforms,{rock19:atmosphere.stoneTex,age19:atmosphere.ageTex,wet19:atmosphere.rainRoad,dusk19:atmosphere.v9Lighting});
 s.vertexShader='varying vec3 pos19;\n'+s.vertexShader.replace('#include <project_vertex>',`
 vec4 world19=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 world19=instanceMatrix*world19;
 #endif
 pos19=(modelMatrix*world19).xyz;
 #include <project_vertex>`);
 s.fragmentShader='varying vec3 pos19; uniform sampler2D rock19,age19; uniform float wet19,dusk19;\n'+s.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 uv19=pos19.xz;
 vec3 grit19=texture2D(rock19,uv19*.178).rgb;
 float stain19=texture2D(age19,uv19*.081).r;
 float fine19=texture2D(rock19,uv19*.97).r;
 float pool19=wet19*smoothstep(.46,.69,grit19.g*.7+.38*stain19);
 `+(kind==='road'?`
 diffuseColor.rgb=mix(vec3(.079,.082,.09),vec3(.152,.135,.116),smoothstep(.27,.74,stain19))*(.47+.54*grit19.r+.49*fine19)*(1.-.48*pool19);
 `:kind==='stone'?`
 vec2 q19=uv19*vec2(.8,1.6);
 vec2 dist19=abs(fract(q19)-.5);
 vec2 seam19=smoothstep(vec2(.472),vec2(.49),dist19)*(1.-smoothstep(vec2(.015),vec2(.20),fwidth(q19)));
 diffuseColor.rgb*=(.54+.46*stain19+.38*fine19)*(1.-.31*max(seam19.x,seam19.y))*(1.-.3*pool19);
 `:`
 vec2 face19=vec2(pos19.x+pos19.z,pos19.y);
 float patina19=texture2D(age19,face19*vec2(.16,.08)).r;
 float speck19=texture2D(rock19,face19*.57).r;
 float lum19=dot(diffuseColor.rgb,vec3(.21,.72,.07));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(lum19),.18)*(.72+.35*patina19+.19*speck19)*(.62+.38*smoothstep(.0,2.4,pos19.y));
 `));
 if(kind==='far'||kind==='wall')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 vec2 bay19=face19/vec2(2.94,3.06);
 vec2 cell19=abs(fract(bay19)-.5);
 float lamp19=fract(sin(dot(floor(bay19),vec2(12.73,76.43)))*27834.3);
 float glass19=1.-smoothstep(.27,.34,max(cell19.x,cell19.y));
 if(abs(normalize(cross(dFdx(pos19),dFdy(pos19))).y)<.22 && pos19.y>1.35){
 float tint19=${kind==='far'?'smoothstep(.12,.28,lum19)':'0.'};
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.061,.099,.132)*(.68+lamp19*.52),tint19*glass19*.81);
 float lit19=${kind==='far'?'glass19':'(1.-smoothstep(.055,.135,lum19))'};
 totalEmissiveRadiance+=vec3(.95,.54,.21)*dusk19*lit19*smoothstep(.67,.71,lamp19)*.68;
 }`);
 if(kind==='road'){
 Object.assign(s.uniforms,{mirror19:atmosphere.mirror,view19:atmosphere.screenSize,strength19:reflect19});
 s.fragmentShader='uniform sampler2D mirror19;uniform vec2 view19;uniform float strength19;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 if(strength19>.001 && pos19.y<.16 && pool19>.005){
 vec2 screen19=gl_FragCoord.xy/view19;
 screen19.x=1.-screen19.x;
 vec2 wave19=(grit19.rb-.5)*(.024-.021*pool19);
 vec3 reflected19=textureLod(mirror19,clamp(screen19+wave19,vec2(.001),vec2(.999)),mix(3.7,.6,pool19)).rgb;
 float angle19=1.-abs(normalize(cameraPosition-pos19).y);
 totalEmissiveRadiance+=reflected19*pool19*(.036+.32*pow(angle19,4.));
 }`);
 s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=mix(.89,.23,pool19);`);
 }
 };
 m.needsUpdate=true;
}
for(const m of [v13Kerb,v13Concrete])surface19(m,'stone');
surface19(v15RoadMat,'road');
for(const m of far19.values())surface19(m,'far');
for(const m of [...v15TintMats.values(),v15Solid])surface19(m,'wall');

// The village is merged static geometry. Refresh its sun depth only on time
// changes or after crossing a 40 m cache boundary, never on every frame.
// The 2048 depth pass is for desktop. High on phones keeps the original contact shadows.
const village19=kh47Mobile?null:new T.Scene(), eye19=kh47Mobile?null:new T.OrthographicCamera(-86,86,86,-86,1,360);
const depth19=kh47Mobile?null:new T.WebGLRenderTarget(2048,2048);
if(depth19)depth19.depthTexture=new T.DepthTexture(2048,2048,T.UnsignedIntType);
const villageLight19={value:0}, villageMatrix19={value:new T.Matrix4()};
const casters19=new Map();
if(!kh47Mobile)for(const o of street.children){
 const m=o.material;
 if(!m?.isShaderMaterial || !m.uniforms.volume || !o.geometry.attributes.albedo)continue;
 const leaf=m.uniforms.leaf.value;
 if(!casters19.has(leaf))casters19.set(leaf,new T.MeshBasicMaterial({side:T.DoubleSide,map:leaf,alphaTest:leaf? .4:0,colorWrite:false}));
 village19.add(new T.Mesh(o.geometry,casters19.get(leaf)));
 Object.assign(m.uniforms,{sunMap19:{value:depth19.depthTexture},sunMatrix19:villageMatrix19,sunPower19:villageLight19});
 m.fragmentShader=`uniform sampler2D sunMap19;uniform mat4 sunMatrix19;uniform float sunPower19;
 `+m.fragmentShader.replace('vec3 mist=',`
 if(sunPower19>0. && emit<.1){
 vec3 coord19=(sunMatrix19*vec4(P+.075*n,1.)).xyz*.5+.5;
 float rim19=max(abs(coord19.x-.5),abs(coord19.y-.5));
 if(rim19<.499){
 float occl19=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
 float d19=texture2D(sunMap19,coord19.xy+vec2(float(i),float(j))/2048.).r;
 occl19+=smoothstep(.00027,.00063,coord19.z-d19);
 }
 col*=1.-vec3(.55,.49,.41)*sunPower19*(occl19/9.)*(1.-smoothstep(.39,.499,rim19));
 }}
 vec3 mist=`);
 m.needsUpdate=true;
}
let tile19='';
function villageSun19(){
 if(kh47Mobile)return;
 villageLight19.value=mode===1 && hour!==3 && z<165 && !flight ? 1.-.63*wetLevel : 0;
 if(!villageLight19.value)return;
 const u=Math.round(x/40)*40,v=Math.round(z/40)*40,key=[u,v,hour].join('/');
 if(key===tile19)return;
 const center19=new T.Vector3(u,0,v);
 eye19.position.set(...sunPath19[hour]).normalize().multiplyScalar(175).add(center19);
 eye19.lookAt(center19);eye19.updateMatrixWorld();
 villageMatrix19.value.multiplyMatrices(eye19.projectionMatrix,eye19.matrixWorldInverse);
 const previous=renderer.getRenderTarget();
 renderer.setRenderTarget(depth19);renderer.render(village19,eye19);renderer.setRenderTarget(previous);
 tile19=key;
}

// Cars are children of street, outside the city batch.
for(const {model,data} of v15VehicleSet){
 model.traverse(o=>{if(o.material===v15VehiclePaint || o.material===v15TrafficWheel)o.castShadow=true});
 vehicleGroundShadow(model,data.size[0]*1.48,data.size[2]*1.25);
 model.children.at(-1).position.y=.022;
}
v15TrafficWheel.color.setHex(0x62676c);
const feet19=new T.Mesh(new T.PlaneGeometry(1.12,.87),vehicleShadow);
feet19.rotation.x=-Math.PI/2;street.add(feet19);
// Warm light footprints at each actual pole, one draw for the whole district.
const poolMat19=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power19:atmosphere.v9Lighting},
 vertexShader:`varying vec2 local19;void main(){local19=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 local19;uniform float power19;void main(){
 float fade19=max(0.,1.-length(local19));gl_FragColor=vec4(.34,.187,.063,fade19*fade19*power19);}`
});
const pools19=new T.InstancedMesh(new T.PlaneGeometry(16,16),poolMat19,v13City.lamps.length);
v13City.lamps.forEach((p,i)=>{
 const o=new T.Object3D();o.rotation.x=-Math.PI/2;
 o.position.set(p.x,Math.max(.066,p.y-4.85+.066),p.z);o.updateMatrix();pools19.setMatrixAt(i,o.matrix);
});
pools19.computeBoundingSphere();v13CityRoot.add(pools19);
function contacts19(){
 pools19.visible=v9Night>0;
 feet19.visible=avatar.r.visible&&!mounted&&!controlled&&!flight;
 if(feet19.visible)feet19.position.set(x,ridgeHeight(x,z)+(z>145?.064:.018),z);
}
