const routes=['home','work','repos','story','paint','contact'];
const featuredNames={Valley:'Everbloom','1a-Cottage':'1A Cottage',musikariV2:'Constellation Lyrics','ming-':'Little Purr Studio',studyarcade:'The Study Almanac'};
const projectTitles={...featuredNames,rizzal:'Rizal: The Power of Ideas',midnightview:'Midnight Tulip Fields',minesweeper:'Minesweeper','calcu-skill-issue':'Dahan-Dahan Calculator',hikariportfolio:'Hikari Portfolio',music_overlay:'Music Overlay','MyOwnSpace-app':'My Own Space',notepad:'Notepad'};
const named=n=>projectTitles[n]||n.replace(/[-_]+/g,' ').replace(/([a-z])([A-Z])/g,'$1 $2').replace(/\b[a-z]/g,c=>c.toUpperCase()).trim();
const catalog=[...Object.keys(featuredNames),...repositories.filter(n=>!featuredNames[n])];
const groupButtons=document.querySelectorAll('.filters button');
const groups={all:()=>true,featured:n=>!!featuredNames[n],flowers:n=>/flower|lil(y|ies)|bouquet|garden|plower|midnightview|Valley/i.test(n),tools:n=>['calcu-skill-issue','notepad','music_overlay','musikariV2','studyarcade'].includes(n)};
const search=$('query'),perPage=10;
const pages=document.querySelector('.pages');
function getRoute(){
 let [id,q]=location.hash.slice(1).split('?');
 if(!routes.includes(id))id='home';
 const params=new URLSearchParams(q);
 const term=id==='repos'?params.get('q')||'':'';
 const group=id==='repos'&&Object.hasOwn(groups,params.get('group'))?params.get('group'):'all';
 const filtered=catalog.filter(n=>groups[group](n)&&(n+' '+named(n)).toLowerCase().includes(term.trim().toLowerCase()));
 const total=Math.max(1,Math.ceil(filtered.length/perPage));
 const number=Math.min(total,Math.max(1,parseInt(params.get('page'),10)||1));
 return {id,term,filtered,total,number,group}
}
function repoLink(n,term,group="all"){
 const params=new URLSearchParams();
 if(group!=='all')params.set('group',group);
 if(n>1)params.set('page',n);
 if(term)params.set('q',term);
 return '#repos'+(params.toString()?'?'+params:'')
}
function displayRepos({filtered,number,total,term,group}){
 for(const btn of groupButtons)btn.setAttribute('aria-pressed',btn.dataset.group===group);
 if(search.value!==term)search.value=term;
 let offset=(number-1)*perPage,dir=$('directory');
 dir.replaceChildren();pages.replaceChildren();
 $('count').textContent=filtered.length?((offset+1)+'–'+Math.min(offset+perPage,filtered.length)+' of '+filtered.length):'0 matches';
 if(!filtered.length)dir.textContent='No matching projects. Try a shorter name.';
 filtered.slice(offset,offset+perPage).forEach((name,i)=>{
  const a=document.createElement('a'),index=document.createElement('small'),arrow=document.createElement('span');
  index.textContent=String(offset+i+1).padStart(2,'0');
  arrow.textContent='↗';a.className='entry';a.href='https://github.com/Hoshi-hikarin2208/'+encodeURIComponent(name);
  a.title=name;a.target='_blank';a.rel='noopener';a.append(index,document.createTextNode(named(name)),arrow);dir.append(a)
 });
 function link(text,n,label){
  let a=document.createElement('a');a.textContent=text;a.href=repoLink(n,term,group);a.setAttribute('aria-label',label);
  if(n===number)a.setAttribute('aria-current','page');pages.append(a)
 }
 if(number>1)link('←',number-1,'Previous page');
 if(total>1)for(let i=1;i<=total;i++)link(i,i,'Page '+i);
 if(number<total)link('→',number+1,'Next page')
}
setupHeadings();
const sections=routes.slice(1).map($);
const navLinks=document.querySelectorAll('header a[href^="#"]');
const seen=new Set();
function revealSection(el,force=false){
 if(!force&&seen.has(el.id))return;
 seen.add(el.id);
 el.classList.remove('waiting');
 if(el.id==='paint')preparePad();
 paintPage(el.id)
}
function scrollToSection(id,instant=false){
 $(id).scrollIntoView({block:'start',behavior:instant||reduced?'instant':'smooth'})
}
function followLink(initial=false){
 const route=getRoute();
 if(route.id==='repos'){
  stopPainting('repos');
  displayRepos(route);
  if(seen.has('repos'))paintPage('repos')
 }
 if(route.id!=='repos'&&route.id!=='home'&&seen.has(route.id))revealSection($(route.id),true);
 scrollToSection(route.id,initial)
}
for(const btn of groupButtons)btn.onclick=()=>{
 stopPainting('repos');history.replaceState(null,'',repoLink(1,search.value,btn.dataset.group));displayRepos(getRoute());
 if(!reduced)document.querySelectorAll('.entry').forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,delay:24*i,fill:'backwards'}))
};
search.addEventListener('input',()=>{
 stopPainting('repos');
 history.replaceState(null,'',repoLink(1,search.value,getRoute().group));
 displayRepos(getRoute())
});
displayRepos(getRoute());
for(const el of sections){
 el.classList.add('waiting')
}
// Observe the start of each section without intercepting wheel or touch scrolling.
document.addEventListener("focusin",e=>{const el=e.target.closest("section,footer");if(el){el.classList.remove("waiting");seen.add(el.id);stopPainting(el.id)}});
// Keep the same entry test for wheel, keyboard, anchor and touch scrolling.
function checkSection(el,bounds){
 if(document.hidden)return;
 if(bounds.top>=innerHeight-32){
  if(seen.delete(el.id)){
   stopPainting(el.id);
   el.classList.add('waiting')
  }
 }else if(bounds.bottom>0&&!seen.has(el.id)){
  revealSection(el)
 }
}
function checkViewport(){
 for(const el of sections)checkSection(el,el.getBoundingClientRect())
}
const entrances=new IntersectionObserver(entries=>{
 for(const item of entries)checkSection(item.target,item.target.getBoundingClientRect())
},{rootMargin:'0px 0px -32px 0px'});
for(const section of sections)entrances.observe(section);
document.addEventListener('visibilitychange',checkViewport);
window.addEventListener('pageshow',checkViewport);
window.addEventListener('resize',checkViewport);
let current='',scheduled=false;
function highlight(){
 scheduled=false;
 checkViewport();
 const atBottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
 let id='home';
 for(const el of sections)if(el.getBoundingClientRect().top<=innerHeight*.4)id=el.id;
 if(atBottom)id='contact';
 if(current===id)return;
 current=id;
 for(const a of navLinks){
  if(a.hash==='#'+id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current')
 }
}
window.addEventListener('scroll',()=>{
 if(!scheduled){scheduled=true;requestAnimationFrame(highlight)}
},{passive:true});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(!a||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(a.hash!==location.hash)history.pushState(null,'',a.hash);
 followLink()
});
window.addEventListener('popstate',()=>followLink(true));
if(location.hash)scrollToSection(getRoute().id,true);
highlight();
const mode=$('drawMode');
mode.onclick=()=>{
 const enabled=pad.classList.toggle('drawing');
 mode.setAttribute('aria-pressed',enabled);
 mode.textContent=enabled?'Finish finger painting':'Enable finger painting'
};
