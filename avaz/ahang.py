# Puts a song he gives by its link into «آواز» (avaz/index.html). His words, 30 Dec 2026, 17:06: «Linkayi ke midm bheto bzr to site ghesmate ahang va azonja brm joda kon ahangesho az sedash va dorbinam
# bzr onja jori ke khode video asli onja pakhsh bshe man ono bshnvm ba hnds free ama sedash to mic nayad».
#
#   python3 avaz/ahang.py <link or video file> --id dela --name "اسمِ آهنگ" [--singer "خواننده‌ی اصلی"] [--by "@handle"] [--url <link>, when a file is given] [--c "#1f4e5f"] [--open <folder>]
#           [--view .05,.26,.95,.83]   when the words of the song are written on the picture: the part that has to be large while he sings (left, top, right, bottom; the words and the mouth)
#   python3 avaz/ahang.py --out ahang-dela          (takes it out again, with its file)
#
# What it does: gets the reel (yt-dlp; when Instagram refuses, fetch it in the Composio workbench and give the file), takes the singer out of the music with the two models he chose on 17 Dec 2026
# («Vase guitar modele do behtre vase khanande modele yek»: Demucs htdemucs_ft for the music, MDX-Net UVR-MDX-NET-Inst_HQ_3 for the voice), looks when the singer sings, and writes ONE locked file into avaz/s/
# (picture without sound, the reel's own sound, the music, the voice) and one locked card into the page. The lock is that of «فاطمه»: the public number p of the page; only his own browsers open it.
# Nothing readable may come into this repo: no open video or sound, and no words of a song anywhere (he pastes them himself on the card; they stay on his device).
# Needs: ffmpeg, pip install "audio-separator[cpu]" soundfile scipy cryptography yt-dlp. A minute of song takes about six minutes on two processors.
import argparse, base64, glob, hashlib, json, os, re, subprocess as sp, sys, tempfile, zlib
from cryptography.hazmat.primitives import serialization as ser
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
HERE = os.path.dirname(os.path.abspath(__file__))
BLOCK = re.compile(r'(<script type="application/json" id="songs">)(.*?)(</script>)', re.S)
MUSIC, VOICE = 'htdemucs_ft.yaml', 'UVR-MDX-NET-Inst_HQ_3.onnx'
COLOURS = ['#1f4e5f', '#5b2a4a', '#2f4a2c', '#6a3b1f', '#2b3a6b', '#5a2630', '#255a55', '#4a3a6e', '#5c4a1c', '#1f3f4f']   # one deep colour for each song, white ink on it
b64 = lambda b: base64.b64encode(b).decode()


def lock(data, p, ad):   # a number for this one time, what it makes with his, and AES-GCM: 65 bytes number, 12 bytes iv, then the locked bytes
    his = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), base64.b64decode(p))
    one = ec.generate_private_key(ec.SECP256R1())
    k = one.public_key().public_bytes(ser.Encoding.X962, ser.PublicFormat.UncompressedPoint)
    key = hashlib.sha256(b'tapagh-ahang-v1|' + one.exchange(ec.ECDH(), his) + k).digest()
    iv = os.urandom(12)
    return k + iv + AESGCM(key).encrypt(iv, data, ad)


def run(*a): sp.run([str(x) for x in a], check=True)


def ff(*a): run('ffmpeg', '-v', 'error', '-y', *a)


def separate(wav, tmp):
    for model in (MUSIC, VOICE):
        if model == MUSIC and glob.glob(tmp + '/*(Other)*htdemucs_ft*') or model == VOICE and glob.glob(tmp + '/*(Vocals)*MDX*'): continue
        run('audio-separator', wav, '-m', model, '--output_dir', tmp, '--output_format', 'WAV', '--log_level', 'warning')
    one = lambda what: glob.glob('%s/*(%s)*' % (tmp, what[0]) + what[1] + '*.wav')[0]
    return [one((s, 'htdemucs_ft')) for s in ('Drums', 'Bass', 'Other')], one(('Vocals', 'htdemucs_ft')), one(('Vocals', 'MDX'))


def phrases(wav, gap=.30, least=.22):
    """when somebody sings, in seconds: the stretches [[start, end], …], and inside them the places where the voice comes in again after a short dip [[second, length of the dip], …]. Loud enough AND with a
    pitch somewhere in it, so that a breath, or what is left of the guitar, does not count"""
    import numpy as np, soundfile as sf, scipy.signal as ss
    x, sr = sf.read(wav, dtype='float32', always_2d=True); x = x.mean(1)
    x = ss.resample_poly(x, 16000, sr) if sr != 16000 else x; sr = 16000
    y = ss.sosfiltfilt(ss.butter(4, [150, 6000], 'bandpass', fs=sr, output='sos'), x)
    hop, win = 160, 480
    n = 1 + max(0, (len(y) - win) // hop); fr = np.lib.stride_tricks.sliding_window_view(y, win)[::hop][:n]
    db = ss.medfilt(20 * np.log10(np.sqrt((fr ** 2).mean(1)) + 1e-7), 5)
    top = np.percentile(db, 95); on, off = top - 24, top - 31
    w2 = 1024; z = np.pad(x, (w2 // 2, w2)); F = np.lib.stride_tricks.sliding_window_view(z, w2)[::hop][:n] * np.hanning(w2)
    A = np.fft.irfft(np.abs(np.fft.rfft(F, 2 * w2)) ** 2)[:, :w2]; W = np.fft.irfft(np.abs(np.fft.rfft(np.hanning(w2), 2 * w2)) ** 2)[:w2]
    A = A / (A[:, :1] + 1e-9) / (W / W[0] + 1e-6)
    voiced = (A[:, sr // 1000:sr // 70].max(1) > .62) & (db > on)
    s = hop / sr; raw, i = [], 0
    while i < n:
        if db[i] < on: i += 1; continue
        a = e = i
        while a > 0 and db[a - 1] > off: a -= 1
        while e < n - 1 and db[e + 1] > off: e += 1
        raw.append([a, e]); i = e + 1
    out = []
    for a, e in raw:
        if out and (a - out[-1][1]) * s < gap: out[-1][1] = e
        else: out.append([a, e])
    out = [[a, e] for a, e in out if voiced[a:e + 1].sum() * s >= .12 and (e - a) * s >= least]
    dips = []
    for a, e in out:   # a dip: at least 60 ms more than 13 dB under what stands before and after it
        k = a + 12
        while k < e - 12:
            m = k
            while m < e and db[m] < min(db[max(a, k - 25):k].max(), db[m:min(e, m + 25)].max() if m < e else -99) - 13: m += 1
            if (m - k) * s >= .06: dips.append([round(m * s, 2), round((m - k) * s, 2)]); k = m + 15
            else: k += 1
    return [[round(a * s, 2), round((e * hop + win) / sr, 2)] for a, e in out], dips


def make(src, card, folder):
    """the four pieces of one file; gives back the bytes and fills the card"""
    import numpy as np, soundfile as sf
    probe = json.loads(sp.run(['ffprobe', '-v', 'error', '-show_streams', '-show_format', '-of', 'json', src], capture_output=True, check=True, text=True).stdout)
    v = next(s for s in probe['streams'] if s['codec_type'] == 'video')
    w, h = int(v['width']), int(v['height'])
    if any(abs(int(float(d.get('rotation', 0)))) == 90 for d in v.get('side_data_list', [])): w, h = h, w
    small = 'scale=576:-2' if h >= w else 'scale=1024:-2'   # he looks at it on a phone, at less than half of the screen: larger only makes the file heavy
    song = folder + '/song.wav'
    if not os.path.exists(song): ff('-i', src, '-vn', '-ac', '2', '-ar', '44100', song)
    music, timing, voice = separate(song, folder)
    rd = lambda f: sf.read(f, dtype='float32', always_2d=True)
    m = sum(rd(f)[0] for f in music); s, sr = rd(voice); o = rd(song)[0]
    n = min(len(m), len(s), len(o)); m, s, o = m[:n], s[:n], o[:n]
    lev = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    card['quiet'] = int(lev(m) < -46 or lev(m) < lev(s) - 26)   # somebody sings alone: there is no music to put under his voice
    sf.write(folder + '/m.wav', m, sr, subtype='FLOAT'); sf.write(folder + '/s.wav', s, sr, subtype='FLOAT')
    clean = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact']
    # the picture goes at an even 30 frames, with a full frame every second, so that it can be set right at any moment
    ff('-i', src, '-an', '-vf', small + ',fps=30,format=yuv420p', '-t', '%.3f' % (n / sr), '-c:v', 'libx264', '-preset', 'medium', '-crf', '27', '-maxrate', '1000k', '-bufsize', '2000k', '-g', '30', '-movflags', '+faststart', *clean, folder + '/v.mp4')
    ff('-i', song, '-c:a', 'libmp3lame', '-b:a', '160k', *clean, folder + '/o.mp3')
    ff('-i', folder + '/m.wav', '-c:a', 'libmp3lame', '-b:a', '224k', *clean, folder + '/m.mp3')
    ff('-i', folder + '/s.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '112k', *clean, folder + '/s.mp3')
    t = min(1.2, n / sr / 3)
    ff('-ss', '%.2f' % t, '-i', src, '-frames:v', '1', '-vf', 'scale=216:-2', '-c:v', 'libwebp', '-quality', '62', folder + '/pic.webp')
    card['pic'] = 'data:image/webp;base64,' + b64(open(folder + '/pic.webp', 'rb').read())
    out, at = b'', {}
    for k, f in (('v', 'v.mp4'), ('o', 'o.mp3'), ('m', 'm.mp3'), ('s', 's.mp3')):
        if k == 'm' and card['quiet']: continue
        d = open(folder + '/' + f, 'rb').read(); at[k] = [len(out), len(d)]; out += d
    ph, br = phrases(timing)
    out_w, out_h = (576, round(h * 576 / w / 2) * 2) if h >= w else (1024, round(h * 1024 / w / 2) * 2)
    card.update(w=out_w, h=out_h, sec=round(n / sr, 2), at=at, ph=ph, br=br)
    return out


def main(argv, page=HERE + '/index.html', files=HERE + '/s'):
    t = open(page, encoding='utf8').read(); j = json.loads(BLOCK.search(t)[2])
    def save(note):
        body = '{"v": 1, "p": "%s", "c": [%s]}' % (j['p'], ','.join('\n' + json.dumps(x) for x in j['c']))
        open(page, 'w', encoding='utf8').write(BLOCK.sub(lambda m: m[1] + body + m[3], t, 1)); print(note, '|', len(j['c']), 'songs:', ' '.join(x['id'] for x in j['c']))
    if argv and argv[0] == '--out':
        for x in [x for x in j['c'] if x['id'] in argv[1:]]:
            j['c'].remove(x); f = os.path.join(files, x['f'])
            if os.path.exists(f): os.remove(f)
        return save('out')
    a = argparse.ArgumentParser(); a.add_argument('src'); a.add_argument('--id', required=True); a.add_argument('--name', required=True)
    for x in ('singer', 'by', 'url', 'c', 'open', 'k', 'view'): a.add_argument('--' + x, default='')
    a = a.parse_args(argv)
    cid = 'ahang-' + re.sub(r'^ahang-', '', a.id)
    if not re.fullmatch(r'ahang-[a-z0-9]{2,20}', cid): sys.exit('id: only a-z and 0-9')
    tmp = a.open or tempfile.mkdtemp(); os.makedirs(tmp, exist_ok=True); src, url = a.src, a.url
    if re.match(r'https?://', src):
        url = url or src; run('yt-dlp', '-q', '--no-warnings', '-f', 'bv*+ba/b', '--merge-output-format', 'mp4', '-o', tmp + '/src.%(ext)s', src); src = tmp + '/src.mp4'
    url = re.sub(r'[?#].*$', '', url)
    old = next((x for x in j['c'] if x['id'] == cid), None)
    card = {'id': cid, 'name': a.name, 'singer': a.singer, 'by': a.by, 'url': url, 'c': a.c or COLOURS[len(j['c']) % len(COLOURS)], 'k': a.k or '#ffffff'}
    if a.view: card['view'] = [float(x) for x in a.view.split(',')]
    data = make(src, card, tmp)
    name = os.urandom(6).hex() + '.bin'; card['f'] = 's/' + name; card['size'] = len(data) + 93
    os.makedirs(files, exist_ok=True); open(os.path.join(files, name), 'wb').write(lock(data, j['p'], ('tapagh-ahang|' + cid).encode()))
    z = zlib.compressobj(9, zlib.DEFLATED, -15); small = z.compress(json.dumps(card, ensure_ascii=False, separators=(',', ':')).encode()) + z.flush()
    d = lock(small, j['p'], b'tapagh-ahang'); entry = {'id': cid, 'f': name, 'k': b64(d[:65]), 'd': b64(d[65:])}
    if old: j['c'][j['c'].index(old)] = entry; os.path.exists(os.path.join(files, old['f'])) and os.remove(os.path.join(files, old['f']))
    else: j['c'].insert(0, entry)
    save('%s: %.1f s, %d stretches of singing, %s, %.1f MB' % (cid, card['sec'], len(card['ph']), 'NO MUSIC under the voice' if card['quiet'] else 'music and voice apart', card['size'] / 1e6))


if __name__ == '__main__': main(sys.argv[1:])
