# «عینِ کتاب», the part that runs in his own workbench at Composio with his own sign-in (own.js sends it there): it opens HIS OWN book out of his Drive and gives back the paragraphs of the places that a card asks for.
# give({'find': how the file's name begins, 'at': {card: [[first words, last words], …]}}) -> {'cards': {card: [[paragraph, …], …]}} or {'err': 'none' (no such file) | 'open' (not readable) | 'drive' (no Drive in this sign-in)}. Nothing is written anywhere.
import base64, html, io, json, re, urllib.request, zipfile, zlib
def dig(o, key):   # the first value under this name, however deep it lies
    if isinstance(o, dict):
        if o.get(key): return o[key]
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            v = dig(x, key)
            if v: return v
    return None
def tool(slug, a, acc=None):
    r, e = run_composio_tool(slug, a, **({'account': acc} if acc else {}))
    if e: raise RuntimeError(str(e)[:600])
    return r.get('data', r) if isinstance(r, dict) else r
def look(name):   # the files whose name begins so, and the Drive they are in: the one of this sign-in; where it has more than one, all of them in turn
    one = lambda x: re.sub(r'\s+', ' ', x or '').strip()   # some file names have two spaces where the book has a colon
    name = one(name); q = name.replace("'", "\\'"); todo = [None, 'main']; seen = []; err = ''; clean = False
    while todo:
        acc = todo.pop(0)
        if acc in seen: continue
        seen.append(acc)
        try: f = [x for x in (dig(tool('GOOGLEDRIVE_FIND_FILE', {'q': f"name contains '{q}' and mimeType = 'application/epub+zip' and trashed = false", 'pageSize': 10, 'fields': 'files(id,name,size)'}, acc), 'files') or []) if one(x.get('name')).startswith(name)]
        except Exception as e: err = str(e); todo += re.findall(r'googledrive_[\w-]+', err) + re.findall(r'- \\?"([^"\\]+)\\?"', err); continue
        clean = True
        if f: return f, acc
    if not clean: raise RuntimeError(err)
    return [], None
BLOCK = r'(?i)</?(?:p|h[1-6]|li|ul|ol|dl|dt|dd|blockquote|div|table|tr|td|th|pre|figure|figcaption|section|article|aside|header|footer|main|nav|body)\b[^>]*>'
def paras(h):
    h = re.sub(r'\s+', ' ', re.sub(r'(?is)<!--.*?-->|<(script|style|title)\b[^>]*/>|<(script|style|head)\b.*?</\2\s*>', ' ', h))
    h = re.sub(r'(?i)<sup\b[^>]*>(?:<[^>]+>|[\s\d*†‡,\[\]()])*</sup>', '', h)   # the numbers of the notes
    h = re.sub(BLOCK, '\0', re.sub(r'(?i)<br\b[^>]*>', ' ', h))
    return [x for x in (re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', p)).replace('\u00ad', '')).strip() for p in h.split('\0')) if x]
def pages(data):   # the book's pages in reading order
    z = zipfile.ZipFile(io.BytesIO(data)); read = lambda n: z.read(n).decode('utf-8', 'replace')
    def attr(t, n):
        m = re.search(r'\s' + n + r'\s*=\s*(?:"([^"]*)"|\'([^\']*)\')', t); return html.unescape((m[1] if m[1] is not None else m[2]) if m else '')
    opf = attr(re.search(r'<(?:\w+:)?rootfile\b[^>]*>', read('META-INF/container.xml'))[0], 'full-path'); x = read(opf); base = opf.rsplit('/', 1)[0] + '/' if '/' in opf else ''
    at = {attr(t, 'id'): attr(t, 'href') for t in re.findall(r'<(?:\w+:)?item\b[^>]*>', x)}; names = set(z.namelist())
    for t in re.findall(r'<(?:\w+:)?itemref\b[^>]*>', x):
        o = []
        for s in (base + urllib.request.unquote(at.get(attr(t, 'idref'), '').split('#')[0])).split('/'):
            if s == '..': o = o[:-1]
            elif s and s != '.': o.append(s)
        if '/'.join(o) in names: yield read('/'.join(o))
def flat(s): return s.lower().replace('’', "'").replace('‘', "'")
def cut(P, F, at):   # from the paragraph with the first words to the one with the last words
    out = []
    for q in at:
        i = next((k for k, x in enumerate(F) if q[0] in x), None)
        j = i if i is None or len(q) < 2 else next((k for k in range(i, len(F)) if q[1] in F[k]), None)
        if i is None or j is None: return None
        out.append(P[i:j + 1])
    return out
def give(A):
    got = {}
    try: f, acc = look(A['find'])
    except Exception as e: return pack({'err': 'drive', 'say': str(e)[:300]})
    if not f: return pack({'err': 'none'})
    for x in f[:3]:
        try: P = [p for h in pages(urllib.request.urlopen(dig(tool('GOOGLEDRIVE_DOWNLOAD_FILE', {'fileId': x['id']}, acc), 's3url'), timeout=90).read()) for p in paras(h)]
        except Exception: continue
        F = [flat(p) for p in P]
        for i, at in A['at'].items():
            v = None if i in got else cut(P, F, at)
            if v: got[i] = v
        if len(got) == len(A['at']): break
    return pack({'cards': got} if got else {'err': 'open'})
def pack(o): return 'LK1:' + base64.b64encode(zlib.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(), 9)).decode() + ':LK2'
