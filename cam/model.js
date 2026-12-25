/* «مدلِ ادیت»: a box under every button that sends a take. He asked for it on 25 Dec 2026: «Har video i ke mikham bfrstm ye box am zire dokmeye frstdn biad, shayad age
   khstm modele editesho bgm». It is his own choice: empty = the usual edit of that part. What he writes or picks is kept per take on this device and goes along with the take
   as `style` in its JSON (cam/ and app/ send it); the edit reads it there (kit foorooghmand-camera-edit, references/styles.md). */
(() => {
'use strict';
const KEY = 'tapagh.cam.style';
const NAMES = ['ساده', 'سلطانی', 'ری‌اکشن', 'ری‌اکشنِ کامل', 'دفترچه', 'رستم', 'قالی', 'خمیری', 'فیلمی', 'تاریک‌روشن', 'نقاشی', 'سیاه‌وسفید', 'تخته‌سیاه', 'ماکت', 'تابلو'];
const all = () => { try { const o = JSON.parse(localStorage.getItem(KEY) || '{}'); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; } catch (e) { return {}; } };
const get = id => { const v = id ? all()[id] : ''; return typeof v === 'string' ? v : ''; };
function set(id, text) {
  if (!id) return;
  const o = all(), v = String(text || '').replace(/\s+/g, ' ').slice(0, 160);
  delete o[id];
  if (v.trim()) o[id] = v;
  const k = Object.keys(o);
  for (const x of k.slice(0, Math.max(0, k.length - 60))) delete o[x];
  try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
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
.mdl .mch button:focus-visible{outline:3px solid #fff;outline-offset:1px}`;
const styled = () => { if (!document.getElementById('mdlCss')) { const s = document.createElement('style'); s.id = 'mdlCss'; s.textContent = CSS; document.head.append(s); } };
const plain = s => String(s || '').replace(/[\u064b-\u0652]/g, '').replace(/[\s\u200c]+/g, ' ').trim();
function paint(el) {
  const v = plain(el.querySelector('input').value);
  el.querySelectorAll('.mch button').forEach(b => b.setAttribute('aria-pressed', String(plain(b.textContent) === v)));
}
/* put the box into el for the take id; without an id it goes away. Called again and again while a page paints itself: nothing is touched while it already stands there for that take */
function at(el, id) {
  if (!el) return;
  if (!id) { if (!el.hidden) { el.hidden = true; el.textContent = ''; el.dataset.take = ''; } return; }
  if (el.dataset.take === id && !el.hidden) { const i = el.querySelector('input'); if (i && document.activeElement !== i && i.value !== get(id)) { i.value = get(id); paint(el); } return; }
  styled();
  el.classList.add('mdl'); el.dataset.take = id; el.hidden = false; el.textContent = '';
  const i = document.createElement('input');
  i.type = 'text'; i.dir = 'auto'; i.autocomplete = 'off'; i.enterKeyHint = 'done'; i.maxLength = 160; i.value = get(id);
  i.placeholder = 'مدلِ ادیت، اگه خواستی (مثلاً سلطانی)'; i.setAttribute('aria-label', 'مدلِ ادیت، اگه خواستی');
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
  el.append(i, c);
  paint(el);
  const on = c.querySelector('[aria-pressed=true]');
  if (on) requestAnimationFrame(() => { try { on.scrollIntoView({block: 'nearest', inline: 'center'}); } catch (e) {} });
}
window.EditModel = {at, get, set, NAMES, KEY};
})();
