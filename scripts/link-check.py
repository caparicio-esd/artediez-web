#!/usr/bin/env python3
"""
Crawls the site and checks every link, recording the page each link appears on.

    python3 scripts/link-check.py http://localhost:3000 data/report/inventory.json data/report/links.json [--external]

Starts from / and /en plus every URL in the inventory (both languages), follows internal links,
and records each (source page, link) pair with its status. Redirects are not followed, so old URLs
show up as 30x with their target. With --external, links to other sites are checked too (HEAD,
then GET); links to artediez.es are listed but never requested (the old site blocks automated
requests).
"""
import concurrent.futures as cf
import html
import json
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

BASE, INVENTORY, OUT = sys.argv[1:4]
EXTERNAL = '--external' in sys.argv
UA = {'User-Agent': 'artediez-web link check'}
SKIP = ('/api/', '/admin', '/_next', '/next/')


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *a, **k):
        return None


opener = urllib.request.build_opener(NoRedirect)


def fetch(url, method='GET', timeout=120):
    try:
        req = urllib.request.Request(url, headers=UA, method=method)
        with opener.open(req, timeout=timeout) as r:
            body = r.read().decode('utf8', 'ignore') if method == 'GET' and 'html' in r.headers.get('content-type', '') else ''
            return r.status, '', body
    except urllib.error.HTTPError as e:
        return e.code, e.headers.get('location', '') or '', ''
    except Exception as e:  # timeouts, DNS, TLS…
        return 'error', str(e)[:120], ''


def norm(href, src):
    href = html.unescape(href.strip())
    if not href or href.startswith(('#', 'mailto:', 'tel:', 'javascript:', 'data:')):
        return None
    url = urllib.parse.urljoin(BASE + src, href)
    if url.startswith(BASE):
        p = urllib.parse.urlsplit(url)
        path = urllib.parse.unquote(p.path) + (('?' + p.query) if p.query else '')
        return ('int', path)
    if url.startswith(('http://', 'https://')):
        return ('ext', url.split('#')[0])
    return None


inv = json.load(open(INVENTORY))
start = {'/', '/en'}
for r in inv:
    start.add(r['url'])
    if r['en'] != 'not-localized':
        start.add('/en' + (r['url'] if r['url'] != '/' else ''))

pages = {}     # path → {status, location}
links = []     # (source, kind, target, text)
queue = sorted(start)
seen = set(queue)
with cf.ThreadPoolExecutor(6) as ex:
    while queue:
        batch, queue = queue[:24], queue[24:]
        for path, (status, loc, body) in zip(batch, ex.map(lambda p: fetch(BASE + urllib.parse.quote(p, safe='/?=&')), batch)):
            pages[path] = {'status': status, 'location': loc}
            if not body:
                continue
            # Only links inside the page content and chrome; skip <link>/<script>.
            for m in re.finditer(r'<a\b[^>]*?href="([^"]*)"[^>]*>(.*?)</a>', body, re.S):
                t = norm(m.group(1), path)
                if not t:
                    continue
                text = re.sub(r'<[^>]+>', '', m.group(2)).strip()[:80]
                links.append((path, t[0], t[1], html.unescape(text)))
                if t[0] == 'int' and not t[1].startswith(SKIP) and not re.search(r'\.\w{2,4}$', t[1].split('?')[0]):
                    target = t[1]
                    if target not in seen:
                        seen.add(target)
                        queue.append(target)
        print(f'\rchecked {len(pages)} queued {len(queue)}', end='', file=sys.stderr)
print(file=sys.stderr)

# Internal file links (/api/media/file/…) and, optionally, external links
targets = {t for _, k, t, _ in links if k == 'int' and t not in pages}
ext = {t for _, k, t, _ in links if k == 'ext'}
checks = {}


def check(t):
    if t.startswith('/'):
        return t, fetch(BASE + urllib.parse.quote(t, safe='/?=&'), 'HEAD')[:2]
    if re.match(r'https?://(www\.)?artediez\.es', t):
        return t, ('old-site', 'not requested')
    s = fetch(t, 'HEAD', 20)
    if s[0] in (403, 405, 'error') or (isinstance(s[0], int) and s[0] >= 400):
        s = fetch(t, 'GET', 20)
    return t, s[:2]


todo = sorted(targets) + (sorted(ext) if EXTERNAL else [])
with cf.ThreadPoolExecutor(12) as ex:
    for i, (t, s) in enumerate(ex.map(check, todo)):
        checks[t] = {'status': s[0], 'location': s[1]}
        if i % 50 == 0:
            print(f'\rexternal/files {i}/{len(todo)}', end='', file=sys.stderr)
print(file=sys.stderr)

json.dump({'pages': pages, 'checks': checks, 'links': links}, open(OUT, 'w'), indent=0)
bad = [p for p, s in pages.items() if s['status'] != 200]
print(f'{len(pages)} pages, {len(links)} links, {len(ext)} external targets, {len(bad)} non-200 pages')
