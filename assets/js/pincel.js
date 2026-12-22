/* Pincel: convierte una imagen en una pintura de trazos. Corre en el navegador y en Node.
   pintar(rgba, ancho, alto, {semilla, fondo, avance}) devuelve otro rgba del mismo tamaño.
   Con «fondo», el fondo se pinta suelto y con brocha ancha, y la imagen (con transparencia) va encima. */
function pintar(src,W,H,op={}){
  const N=W*H, semilla=op.semilla||7, avance=op.avance||(()=>{}), esc=Math.sqrt(N/1.6e6);
  let S=(semilla*2654435761)>>>0||1;
  const az=()=>{S^=S<<13;S>>>=0;S^=S>>>17;S^=S<<5;S>>>=0;return S/4294967296}, camp=()=>az()+az()+az()+az()-2;
  const hs=(x,y,s)=>{let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h&0xffffff)/0xffffff};
  const ns=(x,y,s)=>{const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);const a=hs(i,j,s),b=hs(i+1,j,s),c=hs(i,j+1,s),d=hs(i+1,j+1,s);return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v};
  const fb=(x,y,s)=>.6*ns(x,y,s)+.27*ns(x*2.03,y*2.03,s+7)+.13*ns(x*4.1,y*4.1,s+13);
  const G=1.6, lut=new Float32Array(256);for(let i=0;i<256;i++)lut[i]=Math.pow(i/255,G);
  const lee=(src,k,f,sm)=>{const R=new Float32Array(N*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const qx=Math.min(W-1,Math.max(0,x+(fb(x*f,y*f,sm+1)-.5)*k*2|0)),qy=Math.min(H-1,Math.max(0,y+(fb(x*f+7,y*f,sm+2)-.5)*k*2|0)),p=(qy*W+qx)*4,o=(y*W+x)*3;R[o]=lut[src[p]];R[o+1]=lut[src[p+1]];R[o+2]=lut[src[p+2]]}return R};
  const caja=(A,B,r,ch)=>{r=Math.max(1,Math.round(r));const T=new Float32Array(A.length),w=2*r+1;
    for(let c=0;c<ch;c++){for(let y=0;y<H;y++){let s=0;const b=y*W;for(let i=-r;i<=r;i++)s+=A[(b+Math.min(W-1,Math.max(0,i)))*ch+c];for(let x=0;x<W;x++){T[(b+x)*ch+c]=s/w;s+=A[(b+Math.min(W-1,x+r+1))*ch+c]-A[(b+Math.max(0,x-r))*ch+c]}}
      for(let x=0;x<W;x++){let s=0;for(let i=-r;i<=r;i++)s+=T[(Math.min(H-1,Math.max(0,i))*W+x)*ch+c];for(let y=0;y<H;y++){B[(y*W+x)*ch+c]=s/w;s+=T[(Math.min(H-1,y+r+1)*W+x)*ch+c]-T[(Math.max(0,y-r)*W+x)*ch+c]}}}return B};
  const des=(A,sg,ch=3)=>{const B=new Float32Array(A.length);caja(A,B,sg*.85,ch);caja(B,B,sg*.85,ch);return caja(B,B,sg*.85,ch)};
  /* hacia dónde va el trazo: sigue los bordes de las cosas, y donde no hay bordes, una corriente suave */
  const rumbo=(R,s1,s2,umb)=>{const D=des(R,s1*esc),J=new Float32Array(N*3);
    for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const o=(y*W+x)*3;let a=0,b=0,c=0;for(let q=0;q<3;q++){const gx=D[o+3+q]-D[o-3+q],gy=D[o+W*3+q]-D[o-W*3+q];a+=gx*gx;b+=gx*gy;c+=gy*gy}J[o]=a;J[o+1]=b;J[o+2]=c}
    const Jb=des(J,s2*esc),A2=new Float32Array(N*2),inc=(hs(semilla,3,9)-.5)*.9;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x),e=Jb[o*3]-Jb[o*3+2],f=2*Jb[o*3+1],m=Math.hypot(e,f),w=m/(m+umb/esc),th=Math.atan2(f,e)+Math.PI,ph=2*(inc+(fb(x*.0021/esc,y*.0021/esc,semilla+5)-.5)*3.2);A2[o*2]=w*Math.cos(th)+(1-w)*Math.cos(ph);A2[o*2+1]=w*Math.sin(th)+(1-w)*Math.sin(ph)}return A2};
  const F=des(lee(op.fondo||src,op.fondo?70*esc:26*esc,.0032/esc,semilla+20),(op.fondo?20:12)*esc), C=des(F,30*esc), Z=new Float32Array(N).fill(.5);
  const sst=(a,b,x)=>{let t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)};
  const off=new Float32Array(260),ca=new Float32Array(260),cl=new Float32Array(260),PX=new Float32Array(1400),PY=new Float32Array(1400),PA=new Float32Array(1400);
  let hechos=0;
  /* una capa: R lo que se quiere ver, A2 la dirección, M la máscara (o null), suelta: los trazos no se detienen en los bordes */
  const capa=(R,A2,M,pasos,suelta)=>pasos.forEach(([w0,L0,T,op0,tol,ru],np)=>{
    const w=w0*esc,L=Math.min(1380,L0*esc),B=suelta?R:des(R,Math.max(1,w*.14)),st=w*.52,cel=[];
    for(let y=st/2;y<H;y+=st)for(let x=st/2;x<W;x+=st)cel.push(x+(az()-.5)*st,y+(az()-.5)*st);
    for(let i=cel.length/2-1;i>0;i--){const j=az()*(i+1)|0;let t=cel[i*2];cel[i*2]=cel[j*2];cel[j*2]=t;t=cel[i*2+1];cel[i*2+1]=cel[j*2+1];cel[j*2+1]=t}
    for(let q=0;q<cel.length;q+=2){
      const x0=Math.min(W-1,Math.max(0,cel[q]))|0,y0=Math.min(H-1,Math.max(0,cel[q+1]))|0;
      if(M&&M[y0*W+x0]<128)continue;
      if(T>0){let er=0;for(let k=0;k<5;k++){const xx=Math.min(W-1,Math.max(0,x0+(k===1?-1:k===2?1:0)*st*.4))|0,yy=Math.min(H-1,Math.max(0,y0+(k===3?-1:k===4?1:0)*st*.4))|0,o=(yy*W+xx)*3;er+=Math.abs(C[o]-B[o])+Math.abs(C[o+1]-B[o+1])+Math.abs(C[o+2]-B[o+2])}
        if(er/5<T&&az()>ru)continue}
      else if(suelta&&np>1&&ns(x0*.0036/esc,y0*.0036/esc,semilla+50+np)<.5)continue;
      /* en lo suelto, el color viene de un poco más allá: así las franjas se mezclan */
      let o0=(y0*W+x0)*3;if(suelta){const dx=Math.min(W-1,Math.max(0,x0+camp()*30*esc))|0,dy=Math.min(H-1,Math.max(0,y0+camp()*52*esc))|0;o0=(dy*W+dx)*3}
      const jt=(suelta?.05:.045)*camp(),hu=.022*camp(),c0=B[o0]*(1+jt)+hu,c1=B[o0+1]*(1+jt)+.012*camp(),c2=B[o0+2]*(1+jt)-hu;
      const media=L*(.6+.4*az())/2;let n=0;const pasa=az()<.16?w*.42:w*.1;
      const lado=(sg)=>{let x=x0,y=y0,a=null,r=[],fuera=0;for(let k=0;k<media;k++){const xi=x|0,yi=y|0;if(xi<0||yi<0||xi>=W||yi>=H)break;const p=(yi*W+xi);let b=.5*Math.atan2(A2[p*2+1],A2[p*2]);if(a===null)a=sg>0?b:b+Math.PI;else{let d=b-a;d=Math.atan2(Math.sin(d),Math.cos(d));if(d>1.571)d-=Math.PI;else if(d<-1.571)d+=Math.PI;a+=d*(suelta?.035:.09)}
          if(!suelta&&(k&1)===0){if((M&&M[p]<128)||(k>w*.35&&Math.abs(B[p*3]-c0)+Math.abs(B[p*3+1]-c1)+Math.abs(B[p*3+2]-c2)>tol*3)){fuera+=2;if(fuera>pasa)break}}
          r.push(x,y,a);x+=Math.cos(a);y+=Math.sin(a)}return r};
      const at=lado(-1),ad=lado(1);for(let i=at.length-3;i>=3;i-=3){PX[n]=at[i];PY[n]=at[i+1];PA[n++]=at[i+2]+Math.PI}for(let i=0;i<ad.length&&n<1399;i+=3){PX[n]=ad[i];PY[n]=ad[i+1];PA[n++]=ad[i+2]}
      if(n<5)continue;
      const nb=Math.min(250,Math.max(4,w*1.12|0)),lum=(suelta?.085:.05)*camp(),sd=az()*999,rev=az()<.5;
      for(let b=0;b<nb;b++){const u=(b+.5)/nb*2-1;off[b]=u;ca[b]=(.45+.55*az())*(1-Math.pow(Math.abs(u),7));cl[b]=.065*camp()}
      const hw=w*.5;
      for(let k=0;k<n;k++){let t=k/n;if(rev)t=1-t;const pf=op0*sst(0,.07,t)*(1-sst(.72,1,t));if(pf<.02)continue;const s=Math.sin(PA[k]),co=Math.cos(PA[k]),kk=(rev?n-k:k)*.012/esc+sd,um=.62-.25*t;
        for(let b=0;b<nb;b++){const dry=1-sst(um,um+.33,ns(b*.55+sd,kk,3)),o=pf*ca[b]*dry;if(o<.02)continue;
          const qx=PX[k]-s*off[b]*hw,qy=PY[k]+co*off[b]*hw,ix=qx|0,iy=qy|0;if(ix<0||iy<0||ix>=W-1||iy>=H-1||qx<0||qy<0)continue;const u=qx-ix,v=qy-iy,e=lum+cl[b],f=1+e,g=e*.26;
          for(let m=0;m<4;m++){const oo=o*((m&1)?u:1-u)*((m>>1)?v:1-v);if(oo<.004)continue;const p=(iy+(m>>1))*W+ix+(m&1),p3=p*3;C[p3]+=(c0*f+g-C[p3])*oo;C[p3+1]+=(c1*f+g-C[p3+1])*oo;C[p3+2]+=(c2*f+g-C[p3+2])*oo;Z[p]+=(ca[b]-Z[p])*oo}}}
    }
    avance(Math.min(1,++hechos/8.01));
  });
  capa(F,rumbo(F,10,34,1.2e-6),null,[[150,760,0,.62],[80,470,0,.66],[34,300,0,.7],[13,190,0,.8]],true);
  {let base=src,M=null;
    if(op.fondo){base=new Uint8ClampedArray(N*4);M=new Uint8Array(N);
      for(let i=0;i<N*4;i+=4){const k=src[i+3]/255;for(let q=0;q<3;q++)base[i+q]=src[i+3]>127?src[i+q]:op.fondo[i+q];base[i+3]=src[i+3]}}
    const kk=8*esc,ff=.012/esc,R=new Float32Array(N*3);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const qx=Math.min(W-1,Math.max(0,x+(fb(x*ff,y*ff,semilla+1)-.5)*kk*2|0)),qy=Math.min(H-1,Math.max(0,y+(fb(x*ff+7,y*ff,semilla+2)-.5)*kk*2|0)),p=(qy*W+qx)*4,o=(y*W+x);R[o*3]=lut[base[p]];R[o*3+1]=lut[base[p+1]];R[o*3+2]=lut[base[p+2]];if(M)M[o]=base[p+3]}
    /* luz desigual dentro de cada cosa, para que ningún color quede plano */
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const o=(y*W+x)*3,l=1+(fb(x*.006/esc,y*.006/esc,semilla+33)-.5)*.62,t=(fb(x*.004/esc,y*.004/esc,semilla+44)-.5)*.13;R[o]=R[o]*l+t*R[o];R[o+1]*=l;R[o+2]=R[o+2]*l-t*R[o+2]}
    const A2=rumbo(R,4,15,2.2e-5);
    capa(R,A2,M,op.fondo?[[46,230,.02,.88,.09,.5],[24,140,.05,.9,.08,.12],[12,90,.06,.92,.065,.06],[7,52,.075,.95,.06,.03]]:[[40,220,.085,.85,.09,.1],[20,120,.085,.9,.075,.05],[10,70,.09,.92,.06,.03],[6,42,.11,.95,.055,.01]],false)}
  const out=new Uint8ClampedArray(N*4);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=y*W+x,x1=x<W-1?p+1:p,x2=x?p-1:p,y1=y<H-1?p+W:p,y2=y?p-W:p,l=1-(Z[x1]-Z[x2]+Z[y1]-Z[y2])*.13,g=(hs(x,y,77)-.5)*.022;
    for(let q=0;q<3;q++)out[p*4+q]=(Math.pow(Math.max(0,C[p*3+q]),1/G)*l+g)*255+.5;out[p*4+3]=255}
  return out;
}
if(typeof module!=='undefined')module.exports={pintar};
