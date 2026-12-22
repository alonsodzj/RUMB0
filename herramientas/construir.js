/* Prepara la versión de producción: npm run construir (lee web/ y escribe docs/, que es lo que publica GitHub Pages).
   El nombre sale del <title> de index.html. */
const fs = require('fs'), path = require('path'), {createHash} = require('crypto');
const {createRequire} = require('module'), pide = createRequire(path.join(process.cwd(), 'x.js'));
const {minify} = pide('terser'), csso = pide('csso'), html = pide('html-minifier-terser'), acorn = pide('acorn');
const [, , BASE, SALIDA, RUTA = '/'] = process.argv; // RUTA: carpeta desde la que se sirve, solo para la página 404
// la política va también en el HTML, para los hostings que no leen _headers (allí no se puede impedir que otra web la incruste: frame-ancestors solo vale como cabecera)
const CSP = `<meta http-equiv="Content-Security-Policy" content="${fs.readFileSync(path.join(__dirname, '_headers'), 'utf8').match(/Content-Security-Policy: (.*)/)[1].replace(/; frame-ancestors[^;]*/, '')}">`;
const lee = f => fs.readFileSync(path.join(BASE, f), 'utf8'), NOMBRE = lee('index.html').match(/<title>([^<]+)/)[1];
const DESCRIPCION = `${NOMBRE} es un temporizador de concentración en forma de vuelo. Eliges ciudad y minutos, despegas y un avión cruza el globo en tiempo real hasta aterrizar.`;

/* quita los comentarios y la sangría de los sombreadores, que van dentro de plantillas de texto */
function limpiaGLSL(src) {
  const cambios = [];
  acorn.parse(src, {ecmaVersion: 'latest', onToken(t) {
    if (t.type.label !== 'template' || !/\b(void main|uniform|vec[234]|float)\b/.test(t.value)) return;
    const nuevo = src.slice(t.start, t.end).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n{2,}/g, '\n');
    cambios.push([t.start, t.end, nuevo]);
  }});
  for (const [a, b, n] of cambios.reverse()) src = src.slice(0, a) + n + src.slice(b);
  return src;
}

(async () => {
  fs.rmSync(SALIDA, {recursive: true, force: true});
  fs.mkdirSync(path.join(SALIDA, 'recursos'), {recursive: true});
  // el nombre de cada recurso lleva su huella: se puede guardar en caché para siempre y al cambiar cambia de nombre
  const guarda = (nombre, datos) => {const [n, ext] = nombre.split(/\.(?=\w+$)/), r = `recursos/${n}.${createHash('sha256').update(datos).digest('hex').slice(0, 10)}.${ext}`; fs.writeFileSync(path.join(SALIDA, r), datos); return r};
  // el idioma va aparte y en el <head>, para traducir la página antes de que se vea; los demás scripts usan su global
  const rIdioma = guarda('idioma.js', (await minify(lee('idioma.js'), {ecma: 2022, compress: {passes: 2}, mangle: true, format: {comments: false}})).code), IDIOMA = `<script src="${rIdioma}"></script>`;
  /* cada página lleva su hoja de estilos y su script; las tipografías y el icono son comunes */
  const fuentes = {}; let rCss404;
  for (const f of fs.readdirSync(path.join(BASE, 'fonts'))) fuentes[f] = guarda(f, fs.readFileSync(path.join(BASE, 'fonts', f)));
  const icono = guarda('icono.svg', lee('icono.svg').trim()), mini = s => html.minify(s, {collapseWhitespace: true, conservativeCollapse: true, removeComments: true});
  for (const [archivo, nombre, descripcion] of [['index', 'app', DESCRIPCION], ['proyecto', 'proyecto', `${NOMBRE}, una concentración accesible para todos. Por qué lo hemos hecho y con qué herramientas.`]]) {
  let pag = lee(archivo + '.html');
  const scripts = [...pag.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]), estilos = [...pag.matchAll(/rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);

  let css = csso.minify(estilos.map(lee).join('\n'), {restructure: false, comments: false}).css;
  css = css.replace(/url\(["']?fonts\/([^"')]+)["']?\)/g, (_, f) => `url(${path.basename(fuentes[f])})`);

  // todo en un archivo, salvo el mapa, que va aparte para no retrasar la interfaz; nada queda a la vista de otros scripts, salvo Globo, que lo necesita el mapa
  const opc = {ecma: 2022, toplevel: true, compress: {passes: 2}, mangle: true, format: {comments: false}};
  const js = (await minify(limpiaGLSL(`(() => {${scripts.filter(s => s !== 'mapa.js' && s !== 'idioma.js').map(lee).join('\n;')}\n;${archivo === 'index' ? 'window.Globo = Globo' : ''}})()`), opc)).code;
  const mapa = scripts.includes('mapa.js') && (await minify(lee('mapa.js'), {...opc, toplevel: false, compress: false})).code;

  const rCss = guarda(nombre === 'app' ? 'estilo.css' : nombre + '.css', css), rJs = guarda(nombre + '.js', js), rMapa = mapa && guarda('mapa.js', mapa); rCss404 ||= rCss;
  pag = pag.replace('<meta charset="utf-8">', m => m + CSP).replace(/<link rel="stylesheet"[^>]*>\n?/g, '').replace('<script src="idioma.js"></script>', '<!idioma>').replace(/<script src[^>]*><\/script>\n?/g, '').replace('<!idioma>', IDIOMA).replace(/<meta name="description"[^>]*>/, `<meta name="description" content="${descripcion}">`).replace(/href="index\.html"/g, 'href="./"')
    .replace('href="icono.svg"', `href="${icono}"`)
    .replace(/fonts\/([\w-]+\.woff2)/g, (_, f) => fuentes[f]).replace('</head>', `<link rel="stylesheet" href="${rCss}"></head>`)
    .replace('</body>', `<script src="${rJs}"></script>${rMapa ? `<script src="${rMapa}"></script>` : ''}</body>`);
  fs.writeFileSync(path.join(SALIDA, archivo + '.html'), await mini(pag));
  }
  fs.writeFileSync(path.join(SALIDA, '404.html'), await mini(`<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">${CSP}<meta name="viewport" content="width=device-width,initial-scale=1"><title>${NOMBRE}</title><script src="${RUTA}${rIdioma}"></script><link rel="stylesheet" href="${RUTA}${rCss404}"></head><body><p class="sin-gl">Esta página no existe. <a href="${RUTA}">Volver a ${NOMBRE}</a></p></body></html>`));
  fs.writeFileSync(path.join(SALIDA, 'licencias.txt'), 'Tipografías incluidas en esta web, con su licencia (SIL Open Font License 1.1).\nMapa: Natural Earth, dominio público.\n\n' +
    ['@fontsource-variable/inter', '@fontsource/michroma'].map(p => fs.readFileSync(path.join(process.cwd(), 'node_modules', p, 'LICENSE'), 'utf8').trim()).join('\n\n==========\n\n') + '\n');
  fs.copyFileSync(path.join(__dirname, '_headers'), path.join(SALIDA, '_headers'));
})().catch(e => {console.error(e); process.exit(1)});
