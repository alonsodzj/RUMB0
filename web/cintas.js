/* Cintas "Remove before flight": tela simulada (Verlet) que se retira tirando, con un toque o con el teclado.
   Cintas.abre({en, alTerminar}) las monta en `en` y llama una vez a alTerminar({recuento}) al retirar la última o al saltarlas;
   `recuento` es el rectángulo de la cápsula inferior, por si lo siguiente quiere nacer de ella. Se desmonta sola.
   Cintas.cierra() las quita sin avisar. El WebGL propio solo trabaja mientras hay cintas a la vista. */
const Cintas = (() => {
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suena = (k, ...a) => {if (typeof Audio2 !== 'undefined') Audio2[k]?.(...a)};
const ZONAS = ['Sensores', 'Motores', 'Tren'].map(z => Idioma.t(z));

/* --- tela --- */
const NX = 5, NY = 27, N = NX * NY, CORDON = 30, PASO = 1 / 120, TIRON = 95, GRUESO = 7, CAPAS = 8;
let ANCHO = 86, LARGO = 330;
const uniones = []; // [a, b, columnas, filas, rigidez]
for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
  const une = (di, dj, k) => {if (i + di >= 0 && i + di < NX && j + dj < NY) uniones.push([j * NX + i, (j + dj) * NX + i + di, di, dj, k])};
  une(1, 0, 1); une(0, 1, 1); une(1, 1, .5); une(-1, 1, .5); une(4, 0, .7); une(0, 2, .5); une(0, 4, .35); // las dos últimas: cincha gruesa, se comba pero no se arruga
}
// en listas planas: es el bucle que más se repite
const UN = uniones.length, UA = Uint16Array.from(uniones, u => u[0] * 3), UB = Uint16Array.from(uniones, u => u[1] * 3), UK = Float32Array.from(uniones, u => u[4] / 2), UL = new Float32Array(UN);
const talla = () => uniones.forEach((u, n) => UL[n] = Math.hypot(u[2] * ANCHO / (NX - 1), u[3] * LARGO / (NY - 1)));
class Cinta {
  constructor(n) {
    this.n = n; this.p = new Float32Array(N * 3); this.q = new Float32Array(N * 3); this.nor = new Float32Array(N * 3);
    this.suelta = false; this.fin = false; this.alfa = 1; this.mano = null; this.hunde = 0; this.semilla = n * 2.4 + 1;
  }
  coloca(x, y) { // colgada en reposo, algo girada para que al caer coja vuelo
    this.x = x; this.y = this.yFin = y;
    for (let k = 0; k < N; k++) {
      const i = k % NX, j = k / NX | 0, a = calma.matches ? 0 : Math.sin(this.semilla + j * .1) * .3, u = (i / (NX - 1) - .5) * ANCHO;
      this.p.set([x + u * Math.cos(a), y + CORDON + j * LARGO / (NY - 1), u * Math.sin(a)], k * 3);
    }
    this.q.set(this.p);
  }
  largoHasta(k) {return CORDON + (k / NX | 0) * LARGO / (NY - 1)}
  mueveAncla(x, y) { // al cambiar el tamaño de la ventana
    const dx = x - this.x, dy = y - this.y;
    for (const a of [this.p, this.q]) for (let k = 0; k < N; k++) {a[k * 3] += dx; a[k * 3 + 1] += dy}
    this.x = x; this.y = y;
  }
  tension() {
    const m = this.mano;
    return m && !this.suelta ? Math.max(0, Math.hypot(m.x - this.x, m.y - this.y) - this.largoHasta(m.k)) : 0;
  }
  paso(t) {
    const {p, q, nor} = this, g = 2700 * PASO * PASO, dx = ANCHO / (NX - 1);
    const u = this.tension() / TIRON;
    this.hunde += (u * 9 - this.hunde) * .2;
    const ay = this.y + this.hunde;
    for (let k = 0; k < N; k++) {
      const a = k * 3, j = k / NX | 0;
      let vx = p[a] - q[a], vy = p[a + 1] - q[a + 1], vz = p[a + 2] - q[a + 2];
      // el aire frena lo que choca de cara y deja pasar lo que va de canto: de ahí el ondeo al caer
      const r = (vx * nor[a] + vy * nor[a + 1] + vz * nor[a + 2]) * .03;
      vx = (vx - nor[a] * r) * .994; vy = (vy - nor[a + 1] * r) * .997; vz = (vz - nor[a + 2] * r) * .99;
      const s = this.semilla, h = j / NY;
      const brisa = Math.sin(t * 1.3 + s - h * 3.2) * 62 + Math.sin(t * 2.3 + s * 3 - h * 4) * 26;
      q[a] = p[a]; q[a + 1] = p[a + 1]; q[a + 2] = p[a + 2];
      p[a] += vx + (Math.sin(t * .9 + s * 2 - h * 2) * 34 + (this.suelta ? 0 : (k % NX - 2) * 170)) * PASO * PASO; // los bordes tiran hacia fuera: el rótulo acaba mirando de frente
      p[a + 1] += vy + g;
      p[a + 2] += vz + (brisa + Math.sin(t * 1.7 + s + k % NX * .8) * 16) * PASO * PASO;
    }
    for (let it = 0; it < 7; it++) {
      for (let u = 0; u < UN; u++) {
        const i = UA[u], j = UB[u], x = p[j] - p[i], y = p[j + 1] - p[i + 1], z = p[j + 2] - p[i + 2];
        const L = Math.sqrt(x * x + y * y + z * z) || 1e-6, f = (L - UL[u]) / L * UK[u];
        p[i] += x * f; p[i + 1] += y * f; p[i + 2] += z * f; p[j] -= x * f; p[j + 1] -= y * f; p[j + 2] -= z * f;
      }
      const m = this.mano;
      if (m && !this.suelta) { // la fila cogida se inclina con la cinta: sin quiebro en la mano
        const L = Math.hypot(m.x - this.x, m.y - ay) || 1;
        m.cx = Math.max(.2, (m.y - ay) / L); m.cy = -(m.x - this.x) / L;
      }
      if (m) for (let i = 0; i < NX; i++) { // la mano coge la fila entera, no un solo punto
        const a = ((m.k / NX | 0) * NX + i) * 3, w = .5, o = (i / (NX - 1) - .5) * ANCHO;
        p[a] += (m.x + o * (m.cx ?? 1) - p[a]) * w; p[a + 1] += (m.y + o * (m.cy ?? 0) - p[a + 1]) * w; p[a + 2] += (14 - p[a + 2]) * w * .4;
      }
      if (!this.suelta) for (let k = 0; k < N; k++) { // nada se aleja del enganche más de lo que da la tela
        const a = k * 3, x = p[a] - this.x, y = p[a + 1] - ay, z = p[a + 2], L = Math.sqrt(x * x + y * y + z * z), l = this.largoHasta(k), o = (k % NX - 2) * dx;
        const M = Math.sqrt(l * l + o * o) * (1 + .05 * Math.min(u, 1));
        if (L > M) {const f = M / L; p[a] = this.x + x * f; p[a + 1] = ay + y * f; p[a + 2] = z * f}
      }
    }
    if (this.suelta && !this.mano) {let alto = 1e9; for (let k = 0; k < N; k++) alto = Math.min(alto, p[k * 3 + 1]); if (alto > innerHeight + 60) this.fin = true}
  }
  normales() {
    const {p, nor} = this;
    for (let k = 0; k < N; k++) {
      const i = k % NX, j = k / NX | 0, a = (i ? k - 1 : k) * 3, b = (i < NX - 1 ? k + 1 : k) * 3, c = (j ? k - NX : k) * 3, d = (j < NY - 1 ? k + NX : k) * 3;
      const x1 = p[b] - p[a], y1 = p[b + 1] - p[a + 1], z1 = p[b + 2] - p[a + 2], x2 = p[d] - p[c], y2 = p[d + 1] - p[c + 1], z2 = p[d + 2] - p[c + 2];
      const x = y1 * z2 - z1 * y2, y = z1 * x2 - x1 * z2, z = x1 * y2 - y1 * x2, L = Math.sqrt(x * x + y * y + z * z) || 1;
      nor[k * 3] = x / L; nor[k * 3 + 1] = y / L; nor[k * 3 + 2] = z / L;
    }
  }
}

/* --- dibujo de la tela --- */
let gl, prog, U, vPos, vNor, tex, lienzo, total, COLOR = [1, .667, 0];
function monta() {
  if (gl) return true;
  lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true');
  gl = lienzo.getContext('webgl', {alpha: true, antialias: true, premultipliedAlpha: true});
  if (!gl) return false;
  lienzo.addEventListener('webglcontextlost', () => {gl = null});
  const crea = (tipo, s) => {const o = gl.createShader(tipo); gl.shaderSource(o, s); gl.compileShader(o); return o};
  prog = gl.createProgram();
  gl.attachShader(prog, crea(gl.VERTEX_SHADER, `attribute vec3 p,n;attribute vec2 u;uniform vec2 tam;varying vec3 vn;varying vec2 vu;
void main(){float w=1.-p.z/1000.;vn=n;vu=u;gl_Position=vec4((p.x/tam.x*2.-1.),(1.-p.y/tam.y*2.),-p.z/2000.,w);}`));
  gl.attachShader(prog, crea(gl.FRAGMENT_SHADER, `precision mediump float;uniform sampler2D t;uniform float alfa,liso,canto;uniform vec3 color;varying vec3 vn;varying vec2 vu;
void main(){if(liso>1.5){vec2 b=min(vu,1.-vu);gl_FragColor=vec4(0.,0.,0.,alfa*smoothstep(0.,.2,b.x)*smoothstep(0.,.05,b.y));return;}
if(liso>.5){gl_FragColor=vec4(color,1.)*alfa;return;}
bool rev=vn.z<0.;vec3 n=normalize(rev?-vn:vn);vec4 c=texture2D(t,vu);if(c.a<.04)discard;
if(canto>.5){float l=.5+.3*n.z;gl_FragColor=vec4(color*l*c.a*alfa,c.a*alfa);return;}
float d=dot(n,normalize(vec3(-.45,-.35,.82)));float luz=.5+.58*smoothstep(-.1,1.,d);float brillo=pow(max(dot(n,normalize(vec3(-.3,-.2,1.))),0.),24.)*.1;
gl_FragColor=vec4((c.rgb*luz*(rev?.9:1.)+brillo*c.a)*alfa,c.a*alfa);}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  U = Object.fromEntries(['tam', 't', 'alfa', 'liso', 'canto', 'color'].map(k => [k, gl.getUniformLocation(prog, k)]));
  const uv = new Float32Array(N * 2), ind = [];
  for (let k = 0; k < N; k++) {
    const i = k % NX, j = k / NX | 0;
    uv[k * 2] = i / (NX - 1); uv[k * 2 + 1] = j / (NY - 1);
    if (i < NX - 1 && j < NY - 1) ind.push(k, k + 1, k + NX, k + 1, k + NX + 1, k + NX);
  }
  total = ind.length;
  const buf = (loc, n, datos) => {const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); if (datos) gl.bufferData(gl.ARRAY_BUFFER, datos, gl.STATIC_DRAW); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, gl.FLOAT, false, 0, 0); return b};
  vPos = buf(gl.getAttribLocation(prog, 'p'), 3); vNor = buf(gl.getAttribLocation(prog, 'n'), 3); buf(gl.getAttribLocation(prog, 'u'), 2, uv);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ind), gl.STATIC_DRAW);
  tex = gl.createTexture(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  estampa();
  document.fonts?.load('20px Michroma').then(() => gl && estampa(), () => {});
  return true;
}
/* La cinta: cincha de acento con trama, pespunte, ojal metálico y rótulo a lo largo */
function estampa() {
  const W = 512, H = 2048, l = document.createElement('canvas'), x = l.getContext('2d'), e = getComputedStyle(document.documentElement);
  const mag = e.getPropertyValue('--mag').trim() || '#FFAA00', sobre = e.getPropertyValue('--sobre').trim() || '#0c0d0f';
  COLOR = [1, 3, 5].map(i => parseInt(mag.slice(i, i + 2), 16) / 255);
  if (COLOR.some(isNaN)) COLOR = [1, .667, 0];
  l.width = W; l.height = H;
  x.scale(W / ANCHO, H / LARGO);
  const m = ANCHO / 2, oy = 24;
  x.fillStyle = mag; x.beginPath(); x.roundRect(.5, .5, ANCHO - 1, LARGO - 1, 13); x.fill();
  x.globalCompositeOperation = 'source-atop';
  x.fillStyle = 'rgba(90,45,0,.13)'; for (let y = 0; y < LARGO; y += 3) x.fillRect(0, y, ANCHO, 1.3); // trama
  const g = x.createLinearGradient(0, 0, ANCHO, 0); // cantos redondeados
  for (const [o, c] of [[0, 'rgba(70,32,0,.42)'], [.07, 'rgba(70,32,0,0)'], [.93, 'rgba(70,32,0,0)'], [1, 'rgba(70,32,0,.5)']]) g.addColorStop(o, c);
  x.fillStyle = g; x.fillRect(0, 0, ANCHO, LARGO);
  x.globalCompositeOperation = 'source-over';
  x.strokeStyle = 'rgba(80,38,0,.6)'; x.lineWidth = 1.3; x.lineCap = 'round'; x.setLineDash([4.5, 3.5]);
  x.beginPath(); x.roundRect(6.5, 6.5, ANCHO - 13, LARGO - 13, 8); x.stroke(); x.setLineDash([]);
  const t = x.createLinearGradient(m - 11, oy - 11, m + 11, oy + 11); t.addColorStop(0, '#eef0f4'); t.addColorStop(.5, '#8d929b'); t.addColorStop(1, '#d3d7de');
  x.fillStyle = t; x.beginPath(); x.arc(m, oy, 11, 0, 7); x.fill();
  x.globalCompositeOperation = 'destination-out'; x.beginPath(); x.arc(m, oy, 6, 0, 7); x.fill(); x.globalCompositeOperation = 'source-over';
  x.translate(m, 46); x.rotate(Math.PI / 2); x.textBaseline = 'middle'; x.fillStyle = x.strokeStyle = sobre;
  x.font = '20px Michroma, Inter, sans-serif';
  const s = 'REMOVE BEFORE FLIGHT', c = (LARGO - 66) / x.measureText(s).width;
  x.scale(c, c * 1.45); x.lineWidth = 1.1; x.lineJoin = 'round'; x.strokeText(s, 0, 1); x.fillText(s, 0, 1);
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, l);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const an = gl.getExtension('EXT_texture_filter_anisotropic');
  if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 8);
}
const capa = new Float32Array(N * 3), hilo = new Float32Array(N * 3), cero = new Float32Array(N * 3);
function dibuja() {
  const d = Math.min(devicePixelRatio || 1, 2), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d);
  if (lienzo.width !== W || lienzo.height !== H) {lienzo.width = W; lienzo.height = H}
  gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(U.tam, innerWidth, innerHeight);
  const sube = (b, a) => {gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW)};
  for (const c of cintas) {
    if (c.fin) continue;
    // sombra blanda sobre el mapa
    for (let k = 0; k < N * 3; k += 3) {capa[k] = c.p[k] + 9; capa[k + 1] = c.p[k + 1] + 15; capa[k + 2] = 0}
    gl.disable(gl.DEPTH_TEST); gl.uniform1f(U.liso, 2); gl.uniform1f(U.alfa, .42 * c.alfa); sube(vPos, capa); sube(vNor, c.nor);
    gl.drawElements(gl.TRIANGLES, total, gl.UNSIGNED_SHORT, 0); gl.uniform1f(U.liso, 0); gl.enable(gl.DEPTH_TEST);
    gl.uniform1f(U.alfa, c.alfa);
    if (!c.suelta) { // cordón del enganche al ojal, con la misma malla plegada en un lazo fino
      const o = (NX + 2) * 3, mx = c.p[o], my = c.p[o + 1] + 9, mz = c.p[o + 2];
      for (let k = 0; k < N; k++) {
        const i = k % NX, v = (k / NX | 0) / (NY - 1), lado = i < 2 ? -1 : 1, borde = i === 0 || i === 3 ? -1.5 : 1.5, ab = Math.sin(v * Math.PI) * 5.5;
        hilo[k * 3] = c.x + (mx - c.x) * v + (i === 2 ? -ab + 1.5 : lado * ab + borde); hilo[k * 3 + 1] = c.y + c.hunde - 4 + (my - c.y - c.hunde + 4) * v; hilo[k * 3 + 2] = mz * v + GRUESO;
      }
      gl.uniform1f(U.liso, 1); gl.uniform3f(U.color, .76, .78, .82);
      sube(vPos, hilo); sube(vNor, cero);
      for (let j = 0; j < NY - 1; j++) for (const i of [0, 3]) gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, (j * (NX - 1) + i) * 12);
      gl.uniform1f(U.liso, 0);
    }
    // grosor: la misma malla repetida a lo largo de su normal; las capas de dentro son el canto.
    // Lo de atrás se desplaza un poco abajo y a la derecha para que el canto se vea también de frente
    sube(vNor, c.nor); gl.uniform3f(U.color, ...COLOR);
    for (let h = 0; h < CAPAS; h++) {
      const o = (h / (CAPAS - 1) - .5) * GRUESO;
      for (let k = 0; k < N * 3; k += 3) {
        const z = c.nor[k + 2] * o;
        capa[k] = c.p[k] + c.nor[k] * o - z * .45; capa[k + 1] = c.p[k + 1] + c.nor[k + 1] * o - z * .6; capa[k + 2] = c.p[k + 2] + z;
      }
      gl.uniform1f(U.canto, h && h < CAPAS - 1 ? 1 : 0); sube(vPos, capa);
      gl.drawElements(gl.TRIANGLES, total, gl.UNSIGNED_SHORT, 0);
    }
    gl.uniform1f(U.canto, 0);
  }
}

/* --- bucle --- */
let cintas = [], raf = 0, ant = 0, resto = 0, reloj = 0;
function cuadro(ms) {
  raf = requestAnimationFrame(cuadro);
  avanza(ant ? Math.min((ms - ant) / 1000, .05) : PASO);
  ant = ms;
}
function avanza(dt) {
  if (!gl) return;
  resto += dt;
  while (resto >= PASO) {
    resto -= PASO; reloj += PASO;
    for (const c of cintas) if (!c.fin) {
      if (c.entra > 0) { // cae desde el borde superior
        c.entra = Math.max(0, c.entra - PASO);
        const u = 1 - lim(c.entra / .8), y = c.yFin - (LARGO + 140) * (1 - u) ** 4; // frena al llegar y la tela sigue sola
        c.y = y;
      }
      if (calma.matches) {if (c.suelta) c.seva = true}
      else {c.normales(); c.paso(reloj)}
      if (c.seva && (c.alfa -= PASO / .25) <= 0) c.fin = true;
      if (c.tension() > TIRON) retira(c);
    }
  }
  for (const c of cintas) {if (!c.fin) c.normales(); if (c.pill && !c.suelta) c.pill.style.transform = `translate(${c.x}px,${c.y + c.hunde}px) translate(-50%,-100%)`}
  dibuja();
  if (cintas.every(c => c.fin)) para();
}
function para() {cancelAnimationFrame(raf); raf = 0; ant = 0; if (gl) dibuja()}

/* --- interfaz --- */
let raiz = null, avisa = null, piezas = null, espera = 0;
const el = (tag, clase, texto) => {const e = document.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; if (tag === 'button') e.type = 'button'; return e};
const anima = (e, k, o) => e.animate(k, {easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'both', ...o, ...(calma.matches ? {duration: 1, delay: 0} : {})});

function sitio(i) {
  const mv = innerWidth <= 760, sep = Math.min(mv ? innerWidth * .29 : 150, 150);
  return [innerWidth / 2 + (i - 1) * sep, mv ? 98 : i === 1 ? 80 : 58];
}
function recoloca() {
  for (const c of cintas) if (!c.suelta) {const [x, y] = sitio(c.n); c.mueveAncla(x, y); c.yFin = y; c.entra = 0; ponBoton(c)}
  if (!raf && raiz) dibuja();
}
function ponBoton(c) {c.boton.style.height = CORDON + LARGO + 34 + 'px'; c.boton.style.width = ANCHO + 18 + 'px'; c.boton.style.transform = `translate(${c.x - ANCHO / 2 - 9}px,${c.yFin - 34}px)`}

function abre({en, alTerminar}) {
  if (raiz) quita();
  LARGO = lim(innerHeight * .46, 170, 350); ANCHO = Math.min(lim(LARGO * .25, 54, 86), innerWidth * .23); talla();
  if (!monta()) {alTerminar?.({}); return} // sin WebGL no hay cintas, pero sí despegue
  estampa();
  avisa = alTerminar;
  raiz = el('div', 'cintas'); raiz.append(lienzo);
  cintas = ZONAS.map((zona, i) => {
    const c = new Cinta(i), [x, y] = sitio(i);
    c.coloca(x, y);
    if (!calma.matches) {c.entra = .8 + i * .11; c.mueveAncla(x, y - LARGO - 140)}
    c.pill = el('div', 'ancla pieza', zona); c.pill.setAttribute('aria-hidden', 'true');
    c.boton = el('button', 'tira'); c.boton.setAttribute('aria-label', Idioma.t('Retirar la cinta: {x}', {x: zona}));
    ponBoton(c); agarre(c);
    raiz.append(c.pill, c.boton);
    return c;
  });
  const cuenta = el('div', 'cuenta pieza'), txt = el('p', '', Idioma.t('Retira las tres cintas')), puntos = el('div', 'puntos'), salta = el('button', '', Idioma.t('Saltar'));
  txt.setAttribute('role', 'status'); puntos.append(...ZONAS.map(() => el('i')));
  salta.onclick = () => {suena('clic'); termina()};
  cuenta.append(puntos, txt, salta); raiz.append(cuenta); en.append(raiz);
  piezas = {cuenta, txt, puntos};
  anima(cuenta, [{opacity: 0, transform: 'translateY(14px) scale(.97)'}, {opacity: 1, transform: 'none'}], {duration: 600, delay: 200});
  cintas[0].boton.focus({preventScroll: true});
  addEventListener('resize', recoloca);
  ant = resto = 0; cancelAnimationFrame(raf); raf = requestAnimationFrame(cuadro);
}
function agarre(c) {
  const b = c.boton; let ini = null;
  b.onpointerdown = e => {
    if (c.suelta || e.button) return;
    let m = 1e9, k = 0;
    for (let i = 2; i < N; i += NX) {const d = Math.hypot(c.p[i * 3] - e.clientX, c.p[i * 3 + 1] - e.clientY); if (d < m) {m = d; k = i}}
    ini = {x: e.clientX, y: e.clientY, dx: c.p[k * 3] - e.clientX, dy: c.p[k * 3 + 1] - e.clientY, lejos: 0};
    c.mano = {k, x: c.p[k * 3], y: c.p[k * 3 + 1]};
    try {b.setPointerCapture(e.pointerId)} catch {}
    suena('tela');
  };
  b.onpointermove = e => {if (!ini || !c.mano) return; ini.lejos = Math.max(ini.lejos, Math.hypot(e.clientX - ini.x, e.clientY - ini.y)); c.mano.x = e.clientX + ini.dx; c.mano.y = e.clientY + ini.dy};
  b.onpointerup = b.onpointercancel = e => {
    if (!ini) return;
    const toque = e.type === 'pointerup' && ini.lejos < 6; // un toque sin arrastrar también la retira
    ini = null; c.mano = null;
    if (toque) retira(c);
  };
  b.onclick = e => {if (!e.detail) retira(c)}; // teclado y lectores de pantalla
}
function retira(c) {
  if (c.suelta || !avisa) return;
  c.suelta = true; c.entra = 0;
  const sacudida = c.mano ? 1.5 : 4;
  for (let k = 0; k < NX * 5; k++) {c.q[k * 3 + 1] -= sacudida * (1 - k / NX / 5); c.q[k * 3 + 2] += (c.n % 2 ? 1 : -1) * 1.2}
  if (c.mano) setTimeout(() => c.mano = null, 700); // no se queda pegada al dedo
  const quedan = cintas.filter(x => !x.suelta).length;
  suena('cinta', 2 - quedan); navigator.vibrate?.(18);
  const base = `translate(${c.x}px,${c.y}px) translate(-50%,-100%)`;
  anima(c.pill, [{transform: base + ' translateY(8px)', opacity: 1}, {transform: base + ' translateY(-7px)', opacity: 1, offset: .35}, {transform: base + ' translateY(-22px)', opacity: 0}], {duration: 620});
  piezas.puntos.children[2 - quedan].classList.add('fuera');
  piezas.txt.textContent = Idioma.t(quedan ? quedan === 1 ? 'Queda una cinta' : 'Quedan dos cintas' : 'Avión listo');
  const conFoco = document.activeElement === c.boton;
  if (quedan && conFoco) cintas.find(x => !x.suelta).boton.focus({preventScroll: true});
  // el botón sigue capturando el puntero hasta que se suelta
  c.boton.tabIndex = -1; c.boton.setAttribute('aria-hidden', 'true'); c.boton.style.pointerEvents = 'none';
  if (!quedan) espera = setTimeout(termina, calma.matches ? 0 : 520);
}
/* Todas fuera: avisa y se desmonta cuando terminan de caer */
function termina() {
  if (!avisa) return;
  const f = avisa, r = piezas.cuenta.getBoundingClientRect();
  avisa = null;
  despeja(180);
  f({recuento: r});
}
function cierra() {if (avisa) {avisa = null; despeja(250)}}
function despeja(ms) {
  clearTimeout(espera); removeEventListener('resize', recoloca);
  raiz.inert = true;
  for (const c of cintas) {
    c.mano = null;
    if (!c.suelta) {c.suelta = c.seva = true; anima(c.pill, [{opacity: 1}, {opacity: 0}], {duration: 250})}
  }
  anima(piezas.cuenta, [{opacity: 1}, {opacity: 0}], {duration: ms, easing: 'linear'});
  const r = raiz;
  setTimeout(() => raiz === r && quita(), 1500); // margen para que acaben de caer
}
function quita() {
  clearTimeout(espera); removeEventListener('resize', recoloca);
  cintas = []; avisa = null; para(); raiz.remove(); raiz = null;
}
return {abre, cierra};
})();
