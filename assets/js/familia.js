/* La caja de la familia. El archivo caja.json está cifrado con AES-256 y viaja así; se abre solo aquí. */
{
const R=$('[data-familia]'), q=s=>$(s,R);
const PAL='abeja abrigo aceite acorde agosto aguja alambre alero aljibe almendra amparo ancla andén anillo anzuelo arado arcilla arena arroyo arroz asiento avena azahar azúcar balcón balsa bambú banano barca barniz barro baúl bejuco bocina bodega bolsa bombilla botón brasa brisa brújula bruma buzón cabuya cacao cadena café caimán calle camino campana canasta candela canela canoa caña caracol carbón carreta carta casco cauce cebolla cedro ceiba cereza cerro chaleco chapola charco cielo cigarra ciruela cobija cobre coco colibrí colina cometa concha corcho corneta cosecha costal cresta cristal cuaderno cuarzo cuchara cuerda cueva cumbre danza dedal diario dulce durazno eco enero escalera escoba espejo espiga espuma establo estero estrella farol feria fique flauta flecha fogón fresno fuente gaita galope ganso garza girasol globo gorrión granero grano greda grillo guadua guayaba guitarra hamaca harina helecho hierro higo hilo hoguera hoja horno huerta huevo humo iglesia isla jabón jardín jarra jazmín jengibre jinete junio labio ladera ladrillo laguna lámpara lana laurel lechuza lima limón linterna lirio lluvia loma loro luna lupa madera maíz maleta mango manta mañana mapa marea martillo mazorca melaza melón mesa miel mimbre mirla molino montaña mora morral muelle muro musgo naranja neblina nido niebla nogal nube nuez octubre ola olivo orilla orquídea oveja página paja palma paloma panela papel páramo parque patio pera perla piedra pino piñón pluma polen poncho potrero pozo pradera puente puerto quebrada queso quinua radio raíz rama ratón red regla reloj remo resina río roble roca rocío rueda ruana sábana sal salto sandía sauce semilla sendero silla sol sombrero surco tabla tambor teja tela tijera tinta tomate topacio tortuga trapiche trébol trenza trigo trompo trueno tucán turpial uva vaca vainilla valle vapor vela venado ventana verano vereda viento viga violín volcán yegua yerba yuca zapato zorro'.split(' ');
const frase=()=>{const r=new Uint32Array(6);crypto.getRandomValues(r);return[...r].map(n=>PAL[n%PAL.length]).join(' ')};
let caja=null, datos=null, dueno=false, miClave='', tipo='', sucio=false, edita=null;
const muestra=n=>{for(const s of['puerta','vacia','montaje','abierta'])q(`[data-${s}]`).hidden=s!==n};

const entra=async c=>{const r=await abreCaja(caja,c);if(!r)return false;datos=r.datos;dueno=r.dueno;miClave=limpia(c);muestra('abierta');pinta();return true};
function pinta(){
  q('.quien').textContent=datos.titulo||''; q('[data-dueno]').hidden=!dueno;
  const ms=[...datos.momentos].sort((a,b)=>a.fecha<b.fecha?-1:a.fecha>b.fecha?1:0), tipos=[...new Set(ms.map(m=>m.tipo).filter(Boolean))];
  if(tipo&&!tipos.includes(tipo))tipo='';
  q('.filtros').replaceChildren(...['',...tipos].map(t=>{const b=el('button','',t||'Todo');b.type='button';b.setAttribute('aria-pressed',t===tipo);b.onclick=()=>{tipo=t;pinta()};return b}));
  const v=ms.filter(m=>!tipo||m.tipo===tipo);
  arma(q('.marco'),v.map(m=>marcaMomento(m,datos,dueno?edicion:null)),'sin anotar');
  q('[data-abierta] .cuenta').textContent=`${v.length} ${v.length===1?'momento':'momentos'}`;
}
flechas(q('.marco'));

/* Guardar: se descarga el archivo cifrado y se sube a GitHub */
const baja=(n,o)=>{const a=el('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(o)],{type:'application/json'}));a.download=n;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)};
const guardaCaja=async()=>{const fam={...datos,momentos:datos.momentos.filter(m=>!m.reservado)};delete fam.claveFamilia;
  caja={version:1,vueltas:VUELTAS,familia:await cifra(fam,datos.claveFamilia),todo:await cifra(datos,miClave)};baja('caja.json',caja);sucio=false;
  const p=q('[data-pasos]');p.replaceChildren('Se descargó caja.json, ya cifrado. Falta subirlo: ');const a=el('a','','abre GitHub');a.href=`https://github.com/${R.dataset.repo}/upload/${R.dataset.rama}/static/familia`;a.target='_blank';a.rel='noopener';p.append(a,', arrastra el archivo y confirma con «Commit changes». Revisa que se llame exactamente caja.json.');p.hidden=false};
q('[data-guardar]').onclick=guardaCaja;
addEventListener('beforeunload',e=>{if(sucio)e.preventDefault()});

/* Añadir y editar */
const fm=q('[data-momento]');
const edicion=m=>{edita=m||null;fm.reset();if(m){$('#m-titulo').value=m.titulo;$('#m-aprox').value=m.aprox||'';$('#m-texto').value=m.texto||'';$('#m-reservado').checked=!!m.reservado;const r=fm.querySelector(`[name=tipo][value="${CSS.escape(m.tipo||'')}"]`);if(r)r.checked=true}
  $('#m-fecha').value=m?m.fecha:hoy();q('[data-borrar]').hidden=!m;fm.hidden=false;fm.scrollIntoView({block:'start'});$('#m-titulo').focus()};
q('[data-nuevo]').onclick=()=>edicion();q('[data-cancelar]').onclick=()=>{fm.hidden=true};
q('[data-borrar]').onclick=e=>{const b=e.currentTarget;if(b.dataset.seguro){datos.momentos=datos.momentos.filter(m=>m!==edita);sucio=true;fm.hidden=true;delete b.dataset.seguro;b.textContent='Borrar';pinta()}else{b.dataset.seguro=1;b.textContent='Confirmar: borrar este momento'}};
const achica=async f=>{const i=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1200/Math.max(i.width,i.height)),c=el('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);return c.toDataURL('image/webp',.8)};
fm.addEventListener('submit',async e=>{e.preventDefault();const m=edita||{};m.titulo=$('#m-titulo').value.trim();m.fecha=$('#m-fecha').value;m.aprox=$('#m-aprox').value.trim();m.texto=$('#m-texto').value.trim();m.tipo=new FormData(fm).get('tipo');m.reservado=$('#m-reservado').checked;
  const f=$('#m-foto').files[0];if(f)try{m.foto=await achica(f)}catch{q('[data-abierta] .cuenta').textContent='No pude leer esa foto. Prueba con JPG o PNG.'}
  if(!edita)datos.momentos.push(m);sucio=true;fm.hidden=true;pinta();const p=q('[data-pasos]');p.textContent='El cambio está solo en esta pantalla. Usa «Guardar cambios» para que quede.';p.hidden=false});

/* Preparar o cambiar claves */
const mo=q('[data-montaje]'), propon=()=>{$('#f-c1').value=frase();$('#f-c2').value=frase()};
const prepara=()=>{muestra('montaje');propon()};
q('[data-preparar]').onclick=prepara;q('[data-claves]').onclick=prepara;q('[data-proponer]').onclick=propon;
mo.addEventListener('submit',async e=>{e.preventDefault();const es=$('.cuenta',mo),a=limpia($('#f-c1').value),b=limpia($('#f-c2').value);
  if(a===b){es.textContent='Las dos claves tienen que ser distintas.';return}
  let d=datos;const f=$('#f-archivo').files[0];if(f)try{d=JSON.parse(await f.text());if(!Array.isArray(d.momentos))throw 0}catch{es.textContent='Ese archivo no tiene momentos. Usa el que recibiste, terminado en .json.';return}
  datos=d||{titulo:'',momentos:[]};datos.claveFamilia=a;miClave=b;dueno=true;es.textContent='Cifrando…';await guardaCaja();es.textContent='';muestra('abierta');pinta()});
q('[data-enlace]').onclick=async e=>{const b=e.currentTarget;try{await navigator.clipboard.writeText(location.href.split('#')[0]+'#k='+encodeURIComponent(datos.claveFamilia));b.textContent='Copiado: quien tenga el enlace, entra'}catch{b.textContent='El navegador no dejó copiar'}};
q('[data-cerrar]').onclick=()=>{try{localStorage.removeItem(LL)}catch{}sucio=false;location.replace(location.href.split('#')[0]);location.reload()};

/* Entrada */
const pu=q('[data-puerta]');$('#f-ver').onchange=e=>$('#f-clave').type=e.target.checked?'text':'password';
pu.addEventListener('submit',async e=>{e.preventDefault();const es=$('.cuenta',pu),c=$('#f-clave').value;es.textContent='Abriendo…';if(await entra(c)){es.textContent='';if($('#f-recordar').checked)guarda(LL,limpia(c))}else es.textContent='Esa clave no abre. Revisa las tildes y los espacios.'});
(async()=>{
  try{caja=await traeCaja(R.dataset.caja)}catch{muestra('vacia');return}
  const h=location.hash.match(/^#k=(.+)/), c=h?decodeURIComponent(h[1]):lee(LL);if(h)history.replaceState(null,'',location.pathname);
  muestra('puerta');if(c&&!await entra(c))$('.cuenta',pu).textContent='La clave guardada ya no abre. Pide la nueva.';
})();
}
