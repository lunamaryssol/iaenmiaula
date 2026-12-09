/* Evita mostrar la etiqueta editorial «Recurso individual» en entradas presentes o futuras. */
(function(){
  document.querySelectorAll('.marca').forEach(function(el){
    Array.prototype.slice.call(el.childNodes).forEach(function(node){
      if(node.nodeType === 3 && node.textContent.trim() === 'Recurso individual') node.remove();
    });
  });
})();

/* Consentimiento: solo en entradas abiertas, nunca en el formulario. */
(function(){
 if(window.top!==window||!/^\/r\/[a-z0-9]{8}\/(?:index\.html)?$/.test(location.pathname)||window.__iaCookieConsent)return;
 window.__iaCookieConsent=true;
 var key='iaenmiaula_cookies_v1',choice=null;
 function read(){try{var v=JSON.parse(localStorage.getItem(key));return v&&typeof v.stats==='boolean'&&Date.now()-v.date<15552000000?v:null;}catch(e){return null;}}
 function loadStats(){if(!choice||!choice.stats||document.querySelector('script[data-contador-visitas]'))return;var s=document.createElement('script');s.src='/biblioteca/contador-visitas.js?v=2';s.dataset.contadorVisitas='';document.head.appendChild(s);}
 function init(){
 if(document.documentElement.classList.contains('con-muro'))return;
 try{if(localStorage.getItem('iaenmiaula_registro')!=='ok')return;}catch(e){return;}
 if(document.getElementById('ia-cookie-panel'))return;
 choice=read();
 var css=document.createElement('style');css.textContent='#ia-cookie-panel{position:fixed;bottom:12px;left:12px;right:12px;max-width:620px;z-index:2147483647;background:#fff;color:#000;border:2px solid #000;border-radius:18px;padding:18px;box-shadow:0 5px 25px #0003;font:15px/1.45 Nunito,system-ui,sans-serif;max-height:85vh;overflow:auto}#ia-cookie-panel p{margin:8px 0}#ia-cookie-panel button,#ia-cookie-settings{font:700 14px Nunito,system-ui,sans-serif;color:#000;background:#fff;border:1.5px solid #000;border-radius:12px;padding:9px 12px;cursor:pointer}#ia-cookie-panel button:hover,#ia-cookie-settings:hover{background:#E5E338}#ia-cookie-panel button:focus-visible,#ia-cookie-settings:focus-visible{outline:3px solid #4EC5C1;outline-offset:2px}#ia-cookie-actions{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}#ia-cookie-settings{position:fixed;bottom:8px;left:8px;z-index:10001;font-size:12px;padding:5px 9px}#ia-cookie-panel[hidden],#ia-cookie-settings[hidden],#ia-cookie-custom[hidden]{display:none!important}';
 document.head.appendChild(css);
 var panel=document.createElement('section');panel.id='ia-cookie-panel';panel.setAttribute('aria-label','Preferencias de cookies');panel.innerHTML='<strong style="font-size:19px">🍪 Cookies y privacidad</strong><p>Usamos almacenamiento necesario para recordar tu registro y preferencias. Con tu permiso, usamos estadísticas de visitas para mejorar los recursos. Puedes rechazarlas sin perder el acceso.</p><p><a href="/politica-tratamiento-datos.html" target="_blank" rel="noopener">Política de tratamiento de datos</a></p><div id="ia-cookie-custom" hidden><p><label><input type="checkbox" checked disabled> Necesarias (siempre activas)</label></p><p><label><input id="ia-cookie-stats" type="checkbox"> Estadísticas de visitas (Busuanzi)</label></p><button type="button" data-c="save">Guardar preferencias</button></div><div id="ia-cookie-actions"><button type="button" data-c="yes">Aceptar todas</button><button type="button" data-c="no">Rechazar opcionales</button><button type="button" data-c="custom">Configurar cookies</button></div>';
 var settings=document.createElement('button');settings.id='ia-cookie-settings';settings.type='button';settings.textContent='🍪 Cookies';
 document.body.append(panel,settings);
 var custom=panel.querySelector('#ia-cookie-custom'),check=panel.querySelector('#ia-cookie-stats');
 function open(){panel.hidden=false;settings.hidden=true;custom.hidden=true;check.checked=!!(choice&&choice.stats);}
 function close(){panel.hidden=true;settings.hidden=false;}
 function save(yes){var revoke=choice&&choice.stats&&!yes;choice={stats:yes,date:Date.now()};try{localStorage.setItem(key,JSON.stringify(choice));}catch(e){}close();if(revoke){location.reload();return;}loadStats();}
 panel.addEventListener('click',function(e){var b=e.target.closest('button[data-c]');if(!b)return;switch(b.dataset.c){case 'yes':save(true);break;case 'no':save(false);break;case 'custom':custom.hidden=false;check.checked=!!(choice&&choice.stats);break;case 'save':save(check.checked);break;}});
 settings.addEventListener('click',open);
 if(choice){close();loadStats();}else open();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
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
function enlaceCompartirRecurso(){
  var ruta=location.pathname.replace(/index\.html$/,'');
  var urlPublica='https://iaenmiaula.com'+ruta;
  var encabezado=document.querySelector('h1');
  var titulo=(encabezado?encabezado.textContent:document.title).replace(/\s+/g,' ').trim();
  return 'https://wa.me/?text='+encodeURIComponent((titulo?titulo+'\n\n':'')+urlPublica);
}

/* Cierre editorial común para todos los recursos: compartir, reglas y talleres. */
(function(){
  if(!/^\/r\/[a-z0-9]{8}\/(?:index\.html)?$/.test(location.pathname))return;
  if(document.getElementById('cierre-editorial-recurso'))return;
  if(!document.querySelector('link[href="/biblioteca/aviso.css?v=revista-2"]')){
    var css=document.createElement('link');
    css.rel='stylesheet';css.href='/biblioteca/aviso.css?v=revista-2';
    document.head.appendChild(css);
  }
  var cierre=document.createElement('div');
  cierre.id='cierre-editorial-recurso';
  cierre.className='cierre-editorial-recurso';
  var compartir=document.createElement('section');
  compartir.className='compartir-recurso';
  compartir.setAttribute('aria-labelledby','compartir-recurso-titulo');
  compartir.innerHTML=
    '<img class="compartir-recurso__icono" src="/img/iconos/corazon.svg" width="48" height="48" alt="" loading="lazy">'+
    '<h2 id="compartir-recurso-titulo">¿Conoces a otro profe al que le vendría bien este recurso?</h2>'+
    '<p>Envíale el enlace por WhatsApp. Puede darle una idea útil para su próxima clase. 💛</p>';
  var boton=document.createElement('a');
  boton.className='compartir-recurso__whatsapp';
  boton.href=enlaceCompartirRecurso();
  boton.target='_blank';boton.rel='noopener noreferrer';
  boton.innerHTML='<svg class="wa-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="white" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.886 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.893c0 2.096.547 4.142 1.588 5.946L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg><span>Enviar por WhatsApp</span>';
  compartir.appendChild(boton);
  var reglas=document.createElement('section');
  reglas.className='reglas-comunes';
  reglas.setAttribute('aria-labelledby','reglas');
  reglas.innerHTML=
    '<p class="reglas-comunes__label">Antes de llevarlo a tu clase</p>'+
    '<h2 id="reglas">Mis 2 reglas de siempre</h2>'+
    '<div class="reglas-comunes__grid">'+
    '<div class="reglas-comunes__mini"><img src="/img/iconos/escudo.svg" alt="" width="72" height="72" loading="lazy"><h3>Protege a tu grupo</h3><p>Nunca pegues nombres, notas ni datos personales de tus estudiantes. Describe al grupo en general: la IA no necesita más.</p></div>'+
    '<div class="reglas-comunes__mini"><img src="/img/iconos/revisar.svg" alt="" width="72" height="72" loading="lazy"><h3>Revisa siempre</h3><p>La IA propone y a veces se equivoca, con mucha seguridad. Tú lees, compruebas y decides qué llega a tu clase.</p></div></div>';
  var aviso=document.createElement('section');
  aviso.className='aviso-talleres';
  aviso.setAttribute('aria-labelledby','aviso-talleres-titulo');
  aviso.innerHTML=
    '<p class="aviso-talleres__eyebrow">Novedades de IA en mi aula</p>'+
    '<h2 id="aviso-talleres-titulo">¿Quieres tener cada semana una idea de IA para llevar a tu aula?</h2>'+
    '<p>Cada semana te envío un correo breve, de unos 10 minutos de lectura, con lo que estoy probando de IA para preparar clases, crear actividades y adaptar materiales.</p>'+
    '<p>Ideas y recursos que puedes revisar, adaptar y poner en práctica con tus estudiantes. Así no tienes que buscar por dónde empezar: te lo comparto directamente en tu correo.</p>'+
    '<p>Déjame tu nombre y correo para recibir la revista digital.</p>'+
    '<div class="aviso-talleres__formulario">'+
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
          '<div class="mailrelay-field"><div class="form-group boolean optional subscriber_custom_fields_1"><div class="checkbox">'+
            '<input autocomplete="off" value="0" type="hidden" name="subscriber[custom_fields][1]">'+
            '<label class="boolean optional" for="subscriber_custom_fields_1"><input class="boolean optional" type="checkbox" value="1" name="subscriber[custom_fields][1]" id="subscriber_custom_fields_1"> Quiero recibir por correo ideas y recursos de IA para mis clases, e información sobre los cursos y talleres en vivo y otros recursos de IA en mi aula. Puedo darme de baja cuando quiera.</label>'+
          '</div></div></div>'+
          '<div class="mailrelay-field"><div class="custom-text-wrapper">Lee la Política de Tratamiento de Datos Personales. <a href="https://iaenmiaula.com/politica-tratamiento-datos.html" target="_blank" rel="noopener">Política de Tratamiento de Datos Personales</a></div></div>'+
          '<div class="submit-wrapper"><input type="submit" name="commit" value="Quiero recibir la revista" class="btn btn-primary" data-disable-with="Procesando"></div>'+
        '</div>'+
      '</form>'+
    '</div>';
  cierre.appendChild(compartir);cierre.appendChild(reglas);cierre.appendChild(aviso);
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
