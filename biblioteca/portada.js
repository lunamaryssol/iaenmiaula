/* Portada de la revista: carga por partes al bajar, filtros por sección,
   alto del formulario y barra de suscripción en el celular. */
(function(){
  'use strict';
  var TANDA=6;
  var io='IntersectionObserver' in window;

  var marco=document.querySelector('.pt-registro');
  /* El formulario solo se carga si el navegador no está registrado. */
  if(marco&&!document.documentElement.classList.contains('pt-registrada'))marco.src=marco.getAttribute('data-src');
  addEventListener('message',function(ev){
    if(ev.origin!==location.origin||!marco||!ev.data||!ev.data.iaRegistroAlto)return;
    marco.style.height=ev.data.iaRegistroAlto+'px';
  });

  /* Las secciones y tarjetas aparecen a medida que llegan a la pantalla. */
  var piezas=document.querySelectorAll('.pt-seccion,.pt-banda,.pt-tarjeta,.pt-lista li,.pt-pasos li');
  if(io){
    var obs=new IntersectionObserver(function(es){
      es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('pt-visible');obs.unobserve(e.target);}});
    },{rootMargin:'0px 0px -8% 0px'});
    piezas.forEach(function(p){p.classList.add('pt-aparece');obs.observe(p);});
  }

  /* Todas las entradas: de 6 en 6 al bajar (todas siguen en el HTML para Google).
     El buscador encuentra también las entradas ocultas de la portada (data-oculta). */
  var tarjetas=[].slice.call(document.querySelectorAll('.pt-rejilla--todas .pt-tarjeta'));
  var boton=document.querySelector('.pt-mas__btn');
  var buscador=document.getElementById('pt-buscar');
  var vacio=document.querySelector('.pt-buscador__vacio');
  var filtro='',consulta='';
  var mostradas=TANDA;
  function normal(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
  tarjetas.forEach(function(t){t._txt=normal(t.textContent);});
  function pintar(){
    var palabras=normal(consulta).split(/\s+/).filter(Boolean);
    var codigo=normal(consulta).trim().match(/^(?:(?:recurso|entrada|prompt)\s*(?:n[uú]mero\s*)?)?#?\s*(\d+)\.?$/);
    var lista=tarjetas.filter(function(t){
      if(codigo)return t.getAttribute('data-numero')===String(Number(codigo[1]));
      if(filtro&&t.getAttribute('data-seccion')!==filtro)return false;
      if(!palabras.length)return !t.hasAttribute('data-oculta');
      return palabras.every(function(p){return t._txt.indexOf(p)>-1;});
    });
    var limite=palabras.length?lista.length:mostradas;
    tarjetas.forEach(function(t){t.hidden=true;t.classList.add('pt-visible');});
    lista.forEach(function(t,i){t.hidden=i>=limite;});
    if(boton)boton.hidden=lista.length<=limite;
    if(vacio)vacio.hidden=!(palabras.length&&!lista.length);
  }
  function mas(){mostradas+=TANDA;pintar();}
  if(boton){
    boton.addEventListener('click',mas);
    if(io)new IntersectionObserver(function(es){
      if(es[0].isIntersecting&&!boton.hidden)mas();
    },{rootMargin:'0px 0px 300px 0px'}).observe(boton.parentNode);
  }
  if(buscador)buscador.addEventListener('input',function(){consulta=buscador.value;pintar();});
  var botones=document.querySelectorAll('.pt-filtro');
  botones.forEach(function(b){
    b.addEventListener('click',function(){
      filtro=b.getAttribute('data-filtro');
      botones.forEach(function(o){o.setAttribute('aria-pressed',o===b?'true':'false');});
      mostradas=TANDA;pintar();
    });
  });
  pintar();

  var barra=document.querySelector('.pt-barra-movil');
  var hero=document.getElementById('suscribete');
  if(barra&&hero&&io){
    new IntersectionObserver(function(e){
      barra.classList.toggle('pt-barra-movil--visible',!e[0].isIntersecting);
    },{rootMargin:'0px 0px -40% 0px'}).observe(hero);
  }
})();
