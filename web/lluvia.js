/* Tipo de lluvia en el menú Sonido. Se carga después de controles.js y no necesita cambios en app.js.
   Solo se ve con la lluvia por encima de 0 %. La elección se guarda en localStorage 'rumbo.lluvia';
   el volumen sigue en 'rumbo.vol'. */
{
const CLAVE = 'rumbo.lluvia';
const vol = document.getElementById('v-lluvia'), fila = vol?.closest('label');
let elegida = 'cristal';
try {const g = JSON.parse(localStorage.getItem(CLAVE)); if (Object.hasOwn(Audio2.LLUVIAS, g)) elegida = g} catch {}
Audio2.eligeLluvia(elegida);

if (fila) {
  const caja = document.createElement('div');
  caja.id = 'lluvias';
  caja.setAttribute('role', 'radiogroup');
  caja.setAttribute('aria-label', Idioma.t('Tipo de lluvia'));
  caja.innerHTML = '<div>' + Object.entries(Audio2.LLUVIAS).map(([id, l]) =>
    `<label><input type="radio" name="lluvia" value="${id}"${id === elegida ? ' checked' : ''}><span>${Idioma.t(l.nombre)}</span></label>`).join('') + '</div>';
  fila.after(caja);

  function muestra() {
    const si = +vol.value > 0;
    caja.classList.toggle('visible', si);
    caja.inert = !si; // oculta, tampoco recibe el foco ni la lee un lector de pantalla
  }
  // los eventos no suben a #mezcla, que los tomaría por un cambio de volumen
  caja.addEventListener('input', e => e.stopPropagation());
  caja.addEventListener('change', e => {
    e.stopPropagation();
    Audio2.init();
    Audio2.eligeLluvia(e.target.value);
    try {localStorage.setItem(CLAVE, JSON.stringify(e.target.value))} catch {}
  });
  // el menú crece hacia arriba y mueve el deslizador: se espera a 'change', que llega al soltarlo
  vol.addEventListener('change', muestra);
  // en pantallas bajas los tipos podrían quedar fuera de la parte visible del menú
  caja.addEventListener('transitionend', e => {
    if (e.target === caja && !caja.inert) caja.scrollIntoView({block: 'nearest', behavior: 'smooth'});
  });
  muestra();
}
}
