/* Shared by every page: small helpers, the theme menu, scroll reveals and toasts. */
(function () {
'use strict';
const D = window.DOMINION;

/* ---------- helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
function h(tag, attrs, kids) {
  const n = document.createElement(tag);
  if (attrs) for (const k in attrs) {
    const v = attrs[k];
    if (v == null || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k === 'style') n.style.cssText = v;
    else if (k.slice(0, 2) === 'on') n.addEventListener(k.slice(2), v);
    else n.setAttribute(k, v === true ? '' : v);
  }
  if (kids) for (const c of [].concat(kids)) if (c != null) n.append(c);
  return n;
}
const reduceMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- photos ---------- */
const photo = id => 'assets/photos/' + id + '.webp';
function caption(id) { for (const g of D.GALLERY) for (const s of g.shots) if (s[0] === id) return s[1]; return ''; }
/* A screenshot tile. With onclick it is a button; otherwise it links to that photo in the gallery. */
function shot(id, opts) {
  opts = opts || {};
  const cap = caption(id);
  const kids = [
    h('img', { src: photo(id), alt: cap, loading: 'lazy', decoding: 'async', width: 1280, height: 720 }),
    h('span', { class: 'cap', 'aria-hidden': 'true', text: cap })
  ];
  return opts.onclick
    ? h('button', { class: 'shot', type: 'button', 'aria-label': 'View photo: ' + cap, onclick: opts.onclick }, kids)
    : h('a', { class: 'shot', href: 'gallery#' + id, 'aria-label': 'View photo: ' + cap }, kids);
}

/* ---------- toast ---------- */
const toastEl = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
document.body.append(toastEl);
let toastTimer = 0;
function toast(msg) {
  toastEl.textContent = msg; toastEl.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 3200);
}

/* copy a server address, falling back to showing it */
function copy(text, label) {
  const show = () => toast((label || 'Server IP') + ': ' + text);
  try { navigator.clipboard.writeText(text).then(() => toast('Copied ' + text), show); }
  catch (e) { show(); }
}

/* ---------- how to join: fills every <div data-join> with the addresses from data.js ---------- */
const COPY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="5" y="5" width="9" height="9" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M11 3.5V3a1 1 0 0 0-1-1H3a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
function addr(value, label, key) {
  const b = h('button', { class: 'addr', type: 'button', 'aria-label': 'Copy ' + label + ' ' + value, onclick: () => copy(value, label) },
    [key ? h('span', { class: 'addr-k', text: key }) : null, value]);
  b.insertAdjacentHTML('beforeend', COPY_ICON);
  return b;
}
const OUT_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M9 3h4v4M13 3 7 9M11 9.5V13H3V5h3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function discordLink() {
  const a = h('a', { class: 'addr', href: D.DISCORD, target: '_blank', rel: 'noopener noreferrer', 'aria-label': 'Join the Discord (opens in a new tab)' }, D.DISCORD.replace(/^https?:\/\//, ''));
  a.insertAdjacentHTML('beforeend', OUT_ICON);
  return a;
}
/* every footer Discord link follows data.js */
for (const a of $$('[data-discord]')) { if (D.DISCORD) a.href = D.DISCORD; else a.remove(); }
for (const slot of $$('[data-join]')) {
  const J = D.JOIN || {}, items = [];
  if (J.java) items.push(['Java', [addr(J.java, 'Java address')]]);
  if (J.bedrock) items.push(['Bedrock', [addr(J.bedrock, 'Bedrock address'), J.port ? addr(J.port, 'Bedrock port', 'Port') : null]]);
  if (D.DISCORD) items.push(['Discord', [discordLink()]]);
  if (!items.length) { slot.remove(); continue; }
  slot.classList.add('join');
  slot.setAttribute('aria-label', 'How to join');
  for (const [name, btns] of items) slot.append(h('div', { class: 'join-item' }, [h('span', { class: 'lbl', text: name }), h('div', { class: 'join-addrs' }, btns)]));
}

/* ---------- themes ---------- */
/* To add one: copy a [data-theme] block in css/styles.css, then list it here. */
const THEMES = [['dark', 'Dark'], ['light', 'Light'], ['ember', 'Ember'], ['nether', 'Nether'], ['end', 'End']];
const root = document.documentElement, themeBtn = $('#theme-btn');
let themeMenu = null;
function currentTheme() { const t = root.getAttribute('data-theme'); return THEMES.some(x => x[0] === t) ? t : 'dark'; }
function markTheme() { if (themeMenu) for (const b of $$('.theme-opt', themeMenu)) b.setAttribute('aria-pressed', b.dataset.id === currentTheme() ? 'true' : 'false'); }
function setTheme(id) {
  try { localStorage.setItem('dominion-theme', id); } catch (e) { }
  const apply = () => { root.setAttribute('data-theme', id); markTheme(); };
  if (!document.startViewTransition || reduceMotion()) { apply(); return; }
  /* cross-fade to the new colours; if the browser skips the fade (tab in the background, page changing) that's fine */
  const fade = document.startViewTransition(apply);
  for (const p of [fade.ready, fade.finished, fade.updateCallbackDone]) if (p) p.catch(() => { });
}
function closeThemes() { if (themeMenu && !themeMenu.hidden) { themeMenu.hidden = true; themeBtn.setAttribute('aria-expanded', 'false'); } }
function openThemes() {
  if (!themeMenu) {
    themeMenu = h('div', { class: 'theme-menu', role: 'group', 'aria-label': 'Theme' }, THEMES.map(t =>
      h('button', { class: 'theme-opt', type: 'button', 'data-id': t[0], onclick: () => setTheme(t[0]) },
        [h('span', { class: 'swatch', 'data-theme': t[0], 'aria-hidden': 'true' }), t[1]])));
    themeBtn.closest('.topbar-inner').append(themeMenu);
  }
  markTheme(); themeMenu.hidden = false; themeBtn.setAttribute('aria-expanded', 'true');
}
if (themeBtn) {
  themeBtn.addEventListener('click', () => { if (themeMenu && !themeMenu.hidden) closeThemes(); else openThemes(); });
  document.addEventListener('click', e => { if (themeMenu && !themeMenu.hidden && !themeMenu.contains(e.target) && !themeBtn.contains(e.target)) closeThemes(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && themeMenu && !themeMenu.hidden) { closeThemes(); themeBtn.focus(); } });
}

/* ---------- reveal sections as they scroll into view ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window) || reduceMotion()) { els.forEach(el => el.classList.add('is-visible')); return; }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  els.forEach(el => io.observe(el));
});

D.ui = { $, $$, h, reduceMotion, photo, caption, shot, toast, copy };
})();
