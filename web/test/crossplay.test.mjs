// node --test web/test/crossplay.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { Dict } from '../js/core/dict.js';
import { Rng } from '../js/core/rng.js';
import { ALPHABETS, LANGS } from '../js/core/alphabet.js';
import { Crossplay, RULESETS, TILESETS, LAYOUTS, expandLayout, randomLayout, makeBag, DIFFICULTIES } from '../js/games/crossplay.js';

const wordsDir = fileURLToPath(new URL('../words/', import.meta.url));
const dicts = {};
const dictFor = lang => (dicts[lang] ??= Dict.fromText(lang, readFileSync(wordsDir + lang + '.txt', 'utf8')));

// tiny English dictionary for hand-computed scoring
const TINY = Dict.fromText('en', ['CAT', 'CATS', 'TO', 'NO', 'AN', 'AT', 'RETAINS', 'QI', 'ZA', 'OX'].join('\n'));
function tinyGame(racks, opts = {}) {
  const g = new Crossplay({ dict: TINY, rules: 'classic', rng: new Rng(7), ...opts });
  racks.forEach((r, p) => g.setRack(p, r));
  return g;
}
const row = (r, c0, word, blanks = []) => [...word].map((l, i) => ({ r, c: c0 + i, letter: l, blank: blanks.includes(i) }));

// ------------------------------------------------------------------ layouts
test('layouts are sized and 8-fold symmetric with the start in the centre', () => {
  const boards = Object.values(RULESETS).map(rs => {
    const g = new Crossplay({ dict: TINY, rules: rs.id, rng: new Rng(3) });
    return [rs, g];
  });
  for (const [rs, g] of boards) {
    const N = rs.size;
    assert.equal(g.size, N);
    assert.equal(g.premium.length, N);
    for (const r of g.premium) assert.equal(r.length, N);
    const m = (N - 1) / 2;
    assert.equal(g.premium[m][m], 'ST', rs.id);
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const p = g.premium[r][c];
      assert.equal(p, g.premium[N - 1 - r][c], `${rs.id} vertical ${r},${c}`);
      assert.equal(p, g.premium[r][N - 1 - c], `${rs.id} horizontal ${r},${c}`);
      assert.equal(p, g.premium[c][r], `${rs.id} diagonal ${r},${c}`);
      if (p === 'ST') assert.ok(r === m && c === m);
    }
    assert.equal(g.layoutRows.length, N);
  }
  assert.equal(RULESETS.super.size, 21);
  assert.equal(RULESETS.mini.size, 11);
  for (const rs of Object.values(RULESETS)) {
    assert.equal(rs.nameKey, `rules.crossplay.${rs.id}.name`);
    assert.equal(rs.descKey, `rules.crossplay.${rs.id}.desc`);
  }
});

test('classic layout is the traditional board', () => {
  const rows = expandLayout(LAYOUTS.classic);
  assert.deepEqual(rows, [
    'T..d...T...d..T', '.D...t...t...D.', '..D...d.d...D..', 'd..D...d...D..d', '....D.....D....',
    '.t...t...t...t.', '..d...d.d...d..', 'T..d...S...d..T', '..d...d.d...d..', '.t...t...t...t.',
    '....D.....D....', 'd..D...d...D..d', '..D...d.d...D..', '.D...t...t...D.', 'T..d...T...d..T']);
  const count = ch => rows.join('').split(ch).length - 1;
  assert.deepEqual([count('T'), count('D'), count('t'), count('d'), count('S')], [8, 16, 12, 24, 1]);
  // super has quadruple squares
  const sup = expandLayout(LAYOUTS.super).join('');
  assert.ok(sup.includes('Q') && sup.includes('q'));
  // feud and alfa differ from classic
  assert.notDeepEqual(expandLayout(LAYOUTS.feud), rows);
  assert.notDeepEqual(expandLayout(LAYOUTS.alfa), rows);
});

test('random layouts are symmetric, seeded and saved', () => {
  const a = randomLayout(new Rng(11)), b = randomLayout(new Rng(11)), c = randomLayout(new Rng(12));
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
  const g = new Crossplay({ dict: TINY, rules: 'random', rng: new Rng(5) });
  const flat = g.layoutRows.join('');
  for (const ch of 'TDtd') assert.ok(flat.includes(ch), 'has ' + ch);
  const h = Crossplay.fromJSON(JSON.parse(JSON.stringify(g)), { dict: TINY });
  assert.deepEqual(h.premium, g.premium);
});

// ------------------------------------------------------------------ tiles
test('tile sets: counts, blanks and letters match the alphabets', () => {
  const expect = { en: 100, sv: 100, de: 102, it: 120 };
  for (const lang of LANGS) {
    const ts = TILESETS[lang];
    const total = Object.values(ts).reduce((s, [n]) => s + n, 0);
    assert.equal(total, expect[lang], lang);
    assert.deepEqual(ts['?'], [2, 0]);
    for (const l of Object.keys(ts)) if (l !== '?') assert.ok(ALPHABETS[lang].includes(l), `${lang} ${l}`);
    for (const [l, [n, v]] of Object.entries(ts)) { assert.ok(n >= 1); if (l !== '?') assert.ok(v >= 1); }
    assert.equal(makeBag(lang, 2).length, 2 * expect[lang]);
    const half = makeBag(lang, 0.5).length;
    assert.ok(half > expect[lang] * 0.45 && half < expect[lang] * 0.65, `${lang} mini bag ${half}`);
  }
  assert.ok(!('J' in TILESETS.it) && !('K' in TILESETS.it) && !('W' in TILESETS.it) && !('X' in TILESETS.it) && !('Y' in TILESETS.it));
  for (const l of 'ÅÄÖ') assert.ok(l in TILESETS.sv);
  for (const l of 'ÄÖÜ') assert.ok(l in TILESETS.de);
  assert.equal(TILESETS.en.Q[1], 10);
  assert.equal(TILESETS.en.E[0], 12);
});

test('new game deals full racks from the bag', () => {
  const g = new Crossplay({ dict: dictFor('sv'), rules: 'classic', rng: new Rng(1), players: 4 });
  assert.equal(g.racks.length, 4);
  for (const r of g.racks) assert.equal(r.length, 7);
  assert.equal(g.bagCount, 100 - 28);
  assert.deepEqual(g.scores, [0, 0, 0, 0]);
  assert.equal(g.current, 0);
  assert.equal(g.over, false);
  assert.equal(g.winner, null);
  const s = new Crossplay({ dict: dictFor('en'), rules: 'super', rng: new Rng(1) });
  assert.equal(s.bagCount, 200 - 14);
});

// ------------------------------------------------------------------ scoring
test('scoring: start square, premiums only once, cross words, blanks, bingo', () => {
  const g = tinyGame(['CATNSXX', 'OQ?ZXXX']);
  // CAT across the centre (7,6..8): (3+1+1) x2 (start square is DW in classic)
  let r = g.play(row(7, 6, 'CAT'));
  assert.ok(r.ok, r.error);
  assert.equal(r.score, 10);
  assert.deepEqual(r.words.map(w => w.word), ['CAT']);
  assert.equal(g.current, 1);
  g.setRack(1, 'OQ?ZXXX');
  // O on (8,8) DL under T: TO = 1 + 1x2 = 3
  r = g.play([{ r: 8, c: 8, letter: 'O' }]);
  assert.ok(r.ok, r.error);
  assert.equal(r.score, 3);
  assert.equal(r.main, 'TO');
  g.setRack(0, 'NXXXXXX');
  // N on (8,7): NO across (O's DL already used) = 2, AN down = 2
  r = g.validate([{ r: 8, c: 7, letter: 'N' }]);
  assert.ok(r.ok, r.error);
  assert.deepEqual(r.words.map(w => [w.word, w.score]).sort(), [['AN', 2], ['NO', 2]]);
  assert.equal(r.score, 4);
  assert.deepEqual(g.previewScore([{ r: 8, c: 7, letter: 'N' }]).score, 4);
  g.play([{ r: 8, c: 7, letter: 'N' }]);
  g.setRack(1, '?XXXXXX');
  // blank as S: CATS = 3+1+1+0
  r = g.play([{ r: 7, c: 9, letter: 'S', blank: true }]);
  assert.ok(r.ok, r.error);
  assert.equal(r.score, 5);
  assert.equal(g.board[7][9].blank, true);
  assert.equal(g.board[7][9].value, 0);
  assert.equal(g.board[7][9].by, 1);
  assert.deepEqual(g.scores, [14, 8]);
  assert.equal(g.log.length, 4);
  assert.deepEqual(g.log.map(e => e.type), ['play', 'play', 'play', 'play']);

  // bingo: RETAINS over the centre = 7 x2 + 50
  const b = tinyGame(['RETAINS', 'XXXXXXX']);
  r = b.play(row(7, 4, 'RETAINS'));
  assert.ok(r.ok);
  assert.equal(r.bingo, true);
  assert.equal(r.score, 64);
  // feud: centre square has no multiplier, bingo 40
  const f = tinyGame(['RETAINS', 'XXXXXXX'], { rules: 'feud' });
  r = f.validate(row(7, 4, 'RETAINS'));
  // feud row 7: 'T..d...S...d..T' -> cols 4..10 plain except start
  assert.equal(r.score, 7 + 40);
  // letter and word premiums on new tiles: CAT down from (3,3) DW? use classic (7,3) DL with first move
  const d = tinyGame(['CATSXXX', 'XXXXXXX']);
  r = d.validate(row(7, 3, 'CATS').concat([]));
  assert.equal(r.error, 'firstCenter');
  r = d.validate(row(7, 4, 'CATS'));
  assert.equal(r.score, (3 + 1 + 1 + 1) * 2);
});

test('validation errors', () => {
  const g = tinyGame(['CATSNOX', 'CATSNOX']);
  const err = pl => g.validate(pl).error;
  assert.equal(err([]), 'empty');
  assert.equal(err(undefined), 'empty');
  assert.equal(err([{ r: 7, c: 15, letter: 'C' }]), 'outOfBounds');
  assert.equal(err([{ r: -1, c: 0, letter: 'C' }]), 'outOfBounds');
  assert.equal(err([{ r: 7, c: 7, letter: 'C' }, { r: 7, c: 7, letter: 'A' }]), 'duplicate');
  assert.equal(err([{ r: 7, c: 7, letter: '1' }]), 'badLetter');
  assert.equal(err([{ r: 7, c: 7, letter: 'Z' }]), 'notInRack');
  assert.equal(err([{ r: 7, c: 7, letter: 'C', blank: true }]), 'notInRack');
  assert.equal(err([{ r: 7, c: 7, letter: 'C' }, { r: 8, c: 8, letter: 'A' }]), 'notLine');
  assert.equal(err([{ r: 7, c: 6, letter: 'C' }, { r: 7, c: 8, letter: 'A' }]), 'gap');
  assert.equal(err(row(6, 6, 'CAT')), 'firstCenter');
  assert.equal(err([{ r: 7, c: 7, letter: 'C' }]), 'tooShort');
  const bad = g.validate(row(7, 6, 'TAC'));
  assert.equal(bad.error, 'invalidWord');
  assert.deepEqual(bad.bad, ['TAC']);
  assert.equal(bad.score, 10); // score still previewed
  assert.ok(g.play(row(7, 6, 'CAT')).ok);
  assert.equal(err([{ r: 7, c: 7, letter: 'S' }]), 'occupied');
  assert.equal(err(row(2, 2, 'NO')), 'notConnected');
  assert.equal(err([{ r: 6, c: 6, letter: 'O' }, { r: 6, c: 7, letter: 'X' }]), 'invalidWord'); // OX ok, OC / XA not
  const r = g.validate([{ r: 6, c: 6, letter: 'O' }, { r: 6, c: 7, letter: 'X' }]);
  assert.deepEqual(r.bad.sort(), ['OC', 'XA']);
  // gap filled by an existing tile is fine: C A T + S
  assert.ok(g.validate([{ r: 7, c: 9, letter: 'S' }]).ok);
  // play() refuses invalid moves and leaves the state unchanged
  const before = JSON.stringify(g);
  assert.equal(g.play(row(2, 2, 'NO')).ok, false);
  assert.equal(JSON.stringify(g), before);
  // game over
  g.resign();
  assert.equal(err([{ r: 7, c: 9, letter: 'S' }]), 'gameOver');
  assert.equal(g.pass().error, 'gameOver');
});

test('exchange and pass', () => {
  const g = new Crossplay({ dict: dictFor('en'), rules: 'classic', rng: new Rng(9) });
  const bag = g.bagCount;
  assert.equal(g.exchange([]).error, 'badIndex');
  assert.equal(g.exchange([7]).error, 'badIndex');
  const r = g.exchange([0, 1, 2]);
  assert.ok(r.ok);
  assert.equal(r.count, 3);
  assert.equal(g.bagCount, bag);
  assert.equal(g.racks[0].length, 7);
  assert.equal(g.current, 1);
  assert.ok(g.pass().ok);
  assert.equal(g.current, 0);
  g.bag.length = 6;
  assert.equal(g.exchange([0]).error, 'bagLow');
  assert.deepEqual(g.log.map(e => e.type), ['exchange', 'pass']);
});

test('end: going out scores the other racks; six scoreless turns end the game', () => {
  const g = tinyGame(['CAT', 'QZ']);
  g.bag.length = 0;
  const r = g.play(row(7, 6, 'CAT'));
  assert.ok(r.ok);
  assert.equal(g.over, true);
  assert.deepEqual(g.scores, [10 + 20, -20]);
  assert.equal(g.winner, 0);
  assert.equal(g.log.at(-1).type, 'end');
  assert.equal(g.log.at(-1).reason, 'out');

  const h = tinyGame(['CAT', 'QZ']);
  for (let i = 0; i < 6; i++) { assert.equal(h.over, false); h.pass(); }
  assert.equal(h.over, true);
  assert.deepEqual(h.scores, [-5, -20]);
  assert.equal(h.winner, 0);
  assert.equal(h.log.at(-1).reason, 'scoreless');

  const t = tinyGame(['CA', 'AC']);
  for (let i = 0; i < 6; i++) t.pass();
  assert.equal(t.winner, -1);
});

// ------------------------------------------------------------------ generator
const key = pl => pl.map(p => `${p.r},${p.c},${p.letter}${p.blank ? '*' : ''}`).sort().join(' ');

function bruteForce(g, player) {
  const N = g.size, A = g.dict.alphabet;
  const rack = g.racks[player].map(t => (t.blank ? '?' : t.letter));
  const found = new Map();
  const perms = (items, k) => {
    if (k === 0) return [[]];
    const out = [];
    items.forEach((it, i) => { for (const rest of perms(items.filter((_, j) => j !== i), k - 1)) out.push([it, ...rest]); });
    return out;
  };
  for (const dir of [0, 1]) for (let line = 0; line < N; line++) for (let s = 0; s < N; s++) {
    const squares = [];
    for (let k = s; k < N && squares.length < rack.length; k++) {
      const [r, c] = dir ? [k, line] : [line, k];
      if (g.board[r][c]) { if (squares.length === 0) break; continue; }
      squares.push([r, c]);
      for (const perm of perms(rack, squares.length)) {
        let fills = [[]];
        for (const l of perm) {
          const opts = l === '?' ? [...A].map(a => [a, true]) : [[l, false]];
          fills = fills.flatMap(f => opts.map(x => [...f, x]));
        }
        for (const f of fills) {
          const pl = squares.map(([rr, cc], i) => ({ r: rr, c: cc, letter: f[i][0], blank: f[i][1] }));
          const v = g.validate(pl, player);
          if (v.ok) found.set(key(pl), v.score);
        }
      }
    }
  }
  return found;
}

test('move generator finds exactly the legal moves (brute force comparison)', () => {
  const en = dictFor('en');
  const g = new Crossplay({ dict: en, rules: 'classic', rng: new Rng(21) });
  // a few real moves to get a position
  for (let i = 0; i < 4; i++) g.apply(g.aiMove('hard', new Rng(i)));
  for (const rack of ['ESTR', 'AI?']) {
    g.setRack(g.current, rack);
    const moves = g.bestMoves(g.current);
    const gen = new Map(moves.map(m => [key(m.placements), m.score]));
    assert.equal(gen.size, moves.length, 'no duplicates');
    const ref = bruteForce(g, g.current);
    assert.equal(gen.size, ref.size, rack);
    for (const [k, s] of ref) assert.equal(gen.get(k), s, k);
    for (let i = 1; i < moves.length; i++) assert.ok(moves[i - 1].score >= moves[i].score);
  }
});

test('empty board: every rack word over the centre, both directions', () => {
  const en = dictFor('en');
  const g = new Crossplay({ dict: en, rules: 'classic', rng: new Rng(1) });
  g.setRack(0, 'AEINRST');
  const rackCount = {};
  for (const l of 'AEINRST') rackCount[l] = (rackCount[l] || 0) + 1;
  let expected = 0;
  for (const w of en.words) {
    if (w.length < 2 || w.length > 7) continue;
    const c = { ...rackCount };
    if ([...w].every(l => c[l]-- > 0)) expected += 2 * w.length;
  }
  const moves = g.bestMoves(0);
  assert.equal(moves.length, expected);
  for (const m of moves.slice(0, 50)) {
    const v = g.validate(m.placements);
    assert.ok(v.ok);
    assert.equal(v.score, m.score);
    assert.deepEqual(v.words.map(w => w.word), m.words);
  }
  assert.equal(g.hint().score, moves[0].score);
});

test('bestMoves options: limit, maxRank, leave', () => {
  const de = dictFor('de');
  const g = new Crossplay({ dict: de, rules: 'classic', rng: new Rng(4) });
  const all = g.bestMoves(0);
  const top = g.bestMoves(0, { limit: 5 });
  assert.equal(top.length, Math.min(5, all.length));
  assert.deepEqual(top.map(m => m.score), all.slice(0, 5).map(m => m.score));
  const common = g.bestMoves(0, { maxRank: 2000 });
  for (const m of common) for (const w of m.words) assert.ok(de.rank(w) <= 2000, w);
  assert.ok(common.length <= all.length);
  for (const m of all.slice(0, 20)) assert.equal(m.leave.length, 7 - m.placements.length);
  const noisy = g.bestMoves(0, { limit: 10, randomness: 0.5, rng: new Rng(3) });
  assert.equal(noisy.length, Math.min(10, all.length));
});

test('every AI difficulty returns a legal action', () => {
  for (const lang of LANGS) {
    const g = new Crossplay({ dict: dictFor(lang), rules: 'classic', rng: new Rng(100) });
    let i = 0;
    while (!g.over && i < 24) {
      const diff = DIFFICULTIES[i % 6];
      const mv = g.aiMove(diff, new Rng(i));
      assert.ok(['play', 'exchange', 'pass'].includes(mv.type));
      if (mv.type === 'play') {
        const v = g.validate(mv.placements);
        assert.ok(v.ok, `${lang} ${diff} ${v.error} ${v.bad}`);
        assert.equal(v.score, mv.score);
      }
      assert.ok(g.apply(mv).ok);
      i++;
    }
  }
});

test('insane AI stays fast on a 21x21 board', () => {
  const g = new Crossplay({ dict: dictFor('sv'), rules: 'super', rng: new Rng(8) });
  let worst = 0;
  for (let i = 0; i < 16 && !g.over; i++) {
    const t = performance.now();
    const mv = g.aiMove('insane', new Rng(i));
    worst = Math.max(worst, performance.now() - t);
    g.apply(mv);
  }
  assert.ok(worst < 1000, `worst ${worst} ms`);
});

// ------------------------------------------------------------------ full games
function checkConsistency(g, rules, lang) {
  const total = makeBag(lang, rules.bagScale).length;
  let onBoard = 0;
  for (const r of g.board) for (const t of r) if (t) onBoard++;
  const inRacks = g.racks.reduce((s, r) => s + r.length, 0);
  assert.equal(onBoard + inRacks + g.bagCount, total, 'tiles conserved');
  const sums = Array(g.players).fill(0);
  for (const e of g.log) {
    if (e.type === 'play') sums[e.player] += e.score;
    if (e.type === 'end') e.adjust.forEach((a, p) => { sums[p] += a; });
  }
  assert.deepEqual(sums, g.scores, 'scores = sum of log');
}

for (const lang of LANGS) {
  test(`full AI games in ${lang} for every rule set`, () => {
    const dict = dictFor(lang);
    for (const rs of Object.values(RULESETS)) {
      const g = new Crossplay({ dict, rules: rs.id, rng: new Rng(lang + rs.id) });
      const diffs = ['hard', 'super-hard'];
      const R = new Rng(1);
      let n = 0;
      while (!g.over) {
        const mv = g.aiMove(diffs[g.current], R);
        if (mv.type === 'play') assert.ok(g.validate(mv.placements).ok);
        const res = g.apply(mv);
        assert.ok(res.ok, `${lang} ${rs.id} ${res.error}`);
        assert.ok(++n < 400, 'game ends');
      }
      assert.ok(g.winner !== null);
      assert.ok(g.log.some(e => e.type === 'play'));
      checkConsistency(g, rs, lang);
    }
  });
}

test('3 and 4 player games end and stay consistent', () => {
  for (const players of [3, 4]) {
    const g = new Crossplay({ dict: dictFor('it'), rules: 'mini', rng: new Rng(players), players });
    while (!g.over) g.apply(g.aiMove('normal', g.rng));
    checkConsistency(g, RULESETS.mini, 'it');
  }
});

// ------------------------------------------------------------------ persistence & determinism
test('JSON round trip resumes identically', () => {
  const dict = dictFor('sv');
  const g = new Crossplay({ dict, rules: 'classic', rng: new Rng(77) });
  for (let i = 0; i < 6; i++) g.apply(g.aiMove('hard', new Rng(i)));
  const json = JSON.stringify(g);
  const h = Crossplay.fromJSON(JSON.parse(json), { dict });
  assert.equal(JSON.stringify(h), json);
  assert.deepEqual(h.board, g.board);
  assert.deepEqual(h.racks, g.racks);
  assert.equal(h.size, g.size);
  // both continue the same way (bag order and rng state restored)
  for (let i = 0; i < 6 && !g.over; i++) {
    g.apply(g.aiMove('normal', new Rng(50 + i)));
    h.apply(h.aiMove('normal', new Rng(50 + i)));
    if (i % 2) { g.exchange([0]); h.exchange([0]); }
  }
  assert.equal(JSON.stringify(h), JSON.stringify(g));
  assert.throws(() => Crossplay.fromJSON(json, { dict: dictFor('en') }));
});

test('seeded games are deterministic', () => {
  const run = seed => {
    const g = new Crossplay({ dict: dictFor('de'), rules: 'feud', rng: new Rng(seed) });
    const R = new Rng(seed + 1);
    while (!g.over) g.apply(g.aiMove('normal', R));
    return JSON.stringify(g);
  };
  assert.equal(run(5), run(5));
  assert.notEqual(run(5), run(6));
});
