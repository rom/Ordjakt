// Crossword screen: fill-in, codeword and mini (anagram clues). Click a
// square and type; the opponent works on the same puzzle (progress bar).
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { Crossword } from '../games/crossword.js';
import { makeView, deferred } from './common.js';

export async function createRound(ctx) {
  const game = new Crossword({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  const R = game.rows, C = game.cols;
  const result = deferred();
  const oppTimes = game.aiProgressTimes(ctx.difficulty, ctx.rng.fork('opp'));
  const total = game.entries.length;
  let destroyed = false, finished = false, cursor = null, oppDone = 0;
  const start = performance.now();
  const code = game.style === 'codeword';

  const boardHost = h('div.board-host.cw-board', { style: { aspectRatio: `${C} / ${R}` } });
  const side = h('aside.side-panel');
  const listEl = h('div.cw-list');
  const oppBar = h('div.opp-progress', null, h('i', { style: { width: '0%' } }));
  const oppLabel = h('div.small');
  side.append(h('h4', null, code ? t('cw.codeKey') : t('cw.words')), listEl, h('h4', null, ctx.opponentName), oppBar, oppLabel);
  const checkBtn = h('button.btn', { type: 'button', onClick: () => check() }, t('cw.check'));
  ctx.root.append(h('div.play-top', null, checkBtn), h('div.play-main', null, boardHost, side), h('div.play-bottom'));
  const view = makeView(ctx, boardHost, { rows: R, cols: C, kind: 'paper', onCell: (r, c) => clickCell(r, c) });

  const solvedIds = () => new Set(game.solvedEntries().map((e) => e.id));
  function draw(bad = []) {
    const badSet = new Set(bad.map(([r, c]) => r + ',' + c));
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const g = game.grid[r][c];
      if (!g) { view.setCell(r, c, { state: 'block' }); continue; }
      const letter = game.player[r][c] || '';
      const inWord = cursor && wordCells().some(([a, b]) => a === r && b === c);
      view.setCell(r, c, {
        letter, sub: code ? String(g.code) : g.number ? String(g.number) : '',
        state: badSet.has(r + ',' + c) ? 'bad' : g.given ? 'tile' : cursor && cursor.r === r && cursor.c === c ? 'cursor' : inWord ? 'selected' : letter ? 'pending' : 'empty',
      });
    }
    view.setCursor(cursor ? cursor.r : null, cursor ? cursor.c : null, cursor?.dir);
    drawList();
  }
  function drawList() {
    clear(listEl);
    const done = solvedIds();
    if (code) {
      const key = h('div.code-key');
      for (let n = 1; n < game.codes.length; n++) key.append(h('span', null, h('small', null, n), h('b', null, game.codeLetter(n) || '')));
      listEl.append(key);
    } else if (game.style === 'mini') {
      for (const dir of ['across', 'down']) {
        listEl.append(h('h5', null, t('cw.' + dir)));
        const wl = h('div.wordlist');
        for (const e of game.entries.filter((x) => x.dir === dir)) wl.append(h('span' + (done.has(e.id) ? '.found' : ''), null, `${e.number}. ${e.anagram}`));
        listEl.append(wl);
      }
    } else {
      const solvedWords = game.solvedEntries().map((e) => e.word);
      for (const len of Object.keys(game.wordList).sort((a, b) => a - b)) {
        listEl.append(h('h5', null, len));
        const wl = h('div.wordlist');
        const pool = [...solvedWords];
        for (const w of game.wordList[len]) {
          const i = pool.indexOf(w);
          if (i >= 0) pool.splice(i, 1);
          wl.append(h('span' + (i >= 0 ? '.found' : ''), null, w));
        }
        listEl.append(wl);
      }
    }
    ctx.hud.setScores(Math.round(100 * done.size / total), Math.round(100 * oppDone / total));
  }
  function wordCells() {
    if (!cursor) return [];
    const e = game.entryAt(cursor.r, cursor.c, cursor.dir) || game.entryAt(cursor.r, cursor.c, cursor.dir === 'across' ? 'down' : 'across');
    return e ? e.cells : [];
  }
  function clickCell(r, c) {
    if (finished || !game.grid[r][c]) return;
    if (cursor && cursor.r === r && cursor.c === c) cursor.dir = cursor.dir === 'across' ? 'down' : 'across';
    else {
      const dir = cursor?.dir || 'across';
      cursor = { r, c, dir: game.entryAt(r, c, dir) ? dir : dir === 'across' ? 'down' : 'across' };
    }
    ctx.sfx('click');
    draw();
  }
  function step(delta) {
    if (!cursor) return;
    const [dr, dc] = cursor.dir === 'across' ? [0, delta] : [delta, 0];
    let r = cursor.r + dr, c = cursor.c + dc;
    while (r >= 0 && c >= 0 && r < R && c < C && game.grid[r][c] && game.grid[r][c].given) { r += dr; c += dc; }
    if (r >= 0 && c >= 0 && r < R && c < C && game.grid[r][c]) { cursor.r = r; cursor.c = c; }
  }
  function type(letter) {
    if (finished) return;
    if (!cursor) { const e = game.entries[0]; cursor = { r: e.r, c: e.c, dir: e.dir }; }
    const g = game.grid[cursor.r][cursor.c];
    if (g && !g.given) {
      const res = game.set(cursor.r, cursor.c, letter);
      if (res.ok) { ctx.sfx('pen'); view.animate('pop', res.cells, { duration: 140 }); }
    }
    step(1);
    afterChange();
  }
  function erase() {
    if (!cursor || finished) return;
    const g = game.grid[cursor.r][cursor.c];
    if (g && !g.given && game.player[cursor.r][cursor.c]) game.set(cursor.r, cursor.c, null);
    else { step(-1); const g2 = game.grid[cursor.r][cursor.c]; if (g2 && !g2.given) game.set(cursor.r, cursor.c, null); }
    afterChange();
  }
  let lastSolved = 0;
  function afterChange() {
    const s = solvedIds().size;
    if (s > lastSolved) { ctx.sfx('found', { combo: s }); }
    lastSolved = s;
    draw();
    if (game.isSolved()) end();
  }
  function check() {
    const bad = game.check();
    ctx.hud.message(bad.length ? t('cw.wrong', { n: bad.length }) : t('cw.allRight'), bad.length ? 'bad' : 'good');
    ctx.sfx(bad.length ? 'word_bad' : 'word_ok');
    draw(bad);
    if (bad.length) view.animate('shake', bad);
  }
  const iv = setInterval(() => {
    if (destroyed || finished) return;
    const el = (performance.now() - start) / 1000;
    let changed = false;
    while (oppDone < oppTimes.length && oppTimes[oppDone].t <= el) { oppDone++; changed = true; }
    if (changed) {
      oppBar.firstChild.style.width = (100 * oppDone / total) + '%';
      oppLabel.textContent = t('cw.oppProgress', { name: ctx.opponentName, n: Math.round(100 * oppDone / total) });
      drawList();
      if (oppDone >= total) end();
      else if (oppDone === Math.ceil(total / 2)) ctx.say('mine');
    }
  }, 400);

  function end(timeUp = false) {
    if (finished) return;
    finished = true;
    timer?.stop();
    const mine = solvedIds().size;
    const solved = game.isSolved();
    if (solved) { ctx.hud.message(t('cw.solved'), 'good big', 2000); view.animate('wave', null, { stagger: 8 }); ctx.sfx('win'); }
    // reveal the answers
    setTimeout(() => {
      if (destroyed) return;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const g = game.grid[r][c]; if (g && game.player[r][c] !== g.answer) view.setCell(r, c, { letter: g.answer, sub: code ? String(g.code) : g.number ? String(g.number) : '', state: game.player[r][c] ? 'bad' : 'hint' }); }
    }, 900);
    const winner = solved ? 'player' : oppDone >= total ? 'opponent' : mine > oppDone ? 'player' : mine < oppDone ? 'opponent' : 'draw';
    void timeUp;
    setTimeout(() => result.resolve({ winner, you: Math.round(100 * mine / total), opp: Math.round(100 * oppDone / total) }), 2600);
  }

  draw();
  view.animate('drop', null, { stagger: 6 });
  ctx.hud.setTurn('player');
  const limitBase = oppTimes.length ? oppTimes[oppTimes.length - 1].t * 1.6 + 60 : 300;
  const timer = ctx.timers ? ctx.hud.timer(Math.round(Math.min(900, limitBase) * ctx.timeFactor), () => { ctx.hud.message(t('time.up'), 'bad'); end(true); }) : null;
  if (ctx.demo) {
    (async () => {
      for (const e of ctx.rng.shuffle([...game.entries])) {
        await ctx.aiWait(1600);
        cursor = { r: e.r, c: e.c, dir: e.dir };
        for (let i = 0; i < e.word.length; i++) {
          if (finished || destroyed) return;
          const [r, c] = e.cells[i];
          if (!game.grid[r][c].given && game.player[r][c] !== e.word[i]) { game.set(r, c, e.word[i]); ctx.sfx('pen'); }
          cursor = { r, c, dir: e.dir };
          draw();
          await sleep(120);
        }
        afterChange();
      }
    })();
  }

  return {
    result,
    key(ev, action, letter) {
      if (action === 'erase') { erase(); return true; }
      if (action === 'submit') { check(); return true; }
      if (action === 'shuffle' && cursor) { cursor.dir = cursor.dir === 'across' ? 'down' : 'across'; draw(); return true; }
      const mv = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[action];
      if (mv) {
        cursor = cursor || { r: game.entries[0].r, c: game.entries[0].c, dir: 'across' };
        let r = cursor.r + mv[0], c = cursor.c + mv[1];
        while (r >= 0 && c >= 0 && r < R && c < C && !game.grid[r][c]) { r += mv[0]; c += mv[1]; }
        if (r >= 0 && c >= 0 && r < R && c < C) cursor = { r, c, dir: mv[0] ? 'down' : 'across' };
        draw();
        return true;
      }
      if (letter && ctx.dict.alphabet.includes(letter)) { type(letter); return true; }
      return false;
    },
    hint() {
      let target = cursor && game.grid[cursor.r][cursor.c] && game.player[cursor.r][cursor.c] !== game.grid[cursor.r][cursor.c].answer ? [cursor.r, cursor.c] : null;
      if (!target) {
        outer: for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const g = game.grid[r][c]; if (g && game.player[r][c] !== g.answer) { target = [r, c]; break outer; } }
      }
      if (!target) return false;
      game.reveal(target[0], target[1]);
      afterChange();
      view.animate('glow', [target]);
      return true;
    },
    setView: (m) => view.setMode(m),
    resetCamera: () => view.resetCamera?.(),
    destroy() { destroyed = true; clearInterval(iv); timer?.stop(); view.destroy(); },
  };
}
