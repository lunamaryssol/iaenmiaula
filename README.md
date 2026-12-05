# IA en mi aula · Recursos individuales

- `index.html`: página de registro de iaenmiaula.com (nombre, correo y autorizaciones), con acceso a Sobre mí. Sin destino, no abre un recurso. Si el registro viene de un recurso, lo devuelve a esa entrada tras confirmar el guardado.
- Los recursos individuales se publican en `r/<identificador-aleatorio>/index.html`, sin catálogo público, sin navegación a otras entradas ni recomendaciones. El registro se comprueba en el navegador; no es seguridad real.
- Política de datos: `politica-tratamiento-datos.html`.
- Diseño: paleta «Confianza cálida», Poppins y Nunito.
- Cada recurso nuevo debe cargar `/biblioteca/entrada.js` antes de cerrar el body. Este archivo conserva los botones «Copiar prompt» e inserta automáticamente el único aviso común de próximos talleres y cursos **al final del contenido**, antes del pie de página. En fichas imprimibles, el aviso queda fuera de la hoja y no se imprime. El texto se mantiene en entrada.js y el estilo en aviso.css; no duplicar el aviso dentro del HTML ni utilizar lateral.js. Primero se entrega valor y después se anuncia la oferta. No colocar el aviso al inicio ni en un lateral.
- Los recursos pueden usar `/biblioteca/entrada.css` y el aviso carga su propia hoja de estilo si es necesario. Compartir únicamente la URL individual correspondiente al video.

- El mismo `/biblioteca/entrada.js` incorpora el botón flotante de YouTube en todos los recursos individuales después del registro, en la esquina inferior derecha (escritorio y móvil). Abre en otra pestaña `https://www.youtube.com/@i.a.para.profesores?sub_confirmation=1`, no se imprime y no debe duplicarse ni mostrarse en el formulario de registro.
