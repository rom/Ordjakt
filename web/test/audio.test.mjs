// Tests for the pure parts of js/audio (no AudioContext needed):
// track generation, level/scene mapping and the scheduler's time math.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  generateTrack, trackSpec, TRACK_IDS, LEVEL_SCENES, sceneForLevel, STYLES,
  parseChord, parseProg, swingBeat, songSeconds, INSTRUMENT_NAMES,
} from '../js/audio/tracks.js';
import { songPosition, eventsInWindow, beatsToSeconds, secondsToBeats } from '../js/audio/music.js';
import { INSTRUMENTS, DRUMS } from '../js/audio/instruments.js';
import { SFX_NAMES } from '../js/audio/sfx.js';
import { Audio } from '../js/audio/audio.js';

const REQUIRED_SFX = ['click', 'hover', 'tile_pick', 'tile_place', 'tile_return', 'shuffle', 'word_ok', 'word_bad',
  'bingo', 'score_tick', 'flip', 'key', 'timer_tick', 'timer_warn', 'found', 'dice', 'pen', 'paper', 'chalk', 'miss',
  'win', 'lose', 'levelup', 'xp', 'boss_hit', 'boss_roar', 'swoosh', 'pop', 'coin', 'error', 'unlock',
  'countdown_clock', 'gong'];

test('track ids cover menus, 40 levels, bosses and jingles', () => {
  for (const id of ['title', 'menu', 'boss', 'megaboss', 'victory', 'defeat', 'film']) assert.ok(TRACK_IDS.includes(id), id);
  for (let l = 1; l <= 40; l++) assert.ok(TRACK_IDS.includes(`level-${l}`));
  assert.equal(new Set(TRACK_IDS).size, TRACK_IDS.length);
  assert.throws(() => trackSpec('level-41'));
  assert.throws(() => trackSpec('nope'));
});

test('LEVEL_SCENES follows the campaign layout', () => {
  const expect = { 1: 'paper', 3: 'paper', 4: 'livingroom', 7: 'cafe', 10: 'boss1', 11: 'garden', 14: 'beach', 17: 'club',
    20: 'boss2', 21: 'woods', 24: 'jungle', 27: 'office', 30: 'boss3', 31: 'train', 34: 'lounge', 37: 'gameroom',
    39: 'gameroom', 40: 'boss4' };
  for (const [l, s] of Object.entries(expect)) assert.equal(LEVEL_SCENES[l], s, 'level ' + l);
  assert.equal(Object.keys(LEVEL_SCENES).length, 40);
  for (let l = 1; l <= 40; l++) assert.equal(sceneForLevel(l), LEVEL_SCENES[l]);
});

test('every track generates a sane song', () => {
  for (const id of TRACK_IDS) {
    const s = generateTrack(id);
    assert.equal(s.id, id);
    assert.ok(s.events.length > 10, id + ' has events');
    assert.ok(s.bpm >= 60 && s.bpm <= 200, id + ' bpm');
    assert.ok(s.length > 0 && s.loopStart >= 0 && s.loopStart < s.length, id + ' loop bounds');
    for (let i = 1; i < s.events.length; i++) assert.ok(s.events[i].b >= s.events[i - 1].b, id + ' sorted');
    for (const e of s.events) {
      assert.ok(e.b >= 0 && e.b < s.length, `${id} event inside song (${e.b})`);
      assert.ok(e.d > 0 && e.v > 0 && e.v <= 1, id + ' duration/velocity');
      const ch = s.channels[e.c];
      assert.ok(ch, `${id} channel ${e.c}`);
      if (ch.inst === 'drums') assert.ok(DRUMS[e.n], `${id} drum ${e.n}`);
      else {
        assert.ok(INSTRUMENTS[ch.inst], `${id} instrument ${ch.inst}`);
        assert.ok(Number.isFinite(e.n) && e.n >= 24 && e.n <= 108, `${id} note ${e.n} on ${ch.inst}`);
      }
    }
    for (const ch of Object.values(s.channels)) assert.ok(ch.gain > 0 && ch.gain <= 1 && Math.abs(ch.pan) <= 1);
  }
});

test('looping and one-shot tracks', () => {
  for (const id of TRACK_IDS) {
    const s = generateTrack(id);
    if (id === 'victory' || id === 'defeat') {
      assert.equal(s.loop, false);
      assert.ok(songSeconds(s) < 12, id + ' is short');
    } else {
      assert.equal(s.loop, true, id);
      const secs = songSeconds(s);
      assert.ok(secs >= 55 && secs <= 240, `${id} loop lasts ${secs.toFixed(0)} s`);
      assert.ok(s.sections.length >= 5, id + ' has A/B sections');
    }
  }
});

test('generation is deterministic', async () => {
  const a = JSON.stringify(generateTrack('level-17'));
  const mod = await import('../js/audio/tracks.js?again');
  const b = JSON.stringify(mod.generateTrack('level-17'));
  assert.equal(a, b);
});

test('every track is distinct (melody notes differ)', () => {
  const sigs = new Map();
  for (const id of TRACK_IDS) {
    const s = generateTrack(id);
    const sig = s.events.filter((e) => e.c === 'lead').slice(0, 24).map((e) => e.n + '@' + e.b.toFixed(2)).join(',');
    assert.ok(!sigs.has(sig), `${id} melody equals ${sigs.get(sig)}`);
    sigs.set(sig, id);
  }
});

test('levels inside a scene differ in key or mode, and tempo rises', () => {
  for (let first = 1; first <= 40; first += 10) {
    for (let g = 0; g < 3; g++) {
      const ids = [0, 1, 2].map((k) => `level-${first + g * 3 + k}`);
      const specs = ids.map((id) => trackSpec(id));
      const keys = new Set(specs.map((s) => s.key + s.mode));
      assert.equal(keys.size, 3, ids.join(' ') + ' keys');
      assert.ok(specs[0].bpm < specs[1].bpm && specs[1].bpm < specs[2].bpm, ids.join(' ') + ' tempo');
    }
  }
  // Bosses are minor.
  for (const id of ['level-10', 'level-20', 'level-30', 'level-40', 'boss', 'megaboss']) {
    assert.equal(generateTrack(id).mode, 'minor', id);
  }
});

test('styles reference known instruments', () => {
  const known = new Set([...INSTRUMENT_NAMES, ...Object.keys(INSTRUMENTS)]);
  for (const [name, st] of Object.entries(STYLES)) {
    for (const r of ['lead', 'lead2']) for (const i of [].concat(st[r])) assert.ok(known.has(i), `${name}.${r} ${i}`);
    for (const r of ['comp', 'bass', 'counter', 'pad']) if (st[r]) for (const i of [].concat(st[r].inst)) assert.ok(known.has(i), `${name}.${r} ${i}`);
  }
});

test('chord parsing', () => {
  assert.deepEqual(parseChord('I').tones, [0, 4, 7]);
  assert.deepEqual(parseChord('vi').tones, [0, 3, 7]);
  assert.equal(parseChord('vi').root, 9);
  assert.deepEqual(parseChord('V7').tones, [0, 4, 7, 10]);
  assert.deepEqual(parseChord('ii7').tones, [0, 3, 7, 10]);
  assert.deepEqual(parseChord('Imaj7').tones, [0, 4, 7, 11]);
  assert.equal(parseChord('bVII').root, 10);
  assert.equal(parseChord('bVI').root, 8);
  assert.deepEqual(parseChord('viio').tones, [0, 3, 6]);
  assert.throws(() => parseChord('X'));
  const p = parseProg('I ii7-V7');
  assert.equal(p.length, 2);
  assert.equal(p[1].length, 2);
  assert.equal(p[1][1].at, 0.5);
});

test('swing', () => {
  assert.equal(swingBeat(1, 1), 1);
  assert.ok(Math.abs(swingBeat(1.5, 1) - (1 + 2 / 3)) < 1e-9);
  assert.equal(swingBeat(1.5, 0), 1.5);
});

test('scheduler time math', () => {
  assert.equal(beatsToSeconds(4, 120), 2);
  assert.equal(secondsToBeats(2, 120), 4);
  const song = { loop: true, loopStart: 2, length: 10, events: [0, 1, 2, 5, 9.5].map((b) => ({ b })) };
  assert.deepEqual(songPosition(song, 3), { pass: 0, beat: 3 });
  assert.deepEqual(songPosition(song, 10), { pass: 1, beat: 2 });
  assert.deepEqual(songPosition(song, 19), { pass: 2, beat: 3 });
  assert.equal(songPosition({ ...song, loop: false }, 10), null);

  const at = (b0, b1) => eventsInWindow(song, b0, b1).map((x) => x.at);
  assert.deepEqual(at(0, 3), [0, 1, 2]);
  assert.deepEqual(at(9, 11), [9.5, 10]);           // intro (0, 1) is not repeated
  assert.deepEqual(at(10, 18), [10, 13, 17.5]);
  assert.deepEqual(at(17.9, 26.1), [18, 21, 25.5, 26]);
  assert.deepEqual(at(5, 5), []);
  // Windows that tile the timeline yield each event exactly once.
  const all = [];
  for (let b = 0; b < 60; b += 0.37) all.push(...at(b, b + 0.37));
  assert.deepEqual(all, at(0, 60 + 0.37 * 0));
  const nonLoop = { ...song, loop: false };
  assert.deepEqual(eventsInWindow(nonLoop, 8, 30).map((x) => x.at), [9.5]);
});

test('scheduler covers a real song across several loops', () => {
  const s = generateTrack('level-1');
  const L = s.length - s.loopStart;
  const perLoop = s.events.filter((e) => e.b >= s.loopStart).length;
  const intro = s.events.length - perLoop;
  let n = 0;
  for (let b = 0; b < s.length + 3 * L; b += 0.6) n += eventsInWindow(s, b, Math.min(b + 0.6, s.length + 3 * L)).length;
  assert.equal(n, intro + perLoop * 4);
});

test('all required sound effects exist', () => {
  for (const n of REQUIRED_SFX) assert.ok(SFX_NAMES.includes(n), n);
});

test('Audio never throws without Web Audio', () => {
  const a = new Audio();
  assert.equal(a.available, false);
  assert.equal(a.unlock(), false);
  a.setVolumes({ music: 0.3, sfx: 2, master: 'x' });
  assert.deepEqual(a.getVolumes(), { music: 0.3, sfx: 1, master: 1 });
  assert.equal(a.playMusic('level-3'), false);   // remembered until unlock
  assert.equal(a.playMusic('no-such-track'), false);
  assert.equal(a.sfx('click'), null);
  a.muted = true; a.musicMuted = true; a.sfxMuted = true;
  assert.equal(a.muted, true);
  a.stopMusic(100);
  a.suspend(); a.resume();
  assert.equal(a.currentTrack, null);
});
