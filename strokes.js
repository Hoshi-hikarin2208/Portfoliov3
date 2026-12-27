// Generate the same dry paint grain for the paper under each reveal and its mask.
const paper='#faf7ed',paintTile=document.createElement('canvas');
paintTile.width=768;paintTile.height=384;
{
 const g=paintTile.getContext('2d');
 for(let i=0;i<2300;i++){
  const y=rand()*384,x=rand()*900-300;
  line(g,x,y,x+rand()*720,y+rand()*2-1,rand()*1.7,rand()>.43?'#fff7ce0e':'#2212210d')
 }
 document.documentElement.style.setProperty('--fibres','url('+paintTile.toDataURL()+')')
}
const sessions=new Map();
function stopPainting(id){
 const s=sessions.get(id);
 if(!s)return;
 sessions.delete(id);
 cancelAnimationFrame(s.frame);
 s.clean.forEach(fn=>fn());
 s.nodes.forEach(el=>el.remove())
}
function paintPage(id){
 if(id==='home')return;
 const root=$(id),box=root.getBoundingClientRect(),W=box.width,H=box.height;
 stopPainting(id);
 const s={width:innerWidth,nodes:[],clean:[],jobs:[],frame:0};
 sessions.set(id,s);
 const color=id==='work'?'#1436d7':id==='paint'?'#ffce20':paper;
 const compact=innerWidth<=760;
 const bg=id==='work'||id==='paint';
 const find=sel=>root.querySelector(sel);
 const all=sel=>Array.from(root.querySelectorAll(sel));
 function rect(el){
  const r=el.getBoundingClientRect();
  return {x:r.left-box.left,y:r.top-box.top,w:r.width,h:r.height}
 }
 function canvas(cls,w,h){
  const c=document.createElement('canvas');c.className=cls;c.width=w;c.height=h;
  c.setAttribute('aria-hidden','true');root.append(c);s.nodes.push(c);return c
 }
 // Brush sprites are rendered once and then moved using compositor transforms.
 function tool(tint,width,isPencil=false){
  const c=canvas('tool',486,190),g=c.getContext('2d');g.scale(2,2);(isPencil?pencil:brush)(g,15,44,0,tint);
  c.style.width=width+'px';c.style.opacity=0;
  return (x,y,a,opacity)=>{
   c.style.opacity=reduced?opacity*.65:opacity;
   c.style.transform='translate3d('+(x-width*15/243)+'px,'+(y-width*44/243)+'px,0) rotate('+a+'rad)'
  }
 }
 function job(start,duration,draw,finish,target,kind){
  const bounds=target?rect(target):{y:0,h:0};
  s.jobs.push({start,duration,draw,finish,kind,bounds,done:false,progress:0});
 }
 function coating(r,ground){
  const c=canvas(ground?'coat ground':'coat',Math.ceil(r.w),Math.ceil(r.h)),g=c.getContext('2d');
  Object.assign(c.style,{left:r.x+'px',top:r.y+'px',width:r.w+'px',height:r.h+'px'});
  g.fillStyle=ground?paper:color;
  if(!ground&&bg){
   const hue=g.createLinearGradient(-r.x,0,W-r.x,0);
   const tones=id==='paint'?['#ffbe28','#ffdf64','#ffcb30']:['#0d2387','#1b44cf','#0d2ca2'];
   tones.forEach((v,i)=>hue.addColorStop(i/2,v));g.fillStyle=hue
  }
  g.fillRect(0,0,c.width,c.height);
  if(bg&&!ground){
   g.save();g.translate(-r.x,-r.y);g.fillStyle=g.createPattern(paintTile,'repeat');g.fillRect(r.x,r.y,c.width,c.height);g.restore()
  }
  return [c,g]
 }
 function paint(el,start,dur,tint,options={}){
  if(!el)return;
  const r=options.ground?{x:0,y:0,w:W,h:H}:rect(el);
  if(r.w<1||r.h<1)return;
  const pad=options.ground?0:options.pad??3;
  r.x-=pad;r.y-=pad;r.w+=pad*2;r.h+=pad*2;
  const [c,g]=coating(r,options.ground);
  if(options.sketch&&((el.complete&&el.naturalWidth)||el.tagName==="CANVAS")){
   // Make a pencil underdrawing of the actual project before the color pass.
   g.drawImage(el,0,0,c.width,c.height);
   const pixels=g.getImageData(0,0,c.width,c.height),d=pixels.data;
   for(let i=0;i<d.length;i+=4){
    const edge=Math.abs(d[i]-d[i+4]||0)+Math.abs(d[i+1]-d[i+1+c.width*4]||0);
    const v=224+(.25*d[i]+.5*d[i+1]+.25*d[i+2])*.12-edge*.75-rand()*9;
    d[i]=v+7;d[i+1]=v+4;d[i+2]=v-5
   }
   g.putImageData(pixels,0,0)
  }
  g.globalCompositeOperation='destination-out';
  const count=options.rows||Math.max(1,Math.round(r.h/50)),band=r.h*(options.diagonal?1.24:1)/count;
  const parallel=Math.min(count,options.hands||1);
  const tools=Array.from({length:parallel},()=>tool(tint,Math.min(compact?172:315,Math.max(compact?104:172,band*5.2))));
  const previous=Array(count).fill(0);
  const angle=options.diagonal ? .21 : 0,slant=0;
  const jitter=Array.from({length:count},()=>Array.from({length:26},()=>rand()*6));
  const erase=(i,x,y,X,Y)=>{
   g.lineCap='round';line(g,x,y,X,Y,band*1.1+3,'#000');
   g.lineCap='butt';
   jitter[i].forEach((l,k)=>{
    const offset=(k/25-.5)*band*1.07,dx=(X>=x?1:-1)*(l+band*.45);
    line(g,x+dx,y+offset,X+dx,Y+offset,1.7,'#000')
   })
  };
  const finish=()=>{c.remove();for(const move of tools)move(0,0,0,0)};
  job(start,dur,t=>{
   const waves=Math.ceil(count/parallel);
   for(let j=0;j<parallel;j++){
    const progress=clamp((t-j*.035)/(1-(parallel-1)*.035))*waves;
    let visible=false;
    for(let i=j;i<count;i+=parallel){
     const u=clamp(progress-Math.floor(i/parallel));
     if(u<=previous[i])continue;
     const k=i,reverse=(j+Math.floor(i/parallel))%2;
     const point=v=>{
      let f=.32*v+.68*ease(v);if(reverse)f=1-f;
      const x=mix(-slant-3,r.w+slant+3,f);
      return [x,(k+.5)*band-(options.diagonal ? .12*r.h:0)+angle*(x-r.w/2)*r.h/r.w]
     };
     const last=point(previous[i]),now=point(u);
     erase(k,...last,...now);previous[i]=u;
     if(u<1){
      visible=true;
      const a=reverse?-.59:-2.56;
      tools[j](r.x+now[0],r.y+now[1],a+.13*Math.sin(u*Math.PI),Math.min(1,u*8,(1-u)*8))
     }
    }
    if(!visible)tools[j](0,0,0,0)
   }
  },finish,el,options.ground?"ground":"detail")
 }
 function paintTrail(){
  const path=$('trail'),r=rect(path.ownerSVGElement),length=path.getTotalLength();
  // Parallel filaments follow the same bend and stop at the same wet edge.
  path.parentNode.querySelectorAll('.filament').forEach(el=>el.remove());
  const threads=[];
  for(let i=0;i<22;i++){
   const dy=(i/21-.5)*(compact?39:53);
   const strand=path.cloneNode(false);
   strand.removeAttribute('id');strand.setAttribute('class','filament');
   strand.setAttribute('d','M-60 '+(30+dy)+'H822a75 '+(75-dy)+' 0 0 1 0 '+(150-2*dy)+'H78a75 '+(75+dy)+' 0 0 0 0 '+(150+2*dy)+'H960');
   strand.setAttribute('stroke',i%3?'#fff7bf38':'#2207203b');
   strand.style.strokeWidth=.55+rand()*1.35;
   strand.setAttribute('pathLength','1000');
   strand.style.strokeDasharray='1000';
   strand.style.strokeDashoffset=1000;
   path.parentNode.append(strand);threads.push(strand)
  }
  const move=tool('#147b78',compact?125:218);
  path.style.strokeDasharray=length;path.style.strokeDashoffset=length;
  function finish(){path.style.strokeDashoffset=0;for(const line of threads)line.style.strokeDashoffset=0;move(0,0,0,0)}
  s.clean.push(finish);
  job(690,2930,t=>{
   const u=.72*t+.28*ease(t),d=length*u,pt=path.getPointAtLength(d);
   path.style.strokeDashoffset=length-d;
   for(const line of threads)line.style.strokeDashoffset=1000*(1-u);
   move(r.x+pt.x*r.w/900,r.y+pt.y*r.h/450,-.83-1.32*Math.pow(Math.sin(Math.PI*u),4),Math.min(t*12,(1-t)*12,1))
  },finish,path.ownerSVGElement,"ribbon")
 }
 if(bg)paint(root,0,1640,color,{ground:true,rows:Math.max(10,Math.ceil(H/67)),hands:4});
 const title=find('h2');
 const head=rect(title),writer=titlePen(id),surface=title.querySelector('canvas');
 const nib=tool(headingColors[id],compact?134:232,true);
 const doneTitle=()=>{writer(1);nib(0,0,0,0)};
 s.clean.push(doneTitle);
 job(bg?510:45,1850,t=>{
  const tip=writer(t);
  if(tip)nib(head.x+tip.x*head.w/surface.width,head.y+tip.y*head.h/surface.height,-.94+.09*Math.sin(t*18),Math.min(1,t*25,(1-t)*20))
 },doneTitle,title);
 if(id==='work'){
  paint(find('.row a'),1250,520,paper);
  all('.project').forEach((card,i)=>{
   const t=1260+i*215;
   paint(card.querySelector('img,canvas.cover'),t,1870,ink,{sketch:true,rows:7,hands:2,diagonal:true,pad:0});
   paint(card.querySelector('h3'),t+520,540,paper);
   paint(card.querySelector('.try'),t+1030,590,paper);
   paint(card.querySelector('p'),t+810,690,paper,{rows:2})
  })
 }else if(id==='story'){
  paintTrail();
  all('article').forEach((article,i)=>{
   const h=article.querySelector('h3');
   h.style.opacity=0;s.clean.push(()=>h.style.opacity='');
   job(910+i*960,380,t=>h.style.opacity=ease(t),()=>h.style.opacity='',h);
   paint(article.querySelector('p'),1150+i*960,510,ink,{rows:2,pad:1})
  })
 }else if(id==='paint'){
  paint(find('p'),1290,590,ink);
  paint(find('.photos'),1400,580,ink);
  paint(find('#colors'),1510,610,blue);
  paint(find('#extras'),1580,620,ink);paint(find('label'),1660,600,ink);
  paint(find('.actions'),1800,620,blue);
  paint(pad,1220,2150,ink,{rows:12,hands:3,diagonal:true,pad:2})
 }else if(id==='repos'){
  paint(find('.row a'),530,510,ink);paint(find('.finder'),580,670,blue);paint(find('.filters'),760,630,blue);
  all('.entry').forEach((entry,i)=>paint(entry,840+i*104,540,[blue,'#148362','#de4422'][i%3],{rows:1,pad:0}));
  paint(pages,1940,480,blue)
 }else{
  all('a,#copyEmail').forEach((el,i)=>paint(el,710+i*285,660,i===0?blue:ink,{rows:2}))
 }
 // The scroll position limits how far a brush can travel offscreen.
 // Time-based motion continues naturally when the reader stops scrolling.
 function tick(now){
  if(sessions.get(id)!==s)return;
  s.frame=0;
  const {top,bottom}=root.getBoundingClientRect();
  if(document.hidden||bottom<0||top>innerHeight)return;
  const dt=s.last?Math.min(60,now-s.last):0;
  s.last=now;s.time=(s.time||0)+dt;
  let running=false,pending=false;
  for(const j of s.jobs){
   if(j.done)continue;
   const visible=innerHeight-top-j.bounds.y;
   if(visible<Math.min(45,j.bounds.h*.28)){pending=true;continue}
   let limit=clamp((visible+12)/Math.max(1,j.bounds.h));
   if(j.kind==='ground')limit=clamp((visible+55)/H);
   if(j.kind==='ribbon')limit=clamp((visible+35)/(.8*j.bounds.h));
   if(j.progress>=limit){pending=true;continue}
   running=true;
   if(s.time<j.start)continue;
   j.progress=Math.min(limit,j.progress+dt/j.duration);
   if(j.progress>=1){j.done=true;j.finish()}
   else j.draw(j.progress)
  }
  if(running)s.frame=requestAnimationFrame(tick);
  else if(!pending)stopPainting(id)
 }
 s.resume=()=>{if(!s.frame){s.last=0;s.frame=requestAnimationFrame(tick)}};
 s.resume()
}
function resumeVisible(){
 if(!document.hidden)for(const s of sessions.values())s.resume()
}
window.addEventListener('scroll',resumeVisible,{passive:true});
document.addEventListener('visibilitychange',resumeVisible);
window.addEventListener('pageshow',resumeVisible);
window.addEventListener('resize',()=>{
 for(const [id,s] of sessions)if(s.width!==innerWidth)stopPainting(id);else s.resume()
});
document.addEventListener('click',e=>{
 if(e.target.closest('input,button,a,#pad')){
  const section=e.target.closest('section,footer');
  if(section)stopPainting(section.id)
 }
},true);
