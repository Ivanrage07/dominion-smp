/* PvP page: kits, biomes and the server address */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui;

for (const k of D.PVP.kits) $('#kit-list').append(h('span', { class: 'tag kit', text: k }));

for (const b of D.PVP.biomes) $('#biomes').append(h('span', { class: 'tag', text: b }));
})();
