/* Rankings page: an Overall leaderboard plus a read-only tier list for each gamemode.
   Editing lives on the admin page.
   Overall adds up every player's tier points (TIER_POINTS in data.js) across all gamemodes:
   the top 3 stand on a podium, 4 to 10 follow as rows, each with an icon per gamemode they're ranked in.
   A gamemode opens collapsed: one card per tier with the players' heads and first names.
   "Full list" (or clicking a card) shows the full high / low tier table.
   Clicking any player opens their card with every gamemode. */
(function () {
'use strict';
const D = window.DOMINION, { $, h } = D.ui, R = D.roster, S = D.sprites, GROUPS = D.TIERS, TIERS = GROUPS.flat();
const OVERALL = 'overall', ALL = [{ id: OVERALL, name: 'Overall' }].concat(D.MODES), PTS = D.TIER_POINTS || {};
const FACES = 5, NAMES = 3, TOP = 10;

function modeFromHash() {
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { }
  return ALL.some(m => m.id === id) ? id : OVERALL;
}
let mode = modeFromHash(), data = null, rows = [], expanded = false;
const overall = $('#overall'), podium = $('#podium'), board = $('#board');
const preview = $('#tier-preview'), listEl = $('#tierlist'), toggle = $('#tier-toggle');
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
const modeIcon = (m, cls) => h('img', { class: cls || 'mm-icon', src: S.modeURL(m.icon), alt: '', width: '16', height: '16' });
const plural = (n, one, many) => n + ' ' + (n === 1 ? one : many);

/* ---------- Overall ---------- */
function standings(d) {
  const byName = new Map();
  for (const m of D.MODES) for (const p of d.modes[m.id]) {
    const key = p.name.toLowerCase();
    let e = byName.get(key);
    if (!e) { e = { name: p.name, points: 0, tiers: {} }; byName.set(key, e); }
    e.points += PTS[p.tier] || 0;
    e.tiers[m.id] = p.tier;
  }
  const out = [...byName.values()];
  for (const e of out) e.best = Math.min(...Object.values(e.tiers).map(t => TIERS.indexOf(t)));
  /* most points first; a tie goes to the better single tier, then the name */
  out.sort((a, b) => b.points - a.points || a.best - b.best || a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
  /* equal points share a rank: 1, 2, 2, 4 */
  out.forEach((e, i) => { e.rank = i && e.points === out[i - 1].points ? out[i - 1].rank : i + 1; });
  return out;
}
/* one icon per gamemode the player is ranked in, with the tier under it */
function marks(r) {
  return h('span', { class: 'marks' }, D.MODES.filter(m => r.tiers[m.id]).map(m =>
    h('span', { class: 'mm', style: '--mix:' + mixOf(r.tiers[m.id]) + '%', title: m.name + ' ' + r.tiers[m.id] }, [modeIcon(m), h('span', { class: 'mm-tier', text: r.tiers[m.id] })])));
}
function renderOverall() {
  podium.textContent = ''; board.textContent = '';
  rows.slice(0, 3).forEach((r, i) => {
    const body = h('img', { class: 'pod-body', src: 'https://mc-heads.net/body/' + encodeURIComponent(r.name) + '/96', alt: '', width: '96', height: '216', loading: 'lazy', decoding: 'async', referrerpolicy: 'no-referrer' });
    body.addEventListener('error', () => body.replaceWith(face(r.name, 'pod-body is-head')), { once: true });
    podium.append(h('button', { class: 'pod pod-' + (i + 1), type: 'button', style: '--i:' + i, 'aria-label': '#' + r.rank + ' ' + r.name + ', ' + r.points + ' points. Show details', onclick: () => openPlayer(r.name) }, [
      h('span', { class: 'pod-rank', text: '#' + r.rank }),
      body,
      h('span', { class: 'pod-name', text: r.name }),
      h('span', { class: 'pod-pts' }, [h('b', { text: String(r.points) }), ' pts']),
      marks(r)
    ]));
  });
  rows.slice(3, TOP).forEach((r, i) => {
    board.append(h('li', { style: '--i:' + (i + 3) }, h('button', { class: 'board-row', type: 'button', 'aria-label': '#' + r.rank + ' ' + r.name + ', ' + r.points + ' points. Show details', onclick: () => openPlayer(r.name) }, [
      h('span', { class: 'board-rank', text: String(r.rank) }),
      face(r.name, 'board-face'),
      h('span', { class: 'board-name', text: r.name }),
      marks(r),
      h('span', { class: 'board-pts' }, [h('b', { text: String(r.points) }), ' pts'])
    ])));
  });
}

/* ---------- a player's card ---------- */
const modal = $('#player-modal');
let lastFocus = null;
function openPlayer(name) {
  const key = name.toLowerCase(), r = rows.find(x => x.name.toLowerCase() === key);
  if (!r) return;
  lastFocus = document.activeElement;
  const img = $('#pm-body');
  img.onerror = () => { img.onerror = null; img.src = R.headURL(r.name); img.classList.add('is-head'); };
  img.classList.remove('is-head');
  img.src = 'https://mc-heads.net/body/' + encodeURIComponent(r.name) + '/128';
  img.alt = r.name;
  $('#pm-name').textContent = r.name;
  $('#pm-meta').textContent = '#' + r.rank + ' overall · ' + plural(r.points, 'point', 'points');
  const ul = $('#pm-modes'); ul.textContent = '';
  for (const m of D.MODES) {
    const t = r.tiers[m.id];
    ul.append(h('li', { class: t ? '' : 'is-unranked', style: t ? '--mix:' + mixOf(t) + '%' : null }, [
      modeIcon(m, 'pm-icon'),
      h('span', { class: 'pm-mode', text: m.name }),
      t ? h('span', { class: 'pm-tier', text: t }) : h('span', { class: 'pm-none', text: 'Unranked' }),
      t ? h('span', { class: 'pm-pts', text: '+' + (PTS[t] || 0) }) : null
    ]));
  }
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  $('.modal-close', modal).focus();
}
function closePlayer() {
  if (modal.hidden) return;
  modal.hidden = true; document.body.style.overflow = '';
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}
modal.addEventListener('click', e => { if (e.target.closest('[data-close]')) closePlayer(); });
document.addEventListener('keydown', e => {
  if (modal.hidden) return;
  if (e.key === 'Escape') closePlayer();
  if (e.key === 'Tab') { e.preventDefault(); $('.modal-close', modal).focus(); }
});
/* names in a gamemode's full list open the same card */
listEl.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) openPlayer(c.dataset.name); });
listEl.addEventListener('keydown', e => { const c = e.target.closest('.chip'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPlayer(c.dataset.name); } });
function chipsClickable() { for (const c of listEl.querySelectorAll('.chip')) { c.tabIndex = 0; c.setAttribute('role', 'button'); c.setAttribute('aria-haspopup', 'dialog'); } }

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
      'aria-label': label + ', ' + plural(ps.length, 'player', 'players') + '. Show the full list',
      onclick: () => setExpanded(true)
    }, kids));
  });
}

/* ---------- collapsed / full (gamemodes only) ---------- */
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
  rows = standings(data);
  const when = R.fmtDate(data.updated), isOverall = mode === OVERALL;
  let n;
  overall.hidden = !isOverall;
  if (isOverall) {
    n = rows.length;
    preview.hidden = true; listEl.hidden = true; toggle.hidden = true;
    renderOverall();
  } else {
    const players = data.modes[mode];
    n = players.length;
    if (!n) expanded = false;
    preview.hidden = expanded; listEl.hidden = !expanded;
    if (expanded) { list.render(players, { fresh }); chipsClickable(); } else renderPreview(players);
    toggle.hidden = !n;
    toggle.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    toggle.firstChild.textContent = expanded ? 'Collapse' : 'Full list';
  }
  $('#rank-meta').textContent = (n ? plural(n, 'player', 'players') + ' ranked' : 'No one ranked yet') + (when ? ' · Updated ' + when : '');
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
