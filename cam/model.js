/* «مدلِ ادیت»: a box under every button that sends a take. He asked for it on 25 Dec 2026: «Har video i ke mikham bfrstm ye box am zire dokmeye frstdn biad, shayad age
   khstm modele editesho bgm». It is his own choice: empty = the usual edit of that part. What he writes or picks is kept per take on this device and goes along with the take
   as `style` in its JSON (cam/ and app/ send it); the edit reads it there (kit foorooghmand-camera-edit, references/styles.md).
   Under it «آهنگ», his tick of the same day: how loud the song of the reel lies under his voice, louder, softer or not at all. Only for takes that get one: those of a reel he gave
   («ویدیو», «لینک» in both of its films, «خلاقیت», «دونفره»), in «آواز» the harp, and in «فاطمه» the quiet strings of the kit. It goes along as `song` (louder, softer, none; nothing = as always); the edit obeys it (song/song.py, sing.py). */
(() => {
'use strict';
const KEY = 'tapagh.cam.style', SKEY = 'tapagh.cam.song';
/* name, what it looks like, an example of his own (a reel on Instagram, or the whole link of a film in his Drive), and whether it is built anew each time (then the edit takes longer). The same names stand in the kit's references/styles.md */
const STYLES = [
  ['ساده', 'صورتت همون‌جوری که گرفتی می‌مونه، دورِ تصویر یکم مشکی می‌شه و پژوهش‌ها بالای سرت میان.', 'https://drive.google.com/file/d/150LyYpOk7p14c1xJx2Vg29kYlhFq8mnq/view'],
  ['خیلی ساده', 'صورتت بزرگه، اتاق تاریک و گرمه و حرفات تو یه باکسِ مشکی میاد.', 'https://drive.google.com/file/d/1fkny2fAsI7sGOvx3m8rkep2Wn1MXTHg3/view'],
  ['بی‌ادیت', 'کات می‌خوره، حرفات زیرش نوشته می‌شه و یه آهنگِ آروم زیرِ صداته. هیچ ادیتِ دیگه‌ای نداره.', ''],
  ['حاشیه', 'دیوارِ پشتِ سرت تاریک می‌شه و نوشته‌ها، پژوهشا و نقاشیا با گچ روش کشیده می‌شن.', ''],
  ['سلطانی', 'کاغذِ خاکستری، آبی و سیاه، با تیکه‌هایی از نقاشیای قدیمی.', 'DhWLMpdyLyJ'],
  ['ری‌اکشن', 'ویدیویی که دادی از اول تا آخر رو صفحه‌ست، یا زیرِ خودته یا کلِ صفحه رو گرفته.', 'DhXvzXNAMNq'],
  ['دفترچه', 'آدمک‌ها رو کاغذِ دفترن، با یه قصه‌ی پیوسته.', 'DhBZqC6NW8x'],
  ['رستم', 'مینیاتورِ ایرانیه، تو یه قابِ طلایی.', 'DhGM-CrgH_a', 1],
  ['قالی', 'یه قالی بالای صورتت بافته می‌شه و قصه رو نشون می‌ده.', 'DhRRjISvwCh', 1],
  ['خمیری', 'بالای صورتت عروسکای خمیری بازی می‌کنن.', 'DhU9rq8CWew', 1],
  ['فیلمی', 'بالای صورتت یه صحنه‌ست که انگار واقعاً فیلم‌برداری شده.', 'DhTyJ4aO1tZ', 1],
  ['تاریک‌روشن', 'بالای صورتت یه اتاقِ تاریکه با یه نورِ تند.', 'DhUwAXjT5VB', 1],
  ['نقاشی', 'نقاشیِ رنگ‌روغنِ قدیمی و تیره‌ست، با خط‌های سفید.', 'DhOTilANqaQ', 1],
  ['سیاه‌وسفید', 'عکسای سیاه‌وسفیده، با صفحه‌ی خودِ مقاله.', 'DhOOoJwB2DI', 1],
  ['تخته‌سیاه', 'نقاشی رو تخته‌ی سبزِ تیره‌ست.', 'DhN0A1IvNeV', 1],
  ['ماکت', 'بالای صورتت یه فیلمِ سه‌بعدی از یه ماکته، مثلِ «کوچولو».', ''],
  ['تابلو', 'عکسی که دادی زنده می‌شه، مثلِ «پروانه و گلوله».', '']
];
const NAMES = STYLES.map(x => x[0]);
const LOUD = [['', 'معمولی'], ['louder', 'بلندتر'], ['softer', 'آروم‌تر'], ['none', 'نباشه']];
const all = key => { try { const o = JSON.parse(localStorage.getItem(key) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
function keep(key, id, v) {   // the last sixty takes, no more
  const o = all(key);
  delete o[id];
  if (v.trim()) o[id] = v;
  const k = Object.keys(o);
  for (const x of k.slice(0, Math.max(0, k.length - 60))) delete o[x];
  try { localStorage.setItem(key, JSON.stringify(o)); } catch (e) {}
}
const raw = id => { const v = id ? all(KEY)[id] : ''; return typeof v === 'string' ? v : ''; };   // what he sees in the box
/* what goes along with the take. «خیلی ساده» is his name for the Cyrus look («sabke cyrus khoobe esme sabkesho bzrim kheili sade», 26 Dec 2026): the other name goes with it, so that nobody takes it for «ساده» with a wish */
const get = (id, name, pg) => (raw(id).trim() || usual(name, pg)).replace(/^خیلی[\s\u200c]*ساده(?!\s*\()/, 'خیلی ساده (سیروس)');
/* what a take is made in when he names nothing. The pages and the texts of his books: «hrchi video omad aval sade edit mizni mizari to page e marboot be khodesh» (27 Dec 2026, 16:42). What has no page of
   its own goes to @foorooghmand only: «Hamishe hmchi bayad to forooghmand be sabke hashie trial bshe» (28 Dec 2026, 17:20). The pages' and books' takes go there too, as a second film in «حاشیه», whatever is
   picked here: the hourly edit does that by itself.
   The category «رمانتیکا و حرفای قشنگ» is always «خیلی ساده», of the pages and of his books: «Edit romantica azin be bad bayad hmishe ro kheili sade bshe» (29 Dec 2026, 10:09). A page's take has its category
   in its name, a book's take does not: there the caller gives it (pg).
   «فاطمه» is «بی‌ادیت»: «edit aghajanloo fateme goftm aslan bayad kamelan bi edit bshe … faght cut dshte bshe» (29 Dec 2026, 11:59), and that means with cuts, subtitles and music and no other edit:
   «Tamame onayi ke goftm vi edit manzorm bi ahang nabood ba ahang va ba cut va ba zirnevis edit e dg ndshte bshe» (30 Dec 2026, 16:14). The takes of «لینک» too: «Tooye foorooghmand talk
   bedone edit post kon harfmo» (29 Dec 2026, 20:29; on a card he chose: only those of «لینک», as trials on foorooghmand_talks); the hourly edit makes a second film in «حاشیه» for @foorooghmand by itself */
const usual = (name, pg) => { const n = String(name || ''), p = pg || (/^page-([a-z]+)-/.exec(n) || [])[1]; return p === 'romantic' ? 'خیلی ساده' : /^(page|ketab)-/.test(n) ? 'ساده' : /^(reel-fateme|link)-/.test(n) ? 'بی‌ادیت' : /^(reel|mil)-/.test(n) ? 'حاشیه' : ''; };
const set = (id, text) => { if (id) keep(KEY, id, String(text || '').replace(/\s+/g, ' ').slice(0, 160)); };
const song = id => { const v = id ? all(SKEY)[id] : ''; return LOUD.some(x => x[0] === v) ? v : ''; };
const setSong = (id, v) => { if (id) keep(SKEY, id, LOUD.some(x => x[0] === v) ? v : ''); };
/* what lies under his voice in the edit of this take, by its name; a page can say that this very reel has no music (EditModel.quiet) */
function bed(name) {
  const n = String(name || '');
  try { if (window.EditModel.quiet && EditModel.quiet(n)) return ''; } catch (e) {}
  return /^(vid|link|khal|duo|avaz-ahang)-/.test(n) ? 'آهنگِ ریل' : /^avaz-/.test(n) ? 'چنگ' : /^reel-fateme-/.test(n) ? 'آهنگ' : '';   // avaz-ahang-…: a song he gave by its link
}
const CSS = `
.mdl{flex:1 1 100%;min-width:0;width:100%}
.mdl[hidden]{display:none}
.mdl input{display:block;box-sizing:border-box;width:100%;min-height:44px;margin:0;padding:0 15px;border:1.5px solid rgba(150,160,178,.55);border-radius:14px;background:rgba(127,140,160,.14);color:inherit;font:600 16px/1.5 Vazirmatn,Tahoma,sans-serif;-webkit-user-select:text;user-select:text;-webkit-appearance:none;appearance:none}
.mdl input::placeholder{color:inherit;opacity:.72;font-weight:500;font-size:14.5px}
.mdl input:focus-visible{outline:3px solid #fff;outline-offset:1px}
.mdl .mch{display:flex;gap:7px;margin:8px -12px 0;padding:2px 12px 4px;overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.mdl .mch::-webkit-scrollbar{display:none}
.mdl .mch button{flex:none;min-height:38px;margin:0;padding:0 14px;border:1.5px solid rgba(150,160,178,.55);border-radius:99px;background:none;color:inherit;font:600 14px/1.5 Vazirmatn,Tahoma,sans-serif;white-space:nowrap;touch-action:manipulation}
.mdl .mch button[aria-pressed=true]{background:#ffb020;border-color:#ffb020;color:#171308;font-weight:800}
.mdl .mch button:focus-visible{outline:3px solid #fff;outline-offset:1px}
.mdl .mhi{margin:7px 2px 0;font:500 13.5px/1.75 Vazirmatn,Tahoma,sans-serif;text-align:start;opacity:.92}
.mdl .mhi[hidden]{display:none}
.mdl .mhi a{display:inline-block;padding:4px 6px;margin:-4px 0;color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:4px;white-space:nowrap}
.mdl .mhi a:focus-visible{outline:3px solid #fff;outline-offset:1px;border-radius:6px}
.mdl .mso{display:flex;align-items:center;gap:10px;margin-top:9px}
.mdl .mso[hidden]{display:none}
.mdl .mso>b{flex:none;font:600 13.5px/1.5 Vazirmatn,Tahoma,sans-serif;white-space:nowrap}
.mdl .mso>span{flex:1 1 auto;display:flex;min-width:0;max-width:380px;box-sizing:border-box;padding:3px;border:1.5px solid rgba(150,160,178,.55);border-radius:99px}
.mdl .mso button{flex:1 1 auto;min-width:0;min-height:38px;margin:0;padding:0 7px;border:0;border-radius:99px;background:none;color:inherit;font:600 13.5px/1.5 Vazirmatn,Tahoma,sans-serif;white-space:nowrap;touch-action:manipulation}
.mdl .mso button[aria-pressed=true]{background:rgba(150,160,178,.38);font-weight:800}
.mdl .mso button[data-v]:not([data-v=""])[aria-pressed=true]{background:#ffb020;color:#171308}
.mdl .mso button:focus-visible{outline:3px solid #fff;outline-offset:1px}`;
const styled = () => { if (!document.getElementById('mdlCss')) { const s = document.createElement('style'); s.id = 'mdlCss'; s.textContent = CSS; document.head.append(s); } };
const plain = s => String(s || '').replace(/[\u064b-\u0652]/g, '').replace(/[\s\u200c]+/g, ' ').trim();
function paint(el) {
  const v = plain(el.querySelector('input').value);
  el.querySelectorAll('.mch button').forEach(b => b.setAttribute('aria-pressed', String(plain(b.textContent) === v)));
  // under a name: what it looks like, and an example of his own to look at
  const h = el.querySelector('.mhi'), x = v && STYLES.find(y => plain(y[0]) === v), was = h.dataset.n || '', now = x ? x[0] : '';
  if (was === now) return;
  h.dataset.n = now; h.textContent = ''; h.hidden = !x;
  if (x) {
    h.append(x[1] + (x[3] ? ' از نو ساخته می‌شه، پس بیشتر طول می‌کشه.' : ''));
    if (x[2]) { const a = document.createElement('a'); a.href = /^https:/.test(x[2]) ? x[2] : 'https://www.instagram.com/reel/' + x[2] + '/'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'نمونه‌ش'; h.append(' ', a); }
  }
  dispatchEvent(new Event('resize'));   // the bar or the sheet around it has another height now
}
function loud(el, name) {   // the row «آهنگ»
  const g = el.querySelector('.mso'), w = bed(name), v = song(el.dataset.take), now = w + '|' + v, was = g.dataset.n;
  if (was === now) return;
  g.dataset.n = now; g.hidden = !w; g.firstChild.textContent = w; g.lastChild.setAttribute('aria-label', w + ' زیرِ صدات');
  g.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)));
  if (!was || was.split('|')[0] !== w) dispatchEvent(new Event('resize'));
}
/* put the box into el for the take id; without an id it goes away. Called again and again while a page paints itself: nothing is touched while it already stands there for that take. name: the take's file name, it says which part it belongs to; pg: its category, where the name does not say it */
function at(el, id, name, pg) {
  if (!el) return;
  if (/^pod-/.test(String(name || ''))) id = '';   // a podcast episode is edited in one way only
  if (!id) { if (!el.hidden) { el.hidden = true; el.textContent = ''; el.dataset.take = ''; } return; }
  if (el.dataset.take === id && !el.hidden) { const i = el.querySelector('input'); if (i && document.activeElement !== i && i.value !== raw(id)) { i.value = raw(id); paint(el); } loud(el, name); return; }
  styled();
  el.classList.add('mdl'); el.dataset.take = id; el.hidden = false; el.textContent = '';
  const i = document.createElement('input');
  i.type = 'text'; i.dir = 'auto'; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.maxLength = 160; i.value = raw(id);
  const own = usual(name, pg);
  i.placeholder = own ? 'مدلِ ادیت؛ خالی باشه، «' + own + '» می‌شه' : 'مدلِ ادیت، اگه خواستی (مثلاً سلطانی)';
  i.setAttribute('aria-label', 'مدلِ ادیت، اگه خواستی');
  const c = document.createElement('div'); c.className = 'mch'; c.setAttribute('role', 'group'); c.setAttribute('aria-label', 'مدل‌های ادیت');
  NAMES.forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; c.append(b); });
  i.addEventListener('input', () => { set(id, i.value); paint(el); });
  i.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); });
  c.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    i.value = b.getAttribute('aria-pressed') === 'true' ? '' : b.textContent;   // the same one again takes it back
    set(id, i.value); paint(el);
  });
  const h = document.createElement('p'); h.className = 'mhi'; h.hidden = true; h.setAttribute('role', 'status');
  const g = document.createElement('div'), gw = document.createElement('b'), gs = document.createElement('span'); g.className = 'mso'; g.hidden = true; gs.setAttribute('role', 'group');
  LOUD.forEach(x => { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = x[0]; b.textContent = x[1]; gs.append(b); });
  gs.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); setSong(id, b.dataset.v); loud(el, name); });
  g.append(gw, gs);
  el.append(i, c, h, g);
  paint(el); loud(el, name);
  const on = c.querySelector('[aria-pressed=true]');
  if (on) requestAnimationFrame(() => { try { on.scrollIntoView({block: 'nearest', inline: 'center'}); } catch (e) {} });
}
window.EditModel = {at, get, set, song, setSong, NAMES, KEY, SKEY};
})();
