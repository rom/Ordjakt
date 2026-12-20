// Music playback: a look-ahead scheduler (a ~25 ms timer that schedules
// note events slightly ahead on the AudioContext clock) driving songs from
// tracks.js through the synthesized instruments.
//
// The time math is pure and exported for tests: songPosition(),
// eventsInWindow(), beatsToSeconds().

import { playNote, playDrum, DRUM_PAN } from './instruments.js';

export const TICK_MS = 25;
export const LOOKAHEAD_S = 0.15;
export const HIDDEN_LOOKAHEAD_S = 1.5;  // background tabs throttle timers to ~1 s

export const beatsToSeconds = (beats, bpm) => beats * 60 / bpm;
export const secondsToBeats = (s, bpm) => s * bpm / 60;

/**
 * Map an absolute (ever increasing) beat to a position in the song.
 * Looping songs repeat [loopStart, length) forever after the first pass.
 * Returns { pass, beat } or null when a non-looping song has ended.
 */
export function songPosition(song, abs) {
  if (abs < song.length) return { pass: 0, beat: abs };
  if (!song.loop) return null;
  const L = song.length - song.loopStart;
  const k = Math.floor((abs - song.loopStart) / L);
  return { pass: k, beat: song.loopStart + (abs - song.loopStart) - k * L };
}

function lowerBound(events, b) {
  let lo = 0, hi = events.length;
  while (lo < hi) { const m = (lo + hi) >> 1; if (events[m].b < b) lo = m + 1; else hi = m; }
  return lo;
}

/**
 * Events with absolute beat in [b0, b1). Returns [{ ev, at }] where `at` is
 * the absolute beat (so the caller can turn it into context time).
 */
export function eventsInWindow(song, b0, b1) {
  const out = [];
  if (b1 <= b0) return out;
  const ev = song.events;
  // Pass 0 (includes the intro).
  if (b0 < song.length) {
    for (let i = lowerBound(ev, b0); i < ev.length && ev[i].b < Math.min(b1, song.length); i++) out.push({ ev: ev[i], at: ev[i].b });
  }
  if (!song.loop || b1 <= song.length) return out;
  const L = song.length - song.loopStart;
  if (L <= 0) return out;
  const start = Math.max(b0, song.length);
  let k = Math.floor((start - song.loopStart) / L);
  for (;; k++) {
    const offset = k * L;                   // absolute = local + offset
    const lo = Math.max(start, song.loopStart + offset);
    const hi = Math.min(b1, song.length + offset);
    if (lo >= b1) break;
    if (hi > lo) {
      for (let i = lowerBound(ev, lo - offset); i < ev.length && ev[i].b + offset < hi; i++) {
        if (ev[i].b >= song.loopStart) out.push({ ev: ev[i], at: ev[i].b + offset });
      }
    }
  }
  return out;
}

/** Simple pre-delay-free stereo channel strip. */
function makeChannel(ctx, ch, dry, wet, panOverride) {
  const g = ctx.createGain();
  g.gain.value = ch.gain;
  let node = g;
  if (ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, panOverride ?? ch.pan ?? 0));
    g.connect(p);
    node = p;
  }
  node.connect(dry);
  if (ch.rev > 0) {
    const s = ctx.createGain();
    s.gain.value = Math.min(1, ch.rev);
    node.connect(s);
    s.connect(wet);
  }
  return g;
}

/**
 * Plays one song into (dry, wet) destinations. Several players may exist
 * at once while crossfading.
 */
export class SongPlayer {
  constructor(ctx, song, R, dry, wet, { startAt, fadeIn = 0, onEnded } = {}) {
    this.ctx = ctx;
    this.song = song;
    this.R = R;
    this.spb = 60 / song.bpm;
    this.out = ctx.createGain();
    this.wetOut = ctx.createGain();
    this.out.connect(dry);
    this.wetOut.connect(wet);
    this.startTime = startAt ?? ctx.currentTime + 0.08;
    const now = ctx.currentTime;
    for (const g of [this.out, this.wetOut]) {
      g.gain.setValueAtTime(fadeIn > 0 ? 0 : 1, now);
      if (fadeIn > 0) g.gain.linearRampToValueAtTime(1, now + fadeIn);
    }
    this.channels = new Map();
    this.scheduled = 0; // absolute beat scheduled up to
    this.timer = null;
    this.stopped = false;
    this.onEnded = onEnded;
  }

  channel(name, drum) {
    const key = drum ? name + ':' + drum : name;
    let c = this.channels.get(key);
    if (!c) {
      const ch = this.song.channels[name] || { gain: 0.3, pan: 0, rev: 0.2 };
      c = makeChannel(this.ctx, ch, this.out, this.wetOut, drum ? (DRUM_PAN[drum] ?? 0) * 0.8 : undefined);
      this.channels.set(key, c);
    }
    return c;
  }

  /** Schedule all events up to context time `until`. */
  scheduleUntil(until) {
    if (this.stopped) return;
    const ctx = this.ctx;
    const b1 = (until - this.startTime) / this.spb;
    if (b1 <= this.scheduled) return;
    const late = ctx.currentTime - 0.03;
    for (const { ev, at } of eventsInWindow(this.song, this.scheduled, b1)) {
      const t = this.startTime + at * this.spb;
      if (t < late) continue; // fell behind (throttled tab): drop rather than pile up
      const ch = this.song.channels[ev.c];
      if (!ch) continue;
      try {
        if (ch.inst === 'drums') playDrum(ctx, this.channel(ev.c, ev.n), t, ev.n, ev.v, this.R);
        else playNote(ctx, this.channel(ev.c), t, ch.inst, ev.n, ev.d * this.spb, ev.v, this.R);
      } catch (e) { /* a single voice must never break the music */ }
    }
    this.scheduled = b1;
    if (!this.song.loop && b1 >= this.song.length && !this.endTimer) {
      const endT = this.startTime + this.song.length * this.spb + 2.5;
      const ms = Math.max(0, (endT - ctx.currentTime) * 1000);
      this.endTimer = setTimeout(() => { this.dispose(); if (this.onEnded) this.onEnded(); }, ms);
    }
  }

  start() {
    const tick = () => {
      if (this.stopped) return;
      const hidden = typeof document !== 'undefined' && document.hidden;
      this.scheduleUntil(this.ctx.currentTime + (hidden ? HIDDEN_LOOKAHEAD_S : LOOKAHEAD_S));
      if (this.song.loop || this.scheduled < this.song.length) this.timer = setTimeout(tick, TICK_MS);
    };
    tick();
    return this;
  }

  /** Fade out and release. */
  stop(fadeMs = 600) {
    if (this.stopped) return;
    this.stopped = true;
    clearTimeout(this.timer);
    clearTimeout(this.endTimer);
    const now = this.ctx.currentTime;
    const f = Math.max(0.01, fadeMs / 1000);
    for (const g of [this.out, this.wetOut]) {
      try {
        g.gain.cancelScheduledValues(now);
        g.gain.setValueAtTime(g.gain.value, now);
        g.gain.linearRampToValueAtTime(0, now + f);
      } catch (e) { /* ignore */ }
    }
    setTimeout(() => this.dispose(), fadeMs + 3000);
  }

  dispose() {
    this.stopped = true;
    clearTimeout(this.timer);
    clearTimeout(this.endTimer);
    try { this.out.disconnect(); this.wetOut.disconnect(); } catch (e) { /* ignore */ }
    this.channels.clear();
  }

  /** Song position (seconds into the song, loop-aware) for UI/debugging. */
  position() {
    const abs = (this.ctx.currentTime - this.startTime) / this.spb;
    const p = songPosition(this.song, Math.max(0, abs));
    return p ? p.beat * this.spb : null;
  }
}
