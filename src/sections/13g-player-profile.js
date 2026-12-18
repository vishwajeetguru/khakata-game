// V26 player identity. The asset key stays stable; only the player-facing name changes.
const kh26DefaultName='VISHWAJWET',kh26ProfileKey='kh26PlayerName';
function kh26CleanName(value){
 return Array.from(String(value??'').normalize('NFC').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/gu,' ').trim()).slice(0,24).join('').trim();
}
let kh26Name=kh26DefaultName;
try{const saved=kh26CleanName(localStorage.getItem(kh26ProfileKey));if(/^(veer|[व]ीर)$/iu.test(saved)){localStorage.removeItem(kh26ProfileKey);}else if(saved){kh26Name=saved;}}catch{}
window.kh26GetPlayerName=()=>kh26Name;
const kh26AvatarHeading=v13AvatarPanel.querySelector('h2');
const kh26NameRow=document.createElement('div');kh26NameRow.className='kh21OptionRow kh26NameRow';
const kh26NameLabel=document.createElement('label');kh26NameLabel.setAttribute('for','kh26PlayerName');kh26NameLabel.className='kh21OptionName';kh26NameLabel.textContent='Player name';
const kh26NameGroup=document.createElement('div');kh26NameGroup.className='kh21Options';
const kh26NameInput=document.createElement('input');kh26NameInput.id='kh26PlayerName';kh26NameInput.type='text';kh26NameInput.maxLength=48;kh26NameInput.autocomplete='off';kh26NameInput.spellcheck=false;kh26NameInput.setAttribute('aria-describedby','kh26NameStatus');
const kh26NameSave=document.createElement('button');kh26NameSave.className='kh21Choice';kh26NameSave.type='button';kh26NameSave.textContent='Save name';
const kh26NameReset=document.createElement('button');kh26NameReset.className='kh21Choice';kh26NameReset.type='button';kh26NameReset.textContent='Default';
const kh26NameStatus=document.createElement('small');kh26NameStatus.id='kh26NameStatus';kh26NameStatus.setAttribute('role','status');kh26NameStatus.textContent='Saved on this browser. Up to 24 characters.';
kh26NameGroup.append(kh26NameInput,kh26NameSave,kh26NameReset);kh26NameRow.append(kh26NameLabel,kh26NameGroup,kh26NameStatus);kh26AvatarHeading.after(kh26NameRow);
function kh26SyncName(){
 kh26AvatarHeading.textContent=kh26Name+' · Avatar studio';
 kh26NameInput.value=kh26Name;
 document.querySelectorAll('[data-kh26-player-name]').forEach(n=>n.textContent=kh26Name);
}
function kh26SaveName(raw){
 kh26Name=kh26CleanName(raw)||kh26DefaultName;
 let saved=false;
 try{if(kh26Name===kh26DefaultName)localStorage.removeItem(kh26ProfileKey);else localStorage.setItem(kh26ProfileKey,kh26Name);saved=true;}catch{}
 kh26SyncName();
 kh26NameStatus.textContent=saved?'Name saved on this browser.':'Name changed for this session.';
 window.dispatchEvent(new CustomEvent('kh26playername',{detail:{name:kh26Name}}));
}
kh26NameSave.onclick=()=>kh26SaveName(kh26NameInput.value);
kh26NameReset.onclick=()=>kh26SaveName(kh26DefaultName);
window.addEventListener('keydown',e=>{if(e.target===kh26NameInput&&e.key==='Enter'){e.preventDefault();e.stopPropagation();kh26NameSave.click();}},true);
v13RenderGuide();
kh26SyncName();

// The practice rail is deliberately the only vaultable collider; homes, walls,
// people and vehicle collision remain intact during the entire arc.
const kh26PracticeVault=(()=>{
 const farm=expansion.farmhouse?.position?.isVector3?expansion.farmhouse.position:null;
 const seed=[farm?.x??163,farm?.z??-32];let selected=null;
 for(const r of [7,9,12,15,18]){for(const a of [0,Math.PI/2,Math.PI,Math.PI*1.5,Math.PI*.25,Math.PI*1.25]){
  const x=seed[0]+Math.sin(a)*r,z=seed[1]+Math.cos(a)*r;
  if(roadNear(x,z,1.2)||![[-.95,-1.4],[.95,-1.4],[-.95,1.4],[.95,1.4],[0,0],[0,1.8],[0,-1.8]].every(([u,v])=>clearAt(x+u,z+v,.40,null)))continue;
  if(Math.abs(ridgeHeight(x,z+1.6)-ridgeHeight(x,z-1.6))>.21)continue;
  selected={x,z};break;
 }if(selected)break;}
 if(!selected)return null;
 const {x,z}=selected,h=ridgeHeight(x,z),g=group(street,x,h,z);
 g.name='Farmhouse vault practice';
 for(const p of [-.82,.82]){box(g,0x6a432a,p,.31,0,.105,.62,.15);box(g,0xc39254,p,.59,0,.15,.08,.18);}
 box(g,0xa77a48,0,.43,0,1.69,.145,.115);
 const collider=[x,z,.91,.095];collider.kh27CameraBand=[h,h+.65];blocks.push(collider);
 destination('Vault Practice · Farmhouse',x,z+1.95,0,-.16);
 return {x,z,collider};
})();
function kh26VaultClear(px,pz,rail){
 const saved=rail.collider[0];rail.collider[0]=Infinity;
 try{return clearAt(px,pz,.24,null)&&!folk.some(n=>!n.mintReplacement&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.49)&&!mintPeople.some(n=>n.route&&Math.hypot(px-n.root.position.x,pz-n.root.position.z)<.50);}
 finally{rail.collider[0]=saved;}
}
window.kh26TryVault=()=>{
 const rail=kh26PracticeVault;if(!rail)return null;
 const distance=z-rail.z,side=Math.sign(distance);
 if(Math.abs(x-rail.x)>.59||Math.abs(distance)<.32||Math.abs(distance)>1.24||Math.cos(yaw)*side<.78)return null;
 const end=[x,rail.z-side*1.07],start=[x,z],clear=(px,pz)=>kh26VaultClear(px,pz,rail);
 const top=rail.collider.kh27CameraBand?.[1],rise=top-kh28WalkGround(x,z),landing=kh28WalkGround(...end)-kh28WalkGround(...start);
 if(!Number.isFinite(rise+landing)||kh29RiseKind(rise)!=='vault'||Math.abs(landing)>.32)return null;
 if(![.16,.32,.48,.64,.8,1].every(t=>clear(x,z+(end[1]-z)*t)))return null;
 return {start,end,clear};
};
