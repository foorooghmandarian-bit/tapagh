/* «عمودی / افقی»: a switch under every record button of the site. His words, 25 Dec 2026: «To site ejaze bde age khstm video ro ofoghi anodisho switch konm zire dokmeye zabt kon in ghaneliato bzr».
   One choice for the whole site, kept on this device until he changes it. The camera page (cam/) reads it when it opens the camera: «افقی» is 16:9, 1920x1080, out of the middle of the camera's picture;
   such a take says shape: 'h' in its JSON and is edited horizontal (kit foorooghmand-camera-edit, «Horizontal takes»).
   «چرخش», beside it on a computer (17:36: «On charkhesh o bzr to khdoe site ezafe kon onja baghale zabt»): his camera can be set up on its side, then its whole 4K picture fits into the upright video. The page turns the picture
   by 90° (one press more: the other way round, one more: off). A phone knows by itself how it is held, so the button is not there. */
(() => {
'use strict';
// a podcast episode (cam/?pod) goes to YouTube: horizontal until he picks the other one, and what he picks there is not the choice of his reels (31 Dec 2026)
const POD = /[?&]pod\b/.test(location.search);
const KEY = POD ? 'tapagh.cam.shape.pod' : 'tapagh.cam.shape';
let mem = POD ? 'h' : 'v';
const TURN = 'tapagh.cam.rot';
let memT = 0;
const rot = () => { try { const v = Number(localStorage.getItem(TURN)); return v === 90 || v === 270 ? v : 0; } catch (e) { return memT; } };
const fa = n => String(n).replace(/[0-9]/g, d => '۰۱۲۳۴۵۶۷۸۹'[d]);
const get = () => { try { const v = localStorage.getItem(KEY); return v === 'h' || (POD && v !== 'v') ? 'h' : 'v'; } catch (e) { return mem; } };
const WORD = {v: 'عمودی', h: 'افقی'};
const BOX = {v: 'x="6.25" y="2" width="7.5" height="16"', h: 'x="2" y="6.25" width="16" height="7.5"'};
const CSS = `
.shw{flex:none;display:inline-flex;flex-direction:column;align-items:stretch;gap:9px}
.shw>button{justify-content:center}
.head .shw{margin-top:-8px}
.free .shw{gap:20px}
.head .shw .btn.go{margin-top:0}
.shp{display:flex;box-sizing:border-box;padding:3px;border:1.5px solid color-mix(in srgb,currentColor 55%,transparent);border-radius:99px}
.shp button{flex:1 1 0;min-width:0;min-height:38px;margin:0;padding:0 11px;border:0;border-radius:99px;background:none;color:inherit;font:800 13.5px/1.5 Vazirmatn,Tahoma,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;cursor:pointer;touch-action:manipulation;-webkit-appearance:none;appearance:none}
.shp svg{flex:none;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9}
.shp button[aria-pressed=true]{background:var(--shp-k,var(--k,#fff));color:var(--shp-c,var(--c,#0d0f13))}
.shp button[aria-pressed=true] svg{fill:currentColor}
.shp button:focus-visible,.trn:focus-visible{outline:3px solid currentColor;outline-offset:2px}
.shr{display:inline-flex;align-items:stretch;gap:8px}
.shr .shp{flex:1 1 auto}
.shr .trn{flex:none;box-sizing:border-box;width:auto;height:auto;min-height:47px;margin:0;padding:0 14px;border:1.5px solid color-mix(in srgb,currentColor 55%,transparent);border-radius:99px;background:none;color:inherit;font:800 13.5px/1.5 Vazirmatn,Tahoma,sans-serif;display:inline-flex;align-items:center;justify-content:center;gap:6px;white-space:nowrap;cursor:pointer;-webkit-appearance:none;appearance:none}
.shr .trn svg{flex:none;width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
.shr .trn[aria-pressed=true]{background:var(--shp-k,var(--k,#fff));color:var(--shp-c,var(--c,#0d0f13));border-color:transparent}`;
const styled = () => { if (!document.getElementById('shpCss')) { const s = document.createElement('style'); s.id = 'shpCss'; s.textContent = CSS; document.head.append(s); } };
const paint = g => { const v = get(); g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.shape === v))); };
const paintT = b => { const v = rot(); b.setAttribute('aria-pressed', String(!!v)); b.lastChild.data = v ? 'چرخش ' + fa(v) + '°' : 'چرخش'; };
const all = () => { document.querySelectorAll('.shp').forEach(paint); document.querySelectorAll('.trn').forEach(paintT); };
function make() {
  styled();
  const g = document.createElement('span');
  g.className = 'shp'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'شکلِ ویدیو');
  for (const k of ['v', 'h']) {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.shape = k;
    b.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><rect ' + BOX[k] + ' rx="2"/></svg>';
    b.append(WORD[k]); g.append(b);
  }
  paint(g);
  if (hand()) return g;
  const t = document.createElement('button');
  t.type = 'button'; t.className = 'trn'; t.setAttribute('aria-label', 'چرخوندنِ تصویرِ دوربین، برای وقتی که دوربین به پهلوئه');
  t.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M16.4 10.4A6.4 6.4 0 1 1 14.3 5.3"/><path d="M14.7 1.9v3.7H11"/></svg>';
  t.append('چرخش'); paintT(t);
  const row = document.createElement('span');
  row.className = 'shr'; row.append(g, t);
  return row;
}
/* the record button and the switch under it, as one piece in the button's place */
function under(btn) {
  if (!btn || btn.dataset.shp) return;
  btn.dataset.shp = '1';
  const w = document.createElement('span');
  w.className = 'shw';
  if (btn.parentNode) btn.replaceWith(w);
  w.append(btn, make());
  return w;
}
const T = window.TakeShape = {
  get, make, under, rot,
  busy: () => document.body.classList.contains('recording'),   // a page puts its own answer here
  say: () => {},
  /* «افقی», and the phone still stands upright: a horizontal picture needs it on its side */
  turn: () => get() === 'h' && hand() && standing(),
  /* fn is called once as soon as the phone lies on its side; what comes back stops the waiting */
  whenTurned(fn) { let id = setInterval(() => { if (!standing()) { off(); fn(); } }, 250); const off = () => { clearInterval(id); id = 0; }; return off; },
  /* «چرخش»: 0 -> 90 -> 270 -> 0 degrees, kept on this device like the shape */
  spin() {
    if (T.busy()) { T.say('وسطِ ضبط نمی‌شه چرخوندش. این یکی که تموم شد، بزنش.'); return; }
    const v = rot() === 0 ? 90 : rot() === 90 ? 270 : 0;
    memT = v;
    try { localStorage.setItem(TURN, String(v)); } catch (e) {}
    all();
    dispatchEvent(new Event('taketurn'));
    T.say(v ? 'تصویرِ دوربین ' + fa(v) + ' درجه می‌چرخه. این مالِ وقتیه که دوربین رو به پهلو گذاشتی. اگه برعکس وایستاد، یه بارِ دیگه بزن.' : 'چرخش خاموش شد.');
  },
  set(v) {
    v = v === 'h' ? 'h' : 'v';
    if (v === get()) return;
    mem = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    all();
    dispatchEvent(new Event('takeshape'));
  }
};
const hand = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
// how the phone is held; a page in a frame cannot tell from its own size
const standing = () => { const o = screen.orientation && screen.orientation.type; return o ? o.indexOf('portrait') === 0 : screen.height > screen.width; };
document.addEventListener('click', e => {
  if (e.target.closest && e.target.closest('.trn')) { T.spin(); return; }
  const b = e.target.closest ? e.target.closest('.shp button') : null;
  if (!b || b.dataset.shape === get()) return;
  if (T.busy()) { T.say('وسطِ ضبط نمی‌شه عوضش کرد. این یکی که تموم شد، بزنش.'); return; }
  T.set(b.dataset.shape);
});
addEventListener('storage', e => { if (e.key === TURN) { all(); dispatchEvent(new Event('taketurn')); } if (e.key === KEY || e.key === null) { all(); dispatchEvent(new Event('takeshape')); } });   // changed in another window, or in the camera page behind this one
})();
