# Publicación por correo · IA en mi aula

## Estado

El código de automatización está preparado, pero **no está activo todavía**. Requiere una configuración inicial en Zoho, Gmail y Google Apps Script que debe autorizar la propietaria de esas cuentas. No se modifica el Apps Script del formulario de registro ni la configuración DNS de la web.

## Flujo

1. Envías un correo a `publicar@iaenmiaula.com` con el asunto `[PUBLICAR] Título de la entrada`.
2. El correo se reenvía a la cuenta Gmail que ejecuta el proyecto independiente de Apps Script.
3. Apps Script guarda el borrador y las imágenes en una carpeta privada de Google Drive.
4. Recibes en `luna@iaenmiaula.com` un correo con el enlace privado para revisar.
5. El enlace abre una vista previa. **Abrir la vista previa no publica nada**. Debes pulsar «Aprobar y publicar».
6. El sistema sube las imágenes y la entrada a GitHub y añade una tarjeta a la portada de la web.
7. Recibes un correo de confirmación con la URL publicada.

La aprobación usa un token aleatorio, de un solo uso y con caducidad de siete días. El enlace del correo solo abre la vista previa; la publicación requiere una segunda acción en esa página para evitar que los escáneres automáticos de enlaces publiquen por accidente.

## Archivos

- `Code.gs`: automatización completa.
- `appsscript.json`: manifiesto con los permisos necesarios.

## Requisitos previos

- Cuenta Zoho `luna@iaenmiaula.com`.
- Alias de recepción `publicar@iaenmiaula.com` asociado al buzón de Zoho.
- Reenvío de los correos dirigidos a ese alias hacia `iaenmiaula@gmail.com`.
- Acceso a la cuenta Google `iaenmiaula@gmail.com` para crear un proyecto independiente de Apps Script.
- Token de GitHub de alcance limitado.

## Instalación

### 1. Configurar Zoho

En la administración de Zoho Mail:

1. Añade `publicar@iaenmiaula.com` como alias del buzón `luna@iaenmiaula.com` (o como dirección de recepción equivalente).
2. Configura el reenvío de los mensajes recibidos por ese buzón hacia `iaenmiaula@gmail.com`.
3. Completa la verificación del reenvío si Zoho la solicita.

No cambies los registros A, AAAA ni CNAME del dominio. No hace falta modificar DNS para este flujo si el alias se crea dentro del dominio que ya recibe correo en Zoho.

### 2. Crear un token de GitHub

En GitHub, crea un **Fine-grained personal access token** con estas restricciones:

- Resource owner: `lunamaryssol`.
- Repository access: solo `iaenmiaula`.
- Repository permissions: `Contents: Read and write`.
- No concedas permisos adicionales.
- Define una fecha de expiración y guarda el token de forma privada.

No pegues el token en el repositorio ni en un correo.

### 3. Crear el proyecto independiente de Apps Script

1. Inicia sesión en Google con `iaenmiaula@gmail.com`.
2. Abre https://script.google.com/ y crea un proyecto nuevo llamado `Publicaciones IA en mi aula`.
3. Sustituye el contenido de `Code.gs` por el código de este repositorio: `automatizacion-publicaciones/Code.gs`.
4. En **Configuración del proyecto → Propiedades del script**, crea:
   - Propiedad: `GITHUB_TOKEN`
   - Valor: el token de GitHub que acabas de crear.
5. Si vas a usar el manifiesto incluido, activa la opción para mostrar `appsscript.json` y sustituye su contenido por el archivo de este repositorio.
6. Guarda el proyecto.

Este debe ser un proyecto nuevo. **No pegues el código en el proyecto «Registro de docentes»**.

### 4. Publicar como aplicación web

1. Pulsa **Implementar → Nueva implementación**.
2. Tipo: **Aplicación web**.
3. Ejecutar como: **Yo**.
4. Quién tiene acceso: **Cualquier persona**.
5. Implementa y conserva la URL terminada en `/exec`.

La aplicación necesita acceso público al endpoint para abrir el enlace de aprobación. La acción de publicar sigue protegida por el token secreto, su caducidad y su uso único. No compartas los enlaces de aprobación.

### 5. Inicializar y autorizar

1. Selecciona la función `configurarSistema` y pulsa Ejecutar.
2. Autoriza los permisos de Gmail, Drive, Sheets y conexiones externas.
3. La función verifica el acceso a GitHub, crea una hoja privada de control, una carpeta privada de borradores y un activador que revisa el correo cada cinco minutos.

Implementa primero la aplicación web y después instala el activador para evitar que llegue un correo antes de que exista el enlace de aprobación.

### 6. Probar sin publicar

1. Ejecuta `probarConfiguracion` y revisa el registro de ejecución.
2. Ejecuta `crearPruebaDeFlujo`.
3. Abre el correo que llega a `luna@iaenmiaula.com`.
4. Pulsa «Revisar publicación».
5. En la vista previa, pulsa «Aprobar y publicar».

Esta prueba solo verifica la aprobación y el envío de confirmación. **No crea una entrada pública**.

### 7. Prueba real de extremo a extremo

Desde una de las direcciones autorizadas, envía a `publicar@iaenmiaula.com`:

- Asunto: `[PUBLICAR] Prueba real de publicación`
- Cuerpo: un párrafo de prueba.
- Adjunto: una imagen JPG o PNG.

Espera hasta cinco minutos, revisa el correo recibido en Zoho, abre la vista previa y aprueba. Verifica que se cree la entrada individual y su tarjeta en la portada de `https://iaenmiaula.com/`.

## Cómo enviar publicaciones a partir de entonces

- **Para:** `publicar@iaenmiaula.com`
- **Asunto:** `[PUBLICAR] Título de la publicación`
- **Cuerpo:** texto de la entrada. Se reconocen párrafos, títulos Markdown (`#`, `##`, `###`), listas con guiones y enlaces.
- **Adjuntos:** imágenes JPG, PNG, WEBP o GIF.

Se aceptan imágenes de hasta 5 MB cada una y 8 MB en total. Los archivos adjuntos que no sean imágenes no se publican.

Remitentes autorizados inicialmente:
- `luna@iaenmiaula.com`
- `iaenmiaula@gmail.com`
- `lunarawspanish@gmail.com`

Si envías desde otra dirección, añade esa dirección exacta a `ALLOWED_SENDERS` en `Code.gs` y actualiza el proyecto de Apps Script.

## Seguridad y límites

- Las imágenes y los borradores permanecen en una carpeta privada de Drive hasta que apruebes.
- El contenido aprobado se guarda en el repositorio público de GitHub y queda disponible en la web.
- La barrera de registro de la web actual funciona en el navegador; no es un control de acceso del lado del servidor. Por tanto, no publiques datos personales de estudiantes, información confidencial ni material que deba permanecer privado.
- El sistema no modifica el formulario, la hoja de registro existente, los registros DNS ni las publicaciones antiguas.
- Si GitHub falla durante la publicación, el borrador vuelve a estado pendiente y recibirás un aviso.
- El activador revisa los correos cada cinco minutos; no es instantáneo.
