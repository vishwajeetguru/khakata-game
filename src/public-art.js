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
  for(let i=14;i<=93;i++)assets['textures/payload-'+String(i).padStart(3,'0')]=art;
})();
