# Publicación por correo · IA en mi aula

## Estado

El código está preparado en un proyecto independiente de Google Apps Script. Falta guardar el token de GitHub, desplegar la aplicación web e inicializar el flujo. No se modifica el Apps Script del formulario de registro ni la configuración DNS de la web.

## Flujo

1. Envía un correo a `iaenmiaula+publicar@gmail.com` con el asunto `[PUBLICAR] Título de la entrada`.
2. Apps Script guarda el borrador y las imágenes en una carpeta privada de Google Drive.
3. Recibes en `iaenmiaula@gmail.com` un correo con el enlace privado para revisar.
4. La vista previa no publica nada. Debes pulsar «Aprobar y publicar».
5. El sistema sube las imágenes y la entrada a GitHub y añade la publicación al feed RSS (`https://iaenmiaula.com/feed.xml`) con su título, fecha, resumen y enlace. El feed no incluye el contenido completo, para conservar el formulario de acceso de cada entrada. El dominio principal abre el formulario y, tras confirmar el correo, conduce al Método AULA.
6. Recibes un correo de confirmación con la URL publicada.

La aprobación usa un token aleatorio, de un solo uso y con caducidad de siete días. Abrir el enlace solo muestra la vista previa; publicar requiere una acción dentro de esa página para evitar publicaciones accidentales por escáneres de enlaces.

## Archivos

- `Code.gs`: automatización completa.
- `appsscript.json`: manifiesto con los permisos necesarios.
- Feed RSS público: [https://iaenmiaula.com/feed.xml](https://iaenmiaula.com/feed.xml).

## Configuración pendiente

- El alias Gmail `iaenmiaula+publicar@gmail.com` llega a la bandeja de `iaenmiaula@gmail.com`; no requiere crear un buzón ni configurar reenvío en Zoho.
- Usa el proyecto independiente de Apps Script creado en la cuenta `iaenmiaula@gmail.com`.
- Crea un Fine-grained personal access token de GitHub con propietario `lunamaryssol`, acceso solo al repositorio `iaenmiaula` y permiso `Contents: Read and write`. No lo pegues en el repositorio ni en un correo.
- Guarda el token como propiedad del script `GITHUB_TOKEN`.
- Despliega como aplicación web, ejecutada como tú y accesible para cualquier persona. El endpoint necesita acceso público para abrir el enlace de aprobación; la publicación requiere el token privado de un solo uso.
- Ejecuta `configurarSistema` para verificar GitHub, crear una hoja privada de control y una carpeta privada de borradores, e instalar la revisión del buzón cada cinco minutos.
- Ejecuta `probarConfiguracion` y luego `crearPruebaDeFlujo`. La prueba de flujo no crea una entrada pública.

## Cómo enviar publicaciones

- **Para:** `iaenmiaula+publicar@gmail.com`
- **Asunto:** `[PUBLICAR] Título de la publicación`
- **Cuerpo:** texto de la entrada. Se reconocen párrafos, títulos Markdown (`#`, `##`, `###`), listas con guiones y enlaces.
- **Adjuntos:** imágenes JPG, PNG, WEBP o GIF. Hasta 5 MB cada una y 8 MB en total. Otros adjuntos no se publican.

Avisos de aprobación, cancelación y publicación llegan a `iaenmiaula@gmail.com`.

Remitentes autorizados inicialmente:
- `luna@iaenmiaula.com`
- `iaenmiaula@gmail.com`
- `lunarawspanish@gmail.com`

Para autorizar otro remitente, añade su dirección exacta a `ALLOWED_SENDERS` en `Code.gs` y actualiza el proyecto.

## Seguridad y límites

- Los borradores e imágenes permanecen privados en Drive hasta la aprobación.
- El contenido aprobado se guarda en el repositorio público de GitHub y queda disponible en la web. No envíes datos personales de estudiantes, información confidencial ni material que deba permanecer privado.
- El sistema no modifica el formulario, la hoja de registro existente, los registros DNS ni las publicaciones antiguas.
- Si GitHub falla durante la publicación, el borrador vuelve a estado pendiente y recibirás un aviso.
- La revisión del buzón ocurre cada cinco minutos; no es instantánea.
