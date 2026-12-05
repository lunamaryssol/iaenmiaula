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

/* Suscripción a YouTube: botón flotante común a los recursos individuales. */
(function(){
  if(!/^\/r\/[a-z0-9]+\/(?:index\.html)?$/.test(location.pathname))return;
  if(document.documentElement.classList.contains('con-muro'))return;
  try{if(localStorage.getItem('iaenmiaula_registro')!=='ok')return;}catch(e){return;}
  if(document.getElementById('youtube-suscripcion-flotante'))return;
  var css=document.createElement('style');
  css.textContent=
    '#youtube-suscripcion-flotante{position:fixed;right:16px;bottom:16px;right:max(16px, env(safe-area-inset-right));bottom:max(16px, env(safe-area-inset-bottom));z-index:1000;display:flex;align-items:center;justify-content:center;width:64px;height:45px;box-sizing:border-box;border:0;border-radius:12px;background:#ff0000;color:white;box-shadow:0 3px 12px rgba(0,0,0,.23);text-decoration:none;transition:background .15s,transform .15s;-webkit-tap-highlight-color:transparent}'+
    '#youtube-suscripcion-flotante:hover{background:#d90000;transform:translateY(-2px)}'+
    '#youtube-suscripcion-flotante:focus-visible{outline:3px solid #1f6f8b;outline-offset:4px}'+
    '#youtube-suscripcion-flotante svg{display:block;width:21px;height:24px;flex:none}'+
    '@media(max-width:600px){#youtube-suscripcion-flotante{width:58px;height:44px;right:max(12px, env(safe-area-inset-right));bottom:max(12px, env(safe-area-inset-bottom))}}'+
    '@media(prefers-reduced-motion:reduce){#youtube-suscripcion-flotante{transition:none}}'+
    '@media print{#youtube-suscripcion-flotante{display:none!important}}'+
    'html.con-muro #youtube-suscripcion-flotante{display:none!important}';
  document.head.appendChild(css);
  var link=document.createElement('a');
  link.id='youtube-suscripcion-flotante';
  link.href='https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1';
  link.target='_blank';
  link.rel='noopener noreferrer';
  link.setAttribute('aria-label','Suscríbete al canal de YouTube de IA en mi aula');
  link.title='Suscríbete en YouTube';
  link.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 24" aria-hidden="true" focusable="false"><path d="M2 2 L20 12 L2 22 Z" fill="white"/></svg>';
  document.body.appendChild(link);
})();
