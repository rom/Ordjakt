// Boggle: find words by chaining adjacent dice (8 directions, each die at
// most once per word) before the time runs out.
//
//   const b = new Boggle({ dict, rules: 'classic', rng });
//   b.grid[r][c]      -> 'A' | 'QU' ...
//   b.submit([[0,0],[0,1],[1,1]]) or b.submit('CAT') -> {ok, word, score, path, error?}
//   b.solve()         -> [{word, path, score}] all words in the grid
//   b.aiWords('hard', rng) -> [{word, path, score, t}] (t = seconds)

import { Rng } from '../core/rng.js';
import { VOWELS } from '../core/alphabet.js';
import { isBlocked, diffIndex, makeRules, resolveRules, ensureRng, letterWeightEntries, pickWeighted, AI_SLOWNESS } from './lib/common.js';

export const RULESETS = makeRules('boggle', [
  ['classic', { size: 4, timeLimit: 180, minLen: 3, minWords: 40 }],
  ['quick', { size: 4, timeLimit: 90, minLen: 3, minWords: 40 }],
  ['big', { size: 5, timeLimit: 180, minLen: 4, minWords: 60 }],
  ['super', { size: 6, timeLimit: 240, minLen: 4, minWords: 100 }],
]);

/** Points per word by number of letters (QU counts as two). */
export function scoreWord(word, minLen = 3) {
  const n = word.length;
  if (n < minLen) return 0;
  if (n <= 4) return 1;
  if (n === 5) return 2;
  if (n === 6) return 3;
  if (n === 7) return 5;
  return 11;
}

const QU_LANGS = { en: true, it: true, de: true };
const diceCache = new Map();

/** The language's dice set: `count` dice of 6 faces (deterministic per language and count). */
export function makeDice(lang, count) {
  const key = lang + ':' + count;
  if (diceCache.has(key)) return diceCache.get(key);
  const rng = new Rng('boggle-dice:' + key);
  const vow = letterWeightEntries(lang, 'vowel').filter(([, w]) => w >= 1);
  const con = letterWeightEntries(lang, 'consonant').filter(([c, w]) => w >= 1 && c !== 'Q');
  const dice = [];
  // vowel faces per die follow the language's vowel share (it ~43 %, en ~38 %)
  const share = vow.reduce((s, [, w]) => s + w, 0) / (vow.reduce((s, [, w]) => s + w, 0) + con.reduce((s, [, w]) => s + w, 0));
  const jitter = [0.1, 0.6, 0.35, 0.85, 0.5, 0.2, 0.75, 0.45];
  for (let d = 0; d < count; d++) {
    const nv = Math.max(1, Math.min(4, Math.floor(share * 6 + jitter[d % jitter.length] - 0.1)));
    const faces = [];
    const add = (entries) => {
      for (let tries = 0; tries < 20; tries++) {
        const ch = pickWeighted(rng, entries);
        if (faces.filter(f => f === ch).length < 2) { faces.push(ch); return; }
      }
      faces.push(pickWeighted(rng, entries));
    };
    for (let i = 0; i < nv; i++) add(vow);
    while (faces.length < 6) add(con);
    dice.push(rng.shuffle(faces));
  }
  if (QU_LANGS[lang]) {
    // one die carries a "QU" face (replacing its rarest consonant face)
    const d = dice[rng.int(dice.length)];
    const ws = Object.fromEntries(letterWeightEntries(lang));
    let k = 0;
    d.forEach((f, i) => { if ((ws[f] ?? 99) < (ws[d[k]] ?? 99)) k = i; });
    d[k] = 'QU';
  }
  diceCache.set(key, dice);
  return dice;
}

const DIRS = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];

export class Boggle {
  constructor({ dict, rules = 'classic', rng, grid, difficulty = 'normal' } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = resolveRules(RULESETS, rules, 'classic');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.size = this.rules.size;
    this.rows = this.cols = this.size;
    this.minLen = this.rules.minLen;
    this.timeLimit = this.rules.timeLimit;
    this.found = [];          // [{word, path, score}]
    this.score = 0;
    this.over = false;
    this._solution = null;
    if (grid) {
      this.grid = grid.map(row => (typeof row === 'string' ? [...row.replace(/QU/g, 'Q')].map(ch => ch === 'Q' ? 'QU' : ch) : [...row]));
      this.rows = this.grid.length; this.cols = this.grid[0].length; this.size = this.rows;
    } else this.#roll();
  }

  #roll() {
    const dice = makeDice(this.lang, this.size * this.size);
    let best = null, bestN = -1;
    for (let attempt = 0; attempt < 40; attempt++) {
      const order = this.rng.shuffle([...dice.keys()]);
      const grid = [];
      for (let r = 0; r < this.size; r++) {
        grid.push([]);
        for (let c = 0; c < this.size; c++) grid[r].push(this.rng.pick(dice[order[r * this.size + c]]));
      }
      this.grid = grid;
      this._solution = null;
      const cells = grid.flat();
      const vowels = cells.filter(f => VOWELS[this.lang].includes(f[0])).length / cells.length;
      const n = this.solve().length * (vowels < 0.28 || vowels > 0.6 ? 0.5 : 1);
      if (n > bestN) { best = grid; bestN = n; }
      if (n >= this.rules.minWords) break;
    }
    this.grid = best;
    this._solution = null;
  }

  /** All words in the grid, longest first: [{word, path:[[r,c]], score}] */
  solve() {
    if (this._solution) return this._solution;
    const { dict, grid, rows, cols, minLen } = this;
    const out = new Map();
    const used = new Uint8Array(rows * cols);
    const path = [];
    const walk = (r, c, node, word) => {
      for (const ch of grid[r][c]) { node = dict.child(node, ch); if (node < 0) return; }
      word += grid[r][c];
      used[r * cols + c] = 1; path.push([r, c]);
      if (word.length >= minLen && dict.isWord(node) && !out.has(word)) out.set(word, path.map(p => [...p]));
      for (const [dr, dc] of DIRS) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && !used[rr * cols + cc]) walk(rr, cc, node, word);
      }
      used[r * cols + c] = 0; path.pop();
    };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) walk(r, c, dict.root, '');
    this._solution = [...out].map(([word, p]) => ({ word, path: p, score: scoreWord(word, minLen) }))
      .sort((a, b) => b.word.length - a.word.length || dict.rank(a.word) - dict.rank(b.word));
    return this._solution;
  }

  /** Total points available in the grid. */
  maxScore() { return this.solve().reduce((s, w) => s + w.score, 0); }

  /** Finds a path that spells `word` (typed entry), or null. */
  findPath(word) {
    word = String(word).toUpperCase();
    const { grid, rows, cols } = this;
    const used = new Uint8Array(rows * cols);
    const path = [];
    const go = (r, c, i) => {
      const f = grid[r][c];
      if (!word.startsWith(f, i)) return false;
      used[r * cols + c] = 1; path.push([r, c]);
      if (i + f.length === word.length) return true;
      for (const [dr, dc] of DIRS) {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && rr < rows && cc >= 0 && cc < cols && !used[rr * cols + cc] && go(rr, cc, i + f.length)) return true;
      }
      used[r * cols + c] = 0; path.pop();
      return false;
    };
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) if (go(r, c, 0)) return path;
    return null;
  }

  /** Validates a path (or a typed word) without submitting.
   *  -> {ok, word, path, score, error?: 'over'|'empty'|'bounds'|'adjacent'|'reuse'|'short'|'notWord'|'duplicate'|'noPath'} */
  check(pathOrWord) {
    let path = pathOrWord;
    if (typeof pathOrWord === 'string') {
      const w = pathOrWord.trim().toUpperCase();
      path = this.findPath(w);
      if (!path) return { ok: false, word: w, error: w ? 'noPath' : 'empty' };
    }
    if (!path || !path.length) return { ok: false, word: '', error: 'empty' };
    const seen = new Set();
    let word = '';
    for (let i = 0; i < path.length; i++) {
      const [r, c] = path[i];
      if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return { ok: false, word, error: 'bounds' };
      if (seen.has(r * this.cols + c)) return { ok: false, word, error: 'reuse' };
      if (i && (Math.max(Math.abs(r - path[i - 1][0]), Math.abs(c - path[i - 1][1])) !== 1)) return { ok: false, word, error: 'adjacent' };
      seen.add(r * this.cols + c);
      word += this.grid[r][c];
    }
    const res = { word, path: path.map(p => [p[0], p[1]]) };
    if (this.over) return { ok: false, ...res, error: 'over' };
    if (word.length < this.minLen) return { ok: false, ...res, error: 'short' };
    if (!this.dict.has(word)) return { ok: false, ...res, error: 'notWord' };
    if (this.found.some(f => f.word === word)) return { ok: false, ...res, error: 'duplicate' };
    return { ok: true, ...res, score: scoreWord(word, this.minLen) };
  }

  /** Validates and records a word. Same result as check(). */
  submit(pathOrWord) {
    const res = this.check(pathOrWord);
    if (res.ok) { this.found.push({ word: res.word, path: res.path, score: res.score }); this.score += res.score; }
    return res;
  }

  end() { this.over = true; }

  /**
   * Words an AI opponent finds in the same grid, with the second at which
   * each is found (within timeLimit): [{word, path, score, t}] sorted by t.
   */
  aiWords(difficulty = 'normal', rng) {
    rng = rng ?? this.rng.fork('ai');
    const di = diffIndex(difficulty);
    const rankMax = [2500, 6000, 12000, 25000, 60000, Infinity][di];
    const base = [0.2, 0.28, 0.38, 0.5, 0.64, 0.82][di];
    const lenK = [0.55, 0.68, 0.8, 0.92, 1.0, 1.08][di];
    const gap = [6, 4, 2.8, 2, 1.4, 0.9][di] * (this.size === 4 ? 1 : 0.85);
    const picks = [];
    for (const w of this.solve()) {
      const rank = this.dict.rank(w.word);
      if (rank > rankMax || isBlocked(this.lang, w.word)) continue;
      const commonness = rank < 2000 ? 1 : rank < 8000 ? 0.8 : rank < 25000 ? 0.6 : 0.4;
      const p = Math.min(0.97, base * commonness * Math.pow(lenK, w.word.length - this.minLen));
      if (rng.chance(p)) picks.push({ ...w, t: 0 });
    }
    rng.shuffle(picks);
    // short words tend to be found first
    picks.sort((a, b) => (a.word.length + rng.next() * 3) - (b.word.length + rng.next() * 3));
    const slow = AI_SLOWNESS[di];
    let t = 2 + rng.next() * 4 * slow;
    const out = [];
    const limit = this.timeLimit - 1;
    const n = picks.length || 1;
    for (const p of picks) {
      const step = Math.max(gap, (limit - 6) / n) * (0.5 + rng.next());
      if (t > limit) break;
      out.push({ ...p, t: Math.round(t * 10) / 10 });
      t += step * (p.word.length >= 6 ? 1.4 : 1);
    }
    return out;
  }

  toJSON() { return { rules: this.rules.id, grid: this.grid, found: this.found.map(f => f.word), over: this.over }; }
  static fromJSON(o, dict, rng) {
    const b = new Boggle({ dict, rules: o.rules, rng, grid: o.grid });
    for (const w of o.found) b.submit(w);
    b.over = o.over;
    return b;
  }
}

/** Duel scoring: words found by both cancel out (classic rule) unless cancel=false.
 *  -> {a, b, common: [word], onlyA: [word], onlyB: [word]} */
export function duelScore(aWords, bWords, { cancel = true, minLen = 3 } = {}) {
  const A = new Set(aWords.map(w => (typeof w === 'string' ? w : w.word)));
  const B = new Set(bWords.map(w => (typeof w === 'string' ? w : w.word)));
  const common = [...A].filter(w => B.has(w));
  const onlyA = [...A].filter(w => !B.has(w)), onlyB = [...B].filter(w => !A.has(w));
  const sum = ws => ws.reduce((s, w) => s + scoreWord(w, minLen), 0);
  const c = cancel ? 0 : sum(common);
  return { a: sum(onlyA) + c, b: sum(onlyB) + c, common, onlyA, onlyB };
}
