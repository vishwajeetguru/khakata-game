// Original synthesized, one-shot scene foley. No assets, decoding or startup work.
function kh59SceneFoley(id){
 const scene=kh59SceneFoley;
 if(![13,14,21,22,23,220].includes(id)||villageSounds.muted||document.hidden)return;
 try{
  const ctx=villageSounds.wake(),bus=villageSounds.bus;
  if(!ctx||!bus)return;
  if(scene.ctx!==ctx){scene.ctx=ctx;scene.buffers=new Map();scene.next=new Map();}
  const start=ctx.currentTime;
  if(start<(scene.next.get(id)??-1))return;
  let buffer=scene.buffers.get(id);
  if(!buffer){
   const duration=({13:1.27,14:.53,21:.40,22:.18,23:.26,220:.73})[id];
   const rate=24000;
   buffer=ctx.createBuffer(1,Math.ceil(rate*duration),rate);
   const data=buffer.getChannelData(0),tau=2*Math.PI;
   let seed=0x1029f95,low=0;
   const strikes=[0,.38,.74], bellModes=[[522,.235,4.6],[841,.12,6.9],[1089,.126,5.8],[1603,.09,10.8],[2257,.052,17]];
   for(let i=0;i<data.length;i++){
    const t=i/rate;
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const noise=seed/2147483648-1;
    const hiss=noise-low;low+=.18*hiss;
    let y=0;
    if(id===13){
     for(let j=0;j<3;j++){
      const u=t-strikes[j];if(u<=0)break;
      let tap=.115*hiss*Math.exp(-135*u);
      for(const [hz,v,decay] of bellModes)tap+=v*Math.exp(-u*decay)*Math.sin(tau*hz*u);
      y+=tap*Math.min(1,u/.003)*(1-.105*j);
     }
    }else if(id===14||id===22){
     const hits=id===14?[0,.158,.312]:[0];
     for(const hit of hits){
      const u=t-hit;if(u<0)break;
      y+=Math.min(1,u/.0018)*((.24*Math.sin(tau*193*u)+.14*Math.sin(tau*346*u))*Math.exp(-58*u)+.27*hiss*Math.exp(-(id===14?123:75)*u));
     }
    }else if(id===220){
     // A short original synthetic applause texture, not a recorded crowd.
     const pulse=.32+.55*Math.abs(Math.sin(tau*11.9*t)*Math.sin(tau*17.2*t));
     y=(.23*hiss+.66*low)*pulse*Math.min(1,t/.08)*(1-t/duration)**1.4;
    }else if(id===21){
     const gate=t<.026?1:t<.086?.25:t<.15?.92:t<.213?.31:1;
     const sweep=Math.sin(tau*(870*t-880*t*t)+.73*Math.sin(tau*24*t));
     const staticFade=(1-t/duration)**1.9;
     y=gate*staticFade*(.27*hiss*(.66+.32*Math.sin(tau*41*t))+.095*sweep)+.28*low*Math.exp(-200*t);
    }else{
     const u=t-.049;
     y=.41*Math.sin(tau*(211*t-355*t*t))*Math.exp(-28*t)+.075*hiss*Math.exp(-96*t);
     if(u>0)y+=Math.min(1,u/.012)*(.105*Math.sin(tau*698*u)*Math.exp(-19*u)+.14*Math.sin(tau*1047*u)*Math.exp(-22*u));
    }
    data[i]=y*Math.min(1,i/(rate*.002))*Math.min(1,(data.length-i-1)/(rate*.03));
   }
   scene.buffers.set(id,buffer);
  }
  const source=ctx.createBufferSource();
  source.buffer=buffer;source.connect(bus);source.onended=()=>source.disconnect();
  source.start(start);
  scene.next.set(id,start+buffer.duration+.04);
 }catch{/* Audio must never block the real world interaction. */}
}

// Actual school wing door, not the separate Home bell/doorbell.
action(-81.65,43.05,1.35,()=>kh28Allowed()?'School side door · Knock':'',()=>{
 if(!kh28Allowed())return;kh59SceneFoley(14);message('School side door · Knock');
});

// One-ball practice at the school apron, comfortably off the traffic lane.
{
 const u=-80.5,a=46.45,b=43.75;
 let run=null,ball=null,crease=null;
 const near=()=>kh28Allowed()&&Math.hypot(x-u,z-a)<1.25;
 const safe=()=>[a,a-.55,a-1.1,b].every(v=>!roadNear(u,v,.15)&&clearAt(u,v,.22,null));
 const bat=()=>{
  if(!near())return;
  if(run){
   const p=life-run.at;
   if(run.outcome||p<.53||p>1.01){
    if(!run.outcome){run.outcome='Miss';run.finish=life+.18;}
    return;
   }
   run.hitZ=ball.position.z;run.hitY=ball.position.y;run.hitAt=life;
   run.outcome=p>=.68&&p<=.94?'Four!':'Hit';
   run.finish=life+.52;kh59SceneFoley(22);return;
  }
  if(!safe()){message('Cricket lane blocked');return;}
  if(!ball){
   ball=mesh(street,new T.SphereGeometry(.086,8,6),mat(0xb73d32,.67),u,0,a);
   crease=box(street,0xeadebe,u,0,a,.92,.014,.045);
  }
  crease.position.y=groundFor(u,a)+.025;crease.visible=true;ball.visible=true;
  ball.position.set(u,groundFor(u,b)+.27,b);
  run={at:life,finish:life+1.20};message('Cricket practice · Time your swing as the ball reaches the line');
 };
 action(u,a,1.25,()=>!kh28Allowed()?'':run?'Swing bat':'Schoolyard · Cricket practice',bat);
 tick(()=>{
  if(!run)return;
  if(!near()||life>=run.finish){
   if(near()){
    if(run.outcome==='Four!'){kh59SceneFoley(220);window.kh59Voice?.('school-good',u,a,9,18);}
    message('Cricket practice · '+(run.outcome||'Miss'));
   }
   run=null;ball.visible=crease.visible=false;return;
  }
  if(run.hitAt!==undefined){
   const p=Math.min(1,(life-run.hitAt)/.52),v=run.hitZ-p*2.3;
   ball.position.set(u,run.hitY+.86*Math.sin(Math.PI*p),v);return;
  }
  const p=Math.min(1,(life-run.at)/.92);
  const v=b+(a-b)*p;
  ball.position.set(u,groundFor(u,v)+.105+.29*Math.abs(Math.sin(Math.PI*1.52*p)),v);
 });
}
