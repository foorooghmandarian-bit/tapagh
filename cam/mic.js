/* «صدات نمیاد»: the microphone is listened to before and while he records. On the morning of 29 Dec 2026 he made a dozen takes without any sound: the usual microphone gave nothing but zeros, and nothing on the page said so.
   1. The camera is open, the recording has not started: a living microphone is never quite silent, not even in an empty room. One that gives nothing but zeros gets a moment and a «بگو الو» (a few send something only while somebody
      talks). Still nothing: the other microphones are tried one after the other, and the first one that gives sound takes its place, with a line that says so. None does: nothing is recorded, and he is told why.
   2. While it records: zeros for three seconds, or a voice far too soft, and a bar at the top of the page says so at once.
   The bar stands in the outermost page of the site, because the camera page is mostly hidden behind a card. Which microphone it was and how loud he was goes along with the take (src.mic, src.db). */
(() => {
'use strict';
const KEY = 'tapagh.cam.mic', GATE = 'tapagh.cam.micgate';
const ZERO = 3e-5;     // -90 dB: below that there is no microphone, only zeros
const SOFT = -45;      // dB: he himself is at about -25; two takes of that morning were at -49 and -60
const get = (k, d) => { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const wait = ms => new Promise(r => setTimeout(r, ms));
const clean = s => String(s || '').replace(/^(Default|Communications|پیش‌فرض)\s*-\s*/i, '').replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, '').trim();
const pref = () => { const p = get(KEY, null); return p && typeof p.id === 'string' && p.id ? p : null; };   // the one he picked himself
const gated = l => { const g = get(GATE, []); return Array.isArray(g) && g.indexOf(l) >= 0; };   // gives nothing while nobody talks
let ctx = null, skip = false;
const MD = navigator.mediaDevices, raw = MD && MD.getUserMedia && MD.getUserMedia.bind(MD);

/* ---------- the bar ---------- */
const outer = () => { let w = window; try { while (w.parent !== w && w.parent.document && w.parent.document.body) w = w.parent; } catch (e) {} return w; };
const CSS = `#micBar{position:fixed;z-index:2147483600;top:0;left:0;right:0;box-sizing:border-box;padding:calc(12px + env(safe-area-inset-top)) 16px 13px;direction:rtl;text-align:start;font:700 17px/1.75 Vazirmatn,Tahoma,sans-serif;color:#fff;background:#b3140f;box-shadow:0 10px 34px rgba(0,0,0,.5)}
#micBar.low{background:#ffb020;color:#171308}
#micBar.info{background:#16331f}
#micBar p{margin:0;max-width:760px}
#micBar small{display:block;margin-top:3px;font:500 14.5px/1.8 Vazirmatn,Tahoma,sans-serif}
#micBar div{display:flex;flex-wrap:wrap;gap:8px;margin-top:9px}
#micBar button{min-height:42px;margin:0;padding:4px 15px;border:1.5px solid currentColor;border-radius:99px;background:none;color:inherit;font:800 14.5px/1.5 Vazirmatn,Tahoma,sans-serif;touch-action:manipulation}
#micBar button.go{background:#fff;color:#8d0f0b;border-color:#fff}
#micBar.low button.go{background:#171308;color:#ffd98a;border-color:#171308}
#micBar button:focus-visible{outline:3px solid currentColor;outline-offset:2px}`;
let gone = 0;
function hide() { clearTimeout(gone); try { const b = outer().document.getElementById('micBar'); if (b) b.remove(); } catch (e) {} }
/* kind: '' red, 'low' amber, 'info' green. buttons: {text, go, run} or {text, pick: {id, label}} (picks a microphone for the next take). What only closes the bar is written into the page itself: it works when the camera page is gone, too */
function bar(kind, text, more, buttons, ms) {
  hide();
  try {
    const d = outer().document;
    if (!d.getElementById('micCss')) { const s = d.createElement('style'); s.id = 'micCss'; s.textContent = CSS; d.head.append(s); }
    const b = d.createElement('div'), p = d.createElement('p'), r = d.createElement('div');
    b.id = 'micBar'; b.className = kind; b.setAttribute('role', 'alert');
    p.append(text);
    if (more) { const s = d.createElement('small'); s.append(more); p.append(s); }
    for (const x of buttons || []) {
      const k = d.createElement('button');
      k.type = 'button'; k.className = x.go ? 'go' : ''; k.textContent = x.text;
      if (x.pick) { k.dataset.id = x.pick.id; k.dataset.l = x.pick.label; k.setAttribute('onclick', "try{localStorage.setItem('" + KEY + "',JSON.stringify({id:this.dataset.id,label:this.dataset.l}))}catch(e){}this.closest('#micBar').remove()"); }
      else if (x.run) k.addEventListener('click', x.run);
      else k.setAttribute('onclick', "this.closest('#micBar').remove()");
      r.append(k);
    }
    b.append(p); if (r.childNodes.length) b.append(r);
    d.body.append(b);
    if (ms) gone = setTimeout(hide, ms);
  } catch (e) {}
}
const NAME = l => '«' + (clean(l) || 'میکروفون') + '»';

/* ---------- listening ---------- */
async function clock() {   // the audio clock runs because he has just tapped; where it does not, nothing can be said about the sound
  try {
    if (!ctx) ctx = window.__micCtx || new (window.AudioContext || window.webkitAudioContext)();   // the one of the camera page's own meter, when it is there
    for (let i = 0; i < 10 && ctx.state !== 'running'; i++) { try { ctx.resume().catch(() => {}); } catch (e) {} await wait(50); }
    return ctx.state === 'running' ? ctx : null;
  } catch (e) { return null; }
}
async function ear(track, size) {
  const c = await clock();
  if (!c || !track || track.readyState !== 'live') return null;
  try {
    const src = c.createMediaStreamSource(new MediaStream([track])), an = c.createAnalyser(), buf = new Float32Array(size || 4096);
    an.fftSize = buf.length;
    src.connect(an);
    return {
      hear() { an.getFloatTimeDomainData(buf); let p = 0, s = 0; for (let i = 0; i < buf.length; i++) { const x = buf[i]; s += x * x; if (x > p) p = x; else if (-x > p) p = -x; } return {p, db: 20 * Math.log10(Math.sqrt(s / buf.length) + 1e-9)}; },
      off() { try { src.disconnect(); } catch (e) {} }
    };
  } catch (e) { return null; }
}
/* true: there is sound; false: nothing but zeros for ms; null: this browser does not let us listen */
async function alive(track, ms, stop) {
  const e = await ear(track);
  if (!e) return null;
  try {
    const end = performance.now() + ms;
    while (performance.now() < end) { await wait(60); if (e.hear().p > ZERO) return true; if (stop && stop()) return null; }
    return false;
  } finally { e.off(); }
}
async function mics() {
  try { return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && !/^(default|communications)$/.test(d.deviceId)).map(d => ({id: d.deviceId, label: d.label || '', g: d.groupId || ''})); } catch (e) { return []; }
}
const rank = m => /stereo mix|loopback|virtual|cable|voicemeeter|what u hear/i.test(m.label) ? 3 : /insta360|link 2/i.test(m.label) ? 0 : 1;   // 3 is no microphone: it records what the computer itself plays
const idOf = t => { try { return t.getSettings().deviceId || ''; } catch (e) { return ''; } };
const groupOf = t => { try { return t.getSettings().groupId || ''; } catch (e) { return ''; } };

/* before the recording. stream: what the camera page has opened; want: how it asks for a microphone; changed(): called when another one has taken its place.
   Comes back with {ok: true}, or {ok: false, say} when no microphone gives sound */
async function check(stream, want, changed, song) {
  const t = stream && stream.getAudioTracks()[0], over = () => !stream.active;
  if (skip) return {ok: true};
  if (!t) return {ok: true};
  if (gated(clean(t.label))) return {ok: true};
  if (await alive(t, 1500, over) !== false) { return {ok: true}; }
  if (over()) return {ok: true};
  bar('', 'صدات نمیاد! یه چیزی بگو: «الو، الو».', 'میکروفونِ ' + NAME(t.label) + ' هیچ صدایی نمی‌ده.');
  if (await alive(t, 3200, over) !== false) {
    if (!over()) { const l = clean(t.label), g = get(GATE, []); if (l) set(GATE, (Array.isArray(g) ? g : []).filter(x => x !== l).concat(l).slice(-8)); }
    hide(); return {ok: true};
  }
  const me = idOf(t), mg = groupOf(t), all = (await mics()).filter(m => m.id !== me && !(me === 'default' && mg && m.g === mg) && !(song && worn(m)));
  all.sort((a, b) => rank(a) - rank(b));
  for (const m of all.filter(x => rank(x) < 3).slice(0, 5)) {
    if (over()) { hide(); return {ok: true}; }
    let s = null;
    try { s = await raw({audio: Object.assign({}, want, {deviceId: {exact: m.id}})}); } catch (e) { continue; }
    const n = s.getAudioTracks()[0];
    if (await alive(n, 900, over) === true && !over()) {
      stream.removeTrack(t); try { t.stop(); } catch (e) {}
      stream.addTrack(n);
      if (changed) changed();
      bar('info', 'میکروفونِ ' + NAME(t.label) + ' قطع بود، رفتم رو ' + NAME(n.label || m.label) + '.', 'صدات الان میاد و ضبط ادامه داره.', [], 3800);
      return {ok: true, to: clean(n.label || m.label), from: clean(t.label)};
    }
    s.getTracks().forEach(x => x.stop());
  }
  if (over()) { hide(); return {ok: true}; }
  const say = 'صدات نمیاد، برای همین ضبط رو شروع نکردم. هیچ میکروفونی صدا نمی‌ده. تو تنظیماتِ صدای دستگاهت (تو ویندوز: Settings، System، Sound، Input) ببین میکروفون قطع نباشه، بعد دوباره بزن.';
  bar('', 'صدات نمیاد، برای همین ضبط رو شروع نکردم.', 'هیچ میکروفونی صدا نمی‌ده. تو تنظیماتِ صدای دستگاهت (تو ویندوز: Settings، System، Sound، Input) ببین میکروفون قطع نباشه، بعد دوباره بزن.',
    [{text: 'باشه', go: 1}, {text: 'بدونِ صدا هم ضبط کن', run() { skip = true; try { outer().sessionStorage.setItem('tapagh.cam.mute', '1'); } catch (e) {} hide(); }}]);
  return {ok: false, say};
}
try { skip = outer().sessionStorage.getItem('tapagh.cam.mute') === '1'; } catch (e) {}   // he has said that this visit's takes need no sound

/* a song he hears in his earphones while he records («آواز»; his words, 30 Dec 2026: «ba mic e handsfree zabt nashe»): never the microphone of the earphones. Left to itself Chrome takes just that one: on Android its usual
   microphone («Default») is that of the headset as soon as there is one, and with Bluetooth the song then sounds like a phone call as well (chromium, CommunicationDeviceSelector.selectDefaultDevice); on a computer it is whatever the
   system has as its usual one. So the phone's or the camera's own microphone is asked for by its name: before the camera opens (name) or, the very first time, when the list has no names yet, right after it (own) */
const EARS = /hands-?free|headset(?! earpiece)|headphone|earphone|earbud|airpod|\bbuds?\b|bluetooth|wired|soundcore|هدست|هدفون|هندزفری/i;
const DROID = /android/i.test(navigator.userAgent), USB = /^usb audio$/i;
const worn = m => EARS.test(m.label) || (DROID && USB.test(m.label));   // on a phone «USB audio» is, as a rule, a pair of earphones with a cable
const vague = (l, id) => !l || (/^(default|communications)?$/.test(id) && !/\s[-–]\s/.test(l));   // «Default» and no more: it does not say which one that is
async function others(l, id) {   // l, id: of the one that is, or would be, open. → what can take its place, the best first; [] when it may stay
  const all = (await mics()).filter(m => m.label);
  if (!(worn({label: clean(l)}) || (vague(l, id) && all.some(worn)))) return [];
  const usb = DROID && all.some(m => /bluetooth/i.test(m.label)) && all.find(m => USB.test(m.label));   // both of them: the earphones are the Bluetooth ones, and what hangs on the cable is a microphone
  if (usb) return usb.id === id ? [] : [usb];
  return all.filter(m => m.id !== id && !worn(m) && rank(m) < 3).sort((a, b) => rank(a) - rank(b)).slice(0, 4);
}
async function name() {   // the id to ask for when the camera opens; '' = as usual
  let l = [];
  try { l = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput'); } catch (e) {}
  const p = pref(), d = (p && l.find(x => x.deviceId === p.id)) || l.find(x => x.deviceId === 'default') || l[0];
  if (!d || !d.label) return '';
  const o = await others(d.label, d.deviceId);
  return o.length ? o[0].id : '';
}
/* the same for a camera that is open. → {moved, next, back}: moved: another one is open now; next(): on a phone the way of the sound can follow the microphone, so one more of the phone's own; back(): that of the earphones,
   for a phone that lets him hear the song in them only together with it */
async function own(stream, want) {
  const t = stream && stream.getAudioTracks()[0], free = Object.assign({}, want), seen = [];
  if (!t) return null;
  delete free.deviceId;
  const put = async id => {
    seen.push(id);
    let s = null;
    try { s = await raw({audio: Object.assign({}, free, {deviceId: {exact: id}})}); } catch (e) { return false; }
    const n = s.getAudioTracks()[0], o = stream.getAudioTracks()[0];
    if (!stream.active) { n.stop(); return false; }   // he has closed the camera in the meantime
    if (o) { stream.removeTrack(o); try { o.stop(); } catch (e) {} }
    stream.addTrack(n);
    return true;
  };
  seen.push(idOf(t));
  let moved = false;
  for (const m of await others(t.label, idOf(t))) if ((moved = await put(m.id))) break;
  const all = (await mics()).filter(m => m.label), ear = all.find(worn);
  return {moved,
    async next() { if (!DROID || !ear) return false; for (const m of all) if (!worn(m) && rank(m) < 3 && seen.indexOf(m.id) < 0 && await put(m.id)) return true; return false; },
    async back() { return !!ear && idOf(stream.getAudioTracks()[0]) !== ear.id && put(ear.id); }};
}

/* while it records */
let on = null;
async function watch(track, stop) {
  end();
  const me = {label: track ? clean(track.label) : '', all: [], zero: 0, n: 0, dead: 0, told: '', id: 0, e: null};
  on = me;
  const e = await ear(track, 8192);
  if (on !== me) { if (e) e.off(); return; }
  if (!e) return;
  me.e = e;
  const quiet = gated(me.label) || skip;
  me.id = setInterval(async () => {
    if (track.readyState === 'ended') { if (on === me) end(); return; }   // a recorder of another page does not say when it is done
    const h = e.hear();
    me.n++; me.all.push(h.db); if (me.all.length > 3000) me.all.shift();
    if (h.p <= ZERO) { me.zero++; me.dead++; } else { me.dead = 0; if (me.told === 'dead') { me.told = ''; hide(); } }
    if (quiet) return;
    if (me.dead === 20 && me.told !== 'dead') {   // three seconds of nothing
      me.told = 'dead';
      beep();
      bar('', 'صدات ضبط نمی‌شه!', 'میکروفونِ ' + NAME(me.label) + ' هیچ صدایی نمی‌ده. ضبط رو نگه دار و دوباره بزن که یه میکروفونِ دیگه رو امتحان کنم.', (stop ? [{text: 'نگهش دار', go: 1, run() { hide(); stop(); }}] : []).concat([{text: stop ? 'ولش کن' : 'باشه'}]));
    } else if (me.n === 170 && !me.told && loud(me.all) < SOFT) {   // twenty-five seconds in, and hardly to be heard (he often lets ten or twenty pass before he begins)
      me.told = 'low';
      const L = (await mics()).filter(m => clean(m.label) !== me.label && rank(m) < 3).slice(0, 4);
      if (on === me) bar('low', 'صدات خیلی ضعیف میاد.', 'الان با ' + NAME(me.label) + ' ضبط می‌شه. نزدیک‌تر حرف بزن' + (L.length ? '، یا از ضبطِ بعدی یکی از اینا رو بذار:' : '.'), L.map(m => ({text: clean(m.label) || 'میکروفونِ دیگه', pick: {id: m.id, label: m.label}})).concat([{text: 'ولش کن'}]));
    }
  }, 150);
}
const loud = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? Math.round(s[Math.floor(s.length * .9)]) : null; };   // how loud he is where he talks
function beep() {
  try {
    [0, .28].forEach(t => { const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = 880; g.gain.value = .12; o.connect(g); g.connect(ctx.destination); o.start(ctx.currentTime + t); o.stop(ctx.currentTime + t + .16); });
  } catch (e) {}
}
/* the recording is over: {mic, db, mute: how much of it was nothing but zeros} for the take's own note */
function end() {
  const me = on;
  on = null;
  if (!me) return null;
  clearInterval(me.id);
  if (me.e) me.e.off();
  if (!me.n) return {mic: me.label.slice(0, 60)};
  const mute = me.zero / me.n;
  if (mute > .6 && me.n > 12 && !skip && !gated(me.label)) bar('', 'این ضبط صدا نداره، نفرستش.', 'میکروفونِ ' + NAME(me.label) + ' قطع بوده. دوباره ضبط کن، خودم دنبالِ یه میکروفونِ سالم می‌گردم.', [{text: 'باشه', go: 1}]);
  else if (me.told) hide();
  return {mic: me.label.slice(0, 60), db: loud(me.all), mute: Math.round(mute * 100) / 100};
}
/* a page with a recorder of its own (the podcasts): what it gets from the microphone has been listened to first, and is listened to while it runs. The recorder itself knows nothing of it */
function guard() {
  if (!raw || MD.__heard) return;
  MD.__heard = 1;
  MD.getUserMedia = async c => {
    if (!c || !c.audio || c.video) return raw(c);
    const want = typeof c.audio === 'object' ? c.audio : {}, his = pref();
    const s = await raw(his && !want.deviceId ? {audio: Object.assign({}, want, {deviceId: {ideal: his.id}})} : c);
    const r = await check(s, want).catch(() => ({ok: true}));
    if (!r.ok) { s.getTracks().forEach(t => t.stop()); throw new DOMException('no sound', 'NotReadableError'); }
    watch(s.getAudioTracks()[0]);
    return s;
  };
}
window.MicGuard = {check, name, own, watch, end, pref, hide, guard};
})();
