/* WEREF · /prueba-captcha/: comprueba si Cloudflare Turnstile (modo invisible) pasa en el dispositivo.
   No envía ni guarda nada. Página temporal: se borra cuando el acceso use Turnstile. */
(function(){
  'use strict';
  var SITEKEY = '0x4AAAAAAGsfL1vcTj3_H82x';   // clave pública
  var estado = document.getElementById('estado');
  var detalle = document.getElementById('detalle');
  var widget = null, inicio = 0, reloj = null;

  function pinta(titulo, texto){ clearTimeout(reloj); estado.textContent = titulo; detalle.textContent = texto; }
  function bien(){ pinta('✅ Funciona', 'Verificado en ' + ((Date.now() - inicio) / 1000).toFixed(1) + ' segundos, sin tocar nada.'); }
  function mal(motivo){ pinta('❌ No ha funcionado', 'Haz una captura de esta pantalla. Motivo: ' + motivo); }

  function probar(){
    inicio = Date.now();
    pinta('Comprobando…', 'No tienes que tocar nada.');
    reloj = setTimeout(function(){ mal('tarda más de 20 segundos'); }, 20000);
    if(!window.turnstile) return;                          // lo lanzará onPruebaTurnstile al cargar
    try{
      if(widget !== null) window.turnstile.remove(widget);
      widget = window.turnstile.render('#ts', {
        sitekey: SITEKEY,
        callback: bien,
        'error-callback': function(codigo){ mal('código ' + codigo); return true; },
        'timeout-callback': function(){ mal('se agotó el tiempo'); }
      });
    }catch(e){ mal((e && e.message) || 'error desconocido'); }
  }

  window.onPruebaTurnstile = probar;
  document.getElementById('otra').addEventListener('click', function(){ if(window.turnstile) probar(); else window.location.reload(); });

  probar();
  var s = document.createElement('script');
  s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=onPruebaTurnstile';
  s.async = true;
  s.onerror = function(){ mal('no se ha podido cargar (¿bloqueador de anuncios?)'); };
  document.head.appendChild(s);
})();
