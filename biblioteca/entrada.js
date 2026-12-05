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

/* Acciones flotantes comunes: WhatsApp y YouTube en todos los recursos individuales. */
(function(){
  if(!/^\/r\/[a-z0-9]+\/(?:index\.html)?$/.test(location.pathname))return;
  if(document.documentElement.classList.contains('con-muro'))return;
  try{if(localStorage.getItem('iaenmiaula_registro')!=='ok')return;}catch(e){return;}
  if(document.getElementById('acciones-flotantes-recurso'))return;

  var css=document.createElement('style');
  css.textContent=
    '#acciones-flotantes-recurso{position:fixed;right:16px;bottom:16px;right:max(16px, env(safe-area-inset-right));bottom:max(16px, env(safe-area-inset-bottom));z-index:1000;display:flex;flex-direction:column;align-items:center;gap:12px}'+
    '#acciones-flotantes-recurso a{position:relative;display:flex;align-items:center;justify-content:center;box-sizing:border-box;border:0;color:white;box-shadow:0 3px 12px rgba(0,0,0,.23);text-decoration:none;transition:background .15s,transform .15s;-webkit-tap-highlight-color:transparent}'+
    '#acciones-flotantes-recurso a:hover{transform:translateY(-2px)}'+
    '#acciones-flotantes-recurso a:focus-visible{outline:3px solid #1f6f8b;outline-offset:4px}'+
    '#youtube-suscripcion-flotante{width:64px;height:45px;border-radius:12px;background:#ff0000}'+
    '#youtube-suscripcion-flotante:hover{background:#d90000}'+
    '#youtube-suscripcion-flotante svg{display:block;width:21px;height:24px;flex:none}'+
    '#whatsapp-compartir-flotante{width:52px;height:52px;border-radius:50%;background:#25D366}'+
    '#whatsapp-compartir-flotante:hover{background:#1eae55}'+
    '#whatsapp-compartir-flotante .wa-logo{display:block;width:33px;height:33px;flex:none}'+
    '#whatsapp-compartir-flotante .wa-flecha{position:absolute;top:-4px;right:-5px;width:20px;height:20px;border-radius:50%;background:#fff;border:1px solid #128C4A;display:grid;place-items:center}'+
    '#whatsapp-compartir-flotante .wa-flecha svg{width:13px;height:13px;display:block}'+
    '@media(max-width:600px){#acciones-flotantes-recurso{right:12px;bottom:12px;right:max(12px, env(safe-area-inset-right));bottom:max(12px, env(safe-area-inset-bottom))}#youtube-suscripcion-flotante{width:58px;height:44px}#whatsapp-compartir-flotante{width:48px;height:48px}}'+
    '@media(prefers-reduced-motion:reduce){#acciones-flotantes-recurso a{transition:none}}'+
    '@media print{#acciones-flotantes-recurso{display:none!important}}'+
    'html.con-muro #acciones-flotantes-recurso{display:none!important}';
  document.head.appendChild(css);

  var grupo=document.createElement('div');
  grupo.id='acciones-flotantes-recurso';
  grupo.setAttribute('role','group');
  grupo.setAttribute('aria-label','Compartir y suscribirse');

  function enlace(id,href,label){
    var a=document.createElement('a');
    a.id=id;
    a.href=href;
    a.target='_blank';
    a.rel='noopener noreferrer';
    a.setAttribute('aria-label',label);
    a.title=label;
    return a;
  }

  // Compartir únicamente el enlace público individual, sin parámetros ni fragmentos.
  var ruta=location.pathname.replace(/index\.html$/,'');
  var urlPublica='https://iaenmiaula.com'+ruta;
  var encabezado=document.querySelector('h1');
  var titulo=(encabezado?encabezado.textContent:document.title).replace(/\s+/g,' ').trim();
  var mensaje=(titulo?titulo+'\n\n':'')+urlPublica;
  var whatsapp=enlace('whatsapp-compartir-flotante','https://wa.me/?text='+encodeURIComponent(mensaje),'Compartir este recurso por WhatsApp');
  whatsapp.innerHTML='<svg class="wa-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path fill="none" stroke="white" stroke-width="2.2" stroke-linejoin="round" d="M5 27l1.9-6.3A12 12 0 1 1 11.4 26L5 27Z"/><path fill="white" d="M12 9.7c-.5-1-1-.9-1.5-.9-.4 0-.9.2-1.3.7-.5.5-1.3 1.3-1.3 3.2 0 1.8 1.3 3.6 1.5 3.9.2.3 2.6 4.3 6.6 5.8 3.2 1.2 4 .8 4.7.7.8-.1 2.4-1 2.7-2 .3-.9.3-1.7.2-1.9-.1-.2-.4-.4-.9-.6l-2.8-1.4c-.5-.2-.8-.3-1.1.2l-1.3 1.6c-.2.3-.5.4-1 .1-1.5-.7-2.8-1.8-3.8-3.3-.4-.6.4-.9 1-1.8.2-.3.2-.6.1-.9L12 9.7Z"/></svg><span class="wa-flecha" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#128C4A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c0-5 3-7 10-7M8 2l4 4-4 4"/></svg></span>';
  grupo.appendChild(whatsapp);

  var youtube=enlace('youtube-suscripcion-flotante','https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1','Suscríbete al canal de YouTube de IA en mi aula');
  youtube.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 24" aria-hidden="true" focusable="false"><path d="M2 2 L20 12 L2 22 Z" fill="white"/></svg>';
  grupo.appendChild(youtube);
  document.body.appendChild(grupo);
})();
