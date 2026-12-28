# Puts texts into «فاطمه» (fateme/index.html). Every text is locked by itself for his own browsers, with the public number p that stands in the page (the same one as in duo/new.json):
# nobody can read it here, and a new one can be added without having the old ones. A text whose id is there already takes the place of the old one; a new one goes to the front.
#   python3 fateme/add.py text.json [text.json ...]          python3 fateme/add.py --out ex          (takes one out)
# One text: id (a-z, 0-9); name; c, k = the card's colour and its ink; open = its own first sentence; hooks = others that can be said before that one; body = the paragraphs after it, and «[مکث]»
# by itself where he is silent for a second on purpose; cap, tags = the caption; cover = [the large line, the small line]; study = [{u: the sentence it backs, f: what was found, t: the title, by: who,
# where, when, url}]; note = a word for him, not for the film. Keep the open text files out of this repo.
import base64, hashlib, json, os, re, sys, zlib
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
PAGE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'index.html')
BLOCK = re.compile(r'(<script type="application/json" id="locked">)(.*?)(</script>)', re.S)
NEED = ('id', 'name', 'c', 'k', 'open', 'hooks', 'body', 'cap', 'tags', 'cover', 'study')
b64 = lambda b: base64.b64encode(b).decode()
def lock(card, p):   # the same way as pages/: a number for this one time, what it makes with his, and AES-GCM
    his = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(p))
    one = ec.generate_private_key(ec.SECP256R1())
    k = one.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)
    key = hashlib.sha256(b'tapagh-fateme-v1|' + one.exchange(ec.ECDH(), his) + k).digest()
    z = zlib.compressobj(9, zlib.DEFLATED, -15)
    small = z.compress(json.dumps(card, ensure_ascii=False, separators=(',', ':')).encode()) + z.flush()
    iv = os.urandom(12)
    return {'id': card['id'], 'k': b64(k), 'd': b64(iv + AESGCM(key).encrypt(iv, small, b'tapagh-fateme'))}
def check(c):
    miss = [x for x in NEED if x not in c]
    if miss: sys.exit('%s: missing %s' % (c.get('id', '?'), ', '.join(miss)))
    if not re.fullmatch(r'[a-z0-9]{2,24}', c['id']): sys.exit('id: only a-z and 0-9')
    if len(c['cover']) != 2 or not c['body'] or not c['hooks']: sys.exit(c['id'] + ': cover needs two lines; hooks and body must not be empty')
def main(args, page=PAGE):
    t = open(page, encoding='utf8').read()
    j = json.loads(BLOCK.search(t)[2])
    if args and args[0] == '--out':
        gone = set(args[1:]); j['c'] = [x for x in j['c'] if x['id'] not in gone]
    else:
        new = []
        for f in args:
            c = json.load(open(f, encoding='utf8')); check(c); new.append(lock(c, j['p']))
        at = {x['id']: x for x in new}
        old = [x['id'] for x in j['c']]
        j['c'] = [x for x in new if x['id'] not in old] + [at.get(x['id'], x) for x in j['c']]
    out = '{"v": 1, "p": "%s", "c": [%s]}' % (j['p'], ','.join('\n' + json.dumps(x) for x in j['c']))
    open(page, 'w', encoding='utf8').write(BLOCK.sub(lambda m: m[1] + out + m[3], t, 1))
    print(len(j['c']), 'texts:', ' '.join(x['id'] for x in j['c']))
if __name__ == '__main__': main(sys.argv[1:])
