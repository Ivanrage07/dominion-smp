/* Rankings: loading them, saving them (admins only, through GitHub), and drawing the gamemode tabs and tier list.
   rankings.json looks like: { "updated": "2026-11-15", "modes": { "sword": [{ "name": "Player", "tier": "HT1" }], ... } } */
(function () {
'use strict';
const D = window.DOMINION, { $$, h, reduceMotion } = D.ui, MODES = D.MODES, GROUPS = D.TIERS, TIERS = GROUPS.flat(), GH = D.GH;
const modeById = id => MODES.find(m => m.id === id);
/* "HT1" -> "High tier 1" */
function tierName(id) { const m = /^([HL])T(\d+)$/.exec(id); return m ? (m[1] === 'H' ? 'High' : 'Low') + ' tier ' + m[2] : 'Tier ' + id; }
/* rankings.html#mace opens the Mace list */
function modeFromHash() {
  let id = ''; try { id = decodeURIComponent(location.hash.slice(1)); } catch (e) { }
  return modeById(id) ? id : MODES[0].id;
}

/* A Minecraft username: Java names, plus the dot, star or space some Bedrock names have. 2 to 20 characters. */
const NAME_RE = /^[A-Za-z0-9_.*-][A-Za-z0-9_ .*-]{1,19}$/;

/* Keep only what the pages understand: known gamemodes, known tiers, valid names, each name once per gamemode.
   Whatever is in rankings.json (edited on GitHub, by the bot or by hand) goes through here first. */
function clean(d) {
  d = d && typeof d === 'object' ? d : {};
  const src = d.modes && typeof d.modes === 'object' ? d.modes : {}, modes = {};
  for (const m of MODES) {
    const seen = new Set(), out = [];
    for (const p of Array.isArray(src[m.id]) ? src[m.id] : []) {
      if (!p || typeof p.name !== 'string') continue;
      const name = p.name.trim(), tier = String(p.tier).toUpperCase(), key = name.toLowerCase();
      if (!NAME_RE.test(name) || !TIERS.includes(tier) || seen.has(key)) continue;
      seen.add(key); out.push({ name, tier });
    }
    modes[m.id] = out;
  }
  const updated = typeof d.updated === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d.updated) ? d.updated : '';
  return { updated, modes };
}
function fmtDate(iso) {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00Z'); if (isNaN(d)) return '';
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

/* ---------- GitHub: where rankings.json lives ---------- */
(function () {
  const host = location.hostname.toLowerCase();
  if (!host.endsWith('.github.io')) return;
  if (!GH.owner) GH.owner = host.slice(0, -10);
  if (!GH.repo) { const seg = location.pathname.split('/').filter(Boolean)[0]; GH.repo = seg && !/\.html?$/i.test(seg) ? decodeURIComponent(seg) : host; }
})();
/* The admin key is kept only until the browser is closed, so a shared computer doesn't stay signed in.
   (Older versions kept it for good; that copy is deleted here.) */
const KEY = 'dominion-admin-key';
try { localStorage.removeItem(KEY); } catch (e) { }
let sha = null;
const ghReady = () => !!(GH.owner && GH.repo);
function token() { try { return sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
function setToken(t) { try { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY); } catch (e) { } }
function ghURL(p) { return 'https://api.github.com/repos/' + encodeURIComponent(GH.owner) + '/' + encodeURIComponent(GH.repo) + (p || ''); }
function ghHeaders(tok) { const hd = { Accept: 'application/vnd.github+json' }; if (tok) hd.Authorization = 'Bearer ' + tok; return hd; }
function b64decode(s) { const bin = atob(String(s).replace(/\s/g, '')); return new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))); }
function b64encode(str) { const bytes = new TextEncoder().encode(str); let bin = ''; for (const b of bytes) bin += String.fromCharCode(b); return btoa(bin); }

/* The newest rankings straight from the repository. Returns null if the file doesn't exist yet. */
async function fetchRemote() {
  const r = await fetch(ghURL('/contents/' + encodeURIComponent(GH.file) + '?ref=' + encodeURIComponent(GH.branch)), { headers: ghHeaders(token()), cache: 'no-store' });
  if (r.status === 404) { sha = null; return null; }
  if (!r.ok) throw new Error('http_' + r.status);
  const j = await r.json(); sha = j.sha || null;
  return clean(JSON.parse(b64decode(j.content)));
}
/* For visitors: GitHub first, then the rankings.json next to the pages, then the built-in fallback. */
async function load() {
  if (ghReady()) { try { const r = await fetchRemote(); if (r) return r; } catch (e) { } }
  try { const r = await fetch(GH.file + '?t=' + Date.now(), { cache: 'no-store' }); if (r.ok) return clean(await r.json()); } catch (e) { }
  return clean(D.FALLBACK_ROSTER);
}
/* Is this key allowed to change the rankings? GitHub decides, not this page. */
async function verifyKey(tok) {
  try {
    const r = await fetch(ghURL(''), { headers: ghHeaders(tok), cache: 'no-store' });
    if (r.status === 401) return 'invalid';
    if (!r.ok) return 'no_access';
    const j = await r.json();
    if (j.permissions && !j.permissions.push) return 'read_only';
    return 'ok';
  } catch (e) { return 'network'; }
}
async function save(next) {
  if (!sha) { try { await fetchRemote(); } catch (e) { } }
  const body = { message: 'Update rankings from the website', content: b64encode(JSON.stringify(next, null, 2) + '\n'), branch: GH.branch };
  if (sha) body.sha = sha;
  const r = await fetch(ghURL('/contents/' + encodeURIComponent(GH.file)), { method: 'PUT', headers: Object.assign(ghHeaders(token()), { 'Content-Type': 'application/json' }), body: JSON.stringify(body) });
  if (r.status === 409 || r.status === 422) throw { code: 'conflict' };
  if (r.status === 401) { setToken(''); throw { code: 'bad_key' }; }
  if (r.status === 403 || r.status === 404) throw { code: 'denied' };
  if (!r.ok) throw { code: 'http_' + r.status };
  const j = await r.json(); sha = (j.content && j.content.sha) || null;
}

/* ---------- gamemode tabs ---------- */
/* opts.value is the gamemode to start on, opts.onChange(id) runs when another one is picked,
   opts.panel is the id of the element the tabs switch.
   opts.modes replaces the gamemode list (the rankings page adds an Overall tab). */
function createModeTabs(root, opts) {
  opts = opts || {};
  const list = opts.modes || MODES, has = id => list.some(m => m.id === id);
  let value = has(opts.value) ? opts.value : list[0].id;
  root.textContent = '';
  root.classList.add('modes');
  root.setAttribute('role', 'tablist'); root.setAttribute('aria-label', 'Gamemode');
  const ink = h('span', { class: 'modes-ink', 'aria-hidden': 'true' });
  const tabs = list.map(m => h('button', { class: 'mode', type: 'button', role: 'tab', 'data-mode': m.id, 'aria-controls': opts.panel, text: m.name, onclick: () => pick(m.id) }));
  root.append(ink, ...tabs);
  /* slide the highlight under the chosen tab */
  function place(animate) {
    const t = tabs.find(b => b.dataset.mode === value); if (!t) return;
    if (!animate) ink.style.transition = 'none';
    ink.style.width = t.offsetWidth + 'px'; ink.style.height = t.offsetHeight + 'px';
    ink.style.transform = 'translate(' + t.offsetLeft + 'px,' + t.offsetTop + 'px)';
    if (!animate) { void ink.offsetWidth; ink.style.transition = ''; }
  }
  function mark() { for (const b of tabs) { const on = b.dataset.mode === value; b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; } }
  function set(id) { if (!has(id)) return; value = id; mark(); place(true); }
  function pick(id) { if (id === value) return; set(id); if (opts.onChange) opts.onChange(id); }
  root.addEventListener('keydown', e => {
    const i = tabs.indexOf(document.activeElement); if (i < 0) return;
    let j = -1;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % tabs.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + tabs.length) % tabs.length;
    else if (e.key === 'Home') j = 0;
    else if (e.key === 'End') j = tabs.length - 1;
    if (j < 0) return;
    e.preventDefault(); tabs[j].focus(); pick(tabs[j].dataset.mode);
  });
  mark(); place(false);
  /* the tabs change size when the window does, when fonts arrive, or when the page section is first shown */
  if ('ResizeObserver' in window) new ResizeObserver(() => place(false)).observe(root);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => place(false));
  return { get value() { return value; }, set };
}

/* ---------- tier buttons (admin) ---------- */
/* Fills box with one button per tier, a column per pair. onPick(tierId) runs when one is pressed. */
function fillTierPick(box, selected, onPick) {
  box.textContent = '';
  for (const group of GROUPS) box.append(h('div', { class: 'tierpick-col' }, group.map(id =>
    h('button', { type: 'button', 'aria-pressed': id === selected ? 'true' : 'false', title: tierName(id), text: id, onclick: () => onPick(id) }))));
}

/* ---------- the tier list ---------- */
/* opts.editable turns names into draggable buttons and calls:
     opts.onPick(name, chipElement)       when a name is clicked
     opts.onMove(name, tierId, beforeName) when a name is dropped on a row
   Without opts.editable the list is read-only. */
const EASE = 'cubic-bezier(.2,.8,.2,1)', SPRING = 'cubic-bezier(.34,1.56,.64,1)';
/* A player's Minecraft head image (used by the tier list and the rankings preview) */
const headURL = name => 'https://mc-heads.net/avatar/' + encodeURIComponent(name) + '/64';

function createTierList(root, opts) {
  opts = opts || {};
  const editable = !!opts.editable;
  const canAnimate = () => !reduceMotion() && typeof root.animate === 'function';
  root.textContent = '';
  root.classList.add('tierlist');
  root.classList.toggle('editing', editable);
  const rows = {}, drops = {};
  GROUPS.forEach((group, g) => {
    const box = h('div', { class: 'tier-group', style: '--i:' + g });
    for (const id of group) {
      const i = TIERS.indexOf(id), mix = TIERS.length > 1 ? Math.round(100 - i * 100 / (TIERS.length - 1)) : 100;
      drops[id] = h('div', { class: 'tier-drop' });
      rows[id] = h('div', { class: 'tier is-empty', 'data-tier': id, style: '--mix:' + mix + '%', role: 'group', 'aria-label': tierName(id) }, [h('div', { class: 'tier-label', text: id }), drops[id]]);
      box.append(rows[id]);
    }
    root.append(box);
  });

  /* The player's Minecraft head, cut from their real skin. Unknown names get the default skin;
     if the image can't load at all, the name shows on its own. */
  function head(name) {
    return h('img', {
      class: 'chip-head', src: headURL(name), alt: '',
      width: '20', height: '20', loading: 'lazy', decoding: 'async', draggable: 'false', referrerpolicy: 'no-referrer',
      onerror: e => e.currentTarget.remove()
    });
  }
  function chip(p, id) {
    const kids = [head(p.name), h('span', { text: p.name })];
    if (!editable) return h('span', { class: 'chip', 'data-name': p.name }, kids);
    const pick = e => { if (opts.onPick) opts.onPick(p.name, e.currentTarget); };
    return h('span', {
      class: 'chip', 'data-name': p.name, role: 'button', tabindex: '0', draggable: 'true',
      'aria-haspopup': 'dialog', 'aria-label': p.name + ', ' + id + '. Move or remove',
      onclick: pick, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } }
    }, kids);
  }

  let first = true;
  /* Redraw the names. Names that changed place glide there; new names pop in.
     o.fresh (a different gamemode) skips the glide and pops every name in, top tier first. */
  function render(players, o) {
    const fresh = first || !!(o && o.fresh), animate = canAnimate(), was = new Map();
    if (animate && !fresh) for (const c of $$('.chip', root)) was.set(c.dataset.name, c.getBoundingClientRect());
    for (const id of TIERS) {
      const ps = players.filter(p => p.tier === id);
      drops[id].textContent = '';
      rows[id].classList.toggle('is-empty', !ps.length);
      for (const p of ps) drops[id].append(chip(p, id));
    }
    if (animate) TIERS.forEach((id, i) => $$('.chip', drops[id]).forEach((c, j) => {
      const old = was.get(c.dataset.name);
      if (!old) {
        c.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: SPRING, delay: fresh ? (first ? 240 : 0) + i * 30 + j * 30 : 0, fill: 'backwards' });
        return;
      }
      const now = c.getBoundingClientRect(), dx = old.left - now.left, dy = old.top - now.top;
      if (!dx && !dy) return;
      c.style.zIndex = '2';
      c.animate([{ transform: 'translate(' + dx + 'px,' + dy + 'px)' }, { transform: 'none' }], { duration: 360, easing: EASE }).onfinish = () => { c.style.zIndex = ''; };
    }));
    first = false;
  }
  /* Shrink a name away before it is removed. */
  function leave(name) {
    const c = $$('.chip', root).find(x => x.dataset.name === name);
    if (!c || !canAnimate()) return Promise.resolve();
    return c.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.6)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => { });
  }

  if (editable) {
    let drag = null;
    const clearOver = keep => $$('.tier.is-over', root).forEach(n => { if (n !== keep) n.classList.remove('is-over'); });
    root.addEventListener('dragstart', e => {
      const c = e.target.closest && e.target.closest('.chip'); if (!c) return;
      drag = c.dataset.name; c.classList.add('dragging');
      try { e.dataTransfer.setData('text/plain', drag); e.dataTransfer.effectAllowed = 'move'; } catch (x) { }
      if (opts.onDragStart) opts.onDragStart();
    });
    root.addEventListener('dragend', () => { $$('.chip.dragging', root).forEach(c => c.classList.remove('dragging')); clearOver(); drag = null; });
    root.addEventListener('dragover', e => {
      if (!drag) return; const row = e.target.closest('.tier'); if (!row) return;
      e.preventDefault(); clearOver(row); row.classList.add('is-over');
    });
    root.addEventListener('dragleave', e => { const row = e.target.closest('.tier'); if (row && !row.contains(e.relatedTarget)) row.classList.remove('is-over'); });
    root.addEventListener('drop', e => {
      if (!drag) return; const row = e.target.closest('.tier'); if (!row) return;
      e.preventDefault(); clearOver();
      const name = drag; drag = null;
      /* dropped on another name: go before it (left half) or after it (right half) */
      const over = e.target.closest('.chip'); let before = null;
      if (over) {
        const r = over.getBoundingClientRect();
        const ref = e.clientX > r.left + r.width / 2 ? over.nextElementSibling : over;
        before = ref && ref.classList.contains('chip') ? ref.dataset.name : null;
      }
      if (opts.onMove) opts.onMove(name, row.getAttribute('data-tier'), before);
    });
  }

  return { render, leave };
}

D.roster = { NAME_RE, clean, fmtDate, headURL, modeFromHash, ghReady, token, setToken, fetchRemote, load, verifyKey, save, createModeTabs, fillTierPick, createTierList };
})();
