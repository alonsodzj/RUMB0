/* Idiomas de la página del proyecto. El español está en proyecto.html y se cambia por el idioma del navegador; si no hay traducción, inglés.
   Cada clave es un data-t (texto) o data-t-title / data-t-label (atributos). Criterio: tono natural, sin dos puntos ni punto y coma. */
const TEXTOS = {
en: {
  titulo: 'The RUMB0 project', principal: 'Main', abrir: 'Open the app', motivacion: 'Motivation', herramientas: 'Tools',
  h1: 'Focus accessible to everyone', lema: 'Pick a city, set the minutes you need and take off. By the time the plane lands, you’ll be done.',
  m1: 'starts from the idea behind an App Store app. We’ve brought it to open source, with a special touch and by listening to the community.',
  m2: 'We wanted anyone to be able to use it. It opens in your browser, it’s free and there’s no sign-up. Your flights stay on your own device.',
  m3: 'Before takeoff you pull off the ribbons, tear your boarding pass and push the throttle. Once in the air you can follow the globe or watch the rain through the window.',
  t1: 'HTML, CSS and JavaScript', d1: 'The whole site runs on these, with no frameworks or libraries.', d2: 'Draws the globe, the plane, the throttle, the window and the dots on this page.',
  d3: 'Creates the sound of the engines, the cabin, the wind and the rain. There are no recordings.', d4: 'Where the coastlines and borders come from. The data is in the public domain.',
  t5: 'Michroma and Inter', d5: 'The two typefaces on the site, both under an open licence.', t6: 'Terser, CSSO and html-minifier-terser', d6: 'Compress the files so the site loads faster.',
  d7: 'We used it to write the code.',
  ciudades: ['Madrid', 'Istanbul', 'Delhi', 'Singapore', 'Nairobi', 'Cairo']},
fr: {
  titulo: 'Le projet RUMB0', principal: 'Principal', abrir: 'Ouvrir l’application', motivacion: 'Motivation', herramientas: 'Outils',
  h1: 'La concentration accessible à tous', lema: 'Choisissez une ville, réglez les minutes dont vous avez besoin et décollez. Quand l’avion atterrira, vous aurez terminé.',
  m1: 'part de l’idée d’une app de l’App Store. Nous l’avons transposée en open source, avec une touche spéciale et en écoutant la communauté.',
  m2: 'Nous voulions que tout le monde puisse l’utiliser. Elle s’ouvre dans le navigateur, elle est gratuite et ne demande pas d’inscription. Vos vols restent sur votre appareil.',
  m3: 'Avant le décollage, vous retirez les rubans, déchirez la carte d’embarquement et poussez la manette. Une fois en l’air, vous pouvez suivre le globe ou regarder la pluie par le hublot.',
  t1: 'HTML, CSS et JavaScript', d1: 'Tout le site repose dessus, sans framework ni bibliothèque.', d2: 'Dessine le globe, l’avion, la manette, le hublot et les points de cette page.',
  d3: 'Produit le son des moteurs, de la cabine, du vent et de la pluie. Il n’y a aucun enregistrement.', d4: 'Les côtes et les frontières viennent de là. Ces données sont dans le domaine public.',
  t5: 'Michroma et Inter', d5: 'Les deux polices du site, toutes deux sous licence libre.', t6: 'Terser, CSSO et html-minifier-terser', d6: 'Compressent les fichiers pour un chargement plus rapide.',
  d7: 'Nous l’avons utilisé pour écrire le code.',
  ciudades: ['Madrid', 'Istanbul', 'Delhi', 'Singapour', 'Nairobi', 'Le Caire']},
de: {
  titulo: 'Das Projekt RUMB0', principal: 'Hauptmenü', abrir: 'App öffnen', motivacion: 'Motivation', herramientas: 'Werkzeuge',
  h1: 'Konzentration, zugänglich für alle', lema: 'Wähle eine Stadt, stell deine Minuten ein und heb ab. Wenn das Flugzeug landet, bist du fertig.',
  m1: 'geht auf die Idee einer App aus dem App Store zurück. Wir haben sie als Open Source umgesetzt, mit einer besonderen Note und mit offenem Ohr für die Community.',
  m2: 'Alle sollten sie nutzen können. Sie läuft im Browser, kostet nichts und braucht keine Anmeldung. Deine Flüge bleiben auf deinem Gerät.',
  m3: 'Vor dem Start ziehst du die Bänder ab, reißt die Bordkarte ab und schiebst den Schubhebel vor. In der Luft kannst du dem Globus folgen oder durchs Fenster dem Regen zusehen.',
  t1: 'HTML, CSS und JavaScript', d1: 'Damit läuft die ganze Website, ohne Frameworks und Bibliotheken.', d2: 'Zeichnet den Globus, das Flugzeug, den Schubhebel, das Fenster und die Punkte auf dieser Seite.',
  d3: 'Erzeugt den Klang von Triebwerken, Kabine, Wind und Regen. Es gibt keine Aufnahmen.', d4: 'Von hier stammen Küsten und Grenzen. Die Daten sind gemeinfrei.',
  t5: 'Michroma und Inter', d5: 'Die beiden Schriften der Website, beide mit offener Lizenz.', t6: 'Terser, CSSO und html-minifier-terser', d6: 'Verkleinern die Dateien, damit die Website schneller lädt.',
  d7: 'Damit haben wir den Code geschrieben.',
  ciudades: ['Madrid', 'Istanbul', 'Delhi', 'Singapur', 'Nairobi', 'Kairo']},
it: {
  titulo: 'Il progetto RUMB0', principal: 'Principale', abrir: 'Apri l’applicazione', motivacion: 'Motivazione', herramientas: 'Strumenti',
  h1: 'Una concentrazione accessibile a tutti', lema: 'Scegli una città, imposta i minuti che ti servono e decolla. Quando l’aereo atterra, hai finito.',
  m1: 'parte dall’idea di un’app dell’App Store. L’abbiamo portata nell’open source, con un tocco speciale e ascoltando la community.',
  m2: 'Volevamo che chiunque potesse usarla. Si apre nel browser, è gratuita e non chiede di registrarsi. I tuoi voli restano sul tuo dispositivo.',
  m3: 'Prima del decollo togli i nastri, strappi la carta d’imbarco e spingi la manetta. Una volta in volo puoi seguire il globo o guardare la pioggia dal finestrino.',
  t1: 'HTML, CSS e JavaScript', d1: 'Tutto il sito funziona con questi, senza framework né librerie.', d2: 'Disegna il globo, l’aereo, la manetta, il finestrino e i punti di questa pagina.',
  d3: 'Genera il suono dei motori, della cabina, del vento e della pioggia. Non ci sono registrazioni.', d4: 'Da qui vengono le coste e i confini. Sono dati di pubblico dominio.',
  t5: 'Michroma e Inter', d5: 'I due caratteri del sito, entrambi con licenza aperta.', t6: 'Terser, CSSO e html-minifier-terser', d6: 'Comprimono i file per un caricamento più rapido.',
  d7: 'Lo abbiamo usato per scrivere il codice.',
  ciudades: ['Madrid', 'Istanbul', 'Delhi', 'Singapore', 'Nairobi', 'Il Cairo']},
pt: {
  titulo: 'O projeto RUMB0', principal: 'Principal', abrir: 'Abrir a aplicação', motivacion: 'Motivação', herramientas: 'Ferramentas',
  h1: 'Uma concentração acessível a todos', lema: 'Escolha uma cidade, defina os minutos de que precisa e descole. Quando o avião pousar, já terá terminado.',
  m1: 'parte da ideia de uma app da App Store. Passámo-la para código aberto, com um toque especial e ouvindo a comunidade.',
  m2: 'Queríamos que qualquer pessoa pudesse usá-la. Abre no navegador, é grátis e não pede registo. Os seus voos ficam guardados no seu próprio dispositivo.',
  m3: 'Antes de descolar, retira as fitas, rasga o cartão de embarque e empurra a manete. Já no ar, pode seguir o globo ou ver a chuva pela janela.',
  t1: 'HTML, CSS e JavaScript', d1: 'Todo o site funciona com isto, sem frameworks nem bibliotecas.', d2: 'Desenha o globo, o avião, a manete, a janela e os pontos desta página.',
  d3: 'Gera o som dos motores, da cabine, do vento e da chuva. Não há gravações.', d4: 'É daqui que vêm as costas e as fronteiras. São dados de domínio público.',
  t5: 'Michroma e Inter', d5: 'Os dois tipos de letra do site, ambos com licença aberta.', t6: 'Terser, CSSO e html-minifier-terser', d6: 'Comprimem os ficheiros para o site carregar mais depressa.',
  d7: 'Usámo-lo para escrever o código.',
  ciudades: ['Madrid', 'Istambul', 'Deli', 'Singapura', 'Nairóbi', 'Cairo']},
zh: {
  titulo: 'RUMB0 项目', principal: '主菜单', abrir: '打开应用', motivacion: '初衷', herramientas: '工具',
  h1: '人人都能拥有的专注', lema: '选一座城市，设好需要的分钟数，然后起飞。飞机降落时，你的事也做完了。',
  m1: '的灵感来自 App Store 上的一款应用。我们把这个想法带到了开源世界，加入了自己的特色，也听取了社区的意见。',
  m2: '我们希望谁都能用上它。在浏览器里打开就行，免费，也不用注册。你的飞行记录只保存在自己的设备上。',
  m3: '起飞前，你要取下飘带，撕开登机牌，再推动油门杆。到了空中，可以跟着地球仪前行，也可以看雨水划过舷窗。',
  t1: 'HTML、CSS 和 JavaScript', d1: '整个网站都靠它们运行，没有用任何框架或库。', d2: '绘制地球仪、飞机、油门杆、舷窗和本页的圆点。',
  d3: '生成引擎、客舱、风和雨的声音，没有使用录音。', d4: '海岸线和国界来自这里，数据属于公有领域。',
  t5: 'Michroma 和 Inter', d5: '网站使用的两款字体，都采用开放许可。', t6: 'Terser、CSSO 和 html-minifier-terser', d6: '压缩文件，让网站加载更快。',
  d7: '我们用它编写了代码。',
  ciudades: ['马德里', '伊斯坦布尔', '德里', '新加坡', '内罗毕', '开罗']},
ja: {
  titulo: 'RUMB0 プロジェクト', principal: 'メインメニュー', abrir: 'アプリを開く', motivacion: 'きっかけ', herramientas: '使ったツール',
  h1: '集中を、すべての人に', lema: '都市を選び、必要な分数を決めて離陸しましょう。飛行機が着陸するころには、作業も終わっています。',
  m1: 'は、App Store のあるアプリのアイデアから生まれました。それをオープンソースに移し、独自の工夫を加え、コミュニティの声も取り入れています。',
  m2: '誰でも使えるものにしたいと考えました。ブラウザで開くだけで、無料で、登録もいりません。フライトの記録は自分の端末だけに保存されます。',
  m3: '離陸の前にリボンを外し、搭乗券を切り取り、スロットルを押し込みます。空の上では、地球儀を追いかけたり、窓の外の雨を眺めたりできます。',
  t1: 'HTML、CSS、JavaScript', d1: 'サイト全体がこれだけで動いています。フレームワークやライブラリは使っていません。', d2: '地球儀、飛行機、スロットル、窓、そしてこのページの点を描いています。',
  d3: 'エンジン、客室、風、雨の音をその場で作ります。録音は使っていません。', d4: '海岸線と国境のデータです。パブリックドメインで公開されています。',
  t5: 'Michroma と Inter', d5: 'サイトで使っている2つの書体です。どちらもオープンライセンスです。', t6: 'Terser、CSSO、html-minifier-terser', d6: 'ファイルを圧縮して、読み込みを速くしています。',
  d7: 'コードを書くのに使いました。',
  ciudades: ['マドリード', 'イスタンブール', 'デリー', 'シンガポール', 'ナイロビ', 'カイロ']},
ko: {
  titulo: 'RUMB0 프로젝트', principal: '기본 메뉴', abrir: '앱 열기', motivacion: '만든 이유', herramientas: '사용한 도구',
  h1: '누구나 누릴 수 있는 집중', lema: '도시를 고르고 필요한 시간을 정한 뒤 이륙하세요. 비행기가 착륙하면 할 일도 끝나 있을 거예요.',
  m1: '은 App Store에 있는 한 앱의 아이디어에서 출발했어요. 그 아이디어를 오픈 소스로 옮기면서 우리만의 색을 더하고 커뮤니티의 의견에 귀를 기울였어요.',
  m2: '누구나 쓸 수 있기를 바랐어요. 브라우저에서 바로 열리고, 무료이며, 가입도 필요 없어요. 비행 기록은 내 기기에만 저장돼요.',
  m3: '이륙하기 전에 리본을 떼고, 탑승권을 뜯고, 스로틀을 밀어 올려요. 하늘에서는 지구본을 따라가거나 창밖에 내리는 비를 볼 수 있어요.',
  t1: 'HTML, CSS, JavaScript', d1: '사이트 전체가 이것만으로 돌아가요. 프레임워크나 라이브러리는 쓰지 않았어요.', d2: '지구본, 비행기, 스로틀, 창문과 이 페이지의 점을 그려요.',
  d3: '엔진, 객실, 바람, 비 소리를 만들어 내요. 녹음은 쓰지 않았어요.', d4: '해안선과 국경 데이터예요. 누구나 쓸 수 있는 퍼블릭 도메인이에요.',
  t5: 'Michroma와 Inter', d5: '사이트에 쓰인 두 글꼴이며 모두 오픈 라이선스예요.', t6: 'Terser, CSSO, html-minifier-terser', d6: '파일을 압축해 사이트가 더 빨리 열리게 해요.',
  d7: '코드를 작성하는 데 사용했어요.',
  ciudades: ['마드리드', '이스탄불', '델리', '싱가포르', '나이로비', '카이로']},
};
// portugués de Brasil: lo que cambia respecto al europeo
TEXTOS['pt-BR'] = {...TEXTOS.pt, abrir: 'Abrir o aplicativo',
  lema: 'Escolha uma cidade, defina os minutos de que precisa e decole. Quando o avião pousar, você já terá terminado.',
  m1: 'parte da ideia de um app da App Store. Nós a levamos para o código aberto, com um toque especial e ouvindo a comunidade.',
  m2: 'Queríamos que qualquer pessoa pudesse usar. Abre no navegador, é grátis e não pede cadastro. Seus voos ficam guardados no seu próprio dispositivo.',
  m3: 'Antes de decolar, você retira as fitas, rasga o cartão de embarque e empurra a manete. Já no ar, pode seguir o globo ou ver a chuva pela janela.',
  d1: 'O site inteiro funciona com isso, sem frameworks nem bibliotecas.', d5: 'As duas fontes do site, ambas com licença aberta.', d6: 'Comprimem os arquivos para o site carregar mais rápido.',
  d7: 'Nós o usamos para escrever o código.', ciudades: ['Madri', 'Istambul', 'Délhi', 'Singapura', 'Nairóbi', 'Cairo']};
/* el primero de los idiomas del navegador que esté; misma regla que la aplicación. Catalán, gallego, euskera y asturiano ven el español */
const IDIOMA_PAGINA = (navigator.languages?.length ? navigator.languages : [navigator.language || 'en']).map(l => {
  const [c, region] = l.toLowerCase().split('-');
  return /^(es|ca|gl|eu|ast)$/.test(c) ? 'es' : c === 'pt' && (!region || region === 'br') ? 'pt-BR' : c;
}).find(l => l === 'es' || TEXTOS[l]) || 'en';
{
  const T = TEXTOS[IDIOMA_PAGINA];
  if (T) {
    document.documentElement.lang = {zh: 'zh-Hans', pt: 'pt-PT'}[IDIOMA_PAGINA] || IDIOMA_PAGINA; document.title = T.titulo;
    for (const el of document.querySelectorAll('[data-t]')) el.textContent = T[el.dataset.t];
    for (const el of document.querySelectorAll('[data-t-title]')) el.title = T[el.dataset.tTitle];
    for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', T[el.dataset.tLabel]);
  }
  document.documentElement.classList.add('listo');
}
