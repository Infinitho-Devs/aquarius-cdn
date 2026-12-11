(function () {
  'use strict';
  var C = window.FD_CONFIG || {};
  if (!C.activo) return;
  var root = document.documentElement;

  function log() { try { if (window.FD_DEBUG) console.log.apply(console, ['[FD]'].concat([].slice.call(arguments))); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function limpio(v) { return String(v == null ? '' : v).replace(/[^0-9A-Za-z_]+/g, ''); }   /* ShoWare solo acepta letras, numeros y _ */

  /* ---------- 1. Horario (hora RD = UTC-4). Solo decide si se ENSENA: el codigo lo valida ShoWare ---------- */
  function horaRD(s) {
    var m = String(s || '').match(/(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{1,2}):(\d{2}))?/);
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0) + 4, +(m[5] || 0)) : null;
  }
  var INI = horaRD(C.desde), FIN = horaRD(C.hasta), AHORA = Date.now();
  if ((INI !== null && AHORA < INI) || (FIN !== null && AHORA >= FIN)) { log('fuera de horario'); return; }

  /* ---------- 2. Textos (el codigo no se ensena nunca) ---------- */
  var marca = String(C.marca || '').trim();
  var pct = String(C.porcentaje || '').trim();
  var dia = String(C.dia || '').trim(), diaCorto = String(C.diaCorto || dia).trim();
  var nbsp = function (t) { return esc(t).replace(/ /g, '&nbsp;'); };
  /* logo de Altice en blanco (de Wikimedia Commons, File:Logo altice.png, CC0), 175x200, servido desde NUESTRO CDN
     (repo aquarius-cdn, carpeta descuento-altice2/). Si jsDelivr falla, el listener de la cabecera lo pide a Cloudflare. */
  var LOGO = C.logo === false ? '' : (typeof C.logo === 'string' ? C.logo : 'https://cdn.jsdelivr.net/gh/Infinitho-Devs/aquarius-cdn@main/descuento-altice2/altice-logo-blanco.png');
  /* logo de Visa en blanco, hecho de imagenes/visa.jpg (el que ya servimos), tambien desde NUESTRO CDN */
  var LOGO_VISA = C.logoVisa === false ? '' : (typeof C.logoVisa === 'string' ? C.logoVisa : 'https://cdn.jsdelivr.net/gh/Infinitho-Devs/aquarius-cdn@main/descuento-altice2/visa-logo-blanco.png');
  var tarjeta = String(C.tarjeta || '').trim();
  /* "clientes Altice con tarjeta Visa" */
  var QUIEN = esc(marca) + (tarjeta ? ' con tarjeta ' + esc(tarjeta) : '');
  function imgsLogos(clase, raya) {
    return (LOGO ? '<img class="' + clase + '" src="' + LOGO + '" alt="' + esc(marca) + '">' : '') + (raya && LOGO && LOGO_VISA ? raya : '') +
      (LOGO_VISA ? '<img class="' + clase + ' fd-visa" src="' + LOGO_VISA + '" alt="' + esc(tarjeta || 'Visa') + '">' : '');
  }
  var T = {
    etiqueta: ('Exclusivo ' + marca + (tarjeta ? ' · ' + tarjeta : '')).toUpperCase(),
    titulo: (pct ? esc(pct) + ' de descuento' : 'Descuento') + (diaCorto ? ' · ' + nbsp(diaCorto) : ''),
    sub: 'Exclusivo para <b>clientes ' + QUIEN + '</b>: coloca tu código y pulsa <b>Aplicar</b>. Válido para <b>todas las secciones</b>' +
      (dia ? ' del <b>' + esc(dia) + '</b>' : '') + '.',
    pasos: ['Coloca tu código y pulsa <b>Aplicar</b>.',
      'Se aplica a tus boletas' + (diaCorto ? ' del <b>' + esc(diaCorto.toLowerCase()) + '</b>' : '') + ', en todas las secciones.',
      'Revisa el total con el descuento antes de pagar.'],
    mapaSub: 'Si eres cliente ' + QUIEN + ', tu código se aplica en el <b>carrito</b>, antes de pagar. Vale para todas las secciones.',
    aqui: 'Aquí no se aplica. Elige tus boletas y coloca tu código en el <b>carrito</b>, antes de pagar: ahí se aplica el descuento.',
    ok: '✓ Descuento activado. Elige tus boletas y verás el precio con descuento.',
    espera: 'Aplicando…'
  };

  /* ---------- 3. Carrito: el aviso y la casilla del codigo (solo si hay boletas de las funciones del descuento) ---------- */
  /* cada boleta del carrito lleva su funcion en input[name=del_performance_N] (y la cabecera en #performance-information ng-init) */
  function funcionesDelCarrito() {
    var f = {}, i, l = document.querySelectorAll('input[name^="del_performance_"], [id="performance-information"]');
    for (i = 0; i < l.length; i++) { var v = +(l[i].value || l[i].getAttribute('ng-init') || 0); if (v) f[v] = 1; }
    return f;
  }
  function hayFuncionDelDescuento() {
    if (!C.funciones || !C.funciones.length) return true;
    var f = funcionesDelCarrito();
    for (var i = 0; i < C.funciones.length; i++) if (f[C.funciones[i]]) return true;
    return false;
  }
  function iniciarCarrito() {
    if (root.classList.contains('fd-carrito')) return;
    root.classList.add('fd-carrito');
    function config() {
      window.PACO_PROMO = {
        /* se mira en el momento en que vip/script.js pinta el carrito (con las boletas ya en la pagina) */
        get mostrar() { return hayFuncionDelDescuento(); },
        forzar: false,
        etiqueta: T.etiqueta,
        titulo: T.titulo,
        subtitulo: T.sub,
        porcentaje: esc(pct),
        campoTitulo: 'Tu código de descuento',
        campoPlaceholder: 'Coloca tu código',
        campoBoton: 'Aplicar',
        longitudMax: 0,
        pasos: T.pasos,
        legal: esc(C.legal || '')
      };
      window.PACO_DESCUENTO = { descuentoActivo: true, textoDetector: 'descuento,cupon,cupón,promo' + (marca ? ',' + marca.toLowerCase() : ''),
        textoTarjeta: 'Descuento ' + marca, logo: '', logoVisa: '', logoVisaClaro: '', tarjeta: '' };
    }
    config();
    /* si vip/script.js cayo al respaldo de Cloudflare, carga DESPUES de este bloque y vuelve a apagarlo */
    var n = 0, re = setInterval(function () { config(); if (++n > 40) clearInterval(re); }, 250);
    function habilitar() {
      var aviso = document.querySelector('.paco-brsv');
      if (aviso && document.querySelector('.basket-ticket-item') && !hayFuncionDelDescuento()) { aviso.style.setProperty('display', 'none', 'important'); return; }
      var form = document.querySelector('.paco-brsv-form.paco-brsv-form--desactivado');
      if (form) {
        form.classList.remove('paco-brsv-form--desactivado');
        var inp = form.querySelector('#paco-coupon-input'), btn = form.querySelector('#paco-coupon-btn');
        [inp, btn].forEach(function (el) { if (el) { el.removeAttribute('disabled'); el.removeAttribute('readonly'); el.removeAttribute('aria-disabled'); } });
        if (inp) {
          inp.setAttribute('aria-label', 'Código de descuento ' + marca);
          inp.setAttribute('autocapitalize', 'characters');
        }
      }
      /* logo a la izquierda del aviso */
      var cab = document.querySelector('.paco-brsv .paco-brsv-head');
      if ((LOGO || LOGO_VISA) && cab && !cab.querySelector('.fd-logo')) {
        var lg = document.createElement('div');
        lg.className = 'fd-logo';
        lg.innerHTML = imgsLogos('fd-logo__img');
        cab.insertBefore(lg, cab.firstChild);
        cab.classList.add('fd-con-logo');
      }
    }
    if (window.MutationObserver) new MutationObserver(habilitar).observe(document.body, { childList: true, subtree: true });
    habilitar();
    if (C.popup !== false) esperarPopup();
  }

  /* ---------- 4. Carrito: popup "Descuento exclusivo para clientes Altice con tarjeta Visa" ---------- */
  var VISTO = 'fd-altice-popup';    /* sessionStorage: una vez por visita */
  var velo = null, ultimoFoco = null;
  function esperarPopup() {
    try { if (sessionStorage.getItem(VISTO)) return; } catch (e) {}
    var k = 0, t = setInterval(function () {
      var caja = document.querySelector('.paco-brsv');
      if (!caja && ++k < 40) return;   /* hasta 10 s esperando el aviso del carrito */
      clearInterval(t);
      if (!caja || caja.classList.contains('paco-aplicado') || !hayFuncionDelDescuento()) return;   /* sin aviso, ya aplicado o sin boletas del viernes: nada */
      abrirPopup();
    }, 250);
  }
  function htmlPopup() {
    return '<div class="fd-ticket' + (pct ? ' fd-con-sello' : '') + '" role="dialog" aria-modal="true" aria-labelledby="fdTitulo">' +
      '<div class="fd-arriba">' +
        '<button type="button" class="fd-cerrar" aria-label="Cerrar">&times;</button>' +
        '<div class="fd-marca">' + imgsLogos('fd-marca__img', '<i></i>') +
          '<span class="fd-kicker">Festival Presidente 2026</span></div>' +
        (pct ? '<div class="fd-sello"><b>' + esc(pct) + '</b><small>OFF</small></div>' : '') +
        '<h2 class="fd-titulo" id="fdTitulo">Descuento exclusivo <span>para clientes ' + QUIEN + '</span></h2>' +
        '<p class="fd-sub">Tienes <b>' + (pct ? esc(pct) + ' de descuento' : 'un descuento') + '</b> en tus boletas' +
          (dia ? ' del <b>' + esc(dia) + '</b>' : '') + ', en <b>todas las secciones</b>.</p>' +
      '</div>' +
      '<div class="fd-corte"></div>' +
      '<div class="fd-abajo">' +
        '<ol class="fd-pasos">' +
          '<li>Coloca tu <b>código de descuento</b> en la casilla del carrito.</li>' +
          '<li>Pulsa <b>Aplicar</b>.</li>' +
          '<li>Verás el descuento en el total antes de pagar.</li>' +
        '</ol>' +
        '<div class="fd-acciones"><button type="button" class="fd-btn fd-ir">Coloca tu código</button>' +
          '<button type="button" class="fd-luego">Ahora no</button></div>' +
        (C.legal ? '<p class="fd-legal">' + esc(C.legal) + '</p>' : '') +
      '</div>' +
    '</div>';
  }
  function abrirPopup() {
    if (!velo) {
      velo = document.createElement('div');
      velo.className = 'fd-velo';
      document.body.appendChild(velo);
      velo.addEventListener('click', function (ev) {
        var t = ev.target;
        if (t.closest && t.closest('.fd-ir')) { cerrarPopup(); irAlCodigo(); return; }
        if (t === velo || (t.closest && (t.closest('.fd-cerrar') || t.closest('.fd-luego')))) cerrarPopup();
      });
      document.addEventListener('keydown', function (ev) {
        if ((ev.key === 'Escape' || ev.key === 'Esc') && velo.classList.contains('fd-ver')) cerrarPopup();
      });
    }
    velo.innerHTML = htmlPopup();
    ultimoFoco = document.activeElement;
    root.classList.add('fd-abierto');
    velo.offsetWidth; /* reflow: que la transicion arranque */
    velo.classList.add('fd-ver');
    try { sessionStorage.setItem(VISTO, '1'); } catch (e) {}
    setTimeout(function () { var b = velo.querySelector('.fd-ir'); if (b) b.focus({ preventScroll: true }); }, 60);
  }
  function cerrarPopup() {
    if (!velo) return;
    velo.classList.remove('fd-ver');
    root.classList.remove('fd-abierto');
    if (ultimoFoco && ultimoFoco.focus) try { ultimoFoco.focus({ preventScroll: true }); } catch (e) {}
  }
  function irAlCodigo() {
    var caja = document.querySelector('.paco-brsv'), inp = document.getElementById('paco-coupon-input');
    if (caja) {
      caja.scrollIntoView({ behavior: 'smooth', block: 'center' });
      caja.classList.remove('fd-resalta'); caja.offsetWidth; caja.classList.add('fd-resalta');
    }
    if (inp) setTimeout(function () { try { inp.focus({ preventScroll: true }); } catch (e) {} }, 450);
  }

  /* ---------- 5. Mapa: el recuadro de cupon de ShoWare (solo si lo ensena, y solo en las funciones del descuento) ---------- */
  function funcionDelMapa() { try { return +(new URL(window.location.href).searchParams.get('p') || 0); } catch (e) { return 0; } }
  function iniciarMapa() {
    var caja = document.getElementById('SeatmapCoupon');
    var input = document.getElementById('SeatmapCouponInput');
    var boton = document.getElementById('SeatmapCouponUnlockButton');
    if (!caja || !input || caja.classList.contains('fd-cupon')) return !!caja;
    if (C.funciones && C.funciones.length && C.funciones.indexOf(funcionDelMapa()) === -1) return true;   /* otra funcion: no se toca */
    caja.classList.add('fd-cupon');
    var cab = document.createElement('div');
    cab.className = 'fd-cupon__cab';
    cab.innerHTML = imgsLogos('fd-cupon__logo') +
      '<span class="fd-cupon__tit">¿Tienes un código de descuento?</span><span class="fd-cupon__chip">' +
      (pct ? esc(pct) + ' · ' : '') + esc(marca) + (tarjeta ? ' + ' + esc(tarjeta) : '') + (diaCorto ? ' · ' + esc(diaCorto) : '') + '</span>';
    var sub = document.createElement('div');
    sub.className = 'fd-cupon__sub';
    sub.innerHTML = T.mapaSub;
    caja.insertBefore(sub, caja.firstChild);
    caja.insertBefore(cab, sub);
    var estado = document.createElement('div');
    estado.className = 'fd-cupon__estado';
    estado.setAttribute('role', 'status');
    estado.setAttribute('aria-live', 'polite');
    if (boton && boton.nextSibling) caja.insertBefore(estado, boton.nextSibling); else caja.appendChild(estado);
    input.setAttribute('placeholder', 'Coloca tu código');
    input.setAttribute('aria-label', 'Código de descuento');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('autocapitalize', 'characters');
    if (boton) boton.textContent = 'Aplicar';
    function ponerEstado(clase, html) { estado.className = 'fd-cupon__estado' + (clase ? ' ' + clase : ''); estado.innerHTML = html || ''; }
    var esperando = 0, usado = '';
    function aplicado() { try { return (window.oSeatmap && window.oSeatmap.usedCoupon) || usado; } catch (e) { return usado; } }
    input.addEventListener('keydown', function (ev) {
      if ((ev.key === 'Enter' || ev.keyCode === 13) && boton) { ev.preventDefault(); boton.click(); }
    });
    input.addEventListener('input', function () { if (estado.classList.contains('fd-mal') || estado.classList.contains('fd-info')) ponerEstado('', ''); });
    /* ShoWare: submitCoupon() -> tryCouponCode() -> updateSeatmapCouponPricing() si vale / showCouponMsg('...','error-message') si no */
    var origSubmit = window.submitCoupon;
    if (typeof origSubmit === 'function') {
      window.submitCoupon = function () {
        var v = limpio(input.value);
        if (v && aplicado() && aplicado().toLowerCase() === v.toLowerCase()) { ponerEstado('fd-ok', T.ok); return; }  /* aplicarlo 2 veces da error en ShoWare */
        if (v) { esperando = Date.now(); ponerEstado('fd-espera', T.espera); }
        return origSubmit.apply(this, arguments);
      };
    }
    function exito() {
      usado = limpio(input.value);
      esperando = 0;
      caja.classList.add('fd-activo');
      ponerEstado('fd-ok', T.ok);
    }
    /* Fallo de ShoWare: su primer bucle usa "couponPC.id" sin que exista, asi que si ya hay precios de
       cupon cargados (2.o codigo, o volver a la pagina) revienta y el codigo nuevo no se aplica.
       Se quitan antes los precios de cupon viejos (lo mismo que ese bucle queria hacer) y ya no revienta. */
    function quitarPreciosCupon() {
      try {
        var om = window.oSeatmap;
        if (!om || !om.sections) return;
        om.sections.forEach(function (sec) {
          var i, s;
          if (sec.prices) for (i = sec.prices.length - 1; i >= 0; i--) if (sec.prices[i] && sec.prices[i].isCouponPricing == 1) sec.prices.splice(i, 1);
          (sec.seats || []).forEach(function (seat) {
            if (seat.prices) for (s = seat.prices.length - 1; s >= 0; s--) if (seat.prices[s] && seat.prices[s].isCouponPricing == 1) seat.prices.splice(s, 1);
          });
        });
      } catch (e) { log('quitarPreciosCupon', e); }
    }
    var origPricing = window.updateSeatmapCouponPricing;
    if (typeof origPricing === 'function') {
      window.updateSeatmapCouponPricing = function () {
        quitarPreciosCupon();
        try { return origPricing.apply(this, arguments); }
        finally { exito(); }   /* ShoWare solo llama aqui si el codigo valio */
      };
    }
    var origMsg = window.showCouponMsg;
    if (typeof origMsg === 'function') {
      /* los avisos sueltos de ShoWare se cambian por la linea de estado del recuadro */
      if (typeof origSubmit === 'function' && typeof origPricing === 'function') caja.classList.add('fd-envuelto');
      window.showCouponMsg = function (msg, tipo) {
        if (tipo === 'confirm-message') exito();
        if (tipo === 'error-message') {
          esperando = 0;
          /* el codigo es de carrito: un "no valido" aqui no es un error, es que va en el carrito */
          if (!limpio(input.value)) ponerEstado('fd-mal', 'Coloca tu código.');
          else ponerEstado('fd-info', T.aqui);
        }
        return origMsg.apply(this, arguments);
      };
    }
    setInterval(function () { if (esperando && Date.now() - esperando > 15000) { esperando = 0; ponerEstado('fd-mal', 'No hubo respuesta. Revisa tu conexión y pulsa Aplicar otra vez.'); } }, 2000);
    return true;
  }

  /* ---------- arranque ---------- */
  root.classList.add('fd-on');
  /* carrito: la config va YA, antes de que vip/script.js pinte el carrito (el html marca paco-pg-carrito arriba) */
  if (root.classList.contains('paco-pg-carrito')) iniciarCarrito();
  function iniciar() {
    if (document.querySelector('form#basket')) iniciarCarrito();
    if (!iniciarMapa()) {
      /* el recuadro del mapa lo pinta ShoWare: se busca un rato */
      var k = 0, t = setInterval(function () { if (iniciarMapa() || ++k > 40) clearInterval(t); }, 250);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
