// Crossword generator and puzzle state: builds a free-form interlocking
// grid (Swedish-style, not necessarily symmetric) from common dictionary
// words. Every horizontal or vertical run of two or more letters is an
// entry and a dictionary word; every word appears once; the grid is
// connected. Rule sets:
//   mini     - small grid (7×7), each entry gets an anagram clue
//   fillin   - 11..13 square, the player gets the word list grouped by length
//   codeword - 13×13, every letter is a number, two or three letters given
//
//   const cw = new Crossword({ dict, rules: 'fillin', rng, difficulty: 'normal' });
//   cw.grid[r][c] -> null | {answer, number?, given, code?}
//   cw.entries -> [{id, dir, r, c, word, number, length, cells, anagram}]
//   cw.set(r, c, 'A'); cw.check() -> [[r,c] wrong]; cw.isSolved(); cw.reveal(r, c)

import { VOWELS } from '../core/alphabet.js';
import { diffIndex, makeRules, resolveRules, ensureRng, isBlocked, AI_SLOWNESS, delay } from './lib/common.js';

export const RULESETS = makeRules('crossword', [
  ['mini', { style: 'mini', minSize: 7, maxSize: 7, minWords: 6, maxWords: 10, minLen: 3, maxLen: 7, minRun: 3, attempts: 40, sample: 220 }],
  ['fillin', { style: 'fillin', minSize: 11, maxSize: 13, minWords: 14, maxWords: 26, minLen: 3, maxLen: 11, minRun: 2, attempts: 10, sample: 140 }],
  ['codeword', { style: 'codeword', minSize: 13, maxSize: 13, minWords: 20, maxWords: 44, minLen: 3, maxLen: 12, minRun: 2, attempts: 8, sample: 140 }],
]);

/** Vocabulary size (frequency rank limit) per difficulty. */
const VOCAB = [3000, 5000, 8000, 12000, 18000, 26000];
/** Share of letters shown at the start (mini / fill-in), per difficulty. */
const GIVEN = [0.3, 0.2, 0.12, 0.06, 0.03, 0];
/** Letters revealed in a codeword, per difficulty. */
const CODE_REVEAL = [4, 3, 3, 2, 2, 2];

const hasVowel = (lang, w) => [...w].some(ch => VOWELS[lang].includes(ch) || ch === 'Y');

const vocabCache = new WeakMap();
function vocabulary(dict, limit, minLen, maxLen) {
  let m = vocabCache.get(dict);
  if (!m) vocabCache.set(dict, m = new Map());
  const key = limit + ':' + minLen + ':' + maxLen;
  if (!m.has(key)) m.set(key, dict.commonRange(minLen, maxLen, limit).filter(w => !isBlocked(dict.lang, w) && hasVowel(dict.lang, w)));
  return m.get(key);
}

// ------------------------------------------------------------ builder ----

class Builder {
  constructor(dict, rows, cols, opts, rng) {
    this.dict = dict; this.rows = rows; this.cols = cols; this.o = opts; this.rng = rng;
    this.cells = new Array(rows * cols).fill('');
    this.byLetter = new Map();
    this.used = new Set();
    this.entries = [];
    this.filled = 0;
  }
  at(r, c) { return r < 0 || c < 0 || r >= this.rows || c >= this.cols ? '' : this.cells[r * this.cols + c]; }
  okRun(w) {
    return w.length >= this.o.minRun && hasVowel(this.dict.lang, w) && (w.length > 2 || this.dict.rank(w) < 400) && !this.used.has(w) && this.dict.rank(w) <= this.o.runRank && !isBlocked(this.dict.lang, w);
  }
  /** -> null | {cross, fresh, extra:[{word,r,c,dir}]} */
  test(word, r, c, dir) {
    const L = word.length, dr = dir === 'down' ? 1 : 0, dc = 1 - dr;
    const er = r + dr * (L - 1), ec = c + dc * (L - 1);
    if (r < 0 || c < 0 || er >= this.rows || ec >= this.cols) return null;
    if (this.at(r - dr, c - dc) || this.at(er + dr, ec + dc)) return null;
    let cross = 0, fresh = 0;
    const extra = [];
    for (let i = 0; i < L; i++) {
      const rr = r + dr * i, cc = c + dc * i;
      const ch = this.cells[rr * this.cols + cc];
      if (ch) { if (ch !== word[i]) return null; cross++; continue; }
      fresh++;
      // perpendicular neighbours (dr,dc swapped)
      const a = this.at(rr - dc, cc - dr), b = this.at(rr + dc, cc + dr);
      if (!a && !b) continue;
      // never extend an existing perpendicular run
      if ((a && this.at(rr - 2 * dc, cc - 2 * dr)) || (b && this.at(rr + 2 * dc, cc + 2 * dr))) return null;
      const run = a + word[i] + b;
      if (!this.okRun(run) || run === word || extra.some(x => x.word === run)) return null;
      extra.push({ word: run, r: a ? rr - dc : rr, c: a ? cc - dr : cc, dir: dir === 'across' ? 'down' : 'across' });
    }
    if (!fresh || (this.entries.length && !cross)) return null;
    return { cross, fresh, extra };
  }
  place(word, r, c, dir, extra) {
    const dr = dir === 'down' ? 1 : 0, dc = 1 - dr;
    for (let i = 0; i < word.length; i++) {
      const k = (r + dr * i) * this.cols + c + dc * i;
      if (!this.cells[k]) {
        this.cells[k] = word[i]; this.filled++;
        let l = this.byLetter.get(word[i]);
        if (!l) this.byLetter.set(word[i], l = []);
        l.push(k);
      }
    }
    this.used.add(word);
    this.entries.push({ word, r, c, dir });
    for (const x of extra) { this.used.add(x.word); this.entries.push(x); }
  }
  /** best placement of `word` crossing the grid, or null */
  bestFor(word) {
    let best = null;
    const seen = new Set();
    for (let i = 0; i < word.length; i++) {
      const list = this.byLetter.get(word[i]);
      if (!list) continue;
      for (const k of list) {
        const r0 = (k / this.cols) | 0, c0 = k % this.cols;
        for (const dir of ['across', 'down']) {
          const r = dir === 'down' ? r0 - i : r0, c = dir === 'across' ? c0 - i : c0;
          const key = r * 4096 + c * 2 + (dir === 'down' ? 1 : 0);
          if (seen.has(key)) continue;
          seen.add(key);
          const t = this.test(word, r, c, dir);
          if (!t) continue;
          const score = t.cross * 4 + t.extra.length * 3 + word.length * 0.6 + this.rng.next() * 2.5;
          if (!best || score > best.score) best = { word, r, c, dir, extra: t.extra, score };
        }
      }
    }
    return best;
  }
}

function build(dict, rows, cols, pool, o, rng) {
  const b = new Builder(dict, rows, cols, o, rng);
  // seed word: long, through the middle
  const longest = Math.min(Math.max(rows, cols), o.maxLen);
  const seeds = pool.filter(w => w.length >= Math.max(o.minLen, longest - 3) && w.length <= longest);
  const first = rng.pick(seeds.length ? seeds : pool);
  const dir = cols >= rows ? 'across' : 'down';
  if (dir === 'across') b.place(first, (rows - 1) >> 1 , rng.int(cols - first.length + 1), 'across', []);
  else b.place(first, rng.int(rows - first.length + 1), (cols - 1) >> 1, 'down', []);
  let misses = 0;
  while (b.entries.length < o.maxWords && misses < 3) {
    let best = null;
    for (let s = 0; s < o.sample; s++) {
      const w = pool[rng.int(pool.length)];
      if (b.used.has(w)) continue;
      const p = b.bestFor(w);
      if (p && (!best || p.score > best.score)) best = p;
    }
    if (!best || b.entries.length + 1 + best.extra.length > o.maxWords + 2) { misses++; continue; }
    misses = 0;
    b.place(best.word, best.r, best.c, best.dir, best.extra);
  }
  return b;
}

/** Scans a letter grid (rows of '' / letter) into numbered entries. */
export function scanEntries(letters) {
  const rows = letters.length, cols = letters[0].length;
  const L = (r, c) => (r >= 0 && c >= 0 && r < rows && c < cols ? letters[r][c] : '');
  const entries = [];
  const numbers = letters.map(row => row.map(() => 0));
  let n = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    if (!L(r, c)) continue;
    const a = !L(r, c - 1) && L(r, c + 1), d = !L(r - 1, c) && L(r + 1, c);
    if (!a && !d) continue;
    numbers[r][c] = ++n;
    for (const [dir, ok, dr, dc] of [['across', a, 0, 1], ['down', d, 1, 0]]) {
      if (!ok) continue;
      let word = '';
      const cells = [];
      for (let rr = r, cc = c; L(rr, cc); rr += dr, cc += dc) { word += L(rr, cc); cells.push([rr, cc]); }
      entries.push({ id: n + (dir === 'across' ? 'A' : 'D'), dir, r, c, word, number: n, length: word.length, cells });
    }
  }
  return { entries, numbers };
}

// ------------------------------------------------------------- puzzle ----

export class Crossword {
  constructor({ dict, rules = 'fillin', rng, difficulty = 'normal', layout } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = resolveRules(RULESETS, rules, 'fillin');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.style = this.rules.style;
    this.hintsUsed = 0;
    const letters = layout ?? this.#generate();
    this.#setup(letters);
  }

  #generate() {
    const R = this.rules, di = diffIndex(this.difficulty);
    const size = R.minSize + this.rng.int(R.maxSize - R.minSize + 1);
    const vocab = VOCAB[di];
    const pool = vocabulary(this.dict, vocab, R.minLen, Math.min(R.maxLen, size));
    const o = { ...R, runRank: Math.round(vocab * 1.5) };
    let best = null, bestQ = -Infinity;
    for (let a = 0; a < R.attempts; a++) {
      const b = build(this.dict, size, size, pool, o, this.rng.fork('cw' + a));
      const n = b.entries.length;
      const density = b.filled / (size * size);
      const q = density * 10 + Math.min(n, R.minWords) - (n > R.maxWords ? (n - R.maxWords) : 0);
      if (q > bestQ) { bestQ = q; best = b; }
    }
    // crop to the used area
    const rowsUsed = [], colsUsed = [];
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (best.cells[r * size + c]) { rowsUsed.push(r); colsUsed.push(c); }
    const r0 = Math.min(...rowsUsed), r1 = Math.max(...rowsUsed), c0 = Math.min(...colsUsed), c1 = Math.max(...colsUsed);
    const out = [];
    for (let r = r0; r <= r1; r++) { const row = []; for (let c = c0; c <= c1; c++) row.push(best.cells[r * size + c]); out.push(row); }
    return out;
  }

  #setup(letters) {
    const rng = this.rng.fork('setup');
    const di = diffIndex(this.difficulty);
    this.rows = letters.length;
    this.cols = letters[0].length;
    const { entries, numbers } = scanEntries(letters);
    this.entries = entries;
    this.grid = letters.map((row, r) => row.map((ch, c) => (ch ? { answer: ch, given: false, ...(numbers[r][c] ? { number: numbers[r][c] } : {}) } : null)));
    for (const e of entries) {
      let s = [...e.word];
      for (let i = 0; i < 8; i++) { rng.shuffle(s); if (s.join('') !== e.word) break; }
      e.anagram = s.join('');
    }
    const cells = [];
    this.grid.forEach((row, r) => row.forEach((g, c) => g && cells.push([r, c])));
    this.codeKey = null;
    if (this.style === 'codeword') {
      const used = [...new Set(cells.map(([r, c]) => this.grid[r][c].answer))];
      rng.shuffle(used);
      this.codeKey = {};
      this.codes = [null];                        // codes[n] = letter (1-based)
      used.forEach((ch, i) => { this.codeKey[ch] = i + 1; this.codes.push(ch); });
      for (const [r, c] of cells) this.grid[r][c].code = this.codeKey[this.grid[r][c].answer];
      const reveal = rng.shuffle([...used]).slice(0, Math.min(used.length, CODE_REVEAL[di]));
      this.revealedLetters = reveal;
      for (const [r, c] of cells) if (reveal.includes(this.grid[r][c].answer)) this.grid[r][c].given = true;
    } else {
      let k = Math.round(cells.length * GIVEN[di]);
      if (this.style === 'fillin') {
        // classic fill-in starter: one word is printed in the grid
        const starter = rng.pick(entries.filter(e => e.length >= 4)) ?? entries[0];
        for (const [r, c] of starter.cells) this.grid[r][c].given = true;
        this.starter = starter.id;
      }
      for (const [r, c] of rng.shuffle([...cells])) { if (k-- <= 0) break; this.grid[r][c].given = true; }
    }
    this.player = this.grid.map(row => row.map(g => (g && g.given ? g.answer : null)));
    // fill-in word list grouped by length: {length: [words alphabetical]}
    this.wordList = {};
    for (const e of entries) (this.wordList[e.length] ??= []).push(e.word);
    for (const k in this.wordList) this.wordList[k].sort();
  }

  get size() { return Math.max(this.rows, this.cols); }

  entryAt(r, c, dir) { return this.entries.find(e => e.dir === dir && e.cells.some(([rr, cc]) => rr === r && cc === c)) ?? null; }

  /** Enter (or clear with null/'') a letter. In a codeword it fills every cell with the same number.
   *  -> {ok, cells:[[r,c]], error?: 'bounds'|'block'|'given'|'invalid'} */
  set(r, c, letter) {
    if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return { ok: false, error: 'bounds' };
    const g = this.grid[r][c];
    if (!g) return { ok: false, error: 'block' };
    if (g.given) return { ok: false, error: 'given' };
    letter = letter ? String(letter).toUpperCase() : null;
    if (letter && (letter.length !== 1 || !this.dict.alphabet.includes(letter))) return { ok: false, error: 'invalid' };
    const cells = [];
    if (this.style === 'codeword') {
      this.grid.forEach((row, rr) => row.forEach((x, cc) => { if (x && x.code === g.code && !x.given) { this.player[rr][cc] = letter; cells.push([rr, cc]); } }));
    } else { this.player[r][c] = letter; cells.push([r, c]); }
    return { ok: true, cells };
  }

  /** Codeword: the player's current letter for number n (or null). */
  codeLetter(n) {
    for (let r = 0; r < this.rows; r++) for (let c = 0; c < this.cols; c++) {
      const g = this.grid[r][c];
      if (g && g.code === n) return this.player[r][c];
    }
    return null;
  }

  /** Cells whose entered letter is wrong: [[r,c]] */
  check() {
    const bad = [];
    this.grid.forEach((row, r) => row.forEach((g, c) => { if (g && this.player[r][c] && this.player[r][c] !== g.answer) bad.push([r, c]); }));
    return bad;
  }

  isSolved() { return this.grid.every((row, r) => row.every((g, c) => !g || this.player[r][c] === g.answer)); }

  /** Entries completely and correctly filled. */
  solvedEntries() { return this.entries.filter(e => e.cells.every(([r, c]) => this.player[r][c] === e.word[e.cells.findIndex(x => x[0] === r && x[1] === c)])); }

  /** Hint: reveals the cell (in a codeword: every cell of that number). -> letter | null */
  reveal(r, c) {
    const g = this.grid[r]?.[c];
    if (!g) return null;
    this.hintsUsed++;
    if (this.style === 'codeword') {
      this.grid.forEach((row, rr) => row.forEach((x, cc) => { if (x && x.code === g.code) { x.given = true; this.player[rr][cc] = x.answer; } }));
    } else { g.given = true; this.player[r][c] = g.answer; }
    return g.answer;
  }

  /** Points: 10 per letter cell, minus 15 per hint (min 0). */
  score() {
    let n = 0;
    this.grid.forEach(row => row.forEach(g => { if (g) n++; }));
    return Math.max(0, n * 10 - this.hintsUsed * 15);
  }

  /** Seconds at which an AI opponent solving the same puzzle completes each entry: [{id, t}] sorted by t. */
  aiProgressTimes(difficulty = 'normal', rng) {
    rng = rng ?? this.rng.fork('ai');
    const di = diffIndex(difficulty);
    const slow = AI_SLOWNESS[di];
    const base = { mini: 10, fillin: 12, codeword: 16 }[this.style] ?? 12;
    // a fill-in solver starts with unique lengths; long anagrams are slower; crossings help later
    const lenCount = {};
    for (const e of this.entries) lenCount[e.length] = (lenCount[e.length] ?? 0) + 1;
    const order = this.entries.map(e => {
      let effort = this.style === 'fillin' ? Math.min(4, lenCount[e.length]) : this.style === 'mini' ? e.length / 4 : 1;
      if (this.dict.rank(e.word) > 3000) effort *= 1.3;
      return { id: e.id, k: effort * (0.5 + rng.next()) };
    }).sort((a, b) => a.k - b.k);
    let t = 3 * slow;
    const out = [];
    order.forEach((o, i) => {
      // later entries get easier (more crossing letters known)
      t += delay(rng, base * slow * (1.3 - 0.6 * i / order.length));
      out.push({ id: o.id, t: Math.round(t * 10) / 10 });
    });
    return out;
  }

  toJSON() { return { rules: this.rules.id, difficulty: this.difficulty, layout: this.grid.map(row => row.map(g => (g ? g.answer : ''))), player: this.player }; }
  static fromJSON(o, dict, rng) {
    const cw = new Crossword({ dict, rules: o.rules, rng, difficulty: o.difficulty, layout: o.layout });
    if (o.player) cw.player = o.player;
    return cw;
  }
}
