// Procedural song composer. Pure (no Web Audio): generateTrack(id) returns a
// deterministic song description that music.js plays.
//
// Song shape:
//   { id, style, bpm, meter, key, mode, loop, loopStart, length,   // beats
//     sections: [{ name, start, bars }],
//     channels: { <name>: { inst, gain, pan, rev } },
//     events:   [{ b, d, c, n, v }] }   // beat, duration (beats), channel,
//                                       // midi note (or drum name), velocity
//
// Every level has its own tune: the scene (LEVEL_SCENES) selects a style
// (instruments, grooves, chord progressions, melody rhythms) and the level's
// position inside the scene selects key, tempo, lead instruments and the
// melody seed. Songs have an intro and then a looping form
// A A' B A C(breakdown) B' A'' (8 bars each), so a loop lasts 1–2.5 minutes.
//
// To add a track: add a style to STYLES (or reuse one) and map an id to it
// in trackSpec(); add the id to TRACK_IDS.

import { Rng, hashString } from '../core/rng.js';

// ---------------------------------------------------------------- levels

const SCENE_ORDER = [
  ['paper', 'livingroom', 'cafe', 'boss1'],
  ['garden', 'beach', 'club', 'boss2'],
  ['woods', 'jungle', 'office', 'boss3'],
  ['train', 'lounge', 'gameroom', 'boss4'],
];

/** Scene of a campaign level (1..40). */
export function sceneForLevel(level) {
  const l = Math.min(40, Math.max(1, level | 0));
  const dec = Math.floor((l - 1) / 10);
  const w = (l - 1) % 10;
  return w === 9 ? SCENE_ORDER[dec][3] : SCENE_ORDER[dec][Math.floor(w / 3)];
}

/** Level number -> scene id. */
export const LEVEL_SCENES = Object.freeze(
  Object.fromEntries(Array.from({ length: 40 }, (_, i) => [i + 1, sceneForLevel(i + 1)])));

export const TRACK_IDS = Object.freeze([
  'title', 'menu',
  ...Array.from({ length: 40 }, (_, i) => `level-${i + 1}`),
  'boss', 'megaboss', 'victory', 'defeat', 'film',
]);

// ---------------------------------------------------------------- theory

export const MODES = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
};

const ROMAN = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
const QUAL = [
  ['maj9', null, [0, 4, 7, 11, 14]], ['maj7', null, [0, 4, 7, 11]], ['add9', null, [0, 4, 7, 14]],
  ['o7', null, [0, 3, 6, 9]], ['h7', null, [0, 3, 6, 10]], ['o', null, [0, 3, 6]],
  ['sus7', null, [0, 5, 7, 10]], ['sus', null, [0, 5, 7]], ['+', null, [0, 4, 8]],
  ['9', [0, 3, 7, 10, 14], [0, 4, 7, 10, 14]], ['7', [0, 3, 7, 10], [0, 4, 7, 10]],
  ['6', [0, 3, 7, 9], [0, 4, 7, 9]], ['', [0, 3, 7], [0, 4, 7]],
];

/** Parse a roman numeral chord ("bVII", "ii7", "Imaj7", "viio") relative to the key. */
export function parseChord(sym) {
  const m = /^([b#]?)(VII|VI|IV|V|III|II|I|vii|vi|iv|v|iii|ii|i)(.*)$/.exec(sym);
  if (!m) throw new Error('bad chord: ' + sym);
  const root = (ROMAN[m[2].toUpperCase()] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0) + 12) % 12;
  const minor = m[2] !== m[2].toUpperCase();
  for (const [q, mi, ma] of QUAL) {
    if (m[3] === q) return { sym, root, tones: (minor ? mi || ma : ma).slice() };
  }
  throw new Error('bad chord quality: ' + sym);
}

/** "I vi ii7-V7" -> bars of [{ at, len, chord }] (at/len in fractions of a bar). */
export function parseProg(str) {
  return str.trim().split(/\s+/).map((bar) => {
    const parts = bar.split('-');
    return parts.map((c, i) => ({ at: i / parts.length, len: 1 / parts.length, chord: parseChord(c) }));
  });
}

const mod12 = (x) => ((x % 12) + 12) % 12;

/** Swing an eighth-note offbeat: amount 0 = straight, 1 = triplet swing. */
export function swingBeat(b, amount) {
  if (!amount) return b;
  const fl = Math.floor(b + 1e-9);
  const fr = b - fl;
  if (Math.abs(fr - 0.5) < 1e-6) return fl + 0.5 + amount / 6;
  if (Math.abs(fr - 0.25) < 1e-6) return fl + 0.25 + amount / 12;
  if (Math.abs(fr - 0.75) < 1e-6) return fl + 0.75 + amount / 12;
  return b;
}

// ---------------------------------------------------------------- instrument table

// Default range (for melodies), mix gain and reverb send of each instrument.
const INST = {
  epiano: { r: [55, 84], g: 0.55, rev: 0.25 },
  piano: { r: [57, 88], g: 0.6, rev: 0.22 },
  upright: { r: [28, 52], g: 0.9, rev: 0.08 },
  guitar: { r: [52, 79], g: 0.75, rev: 0.2 },
  uke: { r: [60, 81], g: 0.7, rev: 0.18 },
  harp: { r: [48, 88], g: 0.6, rev: 0.35 },
  pizz: { r: [48, 76], g: 0.7, rev: 0.25 },
  synthbass: { r: [28, 50], g: 0.7, rev: 0.05 },
  chipbass: { r: [33, 64], g: 0.8, rev: 0.05 },
  marimba: { r: [57, 86], g: 0.75, rev: 0.22 },
  kalimba: { r: [62, 88], g: 0.6, rev: 0.3 },
  vibes: { r: [60, 86], g: 0.6, rev: 0.32 },
  steeldrum: { r: [60, 86], g: 0.65, rev: 0.25 },
  glock: { r: [72, 96], g: 0.5, rev: 0.3 },
  celesta: { r: [69, 96], g: 0.55, rev: 0.35 },
  musicbox: { r: [72, 96], g: 0.6, rev: 0.35 },
  bells: { r: [60, 84], g: 0.45, rev: 0.45 },
  strings: { r: [55, 84], g: 0.6, rev: 0.4 },
  stringsStac: { r: [50, 79], g: 0.5, rev: 0.25 },
  fiddle: { r: [62, 88], g: 0.55, rev: 0.3 },
  accordion: { r: [60, 84], g: 0.55, rev: 0.2 },
  organ: { r: [55, 84], g: 0.5, rev: 0.3 },
  lead: { r: [62, 86], g: 0.45, rev: 0.25 },
  square: { r: [64, 88], g: 0.5, rev: 0.12 },
  pulse: { r: [64, 88], g: 0.5, rev: 0.12 },
  pulse12: { r: [60, 84], g: 0.45, rev: 0.12 },
  choir: { r: [57, 79], g: 0.35, rev: 0.5 },
  choirOo: { r: [55, 76], g: 0.35, rev: 0.5 },
  flute: { r: [67, 93], g: 0.5, rev: 0.32 },
  brass: { r: [55, 79], g: 0.55, rev: 0.3 },
  sax: { r: [56, 80], g: 0.55, rev: 0.25 },
  timpani: { r: [38, 52], g: 0.75, rev: 0.35 },
  trombone: { r: [45, 67], g: 0.6, rev: 0.25 },
  drums: { r: [0, 0], g: 0.8, rev: 0.12 },
};
export const INSTRUMENT_NAMES = Object.keys(INST).filter((k) => k !== 'drums');

// ---------------------------------------------------------------- patterns

// Melody rhythm cells (durations in beats, negative = rest).
const CELLS = {
  bouncy: [[1, 0.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1], [1.5, 0.5, 1, 1], [0.5, 1, 0.5, 1, 1], [1, 1, 0.5, 0.5, 1]],
  lyrical: [[2, 1, 1], [1.5, 0.5, 2], [1, 1, 2], [1, 0.5, 0.5, 2], [1.5, 0.5, 1, 1]],
  waltz: [[2, 1], [1, 1, 1], [1.5, 0.5, 1], [1, 0.5, 0.5, 1], [0.5, 0.5, 1, 1]],
  bossa: [[1.5, 1.5, 1], [0.5, 1, 1, 1.5], [-0.5, 1, 0.5, 1, 1], [1, 0.5, 1, 1.5], [1.5, 0.5, 2]],
  swing: [[0.5, 0.5, 0.5, 0.5, 1, 1], [1, 0.5, 1, 0.5, 1], [-0.5, 0.5, 0.5, 0.5, 2], [1.5, 0.5, 0.5, 1.5], [0.5, 0.5, 1, 0.5, 1.5]],
  calypso: [[0.75, 0.75, 0.5, 1, 1], [0.5, 0.5, 0.5, 0.5, 0.5, 1.5], [1, 0.5, 1, 0.5, 1], [-0.5, 0.5, 0.5, 1, 0.5, 1]],
  exotica: [[1, 0.5, 0.5, 2], [0.5, 0.5, 0.5, 0.5, 2], [1.5, 0.5, 1, 1], [0.75, 0.75, 0.5, 2]],
  muzak: [[1, 1, 1, 1], [2, 1, 1], [1, 0.5, 0.5, 2], [1.5, 0.5, 1, 1]],
  rag: [[0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1], [0.5, 1, 0.5, 1, 1], [0.25, 0.25, 0.5, 0.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1]],
  lounge: [[2, 0.5, 1.5], [-1, 1, 1, 1], [1.5, 0.5, 2], [0.5, 0.5, 1, 2], [1, 1.5, 1.5]],
  chip: [[0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1], [0.25, 0.25, 0.5, 0.5, 0.5, 1, 1], [1, 0.5, 0.5, 1, 1], [0.5, 0.5, 1, 0.5, 0.5, 1]],
  epic: [[2, 1, 1], [1, 1, 2], [1.5, 0.5, 2], [3, 1], [1, 0.5, 0.5, 2]],
  driving: [[0.5, 0.5, 1, 0.5, 0.5, 1], [1, 0.5, 0.5, 2], [0.5, 0.5, 0.5, 0.5, 2], [1.5, 0.5, 1, 1]],
  slow: [[2, 2], [3, 1], [1, 1, 2], [1.5, 0.5, 2]],
};
const CADENCE = {
  4: [[2, 2], [3, -1], [1, 3], [1.5, 0.5, 2], [4]],
  3: [[3], [2, -1], [1, 2]],
};

// Accompaniment rhythms: [beat, durationBeats, velocity, part]. part: 'all',
// 'low' (lowest voice), 'up' (all but lowest), or a voice index.
const COMP = {
  strum: [[[0, 1, 0.8, 'all'], [1, 0.5, 0.55, 'up'], [1.5, 0.5, 0.6, 'all'], [2.5, 0.5, 0.6, 'all'], [3, 1, 0.65, 'up']]],
  waltz: [[[1, 0.8, 0.5, 'up'], [2, 0.8, 0.45, 'up']]],
  polska: [[[0, 0.9, 0.55, 'all'], [1.5, 0.4, 0.4, 'up'], [2, 0.9, 0.5, 'up']]],
  bossa: [[[0, 0.5, 0.55, 'up'], [1.5, 0.5, 0.6, 'up'], [3, 0.5, 0.55, 'up']],
          [[0.5, 0.5, 0.5, 'up'], [2, 0.5, 0.6, 'up'], [3.5, 0.5, 0.55, 'up']]],
  skank: [[[0.5, 0.3, 0.55, 'up'], [1.5, 0.3, 0.6, 'up'], [2.5, 0.3, 0.55, 'up'], [3.5, 0.3, 0.6, 'up']]],
  charleston: [[[0, 0.6, 0.55, 'all'], [1.5, 0.5, 0.6, 'all']], [[0.5, 0.5, 0.5, 'all'], [2.5, 1, 0.6, 'all']]],
  stride: [[[1, 0.45, 0.5, 'up'], [3, 0.45, 0.5, 'up']]],
  pad: [[[0, 4, 0.55, 'all']]],
  pad3: [[[0, 3, 0.55, 'all']]],
  rhodes: [[[0, 1.4, 0.55, 'all'], [1.5, 2.4, 0.45, 'up']], [[0, 0.4, 0.4, 'up'], [0.5, 3.4, 0.55, 'all']]],
  muzak: [[[0, 0.9, 0.5, 'all'], [1.5, 0.4, 0.4, 'up'], [2, 0.9, 0.45, 'all'], [3.5, 0.4, 0.4, 'up']]],
  stabs: [[[0, 0.3, 0.7, 'all'], [0.75, 0.25, 0.55, 'all'], [1.5, 0.3, 0.6, 'all'], [3, 0.5, 0.6, 'all']],
          [[0, 0.3, 0.7, 'all'], [1, 0.3, 0.6, 'all'], [2.5, 0.3, 0.6, 'all'], [3.5, 0.3, 0.55, 'all']]],
  pick: [[[0, 1, 0.55, 0], [0.5, 0.5, 0.4, 2], [1, 0.5, 0.42, 1], [1.5, 0.5, 0.4, 3], [2, 1, 0.5, 0], [2.5, 0.5, 0.4, 2], [3, 0.5, 0.42, 1], [3.5, 0.5, 0.4, 3]]],
  pick3: [[[0, 1, 0.55, 0], [0.5, 0.5, 0.4, 2], [1, 0.5, 0.42, 1], [1.5, 0.5, 0.4, 3], [2, 0.5, 0.42, 2], [2.5, 0.5, 0.4, 1]]],
  arp16: [Array.from({ length: 16 }, (_, i) => [i / 4, 0.24, i % 4 === 0 ? 0.6 : 0.42, [0, 1, 2, 3, 2, 1, 2, 3][i % 8]])],
  jungle: [[[0, 0.5, 0.5, 'up'], [0.75, 0.5, 0.4, 'up'], [2, 0.5, 0.5, 'up'], [2.5, 0.5, 0.35, 'up'], [3.25, 0.5, 0.4, 'up']]],
};

// Bass patterns: [beat, durBeats, token]; tokens: R root, 3, 5, 6, 7, 8
// (octave), b7, A (chromatic approach to the next root), W (walking step).
const BASS = {
  root5: [[0, 1.5, 'R'], [2, 1.5, '5']],
  root58: [[0, 0.9, 'R'], [1.5, 0.5, 'R'], [2, 0.9, '5'], [3, 0.9, '8']],
  walking: [[0, 0.9, 'R'], [1, 0.9, 'W'], [2, 0.9, 'W'], [3, 0.9, 'A']],
  bossa: [[0, 1.4, 'R'], [1.5, 0.45, '5'], [2, 1.4, '5'], [3.5, 0.45, 'R']],
  waltz: [[0, 0.9, 'R']],
  waltz2: [[0, 0.9, 'R'], [2, 0.5, '5']],
  calypso: [[0, 0.7, 'R'], [0.75, 0.2, 'R'], [1.5, 0.45, '3'], [2, 0.7, '5'], [2.75, 0.2, '5'], [3.5, 0.45, '8']],
  stride: [[0, 0.45, 'R'], [2, 0.45, '5']],
  boogie: [[0, 0.45, 'R'], [0.5, 0.45, '3'], [1, 0.45, '5'], [1.5, 0.45, '6'], [2, 0.45, 'b7'], [2.5, 0.45, '6'], [3, 0.45, '5'], [3.5, 0.45, '3']],
  pulse8: Array.from({ length: 8 }, (_, i) => [i / 2, 0.4, i === 7 ? '5' : 'R']),
  octave8: Array.from({ length: 8 }, (_, i) => [i / 2, 0.4, i % 2 ? '8' : 'R']),
  pedal: [[0, 3.8, 'R']],
  pedal3: [[0, 2.8, 'R']],
  lounge: [[0, 1.4, 'R'], [1.5, 0.45, '5'], [2, 0.9, 'R'], [3, 0.45, '8'], [3.5, 0.45, '5']],
  jungle: [[0, 0.7, 'R'], [0.75, 0.6, 'R'], [1.5, 0.45, '5'], [2.5, 0.45, 'b7'], [3, 0.9, '8']],
};

// Drum patterns: one string per drum, one char per 16th (12 in 3/4).
// '.' rest, '1'..'9' velocity/10, 'x' 0.8, 'X' 1.
const DRUMSETS = {
  paper: {
    intro: { shaker: '3.4.3.4.3.4.3.4.' },
    A: { kick: '6.......6.......', rim: '....5.......5...', shaker: '3.5.3.5.3.5.3.5.' },
    B: { kick: '7.......7..4....', clap: '....6.......6...', shaker: '3535353535353535', tamb: '..4...4...4...4.' },
    light: { shaker: '3.4.3.4.3.4.3.4.', kick: '5...............' },
    fill: { rim: '........5.5.5555' },
  },
  livingroom: {
    intro: { brush: '4...........' },
    A: { kick: '5...........', brush: '....3...3...', tri: '7...........' },
    B: { kick: '6...........', brush: '5...4...4...', ride: '5.3.4.3.4.3.' },
    light: { brush: '4...3...3...' },
    fill: { brush: '....4.4.5555' },
  },
  cafe: {
    intro: { rim: 'x..x..x...x..x..' },
    A: { kick: '6..36..36..36..3', rim: '5..5..5...5..5..', hat: '3333333333333333' },
    B: { kick: '6..36..36..36..3', rim: '5..5..5...5..5..', shaker: '4343434343434343', ride: '3.3.3.3.3.3.3.3.' },
    light: { rim: '5..5..5...5..5..', shaker: '3.3.3.3.3.3.3.3.' },
    fill: { rim: '........5.5.5.55' },
  },
  garden: {
    intro: { shaker: '2.3.2.3.2.3.2.3.' },
    A: { kick: '5.......5.......', tamb: '....4.......4...', shaker: '2.3.2.3.2.3.2.3.' },
    B: { kick: '6.......6...3...', tamb: '....5.......5...', shaker: '3333333333333333', tri: '7...............' },
    light: { tri: '6...............', shaker: '2...2...2...2...' },
    fill: { tom: '............4.5.' },
  },
  beach: {
    intro: { shaker: '3535353535353535', conga: '..5...5...5...5.' },
    A: { kick: '7..4x...7..4x...', clap: '....5.......5...', conga: '..5.5.5...5.5.55', shaker: '3535353535353535' },
    B: { kick: '7..4x...7..4x...', snare: '....5.......5...', conga: '..5.5.5...5.5.55', congalo: 'x.....x...x.....', ohat: '..4...4...4...4.', cowbell: 'x...x...x...x...' },
    light: { conga: '..5...5...5.5.5.', shaker: '3535353535353535' },
    fill: { conga: '........5555x5x5', congalo: '........x...x...' },
    crash: true,
  },
  club: {
    intro: { ride: 'x...x.x.x...x.x.', hat: '....x.......x...' },
    A: { ride: 'x...x.x.x...x.x.', hat: '....x.......x...', kick: '3...3...3...3...', brush: '......3.......4.' },
    B: { ride: 'x...x.x.x...x.x.', hat: '....x.......x...', kick: '4...4...4..44...', snare: '..2...3...2..3..' },
    light: { ride: '5...5.4.5...5.4.', hat: '....5.......5...' },
    fill: { snare: '........4.5.6.7.' },
  },
  woods: {
    intro: { tamb: '4...........' },
    A: { kick: '6.......5...', tamb: '....4.....3.', block: '..........3.' },
    B: { kick: '7.......6...', tamb: '4...5...5...', tom: '......3.....' },
    light: { tamb: '3.......3...' },
    fill: { tom: '....4...5.5.' },
  },
  jungle: {
    intro: { shaker: '4444444444444444', logdrum: 'x.....x...x.....' },
    A: { kick: '6..4..6...6..4..', conga: 'x.5x.5x.5.x.5x.5', bongo: '..5...5...5.5..5', shaker: '3434343434343434', logdrum: 'x.....x...x.....' },
    B: { kick: '7..5..7...7..5..', conga: 'x.5x.5x.5.x.5x.5', congalo: '...x.....x...x..', bongo: '..5.5.5...5.5.55', shaker: '4545454545454545', clave: 'x..x..x...x.x...' },
    light: { shaker: '3434343434343434', conga: '..5...5...5...5.' },
    fill: { bongo: '........55555555', congalo: '........x...x.x.' },
  },
  office: {
    intro: { hat: '..3...3...3...3.' },
    A: { kick: '6.......6.......', rim: '....5.......5...', hat: '..4...4...4...4.' },
    B: { kick: '6.......6..4....', rim: '....5.......5...', hat: '3.4.3.4.3.4.3.4.', shaker: '3333333333333333' },
    light: { hat: '..3...3...3...3.' },
    fill: { rim: '..........5.5.55' },
  },
  train: {
    intro: { chuff: 'x.4.x.4.x.4.x.4.' },
    A: { chuff: 'x.4.x.4.x.4.x.4.', kick: '6...6...6...6...', snare: '....4.......4...' },
    B: { chuff: 'x4x4x4x4x4x4x4x4', kick: '7...6...7...6...', snare: '....5.......5...', cowbell: '5.......5.......' },
    light: { chuff: 'x...x...x...x...' },
    fill: { snare: '........4.4.6666' },
  },
  lounge: {
    intro: { hat: '..3...3...3...3.' },
    A: { kick: '6......4..6.....', rim: '....5.......5...', hat: '3.4.3.4.3.4.3.4.' },
    B: { kick: '6......4..6.....', rim: '....5.......5...', hat: '3.4.3.4.3.4.3...', ohat: '..............4.', shaker: '2323232323232323' },
    light: { hat: '..3...3...3...3.', kick: '5.........5.....' },
    fill: { rim: '............5.55' },
  },
  gameroom: {
    intro: { chiphat: 'x.x.x.x.x.x.x.x.' },
    A: { chipkick: 'x.......x.x.....', chipsnare: '....x.......x...', chiphat: 'x.x.x.x.x.x.x.x.' },
    B: { chipkick: 'x...x...x.x.x...', chipsnare: '....x.......x..5', chiphat: 'xxxxxxxxxxxxxxxx' },
    light: { chiphat: 'x...x...x...x...', chipkick: 'x.......x.......' },
    fill: { chipsnare: '........x.x.xxxx' },
  },
  boss: {
    intro: { taiko: 'x.......x.......', hat: '3333333333333333' },
    A: { kick: 'x...x...x...x...', snare: '....x.......x...', taiko: 'x..x..x...x..x..', hat: '3535353535353535' },
    B: { kick: 'x.x.x...x.x.x...', snare: '....x.......x..5', taiko: 'x..x..x.x..x..x.', hat: '4545454545454545', tom: '..........4.....' },
    light: { taiko: 'x.......x.......', hat: '3.3.3.3.3.3.3.3.' },
    fill: { snare: '........5566778X', tom: '........x...x...' },
    crash: true,
  },
  epic: {
    intro: { taiko: 'x...............' },
    A: { taiko: 'x..x..x.x.......', kick: 'x.......x.......', snare: '....5.......5...', shaker: '3333333333333333' },
    B: { taiko: 'x..x..x.x..x..x.', kick: 'x...x...x...x...', snare: '....x.......x...', tom: '......4.....4.4.', hat: '3434343434343434' },
    light: { taiko: 'x.......x.......' },
    fill: { snare: '....4455667788XX', taiko: 'x...x...x...x...' },
    crash: true,
  },
  pop: {
    intro: { hat: '3.3.3.3.3.3.3.3.' },
    A: { kick: '7.......7.4.....', snare: '....6.......6...', hat: '3.4.3.4.3.4.3.4.' },
    B: { kick: '7...7...7.4.7...', clap: '....6.......6...', hat: '3434343434343434', tamb: '....5.......5...' },
    light: { hat: '3.3.3.3.3.3.3.3.', kick: '6...............' },
    fill: { snare: '........4.5.6677' },
    crash: true,
  },
  film: {
    intro: {},
    A: {},
    B: { tri: '5...............' },
    light: {},
    fill: {},
  },
};

// ---------------------------------------------------------------- styles

// Progressions per mode: { A: [...], B: [...] } (4 or 8 bars each).
const P = {
  popMaj: { A: ['I V vi IV', 'I vi IV V', 'I iii IV V', 'I IV vi V', 'I V IV V'], B: ['IV V iii vi', 'vi IV I V', 'IV I ii V', 'vi iii IV V'] },
  waltz: { A: ['I IV V7 I', 'I vi ii V7', 'I iii IV V7', 'I I7 IV iv'], B: ['IV V7 iii vi', 'ii V7 I vi', 'vi ii V7 I', 'IV iv I V7'] },
  bossa: { A: ['Imaj7 VI7 ii7 V7', 'Imaj7 IV7 iii7 VI7', 'Imaj7 Imaj7 ii7 V7', 'ii7 V7 Imaj7 VI7'], B: ['IVmaj7 iv7 iii7 VI7', 'ii7 V7 iii7 VI7', 'IVmaj7 IVmaj7 iii7 VI7'] },
  folk: { A: ['I IV I V', 'I V vi IV', 'I IV vi V', 'I ii IV I'], B: ['IV I V I', 'vi IV I V', 'IV V I vi'] },
  calypso: { A: ['I IV V7 I', 'I V7 V7 I', 'I IV I V7', 'I I IV V7'], B: ['IV I V7 I', 'IV V7 I vi', 'ii V7 I I'] },
  jazz: { A: ['Imaj7 vi7 ii7 V7', 'iii7 VI7 ii7 V7', 'Imaj7 I7 IVmaj7 iv7', 'ii7-V7 Imaj7 ii7-V7 Imaj7'], B: ['IV7 IV7 I7 VI7', 'ii7 V7 iii7 VI7', 'IVmaj7 iv7 iii7 VI7'] },
  nordic: { A: ['i iv i V', 'i bVII bVI V', 'i bIII bVII i', 'i v iv i'], B: ['bIII bVII i V', 'bVI bVII i i', 'iv i V i'] },
  exotica: { A: ['i iv i v', 'i bVII i bVII', 'i bVI bVII i', 'i iv bVII bIII'], B: ['iv v i i', 'bVI bVII i i', 'iv bVII bIII bVI'] },
  muzak: { A: ['Imaj7 vi7 ii7 V7', 'Imaj7 IVmaj7 iii7 vi7', 'IVmaj7 V7 iii7 vi7'], B: ['ii7 V7 Imaj7 vi7', 'IVmaj7 iii7 ii7 V7', 'vi7 ii7 V7 Imaj7'] },
  rag: { A: ['I VI7 II7 V7', 'I I7 IV iv', 'I V7 V7 I', 'I III7 VI7 II7-V7'], B: ['IV iv I VI7', 'III7 VI7 II7 V7', 'IV IV I I'] },
  lounge: { A: ['ii7 V7 Imaj7 Imaj7', 'Imaj7 IVmaj7 Imaj7 IVmaj7', 'vi7 ii7 V7 Imaj7', 'Imaj9 vi9 ii9 V7'], B: ['IVmaj7 iii7 vi7 ii7', 'IVmaj7 IVmaj7 iii7 VI7', 'ii9 V7 Imaj9 VI7'] },
  chipMaj: { A: ['I V vi IV', 'I bVII IV I', 'vi IV I V', 'I IV I V'], B: ['IV V iii vi', 'ii V I vi', 'IV IV I I'] },
  chipMin: { A: ['i bVI bVII i', 'i iv bVII bIII', 'i bVII bVI bVII'], B: ['bVI bVII i i', 'iv V i i', 'bIII bVII iv V'] },
  boss: { A: ['i i bVI V', 'i bVI iv V', 'i bVII bVI V', 'i iv i V'], B: ['iv i bVI V', 'bVI bVII i i', 'iv V i bVI', 'bVI iv bII V'] },
  epic: { A: ['i bVI bIII bVII', 'i bVI iv V', 'i bVII bVI V'], B: ['bVI bVII i i', 'iv bVI bVII V', 'bVI bIII bVII V'] },
  film: { A: ['I V vi IV', 'I iii vi IV', 'vi IV I V'], B: ['IV I V vi', 'ii IV I V', 'IV V vi I'] },
};

/*
 * A style: meter, bpm range (first..last level of the scene), modes per
 * level, progressions, melody rhythm, roles. Each role may be a list:
 * level k in the scene picks entry k % length.
 */
export const STYLES = {
  paper: {
    meter: 4, bpm: [100, 112], modes: ['major'], prog: P.popMaj, cells: 'bouncy', swing: [0.25, 0, 0.35],
    keys: [60, 62, 65, 67, 64, 57], lead: ['glock', 'flute', 'uke'], lead2: ['flute', 'glock', 'glock'],
    comp: { inst: ['uke', 'guitar', 'uke'], pat: 'strum', strum: 0.025 }, bass: { inst: 'upright', pat: 'root5' },
    counter: { inst: 'glock', pat: 'sparkle' }, drums: 'paper', rev: 0.8,
  },
  livingroom: {
    meter: 3, bpm: [138, 156], modes: ['major'], prog: P.waltz, cells: 'waltz', swing: [0],
    keys: [62, 67, 65, 60, 70, 64], lead: ['musicbox', 'piano', 'celesta'], lead2: ['piano', 'strings', 'musicbox'],
    comp: { inst: 'piano', pat: 'waltz' }, bass: { inst: 'upright', pat: ['waltz', 'waltz2'] },
    counter: { inst: ['musicbox', 'celesta', 'musicbox'], pat: 'arp8' }, pad: { inst: 'strings', pat: 'pad3' },
    drums: 'livingroom', rev: 1,
  },
  cafe: {
    meter: 4, bpm: [124, 136], modes: ['major'], prog: P.bossa, cells: 'bossa', swing: [0],
    keys: [62, 65, 60, 67, 63, 58], lead: ['flute', 'vibes', 'sax'], lead2: ['epiano', 'flute', 'vibes'],
    comp: { inst: 'guitar', pat: 'bossa', strum: 0.01 }, bass: { inst: 'upright', pat: 'bossa' },
    counter: { inst: 'epiano', pat: 'sustain' }, drums: 'cafe', rev: 0.9,
  },
  garden: {
    meter: 4, bpm: [90, 102], modes: ['major'], prog: P.folk, cells: 'lyrical', swing: [0],
    keys: [67, 62, 64, 60, 65, 69], lead: ['flute', 'fiddle', 'flute'], lead2: ['harp', 'flute', 'glock'],
    comp: { inst: 'guitar', pat: 'pick' }, bass: { inst: 'upright', pat: 'root5' },
    counter: { inst: 'harp', pat: 'arp8' }, pad: { inst: 'strings', pat: 'pad' }, drums: 'garden', rev: 1,
  },
  beach: {
    meter: 4, bpm: [108, 120], modes: ['major'], prog: P.calypso, cells: 'calypso', swing: [0],
    keys: [64, 60, 65, 67, 62, 69], lead: ['steeldrum', 'steeldrum', 'marimba'], lead2: ['marimba', 'flute', 'steeldrum'],
    comp: { inst: ['guitar', 'uke', 'guitar'], pat: 'skank' }, bass: { inst: 'upright', pat: 'calypso' },
    counter: { inst: 'steeldrum', pat: 'arp8' }, drums: 'beach', rev: 0.8,
  },
  club: {
    meter: 4, bpm: [128, 146], modes: ['major'], prog: P.jazz, cells: 'swing', swing: [1],
    keys: [65, 70, 63, 60, 67, 68], lead: ['sax', 'vibes', 'brass'], lead2: ['piano', 'sax', 'vibes'],
    comp: { inst: 'piano', pat: 'charleston' }, bass: { inst: 'upright', pat: 'walking' },
    counter: { inst: 'brass', pat: 'sustain' }, drums: 'club', rev: 0.8,
  },
  woods: {
    meter: 3, bpm: [116, 128], modes: ['minor', 'dorian', 'minor'], prog: P.nordic, cells: 'waltz', swing: [0],
    keys: [62, 64, 57, 59, 55, 60], lead: ['fiddle', 'accordion', 'fiddle'], lead2: ['accordion', 'flute', 'fiddle'],
    comp: { inst: 'guitar', pat: 'polska' }, bass: { inst: 'upright', pat: 'waltz2' },
    counter: { inst: 'fiddle', pat: 'sustain' }, pad: { inst: 'strings', pat: 'drone' }, drums: 'woods', rev: 1,
  },
  jungle: {
    meter: 4, bpm: [96, 108], modes: ['minor', 'dorian', 'minor'], prog: P.exotica, cells: 'exotica', swing: [0],
    keys: [57, 62, 64, 59, 55, 60], lead: ['marimba', 'flute', 'vibes'], lead2: ['kalimba', 'marimba', 'flute'],
    comp: { inst: 'marimba', pat: 'jungle' }, bass: { inst: 'upright', pat: 'jungle' },
    counter: { inst: 'kalimba', pat: 'sparkle' }, pad: { inst: 'choirOo', pat: 'pad' }, drums: 'jungle', rev: 1,
  },
  office: {
    meter: 4, bpm: [100, 110], modes: ['major'], prog: P.muzak, cells: 'muzak', swing: [0.3, 0.2, 0.4],
    keys: [65, 60, 67, 62, 70, 63], lead: ['vibes', 'flute', 'epiano'], lead2: ['epiano', 'vibes', 'flute'],
    comp: { inst: 'epiano', pat: 'muzak' }, bass: { inst: 'upright', pat: 'root58' },
    counter: { inst: 'strings', pat: 'sustain' }, drums: 'office', rev: 0.7,
  },
  train: {
    meter: 4, bpm: [108, 120], modes: ['major'], prog: P.rag, cells: 'rag', swing: [0.35, 0.2, 0.5],
    keys: [60, 67, 65, 62, 70, 64], lead: ['piano', 'accordion', 'piano'], lead2: ['accordion', 'piano', 'sax'],
    comp: { inst: 'piano', pat: 'stride' }, bass: { inst: 'piano', pat: ['stride', 'boogie', 'stride'], range: [36, 52] },
    counter: { inst: 'glock', pat: 'sparkle' }, drums: 'train', rev: 0.6,
  },
  lounge: {
    meter: 4, bpm: [86, 96], modes: ['major'], prog: P.lounge, cells: 'lounge', swing: [0.3],
    keys: [63, 65, 62, 68, 60, 70], lead: ['vibes', 'flute', 'sax'], lead2: ['epiano', 'vibes', 'flute'],
    comp: { inst: 'epiano', pat: 'rhodes' }, bass: { inst: 'upright', pat: 'lounge' },
    counter: { inst: 'vibes', pat: 'sparkle' }, pad: { inst: 'strings', pat: 'pad' }, drums: 'lounge', rev: 1.1,
  },
  gameroom: {
    meter: 4, bpm: [136, 150], modes: ['major', 'minor', 'major'], prog: { major: P.chipMaj, minor: P.chipMin }, cells: 'chip', swing: [0],
    keys: [60, 57, 62, 64, 65, 67], lead: ['pulse', 'square', 'pulse'], lead2: ['square', 'pulse12', 'square'],
    comp: { inst: 'pulse12', pat: 'arp16' }, bass: { inst: 'chipbass', pat: 'octave8' },
    counter: { inst: 'pulse12', pat: 'arp8' }, drums: 'gameroom', rev: 0.4, humanize: 0,
  },
  boss: {
    meter: 4, bpm: [140, 150], modes: ['minor'], prog: P.boss, cells: 'driving', swing: [0],
    keys: [57, 52, 55, 50, 53, 59], lead: ['brass', 'lead', 'organ', 'brass'], lead2: ['choir', 'strings', 'brass', 'lead'],
    comp: { inst: ['brass', 'stringsStac', 'brass', 'organ'], pat: 'stabs' }, bass: { inst: 'synthbass', pat: 'pulse8' },
    counter: { inst: 'stringsStac', pat: 'ostinato' }, pad: { inst: ['organ', 'choir', 'strings', 'choir'], pat: 'pad' },
    timp: 'x.......x.......', drums: 'boss', rev: 0.8,
  },
  epic: {
    meter: 4, bpm: [126, 132], modes: ['minor'], prog: P.epic, cells: 'epic', swing: [0],
    keys: [50, 55, 52], lead: ['brass', 'brass'], lead2: ['choir', 'strings'],
    comp: { inst: 'stringsStac', pat: 'stabs' }, bass: { inst: 'synthbass', pat: 'pulse8' },
    counter: { inst: 'stringsStac', pat: 'ostinato' }, pad: { inst: 'choir', pat: 'pad' },
    timp: 'x..x..x.x.......', drums: 'epic', rev: 1,
  },
  title: {
    meter: 4, bpm: [116, 116], modes: ['major'], prog: P.popMaj, cells: 'bouncy', swing: [0],
    keys: [64], lead: ['glock'], lead2: ['strings'], comp: { inst: 'piano', pat: 'pick' },
    bass: { inst: 'upright', pat: 'root58' }, counter: { inst: 'strings', pat: 'sustain' },
    pad: { inst: 'strings', pat: 'pad' }, drums: 'pop', rev: 0.9, timp: 'x...............',
  },
  menu: {
    meter: 4, bpm: [94, 94], modes: ['major'], prog: P.lounge, cells: 'lounge', swing: [0.25],
    keys: [65], lead: ['vibes'], lead2: ['flute'], comp: { inst: 'epiano', pat: 'rhodes' },
    bass: { inst: 'upright', pat: 'lounge' }, counter: { inst: 'celesta', pat: 'sparkle' },
    drums: 'lounge', rev: 1,
  },
  film: {
    meter: 4, bpm: [74, 74], modes: ['major'], prog: P.film, cells: 'slow', swing: [0],
    keys: [62], lead: ['piano'], lead2: ['strings'], comp: { inst: 'harp', pat: 'pick' },
    bass: { inst: 'strings', pat: 'pedal', range: [36, 50] }, counter: { inst: 'celesta', pat: 'sparkle' },
    pad: { inst: 'strings', pat: 'pad' }, drums: 'film', rev: 1.3, timp: '8...............', level: 1.6,
  },
};

// Song form. prog/mel: which progression/melody; drums: pattern set key.
const FORM = [
  { name: 'intro', bars: 2, prog: 'A', drums: 'intro', comp: 1, bass: 1, pad: 1 },
  { name: 'A1', prog: 'A', mel: 'A', lead: 'lead', drums: 'A', comp: 1, bass: 1 },
  { name: 'A2', prog: 'A', mel: 'A', vary: 1, lead: 'lead', drums: 'A', comp: 1, bass: 1, counter: 1 },
  { name: 'B1', prog: 'B', mel: 'B', lead: 'lead2', drums: 'B', comp: 1, bass: 1, counter: 1, pad: 1, timp: 1 },
  { name: 'A3', prog: 'A', mel: 'A', lead: 'lead', drums: 'A', comp: 1, bass: 1, pad: 1 },
  { name: 'C', prog: 'C', mel: 'C', lead: 'lead2', drums: 'light', comp: 1, bass: 1, pad: 1, soft: 1 },
  { name: 'B2', prog: 'B', mel: 'B', vary: 1, lead: 'lead', drums: 'B', comp: 1, bass: 1, counter: 1, timp: 1 },
  { name: 'A4', prog: 'A', mel: 'A', vary: 2, lead: 'lead', drums: 'B', comp: 1, bass: 1, counter: 1, pad: 1, timp: 1 },
];

// ---------------------------------------------------------------- spec

function pickK(v, k) { return Array.isArray(v) ? v[k % v.length] : v; }

/** Resolve a track id to { style, styleId, k, seed, key, bpm, mode }. */
export function trackSpec(id) {
  let styleId, k = 0, level = 0;
  const m = /^level-(\d+)$/.exec(id);
  if (m) {
    level = +m[1];
    if (level < 1 || level > 40) throw new Error('unknown track: ' + id);
    const scene = sceneForLevel(level);
    if (scene.startsWith('boss')) {
      if (scene === 'boss4') { styleId = 'epic'; k = 0; } else { styleId = 'boss'; k = +scene[4] - 1; }
    } else {
      styleId = scene;
      k = (level - 1) % 10 % 3;
    }
  } else if (id === 'boss') { styleId = 'boss'; k = 3; }
  else if (id === 'megaboss') { styleId = 'epic'; k = 1; }
  else if (STYLES[id] && (id === 'title' || id === 'menu' || id === 'film')) styleId = id;
  else if (id === 'victory' || id === 'defeat') return { jingle: id, seed: 'ordjakt:' + id };
  else throw new Error('unknown track: ' + id);
  const style = STYLES[styleId];
  const seed = 'ordjakt:' + id;
  const rng = new Rng(hashString(styleId));
  const keys = rng.shuffle(style.keys.slice());
  const key = keys[k % keys.length];
  const [b0, b1] = style.bpm;
  const bpm = Math.round(b0 + (b1 - b0) * (k % 3) / 2 + level * 0.15);
  const mode = pickK(style.modes, k);
  return { id, style, styleId, k, level, seed, key, bpm, mode };
}

// ---------------------------------------------------------------- composer

class Builder {
  constructor(rng, swing, humanize) { this.events = []; this.rng = rng; this.swing = swing; this.hum = humanize; }
  add(b, d, c, n, v) {
    let s = swingBeat(b, this.swing);
    const e = swingBeat(b + d, this.swing);
    if (this.hum) s += (this.rng.next() - 0.5) * this.hum;
    const vel = Math.max(0.05, Math.min(1, v * (1 + (this.rng.next() - 0.5) * 0.12)));
    this.events.push({ b: Math.max(0, +s.toFixed(4)), d: +Math.max(0.05, e - s).toFixed(4), c, n, v: +vel.toFixed(3) });
  }
}

function chordPcs(key, chord) { return chord.tones.map((t) => mod12(key + chord.root + t)); }

/** Notes of the scale within [lo, hi], with chromatic chord tones substituted. */
function allowedNotes(key, scale, chord, lo, hi) {
  const cps = chordPcs(key, chord);
  const sp = scale.map((s) => mod12(key + s));
  const pcs = new Set();
  for (const p of sp) {
    const clash = cps.find((c) => !sp.includes(c) && (mod12(c - p) === 1 || mod12(p - c) === 1));
    pcs.add(clash !== undefined ? clash : p);
  }
  for (const c of cps) if (sp.includes(c)) pcs.add(c);
  const out = [];
  for (let m = lo; m <= hi; m++) if (pcs.has(mod12(m))) out.push(m);
  return out;
}

function chordTonesIn(key, chord, lo, hi, maxTones = 4) {
  const cps = new Set(chordPcs(key, chord).slice(0, maxTones));
  const out = [];
  for (let m = lo; m <= hi; m++) if (cps.has(mod12(m))) out.push(m);
  return out;
}

function nearest(list, x) {
  let best = list[0];
  for (const m of list) if (Math.abs(m - x) < Math.abs(best - x)) best = m;
  return best;
}

/** Chord active at a position (bar index + beat) of an 8-bar section. */
function chordAt(bars, bar, beat, meter) {
  const segs = bars[bar % bars.length];
  const f = beat / meter;
  let cur = segs[0];
  for (const s of segs) if (f + 1e-9 >= s.at) cur = s;
  return cur.chord;
}

/** Expand a 4-bar progression to 8 bars. */
function eightBars(prog) { return prog.length >= 8 ? prog.slice(0, 8) : [...prog, ...prog].slice(0, 8); }

/** Weighted scale-step choice biased by a contour direction. */
function stepDelta(rng, dir) {
  const opts = [[-3, 0.5], [-2, 1.6], [-1, 3.5], [0, 1.1], [1, 3.5], [2, 1.6], [3, 0.5], [4, 0.25], [-4, 0.25]];
  let tot = 0;
  const w = opts.map(([d, wt]) => { const x = wt * (Math.sign(d) === dir ? 1.6 : 1); tot += x; return x; });
  let r = rng.next() * tot;
  for (let i = 0; i < opts.length; i++) { r -= w[i]; if (r <= 0) return opts[i][0]; }
  return 1;
}

/**
 * Compose an 8-bar melody over `bars` (chord segments). Phrase structure:
 * a b a cadence | a b' a final-cadence, with motif re-use so the tune is
 * memorable. Returns [{ b, d, n, v }] relative to the section start.
 */
function composeMelody(rng, o) {
  const { meter, key, scale, lo, hi, bars } = o;
  const cells = CELLS[o.cells].filter((c) => c.reduce((s, x) => s + Math.abs(x), 0) === meter);
  const pool = cells.length ? cells : [[meter]];
  const cad = CADENCE[meter] || [[meter]];
  const cA = rng.pick(pool);
  const cB = rng.pick(pool.length > 1 ? pool.filter((c) => c !== cA) : pool);
  const cB2 = rng.chance(0.5) ? cB : rng.pick(pool);
  const plan = [cA, cB, cA, rng.pick(cad), cA, cB2, cA, rng.pick(cad)];
  const motifs = new Map();
  const motif = (cell) => {
    if (!motifs.has(cell)) {
      const dir = rng.chance(0.5) ? 1 : -1;
      motifs.set(cell, cell.map((_, i) => stepDelta(rng, i < cell.length / 2 ? dir : -dir)));
    }
    return motifs.get(cell);
  };
  const notes = [];
  const center = Math.round((lo + hi) / 2);
  let prev = nearest(chordTonesIn(key, bars[0][0].chord, lo, hi, 3), center);
  for (let bar = 0; bar < 8; bar++) {
    const cell = plan[bar];
    const deltas = bar % 4 === 3 ? cell.map(() => stepDelta(rng, -1)) : motif(cell);
    let pos = 0;
    for (let i = 0; i < cell.length; i++) {
      const dur = cell[i];
      if (dur < 0) { pos -= dur; continue; }
      const ch = chordAt(bars, bar, pos, meter);
      const allowed = allowedNotes(key, scale, ch, lo, hi);
      const tones = chordTonesIn(key, ch, lo, hi, 4);
      let idx = allowed.indexOf(nearest(allowed, prev)) + deltas[i];
      if (idx < 0 || idx >= allowed.length) idx = allowed.indexOf(nearest(allowed, prev)) - deltas[i];
      let n = allowed[Math.max(0, Math.min(allowed.length - 1, idx))];
      const strong = (meter === 4 ? pos % 2 === 0 : pos === 0) || dur >= 1.5;
      if (strong) n = nearest(tones, n);
      const last = i === cell.length - 1 || cell.slice(i + 1).every((x) => x < 0);
      if (bar === 7 && last) n = nearest(chordTonesIn(key, ch, lo, hi, 1), n);
      else if (bar === 3 && last) n = nearest(chordTonesIn(key, ch, lo, hi, 3), n);
      if (Math.abs(n - prev) > 9) {
        const alt = n + (n > prev ? -12 : 12);
        if (alt >= lo && alt <= hi) n = alt;
      }
      notes.push({ b: bar * meter + pos, d: dur * (o.legato || 0.92), n, v: strong ? 0.85 : 0.7 });
      prev = n;
      pos += dur;
    }
  }
  return notes;
}

/** Variation: ornament long notes with neighbour tones, occasionally lift. */
function varyMelody(rng, notes, amount, o) {
  const out = [];
  for (const nt of notes) {
    if (nt.d >= 0.9 && rng.chance(0.3 * amount)) {
      const h = Math.min(0.5, nt.d / 2);
      const ch = chordAt(o.bars, Math.floor(nt.b / o.meter), nt.b % o.meter, o.meter);
      const al = allowedNotes(o.key, o.scale, ch, o.lo, o.hi);
      const i = al.indexOf(nearest(al, nt.n));
      const nb = al[Math.min(al.length - 1, i + 1)];
      out.push({ ...nt, d: nt.d - h });
      out.push({ b: nt.b + nt.d - h, d: h * 0.9, n: nb, v: nt.v * 0.8 });
    } else out.push({ ...nt });
  }
  return out;
}

function voiceChord(key, chord, lo, prevVoicing, maxNotes = 4) {
  const pcs = chordPcs(key, chord);
  const use = pcs.length > maxNotes ? [pcs[0], ...pcs.slice(-(maxNotes - 1))] : pcs;
  let best = null, bestCost = Infinity;
  for (let inv = 0; inv < use.length; inv++) {
    const order = [...use.slice(inv), ...use.slice(0, inv)];
    const v = [];
    let m = lo + mod12(order[0] - lo);
    for (const pc of order) {
      while (mod12(m) !== pc) m++;
      v.push(m);
      m++;
    }
    const cost = prevVoicing ? v.reduce((s, x, i) => s + Math.abs(x - (prevVoicing[i] ?? prevVoicing[prevVoicing.length - 1])), 0)
      : Math.abs(v[0] - lo - 3);
    if (cost < bestCost) { bestCost = cost; best = v; }
  }
  return best;
}

function bassNote(token, chord, nextChord, key, prev, lo, hi, rng, scale) {
  const r = mod12(key + chord.root);
  let root = lo + mod12(r - lo);
  if (root + 12 <= hi && Math.abs(root + 12 - prev) < Math.abs(root - prev)) root += 12;
  const t = chord.tones;
  switch (token) {
    case 'R': return root;
    case '3': return root + t[1];
    case '5': return root + (t[2] ?? 7) > hi ? root + (t[2] ?? 7) - 12 : root + (t[2] ?? 7);
    case '6': return root + 9 > hi ? root - 3 : root + 9;
    case '7': return root + (t[3] ?? 10) > hi ? root + (t[3] ?? 10) - 12 : root + (t[3] ?? 10);
    case 'b7': return root + 10 > hi ? root - 2 : root + 10;
    case '8': return root + 12 <= hi ? root + 12 : root;
    case 'A': {
      const nr = mod12(key + nextChord.root);
      const target = nearest([lo, lo + 12, lo + 24].map((b) => b + mod12(nr - b)).filter((x) => x <= hi + 1), prev);
      return target + (rng.chance(0.5) ? 1 : -1);
    }
    case 'W': {
      const tones = chordTonesIn(key, chord, lo, hi, 4).concat(scale.map((s) => lo + mod12(key + s - lo)));
      const cand = tones.filter((x) => x !== prev && Math.abs(x - prev) <= 5);
      return cand.length ? rng.pick(cand) : root;
    }
    default: return root;
  }
}

function parseDrums(str) {
  const out = [];
  for (let i = 0; i < str.length; i++) {
    const c = str[i];
    if (c === '.') continue;
    const v = c === 'x' ? 0.8 : c === 'X' ? 1 : /[1-9]/.test(c) ? +c / 10 : 0;
    if (v) out.push([i, v]);
  }
  return out;
}

const ROLE_GAIN = { lead: 0.62, lead2: 0.56, comp: 0.42, bass: 0.62, pad: 0.38, counter: 0.3, drums: 0.7, timp: 0.6 };
const ROLE_PAN = { lead: 0.08, lead2: -0.12, comp: -0.28, bass: 0, pad: 0.2, counter: 0.38, drums: 0, timp: -0.15 };

function composeSong(spec) {
  const { style: S, k, key, mode } = spec;
  const rng = new Rng(spec.seed);
  const meter = S.meter;
  const scale = MODES[mode];
  const swing = pickK(S.swing, k);
  const humanize = S.humanize ?? 0.012;
  const B = new Builder(rng.fork('hum'), swing, humanize);
  const progSet = S.prog[mode] || S.prog[mode === 'dorian' ? 'minor' : mode] || S.prog;
  const progs = {
    A: eightBars(parseProg(rng.pick(progSet.A))),
    B: eightBars(parseProg(rng.pick(progSet.B))),
  };
  progs.C = rng.chance(0.5) ? progs.A : eightBars(parseProg(rng.pick(progSet.A)));

  const role = (r) => S[r] && typeof S[r] === 'object' && !Array.isArray(S[r]) ? S[r] : null;
  const channels = {};
  const defChan = (name, inst) => {
    const info = INST[inst] || INST.piano;
    channels[name] = { inst, gain: +Math.min(1, info.g * ROLE_GAIN[name] * (S.level ?? 1)).toFixed(3), pan: ROLE_PAN[name], rev: +(info.rev * (S.rev ?? 1)).toFixed(3) };
  };
  const leadInst = pickK(S.lead, k);
  const lead2Inst = pickK(S.lead2, k);
  defChan('lead', leadInst);
  defChan('lead2', lead2Inst);
  const comp = role('comp'), bass = role('bass'), counter = role('counter'), pad = role('pad');
  if (comp) defChan('comp', pickK(comp.inst, k));
  if (bass) defChan('bass', pickK(bass.inst, k));
  if (counter) defChan('counter', pickK(counter.inst, k));
  if (pad) defChan('pad', pickK(pad.inst, k));
  defChan('drums', 'drums');
  if (S.timp) defChan('timp', 'timpani');

  // Melodies (one per melodic section kind), composed once and re-used.
  const melOpts = (inst, kind) => {
    const [lo0, hi0] = INST[inst].r;
    // A window of at most 17 semitones in the middle of the instrument range.
    const span = Math.min(17, hi0 - lo0);
    const lo = lo0 + Math.floor((hi0 - lo0 - span) / 2);
    return { meter, key, scale, lo, hi: lo + span, bars: progs[kind], cells: S.cells, legato: /strings|choir|flute|fiddle|accordion|brass|sax|organ/.test(inst) ? 0.97 : 0.9 };
  };
  const melodies = {};
  const melFor = (kind, inst) => {
    const key2 = kind + ':' + inst;
    if (!melodies[key2]) {
      const base = melodies[kind] || null;
      const o = melOpts(inst, kind);
      if (base && base.inst !== inst) {
        // Same tune on another instrument: transpose by octaves into range.
        const mid = (o.lo + o.hi) / 2;
        const avg = base.notes.reduce((s, n) => s + n.n, 0) / base.notes.length;
        const sh = Math.round((mid - avg) / 12) * 12;
        melodies[key2] = { inst, o, notes: base.notes.map((n) => ({ ...n, n: n.n + sh })) };
      } else {
        melodies[key2] = { inst, o, notes: composeMelody(rng.fork('mel' + kind), o) };
        if (!melodies[kind]) melodies[kind] = melodies[key2];
      }
    }
    return melodies[key2];
  };

  const sections = [];
  let bar0 = 0;
  let prevVoicing = null, prevPad = null, prevBass = (bass && (bass.range || INST[pickK(bass.inst, k)].r)[0] + 7) || 40;
  const drumset = DRUMSETS[S.drums];
  const vrng = rng.fork('vary');
  const crng = rng.fork('counter');
  const brng = rng.fork('bass');

  for (const sec of FORM) {
    const bars = sec.bars || 8;
    const prog = progs[sec.prog];
    sections.push({ name: sec.name, start: bar0 * meter, bars });
    const secStart = bar0 * meter;
    const soft = sec.soft ? 0.8 : 1;

    // Lead melody.
    if (sec.mel) {
      const inst = sec.lead === 'lead2' ? lead2Inst : leadInst;
      const mel = melFor(sec.mel, inst);
      let notes = mel.notes;
      if (sec.vary) notes = varyMelody(vrng, notes, sec.vary, mel.o);
      for (const nt of notes) B.add(secStart + nt.b, nt.d, sec.lead, nt.n, nt.v * soft);
    }

    for (let bar = 0; bar < bars; bar++) {
      const bStart = secStart + bar * meter;
      const pbar = bar;
      // Comp.
      if (comp && sec.comp) {
        const pats = COMP[comp.pat];
        const pat = pats[bar % pats.length];
        const inst = channels.comp.inst;
        const lo = Math.max(INST[inst].r[0], comp.pat === 'pick' || comp.pat === 'pick3' ? 50 : 55);
        for (const [pos, dur, vel, part] of pat) {
          if (pos >= meter) continue;
          const ch = chordAt(prog, pbar, pos, meter);
          const v = voiceChord(key, ch, lo, prevVoicing, comp.pat === 'arp16' ? 4 : 4);
          prevVoicing = v;
          let notes;
          if (part === 'all') notes = v;
          else if (part === 'low') notes = [v[0]];
          else if (part === 'up') notes = v.slice(1);
          else notes = [v[part % v.length] + (part >= v.length ? 12 : 0)];
          const isPick = typeof part === 'number' && /pick/.test(comp.pat) && part === 0;
          notes.forEach((n, i) => {
            const nn = isPick ? n - 12 : n;
            B.add(bStart + pos + i * (comp.strum || 0), Math.min(dur, meter - pos), 'comp', nn, vel * soft);
          });
        }
      }
      // Bass.
      if (bass && sec.bass) {
        const pat = BASS[pickK(bass.pat, k)];
        const inst = channels.bass.inst;
        const [lo, hi] = bass.range || INST[inst].r;
        for (const [pos, dur, tok] of pat) {
          if (pos >= meter) continue;
          const ch = chordAt(prog, pbar, pos, meter);
          const next = chordAt(prog, pbar + 1, 0, meter);
          const n = bassNote(tok, ch, next, key, prevBass, lo, hi, brng, scale);
          prevBass = n;
          B.add(bStart + pos, Math.min(dur, meter - pos), 'bass', n, (pos === 0 ? 0.85 : 0.72) * soft);
        }
      }
      // Pad.
      if (pad && sec.pad) {
        const inst = channels.pad.inst;
        if (pad.pat === 'drone') {
          const r = INST[inst].r[0] + mod12(key - INST[inst].r[0]);
          if (bar % 2 === 0) { B.add(bStart, meter * 2, 'pad', r, 0.4); B.add(bStart, meter * 2, 'pad', r + 7, 0.35); }
        } else {
          for (const seg of prog[pbar % prog.length]) {
            const v = voiceChord(key, seg.chord, Math.max(INST[inst].r[0], 52), prevPad, 4);
            prevPad = v;
            for (const n of v) B.add(bStart + seg.at * meter, seg.len * meter * 0.98, 'pad', n, 0.45 * soft);
          }
        }
      }
      // Counter layer.
      if (counter && sec.counter) {
        const inst = channels.counter.inst;
        const [lo, hi] = INST[inst].r;
        const ch0 = chordAt(prog, pbar, 0, meter);
        if (counter.pat === 'arp8' || counter.pat === 'ostinato') {
          const step = counter.pat === 'ostinato' ? 0.25 : 0.5;
          const clo = counter.pat === 'ostinato' ? Math.max(lo, 50) : lo + 5;
          for (let p = 0; p < meter; p += step) {
            const ch = chordAt(prog, pbar, p, meter);
            const tones = chordTonesIn(key, ch, clo, clo + 14, 3);
            const seq = counter.pat === 'ostinato' ? [0, 2, 1, 2] : [0, 1, 2, 3, 2, 1];
            const i = Math.round(p / step);
            const n = tones[seq[i % seq.length] % tones.length];
            B.add(bStart + p, step * 0.9, 'counter', n, (i % (counter.pat === 'ostinato' ? 4 : 2) === 0 ? 0.6 : 0.42) * soft);
          }
        } else if (counter.pat === 'sustain') {
          const tones = chordTonesIn(key, ch0, lo + 4, hi - 6, 4);
          const pcs = chordPcs(key, ch0);
          const a = tones.find((m) => mod12(m) === pcs[1]) ?? tones[0];
          const b = tones.find((m) => m > a && mod12(m) === (pcs[3] ?? pcs[2])) ?? a + 3;
          B.add(bStart, meter * 0.96, 'counter', a, 0.4 * soft);
          B.add(bStart, meter * 0.96, 'counter', b, 0.35 * soft);
        } else if (counter.pat === 'sparkle') {
          for (let p = 0; p < meter; p += 0.5) {
            if (!crng.chance(p === 0 ? 0.55 : 0.18)) continue;
            const ch = chordAt(prog, pbar, p, meter);
            const tones = chordTonesIn(key, ch, lo + 6, hi, 4);
            B.add(bStart + p, 0.5, 'counter', crng.pick(tones), 0.45 * soft);
          }
        }
      }
      // Timpani.
      if (S.timp && sec.timp) {
        const ch = chordAt(prog, pbar, 0, meter);
        const r = 41 + mod12(key + ch.root - 41);
        for (const [i, v] of parseDrums(S.timp)) {
          const p = i / 4;
          if (p < meter) B.add(bStart + p, 0.5, 'timp', i % 8 === 0 ? r : r + 7 > 52 ? r - 5 : r + 7, v * 0.8);
        }
      }
      // Drums.
      if (drumset) {
        const isFill = bar === bars - 1 && sec.name !== 'intro' && drumset.fill;
        let pats = drumset[sec.drums] || {};
        if (isFill) {
          pats = { ...pats };
          const fillFrom = meter * 4 - 8;
          for (const [d, s] of Object.entries(pats)) pats[d] = s.slice(0, fillFrom);
          for (const [d, s] of Object.entries(drumset.fill)) pats[d] = (pats[d] || '').padEnd(fillFrom, '.').slice(0, fillFrom) + s.slice(fillFrom);
        }
        for (const [drum, str] of Object.entries(pats)) {
          for (const [i, v] of parseDrums(str)) {
            if (i >= meter * 4) continue;
            B.add(bStart + i / 4, 0.25, 'drums', drum, v * (sec.drums === 'intro' ? 0.8 : 1));
          }
        }
        if (drumset.crash && bar === 0 && sec.name !== 'intro' && sec.drums !== 'light') B.add(bStart, 1, 'drums', 'crash', 0.6);
      }
    }
    bar0 += bars;
  }

  const events = B.events.sort((a, b) => a.b - b.b || (a.c < b.c ? -1 : 1));
  return {
    id: spec.id, style: spec.styleId, bpm: spec.bpm, meter, key, mode, loop: true,
    loopStart: FORM[0].bars * meter, length: bar0 * meter, sections, channels, events,
  };
}

// ---------------------------------------------------------------- jingles

function jingle(id) {
  const rng = new Rng('ordjakt:' + id);
  const B = new Builder(rng, 0, 0);
  if (id === 'victory') {
    const key = 60;
    const channels = {
      lead: { inst: 'brass', gain: 0.4, pan: 0, rev: 0.35 },
      lead2: { inst: 'glock', gain: 0.3, pan: 0.3, rev: 0.4 },
      pad: { inst: 'strings', gain: 0.25, pan: -0.2, rev: 0.5 },
      bass: { inst: 'upright', gain: 0.55, pan: 0, rev: 0.1 },
      timp: { inst: 'timpani', gain: 0.45, pan: -0.15, rev: 0.4 },
      drums: { inst: 'drums', gain: 0.5, pan: 0, rev: 0.2 },
    };
    const t3 = 1 / 3;
    const mel = [[0, t3, 7], [t3, t3, 7], [2 * t3, t3, 7], [1, 1, 12], [2, 0.5, 11], [2.5, 0.5, 12], [3, 1, 14],
      [4, t3, 12], [4 + t3, t3, 14], [4 + 2 * t3, t3, 16], [5, 1, 17], [6, 0.5, 16], [6.5, 0.5, 14], [7, 4.5, 16]];
    for (const [b, d, n] of mel) B.add(b, d * 0.95, 'lead', key + n, 0.85);
    for (const [b, d, n] of mel) B.add(b, d, 'lead2', key + 12 + n, 0.5);
    const chords = [[0, 2, [0, 4, 7]], [2, 2, [5, 9, 12]], [4, 3, [7, 11, 14]], [7, 5, [0, 4, 7, 12]]];
    for (const [b, d, c] of chords) {
      for (const t of c) B.add(b + 1, d - 0.05, 'pad', key + t - 12 + 12, 0.5);
      B.add(b + 1, d * 0.8, 'bass', key - 24 + c[0], 0.8);
    }
    for (let i = 0; i < 12; i++) B.add(7 + i * 0.125, 0.12, 'timp', key - 24 + 7 + (i % 2 ? 0 : 0), 0.35 + i * 0.03);
    B.add(8.5, 1, 'timp', key - 24 + 12, 1);
    B.add(1, 1, 'drums', 'crash', 0.6);
    B.add(8.5, 1, 'drums', 'crash', 0.9);
    for (let i = 0; i < 8; i++) B.add(7 + i * 0.25, 0.3, 'lead2', key + 12 + [0, 4, 7, 12, 16, 19, 24, 28][i], 0.4);
    return { id, style: 'jingle', bpm: 120, meter: 4, key, mode: 'major', loop: false, loopStart: 0, length: 12, sections: [{ name: 'fanfare', start: 0, bars: 3 }], channels, events: B.events.sort((a, b) => a.b - b.b) };
  }
  // defeat
  const key = 57;
  const channels = {
    lead: { inst: 'trombone', gain: 0.45, pan: 0, rev: 0.3 },
    pad: { inst: 'strings', gain: 0.25, pan: -0.2, rev: 0.5 },
    lead2: { inst: 'musicbox', gain: 0.25, pan: 0.3, rev: 0.5 },
    bass: { inst: 'upright', gain: 0.5, pan: 0, rev: 0.1 },
    timp: { inst: 'timpani', gain: 0.4, pan: 0, rev: 0.4 },
  };
  const mel = [[0, 0.9, 7], [1, 0.9, 6], [2, 0.9, 5], [3, 3.5, 4]];
  for (const [b, d, n] of mel) B.add(b, d, 'lead', key - 12 + n + 3, 0.8);
  for (const [b, d, n] of [[0, 2, [0, 3, 7]], [2, 1, [5, 8, 12]], [3, 4, [0, 3, 7]]]) {
    for (const t of n) B.add(b, d, 'pad', key + t - 12, 0.4);
    B.add(b, d, 'bass', key - 24 + n[0], 0.7);
  }
  for (const [b, n] of [[3.5, 15], [4, 12], [4.5, 10], [5, 7]]) B.add(b, 0.5, 'lead2', key + 12 + n, 0.45);
  B.add(3, 2, 'timp', key - 24 + 12 - 7, 0.6);
  return { id, style: 'jingle', bpm: 72, meter: 4, key, mode: 'minor', loop: false, loopStart: 0, length: 8, sections: [{ name: 'lament', start: 0, bars: 2 }], channels, events: B.events.sort((a, b) => a.b - b.b) };
}

// ---------------------------------------------------------------- public

const cache = new Map();

/** Deterministically compose the song for a track id (cached). */
export function generateTrack(id) {
  if (cache.has(id)) return cache.get(id);
  const spec = trackSpec(id);
  const song = spec.jingle ? jingle(spec.jingle) : composeSong(spec);
  cache.set(id, song);
  return song;
}

/** Duration of one loop pass in seconds (non-looping: whole song). */
export function songSeconds(song) { return (song.length - (song.loop ? song.loopStart : 0)) * 60 / song.bpm; }
