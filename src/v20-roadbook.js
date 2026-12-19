(() => {
 const $=id=>document.getElementById(id);
 const tip=[
  ['ON FOOT','WASD to move · Drag to look · Shift to run.'],
  ['TAKE A RIDE','E to drive or exit · U to ride as a passenger.'],
  ['FIND YOUR WAY','Press Shift+M to open the map and pin a destination.'],
  ['STOP AT THE TEMPLE','When the prayer prompt appears, press P to start or stop.'],
  ['MAKE IT YOURS','Press Esc for camera, lighting, weather and sound.'],
 ];
 let i=0,timer;
 const stop=()=>{clearInterval(timer);timer=null;};
 function paintTip(){const a=$('kh20TipLabel'),b=$('kh20TipText'),c=$('kh20Count');if(!a||!b||!c){stop();return;}a.textContent=tip[i][0];b.textContent=tip[i][1];c.textContent=String(i+1).padStart(2,'0')+' / 05';}
 function shift(by){i=(i+by+tip.length)%tip.length;paintTip();}
 $('kh20NextTip')?.addEventListener('click',()=>{stop();shift(1);});
 $('kh20PrevTip')?.addEventListener('click',()=>{stop();shift(-1);});
 let worldFiles=0;
 function worldProgress(e){
  const url=e.target?.getAttribute?.('src');
  if(e.target?.tagName!=='SCRIPT'||!url?.startsWith('assets/models/')||window.v20Stages?.length||$('loader')?.dataset.state==='error')return;
  if(e.type==='load')worldFiles++;
  if($('step'))$('step').textContent='Downloading world assets';
  if($('v11Hint'))$('v11Hint').textContent=worldFiles+' world files loaded. First loads can take longer.';
 }
 document.addEventListener('load',worldProgress,true);document.addEventListener('error',worldProgress,true);
 document.addEventListener('DOMContentLoaded',()=>{document.removeEventListener('load',worldProgress,true);document.removeEventListener('error',worldProgress,true);},{once:true});
 const lowRequested=['recovery','mobile-safe'].includes(new URLSearchParams(location.search).get('graphics'))||(!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)&&new URLSearchParams(location.search).get('graphics')==='low');
 const phone=()=>window.kh47Stream?.mobile||/Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
 const retryLabel=()=>lowRequested?'Reload Khakata':phone()?'Try Mobile Safe mode':'Try Low Graphics';
 const retry=()=>{if(lowRequested||window.kh24BootError==='NO_WEBGL2'){location.reload();return;}const next=new URL(location.href);next.searchParams.set('graphics',phone()?'mobile-safe':'low');location.replace(next.href);};
 $('kh20Reload')?.addEventListener('click',retry);
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>shift(1),5600);
 window.kh24ShowError=message=>{
  stop();window.kh49Boot?.mark('loader-error',message);
  const l=$('loader');if(!l){if(document.querySelector('.kh20RuntimeError'))return;const a=document.createElement('div');a.className='kh20RuntimeError';a.setAttribute('role','alert');const s=document.createElement('span');s.textContent=message;const b=document.createElement('button');b.textContent=retryLabel;b.onclick=retry;a.append(s,b);document.body.append(a);return;}
  const msg=$('step'),hint=$('v11Hint');l.dataset.state='error';msg.textContent='Unable to load game: '+message;
  hint.textContent='Open in your system browser and close other heavy tabs. WebGL 2 is required.';
  $('kh20Reload').textContent=window.kh24BootError==='NO_WEBGL2'?'Reload game':retryLabel();$('kh20Reload').hidden=false;
 };
 const icons={
  eagle:'<path fill="currentColor" stroke="none" d="M1 5c3 2 6 3 9 5l1-3 2-1 2 2-1 1 0 1c3-2 6-3 9-5l-1 4-3 3-4 2 2 4-5-2-5 2 2-4-4-2-3-3Z"/>',
  settings:'<path d="M10 3h4l.6 2.3 1.6.9 2.3-.7 2 3.4-1.7 1.6v2l1.7 1.6-2 3.4-2.3-.7-1.6.9L14 21h-4l-.6-2.3-1.6-.9-2.3.7-2-3.4 1.7-1.6v-2L3.5 8.9l2-3.4 2.3.7 1.6-.9Z"/><circle cx="12" cy="12" r="3"/>',
  phone:'<rect x="6" y="2.5" width="12" height="19" rx="2.6"/><path d="M10 5.5h4m-4 13h4"/>',
  speaker:'<path fill="currentColor" stroke="none" d="M2 8.5h4l6-4.5v16l-6-4.5H2Z"/><path d="M15 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13"/>',
  mute:'<path fill="currentColor" stroke="none" d="M2 8.5h4l6-4.5v16l-6-4.5H2Z"/><path d="m16 9 5 6m0-6-5 6"/>'
 };
 window.kh21Icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
 window.kh21Time=mins=>{
  const t=((Math.floor(mins)%1440)+1440)%1440,h=Math.floor(t/60);
  return (h%12||12)+':'+String(t%60).padStart(2,'0')+' '+(h<12?'AM':'PM');
 };
 const label={visual:['GRAPHICS & CAMERA','◎'],game:['WORLD & WEATHER','◈'],controls:['CONTROLS','⌘'],audio:['AUDIO','♫'],avatar:['AVATAR','◇'],features:['FIELD GUIDE','▤']};
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);x.className=cls;if(txt)x.textContent=txt;return x;};
 window.kh20InstallMenu=(menu,ui)=>{
  const root=menu.querySelector('.v7setting'),nav=$('v7Tabs'),resume=$('khClose');
  if(!root||!nav||!resume||root.classList.contains('kh20Desk'))return;
  const panels=[...root.querySelectorAll('[data-panel]')];
  if(window.kh49Boot?.mobile){
   const diagnostics=el('button','kh49MenuDebug','Startup diagnostics');diagnostics.type='button';
   diagnostics.addEventListener('click',()=>window.kh49Boot.showReport());
   panels.find(p=>p.dataset.panel==='controls')?.append(diagnostics);
  }
  menu.classList.add('kh22AtlasMenu');root.classList.add('kh20Desk','kh22Desk');menu.setAttribute('aria-labelledby','kh20MenuTitle');
  const hero=el('aside','kh20MenuHero');
  const mast=el('div','kh20MenuMast','MAHARASHTRA  /  MH 30');
  const h=el('h2','kh20MenuTitle','KHAKATA');h.id='kh20MenuTitle';
  const sub=el('div','kh20MenuSubtitle','The Road to Akola');
  const hours=el('div','kh20MenuTime','VILLAGE TIME');hours.id='kh20MenuTime';
  const stamp=el('div','kh20MenuStamp','V50 / HIGH GRAPHICS');
  const profile=el('div','kh26PauseProfile');profile.append(el('span','','PLAYER'));
  const pname=el('strong','',window.kh26GetPlayerName?.()||'VISHWAJWET');pname.dataset.kh26PlayerName='';profile.append(pname);
  resume.replaceChildren(el('span','kh20PlayIcon','▶'),el('span','kh20ResumeLabel','Resume game'),el('kbd','kh20Shortcut','ESC'));
  const map=el('button','kh21Map','Map');map.type='button';map.addEventListener('click',()=>$('v7Map').click());
  hero.append(mast,h,sub,profile,resume,map,nav,hours,stamp);
  const body=el('section','kh20MenuBody');
  const top=el('div','kh20MenuTop'),masthead=el('div','kh22Heading');
  masthead.append(el('span','kh22Kicker','MH 30 / FIELD TERMINAL'),el('h2','kh20Micro','Pause menu'));
  top.append(masthead,el('span','kh20PauseChip','Ⅱ  PAUSED'));
  const deck=el('div','kh20MenuDeck');deck.append(...panels);
  nav.classList.add('kh20MenuNav');
  for(const tab of nav.querySelectorAll('[data-tab]')){
    const info=label[tab.dataset.tab];if(!info)continue;
    const icon=el('span','kh20TabIcon',info[1]);icon.setAttribute('aria-hidden','true');
    tab.replaceChildren(icon,el('span','kh20TabName',info[0]));
    tab.setAttribute('aria-pressed',String(tab.classList.contains('active')));
    tab.addEventListener('click',()=>{for(const b of nav.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b===tab));});
  }
  const visual=deck.querySelector('[data-panel=visual]'),ctrl=deck.querySelector('[data-panel=controls]');
  const segments=[];
  function buttonsFor(id,title){
   const select=deck.querySelector('#'+id),label=select.parentElement,row=el('div','kh21OptionRow');
   label.before(row);label.hidden=true;
   const name=el('span','kh21OptionName',title),group=el('div','kh21Options');group.setAttribute('role','group');group.setAttribute('aria-label',title);row.append(name,group);
   const buttons=[...select.options].map(opt=>{
    const b=el('button','kh21Choice',opt.textContent);b.type='button';
    b.addEventListener('click',()=>{if(select.disabled||select.value===opt.value)return;select.value=opt.value;select.dispatchEvent(new Event('input',{bubbles:true}));select.dispatchEvent(new Event('change',{bubbles:true}));});
    group.appendChild(b);return [b,opt];
   });
   segments.push(()=>{for(const [b,opt] of buttons){if(b.textContent!==opt.textContent)b.textContent=opt.textContent;b.disabled=select.disabled||opt.disabled;b.setAttribute('aria-pressed',String(select.value===opt.value));}});
  }
  buttonsFor('v7Quality','Preset quality');buttonsFor('khCamera','Camera view');buttonsFor('v7Shoulder','Shoulder view');buttonsFor('kh40WalkCamera','Third-person movement camera');
  buttonsFor('v7Look','Look sensitivity');buttonsFor('v13Preset','Outfit');buttonsFor('v13Style','Shirt style');
  function groupFor(input,title,extra=''){
   const label=input.closest('label'),row=el('div','kh21OptionRow '+extra),group=el('div','kh21Options');
   label.before(row);label.hidden=true;group.setAttribute('role','group');group.setAttribute('aria-label',title);
   row.append(el('span','kh21OptionName',title),group);return group;
  }
  for(const [id,title,extra] of [['v7AutoTime','Automatic clock',''],['v7AutoRain','Automatic weather',''],['kh24VillageDrains','Village drains (trial)',''],['v7Pad','Touch controls','kh22TouchSetting']]){
   const input=deck.querySelector('#'+id),group=groupFor(input,title,extra);
   for(const on of [true,false]){
    const b=el('button','kh21Choice',on?'On':'Off');b.type='button';group.append(b);
    b.addEventListener('click',()=>{if(input.checked!==on){input.checked=on;input.dispatchEvent(new Event('change',{bubbles:true}));}});
    segments.push(()=>b.setAttribute('aria-pressed',String(input.checked===on)));
   }
  }
  const palette=['#141924','#253c4a','#465338','#704638','#b74537','#ce8e4e','#d7c3a0','#e7e4db'];
  for(const [id,title] of [['v13Shirt','T-shirt'],['v13Pants','Jeans'],['v13Shoe','Shoes'],['v13Hair','Hair']]){
   const input=deck.querySelector('#'+id),group=groupFor(input,title,'kh22ColorRow');
   const paint=v=>{input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));};
   const swatches=palette.map(color=>{
    const button=el('button','kh21Choice kh22Swatch');button.type='button';button.title=color;button.setAttribute('aria-label',color);
    button.style.setProperty('--swatch',color);button.addEventListener('click',()=>paint(color));group.append(button);return [button,color];
   });
   const hex=el('input','kh22Hex');hex.type='text';hex.size=7;hex.maxLength=7;hex.spellcheck=false;hex.setAttribute('aria-label',title+' custom hex color');group.append(hex);
   hex.addEventListener('change',()=>{if(/^#[0-9a-f]{6}$/i.test(hex.value))paint(hex.value);else hex.value=input.value;});
   segments.push(()=>{hex.value=input.value;for(const [b,c] of swatches)b.setAttribute('aria-pressed',String(c===input.value));});
  }
  for(const b of deck.querySelectorAll('.v13AvatarButtons button,#v13SkinSwatches button'))b.addEventListener('click',()=>menu.kh21Sync?.());

  const full=deck.querySelector('#v7Full'),disp=el('div','kh21OptionRow'),dispOptions=el('div','kh21Options');
  dispOptions.setAttribute('role','group');dispOptions.setAttribute('aria-label','Display mode');
  for(const [title,want] of [['Windowed',false],['Fullscreen',true]]){
   const b=el('button','kh21Choice',title);b.type='button';dispOptions.append(b);
   b.addEventListener('click',()=>{if(!!document.fullscreenElement!==want)full.click();});
   segments.push(()=>b.setAttribute('aria-pressed',String(!!document.fullscreenElement===want)));
  }
  disp.append(el('span','kh21OptionName','Display mode'),dispOptions);full.before(disp);full.hidden=true;
  const activeQuality=el('div','kh21OptionRow'),qualityStatus=el('output','kh50ActiveProfile');qualityStatus.id='kh50ActiveProfile';activeQuality.append(el('span','kh21OptionName','Active graphics'),qualityStatus);visual.append(activeQuality);
  segments.push(()=>{qualityStatus.textContent=window.kh24Graphics?.profile||'Starting…';});
  const size=el('div','kh21OptionRow');const display=el('output','kh21Stats');size.append(el('span','kh21OptionName','Render resolution'),display);visual.append(size);
  segments.push(()=>{const [w,h]=ui.renderSize();display.textContent=w+' × '+h;});
  menu.kh21Sync=()=>{for(const f of segments)f();};window.addEventListener('resize',()=>{if(menu.open)requestAnimationFrame(menu.kh21Sync)});document.addEventListener('fullscreenchange',menu.kh21Sync);
  for(const [key,label] of [['O','Mobile phone'],['V','Toggle sound'],['0','Eagle overview'],['ESC','Pause or resume']]){
   const row=el('span','');row.append(el('kbd','',key),document.createTextNode(' '+label));ctrl.querySelector('.v7controls').append(row);
  }
  menu.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled):not(.kh21Choice)'))ui.cue('tap');});
  menu.addEventListener('change',()=>{ui.cue('select');menu.kh21Sync();});
  dispOptions.addEventListener('click',e=>{if(e.target.closest('button[aria-pressed=false]'))ui.cue('select');});
  const avail=q=>[...q].filter(b=>!b.disabled&&b.getClientRects().length>0);
  const navButtons=()=>avail(hero.querySelectorAll('button'));
  const panelControls=()=>avail(deck.querySelectorAll('[data-panel]:not([hidden]) :is(button,summary,input:not([type=hidden]) )'));
  const focus=b=>{if(!b)return false;b.focus({preventScroll:true});if(deck.contains(b))b.scrollIntoView({block:'nearest',inline:'nearest'});return true;};
  const current=b=>{if(focus(b)&&b.dataset.tab&&!b.classList.contains('active')){b.click();deck.scrollTop=0;}};
  // The game capture listener forwards these keys before it consumes gameplay input.
  menu.kh22Key=e=>{
   const key=e.key;if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(key)||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return false;
   const active=document.activeElement;if(active?.matches('input:not([type=checkbox]),textarea'))return false;
   const inPane=deck.contains(active),buttons=navButtons(),tabs=buttons.filter(b=>b.dataset.tab);
   const tab=tabs.find(b=>b.classList.contains('active'))??tabs[0];
   const controls=panelControls(),start=controls.find(b=>b.getAttribute('aria-pressed')==='true')??controls[0];
   if(!inPane){
    if(key==='ArrowRight'){focus(start);return true;}
    const i=buttons.indexOf(active);
    if(key==='ArrowUp'||key==='ArrowDown'){const step=key==='ArrowUp'?-1:1;current(buttons[(Math.max(0,i)+buttons.length+step)%buttons.length]);}
    return true;
   }
   const logical=b=>b.closest('.kh21OptionRow,.v13Skin,.v13AvatarButtons,.v7row')??b;
   const row=logical(active),rows=[...new Set(controls.map(logical))],peers=controls.filter(b=>logical(b)===row);
   if(key==='ArrowUp'||key==='ArrowDown'){
    const i=rows.indexOf(row),next=rows[i+(key==='ArrowUp'?-1:1)];
    const candidates=controls.filter(b=>logical(b)===next);focus(candidates.find(b=>b.getAttribute('aria-pressed')==='true')??candidates[0]);return true;
   }
   const next=peers[peers.indexOf(active)+(key==='ArrowLeft'?-1:1)];
   if(next){focus(next);if(next.classList.contains('kh21Choice'))next.click();}
   else if(key==='ArrowLeft')focus(tab);
   return true;
  };
  const foot=el('footer','kh20MenuFooter');
  for(const [key,words] of [['↑ ↓','Navigate'],['← →','Adjust'],['ENTER','Select'],['ESC','Resume']]){
   const b=el('span','kh22KeyHelp');b.append(el('kbd','',key),document.createTextNode(words));foot.append(b);
  }
  body.append(top,deck,foot);root.replaceChildren(hero,body);
 };
 window.kh20MenuOpen=(menu,mins,raining)=>{
  const el=$('kh20MenuTime');if(el&&Number.isFinite(mins)){el.textContent=window.kh21Time(mins)+' VILLAGE TIME · '+(raining?'RAIN':'CLEAR');}
  menu.kh21Sync?.();$('khClose')?.focus({preventScroll:true});
 };
})();
