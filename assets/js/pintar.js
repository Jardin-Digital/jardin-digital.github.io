/* Pintar una foto: todo ocurre en el navegador */
{const R=$('[data-pintar]'), en=$('#p-foto'), es=$('.cuenta',R), ba=$('progress',R), cv=$('canvas',R), otra=$('[data-otra]',R), baja=$('[data-baja]',R), g=cv.getContext('2d');
let img=null,nombre='pintura',ob=null;
const pinta=()=>{ob?.terminate();const k=Math.min(1,1600/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k);
  cv.width=w;cv.height=h;g.drawImage(img,0,0,w,h);const px=g.getImageData(0,0,w,h).data;cv.hidden=false;ba.hidden=false;ba.value=0;otra.hidden=baja.hidden=true;es.textContent='Pintando…';
  ob=new Worker(R.dataset.obrero);
  ob.onmessage=e=>{if(e.data.r){g.putImageData(new ImageData(e.data.r,w,h),0,0);ba.hidden=true;otra.hidden=false;es.textContent='Lista.';ob.terminate();
      cv.toBlob(b=>{const x=b.type==='image/webp'?'webp':'png';if(baja.href)URL.revokeObjectURL(baja.href);baja.href=URL.createObjectURL(b);baja.download=`${nombre}.${x}`;baja.hidden=false;es.textContent=`Lista. En la entrada escribe imagen: "${nombre}.${x}"`},'image/webp',.84)}
    else ba.value=e.data.v};
  ob.onerror=()=>{ba.hidden=true;es.textContent='No se pudo pintar esta foto. Prueba con una más pequeña.'};
  ob.postMessage({px,w,h,semilla:1+Math.random()*1e6|0},[px.buffer])};
en.addEventListener('change',async()=>{const f=en.files[0];if(!f)return;nombre=llano(f.name.replace(/\.[^.]+$/,'')).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'pintura';
  try{img=await createImageBitmap(f,{imageOrientation:'from-image'});pinta()}catch{es.textContent='No pude leer ese archivo. Usa una foto JPG o PNG.'}});
otra.addEventListener('click',pinta);}
