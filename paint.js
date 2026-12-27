const $=id=>document.getElementById(id), art=$('art'),ctx=art.getContext('2d'),photo=new Image(),pad=$('pad'),p=pad.getContext('2d');const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const tau=Math.PI*2,rand=Math.random,clamp=x=>Math.max(0,Math.min(1,x));
function layer(w=2400,h=1200){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');g.scale(2,2);return g}
function line(g,x,y,a,b,w,c){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
// Paint each new segment once. The visible canvas only composites the layers and tools.
const ease=t=>t*t*(3-2*t),mix=(a,b,t)=>a+(b-a)*t;
const gold='#ffca0c',blue='#1037dd',ink='#292033';
const sprites=new Map();
function brush(g,x,y,angle,c,scale=1,alpha=1){
 if(!sprites.has(c)){
  const b=layer(486,190); b.translate(15,44);
  function fill(path,colors,r){
   let v=b.createLinearGradient(0,-r,0,r);
   colors.forEach((col,i)=>v.addColorStop(i/(colors.length-1),col));
   b.fillStyle=v;b.fill(new Path2D(path))
  }
  b.save();b.filter='blur(5px)';b.translate(9,14);b.fillStyle='#36261855';b.fill(new Path2D('M0 -20L60 -10L202 -3L208 4L60 10L0 20Z'));b.restore();
  fill('M49 -9 Q92 -11 202 -3 Q216 0 202 3 Q92 11 49 9Z',['#64350a','#ed9c1a','#ffda66','#b7600b','#542807'],9);
  fill('M189 -4L205 -3Q214 0 205 3L189 4Z',['#171314','#5d4241','#160e0d'],4);
  for(let i=-22;i<22;i+=.45){
   line(b,0,i,36,i*.81,.85,['#976331','#f7d8a2','#b19068','#efe8c9'][Math.floor(rand()*4)]);
   line(b,rand()*3-2,i,6+rand()*11,i*.95,1,c)
  }
  fill('M33 -19L65 -10V10L33 19Z',['#33353c','#fefcf3','#777574','#c0bdb2','#474441','#f1edd9','#393832'],19);
  for(let j of [35,38,58,62])line(b,j,-(28-j*.28),j,28-j*.28,1,'#2228');
  sprites.set(c,b.canvas)
 }
 g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.globalAlpha=alpha;
 g.drawImage(sprites.get(c),-15,-44,243,95);g.restore()
}
const sun=layer(),letters=layer(),mask=layer(1200,1200),face=layer(1200,1200);
let tasks=[],frame,elapsed=0,geometry;
function stroke(g,start,duration,point,width,color,angle,scale=1){
 let prev=0;
 tasks.push((t,tools)=>{
  if(t<start-.28||prev===1&&t>start+duration+.34)return;
  const u=clamp((t-start)/duration),end=.32*u+.68*ease(u);
  if(end>prev){
   const n=Math.max(1,Math.ceil((end-prev)*(point.steps||30)));
   let path=new Path2D(),[x,y]=point(prev);path.moveTo(x,y);
   for(let i=1;i<=n;i++)path.lineTo(...point(mix(prev,end,i/n)));
   g.lineCap='butt';g.lineJoin='round';g.strokeStyle=color;g.lineWidth=width;g.stroke(path);
   if(g!==mask){
    g.lineWidth=1.2;g.strokeStyle='#ffffff1a';g.save();g.translate(1,1);g.stroke(path);g.restore()
   }
   prev=end
  }
  const lift=1-ease(clamp((t-start+.28)/.28))+ease(clamp((t-start-duration)/.34));
  if(lift>=1)return;
  let [x,y]=point(end);
  if(g===mask){let {z,left,top}=geometry;x=left+x*z/600;y=top+y*z/600}
  tools.push([x+Math.cos(angle)*lift*165,y+Math.sin(angle)*lift*165,angle+.12*Math.sin(end*4)+lift*.32,color,scale*(1+.23*lift),1-lift])
 })
}
function drag(g,t,d,x,y,a,b,w,c,ang,k=1){
 const dx=a-x,dy=b-y,len=Math.hypot(dx,dy);
 const path=v=>[mix(x,a,v),mix(y,b,v)];
 stroke(g,t,d,path,w,c,ang,k);
 // Fine parallel strands give each stroke a dry edge.
 let last=0,threads=Array.from({length:Math.floor(w*1.5)},(_,i)=>{
  let j=(i/(w*1.5)-.5)*(w+5);
  return [-dy*j/len,dx*j/len,rand()*.028,1-rand()*.028,rand()>.52?'#fff9cb30':'#18103633',rand()*1.6+.35]
 });
 tasks.push(time=>{
  if(time<t||last===1)return;
  let u=clamp((time-t)/d),v=.32*u+.68*ease(u);
  for(const [ox,oy,s,e,col,r] of threads){
   let a=Math.max(s,last),b=Math.min(e,v);if(a>=b)continue;
   let [ax,ay]=path(a),[bx,by]=path(b);
   line(g,ax+ox,ay+oy,bx+ox,by+oy,r,g===mask?c:col)
  }last=v
 })
}
function compose(){
 tasks=[];
 for(let g of [sun,letters,mask,face])g.clearRect(0,0,1200,600);
 const spiral=v=>{let r=3+136*Math.min(1,v*1.32),a=v*tau*4.8;return [600+r*Math.cos(a),235+r*Math.sin(a)]};
 spiral.steps=440;
 stroke(sun,0,1.36,spiral,61,gold,-.97,1.27);
 let lastSun=0;tasks.push(t=>{if(lastSun===1)return;let u=clamp(t/1.36),v=.32*u+.68*ease(u);sun.save();sun.globalCompositeOperation="source-atop";for(let j=-28;j<30;j+=1.5){sun.beginPath();for(let f=lastSun;f<v+.001;f+=.001){let a=f*tau*4.8,r=3+136*Math.min(1,f*1.32)+j+Math.sin(a*5+j)*.72;sun.lineTo(600+r*Math.cos(a),235+r*Math.sin(a))}sun.strokeStyle=j%3===-1||j%3===2?"#b358004d":"#fffa884f";sun.lineWidth=1.45;sun.stroke()}sun.restore();lastSun=v});
 for(let i=0;i<28;i++){
  let a=i*tau/28,c=Math.cos(a),s=Math.sin(a),r=206+14*Math.cos(i*8);
  drag(sun,1.13+(i%7)*.12,.18,600+c*183,235+s*183,600+c*r,235+s*r,10,gold,a,.56)
 }
 const writeName=lettering(letters,['RENZE'],1136,230,blue,16,32,157);
 tasks.push((t,tools)=>{
  if(t<.23)return;
  const u=clamp((t-.23)/2.36),tip=writeName(u);
  if(tip&&u<1)tools.push([tip.x,tip.y,-.91+.09*Math.sin(t*6),blue,1.27,Math.min(1,u*14,(1-u)*15),true])
 });
 // Four brushes cross the portrait in overlapping diagonal passes.
 for(let i=0;i<20;i++){
  let y=-152+i*48,right=i%2===0;
  drag(mask,1.96+(i%5)*.434+Math.floor(i/5)*.072,.46,right?-18:618,right?y:y+186,right?618:-18,right?y+186:y,55,[ink,'#b77244','#bd895c','#496991'][Math.floor(i/5)],right?-2.5:-.62,.93)
 }
}
function sizeArt(){
 let m=innerWidth<=760,w=art.clientWidth,h=1200*art.clientHeight/w;
 let ratio=Math.min(1.65,Math.sqrt(2600000/(1200*h)),Math.max(.55,w*devicePixelRatio/1200));
 art.width=Math.round(1200*ratio);art.height=Math.round(h*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);
 let z=m?Math.min(650,h*.74):Math.min(454,h*.78);
 geometry={h,z,left:600-z*.53,top:m?273-z*.27:268-z*.41,offset:m?h*.45-273:h*.47-263}
}
function render(t){
 const {h,z,left,top,offset}=geometry,tools=[];
 for(const tick of tasks)tick(t,tools);
 ctx.clearRect(0,0,1200,h);ctx.save();ctx.translate(0,offset);
 ctx.drawImage(sun.canvas,0,0,1200,600);
 ctx.drawImage(letters.canvas,0,0,1200,600);
 if(t>1.96){
  if(t<4.4){
   face.globalCompositeOperation='copy';face.drawImage(photo,0,0,600,600);
   face.globalCompositeOperation='destination-in';face.drawImage(mask.canvas,0,0,600,600)
  }
  ctx.drawImage(t<4.4?face.canvas:photo,left,top,z,z)
 }
 for(const params of tools)if(params[6])pencil(ctx,...params);else if(!reduced||params[3]!==gold)brush(ctx,...params);
 ctx.restore()
}
function play(){
 cancelAnimationFrame(frame);sizeArt();compose();let before;
 function loop(now){
  if(document.hidden||art.getBoundingClientRect().bottom<=0){frame=0;return}
  if(before!==undefined)elapsed+=Math.min(.055,(now-before)/1000);
  before=now;render(elapsed);frame=elapsed<4.8?requestAnimationFrame(loop):0
 }
 elapsed=0;frame=requestAnimationFrame(loop)
}
const base=document.createElement('canvas');base.width=base.height=900;let b=base.getContext('2d'),historyStack=[],future=[],last,color,erasing=false;
function sketch(source=photo){
 b.fillStyle='#fffdf6';b.fillRect(0,0,900,900);const scale=Math.min(850/source.width,850/source.height),w=source.width*scale,h=source.height*scale;
 b.drawImage(source,(900-w)/2,(900-h)/2,w,h);let img=b.getImageData(0,0,900,900),d=img.data,gray=new Float32Array(810000);
 for(let i=0;i<gray.length;i++)gray[i]=(d[i*4]+d[i*4+1]*2+d[i*4+2])/4;
 for(let i=0;i<gray.length;i++){let edge=Math.abs(gray[i]-gray[i+2]||0)+Math.abs(gray[i]-gray[i+1800]||0),v=255-(255-gray[i])*.17-edge*1.35;d[i*4]=v;d[i*4+1]=v-2;d[i*4+2]=v-8}b.putImageData(img,0,0);reset()
}
function reset(){p.drawImage(base,0,0)}
for(let [name,c] of Object.entries({Blue:'#123cda',Green:'#07845b',Orange:'#ff6025',Red:'#d82442',Pink:'#f397bf',Brown:'#934425',Black:'#222025',White:'#fffdf6'})){let el=document.createElement('button');el.title=name;el.setAttribute('aria-label',name);el.style.background=c;el.onclick=()=>{erasing=false;$('eraser').setAttribute('aria-pressed','false');color=c;for(let btn of $('colors').children)btn.setAttribute('aria-pressed',btn===el)};$('colors').append(el)}
$('colors').firstChild.click();
function remember(){future=[];historyStack.push(p.getImageData(0,0,900,900));if(historyStack.length>15)historyStack.shift()}
function draw(e){
 const r=pad.getBoundingClientRect(),pt=[(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*900/r.height];
 const w=+$('size').value,from=last||[pt[0]-.01,pt[1]];
 p.save();p.lineCap='round';
 if(erasing){
  p.beginPath();p.moveTo(...from);p.lineTo(...pt);
  p.strokeStyle=p.createPattern(base,'no-repeat');p.lineWidth=w;p.stroke()
 }else{
  p.globalAlpha=.65;line(p,...from,...pt,w,color)
 }
 p.restore();last=pt
}
pad.onpointerdown=e=>{if(e.pointerType==='touch'&&!pad.classList.contains('drawing'))return;stopPainting('paint');remember();pad.setPointerCapture(e.pointerId);last=null;draw(e)};pad.onpointermove=e=>{if(last&&pad.hasPointerCapture(e.pointerId))draw(e)};pad.onpointerup=pad.onpointercancel=()=>last=null;
$('undo').onclick=()=>{if(historyStack.length){future.push(p.getImageData(0,0,900,900));p.putImageData(historyStack.pop(),0,0)}};$('clear').onclick=()=>{remember();reset()};$('save').onclick=()=>{let a=document.createElement('a');a.download='my-painting.png';a.href=pad.toDataURL();a.click()};
let loaded=false,prepared=false;
function preparePad(){
 if(loaded&&!prepared){sketch();prepared=true}
}
function startPortrait(){
 if(!loaded||document.hidden||!art.clientWidth||!art.clientHeight||frame)return;
 const box=art.getBoundingClientRect();
 if(box.bottom<=0||box.top>=innerHeight)return;
 play()
}
photo.onload=()=>{
 loaded=true;
 startPortrait();
 if(!$('paint').hidden)preparePad()
};
photo.src='portrait.webp';
new ResizeObserver(()=>{
 if(!loaded||!art.clientWidth||!art.clientHeight)return;
 if(!geometry){startPortrait();return}
 sizeArt();render(elapsed)
}).observe(art);
function wakePortrait(){
 if(!geometry||elapsed<4.8)startPortrait()
}
document.addEventListener('visibilitychange',wakePortrait);
window.addEventListener('scroll',wakePortrait,{passive:true});
window.addEventListener('pageshow',event=>{
 if(event.persisted){cancelAnimationFrame(frame);frame=0;elapsed=0}
 wakePortrait()
});
