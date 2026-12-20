// node --test web/test/games.test.mjs
// Wordle, Boggle, Countdown, Hangman, word search and crossword engines.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Dict } from '../js/core/dict.js';
import { Rng } from '../js/core/rng.js';
import { ALPHABETS, LANGS, VOWELS } from '../js/core/alphabet.js';
import { DIFFICULTIES } from '../js/games/lib/common.js';
import * as WL from '../js/games/wordle.js';
import * as BG from '../js/games/boggle.js';
import * as CD from '../js/games/countdown.js';
import * as HM from '../js/games/hangman.js';
import * as WS from '../js/games/wordsearch.js';
import * as CW from '../js/games/crossword.js';

const wordsDir = fileURLToPath(new URL('../words/', import.meta.url));
const dicts = {};
const dictFor = lang => (dicts[lang] ??= Dict.fromText(lang, readFileSync(wordsDir + lang + '.txt', 'utf8')));
const timed = fn => { const t0 = performance.now(); const v = fn(); return [v, performance.now() - t0]; };
const timings = {};
const note = (key, ms) => { (timings[key] ??= []).push(ms); };

test('every ruleset has id and i18n keys', () => {
  for (const [game, mod] of Object.entries({ wordle: WL, boggle: BG, countdown: CD, hangman: HM, wordsearch: WS, crossword: CW })) {
    for (const [id, r] of Object.entries(mod.RULESETS)) {
      assert.equal(r.id, id);
      assert.equal(r.nameKey, `rules.${game}.${id}.name`);
      assert.equal(r.descKey, `rules.${game}.${id}.desc`);
    }
  }
  assert.deepEqual(Object.keys(WL.RULESETS), ['classic', 'four', 'six', 'seven', 'hard', 'double']);
  assert.deepEqual(Object.keys(BG.RULESETS), ['classic', 'quick', 'big', 'super']);
  assert.deepEqual(Object.keys(CD.RULESETS), ['classic', 'eight', 'conundrum']);
  assert.deepEqual(Object.keys(HM.RULESETS), ['classic', 'hard', 'timed', 'short']);
  assert.deepEqual(Object.keys(WS.RULESETS), ['easy', 'normal', 'hard', 'insane']);
  assert.deepEqual(Object.keys(CW.RULESETS), ['mini', 'fillin', 'codeword']);
});

// ------------------------------------------------------------------ wordle
test('wordle marking handles duplicate letters', () => {
  assert.deepEqual(WL.markGuess('EERIE', 'THERE'), ['present', 'absent', 'present', 'absent', 'correct']);
  assert.deepEqual(WL.markGuess('SPEED', 'ABIDE'), ['absent', 'absent', 'present', 'absent', 'present']);
  assert.deepEqual(WL.markGuess('LLAMA', 'HELLO'), ['present', 'present', 'absent', 'absent', 'absent']);
  assert.deepEqual(WL.markGuess('ROBOT', 'FLOOR'), ['present', 'present', 'absent', 'correct', 'absent']);
  assert.deepEqual(WL.markGuess('CRANE', 'CRANE'), Array(5).fill('correct'));
  for (const [g, a] of [['EERIE', 'THERE'], ['SPEED', 'ABIDE'], ['ALLOT', 'LLAMA'], ['ÄLGAR', 'ÄGARE']]) {
    assert.equal(WL.markCode(g, a), WL.marksToCode(WL.markGuess(g, a)));
  }
});

test('wordle game flow, errors, keyboard', () => {
  const w = new WL.Wordle({ dict: dictFor('en'), answer: 'CRANE', rng: new Rng(1) });
  assert.equal(w.guess('ABC').error, 'length');
  assert.equal(w.guess('XQZZY').error, 'notWord');
  const r = w.guess('trace');
  assert.ok(r.ok);
  assert.deepEqual(r.marks, ['absent', 'correct', 'correct', 'present', 'correct']);
  assert.equal(w.keyboard.T, 'absent');
  assert.equal(w.keyboard.C, 'present');
  w.guess('CRANE');
  assert.equal(w.keyboard.C, 'correct');
  assert.equal(w.state, 'won');
  assert.equal(w.guess('CRANE').error, 'over');
  assert.ok(w.score() > 0);
});

test('wordle hard mode requires revealed hints', () => {
  const w = new WL.Wordle({ dict: dictFor('en'), rules: 'hard', answer: 'CRANE', rng: new Rng(1) });
  w.guess('TRACE');
  const bad = w.guess('BLOOD');
  assert.equal(bad.error, 'hardMode');
  assert.deepEqual(bad.hint, { type: 'position', letter: 'R', index: 1 });
  const miss = w.guess('BRAKE');
  assert.equal(miss.error, 'hardMode');
  assert.deepEqual(miss.hint, { type: 'missing', letter: 'C' });
  assert.ok(w.guess('GRACE').ok);
  assert.equal(w.guesses.length, 2);
});

test('wordle double board and variants', () => {
  const d = dictFor('sv');
  const w = new WL.Wordle({ dict: d, rules: 'double', rng: new Rng(4) });
  assert.equal(w.answers.length, 2);
  assert.notEqual(w.answers[0], w.answers[1]);
  assert.equal(w.maxGuesses, 7);
  w.guess(w.answers[1]);
  assert.deepEqual(w.solved, [false, true]);
  const r = w.guess(w.answers[0]);
  assert.equal(r.boardMarks[1], null);
  assert.equal(w.state, 'won');
  for (const [rules, len] of [['four', 4], ['six', 6], ['seven', 7]]) {
    for (const lang of LANGS) {
      const g = new WL.Wordle({ dict: dictFor(lang), rules, rng: new Rng(9) });
      assert.equal(g.answer.length, len);
      assert.ok(dictFor(lang).has(g.answer));
    }
  }
});

test('wordle AI (normal and stronger) solves most puzzles in every language', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    for (const diff of ['normal', 'hard', 'super-hard', 'insane']) {
      let solved = 0;
      for (let s = 0; s < 10; s++) {
        const w = new WL.Wordle({ dict, rng: new Rng(`${lang}${s}`) });
        const [res, ms] = timed(() => w.solveWithAI(diff, new Rng(s)));
        note('wordle AI game', ms);
        assert.ok(res.count <= w.maxGuesses);
        for (const g of res.guesses) assert.ok(dict.has(g.word), g.word);
        for (let i = 1; i < res.guesses.length; i++) assert.ok(res.guesses[i].t >= res.guesses[i - 1].t);
        if (res.solved) { solved++; assert.equal(res.guesses.at(-1).word, w.answer); }
      }
      assert.ok(solved >= 8, `${lang} ${diff}: ${solved}/10`);
    }
    // weak solvers still play legal words and are deterministic
    const w = new WL.Wordle({ dict, rng: new Rng(3) });
    assert.deepEqual(w.solveWithAI('super-easy', new Rng(1)), w.solveWithAI('super-easy', new Rng(1)));
  }
  const dbl = new WL.Wordle({ dict: dictFor('en'), rules: 'double', rng: new Rng(2) });
  assert.ok(dbl.solveWithAI('insane', new Rng(2)).solved);
});

// ------------------------------------------------------------------ boggle
test('boggle solve, path rules and scoring on a fixed grid', () => {
  const dict = dictFor('en');
  const b = new BG.Boggle({ dict, grid: [['C', 'A', 'T', 'S'], ['O', 'R', 'E', 'D'], ['G', 'N', 'I', 'P'], ['QU', 'I', 'T', 'E']] });
  const words = new Set(b.solve().map(s => s.word));
  for (const w of ['CAT', 'CATS', 'CAR', 'RED', 'QUIT', 'QUITE', 'TIP', 'ORE']) assert.ok(words.has(w), w);
  assert.ok(!words.has('CATCAT'));
  for (const s of b.solve()) {
    const c = b.check(s.path);
    assert.ok(c.ok, s.word);
    assert.equal(c.word, s.word);
  }
  assert.equal(b.check([[0, 0], [0, 2]]).error, 'adjacent');
  assert.equal(b.check([[0, 0], [0, 1], [0, 0]]).error, 'reuse');
  assert.equal(b.check([[0, 0], [0, 1]]).error, 'short');
  assert.equal(b.check([[0, 0], [9, 9]]).error, 'bounds');
  assert.equal(b.check([[0, 1], [0, 0], [1, 0]]).error, 'notWord');
  assert.equal(b.check('DOG').error, 'noPath');
  const r = b.submit([[0, 0], [0, 1], [0, 2], [0, 3]]);
  assert.deepEqual([r.ok, r.word, r.score], [true, 'CATS', 1]);
  assert.equal(b.submit('cats').error, 'duplicate');
  assert.ok(b.submit('QUITE').ok);
  assert.equal(b.score, 3);
  assert.deepEqual([3, 4, 5, 6, 7, 8, 10].map(n => BG.scoreWord('X'.repeat(n))), [1, 1, 2, 3, 5, 11, 11]);
  assert.equal(BG.scoreWord('ABC', 4), 0);
  b.end();
  assert.equal(b.submit('CAR').error, 'over');
  const duel = BG.duelScore(['CAT', 'CATS', 'QUITE'], ['CAT', 'RED']);
  assert.deepEqual([duel.a, duel.b, duel.common], [3, 1, ['CAT']]);
});

test('boggle grids in every language and size have enough words; AI is sane', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    for (const rules of Object.keys(BG.RULESETS)) {
      const [b, ms] = timed(() => new BG.Boggle({ dict, rules, rng: new Rng(lang + rules) }));
      note('boggle ' + rules, ms);
      assert.equal(b.grid.length, b.rules.size);
      const dice = BG.makeDice(lang, b.rules.size ** 2);
      assert.equal(dice.length, b.rules.size ** 2);
      for (const d of dice) assert.equal(d.length, 6);
      for (const row of b.grid) for (const f of row) assert.ok(f === 'QU' || ALPHABETS[lang].includes(f), f);
      const sol = b.solve();
      assert.ok(sol.length >= b.rules.minWords * 0.75, `${lang} ${rules}: ${sol.length}`);
      for (const s of sol) assert.ok(s.word.length >= b.minLen && dict.has(s.word));
      let prev = -1;
      for (const d of DIFFICULTIES) {
        const ai = b.aiWords(d, new Rng(5));
        for (const a of ai) { assert.ok(a.t > 0 && a.t <= b.timeLimit); assert.ok(sol.some(s => s.word === a.word)); }
        if (d === 'super-easy') prev = ai.length;
        if (d === 'insane') assert.ok(ai.length > prev);
      }
    }
  }
});

// --------------------------------------------------------------- countdown
test('countdown letter picking respects vowel/consonant minimums', () => {
  for (const lang of LANGS) {
    const g = new CD.Countdown({ dict: dictFor(lang), rng: new Rng(1) });
    for (let i = 0; i < 5; i++) assert.ok(g.pick('vowel').ok);
    assert.equal(g.pick('vowel').error, 'tooManyVowels');
    for (let i = 0; i < 4; i++) assert.ok(g.pick('consonant').ok);
    assert.equal(g.pick('consonant').error, 'full');
    assert.equal(g.letters.length, 9);
    for (let s = 0; s < 20; s++) {
      for (const rules of ['classic', 'eight']) {
        const a = new CD.Countdown({ dict: dictFor(lang), rules, rng: new Rng(s) });
        a.auto();
        assert.equal(a.letters.length, a.rules.count);
        assert.ok(a.vowels >= 3 && a.consonants >= 4, a.letters.join(''));
        for (const ch of a.letters) assert.ok(ALPHABETS[lang].includes(ch));
      }
    }
    const decks = CD.makeDecks(lang);
    assert.ok(decks.vowels.every(c => VOWELS[lang].includes(c)));
    assert.ok(decks.consonants.every(c => !VOWELS[lang].includes(c)));
  }
});

test('countdown check uses letter multiplicity; best() is the longest', () => {
  const dict = dictFor('en');
  const g = new CD.Countdown({ dict, letters: 'TRAINSEDP', rng: new Rng(1) });
  assert.deepEqual(g.check('TREAT'), { ok: false, word: 'TREAT', error: 'letters', missing: ['T'] });
  assert.equal(g.check('XYZ').error, 'letters');
  assert.equal(g.check('NIDRA').error, 'notWord');
  assert.deepEqual(g.check('rained'), { ok: true, word: 'RAINED', score: 6 });
  const best = g.best(5);
  assert.equal(best.length, 5);
  for (const w of best) assert.ok(g.check(w).ok, w);
  // brute force: no dictionary word longer than best[0] can be formed
  const have = {};
  for (const ch of g.letters) have[ch] = (have[ch] ?? 0) + 1;
  const formable = w => { const h = { ...have }; for (const ch of w) { if (!h[ch]) return false; h[ch]--; } return true; };
  const longest = dict.words.filter(w => w.length >= 2 && formable(w)).reduce((m, w) => Math.max(m, w.length), 0);
  assert.equal(best[0].length, longest);
  assert.equal(new Set(g.allWords()).size, dict.words.filter(w => w.length >= 2 && formable(w)).length);
  const notReady = new CD.Countdown({ dict, rng: new Rng(2) });
  assert.equal(notReady.check('CAT').error, 'notReady');
  // full use doubles: nine letters -> 18
  const nine = new CD.Countdown({ dict, letters: 'TRAININGS', rng: new Rng(1) });
  assert.equal(nine.check('TRAININGS').score, 18);
});

test('countdown conundrum and AI', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    const [c, ms] = timed(() => new CD.Countdown({ dict, rules: 'conundrum', rng: new Rng(lang) }));
    note('countdown conundrum', ms);
    assert.equal(c.letters.length, 9);
    assert.notEqual(c.letters.join(''), c.solution);
    assert.deepEqual(c.check(c.solution), { ok: true, word: c.solution, score: 10 });
    assert.deepEqual([...c.letters].sort(), [...c.solution].sort());
    const g = new CD.Countdown({ dict, rng: new Rng(3) });
    g.auto();
    const strong = g.aiAnswer('insane', new Rng(1));
    assert.equal(strong.word.length, g.best(1)[0].length);
    for (const d of DIFFICULTIES) {
      const a = g.aiAnswer(d, new Rng(2));
      assert.ok(a.time > 0 && a.time <= g.timeLimit);
      if (a.word) assert.ok(g.check(a.word).ok);
    }
  }
});

// ----------------------------------------------------------------- hangman
test('hangman flow', () => {
  const h = new HM.Hangman({ dict: dictFor('en'), word: 'banana', rng: new Rng(1) });
  assert.deepEqual(h.masked, [null, null, null, null, null, null]);
  const r = h.guess('a');
  assert.deepEqual([r.ok, r.hit, r.count, r.positions], [true, true, 3, [1, 3, 5]]);
  assert.equal(h.guess('A').error, 'repeat');
  assert.equal(h.guess('7').error, 'invalid');
  assert.equal(h.guess('Z').hit, false);
  assert.deepEqual([h.misses, h.lives, h.stage, h.wrong], [1, 9, 1, ['Z']]);
  assert.equal(h.guessWord('BANDNA').correct, false);
  assert.equal(h.misses, 2);
  assert.equal(h.guessWord('BAN').error, 'length');
  assert.ok(h.guessWord('banana').correct);
  assert.equal(h.state, 'won');
  assert.ok(h.score() > 0);

  const l = new HM.Hangman({ dict: dictFor('en'), rules: 'hard', word: 'QUIZ', rng: new Rng(1) });
  for (const ch of 'ABCDEF') l.guess(ch);
  assert.equal(l.state, 'lost');
  assert.equal(l.stage, 10);
  assert.equal(l.guess('Q').error, 'over');
});

test('hangman words by ruleset and AI in every language', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    for (const rules of Object.keys(HM.RULESETS)) {
      const R = HM.RULESETS[rules];
      for (let s = 0; s < 5; s++) {
        const h = new HM.Hangman({ dict, rules, rng: new Rng(s), difficulty: DIFFICULTIES[s] });
        assert.ok(h.length >= R.minLen && h.length <= R.maxLen && dict.has(h.word), h.word);
        assert.equal(h.maxLives, R.lives);
      }
    }
    let solved = 0;
    for (let s = 0; s < 10; s++) {
      const h = new HM.Hangman({ dict, rng: new Rng('h' + s) });
      const res = h.solveWithAI('hard', new Rng(s));
      if (res.solved) solved++;
      assert.equal(h.state, 'playing'); // the player's game is untouched
    }
    assert.ok(solved >= 9, `${lang}: ${solved}`);
  }
});

// -------------------------------------------------------------- word search
test('word search: all words findable by select, grid full', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    for (const rules of Object.keys(WS.RULESETS)) {
      const R = WS.RULESETS[rules];
      const [ws, ms] = timed(() => new WS.WordSearch({ dict, rules, rng: new Rng(lang + rules) }));
      note('wordsearch ' + rules, ms);
      assert.equal(ws.grid.length, R.size);
      for (const row of ws.grid) { assert.equal(row.length, R.size); for (const ch of row) assert.ok(ALPHABETS[lang].includes(ch), ch); }
      assert.ok(ws.words.length >= R.count - 1, `${lang} ${rules}: ${ws.words.length}`);
      for (const w of ws.words) {
        assert.ok(R.dirs.some(([dr, dc]) => dr === w.dr && dc === w.dc));
        assert.equal(w.cells.map(([r, c]) => ws.grid[r][c]).join(''), w.word);
      }
      ws.words.forEach((w, i) => {
        const [a, b] = w.cells[0], [c, d] = w.cells.at(-1);
        const res = i % 2 ? ws.select(a, b, c, d) : ws.select(c, d, a, b);
        assert.ok(res.ok, w.word);
        assert.equal(res.word, w.word);
        assert.equal(ws.select(a, b, c, d).error, 'already');
      });
      assert.ok(ws.done);
      const ai = ws.aiFindTimes('normal', new Rng(1));
      for (let i = 1; i < ai.length; i++) assert.ok(ai[i].t >= ai[i - 1].t);
    }
  }
  const ws = new WS.WordSearch({ dict: dictFor('en'), rng: new Rng(1) });
  assert.equal(ws.select(0, 0, 1, 3).error, 'notLine');
  assert.equal(ws.select(0, 0, 0, 1).ok, ws.words.some(w => w.word.length === 2));
});

// ---------------------------------------------------------------- crossword
function checkCrossword(cw, dict, label) {
  const L = (r, c) => (r >= 0 && c >= 0 && r < cw.rows && c < cw.cols && cw.grid[r][c] ? cw.grid[r][c].answer : '');
  const runs = [];
  for (let r = 0; r < cw.rows; r++) for (let c = 0; c < cw.cols; c++) {
    if (!L(r, c)) continue;
    if (!L(r, c - 1) && L(r, c + 1)) { let w = ''; for (let cc = c; L(r, cc); cc++) w += L(r, cc); runs.push(`across ${r} ${c} ${w}`); }
    if (!L(r - 1, c) && L(r + 1, c)) { let w = ''; for (let rr = r; L(rr, c); rr++) w += L(rr, c); runs.push(`down ${r} ${c} ${w}`); }
  }
  const entries = cw.entries.map(e => `${e.dir} ${e.r} ${e.c} ${e.word}`);
  assert.deepEqual([...entries].sort(), [...runs].sort(), label);
  const words = cw.entries.map(e => e.word);
  assert.equal(new Set(words).size, words.length, label + ' duplicate word');
  for (const e of cw.entries) {
    assert.ok(dict.has(e.word), `${label}: ${e.word}`);
    assert.ok(e.word.length >= 2);
    assert.equal(cw.grid[e.r][e.c].number, e.number);
  }
  // every letter belongs to an entry, everything is connected
  const cells = [];
  cw.grid.forEach((row, r) => row.forEach((g, c) => g && cells.push(r * 1000 + c)));
  const seen = new Set([cells[0]]), q = [cells[0]];
  while (q.length) {
    const k = q.pop(), r = Math.floor(k / 1000), c = k % 1000;
    for (const [dr, dc] of [[0, 1], [1, 0], [0, -1], [-1, 0]]) if (L(r + dr, c + dc) && !seen.has((r + dr) * 1000 + c + dc)) { seen.add((r + dr) * 1000 + c + dc); q.push((r + dr) * 1000 + c + dc); }
  }
  assert.equal(seen.size, cells.length, label + ' not connected');
  for (const k of cells) assert.ok(cw.entries.some(e => e.cells.some(([r, c]) => r * 1000 + c === k)), label + ' orphan cell');
  for (const e of cw.entries) assert.ok(cw.entries.some(o => o !== e && o.cells.some(([r, c]) => e.cells.some(([r2, c2]) => r === r2 && c === c2))), label + ' isolated entry');
}

test('crossword grids are valid, connected and deterministic in every language', () => {
  for (const lang of LANGS) {
    const dict = dictFor(lang);
    for (const rules of Object.keys(CW.RULESETS)) {
      const R = CW.RULESETS[rules];
      for (const [s, diff] of [[1, 'easy'], [2, 'insane']]) {
        const [cw, ms] = timed(() => new CW.Crossword({ dict, rules, rng: new Rng(`${lang}${rules}${s}`), difficulty: diff }));
        note('crossword ' + rules, ms);
        const label = `${lang} ${rules} ${s}`;
        assert.ok(cw.rows <= R.maxSize && cw.cols <= R.maxSize, label);
        assert.ok(cw.entries.length >= Math.min(R.minWords, 6), `${label}: ${cw.entries.length} entries`);
        checkCrossword(cw, dict, label);
        const again = new CW.Crossword({ dict, rules, rng: new Rng(`${lang}${rules}${s}`), difficulty: diff });
        assert.deepEqual(again.toJSON(), cw.toJSON(), label + ' determinism');
      }
    }
  }
});

test('crossword play: set, check, reveal, codeword key', () => {
  const dict = dictFor('en');
  const cw = new CW.Crossword({ dict, rules: 'fillin', rng: new Rng(11), difficulty: 'normal' });
  assert.ok(cw.starter);
  assert.ok(Object.values(cw.wordList).flat().length === cw.entries.length);
  let block = null, open = null, given = null;
  cw.grid.forEach((row, r) => row.forEach((g, c) => { if (!g) block ??= [r, c]; else if (g.given) given ??= [r, c]; else open ??= [r, c]; }));
  if (block) assert.equal(cw.set(...block, 'A').error, 'block');
  assert.equal(cw.set(...given, 'A').error, 'given');
  assert.equal(cw.set(...open, '1').error, 'invalid');
  const ans = cw.grid[open[0]][open[1]].answer;
  const wrong = ans === 'A' ? 'B' : 'A';
  assert.ok(cw.set(...open, wrong.toLowerCase()).ok);
  assert.deepEqual(cw.check(), [open]);
  assert.equal(cw.reveal(...open), ans);
  assert.deepEqual(cw.check(), []);
  assert.equal(cw.isSolved(), false);
  cw.grid.forEach((row, r) => row.forEach((g, c) => g && !g.given && cw.set(r, c, g.answer)));
  assert.ok(cw.isSolved());
  assert.equal(cw.solvedEntries().length, cw.entries.length);

  const code = new CW.Crossword({ dict: dictFor('de'), rules: 'codeword', rng: new Rng(5), difficulty: 'hard' });
  const letters = Object.keys(code.codeKey);
  assert.deepEqual(letters.map(l => code.codes[code.codeKey[l]]), letters);
  assert.deepEqual(new Set(Object.values(code.codeKey)).size, letters.length);
  assert.equal(code.revealedLetters.length, 2);
  let target = null;
  code.grid.forEach((row, r) => row.forEach((g, c) => { if (g && !g.given) target ??= [r, c]; }));
  const n = code.grid[target[0]][target[1]].code;
  const res = code.set(...target, code.codes[n]);
  assert.ok(res.cells.length >= 1);
  for (const [r, c] of res.cells) assert.equal(code.grid[r][c].code, n);
  assert.equal(code.codeLetter(n), code.codes[n]);
  const times = code.aiProgressTimes('normal', new Rng(1));
  assert.equal(times.length, code.entries.length);
  for (let i = 1; i < times.length; i++) assert.ok(times[i].t >= times[i - 1].t);
});

test('generation timings (ms)', t => {
  for (const [k, v] of Object.entries(timings)) {
    const max = Math.max(...v), avg = v.reduce((a, b) => a + b, 0) / v.length;
    t.diagnostic(`${k}: avg ${avg.toFixed(1)} max ${max.toFixed(1)}`);
    assert.ok(max < 1500, `${k} too slow: ${max} ms`);
  }
});
