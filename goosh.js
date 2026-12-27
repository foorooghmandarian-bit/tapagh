'use strict';
(function(root){
const NB = 40, FLO = 80, FHI = 7600;
function fftPlan(N){
const M = N >> 1, cos = new Float64Array(M), sin = new Float64Array(M), rev = new Uint32Array(M), re = new Float64Array(M), im = new Float64Array(M);
let bits = 0; while (1 << bits < M) bits++;
for (let i = 0; i < M; i++){ let r = 0; for (let b = 0; b < bits; b++) if (i >> b & 1) r |= 1 << bits - 1 - b; rev[i] = r; cos[i] = Math.cos(2 * Math.PI * i / N); sin[i] = Math.sin(2 * Math.PI * i / N); }
return (x, pw) => {
for (let i = 0; i < M; i++){ const j = rev[i]; re[i] = x[2 * j]; im[i] = x[2 * j + 1]; }
for (let s = 2; s <= M; s <<= 1){
const h = s >> 1, st = N / s;
for (let k = 0; k < h; k++){ const a = 2 * k * st / 2, wr = cos[a], wi = -sin[a];
for (let i = k; i < M; i += s){ const j = i + h, xr = re[j] * wr - im[j] * wi, xi = re[j] * wi + im[j] * wr; re[j] = re[i] - xr; im[j] = im[i] - xi; re[i] += xr; im[i] += xi; } }
}
for (let k = 0; k <= M; k++){
const a = k % M, b = (M - k) % M, er = (re[a] + re[b]) / 2, ei = (im[a] - im[b]) / 2, or = (im[a] + im[b]) / 2, oi = (re[b] - re[a]) / 2;
const c = k === M ? -1 : cos[k], s = k === M ? 0 : -sin[k], r = er + or * c - oi * s, i = ei + or * s + oi * c; pw[k] = r * r + i * i;
}
};
}
function bank(sr){
const L = Math.round(.025 * sr), H = Math.floor(sr / 100), N = sr > 32000 ? 2048 : sr > 16000 ? 1024 : 512, w = new Float64Array(L); let s2 = 0;
for (let i = 0; i < L; i++){ w[i] = .5 - .5 * Math.cos(2 * Math.PI * i / (L - 1)); s2 += w[i] * w[i]; }
const mel = f => 2595 * Math.log10(1 + f / 700), inv = m => 700 * (Math.pow(10, m / 2595) - 1), p = [], B = [];
for (let i = 0; i < NB + 2; i++) p.push(inv(mel(FLO) + (mel(FHI) - mel(FLO)) * i / (NB + 1)));
for (let b = 0; b < NB; b++){ const k0 = Math.max(0, Math.ceil(p[b] * N / sr)), k1 = Math.min(N / 2, Math.floor(p[b + 2] * N / sr)), v = [];
for (let k = k0; k <= k1; k++){ const f = k * sr / N; v.push(Math.max(0, Math.min((f - p[b]) / (p[b + 1] - p[b]), (p[b + 2] - f) / (p[b + 2] - p[b + 1]))) * 2 / (N * s2)); } B.push({k: k0, v: Float64Array.from(v)}); }
return {L, H, N, w, B, fft: fftPlan(N), x: new Float64Array(N), pw: new Float64Array(N / 2 + 1)};
}
class Grow { constructor(w){ this.w = w; this.a = new Float32Array(w * 4096); this.n = 0; } row(){ if ((this.n + 1) * this.w > this.a.length){ const b = new Float32Array(this.a.length * 2); b.set(this.a); this.a = b; } return this.w * this.n++; } }
function open(buf){
const dv = new DataView(buf), hl = dv.getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl, P = {};
for (const p of h.parts){ const q = new Int8Array(buf, base + p.o, p.r * p.c), s = new Float32Array(buf.slice(base + p.so, base + p.so + 4 * p.r)), W = new Float32Array(p.r * p.c); for (let i = 0; i < p.r; i++) for (let j = 0; j < p.c; j++) W[i * p.c + j] = q[i * p.c + j] * s[i]; P[p.n] = {W, b: new Float32Array(buf.slice(base + p.bo, base + p.bo + 4 * p.r)), r: p.r, c: p.c}; }
return {cfg: h.cfg, m0: h.m0, sd: h.sd, prior: h.prior, P};
}
class Ear {
constructor(model, sr){
this.m = model; const c = model.cfg; this.C = c.c; this.R = 64; this.B = bank(sr); this.sr = sr;
this.F = new Grow(NB); this.X = new Grow(NB); this.E = new Grow(1); this.out = new Grow(c.out); this.tail = new Int16Array(0); this.tmp = new Float32Array(this.C);
this.look = c.looks.reduce((a, b) => a + b, 0); this.mean0(); this.net0(0, 0);
}
mean0(){ this.mu = Float64Array.from(this.m.m0); this.pk = -99; this.k = 60; }
norm(t){
const F = this.F.a, o = t * NB, e = this.E.a[t], mu = this.mu, DEC = .005 * Math.LN10 / 10; this.pk = Math.max(this.pk - DEC, e);
if (e > this.pk - 28 * Math.LN10 / 10 && e > -18.4){ this.k = Math.min(this.k + 1, 400); for (let b = 0; b < NB; b++) mu[b] += (F[o + b] - mu[b]) / this.k; }
}
pcm(d){
const B = this.B; let s = d; if (this.tail.length){ s = new Int16Array(this.tail.length + d.length); s.set(this.tail); s.set(d, this.tail.length); }
let p = 0; const sd = this.m.sd;
for (; p + B.L <= s.length; p += B.H){
const x = B.x; x.fill(0); for (let i = 0; i < B.L; i++) x[i] = s[p + i] / 32768 * B.w[i]; B.fft(x, B.pw);
const o = this.F.row(), F = this.F.a; let sum = 0;
for (let b = 0; b < NB; b++){ const q = B.B[b], v = q.v; let e = 1e-11; for (let k = 0, j = q.k; k < v.length; k++, j++) e += v[k] * B.pw[j]; F[o + b] = Math.log(e); sum += e; }
const eo = this.E.row(); this.E.a[eo] = Math.log(sum); const t = this.F.n - 1; this.norm(t);
const xo = this.X.row(), X = this.X.a; for (let b = 0; b < NB; b++) X[xo + b] = (F[o + b] - this.mu[b]) / sd[b];
}
this.tail = s.slice(p);
}
cut(f){
f = Math.max(0, Math.min(f, this.F.n)); this.F.n = this.X.n = this.E.n = f; this.tail = new Int16Array(0); this.mean0(); for (let t = 0; t < f; t++) this.norm(t);
const v = Math.floor((f - 5) / 3), keep = Math.max(0, Math.min(this.out.n, v - this.look + 1)); this.net0(Math.max(0, keep - 64), keep);
}
net0(v0, keep){ const n = this.m.cfg.n; this.ring = []; for (let i = 0; i <= n; i++) this.ring.push(new Float32Array(this.R * this.C)); this.made = new Int32Array(n + 2).fill(v0); this.v0 = v0; this.out.n = keep; }
run(end){
const m = this.m, {n, looks, k: K} = m.cfg, C = this.C, R = this.R, mk = this.made, c1 = m.P.c1, X = this.X.a, nF = this.X.n, last = end ? Math.ceil(nF / 3) : Math.floor((nF - 5) / 3) + 1;
let steps = 0;
while (mk[0] < last){
const u = mk[0], r = (u % R) * C, q = this.ring[0], W = c1.W, kw = 9;
const v = this.v || (this.v = new Float32Array(NB * kw)); for (let j = 0; j < kw; j++){ const f = 3 * u - 4 + j, o = f * NB; if (f >= 0 && f < nF) for (let b = 0; b < NB; b++) v[b * kw + j] = X[o + b]; else for (let b = 0; b < NB; b++) v[b * kw + j] = 0; }
const N = NB * kw; for (let c = 0; c < C; c++){ let s = c1.b[c]; for (let w = c * N, e = 0; e < N; e += 4, w += 4) s += W[w] * v[e] + W[w + 1] * v[e + 1] + W[w + 2] * v[e + 2] + W[w + 3] * v[e + 3]; q[r + c] = s > 0 ? s : 0; }
mk[0]++; this.chain(end && mk[0] === last); steps++;
}
if (end && !steps) this.chain(true);
}
chain(all){
const m = this.m, {n, looks, k: K, out} = m.cfg, C = this.C, R = this.R, mk = this.made, t = this.tmp;
for (let i = 0; i < n; i++){
const l = looks[i], D = m.P['d' + i].W, Q = m.P['p' + i], W = Q.W, bb = Q.b, a = this.ring[i], z = this.ring[i + 1];
while (mk[i + 1] + l < mk[i] || (all && mk[i + 1] < mk[i])){
const u = mk[i + 1], s0 = u - (K - 1 - l); t.fill(0);
for (let j = 0; j < K; j++){ const s = s0 + j; if (s < this.v0 || s >= mk[i]) continue; const o = (s % R) * C; for (let c = 0; c < C; c++) t[c] += D[c * K + j] * a[o + c]; }
const o = (u % R) * C;
for (let c = 0; c < C; c++){ let s = bb[c], w = c * C, e = 0; for (; e + 3 < C; e += 4, w += 4) s += W[w] * t[e] + W[w + 1] * t[e + 1] + W[w + 2] * t[e + 2] + W[w + 3] * t[e + 3]; for (; e < C; e++, w++) s += W[w] * t[e]; z[o + c] = a[o + c] + (s > 0 ? s : 0); }
mk[i + 1]++;
}
}
const O = m.P.o, z = this.ring[n];
while (mk[n + 1] < mk[n]){
const u = mk[n + 1]++, o = (u % R) * C; if (u < this.out.n) continue;
const p = this.out.row(), A = this.out.a; let mx = -1e9; for (let c = 0; c < out; c++){ let s = O.b[c]; for (let e = 0; e < C; e++) s += O.W[c * C + e] * z[o + e]; A[p + c] = s; if (s > mx) mx = s; }
let sum = 0; for (let c = 0; c < out; c++) sum += Math.exp(A[p + c] - mx); const lg = mx + Math.log(sum); for (let c = 0; c < out; c++) A[p + c] -= lg;
}
}
peek(){
this.run(false); const ring = this.ring, mk = this.made, n = this.out.n; this.ring = ring.map(r => r.slice()); this.made = mk.slice(); this.run(true);
const all = this.out.a.slice(0, this.out.n * this.m.cfg.out), k = this.out.n; this.ring = ring; this.made = mk; this.out.n = n; return {lp: all, n: k};
}
}
root.EarLib = {Ear, open, bank};
})(typeof module !== 'undefined' ? module.exports : self);

'use strict';
(function(root){
const ALPH = 'ابپتجچهخدرزژسشقفکگلمنوی', IDX = {}; for (let i = 0; i < ALPH.length; i++) IDX[ALPH[i]] = i + 1;
const MAP = {'آ':'ا','أ':'ا','إ':'ا','ٱ':'ا','ؤ':'و','ئ':'ی','ء':'','ۀ':'ه','ة':'ه','ي':'ی','ى':'ی','ك':'ک','ث':'س','ص':'س','ذ':'ز','ض':'ز','ظ':'ز','ط':'ت','ح':'ه','غ':'ق','ع':'',
a:'ا',b:'ب',c:'ک',d:'د',e:'',f:'ف',g:'گ',h:'ه',i:'ی',j:'ج',k:'ک',l:'ل',m:'م',n:'ن',o:'و',p:'پ',q:'ک',r:'ر',s:'س',t:'ت',u:'و',v:'و',w:'و',x:'کس',y:'ی',z:'ز'};
const ONES = ['','یک','دو','سه','چهار','پنج','شیش','هفت','هشت','نه','ده','یازده','دوازده','سیزده','چهارده','پونزده','شونزده','هیوده','هیجده','نوزده'],
TENS = ['','','بیست','سی','چهل','پنجاه','شصت','هفتاد','هشتاد','نود'], HUND = ['','صد','دویست','سیصد','چهارصد','پونصد','شیشصد','هفتصد','هشتصد','نهصد'];
function num(n){
if (n === 0) return 'صفر';
if (n >= 1e9) return String(n).split('').map(c => ONES[+c] || 'صفر').join(' ');
const p = [];
if (n >= 1e6){ p.push(num(Math.floor(n / 1e6)) + ' میلیون'); n %= 1e6; }
if (n >= 1000){ const k = Math.floor(n / 1000); p.push((k === 1 ? '' : num(k) + ' ') + 'هزار'); n %= 1000; }
if (n >= 100){ p.push(HUND[Math.floor(n / 100)]); n %= 100; }
if (n >= 20){ p.push(TENS[Math.floor(n / 10)]); n %= 10; }
if (n) p.push(ONES[n]);
return p.join(' و ');
}
function sound(w){
w = String(w).toLowerCase().replace(/[۰-۹]/g, c => c.charCodeAt(0) - 0x6f0).replace(/[٠-٩]/g, c => c.charCodeAt(0) - 0x660)
.replace(/(\d)[,٬](?=\d{3})/g, '$1').replace(/\d+/g, m => num(+m)).replace(/[%٪]/g, 'درصد')
.replace(/اً|ًا/g, 'ان').replace(/[\u064b-\u0652\u0670\u0640\u200c\u200d]/g, '');
let o = ''; for (const c of w) o += c in MAP ? MAP[c] : c;
o = o.replace(/خوا/g, 'خا'); let r = ''; for (const c of o) if (c in IDX) r += c;
return r;
}
function build(words){
const n = words.length, first = new Int32Array(n + 1), L = [], len = new Int32Array(n), sent = new Uint8Array(n + 1), skip = new Float32Array(n);
for (let i = 0; i < n; i++){
first[i] = L.length; const s = sound(words[i].w); len[i] = s.length; for (const c of s) L.push(IDX[c]);
sent[i] = i === 0 || words[i].start ? 2 : words[i - 1].stop || 0; skip[i] = words[i].free ? .35 : -1;
}
first[n] = L.length;
return {n, first, letters: Int8Array.from(L), len, sent, skip};
}
const K = ALPH.length + 1, INF = -1e9;
const DEF = {beam: 80, kappa: .6, floor: 9, out: 1.9, skip: 2.2, skipL: .7, again: 20, againC: 26, word: 14, wordD: .6, loud: 8, ahead: 16, aheadC: 20, aword: 9, awordD: .7, back: 45, fore: 45, any: 0};
function decode(G, lp, a, b, opt){
opt = Object.assign({}, DEF, opt || {});
const n = G.n, F = G.first, LT = G.letters, NL = LT.length, beam = opt.beam, floor = opt.floor;
const pr = new Float32Array(K), ev = new Float32Array(K); if (opt.prior) for (let c = 0; c < K; c++) pr[c] = opt.kappa * opt.prior[c];
const L = new Float32Array(NL).fill(INF), B = new Float32Array(NL).fill(INF), rL = new Int32Array(NL).fill(-1), rB = new Int32Array(NL).fill(-1), W = new Float32Array(n + 1).fill(INF), rW = new Int32Array(n + 1).fill(-1), on = new Uint8Array(n + 1);
let cap = 1 << 15, cw = new Int32Array(cap), ct = new Int32Array(cap), cp = new Int32Array(cap), cs = new Float32Array(cap), cn = 0;
const rec = (w, t, p, v) => { if (cn === cap){ const g = q => { const z = new q.constructor(cap * 2); z.set(q); return z; }; cw = g(cw); ct = g(ct); cp = g(cp); cs = g(cs); cap *= 2; } cw[cn] = w; ct[cn] = t; cp[cn] = p; cs[cn] = v; return cn++; };
const ST = []; for (let i = 0; i < n; i++) if (G.sent[i]) ST.push(i);
if (opt.starts) for (const [w, c] of opt.starts) W[w] = Math.max(W[w], -c); else W[opt.at || 0] = 0;
let lo = n, hi = 0; for (let i = 0; i <= n; i++) if (W[i] > INF / 2){ if (i < lo) lo = i; if (i > hi) hi = i; }
let best = 0, quiet = 9, mi = 0; const marks = (opt.marks || []).slice().sort((x, y) => x.t - y.t); while (mi < marks.length && marks[mi].t < a) mi++;
for (let t = a; t < b; t++){
const o = t * K; let m = -1e9; for (let c = 0; c < K; c++){ const v = lp[o + c] - pr[c]; ev[c] = v; if (v > m) m = v; }
for (let c = 0; c < K; c++){ const v = ev[c] - m; ev[c] = v < -floor ? -floor : v; }
const bl = ev[0], pb = Math.exp(lp[o]), gx = -opt.out * (1 - pb); quiet = pb > .8 ? quiet + 1 : 0;
let mx = INF, mr = -1, mw = 0; for (let i = lo; i <= hi; i++) if (W[i] > mx){ mx = W[i]; mr = rW[i]; mw = i; }
while (mi < marks.length && marks[mi].t <= t){ const w = marks[mi++].w; if (best > W[w]){ W[w] = best; rW[w] = mr; if (w < lo) lo = w; if (w > hi) hi = w; } }
if (mx > best - 30){
const extra = quiet >= 4 ? 0 : opt.loud;
for (let q = 0; q < ST.length; q++){ const i = ST[q], d = mw - i; let c = opt.any; if (d >= 0 && d < opt.back) c = G.sent[i] === 2 ? opt.again : opt.againC; else if (d < 0 && d > -opt.fore) c = G.sent[i] === 2 ? opt.ahead : opt.aheadC; if (!c) continue;
const s = mx - extra - c; if (s > W[i]){ W[i] = s; rW[i] = mr; if (i < lo) lo = i; if (i > hi) hi = i; } }
for (let d = 1; d <= 10 && mw + d < n; d++){ const i = mw + d, s = mx - extra - opt.aword - opt.awordD * d; if (s > W[i]){ W[i] = s; rW[i] = mr; if (i > hi) hi = i; } }
for (let d = 1; d <= 8 && mw - d >= 0; d++){ const i = mw - d, s = mx - extra - opt.word - opt.wordD * d; if (s > W[i]){ W[i] = s; rW[i] = mr; if (i < lo) lo = i; } }
}
for (let i = lo; i <= hi && i < n; i++) if (W[i] > best - beam){ const s = W[i] - (G.skip[i] >= 0 ? G.skip[i] : opt.skip + opt.skipL * G.len[i]); if (s > W[i + 1]){ W[i + 1] = s; rW[i + 1] = rW[i]; if (i + 1 > hi && s > best - beam) hi = i + 1; } }
let nb = INF, l2 = n, h2 = 0; const thr = best - beam;
for (let i = Math.min(n, hi + 1); i >= lo; i--){
if (!on[i] && W[i] < thr){ W[i] = INF; continue; }
let wb = INF;
if (i < n){ const f = F[i], z = F[i + 1];
for (let k = z - 1; k >= f; k--){
const c = LT[k]; let v = L[k], r = rL[k], nw = 0;
if (k > f){ if (B[k - 1] > v){ v = B[k - 1]; r = rB[k - 1]; } if (LT[k - 1] !== c && L[k - 1] > v){ v = L[k - 1]; r = rL[k - 1]; } }
else if (W[i] > v){ v = W[i]; r = rW[i]; nw = 1; }
let q = B[k], qr = rB[k]; if (L[k] > q){ q = L[k]; qr = rL[k]; }
if (k < z - 1 && q > thr){ B[k] = q + bl; rB[k] = qr; if (B[k] > wb) wb = B[k]; } else B[k] = INF;
if (v > thr){ L[k] = v + ev[c]; rL[k] = nw ? rec(i, t, r, v) : r; if (L[k] > wb) wb = L[k]; } else L[k] = INF;
}
on[i] = wb > INF / 2 ? 1 : 0;
if (z > f){ const v = L[z - 1]; if (v > W[i + 1]){ W[i + 1] = v; rW[i + 1] = rec(-1 - i, t, rL[z - 1], v); if (i + 1 > h2) h2 = i + 1; } }
}
let w = W[i]; if (w > thr){ if (i < n && F[i + 1] === F[i] && w > W[i + 1]){ W[i + 1] = w; rW[i + 1] = rW[i]; } w += gx; if (w > wb) wb = w; } else w = INF; W[i] = w;
if (wb > nb) nb = wb;
if (wb > INF / 2){ if (i < l2) l2 = i; if (i > h2) h2 = i; }
}
best = nb; lo = l2; hi = h2;
}
let bv = INF, br = -1, part = 0, bi = 0;
for (let i = 0; i <= n; i++){
if (W[i] > bv){ bv = W[i]; br = rW[i]; part = 0; bi = i; }
if (i < n && on[i]) for (let k = F[i]; k < F[i + 1]; k++){ const v = Math.max(L[k], B[k]); if (v > bv){ bv = v; br = L[k] >= B[k] ? rL[k] : rB[k]; part = (k - F[i] + 1) / (F[i + 1] - F[i]); bi = i; } }
}
let other = INF; for (let i = 0; i <= n; i++) if (Math.abs(i - bi) > 2 && W[i] > other) other = W[i];
const path = []; let end = b; for (let r = br; r >= 0; r = cp[r]){ if (cw[r] < 0) end = ct[r]; else { path.push({w: cw[r], a: ct[r], b: end, s: cs[r]}); end = ct[r]; } } path.reverse();
return {pos: part >= .999 ? bi + 1 : bi, part: part >= .999 ? 0 : part, path, score: bv, lead: bv - other, recs: cn};
}
const LONG = 1100, KEEP = 500;
class Place {
constructor(words, prior, seen){ this.G = build(words); this.n = this.G.n; this.prior = prior; this.begin(seen); this.fresh(); }
fresh(){ this.base = {t: 0, w: -1, path: []}; }
begin(seen){ const G = this.G, s = this.starts = []; let top = 0; while (top < this.n && G.skip[top] >= 0) top++; for (let i = 0; i < this.n; i++) if (G.sent[i] === 2) s.push([i, i === 0 || i === top ? 0 : seen && seen.includes(i) ? 3 : 16]); }
cut(step){ let k = this.base.path.length; if (step >= this.base.t + 40) return; const P = this.base.path; while (k > 0 && P[k - 1].a > step - 40) k--; if (k > 0) this.base = {t: P[k - 1].a, w: P[k - 1].w, path: P.slice(0, k - 1)}; else this.fresh(); }
judge(lp, to, r, span){
const p = r.path; let k = p.length; while (k > 0 && p[k - 1].a >= to - span) k--; const f = p[k]; if (!f || p.length - k < 2){ r.near = 9; r.fit = 0; r.words = p.length - k; return; }
r.near = (f.s - r.score) / Math.max(1, to - f.a); r.words = p.length - k; let hit = 0, all = 0; for (let t = f.a; t < to; t++) all += 1 - Math.exp(lp[t * K]); for (let i = k; i < p.length; i++) hit += this.G.len[p[i].w]; r.fit = all > 0 ? hit / all : 0;
}
look(lp, to, marks, keep){
const b = this.base, o = {prior: this.prior, marks: (marks || []).filter(m => m.t > b.t && m.t < to && m.w >= 0 && m.w <= this.n)}; if (b.w >= 0) o.at = b.w; else o.starts = this.starts;
let r = decode(this.G, lp, b.t, to, o); this.judge(lp, to, r, 270);
r.good = r.words >= (to < 300 ? 3 : 5) && r.near < .6 && r.fit > .29;
if ((r.near > .36 || r.fit < .5) && to - b.t > 300){
const c = Math.max(b.t, to - 400), here = b.w < 0 ? 0 : b.w, st = this.starts.map(x => [x[0], Math.min(15, x[0] >= here ? .03 * (x[0] - here) : 4 + .05 * (here - x[0]))]);
const q = decode(this.G, lp, c, to, {prior: this.prior, starts: st, any: 30, beam: 100}); this.judge(lp, to, q, 270);
if (q.words >= 9 && q.near < .36 && q.fit > .6 && q.near < r.near - .08){
let k = q.path.length - q.words; const f = q.path[k]; q.path = r.path.filter(p => p.a < f.a).concat(q.path.slice(k)); r = q; r.good = true; r.wide = true;
if (keep !== false && f.a > b.t) this.base = {t: f.a, w: f.w, path: b.path.concat(r.path.filter(p => p.a < f.a))};
}
}
r.all = b.path.concat(r.path);
if (keep !== false && !r.wide && to - b.t >= LONG){ let k = -1; const p = r.path; for (let i = 8; i < p.length; i++) if (p[i].a <= to - KEEP && p[i].a > b.t && (p[i - 8].s - p[i].s) / Math.max(1, p[i].a - p[i - 8].a) < .42) k = i; if (k > 0) this.base = {t: p[k].a, w: p[k].w, path: b.path.concat(p.slice(0, k))}; }
return r;
}
}
root.Follow = {sound, build, decode, Place, K, ALPH, DEF};
})(typeof module !== 'undefined' ? module.exports : self);

'use strict';
(() => {
const {Ear, open} = self.EarLib, {Place} = self.Follow;
let model = null, ear = null, P = null, looked = 0;
function where(m){
if (!ear || !P || !P.n){ postMessage({t: 'where', id: m.id}); return; }
const {lp, n: to} = ear.peek(), r = P.look(lp, to, m.marks), a = new Float32Array(P.n).fill(-1), z = new Float32Array(P.n).fill(-1);
for (const p of r.all){ a[p.w] = p.a * .03; z[p.w] = p.b * .03; }
postMessage({t: 'where', id: m.id, pos: r.pos, part: r.part, a, z, good: r.good, fit: r.fit, cost: r.cost, lead: r.lead}, [a.buffer, z.buffer]);
}
onmessage = e => {
const m = e.data;
if (m.t === 'open') fetch(m.url).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => { model = open(b); postMessage({t: 'ready'}); }).catch(() => postMessage({t: 'no'}));
else if (m.t === 'text'){ P = new Place(m.words, model.prior, m.seen); looked = 0; }
else if (m.t === 'seen'){ if (P) P.begin(m.seen); }
else if (m.t === 'rate'){ ear = new Ear(model, m.sr); looked = 0; if (P) P.fresh(); }
else if (m.t === 'cut'){ if (!ear) return; ear.cut(m.f); if (P) P.cut(Math.floor(m.f / 3)); looked = Math.min(looked, ear.out.n); }
else if (m.t === 'pcm'){ postMessage({t: 'ate'}); if (!ear) return; ear.pcm(m.d); ear.run(false); if (P && P.n && ear.out.n - P.base.t > 1300 && ear.out.n - looked > 200){ looked = ear.out.n; P.look(ear.out.a, ear.out.n, m.marks); } }
else if (m.t === 'where') where(m);
};
})();
