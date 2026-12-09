/* Portada de la revista: alto del formulario, filtros por sección y barra de suscripción en el celular. */
(function(){
  'use strict';
  var marco=document.querySelector('.pt-registro');
  addEventListener('message',function(ev){
    if(ev.origin!==location.origin||!marco||!ev.data||!ev.data.iaRegistroAlto)return;
    marco.style.height=ev.data.iaRegistroAlto+'px';
  });

  var botones=document.querySelectorAll('.pt-filtro');
  var tarjetas=document.querySelectorAll('.pt-rejilla--todas .pt-tarjeta');
  botones.forEach(function(b){
    b.addEventListener('click',function(){
      var f=b.getAttribute('data-filtro');
      botones.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});
      tarjetas.forEach(function(t){t.hidden=!!f&&t.getAttribute('data-seccion')!==f;});
    });
  });

  var barra=document.querySelector('.pt-barra-movil');
  var hero=document.getElementById('suscribete');
  if(barra&&hero&&'IntersectionObserver' in window){
    new IntersectionObserver(function(e){
      barra.classList.toggle('pt-barra-movil--visible',!e[0].isIntersecting);
    },{rootMargin:'0px 0px -40% 0px'}).observe(hero);
  }
})();
