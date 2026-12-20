// Ordjakt tile rack (Scrabble / Wordfeud / Alfapet).
//
//   import { createRack } from './view/rack.js';
//   const rack = createRack(container, {
//     theme: 'classic', overrides,
//     onDrop(tileIndex, r, c, ev),          // tile dragged onto a board cell
//     onReorder(tiles, order),              // after drag-reorder or shuffle; order[i] = old index of new slot i
//     onSelect(index | -1),                 // click / Enter selection changed
//     getCellAt(clientX, clientY) -> [r,c] | null,   // usually view.cellAt
//     getCellRect(r, c) -> DOMRect,         // optional: drop-target highlight + tile size while dragging
//     canDrop(r, c) -> bool,                // optional: red highlight when false
//     slots: 7,                             // number of slots drawn (tiles beyond grow the rack)
//     maxCell: 72,                          // max tile size in px (rack fits its container width)
//     label: (tile) => 'A, 1 point',        // optional aria-label builder (i18n)
//   });
//   rack.set([{letter:'A', value:1}, {letter:'', value:0, blank:true}, ...]);
//   rack.tiles; rack.selected; rack.select(i); rack.markUsed(i, true); rack.isUsed(i);
//   await rack.shuffle(); rack.setTheme(id, overrides); rack.resize(); rack.destroy();
//
// Blank tiles show an empty face; the game UI asks for the letter after onDrop.

import { applyTheme, resolveTheme } from '../themes.js';

export function createRack(container, opts = {}) {
  const root = document.createElement('div');
  root.className = 'ogr';
  root.setAttribute('role', 'listbox');
  root.setAttribute('aria-orientation', 'horizontal');
  const bar = document.createElement('div'); bar.className = 'ogr-bar';
  root.append(bar);
  container.append(root);

  let theme = resolveTheme(opts.theme || 'classic', opts.overrides);
  let tiles = [], used = [], selected = -1, slotsEls = [], tileEls = [];
  let drag = null, floatEl = null, targetEl = null, destroyed = false;

  function setTheme(id, overrides) {
    theme = resolveTheme(id || theme.id, overrides ?? opts.overrides);
    root.className = root.className.replace(/\bth-\S+/g, '').trim();
    applyTheme(root, theme); root.classList.add('th-' + theme.id);
  }
  setTheme(opts.theme || 'classic', opts.overrides);

  function size() {
    const n = Math.max(opts.slots || 7, tiles.length);
    const W = container.clientWidth || root.clientWidth || 360;
    let c = Math.floor((W - 8) / (n * 1.1 + 0.6));
    c = Math.max(28, Math.min(opts.maxCell || 72, c));
    root.style.setProperty('--c', c + 'px');
    return c;
  }

  function tileHTML(el, t) {
    el.textContent = '';
    const l = document.createElement('span'); l.className = 'ogt-l'; l.textContent = t.blank ? '' : (t.letter || '').toUpperCase();
    if ((t.letter || '').length > 1) l.classList.add('multi');
    const v = document.createElement('span'); v.className = 'ogt-v'; v.textContent = t.blank || !t.value ? (t.blank ? '' : String(t.value ?? '')) : String(t.value);
    el.append(l, v);
    el.classList.toggle('blank', !!t.blank);
  }

  function render() {
    bar.textContent = ''; slotsEls = []; tileEls = [];
    const n = Math.max(opts.slots || 7, tiles.length);
    for (let i = 0; i < n; i++) {
      const slot = document.createElement('div'); slot.className = 'ogr-slot';
      bar.append(slot); slotsEls.push(slot);
      if (i >= tiles.length) { slot.classList.add('empty'); continue; }
      const t = tiles[i];
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'ogr-tile'; el.dataset.i = i;
      el.setAttribute('role', 'option');
      el.setAttribute('aria-label', opts.label ? opts.label(t) : `${t.blank ? '?' : t.letter} ${t.value ?? ''}`.trim());
      tileHTML(el, t);
      el.classList.toggle('used', !!used[i]);
      el.classList.toggle('sel', i === selected);
      el.setAttribute('aria-selected', String(i === selected));
      slot.classList.toggle('used', !!used[i]);
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('keydown', onKey);
      slot.append(el); tileEls.push(el);
    }
    size();
  }

  function select(i) {
    selected = i == null || i < 0 || i >= tiles.length || used[i] ? -1 : i;
    tileEls.forEach((el, j) => { el.classList.toggle('sel', j === selected); el.setAttribute('aria-selected', String(j === selected)); });
    opts.onSelect?.(selected);
  }

  function onKey(ev) {
    const i = +ev.currentTarget.dataset.i;
    if (ev.key === 'Enter' || ev.key === ' ') { select(selected === i ? -1 : i); ev.preventDefault(); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowRight') {
      const d = ev.key === 'ArrowLeft' ? -1 : 1;
      for (let j = i + d; j >= 0 && j < tileEls.length; j += d) if (!used[j]) { tileEls[j].focus(); break; }
      ev.preventDefault();
    }
  }

  // ---------------- drag ----------------
  function onDown(ev) {
    if (ev.button !== 0 && ev.pointerType === 'mouse') return;
    const el = ev.currentTarget; const i = +el.dataset.i;
    if (used[i]) return;
    ev.preventDefault();
    el.setPointerCapture?.(ev.pointerId);
    const r = el.getBoundingClientRect();
    drag = { i, el, id: ev.pointerId, x0: ev.clientX, y0: ev.clientY, ox: ev.clientX - r.left - r.width / 2, oy: ev.clientY - r.top - r.height / 2, w: r.width, moved: false, cell: null, insert: i };
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
  }
  function startFloat() {
    floatEl = document.createElement('div'); floatEl.className = 'ogr-float';
    applyTheme(floatEl, theme); floatEl.classList.add('th-' + theme.id);
    floatEl.style.setProperty('--c', root.style.getPropertyValue('--c'));
    const t = document.createElement('div'); t.className = 'ogr-tile'; tileHTML(t, tiles[drag.i]);
    floatEl.append(t);
    floatEl.style.width = floatEl.style.height = drag.w + 'px';
    document.body.append(floatEl);
    drag.el.classList.add('ghost');
    targetEl = document.createElement('div'); targetEl.className = 'ogr-target'; targetEl.hidden = true;
    document.body.append(targetEl);
  }
  function onMove(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    if (!drag.moved) {
      if (Math.hypot(ev.clientX - drag.x0, ev.clientY - drag.y0) < 6) return;
      drag.moved = true; startFloat();
    }
    let w = drag.w, scale = 1.12;
    const cell = opts.getCellAt ? opts.getCellAt(ev.clientX, ev.clientY) : null;
    const overRack = pointInRect(ev.clientX, ev.clientY, bar.getBoundingClientRect(), 20);
    drag.cell = !overRack && cell ? cell : null;
    if (drag.cell && opts.getCellRect) {
      const cr = opts.getCellRect(drag.cell[0], drag.cell[1]);
      if (cr) {
        targetEl.hidden = false;
        Object.assign(targetEl.style, { left: cr.left + 'px', top: cr.top + 'px', width: cr.width + 'px', height: cr.height + 'px' });
        targetEl.classList.toggle('bad', opts.canDrop ? !opts.canDrop(drag.cell[0], drag.cell[1]) : false);
        w = Math.max(24, cr.width); scale = 1.08;
      }
    } else if (targetEl) targetEl.hidden = true;
    floatEl.style.width = floatEl.style.height = w + 'px';
    floatEl.style.setProperty('--c', w + 'px');
    const tilt = Math.max(-12, Math.min(12, (ev.movementX || 0) * 0.8));
    floatEl.style.transform = `translate(${ev.clientX - w / 2}px, ${ev.clientY - w / 2}px) scale(${scale}) rotate(${tilt}deg)`;
    // reorder preview inside the rack
    if (overRack) {
      const idx = insertIndex(ev.clientX);
      if (idx !== drag.insert) { drag.insert = idx; previewReorder(drag.i, idx); }
    } else if (drag.insert !== drag.i) { drag.insert = drag.i; previewReorder(drag.i, drag.i); }
  }
  function insertIndex(x) {
    let best = drag.i, bd = Infinity;
    slotsEls.forEach((s, j) => {
      if (j >= tiles.length) return;
      const r = s.getBoundingClientRect(); const d = Math.abs(x - (r.left + r.width / 2));
      if (d < bd) { bd = d; best = j; }
    });
    return best;
  }
  function previewReorder(from, to) {
    const pitch = slotsEls[1] ? slotsEls[1].getBoundingClientRect().left - slotsEls[0].getBoundingClientRect().left : 0;
    tileEls.forEach((el, j) => {
      if (j === from) return;
      let shift = 0;
      if (from < to && j > from && j <= to) shift = -pitch;
      if (from > to && j < from && j >= to) shift = pitch;
      el.style.translate = shift ? `${shift}px 0` : '';
    });
  }
  function cleanupDrag() {
    if (!drag) return;
    drag.el.removeEventListener('pointermove', onMove);
    drag.el.removeEventListener('pointerup', onUp);
    drag.el.removeEventListener('pointercancel', onUp);
    drag.el.classList.remove('ghost');
    tileEls.forEach((el) => { el.style.translate = ''; });
    targetEl?.remove(); targetEl = null;
    drag = null;
  }
  function onUp(ev) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag;
    if (!d.moved) { cleanupDrag(); select(selected === d.i ? -1 : d.i); return; }
    const fl = floatEl; floatEl = null;
    if (ev.type !== 'pointercancel' && d.cell && (!opts.canDrop || opts.canDrop(d.cell[0], d.cell[1]))) {
      cleanupDrag(); fl?.remove();
      if (selected === d.i) select(-1);
      opts.onDrop?.(d.i, d.cell[0], d.cell[1], ev);
      return;
    }
    if (ev.type !== 'pointercancel' && d.insert !== d.i) {
      cleanupDrag(); fl?.remove();
      const order = tiles.map((_, j) => j);
      order.splice(d.insert, 0, order.splice(d.i, 1)[0]);
      applyOrder(order);
      return;
    }
    // fly back home
    const home = d.el.getBoundingClientRect();
    cleanupDrag();
    if (fl) {
      const a = fl.animate([{ transform: fl.style.transform }, { transform: `translate(${home.left}px, ${home.top}px) scale(1)`, width: home.width + 'px', height: home.height + 'px' }], { duration: 220, easing: 'cubic-bezier(.3,.8,.4,1)' });
      a.finished.catch(() => {}).then(() => fl.remove());
    }
  }

  function applyOrder(order) {
    const sel = selected >= 0 ? order.indexOf(selected) : -1;
    tiles = order.map((j) => tiles[j]); used = order.map((j) => used[j]);
    selected = sel;
    render();
    opts.onReorder?.(tiles.slice(), order);
  }

  async function shuffle() {
    if (tiles.length < 2) return;
    const before = tileEls.map((el) => el.getBoundingClientRect());
    const order = tiles.map((_, j) => j);
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]];
    }
    if (order.every((v, i) => v === i)) order.push(order.shift());
    applyOrder(order);
    const jobs = tileEls.map((el, j) => {
      const from = before[order[j]], to = el.getBoundingClientRect();
      const dx = from.left - to.left, lift = -(to.height * (0.5 + Math.random() * 0.4));
      return el.animate([
        { transform: `translate(${dx}px, 0) rotate(0deg)` },
        { offset: 0.5, transform: `translate(${dx / 2}px, ${lift}px) rotate(${(Math.random() - 0.5) * 30}deg)` },
        { transform: 'translate(0,0) rotateX(8deg)' },
      ], { duration: 420 + j * 25, easing: 'cubic-bezier(.4,.1,.3,1)' }).finished.catch(() => {});
    });
    await Promise.all(jobs);
  }

  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => size()) : null;
  ro?.observe(container);

  const api = {
    el: root,
    get tiles() { return tiles.slice(); },
    get selected() { return selected; },
    set(list) { tiles = (list || []).map((t) => ({ ...t })); used = tiles.map(() => false); selected = -1; render(); },
    select,
    markUsed(i, v = true) {
      if (i < 0 || i >= tiles.length) return;
      used[i] = !!v;
      if (v && selected === i) select(-1);
      tileEls[i]?.classList.toggle('used', !!v);
      slotsEls[i]?.classList.toggle('used', !!v);
      if (!v && tileEls[i]) tileEls[i].animate([{ transform: 'translateY(-60%) scale(1.1)', opacity: 0 }, { transform: 'rotateX(8deg)', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.3,.8,.4,1)' });
    },
    isUsed: (i) => !!used[i],
    unuseAll() { used = tiles.map(() => false); render(); },
    shuffle,
    tileRect: (i) => tileEls[i]?.getBoundingClientRect() || null,
    setTheme, resize: size,
    destroy() {
      if (destroyed) return; destroyed = true;
      cleanupDrag(); floatEl?.remove(); ro?.disconnect(); root.remove();
    },
  };
  render();
  return api;
}

function pointInRect(x, y, r, pad = 0) {
  return x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad;
}
