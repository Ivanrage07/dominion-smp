/* Rankings page: a read-only tier list for each gamemode. Editing lives on the admin page.
   It opens collapsed: one card per tier with the players' heads and first names.
   "Full list" (or clicking a card) shows the full high / low tier table. */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui, R = D.roster, GROUPS = D.TIERS, TIERS = GROUPS.flat();
const FACES = 5, NAMES = 3;

let mode = R.modeFromHash(), data = null, expanded = false;
const preview = $('#tier-preview'), listEl = $('#tierlist'), toggle = $('#tier-toggle');
const list = R.createTierList(listEl);
const tabs = R.createModeTabs($('#modes'), { value: mode, panel: 'rank-panel', onChange: id => {
  mode = id;
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  show(true);
} });

/* ---------- the collapsed view ---------- */
function face(name) {
  const img = h('img', { src: R.headURL(name), alt: '', width: '32', height: '32', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(h('span', { class: 'tp-blank' })), { once: true });
  return img;
}
function renderPreview(players) {
  preview.textContent = '';
  GROUPS.forEach((group, g) => {
    /* high tier first, then low tier, in the order the admins set */
    const ps = group.flatMap(id => players.filter(p => p.tier === id));
    const i = TIERS.indexOf(group[0]), mix = TIERS.length > 1 ? Math.round(100 - i * 100 / (TIERS.length - 1)) : 100;
    const label = 'Tier ' + (g + 1);
    const kids = [
      h('span', { class: 'tp-head' }, [h('span', { class: 'tp-tier', text: label }), ps.length ? h('span', { class: 'tp-count', text: String(ps.length) }) : null])
    ];
    if (ps.length) {
      kids.push(h('span', { class: 'tp-faces', 'aria-hidden': 'true' }, ps.slice(0, FACES).map(p => face(p.name))));
      kids.push(h('span', { class: 'tp-names' }, ps.slice(0, NAMES).map(p => h('span', { text: p.name }))));
      if (ps.length > NAMES) kids.push(h('span', { class: 'tp-more', text: '+' + (ps.length - NAMES) + ' more' }));
    }
    preview.append(h('button', {
      class: 'tp-col' + (ps.length ? '' : ' is-empty'), type: 'button', style: '--mix:' + mix + '%;--i:' + g,
      'aria-label': label + ', ' + ps.length + (ps.length === 1 ? ' player' : ' players') + '. Show the full list',
      onclick: () => setExpanded(true)
    }, kids));
  });
}

/* ---------- switching between the preview and the full list ---------- */
function setExpanded(v) {
  if (v === expanded) return;
  expanded = v;
  preview.hidden = v; listEl.hidden = !v;
  toggle.setAttribute('aria-expanded', v ? 'true' : 'false');
  toggle.firstChild.textContent = v ? 'Collapse' : 'Full list';
  show(true);
}
toggle.addEventListener('click', () => setExpanded(!expanded));

/* Draw the chosen gamemode. fresh = it's a different gamemode, or the view just changed. */
function show(fresh) {
  $('#edit-link').href = 'admin#' + mode;
  if (!data) return;
  const players = data.modes[mode], n = players.length, when = R.fmtDate(data.updated);
  if (expanded) list.render(players, { fresh }); else renderPreview(players);
  toggle.hidden = n === 0;
  if (!n && expanded) setExpanded(false);
  $('#rank-meta').textContent = (n ? n + (n === 1 ? ' player ranked' : ' players ranked') : 'No one ranked yet') + (when ? ' · Updated ' + when : '');
}
R.load().then(r => { data = r; show(); });
window.addEventListener('hashchange', () => {
  const id = R.modeFromHash(); if (id === mode) return;
  mode = id; tabs.set(id); show(true);
});

/* a shortcut for admins who are already signed in on this browser */
if (R.ghReady() && R.token()) $('#edit-link').hidden = false;
show();
})();
