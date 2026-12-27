(()=>{
 const input=$('photoFile'),restore=$('restorePhoto'),hint=$('photoHint');
 let request=0,original;
 $('choosePhoto').onclick=()=>input.click();
 input.onchange=async()=>{
  const file=input.files[0];if(!file)return;input.value='';
  const key=++request;
  if(!/^image\/(jpeg|png|webp)$/.test(file.type)||file.size>20*1024*1024){
   hint.textContent='Choose a JPG, PNG or WebP file up to 20 MB.';return
  }
  const url=URL.createObjectURL(file),img=new Image();
  try{
   hint.textContent='Drawing your sketch…';img.src=url;await img.decode();
   if(key!==request)return;
   if(!original&&prepared)original=p.getImageData(0,0,900,900);
   stopPainting('paint');sketch(img);prepared=true;
   historyStack=[];future=[];last=null;restore.hidden=false;
   hint.textContent='Your sketch is ready. Pick a color to paint.';
   if(!reduced)pad.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}],{duration:620,easing:'ease-out'})
  }catch{hint.textContent='Could not open this image. Try another photo.'}
  finally{URL.revokeObjectURL(url)}
 };
 restore.onclick=()=>{
  ++request;historyStack=[];future=[];last=null;
  if(loaded){sketch();if(original)p.putImageData(original,0,0)}
  else{prepared=false;p.clearRect(0,0,900,900)}
  original=null;restore.hidden=true;hint.textContent='Your photo stays on this device.'
 }
})();
