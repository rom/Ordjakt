// Word Search screen: drag straight lines over the grid; the opponent
// claims words on the same grid as it finds them.
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { WordSearch } from '../games/wordsearch.js';
import { makeView, deferred, floatAt } from './common.js';

const COLORS = ['#f4a261', '#2a9d8f', '#e76f51', '#8ab17d', '#e9c46a', '#9d4edd', '#4cc9f0', '#f15bb5', '#00bbf9', '#fb8500'];

export async function createRound(ctx) {
  const game = new WordSearch({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  const N = game.size;
  const result = deferred();
  const limit = Math.round(60 + game.words.length * 22 * (N / 12));
  const opp = game.aiFindTimes(ctx.difficulty, ctx.rng.fork('opp'), limit * 1.5);
  let destroyed = false, finished = false, oppIdx = 0, you = 0, oppScore = 0;
  const owner = new Map(); // index -> 'you'|'opp'
  const start = performance.now();

  const boardHost = h('div.board-host.ws-board');
  const side = h('aside.side-panel');
  const list = h('div.wordlist');
  const left = h('div.small');
  side.append(h('h4', null, t('ws.find')), list, left);
  ctx.root.append(h('div.play-top'), h('div.play-main', null, boardHost, side), h('div.play-bottom'));
  const view = makeView(ctx, boardHost, {
    rows: N, cols: N, kind: 'paper', straight: true, directions: game.rules.dirs,
    onDragSelect: (cells, done) => { if (done) choose(cells); },
  });
  for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) view.setCell(r, c, { letter: game.grid[r][c], state: 'tile' });

  function drawList() {
    clear(list);
    game.words.forEach((w, i) => list.append(h('span' + (owner.get(i) === 'you' ? '.found' : owner.get(i) === 'opp' ? '.found.opp' : ''), null, w.word)));
    left.textContent = t('ws.left', { n: game.words.length - game.foundCount });
    ctx.hud.setScores(you, oppScore);
  }
  function choose(cells) {
    if (finished || cells.length < 2) return;
    const [a, b] = [cells[0], cells[cells.length - 1]];
    const res = game.select(a[0], a[1], b[0], b[1]);
    if (!res.ok) { if (res.error === 'notWord') ctx.sfx('word_bad'); return; }
    owner.set(res.index, 'you');
    const pts = 10 + res.word.length;
    you += pts;
    view.addStroke(res.cells, COLORS[res.index % COLORS.length]);
    view.animate('glow', res.cells);
    ctx.sfx('found', { combo: game.foundCount });
    floatAt(ctx, view, b[0], b[1], '+' + pts);
    drawList();
    if (game.done) end();
  }
  const iv = setInterval(() => {
    if (destroyed || finished) return;
    const el = (performance.now() - start) / 1000;
    while (oppIdx < opp.length && opp[oppIdx].t <= el) {
      const f = opp[oppIdx++];
      const w = game.words[f.index];
      if (w.found) continue;
      w.found = true;
      owner.set(f.index, 'opp');
      oppScore += 10 + w.word.length;
      view.addStroke(w.cells, 'rgba(230,70,90,.55)');
      ctx.hud.message(t('ws.oppFound', { name: ctx.opponentName, word: w.word }), '', 1200);
      ctx.sfx('pen');
      if (Math.random() < 0.3) ctx.say('mine');
      drawList();
      if (game.done) end();
    }
  }, 250);

  function end() {
    if (finished) return;
    finished = true;
    timer?.stop();
    game.over = true;
    game.words.forEach((w, i) => { if (!owner.has(i)) view.addStroke(w.cells, 'rgba(255,255,255,.25)'); });
    const winner = you > oppScore ? 'player' : you < oppScore ? 'opponent' : 'draw';
    setTimeout(() => result.resolve({ winner, you, opp: oppScore }), 1600);
  }

  drawList();
  view.animate('drop', null, { stagger: 4 });
  ctx.hud.setTurn('player');
  const timer = ctx.timers ? ctx.hud.timer(Math.round(limit * ctx.timeFactor), () => { ctx.hud.message(t('time.up'), 'bad'); end(); }) : null;
  if (ctx.demo) {
    (async () => {
      const order = ctx.rng.shuffle(game.words.map((_, i) => i));
      for (const i of order) {
        await ctx.aiWait(2600);
        if (finished || destroyed) return;
        const w = game.words[i];
        if (w.found) continue;
        choose(w.cells);
      }
    })();
  }

  return {
    result,
    hint() {
      const i = game.words.findIndex((w) => !w.found);
      if (i < 0) return false;
      view.animate('glow', [game.words[i].cells[0]], { duration: 1500 });
      ctx.hud.message(game.words[i].word, 'good', 2000);
      return true;
    },
    setView: (m) => view.setMode(m),
    resetCamera: () => view.resetCamera?.(),
    destroy() { destroyed = true; clearInterval(iv); timer?.stop(); view.destroy(); },
  };
}
