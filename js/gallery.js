/* Gallery page: the photo groups and the full-size viewer */
(function () {
'use strict';
const D = window.DOMINION, { $, h, shot, photo } = D.ui;

const SHOTS = [];
for (const g of D.GALLERY) {
  const tiles = g.shots.map(s => { SHOTS.push({ id: s[0], cap: s[1] }); return shot(s[0], { onclick: () => open(s[0]) }); });
  $('#gallery').append(h('section', { class: 'gal-group reveal' }, [h('h2', { class: 'h2', text: g.title }), h('div', { class: 'gal ' + (g.layout || '') }, tiles)]));
}

const lb = $('#lightbox');
let index = 0, returnTo = null;
function draw() {
  const s = SHOTS[index], img = $('#lb-img');
  img.src = photo(s.id); img.alt = s.cap;
  img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
  $('#lb-cap').textContent = s.cap; $('#lb-count').textContent = (index + 1) + ' of ' + SHOTS.length;
}
function open(id) {
  const i = SHOTS.findIndex(s => s.id === id); if (i < 0) return;
  returnTo = document.activeElement; index = i; draw();
  lb.hidden = false; document.body.style.overflow = 'hidden'; $('#lb-close').focus();
}
function step(d) { index = (index + d + SHOTS.length) % SHOTS.length; draw(); }
function close() {
  if (lb.hidden) return;
  lb.hidden = true; document.body.style.overflow = '';
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  if (returnTo && returnTo.focus) returnTo.focus();
}
$('#lb-close').addEventListener('click', close);
$('#lb-prev').addEventListener('click', () => step(-1));
$('#lb-next').addEventListener('click', () => step(1));
lb.addEventListener('click', e => { if (e.target === lb) close(); });
let touchX = null;
lb.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', e => { if (touchX == null) return; const dx = e.changedTouches[0].clientX - touchX; touchX = null; if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1); });
document.addEventListener('keydown', e => {
  if (lb.hidden) return;
  if (e.key === 'Escape') close();
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
  if (e.key === 'Tab') {
    const f = [$('#lb-close'), $('#lb-prev'), $('#lb-next')];
    e.preventDefault(); f[(f.indexOf(document.activeElement) + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
  }
});

/* arriving from another page with gallery.html#photo_name opens that photo */
function openFromHash() { let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { } if (id) open(id); }
window.addEventListener('hashchange', openFromHash);
openFromHash();
})();
