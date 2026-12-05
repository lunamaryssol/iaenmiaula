/* Columna lateral de las entradas (solo en computador): «Próximamente: talleres en vivo», fijo a la derecha.
   «Sobre mí» va solo en la portada de la biblioteca (/biblioteca/), abajo. En celular no se muestra.
   Al crear una entrada nueva: añade <script src="/biblioteca/lateral.js"></script> antes de </body>. */
(function(){
  var main=document.querySelector('main.wrap');
  if(!main||main.querySelector('.lat-columnas'))return;

  var css=document.createElement('style');
  css.textContent=
  '.lat-columnas{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:36px;align-items:start}'+
  '.lat-principal{min-width:0}'+
  '.lat-aside{align-self:stretch;display:flex;flex-direction:column;gap:20px;margin-top:28px}'+
  '.lat-talleres{position:sticky;top:20px}'+
  '.lat-caja{background:#fff;border:2px solid #000000;border-radius:26px;padding:24px;box-shadow:4px 4px 0 #4EC5C1;font-family:Nunito,system-ui,sans-serif}'+
  '.lat-caja img{width:110px;height:110px;border-radius:50%;object-fit:cover;object-position:center 20%;border:4px solid #E5E338;display:block;margin-bottom:12px}'+
  '.lat-caja .lat-label{font:600 13px Poppins,system-ui,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:#000000;margin:0}'+
  '.lat-caja h2{font:800 24px/1.15 Poppins,system-ui,sans-serif;color:#000000;margin:4px 0 8px;letter-spacing:-.3px}'+
  '.lat-caja p{margin:0 0 10px;font-size:17px;line-height:1.55;color:#000000}'+
  '.lat-caja p b{color:#000000}'+
  '.lat-caja .lat-enlace{display:inline-block;margin-top:4px;font:800 15px Poppins,system-ui,sans-serif;color:#000000;text-decoration:none}'+
  '.lat-caja .lat-enlace:hover{text-decoration:underline}'+
  '.lat-talleres{border:2px solid #000000;box-shadow:4px 4px 0 #4EC5C1}'+
  '.lat-talleres h2{color:#000000}'+
  '.lat-sello{display:inline-block;background:#E5E338;color:#000000;font:600 13px Poppins,system-ui,sans-serif;padding:4px 12px;border-radius:999px}'+
  '.lat-talleres .lat-aviso{color:#000000;font-weight:700;margin:0}'+
  '@media (min-width:1000px){body.con-lateral header .wrap,body.con-lateral main.wrap,body.con-lateral footer .wrap{max-width:1280px}}'+
  '@media (max-width:999px){.lat-columnas{display:block}.lat-aside{display:none}}';
  document.head.appendChild(css);

  var cols=document.createElement('div');cols.className='lat-columnas';
  var principal=document.createElement('div');principal.className='lat-principal';
  while(main.firstChild)principal.appendChild(main.firstChild);

  var aside=document.createElement('aside');aside.className='lat-aside';aside.setAttribute('aria-label','Talleres en vivo');
  aside.innerHTML=
  '<section class="lat-caja lat-talleres">'+
    '<span class="lat-sello">Próximamente</span>'+
    '<h2>Talleres en vivo</h2>'+
    '<p>Muy pronto empiezan mis talleres en vivo: aprendes conmigo, en directo y paso a paso, a usar la IA para preparar tus clases, y me haces tus preguntas.</p>'+
    '<p class="lat-aviso">Como ya estás en mi lista, te aviso por correo cuando abran.</p>'+
  '</section>';

  cols.appendChild(principal);cols.appendChild(aside);main.appendChild(cols);
  document.body.classList.add('con-lateral');
})();
