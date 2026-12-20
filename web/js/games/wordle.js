// Wordle: guess the hidden word; each guess is marked letter by letter
// (correct = right place, present = elsewhere in the word, absent).
// Variants: 4-7 letters, hard mode (revealed hints must be reused) and
// double (two hidden words solved with the same guesses).
//
//   const w = new Wordle({ dict, rules: 'classic', rng, difficulty: 'normal' });
//   w.guess('CRANE') -> { ok, marks: ['absent','present',...], boardMarks, solved, state }
//   const ai = w.aiSolver('hard', rng); w.solveWithAI(ai) -> { guesses, solved, count, time }

import { Rng } from '../core/rng.js';
import { diffIndex, makeRules, resolveRules, ensureRng, answerWords, ANSWER_RANK, AI_SLOWNESS, delay, pickBiased } from './lib/common.js';

export const RULESETS = makeRules('wordle', [
  ['classic', { length: 5, maxGuesses: 6, boards: 1, hard: false }],
  ['four', { length: 4, maxGuesses: 6, boards: 1, hard: false }],
  ['six', { length: 6, maxGuesses: 6, boards: 1, hard: false }],
  ['seven', { length: 7, maxGuesses: 7, boards: 1, hard: false }],
  ['hard', { length: 5, maxGuesses: 6, boards: 1, hard: true }],
  ['double', { length: 5, maxGuesses: 7, boards: 2, hard: false }],
]);

export const MARKS = ['absent', 'present', 'correct'];
const MARK_RANK = { absent: 1, present: 2, correct: 3 };

/** Marks a guess against an answer (correct duplicate-letter handling). */
export function markGuess(guess, answer) {
  const n = answer.length, out = new Array(n).fill('absent');
  const left = new Map();
  for (let i = 0; i < n; i++) {
    if (guess[i] === answer[i]) out[i] = 'correct';
    else left.set(answer[i], (left.get(answer[i]) ?? 0) + 1);
  }
  for (let i = 0; i < n; i++) {
    if (out[i] === 'correct') continue;
    const k = left.get(guess[i]);
    if (k) { out[i] = 'present'; left.set(guess[i], k - 1); }
  }
  return out;
}

/** Same as markGuess but as a base-3 integer (0 absent, 1 present, 2 correct). */
export function markCode(guess, answer) {
  const n = answer.length;
  const m = markCode.m ??= new Int8Array(16);
  const used = markCode.u ??= new Int8Array(16);
  for (let i = 0; i < n; i++) { used[i] = 0; m[i] = 0; if (guess.charCodeAt(i) === answer.charCodeAt(i)) { m[i] = 2; used[i] = 1; } }
  for (let i = 0; i < n; i++) {
    if (m[i] === 2) continue;
    const g = guess.charCodeAt(i);
    for (let j = 0; j < n; j++) if (!used[j] && answer.charCodeAt(j) === g) { used[j] = 1; m[i] = 1; break; }
  }
  let code = 0;
  for (let i = 0; i < n; i++) code = code * 3 + m[i];
  return code;
}

export function marksToCode(marks) { let c = 0; for (const m of marks) c = c * 3 + MARKS.indexOf(m); return c; }

/** Hard-mode rule: returns null or {type:'position', letter, index} | {type:'missing', letter}. */
export function hardModeViolation(word, history) {
  for (const h of history) {
    const marks = h.marks;
    if (!marks) continue;
    for (let i = 0; i < marks.length; i++) {
      if (marks[i] === 'correct' && word[i] !== h.word[i]) return { type: 'position', letter: h.word[i], index: i };
    }
    const need = new Map();
    for (let i = 0; i < marks.length; i++) if (marks[i] !== 'absent') need.set(h.word[i], (need.get(h.word[i]) ?? 0) + 1);
    for (const [ch, k] of need) {
      let have = 0;
      for (const c of word) if (c === ch) have++;
      if (have < k) return { type: 'missing', letter: ch };
    }
  }
  return null;
}

export class Wordle {
  /**
   * @param {object} o
   * @param o.dict Dict
   * @param o.rules ruleset id or object
   * @param o.rng Rng
   * @param o.difficulty affects how common the answer is
   * @param o.answer / o.answers fixed answer(s) (tests, replays)
   */
  constructor({ dict, rules = 'classic', rng, difficulty = 'normal', answer, answers } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = resolveRules(RULESETS, rules, 'classic');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.length = this.rules.length;
    this.maxGuesses = this.rules.maxGuesses;
    this.boards = this.rules.boards;
    this.hard = !!this.rules.hard;
    if (answers) this.answers = answers.map(a => a.toUpperCase());
    else if (answer) this.answers = [answer.toUpperCase()];
    else {
      const pool = answerWords(dict, this.length, this.length, ANSWER_RANK[diffIndex(difficulty)], 80);
      this.answers = [];
      while (this.answers.length < this.boards) {
        const w = this.rng.pick(pool);
        if (!this.answers.includes(w)) this.answers.push(w);
      }
    }
    if (this.answers.length !== this.boards) this.boards = this.answers.length;
    this.length = this.answers[0].length;
    this.answer = this.answers[0];
    this.guesses = [];                 // [{word, marks, boardMarks: [marks|null]}]
    this.solved = this.answers.map(() => false);
    this.state = 'playing';
    this.keyboard = {};                // letter -> 'correct'|'present'|'absent' (best over boards)
    this.keyboards = this.answers.map(() => ({}));
  }

  get remaining() { return this.maxGuesses - this.guesses.length; }

  /** Checks a word without playing it: {ok, word, error?: 'over'|'length'|'notWord'|'hardMode', hint?} */
  validate(word) {
    word = String(word ?? '').trim().toUpperCase();
    if (this.state !== 'playing') return { ok: false, word, error: 'over' };
    if ([...word].length !== this.length) return { ok: false, word, error: 'length' };
    if (!this.dict.has(word)) return { ok: false, word, error: 'notWord' };
    if (this.hard) {
      const hint = hardModeViolation(word, this.guesses);
      if (hint) return { ok: false, word, error: 'hardMode', hint };
    }
    return { ok: true, word };
  }

  /** Plays a guess. -> {ok, error?, hint?, word, marks, boardMarks, solved, state} */
  guess(word) {
    const v = this.validate(word);
    if (!v.ok) return v;
    word = v.word;
    const boardMarks = this.answers.map((a, b) => this.solved[b] ? null : markGuess(word, a));
    const marks = boardMarks.find(m => m) ?? boardMarks[0];
    boardMarks.forEach((m, b) => {
      if (!m) return;
      if (m.every(x => x === 'correct')) this.solved[b] = true;
      for (let i = 0; i < m.length; i++) {
        const ch = word[i];
        for (const kb of [this.keyboard, this.keyboards[b]]) {
          if ((MARK_RANK[m[i]]) > (MARK_RANK[kb[ch]] ?? 0)) kb[ch] = m[i];
        }
      }
    });
    this.guesses.push({ word, marks: boardMarks[0] ?? marks, boardMarks });
    if (this.solved.every(Boolean)) this.state = 'won';
    else if (this.guesses.length >= this.maxGuesses) this.state = 'lost';
    return { ok: true, word, marks: boardMarks[0] ?? marks, boardMarks, solved: [...this.solved], state: this.state };
  }

  /** Points for a finished game (0 if lost): more for fewer guesses. */
  score() {
    if (this.state !== 'won') return 0;
    return (this.maxGuesses - this.guesses.length + 1) * 10 * this.boards;
  }

  /** AI solver configured for this puzzle's rules. */
  aiSolver(difficulty, rng) {
    return aiSolver(this.dict, difficulty, rng ?? this.rng.fork('ai'), { length: this.length, boards: this.boards, hard: this.hard });
  }

  /**
   * Lets an AI play the same puzzle (independently of the player's guesses).
   * @param solver aiSolver() object or a difficulty id
   * -> {guesses: [{word, marks, boardMarks, t}], solved: bool, count, time}
   *    t = seconds (cumulative) when the AI submits that guess.
   */
  solveWithAI(solver, rng) {
    rng ??= this.rng.fork('ai-time');
    if (typeof solver === 'string' || typeof solver === 'number') solver = this.aiSolver(solver, rng.fork('solver'));
    const solved = this.answers.map(() => false);
    const history = [];
    const slow = AI_SLOWNESS[diffIndex(solver.difficulty)];
    let t = 0;
    for (let g = 0; g < this.maxGuesses && !solved.every(Boolean); g++) {
      const word = solver.next(history);
      const boardMarks = this.answers.map((a, b) => solved[b] ? null : markGuess(word, a));
      boardMarks.forEach((m, b) => { if (m && m.every(x => x === 'correct')) solved[b] = true; });
      t += delay(rng, (g === 0 ? 5 : 11) * slow * (this.length / 5));
      history.push({ word, marks: boardMarks[0] ?? boardMarks.find(Boolean), boardMarks, t: Math.round(t * 10) / 10 });
    }
    return { guesses: history, solved: solved.every(Boolean), count: history.length, time: history.length ? history[history.length - 1].t : 0 };
  }

  toJSON() {
    return { rules: this.rules.id, answers: this.answers, guesses: this.guesses.map(g => g.word), difficulty: this.difficulty };
  }
  static fromJSON(o, dict, rng) {
    const w = new Wordle({ dict, rules: o.rules, rng, answers: o.answers, difficulty: o.difficulty });
    for (const g of o.guesses) w.guess(g);
    return w;
  }
}

// ---------------------------------------------------------------- AI ----

const AI = [
  // vocab: rank limit of words the AI knows; blunder: chance of a sloppy guess;
  // mode: how it picks among consistent words; sample sizes for entropy.
  { vocab: 2000, blunder: 0.65, mode: 'random' },
  { vocab: 4000, blunder: 0.4, mode: 'random' },
  { vocab: 8000, blunder: 0.15, mode: 'common' },
  { vocab: 15000, blunder: 0, mode: 'entropy', extra: 0, cand: 300 },
  { vocab: 25000, blunder: 0, mode: 'entropy', extra: 120, cand: 600 },
  { vocab: 40000, blunder: 0, mode: 'entropy', extra: 400, cand: 1200 },
];

const allWordsCache = new WeakMap();
function allWords(dict, len) {
  let m = allWordsCache.get(dict);
  if (!m) allWordsCache.set(dict, m = new Map());
  if (!m.has(len)) m.set(len, dict.words.filter(w => w.length === len));
  return m.get(len);
}
const openerCache = new WeakMap();

function entropyOf(guess, cands, counts) {
  counts.fill(0);
  for (const c of cands) counts[markCode(guess, c)]++;
  let h = 0;
  const n = cands.length;
  for (let i = 0; i < counts.length; i++) { const k = counts[i]; if (k) h -= (k / n) * Math.log2(k / n); }
  return h;
}

function sample(rng, arr, k) {
  if (arr.length <= k) return arr;
  const out = [], step = arr.length / k;
  const off = rng.next() * step;
  for (let i = 0; i < k; i++) out.push(arr[Math.floor(off + i * step)]);
  return out;
}

/**
 * AI that plays Wordle. history: [{word, marks?, boardMarks?}] (marks per board,
 * null for a board already solved). -> {difficulty, next(history) -> word, candidates(history)}
 */
export function aiSolver(dict, difficulty = 'normal', rng, { length = 5, boards = 1, hard = false } = {}) {
  rng = ensureRng(rng);
  const di = diffIndex(difficulty);
  const P = AI[di];
  const vocab = dict.common(length, P.vocab);
  const counts = new Int32Array(Math.pow(3, length));

  function boardHistory(history, b) {
    return history.map(h => ({ word: h.word, marks: h.boardMarks ? h.boardMarks[b] : (b === 0 ? h.marks : null) }));
  }
  function filter(list, bh) {
    const cs = bh.filter(h => h.marks).map(h => [h.word, marksToCode(h.marks)]);
    return list.filter(w => cs.every(([g, c]) => markCode(g, w) === c));
  }
  function candidates(history) {
    const out = [];
    for (let b = 0; b < boards; b++) {
      const bh = boardHistory(history, b);
      if (bh.some(h => h.marks && h.marks.every(m => m === 'correct'))) { out.push(null); continue; }
      let c = filter(vocab, bh);
      if (!c.length) c = filter(allWords(dict, length), bh);
      out.push(c);
    }
    return out;
  }
  const used = h => new Set(h.map(x => x.word));

  function next(history) {
    const seen = used(history);
    const cands = candidates(history).filter(Boolean);
    const all = [].concat(...cands).filter(w => !seen.has(w));
    // a board down to one word: take it
    for (const c of cands) if (c.length === 1 && !seen.has(c[0]) && (di >= 2 || rng.chance(0.6))) return c[0];
    if (P.blunder && rng.chance(P.blunder)) {
      // sloppy guess: only respects the green letters (or a random known word on the first turn)
      const greens = [];
      for (const h of history) (h.marks ?? h.boardMarks?.find(Boolean) ?? []).forEach((m, i) => { if (m === 'correct') greens[i] = h.word[i]; });
      const ok = vocab.filter(w => !seen.has(w) && greens.every((g, i) => !g || w[i] === g) &&
        (!hard || !hardModeViolation(w, history.map(h => ({ word: h.word, marks: h.marks ?? h.boardMarks?.[0] })))));
      if (ok.length) return pickBiased(rng, ok, 0.5);
    }
    if (!all.length) return rng.pick(vocab.filter(w => !seen.has(w)));
    if (P.mode === 'random') return rng.pick(all);
    if (P.mode === 'common') return pickBiased(rng, all.sort((a, b) => dict.rank(a) - dict.rank(b)), 2);
    // entropy: candidates (and for strong solvers some probe words from the vocabulary)
    const live = cands.filter(c => c.length > 0);
    if (live.length === 1 && live[0].length <= 2) return live[0].find(w => !seen.has(w)) ?? all[0];
    if (!history.length) {
      let m = openerCache.get(dict);
      if (!m) openerCache.set(dict, m = new Map());
      const key = length + ':' + di;
      if (!m.has(key)) m.set(key, bestByEntropy([live[0]], vocab, seen, new Set(live[0]), new Rng('opener'), 0.45));
      return m.get(key);
    }
    return bestByEntropy(live, vocab, seen, new Set(all));
  }

  function bestByEntropy(live, probeList, seen, candSet, r = rng, scale = 1) {
    const guesses = new Set(sample(r, [...candSet], Math.ceil(P.cand * scale)));
    if (!hard && P.extra) for (const w of sample(r, probeList, Math.ceil(P.extra * scale))) if (!seen.has(w)) guesses.add(w);
    const evalSets = live.map(c => sample(r, c, Math.ceil((live.length > 1 ? P.cand / 2 : P.cand * 2) * scale)));
    let best = null, bestScore = -Infinity;
    for (const g of guesses) {
      if (seen.has(g)) continue;
      let s = 0;
      for (const c of evalSets) s += entropyOf(g, c, counts);
      if (candSet.has(g)) s += 0.12 + 1 / (1 + live.reduce((n, c) => n + c.length, 0));
      if (s > bestScore) { bestScore = s; best = g; }
    }
    return best ?? [...candSet][0];
  }

  return { difficulty: typeof difficulty === 'string' ? difficulty : ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'][di], next, candidates };
}
