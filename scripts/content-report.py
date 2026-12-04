#!/usr/bin/env python3
"""
Builds the content report spreadsheet from the inventory and the link check:

    pnpm payload run scripts/content-inventory.ts data/report/inventory.json
    python3 scripts/link-check.py http://localhost:3000 data/report/inventory.json data/report/links.json --external
    python3 scripts/content-report.py data/report/inventory.json data/report/links.json reports/informe-contenido.xlsx

Sheets: Resumen (formulas over the other sheets), Páginas (every document, ES/EN), Enlaces rotos
(internal 404s with the page they appear on), Redirecciones, Enlaces externos, Sitio antiguo.
"""
import collections
import json
import re
import sys
from datetime import datetime

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

INV, LINKS, OUT = sys.argv[1:4]
inv = json.load(open(INV))
data = json.load(open(LINKS))
pages, checks, links = data['pages'], data['checks'], data['links']

TYPE = {'route': 'Ruta fija', 'page': 'Página', 'post': 'Noticia', 'cycle': 'Ciclo', 'area': 'Área', 'procedure': 'Trámite',
        'blog': 'Blog', 'category': 'Categoría', 'project': 'Proyecto final'}
EN = {'translated': 'Traducida', 'title-only': 'Solo título', 'copy-of-es': 'Copia del español (sin traducir)',
      'missing': 'Sin versión EN (muestra español)', 'not-localized': 'No localizable'}

FONT = 'Arial'
HEAD = Font(name=FONT, bold=True, color='FFFFFF')
FILL = PatternFill('solid', start_color='1F3A5F')
BODY = Font(name=FONT, size=10)
LINK = Font(name=FONT, size=10, color='0563C1', underline='single')

wb = Workbook()


def sheet(title, headers, rows, widths, table=True, link_cols=()):
    ws = wb.create_sheet(title)
    ws.append(headers)
    for r in rows:
        ws.append(r)
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in ws[1]:
        c.font, c.fill, c.alignment = HEAD, FILL, Alignment(vertical='center', wrap_text=True)
    ws.row_dimensions[1].height = 30
    for row in ws.iter_rows(min_row=2):
        for c in row:
            c.font = LINK if c.column in link_cols and c.value else BODY
            if c.column in link_cols and isinstance(c.value, str) and c.value.startswith('/'):
                c.hyperlink = 'http://localhost:3000' + c.value
    ws.freeze_panes = 'A2'
    if table and rows:
        ref = f'A1:{get_column_letter(len(headers))}{len(rows) + 1}'
        t = Table(displayName=re.sub(r'\W', '', title), ref=ref)
        t.tableStyleInfo = TableStyleInfo(name='TableStyleLight9', showRowStripes=True)
        ws.add_table(t)
    return ws


def status(path):
    s = pages.get(path) or checks.get(path)
    return s['status'] if s else 'no comprobado'


# ── Páginas ──────────────────────────────────────────────────────────────
incoming = collections.Counter(t for s, k, t, _ in links if k == 'int' and s != t)
rows = []
for r in sorted(inv, key=lambda r: (list(TYPE).index(r['type']), r['url'])):
    en_url = '' if r['en'] == 'not-localized' else ('/en' + (r['url'] if r['url'] != '/' else ''))
    rows.append([
        TYPE[r['type']], r['id'], r['titleEs'], r['titleEn'] if r['en'] not in ('missing', 'not-localized') else '',
        'Sí', 'Sí' if r['en'] == 'translated' else ('Parcial' if r['en'] == 'title-only' else 'No'), EN[r['en']],
        r['url'], status(r['url']), en_url, status(en_url) if en_url else '', r.get('parent') or '',
        incoming[r['url']], 'Publicado' if r['status'] == 'published' else 'Borrador', (r.get('updatedAt') or '')[:10],
    ])
sheet('Páginas',
      ['Tipo', 'ID', 'Título ES', 'Título EN', 'Tiene ES', 'Tiene EN', 'Estado EN', 'URL ES', 'HTTP ES', 'URL EN', 'HTTP EN',
       'Padre / contenedor', 'Enlaces entrantes', 'Estado', 'Modificado'],
      rows, [13, 7, 48, 40, 9, 9, 30, 52, 9, 52, 9, 40, 11, 11, 12], link_cols=(8, 10))


# ── Enlaces rotos (internal 404/500) ─────────────────────────────────────
def cause(t):
    p = re.sub(r'^/en(?=/)', '', t)
    if p.startswith('/paperback'):
        return 'Revista Paperback: sitio WordPress aparte, no importado'
    if re.match(r'^/blog/(premios|proyectos)/', p):
        return 'URL antigua de WordPress con categoría; la entrada no existe en artediez.es'
    if p.startswith('/la-escuela-de-arte-numero-diez/secretaria/') or p.startswith('/acceso/'):
        return 'Slug antiguo de WordPress: la página se renombró y el enlace no se actualizó'
    if re.match(r'^/(interiores|blog)/[^/]+$', p):
        return 'Entrada inexistente en artediez.es (enlace muerto en el original)'
    return 'Destino inexistente'


broken, redirects = [], []
for s, k, t, text in links:
    if k != 'int':
        continue
    st = status(t)
    if st in (404, 500, 'error'):
        broken.append([s, t, st, cause(t), 'EN' if s.startswith('/en') else 'ES', text])
    elif st in (301, 302, 307, 308):
        loc = (pages.get(t) or checks.get(t) or {}).get('location', '')
        redirects.append([s, t, st, re.sub(r'^https?://[^/]+', '', loc), text])
broken = sorted({tuple(b) for b in broken}, key=lambda b: (b[3], b[1], b[0]))
redirects = sorted({tuple(b) for b in redirects}, key=lambda b: (b[1], b[0]))
sheet('Enlaces rotos', ['Página origen', 'Enlace roto', 'HTTP', 'Causa', 'Idioma', 'Texto del enlace'],
      broken, [60, 60, 8, 60, 8, 40], link_cols=(1, 2))
sheet('Redirecciones', ['Página origen', 'Enlace', 'HTTP', 'Redirige a', 'Texto del enlace'],
      redirects, [60, 55, 8, 55, 40], link_cols=(1, 2, 4))

# ── External links ───────────────────────────────────────────────────────
used = collections.defaultdict(set)
for s, k, t, _ in links:
    if k == 'ext':
        used[t].add(re.sub(r'^/en(?=/|$)', '', s) or '/')


def verdict(st):
    if st == 'old-site':
        return 'Sitio antiguo (no comprobado)'
    if st == 'error':
        return 'Roto (no responde)'
    if st in (401, 403, 429, 999):
        return 'Incierto (bloquea bots)'
    if isinstance(st, int) and st >= 400:
        return 'Roto'
    if isinstance(st, int) and 300 <= st < 400:
        return 'Redirige'
    return 'OK' if st == 200 else 'No comprobado'


ext_rows, old_rows = [], []
for t, srcs in sorted(used.items(), key=lambda x: -len(x[1])):
    c = checks.get(t, {'status': 'no comprobado', 'location': ''})
    row = [t, c['status'], verdict(c['status']), str(c['location'])[:200], len(srcs), sorted(srcs)[0]]
    (old_rows if c['status'] == 'old-site' else ext_rows).append(row)
ext_rows.sort(key=lambda r: (['Roto', 'Roto (no responde)', 'Incierto (bloquea bots)', 'Redirige', 'OK'].index(r[2]) if r[2] in ['Roto', 'Roto (no responde)', 'Incierto (bloquea bots)', 'Redirige', 'OK'] else 9, -r[4]))
sheet('Enlaces externos', ['URL', 'HTTP', 'Veredicto', 'Redirige a / error', 'Páginas que lo usan', 'Ejemplo de página'],
      ext_rows, [70, 9, 24, 50, 12, 55], link_cols=(6,))
sheet('Sitio antiguo', ['URL en artediez.es', 'HTTP', 'Veredicto', 'Nota', 'Páginas que lo usan', 'Ejemplo de página'],
      [[r[0], '', 'Pendiente de migrar', 'PDF o imagen no descargable (anti-bot); falta la copia de wp-content/uploads' if re.search(r'\.(pdf|jpe?g|png|gif|docx?)$', r[0], re.I) else 'Página del sitio antiguo', r[4], r[5]] for r in old_rows],
      [70, 6, 20, 60, 12, 55], link_cols=(6,))

# ── Resumen (formulas over the sheets above) ─────────────────────────────
ws = wb['Sheet']
ws.title = 'Resumen'
wb.move_sheet('Resumen', -(len(wb.sheetnames) - 1))
B = Font(name=FONT, bold=True)
ws['A1'] = 'Informe de contenido · artediez-web'
ws['A1'].font = Font(name=FONT, bold=True, size=14)
ws['A2'] = f'Generado {datetime.now():%Y-%m-%d %H:%M} desde la base de datos local y un rastreo del build de producción. Las cifras se calculan con fórmulas sobre las otras hojas.'
ws['A2'].font = Font(name=FONT, italic=True, size=9, color='666666')

ws['A4'], ws['A4'].font = 'Cobertura de idiomas por tipo', B
types = list(TYPE.values())
statuses = list(EN.values())
hdr = ['Tipo', 'Total'] + statuses
for i, h in enumerate(hdr, 1):
    c = ws.cell(5, i, h)
    c.font, c.fill, c.alignment = HEAD, FILL, Alignment(wrap_text=True, vertical='center')
ws.row_dimensions[5].height = 45
n = len(rows) + 1
for j, t in enumerate(types):
    r = 6 + j
    ws.cell(r, 1, t).font = BODY
    ws.cell(r, 2, f"=COUNTIF('Páginas'!$A$2:$A${n},A{r})").font = BODY
    for k, s in enumerate(statuses):
        col = get_column_letter(3 + k)
        ws.cell(r, 3 + k, f"=COUNTIFS('Páginas'!$A$2:$A${n},$A{r},'Páginas'!$G$2:$G${n},{col}$5)").font = BODY
tot = 6 + len(types)
ws.cell(tot, 1, 'Total').font = B
for k in range(2, 3 + len(statuses)):
    col = get_column_letter(k)
    ws.cell(tot, k, f'=SUM({col}6:{col}{tot - 1})').font = B
ws.cell(tot + 1, 1, '% del total').font = BODY
for k in range(3, 3 + len(statuses)):
    col = get_column_letter(k)
    c = ws.cell(tot + 1, k, f'=IF($B${tot}=0,0,{col}{tot}/$B${tot})')
    c.font, c.number_format = BODY, '0.0%'

r0 = tot + 3
ws.cell(r0, 1, 'Enlaces').font = B
nb, nr, ne, no = len(broken) + 1, len(redirects) + 1, len(ext_rows) + 1, len(old_rows) + 1
summary = [
    ('Páginas rastreadas (ES + EN)', len(pages), 'Valor del rastreo'),
    ('Enlaces encontrados', len(links), 'Valor del rastreo'),
    ('Enlaces internos rotos (ocurrencias)', f"=COUNTA('Enlaces rotos'!B2:B{nb})", ''),
    ('…de ellos en páginas en español', f"=COUNTIF('Enlaces rotos'!E2:E{nb},\"ES\")", ''),
    ('Enlaces internos que redirigen', f"=COUNTA('Redirecciones'!B2:B{nr})", ''),
    ('Enlaces externos distintos', f"=COUNTA('Enlaces externos'!A2:A{ne})", ''),
    ('…rotos o sin respuesta', f"=COUNTIF('Enlaces externos'!C2:C{ne},\"Roto*\")", ''),
    ('…inciertos (bloquean bots)', f"=COUNTIF('Enlaces externos'!C2:C{ne},\"Incierto*\")", ''),
    ('Enlaces al sitio antiguo (artediez.es)', f"=COUNTA('Sitio antiguo'!A2:A{no})", ''),
]
for i, (label, val, note) in enumerate(summary):
    ws.cell(r0 + 1 + i, 1, label).font = BODY
    ws.cell(r0 + 1 + i, 2, val).font = BODY
    if note:
        ws.cell(r0 + 1 + i, 3, note).font = Font(name=FONT, size=9, color='666666')

r1 = r0 + len(summary) + 3
ws.cell(r1, 1, 'Enlaces rotos por causa').font = B
for i, cz in enumerate(sorted({b[3] for b in broken})):
    ws.cell(r1 + 1 + i, 1, cz).font = BODY
    ws.cell(r1 + 1 + i, 2, f"=COUNTIF('Enlaces rotos'!D2:D{nb},A{r1 + 1 + i})").font = BODY

r2 = r1 + len({b[3] for b in broken}) + 3
notes = [
    'Notas',
    '"Copia del español": la versión EN existe pero su contenido es idéntico al español (nested-docs la copió al guardar). Cuenta como no traducida.',
    '"Sin versión EN": la URL /en funciona y muestra el texto español (fallback de Payload).',
    'Los enlaces rotos en EN repiten los de ES porque las páginas sin traducir muestran el contenido español.',
    'Los enlaces a artediez.es no se comprueban: el sitio antiguo bloquea peticiones automáticas.',
]
for i, t in enumerate(notes):
    ws.cell(r2 + i, 1, t).font = B if i == 0 else Font(name=FONT, size=9)
ws.column_dimensions['A'].width = 48
for k in range(2, 3 + len(statuses)):
    ws.column_dimensions[get_column_letter(k)].width = 16

wb.save(OUT)
print(f'{OUT}: {len(rows)} documentos, {len(broken)} enlaces rotos, {len(redirects)} redirecciones, {len(ext_rows)} externos, {len(old_rows)} sitio antiguo')
