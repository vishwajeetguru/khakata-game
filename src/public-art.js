(() => {
  const assets = window.KHAssets;
  const make = (w,h,draw) => { const c=document.createElement('canvas'); c.width=w;c.height=h;draw(c.getContext('2d'));return c.toDataURL('image/png'); };
  const portraits = make(512,256,ctx=>{
    const shades=['#bd825e','#a46d48','#d1936c','#b97855'];
    for(let i=0;i<8;i++){
      const x=(i%4)*128,y=Math.floor(i/4)*128, s=shades[i%4];
      ctx.fillStyle=s;ctx.fillRect(x,y,128,128);
      ctx.fillStyle='#332521';ctx.fillRect(x,y,128,16);
      for(const e of [-18,18]){
        ctx.fillStyle='#f8e4d6';ctx.beginPath();ctx.ellipse(x+64+e,y+57,8,5,0,0,Math.PI*2);ctx.fill();
        ctx.fillStyle='#2e2420';ctx.beginPath();ctx.arc(x+64+e,y+57,3,0,Math.PI*2);ctx.fill();
      }
      ctx.strokeStyle='#744336';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+53,y+87);ctx.quadraticCurveTo(x+64,y+92,x+75,y+87);ctx.stroke();
    }
  });
  assets['textures/payload-004']=portraits;
  assets['textures/payload-005']=make(284,356,ctx=>{
    const im=ctx.createLinearGradient(0,0,0,356);im.addColorStop(0,'#554139');im.addColorStop(.27,'#b77b60');im.addColorStop(.8,'#b77b60');im.addColorStop(1,'#793744');ctx.fillStyle=im;ctx.fillRect(0,0,284,356);
    ctx.fillStyle='#f7e9da';for(const x of [97,185]){ctx.beginPath();ctx.ellipse(x,152,18,10,0,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle='#342923';for(const x of [97,185]){ctx.beginPath();ctx.arc(x,152,6,0,Math.PI*2);ctx.fill();}
  });
  const art=make(320,192,ctx=>{
    const g=ctx.createLinearGradient(0,0,0,192);g.addColorStop(0,'#9cbbb2');g.addColorStop(1,'#dec99f');ctx.fillStyle=g;ctx.fillRect(0,0,320,192);
    for(let i=0;i<4;i++){ctx.fillStyle=['#779882','#647f65','#496b58','#a17056'][i];ctx.beginPath();ctx.moveTo(0,192);for(let x=0;x<=320;x+=8)ctx.lineTo(x,78+i*23+Math.sin(x*.029+i*1.7)*22);ctx.lineTo(320,192);ctx.fill();}
  });
  assets['public/room-placeholder']=art;

  const texture=(palette,seed)=>make(256,256,(g)=>{
    function ran(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;}
    g.fillStyle=palette[0];g.fillRect(0,0,256,256);
    for(let i=0;i<6200;i++){g.fillStyle=palette[1+i%(palette.length-1)];g.globalAlpha=.12+ran()*.36;g.fillRect(ran()*256,ran()*256,.5+ran()*5,.5+ran()*3);}
  });
  assets['textures/payload-001']=texture(['#978c7a','#4f483c','#c0b19a'],481);
  assets['textures/payload-002']=texture(['#baa997','#6a6456','#dcd0b6'],923);
  assets['textures/payload-003']=make(512,256,(g)=>{const grad=g.createLinearGradient(0,0,0,256);grad.addColorStop(0,'#7a9db8');grad.addColorStop(.46,'#afc5cd');grad.addColorStop(.56,'#ced4c9');grad.addColorStop(1,'#747967');g.fillStyle=grad;g.fillRect(0,0,512,256);});
  const dash=make(480,320,(g)=>{
    g.fillStyle='#668eaa';g.fillRect(0,0,480,320);g.fillStyle='#54605f';g.fillRect(0,180,480,140);g.fillStyle='#282d32';g.beginPath();g.ellipse(240,320,220,97,0,0,Math.PI*2);g.fill();
    for(const x of [202,277]){g.fillStyle='#161c24';g.beginPath();g.arc(x,263,34,0,Math.PI*2);g.fill();g.strokeStyle='#bcb7a4';g.stroke();g.strokeStyle='#e5a459';g.beginPath();g.moveTo(x,263);g.lineTo(x-20,250);g.stroke();}
  });
  assets['textures/payload-007']=assets['textures/payload-008']=dash;
  const landscapeGrain=texture(['#a49884','#645b50','#c8bdab'],180);
  for(let i=14;i<=122;i++)assets['textures/payload-'+String(i).padStart(3,'0')]=i<94?art:landscapeGrain;

})();
