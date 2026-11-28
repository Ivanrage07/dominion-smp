/* Season page: the weapon grid and the details pop-up */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui, S = D.sprites;

$('#season-theme').textContent = D.SEASON.theme;
$('#season-intro').textContent = D.SEASON.intro;

/* earlier seasons, newest first */
const past = D.PAST_SEASONS || [];
$('#past').hidden = !past.length;
for (const s of past) $('#past-list').append(h('article', { class: 'row' }, h('div', null, [h('h3', { text: s.theme }), s.desc ? h('p', { text: s.desc }) : null])));

D.WEAPONS.forEach((w, j) => {
  $('#wgrid').append(h('button', { class: 'wcard', type: 'button', style: '--j:' + j, 'aria-label': w.name + ', ' + w.type + '. Show details', onclick: () => openWeapon(w) }, [
    h('span', { class: 'wcard-art' }, h('img', { src: S.weaponURL(w), alt: '', width: 16, height: 16 })),
    h('span', { class: 'wcard-body' }, [
      h('h3', { text: w.name }),
      h('p', { text: w.type }),
      w.holder ? h('p', { class: 'holder', text: 'Held by ' + w.holder }) : null
    ])
  ]));
});

let lastFocus = null;
function openWeapon(w) {
  lastFocus = document.activeElement;
  $('#modal-img').src = S.weaponURL(w); $('#modal-img').alt = w.name;
  $('#modal-title').textContent = w.name;
  $('#modal-meta').textContent = w.type + (w.holder ? ' · Held by ' + w.holder : '');
  $('#modal-lore').textContent = w.lore;
  const ab = $('#modal-abil'); ab.textContent = '';
  for (const a of w.abilities) ab.append(h('li', null, [h('b', { text: a[0] }), h('span', { text: a[1] })]));
  $('#modal').hidden = false;
  document.body.style.overflow = 'hidden';
  $('.modal-close').focus();
}
function closeModal() {
  const m = $('#modal'); if (m.hidden) return;
  m.hidden = true; document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
$('#modal').addEventListener('click', e => { if (e.target.closest('[data-close]')) closeModal(); });
document.addEventListener('keydown', e => {
  if ($('#modal').hidden) return;
  if (e.key === 'Escape') closeModal();
  if (e.key === 'Tab') { e.preventDefault(); $('.modal-close').focus(); }
});
})();
