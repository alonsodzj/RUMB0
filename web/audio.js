/* Sonido de Rumbo. Todo se sintetiza aquí con Web Audio: no hay ningún archivo grabado.
   Afinado en re: el zumbido de crucero es un re (73,4 Hz) y los avisos usan notas de su escala. */
const Audio2 = (() => {
const vol = {motor: .6, cabina: .6, viento: .35, lluvia: 0, avisos: .7};
const REPOSO = 30; // segundos sin sonar antes de dormir el contexto para no gastar batería
const FONDO = .5; // nivel del ambiente frente a los avisos
const bus = {};
let c, maestro, fondo, escena, eco, cap, onda;
let blanco, rosa, marron, vaiven;
let gases = 0, aire = 0, activo = false, reposo = 0, ultTic = -1, tau = 1, lluvia = null, turno = 0, cual = 'cristal';
const agua = {};

/* --- utilidades --- */
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rampa = (x, a, b) => (x = lim((x - a) / (b - a)), x * x * (3 - 2 * x));
const azar = (a, b) => a + Math.random() * (b - a);
const G = v => new GainNode(c, {gain: v});
const lenta = p => {try {p.automationRate = 'k-rate'} catch {} return p}; // un valor por bloque: gasta bastante menos
const F = (type, frequency, Q = .7, gain = 0) => {
  const f = new BiquadFilterNode(c, {type, frequency, Q, gain});
  lenta(f.frequency);
  return f;
};
const P = pan => new StereoPannerNode(c, {pan});
const une = (...n) => {for (let i = 1; i < n.length; i++) n[i - 1].connect(n[i]); return n[n.length - 1]};
/* Momento de inicio de un efecto. El audio se calcula por bloques: sin este margen (unos 20 ms)
   el ataque de los sonidos cortos cae en un bloque ya pasado y el clic casi no se oye. */
const ya = () => c.currentTime + (c.baseLatency || .01) + .01;
const va = (p, v, t) => p.setTargetAtTime(v, c.currentTime, Math.max(.005, t));

/* --- taller: calcula las formas de onda ---
   Solo usa sus argumentos, porque su código se copia tal cual a un worker. Cada función devuelve
   los canales; los `yield` marcan dónde puede pararse si hay que calcular en la propia página. */
function taller() {
  return {
    /* Ruido estéreo en bucle. La cola se funde con el principio a potencia constante, así que
       no hay costura, y todos los colores salen con el mismo nivel eficaz (0,2). */
    * ruido(sr, seg, color) {
      const n = seg * sr | 0, x = Math.min(sr * .6, n / 3) | 0, canales = [];
      for (let ch = 0; ch < 2; ch++) {
        const t = new Float32Array(n + x), d = new Float32Array(n);
        let m = 0, p0 = 0, p1 = 0, p2 = 0, e = 0;
        for (let i = -8000; i < n + x; i++) { // las primeras muestras solo asientan los filtros
          const w = Math.random() * 2 - 1;
          let v = w;
          if (color === 'marron') v = m = m * .985 + w * .1;
          else if (color === 'rosa') {
            p0 = .99765 * p0 + w * .099; p1 = .963 * p1 + w * .2965; p2 = .57 * p2 + w * 1.0527;
            v = p0 + p1 + p2 + w * .1848;
          }
          if (i >= 0) {t[i] = v; e += v * v}
          if (!(i & 8191)) yield;
        }
        const k = .2 / Math.sqrt(e / (n + x));
        for (let i = 0; i < n; i++) d[i] = k * (i < x ? t[i] * Math.sqrt(i / x) + t[n + i] * Math.sqrt(1 - i / x) : t[i]);
        canales.push(d);
        yield;
      }
      return canales;
    },
    /* Movimiento lento e irregular (-1..1); se reproduce muy despacio para mecer niveles y filtros. */
    * vaiven() {
      const n = 8192, d = new Float32Array(n);
      for (let k = 1; k < 22; k++) {
        const f = Math.random() * 7, a = 1 / Math.sqrt(k + 2);
        for (let i = 0; i < n; i++) d[i] += a * Math.sin(k * i / n * Math.PI * 2 + f);
        yield;
      }
      const m = d.reduce((a, v) => Math.max(a, Math.abs(v)), 0);
      return [d.map(v => v / m)];
    },
    /* Eco corto y oscuro de cabina para los avisos. */
    * eco(sr) {
      const n = sr * 1.5 | 0, canales = [];
      for (let ch = 0; ch < 2; ch++) {
        const d = new Float32Array(n);
        let y = 0;
        for (let i = 0; i < n; i++) {
          const t = i / sr;
          y += (Math.random() * 2 - 1 - y) * (.08 + .4 * Math.exp(-t * 6));
          d[i] = y * Math.exp(-t * 4.2) * Math.min(1, t / .012);
          if (!(i & 8191)) yield;
        }
        canales.push(d);
      }
      return canales;
    },
    /* Lluvia: suma de gotas sueltas, cada una con su tamaño, su sitio y su distancia. No hay notas,
       solo golpes cortos de ruido con algo de cuerpo. Las del final siguen al principio del bucle.
       dens: gotas por segundo; f: tono (Hz); dur: caída (s); g: nivel [mínimo, margen, exponente];
       gordas: proporción de gotas graves; amort: cuanto más alto, más seca. */
    * lluvia(sr, seg, {dens, f: tonos, dur, g: niveles, gordas = 0, amort = .38, ataque = 8}) {
      const n = seg * sr | 0, L = new Float32Array(n), R = new Float32Array(n);
      const azar = (a, b) => a + Math.random() * (b - a), entre = (a, b) => a * (b / a) ** Math.random();
      for (let k = 0; k < (seg * dens | 0); k++) {
        const gorda = Math.random() < gordas, f = gorda ? entre(130, 340) : entre(...tonos);
        const dura = (gorda ? azar(.012, .024) : azar(...dur)) * sr;
        const g = gorda ? azar(.12, .34) : niveles[0] + niveles[1] * Math.random() ** niveles[2];
        const pan = azar(.02, 1.55), retraso = (pan - .785) * .0006 * sr | 0, gi = g * Math.cos(pan), gd = g * Math.sin(pan);
        const at = gorda ? 60 : ataque, fin = dura * 6 | 0, a = Math.random() * n | 0;
        // resonador muy amortiguado movido por ruido: da cuerpo a la gota sin que llegue a silbar
        const w = 2 * Math.PI * f / sr, q = Math.exp(-w * (gorda ? .22 : amort)), c1 = 2 * q * Math.cos(w), c2 = q * q, ent = 1 - q;
        const cae = Math.exp(-1 / dura);
        let y1 = 0, y2 = 0, e = 1;
        for (let i = 0; i < fin; i++) {
          const y = c1 * y1 - c2 * y2 + (Math.random() * 2 - 1) * ent * e * (i < at ? i / at : 1), m = (a + i) % n;
          y2 = y1; y1 = y; e *= cae;
          L[m] += y * gi; R[(m + n - retraso) % n] += y * gd; // llega antes al oído más cercano
        }
        if (!(k & 31)) yield;
      }
      let s = 0;
      for (let i = 0; i < n; i++) s += L[i] * L[i] + R[i] * R[i];
      const k = .1 / Math.sqrt(s / n / 2);
      for (let i = 0; i < n; i++) {L[i] *= k; R[i] *= k}
      return [L, R];
    },
    /* Truenos lejanos: ruido muy grave que rueda en varias oleadas. Se calcula a 6 kHz, porque no tiene agudos. */
    * trueno(_, seg) { // los momentos [.2, .63] se repiten en TRUENOS
      const sr = 6000, n = seg * sr | 0, canales = [new Float32Array(n), new Float32Array(n)];
      for (const [en, fuerza] of [[.2, 1], [.63, .7]]) {
        const olas = Array.from({length: 7}, (_, i) => [i * .9 + Math.random() * .8, (.35 + Math.random() * .65) * .8 ** i, .5 + Math.random() * .9]);
        for (const d of canales) {
          let y = 0, z = 0;
          for (let i = 0; i < sr * 13; i++) {
            const t = i / sr;
            let e = 0;
            for (const [t0, g, ancho] of olas) if (t > t0) e += g * Math.min(1, (t - t0) / .25) * Math.exp(-(t - t0) / ancho);
            y += (Math.random() * 2 - 1 - y) * .11; z += (y - z) * .16;
            const m = (en * n + i | 0) % n;
            d[m] += z * e * fuerza * 2.2;
            if (!(i & 8191)) yield;
          }
        }
      }
      return canales;
    }
  };
}
const local = taller();
function guarda(canales, tasa = c.sampleRate) {
  const b = c.createBuffer(canales.length, canales[0].length, tasa);
  canales.forEach((d, i) => b.copyToChannel(d, i));
  return b;
}
function deGolpe(tipo, ...args) {
  const g = local[tipo](c.sampleRate, ...args);
  let r;
  do r = g.next(); while (!r.done);
  return guarda(r.value);
}
/* Calcula varios encargos [tipo, ...args] sin parar la página: en un worker y, si el navegador
   no lo permite, aquí mismo en trozos de unos 5 ms. */
const tasa = ([tipo]) => tipo === 'trueno' ? 6000 : c.sampleRate;
async function calcula(...encargos) {
  try {return (await enWorker(encargos)).map((r, i) => guarda(r, tasa(encargos[i])))} catch {}
  const listos = [];
  for (const [tipo, ...args] of encargos) {
    const g = local[tipo](c.sampleRate, ...args);
    for (let r = {}; !r.done;) {
      const fin = performance.now() + 5;
      do r = g.next(); while (!r.done && performance.now() < fin);
      if (r.done) listos.push(guarda(r.value, tasa([tipo])));
      await new Promise(sigue => setTimeout(sigue));
    }
  }
  return listos;
}
function enWorker(encargos) {
  return new Promise((bien, mal) => {
    const codigo = `const t = (${taller})();
onmessage = ({data: {sr, encargos}}) => postMessage(encargos.map(([tipo, ...args]) => {
  const g = t[tipo](sr, ...args);
  let r;
  do r = g.next(); while (!r.done);
  return r.value;
}));`;
    const url = URL.createObjectURL(new Blob([codigo], {type: 'text/javascript'})), w = new Worker(url);
    const fin = f => e => {w.terminate(); URL.revokeObjectURL(url); f(e.data)};
    w.onmessage = fin(bien); w.onerror = fin(mal);
    w.postMessage({sr: c.sampleRate, encargos});
  });
}

function bucle(b, vel = 1) {
  const s = new AudioBufferSourceNode(c, {buffer: b, loop: true, playbackRate: vel});
  const ini = c.currentTime, desde = Math.random() * b.duration;
  s.start(0, desde);
  s.va = () => (desde + (c.currentTime - ini) * vel) % b.duration; // por dónde va el bucle
  return s;
}
const mece = (param, cuanto, periodo) => une(bucle(vaiven, vaiven.duration / periodo), G(cuanto)).connect(param);

/* --- arranque --- */
function init() {
  if (c) {despierta(); return}
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  c = new AC();
  maestro = G(.8);
  une(maestro, new DynamicsCompressorNode(c, {threshold: -8, knee: 8, ratio: 12, attack: .004, release: .3}), c.destination);
  fondo = G(FONDO); fondo.connect(maestro);
  for (const k in vol) {bus[k] = G(vol[k] ** 2); bus[k].connect(k === 'avisos' ? maestro : fondo)}
  escena = G(1); escena.connect(bus.avisos);
  eco = G(.55);
  blanco = rosa = marron = deGolpe('ruido', .3, 'blanco'); // para el primer clic; lo demás llega enseguida
  prepara();
  // despierta al apoyar el dedo, antes de que llegue el clic; también tras una llamada o un bloqueo del móvil
  for (const e of ['pointerdown', 'keydown']) addEventListener(e, despierta, {passive: true, capture: true});
  document.addEventListener('visibilitychange', () => !document.hidden && activo && despierta());
  despierta();
}
async function prepara() {
  [vaiven, marron, rosa] = await calcula(['vaiven'], ['ruido', 9.1, 'marron'], ['ruido', 7.3, 'rosa']);
  capas();
  if (activo) aplica(tau);
  if (vol.lluvia > 0) ponLluvia();
  const [golpeo, sala] = await calcula(['ruido', 1.5, 'blanco'], ['eco']);
  blanco = golpeo;
  une(eco, new ConvolverNode(c, {buffer: sala}), bus.avisos);
}
function despierta() {
  clearTimeout(reposo);
  if (c.state !== 'running') c.resume()?.catch?.(() => {});
  if (!activo) reposo = setTimeout(() => {if (!activo) c.suspend()?.catch?.(() => {})}, REPOSO * 1000);
}
/* --- capas continuas --- */
function capas() {
  // Turbohélice: dos hélices casi sincronizadas que laten despacio entre sí
  const parc = [0, 1, .7, .62, .4, .34, .2, .17, .1, .08, .05, .04], im = new Float32Array(parc.length);
  const re = Float32Array.from(parc, (a, i) => {const f = i * i * .9; im[i] = a * Math.sin(f); return a * Math.cos(f)});
  onda = c.createPeriodicWave(re, im);
  const paso = F('lowpass', 200, .6), helice = G(0), respira = G(1);
  une(paso, F('peaking', 150, .8, 3), helice, respira, bus.motor);
  mece(respira.gain, .09, 83);
  const osc = [[1, -.4, .3], [1.0042, .4, .3], [.5, 0, .1]].map(([m, pan, g]) => {
    const o = new OscillatorNode(c, {frequency: 42 * m});
    if (m >= 1) o.setPeriodicWave(onda);
    une(o, G(g), P(pan), paso);
    mece(lenta(o.detune), 5, 61 + pan * 20);
    o.start();
    return {o, m};
  });
  const soplo = F('bandpass', 150, .6);
  une(bucle(marron), soplo, G(.75), paso);
  // Silbido de turbina, casi solo en tierra y al dar gases
  const silbido = G(0), turbina = [1, 1.498].map((m, i) => {
    const o = new OscillatorNode(c, {frequency: 700 * m});
    une(o, G(i ? .4 : 1), P(i ? .3 : -.3), silbido);
    o.start();
    return {o, m};
  });
  une(silbido, F('lowpass', 2600), bus.motor);
  // Cabina: cuerpo grave del fuselaje y aire acondicionado
  const cuerpo = G(0), vaCuerpo = G(1), clima = G(0), cierre = F('lowpass', 5200, .5);
  une(bucle(marron, .93), F('lowpass', 520, .5), F('peaking', 190, 1, 3), vaCuerpo, cuerpo, bus.cabina);
  une(bucle(rosa), F('highpass', 380, .5), cierre, clima, bus.cabina);
  mece(vaCuerpo.gain, .06, 97);
  // Viento: una ráfaga independiente a cada lado
  const viento = G(0);
  viento.connect(bus.viento);
  [[-.65, 480, 71, .94], [.65, 640, 103, 1.05]].forEach(([pan, f, periodo, vel]) => {
    const b = F('bandpass', f, .9), g = G(.75);
    une(bucle(rosa, vel), b, g, P(pan), viento);
    mece(b.frequency, f * .4, periodo);
    mece(g.gain, .35, periodo * .77);
  });
  // Rodadura: solo suena con las ruedas en la pista y el avión en marcha
  const rueda = G(0);
  une(bucle(marron, 1.08), F('bandpass', 95, .7), rueda, bus.cabina);
  cap = {paso, helice, osc, soplo, silbido, turbina, cuerpo, clima, cierre, viento, rueda};
}
/* Variantes de lluvia. Cada capa: [fuente, nivel, filtros...]; las fuentes que no son un encargo del
   taller son los ruidos que ya existen. `olas` es cuánto arrecia y afloja la capa marcada con `mece`. */
const FINA = {dens: 1100, f: [1300, 6800], dur: [.0008, .003], g: [.15, 1, 3]};
const CERCA = {dens: 75, f: [480, 2100], dur: [.003, .009], g: [.12, .9, 4], gordas: .09, ataque: 22};
const LLUVIAS = {
  cristal: {nombre: 'Cristal', nivel: 1, olas: .3, capas: [
    {de: ['lluvia', 9.1, FINA], g: .62, mece: 1, filtros: [['highpass', 500, .5], ['lowpass', 6000, .5]]},
    {de: ['lluvia', 13.7, CERCA], g: .62, filtros: [['lowpass', 4500, .5]]},
    {de: 'rosa', vel: .81, g: .22, mece: 1, filtros: [['bandpass', 420, .4]]}]},
  llovizna: {nombre: 'Llovizna', nivel: 0.84, olas: .22, capas: [
    {de: ['lluvia', 9.7, {dens: 2600, f: [2200, 7800], dur: [.0006, .0018], g: [.3, .5, 2]}], g: .8, mece: 1, filtros: [['highpass', 900, .5], ['lowpass', 7000, .5]]},
    {de: 'rosa', vel: 1.13, g: .16, mece: 1, filtros: [['highpass', 1200, .5], ['lowpass', 5200, .5]]}]},
  ventanilla: {nombre: 'Ventanilla', nivel: 0.85, olas: .15, capas: [
    {de: ['lluvia', 17.3, {dens: 22, f: [650, 2600], dur: [.005, .013], g: [.2, .5, 2], gordas: .12, ataque: 26, amort: .3}], g: .9, filtros: [['lowpass', 5000, .5]]},
    {de: ['lluvia', 9.1, FINA], g: .1, mece: 1, filtros: [['highpass', 700, .5], ['lowpass', 4200, .5]]}]},
  chaparron: {nombre: 'Chaparrón', nivel: 0.93, olas: .35, capas: [
    {de: ['lluvia', 8.3, {dens: 2400, f: [700, 5200], dur: [.001, .004], g: [.2, .8, 3]}], g: .7, mece: 1, filtros: [['lowpass', 5600, .5]]},
    {de: ['lluvia', 12.1, {...CERCA, dens: 210, f: [350, 1500], gordas: .16}], g: .5, filtros: [['lowpass', 3600, .5]]},
    {de: 'marron', vel: 1.2, g: .5, mece: 1, filtros: [['bandpass', 260, .5]]}]},
  refugio: {nombre: 'Refugio', nivel: 1.13, olas: .3, capas: [
    {de: ['lluvia', 11.9, {dens: 380, f: [160, 900], dur: [.004, .012], g: [.2, .8, 3], gordas: .2, ataque: 60}], g: .85, filtros: [['lowpass', 850, .5]]},
    {de: 'rosa', vel: .73, g: .5, mece: 1, filtros: [['highpass', 120, .5], ['lowpass', 620, .5]]}]},
  tormenta: {nombre: 'Tormenta', nivel: 1.27, olas: .35, capas: [
    {de: ['trueno', 71], g: 1.5, filtros: []},
    {de: ['lluvia', 9.1, FINA], g: .5, mece: 1, filtros: [['highpass', 400, .5], ['lowpass', 3800, .5]]},
    {de: ['lluvia', 13.7, CERCA], g: .4, filtros: [['lowpass', 3200, .5]]}]}
};
/* Calcula lo que le falte a una variante; lo ya calculado se comparte entre todas. */
const clave = de => JSON.stringify(de);
/* Segundos desde que empezó el último trueno, para acompasar los relámpagos; null si no suena la tormenta. */
const TRUENOS = [.2, .63];
function trueno() {
  const i = lluvia && activo && c.state === 'running' ? LLUVIAS[lluvia.id].capas.findIndex(k => k.de[0] === 'trueno') : -1;
  if (i < 0) return null;
  const s = lluvia.fuentes[i], d = s.buffer.duration, p = s.va();
  return Math.min(...TRUENOS.map(t => (p - t * d + d) % d));
}
async function llena(id) {
  const faltan = LLUVIAS[id].capas.map(k => k.de).filter(de => Array.isArray(de) && !agua[clave(de)]);
  if (faltan.length) (await calcula(...faltan)).forEach((b, i) => agua[clave(faltan[i])] = b);
}
/* La lluvia solo existe mientras su volumen no es cero. */
async function ponLluvia() {
  if (!cap || lluvia) return; // capas() todavía no está: prepara() vuelve a llamar
  const este = ++turno, id = cual;
  await llena(id);
  if (este !== turno || lluvia || !(vol.lluvia > 0)) return; // la han quitado mientras se preparaba
  if (cual !== id) return ponLluvia(); // han elegido otra mientras tanto
  const {capas, olas, nivel} = LLUVIAS[id], sal = G(0), arrecia = G(1), fuentes = [];
  arrecia.connect(sal);
  for (const {de, vel = 1, g, mece: m, filtros} of capas) {
    const s = bucle(de === 'rosa' ? rosa : de === 'marron' ? marron : agua[clave(de)], vel);
    une(s, ...filtros.map(f => F(...f)), G(g * nivel), m ? arrecia : sal);
    fuentes.push(s);
  }
  const ola = bucle(vaiven, vaiven.duration / 47); // arrecia y afloja poco a poco
  une(ola, G(olas)).connect(arrecia.gain);
  sal.connect(bus.lluvia);
  lluvia = {id, sal, fuentes: [...fuentes, ola]};
  if (activo) va(sal.gain, 1, tau < .2 ? tau : .25);
}
/* Cambia de variante con un fundido; la nueva entra en cuanto está calculada. */
async function eligeLluvia(id) {
  if (!LLUVIAS[id]) return;
  cual = id;
  if (!c || !lluvia) return;
  await llena(id);
  if (cual !== id) return;
  quitaLluvia(.15);
  ponLluvia();
}
function quitaLluvia(t = .08) {
  turno++;
  if (!lluvia) return;
  const l = lluvia;
  lluvia = null;
  va(l.sal.gain, 0, t);
  for (const s of l.fuentes) s.stop(c.currentTime + t * 10);
  l.fuentes[0].onended = () => l.sal.disconnect();
}

/* --- estado del vuelo ---
   x: gases 0..1, y: velocidad del aire 0..1, t: suavizado en segundos */
function motor(x, y, t = .35) {
  gases = lim(x); aire = lim(y); tau = t; activo = true;
  if (!c) return;
  despierta();
  if (cap) aplica(t);
}
function aplica(t) {
  const x = gases, y = aire, f = 42 + x * 43.6;
  // el motor tiene inercia: el tono tarda algo más que el volumen
  for (const {o, m} of cap.osc) va(o.frequency, f * m, t * 1.5);
  for (const {o, m} of cap.turbina) va(o.frequency, (620 + x * 900) * m, t * 2);
  va(cap.paso.frequency, 170 + x * x * 640, t);
  va(cap.soplo.frequency, 95 + x * 190, t);
  va(cap.helice.gain, .3 + x * x * 1.04, t);
  va(cap.silbido.gain, .012 * x * x * (1 - .8 * rampa(y, .3, .85)), t * 1.4);
  va(cap.cuerpo.gain, .22 + y * 1.05, t);
  va(cap.clima.gain, .16 + y * .34, t);
  va(cap.cierre.frequency, 5200 - 1800 * rampa(y, .4, .85), t * 2); // en altura el aire suena más tapado
  va(cap.viento.gain, y * y * 1.6, t);
  va(cap.rueda.gain, 3 * rampa(x, .55, .75) * rampa(y, .14, .22) * (1 - rampa(y, .36, .46)), Math.min(t, .35));
  va(escena.gain, 1, .02);
  if (lluvia) va(lluvia.sal.gain, 1, 1);
}
function silencio(t = 1.2) {
  activo = false; gases = aire = 0;
  if (!c) return;
  va(escena.gain, 0, t * .6);
  if (cap) for (const k of ['helice', 'silbido', 'cuerpo', 'clima', 'viento', 'rueda']) va(cap[k].gain, 0, t * .6);
  if (lluvia) va(lluvia.sal.gain, 0, t * .6);
  despierta();
}
function setVol(k, v) {
  vol[k] = v;
  if (!c) return;
  va(bus[k].gain, v * v, .05);
  if (k === 'lluvia') v > 0 ? ponLluvia() : quitaLluvia();
}

/* --- piezas de los efectos ---
   v: nivel, at: ataque, de: caída, cu: retraso, sal: destino */
function env(g, v, at, de, t) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(v, t + at);
  g.gain.setTargetAtTime(0, t + at, de / 5);
}
function soplido({buf = rosa, tipo = 'bandpass', f0, f1 = f0, q = 1, v, at = .001, de, cu = 0, pan = 0, sal = bus.avisos}) {
  const t = ya() + cu, fin = t + at + de * 1.6, b = F(tipo, f0, q), g = G(0);
  const s = new AudioBufferSourceNode(c, {buffer: buf, loop: true});
  b.frequency.setValueAtTime(f0, t);
  b.frequency.exponentialRampToValueAtTime(f1, t + at + de);
  env(g, v, at, de, t);
  une(s, b, g, P(pan), sal);
  s.start(t, Math.random() * buf.duration); s.stop(fin);
}
function tono({f0, f1 = f0, v, at = .003, de, cu = 0, pan = 0, sal = bus.avisos, onda: w}) {
  const t = ya() + cu, o = new OscillatorNode(c), g = G(0);
  if (w) o.setPeriodicWave(w);
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(f1, t + at + de);
  env(g, v, at, de, t);
  une(o, g, P(pan), sal);
  o.start(t); o.stop(t + at + de * 1.6);
}
/* Campana blanda por FM: el brillo se apaga antes que la nota. */
function nota(f, v, de, cu = 0, pan = 0, at = .012) {
  const t = ya() + cu, fin = t + at + de * 1.6, g = G(0), p = P(pan), prof = G(0);
  const o = new OscillatorNode(c, {frequency: f}), m = new OscillatorNode(c, {frequency: f * 2.001});
  prof.gain.setValueAtTime(f * 1.1, t);
  prof.gain.setTargetAtTime(f * .06, t, de / 14);
  une(m, prof).connect(o.frequency);
  env(g, v, at, de, t);
  une(o, g, p, bus.avisos); p.connect(eco);
  for (const n of [o, m]) {n.start(t); n.stop(fin)}
}
/* Baja un poco el fondo mientras suena un aviso y lo devuelve sin que se note. */
function aparta(seg) {
  const t = c.currentTime, g = fondo.gain;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(FONDO * .62, t, .12);
  g.setTargetAtTime(FONDO, t + seg, .9);
}

/* --- efectos --- */
const fx = {
  tic() { // muesca; en la palanca sube de tono con los gases
    const t = c.currentTime;
    if (t - ultTic < .03) return; // al arrastrar deprisa no se amontonan
    ultTic = t;
    const k = (1 + gases * .5) * azar(.96, 1.04);
    soplido({buf: blanco, f0: 3400 * k, f1: 2300 * k, q: 3, v: .6, de: .022});
    tono({f0: 1174.7 * k, f1: 980 * k, v: .06, at: .001, de: .03});
  },
  clic() {
    const k = azar(.97, 1.03);
    soplido({buf: blanco, f0: 1900 * k, f1: 900 * k, q: 1.6, v: .6, de: .035});
    tono({f0: 293.7 * k, f1: 220 * k, v: .26, at: .002, de: .07});
  },
  tope() { // la palanca encaja y los motores toman aire
    tono({f0: 130, f1: 46, v: .8, de: .22});
    soplido({f0: 1100, f1: 320, q: 1.4, v: 1.6, de: .08});
    soplido({buf: blanco, f0: 2600, f1: 1500, q: 4, v: .25, de: .03, cu: .045});
    soplido({f0: 220, f1: 1300, q: .8, v: .5, at: 1.5, de: 2.2, sal: escena});
  },
  aviso() {
    aparta(1.9);
    nota(440, .28, 1.6, 0, -.15); nota(659.3, .24, 1.7, .26, .15); nota(587.3, .28, 2.6, .52);
  },
  tren() { // al subir: motor hidráulico y cierre; al bajar: apertura, aire y anclaje
    const baja = gases < .6, a = baja ? 118 : 98, b = baja ? 92 : 131;
    tono({f0: a, f1: b, v: .11, at: .25, de: 1.9, onda, sal: escena});
    soplido({buf: marron, f0: baja ? 170 : 420, f1: baja ? 430 : 150, q: .8, v: baja ? 1.5 : 1.1, at: baja ? 1.1 : .3, de: 1.9, sal: escena});
    if (baja) golpe(.5, 0, 0);
    golpe(.8, 1.95, -.35); golpe(.65, 2.16, .35);
  },
  toque() { // tren principal a cada lado y luego el morro
    [[0, -.3, 1], [.13, .3, .8], [.95, 0, .5]].forEach(([cu, pan, v]) => {
      soplido({f0: 2100, f1: 750, q: 2.2, v: .6 * v, at: .012, de: .24, cu, pan, sal: escena});
      tono({f0: 92, f1: 36, v: .6 * v, de: .4, cu, sal: escena});
      soplido({buf: marron, f0: 210, f1: 90, q: .8, v: 1.3 * v, at: .004, de: .3, cu, pan, sal: escena});
    });
  },
  frenada() { // 5 s, igual que el rodaje: las juntas de la pista se espacian al frenar
    soplido({f0: 900, f1: 260, q: .6, v: .55, at: .7, de: 3.2, sal: escena});
    soplido({buf: marron, f0: 260, f1: 70, q: .6, v: 1.8, at: .3, de: 4.4, sal: escena});
    for (let d = 3; d < 32; d += 2.6) {
      const t = 5 - Math.sqrt(25 - d / 1.3), v = .1 + .28 * (1 - t / 5); // posición: 13t - 1,3t²
      tono({f0: 78, f1: 44, v, de: .09, cu: t, sal: escena});
      tono({f0: 74, f1: 42, v: v * .7, de: .09, cu: t + .07 + t * .02, sal: escena});
    }
  },
  tela() { // la mano coge la cinta
    soplido({f0: 1500, f1: 800, q: .7, v: .15, at: .03, de: .16});
  },
  cinta(i = 0) { // salta el pasador y la tela cae; cada cinta sube una nota
    const pan = (i - 1) * .3;
    tono({f0: 2349, f1: 2217, v: .09, at: .001, de: .16, pan});
    soplido({buf: blanco, f0: 4200, f1: 2600, q: 3, v: .55, de: .03, pan});
    soplido({f0: 700, f1: 2600, q: .8, v: .375, at: .05, de: .2, pan});
    soplido({f0: 1700, f1: 420, q: .7, v: .2, at: .16, de: .6, cu: .12, pan});
    nota([293.7, 440, 587.3][i] ?? 293.7, .2, 1.4, .02, pan);
  },
  rasga(v = .5, pan = 0) { // fibras del papel al romperse: más deprisa, más agudo y más lleno
    const k = azar(.8, 1.25) * (.8 + v * .5);
    soplido({buf: blanco, f0: 3000 * k, f1: 1900 * k, q: 1.1, v: .2 + v * .3, at: .002, de: .03 + v * .03, pan: pan * .5});
    soplido({f0: 950 * k, f1: 620, q: 1.2, v: .22 + v * .2, at: .004, de: .05, pan: pan * .5});
  },
  rasgado() { // el último tirón suelta el talón
    soplido({buf: blanco, f0: 1700, f1: 5200, q: .9, v: .6, at: .05, de: .1, pan: .4});
    soplido({f0: 1500, f1: 500, q: .7, v: .4, at: .1, de: .5, cu: .1, pan: .3});
    nota(587.3, .12, .9, .06, .2);
  },
  tarjeta() { // la tarjeta se abre: papel que desliza y se asienta
    soplido({f0: 500, f1: 2400, q: .8, v: .6, at: .22, de: .4});
    for (let k = 0; k < 7; k++) soplido({buf: blanco, f0: 2500 + k * 160, f1: 1900, q: 3, v: .14, de: .018, cu: .2 + k * .06});
    tono({f0: 220, f1: 146.8, v: .16, at: .004, de: .14, cu: .62});
  },
  troquel() { // un agujero de la línea perforada
    soplido({buf: blanco, f0: 2600 * azar(.94, 1.06), f1: 1500, q: 3, v: .2, de: .016, pan: .4});
  },
  llegada() {
    aparta(3.2);
    [146.8, 220, 370].forEach((f, i) => tono({f0: f, v: .05, at: .9, de: 3.4, pan: (i - 1) * .4, sal: eco}));
    [293.7, 440, 587.3, 740, 880].forEach((f, i) => nota(f, .21 - i * .016, 2.8, .1 + i * .16, (i - 2) * .18));
  }
};
function golpe(v, cu, pan) {
  tono({f0: 105, f1: 42, v: .6 * v, de: .2, cu, sal: escena});
  soplido({f0: 620, f1: 240, q: 1.2, v: .6 * v, de: .1, cu, pan, sal: escena});
}

const api = {init, motor, silencio, setVol, LLUVIAS, eligeLluvia, llena, trueno, get lluvia() {return cual}, get vol() {return vol}, get salida() {return c && {ctx: c, nodo: bus.avisos}}};
const deVuelo = new Set(['tope', 'tren', 'toque', 'frenada']);
for (const k in fx) api[k] = (...a) => {
  if (!c) return;
  if (deVuelo.has(k)) va(escena.gain, 1, .005);
  despierta();
  fx[k](...a);
};
return api;
})();
