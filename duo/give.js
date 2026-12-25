/* give.js: the place for a link in «دونفره», and the way to Hoosha. His words, 25 Dec 2026: «Tooye reel e donafare be hoosha vasl sho editasho ba hoosha muse 2 bzn va box link bzr ke bzrm toosh».
   1  A link he puts in is opened and listened to in his own workbench at Composio, with the very programs of the part «لینک» (they stand locked in link/index.html) and his sign-in from there. cast.py makes a
      scene for two out of the words: he is the one who says the wise things, and nothing is added. The card goes to his other devices (new.json, locked) and into his Drive (duo-state.json), for the edit.
   2  The one who sits opposite him is an invented actor, made by Muse Video 2 on hoosha.ai. This page writes what Hoosha needs from the other one's lines, opens Hoosha with it filled in, and brings
      the finished clip to his Drive (duoclip-<card>-<scene>-….mp4), where the edit puts the two together.
   What this device keeps stands under tapagh.duo.give and is read again before every change, so that two windows never write over each other. index.html calls Give.start(its own tools) and Give.one(card). */
(() => {
'use strict';
let D = null;   // the page's own tools, given to start()
const KEY = 'tapagh.duo.give', KEYS = 'tapagh.link.key', ASKED = 'tapagh.link.ask', APPID = 'tapagh.link.app';
const MCP = 'https://connect.composio.dev/mcp', AUTH = 'https://connect.composio.dev/oauth/authorize', LOGIN = 'https://login.composio.dev/oauth2/', TOOL = 'COMPOSIO_REMOTE_WORKBENCH';
const BACK = new URL('../link/', location.href).href;   // the sign-in comes back to the part «لینک», which is known there already
const INBOX_RE = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
};
const inbox = () => { const u = store.get('tapagh.inbox', ''); return typeof u === 'string' && INBOX_RE.test(u) ? u : ''; };
const obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
/* {wait: links on their way [{id, url, at, st, from, err, act, to}], cards: made from links [{id, u, at, rv, c, sh}], gone: {id: when}, clip: {card: {version.scene: when}}, told: what the other devices know of gone} */
function box() { const o = obj(store.get(KEY, {})); ['wait', 'cards'].forEach(k => { if (!Array.isArray(o[k])) o[k] = []; }); ['gone', 'clip'].forEach(k => { o[k] = obj(o[k]); }); return o; }
function change(f) { const o = box(), r = f(o); if (!store.set(KEY, o) && D) D.toast('ذخیره نشد؛ حافظه‌ی مرورگر پره.', 5000); return r; }
const sleep = ms => new Promise(r => setTimeout(r, ms));
const bin = a => btoa(String.fromCharCode(...a)), b64 = s => { const a = new TextEncoder().encode(s); let o = ''; for (let i = 0; i < a.length; i += 8190) o += bin(a.subarray(i, i + 8190)); return o; };
const u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const urlsafe = s => s.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), random = n => urlsafe(bin(crypto.getRandomValues(new Uint8Array(n))));
const oops = (code, message) => ({code, message: String(message || '')});
const inflate = async (a, how) => new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream(how))).text();

/* ---------- his workbench: the same door as in «لینک» ---------- */
const held = () => { const k = store.get(KEYS, null); return k && typeof k === 'object' && (k.a || k.ck) ? k : null; };
function hold(j, c, r) { store.set(KEYS, {a: j.access_token, r: j.refresh_token || r || '', e: Date.now() + (Number(j.expires_in) || 300) * 1000, c, at: Date.now()}); }
async function ask4(path, body, json) {
  const r = await fetch(LOGIN + path, {method: 'POST', headers: {'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded'}, body: json ? JSON.stringify(body) : new URLSearchParams(body)});
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw oops('refused', (j && (j.error_description || j.error)) || r.status);
  return j;
}
async function connect() {
  let id = store.get(APPID, '');
  if (typeof id !== 'string' || !id) {
    const j = await ask4('register', {client_name: 'Foorooghmand app', redirect_uris: [BACK], grant_types: ['authorization_code', 'refresh_token'], response_types: ['code'], token_endpoint_auth_method: 'none', application_type: 'web'}, true);
    id = j.client_id;
    if (!id) throw oops('refused', 'no id');
    store.set(APPID, id);
  }
  const v = random(48), s = random(18), h = urlsafe(bin(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(v)))));
  store.set(ASKED, {v, s, id, at: Date.now()});
  (window.top || window).location.assign(AUTH + '?' + new URLSearchParams({response_type: 'code', client_id: id, redirect_uri: BACK, code_challenge: h, code_challenge_method: 'S256', state: s, scope: 'openid profile email offline_access', resource: MCP}));
}
async function renew(was) {   // one tab at a time, also with the tabs of «لینک»: the ticket for a new key can be used only once
  const go = async () => {
    const k = held();
    if (!k || !k.r) return false;
    if (k.a !== was) return true;
    try { hold(await ask4('token', {grant_type: 'refresh_token', refresh_token: k.r, client_id: k.c, resource: MCP}), k.c, k.r); return true; }
    catch (e) {
      if (!e.code) { try { await fetch('https://connect.composio.dev/.well-known/oauth-protected-resource', {cache: 'no-store'}); } catch (x) { throw oops('net'); } }
      store.set(KEYS, null);
      return false;
    }
  };
  return navigator.locks ? navigator.locks.request('tapagh.link', go) : go();
}
let sid = '', hello = null, rid = 0;
async function post(msg, again) {
  let k = held();
  if (!k) throw oops('login');
  if (k.a && k.e - Date.now() < 60000) { if (!(await renew(k.a))) throw oops('login'); k = held(); }
  const h = {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18'};
  if (k.ck) h['x-consumer-api-key'] = k.ck; else h.Authorization = 'Bearer ' + k.a;
  if (sid) h['Mcp-Session-Id'] = sid;
  const stop = new AbortController(), late = setTimeout(() => stop.abort(), 175000);
  let r, t;
  try { r = await fetch(MCP, {method: 'POST', headers: h, body: JSON.stringify(msg), signal: stop.signal}); t = await r.text(); } catch (e) { throw oops('net', e && e.message); } finally { clearTimeout(late); }
  if (r.status === 401 || r.status === 403) { if (!again && k.a && await renew(k.a)) return post(msg, true); if (k.ck) store.set(KEYS, null); throw oops('login', t); }
  if (r.status === 404 && sid) { sid = ''; hello = null; throw oops('session'); }
  if (r.status === 429) throw oops('busy');
  if (!r.ok) throw oops('http', r.status + ' ' + t.slice(0, 160));
  sid = r.headers.get('mcp-session-id') || sid;
  if (msg.id === undefined) return null;
  let m = null;
  const look1 = x => { try { const j = JSON.parse(x); if (j && j.id === msg.id) m = j; } catch (e) {} };
  if (/^\s*\{/.test(t)) look1(t); else t.split(/\r?\n\r?\n/).forEach(ev => look1(ev.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n')));
  if (!m) throw oops('empty', t.slice(0, 160));
  if (m.error) throw oops('rpc', m.error.message);
  return m.result;
}
async function run(code) {   // a few lines in a room of their own over there; the answer comes back between two marks
  for (let n = 0; ; n++) {
    try {
      if (!hello) hello = (async () => { await post({jsonrpc: '2.0', id: ++rid, method: 'initialize', params: {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'foorooghmand-app', version: '1.0'}}}); await post({jsonrpc: '2.0', method: 'notifications/initialized'}).catch(() => {}); })();
      try { await hello; } catch (e) { hello = null; throw e; }
      const wrapped = "import base64 as _lkb\n_lk = {k: globals().get(k) for k in ('invoke_llm', 'run_composio_tool', 'upload_local_file')}\nexec(_lkb.b64decode('" + b64(code) + "').decode(), _lk)\n_lk['OUT']";
      const r = JSON.stringify(await post({jsonrpc: '2.0', id: ++rid, method: 'tools/call', params: {name: TOOL, arguments: {code_to_execute: wrapped, thought: 'Read what a link says'}}}));
      const m = r.match(/LK1:([A-Za-z0-9+/=]*):LK2/);
      if (!m) throw oops('answer', r.slice(0, 400));
      return m[1];
    } catch (e) {
      if (n >= 3 || !/^(net|session|busy|http|empty)$/.test(e.code || '')) throw e;
      await sleep(1500 * (n + 1));
    }
  }
}
const unpack = async s => s ? JSON.parse(await inflate(u8(s), 'deflate')) : {};
/* the programs: worker, finish and ocr are those of «لینک», read out of its page so that they are always the ones that work there; cast.py is this part's own */
let P = null;
async function programs() {
  if (P) return P;
  const x = '?x=' + Date.now(), get = async u => { const r = await fetch(u, {cache: 'no-store'}); if (!r.ok) throw oops('net', u + ' ' + r.status); return r.text(); };
  let page, cast;
  try { [page, cast] = await Promise.all([get('../link/' + x), get('cast.py' + x)]); } catch (e) { throw e.code ? e : oops('net', e && e.message); }
  const m = page.match(/<script type="text\/plain" id="locked">([\s\S]*?)<\/script>/);
  if (!m) throw oops('page');
  const key = await crypto.subtle.importKey('raw', await crypto.subtle.digest('SHA-256', new TextEncoder().encode('tapagh-feed-v1|' + inbox())), 'AES-GCM', false, ['decrypt']);
  const a = u8(m[1].replace(/\s+/g, '')), o = JSON.parse(await inflate(await crypto.subtle.decrypt({name: 'AES-GCM', iv: a.slice(0, 12), additionalData: new TextEncoder().encode('tapagh-link')}, key, a.slice(12)), 'deflate-raw'));
  if (!o.worker || !o.finish || !/^def cast\(D\)/m.test(cast)) throw oops('page');
  return P = Object.assign(o, {cast});
}
const LK = '/home/user/lk2/';
const put = n => "_p = '" + LK + n + ".py'; _b = base64.b64decode('" + b64(P[n]) + "')\nif not os.path.exists(_p) or open(_p, 'rb').read() != _b: open(_p, 'wb').write(_b)\n";
const begin = j => "import os, base64, subprocess\nos.makedirs('/home/user/lk2', exist_ok=True)\n" + put('worker') + "subprocess.Popen(['nohup', 'python', _p, '" + j.id + "', base64.b64decode('" + b64(j.url) + "').decode()], stdout=open('" + LK + j.id + ".log', 'w'), stderr=subprocess.STDOUT, start_new_session=True)\nOUT = 'LK1:ok:LK2'";
const look = (j, t) => "import time, json, zlib, base64\n_t = time.time(); _j = {}\nwhile True:\n    try: _j = json.load(open('" + LK + j.id + ".json'))\n    except Exception: _j = {}\n    if _j.get('step') in ('done', 'error') or (_j and _j.get('t', 0) != " + t + ") or time.time() - _t > 11: break\n    time.sleep(.5)\n_s = {k: _j.get(k) for k in ('step', 't', 'dur', 'at', 'kind', 'err')}\nOUT = 'LK1:' + base64.b64encode(zlib.compress(json.dumps(_s).encode(), 9)).decode() + ':LK2'";
const finish = j => "import os, base64\n" + put('ocr') + put('finish') + "J = '" + j.id + "'\nexec(open('" + LK + "finish.py').read())";
const own = (what, arg) => "import json, base64\nG = {'invoke_llm': invoke_llm, 'run_composio_tool': run_composio_tool, 'upload_local_file': upload_local_file, 'FOLDER': '" + String(P.folder || '').replace(/[^\w-]/g, '') + "'}\nexec(base64.b64decode('" + b64(P.cast) + "').decode(), G)\n_a = json.loads(base64.b64decode('" + b64(JSON.stringify(arg)) + "').decode())\nOUT = " + (what === 'add' ? "'LK1:' + G['add'](_a) + ':LK2'" : "G['pack'](G['" + what + "'](_a))");

/* ---------- links ---------- */
const SITES = [[/instagram\.com/, 'اینستاگرام'], [/youtu\.?be/, 'یوتیوب'], [/tiktok\.com/, 'تیک‌تاک'], [/facebook\.com|fb\.watch/, 'فیس‌بوک'], [/(^|\.)(x|twitter)\.com/, 'ایکس']];
const siteOf = u => { let h = ''; try { h = new URL(u).hostname.replace(/^www\./, ''); } catch (e) {} const s = SITES.find(x => x[0].test(h)); return s ? s[1] : h; };
const codeOf = u => (String(u).match(/instagram\.com\/(?:[\w.]+\/)?(?:reels?|p|tv)\/([\w-]{5,})/) || [])[1] || '';
const vid = u => { const c = codeOf(u), m = String(u).match(/(?:youtu\.be\/|[?&]v=|\/shorts\/)([\w-]{6,})/); return c ? 'ig/' + c : m ? 'yt/' + m[1] : String(u).replace(/[?#].*$/, '').replace(/\/$/, '').replace(/^https?:\/\/(www\.|m\.)?/, ''); };
const linkOf = d => d.url || (d.code ? 'https://www.instagram.com/reel/' + d.code + '/' : '');
const isPage = u => /^https?:\/\/(www\.)?instagram\.com\/(?!(p|reel|reels|tv|stories|share|explore|accounts)\/)[\w.]+\/?([?#].*)?$|^https?:\/\/(www\.|m\.)?tiktok\.com\/@[\w.]+\/?([?#].*)?$/.test(u);
const plain = t => String(t || '').replace(/[\u{1F000}-\u{1FAFF}\u2600-\u27BF\uFE0F\u200D]/gu, '').replace(/[ \t]+/g, ' ').trim();
const mmss = s => { s = Math.max(0, Math.round(s || 0)); return D.fa(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); };
function dayOf(code) {   // the day a post went up stands in its own name; in the calendar the cards use
  if (!/^[\w-]{11}$/.test(code)) return '';
  let n = 0n;
  for (const c of code) n = n * 64n + BigInt('ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'.indexOf(c));
  try { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US-u-ca-persian', {year: 'numeric', month: 'numeric', day: 'numeric'}).formatToParts(new Date(Number(n >> 23n) + 1314220021721)).map(x => [x.type, x.value])); return [p.year, p.month, p.day].map(x => parseInt(x, 10)).join('-'); } catch (e) { return ''; }
}
function take(text) {
  let v = String(text || '').trim();
  if (v && !/^https?:/i.test(v) && /^[\w-]+(\.[\w-]+)+\//.test(v)) v = 'https://' + v;
  const m = v.match(/https?:\/\/[^\s<>"']+/);
  if (!m) return false;
  const url = m[0];
  if (isPage(url)) { D.toast('این لینکِ یه پیجه. لینکِ خودِ ویدیو رو بذار.', 4200); return true; }
  const old = D.cards().find(c => linkOf(c) && vid(linkOf(c)) === vid(url));
  if (old && (old.full || !old.ask)) { D.toast('اینو از قبل داری. همینه.'); D.open(old.id); return true; }
  const w = box().wait.find(j => vid(j.url) === vid(url));
  if (w) { if (w.err) retry(w.id); D.toast(held() ? 'همین الان دارم می‌خونمش.' : 'اینو از قبل نگه داشتم.'); paint(); return true; }
  queue(url, old ? old.id : '');
  return true;
}
function queue(url, to) {   // to: the card that waits for these words
  change(o => { o.wait.push({id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), url, at: Date.now(), ...(to ? {to} : {})}); });
  paint();
  work();
}
const edit = (id, patch) => change(o => { const j = o.wait.find(x => x.id === id); if (j) Object.assign(j, patch); return j; });
function retry(id) { edit(id, {err: '', act: '', st: ''}); paint(); work(); }
const dropJob = id => { change(o => { o.wait = o.wait.filter(x => x.id !== id); }); paint(); };

function why(e) {
  const c = String((e && e.code) || ''), m = String((e && e.message) || '');
  if (c === 'net') return 'اینترنت قطع شد. دوباره بزن.';
  if (c === 'link' && /rate.?limit|too many|\b429\b|login|log in|private|cookies|empty media|not available/i.test(m)) return 'سایتش الان راه نمی‌ده، یا این پست خصوصیه. چند دقیقه‌ی دیگه «دوباره» رو بزن؛ اگه بازم نشد، همین لینک رو تو چت بفرست.';
  if (c === 'busy' || /rate.?limit|too many/i.test(m)) return 'الان خیلی شلوغه. یکی دو دقیقه‌ی دیگه دوباره بزن.';
  if (/quota|limit (reached|exceeded)|upgrade|insufficient/i.test(m)) return 'سهمِ این ماهِ حسابِ Composio تموم شده.';
  if (c === 'link') return 'این لینک باز نشد. ببین درست کپی شده یا نه.';
  if (c === 'late') return 'خیلی طول کشید. دوباره بزن.';
  return 'نشد که بخونمش. دوباره بزن؛ اگه بازم نشد، همین لینک رو تو چت بفرست.';
}
const saying = {};
function tell(j, text, pct) { saying[j.id] = {text, pct}; const li = document.getElementById('j-' + j.id); if (li) { const b = li.querySelector('b'); if (b.textContent !== text) b.textContent = text; li.querySelector('.pb i').style.width = pct + '%'; } if (j.to && D.cur() && D.cur().id === j.to) words(D.cur()); }

async function readOne(j) {
  const still = () => box().wait.some(x => x.id === j.id);
  tell(j, 'دارم لینک رو باز می‌کنم', 4);
  await programs();
  if (j.st !== 'run') { await run(begin(j)); j = edit(j.id, {st: 'run', from: Date.now()}) || j; }
  let t = -1, none = 0;
  while (true) {
    const s = await unpack(await run(look(j, t)));
    if (!still()) return;
    if (s.t == null) { if (++none > 2) { if (j.twice) throw oops('late'); return readOne(edit(j.id, {st: '', twice: 1}) || j); } continue; }
    t = s.t;
    if (s.step === 'done') { if (s.kind === 'profile') throw oops('say', 'این لینکِ یه پیجه. لینکِ خودِ ویدیو رو بذار.'); break; }
    if (s.step === 'error') throw oops('link', s.err);
    if (Date.now() - j.from > 15 * 60000) throw oops('late');
    const p = s.dur && s.at ? Math.min(1, s.at / s.dur) : 0;
    if (s.step === 'listen') tell(j, p ? 'دارم گوش می‌دم، ' + mmss(s.at) + ' از ' + mmss(s.dur) : 'دارم به حرفاش گوش می‌دم', 24 + 28 * p);
    else tell(j, {info: 'دارم لینک رو باز می‌کنم', sound: 'دارم صداش رو می‌گیرم', tools: 'بارِ اوله، دارم ابزارش رو آماده می‌کنم. یه دقیقه طول می‌کشه'}[s.step] || 'دارم لینک رو باز می‌کنم', {info: 9, sound: 16, tools: 18}[s.step] || 6);
  }
  tell(j, 'دارم فارسیش می‌کنم', 56);
  const r = await unpack(await run(finish(j)));
  if (!still()) return;
  if (r.kind === 'page') throw oops('say', 'این لینکِ یه ویدیو نیست.');
  if (!(r.segs || []).length || /^(silent|nothing|song)$/.test(r.what || '')) throw oops('say', r.what === 'song' ? 'رو این ویدیو فقط آهنگه و کسی حرف نمی‌زنه، پس دونفره نمی‌شه.' : 'تو این ویدیو کسی حرف نمی‌زنه، پس دونفره نمی‌شه.');
  tell(j, 'دارم می‌بینم کی چی می‌گه', 72);
  const old = j.to ? D.cards().find(c => c.id === j.to) : null;
  let creep = 72;
  const up = setInterval(() => { creep = Math.min(95, creep + 1.6); tell(j, 'دارم می‌بینم کی چی می‌گه', creep); }, 2500);
  let o;
  try { o = await unpack(await run(own('cast', {segs: r.segs, fa: r.fa, pics: r.pics, names: old && old.look ? Object.keys(old.look) : []}))); } finally { clearInterval(up); }
  if (!still()) return;
  if (o.people === 1) throw oops('solo');
  if (!(o.lines || []).length) throw oops('answer');
  const at = Date.now();
  change(b => {
    b.wait = b.wait.filter(x => x.id !== j.id);
    if (old) {   // the card stood there already and only waited for the video's own words
      const had = b.cards.find(x => x.id === old.id), c = Object.assign({}, had ? had.c : bare(old), {full: script(o), how: Object.assign({}, old.how, {full: hows(o)})});
      const same = Object.keys(old.look || {}).length === Object.keys(o.look || {}).length;
      if (!same) c.look = Object.assign({}, old.look, o.look);
      delete c.ask;
      if (had) { had.c = c; had.rv = (had.rv || 0) + 1; delete had.sh; } else b.cards.push({id: old.id, u: j.url, at: new Date(at).toISOString(), rv: 1, c});
    } else b.cards.push({id: j.id, u: j.url, at: new Date(at).toISOString(), rv: 1, c: cardFrom(j, r, o)});
  });
  merge(old ? '' : j.id);
  D.toast(old ? 'حرفای خودِ ویدیو اومد ✓' : 'حاضره ✓ کارتش اولِ همه‌ست.', 4200);
  share();
}
const bare = c => { const o = Object.assign({}, c); ['give', 'nw', 'id'].forEach(k => delete o[k]); return o; };
const script = o => (o.place ? '[' + o.place + ']\n' : '') + o.lines.map(l => l.who + ': ' + l.say).join('\n');
const hows = o => o.lines.filter(l => l.who !== 'آرین').map(l => l.how || '');
const MAKE = 'گوشی رو عمودی بذار روبه‌روت، هم‌قدِ چشمات. هر خطی رو که گفتی، یه نفس صبر کن و گوش بده، بعد برو سراغِ خطِ بعدی. اون سکوت‌ها لازمه، چون وقتی اون یکی حرف می‌زنه، تصویرِ گوش دادنِ تو هم میاد.';
function cardFrom(j, r, o) {
  const m = r.meta || {}, code = codeOf(j.url) || codeOf(m.webpage_url || ''), who = plain(/tiktok\.com/.test(j.url) ? m.uploader || m.channel : m.channel || m.uploader).replace(/^@/, ''), num = v => Number(v) > 0 ? Math.round(Number(v)) : 0;
  return {real: 1, url: j.url, code, handle: who, kind: siteOf(j.url), date: dayOf(code), len: Math.round(Number(r.dur) || Number(m.duration) || 0), likes: num(m.like_count), views: num(m.view_count), topic: plain(o.topic), guests: Object.keys(o.look || {}).join(' و '),
    title: plain(o.title) || plain(o.gist).slice(0, 80), cover1: plain(o.cover1), cover2: plain(o.cover2), what: plain(o.gist), idea: plain(o.role), make: MAKE, full: script(o), how: {full: hows(o)}, caption: o.caption || '', look: o.look || {}};
}

/* ---------- the cards of links among the others ---------- */
function merge(fresh) {   // fresh: the one that has just been made here
  const o = box();
  D.put(o.cards.filter(c => c && c.id && c.c && !o.gone[c.id]).sort((a, b) => String(b.at).localeCompare(String(a.at))).map(c => Object.assign({}, c.c, {id: c.id, give: 1, at: c.at}, c.id === fresh || c.nw ? {nw: 1} : {})));
  paint();
}
async function openShared(j) {
  const te = new TextEncoder(), sha = async a => new Uint8Array(await crypto.subtle.digest('SHA-256', a)), join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; };
  const curve = {name: 'ECDH', namedCurve: 'P-256'}, theirs = u8(j.k), box1 = u8(j.d), d = await sha(te.encode('tapagh-daily-key-v1|' + inbox()));
  // his own number comes out of the address of his inbox and stands nowhere; p is its public half
  const pub = u8(j.p), jw = a => urlsafe(bin(a)), mine = await crypto.subtle.importKey('jwk', {kty: 'EC', crv: 'P-256', ext: true, d: jw(d), x: jw(pub.slice(1, 33)), y: jw(pub.slice(33))}, curve, false, ['deriveBits']);
  const both = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, curve, false, [])}, mine, 256));
  const key = await crypto.subtle.importKey('raw', await sha(join(te.encode('tapagh-duo-new-v1|'), both, theirs)), 'AES-GCM', false, ['decrypt']);
  return JSON.parse(await inflate(await crypto.subtle.decrypt({name: 'AES-GCM', iv: box1.slice(0, 12), additionalData: te.encode('tapagh-duo-new')}, key, box1.slice(12)), 'deflate-raw'));
}
let asked = 0, seenAt = '';
async function shared(first) {   // what his other devices have made
  if (!first && Date.now() - asked < 45000) return;
  asked = Date.now();
  try {
    const r = await fetch('new.json?x=' + asked, {cache: 'no-store'});
    if (!r.ok) return;
    const j = await r.json();
    if (!j || !j.d || j.at === seenAt) return;
    const p = await openShared(j);
    seenAt = j.at;
    let n = 0;
    change(o => {
      Object.entries(obj(p.gone)).forEach(([id, t]) => { if (!o.gone[id]) { o.gone[id] = t; n++; } });
      (p.cards || []).forEach(c => {
        if (!c || !c.id || !c.c || o.gone[c.id]) return;
        const had = o.cards.find(x => x.id === c.id);
        if (!had) { o.cards.push(Object.assign({}, c, {sh: Date.now(), nw: first === 'quiet' ? 0 : 1})); n++; }
        else if ((c.rv || 0) > (had.rv || 0)) { Object.assign(had, c, {sh: Date.now()}); n++; }
        else if ((c.rv || 0) === (had.rv || 0)) had.sh = had.sh || Date.now();
      });
      const all = Object.keys(o.gone); if (all.length > 200) all.slice(0, all.length - 200).forEach(k => delete o.gone[k]);
      o.cards = o.cards.filter(c => !o.gone[c.id]);
    });
    if (n) merge();
  } catch (e) { console.warn('duo new', e && (e.code || e.name), e && e.message); }
}
let sharing = false, tries = 0;
async function share() {
  if (sharing || reading || !held()) return;
  const o = box(), L = o.cards.filter(c => !c.sh).slice(0, 8), G = Object.fromEntries(Object.entries(o.gone).filter(([id]) => !obj(o.told)[id]));
  if (!L.length && !Object.keys(G).length) return;
  sharing = true;
  try {
    await programs();
    await run(own('add', {cards: L.map(c => ({id: c.id, u: c.u, at: c.at, rv: c.rv || 1, c: c.c})), gone: G}));
    change(b => { L.forEach(c => { const x = b.cards.find(y => y.id === c.id); if (x && (x.rv || 0) === (c.rv || 0)) x.sh = Date.now(); }); b.told = Object.assign(obj(b.told), G); });
    tries = 0;
  } catch (e) { console.warn('share', e && e.code, e && e.message); if (++tries < 3) setTimeout(share, 30000 * tries); }
  sharing = false;
}
let reading = false;
async function work() {
  if (reading || !D || !inbox()) return;
  reading = true;
  const all = async () => {
    while (held()) {
      const j = box().wait.find(x => !x.err);
      if (!j) break;
      paint();
      try { await readOne(j); }
      catch (e) {
        if (e && e.code === 'login') { paint(); break; }
        edit(j.id, e && e.code === 'solo' ? {err: 'تو این ویدیو فقط یه نفر حرف می‌زنه، پس دونفره نمی‌شه. اگه می‌خوای حرفاش رو خودت بگی، ببرش تو بخشِ «لینک».', act: 'link'} : {err: e && e.code === 'say' ? e.message : why(e), act: e && e.code === 'say' ? 'none' : ''});
        console.warn('duo link', e && e.code, e && e.message);
      }
      delete saying[j.id];
      paint();
    }
  };
  try { if (navigator.locks) await navigator.locks.request('tapagh.duo.read', {ifAvailable: true}, l => l ? all() : null); else await all(); }
  finally { reading = false; paint(); share(); }
}

/* ---------- the place for a link, on the board ---------- */
function paint() {
  if (!D) return;
  const {$, el} = D, o = box(), on = !!held();
  $('give').hidden = !inbox();
  $('jobs').replaceChildren(...o.wait.map(j => {
    const li = el('li'), r = el('div', 'r1'), s = saying[j.id] || {}, b = el('b', '', j.err || (on ? s.text || 'تو صفه' : 'نگهش داشتم. وصل که بشی می‌خونمش.')), x = el('button', 'jx', '×');
    li.id = 'j-' + j.id;
    x.type = 'button'; x.setAttribute('aria-label', 'ولش کن'); x.onclick = () => dropJob(j.id);
    r.append(b);
    if (j.err && j.act !== 'none') {
      const a = el('button', '', j.act === 'link' ? 'ببرش تو لینک' : 'دوباره');
      a.type = 'button';
      a.onclick = () => { if (j.act !== 'link') { retry(j.id); return; } if (D.holding()) { D.toast('یه ضبط هنوز نرفته تو درایو؛ اول اونو بفرست.', 4200); return; } dropJob(j.id); (window.top || window).location.assign(new URL('../app/?text=' + encodeURIComponent(j.url), location.href).href); };
      r.append(a);
    }
    r.append(x);
    li.append(r, el('small', '', j.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\?.*$/, '')));
    if (!j.err && on) { const p = el('div', 'pb'), i = el('i'); i.style.width = (s.pct || 2) + '%'; p.append(i); li.append(p); }
    return li;
  }));
  const need = !on && (o.wait.some(j => !j.err) || D.cards().some(c => c.ask));
  $('con').hidden = !need;
  if (D.cur()) words(D.cur());
}
async function sign() {
  if (D.holding()) { D.toast('یه ضبط هنوز نرفته تو درایو؛ اول اونو بفرست.', 4200); return; }
  try { await connect(); }
  catch (e) { D.toast(navigator.onLine ? 'وصل نشد. از بخشِ «لینک» وصلش کن، بعد برگرد همین‌جا.' : 'اینترنت قطعه. وصل که شد دوباره بزن.', 5000); console.warn('connect', e && e.code, e && e.message); }
}

/* a card that stands here before the video's own words have come: where they are now, in the place of the text */
function words(d) {
  const {$, el} = D, w = $('fwait'), open = !!d.ask && !d.full && D.tab() === 'full';
  w.hidden = !open;
  $('text').hidden = open;
  if (!open) return;
  const j = box().wait.find(x => x.to === d.id), s = j && saying[j.id], b = el('button', '', ''), p = el('p');
  b.type = 'button';
  if (!held()) { p.textContent = 'حرفای خودِ ویدیو هنوز این‌جا نیست، چون این دستگاه وصل نیست. یه بار با حسابِ Composio وصلش کن تا همین‌جا بیارمشون.'; b.textContent = 'وصلش کن'; b.onclick = sign; }
  else if (j && j.err) { p.textContent = j.err; b.textContent = 'دوباره'; b.onclick = () => retry(j.id); }
  else if (j) { p.textContent = (s && s.text) || 'تو صفه'; b.hidden = true; }
  else { p.textContent = 'حرفای خودِ ویدیو هنوز این‌جا نیست.'; b.textContent = 'بیارش'; b.onclick = () => queue(linkOf(d), d.id); }
  const key = p.textContent + b.textContent;
  if (w.dataset.k === key && w.firstChild) return;
  w.dataset.k = key;
  w.replaceChildren(p, b);
}
function fetchWords() {   // cards whose words are still missing get them by themselves, once, where this device can do it
  if (!held()) return;
  D.cards().filter(c => c.ask && !c.full && linkOf(c)).forEach(c => { const o = box(); if (!o.wait.some(j => vid(j.url) === vid(linkOf(c)))) queue(linkOf(c), c.id); });
}

/* ---------- Hoosha: the one who sits opposite him ---------- */
const HOOSHA = 'https://hoosha.ai/video/generate', RATE = 12, LONGEST = 30, SHORTEST = 4, ROOM_FOR = 1980;   // credits a second for Muse Video 2 at 720p; seconds in one clip; letters that fit into the address
const lying = () => !!(window.TakeShape && window.TakeShape.get() === 'h');   // «افقی» under «ضبط کن»: then her or his scene has to lie on its side too
const ROOM = 'a warm beige living room in the evening, a grey fabric sofa behind, green palm leaves at one side, one soft lamp';   // like the room he films himself in, so that the two pictures belong together
/* the four cards that stood here before: who sits opposite him now, since it is no longer the person of the video (idea, make: only where the old words said so) */
const BEFORE = {
  nakh2: {look: {'مرد': 'a man about 30, short black hair, trimmed beard, gentle curious face, plain dark green jacket, a thin red thread tied around his little finger'},
    idea: 'تو جای زنِ ویدیویی، همونی که افسانه‌ی نخِ قرمز رو تعریف می‌کنه. مرد رو هوشا می‌سازه؛ ازت می‌پرسه «یعنی چی؟» و بعد به تو گوش می‌ده.',
    make: 'یه نخ یا کاموای قرمز دورِ انگشتت ببند و دستت رو جوری بگیر که تو تصویر دیده بشه. سؤالت رو بپرس، یه نفس صبر کن که مرد جواب بده، بعد افسانه رو آروم تعریف کن. سرِ اون یکی نخ دورِ انگشتِ مرده.'},
  honest: {look: {'زن': 'a woman about 34, dark shoulder-length hair, tired but warm face, plain rust-coloured sweater', 'مرد': 'a man about 36, short dark hair, light stubble, stubborn face, plain navy shirt'},
    idea: 'تو جای تراپیستِ ویدیویی و همون جواب‌های خودش رو به زن و مرد می‌دی. زن و مرد رو هوشا می‌سازه و کنارِ هم روبه‌روت می‌شینن.'},
  burger: {look: {'زن': 'a woman about 28, long dark wavy hair, hopeful face, plain cream blouse', 'مرد': 'a man about 29, messy black hair, guilty smile, plain grey hoodie, a wrapped hamburger in each hand'}},
  yay: {look: {'مراجع': 'a man about 30, curly black hair, a very wide cheerful smile that drops for a moment, plain yellow sweater'},
    idea: 'تو جای تراپیستِ ویدیویی و همون جواب‌های خودش رو به مراجع می‌دی. مراجع رو هوشا می‌سازه و روبه‌روت می‌شینه.'}
};
const EN = {m: ['Navid', 'Kian', 'Omid'], f: ['Sara', 'Mina', 'Leila']};
const lines = t => String(t || '').split('\n').map(r => r.trim()).filter(l => l && l[0] !== '[' && !l.startsWith('عنوانِ')).map(l => { const m = l.match(/^([^:()]{1,24}?)(?:\s*\(([^)]*)\))?\s*:\s*(.+)$/); return m ? {w: m[1].trim(), x: m[3].replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim()} : null; }).filter(l => l && l.x);
const lasts = t => Math.max(1.6, t.split(/\s+/).filter(Boolean).length / 2.5 + .4);
function pieces(x, most) {   // a very long speech in parts, cut between its sentences
  const out = [];
  (x.match(/[^.!؟?…]+[.!؟?…]*\s*/g) || [x]).forEach(s => { const l = out.length - 1; if (l >= 0 && lasts(out[l] + s) <= most) out[l] += s; else out.push(s); });
  return out.map(s => s.trim()).filter(Boolean);
}
function scenes(d, text, how) {
  const L = lines(text), names = [...new Set(L.map(l => l.w))].filter(w => w !== 'آرین'), n = {m: 0, f: 0};
  if (!names.length || !names.some(w => (d.look || {})[w])) return [];
  const who = Object.fromEntries(names.map(w => { const l = (d.look || {})[w] || 'a person about 30, dark hair, plain clothes', f = /\b(woman|girl|lady|mother|grandmother|sister|wife)\b/i.test(l); return [w, {n: EN[f ? 'f' : 'm'][n[f ? 'f' : 'm']++] || 'Person ' + (n.m + n.f), he: f ? 'she' : 'he', his: f ? 'her' : 'his', l: l.replace(/^An? /, x => x.toLowerCase()).replace(/^an ordinary /, 'an ').replace(/\.\s*$/, '')}]; }));
  const all = [];
  let c = null, g = 0;
  const start = () => { c = {t: 0, b: [], w: []}; all.push(c); };
  L.forEach((l, i) => {
    const next = L[i + 1];
    if (l.w === 'آرین') { if (c && c.b.length && !c.b[c.b.length - 1].gap) { const s = next ? 1.6 : 3.4; c.b.push({gap: 1, s}); c.t += s; } return; }
    const h = (how && how[g]) || ''; g++;
    pieces(l.x, 22).forEach(x => {
      const s = lasts(x);
      if (!c || (c.b.length && (c.t + s + 1.6 > LONGEST || write(d, {b: c.b.concat({p: who[l.w], x, h, s}), w: c.w}, who, 30, 1).length > ROOM_FOR))) start();
      c.b.push({p: who[l.w], x, h, s}); c.t += s;
      if (!c.w.includes(l.w)) c.w.push(l.w);
    });
  });
  return all.map((x, i) => { const secs = Math.min(LONGEST, Math.max(SHORTEST, Math.ceil(x.t))); let p = write(d, x, who, secs, i); if (p.length > ROOM_FOR) p = write(d, {b: x.b.map(b => Object.assign({}, b, {h: ''})), w: x.w}, who, secs, i); return {secs, credits: secs * RATE, prompt: p, says: x.b.filter(b => b.x).map(b => b.x)}; });
}
function write(d, sc, who, secs, nth) {   // what Muse reads: who, where, the camera, then second by second who says what, then what must not happen
  const W = sc.w.map(w => who[w]), one = W.length < 2, a = W[0] || {n: 'Navid', he: 'he', his: 'his', l: 'a man about 30'}, H = one ? a.he : 'they', cap = s => s[0].toUpperCase() + s.slice(1);
  let t = 0;
  const beats = sc.b.map((b, i) => {
    const from = t; t += b.s;
    const span = from.toFixed(1) + '-' + (i === sc.b.length - 1 ? secs : t).toFixed(1).replace(/\.0$/, '') + ' s: ';
    if (b.gap) return span + (one ? a.n + ' closes ' + a.his + ' mouth and listens.' : 'they close their mouths and listen.');
    return span + b.p.n + (one ? '' : ' turns to the friend and') + ' says: "' + b.x.replace(/"/g, '') + '"' + (b.h ? ' (' + b.h.replace(/[().]/g, '').trim().toLowerCase() + ')' : '');
  });
  return ['Photorealistic live-action scene, ' + (lying() ? 'horizontal 16:9' : 'vertical 9:16') + ', ' + secs + ' seconds, one continuous take, no cuts. It looks like real footage of a real talk at home.',
    (nth ? (one ? a.n + ' is the person in @Image1: same face, hair and clothes. ' : W.map(p => p.n).join(' and ') + ' are the people in @Image1: same faces, hair and clothes. ') : '') + (one ? a.n + ' is ' + a.l + '.' : W.map((p, i) => (i ? 'On the right ' : 'On the left ') + p.n + ', ' + p.l + '.').join(' ')) + ' ' + cap(H) + (one ? ' sits' : ' sit side by side') + ' in ' + (d.room || ROOM) + ', facing a friend who is right beside the camera and is never seen or heard.',
    (one ? 'Medium close-up' : 'Medium shot of them together') + ' at eye level, shallow depth of field, very slight handheld movement, soft warm light from one side, natural skin.',
    beats.join('\n'),
    'All speech is everyday Persian (Farsi), Tehran accent, natural and unhurried. Each quoted line is spoken once, word for word, with exact lip sync, only by the one named. While listening ' + H + (one ? ' stays' : ' stay') + ' silent, mouth closed, with small natural reactions. Only quiet room sound. No music, no narration, no captions, no text on screen.'].join('\n');
}
const lookOf = d => d.look ? d : BEFORE[d.id] ? Object.assign({}, d, BEFORE[d.id]) : d;
const clipName = (d, v, n) => { const t = new Date(), z = x => String(x).padStart(2, '0'); return 'duoclip-' + d.id + '-' + n + (v === 'short' ? 'k' : '') + '-' + z(t.getMonth() + 1) + z(t.getDate()) + '-' + z(t.getHours()) + z(t.getMinutes()) + '.mp4'; };
const going = {};   // clips on their way: card.version.scene -> how far
async function clip(d, v, n, file, sc) {
  const k = d.id + '.' + v + '.' + n, url = inbox(), PIECE = window.__clipPart || 16 * 1048576;
  if (going[k]) return;
  if (!url) { D.toast('این دستگاه به درایوت وصل نیست.', 4200); return; }
  if (!/^video\//.test(file.type || 'video/mp4') || file.size < 1000) { D.toast('این فایلِ ویدیو نیست.', 3600); return; }
  if (file.size > 300 * 1048576) { D.toast('خیلی بزرگه. همون فایلی رو بده که هوشا ساخته.', 4200); return; }
  const parts = Math.max(1, Math.ceil(file.size / PIECE)), uid = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), name = clipName(d, v, n), mime = String(file.type || 'video/mp4').split(';')[0];
  const meta = {v: 1, app: 'tapagh-duoclip', card: d.id, scene: n, of: sc.of, ver: v, shape: lying() ? 'h' : 'v', t: d.title, reel: linkOf(d), prompt: sc.prompt.slice(0, 2000), note: 'صحنه‌ی نفرِ مقابله که هوشا ساخته. ضبط نیست و خودش ادیت نمی‌شه؛ با ضبطِ duo-' + d.id + ' کنارِ هم میاد.'};
  const read = blob => new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(String(r.result).replace(/^[^,]*,/, '')); r.onerror = () => no(r.error); r.readAsDataURL(blob); });
  going[k] = {n: 0, of: parts};
  hoosha(d);
  try {
    for (let i = 1; i <= parts; i++) {
      const data = await read(file.slice((i - 1) * PIECE, Math.min(file.size, i * PIECE)));
      for (let x = 1; ; x++) {
        try {
          const r = await fetch(url, {method: 'POST', body: JSON.stringify({app: 'tapagh', kind: 'video', id: uid, part: i, parts, size: file.size, name, mime, data, meta})}), j = await r.json();
          if (!j || !j.ok) throw oops('http', j && j.error);
          break;
        } catch (e) { if (x >= 3) throw e; await sleep(2000 * x); }
      }
      going[k].n = i;
      if (D.cur() === d) hoosha(d);
    }
    change(o => { o.clip[d.id] = Object.assign(obj(o.clip[d.id]), {[v + '.' + n]: Date.now()}); });
    D.toast('صحنه‌ی هوشا رسید ✓', 3600);
  } catch (e) { D.toast('فیلم نرفت. اینترنت رو چک کن و دوباره بدش.', 4600); console.warn('clip', e && e.code, e && e.message); }
  delete going[k];
  if (D.cur()) hoosha(D.cur());
}
let shownFor = '';
function hoosha(d0) {
  const {$, el, fa} = D, d = lookOf(d0), v = D.ver(d0), text = D.val(d0, v), L = scenes(d, text, d.how && d.how[v]), s = $('hoosha');
  s.hidden = !L.length;
  if (!L.length) { shownFor = ''; return; }
  const done = obj(box().clip[d.id]), all = L.reduce((n, x) => n + x.credits, 0);
  $('hsum').textContent = L.length > 1 ? 'این یکی ' + fa(L.length) + ' تا صحنه داره و روی هم ' + fa(all) + ' اعتبارِ هوشا می‌خواد.' : '';
  const key = JSON.stringify([d.id, v, L.map(x => x.prompt), done, Object.entries(going).filter(([k]) => k.startsWith(d.id + '.'))]);
  if (key === shownFor) return;
  shownFor = key;
  $('hlist').replaceChildren(...L.map((x, i) => {
    const li = el('li'), n = i + 1, go = el('a', 'go', 'بسازش تو هوشا'), cp = el('button', '', 'کپیِ دستورش'), up = el('label', 'up', ''), f = el('input'), g = going[d.id + '.' + v + '.' + n], at = done[v + '.' + n];
    go.href = HOOSHA + '?model=muse-video-2&prompt=' + encodeURIComponent(x.prompt); go.target = '_blank'; go.rel = 'noopener noreferrer';
    cp.type = 'button'; cp.onclick = async () => { const ok = await D.copyText(x.prompt); cp.textContent = ok ? 'کپی شد' : 'نشد'; setTimeout(() => { cp.textContent = 'کپیِ دستورش'; }, 1500); };
    f.type = 'file'; f.accept = 'video/*'; f.setAttribute('aria-label', 'فیلمِ صحنه‌ی ' + fa(n)); f.disabled = !!g; f.onchange = () => { const q = f.files && f.files[0]; f.value = ''; if (q) clip(d0, v, n, q, Object.assign({of: L.length}, x)); };
    up.append(el('span', '', g ? 'داره می‌ره تو درایو' + (g.of > 1 ? ' · ' + fa(g.n) + ' از ' + fa(g.of) : '') : at ? 'رسید ✓ یکی دیگه بده' : 'فیلمش رو بده'), f);
    const head = el('p', 'hh'), b = el('b', '', L.length > 1 ? 'صحنه‌ی ' + fa(n) : 'صحنه‌ش');
    head.append(b, ' ' + fa(x.secs) + ' ثانیه، ' + fa(x.credits) + ' اعتبار');
    const say = el('p', 'hs', '«' + x.says[0].slice(0, 90) + (x.says[0].length > 90 || x.says.length > 1 ? '…' : '') + '»'), row = el('div', 'hr');
    row.append(go, cp, up);
    li.append(head, say, row, el('p', 'ht', 'متن و مدل خودش پر می‌شه. تو هوشا سایز رو بذار ' + (lying() ? '۱۶:۹' : '۹:۱۶') + ' و زمان رو ' + fa(x.secs) + ' ثانیه' + (i ? '، یه عکس از صحنه‌ی ۱ رو هم بده که همون آدم بمونه' : '') + '، بعد «تولید کن» رو بزن.'));
    return li;
  }));
}

/* ---------- what index.html calls ---------- */
function remove(d) {
  change(o => { o.gone[d.id] = Date.now(); o.cards = o.cards.filter(c => c.id !== d.id); });
  merge();
  share();
}
function swap(text) {   // «جامون رو عوض کن»: he takes the other one's part. Only where exactly two talk
  const L = lines(text), names = [...new Set(L.map(l => l.w))].filter(w => w !== 'آرین');
  if (names.length !== 1 || !L.some(l => l.w === 'آرین')) return '';
  const a = names[0], cut = r => { const m = r.match(/^(\s*)([^:()]{1,24}?)(\s*(?:\([^)]*\))?\s*:)/); return m && (m[2].trim() === a || m[2].trim() === 'آرین') ? m[1] + (m[2].trim() === a ? 'آرین' : a) + r.slice(m[1].length + m[2].length) : r; };
  return String(text).split('\n').map(cut).join('\n');
}
function start(tools) {
  D = tools;
  addEventListener('takeshape', () => { if (D.cur()) hoosha(D.cur()); });   // he switched between «عمودی» and «افقی»: the scenes are asked for in that shape
  const {$} = D;
  $('gf').addEventListener('submit', async e => {
    e.preventDefault();
    const g = $('gu');
    let v = g.value.trim();
    if (!v) { try { v = await navigator.clipboard.readText(); } catch (x) {} }
    if (take(v)) { g.value = ''; g.blur(); }
    else { D.toast(g.value.trim() ? 'این لینک نیست. باید با https شروع بشه.' : 'اول یه لینک بچسبون.', 3200); g.focus(); }
  });
  $('gu').addEventListener('paste', () => setTimeout(() => { if (/^\s*https?:\/\/\S+\s*$/.test($('gu').value)) $('gf').requestSubmit(); }, 60));
  $('conGo').addEventListener('click', sign);
  merge();
  if (D.cur()) { words(D.cur()); hoosha(D.cur()); }
  shared('first').then(() => { fetchWords(); paint(); work(); share(); });
  window.addEventListener('storage', e => { if (e.key === KEY) merge(); if (e.key === KEYS) { paint(); fetchWords(); work(); } });
  window.addEventListener('online', () => { box().wait.forEach(j => { if (/اینترنت/.test(j.err || '')) edit(j.id, {err: ''}); }); paint(); work(); share(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { shared().then(fetchWords); work(); } });
  setInterval(() => { if (!document.hidden && !D.holding()) shared(); }, 60000);
}
const seen = d => { if (d && d.give) change(o => { const c = o.cards.find(x => x.id === d.id); if (c && c.nw) c.nw = 0; }); };
window.Give = {start, one(d) { if (!D) return; seen(d); words(d); hoosha(d); }, text(d) { if (!D) return; words(d); hoosha(d); }, better: d => BEFORE[d.id] || {}, remove, swap, linkOf, _: {scenes, lines, dayOf, take, box}};
})();
