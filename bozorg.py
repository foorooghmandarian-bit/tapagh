# «Nevehste haye site bozorgtar bashn va ariz tar badhe box e text», 27 Dec 2026: larger writing and wider boxes in every part of the site.
# It reads the style of a part and writes one block at its end (between the two marks): every size there, one step larger, and then the widths. Run it again after a part has been rebuilt; the old block is taken out first, so it never grows twice.
#   python3 bozorg.py            all parts          python3 bozorg.py ketab link            only these
import re, sys, os
HERE = os.path.dirname(os.path.abspath(__file__)) + '/'
PARTS = ['ketab', 'video', 'milion', 'fateme', 'link', 'sher', 'avaz', 'pod']   # pod = the podcast page, the first page of the site
A, Z = '/* bozorg: larger writing, wider boxes (bozorg.py) */', '/* bozorg end */'
CALM = re.compile(r'\.pill|\.undo|\.toast|\.bar\b|\.dock|\.drow|\.dbtn|\.ask|\.cov|\.stick|\.type|\.part\b|\.up\b|\.sz\b|\.g3|\.nav3|\.key\b|\.clock|kbd')   # the buttons that stand in one row, and drawn covers: only a little, or as they are
def grow(n, calm=False):
    if calm: return n + 1 if n < 17 else n
    if n < 14: return n + 1.75
    if n < 16.4: return n + 2.25
    if n <= 20: return n * 1.25
    return n * 1.12
num = lambda x: ('%.2f' % x).rstrip('0').rstrip('.')
def size(v, calm):
    m = re.fullmatch(r'\s*clamp\(\s*([\d.]+)px\s*,\s*([\d.]+)vw\s*,\s*([\d.]+)px\s*\)\s*', v)
    if m:
        a, b, c = map(float, m.groups()); k = grow(a, calm) / a; return 'clamp(%spx,%svw,%spx)' % (num(a * k), num(b * k), num(c * k))
    m = re.fullmatch(r'\s*([\d.]+)px\s*', v)
    return num(grow(float(m[1]), calm)) + 'px' if m and float(m[1]) >= 11 else None
def rules(css):   # (the query around it or '', selector, body), in order
    css = re.sub(r'/\*.*?\*/', '', css, flags=re.S); i = 0; out = []; q = ''
    while True:
        m = re.compile(r'\s*([^{}]*)([{}])').match(css, i)
        if not m: break
        i = m.end(); h = m[1].strip()
        if m[2] == '}': q = ''; continue
        if h.startswith('@media') or h.startswith('@supports'): q = h; continue
        if h.startswith('@'):   # keyframes, font-face: over them
            d = 1
            while d: c = css[i]; d += (c == '{') - (c == '}'); i += 1
            continue
        j = css.index('}', i); out.append((q, h, css[i:j])); i = j + 1
    return out
# the widths, the same names in every part; then what only one part has
ALL = '''.col{padding-inline:max(11px,2.8vw)}
.txt p,.cap p,.own{line-height:1.95}
.own{padding-inline:11px}'''
OWN = {
'ketab': '''.sr .say,.txt .say{padding-inline:12px}
.txt .say{font-weight:500}   /* since 28 Dec 2026 it is a few sentences, not one */''',
'video': '', 'sher': '', 'avaz': '',
'fateme': '''.toc b{font-size:19px}
.toc small{font-size:15px}
.txt p.stop{font-size:15.5px;line-height:1.6}
.sd .f,.sd.word p{font-size:clamp(18.5px,4.9vw,21px)}''',
'milion': '''.toc b{font-size:19px}
.toc small{font-size:15px}
.shelf b{font-size:20px}
.shelf small{font-size:14.5px}
.seek{font-size:18px}
.txt p.stop{font-size:15.5px;line-height:1.6}''',
'link': '''.give .gin{padding-inline:max(11px,2.8vw)}
#jobs b,#pages b,#lasts b{font-size:19px}''',
'pod': '''.in{padding-inline:11px}
.script-body{padding-inline:max(12px,calc(50% - 360px))}
.rows .t{font-size:19.5px;-webkit-line-clamp:3}
.sheet{padding-inline:12px}
.sheet textarea{font-size:20px;line-height:1.85}''',
# «پیج‌ها» is built by its own maker, which calls larger() itself with these: the box that holds a reel's words goes from edge to edge of the phone
'pages': '''.reel .orig,.tie,.tie.up{margin-inline:calc(-1*max(11px,2.8vw));padding-inline:max(13px,3.4vw);border-radius:0}
.reel .orig{padding-block:16px 20px}
.reel .orig p{font-size:clamp(21.25px,5.62vw,24.4px);line-height:1.9}
.reel .orig .lab,.reel .orig .turning{font-size:15px}
.reel .pairs .e,.reel .pairs .no,.reel .pairs .no .f{font-size:17px}
.tie .say{font-size:clamp(21.25px,5.62vw,24.4px);line-height:1.85}
.card:has(.orig:not([hidden]) .last.first:not([hidden])) .tie.up :is(b,.say),.card:has(.orig:not([hidden]) .last:not(.first):not([hidden])) .tie:not(.up) :is(b,.say){display:none}
.card:has(.orig:not([hidden]) .last.first:not([hidden])) .tie.up,.card:has(.orig:not([hidden]) .last:not(.first):not([hidden])) .tie:not(.up){margin-block:0 12px;padding-block:0;background:none}
.fixer textarea{margin-inline:-5px;width:calc(100% + 10px);padding:14px 12px 18px;font-size:clamp(21.25px,5.62vw,24.4px);line-height:1.95}
.toc b{font-size:19.5px;line-height:1.7}
.toc small{font-size:15px}
.toc .see{padding-inline:4px 12px}
.tick{width:52px}''',
}
def block(css, own=''):
    out = []
    for q, h, b in rules(css):
        m = re.search(r'(?:^|[;\s])font-size:([^;}]+)', b) or re.search(r'(?:^|[;\s])font:[^;}]*?([\d.]+px)', b)
        s = m and size(m[1], bool(CALM.search(h)))
        if s: out.append(('%s{%s{font-size:%s}}' if q else '%s%s{font-size:%s}') % (q, h, s))
    return A + '\n' + '\n'.join(out) + '\n' + ALL + '\n' + (own + '\n' if own else '') + Z + '\n'
def plain(t): return re.sub(re.escape(A) + r'.*?' + re.escape(Z) + r'\n?', '', t, flags=re.S)   # a page without its block
def larger(t, own=''):   # the whole page in, the whole page out
    t = plain(t); i = t.index('<style'); j = t.index('</style>', i); css = t[i:j]; k = css.index('>') + 1
    return t[:i] + css.rstrip('\n') + '\n' + block(css[k:], own) + t[j:]
if __name__ == '__main__':
    for p in sys.argv[1:] or PARTS:
        f = HERE + ('' if p == 'pod' else p + '/') + 'index.html'; t = open(f, encoding='utf8').read(); n = larger(t, OWN.get(p, ''))
        if n != t: open(f, 'w', encoding='utf8').write(n)
        print(p, 'larger' if n != t else 'as it was')
