const v11HorseBytes=Uint8Array.from(atob(window.KHAssets["animals/horse"]),l=>l.charCodeAt(0));
const v11HorseAsset=await v9Loader.parseAsync(v11HorseBytes.buffer,'');
const v11HorseModel=v11HorseAsset.scene, v11HorseFit=new T.Group();horse.clear();horse.add(v11HorseFit);v11HorseFit.add(v11HorseModel);horse.userData.vehicleAsset='Horse.glb • kenchoo';
v11HorseModel.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,c=new Float32Array(p.count*3),b=new T.Color(0x774323),dark=new T.Color(0x2b1a13),light=new T.Color(0xaa7146);
 for(let i=0;i<p.count;i++){let y=p.getY(i),z=p.getZ(i),col=o.isSkinnedMesh?b.clone():new T.Color(0x171511);if(o.isSkinnedMesh){col.lerp(light,T.MathUtils.clamp((y-.4)*.25,0,.34));if(y<.17||z<-.47&&y>.65||y>1.67&&z>.25&&z<.97)col.lerp(dark,.84);if(z>1.19)col.lerp(dark,.53);col.multiplyScalar(.91+.09*Math.sin(y*25+z*14)**2)}col.toArray(c,i*3)}
 o.geometry.setAttribute('color',new T.BufferAttribute(c,3));o.material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.82,metalness:0,side:T.DoubleSide});o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
});
const v11HorseMixer=new T.AnimationMixer(v11HorseModel),v11HorseClip=v11HorseAsset.animations[0],v11HorseAction=v11HorseClip&&v11HorseMixer.clipAction(v11HorseClip);
if(v11HorseAction){v11HorseAction.play();v11HorseMixer.update(0);v11HorseAction.paused=true;}
const v11HorseBox=v9Bounds(v11HorseModel),v11HorseSize=v11HorseBox.getSize(new T.Vector3()),v11HorseCenter=v11HorseBox.getCenter(new T.Vector3()),v11HorseScale=1.95/Math.max(.01,v11HorseSize.y);
v11HorseFit.scale.setScalar(v11HorseScale);v11HorseFit.position.set(-v11HorseCenter.x*v11HorseScale,-v11HorseBox.min.y*v11HorseScale,-v11HorseCenter.z*v11HorseScale);
const v11HorseSeat=[0,1.49,-.23];let saddle=group(horse,...v11HorseSeat);ell(saddle,0x4a2c1a,0,-.047,0,.27,.085,.34);box(saddle,0x69412b,0,.022,-.03,.41,.065,.39);for(let q of [-1,1]){rod3(saddle,0x3a251a,q*.20,.02,0,q*.26,-.56,-.025,.019);mesh(saddle,new T.TorusGeometry(.075,.012,6,12),0x544c40,q*.26,-.59,-.025,0,PI/2)}
vehicleGroundShadow(horse,1.15,2.35);
function v11HorseTick(dt){if(!v11HorseAction)return;let speed=controlled?.vehicle?.f===hf?Math.abs(hf.speed||0):0;if(!speed)hf.speed=0;v11HorseAction.paused=speed<.08;v11HorseAction.setEffectiveTimeScale(Math.min(2.5,Math.max(.32,speed*.53)));v11HorseMixer.update(dt);if(speed<.08){v11HorseAction.time=0;v11HorseMixer.update(0);}saddle.position.y=v11HorseSeat[1]+(speed>.08?Math.sin(v11HorseAction.time*PI*2/v11HorseClip.duration)*.035:0);}
window.v11VoiceBusy=()=>!!(v11VoiceSource||v11Native||v11Pending);
window.v11VendorAlt=(count)=>{if(count%3!==0||!v11Allowed()||v11VoiceSource||v11Native||v11Pending||v10TeaSource||v10ImpactSource||life<v11NextVoice)return false;let p=veggieSeller.root.position;v11Voice('baigan',p.x,p.z,16);return true;};
window.v11Test={
 state(){return {shops:v11Shops.map(s=>({label:s.label,main:!!s.main,position:[s.px,s.pz],angle:s.a,actor:s.p.name,full:!!khNPCs.get(s.p),visible:!!khNPCs.get(s.p)?.root.visible})),horse:{asset:horse.userData.vehicleAsset,position:[hf.u,hf.v],clip:v11HorseClip?.name,time:v11HorseAction?.time,paused:v11HorseAction?.paused,scale:v11HorseScale,size:v11HorseSize.toArray(),skinned:v11HorseModel.getObjectsByProperty('isSkinnedMesh',true).length},voices:Object.keys(v11VoiceData),plays:v11Plays,history:v11History,horns:v11Horns,hornEvents:v11HornEvents,traffic:[...v11TrafficSpecs].map(([f,s])=>({kind:s.kind,position:[f.u,f.v],heading:f.heading,blocked:s.blocked,enabled:s.enabled(),wait:f.wait||0}))}},
 async decode(){await Promise.all(Object.keys(v11VoiceData).map(k=>v11Decode(k)));return Object.fromEntries(Object.entries(v11Buffers).map(([k,b])=>[k,b.duration]));},
 async play(key){return v11Voice(key,x,z,13,true)}, 
 async block(kind='auto'){let [f,s]=[...v11TrafficSpecs].find(([f,s])=>s.kind===kind&&s.enabled());f.wait=0;let a=f.heading,ox=x,oz=z;x=f.u+Math.sin(a)*(s.front+.9);z=f.v+Math.cos(a)*(s.front+.9);let b=v11Blocking(f),pre=[f.u,f.v];f.step(.1);let stopped=f.speed===0&&f.u===pre[0]&&f.v===pre[1];v11NextVoice=-1;for(let i=0;i<23;i++){life+=.1;v11TrafficSound(.1)}await new Promise(r=>setTimeout(r,180));let during={blocked:b,stopped,horns:v11Horns,voice:v11VoiceInfo?.key,seconds:s.blocked};x=f.u+Math.sin(a)*(s.front+.9)+Math.cos(a)*4;z=f.v+Math.cos(a)*(s.front+.9)-Math.sin(a)*4;v11TrafficSound(.1);let clear=!v11Blocking(f);let before=[f.u,f.v];f.step(.1);return {...during,clear,resumed:Math.hypot(f.u-before[0],f.v-before[1])>0,clearedSeconds:s.blocked};},
 shop(i=0){let s=v11Shops[i],dist=s.main?4.05:2.65;review.pose(s.x+Math.sin(s.a)*dist,s.z+Math.cos(s.a)*dist,s.a,-.05);updateFullNPCs(.1);return this.state().shops[i]},
 horseRide(){if(controlled||mounted)criticalTest.exit();x=hf.u+1.1;z=hf.v;let act=actions.find(a=>a.label==='Horse riding · U');act.fn();return controlled?.name},
 horseStep(){hf.speed=2.3;v11HorseTick(.4);return this.state().horse;},
};

window.v11BlockCheck=v11Blocking;
await stage("KHAKATA / Finalizing world");
// One supplied MP3, external relative URL; one shared playhead, no embedded audio or duplicate playback.
const v12TrackStarts=[0,329.07,804.88,1163.68,1451.58,1776.36,2249.04,2606.60,2967.24,3302.69,3677.20,4040.78,4339.18,4699.30,5032.48,5437.20,5871.42,6243.60,6585.13,6988.01];
const v12MusicFile=null,v12Duration=7305.456327;
const v12Audio=document.createElement('audio');v12Audio.id='v12ExternalAudio';v12Audio.preload='metadata';if(v12MusicFile)v12Audio.src=v12MusicFile;v12Audio.loop=true;v12Audio.volume=.65;document.body.append(v12Audio);
const v12Hud=document.createElement('div');v12Hud.id='v12MusicHUD';v12Hud.innerHTML='<button type="button" id="v12PhoneButton" class="kh21Icon" aria-label="Mobile phone" aria-controls="v12MusicPanel" aria-expanded="false" aria-keyshortcuts="O" title="Mobile phone · O">'+window.kh21Icon('phone')+'</button><button id="v12RadioButton" title="Control salon radio · K" hidden>♫ Salon radio · K</button><span id="v12MusicHint" hidden></span>';document.body.append(v12Hud);
const v12Panel=document.createElement('section');v12Panel.id='v12MusicPanel';v12Panel.hidden=true;v12Panel.setAttribute('aria-label','Music controls');
v12Panel.innerHTML='<div class="v12top"><span id="v12PhoneClock">07:00</span><span id="v12Device">KHAKATA PHONE</span></div><div class="v12app"><div><h2 id="v12PanelTitle">Music</h2><p id="v12PanelSubtitle">Local jukebox</p></div><button id="v12Close" aria-label="Close music controls">×</button></div><div class="v12art"><strong>90s<br>HINDI HITS<small>RETRO JUKEBOX</small></strong></div><div class="v12trackhead"><strong id="v12TrackTitle">Track 01</strong><small id="v12TrackCount">01 / 20</small></div><div id="v12Output" class="v12out">Choose Play to connect earphones</div><label id="v12Carry" hidden style="font-size:11px;display:flex;align-items:center;gap:5px;color:#ded4b6"><input id="v12CarryCheck" type="checkbox"> Continue on earphones when leaving salon</label><input id="v12Seek" type="range" min="0" max="1000" value="0" aria-label="Seek current track"><div class="v12times"><span id="v12Elapsed">0:00</span><span id="v12TrackLength">0:00</span></div><div class="v12controls"><button id="v12Prev" aria-label="Previous track">◀◀</button><button id="v12Play" aria-label="Play or pause">▶ Play</button><button id="v12Next" aria-label="Next track">▶▶</button></div><div class="v12vol"><span>Volume</span><input id="v12Volume" type="range" min="0" max="100" value="65" aria-label="Music volume"><output id="v12VolLabel">65%</output></div><div class="v12playlist-label"><span>PLAYLIST</span><span>Approx. track markers</span></div><div id="v12TrackList"></div><div id="v12MusicError" role="status" hidden></div><div class="v12foot"><span id="v12MusicFileText">External MP3 · shared playback</span><button id="v12ChooseFile">Choose MP3</button><input id="v12File" type="file" accept="audio/*,.mp3" hidden></div>';
document.body.append(v12Panel);
let v12Mode=null,v12Near=false,v12Personal=false,v12SalonPaused=false,v12Source='off',v12Vol=.65,v12PlayPending=false,v12Blocked=false,v12MediaError=false,v12SeekPending=null,v12UIAt=0,v12EarPoseAt=-100,v12WasEar=false,v12BlobUrl=null;
let v12PreviousTrack=-1,v12PlayerStartCount=0,v12Transitions=[],v12LastTime=0;
const v12Fmt=t=>{t=Math.max(0,Math.floor(t||0));let h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(s).padStart(2,'0')};
function v12DurationNow(){return Number.isFinite(v12Audio.duration)&&v12Audio.duration>0?v12Audio.duration:v12Duration}
function v12Tracks(){return v12TrackStarts.filter(t=>t<v12DurationNow()-.1)}
function v12TrackIndex(time=v12Audio.currentTime){let l=v12Tracks(),i=l.findIndex(t=>t>time+.06);return i<0?l.length-1:Math.max(0,i-1)}
function v12TrackEnd(i){return v12Tracks()[i+1]??v12DurationNow()}
function v12Name(i){return 'Track '+String(i+1).padStart(2,'0')}
function v12NearDistance(){return Math.hypot(x-v12Salon.u,z-v12Salon.v)}
function v12SetOutput(source){if(v12Source===source)return;v12Transitions.push({from:v12Source,to:source,time:v12Audio.currentTime});if(v12Transitions.length>30)v12Transitions.shift();v12Source=source;}
function v12SetError(msg){let q=$('v12MusicError');q.hidden=!msg;q.textContent=msg||''}
function v12UseAudio(){return villageSounds.audible&&!settings.open&&!mapOpen&&!document.hidden;}
function v12Wanted(){return v12Source==='salon'?!v12SalonPaused:v12Source==='earphones'&&v12Personal;}
function v12EarActive(){return v12Source==='earphones'&&v12Personal&&!v12Audio.paused&&v12UseAudio()}
function v12ApplyAudio(gesture=false){
 if(gesture){v12Blocked=false;villageSounds.wake();}
 let distance=v12NearDistance(),near=!inside&&!flight&&(v12Near?distance<15.5:distance<=11.5);
 if(near!==v12Near){v12Near=near;if(near){v12SalonPaused=false;v12SetOutput('salon')}else if(v12Mode==='radio')v12ClosePanel();}
 v12SetOutput(v12Near?'salon':v12Personal?'earphones':'off');
 let wanted=!!(v12MusicFile||v12BlobUrl)&&!window.yt16active&&v12Wanted()&&v12UseAudio()&&!v12MediaError;
 let volume=v12Source==='salon'?v12Vol*Math.max(.04,1-distance/16.5):v12Source==='earphones'?v12Vol:0;
 v12Audio.volume=Math.max(0,Math.min(1,volume));
 if(wanted){if(v12Audio.paused&&!v12PlayPending&&!v12Blocked){v12PlayPending=true;let promise=v12Audio.play();if(promise?.then)promise.then(()=>{v12PlayPending=false;v12PlayerStartCount++;if(!v12Wanted()||!v12UseAudio())v12Audio.pause();v12SetError('')}).catch(e=>{v12PlayPending=false;if(e.name==='NotAllowedError'){v12Blocked=true;v12SetError('Press Play or click the game to enable music.')}else if(e.name!=='AbortError'){v12MediaError=true;v12SetError('Audio unavailable. Choose the original MP3 file.')}});else v12PlayPending=false}}
 else if(!v12Audio.paused)v12Audio.pause();
 let ear=v12EarActive();if(ear&&!v12WasEar)v12EarPoseAt=performance.now();v12WasEar=ear;
 $('v12RadioButton').hidden=!v12Near;let hint=$('v12MusicHint');hint.hidden=v12Source==='off';hint.textContent=v12Source==='salon'?(v12Audio.paused?'Salon radio · paused':'♫ Salon speaker · earphones off'):(v12Audio.paused?'Headphones · paused':'♫ Earphones · '+v12Name(v12TrackIndex()));
}
function v12RefreshTracks(){let list=$('v12TrackList');list.innerHTML='';for(let [i,t] of v12Tracks().entries()){let b=document.createElement('button');b.textContent=v12Name(i);let small=document.createElement('small');small.textContent=v12Fmt(t)+' · '+v12Fmt(v12TrackEnd(i)-t);b.append(small);b.onclick=()=>{v12Select(i,true)};list.append(b)}v12PreviousTrack=-1;}
function v12UI(force=false){let now=performance.now();if(!force&&now-v12UIAt<180)return;v12UIAt=now;if(v12Panel.hidden)return;
 let time=v12Audio.currentTime||0,i=v12TrackIndex(time),list=v12Tracks(),start=list[i],end=v12TrackEnd(i),len=Math.max(.01,end-start);
 $('v12PhoneClock').textContent=String(Math.floor(gameMinutes/60)%24).padStart(2,'0')+':'+String(Math.floor(gameMinutes%60)).padStart(2,'0');
 $('v12TrackTitle').textContent=v12Name(i);$('v12TrackCount').textContent=String(i+1).padStart(2,'0')+' / '+list.length;$('v12Elapsed').textContent=v12Fmt(Math.max(0,time-start));$('v12TrackLength').textContent=v12Fmt(len);
 if(document.activeElement!==$('v12Seek'))$('v12Seek').value=String(Math.round(Math.min(1,Math.max(0,(time-start)/len))*1000));
 let out=!v12MusicFile&&!v12BlobUrl?'No music bundled. Choose a local MP3.':v12MediaError?'MP3 file not connected':v12Source==='salon'?'Salon speaker · earphones disconnected':v12Source==='earphones'?(v12Audio.paused?'Earphones · paused':'Earphones connected'):'Personal music · ready';if(v12Source==='salon'&&v12Mode==='phone'&&v12Personal)out+=' · resumes on exit';
 $('v12Output').textContent=out;$('v12Carry').hidden=!(v12Mode==='phone'&&v12Near);$('v12CarryCheck').checked=v12Personal;$('v12Play').textContent=v12Audio.paused?'▶ Play':'Ⅱ Pause';$('v12Play').setAttribute('aria-label',v12Audio.paused?'Play':'Pause');
 if(v12PreviousTrack!==i){v12PreviousTrack=i;[...$('v12TrackList').children].forEach((b,j)=>b.classList.toggle('active',j===i));}
}
function v12PlayIntent(){if(v12Mode==='phone')v12Personal=true;if(v12Near)v12SalonPaused=false;else v12Personal=true;v12ApplyAudio(true);v12UI(true)}
function v12Toggle(){if(v12Audio.paused){v12PlayIntent()}else{if(v12Near)v12SalonPaused=true;else v12Personal=false;v12ApplyAudio(true);v12UI(true)}}
function v12SeekTo(t){let target=Math.max(0,Math.min(v12DurationNow()-.10,t));try{if(v12Audio.readyState===0){v12SeekPending=target;}else{v12Audio.currentTime=target;v12SeekPending=null}}catch{v12SeekPending=target;}}
function v12Select(i,play=false){let list=v12Tracks();i=(i%list.length+list.length)%list.length;v12SeekTo(list[i]+.07);if(play)v12PlayIntent();else{v12ApplyAudio();v12UI(true)}}
function v12Open(mode){if(settings.open||mapOpen||flight)return false;if(mode==='radio'&&!v12Near){message('Move closer to the hair salon');return false}
 window.endYT16?.();v12Mode=mode;v12Panel.hidden=false;$('v12PhoneButton').setAttribute('aria-expanded',String(mode==='phone'));keys={};v12Panel.classList.toggle('radio',mode==='radio');$('v12Device').textContent=mode==='radio'?'GANESH SALON':'KHAKATA PHONE';$('v12PanelTitle').textContent=mode==='radio'?'Salon radio':'Music';$('v12PanelSubtitle').textContent=mode==='radio'?'Village jukebox · local speaker':'Personal MP3 player';v12ApplyAudio(true);v12UI(true);return true}
function v12ClosePanel(){window.endYT16?.();v12Mode=null;v12Panel.hidden=true;$('v12PhoneButton').setAttribute('aria-expanded','false');keys={};}
window.v12OpenSalon=()=>v12Open('radio');
$('v12PhoneButton').onclick=()=>v12Mode==='phone'?v12ClosePanel():v12Open('phone');$('v12RadioButton').onclick=()=>v12Mode==='radio'?v12ClosePanel():v12Open('radio');$('v12Close').onclick=v12ClosePanel;
$('v12CarryCheck').onchange=e=>{v12Personal=e.target.checked;v12ApplyAudio(true);v12UI(true)};$('v12Play').onclick=v12Toggle;$('v12Prev').onclick=()=>{let i=v12TrackIndex();v12Select(i-1,true)};$('v12Next').onclick=()=>v12Select(v12TrackIndex()+1,true);
$('v12Seek').addEventListener('input',e=>{let i=v12TrackIndex(),a=v12Tracks()[i];v12SeekTo(a+Math.min(.999,Number(e.target.value)/1000)*(v12TrackEnd(i)-a));v12UI(true)});$('v12Seek').addEventListener('change',()=>{$('v12Seek').blur();v12UI(true)});
$('v12Volume').oninput=e=>{v12Vol=Number(e.target.value)/100;$('v12VolLabel').value=Math.round(v12Vol*100)+'%';v12ApplyAudio(true)};
$('v12ChooseFile').onclick=()=>$('v12File').click();
$('v12File').onchange=e=>{let f=e.target.files?.[0];if(!f)return;if(v12BlobUrl)URL.revokeObjectURL(v12BlobUrl);let old=v12Audio.currentTime;v12Audio.pause();v12BlobUrl=URL.createObjectURL(f);v12Audio.src=v12BlobUrl;v12MediaError=false;v12Blocked=false;v12SeekPending=old;v12Audio.load();v12SetError('');$('v12MusicFileText').textContent='Local MP3 selected';v12ApplyAudio(true)};
v12Audio.addEventListener('loadedmetadata',()=>{v12MediaError=false;v12RefreshTracks();if(v12SeekPending!==null)v12SeekTo(v12SeekPending);v12UI(true);v12ApplyAudio()});
v12Audio.addEventListener('error',()=>{v12MediaError=true;v12PlayPending=false;v12SetError('MP3 missing. Extract the game with the assets folder, or Choose MP3.');v12UI(true)});
v12Audio.addEventListener('play',()=>v12UI(true));v12Audio.addEventListener('pause',()=>v12UI(true));v12Audio.addEventListener('seeked',()=>v12UI(true));
document.addEventListener('visibilitychange',()=>v12ApplyAudio());document.addEventListener('pointerdown',()=>{if(v12Blocked||v12Wanted())v12ApplyAudio(true)},true);
// Window capture precedes existing document capture for Escape. Prevent game keys while controlling the phone.
window.addEventListener('keydown',e=>{
 if(settings.open||mapOpen)return;
 if(e.target.id==='url16'&&e.code!=='Escape')return;if(e.code==='KeyO'||e.code==='KeyK'){if(e.repeat)return;e.preventDefault();e.stopImmediatePropagation();let mode=e.code==='KeyO'?'phone':'radio';if(v12Mode===mode)v12ClosePanel();else v12Open(mode);return}
 if(v12Mode){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();v12ClosePanel();return}if(e.code==='KeyV'){setTimeout(()=>v12ApplyAudio(),30);return}if(e.target.closest?.('#v12MusicPanel')){e.stopPropagation();return}if(e.code==='Space'){e.preventDefault();e.stopImmediatePropagation();v12Toggle();return}if(e.code==='ArrowRight'||e.code==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();v12Select(v12TrackIndex()+(e.code==='ArrowRight'?1:-1),true);return}e.preventDefault();e.stopImmediatePropagation()}
},true);
v12Panel.addEventListener('pointerdown',e=>e.stopPropagation());v12Panel.addEventListener('wheel',e=>e.stopPropagation(),{passive:true});
v12RefreshTracks();if(v12Audio.error){v12MediaError=true;v12SetError('MP3 missing. Extract both files, or Choose MP3.')}
function v12MusicTick(dt){v12Salon.poleCore.rotation.y+=dt*.65;if(settings.open||mapOpen){if(v12Mode)v12ClosePanel();}v12ApplyAudio();v12UI();}

// Worn-in white in-ear earbuds and a handheld phone: actual game meshes, not only HUD icons.
const v12Accessories=new WeakMap(),v12PhoneWorld=group(street),v12PhoneBody=new T.MeshStandardMaterial({color:0x202627,roughness:.56,metalness:.33}),v12ScreenMaterial=new T.MeshStandardMaterial({color:0x41615d,emissive:0x253b34,emissiveIntensity:.9,roughness:.24});
box(v12PhoneWorld,v12PhoneBody,0,0,0,.077,.151,.012);box(v12PhoneWorld,v12ScreenMaterial,0,0,-.007,.068,.137,.003);box(v12PhoneWorld,0xceb887,0,-.014,-.009,.049,.003,.001);box(v12PhoneWorld,0xdee0cc,0,.042,-.009,.046,.034,.001);box(v12PhoneWorld,0x242c2e,.020,.056,.008,.017,.021,.005);
v12PhoneWorld.visible=false;
function v12Accessory(a){let got=v12Accessories.get(a);if(got)return got;let head=a.nodes.find(n=>n.name==='Head'),ear=group(head);let white=new T.MeshStandardMaterial({color:0xf4f1dc,roughness:.34});for(let q of [-1,1]){ell(ear,white,q*.095,.107,-.008,.017,.022,.015);box(ear,white,q*.105,.079,-.002,.012,.043,.013,0,0,q*.12);box(ear,0x292d25,q*.105,.065,-.001,.009,.006,.008)}ear.visible=false;got={ear,head};v12Accessories.set(a,got);return got}
function v12Reach(a,ids,target){let chain=ids.map(name=>a.nodes.find(n=>n.name===name));if(chain.some(b=>!b))return;for(let k=0;k<6;k++)for(let i=chain.length-2;i>=0;i--){let b=chain[i],end=chain.at(-1);a.r.updateMatrixWorld(true);let o=b.getWorldPosition(new T.Vector3()),d=end.getWorldPosition(new T.Vector3()).sub(o),g=target.clone().sub(o);if(d.lengthSq()<1e-8||g.lengthSq()<1e-8)continue;let q=new T.Quaternion().setFromUnitVectors(d.normalize(),g.normalize()),parent=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.premultiply(parent.clone().invert().multiply(q).multiply(parent));}}
function v12PlayerProps(a,dt,indoor=false){
 if(!a)return;let p=v12Accessory(a),ear=v12EarActive(),elapsed=performance.now()-v12EarPoseAt;let phone=v12Mode==='phone'&&!mounted&&!controlled&&!flight;
 p.ear.visible=ear&&(elapsed>380||!thirdPerson);let parent=indoor?hall:street;if(v12PhoneWorld.parent!==parent)parent.add(v12PhoneWorld);
 let playingEquip=ear&&elapsed<780&&thirdPerson&&!mounted&&!controlled&&!flight;
 if((phone||playingEquip)&&a.r.visible&&!flight&&!mounted&&!controlled){
  a.r.updateMatrixWorld(true);let at=(u,v,w)=>a.r.localToWorld(new T.Vector3(u,v,w));
  if(playingEquip){for(let [side,sign] of [['Right',-1],['Left',1]]){v12Reach(a,[side+'Arm',side+'ForeArm',side+'Hand'],at(sign*.11,1.59,.04));}}
  else{v12Reach(a,['RightArm','RightForeArm','RightHand'],at(-.15,1.24,.35));v12Reach(a,['LeftArm','LeftForeArm','LeftHand'],at(.04,1.19,.34));}
  a.r.updateMatrixWorld(true);
  if(phone&&!playingEquip){let h=a.nodes.find(n=>n.name==='RightHand').getWorldPosition(new T.Vector3());v12PhoneWorld.position.copy(h).add(new T.Vector3(.012,.06,.008).applyAxisAngle(new T.Vector3(0,1,0),a.r.rotation.y));v12PhoneWorld.rotation.set(-.47,a.r.rotation.y,0,'YXZ');v12PhoneWorld.visible=true}
  else v12PhoneWorld.visible=false;
 }else v12PhoneWorld.visible=false;
}
window.v12Test={
 state(){let props=v12Accessories.get(avatar);return {salon:{position:[v12Salon.u,v12Salon.v],front:v12Salon.front,angle:v12Salon.a,asset:v12Salon.root.userData.asset,npc:v12Salon.barber.name,objects:v12Salon.root.children.length},source:v12Source,near:v12Near,personal:v12Personal,paused:v12Audio.paused,volume:v12Audio.volume,time:v12Audio.currentTime,duration:v12Audio.duration,track:v12TrackIndex(),tracks:v12Tracks().length,mediaError:v12MediaError,ready:v12Audio.readyState,panel:v12Mode,earphones:v12EarActive(),meshEar:props?.ear.visible,phoneMesh:v12PhoneWorld.visible,starts:v12PlayerStartCount,transitions:v12Transitions,src:v12Audio.getAttribute('src')}},
 async ready(){v12Audio.load();if(v12Audio.readyState>0)return this.state();await new Promise((resolve,reject)=>{v12Audio.addEventListener('loadedmetadata',resolve,{once:true});v12Audio.addEventListener('error',reject,{once:true})});return this.state()},
 atSalon(){let [px,pz]=v12Salon.front;review.pose(px,pz,v12Salon.a,0);v12MusicTick(.1);return this.state()},
 nearSalon(){let [px,pz]=v12Salon.world(0,5.1);review.pose(px,pz,v12Salon.a,0);v12MusicTick(.1);return this.state()},
 away(){let [px,pz]=v12Salon.world(0,25);review.pose(px,pz,0,0);v12MusicTick(.1);return this.state()},
 open(mode){return v12Open(mode)},select(i){v12Select(i,true);return this.state()},toggle(){v12Toggle();return this.state()},close(){v12ClosePanel();return this.state()}
};

// V13: separate original city district, reached by the existing south-gate road.
const v13City={roads:[],footprints:[],parks:[],rail:[],lamps:[],traffic:[],signals:[],train:null,region:[-111,111,190,390],bridge:[0,143,188],buildings:0};
window.v13ExpansionReady=true;
const v13CityRoot=group(street),v13CityGeo=new T.BoxGeometry(1,1,1),v13CityBatches=new Map();
let v13Seed=342781;const v13Rand=()=>((v13Seed=Math.imul(v13Seed,1664525)+1013904223>>>0)/4294967296);
const v13Mat=(color,rough=.83,metalness=0)=>new T.MeshStandardMaterial({color,roughness:rough,metalness});
const v13Asphalt=v13Mat(0x393d42,.87),v13Concrete=v13Mat(0xa9aaa0),v13Kerb=v13Mat(0xd7cdb5),v13Line=v13Mat(0xf8e8bb),v13Steel=v13Mat(0x484c51,.5,.35),v13Ground=v13Mat(0x8b936e),v13Glass=v13Mat(0x537b85,.34,.3),v13Dark=v13Mat(0x28373c),v13Green=v13Mat(0x547750),v13Trunk=v13Mat(0x72553b),v13Red=v13Mat(0xb34237),v13Gold=v13Mat(0xdbb25d);
const v13Bulb=new T.MeshStandardMaterial({color:0xafb5b0,emissive:0xffd698,emissiveIntensity:0});
// V15: externally loaded, quantized geometry from all ten supplied asset archives.
// All city geometry uses shared BufferGeometry; only the near LOD is shown near camera.
const v15Assets=window.akolaV15Models;
if(!v15Assets){document.body.innerHTML='<div style="background:#111;color:#fff;padding:40px;font:22px system-ui;height:100vh"><h1>KHAKATA V16</h1><p>City assets are missing. Extract the full V15 ZIP and open the HTML with the assets folder beside it.</p></div>';throw new Error('Missing assets/akola-v15-models.js')}
const v15Buildings=[],v15RoadMeshes=[],v15VehicleSet=[],v15TintMats=new Map();
const v15Solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.82,metalness:.025,side:T.DoubleSide});
const v15VehiclePaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,metalness:.13,side:T.DoubleSide});
const v15VehicleGlass=new T.MeshStandardMaterial({vertexColors:true,color:0x788995,roughness:.27,metalness:.07,transparent:true,opacity:.86,depthWrite:true,side:T.DoubleSide});
const v15TrafficWheel=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,side:T.DoubleSide});
const v15RoadMat=new T.MeshStandardMaterial({color:0x38393c,vertexColors:false,roughness:.88,metalness:0,side:T.DoubleSide});
const v15Yellow=v13Mat(0xd9b54e,.86);
function v15Mesh(parent,key,packed,material=v15Solid){
 const m=new T.Mesh(v14Geometry('v15-'+key,packed),material);m.receiveShadow=true;parent.add(m);return m
}
// Textureless source roadway: restore an understated asphalt grain in the local UVs.
{
 const cn=document.createElement('canvas');cn.width=cn.height=128;const c=cn.getContext('2d'),im=c.createImageData(128,128);let seed=9137;for(let i=0;i<im.data.length;i+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;let p=225+(seed%31);im.data[i]=p;im.data[i+1]=p;im.data[i+2]=p;im.data[i+3]=255;}c.putImageData(im,0,0);let tex=new T.CanvasTexture(cn);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,24);tex.anisotropy=4;v15RoadMat.map=tex;
 const g=v14Geometry('v15-road',v15Assets.road),p=g.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[i*2]=p.getX(i)+.5;uv[i*2+1]=p.getZ(i)+.5}g.setAttribute('uv',new T.BufferAttribute(uv,2))
}
function street16Material(){return v15RoadMat;}
function v15RoadSurface(parent,x,y,z,w,len,angle=0,pitch=0){
 let m=new T.Mesh(new T.PlaneGeometry(w,len+.06),street16Material());parent.add(m);m.position.set(x,y,z);m.rotation.set(pitch-Math.PI/2,angle,0,'YXZ');v15RoadMeshes.push(m);return m
}
const V15_DECK=2.5;
function v15BridgeHeight(z){return z<129||z>209?0:z<142?V15_DECK*(z-129)/13:z<=196?V15_DECK:V15_DECK*(209-z)/13}
function v15Bridge(){
 let g=group(v13CityRoot,0,V15_DECK,169);let m=v15Mesh(g,'bridge',v15Assets.bridge);m.castShadow=true;
 // Keep the original passable deck and edge collision dimensions, but replace the old visible structure.
 v15RoadSurface(g,0,.035,0,7.6,54.35);v13City.roads.push({x:0,z:169,w:7.6,d:54,vertical:true,bridge:true});ways.push([0,169,7.6,54]);trails.push([7.6,Array.from({length:28},(_,i)=>[0,142+i*2]),false]);
 for(let z=146;z<193;z+=7){v13B(v15Yellow,0,V15_DECK+.051,z,.125,.013,3.3);for(let q of [-1,1])v13B(v13Line,q*3.53,V15_DECK+.051,z,.11,.013,7)}
 for(let [a,b] of [[129,142],[196,209]]){let y1=v15BridgeHeight(a),y2=v15BridgeHeight(b),pitch=-Math.atan2(y2-y1,b-a),span=Math.hypot(b-a,y2-y1),r=group(v13CityRoot,0,(y1+y2)/2,(a+b)/2);r.rotation.x=pitch;
  box(r,v13Concrete,0,-.18,0,8.8,.35,span);v15RoadSurface(v13CityRoot,0,(y1+y2)/2+.035,(a+b)/2,7.6,span+.05,0,pitch);
  for(let q of [-1,1]){box(r,v13Concrete,q*4.2,.31,0,.25,.65,span);v13BoxBlock(q*4.25,(a+b)/2,.14,b-a)}
  box(r,v15Yellow,0,.05,0,.13,.013,3.2);v13City.roads.push({x:0,z:(a+b)/2,w:7.6,d:b-a,vertical:true,bridge:true});ways.push([0,(a+b)/2,7.6,b-a]);
 }
 for(let q of [-1,1]){v13BoxBlock(q*4.85,170,.32,54);for(let z=150;z<194;z+=10)v13Lamp(q*4.38,z,4.6+V15_DECK)}
 g.userData.v15Source='Bridge';return g
}
function v15Road(x,z,w,d,vertical=true){
 let length=vertical?d:w,width=vertical?w:d,angle=vertical?0:PI/2;
 // Offset crossing surfaces by a few millimetres to avoid overlapping/depth-fighting.
 v15RoadSurface(v13CityRoot,x,vertical?.033:.041,z,width,length+.012,angle);
 v13City.roads.push({x,z,w,d,vertical,source:'American Road'});ways.push([x,z,w,d]);
 trails.push([width,Array.from({length:Math.ceil(length/2)+1},(_,i)=>vertical?[x,z-length*.5+Math.min(length,i*2)]:[x-length*.5+Math.min(length,i*2),z]),false]);
 for(let j=-(length/2)+3;j<length/2-2;j+=7){
  if(vertical&&[215,265,315,365].some(v=>Math.abs(z+j-v)<8)||!vertical&&[-98,-52,0,52,98].some(v=>Math.abs(x+j-v)<8))continue;
  v13B(v15Yellow,vertical?x:x+j,.053,vertical?z+j:z,vertical?.14:3.3,.013,vertical?3.3:.14);
  for(let q of [-1,1])v13B(v13Line,vertical?x+q*(width/2-.26):x+j,.054,vertical?z+j:z+q*(width/2-.26),vertical?.10:6.8,.012,vertical?6.8:.10);
 }
}
function v15Tint(i){
 let key=i%6;if(v15TintMats.has(key))return v15TintMats.get(key);
 let m=v15Solid.clone();m.color.setHex([0xffffff,0xe8f1ff,0xffe7d2,0xe2e8d8,0xf1dfd7,0xe3eafa][key]);v15TintMats.set(key,m);return m
}
function v15Building(x,z,w,d,h,style,name='',face=1,forced=null){
 let serial=v15Buildings.length,key=forced;
 if(!key){
  if(name.includes('सेंट्रल मॉल'))key='mall2';
  else if(name.includes('सुपर मॉल'))key='mall1';
  else if(name.includes('बस डेपो')||name.includes('जंक्शन रेलवे'))key='multi';
  else if(name.includes('अस्पताल'))key='residential';
  else if(z>=325&&h>16)key='moscow';
  else key=['nadezhin0','residential','nadezhin1','stylized','nadezhin2','nadezhin3','residential','nadezhin4','stylized','nadezhin5','residential','moscow'][serial%12]
 }
 let a=v15Assets.buildings[key]||window.kh47Stream.buildingMeta[key],dim=a.size,fit=Math.min(w/dim[0],d/dim[2]),sx=fit,sz=fit;
 // Long residential slab is deliberately fitted into full-width plots; all footprints fit on their original city lots.
 let sy=T.MathUtils.clamp(h/dim[1],fit*.8,fit*(key==='multi'?1.52:1.32));if(key.startsWith('mall'))sy=fit*(key==='mall1'?1.16:1.03);
 if(key.startsWith('nadezhin')||key==='moscow')sy=T.MathUtils.clamp(h/dim[1],fit*.76,fit*1.13);
 let width=dim[0]*sx,depth=dim[2]*sz,height=dim[1]*sy;
 let g=group(v13CityRoot,x,.145,z);g.rotation.y=face===1?0:PI;g.scale.set(sx,sy,sz);
 let mat=key.startsWith('mall')||key==='multi'?v15Solid:v15Tint((style+serial)%6);
 let fine,low;
 if(a.near){
  fine=v15Mesh(g,key+'-near',a.near,mat);low=v15Mesh(g,key+'-far',a.far,mat);fine.castShadow=true;
 }else{
  fine=group(g);
  low=box(g,v13Mat([0xaf9e85,0xc4baa7,0x8d9ca6][style%3]||0xaf9e85),0,dim[1]*.5,0,...dim);
 }
 low.visible=true;fine.visible=false;
 v15Buildings.push({root:g,fine,low,key,mat,detailed:!!a.near,source:a.source,x,z,w:width,d:depth,h:height,name});g.userData.v15Source=key;
 v13B(v13Concrete,x,.065,z,width+.5,.13,depth+.5);
 // Use the true fitted footprint for the collision and live map, not the old cube's lot.
 v13BoxBlock(x,z,width+.1,depth+.1);v13City.footprints.push({x,z,w:width,d:depth,h:height,type:name?'shop':'building',name,source:key});v13City.buildings++;
 if(name){
  let fz=z+face*(depth/2+.09),isMall=key.startsWith('mall'),signW=Math.min(width*.83,isMall?12:7.6),signY=isMall?Math.min(height*.67,3.8):Math.min(2.65,height*.64);
  v13Sign(name,x,signY,fz,signW,isMall?.76:.43,face===1?0:PI,isMall?'#234c61':style%2?'#315562':'#754d38','#fff3cc');
 }
}
let kh47CityPending=false,kh47CityCheckAt=0;
const kh47CityRetry=new Map();
function kh47CityDetail(u,v){
 if(!kh47Mobile||kh47Recovery||!window.ready||document.hidden||kh47CityPending||v<145||performance.now()<kh47CityCheckAt)return;
 kh47CityCheckAt=performance.now()+1600;
 let nearest=null,range=155;
 for(const o of v15Buildings){
  if(o.detailed||performance.now()<(kh47CityRetry.get(o.key)||0))continue;
  const d=Math.hypot(u-o.x,v-o.z);if(d<range){nearest=o;range=d;}
 }
 if(!nearest)return;
 const key=nearest.key;kh47CityPending=true;
 window.kh47Stream.load('city-buildings/'+key).then(a=>{
  for(const o of v15Buildings){
   if(o.key!==key||o.detailed)continue;
   const fine=v15Mesh(o.root,key+'-near',a.near,o.mat),low=v15Mesh(o.root,key+'-far',a.far,o.mat);
   o.fine.removeFromParent();o.low.removeFromParent();o.fine=fine;o.low=low;o.detailed=true;
   fine.castShadow=true;fine.visible=false;
  }
  delete window.KHAssets['city-buildings/'+key];
 }).catch(error=>{kh47CityRetry.set(key,performance.now()+60000);console.warn('Keeping Akola skyline LOD',key,error);})
 .finally(()=>{kh47CityPending=false;});
}
function v15CityObjects(dt){
 const u=flight?camera.position.x:x,v=flight?camera.position.z:z;
 kh47CityDetail(u,v);
 if(v>55||flight){for(let o of v15Buildings){let range=Math.hypot(u-o.x,v-o.z);o.root.visible=range<(flight?550:235);let near=o.detailed&&range<35; o.fine.visible=near;o.low.visible=!near;}}
 street16.roughness=v15RoadMat.roughness=.88-wetLevel*.58;
}

// Akola Clock Tower, original game model constructed from the supplied elevation reference.
const v14ClockHands=[],v14Signs=[];
function v14ClockTower(X,Z){
 const r=group(v13CityRoot,X,0,Z),c=document.createElement('canvas');c.width=c.height=512;let k=c.getContext('2d');k.fillStyle='#a1937b';k.fillRect(0,0,512,512);
 for(let y=0;y<512;y+=32){for(let x=-64;x<512;x+=64){let xx=x+((y/32)%2)*32,shade=112+Math.floor(v13Rand()*45);k.fillStyle='rgb('+[shade+18,shade+10,shade-2].join(',')+')';k.fillRect(xx+2,y+2,62,30);for(let i=0;i<9;i++){k.fillStyle='#dfd4bf22';k.fillRect(xx+v13Rand()*60,y+v13Rand()*28,2+v13Rand()*7,1+v13Rand()*3)}}}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(2,5);let stone=new T.MeshStandardMaterial({map:tex,roughness:.94}),trim=v13Mat(0xbdb199),rail=v13Mat(0xd6cbbc),dark=v13Mat(0x403c35),rust=v13Mat(0x775746),gold=v13Mat(0x9b8353);
 v13B(v13Kerb,X,.13,Z,39,.25,37);v13B(v13Concrete,X,.23,Z,33,.20,31);v13City.parks.push({x:X,z:Z,w:39,d:37,type:'park'});
 v13City.footprints.push({x:X,z:Z,w:5.7,d:5.7,h:23,type:'landmark',name:'Akola Clock Tower'});v13City.buildings++;block(X,Z,6,6);
 for(let j=0;j<4;j++)box(r,trim,0,.09+j*.14,0,6.5-j*.27,.18,6.5-j*.27);
 box(r,stone,0,9.4,0,4.7,17.4,4.7);
 for(let q of [-1,1])for(let s of [-1,1])box(r,stone,q*2.25,9.2,s*2.25,.52,17.2,.52);
 const arches=new T.Shape();arches.moveTo(-.49,0);arches.lineTo(.49,0);arches.lineTo(.49,.83);arches.quadraticCurveTo(.49,1.23,0,1.62);arches.quadraticCurveTo(-.49,1.23,-.49,.83);arches.closePath();let ag=new T.ShapeGeometry(arches,10);
 for(let level of [3.1,6.7,10.3,13.9]){box(r,trim,0,level,0,5.8,.27,5.8);box(r,stone,0,level-.23,0,5.35,.23,5.35);for(let side=0;side<4;side++){let s=group(r,0,level+.14,0);s.rotation.y=side*Math.PI/2;box(s,rail,0,.80,2.84,5.81,.10,.13);box(s,rail,0,.07,2.84,5.81,.13,.13);for(let j=0;j<12;j++){let px=X+Math.cos(s.rotation.y)*(j-5.5)*.46+Math.sin(s.rotation.y)*2.84,pz=Z-Math.sin(s.rotation.y)*(j-5.5)*.46+Math.cos(s.rotation.y)*2.84;v13B(rust,px,level+.58,pz,.09,.66,.095,s.rotation.y);}let a=new T.Mesh(ag,dark);a.position.set(0,.25,2.37);s.add(a);for(let j of [-1,1])box(s,trim,j*.45,-.20,2.63,.20,.32,.36);}}
 for(let side=0;side<4;side++){let s=group(r,0,0,0);s.rotation.y=side*PI/2;let door=new T.Mesh(ag,dark);door.scale.set(1.5,1.35,1);door.position.set(0,.65,2.37);s.add(door);for(let j=-4;j<=4;j++)box(s,rail,j*.075,1.24,2.40,.025,1.24,.022);
  cyl(s,trim,0,16.35,2.42,.89,.89,.13,48,PI/2);
  let canvas=document.createElement('canvas');canvas.width=canvas.height=256;let g=canvas.getContext('2d');g.fillStyle='#fff5d9';g.fillRect(0,0,256,256);g.strokeStyle='#423e35';g.lineWidth=8;g.beginPath();g.arc(128,128,114,0,2*PI);g.stroke();g.fillStyle='#302d2b';g.font='bold 22px Georgia';g.textAlign='center';g.textBaseline='middle';[12,1,2,3,4,5,6,7,8,9,10,11].forEach((n,j)=>{let a=j*PI/6;g.fillText(n,128+91*Math.sin(a),128-91*Math.cos(a))});let tx=new T.CanvasTexture(canvas);tx.colorSpace=T.SRGBColorSpace;let face=new T.Mesh(new T.CircleGeometry(.77,48),new T.MeshBasicMaterial({map:tx}));face.position.set(0,16.35,2.51);s.add(face);let hand=group(s,0,16.35,2.55),hour=group(hand),minute=group(hand);box(hour,dark,0,.22,0,.065,.48,.035);box(minute,dark,0,.30,.015,.037,.65,.026);v14ClockHands.push({hour,minute});}
 box(r,trim,0,17.77,0,5.0,.32,5.0);box(r,stone,0,18.07,0,4.55,.35,4.55);
 const profile=[[2.2,0],[2.25,.30],[2.12,1.0],[1.82,1.73],[1.35,2.48],[.78,3.15],[.32,3.75],[.08,4.2]].map(([a,b])=>new T.Vector2(a,b));let dome=new T.Mesh(new T.LatheGeometry(profile,24),stone);dome.position.y=18.22;r.add(dome);for(let q of [-1,1])for(let s of [-1,1]){ell(r,stone,q*1.99,18.42,s*1.99,.40,.68,.40)}
 cyl(r,gold,0,22.5,0,.06,.19,.7,12);ell(r,gold,0,22.87,0,.17,.17,.17);cyl(r,gold,0,23.31,0,.018,.08,.72,12);
 banner(r,'सुंदराबाई खंडेलवाल टॉवर',0,2.71,2.39,3.1,.36,'#574a39','#efe3c6');
 for(let q of [-1,1])for(let s of [-1,1]){v13Tree(X+q*13,Z+s*12);v13Lamp(X+q*10,Z+s*9);v13B(v13Green,X+q*13,.30,Z+s*12,5,.27,5)}
 // Map marker is in the open plaza, not inside the tower collision.
 v13Poi('अकोला Clock Tower',X,Z-5.5,PI);
}
function v14Billboard(x,z,a,headline,sub,col){
 let r=group(v13CityRoot,x,0,z);r.rotation.y=a;box(r,v13Steel,0,4.18,0,.42,8.36,.52);for(let q of [-1,1])box(r,v13Steel,q*3.1,7.11,0,.13,2.7,.18);box(r,v13Dark,0,8.18,0,8.7,3.33,.29);
 let c=document.createElement('canvas');c.width=1024;c.height=384;let g=c.getContext('2d');g.fillStyle=col;g.fillRect(0,0,1024,384);g.fillStyle='#ffffff15';for(let i=0;i<8;i++){g.beginPath();g.arc(80+i*167,390,190+i*9,0,PI*2);g.fill()}g.fillStyle='#fff2cc';g.font='bold 94px sans-serif';g.textAlign='center';g.fillText(headline,512,165,940);g.font='bold 42px sans-serif';g.fillText(sub,512,260,940);g.fillStyle='#f0ba54';g.fillRect(175,301,674,12);let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;let m=new T.MeshBasicMaterial({map:tx});for(let q of [-1,1]){let face=new T.Mesh(new T.PlaneGeometry(8.4,3.10),m);face.position.set(0,8.18,q*.155);face.rotation.y=q===1?0:PI;r.add(face)}v14Signs.push(r);
}

const v14Junctions=[],v14TaxiPassengers=[],v14People=[];
function v14SignalPhase(j,axis,clock=life){let t=(clock+j.phase)%26;return axis==='NS'?(t<10?'green':t<12?'amber':'red'):(t>=13&&t<23?'green':t>=23&&t<25?'amber':'red')}
function v14BuildSignals(){
 for(let X of [-98,-52,0,52,98])for(let Z of [215,265,315,365]){
  if(X===0&&Z===365)continue;let j={x:X,z:Z,phase:(Math.abs(X)+Z)%7,heads:[]};v14Junctions.push(j);
  for(let a=0;a<4;a++){let angle=a*PI/2,dx=Math.sin(angle),dz=Math.cos(angle),lateralX=dz,lateralZ=-dx,gr=group(v13CityRoot,X+dx*6.0+lateralX*6.05,0,Z+dz*6.0+lateralZ*6.05);gr.rotation.y=angle;
   cyl(gr,v13Steel,0,1.67,0,.055,.08,3.34,9);box(gr,v13Dark,0,3.47,0,.34,.95,.24);
   let heads=[];for(let i=0;i<3;i++){let color=[0x3e1d1d,0x46361b,0x1e3827][i],m=new T.MeshBasicMaterial({color});let lens=ell(gr,m,0,3.78-i*.30,.145,.108,.108,.065);heads.push(lens);box(gr,v13Dark,0,3.89-i*.30,.17,.27,.055,.17)}
   j.heads.push({axis:a%2?'EW':'NS',heads});v13City.signals.push(j.heads.at(-1));
   for(let n=0;n<10;n++)v13B(v13Line,X+dx*6.8+lateralX*(n-4.5)*.8,.059,Z+dz*6.8+lateralZ*(n-4.5)*.8,.43,.013,1.45,angle);
   v13B(v13Line,X+dx*8.2,.06,Z+dz*8.2,9.0,.014,.18,angle);
  }
 }
}
function v14SignalHold(f,kind,clock=life){
 if(f.v<200||f.v>373)return false;let sx=Math.sin(f.heading),sz=Math.cos(f.heading),axis=Math.abs(sx)>Math.abs(sz)?'EW':'NS',front=f.v15Length?f.v15Length/2:kind==='bus'?4.35:2.0;
 return v14Junctions.some(j=>{let dx=j.x-f.u,dz=j.z-f.v,dist=dx*sx+dz*sz,side=Math.abs(dx*sz-dz*sx);return side<4.8&&dist>6.1&&dist<9.0+front&&v14SignalPhase(j,axis,clock)!=='green'});
}
const v14HornState=new WeakMap();let v14PedHorns=0,v14PedStops=0;
function v14PedHold(f,kind){
 if(f.v<197||f.v>390||f.manual||f.wait>0)return false;
 let sx=Math.sin(f.heading),sz=Math.cos(f.heading),front=f.v15Length?f.v15Length/2:kind==='bus'?4.3:kind==='auto'?1.35:2.1,half=f.v15Width?f.v15Width/2:kind==='bus'?1.45:kind==='auto'?.85:1.15;
 let blocker=v14People.find(p=>{let v=p.root.position,dx=v.x-f.u,dz=v.z-f.v,d=dx*sx+dz*sz;return !p.khRainHidden&&!p.v8Fallen&&d>front-.3&&d<front+3.4&&Math.abs(dx*sz-dz*sx)<half+.22});
 if(!blocker)return false;v14PedStops++;let state=v14HornState.get(f)||{next:0};
 if(life>=state.next){state.next=life+2.7;v14HornState.set(f,state);v14PedHorns++;v11Horn(f,{kind});}
 // Pedestrian responds to approaching traffic and clears the travel lane.
 if(!blocker.cartVendor){let v=blocker.root.position,side=(v.x-f.u)*sz-(v.z-f.v)*sx>0?1:-1;for(let q of [side,-side]){let u=v.x+sz*q*.15,w=v.z-sx*q*.15;if(clearAt(u,w,.18,null)){v.x=u;v.z=w;blocker.v8DodgeUntil=life+.18;break}}}
 return true;
}
function v14Queue(f,kind){
 const sx=Math.sin(f.heading),sz=Math.cos(f.heading),front=f.v15Length?f.v15Length/2:kind==='bus'?4.3:kind==='auto'?1.4:2.0;
 return [...v13City.traffic.map(o=>[o.f,o.kind]),[busLife,'bus']].some(([o,k])=>{if(o===f)return false;let dx=o.u-f.u,dz=o.v-f.v,d=dx*sx+dz*sz,l=Math.abs(dx*sz-dz*sx),len=o.v15Length?o.v15Length/2:k==='bus'?4.3:k==='auto'?1.4:2.0;let half=(f.v15Width||2.2)/2+(o.v15Width||2.2)/2;let align=Math.cos(o.heading-f.heading);return align>.55&&d>0&&d<front+len+1.3&&l<Math.min(2.2,half*.78)})
}
window.v14TrafficHold=(f,k)=>f.v>=197&&(v14SignalHold(f,k)||v14PedHold(f,k)||v14Queue(f,k)||(f.v15Length&&v15RailHold(f)));
function v14TrafficTick(dt){
 for(let j of v14Junctions)for(let h of j.heads){let c=v14SignalPhase(j,h.axis);h.heads.forEach((m,i)=>m.material.color.setHex(c===['red','amber','green'][i]?[0xff3829,0xffb52b,0x48ff84][i]:[0x481e1d,0x483917,0x20462d][i]))}
 for(let h of v14ClockHands){h.hour.rotation.z=-gameMinutes/720*2*PI;h.minute.rotation.z=-gameMinutes/60*2*PI}
 let bdist=flight?camera.position.distanceTo(busLife.model.position):Math.hypot(x-busLife.u,z-busLife.v);v14LOD(busLife.model,bdist);
}
function v14SpawnPeople(){
 // Each index corresponds to a unique source mesh. Vary walkers, waiting commuters, vendors and staff.
 const zones=[
  [-26,257, 'बस स्टॉप यात्री'],[52,257,'बाजार खरीदार'],[-26,321,'रेलवे यात्री'],[8,230,'दुकानदार'],[26,222,'अस्पताल आगंतुक'],
  [-26,284,'घंटाघर आगंतुक'],[-75,307,'पार्क में घूमते लोग'],[75,272,'मॉल ग्राहक'],[-45,283,'स्थानीय कर्मचारी'],[8,306,'रहवासी']
 ];
 const assignments=[0,2,3,4,7,10,11,12,13,15,16,17,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,37,38,39,40,42,44,45,46,47,48,49,1,5,6,8,9,14,18,36,41,43];
 const major=[[ -36,257],[-31,257],[-26,257],[-20,257],[-15,257],[44,258],[38,258],[61,258],[65,258],[70,258],[-37,321],[-32,321],[-26,321],[-20,321],[-15,321],[7.4,227],[7.4,234],[7.4,243],[-7.4,231],[-7.4,248],[16,222],[22,222],[28,222],[34,222],[40,222],[-34,281],[-18,281],[-34,299],[-18,299],[-26,280],[-84,306],[-78,306],[-72,306],[-66,306],[-60,306],[63,272],[69,272],[75,272],[81,272],[87,272],[-44,275],[-44,284],[-44,294],[-44,303],[-60,286],[7.4,274],[7.4,283],[7.4,294],[7.4,303],[-7.4,307]];
 for(let i=0;i<50;i++){let id=assignments[i],zone=zones[Math.floor(i/5)],pos=major[i],role=zone[2];if(id===41||id===9)role='ट्रैफिक कर्मचारी';else if([1,6,14,18].includes(id))role='स्थानीय कर्मचारी';else if(id===5)role='चाय ग्राहक';let [u,v]=pos;
  let candidates=[[u,v],[u+.7,v],[u-.7,v],[u,v+.7],[u,v-.7]];let safe=candidates.find(([a,b])=>clearAt(a,b,.23,null))||pos;u=safe[0];v=safe[1];let stationary=(i%5===0||i%5===3||role==='ट्रैफिक कर्मचारी'),gx=u+(Math.abs(u)===7.4?0:3.1),gz=v+(Math.abs(u)===7.4?5.2:0);if(!clearAt(gx,gz,.23,null)){gx=u;gz=v-3.1}if(!clearAt(gx,gz,.23,null))stationary=true;
  person(u,v,(i%4)*PI/2,stationary?null:gx,stationary?null:gz,'नमस्ते! '+role+' · अकोला',true);let p=folk.at(-1);p.name=role;p.v14Npc=id;p.v13City=true;p.v14Role=role;p.female=[4,11,17,19,21,24,25,29,31,32,33,34,39,42,44,49].includes(id);p.cartVendor=stationary&&i>=15&&i<20;v14People.push(p);
 }
}

function v13B(m,x,y,z,w,h,d,ry=0){let arr=v13CityBatches.get(m);if(!arr)v13CityBatches.set(m,arr=[]);let q=new T.Object3D();q.position.set(x,y,z);q.rotation.y=ry;q.scale.set(w,h,d);q.updateMatrix();arr.push(q.matrix.clone());}
function v13BoxBlock(x,z,w,d){block(x,z,w,d)}
function v13Sign(text,x,y,z,w,h,angle=0,c='#253c49',f='#f8e7be'){let r=group(v13CityRoot,x,y,z);r.rotation.y=angle;banner(r,text,0,0,.018,w,h,c,f);}
function v13Facade(kind,c1,c2){let cn=document.createElement('canvas');cn.width=512;cn.height=512;let k=cn.getContext('2d');k.fillStyle=c1;k.fillRect(0,0,512,512);
 for(let i=0;i<1400;i++){k.fillStyle=i%2?'#fff1bc0b':'#222b340a';k.fillRect(v13Rand()*512,v13Rand()*512,2+v13Rand()*12,2+v13Rand()*5)}
 k.fillStyle=c2;k.fillRect(0,0,512,28);k.fillRect(0,484,512,28);k.fillRect(0,0,15,512);k.fillRect(497,0,15,512);
 for(let j=0;j<4;j++){let x=32+j*123;k.fillStyle='#273b48';k.fillRect(x,93,80,243);let gr=k.createLinearGradient(x,90,x+80,336);gr.addColorStop(0,kind===2?'#94b4bd':'#577887');gr.addColorStop(.46,'#3c5664');gr.addColorStop(1,'#73939c');k.fillStyle=gr;k.fillRect(x+5,98,70,230);k.fillStyle='#b8ced3';k.fillRect(x+39,98,3,230);k.fillRect(x+5,209,70,3);k.fillStyle='#a6aaa2';k.fillRect(x-7,336,94,13);if(kind===1){k.fillStyle='#776a60';k.fillRect(x-12,352,104,22);k.fillStyle='#35494b';for(let r=0;r<8;r++)k.fillRect(x-7+r*13,351,3,39)}}
 let t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;t.wrapS=t.wrapT=T.RepeatWrapping;return t;
}
const v13FacadeMats=[['#c9b79b','#8d7059',0],['#d2d6cf','#9ba9aa',1],['#9daeb7','#546e7e',2],['#c5a394','#8e7769',0],['#e0d8c3','#a69b82',1],['#879ba3','#4f6672',2]].map(([a,b,k])=>{let t=v13Facade(k,a,b);return new T.MeshStandardMaterial({map:t,roughness:.72,color:0xffffff})});
function v13FacadeMaterial(i,w,h){let m=v13FacadeMats[i%v13FacadeMats.length].clone(),t=m.map.clone();t.repeat.set(Math.max(1,Math.round(w/7)),Math.max(1,Math.round(h/3.5)));t.needsUpdate=true;m.map=t;return m;}
const v13FrontMats=new Map();function v13Front(i,w,h){let key=i+':'+Math.round(w/7)+':'+Math.round(h/3.5);if(!v13FrontMats.has(key))v13FrontMats.set(key,v13FacadeMaterial(i,w,h));return v13FrontMats.get(key)}
function v13Building(x,z,w,d,h,style,name='',face=1,forced=null){return v15Building(x,z,w,d,h,style,name,face,forced)}
function v13Road(x,z,w,d,vertical=true){return v15Road(x,z,w,d,vertical)}
function v13Tree(x,z){let id=[2,3,5,6,7][Math.abs(Math.floor(x*13+z*7))%5],n=group(v13CityRoot,x,0,z);n.scale.setScalar(4.5);for(let {g,m} of v8TreeGeometry[id]){let a=new T.Mesh(g,m);n.add(a);a.receiveShadow=true;a.castShadow=true;}}
function v13Lamp(x,z,h=5.1){v13B(v13Steel,x,h/2,z,.14,h,.14);v13B(v13Steel,x+.6,h-.1,z,1.2,.12,.13);v13B(v13Bulb,x+1.16,h-.12,z,.54,.12,.35);let p=new T.Vector3(x+1.1,h-.25,z);v13City.lamps.push(p);v9Lamps.push({p,mountain:false});}
function v13RailTrack(z){v13B(v13Concrete,0,.017,z,218,.034,5.1);for(let x=-108;x<=108;x+=1.4)v13B(v13Trunk,x,.09,z,.22,.13,3.1);for(let q of [-.83,.83])v13B(v13Steel,0,.19,z+q,219,.12,.11);v13City.rail.push([[-109,z],[109,z]]);}
function v13FlyHeight(z){return z<320||z>386?0:z<341?(z-320)*5.3/21:z<=359?5.3:(386-z)*5.3/27}
function v13Flyover(){
 const path=[];for(let z=320;z<=386;z+=1)path.push([0,z]);trails.push([10.5,path,false]);v13City.roads.push({x:0,z:353,w:10.5,d:66,vertical:true,fly:true});
 for(let [a,b] of [[320,341],[341,359],[359,386]]){let y1=v13FlyHeight(a),y2=v13FlyHeight(b);v15RoadSurface(v13CityRoot,0,(y1+y2)/2+.028,(a+b)/2,10.5,Math.hypot(b-a,y2-y1)+.01,0,-Math.atan2(y2-y1,b-a))}
 for(let z=320;z<386;z+=2){let a=v13FlyHeight(z),b=v13FlyHeight(z+2),r=group(v13CityRoot,0,(a+b)/2,z+1);r.rotation.x=-Math.atan2(b-a,2);box(r,v13Concrete,0,-.12,0,10.5,.20,Math.hypot(2,b-a)+.055);for(let q of [-1,1])box(r,v13Concrete,q*5.16,.36,0,.26,.72,Math.hypot(2,b-a)+.04);if(z%6===2)box(r,v13Line,0,.016,0,.13,.025,1.5);if(z>338&&z<364&&z%8===2)v13B(v13Concrete,0,a/2-.15,z,.95,a+.1,1.2)}
 for(let q of [-1,1]){for(let z=322;z<385;z+=3)v13BoxBlock(q*5.3,z,.27,3.12)}
 v13Sign('रेलवे फ्लाईओवर',0,3.3,319,5.4,.58,PI,'#244c42');
}
// Continuous gate road. The only removed closure is the old south endpoint.

const v15BridgeRoot=v15Bridge();
v13Sign('शहर मार्ग   •   अकोला',0,4.65+V15_DECK,150,7,.68,PI,'#235846');
for(let xx of [-5.25,5.25])v13B(v13Steel,xx,(4.5+V15_DECK)/2,150,.16,4.5+V15_DECK,.16);
v13Road(0,257,12,126,true);v13Road(0,388,10.5,4,true);
for(let x of [-98,-52,52,98])v13Road(x,290,10,190,true);
for(let z of [215,265,315,365])v13Road(0,z,211,10,false);
for(let x of [-98,-52,0,52,98])for(let z=192;z<388;z+=17){if([215,265,315,365].some(v=>Math.abs(v-z)<8)||x===0&&z>317)continue;for(let q of [-1,1])v13Lamp(x+q*(x===0?6.8:5.9),z)}
for(let z of [215,265,315,365])for(let x=-98;x<101;x+=16){if([-98,-52,0,52,98].some(v=>Math.abs(v-x)<7))continue;v13Lamp(x,z+6.2);}
for(let x of [-75,-26,26,75])for(let z of [240,290,340]){if(z===340)continue;if(x===-26&&z===290){v14ClockTower(x,z);continue;}let w=Math.abs(x)===75?34:40;
 v13B(v13Kerb,x,.12,z,w,.24,38);v13City.parks.push({x,z,w,d:38,type:'block'});
 for(let side of [-1,1]){let nz=z+side*9;let h=4.2+v13Rand()*12;let wh=w/2-2;
  if(x===26&&z===240&&side===-1){v13Building(x,nz,w-4,14,11.2,2,'अकोला अस्पताल',-1);continue}
  if(x===-26&&z===240&&side===1){v13Building(x,nz,w-4,14,9.5,1,'अकोला बस डेपो',1);continue}
  if(x===75&&z===290&&side===-1){v13Building(x,nz,w-2,15.5,14.5,2,'अकोला सेंट्रल मॉल',-1,'mall2');continue}
  if(x===-75&&z===240&&side===-1){v13Building(x,nz,w-2,15.5,9.5,1,'अकोला वेस्ट सुपर मॉल',-1,'mall1');continue}
  if(x===26&&z===240&&side===1||x===-75&&z===290&&side===-1){v13Building(x,nz,w-3,14.5,12.0,4,'रेज़िडेंसी',side,'multi');continue}
  if(x===-75&&z===290&&side===1){v13B(v13Green,x,.28,nz,w-3,.3,15);v13City.parks.push({x,z:nz,w:w-3,d:15,type:'park'});for(let j=0;j<5;j++)v13Tree(x-12+j*6,nz);continue}
  let names=['किराणा स्टोर','मोबाइल गैलरी','मेडिकल','चाय & नाश्ता','कपड़ा बाजार','बेकरी','ऑटो पार्ट्स','रेस्टोरेंट','बैंक','कैफे','सुपर मार्केट','होटल'];
  for(let j of [-1,1]){let px=x+j*w*.235,style=Math.floor(v13Rand()*6),name=names[(v13City.buildings+Math.floor(v13Rand()*4))%names.length];v13Building(px,nz,wh,14,h+(j===1?4:0),style,name,side)}
 }
 for(let j=0;j<3;j++)v13Tree(x-w*.34+j*w*.34,z+(j%2?2:-2));
}
// skyline blocks, station forecourt, park, services.
for(let px of [-75,-26,26,75]){
 v13B(v13Kerb,px,.11,329,Math.abs(px)===75?34:40,.22,18);
 if(px===-26){v13Building(px,329,34,11.5,6.5,4,'अकोला जंक्शन रेलवे स्टेशन',-1);v13B(v13Concrete,px,.3,341,34,.6,6);v13Sign('अकोला जंक्शन',px,2.45,344,8,.7,0,'#e0b94e','#182126');}
 else if(px===26){v13Building(px,329,34,11.5,9.8,0,'रेलवे मार्केट',-1);}
 else{v13Building(px,329,28,11.5,19+v13Rand()*12,2,px<0?'अकोला कार्यालय':'सिटी होटल',-1)}
}
for(let px of [-75,-26,26,75]){v13B(v13Kerb,px,.11,379,Math.abs(px)===75?34:39,.22,15);if(px===26){for(let j=0;j<5;j++)v13Tree(px-14+j*7,379);v13B(v13Green,px,.24,379,32,.25,13);v13City.parks.push({x:px,z:379,w:32,d:13,type:'park'})}else v13Building(px,379,Math.abs(px)===75?28:34,11,12+v13Rand()*16,2,px===-26?'अकोला आवास':'अपार्टमेंट',-1)}
v13RailTrack(350);v13RailTrack(354);v13Flyover();
// Crossing stripes and signals at four major junctions.
v14BuildSignals();
for(let x of [-98,-52,52,98])for(let q of [-1,1]){v13Sign('रेलवे क्रॉसिंग',x+6,2.5,352+q*5,2.6,.4,q===1?0:PI,'#af4135');}
function v13Poi(name,x,z,angle=0){lifePlace(name,x,z,angle)}
v13Poi('अकोला प्रवेश • City entrance',0,205,PI);v13Poi('City hospital',26,222,PI);v13Poi('City bus depot',-26,257,0);v13Poi('Central market',52,265,PI/2);v13Poi('Akola Central Mall',75,271.4,PI);v13Poi('Akola West Super Mall',-75,221.8,PI);v13Poi('City park',-75,307,0);action(75,271.4,3.7,'अकोला सेंट्रल मॉल · F',()=>message('अकोला सेंट्रल मॉल • आपका स्वागत है।'));action(-75,221.8,3.7,'अकोला वेस्ट सुपर मॉल · F',()=>message('अकोला वेस्ट सुपर मॉल • आपका स्वागत है।'));v13Poi('अकोला जंक्शन रेलवे स्टेशन',-26,319,0);v13Poi('Railway flyover',0,330,PI);v13Poi('City residential',-27,372,0);
// Urban curb furniture, storefronts and bus stop shelter along the actual street network.
for(let z of [225,247,275,297])for(let q of [-1,1]){
 v13B(v13Concrete,q*7.10,.13,z,.95,.26,1.5);v13Tree(q*7.2,z);
 v13B(v13Steel,q*7.0,.30,z+3,.48,.51,.55);v13B(v13Gold,q*7.0,.62,z+3,.51,.12,.58);
}
for(let q of [-1,1]){v13B(v13Kerb,q*27,.12,202,34,.24,13);v13B(v13Green,q*27,.25,202,31,.28,11);for(let i=0;i<4;i++)v13Tree(q*27-11+i*7.2,202);}
v13B(v13Concrete,-26,.15,259,12,.25,2.6);for(let q of [-1,1]){v13B(v13Steel,-26+q*4.8,1.42,258,.14,2.8,.14);v13B(v13Steel,-26+q*4.8,1.42,260,.14,2.8,.14)}
v13B(v13Gold,-26,2.87,259,10.4,.24,2.75);v13B(v13Dark,-26,.68,258.1,7,.14,.43);v13Sign('अकोला बस स्टॉप',-26,2.5,260.18,5.4,.46,0,'#315c72');
for(let x of [-40,-32,-24,-16,-10]){v13B(v13Steel,x,1.55,342,.12,3.10,.12);v13B(v13Steel,x,1.55,344,.12,3.10,.12)}
v13B(v13Steel,-25,3.18,343,33,.18,3.1);v13B(v13Gold,-25,3.34,343,33,.16,3.3);v13Sign('प्लेटफॉर्म १',-24,2.55,344.6,4.5,.45,0,'#243d52');
for(let [n,px,pz] of [['चाय और नाश्ता',-7.6,231],['अकोला बाजार',7.6,243],['मेडिकल स्टोर',7.6,281],['रेलवे टिकट काउंटर',-26,321]])action(px,pz,2.5,n+' · F',()=>message(n+' • आपका स्वागत है।'));
for(let [bx,bz,ang,title,sub,co] of [[-12,199,PI,'अकोला','WELCOME TO AKOLA','#245450'],[17,208,0,'GAWARGURU FARMS','ताज़ा • स्थानीय • स्वादिष्ट','#3b6544'],[-39,276,PI/2,'अकोला बाजार','कपड़े • खरीदारी • खानपान','#853b3c'],[38,276,-PI/2,'CITY MALL','Shopping  •  Food  •  Cinema','#21445e'],[-86,252,0,'चाय कट्टा','गरम चाय और नाश्ता','#885532'],[85,306,PI,'अकोला जंक्शन','रेलवे स्टेशन  →','#365870'],[16,319,PI,'KHAKATA','गाँव से शहर तक','#554659']])v14Billboard(bx,bz,ang,title,sub,co);
const shore16=trace([[-120,180],[-70,169],[-25,186],[40,177],[90,161],[151,166],[211,209],[242,276],[226,315],[191,342],[182,401],[146,454],[78,464],[31,503],[-28,518],[-104,496],[-127,439],[-194,404],[-240,357],[-250,287],[-220,255],[-199,210]],true,320)
const routes16=[],links16=[],trees16=[],outer16=[]
function land16(a,b){let hit=false;for(let i=1;i<shore16.length;i++){let [u,v]=shore16[i-1],[j,k]=shore16[i];if((v>b)!=(k>b)&&a<u+(j-u)*(b-v)/(k-v))hit=!hit}return hit}
function gap16(a,b,path){let d=1e6;for(let p of path)d=Math.min(d,(p[0]-a)**2+(p[1]-b)**2);return Math.sqrt(d)}
window.in16=(a,b)=>b>118&&(land16(a,b)||links16.some(p=>gap16(a,b,p)<4.65))
const bank16=new T.Shape(shore16.map(([a,b])=>new T.Vector2(a,-b)))
mesh(v13CityRoot,new T.ShapeGeometry(bank16),v13Ground,0,-.005,0,-PI/2)
function band16(chain,width,offset,h,m,parent=v13CityRoot){
 let pos=[],uv=[],idx=[],sum=0;chain.forEach(([a,b],i)=>{let l=chain[Math.max(i-1,0)],r=chain[Math.min(i+1,chain.length-1)],dx=r[0]-l[0],dz=r[1]-l[1],d=Math.hypot(dx,dz)||1;if(i)sum+=Math.hypot(a-l[0],b-l[1]);for(let q of [-1,1]){let s=offset+width*.5*q;pos.push(a+s*dz/d,h,b-s*dx/d);uv.push((q+1)/2,sum/10)}let j=i*2;if(i)idx.push(j-2,j,j-1,j-1,j,j+1)})
 let g=new T.BufferGeometry();g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return mesh(parent,g,m,0,0,0)
}
band16(shore16,4,0,-.06,v13Mat(0xb3a07b))
const sea16=new T.ShaderMaterial({uniforms:{t:atmosphere.t,dark:atmosphere.v9Lighting},vertexShader:'varying vec3 P;void main(){vec4 p=modelMatrix*vec4(position,1.);P=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:`
varying vec3 P;uniform float t,dark;
float hash(vec2 p){return fract(sin(dot(p,vec2(41.31,289.1)))*43758.5);}
float n(vec2 p){vec2 f=fract(p);p=floor(p);f=f*f*(3.-2.*f);return mix(mix(hash(p),hash(p+vec2(1,0)),f.x),mix(hash(p+vec2(0,1)),hash(p+1.),f.x),f.y);}
void main(){vec2 q=P.xz;vec3 eye=normalize(cameraPosition-P);float r=n(q*vec2(.68,3.)+t*.42)+.52*n(q.yx*vec2(6.,1.4)-t*.7)+.22*n(q*11.+t);
vec3 normal=normalize(vec3(.14*(n(q*2.+t)-.5),1.,.24*(r-.86)));float f=pow(1.-max(0.,dot(normal,eye)),3.);
vec3 c=mix(vec3(.017,.115,.123),vec3(.038,.24,.235),n(q*.055)*.7+r*.18);
c=mix(c,vec3(.42,.62,.72),.13+f*.84);c+=vec3(1.,.82,.57)*pow(max(0.,dot(reflect(-eye,normal),normalize(vec3(-.32,.33,.88)))),180.)*.93;
gl_FragColor=vec4(c*(1.-dark*.87),1.);}`})
mesh(street,new T.PlaneGeometry(1500,1500),sea16,0,-.215,100,-PI/2)
const street16=v15RoadMat,dash16=new T.MeshBasicMaterial({color:0xe6c279})
function boulevard16(points,bridge=false){
 let p=trace(points,false,Math.ceil(points.slice(1).reduce((t,[a,b],i)=>t+Math.hypot(a-points[i][0],b-points[i][1]),0)*1.45))
 routes16.push(p);trails.push([9,p,false]);if(bridge)links16.push(p)
 band16(p,10,0,.021,v13Concrete);band16(p,9,0,.044+routes16.length*.0006,street16)
 for(let q of [-1,1])band16(p,.095,q*4.1,.058,v13Line)
 for(let i=1;i<p.length;i++){let [a,b]=p[i],[u,v]=p[i-1],ang=Math.atan2(a-u,b-v),d=Math.hypot(a-u,b-v)
 if(i%10===4)v13B(dash16,a,.064,b,.12,.01,3,ang)
 if(i%31===15)v13Lamp(a+Math.cos(ang)*4.72,b-Math.sin(ang)*4.72,5.8)
 if(bridge&&i>9&&i<p.length-10){v13B(v13Concrete,a,-.24,b,9.9,.5,d+.24,ang)
 for(let q of [-1,1]){let X=a+q*4.7*Math.cos(ang),Z=b-q*4.7*Math.sin(ang);v13B(v13Steel,X,.89,Z,.12,.13,d+.12,ang);if(i%4===0)v13B(v13Concrete,X,.46,Z,.22,.91,.22,ang);block(X,Z,.5,.5)}}
 }return p
}
boulevard16([[-35,126],[-43,134],[-57,139],[-86,146],[-121,164],[-141,190],[-145,215]],true)
boulevard16([[32,126],[40,134],[56,139],[91,137],[126,156],[143,181],[145,215]],true)
for(let q of [-1,1]){
 let route=boulevard16([[q*98,215],[q*145,215],[q*179,235],[q*200,281],[q*178,307],[q*146,315],[q*98,315]])
 outer16.push(route)
 boulevard16([[q*98,265],[q*144,265],[q*200,281]])
 boulevard16([[q*145,215],[q*144,265],[q*146,315],[q*144,365],[q*98,365]])
}
outer16.push(boulevard16([[-98,365],[-94,409],[-67,450],[-21,471],[22,453],[53,417],[98,399],[98,365]]))
boulevard16([[0,387],[0,412],[-21,471]])
boulevard16([[-94,409],[-48,411],[0,412],[53,417],[119,422],[144,365]])
boulevard16([[-144,365],[-193,357],[-207,328],[-178,307]])
function safe16(a,b,r){return [[a-r,b-r],[a+r,b-r],[a-r,b+r],[a+r,b+r]].every(([x,z])=>land16(x,z))&&routes16.every(p=>gap16(a,b,p)>r+5.6)&&gap16(a,b,shore16)>r+3}
for(let a=-218;a<215;a+=18)for(let b=189;b<490;b+=18){
 if(Math.abs(a)<122&&b<400||!safe16(a,b,8.3)||v13Rand()<.09)continue;
 let h=9+v13Rand()*24;v13Building(a,b,15,15,h,Math.floor(v13Rand()*6),'',b%3?1:-1,['nadezhin0','nadezhin1','nadezhin3','moscow','nadezhin4','nadezhin5'][Math.floor(v13Rand()*6)])
}
for(let [name,a,b] of [['West River Bridge',-86,146],['East River Bridge',91,137],['Riverside Gardens',-193,357],['Lakeview Drive',200,281],['Akola Heights',-21,471],['South Avenue',53,417],['West Market',-145,215],['East Market',145,215]])v13Poi(name,a,b)
const leaf16=new T.IcosahedronGeometry(1,1),grove16=[]
for(let i=0;i<1800;i++){let a=v13Rand()*485-245,b=160+v13Rand()*355;if(Math.abs(a)<114&&b>188&&b<394||!land16(a,b)||routes16.some(p=>gap16(a,b,p)<6.3)||v15Buildings.some(o=>Math.abs(o.x-a)<o.w/2+2&&Math.abs(o.z-b)<o.d/2+2)||Math.abs(a)<8&&b<210)continue;
 let h=2+v13Rand()*3;trees16.push([a,b]);let obj=new T.Object3D();obj.position.set(a,0,b);obj.scale.setScalar(h);obj.rotation.y=i*2.399;obj.updateMatrix();grove16.push(obj.matrix.clone());}
for(let {g,m} of v8TreeGeometry[5]){let im=new T.InstancedMesh(g,m,grove16.length);grove16.forEach((q,i)=>im.setMatrixAt(i,q));im.computeBoundingSphere();v13CityRoot.add(im);}
// Project materials in metres, independent of the source meshes' missing UVs.
function coat16(m,kind){
 m.customProgramCacheKey=()=>kind
 m.onBeforeCompile=s=>{
 s.uniforms.night16=atmosphere.v9Lighting;s.uniforms.rain16=atmosphere.rainRoad
 s.vertexShader='varying vec3 w16; varying vec3 norm16;\n'+s.vertexShader.replace('#include <project_vertex>','w16=(modelMatrix*vec4(transformed,1.)).xyz;norm16=normalize(mat3(modelMatrix)*normal);\n#include <project_vertex>')
 s.fragmentShader='varying vec3 w16; varying vec3 norm16;uniform float night16,rain16;float rnd16(vec2 p){return fract(sin(dot(p,vec2(17.31,91.43)))*21539.17);}\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+(kind==='wall'?`
 vec2 face16=vec2(abs(norm16.x)>.67?w16.z:w16.x,w16.y);
 vec2 tile16=face16/vec2(2.75,3.08);vec2 cell16=fract(tile16);float seed16=rnd16(floor(tile16));
 diffuseColor.rgb*=.94+.06*rnd16(floor(face16*19.));
 if(abs(norm16.y)<.25&&w16.y>1.3){
 vec2 edge16=abs(cell16-.5);float border16=max(edge16.x*1.08,edge16.y);
 if(border16<.325){vec3 win16=mix(vec3(.032,.064,.084),vec3(.19,.31,.39),cell16.y*.78+seed16*.22);
 if(seed16>.62)win16=mix(win16,vec3(1.,.64,.24),night16);
 diffuseColor.rgb=border16>.292||edge16.x<.014?vec3(.105,.12,.12):win16;}
 if(cell16.y<.045)diffuseColor.rgb*=.61;
 }` : kind==='grass'?`
 vec2 p16=w16.xz;diffuseColor.rgb*=.78+.12*sin(p16.x*.4+sin(p16.y))+.09*cos(p16.y*.54)+.21*rnd16(floor(p16*18.));`:`
 vec2 p16=w16.xz;float grain16=rnd16(floor(p16*75.));float grime16=sin(p16.x*.43+sin(p16.y*.39))*cos(p16.y*.76);
 diffuseColor.rgb*=.88+.26*grain16+.1*grime16;
 diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.61,.73,.88),rain16);
 float line16=abs(sin(p16.x*.41+p16.y*.33+sin(p16.y*1.75)*.31+sin(p16.x*7.)*.07));
 if(line16<.012&&grime16>.27)diffuseColor.rgb*=.48;`))
 if(kind==='wall')s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(night16>.05 && diffuseColor.r>.62 && diffuseColor.b<.33)totalEmissiveRadiance+=diffuseColor.rgb*night16*.85;')
 }}
for(let mat of v15TintMats.values())coat16(mat,'wall')
coat16(v13Ground,'grass');coat16(street16,'road');coat16(v15RoadMat,'road')
let shade16=document.createElement('canvas');shade16.width=shade16.height=128;let pen16=shade16.getContext('2d'),grad16=pen16.createRadialGradient(64,64,3,64,64,64);grad16.addColorStop(0,'#081822ba');grad16.addColorStop(.58,'#08182270');grad16.addColorStop(1,'#08182200');pen16.fillStyle=grad16;pen16.fillRect(0,0,128,128)
let shadows16=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade16),transparent:true,depthWrite:false}),trees16.length+v15Buildings.length)
;[...v15Buildings.map(o=>[o.x,o.z,o.w*1.95,o.d*1.9,.255]),...trees16.map(([a,b])=>[a,b,7,6,.009])].forEach(([a,b,w,d,h],i)=>{let o=new T.Object3D();o.position.set(a+1,h,b+1);o.rotation.x=-PI/2;o.scale.set(w,d,1);o.updateMatrix();shadows16.setMatrixAt(i,o.matrix)});v13CityRoot.add(shadows16)

for(let [m,arr] of v13CityBatches){let im=new T.InstancedMesh(v13CityGeo,m,arr.length);arr.forEach((q,i)=>im.setMatrixAt(i,q));im.computeBoundingSphere();im.receiveShadow=true;v13CityRoot.add(im);}v13CityBatches.clear();
// Complete Traffic Rider pack: one moving instance of each distinct model.
const v15Routes=[[-98,0,215,265],[-52,52,215,265],[0,98,215,265],[-98,-52,265,315],[-52,52,265,315],[52,98,265,315],[-98,-52,315,365],[0,52,315,365],[-52,0,315,365],[52,98,315,365],[-98,98,215,315],[-98,98,215,365]];
function v15Loop(rect,reverse,radius){
 let [x0,x1,z0,z1]=rect,l=2.5,pts=reverse?[[x0-l,z0-l],[x0-l,z1+l],[x1+l,z1+l],[x1+l,z0-l]]:[[x0+l,z0+l],[x1-l,z0+l],[x1-l,z1-l],[x0+l,z1-l]];
 let path=[];
 const norm=(a,b)=>{let len=Math.hypot(b[0]-a[0],b[1]-a[1]);return [(b[0]-a[0])/len,(b[1]-a[1])/len]};
 const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
 let corner=pts.map((p,i)=>{let a=norm(p,pts[(i+3)%4]),b=norm(p,pts[(i+1)%4]);return {p,in:[p[0]+a[0]*radius,p[1]+a[1]*radius],out:[p[0]+b[0]*radius,p[1]+b[1]*radius]}});
 for(let i=0;i<4;i++){let a=corner[i],b=corner[(i+1)%4];let n=Math.max(5,Math.ceil(radius*3));for(let j=0;j<n;j++){let t=j/n;path.push(lerp(lerp(a.in,a.p,t),lerp(a.p,a.out,t),t))}
  let count=Math.max(2,Math.ceil(Math.hypot(a.out[0]-b.in[0],a.out[1]-b.in[1])/.72));for(let j=0;j<count;j++)path.push(lerp(a.out,b.in,j/count))
 }path.push(path[0].slice());return path;
}
function kh56CityVehicleArt(o,packed){
 const art=new T.Group(),wheels=[],data=o.data;
 if(packed){
  if(packed.id!==data.id||!packed.body||!Array.isArray(packed.wheels)||!Array.isArray(packed.size)||packed.size.length!==3||!packed.size.every((n,i)=>n===data.size[i]))throw Error('Invalid Akola vehicle pack');
  for(const [k,g] of Object.entries(packed.body))v15Mesh(art,'veh'+data.id+k,g,k==='glass'?v15VehicleGlass:v15VehiclePaint);
  for(const [i,q] of packed.wheels.entries()){
   let wheel=v15Mesh(art,'veh'+data.id+'wheel'+i,q.g,v15TrafficWheel),pivot=group(art,...q.p);
   pivot.add(wheel);wheel.position.set(0,0,0);wheels.push({wheel,pivot,front:q.p[2]>0,rad:q.r});
  }
 }else{
  const [w,h,l]=data.size,paint=[0x718290,0x9e6253,0xc9c4aa,0x4b665d,0x424f55][data.id%5],glass=0x536973;
  box(art,paint,0,h*.32,0,w*.98,h*.42,l*.97);
  box(art,glass,0,h*.73,l*.035,w*.83,h*.42,l*(data.large?.35:.52));
  box(art,paint,0,h*.95,l*.035,w*.85,h*.06,l*(data.large?.35:.52));
  for(const side of [-1,1])for(const pos of [-.35,.35])cyl(art,0x252b2d,side*w*.46,h*.21,pos*l,h*.21,h*.21,w*.11,8,0,0,Math.PI/2);
 }
 // Only authored art changes. Follower, position, seats, lights and registered collision stay live.
 if(o.kh56Art)o.model.remove(o.kh56Art);
 o.model.add(art);o.kh56Art=art;o.wheels=wheels;o.kh56Detailed=!!packed;
}
function v15NewVehicle(data,index){
 const kind=data.large?'truck':'car',size=data.size,[w,h,l]=size;
 // Keep seated heads inside compact cabins, preserving distinct source proportions.
 if(h<1.7){data.seat=[w*.18,Math.min(data.seat[1],h-.86),data.seat[2]*.62];}else data.seat[0]*=.89;
 // Put full-length tractor trailers on wide perimeter circuits; other cars cover every district.
 let routeIdx=data.long?10+(index%2):index%10,path=v15Loop(v15Routes[routeIdx],index%2===1,data.long?5.7:data.large?4.1:2.8),len=path.length;
 if([2,3,5,6,7,8].includes(index)){let route=outer16[index%3],rev=index%2===0;path=route.concat(route.slice(1,-1).reverse()).map(([a,b],i,ps)=>{let A=ps[(i+ps.length-1)%ps.length],B=ps[(i+1)%ps.length],dx=B[0]-A[0],dz=B[1]-A[1],d=Math.hypot(dx,dz)||1;return [a+dz/d*2,b-dx/d*2]});path.push(path[0]);len=path.length}
 let start=Math.floor((.12+(index*.383)%0.76)*len);let choices=Array.from({length:50},(_,i)=>(start+i*Math.floor(len/50+1))%(len-1));
 let safe=choices.find(j=>v13City.traffic.every(o=>Math.hypot(path[j][0]-o.f.u,path[j][1]-o.f.v)>(l+o.data.size[2])/2+3.3));
 if(safe===undefined)safe=start;
 let f=routeFollower({path,stops:[]},data.large?5.2+(index%3)*.35:6.5+(index%4)*.45,0,safe),model=group(street),wheels=[];
 model.userData.v15Vehicle=data.name;f.v15Length=l;f.v15Width=w;
 // Segmented oriented approximation gives long trucks working collision without the old car-sized collider.
 let count=Math.ceil(l/1.7);f.solids=Array.from({length:count},()=>[f.u,f.v,w*.48,l/count*.51]);blocks.push(...f.solids);
 let entry={model,f,kind,data,wheels,rig:null,passenger:null,parked:false,index,initial:[f.u,f.v],distance:0};kh56CityVehicleArt(entry,null);v13City.traffic.push(entry);v15VehicleSet.push(entry);
 v11Register(f,kind,l/2,w/2,()=>!entry.parked);
 v9VehicleLights(model,[w*.36,h*.33,l*.50-.035,h*.35,-l*.50+.025,Math.min(.17,w*.082),data.large?28:23],()=>model.visible);
 action(()=>f.u,()=>f.v,Math.max(3.5,l/2+1.6),data.name+' · I चलाएँ',()=>v15Drive(entry,false),'KeyI');
 action(()=>f.u,()=>f.v,Math.max(3.5,l/2+1.6),data.name+' · U बैठें',()=>v15Drive(entry,true),'KeyU');
 v15PoseVehicle(entry);return entry
}
function v15PoseVehicle(o){
 let f=o.f,[w,h,l]=o.data.size,sin=Math.sin(f.heading),cos=Math.cos(f.heading);o.model.position.set(f.u,ridgeHeight(f.u,f.v)+.035,f.v);o.model.rotation.y=f.heading;
 let n=f.solids.length,dl=l/n;
 for(let i=0;i<n;i++){let q=(i+.5-n/2)*dl,b=f.solids[i];b[0]=f.u+sin*q;b[1]=f.v+cos*q;b[2]=Math.abs(cos)*w*.49+Math.abs(sin)*dl*.50;b[3]=Math.abs(sin)*w*.49+Math.abs(cos)*dl*.50;}
}
function kh37CityDriver(o){if(!o.rig){o.rig=makeAvatar(street,true);styleVillager(o.rig,o.index+6);o.rig.r.scale.multiplyScalar(o.data.large?.88:.77);}return o.rig;}
function v15Drive(o,passenger){
 if(controlled||mounted)return;let {f,model,data}=o,vel=0;
 if(passenger&&f.kh37DriverOut){message('No driver available for this vehicle');return;}
 if(!passenger&&!kh37Relinquish(f,()=>kh37CityDriver(o),data.size[0]*.5))return;
 f.manual=!passenger;
 // Joining a parked AI vehicle resumes the closest valid point on its route.
 if(passenger&&o.parked){let n=f.route.reduce((best,p,i)=>Math.hypot(p[0]-f.u,p[1]-f.v)<Math.hypot(f.route[best][0]-f.u,f.route[best][1]-f.v)?i:best,0);if(Math.hypot(f.route[n][0]-f.u,f.route[n][1]-f.v)<4){f.i=n;o.parked=false}}
 pilot({name:data.name,vehicle:{f,model,height:data.size[1],passenger,v13Kind:'car',v15Seat:[passenger?-data.seat[0]:data.seat[0],data.seat[1],data.seat[2]]},help:passenger?'Passenger • E Get out':'W/S Drive • A/D Steer • Space Brake • Shift Boost • E Get out',update(dt){
   if(!passenger){let t=+!!keys.KeyW-+!!keys.KeyS;const boost=kh36Boost(t);vel+=(t*(data.large?8.6:14)*(1+.24*boost)-vel)*Math.min(1,dt*(3+boost));if(keys.Space)vel*=Math.max(0,1-dt*10);let a=f.heading+(+!!keys.KeyA-+!!keys.KeyD)*dt*(data.long?.68:1.25)*Math.min(1,Math.abs(vel)/.5)*Math.sign(vel||1),u=f.u+Math.sin(a)*vel*dt,v=f.v+Math.cos(a)*vel*dt;
    let half=data.size[2]*.42,rr=data.size[0]*.44,fit=true;
    const count=Math.ceil(data.size[2]/1.3);fit=kh38CanDrive(f,u,v,a)&&kh38StaticRoadProbe(()=>{for(let i=0;i<count;i++){const q=-half+2*half*i/Math.max(1,count-1);if(!v7OwnClear(f,u+Math.sin(a)*q,v+Math.cos(a)*q,rr))return false;}return true;});
    if(fit&&v8Victims().some(p=>{let q=p.root.position,dx=q.x-u,dz=q.z-v;return Math.abs(dx*Math.sin(a)+dz*Math.cos(a))<data.size[2]/2+.35&&Math.abs(dx*Math.cos(a)-dz*Math.sin(a))<data.size[0]/2+.35}))fit=false;if(fit){f.u=u;f.v=v;f.heading=a}else vel=0;f.speed=Math.abs(vel);f.v15Reverse=vel<0;v15PoseVehicle(o);
   }
   x=f.u;z=f.v;yaw=f.heading+PI;where(x,z,yaw);
 },exit(){
   f.manual=false;f.speed=0;f.v15Reverse=false;let shift=data.size[0]*.5+.72;
   outer:for(let q of [0,.95,-.95,2,-2])for(let d of [shift,-shift,shift+1,-shift-1,shift+2,-shift-2]){let u=f.u+Math.cos(f.heading)*d+Math.sin(f.heading)*q,v=f.v-Math.sin(f.heading)*d+Math.cos(f.heading)*q;if(clearAt(u,v,.32,null)){x=u;z=v;break outer}}
   yaw=f.heading+PI;pitch=0;if(!passenger)o.parked=true;
 }});
}
function v15TickVehicle(o,dt,visible){
 let f=o.f,model=o.model;model.visible=visible;let dist=flight?camera.position.distanceTo(model.position):Math.hypot(x-f.u,z-f.v),close=visible&&dist<45;
 if(visible&&dist<95&&!o.kh56Detailed)window.kh47Stream?.requestCity('city-vehicles',o.index,asset=>kh56CityVehicleArt(o,asset));
 if(visible&&dist<110)for(let q of o.wheels){q.wheel.rotation.x+=(f.v15Reverse?-1:1)*f.speed*dt/q.rad;if(q.front)q.pivot.rotation.y+=( (f.manual?(+!!keys.KeyA-+!!keys.KeyD)*.45:(f.steer||0))-q.pivot.rotation.y)*Math.min(1,dt*8);}
 if(close&&!o.rig&&!f.kh37DriverOut)kh37CityDriver(o);
 if(o.rig&&!f.kh37DriverOut){o.rig.r.visible=close&&!(controlled?.vehicle?.f===f&&!controlled.vehicle.passenger);if(o.rig.r.visible)v7Sit(o.rig,model,o.data.seat,dt)}
 if(!o.data.large&&o.index%3===0){if(close&&!o.passenger){o.passenger=makeAvatar(street,true);styleVillager(o.passenger,o.index+24);o.passenger.r.scale.multiplyScalar(.77)}if(o.passenger&&!o.passenger.kh38Gone){o.passenger.r.visible=close&&!(controlled?.vehicle?.f===f&&controlled.vehicle.passenger);if(o.passenger.r.visible)v7Sit(o.passenger,model,[-o.data.seat[0],o.data.seat[1],o.data.seat[2]],dt)}}
 if(!o.parked)o.distance+=f.speed*dt;
}
function v15RailHold(f){
 if(Math.abs(f.u)<5.25||Math.abs(Math.cos(f.heading))<.7)return false;
 let sign=Math.cos(f.heading)>0?1:-1,dist=sign>0?350-f.v:f.v-354,front=f.v15Length/2;
 if(dist<1||dist>front+5)return false;
 let train=v13TrainState,dx=train.u-f.u;
 return Math.abs(dx)<22||Math.abs(dx+train.dir*12)<22
}

for(let [i,a] of v15Assets.vehicles.entries())v15NewVehicle(a,i);
// Railway: four coach train, moves between map edges and pauses at the station.
const v13Train=group(street),v13TrainParts=[],v13TrainState={u:-85,v:350,speed:6,dir:1,wait:0,served:false};
for(let i=0;i<4;i++){let p=group(v13Train,(1.5-i)*8.7,0,0);box(p,(i===0||i===3)?0x355578:0x527c92,0,1.66,0,8.1,2.25,2.65);box(p,0xd9d4c5,0,2.88,0,8.18,.3,2.75);box(p,0xd9c297,0,1.0,0,8.18,.29,2.69);
for(let q of [-1,1])for(let j=0;j<6;j++){box(p,v13Dark,-3.2+j*1.25,1.97,q*1.34,.86,.75,.035);box(p,0x9ac3d0,-3.2+j*1.25,2.0,q*1.366,.70,.59,.018)}
for(let x of [-2.6,2.6])for(let q of [-1,1])cyl(p,v13Dark,x,.45,q*.92,.41,.41,.18,14,PI/2);v13TrainParts.push(p)}
v13Train.position.set(-85,.03,350);v13City.train=v13TrainState;v13TrainState.solids=Array.from({length:4},()=>[9999,9999,4.2,1.3]);blocks.push(...v13TrainState.solids);window.v13SkipBlock=(b,u,v)=>Math.abs(u)<5.25&&v13FlyHeight(v)>3.7&&v13TrainState.solids.includes(b);
v14SpawnPeople();
const v13OriginalRidge=ridgeSample;ridgeSample=(u,v)=>Math.abs(u)<5.25&&v>=320&&v<=386?v13FlyHeight(v):Math.abs(u)<5.25&&v>=129&&v<=209?v15BridgeHeight(v):v13OriginalRidge(u,v);
function v13Update(dt){
 const aerialCity=flight&&(kh21Lift>=.42||z>65);let near=flight?aerialCity:z>65;v13CityRoot.visible=near;
 v13Train.visible=near;let t=v13TrainState;if(t.wait>0)t.wait=Math.max(0,t.wait-dt);else{const next=t.u+t.dir*dt*8;if(!window.kh27TrainClear||window.kh27TrainClear(t,next))t.u=next;if(!t.served&&Math.abs(t.u+18)<1.4){t.wait=8;t.served=true}if(t.u>88||t.u< -88){t.dir*=-1;t.served=false;}}
 v13Train.position.x=t.u;v13Train.rotation.y=0;for(let i=0;i<4;i++){let b=t.solids[i];b[0]=t.u+(1.5-i)*8.7;b[1]=350;}
 // The elevated flyover is right above the railway; do not apply train collision on its deck.
 v14TrafficTick(dt);
 v13Bulb.emissiveIntensity=v9Night*1.6;v13Asphalt.roughness=.87-wetLevel*.52;
 v15CityObjects(dt);light19();villageSun19();
 for(let o of v13City.traffic){let f=o.f;
  if(!f.manual&&!o.parked){let ahead=(x-f.u)*Math.sin(f.heading)+(z-f.v)*Math.cos(f.heading),cross=Math.abs((x-f.u)*Math.cos(f.heading)-(z-f.v)*Math.sin(f.heading));
   let stop=!flight&&controlled?.vehicle?.f!==f&&ahead>0&&ahead<f.v15Length/2+2.8&&cross<f.v15Width/2+.45;
   stop=stop||window.v14TrafficHold(f,o.kind);f.step(dt,stop);v15PoseVehicle(o);
  }
  v15TickVehicle(o,dt,near);
 }
}

// V13 world map: one coordinate projection for full map and radar, no illustrated/guessed atlas.
let v13MapCenter={x:-8,z:104},v13MapZoom=1,v13MapSelected=null,v13Waypoint=null,v13MapMode='all',v13MapDrag=null,v13MapProject=null,v13MapHits=[];
const v13MapWrap=$('atlasWrap');v13MapWrap.classList.add('v13MapWrap');v13MapWrap.querySelector('aside').hidden=true;v13MapWrap.querySelector('footer').hidden=true;focusPin.hidden=true;
const v13MapTop=document.createElement('div');v13MapTop.className='v13MapTop';v13MapTop.innerHTML='<div><h2>MAP</h2></div><div class="v13MapModes"><button data-map="all" class="active">All</button><button data-map="shops">Shops</button><button data-map="activities">Activities</button><button data-map="travel">Fast Travel</button></div><button id="v13MapClose" type="button" aria-label="Close map" title="Close map (Esc or M)"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';v13MapWrap.append(v13MapTop);
const v13MapTools=document.createElement('div');v13MapTools.className='v13MapTools';v13MapTools.innerHTML='<button id="v13MapPlus" title="Zoom in">+</button><button id="v13MapMinus" title="Zoom out">−</button><button id="v13MapHere" title="Center on player">◎</button><button id="v13MapFit" title="Fit full world">⛶</button>';v13MapWrap.append(v13MapTools);
// Same compact arcade gear glyph for the Canvas atlas and its accessible DOM legend.
const v36GearGlyph=[[1,2],[10,2],[12,3.5],[12,5.3],[7,5.3],[5.4,8.6],[3,8.6],[3.9,5.3],[1,5.3]];
const v36GearSVG='<svg viewBox="0 0 13 10" aria-hidden="true" focusable="false"><polygon points="'+v36GearGlyph.map(p=>p.join(',')).join(' ')+'"/></svg>';
const v36IsGearShop=o=>/^Paan\s+Tapri\b/i.test(String(o?.name||''));
function v36DrawGearGlyph(k,x,y,scale=1){
 k.beginPath();v36GearGlyph.forEach(([u,v],i)=>{k[i?'lineTo':'moveTo'](x+(u-6.5)*scale,y+(v-5)*scale)});k.closePath();k.fillStyle='#fff0bc';k.fill();
}
const v13Legend=document.createElement('div');v13Legend.className='v13MapLegend';v13Legend.innerHTML='<span><b style="color:#5ad4ff">▲</b> Player</span><span><b style="color:#f5c56d">●</b> Places</span><span><b style="color:#60dfae">●</b> Live traffic</span><span><b style="color:#d8ba86">━</b> Roads</span><span><b style="color:#cba5e3">━</b> Railway</span><span><b style="color:#ff8694">◆</b> Waypoint</span><small>Drag to pan · scroll to zoom · pick a place</small><span class="v36AtlasGear">'+v36GearSVG+'<span>Gear &amp; Ammo</span></span><span class="v25AtlasDrain"><b>◆</b> Storm drains</span><span class="v24AtlasSurvey" title="Landscape outside the village is reference artwork only">Survey terrain is non-playable</span>';v13MapWrap.append(v13Legend);
const v13MapCard=document.createElement('div');v13MapCard.className='v13MapCard';v13MapCard.hidden=true;v13MapCard.innerHTML='<div class="v13CardTop"><span id="v13MapPlace"></span><button id="v13MapDismiss">×</button></div><p id="v13MapDistance"></p><div><button id="v13SetPoint">Set waypoint</button><button id="v13FastTravel">Visit place</button></div>';v13MapWrap.append(v13MapCard);
const v13MapTheme={water:'#153a49',land:'#77845c',city:'#8b9482',road:'#d1c3a3',roadBorder:'#434c44',dirt:'#a5916c',field:'#738254',building:'#8f9290',rail:'#bca9a1',marker:'#eac481'};
const v13MapCityRoads=v13City.roads;const v13VillageFootprints=blocks.filter(([a,b,w,d])=>b<150&&w>=1.5&&d>=1.5&&w*d<135).map(([x,z,w,d])=>({x,z,w:2*w,d:2*d}));
const v13MapPoi=()=>stops.filter(o=>Number.isFinite(o.a)&&Number.isFinite(o.b));
function v13MapPath(k,chain,project){if(!chain.length)return;k.beginPath();chain.forEach(([x,z],i)=>{let [a,b]=project(x,z);i?k.lineTo(a,b):k.moveTo(a,b)});}
function v13MapRect(k,project,x,z,w,d,fill,stroke){let [a,b]=project(x-w/2,z-d/2),[c,e]=project(x+w/2,z+d/2);k.fillStyle=fill;k.fillRect(a,b,c-a,e-b);if(stroke){k.strokeStyle=stroke;k.lineWidth=.7;k.strokeRect(a,b,c-a,e-b)}}
function v13MapFeatures(k,project,scale,detail=true,isRadar=false){
 const theme=v13MapTheme,rect=(x,z,w,d,c,s)=>v13MapRect(k,project,x,z,w,d,c,s);
 k.lineJoin='round';k.lineCap='round';v13MapPath(k,boundsPath,project);k.closePath();k.fillStyle=theme.land;k.fill();k.lineWidth=1.8;k.strokeStyle='#90a67d';k.stroke();
 v13MapPath(k,shore16,project);k.fillStyle=theme.city;k.fill();rect(0,169,10.8,54,'#9b9b93');
 // Actual cultivation plots, blocks and major water features.
 for(let [a,b,w,h] of ways)rect(a,b,w,h,theme.road);for(let [a,b,w,h] of fields)rect(a,b,w,h,theme.field,'#566b45');
 for(let q of v13City.parks)rect(q.x,q.z,q.w,q.d,q.type==='park'?'#59764e':'#777c76');
 for(let i=0;i<treeSpots.length;i+=2){let [a,b]=treeSpots[i],p=project(a,b);k.fillStyle='#364b3a';k.beginPath();k.arc(...p,Math.max(1,scale*.8),0,PI*2);k.fill()}
 let p=project(-184,-66);k.fillStyle='#45849c';k.beginPath();k.ellipse(p[0],p[1],9.7*scale,13*scale,0,0,PI*2);k.fill();
 // Real ridge path and all existing lane traces, plus new urban grid.
 for(let [w,path,dirt] of trails){v13MapPath(k,path,project);k.lineWidth=Math.max(1,w*scale);k.strokeStyle=theme.road;k.stroke();v13MapPath(k,path,project);k.lineWidth=Math.max(.7,w*scale);k.strokeStyle=dirt?theme.dirt:theme.road;k.stroke()}
 v13MapPath(k,hillRoad,project);k.lineWidth=6*scale+1.6;k.strokeStyle=theme.roadBorder;k.stroke();v13MapPath(k,hillRoad,project);k.lineWidth=6*scale;k.strokeStyle='#ddd2b5';k.stroke();
 for(const r of v13MapCityRoads){if(!r.fly)continue;rect(r.x,r.z,r.w,r.d,'#dfc99c','#6a5c4b')}
 for(const a of v13VillageFootprints)rect(a.x,a.z,a.w,a.d,'#9c9c83','#555d51');for(const a of v13City.footprints)rect(a.x,a.z,a.w,a.d,a.type==='shop'?'#b7b5a8':'#9cabb2','#464d51');
 for(const rail of v13City.rail){v13MapPath(k,rail,project);k.strokeStyle='#2f293b';k.lineWidth=3.4*scale;k.stroke();v13MapPath(k,rail,project);k.strokeStyle=theme.rail;k.lineWidth=Math.max(1,1.1*scale);k.setLineDash([Math.max(2,2*scale),Math.max(2,2*scale)]);k.stroke();k.setLineDash([])}
 // Draw flyover above the mapped railway with the same footprint as 3D ramp.
 rect(0,353,10.5,66,'#d5cbb5','#605f56');
 if(!isRadar){for(let [x,z,label] of [[-111,-128,'KHAKATA VILLAGE'],[0,189,'CITY LINK'],[0,201,'AKOLA CITY']]){let p=project(x,z);k.fillStyle='#f4f5e5c9';k.font='800 '+Math.min(19,Math.max(10,scale*5))+'px system-ui';k.textAlign='center';k.fillText(label,...p)}}
}
function v13MapLive(k,project,scale,isRadar=false){
 const dot=(x,z,c,r=3)=>{let [a,b]=project(x,z);k.beginPath();k.fillStyle=c;k.arc(a,b,r,0,2*PI);k.fill();k.strokeStyle='#142533';k.lineWidth=.8;k.stroke()};
 for(let b of rides)dot(b.x,b.z,'#77b9eb',isRadar?1.7:2.5);
 for(let f of [busLife,autoLife,garbage,...parkedAutoFleet.map(a=>a.f),...v13City.traffic.map(a=>a.f)])if(Number.isFinite(f.u)&&Number.isFinite(f.v))dot(f.u,f.v,'#72e4b5',isRadar?2.1:3);
 for(let a of v9Animals)dot(a.u,a.v,'#c5a879',isRadar?1:1.3);for(let p of folk)if(!p.mintReplacement&&!p.khRainHidden){let v=p.root.position;dot(v.x,v.z,'#e1e0b88f',isRadar?1:1.35)}
 for(let i=0;i<4;i++){let t=v13TrainState;dot(t.u+(1.5-i)*8.7,350,'#d8b3fb',isRadar?2:3)}
}
function v13Arrow(k,p,heading,size=12){k.save();k.translate(...p);k.rotate(-heading);k.beginPath();k.moveTo(0,-size);k.lineTo(size*.65,size*.75);k.lineTo(0,size*.38);k.lineTo(-size*.65,size*.75);k.closePath();k.fillStyle='#5ad4ff';k.fill();k.strokeStyle='#fff';k.lineWidth=1.7;k.stroke();k.restore();}
function v13MapWay(k,project){if(!v13Waypoint)return;const p=project(v13Waypoint.x,v13Waypoint.z);k.save();k.translate(...p);k.rotate(PI/4);k.fillStyle='#ff7585';k.fillRect(-5,-5,10,10);k.strokeStyle='#fff';k.strokeRect(-5,-5,10,10);k.restore();}
function v13PaintMap(){
 const W=innerWidth,H=innerHeight,dpr=Math.min(1.65,devicePixelRatio||1);atlas.width=Math.round(W*dpr);atlas.height=Math.round(H*dpr);atlas.style.width=W+'px';atlas.style.height=H+'px';
 let k=atlas.getContext('2d');k.scale(dpr,dpr);k.fillStyle=v13MapTheme.water;k.fillRect(0,0,W,H);
 let fit=Math.min((W-64)/490,(H-135)/579),scale=Math.max(.25,fit*v13MapZoom),cx=W/2,cy=H/2+15;
 const project=(x,z)=>[cx+(x-v13MapCenter.x)*scale,cy+(z-v13MapCenter.z)*scale];v13MapProject={project,scale,cx,cy};v13MapHits=[];
 k.strokeStyle='#bcbec40e';k.lineWidth=1;for(let a=-500;a<=500;a+=25){let p=project(a,0);k.beginPath();k.moveTo(p[0],0);k.lineTo(p[0],H);k.stroke()}for(let b=-400;b<650;b+=25){let p=project(0,b);k.beginPath();k.moveTo(0,p[1]);k.lineTo(W,p[1]);k.stroke()}
 v13MapFeatures(k,project,scale,true);v13MapLive(k,project,scale);let labels=[];
 const visible=(a,b)=>a>8&&a<W-8&&b>68&&b<H-76;
 let sorted=v13MapPoi().slice().sort((a,b)=>(a.b>=190?0:1)-(b.b>=190?0:1));
 for(let o of sorted){let p=project(o.a,o.b);if(!visible(...p))continue;let major=o.b>=190||/Home|Gate|Chowk|School|Mandir|Stand|Salon|Farm|Panchayat|Bank|Lake|Ghat/i.test(o.name);let r=major?4.6:3.1;k.beginPath();k.fillStyle=o===v13MapSelected?'#ffffff':'#ffd079';k.arc(...p,r,0,2*PI);k.fill();k.strokeStyle='#24332d';k.lineWidth=1.2;k.stroke();v13MapHits.push({o,p,rad:10});
  if(!major&&v13MapZoom<1.8)continue;let label=o.name.replace(' • ',' · '),font=v13MapZoom<1.3?10:12;k.font='600 '+font+'px system-ui';let w=k.measureText(label).width+6;let px=p[0]+7,py=p[1]-6,bb=[px,py-8,px+w,py+5];if(labels.some(a=>!(bb[2]<a[0]||bb[0]>a[2]||bb[3]<a[1]||bb[1]>a[3])))continue;labels.push(bb);k.textAlign='left';k.lineWidth=3;k.strokeStyle='#182a2be8';k.strokeText(label,px,py+4);k.fillStyle='#f1eadb';k.fillText(label,px,py+4)
 }
 v13MapWay(k,project);v13Arrow(k,project(x,z),yaw,12);
 k.fillStyle='#cde9ea';k.font='600 12px system-ui';k.textAlign='center';k.fillText('N ↑',W-45,103);
 k.strokeStyle='#e1d9c6';k.lineWidth=2;let bar=50*scale;k.beginPath();k.moveTo(W-26-bar,H-78);k.lineTo(W-26,H-78);k.stroke();k.fillStyle='#e1d9c6';k.font='11px system-ui';k.fillText('50 m',W-26-bar/2,H-84);
}
// Survey context is paint only: no change to boundsPath, physics, world coordinates or stops.
const v22AtlasSource={x:-448,z:-1000,w:896,h:2240,density:1.42};
// A viewport-size-independent camera guard. It clamps translation at the edge of
// the survey, never clips/repositions actual world geometry or travel coordinates.
function v25AtlasCamera(W,H,cx,cy,wide,fit,zoom,center){
 const {x,z,w,h}=v22AtlasSource,pad=8;
 const lower=Math.max(.70,(wide?H:W)/((w-2*pad)*fit),(wide?W:H)/((h-2*pad)*fit));
 const upper=Math.max(7,lower),zv=T.MathUtils.clamp(zoom,lower,upper),scale=fit*zv;
 const a=wide?H-cy:cx,b=wide?cy:W-cx,c=wide?cx:cy,d=wide?W-cx:H-cy;
 const inside=(value,min,max)=>min<=max?T.MathUtils.clamp(value,min,max):(min+max)*.5;
 center.x=inside(center.x,x+pad+a/scale,x+w-pad-b/scale);
 center.z=inside(center.z,z+pad+c/scale,z+h-pad-d/scale);
 return {zoom:zv,scale,lower,upper};
}
const v25DrainMark=o=>o.feature==='drain'&&Number.isFinite(o.markA)&&Number.isFinite(o.markB)?[o.markA,o.markB]:[o.a,o.b];

function v24MainlandOutline(){
 const nearest=(a,b)=>boundsPath.reduce((best,[x,z],i)=>Math.hypot(x-a,z-b)<best[0]?[Math.hypot(x-a,z-b),i]:best,[Infinity,0])[1];
 const a=nearest(-228,-132),b=nearest(219,-106);
 if(a>=b)return boundsPath;
 const sweep=trace([boundsPath[a],[-255,-145],[-302,-158],[-345,-192],[-393,-288],[-465,-455],[-508,-649],[-531,-897],[-529,-1195],[-199,-1300],[290,-1300],[532,-1195],[519,-897],[503,-625],[462,-447],[405,-293],[339,-194],[291,-145],[251,-118],boundsPath[b]],false,218);
 return [...boundsPath.slice(0,a+1),...sweep.slice(1,-1),...boundsPath.slice(b)];
}
let v22AtlasCache=null;
function v22AtlasBase(){
 if(v22AtlasCache)return v22AtlasCache;
 const {x:X,z:Z,w:W,h:H,density}=v22AtlasSource,D=matchMedia('(pointer:coarse)').matches?Math.min(1.08,density):density,c=document.createElement('canvas');c.width=Math.round(W*D);c.height=Math.round(H*D);
 let k=c.getContext('2d',{willReadFrequently:true});const pr=(x,z)=>[x,z],world=()=>k.setTransform(c.width/W,0,0,c.height/H,-X*c.width/W,-Z*c.height/H);
 const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)), mix=(a,b,t)=>a+(b-a)*t;
 const rnd=(x,z)=>{let h=Math.imul(x,73856093)^Math.imul(z,19349663);h=Math.imul(h^(h>>>16),2246822519);return (h>>>0)/4294967295};
 const noise=(x,z)=>{let a=Math.floor(x),b=Math.floor(z),t=x-a,u=z-b;t=t*t*(3-2*t);u=u*u*(3-2*u);return mix(mix(rnd(a,b),rnd(a+1,b),t),mix(rnd(a,b+1),rnd(a+1,b+1),t),u)};
 const fillPath=(path)=>{v13MapPath(k,path,pr);k.closePath()};
 function stroke(path,w,color,closed=false){v13MapPath(k,path,pr);if(closed)k.closePath();k.lineWidth=w;k.strokeStyle=color;k.stroke()}
 const mainland=v24MainlandOutline(),landLayers=[{path:mainland,city:false},{path:shore16,city:true}];
 world();k.lineJoin=k.lineCap='round';
 let sea=k.createLinearGradient(-302,-222,302,576);sea.addColorStop(0,'#103344');sea.addColorStop(.31,'#1c5767');sea.addColorStop(.65,'#12506a');sea.addColorStop(1,'#0a2a41');k.fillStyle=sea;k.fillRect(X,Z,W,H);
 // Subtle tidal striation, then shallow water and sand against the true island outlines.
 for(let i=0;i<1700;i++){let x=X+rnd(i,108)*W,z=Z+rnd(i,109)*H;k.strokeStyle=i%3?'#a4dfd509':'#071d290b';k.lineWidth=.35+rnd(i,7);k.beginPath();k.moveTo(x,z);k.lineTo(x+5+rnd(i,9)*19,z+1+rnd(i,10)*5);k.stroke()}
 for(const {path} of landLayers){
  for(let w=60;w>=5;w-=2){const t=(60-w)/55;stroke(path,w,'rgba('+Math.round(20+98*t)+','+Math.round(99+65*t)+','+Math.round(120+45*t)+','+(.023+t*.024)+')',true)}
  stroke(path,5.5,'#b4ae8c9f',true);stroke(path,2.7,'#dfc49de8',true);
 }
 // Offline relief texture. Height samples use the engine terrain, while noise only styles the surface.
 const tex=document.createElement('canvas'), N=530,M=1140;tex.width=N;tex.height=M;const tc=tex.getContext('2d'),sample=tc.createImageData(N,M), heights=new Float32Array(N*M);
 const g=(x,z,a,b,rx,rz)=>Math.exp(-(((x-a)/rx)**2+((z-b)/rz)**2));
 const edge=(x,z)=>{const d=clamp((-z-176-9*(1+Math.sin(x*.045+z*.019)))/(76+16*Math.cos(x*.036)),0,1);return d*d*(3-2*d)};
 for(let j=0;j<M;j++){
  const z=Z+j*H/(M-1);
  for(let i=0;i<N;i++){const x=X+i*W/(N-1),real=x< -60&&z<126?Math.max(0,ridgeHeight(x,z)||0):0;
   const west=z< -176?edge(x,z):0;if(!west){heights[j*N+i]=real;continue;}
   const ridges=west*(g(x,z,-206,-255,106,124)*63+g(x,z,-285,-365,94,175)*46+g(x,z,222,-480,165,149)*29+g(x,z,-68,-564,145,131)*28+g(x,z,-296,-812,134,149)*37+g(x,z,262,-949,172,151)*22);
   heights[j*N+i]=real+ridges*(.64+.36*noise((x+z*.28)*.067,z*.044));
  }
 }
 for(let j=0;j<M;j++)for(let i=0;i<N;i++){
  const at=j*N+i,x=X+i*W/(N-1),z=Z+j*H/(M-1),e=heights[at];
  const dx=heights[j*N+Math.min(N-1,i+1)]-heights[j*N+Math.max(0,i-1)],dz=heights[Math.min(M-1,j+1)*N+i]-heights[Math.max(0,j-1)*N+i];
  const slope=Math.hypot(dx,dz)*.24,look=clamp((-dx*.51-dz*.75)/Math.sqrt(.87+dx*dx+dz*dz),-.6,.52);
  const fine=(rnd(i,j)-.5)*12,meadow=noise(x*.033,z*.033),grain=(noise(x*.44,z*.44)-.5)*24,
   strata=(noise((x+z*.32)*.35,z*.18)-.5)*29,treeCover=clamp((noise(x*.023+21,z*.023-11)-.44)*2.6,0,1),
   rockMix=clamp(e/78+slope*.28+strata*.006,0,.95),urban=clamp((z-159)/22,0,1);
  const west=z< -176?edge(x,z):0;
  const low=[110-6*west,119+8*west,74-6*west],green=[61-8*west,80+3*west,48-7*west],rock=[154,149,133],city=[108,114,101];
  const seam=clamp((slope-.5)*.9,0,.75)*strata;
  for(let q=0;q<3;q++)sample.data[at*4+q]=clamp(mix(mix(mix(low[q],green[q],treeCover),rock[q],rockMix),city[q],urban)+look*85+(meadow-.5)*32+fine+grain+seam,0,255);
  sample.data[at*4+3]=255;
 }
 tc.putImageData(sample,0,0);
 for(const {path} of landLayers){k.save();fillPath(path);k.clip();k.drawImage(tex,X,Z,W,H);k.restore();stroke(path,.9,'#e1d3ad79',true)}
 // Paint survey details on an unclipped tile. Composite just once under the two geographic masks.
 const survey=document.createElement('canvas'),surveyH=-129-Z;
 survey.width=Math.ceil(W*1.37);survey.height=Math.ceil(surveyH*1.37);
 const base=k;k=survey.getContext('2d',{willReadFrequently:true});
 k.setTransform(survey.width/W,0,0,survey.height/surveyH,-X*survey.width/W,-Z*survey.height/surveyH);
 k.lineJoin=k.lineCap='round';
 const riverControls=[[322,-186],[254,-224],[194,-249],[133,-255],[88,-277],[60,-309],[31,-319],[2,-304],[-40,-275],[-91,-269],[-130,-289],[-150,-325],[-174,-358],[-212,-367],[-256,-347],[-305,-362],[-365,-427]];
 const river=trace(riverControls,false,125);
 const fork=trace([[341,-982],[323,-901],[295,-846],[290,-771],[250,-719],[214,-678],[205,-628],[220,-585],[192,-544],[163,-501],[127,-484],[98,-446],[99,-420],[124,-386],[126,-346],[109,-302],[88,-277]],false,98);
 const riverDist=(x,z,path)=>{let d=Infinity;for(let i=0;i<path.length;i+=3){const p=path[i],dx=x-p[0],dz=z-p[1];d=Math.min(d,dx*dx+dz*dz)}return Math.sqrt(d)};
 function landPlot(points,color){k.beginPath();points.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b));k.closePath();k.fillStyle=color;k.fill()}
 // Local field blocks follow gently warped terraces; darker seams read as hedgerows, not roads.
 const paint=['#9a9a60','#817d48','#7c8c4a','#a49864','#a99f69','#6d874e','#8e8a58','#7f714c','#a78a55'];
 let fieldNo=0;
 for(let z=-977;z<-168;z+=25)for(let x=-424;x<=424;x+=27){
  const seed=fieldNo++,nz=z+Math.sin(x*.025+z*.012)*11+(.5-rnd(seed,174))*4,nx=x+Math.cos(z*.018)*4;
  const feather=clamp((-nz-157+15*Math.sin(nx*.064+z*.035))/58,0,1);
  if(nz>=-150||rnd(seed,318)>(.20+.80*feather)||riverDist(nx,nz,river)<15.5||riverDist(nx,nz,fork)<12)continue;
  if(nx< -107&&nz> -415&&rnd(seed,175)<.91||noise(nx*.018+3,nz*.018)>.65&&rnd(seed,177)<.91)continue;
  const w=8+rnd(seed,176)*5.2,h=8+rnd(seed,179)*5.4,sh=3.4*Math.sin(nz*.034+nx*.021),dy=3.9*(rnd(seed,188)-.5);
  const pts=[[nx-w+sh,nz-h-dy],[nx+w+sh,nz-h+dy],[nx+w-sh,nz+h+dy],[nx-w-sh,nz+h-dy]];
  k.globalAlpha=.28+.72*feather;landPlot(pts,paint[seed%paint.length]);
  for(let i=1;i<16;i++){const t=i/16;k.strokeStyle=i%2?'#e2d2976d':'#3340214e';k.lineWidth=.31;k.beginPath();k.moveTo(mix(pts[0][0],pts[3][0],t)+.5,mix(pts[0][1],pts[3][1],t));k.lineTo(mix(pts[1][0],pts[2][0],t)-.5,mix(pts[1][1],pts[2][1],t));k.stroke()}
  k.beginPath();pts.forEach(([a,b],i)=>i?k.lineTo(a,b):k.moveTo(a,b));k.closePath();k.lineWidth=.42;k.strokeStyle='#cab68479';k.stroke();k.globalAlpha=1;
 }
 // A river cut with wet banks and shallows. It exits the survey crop naturally away from Akola.
 for(const [path,s] of [[river,1],[fork,.67]]){
  for(const [w,col] of [[18,'#253e2e55'],[14,'#3d614a96'],[10.8,'#b2a77e'],[8.9,'#7f9d8c'],[7.7,'#448897'],[5.3,'#2b677f'],[2.45,'#285c72']])stroke(path,w*s,col);
 }
 for(let i=0;i<2850;i++){
  const x=-433+rnd(i,241)*866,z=-985+rnd(i,245)*826;
  const chance=noise(x*.031+36,z*.030),g=riverDist(x,z,river),f=riverDist(x,z,fork);
  if(g<4.9||f<3.8||(g>16&&f>12&&chance<.56)||g>35&&f>23&&rnd(i,249)>.80)continue;
  const r=1+rnd(i,251)*2.35,crowns=['#243b2b','#344830','#455a38','#637447','#6b814f'];
  k.fillStyle='#1429254d';k.beginPath();k.ellipse(x+r*.44,z+r*.39,r*1.11,r*.8,.36,0,PI*2);k.fill();
  for(let j=0;j<3;j++){let q=j*2.4+i*.8;k.fillStyle=crowns[(i+j)%crowns.length];k.beginPath();k.arc(x+Math.cos(q)*r*.36,z+Math.sin(q)*r*.37,r*(.62+.15*rnd(i,j)),0,PI*2);k.fill()}
 }
 k=base;k.save();fillPath(mainland);k.clip();
 const outside=new Path2D();outside.rect(X,Z,W,H);boundsPath.forEach(([x,z],i)=>i?outside.lineTo(x,z):outside.moveTo(x,z));outside.closePath();
 k.clip(outside,'evenodd');k.drawImage(survey,X,Z,W,surveyH);k.restore();
 function rect(x,z,w,h,color){k.fillStyle=color;k.fillRect(x-w/2,z-h/2,w,h)}
 // Fields are the real crop plots. Draw furrows a meter apart at this map scale.
 for(let i=0;i<fields.length;i++){
  let [x,z,w,d]=fields[i],col=['#80834d','#878050','#697649','#948353','#78774c'][i%5];rect(x,z,w,d,col);k.strokeStyle='#c0ad796e';k.lineWidth=.42;k.strokeRect(x-w/2,z-d/2,w,d);
  for(let v=1;v<w-.5;v+=1.55){k.fillStyle=i%3===0?'#e6d59564':'#36472670';k.fillRect(x-w/2+v,z-d/2+.55,.45,Math.max(0,d-1.1))}
 }
 for(const q of v13City.parks)rect(q.x,q.z,q.w,q.d,q.type==='park'?'#6e8256':'#878680');
 // Engine lake footprint and inner shallows.
 for(const [w,h,col] of [[11.2,14.3,'#a49b76'],[10.35,13.45,'#519394'],[9.7,13,'#2e6878']]){k.fillStyle=col;k.beginPath();k.ellipse(-184,-66,w,h,0,0,PI*2);k.fill()}
 // Mottled tree crowns with short directional shadows, only at actual vegetation positions.
 let ti=0;
 const foliage=new Set();
 for(const [x,z,h] of [...treeSpots,...v8TreeSlots,...trees16]){const id=Math.round(x)+','+Math.round(z);if(foliage.has(id))continue;foliage.add(id);
  const s=1.45+rnd(ti,8)*1.95+(Number.isFinite(h)?Math.min(6,h)*.07:0);
  k.fillStyle='#16292b5e';k.beginPath();k.ellipse(x+s*.68,z+s*.65,s*1.45,s*.74,.55,0,PI*2);k.fill();
  for(let l=0;l<6;l++){const theta=2.4*l+ti*.8,o=l===5?.02:.52+s*.08;k.fillStyle=['#2c3f28','#415332','#54613a','#64754b','#354a2e'][(ti+l)%5];k.beginPath();k.arc(x+Math.cos(theta)*s*o,z+Math.sin(theta)*s*o,s*(.48+.24*rnd(ti,l)),0,PI*2);k.fill()}
  k.fillStyle='#acb87849';k.beginPath();k.ellipse(x-s*.32,z-s*.34,s*.45,s*.26,-.31,0,PI*2);k.fill();ti++;
 }
 // Road hierarchy uses existing widths and existing world traces, not the reference graphic.
 for(const [x,z,w,d] of ways){let city=z>194;rect(x,z,w+1,d+1,city?'#454c46':'#786d54');rect(x,z,w,d,city?'#888980':'#bdb28d')}
 for(const [w,p,d] of trails){let city=p[Math.floor(p.length*.5)]?.[1]>193;stroke(p,w+1.25,city?'#414d46':'#776850');stroke(p,w,city?'#83867c':d?'#b4a280':'#c9bea1');
  if(w>=7&&!d){k.setLineDash([2.2,2.4]);stroke(p,.34,city?'#ded9c3':'#f2e6be');k.setLineDash([])}}
 stroke(hillRoad,6.8,'#544e3e');stroke(hillRoad,5.35,'#bdad8c');stroke(hillRoad,.42,'#dfcead');
 for(const p of v13City.rail){stroke(p,3.1,'#313c3b');k.setLineDash([.85,.9]);stroke(p,1.6,'#bdb6a0');k.setLineDash([])}
 for(const p of [...links16,[[0,129],[0,209]]]){stroke(p,9.1,'#384146');stroke(p,7.6,'#a9aaa0');stroke(p,.6,'#dfd3a7')}
 for(const r of v13MapCityRoads){if(!r.fly)continue;rect(r.x,r.z,r.w+1.2,r.d,'#494e48');rect(r.x,r.z,r.w,r.d,'#a39f93')}
 // Actual roofs, shaded facades and cast shadows. Draw in sunlight depth order.
 const roofs=[...v13VillageFootprints,...v13City.footprints].sort((a,b)=>(a.x*.46+a.z*.73)-(b.x*.46+b.z*.73));
 function polygon(pts,color){k.beginPath();pts.forEach(([x,z],i)=>i?k.lineTo(x,z):k.moveTo(x,z));k.closePath();k.fillStyle=color;k.fill()}
 for(const [i,o] of roofs.entries()){
  const {x,z,w,d}=o,h=o.h||2.4,city=z>180;if(!w||!d)continue;
  const l=x-w/2,r=x+w/2,t=z-d/2,b=z+d/2,s=Math.min(city?11:5,.65+h*.25),lift=Math.min(city?3.6:.9,s*.55);
  const shade=['#9d9d94','#b2aa9c','#a5abb0','#868b87','#b4a38d','#969a93'],rural=['#b0a083','#a47258','#bea584','#94856d'];
  polygon([[l,t],[r,t],[r+s*.7,t+s],[r+s*.7,b+s],[l+s*.7,b+s],[l,b]],'#182b2f60');
  polygon([[r-lift*.3,t-lift],[r,t],[r,b],[r-lift*.3,b-lift]],'#535f5c');
  polygon([[l-lift*.3,b-lift],[r-lift*.3,b-lift],[r,b],[l,b]],city?'#626965':'#685345');
  k.save();k.translate(-lift*.3,-lift);rect(x,z,w,d,city?shade[i%shade.length]:rural[i%rural.length]);
  k.lineWidth=.42;k.strokeStyle=city?'#505b566e':'#6557499a';k.strokeRect(l,t,w,d);
  k.fillStyle='#f9ecd38c';k.fillRect(l+.20,t+.18,Math.max(0,w-.35),.42);k.fillRect(l+.15,t+.20,.32,Math.max(0,d-.4));
  if(city){
   k.fillStyle='#263b456f';k.fillRect(l+w*.16,t+d*.69,w*.68,Math.min(.55,d*.10));
   if(w>4&&d>4){const inset=.68;let roofDepth=d-2*inset,roofWidth=w-2*inset;k.strokeStyle='#b9bab08f';k.strokeRect(l+inset,t+inset,roofWidth,roofDepth);k.fillStyle='#4652567a';k.fillRect(l+w*.59,t+d*.38,Math.min(w*.26,2.4),Math.min(d*.35,3.4))}
   if(w>8&&d>7)for(let j=0;j<3;j++){k.fillStyle=j%2?'#9fb1ac96':'#4355587e';k.fillRect(l+1.4+j*w*.18,t+1.5,Math.min(w*.14,1.8),Math.min(d*.25,1.7))}
  }else if(w>1.8&&d>1.8){
   k.fillStyle='#765c4a69';k.fillRect(l+.18,z,w-.36,d*.46);k.fillStyle='#e1c7a16b';k.fillRect(l+.18,z+.04,w-.36,.30);
  }
  k.restore();
 }
 // The atlas camera stays inside the surveyed raster; no translucent seam across its margins.
 return v22AtlasCache=c;
}
function v22DrawAtlasBase(k,project){
 const {x,z,w,h}=v22AtlasSource,p=project(x,z),a=project(x+w,z),b=project(x,z+h),c=v22AtlasBase();
 k.save();k.transform((a[0]-p[0])/w,(a[1]-p[1])/w,(b[0]-p[0])/h,(b[1]-p[1])/h,p[0],p[1]);k.imageSmoothingEnabled=true;k.imageSmoothingQuality='medium';k.drawImage(c,0,0,w,h);k.restore();
}
const v22AtlasCategory=o=>o.feature==='drain'?'activities':v36IsGearShop(o)?'shops':/shop|market|mall|salon|bazaar|store|tea|kirana/i.test(o.name)?'shops':/mandir|temple|masjid|ghat|lake|park|ground|garden|school|farm/i.test(o.name)?'activities':'travel';
function v22AtlasAccept(o){if(v13MapMode==='village')return o.b<190;if(v13MapMode==='city')return o.b>=190;return ['all','travel'].includes(v13MapMode)||v22AtlasCategory(o)===v13MapMode}
v13PaintMap=function(){
 const W=innerWidth,H=innerHeight,dpr=Math.min(2,devicePixelRatio||1,Math.sqrt(4500000/Math.max(1,W*H)));
 if(atlas.width!==Math.round(W*dpr)||atlas.height!==Math.round(H*dpr)){atlas.width=Math.round(W*dpr);atlas.height=Math.round(H*dpr)}
 atlas.style.width=W+'px';atlas.style.height=H+'px';
 const k=atlas.getContext('2d'),wide=W/H>1.10,top=Math.round(v13MapTop.getBoundingClientRect().bottom),bottom=H-Math.round(v13Legend.getBoundingClientRect().height);
 const cx=W/2,cy=(top+bottom)/2,fit=Math.max(.08,Math.min((W-40)/(wide?738:524),(bottom-top-18)/(wide?505:728)));
 const view=v25AtlasCamera(W,H,cx,cy,wide,fit,v13MapZoom,v13MapCenter),scale=view.scale;v13MapZoom=view.zoom;
 $('v13MapMinus').disabled=v13MapZoom<=view.lower+1e-6;$('v13MapPlus').disabled=v13MapZoom>=view.upper-1e-6;
 const project=(a,b)=>wide?[cx+(b-v13MapCenter.z)*scale,cy-(a-v13MapCenter.x)*scale]:[cx+(a-v13MapCenter.x)*scale,cy+(b-v13MapCenter.z)*scale];
 v13MapProject={project,scale,cx,cy,wide,lower:view.lower,upper:view.upper};v13MapHits=[];k.setTransform(dpr,0,0,dpr,0,0);const margin=k.createLinearGradient(0,0,W,H);margin.addColorStop(0,'#163f4f');margin.addColorStop(.52,'#113b51');margin.addColorStop(1,'#0b2b43');k.fillStyle=margin;k.fillRect(0,0,W,H);k.lineJoin=k.lineCap='round';
 v22DrawAtlasBase(k,project);
 // Visible grid and grid references use the same world projection as coordinates and markers.
 k.strokeStyle='#e8f5e833';k.fillStyle='#edf7e09c';k.lineWidth=.8;k.font='500 10px system-ui';k.textAlign='left';
 const step=scale>2.6?40:80;
 const gridLabel=(n,base,alpha=false)=>{const i=(n-base)/step;return alpha&&i>=0&&i<26?String.fromCharCode(65+i):String(i+1)};
 for(let a=-440;a<=448;a+=step){const [u,v]=project(a,0);k.beginPath();if(wide){k.moveTo(0,v);k.lineTo(W,v);if(v>top&&v<bottom)k.fillText(gridLabel(a,-440),7,v-5)}else{k.moveTo(u,top);k.lineTo(u,bottom);if(u>0&&u<W)k.fillText(gridLabel(a,-440,true),u+4,top+13)}k.stroke()}
 for(let b=-960;b<=1200;b+=step){const [u,v]=project(0,b);k.beginPath();if(wide){k.moveTo(u,top);k.lineTo(u,bottom);if(u>0&&u<W)k.fillText(gridLabel(b,-960,true),u+4,top+13)}else{k.moveTo(0,v);k.lineTo(W,v);if(v>top&&v<bottom)k.fillText(gridLabel(b,-960),6,v-5)}k.stroke()}
 if(v13MapZoom>1.55)v13MapLive(k,project,scale);
 const used=[],rank=o=>o===v13MapSelected?20:o.feature==='drain'?8:/Home|Clock Tower|Village Gate|Bridge|Mall|School|Panchayat|Mandir|Summit Lake|Farmhouse|Salon|Ghat|Akola Heights/i.test(o.name)?3:v36IsGearShop(o)?2:1;
 const items=v13MapPoi().filter(v22AtlasAccept).sort((a,b)=>rank(b)-rank(a)), clean=o=>o.feature==='drain'?o.name.replace(/^Drain · /,'Drain: '):o.name.split(' · ')[0].replace('अकोला Clock Tower','Clock Tower');
 const box=(l,t,r,b)=>{k.beginPath();k.roundRect(l,t,r-l,b-t,4)};
 for(const o of items){
  const [u,v]=project(...v25DrainMark(o));if(u<7||u>W-10||v<top+15||v>bottom-8)continue;
  const selected=o===v13MapSelected,drain=o.feature==='drain',gear=v36IsGearShop(o),home=/^Home\b/i.test(o.name),tint=selected?'#efc374':drain?'#2bbbd2':home?'#e5b95b':'#6198b2',rad=selected?7:rank(o)>1?6:3;
  if(gear){
   k.beginPath();k.roundRect(u-8,v-10,16,16,4);
   k.fillStyle=selected?'#765424':'#292936';k.fill();k.strokeStyle=selected?'#ffda82':'#edca79';k.lineWidth=selected?1.8:1.15;k.stroke();
   v36DrawGearGlyph(k,u,v-2,1.03);
  }else{
    k.beginPath();if(drain){k.moveTo(u,v-rad);k.lineTo(u+rad,v);k.lineTo(u,v+rad);k.lineTo(u-rad,v);k.closePath()}else if(rad>3){k.arc(u,v-4,rad,Math.PI*.86,Math.PI*2.14);k.lineTo(u,v+6);k.closePath()}else{k.arc(u,v,rad,0,PI*2)}
  k.fillStyle=tint;k.fill();k.strokeStyle='#ecf0e8';k.lineWidth=rad>3?1.15:.65;k.stroke();
  if(rad>3){k.beginPath();k.arc(u,drain?v:v-4,1.65,0,PI*2);k.fillStyle='#f8f4e6';k.fill()}
  }
  let label=clean(o),bounds=null,font=innerWidth<620?10:11;k.font='650 '+font+'px system-ui';
  const w=k.measureText(label).width+11;
  if(rank(o)>1||v13MapZoom>1.85||!['all','village','city','travel'].includes(v13MapMode))for(const [l,t] of (drain?[[u-w*.5,v-30],[u+12,v-12],[u-w-12,v-12],[u-w*.5,v+10],[u+12,v-31],[u-w-12,v-31],[u+12,v+9],[u-w-12,v+9]]:[[u-w*.5,v-29],[u+10,v-12],[u-w-10,v-12],[u-w*.5,v+9]])){
   const b=[l,t,l+w,t+17];
   if(l>4&&l+w<W-50&&t>top+6&&t+17<bottom-4&&!used.some(a=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1])){bounds=b;used.push(b);break}
  }
  if(bounds){box(...bounds);k.fillStyle=selected?'#372f22ef':'#102834ed';k.fill();k.strokeStyle=selected?'#f1bf66':drain?'#50c9dbb0':gear?'#eac477bc':'#bcd2cd62';k.lineWidth=.7;k.stroke();k.fillStyle='#f1eee1';k.textAlign='left';k.fillText(label,bounds[0]+5,bounds[1]+12)}
  v13MapHits.push({o,p:[u,v],label:bounds});
 }
 v13MapWay(k,project);const player=project(x,z);
 if(player[0]>0&&player[0]<W&&player[1]>top+12&&player[1]<bottom-12){v13Arrow(k,player,yaw+(wide?PI/2:0),11);k.textAlign='center';k.font='800 9px system-ui';k.lineWidth=3;k.strokeStyle='#142834';k.strokeText('YOU',player[0],player[1]+22);k.fillStyle='#e2f9ff';k.fillText('YOU',player[0],player[1]+22)}
 const compassX=W-44,compassY=bottom-47;k.save();k.translate(compassX,compassY);k.strokeStyle='#a6c2c8b0';k.fillStyle='#c7d9d7';k.lineWidth=1;k.beginPath();k.arc(0,0,21,0,PI*2);k.stroke();k.rotate(wide?-PI/2:0);
 for(let i=0;i<4;i++){k.beginPath();k.moveTo(0,-17);k.lineTo(3.8,-4);k.lineTo(0,0);k.lineTo(-3.8,-4);k.closePath();k.fillStyle=i===0?'#e8e4c9':'#aecacf80';k.fill();k.rotate(PI/2)}
 k.restore();k.font='700 11px system-ui';k.textAlign='center';k.fillStyle='#f2ecd5';k.fillText('N',compassX+(wide?-30:0),compassY+(wide?4:-27));
};
v13MapCenter={x:-3,z:170}

paintMap=v13PaintMap;
function v13MapPreset(mode){v13MapMode=mode;let mobile=innerWidth<600;v13MapCenter=mode==='village'?{x:-8,z:-15}:mode==='city'?{x:0,z:337}:{x:-3,z:170};v13MapZoom=!['village','city'].includes(mode)?1:mode==='city'?(mobile?1.08:1.12):(mobile?1.15:1.17);v13MapTop.querySelectorAll('[data-map]').forEach(b=>{b.classList.toggle('active',b.dataset.map===mode);b.setAttribute('aria-pressed',String(b.dataset.map===mode))});v13PaintMap();}
function v13MapZoomAt(d,xp=innerWidth/2,yp=innerHeight/2){if(!v13MapProject)return;let {scale,cx,cy}=v13MapProject,dx=v13MapProject.wide?cy-yp:xp-cx,dz=v13MapProject.wide?xp-cx:yp-cy,wx=v13MapCenter.x+dx/scale,wz=v13MapCenter.z+dz/scale,old=v13MapZoom;v13MapZoom=T.MathUtils.clamp(v13MapZoom*d,v13MapProject.lower||.7,v13MapProject.upper||7);let ns=scale*v13MapZoom/old;v13MapCenter.x=wx-dx/ns;v13MapCenter.z=wz-dz/ns;v13PaintMap();}
v13MapTop.querySelectorAll('[data-map]').forEach(b=>{b.setAttribute('aria-pressed',String(b.dataset.map==='all'));b.onclick=()=>v13MapPreset(b.dataset.map)});$('v13MapClose').onclick=toggleMap;$('v13MapPlus').onclick=()=>v13MapZoomAt(1.3);$('v13MapMinus').onclick=()=>v13MapZoomAt(1/1.3);$('v13MapFit').onclick=()=>v13MapPreset('all');$('v13MapHere').onclick=()=>{v13MapCenter={x,z};v13MapZoom=2.5;v13PaintMap()};
$('v13MapDismiss').onclick=()=>{v13MapSelected=null;v13MapCard.hidden=true;v13PaintMap()};$('v13SetPoint').onclick=()=>{if(!v13MapSelected)return;v13Waypoint={x:v13MapSelected.a,z:v13MapSelected.b,name:v13MapSelected.name};v13PaintMap();v13MapCard.hidden=true;message('Waypoint · '+v13Waypoint.name)};$('v13FastTravel').onclick=()=>{if(!v13MapSelected)return;const o=v13MapSelected;if(travel(o)){v13MapCard.hidden=true;}else{$('v13MapPlace').textContent='No safe arrival nearby · choose another place';}};
atlas.onpointerdown=e=>{v13MapDrag={x:e.clientX,y:e.clientY,moved:false};atlas.setPointerCapture(e.pointerId);atlas.style.cursor='grabbing'};
atlas.onpointermove=e=>{if(!v13MapDrag)return;let dx=e.clientX-v13MapDrag.x,dy=e.clientY-v13MapDrag.y;if(Math.abs(dx)+Math.abs(dy)>1){v13MapDrag.moved=true;v13MapCenter.x-=(v13MapProject.wide?-dy:dx)/v13MapProject.scale;v13MapCenter.z-=(v13MapProject.wide?dx:dy)/v13MapProject.scale;v13MapDrag.x=e.clientX;v13MapDrag.y=e.clientY;v13PaintMap()}};
atlas.onpointerup=e=>{let moved=v13MapDrag?.moved;v13MapDrag=null;atlas.style.cursor='grab';if(moved)return;let hit=v13MapHits.find(({label:b})=>b&&e.clientX>b[0]&&e.clientX<b[2]&&e.clientY>b[1]&&e.clientY<b[3])||v13MapHits.filter(h=>Math.hypot(h.p[0]-e.clientX,h.p[1]-e.clientY)<13).sort((a,b)=>Math.hypot(a.p[0]-e.clientX,a.p[1]-e.clientY)-Math.hypot(b.p[0]-e.clientX,b.p[1]-e.clientY))[0];if(!hit){v13MapCard.hidden=true;return}v13MapSelected=hit.o;$('v13MapPlace').textContent=hit.o.name;$('v13MapDistance').textContent=Math.round(Math.hypot(x-hit.o.a,z-hit.o.b))+' m away · '+(hit.o.b>=190?'City':'Village');if(hit.o.feature==='drain'&&hit.o.details){const detail=document.createElement('span');detail.className='v25DrainDetails';detail.textContent=hit.o.details;$('v13MapDistance').append(detail)}v13MapCard.hidden=false;v13PaintMap()};
atlas.onpointercancel=()=>v13MapDrag=null;atlas.onclick=null;atlas.onwheel=e=>{if(mapOpen){e.preventDefault();v13MapZoomAt(e.deltaY<0?1.17:1/1.17,e.clientX,e.clientY)}};
window.addEventListener('resize',()=>{if(mapOpen)v13PaintMap()});
window.addEventListener('keydown',e=>{if(mapOpen&&['Escape','KeyM','KeyL'].includes(e.code)&&(e.code==='Escape'||!e.target.closest?.('input,textarea,[contenteditable]'))){e.preventDefault();e.stopImmediatePropagation();toggleMap()}},true);
radarDraw=function(){let k=rk,W=240,H=240,sc=3.4;k.clearRect(0,0,W,H);k.save();k.beginPath();k.arc(120,120,117,0,PI*2);k.clip();k.fillStyle='#153a49';k.fillRect(0,0,W,H);let px=flight?camera.position.x:x,pz=flight?camera.position.z:z;const project=(a,b)=>[120+(a-px)*sc,120+(b-pz)*sc];v13MapFeatures(k,project,sc,false,true);v13MapLive(k,project,sc,true);
 for(let o of v13MapPoi()){let p=project(...v25DrainMark(o));if(p[0]<0||p[0]>240||p[1]<0||p[1]>240)continue;k.beginPath();k.arc(...p,3,0,2*PI);k.fillStyle=o.feature==='drain'?'#49cbdf':'#ffd17c';k.fill()}
 if(v13Waypoint){let dx=v13Waypoint.x-px,dz=v13Waypoint.z-pz,d=Math.hypot(dx,dz);if(d<5)v13Waypoint=null;else if(d*sc>94){let p=[120+dx/d*93,120+dz/d*93];k.fillStyle='#ff8294';k.beginPath();k.arc(...p,5,0,2*PI);k.fill()}else v13MapWay(k,project);}
 v13Arrow(k,[120,120],yaw,12);k.fillStyle='#f6f5e6';k.font='bold 13px system-ui';k.textAlign='center';k.fillText('N',120,15);k.restore();
};

// Player wardrobe customizer. Only player materials are cloned; NPCs retain their existing materials.
const v13DefaultAvatar={preset:'original',skin:'original',shirt:'#d0d0d0',pants:'#344d69',shoe:'#d9d5c9',hair:'#282423',style:'plain'};
const v13Presets={original:{...v13DefaultAvatar},casual:{skin:'original',shirt:'#456f92',pants:'#30374c',shoe:'#e5e2d9',hair:'#211d1b',style:'plain'},village:{skin:'original',shirt:'#e5d3ad',pants:'#70614b',shoe:'#4a3e36',hair:'#292421',style:'stripe'},sport:{skin:'original',shirt:'#ad4c35',pants:'#252d35',shoe:'#e8e9e5',hair:'#1d1d1b',style:'contrast'},street:{skin:'original',shirt:'#293a38',pants:'#5f635c',shoe:'#a39586',hair:'#2c241e',style:'plain'}};
let v13AvatarConfig={...v13DefaultAvatar};
try{
 const old=JSON.parse(localStorage.getItem('khAvatarV13')||'null');
 if(old&&typeof old==='object'&&!Array.isArray(old)){
  const {accessory:discarded,...outfit}=old;
  v13AvatarConfig={...v13DefaultAvatar,...outfit};
  if(Object.hasOwn(old,'accessory'))localStorage.setItem('khAvatarV13',JSON.stringify(v13AvatarConfig));
 }
}catch{}
const v13SkinPresets=['original','#e2b091','#cc956c','#b4774e','#94603e','#694731','#4e3228'],v13PlayerMaterialCache=new WeakMap(),v13ClothTextures=new Map();
function v13NeutralTexture(t){if(!t?.image?.width)return t;if(v13ClothTextures.has(t))return v13ClothTextures.get(t);try{let c=document.createElement('canvas'),w=Math.min(t.image.width,512),h=Math.min(t.image.height,512);c.width=w;c.height=h;let k=c.getContext('2d');k.drawImage(t.image,0,0,w,h);let d=k.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let g=.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2];g=155+g*.39;d.data[i]=d.data[i+1]=d.data[i+2]=g;}k.putImageData(d,0,0);let nt=new T.CanvasTexture(c);nt.flipY=t.flipY;nt.colorSpace=T.SRGBColorSpace;nt.needsUpdate=true;v13ClothTextures.set(t,nt);return nt}catch(e){return t}}
function v13ApplyAvatar(rig){if(!rig)return;let data=v13PlayerMaterialCache.get(rig);if(!data){data=[];let i=0;rig.model.traverse(o=>{if(!o.isSkinnedMesh)return;let source=khMaterials[i];o.material=o.material.clone();data.push({m:o.material,source,i});i++});v13PlayerMaterialCache.set(rig,data)}
 let C=v13AvatarConfig,original=C.preset==='original';for(let {m,source,i} of data){m.color.copy(source.color);m.map=source.map;
  if(i===0&&C.skin!=='original')m.color.set(C.skin);
  if(!original){if(i>=8&&i<=11){m.color.set(C.pants);m.map=v13NeutralTexture(source.map)}else if(i===12||i===13){m.color.set(i===13&&C.style==='contrast'?'#d6e1e0':C.shirt);m.map=C.style==='stripe'?v13StripeTexture(C.shirt):v13NeutralTexture(source.map);if(C.style==='stripe')m.color.set(0xffffff)}else if(i===14||i===18){m.color.set(C.shoe);m.map=v13NeutralTexture(source.map)}else if(i===19)m.color.set(C.hair);}
  m.needsUpdate=true;
 }
}
const v13PatternTextures=new Map();function v13StripeTexture(c){if(v13PatternTextures.has(c))return v13PatternTextures.get(c);let cn=document.createElement('canvas');cn.width=cn.height=256;let k=cn.getContext('2d');k.fillStyle=c;k.fillRect(0,0,256,256);k.fillStyle='#ffffff38';for(let y=12;y<256;y+=36)k.fillRect(0,y,256,8);let t=new T.CanvasTexture(cn);t.colorSpace=T.SRGBColorSpace;t.flipY=false;v13PatternTextures.set(c,t);return t;}
const v13Nav=$('v7Tabs');const v13AvatarTab=document.createElement('button');v13AvatarTab.dataset.tab='avatar';v13AvatarTab.textContent='Avatar';v13Nav.append(v13AvatarTab);const v13FeatureTab=document.createElement('button');v13FeatureTab.dataset.tab='features';v13FeatureTab.textContent='Features / फीचर्स';v13Nav.append(v13FeatureTab);
const v13AvatarPanel=document.createElement('div');v13AvatarPanel.className='v7panel v13AvatarPanel';v13AvatarPanel.dataset.panel='avatar';v13AvatarPanel.hidden=true;
v13AvatarPanel.innerHTML='<h2>VISHWAJWET · Avatar studio</h2><div class="v13AvatarLayout"><div class="v13Preview"><canvas id="v13AvatarCanvas"></canvas><div><button id="v13TurnLeft" title="Rotate left">↶</button><span>LIVE PREVIEW</span><button id="v13TurnRight" title="Rotate right">↷</button></div></div><div class="v13Wardrobe"><label>Outfit<select id="v13Preset"><option value="original">Original outfit</option><option value="casual">Casual</option><option value="village">Village</option><option value="sport">Sport</option><option value="street">Street</option><option value="custom">Custom</option></select></label><div class="v13Skin"><span>Skin tone</span><div id="v13SkinSwatches"></div></div><label>T-shirt <input type="color" id="v13Shirt"></label><label>Jeans <input type="color" id="v13Pants"></label><label>Shoes <input type="color" id="v13Shoe"></label><label>Hair <input type="color" id="v13Hair"></label><label>Shirt style<select id="v13Style"><option value="plain">Plain</option><option value="stripe">Striped</option><option value="contrast">Contrast collar</option></select></label><div class="v13AvatarButtons"><button id="v13ResetAvatar">Reset</button><button id="v13SaveAvatar">✓ Apply &amp; Save</button></div></div></div><small id="v13AvatarStatus">Changes appear on your player. Clothing uses the existing player model.</small>';
settings.querySelector('.v7setting').insertBefore(v13AvatarPanel,settings.querySelector('footer'));
const v13Guide=[
 ['खेलना और कैमरा',[['W A S D','चलें या वाहन चलाएँ। दिशा कैमरे के अनुसार बदलती है।'],['Shift','दौड़ें।'],['माउस खींचें / Arrow keys','दृश्य और दिशा बदलें।'],['C','पहले व्यक्ति और तीसरे व्यक्ति का कैमरा बदलें। तीसरे व्यक्ति में खिलाड़ी का पूरा शरीर दिखता है।'],['Q','ईगल व्यू खोलें। WASD से उड़ें, Space ऊपर, C नीचे, Shift तेज़; Q से वापस।'],['H','HUD छिपाएँ या वापस दिखाएँ।'],['R','खेल की वर्तमान स्थिति रीसेट करें।']]],
 ['नक्शा और यात्रा',[['M','सटीक विश्व नक्शा खोलें। गाँव, शहर, वास्तविक सड़कें, रेलवे, खिलाड़ी, वाहन और प्रमुख जगहें दिखती हैं।'],['नक्शे पर ड्रैग / स्क्रोल','नक्शा खिसकाएँ और ज़ूम करें। Village / City से क्षेत्र चुनें।'],['स्थान चुनें','Set waypoint से लक्ष्य बनता है; Visit place से वहाँ जाएँ। मिनीमैप पर गुलाबी बिंदु लक्ष्य दिखाता है।'],['गाँव का गेट','मुख्य सड़क पर गाँव से बाहर सीधे पुल पार करें। नया अकोला शहर सड़क से जुड़ा है।']]],
 ['वाहन और ट्रैफिक',[['E','पास खड़ी बाइक, स्कूटी या साइकिल पर बैठें / उतरें।'],['I','पास खड़े या रुके ऑटो, कार अथवा बस को चलाएँ।'],['U','ऑटो / बस / शहर के वाहन में यात्री बनकर बैठें।'],['W / S / A / D','गति बढ़ाएँ, ब्रेक / पीछे जाएँ, मोड़ें। Space वाहन रोकता है।'],['B','हॉर्न या साइकिल की घंटी बजाएँ।'],['बस स्टैंड','बस स्टेशन और मार्ग के स्टॉप पर रुकती है; गाँव में यात्री चढ़ते और उतरते हैं।'],['शहर और रेलवे','शहर की कारें, ऑटो और बस सड़क के मार्ग पर चलती हैं। रेलवे स्टेशन पर ट्रेन रुकती है, फ्लाईओवर से रेल के ऊपर जाएँ।'],['ट्रैक्टर, घोड़ा, नाव','इनके पास स्क्रीन पर दिखने वाला interaction key दबाएँ; अलग वाहन/सवारी उपलब्ध होने पर उसका नियंत्रण लें।'],['सड़क पर NPC','लोग रास्ते से हटने की कोशिश करते हैं; वाहन की टक्कर पर गिरने की प्रतिक्रिया होती है।']]],
 ['गाँव के लोग और जगहें',[['T','पास वाले NPC से बात करें; उसकी स्थानीय प्रतिक्रिया सुनें/देखें।'],['F','स्क्रीन पर दिखने वाले काम से संपर्क करें: दुकानदार, पानी, फसल, मंदिर और अन्य स्थान।'],['बाजार','फल, सब्जी, पान, चाय, किराना, दर्जी और रिपेयर दुकान पर जाएँ; संकेत मिलने पर F दबाएँ।'],['घर','घर के पास F से घंटी दबाएँ; J से उपलब्ध होने पर अंदर/बाहर जाएँ।'],['घर का कुत्ता','गेट पर कोई आए तो भौंकता है, बाहर देखकर वापस जाता है।'],['जानवर','गाँव में कुत्ते, बिल्ली, मुर्गी व दूसरे जानवर अपने व्यवहार में घूमते हैं। आप केवल अपने खिलाड़ी को नियंत्रित करते हैं।'],['खेती और पहाड़','Gawarguru Farms, नदी घाट, पहाड़ी मंदिर और झील तक सड़क से जाएँ।']]],
 ['संगीत और मोबाइल',[['K','सलून के पास रेडियो खोलें। पास आते ही बाहरी MP3 अपने आप बजती है।'],['O','अपना इन-गेम मोबाइल खोलें। Play दबाने से earphones पर संगीत चलता है।'],['Space / ← / →','Music panel खुला हो तो Play/Pause या पिछला/अगला track।'],['Playlist / Volume / Seek','गाना चुनें, आवाज कम/ज्यादा करें, समय बदलें। Track markers अनुमानित हैं।'],['सलून के पास जाएँ','Earphones बंद होते हैं, वही गाना सलून के speaker पर जारी रहता है। व्यक्तिगत mode चालू हो तो बाहर फिर earphones से चलता है।'],['V','पूरे गेम का sound चालू/बंद करें; यदि MP3 नहीं मिली तो Choose MP3 से file चुनें।']]],
 ['मौसम और समय',[['N / घड़ी','सुबह, दोपहर, शाम और रात का समय बदलें।'],['Y','बारिश चालू या बंद करें; बारिश में सड़कें गीली और NPC छाते/आश्रय का उपयोग करते हैं।'],['Settings → Game','Automatic clock, automatic weather, बारिश तथा गीली सड़क के विकल्प बदलें।'],['रात','गली, पहाड़ और शहर में लैंप जलते हैं; वाहनों के head और tail lights दिखाई देते हैं।']]],
 ['वाहन और फोटो',[['E / U','रुके वाहन के पास E से ड्राइवर, U से सवारी बनें। मोबाइल में सीट चुनें।'],['E · Get out','गाड़ी रुकी हो तो उतरें। रास्ता बंद हो तो दूसरी जगह रुकें।'],['Shift','आगे चलाते समय मोटर वाहन की गति बढ़ाएँ।'],['📷 · Photo Mode','फ़ोन के पास कैमरा दबाएँ; फोटो मोड में माउस व्हील से ज़ूम करें।']]],
 ['सेटिंग और अवतार',[['Esc / ⚙','गेम का pause और settings menu खोलें; Esc से खेल में लौटें।'],['Graphics','Quality और first/third-person camera समायोजित करें।'],['Controls','माउस की sensitivity और स्क्रीन पर controls बदलें।'],['Avatar','खिलाड़ी का skin tone, shirt, jeans, shoes, hair color और style चुनें। लाइव preview घुमाएँ और Apply & Save करें।'],['Audio','गेम की आवाज चालू या बंद करें।'],['Features / फीचर्स','इस हिंदी सूची से किसी भी उपलब्ध सुविधा को समझें।']]]
];
v13Guide.push(['अकोला शहर V16',[['बस','गाँव की लाल बस नए पुल से अकोला बस डेपो तक जाती है।'],['E / U','शहर में कार, SUV, वैन, पिकअप और ट्रक चलते हैं। E से ड्राइव या बाहर निकलें, U से यात्री बनें।'],['ट्रैफिक','लाल और पीली बत्ती पर AI वाहन रुकते हैं; हरी बत्ती पर चलते हैं। पैदल यात्री होने पर हॉर्न देते हैं।'],['Shift+M','अकोला Clock Tower, दोनों मॉल, बस डेपो और दूसरे शहर के स्थान नक्शे पर देखें।']]]);
const v13FeaturePanel=document.createElement('div');v13FeaturePanel.className='v7panel v13FeaturePanel';v13FeaturePanel.dataset.panel='features';v13FeaturePanel.hidden=true;v13FeaturePanel.innerHTML='<h2>सभी फीचर्स और कैसे खेलें</h2><label class="v13Search">फीचर खोजें<input id="v13FeatureSearch" type="search" placeholder="जैसे: बस, मोबाइल, नक्शा"></label><div id="v13Guide"></div>';settings.querySelector('.v7setting').insertBefore(v13FeaturePanel,settings.querySelector('footer'));
v13Guide.push(['नया अकोला और संगीत',[['M','नक्शे में जगह का नाम चुनें। Visit place से वहाँ जाएँ या Set waypoint से निशान रखें। बड़े स्क्रीन पर उत्तर बाईं ओर है।'],['तीन पुल','गाँव के स्टैंड से सीधे मुख्य पुल पर जाएँ या बाएँ और दाएँ मुड़कर नदी के किनारे वाले रास्ते लें।'],['O','YouTube चुनें, वीडियो का लिंक डालें और Add & play दबाएँ। इंटरनेट चाहिए। फोन बंद करने पर वीडियो रुकता है। MP3 से पुराने गानों पर लौटें।']]]);function v13RenderGuide(query=''){let list=$('v13Guide');list.replaceChildren();for(let [title,rows] of v13Guide){let filtered=rows.filter(r=>(title+' '+r.join(' ')).toLowerCase().includes(query.toLowerCase()));if(!filtered.length)continue;let group=document.createElement('details');group.open=!!query||title===v13Guide[0][0];let sum=document.createElement('summary');sum.textContent=title+'  ·  '+filtered.length;group.append(sum);for(let [key,desc] of filtered){let a=document.createElement('div');a.className='v13GuideRow';let b=document.createElement('b');b.textContent=key;let p=document.createElement('p');p.textContent=desc;a.append(b,p);group.append(a)}list.append(group)}if(!list.children.length)list.textContent='कोई फीचर नहीं मिला।'}
$('v13FeatureSearch').oninput=e=>v13RenderGuide(e.target.value);v13RenderGuide();
let v13PreviewScene,v13PreviewRenderer,v13PreviewCam,v13PreviewRig,v13PreviewYaw=0,v13AvatarRAF=0;
function v13Preview(){if(v13PreviewRenderer)return;try{v13PreviewScene=new T.Scene();v13PreviewScene.background=new T.Color(0x1c292f);let hemi=new T.HemisphereLight(0xe7f1ff,0x8c725a,2.0);v13PreviewScene.add(hemi);let sun=new T.DirectionalLight(0xffecd3,2.5);sun.position.set(3,5,4);v13PreviewScene.add(sun);v13PreviewCam=new T.PerspectiveCamera(38,1,.04,20);v13PreviewCam.position.set(0,1.03,3.5);v13PreviewCam.lookAt(0,.94,0);v13PreviewRenderer=new T.WebGLRenderer({canvas:$('v13AvatarCanvas'),antialias:true,alpha:false});v13PreviewRenderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio));v13PreviewRenderer.outputColorSpace=T.SRGBColorSpace;v13PreviewRig=makeAvatar(v13PreviewScene,true);v13PreviewRig.r.visible=true;v13ApplyAvatar(v13PreviewRig);v13PreviewRig.r.rotation.y=v13PreviewYaw;let pl=mesh(v13PreviewScene,new T.CylinderGeometry(.55,.62,.09,32),v13Mat(0x43595c),0,-.065,0);v13PreviewTick()}catch(e){$('v13AvatarStatus').textContent='Preview unavailable; avatar changes still apply to the player.'}}
function v13PreviewTick(){if(!settings.open||v13AvatarPanel.hidden){v13AvatarRAF=0;return}let el=$('v13AvatarCanvas'),w=Math.max(120,el.clientWidth),h=Math.max(230,el.clientHeight);if(el.width!==Math.round(w*v13PreviewRenderer.getPixelRatio())||el.height!==Math.round(h*v13PreviewRenderer.getPixelRatio())){v13PreviewRenderer.setSize(w,h,false);v13PreviewCam.aspect=w/h;v13PreviewCam.updateProjectionMatrix()}v13PreviewRig.r.rotation.y=v13PreviewYaw;setAvatarAction(v13PreviewRig,'Idle',.055);v13PreviewRenderer.render(v13PreviewScene,v13PreviewCam);v13AvatarRAF=requestAnimationFrame(v13PreviewTick)}
function v13SyncAvatar(){let c=v13AvatarConfig;$('v13Preset').value=c.preset;for(let [id,key] of [['v13Shirt','shirt'],['v13Pants','pants'],['v13Shoe','shoe'],['v13Hair','hair'],['v13Style','style']])$(id).value=c[key];$('v13SkinSwatches').querySelectorAll('button').forEach(b=>b.classList.toggle('active',b.dataset.skin===c.skin));}
function v13ApplyAll(){v13ApplyAvatar(avatar);v13ApplyAvatar(indoorAvatar);v13ApplyAvatar(v13PreviewRig);v13SyncAvatar();$('v13AvatarStatus').textContent='Preview updated. Apply & Save to retain your look.'}
for(let [i,col] of v13SkinPresets.entries()){let b=document.createElement('button');b.dataset.skin=col;b.style.background=col==='original'?'#a47a5b':col;b.title=col==='original'?'Original skin':('Skin tone '+i);b.setAttribute('aria-label',b.title);b.onclick=()=>{v13AvatarConfig.skin=col;v13ApplyAll()};$('v13SkinSwatches').append(b)}
$('v13Preset').onchange=e=>{let p=e.target.value;if(p!=='custom'){let skin=v13AvatarConfig.skin;v13AvatarConfig={...v13Presets[p],preset:p,skin:p==='original'?'original':skin}}else v13AvatarConfig.preset=p;v13ApplyAll()};
for(let [id,key] of [['v13Shirt','shirt'],['v13Pants','pants'],['v13Shoe','shoe'],['v13Hair','hair'],['v13Style','style']])$(id).oninput=e=>{v13AvatarConfig[key]=e.target.value;v13AvatarConfig.preset='custom';v13ApplyAll()};
$('v13ResetAvatar').onclick=()=>{v13AvatarConfig={...v13DefaultAvatar};v13ApplyAll()};$('v13SaveAvatar').onclick=()=>{v13ApplyAll();try{localStorage.setItem('khAvatarV13',JSON.stringify(v13AvatarConfig));$('v13AvatarStatus').textContent='✓ Avatar saved on this browser.'}catch(e){$('v13AvatarStatus').textContent='Avatar applied for this session.'}};
$('v13TurnLeft').onclick=()=>v13PreviewYaw+=PI/4;$('v13TurnRight').onclick=()=>v13PreviewYaw-=PI/4;
let v13PreviewDrag=null;$('v13AvatarCanvas').onpointerdown=e=>{v13PreviewDrag=e.clientX;e.target.setPointerCapture(e.pointerId)};$('v13AvatarCanvas').onpointermove=e=>{if(v13PreviewDrag!==null){v13PreviewYaw+=(e.clientX-v13PreviewDrag)*.012;v13PreviewDrag=e.clientX}};$('v13AvatarCanvas').onpointerup=$('v13AvatarCanvas').onpointercancel=()=>v13PreviewDrag=null;
settings.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{settings.querySelectorAll('[data-tab]').forEach(t=>t.classList.toggle('active',t===b));settings.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==b.dataset.tab);if(b.dataset.tab==='avatar'){v13Preview();if(v13PreviewRenderer&&!v13AvatarRAF)v13PreviewTick();v13SyncAvatar()}});
v13SyncAvatar();v13ApplyAvatar(avatar);

window.v13Test={
  state(){return {cityBuildings:v13City.buildings,roads:v13City.roads.length,lamps:v13City.lamps.length,traffic:v13City.traffic.map(o=>({kind:o.kind,x:o.f.u,z:o.f.v,visible:o.model.visible})),train:{x:v13TrainState.u,z:v13TrainState.v,wait:v13TrainState.wait},clearGate:[[0,138],[0,143],[0,155],[0,170],[0,189],[0,200],[0,215]].map(p=>[...p,clearAt(...p,.25,null)]),flyover:[320,330,343,350,365,386].map(z=>[z,ridgeHeight(0,z),clearAt(0,z,.23,null)]),avatar:{...v13AvatarConfig},map:mapOpen,stops:stops.length,guide:v13Guide.reduce((a,[_,r])=>a+r.length,0)}},
  step(n=10){for(let i=0;i<n;i++){life+=.1;v13Update(.1)}return this.state()},
  at(u,v,a=0){review.pose(u,v,a,0);v13Update(.016);review.draw(performance.now()+16);return {x,z,clear:clearAt(x,z,.22,null),camera:camera.position.toArray()}},
  map(mode='all'){if(!mapOpen)toggleMap();v13MapPreset(mode);return {mode:v13MapMode,hits:v13MapHits.length,scale:v13MapProject.scale,center:v13MapCenter}},
  walkGate(){review.pose(0,138,PI,0);keys={KeyW:true,ShiftLeft:true};for(let i=0;i<110;i++)walk(.1);keys={};playerCamera(.1);return {x,z,passed:z>190};},
  testDrive(){let o=v13City.traffic.at(-1);review.pose(o.f.u+1.8,o.f.v,0,0);v15Drive(o,false);keys.KeyW=true;for(let i=0;i<15;i++){walk(.1);v13Update(.1);playerCamera(.1)}keys={};return {before:'parked',vehicle:controlled?.name,x,z,visible:avatar.r.visible,cam:camera.position.toArray()}},
  exit(){if(controlled)land();return {x,z,controlled:!!controlled}},
  avatarState(){return {config:v13AvatarConfig,cloned:v13PlayerMaterialCache.get(avatar)?.length,colors:v13PlayerMaterialCache.get(avatar)?.map(x=>x.m.color.getHexString()),preview:!!v13PreviewRig}},
};
window.v14Test={
 state(){return {assets:!!v14Assets,stats:v14Assets?.stats,npcs:v14People.length,unique:new Set(v14People.map(p=>p.v14Npc)).size,roles:[...new Set(v14People.map(p=>p.v14Role))],taxis:v13City.traffic.filter(o=>o.kind==='taxi').map(o=>({i:o.taxiIndex,u:o.f.u,v:o.f.v,driver:!!o.rig,passenger:!!o.passenger,model:o.model.children.length})),busRoute:{length:busLife.route.length,stops:busLife.data.stops,furthest:Math.max(...busLife.route.map(p=>p[1])),model:!!busLife.model.userData.v14Bus},signals:v14Junctions.length,billboards:v14Signs.length,clocks:v14ClockHands.length,horns:v14PedHorns,pedStops:v14PedStops}},
 signal(){let j=v14Junctions.find(j=>j.x===0&&j.z===265),f={u:-2,v:254,heading:0};return {ns:[0,11,15].map(t=>v14SignalPhase(j,'NS',t-j.phase)),ew:[0,11,15].map(t=>v14SignalPhase(j,'EW',t-j.phase)),hold:[0,11,15].map(t=>v14SignalHold(f,'bus',t-j.phase))}},
 busCity(){let idx=busLife.data.stops.at(-1)[0];busLife.i=idx;[busLife.u,busLife.v]=busLife.route[idx];busLife.heading=-PI/2;busLife.wait=10.8;busLife.speed=0;busLife.stop=busLife.data.stops.at(-1)[1];busLife.model.position.set(busLife.u,.02,busLife.v);busLife.model.rotation.y=busLife.heading;return [busLife.u,busLife.v,busLife.stop]},
 npcAt(i){let p=v14People[i];review.pose(p.root.position.x+2,p.root.position.z+3,0,0);updateFullNPCs(.1);return {id:p.v14Npc,role:p.v14Role,mesh:!!khNPCs.get(p)?.v14NPC};},
 taxiAt(i){let o=v13City.traffic.filter(o=>o.kind==='taxi')[i];review.pose(o.f.u+4,o.f.v,0,0);v14TrafficTick(.1);return {x:o.f.u,z:o.f.v,driver:!!o.rig,passenger:!!o.passenger}},
 view(pos,target){camera.position.set(...pos);camera.lookAt(...target);camera.updateMatrixWorld(true);v13CityRoot.visible=true;renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);return {pos:camera.position.toArray()}},
 routeTest(){let begin=2424,idx=busLife.data.stops.at(-1)[0];busLife.i=begin;[busLife.u,busLife.v]=busLife.route[begin];busLife.heading=PI/2;busLife.wait=0;let visited=false,signalStops=0;for(let i=0;i<2800;i++){life+=.15;v13Update(.15);let old=busLife.i;busLife.testStep(.15);if(old===busLife.i&&v14SignalHold(busLife,'bus'))signalStops++;if(busLife.i===idx&&busLife.wait>0){visited=true;break}}return {visited,signalStops,position:[busLife.u,busLife.v],stop:busLife.stop,progress:busLife.i,wait:busLife.wait}},
 pedTest(){let p=v14People[0],f={u:0,v:230,heading:0,manual:false,wait:0};let prev=p.root.position.clone();p.root.position.set(0,0,233.2);let blocked=v14PedHold(f,'taxi');p.root.position.copy(prev);return {blocked,horns:v14PedHorns,pedStops:v14PedStops};},
 snap(u,v,a=0){return v13Test.at(u,v,a)},
};
window.v16QA=()=>links16.map(p=>p.filter(([a,b])=>!clearAt(a,b,.34,null)).slice(0,6));window.v15Test={
 state(){return {assetStats:v15Assets.stats,buildingCount:v15Buildings.length,detailedCount:v15Buildings.filter(o=>o.detailed).length,buildingModels:[...new Set(v15Buildings.map(o=>o.key))],buildingSources:[...new Set(v15Buildings.map(o=>o.source))],malls:v15Buildings.filter(o=>o.key.startsWith('mall')).map(o=>[o.key,o.x,o.z,o.w,o.d]),roadMeshes:v15RoadMeshes.length,bridge:v15BridgeRoot.userData.v15Source,vehicles:v15VehicleSet.map(o=>({id:o.data.id,name:o.data.name,x:o.f.u,z:o.f.v,length:o.data.size[2],speed:o.f.speed,wheels:o.wheels.length,driver:!!o.rig,distance:o.distance,parked:o.parked})),signals:v14Junctions.length,cityNPCs:v14People.length,busStops:busLife.data.stops.length};},
 move(n=300){for(let i=0;i<n;i++){life+=.10;v13Update(.1)}return this.state().vehicles},
 locate(i){let o=v15VehicleSet[i];review.pose(o.f.u+3,o.f.v+3,0,0);v15TickVehicle(o,.03,true);return [o.f.u,o.f.v,o.f.heading,!!o.rig]},
 view(pos,target){v13CityRoot.visible=true;camera.position.set(...pos);camera.lookAt(...target);camera.updateMatrixWorld(true);renderer.setRenderTarget(frame);renderer.render(street,camera);renderer.setRenderTarget(null);renderer.render(screen,ortho);return {pos:pos}},
 snap(u,v,a=0){return v13Test.at(u,v,a)},
 bridgePass(){return Array.from({length:41},(_,i)=>{let z=129+i*2;return [z,clearAt(0,z,.25,null),ridgeHeight(0,z)]})},
 checkSignals(){return v14Test.signal()},
 diagnostic(){let f=busLife,sx=Math.sin(f.heading),sz=Math.cos(f.heading);return {coords:[f.u,f.v,f.heading],at:life,signal:v14SignalHold(f,'bus'),ped:v14PedHold(f,'bus'),queue:v14Queue(f,'bus'),player:v11BlockCheck(f),truck:[v7Truck.u,v7Truck.v],cars:v15VehicleSet.map(o=>[o.index,o.f.u,o.f.v,o.f.heading,o.f.speed,o.parked,Math.cos(o.f.heading-f.heading),(o.f.u-f.u)*sx+(o.f.v-f.v)*sz,Math.abs((o.f.u-f.u)*sz-(o.f.v-f.v)*sx)]).filter(a=>Math.hypot(a[1]-f.u,a[2]-f.v)<20),nearP:v14People.map(p=>[p.root.position.x,p.root.position.z]).filter(p=>Math.hypot(p[0]-f.u,p[1]-f.v)<12)}},

 drive(i,passenger=false){const o=v15VehicleSet[i];review.pose(o.f.u+3,o.f.v,0,0);v15Drive(o,passenger);playerCamera(.1);return {name:controlled?.name,seat:controlled?.vehicle?.v15Seat,model:controlled?.vehicle?.model?.userData?.v15Vehicle}},
 exit(){if(controlled)land();return !!controlled},
};
const phoneStyle16=document.createElement('style');phoneStyle16.textContent=`
#v12MusicPanel.yt16{width:min(418px,calc(100vw - 18px));overflow-y:auto}
#v12MusicPanel.yt16>:not(.v12top):not(.v12app):not(#yt16){display:none!important}
#v12MusicPanel.radio #switch16{display:none}
#v12MusicPanel #switch16{color:#fff;background:#a83437;margin-left:auto;margin-right:7px;padding:7px 10px}
#yt16 input,#yt16 select{box-sizing:border-box;display:block;margin:8px 0;width:100%;padding:10px;background:#203745;color:white;border:1px solid #63808b;border-radius:9px}
#yt16 iframe{display:block;width:100%;height:210px;border:none;background:black;margin:10px 0}
#yt16 a{color:#ffd888}#yt16 p{line-height:1.5;color:#c9dce3}
`;document.head.append(phoneStyle16)
$('v12Close').insertAdjacentHTML('beforebegin','<button id="switch16">YouTube</button>')
v12Panel.insertAdjacentHTML('beforeend','<div id="yt16" hidden><form id="add16"><input autocomplete="off" type="url" id="url16" placeholder="Paste a YouTube video link" required><button>＋ Add &amp; play</button></form><select id="list16" aria-label="Saved YouTube videos"></select><div id="screen16"></div><button id="play16">Play</button> <button id="del16">Remove</button> <a id="web16" target="_blank" rel="noopener noreferrer" hidden>Open YouTube ↗</a><p id="note16" role="status"></p></div>')
let ids16=[]
try{ids16=JSON.parse(localStorage.getItem('khYT16')||'[]').filter(t=>typeof t==='string'&&/^[\w-]{11}$/.test(t))}catch{}
function refresh16(){let list=$('list16');list.replaceChildren();ids16.forEach((id,i)=>list.add(new Option('Video '+(i+1)+'  ·  '+id,id)));for(let k of ['list16','play16','del16'])$(k).hidden=!ids16.length;try{localStorage.setItem('khYT16',JSON.stringify(ids16))}catch{}}
window.kh21AudioChanged=muted=>{if($('v7Sound'))$('v7Sound').textContent=muted?'Unmute sound':'Mute sound';v12ApplyAudio();if(muted&&window.yt16active){end16();$('note16').textContent='Game muted. Unmute and press Play to restart the video.';}};
function end16(){window.yt16active=false;$('screen16').replaceChildren();$('web16').hidden=true}
window.endYT16=()=>{end16();v12Panel.classList.remove('yt16');$('yt16').hidden=true;$('switch16').textContent='YouTube'}
$('switch16').onclick=()=>{if(!$('yt16').hidden){window.endYT16();v12ApplyAudio(true);return}v12Panel.classList.add('yt16');$('yt16').hidden=false;$('switch16').textContent='MP3';refresh16();$('note16').textContent='Paste a video URL or select a saved video. Closing the phone stops YouTube.'}
function play16(){
 if(villageSounds.muted){$('note16').textContent='Turn game sound on before playing a video.';return;}let id=$('list16').value;if(!ids16.includes(id))return;end16();window.yt16active=true;v12Audio.pause()
 let f=document.createElement('iframe');f.title='YouTube player';f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.referrerPolicy='strict-origin-when-cross-origin';f.src='https://www.youtube.com/embed/'+id+'?playsinline=1&autoplay=1&rel=0';$('screen16').append(f);$('web16').href='https://www.youtube.com/watch?v='+id;$('web16').hidden=false
 $('note16').textContent=location.protocol==='file:'?'For embedded playback launch with Start-Game.cmd or use Open YouTube.':'Tap ▶ if needed. If playback is restricted, use Open YouTube.'
}
$('add16').onsubmit=e=>{e.preventDefault();let u;try{u=new URL($('url16').value.trim())}catch{}let id='',host=u?.hostname.replace(/^(www\.|m\.|music\.)/,'');if(host==='youtu.be')id=u.pathname.split('/')[1];else if(host==='youtube.com')id=u.pathname==='/watch'?u.searchParams.get('v'):u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]
 if(!id||!/^[\w-]{11}$/.test(id)||!/^https?:$/.test(u.protocol)){$('note16').textContent='Enter a valid YouTube video link.';return}
 ids16=[id,...ids16.filter(t=>t!==id)];refresh16();$('url16').value='';play16()}
$('play16').onclick=play16;$('list16').onchange=play16;$('del16').onclick=()=>{end16();ids16=ids16.filter(t=>t!==$('list16').value);refresh16();$('note16').textContent='Removed from phone.'}
window.addEventListener('keydown',e=>{if(e.target.id==='url16'&&e.key!=='Escape')e.stopImmediatePropagation()},true)

