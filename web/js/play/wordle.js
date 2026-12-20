// Word Guess (Wordle) screen: rows of flip tiles, on-screen keyboard; the
// opponent solves the same word in parallel (shown as coloured squares).
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { Wordle } from '../games/wordle.js';
import { makeView, createKeyboard, deferred } from './common.js';

export async function createRound(ctx) {
  const game = new Wordle({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  const L = game.length, G = game.maxGuesses, B = game.boards;
  const ai = game.solveWithAI(ctx.difficulty, ctx.rng.fork('opp'));
  const result = deferred();
  let destroyed = false, busy = false, typed = '', timer = null, start = performance.now();
  let oppShown = 0, oppTimer = null, finished = false;

  // ---- layout
  const boardsEl = h('div.wd-boards');
  const views = [];
  for (let b = 0; b < B; b++) {
    const host = h('div.board-host.wd-board', { style: { aspectRatio: `${L} / ${G}`, height: B > 1 ? 'min(100%, 56vh)' : 'min(100%, 62vh)', width: 'auto' } });
    boardsEl.append(host);
    views.push(makeView(ctx, host, { rows: G, cols: L, kind: 'keys', maxCell: 92 }));
  }
  const side = h('aside.side-panel.wd-side');
  const oppHost = h('div.board-host.wd-opp', { style: { aspectRatio: `${L} / ${G}`, width: '100%' } });
  side.append(h('h4', null, ctx.opponentName), oppHost);
  const oppView = makeView(ctx, oppHost, { rows: G, cols: L, kind: 'keys', maxCell: 26 });
  const kbHost = h('div.kb-host');
  ctx.root.append(h('div.play-top'), h('div.play-main', null, boardsEl, side), h('div.play-bottom', null, kbHost));
  const kb = createKeyboard(kbHost, ctx.lang, (k) => onKey(k));

  const row = () => game.guesses.length;
  function drawTyped() {
    for (let b = 0; b < B; b++) {
      if (game.solved[b]) continue;
      for (let c = 0; c < L; c++) views[b].setCell(row(), c, { letter: typed[c] || '', state: typed[c] ? 'pending' : 'empty' });
    }
  }

  function onKey(k) {
    if (busy || finished || ctx.demo) return;
    if (k === 'ENTER') return submit();
    if (k === 'DEL') { typed = typed.slice(0, -1); drawTyped(); ctx.sfx('key'); return; }
    if (typed.length < L && ctx.dict.alphabet.includes(k)) {
      typed += k; drawTyped(); ctx.sfx('key');
      for (let b = 0; b < B; b++) if (!game.solved[b]) views[b].animate('pop', [[row(), typed.length - 1]], { duration: 120 });
    }
  }

  async function submit(word = typed) {
    if (busy || finished) return;
    if (word.length < L) { shakeRow(); ctx.hud.message(t('wd.short'), 'bad'); return; }
    const res = game.guess(word);
    if (!res.ok) {
      shakeRow();
      ctx.sfx('word_bad');
      ctx.hud.message(res.error === 'hardMode' ? t('wd.hard', { hint: res.hint ?? '' }) : t('wd.notWord'), 'bad');
      return;
    }
    busy = true;
    const r = game.guesses.length - 1;
    typed = '';
    await Promise.all(res.boardMarks.map(async (marks, b) => {
      if (!marks) return;
      for (let c = 0; c < L; c++) views[b].setCell(r, c, { letter: word[c], state: marks[c] });
      for (let c = 0; c < L; c++) { ctx.sfx('flip'); await views[b].animate('flip', [[r, c]], { duration: 320 }); }
    }));
    for (const [ch, st] of Object.entries(game.keyboard)) kb.mark(ch, st);
    res.boardMarks.forEach((m, b) => { if (m && m.every((x) => x === 'correct')) { views[b].animate('wave', rowCells(r)); ctx.sfx('found'); } });
    ctx.hud.setScores(game.guesses.length, oppShown);
    busy = false;
    if (game.state !== 'playing') return end();
    drawTyped();
    if (ctx.demo) autoGuess();
  }
  const rowCells = (r) => Array.from({ length: L }, (_, c) => [r, c]);
  function shakeRow() { ctx.sfx('error'); for (let b = 0; b < B; b++) if (!game.solved[b]) views[b].animate('shake', rowCells(row())); }

  // ---- opponent progress: reveal its guesses as coloured squares over time
  function tickOpp() {
    if (destroyed || finished) return;
    const el = (performance.now() - start) / 1000;
    while (oppShown < ai.guesses.length && ai.guesses[oppShown].t <= el) {
      const g = ai.guesses[oppShown];
      const marks = g.boardMarks.find(Boolean) || g.marks;
      for (let c = 0; c < L; c++) oppView.setCell(oppShown, c, { letter: '', state: marks[c] });
      oppView.animate('flip', rowCells(oppShown), { duration: 250 });
      oppShown++;
      ctx.sfx('flip', { volume: 0.4 });
      if (oppShown === ai.guesses.length) {
        if (ai.solved) { ctx.hud.message(t('wd.oppSolved', { name: ctx.opponentName, n: ai.count }), '', 2200); ctx.say('mine'); }
        else ctx.hud.message(t('wd.oppFailed', { name: ctx.opponentName }), '', 2000);
      }
      ctx.hud.setScores(game.guesses.length, oppShown);
    }
  }
  oppTimer = setInterval(tickOpp, 250);

  function end(timeUp = false) {
    if (finished) return;
    finished = true;
    timer?.stop();
    const youTime = (performance.now() - start) / 1000;
    const youSolved = game.state === 'won' && !timeUp;
    // reveal the opponent's full result
    while (oppShown < ai.guesses.length) { const g = ai.guesses[oppShown]; const m = g.boardMarks.find(Boolean) || g.marks; for (let c = 0; c < L; c++) oppView.setCell(oppShown, c, { state: m[c] }); oppShown++; }
    let winner;
    if (youSolved && !ai.solved) winner = 'player';
    else if (!youSolved && ai.solved) winner = 'opponent';
    else if (!youSolved && !ai.solved) winner = 'draw';
    else if (game.guesses.length !== ai.count) winner = game.guesses.length < ai.count ? 'player' : 'opponent';
    else winner = youTime <= ai.time ? 'player' : 'opponent';
    if (youSolved) { ctx.hud.message(t('wd.solved', { n: game.guesses.length }), 'good big', 2200); ctx.sfx('win'); }
    else { ctx.hud.message(t('wd.answer', { word: game.answers.join(' · ') }), 'bad big', 3500); ctx.sfx('lose'); }
    const you = youSolved ? (G - game.guesses.length + 1) * 10 * B : 0;
    const opp = ai.solved ? (G - ai.count + 1) * 10 * B : 0;
    setTimeout(() => result.resolve({ winner, you, opp, detail: t('wd.answer', { word: game.answers.join(' · ') }) }), 2400);
  }

  // ---- demo: the computer types for the player
  const demoSolver = ctx.demo ? game.aiSolver('hard', ctx.rng.fork('demo')) : null;
  async function autoGuess() {
    await ctx.aiWait(1200);
    if (destroyed || finished) return;
    const w = demoSolver.next(game.guesses.map((g) => ({ word: g.word, marks: g.marks, boardMarks: g.boardMarks })));
    for (const ch of w) { typed += ch; drawTyped(); ctx.sfx('key'); await sleep(140); }
    await submit(w);
  }

  drawTyped();
  if (ctx.timers) {
    const secs = Math.round((60 + 30 * G) * (L / 5) * ctx.timeFactor);
    timer = ctx.hud.timer(secs, () => { ctx.hud.message(t('time.up'), 'bad'); end(true); });
  }
  ctx.hud.setTurn('player');
  if (ctx.demo) autoGuess();

  return {
    result,
    key(ev, action, letter) {
      if (action === 'submit') { onKey('ENTER'); return true; }
      if (action === 'erase') { onKey('DEL'); return true; }
      if (letter) { onKey(letter); return true; }
      return false;
    },
    hint() {
      if (finished || busy) return false;
      const b = game.solved.findIndex((s) => !s);
      const ans = game.answers[b];
      const known = new Set();
      for (const g of game.guesses) (g.boardMarks[b] || []).forEach((m, i) => { if (m === 'correct') known.add(i); });
      const free = [...Array(L).keys()].filter((i) => !known.has(i));
      if (!free.length) return false;
      const i = ctx.rng.pick(free);
      ctx.hud.message(`${i + 1}: ${ans[i]}`, 'good big', 3000);
      kb.mark(ans[i], 'correct');
      return true;
    },
    setView: (m) => { views.forEach((v) => v.setMode(m)); },
    resetCamera: () => views.forEach((v) => v.resetCamera?.()),
    pause() {}, resume() {},
    destroy() { destroyed = true; clearInterval(oppTimer); timer?.stop(); views.forEach((v) => v.destroy()); oppView.destroy(); },
  };
}
