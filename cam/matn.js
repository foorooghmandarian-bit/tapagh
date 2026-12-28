/* What he reads while he records, by itself on the screen, from the tap on «ضبط کن» to the end of the take. His words, 28 Dec 2026: «Site ye moshkeli dre vaghty ro dokmeye zabt miznm mipare ye jaye dg
   yejori rabete karbari sho doros kon ke kheili smooth bshe hmchi».
   Before that the page itself was scrolled to the text, and in «پیج‌ها» to the wrong place: past the words of the reel. Now the page is not moved at all. A layer comes over it that holds only the words
   (copies of the card's own, so the lines break where he knows them); they glide from where they stood on the card up to the top edge, close to the lens. His picture and the button «تموم» have one place
   and one size from the first moment to the last. When the take is over the layer fades, and the card is where he left it.
   Every part of the site uses it: TakeText.open({card, nodes, feed, shape}) · await TakeText.shown() · TakeText.fit(u) for the picture · TakeText.close() */
(() => {
'use strict';
const CSS = `
.mtn{position:fixed;inset:0;z-index:30;color:var(--k)}
.mtn-b,.mtn-g,.mtn-f{position:absolute;opacity:0;transition:opacity .13s linear;pointer-events:none}
.mtn.in :is(.mtn-b,.mtn-g,.mtn-f){opacity:1}
.mtn-b{inset:0;background:#0d0f13;pointer-events:auto}
.mtn-g,.mtn-s,.mtn-f{inset:0 0 calc(var(--dock,0px) + 8px);border-radius:0 0 22px 22px}
.mtn-g{background:var(--mc)}
.mtn-s{position:absolute;overflow-y:auto;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:none;outline:none}
.mtn-s::-webkit-scrollbar{display:none}
.mtn-f{top:auto;height:44px;background:linear-gradient(transparent,var(--mc))}
.mtn-was{opacity:0!important;transition:opacity .09s linear!important}   /* the words on the card itself, while their copies stand in the same place and then go up */
.mtn.go .mtn-m{transition:transform .3s cubic-bezier(.2,.75,.2,1),opacity .2s linear}
.mtn-k{will-change:transform}
.mtn.go .mtn-k{transition:transform .42s cubic-bezier(.2,.75,.2,1) .09s,color .42s linear .09s}   /* every piece starts where it stands on the card and goes to its place here */
.mtn.off{pointer-events:none}
.mtn.off .mtn-m{opacity:0!important;transition:opacity .1s linear}   /* the end: first the words go, then the ground, so that two texts never lie over each other */
.mtn.off :is(.mtn-b,.mtn-g,.mtn-f){opacity:0;transition:opacity .2s ease .07s}
.fr.mini.end{opacity:0;transition:opacity .14s linear}
.fr.mini.end iframe{opacity:0;transition:opacity .05s linear}
.mtn .col{display:block;padding-block:calc(16px + env(safe-area-inset-top,0px)) 0}
.mtn .col::after{content:"";display:block;height:46vh}
.mtn :is(.reel,.orig,.tie,.sr){display:block;margin-block:0;padding-block:0;background:none;border:0;box-shadow:none}
.mtn :is(.first,.last,.tie .say,.sr .say){display:block;margin:0 0 .7em;color:var(--my);font-weight:800}
.mtn .sr .say{padding-block:0;border:0;background:none}   /* the sides stay, so that its lines break as on the card */
.mtn :is(.last:not(.first),.tie:not(.up) .say){margin:.7em 0 0}
.mtn .hook{margin:0 0 14px}
.mtn .txt{display:block}
.mtn .whole + .txt,.mtn .reel + .txt{margin-top:1.1em;padding-top:1em;border-top:2px dashed rgba(255,255,255,.34)}
/* his picture: one place and one size from the first moment on */
.fr.mini{background:#171a21;transition:none}
.fr.mini iframe{opacity:0;transition:opacity .35s ease}
.fr.mini.on iframe{opacity:1}
.fr.mini:not(.on)::after{content:"";position:absolute;inset:0;margin:auto;width:44px;height:44px;background:center/contain no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='1.7' stroke-linejoin='round'%3E%3Crect x='2.5' y='6' width='13' height='12' rx='3'/%3E%3Cpath d='M15.5 10.4l6-3.2v9.6l-6-3.2z'/%3E%3C/svg%3E");opacity:.55;animation:mtnp 1.1s ease-in-out infinite alternate}
@keyframes mtnp{to{opacity:.2}}
.fr.mini[data-film=up],.fr.mini[data-film=side],.fr.mini[data-film=lies]{left:8px;bottom:max(8px,env(safe-area-inset-bottom,0px));border-radius:16px}
.fr.mini[data-film=lies]{bottom:calc(var(--dock,76px) + 8px)}
.fr.mini[data-film=side]{top:8px;bottom:auto;left:max(8px,env(safe-area-inset-left,0px))}
html[data-film] .dock-in{animation:mtnd .22s ease both}
@keyframes mtnd{from{opacity:0}}
.dock-in{animation:mtne .22s ease both}
@keyframes mtne{from{opacity:0;transform:translateY(10px)}}
html[data-film] #dTime[hidden]{display:block!important;visibility:hidden}
html[data-film] #dLive .dbtn{min-height:58px;font-size:19px;justify-content:center}
html:is([data-film=wide],[data-film=lies]) #dLive .dbtn{min-width:120px;min-height:54px}
html[data-film=side] #dLive .say{display:none}
html[data-film=side] #dLive .dbtns{flex:1}
html[data-film=up] .dock{padding-left:calc(var(--ftw,150px) + 18px);padding-right:8px;padding-bottom:max(8px,env(safe-area-inset-bottom,0px))}
html[data-film=up] #dLive{min-height:calc(var(--fth,260px) - 2px);flex-direction:column;align-items:stretch;flex-wrap:nowrap}
html[data-film=up] #dLive .dot{position:absolute;margin:9px 0 0}
html[data-film=up] #dLive .t{padding-inline-start:20px;min-height:1.4em}
html[data-film=up] #dLive .say{flex:1 1 auto}
html:is([data-film=up],[data-film=side]) #dLive .dbtns{flex-direction:column}
html[data-film=up] :is(.mtn-s,.mtn-g,.mtn-f){bottom:max(calc(var(--fth,260px) + 18px + env(safe-area-inset-bottom,0px)),calc(var(--dock,0px) + 4px))}
html[data-film=lies] :is(.mtn-s,.mtn-g,.mtn-f){bottom:calc(var(--dock,76px) + var(--fth,130px) + 18px)}
html[data-film=side] .dock{right:auto;left:max(0px,calc(env(safe-area-inset-left,0px) - 8px));width:calc(var(--ftw,290px) + 16px);padding:0 8px 8px}
html[data-film=side] :is(.mtn-s,.mtn-g,.mtn-f){bottom:0;left:calc(var(--ftw,290px) + 16px + max(8px,env(safe-area-inset-left,0px)));border-radius:0 0 0 22px}
`;
const root = document.documentElement;
const styled = () => { if (!document.getElementById('mtnCss')) { const s = document.createElement('style'); s.id = 'mtnCss'; s.textContent = CSS; document.head.append(s); } };
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
const div = k => { const e = document.createElement('div'); e.className = k; return e; };

/* where his picture stands and how large it is: up = at the foot of the page, beside the button; lies = the same for a horizontal video; side = the phone on its side: left of the text; wide = a computer: in the empty margin beside the text */
function room(shape) {
  const W = innerWidth, H = innerHeight, margin = W / 2 - 336 - 24, h = shape === 'h';
  let film, tw, th;
  if (margin >= 100) {
    film = 'wide'; th = Math.min(H * 0.5, 460, margin * 16 / 9); tw = th * 9 / 16;
    if (h) { tw = Math.min(margin, 460); th = tw * 9 / 16; }
  } else if (W > H) {
    film = 'side'; tw = Math.min(W * 0.42, h ? (H - 130) * 16 / 9 : (H - 130) * 9 / 16); th = h ? tw * 9 / 16 : tw * 16 / 9;
  } else if (h) { film = 'lies'; tw = Math.min(W * 0.66, 460); th = tw * 9 / 16; }
  else { film = 'up'; th = Math.min(Math.max(170, Math.min(H * 0.42, 330, H - 330)), W * 0.55 * 16 / 9); tw = th * 9 / 16; }
  return {film, tw: Math.round(tw), th: Math.round(th)};
}
function lay(shape) {   // the page is told, before the camera is there, so that nothing moves when it comes
  const g = room(shape);
  if (root.dataset.film !== g.film) root.dataset.film = g.film;
  root.style.setProperty('--ftw', g.tw + 'px');
  root.style.setProperty('--fth', g.th + 'px');
  return g;
}

/* copies of the card's own words, each inside copies of the boxes it stands in, so that they look and break as on the card */
const BAD = 'button,a,input,textarea,select,video,audio,iframe,summary,.ownn,.hint,[hidden]';
function clean(e) {
  [e, ...e.querySelectorAll('*')].forEach(x => { x.removeAttribute('id'); x.removeAttribute('role'); x.removeAttribute('tabindex'); });
  e.querySelectorAll(BAD).forEach(x => x.remove());
  return e;
}
function copy(nodes) {
  const col = div('col'), out = [];
  let chain = [];
  nodes.forEach(n => {
    const up = [];
    for (let p = n.parentElement; p && !p.classList.contains('col') && !p.classList.contains('card'); p = p.parentElement) up.unshift(p);
    let i = 0;
    while (i < up.length && i < chain.length && chain[i].of === up[i]) i++;
    chain = chain.slice(0, i);
    for (; i < up.length; i++) { const w = up[i].cloneNode(false); w.removeAttribute('id'); w.hidden = false; (i ? chain[i - 1].e : col).append(w); chain.push({of: up[i], e: w}); }
    const k = clean(n.cloneNode(true));
    k.classList.add('mtn-k');
    (chain.length ? chain[chain.length - 1].e : col).append(k);
    out.push(k);
  });
  return [col, out];
}

/* where the first line of something stands on the screen */
function lineOf(e) {
  const w = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const i = n.data.search(/\S/);
    if (i < 0) continue;
    const r = document.createRange();
    r.setStart(n, i); r.setEnd(n, i + 1);
    const q = r.getBoundingClientRect();
    if (q.height) return q.top;
  }
  return e.getBoundingClientRect().top;
}
let box = null, keep = null;
function gone() { document.querySelectorAll('.mtn.off').forEach(x => x.remove()); }
function open(o) {
  gone();
  if (box) { box.remove(); box = null; }
  styled();
  const nodes = (o.nodes || []).filter(Boolean), first = nodes[0], card = o.card, y0 = nodes.map(lineOf), ink0 = nodes.map(n => getComputedStyle(n).color), css = card && getComputedStyle(card);
  keep = o.feed && card ? {feed: o.feed, card, off: card.offsetTop - o.feed.scrollTop} : null;
  const g = lay(o.shape), b = document.createElement('section'), s = div('mtn-s'), m = div('mtn-m');
  b.className = 'mtn';
  b.setAttribute('aria-label', 'متنی که می‌خونی');
  const ink = css ? css.getPropertyValue('--k').trim() : '#fff', paper = css ? css.getPropertyValue('--c').trim() : '#16181d';
  b.style.setProperty('--c', paper || '#16181d');
  b.style.setProperty('--k', ink || '#fff');
  b.style.setProperty('--mc', first && first.closest('.orig,.tie') ? 'color-mix(in srgb,' + (paper || '#16181d') + ',#000 26%)' : paper || '#16181d');   // the words of a reel stand on a darker ground
  const rgb = css ? (css.color.match(/[\d.]+/g) || []).map(Number) : [];
  b.style.setProperty('--my', rgb.length > 2 && rgb[0] + rgb[1] + rgb[2] > 420 ? '#ffe08a' : 'inherit');   // what he says first and last, on a dark card
  s.tabIndex = 0;
  const [col, mine] = copy(nodes);
  m.append(col); s.append(m); b.append(div('mtn-b'), div('mtn-g'), s, div('mtn-f'));
  document.body.append(b);
  box = b;
  // the words start from where they stand on the card, if that is on the screen; otherwise they rise a little
  const seen = first && first.offsetParent && y0[0] > -40 && y0[0] < innerHeight - 40 && g.film !== 'side';
  if (!calm()) {
    if (seen) {
      const y1 = mine.map(lineOf);
      let d = 0;
      mine.forEach((k, i) => { if (!i || Math.abs(y0[i] - y1[i] - d) < 240) d = y0[i] - y1[i]; k.style.transform = 'translateY(' + Math.round(d) + 'px)'; k.style.color = ink0[i]; });
    } else { m.style.transform = 'translateY(22px)'; m.style.opacity = '0'; }
    void m.offsetHeight;
  }
  b.classList.add('in', 'go');
  if (seen) nodes.forEach(n => n.classList.add('mtn-was'));
  requestAnimationFrame(() => { m.style.transform = ''; m.style.opacity = ''; mine.forEach(k => { k.style.transform = ''; k.style.color = ''; }); });
  try { s.focus({preventScroll: true}); } catch (e) {}
}
/* the picture of himself: shown as soon as the camera gives one; the size only follows the window */
function fit(u) {
  const g = lay(u.shape);
  if (!u.box) return;
  let on = false;
  try { on = u.frame.contentWindow.document.getElementById('cam').videoWidth > 0; } catch (e) {}
  if (u.box.dataset.film !== g.film) u.box.dataset.film = g.film;
  if (u.tw !== g.tw || u.th !== g.th) { u.tw = g.tw; u.th = g.th; u.box.style.setProperty('--tw', g.tw + 'px'); u.box.style.setProperty('--th', g.th + 'px'); }
  u.box.classList.toggle('on', on);
}
function close() {
  document.querySelectorAll('.mtn-was').forEach(x => x.classList.remove('mtn-was'));
  if (box) box.querySelectorAll('.mtn-g,.mtn-s,.mtn-f').forEach(x => { const c = getComputedStyle(x); x.style.bottom = c.bottom; x.style.left = c.left; });   // it keeps its shape while it fades
  delete root.dataset.film;
  if (!box) return;
  const b = box, k = keep;
  box = null; keep = null;
  if (k && k.card.isConnected && !k.card.hidden) { const y = k.card.offsetTop - k.off; if (Math.abs(k.feed.scrollTop - y) > 1) k.feed.scrollTop = y; }   // the card stands exactly where he left it
  b.classList.remove('in');
  b.classList.add('off');
  setTimeout(() => b.remove(), 300);
}
window.TakeText = {
  open, close, fit,
  end(u) { if (u.box) u.box.classList.add('end'); },   // «تموم»: his picture goes at once
  on: () => !!box,
  focus() { if (box) try { box.querySelector('.mtn-s').focus({preventScroll: true}); } catch (e) {} },   // so that the wheel and the keys move the text and never press a button
  shown: () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 0))))   // the text is on its way up: now the heavier work may begin
};
styled();
})();
