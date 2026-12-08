/* Las entradas ya no muestran tarjetas de lecturas relacionadas. */
(function(){
  var caja=document.getElementById("relacionadas");
  if(caja)caja.remove();
  var bloque=document.getElementById("lecturas-relacionadas");
  if(bloque)bloque.remove();
})();
