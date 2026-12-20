// Ordjakt character runtime.
//
// ─────────────────────────────────────────────────────────────────────────
// CHARACTER MODULE FORMAT (js/art/chars/<id>.js) — follow this exactly
// ─────────────────────────────────────────────────────────────────────────
//   export default {
//     id: 'milo', boss: false, color: '#e0583a',
//     build(p) { return '<defs>…</defs><g data-part="body" …>…</g>'; },
//     mouths: { neutral, happy, sad, open, o, smug, angry, laugh },  // path data
//     anchor: { x: 200, y: 62 },          // top of head: speech-bubble tail target
//     portrait: [x, y, w, h],             // viewBox of the head-and-shoulders crop
//   };
// `build(p)` returns the inner markup of an <svg viewBox="0 0 400 520">.
// Every id (gradients, filters, clipPaths) MUST start with the prefix `p`
// so several copies of the same character can be on screen. Helpers for
// eyes, mouths, hands, brows, gradients etc. live in ./chars/_kit.js and
// are strongly recommended (they already emit the data-part contract).
//
// data-part contract (runtime overwrites `transform` on these elements, so
// do not put a static transform on them; wrap in an extra <g> instead):
//   body   data-pivot="x y" (feet)   breathing scale, lean, bounce
//   head   data-pivot="x y" (neck)   sway, tilt, nod
//   eyeL / eyeR                      containers (not transformed)
//   pupilL / pupilR  data-range="px" gaze translate (iris + pupil + glints)
//   lidL / lidR  data-pivot="x y" (top of eye)  scaleY 0 (open) … 1 (closed),
//          rotated a little for angry/sad (inner corner down/up)
//   lidLowL / lidLowR  optional lower lid, data-pivot at the eye bottom,
//          scaleY 0 … 1 (raised for happy/laugh squints)
//   browL / browR  data-pivot="x y" (brow centre)  rotate + translateY
//   mouth  <path>  d = interpolated between mouths.*; every element with a
//          `data-mouth` attribute (outline, clipPath copy) gets the same d
//   teeth / tongue  data-unit="w" (mouth half width): translateY + opacity
//   cheeks         opacity (blush)
//   jaw    data-range="px": lower jaw / beak, drops by range*openness
//   armL / armR  data-pivot="x y" (shoulder) rotate. armL is on the VIEWER's
//          left. Arms hang down at rest; gestures rotate them.
//   sway   data-pivot="x y" data-amp="deg" data-speed="rad/s" (tails, hair,
//          feathers, dangling things): idle pendulum
//   fx     optional boss aura: pulsing opacity/scale around data-pivot
//   shadow ground shadow ellipse (scaled with bounces), not inside body
// Mouth paths must all share the same command structure (same commands,
// same number count); the _kit mouthShapes() generator guarantees that.
//
// RUNTIME API
//   createCharacter(id, { size }) -> ch
//     ch.el            <div class="oj-char"> containing the <svg> (append it)
//     ch.id, ch.meta   metadata entry from CHARACTERS
//     ch.setEmotion(e, holdMs?)  'neutral'|'happy'|'sad'|'angry'|'think'|
//                      'surprised'|'smug'|'scared'|'laugh' (holdMs: revert)
//     ch.say(text, ms?) -> Promise (resolves when bubble hides)
//     ch.talk(on)      lip-sync without bubble
//     ch.gesture(name) -> Promise  'wave'|'point'|'cheer'|'facepalm'|'shrug'|
//                      'attack'|'bow' (+ 'nod'|'shake'|'jump')
//     ch.lookAt(x, y)  -1..1 (null = automatic saccades)
//     ch.destroy()
//   portrait(id, size) -> static <svg> head-and-shoulders (menus, map)
//   CHARACTERS: [{ id, nameKey, boss, scene, color, voice:{pitch, rate} }]
//   characterModule(id) -> module object (or undefined)
//   EMOTIONS, GESTURES  arrays of the supported names
// One shared requestAnimationFrame loop drives all live characters;
// `prefers-reduced-motion: reduce` disables idle motion and shortens
// gestures. Characters whose element is detached are skipped.
// ─────────────────────────────────────────────────────────────────────────

const SVGNS = 'http://www.w3.org/2000/svg';
const MODULES = {};
export const EMOTIONS = ['neutral', 'happy', 'sad', 'angry', 'think', 'surprised', 'smug', 'scared', 'laugh'];
export const GESTURES = ['wave', 'point', 'cheer', 'facepalm', 'shrug', 'attack', 'bow', 'nod', 'shake', 'jump'];

export const CHARACTERS = [
  ['milo', false, 'paper', '#e0583a', 1.25, 1.15],
  ['gunilla', false, 'livingroom', '#b0577e', 1.05, 0.85],
  ['bea', false, 'cafe', '#8a5a3c', 1.2, 1.05],
  ['gus', false, 'garden', '#5f8f3a', 0.8, 0.8],
  ['coral', false, 'beach', '#e8343f', 1.15, 1.1],
  ['rufus', false, 'woods', '#d9732b', 0.95, 1.0],
  ['kiki', false, 'jungle', '#22a37a', 1.45, 1.25],
  ['velvet', false, 'club', '#7a2f8f', 1.05, 0.9],
  ['memo', false, 'office', '#4a6fa5', 1.0, 1.1],
  ['kurt', false, 'train', '#2f4f7a', 0.85, 0.95],
  ['duchess', false, 'lounge', '#9e1b3b', 1.0, 0.9],
  ['pixel', false, 'gameroom', '#2bc4e0', 1.3, 1.3],
  ['inkmaster', true, 'boss1', '#2b2f6b', 0.6, 0.85],
  ['anagramma', true, 'boss2', '#8e3fd0', 0.9, 0.8],
  ['lexivore', true, 'boss3', '#3f8f3a', 0.55, 0.8],
  ['babel', true, 'boss4', '#c9a227', 0.5, 0.7],
].map(([id, boss, scene, color, pitch, rate]) => ({
  id, nameKey: `char.${id}.name`, boss, scene, color, voice: { pitch, rate },
}));
const META = Object.fromEntries(CHARACTERS.map((c) => [c.id, c]));

export function registerCharacter(mod) { if (mod && mod.id) MODULES[mod.id] = prepare(mod); }
export function characterModule(id) { return MODULES[id]; }

// ── helpers ──────────────────────────────────────────────────────────────
const NUM = /-?\d*\.?\d+(?:e-?\d+)?/gi;
function parsePath(d) {
  const nums = (d.match(NUM) || []).map(Number);
  const parts = d.split(NUM);
  return { nums, parts };
}
function prepare(mod) {
  if (mod._prepared) return mod;
  const m = {};
  let ref = null;
  for (const [k, d] of Object.entries(mod.mouths || {})) {
    m[k] = parsePath(d);
    if (!ref) ref = m[k];
    else if (m[k].nums.length !== ref.nums.length) console.warn(`[character] ${mod.id}: mouth "${k}" has a different structure`);
  }
  mod._mouths = m;
  mod._prepared = true;
  return mod;
}
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const smooth = (t) => t * t * (3 - 2 * t);
const easeOutBack = (t) => { const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
// envelope: rises over [a,b], holds, falls over [c,d]
function env(u, a, b, c, d) {
  if (u <= a || u >= d) return 0;
  if (u < b) return smooth((u - a) / (b - a));
  if (u <= c) return 1;
  return 1 - smooth((u - c) / (d - c));
}
const pivotOf = (el) => (el.getAttribute('data-pivot') || '0 0').split(/[ ,]+/).map(Number);

const reduceMQ = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null;
const reduced = () => !!(reduceMQ && reduceMQ.matches);

let uid = 0;
let styleDone = false;
function injectStyle() {
  if (styleDone || typeof document === 'undefined') return;
  styleDone = true;
  const s = document.createElement('style');
  s.id = 'oj-char-style';
  s.textContent = `
.oj-char{position:relative;display:inline-block;aspect-ratio:400/520;container-type:inline-size;line-height:1.25;-webkit-user-select:none;user-select:none}
.oj-char>svg{display:block;width:100%;height:100%;overflow:visible}
.oj-bubble{position:absolute;z-index:5;transform:translate(-50%,0) scale(.6);transform-origin:50% 100%;opacity:0;pointer-events:none;
 min-width:4.5em;max-width:min(150%,22em);width:max-content;box-sizing:border-box;padding:.55em .85em .6em;border-radius:1.1em;
 font:600 clamp(12px,6.4cqw,34px)/1.3 var(--oj-font,'Trebuchet MS','Segoe UI',system-ui,sans-serif);color:#2a2238;text-align:center;
 background:linear-gradient(180deg,#fff 0%,#fbf7ee 70%,#f1eadb 100%);border:.16em solid #2a2238;
 box-shadow:0 .35em 0 rgba(42,34,56,.18),0 .6em 1.4em rgba(0,0,0,.22),inset 0 -.25em 0 rgba(0,0,0,.04);
 transition:opacity .22s ease,transform .32s cubic-bezier(.3,1.6,.5,1)}
.oj-bubble.on{opacity:1;transform:translate(-50%,0) scale(1)}
.oj-bubble::after,.oj-bubble::before{content:"";position:absolute;left:var(--tail,50%);width:0;height:0;border-style:solid}
.oj-bubble::before{bottom:-1.05em;margin-left:-.7em;border-width:1.05em .7em 0 .7em;border-color:#2a2238 transparent transparent transparent}
.oj-bubble::after{bottom:-.72em;margin-left:-.48em;border-width:.78em .48em 0 .48em;border-color:#f1eadb transparent transparent transparent}
.oj-char.boss .oj-bubble{background:linear-gradient(180deg,#2b2240,#1a1428);color:#ffe9b0;border-color:#ffcf5a;box-shadow:0 0 1.2em rgba(255,190,80,.45),0 .6em 1.4em rgba(0,0,0,.4)}
.oj-char.boss .oj-bubble::before{border-top-color:#ffcf5a}.oj-char.boss .oj-bubble::after{border-top-color:#1a1428}
@media (prefers-reduced-motion:reduce){.oj-bubble{transition:opacity .15s}}
`;
  document.head.appendChild(s);
}

// ── shared animation loop ───────────────────────────────────────────────
const live = new Set();
let raf = 0;
let lastT = 0;
function frame(t) {
  const dt = Math.min(0.1, lastT ? (t - lastT) / 1000 : 0.016);
  lastT = t;
  for (const c of live) {
    if (!c.el.isConnected) continue;
    try { c._tick(t / 1000, dt); } catch (e) { console.error(e); live.delete(c); }
  }
  raf = live.size ? requestAnimationFrame(frame) : 0;
  if (!raf) lastT = 0;
}
function startLoop() { if (!raf && typeof requestAnimationFrame === 'function') raf = requestAnimationFrame(frame); }

// ── emotions ────────────────────────────────────────────────────────────
// lid: 0 open … 1 closed; brow: deg (positive = inner ends DOWN = cross);
// browY: px (negative = up); browA: asymmetric extra raise of browR
const EMO = {
  neutral: { mouth: 'neutral', lid: 0.12, low: 0.04, brow: 0, browY: 0, cheeks: 0.25 },
  happy: { mouth: 'happy', lid: 0.14, low: 0.28, brow: -4, browY: -4, cheeks: 0.7 },
  sad: { mouth: 'sad', lid: 0.32, low: 0.05, lidRot: -12, brow: -16, browY: -2, cheeks: 0.1, headY: 4, tilt: -4, gaze: [0, 0.6] },
  angry: { mouth: 'angry', lid: 0.3, low: 0.2, lidRot: 16, brow: 18, browY: 4, cheeks: 0.55 },
  think: { mouth: 'smug', lid: 0.22, low: 0.1, brow: 0, browY: -2, browA: -8, cheeks: 0.2, gaze: [0.7, -0.7], tilt: 4 },
  surprised: { mouth: 'o', lid: 0, low: 0, brow: -6, browY: -11, cheeks: 0.3, pupil: 0.8 },
  smug: { mouth: 'smug', lid: 0.42, low: 0.2, lidRot: 4, brow: 4, browY: 0, browA: -9, cheeks: 0.35, tilt: 3 },
  scared: { mouth: 'open', lid: 0, low: 0, lidRot: -6, brow: -18, browY: -8, cheeks: 0, pupil: 0.65, tremble: 1 },
  laugh: { mouth: 'laugh', lid: 1, low: 0.5, brow: -6, browY: -6, cheeks: 1, bounce: 1 },
};
// per mouth shape: teeth opacity / offset (mouth half-widths), tongue
// [teeth opacity, teeth dy, tongue opacity, tongue dy, jaw drop 0..1]
const MOUTH_INNER = {
  neutral: [0, 0, 0, 0.4, 0], happy: [1, 0.24, 0, 0.6, 0.2], sad: [0, 0, 0, 0.3, 0], open: [1, -0.14, 1, 0.72, 1],
  o: [0, 0, 0.7, 0.5, 0.75], smug: [0, 0, 0, 0.3, 0.05], angry: [1, 0.3, 0, 0.6, 0.35], laugh: [1, 0.22, 1, 1.02, 1],
};

// ── gestures: u (0..1) -> channels. a* = outward arm raise in degrees ─────
const G = {
  wave: { dur: 1900, f: (u) => { const e = env(u, 0, 0.18, 0.82, 1); return { aR: e * (124 + 18 * Math.sin(u * 26)), head: e * 4, lean: e * -1.5 }; } },
  point: { dur: 1500, f: (u) => { const e = env(u, 0, 0.16, 0.8, 1); return { aR: e * 84, head: e * 3, gaze: [e, -0.1] }; } },
  cheer: { dur: 1700, f: (u) => { const e = env(u, 0, 0.14, 0.82, 1); const b = Math.abs(Math.sin(u * Math.PI * 3)); return { aL: e * (150 + 8 * Math.sin(u * 30)), aR: e * (150 + 8 * Math.sin(u * 30 + 1)), by: -e * 16 * b, head: e * 3 * Math.sin(u * 19) }; } },
  facepalm: { dur: 2100, f: (u) => { const e = env(u, 0, 0.22, 0.75, 1); return { aR: -e * 148, head: e * -5, headY: e * 6, lean: e * 2, slump: e }; } },
  shrug: { dur: 1500, f: (u) => { const e = env(u, 0, 0.25, 0.7, 1); return { aL: e * 32, aR: e * 32, lift: -e * 9, head: e * 7, headY: -e * 2 }; } },
  attack: { dur: 1100, f: (u) => { const w = env(u, 0, 0.2, 0.25, 0.4); const s = env(u, 0.28, 0.4, 0.6, 1); return { aR: -w * 30 + s * 100, aL: s * 20, lean: w * -4 + s * 7, by: -s * 4, head: s * 4, scale: 1 + s * 0.05 }; } },
  bow: { dur: 1800, f: (u) => { const e = env(u, 0, 0.3, 0.65, 1); return { aL: -e * 10, aR: -e * 10, headY: e * 16, head: e * 2, sq: e * 0.05, lean: e * 1 }; } },
  nod: { dur: 900, f: (u) => ({ headY: Math.sin(u * Math.PI * 4) * 5 * (1 - u), head: 0 }) },
  shake: { dur: 1000, f: (u) => ({ head: Math.sin(u * Math.PI * 6) * 7 * (1 - u) }) },
  jump: { dur: 900, f: (u) => { const j = Math.sin(clamp(u / 0.8, 0, 1) * Math.PI); return { by: -j * 42, aL: j * 40, aR: j * 40, sq: u < 0.12 ? smooth(u / 0.12) * 0.06 : u > 0.82 ? env(u, 0.82, 0.9, 0.9, 1) * 0.06 : -j * 0.03 }; } },
};

// ── character instance ──────────────────────────────────────────────────
class Character {
  constructor(mod, opts = {}) {
    injectStyle();
    this.mod = mod;
    this.id = mod.id;
    this.meta = META[mod.id] || { id: mod.id, nameKey: `char.${mod.id}.name`, boss: !!mod.boss, color: mod.color, voice: { pitch: 1, rate: 1 } };
    this.prefix = `oj${mod.id}${++uid}_`;
    const el = document.createElement('div');
    el.className = 'oj-char' + (mod.boss ? ' boss' : '');
    el.dataset.char = mod.id;
    if (opts.size) el.style.width = `${opts.size}px`;
    else el.style.width = '100%';
    const svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('viewBox', '0 0 400 520');
    svg.setAttribute('preserveAspectRatio', 'xMidYMax meet');
    svg.setAttribute('role', 'img');
    svg.innerHTML = mod.build(this.prefix);
    el.appendChild(svg);
    this.el = el;
    this.svg = svg;

    const P = {};
    for (const n of svg.querySelectorAll('[data-part]')) (P[n.getAttribute('data-part')] ||= []).push(n);
    this.P = P;
    this.mouthEls = [...svg.querySelectorAll('[data-part="mouth"],[data-mouth]')];
    this.piv = new Map();
    for (const list of Object.values(P)) for (const n of list) this.piv.set(n, pivotOf(n));
    this.sways = (P.sway || []).map((n, i) => ({ n, p: this.piv.get(n), amp: +n.getAttribute('data-amp') || 4, sp: +n.getAttribute('data-speed') || 1.6, ph: i * 1.7 + Math.random() }));

    const m = mod._mouths;
    this.mouthCur = (m.neutral || Object.values(m)[0]).nums.slice();
    this.mouthParts = (m.neutral || Object.values(m)[0]).parts;
    this.inner = MOUTH_INNER.neutral.slice();

    // smoothed state
    this.s = { lid: 0.12, low: 0, lidRot: 0, brow: 0, browY: 0, browA: 0, cheeks: 0.25, gx: 0, gy: 0, headY: 0, tilt: 0, pupil: 1 };
    this.emotion = 'neutral';
    this.talking = false;
    this.nextSyl = 0;
    this.sylShape = null;
    this.gazeTarget = null;
    this.autoGaze = [0, 0];
    this.nextSaccade = 0;
    this.nextBlink = 0;
    this.blinkT = -1;
    this.gest = null;
    this.timers = new Set();
    this.seed = Math.random() * 100;
    this.dead = false;
    this.bubble = null;
    this.setEmotion('neutral');
    this._apply(0, 0.016, true);
    live.add(this);
    startLoop();
  }

  _later(fn, ms) { const h = setTimeout(() => { this.timers.delete(h); if (!this.dead) fn(); }, ms); this.timers.add(h); return h; }

  setEmotion(e, holdMs) {
    if (!EMO[e]) e = 'neutral';
    this.emotion = e;
    if (this._revert) { clearTimeout(this._revert); this.timers.delete(this._revert); this._revert = null; }
    if (holdMs) this._revert = this._later(() => { this._revert = null; this.setEmotion('neutral'); }, holdMs);
    this.emoStart = performance.now() / 1000;
    return this;
  }

  lookAt(x, y) {
    this.gazeTarget = x == null ? null : [clamp(+x || 0, -1, 1), clamp(+y || 0, -1, 1)];
    return this;
  }

  talk(on) { this.talking = !!on; if (!on) this.sylShape = null; return this; }

  say(text, ms) {
    if (this.dead) return Promise.resolve();
    const str = String(text ?? '');
    const dur = ms || clamp(1200 + str.length * 65, 1600, 9000);
    if (!this.bubble) {
      const b = document.createElement('div');
      b.className = 'oj-bubble';
      b.setAttribute('role', 'status');
      b.setAttribute('aria-live', 'polite');
      const a = this.mod.anchor || { x: 200, y: 60 };
      b.style.left = `${clamp(a.x / 4, 22, 78)}%`;
      b.style.setProperty('--tail', `${50 + (a.x / 4 - clamp(a.x / 4, 22, 78)) * 2}%`);
      b.style.bottom = `calc(${(1 - a.y / 520) * 100}% + 1.2em)`;
      this.el.appendChild(b);
      this.bubble = b;
    }
    const b = this.bubble;
    b.textContent = str;
    b.classList.remove('on');
    void b.offsetWidth; // restart pop transition
    b.classList.add('on');
    this._fitBubble(b);
    this.talk(true);
    const talkMs = Math.min(dur - 200, 500 + str.length * 55);
    if (this._sayTalk) { clearTimeout(this._sayTalk); this.timers.delete(this._sayTalk); }
    if (this._sayHide) { clearTimeout(this._sayHide); this.timers.delete(this._sayHide); this._sayResolve?.(); }
    this._sayTalk = this._later(() => this.talk(false), Math.max(300, talkMs));
    return new Promise((res) => {
      this._sayResolve = res;
      this._sayHide = this._later(() => { b.classList.remove('on'); this._sayResolve = null; res(); }, dur);
    });
  }

  /** Keeps the bubble inside the window: shifts it sideways and moves the
   *  tail back over the head. */
  _fitBubble(b) {
    b.style.marginLeft = '0px';
    if (b.dataset.tail == null) b.dataset.tail = b.style.getPropertyValue('--tail') || '50%';
    b.style.setProperty('--tail', b.dataset.tail);
    const w = b.offsetWidth;
    if (!w) return;
    const host = this.el.getBoundingClientRect();
    const left = host.left + b.offsetLeft - w / 2;
    const vw = document.documentElement.clientWidth || window.innerWidth;
    const pad = 8;
    let shift = 0;
    if (left < pad) shift = pad - left;
    else if (left + w > vw - pad) shift = Math.max(pad - left, vw - pad - (left + w));
    if (!shift) return;
    b.style.marginLeft = shift + 'px';
    const tail = parseFloat(b.dataset.tail) - (shift / w) * 100;
    b.style.setProperty('--tail', Math.max(8, Math.min(92, tail)) + '%');
  }

  gesture(name) {
    const g = G[name];
    if (!g || this.dead) return Promise.resolve();
    if (this.gest) this.gest.res();
    const dur = reduced() ? g.dur * 0.6 : g.dur;
    return new Promise((res) => { this.gest = { g, t0: performance.now() / 1000, dur: dur / 1000, res }; });
  }

  destroy() {
    if (this.dead) return;
    this.dead = true;
    live.delete(this);
    for (const h of this.timers) clearTimeout(h);
    this.timers.clear();
    this.gest?.res();
    this._sayResolve?.();
    this.el.remove();
  }

  _tick(t, dt) { this._apply(t, dt, false); }

  _apply(t, dt, snap) {
    const rm = reduced();
    const E = EMO[this.emotion];
    const s = this.s;
    const k = snap ? 1 : 1 - Math.exp(-dt * 12);
    const kf = snap ? 1 : 1 - Math.exp(-dt * 22);

    // gesture channels
    let c = {};
    if (this.gest) {
      const u = (t - this.gest.t0) / this.gest.dur;
      if (u >= 1) { const r = this.gest.res; this.gest = null; r(); } else c = this.gest.g.f(clamp(u, 0, 1));
    }

    // blink
    if (!snap) {
      if (t > this.nextBlink) {
        this.blinkT = t;
        this.nextBlink = t + 1.8 + Math.random() * 3.6;
        if (Math.random() < 0.18) this.nextBlink = t + 0.32;
      }
    }
    let blink = 0;
    if (this.blinkT >= 0) {
      const u = (t - this.blinkT) / 0.16;
      if (u >= 1) this.blinkT = -1; else blink = Math.sin(u * Math.PI);
    }

    // gaze: explicit > gesture > emotion > saccades
    if (!snap && t > this.nextSaccade) {
      this.nextSaccade = t + 0.7 + Math.random() * 2.6;
      this.autoGaze = Math.random() < 0.45 ? [0, 0] : [(Math.random() * 2 - 1) * 0.7, (Math.random() * 2 - 1) * 0.4];
    }
    const gz = this.gazeTarget || c.gaze || E.gaze || (rm ? [0, 0] : this.autoGaze);
    const kg = snap ? 1 : 1 - Math.exp(-dt * 30); // saccades are fast
    s.gx = lerp(s.gx, gz[0], kg);
    s.gy = lerp(s.gy, gz[1], kg);

    const slump = c.slump || 0;
    s.lid = lerp(s.lid, E.lid + slump * 0.35, k);
    s.low = lerp(s.low, E.low || 0, k);
    s.lidRot = lerp(s.lidRot, E.lidRot || 0, k);
    s.brow = lerp(s.brow, E.brow, k);
    s.browY = lerp(s.browY, E.browY, k);
    s.browA = lerp(s.browA, E.browA || 0, k);
    s.cheeks = lerp(s.cheeks, E.cheeks, k * 0.6);
    s.headY = lerp(s.headY, E.headY || 0, k);
    s.tilt = lerp(s.tilt, E.tilt || 0, k * 0.5);
    s.pupil = lerp(s.pupil, E.pupil || 1, k);

    // mouth target
    let shape = E.mouth;
    if (this.talking) {
      if (t > this.nextSyl) {
        const rate = this.meta.voice?.rate || 1;
        this.nextSyl = t + (0.085 + Math.random() * 0.09) / rate;
        const opts = ['open', 'o', 'open', E.mouth, 'o', 'open', E.mouth === 'laugh' ? 'laugh' : 'happy'];
        let pick = opts[(Math.random() * opts.length) | 0];
        if (pick === this.sylShape) pick = E.mouth;
        this.sylShape = pick;
      }
      shape = this.sylShape || shape;
    }
    const M = this.mod._mouths;
    const tgt = (M[shape] || M.neutral).nums;
    const cur = this.mouthCur;
    const km = this.talking ? kf : k;
    for (let i = 0; i < cur.length; i++) cur[i] = lerp(cur[i], tgt[i] ?? cur[i], km);
    const inn = MOUTH_INNER[shape] || MOUTH_INNER.neutral;
    for (let i = 0; i < 5; i++) this.inner[i] = lerp(this.inner[i], inn[i], km);

    // idle motion
    const idle = rm ? 0 : 1;
    const ph = t + this.seed;
    const breath = Math.sin(ph * 1.9) * idle;
    const et = t - (this.emoStart || 0);
    let by = (c.by || 0);
    if (E.bounce && !rm) by -= Math.abs(Math.sin(et * 9)) * 5;
    if (E.tremble && !rm) by += Math.sin(t * 60) * 0.8;
    if (this.emotion === 'surprised' && !rm) by -= env(clamp(et / 0.45, 0, 1), 0, 0.3, 0.3, 1) * 12;
    const trembleX = E.tremble && !rm ? Math.sin(t * 47) * 1.2 : 0;
    const sq = c.sq || 0;
    const sx = (1 + breath * 0.006 + sq * 0.6) * (c.scale || 1);
    const sy = (1 + breath * 0.011 - sq) * (c.scale || 1);
    const lean = (c.lean || 0) + Math.sin(ph * 0.7) * 0.6 * idle;

    const set = (n, tr) => n.setAttribute('transform', tr);
    for (const n of this.P.body || []) {
      const [px, py] = this.piv.get(n);
      set(n, `translate(${(px + trembleX).toFixed(2)} ${(py + by).toFixed(2)}) rotate(${lean.toFixed(2)}) scale(${sx.toFixed(4)} ${sy.toFixed(4)}) translate(${-px} ${-py})`);
    }
    for (const n of this.P.shadow || []) {
      const [px, py] = this.piv.get(n).length === 2 && n.hasAttribute('data-pivot') ? this.piv.get(n) : [200, 505];
      const f = clamp(1 + by / 120, 0.55, 1.1);
      n.setAttribute('transform', `translate(${px} ${py}) scale(${f.toFixed(3)} ${f.toFixed(3)}) translate(${-px} ${-py})`);
      n.style.opacity = f.toFixed(3);
    }
    const headTilt = s.tilt + (c.head || 0) + Math.sin(ph * 0.9) * 1.6 * idle + Math.sin(ph * 2.3) * 0.3 * idle;
    const headY = s.headY + (c.headY || 0) + breath * 0.8;
    for (const n of this.P.head || []) {
      const [px, py] = this.piv.get(n);
      set(n, `translate(0 ${headY.toFixed(2)}) rotate(${headTilt.toFixed(2)} ${px} ${py})`);
    }
    const lift = c.lift || 0;
    const armIdle = Math.sin(ph * 1.9 + 0.6) * 1.5 * idle;
    for (const n of this.P.armL || []) {
      const [px, py] = this.piv.get(n);
      set(n, `translate(0 ${lift.toFixed(2)}) rotate(${((c.aL || 0) + armIdle).toFixed(2)} ${px} ${py})`);
    }
    for (const n of this.P.armR || []) {
      const [px, py] = this.piv.get(n);
      set(n, `translate(0 ${lift.toFixed(2)}) rotate(${(-(c.aR || 0) - armIdle).toFixed(2)} ${px} ${py})`);
    }
    // eyes
    const lid = clamp(Math.max(s.lid, blink), 0, 1);
    for (const [list, sg] of [[this.P.lidL || [], 1], [this.P.lidR || [], -1]]) {
      for (const n of list) {
        const [px, py] = this.piv.get(n);
        set(n, `translate(${px} ${py}) rotate(${(s.lidRot * sg * (1 - blink)).toFixed(2)}) scale(1 ${Math.max(0.001, lid).toFixed(3)}) translate(${-px} ${-py})`);
      }
    }
    for (const n of [...(this.P.lidLowL || []), ...(this.P.lidLowR || [])]) {
      const [px, py] = this.piv.get(n);
      set(n, `translate(${px} ${py}) scale(1 ${Math.max(0.001, s.low).toFixed(3)}) translate(${-px} ${-py})`);
    }
    for (const n of [...(this.P.pupilL || []), ...(this.P.pupilR || [])]) {
      const r = +n.getAttribute('data-range') || 6;
      const [px, py] = this.piv.get(n);
      const tr = `translate(${(s.gx * r).toFixed(2)} ${(s.gy * r * 0.7).toFixed(2)})`;
      set(n, n.hasAttribute('data-pivot') ? `${tr} translate(${px} ${py}) scale(${s.pupil.toFixed(3)}) translate(${-px} ${-py})` : tr);
    }
    for (const [list, sgn] of [[this.P.browL || [], 1], [this.P.browR || [], -1]]) {
      for (const n of list) {
        const [px, py] = this.piv.get(n);
        const extra = sgn < 0 ? s.browA : 0;
        set(n, `translate(0 ${(s.browY + extra).toFixed(2)}) rotate(${(s.brow * sgn).toFixed(2)} ${px} ${py})`);
      }
    }
    for (const n of this.P.cheeks || []) n.style.opacity = clamp(s.cheeks, 0, 1).toFixed(3);
    // mouth
    const parts = this.mouthParts;
    let d = parts[0];
    for (let i = 0; i < cur.length; i++) d += cur[i].toFixed(2) + parts[i + 1];
    for (const n of this.mouthEls) n.setAttribute('d', d);
    for (const n of this.P.teeth || []) {
      const w = +n.getAttribute('data-unit') || 20;
      n.setAttribute('transform', `translate(0 ${(this.inner[1] * w).toFixed(2)})`);
      n.style.opacity = this.inner[0].toFixed(3);
    }
    for (const n of this.P.tongue || []) {
      const w = +n.getAttribute('data-unit') || 20;
      n.setAttribute('transform', `translate(0 ${(this.inner[3] * w).toFixed(2)})`);
      n.style.opacity = this.inner[2].toFixed(3);
    }
    for (const n of this.P.jaw || []) {
      const r = +n.getAttribute('data-range') || 12;
      n.setAttribute('transform', `translate(0 ${(this.inner[4] * r).toFixed(2)})`);
    }
    // sways
    for (const sw of this.sways) {
      const a = Math.sin(ph * sw.sp + sw.ph) * sw.amp * idle + (c.lean || 0) * -0.8 + (by ? by * -0.15 : 0);
      set(sw.n, `rotate(${a.toFixed(2)} ${sw.p[0]} ${sw.p[1]})`);
    }
    for (const n of this.P.fx || []) {
      const [px, py] = this.piv.get(n);
      const f = 1 + Math.sin(ph * 2.4) * 0.03 * idle;
      set(n, `translate(${px} ${py}) scale(${f.toFixed(4)}) translate(${-px} ${-py})`);
      n.style.opacity = (0.75 + Math.sin(ph * 3.1) * 0.25 * idle).toFixed(3);
    }
  }
}

export function createCharacter(id, opts = {}) {
  const mod = MODULES[id];
  if (!mod) throw new Error(`Unknown character: ${id}`);
  return new Character(mod, opts);
}

export function portrait(id, size = 160, opts = {}) {
  const mod = MODULES[id];
  if (!mod) throw new Error(`Unknown character: ${id}`);
  const p = `ojp${id}${++uid}_`;
  const svg = document.createElementNS(SVGNS, 'svg');
  const box = mod.portrait || [70, 20, 260, 260];
  svg.setAttribute('viewBox', box.join(' '));
  svg.setAttribute('width', size);
  svg.setAttribute('height', Math.round(size * box[3] / box[2]));
  svg.setAttribute('class', 'oj-portrait');
  svg.setAttribute('role', 'img');
  svg.innerHTML = mod.build(p);
  const mouth = mod.mouths[opts.emotion === 'neutral' ? 'neutral' : 'happy'] || mod.mouths.neutral;
  const inner = MOUTH_INNER[opts.emotion === 'neutral' ? 'neutral' : 'happy'];
  for (const n of svg.querySelectorAll('[data-part="mouth"],[data-mouth]')) n.setAttribute('d', mouth);
  for (const n of svg.querySelectorAll('[data-part="teeth"]')) { n.setAttribute('transform', `translate(0 ${inner[1] * (+n.getAttribute('data-unit') || 20)})`); n.style.opacity = inner[0]; }
  for (const n of svg.querySelectorAll('[data-part="tongue"]')) n.style.opacity = 0;
  for (const n of svg.querySelectorAll('[data-part="jaw"]')) n.setAttribute('transform', `translate(0 ${inner[4] * (+n.getAttribute('data-range') || 12)})`);
  for (const n of svg.querySelectorAll('[data-part="lidL"],[data-part="lidR"]')) {
    const [px, py] = pivotOf(n);
    n.setAttribute('transform', `translate(${px} ${py}) scale(1 0.18) translate(${-px} ${-py})`);
  }
  for (const n of svg.querySelectorAll('[data-part="lidLowL"],[data-part="lidLowR"]')) {
    const [px, py] = pivotOf(n);
    n.setAttribute('transform', `translate(${px} ${py}) scale(1 0.22) translate(${-px} ${-py})`);
  }
  for (const n of svg.querySelectorAll('[data-part="cheeks"]')) n.style.opacity = 0.7;
  for (const n of svg.querySelectorAll('[data-part="shadow"]')) n.remove();
  return svg;
}

// ── registry (static imports; keep at the end) ──────────────────────────
import milo from './chars/milo.js';
import gunilla from './chars/gunilla.js';
import bea from './chars/bea.js';
import gus from './chars/gus.js';
import coral from './chars/coral.js';
import rufus from './chars/rufus.js';
import kiki from './chars/kiki.js';
import velvet from './chars/velvet.js';
import memo from './chars/memo.js';
import kurt from './chars/kurt.js';
import duchess from './chars/duchess.js';
import pixel from './chars/pixel.js';
import inkmaster from './chars/inkmaster.js';
import anagramma from './chars/anagramma.js';
import lexivore from './chars/lexivore.js';
import babel from './chars/babel.js';

for (const m of [milo, gunilla, bea, gus, coral, rufus, kiki, velvet, memo, kurt, duchess, pixel, inkmaster, anagramma, lexivore, babel]) registerCharacter(m);
