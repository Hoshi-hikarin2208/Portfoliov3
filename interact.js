(()=>{
 $('size').oninput=()=>{$('sizeText').textContent=$('size').value+' px'};
 $('eraser').onclick=()=>{
  erasing=!erasing;$('eraser').setAttribute('aria-pressed',erasing)
 };
 $('custom').oninput=()=>{
  color=$('custom').value;erasing=false;$('eraser').setAttribute('aria-pressed',false);
  for(const c of $('colors').children)c.setAttribute('aria-pressed',false)
 };
 $('redo').onclick=()=>{
  if(!future.length)return;
  historyStack.push(p.getImageData(0,0,900,900));p.putImageData(future.pop(),0,0)
 };
 $('copyEmail').onclick=async()=>{
  const a=document.querySelector('a[href^="mailto:"]'),btn=$('copyEmail');
  try{await navigator.clipboard.writeText(a.href.slice(7));btn.textContent='Copied!'}
  catch{const range=document.createRange();range.selectNodeContents(a);range.setEnd(a.firstChild,a.href.slice(7).length);getSelection().removeAllRanges();getSelection().addRange(range);btn.textContent='Email selected'}
  setTimeout(()=>btn.textContent='Copy email',2300)
 };
 const stories=[
  'I turn my class notes into flashcards and practice quizzes in The Study Almanac.',
  'I use Java to make plugins and mods for the Minecraft servers I run.',
  'I built Everbloom so two people can meet in a garden, walk together and exchange flowers.'
 ];
 document.querySelectorAll('.story article').forEach((article,i)=>{
  const h=article.querySelector('h3'),b=document.createElement('button'),desc=article.querySelector('p'),original=desc.textContent;
  b.textContent=h.textContent;b.setAttribute('aria-expanded',false);h.replaceChildren(b);
  b.onclick=()=>{
   const expand=b.getAttribute('aria-expanded')!=='true';
   b.setAttribute('aria-expanded',expand);desc.textContent=expand?stories[i]:original;
   if(!reduced)desc.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:480,easing:'ease-out'})
  }
 });
 const dialog=$('preview'),stage=$('demo'),info=$('instructions');
 $('dismiss').onclick=()=>dialog.close();
 dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }};
 function control(title,cls,action){
  const b=document.createElement('button');b.className=cls;b.textContent=title;b.onclick=action;stage.append(b);return b
 }
 function stars(){
  const c=document.createElement('canvas');c.width=500;c.height=260;c.tabIndex=0;c.setAttribute('aria-label','Connect stars. Click or press Enter to add a star.');
  stage.append(c);
  const g=c.getContext('2d');g.fillStyle='#121638';g.fillRect(0,0,500,260);
  for(let i=0;i<135;i++){g.fillStyle='#d8ceff';g.fillRect(rand()*500,rand()*260,1.5,1.5)}
  let prev;
  function add(x,y){
   if(prev)line(g,...prev,x,y,1.6,'#76edff');
   prev=[x,y];g.fillStyle='#fff9ca';g.shadowBlur=15;g.shadowColor='#70eaff';
   g.beginPath();g.arc(x,y,4,0,tau);g.fill();g.shadowBlur=0
  }
  [[54,184],[121,97],[228,142],[303,58]].forEach(q=>add(...q));
  c.onclick=e=>{const r=c.getBoundingClientRect();add(500*(e.clientX-r.left)/r.width,260*(e.clientY-r.top)/r.height)};
  c.onkeydown=e=>{if(e.key==='Enter')add(rand()*500,rand()*260)};
  info.textContent='Tap the night sky to extend the constellation. This preview is silent.'
 }
 function field(){
  const canvas=document.createElement('canvas');canvas.width=500;canvas.height=254;canvas.tabIndex=0;
  canvas.setAttribute('aria-label','Night garden. Click or press Enter to plant a tulip.');
  const g=canvas.getContext('2d');stage.append(canvas);
  g.fillStyle='#1b1742';g.fillRect(0,0,500,254);
  g.fillStyle='#fff4c9';g.beginPath();g.arc(375,61,33,0,tau);g.fill();
  for(let i=0;i<70;i++)g.fillRect(rand()*500,rand()*125,2,2);
  function plant(x,y){
   y=Math.max(32,y);g.fillStyle='#279883';g.fillRect(x-2,y,4,255-y);
   g.fillStyle=['#ff6580','#ffa466','#b284ff','#f94e98'][Math.floor(rand()*4)];
   g.fillRect(x-8,y-8,16,12);g.fillRect(x-8,y-14,5,8);g.fillRect(x+3,y-14,5,8)
  }
  for(let i=0;i<38;i++)plant(rand()*500,144+rand()*100);
  canvas.onclick=e=>{const r=canvas.getBoundingClientRect();plant(500*(e.clientX-r.left)/r.width,254*(e.clientY-r.top)/r.height)};
  canvas.onkeydown=e=>{if(e.key==='Enter')plant(rand()*500,60+rand()*180)};
  info.textContent='Tap anywhere in the meadow to plant a tulip.'
 }
 function quiz(){
  const deck=[['What gives a webpage its structure?','HTML'],['What styles a webpage?','CSS'],['Which language powers these brushes?','JavaScript']];
  let n=0,side=0;
  function show(){
   card.textContent=deck[n][side];
   info.textContent='Card '+(n+1)+' of 3 · Tap to flip.';
   if(!reduced)card.animate([{transform:'rotateX(70deg)'},{transform:'rotateX(0)'}],220)
  }
  const card=control('','card',()=>{side=1-side;show()});
  control('Next card →','nextCard',()=>{n=(n+1)%deck.length;side=0;show()});show()
 }
 function scene(id,action,tips){
  const c=document.createElement('canvas');c.width=648;c.height=396;
  c.setAttribute('aria-hidden','true');stage.append(c);
  let step=0;
  function update(){
   const g=c.getContext('2d');g.drawImage($(id),0,0);
   if(step%2){
    if(id==='kittenCover'){
     g.fillStyle='#ff89bc';g.font='bold 52px serif';g.fillText('♥',426,120);
    }else{
     g.fillStyle='#ffe38c';g.shadowColor='#ffe38c';g.shadowBlur=20;
     for(let j=0;j<9;j++)g.fillRect(172+Math.sin(j*2)*j*5,114+j*13,8,8);
    }
   }
   info.textContent=tips[step%tips.length];step++
  }
  update();c.onclick=update;control(action,'nextCard',update)
 }
 function cottage(){scene('cottageCover','Switch the lights',['A quiet winter evening at 1A Cottage.','The tree is lit. Merry Christmas, Class 1A!'])}
 function kitten(){scene('kittenCover','Pet the kitten',['Tap to give your kitten a head pat.','Purr… your kitten feels right at home.'])}
 const demos={Valley:field,'1a-Cottage':cottage,musikariV2:stars,'ming-':kitten,studyarcade:quiz};
 document.querySelectorAll('.project').forEach(a=>{
  const repo=a.dataset.repo,source='https://github.com/Hoshi-hikarin2208/'+repo;
  const preview=document.createElement('button');preview.className='mini';
  preview.textContent='Try preview';preview.setAttribute('aria-label','Try '+a.querySelector('h3').textContent+' preview');
  const wrapper=document.createElement('article');wrapper.className='portfolio-piece';
  a.replaceWith(wrapper);wrapper.append(a,preview);
  if(repo!=='Valley'){
   const direct=document.createElement('a');direct.href=source;direct.textContent='Source ↗';
   direct.target='_blank';direct.rel='noopener';direct.className='source';wrapper.append(direct)
  }
  preview.onclick=()=>{
   $('projectTitle').textContent=a.querySelector('h3').textContent+' · Preview';
   $('source').href=source;$('openSite').href=a.href;$('openSite').hidden=repo==='Valley';
   stage.replaceChildren();demos[repo]();dialog.showModal()
  }
 });
 // A short-lived paint trace follows the pointer, without intercepting input.
 const c=$('swish'),g=c.getContext('2d');let points=[],raf=0;
 function fit(){c.width=innerWidth;c.height=innerHeight;points=[]}
 fit();window.addEventListener('resize',fit);
 function fade(now){
  g.clearRect(0,0,c.width,c.height);
  points=points.filter(q=>now-q.t<360);
  for(let i=1;i<points.length;i++){
   const v=points[i-1],u=points[i],alpha=clamp(1-(now-u.t)/360);
   if(Math.hypot(v.x-u.x,v.y-u.y)>110)continue;
   g.globalAlpha=alpha*.36;g.lineCap='round';
   for(let k=-2;k<=2;k++)line(g,v.x+k,v.y+k*2,u.x+k,u.y+k*2,Math.max(.5,alpha*2.6),u.tint)
  }
  raf=points.length?requestAnimationFrame(fade):0
 }
 document.addEventListener('pointermove',e=>{
  if(reduced||e.pointerType!=='mouse'||dialog.open||e.target.closest('button,a,input,#pad'))return;
  const tint=e.target.closest('#work')?gold:e.target.closest('#story')?'#ed4923':blue;
  points.push({x:e.clientX,y:e.clientY,t:performance.now(),tint});
  if(points.length>28)points.shift();if(!raf)raf=requestAnimationFrame(fade)
 },{passive:true})
})();
