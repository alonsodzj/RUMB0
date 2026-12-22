/* Vectores y dibujo del globo en WebGL2, sin librerías. Radio de la Tierra = 1. */
const Vec={
 ll:(la,lo)=>{la*=Math.PI/180;lo*=Math.PI/180;const c=Math.cos(la);return[c*Math.cos(lo),c*Math.sin(lo),Math.sin(la)]},
 dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
 add:(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],
 mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
 norm:a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
 ang:(a,b)=>Math.atan2(Math.hypot(...Vec.cross(a,b)),Vec.dot(a,b)),
 slerp(a,b,t){const w=Vec.ang(a,b);if(w<1e-7)return a.slice();const s=Math.sin(w);return Vec.norm(Vec.add(Vec.mul(a,Math.sin((1-t)*w)/s),b,Math.sin(t*w)/s))},
 // vector tangente en n con rumbo h (0 = norte, pi/2 = este)
 rumbo(n,h){const e=Vec.norm(Math.hypot(n[0],n[1])<1e-6?[0,1,0]:[-n[1],n[0],0]),no=Vec.cross(n,e);return Vec.add(Vec.mul(no,Math.cos(h)),e,Math.sin(h))},
 rumboDe(n,t){const e=Vec.norm([-n[1],n[0],0]),no=Vec.cross(n,e);return Math.atan2(Vec.dot(t,e),Vec.dot(t,no))}
};
const Globo=(()=>{
const cv=document.getElementById('gl'),gl=cv.getContext('webgl2',{antialias:true,alpha:false,stencil:true,powerPreference:'high-performance'});
if(!gl)return null;
const COM=`#version 300 es
precision highp float;
uniform vec3 E;uniform float c0;
// el mapa son dos grises planos, sin luces ni texturas
const vec3 MAR=vec3(.148,.156,.172),TIERRA=vec3(.41,.424,.45);
`;
const LN=`uniform mat4 VP;`;
/* compila todos los programas sin esperar y los comprueba juntos al final: el navegador puede hacerlo en paralelo */
const pend=[];
function prog(v,f,at){const p=gl.createProgram(),hs=[];for(const[t,s]of[[gl.VERTEX_SHADER,COM+v],[gl.FRAGMENT_SHADER,COM+f]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h);hs.push(h)}
 at.forEach((a,i)=>gl.bindAttribLocation(p,i,a));gl.linkProgram(p);const P={p,u:{},hs};pend.push(P);return P}
function cierra({p,u,hs}){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(hs.map(h=>gl.getShaderInfoLog(h)).join('')+gl.getProgramInfoLog(p));
 for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const k=gl.getActiveUniform(p,i).name;u[k]=gl.getUniformLocation(p,k)}}
const FULL=`out vec2 s;void main(){s=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(s,0.,1.);}`;
const RAY=`in vec2 s;out vec4 o;uniform vec3 R,U,F;uniform vec4 lente;vec3 rayo(){return normalize(F+R*(s.x-lente.z)*lente.x+U*(s.y-lente.w)*lente.y);}`;
const pCielo=prog(FULL,RAY+`
float h1(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.72)))*43758.5);}
void main(){vec3 d=rayo();float b=dot(E,d),q=b*b-c0;
 if(q>0.&&b<0.){o=vec4(MAR,1.);return;}
 float h=b<0.?sqrt(max(dot(E,E)-b*b,1.))-1.:sqrt(dot(E,E))-1.;vec3 g=floor(d*170.);float e=step(.9972,h1(g))*smoothstep(.5,.0,length(fract(d*170.)-.5));
 o=vec4(vec3(.047,.051,.058)+e*vec3(.42)+vec3(.198,.208,.225)*exp(-h*30.),1.);}`,[]);
const pTierra=prog(LN+`in vec3 p;out vec3 w;void main(){w=p;gl_Position=VP*vec4(p-E,1.);}`,`in vec3 w;out vec4 o;uniform float aparece;
void main(){if(dot(w,E)<.9995)discard;o=vec4(TIERRA,aparece);}`,['p']);
const pLinea=prog(LN+`in vec4 a,b;uniform vec2 px;uniform float ancho,corte;out vec3 w;out float u;
void main(){vec3 A=a.xyz-E,B=b.xyz-E;vec4 P=VP*vec4(A,1.),Q=VP*vec4(B,1.);float z=1e-5;u=0.;w=a.xyz;
 if((P.w<z&&Q.w<z)||(corte>.5&&a.w!=b.w)){gl_Position=vec4(2.,2.,2.,1.);return;}
 if(P.w<z)P=mix(P,Q,(z-P.w)/(Q.w-P.w));if(Q.w<z)Q=mix(Q,P,(z-Q.w)/(P.w-Q.w));
 vec2 e=(Q.xy/Q.w-P.xy/P.w)*px;float L=length(e);e=L>1e-4?e/L:vec2(1.,0.);vec2 k=vec2(-e.y,e.x);
 int i=gl_VertexID;float x=(i==1||i==2||i==4)?1.:0.,y=(i==2||i==4||i==5)?1.:-1.;
 vec4 c=x>.5?Q:P;c.xy+=(k*y+e*(x*2.-1.)*.35)*ancho/px*c.w;gl_Position=c;w=x>.5?b.xyz:a.xyz;u=mix(a.w,b.w,x);}`,
 `in vec3 w;in float u;out vec4 o;uniform vec4 col;uniform vec2 rango;uniform float raya;
void main(){if(dot(w,E)<.9998||(rango.y>rango.x&&(u<rango.x||u>rango.y)))discard;if(raya>0.&&fract(u*raya)>.55)discard;float ra=(dot(normalize(w),E)-1.)/length(w-E);o=vec4(col.rgb,col.a*smoothstep(.004,.06,ra));}`,['a','b']);
/* círculo translúcido sobre el globo: zona.xyz es el centro y zona.w el radio en cuerda. El borde se suaviza en un píxel */
const pZona=prog(FULL,RAY+`uniform vec4 zona,col;
void main(){vec3 d=rayo();float b=dot(E,d),q=b*b-c0,l=length(E+d*(c0/(-b+sqrt(max(q,0.))))-zona.xyz),w=max(fwidth(l),1e-7);
 if(q<=0.||b>0.)discard;o=vec4(col.rgb,col.a*clamp((zona.w-l)/w+.5,0.,1.));}`,[]);
/* tinte.a > 0: color liso, para la sombra. L: dirección de la luz, fija respecto a la pantalla */
const pAvion=prog(LN+`in vec3 p,nor;uniform mat4 M;out vec3 n;void main(){n=mat3(M)*nor;gl_Position=VP*(M*vec4(p,1.));}`,
 `in vec3 n;out vec4 o;uniform vec4 tinte;uniform vec3 L;uniform float vis;void main(){o=tinte.a>0.?tinte:vec4(vec3(.965,.972,.985)*(.70+.33*max(dot(normalize(n),L),0.)),vis);}`,['p','nor']);

/* --- datos --- */
const buf=(d,t=gl.ARRAY_BUFFER,u=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(t,b);gl.bufferData(t,d,u);return b};
function vao(f){const a=gl.createVertexArray();gl.bindVertexArray(a);const r=f();gl.bindVertexArray(null);return{a,...r}}
/* Bloques: el mapa viene ordenado por cercanía, así que cada tramo seguido del búfer ocupa una zona pequeña
   y se puede descartar entero cuando queda fuera de cámara o tras el horizonte. b: centro, radio, cos y sen del ángulo */
function bloques(n,tam,puntos){const N=Math.ceil(n/tam),b=new Float64Array(N*6);for(let k=0;k<N;k++){const a=k*tam,z=Math.min(n,a+tam);let x=0,y=0,w=0,r=0;
  puntos(a,z,(p,q,s)=>{x+=p;y+=q;w+=s});const l=Math.hypot(x,y,w)||1;x/=l;y/=l;w/=l;puntos(a,z,(p,q,s)=>{r=Math.max(r,(p-x)**2+(q-y)**2+(s-w)**2)});
  // el arco entre dos puntos se separa de la cuerda: pequeño margen; radio en cuerda, r=2 sen(ang/2)
  r=Math.min(2,Math.sqrt(r)*1.02+1e-5);const g=2*Math.asin(r/2);b.set([x,y,w,r,Math.cos(g),Math.sin(g)],k*6)}
 return{n,tam,N,b,v:new Int32Array(2*N+2),nv:0}}
const pl=new Float64Array(16);
function planos(){const m=1+24/Math.min(W,H);for(let i=0;i<4;i++){const f=i>>1,s=i&1?-1:1,o=i*4;let l=0;for(let k=0;k<3;k++){pl[o+k]=m*VP[k*4+3]+s*VP[k*4+f];l+=pl[o+k]**2}pl[o+3]=Math.sqrt(l)}}
/* deja en o.v los tramos [inicio, fin) visibles, uniendo los contiguos */
function criba(o){const{b,N,n,tam,v}=o,[ex,ey,ez]=cam.E,em=Math.hypot(ex,ey,ez);let c=0,fin=-1;
 for(let k=0;k<N;k++){const i=k*6,x=b[i],y=b[i+1],z=b[i+2],r=b[i+3],co=(x*ex+y*ey+z*ez)/em;
  if(co<b[i+4]&&(co*b[i+4]+Math.sqrt(Math.max(0,1-co*co))*b[i+5])*em<.9995)continue;
  const p=x-ex,q=y-ey,s=z-ez;let d=0;for(;d<16;d+=4)if(pl[d]*p+pl[d+1]*q+pl[d+2]*s<-r*pl[d+3])break;if(d<16)continue;
  if(k-fin<=1&&c)v[c-1]=Math.min(n,(k+1)*tam);else{v[c++]=k*tam;v[c++]=Math.min(n,(k+1)*tam)}fin=k}
 o.nv=c}
/* paso: 16 = tira de puntos seguidos, 32 = tramos sueltos. bl: instancias por bloque */
function lineas(datos,{din,paso=16,bl}={}){return vao(()=>{const b=buf(datos,gl.ARRAY_BUFFER,din?gl.DYNAMIC_DRAW:gl.STATIC_DRAW),q=paso/4,n=paso===32?datos.length/8:datos.length/4-1;for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,paso,16*i);gl.vertexAttribDivisor(i,1)}
 return{b,n,paso,bl:bl&&bloques(n,bl,(a,z,f)=>{for(let i=a;i<z;i++){const o=i*q;f(datos[o],datos[o+1],datos[o+2]);if(paso===32||datos[o+3]===datos[o+7])f(datos[o+4],datos[o+5],datos[o+6])}})}})}
/* números en texto: 91 símbolos, de 1, 2 o 4 caracteres (ver herramientas/ordena-mapa.js) */
function lector(s){let i=0;const c=()=>{const k=s.charCodeAt(i++);return k>92?k-36:k-35};return()=>{const a=c();return a<80?a:a<90?80+(a-80)*91+c():(c()*91+c())*91+c()}}
const zz=u=>u&1?-(u+1)/2:u/2;
function punto(f,o,x,y){const la=y/360*Math.PI/180,lo=x/180*Math.PI/180,c=Math.cos(la);f[o]=c*Math.cos(lo);f[o+1]=c*Math.sin(lo);f[o+2]=Math.sin(la)}
function tiras(s,sn){const L=lector(s),Q=lector(sn),f=[],p=[0,0,0];let x=0,y=0,id=0;for(let i=0;i<sn.length;){const n=Q();i+=n<80?1:n<990?2:4;for(let j=0;j<n;j++){x+=zz(L());y+=zz(L());punto(p,0,x,y);f.push(p[0],p[1],p[2],id)}id++}return new Float32Array(f)}
let tierra=null,front=null,tMapa=0;
/* malla recorrida de vecino en vecino: 0 nada, 1 el lado es costa, 2 vértice nuevo, 2+k vértice de hace k */
function mapa(M){const I=lector(M.i),C=lector(M.v),xy=new Int32Array(M.nv*2),f=new Float32Array(M.nv*3),ix=new Uint32Array(M.nt*3),pila=new Int32Array(2*M.nt+64);
 let n=0,t=0,ux=0,uy=0;
 const nuevo=(x,y)=>{x+=zz(C());y+=zz(C());xy[2*n]=x;xy[2*n+1]=y;punto(f,3*n,x,y);return n++};
 while(t<ix.length){let s=0;const r=[0,0,0];for(let k=0;k<3;k++){const q=I();r[k]=q?n-q:nuevo(ux,uy);ux=xy[2*r[k]];uy=xy[2*r[k]+1];ix[t++]=r[k]}
  pila[s++]=r[0];pila[s++]=r[1];pila[s++]=r[1];pila[s++]=r[2];pila[s++]=r[2];pila[s++]=r[0];
  while(s){const b=pila[--s],a=pila[--s],q=I();if(q<2)continue;
   const k=q===2?nuevo(xy[2*b],xy[2*b+1]):n+2-q;ix[t++]=a;ix[t++]=b;ix[t++]=k;pila[s++]=a;pila[s++]=k;pila[s++]=k;pila[s++]=b}}
 tierra=vao(()=>{buf(f);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0);buf(ix,gl.ELEMENT_ARRAY_BUFFER);
  return{n:ix.length,bl:bloques(ix.length,1536,(a,z,g)=>{for(let i=a;i<z;i++){const o=3*ix[i];g(f[o],f[o+1],f[o+2])}})}});
 front=lineas(tiras(M.b,M.bn),{bl:128});tMapa=performance.now()}
const libres=lineas(new Float32Array(4*2048),{din:true});

/* Avión comercial genérico, reducido a lo imprescindible y de un solo tono: fuselaje, alas en flecha, dos motores y cola.
   Medidas en metros, con las proporciones de un A320: x a la derecha del eje, d desde el morro, z desde el eje del fuselaje.
   Al final pasa a unidades: largo 2,1 */
const LARGO=2.1,avion=(()=>{const K=LARGO/37.57,v=[];
 // une anillos con el mismo número de puntos; suaviza las aristas de menos de 60 grados y orienta las caras hacia fuera
 const pieza=an=>{const N=an[0].length,P=an.map(r=>r.map(([x,d,z])=>[x*K,(18.8-d)*K,z*K])),ca=[],en=P.map(r=>r.map(()=>[]));let vol=0;
  for(let i=0;i+1<P.length;i++)for(let j=0;j<N;j++){const q=(j+1)%N;for(const t of[[[i,j],[i,q],[i+1,q]],[[i,j],[i+1,q],[i+1,j]]]){const[A,B,C]=t.map(([a,b])=>P[a][b]),n=Vec.cross(Vec.add(B,A,-1),Vec.add(C,A,-1));if(Math.hypot(...n)<1e-9)continue;vol+=Vec.dot(A,n);const f={t,n,u:Vec.norm(n)};ca.push(f);for(const[a,b]of t)en[a][b].push(f)}}
  const s=vol<0?-1:1;for(const f of ca)for(const[a,b]of f.t){let m=[0,0,0];for(const e of en[a][b])if(Vec.dot(e.u,f.u)>.5)m=Vec.add(m,e.n,s);v.push(...P[a][b],...Vec.norm(m))}};
 const aro=(x,d,z,w,h,N)=>Array.from({length:N},(_,j)=>{const a=j/N*2*Math.PI;return[x+Math.sin(a)*w,d,z+Math.cos(a)*h]});
 // fuselaje: d, semiancho, techo, suelo
 pieza([[0,.02,-.3,-.34],[.12,.55,.25,-.88],[.6,1.12,.85,-1.4],[1.6,1.6,1.45,-1.8],[3.2,1.9,1.95,-2.03],[5.5,1.975,2.07,-2.07],[23.5,1.975,2.07,-2.07],[28,1.8,2.07,-1.4],[33,1.1,1.85,0],[36.8,.35,1.45,.85],[37.57,.02,1.2,1.15]].map(([d,w,t,b])=>aro(0,d,(t+b)/2,w,(t-b)/2,20)));
 // ala, timón y motores. est: distancia al eje, borde de ataque, cuerda, altura. La última estación redondea la punta
 const PE=[[1,0],[.6,.5],[.25,.55],[0,0],[.25,-.4],[.6,-.3]],plano=(est,g,f)=>pieza([...est,est.at(-1)].map((e,i)=>PE.map(([c,t])=>f(e[0],e[1]+(i===est.length?.5:c)*e[2],e[3]+(i===est.length?0:t*g*e[2])))));
 for(const s of[-1,1]){const lado=(x,d,z)=>[s*x,d,z];
  plano([[0,12.2,6.9,-1.1],[6.4,15.5,3.9,-.6],[17.2,21.1,1.7,.4],[17.8,21.9,.8,.45]],.12,lado);
  plano([[0,31.1,4.1,.8],[5.8,34.7,1.7,1.4],[6.2,35.3,.8,1.45]],.1,lado);
  pieza([[11.9,.05],[11.9,1.05],[12.5,1.25],[14.5,1.2],[16.6,.7],[16.6,.05]].map(([d,r])=>aro(s*5.75,d,-2,r,r,14)))}
 plano([[1.5,29.2,5.8,0],[7.2,34.1,2.3,0],[7.6,34.8,1.2,0]],.09,(z,d,t)=>[t,d,z]);
 return vao(()=>{buf(new Float32Array(v));for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,12*i)}return{n:v.length/6}})})();

/* --- cámara --- */
let W=1,H=1,esc=1,velado=false,VP=new Float32Array(16),cam=null;
function talla(){const d=Math.min(devicePixelRatio||1,2)*esc*(velado?.5:1);W=innerWidth;H=innerHeight;const w=Math.round(W*d),h=Math.round(H*d);if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}}
const M=(x,y,z,t)=>new Float32Array([...x,0,...y,0,...z,0,...t,1]);
function camara(k){ // k: T objetivo unitario, alto, dist, cab (rumbo), inc (inclinación), sx, sy
 const n=k.T,h=Vec.rumbo(n,k.cab),ce=Math.cos(k.inc),se=Math.sin(k.inc),D=k.dist;
 const F=Vec.norm(Vec.add(Vec.mul(h,ce),n,-se)),U=Vec.norm(Vec.add(Vec.mul(n,ce),h,se)),R=Vec.cross(F,U);
 // relativo al punto del suelo para no perder precisión de cerca
 const r=Vec.add(Vec.mul(n,k.alto),F,-D),E=Vec.add(n,r),c0=2*Vec.dot(n,r)+Vec.dot(r,r);
 const ty=Math.tan((W<H?52:40)*Math.PI/360),tx=ty*W/H,cerca=Math.max(D*.04,1e-6),lejos=D+3.2,A=-(lejos+cerca)/(lejos-cerca),B=-2*lejos*cerca/(lejos-cerca);
 const v=(i)=>[R[i],U[i],-F[i]];for(let i=0;i<3;i++){const[a,b,c]=v(i);VP[i*4]=a/tx-k.sx*c;VP[i*4+1]=b/ty-k.sy*c;VP[i*4+2]=A*c;VP[i*4+3]=-c}VP[12]=0;VP[13]=0;VP[14]=B;VP[15]=0;
 cam={E,r,n,c0,R,U,F,tx,ty,sx:k.sx,sy:k.sy,D,alt:c0/(Math.sqrt(1+c0)+1)};return cam}
function proy(p){const q=[p[0]-cam.E[0],p[1]-cam.E[1],p[2]-cam.E[2]],w=VP[3]*q[0]+VP[7]*q[1]+VP[11]*q[2];if(w<=0||Vec.dot(p,cam.E)<.9999)return null;
 return[(VP[0]*q[0]+VP[4]*q[1]+VP[8]*q[2])/w*W/2+W/2,H/2-(VP[1]*q[0]+VP[5]*q[1]+VP[9]*q[2])/w*H/2,w]}
/* Largo del avión en píxeles, 0 tras el horizonte. Tamaño normal sobre el mapa: KM_AVION.
   Al alejarse se agranda respecto al mapa hasta 6 veces y ahí se queda: desde ese tope encoge igual que el globo, sin mínimo en pantalla.
   Al acercarse encoge respecto al mapa en la misma proporción que la distancia, así que en píxeles se mantiene y nunca llena la pantalla.
   La curva es una S en logaritmo de la distancia que dura 1,5 veces ln 6: en su centro (MEDIO) la pendiente es justo 1 y enlaza
   con el tramo cercano sin escalón. Como nunca pasa de 1, en píxeles jamás crece al alejarse */
const KM_AVION=120,TOPE=6,MEDIO=.652;
function aumento(d){const x=Math.log(d/MEDIO)/Math.log(TOPE);if(x<=0)return TOPE**(.5+x);const t=Math.min(1,.5+x/1.5);return TOPE**(t*t*(3-2*t))}
function largoAvion(p){const q=proy(p);return q?KM_AVION/6371*aumento(q[2])*H/(2*cam.ty*q[2]):0}
/* unidades del modelo para que mida px píxeles en p */
const escalaAvion=(p,px)=>px?px*proy(p)[2]*cam.ty*2/H/LARGO:0;
/* punto del globo bajo un píxel */
function toca(x,y){const a=(x/W*2-1-cam.sx)*cam.tx,b=(1-y/H*2-cam.sy)*cam.ty,d=Vec.norm(Vec.add(Vec.add(cam.F,cam.R,a),cam.U,b)),m=Vec.dot(cam.E,d),q=m*m-cam.c0;return q<0||m>0?null:Vec.norm(Vec.add(cam.E,d,cam.c0/(-m+Math.sqrt(q))))}
function usa(P){gl.useProgram(P.p);const u=P.u;u.E&&gl.uniform3fv(u.E,cam.E);u.c0&&gl.uniform1f(u.c0,cam.c0);u.VP&&gl.uniformMatrix4fv(u.VP,false,VP);
 if(u.lente){gl.uniform4f(u.lente,cam.tx,cam.ty,cam.sx,cam.sy);gl.uniform3fv(u.R,cam.R);gl.uniform3fv(u.U,cam.U);gl.uniform3fv(u.F,cam.F)}return u}
function traza(o,col,ancho,{corte=0,rango=[0,0],raya=0,n=o.n}={}){const u=pLinea.u;gl.uniform2f(u.px,W/2,H/2);gl.uniform1f(u.ancho,ancho/2);gl.uniform1f(u.corte,corte);gl.uniform4fv(u.col,col);gl.uniform2fv(u.rango,rango);gl.uniform1f(u.raya,raya);gl.bindVertexArray(o.a);
 if(!o.bl){gl.drawArraysInstanced(gl.TRIANGLES,0,6,n);return}
 gl.bindBuffer(gl.ARRAY_BUFFER,o.b);const{v,nv}=o.bl;for(let i=0;i<nv;i+=2){for(const k of[0,1])gl.vertexAttribPointer(k,4,gl.FLOAT,false,o.paso,16*k+v[i]*o.paso);gl.drawArraysInstanced(gl.TRIANGLES,0,6,v[i+1]-v[i])}}
/* las rutas fijas se suben una vez y se liberan cuando dejan de dibujarse; din = cambia en cada cuadro */
const fijas=new Map();let turno=0;
function camino(pts,col,ancho,op){if(op.din){gl.bindBuffer(gl.ARRAY_BUFFER,libres.b);gl.bufferData(gl.ARRAY_BUFFER,pts,gl.DYNAMIC_DRAW);traza(libres,col,ancho,{...op,n:pts.length/4-1});return}
 let o=fijas.get(pts);if(!o)fijas.set(pts,o=lineas(pts));o.turno=turno;traza(o,col,ancho,op)}
function limpia(){for(const[k,o]of fijas)if(o.turno!==turno){gl.deleteBuffer(o.b);gl.deleteVertexArray(o.a);fijas.delete(k)}}
/* el mapa llega después de la interfaz: aparece fundido */
const quieta=matchMedia('(prefers-reduced-motion:reduce)');
const aparece=()=>!tierra?0:quieta.matches?1:Math.min(1,(performance.now()-tMapa)/600);
/* e: {zona:{c,r,col}, caminos:[{pts,col,ancho,...}], avion:{n,cab,s,alt 0..1,ox,oy,giroRumbo,alab}} alab: alabeo en rad, positivo a la derecha */
function dibuja(e){
 gl.viewport(0,0,cv.width,cv.height);gl.clearStencil(0);gl.clear(gl.STENCIL_BUFFER_BIT);gl.disable(gl.BLEND);
 turno++;planos();const ap=aparece(),lleno=ap>=1;if(tierra)for(const o of[tierra,front])criba(o.bl);
 const cielo=()=>{usa(pCielo);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3)};
 const suelo=()=>{const u=usa(pTierra);gl.uniform1f(u.aparece,ap);gl.bindVertexArray(tierra.a);const{v,nv}=tierra.bl;for(let i=0;i<nv;i+=2)gl.drawElements(gl.TRIANGLES,v[i+1]-v[i],gl.UNSIGNED_INT,v[i]*4)};
 // la tierra va primero y marca la plantilla: mar, cielo y halo de costa no se calculan debajo
 if(lleno){gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.ALWAYS,1,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.REPLACE);suelo();gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.KEEP)}
 cielo();
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE);
 usa(pLinea);
 if(lleno){gl.disable(gl.STENCIL_TEST);gl.clear(gl.STENCIL_BUFFER_BIT)}else if(tierra)suelo();
 usa(pLinea);if(tierra)traza(front,[.148,.156,.172,.28*ap],1,{corte:1});
 if(e.zona){const z=e.zona,u=usa(pZona);gl.uniform4f(u.zona,...z.c,2*Math.sin(z.r/2));gl.uniform4fv(u.col,z.col);gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);usa(pLinea)}
 for(const c of e.caminos)camino(c.pts,c.col,c.ancho,c);limpia();
 // avión: primero la sombra, plana y separada según la altura (la plantilla evita solapes), y luego el modelo
 const a=e.avion;if(a&&a.s>0){const n=a.n,f0=Vec.rumbo(n,a.cab),r0=Vec.cross(f0,n),c=Math.cos(a.giroRumbo),d=Math.sin(a.giroRumbo),f=Vec.add(Vec.mul(f0,c),r0,d),r=Vec.add(Vec.mul(r0,c),f0,-d);
  const o=Vec.add(Vec.add([n[0]-cam.n[0]-cam.r[0],n[1]-cam.n[1]-cam.r[1],n[2]-cam.n[2]-cam.r[2]],r0,a.ox*a.s),f0,a.oy*a.s),u=usa(pAvion),x=(.05+.17*a.alt)*a.s;
  // se desvanece al acercarse al borde del globo
  const ra=-Vec.dot(o,n)/Math.hypot(...o),q=Math.min(1,Math.max(0,(ra-.02)/.16)),vis=q*q*(3-2*q),ca=Math.cos(a.alab||0),sa=Math.sin(a.alab||0),mm=Vec.mul,pinta=(m,t)=>{gl.uniformMatrix4fv(u.M,false,m);gl.uniform4fv(u.tinte,t);gl.drawArrays(gl.TRIANGLES,0,avion.n)};
  if(vis>0){gl.uniform1f(u.vis,vis);gl.uniform3fv(u.L,Vec.norm(Vec.add(Vec.add(mm(cam.F,-.8),cam.R,-.45),cam.U,.4)));gl.bindVertexArray(avion.a);
   gl.clear(gl.STENCIL_BUFFER_BIT);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);
   pinta(M(mm(r,a.s*ca),mm(f,a.s),mm(r,a.s*sa),Vec.add(Vec.add(o,cam.R,x),cam.U,-x)),[.03,.035,.045,(.42-.12*a.alt)*vis]);gl.disable(gl.STENCIL_TEST);
   gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);const b=mm(r,sa*a.s),h=mm(n,ca*a.s);pinta(M(Vec.add(mm(r,ca*a.s),n,-sa*a.s),mm(f,a.s),Vec.add(b,h),o),[0,0,0,0]);gl.disable(gl.DEPTH_TEST)}}
 gl.bindVertexArray(null)}
pend.forEach(cierra);
return{cv,mapa,aparece,camara,proy,toca,largoAvion,escalaAvion,dibuja,talla,get W(){return W},get H(){return H},get cam(){return cam},get escala(){return esc},set escala(v){esc=v;talla()},/* detrás de un desenfoque basta media resolución */set velado(v){velado=v}}})();
