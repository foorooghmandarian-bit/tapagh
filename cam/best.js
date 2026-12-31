/* The camera always at its largest. His words, 31 Dec 2026, 00:46: «Man hes mikonm doorbinet ro akhrin hadesh dare film nemigire» and 00:54: «Hmishe ro akhrin hade khodesh bashe».
   What his takes showed until then: the computer's camera gave 4K, but it was drawn small into a canvas of this page (1920x1080) and only 12 to 20 pictures a second were left of its 30;
   a phone was asked for full HD only, and came down to 11 to 20 pictures a second.
   Now: the largest picture the camera has, recorded with every pixel that is inside the frame, past the page itself (no canvas, no waiting for the page), and with the pictures a second counted in a
   real short recording before the take. What a device can do is only known by trying it: findBest() (cam/index.html) goes from the largest size down and keeps the first one that really comes out smooth; that is
   remembered on the device, looked at again every time the camera opens and counted once more in every finished take.
     CamBest.list(track)                    the sizes worth trying, largest first
     CamBest.way(stream, geo, canvas)       a stream for the recorder: {stream, kind, w, h, stop()}. raw = the camera itself; crop = a cut-out of it without a copy; canvas = the old way, when nothing else goes
     CamBest.bits(w, h)                     how many bits a second that size gets
     CamBest.trial(stream, mime, bits, ms)  records a moment and counts: {fps, w, h}
     CamBest.count(blob)                    the same for a finished take: {n, secs, fps, w, h}
     CamBest.steady(track, video, base)     in a dim room a phone's camera waits longer for every picture; this holds it at 30 a second with more sensitivity, as its own camera app does
   Only «mp4» is counted (what his phone and his computer write); of anything else fps stays null and nothing is concluded from it. */
(() => {
'use strict';
if (window.CamBest) return;
const sleep = ms => new Promise(r => setTimeout(r, ms));
const SMOOTH = 25;                    // from here on it looks smooth; below that a smaller picture is tried
const KEY = 'tapagh.cam.best';
const read = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' ? o : {}; } catch (e) { return {}; } };
const keep = o => { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} };

/* ---------- counting the pictures of an mp4 ---------- */
const name4 = (d, p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));
function boxes(d, a, b, f) {          // f(type, from, to) for every box between a and b
  while (a + 8 <= b) {
    let n = d.getUint32(a), h = 8; const t = name4(d, a + 4);
    if (n === 1) { n = d.getUint32(a + 8) * 4294967296 + d.getUint32(a + 12); h = 16; } else if (n === 0) n = b - a;
    if (n < h) return;
    f(t, a + h, Math.min(b, a + n));
    a += n;
  }
}
function head(buf) {                  // moov: which track is the picture, its clock and its size
  const d = new DataView(buf); let o = null;
  boxes(d, 0, d.byteLength, (t, a, b) => { if (t === 'moov') boxes(d, a, b, (t2, a2, b2) => {
    if (t2 !== 'trak') return;
    const k = {id: 0, scale: 0, w: 0, h: 0, video: false, turned: false, dur: 0, stts: 0};
    const walk = (a3, b3) => boxes(d, a3, b3, (t4, a4, b4) => {
      if (t4 === 'mdia' || t4 === 'minf' || t4 === 'stbl') walk(a4, b4);
      else if (t4 === 'tkhd') { const v = d.getUint8(a4), p = a4 + (v ? 20 : 12); k.id = d.getUint32(p); const m = a4 + (v ? 52 : 40); k.turned = d.getInt32(m) === 0 && d.getInt32(m + 4) !== 0; }
      else if (t4 === 'mdhd') { const v = d.getUint8(a4); k.scale = d.getUint32(a4 + (v ? 20 : 12)); }
      else if (t4 === 'hdlr') k.video = name4(d, a4 + 8) === 'vide';
      else if (t4 === 'stsd' && b4 - a4 > 44) { k.w = d.getUint16(a4 + 8 + 32); k.h = d.getUint16(a4 + 8 + 34); }
      else if (t4 === 'stts') { const n = d.getUint32(a4 + 4); for (let i = 0; i < n && a4 + 16 + i * 8 <= b4; i++) { k.stts += d.getUint32(a4 + 8 + i * 8); k.dur += d.getUint32(a4 + 8 + i * 8) * d.getUint32(a4 + 12 + i * 8); } }
    });
    walk(a2, b2);
    if (k.video) o = k;
  }); });
  return o;
}
function piece(buf, k, T) {           // moof: the moments of its pictures, in seconds, into T
  const d = new DataView(buf);
  boxes(d, 0, d.byteLength, (t, a, b) => { if (t === 'moof') boxes(d, a, b, (t2, a2, b2) => {
    if (t2 !== 'traf') return;
    let id = 0, base = null, each = 0;
    boxes(d, a2, b2, (t3, a3, b3) => {
      if (t3 === 'tfhd') { const f = d.getUint32(a3) & 0xffffff; id = d.getUint32(a3 + 4); let p = a3 + 8; if (f & 1) p += 8; if (f & 2) p += 4; if (f & 8) each = d.getUint32(p); }
      else if (t3 === 'tfdt') base = d.getUint8(a3) ? d.getUint32(a3 + 4) * 4294967296 + d.getUint32(a3 + 8) : d.getUint32(a3 + 4);
      else if (t3 === 'trun' && id === k.id) {
        const f = d.getUint32(a3) & 0xffffff, n = d.getUint32(a3 + 4); let p = a3 + 8, at = base == null ? (T.length ? T.end : 0) : base;
        if (f & 1) p += 4; if (f & 4) p += 4;
        for (let i = 0; i < n && p <= b3; i++) { let u = each; if (f & 0x100) { u = d.getUint32(p); p += 4; } if (f & 0x200) p += 4; if (f & 0x400) p += 4; if (f & 0x800) p += 4; T.push(at / k.scale); at += u; }
        T.end = at; base = at;
      }
    });
  }); });
}
async function count(blob, from) {
  try {
    if (!blob || !/mp4/.test(blob.type || '')) return null;
    let p = 0, k = null; const T = [];
    for (let i = 0; p + 8 <= blob.size && i < 200000; i++) {
      const d = new DataView(await blob.slice(p, Math.min(blob.size, p + 16)).arrayBuffer());
      let n = d.getUint32(0); const t = name4(d, 4);
      if (n === 1 && d.byteLength >= 16) n = d.getUint32(8) * 4294967296 + d.getUint32(12); else if (n === 0) n = blob.size - p;
      if (n < 8) break;
      if (t === 'moov') k = head(await blob.slice(p, p + n).arrayBuffer());
      else if (t === 'moof' && k) piece(await blob.slice(p, p + n).arrayBuffer(), k, T);
      p += n;
    }
    if (!k || !k.scale) return null;
    const size = k.turned ? {w: k.h, h: k.w} : {w: k.w, h: k.h};
    if (!T.length) return k.stts > 1 ? Object.assign({n: k.stts, secs: k.dur / k.scale, fps: k.stts / (k.dur / k.scale)}, size) : null;
    T.sort((a, b) => a - b);
    const L = from ? T.filter(t => t >= T[0] + from) : T;
    const secs = L.length > 1 ? L[L.length - 1] - L[0] : 0;
    return Object.assign({n: T.length, secs, fps: secs > 0 ? (L.length - 1) / secs : 0}, size);
  } catch (e) { return null; }
}

/* ---------- the ways to the recorder ---------- */
const bits = (w, h) => Math.round(16e6 * Math.pow(Math.max(.4, w * h / (1920 * 1080)), .62) / 1e5) * 1e5;      // full HD 16, 1440p 23, 4K 38 Mbit/s
const even = n => Math.max(2, Math.floor(n / 2) * 2), down = n => Math.max(0, Math.floor(n / 2) * 2);
// runs in a worker: every picture of the camera is passed on as the part of it that he sees in the frame, without being copied. Should the picture change its size in the middle of a take
// (the phone is turned), it is drawn into the size the take began with, because a file can only have one
const CUT = `onmessage = async e => {
  const {r, w, g} = e.data, gen = w || null; let first = 0, cv = null, cx = null, n = 0;
  const T = new TransformStream({transform(f, c) {
    try {
      const W = f.codedWidth ? f.visibleRect.width : f.displayWidth, H = f.codedWidth ? f.visibleRect.height : f.displayHeight;
      if (!first) first = W * 100003 + H;
      let o;
      if (first === W * 100003 + H && W >= g.x + g.w && H >= g.y + g.h) {
        o = g.w === W && g.h === H ? null : new VideoFrame(f, {visibleRect: {x: f.visibleRect.x + g.x, y: f.visibleRect.y + g.y, width: g.w, height: g.h}, displayWidth: g.w, displayHeight: g.h, timestamp: f.timestamp});
        if (!o) { c.enqueue(f); if (++n % 15 === 1) postMessage({n}); return; }
      } else {
        if (!cv) { cv = new OffscreenCanvas(g.w, g.h); cx = cv.getContext('2d', {alpha: false}); }
        const s = Math.max(g.w / f.displayWidth, g.h / f.displayHeight), dw = f.displayWidth * s, dh = f.displayHeight * s;
        cx.drawImage(f, (g.w - dw) / 2, (g.h - dh) / 2, dw, dh);
        o = new VideoFrame(cv, {timestamp: f.timestamp});
      }
      f.close(); c.enqueue(o); if (++n % 15 === 1) postMessage({n});
    } catch (x) { try { f.close(); } catch (y) {} postMessage({bad: String(x && x.message || x)}); }
  }});
  try { await r.pipeThrough(T).pipeTo(gen); } catch (x) {}
  postMessage({end: n});
};`;
let cutUrl = '';
const canCut = () => typeof MediaStreamTrackProcessor === 'function' && typeof MediaStreamTrackGenerator === 'function' && typeof VideoFrame === 'function' && typeof Worker === 'function';
// geo: {vw, vh} the camera's picture, {x, y, w, h} the part of it inside the frame, rot; canvas() gives the old way's track
function way(stream, geo, kinds, canvas) {
  const vt = stream.getVideoTracks()[0], sound = stream.getAudioTracks();
  const g = {x: down(geo.x), y: down(geo.y), w: even(geo.w), h: even(geo.h)};
  const whole = !geo.rot && geo.vw - g.w < 4 && geo.vh - g.h < 4;
  if (whole) { g.x = 0; g.y = 0; g.w = even(geo.vw); g.h = even(geo.vh); }
  for (const kind of kinds) {
    if (kind === 'raw' && whole) return {kind, w: g.w, h: g.h, stream: new MediaStream([vt].concat(sound)), stop() {}};
    if (kind === 'crop' && !geo.rot && canCut()) {
      try {
        if (!cutUrl) cutUrl = URL.createObjectURL(new Blob([CUT], {type: 'text/javascript'}));
        const mine = vt.clone(), p = new MediaStreamTrackProcessor({track: mine, maxBufferSize: 4}), gen = new MediaStreamTrackGenerator({kind: 'video'}), wk = new Worker(cutUrl);
        const o = {kind, w: g.w, h: g.h, stream: new MediaStream([gen].concat(sound)), bad: '', last: performance.now(), stop() { try { mine.stop(); } catch (e) {} try { gen.stop(); } catch (e) {} setTimeout(() => { try { wk.terminate(); } catch (e) {} }, 400); }};
        wk.onmessage = e => { if (e.data && e.data.bad) o.bad = e.data.bad; else o.last = performance.now(); };
        wk.onerror = e => { o.bad = 'worker'; };
        wk.postMessage({r: p.readable, w: gen.writable, g}, [p.readable, gen.writable]);
        return o;
      } catch (e) {}
    }
    if (kind === 'canvas') { const c = canvas(); if (c) return {kind, w: c.w, h: c.h, stream: new MediaStream([c.track].concat(sound)), stop() {}}; }
  }
  return null;
}
// a moment of real recording, the way the take itself will go. The first third of a second does not count: the encoder is only waking up then
async function trial(stream, mime, bps, ms) {
  let rec;
  try { rec = new MediaRecorder(stream, Object.assign(mime ? {mimeType: mime} : {}, {videoBitsPerSecond: bps, audioBitsPerSecond: 160000})); } catch (e) { return {fps: 0, err: 'no recorder'}; }
  const L = []; let err = '';
  const done = new Promise(r => { rec.onstop = r; rec.onerror = e => { err = String(e && e.error && e.error.name || 'error'); }; });
  rec.ondataavailable = e => { if (e.data && e.data.size) L.push(e.data); };
  try { rec.start(); } catch (e) { return {fps: 0, err: 'no start'}; }
  await sleep(ms);
  try { if (rec.state !== 'inactive') rec.stop(); } catch (e) {}
  await Promise.race([done, sleep(2500)]);
  const type = rec.mimeType || mime || '', c = await count(new Blob(L, {type}), .35);
  if (!c) return {fps: /mp4/.test(type) ? 0 : null, err: err || (/mp4/.test(type) ? 'nothing in it' : 'not counted')};
  return Object.assign(c, {err});
}

/* ---------- the sizes, and what is known of this camera ---------- */
function list(track) {
  let mw = 3840, mh = 2160;
  try { const c = track.getCapabilities(); if (c.width && c.height && c.width.max && c.height.max) { mw = Math.max(c.width.max, c.height.max); mh = Math.min(c.width.max, c.height.max); if (c.width.max === c.height.max) mh = c.height.max; } } catch (e) {}
  const w = Math.min(3840, mw, Math.floor(mh * 16 / 9)), top = [even(w), even(Math.min(mh, Math.round(w * 9 / 16)))];
  return [top].concat([[2560, 1440], [1920, 1080]].filter(s => s[0] < top[0] * .92));
}
const idOf = (track, fit) => String((track && track.label) || 'camera').slice(0, 60) + '|' + fit;
function known(track, fit) { const v = read()[idOf(track, fit)]; return v && v.w > 0 && v.h > 0 ? v : null; }
function learn(track, fit, v) { const o = read(), k = idOf(track, fit); if (v) o[k] = Object.assign({at: Date.now()}, v); else delete o[k]; const ks = Object.keys(o).sort((a, b) => (o[b].at || 0) - (o[a].at || 0)); for (const x of ks.slice(12)) delete o[x]; keep(o); }

/* ---------- a dim room ---------- */
function luma(video) {
  try { const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d', {willReadFrequently: true}); x.drawImage(video, 0, 0, 32, 32); const d = x.getImageData(0, 0, 32, 32).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11; return s / 1024; } catch (e) { return -1; }
}
async function steady(track, video, base) {
  try {
    const c = track.getCapabilities ? track.getCapabilities() : {};
    if (!c.exposureMode || c.exposureMode.indexOf('manual') < 0 || !c.exposureTime || !c.iso) return false;
    if (window.ImageCapture) try { await Promise.race([new ImageCapture(track).getPhotoCapabilities(), sleep(1200)]); } catch (e) {}
    const s = track.getSettings(), long = 300;                          // in tenths of a millisecond: 30 ms, three beats of a lamp here, so nothing flickers
    if (!(s.exposureTime > long * 1.15) || !(s.iso > 0) || c.exposureTime.min > long) return false;
    const step = c.iso.step || 1, iso = Math.min(c.iso.max, Math.max(c.iso.min || 1, Math.round(s.iso * s.exposureTime / long / step) * step)), was = luma(video);
    await track.applyConstraints(Object.assign({}, base, {advanced: [{exposureMode: 'manual', exposureTime: long, iso}]}));
    await sleep(800);
    const now = luma(video);
    if (was > 0 && now < was * .72) { await loose(track, base); return false; }     // too dark that way: as it was
    return true;
  } catch (e) { try { await loose(track, base); } catch (x) {} return false; }
}
const loose = (track, base) => track.applyConstraints(Object.assign({}, base, {advanced: [{exposureMode: 'continuous'}]}));

window.CamBest = {SMOOTH, list, way, bits, trial, count, known, learn, steady, loose, canCut, luma};
})();
