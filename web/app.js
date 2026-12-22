/* Fases: plan -> salida -> vuelo -> llegada. El tiempo se mide con marcas de reloj, así que no se desvía en segundo plano. */
{
const $=i=>document.getElementById(i),V=Vec,TAU=Math.PI*2,KM=6371;
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mez=(a,b,t)=>a+(b-a)*t,sua=t=>(t=cl(t),t*t*t*(t*(6*t-15)+10)),tramo=(x,a,b)=>sua((x-a)/(b-a)),vuelta=a=>((a+Math.PI)%TAU+TAU)%TAU-Math.PI;
const calma=matchMedia('(prefers-reduced-motion:reduce)');
const lee=(k,d)=>{try{return JSON.parse(localStorage.getItem('rumbo.'+k))??d}catch{return d}},graba=(k,v)=>{try{localStorage.setItem('rumbo.'+k,JSON.stringify(v))}catch{}};
const {t:tx,num}=Idioma,ab=()=>({o:A,d:B}); // tx: textos en el idioma del navegador
for(const c of CIUDADES)c.v=V.ll(c.la,c.lo);
const ciudad=id=>CIUDADES.find(c=>c.id===id);
const kmEntre=(a,b)=>V.ang(a.v,b.v)*KM,minutos=km=>14+km/13.5,alcance=min=>Math.max(min-14,2)*13.5/KM;
const NOMBRE=document.title; // el nombre de la web solo está escrito en index.html
let fase='plan',pref={de:'MAD',dur:50,tarea:'',sigue:false,...lee('pref',{})},diario=lee('diario',[]),vu=lee('vuelo',null),destino=null,cand=[];
if(!ciudad(pref.de))pref.de='MAD';
Object.assign(Audio2.vol,lee('vol',{}));

/* botones con icono: el texto va en su <span> */
const pon=(e,s)=>{e=e.querySelector?.(':scope>span')||e;if(e.textContent!==s)e.textContent=s},titulo=s=>{if(document.title!==s)document.title=s};
/* cifras que ruedan */
function rueda(el,txt){el.setAttribute('aria-label',txt);if(el.dataset.t===txt)return;const viejo=el.dataset.t||'';el.dataset.t=txt;
 if(viejo.replace(/\d/g,'0')!==txt.replace(/\d/g,'0'))el.innerHTML=[...txt].map(c=>/\d/.test(c)?'<i aria-hidden="true">'+[...'0123456789'].map(d=>'<b>'+d+'</b>').join('')+'</i>':'<span aria-hidden="true">'+c+'</span>').join('');
 [...txt].forEach((c,i)=>{if(/\d/.test(c))el.children[i].style.transform='translateY(-'+c+'em)'})}
const reloj=s=>{s=Math.max(0,Math.ceil(s));const h=s/3600|0,m=(s%3600)/60|0,q=String(s%60).padStart(2,'0');return h?h+':'+String(m).padStart(2,'0')+':'+q:String(m).padStart(2,'0')+':'+q};

/* --- plan --- */
$('origen').innerHTML=[...CIUDADES].sort((a,b)=>a.n.localeCompare(b.n,Idioma.loc)).map(c=>`<option value="${c.id}" data-alias="${c.alias}">${c.n} (${c.id})</option>`).join('');
$('atajos').innerHTML=[25,50,90,1].map(m=>`<button type="button" data-m="${m}">${m===1?tx('1 (prueba)'):m}</button>`).join('');
let gira=null,zoom=1,radio=0;
function plan(mant){const o=ciudad(pref.de);$('origen').value=pref.de;rueda($('durN'),String(pref.dur));$('cOrigen').textContent=o.n;$('cDur').textContent=tx('{x} min',{x:pref.dur});$('dur').value=pref.dur;$('dur').setAttribute('aria-valuetext',tx('{x} minutos',{x:pref.dur}));
 for(const b of $('atajos').children)b.setAttribute('aria-pressed',+b.dataset.m===pref.dur);
 cand=CIUDADES.filter(c=>c!==o).map(c=>({c,km:kmEntre(o,c)})).sort((a,b)=>Math.abs(minutos(a.km)-pref.dur)-Math.abs(minutos(b.km)-pref.dur)).slice(0,4).map(x=>({...x,ruta:arco(o.v,x.c.v)}));
 if(!mant||!cand.some(x=>x.c===destino))destino=cand[0].c;trazo=reloj2();
 $('destinos').innerHTML=cand.map(x=>`<label><input type="radio" name="dest" value="${x.c.id}" ${x.c===destino?'checked':''}><span>${x.c.n}</span><small>${num(x.km)} km</small></label>`).join('');$('cDestino').textContent=destino.n;graba('pref',pref)}
const reloj2=()=>performance.now()/1000;let trazo=0;
function arco(a,b,n=128){const f=new Float32Array((n+1)*4);for(let i=0;i<=n;i++){f.set(V.slerp(a,b,i/n),i*4);f[i*4+3]=i/n}return f}
function elige(id){destino=ciudad(id);$('cDestino').textContent=destino.n;trazo=reloj2();for(const i of document.querySelectorAll('[name=dest]'))i.checked=i.value===id;Audio2.clic()}
$('origen').onchange=e=>{pref.de=e.target.value;gira=null;zoom=1;plan()};
$('dur').oninput=e=>{Audio2.init();const v=+e.target.value;if(v!==pref.dur){pref.dur=v;zoom=1;gira=null;plan()}};
$('atajos').onclick=e=>{const b=e.target.closest('button');if(!b)return;Audio2.init();pref.dur=+b.dataset.m;zoom=1;gira=null;Audio2.clic();plan()};
$('destinos').onchange=e=>elige(e.target.value);
const pTarea=()=>{$('cTarea').textContent=pref.tarea||tx('Opcional')};pTarea();$('tarea').value=pref.tarea;$('tarea').oninput=e=>{pref.tarea=e.target.value;pTarea();graba('pref',pref)};
$('plan').onsubmit=e=>{e.preventDefault();abre();Audio2.init();Audio2.clic();vu={de:pref.de,a:destino.id,dur:pref.dur*60,tarea:pref.tarea.trim()};prepara();ira('salida',calma.matches?.01:2.6);sale()};
/* preparación del despegue: cintas y tarjeta (embarque.js) y después la palanca (palanca.js) */
let gas=0; // potencia de los motores en la salida, 0..1
function cierraSalida(){Embarque.cierra();Palanca.cierra()}
function sale(){const alVolver=()=>$('volver').click();gas=0;Audio2.motor(.02,0,.8);
 Embarque.abre({origen:A,destino:B,minutos:pref.dur,tarea:vu.tarea,vuelo:diario.length+1,alVolver,
  alDespegar(relevo){Palanca.abre({cintas:false,relevo,alMover:g=>{gas=g;Audio2.motor(.02+g*.98,g*.12,.16)},alDespegar:despega,alVolver})}})}
$('volver').onclick=()=>{cierraSalida();Audio2.silencio(.4);Audio2.clic();vu=null;ira('plan',2.2)};

/* hojas: cada chapa de la barra abre la suya, centrada encima. abre() sin nada cierra la que haya */
/* página de donación en Buy Me a Coffee. Vacía, la opción no aparece */
const CAFE='https://buymeacoffee.com/alonsodz';
$('verCafe').hidden=!CAFE;if(CAFE)$('irCafe').href=CAFE;$('irCafe').onclick=()=>{Audio2.clic();abre()};
const chapas=[...document.querySelectorAll('#barra [aria-controls]')];
function abre(id){for(const b of chapas){const h=$(b.getAttribute('aria-controls')),s=h.id===id&&!h.classList.contains('abierta');h.classList.toggle('abierta',s);b.setAttribute('aria-expanded',s);if(!s)continue;
  const r=b.getBoundingClientRect(),w=h.offsetWidth/2+16;h.style.setProperty('--x',cl(r.left+r.width/2,w,Math.max(w,innerWidth-w))+'px');h.style.setProperty('--y',innerHeight-$('barra').getBoundingClientRect().top+14+'px');
  (h.querySelector('input:checked,[aria-pressed=true]')||h.querySelector('input,button,a'))?.focus({preventScroll:id!=='hOrigen'})}}
for(const b of chapas)b.onclick=()=>{Audio2.init();Audio2.clic();abre(b.getAttribute('aria-controls'))};
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#barra [aria-controls],.hoja'))abre()});/* el teclado del móvil solo cambia el alto: no debe cerrar la hoja */let anchoV=innerWidth;addEventListener('resize',()=>{if(innerWidth!==anchoV){anchoV=innerWidth;abre()}});
addEventListener('keydown',e=>{if(e.key!=='Escape')return;const b=chapas.find(b=>b.getAttribute('aria-expanded')==='true');if(b){abre();b.focus()}});
$('hojas').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing&&e.keyCode!==229&&e.target.matches('input')){e.preventDefault();abre();$('aSalida').focus()}});

/* --- vuelo --- */
let ruta,A,B,angR,tabla,hitos={},hold=0;
function prepara(){A=ciudad(vu.de);B=ciudad(vu.a);angR=V.ang(A.v,B.v);ruta=arco(A.v,B.v);tabla=[0];const N=200;for(let i=0;i<N;i++)tabla.push(tabla[i]+ritmo((i+.5)/N)/N);
 $('ruta').textContent=tx('{de} a {a}',ab());$('tareaV').textContent=vu.tarea}
const ritmo=u=>.4+.6*Math.min(tramo(u,0,.14),1-tramo(u,.82,1));
const avance=u=>{const x=cl(u)*200,i=Math.min(x|0,199);return mez(tabla[i],tabla[i+1],x-i)/tabla[200]};
const altura=u=>Math.min(tramo(u,0,.2),1-tramo(u,.72,1));
const pasado=()=>((vu.pausa||Date.now())-vu.ini)/1000;
const TD=14;
function despega(){vu.ini=Date.now();hitos={};hold=0;graba('vuelo',vu);ira('vuelo',0);Audio2.motor(1,.3,1.2);despierto();clearTimeout(quieto.t);quieto()}
let cerrojo;async function despierto(){try{cerrojo=await navigator.wakeLock?.request('screen')}catch{}}
function hito(k,f){if(!hitos[k]){hitos[k]=1;f()}}
/* lógica del tiempo: también corre con la pestaña oculta */
let segundo=0;
function latido(){if(fase!=='vuelo')return;const t=pasado(),r=vu.dur-t,u=t/vu.dur;segundo=Math.ceil(r);
 const vel=angR*KM/(vu.dur/3600)*ritmo(cl(u))/tabla[200],techo=Math.min(7600,2400+angR*KM*7);
 rueda($('restaN'),reloj(r));{const x=tx('{x} a {a}',{...ab(),x:reloj(r)});titulo(vu.pausa?tx('En espera {x}',{x}):x)};
 pon($('estado'),tx(vu.pausa?'En espera, el tiempo está parado':u<.03||t<TD?'Despegando de {de}':u<.2?'Subiendo':r<TD?'Aterrizando en {en}':u>.72?'Bajando hacia {a}':'En crucero hacia {a}',ab()));
 pon($('alt'),num(Math.round((altura(cl(u))*techo+300*Math.min(tramo(t,6,15),tramo(r,0,13)))/10)*10)+' m');
 pon($('vel'),num(vel)+' km/h');pon($('km'),num((1-avance(u))*angR*KM)+' km');
 $('vuelo').style.setProperty('--p',cl(u).toFixed(5));const x=(cl(u)*600).toFixed(1),l=$('perfil').lastElementChild;if(l.getAttribute('x1')!==x){l.setAttribute('x1',x);l.setAttribute('x2',x);$('perfil').children[1].setAttribute('d',perfil(cl(u)))}
 if(vu.pausa)return;
 if(t>7.5&&t<12)hito('tren',Audio2.tren);if(t>16&&t<25&&r>20)hito('av1',Audio2.aviso);
 if(r<13&&r>8)hito('tren2',Audio2.tren);if(r<24&&r>16&&vu.dur>90)hito('av2',Audio2.aviso);
 const llega=tramo(r,0,TD);if(t<TD)Audio2.motor(1,.2+.6*tramo(t,2,12),.6);else if(r<TD)Audio2.motor(.22+.3*llega,.35+.45*llega,.5);else Audio2.motor(u>.72?.55:.72,.85,2);
 if(ventana&&r<10)ponVentana(false); // el aterrizaje se ve sobre el globo
 if(r<=0)aterriza(r>-20)}
const perfil=f=>{let d='';for(let i=0,n=Math.max(2,Math.ceil(80*f));i<=n;i++){const u=f*i/n;d+=(i?'L':'M')+(u*600).toFixed(1)+' '+(66-altura(u)*60).toFixed(1)}return d};
$('perfil').firstElementChild.setAttribute('d',perfil(1));
let rodaje=0;
function aterriza(vivo){const km=Math.round(angR*KM),tarde=Math.max(0,pasado()-vu.dur);if(vivo){Audio2.toque();Audio2.frenada()}Audio2.motor(.75,.25,.3);setTimeout(()=>Audio2.motor(.12,.05,1),2200);
 diario.unshift({de:vu.de,a:vu.a,min:Math.round(vu.dur/60),km,tarea:vu.tarea,fin:vu.ini+vu.dur*1000});graba('diario',diario);graba('vuelo',null);cerrojo?.release?.();
 rodaje=reloj2()-tarde;ira('llegada',0);document.title=tx('Has llegado a {a}',ab());document.body.classList.remove('quieto');
 setTimeout(()=>{if(fase!=='llegada')return;$('llegT').textContent=tx('Has llegado a {a}',ab());$('llegP').textContent=(vu.tarea?vu.tarea+'. ':'')+tx('{x} km desde {de}.',{...ab(),x:num(km)});$('llegS').textContent=tx(vu.dur<90?'minuto de concentración':'minutos de concentración');$('escala').hidden=false;$('llegada').showModal();Audio2.llegada();rueda($('llegN'),'00');setTimeout(()=>rueda($('llegN'),String(Math.round(vu.dur/60)).padStart(2,'0')),250)},vivo?3600:300)}
let desc=0;
$('escala').onclick=()=>{desc=Date.now()+3e5;$('escala').hidden=true;$('llegT').textContent=tx('Escala en {en}',ab());$('llegP').textContent=tx('Levántate, estira y vuelve cuando suene el aviso.');$('llegS').textContent=tx('de descanso');Audio2.silencio(2);Audio2.clic();pausaT()};
function pausaT(){if(!desc)return;const r=(desc-Date.now())/1000;rueda($('llegN'),reloj(r));document.title=tx('{x} de escala',{x:reloj(r)});if(r<=0){desc=0;$('llegT').textContent=tx('La escala ha terminado');Audio2.aviso();document.title=tx('Fin de la escala')}}
$('siguiente').onclick=()=>$('llegada').close();
$('llegada').onclose=()=>{desc=0;document.title=NOMBRE;pref.de=vu.a;vu=null;gira=null;zoom=1;Audio2.silencio(1);plan();ira('plan',3)};

/* en crucero solo hay globo: entero, centrado de cerca en el avión, o donde lo deje el usuario al arrastrar (libre) */
let libre=null,zV=1;
function ponVista(){const c=pref.sigue&&!libre;pon($('vista'),tx(c?'Ver globo entero':'Centrar en el avión'));$('vista').setAttribute('aria-pressed',c)}ponVista();
/* ventanilla: se pide a mano y el globo es siempre la vista de partida. Solo se dibuja una de las dos; la otra queda quieta mientras se funden */
let ventana=false;
function ponVentana(s){s=!!s&&Ventanilla.prepara();if(!Ventanilla.posible)$('ventana').hidden=true;pon($('ventana'),tx(s?'Volver al globo':'Ver por la ventanilla'));$('ventana').setAttribute('aria-pressed',s);if(s===ventana)return;ventana=s;ad=crea();
 if(s)porVentana(0);else firmaR='';document.body.classList.toggle('ventana',s);if(vu?.ini&&fase==='vuelo'){vu.ventana=s;graba('vuelo',vu)}}
function porVentana(dt){const t=pasado(),u=cl(t/vu.dur);Ventanilla.dibuja({dt,avance:u,alt:altura(u),alab:vu.pausa&&!calma.matches?.07:0,lluvia:{tipo:Audio2.lluvia,nivel:Audio2.vol.lluvia},trueno:Audio2.trueno(),calma:calma.matches})}
$('ventana').onclick=()=>{Audio2.clic();ponVentana(!ventana)};
$('vista').onclick=()=>{if(ventana){ponVentana(false);if(pref.sigue&&!libre){Audio2.clic();return}}pref.sigue=!!libre||!pref.sigue;libre=null;zV=1;graba('pref',pref);ponVista();Audio2.clic()};
$('espera').onclick=()=>{Audio2.clic();if(vu.pausa){vu.ini+=Date.now()-vu.pausa;vu.pausa=0}else{vu.pausa=Date.now();Audio2.motor(.34,.4,1.5)}graba('vuelo',vu);pintaPausa();latido()};
function pintaPausa(){pon($('espera'),tx(vu.pausa?'Reanudar':'Pausar'));$('espera').setAttribute('aria-pressed',!!vu.pausa)}
$('pantalla').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.())?.catch?.(()=>{$('pantalla').hidden=true})};
let seguro=0;$('salir').onclick=()=>{const b=$('salir');if(!seguro){pon(b,tx('Pulsa otra vez para abandonar'));b.classList.add('seguro');seguro=setTimeout(finSeguro,3500);return}finSeguro();graba('vuelo',null);cerrojo?.release?.();vu=null;document.title=NOMBRE;Audio2.silencio(.6);plan(1);ira('plan',2.6)};
function finSeguro(){clearTimeout(seguro);seguro=0;pon($('salir'),tx('Abandonar'));$('salir').classList.remove('seguro')}
$('mezcla').innerHTML=[['motor','Motores'],['cabina','Cabina'],['viento','Viento'],['lluvia','Lluvia'],['avisos','Avisos']].map(([k,n])=>`<label><span>${tx(n)}</span><input type="range" id="v-${k}" data-k="${k}" min="0" max="1" step=".01" value="${Audio2.vol[k]}"></label>`).join('');
$('mezcla').oninput=e=>{Audio2.init();Audio2.setVol(e.target.dataset.k,+e.target.value);graba('vol',Audio2.vol)};
/* ventanas del vuelo: solo una abierta */
const flota={datos:'telemetria',sonido:'mezcla'},algo=()=>!!document.querySelector('.flota.abierta');
function asoma(k){for(const b in flota){const h=$(flota[b]),s=b===k&&!h.classList.contains('abierta');h.classList.toggle('abierta',s);$(b).setAttribute('aria-expanded',s)}}
for(const b in flota)$(b).onclick=()=>{Audio2.init();Audio2.clic();asoma(b)};
function quieto(){document.body.classList.remove('quieto');clearTimeout(quieto.t);if(fase==='vuelo')quieto.t=setTimeout(()=>{if(fase==='vuelo'&&!algo()&&!vu.pausa&&!document.activeElement?.matches('#vuelo :focus-visible'))document.body.classList.add('quieto')},7000)}
for(const ev of['pointermove','pointerdown','keydown'])addEventListener(ev,quieto,{passive:true});
addEventListener('pointerdown',()=>{if(fase==='vuelo')Audio2.init()},{passive:true});

/* cuaderno */
function pintaDiario(){const m=diario.reduce((s,d)=>s+d.min,0);$('totales').textContent=diario.length?tx(diario.length===1?'{n} vuelo, {m} min y {x} km':'{n} vuelos, {m} min y {x} km',{n:num(diario.length),m:num(m),x:num(diario.reduce((s,d)=>s+d.km,0))}):tx('Aún no hay vuelos. Tus rutas completadas quedarán aquí y dibujadas en el globo.');
 $('lista').replaceChildren(...diario.map((d,i)=>{const li=document.createElement('li'),t=document.createElement('div'),s=document.createElement('small'),b=document.createElement('button');t.textContent=tx('{de} a {a}',{o:ciudad(d.de)||{n:d.de},d:ciudad(d.a)||{n:d.a}});s.textContent=[new Date(d.fin).toLocaleDateString(Idioma.loc,{day:'numeric',month:'long'}),tx('{x} min',{x:d.min}),d.tarea].filter(Boolean).join(', ');t.append(s);b.className='txt';b.textContent=tx('Borrar');b.setAttribute('aria-label',tx('Borrar {x}',{x:t.firstChild.data}));b.onclick=()=>{diario.splice(i,1);graba('diario',diario);pintaDiario()};li.append(t,b);return li}));hechos()}
let rutasH=[];function hechos(){const v=new Set();rutasH=[];for(const d of diario){const k=[d.de,d.a].sort().join();if(v.has(k)||rutasH.length>40)continue;v.add(k);const a=ciudad(d.de),b=ciudad(d.a);if(a&&b)rutasH.push(arco(a.v,b.v,48))}}
$('verCuaderno').onclick=()=>{pintaDiario();$('cuaderno').showModal()};$('cerrar').onclick=()=>$('cuaderno').close();

/* --- cámara --- */
let cam=null,desde=null,tIni=0,tDur=0,orb={z:1};const orbS={z:1};
function funde(d){desde=cam&&{...cam};tIni=reloj2();tDur=d}
function ira(f,d){fase=f;document.body.dataset.fase=f;orb={z:1};libre=null;zV=1;mira=null;ponVista();if(f!=='vuelo'){ponVentana(false);asoma()}else(window.requestIdleCallback||setTimeout)(Ventanilla.pide);if(f==='vuelo'){pintaPausa();latido();quieto()}else document.body.classList.remove('quieto');if(d)funde(d)}
/* posición, rumbo y altura (0 en tierra, 1 en crucero) del avión en este instante */
function lugar(){const enS=fase==='salida',t=enS?0:fase==='llegada'?vu.dur:pasado(),r=vu.dur-t,p=enS?0:avance(t/vu.dur),n=V.slerp(A.v,B.v,p),h=p<.5?B.v:A.v,g=V.norm(V.add(h,n,-V.dot(h,n)));
 return{t,r,p,n,cab:V.rumboDe(n,p<.5?g:V.mul(g,-1)),alt:enS||fase==='llegada'?0:Math.min(tramo(t,.6,9),tramo(r,0,9)),rt:fase==='llegada'?reloj2()-rodaje:Math.max(0,-r)}}
/* de 0 (cerca de la ciudad, al salir y al llegar) a 1 (crucero). Depende solo del tiempo, así que enlaza sin cortes */
const enGlobo=l=>{if(fase!=='vuelo')return 0;const w=Math.min(tramo(l.t,0,8),tramo(l.r,0,9));return calma.matches?+(w>.5):w};
let mira=null,dV=3;
function globoV(l,mv){const k=1-Math.exp(-dtC*(calma.matches?60:3.2)),T=libre||l.n,d=(pref.sigue&&!libre?cl(angR*2.6,.26,1.3)*(mv?1.5:1):mv?6.4:3.6)*zV;
 mira=mira?V.slerp(mira,T,k):T;dV=Math.exp(mez(Math.log(dV),Math.log(d),k));return{T:mira,alto:0,dist:dV,cab:0,inc:1.5707,sx:0,sy:mv?.14:.1}}
/* con la tarjeta o la palanca a la vista, el avión va al centro del hueco que deja libre */
let alza=0,altoT=.4,ladoT=0;
function aparta(dt){const t=fase==='salida'&&(document.querySelector('.cuadrante.lista')||document.querySelector('.tarjeta')),lado=t&&innerHeight<=560;if(t){const k=alza<.02||calma.matches?1:1-Math.exp(-dt*4);altoT+=((lado?.08:1-t.offsetTop/innerHeight)-altoT)*k;ladoT+=((lado?t.offsetLeft/innerWidth-1:0)-ladoT)*k}alza=calma.matches?+!!t:alza+(!!t-alza)*(1-Math.exp(-dt*4))}
function meta(l,T){const mv=innerWidth<=760;let sy=0;
 if(fase==='plan'){const o=ciudad(pref.de),ra=Math.max(alcance(pref.dur),.012);sy=mv?.3:.12;
  return{T:gira||o.v,alto:0,dist:cl(ra*(mv?6.4:3.9)*zoom,.045,mv?6:3.4),cab:0,inc:Math.PI/2-.0001-.45*cl(1-ra*9),sx:0,sy}}
 const ini=l.t<l.r,c={T:l.n,alto:0,dist:(mv?.26:.17)*orbS.z,cab:0,inc:1.5707,sx:ladoT*alza,sy:mez(mv?.2:ini?.08:.3,altoT,alza)},w=enGlobo(l);
 if(w<=0){mira=null;dV=pref.sigue?cl(angR*2.6,.26,1.3)*(mv?1.5:1):mv?6.4:3.6;if(libre){libre=null;ponVista()}return c}
 const g=globoV(l,mv);if(w>=1)return g;
 return{T:V.slerp(c.T,g.T,w),alto:0,dist:Math.exp(mez(Math.log(c.dist),Math.log(g.dist),w)),cab:0,inc:1.5707,sx:c.sx*(1-w),sy:mez(c.sy,g.sy,w)}}
let dtC=.016;
/* amortigua la cámara para que arrastrar, hacer zoom o cambiar los minutos nunca dé saltos */
function sigue(g,dt){const k=1-Math.exp(-dt*(calma.matches?60:7)),a=cam;
 return{T:V.slerp(a.T,g.T,k),alto:0,dist:Math.exp(mez(Math.log(a.dist),Math.log(g.dist),k)),cab:a.cab+vuelta(g.cab-a.cab)*k,inc:mez(a.inc,g.inc,k),sx:mez(a.sx,g.sx,k),sy:mez(a.sy,g.sy,k)}}
function paso(l,T){const g=meta(l,T);let q=tDur?(reloj2()-tIni)/tDur:1;if(!desde||q>=1){desde=null;return cam=cam&&fase==='plan'?sigue(g,dtC):g}q=sua(q);const a=desde,ang=V.ang(a.T,g.T),salto=Math.sin(q*Math.PI)*Math.min(1.1,ang*.9);
 return cam={T:V.slerp(a.T,g.T,sua(q*1.25)),alto:mez(a.alto,g.alto,q),dist:Math.exp(mez(Math.log(a.dist),Math.log(g.dist),q))+salto,cab:a.cab+vuelta(g.cab-a.cab)*q,inc:mez(a.inc,g.inc,q),sx:mez(a.sx,g.sx,q),sy:mez(a.sy,g.sy,q)}}

/* gestos sobre el globo */
const ded=new Map();let mov=0,pin=0;const gl=$('gl');
gl.onpointerdown=e=>{gl.setPointerCapture(e.pointerId);ded.set(e.pointerId,[e.clientX,e.clientY]);mov=0;pin=0};
gl.onpointermove=e=>{const a=ded.get(e.pointerId);if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];mov+=Math.abs(dx)+Math.abs(dy);ded.set(e.pointerId,[e.clientX,e.clientY]);
 if(ded.size>1){const[p,q]=[...ded.values()],d=Math.hypot(p[0]-q[0],p[1]-q[1]);if(pin)acerca(pin/d);pin=d;return}
 if(mov<5)return;if(fase==='plan'){const k=cam.dist/innerHeight*.75,b=gira||ciudad(pref.de).v,n=V.norm(V.add(V.add(b,V.rumbo(b,Math.PI/2),-dx*k),V.rumbo(b,0),dy*k));if(Math.abs(n[2])<.985)gira=n;desde=null}
 else if(vu&&fase==='vuelo'&&enGlobo(lugar())>=1){const k=cam.dist/innerHeight*.75,b=libre||mira||cam.T,n=V.norm(V.add(V.add(b,V.rumbo(b,Math.PI/2),-dx*Math.min(k,.006)),V.rumbo(b,0),dy*Math.min(k,.006)));if(Math.abs(n[2])<.985){if(!libre)zV=cam.dist/(innerWidth<=760?6.4:3.6);libre=n;ponVista()}}};
gl.onpointerup=gl.onpointercancel=e=>{ded.delete(e.pointerId);if(mov<6&&fase==='plan'&&e.type==='pointerup'){let m=30,x=null;for(const k of cand){const p=Globo.proy(k.c.v);if(p){const d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY);if(d<m){m=d;x=k}}}if(x){Audio2.init();elige(x.c.id)}}};
const acerca=f=>{if(fase==='plan')zoom=cl(zoom*f,.25,6);else if(vu&&fase==='vuelo'&&enGlobo(lugar())>=1)zV=cl(zV*f,.12,1.5);else orb.z=cl(orb.z*f,.45,2.6)};
gl.addEventListener('wheel',e=>{e.preventDefault();acerca(Math.exp(cl(e.deltaY,-80,80)*.0016))},{passive:false});

/* rótulos: solo se repintan si algo se ha movido al menos 1/16 de píxel; sin rótulos la capa se oculta */
const rot=$('rot'),cx=rot.getContext('2d'),anchos=new Map();let firmaR='';
document.fonts?.addEventListener?.('loadingdone',()=>{anchos.clear();firmaR=''});
function anchoDe(s,f){const k=f+s;let w=anchos.get(k);if(w===undefined){cx.font=f;anchos.set(k,w=cx.measureText(s).width)}return w}
function rotulos(l){const d=Math.min(devicePixelRatio||1,2),W=innerWidth,H=innerHeight,enVuelo=fase!=='plan',alfa=1,lis=[],av=l&&Globo.proy(l.n);
 {
  // el nombre de una ciudad de paso no se pinta encima del avión
  const tapa=(c,p)=>{const x=cl(av[0],p[0],p[0]+15+anchoDe(c.n,'14px '+Idioma.LETRA)),y=cl(av[1],p[1]-9,p[1]+9);return Math.hypot(x-av[0],y-av[1])<largo*.45};
  const mira=(c,cls)=>{const p=Globo.proy(c.v);if(p&&p[0]>=-20&&p[0]<=W+20&&p[1]>=0&&p[1]<=H)lis.push([c,cls,p[0],p[1],av&&(Math.hypot(p[0]-av[0],p[1]-av[1])<Math.max(8,largo*.45)||cls<2&&tapa(c,p))?1:0])};
  if(enVuelo){mira(B,3);mira(A,2);if(cam.dist<.45)for(const c of CIUDADES)if(c!==A&&c!==B&&V.dot(c.v,cam.T)>.9)mira(c,1)}
  else{mira(destino,3);mira(ciudad(pref.de),2);for(const k of cand)if(k.c!==destino)mira(k.c,1)}}
 let firma=lis.length?W+' '+H+' '+d+' '+alfa.toFixed(3):'';for(const[c,cls,x,y,ba]of lis)firma+=c.id+cls+ba+Math.round(x*16)+','+Math.round(y*16);
 if(firma===firmaR)return;firmaR=firma;rot.style.visibility=lis.length?'':'hidden';if(!lis.length)return;
 if(rot.width!==Math.round(W*d)||rot.height!==Math.round(H*d)){rot.width=Math.round(W*d);rot.height=Math.round(H*d)}cx.setTransform(d,0,0,d,0,0);cx.clearRect(0,0,W,H);
 cx.globalAlpha=alfa;cx.textBaseline='middle';const oc=[],caja=(x,y,w)=>[x-4,y-12,x+w+4,y+12],choca=r=>oc.some(o=>r[0]<o[2]&&r[2]>o[0]&&r[1]<o[3]&&r[3]>o[1]);
 for(const[c,cls,x,y0,ba]of lis){if(ba&&cls<2)continue;const f=cls>1,fu=(f?'600 16px':'14px')+' '+Idioma.LETRA,w=anchoDe(c.n,fu),y=ba?y0+largo/2+14:y0;let lx=ba?x-w/2:x+11;if(lx+w>W-8||(!ba&&av&&x-11-w>8&&av[0]+largo/2>lx&&av[0]-largo/2<lx+w&&Math.abs(av[1]-y)<largo/2+9))lx=x-11-w;let r=caja(lx,y,w);
  if(cls<3&&choca(r)){const l2=lx>x?x-11-w:x+11;if(ba||l2<8||l2+w>W-8||choca(r=caja(l2,y,w))||(av&&av[0]+largo/2>l2&&av[0]-largo/2<l2+w&&Math.abs(av[1]-y)<largo/2+9))continue;lx=l2} // si no cabe a un lado, al otro
  oc.push(r);cx.font=fu;
  // con el avión encima no se pinta el punto y el nombre va debajo; si el avión está al lado, el nombre va al otro
  if(!ba){cx.beginPath();cx.arc(x,y,f?(cam.dist>1.6?3.5:5.5):3,0,TAU);cx.fillStyle=cls===3?'#ffaa00':'#eceef2';cx.fill()}
  cx.fillStyle=cls===3?'#ffb833':'#eceef2';cx.fillText(c.n,lx,y)}
 cx.globalAlpha=1}

function anillo(o,r){const n=120,f=new Float32Array((n+1)*4);for(let i=0;i<=n;i++){const d=V.rumbo(o,i/n*TAU);f.set(V.norm(V.add(V.mul(o,Math.cos(r)),d,Math.sin(r))),i*4);f[i*4+3]=i/n}return f}
/* zona de búsqueda: hasta dónde se llega con los minutos elegidos. Se funde al entrar y salir del plan */
let zonaA=0;

/* --- bucle --- */
let ant=0;
let largo=0; // largo del avión en píxeles en este cuadro
const MAG=[1,.667,0,1];
/* Resolución adaptable. Cada 45 cuadros mira la media sin los peores (un tirón suelto no cuenta):
   si el equipo no llega, baja un escalón; si ni al mínimo mejora, el límite es la pantalla (50 Hz, ahorro de batería) y la devuelve;
   con margen sostenido prueba a subir. */
const crea=()=>({b:new Float32Array(45),n:0,ini:null,sube:null,bien:0,pide:14,veto:0,des:0});let ad=crea();
function ajusta(dt,T){if(dt>.2){ad.n=0;return}ad.b[ad.n++]=dt;if(ad.n<45)return;ad.n=0;let m=0;ad.b.sort();for(let i=0;i<40;i++)m+=ad.b[i]/40;const L=ventana?Ventanilla:Globo,e=L.escala;
 if(ad.sube){const s=ad.sube;ad.sube=null;if(m>.0185){L.escala=s;ad.pide=Math.min(ad.pide*2,240);ad.bien=0;return}}
 if(m>.0185){ad.bien=0;if(T<ad.veto)return;
  // primero se prueba sin desenfoque; si no era la causa, vuelve
  if(!ad.des){ad.des=m;document.body.classList.add('ligero');return}
  if(ad.des>0){if(m>ad.des*.93)document.body.classList.remove('ligero');ad.des=-1}
  if(e>.52){ad.ini??={m,e};L.escala=Math.max(.5,e*.8)}else if(ad.ini){if(m>ad.ini.m*.9){L.escala=ad.ini.e;ad.veto=T+300}ad.ini=null}}
 else{ad.ini=null;if(e<1&&++ad.bien>=ad.pide){ad.bien=0;ad.sube=e;L.escala=Math.min(1,e/.8)}}}
function cuadro(ms){requestAnimationFrame(cuadro);const T=ms/1000;const dt=Math.min(T-ant,.1);
 if(ant&&!reposo)ajusta(T-ant,T);
 // el segundo cambia en el cuadro exacto, sin esperar al siguiente latido
 if(fase==='vuelo'&&!vu.pausa&&Math.ceil(vu.dur-pasado())!==segundo)latido();
 ant=T;pinta(T,dt)}
/* En el plan, con la cámara parada nada cambia en pantalla: basta un cuadro por segundo */
let reposo=false,firmaP=[],tP=0;
function parado(T){const c=cam,f=[destino,cand,rutasH,Globo.escala,innerWidth,innerHeight,devicePixelRatio],d=c.dist*2e-5,n=[c.T[0]/d,c.T[1]/d,c.T[2]/d,Math.log(c.dist)*5e4,c.cab*5e4,c.inc*5e4,c.sx*5e4,c.sy*5e4,Math.log(radio)*5e4,zonaA*2e3];
 const igual=!desde&&T-trazo>.95&&T-tP<1&&T>=tP&&Globo.aparece()%1===0&&firmaP.length&&f.every((x,i)=>x===firmaP[i])&&n.every((x,i)=>Math.abs(x-firmaP[f.length+i])<1);
 if(!igual){firmaP=[...f,...n];tP=T}return igual}
function pinta(T,dt){
 if(ventana){porVentana(dt);return}
 dtC=dt;orbS.z*=(orb.z/orbS.z)**(1-Math.exp(-dt*8));
 aparta(dt);Globo.talla();const vuela=vu&&fase!=='plan',l=vuela?lugar():null,k=paso(l,T);
 Globo.camara(k);const cam_=[];zonaA+=((fase==='plan'?1:0)-zonaA)*(1-Math.exp(-dt*7));
 if(fase==='plan'){const o=ciudad(pref.de);radio+=(alcance(pref.dur)-radio)*(1-Math.exp(-dt*9));
  for(const p of rutasH)cam_.push({pts:p,col:[.80,.83,.87,.38],ancho:1.6});
  for(const c of cand){const s=c.c===destino;if(!s)cam_.push({pts:c.ruta,col:[.82,.85,.88,.5],ancho:1.6});else cam_.push({pts:c.ruta,col:MAG,ancho:4,rango:[-1,sua((T-trazo)/.9)+.0001]})}}
 reposo=fase==='plan'&&parado(T);if(reposo)return;if(fase!=='plan')firmaP=[];
 let av=null;
 if(vuela){
  {cam_.push({pts:ruta,col:[.86,.88,.91,.6],ancho:2,raya:60});cam_.push({pts:ruta,col:MAG,ancho:4.5,rango:[-1,l.p+1e-6]})}
  // espera: el avión traza círculos y al reanudar termina la vuelta
  const vg=.42;if(vu.pausa){velH+=(vg-velH)*(1-Math.exp(-dt*2.5));hold+=dt*velH}else if(hold>0){const r=hold%TAU,v=Math.min(vg*3.5,(TAU-r)*1.7);velH+=(v-velH)*(1-Math.exp(-dt*(v<velH?12:2.5)));hold=calma.matches||TAU-r<.002?0:Math.min(r+dt*Math.max(velH,.004),TAU)}else velH=0;
  const R=2.4;
  const vibra=fase==='salida'&&!calma.matches?gas*gas*.02*Math.sin(T*43):0,s=Globo.escalaAvion(l.n,largo=Globo.largoAvion(l.n))*(1+vibra);
  av={n:l.n,cab:l.cab,s,alt:l.alt,ox:hold?R*(1-Math.cos(hold)):0,oy:hold?R*Math.sin(hold):0,giroRumbo:hold,alab:hold?.35*Math.min(1,velH/vg):0};
  // ondas sobre la ciudad: crecen con los gases, al despegar y al tomar tierra
  const onda=(o,x,f=1)=>{if(x>0&&x<1)cam_.push({din:1,pts:anillo(o,cam.dist*mez(.03,.17,1-(1-x)**3)),col:[1,.667,0,.9*f*(1-x)],ancho:2.5})};
  if(!calma.matches){if(fase==='salida'&&gas>.02)onda(A.v,(T*.9)%1,gas);if(l.t<3)for(const d of[0,.45])onda(A.v,(l.t-d)/2);if(l.rt>0)for(const d of[0,.4,.8])onda(B.v,(l.rt-d)/2.2)}
 }
 Globo.dibuja({zona:zonaA>.004&&{c:ciudad(pref.de).v,r:radio,col:[.03,.034,.042,.12*zonaA]},caminos:cam_,avion:av});
 rotulos(l)}
let velH=0;
/* Con la pestaña oculta el navegador frena setInterval (hasta una vez por minuto si no suena nada); un worker no se frena */
let ultimo=0,marcapasos=null;
function pulso(){const n=Date.now();if(Math.abs(n-ultimo)<200)return;ultimo=n;latido();pausaT()}
setInterval(pulso,250);
function vigila(){if(!document.hidden){marcapasos?.terminate();marcapasos=null;return}if(marcapasos)return;
 try{const u=URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),250)'],{type:'text/javascript'}));marcapasos=new Worker(u);marcapasos.onmessage=pulso;URL.revokeObjectURL(u)}catch{marcapasos=null}}
vigila();
document.addEventListener('visibilitychange',()=>{vigila();if(!document.hidden){pulso();ant=0;ad.n=0;if(fase==='vuelo')despierto()}});

if(!Globo){document.body.insertAdjacentHTML('beforeend','<p class="sin-gl">'+tx('Tu navegador no permite WebGL 2, necesario para dibujar el globo.')+'</p>');throw Error('WebGL2 no disponible')}
plan();hechos();radio=alcance(pref.dur);
if(vu&&vu.ini&&ciudad(vu.de)&&ciudad(vu.a)){prepara();ira('vuelo',0);if(vu.ventana&&vu.dur-pasado()>20)ponVentana(true);if(pasado()>4)hitos={tren:1,av1:1}}else vu=null;
document.fonts?.ready.then(()=>requestAnimationFrame(cuadro));
window.rumbo={pinta,estado:()=>({fase,vu,cam,escala:Globo.escala}),salta:s=>{if(vu?.ini){vu.ini-=s*1000;latido()}}};
}
