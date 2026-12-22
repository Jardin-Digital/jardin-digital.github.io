/* La caja de la familia: abrir, cifrar y dibujar momentos. AES-256; la clave nunca sale del navegador */
const VUELTAS=1000000, LL='jardin-familia';
const te=new TextEncoder(), td=new TextDecoder();
const b64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)s+=String.fromCharCode(...u.subarray(i,i+32768));return btoa(s)};
const de64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const limpia=c=>c.normalize('NFC').trim().toLowerCase().replace(/\s+/g,' ');
const llave=async(c,sal,it)=>crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:sal,iterations:it},await crypto.subtle.importKey('raw',te.encode(limpia(c)),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
const cifra=async(o,c)=>{const sal=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));return{sal:b64(sal),iv:b64(iv),dato:b64(await crypto.subtle.encrypt({name:'AES-GCM',iv},await llave(c,sal,VUELTAS),te.encode(JSON.stringify(o))))}};
const abre=async(p,c,it)=>{try{return JSON.parse(td.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:de64(p.iv)},await llave(c,de64(p.sal),it),de64(p.dato))))}catch{return null}};
const traeCaja=async r=>{const x=await fetch(new URL(r,enlaceIndice.href).href,{cache:'no-cache'});if(!x.ok)throw 0;return x.json()};
/* devuelve {datos, dueno} o null si la clave no abre */
const abreCaja=async(caja,c)=>{const t=caja.todo&&await abre(caja.todo,c,caja.vueltas);if(t)return{datos:t,dueno:true};const f=await abre(caja.familia,c,caja.vueltas);return f?{datos:f,dueno:false}:null};
const edad=(nace,f)=>{if(!nace)return'';const a=new Date(nace+'T12:00'),b=new Date(f+'T12:00');let m=(b.getFullYear()-a.getFullYear())*12+b.getMonth()-a.getMonth();if(b.getDate()<a.getDate())m--;if(m<0)return'';const y=Math.floor(m/12),r=m%12,x=[];if(y)x.push(y===1?'1 año':`${y} años`);if(r)x.push(r===1?'1 mes':`${r} meses`);return x.join(' y ')||'recién nacido'};
const larga=f=>new Date(f+'T12:00').toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const marcaMomento=(m,datos,editar)=>{const li=el('li','momento');li.dataset.fecha=m.fecha;li.dataset.temas='familia momentos-familia';li.style.setProperty('--largo',Math.min(100,Math.max(20,(m.texto||'').length/2.2)));
  const d=el('details'),s=el('summary'),t=el('time','',m.aprox||larga(m.fecha));t.dateTime=m.fecha;const e=edad(datos.nace,m.fecha);if(e)t.append(el('br'),el('small','',e));
  s.append(t,' ',el('strong','',m.titulo));if(m.reservado)s.append(' ',el('span','borrador','Reservado'));
  const c=el('div','dentro');if(m.foto&&/^data:image\/(webp|jpeg|png);base64,/.test(m.foto)){const i=el('img');i.src=m.foto;i.alt='';c.append(i)}
  for(const p of(m.texto||'').split(/\n+/).filter(Boolean))c.append(el('p','',p));
  if(editar){const b=el('button','','Editar');b.type='button';b.onclick=()=>editar(m);c.append(b)}
  d.append(s,c);li.append(d);return li};
