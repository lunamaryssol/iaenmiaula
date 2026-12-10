/* Muro de registro de las entradas (/r/<id>/).
   Quien todavía no dejó nombre y correo ve solo el encabezado (etiqueta + título) nítido.
   Justo debajo aparece el formulario de registro, encima del resto de la entrada, que sigue borrosa.
   El texto completo sigue en la página (Google lo lee, marcado como contenido para registrados).
   Punto de corte: el primer encabezado (h2, o h1 si no hay h2) dentro de main;
   si una entrada no tiene encabezado, la tarjeta del primer «Copiar prompt», o si no hay, la primera tarjeta o sección.
   Se carga en el <head>, sin defer, para que el corte se haga antes de mostrar la página. */
(function(){
  'use strict';
  var html=document.documentElement;
  var ok=false;
  try{ok=localStorage.getItem('iaenmiaula_registro')==='ok';}catch(e){}
  if(ok){html.classList.remove('con-muro');return;}
  html.classList.add('con-muro');

  var m=location.pathname.match(/^\/r\/([a-z0-9]{8})\//);
  var destino=m?m[1]:'h9f4x2m8';

  var css=document.createElement('style');
  css.textContent=
    'html.con-muro main{position:relative;overflow:hidden}'+
    'html.con-muro .muro-tapado{filter:blur(9px);pointer-events:none;user-select:none;-webkit-user-select:none}'+
    'html.con-muro .cierre-editorial-recurso{display:none!important}'+
    '.muro-panel{position:absolute;left:0;right:0;z-index:20;padding:0 22px}'+
    '.muro-panel__caja{max-width:1180px;margin:0 auto;background:rgba(255,255,255,.9);border-radius:24px;padding:22px 0 8px;box-shadow:0 -30px 40px 10px rgba(255,255,255,.9)}'+
    '.muro-panel__aviso{margin:0 auto 4px;padding:0 28px;max-width:1180px;box-sizing:border-box;font:800 clamp(19px,2.4vw,24px)/1.3 Poppins,system-ui,sans-serif;color:#000;text-align:center}'+
    '.muro-panel__aviso span{background:linear-gradient(transparent 62%,#E5E338 62%,#E5E338 92%,transparent 92%)}'+
    '.muro-panel iframe{display:block;width:100%;height:760px;border:0;background:transparent;overflow:hidden}'+
    '.muro-fundido{position:absolute;left:0;right:0;bottom:0;height:140px;z-index:19;background:linear-gradient(rgba(255,255,255,0),#fff);pointer-events:none}'+
    '@media(max-width:680px){.muro-panel{padding:0 10px}.muro-panel__caja{padding-top:16px;border-radius:20px}.muro-panel__aviso{padding:0 14px}}'+
    '.muro-velo{position:absolute;left:0;right:0;bottom:0;z-index:18;pointer-events:none;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);background:linear-gradient(rgba(255,255,255,0),rgba(255,255,255,.35) 60px);-webkit-mask-image:linear-gradient(transparent,#000 8px);mask-image:linear-gradient(transparent,#000 8px)}'+
    '@media print{.muro-panel,.muro-fundido,.muro-velo{display:none}}';
  document.head.appendChild(css);

  function puntoDeCorte(main){
    var encabezado=main.querySelector('h2')||main.querySelector('h1');
    if(encabezado)return encabezado;
    var boton=main.querySelector('.btn.copiar');
    if(boton){
      var tarjeta=boton.closest('article.card');
      if(tarjeta)return tarjeta;
      var el=boton;
      while(el.parentElement&&el.parentElement!==main)el=el.parentElement;
      if(el.parentElement===main)return el;
    }
    return main.querySelector('article.card')||main.firstElementChild;
  }

  function montar(){
    if(document.querySelector('.muro-panel'))return;
    var main=document.querySelector('main');
    if(!main){return;}
    var corte=puntoDeCorte(main);
    if(!corte)return;

    /* Todo lo que viene después del corte, hasta el final de <main>, queda borroso e inactivo. */
    var tapados=[];
    var nodo=corte;
    while(nodo&&nodo!==main){
      for(var s=nodo.nextElementSibling;s;s=s.nextElementSibling){
        if(s.classList.contains('cierre-editorial-recurso'))continue;
        s.classList.add('muro-tapado');
        s.setAttribute('inert','');
        tapados.push(s);
      }
      nodo=nodo.parentElement;
    }

    var panel=document.createElement('div');
    panel.className='muro-panel';
    panel.innerHTML=
      '<div class="muro-panel__caja">'+
        '<p class="muro-panel__aviso"><span>Lo mejor viene ahora.</span> Regístrate en mi revista digital y sigue con el resto de los prompts, listos para copiar y pegar.</p>'+
        '<iframe src="/registro/?destino='+destino+'&amp;muro=linea" title="Regístrate para leer la entrada completa" scrolling="no"></iframe>'+
      '</div>';
    var fundido=document.createElement('div');
    fundido.className='muro-fundido';
    /* El difuminado empieza a mitad del último párrafo visible, para que se note que la entrada sigue. */
    var velo=document.createElement('div');
    velo.className='muro-velo';
    main.appendChild(velo);
    var textos=corte.querySelectorAll('p,li');
    var ultimo=null;
    for(var t=textos.length-1;t>=0;t--){if(textos[t].textContent.trim().length>40){ultimo=textos[t];break;}}
    main.appendChild(panel);
    main.appendChild(fundido);
    var iframe=panel.querySelector('iframe');

    function ajustarIframe(){
      try{
        var d=iframe.contentDocument;
        if(!d||!d.body)return;
        var g=d.getElementById('accessGate')||d.body;
        var alto=Math.ceil(g.scrollHeight);
        if(alto>100)iframe.style.height=alto+'px';
      }catch(e){}
    }
    function colocar(){
      ajustarIframe();
      var arribaMain=main.getBoundingClientRect().top;
      var finCorte=corte.getBoundingClientRect().bottom-arribaMain;
      var inicioVelo=finCorte;
      if(ultimo){
        var r=ultimo.getBoundingClientRect();
        var lineas=Math.max(1,Math.round(r.height/(parseFloat(getComputedStyle(ultimo).lineHeight)||24)));
        /* Con una sola línea, el difuminado empieza a mitad de esa línea; con varias, a partir de la mitad del párrafo. */
        inicioVelo=r.top-arribaMain+(lineas>1?Math.floor(lineas/2)*(r.height/lineas):r.height*0.45);
      }
      velo.style.top=Math.round(inicioVelo)+'px';
      panel.style.top=Math.round(finCorte+18)+'px';
      /* Se deja ver un poco del contenido borroso por debajo del formulario. */
      main.style.height=Math.round(finCorte+18+panel.offsetHeight+160)+'px';
    }
    iframe.addEventListener('load',function(){
      colocar();
      try{
        var d=iframe.contentDocument;
        if(d&&window.ResizeObserver){new ResizeObserver(colocar).observe(d.body);}
      }catch(e){}
      setTimeout(colocar,400);
    });
    window.addEventListener('resize',colocar);
    window.addEventListener('load',colocar);
    if(document.fonts&&document.fonts.ready)document.fonts.ready.then(colocar);
    colocar();
  }

  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',montar,{once:true});
  else montar();
})();
