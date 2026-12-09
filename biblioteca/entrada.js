/* Evita mostrar la etiqueta editorial «Recurso individual» en entradas presentes o futuras. */
(function(){
  document.querySelectorAll('.marca').forEach(function(el){
    Array.prototype.slice.call(el.childNodes).forEach(function(node){
      if(node.nodeType === 3 && node.textContent.trim() === 'Recurso individual') node.remove();
    });
  });
})();

/* Consentimiento: aviso en entradas y cambios desde la política de privacidad. */
(function(){
  'use strict';
  var path=location.pathname.replace(/index\.html$/,'');
  var isEntry=/^\/r\/[a-z0-9]{8}\/?$/.test(path);
  var isPolicy=path==='/politica-tratamiento-datos.html';
  if(window.top!==window||(!isEntry&&!isPolicy)||window.__iaCookieConsent)return;
  window.__iaCookieConsent=true;

  var key='iaenmiaula_cookies_v1';
  var choice=null;

  function parse(raw){
    try{
      var value=JSON.parse(raw);
      return value&&typeof value.stats==='boolean'&&typeof value.date==='number'&&Date.now()-value.date<15552000000?value:null;
    }catch(e){return null;}
  }
  function read(){
    try{return parse(localStorage.getItem(key));}catch(e){return null;}
  }
  function loadStats(){
    if(!isEntry||!choice||!choice.stats||document.querySelector('script[data-contador-visitas]'))return;
    var s=document.createElement('script');
    s.src='/biblioteca/contador-visitas.js?v=2';
    s.dataset.contadorVisitas='';
    document.head.appendChild(s);
  }

  function init(){
    if(isEntry){
      if(document.documentElement.classList.contains('con-muro'))return;
      try{if(localStorage.getItem('iaenmiaula_registro')!=='ok')return;}catch(e){return;}
    }
    if(document.getElementById('ia-cookie-panel'))return;
    choice=read();

    var css=document.createElement('style');
    css.textContent=
      '#ia-cookie-panel{position:fixed;bottom:12px;left:12px;right:12px;max-width:620px;z-index:2147483647;background:#fff;color:#000;border:2px solid #000;border-radius:18px;padding:18px;box-shadow:0 5px 25px #0003;font:15px/1.45 Nunito,system-ui,sans-serif;max-height:85vh;overflow:auto}' +
      '#ia-cookie-panel p{margin:8px 0}' +
      '#ia-cookie-panel button{font:700 14px Nunito,system-ui,sans-serif;color:#000;background:#fff;border:1.5px solid #000;border-radius:12px;padding:9px 12px;cursor:pointer}' +
      '#ia-cookie-panel button:hover{background:#E5E338}' +
      '#ia-cookie-panel button:focus-visible{outline:3px solid #4EC5C1;outline-offset:2px}' +
      '#ia-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}' +
      '#ia-cookie-panel[hidden],#ia-cookie-custom[hidden]{display:none!important}' +
      '@media(max-width:560px){#ia-cookie-panel{left:8px;right:8px;bottom:8px;padding:14px}#ia-cookie-actions{gap:6px}#ia-cookie-panel button{font-size:13px}}';
    document.head.appendChild(css);

    var panel=document.createElement('section');
    panel.id='ia-cookie-panel';
    panel.setAttribute('aria-label','Preferencias de cookies');
    panel.hidden=true;
    panel.innerHTML=
      '<strong style="font-size:19px">🍪 Cookies y privacidad</strong>' +
      '<p>Usamos almacenamiento necesario para recordar tu registro y preferencias. Con tu permiso, usamos estadísticas de visitas para mejorar los recursos. Puedes rechazarlas sin perder el acceso.</p>' +
      '<p><a href="/politica-tratamiento-datos.html" target="_blank" rel="noopener">Política de tratamiento de datos</a></p>' +
      '<div id="ia-cookie-custom" hidden>' +
        '<p><label><input type="checkbox" checked disabled> Necesarias (siempre activas)</label></p>' +
        '<p><label><input id="ia-cookie-stats" type="checkbox"> Estadísticas de visitas (Busuanzi)</label></p>' +
        '<button type="button" data-c="save">Guardar preferencias</button>' +
      '</div>' +
      '<div id="ia-cookie-actions">' +
        '<button type="button" data-c="yes">Aceptar todas</button>' +
        '<button type="button" data-c="no">Rechazar opcionales</button>' +
        '<button type="button" data-c="custom">Configurar cookies</button>' +
      '</div>';
    document.body.appendChild(panel);

    var custom=panel.querySelector('#ia-cookie-custom');
    var check=panel.querySelector('#ia-cookie-stats');

    function open(){
      choice=read();
      panel.hidden=false;
      custom.hidden=true;
      check.checked=!!(choice&&choice.stats);
    }
    function close(){panel.hidden=true;}
    function save(allowStats){
      var previous=choice;
      choice={stats:!!allowStats,date:Date.now()};
      try{localStorage.setItem(key,JSON.stringify(choice));}catch(e){}
      close();
      if(isEntry&&previous&&previous.stats&&!choice.stats){
        location.reload();
        return;
      }
      loadStats();
    }

    panel.addEventListener('click',function(e){
      var b=e.target.closest('button[data-c]');
      if(!b)return;
      switch(b.dataset.c){
        case 'yes':save(true);break;
        case 'no':save(false);break;
        case 'custom':
          custom.hidden=false;
          check.checked=!!(choice&&choice.stats);
          break;
        case 'save':save(check.checked);break;
      }
    });

    var policyLink=document.getElementById('ia-cookie-open-settings');
    if(policyLink){
      policyLink.addEventListener('click',function(e){
        e.preventDefault();
        open();
      });
    }

    if(choice){
      close();
      loadStats();
    }else if(isEntry){
      open();
    }else{
      close();
    }
  }

  window.addEventListener('storage',function(e){
    if(e.key!==key)return;
    var previous=parse(e.oldValue);
    choice=parse(e.newValue);
    if(isEntry&&previous&&previous.stats&&(!choice||!choice.stats)){
      location.reload();
      return;
    }
    loadStats();
  });

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();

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

(function(){
/* Ambos botones comparten la URL individual, sin parámetros ni fragmentos.
   El muro de cada recurso mantiene su identificador de destino y exige registro en el navegador. */
/* Cierre editorial común para todos los recursos: seguridad y captación de la revista digital. */
(function(){
  if(!/^\\/r\\/[a-z0-9]{8}\\/(?:index\\.html)?$/.test(location.pathname))return;
  if(document.getElementById('cierre-editorial-recurso'))return;
  if(!document.querySelector('link[href="/biblioteca/aviso.css?v=revista-5"]')){
    var css=document.createElement('link');
    css.rel='stylesheet';css.href='/biblioteca/aviso.css?v=revista-5';
    document.head.appendChild(css);
  }
  var cierre=document.createElement('div');
  cierre.id='cierre-editorial-recurso';
  cierre.className='cierre-editorial-recurso';
  var reglas=document.createElement('section');
  reglas.className='reglas-comunes';
  reglas.setAttribute('aria-label','Advertencias de seguridad para el aula');
  reglas.innerHTML=
    '<p class="reglas-comunes__linea"><span class="reglas-comunes__icono" aria-hidden="true">🛡️</span><span><strong>Protege a tu grupo:</strong> Nunca pegues nombres, notas ni datos personales de tus estudiantes. Describe al grupo en general: la IA no necesita más.</span></p>'+
    '<p class="reglas-comunes__linea"><span class="reglas-comunes__icono" aria-hidden="true">✔️</span><span><strong>Revisa siempre:</strong> La IA propone y a veces se equivoca, con mucha seguridad. Tú lees, compruebas y decides qué llega a tu clase.</span></p>';
  var aviso=document.createElement('section');
  aviso.className='aviso-talleres';
  aviso.setAttribute('aria-labelledby','aviso-talleres-titulo');
  aviso.innerHTML=
    '<div class="aviso-talleres__editorial">'+
      '<div class="aviso-talleres__marca">'+
        '<span class="aviso-talleres__logo-fondo"><img class="aviso-talleres__logo" src="/img/logo-iaenmiaula-3200.webp" alt="Logo de IA en mi aula" width="96" height="96" loading="lazy"></span>'+
        '<span class="aviso-talleres__marca-texto"><span class="aviso-talleres__marca-nombre">IA en mi aula</span><span class="aviso-talleres__marca-firma">DE MI AULA A LA TUYA</span></span>'+
      '</div>'+
      '<p class="aviso-talleres__eyebrow">REVISTA DIGITAL · EDICIÓN SEMANAL</p>'+
      '<h2 id="aviso-talleres-titulo">Una idea de IA para preparar mejores clases, <span>cada semana.</span></h2>'+
      '<p class="aviso-talleres__descripcion">Cada semana te envío una edición de unos 10 minutos de lectura con lo que estoy probando para planificar, crear actividades y adaptar materiales. Te comparto ideas y recursos que puedes ajustar a tu grupo, sin tecnicismos.</p>'+
      '<ul class="aviso-talleres__beneficios">'+
        '<li><span class="aviso-talleres__beneficio-icono" aria-hidden="true">💡</span><span>Ideas para preparar actividades más variadas y participativas.</span></li>'+
        '<li><span class="aviso-talleres__beneficio-icono" aria-hidden="true">📄</span><span>Recursos que puedes adaptar a tu materia y a tu grupo.</span></li>'+
        '<li><span class="aviso-talleres__beneficio-icono" aria-hidden="true">✔️</span><span>Criterios para revisar lo que propone la IA antes de llevarlo al aula.</span></li>'+
      '</ul>'+
      '<p class="aviso-talleres__firma">IA en mi aula. La IA de profe a profe.</p>'+
    '</div>'+
    '<div class="aviso-talleres__formulario">'+
      '<div class="aviso-talleres__formulario-cabecera">'+
        '<span class="aviso-talleres__sello">TU PRÓXIMA EDICIÓN</span>'+
        '<h3>Recibe la revista en tu correo</h3>'+
        '<p>Déjame tu nombre y correo para enviártela cada semana.</p>'+
      '</div>'+
      '<form class="simple_form form form-vertical" id="subscribe-form" action="https://iaenmiaula.ipzmarketing.com/f/tTE5v6-cOLU" accept-charset="UTF-8" method="post">'+
        '<input type="text" name="anotheremail" id="anotheremail" class="access-trap" tabindex="-1" autocomplete="new-password" aria-hidden="true">'+
        '<div class="signup-form-content">'+
          '<div class="mailrelay-field"><div class="form-group string optional subscriber_name">'+
            '<label class="control-label string optional" for="subscriber_name">Nombre</label>'+
            '<input class="form-control string optional" placeholder="Tu nombre" type="text" name="subscriber[name]" id="subscriber_name" required>'+
          '</div></div>'+
          '<div class="mailrelay-field"><div class="form-group email optional subscriber_email">'+
            '<label class="control-label email optional" for="subscriber_email">Correo electrónico</label>'+
            '<input class="form-control string email optional" placeholder="Tu correo electrónico" type="email" name="subscriber[email]" id="subscriber_email" required>'+
          '</div></div>'+
          '<div class="mailrelay-field"><div class="form-group boolean optional subscriber_custom_fields_2"><div class="checkbox">'+
            '<input autocomplete="off" value="0" type="hidden" name="subscriber[custom_fields][2]">'+
            '<label class="boolean optional" for="subscriber_custom_fields_2"><input class="boolean optional" type="checkbox" value="1" name="subscriber[custom_fields][2]" id="subscriber_custom_fields_2" required> Autorizo el tratamiento de mi nombre y correo para gestionar mi registro y acceso a los recursos de IA en mi aula, de acuerdo con la Política de Tratamiento de Datos Personales.</label>'+
          '</div></div></div>'+
          '<div class="mailrelay-field mailrelay-field--newsletter">'+
            '<p class="aviso-talleres__consent-title">Para recibir la revista semanal, marca esta casilla:</p>'+
            '<div class="form-group boolean optional subscriber_custom_fields_1"><div class="checkbox">'+
              '<input autocomplete="off" value="0" type="hidden" name="subscriber[custom_fields][1]">'+
              '<label class="boolean optional" for="subscriber_custom_fields_1"><input class="boolean optional" type="checkbox" value="1" name="subscriber[custom_fields][1]" id="subscriber_custom_fields_1"> Quiero recibir por correo ideas y recursos de IA para mis clases, e información sobre los cursos y talleres en vivo y otros recursos de IA en mi aula. Puedo darme de baja cuando quiera.</label>'+
            '</div></div>'+
          '</div>'+
          '<div class="mailrelay-field"><div class="custom-text-wrapper">Lee la Política de Tratamiento de Datos Personales. <a href="https://iaenmiaula.com/politica-tratamiento-datos.html" target="_blank" rel="noopener">Política de Tratamiento de Datos Personales</a></div></div>'+
          '<div class="submit-wrapper"><input type="submit" name="commit" value="Quiero recibir la próxima edición" class="btn btn-primary" data-disable-with="Procesando"></div>'+
        '</div>'+
      '</form>'+
      '<p class="aviso-talleres__microcopy">Una edición semanal. Sin spam. Puedes darte de baja cuando quieras.</p>'+
    '</div>';
  cierre.appendChild(reglas);cierre.appendChild(aviso);
  var anterior=document.querySelector('section[aria-labelledby="reglas"]');
  if(anterior)anterior.remove();
  var anteriorAviso=document.getElementById('aviso-talleres-titulo');
  if(anteriorAviso && anteriorAviso.closest('section'))anteriorAviso.closest('section').remove();
  var main=document.querySelector('main');
  if(main){main.appendChild(cierre);return;}
  var marco=document.querySelector('.marco');
  if(marco){
    var cont=document.createElement('div');
    cont.className='aviso-ficha-wrap';
    cont.appendChild(cierre);
    marco.insertAdjacentElement('afterend',cont);
    return;
  }
  var footer=document.querySelector('footer');
  if(footer)footer.insertAdjacentElement('beforebegin',cierre);
  else document.body.appendChild(cierre);
})();

/* Acción flotante común: suscripción a YouTube en todos los recursos individuales. */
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
    '#acciones-flotantes-recurso a:focus-visible{outline:3px solid #000000;outline-offset:4px}'+
    '#youtube-suscripcion-flotante{width:64px;height:45px;border-radius:12px;background:#ff0000}'+
    '#youtube-suscripcion-flotante:hover{background:#d90000}'+
    '#youtube-suscripcion-flotante svg{display:block;width:21px;height:24px;flex:none}'+
    '@media(max-width:600px){#acciones-flotantes-recurso{right:12px;bottom:12px;right:max(12px, env(safe-area-inset-right));bottom:max(12px, env(safe-area-inset-bottom))}#youtube-suscripcion-flotante{width:58px;height:44px}}'+
    '@media(prefers-reduced-motion:reduce){#acciones-flotantes-recurso a{transition:none}}'+
    '@media print{#acciones-flotantes-recurso{display:none!important}}'+
    'html.con-muro #acciones-flotantes-recurso{display:none!important}';
  document.head.appendChild(css);

  var grupo=document.createElement('div');
  grupo.id='acciones-flotantes-recurso';
  grupo.setAttribute('role','group');
  grupo.setAttribute('aria-label','Suscribirse al canal de YouTube');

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

  var youtube=enlace('youtube-suscripcion-flotante','https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1','Suscríbete al canal de YouTube de IA en mi aula');
  youtube.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 24" aria-hidden="true" focusable="false"><path d="M2 2 L20 12 L2 22 Z" fill="white"/></svg>';
  grupo.appendChild(youtube);
  document.body.appendChild(grupo);
})();

})();

/* Cargar la regla de enlaces del Método AULA en todos los recursos actuales y futuros. */
(function(){if(document.querySelector('script[data-metodo-aula]'))return;var s=document.createElement('script');s.src='/biblioteca/metodo-aula.js?v=1';s.setAttribute('data-metodo-aula','');document.head.appendChild(s);})();

/* La marca del encabezado es texto fijo, sin enlace a la página principal. */
(function(){
  document.querySelectorAll('a.ia-masthead__wordmark').forEach(function(a){
    var marca=document.createElement('div');
    marca.className=a.className;
    marca.innerHTML=a.innerHTML;
    a.parentNode.replaceChild(marca,a);
  });
})();
