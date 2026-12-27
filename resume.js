(async()=>{
 const id=n=>document.getElementById(n);
 const doc=await PDFLib.PDFDocument.create();
 const fonts=await Promise.all(['Helvetica','Helvetica-Bold','Times-Bold'].map(n=>doc.embedFont(n)));
 let design='studio';
 const crop=()=>({zoom:Number(id('zoom').value)/100,px:Number(id('px').value)/100,py:Number(id('py').value)/100});
 const templateButtons=document.querySelectorAll('[data-template]');
 for(const btn of templateButtons)btn.onclick=()=>{
  design=btn.dataset.template;
  id('originalLink').href='Renze-Rivero-'+(design==='studio'?'Resume':design)+'.pdf?v=12';
  for(const option of templateButtons)option.setAttribute('aria-pressed',option===btn);
  id('designName').textContent=btn.textContent+' · Live preview';
  refresh()
 };
 const values={...profileData},fields={},edits={};
 let selection=[],picture=initialPhoto,sheets=[],pending=0,hasUnicode=false;
 for(const name of repositories){
  const [title,description]=highlights[name]||[name,''];
  edits[name]={repo:name,title,description}
 }
 function field(parent,label,obj,key,rows=0){
  const l=document.createElement('label'),input=document.createElement(rows?'textarea':'input');
  if(rows)input.rows=rows;
  l.textContent=label;l.append(input);parent.append(l);input.value=obj[key]||'';
  input.oninput=()=>{obj[key]=input.value;refresh()};
  return input
 }
 const dataGroups={
  personal:[['Full name','name'],['Role','role'],['Location','location'],['Email','email'],['Phone (optional)','phone'],['GitHub username','github'],['Portfolio URL','site']],
  profile:[['Summary','summary',5],['Skills','skills',6]],
  experience:[['Experience title','experience'],['What you did','duties',5],['Degree','degree'],['School (optional)','school'],['Study status or dates','year']]
 };
 for(const [group,items] of Object.entries(dataGroups))for(const [label,key,n] of items)fields[key]=field(id(group),label,values,key,n);
 function renderList(){
  id('list').replaceChildren();
  for(const [i,key] of selection.entries()){
   const box=document.createElement('article');id('list').append(box);
   const a=document.createElement('a');a.href='https://github.com/Hoshi-hikarin2208/'+key;a.target='_blank';a.rel='noopener';a.textContent=key+' ↗';box.append(a);
   const btn=(label,fn)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{fn();renderList();refresh()};box.append(b)};
   if(i)btn('Move up',()=>{[selection[i-1],selection[i]]=[selection[i],selection[i-1]]});
   btn('Remove',()=>selection.splice(i,1));
   field(box,'Project title',edits[key],'title');
   field(box,'Description',edits[key],'description',4)
  }
  id('add').replaceChildren(new Option('Choose a project…',''));
  for(const repo of repositories)if(!selection.includes(repo))id('add').append(new Option(repo,repo))
 }
 id('add').onchange=e=>{if(!e.target.value)return;selection.push(e.target.value);renderList();refresh();id('list').lastChild.querySelector('textarea').focus()};
 function focus(name){
  const [role,summary,items]=focusData[name];values.role=fields.role.value=role;values.summary=fields.summary.value=summary;
  selection=items.slice();
  document.querySelectorAll('[data-focus]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.focus===name));
  renderList();refresh()
 }
 document.querySelectorAll('[data-focus]').forEach(b=>b.onclick=()=>focus(b.dataset.focus));
 function refresh(){cancelAnimationFrame(pending);pending=requestAnimationFrame(render)}
 function render(){
  cancelAnimationFrame(pending);hasUnicode=false;
  const clean=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,printable(v)]));
  const fm=fonts.map(f=>({widthOfTextAtSize(s,size){try{return f.widthOfTextAtSize(s,size)}catch{hasUnicode=true;return size}}}));
  sheets=makeLayout(clean(values),selection.map(k=>clean(edits[k])),fm,picture,design,crop());
  id('sheets').replaceChildren();
  for(const sheet of sheets){
   const page=document.createElement('article');page.className='page';
   for(const o of sheet){
    let el=document.createElement(o.photo?'img':o.link?'a':'span');
    if(o.photo){
     el=document.createElement('div');el.className='portrait';
     const image=document.createElement('img');image.src=picture;image.alt='Résumé headshot';
     position(image,o.crop);el.append(image)
    }
    if(o.serif)el.style.fontFamily='Times New Roman,serif';
    if(o.link){el.href=o.link;el.target='_blank';el.rel='noopener'}
    if(o.text){el.textContent=o.text;el.style.fontSize=o.size/5.95+'cqw';el.style.fontWeight=o.bold?'bold':'normal';el.style.color=o.color}
    else{el.style.width=o.w/5.9528+'%';el.style.height=o.h/8.4189+'%';el.style.background=o.color||'transparent'}
    el.style.left=o.x/5.9528+'%';el.style.top=o.y/8.4189+'%';page.append(el)
   }
   id('sheets').append(page)
  }
  id('total').textContent='A4 · '+sheets.length+(sheets.length===1?' page':' pages');
  id('notice').textContent=hasUnicode?'For these characters, choose Print and select Save as PDF.':''
 }
 function position(el,values){
  const {zoom,px,py}=values;
  el.style.width=el.style.height=zoom*100+'%';
  el.style.objectPosition=(px*100)+'% '+(py*100)+'%';
  el.style.left=(1-zoom)*px*100+'%';el.style.top=(1-zoom)*py*100+'%'
 }
 function thumbnail(){
  const box=id('thumb');box.replaceChildren();box.hidden=!picture;
  if(picture){
   const img=document.createElement('img');img.src=picture;img.alt='Current photo';
   position(img,crop());box.append(img)
  }
  id('remove').hidden=!picture;id('pick').textContent=picture?'Replace photo':'Add photo'
 }
 function updatePhoto(src,vertical,msg){
  picture=src;id('zoom').value=100;id('px').value=50;id('py').value=vertical;
  id('photoStatus').textContent=msg;thumbnail();render()
 }
 for(const key of ['zoom','px','py'])id(key).oninput=()=>{thumbnail();refresh()};
 id('original').onclick=()=>updatePhoto(initialPhoto,5,'GitHub photo restored.');
 id('pick').onclick=()=>id('image').click();
 id('image').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  const url=URL.createObjectURL(file);
  try{
   if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1024*1024)throw Error();
   const img=new Image();img.src=url;await img.decode();
   const c=document.createElement('canvas'),ratio=Math.min(1,2400/Math.max(img.width,img.height));
   c.width=Math.max(1,Math.round(img.width*ratio));c.height=Math.max(1,Math.round(img.height*ratio));
   const g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
   updatePhoto(c.toDataURL('image/jpeg',.95),50,'Photo added. Use Adjust framing to center your face.');
   id('framing').open=true
  }catch{id('photoStatus').textContent='Choose a JPG, PNG or WebP up to 20 MB.'}finally{URL.revokeObjectURL(url)}
 };
 id('remove').onclick=()=>updatePhoto('',50,'Photo removed. Restore it under Adjust framing.');
 thumbnail();
 id('restore').onclick=()=>{if(confirm('Discard your edits and restore the original résumé?'))location.reload()};
 id('print').onclick=async()=>{
  render();await Promise.all(Array.from(document.querySelectorAll('.portrait img'),img=>img.decode().catch(()=>{})));window.print()
 };
 id('download').onclick=async()=>{
  render();if(hasUnicode){window.print();return}
  try{
   const bytes=await makePdf(sheets,picture),url=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
   const link=document.createElement('a');link.href=url;link.download=(values.name.trim().replace(/[^a-z0-9]+/gi,'-')||'Portfolio')+'-Resume.pdf';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)
  }catch{id('notice').textContent='PDF export failed. Use Print and choose Save as PDF.'}
 };
 focus('web');render()
})().catch(()=>{document.getElementById('notice').textContent='The editor could not load. Refresh this page or open the prepared résumé.'})
