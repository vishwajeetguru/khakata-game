// Khakata V20: deterministic village lighting bake, isolated from the game thread.
self.onmessage=e=>{
 try{
 const grid=new Uint8Array(e.data.voxels), lights=e.data.lights,stride=2560;
 const field=new Float32Array(416*8*8*16)
for(let slice=0;slice<16;slice++)for(let i=0;i<416;i++){
 const X=(slice-7.5)*8;
 const sorted=lights.slice().sort((a,b)=>Math.hypot(a.v.x-X,a.v.z+88-i/4)-Math.hypot(b.v.x-X,b.v.z+88-i/4))
 sorted.slice(0,8).forEach(({v,c,power,range},j)=>field.set([v.x,v.y,v.z,range,c.r*power,c.g*power,c.b*power,0],64*(i*16+slice)+8*j))
}

{
 const dirs=[1,-1,64,-64,stride,-stride],size=grid.length/4
 let a=new Float32Array(size*4),b=new Float32Array(size*4)
 for(let z=1;z<415;z++)for(let y=39;y>=0;y--)for(let x=1;x<63;x++){
 let i=x+64*y+stride*z,j=4*i,solid=grid[j+3]
 if(!solid){
 let clear=0
 for(let r of [0,1,-1,64,65,63,stride,-stride,64+stride,64-stride]){
 let u=i,sky=1
 for(let n=1;n<20;n++){
 u+=r<=1&&r>=-1?64+r:r===stride||r===-stride?r+64:r
 if(y+n>=40||u<0||u>=size||u%64===0||u%64===63)break
 if(grid[u*4+3]){sky=n*.022;break}}
 clear+=sky}
 a[j+3]=clear*.1;continue}
 if(dirs.every(d=>grid[(i+d)*4+3]))continue
 // Incident flux on occupied cells becomes a diffuse emitter.
 let R=.036,G=.047,B=.078
 for(let k=z*1024+(x<32?448:512);k<z*1024+(x<32?512:576);k+=8){
 let d2=(x*.25-7.875-field[k])**2+(y*.25+.125-field[k+1])**2+(z*.25-87.875-field[k+2])**2
 let f=.11*Math.max(0,1-d2/field[k+3]**2)**2/(.6+d2)
 R+=field[k+4]*f;G+=field[k+5]*f;B+=field[k+6]*f}
 a[j]=R*grid[j]/255;a[j+1]=G*grid[j+1]/255;a[j+2]=B*grid[j+2]/255
 }
 b.set(a)
 for(let n=0;n<9;n++){
 for(let i=stride;i<size-stride;i++){
 let j=4*i;if(grid[j+3])continue
 for(let k=j;k<j+4;k++){
 let sum=a[k-4]+a[k+4]+a[k-256]+a[k+256]+a[k-10240]+a[k+10240]
 b[k]=k===j+3?a[k]*.82+sum*.03:sum*.157}}
 ;[a,b]=[b,a]}
 for(let j=0;j<grid.length;j+=4){for(let k=j;k<j+3;k++)grid[k]=Math.min(255,Math.sqrt(a[k])*510);grid[j+3]=a[j+3]*255}
}

 self.postMessage({volume:grid.buffer,lights:field.buffer},[grid.buffer,field.buffer]);
 }catch(err){self.postMessage({error:String(err)});}
};
