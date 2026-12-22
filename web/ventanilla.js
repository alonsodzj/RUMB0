/* Vista de ventanilla con el estilo del globo: siluetas planas en pocos grises y #ffaa00 como único acento. WebGL2 propio, en su lienzo (#vent).
   Cada cuadro: vaho (a baja resolución, solo si llueve) -> fondo de una pasada (cielo, nubes, ala, marco) -> trazos (lluvia, gotas y regueros).
   Todo se mide en alturas de ventanilla, con el origen en su centro y la Y hacia arriba. */
const Ventanilla = (() => {
const cv = document.getElementById('vent');
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const sua = (x, a, b) => (x = lim((x - a) / (b - a)), x * x * (3 - 2 * x));
const azar = (a, b) => a + Math.random() * (b - a);

/* --- lo que se ve con cada lluvia de Audio2.LLUVIAS ---
   gotas: cuántas caben en la ventanilla; r: radio [mín, máx] y cuánto escasean las grandes; corren: regueros por segundo; vel: su velocidad;
   fuera: trazos de lluvia al otro lado; largo: su longitud; vaho: cuánto entra el cristal empañado desde el borde; gris: nubes altas; meneo: turbulencia */
const TIPOS = {
  cristal:    {gotas: 70,  r: [.0030, .0088, 2],  corren: .8,  vel: .15, fuera: 26,  largo: .05,  vaho: 0,   gris: .7,  meneo: 1},
  llovizna:   {gotas: 210, r: [.0018, .0036, 1],  corren: .12, vel: .09, fuera: 60,  largo: .016, vaho: .25, gris: .55, meneo: .7},
  ventanilla: {gotas: 34,  r: [.0060, .0145, 1.5], corren: .6, vel: .11, fuera: 0,   largo: .05,  vaho: 0,   gris: .5,  meneo: .8},
  chaparron:  {gotas: 80,  r: [.0030, .0095, 2],  corren: 2.6, vel: .32, fuera: 130, largo: .085, vaho: .1,  gris: .9,  meneo: 1.5},
  refugio:    {gotas: 26,  r: [.0030, .0080, 2],  corren: .3,  vel: .10, fuera: 34,  largo: .04,  vaho: 1,   gris: .75, meneo: .6},
  tormenta:   {gotas: 70,  r: [.0030, .0100, 2],  corren: 1.7, vel: .26, fuera: 100, largo: .075, vaho: 0,   gris: 1,   meneo: 1.8}
};
/* El paso del día va en el tono de gris: sale al atardecer, cruza la noche y aterriza al amanecer.
   [avance, cielo, nube lejana, nube cercana, estrellas 0..1] */
const CIELO = [
  [0,   0x4b4f57, 0x5e626b, 0xa2a6ae, 0],
  [.22, 0x33363c, 0x44484f, 0x7d8189, .25],
  [.4,  0x202226, 0x2c2f34, 0x5b5f67, 1],
  [.74, 0x202226, 0x2c2f34, 0x5b5f67, 1],
  [.9,  0x3f434a, 0x52565e, 0x92969e, .15],
  [1,   0x5a5f68, 0x6e737c, 0xb4b8bf, 0]
];
const rgb = h => [h >> 16 & 255, h >> 8 & 255, h & 255].map(v => v / 255);
for (const k of CIELO) for (let i = 1; i < 4; i++) k[i] = rgb(k[i]);
function cielo(u) {
  let i = 0;
  while (i < CIELO.length - 2 && u > CIELO[i + 1][0]) i++;
  const a = CIELO[i], b = CIELO[i + 1], t = sua(u, a[0], b[0]);
  return [1, 2, 3].map(k => a[k].map((v, j) => mez(v, b[k][j], t))).concat(mez(a[4], b[4], t));
}

/* --- sombreadores --- */
const CAB = `#version 300 es
precision highp float;
#define S(a,b,x) smoothstep(a,b,x)
float azar(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
uniform vec2 uTam,uCen,uMedio;uniform float uPx,uPer;
/* distancia al borde del cristal; uPer es la altura del canto de la persiana */
float hueco(vec2 p){vec2 q=abs(p)-uMedio+.29;return min(max(q.x,q.y),0.)+length(max(q,0.))-.29;}
float dentro(float d){return S(uPx*.7,-uPx*.7,d);}
`;
const V_FONDO = `#version 300 es
void main(){gl_Position=vec4(vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.,0,1);}`;
const F_FONDO = CAB + `out vec4 o;uniform sampler2D uVaho;uniform vec3 uCielo,uLejos,uCerca,uAstro,uAcento;uniform vec4 uRayo;uniform vec2 uMira,uSol;uniform float uEst,uX,uSube,uGris,uVah,uFaro,uRol,uT;
/* nube: hilera de lomos redondos fundidos entre sí. Devuelve la distancia al borde (x, negativa dentro) y la hondura bajo él (y) */
vec2 nube(vec2 p,float n){float i=floor(p.x),su=0.,pe=0.;for(float k=-1.;k<2.;k++){float c=i+k,h=azar(vec2(c,n)),g=azar(vec2(n,c+.5)),r=.62+.26*h,x=(p.x-c-.5-(g-.5)*.36)/r,q=sqrt(max(1.-x*x,.01)),w=exp(26.*(r*q-.30+.30*g));su+=w;pe-=w*x/q*step(abs(x),.995);}
 float y=log(su)/26.-p.y;pe/=su;return vec2(-y/sqrt(1.+pe*pe),y);}
/* degradado de cada nube: cresta clara que se deshace hacia abajo */
vec3 tinta(vec3 t,vec3 hondo,float y){return mix(t*1.09,mix(t,hondo,.62),S(-.05,1.05,y));}
float borde(float e){return uPx+.0012+e*.016;}
float seg(vec2 p,vec2 a,vec2 b){vec2 d=b-a;return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));}
float cuad(vec2 p,vec2 a,vec2 b,vec2 c,vec2 d){vec2 q[4]=vec2[4](a,b,c,d);float m=1e9;bool den=false;for(int i=0,j=3;i<4;j=i,i++){vec2 e=q[j]-q[i],w=p-q[i],r=w-e*clamp(dot(w,e)/dot(e,e),0.,1.);m=min(m,dot(r,r));
 if((q[i].y>p.y)!=(q[j].y>p.y)&&p.x<(q[j].x-q[i].x)*(p.y-q[i].y)/(q[j].y-q[i].y)+q[i].x)den=!den;}return(den?-1.:1.)*sqrt(m);}
vec3 fuera(vec2 p0){float c=cos(uRol),s=sin(uRol);vec2 p=mat2(c,s,-s,c)*p0+uMira;
 float ra=uRayo.w*exp(-dot(p-uRayo.xy,p-uRayo.xy)*1.6);
 vec3 col=uCielo+vec3(.085,.09,.10)*ra;
 if(uEst>.01){vec2 q=p*13.;vec2 i=floor(q);float h=azar(i);vec2 w=(fract(q)-.5-.3*(vec2(azar(i+7.),azar(i+19.))*2.-1.))/13.;float r=.0014+.0014*fract(h*37.);
  col=mix(col,vec3(.80,.82,.86),S(r+uPx,r-uPx,length(w))*step(.72,h)*step(.02,p.y)*uEst*(1.-uGris)*(.7+.3*sin(uT*(.4+h)+h*80.)));}
 /* sol o luna: un disco liso con dos aros apenas marcados */
 float a=length(p-uSol);col=mix(col,uAstro,(S(uPx,-uPx,a-.20)*.045+S(uPx,-uPx,a-.125)*.07)*(1.-.5*uGris));col=mix(col,uAstro,S(uPx,-uPx,a-.058));
 /* techo de nubes que baja cuando llueve */
 for(float k=0.;k<2.;k++){float e=.30-.09*k,al=.62-uGris*(.30-.14*k);vec2 q=vec2(p.x+uX*(.10+.10*k)+k*3.1,al-p.y)/e;
  if(uGris>.01&&q.y<1.05){vec2 n=nube(q,30.+k);float f=borde(e);col=mix(col,tinta(mix(uCielo,uLejos,k==0.?.75:.30)*(k==0.?1.:.86),uCielo*.92,n.y)+vec3(.12,.125,.14)*ra*(1.-.4*k),S(f,-f,n.x*e));}}
 /* lomas con alguna luz, solo cerca de tierra */
 float baja=1.-uSube;
 if(baja>.01)for(float k=0.;k<3.;k++){float x=p.x+uX*(.10+.13*k)+k*5.,h=-.10-.115*k-uSube*(.75+.1*k)+.035*sin(x*(3.1-k*.6)+k)+.018*sin(x*6.7+k*2.);vec3 t=mix(uLejos,uCielo*.62,k*.5);
  col=mix(col,t,S(uPx,-uPx,p.y-h));vec2 g=vec2(x,p.y-h)*vec2(15.,24.),i=floor(g);float z=azar(i+k*31.);vec2 w=(fract(g)-.5-.25*(z*2.-1.))/vec2(15.,24.);
  if(k>0.)col=mix(col,mix(vec3(.80,.82,.86),uAcento,step(.94,z)),S(.0024+uPx,.0024-uPx,length(w))*step(.80,z)*step(i.y,-1.)*step(-5.,i.y)*(.35+.65*baja));}
 /* mar de nubes: cinco hileras, de lejos a cerca */
 vec2 cap[5];int de=0;for(int i=0;i<5;i++){float k=float(i),e=.085*pow(1.52,k);cap[i]=vec2(p.y+.035+.082*k+.012*k*k+baja*(.50+.14*k)-uMira.y*k*.12,e);if(cap[i].x<-borde(e))de=i;} // de: la primera que tapa del todo a las de detrás
 for(int i=de;i<5;i++){float k=float(i),h=cap[i].x,e=cap[i].y;if(h>e*1.02+uPx)continue;
  float f=borde(e);vec2 n=nube(vec2((p.x+uX*(.05+.085*k+.03*k*k)+k*7.3)/e,h/e),k+1.);col=mix(col,tinta(mix(uLejos,uCerca,k*.25),mix(uCielo,uLejos,.5+.12*k),n.y*.9)*(1.-.10*uGris)+vec3(.15,.155,.17)*ra*(1.-.17*k),S(f,-f,n.x*e));}
 /* ala, del mismo blanco que el avión del globo */
 vec2 q=p0+uMira*.35;q.y-=.004*sin(uT*.9)*(q.x-1.2);vec3 bl=mix(vec3(.93,.94,.96),uCerca,.16+.34*uEst);
 if(q.x>.09&&q.y<-.11){float al=min(cuad(q,vec2(.112,-.216),vec2(.17,-.210),vec2(1.9,-.40),vec2(1.2,-.90)),cuad(q,vec2(.112,-.216),vec2(.17,-.210),vec2(.128,-.135),vec2(.112,-.135)))-.006;
 col=mix(col,bl,S(uPx,-uPx,al));
 col=mix(col,bl*.86,S(uPx,-uPx,cuad(q,vec2(.36,-.336),vec2(.40,-.318),vec2(1.9,-.62),vec2(1.9,-.95)))*S(uPx,-uPx,al));
 col=mix(col,uAcento,S(uPx,-uPx,length(q-vec2(.120,-.129))-.0085)*uFaro);}
 return col;}
void main(){vec2 p=(gl_FragCoord.xy-uCen)*uPx;float d=hueco(p);
 vec3 pared=vec3(.090,.095,.106),marco=vec3(.150,.158,.175),canto=vec3(.205,.214,.234);
 vec3 c=mix(pared,marco,S(uPx,-uPx,d-.085));c=mix(c,canto,S(uPx,-uPx,d-.022));
 if(d<uPx){vec3 g=vec3(0);if(p.y<uPer+uPx)g=fuera(p);
  if(uVah>.004&&p.y<uPer+uPx){float li=texture(uVaho,gl_FragCoord.xy/uTam).r;
   float bo=d-.05*S(.1,-.5,p.y),no=1.-S(.42,.58,li);
   g=mix(g,uCerca*.72+.10,(S(-uPx,uPx,bo+.115*uVah)*.30+S(-uPx,uPx,bo+.235*uVah)*.22)*no*min(1.,uVah*5.));}
  /* persiana: opaca, tapa todo lo de fuera */
  if(p.y>uPer-uPx){vec3 t=vec3(.245,.255,.278);
   t=mix(t,vec3(.40,.414,.44),S(uPx,-uPx,seg(p,vec2(-.045,uPer+.024),vec2(.045,uPer+.024))-.0055));g=mix(g,t,S(-uPx,uPx,p.y-uPer));}
  c=mix(c,g,S(uPx,-uPx,d));}
 o=vec4(c+(azar(gl_FragCoord.xy)-.5)/255.,1);}`; // el grano mínimo evita bandas en los degradados

/* trazos: un segmento con radio propio en cada punta. a: punta gorda xy y punta fina xy; b: radio gordo, radio fino, opacidad en cada punta */
const V_TRAZO = CAB + `layout(location=0)in vec4 a;layout(location=1)in vec4 b;out vec2 q,s;flat out vec4 t;flat out float l;
void main(){vec2 d=a.zw-a.xy;l=length(d);d=l>1e-5?d/l:vec2(0,1);float r=max(b.x,b.y)*1.3+uPx*2.;vec2 e=vec2(gl_VertexID&1,gl_VertexID>>1);
 q=vec2(mix(-r,r,e.x),mix(-r,l+r,e.y));s=a.xy+vec2(d.y,-d.x)*q.x+d*q.y;t=b;gl_Position=vec4((s/uPx+uCen)/uTam*2.-1.,0,1);}`;
const F_TRAZO = CAB + `in vec2 q,s;flat in vec4 t;flat in float l;out vec4 o;uniform vec3 uTono;
void main(){float h=0.,d=length(q)-t.x;if(l>1e-5&&l>t.x-t.y){float n=(t.x-t.y)/l,m=sqrt(1.-n*n);vec2 w=vec2(abs(q.x),q.y);h=clamp((w.y-w.x*n/m)/l,0.,1.);d=length(w-vec2(0,h*l))-mix(t.x,t.y,h);}float g=max(uPx*.9,mix(t.x,t.y,h)*.30),k=S(g,-g,d)*mix(t.w,t.z,(1.-h)*(1.-h))*dentro(hueco(s))*S(uPx*.7,-uPx*.7,s.y-uPer);
 /* las gotas se aclaran hacia abajo, como una lente; los trazos finos quedan lisos */
 float z=S(.002,.005,t.x)*step(.5,t.z),y=clamp(q.y/t.x*.5+.5,0.,1.);
 o=vec4(mix(uTono,vec3(.97,.975,.985),z*.35*S(.6,0.,y)),k*mix(1.,mix(1.08,.70,S(0.,1.,y)),z));}`;
/* huella que limpia el vaho */
const F_LIMPIA = CAB + `in vec2 q,s;flat in vec4 t;flat in float l;out vec4 o;void main(){float h=l>1e-5?clamp(q.y/l,0.,1.):0.;o=vec4(S(1.,.4,length(vec2(q.x,q.y-h*l))/t.x));}`;

/* --- WebGL --- */
let gl, prog, vacio, geo, buf, listo = 0; // listo: 0 sin preparar, 1 preparado, -1 imposible
let esc = 1, W = 0, H = 0, vaho = null;
function programa(vs, fs) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); p[t] = h}
  gl.linkProgram(p);
  return {p, u: {}};
}
function remata(o) {
  const {p} = o;
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getShaderInfoLog(p[gl.FRAGMENT_SHADER]) || gl.getShaderInfoLog(p[gl.VERTEX_SHADER]) || gl.getProgramInfoLog(p));
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {const a = gl.getActiveUniform(p, i); o.u[a.name] = [gl.getUniformLocation(p, a.name), a.type]}
}
/* pone los uniformes que el programa use; los demás se ignoran */
function usa(o, vals) {
  gl.useProgram(o.p);
  for (const k in o.u) {
    const v = vals[k], [l, t] = o.u[k];
    if (v === undefined) continue;
    if (t === gl.FLOAT) gl.uniform1f(l, v);
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, v);
    else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, v);
    else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, v);
    else gl.uniform1i(l, v);
  }
}
/* Los programas se piden todos a la vez al empezar el vuelo; el navegador los compila sin parar la página y se rematan al usarlos */
function pide() {
  if (gl || listo < 0) return;
  gl = cv?.getContext('webgl2', {antialias: false, alpha: false, depth: false, powerPreference: 'high-performance'});
  if (!gl) {listo = -1; return}
  crea();
}
function crea() {prog = {fondo: programa(V_FONDO, F_FONDO), trazo: programa(V_TRAZO, F_TRAZO), limpia: programa(V_TRAZO, F_LIMPIA)}}
function prepara() {
  if (listo) return listo > 0;
  pide();
  if (listo < 0) return false;
  try {for (const k in prog) remata(prog[k])} catch (e) {console.warn('Ventanilla:', e.message); listo = -1; return false}
  vacio = gl.createVertexArray();
  geo = gl.createVertexArray(); gl.bindVertexArray(geo);
  buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, datos.byteLength, gl.DYNAMIC_DRAW);
  for (const i of [0, 1]) {gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1)}
  gl.bindVertexArray(null);
  W = 0; vaho = null; listo = 1;
  return true;
}
cv?.addEventListener('webglcontextlost', e => {e.preventDefault(); listo = -1});
cv?.addEventListener('webglcontextrestored', () => {listo = 0; crea()});

/* --- medidas --- */
const med = {alto: 1, cx: 0, cy: 0, mx: .355};
function talla() {
  const w = innerWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, 2) * esc, cw = Math.round(w * d), ch = Math.round(h * d);
  if (w === W && h === H && cv.width === cw && cv.height === ch) return;
  cv.width = cw; cv.height = ch;
  if (w === W && h === H) return;
  W = w; H = h;
  // la ventanilla ocupa lo que deja libre la barra; en móvil manda el ancho
  const movil = w <= 620, bajo = h <= 560, arriba = bajo ? 22 : movil ? 84 : 52, abajo = movil ? 150 : bajo ? 104 : 140;
  med.alto = Math.min(h - arriba - abajo, (w - (movil ? 58 : 80)) / (med.mx * 2));
  med.cx = w / 2; med.cy = h - arriba - (h - arriba - abajo) / 2; // desde abajo, como WebGL
  if (vaho) {gl.deleteTexture(vaho.t); gl.deleteFramebuffer(vaho.f)}
  vaho = {t: gl.createTexture(), f: gl.createFramebuffer(), w: Math.ceil(w / 4), h: Math.ceil(h / 4)};
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vaho.t);
  gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, vaho.w, vaho.h);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.bindFramebuffer(gl.FRAMEBUFFER, vaho.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, vaho.t, 0);
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  siembra();
}

/* --- agua ---
   Gotas quietas que llegan, crecen y se secan; regueros que bajan a tirones, se comen lo que tocan y dejan una línea que se desvanece; trazos de lluvia fuera */
const MAX = 1000, CORR = 32, CAEN = 600, datos = new Float32Array((MAX + CORR * 2 + CAEN + 12) * 8), SESGO = .3; // el aire de la marcha empuja el agua hacia atrás
let gotas = [], corr = [], caen = [], pend = 0, pendG = 0, seca = 0, dedos = [];
const dentro = (x, y, m = 0) => {const a = Math.max(Math.abs(x) - med.mx + .29, 0), b = Math.max(Math.abs(y) - .5 + .29, 0); return Math.hypot(a, b) < .29 - m};
/* sitio libre: las gotas no se pisan, para que cada una se lea como una forma limpia */
function sitio(r) {
  for (let i = 0; i < 10; i++) {const x = azar(-med.mx, med.mx), y = azar(-.5, .41); if (dentro(x, y, r) && !gotas.some(g => Math.abs(g.x - x) < (g.r + r) * 1.7 && Math.abs(g.y - y) < (g.r + r) * 1.7)) return [x, y]}
  return null;
}
const talle = t => t.r[0] + (t.r[1] - t.r[0]) * Math.random() ** t.r[2];
const pon = (x, y, r, vida, edad = 0) => {if (gotas.length < MAX) gotas.push({x, y, r, vida, edad})};
const cabe = t => Math.min(MAX * .8, t.gotas * agua);
function siembra() {
  gotas = []; corr = []; caen = [];
  const t = TIPOS[tipo], n = agua < .02 ? 0 : cabe(t);
  for (let i = 0; i < n; i++) {const r = talle(t), s = sitio(r); if (s) {const v = azar(9, 26); pon(...s, r, v, azar(.4, v * .8))}}
}
function mueve(dt, calma) {
  const t = TIPOS[tipo], faltan = cabe(t) - gotas.length;
  // llegan las que faltan para la cantidad de esta lluvia, sin prisa
  if (faltan > 0 && llueve) {pendG += dt * Math.max(faltan * .5, 3); while (pendG > 1) {pendG--; const r = talle(t), s = sitio(r); if (s) pon(...s, r, azar(9, 26))}} else pendG = 0;
  for (const g of gotas) g.edad += dt * (faltan < -20 || !llueve ? 5 : 1);
  gotas = gotas.filter(g => g.edad < g.vida);
  if (llueve && !calma) {
    pend += dt * t.corren * agua * azar(.4, 1.6);
    while (pend > 1) {pend--; const r = Math.max(t.r[1], .0075) * azar(.7, 1), s = corr.length < CORR && sitio(r); if (s) corr.push({x: s[0], y: mez(s[1], .4, .45), r, v: 0, quiere: t.vel, cambia: 0, dx: SESGO * azar(.5, 1.2), cola: 0, edad: 0})}
  }
  for (const c of corr) {
    c.edad += dt; c.cambia -= dt;
    if (c.fin) {c.fin += dt; continue}
    // avanza a tirones: se para, coge agua y vuelve a soltarse
    if (c.cambia < 0) {c.cambia = azar(.3, 1.4); c.quiere = t.vel * (Math.random() < .28 ? .05 : azar(.55, 1.5))}
    c.v += (c.quiere - c.v) * (1 - Math.exp(-dt * 4));
    const av = c.v * dt; c.y -= av; c.x -= c.dx * av; c.cola += (Math.min(.34, .06 + c.v * 1.1) - c.cola) * (1 - Math.exp(-dt * 1.4));
    gotas = gotas.filter(g => {
      const come = g.edad > .25 && Math.hypot(g.x - c.x, g.y - c.y) < c.r + g.r * .9;
      if (come) c.r = Math.min(.0145, Math.sqrt(c.r * c.r + g.r * g.r * .25));
      return !come;
    });
    if (!dentro(c.x, c.y, -c.r * 2)) c.fin = .001;
  }
  corr = corr.filter(c => !(c.fin > .8));
  // lluvia de fuera: cada trazo cae recto y vuelve a entrar por arriba
  const n = Math.min(CAEN, Math.round(fuera)), a = med.mx + .22;
  while (caen.length < n) caen.push({x: azar(-a, a), y: azar(-.6, .6), z: Math.random()});
  if (caen.length > n) caen.length = n;
  for (const l of caen) {const v = (.75 + .75 * l.z) * dt; l.y -= v; l.x -= v * .36; if (l.y < -.6) {l.y += 1.2; l.x = azar(-a, a)}}
}
let o = 0;
const mete = (x, y, x2, y2, r, r2, a, a2) => {datos[o++] = x; datos[o++] = y; datos[o++] = x2; datos[o++] = y2; datos[o++] = r; datos[o++] = r2; datos[o++] = a; datos[o++] = a2};
/* lo que limpia el vaho: regueros y dedo */
function huellas() {o = 0; for (const c of corr) {mete(c.x, c.y, c.ax ?? c.x, c.ay ?? c.y, c.r * 1.7, c.r * 1.7, 1, 1); c.ax = c.x; c.ay = c.y} for (const d of dedos) mete(d[0], d[1], d[0], d[1], .034, .034, 1, 1); return o / 8}
function trazos() {
  o = 0;
  for (const l of caen) {const g = largo * (.6 + .8 * l.z), r = mez(.0010, .0019, l.z); mete(l.x, l.y, l.x + g * .36, l.y + g, r, r, mez(.22, .46, l.z), 0)}
  for (const c of corr) { // línea que se afina hacia arriba y gota en la punta
    const k = sua(c.edad, 0, .35), f = 1 - sua(c.fin || 0, 0, .8), e = c.r * (1.2 + Math.min(1.6, c.v * 7));
    mete(c.x, c.y, c.x + c.dx * c.cola, c.y + c.cola, c.r * .55 * k, .0010, .42 * f, 0);
    mete(c.x, c.y, c.x + c.dx * e, c.y + e, c.r * k, c.r * .25 * k, .88 * f, .12 * f);
  }
  for (const g of gotas) {const e = g.edad, k = e < .24 ? 1.14 * sua(e, 0, .16) - .14 * sua(e, .12, .24) : sua(g.vida - e, 0, 1.2), r = g.r * k; mete(g.x, g.y, g.x, g.y, r, r, .8, .8)}
  return o / 8;
}
const envia = n => {gl.bindVertexArray(geo); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, datos, 0, n * 8)};

/* --- estado y cuadro --- */
let tipo = 'cristal', llueve = false, agua = 0, vah = 0, fuera = 0, largo = .05, gris = 0, meneo = .5, X = 0, T = 0, rol = 0;
const mira = [0, 0], raton = [0, 0], rayo = {x: 0, y: 0, n: -1, prox: 6};
/* Tres subidas de tono que tardan más de 0,2 s en llegar y se apagan despacio */
const pulsoRayo = t => {let s = 0; for (const [en, g, cae] of [[0, 1, .6], [.7, .45, .55], [1.8, .7, .9]]) if (t > en) s += g * sua(t - en, 0, .22) * Math.exp(-Math.max(0, t - en - .22) / cae); return Math.min(1, s)};
function relampago(dt, hace) {
  if (hace == null) { // sin sonido no hay trueno que seguir: ritmo propio
    rayo.prox -= dt;
    if (rayo.prox < -6) {rayo.prox = azar(16, 34); rayo.n = -1}
    hace = -rayo.prox;
  }
  if (hace < 0 || hace > 6) {rayo.n = -1; return 0}
  if (rayo.n < 0) {rayo.n = 1; rayo.x = azar(-.5, .5); rayo.y = azar(0, .3)}
  return pulsoRayo(hace);
}
const AMBAR = rgb(0xffaa00), LUNA = rgb(0xc9cdd4);
/* avance 0..1, alt 0..1, alab: inclinación en rad, lluvia: {tipo, nivel 0..1}, trueno: segundos desde el último o null, calma: movimiento reducido */
function dibuja({dt, avance, alt, alab = 0, lluvia, trueno = null, calma = false}) {
  if (!prepara()) return;
  talla();
  const nuevo = TIPOS[lluvia.tipo] ? lluvia.tipo : 'cristal', t = TIPOS[nuevo], hay = lluvia.nivel > 0, k = 1 - Math.exp(-dt * .9);
  const niv = hay ? mez(.5, 1, Math.min(1, lluvia.nivel * 1.4)) : 0;
  tipo = nuevo; llueve = hay;
  agua += (niv - agua) * k; vah += (t.vaho * hay - vah) * k * .7; gris += (t.gris * hay - gris) * k * .8;
  fuera += (t.fuera * niv * !calma - fuera) * k; largo += (t.largo - largo) * k; meneo += ((hay ? t.meneo : .5) - meneo) * k;
  persiana(dt, calma);
  T += dt; X += dt * (calma ? .02 : .16);
  rol += (alab - rol) * (1 - Math.exp(-dt * 1.2));
  // balanceo lento y cabeza que se asoma con el ratón
  const q = 1 - Math.exp(-dt * 3), b = calma ? 0 : meneo;
  mira[0] += ((calma ? 0 : raton[0] * -.03) - mira[0]) * q;
  mira[1] += ((calma ? 0 : raton[1] * -.02) - mira[1]) * q;
  const destello = nuevo === 'tormenta' && hay && !calma ? relampago(dt, trueno) * mez(.6, 1, lluvia.nivel) : 0;
  const [cie, lejos, cerca, est] = cielo(avance), px = 1 / (med.alto * cv.width / W), d = cv.width / W;
  // el sol se pone, cruza la luna y vuelve a salir el sol, siempre detrás de las nubes
  const luna = avance > .25 && avance < .8, v = luna ? (avance - .25) / .55 : 0;
  const astro = luna ? [mez(.24, -.24, v), mez(-.10, .20, Math.sin(v * Math.PI) ** .6)] : avance < .5 ? [-.13, mez(.10, -.14, sua(avance, 0, .25))] : [.13, mez(-.14, .11, sua(avance, .8, 1))];
  const u = {
    uTam: [cv.width, cv.height], uCen: [med.cx * d, med.cy * d], uMedio: [med.mx, .5], uPx: px, uPer: canto(), uVaho: 0,
    uCielo: cie, uLejos: lejos, uCerca: cerca, uAstro: luna ? LUNA : AMBAR, uAcento: AMBAR, uSol: astro, uEst: est,
    uMira: [mira[0] + b * .004 * Math.sin(T * .31), mira[1] + b * (.006 * Math.sin(T * .47) + .0025 * Math.sin(T * 1.13 + 1))], uRol: rol + b * .005 * Math.sin(T * .23 + 2),
    uX: X, uT: calma ? 0 : T, uSube: sua(alt, .08, .75), uGris: gris, uVah: vah, uRayo: [rayo.x, rayo.y, 0, destello],
    uFaro: calma ? 1 : .35 + .65 * sua(Math.sin(T * 1.5), -.2, .9), uTono: cerca.map(x => mez(x, .93, .62))
  };
  const moja = agua > .004 || gotas.length || corr.length;
  if (moja) mueve(Math.min(dt, .05), calma);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, vaho.t);
  if (vah > .004) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, vaho.f); gl.viewport(0, 0, vaho.w, vaho.h); gl.enable(gl.BLEND);
    // el vaho vuelve en unos 25 s, de nivel en nivel porque la textura es de 8 bits
    seca += dt * 10;
    const m = {...u, uTam: [W, H], uCen: [med.cx, med.cy], uPx: 1 / med.alto};
    if (seca >= 1) {
      const p = Math.floor(seca); seca -= p;
      o = 0; mete(0, 0, 0, 0, 1e3, 1e3, 1, 1); envia(1);
      gl.blendEquation(gl.FUNC_REVERSE_SUBTRACT); gl.blendFunc(gl.CONSTANT_COLOR, gl.ONE); gl.blendColor(p / 255, 0, 0, 0);
      usa(prog.limpia, m); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, 1);
    }
    const n = huellas();
    if (n) {envia(n); gl.blendEquation(gl.MAX); usa(prog.limpia, m); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)}
    gl.blendEquation(gl.FUNC_ADD);
  }
  dedos = [];
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND);
  usa(prog.fondo, u); gl.bindVertexArray(vacio); gl.drawArrays(gl.TRIANGLES, 0, 3);
  const n = moja ? trazos() : 0;
  if (n) {envia(n); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); usa(prog.trazo, u); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n)}
}

/* --- persiana ---
   baja: 0 recogida, 1 cerrada. Se arrastra desde cualquier punto suyo y se queda donde se suelta; un toque la baja o la sube entera.
   El tirador es un elemento propio, invisible, para el teclado y el lector de pantalla. */
const ASOMA = .085; // lo que asoma recogida
const canto = () => .5 - mez(ASOMA, 1, baja);
let baja = 0, quiere = 0, prisa = 16, asida = null;
try {baja = quiere = lim(+localStorage.getItem('rumbo.persiana') || 0)} catch {}
const tirador = cv && document.createElement('div');
if (tirador) {
  tirador.id = 'persiana'; tirador.tabIndex = 0;
  for (const [k, v] of Object.entries({role: 'slider', 'aria-label': Idioma.t('Persiana'), 'aria-orientation': 'vertical', 'aria-valuemin': 0, 'aria-valuemax': 100})) tirador.setAttribute(k, v);
  cv.after(tirador);
  tirador.onkeydown = e => {
    const v = {ArrowDown: quiere + .1, ArrowUp: quiere - .1, PageDown: quiere + .3, PageUp: quiere - .3, End: 1, Home: 0, Enter: +(quiere < .5), ' ': +(quiere < .5)}[e.key];
    if (v !== undefined) {e.preventDefault(); lleva(v, 7); guarda()}
  };
}
function lleva(v, p) {quiere = lim(v); prisa = p; anuncia()}
function anuncia() {const v = Math.round(quiere * 100); tirador.setAttribute('aria-valuenow', v); tirador.setAttribute('aria-valuetext', Idioma.t(v ? v > 99 ? 'Persiana bajada' : 'Bajada al {x}' : 'Persiana subida', {x: Idioma.pct(v / 100)}))}
const guarda = () => {try {localStorage.setItem('rumbo.persiana', quiere.toFixed(3))} catch {}};
function persiana(dt, calma) {
  baja = calma || Math.abs(quiere - baja) < 2e-4 ? quiere : baja + (quiere - baja) * (1 - Math.exp(-dt * prisa));
  tirador.style.width = med.alto * .3 + 'px';
  tirador.style.transform = `translate(${(med.cx - med.alto * .15).toFixed(1)}px,${(H - med.cy - (canto() + .024) * med.alto - 22).toFixed(1)}px)`;
}
const enPersiana = ([x, y]) => y > canto() - 12 / med.alto && dentro(x, y, -.02);
function coge(e, el) {
  el.setPointerCapture(e.pointerId);
  asida = {y: e.clientY, de: baja, mov: 0};
}
function tira(e) {
  asida.mov = Math.max(asida.mov, Math.abs(e.clientY - asida.y));
  if (asida.mov > 4) lleva(asida.de + (e.clientY - asida.y) / med.alto / (1 - ASOMA), 26);
}
function suelta(e) {
  if (e.type === 'pointerup' && asida.mov <= 4) lleva(+(quiere < .5), 7);
  else if (quiere < .03 || quiere > .97) lleva(Math.round(quiere), 12); // encaja en los topes
  asida = null; guarda();
}

/* --- gestos: pasar el dedo limpia el vaho y se lleva las gotas --- */
let ult = null;
const punto = e => [(e.clientX - med.cx) / med.alto, (H - e.clientY - med.cy) / med.alto];
function frota(e) {
  const b = punto(e), a = ult || b, n = Math.min(24, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .012) || 1), vx = b[0] - a[0], vy = b[1] - a[1];
  for (let k = 1; k <= n && dedos.length < 12; k++) {const y = mez(a[1], b[1], k / n); if (y < canto()) dedos.push([mez(a[0], b[0], k / n), y])}
  gotas = gotas.filter(g => {const q = lim(((g.x - a[0]) * vx + (g.y - a[1]) * vy) / (vx * vx + vy * vy || 1)); return Math.hypot(g.x - a[0] - vx * q, g.y - a[1] - vy * q) > .028});
  ult = b;
}
if (cv) {
  cv.onpointerdown = e => {
    if (asida) return;
    if (enPersiana(punto(e))) return coge(e, cv);
    cv.setPointerCapture(e.pointerId); ult = null; frota(e);
  };
  cv.onpointermove = e => {
    if (e.pointerType === 'mouse') {raton[0] = e.clientX / innerWidth * 2 - 1; raton[1] = 1 - e.clientY / innerHeight * 2; if (!e.buttons) cv.style.cursor = enPersiana(punto(e)) ? 'ns-resize' : ''}
    if (!cv.hasPointerCapture(e.pointerId)) return;
    if (asida) tira(e); else frota(e);
  };
  cv.onpointerup = cv.onpointercancel = e => {if (asida && cv.hasPointerCapture(e.pointerId)) suelta(e); ult = null};
  tirador.onpointerdown = e => {if (!asida) coge(e, tirador)};
  tirador.onpointermove = e => {if (asida && tirador.hasPointerCapture(e.pointerId)) tira(e)};
  tirador.onpointerup = tirador.onpointercancel = e => {if (asida && tirador.hasPointerCapture(e.pointerId)) suelta(e)};
  anuncia();
}

return {TIPOS, pide, prepara, dibuja, talla, get posible() {return listo >= 0}, get escala() {return esc}, set escala(v) {esc = v}};
})();
