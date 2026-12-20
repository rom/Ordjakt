// Synthesized instruments for the procedural music engine and the sound
// effects. Every voice is a plain function
//
//   voice(ctx, out, t, midi, dur, vel, R)
//
// that builds a few Web Audio nodes, connects them to `out` (an AudioNode),
// schedules them to start at context time `t` for `dur` seconds and lets them
// stop (and be garbage collected) by themselves. `vel` is 0..1. `R` holds
// shared per-context resources (see makeResources): a white-noise buffer,
// cached periodic waves and a cache of Karplus-Strong pluck buffers.
//
// Drum voices have the same signature; `midi` is ignored (or used as a tuning
// hint) and the drum name selects the voice: DRUMS[name](ctx, out, t, ...).
//
// No samples are used: everything is oscillators, filtered noise, FM and
// short JS-computed buffers (plucked strings).

export const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

const EPS = 0.0001;

/** Shared per-AudioContext resources. */
export function makeResources(ctx) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * 2);
  const noise = ctx.createBuffer(1, len, sr);
  const d = noise.getChannelData(0);
  let seed = 0x1234567;
  for (let i = 0; i < len; i++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0;
    d[i] = (seed / 4294967296) * 2 - 1;
  }
  return { noise, waves: new Map(), plucks: new Map(), shaper: null };
}

// ---------------------------------------------------------------- helpers

// Fallback resources when a caller passes none (e.g. one-off sfx voices).
const fallback = new WeakMap();
function res(ctx, R) {
  if (R) return R;
  let r = fallback.get(ctx);
  if (!r) { r = makeResources(ctx); fallback.set(ctx, r); }
  return r;
}

/** Clamp a frequency below the Nyquist limit of the context. */
export const nyq = (ctx, f) => Math.min(f, ctx.sampleRate * 0.45);

function osc(ctx, type, freq, t, stopAt) {
  const o = ctx.createOscillator();
  if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
  o.frequency.setValueAtTime(nyq(ctx, freq), t);
  o.start(t);
  o.stop(stopAt);
  return o;
}

function gain(ctx, v = 0) {
  const g = ctx.createGain();
  g.gain.value = v;
  return g;
}

function filter(ctx, type, freq, q = 0.7, t = 0) {
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(nyq(ctx, freq), t);
  f.Q.setValueAtTime(q, t);
  return f;
}

function noiseSrc(ctx, R, t, stopAt, rate = 1) {
  R = res(ctx, R);
  const s = ctx.createBufferSource();
  s.buffer = R.noise;
  s.loop = true;
  s.playbackRate.value = rate;
  // Deterministic-ish but varied offset so consecutive hits differ.
  const off = ((t * 7919) % 1.7 + 1.7) % 1.7;
  s.start(t, off);
  s.stop(stopAt);
  return s;
}

/** Percussive envelope: fast attack, exponential decay. Returns stop time. */
function perc(p, t, peak, attack, decay) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + attack);
  p.setTargetAtTime(0, t + attack, decay / 4.5);
  return t + attack + decay * 1.2 + 0.02;
}

/** Sustained ADSR envelope (`dur` is the gate). Returns stop time. */
function adsr(p, t, dur, peak, a, d, s, r) {
  p.setValueAtTime(0, t);
  p.linearRampToValueAtTime(peak, t + a);
  p.setTargetAtTime(peak * s, t + a, Math.max(0.001, d / 3));
  const off = t + Math.max(dur, a + 0.01);
  // Hold the current value at release time, then fall.
  if (p.cancelAndHoldAtTime) p.cancelAndHoldAtTime(off);
  else p.setValueAtTime(peak * s, off);
  p.setTargetAtTime(0, off, Math.max(0.001, r / 4));
  return off + r * 1.3 + 0.02;
}

/** Delayed vibrato LFO; `target` may be one AudioParam or an array of them. */
function vibrato(ctx, target, t, stopAt, rate, depthHz, delay = 0.2) {
  const l = osc(ctx, 'sine', rate, t, stopAt);
  const g = gain(ctx, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(depthHz, t + delay + 0.25);
  l.connect(g);
  for (const p of [].concat(target)) g.connect(p);
}

function wave(ctx, R, key, real, imag) {
  R = res(ctx, R);
  let w = R.waves.get(key);
  if (!w) {
    w = ctx.createPeriodicWave(new Float32Array(real), new Float32Array(imag), { disableNormalization: false });
    R.waves.set(key, w);
  }
  return w;
}

function pulseWave(ctx, R, duty) {
  const n = 48;
  const real = [0], imag = [0];
  for (let k = 1; k < n; k++) {
    real.push((2 / (k * Math.PI)) * Math.sin(Math.PI * k * duty));
    imag.push(0);
  }
  return wave(ctx, R, 'pulse' + duty, real, imag);
}

function harmonicWave(ctx, R, key, amps) {
  const real = [0], imag = [0];
  for (const a of amps) { real.push(0); imag.push(a); }
  return wave(ctx, R, key, real, imag);
}

/**
 * Karplus-Strong plucked string rendered into a cached AudioBuffer. The
 * delay line length is an integer number of samples; the exact pitch is
 * reached with a playbackRate correction.
 */
function pluckBuffer(ctx, R, kind, midi, opts) {
  R = res(ctx, R);
  const key = kind + ':' + midi;
  let e = R.plucks.get(key);
  if (e) { R.plucks.delete(key); R.plucks.set(key, e); return e; }
  const sr = ctx.sampleRate;
  const f = mtof(midi);
  const N = Math.max(2, Math.round(sr / f));
  const rate = f / (sr / N);
  const len = Math.floor(sr * opts.seconds);
  const buf = ctx.createBuffer(1, len, sr);
  const y = buf.getChannelData(0);
  // Excitation: noise burst, smoothed by a one-pole low-pass (brightness).
  let seed = (midi * 2654435761 + kind.length * 97) >>> 0;
  let lp = 0;
  const b = opts.bright;
  const pick = Math.max(1, Math.floor(N * (opts.pick || 0.13)));
  const ex = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const r = (seed / 4294967296) * 2 - 1;
    lp += b * (r - lp);
    ex[i] = lp;
  }
  // Pick position comb (removes some harmonics, like plucking off-centre).
  for (let i = 0; i < N; i++) y[i] = ex[i] - 0.6 * ex[(i + N - pick) % N];
  let mean = 0;
  for (let i = 0; i < N; i++) mean += y[i];
  mean /= N;
  let peak = 0;
  for (let i = 0; i < N; i++) { y[i] -= mean; peak = Math.max(peak, Math.abs(y[i])); }
  for (let i = 0; i < N; i++) y[i] /= peak || 1;
  // Frequency dependent damping: higher notes decay faster.
  const damp = Math.pow(opts.damp, 440 / Math.max(60, f) * 0.25 + 0.75);
  const s = opts.stretch || 0.5;
  for (let i = N; i < len; i++) {
    y[i] = damp * ((1 - s) * y[i - N] + s * y[i - N + 1 < i ? i - N + 1 : i - N]);
  }
  // Short fade out at the end of the buffer.
  const fade = Math.min(len - N, Math.floor(sr * 0.05));
  for (let i = 0; i < fade; i++) y[len - 1 - i] *= i / fade;
  e = { buf, rate };
  R.plucks.set(key, e);
  if (R.plucks.size > 160) R.plucks.delete(R.plucks.keys().next().value);
  return e;
}

function playPluck(ctx, out, t, midi, dur, vel, R, kind, opts, tone) {
  const { buf, rate } = pluckBuffer(ctx, R, kind, Math.round(midi), opts);
  const s = ctx.createBufferSource();
  s.buffer = buf;
  s.playbackRate.value = rate * Math.pow(2, (midi - Math.round(midi)) / 12);
  const g = gain(ctx, 0);
  const len = Math.min(buf.duration / s.playbackRate.value, Math.max(dur, 0.05) + opts.ring);
  g.gain.setValueAtTime(vel * opts.level, t);
  g.gain.setValueAtTime(vel * opts.level, t + len - 0.06);
  g.gain.linearRampToValueAtTime(0, t + len);
  let node = s;
  if (tone) {
    const f = filter(ctx, 'lowpass', tone, 0.5, t);
    node.connect(f);
    node = f;
  }
  node.connect(g).connect(out);
  s.start(t);
  s.stop(t + len + 0.01);
  return g;
}

// ---------------------------------------------------------------- pitched

/** FM electric piano (Rhodes-like). */
function epiano(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const end = t + dur + 1.2;
  const c = osc(ctx, 'sine', f, t, end);
  const m = osc(ctx, 'sine', f, t, end);
  const mg = gain(ctx, 0);
  const idx = f * (0.6 + vel * 1.6);
  mg.gain.setValueAtTime(idx, t);
  mg.gain.setTargetAtTime(idx * 0.12, t, 0.18);
  m.connect(mg).connect(c.frequency);
  // Tine "bark": a quick inharmonic partial.
  const tine = osc(ctx, 'sine', f * 7.1, t, t + 0.3);
  const tg = gain(ctx, 0);
  perc(tg.gain, t, 0.12 * vel, 0.002, 0.12);
  tine.connect(tg).connect(out);
  const g = gain(ctx, 0);
  const decay = 2.6 - Math.min(1.8, (midi - 48) * 0.04);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.55, t + 0.004);
  g.gain.setTargetAtTime(vel * 0.25, t + 0.004, decay * 0.3);
  const off = t + dur;
  if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(off);
  else g.gain.setValueAtTime(vel * 0.25, off);
  g.gain.setTargetAtTime(0, off, 0.08);
  c.connect(g).connect(out);
  c.stop(off + 0.6); m.stop(off + 0.6);
}

/** Acoustic-ish piano: additive periodic wave, decaying low-pass, hammer. */
function piano(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const w = harmonicWave(ctx, R, 'piano', [1, 0.55, 0.32, 0.22, 0.12, 0.09, 0.05, 0.04, 0.02, 0.015]);
  const sustain = Math.max(0.6, 3.2 - (midi - 36) * 0.05);
  const end = t + Math.min(dur + 0.35, sustain * 1.4) + 0.1;
  const lp = filter(ctx, 'lowpass', f * (3 + vel * 5), 0.6, t);
  lp.frequency.setTargetAtTime(nyq(ctx, f * 1.6 + 300), t, sustain * 0.35);
  const g = gain(ctx, 0);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vel * 0.5, t + 0.003);
  g.gain.setTargetAtTime(0, t + 0.003, sustain * 0.33);
  const off = t + dur;
  if (off < end - 0.15) {
    if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(off);
    g.gain.setTargetAtTime(0, off, 0.06);
  }
  for (const det of [-1.4, 1.4]) {
    const o = osc(ctx, w, f, t, end);
    o.detune.value = det;
    o.connect(lp);
  }
  lp.connect(g).connect(out);
  // Hammer knock.
  const n = noiseSrc(ctx, R, t, t + 0.05);
  const nf = filter(ctx, 'bandpass', Math.min(6000, f * 4), 1.2, t);
  const ng = gain(ctx, 0);
  perc(ng.gain, t, 0.05 * vel, 0.001, 0.025);
  n.connect(nf).connect(ng).connect(out);
}

function upright(ctx, out, t, midi, dur, vel, R) {
  playPluck(ctx, out, t, midi, Math.min(dur, 1.2), vel, R, 'upright',
    { seconds: 1.6, bright: 0.18, damp: 0.994, ring: 0.12, level: 1.1, pick: 0.2 }, 700);
  // Body: a soft sine fundamental with a thumb attack.
  const f = mtof(midi);
  const o = osc(ctx, 'sine', f, t, t + dur + 0.3);
  const g = gain(ctx, 0);
  adsr(g.gain, t, Math.min(dur, 1.1), vel * 0.35, 0.01, 0.4, 0.35, 0.12);
  o.connect(g).connect(out);
}

function guitar(ctx, out, t, midi, dur, vel, R) {
  playPluck(ctx, out, t, midi, dur, vel, R, 'guitar',
    { seconds: 2.2, bright: 0.45, damp: 0.997, ring: 0.5, level: 0.7, pick: 0.17 }, 3200);
}

function uke(ctx, out, t, midi, dur, vel, R) {
  playPluck(ctx, out, t, midi, dur, vel, R, 'uke',
    { seconds: 1.2, bright: 0.65, damp: 0.993, ring: 0.25, level: 0.6, pick: 0.25 }, 4500);
}

function harp(ctx, out, t, midi, dur, vel, R) {
  playPluck(ctx, out, t, midi, dur + 1.2, vel, R, 'harp',
    { seconds: 2.6, bright: 0.3, damp: 0.9985, ring: 1.2, level: 0.65, pick: 0.5 }, 2500);
}

function pizz(ctx, out, t, midi, dur, vel, R) {
  playPluck(ctx, out, t, midi, 0.25, vel, R, 'pizz',
    { seconds: 0.6, bright: 0.25, damp: 0.985, ring: 0.2, level: 0.8, pick: 0.3 }, 1800);
}

function synthbass(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const end = t + dur + 0.3;
  const lp = filter(ctx, 'lowpass', f * 8, 6, t);
  lp.frequency.setTargetAtTime(f * 1.5, t, 0.08);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.45, 0.005, 0.2, 0.6, 0.06);
  const o = osc(ctx, 'sawtooth', f, t, stop);
  const sub = osc(ctx, 'sine', f, t, stop);
  const sg = gain(ctx, 0.6);
  o.connect(lp).connect(g);
  sub.connect(sg).connect(g);
  g.connect(out);
  void end;
}

function chipbass(ctx, out, t, midi, dur, vel, R) {
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur * 0.9, vel * 0.55, 0.002, 0.05, 0.9, 0.02);
  osc(ctx, 'triangle', mtof(midi), t, stop).connect(g).connect(out);
}

function marimba(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const dec = Math.max(0.25, 1.1 - (midi - 48) * 0.02);
  const parts = [[1, 0.6, dec], [3.93, 0.12, dec * 0.2], [9.2, 0.03, 0.05]];
  for (const [r, a, d] of parts) {
    if (f * r > 16000) continue;
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.002, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
  const n = noiseSrc(ctx, R, t, t + 0.03);
  const nf = filter(ctx, 'bandpass', Math.min(8000, f * 2), 2, t);
  const ng = gain(ctx, 0);
  perc(ng.gain, t, 0.08 * vel, 0.001, 0.015);
  n.connect(nf).connect(ng).connect(out);
}

function kalimba(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const parts = [[1, 0.5, 1.0], [5.4, 0.08, 0.08], [2.0, 0.06, 0.3]];
  for (const [r, a, d] of parts) {
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.002, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
}

function vibes(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = Math.min(perc(g.gain, t, vel * 0.42, 0.003, 2.4), t + dur + 0.9);
  if (stop < t + 2.4) {
    if (g.gain.cancelAndHoldAtTime) g.gain.cancelAndHoldAtTime(t + dur + 0.3);
    g.gain.setTargetAtTime(0, t + dur + 0.3, 0.12);
  }
  const trem = gain(ctx, 1);
  const l = osc(ctx, 'sine', 5.2, t, stop + 0.1);
  const lg = gain(ctx, 0.28);
  l.connect(lg).connect(trem.gain);
  osc(ctx, 'sine', f, t, stop + 0.1).connect(g);
  const h = gain(ctx, 0);
  const hs = perc(h.gain, t, vel * 0.1, 0.002, 0.5);
  osc(ctx, 'sine', f * 4, t, hs).connect(h).connect(trem);
  g.connect(trem).connect(out);
}

function steeldrum(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const parts = [[1, 0.42, 1.1, 0], [2, 0.3, 0.8, 6], [3, 0.1, 0.4, -4], [4.2, 0.05, 0.2, 0]];
  for (const [r, a, d, det] of parts) {
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.006, d);
    const o = osc(ctx, 'sine', f * r, t, stop);
    o.detune.setValueAtTime(det - 25, t);
    o.detune.linearRampToValueAtTime(det, t + 0.04);
    o.connect(g).connect(out);
  }
}

function glock(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const parts = [[1, 0.35, 1.6], [2.76, 0.12, 0.45], [5.4, 0.05, 0.18]];
  for (const [r, a, d] of parts) {
    if (f * r > 18000) continue;
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.001, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
}

function celesta(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  for (const [r, a, d] of [[1, 0.35, 1.1], [4, 0.07, 0.25], [2, 0.05, 0.5]]) {
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.002, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
}

function musicbox(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  for (const [r, a, d] of [[1, 0.32, 1.4], [2, 0.06, 0.4], [5.95, 0.07, 0.12], [8.9, 0.03, 0.06]]) {
    if (f * r > 18000) continue;
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.0015, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
  const n = noiseSrc(ctx, R, t, t + 0.02);
  const nf = filter(ctx, 'highpass', 6000, 0.7, t);
  const ng = gain(ctx, 0);
  perc(ng.gain, t, 0.03 * vel, 0.001, 0.01);
  n.connect(nf).connect(ng).connect(out);
}

/** Church/tubular bell: inharmonic partials with long decays. */
function bells(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const parts = [[0.5, 0.18, 3.5], [1, 0.3, 2.6], [1.19, 0.12, 2.0], [1.5, 0.1, 1.6], [2, 0.12, 1.4], [2.52, 0.06, 1.0], [3.0, 0.05, 0.7], [4.1, 0.03, 0.4]];
  for (const [r, a, d] of parts) {
    if (f * r > 16000) continue;
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.002, d);
    osc(ctx, 'sine', f * r, t, stop).connect(g).connect(out);
  }
}

/** Strings ensemble pad: detuned saws through a soft low-pass. */
function strings(ctx, out, t, midi, dur, vel, R, o = {}) {
  const f = mtof(midi);
  const a = o.attack ?? 0.28;
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.16, a, 0.4, 0.85, o.release ?? 0.55);
  const lp = filter(ctx, 'lowpass', Math.min(9000, 900 + f * 2 + vel * 1600), 0.4, t);
  const freqs = [];
  for (const det of [-9, 0, 8]) {
    const s = osc(ctx, 'sawtooth', f, t, stop);
    s.detune.value = det;
    freqs.push(s.frequency);
    s.connect(lp);
  }
  vibrato(ctx, freqs, t, stop, 5.1, f * 0.004, 0.25);
  lp.connect(g).connect(out);
}

function stringsStac(ctx, out, t, midi, dur, vel, R) {
  strings(ctx, out, t, midi, Math.min(dur, 0.12), vel * 1.4, R, { attack: 0.012, release: 0.12 });
}

/** Nyckelharpa-like bowed fiddle: saw + bright body resonances + shimmer. */
function fiddle(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.2, 0.06, 0.2, 0.8, 0.18);
  const s = osc(ctx, 'sawtooth', f, t, stop);
  vibrato(ctx, s.frequency, t, stop, 5.6, f * 0.006, 0.18);
  const b1 = filter(ctx, 'peaking', 950, 2.5, t); b1.gain.value = 9;
  const b2 = filter(ctx, 'peaking', 2600, 3, t); b2.gain.value = 7;
  const lp = filter(ctx, 'lowpass', 5200, 0.5, t);
  s.connect(b1).connect(b2).connect(lp).connect(g).connect(out);
  // Sympathetic strings: quiet, slowly blooming upper partials.
  const sym = gain(ctx, 0);
  adsr(sym.gain, t, dur, vel * 0.035, 0.25, 0.3, 0.8, 0.8);
  for (const r of [2.003, 3.0]) osc(ctx, 'sine', f * r, t, stop + 0.6).connect(sym);
  sym.connect(out);
}

function accordion(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.11, 0.035, 0.1, 0.9, 0.06);
  const lp = filter(ctx, 'lowpass', 3200, 0.8, t);
  const bp = filter(ctx, 'peaking', 1400, 1.5, t); bp.gain.value = 5;
  const p = pulseWave(ctx, R, 0.3);
  for (const det of [-11, 0, 12]) {
    const o = osc(ctx, p, f, t, stop);
    o.detune.value = det;
    o.connect(lp);
  }
  const low = osc(ctx, 'sawtooth', f / 2, t, stop);
  const lg = gain(ctx, 0.35);
  low.connect(lg).connect(lp);
  lp.connect(bp).connect(g).connect(out);
}

function organ(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const w = harmonicWave(ctx, R, 'organ', [1, 0.75, 0.5, 0.45, 0, 0.25, 0, 0.2]);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.17, 0.008, 0.05, 1, 0.08);
  const o = osc(ctx, w, f, t, stop);
  vibrato(ctx, o.frequency, t, stop, 6.4, f * 0.003, 0);
  const sub = osc(ctx, 'sine', f / 2, t, stop);
  const sg = gain(ctx, 0.5);
  sub.connect(sg).connect(g);
  o.connect(g);
  // Percussion click (3rd harmonic).
  const pg = gain(ctx, 0);
  const ps = perc(pg.gain, t, vel * 0.08, 0.002, 0.25);
  osc(ctx, 'sine', f * 3, t, ps).connect(pg).connect(out);
  g.connect(out);
}

/** Synth lead: two detuned saws with a filter envelope and vibrato. */
function lead(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.16, 0.01, 0.2, 0.7, 0.1);
  const lp = filter(ctx, 'lowpass', f * 10, 2, t);
  lp.frequency.setTargetAtTime(nyq(ctx, f * 3.5), t, 0.12);
  const freqs = [];
  for (const [ty, det] of [['sawtooth', -7], ['square', 7]]) {
    const o = osc(ctx, ty, f, t, stop);
    o.detune.value = det;
    freqs.push(o.frequency);
    o.connect(lp);
  }
  vibrato(ctx, freqs, t, stop, 5.5, f * 0.006, 0.3);
  lp.connect(g).connect(out);
}

function chipVoice(ctx, out, t, midi, dur, vel, R, duty) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur * 0.92, vel * 0.15, 0.001, 0.12, 0.65, 0.02);
  const o = osc(ctx, pulseWave(ctx, R, duty), f, t, stop);
  if (dur > 0.3) vibrato(ctx, o.frequency, t, stop, 6, f * 0.012, 0.18);
  o.connect(g).connect(out);
}
const square = (ctx, out, t, m, d, v, R) => chipVoice(ctx, out, t, m, d, v, R, 0.5);
const pulse = (ctx, out, t, m, d, v, R) => chipVoice(ctx, out, t, m, d, v, R, 0.25);
const pulse12 = (ctx, out, t, m, d, v, R) => chipVoice(ctx, out, t, m, d, v * 0.9, R, 0.125);

const VOWELS = {
  a: [[730, 1], [1090, 0.5], [2440, 0.22]],
  o: [[570, 1], [840, 0.45], [2410, 0.15]],
  u: [[320, 1], [870, 0.3], [2240, 0.1]],
};

/** Choir pad: detuned saws through formant filters, slow attack. */
function choir(ctx, out, t, midi, dur, vel, R, vowel = 'a') {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.5, 0.32, 0.4, 0.85, 0.7);
  const src = gain(ctx, 1);
  const fa = [], fb = [];
  for (const det of [-12, -3, 5, 13]) {
    const o = osc(ctx, 'sawtooth', f, t, stop);
    o.detune.value = det;
    (det < 0 ? fa : fb).push(o.frequency);
    o.connect(src);
  }
  vibrato(ctx, fa, t, stop, 4.4, f * 0.007, 0.3);
  vibrato(ctx, fb, t, stop, 4.9, f * 0.006, 0.35);
  for (const [ff, a] of VOWELS[vowel] || VOWELS.a) {
    const bp = filter(ctx, 'bandpass', ff, 7, t);
    const fg = gain(ctx, a * 0.5);
    src.connect(bp).connect(fg).connect(g);
  }
  g.connect(out);
}
const choirOo = (ctx, out, t, m, d, v, R) => choir(ctx, out, t, m, d, v, R, 'u');

function flute(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.3, 0.05, 0.15, 0.8, 0.09);
  const o = osc(ctx, 'sine', f, t, stop);
  const o2 = osc(ctx, 'triangle', f * 2, t, stop);
  const g2 = gain(ctx, 0.12);
  vibrato(ctx, o.frequency, t, stop, 5.2, f * 0.006, 0.25);
  o.connect(g);
  o2.connect(g2).connect(g);
  const n = noiseSrc(ctx, R, t, stop);
  const nf = filter(ctx, 'bandpass', Math.min(9000, f * 2), 3, t);
  const ng = gain(ctx, 0);
  adsr(ng.gain, t, dur, vel * 0.25, 0.03, 0.1, 0.35, 0.05);
  n.connect(nf).connect(ng).connect(out);
  g.connect(out);
}

/** Brass section: saw swell with a "blat" filter envelope and pitch scoop. */
function brass(ctx, out, t, midi, dur, vel, R, o = {}) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.15, 0.04, 0.2, 0.75, 0.12);
  const lp = filter(ctx, 'lowpass', f * 1.2, 1.2, t);
  lp.frequency.linearRampToValueAtTime(nyq(ctx, f * (3 + vel * 4) * (o.bright || 1)), t + 0.07);
  lp.frequency.setTargetAtTime(nyq(ctx, f * 2.6 * (o.bright || 1)), t + 0.08, 0.25);
  const freqs = [];
  for (const det of [-6, 6]) {
    const s = osc(ctx, 'sawtooth', f, t, stop);
    s.detune.setValueAtTime(det - 35, t);
    s.detune.linearRampToValueAtTime(det, t + 0.05);
    freqs.push(s.frequency);
    s.connect(lp);
  }
  vibrato(ctx, freqs, t, stop, 5, f * 0.004, 0.35);
  lp.connect(g).connect(out);
}

/** Reed lead (saxophone-ish): saw with formant peaks and breath. */
function sax(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.14, 0.035, 0.2, 0.8, 0.09);
  const s = osc(ctx, 'sawtooth', f, t, stop);
  s.detune.setValueAtTime(-30, t);
  s.detune.linearRampToValueAtTime(0, t + 0.06);
  vibrato(ctx, s.frequency, t, stop, 5.3, f * 0.008, 0.3);
  const lp = filter(ctx, 'lowpass', 2400 + vel * 1500, 0.8, t);
  const p1 = filter(ctx, 'peaking', 600, 2, t); p1.gain.value = 8;
  const p2 = filter(ctx, 'peaking', 1700, 3, t); p2.gain.value = 6;
  s.connect(p1).connect(p2).connect(lp).connect(g).connect(out);
  const n = noiseSrc(ctx, R, t, stop);
  const nf = filter(ctx, 'bandpass', 2000, 1.5, t);
  const ng = gain(ctx, 0);
  adsr(ng.gain, t, dur, vel * 0.03, 0.02, 0.1, 0.5, 0.05);
  n.connect(nf).connect(ng).connect(out);
}

/** Timpani: pitched drum with an inharmonic membrane and a felt thump. */
function timpani(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const parts = [[1, 0.6, 2.2], [1.5, 0.25, 1.4], [1.98, 0.15, 1.0], [2.44, 0.08, 0.6]];
  for (const [r, a, d] of parts) {
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, a * vel, 0.008, d);
    const o = osc(ctx, 'sine', f * r * 1.03, t, stop);
    o.frequency.setTargetAtTime(f * r, t, 0.05);
    o.connect(g).connect(out);
  }
  const n = noiseSrc(ctx, R, t, t + 0.25);
  const nf = filter(ctx, 'lowpass', 320, 0.8, t);
  const ng = gain(ctx, 0);
  perc(ng.gain, t, vel * 0.5, 0.003, 0.12);
  n.connect(nf).connect(ng).connect(out);
}

/** Muted trombone with a "wah" (used by the defeat jingle). */
function trombone(ctx, out, t, midi, dur, vel, R) {
  const f = mtof(midi);
  const g = gain(ctx, 0);
  const stop = adsr(g.gain, t, dur, vel * 0.2, 0.05, 0.2, 0.8, 0.2);
  const s = osc(ctx, 'sawtooth', f, t, stop);
  if (dur > 1) vibrato(ctx, s.frequency, t, stop, 4.5, f * 0.02, 0.4);
  const lp = filter(ctx, 'lowpass', 300, 4, t);
  lp.frequency.linearRampToValueAtTime(1400, t + Math.min(0.25, dur * 0.4));
  lp.frequency.setTargetAtTime(700, t + 0.3, 0.3);
  s.connect(lp).connect(g).connect(out);
}

export const INSTRUMENTS = {
  epiano, piano, upright, guitar, uke, harp, pizz, synthbass, chipbass,
  marimba, kalimba, vibes, steeldrum, glock, celesta, musicbox, bells,
  strings, stringsStac, fiddle, accordion, organ, lead, square, pulse, pulse12,
  choir, choirOo, flute, brass, sax, timpani, trombone,
};

// ---------------------------------------------------------------- drums

function noiseHit(ctx, out, t, R, { type = 'bandpass', f = 3000, q = 1, peak = 0.5, a = 0.001, d = 0.1, rate = 1 }) {
  const g = gain(ctx, 0);
  const stop = perc(g.gain, t, peak, a, d);
  const n = noiseSrc(ctx, R, t, stop, rate);
  n.connect(filter(ctx, type, f, q, t)).connect(g).connect(out);
  return stop;
}

function toneHit(ctx, out, t, type, f0, f1, glide, peak, d) {
  const g = gain(ctx, 0);
  const stop = perc(g.gain, t, peak, 0.002, d);
  const o = osc(ctx, type, f0, t, stop);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + glide);
  o.connect(g).connect(out);
  return stop;
}

const METAL = [205.3, 304.4, 369.6, 522.7, 540, 800];
function metal(ctx, out, t, mult, peak, d, hp) {
  const g = gain(ctx, 0);
  const stop = perc(g.gain, t, peak, 0.001, d);
  const f1 = filter(ctx, 'highpass', hp, 0.7, t);
  const f2 = filter(ctx, 'bandpass', hp * 1.6, 0.8, t);
  for (const f of METAL) osc(ctx, 'square', f * mult, t, stop).connect(f1);
  f1.connect(f2).connect(g).connect(out);
}

export const DRUMS = {
  kick(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 140, 42, 0.11, v * 0.9, 0.38);
    noiseHit(ctx, out, t, R, { type: 'lowpass', f: 1500, peak: v * 0.12, d: 0.015 });
  },
  snare(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'triangle', 200, 160, 0.05, v * 0.35, 0.09);
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 1400, q: 0.6, peak: v * 0.45, d: 0.18 });
  },
  brush(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'bandpass', f: 3800, q: 0.6, peak: v * 0.2, a: 0.025, d: 0.22 });
  },
  rim(ctx, out, t, v) {
    toneHit(ctx, out, t, 'triangle', 1750, 1700, 0.01, v * 0.25, 0.035);
    toneHit(ctx, out, t, 'sine', 480, 470, 0.01, v * 0.2, 0.04);
  },
  hat(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 7500, q: 0.8, peak: v * 0.22, d: 0.045 });
  },
  ohat(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 6500, q: 0.8, peak: v * 0.18, d: 0.32 });
  },
  ride(ctx, out, t, v, R) {
    metal(ctx, out, t, 3.1, v * 0.06, 0.9, 4000);
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 8000, peak: v * 0.06, d: 0.5 });
    toneHit(ctx, out, t, 'sine', 3520, 3520, 0, v * 0.03, 0.4);
  },
  crash(ctx, out, t, v, R) {
    metal(ctx, out, t, 2.2, v * 0.07, 1.7, 3500);
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 4000, q: 0.5, peak: v * 0.22, d: 1.8 });
  },
  shaker(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'bandpass', f: 6500, q: 1.2, peak: v * 0.16, a: 0.012, d: 0.06 });
  },
  tamb(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 6000, peak: v * 0.14, a: 0.003, d: 0.16 });
    metal(ctx, out, t, 9, v * 0.025, 0.12, 6000);
  },
  clave(ctx, out, t, v) { toneHit(ctx, out, t, 'sine', 2500, 2500, 0, v * 0.25, 0.06); },
  block(ctx, out, t, v) {
    toneHit(ctx, out, t, 'triangle', 1050, 980, 0.02, v * 0.3, 0.07);
  },
  conga(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 360, 320, 0.04, v * 0.45, 0.25);
    noiseHit(ctx, out, t, R, { f: 2200, q: 1, peak: v * 0.08, d: 0.03 });
  },
  congalo(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 240, 205, 0.05, v * 0.5, 0.32);
    noiseHit(ctx, out, t, R, { f: 1600, q: 1, peak: v * 0.06, d: 0.03 });
  },
  bongo(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 520, 480, 0.03, v * 0.35, 0.13);
    noiseHit(ctx, out, t, R, { f: 3500, q: 1, peak: v * 0.06, d: 0.02 });
  },
  bongolo(ctx, out, t, v) { toneHit(ctx, out, t, 'sine', 390, 350, 0.03, v * 0.38, 0.16); },
  tom(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 150, 95, 0.12, v * 0.6, 0.42);
    noiseHit(ctx, out, t, R, { type: 'lowpass', f: 1200, peak: v * 0.12, d: 0.05 });
  },
  logdrum(ctx, out, t, v) {
    toneHit(ctx, out, t, 'sine', 300, 290, 0.02, v * 0.35, 0.3);
    toneHit(ctx, out, t, 'sine', 780, 770, 0.02, v * 0.1, 0.12);
  },
  tri(ctx, out, t, v) {
    toneHit(ctx, out, t, 'sine', 4200, 4200, 0, v * 0.06, 1.2);
    toneHit(ctx, out, t, 'sine', 11200, 11200, 0, v * 0.025, 0.7);
  },
  clap(ctx, out, t, v, R) {
    for (const dt of [0, 0.011, 0.022]) noiseHit(ctx, out, t + dt, R, { f: 1300, q: 1.4, peak: v * 0.3, d: 0.03 });
    noiseHit(ctx, out, t + 0.03, R, { f: 1200, q: 1.2, peak: v * 0.25, d: 0.18 });
  },
  cowbell(ctx, out, t, v) {
    const g = gain(ctx, 0);
    const stop = perc(g.gain, t, v * 0.12, 0.001, 0.3);
    const bp = filter(ctx, 'bandpass', 900, 2, t);
    osc(ctx, 'square', 545, t, stop).connect(bp);
    osc(ctx, 'square', 815, t, stop).connect(bp);
    bp.connect(g).connect(out);
  },
  taiko(ctx, out, t, v, R) {
    toneHit(ctx, out, t, 'sine', 95, 48, 0.25, v * 0.95, 0.9);
    noiseHit(ctx, out, t, R, { type: 'lowpass', f: 600, peak: v * 0.4, d: 0.15 });
  },
  chuff(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'bandpass', f: 1500, q: 0.8, peak: v * 0.24, a: 0.008, d: 0.12 });
  },
  chipkick(ctx, out, t, v) { toneHit(ctx, out, t, 'square', 180, 40, 0.08, v * 0.18, 0.12); },
  chipsnare(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'lowpass', f: 6000, peak: v * 0.3, d: 0.12, rate: 0.25 });
  },
  chiphat(ctx, out, t, v, R) {
    noiseHit(ctx, out, t, R, { type: 'highpass', f: 9000, peak: v * 0.12, d: 0.03, rate: 0.5 });
  },
};

/** Stereo position of each drum (-1..1) used by the music player. */
export const DRUM_PAN = {
  kick: 0, snare: 0.05, brush: 0.1, rim: 0.1, hat: 0.3, ohat: 0.3, ride: -0.35, crash: -0.25,
  shaker: 0.45, tamb: -0.4, clave: 0.35, block: -0.3, conga: -0.3, congalo: -0.15, bongo: 0.3,
  bongolo: 0.2, tom: -0.2, logdrum: 0.25, tri: 0.5, clap: 0, cowbell: 0.35, taiko: 0,
  chuff: -0.1, chipkick: 0, chipsnare: 0, chiphat: 0.2,
};

/** Play a named drum (exported for sfx and the player). */
export function playDrum(ctx, out, t, name, vel, R) {
  const fn = DRUMS[name];
  if (fn) fn(ctx, out, t, vel, R);
}

/** Play a named pitched instrument. */
export function playNote(ctx, out, t, inst, midi, dur, vel, R) {
  const fn = INSTRUMENTS[inst];
  if (fn) fn(ctx, out, t, midi, dur, vel, R);
}

// Low-level helpers shared with sfx.js.
export { osc, gain, filter, noiseSrc, perc, adsr, pulseWave };
