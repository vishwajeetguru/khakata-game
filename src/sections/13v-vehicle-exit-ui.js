// The exit action follows the actual game vehicle, not nearby world prompts.
(()=>{
 function exitState(){
  if(!window.ready||(!mounted&&!controlled?.vehicle)||flight||inside)return null;
  const v=controlled?.vehicle;
  const speed=Math.abs(mounted?velocity:v?.f?.speed||0);
  return {stopped:speed<=.45,speed};
 }
 window.kh38ExitState=exitState;
 const wrap=document.createElement('div'),btn=document.createElement('button'),key=document.createElement('kbd'),label=document.createElement('span'),note=document.createElement('span');
 wrap.id='kh38VehicleExit';wrap.hidden=true;btn.type='button';btn.setAttribute('aria-keyshortcuts','E');btn.setAttribute('aria-label','Get out (E)');
 key.textContent='E';label.textContent='Get out';note.textContent='Stop to get out';note.setAttribute('aria-live','polite');
 btn.append(key,label);btn.classList.add('kh39Interact');note.classList.add('kh39Interact');wrap.append(btn,note);document.body.append(wrap);
 btn.addEventListener('pointerdown',e=>e.stopPropagation());
 btn.onclick=()=>{const s=exitState();if(s?.stopped)window.kh27VehicleKey?.('KeyE');paint();};
 function paint(){
  const s=exitState(),show=!!s&&!settings.open&&!mapOpen&&!v18PhotoOn&&!window.kh29LoadoutOpen?.()&&!document.body.classList.contains('clean');
  if(wrap.hidden===show)wrap.hidden=!show;
  if(!show)return;
  if(btn.hidden===s.stopped)btn.hidden=!s.stopped;
  if(note.hidden!==s.stopped)note.hidden=s.stopped;
 }
 window.kh38ExitPaint=paint;
 const style=document.createElement('style');
 style.textContent='#kh38VehicleExit{position:fixed;z-index:12;bottom:max(22px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);font:750 13px/1 system-ui}#kh38VehicleExit[hidden],#kh38VehicleExit [hidden],body.khTouchActive #kh38VehicleExit{display:none!important}#kh38VehicleExit button,#kh38VehicleExit>span{display:inline-flex;align-items:center;gap:8px;padding:7px 13px;background:#142723f3;border:1px solid #bf9a637d;border-radius:8px;color:#f5e8cc}#kh38VehicleExit button{font:inherit;cursor:pointer;border-color:#ddb477}#kh38VehicleExit button:hover,#kh38VehicleExit button:focus-visible{outline:2px solid #fff2c6;outline-offset:2px}#kh38VehicleExit kbd{display:grid;place-items:center;min-width:25px;height:24px;border-radius:4px;background:#efd18e;color:#182322;font:800 14px system-ui}';
 document.head.append(style);
})();
