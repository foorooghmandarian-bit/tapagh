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
# ---------- the same paragraphs in Persian («Farsi bde chera english an»): the machine translator of his own workbench, for him to read; it stays on his device
HOW = """You are the translator in a reader's app. The reader is a Persian psychologist reading his own copy of a book; his English is weak. Translate the paragraphs below into Persian.
- Translate every sentence, in the same order, completely and faithfully. Leave nothing out, add nothing, do not shorten, soften or explain.
- Write the spoken Persian of an educated Tehrani, the way he would tell it to a friend across the table: می‌شه، می‌خوان، اون، رو، خونه، چیزایی که. Never bookish: no است، می‌باشد، آن‌ها، را، نمی‌توانند، موردعلاقه، به‌عنوانِ، علاوه‌بر، ایجاد کردن. Whole sentences, each with its verb.
- Give what the sentence means in the way Persian says it, not the way English builds it: an idiom becomes the Persian idiom, a noun like “a simple observation” or “a clean break” becomes what people do (یه جمله‌ی ساده می‌گفت؛ حسابت رو با گذشته جدا کنی), and verbs stand together as people say them. Nothing that a listener would have to hear twice.
- The reader is always «تو», never «شما»; so is anybody whom a friend, a parent or a partner talks to.
- Who says or thinks it comes before the words, as Persian tells it: باباش می‌گه: «…»; کایل با خودش می‌گه: «…». Never «…»، باباش می‌گه.
- No dashes: where English has one, a comma, a full stop or a new sentence. ه‌ی, never هٔ.
- Every short vowel that the reading needs gets its kasra (کتابِ من، حرفِ دیگه). Names of people in Persian letters. For a term of psychology use the usual Persian word.
- Speech and quotations in « ». No Latin letters, except the title of a book, and no English word in Persian letters where Persian has a word of its own.
- These books have words of their own. Where one comes up, say it like this, fitted to the sentence: fawning = از ترس، همه رو راضی نگه داشتن; fawner = آدمی که از ترس همه رو راضی نگه می‌داره; cornerman = آدمی که گوشه‌ی رینگ هوات رو داره; mattering = مهم بودن برای بقیه; ego extension = اینکه بُرد و باختت برای یکی دیگه هم مهم باشه; aloneliness = کم‌تنهایی; At Least, At Leasts = «باز خوبه که»; If Only, If Onlys = «کاش»; Let Them … = بذار … (Let Them go = بذار برن); Let Me … = بذار من …; Adaptive Child = کودکِ سازگار; Wise Adult = بزرگسالِ عاقل; the silent treatment = قهر; people-pleaser = آدمی که می‌خواد همه رو راضی نگه داره; mulligan = روزِ اضطراری; temptation bundling = گره زدنِ کارِ سخت به یه چیزِ خوشمزه; self-fulfilling prophecy = حدسی که خودش خودش رو راست می‌کنه.
- A talk in therapy stands there as “Th: …” and “Pt: …”: write درمانگر: «…» and مراجع: «…», each talking to the other as «تو». patient = مراجع, never بیمار. What stands in [ ] is the author's own note on that talk; it stays in [ ]. Say it as a therapist in Tehran says it aloud: “What is the feeling toward him for doing that?” = بابتِ این کارش چه حسی بهش داری؟; “How do you experience this anger physically in your body?” = این عصبانیت رو تو بدنت چجوری حس می‌کنی؟; “What is the impulse that goes with that rage?” = این خشم دلش می‌خواد چیکار کنه؟; label the feeling = اسمِ حسش رو بگه; experience the feeling, the impulse = حسش رو، تکانه‌ش رو تو بدنش حس کنه; invite the feeling = بره سراغِ حسش; cover your feeling with a thought = حست رو با یه فکر بپوشونی; put yourself down = خودت رو بکوبی; put a judge onto the women = قاضیِ خودت رو بذاری رو زنا. Not تجربه کردن, از نظرِ جسمی, نسبت به, به‌خاطرِ, سازوکار. The words of this therapy: feeling = حس; anger = عصبانیت; rage = خشم; anxiety = اضطراب; defense = دفاع; impulse = تکانه; stimulus = محرک; minimization = کوچک‌شماری; to rationalize, rationalization = دلیل تراشیدن، دلیل‌تراشی; intellectualization = عقلانی‌سازی; displacement = جابه‌جایی; reaction formation = واکنشِ وارونه; projection = فرافکنی; externalization = بیرونی‌سازی; weepiness = گریه‌ی دفاعی; self-attack = حمله به خود; identification with the aggressor = همانندسازی با پرخاشگر; character defense = دفاعِ منشی; ego syntonic = همخوان با خود; to detach = فاصله گرفتن; superego = سوپرایگو; striated muscles = عضله‌های مخطط; smooth muscles = عضله‌های صاف; cognitive/perceptual disruption = اختلالِ شناختی‌ادراکی; triangle of conflict = مثلثِ تعارض; facade = نقاب; spiritual bypassing = دور زدن با معنویت.
- What stands between ⟦ and ⟧ also stands between ⟦ and ⟧ in the translation, exactly once each.
- Each paragraph begins with its number and |. Answer with the same numbers, every paragraph on one line of its own, and nothing else.
"""
CHECK = """You are the editor of the Persian translation below, made for a reader's app. Lay every Persian paragraph beside its English one, sentence by sentence, and give the paragraph back corrected:
- Who does what to whom, who is how old, what is denied, numbers, tenses: exactly as in the English. What is missing comes in, what was added goes out. Words that somebody says or thinks stand in « », all of them (“Something in me said ‘I can do this’” is «یه چیزی تو وجودم گفت می‌تونم»), with the one who says or thinks them before.
- What nobody in Tehran would say aloud is said the way people say it, in spoken Persian (می‌شه، اون، رو، خونه). Slips of spelling and of kasra are put right (قراره, not قرارِ), and every verb fits its subject. The reader is «تو». No dashes.
- What is already right stays, word for word and with its kasras. What stands between ⟦ and ⟧ stays there and unchanged, unless it does not fit into its sentence.
- Answer with the same numbers and |, every paragraph on one line of its own, and nothing else: no remarks, no English.
"""
def farsi(A):   # {'p': [paragraph, …], 'k': [[English of a tinted sentence, its Persian on the card], …]} -> {'fa': [paragraph or '', …]}
    from concurrent.futures import ThreadPoolExecutor
    P = A['p']; got = ['' if re.search(r'[A-Za-z]', p) else p for p in P]; bag = [[]]   # a line to write on, a number: as it is
    for i, p in enumerate(P):   # portions of some 450 words, all asked at once
        if got[i]: continue
        if bag[-1] and sum(len(P[k].split()) for k in bag[-1]) + len(p.split()) > 450: bag.append([])
        bag[-1].append(i)
    def fits(p, t):
        fa = len(re.findall(r'[\u0600-\u06ff]', t)); la = len(re.findall(r'[A-Za-z]', t))
        return fa > la and (len(p) < 60 or .4 < len(t) / len(p) < 2.3)
    def ask(ids, effort):
        text = '\n'.join(f'{i}| {P[i]}' for i in ids); known = [k for k in A.get('k') or [] if k[0] in text.replace('⟦', '').replace('⟧', '')]
        q = HOW + ('- These sentences are already translated in his app. Use their words where they stand, but the paragraph has to read as one correct text: give the verb the person and tense of the sentence around it (after «بغلش کنن و گوش بدن و» it is «برش دارن», not «برش دار») and drop a full stop that would stand in the middle of a sentence:\n' + '\n'.join(f'  {e} = {f}' for e, f in known) + '\n' if known else '') + '\nPARAGRAPHS\n' + text
        try: t, e = invoke_llm(q, effort)
        except Exception as x: t, e = '', str(x)
        for m in re.finditer(r'(?m)^\s*(\d+)\s*\|\s*(.+?)\s*$', t or ''):
            i = int(m[1])
            if i in ids and not got[i] and fits(P[i], m[2]): got[i] = m[2]
    with ThreadPoolExecutor(6) as x: list(x.map(lambda ids: ask(ids, 'medium' if A.get('short') else 'low'), [b for b in bag if b]))   # what is cut to a reel is short, and it is what he reads first
    for k in range(2):   # what did not come, or came crooked, once more and in small portions
        left = [i for i in range(len(P)) if not got[i]]
        if not left: break
        with ThreadPoolExecutor(6) as x: list(x.map(lambda ids: ask(ids, 'medium'), [left[j:j + 3] for j in range(0, len(left), 3)]))
    if A.get('short') and all(got):   # what he reads first is read once more against the English
        q = CHECK + '\nENGLISH\n' + '\n'.join(f'{i}| {p}' for i, p in enumerate(P)) + '\n\nPERSIAN\n' + '\n'.join(f'{i}| {p}' for i, p in enumerate(got))
        try: t, e = invoke_llm(q, 'medium')
        except Exception: t = ''
        for m in re.finditer(r'(?m)^\s*(\d+)\s*\|\s*(.+?)\s*$', t or ''):
            i = int(m[1])
            if i < len(P) and re.search(r'[A-Za-z]', P[i]) and fits(P[i], m[2]) and m[2].count('⟦') == got[i].count('⟦') and .6 < len(m[2]) / len(got[i]) < 1.7: got[i] = m[2]
    return pack({'fa': got} if sum(map(bool, got)) * 10 >= len(got) * 9 else {'err': 'fa'})   # a line or two may stay English, not more
def pack(o): return 'LK1:' + base64.b64encode(zlib.compress(json.dumps(o, ensure_ascii=False, separators=(',', ':')).encode(), 9)).decode() + ':LK2'
