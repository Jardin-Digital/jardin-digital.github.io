/* Entrada con clave: el texto viaja cifrado y se abre solo aquí */
{const z=document.querySelector('[data-candado]');
if(z){
  const f=z.querySelector('form'),es=f.querySelector('.cuenta'),c=z.querySelector('[data-cuerpo]'),paq=JSON.parse(atob(z.dataset.candado));
  const limpio=t=>t.replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x])).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*(.+?)\*/g,'<em>$1</em>').replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,'<a href="$2">$1</a>').replace(/\n/g,'<br>');
  const abrir=async k=>{const o=await abre(paq,k,paq.vueltas);if(!o)return false;
    c.innerHTML=o.texto.split(/\n\s*\n/).map(b=>b.trim()).filter(Boolean).map(b=>/^#{1,6}\s/.test(b)?`<h2>${limpio(b.replace(/^#+\s+/,''))}</h2>`:/^-{3,}$/.test(b)?'<hr>':/^[-*]\s/.test(b)?`<ul>${b.split(/\n(?=[-*]\s)/).map(l=>`<li>${limpio(l.replace(/^[-*]\s+/,''))}</li>`).join('')}</ul>`:/^>/.test(b)?`<blockquote><p>${limpio(b.replace(/^>\s?/gm,''))}</p></blockquote>`:`<p>${limpio(b)}</p>`).join('');
    f.hidden=true;c.hidden=false;return true};
  f.addEventListener('submit',async e=>{e.preventDefault();const k=f.elements.clave.value;es.textContent='Abriendo…';if(await abrir(k)){es.textContent='';c.tabIndex=-1;c.focus();if(f.elements.recordar.checked)guarda(LL,limpia(k))}else es.textContent='Esa clave no abre. Revisa las tildes y los espacios.'});
  f.hidden=false;const k=lee(LL);if(k)abrir(k);
}}
