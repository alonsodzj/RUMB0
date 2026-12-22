/* Palanca de potencia de Rumbo, dibujada con WebGL2 propio.
   Palanca.abre({modelo, alMover(potencia 0..1), alDespegar, alVolver}) y Palanca.cierra() al volver al plan.
   modelo: una de las claves de MODELOS; sin él, el primero.
   Se usa como Embarque (los demás datos que recibe él se ignoran). Primero se retiran las cintas (cintas.js), salvo con cintas:false.
   La palanca (g) sigue a la mano; los motores (n) la siguen a ella con su inercia, y son los que suenan. */
const Palanca = (() => {
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mez = (a, b, t) => a + (b - a) * t;
const calma = matchMedia('(prefers-reduced-motion:reduce)');

/* --- modelos ---
   ejes: x de cada mando (uno por motor). via: 'arco' gira sobre el origen; 'carril' avanza en línea recta.
   rec: medio recorrido (rad en arco, distancia en carril). mano: altura a la que se agarra. sube: hasta dónde llega el puño.
   base: [medio ancho, medio ancho de ranura, x de la línea de avance, x de la escala, medio largo].
   puntos: posiciones con nombre. w: rapidez con la que sigue a la mano (menos es más pesada). tics: clics suaves por recorrido.
   tacto(m, meta): de la posición de la mano a la de la palanca. suelta(meta): dónde queda al soltarla.
   puerta: posición desde la que hay que forzar hasta el final. guia: [hasta qué posición, título, detalle]. */
const MODELOS = {
  cunas: {
    nombre: 'Cuñas', resumen: 'Dos mandos anchos que saltan de muesca en muesca, con cuatro posiciones fijas.',
    ejes: [-.2, .2], via: 'arco', rec: .66, mano: 1.5, sube: 1.78, camara: [1.06, -.36], base: [.56, .05, 0, .45, .9], w: 34, retraso: .1, tics: 0,
    puntos: [[0, 'Ralentí'], [.3, 'Rodaje'], [.65, 'Subida'], [1, 'Despegue']],
    tacto(m) {
      const P = [0, .3, .65, 1], i = m < .3 ? 0 : m < .65 ? 1 : 2, t = cl((m - P[i]) / (P[i + 1] - P[i])), a = t ** 4, b = (1 - t) ** 4;
      const v = mez(P[i], P[i + 1], a / (a + b)); // retiene en cada muesca y salta a la siguiente
      return P.find(p => Math.abs(p - v) < .008) ?? v;
    },
    suelta: v => [0, .3, .65, 1].reduce((a, p) => Math.abs(p - v) < Math.abs(a - v) ? p : a), porPuntos: true,
    guia: [[1, 'Sube de muesca en muesca', 'Cada posición encaja con un clic']],
    mallas: () => {
      const f = ([x, y, z]) => {const t = (y + .3) / .6; return [x * (.62 + .38 * t), y + 1.42 + .42 * z * t, z * (.55 + .6 * t) + .03 * t]};
      return [[1, caja([.04, .2, .11], .03, ([x, y, z]) => [x, y + 1.08, z])], [2, caja([.17, .3, .2], .07, f), 9, 0]];
    }
  }
};
let M = MODELOS.cunas;

/* --- cámara: x derecha, y arriba, z hacia el morro; el eje de giro pasa por el origen --- */
const res = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const uni = a => {const l = Math.hypot(...a); return a.map(v => v / l)};
const LEJOS = 6.4;
let OJO, fr, de, ar;
function camara([elev, lado]) {
  const mira = [0, 1.02, .06];
  OJO = [mira[0] + LEJOS * Math.cos(elev) * Math.sin(lado), mira[1] + LEJOS * Math.sin(elev), mira[2] - LEJOS * Math.cos(elev) * Math.cos(lado)];
  fr = uni(res(mira, OJO)); de = uni(cruz([0, 1, 0], fr)); ar = cruz(fr, de);
}
let an = 1, al = 1, foco = 1, cx = 0, cy = 0;
function proy(p) {const q = res(p, OJO), w = dot(q, fr); return [an / 2 + cx + dot(q, de) / w * foco, al / 2 + cy - dot(q, ar) / w * foco]}
const avance = g => (g * 2 - 1) * M.rec;
/* punto a la altura r cuando el mando está en g */
const punto3 = (x, g, r) => {const a = avance(g); return M.via === 'arco' ? [x, r * Math.cos(a), r * Math.sin(a)] : [x, r, a]};
/* el recorrido en pantalla se mide a lo largo de la línea que une sus extremos */
let guia = [0, -1];
const alo = p => p[0] * guia[0] + p[1] * guia[1], lugarMano = g => alo(proy(punto3(0, g, M.mano)));
/* inversa de lugarMano: el puño queda siempre bajo el dedo */
function manoEn(s) {let a = -.12, b = 1.12; for (let i = 0; i < 22; i++) {const m = (a + b) / 2; lugarMano(m) < s ? a = m : b = m} return (a + b) / 2}

/* --- mallas --- */
/* Normal de una superficie deformada por f */
function gira(f, p, n) {
  const e = 1e-3, o = f(p), J = [0, 1, 2].map(k => {const q = [...p]; q[k] += e; return res(f(q), o)});
  const c = [cruz(J[1], J[2]), cruz(J[2], J[0]), cruz(J[0], J[1])];
  return [...o, ...uni([0, 1, 2].map(i => c[0][i] * n[0] + c[1][i] * n[1] + c[2][i] * n[2]))];
}
/* Caja de aristas redondeadas; `f` deforma cada punto */
function caja(h, r, f = p => p) {
  const v = [], ej = h.map(m => {const l = []; for (let i = 0; i <= 6; i++) l.push(-m + r * (1 - Math.cos(i / 6 * Math.PI / 2))); return [...l, ...l.map(x => -x).reverse()]});
  for (let e = 0; e < 3; e++) for (const s of [-1, 1]) {
    const u = (e + 1) % 3, w = (e + 2) % 3;
    const pt = (i, j) => {
      const p = []; p[e] = s * h[e]; p[u] = ej[u][i]; p[w] = ej[w][j];
      const c = p.map((x, k) => cl(x, r - h[k], h[k] - r)), n = uni(res(p, c));
      return gira(f, c.map((x, k) => x + n[k] * r), n);
    };
    for (let i = 0; i < ej[u].length - 1; i++) for (let j = 0; j < ej[w].length - 1; j++) {
      const a = pt(i, j), b = pt(i + 1, j), c = pt(i, j + 1), d = pt(i + 1, j + 1);
      v.push(...a, ...b, ...c, ...c, ...b, ...d);
    }
  }
  return v;
}
/* Placa por la que corren los mandos, curva o plana */
function placa() {
  const v = [], n = 48, X = M.base[0] + .07, A = M.base[4] + .07;
  for (let i = 0; i < n; i++) {
    const a = mez(-A, A, i / n), b = mez(-A, A, (i + 1) / n);
    for (const [x, t] of [[-X, a], [X, a], [-X, b], [-X, b], [X, a], [X, b]]) v.push(...M.via === 'arco' ? [x, Math.cos(t), Math.sin(t), 0, Math.cos(t), Math.sin(t)] : [x, 1, t, 0, 1, 0]);
  }
  return v;
}

const VS = `#version 300 es
layout(location=0)in vec3 p;layout(location=1)in vec3 n;
uniform vec3 ojo,de,ar,fr;uniform vec4 marco;uniform float giro,px;uniform highp int via;
out vec3 vP,vN,vL;
void main(){float c=cos(giro),s=sin(giro);vec3 q=p,m=n;
 if(via==0){q=vec3(p.x+px,c*p.y-s*p.z,s*p.y+c*p.z);m=vec3(n.x,c*n.y-s*n.z,s*n.y+c*n.z);}else q=vec3(p.x+px,p.y,p.z+giro);
 vP=q;vN=m;vL=p;vec3 r=q-ojo;float w=dot(r,fr);
 gl_Position=vec4(dot(r,de)*marco.x+marco.z*w,dot(r,ar)*marco.y+marco.w*w,2.6*w-14.4,w);}`;
const FS = `#version 300 es
precision highp float;
in vec3 vP,vN,vL;uniform vec3 ojo;uniform highp int pieza,via,nej;uniform vec4 gs,ej;uniform float pot,rec,largo,corte;uniform vec4 base,pts;uniform vec2 det,somb;out vec4 o;
const vec3 MAG=vec3(1.,.402,0.);
float caja(vec2 p,vec2 h,float r){vec2 q=abs(p)-h+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
float borde(float d){return clamp(.5-d/max(fwidth(d),1e-4),0.,1.);}
vec3 luz(vec3 b,vec3 n,vec3 v,float brillo,float dureza){
 vec3 k=normalize(vec3(-.55,.9,-.25)),k2=normalize(vec3(.8,.35,.5));
 float d=max(dot(n,k),0.),h=pow(max(dot(n,normalize(k+v)),0.),dureza),r=pow(1.-max(dot(n,v),0.),3.);
 return b*(.16+.14*n.y+1.05*d+.22*max(dot(n,k2),0.))+brillo*(h+.35*r);}
void main(){vec3 n=normalize(vN),v=normalize(ojo-vP);
 if(pieza==0){
  float a=via==0?atan(vP.z,vP.y):vP.z,x=vP.x;vec2 u=vec2(x,a);
  float al=borde(caja(u,vec2(base.x,largo),.13));if(al<.01)discard;
  vec3 c=luz(vec3(.017,.019,.023),n,v,.035,18.);
  float ra=9.;if(base.y>0.)for(int i=0;i<nej;i++)ra=min(ra,caja(u-vec2(ej[i],0.),vec2(base.y,rec+.08),base.y));
  // canto iluminado de cada ranura y su interior
  c+=vec3(.05)*smoothstep(.02,0.,abs(ra-.004))*step(0.,ra);
  c=mix(c,vec3(.0015),borde(ra));
  float g=(a/rec+1.)*.5;
  // escala entre las ranuras: lo que ya se ha recorrido se enciende
  float hecho=step(g,(gs.x+gs[nej-1])*.5+.004);
  float ln=borde(caja(u-vec2(base.z,0.),vec2(.007,rec),.007));
  c=mix(c,mix(vec3(.13),MAG,hecho),ln);
  float t=abs(fract(g*20.+.5)-.5)/20.*2.*rec,dentro=step(-.01,g)*step(g,1.01);
  float mayor=0.;for(int i=0;i<4;i++)mayor=max(mayor,step(abs(g-pts[i]),.012));
  float m=borde(max(t-mix(.004,.007,mayor),abs(x-base.w)-mix(.03,.055,mayor)))*dentro;
  c=mix(c,mix(vec3(.22),mix(vec3(.6),MAG,step(g,gs[nej-1]+.01)),mayor),m);
  // sombra de cada mando
  for(int i=0;i<nej;i++){float s=ej[i],b=(gs[i]*2.-1.)*rec;
   float q=caja(vec2(x-s-.11,a-b*(via==0?1.12:1.)-.10),somb,.08);c*=1.-.72*smoothstep(.16,-.08,q);
   if(base.y>0.)c*=1.-.6*smoothstep(.09,0.,length(vec2(x-s,(a-b)*.6)));}
  c=pow(c,vec3(1./2.2));o=vec4(c,1.)*al*.96;return;}
 if(vP.z>corte)discard;
 vec3 c;float alt=via==0?length(vP.yz):vP.y;
 if(pieza==1){float ao=smoothstep(.98,1.22,alt);c=luz(vec3(.15,.16,.18),n,v,.35,40.)*mix(.25,1.,ao);}
 else if(pieza==3)c=luz(MAG*.8,n,v,.2,30.)+MAG*.35*pot;
 else if(pieza==4)c=luz(vec3(.045,.049,.057),n,v,.12,22.);
 else{
  // estrías en la cara que toca la mano
  float e=det.y==1.?smoothstep(.13,.11,abs(vL.x))*smoothstep(.075,.06,abs(vL.z)):0.;
  float w=cos(vL.z*150.);n=normalize(n+vec3(0.,0.,.32*sin(vL.z*150.)*e));
  if(det.y==2.&&length(vN.xy)>.9){float q=atan(vL.y-1.34,vL.x)*28.;e=.6;w=cos(q);n=normalize(n+cross(n,vec3(0.,0.,1.))*.35*sin(q));}
  c=luz(vec3(.44,.465,.51),n,v,.30,34.)*(1.-.20*e*(.5-.5*w));
  float s=borde(abs(vL.z-det.x)-.0085)*step(0.,vL.y-1.5);c=mix(c,MAG*(.75+.6*pot),s);}
 c=pow(c,vec3(1./2.2));o=vec4(c,1.);}`;

/* --- dibujo --- */
let gl, prog, U = {}, lienzo;
let hechas = {}; // mallas de cada modelo ya en la GPU
function monta() {
  gl = lienzo.getContext('webgl2', {alpha: true, antialias: true, powerPreference: 'high-performance'});
  if (!gl) return;
  prog = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(prog, h)}
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {if (!gl.isContextLost()) console.error(gl.getProgramInfoLog(prog)); gl = null; return}
  for (const k of ['ojo', 'de', 'ar', 'fr', 'marco', 'giro', 'px', 'pieza', 'gs', 'pot', 'via', 'nej', 'ej', 'rec', 'largo', 'corte', 'base', 'det', 'somb', 'pts']) U[k] = gl.getUniformLocation(prog, k);
  hechas = {};
  gl.useProgram(prog); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
}
function sube([material, d, raya = 9, estrias = 0]) {
  const a = gl.createVertexArray(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
  for (const i of [0, 1]) {gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12)}
  return {a, n: d.length / 6, material, raya, estrias};
}
const cuatroDe = (l, resto) => [0, 1, 2, 3].map(i => l[i] ?? resto);
/* lo que solo cambia con el modelo */
function preparaGL() {
  if (!gl) return;
  hechas[M.nombre] ??= {placa: sube([0, placa()]), mandos: M.mallas().map(sube), fijas: (M.fijas?.() || []).map(sube)};
  gl.uniform3fv(U.ojo, OJO); gl.uniform3fv(U.de, de); gl.uniform3fv(U.ar, ar); gl.uniform3fv(U.fr, fr);
  gl.uniform1i(U.via, M.via === 'arco' ? 0 : 1); gl.uniform1i(U.nej, N); gl.uniform4fv(U.ej, cuatroDe(M.ejes, 9)); gl.uniform4fv(U.pts, cuatroDe(M.puntos.map(p => p[0]), 9));
  gl.uniform1f(U.rec, M.rec); gl.uniform1f(U.largo, M.base[4]); gl.uniform1f(U.corte, M.corte ?? 9); gl.uniform4fv(U.base, M.base.slice(0, 4));
  gl.uniform2fv(U.somb, N === 4 ? [.09, .08] : M.via === 'arco' ? [.17, .10] : [.19, .24]);
}
function pinta() {
  if (!gl) return;
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  const pieza = m => {gl.uniform1i(U.pieza, m.material); gl.uniform2f(U.det, m.raya, m.estrias); gl.bindVertexArray(m.a); gl.drawArrays(gl.TRIANGLES, 0, m.n)};
  const h = hechas[M.nombre];
  gl.uniform4fv(U.gs, g); gl.uniform1f(U.pot, media());
  gl.uniform1f(U.giro, 0); gl.uniform1f(U.px, 0); pieza(h.placa); h.fijas.forEach(pieza);
  for (let i = 0; i < N; i++) {
    // el motor hace temblar el mando, menos de medio grado
    const tiembla = calma.matches ? 0 : n[i] * n[i] * .0035 * Math.sin(reloj * (91 + i * 7));
    gl.uniform1f(U.giro, avance(g[i]) + tiembla); gl.uniform1f(U.px, M.ejes[i]);
    h.mandos.forEach(pieza);
  }
}

/* --- piezas de la página --- */
let raiz, zona, texto, detalle, rotulos, esferas, talla;
const PASO = 135 * Math.PI / 180, arco = 'M' + [-1, 1].map(s => (38 + s * 32 * Math.sin(PASO)).toFixed(2) + ' ' + (38 - 32 * Math.cos(PASO)).toFixed(2)).join('A32 32 0 1 1 ');
function crea() {
  raiz = document.createElement('div'); raiz.className = 'cuadrante pieza';
  raiz.innerHTML = `<p aria-live="polite"><strong></strong><small></small></p>
<div class="recorrido" role="slider" tabindex="0" aria-label="${Idioma.t('Palanca de potencia')}" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100"><canvas aria-hidden="true"></canvas></div>
<button type="button" class="txt saltar">${Idioma.t('Saltar')}</button>
<div class="n1" aria-hidden="true"></div>`;
  zona = raiz.querySelector('.recorrido'); lienzo = raiz.querySelector('canvas');
  texto = raiz.querySelector('strong'); detalle = raiz.querySelector('p small');
  lienzo.addEventListener('webglcontextlost', e => {e.preventDefault(); gl = null});
  lienzo.addEventListener('webglcontextrestored', () => {monta(); preparaGL(); mide()});
  zona.onpointerdown = coge; zona.onpointermove = arrastra; zona.onpointerup = zona.onpointercancel = suelta;
  zona.onkeydown = tecla;
  raiz.querySelector('.saltar').onclick = () => {Audio2.init(); Audio2.tope(); acaba()};
  talla = new ResizeObserver(mide); talla.observe(zona);
  monta();
}
/* rótulos y esferas del modelo elegido */
function viste() {
  zona.querySelectorAll('button').forEach(b => b.remove());
  rotulos = M.puntos.map(([v, t]) => {
    const b = document.createElement('button');
    b.type = 'button'; b.tabIndex = -1; b.setAttribute('aria-hidden', 'true'); b.textContent = Idioma.t(t);
    b.onpointerdown = e => e.stopPropagation(); b.onclick = () => {lleva(v); zona.focus({preventScroll: true})};
    zona.append(b); return b;
  });
  const caja1 = raiz.querySelector('.n1'); caja1.className = 'n1 de' + N;
  caja1.innerHTML = M.ejes.map((_, i) => `<div><svg viewBox="0 0 76 76"><path class="fondo" d="${arco}"/><path class="lleno" d="${arco}" pathLength="100" stroke-dasharray="0 200"/><path class="orden" d="M38 1v7"/></svg><b></b><small>${Idioma.t('Motor {x}', {x: N > 1 ? i + 1 : ''}).trim()}</small></div>`).join('');
  esferas = [...caja1.children].map(d => ({lleno: d.querySelector('.lleno'), orden: d.querySelector('.orden'), num: d.querySelector('b'), v: -1, o: -1}));
}
function mide() {
  an = zona.clientWidth; al = zona.clientHeight;
  if (!an || !al) return;
  const d = Math.min(devicePixelRatio || 1, 2);
  lienzo.width = Math.round(an * d); lienzo.height = Math.round(al * d);
  // encaja el recorrido completo de los puños, con sitio a los lados para esferas y rótulos
  foco = 1; cx = cy = 0;
  const xs = [M.ejes[0] - .2, M.ejes[N - 1] + .2], L = [];
  for (const x of xs) L.push(proy(punto3(x, 0, M.sube)), proy(punto3(x, 0, M.mano)), proy(punto3(x, 1, M.sube)));
  for (const x of [-M.base[0], M.base[0]]) for (const a of [-1, 1]) L.push(proy(punto3(x, .5 + a * M.base[4] / M.rec / 2, 1)));
  const ex = k => {const l = L.map(p => p[k]); return [Math.min(...l), Math.max(...l)]}, [x0, x1] = ex(0), [y0, y1] = ex(1);
  foco = Math.min((al - 34) / (y1 - y0), an * (M.via === 'arco' ? .54 : .5) / (x1 - x0));
  cx = -Math.min(14, an * .03) - ((x0 + x1) / 2 - an / 2) * foco; cy = 2 - ((y0 + y1) / 2 - al / 2) * foco;
  const a = proy(punto3(0, 0, M.mano)), b = proy(punto3(0, 1, M.mano)), l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  guia = [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  if (gl) {gl.viewport(0, 0, lienzo.width, lienzo.height); gl.uniform4f(U.marco, foco * 2 / an, foco * 2 / al, cx * 2 / an, -cy * 2 / al)}
  let y = 0;
  rotulos.forEach((b, i) => {const p = proy(punto3(M.base[0] + .1, M.puntos[i][0], 1)); b.style.transform = `translate(${p[0].toFixed(1)}px,${((y = i ? Math.min(p[1], y - 28) : p[1]) - b.offsetHeight / 2).toFixed(1)}px)`}); // sin pisarse
  if (abierta) pinta();
}

/* --- estado --- */
let abierta = false, en = null, naciendo = null, op = {}, reloj = 0, antes = 0, rafaga = 0;
let mano = 0, meta = 0, agarre = null, auto = false; // mano: dónde está el dedo; meta: dónde debe ir la palanca
const g = [0, 0, 0, 0], vg = [0, 0, 0, 0], n = [0, 0, 0, 0];
let N = 2, lider = 0; // número de mandos y cuál manda
const media = () => {let s = 0; for (let i = 0; i < N; i++) s += n[i]; return s / N}, menor = () => Math.min(...n.slice(0, N));
let muesca = 0, punto = 0, sonado = -1, tSon = 0, firme = 0, fase = '';

function coge(e) {
  if (e.button) return;
  Audio2.init();
  const x = e.clientX - zona.getBoundingClientRect().left, lejos = i => Math.abs(proy(punto3(M.ejes[i], g[i], M.mano))[0] - x);
  lider = M.ejes.reduce((a, _, i) => lejos(i) < lejos(a) ? i : a, 0);
  agarre = {id: e.pointerId, d: alo([e.clientX, e.clientY]) - lugarMano(g[lider])};
  zona.setPointerCapture(e.pointerId); mano = g[lider]; auto = false; anda();
}
function arrastra(e) {
  if (!agarre || e.pointerId !== agarre.id) return;
  mano = manoEn(alo([e.clientX, e.clientY]) - agarre.d); meta = M.tacto(mano, meta); anda();
}
function suelta(e) {
  if (!agarre || e.pointerId !== agarre.id) return;
  agarre = null;
  const v = M.suelta(meta); if (v !== meta) lleva(v); // vuelve atrás si no ha encajado
}
function lleva(v) {Audio2.init(); meta = mano = cl(v); auto = true; anda()}
function tecla(e) {
  const sube = {ArrowUp: .05, ArrowRight: .05, ArrowDown: -.05, ArrowLeft: -.05}[e.key];
  const P = M.puntos.map(p => p[0]), sig = P.find(p => p > meta + 1e-3) ?? 1, prev = P.findLast(p => p < meta - 1e-3) ?? 0;
  let v;
  if (sube > 0) v = M.porPuntos || meta >= (M.puerta ?? 2) ? sig : Math.min(sig, M.puerta > meta ? M.puerta : 1, Math.round((meta + sube) * 100) / 100);
  else if (sube < 0) v = M.porPuntos ? prev : meta === 1 && M.puerta ? M.puerta : Math.max(prev, Math.round((meta + sube) * 100) / 100);
  else if (e.key === 'PageUp' || e.key === 'Enter' || e.key === ' ') v = sig;
  else if (e.key === 'PageDown') v = prev;
  else if (e.key === 'End') v = 1; else if (e.key === 'Home') v = 0; else return;
  e.preventDefault();
  if (e.repeat && !sube) return;
  lleva(v);
}

function di(f, a, b) {if (fase !== f) {fase = f; texto.textContent = Idioma.t(a); detalle.textContent = Idioma.t(b)}}
function pagina() {
  esferas.forEach((s, i) => {
    const v = Math.round((20 + n[i] * 76) * 5) / 5, o = Math.round((20 + g[i] * 76) * 5) / 5;
    if (s.v !== v) {s.v = v; s.lleno.setAttribute('stroke-dasharray', v + ' 200'); const t = String(Math.round(v)); if (s.num.textContent !== t) s.num.textContent = t}
    if (s.o !== o) {s.o = o; s.orden.setAttribute('transform', `rotate(${(o * 2.7 - 135).toFixed(1)} 38 38)`)}
  });
  const G = g[lider], pt = M.puntos.find(q => Math.abs(G - q[0]) < .012), p = Math.round(G * 100);
  rotulos.forEach((b, i) => b.classList.toggle('puesta', M.puntos[i] === pt));
  if (zona.getAttribute('aria-valuenow') !== String(p)) {zona.setAttribute('aria-valuenow', p); zona.setAttribute('aria-valuetext', pt ? Idioma.t(pt[1]) : Idioma.pct(p / 100))}
  const i = M.guia.findIndex(q => G < q[0]);
  if (meta === 1) di('d', 'Potencia de despegue', 'Soltando frenos');
  else if (G < .04) di('r', M.via === 'carril' && M.corte ? 'Empuja el pomo' : N > 1 ? 'Empuja las palancas' : 'Empuja la palanca', 'El tiempo empieza al despegar');
  else if (i > 0 && M.espera && menor() < M.espera) di('e', 'Espera a los motores', 'Tienen que igualarse antes de despegar');
  else if (i >= 0) di('g' + i, M.guia[i][1], M.guia[i][2]);
}

/* Muelle con amortiguación crítica, exacto para cualquier paso de tiempo */
function muelle(i, a, w, dt) {const x = g[i] - a, b = vg[i] + w * x, e = Math.exp(-w * dt); g[i] = a + (x + b * dt) * e; vg[i] = (vg[i] - w * b * dt) * e}

function paso(dt) {
  reloj += dt;
  const w = auto ? (calma.matches ? 40 : 8) : M.w;
  for (let i = 0; i < N; i++) {
    muelle(i, meta, w * (1 - M.retraso * Math.abs(i - lider)), dt); // las demás van un pelo por detrás
    if (Math.abs(g[i] - meta) < 2e-4 && Math.abs(vg[i]) < 2e-3) {g[i] = meta; vg[i] = 0}
    // los motores: perezosos en ralentí y vivos a partir de media potencia
    const k = (g[i] > n[i] ? .95 + 2.1 * n[i] : 1.5) * (1 - .05 * i);
    n[i] += (g[i] - n[i]) * (1 - Math.exp(-k * dt)); if (Math.abs(g[i] - n[i]) < 5e-4) n[i] = g[i];
  }
  // muescas
  const G = g[lider], q = Math.floor(G * M.tics + .02), p = M.puntos.findIndex(x => Math.abs(G - x[0]) < .008);
  if (p >= 0 && p !== punto) {
    if (p === M.puntos.length - 1) {Audio2.tope(); navigator.vibrate?.(35)} else {Audio2.clic(); navigator.vibrate?.(12)}
  } else if (q !== muesca && p < 0) Audio2.tic();
  muesca = q; if (p >= 0) punto = p; else if (punto >= 0 && Math.abs(G - M.puntos[punto][0]) > .03) punto = -1;
  const m = media();
  if (Math.abs(m - sonado) > .003 && reloj - tSon > .08) {sonado = m; tSon = reloj; op.alMover?.(m)}
  firme = G === 1 && menor() > .95 ? firme + dt : 0;
}
const quieta = () => !agarre && M.ejes.every((_, i) => g[i] === meta && n[i] === meta) && (meta === 0 || calma.matches);
function cuadro(ms) {
  rafaga = 0;
  if (!abierta) return;
  const t = ms / 1000, dt = antes ? cl(t - antes, 0, .05) : 1 / 60;
  antes = t; paso(dt); pagina(); pinta();
  if (firme > .35) {acaba(); return}
  if (quieta()) antes = 0; else rafaga = requestAnimationFrame(cuadro);
}
function anda() {if (abierta && !rafaga) rafaga = requestAnimationFrame(cuadro)}

function acaba() {const f = op.alDespegar; cierra(); f?.()}
const escape = e => {if (e.key === 'Escape') op.alVolver?.()};
/* primero las cintas y después la palanca */
function abre(opciones = {}) {
  cierra();
  op = opciones;
  const yo = en = document.createElement('section');
  en.className = 'salida-palanca'; en.setAttribute('aria-label', Idioma.t('Preparar el despegue'));
  document.body.append(en); document.body.classList.add('embarcando'); addEventListener('keydown', escape);
  if (op.cintas === false) muestra(yo); else Cintas.abre({en, alTerminar: () => en === yo && muestra(yo)});
}
function muestra(sitio) {
  M = MODELOS[op.modelo] || MODELOS.cunas; N = M.ejes.length; lider = 0; camara(M.camara);
  if (!raiz) crea();
  viste(); preparaGL();
  mano = meta = muesca = punto = firme = antes = 0; sonado = -1; tSon = -1; agarre = null; auto = false; fase = '';
  g.fill(0); vg.fill(0); n.fill(0);
  sitio.append(raiz); abierta = true;
  mide(); pagina(); pinta();
  if (op.relevo) {raiz.style.transition = 'none'; raiz.classList.add('lista'); naciendo = op.relevo(raiz); raiz.offsetWidth; raiz.style.transition = ''} // nace de la pieza anterior
  if (!naciendo) {raiz.classList.remove('lista'); raiz.offsetWidth; raiz.classList.add('lista')}
  zona.focus({preventScroll: true}); anda();
}
/* No apaga el motor: de eso se ocupa quien la abrió */
function cierra() {
  if (!en) return;
  const viejo = en;
  en = null; op = {}; abierta = false; agarre = null; cancelAnimationFrame(rafaga); rafaga = 0;
  removeEventListener('keydown', escape); document.body.classList.remove('embarcando');
  naciendo?.(); naciendo = null; Cintas.cierra(); raiz?.classList.remove('lista'); viejo.inert = true;
  setTimeout(() => viejo.remove(), 1700); // lo que quede de las cintas acaba su salida
}
return {abre, cierra, modelos: Object.entries(MODELOS).map(([id, {nombre, resumen}]) => ({id, nombre, resumen})), get abierta() {return abierta}};
})();
