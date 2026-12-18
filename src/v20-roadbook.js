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
 window.kh20LoadStage=p=>{
  const loader=$('loader'), route=$('kh20Route'), dot=$('kh20Dot');
  if(!loader||!route||!dot)return;
  loader.style.setProperty('--prog',p+'%');
  const pos=route.getPointAtLength(route.getTotalLength()*Math.min(1,p/100));
  dot.setAttribute('transform','translate('+pos.x+' '+pos.y+')');
  for(const [id,threshold] of [['kh20Ghat',42],['kh20Akola',84]])$(id)?.classList.toggle('reached',p>=threshold);
 };
 window.kh24ShowError=message=>{
  stop();
  const l=$('loader');if(!l){const a=document.createElement('div');a.className='kh20RuntimeError';a.setAttribute('role','alert');const s=document.createElement('span');s.textContent=message;const b=document.createElement('button');b.textContent='Reload Khakata';b.onclick=()=>location.reload();a.append(s,b);document.body.append(a);return;}
  const msg=$('step'),hint=$('v11Hint');l.dataset.state='error';msg.textContent='Unable to load game: '+message;
  hint.textContent='Reload to try again. On desktop, check that hardware acceleration is enabled.';
  $('kh20Reload').hidden=false;
 };
 const label={visual:['GRAPHICS & CAMERA','◎'],game:['WORLD & WEATHER','◈'],controls:['CONTROLS','⌘'],audio:['AUDIO','♫'],avatar:['AVATAR','◇'],features:['FIELD GUIDE','▤']};
 const el=(tag,cls,txt)=>{const x=document.createElement(tag);x.className=cls;if(txt)x.textContent=txt;return x;};
 window.kh20InstallMenu=menu=>{
  const root=menu.querySelector('.v7setting'),nav=$('v7Tabs'),resume=$('khClose');
  if(!root||!nav||!resume||root.classList.contains('kh20Desk'))return;
  const panels=[...root.querySelectorAll('[data-panel]')];
  root.classList.add('kh20Desk');menu.setAttribute('aria-labelledby','kh20MenuTitle');
  const hero=el('aside','kh20MenuHero');
  const mast=el('div','kh20MenuMast','MAHARASHTRA  /  MH 30');
  const h=el('h2','kh20MenuTitle','KHAKATA');h.id='kh20MenuTitle';
  const sub=el('div','kh20MenuSubtitle','खाकटा  ·  THE ROAD TO AKOLA');
  const hours=el('div','kh20MenuTime','VILLAGE TIME');hours.id='kh20MenuTime';
  const stamp=el('div','kh20MenuStamp','V20 / ROADBOOK');
  resume.replaceChildren(el('span','kh20PlayIcon','▶'),el('span','kh20ResumeLabel','Resume game'),el('kbd','kh20Shortcut','ESC'));
  hero.append(mast,h,sub,hours,resume,stamp);
  const body=el('section','kh20MenuBody');
  const top=el('div','kh20MenuTop');top.append(el('span','kh20Micro','FIELD MENU'),el('span','kh20PauseChip','Ⅱ  PAUSED'));
  const deck=el('div','kh20MenuDeck');deck.append(...panels);
  nav.classList.add('kh20MenuNav');
  for(const tab of nav.querySelectorAll('[data-tab]')){
    const info=label[tab.dataset.tab];if(!info)continue;
    const icon=el('span','kh20TabIcon',info[1]);icon.setAttribute('aria-hidden','true');
    tab.replaceChildren(icon,el('span','kh20TabName',info[0]));
    tab.setAttribute('aria-pressed',String(tab.classList.contains('active')));
    tab.addEventListener('click',()=>{for(const b of nav.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b===tab));});
  }
  const foot=el('footer','kh20MenuFooter','01  KHĀKATA   ───   02  GHAT   ───   03  AKOLA');
  body.append(top,nav,deck,foot);root.replaceChildren(hero,body);
 };
 window.kh20MenuOpen=(menu,mins,raining)=>{
  const el=$('kh20MenuTime');if(el&&Number.isFinite(mins)){const m=Math.floor(mins);el.textContent=String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+' VILLAGE TIME · '+(raining?'RAIN':'CLEAR');}
  $('khClose')?.focus({preventScroll:true});
 };
})();
