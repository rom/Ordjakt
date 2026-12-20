// Word search (ordsök / ordflätor): find the listed words hidden in a
// letter grid along straight lines.
//
//   const ws = new WordSearch({ dict, rules: 'normal', rng, difficulty: 'normal' });
//   ws.grid[r][c] -> 'A';  ws.words -> [{word, r, c, dr, dc, cells, found}]
//   ws.select(r1, c1, r2, c2) -> {ok, word, index, cells, error?: 'notLine'|'notWord'|'already'|'over'}
//   ws.aiFindTimes('hard', rng) -> [{index, word, t}]

import { diffIndex, makeRules, resolveRules, ensureRng, answerWords, weightedLetter, ANSWER_RANK, AI_SLOWNESS, delay } from './lib/common.js';

const E = [0, 1], S = [1, 0], SE = [1, 1], NE = [-1, 1];
const ALL8 = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

export const RULESETS = makeRules('wordsearch', [
  ['easy', { size: 10, dirs: [E, S], count: 8, minLen: 4, maxLen: 8, decoys: 0 }],
  ['normal', { size: 12, dirs: [E, S, SE, NE], count: 10, minLen: 4, maxLen: 10, decoys: 0 }],
  ['hard', { size: 15, dirs: ALL8, count: 14, minLen: 4, maxLen: 12, decoys: 0 }],
  ['insane', { size: 18, dirs: ALL8, count: 18, minLen: 5, maxLen: 14, decoys: 14 }],
]);

export class WordSearch {
  constructor({ dict, rules = 'normal', rng, difficulty = 'normal', words } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = resolveRules(RULESETS, rules, 'normal');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.size = this.rows = this.cols = this.rules.size;
    this.timeLimit = this.rules.timeLimit ?? 0;
    this.#generate(words);
    this.over = false;
  }

  get foundCount() { return this.words.filter(w => w.found).length; }
  get done() { return this.words.every(w => w.found); }

  #generate(fixed) {
    const { size, dirs, count, minLen, maxLen } = this.rules;
    const maxL = Math.min(maxLen, size);
    let pool = fixed ? fixed.map(w => w.toUpperCase())
      : this.rng.shuffle([...answerWords(this.dict, minLen, maxL, ANSWER_RANK[diffIndex(this.difficulty)], count * 20)]);
    let best = null;
    for (let attempt = 0; attempt < 6; attempt++) {
      const grid = Array.from({ length: size }, () => new Array(size).fill(null));
      const placed = [];
      const chosen = fixed ? pool : this.#choose(pool, count, attempt);
      // longest first: they are hardest to fit
      for (const word of [...chosen].sort((a, b) => b.length - a.length)) {
        const p = this.#place(grid, word, dirs);
        if (p) placed.push(p);
      }
      if (!best || placed.length > best.placed.length) best = { grid, placed };
      if (placed.length >= Math.min(count, chosen.length)) break;
    }
    const { grid, placed } = best;
    if (this.rules.decoys) this.#decoys(grid, placed, this.rules.decoys, dirs);
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!grid[r][c]) grid[r][c] = weightedLetter(this.lang, this.rng);
    // keep the list in a friendly order (alphabetical, as printed puzzles do)
    placed.sort((a, b) => a.word.localeCompare(b.word));
    this.grid = grid;
    this.words = placed.map(p => ({ ...p, found: false }));
  }

  #choose(pool, count, attempt) {
    // varied lengths, none contained in another (a word inside a longer one is ambiguous)
    const out = [];
    const start = (attempt * 37) % Math.max(1, pool.length);
    for (let i = 0; i < pool.length && out.length < count; i++) {
      const w = pool[(start + i) % pool.length];
      if (out.some(o => o.includes(w) || w.includes(o) || [...o].reverse().join('') === w)) continue;
      out.push(w);
    }
    return out;
  }

  #place(grid, word, dirs) {
    const n = this.size, L = word.length;
    const options = [];
    let maxOverlap = 0;
    for (const [dr, dc] of dirs) {
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const er = r + dr * (L - 1), ec = c + dc * (L - 1);
        if (er < 0 || er >= n || ec < 0 || ec >= n) continue;
        let overlap = 0, ok = true;
        for (let i = 0; i < L; i++) {
          const g = grid[r + dr * i][c + dc * i];
          if (g === null) continue;
          if (g !== word[i]) { ok = false; break; }
          overlap++;
        }
        if (!ok || overlap === L) continue;
        options.push([r, c, dr, dc, overlap]);
        if (overlap > maxOverlap) maxOverlap = overlap;
      }
    }
    if (!options.length) return null;
    // prefer crossing an earlier word, but not always (or everything clumps)
    const pool = maxOverlap > 0 && this.rng.chance(0.65) ? options.filter(o => o[4] === maxOverlap) : options;
    const [r, c, dr, dc] = this.rng.pick(pool);
    const cells = [];
    for (let i = 0; i < L; i++) { grid[r + dr * i][c + dc * i] = word[i]; cells.push([r + dr * i, c + dc * i]); }
    return { word, r, c, dr, dc, cells };
  }

  #decoys(grid, placed, k, dirs) {
    // near misses: a listed word with its last letter changed, in an empty line
    for (let i = 0; i < k * 4 && k > 0; i++) {
      const src = this.rng.pick(placed).word;
      const cut = src.length - 1;
      let wrong;
      do wrong = weightedLetter(this.lang, this.rng); while (wrong === src[cut]);
      const frag = src.slice(0, cut) + wrong;
      const [dr, dc] = this.rng.pick(dirs);
      const r = this.rng.int(this.size), c = this.rng.int(this.size);
      const er = r + dr * (frag.length - 1), ec = c + dc * (frag.length - 1);
      if (er < 0 || er >= this.size || ec < 0 || ec >= this.size) continue;
      let ok = true;
      for (let j = 0; j < frag.length && ok; j++) if (grid[r + dr * j][c + dc * j] !== null) ok = false;
      if (!ok) continue;
      for (let j = 0; j < frag.length; j++) grid[r + dr * j][c + dc * j] = frag[j];
      k--;
    }
  }

  /** Letters along a straight line (row, column or 45° diagonal) or null. */
  lineCells(r1, c1, r2, c2) {
    const dr = Math.sign(r2 - r1), dc = Math.sign(c2 - c1);
    const len = Math.max(Math.abs(r2 - r1), Math.abs(c2 - c1)) + 1;
    if (!(r1 === r2 || c1 === c2 || Math.abs(r2 - r1) === Math.abs(c2 - c1))) return null;
    for (const v of [r1, c1, r2, c2]) if (v < 0 || v >= this.size) return null;
    const cells = [];
    for (let i = 0; i < len; i++) cells.push([r1 + dr * i, c1 + dc * i]);
    return cells;
  }

  /** Select a line from (r1,c1) to (r2,c2), either direction.
   *  -> {ok, word, index, cells, error?: 'notLine'|'notWord'|'already'|'over'} */
  select(r1, c1, r2, c2) {
    if (this.over) return { ok: false, error: 'over' };
    const cells = this.lineCells(r1, c1, r2, c2);
    if (!cells) return { ok: false, error: 'notLine' };
    const s = cells.map(([r, c]) => this.grid[r][c]).join('');
    const rev = [...s].reverse().join('');
    let index = this.words.findIndex(w => !w.found && (w.word === s || w.word === rev));
    if (index < 0) {
      const done = this.words.findIndex(w => w.found && (w.word === s || w.word === rev));
      return done >= 0 ? { ok: false, word: this.words[done].word, index: done, cells, error: 'already' } : { ok: false, word: s, cells, error: 'notWord' };
    }
    const w = this.words[index];
    w.found = true;
    w.foundCells = cells;
    return { ok: true, word: w.word, index, cells };
  }

  /** Points: 10 per found word + letters. */
  score() { return this.words.filter(w => w.found).reduce((s, w) => s + 10 + w.word.length, 0); }

  /**
   * When an AI opponent racing on the same grid finds each word:
   * [{index, word, t}] sorted by t (seconds). Weak opponents may miss some
   * (only words found before `limit`, default 600 s, are listed).
   */
  aiFindTimes(difficulty = 'normal', rng, limit = this.timeLimit || 600) {
    rng = rng ?? this.rng.fork('ai');
    const di = diffIndex(difficulty);
    const slow = AI_SLOWNESS[di];
    const out = [];
    const area = this.size * this.size;
    const cands = this.words.map((w, index) => {
      const diag = w.dr && w.dc ? 1.3 : 1;
      const back = (w.dc < 0 || (w.dc === 0 && w.dr < 0)) ? 1.5 : 1;
      const shortness = 1 + Math.max(0, 6 - w.word.length) * 0.12;
      return { index, word: w.word, effort: diag * back * shortness };
    });
    rng.shuffle(cands);
    cands.sort((a, b) => a.effort * (0.6 + rng.next()) - b.effort * (0.6 + rng.next()));
    let t = 0;
    for (const c of cands) {
      t += delay(rng, area * 0.09 * slow * c.effort) + 1.5 * slow;
      if (t > limit) break;
      out.push({ index: c.index, word: c.word, t: Math.round(t * 10) / 10 });
    }
    return out;
  }

  toJSON() { return { rules: this.rules.id, grid: this.grid, words: this.words }; }
}
