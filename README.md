# IA en mi aula · Registro y Comunidad

- `index.html`: página de registro en la raíz (iaenmiaula.com): nombre, correo y dos casillas de autorización. El formulario envía los datos a un Google Apps Script que los guarda en una hoja de Google. Al registrarse, la persona entra al blog «Profe al día» (`blog/`) o a la entrada que pidió con `/?destino=<carpeta>`. Cada entrada es una carpeta con su `index.html` (p. ej. `kit-de-domingo/`) y revisa en `localStorage` (`iaenmiaula_registro`) que el registro se haya hecho; si no, manda al formulario. Es un control de cortesía en el navegador, no seguridad real. `comunidad/` lleva directo a WhatsApp.
- Política de datos: `politica-tratamiento-datos.html`.
- Diseño con la identidad de IA en mi aula (paleta «Confianza cálida», Poppins y Nunito).
