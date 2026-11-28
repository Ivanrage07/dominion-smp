/* PvP page: kits, biomes and the server address */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui;

for (const [name, desc] of D.PVP.kits)
  $('#kit-list').append(h('article', { class: 'row' }, h('div', null, [h('h3', { text: name }), h('p', { text: desc })])));

for (const b of D.PVP.biomes) $('#biomes').append(h('span', { class: 'tag', text: b }));
})();
