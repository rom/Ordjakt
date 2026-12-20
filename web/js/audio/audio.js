// Ordjakt audio: procedural music and synthesized sound effects, all made
// with the Web Audio API (no sample files, no network).
//
//   import { Audio } from './audio/audio.js';
//   const audio = new Audio();          // AudioContext is created lazily
//   audio.unlock();                     // call from a user gesture (also automatic
//                                       // on the first pointerdown/keydown/touchend)
//   audio.setVolumes({ music: 0.6, sfx: 0.8 });   // 0..1 (master: optional)
//   audio.playMusic('level-7');         // crossfades from the current track
//   audio.playMusic('victory', { then: 'menu' }); // jingle, then continue
//   audio.stopMusic(800);
//   audio.sfx('tile_place');            // see SFX_NAMES; opts: { pitch, vol, pan, delay, combo, i, seconds, final }
//   audio.muted = true; audio.musicMuted = true; audio.sfxMuted = true;
//   audio.suspend(); audio.resume();
//
// Nothing here throws when Web Audio is unavailable or blocked: calls become
// no-ops. Track ids: TRACK_IDS (title, menu, level-1..level-40, boss,
// megaboss, victory, defeat, film). LEVEL_SCENES maps levels to scenes.
//
// Graph:  music players ─┬─ musicDry ─┐
//                        └─ musicWet ─┼─ convolver(reverb) ─┐
//         sfx voices ────┬─ sfxDry ───┤                     │
//                        └─ sfxWet ───┘                     │
//                                   compressor ◄────────────┘ ─ masterGain ─ destination

import { makeResources } from './instruments.js';
import { SongPlayer } from './music.js';
import { SFX, SFX_NAMES } from './sfx.js';
import { generateTrack, TRACK_IDS, LEVEL_SCENES, sceneForLevel } from './tracks.js';

export { TRACK_IDS, LEVEL_SCENES, SFX_NAMES, sceneForLevel, generateTrack };

const curve = (v) => { const x = Math.max(0, Math.min(1, Number(v) || 0)); return x * x; };

/** Stereo reverb impulse: decaying, progressively darker noise. */
function makeImpulse(ctx, seconds = 2.4, decay = 3.2) {
  const sr = ctx.sampleRate;
  const len = Math.floor(sr * seconds);
  const buf = ctx.createBuffer(2, len, sr);
  let seed = 0x9e3779b9;
  for (let ch = 0; ch < 2; ch++) {
    const d = buf.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < len; i++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const r = (seed / 4294967296) * 2 - 1;
      const x = i / len;
      const k = 0.9 - 0.75 * x;          // low-pass coefficient: brighter early, darker late
      lp += k * (r - lp);
      const early = i < sr * 0.08 && (i % Math.floor(sr * 0.011 + ch * 37)) === 0 ? 0.6 : 0;
      d[i] = (lp + early) * Math.pow(1 - x, decay) * (i < 64 ? i / 64 : 1);
    }
  }
  return buf;
}

/** Build the bus graph on any (realtime or offline) context. */
export function buildGraph(ctx) {
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -16;
  comp.knee.value = 12;
  comp.ratio.value = 3.5;
  comp.attack.value = 0.008;
  comp.release.value = 0.25;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 28;
  const master = ctx.createGain();
  master.gain.value = 0.85;
  hp.connect(comp).connect(master).connect(ctx.destination);
  const reverb = ctx.createConvolver();
  reverb.buffer = makeImpulse(ctx);
  const revReturn = ctx.createGain();
  revReturn.gain.value = 0.55;
  reverb.connect(revReturn).connect(hp);
  const bus = (to, v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(to); return g; };
  return {
    master, comp,
    musicDry: bus(hp, 0.36), musicWet: bus(reverb, 0.36),
    sfxDry: bus(hp, 0.64), sfxWet: bus(reverb, 0.64),
    R: makeResources(ctx),
  };
}

let rndSeed = 12345;
const rnd = () => { rndSeed = (Math.imul(rndSeed, 1103515245) + 12345) >>> 0; return rndSeed / 4294967296; };

function playSfxInto(ctx, G, name, opts, t) {
  const fn = SFX[name];
  if (!fn) return null;
  const o = Object.assign({}, opts);
  o.ps = Math.pow(2, (Number(o.pitch) || 0) / 12);
  o.rnd = rnd;
  const g = ctx.createGain();
  g.gain.value = o.vol == null ? 1 : Math.max(0, Math.min(2, o.vol));
  let node = g;
  if (o.pan && ctx.createStereoPanner) {
    const p = ctx.createStereoPanner();
    p.pan.value = Math.max(-1, Math.min(1, o.pan));
    g.connect(p);
    node = p;
  }
  node.connect(G.sfxDry);
  const send = ctx.createGain();
  send.gain.value = o.rev == null ? 0.18 : o.rev;
  node.connect(send).connect(G.sfxWet);
  const dur = fn(ctx, g, t, o, G.R) || 1;
  return { g, dur };
}

export class Audio {
  constructor({ autoUnlock = true, autoSuspend = true } = {}) {
    this.ctx = null;
    this.G = null;
    this.vol = { music: 0.6, sfx: 0.8, master: 1 };
    this._muted = { all: false, music: false, sfx: false };
    this.current = null;        // { id, player }
    this.pendingTrack = null;   // track requested before unlock
    this._lastSfx = new Map();
    this._active = 0;
    this._userSuspended = false;
    this._listeners = [];
    if (autoUnlock && typeof window !== 'undefined' && window.addEventListener) {
      const h = () => { this.unlock(); if (this.ctx && this.ctx.state === 'running') this._removeListeners(); };
      for (const ev of ['pointerdown', 'keydown', 'touchend', 'click']) {
        window.addEventListener(ev, h, { capture: true, passive: true });
        this._listeners.push([ev, h]);
      }
    }
    if (autoSuspend && typeof document !== 'undefined' && document.addEventListener) {
      this._vis = () => {
        if (!this.ctx) return;
        if (document.hidden) this.ctx.suspend().catch(() => {});
        else if (!this._userSuspended) this.ctx.resume().catch(() => {});
      };
      document.addEventListener('visibilitychange', this._vis);
    }
  }

  /** True when Web Audio exists in this browser. */
  get available() {
    return typeof window !== 'undefined' && !!(window.AudioContext || window.webkitAudioContext);
  }

  /** True once the context runs (sound can be heard). */
  get unlocked() { return !!this.ctx && this.ctx.state === 'running'; }

  get currentTrack() { return this.current ? this.current.id : null; }

  _removeListeners() {
    for (const [ev, h] of this._listeners) window.removeEventListener(ev, h, { capture: true });
    this._listeners = [];
  }

  /** Create/resume the AudioContext. Call from a user gesture. */
  unlock() {
    try {
      if (!this.ctx) {
        if (!this.available) return false;
        const AC = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AC({ latencyHint: 'interactive' });
        this.G = buildGraph(this.ctx);
        this._applyGains(true);
        // iOS: play one silent sample inside the gesture.
        const b = this.ctx.createBuffer(1, 1, this.ctx.sampleRate);
        const s = this.ctx.createBufferSource();
        s.buffer = b;
        s.connect(this.ctx.destination);
        s.start(0);
      }
      if (this.ctx.state !== 'running' && !this._userSuspended) {
        const p = this.ctx.resume();
        if (p && p.then) p.then(() => this._startPending()).catch(() => {});
      }
      this._startPending();
      return true;
    } catch (e) {
      return false;
    }
  }

  _startPending() {
    if (this.pendingTrack && this.ctx) {
      const { id, opts } = this.pendingTrack;
      this.pendingTrack = null;
      this.playMusic(id, opts);
    }
  }

  _applyGains(now = false) {
    if (!this.G) return;
    const m = this._muted;
    const master = m.all ? 0 : curve(this.vol.master) * 0.85;
    const music = m.music ? 0 : curve(this.vol.music) * 0.85;
    const sfx = m.sfx ? 0 : curve(this.vol.sfx) * 0.8;
    const t = this.ctx.currentTime;
    const set = (p, v) => {
      if (now) p.value = v;
      else { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.03); }
    };
    set(this.G.master.gain, master);
    set(this.G.musicDry.gain, music);
    set(this.G.musicWet.gain, music);
    set(this.G.sfxDry.gain, sfx);
    set(this.G.sfxWet.gain, sfx);
  }

  /** Volumes 0..1: { music, sfx, master }. Missing keys keep their value. */
  setVolumes(v = {}) {
    for (const k of ['music', 'sfx', 'master']) {
      if (v[k] != null && Number.isFinite(Number(v[k]))) this.vol[k] = Math.max(0, Math.min(1, Number(v[k])));
    }
    try { this._applyGains(); } catch (e) { /* ignore */ }
  }

  getVolumes() { return { ...this.vol }; }

  get muted() { return this._muted.all; }
  set muted(b) { this._muted.all = !!b; try { this._applyGains(); } catch (e) { /* ignore */ } }
  get musicMuted() { return this._muted.music; }
  set musicMuted(b) { this._muted.music = !!b; try { this._applyGains(); } catch (e) { /* ignore */ } }
  get sfxMuted() { return this._muted.sfx; }
  set sfxMuted(b) { this._muted.sfx = !!b; try { this._applyGains(); } catch (e) { /* ignore */ } }
  /** setMuted({ all, music, sfx }) */
  setMuted(m = {}) {
    for (const k of ['all', 'music', 'sfx']) if (m[k] != null) this._muted[k] = !!m[k];
    try { this._applyGains(); } catch (e) { /* ignore */ }
  }

  /**
   * Play a music track, crossfading from the current one. Re-requesting the
   * playing track does nothing unless opts.restart. opts: { fadeMs, restart,
   * then } — `then` is a track id to continue with after a non-looping jingle.
   */
  playMusic(trackId, opts = {}) {
    try {
      if (!TRACK_IDS.includes(trackId)) return false;
      if (!this.ctx) { this.pendingTrack = { id: trackId, opts }; return false; }
      if (this.current && this.current.id === trackId && !opts.restart && !this.current.player.stopped) return true;
      const song = generateTrack(trackId);
      const fadeMs = opts.fadeMs ?? (song.loop ? 1400 : 250);
      if (this.current) this.current.player.stop(fadeMs);
      const player = new SongPlayer(this.ctx, song, this.G.R, this.G.musicDry, this.G.musicWet, {
        startAt: this.ctx.currentTime + 0.1 + (song.loop ? Math.min(0.6, fadeMs / 3000) : 0.05),
        fadeIn: song.loop ? fadeMs / 2000 : 0,
        onEnded: () => {
          if (this.current && this.current.player === player) {
            this.current = null;
            if (opts.then) this.playMusic(opts.then);
          }
        },
      });
      this.current = { id: trackId, player };
      player.start();
      return true;
    } catch (e) {
      return false;
    }
  }

  /** Fade out the music. */
  stopMusic(fadeMs = 800) {
    this.pendingTrack = null;
    try {
      if (this.current) this.current.player.stop(fadeMs);
    } catch (e) { /* ignore */ }
    this.current = null;
  }

  /**
   * Play a sound effect. Returns a handle { stop(fadeMs) } (or null when
   * nothing plays). opts: pitch (semitones), vol (0..2), pan (-1..1),
   * delay (s), rev (reverb send), plus effect specific: combo (found),
   * i (score_tick step), seconds/final (countdown_clock).
   */
  sfx(name, opts = {}) {
    try {
      if (!this.ctx || !this.G || this._muted.all || this._muted.sfx) return null;
      if (this.ctx.state !== 'running') return null;
      if (!SFX[name]) return null;
      const now = this.ctx.currentTime;
      const last = this._lastSfx.get(name) || 0;
      if (now - last < 0.025 && !opts.delay) return null;      // de-duplicate bursts
      if (this._active > 40) return null;
      this._lastSfx.set(name, now);
      const res = playSfxInto(this.ctx, this.G, name, opts, now + 0.005 + Math.max(0, Number(opts.delay) || 0));
      if (!res) return null;
      this._active++;
      let done = false;
      const finish = () => { if (!done) { done = true; this._active--; try { res.g.disconnect(); } catch (e) { /* ignore */ } } };
      const timer = setTimeout(finish, (res.dur + (Number(opts.delay) || 0) + 0.5) * 1000);
      return {
        stop: (fadeMs = 80) => {
          try {
            const t = this.ctx.currentTime;
            res.g.gain.cancelScheduledValues(t);
            res.g.gain.setValueAtTime(res.g.gain.value, t);
            res.g.gain.linearRampToValueAtTime(0, t + fadeMs / 1000);
            clearTimeout(timer);
            setTimeout(finish, fadeMs + 50);
          } catch (e) { /* ignore */ }
        },
      };
    } catch (e) {
      return null;
    }
  }

  /** Pause all audio (e.g. pause menu, app hidden). */
  suspend() {
    this._userSuspended = true;
    try { if (this.ctx) return this.ctx.suspend().catch(() => {}); } catch (e) { /* ignore */ }
    return Promise.resolve();
  }

  resume() {
    this._userSuspended = false;
    try { if (this.ctx) return this.ctx.resume().catch(() => {}); } catch (e) { /* ignore */ }
    return Promise.resolve();
  }

  /** Stop everything and close the context (e.g. when exiting to the launcher). */
  dispose() {
    this.stopMusic(0);
    this._removeListeners();
    if (this._vis) document.removeEventListener('visibilitychange', this._vis);
    try { if (this.ctx) this.ctx.close(); } catch (e) { /* ignore */ }
    this.ctx = null;
    this.G = null;
  }
}

/**
 * Render `seconds` of a track (or of one sfx) offline. Used by the dev page
 * and tests to check levels. Returns a Promise<AudioBuffer>.
 */
export function renderOffline(what, seconds = 4, { sampleRate = 44100, sfx = false, opts = {} } = {}) {
  const OAC = typeof window !== 'undefined' && (window.OfflineAudioContext || window.webkitOfflineAudioContext);
  if (!OAC) return Promise.reject(new Error('no OfflineAudioContext'));
  const ctx = new OAC(2, Math.ceil(sampleRate * seconds), sampleRate);
  const G = buildGraph(ctx);
  G.master.gain.value = 0.85;
  if (sfx) {
    G.musicDry.gain.value = G.musicWet.gain.value = 0;
    playSfxInto(ctx, G, what, opts, 0.01);
  } else {
    G.sfxDry.gain.value = G.sfxWet.gain.value = 0;
    G.musicDry.gain.value = G.musicWet.gain.value = curve(0.8) * 0.85;
    const p = new SongPlayer(ctx, generateTrack(what), G.R, G.musicDry, G.musicWet, { startAt: 0 });
    p.scheduleUntil(seconds);
    p.stopped = true;
    clearTimeout(p.endTimer);
  }
  return ctx.startRendering();
}
