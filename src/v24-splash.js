(() => {
const hints=[
 'WASD · Walk and explore the village',
 'M · Open the map and choose a place',
 'E · Ride or get off a vehicle',
 'C · Toggle camera view',
 'N · Change the time of day'
];
let k=0;
const tick=setInterval(()=>{
 const t=document.getElementById('kh24TipText');
 if(!t){clearInterval(tick);return;}
 t.textContent=hints[++k%hints.length];
},4400);
window.kh24ShowError=reason=>{
 let l=document.getElementById('loader');
 if(!l){
  l=document.createElement('div');l.id='loader';
  const panel=document.createElement('div');panel.className='kh24Panel kh24Error';l.append(panel);
  const h=document.createElement('h2');h.textContent='Khakata needs a restart';panel.append(h);
  const m=document.createElement('p');m.id='kh24ErrorText';panel.append(m);
  const b=document.createElement('button');b.type='button';b.textContent='Reload game';b.onclick=()=>location.reload();panel.append(b);document.body.append(l);
 }else{
  document.getElementById('step').textContent='Unable to start Khakata';
  document.getElementById('v11Hint').textContent='Your files are still on this device.';
  document.getElementById('kh24Error').hidden=false;
  document.getElementById('kh24Reload').onclick=()=>location.reload();
 }
 const message=document.getElementById('kh24ErrorText');
 if(message)message.textContent=location.protocol==='file:'?'Run Start-Game.cmd (Windows) or python3 serve.py and open the local address. Direct HTML preview cannot load the external models.':reason;
 clearInterval(tick);
};
})();
