/* Evita mostrar la etiqueta editorial «Recurso individual» en entradas presentes o futuras. */
(function(){
  document.querySelectorAll('.marca').forEach(function(el){
    Array.prototype.slice.call(el.childNodes).forEach(function(node){
      if(node.nodeType === 3 && node.textContent.trim() === 'Recurso individual') node.remove();
    });
  });
})();

/* Botones «Copiar prompt» de las entradas del blog: copian el texto del recuadro que tienen encima. */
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

/* Regla común de enlaces del Método AULA. */
(function(){if(document.querySelector('script[data-metodo-aula]'))return;var s=document.createElement('script');s.src='/biblioteca/metodo-aula.js?v=1';s.setAttribute('data-metodo-aula','');document.head.appendChild(s);})();
