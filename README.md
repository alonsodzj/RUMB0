# RUMB0

RUMB0 es un temporizador para concentrarse que funciona como un vuelo. Eliges de qué ciudad sales y cuántos minutos quieres trabajar. El avión tarda ese tiempo en llegar a su destino.

Se puede usar en https://alonsodzj.github.io/RUMB0/

La idea viene de una app de la App Store. Esta versión es de código abierto, y el diseño, las animaciones y los sonidos están hechos desde cero. Los vuelos se guardan en tu navegador y no hace falta registrarse.

La web sale en el idioma del navegador. Está en español, inglés, francés, alemán, italiano, portugués, chino, japonés y coreano.

## Cómo probarla en tu ordenador

Descarga el repositorio y abre `web/index.html`. No hay que instalar nada.

## Cómo cambiarla

El código está en la carpeta `web`. La carpeta `docs` es la misma web comprimida, que es la que publica GitHub Pages. Si cambias algo en `web`, tienes que volver a generar `docs`. Hace falta Node 20 o una versión más nueva.

```
npm ci
npm run construir
npm run servir
```

El último comando abre un servidor en http://127.0.0.1:8200/RUMB0/ para ver el resultado antes de subirlo.

`web/app.js` lleva el vuelo, desde que eliges ciudad hasta que aterrizas. `web/globo.js` dibuja el globo y el avión, y `web/audio.js` genera los sonidos. Los textos y sus traducciones están en `web/idioma.js` y los de la página del proyecto en `web/proyecto-textos.js`.

Para no esperar un vuelo entero mientras pruebas, escribe `rumbo.salta(600)` en la consola del navegador y avanzará diez minutos.

## Con qué está hecha

Está escrita en HTML, CSS y JavaScript, sin librerías. El globo usa WebGL2 y el sonido Web Audio. El mapa sale de los datos de Natural Earth y las tipografías son Michroma e Inter. El código se ha escrito con Claude Opus 5.6.

## Licencia

El código tiene licencia [MIT](LICENSE). Las tipografías tienen la SIL Open Font License y el mapa es de dominio público. Los detalles están en [licencias.txt](licencias.txt).

Hecho por [@alonsodzj](https://github.com/alonsodzj).
