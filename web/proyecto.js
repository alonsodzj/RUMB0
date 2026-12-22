/* Banner: la Tierra hecha de puntos, en WebGL2 sin librerías. Un avión va de ciudad en ciudad y el globo gira para seguirlo.
   Proyección ortográfica; Tierra de radio 1. Al llegar a una ciudad, una onda recorre los puntos. */
{
const $ = i => document.getElementById(i), cv = $('tierra'), RAD = Math.PI / 180;
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'});
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const ll = (la, lo) => {la *= RAD; lo *= RAD; const c = Math.cos(la); return [c * Math.cos(lo), c * Math.sin(lo), Math.sin(la)]};
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const norm = a => {const l = Math.hypot(...a) || 1; return a.map(x => x / l)};
const slerp = (a, b, t) => {const w = Math.acos(cl(dot(a, b), -1, 1)), s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s; return a.map((x, i) => x * p + b[i] * q)};
const suave = t => t * t * (3 - 2 * t);

const CIUDADES = [['Madrid', 40.47, -3.56], ['Estambul', 41.26, 28.74], ['Delhi', 28.57, 77.1], ['Singapur', 1.36, 103.99], ['Nairobi', -1.32, 36.93], ['El Cairo', 30.12, 31.41]].map(([n, la, lo], i) => ({n: TEXTOS[IDIOMA_PAGINA]?.ciudades[i] || n, v: ll(la, lo)}));
const PASOS = 96, ESCALA = 2.2; // tramos de cada ruta y segundos parado en cada ciudad

if (gl) {
const COM = `#version 300 es
precision highp float;
uniform vec3 e,n,o;uniform vec2 res,C;uniform float R,k;
vec4 lugar(vec3 p){vec2 s=C+R*vec2(dot(p,e),dot(p,n));return vec4(s/res*2.-1.,0.,1.);}
`;
function prog(v, f, at = []) {
  const p = gl.createProgram();
  for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {const h = gl.createShader(t); gl.shaderSource(h, COM + s); gl.compileShader(h); gl.attachShader(p, h)}
  at.forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) + gl.getAttachedShaders(p).map(h => gl.getShaderInfoLog(h)).join(''));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {const m = gl.getActiveUniform(p, i).name; u[m] = gl.getUniformLocation(p, m)}
  return {p, u};
}
// mar y halo del horizonte
const pMar = prog(`void main(){vec2 s=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(s,0.,1.);}`,
`out vec4 c;void main(){vec2 d=(gl_FragCoord.xy-C)/R;float l=length(d),w=1.2/R,z=sqrt(max(0.,1.-l*l));
 vec3 fuera=vec3(.047,.051,.058)+vec3(.15,.158,.172)*exp(-max(l-1.,0.)*16.),mar=mix(vec3(.135,.142,.157),vec3(.082,.087,.097),smoothstep(0.,.75,z));
 float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5)-.5;
 c=vec4(mix(mar,fuera,smoothstep(-w,w,l-1.))+r/255.,1.);}`);
/* onda: centro y radio de la onda de llegada, fuerza aparte. nace: centro y ángulo descubierto al cargar */
const pPunto = prog(`in vec3 p;uniform vec4 onda,nace;uniform float fuerza;uniform vec3 raton;uniform float grano,ancho;uniform vec4 letra[2];uniform float hay[2];out float a,m,v;
void main(){float z=dot(p,o);gl_Position=lugar(p);if(z<.02){gl_Position=vec4(2.,2.,2.,1.);gl_PointSize=1.;return;}
 float w=acos(clamp(dot(p,onda.xyz),-1.,1.)),b=exp(-pow((w-onda.w)*13.,2.))*fuerza,q=clamp((nace.w-acos(clamp(dot(p,nace.xyz),-1.,1.)))*5.,0.,1.);
 vec2 s=C+R*vec2(dot(p,e),dot(p,n));float c=raton.z*exp(-dot(s-raton.xy,s-raton.xy)/(k*k*9000.));
 q=q*q*(3.-2.*q);v=clamp(b+c*.6,0.,1.);m=grano*(.5+.5*z)*(1.+.55*v)*q;a=smoothstep(.02,.34,z)*q;
 // los puntos se apagan bajo el menú, el titular y los nombres de ciudad
 a*=mix(.3,1.,smoothstep(40.,130.,(res.y-s.y)/k));if(ancho>860.)a*=mix(.22,1.,smoothstep(.36,.52,s.x/res.x));
 for(int i=0;i<2;i++){vec2 g=max(abs(s-letra[i].xy)-letra[i].zw,0.);a*=1.-.85*hay[i]*(1.-smoothstep(0.,10.*k,length(g)));}gl_PointSize=m+2.;}`,
`in float a,m,v;out vec4 c;void main(){float d=length(gl_PointCoord-.5)*(m+2.);c=vec4(mix(vec3(.50,.517,.55),vec3(.95,.957,.97),v),a*clamp(m*.5-d+.5,0.,1.));}`, ['p']);
const pRuta = prog(`in vec4 a,b;uniform float ancho;out float u,z;
void main(){int i=gl_VertexID;float x=(i==1||i==2||i==4)?1.:0.,y=(i==2||i==4||i==5)?1.:-1.;vec4 P=lugar(a.xyz),Q=lugar(b.xyz);
 vec2 d=(Q.xy-P.xy)*res;d/=max(length(d),1e-4);vec4 g=x>.5?Q:P;g.xy+=(vec2(-d.y,d.x)*y+d*(x*2.-1.)*.3)*ancho/res;gl_Position=g;u=mix(a.w,b.w,x);z=mix(dot(a.xyz,o),dot(b.xyz,o),x);}`,
`in float u,z;out vec4 c;uniform vec4 col;uniform vec2 rango;void main(){if(u<rango.x||u>rango.y)discard;c=vec4(col.rgb,col.a*smoothstep(0.,.25,z));}`, ['a', 'b']);
const pAvion = prog(`in vec2 q;uniform vec3 P,F,D;uniform float t;uniform vec2 baja;void main(){gl_Position=lugar(P+(D*q.x+F*q.y)*t);gl_Position.xy+=baja/res;}`,
`out vec4 c;uniform vec4 col;void main(){c=col;}`, ['q']);

const vao = (datos, tam, paso = 0) => {
  const a = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW);
  for (let i = 0; i < (paso ? 2 : 1); i++) {gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, tam, gl.FLOAT, false, paso, paso * i); if (paso) gl.vertexAttribDivisor(i, 1)}
  return a};

/* puntos: tramos alternos de mar y tierra sobre filas de latitud (ver herramientas/genera-puntos.js) */
const puntos = (() => {
  const s = PUNTOS.t, f = new Float32Array(PUNTOS.n * 3); let i = 0, j = 0, quedan = 0, tierra = 1;
  const c = () => {const x = s.charCodeAt(i++); return x > 92 ? x - 36 : x - 35}, lee = () => {const a = c(); return a < 80 ? a : a < 90 ? 80 + (a - 80) * 91 + c() : (c() * 91 + c()) * 91 + c()};
  for (let r = 0; r < PUNTOS.filas; r++) {const la = (r + .5) * 180 / PUNTOS.filas - 90, m = Math.max(1, Math.round(360 * Math.cos(la * RAD) / PUNTOS.paso));
    for (let x = 0; x < m; x++) {while (!quedan) {quedan = lee(); tierra ^= 1} quedan--; if (tierra) {f.set(ll(la, (x + (r % 2) / 2) / m * 360), j); j += 3}}}
  return vao(f, 3)})();

/* rutas entre ciudades, algo elevadas en el centro */
const rutas = CIUDADES.map((a, i) => {
  const b = CIUDADES[(i + 1) % CIUDADES.length], w = Math.acos(dot(a.v, b.v)), f = new Float32Array((PASOS + 1) * 4);
  const en = t => slerp(a.v, b.v, t).map(x => x * (1 + .1 * w * Math.sin(Math.PI * t)));
  for (let j = 0; j <= PASOS; j++) f.set([...en(j / PASOS), j / PASOS], j * 4);
  return {a, b, en, dur: 7 + w * 15, vao: vao(f, 4, 16)}});

// silueta del avión vista desde arriba, morro en +y
const media = [[0, 1, .1, .82, 0, .5], [0, .5, .1, .82, .1, -.7], [0, .5, .1, -.7, 0, -1], [.1, .3, .95, -.32, .1, -.12], [.95, -.32, .95, -.46, .1, -.12], [.08, -.66, .37, -.94, .08, -.86], [.37, -.94, .37, -1.02, .08, -.86]];
const avion = vao(new Float32Array(media.flatMap(t => [...t, ...t.map((x, i) => i % 2 ? x : -x)])), 2), nAvion = media.length * 6;

/* --- encuadre --- */
let W = 1, H = 1, k = 1, nitidez = 2, vista = {};
const etiquetas = [$('desde'), $('hasta')], anchos = {};
function talla() {
  for (const c of CIUDADES) {etiquetas[0].textContent = c.n; anchos[c.n] = etiquetas[0].offsetWidth}
  W = cv.clientWidth; H = cv.clientHeight; k = Math.min(devicePixelRatio || 1, nitidez); cv.width = Math.round(W * k); cv.height = Math.round(H * k);
  // R radio, cx cy centro del globo, fx fy punto de la pantalla por donde vuela el avión
  if (W > 860) {const R = Math.max(W * .56, H * .82); vista = {R, cx: W * .5 + R * .52, cy: H * .5 + R * .36, fx: W * .7, fy: H * .47}}
  else {const y = $('banner').querySelector('.pri').getBoundingClientRect().bottom - cv.getBoundingClientRect().top, R = Math.max(W * .92, (H - y) * .95); vista = {R, cx: W * .5 + R * .16, cy: y + 34 + R, fx: W * .5, fy: y + (H - y) * .5}}
}

/* --- estado --- */
let tramo = 0, t = 7, ondaT = 99, nace = 0, antes = 0, vivo = false, visible = true;
const giro = {x: 0, y: 0, vx: 0, vy: 0, de: null}, raton = {x: 0, y: 0, f: 0, hay: 0};
let ondaEn = CIUDADES[0].v, centroNace = null;

function avanza(dt) {
  t += dt; const r = rutas[tramo];
  if (t > r.dur && ondaT > 50) {ondaT = 0; ondaEn = r.b.v}
  if (t > r.dur + ESCALA) {t = 0; tramo = (tramo + 1) % rutas.length}
  ondaT += dt; if (ondaT > 4 && ondaT < 50) ondaT = 99;
  nace = Math.min(4, nace + dt * (.35 + nace * 1.1));
  if (giro.de === null) {giro.x += giro.vx * dt; giro.y += giro.vy * dt; const f = Math.exp(-dt * 2.2); giro.vx *= f; giro.vy *= f; const v = Math.exp(-dt * .55); giro.x *= v; giro.y *= v}
  raton.f += (raton.hay - raton.f) * (1 - Math.exp(-dt * 7));
}

function pinta() {
  const r = rutas[tramo], u = suave(cl(t / r.dur)), P = r.en(u), f = norm(P), {R, cx, cy, fx, fy} = vista;
  // latitud y longitud del centro del disco para que f caiga en (fx, fy) con el norte arriba
  const x = (fx - cx) / R, y = (cy - fy) / R, cf = Math.hypot(f[0], f[1]), dl = Math.asin(cl(x / cf, -.95, .95)), B = cf * Math.cos(dl);
  const la = cl(Math.atan2(f[2], B) - Math.asin(cl(y / Math.hypot(f[2], B), -1, 1)) + giro.y, -1.45, 1.45), lo = Math.atan2(f[1], f[0]) - dl + giro.x;
  const o = ll(la / RAD, lo / RAD), e = [-Math.sin(lo), Math.cos(lo), 0], n = [-Math.sin(la) * Math.cos(lo), -Math.sin(la) * Math.sin(lo), Math.cos(la)];
  centroNace ||= f;
  const usa = ({p, u}) => {gl.useProgram(p); gl.uniform3fv(u.e, e); gl.uniform3fv(u.n, n); gl.uniform3fv(u.o, o); gl.uniform2f(u.res, cv.width, cv.height); gl.uniform2f(u.C, cx * k, (H - cy) * k); gl.uniform1f(u.R, R * k); gl.uniform1f(u.k, k); return u};
  gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.BLEND); usa(pMar); gl.bindVertexArray(null); gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

  const sale = cl(t / 1.2), va = cl((t - r.dur - .6) / (ESCALA - .6));
  const rotulos = [r.a, r.b].map((c, i) => {const z = dot(c.v, o), X = cx + R * dot(c.v, e), Y = cy - R * dot(c.v, n), sobra = W > 860 ? cl((X - W * .46) / 80) : cl((Y - vista.cy + R) / 40);
    return {n: c.n, x: X + 14, y: Y + 12, w: anchos[c.n], a: cl((z - .15) * 5) * sobra * (i ? sale * (1 - va) : sale * cl(u * 9)) * cl(nace * 2)}});

  let q = usa(pPunto); const ow = cl(ondaT / 4);
  gl.uniform4f(q.onda, ...ondaEn, .8 * (1 - (1 - ow) ** 2)); gl.uniform1f(q.fuerza, ondaT > 50 ? 0 : (1 - ow) ** 1.5); gl.uniform4f(q.nace, ...centroNace, nace);
  gl.uniform3f(q.raton, raton.x * k, (H - raton.y) * k, raton.f); gl.uniform1f(q.grano, R * k * PUNTOS.paso * RAD * .56);
  gl.uniform1f(q.ancho, W); gl.uniform4fv(q['letra[0]'], rotulos.flatMap(l => [(l.x + l.w / 2) * k, (H - l.y - 10) * k, l.w / 2 * k, 8 * k])); gl.uniform1fv(q['hay[0]'], rotulos.map(l => l.a));
  gl.bindVertexArray(puntos); gl.drawArrays(gl.POINTS, 0, PUNTOS.n);

  q = usa(pRuta); gl.bindVertexArray(r.vao); const linea = (c, a, i, j) => {gl.uniform4fv(q.col, c); gl.uniform1f(q.ancho, a * k); gl.uniform2f(q.rango, i, j); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, PASOS)};
  linea([.95, .957, .97, .3 * sale * (1 - va)], 1.5, u, suave(sale) * 1.01); linea([1, .667, 0, 1 - va], 2.5, -1, u);

  // rumbo: de un punto un poco anterior a otro un poco posterior
  const p0 = r.en(Math.max(0, u - .004)), p1 = r.en(Math.min(1, u + .004)), F = norm(p1.map((v, i) => v - p0[i])), D = norm([F[1] * f[2] - F[2] * f[1], F[2] * f[0] - F[0] * f[2], F[0] * f[1] - F[1] * f[0]]);
  // en tierra se encoge hasta desaparecer y vuelve a salir hacia la ciudad siguiente
  const px = 19 * Math.min(1, W / 700 + .35) * suave(cl(t / 1.1)) * (1 - suave(cl((t - r.dur - .2) / 1)));
  if (px > .1 && dot(P, o) > 0) {q = usa(pAvion); gl.uniform3fv(q.P, P); gl.uniform3fv(q.F, F); gl.uniform3fv(q.D, D); gl.uniform1f(q.t, px / R); gl.bindVertexArray(avion);
    const alto = 14 * Math.sin(Math.PI * u) * k; gl.uniform2f(q.baja, alto, -alto); gl.uniform4f(q.col, .03, .035, .045, .45); gl.drawArrays(gl.TRIANGLES, 0, nAvion);
    gl.uniform2f(q.baja, 0, 0); gl.uniform4f(q.col, .96, .967, .98, 1); gl.drawArrays(gl.TRIANGLES, 0, nAvion)}

  rotulos.forEach((l, i) => {const el = etiquetas[i]; if (el.textContent !== l.n) el.textContent = l.n;
    el.style.opacity = l.a.toFixed(3); el.style.transform = `translate(${l.x.toFixed(1)}px,${l.y.toFixed(1)}px)`});
}

/* --- bucle: solo mientras el banner está a la vista --- */
let lentos = 0;
function cuadro(ms) {
  if (!vivo) return; const dt = Math.min(.05, (ms - antes) / 1000); antes = ms; avanza(dt); pinta();
  // si el equipo no llega, se baja la resolución
  lentos = dt > .024 ? lentos + 1 : Math.max(0, lentos - 2); if (lentos > 50 && nitidez > 1) {nitidez = nitidez > 1.5 ? 1.5 : 1; lentos = 0; talla()}
  requestAnimationFrame(cuadro);
}
function decide() {
  const debe = visible && !document.hidden && !calma.matches;
  if (calma.matches) {nace = 4; raton.f = 0; ondaT = 99; t = rutas[tramo].dur * .5; giro.vx = giro.vy = 0; pinta()}
  if (debe && !vivo) {vivo = true; antes = performance.now(); requestAnimationFrame(cuadro)} else if (!debe) vivo = false;
}
new ResizeObserver(() => {talla(); pinta()}).observe(cv);
new IntersectionObserver(es => {visible = es.at(-1).isIntersecting; decide()}).observe(cv);
document.addEventListener('visibilitychange', decide); calma.addEventListener('change', decide);
document.fonts.ready.then(() => {talla(); pinta()});

/* --- arrastrar gira el globo; en móvil, el gesto vertical sigue desplazando la página --- */
cv.addEventListener('pointerdown', ev => {giro.de = {x: ev.clientX, y: ev.clientY, h: ev.timeStamp}; giro.vx = giro.vy = 0; cv.setPointerCapture(ev.pointerId)});
cv.addEventListener('pointermove', ev => {
  const b = cv.getBoundingClientRect(); raton.x = ev.clientX - b.left; raton.y = ev.clientY - b.top; raton.hay = ev.pointerType === 'mouse' ? 1 : 0;
  if (!giro.de) return; const d = giro.de, dt = Math.max(.004, (ev.timeStamp - d.h) / 1000), dx = -(ev.clientX - d.x) / vista.R, dy = (ev.clientY - d.y) / vista.R;
  giro.x += dx; giro.y = cl(giro.y + dy, -1.2, 1.2); giro.vx += (dx / dt - giro.vx) * .4; giro.vy += (dy / dt - giro.vy) * .4; giro.de = {x: ev.clientX, y: ev.clientY, h: ev.timeStamp}; if (!vivo) pinta()});
const suelta = ev => {if (giro.de && ev.timeStamp - giro.de.h > 80) giro.vx = giro.vy = 0; giro.de = null};
cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', suelta); cv.addEventListener('pointerleave', () => {raton.hay = 0});
talla(); decide();

// para pruebas: proyecto.pon(tramo, segundos) enseña ese instante
window.proyecto = {pon(i, s, onda = 99) {vivo = false; tramo = i; t = s; nace = 4; ondaT = onda; if (onda < 50) ondaEn = rutas[i].b.v; pinta()}};
}
}
