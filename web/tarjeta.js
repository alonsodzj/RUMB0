/* Tarjeta de embarque con los datos del vuelo y un talón que se rompe por la línea perforada.
   Tarjeta.abre({en, origen, destino, minutos, tarea, vuelo, desde, alDespegar}); Tarjeta.cierra() la retira sin avisar.
   origen y destino: entradas de CIUDADES. desde: rectángulo del que nace (opcional). alDespegar(relevo) se llama una vez, con el
   talón ya fuera. Si ahí mismo se llama a relevo(panel), con el panel siguiente ya en su sitio, la tarjeta se transforma en él; si no, se desvanece.
   Los agujeros son de verdad: recortan las dos piezas y dejan ver el mapa. Se rompe por los dos extremos, hacia abajo o hacia arriba, cada uno con su esquina. Lo roto, roto queda: se puede soltar a medias y seguir. */
const Tarjeta = (() => {
const calma = matchMedia('(prefers-reduced-motion:reduce)');
const lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const suena = (k, ...a) => {if (typeof Audio2 !== 'undefined') Audio2[k]?.(...a)};
const el = (tag, clase, texto) => {const e = document.createElement(tag); if (clase) e.className = clase; if (texto !== undefined) e.textContent = texto; if (tag === 'button') e.type = 'button'; return e};
const anima = (e, k, o) => e.animate(k, {easing: 'cubic-bezier(.22,.8,.2,1)', fill: 'both', ...o, ...(calma.matches ? {duration: 1, delay: 0} : {})});
let ahora = null; // la tarjeta abierta

const hora = d => d.toLocaleTimeString(Idioma.loc, {hour: '2-digit', minute: '2-digit'});
function distancia(a, b) {
  const r = Math.PI / 180, h = Math.sin((b.la - a.la) * r / 2) ** 2 + Math.cos(a.la * r) * Math.cos(b.la * r) * Math.sin((b.lo - a.lo) * r / 2) ** 2;
  return Math.round(12742 * Math.asin(Math.sqrt(h)));
}
function barras(s) { // anchos de un dibujo propio, siempre igual para el mismo vuelo; no codifica datos
  let h = 7, x = 0; const r = [];
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  while (x < 97) {h = (Math.imul(h, 1664525) + 1013904223) >>> 0; const a = [1, 1, 2, 3][h >>> 30]; r.push([x, a]); x += a + 1 + (h >>> 25) % 3}
  return r;
}
/* Un extremo del talón. lado: 1, se rompe de arriba abajo; -1, de abajo arriba. corte: cuánto lleva roto; meta: hasta dónde pide el dedo;
   dobla: curva del papel, con su muelle; amago: la esquina que se levanta sola como pista */
const extremo = lado => ({lado, corte: 0, meta: 0, sonado: 0, dobla: 0, vDobla: 0, amago: null});
function abre({en, origen: a, destino: b, minutos, tarea, vuelo, desde, alDespegar}) {
  cierra();
  const t = el('div', 'tarjeta'), cuerpo = el('div', 'cuerpo pieza'), talon = el('div', 'talon pieza'), tinta = el('canvas'), lienzo = el('canvas', 'rasgado'), hueco = el('div', 'hueco'), asa = el('div', 'asa');
  const x = ahora = {t, cuerpo, talon, tinta, lienzo, hueco, asa, alDespegar, barras: barras(a.id + b.id + minutos), puntas: [extremo(1), extremo(-1)], agujeros: 0, raf: 0, ant: 0, mano: null, solo: null, suelta: null};
  t.setAttribute('role', 'group'); t.setAttribute('aria-label', Idioma.t('Tarjeta de embarque'));
  const cab = el('div', 'cab'); cab.insertAdjacentHTML('beforeend', '<svg class="logo" viewBox="0 0 11151 1720" role="img" aria-label="Rumbo"><use href="#logo"/></svg>'); cab.append(el('small', 'titulo', Idioma.t('Tarjeta de embarque'))); if (vuelo) cab.append(el('small', '', Idioma.t('Vuelo {x}', {x: vuelo})));
  const tray = el('div', 'trayecto'), cod = s => {const e = el('div', 'cod'); e.setAttribute('aria-hidden', 'true'); e.append(...[...s].map(c => el('b', '', c))); return e};
  const linea = el('div', 'linea'); linea.append(el('i'), el('i'));
  linea.insertAdjacentHTML('beforeend', '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 12c0-.9-1-1.5-2.2-1.5h-5L9.5 3H7.6l2.5 7.5H5.300L3.600 8.200H2.100L3.200 12l-1.100 3.800h1.500l1.700-2.300h4.800L7.600 21h1.900l5.300-7.500h5c1.200 0 2.200-.6 2.200-1.500z"/></svg></span>');
  const ciudades = el('div', 'ciudades'); ciudades.append(el('p', '', a.n), el('p', '', b.n));
  tray.append(cod(a.id), linea, cod(b.id), ciudades);
  const dl = el('dl'), dato = (k, v, clase) => {const d = el('div', clase), dd = el('dd', '', v); d.append(el('dt', '', Idioma.t(k)), dd); dl.append(d); return dd};
  const sale = dato('Sale'), llega = dato('Llega');
  dato('Concentración', Idioma.t('{x} min', {x: minutos})); dato('Distancia', Idioma.num(distancia(a, b)) + ' km');
  if (tarea) dato('Tarea', tarea, 'tarea');
  const horas = () => {const d = new Date(); sale.textContent = hora(d); llega.textContent = hora(new Date(+d + minutos * 6e4))};
  horas(); x.horas = setInterval(horas, 1000);
  talon.tabIndex = 0;
  for (const [k, v] of Object.entries({role: 'slider', 'aria-orientation': 'vertical', 'aria-label': Idioma.t('Romper la tarjeta: desliza por la línea perforada, hacia abajo o hacia arriba, o pulsa Intro'), 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': 0})) talon.setAttribute(k, v);
  lienzo.setAttribute('aria-hidden', 'true');
  cuerpo.append(cab, tray, dl); talon.append(tinta); t.append(asa, cuerpo, talon, hueco, lienzo); en.append(t);
  suena('tarjeta');
  mide(); addEventListener('resize', mide); gestos(x);
  // el cuerpo nace de la cápsula del recuento, si se la dan; el talón se despliega a su lado y la perforación se troquela agujero a agujero
  const rt = cuerpo.getBoundingClientRect(), nace = {fill: 'backwards'};
  anima(cuerpo, [{opacity: 0}, {opacity: 1}], {duration: desde ? 180 : 450, easing: 'linear'});
  if (desde && !calma.matches) anima(cuerpo, [{clipPath: recorte(rt, desde, '36px')}, {clipPath: ENTERA}], {...nace, duration: 700});
  anima(talon, [{opacity: 0}, {opacity: 1}], {duration: 200, delay: 220, easing: 'linear'});
  if (!calma.matches) anima(talon, [{clipPath: 'inset(0px 100% 0px 0px round 0px 26px 26px 0px)'}, {clipPath: 'inset(0px 0% 0px 0px round 0px 26px 26px 0px)'}], {...nace, duration: 560, delay: 220});
  x.troquel = setTimeout(troquela, calma.matches ? 0 : 800, x);
  const asoma = (e, d) => anima(e, [{opacity: 0, transform: 'translateY(14px)'}, {opacity: 1, transform: 'none'}], {duration: 600, delay: d});
  asoma(cab, 160);
  [...tray.querySelectorAll('.cod b')].forEach((e, i) => anima(e, [{transform: 'translateY(105%)'}, {transform: 'none'}], {duration: 700, delay: 200 + i * 45}));
  asoma(ciudades, 340);
  anima(linea.children[0], [{opacity: 0}, {opacity: 1}], {duration: 400, delay: 260});
  const cubic = {duration: 1100, delay: 380, easing: 'cubic-bezier(.6,0,.15,1)'};
  anima(linea.children[1], [{transform: 'scaleX(0)'}, {transform: 'scaleX(1)'}], cubic);
  anima(linea.children[2], [{transform: 'none', opacity: 0}, {opacity: 1, offset: .12}, {transform: 'translateX(100%)', opacity: 1}], cubic);
  [...dl.children].forEach((e, i) => asoma(e, 380 + i * 50));
  talon.focus({preventScroll: true});
}
const ENTERA = 'inset(0px 0px 0px 0px round 26px 0px 0px 26px)';
const recorte = (r, d, radio) => `inset(${Math.max(0, d.top - r.top)}px ${Math.max(0, r.right - d.right)}px ${Math.max(0, r.bottom - d.bottom)}px ${Math.max(0, d.left - r.left)}px round ${radio})`;

/* --- papel perforado --- */
const RADIO = 26, BOCA = 11, AGUJERO = 12, PUENTE = 6, HONDO = 3; // muesca de los extremos, y largo, separación y medio ancho de cada agujero
const AIRE = {izq: 40, der: 340, arr: 180, aba: 120}; // sitio del lienzo alrededor del talón para la parte rota
/* Agujeros entre las dos muescas, repartidos para que acaben justos */
function reparte(h) {
  const hueco = h - BOCA * 2 - PUENTE, n = Math.max(1, Math.floor(hueco / (AGUJERO + PUENTE))), paso = hueco / n;
  return Array.from({length: n}, (_, i) => BOCA + PUENTE + i * paso);
}
/* Contorno de cada pieza con sus n primeros agujeros; `rotoA` y `rotoB`: lo que ya le falta al talón por arriba y por abajo */
function trazoCuerpo(w, h, filas, n) {
  let p = `M${RADIO} 0L${n ? w - BOCA : w} 0`;
  if (n) p += `A${BOCA} ${BOCA} 0 0 0 ${w} ${BOCA}`;
  for (const y of filas.slice(0, n)) p += `L${w} ${y}A${HONDO} ${HONDO} 0 0 0 ${w - HONDO} ${y + HONDO}L${w - HONDO} ${y + AGUJERO - HONDO}A${HONDO} ${HONDO} 0 0 0 ${w} ${y + AGUJERO}`;
  p += n < filas.length ? `L${w} ${h}` : `L${w} ${h - BOCA}A${BOCA} ${BOCA} 0 0 0 ${w - BOCA} ${h}`;
  return p + `L${RADIO} ${h}A${RADIO} ${RADIO} 0 0 1 0 ${h - RADIO}L0 ${RADIO}A${RADIO} ${RADIO} 0 0 1 ${RADIO} 0Z`;
}
function trazoTalon(w, h, filas, n, rotoA = 0, rotoB = 0) {
  const a = rotoA, b = Math.max(a, h - rotoB), dentro = y => Math.min(b, Math.max(a, y)), A = AGUJERO, H = HONDO;
  // cuarto de círculo de y0 a y1, recortado a lo que queda: el borde roto sigue la curva de la muesca, la esquina o el agujero
  const arco = (cx, cy, r, y0, y1, gira) => {
    const p = dentro(y0), q = dentro(y1), x = y => cx + Math.sqrt(Math.max(0, r * r - (y - cy) ** 2));
    return p === q ? '' : `L${x(p)} ${p}A${r} ${r} 0 0 ${gira} ${x(q)} ${q}`;
  };
  let p = arco(w - RADIO, RADIO, RADIO, 0, RADIO, 1) + `L${w} ${dentro(RADIO)}L${w} ${dentro(h - RADIO)}` + arco(w - RADIO, h - RADIO, RADIO, h - RADIO, h, 1);
  p += n >= filas.length && b > h - BOCA ? arco(0, h, BOCA, h, h - BOCA, 0) : `L0 ${b}`;
  for (const y of filas.slice(0, n).reverse()) if (y < b && y + A > a) p += arco(0, y + A - H, H, y + A, y + A - H, 0) + arco(0, y + H, H, y + H, y, 0);
  p += n && a < BOCA ? arco(0, 0, BOCA, BOCA, 0, 0) : `L0 ${a}`;
  return 'M' + p.slice(1) + 'Z';
}
/* Los agujeros están vacíos; por ellos se ve el mapa, un poco más claro para que la línea se lea también sobre el mar */
const trazoHueco = (filas, a, b) => filas.filter(y => y >= a && y + AGUJERO <= b).map(y => `M0 ${y + HONDO}A${HONDO} ${HONDO} 0 0 1 ${HONDO * 2} ${y + HONDO}L${HONDO * 2} ${y + AGUJERO - HONDO}A${HONDO} ${HONDO} 0 0 1 0 ${y + AGUJERO - HONDO}Z`).join('');
/* La tarjeta sin talón a medio camino: i, s, d, f son sus lados; el derecho lleva las muescas y los agujeros que queden */
function trazoCristal(i, s, d, f, ri, rd, boca, hondo, filas, largo) {
  const h = f - s, esq = (r, x, y) => r > .05 ? `A${r} ${r} 0 0 1 ${x} ${y}` : `L${x} ${y}`, k = boca > .05 ? boca : rd;
  let p = `M${i + ri} ${s}L${d - k} ${s}` + (boca > .05 ? `A${boca} ${boca} 0 0 0 ${d} ${s + boca}` : esq(rd, d, s + rd));
  if (hondo > .05) for (const y of filas) {const u = s + y * h, v = u + largo * h; p += `L${d} ${u}A${hondo} ${hondo} 0 0 0 ${d - hondo} ${u + hondo}L${d - hondo} ${v - hondo}A${hondo} ${hondo} 0 0 0 ${d} ${v}`}
  p += `L${d} ${f - k}` + (boca > .05 ? `A${boca} ${boca} 0 0 0 ${d - boca} ${f}` : esq(rd, d - rd, f));
  return p + `L${i + ri} ${f}A${ri} ${ri} 0 0 1 ${i} ${f - ri}L${i} ${s + ri}A${ri} ${ri} 0 0 1 ${i + ri} ${s}Z`;
}
function mide() {
  const x = ahora; if (!x || x.hecho) return;
  const antes = x.alto, d = x.d = Math.min(devicePixelRatio || 1, 2);
  x.ancho = x.talon.offsetWidth; x.alto = x.talon.offsetHeight; x.filas = reparte(x.alto);
  if (antes) {for (const e of x.puntas) {e.corte *= x.alto / antes; e.meta *= x.alto / antes} if (x.agujeros) x.agujeros = x.filas.length}
  x.tinta.width = x.ancho * d; x.tinta.height = x.alto * d;
  x.lienzo.width = (x.ancho + AIRE.izq + AIRE.der) * d; x.lienzo.height = (x.alto + AIRE.arr + AIRE.aba) * d;
  Object.assign(x.lienzo.style, {width: x.lienzo.width / d + 'px', height: x.lienzo.height / d + 'px', left: x.talon.offsetLeft - AIRE.izq + 'px', top: -AIRE.arr + 'px'});
  Object.assign(x.hueco.style, {left: x.talon.offsetLeft - HONDO + 'px', width: HONDO * 2 + 'px'});
  x.asa.style.left = x.talon.offsetLeft - 40 + 'px';
  imprime(x); document.fonts?.ready.then(() => x === ahora && !x.hecho && imprime(x));
  coloca(x); dibuja(x);
}
/* Lo impreso en el talón va en un lienzo para que la parte rota sea la misma imagen */
function imprime(x) {
  const {tinta, ancho: w, alto: h, d} = x, c = tinta.getContext('2d'), e = getComputedStyle(x.talon), estrecho = w < 90;
  c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
  const bx = estrecho ? 22 : 32, bw = w - bx * 2, by = 28, bh = h - by * 2;
  c.fillStyle = e.getPropertyValue('--dim').trim() || '#c3c8d0';
  for (const [y, a] of x.barras) c.fillRect(bx, by + y / 100 * bh, bw, a / 100 * bh);
  // el mismo talón, ya como papel suelto
  const l = x.papel ??= document.createElement('canvas'), k = l.getContext('2d'); l.width = tinta.width; l.height = tinta.height;
  k.setTransform(d, 0, 0, d, 0, 0);
  const g = k.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#24272c'); g.addColorStop(1, '#30343a');
  k.fillStyle = g; k.fill(new Path2D(trazoTalon(w, h, x.filas, x.filas.length)));
  k.setTransform(1, 0, 0, 1, 0, 0); k.drawImage(tinta, 0, 0);
  const r = x.reves ??= document.createElement('canvas'), z = r.getContext('2d'); r.width = l.width; r.height = l.height; // del revés, para la parte que se rompe desde abajo
  z.setTransform(1, 0, 0, -1, 0, r.height); z.drawImage(l, 0, 0);
}
function troquela(x) {
  if (x !== ahora || x.hecho) return;
  if (calma.matches) x.agujeros = x.filas.length;
  else if (x.agujeros < x.filas.length) {x.agujeros++; if (x.agujeros % 2) suena('troquel'); x.troquel = setTimeout(troquela, 26, x)}
  coloca(x);
  if (x.agujeros >= x.filas.length) x.amago = setTimeout(asomaEsquina, 500, x, 1);
}
/* Las dos esquinas se despegan solas, una detrás de otra: enseñan por dónde y hacia dónde se rompe */
function asomaEsquina(x, vez) { // es la única pista, así que se repite, cada vez más espaciada, hasta que se empieza a romper
  if (x !== ahora || x.hecho || roto(x) > 1 || calma.matches) return;
  if (!x.mano) {const [a, b] = vez % 2 ? x.puntas : [x.puntas[1], x.puntas[0]]; a.amago = {t: 0, y: 0}; b.amago = {t: -.55, y: 0}; anda(x)}
  x.amago = setTimeout(asomaEsquina, Math.min(2900 + vez * 700, 6500), x, vez + 1);
}
const roto = x => x.puntas[0].corte + x.puntas[1].corte;
const frente = e => Math.max(e.corte, e.amago?.y || 0);
function coloca(x) {
  const [a, b] = x.puntas.map(frente), h = x.alto;
  x.cuerpo.style.clipPath = `path("${trazoCuerpo(x.cuerpo.offsetWidth, h, x.filas, x.agujeros)}")`;
  x.talon.style.clipPath = `path("${trazoTalon(x.ancho, h, x.filas, x.agujeros, a, b)}")`;
  x.hueco.style.clipPath = `path("${trazoHueco(x.filas.slice(0, x.agujeros), a, h - b) || 'M0 0'}")`;
  x.talon.setAttribute('aria-valuenow', Math.round(lim(roto(x) / h) * 100));
}
/* Cada parte rota se dobla hacia fuera desde su punto de corte: rebanadas del talón a lo largo de una curva */
function dibuja(x) {
  const {lienzo, suelta: f} = x, c = lienzo.getContext('2d');
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, lienzo.width, lienzo.height);
  if (calma.matches || f?.a <= 0) return;
  if (f) lienzo.style.opacity = f.a;
  for (const e of x.puntas) if (frente(e) >= 1) dibujaParte(x, e, c);
}
function dibujaParte(x, e, c) {
  const {d, suelta: f, ancho: w} = x, l = e.lado, papel = l < 0 ? x.reves : x.papel, k = frente(e);
  const pie = l < 0 ? (AIRE.arr * 2 + x.alto) * d : 0; // la de abajo se dibuja en espejo
  let bx = AIRE.izq, by = AIRE.arr + k, giro = 0;
  if (f) {bx += f.x; by += f.y * l; giro = f.g * l}
  const P = 3;
  for (let s = 0; s < k; s += P) {
    const n = Math.min(P, k - s), th = giro + e.dobla * (1 - Math.exp(-s / 34)) + e.dobla * s * .003;
    const co = Math.cos(th), se = Math.sin(th), v = Math.max(0, k - s - n), alto = Math.min(n + .7, x.alto - v);
    c.setTransform(d * co, l * d * se, -d * se, l * d * co, d * bx, pie + l * d * by);
    c.drawImage(papel, 0, v * d, papel.width, alto * d, 0, -n, w, alto);
    bx += se * n; by -= co * n;
  }
  if (f) return;
  c.setTransform(d, 0, 0, l * d, 0, pie); // sombra del pliegue
  const fy = AIRE.arr + k, g = c.createLinearGradient(0, fy - 60, 0, fy);
  g.addColorStop(0, 'rgba(8,9,10,0)'); g.addColorStop(1, 'rgba(8,9,10,.4)');
  c.globalCompositeOperation = 'source-atop'; c.fillStyle = g; c.fillRect(0, fy - 60, x.lienzo.width, 60); c.globalCompositeOperation = 'source-over';
}

/* --- gesto --- */
function cuadro(ms) {
  const x = ahora ?? sobra; if (!x) return;
  const dt = x.ant ? Math.min((ms - x.ant) / 1000, .04) : 1 / 60;
  x.ant = ms;
  if (x.suelta) {
    const f = x.suelta;
    f.vy += f.cae * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.g += f.vg * dt; f.a = lim(1.25 - (f.t += dt) / .6);
    dibuja(x);
    x.raf = f.a > 0 ? requestAnimationFrame(cuadro) : 0;
    return;
  }
  let sigue = x.mano || x.solo, cambia = false;
  for (const e of x.puntas) {
    const antes = e.corte, p = e.amago, tira = x.mano?.e === e ? x.mano : null, otro = x.puntas[e.lado > 0 ? 1 : 0].corte;
    if (p) {
      if (x.mano?.e && !tira) {p.t = 9; p.y *= Math.exp(-dt * 30)} // se está rompiendo por el otro lado: esta esquina se posa
      else {p.t += dt / 1.3; p.y = 48 * Math.sin(Math.PI * lim(p.t)) ** 2}
      if ((p.t >= 1 && p.y < 1) || e.corte > p.y + 1) e.amago = null;
    }
    if (x.solo === e) e.meta += x.alto * dt / .6; // se rompe sola: Intro o un gesto rápido
    e.meta = Math.min(e.meta, x.alto - otro);
    // pegada al dedo: solo se suaviza el escalón entre un evento y el siguiente
    e.corte = Math.max(e.corte, e.corte + (e.meta - e.corte) * (1 - Math.exp(-dt * (tira ? 60 : 24))));
    if (e.meta - e.corte < .3) e.corte = Math.max(e.corte, e.meta);
    const v = (e.corte - antes) / dt, quiere = (p && !e.corte ? .5 : .24) + .5 * lim(v / 700) + (tira ? .1 + lim(tira.tira / 260) * .5 : 0);
    // muelle: se levanta con el tirón y luego oscila hasta posarse
    e.vDobla += ((quiere - e.dobla) * 150 - e.vDobla * 12) * dt; e.dobla += e.vDobla * dt;
    if (e.corte - e.sonado > 6) {e.sonado = e.corte; suena('rasga', lim(v / 900), .5)}
    if (e.corte !== antes || p) cambia = true;
    if (e.amago || e.corte < e.meta || Math.abs(e.vDobla) > .004 || Math.abs(quiere - e.dobla) > .002) sigue = true;
    if (v > 0) x.ultimo = e;
  }
  if (cambia) coloca(x);
  dibuja(x);
  if (roto(x) >= x.alto * .95) {rompe(x); return}
  if (sigue) x.raf = requestAnimationFrame(cuadro); else {x.raf = 0; x.ant = 0}
}
const anda = x => {if (!x.raf) {x.ant = 0; x.raf = requestAnimationFrame(cuadro)}};
function gestos(x) {
  const {t} = x, listo = () => !x.hecho && !x.solo && x.agujeros >= x.filas.length;
  const lineaX = () => x.talon.getBoundingClientRect().left;
  t.onpointerdown = e => {
    if (e.button || x.mano || !listo() || e.clientX < lineaX() - 40) return; // el talón entero, 40 px a este lado de la línea y el margen que lo rodea (.asa)
    x.mano = {id: e.pointerId, x0: e.clientX, y0: e.clientY, y: e.clientY, ms: e.timeStamp, v: 0, dt: 0, tira: 0, lejos: 0, e: null, va: 0, meta: 0};
    try {t.setPointerCapture(e.pointerId)} catch {}
    t.classList.add('cogida'); suena('tela'); anda(x);
  };
  // el extremo más cercano a un punto, contando con lo que ya esté roto
  const cerca = y => {const r = x.talon.getBoundingClientRect(), [a, b] = x.puntas; return y - r.top < (a.corte + x.alto - b.corte) / 2 ? a : b};
  t.onpointermove = e => {
    const m = x.mano; if (!m || m.id !== e.pointerId || x.hecho) return;
    const dx = Math.max(0, e.clientX - m.x0), dy = e.clientY - m.y0, dt = e.timeStamp - m.ms;
    if (dt > 0) {m.v += ((e.clientY - m.y) / dt * 1000 - m.v) * Math.min(1, dt / 40); m.y = e.clientY; m.ms = e.timeStamp; m.dt = dt}
    m.tira = dx; m.lejos = Math.max(m.lejos, Math.hypot(e.clientX - m.x0, dy));
    if (m.lejos <= 4) return;
    if (!m.e) { // hacia abajo se rompe por arriba y hacia arriba, por abajo; tirando de lado, por el extremo más cercano
      m.va = Math.abs(dy) >= dx * .6 ? Math.sign(dy) : 0;
      m.e = m.va ? x.puntas[m.va > 0 ? 0 : 1] : cerca(m.y0); m.meta = m.e.corte;
    }
    m.e.meta = Math.max(m.e.meta, m.meta + (m.va ? dy * m.va : Math.abs(dy)) + dx * .5); // tirar hacia fuera también rompe; no se vuelve a pegar
  };
  t.onpointerup = t.onpointercancel = e => {
    const m = x.mano; if (!m || m.id !== e.pointerId) return;
    x.mano = null; t.classList.remove('cogida');
    if (x.hecho) return;
    const v = m.e && e.timeStamp - m.ms < Math.max(90, m.dt * 2) ? m.v * m.e.lado : 0;
    if (v > 350 && m.e.meta > x.alto * .2) x.solo = m.e; // un gesto rápido la termina de romper sin tener que recorrerla entera
    else if (!m.e && e.type === 'pointerup' && roto(x) < 1) {const c = cerca(e.clientY); c.amago ??= {t: 0, y: 0}} // un toque suelto no la rompe: enseña el gesto
    anda(x);
  };
  t.addEventListener('touchmove', e => {if (e.cancelable) e.preventDefault()}, {passive: false}); // en Safari de iPhone, deslizar no mueve ni recarga la página
  const sola = () => {if (!listo()) return; if (calma.matches) rompe(x); else {x.solo = x.puntas[x.puntas[1].corte > x.puntas[0].corte ? 1 : 0]; anda(x)}};
  x.talon.onclick = e => {if (!e.detail) sola()}; // lectores de pantalla
  x.talon.onkeydown = e => {
    const d = {ArrowDown: .1, ArrowRight: .1, PageDown: .25, ArrowUp: .1, PageUp: .25}[e.key];
    if (d) {e.preventDefault(); if (listo()) {const p = x.puntas[/Up$/.test(e.key) ? 1 : 0]; p.meta = Math.min(x.alto, p.meta + x.alto * d); anda(x)}}
    else if (['Enter', ' ', 'End'].includes(e.key)) {e.preventDefault(); if (!e.repeat) sola()}
  };
}

/* El último puente cede: el talón sale volando y el cuerpo se convierte en lo siguiente */
let sobra = null; // tarjeta ya rota cuyo talón aún cae
function rompe(x) {
  if (x.hecho) return;
  x.hecho = true; x.mano = null; cancelAnimationFrame(x.raf); x.raf = 0; x.ant = 0;
  clearTimeout(x.amago); x.talon.setAttribute('aria-valuenow', 100); x.talon.style.visibility = 'hidden';
  const [a, b] = x.puntas, u = x.ultimo ?? a, otra = u === a ? b : a; otra.amago = u.amago = null; u.corte = x.alto - otra.corte;
  suena('rasgado'); navigator.vibrate?.(22);
  if (calma.matches) {dibuja(x); recoge(x); return}
  // sale en la dirección del gesto: rota hacia abajo, da un saltito y cae; rota hacia arriba, sube lanzada girando al revés
  x.suelta = {x: 0, y: 0, g: 0, a: 1, t: 0, ...u.lado > 0 ? {vx: 230, vy: -260, vg: .9, cae: 1300} : {vx: 200, vy: -720, vg: -1.1, cae: 900}};
  if (innerWidth < 600) x.suelta.vx *= .2; // en el móvil el talón está pegado al borde: que se vea salir
  x.raf = requestAnimationFrame(cuadro);
  setTimeout(() => ahora === x && recoge(x), 150);
}
function fuera(x) {clearInterval(x.horas); clearTimeout(x.troquel); clearTimeout(x.amago); removeEventListener('resize', mide); x.t.inert = true; ahora = null}
function recoge(x) {
  const {t} = x; let relevada = false;
  fuera(x); sobra = x;
  const acaba = () => {t.remove(); if (sobra === x) sobra = null};
  x.alDespegar?.(destino => {if (calma.matches) return null; relevada = true; return transforma(x, destino, acaba)});
  if (!relevada) sale(x, acaba);
}
/* La tarjeta se convierte en el panel siguiente: un solo cristal que va de una forma a la otra mientras cambia lo de dentro.
   Es una caja quieta con un recorte que se mueve, así que no recoloca nada en cada cuadro. Devuelve una función que lo termina en el acto. */
const DURA = 950;
function transforma(x, destino, acaba) {
  const {cuerpo} = x, a = cuerpo.getBoundingClientRect(), b = destino.getBoundingClientRect(), redondo = parseFloat(getComputedStyle(destino).borderTopLeftRadius) || 0;
  const izq = Math.min(a.left, b.left), arr = Math.min(a.top, b.top), cristal = el('div', 'relevo pieza');
  Object.assign(cristal.style, {left: izq + 'px', top: arr + 'px', width: Math.max(a.right, b.right) - izq + 'px', height: Math.max(a.bottom, b.bottom) - arr + 'px'});
  // arranca y llega sin tirones: velocidad cero al principio y una cola larga
  const pasa = p => {const v = q => 1 - (1 + 8.5 * q) * Math.exp(-8.5 * q); return v(lim(p)) / v(1)}, va = (m, n, q) => m + (n - m) * q;
  const forma = p => {
    const q = pasa(p), i = va(a.left, b.left, q) - izq, d = va(a.right, b.right, q) - izq, s = va(a.top, b.top, q) - arr, f = va(a.bottom, b.bottom, q) - arr;
    const m = Math.max(0, 1 - q / .12), rd = redondo * lim((q - .12) / .5), ri = va(RADIO, redondo, q); // los agujeros se cierran y después nacen las esquinas
    const corta = (dx, dy) => `path("${trazoCristal(i - dx, s - dy, d - dx, f - dy, ri, rd, BOCA * m, HONDO * m, x.filas.map(y => y / x.alto), AGUJERO / x.alto)}")`;
    cristal.style.clipPath = corta(0, 0);
    cuerpo.style.clipPath = corta(a.left - izq, a.top - arr); destino.style.clipPath = corta(b.left - izq, b.top - arr); // ni lo que se va ni lo que llega asoma fuera del cristal
  };
  forma(0); destino.before(cristal); destino.classList.add('naciendo'); cuerpo.classList.add('sin-cristal');
  const dx = (b.left + b.right - a.left - a.right) / 2;
  [...cuerpo.children].forEach((e, i) => anima(e, [{opacity: 1, transform: 'none'}, {opacity: 0, transform: `translate(${dx * .5}px,-16px)`}], {duration: 220, delay: i * 20, easing: 'ease-out'}));
  const nacen = [...destino.children].map((e, i) => anima(e, [{opacity: 0, transform: 'translateY(26px)'}, {opacity: 1, transform: 'none'}], {duration: 560, delay: 190 + i * 45, fill: 'backwards'}));
  let raf = 0, ini = 0, fin = false;
  const termina = () => {
    if (fin) return; fin = true;
    cancelAnimationFrame(raf); removeEventListener('resize', termina); nacen.forEach(n => n.cancel());
    destino.style.clipPath = ''; destino.style.transition = 'none'; destino.classList.remove('naciendo'); cristal.remove(); destino.offsetWidth; destino.style.transition = ''; // el panel recupera su propio cristal, idéntico
    acaba();
  };
  const pinta = ms => {ini ||= ms; const p = (ms - ini) / DURA; if (p >= 1) termina(); else {forma(p); raf = requestAnimationFrame(pinta)}};
  raf = requestAnimationFrame(pinta); addEventListener('resize', termina);
  return termina;
}
function sale(x, acaba) {
  for (const e of [x.cuerpo, x.talon, x.hueco, x.lienzo]) if (e.style.visibility !== 'hidden') anima(e, [{opacity: 1}, {opacity: 0}], {duration: 260});
  setTimeout(acaba, calma.matches ? 20 : 280);
}
function cierra() {
  const x = ahora; if (!x) return;
  cancelAnimationFrame(x.raf); fuera(x); sale(x, () => x.t.remove());
}
return {abre, cierra};
})();
