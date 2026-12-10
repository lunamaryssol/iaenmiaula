/* IA en mi aula · Diseño de revista digital.
   Común a toda la web: cabecera de revista, firma de fecha en las entradas,
   pie de revista y barra de lectura. Las entradas presentes y futuras lo reciben
   desde /biblioteca/entrada.js; las demás páginas lo cargan directamente.
   No toca el muro de registro, el formulario ni sus textos. */
(function(){
  'use strict';
  if(window.__iaRevista)return;
  window.__iaRevista=true;
  var html=document.documentElement;
  // Dentro del formulario incrustado en el muro (iframe) no se cambia nada.
  if(window.top!==window||html.classList.contains('muro-linea'))return;
  html.classList.add('rv');

  if(!document.querySelector('link[data-revista]')&&!document.querySelector('link[href*="/biblioteca/revista.css"]')){
    var l=document.createElement('link');
    l.rel='stylesheet';l.href='/biblioteca/revista.css?v=2';l.setAttribute('data-revista','');
    document.head.appendChild(l);
  }

  var CABECERA=
    '<div class="rv-franja"><div class="rv-franja__in">'+
      '<a class="rv-franja__inicio" href="/">Revista digital<span class="rv-largo"> para profes</span></a>'+
      '<a class="rv-franja__der" href="/" aria-label="Cada domingo, una idea nueva: ir a la portada de la revista">Cada domingo, una idea nueva</a>'+
    '</div></div>'+
    '<a class="rv-nombre" href="/" aria-label="IA en mi aula: ir a la portada de la revista">'+
      '<span class="rv-nombre__logo" aria-hidden="true"><img src="/img/logo-iaenmiaula.png" alt="" width="64" height="64"></span>'+
      '<span class="rv-nombre__txt">IA en mi aula<small>IA para profesores</small></span>'+
    '</a>';

  function cabecera(){
    var m=document.querySelector('.ia-masthead');
    if(!m){
      // Páginas con cabecera propia (gracias, confirmación, política): se cambia por la de la revista.
      var vieja=document.querySelector('body > header .brand');
      m=document.createElement('div');
      m.className='ia-masthead';
      m.setAttribute('role','banner');
      var cont=document.getElementById('appContent')||document.body;
      if(vieja){
        var h=vieja.closest('header');
        if(h&&h.querySelector('.mark')){h.parentNode.replaceChild(m,h);}
        else{vieja.remove();cont.insertBefore(m,cont.firstChild);}
      }else{
        cont.insertBefore(m,cont.firstChild);
      }
    }
    m.classList.add('rv-cabecera');
    m.innerHTML=CABECERA;
  }

  function firma(){
    // La fecha y el tiempo de lectura pasan debajo de la entradilla, como en una revista.
    var small=document.querySelector('header .top .marca small');
    var lead=document.querySelector('header .hero .lead');
    if(!small||!lead)return;
    var f=document.createElement('p');
    f.className='rv-firma';
    f.innerHTML='<span class="rv-firma__punto" aria-hidden="true"></span>'+small.innerHTML;
    lead.parentNode.insertBefore(f,lead.nextSibling);
    var top=small.closest('.top');
    if(top&&!top.textContent.replace(small.textContent,'').trim())top.classList.add('rv-vacio');
    else small.remove();
  }

  function pie(){
    var f=document.querySelector('body footer, #appContent footer');
    if(!f||f.classList.contains('rv-pie'))return;
    f.classList.add('rv-pie');
    f.innerHTML=
      '<div class="wrap rv-pie__in">'+
        '<a class="rv-pie__marca" href="/" aria-label="IA en mi aula: ir a la portada de la revista">'+
          '<img src="/img/logo-iaenmiaula.png" alt="" width="48" height="48">'+
          '<div><strong>IA en mi aula</strong><span>Revista digital para profes. La IA de profe a profe.</span></div>'+
        '</a>'+
        '<nav class="rv-pie__enlaces" aria-label="Pie de página">'+
          '<a href="/sobre-mi/">Sobre mí</a>'+
          '<a href="/politica-tratamiento-datos.html">Política de Tratamiento de Datos Personales</a>'+
        '</nav>'+
      '</div>';
  }

  function relacionadas(){
    // Al final de cada entrada, 3 entradas para seguir leyendo (misma sección primero, luego las más nuevas).
    var m=location.pathname.match(/^\/r\/([a-z0-9]{8})\/?/);
    if(!m||document.querySelector('.rv-relacionadas'))return;
    var id=m[1];
    fetch('/revista/entradas.json',{cache:'no-cache'}).then(function(r){return r.ok?r.json():[];}).then(function(lista){
      var actual=null;
      lista.forEach(function(e){if(e.id===id)actual=e;});
      if(!actual)return;
      var otras=lista.filter(function(e){return e.id!==id&&e.seccion!=='Sobre mí'&&!e.oculta;});
      var misma=otras.filter(function(e){return e.seccion===actual.seccion;});
      var resto=otras.filter(function(e){return e.seccion!==actual.seccion;});
      var tres=misma.slice(0,2).concat(resto).slice(0,3);
      if(misma.length>2)tres=misma.slice(0,2).concat(resto.slice(0,1));
      if(!tres.length)return;
      function esc(t){var d=document.createElement('div');d.textContent=t||'';return d.innerHTML;}
      var sec=document.createElement('section');
      sec.className='rv-relacionadas';
      sec.setAttribute('aria-labelledby','rv-rel-t');
      sec.innerHTML='<div class="rv-relacionadas__in"><h2 id="rv-rel-t">Sigue leyendo</h2><div class="rv-relacionadas__rejilla">'+
        tres.map(function(e){
          return '<article class="rv-rel"><a class="rv-rel__img" href="'+esc(e.url)+'" tabindex="-1" aria-hidden="true"><img src="'+esc(e.imagen)+'" alt="" decoding="async"></a>'+
            '<p class="rv-rel__sec">'+esc(e.seccion)+'</p><h3><a href="'+esc(e.url)+'">'+esc(e.titulo)+'</a></h3>'+
            '<p class="rv-rel__res">'+esc(e.resumen)+'</p></article>';
        }).join('')+
        '</div><p class="rv-relacionadas__todas"><a href="/">Ver todas las entradas de la revista</a></p></div>';
      var pie=document.querySelector('footer.rv-pie')||document.querySelector('body footer');
      if(pie)pie.parentNode.insertBefore(sec,pie);else document.body.appendChild(sec);
    }).catch(function(){});
  }

  function barra(){
    if(!document.body.classList.contains('contenido-registro'))return;
    var b=document.createElement('div');
    b.className='rv-progreso';b.setAttribute('aria-hidden','true');
    document.body.appendChild(b);
    var pend=false;
    function act(){
      pend=false;
      var max=document.documentElement.scrollHeight-innerHeight;
      b.style.transform='scaleX('+(max>0?Math.min(1,scrollY/max):0)+')';
    }
    addEventListener('scroll',function(){if(!pend){pend=true;requestAnimationFrame(act);}},{passive:true});
    act();
  }

  function iniciar(){
    try{cabecera();}catch(e){}
    try{firma();}catch(e){}
    try{pie();}catch(e){}
    try{barra();}catch(e){}
    try{relacionadas();}catch(e){}
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar,{once:true});
  else iniciar();
})();
