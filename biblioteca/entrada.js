/* Botones «Copiar prompt» de los recursos de la biblioteca: copian el texto del recuadro que tienen encima. */
(function(){
  function copiar(texto, cb){
    if(navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(texto).then(function(){cb(true);},function(){viejo();});
    } else viejo();
    function viejo(){
      var t=document.createElement('textarea'); t.value=texto; t.setAttribute('readonly','');
      t.style.position='fixed'; t.style.opacity='0'; document.body.appendChild(t); t.select();
      var ok=false; try{ ok=document.execCommand('copy'); }catch(e){}
      document.body.removeChild(t); cb(ok);
    }
  }
  document.querySelectorAll('.btn.copiar').forEach(function(b){
    b.addEventListener('click', function(){
      var caja=b.parentNode.previousElementSibling, txt=caja && caja.querySelector('.txt');
      if(!txt) return;
      copiar(txt.textContent, function(ok){
        b.textContent = ok ? '¡Copiado!' : 'Selecciona el texto y cópialo';
        b.classList.add('ok');
        setTimeout(function(){ b.textContent='Copiar prompt'; b.classList.remove('ok'); }, 2200);
      });
    });
  });
})();

/* Cierre editorial común: primero el recurso completo, después el aviso. */
(function(){
  if(!/^\/r\/[a-z0-9]+\/(?:index\.html)?$/.test(location.pathname))return;
  if(document.getElementById('aviso-talleres-titulo'))return;
  if(!document.querySelector('link[href^="/biblioteca/aviso.css"]')){
    var css=document.createElement('link');
    css.rel='stylesheet';css.href='/biblioteca/aviso.css?v=final-1';
    document.head.appendChild(css);
  }
  var aviso=document.createElement('section');
  aviso.className='aviso-talleres';
  aviso.setAttribute('aria-labelledby','aviso-talleres-titulo');
  aviso.innerHTML=
    '<p class="aviso-talleres__eyebrow">Novedades de IA en mi aula</p>'+
    '<h2 id="aviso-talleres-titulo">Próximamente: talleres y cursos de IA para docentes</h2>'+
    '<p>Estamos preparando nuevas experiencias prácticas para ayudarte a integrar la inteligencia artificial en tus clases.</p>'+
    '<p class="aviso-talleres__nota">Como ya tenemos tu correo electrónico, serás de las primeras personas en recibir el aviso cuando abramos las inscripciones.</p>';
  var main=document.querySelector('main');
  if(main){main.appendChild(aviso);return;}
  var marco=document.querySelector('.marco');
  if(marco){
    var cont=document.createElement('div');
    cont.className='aviso-ficha-wrap';
    cont.appendChild(aviso);
    marco.insertAdjacentElement('afterend',cont);
    return;
  }
  var footer=document.querySelector('footer');
  if(footer)footer.insertAdjacentElement('beforebegin',aviso);
  else document.body.appendChild(aviso);
})();
