/* Pixel art for the weapons and server icons, drawn in the browser so there are no image files to manage. */
(function () {
'use strict';
const D = window.DOMINION;

function h3(a, b, c) { let x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177)) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); x ^= x >>> 16; return (x >>> 0) / 4294967296; }
const RGB = new Map();
function hex2rgb(hx) { let v = RGB.get(hx); if (!v) { v = [parseInt(hx.slice(1, 3), 16), parseInt(hx.slice(3, 5), 16), parseInt(hx.slice(5, 7), 16)]; RGB.set(hx, v); } return v; }
function shade(c, k) { return [Math.min(255, Math.round(c[0] * k)), Math.min(255, Math.round(c[1] * k)), Math.min(255, Math.round(c[2] * k))]; }
function rgb2hex(c) { return '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }

/* t runs along the blade (bottom-left to top-right), s runs across it. */
function gridFrom(fn, n) { n = n || 16; const g = []; for (let y = 0; y < n; y++) { const r = []; for (let x = 0; x < n; x++) r.push(fn(x - y, x + y - (n - 1), x, y) || ''); g.push(r); } return g; }
function gridMask(rows) { return rows.map(r => r.split('').map(c => (c === '.' ? '' : c))); }
/* a hand-drawn 16x16 picture; short rows and missing rows are filled with empty pixels */
function mask16(rows) { const all = rows.map(r => r.padEnd(16, '.')); while (all.length < 16) all.push(''.padEnd(16, '.')); return gridMask(all); }
function paint(grid, pal, outline) {
  const H = grid.length, W = grid[0].length;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d'); const img = ctx.createImageData(W, H); const px = img.data;
  const ol = (pal && pal.k) || '#120d10';
  const set = (x, y, hx) => { const i = (y * W + x) * 4; const c = hex2rgb(hx); px[i] = c[0]; px[i + 1] = c[1]; px[i + 2] = c[2]; px[i + 3] = 255; };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const k = grid[y][x]; if (!k) continue;
    set(x, y, k[0] === '#' ? k : (k === 'k' ? ol : (pal[k] || '#ff00ff')));
  }
  if (outline !== false) {
    const filled = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !!grid[y][x];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (grid[y][x]) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) set(x, y, ol);
    }
  }
  ctx.putImageData(img, 0, 0);
  return cv;
}

const SHAPES = {
  sword(o) {
    const broad = !!o.broad, thin = !!o.thin;
    const lo0 = broad ? -2 : -1, hi0 = broad ? 2 : (thin ? 0 : 1), tip = 13, gw = broad ? 4 : 3;
    return gridFrom((t, s) => {
      if (t >= -3 && t <= tip) {
        let lo = lo0, hi = hi0; const rem = tip - t;
        if (rem <= 1) { lo = 0; hi = 0; } else if (rem <= 3) { lo = Math.max(lo, -1); hi = Math.min(hi, 1); }
        if (o.serrated && s === hi && rem > 3 && ((t + 40) % 4 === 0)) return '';
        if (s >= lo && s <= hi) {
          if (o.fuller && s === 0 && t > -2 && t < tip - 3) return 'e';
          return s === lo ? 'b' : (s === hi ? 'c' : 'a');
        }
        if (o.serrated && s === hi + 1 && rem > 3 && ((t + 40) % 4 === 2)) return 'c';
        if (o.tendrils && rem > 2 && Math.abs(s) === hi0 + 1 && ((t + 40) % 5 === 0 || (t + 40) % 5 === 1)) return 'e';
        if (o.tendrils && rem > 2 && s === lo0 - 1 && ((t + 42) % 5 === 0)) return 'e';
      }
      if ((t === -4 || t === -5) && Math.abs(s) <= gw) return 'g';
      if (t >= -10 && t <= -6 && (s === 0 || s === 1)) return 'h';
      if (t >= -13 && t <= -11 && Math.abs(s) <= 1) return 'p';
      return '';
    });
  },
  scythe() {
    return gridFrom((t, s) => {
      if (t >= -13 && t <= 9 && (s === 0 || s === 1)) return t <= -11 ? 'p' : (t >= 7 ? 'g' : 'h');
      if (s <= -1 && s >= -11) {
        const tc = 9.6 - 0.056 * s * s;
        const th = s > -6 ? 1.7 : (s > -9 ? 1.25 : 0.95);
        const d = t - tc;
        if (Math.abs(d) <= th) return d > th * 0.3 ? 'b' : (d < -th * 0.45 ? 'c' : 'a');
      }
      return '';
    });
  },
  crossbow() {
    return gridFrom((t, s) => {
      if (s === 0 && t >= -1 && t <= 12) return t >= 9 ? 'e' : 'g';
      if (t >= 9 && t <= 11 && Math.abs(s) === 1) return 'e';
      if (Math.abs(s) <= 7) { const tl = 6 - 0.075 * s * s; if (Math.abs(t - tl) <= 0.95) return t > tl ? 'b' : 'a'; }
      if (Math.abs(s) >= 1 && Math.abs(s) <= 7) { const ts = -1 + (Math.abs(s) / 7) * 3.3; if (Math.abs(t - ts) <= 0.6) return 'd'; }
      if (t >= -12 && t <= 4 && (s === 0 || s === 1)) return 'h';
      if ((t === -6 || t === -5) && s === 2) return 'g';
      return '';
    });
  },
  wand() {
    const sparks = { '8,1': 1, '15,7': 1, '9,7': 1, '14,0': 1 };
    return gridFrom((t, s, x, y) => {
      const dx = x + 0.5 - 12, dy = y + 0.5 - 4, dist = Math.hypot(dx, dy);
      if (dist <= 3.3) { const l = -(dx * 0.6 + dy * 0.8) / 3.3; if (dist < 1) return 'd'; return l > 0.42 ? 'b' : (l < -0.35 ? 'c' : 'a'); }
      if (sparks[x + ',' + y]) return 'e';
      if (t >= -13 && t <= 5 && (s === 0 || s === 1)) return (t <= -12 || t === 4 || t === 5 || t === -3 || t === -2) ? 'g' : 'h';
      if ((t === 4 || t === 5) && Math.abs(s - 0.5) <= 1.5) return 'g';
      return '';
    });
  },
  cannon() {
    return gridFrom((t, s) => {
      if (t >= 10 && t <= 11 && Math.abs(s) <= 3) return (t === 11 && Math.abs(s) <= 1) ? 'k' : 'g';
      if (t >= -1 && t <= 9 && Math.abs(s) <= 2) {
        if (Math.abs(s) <= 1 && h3(t + 9, s + 5, 7) < 0.22) return 'e';
        return s === -2 ? 'b' : (s === 2 ? 'c' : 'a');
      }
      if (t >= -3 && t <= -2 && Math.abs(s) <= 3) return 'g';
      if (t >= -10 && t <= -4 && s >= 1 && s <= 3) return 'h';
      if (t >= -7 && t <= -6 && s === 4) return 'g';
      return '';
    });
  },
  trident() {
    return gridFrom((t, s) => {
      if (t >= -13 && t <= 5 && (s === 0 || s === 1)) return t <= -11 ? 'g' : 'h';
      if ((t === 6 || t === 7) && s >= -4 && s <= 5) return 'g';
      if (t >= 8 && t <= 11 && (s === -4 || s === -3 || s === 4 || s === 5)) return t >= 10 ? 'b' : 'a';
      if (t >= 8 && t <= 13 && (s === 0 || s === 1)) return t >= 11 ? 'b' : (s === 1 ? 'c' : 'a');
      return '';
    });
  },
  spear() {
    return gridFrom((t, s) => {
      if (t >= -13 && t <= 3 && (s === 0 || s === 1)) return t <= -12 ? 'g' : 'h';
      if ((t === 2 || t === 3) && s >= -2 && s <= 3) return 'g';
      if (t >= -1 && t <= 1 && s >= 2 && s <= 4) return 'd';
      if (t >= 4 && t <= 13) {
        const hw = t <= 8 ? 0.9 + (t - 4) * 0.62 : (13 - t) * 0.7;
        const sc = s - 0.5;
        if (Math.abs(sc) <= hw + 0.01) {
          if (t >= 6 && t <= 8 && Math.abs(sc) <= 0.6) return 'e';
          return sc < -hw + 0.9 ? 'b' : (sc > hw - 0.9 ? 'c' : 'a');
        }
      }
      return '';
    });
  },
  grass() {
    const top = ['#7fb04a', '#6c9a3e', '#5a8434'].map(hex2rgb), side = ['#8e5d3b', '#7a4f32', '#66412a'].map(hex2rgb);
    return gridFrom((t, s, x, y) => {
      const px = x + 0.5, py = y + 0.5, dx = px - 8, dy = py - 4.5;
      let face = -1, v = 0;
      if (Math.abs(dx) / 7 + Math.abs(dy) / 3.5 <= 1) face = 0;
      else if (px > 1 && px < 8) { const yE = 4.5 + (px - 1) * 0.5; if (py >= yE && py < yE + 7.5) { face = 1; v = Math.floor(py - yE); } }
      else if (px >= 8 && px < 15) { const yE = 8 - (px - 8) * 0.5; if (py >= yE && py < yE + 7.5) { face = 2; v = Math.floor(py - yE); } }
      if (face < 0) return '';
      const r = h3(x * 13 + face, y * 7, 5);
      const c = (face === 0 || v === 0 || (v === 1 && r < 0.5)) ? top[r < 0.3 ? 0 : (r < 0.75 ? 1 : 2)] : side[r < 0.3 ? 0 : (r < 0.75 ? 1 : 2)];
      return rgb2hex(shade(c, face === 0 ? 1.1 : (face === 1 ? 0.88 : 0.7)));
    });
  },
  axe() {
    return gridFrom((t, s) => {
      if (t >= -13 && t <= 9 && (s === 0 || s === 1)) return t <= -11 ? 'g' : 'h';
      if (s <= -1 && s >= -7) { const half = 2 + (-s - 1) * 0.6; if (Math.abs(t - 6) <= half) return s <= -7 ? 'b' : (s === -1 ? 'c' : 'a'); }
      if (s === 2 && t >= 4 && t <= 8) return 'c';
      return '';
    });
  },
  mace() {
    return gridFrom((t, s) => {
      if (t >= -13 && t <= 3 && (s === 0 || s === 1)) return t <= -11 ? 'g' : 'h';
      const dt = t - 7.5, ds = s - 0.5, r = Math.hypot(dt, ds);
      if (r <= 4.3) return (dt + ds) > 2 ? 'b' : ((dt + ds) < -2.5 ? 'c' : 'a');
      if ((Math.abs(ds) >= 5 && Math.abs(ds) <= 6.2 && Math.abs(dt) <= 0.6) || (dt >= 5 && dt <= 6.2 && Math.abs(ds) <= 0.6)) return 'c';
      return '';
    });
  },
  apple() {
    return mask16([
      '................',
      '........h.......',
      '.......h.gg.....',
      '.......hggg.....',
      '...aaaahaaaa....',
      '..abbaaaaaaac...',
      '.abbaaaaaaaaac..',
      '.abaaaaaaaaaac..',
      '.aaaaaaaaaaaac..',
      '.aaaaaaaaaaacc..',
      '.caaaaaaaaaacc..',
      '..caaaaaaaacc...',
      '...ccaacaacc....',
      '....cc..cc......']);
  },
  chestplate() {
    return mask16([
      '................',
      '................',
      '..baa......aac..',
      '.bbaaa....aaacc.',
      '.baaaaaaaaaaaac.',
      '.baaaaaaaaaaaac.',
      '.bbcbaaaaaacacc.',
      '...baaaaaaaac...',
      '...baaaaaaaac...',
      '...baaaaaaaac...',
      '...baaaaaaaac...',
      '...baaaaaaaac...',
      '...bccccccccc...']);
  },
  trophy() {
    return gridMask([
      '................',
      '...bbbbbbbbbb...',
      '.bbbaaaaaaaabbb.',
      '.b.baaaaaaaab.b.',
      '.b.baaaaaaaab.b.',
      '..bbaaaaaaaabb..',
      '....aaaaaaaa....',
      '.....caaaaac....',
      '......caaac.....',
      '.......aa.......',
      '.......aa.......',
      '......caac......',
      '.....bbbbbb.....',
      '.....aaaaaa.....',
      '....cccccccc....',
      '................']);
  }
};

const URLS = new Map();
function urlOf(key, make) { if (!URLS.has(key)) URLS.set(key, make().toDataURL()); return URLS.get(key); }
function weaponURL(w) { return urlOf('w:' + w.id, () => paint(SHAPES[w.sprite[0]](w.sprite[1] || {}), w.pal)); }
function iconURL(kind) {
  return urlOf('icon:' + kind, () => {
    if (kind === 'grass') return paint(SHAPES.grass(), {});
    if (kind === 'trophy') return paint(SHAPES.trophy(), { a: '#e8b54a', b: '#ffe08a', c: '#a8741e', k: '#2a1a08' });
    const sword = paint(SHAPES.sword({}), { a: '#d9d9d9', b: '#ffffff', c: '#9a9a9a', g: '#8a6a3a', h: '#5a3a22', p: '#8a6a3a', k: '#1a120c' });
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const g = cv.getContext('2d');
    g.drawImage(sword, 0, 0); g.save(); g.translate(16, 0); g.scale(-1, 1); g.drawImage(sword, 0, 0); g.restore();
    return cv;
  });
}

/* ---------- gamemode icons (the "icon" of each entry in MODES in data.js) ---------- */
const DIAMOND = { a: '#4ee6d9', b: '#b8fff8', c: '#25a59b', e: '#ffffff', d: '#c9c9c9', g: '#2f3e46', h: '#7a5131', p: '#2f3e46', k: '#0d1416' };
const WOOD = { h: '#7a5131', g: '#3b2a1c' };
const MODE_ART = {
  sword: () => paint(SHAPES.sword({}), DIAMOND),
  axe: () => paint(SHAPES.axe(), Object.assign({}, DIAMOND, WOOD)),
  apple: () => paint(SHAPES.apple(), { a: '#f2c230', b: '#fff1a1', c: '#c08a12', h: '#6b4a2f', g: '#5bb04a', k: '#2a1a08' }),
  chestplate: () => paint(SHAPES.chestplate(), DIAMOND),
  mace: () => paint(SHAPES.mace(), Object.assign({ a: '#8f9aa6', b: '#d7dde3', c: '#59626d', k: '#14171a' }, WOOD)),
  spearmace() {
    const spear = paint(SHAPES.spear(), Object.assign({}, DIAMOND, WOOD)), mace = MODE_ART.mace();
    const cv = document.createElement('canvas'); cv.width = 16; cv.height = 16; const g = cv.getContext('2d');
    g.drawImage(spear, 0, 0); g.save(); g.translate(16, 0); g.scale(-1, 1); g.drawImage(mace, 0, 0); g.restore();
    return cv;
  }
};
function modeURL(icon) { return urlOf('mode:' + icon, MODE_ART[icon] || (() => paint(SHAPES.trophy(), { a: '#e8b54a', b: '#ffe08a', c: '#a8741e', k: '#2a1a08' }))); }

D.sprites = { weaponURL, iconURL, modeURL };
})();
