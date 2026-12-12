#!/usr/bin/env python3
"""Genera la portada de la revista (index.html) y su feed RSS con las entradas.

Uso (desde la raíz del repositorio):  python3 herramientas/portada.py

Lee cada r/<id>/index.html (título, fecha, tiempo de lectura, imagen y descripción)
y revista/portada.json (secciones, textos cortos, «Empieza aquí» e «Imprescindibles»).
También genera feed.xml para Mailrelay; las descripciones son resúmenes, no el contenido completo protegido.
Una entrada nueva aparece sola arriba al volver a ejecutar el script.
Los números permanentes se conservan en revista/numeros.json.
"""
import html, json, os, re, sys
from datetime import datetime, timezone
from email.utils import format_datetime

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
         'septiembre', 'octubre', 'noviembre', 'diciembre']


def leer(ruta):
    with open(os.path.join(RAIZ, ruta), encoding='utf-8') as f:
        return f.read()


def meta(s, patron):
    m = re.search(patron, s, re.S)
    return html.unescape(m.group(1)).strip() if m else ''


def datos_de(archivo):
    s = leer(archivo)
    titulo = meta(s, r'<title>(.*?)</title>')
    titulo = re.sub(r'\s*·\s*IA en mi aula\s*$', '', titulo)
    fecha = meta(s, r'"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})')
    small = meta(s, r'<small>(.*?)</small>')
    if not fecha:
        m = re.search(r'(\d{1,2}) de (\w+) de (\d{4})', small)
        if m and m.group(2).lower() in MESES:
            fecha = '%s-%02d-%02d' % (m.group(3), MESES.index(m.group(2).lower()) + 1, int(m.group(1)))
    minutos = meta(s, r'Lectura de (\d+) min')
    imagen = meta(s, r'property="og:image" content="([^"]+)"').replace('https://iaenmiaula.com', '')
    descripcion = meta(s, r'name="description" content="([^"]*)"')
    return dict(titulo=titulo, fecha=fecha, minutos=minutos, imagen=imagen, resumen=descripcion)


def miniatura(ruta):
    """Versión WebP de hasta 1280 px para tarjetas nítidas en la portada y relacionadas."""
    if not ruta.startswith('/img/') or ruta.endswith('.svg'):
        return ruta
    origen = os.path.join(RAIZ, ruta.lstrip('/'))
    nombre = os.path.splitext(os.path.basename(ruta))[0] + '.webp'
    destino_web = '/img/mini/' + nombre
    destino = os.path.join(RAIZ, destino_web.lstrip('/'))
    if os.path.isfile(destino) and os.path.getmtime(destino) >= os.path.getmtime(origen):
        return destino_web
    try:
        from PIL import Image
    except ImportError:
        return ruta
    if not os.path.isfile(origen):
        return ruta
    os.makedirs(os.path.dirname(destino), exist_ok=True)
    im = Image.open(origen)
    im.thumbnail((1280, 1280))
    im.save(destino, 'WEBP', quality=88, method=6)
    return destino_web


def fecha_larga(iso):
    a, m, d = iso.split('-')
    return '%d de %s de %s' % (int(d), MESES[int(m) - 1], a)


def entradas():
    cfg = json.loads(leer('revista/portada.json'))
    lista = []
    orden = list(cfg.get('entradas', {}).keys())
    for ident in sorted(os.listdir(os.path.join(RAIZ, 'r'))):
        archivo = 'r/%s/index.html' % ident
        if ident in cfg.get('excluir', []) or not os.path.isfile(os.path.join(RAIZ, archivo)):
            continue
        d = datos_de(archivo)
        if not d['fecha']:
            print('Aviso: %s no tiene fecha; no entra en la portada.' % ident, file=sys.stderr)
            continue
        d.update(id=ident, url='/r/%s/' % ident, seccion='Novedades', archivo=archivo)
        d.update(cfg.get('entradas', {}).get(ident, {}))
        lista.append(d)
    for extra in cfg.get('extra', []):
        d = datos_de(extra['archivo'])
        d.update(extra)
        lista.append(d)
    for e in lista:
        e['original'] = e['imagen']
        e['imagen'] = miniatura(e['imagen'])
    clave_orden = {i: n for n, i in enumerate(orden)}
    lista.sort(key=lambda e: (e['fecha'], -clave_orden.get(e['id'], 0)), reverse=True)
    return cfg, lista


def numerar(lista):
    """Conserva el identificador aunque una entrada cambie de fecha o se oculte."""
    ruta = 'revista/numeros.json'
    absoluta = os.path.join(RAIZ, ruta)
    existia = os.path.exists(absoluta)
    numeros = json.loads(leer(ruta)) if existia else {}
    if (any(type(n) is not int or n < 1 for n in numeros.values())
            or len(set(numeros.values())) != len(numeros)):
        raise ValueError('El registro contiene números de revista duplicados o inválidos.')
    siguiente = max(numeros.values(), default=0) + 1
    cambio = not existia
    for e in reversed(lista):
        if not e.get('oculta') and e['id'] not in numeros:
            numeros[e['id']] = siguiente
            siguiente += 1
            cambio = True
    for e in lista:
        e['numero'] = numeros.get(e['id'])
        if e['numero'] is None:
            continue
        # La portada y las entradas conservan sus textos y sus rutas existentes.
        e['titulo_original'] = e['titulo']
        e['titulo'] = '%d. %s' % (e['numero'], e['titulo'])
        archivo = e['archivo']
        pagina = leer(archivo)
        patron = r'(<h1\b[^>]*>)(?:<span class="revista-numero">\d+\. </span>)?'
        prefijo = '<span class="revista-numero">%d. </span>' % e['numero']
        nueva, total = re.subn(patron, lambda m: m.group(1) + prefijo, pagina, count=1)
        if total != 1:
            raise ValueError('Falta el título H1 de ' + archivo)
        if nueva != pagina:
            with open(os.path.join(RAIZ, archivo), 'w', encoding='utf-8') as f:
                f.write(nueva)
    if cambio:
        with open(absoluta, 'w', encoding='utf-8') as f:
            f.write(json.dumps(numeros, ensure_ascii=False, indent=2) + '\n')


E = html.escape


def img(e, clase, perezosa=True):
    return ('<a class="%s" href="%s" tabindex="-1" aria-hidden="true"><img src="%s" alt="" width="800" height="450" decoding="async"%s></a>'
            % (clase, E(e['url']), E(e['imagen']), ' loading="lazy"' if perezosa else ''))


def linea_fecha(e, corta=False):
    t = fecha_larga(e['fecha'])
    if e.get('minutos'):
        t += ' · %s min' % e['minutos'] if corta else ' · Lectura de %s min' % e['minutos']
    return t


def tarjeta(e):
    oculta = ' data-oculta="1" hidden' if e.get('oculta') else ''
    numero = ' data-numero="%d"' % e['numero'] if e.get('numero') else ''
    return (('<article class="pt-tarjeta" data-seccion="%s"' + oculta + numero + '>%s<p class="pt-etiqueta">%s</p>'
            '<h3><a href="%s">%s</a></h3><p class="pt-resumen">%s</p><p class="pt-fecha">%s</p></article>')
            % (E(e['seccion']), img(e, 'pt-tarjeta__img'), E(e['seccion']), E(e['url']), E(e['titulo']),
               E(e['resumen']), linea_fecha(e, True)))



def generar_feed(lista):
    """Genera un RSS público con resúmenes; no expone el contenido protegido."""
    publicaciones = [
        e for e in lista
        if e.get('url', '').startswith('/r/') and e.get('fecha')
    ]
    items = []
    for e in publicaciones:
        url = 'https://iaenmiaula.com' + e['url']
        fecha = datetime.strptime(e['fecha'], '%Y-%m-%d').replace(tzinfo=timezone.utc)
        pub_date = format_datetime(fecha, usegmt=True)
        resumen = e.get('resumen') or 'Ideas y recursos prácticos de IA para profesores.'
        items.append('\n'.join([
            '    <item>',
            '      <title>%s</title>' % E(e.get('titulo_original', e['titulo'])),
            '      <link>%s</link>' % E(url),
            '      <guid isPermaLink="true">%s</guid>' % E(url),
            '      <pubDate>%s</pubDate>' % pub_date,
            '      <description>%s</description>' % E(resumen),
            '      <category>IA para profesores</category>',
            '      <category>%s</category>' % E(e.get('seccion', 'Novedades')),
            '    </item>'
        ]))

    contenido = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
        '  <channel>',
        '    <title>IA en mi aula · Revista digital</title>',
        '    <link>https://iaenmiaula.com/</link>',
        '    <description>Ideas prácticas de inteligencia artificial para preparar mejores clases y en menos tiempo.</description>',
        '    <language>es-CO</language>',
        '    <atom:link href="https://iaenmiaula.com/feed.xml" rel="self" type="application/rss+xml" />',
        '    <lastBuildDate>%s</lastBuildDate>' % format_datetime(datetime.now(timezone.utc), usegmt=True)
    ]
    contenido.extend(items)
    contenido.extend(['  </channel>', '</rss>', ''])
    with open(os.path.join(RAIZ, 'feed.xml'), 'w', encoding='utf-8') as f:
        f.write('\n'.join(contenido))
    print('Feed RSS actualizado con %d publicaciones.' % len(publicaciones))


def generar():
    cfg, lista = entradas()
    ocultas = set(cfg.get('ocultas', []))
    for e in lista:
        e['oculta'] = e['id'] in ocultas
    numerar(lista)
    por_id = {e['id']: e for e in lista if not e['oculta']}
    visibles = [e for e in lista if not e['oculta']]
    nueva, siguientes = visibles[0], visibles[1:4]

    lateral = ''.join(
        '<li><a class="pt-lista__img" href="%s" tabindex="-1" aria-hidden="true"><img src="%s" alt="" width="264" height="148" decoding="async" loading="lazy"></a>'
        '<div><p class="pt-etiqueta">%s</p><h3><a href="%s">%s</a></h3><p class="pt-fecha">%s</p></div></li>'
        % (E(e['url']), E(e['imagen']), E(e['seccion']), E(e['url']), E(e['titulo']), linea_fecha(e, True))
        for e in siguientes)

    pasos = ''.join(
        '<li><a href="%s"><span class="pt-paso__n">%d</span><span class="pt-paso__txt"><strong>%s</strong>%s</span>'
        '<span class="pt-paso__ir" aria-hidden="true">→</span></a></li>'
        % (E(por_id[p['id']]['url']), n, E(por_id[p['id']]['titulo']), E(p['paso']))
        for n, p in enumerate(cfg.get('empieza_aqui', []), 1) if p['id'] in por_id)

    imprescindibles = ''.join(tarjeta(por_id[i]) for i in cfg.get('imprescindibles', []) if i in por_id)

    presentes = [s for s in cfg.get('secciones', []) if any(e['seccion'] == s for e in visibles)]
    presentes += sorted({e['seccion'] for e in visibles} - set(presentes) - {'Sobre mí'})
    filtros = '<button type="button" class="pt-filtro" aria-pressed="true" data-filtro="">Todas</button>' + ''.join(
        '<button type="button" class="pt-filtro" aria-pressed="false" data-filtro="%s">%s</button>' % (E(s), E(s))
        for s in presentes)
    todas = ''.join(tarjeta(e) for e in lista)

    ld = {"@context": "https://schema.org", "@type": "Blog", "name": "IA en mi aula",
          "url": "https://iaenmiaula.com/", "inLanguage": "es",
          "description": "Revista digital de IA para profesores de cualquier materia.",
          "blogPost": [{"@type": "BlogPosting", "headline": e['titulo'],
                        "url": "https://iaenmiaula.com" + e['url'], "datePublished": e['fecha']} for e in lista]}

    plantilla = leer('revista/portada-plantilla.html')
    reemplazos = {
        '{{JSONLD}}': json.dumps(ld, ensure_ascii=False),
        '{{NUEVA_IMG}}': img(dict(nueva, imagen=nueva['original']), 'pt-destacada__img'),
        '{{NUEVA_SECCION}}': E(nueva['seccion']),
        '{{NUEVA_URL}}': E(nueva['url']),
        '{{NUEVA_TITULO}}': E(nueva['titulo']),
        '{{NUEVA_RESUMEN}}': E(nueva['resumen']),
        '{{NUEVA_FECHA}}': linea_fecha(nueva),
        '{{LATERAL}}': lateral,
        '{{PASOS}}': pasos,
        '{{IMPRESCINDIBLES}}': imprescindibles,
        '{{FILTROS}}': filtros,
        '{{TODAS}}': todas,
        '{{TOTAL}}': str(len(visibles)),
    }
    for k, v in reemplazos.items():
        plantilla = plantilla.replace(k, v)
    with open(os.path.join(RAIZ, 'index.html'), 'w', encoding='utf-8') as f:
        f.write(plantilla)
    if '--sin-rss' not in sys.argv:
        generar_feed(lista)
    datos = [{k: e.get(k, '') for k in ('id', 'url', 'titulo', 'seccion', 'imagen', 'fecha', 'minutos', 'resumen', 'oculta', 'numero')} for e in lista]
    with open(os.path.join(RAIZ, 'revista/entradas.json'), 'w', encoding='utf-8') as f:
        json.dump(datos, f, ensure_ascii=False, indent=1)
    print('Portada lista con %d entradas visibles (%d solo en el buscador). La más nueva: %s' % (len(visibles), len(lista) - len(visibles), nueva['titulo']))


if __name__ == '__main__':
    generar()
