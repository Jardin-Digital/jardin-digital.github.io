/* Todo el sitio se lee sin este archivo. Aquí solo hay comodidades. */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const raiz=document.documentElement;
const guarda=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const lee=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const hoy=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const llano=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();

/* Índice de entradas: se pide una sola vez y solo si hace falta */
const enlaceIndice=$('#indice'); let promesa;
const indice=()=>promesa??=fetch(enlaceIndice.href).then(r=>r.json()).then(l=>l.map(e=>({...e,u:new URL(e.u,enlaceIndice.href).href})));

/* Ajustes de lectura */
const panel=$('.panel');
if(panel){
  const caja=panel.closest('details'), a=lee('jardin-ajustes')||{};
  for(const k in a){const i=panel.querySelector(`[name=${k}][value="${a[k]}"]`);if(i)i.checked=true}
  const aplica=()=>{const n={};for(const [k,v] of new FormData(panel)){if(v){raiz.dataset[k]=v;n[k]=v}else delete raiz.dataset[k]}guarda('jardin-ajustes',n)};
  panel.addEventListener('change',aplica);
  panel.addEventListener('reset',()=>setTimeout(aplica));
  panel.addEventListener('submit',e=>e.preventDefault());
  addEventListener('click',e=>{if(caja.open&&!caja.contains(e.target))caja.open=false});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&caja.open){caja.open=false;$('summary',caja).focus()}});
}

/* Atajo: la tecla / lleva al buscador */
const irBuscar=$('[data-buscar]');
if(irBuscar)addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)){e.preventDefault();$('#q')?$('#q').focus():irBuscar.click()}});

/* Una al azar */
$('[data-azar]')?.addEventListener('click',async e=>{e.preventDefault();const h=e.currentTarget.href;try{const l=(await indice()).filter(x=>x.u!==location.href);location.href=l[Math.floor(Math.random()*l.length)].u}catch{location.href=h}});

/* Un día como hoy */
const caja=$('[data-hoy]');
if(caja)indice().then(l=>{const h=hoy();const v=l.filter(e=>e.f.slice(5)===h.slice(5)&&e.f<h);if(!v.length)return;
  for(const e of v){const li=document.createElement('li'),a=document.createElement('a');a.href=e.u;a.textContent=e.t;li.append(a,` (${e.f.slice(0,4)})`);$('ul',caja).append(li)}caja.hidden=false}).catch(()=>{});

/* Buscador */
const fb=$('[data-buscador]');
if(fb){
  const q=$('#q'), sal=$('.resultados'), est=$('.cuenta');
  const marca=(t,ps)=>{const f=document.createDocumentFragment(), l=llano(t);
    if(l.length!==t.length){f.append(t);return f}
    let i=0;while(i<t.length){let m=-1,n=0;for(const p of ps){const k=l.indexOf(p,i);if(k>=0&&(m<0||k<m)){m=k;n=p.length}}if(m<0)break;f.append(t.slice(i,m));const b=document.createElement('mark');b.textContent=t.slice(m,m+n);f.append(b);i=m+n}f.append(t.slice(i));return f};
  const busca=async()=>{
    const ps=llano(q.value).split(/\s+/).filter(p=>p.length>1); sal.replaceChildren();
    if(!ps.length){est.textContent='';return}
    let l;try{l=await indice()}catch{est.textContent='No se pudo cargar el índice. Revisa la conexión y recarga la página.';return}
    const r=l.map(e=>{const t=llano(e.t),k=llano([...e.k,...e.g,e.r].join(' ')),x=llano(e.x);let n=0;
      for(const p of ps){const s=(t.includes(p)?9:0)+(k.includes(p)?4:0)+(x.includes(p)?1:0);if(!s)return null;n+=s}return{e,n,x}}).filter(Boolean).sort((a,b)=>b.n-a.n||(a.e.f<b.e.f?1:-1));
    est.textContent=r.length?`${r.length} ${r.length===1?'entrada':'entradas'}`:`Nada con «${q.value.trim()}». Prueba con una sola palabra o con parte de ella.`;
    sal.replaceChildren(...r.map(({e})=>{
      const texto=(e.x||e.r).replace(/\s+/g,' '), i=Math.max(0,Math.min(...ps.map(p=>{const k=llano(texto).indexOf(p);return k<0?1e9:k}))), d=i>=1e9?0:Math.max(0,i-70);
      const li=document.createElement('li'),ar=document.createElement('article'),ti=document.createElement('time'),dv=document.createElement('div'),h=document.createElement('h3'),a=document.createElement('a'),p=document.createElement('p');
      ti.dateTime=e.f;ti.textContent=e.l.replace(/ de (\d{4})$/,', $1').replace(/ de /,' ');a.href=e.u;a.append(marca(e.t,ps));h.append(a);
      p.append(d?'… ':'',marca(texto.slice(d,d+200),ps),'…');dv.append(h,p);ar.append(ti,dv);li.append(ar);return li}));
  };
  let t;q.addEventListener('input',()=>{clearTimeout(t);t=setTimeout(busca,120)});
  fb.addEventListener('submit',e=>{e.preventDefault();busca()}); q.focus();
}

/* Línea de tiempo: agrupa las marcas en tramos. Se corta donde pasan 2 meses o más, o donde hay una ruptura */
function arma(marco,marcas,que='en silencio'){
  const dia=864e5, f=li=>new Date(li.dataset.fecha+'T12:00'), lados=[0,3,1,4,2], fin=[]; let a=null,ol=null,n=-1,y=0;
  const parte=(texto)=>{if(texto){const p=document.createElement('p');p.className='silencio';p.textContent=texto;fin.push(p)}
    ol=document.createElement('ol');ol.className='tramo';n++;ol.style.setProperty('--x',lados[n%5]);ol.style.setProperty('--y',-n*310+'px');fin.push(ol)};
  for(const m of marcas){
    const d=f(m), dd=a?Math.abs(d-f(a))/dia:0, meses=Math.round(dd/30.4);
    if(!a)parte();else if(meses>=2)parte(meses%12===0?(meses===12?'Un año '+que:`${meses/12} años ${que}`):`${meses} meses ${que}`);else if('ruptura'in m.dataset)parte('Una ruptura');
    if(d.getFullYear()!==y){y=d.getFullYear();const li=document.createElement('li');li.className='anio-l';li.textContent=y;li.style.setProperty('--largo',0);ol.append(li)}
    m.style.setProperty('--salto',a&&meses<2?Math.min(56,Math.round(dd*1.1))+'px':'0px');ol.append(m);a=m}
  marco.replaceChildren(...fin);
}
const flechas=marco=>marco.addEventListener('keydown',e=>{if(!/^Arrow(Up|Down)$/.test(e.key)||e.target.tagName!=='SUMMARY')return;e.preventDefault();const s=$$('summary',marco);s[s.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)]?.focus()});
for(const caja of $$('[data-linea]')){
  const marco=$('.marco',caja), marcas=$$('li',marco), est=$('[data-total]',caja)||$('.cuenta',caja), orden=$('[data-orden]',caja); let tema='',alReves=true;
  const pinta=()=>{const v=marcas.filter(m=>!tema||m.dataset.temas.split(' ').includes(tema)); if(alReves)v.reverse();
    arma(marco,v); est.textContent=`${v.length} ${v.length===1?'marca':'marcas'}`; orden.textContent=alReves?'Empezar por lo primero':'Empezar por lo último'};
  caja.addEventListener('click',e=>{const b=e.target.closest('.filtros button');if(!b)return;
    if(b===orden)alReves=!alReves;else{tema=b.dataset.tema;for(const x of $$('[data-tema]',caja))x.setAttribute('aria-pressed',x===b)}pinta()});
  caja.addEventListener('momentos',e=>{marcas.push(...e.detail.marcas);marcas.sort((a,b)=>a.dataset.fecha<b.dataset.fecha?-1:1);
    const b=document.createElement('button');b.type='button';b.dataset.tema='momentos-familia';b.setAttribute('aria-pressed','false');b.textContent=e.detail.nombre;$('[data-tema=""]',caja).after(b);pinta()});
  flechas(marco); pinta();
}

/* Banner: tres anillos rotos que giran alrededor de lo pintado */
const rumbo=$('.rumbo');
if(rumbo){
  const cv=$('canvas',rumbo), g=cv.getContext('2d'), quieto=matchMedia('(prefers-reduced-motion:reduce)');
  const P=$$('.datos-rumbo li',rumbo).map(li=>({t:li.textContent,u:$('a',li).href,...li.dataset}));
  const N=P.length;
  let act=0, yaw=.6, pit=-.35, ty=0, tp=0, W=0,H=0,D=1, arr=null, viva=false;
  const rot=(v,y,p)=>{const c=Math.cos(y),s=Math.sin(y),x=v[0]*c+v[2]*s,z=-v[0]*s+v[2]*c,C=Math.cos(p),S=Math.sin(p);return[x,v[1]*C-z*S,v[1]*S+z*C]};
  /* cada entrada es una posición distinta de los anillos */
  const apunta=i=>{ty=.55+i*1.35;tp=(i%2?-1:1)*.42;if(quieto.matches){yaw=ty;pit=tp}anda()};
  /* los anillos rodean una luz: a la derecha en pantalla ancha, arriba en el celular */
  let centro=[0,0,1];
  const ubica=()=>{const m=W<700, R=m?Math.min(W*.4,H*.25):Math.min(W*.3,H*.4); centro=[m?W/2:Math.max(W*.55,W-R-Math.max(40,W*.08)),H*(m?.33:.47),R]};

  /* el viaje: las estrellas vienen desde el centro, siempre se avanza */
  const boton=$('[data-viaje]',rumbo);
  let parado=false; try{parado=localStorage.getItem('jardin-viaje')==='no'}catch(e){}
  let aLaVista=true;
  const nueva=z=>({x:Math.random()*2-1,y:Math.random()*2-1,z,c:Math.random()<.3?'#ffe2b8':'#e4eeff'});
  const S=Array.from({length:240},()=>nueva(.08+Math.random()*.92));
  const viaja=()=>!parado&&!quieto.matches&&aLaVista&&!document.hidden&&cv.isConnected;
  const avanza=dt=>{for(let i=0;i<S.length;i++){S[i].z-=dt*.085;if(S[i].z<.08)S[i]=nueva(1)}};
  const cielo=(cx,cy,R)=>{
    const luz=g.createRadialGradient(cx,cy,0,cx,cy,R*.75);
    luz.addColorStop(0,'rgba(255,244,214,.95)');luz.addColorStop(.06,'rgba(255,222,165,.55)');luz.addColorStop(.3,'rgba(190,160,235,.16)');luz.addColorStop(1,'rgba(120,150,220,0)');
    g.fillStyle=luz;g.fillRect(cx-R,cy-R,R*2,R*2);
    const esc=Math.max(W,H)*.09,pv=parado||quieto.matches?0:1;g.lineCap='round';
    for(const s of S){const w=1.1/(s.z+.25),x=cx+s.x/s.z*esc+qx*26*w*pv,y=cy+s.y/s.z*esc+qy*18*w*pv;if(x<-9||y<-9||x>W+9||y>H+9)continue;
      const cerca=1-s.z, k=viaja()?1.035:1.001;
      g.globalAlpha=Math.min(1,cerca*1.3)*.9;g.strokeStyle=s.c;g.lineWidth=.5+cerca*cerca*2.4;
      g.beginPath();g.moveTo(x,y);g.lineTo(cx+(x-cx)*k,cy+(y-cy)*k);g.stroke()}
    g.globalAlpha=1;g.lineCap='butt'};

  /* paralaje: el fondo se mueve poco, los anillos más y las estrellas cercanas mucho */
  const im=$('.cielo',rumbo); let mx=0,my=0,qx=0,qy=0,baja=0;
  const capas=()=>{const v=parado||quieto.matches?0:1; im.style.transform=`translate3d(${(-qx*16*v).toFixed(2)}px,${(-qy*12*v+baja*.32*v).toFixed(2)}px,0) scale(1.08)`; cv.style.transform=`translate3d(0,${(baja*.16*v).toFixed(2)}px,0)`};
  rumbo.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;const b=rumbo.getBoundingClientRect();mx=(e.clientX-b.left)/b.width*2-1;my=(e.clientY-b.top)/b.height*2-1;anda()});
  rumbo.addEventListener('pointerleave',()=>{mx=my=0;anda()});
  addEventListener('scroll',()=>{if(!aLaVista)return;baja=Math.max(0,Math.min(H,scrollY-rumbo.offsetTop));capas()},{passive:true});

  const mide=()=>{const b={width:cv.offsetWidth,height:cv.offsetHeight};D=Math.min(devicePixelRatio||1,2);W=b.width;H=b.height;cv.width=W*D;cv.height=H*D;ubica();dibuja()};
  const dibuja=()=>{
    const v=parado||quieto.matches?0:1,cx=centro[0]+qx*30*v,cy=centro[1]+qy*22*v,R=centro[2];
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,W,H);cielo(cx,cy,R);
    const pr=v=>{const k=3.4/(3.4-v[2]);return[cx+v[0]*R*k,cy-v[1]*R*k,v[2]]};
    const seg=[];const linea=(a,b,w,c,al)=>seg.push({z:(a[2]+b[2])/2,a,b,w,c,al});
    /* cada anillo gira con un eje más que el anterior */
    const an=[{r:1,y:yaw*.18,p:pit*.15,e:2,roto:[[205,238],[318,326]]},{r:.86,y:yaw,p:pit*.15,e:0,roto:[[40,66],[180,187]]},{r:.72,y:yaw,p:pit,e:1,roto:[[118,150]]}];
    an.forEach((o,q)=>{const pt=(g,d,rr)=>{const t=g*Math.PI/180,c=Math.cos(t)*rr,s=Math.sin(t)*rr;return pr(rot(o.e===2?[c,s,d]:o.e===0?[d,c,s]:[c,d,s],o.y,o.p))};
      for(let k=0;k<360;k+=4){if(o.roto.some(([x,y])=>k>=x&&k<y))continue;
        for(const d of[-.035,.035])linea(pt(k,d,o.r),pt(k+4,d,o.r),1.6,'#fff',1);
        if(k%12===0)linea(pt(k,-.035,o.r),pt(k,k%36===0?.035:0,o.r),k%36===0?2:1.1,'#fff',.9)}});
    seg.sort((a,b)=>a.z-b.z);
    for(const s of seg){g.globalAlpha=s.al*(.28+.72*Math.min(1,Math.max(0,(s.z+.95)/1.5)));g.strokeStyle=s.c;g.lineWidth=s.w;g.beginPath();g.moveTo(s.a[0],s.a[1]);g.lineTo(s.b[0],s.b[1]);g.stroke()}
    g.globalAlpha=1};
  let antes=0;
  const anda=()=>{if(viva)return;viva=true;antes=0;const f=t=>{const a=ty-yaw,b=tp-pit;if(!arr){yaw+=a*.075;pit+=b*.075}qx+=(mx-qx)*.06;qy+=(my-qy)*.06;capas();
    if(viaja())avanza(antes?Math.min(.05,(t-antes)/1000):.016);antes=t;dibuja();
    if(cv.isConnected&&(arr||viaja()||Math.abs(a)+Math.abs(b)+Math.abs(mx-qx)+Math.abs(my-qy)>.002))requestAnimationFrame(f);else viva=false};requestAnimationFrame(f)};
  const rotulo=()=>{boton.hidden=quieto.matches;boton.textContent=parado?'Seguir el viaje':'Detener el viaje';boton.removeAttribute('aria-pressed')};
  boton.addEventListener('click',()=>{parado=!parado;try{localStorage.setItem('jardin-viaje',parado?'no':'si')}catch(e){}rotulo();capas();dibuja();anda()});
  rotulo();
  new IntersectionObserver(([e])=>{aLaVista=e.isIntersecting;if(aLaVista)anda()}).observe(cv);
  addEventListener('visibilitychange',()=>{if(!document.hidden)anda()});
  const fr=$('.frase',rumbo), en=$('a',fr), de=$('.de',rumbo), bs=$$('[data-paso]',rumbo);
  const di=()=>{const p=P[act];en.textContent=p.q;en.href=p.u;fr.classList.toggle('larga',p.q.length>58);const da=$('[data-entrada] a',de);$('[data-bajada]',de).hidden=!!p.l;$('[data-entrada]',de).hidden=!p.l;if(p.l){da.textContent=p.t;da.href=p.u;$('time',de).textContent=p.l}bs[0].disabled=act===0;bs[1].disabled=act===N-1};
  const va=i=>{act=Math.max(0,Math.min(N-1,i));di();apunta(act)};
  $('.mandos',rumbo).hidden=false; for(const b of bs)b.hidden=N<2; for(const b of bs)b.addEventListener('click',()=>va(act+ +b.dataset.paso));
  cv.addEventListener('pointerdown',e=>{arr={x:e.clientX,y:e.clientY,yaw,pit};cv.setPointerCapture(e.pointerId);anda()});
  cv.addEventListener('pointermove',e=>{if(!arr)return;yaw=ty=arr.yaw+(e.clientX-arr.x)*.008;pit=tp=Math.max(-1.4,Math.min(1.4,arr.pit+(e.clientY-arr.y)*.008))});
  for(const t of['pointerup','pointercancel'])cv.addEventListener(t,()=>{arr=null});
  di();new ResizeObserver(mide).observe(cv);document.fonts?.ready.then(dibuja);apunta(act);
}

/* El compendio del día: tres hojas que escoge la fecha. Se tocan o se arrastran para pasarlas; mañana hay otras */
const fd=$('[data-dia]');
if(fd){
  const C=JSON.parse($('script[type="application/json"]',fd).textContent), hoja=$('.hojas',fd), H=$$('.papel',fd), zona='America/Bogota';
  const ymd=new Intl.DateTimeFormat('en-CA',{timeZone:zona}).format(new Date()), dia=Math.floor(Date.parse(ymd+'T00:00Z')/864e5);
  H.forEach((h,k)=>{const c=C[(dia*H.length+k)%C.length];$('.vert p',h).textContent=c.ja;$('.es',h).textContent=c.es;$('.en',h).textContent=c.en;$('strong',h).textContent=c.a;$('cite',h).textContent=c.o;$('.idea',h).hidden=!c.idea;h.classList.toggle('larga',c.es.length>78)});
  const t=$('time',fd);t.dateTime=ymd;t.textContent=new Intl.DateTimeFormat('es-CO',{timeZone:zona,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
  let orden=H.map((_,k)=>k), agarre=null; const lento=matchMedia('(prefers-reduced-motion:reduce)');
  const pone=()=>{orden.forEach((k,p)=>{H[k].dataset.p=p;H[k].style.transform='';H[k].setAttribute('aria-hidden',p>0)});$('[data-cuenta]',fd).textContent=`Hoja ${orden[0]+1} de ${H.length}`};
  const pasa=l=>{const h=H[orden[0]], fin=()=>{h.classList.remove('sale');orden.push(orden.shift());pone()};if(lento.matches)return fin();h.classList.add('sale');h.style.transform=`translate(${l*115}%,-6%) rotate(${l*14}deg)`;setTimeout(fin,300)};
  hoja.addEventListener('pointerdown',e=>{const h=e.target.closest('.papel');if(!h||h.dataset.p!=='0'||e.button||h.classList.contains('sale'))return;agarre={h,x:e.clientX,d:0};h.classList.add('en-mano');h.setPointerCapture(e.pointerId)});
  hoja.addEventListener('pointermove',e=>{if(!agarre)return;agarre.d=e.clientX-agarre.x;agarre.h.style.transform=`translateX(${agarre.d}px) rotate(${agarre.d*.035}deg)`});
  hoja.addEventListener('pointerup',()=>{if(!agarre)return;const {h,d}=agarre;agarre=null;h.classList.remove('en-mano');if(Math.abs(d)<6||Math.abs(d)>70)pasa(d<0?-1:1);else h.style.transform=''});
  hoja.addEventListener('pointercancel',()=>{if(agarre){agarre.h.classList.remove('en-mano');agarre.h.style.transform='';agarre=null}});
  $('.pasa',fd).addEventListener('click',()=>pasa(1)); pone(); fd.classList.add('lista-dia');
  /* paralaje al revés que el de arriba: la galaxia sigue al cursor y sube más rápido que la página */
  const ga=$('img',fd), cu=$('.compendio',fd); let nx=0,ny=0,ox=0,oy=0,sube=0,vivo=false;
  const quieta=()=>{let p=false;try{p=localStorage.getItem('jardin-viaje')==='no'}catch(e){}return p||lento.matches};
  const mueve=()=>{const v=quieta()?0:1;ga.style.transform=`translate3d(${((ox*26)*v).toFixed(2)}px,${((oy*18+sube*70)*v).toFixed(2)}px,0) scale(1.16)`;cu.style.transform=v?`translate3d(${(-ox*7).toFixed(2)}px,${(-oy*5).toFixed(2)}px,0)`:''};
  const sigue=()=>{if(vivo)return;vivo=true;const f=()=>{ox+=(nx-ox)*.06;oy+=(ny-oy)*.06;mueve();if(ga.isConnected&&Math.abs(nx-ox)+Math.abs(ny-oy)>.002)requestAnimationFrame(f);else vivo=false};requestAnimationFrame(f)};
  const altura=()=>{const b=fd.getBoundingClientRect();if(b.bottom<0||b.top>innerHeight)return;sube=Math.max(-1,Math.min(1,(b.top+b.height/2-innerHeight/2)/innerHeight));mueve()};
  fd.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||agarre)return;const b=fd.getBoundingClientRect();nx=(e.clientX-b.left)/b.width*2-1;ny=(e.clientY-b.top)/b.height*2-1;sigue()});
  fd.addEventListener('pointerleave',()=>{nx=ny=0;sigue()}); addEventListener('scroll',altura,{passive:true}); altura();
}

/* Fotos en grande */
const fotos=$$('a[data-foto]');
if(fotos.length&&window.HTMLDialogElement){
  const d=document.createElement('dialog');d.className='visor';d.innerHTML='<img alt=""><button type="button">Cerrar</button>';document.body.append(d);
  d.addEventListener('click',()=>d.close());
  for(const a of fotos)a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();const i=$('img',d);i.src=a.href;i.alt=$('img',a).alt;d.showModal()});
}

/* YouTube: no carga nada de Google hasta que le das clic */
for(const a of $$('[data-yt]'))a.addEventListener('click',e=>{if(e.ctrlKey||e.metaKey)return;e.preventDefault();const f=document.createElement('iframe');f.src=`https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1`;f.allow='autoplay; encrypted-media; picture-in-picture';f.allowFullscreen=true;f.title=a.textContent.trim();a.replaceWith(f);f.focus()});

/* Escuchar */
const be=$('[data-escuchar]');
if(be&&'speechSynthesis'in window){
  be.hidden=false;let on=false;const para=()=>{on=false;speechSynthesis.cancel();be.textContent='Escuchar'};
  be.addEventListener('click',()=>{if(on)return para();
    const vs=speechSynthesis.getVoices(), voz=vs.find(v=>/^es[-_]CO/i.test(v.lang))||vs.find(v=>/^es[-_](MX|US|419)/i.test(v.lang))||vs.find(v=>/^es/i.test(v.lang));
    const ps=$$('p,li,h2,h3,blockquote',$('[data-cuerpo]')).filter(n=>!n.parentElement.closest('li,blockquote')).map(n=>n.textContent.trim()).filter(Boolean);
    if(!ps.length)return;on=true;be.textContent='Detener';speechSynthesis.cancel();
    ps.forEach((t,i)=>{const u=new SpeechSynthesisUtterance(t);u.lang=voz?.lang||'es-CO';if(voz)u.voice=voz;if(i===ps.length-1)u.onend=()=>on&&para();speechSynthesis.speak(u)})});
  addEventListener('pagehide',()=>speechSynthesis.cancel());
}

/* Escribir: arma el archivo y abre GitHub */
const llavero='jardin-ampliar';
for(const a of $$('[data-ampliar]'))a.addEventListener('click',()=>{try{sessionStorage.setItem(llavero,a.dataset.ampliar)}catch{}});
const esc=$('[data-escribir]');
if(esc){
  const gh=`https://github.com/${esc.dataset.repo}`, rama=esc.dataset.rama, modos=$$('[name=modo]',esc), hojas=$$('[data-modo]',esc);
  const s=t=>'"'+t.replace(/\\/g,'\\\\').replace(/"/g,'\\"')+'"', nom=t=>llano(t).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,60);
  const copia=async t=>{try{await navigator.clipboard.writeText(t);return true}catch{return false}}, abreGH=u=>window.open(u,'_blank','noopener');
  const modo=m=>{for(const h of hojas)h.hidden=h.dataset.modo!==m;for(const r of modos)r.checked=r.value===m};
  for(const r of modos)r.addEventListener('change',()=>modo(r.value));
  /* 1. nueva */
  const fe=$('[data-modo=nueva]',esc), est=$('.cuenta',fe), campos=['titulo','fecha','tags','resumen','imagen','texto'], b=lee('jardin-borrador')||{};
  for(const c of campos)fe.elements[c].value=b[c]||(c==='fecha'?hoy():'');
  fe.addEventListener('input',()=>guarda('jardin-borrador',Object.fromEntries(campos.filter(c=>c!=='fecha').map(c=>[c,fe.elements[c].value]))));
  const arma=async()=>{const d=new FormData(fe), k=(d.get('clave')||'').trim(),t=d.get('titulo').trim(),v=k=>(d.get(k)||'').trim();
    const cab=['---',`title: ${s(t)}`,`date: ${v('fecha')}`,`temas: [${d.getAll('temas').join(', ')}]`,`tags: [${v('tags').split(',').map(x=>x.trim()).filter(Boolean).map(s).join(', ')}]`,...(v('resumen')?[`resumen: ${s(v('resumen'))}`]:[]),...(v('imagen')?[`imagen: ${s(v('imagen'))}`]:[]),...(v('continua')?[`continua: ${v('continua')}`]:[]),...(k?[`cifrado: "${btoa(JSON.stringify({vueltas:VUELTAS,...await cifra({texto:v('texto')},k)}))}"`]:[]),...(d.get('borrador')?['draft: true']:[]),'---','',''].join('\n');
    return{nombre:`${v('fecha')}-${nom(t)}.md`,todo:cab+(k?'':v('texto')+'\n')}};
  fe.addEventListener('submit',async e=>{e.preventDefault();const a=await arma(), url=v=>`${gh}/new/${rama}/content/entradas?filename=${encodeURIComponent(a.nombre)}&value=${encodeURIComponent(v)}`;
    let u=url(a.todo);if(u.length>7000){await copia(a.todo);u=url('');est.textContent='El texto es largo para ir en el enlace, así que quedó copiado. Pégalo en GitHub con Ctrl+V.'}abreGH(u)});
  $('[data-copiar]',fe).addEventListener('click',async()=>{if(!fe.reportValidity())return;const a=await arma();est.textContent=await copia(a.todo)?`Copiado. El archivo se llama ${a.nombre}`:'El navegador no dejó copiar. Selecciona el texto y cópialo a mano.'});
  /* 2. ampliar */
  const fa=$('[data-modo=ampliar]',esc), ea=$('.cuenta',fa);
  fa.addEventListener('submit',async e=>{e.preventDefault();const d=new FormData(fa),f=new Date(d.get('dia')+'T12:00').toLocaleDateString('es-CO',{day:'numeric',month:'long',year:'numeric'});
    const t=`\n> [!adicion] ${f}\n`+d.get('mas').trim().split('\n').map(l=>l.trim()?'> '+l:'>').join('\n')+'\n';
    ea.textContent=await copia(t)?'Copiado. En GitHub ve al final del texto, pega con Ctrl+V y confirma.':'El navegador no dejó copiar. Copia esto a mano: '+t;
    abreGH(`${gh}/edit/${rama}/content/${d.get('cual')}`)});
  fa.elements.dia.value=hoy();
  /* 3. tema */
  const ft=$('[data-modo=tema]',esc);
  ft.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(ft),t=d.get('nombre').trim(),k=nom(t.replace(/^(de las|de los|de la|del|de el|de)\s+/i,''));
    abreGH(`${gh}/new/${rama}/content/temas/${k}?filename=_index.md&value=${encodeURIComponent(['---',`title: ${s(t)}`,...(d.get('padre')?[`padre: ${d.get('padre')}`]:[]),'---',''].join('\n'))}`)});
  let q='';try{q=sessionStorage.getItem(llavero)||'';sessionStorage.removeItem(llavero)}catch{}
  if(q){modo('ampliar');fa.elements.cual.value=q}else modo('nueva');
}
