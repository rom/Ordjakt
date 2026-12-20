// Ordjakt scene backgrounds (CONTRACTS section 4).
//
//   const sc = createScene('cafe', { animate: true, quality: 'high' });
//   container.append(sc.el);
//   sc.setMood('calm' | 'tense' | 'victory' | 'defeat'); sc.pulse(); sc.destroy();
//
// Every scene is a layered SVG illustration drawn in a 1920x1080 design
// frame. The art extends well beyond that frame, and the viewBox adapts to
// the container's aspect ratio (portrait phones see more floor and sky,
// ultra-wide screens see more of the sides) so nothing important is cut.
// Layers carry a depth factor and drift with pointer movement and time
// (parallax); ambient motion is CSS keyframes (scenes.css) plus one
// requestAnimationFrame loop for particles that pauses when the tab is
// hidden. quality:'low' drops blur filters and most particles (phones,
// TVs); prefers-reduced-motion freezes everything.

import { Rng } from '../core/rng.js';
import { Ctx, f } from './scenelib.js';
import { DEFS_A } from './scenes-a.js';
import { DEFS_B } from './scenes-b.js';
import { DEFS_C } from './scenes-c.js';

const DEFS = { ...DEFS_A, ...DEFS_B, ...DEFS_C };

export const SCENES = ['paper', 'club', 'garden', 'cafe', 'gameroom', 'livingroom', 'beach', 'woods', 'jungle', 'lounge', 'office', 'train', 'boss1', 'boss2', 'boss3', 'boss4'];

const NS = 'http://www.w3.org/2000/svg';
const W = 1920, H = 1080;
let uid = 0;

function build(id, quality, withParticles) {
  const prefix = `sc${(++uid).toString(36)}`;
  const ctx = new Ctx(prefix, quality, new Rng('scene:' + id));
  const def = DEFS[id] || DEFS.paper;
  const out = def(ctx);
  const layers = out.layers.map((l, i) => `<g class="sc-layer${l.cls ? ' ' + l.cls : ''}" data-i="${i}" data-d="${l.d ?? 0}">${l.svg}</g>`).join('');
  const markup = `<defs>${ctx.defs.join('')}</defs><g class="sc-world">${layers}</g>`;
  return { ctx, out, markup, prefix, withParticles };
}

/** Aspect-adaptive viewBox (see header). */
function viewBoxFor(w, h) {
  const a = w > 0 && h > 0 ? w / h : 16 / 9;
  let vw, vh;
  if (a >= 16 / 9) { vh = H; vw = Math.min(H * a, 2600); }
  else { vh = Math.min(W / a, 1620); vw = vh * a; }
  const x = W / 2 - vw / 2, y = H / 2 - vh / 2;
  return [x, y, vw, vh];
}

export function createScene(id, { animate = true, quality = 'high' } = {}) {
  const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = animate && !reduced;
  const low = quality === 'low';
  const b = build(id, quality, live);

  const el = document.createElement('div');
  el.className = `sc-root sc-id-${id}${live ? '' : ' sc-still'}${low ? ' sc-low' : ''}`;
  el.dataset.mood = 'calm';
  el.innerHTML = `<svg class="sc-svg" xmlns="${NS}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">${b.markup}<g class="sc-fxg"></g></svg>` +
    `<div class="sc-grade"></div><div class="sc-vignette"></div><div class="sc-glowfx"></div><div class="sc-flash"></div>`;
  const svg = el.firstChild;
  const layerEls = [...svg.querySelectorAll('.sc-layer')];
  const fxg = svg.querySelector('.sc-fxg');
  let vb = [0, 0, W, H];

  const applyVB = () => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return;
    vb = viewBoxFor(r.width, r.height);
    svg.setAttribute('viewBox', vb.map((v) => f(v)).join(' '));
  };
  let ro = null;
  if (typeof ResizeObserver === 'function') { ro = new ResizeObserver(applyVB); ro.observe(el); }
  requestAnimationFrame(applyVB);

  // ---- particles ----
  const rng = new Rng('p:' + id);
  const systems = [];
  if (live) {
    for (const spec of b.out.particles || []) {
      const n = Math.round((low ? (spec.nLow ?? spec.n * 0.3) : spec.n));
      if (n <= 0) continue;
      const host = layerEls[spec.layer ?? layerEls.length - 1];
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'sc-pg');
      host.appendChild(g);
      systems.push(makeSystem(spec, n, g, rng, b.ctx));
    }
  }
  const extra = []; // temporary systems (confetti)

  // ---- pointer parallax ----
  let px = 0, py = 0, tx = 0, ty = 0;
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    if (!r.width) return;
    tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
  };
  if (live) window.addEventListener('pointermove', onMove, { passive: true });

  const depths = layerEls.map((l) => parseFloat(l.dataset.d) || 0);
  let raf = 0, last = 0, t0 = performance.now(), dead = false;
  const tick = b.out.tick;
  const frame = (now) => {
    raf = 0;
    if (dead) return;
    const dt = Math.min(0.05, (now - (last || now)) / 1000);
    last = now;
    const t = (now - t0) / 1000;
    px += (tx - px) * Math.min(1, dt * 2.5);
    py += (ty - py) * Math.min(1, dt * 2.5);
    for (let i = 0; i < layerEls.length; i++) {
      const d = depths[i];
      if (!d) continue;
      const ox = -px * d * 34 + Math.sin(t * 0.13 + i) * d * 7;
      const oy = -py * d * 16 + Math.cos(t * 0.11 + i * 1.7) * d * 4;
      layerEls[i].setAttribute('transform', `translate(${f(ox)} ${f(oy)})`);
    }
    for (const s of systems) s.update(dt, t, vb);
    for (let i = extra.length - 1; i >= 0; i--) if (!extra[i].update(dt, t, vb)) { extra[i].g.remove(); extra.splice(i, 1); }
    if (tick) tick(t, dt, api);
    if (!document.hidden) raf = requestAnimationFrame(frame);
  };
  const start = () => { if (live && !raf && !dead && !document.hidden) { last = 0; raf = requestAnimationFrame(frame); } };
  const onVis = () => { if (document.hidden) { if (raf) cancelAnimationFrame(raf); raf = 0; } else start(); };
  document.addEventListener('visibilitychange', onVis);
  start();

  let pulseTimer = 0;
  const api = {
    el, id,
    svg,
    get viewBox() { return vb.slice(); },
    setMood(mood) {
      const m = ['calm', 'tense', 'victory', 'defeat'].includes(mood) ? mood : 'calm';
      const prev = el.dataset.mood;
      el.dataset.mood = m;
      if (m === 'victory' && prev !== 'victory') api.confetti();
    },
    pulse() {
      el.classList.remove('sc-pulsing');
      void el.offsetWidth;
      el.classList.add('sc-pulsing');
      clearTimeout(pulseTimer);
      pulseTimer = setTimeout(() => el.classList.remove('sc-pulsing'), 700);
    },
    confetti(n = low ? 50 : 140) {
      if (!live) return;
      const g = document.createElementNS(NS, 'g');
      fxg.appendChild(g);
      extra.push(makeConfetti(g, n, rng, vb));
      start();
    },
    destroy() {
      dead = true;
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(pulseTimer);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('visibilitychange', onVis);
      if (ro) ro.disconnect();
      if (b.out.destroy) b.out.destroy();
      el.remove();
    },
    /** internal: used by tick functions */
    flash(ms = 180, op = 0.6) {
      const fl = el.querySelector('.sc-flash');
      if (fl.animate) fl.animate([{ opacity: op }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
    },
    query(sel) { return svg.querySelector(sel); },
  };
  return api;
}

/** Small static thumbnail (an <svg> element) for menus. */
export function sceneThumb(id) {
  const b = build(id, 'low', false);
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 1920 1080');
  s.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  s.setAttribute('class', 'sc-thumb');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = b.markup;
  return s;
}

/** Same as sceneThumb but as markup string. */
export function sceneThumbMarkup(id) {
  return sceneThumb(id).outerHTML;
}

// ---------------------------------------------------------------------------
// Particle systems

function el(tag, attrs) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  return e;
}

const GLYPHS = 'AÄÅBCDEFGHIJKLMNOÖPQRSTUVWXYZΑΒΓΔΘΛΞΠΣΦΨΩБДЖЗИЛФЦЧШЯאבגדהשת文字語言書詩あいうえおかきアイウエオ한글ابجدهوزअआकखगঅআกขᚠᚢᚦ';

function makeSystem(spec, n, g, rng, ctx) {
  const [ax, ay, aw, ah] = spec.area || [0, 0, W, H];
  const sizes = spec.size || [2, 5];
  const colors = spec.colors || ['#fff'];
  const kind = spec.kind;
  const ps = [];
  const rr = (a, b) => a + rng.next() * (b - a);
  for (let i = 0; i < n; i++) {
    const p = { x: rr(ax, ax + aw), y: rr(ay, ay + ah), s: rr(sizes[0], sizes[1]), ph: rr(0, Math.PI * 2), sp: rr(0.6, 1.4), rot: rr(0, 360), vr: rr(-90, 90), c: colors[i % colors.length], life: rr(0, 1) };
    let e;
    switch (kind) {
      case 'leaf': {
        e = el('path', { d: 'M0 -1C.6 -.6 .6 .4 0 1C-.6 .4 -.6 -.6 0 -1Z', fill: p.c });
        break;
      }
      case 'sheet': case 'page': {
        e = el('g', {});
        e.appendChild(el('rect', { x: -1, y: -1.3, width: 2, height: 2.6, fill: p.c, rx: 0.05 }));
        for (let k = 0; k < 5; k++) e.appendChild(el('rect', { x: -0.75, y: -0.9 + k * 0.42, width: 1.3 - (k === 4 ? 0.6 : 0), height: 0.1, fill: '#555', opacity: 0.45 }));
        break;
      }
      case 'ink': case 'rain': {
        e = el('line', { x1: 0, y1: 0, x2: -0.12, y2: 1, stroke: p.c, 'stroke-width': 0.08, 'stroke-linecap': 'round' });
        break;
      }
      case 'glyph': case 'orbit': case 'float': {
        e = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', fill: p.c, 'font-family': 'Georgia, serif', 'font-weight': 700, 'font-size': 1 });
        e.textContent = spec.text ? spec.text[i % spec.text.length] : GLYPHS[Math.floor(rng.next() * GLYPHS.length)];
        if (spec.glow && !ctx.low) e.setAttribute('style', `filter:drop-shadow(0 0 .25px ${spec.glow})`);
        p.a = rr(0, Math.PI * 2);
        p.rad = rr(spec.radius?.[0] ?? 300, spec.radius?.[1] ?? 700);
        break;
      }
      case 'butterfly': {
        e = el('g', {});
        const w1 = el('g', {});
        w1.appendChild(el('path', { d: 'M0 0C-.6 -1.2 -1.6 -1 -1.3 -.2C-1.1 .3 -.4 .2 0 0Z', fill: p.c }));
        w1.appendChild(el('path', { d: 'M0 0C-.8 .4 -1 1.1 -.5 1C-.2 .9 0 .4 0 0Z', fill: p.c, opacity: 0.85 }));
        const w2 = w1.cloneNode(true); w2.setAttribute('transform', 'scale(-1 1)');
        const wings = el('g', { class: 'bf-w' }); wings.appendChild(w1); wings.appendChild(w2);
        e.appendChild(wings);
        e.appendChild(el('ellipse', { rx: 0.08, ry: 0.5, fill: '#222' }));
        p.wings = wings; p.hd = rr(0, Math.PI * 2);
        break;
      }
      case 'gull': {
        e = el('path', { d: 'M-1 0Q-.5 -.5 0 0Q.5 -.5 1 0', fill: 'none', stroke: p.c, 'stroke-width': 0.12, 'stroke-linecap': 'round' });
        break;
      }
      case 'parrot': {
        e = el('g', {});
        e.appendChild(el('ellipse', { rx: 1, ry: 0.35, fill: p.c }));
        e.appendChild(el('path', { d: 'M-1 0L-2.2 -.2L-2.2 .25Z', fill: spec.tail || '#1d5fd1' }));
        e.appendChild(el('circle', { cx: 0.95, cy: -0.1, r: 0.3, fill: p.c }));
        e.appendChild(el('path', { d: 'M1.2 -.15L1.5 0L1.2 .1Z', fill: '#f5d142' }));
        const wing = el('path', { d: 'M-.3 0L.4 0L0 -1.4Z', fill: spec.wing || '#ffcc33', class: 'pw' });
        e.appendChild(wing); p.wing = wing;
        break;
      }
      case 'star': case 'sparkle': {
        e = el('path', { d: 'M0 -1L.18 -.18L1 0L.18 .18L0 1L-.18 .18L-1 0L-.18 -.18Z', fill: p.c });
        break;
      }
      case 'confetti': break;
      default: { // dust, snow, firefly, bokeh, ember, haze, bubble
        const fill = (kind === 'dust' || kind === 'snow' || kind === 'ember') && !spec.soft ? p.c : ctx.glow(p.c, 1, kind === 'bokeh' ? 0.7 : 0.4);
        e = el('circle', { r: 1, fill });
        if (kind === 'bokeh' && spec.ring) e.setAttribute('stroke', p.c), e.setAttribute('stroke-opacity', 0.35), e.setAttribute('stroke-width', 0.04);
      }
    }
    p.e = e;
    g.appendChild(e);
    ps.push(p);
  }
  const wrap = (p, m = 20) => {
    if (p.x < ax - m) p.x += aw + 2 * m; else if (p.x > ax + aw + m) p.x -= aw + 2 * m;
    if (p.y < ay - m) p.y += ah + 2 * m; else if (p.y > ay + ah + m) p.y -= ah + 2 * m;
  };
  const sp = spec.speed ?? 1;
  const cx = spec.center?.[0] ?? ax + aw / 2, cy = spec.center?.[1] ?? ay + ah / 2;
  return {
    g,
    update(dt, t) {
      for (const p of ps) {
        let tr, op = null;
        switch (kind) {
          case 'dust':
            p.x += Math.sin(t * 0.3 * p.sp + p.ph) * 6 * dt * sp + 4 * dt * sp;
            p.y += Math.cos(t * 0.25 * p.sp + p.ph) * 5 * dt * sp - 2 * dt * sp;
            wrap(p);
            op = (0.35 + 0.65 * Math.abs(Math.sin(t * 0.8 * p.sp + p.ph))) * (spec.opacity ?? 0.8);
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            break;
          case 'snow':
            p.y += 50 * p.sp * dt * sp; p.x += Math.sin(t * p.sp + p.ph) * 18 * dt;
            wrap(p);
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            op = spec.opacity ?? 0.9;
            break;
          case 'leaf':
            p.y += 60 * p.sp * dt * sp; p.x += (Math.sin(t * 1.3 * p.sp + p.ph) * 50 + (spec.wind ?? 20)) * dt;
            p.rot += p.vr * dt;
            wrap(p, 40);
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(p.s * Math.cos(t * 2 * p.sp + p.ph))} ${f(p.s)})`;
            break;
          case 'firefly': {
            p.x += Math.cos(t * 0.5 * p.sp + p.ph) * 25 * dt; p.y += Math.sin(t * 0.7 * p.sp + p.ph * 2) * 18 * dt;
            wrap(p);
            const pulse = Math.max(0, Math.sin(t * 1.6 * p.sp + p.ph));
            op = pulse * pulse;
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s * (0.6 + 0.4 * pulse))})`;
            break;
          }
          case 'bokeh': case 'haze':
            p.x += (spec.drift ?? 6) * p.sp * dt; p.y += Math.sin(t * 0.2 + p.ph) * 3 * dt;
            wrap(p, p.s);
            op = (spec.opacity ?? 0.35) * (0.5 + 0.5 * Math.sin(t * 0.4 * p.sp + p.ph));
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            break;
          case 'ember':
            p.life += dt * 0.25 * p.sp;
            if (p.life > 1) { p.life = 0; p.x = ax + rng.next() * aw; p.y = ay + ah; }
            p.y -= 70 * p.sp * dt * sp; p.x += Math.sin(t * 2 * p.sp + p.ph) * 30 * dt + (spec.wind ?? 0) * dt;
            op = Math.sin(p.life * Math.PI) * (0.6 + 0.4 * Math.sin(t * 9 + p.ph));
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s * (1 - p.life * 0.5))})`;
            break;
          case 'ink': case 'rain':
            p.y += (kind === 'rain' ? 1300 : 700) * p.sp * dt; p.x += (spec.wind ?? -120) * dt;
            wrap(p, 60);
            op = spec.opacity ?? 0.6;
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            break;
          case 'sheet':
            p.x += (spec.vx ?? 160) * p.sp * dt; p.y += Math.sin(t * 0.9 * p.sp + p.ph) * 60 * dt + (spec.vy ?? 10) * dt;
            p.rot += p.vr * dt;
            wrap(p, 80);
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(p.s * Math.cos(t * 1.7 * p.sp + p.ph))} ${f(p.s)})`;
            break;
          case 'page':
            p.y -= 18 * p.sp * dt * sp; p.x += Math.sin(t * 0.5 * p.sp + p.ph) * 22 * dt;
            p.rot = Math.sin(t * 0.4 * p.sp + p.ph) * 25;
            wrap(p, 80);
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(p.s * (0.75 + 0.25 * Math.cos(t * 0.8 + p.ph)))} ${f(p.s)})`;
            op = spec.opacity ?? 0.85;
            break;
          case 'float':
            p.y -= 14 * p.sp * dt * sp; p.x += Math.sin(t * 0.6 * p.sp + p.ph) * 14 * dt;
            wrap(p, 60);
            op = (spec.opacity ?? 0.8) * (0.5 + 0.5 * Math.sin(t * 0.9 * p.sp + p.ph));
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(Math.sin(t * 0.5 + p.ph) * 20)}) scale(${f(p.s)})`;
            break;
          case 'orbit': case 'glyph': {
            p.a += (spec.omega ?? 0.15) * p.sp * dt * (kind === 'glyph' ? 1 : 1);
            const tilt = spec.tilt ?? 0.28;
            const x = cx + Math.cos(p.a) * p.rad, y = cy + Math.sin(p.a) * p.rad * tilt + (p.ph - 3) * (spec.spread ?? 20);
            const depth = Math.sin(p.a); // + in front
            const sc = p.s * (0.7 + 0.3 * (depth + 1) / 2);
            op = (spec.opacity ?? 0.9) * (0.35 + 0.65 * (depth + 1) / 2);
            tr = `translate(${f(x)} ${f(y)}) scale(${f(sc)})`;
            break;
          }
          case 'star':
            op = (spec.opacity ?? 1) * (0.25 + 0.75 * Math.abs(Math.sin(t * 0.9 * p.sp + p.ph)));
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            break;
          case 'sparkle': {
            p.life += dt * 0.7 * p.sp;
            if (p.life > 1) { p.life = 0; p.x = ax + rng.next() * aw; p.y = ay + rng.next() * ah; }
            const k = Math.sin(p.life * Math.PI);
            op = k * (spec.opacity ?? 1);
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.life * 90)}) scale(${f(p.s * k)})`;
            break;
          }
          case 'butterfly': {
            p.hd += Math.sin(t * 0.7 * p.sp + p.ph) * 1.2 * dt;
            p.x += Math.cos(p.hd) * 45 * dt * sp; p.y += Math.sin(p.hd) * 30 * dt * sp + Math.sin(t * 6 + p.ph) * 20 * dt;
            if (p.x < ax || p.x > ax + aw || p.y < ay || p.y > ay + ah) p.hd += Math.PI * dt * 2;
            p.x = Math.max(ax - 30, Math.min(ax + aw + 30, p.x)); p.y = Math.max(ay - 30, Math.min(ay + ah + 30, p.y));
            p.wings.setAttribute('transform', `scale(${f(0.25 + 0.75 * Math.abs(Math.cos(t * 11 * p.sp + p.ph)))} 1)`);
            tr = `translate(${f(p.x)} ${f(p.y)}) rotate(${f(Math.cos(p.hd) * 20)}) scale(${f(p.s)})`;
            break;
          }
          case 'gull':
            p.x += (spec.vx ?? 70) * p.sp * dt; p.y += Math.sin(t * 0.5 + p.ph) * 10 * dt;
            wrap(p, 100);
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)} ${f(p.s * (0.5 + 0.7 * Math.abs(Math.sin(t * 3 * p.sp + p.ph))))})`;
            break;
          case 'parrot':
            p.x += (spec.vx ?? 160) * p.sp * dt; p.y += Math.sin(t * 1.2 + p.ph) * 30 * dt;
            wrap(p, 300);
            p.wing.setAttribute('transform', `scale(1 ${f(Math.sin(t * 14 * p.sp + p.ph))})`);
            tr = `translate(${f(p.x)} ${f(p.y)}) scale(${f(p.s)})`;
            break;
        }
        if (tr) p.e.setAttribute('transform', tr);
        if (op !== null) p.e.setAttribute('opacity', f(Math.max(0, op) * 100) / 100);
      }
    },
  };
}

const CONFETTI = ['#ffcf3f', '#ff5a5f', '#3ec1d3', '#7bd389', '#b28dff', '#ff9f1c', '#ffffff'];
function makeConfetti(g, n, rng, vb) {
  const [vx, vy, vw] = vb;
  const ps = [];
  for (let i = 0; i < n; i++) {
    const big = rng.next() < 0.3;
    const e = big ? el('rect', { x: -14, y: -14, width: 28, height: 28, rx: 4, fill: '#f3e2bd', stroke: '#b98d4a', 'stroke-width': 2 }) : el('rect', { x: -6, y: -10, width: 12, height: 20, fill: CONFETTI[i % CONFETTI.length] });
    let node = e;
    if (big) {
      node = el('g', {});
      node.appendChild(e);
      const tx = el('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-size': 20, 'font-weight': 800, fill: '#3b2a12', 'font-family': 'Georgia, serif' });
      tx.textContent = 'ORDJAKTWIN!'[i % 10];
      node.appendChild(tx);
    }
    g.appendChild(node);
    const fromLeft = i % 2 === 0;
    ps.push({ e: node, x: fromLeft ? vx + 40 : vx + vw - 40, y: vy + vb[3] * 0.85, vx: (fromLeft ? 1 : -1) * (250 + rng.next() * 700), vy: -(900 + rng.next() * 900), rot: rng.next() * 360, vr: (rng.next() - 0.5) * 900, ph: rng.next() * 6 });
  }
  let age = 0;
  return {
    g,
    update(dt, t) {
      age += dt;
      for (const p of ps) {
        p.vy += 900 * dt; p.vx *= 1 - 1.2 * dt; p.vy = Math.min(p.vy, 260);
        p.x += (p.vx + Math.sin(t * 4 + p.ph) * 60) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        p.e.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)}) rotate(${f(p.rot)}) scale(${f(Math.cos(t * 5 + p.ph))} 1)`);
      }
      if (age > 4) g.setAttribute('opacity', f(Math.max(0, 1 - (age - 4) / 1.5)));
      return age < 5.5;
    },
  };
}
