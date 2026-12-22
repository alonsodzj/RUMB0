/* Deslizadores y selector con búsqueda. Se carga después de app.js y no necesita cambios en él:
   los <input type=range> y el <select id=origen> siguen siendo la fuente de los datos y emiten input y change como siempre. */
{
const calma=matchMedia('(prefers-reduced-motion:reduce)'),tactil=matchMedia('(pointer:coarse)');
const lim=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const nodo=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
/* avisa cuando el valor se cambia por código, que no emite eventos */
function alCambiar(el,f){const d=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value');
 Object.defineProperty(el,'value',{configurable:true,get(){return d.get.call(this)},set(v){d.set.call(this,v);f()}})}

/* --- deslizador ---
   Mientras se arrastra, el pomo va pegado al dedo aunque el valor avance a saltos.
   Los cambios bruscos (tocar el carril, soltar, atajos, teclado) dejan un desfase que un muelle amortigua. */
function deslizador(inp,{curva=1,porcentaje=false}={}){
 if(inp.closest('.desl'))return;
 const min=+inp.min||0,max=inp.max===''?100:+inp.max,paso=+inp.step||1;
 const caja=nodo('span','desl','<i class="d-via" aria-hidden="true"><i class="d-lleno"><i class="d-pomo"></i></i></i>'),via=caja.firstChild,lleno=via.firstChild;
 inp.before(caja);caja.prepend(inp);
 const num=porcentaje?nodo('span','d-num'):null;if(num){num.setAttribute('aria-hidden','true');caja.after(num)}
 const pos=v=>lim((v-min)/(max-min))**curva,val=p=>+(min+Math.round(lim(p)**(1/curva)*(max-min)/paso)*paso).toFixed(4);
 let meta=pos(+inp.value),des=0,vel=0,fuera=0,velF=0,agarre=null,cuadro=0,ant=0;
 function dibuja(){lleno.style.setProperty('--v',lim(meta+des).toFixed(5));
  via.style.transformOrigin=fuera<0?'100% 50%':'0 50%';via.style.transform=Math.abs(fuera)>1e-4?`scaleX(${1+Math.abs(fuera)})`:''}
 /* muelle con amortiguación crítica, exacto para cualquier dt */
 const muelle=(x,v,w,t)=>{const e=Math.exp(-w*t),c=v+w*x;return[(x+c*t)*e,(v-w*c*t)*e]};
 function anima(ms){const t=lim((ms-ant)/1000,0,.05);ant=ms;[des,vel]=muelle(des,vel,24,t);if(!agarre)[fuera,velF]=muelle(fuera,velF,20,t);
  if(Math.abs(des)<2e-4&&Math.abs(vel)<.01)des=vel=0;if(Math.abs(fuera)<2e-4&&Math.abs(velF)<.01)fuera=velF=0;
  dibuja();cuadro=des||(!agarre&&fuera)?requestAnimationFrame(anima):0}
 function mueve(){if(calma.matches){des=vel=0;if(!agarre)fuera=velF=0}if(!cuadro){ant=performance.now();cuadro=requestAnimationFrame(anima)}}
 function salta(p){des+=meta-p;meta=p;mueve()}
 function rotula(){if(!num)return;const s=Idioma.pct(Math.round((+inp.value-min)/(max-min)*100)/100);num.textContent=s;inp.setAttribute('aria-valuetext',s)}
 function sincroniza(){rotula();if(agarre)return;const p=pos(+inp.value);if(p!==meta)salta(p)}
 function fija(p){const v=val(p);if(v===+inp.value)return;inp.value=v;agarre.cambio=true;inp.dispatchEvent(new Event('input',{bubbles:true}))}
 caja.addEventListener('pointerdown',e=>{if(e.button||agarre||inp.disabled)return;const r=caja.getBoundingClientRect(),d=via.offsetHeight,ancho=r.width-d,x=(e.clientX-r.left-d/2)/ancho;
  const cerca=Math.abs(x-meta-des)*ancho<d*.55;agarre={id:e.pointerId,x0:r.left+d/2,ancho,resto:cerca?x-meta-des:0,x:e.clientX,y:e.clientY,firme:e.pointerType==='mouse',cambio:false};
  if(agarre.firme)e.preventDefault();
  try{caja.setPointerCapture(e.pointerId)}catch{}caja.classList.add('asido');inp.focus({preventScroll:true,focusVisible:false});
  if(agarre.firme)lleva(e)});
 function lleva(e){const p=(e.clientX-agarre.x0)/agarre.ancho-agarre.resto,q=lim(p),ex=p-q;
  if(!agarre.en){agarre.en=true;salta(q)}else meta=q;
  fuera=calma.matches?0:Math.sign(ex)*.035*(1-Math.exp(-Math.abs(ex)*5));velF=0;fija(q);if(!cuadro)mueve()}
 caja.addEventListener('pointermove',e=>{if(!agarre||e.pointerId!==agarre.id)return;
  // con el dedo se espera a saber si va en horizontal, para no robar el desplazamiento vertical
  if(!agarre.firme){const dx=Math.abs(e.clientX-agarre.x);if(dx<4)return;agarre.firme=true}lleva(e)});
 function suelta(e){if(!agarre||e.pointerId!==agarre.id)return;if(e.type==='pointerup'&&!agarre.firme)lleva(e);
  const c=agarre.cambio;agarre=null;caja.classList.remove('asido');salta(pos(+inp.value));if(c)inp.dispatchEvent(new Event('change',{bubbles:true}))}
 for(const t of['pointerup','pointercancel','lostpointercapture'])caja.addEventListener(t,suelta);
 inp.addEventListener('input',sincroniza);
 // con pasos muy finos, las flechas avanzan de 5 en 5 %
 if(paso/(max-min)<.02&&porcentaje)inp.addEventListener('keydown',e=>{const s={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1}[e.key];if(!s)return;e.preventDefault();
  const v=+lim(+inp.value+s*(max-min)*.05,min,max).toFixed(4);if(v===+inp.value)return;inp.value=v;for(const t of['input','change'])inp.dispatchEvent(new Event(t,{bubbles:true}))});
 alCambiar(inp,sincroniza);rotula();dibuja()}

/* --- selector con búsqueda dentro de una hoja que abre y cierra app.js --- */
/* sin tildes ni mayúsculas; hiragana como katakana, y el coreano por letras, para encontrar mientras aún se está escribiendo la sílaba */
const llano=s=>s.normalize('NFKD').replace(/[\u0300-\u036f'’]/g,'').replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+96)).toLowerCase().trim();
function selector(sel,hoja,{busca=Idioma.t('Buscar ciudad'),nada=Idioma.t('Ninguna ciudad coincide')}={}){
 const chapa=document.querySelector(`[aria-controls="${hoja.id}"]`);if(!chapa||hoja.classList.contains('selector'))return;
 const id=sel.id+'-op',titulo=chapa.querySelector('small')?.textContent||busca;
 hoja.classList.add('selector');hoja.setAttribute('role','dialog');hoja.setAttribute('aria-label',titulo);chapa.setAttribute('aria-haspopup','dialog');
 hoja.innerHTML='<label class="s-busca"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg><input type="text" role="combobox" aria-expanded="true" aria-autocomplete="list" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><div class="s-lista" role="listbox"></div><p class="s-nada" role="status" hidden></p>';
 const inp=hoja.querySelector('input'),lista=hoja.querySelector('.s-lista'),vacio=hoja.querySelector('.s-nada'),luz=nodo('i','s-luz');
 lista.id=sel.id+'-lista';lista.tabIndex=-1;lista.setAttribute('aria-label',titulo);inp.setAttribute('aria-controls',lista.id);inp.setAttribute('aria-label',busca);inp.placeholder=busca;vacio.textContent=nada;
 let filas=[],vis=[],act=-1,abierta=false;
 const estaAbierta=()=>chapa.getAttribute('aria-expanded')==='true';
 function carga(){filas=[...sel.options].map((o,i)=>{const m=/^(.*) \(([A-Z]{3})\)$/.exec(o.text),n=m?m[1]:o.text,c=m?m[2]:'',el=nodo('div','s-op','<span></span><small></small>');
  el.id=id+i;el.setAttribute('role','option');el.firstChild.textContent=n;el.lastChild.textContent=c;return{el,v:o.value,n:llano(n),c:llano(c),a:(o.dataset.alias||'').split('|').map(llano).filter(Boolean)}})}
 /* primero lo que empieza igual, luego por palabra o código, luego lo que lo contiene */
 function filtra(escribiendo){const q=llano(inp.value),nota=f=>!q?0:f.n.startsWith(q)?0:f.c===q?0:f.n.includes(' '+q)?1:f.c.startsWith(q)?2:q.length>1&&f.n.includes(q)?3:f.a.some(a=>a.startsWith(q)||a.includes(' '+q)||a.replace(/ /g,'')===q.replace(/ /g,''))?4:9;
  const antes=vis;vis=filas.map((f,i)=>({f,i,k:nota(f)})).filter(x=>x.k<9).sort((a,b)=>a.k-b.k||a.i-b.i).map(x=>x.f);if(escribiendo&&!vis.length){vis=antes;return}
  for(const f of filas)f.el.setAttribute('aria-selected',f.v===sel.value);
  lista.replaceChildren(luz,...vis.map(f=>f.el));vacio.hidden=!!vis.length;lista.hidden=!vis.length;
  const s=q?0:vis.findIndex(f=>f.v===sel.value);act=-1;activa(Math.max(s,0),true);lista.scrollTop=q||s<0?0:vis[s].el.offsetTop-(lista.clientHeight-44)/2}
 function activa(i,ya,rueda){vis[act]?.el.classList.remove('activa');act=vis.length?lim(i,0,vis.length-1):-1;const f=vis[act];if(!f){inp.removeAttribute('aria-activedescendant');return}
  f.el.classList.add('activa');inp.setAttribute('aria-activedescendant',f.el.id);luz.classList.toggle('ya',!!ya);luz.style.transform=`translateY(${f.el.offsetTop}px)`;
  if(rueda){const y=f.el.offsetTop,a=lista.scrollTop,h=lista.clientHeight,t=y-52<a?y-52:y+96>a+h?y+96-h:a;if(t!==a)lista.scrollTo({top:t,behavior:rueda==='suave'&&!calma.matches?'smooth':'instant'})}}
 function cierra(foco){if(estaAbierta())chapa.click();if(foco)chapa.focus({preventScroll:true})}
 function elige(f){if(!f)return;if(f.v!==sel.value){sel.value=f.v;for(const t of['input','change'])sel.dispatchEvent(new Event(t,{bubbles:true}))}
  for(const x of filas)x.el.setAttribute('aria-selected',x===f);cierra(true)}
 // la hoja sigue oculta en el primer cuadro de su transición y aún no admite foco
 const enfoca=n=>{if(!abierta||document.activeElement===inp)return;inp.focus({preventScroll:true});if(n)requestAnimationFrame(()=>enfoca(n-1))};
 new MutationObserver(()=>{const s=estaAbierta();if(s===abierta)return;abierta=s;if(!s)return;
  inp.value='';inp.inputMode=tactil.matches?'none':'text';carga();filtra();enfoca(8)}).observe(chapa,{attributes:true,attributeFilter:['aria-expanded']});
 // en táctil el teclado solo sale al tocar el buscador
 inp.addEventListener('click',()=>{if(inp.inputMode==='none'){inp.inputMode='text';inp.blur();inp.focus({preventScroll:true})}});
 inp.addEventListener('input',e=>{e.stopPropagation();filtra(e.isComposing)});inp.addEventListener('compositionend',()=>filtra());inp.addEventListener('change',e=>e.stopPropagation());
 inp.addEventListener('keydown',e=>{const pag=Math.max(1,Math.floor(lista.clientHeight/44)-1),d={ArrowDown:1,ArrowUp:-1,PageDown:pag,PageUp:-pag}[e.key];
  if(e.isComposing||e.keyCode===229){e.stopPropagation();return} // las teclas son del teclado chino, japonés o coreano
  if(e.key!=='Tab')e.stopPropagation(); // app.js usa Enter y Escape para otras cosas dentro de las hojas
  if(d){e.preventDefault();activa(act+d,e.repeat,e.repeat?'ya':'suave')}
  else if(e.key==='Enter'){e.preventDefault();elige(vis[act])}
  else if(e.key==='Escape'){e.preventDefault();if(inp.value){inp.value='';filtra()}else cierra(true)}
  else if(e.key==='Tab')cierra(true)});
 lista.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!(e.movementX||e.movementY))return;const i=vis.findIndex(f=>f.el.contains(e.target));if(i>=0&&i!==act)activa(i)});
 lista.addEventListener('mousedown',e=>e.preventDefault());
 lista.addEventListener('click',e=>{const i=vis.findIndex(f=>f.el.contains(e.target));if(i>=0){activa(i);elige(vis[i])}});
 chapa.addEventListener('keydown',e=>{if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!estaAbierta()){e.preventDefault();chapa.click()}});
 /* el teclado del móvil tapa la parte baja: la hoja sube lo justo y la lista se ajusta al hueco */
 const vv=window.visualViewport;let pie=null;function hueco(){const tapa=innerHeight-vv.height-vv.offsetTop;if(!estaAbierta()||tapa<80){pie=null;hoja.style.removeProperty('--sube');hoja.style.removeProperty('--cabe');return}
  if(pie===null)pie=innerHeight-hoja.getBoundingClientRect().bottom;hoja.style.setProperty('--sube',Math.min(0,pie-tapa-10)+'px');hoja.style.setProperty('--cabe',Math.max(96,vv.height-110)+'px')}
 vv?.addEventListener('resize',hueco);vv?.addEventListener('scroll',hueco);
 carga()}

function inicia(){for(const i of document.querySelectorAll('input[type=range]'))deslizador(i,i.id==='dur'?{curva:.55}:{porcentaje:!!i.closest('#mezcla')});
 const s=document.getElementById('origen'),h=document.getElementById('hOrigen');if(s&&h)selector(s,h)}
window.Controles={deslizador,selector};
inicia();
}
