/* Home page */
(function () {
'use strict';
const D = window.DOMINION, { $, h, shot } = D.ui, S = D.sprites;

/* this season */
$('#season-title').textContent = D.SEASON.theme;
$('#season-meta').textContent = D.WEAPONS.length + ' weapons this season';
D.WEAPONS.slice(0, 6).forEach((w, j) => $('#season-sprites').append(h('img', { src: S.weaponURL(w), alt: '', width: 16, height: 16, style: '--j:' + j })));

/* servers */
for (const s of D.SERVERS) {
  const side = h('div', { class: 'srv-side' });
  if (s.lowPing) side.append(h('span', { class: 'tag tag-accent', text: 'Low ping' }));
  $('#servers').append(h('article', { class: 'srv' }, [
    h('img', { class: 'srv-icon', src: S.iconURL(s.icon), alt: '', width: 16, height: 16 }),
    h('div', null, [h('h3', { text: s.name }), s.desc ? h('p', { text: s.desc }) : null]),
    side
  ]));
}

/* screenshots (each one opens in the gallery) */
$('#hub-shot').replaceWith(shot('hub_npcs'));
$('#duels-shot').replaceWith(shot('duels_stadium'));
for (const id of ['spawn_night', 'dragon', 'hub_fog']) $('#preview').append(shot(id));
})();
