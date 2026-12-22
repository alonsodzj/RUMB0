/* Une las dos partes: primero las cintas y después la tarjeta de embarque.
   Embarque.abre({origen, destino, minutos, tarea, vuelo, alDespegar(relevo), alVolver}); Embarque.cierra() al volver al plan.
   relevo(panel): ver tarjeta.js. Mientras están las cintas, el fondo se desenfoca y se oscurece; se aclara al aparecer la tarjeta. */
const Embarque = (() => {
let en = null, velo = null;
function abre(o) {
  cierra();
  const yo = en = document.createElement('section');
  en.className = 'embarque'; en.setAttribute('aria-label', Idioma.t('Preparar el despegue'));
  document.body.append(en); document.body.classList.add('embarcando');
  en.alVolver = o.alVolver; addEventListener('keydown', tecla);
  // el velo va justo encima del mapa y debajo de toda la interfaz
  velo = document.createElement('div'); velo.className = 'velo'; [...document.querySelectorAll('body>canvas')].at(-1).after(velo);
  velo.offsetWidth; velo.classList.add('puesto');
  velo.nitidez = setTimeout(() => Globo.velado = true, 950); // ya borroso, el globo se dibuja a media resolución y paga el desenfoque
  Cintas.abre({en, alTerminar({recuento}) {aclara(); Tarjeta.abre({...o, en: yo, desde: recuento, alDespegar(relevo) {cierra(); o.alDespegar?.(relevo)}})}});
}
function aclara() {const v = velo; if (!v) return; velo = null; clearTimeout(v.nitidez); Globo.velado = false; v.classList.remove('puesto'); setTimeout(() => v.remove(), 1000)}
const tecla = e => {if (e.key === 'Escape') en?.alVolver?.()};
function cierra() {
  if (!en) return;
  const viejo = en;
  en = null; removeEventListener('keydown', tecla);
  aclara(); Cintas.cierra(); Tarjeta.cierra();
  document.body.classList.remove('embarcando');
  setTimeout(() => viejo.remove(), 1700); // lo que quede acaba su salida
}
return {abre, cierra};
})();
