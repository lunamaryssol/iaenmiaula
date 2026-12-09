/**
 * IA en mi aula · Publicación por correo con aprobación
 * Proyecto independiente. No modifica el Apps Script del formulario de registro.
 *
 * Instalación: consulta README.md en esta carpeta.
 */
var PUB_CONFIG = {
  REPO: "lunamaryssol/iaenmiaula",
  BRANCH: "main",
  SITE_URL: "https://iaenmiaula.com",
  INBOUND_TO: "iaenmiaula+publicar@gmail.com",
  NOTIFY_TO: "iaenmiaula@gmail.com",
  ALLOWED_SENDERS: [
    "luna@iaenmiaula.com",
    "iaenmiaula@gmail.com",
    "lunarawspanish@gmail.com"
  ],
  MAX_IMAGE_BYTES: 5 * 1024 * 1024,
  MAX_TOTAL_IMAGE_BYTES: 8 * 1024 * 1024,
  TOKEN_TTL_DAYS: 7,
  PROCESSED_LABEL: "IA_PUBLICAR_PROCESADO",
  ERROR_LABEL: "IA_PUBLICAR_ERROR"
};

var QUEUE_HEADERS = [
  "id", "tokenHash", "estado", "fecha", "titulo",
  "draftFileId", "remitente", "gmailMessageId", "urlPublica", "fechaFinal"
];

/** Ejecutar una vez después de guardar GITHUB_TOKEN en las propiedades del proyecto. */
function configurarSistema() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("GITHUB_TOKEN")) {
    throw new Error("Falta la propiedad GITHUB_TOKEN. Añade un token de GitHub con permiso Contents: Read and write.");
  }

  var repo = githubRequest_("get", "/repos/" + PUB_CONFIG.REPO);
  if (!repo || !repo.full_name) throw new Error("No se pudo verificar el repositorio de GitHub.");

  var sheetId = props.getProperty("QUEUE_SHEET_ID");
  var folderId = props.getProperty("DRAFTS_FOLDER_ID");

  if (!sheetId) {
    var ss = SpreadsheetApp.create("IA en mi aula · Cola de publicaciones por correo");
    var sheet = ss.getSheets()[0];
    sheet.setName("Publicaciones");
    sheet.getRange(1, 1, 1, QUEUE_HEADERS.length).setValues([QUEUE_HEADERS]);
    sheet.setFrozenRows(1);
    sheetId = ss.getId();
    props.setProperty("QUEUE_SHEET_ID", sheetId);
  } else {
    var existing = SpreadsheetApp.openById(sheetId).getSheetByName("Publicaciones");
    if (!existing) throw new Error("No se encontró la hoja Publicaciones en la cola.");
    if (existing.getLastRow() === 0) existing.getRange(1, 1, 1, QUEUE_HEADERS.length).setValues([QUEUE_HEADERS]);
  }

  if (!folderId) {
    var folder = DriveApp.createFolder("IA en mi aula · Borradores de publicaciones");
    folderId = folder.getId();
    props.setProperty("DRAFTS_FOLDER_ID", folderId);
  } else {
    DriveApp.getFolderById(folderId);
  }

  ScriptApp.getProjectTriggers().forEach(function(trigger) {
    if (trigger.getHandlerFunction() === "revisarBandeja") ScriptApp.deleteTrigger(trigger);
  });
  ScriptApp.newTrigger("revisarBandeja").timeBased().everyMinutes(5).create();

  Logger.log("Configuración inicial correcta.");
  Logger.log("Repositorio: " + repo.full_name);
  Logger.log("Cola de publicaciones: https://docs.google.com/spreadsheets/d/" + sheetId + "/edit");
  Logger.log("Carpeta privada de borradores: https://drive.google.com/drive/folders/" + folderId);
  Logger.log("Siguiente paso: implementar como aplicación web y ejecutar probarConfiguracion().");
}

/** Revisión automática cada cinco minutos. */
function revisarBandeja() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(1000)) return;
  try {
    var processed = getOrCreateLabel_(PUB_CONFIG.PROCESSED_LABEL);
    var errors = getOrCreateLabel_(PUB_CONFIG.ERROR_LABEL);
    var query = "to:" + PUB_CONFIG.INBOUND_TO +
      " newer_than:14d subject:PUBLICAR -label:" + PUB_CONFIG.ERROR_LABEL + " -label:" + PUB_CONFIG.PROCESSED_LABEL;
    var threads = GmailApp.search(query, 0, 50);

    threads.forEach(function(thread) {
      var messages = thread.getMessages();
      var handled = false;
      messages.forEach(function(message) {
        if (message.isDraft()) return;
        var messageId = message.getId();
        if (findQueueRowByMessageId_(messageId)) return;

        var sender = extractEmail_(message.getFrom());
        if (PUB_CONFIG.ALLOWED_SENDERS.indexOf(sender) === -1) {
          MailApp.sendEmail({
            to: PUB_CONFIG.NOTIFY_TO,
            subject: "Correo no autorizado para publicar",
            body: "Se recibió un correo en " + PUB_CONFIG.INBOUND_TO +
              " desde " + sender + ". No se creó ninguna publicación."
          });
          handled = true;
          return;
        }

        try {
          crearBorradorDesdeCorreo_(message, sender);
          handled = true;
        } catch (err) {
          MailApp.sendEmail({
            to: PUB_CONFIG.NOTIFY_TO,
            subject: "No se pudo procesar un correo para publicar",
            body: "Remitente: " + sender + "\nAsunto: " + message.getSubject() +
              "\n\nMotivo: " + err.message +
              "\n\nNo se publicó nada. Corrige el problema y vuelve a enviar el correo."
          });
          thread.addLabel(errors);
          thread.markRead();
          handled = true;
        }
      });

      if (handled) {
        thread.addLabel(processed);
        thread.markRead();
      }
    });
  } finally {
    lock.releaseLock();
  }
}

/** Crea un borrador privado y envía la solicitud de aprobación a Zoho. */
function crearBorradorDesdeCorreo_(message, sender) {
  var title = cleanSubject_(message.getSubject());
  if (!title) throw new Error("El asunto está vacío. Escribe el título de la publicación en el asunto.");

  var body = (message.getPlainBody() || "").trim();
  if (!body) body = htmlToText_(message.getBody() || "");
  if (!body) throw new Error("El correo no contiene texto.");

  var attachments = message.getAttachments({ includeInlineImages: false });
  var images = [];
  var totalBytes = 0;
  var folder = DriveApp.getFolderById(PropertiesService.getScriptProperties().getProperty("DRAFTS_FOLDER_ID"));

  attachments.forEach(function(blob) {
    var mime = (blob.getContentType() || "").toLowerCase();
    if (mime.indexOf("image/") !== 0) return;
    if (["image/jpeg", "image/png", "image/webp", "image/gif"].indexOf(mime) === -1) {
      throw new Error("Formato de imagen no admitido: " + mime + ". Usa JPG, PNG, WEBP o GIF.");
    }
    var size = blob.getBytes().length;
    if (size > PUB_CONFIG.MAX_IMAGE_BYTES) throw new Error("Una imagen supera el límite de 5 MB.");
    totalBytes += size;
    if (totalBytes > PUB_CONFIG.MAX_TOTAL_IMAGE_BYTES) throw new Error("Las imágenes adjuntas superan el límite total de 8 MB.");

    var filename = safeFilename_(blob.getName() || ("imagen-" + (images.length + 1) + extensionForMime_(mime)));
    var saved = folder.createFile(blob.copyBlob().setName(filename));
    images.push({
      fileId: saved.getId(),
      filename: filename,
      mimeType: mime,
      size: size
    });
  });

  var id = Utilities.getUuid().replace(/-/g, "").slice(0, 12).toLowerCase();
  var token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  var draft = {
    id: id,
    title: title,
    body: body,
    sender: sender,
    createdAt: new Date().toISOString(),
    images: images,
    ignoredAttachments: attachments.length - images.length,
    testMode: false
  };

  var draftFile = folder.createFile("borrador_" + id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);
  var sheet = getQueueSheet_();
  sheet.appendRow([
    id, hashToken_(token), "PENDIENTE", new Date(), title,
    draftFile.getId(), sender, message.getId(), "", ""
  ]);

  enviarSolicitudAprobacion_(draft, token);
}

/** Muestra una vista previa. Abrir el enlace del correo NO publica nada. */
function doGet(e) {
  var id = e && e.parameter ? e.parameter.id : "";
  var token = e && e.parameter ? e.parameter.token : "";
  if (!id || !token) {
    return HtmlService.createHtmlOutput(
      "<main style='font:16px Arial;max-width:620px;margin:60px auto;padding:20px'>" +
      "<h2>Publicaciones · IA en mi aula</h2><p>Servicio de aprobación disponible.</p></main>"
    ).setTitle("IA en mi aula · Publicaciones");
  }

  var record = findQueueRow_(id);
  var check = validatePending_(record, token);
  if (check !== "OK") return simplePage_(check, "No se ha publicado nada.");

  var draft = loadDraft_(record.values[5]);
  var imageHtml = "";
  (draft.images || []).forEach(function(img) {
    var blob = DriveApp.getFileById(img.fileId).getBlob();
    var data = Utilities.base64Encode(blob.getBytes());
    imageHtml += "<figure style='margin:18px 0'><img style='max-width:100%;height:auto;border:1px solid #ddd;border-radius:12px' src='data:" +
      escapeHtml_(img.mimeType) + ";base64," + data + "' alt='" + escapeHtml_(img.filename) +
      "'><figcaption style='color:#666;font:13px Arial'>" + escapeHtml_(img.filename) + "</figcaption></figure>";
  });

  var webUrl = ScriptApp.getService().getUrl();
  var approvalNotice = draft.testMode
    ? "<p><b>Esta es una prueba técnica.</b> Al confirmarla no se publicará ninguna entrada en la web.</p>"
    : "<p><b>Revisa el texto y las imágenes antes de publicar.</b> Al aprobar, el contenido y las imágenes pasarán a ser públicos en iaenmiaula.com y en el repositorio GitHub.</p>";
  var approvalButton = draft.testMode ? "Confirmar prueba" : "Aprobar y publicar";
  var html = "<!doctype html><html lang='es'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>" +
    "<title>Revisar publicación · IA en mi aula</title>" +
    "<body style='margin:0;background:#fff;font:16px/1.6 Nunito,Arial,sans-serif;color:#000'>" +
    "<main style='max-width:760px;margin:32px auto;padding:24px'>" +
    "<p style='font-weight:bold;letter-spacing:2px;text-transform:uppercase;font-size:12px'>IA EN MI AULA · REVISIÓN EDITORIAL</p>" +
    "<h1 style='font:800 34px/1.1 Arial,sans-serif'>" + escapeHtml_(draft.title) + "</h1>" +
    "<p style='color:#555'>Borrador recibido el " + escapeHtml_(formatDate_(new Date(draft.createdAt))) + "</p>" +
    "<section style='border:2px solid #000;border-radius:18px;padding:22px;margin:24px 0'>" +
    textToHtml_(draft.body) + imageHtml + "</section>" +
    approvalNotice +
    "<form method='post' action='" + escapeHtml_(webUrl) + "' style='display:flex;gap:12px;flex-wrap:wrap;margin-top:24px'>" +
    "<input type='hidden' name='id' value='" + escapeHtml_(id) + "'>" +
    "<input type='hidden' name='token' value='" + escapeHtml_(token) + "'>" +
    "<button type='submit' name='action' value='approve' style='background:#EC576B;color:#fff;border:0;border-radius:999px;padding:14px 24px;font-weight:bold;font-size:16px;cursor:pointer'>" + approvalButton + "</button>" +
    "<button type='submit' name='action' value='cancel' style='background:#fff;color:#000;border:2px solid #000;border-radius:999px;padding:12px 24px;font-weight:bold;font-size:16px;cursor:pointer'>Cancelar publicación</button>" +
    "</form><p style='font-size:13px;color:#666;margin-top:30px'>Enlace privado de un solo uso. Caduca en siete días.</p>" +
    "</main></body></html>";
  return HtmlService.createHtmlOutput(html).setTitle("Revisar publicación · IA en mi aula");
}

/** Ejecuta la decisión solo cuando se pulsa un botón en la página de revisión. */
function doPost(e) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return simplePage_("Solicitud en curso", "Espera unos segundos y vuelve a abrir la vista previa.");
  try {
    return handleApprovalPost_(e);
  } finally {
    lock.releaseLock();
  }
}

function handleApprovalPost_(e) {
  var p = e && e.parameter ? e.parameter : {};
  var id = p.id || "";
  var token = p.token || "";
  var action = p.action || "";
  var record = findQueueRow_(id);
  var check = validatePending_(record, token);
  if (check !== "OK") return simplePage_(check, "No se ha realizado ninguna acción.");

  if (action === "cancel") {
    updateQueueStatus_(record.row, "CANCELADA");
    sendResultEmail_("Publicación cancelada", "El borrador «" + record.values[4] + "» se canceló. No se publicó en la web.");
    return simplePage_("Publicación cancelada", "El borrador se descartó. No se publicó nada en la web.");
  }
  if (action !== "approve") return simplePage_("Acción no reconocida", "No se ha realizado ninguna acción.");

  var draft = loadDraft_(record.values[5]);
  if (draft.testMode) {
    updateQueueStatus_(record.row, "PRUEBA_APROBADA");
    sendResultEmail_("Prueba de aprobación correcta", "La prueba de aprobación funcionó. No se creó ninguna publicación en la web.");
    return simplePage_("Prueba correcta", "La aprobación funcionó. Esta prueba no se publicó en la web.");
  }

  updateQueueStatus_(record.row, "PUBLICANDO");
  try {
    var url = publicarEnGitHub_(draft);
    updateQueuePublished_(record.row, url);
    try {
      sendResultEmail_("Publicación publicada en IA en mi aula", "Tu publicación ya está disponible:\n\n" + url);
    } catch (mailErr) {
      Logger.log("La publicación se completó, pero falló el correo de confirmación: " + mailErr.message);
    }
    return simplePage_("Publicación realizada", "Ya está publicada en IA en mi aula.", url);
  } catch (err) {
    updateQueueStatus_(record.row, "PENDIENTE");
    MailApp.sendEmail({
      to: PUB_CONFIG.NOTIFY_TO,
      subject: "Error al publicar en GitHub",
      body: "No se pudo completar la publicación «" + draft.title + "».\n\nMotivo: " + err.message +
        "\n\nEl borrador sigue pendiente. Puedes volver a abrir el enlace de aprobación."
    });
    return simplePage_("No se pudo publicar", "El borrador sigue pendiente. Motivo: " + err.message);
  }
}

/** Publica imágenes, entrada individual y tarjeta en la portada. */
function publicarEnGitHub_(draft) {
  if (!draft.slug) {
    draft.slug = Utilities.getUuid().replace(/-/g, "").slice(0, 8).toLowerCase();
    saveDraft_(draft);
  }
  var slug = draft.slug;
  var imagePaths = [];

  (draft.images || []).forEach(function(img, index) {
    var blob = DriveApp.getFileById(img.fileId).getBlob();
    var path = "img/publicaciones/" + slug + "/" + (index + 1) + "-" + safeFilename_(img.filename);
    githubPutFile_(path, Utilities.base64Encode(blob.getBytes()), "Añadir imagen para publicación " + slug, true);
    imagePaths.push("/" + path);
  });

  var description = makeDescription_(draft.body);
  var pagePath = "r/" + slug + "/index.html";
  var pageHtml = buildArticleHtml_(draft, slug, description, imagePaths);
  githubPutFile_(pagePath, Utilities.base64Encode(Utilities.newBlob(pageHtml, "text/html", "index.html").getBytes()),
    "Publicar entrada: " + draft.title, true);

  actualizarPortada_(draft.title, description, slug, imagePaths.length ? imagePaths[0] : "");
  actualizarFeed_(draft, slug, description);
  return PUB_CONFIG.SITE_URL + "/r/" + slug + "/";
}


/** Mantiene actualizado el RSS cuando se aprueba y publica una entrada nueva. */
function actualizarFeed_(draft, slug, description) {
  var file = githubGetFile_("feed.xml");
  var url = PUB_CONFIG.SITE_URL + "/r/" + slug + "/";
  var guid = "<guid isPermaLink=\"true\">" + escapeHtml_(url) + "</guid>";
  if (file.content.indexOf(guid) !== -1) return;

  var published = new Date(draft.createdAt);
  var item = [
    "    <item>",
    "      <title>" + escapeHtml_(draft.title) + "</title>",
    "      <link>" + escapeHtml_(url) + "</link>",
    "      " + guid,
    "      <pubDate>" + published.toUTCString() + "</pubDate>",
    "      <description>" + escapeHtml_(description) + "</description>",
    "      <category>IA para profesores</category>",
    "    </item>"
  ].join("\\n");

  var now = new Date().toUTCString();
  var updated = file.content.replace(/<lastBuildDate>[\\s\\S]*?<\\/lastBuildDate>/,
    "<lastBuildDate>" + now + "</lastBuildDate>");
  var firstItem = updated.indexOf("    <item>");
  if (firstItem === -1) throw new Error("No se encontró el punto de inserción en feed.xml.");
  updated = updated.slice(0, firstItem) + item + "\\n" + updated.slice(firstItem);

  githubPutFile_("feed.xml",
    Utilities.base64Encode(Utilities.newBlob(updated, "application/rss+xml", "feed.xml").getBytes()),
    "Actualizar feed RSS: " + draft.title, true);
}

/** Añade la nueva entrada a la portada sin reemplazar el contenido existente. */
function actualizarPortada_(title, description, slug, imageUrl) {
  var file = githubGetFile_("index.html");
  // El dominio raíz es una puerta de registro hacia Método AULA, no una portada pública.
  if (file.content.indexOf("IAENMIAULA_ROOT_REGISTRO_A_METODO_AULA") !== -1) return;
  if (file.content.indexOf('/r/' + slug + '/') !== -1) return;

  var html = file.content;
  if (html.indexOf('data-filter="novedades"') === -1) {
    var filterPos = html.indexOf('data-filter="criterio"');
    var buttonEnd = html.indexOf("</button>", filterPos);
    if (filterPos !== -1 && buttonEnd !== -1) {
      var chip = '\n      <button class="filter-chip" type="button" data-filter="novedades" aria-pressed="false">Novedades</button>';
      html = html.slice(0, buttonEnd + 9) + chip + html.slice(buttonEnd + 9);
    }
  }

  var safeTitle = escapeHtml_(title);
  var safeDescription = escapeHtml_(description);
  var imageMarkup = imageUrl
    ? '<img class="story__image" src="' + escapeHtml_(imageUrl) + '" alt="' + safeTitle + '" loading="lazy">'
    : '<div class="story__image" role="img" aria-label="Publicación nueva" style="display:grid;place-items:center;font-size:84px;background:#4EC5C1">📝</div>';
  var card = '\n    <article class="story" data-tags="novedades">' +
    '<a class="story__link" href="/r/' + slug + '/">' +
    '<div class="story__image-wrap">' + imageMarkup + '</div>' +
    '<div class="story__body"><div class="story__tags"><span class="story__tag story__tag--accent">Novedad</span></div>' +
    '<h2 class="story__title">' + safeTitle + '</h2>' +
    '<p class="story__description">' + safeDescription + '</p>' +
    '<span class="story__read">Leer publicación ↗</span></div></a></article>';

  var gridStart = html.indexOf('<section class="magazine-grid"');
  var featuredStart = html.indexOf('<article class="story story--featured"', gridStart);
  var featuredEnd = featuredStart === -1 ? -1 : html.indexOf("</article>", featuredStart);
  if (featuredEnd !== -1) {
    featuredEnd += 10;
    html = html.slice(0, featuredEnd) + card + html.slice(featuredEnd);
  } else {
    var gridEnd = html.indexOf("</section>", gridStart);
    if (gridEnd === -1) throw new Error("No se encontró el catálogo de publicaciones en index.html.");
    html = html.slice(0, gridEnd) + card + html.slice(gridEnd);
  }

  var count = (html.match(/<article class="story/g) || []).length;
  html = html.replace(/(<p class="result-count" id="result-count"[^>]*>)[\s\S]*?(<\/p>)/,
    "$1" + count + " publicaciones$2");

  githubPutFile_("index.html", Utilities.base64Encode(Utilities.newBlob(html, "text/html", "index.html").getBytes()),
    "Añadir publicación a la portada: " + title, true);
}

/** Plantilla de entrada compatible con el diseño y el muro de registro actuales. */
function buildArticleHtml_(draft, slug, description, imagePaths) {
  var date = formatDate_(new Date(draft.createdAt));
  var minutes = Math.max(1, Math.ceil((draft.body.split(/\s+/).length) / 200));
  var hero = imagePaths.length
    ? '<div class="robi portada"><img src="' + escapeHtml_(imagePaths[0]) + '" alt="' + escapeHtml_(draft.title) + '" loading="eager"></div>'
    : '<div class="robi portada" aria-hidden="true" style="display:grid;place-items:center;min-height:220px;background:#4EC5C1;border:2px solid #000;border-radius:28px;box-shadow:6px 6px 0 #000;font-size:120px">📝</div>';

  var extraImages = imagePaths.slice(1).map(function(path, i) {
    return '<figure style="margin:28px 0"><img src="' + escapeHtml_(path) +
      '" alt="Imagen ' + (i + 2) + ' de ' + escapeHtml_(draft.title) +
      '" loading="lazy" style="display:block;max-width:100%;height:auto;margin:auto;border-radius:18px;border:1px solid #000"><figcaption style="font-size:13px;color:#555;text-align:center">Imagen ' + (i + 2) + '</figcaption></figure>';
  }).join("");

  var content = textToHtml_(draft.body);
  var jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "headline": draft.title,
    "description": description,
    "url": PUB_CONFIG.SITE_URL + "/r/" + slug + "/",
    "datePublished": draft.createdAt,
    "inLanguage": "es",
    "author": {"@type": "Organization", "name": "IA en mi aula", "url": PUB_CONFIG.SITE_URL + "/"}
  }).replace(/</g, "\\u003c");

  var firstImage = imagePaths.length ? PUB_CONFIG.SITE_URL + imagePaths[0] : "";
  return '<!doctype html>\n<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<meta name="robots" content="noindex, nofollow"><title>' + escapeHtml_(draft.title) + ' · IA en mi aula</title>' +
    '<meta name="description" content="' + escapeHtml_(description) + '">' +
    '<link rel="canonical" href="' + PUB_CONFIG.SITE_URL + '/r/' + slug + '/">' +
    '<link rel="alternate" type="application/rss+xml" title="IA en mi aula · Revista digital" href="' + PUB_CONFIG.SITE_URL + '/feed.xml">' +
    '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>' +
    '<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">' +
    '<link rel="stylesheet" href="/biblioteca/entrada.css?v=neon-2"><link rel="stylesheet" href="/biblioteca/aviso.css?v=revista-5">' +
    '<link rel="stylesheet" href="/biblioteca/marca.css?v=neon-3"><link rel="stylesheet" href="/biblioteca/cabecera.css?v=3"><link rel="stylesheet" href="/biblioteca/interacciones.css?v=neon-2">' +
    (firstImage ? '<meta property="og:image" content="' + escapeHtml_(firstImage) + '"><meta name="twitter:image" content="' + escapeHtml_(firstImage) + '">' : '') +
    '<script type="application/ld+json">' + jsonLd + '</script>' +
    '<script>(function(){var ok=false;try{ok=localStorage.getItem("iaenmiaula_registro")==="ok";}catch(e){}if(!ok){document.documentElement.classList.add("con-muro");document.addEventListener("DOMContentLoaded",function(){for(var i=0,c=document.body.children;i<c.length;i++)c[i].setAttribute("inert","");var m=document.createElement("div");m.className="muro";m.innerHTML=\'<iframe src="/registro/?destino=' + slug + '&amp;muro=1" title="Regístrate para leer la entrada"></iframe>\';document.body.appendChild(m);});}})();</script>' +
    '</head><body class="contenido-registro"><div id="appContent"><div class="ia-masthead" role="banner"><div class="ia-masthead__inner"><div class="ia-masthead__wordmark">IA en mi aula<span>IA PARA PROFESORES</span></div><div class="ia-masthead__right"><span class="ia-masthead__dot" aria-hidden="true"></span><span>Revista digital</span></div></div></div><header><div class="wrap"><div class="top"><div class="marca"><small>' +
    escapeHtml_(date) + ' · Lectura de ' + minutes + ' min</small></div></div><div class="hero"><div><p class="kicker">Ideas prácticas para el aula</p><h1>' +
    escapeHtml_(draft.title) + '</h1><p class="lead">' + escapeHtml_(description) + '</p></div>' + hero +
    '</div></div></header><main class="wrap"><section class="bloque" aria-label="Contenido de la publicación">' +
    '<p class="label">Publicación</p>' + content + extraImages +
    '</section></main><footer><p>IA en mi aula. La IA de profe a profe.</p></footer></div>' +
    '<script src="/biblioteca/entrada.js?v=revista-6"></script></body></html>';
}

/** Convierte texto plano en HTML seguro con párrafos, títulos, listas y enlaces. */
function textToHtml_(text) {
  var lines = String(text || "").replace(/\r/g, "").split("\n");
  var out = [];
  var paragraph = [];
  var list = [];

  function flushParagraph() {
    if (!paragraph.length) return;
    out.push("<p>" + formatInline_(paragraph.join(" ")) + "</p>");
    paragraph = [];
  }
  function flushList() {
    if (!list.length) return;
    out.push("<ul>" + list.map(function(item) { return "<li>" + formatInline_(item) + "</li>"; }).join("") + "</ul>");
    list = [];
  }

  lines.forEach(function(line) {
    var value = line.trim();
    if (!value) {
      flushParagraph();
      flushList();
      return;
    }
    var heading = value.match(/^(#{1,3})\s+(.+)$/);
    var bullet = value.match(/^[-*•]\s+(.+)$/);
    if (heading) {
      flushParagraph(); flushList();
      var level = heading[1].length + 1;
      out.push("<h" + level + ">" + formatInline_(heading[2]) + "</h" + level + ">");
    } else if (bullet) {
      flushParagraph();
      list.push(bullet[1]);
    } else {
      flushList();
      paragraph.push(value);
    }
  });
  flushParagraph();
  flushList();
  return out.join("\n");
}

function formatInline_(value) {
  var safe = escapeHtml_(value);
  safe = safe.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
  safe = safe.replace(/(https?:\/\/[^\s<]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  return safe;
}

function htmlToText_(html) {
  return String(html || "").replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li)>/gi, "\n\n")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\n{3,}/g, "\n\n").trim();
}

function enviarSolicitudAprobacion_(draft, token) {
  var webUrl = ScriptApp.getService().getUrl();
  if (!webUrl) throw new Error("La aplicación web aún no está implementada. Implementa como aplicación web y vuelve a enviar el correo.");
  var link = webUrl + "?id=" + encodeURIComponent(draft.id) + "&token=" + encodeURIComponent(token);
  var snippet = draft.body.length > 900 ? draft.body.slice(0, 900) + "…" : draft.body;
  var imageList = (draft.images || []).length
    ? "<p><b>Imágenes adjuntas:</b> " + draft.images.map(function(img) { return escapeHtml_(img.filename); }).join(", ") + "</p>"
    : "<p><b>Imágenes:</b> no se adjuntaron.</p>";
  var html = "<div style='font:16px/1.6 Arial,sans-serif;color:#000;max-width:640px'>" +
    "<p style='font-size:12px;font-weight:bold;letter-spacing:2px'>IA EN MI AULA · PUBLICACIÓN PENDIENTE</p>" +
    "<h2 style='font-size:26px;line-height:1.2'>" + escapeHtml_(draft.title) + "</h2>" +
    "<p>Has recibido un borrador para revisar. Abrir la vista previa no publica el contenido.</p>" +
    "<div style='padding:18px;border:1px solid #ddd;border-radius:12px;white-space:normal'>" + textToHtml_(snippet) + imageList + "</div>" +
    "<p style='margin:24px 0'><a href='" + escapeHtml_(link) + "' style='display:inline-block;background:#EC576B;color:#fff;text-decoration:none;padding:13px 22px;border-radius:999px;font-weight:bold'>Revisar publicación</a></p>" +
    "<p style='font-size:13px;color:#666'>En la vista previa podrás aprobar o cancelar. El enlace caduca en siete días y es de un solo uso.</p></div>";
  MailApp.sendEmail({
    to: PUB_CONFIG.NOTIFY_TO,
    subject: "Revisar publicación: " + draft.title,
    body: "Revisa este borrador: " + link + "\n\n" + snippet,
    htmlBody: html,
    name: "IA en mi aula · Publicaciones"
  });
}

function crearPruebaDeFlujo() {
  var props = PropertiesService.getScriptProperties();
  if (!props.getProperty("QUEUE_SHEET_ID") || !props.getProperty("DRAFTS_FOLDER_ID")) {
    throw new Error("Ejecuta primero configurarSistema().");
  }
  var id = "test" + Utilities.getUuid().replace(/-/g, "").slice(0, 8);
  var token = Utilities.getUuid().replace(/-/g, "") + Utilities.getUuid().replace(/-/g, "");
  var draft = {
    id: id,
    title: "Prueba de automatización de publicaciones",
    body: "Esta es una prueba del circuito de aprobación de IA en mi aula.\n\nAl aprobar esta prueba, el sistema confirmará que el flujo funciona, pero **no publicará nada en la web**.",
    sender: PUB_CONFIG.NOTIFY_TO,
    createdAt: new Date().toISOString(),
    images: [],
    ignoredAttachments: 0,
    testMode: true
  };
  var folder = DriveApp.getFolderById(props.getProperty("DRAFTS_FOLDER_ID"));
  var file = folder.createFile("borrador_" + id + ".json", JSON.stringify(draft), MimeType.PLAIN_TEXT);
  getQueueSheet_().appendRow([id, hashToken_(token), "PENDIENTE", new Date(), draft.title, file.getId(), draft.sender, "TEST-" + id, "", ""]);
  enviarSolicitudAprobacion_(draft, token);
  Logger.log("Correo de prueba enviado a " + PUB_CONFIG.NOTIFY_TO + ". Ábrelo y aprueba o cancela; no se publicará contenido.");
}

/** Diagnóstico sin publicar ni enviar correos. */
function probarConfiguracion() {
  var props = PropertiesService.getScriptProperties();
  var checks = [];
  checks.push(["Token GitHub", !!props.getProperty("GITHUB_TOKEN")]);
  checks.push(["Cola de publicaciones", !!props.getProperty("QUEUE_SHEET_ID")]);
  checks.push(["Carpeta privada de borradores", !!props.getProperty("DRAFTS_FOLDER_ID")]);
  checks.push(["URL de aplicación web", !!ScriptApp.getService().getUrl()]);
  var repo = githubRequest_("get", "/repos/" + PUB_CONFIG.REPO);
  checks.push(["Acceso de lectura al repositorio", !!repo.full_name]);
  var pending = GmailApp.search("to:" + PUB_CONFIG.INBOUND_TO + " newer_than:14d", 0, 10).length;
  checks.push(["Correos recientes recibidos en la dirección de publicación", pending >= 0]);
  checks.forEach(function(item) { Logger.log((item[1] ? "OK · " : "PENDIENTE · ") + item[0]); });
  Logger.log("Correos encontrados en los últimos 14 días: " + pending);
  return checks;
}

function findQueueRow_(id) {
  var sheet = getQueueSheet_();
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(id)) return { row: i + 1, values: values[i] };
  }
  return null;
}

function findQueueRowByMessageId_(messageId) {
  var sheet = getQueueSheet_();
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][7]) === String(messageId)) return { row: i + 1, values: values[i] };
  }
  return null;
}

function validatePending_(record, token) {
  if (!record) return "No se encontró este borrador.";
  if (String(record.values[1]) !== hashToken_(token)) return "El enlace no es válido.";
  if (String(record.values[2]) !== "PENDIENTE") return "Este borrador ya fue procesado o no está pendiente.";
  var created = record.values[3] instanceof Date ? record.values[3] : new Date(record.values[3]);
  var age = Date.now() - created.getTime();
  if (!isFinite(age) || age > PUB_CONFIG.TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000) {
    updateQueueStatus_(record.row, "EXPIRADA");
    return "El enlace ha caducado. Envía de nuevo el correo para crear otro borrador.";
  }
  return "OK";
}

function updateQueueStatus_(row, status) {
  var sheet = getQueueSheet_();
  sheet.getRange(row, 3).setValue(status);
  sheet.getRange(row, 10).setValue(new Date());
}

function updateQueuePublished_(row, url) {
  var sheet = getQueueSheet_();
  sheet.getRange(row, 3).setValue("PUBLICADA");
  sheet.getRange(row, 9).setValue(url);
  sheet.getRange(row, 10).setValue(new Date());
}

function getQueueSheet_() {
  var id = PropertiesService.getScriptProperties().getProperty("QUEUE_SHEET_ID");
  if (!id) throw new Error("No se ha creado la cola. Ejecuta configurarSistema().");
  var sheet = SpreadsheetApp.openById(id).getSheetByName("Publicaciones");
  if (!sheet) throw new Error("No se encontró la hoja Publicaciones.");
  return sheet;
}

function loadDraft_(fileId) {
  return JSON.parse(DriveApp.getFileById(fileId).getBlob().getDataAsString("UTF-8"));
}

function saveDraft_(draft) {
  var record = findQueueRow_(draft.id);
  if (!record) throw new Error("No se encontró el registro del borrador.");
  DriveApp.getFileById(record.values[5]).setContent(JSON.stringify(draft));
}

function getOrCreateLabel_(name) {
  return GmailApp.getUserLabelByName(name) || GmailApp.createLabel(name);
}

function extractEmail_(from) {
  var match = String(from || "").match(/<([^>]+)>/);
  return String(match ? match[1] : from).trim().toLowerCase();
}

function cleanSubject_(subject) {
  return String(subject || "").replace(/^\s*\[PUBLICAR\]\s*/i, "").replace(/^\s*PUBLICAR:\s*/i, "").trim();
}

function safeFilename_(name) {
  var value = String(name || "imagen").replace(/[\/\\?%*:|"<>]/g, "-").replace(/\s+/g, "-");
  return value.slice(0, 100) || "imagen";
}

function extensionForMime_(mime) {
  return mime === "image/jpeg" ? ".jpg" : mime === "image/png" ? ".png" : mime === "image/webp" ? ".webp" : ".gif";
}

function makeDescription_(body) {
  return String(body || "").replace(/\s+/g, " ").trim().slice(0, 180) || "Ideas y recursos prácticos para profesores.";
}

function formatDate_(date) {
  return Utilities.formatDate(date, "America/Bogota", "dd/MM/yyyy");
}

function hashToken_(token) {
  var digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(token), Utilities.Charset.UTF_8);
  return Utilities.base64Encode(digest);
}

function escapeHtml_(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function simplePage_(title, message, url) {
  var link = url ? "<p><a href='" + escapeHtml_(url) + "'>Abrir publicación</a></p>" : "";
  return HtmlService.createHtmlOutput(
    "<!doctype html><html lang='es'><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'>" +
    "<body style='font:16px/1.6 Arial,sans-serif;max-width:620px;margin:60px auto;padding:20px;color:#000'>" +
    "<h1 style='font-size:28px'>" + escapeHtml_(title) + "</h1><p>" + escapeHtml_(message) + "</p>" + link +
    "<p style='color:#666;font-size:13px'>IA en mi aula. La IA de profe a profe.</p></body></html>"
  ).setTitle(title);
}

function sendResultEmail_(subject, body) {
  MailApp.sendEmail({
    to: PUB_CONFIG.NOTIFY_TO,
    subject: subject,
    body: body + "\n\nIA en mi aula. La IA de profe a profe.",
    name: "IA en mi aula · Publicaciones"
  });
}

/** Lee un archivo del repositorio. */
function githubGetFile_(path) {
  var apiPath = "/repos/" + PUB_CONFIG.REPO + "/contents/" + path.split("/").map(encodeURIComponent).join("/") +
    "?ref=" + encodeURIComponent(PUB_CONFIG.BRANCH);
  var result = githubRequest_("get", apiPath);
  var content = Utilities.newBlob(Utilities.base64Decode(String(result.content || "").replace(/\s/g, ""))).getDataAsString("UTF-8");
  return { content: content, sha: result.sha };
}

/** Crea o actualiza un archivo del repositorio. */
function githubPutFile_(path, base64Content, message, allowExisting) {
  var sha = null;
  if (allowExisting) {
    try { sha = githubGetFile_(path).sha; } catch (err) { sha = null; }
  }
  var payload = {
    message: message,
    content: base64Content,
    branch: PUB_CONFIG.BRANCH
  };
  if (sha) payload.sha = sha;
  var apiPath = "/repos/" + PUB_CONFIG.REPO + "/contents/" + path.split("/").map(encodeURIComponent).join("/");
  return githubRequest_("put", apiPath, payload);
}

function githubRequest_(method, path, payload) {
  var token = PropertiesService.getScriptProperties().getProperty("GITHUB_TOKEN");
  if (!token) throw new Error("Falta GITHUB_TOKEN en las propiedades del proyecto de Apps Script.");
  var options = {
    method: method,
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28"
    },
    muteHttpExceptions: true
  };
  if (payload) {
    options.contentType = "application/json";
    options.payload = JSON.stringify(payload);
  }
  var response = UrlFetchApp.fetch("https://api.github.com" + path, options);
  var status = response.getResponseCode();
  var text = response.getContentText();
  var data = {};
  try { data = JSON.parse(text); } catch (e) {}
  if (status < 200 || status >= 300) {
    var message = data && data.message ? data.message : text.slice(0, 400);
    throw new Error("GitHub respondió " + status + ": " + message);
  }
  return data;
}
