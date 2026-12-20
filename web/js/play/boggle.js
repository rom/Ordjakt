// Letter Grid (Boggle) screen: drag across neighbouring dice; the opponent
// finds words in the same grid on its own clock.
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { Boggle } from '../games/boggle.js';
import { makeView, deferred, floatAt } from './common.js';

export async function createRound(ctx) {
  const game = new Boggle({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  const N = game.size;
  const timeLimit = Math.round(game.timeLimit * (ctx.timers ? ctx.timeFactor : 1.5));
  const oppWords = game.aiWords(ctx.difficulty, ctx.rng.fork('opp')).map((w) => ({ ...w, t: w.t * timeLimit / game.timeLimit }));
  const result = deferred();
  let destroyed = false, finished = false, path = [], oppFound = [], oppIdx = 0;
  const start = performance.now();
  const bonus = 1 + ctx.power / 100;
  let you = 0, opp = 0;

  const boardHost = h('div.board-host.bg-board');
  const side = h('aside.side-panel');
  const mine = h('div.wordlist');
  const theirs = h('div.wordlist');
  side.append(h('h4', null, t('bg.yourWords')), mine, h('h4', null, t('bg.oppWords', { name: ctx.opponentName })), theirs);
  const current = h('div.answer-row', { 'data-placeholder': t('bg.prompt') }, '');
  ctx.root.append(h('div.play-top', null, current), h('div.play-main', null, boardHost, side), h('div.play-bottom'));
  const view = makeView(ctx, boardHost, {
    rows: N, cols: N, kind: 'dice', adjacent: true,
    onDragSelect: (cells, done) => { path = cells; showPath(); if (done) submit(); },
    onCell: (r, c) => tapCell(r, c),
  });
  function draw() {
    const sel = new Set(path.map(([r, c]) => r + ',' + c));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) view.setCell(r, c, { letter: game.grid[r][c], state: sel.has(r + ',' + c) ? 'selected' : 'tile' });
  }
  function showPath() {
    current.textContent = path.map(([r, c]) => game.grid[r][c]).join('');
    current.classList.remove('bad');
    draw();
    if (path.length) ctx.sfx('tile_pick', { pitch: path.length });
  }
  function tapCell(r, c) {
    if (finished || ctx.demo) return;
    const last = path[path.length - 1];
    if (last && last[0] === r && last[1] === c) { submit(); return; }
    if (path.some(([a, b]) => a === r && b === c)) { path = []; showPath(); return; }
    if (last && Math.max(Math.abs(last[0] - r), Math.abs(last[1] - c)) !== 1) path = [];
    path.push([r, c]);
    showPath();
  }
  function submit(p = path) {
    if (finished || !p.length) return;
    const res = game.submit(p);
    if (res.ok) {
      const pts = Math.round(res.score * bonus);
      you += pts;
      mine.prepend(h('span', null, res.word));
      ctx.sfx('found', { combo: Math.min(8, res.word.length - 2) });
      view.animate('glow', p);
      const [r, c] = p[p.length - 1];
      floatAt(ctx, view, r, c, '+' + pts);
      if (res.word.length >= 7) ctx.say('good');
    } else {
      ctx.sfx('word_bad');
      current.classList.add('bad');
      const msg = { duplicate: 'bg.already', short: 'bg.tooShort', notWord: 'bg.notWord' }[res.error];
      if (msg && p.length > 1) ctx.hud.message(t(msg), 'bad', 900);
    }
    ctx.hud.setScores(you, opp);
    path = [];
    setTimeout(() => { if (!destroyed) { current.textContent = ''; draw(); } }, 250);
  }
  function tick() {
    if (destroyed || finished) return;
    const el = (performance.now() - start) / 1000;
    while (oppIdx < oppWords.length && oppWords[oppIdx].t <= el) {
      const w = oppWords[oppIdx++];
      oppFound.push(w);
      opp += w.score;
      theirs.prepend(h('span.opp', null, w.word));
      if (w.word.length >= 6 && Math.random() < 0.5) ctx.say('mine');
      ctx.hud.setScores(you, opp);
    }
  }
  const iv = setInterval(tick, 200);

  function end() {
    if (finished) return;
    finished = true;
    game.end();
    while (oppIdx < oppWords.length && oppWords[oppIdx].t <= timeLimit) { const w = oppWords[oppIdx++]; opp += w.score; theirs.prepend(h('span.opp', null, w.word)); }
    ctx.hud.setScores(you, opp);
    ctx.hud.message(t('time.up'), 'big', 1800);
    const best = game.solve().sort((a, b) => b.word.length - a.word.length).filter((w) => !game.found.some((f) => f.word === w.word)).slice(0, 6).map((w) => w.word);
    const winner = you > opp ? 'player' : you < opp ? 'opponent' : 'draw';
    setTimeout(() => result.resolve({ winner, you, opp, detail: best.length ? t('bg.missed') + ': ' + best.join(', ') : '' }), 1800);
  }

  // shake animation at start
  draw();
  ctx.sfx('dice');
  view.animate('drop', null, { stagger: 25 });
  ctx.hud.setTurn('player');
  const timer = ctx.hud.timer(timeLimit, end);

  // demo: the computer finds words for the player
  if (ctx.demo) {
    (async () => {
      const words = game.aiWords('hard', ctx.rng.fork('demo'));
      for (const w of words) {
        await ctx.aiWait(1400 + Math.random() * 1200);
        if (destroyed || finished) return;
        for (let i = 1; i <= w.path.length; i++) { path = w.path.slice(0, i); showPath(); await sleep(110); }
        submit(w.path);
      }
    })();
  }

  return {
    result,
    key(ev, action, letter) {
      if (action === 'submit') { submit(); return true; }
      if (action === 'erase') { path.pop(); showPath(); return true; }
      if (letter) {
        // typing: extend the path with a neighbouring die showing that letter
        const last = path[path.length - 1];
        for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
          if (!game.grid[r][c].startsWith(letter) || path.some(([a, b]) => a === r && b === c)) continue;
          if (last && Math.max(Math.abs(last[0] - r), Math.abs(last[1] - c)) !== 1) continue;
          path.push([r, c]); showPath(); return true;
        }
        ctx.sfx('error');
        return true;
      }
      return false;
    },
    hint() {
      const w = game.solve().filter((x) => !game.found.some((f) => f.word === x.word)).sort((a, b) => b.word.length - a.word.length)[0];
      if (!w) return false;
      view.animate('glow', [w.path[0]]);
      ctx.hud.message(w.word.slice(0, 2) + '…' + ' (' + w.word.length + ')', 'good big', 3000);
      return true;
    },
    setView: (m) => view.setMode(m),
    resetCamera: () => view.resetCamera?.(),
    destroy() { destroyed = true; clearInterval(iv); timer.stop(); view.destroy(); },
  };
}
