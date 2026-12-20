// Synthesized sound effects. Each entry is
//
//   (ctx, out, t, o, R) => durationSeconds
//
// where `o` holds the caller's options plus `ps` (pitch scale from
// o.pitch semitones) and `rnd()` (a cheap random for small variations).
// SFX_NAMES lists every effect; Audio.sfx(name, opts) plays one.

import {
  osc, gain, filter, noiseSrc, perc, adsr, nyq,
  INSTRUMENTS as I, DRUMS as D,
} from './instruments.js';

function blip(ctx, out, t, type, f0, f1, glide, peak, decay, attack = 0.002) {
  const g = gain(ctx, 0);
  const stop = perc(g.gain, t, peak, attack, decay);
  const o = osc(ctx, type, f0, t, stop);
  if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(nyq(ctx, f1), t + glide);
  o.connect(g).connect(out);
  return stop - t;
}

function hiss(ctx, out, t, R, { type = 'bandpass', f = 2000, f1, q = 1, peak = 0.3, attack = 0.002, decay = 0.1, glide = 0.1, rate = 1 }) {
  const g = gain(ctx, 0);
  const stop = perc(g.gain, t, peak, attack, decay);
  const fl = filter(ctx, type, f, q, t);
  if (f1) fl.frequency.exponentialRampToValueAtTime(nyq(ctx, f1), t + glide);
  noiseSrc(ctx, R, t, stop, rate).connect(fl).connect(g).connect(out);
  return stop - t;
}

/** A shaped noise swell (attack/hold/release) through a sweeping filter. */
function swell(ctx, out, t, R, { f0, f1, f2, q = 1, peak, a, h = 0, r, type = 'bandpass' }) {
  const g = gain(ctx, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + a);
  g.gain.setValueAtTime(peak, t + a + h);
  g.gain.linearRampToValueAtTime(0, t + a + h + r);
  const end = t + a + h + r + 0.02;
  const fl = filter(ctx, type, f0, q, t);
  fl.frequency.exponentialRampToValueAtTime(nyq(ctx, f1), t + a);
  if (f2) fl.frequency.exponentialRampToValueAtTime(nyq(ctx, f2), t + a + h + r);
  noiseSrc(ctx, R, t, end).connect(fl).connect(g).connect(out);
  return end - t;
}

/** Wooden tile clack. */
function clack(ctx, out, t, R, v = 1, ps = 1) {
  hiss(ctx, out, t, R, { f: 1900 * ps, q: 2.2, peak: 0.5 * v, decay: 0.035 });
  blip(ctx, out, t, 'sine', 420 * ps, 300 * ps, 0.04, 0.45 * v, 0.06);
  blip(ctx, out, t, 'triangle', 1250 * ps, 1150 * ps, 0.02, 0.18 * v, 0.025);
  return 0.1;
}

function notes(ctx, out, t, inst, seq, step, vel, ps = 1, R = null) {
  const semis = 12 * Math.log2(ps);
  seq.forEach((m, i) => I[inst](ctx, out, t + i * step, m + semis, step * 1.5, vel, R));
  return seq.length * step + 1.2;
}

function distortion(ctx, R, amount = 20) {
  if (!R.shaper || R.shaperAmt !== amount) {
    const n = 1024;
    const c = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const x = (i / (n - 1)) * 2 - 1;
      c[i] = ((1 + amount) * x) / (1 + amount * Math.abs(x));
    }
    R.shaper = c;
    R.shaperAmt = amount;
  }
  const w = ctx.createWaveShaper();
  w.curve = R.shaper;
  w.oversample = '2x';
  return w;
}

export const SFX = {
  click: (ctx, out, t, o) => blip(ctx, out, t, 'sine', 1800 * o.ps, 1100 * o.ps, 0.012, 0.22, 0.03),
  hover: (ctx, out, t, o) => blip(ctx, out, t, 'sine', 2400 * o.ps, 2600 * o.ps, 0.02, 0.06, 0.035, 0.004),
  tile_pick: (ctx, out, t, o, R) => {
    hiss(ctx, out, t, R, { f: 2600 * o.ps, q: 2, peak: 0.25, decay: 0.03 });
    blip(ctx, out, t, 'sine', 700 * o.ps, 900 * o.ps, 0.04, 0.25, 0.05);
    return 0.1;
  },
  tile_place: (ctx, out, t, o, R) => clack(ctx, out, t, R, 1, o.ps * (0.94 + o.rnd() * 0.12)),
  tile_return: (ctx, out, t, o, R) => {
    swell(ctx, out, t, R, { f0: 600, f1: 1800, f2: 900, q: 0.8, peak: 0.12, a: 0.06, r: 0.08 });
    clack(ctx, out, t + 0.13, R, 0.6, o.ps * 1.1);
    return 0.3;
  },
  shuffle: (ctx, out, t, o, R) => {
    swell(ctx, out, t, R, { f0: 500, f1: 2500, f2: 700, q: 0.7, peak: 0.12, a: 0.2, r: 0.3 });
    let x = 0;
    for (let i = 0; i < 8; i++) {
      x += 0.035 + o.rnd() * 0.05;
      clack(ctx, out, t + x, R, 0.35 + o.rnd() * 0.4, o.ps * (0.85 + o.rnd() * 0.35));
    }
    return x + 0.2;
  },
  word_ok: (ctx, out, t, o) => {
    I.marimba(ctx, out, t, 79 + 12 * Math.log2(o.ps), 0.2, 0.8);
    I.marimba(ctx, out, t + 0.08, 83 + 12 * Math.log2(o.ps), 0.2, 0.8);
    I.glock(ctx, out, t + 0.16, 86 + 12 * Math.log2(o.ps), 0.4, 0.5);
    return 1.2;
  },
  word_bad: (ctx, out, t, o) => {
    const g = gain(ctx, 0);
    const stop = adsr(g.gain, t, 0.22, 0.12, 0.01, 0.1, 0.8, 0.08);
    const lp = filter(ctx, 'lowpass', 700, 1, t);
    for (const f of [110, 116.5]) {
      const s = osc(ctx, 'square', f * o.ps, t, stop);
      s.frequency.linearRampToValueAtTime(f * 0.9 * o.ps, t + 0.25);
      s.connect(lp);
    }
    lp.connect(g).connect(out);
    return 0.4;
  },
  bingo: (ctx, out, t, o, R) => {
    const base = 72;
    const seq = [0, 4, 7, 12, 16, 19, 24, 28].map((x) => base + x);
    notes(ctx, out, t, 'glock', seq, 0.055, 0.7, o.ps);
    notes(ctx, out, t + 0.02, 'celesta', seq.map((x) => x - 12), 0.055, 0.5, o.ps);
    for (const m of [72, 76, 79, 84]) I.bells(ctx, out, t + 0.5, m + 12 * Math.log2(o.ps), 1.5, 0.5);
    swell(ctx, out, t + 0.3, R, { type: 'highpass', f0: 6000, f1: 9000, f2: 12000, q: 0.5, peak: 0.08, a: 0.3, h: 0.3, r: 1.2 });
    for (let i = 0; i < 14; i++) I.glock(ctx, out, t + 0.5 + i * 0.07 + o.rnd() * 0.03, 96 + Math.floor(o.rnd() * 10), 0.2, 0.25);
    return 3;
  },
  score_tick: (ctx, out, t, o) => blip(ctx, out, t, 'square', 1500 * o.ps * Math.pow(2, Math.min(24, o.i || 0) / 24), 0, 0, 0.09, 0.03),
  flip: (ctx, out, t, o, R) => {
    swell(ctx, out, t, R, { f0: 700 * o.ps, f1: 3200 * o.ps, f2: 1500, q: 1.2, peak: 0.18, a: 0.07, r: 0.08 });
    blip(ctx, out, t + 0.14, 'triangle', 600 * o.ps, 500 * o.ps, 0.03, 0.15, 0.04);
    return 0.25;
  },
  key: (ctx, out, t, o, R) => {
    const p = o.ps * (0.92 + o.rnd() * 0.16);
    hiss(ctx, out, t, R, { f: 3500 * p, q: 1.5, peak: 0.22, decay: 0.02 });
    blip(ctx, out, t, 'sine', 240 * p, 160 * p, 0.03, 0.3, 0.045);
    return 0.08;
  },
  timer_tick: (ctx, out, t, o) => { D.block(ctx, out, t, 0.6 * o.ps); return 0.1; },
  timer_warn: (ctx, out, t, o) => {
    const lp = filter(ctx, 'lowpass', 2500, 0.7, t);
    lp.connect(out);
    blip(ctx, lp, t, 'square', 880 * o.ps, 0, 0, 0.1, 0.12);
    blip(ctx, lp, t + 0.15, 'square', 660 * o.ps, 0, 0, 0.1, 0.15);
    return 0.35;
  },
  found: (ctx, out, t, o) => {
    const c = Math.min(12, Math.max(0, o.combo | 0));
    const m = 76 + [0, 2, 4, 5, 7, 9, 11, 12, 14, 16, 17, 19, 21][c] + 12 * Math.log2(o.ps);
    I.bells(ctx, out, t, m, 1, 0.45);
    I.glock(ctx, out, t, m + 7, 0.4, 0.45);
    I.celesta(ctx, out, t + 0.07, m + 12, 0.4, 0.35);
    return 2.5;
  },
  dice: (ctx, out, t, o, R) => {
    let x = 0;
    for (let i = 0; i < 16; i++) {
      x += 0.015 + o.rnd() * 0.035;
      hiss(ctx, out, t + x, R, { f: 2500 + o.rnd() * 2500, q: 3, peak: 0.12 + o.rnd() * 0.18, decay: 0.02 });
      if (i % 5 === 0) blip(ctx, out, t + x, 'sine', 180 + o.rnd() * 60, 120, 0.03, 0.15, 0.05);
    }
    swell(ctx, out, t, R, { f0: 800, f1: 2000, f2: 900, q: 0.8, peak: 0.07, a: 0.15, r: 0.3 });
    return x + 0.15;
  },
  pen: (ctx, out, t, o, R) => {
    const len = 0.28;
    const g = gain(ctx, 0);
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 9; i++) g.gain.linearRampToValueAtTime((0.06 + o.rnd() * 0.1) * (i % 3 === 2 ? 0.2 : 1), t + (i + 1) * len / 9);
    g.gain.linearRampToValueAtTime(0, t + len + 0.03);
    const f = filter(ctx, 'bandpass', 3800 * o.ps, 2.5, t);
    f.frequency.linearRampToValueAtTime(3000 * o.ps, t + len);
    noiseSrc(ctx, R, t, t + len + 0.05).connect(f).connect(g).connect(out);
    return len + 0.1;
  },
  paper: (ctx, out, t, o, R) => {
    swell(ctx, out, t, R, { f0: 500, f1: 2600, f2: 1200, q: 0.6, peak: 0.2, a: 0.16, h: 0.04, r: 0.2 });
    for (let i = 0; i < 5; i++) hiss(ctx, out, t + 0.05 + o.rnd() * 0.3, R, { f: 3000 + o.rnd() * 3000, q: 2, peak: 0.05, decay: 0.02 });
    return 0.5;
  },
  chalk: (ctx, out, t, o, R) => {
    const len = 0.32;
    const g = gain(ctx, 0);
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 12; i++) g.gain.linearRampToValueAtTime(0.04 + o.rnd() * 0.12, t + (i + 1) * len / 12);
    g.gain.linearRampToValueAtTime(0, t + len + 0.02);
    const f = filter(ctx, 'bandpass', 2600 * o.ps, 6, t);
    noiseSrc(ctx, R, t, t + len + 0.05).connect(f).connect(g).connect(out);
    blip(ctx, out, t + 0.05, 'sine', 2900 * o.ps, 3100 * o.ps, 0.08, 0.015, 0.1, 0.02);
    return len + 0.1;
  },
  miss: (ctx, out, t, o, R) => {
    blip(ctx, out, t, 'sine', 95 * o.ps, 45 * o.ps, 0.18, 0.7, 0.35);
    hiss(ctx, out, t, R, { type: 'lowpass', f: 450, peak: 0.4, decay: 0.12 });
    return 0.45;
  },
  win: (ctx, out, t, o, R) => {
    const s = 12 * Math.log2(o.ps);
    [[0, 72], [0.1, 76], [0.2, 79]].forEach(([d, m]) => I.brass(ctx, out, t + d, m + s, 0.12, 0.8));
    for (const m of [72, 76, 79, 84]) I.brass(ctx, out, t + 0.32, m + s, 0.7, 0.75);
    notes(ctx, out, t + 0.32, 'glock', [84, 88, 91, 96], 0.06, 0.5, o.ps);
    D.crash(ctx, out, t + 0.32, 0.5, R);
    return 2;
  },
  lose: (ctx, out, t, o) => {
    const s = 12 * Math.log2(o.ps);
    [[0, 0.3, 64], [0.32, 0.3, 63], [0.64, 0.3, 62], [0.96, 0.9, 61]].forEach(([d, l, m]) => I.trombone(ctx, out, t + d, m - 12 + s, l, 0.7));
    return 2.2;
  },
  levelup: (ctx, out, t, o, R) => {
    notes(ctx, out, t, 'pulse', [60, 64, 67, 72, 76, 79, 84], 0.06, 0.8, o.ps);
    notes(ctx, out, t + 0.02, 'glock', [72, 76, 79, 84, 88, 91, 96], 0.06, 0.5, o.ps);
    for (const m of [72, 76, 79, 84]) I.strings(ctx, out, t + 0.42, m + 12 * Math.log2(o.ps), 0.6, 0.9, R, { attack: 0.02, release: 0.5 });
    swell(ctx, out, t, R, { type: 'highpass', f0: 3000, f1: 9000, q: 0.5, peak: 0.07, a: 0.4, r: 0.6 });
    return 2;
  },
  xp: (ctx, out, t, o) => {
    blip(ctx, out, t, 'sine', 600 * o.ps, 1300 * o.ps, 0.12, 0.2, 0.2, 0.01);
    I.celesta(ctx, out, t + 0.1, 91 + 12 * Math.log2(o.ps), 0.2, 0.35);
    return 0.9;
  },
  boss_hit: (ctx, out, t, o, R) => {
    const pre = gain(ctx, 0.9);
    const ws = distortion(ctx, R, 12);
    const post = gain(ctx, 0.5);
    pre.connect(ws).connect(post).connect(out);
    blip(ctx, pre, t, 'sine', 160 * o.ps, 38 * o.ps, 0.2, 1, 0.45);
    hiss(ctx, pre, t, R, { type: 'lowpass', f: 3000, f1: 300, glide: 0.2, peak: 0.8, decay: 0.3 });
    D.crash(ctx, out, t, 0.35, R);
    return 1.6;
  },
  boss_roar: (ctx, out, t, o, R) => {
    const dur = 2.1;
    const ps = o.ps;
    const pre = gain(ctx, 0);
    pre.gain.setValueAtTime(0, t);
    pre.gain.linearRampToValueAtTime(0.9, t + 0.22);
    pre.gain.setValueAtTime(0.9, t + 1.1);
    pre.gain.linearRampToValueAtTime(0.55, t + 1.5);
    pre.gain.linearRampToValueAtTime(0, t + dur);
    const ws = distortion(ctx, R, 30);
    const post = gain(ctx, 0.35);
    // Throat: detuned saws with a wobbly pitch contour.
    const src = gain(ctx, 1);
    const wob = osc(ctx, 'sawtooth', 23, t, t + dur);
    const wg = gain(ctx, 9 * ps);
    wob.connect(wg);
    for (const [f, det] of [[62, 0], [64, 15], [93, -10], [31, 0]]) {
      const s = osc(ctx, 'sawtooth', f * ps, t, t + dur);
      s.detune.value = det;
      s.frequency.linearRampToValueAtTime(f * 1.35 * ps, t + 0.5);
      s.frequency.linearRampToValueAtTime(f * 1.1 * ps, t + 1.3);
      s.frequency.linearRampToValueAtTime(f * 0.7 * ps, t + dur);
      wg.connect(s.frequency);
      s.connect(src);
    }
    // Rasp.
    const n = noiseSrc(ctx, R, t, t + dur);
    const nf = filter(ctx, 'bandpass', 900, 0.8, t);
    const ng = gain(ctx, 0.5);
    n.connect(nf).connect(ng).connect(src);
    // Formants sweeping "aaa-OOO-rgh".
    for (const [f0, f1, f2, q, a] of [[600, 900, 400, 4, 1], [1000, 1300, 800, 5, 0.6], [2400, 2600, 2000, 6, 0.25]]) {
      const bp = filter(ctx, 'bandpass', f0, q, t);
      bp.frequency.linearRampToValueAtTime(f1, t + 0.6);
      bp.frequency.linearRampToValueAtTime(f2, t + dur);
      const fg = gain(ctx, a);
      src.connect(bp).connect(fg).connect(pre);
    }
    const lowp = filter(ctx, 'lowpass', 220, 0.7, t);
    const lg = gain(ctx, 0.6);
    src.connect(lowp).connect(lg).connect(pre);
    pre.connect(ws).connect(post).connect(out);
    return dur + 0.2;
  },
  swoosh: (ctx, out, t, o, R) => swell(ctx, out, t, R, { f0: 300 * o.ps, f1: 3200 * o.ps, f2: 700 * o.ps, q: 1.4, peak: 0.3, a: 0.16, r: 0.22 }),
  pop: (ctx, out, t, o) => blip(ctx, out, t, 'sine', 380 * o.ps, 1300 * o.ps, 0.05, 0.4, 0.08),
  coin: (ctx, out, t, o) => {
    const g = gain(ctx, 0);
    g.gain.setValueAtTime(0.12, t);
    g.gain.setValueAtTime(0.12, t + 0.07);
    g.gain.setTargetAtTime(0, t + 0.08, 0.09);
    const s = osc(ctx, 'square', 988 * o.ps, t, t + 0.5);
    s.frequency.setValueAtTime(1319 * o.ps, t + 0.07);
    s.connect(g).connect(out);
    return 0.5;
  },
  error: (ctx, out, t, o) => {
    const lp = filter(ctx, 'lowpass', 1200, 0.7, t);
    lp.connect(out);
    blip(ctx, lp, t, 'square', 220 * o.ps, 0, 0, 0.14, 0.12);
    blip(ctx, lp, t + 0.14, 'square', 196 * o.ps, 0, 0, 0.14, 0.18);
    return 0.4;
  },
  unlock: (ctx, out, t, o, R) => {
    clack(ctx, out, t, R, 0.7, 1.6 * o.ps);
    blip(ctx, out, t + 0.06, 'triangle', 2200 * o.ps, 1800 * o.ps, 0.03, 0.12, 0.04);
    notes(ctx, out, t + 0.12, 'celesta', [79, 84, 88, 91, 96], 0.07, 0.55, o.ps);
    swell(ctx, out, t + 0.12, R, { type: 'highpass', f0: 4000, f1: 10000, q: 0.5, peak: 0.05, a: 0.3, r: 0.5 });
    return 1.6;
  },
  countdown_clock: (ctx, out, t, o) => {
    const secs = Math.max(1, Math.min(60, o.seconds || 1));
    for (let i = 0; i < secs * 2; i++) {
      const tt = t + i * 0.5;
      blip(ctx, out, tt, 'triangle', (i % 2 ? 1150 : 1500) * o.ps, 0, 0, 0.22, 0.05);
      blip(ctx, out, tt, 'sine', (i % 2 ? 520 : 700) * o.ps, 0, 0, 0.1, 0.04);
    }
    if (o.final) {
      // "Bom - bom - ba-bom!"
      const e = t + secs;
      [[0, 0.3, 52], [0.4, 0.3, 52], [0.8, 0.12, 55], [0.95, 0.9, 48]].forEach(([d, l, m]) => {
        I.brass(ctx, out, e + d, m + 12 * Math.log2(o.ps), l, 0.85);
        I.timpani(ctx, out, e + d, m - 12, l, 0.6);
      });
      return secs + 2.5;
    }
    return secs + 0.1;
  },
  gong: (ctx, out, t, o, R) => {
    const f = 85 * o.ps;
    const parts = [[1, 0.35, 4.5, 0], [1.52, 0.2, 3.8, 0.05], [2.01, 0.16, 3.2, 0.2], [2.41, 0.12, 2.6, 0.35],
      [2.93, 0.1, 2.2, 0.5], [3.47, 0.07, 1.8, 0.6], [4.32, 0.05, 1.5, 0.7], [5.6, 0.035, 1.1, 0.8]];
    for (const [r, a, d, bloom] of parts) {
      const g = gain(ctx, 0);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(a * (1 - bloom * 0.6), t + 0.01);
      g.gain.linearRampToValueAtTime(a, t + 0.05 + bloom * 0.6);
      g.gain.setTargetAtTime(0, t + 0.05 + bloom * 0.6, d / 4);
      const s = osc(ctx, 'sine', f * r, t, t + 0.7 + d * 1.2);
      s.detune.value = (r * 37) % 9 - 4;
      s.connect(g).connect(out);
    }
    hiss(ctx, out, t, R, { type: 'lowpass', f: 900, peak: 0.25, decay: 0.15 });
    swell(ctx, out, t, R, { type: 'bandpass', f0: 3000, f1: 4500, f2: 2500, q: 1.5, peak: 0.03, a: 0.8, r: 2.2 });
    return 5.5;
  },
};

export const SFX_NAMES = Object.freeze(Object.keys(SFX));
