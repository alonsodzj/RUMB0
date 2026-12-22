/* Sonido de los deslizadores de Rumbo. Todo sintetizado, sin grabaciones.
   Escucha en el documento lo que hacen los .desl de controles.js; no hay que conectar cada uno.
   Los toques cortos se calculan una vez en memoria y luego solo se reproducen. */
const Desliza = (() => {
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const azar = (a, b) => a + Math.random() * (b - a);
const TAU = Math.PI * 2;

/* --- piezas --- */
/* Golpe sobre un cuerpo que resuena: modos [Hz, nivel, caída en ms] y un roce inicial [nivel, caída en ms, brillo 0..1]. */
function golpe(ctx, modos, roce = [0, 1, 1], ataque = .4) {
  const sr = ctx.sampleRate, n = Math.max(...modos.map(m => m[2]), roce[1]) * 7e-3 * sr | 0;
  const b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), at = ataque * 1e-3 * sr;
  for (const [f, a, ms] of modos) {
    const w = TAU * f / sr, k = Math.exp(-1e3 / ms / sr);
    for (let i = 0, g = a; i < n; i++, g *= k) d[i] += Math.sin(w * i) * g;
  }
  const k = Math.exp(-1e3 / roce[1] / sr);
  for (let i = 0, g = roce[0], y = 0; i < n; i++, g *= k) {y += (Math.random() * 2 - 1 - y) * roce[2]; d[i] += y * g}
  const cola = n * .1;
  for (let i = 0; i < n; i++) d[i] *= Math.min(1, i / at, (n - i) / cola);
  return b;
}

/* --- el sonido: Táctil ---
   pasos: muescas en todo el recorrido; min: segundos entre dos muescas; nivel: volumen;
   tono: [al principio, cuánto sube hasta el final]. p es la posición (0..1) y v la velocidad (0..1). */
const TACTIL = {
  pasos: 38, min: .028, nivel: 0.68, tono: [.95, .1],
  muesca: (c, z) => golpe(c, [[1320 * z(), .7, 2.6], [215, .6, 7]], [.12, .5, .6], .25),
  tope: c => golpe(c, [[1100, .4, 4], [140, 1, 20]], [.15, .8, .5], .4)
};

/* --- instrumento, montado sobre un contexto de audio --- */
function instrumento(ctx, nodo) {
  const {pasos, min, nivel, tono: [k0, k1], muesca, tope} = TACTIL;
  const sal = new GainNode(ctx, {gain: nivel}), topeB = tope(ctx);
  const muescas = Array.from({length: 5}, () => muesca(ctx, () => azar(.98, 1.02))); // cinco casi iguales, para que no suene a máquina
  sal.connect(nodo);
  let sonado = -1, ultima = -1;
  function toca(buffer, v, k, cu = 0) {
    const s = new AudioBufferSourceNode(ctx, {buffer, playbackRate: k});
    s.connect(new GainNode(ctx, {gain: v})).connect(sal);
    s.start(cu && ctx.currentTime + cu);
  }
  const tic = (v, k, cu) => toca(muescas[Math.random() * muescas.length | 0], v, k, cu);
  const casilla = p => Math.min(pasos - 1, p * pasos | 0);
  const marca = p => {sonado = casilla(p); ultima = ctx.currentTime};
  return {
    coger(p) {sonado = casilla(p); tic(.65, k0 * .82)},
    mueve(p, v, forzar) {
      if ((casilla(p) === sonado && !forzar) || ctx.currentTime - ultima < min * azar(.9, 1.15)) return;
      marca(p); tic(.85 - .35 * v, k0 + k1 * p + azar(-.012, .012));
    },
    salto(p) {marca(p); tic(.8, k0 * .85); tic(1, k0 + k1 * p, .055)},
    tope(p, v) {marca(p); toca(topeB, .6 + .4 * v, .95 + .1 * p)},
    soltar() {tic(.5, k0 * .9)}
  };
}

/* --- gestos --- */
let mudo = false, montado = null, origen = () => {Audio2.init(); return Audio2.salida};
const curvas = {dur: .55}; // misma curva que en controles.js, para que el tono siga al pomo
function suena() {
  const o = mudo ? null : origen();
  if (!o) return null;
  if (montado?.ctx !== o.ctx) montado = {ctx: o.ctx, i: instrumento(o.ctx, o.nodo)};
  return montado.i;
}
const pos = i => {const a = +i.min || 0, b = i.max === '' ? 100 : +i.max; return lim((i.value - a) / (b - a)) ** (curvas[i.id] || 1)};
const ultimas = new WeakMap(); // última posición oída de cada deslizador
let g = null;
const extremo = p => p <= 0 || p >= 1;

addEventListener('pointerdown', e => {
  const caja = e.target.closest?.('.desl'), inp = caja?.querySelector('input');
  if (g || e.button || !inp || inp.disabled) return;
  ultimas.set(inp, pos(inp));
  g = {id: e.pointerId, inp, i: suena(), ancho: caja.offsetWidth, x: e.clientX, t: e.timeStamp, v: 0, vivo: false, tope: extremo(pos(inp)), raton: e.pointerType === 'mouse'};
}, true); // antes de que controles.js mueva el valor
function empieza(p) {if (!g.vivo) {g.vivo = true; g.i?.coger(p)}}
addEventListener('pointerdown', e => {if (g?.id === e.pointerId && g.raton) empieza(pos(g.inp))}); // con el dedo se espera a saber que no es un desplazamiento
addEventListener('pointermove', e => {
  if (g?.id !== e.pointerId) return;
  const dt = Math.max(4, e.timeStamp - g.t), v = Math.abs(e.clientX - g.x) / g.ancho / dt * 1e3 / 2.5;
  if (e.clientX === g.x) return;
  g.v += (lim(v) - g.v) * .45; g.x = e.clientX; g.t = e.timeStamp;
  const p = pos(g.inp);
  if (g.vivo && !extremo(p)) g.i?.mueve(p, g.v);
});
addEventListener('input', e => {
  const inp = e.target;
  if (inp.type !== 'range' || !inp.closest('.desl')) return;
  const p = pos(inp), antes = ultimas.get(inp) ?? p;
  ultimas.set(inp, p);
  if (g?.inp === inp) {
    if (!g.vivo && Math.abs(p - antes) > .06) {g.vivo = true; g.i?.salto(p)} else empieza(antes);
    if (extremo(p) && !g.tope) g.i?.tope(p, g.v);
    g.tope = extremo(p);
    return;
  }
  const i = suena(); // teclado
  if (!i) return;
  if (extremo(p) && !extremo(antes)) i.tope(p, .3); else i.mueve(p, .35, true);
});
function suelta(e) {
  if (g?.id !== e.pointerId) return;
  const {i, vivo, tope} = g;
  g = null;
  if (vivo && !tope) i?.soltar(); // el tope ya ha sonado
}
addEventListener('pointerup', suelta); addEventListener('pointercancel', suelta);

return {
  instrumento,
  set mudo(x) {mudo = x},
  set origen(f) {origen = f} // devuelve {ctx, nodo}
};
})();
