# Puts videos and their texts into «میلیونی» (milion/d/<shelf>.json). Every one is locked by itself for his own browsers, with the public number P that stands in the page
# (the same one as in duo/new.json): nobody can read it here, and new ones can be added without having the old ones. One whose id is there already takes the place of the old one.
#   python3 milion/add.py rabete new.json          new.json = a list            python3 milion/add.py rabete --out rabete-017 …          (takes them out)
# One entry: id (shelf-number, three digits); n (that number again; the page itself puts the ones with a text first and then sorts by views); idea = what the video is about, in Persian; by = whose channel; yt = its number on YouTube; title = its own title;
# v = views in millions; min = its length in minutes; how = 1 when it teaches how to do something; why = a word for him when there is no text. Where there is a text: sum = what the video says, for him alone;
# open = the first sentence; hooks = others that can be said in its place; body = the paragraphs after it; cap; tags; cover = [the large line, the small line].
# study = the real studies that the text names, each {u: the sentence of the text it stands under, f: what was found, t: title, by, url}; they go to the edit with the take. m = 2: written in the way of Cyrus.
# sol = the ways out at the end, he reads one of them: [{t: paragraphs, k: b (b = the book, a = who wrote it) | p (s = the study, as above) | m (the one the text was written with)}]; body then ends before them.
# w, ld, own = the same where many texts share them: w = names in d/ways.json, ld = the sentence that leads over to them, own = the way out that the text itself had (paragraphs); body ends before it.
#   python3 milion/add.py --ways ways.json       puts the shared ones in, all at once: [{id: "ways", w: {name: {t, k, b, a, s}}}]
# It counts again and gives the shelf a new version number in index.html, so that his phone does not keep the old file. Keep the open texts out of this repo.
import base64, hashlib, json, os, re, sys, zlib
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, 'index.html')
NEED = ('id', 'n', 'idea', 'by', 'yt', 'title', 'v')
TEXT = ('open', 'hooks', 'body', 'cap', 'tags', 'cover')
b64 = lambda b: base64.b64encode(b).decode()
def lock(card, p):   # the same way as «فاطمه»: a number for this one time, what it makes with his, and AES-GCM
    his = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(p))
    one = ec.generate_private_key(ec.SECP256R1())
    k = one.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)
    key = hashlib.sha256(b'tapagh-milion-v1|' + one.exchange(ec.ECDH(), his) + k).digest()
    z = zlib.compressobj(9, zlib.DEFLATED, -15)
    small = z.compress(json.dumps(card, ensure_ascii=False, separators=(',', ':')).encode()) + z.flush()
    iv = os.urandom(12)
    out = {'id': card['id'], 'k': b64(k), 'd': b64(iv + AESGCM(key).encrypt(iv, small, b'tapagh-milion'))}
    if card.get('open'): out['t'] = 1   # it has a text: the shelves say how many do
    return out
def check(c, s):
    miss = [x for x in NEED if x not in c]
    if miss: sys.exit('%s: missing %s' % (c.get('id', '?'), ', '.join(miss)))
    if not re.fullmatch(s + r'-\d{3}', c['id']): sys.exit('id: %s-<three digits>, not %s' % (s, c['id']))
    if not re.fullmatch(r'[A-Za-z0-9_-]{11}', c['yt']): sys.exit(c['id'] + ': yt is not a video number')
    if c.get('open'):
        miss = [x for x in TEXT if not c.get(x)]
        if miss: sys.exit('%s: a text needs %s' % (c['id'], ', '.join(miss)))
        if len(c['cover']) != 2 or not isinstance(c['body'], list) or not isinstance(c['hooks'], list): sys.exit(c['id'] + ': cover needs two lines; hooks and body are lists')
def main(args):
    t = open(PAGE, encoding='utf8').read()
    p = re.search(r"const P = '([A-Za-z0-9+/=]{88})';", t)[1]
    if args[0] == '--ways':
        L = json.load(open(args[1], encoding='utf8')); body = '{"v":1,"c":[\n' + json.dumps(lock(L[0], p), separators=(',', ':')) + ']}'
        open(os.path.join(HERE, 'd', 'ways.json'), 'w', encoding='utf8').write(body)
        t, n = re.subn(r"const WAYS = '[^']*';", "const WAYS = '%s';" % hashlib.sha256(body.encode()).hexdigest()[:10], t); n == 1 or sys.exit('no WAYS in the page')
        open(PAGE, 'w', encoding='utf8').write(t); print('ways', len(L[0]['w']), len(body) // 1024, 'KB'); return
    m = re.search(r'const SHELVES = (\[.*?\]);', t, re.S)
    shelves = json.loads(m[1]); s = args[0]
    me = next((x for x in shelves if x['s'] == s), None) or sys.exit('no such shelf: ' + s)
    f = os.path.join(HERE, 'd', s + '.json')
    old = json.load(open(f, encoding='utf8'))['c'] if os.path.exists(f) else []
    if args[1] == '--out': new, gone = [], set(args[2:])
    else:
        L = json.load(open(args[1], encoding='utf8')); [check(c, s) for c in L]; new, gone = [lock(c, p) for c in L], set()
    at = {x['id']: x for x in new}; have = {x['id'] for x in old}
    out = [at.get(x['id'], x) for x in old if x['id'] not in gone] + [x for x in new if x['id'] not in have]
    out.sort(key=lambda x: x['id'])
    body = '{"v":1,"c":[' + ','.join('\n' + json.dumps(x, separators=(',', ':')) for x in out) + ']}'
    open(f, 'w', encoding='utf8').write(body)
    me['l'] = len(out); me['t'] = sum(x.get('t', 0) for x in out); me['v'] = hashlib.sha256(body.encode()).hexdigest()[:10]
    j = '[\n' + ',\n'.join('  ' + json.dumps(x, ensure_ascii=False) for x in shelves) + '\n]'
    open(PAGE, 'w', encoding='utf8').write(t[:m.start(1)] + j + t[m.end(1):])
    print(s, len(out), 'videos', me['t'], 'texts', len(body) // 1024, 'KB')
if __name__ == '__main__': main(sys.argv[1:])
