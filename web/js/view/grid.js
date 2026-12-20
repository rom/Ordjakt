// Ordjakt board view: one renderer for every letter grid in the game.
//
//   import { createGridView } from './view/grid.js';
//   const view = createGridView(container, {
//     rows: 15, cols: 15, mode: '2d' | '3d', theme: 'classic', overrides: {accent:'#f80'},
//     kind: 'board' | 'dice' | 'paper' | 'keys',
//     premiumLabels: { TW: 'TW', DW: 'DW', TL: 'TL', DL: 'DL', QW: 'QW', QL: 'QL', ST: '★' },
//     onCell(r, c, ev),                     // click / tap / Enter on cursor
//     onDragSelect(cells, done),            // live while dragging (done=false) and on release (done=true)
//     onDragCancel(),                       // drag aborted (second finger, pointercancel, Escape)
//     straight: true,                       // word search: straight 8-direction lines only
//     directions: [[0,1],[1,0]],            //   optional allowed directions for `straight`
//     adjacent: true,                       // boggle: path through neighbouring cells (default for kind 'dice')
//     keyboard: false,                      // arrow keys move the cursor when the view has focus
//     onCursor(r, c),                       // cursor moved by keyboard
//     maxCell: 0,                           // max cell size in CSS px (0 = no cap)
//     onModeChange(mode),                   // after setMode resolved (mode actually used)
//   });
//   view.setCell(r, c, { letter, value, sub, premium, state, owner, blank });
//   view.updateCell(r, c, patch); view.getCell(r, c); view.setAll(rows); view.clear();
//   view.setSize(rows, cols);
//   await view.animate('flip'|'drop'|'pop'|'shake'|'glow'|'wave', [[r,c], ...], {stagger, duration, color});
//   view.cellAt(clientX, clientY) -> [r,c] | null;  view.cellRect(r,c) -> DOMRect
//   view.addStroke(cells, color) -> id; view.removeStroke(id); view.clearStrokes();
//   view.setCursor(r, c, dir?) / view.setCursor(null);   dir: 'across' | 'down'
//   await view.setMode('2d'|'3d'); view.setTheme(id, overrides); view.setPremiumLabels(map);
//   view.resetCamera(); view.resize(); view.destroy();
//
// 2D is DOM + CSS grid (styles in web/css/board.css, colours from js/themes.js).
// 3D is three.js (js/view/grid3d.js), imported lazily the first time it is needed.
// `flip` reveals the state that the cell already has: call setCell(... state:'correct')
// and then animate('flip'): the tile shows neutral until it is edge-on.

import { resolveTheme, applyTheme } from '../themes.js';

export const DEFAULT_PREMIUM_LABELS = { TW: 'TW', DW: 'DW', TL: 'TL', DL: 'DL', QW: 'QW', QL: 'QL', ST: '★' };
const EMPTY = Object.freeze({ letter: '', state: 'empty' });
const DIRS8 = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];

// Size of frame, gap (relative to the cell) per kind.
export const KIND_METRICS = {
  board: { gap: 0.06, frame: 0.42 },
  dice: { gap: 0.16, frame: 0.36 },
  paper: { gap: 0.035, frame: 0.42 },
  keys: { gap: 0.11, frame: 0.0 },
};

const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const normCells = (cells) => (cells || []).map((x) => (Array.isArray(x) ? [x[0], x[1]] : [x.r, x.c]));
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
/** Stable pseudo-random 0..1 for a cell (dice rotation etc). */
export const cellHash = (r, c, salt = 0) => {
  let h = (r * 73856093) ^ (c * 19349663) ^ (salt * 83492791);
  h = Math.imul(h ^ (h >>> 13), 0x5bd1e995);
  h ^= h >>> 15;
  return ((h >>> 0) % 10000) / 10000;
};

export function createGridView(container, opts = {}) {
  if (!container) throw new Error('createGridView: container required');
  const view = {
    rows: Math.max(1, opts.rows | 0 || 15), cols: Math.max(1, opts.cols | 0 || 15),
    kind: KIND_METRICS[opts.kind] ? opts.kind : 'board',
    mode: '2d', opts, container,
    themeId: opts.theme || 'classic', overrides: opts.overrides || null,
    theme: resolveTheme(opts.theme || 'classic', opts.overrides),
    labels: { ...DEFAULT_PREMIUM_LABELS, ...(opts.premiumLabels || {}) },
    cells: [], strokes: new Map(), live: null, cursor: null,
    motion: reducedMotion() ? 0.25 : 1, impl: null, destroyed: false,
  };
  let strokeSeq = 1, modeSeq = 0;
  const alloc = () => { view.cells = Array.from({ length: view.rows }, () => Array.from({ length: view.cols }, () => EMPTY)); };
  alloc();
  const inside = (r, c) => r >= 0 && c >= 0 && r < view.rows && c < view.cols;
  const norm = (d) => {
    if (!d) return EMPTY;
    const o = { ...d };
    o.letter = o.letter == null ? '' : String(o.letter).toUpperCase();
    o.state = o.state || (o.letter ? 'tile' : 'empty');
    return o;
  };
  const redraw = (r, c) => view.impl && view.impl.renderCell(r, c);

  const api = {
    get rows() { return view.rows; }, get cols() { return view.cols; },
    get kind() { return view.kind; }, get mode() { return view.mode; },
    get theme() { return view.theme; }, get el() { return view.impl?.el || null; },
    get cursor() { return view.cursor ? { ...view.cursor } : null; },
    setCell(r, c, data) { if (!inside(r, c)) return; view.cells[r][c] = norm(data); redraw(r, c); },
    updateCell(r, c, patch) { if (!inside(r, c)) return; api.setCell(r, c, { ...view.cells[r][c], ...patch }); },
    getCell(r, c) { return inside(r, c) ? { ...view.cells[r][c] } : null; },
    setAll(rows) {
      for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) view.cells[r][c] = norm(rows?.[r]?.[c]);
      view.impl?.renderAll();
    },
    clear() { alloc(); view.impl?.renderAll(); },
    setSize(rows, cols) {
      rows = Math.max(1, rows | 0); cols = Math.max(1, cols | 0);
      if (rows === view.rows && cols === view.cols) return;
      const old = view.cells; view.rows = rows; view.cols = cols; alloc();
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (old[r]?.[c]) view.cells[r][c] = old[r][c];
      view.strokes.clear(); view.live = null; if (view.cursor && !inside(view.cursor.r, view.cursor.c)) view.cursor = null;
      view.impl?.rebuild();
    },
    animate(name, cells, aopts = {}) {
      if (!view.impl || view.destroyed) return Promise.resolve();
      let list = cells == null ? allLetterCells() : normCells(cells).filter(([r, c]) => inside(r, c));
      return view.impl.animate(name, list, { ...aopts, motion: view.motion }).catch(() => {});
    },
    cellAt(x, y) { return view.impl ? view.impl.cellAt(x, y) : null; },
    cellRect(r, c) { return view.impl && inside(r, c) ? view.impl.cellRect(r, c) : null; },
    addStroke(cells, color, sopts = {}) {
      const id = sopts.id || 's' + strokeSeq++;
      view.strokes.set(id, { cells: normCells(cells), color: color || view.theme.state.found, ...sopts });
      view.impl?.renderStrokes();
      return id;
    },
    removeStroke(id) { view.strokes.delete(id); view.impl?.renderStrokes(); },
    clearStrokes() { view.strokes.clear(); view.impl?.renderStrokes(); },
    setCursor(r, c, dir) {
      view.cursor = r == null || !inside(r, c) ? null : { r, c, dir: dir || view.cursor?.dir || null };
      view.impl?.renderCursor();
    },
    setTheme(id, overrides) {
      if (id) view.themeId = id;
      if (overrides !== undefined) view.overrides = overrides;
      view.theme = resolveTheme(view.themeId, view.overrides);
      view.impl?.setTheme(view.theme);
    },
    setPremiumLabels(map) { view.labels = { ...DEFAULT_PREMIUM_LABELS, ...(map || {}) }; view.impl?.renderAll(); },
    async setMode(mode) {
      mode = mode === '3d' ? '3d' : '2d';
      const my = ++modeSeq;
      if (view.impl && view.mode === mode) return mode;
      let next = null;
      if (mode === '3d') {
        try {
          const mod = await import('./grid3d.js');
          if (my !== modeSeq || view.destroyed) return view.mode;
          next = mod.createGrid3D(view);
        } catch (err) {
          console.warn('Ordjakt: 3D view unavailable, using 2D.', err);
          mode = '2d';
          if (view.impl && view.mode === '2d') { opts.onModeChange?.('2d'); return '2d'; }
        }
      }
      if (!next) next = createGrid2D(view);
      const old = view.impl;
      view.impl = next; view.mode = mode;
      if (old) { input.detach(); old.destroy(); }
      input.attach(next);
      next.renderAll();
      opts.onModeChange?.(mode);
      return mode;
    },
    resetCamera() { view.impl?.resetCamera?.(); },
    resize() { view.impl?.resize(); },
    destroy() {
      view.destroyed = true; input.detach();
      view.impl?.destroy(); view.impl = null;
    },
  };

  function allLetterCells() {
    const out = [];
    for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) if (view.cells[r][c].letter) out.push([r, c]);
    return out;
  }

  // ---------- pointer + keyboard input (shared by 2D and 3D) ----------
  const input = createInput(view, api, inside);
  view.notifyCancel = () => input.cancel();

  const initial = opts.mode === '3d' ? '3d' : '2d';
  // Start in 2D synchronously so the API is usable at once; switch to 3D when loaded.
  view.impl = createGrid2D(view); view.mode = '2d'; input.attach(view.impl); view.impl.renderAll();
  if (initial === '3d') api.setMode('3d');
  return api;
}

function createInput(view, api, inside) {
  const opts = view.opts;
  let el = null, impl = null;
  let drag = null; // {id, start, path, lastX, lastY, moved}
  const touches = new Set();
  const dragMode = () => (opts.onDragSelect ? (opts.straight ? 'straight' : (opts.adjacent ?? view.kind === 'dice') ? 'adjacent' : 'free') : null);
  const same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];

  function setLive(path) {
    view.live = path && path.length ? { cells: path, straight: dragMode() === 'straight' } : null;
    impl?.renderStrokes();
  }
  function straightPath(s, cur) {
    const dr = cur[0] - s[0], dc = cur[1] - s[1];
    if (!dr && !dc) return [s];
    let best = null, bestErr = Infinity, bestN = 0;
    for (const d of opts.directions || DIRS8) {
      const len2 = d[0] * d[0] + d[1] * d[1];
      const proj = (dr * d[0] + dc * d[1]) / len2;
      if (proj <= 0) continue;
      const err = Math.hypot(dr - proj * d[0], dc - proj * d[1]) / Math.max(1, Math.hypot(dr, dc));
      if (err < bestErr) { bestErr = err; best = d; bestN = Math.round(proj); }
    }
    if (!best) return [s];
    const out = [s];
    for (let i = 1; i <= bestN; i++) {
      const r = s[0] + best[0] * i, c = s[1] + best[1] * i;
      if (!inside(r, c)) break;
      out.push([r, c]);
    }
    return out;
  }
  function step(x, y) {
    const mode = dragMode();
    if (mode === 'straight') {
      const cur = impl.cellAt(x, y, 0, true);
      if (cur) drag.path = straightPath(drag.start, cur);
      return;
    }
    const cell = impl.cellAt(x, y, mode === 'adjacent' ? 0.4 : 0);
    if (!cell) return;
    const p = drag.path, last = p[p.length - 1];
    if (same(cell, last)) return;
    if (p.length > 1 && same(cell, p[p.length - 2])) { p.pop(); return; }
    if (p.some((q) => same(q, cell))) return;
    if (mode === 'adjacent' && last && (Math.abs(cell[0] - last[0]) > 1 || Math.abs(cell[1] - last[1]) > 1)) return;
    p.push(cell);
  }
  function onDown(ev) {
    if (ev.pointerType === 'touch') touches.add(ev.pointerId);
    if (touches.size > 1) { cancel(); return; }
    if (ev.button !== 0 || (ev.pointerType === 'mouse' && (ev.ctrlKey || ev.altKey))) return;
    const cell = impl.cellAt(ev.clientX, ev.clientY);
    drag = { id: ev.pointerId, start: cell, path: cell ? [cell] : [], x0: ev.clientX, y0: ev.clientY, lastX: ev.clientX, lastY: ev.clientY, moved: false };
    if (dragMode() && cell) {
      try { el.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
      ev.preventDefault();
    }
  }
  function onMove(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const dist = Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0);
    if (!drag.moved && dist > 6) drag.moved = true;
    if (!dragMode() || !drag.start || !drag.moved) return;
    const before = drag.path.map((p) => p.join(',')).join(';');
    // Sample along the motion so fast swipes do not skip cells.
    const dx = ev.clientX - drag.lastX, dy = ev.clientY - drag.lastY;
    const n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 6));
    for (let i = 1; i <= n; i++) step(drag.lastX + (dx * i) / n, drag.lastY + (dy * i) / n);
    drag.lastX = ev.clientX; drag.lastY = ev.clientY;
    const after = drag.path.map((p) => p.join(',')).join(';');
    if (after !== before) {
      setLive(drag.path);
      opts.onDragSelect(drag.path.map((p) => p.slice()), false);
    }
  }
  function onUp(ev) {
    if (ev.pointerType === 'touch') touches.delete(ev.pointerId);
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    try { el.releasePointerCapture(ev.pointerId); } catch { /* ignore */ }
    if (dragMode() && d.moved && d.path.length > 1) {
      setLive(null);
      opts.onDragSelect(d.path.map((p) => p.slice()), true);
      return;
    }
    if (view.live) setLive(null);
    const cell = impl.cellAt(ev.clientX, ev.clientY);
    if (cell && (!d.moved || same(cell, d.start))) opts.onCell?.(cell[0], cell[1], ev);
  }
  function onCancel(ev) {
    if (ev.pointerType === 'touch') touches.delete(ev.pointerId);
    if (drag && ev.pointerId === drag.id) cancel();
  }
  function cancel() {
    if (!drag) return;
    const had = drag.moved && drag.path.length > 1; drag = null;
    setLive(null);
    if (had) opts.onDragCancel?.();
  }
  function onKey(ev) {
    if (!opts.keyboard) return;
    const k = ev.key; const cur = view.cursor || { r: 0, c: 0 };
    const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[k];
    if (mv) {
      const r = Math.min(view.rows - 1, Math.max(0, cur.r + (view.cursor ? mv[0] : 0)));
      const c = Math.min(view.cols - 1, Math.max(0, cur.c + (view.cursor ? mv[1] : 0)));
      api.setCursor(r, c); opts.onCursor?.(r, c); ev.preventDefault();
    } else if ((k === 'Enter' || k === ' ') && view.cursor) {
      opts.onCell?.(view.cursor.r, view.cursor.c, ev); ev.preventDefault();
    } else if (k === 'Escape') cancel();
  }
  const ctx = (ev) => { if (view.mode === '3d') ev.preventDefault(); };
  return {
    attach(i) {
      impl = i; el = i.el;
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onCancel);
      el.addEventListener('lostpointercapture', onCancel);
      el.addEventListener('keydown', onKey);
      el.addEventListener('contextmenu', ctx);
      if (opts.keyboard) el.tabIndex = 0;
      el.style.touchAction = dragMode() || view.mode === '3d' ? 'none' : 'manipulation';
    },
    detach() {
      if (!el) return;
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onCancel);
      el.removeEventListener('lostpointercapture', onCancel);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('contextmenu', ctx);
      drag = null; touches.clear(); el = null; impl = null;
    },
    cancel,
  };
}

// ======================================================================
// 2D renderer (DOM)
// ======================================================================

const SVGNS = 'http://www.w3.org/2000/svg';
const MULTI_SMALL = (l) => l.length > 1;

function createGrid2D(view) {
  const root = document.createElement('div');
  root.className = 'ogv ogv-2d';
  const stage = document.createElement('div'); stage.className = 'ogv-stage';
  const frame = document.createElement('div'); frame.className = 'ogv-frame';
  const grid = document.createElement('div'); grid.className = 'ogv-grid';
  const svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'ogv-strokes'); svg.setAttribute('aria-hidden', 'true');
  const liveSvg = document.createElementNS(SVGNS, 'svg'); liveSvg.setAttribute('class', 'ogv-strokes ogv-live'); liveSvg.setAttribute('aria-hidden', 'true');
  const cursor = document.createElement('div'); cursor.className = 'ogv-cursor';
  const sheen = document.createElement('div'); sheen.className = 'ogv-sheen';
  frame.append(grid, svg, liveSvg, cursor, sheen); stage.append(frame); root.append(stage);
  root.setAttribute('role', 'grid');
  view.container.append(root);

  let els = []; // els[r][c] = {cell, prem, tile, l, v, sub}
  let m = { cell: 40, gap: 2, frame: 16, gw: 0, gh: 0 };

  function build() {
    const k = view.kind;
    root.className = `ogv ogv-2d k-${k}`;
    applyTheme(root, view.theme);
    root.classList.toggle('th-' + view.theme.id, true);
    grid.textContent = ''; els = [];
    grid.style.gridTemplateColumns = `repeat(${view.cols}, var(--c))`;
    grid.style.gridTemplateRows = `repeat(${view.rows}, var(--c))`;
    const frag = document.createDocumentFragment();
    for (let r = 0; r < view.rows; r++) {
      const row = [];
      for (let c = 0; c < view.cols; c++) {
        const cell = document.createElement('div');
        cell.className = 'ogc'; cell.dataset.r = r; cell.dataset.c = c;
        cell.setAttribute('role', 'gridcell');
        if (k === 'dice') {
          cell.style.setProperty('--rot', `${((cellHash(r, c, 3) - 0.5) * 14).toFixed(1)}deg`);
          cell.style.setProperty('--dx', `${((cellHash(r, c, 5) - 0.5) * 5).toFixed(1)}%`);
          cell.style.setProperty('--dy', `${((cellHash(r, c, 7) - 0.5) * 5).toFixed(1)}%`);
        }
        if (k === 'board' || k === 'dice') cell.style.setProperty('--grain', `${Math.round(cellHash(r, c, 11) * 100)}%`);
        frag.append(cell);
        row.push({ cell, prem: null, tile: null, l: null, v: null, sub: null, key: '' });
      }
      els.push(row);
    }
    grid.append(frag);
    layout();
  }

  function layout() {
    const cs = view.container.getBoundingClientRect();
    let W = view.container.clientWidth || cs.width, H = view.container.clientHeight || cs.height;
    const km = KIND_METRICS[view.kind];
    const totW = view.cols + (view.cols - 1) * km.gap + 2 * km.frame;
    const totH = view.rows + (view.rows - 1) * km.gap + 2 * km.frame;
    if (!W) W = 320;
    let c = W / totW;
    if (H > 8) c = Math.min(c, H / totH);
    if (view.opts.maxCell) c = Math.min(c, view.opts.maxCell);
    c = Math.max(8, Math.floor(c));
    const gap = view.kind === 'paper' ? Math.max(1, Math.round(km.gap * c)) : Math.max(1, Math.round(km.gap * c));
    const fr = Math.round(km.frame * c);
    m = { cell: c, gap, frame: fr, gw: view.cols * c + (view.cols - 1) * gap, gh: view.rows * c + (view.rows - 1) * gap };
    root.style.setProperty('--c', c + 'px');
    root.style.setProperty('--gap', gap + 'px');
    root.style.setProperty('--fr', fr + 'px');
    grid.style.gap = gap + 'px';
    frame.style.padding = fr + 'px';
    for (const s of [svg, liveSvg]) {
      s.setAttribute('viewBox', `0 0 ${m.gw} ${m.gh}`);
      s.style.left = s.style.top = fr + 'px';
      s.style.width = m.gw + 'px'; s.style.height = m.gh + 'px';
    }
    renderStrokes(); renderCursor();
  }

  function center(r, c) { return [c * (m.cell + m.gap) + m.cell / 2, r * (m.cell + m.gap) + m.cell / 2]; }

  function renderCell(r, c, over) {
    const e = els[r]?.[c]; if (!e) return;
    const d = over ? { ...view.cells[r][c], ...over } : view.cells[r][c];
    const k = view.kind;
    const letter = d.letter || '';
    const st = d.state || 'empty';
    const prem = k === 'board' && d.premium ? d.premium : '';
    const showTile = !!letter || k === 'dice';
    let cls = `ogc s-${st}`;
    if (prem) cls += ` p-${prem}`;
    if (letter) cls += ' has-l';
    if (d.owner === 0 || d.owner === 1) cls += ` o-${d.owner}`;
    if (d.blank) cls += ' is-blank';
    if (e.cell.className !== cls) e.cell.className = cls;
    // premium label
    if (prem && !letter) {
      if (!e.prem) { e.prem = document.createElement('span'); e.prem.className = 'ogc-prem'; e.cell.prepend(e.prem); }
      const lab = view.labels[prem] ?? prem;
      if (e.prem.textContent !== lab) e.prem.textContent = lab;
      e.prem.hidden = false;
    } else if (e.prem) e.prem.hidden = true;
    // tile
    if (showTile) {
      if (!e.tile) {
        e.tile = document.createElement('div'); e.tile.className = 'ogt';
        e.l = document.createElement('span'); e.l.className = 'ogt-l';
        e.v = document.createElement('span'); e.v.className = 'ogt-v';
        e.tile.append(e.l, e.v); e.cell.append(e.tile);
      }
      e.tile.hidden = false;
      if (e.l.textContent !== letter) e.l.textContent = letter;
      e.l.classList.toggle('multi', MULTI_SMALL(letter));
      e.l.classList.toggle('ul', k === 'dice' && (letter === 'M' || letter === 'W' || letter === 'N' || letter === 'Z'));
      const showV = d.value != null && d.value !== '' && !d.blank && (k === 'board' || k === 'keys' || k === 'dice');
      const vt = showV ? String(d.value) : '';
      if (e.v.textContent !== vt) e.v.textContent = vt;
    } else if (e.tile) e.tile.hidden = true;
    // sub (corner number)
    const sub = d.sub != null && d.sub !== '' ? String(d.sub) : '';
    if (sub) {
      if (!e.sub) { e.sub = document.createElement('span'); e.sub.className = 'ogc-sub'; e.cell.append(e.sub); }
      if (e.sub.textContent !== sub) e.sub.textContent = sub;
      e.sub.hidden = false;
    } else if (e.sub) e.sub.hidden = true;
    e.cell.setAttribute('aria-label', letter ? `${letter}${d.value ? ' ' + d.value : ''}` : prem || '');
  }

  function renderAll() {
    if (els.length !== view.rows || (els[0] && els[0].length !== view.cols)) build();
    for (let r = 0; r < view.rows; r++) for (let c = 0; c < view.cols; c++) renderCell(r, c);
    renderStrokes(); renderCursor();
  }

  function strokeSvg(target, s, live) {
    const cells = s.cells; if (!cells.length) return;
    const pts = cells.map(([r, c]) => center(r, c));
    const col = s.color || view.theme.state.found;
    const straight = s.straight ?? (cells.length === 2 || isLine(cells));
    const g = document.createElementNS(SVGNS, 'g');
    g.setAttribute('class', live ? 'og-stroke live' : 'og-stroke');
    if (straight) {
      const [x1, y1] = pts[0], [x2, y2] = pts[pts.length - 1];
      const w = m.cell * (s.width || 0.8);
      const len = Math.hypot(x2 - x1, y2 - y1) + w;
      const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
      const rect = document.createElementNS(SVGNS, 'rect');
      rect.setAttribute('x', -w / 2); rect.setAttribute('y', -w / 2);
      rect.setAttribute('width', len); rect.setAttribute('height', w);
      rect.setAttribute('rx', w / 2); rect.setAttribute('ry', w / 2);
      rect.setAttribute('transform', `translate(${x1} ${y1}) rotate(${ang})`);
      rect.setAttribute('fill', col); rect.setAttribute('fill-opacity', live ? 0.3 : 0.34);
      rect.setAttribute('stroke', col); rect.setAttribute('stroke-opacity', 0.9);
      rect.setAttribute('stroke-width', Math.max(1.5, m.cell * 0.05));
      g.append(rect);
    } else {
      const pl = document.createElementNS(SVGNS, 'polyline');
      pl.setAttribute('points', pts.map((p) => p.join(',')).join(' '));
      pl.setAttribute('fill', 'none'); pl.setAttribute('stroke', col);
      pl.setAttribute('stroke-width', m.cell * 0.13); pl.setAttribute('stroke-linecap', 'round');
      pl.setAttribute('stroke-linejoin', 'round'); pl.setAttribute('stroke-opacity', 0.6);
      g.append(pl);
      pts.forEach(([x, y], i) => {
        const ci = document.createElementNS(SVGNS, 'circle');
        ci.setAttribute('cx', x); ci.setAttribute('cy', y);
        ci.setAttribute('r', m.cell * (i === 0 ? 0.13 : 0.09));
        ci.setAttribute('fill', col); ci.setAttribute('fill-opacity', 0.7);
        g.append(ci);
      });
    }
    target.append(g);
  }
  function renderStrokes() {
    svg.textContent = '';
    for (const s of view.strokes.values()) strokeSvg(svg, s, false);
    liveSvg.textContent = '';
    if (view.live) strokeSvg(liveSvg, { ...view.live, color: view.theme.accent, straight: view.live.straight ? true : isLine(view.live.cells) && view.live.cells.length > 1 && !(view.opts.adjacent ?? view.kind === 'dice') }, true);
    // highlight dice under a live path
    for (const row of els) for (const e of row) e.cell.classList.remove('in-path');
    if (view.live && view.kind !== 'paper') for (const [r, c] of view.live.cells) els[r]?.[c]?.cell.classList.add('in-path');
  }

  function renderCursor() {
    const cur = view.cursor;
    if (!cur) { cursor.hidden = true; return; }
    cursor.hidden = false;
    const [x, y] = center(cur.r, cur.c);
    cursor.style.width = cursor.style.height = m.cell + 'px';
    cursor.style.transform = `translate(${m.frame + x - m.cell / 2}px, ${m.frame + y - m.cell / 2}px)`;
    cursor.className = 'ogv-cursor' + (cur.dir ? ' dir-' + cur.dir : '');
  }

  function cellAt(x, y, inner = 0, clamp = false) {
    const b = grid.getBoundingClientRect();
    const sx = b.width ? m.gw / b.width : 1, sy = b.height ? m.gh / b.height : 1; // CSS transforms
    const px = (x - b.left) * sx, py = (y - b.top) * sy;
    const pitch = m.cell + m.gap;
    let c = Math.floor((px + m.gap / 2) / pitch), r = Math.floor((py + m.gap / 2) / pitch);
    if (clamp) { r = Math.max(0, Math.min(view.rows - 1, r)); c = Math.max(0, Math.min(view.cols - 1, c)); }
    if (r < 0 || c < 0 || r >= view.rows || c >= view.cols) return null;
    if (inner) {
      const [cx, cy] = center(r, c);
      if (Math.hypot(px - cx, py - cy) > inner * pitch) return null;
    }
    return [r, c];
  }
  function cellRect(r, c) { return els[r][c].cell.getBoundingClientRect(); }

  // ---------- animations ----------
  const run = (el, kf, o) => {
    if (!el || !el.animate) return Promise.resolve();
    const a = el.animate(kf, o);
    return a.finished.catch(() => {});
  };
  const target = (r, c) => { const e = els[r]?.[c]; return e ? (e.tile && !e.tile.hidden ? e.tile : e.cell) : null; };

  async function animate(name, cells, o) {
    const sp = o.motion ?? 1;
    const dur = (d) => Math.max(1, (o.duration || d) * sp);
    const stag = (d) => (o.stagger ?? d) * sp;
    const jobs = [];
    switch (name) {
      case 'flip': {
        const d = dur(560);
        cells.forEach(([r, c]) => renderCell(r, c, { state: o.from || (view.kind === 'keys' ? 'tile' : view.cells[r][c].letter ? 'tile' : 'empty') }));
        cells.forEach(([r, c], i) => jobs.push((async () => {
          await sleep(i * stag(view.kind === 'keys' ? 280 : 120));
          const el = target(r, c);
          await run(el, [{ transform: 'perspective(600px) rotateX(0deg)' }, { transform: 'perspective(600px) rotateX(90deg)' }], { duration: d / 2, easing: 'ease-in', fill: 'forwards' });
          renderCell(r, c);
          const el2 = target(r, c);
          if (el !== el2) el?.getAnimations?.().forEach((a) => a.cancel());
          const a = el2?.animate([{ transform: 'perspective(600px) rotateX(90deg)' }, { transform: 'perspective(600px) rotateX(0deg)' }], { duration: d / 2, easing: 'ease-out' });
          el?.getAnimations?.().forEach((x) => { if (x !== a) x.cancel(); });
          await a?.finished.catch(() => {});
        })()));
        break;
      }
      case 'drop':
        cells.forEach(([r, c], i) => jobs.push(run(target(r, c), [
          { transform: 'translateY(-150%) scale(1.35) rotate(-8deg)', opacity: 0, filter: 'drop-shadow(0 30px 18px rgba(0,0,0,.35))' },
          { offset: 0.55, transform: 'translateY(4%) scale(.97) rotate(1deg)', opacity: 1, filter: 'drop-shadow(0 0 0 rgba(0,0,0,0))' },
          { offset: 0.75, transform: 'translateY(-7%) scale(1.03) rotate(0deg)' },
          { offset: 0.9, transform: 'translateY(1%) scale(.995)' },
          { transform: 'none', opacity: 1 },
        ], { duration: dur(620), delay: i * stag(70), easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' })));
        break;
      case 'pop':
        cells.forEach(([r, c], i) => jobs.push(run(target(r, c), [
          { transform: 'scale(1)' }, { transform: 'scale(1.14)', offset: 0.4 }, { transform: 'scale(1)' },
        ], { duration: dur(160), delay: i * stag(0), easing: 'ease-out' })));
        break;
      case 'shake': {
        const a = m.cell * 0.14;
        const kf = [0, -a, a, -a * 0.8, a * 0.8, -a * 0.5, a * 0.5, 0].map((x) => ({ transform: `translateX(${x}px)` }));
        if (!cells.length) jobs.push(run(frame, kf, { duration: dur(480), easing: 'ease-in-out' }));
        else cells.forEach(([r, c]) => jobs.push(run(target(r, c), kf, { duration: dur(480), easing: 'ease-in-out' })));
        break;
      }
      case 'glow': {
        const col = o.color || view.theme.state.found;
        cells.forEach(([r, c], i) => jobs.push(run(target(r, c), [
          { transform: 'none', filter: 'brightness(1)', boxShadow: `0 0 0 0 transparent` },
          { offset: 0.35, transform: 'translateY(-8%) scale(1.08)', filter: 'brightness(1.3) saturate(1.2)', boxShadow: `0 0 ${m.cell * 0.18}px ${m.cell * 0.12}px ${col}` },
          { transform: 'none', filter: 'brightness(1)', boxShadow: `0 0 0 0 transparent` },
        ], { duration: dur(700), delay: i * stag(60), easing: 'ease-in-out' })));
        if (cells.length) jobs.push(sweep(cells, col, sp));
        break;
      }
      case 'wave':
        cells.forEach(([r, c], i) => jobs.push(run(target(r, c), [
          { transform: 'none' }, { offset: 0.3, transform: 'translateY(-32%) rotate(-4deg)' },
          { offset: 0.6, transform: 'translateY(4%)' }, { transform: 'none' },
        ], { duration: dur(620), delay: i * stag(70), easing: 'ease-in-out' })));
        break;
      default:
        return;
    }
    await Promise.all(jobs);
  }

  function sweep(cells, col, sp) {
    // A bright band that sweeps across the found word.
    const pts = cells.map(([r, c]) => center(r, c));
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs) - m.cell / 2, x1 = Math.max(...xs) + m.cell / 2;
    const y0 = Math.min(...ys) - m.cell / 2, y1 = Math.max(...ys) + m.cell / 2;
    sheen.style.left = m.frame + x0 + 'px'; sheen.style.top = m.frame + y0 + 'px';
    sheen.style.width = x1 - x0 + 'px'; sheen.style.height = y1 - y0 + 'px';
    sheen.style.setProperty('--sheen', col);
    return run(sheen, [
      { opacity: 0, backgroundPosition: '-150% 0' }, { opacity: 1, offset: 0.2 },
      { opacity: 1, offset: 0.8 }, { opacity: 0, backgroundPosition: '250% 0' },
    ], { duration: Math.max(1, 900 * sp), easing: 'ease-in-out' });
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => layout()) : null;
  ro?.observe(view.container);
  const onWin = () => layout();
  if (!ro) addEventListener('resize', onWin);

  build();
  return {
    el: root, kind: '2d',
    rebuild: () => { build(); renderAll(); },
    renderAll, renderCell, renderStrokes, renderCursor,
    setTheme(th) { root.className = root.className.replace(/\bth-\S+/g, ''); applyTheme(root, th); root.classList.add('th-' + th.id); renderStrokes(); },
    resize: layout, cellAt, cellRect, animate,
    destroy() { ro?.disconnect(); removeEventListener('resize', onWin); root.remove(); },
  };
}

/** True when the cells lie on one straight, evenly spaced line. */
export function isLine(cells) {
  if (cells.length < 2) return true;
  const dr = cells[1][0] - cells[0][0], dc = cells[1][1] - cells[0][1];
  if (Math.abs(dr) > 1 || Math.abs(dc) > 1) return false;
  for (let i = 2; i < cells.length; i++) if (cells[i][0] - cells[i - 1][0] !== dr || cells[i][1] - cells[i - 1][1] !== dc) return false;
  return true;
}
