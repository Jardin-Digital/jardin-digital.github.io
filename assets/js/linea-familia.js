/* Línea de tiempo: con la clave, los momentos de la familia se entretejen con el diario */
{const D=$('[data-llave]');if(D)(async()=>{
  let caja;try{caja=await traeCaja(D.dataset.caja)}catch{return}
  const linea=D.closest('[data-linea]'), es=$('.cuenta',D), inp=$('#l-clave');
  const entra=async c=>{const r=await abreCaja(caja,c);if(!r)return false;linea.dispatchEvent(new CustomEvent('momentos',{detail:{nombre:r.datos.titulo||'Familia',marcas:r.datos.momentos.map(m=>marcaMomento(m,r.datos))}}));D.hidden=true;return true};
  D.hidden=false;
  $('form',D).addEventListener('submit',async e=>{e.preventDefault();es.textContent='Abriendo…';const c=inp.value;if(await entra(c)){if($('#l-recordar').checked)guarda(LL,limpia(c))}else es.textContent='Esa clave no abre. Revisa las tildes y los espacios.'});
  const g=lee(LL);if(g)await entra(g);
})()}
