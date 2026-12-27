// The preview, browser printout and PDF share A4 coordinates in points.
function makeLayout(data,projects,fonts,picture,design='studio',crop={}){
 const studio=design==='studio',classic=design==='classic';
 const theme=studio?['#112649','#1645b8','#2a3e5a','#ebf1ff']:classic?['#183a35','#216055','#283f39','#eaf2ea']:['#402238','#9a3751','#42303c','#f9edf0'];
 const [navy,blueInk,slate,tint]=theme;

 const sheets=[[]];let sheet=sheets[0],y=34;
 let left=40;
 const width=515;
 function rect(x,y,w,h,color){sheet.push({rule:true,x,y,w,h,color})}
 function txt(text,x,y,size,bold=false,color=navy,link=''){
  sheet.push({text,x,y,size,bold,color,link,serif:classic&&bold})
 }
 function rule(y,h=1,color=blueInk){sheet.push({rule:true,x:left,y,w:width,h,color})}
 function wrap(text,size,bold,max=width){
  let out=[];
  const measure=s=>Array.from(s).reduce((a,c)=>a+fonts[classic&&bold&&fonts[2]?2:+bold].widthOfTextAtSize(c,size),0);
  for(let row of text.trim().split('\n')){
   let line='';
   for(let word of row.trim().split(/\s+/)){
    const combined=line?line+' '+word:word;
    if(measure(combined)<=max){line=combined;continue}
    if(line)out.push(line);line='';
    for(let c of word){
     if(measure(line+c)>max){out.push(line);line=''}
     line+=c
    }
   }
   if(line)out.push(line)
  }
  return out
 }
 function room(n){
  if(y+n<=802)return;
  sheet=[];sheets.push(sheet);y=40;
  txt(data.name.slice(0,55),left,y,11,true,blueInk);txt(String(sheets.length),535,y,10,true,slate);
  rule(y+20);y+=39
 }
 function para(text,size=10.8,bold=false,color=slate,link='',max=width,lh=15.2){
  for(const row of wrap(text,size,bold,max)){room(lh);txt(row,left,y,size,bold,color,link);y+=lh}
 }
 function heading(label,reserve=45){
  room(32+reserve);y+=10;
  if(studio){
   rect(left,y+1,4,12,blueInk);txt(label.toUpperCase(),left+11,y,11,true,blueInk);
   rect(left+151,y+6,width-151,.65,'#c3cfe8')
  }else if(classic){
   txt(label,left,y-1,14,true,navy);
   rect(left,y+16,width,.7,'#ac925b')
  }else{
   rect(left,y-3,width,19,tint);
   txt(label.toUpperCase(),left+8,y+1,10,true,blueInk);
  }
  y+=23
 }
 const cap=picture?349:width;
 const photoX=classic?left:411;
 if(studio){
  rect(0,0,595.28,8,blueInk);
  rect(0,8,595.28,picture?187:153,tint);
  rect(40,32,44,4,blueInk)
 }else if(classic){
  rect(left,19,width,1,navy);rect(left,22,width,.5,'#ac925b')
 }else{
  rect(0,0,12,842,blueInk);rect(left,29,65,4,blueInk)
 }
 if(picture){
  if(!classic)rect(photoX+5,39,144,144,studio?'#bdcbeb':'#e4bdc8');
  rect(photoX-1,33,146,146,classic?'#ac925b':'#ffffff');
  sheet.push({photo:true,x:photoX,y:34,w:144,h:144,crop:{...crop}})
 }
 if(classic&&picture)left=207;
 y=picture?48:43;
 para(data.name,classic?26:23,true,navy,'',cap,28);
 y+=3;para(data.role,12.5,true,blueInk,'',cap,16);
 y+=10;
 const contact=[data.location,data.email,data.phone].filter(Boolean).join('   |   ');
 para(contact,10.2,false,slate,'',cap,15);
 const git=data.github.replace(/^https?:\/\/github.com\//i,'').replace(/^@/,'').replace(/\/+$/,'');
 if(git)para('github.com/'+git,10.2,false,blueInk,'https://github.com/'+git,cap,15);
 if(data.site)para(data.site.replace(/^https?:\/\//,''),10.2,false,blueInk,/^https?:\/\//i.test(data.site)?data.site:'https://'+data.site,cap,15);
 left=40;
 y=Math.max(picture?195:162,y+9);
 if(classic)rule(y-4,1,navy);
 if(data.summary){heading('Profile');para(data.summary)}
 if(data.skills){heading('Technical skills');para(data.skills)}
 if(projects.length){
  heading('Selected projects',53);
  for(const {repo,title,description} of projects){
   const lines=wrap(description,10.6,false).length;
   room(21+Math.min(9,lines)*14);
   para(title||repo,11.5,true,navy,git?'https://github.com/'+git+'/'+encodeURIComponent(repo):'',width,16);
   para(description,10.6,false,slate,'',width,15);y+=8
  }
 }
 if(data.experience||data.duties){heading('Experience',48);para(data.experience,11.5,true,navy,'',width,16);para(data.duties)}
 if(data.degree||data.school||data.year){
  heading('Education',33);para(data.degree,11.5,true,navy,'',width,16);
  para([data.school,data.year].filter(Boolean).join('   |   '))
 }
 return sheets
}
function printable(value){
 return String(value).replace(/[\u0000-\u0009\u000b-\u001f]/g,' ').trim()
}
async function makePdf(sheets,picture){
 const {PDFDocument,StandardFonts,rgb,PDFName,PDFString}=PDFLib;
 const doc=await PDFDocument.create(),fonts=await Promise.all([doc.embedFont(StandardFonts.Helvetica),doc.embedFont(StandardFonts.HelveticaBold),doc.embedFont(StandardFonts.TimesRomanBold)]);
 const image=picture?await doc.embedJpg(picture):null;
 for(const sheet of sheets){
  const page=doc.addPage([595.28,841.89]),links=[];
  for(const o of sheet){
   const x=o.x,top=841.89-o.y;
   if(o.photo){
    const {pushGraphicsState,popGraphicsState,rectangle,clip,endPath}=PDFLib;
    const {zoom=1,px=.5,py=.5}=o.crop;
    const scale=144*zoom/Math.min(image.width,image.height);
    const w=image.width*scale,h=image.height*scale;
    page.pushOperators(pushGraphicsState(),rectangle(x,top-144,144,144),clip(),endPath());
    page.drawImage(image,{x:x-(w-144)*px,y:top-h+(h-144)*py,width:w,height:h});
    page.pushOperators(popGraphicsState());continue
   }
   const color=rgb(...o.color.slice(1).match(/../g).map(h=>parseInt(h,16)/255));
   if(o.rule){page.drawRectangle({x,y:top-o.h,width:o.w,height:o.h,color});continue}
   const font=fonts[o.serif?2:+o.bold],y=top-o.size*.87;
   page.drawText(o.text,{x,y,font,color,size:o.size});
   if(o.link){
    const annotation=doc.context.obj({Type:'Annot',Subtype:'Link',Rect:[x,y-3,x+font.widthOfTextAtSize(o.text,o.size),top+1],Border:[0,0,0],A:{S:'URI',URI:PDFString.of(new URL(o.link).href)}});
    links.push(doc.context.register(annotation))
   }
  }
  if(links.length)page.node.set(PDFName.of('Annots'),doc.context.obj(links))
 }
 return doc.save()
}
