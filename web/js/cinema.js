// Ordjakt films (CONTRACTS section 4).
//
//   await playFilm('intro' | 'chapter2' | 'chapter3' | 'chapter4' | 'boss10' |
//                  'boss20' | 'boss30' | 'boss40' | 'victory' | 'finale',
//                  { container, t, audio, skippable: true });
//
// A film is a small async script run by a Director: full-screen stage with
// letterbox bars, a scene (js/art/scenes.js) and characters
// (js/art/character.js) inside a "world" that the camera pans and zooms,
// title cards, subtitles and flying letter tiles. Skippable with a click or
// tap, Esc, Enter or Space (a "Skip" hint is shown). Everything is removed
// when the promise resolves.
//
// i18n keys (web/i18n/film.<lang>.json): film.skip, film.chapter,
// film.boss.kicker, film.boss.mega, film.<id>.<n> (subtitles), plus the
// shell's chapter.<n> and char.<id>.name when present.

const SKIP = Symbol('skip');
const OPPONENTS = ['milo', 'gunilla', 'bea', 'gus', 'coral', 'velvet', 'rufus', 'kiki', 'memo', 'kurt', 'duchess', 'pixel'];
const BOSSES = ['inkmaster', 'anagramma', 'lexivore', 'babel'];
const SCENE_OF = {
  milo: 'paper', gunilla: 'livingroom', bea: 'cafe', gus: 'garden', coral: 'beach', velvet: 'club',
  rufus: 'woods', kiki: 'jungle', memo: 'office', kurt: 'train', duchess: 'lounge', pixel: 'gameroom',
  inkmaster: 'boss1', anagramma: 'boss2', lexivore: 'boss3', babel: 'boss4',
};
const COLORS = { milo: '#e0583a', gunilla: '#b0577e', bea: '#8a5a3c', gus: '#5f8f3a', coral: '#e8343f', rufus: '#d9732b', kiki: '#22a37a', velvet: '#7a2f8f', memo: '#4a6fa5', kurt: '#2f4f7a', duchess: '#9e1b3b', pixel: '#2bc4e0', inkmaster: '#2b2f6b', anagramma: '#8e3fd0', lexivore: '#3f8f3a', babel: '#c9a227' };
const LETTERS = 'AAABCDEEEFGHIIJKLMNNOOPRRSSTTUVWYÅÄÖÜ';
const VALUES = { A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5, L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4, W: 4, X: 8, Y: 4, Z: 10, Å: 4, Ä: 3, Ö: 4, Ü: 4 };

let charMod = null, sceneMod = null, fallbackDict = null;
const loadChars = () => (charMod ||= import('./art/character.js').catch((e) => { console.warn('cinema: characters unavailable', e); return null; }));
const loadScenes = () => (sceneMod ||= import('./art/scenes.js').catch((e) => { console.warn('cinema: scenes unavailable', e); return null; }));
const loadFallback = () => (fallbackDict ||= fetch(new URL('../i18n/film.en.json', import.meta.url)).then((r) => (r.ok ? r.json() : {})).catch(() => ({})));

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (s) => s[Math.floor(Math.random() * s.length)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const reducedMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

class Director {
  constructor({ container, t, audio, skippable }) {
    this.t0 = typeof t === 'function' ? t : (k) => k;
    this.audio = audio || null;
    this.skippable = skippable !== false;
    this.skipped = false;
    this.waits = new Set();
    this.timers = new Set();
    this.actors = [];
    this.scenes = [];
    this.sc = null;
    this.fb = {};
    this.reduced = reducedMotion();
    const root = document.createElement('div');
    root.className = 'cin-root' + (container ? ' cin-contained' : '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.innerHTML = `<div class="cin-shake" style="position:absolute;inset:0"><div class="cin-world"><div class="cin-scene"></div><div class="cin-actors"></div></div></div>` +
      `<div class="cin-fx"></div><div class="cin-lightning"></div><div class="cin-bar top"></div><div class="cin-bar bot"></div><div class="cin-sub" aria-live="polite"></div>`;
    this.root = root;
    this.shaker = root.querySelector('.cin-shake');
    this.world = root.querySelector('.cin-world');
    this.sceneHost = root.querySelector('.cin-scene');
    this.actorHost = root.querySelector('.cin-actors');
    this.fx = root.querySelector('.cin-fx');
    this.subEl = root.querySelector('.cin-sub');
    this.container = container || document.body;
    this.quality = (window.innerWidth * (window.devicePixelRatio || 1) > 2800 || window.innerWidth < 700) ? 'low' : 'high';
    this.started = performance.now();
    this.onKey = (e) => {
      if (['Escape', 'Enter', ' ', 'Spacebar'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); this.skip(); }
    };
    this.onClick = (e) => { e.preventDefault(); this.skip(); };
  }

  // ---- lifecycle ----
  async open() {
    this.fb = await loadFallback();
    this.container.append(this.root);
    if (this.skippable) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cin-skip';
      b.textContent = this.tr('film.skip');
      b.addEventListener('click', (e) => { e.stopPropagation(); this.skip(); });
      this.root.append(b);
      window.addEventListener('keydown', this.onKey, true);
      this.root.addEventListener('click', this.onClick);
    }
    void this.root.offsetWidth;
    this.root.classList.add('cin-in');
    try { this.audio?.playMusic?.('film'); } catch { /* audio optional */ }
  }
  async close() {
    this.skipped = true;
    for (const w of this.waits) clearTimeout(w.id);
    this.waits.clear();
    for (const id of this.timers) clearTimeout(id);
    this.timers.clear();
    window.removeEventListener('keydown', this.onKey, true);
    this.root.removeEventListener('click', this.onClick);
    this.root.classList.add('cin-out');
    this.root.classList.remove('cin-in');
    await new Promise((r) => setTimeout(r, this.reduced ? 50 : 600));
    for (const a of this.actors) a.destroy();
    for (const s of this.scenes) { try { s.destroy(); } catch { /* ignore */ } }
    this.root.remove();
  }
  skip() {
    if (this.skipped || !this.skippable) return;
    if (performance.now() - this.started < 350) return; // ignore the click that started the film
    this.skipped = true;
    for (const w of this.waits) { clearTimeout(w.id); w.rej(SKIP); }
    this.waits.clear();
  }
  wait(ms) {
    if (this.skipped) return Promise.reject(SKIP);
    return new Promise((res, rej) => {
      const w = { rej };
      w.id = setTimeout(() => { this.waits.delete(w); res(); }, ms);
      this.waits.add(w);
    });
  }
  later(ms, fn) {
    const id = setTimeout(() => { this.timers.delete(id); if (!this.skipped) { try { fn(); } catch (e) { console.warn(e); } } }, ms);
    this.timers.add(id);
  }

  // ---- text ----
  tr(key, vars) {
    let s = this.t0(key, vars);
    if (!s || s === key) {
      s = this.fb[key];
      if (s && vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] !== undefined ? vars[k] : m));
    }
    return s || '';
  }
  has(key) { const s = this.t0(key); return s && s !== key; }
  name(id) {
    const k = `char.${id}.name`;
    return this.has(k) ? this.t0(k) : id.charAt(0).toUpperCase() + id.slice(1);
  }
  sub(key, ms = 3000, who = null, vars) {
    const text = this.tr(key, vars);
    this.subEl.innerHTML = (who ? `<b>${esc(this.name(who.id || who))}:</b>` : '') + `<span>${esc(text)}</span>`;
    this.subEl.classList.add('on');
    if (who && who.ch) { try { who.ch.talk(true); } catch { /* ignore */ } }
    this.later(ms - 250, () => { this.subEl.classList.remove('on'); if (who && who.ch) try { who.ch.talk(false); } catch { /* ignore */ } });
    return this.wait(ms);
  }

  // ---- audio ----
  sfx(name, opts) { try { this.audio?.sfx?.(name, opts); } catch { /* ignore */ } }

  // ---- stage ----
  async scene(id, { mood = 'calm', fade = 900 } = {}) {
    const mod = await loadScenes();
    if (this.skipped) throw SKIP;
    if (!mod) return null;
    const sc = mod.createScene(id, { animate: true, quality: this.quality });
    sc.el.style.opacity = '0';
    this.sceneHost.append(sc.el);
    sc.setMood(mood);
    this.scenes.push(sc);
    const old = this.sc;
    this.sc = sc;
    requestAnimationFrame(() => { sc.el.style.transition = `opacity ${fade}ms ease`; sc.el.style.opacity = '1'; });
    if (old) setTimeout(() => { try { old.destroy(); } catch { /* ignore */ } this.scenes = this.scenes.filter((s) => s !== old); }, fade + 100);
    return sc;
  }
  camera({ x = 0, y = 0, z = 1, r = 0 } = {}, ms = 0, ease = 'cubic-bezier(.45,0,.25,1)') {
    const w = this.world;
    if (this.reduced) ms = Math.min(ms, 200);
    w.style.transition = ms ? `transform ${ms}ms ${ease}` : 'none';
    w.style.transform = `translate(${x}vw, ${y}vh) scale(${z}) rotate(${r}deg)`;
  }
  shake(ms = 600, amp = 1) {
    if (this.reduced || !this.shaker.animate) return;
    const k = [];
    for (let i = 0; i <= 10; i++) { const a = amp * (1 - i / 10); k.push({ transform: i === 10 ? 'none' : `translate(${rand(-1, 1) * a}vmin, ${rand(-1, 1) * a}vmin) rotate(${rand(-0.4, 0.4) * a}deg)` }); }
    this.shaker.animate(k, { duration: ms, easing: 'linear' });
  }
  flash(ms = 400, color = '#fff', peak = 0.9) {
    const el = this.root.querySelector('.cin-lightning');
    el.style.background = color;
    el.animate?.([{ opacity: peak }, { opacity: 0 }], { duration: ms, easing: 'ease-out' });
  }
  bars(on) { this.root.classList.toggle('cin-nobars', !on); this.root.querySelectorAll('.cin-bar').forEach((b) => { b.style.display = on ? '' : 'none'; }); }

  /** Put a character on stage. x: 0..1 of width, y: 0..1 (feet), h: height as fraction of viewport height. */
  async actor(id, { x = 0.5, y = 0.96, h = 0.6, from = null, ms = 800, emotion = 'neutral', silhouette = false, z = 0 } = {}) {
    const mod = await loadChars();
    if (this.skipped) throw SKIP;
    const vw = window.innerWidth, vh = window.innerHeight;
    const hp = Math.min(vh * h, vw * h * 1.25);
    const wrap = document.createElement('div');
    wrap.className = 'cin-actor';
    wrap.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${(hp * 400 / 520).toFixed(1)}px;height:${hp.toFixed(1)}px;z-index:${z}`;
    const inner = document.createElement('div');
    inner.style.cssText = 'width:100%;height:100%;position:relative';
    wrap.append(inner);
    let ch = null;
    try {
      if (mod && mod.createCharacter) { ch = mod.createCharacter(id); inner.append(ch.el); ch.el.style.width = '100%'; }
    } catch (e) { console.warn('cinema: character', id, e); ch = null; }
    if (!ch) inner.innerHTML = fallbackFigure(id);
    if (silhouette) inner.style.filter = 'brightness(0) drop-shadow(0 0 1.2vmin rgba(255,60,60,.9))';
    this.actorHost.append(wrap);
    const a = {
      id, ch, el: wrap, inner,
      emote: (e) => { try { ch?.setEmotion(e); } catch { /* ignore */ } },
      gesture: (g) => { try { return ch?.gesture(g); } catch { return null; } },
      say: (text, ms2) => { try { return ch?.say(text, ms2); } catch { return null; } },
      look: (lx, ly) => { try { ch?.lookAt(lx, ly); } catch { /* ignore */ } },
      move: (nx, ny, ms2 = 800) => {
        wrap.style.transition = `left ${ms2}ms cubic-bezier(.45,0,.25,1), top ${ms2}ms cubic-bezier(.45,0,.25,1)`;
        if (nx != null) wrap.style.left = `${nx * 100}%`;
        if (ny != null) wrap.style.top = `${ny * 100}%`;
      },
      exit: (to = 'fade', ms2 = 600) => {
        const anim = inner.animate?.([{ transform: 'none', opacity: 1 }, { transform: offscreen(to), opacity: to === 'fade' ? 0 : 1 }], { duration: ms2, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
        setTimeout(() => a.destroy(), ms2 + 50);
        return anim;
      },
      destroy: () => {
        if (a.dead) return;
        a.dead = true;
        try { ch?.destroy(); } catch { /* ignore */ }
        wrap.remove();
      },
    };
    this.actors.push(a);
    a.emote(emotion);
    if (from && inner.animate && !this.reduced) {
      inner.animate([{ transform: offscreen(from), opacity: from === 'fade' || from === 'grow' ? 0 : 1 }, { transform: 'none', opacity: 1 }],
        { duration: ms, easing: from === 'grow' ? 'cubic-bezier(.2,1.4,.4,1)' : 'cubic-bezier(.2,.9,.3,1)', fill: 'backwards' });
    }
    return a;
  }

  // ---- title cards ----
  async card({ kicker = '', title = '', sub = '', boss = false, ms = 2600, pos = 'center' } = {}) {
    const el = document.createElement('div');
    el.className = 'cin-card' + (boss ? ' boss' : '');
    if (pos === 'top') el.style.justifyContent = 'flex-start', el.style.paddingTop = '15vh';
    el.innerHTML = (kicker ? `<div class="cin-kicker">${esc(kicker)}</div>` : '') + (title ? `<h1>${esc(title)}</h1>` : '') + (sub ? `<h2>${esc(sub)}</h2>` : '');
    this.root.insertBefore(el, this.root.querySelector('.cin-bar'));
    el.animate?.([{ opacity: 0, transform: 'scale(1.25)', letterSpacing: '.3em', filter: 'blur(8px)' }, { opacity: 1, transform: 'scale(1)', letterSpacing: 'normal', filter: 'blur(0)' }], { duration: 900, easing: 'cubic-bezier(.2,.8,.2,1)' });
    try { await this.wait(ms); } finally {
      el.animate?.([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 500, fill: 'forwards' });
      setTimeout(() => el.remove(), 520);
    }
  }
  nameTag(id, line, x = 0.5) {
    const el = document.createElement('div');
    el.className = 'cin-name';
    if (this.root.clientWidth < 760) x = 0.5;
    el.style.left = `${Math.min(0.8, Math.max(0.2, x)) * 100}%`;
    el.style.bottom = '17vh';
    el.innerHTML = `${esc(this.name(id))}<small>${esc(line)}</small>`;
    this.root.insertBefore(el, this.root.querySelector('.cin-bar'));
    el.animate?.([{ opacity: 0, transform: 'translate(-50%, 2vh)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 450, easing: 'ease-out' });
    return { remove: () => { el.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }); setTimeout(() => el.remove(), 320); } };
  }

  // ---- letter tiles ----
  tile(letter, size, cls = '') {
    const el = document.createElement('div');
    el.className = 'cin-tile' + (cls ? ' ' + cls : '');
    el.style.setProperty('--ts', `${size}px`);
    el.textContent = letter;
    el.dataset.v = VALUES[letter] ?? '';
    this.fx.append(el);
    return el;
  }
  rain(n = 40, ms = 2500, { letters = LETTERS, floor = true } = {}) {
    if (this.reduced) n = Math.min(n, 8);
    const W = this.root.clientWidth, H = this.root.clientHeight, base = Math.min(W, H);
    for (let i = 0; i < n; i++) {
      this.later(rand(0, ms), () => {
        const s = base * rand(0.05, 0.11);
        const el = this.tile(pick(letters), s);
        const x0 = rand(0, W), x1 = x0 + rand(-0.1, 0.1) * W, y1 = floor ? H * rand(0.72, 0.95) : H + s;
        const r0 = rand(-180, 180), r1 = rand(-25, 25);
        const dur = rand(1100, 1700);
        el.animate([
          { transform: `translate(${x0}px, ${-s * 2}px) rotate(${r0}deg)`, opacity: 1 },
          { transform: `translate(${x1}px, ${y1}px) rotate(${r1}deg)`, offset: 0.7, easing: 'ease-out' },
          { transform: `translate(${x1 + s * 0.2}px, ${y1 - s * 0.5}px) rotate(${r1 * 1.3}deg)`, offset: 0.82, easing: 'ease-in' },
          { transform: `translate(${x1 + s * 0.3}px, ${y1}px) rotate(${r1 * 1.4}deg)`, offset: 0.92 },
          { transform: `translate(${x1 + s * 0.3}px, ${y1}px) rotate(${r1 * 1.4}deg)`, opacity: floor ? 1 : 0 },
        ], { duration: dur, easing: 'cubic-bezier(.55,0,1,.45)', fill: 'forwards' });
        if (i % 5 === 0) this.sfx('tile_place', { vol: 0.4 });
      });
    }
  }
  clearTiles(ms = 500) {
    for (const el of [...this.fx.querySelectorAll('.cin-tile:not(.keep)')]) {
      el.animate?.([{ opacity: 1 }, { opacity: 0 }], { duration: ms, fill: 'forwards' }).addEventListener?.('finish', () => el.remove());
      if (!el.animate) el.remove();
    }
  }
  /** Fly gold tiles in from the edges to spell `word` across the middle; returns the tile elements. */
  assemble(word, { y = 0.42, size = null, stagger = 120, ms = 1100 } = {}) {
    const W = this.root.clientWidth, H = this.root.clientHeight;
    const letters = [...word];
    const s = size || Math.min(W * 0.84 / (letters.length * 1.1), H * 0.18);
    const els = [];
    letters.forEach((L, i) => {
      const el = this.tile(L, s, 'gold keep');
      els.push(el);
      const tx = W / 2 + (i - (letters.length - 1) / 2) * s * 1.1, ty = H * y;
      const fx = pick([-0.2, 1.2]) * W, fy = rand(-0.3, 1.3) * H;
      el.style.opacity = '0';
      this.later(i * stagger, () => {
        el.style.opacity = '1';
        el.animate([
          { transform: `translate(${fx}px, ${fy}px) rotate(${rand(-540, 540)}deg) scale(.4)` },
          { transform: `translate(${tx}px, ${ty - s * 0.3}px) rotate(${rand(-10, 10)}deg) scale(1.15)`, offset: 0.8 },
          { transform: `translate(${tx}px, ${ty}px) rotate(0deg) scale(1)` },
        ], { duration: ms, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' });
        this.later(ms * 0.8, () => this.sfx('tile_place', { pitch: 1 + i * 0.06 }));
      });
      el._pos = [tx, ty];
      el._home = [tx, ty];
    });
    return els;
  }
  glint(y = 0.42) {
    const g = document.createElement('div');
    g.className = 'cin-logo-glint';
    this.fx.append(g);
    const W = this.root.clientWidth, H = this.root.clientHeight;
    g.animate?.([{ left: '-20%', top: `${y * 100}%`, opacity: 0 }, { opacity: 1, offset: 0.3 }, { left: '120%', top: `${y * 100}%`, opacity: 0 }], { duration: 1200, easing: 'ease-in-out', fill: 'forwards' });
    setTimeout(() => g.remove(), 1300);
    return [W, H];
  }
  /** Move kept tiles (e.g. the logo) to a new vertical position and scale. */
  moveTiles(els, { y = 0.2, scale = 0.6, ms = 900 } = {}) {
    const W = this.root.clientWidth, H = this.root.clientHeight;
    els.forEach((el) => {
      const [tx, ty] = el._pos, hx = el._home[0];
      const nx = W / 2 + (hx - W / 2) * scale, ny = H * y;
      el.animate([{ transform: `translate(${tx}px, ${ty}px) scale(${el._sc || 1})` }, { transform: `translate(${nx}px, ${ny}px) scale(${scale})` }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)', fill: 'forwards' });
      el._pos = [nx, ny];
      el._sc = scale;
    });
  }
  confetti(n = 80) {
    if (this.reduced) return;
    const W = this.root.clientWidth, H = this.root.clientHeight;
    const cols = ['#ffcf3f', '#ff5a5f', '#3ec1d3', '#7bd389', '#b28dff', '#ff9f1c', '#fff'];
    for (let i = 0; i < n; i++) {
      const el = document.createElement('div');
      const s = Math.min(W, H) * rand(0.008, 0.018);
      el.style.cssText = `position:absolute;left:0;top:0;width:${s}px;height:${s * 1.7}px;background:${pick(cols)};border-radius:2px`;
      this.fx.append(el);
      const x0 = W / 2 + rand(-0.05, 0.05) * W, y0 = H * 0.5;
      const ang = rand(-Math.PI, 0), sp = rand(0.25, 0.6) * Math.max(W, H);
      const x1 = x0 + Math.cos(ang) * sp, y1 = y0 + Math.sin(ang) * sp;
      el.animate([
        { transform: `translate(${x0}px, ${y0}px) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x1}px, ${y1}px) rotate(${rand(200, 600)}deg)`, offset: 0.35, easing: 'ease-in' },
        { transform: `translate(${x1 + rand(-80, 80)}px, ${H * 1.05}px) rotate(${rand(700, 1400)}deg)`, opacity: 0.9 },
      ], { duration: rand(2000, 3200), easing: 'cubic-bezier(.1,.6,.3,1)', fill: 'forwards' }).addEventListener('finish', () => el.remove());
    }
  }
  rays(color = 'rgba(255,214,120,.35)') {
    const el = document.createElement('div');
    el.style.cssText = `position:absolute;left:50%;top:45%;width:180vmax;height:180vmax;margin:-90vmax 0 0 -90vmax;border-radius:50%;pointer-events:none;mix-blend-mode:screen;` +
      `background:repeating-conic-gradient(from 0deg, ${color} 0deg 6deg, transparent 6deg 18deg);` +
      `-webkit-mask:radial-gradient(circle, #000 0%, transparent 60%);mask:radial-gradient(circle, #000 0%, transparent 60%)`;
    this.fx.prepend(el);
    if (!this.reduced) el.animate?.([{ transform: 'rotate(0deg) scale(.6)', opacity: 0 }, { transform: 'rotate(40deg) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'rotate(120deg) scale(1.05)', opacity: 1 }], { duration: 6000, fill: 'forwards' });
    return el;
  }
}

function offscreen(to) {
  switch (to) {
    case 'left': return 'translateX(-120vw)';
    case 'right': return 'translateX(120vw)';
    case 'below': return 'translateY(110vh)';
    case 'above': return 'translateY(-120vh)';
    case 'grow': return 'scale(.1) rotate(-30deg)';
    case 'sink': return 'translateY(60vh) rotate(6deg)';
    default: return 'scale(.96)';
  }
}

/** Used when the character module is unavailable: a simple stylised figure. */
function fallbackFigure(id) {
  const c = COLORS[id] || '#888';
  return `<svg class="cin-fallback-char" viewBox="0 0 400 520" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="cf-${id}" x1="0" x2="1"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="#000" stop-opacity=".6"/></linearGradient></defs>` +
    `<ellipse cx="200" cy="510" rx="120" ry="12" fill="#000" opacity=".3"/><path d="M110 510Q100 320 200 300Q300 320 290 510Z" fill="url(#cf-${id})"/><circle cx="200" cy="200" r="95" fill="#f2c9a0"/><circle cx="168" cy="195" r="10" fill="#222"/><circle cx="232" cy="195" r="10" fill="#222"/><path d="M170 240Q200 262 230 240" stroke="#222" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M105 180Q110 90 200 95Q290 90 295 180Q250 130 200 140Q150 130 105 180Z" fill="${c}"/></svg>`;
}

// ---------------------------------------------------------------------------
// Film scripts. Each receives the Director; every await may throw SKIP.

async function intro(d) {
  d.camera({ z: 1.25, y: 4 });
  await d.scene('paper', { mood: 'calm', fade: 1400 });
  d.camera({ z: 1.05, y: 0 }, 9000);
  d.rain(46, 3000);
  await d.sub('film.intro.1', 3000);
  d.sfx('swoosh');
  d.clearTiles(400);
  const logo = d.assemble('ORDJAKT', { y: 0.42 });
  await d.wait(1300);
  d.sfx('bingo');
  d.glint(0.42);
  d.sc?.pulse();
  const tag = d.tr('film.intro.3');
  await d.sub('film.intro.2', 2600);
  await d.card({ sub: tag, ms: 1800 });
  d.moveTiles(logo, { y: 0.2, scale: 0.42 });
  await d.sub('film.intro.4', 1800);
  for (let i = 0; i < OPPONENTS.length; i++) {
    const id = OPPONENTS[i];
    const left = i % 2 === 0;
    await d.scene(SCENE_OF[id], { fade: 600 });
    d.camera({ z: 1.08, x: left ? -1.5 : 1.5 }, 0);
    d.camera({ z: 1.0, x: 0 }, 2200);
    const x = left ? 0.3 : 0.7;
    const a = await d.actor(id, { x, h: 0.66, from: left ? 'left' : 'right', emotion: 'happy', ms: 650 });
    d.sfx('swoosh', { vol: 0.5 });
    d.later(500, () => a.gesture(['wave', 'bow', 'point', 'cheer'][i % 4]));
    const tagEl = d.nameTag(id, d.tr(`film.intro.${5 + i}`), left ? 0.66 : 0.34);
    try { await d.wait(1900); } finally { tagEl.remove(); }
    a.exit(left ? 'left' : 'right', 450);
  }
  await d.scene('boss4', { mood: 'tense', fade: 700 });
  d.sfx('boss_roar');
  const bosses = [];
  for (let i = 0; i < BOSSES.length; i++) {
    bosses.push(await d.actor(BOSSES[i], { x: 0.17 + i * 0.22, h: 0.55, silhouette: true, from: 'fade', ms: 900 }));
    await d.wait(250);
  }
  d.shake(700, 1.2);
  await d.sub('film.intro.17', 3200);
  bosses.forEach((b) => b.exit('fade', 500));
  await d.scene('paper', { mood: 'victory', fade: 800 });
  d.moveTiles(logo, { y: 0.4, scale: 1, ms: 1000 });
  await d.wait(900);
  d.glint(0.4);
  d.confetti(90);
  await d.sub('film.intro.18', 3000);
}

function chapter(n, scenes, actors) {
  return async (d) => {
    const full = d.has(`chapter.${n}`) ? d.t0(`chapter.${n}`) : '';
    const parts = full.split(/\s+[–-]\s+/);
    const kicker = d.tr('film.chapter', { n });
    const title = parts.length > 1 ? parts.slice(1).join(' – ') : d.tr(`film.chapter${n}.title`);
    d.camera({ z: 1.2 });
    await d.scene(scenes[0], { fade: 900 });
    d.camera({ z: 1.0 }, 3200);
    d.sfx('gong');
    await d.card({ kicker, title, ms: 2600 });
    for (let i = 0; i < scenes.length; i++) {
      if (i) await d.scene(scenes[i], { fade: 600 });
      d.camera({ z: 1.06, x: i % 2 ? 2 : -2 }, 0);
      d.camera({ z: 1, x: 0 }, 1800);
      const a = await d.actor(actors[i], { x: i % 2 ? 0.7 : 0.3, h: 0.62, from: i % 2 ? 'right' : 'left', emotion: 'smug' });
      d.later(400, () => a.gesture(i === 1 ? 'point' : 'wave'));
      await d.sub(`film.chapter${n}.${i + 1}`, 2000);
      a.exit(i % 2 ? 'right' : 'left', 400);
    }
    await d.wait(300);
  };
}

function bossFilm(level, sceneId, bossId, entrance) {
  return async (d) => {
    const mega = level === 40;
    d.camera({ z: 1.35, y: -6 });
    const sc = await d.scene(sceneId, { mood: 'tense', fade: 1200 });
    d.camera({ z: 1.12, y: 0 }, 3500);
    try { d.audio?.playMusic?.(mega ? 'megaboss' : 'boss'); } catch { /* ignore */ }
    await d.sub(`film.boss${level}.1`, 3000);
    const a = await entrance(d, bossId);
    d.sfx('boss_roar');
    sc?.pulse();
    d.shake(800, mega ? 2 : 1.3);
    d.camera({ z: 1.0, y: 0 }, 600, 'cubic-bezier(.2,1.6,.4,1)');
    a.emote('angry');
    d.later(300, () => a.gesture('attack'));
    await d.card({ kicker: d.tr(mega ? 'film.boss.mega' : 'film.boss.kicker', { n: level }), title: d.name(bossId), boss: true, ms: 2200, pos: 'top' });
    a.emote('smug');
    await d.sub(`film.boss${level}.2`, 3600, a);
    a.emote('laugh');
    await d.wait(500);
  };
}

const ENTRANCES = {
  inkmaster: async (d, id) => {
    d.flash(300, '#14143a', 0.8);
    return d.actor(id, { x: 0.5, h: 0.8, from: 'above', ms: 900, emotion: 'smug' });
  },
  anagramma: async (d, id) => {
    d.flash(600, '#b88aff', 0.6);
    return d.actor(id, { x: 0.5, h: 0.78, from: 'grow', ms: 1300, emotion: 'smug' });
  },
  lexivore: async (d, id) => {
    d.shake(900, 0.8);
    return d.actor(id, { x: 0.52, h: 0.82, from: 'right', ms: 1400, emotion: 'angry' });
  },
  babel: async (d, id) => {
    for (let i = 0; i < 2; i++) { d.flash(220, '#e8e0ff', 0.8); d.sfx('boss_hit', { vol: 0.5 }); await d.wait(380); }
    d.rain(24, 1500, { letters: 'ΑΩΣЖЯאבابअकあ文語한ᚠÖÄÅ', floor: false });
    return d.actor(id, { x: 0.5, h: 0.9, from: 'below', ms: 1800, emotion: 'smug' });
  },
};

async function victory(d) {
  d.bars(false);
  d.root.style.background = 'radial-gradient(ellipse at 50% 45%, rgba(60,30,0,.55), rgba(0,0,0,.75))';
  d.rays();
  d.sfx('win');
  const word = d.tr('film.victory.1').toUpperCase().replace(/\s+/g, '');
  d.assemble(word.slice(0, 12), { y: 0.45, stagger: 70, ms: 700 });
  d.later(700, () => { d.confetti(110); d.glint(0.45); });
  await d.wait(2600);
}

async function finale(d) {
  d.camera({ z: 1.15 });
  const sc = await d.scene('boss4', { mood: 'tense', fade: 900 });
  d.camera({ z: 1.0 }, 3000);
  try { d.audio?.playMusic?.('megaboss'); } catch { /* ignore */ }
  const babel = await d.actor('babel', { x: 0.5, h: 0.86, emotion: 'scared', from: 'fade', ms: 800 });
  await d.sub('film.finale.1', 3000);
  // the tower crumbles
  d.sfx('boss_hit'); d.flash(300, '#fff', 0.8); sc?.pulse(); d.shake(2600, 2.2);
  const layers = sc ? [...sc.el.querySelectorAll('.sc-layer')] : [];
  const tower = layers[layers.length - 1];
  if (tower && tower.animate && !d.reduced) tower.animate([{ transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(0px,40px) rotate(-1deg)', offset: 0.3 }, { transform: 'translate(0px,900px) rotate(4deg)' }], { duration: 3400, easing: 'cubic-bezier(.6,0,.9,.6)', fill: 'forwards' });
  babel.exit('sink', 3000);
  d.rain(40, 2600, { letters: 'ΩΣЖאابअあ文語한ᚠ', floor: false });
  d.later(900, () => d.sfx('gong'));
  await d.sub('film.finale.2', 3200);
  d.flash(1200, '#fff', 1);
  await d.wait(250);
  // morning returns: everybody celebrates
  await d.scene('garden', { mood: 'victory', fade: 600 });
  d.camera({ z: 1.12, y: 3 }, 0);
  d.camera({ z: 1, y: 0 }, 5000);
  try { d.audio?.playMusic?.('victory'); } catch { /* ignore */ }
  const crew = [];
  for (let i = 0; i < OPPONENTS.length; i++) {
    const back = i < 6;
    const k = back ? i : i - 6;
    const x = back ? 0.14 + k * 0.145 : 0.09 + k * 0.165;
    const a = await d.actor(OPPONENTS[i], { x, y: back ? 0.7 : 0.99, h: back ? 0.34 : 0.42, from: x < 0.5 ? 'left' : 'right', ms: 700, emotion: 'happy', z: back ? 0 : 1 });
    crew.push(a);
    d.later(400, () => a.gesture('cheer'));
    await d.wait(140);
  }
  d.confetti(120);
  sc?.setMood('victory');
  await d.sub('film.finale.3', 3000);
  crew.forEach((a, i) => d.later(i * 90, () => { a.emote('laugh'); a.gesture(i % 2 ? 'cheer' : 'wave'); }));
  d.confetti(80);
  await d.sub('film.finale.4', 3000);
  // credits roll
  crew.forEach((a) => a.el.animate?.([{ opacity: 1 }, { opacity: 0.25 }], { duration: 1200, fill: 'forwards' }));
  const cr = document.createElement('div');
  cr.className = 'cin-credits';
  const sec = (h, ...ps) => `<h3>${esc(d.tr(h))}</h3>` + ps.map((p) => `<p>${esc(p.startsWith('film.') ? d.tr(p) : p)}</p>`).join('');
  cr.innerHTML = `<h3 style="font-size:2.6em">ORDJAKT</h3>` + sec('film.finale.5') +
    sec('film.finale.6', 'film.finale.7') + sec('film.finale.8', 'film.finale.9') + sec('film.finale.10', 'film.finale.11') +
    sec('film.finale.12', ...OPPONENTS.map((id) => d.name(id))) + sec('film.finale.13', ...BOSSES.map((id) => d.name(id))) +
    sec('film.finale.14') + `<h3 style="font-size:2.2em;margin-top:3em">${esc(d.tr('film.finale.16'))}</h3>`;
  d.root.insertBefore(cr, d.root.querySelector('.cin-bar'));
  const dim = document.createElement('div');
  dim.style.cssText = 'position:absolute;inset:0;z-index:3;pointer-events:none;background:radial-gradient(ellipse at 50% 50%, rgba(10,6,20,.55), rgba(10,6,20,.8))';
  d.root.insertBefore(dim, cr);
  dim.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: 1200, fill: 'forwards' });
  const H = d.root.clientHeight;
  const dist = cr.scrollHeight + H;
  const rollMs = Math.min(24000, Math.max(12000, dist / (H / 7) * 1000));
  const roll = cr.animate?.([{ transform: 'translateY(0)' }, { transform: `translateY(${-dist}px)` }], { duration: rollMs, easing: 'linear', fill: 'forwards' });
  await d.wait(rollMs);
  roll?.cancel?.();
  cr.remove();
  d.sfx('levelup');
  await d.card({ title: d.tr('film.finale.15'), ms: 2600 });
}

const FILMS = {
  intro,
  chapter2: chapter(2, ['garden', 'beach', 'club'], ['gus', 'coral', 'velvet']),
  chapter3: chapter(3, ['woods', 'jungle', 'office'], ['rufus', 'kiki', 'memo']),
  chapter4: chapter(4, ['train', 'lounge', 'gameroom'], ['kurt', 'duchess', 'pixel']),
  boss10: bossFilm(10, 'boss1', 'inkmaster', ENTRANCES.inkmaster),
  boss20: bossFilm(20, 'boss2', 'anagramma', ENTRANCES.anagramma),
  boss30: bossFilm(30, 'boss3', 'lexivore', ENTRANCES.lexivore),
  boss40: bossFilm(40, 'boss4', 'babel', ENTRANCES.babel),
  victory,
  finale,
};
export const FILM_IDS = Object.keys(FILMS);

export async function playFilm(id, { container = null, t = (k) => k, audio = null, skippable = true } = {}) {
  const script = FILMS[id];
  if (!script || typeof document === 'undefined') return;
  const d = new Director({ container, t, audio, skippable });
  try {
    await d.open();
    await script(d);
  } catch (e) {
    if (e !== SKIP) console.warn('cinema: film', id, e);
  }
  await d.close();
}
