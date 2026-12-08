(function(){
  function insertarEncabezado(){
    if(document.querySelector('.ia-masthead')) return;
    var contenedor=document.getElementById('appContent')||document.body;
    if(!contenedor) return;
    var encabezado=document.createElement('div');
    encabezado.className='ia-masthead';
    encabezado.setAttribute('role','banner');
    encabezado.innerHTML=
      '<div class="ia-masthead__inner">'+
        '<a class="ia-masthead__wordmark" href="/" aria-label="IA en mi aula, ir a la revista digital">IA en mi aula<span>IA PARA PROFESORES</span></a>'+
        '<div class="ia-masthead__right">'+
          '<span class="ia-masthead__dot" aria-hidden="true"></span>'+
          '<span>Revista digital</span>'+
        '</div>'+
      '</div>';
    contenedor.insertBefore(encabezado,contenedor.firstChild);
  }
  if(document.readyState==='loading'){
    document.addEventListener('DOMContentLoaded',insertarEncabezado,{once:true});
  }else{
    insertarEncabezado();
  }
})();