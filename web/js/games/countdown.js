// Countdown letters round: pick vowels and consonants from two shuffled
// decks (drawn without replacement, as on the show) and make the longest
// word. Conundrum: unscramble a nine-letter word.
//
//   const g = new Countdown({ dict, rules: 'classic', rng });
//   g.pick('vowel') / g.pick('consonant') / g.auto();  g.letters -> ['A','R',...]
//   g.check('TRAINS') -> {ok, word, score}  (errors: 'notReady'|'empty'|'letters'|'notWord'|'wrong')
//   g.best(5) -> longest words;  g.aiAnswer('hard', rng) -> {word|null, time, score}

import { diffIndex, makeRules, resolveRules, ensureRng, answerWords, letterWeightEntries, isBlocked, countLetters, ANSWER_RANK, AI_SLOWNESS, delay } from './lib/common.js';
import { isVowel } from '../core/alphabet.js';

export const RULESETS = makeRules('countdown', [
  ['classic', { mode: 'letters', count: 9, timeLimit: 30, minVowels: 3, minConsonants: 4 }],
  ['eight', { mode: 'letters', count: 8, timeLimit: 45, minVowels: 3, minConsonants: 4 }],
  ['conundrum', { mode: 'conundrum', count: 9, timeLimit: 30 }],
]);

/** The language's decks: {vowels: [letters], consonants: [letters]} (unshuffled). */
export function makeDecks(lang) {
  const build = (entries, size) => {
    const total = entries.reduce((s, [, w]) => s + w, 0);
    const deck = [];
    for (const [c, w] of entries) for (let i = 0, n = Math.max(1, Math.round(w / total * size)); i < n; i++) deck.push(c);
    return deck;
  };
  return {
    vowels: build(letterWeightEntries(lang, 'vowel').filter(([, w]) => w >= 1), 67),
    consonants: build(letterWeightEntries(lang, 'consonant').filter(([, w]) => w >= 1), 74),
  };
}

const anagramIndex = new WeakMap();
const sortKey = w => [...w].sort().join('');
function anagramCount(dict, word) {
  let m = anagramIndex.get(dict);
  if (!m) anagramIndex.set(dict, m = new Map());
  const len = word.length;
  if (!m.has(len)) {
    const idx = new Map();
    for (const w of dict.words) if (w.length === len) { const k = sortKey(w); idx.set(k, (idx.get(k) ?? 0) + 1); }
    m.set(len, idx);
  }
  return m.get(len).get(sortKey(word)) ?? 0;
}

export class Countdown {
  constructor({ dict, rules = 'classic', rng, difficulty = 'normal', letters, answer } = {}) {
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = resolveRules(RULESETS, rules, 'classic');
    this.rng = ensureRng(rng);
    this.difficulty = difficulty;
    this.mode = this.rules.mode;
    this.target = this.rules.count;
    this.timeLimit = this.rules.timeLimit;
    this.minVowels = this.rules.minVowels ?? 0;
    this.minConsonants = this.rules.minConsonants ?? 0;
    this.letters = [];
    this.solution = null;            // conundrum answer
    const decks = makeDecks(this.lang);
    this.vowelDeck = this.rng.shuffle(decks.vowels);
    this.consonantDeck = this.rng.shuffle(decks.consonants);
    if (this.mode === 'conundrum') this.#makeConundrum(answer);
    else if (letters) { this.letters = [...(typeof letters === 'string' ? letters.toUpperCase() : letters)]; this.target = this.letters.length; }
  }

  #makeConundrum(answer) {
    let word = answer?.toUpperCase();
    if (!word) {
      const pool = answerWords(this.dict, this.target, this.target, ANSWER_RANK[diffIndex(this.difficulty)] * 2, 40)
        .filter(w => anagramCount(this.dict, w) === 1);
      word = this.rng.pick(pool);
    }
    this.solution = word;
    this.target = word.length;
    let s;
    for (let i = 0; i < 50; i++) { s = this.rng.shuffle([...word]); if (!this.dict.has(s.join(''))) break; }
    this.letters = s;
  }

  get vowels() { return this.letters.filter(c => isVowel(this.lang, c)).length; }
  get consonants() { return this.letters.length - this.vowels; }
  get ready() { return this.letters.length >= this.target; }

  /** Can another letter of that kind be picked without breaking the vowel/consonant minimums? */
  canPick(kind) {
    if (this.ready || this.mode !== 'letters') return false;
    const left = this.target - this.letters.length - 1;
    if (kind === 'vowel') return Math.max(0, this.minConsonants - this.consonants) <= left && this.vowelDeck.length > 0;
    return Math.max(0, this.minVowels - this.vowels) <= left && this.consonantDeck.length > 0;
  }

  /** Draws the next letter. -> {ok, letter, error?: 'notPicking'|'full'|'tooManyVowels'|'tooManyConsonants'} */
  pick(kind) {
    if (this.mode !== 'letters') return { ok: false, error: 'notPicking' };
    if (this.ready) return { ok: false, error: 'full' };
    if (!this.canPick(kind)) return { ok: false, error: kind === 'vowel' ? 'tooManyVowels' : 'tooManyConsonants' };
    const letter = (kind === 'vowel' ? this.vowelDeck : this.consonantDeck).pop();
    this.letters.push(letter);
    return { ok: true, letter, index: this.letters.length - 1 };
  }

  /** Picks the remaining letters automatically (3-5 vowels for nine letters). Returns the letters. */
  auto() {
    if (this.mode !== 'letters') return this.letters;
    const want = Math.min(this.target - this.minConsonants, this.minVowels + [0, 0, 1, 1, 1, 2][this.rng.int(6)]);
    while (!this.ready) {
      const kind = this.vowels < want && this.canPick('vowel') && this.rng.chance((want - this.vowels) / (this.target - this.letters.length)) ? 'vowel' : 'consonant';
      if (!this.pick(kind).ok) this.pick(kind === 'vowel' ? 'consonant' : 'vowel');
    }
    return this.letters;
  }

  /** Points for a valid word: its length, doubled when every letter is used; conundrum = 10. */
  scoreOf(word) {
    if (this.mode === 'conundrum') return 10;
    return word.length === this.target ? word.length * 2 : word.length;
  }

  /** -> {ok, word, score, error?: 'notReady'|'empty'|'letters'|'notWord'|'wrong', missing?: [letter]} */
  check(word) {
    word = String(word ?? '').trim().toUpperCase();
    if (!this.ready) return { ok: false, word, error: 'notReady' };
    if (!word) return { ok: false, word, error: 'empty' };
    const have = countLetters(this.letters.join(''));
    const missing = [];
    for (const [ch, k] of countLetters(word)) if ((have.get(ch) ?? 0) < k) missing.push(ch);
    if (missing.length) return { ok: false, word, error: 'letters', missing };
    if (!this.dict.has(word)) return { ok: false, word, error: 'notWord' };
    if (this.mode === 'conundrum' && word.length !== this.target) return { ok: false, word, error: 'wrong' };
    return { ok: true, word, score: this.scoreOf(word) };
  }

  /** All words that can be made (length >= 2), longest first, then most common. */
  allWords() {
    if (this._all && this._allKey === this.letters.join('')) return this._all;
    const dict = this.dict;
    const counts = countLetters(this.letters.join(''));
    const out = new Set();
    const go = (node, word) => {
      if (word.length >= 2 && dict.isWord(node)) out.add(word);
      for (const [ch, nx] of dict.edges(node)) {
        const k = counts.get(ch);
        if (!k) continue;
        counts.set(ch, k - 1);
        go(nx, word + ch);
        counts.set(ch, k);
      }
    };
    go(dict.root, '');
    this._allKey = this.letters.join('');
    this._all = [...out].sort((a, b) => b.length - a.length || dict.rank(a) - dict.rank(b));
    return this._all;
  }

  /** The n best (longest) words. */
  best(n = 5) { return this.allWords().slice(0, n); }

  /** The AI's answer: {word|null, time (s), score}. Weak AIs settle for shorter, common words. */
  aiAnswer(difficulty = 'normal', rng) {
    rng = rng ?? this.rng.fork('ai');
    const di = diffIndex(difficulty);
    const slow = AI_SLOWNESS[di];
    const time = Math.min(this.timeLimit - 0.5, Math.round(delay(rng, this.timeLimit * 0.4 * slow) * 10) / 10);
    if (this.mode === 'conundrum') {
      const p = [0.2, 0.35, 0.5, 0.68, 0.84, 0.97][di];
      return rng.chance(p) ? { word: this.solution, time, score: 10 } : { word: null, time: this.timeLimit, score: 0 };
    }
    const maxRank = [3000, 8000, 20000, 50000, 120000, Infinity][di];
    const base = [0.35, 0.45, 0.55, 0.7, 0.85, 1][di];
    const lenK = [0.6, 0.7, 0.8, 0.88, 0.95, 1][di];
    for (const w of this.allWords()) {
      if (w.length < 3 || this.dict.rank(w) > maxRank || isBlocked(this.lang, w)) continue;
      if (rng.chance(base * Math.pow(lenK, Math.max(0, w.length - 4)))) return { word: w, time, score: this.scoreOf(w) };
    }
    const fallback = this.allWords().filter(w => w.length >= 2 && this.dict.rank(w) < 5000).pop();
    return fallback ? { word: fallback, time, score: this.scoreOf(fallback) } : { word: null, time: this.timeLimit, score: 0 };
  }

  toJSON() { return { rules: this.rules.id, letters: this.letters, solution: this.solution }; }
}
