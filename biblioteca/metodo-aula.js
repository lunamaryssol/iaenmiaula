/* Regla global: cada mención visible de Método AULA enlaza a su recurso. */
(function(){
  if(window.__metodoAulaEnlaces)return;
  window.__metodoAulaEnlaces=true;
  var destino='/r/h9f4x2m8/';
  var omit='a,script,style,textarea,input,button,select,option,svg,template,noscript,[contenteditable="true"]';
  function texto(n){
    if(!n.parentElement || n.parentElement.closest(omit))return;
    var s=n.nodeValue,re=/\bMétodo[\s\u00a0]+AULA\b/gi,m,last=0,frag;
    while((m=re.exec(s))){
      if(!frag)frag=document.createDocumentFragment();
      frag.appendChild(document.createTextNode(s.slice(last,m.index)));
      var a=document.createElement('a');a.className='metodo-aula-link';a.href=destino;a.textContent=m[0];frag.appendChild(a);last=re.lastIndex;
    }
    if(frag){frag.appendChild(document.createTextNode(s.slice(last)));n.parentNode.replaceChild(frag,n);}
  }
  function revisar(root){
    if(root.nodeType===3){texto(root);return;}
    if(root.nodeType!==1)return;
    if(root.closest(omit))return;
    var walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),nodes=[],n;
    while((n=walker.nextNode()))nodes.push(n);
    nodes.forEach(texto);
  }
  function iniciar(){
    var css=document.createElement('style');
    css.textContent='a.metodo-aula-link{color:inherit;text-decoration:underline;text-underline-offset:.16em;text-decoration-thickness:.09em}a.metodo-aula-link:hover{text-decoration-thickness:.15em}a.metodo-aula-link:focus-visible{outline:2px solid #000;outline-offset:3px}';
    document.head.appendChild(css);
    revisar(document.body);
    if(window.MutationObserver)new MutationObserver(function(records){
      records.forEach(function(r){if(r.type==='characterData')texto(r.target);else r.addedNodes.forEach(revisar);});
    }).observe(document.body,{childList:true,subtree:true,characterData:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',iniciar,{once:true});else iniciar();
})();
