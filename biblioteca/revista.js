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
    l.rel='stylesheet';l.href='/biblioteca/revista.css?v=1';l.setAttribute('data-revista','');
    document.head.appendChild(l);
  }

  var CABECERA=
    '<div class="rv-franja"><div class="rv-franja__in">'+
      '<span>Revista digital<span class="rv-largo"> para profes</span></span>'+
      '<span class="rv-franja__der">Cada domingo, una idea nueva</span>'+
    '</div></div>'+
    '<div class="rv-nombre">'+
      '<span class="rv-nombre__logo" aria-hidden="true"><img src="/img/logo-iaenmiaula.png" alt="" width="64" height="64"></span>'+
      '<span class="rv-nombre__txt">IA en mi aula<small>IA para profesores</small></span>'+
    '</div>';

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
        '<div class="rv-pie__marca">'+
          '<img src="/img/logo-iaenmiaula.png" alt="" width="48" height="48">'+
          '<div><strong>IA en mi aula</strong><span>Revista digital para profes. La IA de profe a profe.</span></div>'+
        '</div>'+
        '<nav class="rv-pie__enlaces" aria-label="Pie de página">'+
          '<a href="/sobre-mi/">Sobre mí</a>'+
          '<a href="/politica-tratamiento-datos.html">Política de Tratamiento de Datos Personales</a>'+
        '</nav>'+
      '</div>';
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
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar,{once:true});
  else iniciar();
})();
