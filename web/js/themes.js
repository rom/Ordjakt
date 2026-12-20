// Ordjakt visual themes for letter grids, tiles, racks and UI accents.
//
//   import { THEMES, THEME_IDS, resolveTheme, cssVars, applyTheme } from './themes.js';
//   const th = resolveTheme('classic', { accent: '#ff8800' });   // merged copy
//   applyTheme(document.documentElement, 'neon', overrides);    // sets --og-* vars
//
// Every theme is plain data (colours as #rrggbb strings, CSS font stacks) so
// the 2D view (CSS custom properties, web/css/board.css) and the 3D view
// (three.js materials and canvas textures, js/view/grid3d.js) share it.
// i18n keys: `theme.<id>` (name) and `theme.<id>.desc`.

const ROUNDED = '"Arial Rounded MT Bold","SF Pro Rounded",ui-rounded,"Nunito","Varela Round","Quicksand","Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const GROTESK = '"Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif';
const SERIF = '"Georgia","Charter","Bitstream Charter","DejaVu Serif","Liberation Serif",serif';
const SLAB = '"Rockwell","Roboto Slab","Caladea","DejaVu Serif",Georgia,serif';

// Shared state palette (Wordle-like marks + selection feedback). Themes override.
const STATE = {
  correct: '#5fa65a', present: '#d1b13e', absent: '#7a7e82',
  found: '#3fb87f', selected: '#ffcf3f', hint: '#68b8ff', bad: '#e5484d',
  pending: '#fff0b8', cursor: '#ff9f1c', block: '#16161a',
  owner0: '#3f86e8', owner1: '#e2553f', stateLetter: '#ffffff',
};

/** @type {Record<string, any>} */
export const THEMES = {
  classic: {
    id: 'classic', nameKey: 'theme.classic', dark: false,
    accent: '#c0392b', accent2: '#2b7bb9', text: '#2a1d12', panel: '#f6ecd6',
    font: { tile: ROUNDED, ui: ROUNDED, paper: GROTESK },
    board: { bg: '#d9d4bb', cell: '#dcd8c0', cell2: '#d3cfb5', line: '#b9b294', frame: '#8b5a2b', frame2: '#5e3a17', style: 'wood', radius: 0.08, texture: 'linen' },
    tile: { face: '#f6e7c1', face2: '#e8d19c', edge: '#c9a868', letter: '#2b1d10', value: '#5a4026', gloss: 0.55, radius: 0.14 },
    premium: {
      TW: { fill: '#d6452e', label: '#ffffff' }, DW: { fill: '#efa39a', label: '#6d1d12' },
      TL: { fill: '#2f7fc1', label: '#ffffff' }, DL: { fill: '#a9d4ef', label: '#12466e' },
      QW: { fill: '#8e1f5b', label: '#ffffff' }, QL: { fill: '#1f5b8e', label: '#ffffff' },
      ST: { fill: '#efa39a', label: '#7a1d10' },
    },
    state: { ...STATE },
    m3d: { frameRough: 0.55, boardRough: 0.75, tileRough: 0.38, tileMetal: 0.0, frameClear: 0.4 },
  },
  feud: {
    id: 'feud', nameKey: 'theme.feud', dark: true,
    accent: '#ff7a3d', accent2: '#3ab0ff', text: '#e9eef5', panel: '#1d2732',
    font: { tile: GROTESK, ui: GROTESK, paper: GROTESK },
    board: { bg: '#141c25', cell: '#25313f', cell2: '#222d3a', line: '#141c25', frame: '#2c3a4a', frame2: '#18212b', style: 'slate', radius: 0.22, texture: 'none' },
    tile: { face: '#f4e9cf', face2: '#e4d2a6', edge: '#b89c66', letter: '#1c2430', value: '#4a5566', gloss: 0.4, radius: 0.2 },
    premium: {
      TW: { fill: '#e2672e', label: '#ffffff' }, DW: { fill: '#c9467c', label: '#ffffff' },
      TL: { fill: '#3b9a55', label: '#ffffff' }, DL: { fill: '#2f86c4', label: '#ffffff' },
      QW: { fill: '#9b3fd1', label: '#ffffff' }, QL: { fill: '#1b9f9a', label: '#ffffff' },
      ST: { fill: '#c9467c', label: '#ffffff' },
    },
    state: { ...STATE, correct: '#3fae61', present: '#e0b331', absent: '#4a5664', block: '#0c1117', pending: '#ffe7a8' },
    m3d: { frameRough: 0.35, boardRough: 0.5, tileRough: 0.32, tileMetal: 0.0, frameClear: 0.8 },
  },
  retro: {
    id: 'retro', nameKey: 'theme.retro', dark: false,
    accent: '#d9661f', accent2: '#6b8e23', text: '#3b1f0e', panel: '#f7dca8',
    font: { tile: SLAB, ui: ROUNDED, paper: SLAB },
    board: { bg: '#c8691f', cell: '#f3b867', cell2: '#eeae58', line: '#b85a14', frame: '#5b3216', frame2: '#3a1d0b', style: 'wood', radius: 0.06, texture: 'none' },
    tile: { face: '#fbe7bd', face2: '#efcd88', edge: '#b98a3e', letter: '#3b1f0e', value: '#7a4a1e', gloss: 0.35, radius: 0.1 },
    premium: {
      TW: { fill: '#a8321b', label: '#ffe9c4' }, DW: { fill: '#de6e2c', label: '#fff2d8' },
      TL: { fill: '#5a7a26', label: '#fff4d0' }, DL: { fill: '#d4ad3c', label: '#4a2a0a' },
      QW: { fill: '#6e1f3a', label: '#ffe9c4' }, QL: { fill: '#2f5a5a', label: '#ffe9c4' },
      ST: { fill: '#de6e2c', label: '#fff2d8' },
    },
    state: { ...STATE, correct: '#6a9a2a', present: '#e3a51f', absent: '#8a6d55', selected: '#ffd166', block: '#3b1f0e' },
    m3d: { frameRough: 0.6, boardRough: 0.7, tileRough: 0.45, tileMetal: 0.0, frameClear: 0.3 },
  },
  newsprint: {
    id: 'newsprint', nameKey: 'theme.newsprint', dark: false,
    accent: '#1a1a1a', accent2: '#8a1c1c', text: '#151515', panel: '#f3efe4',
    font: { tile: SERIF, ui: SERIF, paper: GROTESK },
    board: { bg: '#f2eee3', cell: '#faf7ef', cell2: '#f4f0e5', line: '#1d1d1d', frame: '#e8e2d2', frame2: '#cfc7b2', style: 'paper', radius: 0.0, texture: 'halftone' },
    tile: { face: '#fbf9f2', face2: '#e9e3d2', edge: '#9d968a', letter: '#111111', value: '#3d3d3d', gloss: 0.1, radius: 0.06 },
    premium: {
      TW: { fill: '#262626', label: '#f6f2e8' }, DW: { fill: '#6e6e6e', label: '#ffffff' },
      TL: { fill: '#a3a3a3', label: '#111111' }, DL: { fill: '#d4d0c6', label: '#111111' },
      QW: { fill: '#111111', label: '#f6f2e8' }, QL: { fill: '#575757', label: '#ffffff' },
      ST: { fill: '#6e6e6e', label: '#ffffff' },
    },
    state: { ...STATE, correct: '#2f7d3b', present: '#b8902a', absent: '#8b8b8b', selected: '#ffe45c', hint: '#9fd0ff', found: '#5fbf7f', block: '#141414', cursor: '#d0301f' },
    m3d: { frameRough: 0.95, boardRough: 0.95, tileRough: 0.7, tileMetal: 0.0, frameClear: 0.0 },
  },
  neon: {
    id: 'neon', nameKey: 'theme.neon', dark: true,
    accent: '#ff2e9a', accent2: '#2ee6ff', text: '#e8f7ff', panel: '#120d24',
    font: { tile: GROTESK, ui: GROTESK, paper: GROTESK },
    board: { bg: '#07061a', cell: '#100c2a', cell2: '#0d0a22', line: '#2b2366', frame: '#1a1240', frame2: '#07051a', style: 'neon', radius: 0.16, texture: 'none', glow: '#7a5cff' },
    tile: { face: '#1b1446', face2: '#110c30', edge: '#7a5cff', letter: '#8ff7ff', value: '#ff7ad1', gloss: 0.25, radius: 0.18, glow: '#2ee6ff' },
    premium: {
      TW: { fill: '#ff2e88', label: '#ffffff' }, DW: { fill: '#b04cff', label: '#ffffff' },
      TL: { fill: '#18c7ef', label: '#041a24' }, DL: { fill: '#2effa0', label: '#04241a' },
      QW: { fill: '#ff8a1f', label: '#1a0a00' }, QL: { fill: '#f2ff3a', label: '#1a1a00' },
      ST: { fill: '#b04cff', label: '#ffffff' },
    },
    state: { ...STATE, correct: '#18d46a', present: '#ffc21a', absent: '#3a3560', found: '#2effa0', selected: '#ff2e9a', hint: '#2ee6ff', bad: '#ff3355', pending: '#3a2a8a', cursor: '#2ee6ff', block: '#030210', owner0: '#2ee6ff', owner1: '#ff2e9a' },
    m3d: { frameRough: 0.25, boardRough: 0.35, tileRough: 0.2, tileMetal: 0.1, frameClear: 1.0 },
  },
  pastel: {
    id: 'pastel', nameKey: 'theme.pastel', dark: false,
    accent: '#ff8fb8', accent2: '#8fb8ff', text: '#5a4a6a', panel: '#fff4fa',
    font: { tile: ROUNDED, ui: ROUNDED, paper: ROUNDED },
    board: { bg: '#f4dcea', cell: '#fff6fb', cell2: '#fdeff6', line: '#efd2e2', frame: '#e8b8d4', frame2: '#c890b4', style: 'plastic', radius: 0.26, texture: 'none' },
    tile: { face: '#fffdf6', face2: '#f6ead8', edge: '#e3cfb6', letter: '#6a4a7a', value: '#b08ab8', gloss: 0.6, radius: 0.24 },
    premium: {
      TW: { fill: '#ff9bbd', label: '#7a1f45' }, DW: { fill: '#ffcfa0', label: '#7a3f0a' },
      TL: { fill: '#9fc3ff', label: '#1a3f7a' }, DL: { fill: '#c6f2bd', label: '#2a5a20' },
      QW: { fill: '#d6b0ff', label: '#4a1f7a' }, QL: { fill: '#a8eee6', label: '#0a4a42' },
      ST: { fill: '#ffcfa0', label: '#7a3f0a' },
    },
    state: { ...STATE, correct: '#7fcf8a', present: '#f6cf6a', absent: '#b9b0c2', found: '#8edfa8', selected: '#ffd38a', hint: '#a6d4ff', bad: '#ff8a9a', pending: '#fff2c4', cursor: '#ff8fb8', block: '#6a5a7a', owner0: '#8fb8ff', owner1: '#ff9bbd' },
    m3d: { frameRough: 0.3, boardRough: 0.45, tileRough: 0.3, tileMetal: 0.0, frameClear: 0.7 },
  },
  wood: {
    id: 'wood', nameKey: 'theme.wood', dark: false,
    accent: '#a0522d', accent2: '#556b2f', text: '#3a2210', panel: '#e9cfa6',
    font: { tile: SLAB, ui: SERIF, paper: SERIF },
    board: { bg: '#8f6236', cell: '#c79a62', cell2: '#bf9058', line: '#8a5c2e', frame: '#6e4220', frame2: '#40240e', style: 'wood', radius: 0.05, texture: 'wood', carved: true },
    tile: { face: '#e6c690', face2: '#d0a566', edge: '#9c6b34', letter: '#4a2a10', value: '#6b4220', gloss: 0.2, radius: 0.1, carved: true },
    premium: {
      TW: { fill: '#7e3219', label: '#f3d9b0' }, DW: { fill: '#a8653a', label: '#f8e6c8' },
      TL: { fill: '#4a5e2c', label: '#eadfb8' }, DL: { fill: '#8a7d40', label: '#f8f0d0' },
      QW: { fill: '#5a1e1e', label: '#f3d9b0' }, QL: { fill: '#2e4a4a', label: '#eadfb8' },
      ST: { fill: '#a8653a', label: '#f8e6c8' },
    },
    state: { ...STATE, correct: '#5f8a3a', present: '#c99a2e', absent: '#7a6450', found: '#6aa84f', selected: '#f0c050', block: '#3a2210', cursor: '#e07b28' },
    m3d: { frameRough: 0.65, boardRough: 0.7, tileRough: 0.6, tileMetal: 0.0, frameClear: 0.2 },
  },
  contrast: {
    id: 'contrast', nameKey: 'theme.contrast', dark: true,
    accent: '#ffff00', accent2: '#00e5ff', text: '#ffffff', panel: '#000000',
    font: { tile: '"Verdana","DejaVu Sans","Inter",Arial,sans-serif', ui: '"Verdana","DejaVu Sans",Arial,sans-serif', paper: '"Verdana","DejaVu Sans",Arial,sans-serif' },
    board: { bg: '#000000', cell: '#000000', cell2: '#000000', line: '#ffffff', frame: '#ffffff', frame2: '#bdbdbd', style: 'plastic', radius: 0.0, texture: 'none', outline: '#ffffff' },
    tile: { face: '#ffff00', face2: '#f2e600', edge: '#000000', letter: '#000000', value: '#000000', gloss: 0, radius: 0.06 },
    premium: {
      TW: { fill: '#e00000', label: '#ffffff' }, DW: { fill: '#ff4fc3', label: '#000000' },
      TL: { fill: '#0050ff', label: '#ffffff' }, DL: { fill: '#00d5ff', label: '#000000' },
      QW: { fill: '#9a00ff', label: '#ffffff' }, QL: { fill: '#00b386', label: '#000000' },
      ST: { fill: '#ff4fc3', label: '#000000' },
    },
    state: { ...STATE, correct: '#00c800', present: '#ffb000', absent: '#a8a8a8', found: '#00ff66', selected: '#00e5ff', hint: '#ff00ff', bad: '#ff0000', pending: '#ffffff', cursor: '#00e5ff', block: '#ffffff', owner0: '#00e5ff', owner1: '#ff7a00', stateLetter: '#000000' },
    m3d: { frameRough: 0.5, boardRough: 0.6, tileRough: 0.4, tileMetal: 0.0, frameClear: 0.0 },
  },
};

export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'classic';

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
function deepMerge(a, b) {
  const out = Array.isArray(a) ? a.slice() : { ...a };
  for (const k of Object.keys(b || {})) {
    if (b[k] === undefined || b[k] === null || b[k] === '') continue;
    out[k] = isObj(a?.[k]) && isObj(b[k]) ? deepMerge(a[k], b[k]) : b[k];
  }
  return out;
}

/** Normalise '#abc' / '#aabbcc' / 'rgb()' -> '#rrggbb' when possible. */
export function hex(c) {
  if (typeof c !== 'string') return '#000000';
  c = c.trim();
  if (/^#[0-9a-f]{3}$/i.test(c)) return '#' + c.slice(1).split('').map((x) => x + x).join('').toLowerCase();
  if (/^#[0-9a-f]{6}/i.test(c)) return c.slice(0, 7).toLowerCase();
  const m = c.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)/i);
  if (m) return '#' + [m[1], m[2], m[3]].map((x) => (+x).toString(16).padStart(2, '0')).join('');
  return c;
}
/** Mix two hex colours, t = 0..1 towards b. */
export function mix(a, b, t) {
  const pa = parseInt(hex(a).slice(1), 16), pb = parseInt(hex(b).slice(1), 16);
  const ch = (s) => Math.round(((pa >> s) & 255) * (1 - t) + ((pb >> s) & 255) * t);
  return '#' + ((ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).padStart(6, '0');
}
export const lighten = (c, t) => mix(c, '#ffffff', t);
export const darken = (c, t) => mix(c, '#000000', t);
/** Relative luminance 0..1. */
export function luma(c) {
  const p = parseInt(hex(c).slice(1), 16);
  return (0.2126 * ((p >> 16) & 255) + 0.7152 * ((p >> 8) & 255) + 0.0722 * (p & 255)) / 255;
}
export const readableOn = (bg, dark = '#141414', light = '#ffffff') => (luma(bg) > 0.6 ? dark : light);

/**
 * Theme with user colour overrides merged on top.
 * overrides: { accent, accent2, tile, letter, board, frame, cell, text, premium: {...}, state: {...} }
 * Flat shortcuts: `tile` -> tile.face (+ derived face2/edge), `letter` -> tile.letter,
 * `board` -> board.bg/cell, `frame` -> board.frame.
 */
export function resolveTheme(id, overrides) {
  const base = THEMES[id] || (isObj(id) ? id : THEMES[DEFAULT_THEME]);
  if (!overrides || !Object.keys(overrides).length) return base;
  const o = { ...overrides };
  const patch = {};
  if (o.accent) patch.accent = hex(o.accent);
  if (o.accent2) patch.accent2 = hex(o.accent2);
  if (o.text) patch.text = hex(o.text);
  if (o.tile && typeof o.tile === 'string') {
    const f = hex(o.tile);
    patch.tile = { face: f, face2: darken(f, 0.12), edge: darken(f, 0.3), letter: readableOn(f, '#1d150c', '#ffffff'), value: readableOn(f, '#4a3a2a', '#f0f0f0') };
  }
  if (o.letter) patch.tile = { ...(patch.tile || {}), letter: hex(o.letter) };
  if (o.board && typeof o.board === 'string') {
    const b = hex(o.board);
    patch.board = { bg: darken(b, 0.08), cell: b, cell2: darken(b, 0.04), line: darken(b, 0.22) };
  }
  if (o.frame && typeof o.frame === 'string') patch.board = { ...(patch.board || {}), frame: hex(o.frame), frame2: darken(hex(o.frame), 0.35) };
  if (o.cell) patch.board = { ...(patch.board || {}), cell: hex(o.cell), cell2: darken(hex(o.cell), 0.04) };
  for (const k of ['premium', 'state', 'font', 'm3d']) if (isObj(o[k])) patch[k] = o[k];
  if (isObj(o.tile)) patch.tile = { ...(patch.tile || {}), ...o.tile };
  if (isObj(o.board)) patch.board = { ...(patch.board || {}), ...o.board };
  const out = deepMerge(base, patch);
  out.custom = true;
  return out;
}

/** CSS custom properties for a theme: { '--og-accent': '#..', ... }. */
export function cssVars(theme) {
  const th = typeof theme === 'string' || !theme ? resolveTheme(theme) : theme;
  const v = {
    '--og-accent': th.accent, '--og-accent2': th.accent2, '--og-text': th.text, '--og-panel': th.panel,
    '--og-on-accent': readableOn(th.accent),
    '--og-font-tile': th.font.tile, '--og-font-ui': th.font.ui, '--og-font-paper': th.font.paper,
    '--og-board-bg': th.board.bg, '--og-cell': th.board.cell, '--og-cell2': th.board.cell2,
    '--og-line': th.board.line, '--og-frame': th.board.frame, '--og-frame2': th.board.frame2,
    '--og-frame-hi': lighten(th.board.frame, 0.18), '--og-frame-lo': darken(th.board.frame, 0.25),
    '--og-cell-radius': String(th.board.radius ?? 0.1),
    '--og-glow': th.board.glow || th.accent2,
    '--og-tile-face': th.tile.face, '--og-tile-face2': th.tile.face2, '--og-tile-edge': th.tile.edge,
    '--og-tile-letter': th.tile.letter, '--og-tile-value': th.tile.value,
    '--og-tile-gloss': String(th.tile.gloss ?? 0.4), '--og-tile-radius': String(th.tile.radius ?? 0.14),
    '--og-tile-glow': th.tile.glow || 'transparent',
    '--og-state-letter': th.state.stateLetter || '#fff',
  };
  for (const [k, p] of Object.entries(th.premium)) {
    v[`--og-p-${k}`] = p.fill; v[`--og-p-${k}-l`] = p.label;
  }
  for (const [k, c] of Object.entries(th.state)) v[`--og-s-${k}`] = c;
  v['--og-s-correct-edge'] = darken(th.state.correct, 0.25);
  v['--og-s-present-edge'] = darken(th.state.present, 0.25);
  v['--og-s-absent-edge'] = darken(th.state.absent, 0.25);
  v['--og-s-bad-edge'] = darken(th.state.bad, 0.3);
  v['--og-s-found-edge'] = darken(th.state.found, 0.3);
  v['--og-s-selected-edge'] = darken(th.state.selected, 0.3);
  v['--og-s-hint-edge'] = darken(th.state.hint, 0.3);
  return v;
}

/** Apply a theme to an element (CSS vars + data-og-theme attribute). Returns the resolved theme. */
export function applyTheme(el, id, overrides) {
  const th = isObj(id) ? id : resolveTheme(id, overrides);
  if (!el) return th;
  for (const [k, val] of Object.entries(cssVars(th))) el.style.setProperty(k, val);
  el.dataset.ogTheme = th.id;
  el.classList.toggle('og-dark', !!th.dark);
  return th;
}
