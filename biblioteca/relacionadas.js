/* Bloques FIJOS al final de cada entrada (se insertan solos donde esté <div id="relacionadas">):
   1) Robot + botón «Ver el video en YouTube» (sin título ni texto, pedido de Profe 4-dic). No sale en la bienvenida.
   2) «Sigue leyendo · Te puede servir también»: 3 entradas relacionadas.
   Al crear una entrada nueva: añádela a E y elige sus 3 relacionadas en R
   (si no está en R, se muestran 3 entradas cualesquiera distintas de ella). */
(function(){
  var E={
    'bienvenida':['Lanzamiento','¿Por qué nace IA en mi aula?'],
    'primeros-prompts':['Empieza aquí','Tus primeros prompts para preparar clases con IA'],
    'metodo_aula':['Empieza aquí','Método AULA: el primer paso para preparar tus clases con IA'],
    'clase-completa-con-ia':['Clase en 20 minutos','Preparo una clase completa con IA: los 6 prompts'],
    'planificar-la-semana':['Prompts','El prompt que uso cada semana para planificar mis clases'],
    'errores-con-la-ia':['Prompts','7 errores que me hacían perder tiempo con la IA (y el prompt que los evita)'],
    'kit-de-domingo':['Prompts','Kit de domingo: 25 prompts para preparar tu semana de clases en 1 hora'],
    'trabajo-hecho-con-ia':['IA con criterio','Revisa si un trabajo lo hizo la IA: mi método sin detectores'],
    'presentaciones-con-ia':['Prompts','Presentaciones con IA que no parecen hechas por IA'],
    'errores-de-tus-alumnos':['Prompts','Descubre en qué se van a equivocar tus alumnos antes de dar la clase']
  };
  var R={
    'bienvenida':['primeros-prompts','metodo_aula','kit-de-domingo'],
    'primeros-prompts':['metodo_aula','clase-completa-con-ia','errores-con-la-ia'],
    'metodo_aula':['primeros-prompts','clase-completa-con-ia','planificar-la-semana'],
    'clase-completa-con-ia':['metodo_aula','planificar-la-semana','kit-de-domingo'],
    'planificar-la-semana':['kit-de-domingo','clase-completa-con-ia','errores-con-la-ia'],
    'errores-con-la-ia':['primeros-prompts','metodo_aula','trabajo-hecho-con-ia'],
    'kit-de-domingo':['planificar-la-semana','clase-completa-con-ia','metodo_aula'],
    'trabajo-hecho-con-ia':['errores-con-la-ia','metodo_aula','presentaciones-con-ia'],
    'presentaciones-con-ia':['clase-completa-con-ia','metodo_aula','kit-de-domingo'],
    'errores-de-tus-alumnos':['metodo_aula','clase-completa-con-ia','kit-de-domingo']
  };
  var I={'metodo_aula':'ficha-de-tu-clase'};
  var yo=location.pathname.split('/').filter(Boolean)[0]||'';
  var caja=document.getElementById('relacionadas');
  if(!caja)return;
  /* El Método AULA es la preparación previa a los recursos prácticos. */
  if(yo && yo!=='metodo_aula' && yo!=='bienvenida'){
    var principal=document.querySelector('main.wrap');
    if(principal && !document.getElementById('metodo-aula-previo')){
      var aviso=document.createElement('section');aviso.id='metodo-aula-previo';aviso.className='bloque';
      aviso.setAttribute('aria-labelledby','metodo-aula-previo-titulo');
      aviso.innerHTML='<p class="label">ANTES DE UTILIZAR ESTE RECURSO</p><h2 id="metodo-aula-previo-titulo">Empieza por el <a class="metodo-aula-link" href="/r/h9f4x2m8/">Método AULA</a></h2><p>Cuando el prompt vaya a generar una clase, una actividad o un material para tus estudiantes, pega primero tu mapa de clase (<a href="/metodo_aula/">Método AULA</a>) en esa conversación. Después, pega el prompt. Si ya compartiste el mapa en ese chat, no hace falta repetirlo.</p><p><a href="/metodo_aula/"><b>Aprende el Método AULA →</b></a></p>';
      principal.insertBefore(aviso,principal.firstChild);
    }
  }
  var lista=R[yo]||Object.keys(E).filter(function(k){return k!==yo&&k!=='bienvenida';}).slice(-3).reverse();
  var css=document.createElement('style');
  css.textContent='.relacionadas{margin:10px 0 44px}'+
  '.relacionadas .rel-label{font:600 13px Poppins,system-ui,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:#000000;margin:0 0 4px}'+
  '.relacionadas h2{font:800 clamp(24px,3.6vw,30px)/1.15 Poppins,system-ui,sans-serif;color:#000000;margin:0 0 16px}'+
  '.rel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}'+
  '.rel{display:block;text-decoration:none;color:#000000;background:#fff;border:2px solid #000000;border-radius:22px;padding:12px 12px 16px;box-shadow:4px 4px 0 #4EC5C1;transition:border-color .15s}'+
  '.rel:hover{border-color:#000000}'+
  '.rel img{width:100%;height:auto;border-radius:14px;display:block}'+
  '.rel .tag{display:inline-block;margin:12px 4px 6px;font:600 12px Poppins,system-ui,sans-serif;color:#000000;border:2px solid #E5E338;border-radius:999px;padding:2px 10px}'+
  '.rel h3{font:600 17px/1.3 Poppins,system-ui,sans-serif;color:#000000;margin:0 4px}'+
  '@media (max-width:760px){.rel-grid{grid-template-columns:1fr}}';
  css.textContent+='.yt-fijo{background:none;border:0;color:#000000;padding:0;margin:44px 0 40px;display:grid;grid-template-columns:minmax(240px,45%) 1fr;gap:24px;align-items:stretch}'+
  '.yt-fijo img{width:100%;height:100%;min-height:240px;object-fit:contain;display:block}'+
  '.yt-fijo .yt-texto{display:flex;flex-direction:column;gap:22px;align-items:flex-start;justify-content:center}'+
  '.yt-fijo h2{font:800 28px/1.15 Poppins,system-ui,sans-serif;color:#000000;margin:0}'+
  '.yt-fijo h2 span{color:#000000}'+
  '.yt-fijo p{margin:0;max-width:540px;color:#000000;font-size:17px;line-height:1.6}'+
  '.yt-fijo .yt-btn{display:inline-block;text-align:center;background:#EC576B;color:#FFFFFF;font:800 17px/1.25 Poppins,system-ui,sans-serif;text-decoration:none;padding:10px 18px;min-height:44px;box-sizing:border-box;border-radius:999px;border:2px solid #000000;box-shadow:3px 3px 0 #000000}'+
  '.yt-fijo .yt-btn:hover{background:#EC576B;color:#FFFFFF}'+
  '@media (max-width:760px){.yt-fijo{grid-template-columns:1fr;gap:18px;padding:0}.yt-fijo img{height:auto;min-height:0;max-width:380px;margin:0 auto}.yt-fijo .yt-btn{width:100%;box-sizing:border-box}}';
  document.head.appendChild(css);
  var yt=document.createElement('section');
  yt.className='yt-fijo';
  yt.setAttribute('aria-label','Video en YouTube');
  yt.innerHTML='<img src="/img/iconos/robot-youtube.svg" alt="" width="260" height="220" loading="lazy">'+
    '<div class="yt-texto"><a class="yt-btn" href="https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1" target="_blank" rel="noopener">Ver el video en YouTube</a></div>';
  if(yo!=='bienvenida')caja.parentNode.insertBefore(yt,caja); /* En «Mi historia» (bienvenida) no va este bloque */
  function esc(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  caja.className='relacionadas';
  caja.innerHTML='<p class="rel-label">Sigue leyendo</p><h2>Te puede servir también</h2><div class="rel-grid">'+
    lista.map(function(s){var e=E[s];return '<a class="rel" href="/'+s+'/"><img src="/img/blog/'+(I[s]||s)+(["ficha-de-tu-clase","fichadeestilo","clase-completa-con-ia","errores-con-la-ia","errores-de-tus-alumnos","kit-de-domingo","planificar-la-semana","presentaciones-con-ia","primeros-prompts","trabajo-hecho-con-ia"].indexOf(I[s]||s)!==-1?'.png':'.svg')+'" alt="" width="400" height="250"><span class="tag">'+esc(e[0])+'</span><h3>'+esc(e[1])+'</h3></a>';}).join('')+'</div>';
})();
