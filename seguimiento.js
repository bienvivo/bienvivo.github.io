/* Bienvivo · medición de la tienda (12 dic 2026, Dani: «deberíamos poder saber quién entra y qué hacen con la página»).
   Píxel de Meta «Bienvivo · Tienda» + Microsoft Clarity (grabaciones y mapas de calor).
   Embudo: PageView → ViewContent → InitiateCheckout (abre/toca el formulario) → AddPaymentInfo (escribió el celular) → Purchase (envió el pedido). */
(function () {
  var PIXEL = '1500284335528185';
  var CLARITY = 'zs0af3lom0'; // proyecto «Bienvivo tienda» en clarity.microsoft.com

  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0;
    t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s)
  }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  fbq('init', PIXEL);
  fbq('track', 'PageView');

  if (CLARITY) {
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments) };
      t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, 'clarity', 'script', CLARITY);
  }
  var cl = function (ev) { try { window.clarity && clarity('event', ev) } catch (_) {} };

  var ruta = location.pathname.replace(/\//g, '') || 'inicio';
  var h1 = document.querySelector('h1');
  var nombre = (h1 && h1.textContent.trim()) || document.title;
  var hecho = {};
  var una = function (k, fn) { if (!hecho[k]) { hecho[k] = 1; fn() } };

  function valor() {
    var o = document.querySelector('input[name=oferta]:checked');
    var v = o ? Number((o.value || '').split('|')[1]) : 0;
    return v || 0;
  }
  function datos() { return { content_name: nombre, content_ids: [ruta], content_type: 'product', currency: 'COP', value: valor() } }

  document.addEventListener('DOMContentLoaded', function () {
    // hasta dónde bajan (25/50/75/100 %) — en TODAS las páginas, también la colección (12 dic)
    var marcas = [25, 50, 75, 100];
    window.addEventListener('scroll', function () {
      var p = (scrollY + innerHeight) / document.documentElement.scrollHeight * 100;
      while (marcas.length && p >= marcas[0]) { var m = marcas.shift(); cl('bajo_' + m); if (m >= 75) una('scroll75', function () { fbq('trackCustom', 'VioHastaAbajo', { ruta: ruta }) }) }
    }, { passive: true });

    // 12 dic (Clarity: 22 % de clics fallidos en los sellos): ahora responden al toque
    var EXPLICA = [
      [/antes de pagar/i, 'Cuando el mensajero llega, abres el paquete y revisas tu prenda antes de pagarle.'],
      [/env[ií]o gratis/i, 'No pagas domicilio: el envío a toda Colombia va incluido en el precio.'],
      [/pagas al recibir/i, 'No pagas nada por adelantado. Pagas en efectivo cuando te llega.']
    ];
    document.querySelectorAll('.sellos > div').forEach(function (d) {
      d.style.cursor = 'pointer';
      d.addEventListener('click', function () {
        var txt = d.textContent || '';
        cl('toco_sello');
        if (/whatsapp/i.test(txt)) { location.href = 'https://wa.me/573212726859'; return }
        var e = EXPLICA.filter(function (x) { return x[0].test(txt) })[0];
        if (!e) return;
        var sm = d.querySelector('small.explica');
        if (sm) { sm.remove(); return }
        sm = document.createElement('small'); sm.className = 'explica'; sm.textContent = e[1];
        sm.style.cssText = 'display:block;margin-top:6px;font-size:12px;line-height:1.35;opacity:.85';
        d.appendChild(sm);
      });
    });

    var f = document.getElementById('f');
    if (!f) return; // página de colección: sin formulario
    fbq('track', 'ViewContent', datos());

    var abrir = function () { una('ic', function () { fbq('track', 'InitiateCheckout', datos()); cl('abrio_formulario') }) };
    document.querySelectorAll('a[href="#pedido"]').forEach(function (a) { a.addEventListener('click', abrir) });
    f.addEventListener('focusin', abrir);

    f.addEventListener('input', function () {
      var t = (f.telefono && f.telefono.value || '').replace(/\D/g, '');
      if (t.length >= 10) una('cel', function () { fbq('track', 'AddPaymentInfo', datos()); cl('escribio_celular') });
    });

    f.addEventListener('submit', function () {
      if (f.checkValidity && !f.checkValidity()) return;
      una('compra', function () { fbq('track', 'Purchase', datos()); cl('envio_pedido') });
    });

  });
})();
