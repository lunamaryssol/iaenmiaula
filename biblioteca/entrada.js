(function () {
  if (document.querySelector('script[data-contador-visitas]')) return;
  var script = document.createElement('script');
  script.src = '/biblioteca/contador-visitas.js?v=1';
  script.setAttribute('data-contador-visitas', '');
  document.head.appendChild(script);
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
  if(!document.querySelector('link[href="/biblioteca/aviso.css?v=cierre-3"]')){
    var css=document.createElement('link');
    css.rel='stylesheet';css.href='/biblioteca/aviso.css?v=cierre-3';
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
    '<h2 id="aviso-talleres-titulo">Próximamente: talleres y cursos de IA para docentes</h2>'+
    '<p>Estamos preparando nuevas experiencias prácticas para ayudarte a integrar la inteligencia artificial en tus clases.</p>'+
    '<p class="aviso-talleres__nota">Como ya tenemos tu correo electrónico, serás de las primeras personas en recibir el aviso cuando abramos las inscripciones.</p>';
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
    '#acciones-flotantes-recurso a:focus-visible{outline:3px solid #000000;outline-offset:4px}'+
    '#youtube-suscripcion-flotante{width:64px;height:45px;border-radius:12px;background:#ff0000}'+
    '#youtube-suscripcion-flotante:hover{background:#d90000}'+
    '#youtube-suscripcion-flotante svg{display:block;width:21px;height:24px;flex:none}'+
    '#whatsapp-compartir-flotante{width:52px;height:52px;border-radius:50%;background:#25D366}'+
    '#whatsapp-compartir-flotante:hover{background:#1eae55}'+
    '#whatsapp-compartir-flotante .wa-logo{display:block;width:33px;height:33px;flex:none}'+
    '#whatsapp-compartir-flotante .wa-flecha{position:absolute;top:-5px;right:-5px;width:22px;height:22px;border-radius:50%;background:#fff;border:1.5px solid #128C4A;display:grid;place-items:center;box-shadow:0 1px 3px rgba(0,0,0,.12)}'+
    '#whatsapp-compartir-flotante .wa-flecha svg{width:14px;height:14px;display:block}'+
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

  var whatsapp=enlace('whatsapp-compartir-flotante',enlaceCompartirRecurso(),'Compartir este recurso por WhatsApp');
  whatsapp.innerHTML='<svg class="wa-logo" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="white" d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.198-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.372-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.273.297-1.04 1.016-1.04 2.479s1.065 2.875 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.262.489 1.694.626.712.227 1.36.195 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.999-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.002-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.886 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.893c0 2.096.547 4.142 1.588 5.946L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z"/></svg><span class="wa-flecha" aria-hidden="true"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" fill="none" stroke="#128C4A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2 13c0-5 3-7 10-7M8 2l4 4-4 4"/></svg></span>';
  grupo.appendChild(whatsapp);

  var youtube=enlace('youtube-suscripcion-flotante','https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1','Suscríbete al canal de YouTube de IA en mi aula');
  youtube.innerHTML='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 21 24" aria-hidden="true" focusable="false"><path d="M2 2 L20 12 L2 22 Z" fill="white"/></svg>';
  grupo.appendChild(youtube);
  document.body.appendChild(grupo);
})();

})();

/* Cargar la regla de enlaces del Método AULA en todos los recursos actuales y futuros. */
(function(){if(document.querySelector('script[data-metodo-aula]'))return;var s=document.createElement('script');s.src='/biblioteca/metodo-aula.js?v=1';s.setAttribute('data-metodo-aula','');document.head.appendChild(s);})();


/* Navegación a la revista digital y tres lecturas relacionadas por recurso. */
(function(){
  var match=location.pathname.match(new RegExp('^/r/([a-z0-9]{8})/(?:index[.]html)?$'));
  if(!match)return;
  var actual=match[1];
  if(document.getElementById('lecturas-relacionadas'))return;

  var E={
    'c2v7m9q4':{title:'Presentaciones con IA que no parecen hechas por IA',tag:'Materiales',image:'presentaciones-con-ia.webp'},
    'g4x9r2k7':{title:'Revisa si un trabajo lo hizo la IA: mi método sin detectores',tag:'Evaluación',image:'trabajo-hecho-con-ia.webp'},
    'h9f4x2m8':{title:'Método AULA: enséñale a la IA cómo es tu clase',tag:'Empieza aquí',image:'ficha-de-tu-clase.webp'},
    'k7m2q9x4':{title:'Prepara una clase completa con IA: los 6 prompts',tag:'Planificación',image:'clase-completa-con-ia.webp'},
    'n3q7v5c9':{title:'Kit de domingo: 25 prompts para preparar tu semana',tag:'Planificación',image:'kit-de-domingo.webp'},
    'p8v3n6t2':{title:'7 errores que me hacían perder tiempo con la IA',tag:'IA con criterio',image:'errores-con-la-ia.webp'},
    't5k8p3w6':{title:'El prompt que uso cada semana para planificar mis clases',tag:'Planificación',image:'planificar-la-semana.webp'},
    'w8n3f6p2':{title:'Tus primeros prompts para preparar clases con IA',tag:'Empieza aquí',image:'primeros-prompts.webp'},
    'x4c9m2f7':{title:'Descubre en qué se van a equivocar tus alumnos antes de la clase',tag:'Evaluación',image:'errores-de-tus-alumnos.webp'},
    'q8m4v2n7':{title:'99 códigos para crear y transformar imágenes con ChatGPT',tag:'Materiales',emoji:'🖼️'}
  };
  var R={
    'c2v7m9q4':['k7m2q9x4','h9f4x2m8','w8n3f6p2'],
    'g4x9r2k7':['x4c9m2f7','p8v3n6t2','h9f4x2m8'],
    'h9f4x2m8':['w8n3f6p2','k7m2q9x4','t5k8p3w6'],
    'k7m2q9x4':['h9f4x2m8','t5k8p3w6','n3q7v5c9'],
    'n3q7v5c9':['t5k8p3w6','k7m2q9x4','p8v3n6t2'],
    'p8v3n6t2':['h9f4x2m8','w8n3f6p2','g4x9r2k7'],
    't5k8p3w6':['n3q7v5c9','k7m2q9x4','h9f4x2m8'],
    'w8n3f6p2':['h9f4x2m8','k7m2q9x4','x4c9m2f7'],
    'x4c9m2f7':['g4x9r2k7','h9f4x2m8','k7m2q9x4'],
    'q8m4v2n7':['c2v7m9q4','k7m2q9x4','w8n3f6p2']
  };
  var lista=(R[actual]||[]).filter(function(id){return E[id];}).slice(0,3);
  if(lista.length!==3)return;

  var style=document.createElement('style');
  style.textContent=
    '.biblioteca-nav{display:inline-flex;align-items:center;gap:6px;margin-right:auto;padding:7px 12px;border:1.5px solid #000;border-radius:999px;color:#000;text-decoration:none;font:800 12px Nunito,system-ui,sans-serif;transition:box-shadow .16s,transform .16s}'+
    '.biblioteca-nav:hover{box-shadow:3px 3px 0 #4EC5C1;transform:translate(-1px,-1px)}'+
    '#lecturas-relacionadas{max-width:996px;margin:50px auto 38px;padding:30px 0 0;border-top:1.5px solid #000;font-family:Nunito,system-ui,sans-serif;color:#000}'+
    '#lecturas-relacionadas .lr-head{display:flex;align-items:end;justify-content:space-between;gap:18px;margin-bottom:18px}'+
    '#lecturas-relacionadas .lr-kicker{margin:0 0 5px;font:800 11px Nunito,system-ui,sans-serif;letter-spacing:2px;text-transform:uppercase;color:#000}'+
    '#lecturas-relacionadas h2{margin:0;font:800 clamp(24px,3.5vw,32px)/1.1 Poppins,system-ui,sans-serif;letter-spacing:-.7px;color:#000}'+
    '#lecturas-relacionadas .lr-all{flex:none;font:800 12px Nunito,system-ui,sans-serif;color:#000;text-decoration:underline;text-decoration-color:#EC576B;text-decoration-thickness:3px;text-underline-offset:4px}'+
    '#lecturas-relacionadas .lr-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}'+
    '#lecturas-relacionadas .lr-card{display:flex;flex-direction:column;min-width:0;text-decoration:none;color:#000;border:1.5px solid #000;background:#fff;box-shadow:4px 4px 0 #4EC5C1;transition:transform .16s,box-shadow .16s}'+
    '#lecturas-relacionadas .lr-card:hover{transform:translate(-2px,-2px);box-shadow:6px 6px 0 #E5E338}'+
    '#lecturas-relacionadas .lr-card img{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#fff;border-bottom:1px solid #000}'+
    '#lecturas-relacionadas .lr-emoji{display:grid;place-items:center;width:100%;aspect-ratio:16/9;background:#fff;border-bottom:1px solid #000;font-size:48px}'+
    '#lecturas-relacionadas .lr-card-body{padding:13px 14px 16px;display:flex;flex-direction:column;align-items:flex-start;flex:1}'+
    '#lecturas-relacionadas .lr-tag{display:inline-block;margin-bottom:8px;padding:3px 9px;border:1px solid #000;border-radius:999px;background:#4EC5C1;font:800 10px Nunito,system-ui,sans-serif;text-transform:uppercase;letter-spacing:.4px}'+
    '#lecturas-relacionadas .lr-card h3{margin:0;font:800 16px/1.25 Poppins,system-ui,sans-serif;color:#000}'+
    '#lecturas-relacionadas .lr-read{margin-top:12px;font:800 11px Nunito,system-ui,sans-serif;letter-spacing:1px;text-transform:uppercase;text-decoration:underline;text-decoration-color:#EC576B;text-decoration-thickness:2px;text-underline-offset:4px}'+
    '@media(max-width:760px){#lecturas-relacionadas .lr-head{align-items:flex-start;flex-direction:column}#lecturas-relacionadas .lr-grid{grid-template-columns:1fr}#lecturas-relacionadas .lr-card{display:grid;grid-template-columns:112px 1fr}#lecturas-relacionadas .lr-card img,#lecturas-relacionadas .lr-emoji{height:100%;min-height:112px;aspect-ratio:auto;border-bottom:0;border-right:1px solid #000}#lecturas-relacionadas .lr-card-body{padding:12px}#lecturas-relacionadas .lr-card h3{font-size:14px}}';
  document.head.appendChild(style);

  var nav=document.createElement('a');
  nav.className='biblioteca-nav';
  nav.href='/';
  nav.textContent='← Biblioteca completa';
  var top=document.querySelector('.top');
  if(top && !top.querySelector('.biblioteca-nav'))top.insertBefore(nav,top.firstChild);

  var section=document.createElement('section');
  section.id='lecturas-relacionadas';
  section.setAttribute('aria-labelledby','lecturas-relacionadas-title');
  section.innerHTML='<div class="lr-head"><div><p class="lr-kicker">Continúa explorando</p><h2 id="lecturas-relacionadas-title">También te puede servir</h2></div><a class="lr-all" href="/">Ver todas las publicaciones ↗</a></div><div class="lr-grid">'+
    lista.map(function(id){
      var item=E[id];
      return '<a class="lr-card" href="/r/'+id+'/">'+(item.image?'<img src="/img/blog/'+item.image+'" alt="" loading="lazy">':'<span class="lr-emoji" role="img" aria-label="Imagen">'+(item.emoji||'🖼️')+'</span>')+'<span class="lr-card-body"><span class="lr-tag">'+item.tag+'</span><h3>'+item.title+'</h3><span class="lr-read">Leer publicación ↗</span></span></a>';
    }).join('')+'</div>';

  var fichaCierre=document.querySelector('.aviso-ficha-wrap');
  var cierre=document.getElementById('cierre-editorial-recurso');
  var main=document.querySelector('main');
  var footer=document.querySelector('footer');
  if(fichaCierre && fichaCierre.parentNode)fichaCierre.parentNode.insertBefore(section,fichaCierre);
  else if(cierre && cierre.parentNode)cierre.parentNode.insertBefore(section,cierre);
  else if(main)main.appendChild(section);
  else if(footer)footer.parentNode.insertBefore(section,footer);
  else document.body.appendChild(section);
})();
