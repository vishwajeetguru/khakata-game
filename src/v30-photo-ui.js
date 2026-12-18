(() => {
'use strict';
const glyphs={
 camera:'<path d="M3 6h4l2-2h6l2 2h4v14H3z"/><circle cx="12" cy="13" r="4"/>',
 video:'<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
 layers:'<path d="M3 9l9-5 9 5-9 5zM3 13l9 5 9-5M3 17l9 5 9-5"/>',
 battery:'<rect x="2" y="7" width="17" height="10" rx="2"/><path d="M22 10v4"/><path fill="currentColor" stroke="none" d="M5 9h11v6H5z"/>',
 grid:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18m6-18v18M3 9h18M3 15h18"/>',
 level:'<circle cx="12" cy="12" r="8"/><path d="M2 12h20m-10-3v6"/>',
 flash:'<path d="m14 2-9 12h6l-1 8 9-12h-6z"/>',
 orbit:'<circle cx="12" cy="12" r="3"/><path d="M12 3a9 9 0 0 1 9 9m0 0-3-2m3 2 2-3M12 21a9 9 0 0 1-9-9m0 0 3 2m-3-2-2 3"/>',
 frame:'<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5M8 12h8m-4-4v8"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="m10 3-.7 2.4-2 .9-2.4-.9-2.1 3.7 1.8 1.8v2.2l-1.8 1.8 2.1 3.7 2.4-.9 2 .9.7 2.4h4l.7-2.4 2-.9 2.4.9 2.1-3.7-1.8-1.8v-2.2l1.8-1.8-2.1-3.7-2.4.9-2-.9L14 3z"/>',
 panorama:'<path d="M3 6c6 2 12 2 18 0v12c-6-2-12-2-18 0z"/><path d="m5 15 4-4 3 3 3-4 4 5"/>',
 gallery:'<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8" r="1.5"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',
 hide:'<path d="M2 12s3-6 10-6 10 6 10 6-3 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/><path d="m3 3 18 18"/>',
 x:'<path d="m5 5 14 14m0-14L5 19"/>',
 plus:'<path d="M5 12h14m-7-7v14"/>',
 minus:'<path d="M5 12h14"/>'
};
const icon=name=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">'+glyphs[name]+'</svg>';
const btn=(id,label,glyph,extra='')=>'<button type="button" '+(id?'id="'+id+'" ':'')+extra+' title="'+label+'" aria-label="'+label+'">'+(glyph?icon(glyph):'')+'<span>'+label+'</span></button>';
const detents=[[1,24],[1.5,35],[2,50],[3,75],[5,105]];
const modes=[['photo','Photo','camera'],['video','Video','video'],['panorama','Panorama','panorama']];
const focusModes=['AF-C','AF-S','Manual'];
let render=0;
const defaults={battery:100,remaining:'999+',format:'RAW',iso:100,aperture:3.5,shutter:'1/250s',ev:0,wb:'AUTO',lens:'35–70mm f/2.8',focal:50,focusMode:'AF-C',focus:.5,afLocked:true,levelAngle:0,grid:true,level:true,flash:false,filter:'Natural',cameraAngle:'orbit',mode:'photo',time:'',recording:false,recordSeconds:0,recent:'',recentType:'photo',hidden:false};
function text(el,value){if(!el)return;const s=String(value??'');if(el.textContent!==s)el.textContent=s;}
function pressed(el,on){const value=String(!!on);if(el.getAttribute('aria-pressed')!==value)el.setAttribute('aria-pressed',value);}
const split=(label,value)=>'<span><small>'+label+'</small><b data-value="'+value+'"></b></span>';
window.kh30PhotoUI=(root,callbacks={})=>{
 if(!root)throw Error('Photo viewfinder root is required');
 if(root.kh30UI)return root.kh30UI;
 const original=new Map([...root.querySelectorAll('[id]')].map(old=>[old.id,old]));
 const id=(n)=>n+(++render);
 const focusSlider=id('kh30FocusSlider'),zoomSlider=id('kh30ZoomSlider'),evSlider=id('kh30EVSlider');
 root.classList.add('kh30PhotoRoot');root.style.border='none';
 const view=document.createElement('section');view.className='kh30Viewfinder';view.setAttribute('aria-label','Photo viewfinder');
 view.innerHTML=`
 <header class="kh30Top">
  <div class="kh30Identity kh30Glass"><div class="kh30Topline"><strong>PHOTO MODE</strong><kbd>M</kbd><span class="kh30StatBattery">${icon('battery')}<b data-value="battery">100%</b></span><span>SD: <b data-value="remaining">999+</b></span><b class="kh30Format" data-value="format">RAW</b></div>
   <div class="kh30Readout">${split('ISO','iso')}${split('APERTURE','aperture')}${split('SHUTTER','shutter')}${split('EV','ev')}${split('WB','wb')}</div>
  </div>
  <div class="kh30Lens kh30Glass">${split('LENS','lens')}${split('FOCAL','focal')}</div>
  <div class="kh30TopRight kh30Glass"><span data-value="time"></span>${btn('kh30CameraSettings','Camera settings','settings')}${btn('v18Close','Close photo mode','x')}</div>
 </header>
 <div class="kh30Frame" aria-hidden="true"><i></i><i></i><i></i><i></i><div class="kh30Grid"></div>
  <div class="kh30Cross">+</div><div class="kh30AF"><span></span><b data-value="afState">AF LOCKED</b></div>
  <div class="kh30Horizon"><div class="kh30Bubble"><i></i><i></i><i></i></div><b data-value="angle">0.0°</b></div>
 </div>
 <aside class="kh30Left kh30Glass" aria-label="Lens controls">
  <div class="kh30Group"><h2>ZOOM</h2><div class="kh30Zoom">${detents.map(([z,v])=>`<button type="button" data-focal="${v}" title="${v}mm"><b>${z}×</b><small>${v}mm</small></button>`).join('')}</div><input type="range" id="${zoomSlider}" min="0" max="4" step="1" value="2" aria-label="Zoom focal length" aria-valuetext="50mm"><div class="kh30Step">${btn('v18Minus','Zoom out','minus')}${btn('v18Plus','Zoom in','plus')}</div></div>
  <div class="kh30Group"><h2>EXPOSURE</h2><div class="kh30Exposure">${btn('kh30EVDown','Decrease exposure','minus')}<output data-value="ev"></output>${btn('kh30EVUp','Increase exposure','plus')}</div><input type="range" id="${evSlider}" min="-2" max="2" step=".25" value="0" aria-label="Exposure value"><div class="kh30RangeLabels"><span>−2</span><span>+2</span></div></div>
  <div class="kh30Group"><h2>FOCUS</h2><div class="kh30Choice">${focusModes.map(n=>`<button type="button" data-focus-mode="${n}">${n}</button>`).join('')}</div><label for="${focusSlider}" class="kh30RangeLabels"><span>NEAR</span><span>FAR</span></label><input type="range" id="${focusSlider}" min="0" max="1" step=".01" value=".5" aria-label="Manual focus distance"></div>
  <div class="kh30Toggles">${[['grid','Grid','grid'],['level','Level','level'],['flash','Flash','flash'],['filter','Filters','layers']].map(([n,l,g])=>btn('',l,g,'data-toggle="'+n+'"')).join('')}</div>
 </aside>
 <aside class="kh30Right kh30Glass" aria-label="Capture controls">
  ${btn('v18Snap','Capture photo','camera','class="kh30Shutter"')}
  <span class="kh30ShutterLabel">CAPTURE</span>
  ${btn('v18Rec','Record video','video','class="kh30Record"')}
  <div class="kh30CaptureNote" data-value="recordStatus" role="status"></div>
  <div class="kh30SmallTools">${btn('kh30FreeLens','Free lens','frame')}${btn('kh30CameraAngle','Camera angle','orbit')}</div>
  <div class="kh30Modes" role="group" aria-label="Capture mode">${modes.map(([n,l,g])=>btn('',l,g,'data-capture-mode="'+n+'"')).join('')}</div>
  ${btn('kh30Recent','Recent photo','gallery','class="kh30Recent" disabled')}
  <img class="kh30Thumbnail" alt="" hidden>
 </aside>
 <footer class="kh30Bottom kh30Glass"><div><kbd>Drag</kbd> look <kbd>W / S</kbd> zoom <kbd>LMB / ENTER</kbd> capture <kbd>R</kbd> focus <kbd>F</kbd> mode <kbd>Q / E</kbd> tilt <kbd>L</kbd> free lens <kbd>H</kbd> hide <kbd>Esc</kbd> exit</div><div class="kh30TouchHint">DRAG TO LOOK · TAP TO CAPTURE · SLIDER TO ZOOM</div>${btn('kh28PhotoHide','Hide photo controls','hide')}</footer>
 <span id="v18Detect" hidden></span>`;
 const restore=document.createElement('button');restore.type='button';restore.id='kh28PhotoRestore';restore.className='kh30Restore kh30Glass';restore.textContent='Show photo controls';restore.hidden=true;
 root.replaceChildren(view,restore);
 const find=s=>view.querySelector(s);
 const get=n=>find('#'+n);
 const all=s=>[...view.querySelectorAll(s)];
 let state={...defaults},notice='';
 const invoke=(cmd,...args)=>callbacks[cmd]?.(...args);
 const bind=(n,action,fallback)=>get(n).addEventListener('click',e=>{if(callbacks[action])invoke(action,...(fallback||[]));else original.get(n)?.click();});
 bind('v18Snap','capture');bind('v18Rec','record');bind('v18Close','close');
 bind('kh30CameraSettings','settings');bind('kh30Recent','recent');
 const change=(n,v)=>invoke('change',n,v);
 get('v18Minus').addEventListener('click',()=>callbacks.zoom?invoke('zoom',-1):original.get('v18Minus')?.click());
 get('v18Plus').addEventListener('click',()=>callbacks.zoom?invoke('zoom',1):original.get('v18Plus')?.click());
 get('kh30EVDown').addEventListener('click',()=>callbacks.step?invoke('step','ev',-1):change('ev',Math.max(-2,+state.ev-.25)));
 get('kh30EVUp').addEventListener('click',()=>callbacks.step?invoke('step','ev',1):change('ev',Math.min(2,+state.ev+.25)));
 get('kh30FreeLens').addEventListener('click',()=>callbacks.freeLens?invoke('freeLens'):change('cameraAngle',state.cameraAngle==='free'?'orbit':'free'));
 get('kh30CameraAngle').addEventListener('click',()=>callbacks.cameraAngle?invoke('cameraAngle'):invoke('step','cameraAngle',1));
 get('kh28PhotoHide').addEventListener('click',()=>callbacks.hide?invoke('hide',true):original.get('kh28PhotoHide')?.click());
 restore.addEventListener('click',()=>callbacks.hide?invoke('hide',false):original.get('kh28PhotoRestore')?.click());
 all('[data-focal]').forEach(b=>b.addEventListener('click',()=>change('focal',Number(b.dataset.focal))));
 all('[data-capture-mode]').forEach(b=>b.addEventListener('click',()=>change('mode',b.dataset.captureMode)));
 all('[data-focus-mode]').forEach(b=>b.addEventListener('click',()=>change('focusMode',b.dataset.focusMode)));
 all('[data-toggle]').forEach(b=>b.addEventListener('click',()=>b.dataset.toggle==='filter'?(callbacks.filters?invoke('filters'):invoke('step','filter',1)):change(b.dataset.toggle,!state[b.dataset.toggle])));
 const zoomRange=get(zoomSlider),evRange=get(evSlider);zoomRange.addEventListener('input',()=>change('focal',detents[+zoomRange.value][1]));
 evRange.addEventListener('input',()=>change('ev',Number(evRange.value)));
 const focus=get(focusSlider);focus.addEventListener('input',()=>change('focus',Number(focus.value)));
 const refs={ev:all('[data-value="ev"]')};
 const paint=(n,val)=>{if(n==='ev')for(const e of refs.ev)text(e,val);else text(find('[data-value="'+n+'"]'),val);};
 const setHidden=on=>{
  const hide=!!on;
  if(view.hidden!==hide)view.hidden=hide;
  if(restore.hidden===hide){restore.hidden=!hide;if(hide)restore.focus({preventScroll:true});}
 };
 const update=next=>{
  const old=state;state={...state,...next};const s=state;
  if(!next||!Object.keys(next).length||Object.keys(next).some(k=>next[k]!==old[k])){
   const n=Number(s.ev),ev=Number.isFinite(n)?(n>0?'+':'')+n.toFixed(1):s.ev;
   const level=Number.isFinite(+s.levelAngle)?+s.levelAngle:0;
   const recSeconds=Math.max(0,Math.floor(+s.recordSeconds||0)),clock=[Math.floor(recSeconds/60),recSeconds%60].map(n=>String(n).padStart(2,'0')).join(':');
   paint('battery',String(s.battery).endsWith('%')?s.battery:s.battery+'%');
   paint('remaining',s.remaining);paint('format',s.format);paint('iso',s.iso);paint('aperture',String(s.aperture).startsWith('f/')?s.aperture:'f/'+s.aperture);
   paint('shutter',s.shutter);paint('ev',ev);paint('wb',s.wb);paint('lens',s.lens);paint('focal',String(s.focal).endsWith('mm')?s.focal:s.focal+'mm');
   paint('time',s.time);paint('afState',s.focusMode==='Manual'?'MF':s.afLocked?s.focusMode+' · LOCKED':s.focusMode+' · SEARCH');
   paint('angle',level.toFixed(1)+'°');paint('recordStatus',s.recording?'REC '+clock:notice);
   view.dataset.af=s.afLocked?'locked':'search';view.dataset.grid=s.grid?'1':'0';view.dataset.level=s.level?'1':'0';view.dataset.recording=s.recording?'1':'0';
   find('.kh30Bubble').style.transform='rotate('+Math.max(-30,Math.min(30,level))+'deg)';
   text(get('v18Rec').querySelector('span'),s.recording?'Stop recording':'Record video');
   get('v18Rec').setAttribute('aria-label',s.recording?'Stop recording':'Record video');
   text(get('v18Snap').querySelector('span'),s.mode==='panorama'?'Capture panorama':'Capture photo');
   get('v18Snap').setAttribute('aria-label',s.mode==='panorama'?'Capture panorama':'Capture photo');
   const angle=String(s.cameraAngle||'orbit'),angleButton=get('kh30CameraAngle');
   angleButton.dataset.angle=angle;angleButton.title='Camera angle · '+angle;
   text(angleButton.querySelector('span'),angle[0].toUpperCase()+angle.slice(1)+' angle');
   pressed(get('v18Rec'),s.recording);pressed(get('kh30FreeLens'),angle==='free');
   all('[data-toggle]').forEach(b=>{const k=b.dataset.toggle;if(k!=='filter')pressed(b,s[k]);else {const active=!['natural','none','off'].includes(String(s.filter).toLowerCase());pressed(b,active);b.title='Filters · '+s.filter;text(b.querySelector('span'),active?s.filter:'Filters');}});
   all('[data-focal]').forEach(b=>pressed(b,Number(b.dataset.focal)===parseFloat(s.focal)));
   all('[data-capture-mode]').forEach(b=>pressed(b,b.dataset.captureMode===s.mode));
   all('[data-focus-mode]').forEach(b=>pressed(b,b.dataset.focusMode===s.focusMode));
   const mm=parseFloat(s.focal);
   if(Number.isFinite(mm)){
    const nearest=detents.reduce((best,stop,i)=>Math.abs(stop[1]-mm)<Math.abs(detents[best][1]-mm)?i:best,0);
    if(document.activeElement!==zoomRange)zoomRange.value=nearest;
    zoomRange.setAttribute('aria-valuetext',mm+'mm');
   }
   if(document.activeElement!==evRange&&Number.isFinite(n))evRange.value=n;
   evRange.setAttribute('aria-valuetext',String(ev)+' EV');
   focus.disabled=s.focusMode!=='Manual';if(document.activeElement!==focus)focus.value=Number(s.focus)||0;
   const media=typeof s.recent==='string'&&/^(blob:|data:image\/)/i.test(s.recent),thumb=find('.kh30Thumbnail');
   thumb.hidden=!media;if(!thumb.hidden&&thumb.getAttribute('src')!==s.recent)thumb.src=s.recent;
   const recent=get('kh30Recent'),recentName=s.recentType==='video'?'Recent video':'Recent photo';
   recent.disabled=!s.recent;recent.title=recentName;recent.setAttribute('aria-label',recentName);text(recent.querySelector('span'),recentName);
   setHidden(s.hidden);
  }
  return s;
 };
 const announce=message=>{notice=String(message??'');if(!state.recording)paint('recordStatus',notice);};
 const api={update,setHidden,announce,view,state:()=>({...state}),get};root.kh30UI=api;update({});
 return api;
};
})();
