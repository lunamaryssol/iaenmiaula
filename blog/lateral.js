/* Columna lateral de las entradas (solo en computador): «Sobre mí» y «Próximamente: talleres en vivo».
   Mismo contenido que la columna del blog (/blog/). En celular no se muestra.
   Al crear una entrada nueva: añade <script src="/blog/lateral.js"></script> antes de </body>. */
(function(){
  var main=document.querySelector('main.wrap');
  if(!main||main.querySelector('.lat-columnas'))return;
  var yo=location.pathname.split('/').filter(Boolean)[0]||'';

  var css=document.createElement('style');
  css.textContent=
  '.lat-columnas{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:36px;align-items:start}'+
  '.lat-principal{min-width:0}'+
  '.lat-aside{align-self:stretch;display:flex;flex-direction:column;gap:20px;margin-top:28px}'+
  '.lat-talleres{position:sticky;top:20px}'+
  '.lat-caja{background:#fff;border:2px solid #EFE3CC;border-radius:26px;padding:24px;box-shadow:0 10px 30px rgba(27,43,52,.07);font-family:Nunito,system-ui,sans-serif}'+
  '.lat-caja img{width:110px;height:110px;border-radius:50%;object-fit:cover;object-position:center 20%;border:4px solid #F2B544;display:block;margin-bottom:12px}'+
  '.lat-caja .lat-label{font:600 13px Poppins,system-ui,sans-serif;letter-spacing:2.5px;text-transform:uppercase;color:#1F6F8B;margin:0}'+
  '.lat-caja h2{font:800 24px/1.15 Poppins,system-ui,sans-serif;color:#1F6F8B;margin:4px 0 8px;letter-spacing:-.3px}'+
  '.lat-caja p{margin:0 0 10px;font-size:15.5px;line-height:1.55;color:#4A5A63}'+
  '.lat-caja p b{color:#1B2B34}'+
  '.lat-caja .lat-enlace{display:inline-block;margin-top:4px;font:800 15px Poppins,system-ui,sans-serif;color:#F26B5B;text-decoration:none}'+
  '.lat-caja .lat-enlace:hover{text-decoration:underline}'+
  '.lat-talleres{border:2.5px solid #F26B5B}'+
  '.lat-talleres h2{color:#F26B5B}'+
  '.lat-sello{display:inline-block;background:#F2B544;color:#1B2B34;font:600 13px Poppins,system-ui,sans-serif;padding:4px 12px;border-radius:999px}'+
  '.lat-talleres .lat-aviso{color:#1F6F8B;font-weight:700;margin:0}'+
  '@media (min-width:1000px){body.con-lateral header .wrap,body.con-lateral main.wrap,body.con-lateral footer .wrap{max-width:1280px}}'+
  '@media (max-width:999px){.lat-columnas{display:block}.lat-aside{display:none}}';
  document.head.appendChild(css);

  var cols=document.createElement('div');cols.className='lat-columnas';
  var principal=document.createElement('div');principal.className='lat-principal';
  while(main.firstChild)principal.appendChild(main.firstChild);

  var aside=document.createElement('aside');aside.className='lat-aside';aside.setAttribute('aria-label','Sobre mí y talleres');
  aside.innerHTML=
  '<section class="lat-caja lat-sobre">'+
    '<img src="/img/profe.jpg" alt="Luna, autora de IA en mi aula" width="480" height="480" loading="lazy">'+
    '<p class="lat-label">Sobre mí</p>'+
    '<h2>Hola, soy Luna</h2>'+
    '<p>Ingeniera de profesión y profe de tiempo completo en Medellín. La inteligencia artificial me apasiona y hoy es mi asistente para preparar clases.</p>'+
    '<p>Aquí te enseño, en palabras sencillas y en español, a usarla para que <b>prepares mejores clases en menos tiempo</b>.</p>'+
    (yo==='bienvenida'?'':'<a class="lat-enlace" href="/bienvenida/">Lee mi historia →</a>')+
  '</section>'+
  '<section class="lat-caja lat-talleres">'+
    '<span class="lat-sello">Próximamente</span>'+
    '<h2>Talleres en vivo</h2>'+
    '<p>Muy pronto empiezan mis talleres en vivo: aprendes conmigo, en directo y paso a paso, a usar la IA para preparar tus clases, y me haces tus preguntas.</p>'+
    '<p class="lat-aviso">Como ya estás en mi lista, te aviso por correo cuando abran.</p>'+
  '</section>';

  cols.appendChild(principal);cols.appendChild(aside);main.appendChild(cols);
  document.body.classList.add('con-lateral');
})();
