// Crossplay: the Scrabble / Wordfeud / Alfapet family of board word games.
// Pure logic (no DOM), deterministic given an Rng. See docs/CONTRACTS.md §1.
//
//   import { Crossplay, RULESETS, TILESETS } from './games/crossplay.js';
//   const g = new Crossplay({ dict, rules: 'classic', rng: new Rng(1), players: 2 });
//   g.validate([{r:7,c:7,letter:'H'},{r:7,c:8,letter:'U'},{r:7,c:9,letter:'S',blank:true}]);
//   g.play(placements); g.exchange([0, 3]); g.pass();
//   g.bestMoves(1, { limit: 10 }); g.aiMove('hard', rng); g.hint();
//
// i18n keys used (the engine returns ids, the UI translates):
//   rules.crossplay.<id>.name / rules.crossplay.<id>.desc
//   crossplay.err.<errorCode>   (see ERRORS below)

import { Rng } from '../core/rng.js';
import { ALPHABETS, VOWELS } from '../core/alphabet.js';

// ---------------------------------------------------------------- layouts
// Layouts are stored as the upper-left quadrant (rows/cols 0..mid) and are
// mirrored horizontally and vertically. Letters:
//   T = TW, D = DW, t = TL, d = DL, Q = QW, q = QL, S = start square, . = plain
const CLASSIC_Q = [
  'T..d...T',
  '.D...t..',
  '..D...d.',
  'd..D...d',
  '....D...',
  '.t...t..',
  '..d...d.',
  'T..d...S',
];
// Our own "feud" board: TW on the diagonals and edge centres, TL/DL spread.
const FEUD_Q = [
  'd...t..T',
  '.D....d.',
  '..T..t..',
  '...D...d',
  't...D...',
  '..t..d..',
  '.d....t.',
  'T..d...S',
];
// "alfa": Alfapet-like, DW corners and a TW ring around the middle.
const ALFA_Q = [
  'D..t...T',
  '.t...d..',
  '..d...D.',
  't..T..d.',
  '....t...',
  '.d....t.',
  '..Dd.t..',
  'T......S',
];
const SUPER_Q = [
  'Q..d...T..d',
  '.D..q...t..',
  '..D..qd..d.',
  'd..T...t..T',
  '.q..D...d..',
  '..q..D...t.',
  '..d...d...d',
  'T..t...D...',
  '.t..d...t..',
  '..d..t...d.',
  'd..T..d...S',
];
const MINI_Q = [
  'T..d..',
  '.D...t',
  '..D.d.',
  'd..t..',
  '..d.D.',
  '.t...S',
];

export const LAYOUTS = { classic: CLASSIC_Q, feud: FEUD_Q, alfa: ALFA_Q, super: SUPER_Q, mini: MINI_Q };

const CODE = { T: 'TW', D: 'DW', t: 'TL', d: 'DL', Q: 'QW', q: 'QL', S: 'ST', '.': null };
const LETTER_MULT = { DL: 2, TL: 3, QL: 4 };
const WORD_MULT = { DW: 2, TW: 3, QW: 4 };

/** Expands a quadrant (array of strings) to full board strings. */
export function expandLayout(quadrant) {
  const h = quadrant.length, n = 2 * h - 1;
  const rows = [];
  for (let r = 0; r < n; r++) {
    const qr = quadrant[r < h ? r : n - 1 - r];
    let s = '';
    for (let c = 0; c < n; c++) s += qr[c < h ? c : n - 1 - c];
    rows.push(s);
  }
  return rows;
}

/** Random symmetric quadrant (8-fold symmetric board). */
export function randomLayout(rng, size = 15) {
  const h = (size + 1) >> 1, mid = h - 1;
  const q = [...Array(h)].map(() => Array(h).fill('.'));
  q[mid][mid] = 'S';
  const cells = [];
  for (let r = 0; r < h; r++) for (let c = r; c < h; c++) if (!(r === mid && c === mid)) cells.push([r, c]);
  rng.shuffle(cells);
  const scale = (size * size) / 225;
  // board-wide counts like the classic board: 8 TW, 16 DW, 12 TL, 24 DL
  const want = [['T', 8], ['D', 16], ['t', 12], ['d', 24]].map(([k, n]) => [k, Math.max(4, Math.round(n * scale))]);
  const copies = (r, c) => (r === c || c === mid ? 4 : 8);
  const free = (r, c) => {
    for (const [dr, dc] of [[0, 0], [0, 1], [1, 0], [0, -1], [-1, 0]]) {
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && cc >= 0 && rr < h && cc < h && q[rr][cc] !== '.') return false;
    }
    return true;
  };
  for (const [k, n] of want) {
    let placed = 0;
    for (const [r, c] of cells) {
      if (placed + copies(r, c) > n) continue;
      if (q[r][c] !== '.' || !free(r, c)) continue;
      if (k === 'T' && Math.max(mid - r, mid - c) < 4) continue;   // keep TW away from the start
      q[r][c] = k; q[c][r] = k; placed += copies(r, c);
    }
  }
  return q.map(r => r.join(''));
}

// ---------------------------------------------------------------- rule sets
const base = { rackSize: 7, bingoBonus: 50, startMult: 2, bagScale: 1, startOnCenter: true,
  exchangeMin: 7, endRules: { maxScoreless: 6, penalty: true, outBonus: true } };
const rs = (id, o) => ({ id, nameKey: `rules.crossplay.${id}.name`, descKey: `rules.crossplay.${id}.desc`, ...base, ...o });

export const RULESETS = {
  classic: rs('classic', { size: 15, layout: CLASSIC_Q }),
  feud: rs('feud', { size: 15, layout: FEUD_Q, bingoBonus: 40, startMult: 1 }),
  alfa: rs('alfa', { size: 15, layout: ALFA_Q, bingoBonus: 50, startMult: 1 }),
  random: rs('random', { size: 15, layout: null, randomLayout: true }),
  super: rs('super', { size: 21, layout: SUPER_Q, bagScale: 2 }),
  mini: rs('mini', { size: 11, layout: MINI_Q, bagScale: 0.5, bingoBonus: 35 }),
};

// ---------------------------------------------------------------- tile sets
// {letter: [count, value]}; '?' = blank.
export const TILESETS = {
  en: { // 100 tiles
    A: [9, 1], B: [2, 3], C: [2, 3], D: [4, 2], E: [12, 1], F: [2, 4], G: [3, 2], H: [2, 4], I: [9, 1],
    J: [1, 8], K: [1, 5], L: [4, 1], M: [2, 3], N: [6, 1], O: [8, 1], P: [2, 3], Q: [1, 10], R: [6, 1],
    S: [4, 1], T: [6, 1], U: [4, 1], V: [2, 4], W: [2, 4], X: [1, 8], Y: [2, 4], Z: [1, 10], '?': [2, 0],
  },
  sv: { // 100 tiles (Swedish Scrabble)
    A: [8, 1], B: [2, 4], C: [1, 10], D: [5, 1], E: [7, 1], F: [2, 3], G: [3, 2], H: [2, 2], I: [5, 1],
    J: [1, 7], K: [3, 2], L: [5, 1], M: [3, 2], N: [6, 1], O: [5, 2], P: [2, 4], R: [8, 1], S: [8, 1],
    T: [8, 1], U: [3, 4], V: [2, 3], X: [1, 8], Y: [1, 7], Z: [1, 10], Å: [2, 4], Ä: [2, 3], Ö: [2, 4], '?': [2, 0],
  },
  de: { // 102 tiles (German Scrabble)
    A: [5, 1], B: [2, 3], C: [2, 4], D: [4, 1], E: [15, 1], F: [2, 4], G: [3, 2], H: [4, 2], I: [6, 1],
    J: [1, 6], K: [2, 4], L: [3, 2], M: [4, 3], N: [9, 1], O: [3, 2], P: [1, 4], Q: [1, 10], R: [6, 1],
    S: [7, 1], T: [6, 1], U: [6, 1], V: [1, 6], W: [1, 3], X: [1, 8], Y: [1, 10], Z: [1, 3],
    Ä: [1, 6], Ö: [1, 8], Ü: [1, 6], '?': [2, 0],
  },
  it: { // 120 tiles (Italian Scrabble, 21 letters)
    A: [14, 1], B: [3, 5], C: [6, 2], D: [3, 5], E: [11, 1], F: [3, 5], G: [2, 8], H: [2, 8], I: [12, 1],
    L: [5, 3], M: [5, 3], N: [5, 3], O: [15, 1], P: [3, 5], Q: [1, 10], R: [6, 2], S: [6, 2], T: [6, 2],
    U: [5, 3], V: [3, 5], Z: [2, 8], '?': [2, 0],
  },
};

/** Builds the (unshuffled) bag for a language and bag scale. */
export function makeBag(lang, scale = 1) {
  const bag = [];
  for (const [l, [n]] of Object.entries(TILESETS[lang])) {
    const k = scale === 1 ? n : Math.max(1, Math.round(n * scale));
    for (let i = 0; i < k; i++) bag.push(l);
  }
  return bag;
}

export const ERRORS = ['gameOver', 'empty', 'outOfBounds', 'occupied', 'duplicate', 'badLetter', 'notInRack',
  'notLine', 'gap', 'firstCenter', 'tooShort', 'notConnected', 'invalidWord', 'bagLow', 'badIndex'];

export const DIFFICULTIES = ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'];

// ---------------------------------------------------------------- engine
export class Crossplay {
  constructor({ dict, rules = 'classic', rng, players = 2, timeLimit = 0, _restore } = {}) {
    if (!dict) throw new Error('Crossplay: dict required');
    this.dict = dict;
    this.lang = dict.lang;
    this.rules = typeof rules === 'string' ? RULESETS[rules] : rules;
    if (!this.rules) throw new Error('Crossplay: unknown rules ' + rules);
    this.rng = rng || new Rng(1);
    this.players = Math.max(2, Math.min(4, players | 0 || 2));
    this.timeLimit = timeLimit;
    this.size = this.rules.size;
    this.rackSize = this.rules.rackSize;
    this.values = {};
    for (const [l, [, v]] of Object.entries(TILESETS[this.lang])) this.values[l] = v;
    const A = dict.alphabet;
    this.valByIdx = Int16Array.from([...A].map(l => this.values[l] || 0));
    this.vowelMask = 0;
    for (let i = 0; i < A.length; i++) if (VOWELS[this.lang].includes(A[i])) this.vowelMask |= 1 << i;
    if (_restore) { this.#restore(_restore); return; }

    this.layout = this.rules.randomLayout ? randomLayout(this.rng.fork('layout'), this.size) : this.rules.layout;
    this.#buildPremium();
    const N = this.size;
    this.board = [...Array(N)].map(() => Array(N).fill(null));
    this.bag = this.rng.shuffle(makeBag(this.lang, this.rules.bagScale));
    this.racks = [];
    for (let p = 0; p < this.players; p++) { this.racks.push([]); this.#refill(p); }
    this.scores = Array(this.players).fill(0);
    this.current = 0;
    this.over = false;
    this.winner = null;       // player index, -1 for a tie, null while playing
    this.log = [];
    this.scoreless = 0;
    this.turn = 0;
    this.tilesOnBoard = 0;
  }

  get bagCount() { return this.bag.length; }
  get center() { return (this.size - 1) >> 1; }
  /** Premium layout as full-board strings (T D t d Q q S .). */
  get layoutRows() { return expandLayout(this.layout); }
  tileValue(letter) { return this.values[letter] || 0; }

  /** Replaces a rack (tutorials, scripted puzzles, tests). letters: 'ABC?' or ['A','?'].
   *  Tiles are not taken from the bag. */
  setRack(player, letters) {
    this.racks[player] = [...letters].map(l => (l === '?' ? { letter: '?', value: 0, blank: true } : { letter: l, value: this.values[l] || 0, blank: false }));
  }

  #buildPremium() {
    const rows = expandLayout(this.layout);
    if (rows.length !== this.size) throw new Error('layout size mismatch');
    this.premium = rows.map(s => [...s].map(ch => CODE[ch] ?? null));
  }

  #refill(p) {
    const rack = this.racks[p];
    while (rack.length < this.rackSize && this.bag.length) {
      const l = this.bag.pop();
      rack.push(l === '?' ? { letter: '?', value: 0, blank: true } : { letter: l, value: this.values[l], blank: false });
    }
  }

  #mults(r, c) {
    const p = this.premium[r][c];
    if (p === 'ST') return [1, this.rules.startMult];
    return [LETTER_MULT[p] || 1, WORD_MULT[p] || 1];
  }

  // ------------------------------------------------------------ validation
  /** Checks a move for `player` (default current). Never mutates. */
  validate(placements, player = this.current) {
    const fail = (error, extra) => ({ ok: false, error, bad: [], words: [], score: 0, bingo: false, main: '', ...extra });
    if (this.over) return fail('gameOver');
    if (!Array.isArray(placements) || placements.length === 0) return fail('empty');
    const N = this.size, A = this.dict.alphabet;
    const seen = new Set();
    const rackLeft = this.racks[player].map(t => (t.blank ? '?' : t.letter));
    const ps = [];
    for (const p of placements) {
      const r = p.r | 0, c = p.c | 0;
      if (r < 0 || c < 0 || r >= N || c >= N || p.r !== r || p.c !== c) return fail('outOfBounds');
      if (this.board[r][c]) return fail('occupied');
      if (seen.has(r * N + c)) return fail('duplicate');
      seen.add(r * N + c);
      const letter = String(p.letter || '').toUpperCase();
      if (letter.length !== 1 || !A.includes(letter)) return fail('badLetter');
      const key = p.blank ? '?' : letter;
      const i = rackLeft.indexOf(key);
      if (i < 0) return fail('notInRack');
      rackLeft.splice(i, 1);
      ps.push({ r, c, letter, blank: !!p.blank });
    }
    const sameRow = ps.every(p => p.r === ps[0].r), sameCol = ps.every(p => p.c === ps[0].c);
    if (!sameRow && !sameCol) return fail('notLine');
    const horiz = ps.length === 1 ? null : sameRow;
    const nw = new Map(ps.map(p => [p.r * N + p.c, p]));
    const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N) ? null : (nw.get(r * N + c) || this.board[r][c]);
    if (ps.length > 1) {
      const fixed = horiz ? ps[0].r : ps[0].c;
      const ks = ps.map(p => (horiz ? p.c : p.r));
      const lo = Math.min(...ks), hi = Math.max(...ks);
      for (let k = lo; k <= hi; k++) if (!(horiz ? at(fixed, k) : at(k, fixed))) return fail('gap');
    }
    const empty = this.tilesOnBoard === 0;
    if (empty) {
      const m = this.center;
      if (!nw.has(m * N + m)) return fail('firstCenter');
      if (ps.length < 2) return fail('tooShort');
    } else {
      let touches = false;
      for (const p of ps) {
        for (const [dr, dc] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
          const rr = p.r + dr, cc = p.c + dc;
          if (rr >= 0 && cc >= 0 && rr < N && cc < N && this.board[rr][cc]) { touches = true; break; }
        }
        if (touches) break;
      }
      if (!touches) return fail('notConnected');
    }
    // collect words
    const words = [];
    const wordAt = (r, c, dr, dc) => {
      let r0 = r, c0 = c;
      while (at(r0 - dr, c0 - dc)) { r0 -= dr; c0 -= dc; }
      const cells = [];
      let word = '', sum = 0, wm = 1;
      for (let rr = r0, cc = c0; at(rr, cc); rr += dr, cc += dc) {
        const t = at(rr, cc);
        cells.push([rr, cc]);
        word += t.letter;
        const v = t.blank ? 0 : this.values[t.letter] || 0;
        if (nw.has(rr * N + cc)) {
          const [lm, w] = this.#mults(rr, cc);
          sum += v * lm; wm *= w;
        } else sum += v;
      }
      return cells.length >= 2 ? { word, cells, score: sum * wm } : null;
    };
    let main;
    if (horiz === null) {
      const h = wordAt(ps[0].r, ps[0].c, 0, 1), v = wordAt(ps[0].r, ps[0].c, 1, 0);
      main = h || v;
      if (h) words.push(h);
      if (v) words.push(v);
    } else {
      main = horiz ? wordAt(ps[0].r, ps[0].c, 0, 1) : wordAt(ps[0].r, ps[0].c, 1, 0);
      words.push(main);
      for (const p of ps) { const w = horiz ? wordAt(p.r, p.c, 1, 0) : wordAt(p.r, p.c, 0, 1); if (w) words.push(w); }
    }
    if (!main) return fail('tooShort');
    const bingo = ps.length === this.rackSize;
    const score = words.reduce((s, w) => s + w.score, 0) + (bingo ? this.rules.bingoBonus : 0);
    const bad = words.filter(w => !this.dict.has(w.word)).map(w => w.word);
    const res = { ok: bad.length === 0, words, score, bingo, main: main.word, bad, placements: ps };
    if (!res.ok) res.error = 'invalidWord';
    return res;
  }

  /** Same as validate: for live score previews while dragging tiles. */
  previewScore(placements, player = this.current) { return this.validate(placements, player); }

  // ------------------------------------------------------------ actions
  play(placements) {
    const res = this.validate(placements);
    if (!res.ok) return res;
    const p = this.current;
    const rack = this.racks[p];
    for (const t of res.placements) {
      const i = rack.findIndex(x => (t.blank ? x.blank : !x.blank && x.letter === t.letter));
      rack.splice(i, 1);
      this.board[t.r][t.c] = { letter: t.letter, blank: t.blank, value: t.blank ? 0 : this.values[t.letter] || 0, by: p };
    }
    this.tilesOnBoard += res.placements.length;
    this.scores[p] += res.score;
    this.#refill(p);
    this.scoreless = res.score > 0 ? 0 : this.scoreless + 1;
    this.log.push({ turn: this.turn, player: p, type: 'play', placements: res.placements, words: res.words.map(w => w.word),
      main: res.main, score: res.score, bingo: res.bingo, total: this.scores[p] });
    if (rack.length === 0 && this.bag.length === 0) this.#finish(p);
    else this.#advance();
    return { ...res, type: 'play', player: p };
  }

  exchange(indexes) {
    if (this.over) return { ok: false, error: 'gameOver' };
    const rack = this.racks[this.current];
    const idx = [...new Set(indexes || [])];
    if (idx.length === 0 || idx.some(i => !Number.isInteger(i) || i < 0 || i >= rack.length)) return { ok: false, error: 'badIndex' };
    if (this.bag.length < this.rules.exchangeMin) return { ok: false, error: 'bagLow' };
    const p = this.current;
    const out = idx.sort((a, b) => b - a).map(i => rack.splice(i, 1)[0]);
    this.#refill(p);
    for (const t of out) this.bag.push(t.blank ? '?' : t.letter);
    this.rng.shuffle(this.bag);
    this.scoreless++;
    this.log.push({ turn: this.turn, player: p, type: 'exchange', count: out.length, score: 0, total: this.scores[p] });
    this.#advance();
    return { ok: true, type: 'exchange', player: p, count: out.length };
  }

  pass() {
    if (this.over) return { ok: false, error: 'gameOver' };
    const p = this.current;
    this.scoreless++;
    this.log.push({ turn: this.turn, player: p, type: 'pass', score: 0, total: this.scores[p] });
    this.#advance();
    return { ok: true, type: 'pass', player: p };
  }

  /** Time ran out for the current player: counts as a pass. */
  timeout() { return this.pass(); }

  /** Ends the game now (resign / quit); scores the racks like a scoreless end. */
  resign(player = this.current) {
    if (this.over) return { ok: false, error: 'gameOver' };
    this.log.push({ turn: this.turn, player, type: 'resign', score: 0, total: this.scores[player] });
    this.#finish(-1, player);
    return { ok: true, type: 'resign', player };
  }

  #advance() {
    this.turn++;
    if (this.scoreless >= this.rules.endRules.maxScoreless) { this.#finish(-1); return; }
    this.current = (this.current + 1) % this.players;
  }

  #finish(outPlayer, resigned = -1) {
    this.over = true;
    const er = this.rules.endRules;
    const adj = Array(this.players).fill(0);
    let sum = 0;
    for (let p = 0; p < this.players; p++) {
      const v = this.racks[p].reduce((s, t) => s + t.value, 0);
      sum += v;
      if (er.penalty) adj[p] -= v;
    }
    if (outPlayer >= 0 && er.outBonus) adj[outPlayer] += sum;
    for (let p = 0; p < this.players; p++) this.scores[p] += adj[p];
    let best = -Infinity, winner = -1;
    for (let p = 0; p < this.players; p++) {
      if (p === resigned) continue;
      if (this.scores[p] > best) { best = this.scores[p]; winner = p; } else if (this.scores[p] === best) winner = -1;
    }
    this.winner = winner;
    this.log.push({ turn: this.turn, player: outPlayer, type: 'end', adjust: adj, scores: [...this.scores], winner,
      reason: resigned >= 0 ? 'resign' : outPlayer >= 0 ? 'out' : 'scoreless' });
  }

  // ------------------------------------------------------------ move generation
  /**
   * All legal moves for `player`, best first.
   * opts: limit (default Infinity), maxRank (exclude moves with a word ranked
   * above it), randomness (0..1, noisy ordering with rng), rng.
   * Returns [{placements:[{r,c,letter,blank}], score, words:[string], main, dir:'H'|'V', bingo, leave:[letter|'?']}]
   */
  bestMoves(player = this.current, { limit = Infinity, maxRank = Infinity, randomness = 0, rng } = {}) {
    const raw = this.#generate(player);
    let keyOf = m => m.s;
    if (randomness > 0) {
      const R = rng || this.rng;
      for (const m of raw) m.k = m.s * (1 + randomness * (R.next() - 0.5) * 2);
      keyOf = m => m.k;
    }
    raw.sort((a, b) => keyOf(b) - keyOf(a) || a.o - b.o);
    const out = [];
    for (const m of raw) {
      if (out.length >= limit) break;
      const mv = this.#materialize(m, player);
      if (maxRank !== Infinity && mv.words.some(w => this.dict.rank(w) > maxRank)) continue;
      out.push(mv);
    }
    return out;
  }

  /** The best scoring move for the player (or null). */
  hint(player = this.current) { return this.bestMoves(player, { limit: 1 })[0] || null; }

  #materialize(m, player) {
    const A = this.dict.alphabet, N = this.size;
    const placements = [];
    for (let i = 0; i < m.t.length; i += 3) {
      const a = m.r, b = m.t[i];
      placements.push({ r: m.d ? b : a, c: m.d ? a : b, letter: A[m.t[i + 1]], blank: m.t[i + 2] === 1 });
    }
    // words, via a light scan (validate would also work but re-checks the rack)
    const nw = new Map(placements.map(p => [p.r * N + p.c, p]));
    const at = (r, c) => (r < 0 || c < 0 || r >= N || c >= N) ? null : (nw.get(r * N + c) || this.board[r][c]);
    const wordAt = (r, c, dr, dc) => {
      while (at(r - dr, c - dc)) { r -= dr; c -= dc; }
      let w = '';
      for (; at(r, c); r += dr, c += dc) w += at(r, c).letter;
      return w;
    };
    const p0 = placements[0];
    const words = [];
    const main = m.d ? wordAt(p0.r, p0.c, 1, 0) : wordAt(p0.r, p0.c, 0, 1);
    words.push(main);
    for (const p of placements) {
      const w = m.d ? wordAt(p.r, p.c, 0, 1) : wordAt(p.r, p.c, 1, 0);
      if (w.length >= 2) words.push(w);
    }
    const leave = this.racks[player].map(t => (t.blank ? '?' : t.letter));
    for (const p of placements) leave.splice(leave.indexOf(p.blank ? '?' : p.letter), 1);
    return { placements, score: m.s, words, main, dir: m.d ? 'V' : 'H', bingo: placements.length === this.rackSize, leave };
  }

  /** Appel & Jacobson anchor-based generator over both orientations. */
  #generate(player) {
    const dict = this.dict, N = this.size, A = dict.alphabet, L = A.length;
    const first = dict.first, count = dict.count, term = dict.term, eChar = dict.edgeChar, eNode = dict.edgeNode;
    const ALL = L >= 31 ? -1 : (1 << L) - 1;
    const val = this.valByIdx;
    const rackSize = this.rackSize, bingo = this.rules.bingoBonus;
    const cnt = new Int8Array(L);
    let blanks = 0;
    for (const t of this.racks[player]) { if (t.blank) blanks++; else { const k = dict.index.get(t.letter); if (k !== undefined) cnt[k]++; } }
    const rackLen = this.racks[player].length;
    if (rackLen === 0) return [];
    const empty = this.tilesOnBoard === 0;
    const mid = this.center;

    // base grids (H orientation)
    const G = new Int8Array(N * N).fill(-1), GV = new Int16Array(N * N), LM = new Int8Array(N * N), WM = new Int8Array(N * N);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const t = this.board[r][c], i = r * N + c;
      if (t) { G[i] = dict.index.get(t.letter); GV[i] = t.value; }
      const [lm, wm] = this.#mults(r, c);
      LM[i] = lm; WM[i] = wm;
    }
    const transpose = a => { const b = new a.constructor(N * N); for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) b[c * N + r] = a[r * N + c]; return b; };

    const out = [];
    let order = 0;
    const childOf = (node, k) => {
      const a = first[node], n = count[node];
      for (let e = a; e < a + n; e++) { const c = eChar[e]; if (c === k) return eNode[e]; if (c > k) break; }
      return -1;
    };

    for (let dir = 0; dir < 2; dir++) {
      const g = dir ? transpose(G) : G, gv = dir ? transpose(GV) : GV;
      const lmA = dir ? transpose(LM) : LM, wmA = dir ? transpose(WM) : WM;
      // cross checks (perpendicular words) and anchors
      const cross = new Int32Array(N * N).fill(ALL), csum = new Int16Array(N * N).fill(-1);
      const anchor = new Uint8Array(N * N);
      if (empty) anchor[mid * N + mid] = 1;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const i = r * N + c;
        if (g[i] >= 0) continue;
        const up = r > 0 && g[i - N] >= 0, dn = r < N - 1 && g[i + N] >= 0;
        const lf = c > 0 && g[i - 1] >= 0, rt = c < N - 1 && g[i + 1] >= 0;
        if (up || dn || lf || rt) anchor[i] = 1;
        if (!up && !dn) continue;
        let r0 = r; while (r0 > 0 && g[(r0 - 1) * N + c] >= 0) r0--;
        let node = 0, s = 0;
        for (let rr = r0; rr < r; rr++) { const j = rr * N + c; s += gv[j]; node = childOf(node, g[j]); if (node < 0) break; }
        let r1 = r + 1; const below = [];
        while (r1 < N && g[r1 * N + c] >= 0) { const j = r1 * N + c; below.push(g[j]); s += gv[j]; r1++; }
        csum[i] = s;
        let mask = 0;
        if (node >= 0) {
          const a = first[node], n = count[node];
          for (let e = a; e < a + n; e++) {
            let nd = eNode[e];
            for (let q = 0; q < below.length && nd >= 0; q++) nd = childOf(nd, below[q]);
            if (nd >= 0 && term[nd]) mask |= 1 << eChar[e];
          }
        }
        cross[i] = mask;
      }

      for (let r = 0; r < N; r++) {
        const rb = r * N;
        const placed = []; // flat [col, k, blank]
        const record = (score, len, startCol, nTiles) => {
          if (len < 2) return;
          if (dir === 1 && nTiles === 1 && csum[rb + placed[0]] >= 0) return; // single tile already found in H pass
          out.push({ s: score, d: dir, r, t: placed.slice(), o: order++ });
        };
        const extend = (node, col, ms, wmul, ct, anchorCol, startCol) => {
          const i = rb + col;
          if (col >= N || g[i] < 0) {
            const nT = placed.length / 3;
            if (col > anchorCol && term[node] && nT > 0) {
              record(ms * wmul + ct + (nT === rackSize ? bingo : 0), col - startCol, startCol, nT);
            }
            if (col >= N) return;
            const mask = cross[i];
            if (mask === 0) return;
            const lm = lmA[i], wm = wmA[i], cs = csum[i];
            const a = first[node], n = count[node];
            for (let e = a; e < a + n; e++) {
              const k = eChar[e];
              if (!(mask & (1 << k))) continue;
              const ch = eNode[e];
              if (cnt[k] > 0) {
                cnt[k]--;
                const v = val[k] * lm;
                placed.push(col, k, 0);
                extend(ch, col + 1, ms + v, wmul * wm, ct + (cs >= 0 ? (cs + v) * wm : 0), anchorCol, startCol);
                placed.length -= 3;
                cnt[k]++;
              }
              if (blanks > 0) {
                blanks--;
                placed.push(col, k, 1);
                extend(ch, col + 1, ms, wmul * wm, ct + (cs >= 0 ? cs * wm : 0), anchorCol, startCol);
                placed.length -= 3;
                blanks++;
              }
            }
          } else {
            const ch = childOf(node, g[i]);
            if (ch >= 0) extend(ch, col + 1, ms + gv[i], wmul, ct, anchorCol, startCol);
          }
        };
        const left = (node, len, limit, a) => {
          // assign columns to the left part and score it
          let ms = 0, wmul = 1;
          const start = a - len;
          for (let q = 0; q < len; q++) {
            const col = start + q, j = rb + col;
            placed[q * 3] = col;
            ms += (placed[q * 3 + 2] ? 0 : val[placed[q * 3 + 1]]) * lmA[j];
            wmul *= wmA[j];
          }
          extend(node, a, ms, wmul, 0, a, start);
          if (len >= limit) return;
          const b = first[node], n = count[node];
          for (let e = b; e < b + n; e++) {
            const k = eChar[e], ch = eNode[e];
            if (cnt[k] > 0) { cnt[k]--; placed.push(0, k, 0); left(ch, len + 1, limit, a); placed.length -= 3; cnt[k]++; }
            if (blanks > 0) { blanks--; placed.push(0, k, 1); left(ch, len + 1, limit, a); placed.length -= 3; blanks++; }
          }
        };
        for (let c = 0; c < N; c++) {
          const i = rb + c;
          if (!anchor[i]) continue;
          if (c > 0 && g[i - 1] >= 0) {
            let s = c - 1; while (s > 0 && g[rb + s - 1] >= 0) s--;
            let node = 0, ms = 0;
            for (let q = s; q < c && node >= 0; q++) { node = childOf(node, g[rb + q]); ms += gv[rb + q]; }
            if (node >= 0) extend(node, c, ms, 1, 0, c, s);
          } else {
            let limit = 0;
            for (let q = c - 1; q >= 0 && g[rb + q] < 0 && !anchor[rb + q]; q--) limit++;
            limit = Math.min(limit, rackLen - 1);
            left(0, 0, limit, c);
          }
        }
      }
    }
    return out;
  }

  // ------------------------------------------------------------ AI
  /** Heuristic value of keeping these tiles (letters, '?' = blank). */
  leaveValue(tiles) {
    if (this.bag.length === 0) return -tiles.reduce((s, l) => s + (l === '?' ? 0 : this.values[l] || 0), 0) * 1.5;
    let v = 0, vow = 0, con = 0;
    const seen = {};
    const good = { en: 'SEARNT', sv: 'ERASNT', de: 'ENSRIT', it: 'AEIORS' }[this.lang] || '';
    for (const l of tiles) {
      if (l === '?') { v += 22; continue; }
      seen[l] = (seen[l] || 0) + 1;
      if (seen[l] > 1) v -= 4 * (seen[l] - 1);
      const val = this.values[l] || 0;
      if (val >= 8) v -= 5; else if (val >= 5) v -= 2;
      const gi = good.indexOf(l);
      if (gi >= 0) v += gi === 0 && this.lang === 'en' ? 7 : 2;
      if (VOWELS[this.lang].includes(l)) vow++; else con++;
    }
    if (this.lang === 'en' && seen.Q && !seen.U) v -= 8;
    const n = vow + con;
    if (n) v -= 3 * Math.abs(vow - n * 0.42) ** 1.4;
    return v;
  }

  /** Best subset of the rack to keep when exchanging: returns rack indexes to swap. */
  exchangeChoice(player = this.current) {
    const rack = this.racks[player].map(t => (t.blank ? '?' : t.letter));
    let best = -Infinity, bestMask = 0;
    const saved = this.bag;
    if (saved.length === 0) return [];
    for (let m = 0; m < (1 << rack.length) - 1; m++) { // m = tiles to keep (never all)
      const keep = rack.filter((_, i) => m & (1 << i));
      const v = this.leaveValue(keep);
      if (v > best) { best = v; bestMask = m; }
    }
    return rack.map((_, i) => i).filter(i => !(bestMask & (1 << i)));
  }

  /** Rough penalty for opening triple/quadruple word squares to the opponent. */
  #defensePenalty(placements) {
    const N = this.size;
    const nw = new Set(placements.map(p => p.r * N + p.c));
    let pen = 0;
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const pr = this.premium[r][c];
      if ((pr !== 'TW' && pr !== 'QW') || this.board[r][c] || nw.has(r * N + c)) continue;
      // in line with a new tile, within 4 squares?
      let hit = false;
      for (const p of placements) {
        if ((p.r === r && Math.abs(p.c - c) <= 4) || (p.c === c && Math.abs(p.r - r) <= 4)) hit = true;
        if (hit) break;
      }
      if (hit) pen += pr === 'QW' ? 12 : 8;
    }
    return pen;
  }

  /**
   * Chooses a move for the current player.
   * Returns {type:'play', placements, score, words} | {type:'exchange', indexes} | {type:'pass'}.
   */
  aiMove(difficulty = 'normal', rng = this.rng) {
    if (this.over) return { type: 'pass' };
    const lvl = Math.max(0, DIFFICULTIES.indexOf(difficulty));
    const p = this.current;
    const rackTiles = this.racks[p].map(t => (t.blank ? '?' : t.letter));
    const canExchange = this.bag.length >= this.rules.exchangeMin;
    const play = m => ({ type: 'play', placements: m.placements, score: m.score, words: m.words });
    let all = this.bestMoves(p, { limit: lvl <= 1 ? Infinity : lvl === 2 ? 400 : 200 });
    if (all.length === 0) {
      if (canExchange) return { type: 'exchange', indexes: this.exchangeChoice(p) };
      return { type: 'pass' };
    }
    const filterRank = (moves, maxRank) => moves.filter(m => m.words.every(w => this.dict.rank(w) <= maxRank));
    if (lvl === 0 || lvl === 1) {
      let moves = filterRank(all, lvl === 0 ? 3000 : 8000);
      if (lvl === 0) moves = moves.filter(m => m.main.length <= 5);
      if (moves.length === 0) {
        if (canExchange && rng.chance(0.6)) return { type: 'exchange', indexes: this.exchangeChoice(p) };
        return play(all[all.length - 1 - rng.int(Math.min(3, all.length))]);
      }
      const n = moves.length;
      let a, b;
      if (lvl === 0) { a = Math.floor(n / 2); b = n; } else { a = Math.floor(n / 3); b = Math.max(a + 1, Math.floor(2 * n / 3)); }
      return play(moves[a + rng.int(b - a)]);
    }
    if (lvl === 2) {
      const moves = filterRank(all, 30000);
      if (moves.length === 0) return play(all[Math.min(all.length - 1, rng.int(5))]);
      const k = Math.min(5, moves.length);
      // weighted toward the top
      const i = Math.min(k - 1, Math.floor(k * rng.next() ** 1.6));
      return play(moves[i]);
    }
    if (lvl === 3) {
      const m = all.length > 1 && rng.chance(0.25) ? all[1] : all[0];
      if (m.score < 6 && canExchange && this.leaveValue(rackTiles) < -12) return { type: 'exchange', indexes: this.exchangeChoice(p) };
      return play(m);
    }
    // super-hard / insane: score + leave (+ defense)
    let best = null, bestV = -Infinity;
    for (const m of all.slice(0, lvl === 5 ? 120 : 80)) {
      let v = m.score + this.leaveValue(m.leave);
      if (lvl === 5) v -= this.#defensePenalty(m.placements);
      if (v > bestV) { bestV = v; best = m; }
    }
    if (canExchange) {
      const ex = this.exchangeChoice(p);
      const keep = rackTiles.filter((_, i) => !ex.includes(i));
      const exV = this.leaveValue(keep) + 2;
      if (exV > bestV && best.score < 20) return { type: 'exchange', indexes: ex };
    }
    return play(best);
  }

  /** Applies an aiMove() result. */
  apply(move) {
    if (move.type === 'play') return this.play(move.placements);
    if (move.type === 'exchange') return this.exchange(move.indexes);
    return this.pass();
  }

  // ------------------------------------------------------------ persistence
  toJSON() {
    return {
      v: 1, lang: this.lang, rules: this.rules.id, players: this.players, timeLimit: this.timeLimit,
      layout: this.layout,
      board: this.board.map(row => row.map(t => (t ? (t.blank ? t.letter.toLowerCase() : t.letter) + t.by : '')).join(',')),
      racks: this.racks.map(r => r.map(t => (t.blank ? '?' : t.letter)).join('')),
      bag: this.bag.join(''), scores: [...this.scores], current: this.current, over: this.over, winner: this.winner,
      log: this.log, scoreless: this.scoreless, turn: this.turn, rng: this.rng.s,
    };
  }

  static fromJSON(data, { dict, rng } = {}) {
    if (typeof data === 'string') data = JSON.parse(data);
    if (!dict || dict.lang !== data.lang) throw new Error('Crossplay.fromJSON: dict for ' + data.lang + ' required');
    const R = rng || new Rng(0);
    if (!rng) R.s = data.rng >>> 0;
    return new Crossplay({ dict, rules: data.rules, rng: R, players: data.players, timeLimit: data.timeLimit, _restore: data });
  }

  #restore(d) {
    this.layout = d.layout;
    this.#buildPremium();
    this.tilesOnBoard = 0;
    this.board = d.board.map(row => row.split(',').map(s => {
      if (!s) return null;
      this.tilesOnBoard++;
      const ch = [...s][0], up = ch.toUpperCase(), blank = ch !== up;
      return { letter: up, blank, value: blank ? 0 : this.values[up] || 0, by: +s.slice(ch.length) };
    }));
    this.racks = d.racks.map(s => [...s].map(l => (l === '?' ? { letter: '?', value: 0, blank: true } : { letter: l, value: this.values[l] || 0, blank: false })));
    this.bag = [...d.bag];
    this.scores = [...d.scores];
    this.current = d.current; this.over = d.over; this.winner = d.winner;
    this.log = d.log.map(e => ({ ...e }));
    this.scoreless = d.scoreless; this.turn = d.turn;
  }
}
