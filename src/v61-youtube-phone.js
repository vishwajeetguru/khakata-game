/* Visible YouTube IFrame API player. No key, proxy, downloads, or hidden audio. */
(() => {
 'use strict';
 const tracks=[
  {id:'cNV5hLSa9H8',seconds:314,title:'Tujhe Dekha Toh',channel:'YRF',group:'90s Hindi'},
  {id:'s1LozokQjIg',seconds:238,title:'Mere Khwabon Mein',channel:'YRF',group:'90s Hindi'},
  {id:'ULoDF6uKO28',seconds:282,title:'Radu Nako Bala Mi Panyala Jate',channel:'Sumeet Music',group:'Marathi Folk'},
  {id:'mW67u_hWiSo',seconds:231,title:'Apsara Aali',channel:'Zee Music Marathi',group:'Marathi Folk'},
  {id:'2gcsgfzqN8k',seconds:232,title:'Zingaat',channel:'Zee Music Marathi',group:'Marathi Folk'},
  {id:'zWEOx7TSM6I',seconds:276,title:'Chand Sifarish',channel:'YRF',group:'Bollywood'},
  {id:'qoq8B8ThgEM',seconds:282,title:'Tujh Mein Rab Dikhta Hai',channel:'YRF',group:'Bollywood'}
 ];
 const groups=['All','90s Hindi','Marathi Folk','Bollywood'];
 const validId=/^[A-Za-z0-9_-]{11}$/;
 const watch=id=>'https://www.youtube.com/watch?v='+id;
 function parse(value){
  const s=value.trim();
  if(validId.test(s))return s;
  let u;
  try{u=new URL(/^(?:(?:www\.|m\.|music\.)?youtube\.com|youtu\.be)\//i.test(s)?'https://'+s:s);}catch{return '';}
  if(!/^https?:$/.test(u.protocol)||u.username||u.password||u.port)return '';
  const parts=u.pathname.split('/');
  let id='';
  if(u.hostname==='youtu.be'&&parts.length===2)id=parts[1];
  if(['youtube.com','www.youtube.com','m.youtube.com','music.youtube.com'].includes(u.hostname)){
   if(u.pathname==='/watch')id=u.searchParams.get('v')||'';
   else if(parts.length===3&&['shorts','live','embed'].includes(parts[1]))id=parts[2];
  }
  return validId.test(id)?id:'';
 }
 let apiRequest;
 function youtube(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(apiRequest)return apiRequest;
  apiRequest=new Promise((resolve,reject)=>{
   const script=document.createElement('script');
   const previous=window.onYouTubeIframeAPIReady;
   let timer;
   const cleanup=()=>{clearTimeout(timer);if(window.onYouTubeIframeAPIReady===ready)window.onYouTubeIframeAPIReady=previous;};
   function ready(){cleanup();resolve(window.YT);previous?.();}
   function fail(){cleanup();script.remove();reject(new Error('YouTube could not connect.'));}
   window.onYouTubeIframeAPIReady=ready;
   script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=fail;
   timer=setTimeout(fail,15000);document.head.append(script);
  }).catch(error=>{apiRequest=null;throw error;});
  return apiRequest;
 }
 const icon=(svg)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">'+svg+'</svg>';
 const searchIcon=icon('<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>');
 const closeIcon=icon('<path d="M6 6l12 12M18 6 6 18"/>');
 const clockIcons=icon('<path d="M1 17v-2m3 2v-4m3 4v-6m3 6v-8m4 2q3-3 6 0m-5 2q2-2 4 0m-3 2q1-1 2 0"/>')+icon('<rect x="3" y="7" width="17" height="10" rx="2"/><rect x="5" y="9" width="12" height="6" rx="1" fill="currentColor" stroke="none"/><path d="M22 10v4"/>');
 const logo='<svg viewBox="0 0 30 22" aria-hidden="true"><rect fill="#ff0033" width="30" height="22" rx="6"/><path fill="white" d="m12 5.5 9 5.5-9 5.5z"/></svg>';
 const timeLabel=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
 window.kh61CreatePhone=({panel,close,expand,stop,muted,toggleMute})=>{
  panel.innerHTML='<div class="kh61-status"><time id="v12PhoneClock">07:00</time><span class="kh61-notch" aria-hidden="true"></span><span class="kh61-indicators">'+clockIcons+'</span></div>'+
   '<header class="kh61-header"><h2>'+logo+'<span>YouTube</span></h2><button type="button" class="kh61-icon" id="kh61SearchButton" aria-label="Search or load video" aria-controls="kh61Search" aria-expanded="false">'+searchIcon+'</button><button type="button" class="kh61-icon" id="v12Close" aria-label="Minimize phone">'+closeIcon+'</button></header>'+
   '<div class="kh61-scroll"><form id="kh61Search" hidden><label class="kh61-sr" for="kh61Query">YouTube URL, video ID, or song</label><div><input id="kh61Query" type="search" maxlength="500" autocomplete="off" spellcheck="false" placeholder="Song, YouTube link or ID"><button type="submit">Play</button></div><small>Search this playlist by song or artist, or paste a link.</small></form>'+
   '<div id="kh62DockBar" aria-label="Music controls" hidden><button type="button" id="kh62Play" aria-label="Play">▶</button><button type="button" id="kh62Next" aria-label="Next song">⏭</button><label class="kh61-sr" for="kh62Volume">Volume</label><input id="kh62Volume" type="range" min="0" max="100" value="65"><button type="button" id="kh62Expand" aria-label="Open music phone">↗</button><button type="button" id="kh62Stop" aria-label="Stop music" title="Stop music">■</button></div><div id="kh61Screen"></div><div class="kh61-info"><strong id="kh61Title"></strong><small id="kh61Channel"></small>'+
   '<div class="kh61-tools"><button type="button" id="kh61Mute"></button><label for="kh61Volume">Volume</label><input id="kh61Volume" type="range" min="0" max="100" value="65"><output id="kh61Percent" for="kh61Volume">65%</output></div>'+
   '<div class="kh61-links"><a id="kh61Watch" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a><button type="button" id="kh61Retry" hidden>Retry</button></div>'+
   '<p id="kh61Status" role="status" hidden></p></div>'+
   '<section class="kh61-up"><h3>Up next</h3><div id="kh61Filters" aria-label="Filter playlist"></div><div id="kh61List"></div></section></div><div class="kh61-home" aria-hidden="true"></div>';
  const $=id=>panel.querySelector('#'+id);
  const screen=$('kh61Screen'),status=$('kh61Status'),input=$('kh61Query'),volume=$('kh61Volume'),volLabel=$('kh61Percent'),muteButton=$('kh61Mute');
  const durations=new Map(tracks.filter(t=>t.seconds).map(t=>[t.id,timeLabel(t.seconds)]));
  let active=tracks[0],group='All',query='',open=false,player=null,ready=false,version=0,pendingPlay=false,vol=65,interval=0,watchdog=0,bufferTimer=0,lastMuted,keep=false;
  try{const value=localStorage.getItem('kh61YouTubeVolume');if(value!==null&&/^\d+$/.test(value))vol=Math.min(100,Number(value));}catch{}
  function note(msg=''){status.textContent=msg;status.hidden=!msg;}
  function dockStatus(state=ready?player.getPlayerState?.():-1){
   const b=$('kh62Play'),playing=state===1||state===3;
   b.disabled=!ready;b.textContent=playing?'Ⅱ':'▶';b.setAttribute('aria-label',playing?'Pause':'Play');
   $('kh62Next').disabled=!ready;
  }
  function audio(force=false){
   const isMuted=muted();
   if(ready&&(force||lastMuted!==isMuted)){
    player.setVolume(vol);if(isMuted)player.mute();else player.unMute();
   }
   lastMuted=isMuted;muteButton.textContent=isMuted?'Unmute game':'Mute game';muteButton.setAttribute('aria-pressed',String(isMuted));
   if(document.activeElement!==volume)volume.value=String(vol);
   if(document.activeElement!==$('kh62Volume'))$('kh62Volume').value=String(vol);
   volLabel.value=vol+'%';
  }
  function details(meta){
   $('kh61Title').textContent=meta?.title||active.title;
   $('kh61Channel').textContent=[meta?.author||active.channel,active.group].filter(Boolean).join(' · ');
   $('kh61Watch').href=watch(active.id);
  }
  function render(){
   const list=$('kh61List');list.replaceChildren();
   for(const track of tracks.filter(t=>(group==='All'||t.group===group)&&(!query||[t.title,t.channel,t.group].join(' ').toLowerCase().includes(query)))){
    const button=document.createElement('button');button.type='button';button.className='kh61-track';button.dataset.id=track.id;
    const picture=document.createElement('span');picture.className='kh61-thumb';
    const img=document.createElement('img');img.alt='';img.loading='lazy';img.referrerPolicy='strict-origin-when-cross-origin';img.src='https://i.ytimg.com/vi/'+track.id+'/mqdefault.jpg';
    img.onerror=()=>img.remove();
    const duration=document.createElement('span');duration.className='kh61-duration';duration.textContent=durations.get(track.id)||'';duration.hidden=!duration.textContent;
    picture.append(img,duration);
    const labels=document.createElement('span'),title=document.createElement('strong'),sub=document.createElement('small');
    title.textContent=track.title;sub.textContent=track.channel+' · '+track.group;labels.append(title,sub);
    button.append(picture,labels);button.onclick=()=>select(track,true);list.append(button);
   }
   if(!list.children.length){const empty=document.createElement('p');empty.textContent='No matches in this playlist. Paste a YouTube link to play something else.';list.append(empty);}
   markActive();
  }
  function markActive(){for(const b of panel.querySelectorAll('.kh61-track'))b.setAttribute('aria-current',String(b.dataset.id===active.id));}
  for(const name of groups){
   const button=document.createElement('button');button.type='button';button.textContent=name;button.setAttribute('aria-pressed',String(name===group));
   button.onclick=()=>{group=name;query='';input.value='';markFilters();render();};$('kh61Filters').append(button);
  }
  function markFilters(){for(const b of $('kh61Filters').children)b.setAttribute('aria-pressed',String(b.textContent===group));}
  function teardown(){
   ++version;ready=false;pendingPlay=false;keep=false;clearInterval(interval);clearTimeout(watchdog);clearTimeout(bufferTimer);
   try{player?.destroy();}catch{}
   player=null;screen.replaceChildren();$('kh61Retry').hidden=true;
  }
  function metadata(){
   if(!ready)return;
   const meta=player.getVideoData?.(),seconds=player.getDuration?.();dockStatus();
   if(meta?.video_id===active.id||!meta?.video_id&&seconds>0)details(meta);
   if(seconds>0&&meta?.video_id===active.id){
    const label=timeLabel(seconds);durations.set(active.id,label);
    const badge=panel.querySelector('.kh61-track[data-id="'+active.id+'"] .kh61-duration');
    if(badge){badge.textContent=label;badge.hidden=false;}
   }
   const nativeVol=player.getVolume?.();
   if(Number.isFinite(nativeVol)&&!muted()&&Math.abs(nativeVol-vol)>.5){
    vol=Math.round(nativeVol);if(document.activeElement!==volume)volume.value=String(vol);
   if(document.activeElement!==$('kh62Volume'))$('kh62Volume').value=String(vol);volLabel.value=vol+'%';
    remember();
   }
   if(muted()&&player.isMuted?.()===false)player.mute();
  }
  function problem(msg){note(msg);$('kh61Retry').hidden=false;}
  function boot(play){
   teardown();pendingPlay=play;
   if(!/^https?:$/.test(location.protocol)){problem('Embedded playback needs the web version of KHAKATA.');return;}
   const token=version;
   note('Connecting to YouTube…');
   watchdog=setTimeout(()=>{if(open&&token===version&&!ready)problem('The player did not respond. Retry or watch on YouTube.');},18000);
   youtube().then(YT=>{
    if(!open||token!==version)return;
    const frame=document.createElement('iframe');
    frame.title='YouTube video player';frame.allow='autoplay; encrypted-media; fullscreen';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';
    const params=new URLSearchParams({enablejsapi:'1',origin:location.origin,playsinline:'1',controls:'1',rel:'0'});
    frame.src='https://www.youtube.com/embed/'+active.id+'?'+params;screen.append(frame);
    player=new YT.Player(frame,{
     events:{
      onReady:({target})=>{
       if(!open||token!==version)return;
       clearTimeout(watchdog);ready=true;player=target;audio(true);dockStatus();note();$('kh61Retry').hidden=true;
       if(pendingPlay)target.loadVideoById(active.id);else target.cueVideoById(active.id);
       pendingPlay=false;interval=setInterval(metadata,360);
      },
      onStateChange:({data})=>{
       if(!open||token!==version)return;
       if(data===1||data===2||data===3)keep=true;dockStatus(data);clearTimeout(bufferTimer);
       if(data===1){note();$('kh61Retry').hidden=true;}
       if(data===3)bufferTimer=setTimeout(()=>{if(open&&token===version&&player.getPlayerState()===3)problem('YouTube is still buffering. Retry or watch on YouTube.');},14000);
       metadata();
      },
      onAutoplayBlocked:()=>{if(open&&token===version)note('Tap ▶ on the video to start playback.');},
      onError:({data})=>{
       if(!open||token!==version)return;
       clearTimeout(watchdog);
       const errors={2:'This video ID is invalid.',5:'This video could not play in this browser.',100:'This video is private or unavailable.',101:'The uploader does not allow embedded playback.',150:'The uploader does not allow embedded playback.',153:'YouTube could not verify the game page. Open the hosted build or watch on YouTube.'};
       problem(errors[data]||'YouTube playback is unavailable.');
      }
     }
    });
   }).catch(()=>{if(open&&token===version){clearTimeout(watchdog);problem('YouTube could not connect. Retry or watch on YouTube.');}});
  }
  function select(track,play){
   active=track;details();markActive();note();$('kh61Retry').hidden=true;
   if(play)panel.querySelector(".kh61-scroll").scrollTop=0;
   if(ready){audio();if(play){keep=true;player.loadVideoById(active.id);}else player.cueVideoById(active.id);}
   else if(open){if(player||!pendingPlay)boot(play);else pendingPlay=play;}
  }
  function remember(){try{localStorage.setItem('kh61YouTubeVolume',String(vol));}catch{}}
  function search(show){
   $('kh61Search').hidden=!show;$('kh61SearchButton').setAttribute('aria-expanded',String(show));
   if(show)input.focus({preventScroll:true});else $('kh61SearchButton').focus({preventScroll:true});
  }
  input.oninput=()=>{query=parse(input.value)?'':input.value.trim().toLowerCase();group='All';markFilters();render();};
  $('kh61Search').onsubmit=e=>{
   e.preventDefault();const id=parse(input.value);
   if(id){const chosen=tracks.find(t=>t.id===id);select(chosen||{id,title:'YouTube video',channel:'Custom link'},true);search(false);return;}
   if(/https?:|youtu\.be|youtube\.com/i.test(input.value)){note('Enter a valid YouTube video URL or 11-character video ID.');return;}
   const match=tracks.find(t=>query&&[t.title,t.channel,t.group].join(' ').toLowerCase().includes(query));
   if(match){select(match,true);search(false);}else note('No match in the curated playlist. Try another title or paste a YouTube link.');
  };
  $('kh61SearchButton').onclick=()=>search($('kh61Search').hidden);
  $('v12Close').onclick=close;
  $('kh61Retry').onclick=()=>boot(true);
  muteButton.onclick=()=>{toggleMute();audio(true);};
  for(const slider of [volume,$('kh62Volume')])slider.oninput=()=>{
   vol=Number(slider.value);volume.value=String(vol);$('kh62Volume').value=String(vol);
   volLabel.value=vol+'%';if(ready)player.setVolume(vol);remember();
  };
  $('kh62Play').onclick=()=>{if(!ready)return;const n=player.getPlayerState();if(n===1||n===3)player.pauseVideo();else player.playVideo();};
  $('kh62Next').onclick=()=>{if(!ready)return;const i=tracks.findIndex(t=>t.id===active.id);select(tracks[(i+1)%tracks.length],true);};
  $('kh62Expand').onclick=expand;$('kh62Stop').onclick=()=>stop();

  document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready)player.pauseVideo();});
  window.addEventListener('pagehide',()=>{if(ready)player.pauseVideo();});
  return {
   open(){open=true;query='';group='All';input.value='';$('kh61Search').hidden=true;$('kh61SearchButton').setAttribute('aria-expanded','false');panel.querySelector('.kh61-scroll').scrollTop=0;markFilters();render();details();audio();boot(false);},
   dock(on){$('kh62DockBar').hidden=!on;panel.querySelector('.kh61-scroll').scrollTop=0;dockStatus();},
   hasVideo:()=>keep||ready&&[1,2,3].includes(player.getPlayerState?.()),
   pause(){if(ready&&[1,3].includes(player.getPlayerState?.()))player.pauseVideo();},
   close(){open=false;teardown();panel.querySelector('#kh61List').replaceChildren();},
   audio,
   clock(minutes){const t=String(Math.floor(minutes/60)%24).padStart(2,'0')+':'+String(Math.floor(minutes%60)).padStart(2,'0');if($('v12PhoneClock').textContent!==t)$('v12PhoneClock').textContent=t;}
  };
 };
})();
