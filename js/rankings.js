/* Rankings page: an Overall leaderboard plus a read-only tier list for each gamemode.
   Editing lives on the admin page.
   Overall adds up every player's tier points (TIER_POINTS in data.js) across all gamemodes and
   shows the top 10; "Full list" shows everyone.
   A gamemode opens collapsed: one card per tier with the players' heads and first names.
   "Full list" (or clicking a card) shows the full high / low tier table. */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui, R = D.roster, GROUPS = D.TIERS, TIERS = GROUPS.flat();
const OVERALL = 'overall', ALL = [{ id: OVERALL, name: 'Overall' }].concat(D.MODES), PTS = D.TIER_POINTS || {};
const FACES = 5, NAMES = 3, TOP = 10;

function modeFromHash() {
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { }
  return ALL.some(m => m.id === id) ? id : OVERALL;
}
let mode = modeFromHash(), data = null, expanded = false;
const board = $('#overall'), preview = $('#tier-preview'), listEl = $('#tierlist'), toggle = $('#tier-toggle');
const list = R.createTierList(listEl);
const tabs = R.createModeTabs($('#modes'), { modes: ALL, value: mode, panel: 'rank-panel', onChange: id => {
  mode = id;
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  show(true);
} });

/* tier colour: the accent at the top tier, fading to grey at the bottom */
const mixOf = tier => { const i = TIERS.indexOf(tier); return TIERS.length > 1 ? Math.round(100 - i * 100 / (TIERS.length - 1)) : 100; };
function face(name, cls) {
  const img = h('img', { class: cls || null, src: R.headURL(name), alt: '', width: '32', height: '32', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
  img.addEventListener('error', () => img.replaceWith(h('span', { class: 'tp-blank' + (cls ? ' ' + cls : '') })), { once: true });
  return img;
}

/* ---------- Overall ---------- */
function standings(d) {
  const byName = new Map();
  for (const m of D.MODES) for (const p of d.modes[m.id]) {
    const key = p.name.toLowerCase();
    let e = byName.get(key);
    if (!e) { e = { name: p.name, points: 0, tiers: [] }; byName.set(key, e); }
    e.points += PTS[p.tier] || 0;
    e.tiers.push({ mode: m.name, tier: p.tier });
  }
  const rows = [...byName.values()];
  for (const e of rows) { e.tiers.sort((a, b) => TIERS.indexOf(a.tier) - TIERS.indexOf(b.tier)); e.best = TIERS.indexOf(e.tiers[0].tier); }
  /* most points first; a tie goes to the better single tier, then the name */
  rows.sort((a, b) => b.points - a.points || a.best - b.best || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  /* equal points share a rank: 1, 2, 2, 4 */
  rows.forEach((e, i) => { e.rank = i && e.points === rows[i - 1].points ? rows[i - 1].rank : i + 1; });
  return rows;
}
function renderOverall(rows) {
  board.textContent = '';
  (expanded ? rows : rows.slice(0, TOP)).forEach((r, i) => {
    board.append(h('li', { class: 'board-row' + (r.rank <= 3 ? ' is-top' : ''), style: '--i:' + Math.min(i, 12) }, [
      h('span', { class: 'board-rank', text: String(r.rank) }),
      face(r.name, 'board-face'),
      h('span', { class: 'board-name', text: r.name }),
      h('span', { class: 'board-tiers' }, r.tiers.map(t => h('span', { class: 'board-tier', style: '--mix:' + mixOf(t.tier) + '%' }, [h('b', { text: t.tier }), ' ' + t.mode]))),
      h('span', { class: 'board-pts' }, [h('b', { text: String(r.points) }), ' pts'])
    ]));
  });
}

/* ---------- a gamemode, collapsed ---------- */
function renderPreview(players) {
  preview.textContent = '';
  GROUPS.forEach((group, g) => {
    /* high tier first, then low tier, in the order the admins set */
    const ps = group.flatMap(id => players.filter(p => p.tier === id));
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
      class: 'tp-col' + (ps.length ? '' : ' is-empty'), type: 'button', style: '--mix:' + mixOf(group[0]) + '%;--i:' + g,
      'aria-label': label + ', ' + ps.length + (ps.length === 1 ? ' player' : ' players') + '. Show the full list',
      onclick: () => setExpanded(true)
    }, kids));
  });
}

/* ---------- collapsed / full ---------- */
function setExpanded(v) {
  if (v === expanded) return;
  expanded = v;
  show(true);
}
toggle.addEventListener('click', () => setExpanded(!expanded));

/* Draw the chosen tab. fresh = it's a different tab, or the view just changed. */
function show(fresh) {
  $('#edit-link').href = mode === OVERALL ? 'admin' : 'admin#' + mode;
  if (!data) return;
  const when = R.fmtDate(data.updated), isOverall = mode === OVERALL;
  let n, canExpand;
  board.hidden = !isOverall;
  if (isOverall) {
    const rows = standings(data);
    n = rows.length; canExpand = n > TOP;
    preview.hidden = true; listEl.hidden = true;
    renderOverall(rows);
  } else {
    const players = data.modes[mode];
    n = players.length; canExpand = n > 0;
    if (!canExpand) expanded = false;
    preview.hidden = expanded; listEl.hidden = !expanded;
    if (expanded) list.render(players, { fresh }); else renderPreview(players);
  }
  toggle.hidden = !canExpand;
  toggle.setAttribute('aria-controls', isOverall ? 'overall' : 'tierlist');
  toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
  toggle.firstChild.textContent = expanded ? 'Collapse' : 'Full list';
  $('#rank-meta').textContent = (n ? n + (n === 1 ? ' player ranked' : ' players ranked') : 'No one ranked yet') + (when ? ' · Updated ' + when : '');
}
R.load().then(r => { data = r; show(); });
window.addEventListener('hashchange', () => {
  const id = modeFromHash(); if (id === mode) return;
  mode = id; tabs.set(id); show(true);
});

/* a shortcut for admins who are already signed in on this browser */
if (R.ghReady() && R.token()) $('#edit-link').hidden = false;
show();
})();
