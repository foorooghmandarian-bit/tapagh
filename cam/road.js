/* road.js: how a take gets into his Drive. His words, 28 Dec 2026: «Chera engha dfrstdn tool mikeshe frstdn to drive va ebagr vaghty az app bironk kolan nemire».
   Until then every take went through his little Google script (tapagh.inbox) in pieces of 16 MB, two at a time, and the script needs about a minute and a half for each of them, however fast his internet is.
   Now there are two roads:
   1  straight: his own Composio (the sign-in of «لینک», tapagh.link.key) opens an upload address in his Drive for every piece, and the pieces go there as they are, three at a time, as fast as his line is.
      Every piece goes in bites of 8 MB: of a bite that breaks off Drive keeps nothing, and a piece goes on from the last bite that has arrived.
   2  through the script, as before, for a device that is not signed in there, or when the first road refuses: smaller pieces, and more of them at once.
   What lands in Drive is the same on both roads (a folder with the take's name, its JSON as description, <name>.partNNofMM in it; one piece: the file itself), so the hourly edit notices nothing, and a take
   can change from one to the other at any time.
   Not used, on purpose: Background Fetch (the browser itself sends, also when the app is closed). It works, but Chrome 159 falls over when such an upload is cancelled, and when any page is opened in it while
   one is on its way (components/download/internal/background_service/controller_impl.cc: OnUploadProgress looks up an entry that is gone); it would take a recording with it. What keeps the sending alive
   when he leaves the app is the small floating window of app/index.html.
   Used by cam/index.html and app/index.html: Road.send({id, blob, type, name, meta, hold, url, st, keep, tell, wait, part}) ends when all of the take has arrived (gives back its st), or throws; called
   again it goes on from where it was. st is what tapagh.cam.sent keeps of a take: {uid, parts, size, got: [pieces that have arrived], ps: size of a piece (none = 16 MB, as before 28 Dec), dir: its folder,
   up: {piece: address}, pc: per cent, done}. */
// a podcast episode whose take has arrived gets its tick in the podcast part (tapagh.recorded there); a few seconds are no episode
window.PodDone = (ep, secs) => {
  if (!ep || !(secs >= 20)) return;
  try {
    const r = JSON.parse(localStorage.getItem('tapagh.recorded') || '{}') || {}, u = JSON.parse(localStorage.getItem('tapagh.unrecorded') || '{}') || {};
    r[ep] = Date.now(); delete u[ep];
    localStorage.setItem('tapagh.recorded', JSON.stringify(r)); localStorage.setItem('tapagh.unrecorded', JSON.stringify(u));
  } catch (e) {}
};
window.Road = (() => {
'use strict';
const KEYS = 'tapagh.link.key', ROOM = 'tapagh.road.room', OFF = 'tapagh.road.off', FOLDER = 'ویدیوهای دوربین (برای ادیت)';
const MCP = 'https://connect.composio.dev/mcp', LOGIN = 'https://login.composio.dev/oauth2/', API = 'https://www.googleapis.com/';
const MB = 1048576, OLD = 16 * MB, BITE = 8 * MB, FDIR = 'application/vnd.google-apps.folder';
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const oops = (code, message) => Object.assign(new Error(String(message || code)), {code});
const late = (p, ms, code) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(oops(code || 'late')), ms); })]).finally(() => clearTimeout(t)); };

/* ---------- his Composio: the same sign-in as in «لینک», renewed under the same lock ---------- */
const held = () => { const k = store.get(KEYS, null); return k && typeof k === 'object' && (k.a || k.ck) ? k : null; };
async function renew(was) {
  const go = async () => {
    const k = held();
    if (!k || !k.r) return false;
    if (k.a !== was) return true;
    let r = null, j = null;
    try { r = await fetch(LOGIN + 'token', {method: 'POST', headers: {'Content-Type': 'application/x-www-form-urlencoded'}, body: new URLSearchParams({grant_type: 'refresh_token', refresh_token: k.r, client_id: k.c, resource: MCP})}); j = await r.json().catch(() => null); }
    catch (e) { throw oops('net', e && e.message); }
    if (!r.ok || !j || !j.access_token) return false;   // «لینک» deals with a sign-in that has ended; here the script's road is taken
    store.set(KEYS, {a: j.access_token, r: j.refresh_token || k.r, e: Date.now() + (Number(j.expires_in) || 300) * 1000, c: k.c, at: Date.now()});
    return true;
  };
  return navigator.locks ? navigator.locks.request('tapagh.link', go) : go();
}
let sid = '', hello = null, rid = 0;
async function post(msg, again) {
  let k = held();
  if (!k) throw oops('login');
  if (k.a && k.e - Date.now() < 60000) { if (!(await renew(k.a))) throw oops('login'); k = held(); if (!k) throw oops('login'); }
  const h = {'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', 'MCP-Protocol-Version': '2025-06-18'};
  if (k.ck) h['x-consumer-api-key'] = k.ck; else h.Authorization = 'Bearer ' + k.a;
  if (sid) h['Mcp-Session-Id'] = sid;
  let r, t;
  try { [r, t] = await late(fetch(MCP, {method: 'POST', headers: h, body: JSON.stringify(msg)}).then(async x => [x, await x.text()]), 40000, 'net'); } catch (e) { throw oops('net', e && e.message); }
  if (r.status === 401 || r.status === 403) { if (!again && k.a && await renew(k.a)) return post(msg, true); throw oops('login', t); }
  if (r.status === 404 && sid) { sid = ''; hello = null; throw oops('session'); }
  if (r.status === 429) throw oops('busy');
  if (!r.ok) throw oops('http', r.status + ' ' + t.slice(0, 160));
  sid = r.headers.get('mcp-session-id') || sid;
  if (msg.id === undefined) return null;
  let m = null;
  const look1 = x => { try { const j = JSON.parse(x); if (j && j.id === msg.id) m = j; } catch (e) {} };
  if (/^\s*\{/.test(t)) look1(t); else t.split(/\r?\n\r?\n/).forEach(ev => look1(ev.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5)).join('\n')));
  if (!m) throw oops('empty', t.slice(0, 160));
  if (m.error) throw oops('tool', m.error.message);
  return m.result;
}
// one request to Google Drive with his own connection there; gives back {status, headers, data}
async function drive(method, path, query, body, headers) {
  const q = Object.entries(query || {}).map(([name, value]) => ({name, value: String(value), type: 'query'})), h = Object.entries(headers || {}).map(([name, value]) => ({name, value: String(value), type: 'header'}));
  const args = {toolkit_slug: 'googledrive', endpoint: API + path, method, parameters: q.concat(h)};
  if (body) args.body = body;
  for (let n = 0; ; n++) {
    try {
      if (!hello) hello = (async () => { await post({jsonrpc: '2.0', id: ++rid, method: 'initialize', params: {protocolVersion: '2025-06-18', capabilities: {}, clientInfo: {name: 'foorooghmand-app', version: '1.0'}}}); await post({jsonrpc: '2.0', method: 'notifications/initialized'}).catch(() => {}); })();
      try { await hello; } catch (e) { hello = null; throw e; }
      const r = await post({jsonrpc: '2.0', id: ++rid, method: 'tools/call', params: {name: 'COMPOSIO_PROXY_EXECUTE', arguments: args}});
      const texts = ((r && r.content) || []).map(c => c && c.text).filter(Boolean);
      let a = null;
      const find = (o, deep) => { if (a || !o || typeof o !== 'object' || deep > 5) return; if (typeof o.status === 'number' && o.headers && typeof o.headers === 'object') { a = o; return; } Object.values(o).forEach(v => find(v, deep + 1)); };
      find(r && r.structuredContent, 0);
      texts.forEach(x => { try { find(JSON.parse(x), 0); } catch (e) {} });
      if (!a) throw oops('tool', texts.join(' ').slice(0, 300));   // no Drive there, no such tool, or it refused
      if (a.status === 429 || a.status >= 500) throw oops('busy', a.status);
      return a;
    } catch (e) {
      if (n >= 2 || !/^(net|session|busy|http|empty)$/.test(e.code || '')) { e.far = !/^(tool|login)$/.test(e.code || ''); throw e; }   // far: his Composio is out of reach; Google itself perhaps is not
      await sleep(1200 * (n + 1));
    }
  }
}

/* ---------- his folder, the take's own folder, and an address for every piece ---------- */
const quote = s => "'" + String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
async function room() {
  const was = store.get(ROOM, null);
  if (was && was.id && Date.now() - was.at < 20 * 864e5) return was.id;
  const a = await drive('GET', 'drive/v3/files', {q: 'name = ' + quote(FOLDER) + ' and mimeType = ' + quote(FDIR) + " and 'me' in owners and trashed = false", fields: 'files(id)', orderBy: 'createdTime', pageSize: 5});
  const f = a.status === 200 && a.data && a.data.files && a.data.files[0];
  if (!f) throw oops('tool', 'folder ' + a.status);   // signed in there with another Google account
  store.set(ROOM, {id: f.id, at: Date.now()});
  return f.id;
}
const said = (o, st) => (o.hold ? st.parts + 1 : st.parts);   // a take that waits for his «done» is announced with one piece more than it has, as the camera page always did
const clean = s => String(s).replace(/[\\/:*?"<>|\u0000-\u001f]+/g, '-').slice(0, 150);
const mimeOf = o => String(o.type || 'video/mp4').split(';')[0];
const range = (st, i) => [(i - 1) * st.ps, Math.min(st.size, i * st.ps)];
const metaOf = (o, st) => Object.assign({}, o.meta, o.hold ? {hold: 'done', [/^pod-/.test(o.name) ? 'whole' : 'real']: {parts: st.parts, size: st.size}} : {});   // real = what is really there of a take that is announced with one piece more. The hourly edit makes a reel of every take that has it, so an episode of the podcast carries the same numbers as whole and stays untouched
function about(o, st, more) {   // the JSON that the edit reads; Drive keeps 4000 letters of it, so a very long text is cut rather than the JSON itself
  const base = Object.assign(metaOf(o, st), {id: st.uid, name: o.name, mime: mimeOf(o), parts: said(o, st), size: o.hold ? st.size + st.ps : st.size}, more);
  let s = JSON.stringify(base);
  for (const k of ['text', 'cap']) while (s.length > 3990 && base[k]) { base[k] = base[k].slice(0, Math.max(0, base[k].length - (s.length - 3980))); s = JSON.stringify(base); }
  return s;
}
const one = (o, st) => said(o, st) === 1;   // a short take: the file itself lies among the others, without a folder of its own
async function folder(o, st) {
  if (st.dir) return;
  const parent = await room();
  if (one(o, st)) { st.dir = parent; return; }
  const base = clean(o.name).replace(/\.[A-Za-z0-9]{2,5}$/, '');
  if (!o.fresh) {   // begun before, perhaps on the script's road: go on in the folder that is there
    const a = await drive('GET', 'drive/v3/files', {q: quote(parent) + ' in parents and name = ' + quote(base) + ' and mimeType = ' + quote(FDIR) + ' and trashed = false', fields: 'files(id,description)', pageSize: 20});
    if (a.status !== 200) throw oops('tool', 'find ' + a.status);
    const f = ((a.data && a.data.files) || []).find(x => String(x.description || '').indexOf('"id":"' + st.uid + '"') >= 0);
    if (f) { st.dir = f.id; return; }
    st.got = [];   // it is gone, and what was in it too
  }
  const a = await drive('POST', 'drive/v3/files', {fields: 'id'}, {name: base, mimeType: FDIR, parents: [parent], description: about(o, st)});
  if (a.status !== 200 || !a.data || !a.data.id) { if (a.status === 404) store.set(ROOM, null); throw oops('tool', 'folder ' + a.status); }
  st.dir = a.data.id;
}
// what of a take begun before is in his Drive already: a piece that arrived at the very moment the app was closed has not been noted here, and must not go twice
async function present(o, st) {
  const single = one(o, st), a = await drive('GET', 'drive/v3/files', {q: quote(st.dir) + ' in parents and trashed = false' + (single ? ' and name = ' + quote(clean(o.name)) : ''), fields: single ? 'files(name,size,description)' : 'files(name,size)', pageSize: 1000});
  if (a.status !== 200) throw oops('tool', 'list ' + a.status);
  ((a.data && a.data.files) || []).forEach(f => {
    if (single && String(f.description || '').indexOf('"id":"' + st.uid + '"') < 0) return;
    const m = /\.part(\d+)of\d+$/.exec(f.name || ''), i = single ? 1 : m ? +m[1] : 0;
    if (!(i >= 1 && i <= st.parts)) return;
    const [from, to] = range(st, i);
    if (+f.size === to - from) arrived(o, st, i);
  });
}
async function address(o, st, i) {
  const n = said(o, st), [from, to] = range(st, i), single = n === 1, name = clean(o.name), mime = single ? mimeOf(o) : 'application/octet-stream';
  const a = await drive('POST', 'upload/drive/v3/files', {uploadType: 'resumable', fields: 'id,size'}, {
    name: single ? name : name + '.part' + String(i).padStart(Math.max(2, String(n).length), '0') + 'of' + n, parents: [st.dir], mimeType: mime,
    description: about(o, st, Object.assign(single && o.meta.part ? {} : {part: i}, {bytes: to - from, receivedAt: new Date().toISOString()}))   // «کتاب» has a part of its own (which half of a pair): a single file keeps that
  }, {Origin: location.origin, 'X-Upload-Content-Type': mime, 'X-Upload-Content-Length': to - from});
  const u = a.status === 200 && Object.entries(a.headers).filter(([k]) => k.toLowerCase() === 'location').map(x => x[1])[0];
  if (a.status === 404) { st.dir = ''; st.got = []; st.up = {}; store.set(ROOM, null); o.keep(st); throw oops('again', 'folder gone'); }
  if (!u || !/^https:\/\/www\.googleapis\.com\/upload\//.test(u)) throw oops('tool', 'address ' + a.status);
  return u;
}
// n of them at once; the first one that fails ends it
async function each(list, n, fn) {
  const rest = list.slice(); let bad = null;
  await Promise.all(Array.from({length: Math.min(n, rest.length)}, async () => { while (rest.length && !bad) { try { await fn(rest.shift()); } catch (e) { bad = bad || e; } } }));
  if (bad) throw bad;
}
// what Drive says about a piece: true = it is there, a number = how much of it, null = the address is no longer good
async function there(u, size) {
  const r = await late(fetch(u, {method: 'PUT', headers: {'Content-Range': 'bytes */' + size}}), 20000, 'net').catch(e => { throw oops('net', e && e.message); });
  if (r.status === 200 || r.status === 201) return true;
  if (r.status === 308) { const m = /-(\d+)$/.exec(r.headers.get('Range') || ''); return m ? +m[1] + 1 : 0; }
  if (r.status >= 500) throw oops('net', r.status);
  return null;
}

/* ---------- a take ---------- */
const missing = st => Array.from({length: st.parts}, (_, k) => k + 1).filter(i => st.got.indexOf(i) < 0);
const bytes = st => st.got.reduce((a, i) => { const [f, t] = range(st, i); return a + t - f; }, 0);
const fresh = (size, ps) => ({uid: 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), parts: Math.max(1, Math.ceil(size / ps)), size, got: [], ps});
const straightSize = n => (n <= 32 * MB ? 16 : 32) * MB;   // not more than 32: that is the most that still fits through the script, if it has to
const good = (st, size) => !!(st && st.uid && !st.done && st.size === size && Array.isArray(st.got) && st.parts === Math.max(1, Math.ceil(size / (st.ps || OLD))));
let shown = 0, told = 0;
function show(o, st, more) {   // how far it is, for whoever looks: the page that called, and every other part through tapagh.cam.sent
  const pc = Math.min(99, Math.floor(100 * (bytes(st) + (more || 0)) / Math.max(1, st.size))), now = Date.now();
  if (pc !== st.pc && now - shown > 1200) { shown = now; st.pc = pc; o.keep(st); }
  if (now - told > 300 || !more) { told = now; o.tell({pc, got: st.got.length, parts: st.parts}); }
}
function arrived(o, st, i) {
  if (st.got.indexOf(i) < 0) st.got.push(i);
  if (st.up) delete st.up[i];
  o.keep(st);
}
// what has arrived since this page last looked, by asking the addresses themselves
async function look(o, st) {
  const at = {};
  await each(missing(st).filter(i => st.up && st.up[i]), 6, async i => {
    const [f, t] = range(st, i), a = await there(st.up[i], t - f);
    if (a === true) arrived(o, st, i); else if (a === null) { delete st.up[i]; o.keep(st); } else at[i] = a;
  });
  return at;
}
// where it stands: what has arrived already, how much of the pieces that are there in part, and the folder for the rest
async function prepare(o, st) {
  const at = st.up ? await look(o, st) : {};
  if (!missing(st).some(i => !(st.up && st.up[i]))) return at;
  o.keep(st);   // its name in Drive is kept before anything is made there, so that it is found again
  await folder(o, st);
  o.keep(st);
  if (!o.fresh) await present(o, st);
  if (!st.up) st.up = {};
  return at;
}
const calm = async o => { while (o.wait && o.wait()) await sleep(300); };   // he is recording: no new piece until it stops, so that its picture never stalls

/* straight to Drive: three pieces at a time, each from where it stopped. Gives back true when the piece is all there, or how much of it is there now */
const flying = new Set();
let slept = 0;
document.addEventListener('visibilitychange', () => {   // back in the app: what the phone has cut off while it slept does not always say so itself
  if (document.hidden) { slept = Date.now(); return; }
  const back = Date.now();
  if (back - slept > 8000) setTimeout(() => flying.forEach(f => { if (f.last < back) f.x.abort(); }), 2500);
});
function put(u, blob, from, size, onp) {
  return new Promise((res, rej) => {
    const x = new XMLHttpRequest(), f = {x, last: Date.now()};
    flying.add(f);
    const dog = setInterval(() => { if (Date.now() - f.last > 45000) x.abort(); }, 5000), end = fn => v => { clearInterval(dog); flying.delete(f); fn(v); };
    x.open('PUT', u);
    x.setRequestHeader('Content-Range', 'bytes ' + from + '-' + (from + blob.size - 1) + '/' + size);
    x.upload.onprogress = e => { f.last = Date.now(); onp(from + e.loaded); };
    x.onload = end(() => {
      if (x.status === 200 || x.status === 201) res(true);
      else if (x.status === 308) { const m = /-(\d+)$/.exec(x.getResponseHeader('Range') || ''); res(m ? +m[1] + 1 : 0); }
      else rej(oops(x.status === 404 || x.status === 410 ? 'gone' : 'net', x.status));
    });
    x.onerror = x.onabort = end(() => rej(oops('net')));
    x.send(blob);
  });
}
async function straight(o, st) {
  const at = await prepare(o, st), list = missing(st), on = {}, opening = {}, sum = () => Object.values(on).reduce((a, b) => a + b, 0);
  const address1 = i => (st.up[i] ? Promise.resolve(st.up[i]) : opening[i] = opening[i] || address(o, st, i).then(u => { st.up[i] = u; o.keep(st); return u; }));
  let k = 0;
  await each(list, 3, async i => {
    list.slice(k, k += k ? 1 : 6).forEach(x => address1(x).catch(() => {}));   // the next few addresses are opened ahead, so that no piece waits for its own
    const [f, t] = range(st, i), size = t - f, piece = o.blob.slice(f, t, 'application/octet-stream');
    let from = at[i] || 0;
    await address1(i);
    for (let n = 0; ;) {
      await calm(o);
      try {
        const a = await put(st.up[i], piece.slice(from, from + BITE), from, size, v => { on[i] = v; show(o, st, sum()); });
        if (a === true) break;
        if (a > from) { n = 0; from = a; continue; }
        throw oops('net', 'nothing kept');
      } catch (e) {
        if (e.code === 'gone') { delete st.up[i]; o.keep(st); throw e; }
        let a = 0;
        for (;;) { if (++n > 7) throw e; await sleep(1200 * n); try { a = await there(st.up[i], size); break; } catch (x) {} }   // it goes on only from where Drive says it is
        if (a === true) break;
        if (a === null) { delete st.up[i]; o.keep(st); throw e; }
        from = a;
      }
    }
    delete on[i];
    arrived(o, st, i);
    show(o, st, sum());
  });
}

/* through the script, as it always was */
function b64(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => { const s = String(r.result); res(s.slice(s.indexOf(',') + 1)); };
    r.onerror = () => rej(r.error || new Error('read'));
    r.readAsDataURL(blob);
  });
}
async function script(o, st) {
  let k = 0;
  await each(missing(st), st.ps > 8 * MB ? 3 : 6, async i => {
    const nth = k++;
    if (nth < 6) await sleep(nth * 1200);   // the lanes start one after another: the script opens the take's folder for one piece at a time
    await calm(o);
    const [f, t] = range(st, i), data = await b64(o.blob.slice(f, t));
    for (let n = 1; ; n++) {
      try {
        const r = await fetch(o.url, {method: 'POST', body: JSON.stringify({app: 'tapagh', kind: 'video', id: st.uid, part: i, parts: said(o, st), size: o.hold ? st.size + st.ps : st.size, name: o.name, mime: mimeOf(o), data, meta: metaOf(o, st)})}), j = await r.json().catch(() => null);
        if (!r.ok || !j || !j.ok) throw new Error((j && j.error) || ('http ' + r.status));
        break;
      } catch (e) { if (n >= 3) throw e; await sleep(2000 * n); }
    }
    arrived(o, st, i);
    show(o, st, 0);
  });
}

/* ---------- what the pages call ---------- */
const who = () => { const k = held() || {}; return k.c || k.ck || ''; };
const off = () => { const x = store.get(OFF, null); return !!(x && Date.now() - x.at < 30 * 60000 && x.key === who()); };   // his Drive could not be reached that way a moment ago, with this same sign-in
const can = () => !!held() && !off();
function begin(o) {
  let st = good(o.st, o.blob.size) ? o.st : null;
  o.fresh = !st;
  if (st && !st.ps) st.ps = OLD;
  if (!st) st = fresh(o.blob.size, o.part || (can() ? straightSize(o.blob.size) : 8 * MB));
  return o.st = st;
}
const finish = st => { delete st.up; delete st.no; st.pc = 100; return st; };
const alive = () => late(fetch(API + 'generate_204', {mode: 'no-cors', cache: 'no-store'}), 8000).then(() => true, () => false);
async function send(o) {
  let st = begin(o);
  show(o, st, 0);
  if (can()) {
    let bad = null;
    for (let n = 0; n < 3; n++) {
      try { await straight(o, st); return finish(st); } catch (e) { bad = e; }
      if (bad.code !== 'gone' && bad.code !== 'again') break;
      o.fresh = false;   // an address or a folder is no longer there: look what Drive has of it, and go on with new ones
    }
    console.warn('road', bad.code, bad.message);
    if (!o.url) throw bad;
    if (bad.code !== 'tool' && bad.code !== 'login') {   // not a clear no. When the internet is gone it goes on when that is back; when only his Composio is out of reach it is tried twice more, and then the script gets it
      if (!bad.far || !(await alive())) throw bad;
      st.no = (st.no || 0) + 1;
      o.keep(st);
      if (st.no < 3) throw bad;
    }
    store.set(OFF, {at: Date.now(), key: who(), why: String(bad.message).slice(0, 160)});
  }
  if (!o.url) throw oops('inbox');
  if (!st.dir && !st.got.length && st.ps > 8 * MB && !o.part && (o.fresh || st.no)) { st = o.st = fresh(o.blob.size, 8 * MB); o.keep(st); }   // nothing of it is anywhere yet: small pieces go faster through the script
  await script(o, st);
  return finish(st);
}
return {send, can, signed: () => !!held(), why: () => (held() && off() ? store.get(OFF, {}).why || 'x' : '')};
})();
