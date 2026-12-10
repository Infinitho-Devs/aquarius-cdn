/* ---- bloque 1 ---- */
(function(){
function esVisible(el){
return !!(el&&(el.offsetWidth||el.offsetHeight||(el.getClientRects&&el.getClientRects().length)));
}
function pacoLineupVisibilidad(){
try{
var enlaces=document.querySelectorAll(".js-lineup-link");
if(!enlaces.length)return;
var hayLineup=esVisible(document.getElementById("pmf-lineup"));
for(var i=0;i<enlaces.length;i++){enlaces[i].style.display=hayLineup?"":"none";}
}catch(e){}
/* GUIA: los enlaces HORARIOS / NO PERMITIDO solo se ven donde la guia esta en la pagina */
try{
var guia=document.querySelectorAll(".js-guia-link");
var hayGuia=esVisible(document.getElementById("guia"));
for(var j=0;j<guia.length;j++){guia[j].style.display=hayGuia?"":"none";}
}catch(e){}
}
function pacoLineupInit(){
pacoLineupVisibilidad();
setTimeout(pacoLineupVisibilidad,600);
setTimeout(pacoLineupVisibilidad,1500);
}
if(document.readyState==="loading"){
document.addEventListener("DOMContentLoaded",pacoLineupInit);
}else{
pacoLineupInit();
}
})();

/* ---- bloque 2 ---- */
(function(){
function ajustarEspacioHeader(){
try{
var header=document.getElementById('menu__paco');
var wrapper=document.querySelector('.paco-landing-wrapper');
if(!header||!wrapper)return;
var posicion=getComputedStyle(header).position;
if(posicion==='absolute'||posicion==='fixed'){
wrapper.style.marginTop=header.offsetHeight+'px';
}else{
wrapper.style.marginTop='';
}
}catch(e){}
}
function ajustarFondoHeader(){
try{
var header=document.getElementById('menu__paco');
if(!header)return;
var esMovil=window.innerWidth<=760;
header.style.setProperty('background-position',esMovil?'left center':'center','important');
}catch(e){}
}
ajustarEspacioHeader();
ajustarFondoHeader();
window.addEventListener('load',function(){ajustarEspacioHeader();ajustarFondoHeader();});
window.addEventListener('resize',function(){ajustarEspacioHeader();ajustarFondoHeader();});
})();

/* ---- bloque 3 ---- */
(function () {
  var el = document.querySelector('.fpx-scotia');
  if (!el) return;
  var USAR_HORARIO = true;
  if (!USAR_HORARIO) { el.classList.add('is-on'); return; }
  var INICIO = Date.UTC(2026, 8, 28, 4, 0);
  var FIN    = Date.UTC(2026, 9, 1, 4, 0);
  var FUENTES = [
    'https://www.cloudflare.com/cdn-cgi/trace',
    'https://1.1.1.1/cdn-cgi/trace'
  ];
  var base = null, t0 = 0;

  function ahora() {
    return base === null ? Date.now() : base + (performance.now() - t0);
  }

  function actualizar() {
    var t = ahora();
    el.classList.toggle('is-on', t >= INICIO && t < FIN);
    var falta = t < INICIO ? INICIO - t : (t < FIN ? FIN - t : 0);
    if (falta > 0) setTimeout(actualizar, Math.min(falta + 500, 2147483647));
  }

  function pedir(i) {
    if (i >= FUENTES.length) { actualizar(); return; }
    var envio = performance.now();
    fetch(FUENTES[i], { cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var m = txt.match(/^ts=([\d.]+)/m);
        if (!m) throw new Error('sin ts');
        t0 = performance.now();
        base = parseFloat(m[1]) * 1000 + (t0 - envio) / 2;
        actualizar();
      })
      .catch(function () { pedir(i + 1); });
  }

  pedir(0);
})();

/* ---- bloque 4 ---- */
(function(){
'use strict';
var CORREO='visaclub@sdconcerts.com';
var ASUNTO='Reserva Mesa Visa Infinite Club - Festival Presidente 2026';
var CUERPO=['Hola, me interesa reservar una Mesa Visa Infinite Club para el Festival Presidente 2026.','','Nombre:','Apellido:','Número de teléfono:',''].join('\r\n');
var HREF='mailto:'+CORREO+'?subject='+encodeURIComponent(ASUNTO)+'&body='+encodeURIComponent(CUERPO);
var bloque=document.getElementById('mvMesas');
var zona=document.querySelector('.mh-zona--mesas');
var caja=document.getElementById('mhCaja');
var toast=null,toastT=0;

function avisar(html){
if(!toast){
toast=document.createElement('div');
toast.className='mv-toast';
toast.setAttribute('role','status');
toast.setAttribute('aria-live','polite');
document.body.appendChild(toast);
}
toast.innerHTML=html;
void toast.offsetWidth;
toast.classList.add('mv-visible');
clearTimeout(toastT);
toastT=setTimeout(function(){toast.classList.remove('mv-visible');},5600);
}
function copiarViejo(txt){
try{
var ta=document.createElement('textarea');
ta.value=txt;
ta.setAttribute('readonly','');
ta.style.cssText='position:fixed;left:-9999px;top:0;opacity:0';
document.body.appendChild(ta);
ta.select();
ta.setSelectionRange(0,txt.length);
var ok=document.execCommand('copy');
document.body.removeChild(ta);
return ok;
}catch(e){return false;}
}
function copiar(txt,alTerminar){
try{
if(navigator.clipboard&&navigator.clipboard.writeText&&window.isSecureContext){
navigator.clipboard.writeText(txt).then(function(){alTerminar(true);},function(){alTerminar(copiarViejo(txt));});
return;
}
}catch(e){}
alTerminar(copiarViejo(txt));
}
function irA(el){
if(!el)return;
try{el.scrollIntoView({behavior:'smooth',block:'center'});}catch(e){el.scrollIntoView();}
}

var enlaces=document.querySelectorAll('.mv-mailto');
for(var i=0;i<enlaces.length;i++){
enlaces[i].setAttribute('href',HREF);
enlaces[i].addEventListener('click',function(){
copiar(CORREO,function(ok){
avisar(ok
?'Abriendo tu correo… Si no se abre, escríbenos a <b>'+CORREO+'</b> (ya quedó copiado).'
:'Si no se abre tu correo, escríbenos a <b>'+CORREO+'</b>.');
});
});
}

var btnCopiar=document.getElementById('mvCopiar');
if(btnCopiar){
btnCopiar.addEventListener('click',function(){
copiar(CORREO,function(ok){
if(ok){
btnCopiar.textContent='¡Copiado!';
btnCopiar.classList.add('mv-ok');
setTimeout(function(){btnCopiar.textContent='Copiar';btnCopiar.classList.remove('mv-ok');},2200);
avisar('Correo copiado: <b>'+CORREO+'</b>');
}else{
avisar('Escríbenos a <b>'+CORREO+'</b>');
}
});
});
}

function destacarBloque(){
if(!bloque)return;
irA(bloque);
bloque.classList.remove('mv-destello');
void bloque.offsetWidth;
bloque.classList.add('mv-destello');
}
if(zona){
zona.addEventListener('click',function(ev){if(ev.isTrusted)destacarBloque();});
zona.addEventListener('keydown',function(ev){
if(ev.key==='Enter'||ev.key===' '||ev.key==='Spacebar')destacarBloque();
});
}

var verMapa=document.getElementById('mvVerMapa');
if(verMapa&&caja&&zona){
verMapa.addEventListener('click',function(ev){
ev.preventDefault();
irA(caja);
setTimeout(function(){
if(!zona.classList.contains('mh-fijada')){
zona.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
}
},0);
});
}
})();

/* ---- bloque 5 ---- */
/* VISOR del horario: "Ver en grande" y la imagen abren el horario encima de la pagina
   (los enlaces conservan su href por si este script no carga). Toque = acercar/alejar;
   flechas o teclado = otro dia; X, Esc, tocar fuera o "atras" del navegador = cerrar. */
(function(){
  'use strict';
  var figs=document.querySelectorAll('#guia .gu-dia');
  if(!figs.length)return;
  var dias=[];
  for(var i=0;i<figs.length;i++){
    var cont=figs[i].querySelector('.gu-dia__img'), img=cont&&cont.querySelector('img');
    if(!img)continue;
    var nom=figs[i].querySelector('.gu-dia__nombre');
    dias.push({src:cont.getAttribute('href')||img.currentSrc||img.src,alt:img.getAttribute('alt')||'',titulo:nom?nom.textContent:'Horario',w:img.getAttribute('width')});
    (function(n,f){
      var disparadores=f.querySelectorAll('.gu-dia__img, .gu-dia__ampliar');
      for(var k=0;k<disparadores.length;k++){
        disparadores[k].addEventListener('click',function(e){
          if(e.ctrlKey||e.metaKey||e.shiftKey||e.button===1)return; /* abrir en pestana a proposito: se respeta */
          e.preventDefault();abrir(n,this);
        });
      }
    })(dias.length-1,figs[i]);
  }
  if(!dias.length)return;

  var ico={x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" focusable="false" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
           izq:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
           der:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
  var v=document.createElement('div');
  v.className='gu-visor';v.hidden=true;
  v.setAttribute('role','dialog');v.setAttribute('aria-modal','true');v.setAttribute('aria-label','Horario del festival');
  v.innerHTML='<div class="gu-visor__barra"><p class="gu-visor__titulo"><span class="gu-visor__nombre"></span><span class="gu-visor__cuenta"></span></p>'+
    '<button type="button" class="gu-visor__btn gu-visor__cerrar" aria-label="Cerrar">'+ico.x+'</button></div>'+
    '<div class="gu-visor__cuerpo"><div class="gu-visor__lienzo"><img class="gu-visor__img" alt=""></div>'+
    (dias.length>1?'<button type="button" class="gu-visor__btn gu-visor__nav gu-visor__nav--prev" aria-label="Día anterior">'+ico.izq+'</button>'+
    '<button type="button" class="gu-visor__btn gu-visor__nav gu-visor__nav--next" aria-label="Día siguiente">'+ico.der+'</button>':'')+
    '</div><p class="gu-visor__pista">Toca la imagen para acercar o alejar</p>';
  document.body.appendChild(v);
  var lienzo=v.querySelector('.gu-visor__lienzo'), foto=v.querySelector('.gu-visor__img'),
      nombre=v.querySelector('.gu-visor__nombre'), cuenta=v.querySelector('.gu-visor__cuenta'),
      btnCerrar=v.querySelector('.gu-visor__cerrar');
  var actual=0, abierto=false, conHistorial=false, volverA=null;

  function mostrar(n){
    actual=(n+dias.length)%dias.length;
    var d=dias[actual];
    v.classList.remove('is-zoom');
    foto.src=d.src;foto.alt=d.alt;
    nombre.textContent=d.titulo;
    cuenta.textContent=dias.length>1?(actual+1)+' / '+dias.length:'';
    lienzo.scrollTop=0;lienzo.scrollLeft=0;
    var otro=dias[(actual+1)%dias.length];if(otro!==d){var pre=new Image();pre.src=otro.src;}
  }
  function abrir(n,desde){
    volverA=desde||null;
    mostrar(n);
    v.hidden=false;
    document.documentElement.classList.add('gu-visor-abierto');
    requestAnimationFrame(function(){v.classList.add('is-abierto');});
    abierto=true;
    try{history.pushState({guVisor:1},'');conHistorial=true;}catch(e){conHistorial=false;}
    btnCerrar.focus();
  }
  function cerrar(desdeHistorial){
    if(!abierto)return;
    abierto=false;
    v.classList.remove('is-abierto','is-zoom');
    v.hidden=true;
    document.documentElement.classList.remove('gu-visor-abierto');
    if(conHistorial&&!desdeHistorial){conHistorial=false;try{history.back();}catch(e){}}
    conHistorial=false;
    if(volverA&&volverA.focus){try{volverA.focus({preventScroll:true});}catch(e){volverA.focus();}}
  }
  function zoom(e){
    var r=foto.getBoundingClientRect();
    if(v.classList.contains('is-zoom')){v.classList.remove('is-zoom');return;}
    var px=(e.clientX-r.left)/r.width, py=(e.clientY-r.top)/r.height;
    var ancho=Math.max(foto.naturalWidth||parseInt(dias[actual].w,10)||1200, foto.offsetWidth*1.6); /* tamano real: nitido */
    v.style.setProperty('--gu-zoom-w',Math.round(ancho)+'px');
    v.classList.add('is-zoom');
    lienzo.scrollLeft=Math.max(0,px*foto.offsetWidth-lienzo.clientWidth/2);
    lienzo.scrollTop=Math.max(0,py*foto.offsetHeight-lienzo.clientHeight/2);
  }

  foto.addEventListener('click',function(e){e.stopPropagation();zoom(e);});
  btnCerrar.addEventListener('click',function(){cerrar(false);});
  lienzo.addEventListener('click',function(e){if(e.target===lienzo)cerrar(false);});
  v.querySelector('.gu-visor__barra').addEventListener('click',function(e){if(e.target===this)cerrar(false);});
  var prev=v.querySelector('.gu-visor__nav--prev'), next=v.querySelector('.gu-visor__nav--next');
  if(prev)prev.addEventListener('click',function(){mostrar(actual-1);});
  if(next)next.addEventListener('click',function(){mostrar(actual+1);});
  document.addEventListener('keydown',function(e){
    if(!abierto)return;
    if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();cerrar(false);}
    else if(e.key==='ArrowLeft'&&dias.length>1){e.preventDefault();mostrar(actual-1);}
    else if(e.key==='ArrowRight'&&dias.length>1){e.preventDefault();mostrar(actual+1);}
    else if(e.key==='Tab'){ /* el foco no se sale del visor */
      var f=v.querySelectorAll('button'), pri=f[0], ult=f[f.length-1];
      if(e.shiftKey&&document.activeElement===pri){e.preventDefault();ult.focus();}
      else if(!e.shiftKey&&document.activeElement===ult){e.preventDefault();pri.focus();}
    }
  });
  window.addEventListener('popstate',function(){if(abierto)cerrar(true);});
})();

/* ---- bloque 6 ---- */
(function(){
var g=document.querySelector('#patrocinadores .pmf-sponsors__grid');
if(!g||g.querySelector('.pmf-sponsors__track'))return;
var t=document.createElement('div');
t.className='pmf-sponsors__track';
var cards=Array.prototype.slice.call(g.children);
cards.forEach(function(c){t.appendChild(c);});
cards.forEach(function(c){var k=c.cloneNode(true);k.className+=' pmf-sponsors__card--clon';k.setAttribute('aria-hidden','true');t.appendChild(k);});
g.appendChild(t);
})();

/* ---- bloque 7 ---- */
(function(){
var overlay=document.getElementById('paco-docpopup-overlay');
if(!overlay)return;
var card=overlay.querySelector('.paco-docpopup-card');
var loading=card.querySelector('.paco-docpopup-loading');
var errBox=card.querySelector('.paco-docpopup-error');
var errLink=errBox.querySelector('a');
var iframe=card.querySelector('.paco-docpopup-iframe');
var closeBtn=card.querySelector('.paco-docpopup-close');
var cache={};

var CDN_A='https://cdn.jsdelivr.net/gh/Infinitho-Devs/aquarius-cdn@main';
var CDN_B='https://tuboleta.wocsoft.workers.dev';
var DOC_TIMEOUT=8000;
function candidatos(url){
var lista=[url];
if(url.indexOf(CDN_A)===0)lista.push(CDN_B+url.slice(CDN_A.length));
return lista;
}
function traer(url){
var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
var t=ctrl?setTimeout(function(){ctrl.abort();},DOC_TIMEOUT):0;
var opc={mode:'cors'};
if(ctrl)opc.signal=ctrl.signal;
return fetch(url,opc).then(function(res){
if(t)clearTimeout(t);
if(!res.ok)throw new Error('http '+res.status);
return res.text();
},function(err){
if(t)clearTimeout(t);
throw err;
});
}
function traerConRespaldo(lista,i,alCambiar){
return traer(lista[i]).catch(function(err){
if(i+1>=lista.length)throw err;
if(alCambiar)alCambiar(lista[i+1]);
return traerConRespaldo(lista,i+1,alCambiar);
});
}
function forzarRepintado(){
overlay.style.display='none';
void overlay.offsetHeight;
overlay.style.display='';
}
function cerrar(){
overlay.classList.remove('paco-abierto');
overlay.setAttribute('aria-hidden','true');
document.body.style.overflow='';
iframe.style.display='none';
iframe.removeAttribute('srcdoc');
}
function abrir(url){
try{if(overlay.parentNode!==document.body){document.body.appendChild(overlay);}}catch(e){}
overlay.classList.add('paco-abierto');
overlay.setAttribute('aria-hidden','false');
document.body.style.overflow='hidden';
if(window.innerWidth<=760){
forzarRepintado();
setTimeout(forzarRepintado,60);
}
errBox.style.display='none';
iframe.style.display='none';
loading.style.display='flex';
errLink.href=url;
if(cache[url]){
iframe.srcdoc=cache[url];
iframe.style.display='block';
loading.style.display='none';
return false;
}
traerConRespaldo(candidatos(url),0,function(siguiente){errLink.href=siguiente;}).then(function(html){
cache[url]=html;
iframe.srcdoc=html;
iframe.style.display='block';
loading.style.display='none';
}).catch(function(){
loading.style.display='none';
errBox.style.display='flex';
});
return false;
}
iframe.addEventListener('load',function(){
try{
var doc=iframe.contentDocument;
if(!doc)return;
doc.addEventListener('click',function(e){
var a=e.target&&e.target.closest?e.target.closest('a'):null;
if(!a)return;
var href=a.getAttribute('href')||'';
if(href.charAt(0)!=='#')return;
e.preventDefault();
var id=href.slice(1);
var dest=id?doc.getElementById(id):null;
if(dest&&dest.scrollIntoView){dest.scrollIntoView({behavior:'smooth',block:'start'});}
else if(doc.defaultView){doc.defaultView.scrollTo({top:0,behavior:'smooth'});}
});
}catch(err){}
});
closeBtn.addEventListener('click',cerrar);
overlay.addEventListener('click',function(e){if(e.target===overlay)cerrar();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&overlay.classList.contains('paco-abierto'))cerrar();});
window.addEventListener('resize',function(){if(overlay.classList.contains('paco-abierto'))forzarRepintado();});
window.pacoAbrirDocPopup=abrir;
})();

/* ---- bloque 8 ---- */
(function () {
  'use strict';

  var caja = document.getElementById('mhCaja');
  if (!caja) return;

  
  
  
  
  var chip = document.getElementById('mhChip');
  if (!chip) {
    chip = document.createElement('span');
    chip.className = 'mh-chip';
    chip.id = 'mhChip';
    caja.appendChild(chip);
  }

  var zonas = Array.prototype.slice.call(caja.querySelectorAll('.mh-zona'));
  if (!zonas.length) return;

  var VB_W = 1218, VB_H = 989;          
  var fijada = null;

  var hayRaton = window.matchMedia &&
                 window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  
  function colocarChip(zona) {
    var cx = parseFloat(zona.getAttribute('data-cx'));
    var cy = parseFloat(zona.getAttribute('data-cy'));

    chip.innerHTML = '<b>' + zona.getAttribute('data-nombre') + '</b> · ' +
                     zona.getAttribute('data-dia');

    
    
    var ancho = caja.clientWidth || 1;
    var margen = (chip.offsetWidth / 2 + 4) / ancho * 100;
    var pctX = cx / VB_W * 100;
    pctX = Math.min(100 - margen, Math.max(margen, pctX));

    chip.style.left = pctX + '%';
    chip.style.top = (cy / VB_H * 100) + '%';

    
    var arriba = (cy / VB_H) < 0.30;
    chip.style.transform = 'translate(-50%, ' + (arriba ? '38%' : '-138%') + ') scale(1)';
    chip.classList.add('mh-visible');
  }

  function ocultarChip() {
    chip.classList.remove('mh-visible');
    chip.style.transform = chip.style.transform.replace('scale(1)', 'scale(.86)');
  }

  
  function previsualizar(zona) {
    if (fijada) return;                 
    caja.classList.add('mh-activa');
    colocarChip(zona);
  }

  function quitarPrevia() {
    if (fijada) return;
    caja.classList.remove('mh-activa');
    ocultarChip();
  }

  function fijar(zona) {
    if (fijada) fijada.classList.remove('mh-fijada');
    fijada = zona;
    zona.classList.add('mh-fijada');
    caja.classList.add('mh-activa');
    colocarChip(zona);
  }

  function soltar() {
    if (fijada) fijada.classList.remove('mh-fijada');
    fijada = null;
    caja.classList.remove('mh-activa');
    ocultarChip();
  }

  
  zonas.forEach(function (zona) {
    if (hayRaton) {
      zona.addEventListener('mouseenter', function () { previsualizar(zona); });
      zona.addEventListener('mouseleave', quitarPrevia);
    }

    zona.addEventListener('click', function (ev) {
      ev.preventDefault();
      ev.stopPropagation();             
      if (fijada === zona) { soltar(); return; }
      fijar(zona);
    });

    zona.addEventListener('focus', function () { previsualizar(zona); });
    zona.addEventListener('blur', quitarPrevia);

    zona.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') {
        ev.preventDefault();
        if (fijada === zona) { soltar(); } else { fijar(zona); }
      }
    });
  });

  
  caja.addEventListener('click', soltar);
  document.addEventListener('click', function (ev) {
    if (fijada && !caja.contains(ev.target)) soltar();
  });

  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && fijada) soltar();
  });

  
  
  window.addEventListener('resize', function () {
    if (fijada) colocarChip(fijada);
  });
})();
