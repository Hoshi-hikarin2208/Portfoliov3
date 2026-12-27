// Each capital is a sequence of separate graphite strokes in a 70 x 100 cell.
const capitals={
 A:'M1 99L34 1Q51 45 69 98 M13 66L56 65',
 B:'M4 1L3 99 M4 3C75 -9 78 44 9 47C84 39 87 105 4 98',
 C:'M65 14C25 -23 -7 22 5 73Q21 118 66 87',
 D:'M4 1L3 99 M4 2C90 -8 88 103 4 99',
 E:'M62 1L4 3L3 99L65 97 M5 49L53 48',
 F:'M62 1L4 3L3 99 M5 48L52 47',
 G:'M65 13C20 -23 -9 26 6 76C16 105 50 104 66 90L66 56L40 57',
 H:'M3 1L2 99 M65 0L66 98 M3 51L65 48',
 I:'M2 2L33 1 M17 3L16 98 M1 99L33 98',
 J:'M63 0L62 72Q57 118 3 90',K:'M2 0L2 99 M65 2L4 55 M27 34L66 99',
 L:'M4 1L3 99L62 97',M:'M1 99L3 2L35 62L66 1L68 98',
 N:'M3 99L4 1L64 98L66 1',
 O:'M34 1C-10 1 -10 100 34 99C79 99 78 0 34 1',
 P:'M4 99L5 2C87 -10 85 63 5 54',
 R:'M4 99L5 2C83 -9 83 56 7 51 M29 51L68 99',
 S:'M62 10C22 -17 -20 24 22 43L48 55C89 74 51 119 2 89',
 T:'M1 3L68 1 M35 3L34 99',
 U:'M3 1L4 67C6 111 64 111 65 65L66 0',
 V:'M1 2L33 99L68 1',W:'M0 2L12 99L36 32L57 98L76 1',
 X:'M2 2L65 98 M66 2L2 99',Y:'M2 1L34 51L66 1 M34 51L33 99',
 Z:'M2 3L65 1L3 98L68 97'
};
const samples=new Map();
function sampleLetter(d){
 if(samples.has(d))return samples.get(d);
 const path=document.createElementNS('http://www.w3.org/2000/svg','path');
 path.setAttribute('d',d);
 const length=path.getTotalLength(),n=Math.ceil(length/1.6);
 const points=Array.from({length:n+1},(_,i)=>path.getPointAtLength(length*i/n));
 samples.set(d,points);return points
}
function lettering(g,rows,w,h,tint,weight=12,x0=0,y0=0){
 const advance=c=>c===' '?36:c==='I'?56:c==='W'?100:91;
 const widest=Math.max(...rows.map(row=>Array.from(row).reduce((n,c)=>n+advance(c),0)));
 const sx=w/(widest+4),sy=h/(rows.length*141-13);
 const strokes=[];let total=0;
 rows.forEach((row,k)=>{
  let x=13;
  for(const c of row){
   const dy=14+k*141+1.15*Math.sin(x*.15);
   if(c!==' ')for(const d of capitals[c].split(' ' + 'M').map((v,i)=>i?'M'+v:v)){
    const pts=sampleLetter(d).map(({x:a,y:b})=>({x:x0+(x+a+(50-b)*.046)*sx,y:y0+(dy+b)*sy}));
    strokes.push({pts,at:total,last:0});total+=pts.length+5
   }
   x+=advance(c)
  }
 });
 const thick=weight*Math.min(sx,sy*1.2);
 // Paths accumulate. Draw only the fresh portion of each line on a frame.
 return t=>{
  const until=t*total;let tip;
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const part of strokes){
   if(part.at>until)break;
   const pts=part.pts,end=Math.min(pts.length-1,Math.floor(until-part.at));
   tip=pts[end];if(end<=part.last)continue;
   const path=new Path2D();path.moveTo(pts[part.last].x,pts[part.last].y);
   for(let i=part.last+1;i<=end;i++)path.lineTo(pts[i].x,pts[i].y);
   g.strokeStyle=tint;g.lineWidth=thick;g.stroke(path);
   for(let i=-7;i<=7;i++){
    g.save();g.translate(thick*i/17,thick*Math.sin(i*1.8)/2.2);
    g.lineWidth=thick*(i%2?.055:.032);g.strokeStyle=i%2?'#fcf3ce29':'#22152122';g.stroke(path);g.restore()
   }
   part.last=end
  }
  g.restore();return tip
 }
}
function pencil(g,x,y,a,tint,scale=1,alpha=1){
 g.save();g.translate(x,y);g.rotate(a);g.scale(scale,scale);g.globalAlpha=alpha;
 function shape(d,fill){g.fillStyle=fill;g.fill(new Path2D(d))}
 g.shadowColor='#25181760';g.shadowBlur=7;g.shadowOffsetY=8;
 shape('M0 0L35 -10H193Q201 -10 201 0Q201 10 193 10H35Z','#dfa266');
 g.shadowColor='transparent';
 shape('M0 0L12 -3L12 3Z',tint);
 shape('M30 -10H179V10H30L34 4L30 0L34 -5Z','#e49014');
 g.fillStyle='#ffce50';g.fillRect(33,-8,143,6);
 g.fillStyle='#a34d0d';g.fillRect(33,5,143,5);
 g.fillStyle='#513321';g.font='bold 7px monospace';g.fillText('RIVERO   •   2B',89,3);
 shape('M182 -10H195Q204 -10 204 0Q204 10 195 10H182Z','#de786b');
 const silver=g.createLinearGradient(0,-10,0,10);
 ['#938476','#fffbe8','#b1a496','#554a40'].forEach((c,i)=>silver.addColorStop(i/3,c));
 g.fillStyle=silver;g.fillRect(166,-10,19,20);g.fillRect(160,-10,3,20);g.restore()
}
const headlines={work:['THINGS','I BUILT'],repos:['ALL PROJECTS'],story:['HOW I','GOT HERE'],paint:['YOUR','TURN'],contact:['SAY HELLO']};
const headingColors={work:'#fffbea',repos:'#1238bc',story:'#d64522',paint:'#122eb4',contact:'#1432b6'};
function titlePen(id){
 const title=document.querySelector('#'+id+' h2'),canvas=title.querySelector('canvas');
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 g.clearRect(0,0,w,h);
 return lettering(g,headlines[id],w,h,headingColors[id],14)
}
function setupHeadings(){
 for(const [id,rows] of Object.entries(headlines)){
  const title=document.querySelector('#'+id+' h2'),c=document.createElement('canvas');
  c.width=Math.round(Math.max(...rows.map(row=>row.length))*180);c.height=rows.length*275;
  title.setAttribute('aria-label',rows.join(' '));c.setAttribute('aria-hidden','true');
  title.replaceChildren(c);titlePen(id)(1)
 }
}
