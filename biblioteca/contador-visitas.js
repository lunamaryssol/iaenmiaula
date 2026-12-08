/* Contador global de visitas de IA en mi aula.
   Cuenta la portada y los recursos individuales /r/<id>/.
   No cuenta el formulario, páginas informativas ni la ficha interna de estilo. */
(function () {
  'use strict';

  var path = window.location.pathname.replace(/index\\.html$/, '');
  var isHome = path === '/' || path === '';
  var isEntry = /^\\/r\\/[a-z0-9]{8}\\/?$/.test(path) && !/^\\/r\\/b6w2r8k5\\/?$/.test(path);

  if (!isHome && !isEntry) return;
  if (window.__iaenmiaulaContadorVisitasCargado) return;

  window.__iaenmiaulaContadorVisitasCargado = true;

  var script = document.createElement('script');
  script.src = 'https://cdn.busuanzi.cc/busuanzi/3.6.9/busuanzi.min.js';
  script.async = true;
  script.onerror = function () {
    window.__iaenmiaulaContadorVisitasCargado = false;
  };
  document.head.appendChild(script);
})();
