/* The songs he gives by their links, in «آواز». His words, 30 Dec 2026, 17:06: «Linkayi ke midm bheto bzr to site ghesmate ahang va azonja brm joda kon ahangesho az sedash va dorbinam bzr onja jori ke khode video
   asli onja pakhsh bshe man ono bshnvm ba hnds free ama sedash to mic nayad ba mic e handsfree zabt nashe»; 17:15: «Yejoei besaz ke sedayi ke man mishnvm va mice joda beshan»; 17:18, about reels that show no words:
   «nemidonm drm zabt mikonm key chio bkhonm».

   One card is one reel: its picture, its own sound, the music without the singer and the singer alone (ahang.py takes them apart and locks them into s/). What he picks on the card he hears there, and while he records.

   Two ways that never meet: what he HEARS is played here, by this page, into his earphones; what is RECORDED comes from the microphone only, in the camera page (cam/), and nothing that is played here is ever put into it.
   The one way left for the song to get into a take is through the air, out of a loudspeaker. So before every take two short tones are played and listened for with the open microphone (leak): if they come back, he is told
   to put his earphones on. The microphone is never the one of the earphones (MicGuard.own in cam/mic.js), and if the earphones go away in the middle of a take, the take ends there.

   When: ph in a card are the stretches in which the singer sings, br the short dips inside them (both measured from the voice alone). They run towards a line while he records, and three dots count him in.
   What: the words of other people's songs are never written into this site. He pastes them on the card himself, they stay on his device; guess() finds out which second each line belongs to, and he can tap the lines in himself.

   Where the song belongs under his voice goes along with the take (src.tune in its JSON): at = the second of the take at which the song began in his ears, fit = the same after his voice has been laid over the singer's.
   The music goes to his Drive once, as song-<card>.mp3, like the songs of «لینک». */
window.Ahang = (() => {
'use strict';
const KEY = 'tapagh.ahang.v1', AD = 'tapagh-ahang';
const PX = 62;   // the road: so many pixels are one second
const EARS = /hands-?free|headset(?! earpiece)|headphone|earphone|earbud|airpod|\bbuds?\b|bluetooth|wired|soundcore|هدست|هدفون|هندزفری/i;
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clock = s => { s = Math.max(0, Math.floor(s || 0)); return fa(Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')); };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
};
function el(tag, cls, text) { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
function button(cls, text, fn) { const b = el('button', cls, text); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
let mem = store.get(KEY, {});
if (!mem || typeof mem !== 'object') mem = {};
['words', 'sent', 'want'].forEach(k => { if (!mem[k] || typeof mem[k] !== 'object') mem[k] = {}; });
const keep = () => store.set(KEY, mem);
/* what the page gives: ask(text, yes, no) → true, false or null (he closed it); toast(text, ms); making() = a take is being made */
let H = {ask: async () => null, toast() {}, making: () => false};

/* ---------- what is locked ---------- */
const INBOX = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]{20,}\/exec$/;
const inbox = () => { const u = store.get('tapagh.inbox', ''); return typeof u === 'string' && INBOX.test(u) ? u : ''; };
const te = new TextEncoder(), u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const sha = async a => new Uint8Array(await crypto.subtle.digest('SHA-256', a));
const join = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; a.forEach(x => { o.set(x, i); i += x.length; }); return o; };
const jw = a => btoa(String.fromCharCode(...a)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
let pub = null;
async function keyOf(theirs) {   // his own number comes out of the address of his inbox and stands nowhere; pub is its public half
  const curve = {name: 'ECDH', namedCurve: 'P-256'}, d = await sha(te.encode('tapagh-daily-key-v1|' + inbox()));
  const mine = await crypto.subtle.importKey('jwk', {kty: 'EC', crv: 'P-256', ext: true, d: jw(d), x: jw(pub.slice(1, 33)), y: jw(pub.slice(33))}, curve, false, ['deriveBits']);
  const both = new Uint8Array(await crypto.subtle.deriveBits({name: 'ECDH', public: await crypto.subtle.importKey('raw', theirs, curve, false, [])}, mine, 256));
  return crypto.subtle.importKey('raw', await sha(join(te.encode('tapagh-ahang-v1|'), both, theirs)), 'AES-GCM', false, ['decrypt']);
}
const unlock = async (theirs, iv, data, ad) => crypto.subtle.decrypt({name: 'AES-GCM', iv, additionalData: te.encode(ad)}, await keyOf(theirs), data);
async function list(text) {   // the cards out of the block id="songs", the newest first
  const box = JSON.parse(text);
  if (!inbox() || !box.c.length) return [];
  pub = u8(box.p);
  const out = await Promise.all(box.c.map(async c => {
    try {
      const a = u8(c.d), p = await unlock(u8(c.k), a.slice(0, 12), a.slice(12), AD);
      const s = JSON.parse(await new Response(new Blob([p]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text());
      return Object.assign(s, {song: 1, v: {name: s.name, url: s.url}, en: s.singer || '', hooks: [s.name], body: [], cap: '', tags: '', ph: s.ph || [], br: s.br || []});
    } catch (e) { console.warn('song', c.id, e && e.name); return null; }
  }));
  return out.filter(Boolean);
}

/* ---------- one song's file: the picture and its three sounds ---------- */
const files = new Map();
function open(c, tell) {
  let f = files.get(c.id);
  if (!f) {
    f = {pc: 0, buf: {}, snd: {}, tell: new Set()};
    f.p = (async () => {
      const r = await fetch(c.f);
      if (!r.ok) throw new Error('http ' + r.status);
      const parts = [], rd = r.body.getReader();
      let n = 0;
      for (;;) { const x = await rd.read(); if (x.done) break; parts.push(x.value); n += x.value.length; f.pc = Math.min(99, Math.round(100 * n / (c.size || n))); f.tell.forEach(t => t(f.pc)); }
      const a = join(...parts), p = await unlock(a.slice(0, 65), a.slice(65, 77), a.subarray(77), AD + '|' + c.id);
      f.url = URL.createObjectURL(new Blob([new Uint8Array(p, c.at.v[0], c.at.v[1])], {type: 'video/mp4'}));
      ['o', 'm', 's'].forEach(k => { if (c.at[k]) f.snd[k] = p.slice(c.at[k][0], c.at[k][0] + c.at[k][1]); });
      return f;
    })();
    f.p.catch(() => files.delete(c.id));
    files.set(c.id, f);
    // no more than two are kept open: the one he is at and the one before
    for (const [id, o] of files) { if (files.size <= 2) break; if (id === c.id || (now && now.c.id === id)) continue; files.delete(id); o.p.then(x => { if (x.shown) x.shown.forEach(v => { v.removeAttribute('src'); v.load(); }); URL.revokeObjectURL(x.url); }).catch(() => {}); }
  }
  if (tell) { f.tell.add(tell); tell(f.pc); f.p.finally(() => f.tell.delete(tell)).catch(() => {}); }
  return f.p;
}
async function sound(c, k) {
  const f = await open(c), x = f.snd[k] ? k : 'o';
  if (!f.buf[x]) { f.buf[x] = wake().decodeAudioData(f.snd[x].slice(0)); f.buf[x].catch(() => { delete f.buf[x]; }); }
  return f.buf[x];
}
function picture(v, c, f) { if (v.dataset.of !== f.url) { v.dataset.of = f.url; v.src = f.url; (f.shown = f.shown || new Set()).add(v); } }

/* ---------- playing: the sound is the clock, the picture follows it ---------- */
let ctx = null, now = null, turn = 0, raf = 0;
function wake() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)({latencyHint: 'playback'});
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return ctx;
}
/* the second of the audio clock that is in his ears at this moment. What is played now arrives there later, over Bluetooth a good deal later */
function heard() {
  let t = ctx.currentTime - (ctx.outputLatency || ctx.baseLatency || 0);
  try { const s = ctx.getOutputTimestamp(); if (s && s.performanceTime > 0 && s.contextTime > 0) { const h = s.contextTime + (performance.now() - s.performanceTime) / 1000; if (Math.abs(h - t) < .6) t = h; } } catch (e) {}
  return t;
}
const pos = n => heard() - n.t0;
function sourceOf(b, from, at, gain, soft) {
  const s = ctx.createBufferSource(), g = ctx.createGain();
  s.buffer = b; s.connect(g); g.connect(ctx.destination);
  if (soft) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(gain, at + .03); } else g.gain.value = gain;
  s.start(at, from);
  return {s, g};
}
/* o: from = the second to begin with, lead = how long until then, video, where ('card', 'take', 'look'), paint(second), end(), gain */
async function play(c, k, o) {
  halt();
  const id = ++turn, b = await sound(c, k);
  if (id !== turn) return null;
  wake();
  const from = clamp(o.from || 0, 0, Math.max(0, b.duration - .05)), at = ctx.currentTime + (o.lead || .07), gain = o.gain == null ? 1 : o.gain, n = Object.assign({c, k, b, gain, t0: at - from}, o, sourceOf(b, from, at, gain, from > 0));
  now = n;
  n.s.onended = () => { if (now === n) setTimeout(() => { if (now === n) { halt(); if (n.end) n.end(); } }, 1000 * Math.max(0, n.b.duration - pos(n))); };
  cancelAnimationFrame(raf);
  const step = () => { if (now !== n) return; const t = pos(n); if (n.video) follow(n.video, t, n); if (n.paint) n.paint(t); raf = requestAnimationFrame(step); };
  step();
  return n;
}
function halt() {
  turn++;
  const n = now;
  now = null;
  cancelAnimationFrame(raf);
  if (!n) return;
  n.s.onended = null;
  try { n.g.gain.cancelScheduledValues(ctx.currentTime); n.g.gain.setTargetAtTime(0, ctx.currentTime, .012); n.s.stop(ctx.currentTime + .08); } catch (e) {}
  if (n.video) { n.video.pause(); n.video.playbackRate = 1; }
  if (n.stopped) n.stopped();
}
async function swap(k) {   // another one of its sounds, from the very same place
  const n = now;
  if (!n || n.k === k) return;
  const b = await sound(n.c, k);
  if (now !== n) return;
  const at = ctx.currentTime + .03, from = at - n.t0;
  if (from < 0 || from > b.duration - .1) return;
  const old = {s: n.s, g: n.g}, neu = sourceOf(b, from, at, n.gain, true);
  neu.s.onended = old.s.onended; old.s.onended = null;
  old.g.gain.setValueAtTime(n.gain, at); old.g.gain.linearRampToValueAtTime(0, at + .03); old.s.stop(at + .05);
  Object.assign(n, neu, {k, b});
}
function follow(v, t, n) {
  if (v.readyState < 2) return;
  const d = v.duration || n.b.duration;
  if (t < 0) { if (v.currentTime > .05) v.currentTime = 0; return; }
  if (t > d - .05) return;
  const off = t - v.currentTime, ms = performance.now();
  if (v.paused) { if (ms - (n.vt || -1e9) < 400) return; n.vt = ms; if (Math.abs(off) > .1) v.currentTime = t; v.play().catch(() => {}); return; }
  if (Math.abs(off) > .5) { if (ms - (n.vt || -1e9) > 900) { n.vt = ms; v.playbackRate = 1; v.currentTime = t + .08; } return; }
  const r = Math.abs(off) > .035 ? clamp(1 + off * .9, .82, 1.2) : 1;
  if (Math.abs(v.playbackRate - r) > .015) v.playbackRate = r;
}
const EAR = [['o', 'خودِ ویدیو'], ['m', 'فقط آهنگ'], ['s', 'فقط خواننده']];
const ear = c => { const k = mem.ear === 'm' || mem.ear === 's' ? mem.ear : 'o'; return k === 'm' && c.quiet ? 'o' : k; };

/* ---------- his words, and when ---------- */
const wordsOf = c => { const w = mem.words[c.id]; return w && Array.isArray(w.l) && w.l.length ? w : null; };
const letters = l => Math.max(2, l.replace(/[\s\u200c\u064b-\u0652.,،؛:;!؟?()«»"'\-–—…\[\]]/g, '').length);
/* which second each line belongs to: the lines share the time in which somebody sings by their length in letters, and a line would rather begin where the voice begins again */
function guess(lines, c) {
  const ph = c.ph.length ? c.ph : [[0, c.sec]], n = lines.length, W = lines.map(letters), sum = W.reduce((a, b) => a + b, 0), acc = [], C = [];
  let T = 0;
  ph.forEach(([a, e]) => { acc.push(T); T += e - a; });
  const real = x => { let i = 0; while (i < ph.length - 1 && x >= acc[i + 1] - 1e-6) i++; return Math.round((ph[i][0] + x - acc[i]) * 100) / 100; };
  ph.forEach(([a], i) => C.push([acc[i], .02 + .2 * (1 - Math.min(i ? a - ph[i - 1][1] : 9, .9) / .9)]));
  c.br.forEach(([t, g]) => { const i = ph.findIndex(([a, e]) => t > a && t < e); if (i >= 0) C.push([acc[i] + t - ph[i][0], .36 - Math.min(g, .2)]); });
  for (let x = .25; x < T - .3; x += .25) C.push([x, .7]);
  C.sort((a, b) => a[0] - b[0]);
  if (n >= C.length) return lines.map((_, i) => real(T * i / n));
  const len = (i, d) => { const r = Math.log(Math.max(.05, d) / (W[i] * T / sum)); return 1.1 * r * r; }, way = [];
  let f = C.map((x, j) => (j ? Infinity : 0));
  for (let i = 1; i < n; i++) {
    const g = C.map(() => Infinity), w = C.map(() => 0);
    for (let j = i; j < C.length; j++) for (let k = i - 1; k < j; k++) { if (f[k] === Infinity) continue; const v = f[k] + len(i - 1, C[j][0] - C[k][0]) + C[j][1]; if (v < g[j]) { g[j] = v; w[j] = k; } }
    f = g; way.push(w);
  }
  let j = 0, b = Infinity;
  f.forEach((v, k) => { const x = v + len(n - 1, T - C[k][0]); if (x < b) { b = x; j = k; } });
  const at = [];
  for (let i = n - 1; i >= 0; i--) { at[i] = real(C[j][0]); if (i) j = way[i - 1][j]; }
  return at;
}
/* until when a line is sung: the end of the last stretch before the next line */
function ends(at, c) {
  return at.map((a, i) => {
    const z = i + 1 < at.length ? at[i + 1] : c.sec;
    let e = a;
    c.ph.forEach(([p, q]) => { if (p < z - .05 && q > a) e = Math.max(e, Math.min(q, z)); });
    return e > a + .1 ? e : Math.min(z, a + 1.5);
  });
}
/* the road under the lens while he sings (and on the card, when he only listens): the stretches come from the right and reach the line when it is his turn; three dots count him in; above it his words, the line that is sung
   now and the next one */
function cue(c) {
  const box = el('div', 'ahc'), p1 = el('p', 'w1'), one = el('span'), two = el('p', 'w2'), dots = el('div', 'dots'), road = el('div', 'road'), lane = el('div', 'lane'), bars = [];
  for (let i = 0; i < 3; i++) dots.append(el('i'));
  c.ph.forEach(([a, e]) => { const i = el('i'); i.style.left = a * PX + 'px'; i.style.width = Math.max(8, (e - a) * PX - 3) + 'px'; lane.append(i); bars.push(i); });
  road.append(lane, el('b')); road.dir = 'ltr'; road.setAttribute('aria-hidden', 'true');
  p1.append(one);   // in a span of its own the colour runs on from one line into the next
  box.append(dots, p1, two, road);
  const w = wordsOf(c), L = w ? w.l : [], at = w ? w.at : [], end = ends(at, c), was = {};
  box.classList.toggle('has', !!w);
  const put = (e, t, k) => { if (was[k] !== t) { was[k] = t; e.textContent = t; } };
  return {box, paint(t) {
    lane.style.transform = 'translateX(' + (-t * PX).toFixed(1) + 'px)';
    let i = c.ph.findIndex(x => t < x[1]);
    const next = i < 0 ? null : c.ph[i], on = !!next && t >= next[0], rest = next ? next[0] - t : 1e9, just = i !== 0 && t - (i < 0 ? (c.ph[c.ph.length - 1] || [0, 0])[1] : c.ph[i - 1][1]) < .55, sing = on || (just && rest < .8);
    if (was.b !== (on ? i : -1)) { if (was.b >= 0 && bars[was.b]) bars[was.b].className = 'gone'; if (on) bars[i].className = 'on'; was.b = on ? i : -1; }
    const n = !sing && rest <= 1.65 ? Math.ceil(rest / .55) : 0;   // three dots, one goes every half second
    if (was.d !== n) { was.d = n; dots.dataset.n = n; }
    if (!w) {
      put(one, sing ? 'بخون' : next ? (rest > 1.65 ? 'فقط گوش کن' : 'آماده…') : 'تموم شد', 'one');
      put(two, !sing && next && rest > 1.65 ? fa(Math.ceil(rest)) + ' ثانیه مونده' : '', 'two');
      return;
    }
    let j = 0;
    while (j + 1 < L.length && t >= Math.min(at[j + 1] - .08, Math.max(end[j] + .3, at[j] + .4))) j++;
    if (at[j] > c.sec) { put(one, '', 'one'); put(two, '', 'two'); return; }
    put(one, L[j], 'one');
    put(two, j + 1 < L.length && at[j + 1] <= c.sec ? L[j + 1] : '', 'two');
    const p = clamp((t - at[j]) / Math.max(.2, end[j] - at[j]), 0, 1), q = Math.round(p * 200) / 2;
    if (was.p !== q || was.j !== j) { was.p = q; was.j = j; one.style.setProperty('--p', q + '%'); }
  }};
}

/* ---------- the card ---------- */
function frame(c) {
  const v = el('video');
  v.muted = v.defaultMuted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.preload = 'auto'; v.tabIndex = -1;
  try { v.disablePictureInPicture = true; v.disableRemotePlayback = true; } catch (e) {}
  if (c.pic) v.poster = c.pic;
  return v;
}
function build(c, i, n) {
  const s = el('section', 'card song'), col = el('div', 'col'), head = el('div', 'head'), chip = el('p', 'chip');
  s.id = 'k-' + c.id;
  s.style.setProperty('--c', c.c); s.style.setProperty('--k', c.k); s.style.setProperty('--r', (c.w / c.h).toFixed(4));
  if (c.by) { const a = el('a', '', c.by); a.href = c.url; a.target = '_blank'; a.rel = 'noopener'; a.dir = 'ltr'; chip.append(a); }
  if (c.singer) chip.append(el('span', '', c.singer));
  const go = button('btn go', '');
  go.dataset.a = 'rec'; go.append(el('i'), el('span', '', 'ضبط کن'));
  head.append(chip, go);
  if (window.TakeShape) TakeShape.under(go);
  const box = el('div', 'ahp'), v = frame(c), pp = button('pp', '', () => toggle(c)), ld = el('b', 'ld');
  pp.append(el('i')); pp.setAttribute('aria-label', 'پخشش کن'); ld.hidden = true;
  box.append(v, pp, ld);
  const map = el('div', 'ahm'), hd = el('b');
  map.dir = 'ltr'; map.setAttribute('aria-hidden', 'true');
  c.ph.forEach(([a, e]) => { const x = el('i'); x.style.left = 100 * a / c.sec + '%'; x.style.width = 100 * (e - a) / c.sec + '%'; map.append(x); });
  map.append(hd);
  map.addEventListener('click', e => { const r = map.getBoundingClientRect(); listen(c, clamp((e.clientX - r.left) / r.width, 0, .98) * c.sec); });
  const ears = el('div', 'vers ears');
  ears.setAttribute('role', 'group'); ears.setAttribute('aria-label', 'چی پخش بشه');
  EAR.forEach(([k, t]) => { if (k === 'm' && c.quiet) return; const b = button('', t, () => { mem.ear = k; keep(); document.querySelectorAll('.ears').forEach(paintEar); if (now && now.c === c && now.where === 'card') swap(k); }); b.dataset.k = k; ears.append(b); });
  const tell = el('p', 'src tell', c.quiet ? 'این ریل آهنگ نداره، فقط صدای خودشه. هر کدوم رو انتخاب کنی، موقعِ ضبط هم همون فقط تو گوشِت پخش می‌شه.' : 'هر کدوم رو انتخاب کنی، موقعِ ضبط هم همون فقط تو گوشِت پخش می‌شه؛ تو ضبط فقط صدای خودت میاد.');
  const words = el('div', 'ahw'), acts = el('div', 'acts');
  if (!c.quiet) acts.append(button('btn', 'آهنگش رو بردار', () => save(c, 'm')));
  acts.append(button('btn', 'صداش رو بردار', () => save(c, 's')));
  const x = button('x', '×'); x.dataset.a = 'del'; x.setAttribute('aria-label', 'این کارت رو پاک کن');
  const meta = el('p', 'meta'), done = el('span', 'done');
  done.hidden = true;
  meta.append(el('span', '', fa(i) + ' از ' + fa(n)), el('span', '', clock(c.sec)), done);
  acts.append(x, meta);
  col.append(head, el('h2', 'hook', c.name), box, map, ears, tell, words, acts);
  s.append(col);
  c.ui = {s, v, box, pp, ld, hd, words, at: 0, lines: []};
  paintEar(ears); paintWords(c);
  return s;
}
function paintEar(g) { const has = [...g.children].map(b => b.dataset.k), k = has.indexOf(mem.ear) >= 0 ? mem.ear : 'o'; [...g.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); }
function paintAt(c, t) {
  const U = c.ui;
  U.hd.style.width = clamp(100 * t / c.sec, 0, 100) + '%';
  if (!U.lines.length) return;
  const w = wordsOf(c);
  let j = -1;
  if (now && now.c === c) w.at.forEach((a, i) => { if (t >= a - .05 && a <= c.sec) j = i; });
  if (U.j !== j) { U.j = j; U.lines.forEach((p, i) => p.classList.toggle('on', i === j)); }
}
function toggle(c) {
  if (now && now.c === c && now.where === 'card') { c.ui.at = clamp(pos(now), 0, c.sec); halt(); return; }
  listen(c, c.ui.at > c.sec - .5 ? 0 : c.ui.at);
}
async function listen(c, from) {
  if (H.making()) { H.toast('وسطِ ضبطی؛ اول تمومش کن.', 3000); return; }
  wake();
  const U = c.ui, say = p => { U.ld.textContent = p ? fa(p) + '٪' : '…'; };
  U.box.classList.add('wait'); U.ld.hidden = false;
  let f;
  try { f = await open(c, say); await sound(c, ear(c)); } catch (e) { console.warn('song', e && e.message); H.toast('این آهنگ باز نشد. اینترنتت رو چک کن و دوباره بزن.', 4200); return; }
  finally { U.box.classList.remove('wait'); U.ld.hidden = true; }
  if (H.making()) return;
  picture(U.v, c, f);
  U.box.classList.add('on'); U.pp.setAttribute('aria-label', 'نگهش دار');
  await play(c, ear(c), {from, video: U.v, where: 'card', paint: t => paintAt(c, t), end() { U.at = 0; paintAt(c, 0); U.v.currentTime = 0; },
    stopped() { U.box.classList.remove('on'); U.pp.setAttribute('aria-label', 'پخشش کن'); U.lines.forEach(p => p.classList.remove('on')); U.j = -1; }});
}
async function save(c, k) {
  let f;
  try { f = await open(c); } catch (e) { H.toast('باز نشد. اینترنتت رو چک کن و دوباره بزن.', 4000); return; }
  const a = el('a'), u = URL.createObjectURL(new Blob([f.snd[k]], {type: 'audio/mpeg'}));
  a.href = u; a.download = (c.name + (k === 'm' ? ' - بدون خواننده' : ' - فقط صدای خواننده')).replace(/[\\/:*?"<>|]+/g, ' ') + '.mp3';
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 60000);
  H.toast('رفت تو پوشه‌ی دانلودها.', 2600);
}

/* his words on the card: pasted by him, timed by the page, put right by him with a tap for every line */
const FIND = c => 'https://www.google.com/search?q=' + encodeURIComponent(['متن آهنگ', c.name, c.singer].filter(Boolean).join(' '));
function paintWords(c, edit) {
  const W = c.ui.words, w = wordsOf(c);
  W.replaceChildren(); c.ui.lines = []; c.ui.j = -1;
  if (edit) {
    const t = el('textarea', 'own'), row = el('div', 'rowb');
    t.value = w ? w.l.join('\n') : ''; t.rows = 7; t.setAttribute('aria-label', 'متنِ آهنگ');
    t.placeholder = 'متنش رو این‌جا بچسبون؛ هر خط جدا، و فقط همون خط‌هایی که تو این ویدیو خونده می‌شه.';
    const grow = () => { t.style.height = 'auto'; t.style.height = Math.max(150, t.scrollHeight + 4) + 'px'; };
    t.addEventListener('input', grow);
    const a = el('a', 'btn', 'متنش رو پیدا کن'); a.href = FIND(c); a.target = '_blank'; a.rel = 'noopener';
    row.append(button('btn go', 'همینه', () => {
      const L = t.value.split(/\n+/).map(x => x.replace(/\s+/g, ' ').trim()).filter(Boolean).slice(0, 200);
      if (!L.length) delete mem.words[c.id];
      else if (!w || L.join('\n') !== w.l.join('\n')) mem.words[c.id] = {l: L, at: guess(L, c)};
      keep(); paintWords(c);
      if (L.length) H.toast('زمانِ هر خط رو از رو صدای خواننده پیدا کردم. یه بار پخشش کن ببین درسته.', 5200);
    }), a, button('btn', 'ولش کن', () => paintWords(c)));
    if (navigator.clipboard && navigator.clipboard.readText) row.insertBefore(button('btn', 'بچسبون', async () => { try { const x = await navigator.clipboard.readText(); if (x.trim()) { t.value = x; grow(); } } catch (e) { t.focus(); H.toast('خودت انگشتت رو روی کادر نگه دار و Paste رو بزن.', 3600); } }), a);
    W.append(t, row);
    requestAnimationFrame(() => { grow(); t.focus({preventScroll: true}); });
    return;
  }
  if (!w) { W.append(button('empty', 'متنِ آهنگ رو این‌جا بچسبون تا موقعِ ضبط خط‌به‌خط بیاد جلوت. اگه نوشته‌های خودِ ویدیو بسه، لازم نیست.', () => paintWords(c, true))); return; }
  const box = el('div', 'lines');
  w.l.forEach((l, i) => { const b = button('', l, () => { if (w.at[i] <= c.sec) listen(c, Math.max(0, w.at[i] - .7)); }); b.classList.toggle('no', w.at[i] > c.sec); box.append(b); c.ui.lines.push(b); });
  const row = el('div', 'rowb');
  row.append(button('btn', w.by ? 'زمانِ خط‌ها رو دوباره بزن' : 'زمانِ خط‌ها رو خودم بزنم', () => tap(c)), button('btn', 'متنش رو عوض کن', () => paintWords(c, true)));
  W.append(box, row);
}
/* he listens once and taps whenever a line begins */
function tap(c) {
  if (H.making()) return;
  const w = wordsOf(c);
  if (!w) return;
  const box = el('div', 'aht'), inn = el('div', 'aht-in'), l1 = el('p', 'a'), l2 = el('p', 'b'), at = [];
  let i = 0;
  const show = () => { l1.textContent = w.l[i] || ''; l2.textContent = w.l[i + 1] || ''; big.textContent = i ? 'این خط شروع شد' : 'خطِ اول شروع شد'; };
  const close = () => { box.remove(); tapping = null; if (now && now.where === 'tap') halt(); };
  const finish = () => { while (at.length < w.l.length) at.push(1e6); mem.words[c.id] = {l: w.l, at, by: 1}; keep(); close(); paintWords(c); H.toast('زمانِ خط‌ها رو نگه داشتم.', 3000); };
  const start = async () => { i = 0; at.length = 0; show(); try { await play(c, ear(c) === 'm' ? 'o' : ear(c), {from: 0, lead: .4, where: 'tap', video: c.ui.v, end() { if (at.length) finish(); }}); } catch (e) { close(); H.toast('باز نشد. اینترنتت رو چک کن.', 3600); } };
  const big = button('dbtn ok big1', '');
  big.addEventListener('pointerdown', e => { e.preventDefault(); if (!now || now.where !== 'tap') return; at.push(Math.round(100 * clamp(pos(now) - .06, i ? at[i - 1] + .05 : 0, c.sec)) / 100); i++; if (i >= w.l.length) finish(); else show(); });
  big.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) big.dispatchEvent(new PointerEvent('pointerdown')); } });
  const row = el('div', 'dbtns'); row.append(button('dbtn', 'از اول', start), button('dbtn', 'ولش کن', close));
  inn.append(el('p', 'h', 'آهنگ پخش می‌شه. هر خط که شروع شد، دکمه رو بزن.'), l1, l2, big, row);
  box.append(inn); document.body.append(box);
  tapping = close;
  wake();
  open(c).then(f => { picture(c.ui.v, c, f); start(); }).catch(() => { close(); H.toast('باز نشد. اینترنتت رو چک کن.', 3600); });
  show(); big.focus({preventScroll: true});
}
let tapping = null;

/* the shelf of his songs, one tile for each, after the first card */
function shelf(L, fresh, go) {
  const s = el('section', 'shelf'), g = el('div', 'tiles');
  s.id = 'shelf';
  s.append(el('h2', '', 'آهنگایی که دادی'), g);
  L.forEach(c => {
    const b = button('tile', '', () => go(c)), i = el('i');
    b.style.setProperty('--c', c.c); b.dataset.of = c.id;
    if (c.pic) i.style.backgroundImage = 'url("' + c.pic + '")';
    b.append(i, el('b', '', c.name), el('small', '', c.singer || c.by || ''));
    if (fresh(c)) b.append(el('em', '', 'تازه'));
    g.append(b);
  });
  return s;
}

/* ---------- a take ---------- */
/* the reel in the room it has. Words that are written on the picture itself are too small to be read at arm's length: then the part with the words and the mouth fills the room (view in the card: left, top, right, bottom,
   from 0 to 1), unless he has pasted the words, which stand large above it anyway */
function lens(hold, v, c) {
  const put = () => {
    const W = hold.clientWidth, H = hold.clientHeight, r = c.view;
    if (!W || !H) return;
    let s = Math.min(W / c.w, H / c.h), x = (W - c.w * s) / 2, y = (H - c.h * s) / 2;
    if (r && !wordsOf(c)) {
      const z = Math.min(W / ((r[2] - r[0]) * c.w), H / ((r[3] - r[1]) * c.h), s * 2.6);
      if (z > s * 1.08) {
        s = z;
        x = c.w * s > W ? clamp(W / 2 - (r[0] + r[2]) / 2 * c.w * s, W - c.w * s, 0) : (W - c.w * s) / 2;
        y = c.h * s > H ? clamp(H / 2 - (r[1] + r[3]) / 2 * c.h * s, H - c.h * s, 0) : (H - c.h * s) / 2;
      }
    }
    Object.assign(v.style, {left: x.toFixed(1) + 'px', top: y.toFixed(1) + 'px', width: (c.w * s).toFixed(1) + 'px', height: (c.h * s).toFixed(1) + 'px'});
  };
  if (window.ResizeObserver) new ResizeObserver(put).observe(hold); else addEventListener('resize', put);
  requestAnimationFrame(put);
}
/* the reel in the place where otherwise the text stands: above it his words and the road, close to the lens */
function stage(u) {
  const m = [...document.querySelectorAll('.mtn')].filter(x => !x.classList.contains('off')).pop(), s = el('div', 'mtn-s ahs'), hold = el('div', 'ahf'), v = frame(u.card), q = cue(u.card);
  hold.append(v); s.append(q.box, hold);
  q.paint(-1);
  if (m) m.append(s);
  lens(hold, v, u.card);
  u.ah = {v, q, s: []};
}
async function ready(u, tell) { const f = await open(u.card, tell); picture(u.ah.v, u.card, f); await sound(u.card, ear(u.card)); return true; }

/* two short tones, and an ear at the open microphone. A tone that sweeps can be found far below the noise of a room; what matters is how loud it comes back: next to a loudspeaker about 10 to 40 dB softer than it was
   played, out of earphones 60 and more, which nobody hears under his voice */
const EARJS = "registerProcessor('ahang-ear',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(2048);this.n=0;this.on=true;this.port.onmessage=()=>{this.on=false}}process(i){const x=i[0]&&i[0][0];if(x){for(let k=0;k<x.length;k++){this.b[this.n++]=x[k];if(this.n===2048){this.port.postMessage({f:currentFrame+k+1-2048,d:this.b.slice()});this.n=0}}}return this.on}});";
let worklet = null;
const TONE = {f0: 900, f1: 3600, len: .16, gap: .3, amp: .11, wait: .85};
const sweep = (t, T) => T.amp * .5 * (1 - Math.cos(2 * Math.PI * t / T.len)) * Math.sin(2 * Math.PI * (T.f0 * t + (T.f1 - T.f0) * t * t / (2 * T.len)));
function back(x, sr, first) {   // x: what the microphone heard, sr samples a second, first: where in it the tone was played. → how loud it came back (dB), and how far above chance
  const n = Math.round(TONE.len * sr), g = Math.round(TONE.gap * sr), p = new Float32Array(n), R = [];
  let E = 0;
  for (let i = 0; i < n; i++) { p[i] = sweep(i / sr, TONE); E += p[i] * p[i]; }
  for (let L = 0; L < TONE.wait * sr - n * 0; L++) {
    const a = first + L, b = a + g;
    if (b + n > x.length) break;
    let r = 0;
    for (let i = 0; i < n; i++) r += (x[a + i] + x[b + i]) * p[i];
    R.push(r / (2 * E));
  }
  if (R.length < sr * .3) return null;
  let k = 0;
  for (let i = 1; i < R.length; i++) if (Math.abs(R[i]) > Math.abs(R[k])) k = i;
  const s = R.map(Math.abs).sort((a, b) => a - b)[R.length >> 1] / .6745 + 1e-12;
  return {db: Math.round(20 * Math.log10(Math.abs(R[k]) + 1e-9)), z: Math.round(Math.abs(R[k]) / s * 10) / 10, ms: Math.round(1000 * k / sr)};
}
async function leak(stream) {   // null: this browser does not let us listen
  const a = wake();
  for (let i = 0; i < 20 && a.state !== 'running'; i++) { a.resume().catch(() => {}); await sleep(50); }
  const t = stream && stream.getAudioTracks()[0];
  if (a.state !== 'running' || !t || t.readyState !== 'live' || !a.audioWorklet) return null;
  const got = [], N = [];
  try {
    if (!worklet) { const u = URL.createObjectURL(new Blob([EARJS], {type: 'text/javascript'})); worklet = a.audioWorklet.addModule(u); worklet.catch(() => { worklet = null; }); }
    await worklet;
    const src = a.createMediaStreamSource(new MediaStream([t])), l1 = a.createBiquadFilter(), l2 = a.createBiquadFilter(), w = new AudioWorkletNode(a, 'ahang-ear', {numberOfInputs: 1, numberOfOutputs: 1, channelCount: 1, channelCountMode: 'explicit'}), z = a.createGain();
    N.push(src, l1, l2, w, z);
    [[l1, .54], [l2, 1.31]].forEach(([f, q]) => { f.type = 'lowpass'; f.frequency.value = 4700; f.Q.value = 20 * Math.log10(q); });
    z.gain.value = 0;
    src.connect(l1); l1.connect(l2); l2.connect(w); w.connect(z); z.connect(a.destination);
    w.port.onmessage = e => got.push(e.data);
    const b = a.createBuffer(1, Math.ceil((TONE.gap + TONE.len) * a.sampleRate) + 8, a.sampleRate), d = b.getChannelData(0), n = Math.round(TONE.len * a.sampleRate), g = Math.round(TONE.gap * a.sampleRate);
    for (let i = 0; i < n; i++) d[i] = d[i + g] = sweep(i / a.sampleRate, TONE);
    const s = a.createBufferSource(), at = a.currentTime + .25;
    s.buffer = b; s.connect(a.destination); s.start(at); N.push(s);
    const end = at + TONE.gap + TONE.len + TONE.wait + .06, t1 = performance.now() + 4000;
    while (a.currentTime < end && performance.now() < t1) await sleep(40);
    w.port.postMessage(0);
    got.sort((x, y) => x.f - y.f);
    if (!got.length) return null;
    const f0 = got[0].f, D = Math.max(1, Math.round(a.sampleRate / 12000)), len = got[got.length - 1].f + 2048 - f0, x = new Float32Array(Math.floor(len / D));
    got.forEach(c => { for (let i = (D - (c.f - f0) % D) % D; i < c.d.length; i += D) { const k = (c.f - f0 + i) / D; if (k < x.length) x[k] = c.d[i]; } });
    const r = back(x, a.sampleRate / D, Math.max(0, Math.round((at * a.sampleRate - f0) / D)));
    if (r) r.out = r.z > 8.5 && r.db > -47;
    return r;
  } catch (e) { console.warn('ear', e && e.message); return null; }
  finally { N.forEach(n => { try { n.disconnect(); } catch (e) {} }); }
}
/* before the recording: true = go, false = he has let it be */
async function check(u) {
  const w = u.frame.contentWindow, mic = async x => { try { return !!(w.__cam && w.__cam.mic && await w.__cam.mic(x)); } catch (e) { return false; } };
  for (let n = 0, asked = 0, other = 0; ; n++) {
    if (await mic('own')) await sleep(900);   // he has put his earphones in since the camera opened: the recording stays with the microphone of the phone
    if (u.gone) return false;
    const r = await leak(w.document.getElementById('cam').srcObject);
    if (u.gone) return false;
    u.ah.leak = r;
    if (!r || !r.out) break;
    const worn = (await gear()).length;
    if (worn && !n) { await sleep(1300); if (u.gone) return false; continue; }   // Bluetooth earphones that have just been a telephone take a moment until they play music again
    if (worn && !other && await mic('next')) { other = 1; await sleep(900); if (u.gone) return false; continue; }
    if (worn && asked && await mic('back')) {   // he hears it in them only together with their own microphone
      H.toast('گوشیت نمی‌ذاره آهنگ تو هندزفری باشه و میکروفونِ خودش ضبط کنه. این بار صدات با میکروفونِ هندزفری ضبط می‌شه.', 6500);
      await sleep(1300);
      if (u.gone) return false;
      const q = await leak(w.document.getElementById('cam').srcObject);
      if (u.gone) return false;
      u.ah.leak = q;
      if (!q || !q.out) break;
    }
    const a = await H.ask('آهنگ داره از بلندگو پخش می‌شه و میفته تو میکروفون. هندزفریت رو وصل کن.', 'وصلش کردم', 'همین‌جوری ضبط کن');
    if (u.gone || a === null || a === undefined) return false;
    if (a === false) { u.ah.loud = 1; break; }
    asked++;
    await sleep(700);
  }
  u.ah.gear = await gear();
  return true;
}
async function gear() { try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind !== 'videoinput' && (EARS.test(d.label) || /^usb audio$/i.test(d.label))).map(d => d.kind + d.label); } catch (e) { return []; } }
/* the recording has begun: the song too. stop() ends the take */
function sing(u, stop) {
  const c = u.card, A = u.ah, k = ear(c), w = u.frame.contentWindow;
  A.k = k; A.stop = stop;
  play(c, k, {from: 0, lead: .12, video: A.v, where: 'take', paint: t => A.q.paint(t), end() { if (!u.gone && u.phase === 'rec') setTimeout(() => { if (!u.gone && u.phase === 'rec') stop(); }, 450); }}).then(n => {
    if (!n) return;
    const look = () => {
      if (now !== n) return;
      const t = pos(n);
      if (t > .25) { A.s.push(performance.timeOrigin + performance.now() - t * 1000); if (A.s.length > 60) A.s.shift(); if (A.s.length % 4 === 1) tellAt(u); }
    };
    A.id = setInterval(look, 200);
    setTimeout(look, 420);
  }).catch(e => { console.warn('sing', e && e.message); });
  A.dev = async () => {   // his earphones are gone in the middle of a take: from here on the song would come out of the phone itself
    if (now && now.where === 'take' && (A.gear || []).length) { const g = await gear(); if (A.gear.some(x => g.indexOf(x) < 0) && now && now.where === 'take' && u.phase === 'rec') { halt(); stop(); H.toast('هندزفریت قطع شد؛ ضبط رو همون‌جا نگه داشتم که آهنگ نیفته تو صدات.', 6000); } }
  };
  try { navigator.mediaDevices.addEventListener('devicechange', A.dev); } catch (e) {}
}
const mid = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
const r3 = x => Math.round(x * 1000) / 1000;
function noteOf(u) {
  const c = u.card, A = u.ah, o = {file: 'song-' + c.id + '.mp3', at: r3(A.at), sec: c.sec, ear: A.k, lat: Math.round(1000 * ((ctx && ctx.outputLatency) || 0))};
  if (c.quiet) o.quiet = 1;
  if (A.fit != null) { o.fit = r3(A.fit + (A.nudge || 0)); o.sure = A.sure; }
  else if (A.nudge) o.fit = r3(A.at + A.nudge);
  if (A.nudge) o.nudge = r3(A.nudge);
  if (A.leak) o.leak = A.leak.db;
  if (A.loud) o.loud = 1;
  o.how = 'He sang this with the reel\'s own song in his earphones; this take holds nothing but his voice. ' + (c.quiet ? 'The reel has no music, somebody sings alone in it: his voice stays alone too, no harp.'
    : 'file (in the takes folder) is that song without the singer: it goes under his voice instead of the harp, second 0 of it at second ' + (o.fit != null ? 'fit' : 'at') + ' of the take (at = as measured' + (A.fit != null ? ', fit = after laying his voice over the singer\'s' : '') + ').') + ' No echo.';
  return o;
}
function tellAt(u) {
  const w = u.frame && u.frame.contentWindow, b = w && w.__cam && w.__cam.state.began;
  if (!b || !u.ah.s.length) return;
  u.ah.at = (mid(u.ah.s) - b) / 1000;
  try { w.__cam.tune(noteOf(u)); } catch (e) {}
}
function quiet(u) {   // the take is over, or it is given up
  const A = u && u.ah;
  if (now && now.where === 'take') halt();
  if (!A) return;
  clearInterval(A.id);
  if (A.dev) { try { navigator.mediaDevices.removeEventListener('devicechange', A.dev); } catch (e) {} A.dev = null; }
}

/* ---------- after it: his voice laid over the singer's ---------- */
function camBlob(id) {
  return new Promise(res => {
    let r;
    try { r = indexedDB.open('tapagh-cam'); } catch (e) { res(null); return; }
    r.onupgradeneeded = () => { try { r.transaction.abort(); } catch (e) {} };
    r.onerror = e => { try { e.preventDefault(); } catch (x) {} res(null); };
    r.onsuccess = () => {
      const d = r.result;
      try { const q = d.transaction('chunks').objectStore('chunks').getAll(IDBKeyRange.bound([id, 0], [id, Infinity])); q.onsuccess = () => { d.close(); res(q.result.length ? new Blob(q.result.sort((a, b) => a.seq - b.seq).map(x => x.blob)) : null); }; q.onerror = () => { d.close(); res(null); }; } catch (e) { d.close(); res(null); }
    };
  });
}
/* how strongly something new begins, a hundred times a second, in three bands: words begin at the same moments, whoever sings them and however high */
async function strokes(b) {
  const sr = 16000, H1 = 160, n = Math.ceil(b.duration * 100), out = new Float32Array(n), lev = new Float32Array(n);
  for (const [lo, hi] of [[250, 900], [900, 2600], [2600, 6500]]) {
    const o = new OfflineAudioContext(1, Math.ceil(b.duration * sr), sr), s = o.createBufferSource(), h = o.createBiquadFilter(), l = o.createBiquadFilter();
    s.buffer = b; h.type = 'highpass'; h.frequency.value = lo; l.type = 'lowpass'; l.frequency.value = hi;
    s.connect(h); h.connect(l); l.connect(o.destination); s.start();
    const x = (await o.startRendering()).getChannelData(0), e = new Float32Array(n);
    for (let i = 0; i < n; i++) { let q = 0; const a = i * H1, z = Math.min(x.length, a + 2 * H1); for (let j = a; j < z; j++) q += x[j] * x[j]; e[i] = Math.log(1e-7 + q / (2 * H1)); if (lo === 250) lev[i] = Math.sqrt(q / (2 * H1)); }
    const top = Float32Array.from(e).sort()[Math.floor(n * .95)];
    for (let i = 2; i < n; i++) out[i] += Math.max(0, Math.max(e[i], top - 5) - Math.max(e[i - 2], top - 5));   // only what is within about 22 dB of his loud notes
  }
  const g = new Float32Array(n), K = [.12, .2, .26, .3, .26, .2, .12];
  for (let i = 3; i < n - 3; i++) for (let j = -3; j <= 3; j++) g[i] += out[i + j] * K[j + 3];
  return {x: g, lev};
}
function lay(a, b, at) {   // a: his take, b: the singer; the second of a at which b begins, looked for within 0.4 s of at
  const R = [];
  for (let d = -40; d <= 40; d++) {
    const s = Math.round(at * 100) + d;
    let xy = 0, xx = 0, yy = 0, mx = 0, my = 0, n = 0;
    for (let i = Math.max(0, -s); i < b.length && i + s < a.length; i++) { mx += a[i + s]; my += b[i]; n++; }
    if (n < 200) { R.push(0); continue; }
    mx /= n; my /= n;
    for (let i = Math.max(0, -s); i < b.length && i + s < a.length; i++) { const p = a[i + s] - mx, q = b[i] - my; xy += p * q; xx += p * p; yy += q * q; }
    R.push(xy / Math.sqrt(xx * yy + 1e-12));
  }
  let k = 0;
  R.forEach((r, i) => { if (r > R[k]) k = i; });
  const far = Math.max(...R.filter((_, i) => Math.abs(i - k) > 9));
  let q = 0;
  if (k > 0 && k < R.length - 1) { const l = R[k - 1], m = R[k], n = R[k + 1]; q = (l - n) / (2 * (l - 2 * m + n) || 1); }
  return {d: (k - 40 + clamp(q, -.5, .5)) / 100, r: R[k], far};
}
async function settle(u) {
  const A = u.ah, c = u.card;
  if (A.at == null) return;
  const blob = await camBlob(u.take.id);
  if (!blob || blob.size > 420e6) return;
  const [his, hers] = await Promise.all([blob.arrayBuffer().then(x => wake().decodeAudioData(x)), sound(c, 's')]), a = await strokes(his), b = await strokes(hers), f = lay(a.x, b.x, A.at);
  const loud = x => { const s = Float32Array.from(x).sort(); return s[Math.floor(s.length * .85)]; };
  A.level = loud(a.lev);
  A.sure = Math.round(f.r * 100) / 100;
  if (f.r > .22 && f.r > f.far * 1.12 && Math.abs(f.d) < .38) A.fit = A.at + f.d;
}
function took(u) {   // the take is there: find its place, tell the camera page, and send the music along
  const A = u.ah;
  if (!A) return;
  if (!u.card.quiet) { mem.want[u.card.id] = 1; keep(); send(); }
  A.done = settle(u).catch(e => { console.warn('settle', e && e.message); }).then(() => tell(u));
}
async function tell(u) { try { if (u.ah.at != null) await u.frame.contentWindow.__cam.retune(noteOf(u)); } catch (e) {} }
const done = (u, ms) => (u.ah && u.ah.done ? Promise.race([u.ah.done, sleep(ms)]) : Promise.resolve());

/* «ببینمش»: his take, with the music under it as the edit will have it */
let look = null;
function along(u, bar) {
  if (!u.ah || u.ah.at == null || u.card.quiet) return;
  const t = u.frame.contentWindow.document.getElementById('take'), A = u.ah, c = u.card;
  const place = () => (A.fit != null ? A.fit : A.at) + (A.nudge || 0), gain = () => clamp((A.level || .05) * .62 / .1, .08, 1);
  let last = 0;
  // the picture's own time is what is seen and heard now: start the music so that the same second is heard at the same moment
  const start = async () => {
    if (t.paused || t.seeking || t.ended) return;
    const b = await sound(c, 'm');
    if (t.paused || t.seeking || !look) return;
    halt();
    wake();
    const lat = ctx.currentTime - heard(), lead = .06, p = t.currentTime + lat + lead - place(), at = ctx.currentTime + lead;
    if (p > c.sec - .1) return;
    const from = Math.max(0, p), when = p < 0 ? at - p : at, g = gain();
    now = Object.assign({c, k: 'm', b, gain: g, t0: when - from, where: 'look'}, sourceOf(b, from, when, g, true));
    last = performance.now();
  };
  const ev = {playing: start, pause: () => { if (now && now.where === 'look') halt(); }, seeking: () => { if (now && now.where === 'look') halt(); }, seeked: start, ended: () => { if (now && now.where === 'look') halt(); }};
  Object.entries(ev).forEach(([k, f]) => t.addEventListener(k, f));
  const id = setInterval(() => { if (now && now.where === 'look' && !t.paused && performance.now() - last > 450 && Math.abs(pos(now) - (t.currentTime - place())) > .045) start(); }, 150);
  const g = el('span', 'ahn'), say = el('b', '', 'آهنگ');
  const move = d => { A.nudge = r3((A.nudge || 0) + d); tell(u); start(); say.textContent = A.nudge ? 'آهنگ ' + fa(Math.abs(Math.round(A.nudge * 100))) + ' صدمِ ثانیه ' + (A.nudge < 0 ? 'زودتر' : 'دیرتر') : 'آهنگ'; };
  g.append(button('', 'زودتر', () => move(-.04)), say, button('', 'دیرتر', () => move(.04)));
  bar.append(g);
  look = {off() { clearInterval(id); Object.entries(ev).forEach(([k, f]) => t.removeEventListener(k, f)); g.remove(); if (now && now.where === 'look') halt(); look = null; }};
}
const apart = () => { if (look) look.off(); };

/* the music goes to his Drive once, next to his takes: the edit finds it there */
let sending = false;
async function send() {
  const url = inbox(), id = Object.keys(mem.want).find(x => !mem.sent[x]);
  if (sending || !url || !id || navigator.onLine === false) return;
  const c = cards.find(x => x.id === id);
  if (!c || c.quiet) { delete mem.want[id]; keep(); return; }
  sending = true;
  let ok = false;
  try {
    const f = await open(c), b = new Blob([f.snd.m], {type: 'audio/mpeg'});
    const data = await new Promise((yes, no) => { const r = new FileReader(); r.onload = () => yes(String(r.result).replace(/^[^,]*,/, '')); r.onerror = () => no(r.error); r.readAsDataURL(b); });
    const r = await fetch(url, {method: 'POST', body: JSON.stringify({app: 'tapagh', kind: 'video', id: 's' + Date.now().toString(36), part: 1, parts: 1, size: b.size, name: 'song-' + c.id + '.mp3', mime: 'audio/mpeg', data,
      meta: {v: 1, app: 'tapagh-song', card: c.id, reel: c.url, name: c.name, by: c.singer || '', note: 'آهنگِ ریلیه که ضبطای avaz-' + c.id + ' با همون خونده شدن، بدونِ خواننده. ضبط نیست؛ می‌ره زیرِ صداش تو ادیت.'}})}), j = await r.json();
    if (!j || !j.ok) throw new Error('inbox ' + (j && j.error));
    mem.sent[id] = Date.now(); delete mem.want[id]; keep(); ok = true;
  } catch (e) { console.warn('song', e && e.message); }
  sending = false;
  if (ok) send();
}
window.addEventListener('online', send);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (now && now.where !== 'take') { if (now.where === 'card') now.c.ui.at = clamp(pos(now), 0, now.c.sec); halt(); } } else send(); });
// he has gone to another part of the app
setInterval(() => { const f = window.frameElement; if (now && now.where === 'card' && f && f.closest('.parts') && !f.classList.contains('on')) halt(); }, 500);

let cards = [];
function use(h, L) { Object.assign(H, h); cards = L; setTimeout(send, 5000); }

const CSS = `
.song .col{gap:0}
.song .chip a{color:inherit;font-weight:800;text-decoration:underline;text-underline-offset:4px;unicode-bidi:isolate}
.song .hook{margin-bottom:12px}
.ahp{position:relative;align-self:center;width:min(100%,calc(58vh * var(--r)));aspect-ratio:var(--r);border-radius:20px;overflow:hidden;background:#000;box-shadow:0 10px 32px rgba(0,0,0,.34)}
.ahp video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;display:block}
.ahp .pp{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:0;border:0;background:none;display:grid;place-items:center;touch-action:manipulation;-webkit-appearance:none;appearance:none}
.ahp .pp i{width:78px;height:78px;border-radius:50%;background:rgba(13,15,19,.66);display:grid;place-items:center;transition:opacity .2s ease,transform .2s ease}
.ahp .pp i::before{content:"";margin-left:6px;border-style:solid;border-width:15px 0 15px 24px;border-color:transparent transparent transparent #fff}
.ahp.on .pp i{opacity:0;transform:scale(.8)}
.ahp.wait .pp i::before{opacity:0}
.ahp .pp:focus-visible{outline:4px solid #fff;outline-offset:-6px;border-radius:20px}
.ahp .ld{position:absolute;inset:0;margin:auto;width:78px;height:78px;display:grid;place-items:center;font-size:18px;font-weight:900;color:#fff;pointer-events:none}
.ahm{position:relative;align-self:center;width:min(100%,calc(58vh * var(--r)));min-width:min(100%,320px);height:44px;margin:4px 0 8px;cursor:pointer;touch-action:manipulation}
.ahm::before{content:"";position:absolute;left:0;right:0;top:21px;height:2px;border-radius:9px;background:color-mix(in srgb,var(--k) 30%,transparent)}
.ahm i{position:absolute;top:14px;height:16px;border-radius:5px;background:color-mix(in srgb,var(--k) 46%,transparent)}
.ahm b{position:absolute;left:0;top:8px;bottom:8px;width:0;border-right:3px solid var(--k);pointer-events:none}
.ears{align-self:center;margin:0 0 8px}
.song .tell{text-align:center;text-wrap:balance;margin:0 0 18px}
.ahw{margin:0 0 6px}
.song .own::placeholder{color:inherit;opacity:.74}
.ahw .lines{display:grid;gap:2px;margin:0 0 12px}
.ahw .lines button{display:block;width:100%;min-height:44px;margin:0;padding:4px 12px;border:0;border-radius:12px;background:none;color:inherit;font:inherit;font-size:clamp(19px,5vw,23px);line-height:1.8;font-weight:700;text-align:start;unicode-bidi:plaintext;touch-action:manipulation;-webkit-appearance:none;appearance:none;transition:background .15s ease}
.ahw .lines button.on{background:var(--k);color:var(--c)}
.ahw .lines button.no{opacity:.45}
.ahw .lines button:focus-visible{outline:3px solid currentColor;outline-offset:-2px}
.rowb{display:flex;flex-wrap:wrap;gap:8px}
.rowb a.btn{text-decoration:none;color:inherit}
.rowb .btn.go{color:var(--c)}
/* the shelf */
.shelf{scroll-snap-align:start;padding:68px max(11px,2.8vw) 26px;color:#fff}
.shelf h2{max-width:640px;margin:0 auto 14px;font-size:clamp(25px,6.6vw,34px);line-height:1.5;font-weight:900}
.tiles{max-width:640px;margin:0 auto;display:grid;align-items:start;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:16px 10px}
.tile{position:relative;display:block;margin:0;padding:0;border:0;background:none;color:#fff;font:inherit;text-align:start;touch-action:manipulation;-webkit-appearance:none;appearance:none}
.tile i{display:block;aspect-ratio:3/4;border-radius:16px;background:var(--c) center/cover no-repeat}
.tile b{display:block;margin:7px 2px 0;font-size:16px;line-height:1.5;font-weight:800;overflow-wrap:anywhere}
.tile small{display:block;margin:0 2px;font-size:13.5px;line-height:1.6;opacity:.82;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;unicode-bidi:plaintext;text-align:start}
.tile em{position:absolute;top:8px;inset-inline-start:8px;padding:1px 10px;border-radius:99px;background:#ffd166;color:#171308;font-size:13px;line-height:1.7;font-style:normal;font-weight:800}
.tile:focus-visible{outline:3px solid #fff;outline-offset:4px;border-radius:16px}
/* while he records */
.ahs{display:flex;flex-direction:column;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px;overflow:hidden;opacity:0;transition:opacity .16s linear}
.mtn.in .ahs{opacity:1}
.mtn.off .ahs{opacity:0}
.ahs .ahf{position:relative;flex:1 1 0;min-height:0;width:100%;overflow:hidden;border-radius:16px}
.ahs video{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;border-radius:14px;display:block}
.ahc{position:relative;flex:none;width:100%;max-width:760px;text-align:center}
.ahc p{margin:0}
.ahc:not(.has){display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:0 12px}
.ahc:not(.has) .dots{grid-area:1/1;justify-content:flex-start;margin:0}
.ahc:not(.has) .w1{grid-area:1/2;min-height:0;font-size:clamp(21px,5.8vw,30px)}
.ahc:not(.has) .w2{grid-area:1/3;min-height:0;font-size:clamp(14px,3.7vw,19px);text-align:left;opacity:.85}
.ahc:not(.has) .road{grid-area:2/1/3/4}
.ahc .w1{min-height:1.6em;font-size:clamp(25px,7vw,38px);line-height:1.6;font-weight:900;text-wrap:balance;unicode-bidi:plaintext}
.ahc.has .w1 span{color:transparent;background:linear-gradient(to left,#ffd166 var(--p,0%),var(--k) var(--p,0%));-webkit-background-clip:text;background-clip:text}
.ahc .w2{min-height:1.7em;font-size:clamp(17px,4.6vw,24px);line-height:1.7;font-weight:600;opacity:.72;text-wrap:balance;unicode-bidi:plaintext}
.dots{display:flex;justify-content:center;gap:12px;height:16px;margin:0 0 2px;direction:ltr}
.dots i{width:14px;height:14px;border-radius:50%;background:#ffd166;transform:scale(0);transition:transform .14s ease}
.dots:is([data-n="1"],[data-n="2"],[data-n="3"]) i:nth-child(1),.dots:is([data-n="2"],[data-n="3"]) i:nth-child(2),.dots[data-n="3"] i:nth-child(3){transform:scale(1)}
.road{position:relative;height:34px;margin-top:6px;border-radius:12px;overflow:hidden;background:color-mix(in srgb,var(--k) 12%,transparent)}
.road .lane{position:absolute;left:24%;top:0;bottom:0;width:0;will-change:transform}
.road .lane i{position:absolute;top:9px;height:16px;border-radius:8px;background:color-mix(in srgb,var(--k) 62%,transparent)}
.road .lane i.on{background:#ffd166}
.road .lane i.gone{opacity:.35}
.road>b{position:absolute;left:24%;top:3px;bottom:3px;width:4px;margin-left:-2px;border-radius:9px;background:var(--k)}
@media (max-height:520px){.ahc .w1{font-size:clamp(19px,5vh,26px)}.ahc .w2{font-size:15px}.road{height:26px}.road .lane i{top:6px;height:14px}}
/* a question with longer answers */
.ask.tall .ask-in div{flex-direction:column}
.ask.tall .ask-in .dbtn{flex:none;width:100%}
/* tapping the lines in */
.aht{position:fixed;inset:0;z-index:66;display:grid;align-items:end;background:rgba(0,0,0,.55)}
.aht-in{width:100%;max-width:640px;margin:0 auto;padding:18px 18px max(18px,env(safe-area-inset-bottom,0px));border-radius:22px 22px 0 0;background:#0d0f13;border-top:1px solid rgba(255,255,255,.2);color:#fff;text-align:center}
.aht-in p{margin:0 0 8px}
.aht-in .h{font-size:15.5px;line-height:1.8;opacity:.85}
.aht-in .a{min-height:1.6em;font-size:clamp(24px,6.6vw,32px);line-height:1.6;font-weight:900;unicode-bidi:plaintext}
.aht-in .b{min-height:1.7em;font-size:17px;line-height:1.7;opacity:.7;unicode-bidi:plaintext}
.aht-in .big1{display:block;width:100%;min-height:92px;margin:6px 0 12px;border-radius:24px;font-size:22px}
.aht-in .dbtns{justify-content:center}
.ahn{display:inline-flex;align-items:center;gap:8px;margin-inline-start:auto;color:#fff}
.ahn b{font-size:14px;font-weight:700;white-space:nowrap}
.bar .ahn button{padding:0 12px}
`;
(() => { const s = document.createElement('style'); s.id = 'ahCss'; s.textContent = CSS; document.head.append(s); })();
return {list, use, build, shelf, stage, ready, check, sing, quiet, took, done, along, apart, halt, wake, tap: () => tapping, back() { if (tapping) { tapping(); return true; } return false; }, open, sound, ear, guess, leak, _: {pos: () => (now ? pos(now) : null), get now() { return now; }, heard, strokes, lay, settle, noteOf, cue}};
})();
