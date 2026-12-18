(() => {
 const $=id=>document.getElementById(id);
 const tip=[
  ['ON FOOT','WASD to move · Drag to look · Shift to run.'],
  ['TAKE A RIDE','E to ride or exit. Use I near a drivable vehicle.'],
  ['FIND YOUR WAY','Press M to open the map and pin a destination.'],
  ['STOP AT THE TEMPLE','When the prayer prompt appears, press P to start or stop.'],
  ['MAKE IT YOURS','Press Esc for camera, lighting, weather and sound.'],
 ];
 let i=0,timer;
 const stop=()=>{clearInterval(timer);timer=null;};
 function paintTip(){const a=$('kh20TipLabel'),b=$('kh20TipText'),c=$('kh20Count');if(!a||!b||!c){stop();return;}a.textContent=tip[i][0];b.textContent=tip[i][1];c.textContent=String(i+1).padStart(2,'0')+' / 05';}
 function shift(by){i=(i+by+tip.length)%tip.length;paintTip();}
 $('kh20NextTip')?.addEventListener('click',()=>{stop();shift(1);});
 $('kh20PrevTip')?.addEventListener('click',()=>{stop();shift(-1);});
 $('kh20Reload')?.addEventListener('click',()=>location.reload());
 if(!matchMedia('(prefers-reduced-motion: reduce)').matches)timer=setInterval(()=>shift(1),5600);
 window.kh24ShowError=message=>{
  stop();
  const l=$('loader');if(!l){const a=document.createElement('div');a.className='kh20RuntimeError';a.setAttribute('role','alert');const s=document.createElement('span');s.textContent=message;const b=document.createElement('button');b.textContent='Reload Khakata';b.onclick=()=>location.reload();a.append(s,b);document.body.append(a);return;}
  const msg=$('step'),hint=$('v11Hint');l.dataset.state='error';msg.textContent='Unable to load game: '+message;
  hint.textContent='Reload to try again. On desktop, check that hardware acceleration is enabled.';
  $('kh20Reload').hidden=false;
 };
 const icons={
  eagle:'<path d="M2 5c2.3 1.2 5.7 4.3 8.3 5.1l.5-2.3 2.5-1.6 1.4 2-1.4.8.5 1.2c2.6-.8 6-3.9 8.2-5.2l-1.6 5.2-3.9 2.9-2.8 1.2.5 3.2L12 19l-2.3-1.7.5-3.2-2.7-1.2-3.9-2.9L2 5Z"/>',
  settings:'<path d="m10 3-.6 2.2-1.8.8-2.1-1-2.4 2.4 1 2.1-.8 1.8-2.1.7v3.3l2.1.6.8 1.9-1 2 2.4 2.4 2.1-1 1.8.8.6 2.2h3.4l.6-2.2 1.8-.8 2.1 1 2.4-2.4-1-2 .8-1.9 2.1-.6v-3.3l-2.1-.7-.8-1.8 1-2.1L18 5l-2.1 1-1.8-.8-.6-2.2Z" transform="translate(1 0) scale(.93)"/><circle cx="11.9" cy="11.8" r="3.1"/>',
  phone:'<rect x="6.2" y="2.6" width="11.6" height="18.8" rx="2.6"/><path d="M10 5.4h4m-3 12.9h2"/>',
  speaker:'<path d="M3 9h4l5-4.3v14.6L7 15H3Z"/><path d="M15.2 8.7a4.6 4.6 0 0 1 0 6.6m2.7-9a8 8 0 0 1 0 11.4"/>',
  mute:'<path d="M3 9h4l5-4.3v14.6L7 15H3Z"/><path d="m16 9 5 6m0-6-5 6"/>'
 };
 window.kh21Icon=name=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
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
  root.classList.add('kh20Desk','kh21Neon');menu.setAttribute('aria-labelledby','kh20MenuTitle');
  const hero=el('aside','kh20MenuHero');
  const mast=el('div','kh20MenuMast','MAHARASHTRA  /  MH 30');
  const h=el('h2','kh20MenuTitle','KHAKATA');h.id='kh20MenuTitle';
  const sub=el('div','kh20MenuSubtitle','The Road to Akola');
  const hours=el('div','kh20MenuTime','VILLAGE TIME');hours.id='kh20MenuTime';
  const stamp=el('div','kh20MenuStamp','V21 / EAGLE HUD');
  resume.replaceChildren(el('span','kh20PlayIcon','▶'),el('span','kh20ResumeLabel','Resume game'),el('kbd','kh20Shortcut','ESC'));
  const map=el('button','kh21Map','Map');map.type='button';map.addEventListener('click',()=>$('v7Map').click());
  hero.append(mast,h,sub,resume,map,nav,hours,stamp);
  const body=el('section','kh20MenuBody');
  const top=el('div','kh20MenuTop');top.append(el('span','kh20Micro','PAUSE MENU'),el('span','kh20PauseChip','Ⅱ  PAUSED'));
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
    b.addEventListener('click',()=>{if(select.disabled||select.value===opt.value)return;select.value=opt.value;select.dispatchEvent(new Event('change',{bubbles:true}));});
    group.appendChild(b);return [b,opt];
   });
   segments.push(()=>{for(const [b,opt] of buttons){b.textContent=opt.textContent;b.disabled=select.disabled;b.setAttribute('aria-pressed',String(select.value===opt.value));}});
  }
  buttonsFor('v7Quality','Preset quality');buttonsFor('khCamera','Camera view');
  const full=deck.querySelector('#v7Full'),disp=el('div','kh21OptionRow'),dispOptions=el('div','kh21Options');
  dispOptions.setAttribute('role','group');dispOptions.setAttribute('aria-label','Display mode');
  for(const [title,want] of [['Windowed',false],['Fullscreen',true]]){
   const b=el('button','kh21Choice',title);b.type='button';dispOptions.append(b);
   b.addEventListener('click',()=>{if(!!document.fullscreenElement!==want)full.click();});
   segments.push(()=>b.setAttribute('aria-pressed',String(!!document.fullscreenElement===want)));
  }
  disp.append(el('span','kh21OptionName','Display mode'),dispOptions);full.before(disp);full.hidden=true;
  const size=el('div','kh21OptionRow');const display=el('output','kh21Stats');size.append(el('span','kh21OptionName','Render resolution'),display);visual.append(size);
  segments.push(()=>{const [w,h]=ui.renderSize();display.textContent=w+' × '+h;});
  menu.kh21Sync=()=>{for(const f of segments)f();};window.addEventListener('resize',()=>{if(menu.open)requestAnimationFrame(menu.kh21Sync)});document.addEventListener('fullscreenchange',menu.kh21Sync);
  for(const [key,label] of [['O','Mobile phone'],['V','Toggle sound'],['0','Eagle overview'],['ESC','Pause or resume']]){
   const row=el('span','');row.append(el('kbd','',key),document.createTextNode(' '+label));ctrl.querySelector('.v7controls').append(row);
  }
  menu.addEventListener('click',e=>{if(e.target.closest('button:not(:disabled):not(.kh21Choice)'))ui.cue('tap');});
  menu.addEventListener('change',()=>{ui.cue('select');menu.kh21Sync();});
  dispOptions.addEventListener('click',e=>{if(e.target.closest('button[aria-pressed=false]'))ui.cue('select');});
  menu.addEventListener('keydown',e=>{
   const group=e.target.closest?.('.kh21Options,#v7Tabs');
   if(!group)return;
   const nav=group===menu.querySelector('#v7Tabs'),prev=nav?'ArrowUp':'ArrowLeft',next=nav?'ArrowDown':'ArrowRight';
   if(e.key!==prev&&e.key!==next)return;
   e.preventDefault();const options=[...group.querySelectorAll('button:not(:disabled)')],i=options.indexOf(e.target);
   const button=options[(i+options.length+(e.key===prev?-1:1))%options.length];
   if(button){button.focus();if(nav)button.click();}
  });
  const foot=el('footer','kh20MenuFooter','ENTER Select  ·  ESC Back  ·  ↑ ↓ Menu  ·  ← → Adjust');
  body.append(top,deck,foot);root.replaceChildren(hero,body);
 };
 window.kh20MenuOpen=(menu,mins,raining)=>{
  const el=$('kh20MenuTime');if(el&&Number.isFinite(mins)){el.textContent=window.kh21Time(mins)+' VILLAGE TIME · '+(raining?'RAIN':'CLEAR');}
  menu.kh21Sync?.();$('khClose')?.focus({preventScroll:true});
 };
})();
