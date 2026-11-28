/* Admin page: sign in with an admin key, then edit the tier list of each gamemode.
   The key is a GitHub key with write access to the repository. GitHub checks it on every save,
   so nobody without one can change rankings.json, whatever they do in their own browser. */
(function () {
'use strict';
/* Never work inside another site's frame: it could trick a signed-in admin into clicking. */
if (window.top !== window.self) { document.getElementById('main').textContent = ''; return; }
const D = window.DOMINION, { $, h, toast } = D.ui, R = D.roster, MODES = D.MODES, TIERS = D.TIERS.flat();
const NAME_RE = R.NAME_RE;
const EMPTY = R.clean({});

let saved = clone(EMPTY), draft = clone(EMPTY), loaded = false, saving = false;
let mode = R.modeFromHash(), addTier = TIERS[0];
const list = R.createTierList($('#tierlist'), { editable: true, onPick: openMenu, onMove: movePlayer, onDragStart: closeMenu });
const tabs = R.createModeTabs($('#modes'), { value: mode, panel: 'tierlist', onChange: id => {
  try { history.replaceState(null, '', '#' + id); } catch (e) { }
  switchMode(id);
} });
const players = () => draft.modes[mode];
const modeName = () => MODES.find(m => m.id === mode).name;

function clone(r) {
  const modes = {};
  for (const m of MODES) modes[m.id] = r.modes[m.id].map(p => ({ name: p.name, tier: p.tier }));
  return { updated: r.updated, modes };
}
/* how many players differ between the saved list and the edited one, across every gamemode */
function changeCount() {
  let n = 0;
  for (const m of MODES) {
    const was = saved.modes[m.id], now = draft.modes[m.id];
    const a = new Map(was.map(p => [p.name.toLowerCase(), p.tier]));
    const b = new Map(now.map(p => [p.name.toLowerCase(), p.tier]));
    let c = 0;
    for (const [k, v] of b) if (!a.has(k) || a.get(k) !== v) c++;
    for (const k of a.keys()) if (!b.has(k)) c++;
    if (!c && was.map(p => p.name).join('|') !== now.map(p => p.name).join('|')) c = 1;
    n += c;
  }
  return n;
}
function updateSavebar() {
  const n = loaded ? changeCount() : 0;
  $('#savebar').hidden = n === 0;
  $('#save-count').textContent = n + (n === 1 ? ' unsaved change' : ' unsaved changes');
}
/* fresh = showing a different gamemode from the one on screen */
function draw(fresh) { list.render(players(), { fresh: fresh === true }); updateSavebar(); }
function switchMode(id) {
  mode = id; closeMenu(); $('#add-msg').textContent = '';
  if (loaded) draw(true);
}
window.addEventListener('hashchange', () => {
  const id = R.modeFromHash(); if (id === mode) return;
  tabs.set(id); switchMode(id);
});

/* ---------- which part of the page is showing ---------- */
function show() {
  const ready = R.ghReady(), signedIn = ready && !!R.token();
  $('#signin').hidden = !ready || signedIn;
  $('#editor').hidden = !(signedIn && loaded);
  $('#signout').hidden = !signedIn;
  $('#admin-sub').textContent = signedIn && !loaded ? 'Loading…' : '';
  if (!signedIn) closeMenu();
  updateSavebar();
}
async function start() {
  loaded = false; show();
  if (!(R.ghReady() && R.token())) return;
  try {
    saved = (await R.fetchRemote()) || clone(EMPTY); draft = clone(saved); loaded = true;
    show(); draw(true); renderTierPick();
  } catch (e) {
    if (/401/.test(String(e && e.message))) { R.setToken(''); show(); $('#signin-msg').textContent = 'Key expired.'; }
    else $('#admin-sub').textContent = 'Couldn’t load the rankings.';
  }
}

/* ---------- sign in / out ---------- */
/* The admin password unlocks the GitHub key stored, encrypted, in js/admin-key.json.
   Without the password that file is useless; each guess takes a deliberately slow key derivation.
   A real GitHub key (github_pat_… / ghp_…) can still be pasted instead of the password. */
async function unlock(password) {
  const blob = await (await fetch('js/admin-key.json', { cache: 'no-store' })).json();
  const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: bytes(blob.salt), iterations: blob.iter, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: bytes(blob.iv) }, key, bytes(blob.ct)));
}
$('#signin').addEventListener('submit', async e => {
  e.preventDefault();
  const inp = $('#key'), msg = $('#signin-msg'), btn = $('#signin-btn'), entered = inp.value;
  if (!entered.trim()) { msg.textContent = ''; inp.focus(); return; }
  msg.textContent = 'Checking…'; btn.disabled = true;
  let tok = entered.trim();
  if (!/^(github_pat_|ghp_)/.test(tok)) {
    try { tok = await unlock(entered); }
    catch (err) { btn.disabled = false; msg.textContent = 'Wrong password.'; inp.select(); return; }
  }
  const result = await R.verifyKey(tok);
  btn.disabled = false;
  if (result !== 'ok') {
    msg.textContent = result === 'invalid' ? 'Invalid key.'
      : result === 'read_only' ? 'This key is read-only.'
      : result === 'network' ? 'Couldn’t reach GitHub.'
      : 'This key has no access.';
    return;
  }
  R.setToken(tok); inp.value = ''; msg.textContent = '';
  await start(); toast('Signed in.');
});
$('#signout').addEventListener('click', () => {
  if (changeCount() > 0) { toast('Unsaved changes.'); return; }
  R.setToken(''); loaded = false; show(); toast('Signed out.');
});

/* ---------- add a player to the gamemode on screen ---------- */
function renderTierPick() { R.fillTierPick($('#add-tier'), addTier, id => { addTier = id; renderTierPick(); }); }
$('#add-form').addEventListener('submit', e => {
  e.preventDefault();
  const inp = $('#add-name'), msg = $('#add-msg'), name = inp.value.trim();
  if (!name) { msg.textContent = ''; inp.focus(); return; }
  if (!NAME_RE.test(name)) { msg.textContent = 'Invalid username.'; inp.focus(); return; }
  if (players().some(p => p.name.toLowerCase() === name.toLowerCase())) { msg.textContent = name + ' is already ranked in ' + modeName() + '.'; inp.focus(); return; }
  players().push({ name, tier: addTier }); msg.textContent = ''; inp.value = '';
  draw(); inp.focus();
});

/* ---------- move / remove ---------- */
function movePlayer(name, tier, before) {
  if (before === name) return;
  const ps = players(), i = ps.findIndex(p => p.name === name); if (i < 0) return;
  const p = ps.splice(i, 1)[0]; p.tier = tier;
  const j = before ? ps.findIndex(x => x.name === before) : -1;
  if (j < 0) ps.push(p); else ps.splice(j, 0, p);
  draw();
}
function removePlayer(name) {
  draft.modes[mode] = players().filter(x => x.name !== name);
  list.leave(name).then(() => draw());
}
const menu = $('#chip-menu');
function closeMenu() { if (!menu.hidden) menu.hidden = true; }
function openMenu(name, anchor) {
  const p = players().find(x => x.name === name); if (!p) return;
  menu.textContent = '';
  const pick = h('div', { class: 'tierpick' });
  R.fillTierPick(pick, p.tier, id => { closeMenu(); if (id !== p.tier) movePlayer(name, id); });
  menu.append(h('p', { text: 'Move ' + name + ' to' }), pick,
    h('button', { class: 'btn btn-danger btn-sm', type: 'button', text: 'Remove from ' + modeName(), onclick: () => { closeMenu(); removePlayer(name); } }));
  menu.hidden = false;
  const r = anchor.getBoundingClientRect();
  menu.style.left = Math.max(8, Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - menu.offsetWidth - 8)) + 'px';
  menu.style.top = (window.scrollY + r.bottom + 8) + 'px';
  const first = menu.querySelector('button[aria-pressed="true"]') || menu.querySelector('button'); if (first) first.focus();
}
document.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !e.target.closest('.chip')) closeMenu(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
window.addEventListener('resize', closeMenu);

/* ---------- save ---------- */
function todayISO() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
async function save() {
  if (saving) return;
  if (!(R.ghReady() && R.token())) { toast('Not signed in.'); return; }
  saving = true; const btn = $('#save-btn'); btn.disabled = true; btn.textContent = 'Saving…';
  const next = clone(draft); next.updated = todayISO();
  try {
    await R.save(next);
    saved = clone(next); draft = clone(next); draw(); toast('Rankings saved.');
  } catch (err) {
    const code = String((err && (err.code || err.message)) || '');
    if (/conflict/.test(code)) {
      let r = null; try { r = await R.fetchRemote(); } catch (e) { }
      if (r) { saved = r; draft = clone(r); draw(); }
      toast('Someone else saved first. Their version is loaded.');
    }
    else if (/bad_key/.test(code)) { loaded = false; show(); $('#signin-msg').textContent = 'Key expired.'; }
    else if (/denied/.test(code)) toast('This key can’t save.');
    else toast('Couldn’t save.');
  } finally { saving = false; btn.disabled = false; btn.textContent = 'Save'; }
}
$('#save-btn').addEventListener('click', save);
$('#discard-btn').addEventListener('click', () => { draft = clone(saved); closeMenu(); draw(); toast('Changes discarded.'); });
window.addEventListener('beforeunload', e => { if (loaded && changeCount() > 0 && !saving) { e.preventDefault(); e.returnValue = ''; } });

start();
})();
