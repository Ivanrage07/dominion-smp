/* Rankings page: a read-only tier list for each gamemode. Editing lives on admin.html. */
(function () {
'use strict';
const D = window.DOMINION, { $ } = D.ui, R = D.roster;

let mode = R.modeFromHash(), data = null;
const list = R.createTierList($('#tierlist'));
const tabs = R.createModeTabs($('#modes'), { value: mode, panel: 'tierlist', onChange: id => {
  mode = id;
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  show(true);
} });

/* Draw the chosen gamemode. fresh = it's a different gamemode from the one on screen. */
function show(fresh) {
  $('#edit-link').href = 'admin.html#' + mode;
  if (!data) return;
  const players = data.modes[mode], n = players.length, when = R.fmtDate(data.updated);
  list.render(players, { fresh });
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
