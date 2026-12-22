
onmessage=e=>{const{px,w,h,semilla}=e.data;const r=pintar(px,w,h,{semilla,avance:v=>postMessage({v})});postMessage({r},[r.buffer])};
