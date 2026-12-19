// Mobile input placement is stored separately from character and world saves.
(() => {
 if(!window.KHMobile?.isMobile())return;
 const $=id=>document.getElementById(id), rotate=matchMedia('(orientation:portrait)');
 const presets={
  move:['Move',11,79,1],look:['Look',91,82,1],run:['Run / boost',20,56,1],
  brake:['Jump / brake',73,81,1],fire:['Punch / use',91,49,1],aim:['Block / aim',81,49,1],
  interact:['Interact / vehicle seat',71,48,1],loot:['Pick up',62,48,1],reload:['Reload',81,66,1],
  wheel:['Emotes',28,73,0],talk:['Talk',30,52,0],shoulder:['Switch shoulder',70,23,0],
  center:['Center camera',80,24,0],gear:['Next item',60,75,0],camera:['Camera view',63,26,0],
  passenger:['Passenger',61,39,0],drive:['Drive',71,35,0],ride:['Ride',71,35,0],
  horn:['Horn',81,51,1],boost:['Fly faster',21,57,1],up:['Fly up',91,49,1],down:['Fly down',81,49,1]
 };
 const storageKey='kh48MobileLayout-1';
 const bounds=(x,a,b)=>Math.max(a,Math.min(b,x));
 const number=(x,f,a,b)=>typeof x==='number'&&Number.isFinite(x)?bounds(x,a,b):f;
 function normalize(input={}){
  const out={};
  for(const [id,[,x,y,shown]] of Object.entries(presets)){
   const v=input?.[id];
   out[id]={x:number(v?.x,x,0,100),y:number(v?.y,y,0,100),shown:typeof v?.shown==='boolean'?v.shown:!!shown,scale:number(v?.scale,100,80,145),opacity:number(v?.opacity,90,45,100)};
  }
  return out;
 }
 let raw=null;
 try{if(new URLSearchParams(location.search).get('test')!=='1')raw=JSON.parse(localStorage.getItem(storageKey)||'null');}catch{}
 let layout=normalize(raw);
 const portrait=()=>{
  // Embedded WebKit can update viewport geometry before its orientation media query.
  return innerWidth>0&&innerHeight>0?innerHeight>=innerWidth:rotate.matches;
 };
 document.body.classList.add('kh48Mobile');
 const gate=document.createElement('dialog');
 gate.id='kh48Rotate';gate.hidden=true;gate.setAttribute('aria-label','Play KHAKATA in landscape');
 gate.innerHTML='<div class="kh48TurnArt" aria-hidden="true"><svg viewBox="0 0 72 72" fill="none"><rect x="22" y="15" width="29" height="43" rx="6"/><path d="M15 28a23 23 0 0 1 21-17M10 20l4 9 8-4M58 44a23 23 0 0 1-21 17M62 52l-4-9-8 4"/></svg></div><small>KHAKATA · MOBILE</small><h2>Turn your phone sideways</h2><p>Game controls appear automatically in landscape. If the screen does not rotate, turn off Portrait Orientation Lock.</p><button type="button" hidden>Enter landscape</button>';
 document.body.append(gate);
 gate.addEventListener('cancel',e=>e.preventDefault());
 const enter=gate.querySelector('button');
 enter.hidden=typeof screen.orientation?.lock!=='function';
 enter.addEventListener('click',async()=>{
  try{
   if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
   await screen.orientation.lock('landscape');
  }catch{/* iPhone and embedded browsers can require physical rotation. */}
 });
 function orientation(){
  if(new URLSearchParams(location.search).get('debug')==='1')return;
  const isPortrait=portrait();gate.hidden=!isPortrait;
  if(isPortrait&&!gate.open&&gate.showModal)gate.showModal();
  if(!isPortrait&&gate.open)gate.close();
  document.body.classList.toggle('kh48Portrait',isPortrait);
  const editor=$('kh48Layout');if(editor)editor.inert=isPortrait;
 }
 if(rotate.addEventListener)rotate.addEventListener('change',orientation);else rotate.addListener(orientation);
 window.addEventListener('resize',orientation,{passive:true});orientation();
 if(portrait())try{screen.orientation?.lock?.('landscape')?.catch(()=>{});}catch{}

 function position(node,v){
  node.style.setProperty('--kh48-x',v.x+'%');node.style.setProperty('--kh48-y',v.y+'%');
  node.style.setProperty('--kh48-scale',String(v.scale/100));node.style.setProperty('--kh48-alpha',String(v.opacity/100));
 }
 function mount(root){
  const nodes={move:root.querySelector('.kh22Move'),look:root.querySelector('.kh22Look')};
  for(const el of root.querySelectorAll('[data-action],[data-extra]'))nodes[el.dataset.action||el.dataset.extra]=el;
  const panel=document.querySelector('#khSettings [data-panel=controls]'),settings=$('khSettings');
  if(!panel||!settings)return;
  let draft,selected='move',mode='foot';
  const modes={foot:['move','look','run','brake','fire','aim','interact','loot','reload','wheel','talk','shoulder','center','gear','camera','drive','ride','passenger'],ride:['move','look','run','brake','interact','horn','camera'],flight:['move','look','boost','up','down']};
  function apply(){
   for(const [id,node] of Object.entries(nodes))if(node&&layout[id]){
    node.dataset.kh48Control=id;node.classList.toggle('kh48Off',!layout[id].shown);position(node,layout[id]);
   }
  }
  apply();
  const button=document.createElement('button');button.type='button';button.id='kh48Customize';button.textContent='Customize mobile controls';
  const group=document.createElement('div');group.className='kh48SettingsRow';
  const copy=document.createElement('span');copy.textContent='Mobile layout';group.append(copy,button);panel.prepend(group);
  const editor=document.createElement('section');editor.id='kh48Layout';editor.hidden=true;editor.setAttribute('aria-labelledby','kh48LayoutTitle');
  editor.innerHTML='<header><div><small>KHAKATA · TOUCH HUD</small><h2 id="kh48LayoutTitle">Customize controls</h2></div><button type="button" data-do="cancel">Cancel</button><button type="button" data-do="save">Save</button></header><div class="kh48EditorBody"><div class="kh48Preview" aria-label="Drag buttons in the layout preview"><div class="kh48PreviewLegend">Drag buttons to move them</div><div class="kh48PreviewDock" aria-hidden="true">GEAR · HP</div></div><aside class="kh48EditorTools"><label for="kh48Mode">Preview</label><select id="kh48Mode"><option value="foot">On foot</option><option value="ride">Driving</option><option value="flight">Eagle view</option></select><label for="kh48Control">Control</label><select id="kh48Control"></select><label class="kh48Switch"><input type="checkbox" id="kh48Visible">Show in game</label><label for="kh48Size">Size</label><input id="kh48Size" type="range" min="80" max="145" step="5"><label for="kh48Opacity">Opacity</label><input id="kh48Opacity" type="range" min="45" max="100" step="5"><button type="button" data-do="reset">Reset layout</button><p>Vehicle, item and flying buttons appear only when relevant.</p><p id="kh48Notice" role="status"></p></aside></div>';
  settings.append(editor);
  const stage=editor.querySelector('.kh48Preview'),select=$('kh48Control'),view=$('kh48Mode'),shown=$('kh48Visible'),size=$('kh48Size'),opacity=$('kh48Opacity'),notice=$('kh48Notice'),chips={};
  function syncSelected(){select.value=selected;shown.checked=draft[selected].shown;size.value=draft[selected].scale;opacity.value=draft[selected].opacity;}
  function preview(){
   for(const [id,chip] of Object.entries(chips)){
    const v=draft[id];
    chip.hidden=!v.shown||!modes[mode].includes(id);chip.setAttribute('aria-pressed',String(id===selected));position(chip,v);
   }
   for(const o of select.options)o.hidden=!modes[mode].includes(o.value);
   view.value=mode;syncSelected();
  }
  for(const [id,[label]] of Object.entries(presets)){
   if(!nodes[id])continue;
   const o=document.createElement('option');o.value=id;o.textContent=label;select.append(o);
   const chip=document.createElement('button');chip.type='button';chip.className='kh48Chip';chip.dataset.control=id;chip.textContent=label;
   chip.setAttribute('aria-label','Position '+label);chips[id]=chip;stage.append(chip);
   let drag=null;
   chip.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0)return;
    e.preventDefault();e.stopPropagation();selected=id;preview();
    const rect=chip.getBoundingClientRect();
    drag={id:e.pointerId,dx:e.clientX-(rect.left+rect.width/2),dy:e.clientY-(rect.top+rect.height/2)};
    chip.setPointerCapture(e.pointerId);
   });
   chip.addEventListener('pointermove',e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const r=stage.getBoundingClientRect(),c=chip.getBoundingClientRect();
    const x=100*(e.clientX-r.left-drag.dx)/r.width,y=100*(e.clientY-r.top-drag.dy)/r.height;
    draft[id].x=bounds(x,50*c.width/r.width,100-50*c.width/r.width);
    draft[id].y=bounds(y,50*c.height/r.height,100-50*c.height/r.height);
    position(chip,draft[id]);
   });
   for(const name of ['pointerup','pointercancel','lostpointercapture'])chip.addEventListener(name,e=>{if(drag?.id===e.pointerId)drag=null;});
   chip.addEventListener('click',()=>{selected=id;preview();});
   chip.addEventListener('keydown',e=>{
    const n={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
    if(!n)return;e.preventDefault();e.stopPropagation();selected=id;
    draft[id].x=bounds(draft[id].x+n[0],0,100);draft[id].y=bounds(draft[id].y+n[1],0,100);preview();
   });
  }
  function close(){editor.hidden=true;settings.classList.remove('kh48Editing');button.focus({preventScroll:true});}
  button.addEventListener('click',()=>{
   draft=normalize(layout);selected='move';mode='foot';editor.hidden=false;notice.textContent='';settings.classList.add('kh48Editing');orientation();preview();select.focus({preventScroll:true});
  });
  settings.addEventListener('close',()=>{editor.hidden=true;settings.classList.remove('kh48Editing');});
  select.addEventListener('change',()=>{selected=select.value;preview();});
  view.addEventListener('change',()=>{mode=view.value;if(!modes[mode].includes(selected))selected='move';preview();});
  shown.addEventListener('change',()=>{draft[selected].shown=shown.checked;preview();});
  size.addEventListener('input',()=>{draft[selected].scale=+size.value;preview();});
  opacity.addEventListener('input',()=>{draft[selected].opacity=+opacity.value;preview();});
  editor.querySelector('[data-do=cancel]').addEventListener('click',close);
  editor.querySelector('[data-do=reset]').addEventListener('click',()=>{draft=normalize();selected='move';mode='foot';notice.textContent='Defaults restored in preview. Save to apply.';preview();});
  editor.querySelector('[data-do=save]').addEventListener('click',()=>{
   layout=normalize(draft);apply();
   try{
    if(new URLSearchParams(location.search).get('test')!=='1')localStorage.setItem(storageKey,JSON.stringify(layout));
    notice.textContent='';
   }catch{group.title='Layout is active for this tab. Browser storage is unavailable.';}
   close();
  });
 }
 window.KHMobileLayout={portrait,mount};
})();
