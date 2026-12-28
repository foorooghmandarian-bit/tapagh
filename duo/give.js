/* «دونفره» was a part of the app until 28 Dec 2026, when he had it taken out («Bakhshe do nafare appamo hazf kon»). Its page, its cards and the way to Hoosha stand in the history of this repo: the last commit with them is 0afb5e2.
   No page loads this file. What is left of it is the way to his own workbench at Composio, the same door as in «لینک»: the maker of «پیج‌ها» (make.py) copies the two pieces below out of it, from their first words to the mark under
   each, whenever it builds that page. new.json beside it holds only p, the public number of his own browsers; make.py and mine.py lock with it. Both files go as soon as those two take these things from somewhere else. */
const held = () => { const k = store.get(KEYS, null); return k && typeof k === 'object' && (k.a || k.ck) ? k : null; };
function hold(j, c, r) { store.set(KEYS, {a: j.access_token, r: j.refresh_token || r || '', e: Date.now() + (Number(j.expires_in) || 300) * 1000, c, at: Date.now()}); }
async function ask4(path, body, json) {
  const r = await fetch(LOGIN + path, {method: 'POST', headers: {'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded'}, body: json ? JSON.stringify(body) : new URLSearchParams(body)});
  const j = await r.json().catch(() => null);
  if (!r.ok || !j) throw oops('refused', (j && (j.error_description || j.error)) || r.status);
  return j;
}
async function connect() {}   // (a mark: the first piece ends above this line)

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
const unpack = 0;   // (a mark: the second piece ends above this line)
