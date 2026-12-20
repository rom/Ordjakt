// Hangman: guess the hidden word letter by letter before the drawing is
// complete. The drawing has 10 stages; rule sets with fewer lives advance
// it faster (`stage`).
//
//   const h = new Hangman({ dict, rules: 'classic', rng, difficulty: 'normal' });
//   h.guess('E') -> {ok, hit, count, positions, state, error?: 'over'|'invalid'|'repeat'}
//   h.guessWord('HOUSE') -> {ok, correct, state, error?: 'over'|'length'}
//   h.masked -> ['H', null, null, 'S', null];  h.misses, h.lives, h.stage, h.state

import { diffIndex, makeRules, resolveRules, ensureRng, answerWords, ANSWER_RANK, AI_SLOWNESS, delay, pickWeighted, letterWeightEntries } from './lib/common.js';

export const RULESETS = makeRules('hangman', [
  ['classic', { lives: 10, minLen: 5, maxLen: 9, timeLimit: 0 }],
  ['hard', { lives: 6, minLen: 8, maxLen: 13, timeLimit: 0 }],
  ['timed', { lives: 10, minLen: 5, maxLen: 9, timeLimit: 90 }],
  ['short', { lives: 10, minLen: 4, maxLen: 6, timeLimit: 0 }],
]);

export const STAGES = 10;

export class Hangman {
  constructor({ dict, rules = 'classic', rng, difficulty = 'normal', word } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.alphabet = dict.alphabet;
    this.rules = resolveRules(RULESETS, rules, 'classic');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.maxLives = this.rules.lives;
    this.timeLimit = this.rules.timeLimit;
    if (!word) {
      const di = diffIndex(difficulty);
      const pool = answerWords(dict, this.rules.minLen, this.rules.maxLen, ANSWER_RANK[di], 100);
      word = this.rng.pick(pool);
    }
    this.word = word.toUpperCase();
    this.length = this.word.length;
    this.masked = [...this.word].map(() => null);
    this.guessed = new Set();          // letters guessed (hits and misses)
    this.wrong = [];                   // missed letters in order
    this.wrongWords = [];              // wrong whole-word guesses
    this.misses = 0;
    this.state = 'playing';
  }

  get lives() { return Math.max(0, this.maxLives - this.misses); }
  /** Drawing stage 0..10 (10 = complete). */
  get stage() { return Math.min(STAGES, Math.round(this.misses * STAGES / this.maxLives)); }

  /** -> {ok, letter, hit, count, positions, state, error?: 'over'|'invalid'|'repeat'} */
  guess(letter) {
    letter = String(letter ?? '').trim().toUpperCase();
    if (this.state !== 'playing') return { ok: false, letter, error: 'over' };
    if (letter.length !== 1 || !this.alphabet.includes(letter)) return { ok: false, letter, error: 'invalid' };
    if (this.guessed.has(letter)) return { ok: false, letter, error: 'repeat' };
    this.guessed.add(letter);
    const positions = [];
    for (let i = 0; i < this.length; i++) if (this.word[i] === letter) { this.masked[i] = letter; positions.push(i); }
    if (!positions.length) { this.misses++; this.wrong.push(letter); }
    this.#update();
    return { ok: true, letter, hit: positions.length > 0, count: positions.length, positions, state: this.state };
  }

  /** Guess the whole word; a wrong guess costs a life. -> {ok, word, correct, state, error?: 'over'|'length'} */
  guessWord(w) {
    w = String(w ?? '').trim().toUpperCase();
    if (this.state !== 'playing') return { ok: false, word: w, error: 'over' };
    if (w.length !== this.length) return { ok: false, word: w, error: 'length' };
    const correct = w === this.word;
    if (correct) this.masked = [...this.word];
    else { this.misses++; this.wrongWords.push(w); }
    this.#update();
    return { ok: true, word: w, correct, state: this.state };
  }

  /** Hint: reveals one hidden letter everywhere (costs a life unless free). -> letter | null */
  hint(free = false) {
    if (this.state !== 'playing') return null;
    const hidden = [...new Set([...this.word].filter((ch, i) => this.masked[i] === null))];
    if (!hidden.length) return null;
    const letter = this.rng.pick(hidden);
    this.guessed.add(letter);
    for (let i = 0; i < this.length; i++) if (this.word[i] === letter) this.masked[i] = letter;
    if (!free) this.misses++;
    this.#update();
    return letter;
  }

  /** Time ran out (timed rule set). */
  timeout() { if (this.state === 'playing') this.state = 'lost'; }

  #update() {
    if (this.masked.every(Boolean)) this.state = 'won';
    else if (this.misses >= this.maxLives) this.state = 'lost';
  }

  /** Points: 10 per letter of the word + 5 per remaining life (0 if lost). */
  score() { return this.state === 'won' ? this.length * 10 + this.lives * 5 : 0; }

  /** View for an AI guesser. */
  view() { return { masked: [...this.masked], guessed: new Set(this.guessed), wrongWords: [...this.wrongWords], length: this.length, lives: this.lives }; }

  aiGuesser(difficulty, rng) { return aiGuesser(this.dict, difficulty, rng ?? this.rng.fork('ai')); }

  /**
   * Lets an AI play the same word (independently of the player).
   * -> {moves: [{type:'letter'|'word', letter?, word?, hit|correct, t}], solved, misses, time}
   */
  solveWithAI(guesser, rng) {
    rng ??= this.rng.fork('ai-time');
    if (typeof guesser === 'string' || typeof guesser === 'number') guesser = this.aiGuesser(guesser, rng.fork('g'));
    const sim = new Hangman({ dict: this.dict, rules: this.rules, rng: rng.fork('sim'), word: this.word });
    const slow = AI_SLOWNESS[diffIndex(guesser.difficulty)];
    const moves = [];
    let t = 0;
    while (sim.state === 'playing' && moves.length < 60) {
      const m = guesser.next(sim.view());
      t += delay(rng, 3.2 * slow);
      const tt = Math.round(t * 10) / 10;
      if (m.type === 'word') { const r = sim.guessWord(m.word); moves.push({ type: 'word', word: m.word, correct: r.correct, t: tt }); }
      else { const r = sim.guess(m.letter); if (!r.ok) break; moves.push({ type: 'letter', letter: m.letter, hit: r.hit, t: tt }); }
    }
    return { moves, solved: sim.state === 'won', misses: sim.misses, time: moves.length ? moves[moves.length - 1].t : 0 };
  }

  toJSON() { return { rules: this.rules.id, word: this.word, guessed: [...this.guessed], wrongWords: this.wrongWords }; }
}

const AI = [
  { vocab: 3000, smart: 0.25, wordAt: 1 },
  { vocab: 6000, smart: 0.45, wordAt: 1 },
  { vocab: 15000, smart: 0.7, wordAt: 1 },
  { vocab: 30000, smart: 0.88, wordAt: 2 },
  { vocab: 60000, smart: 1, wordAt: 2 },
  { vocab: Infinity, smart: 1, wordAt: 3 },
];

/**
 * AI guesser: `.next(view) -> {type:'letter', letter} | {type:'word', word}`
 * view = {masked, guessed:Set, wrongWords, length}. Strong guessers pick the
 * letter that occurs in most remaining candidate words; weak ones often
 * guess by plain letter frequency.
 */
export function aiGuesser(dict, difficulty = 'normal', rng) {
  rng = ensureRng(rng);
  const di = diffIndex(difficulty);
  const P = AI[di];
  const freq = letterWeightEntries(dict.lang);
  let lastLen = -1, base = [];
  function candidates(view) {
    if (view.length !== lastLen) {
      lastLen = view.length;
      base = [];
      const lim = Math.min(P.vocab, dict.size);
      for (let i = 0; i < lim; i++) if (dict.words[i].length === view.length) base.push(dict.words[i]);
    }
    const wrong = [...view.guessed].filter(ch => !view.masked.includes(ch));
    const ok = w => {
      for (let i = 0; i < w.length; i++) {
        const m = view.masked[i];
        if (m ? w[i] !== m : view.guessed.has(w[i])) return false;
      }
      return !wrong.some(ch => w.includes(ch)) && !view.wrongWords.includes(w);
    };
    let c = base.filter(ok);
    if (!c.length) {
      c = [];
      for (const w of dict.words) if (w.length === view.length && ok(w)) c.push(w);
    }
    return c;
  }
  function next(view) {
    const open = freq.filter(([ch]) => !view.guessed.has(ch));
    if (!rng.chance(P.smart)) return { type: 'letter', letter: pickWeighted(rng, open) };
    const c = candidates(view);
    if (c.length && c.length <= P.wordAt) return { type: 'word', word: c[0] };
    if (di >= 4 && c.length > 1 && dict.rank(c[0]) * 20 < dict.rank(c[1]) && view.masked.filter(Boolean).length >= view.length - 2) return { type: 'word', word: c[0] };
    if (!c.length) return { type: 'letter', letter: pickWeighted(rng, open) };
    const counts = new Map();
    for (const w of c) {
      // strong guessers weigh common words higher (answers tend to be common)
      const wt = di >= 3 ? 1 / (1 + dict.rank(w) / 4000) : 1;
      for (const ch of new Set(w)) if (!view.guessed.has(ch)) counts.set(ch, (counts.get(ch) ?? 0) + wt);
    }
    if (!counts.size) return { type: 'word', word: c[0] };
    let best = null, bn = -1;
    for (const [ch, n] of counts) if (n > bn) { bn = n; best = ch; }
    return { type: 'letter', letter: best };
  }
  return { difficulty: ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'][di], next, candidates };
}

