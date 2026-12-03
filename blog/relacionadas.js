/* «Te puede servir también»: 3 entradas relacionadas al final de cada entrada.
   Al crear una entrada nueva: añádela a E y elige sus 3 relacionadas en R. */
(function(){
  var E={
    'bienvenida':['Lanzamiento','¿Por qué nace este blog?'],
    'primeros-prompts':['Empieza aquí','Tus primeros prompts para preparar clases con IA'],
    'ficha-de-tu-clase':['Empieza aquí','Haz que la IA te entreviste y crea la ficha de tu clase'],
    'clase-completa-con-ia':['Clase en 20 minutos','Preparo una clase completa con IA: los 6 prompts'],
    'planificar-la-semana':['Prompts','El prompt que uso cada semana para planificar mis clases'],
    'errores-con-la-ia':['Prompts','7 errores que me hacían perder tiempo con la IA (y el prompt que los evita)'],
    'kit-de-domingo':['Prompts','Kit de domingo: 25 prompts para preparar tu semana de clases en 1 hora'],
    'trabajo-hecho-con-ia':['IA con criterio','Revisa si un trabajo lo hizo la IA: mi método sin detectores'],
    'presentaciones-con-ia':['Prompts','Presentaciones con IA que no parecen hechas por IA']
  };
  var R={
    'bienvenida':['primeros-prompts','ficha-de-tu-clase','kit-de-domingo'],
    'primeros-prompts':['ficha-de-tu-clase','clase-completa-con-ia','errores-con-la-ia'],
    'ficha-de-tu-clase':['primeros-prompts','clase-completa-con-ia','planificar-la-semana'],
    'clase-completa-con-ia':['ficha-de-tu-clase','planificar-la-semana','kit-de-domingo'],
    'planificar-la-semana':['kit-de-domingo','clase-completa-con-ia','errores-con-la-ia'],
    'errores-con-la-ia':['primeros-prompts','ficha-de-tu-clase','trabajo-hecho-con-ia'],
    'kit-de-domingo':['planificar-la-semana','clase-completa-con-ia','ficha-de-tu-clase'],
    'trabajo-hecho-con-ia':['errores-con-la-ia','ficha-de-tu-clase','presentaciones-con-ia'],
    'presentaciones-con-ia':['clase-completa-con-ia','ficha-de-tu-clase','kit-de-domingo']
  };
  var yo=location.pathname.split('/').filter(Boolean)[0]||'';
  var lista=R[yo], caja=document.getElementById('relacionadas');
  if(!lista||!caja)return;
  var css=document.createElement('style');
  css.textContent='.relacionadas{margin:10px 0 44px}'+
  '.relacionadas .rel-label{font:600 13px Poppins,system-ui,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:#1F6F8B;margin:0 0 4px}'+
  '.relacionadas h2{font:800 clamp(24px,3.6vw,30px)/1.15 Poppins,system-ui,sans-serif;color:#1F6F8B;margin:0 0 16px}'+
  '.rel-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}'+
  '.rel{display:block;text-decoration:none;color:#1B2B34;background:#fff;border:2px solid #EFE3CC;border-radius:22px;padding:12px 12px 16px;box-shadow:0 10px 30px rgba(27,43,52,.07);transition:border-color .15s}'+
  '.rel:hover{border-color:#F26B5B}'+
  '.rel img{width:100%;height:auto;border-radius:14px;display:block}'+
  '.rel .tag{display:inline-block;margin:12px 4px 6px;font:600 12px Poppins,system-ui,sans-serif;color:#1F6F8B;border:2px solid #F2B544;border-radius:999px;padding:2px 10px}'+
  '.rel h3{font:600 17px/1.3 Poppins,system-ui,sans-serif;color:#1F6F8B;margin:0 4px}'+
  '@media (max-width:760px){.rel-grid{grid-template-columns:1fr}}';
  document.head.appendChild(css);
  function esc(t){return t.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  caja.className='relacionadas';
  caja.innerHTML='<p class="rel-label">Sigue leyendo</p><h2>Te puede servir también</h2><div class="rel-grid">'+
    lista.map(function(s){var e=E[s];return '<a class="rel" href="/'+s+'/"><img src="/img/blog/'+s+'.svg" alt="" width="400" height="250"><span class="tag">'+esc(e[0])+'</span><h3>'+esc(e[1])+'</h3></a>';}).join('')+'</div>';
})();
