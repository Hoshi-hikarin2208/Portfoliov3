// Pixel-art covers, drawn on the same grid as the profile cartridges.
function cartridge(id,number,title,colors,illustrate){
 const g=document.getElementById(id).getContext('2d');
 function block(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 block(0,0,648,396,'#0b0d2b');block(12,12,624,372,colors[0]);block(12,12,624,12,colors[2]);
 for(let i=0;i<7;i++)block(36,42+i*32,576,32,colors[1+i%3]);
 block(36,266,576,12,'#090e26');block(36,278,576,6,colors[3]);
 function sparkle(x,y,c){block(x-3,y-12,6,24,c);block(x-12,y-3,24,6,c)}
 g.fillStyle=colors[3];g.font='bold 45px monospace';g.fillText(number,55,99);
 g.fillStyle='#fff3c7';g.font='bold 44px monospace';g.textAlign='center';g.fillText(title,324,356,552);
 illustrate(g,block,sparkle)
}
cartridge('starsCover','03','CONSTELLATION',['#24194c','#17163f','#312663','#553c81','#50dfec'],(g,b,s)=>{
 for(let i=0;i<72;i++)b(50+(i*253)%544,55+i*57%180,3,3,'#969bdc');
 const dots=[[90,206],[180,110],[266,173],[340,80],[426,154],[535,94]];
 dots.forEach(([x,y],i)=>{
  if(i){const [a,z]=dots[i-1];for(let j=0;j<32;j++)b(a+Math.floor((x-a)*j/32),z+Math.floor((y-z)*j/32),4,4,'#82c2ff')}
 });
 dots.forEach(([x,y],i)=>s(x,y,i%2?'#fff6b8':'#58fbff'));
 for(let i=0;i<70;i++){const h=8+Math.round(3+Math.sin(i*.33)*Math.cos(i*.5)*4)*5;b(45+i*8,264-h,5,h,'#a77af4')}
});
cartridge('gardenCover','01','EVERBLOOM',['#2d1b43','#553163','#924678','#f99880','#fdd787'],(g,b,s)=>{
 for(let k=0;k<18;k++)b(36,42+12*k,576,12,'hsl('+(273+k*6)+' 55% '+(39+k*2.7)+'%)');
 for(let k=-6;k<=6;k++){let r=Math.round(Math.sqrt(40-k*k))*7;b(331-r,120+k*7,r*2,7,'#ffeb9f')}
 for(let i=0;i<72;i++){
  const y=149+Math.round(16*Math.sin(i/8)+10*Math.sin(i/5));b(36+i*8,y,8,266-y,'#622b62');
  const t=184+Math.round(10*Math.cos(i/4));b(36+i*8,t,8,266-t,'#173748')
 }
 for(let i=0;i<92;i++){
  const x=42+i*167%556,y=187+i*31%74;
  b(x,y,3,266-y,'#59aa90');b(x-3,y-4,10,8,['#ff708f','#ffe9be','#fbad55','#bc85ff'][i%4])
 }
 s(168,88,'#fff0cd');s(486,113,'#fff0cd')
});
cartridge('cottageCover','02','1A COTTAGE',['#182642','#14203b','#23375c','#35517b','#efbf68'],(g,b,s)=>{
 for(let i=0;i<110;i++)b(40+211*i%565,42+53*i%186,4,4,'#e8f0fa');
 b(36,226,576,40,'#c8e3ff');b(277,151,178,85,'#a55242');b(404,85,22,56,'#96453b');
 for(let i=0;i<12;i++){b(356-i*9,71+i*7,20+i*18,9,'#603141');b(348-i*9,71+i*7,18,10,'#fff5dd');b(367+i*9,71+i*7,18,10,'#fff5dd')}
 b(346,178,40,57,'#562a37');
 for(const x of [294,403]){b(x,176,34,32,'#ffda6e');b(x+15,176,4,32,'#995340');b(x,190,34,4,'#995340')}
 b(164,196,19,42,'#77483c');
 for(let j=0;j<3;j++)for(let k=0;k<8;k++)b(165-7*k,99+38*j+7*k,19+14*k,9,'#0f7561');
 s(172,93,'#ffda60');s(496,111,'#fff')
});
cartridge('kittenCover','04','PURR STUDIO',['#392346','#271c3e','#462a56','#603761','#fbb4cb'],(g,b,s)=>{
 const cat=['XX            XX','XPXX        XXPX','XPPXXXXXXXXXXPPX','XPWWWWWWWWWWWWPX','XWWWWWWWWWWWWWWX','XWWWXXWWWWXXWWWX','XWWWXXWWWWXXWWWX','XWPPWWWP PWWPPWX','XWWWWWXWXWWWWWWX',' XWWWWWWWWWWWWX ','  XXXXXXXXXXXX  '];
 cat.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!==' ')b(196+16*x,65+16*y,16,16,{X:'#221932',P:'#ff91ac',W:'#fff1d8'}[v])}));
 s(154,172,'#fccd65');s(512,110,'#ff92be');s(561,202,'#fff')
});
cartridge('studyCover','05','STUDY ALMANAC',['#123343','#102e45','#15485c','#1b5a69','#53f3cf'],(g,b,s)=>{
 b(198,102,252,136,'#55ded1');b(210,90,228,132,'#19324a');
 for(const x of [222,330]){
  b(x,82,96,130,'#fff4cd');
  for(let j=0;j<5;j++)b(x+12,109+j*17,66-j%2*12,6,'#7d9594')
 }
 b(390,82,18,74,'#ee895d');s(129,175,'#62e7cc');s(507,90,'#ffc852');s(564,207,'#fff')
});
