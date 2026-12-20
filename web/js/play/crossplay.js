// Crossplay screen (Scrabble / Wordfeud / Alfapet family): board, rack,
// drag & drop, typing, preview score, computer opponent.
import { h, clear, sleep } from '../dom.js';
import { t, num } from '../i18n.js';
import { Crossplay } from '../games/crossplay.js';
import { createRack } from '../view/rack.js';
import { makeView, pickLetter, deferred, floatAt, thinkMs, themeOverrides } from './common.js';
import { icon } from '../dom.js';

export async function createRound(ctx) {
  const game = new Crossplay({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng });
  const N = game.size;
  const result = deferred();
  let destroyed = false;
  let busy = false;          // opponent moving / animating
  let exchangeMode = false;
  let exchangeSel = new Set();
  /** pending placements: key "r,c" -> {r, c, i (rack index), letter, blank} */
  const pending = new Map();
  let cursor = null;         // {r, c, dir}
  let turnTimer = null;

  // ---- layout
  const boardHost = h('div.board-host.cp-board');
  const side = h('aside.side-panel.cp-side');
  const bagEl = h('div.cp-bag');
  const preview = h('div.cp-preview');
  const hist = h('ol.cp-history');
  side.append(h('h4', null, t('cp.history')), hist, bagEl);
  const rackHost = h('div.cp-rack');
  const btn = (k, ico, fn, cls = '') => h('button.btn' + cls, { type: 'button', onClick: () => { ctx.sfx('click'); fn(); } }, icon(ico), h('span', null, t(k)));
  const playBtn = btn('cp.play', 'check', () => submit(), '.primary');
  const buttons = h('div.cp-buttons', null, playBtn, btn('cp.recall', 'undo', () => recallAll()), btn('cp.shuffle', 'shuffle', () => shuffle()),
    btn('cp.exchange', 'swap', () => toggleExchange()), btn('cp.pass', 'skip', () => doPass()));
  ctx.root.append(h('div.play-top', null, preview), h('div.play-main', null, boardHost, side), h('div.play-bottom.cp-bottom', null, rackHost, buttons));

  const view = makeView(ctx, boardHost, {
    rows: N, cols: N, kind: 'board', keyboard: false,
    onCell: (r, c) => onCell(r, c),
  });
  const rack = createRack(rackHost, {
    theme: ctx.theme, overrides: themeOverrides(), slots: game.rackSize,
    getCellAt: (x, y) => view.cellAt(x, y), getCellRect: (r, c) => view.cellRect(r, c),
    canDrop: (r, c) => !game.board[r][c] && !pending.has(r + ',' + c),
    onDrop: (i, r, c) => placeFromRack(i, r, c),
    onSelect: (i) => { if (exchangeMode && i >= 0) { exchangeSel.has(i) ? exchangeSel.delete(i) : exchangeSel.add(i); rack.markUsed(i, exchangeSel.has(i)); rack.select(-1); updateButtons(); } },
    onReorder: (tiles, order) => { remapPending(order); },
    label: (tl) => tl.blank ? '?' : `${tl.letter}, ${tl.value}`,
  });

  // ---- drawing
  function drawBoard() {
    const rows = [];
    for (let r = 0; r < N; r++) {
      const row = [];
      for (let c = 0; c < N; c++) {
        const b = game.board[r][c];
        const p = pending.get(r + ',' + c);
        if (b) row.push({ letter: b.letter, value: b.blank ? 0 : b.value, blank: b.blank, state: 'tile', owner: b.by === 0 ? 0 : 1, premium: game.premium[r][c] });
        else if (p) row.push({ letter: p.letter, value: p.blank ? 0 : game.tileValue(p.letter), blank: p.blank, state: 'pending', owner: 0, premium: game.premium[r][c] });
        else row.push({ premium: game.premium[r][c], state: cursor && cursor.r === r && cursor.c === c ? 'cursor' : 'empty' });
      }
      rows.push(row);
    }
    view.setAll(rows);
    view.setCursor(cursor ? cursor.r : null, cursor ? cursor.c : null, cursor?.dir === 'H' ? 'across' : 'down');
  }
  function drawRack() {
    rack.set(game.racks[0].map((tl) => ({ letter: tl.blank ? '' : tl.letter, value: tl.value, blank: tl.blank })));
    for (const p of pending.values()) rack.markUsed(p.i, true);
  }
  function drawSide() {
    bagEl.textContent = t('cp.bag', { n: game.bagCount });
    clear(hist);
    for (const e of game.log.slice(-40).reverse()) {
      const who = e.player === 0 ? t('hud.you') : ctx.opponentName;
      let txt = '';
      if (e.type === 'play') txt = `${who}: ${e.main} ${e.score}${e.bingo ? ' ★' : ''}`;
      else if (e.type === 'exchange') txt = t('cp.exchanged', { name: who, n: e.count });
      else if (e.type === 'pass') txt = t('cp.passed', { name: who });
      else if (e.type === 'end') txt = t('cp.end');
      if (txt) hist.append(h('li' + (e.player === 0 ? '.me' : ''), null, txt));
    }
    ctx.hud.setScores(game.scores[0], game.scores[1]);
  }
  function updatePreview() {
    clear(preview);
    if (exchangeMode) { preview.append(h('span', null, t('cp.exchangePick'))); return; }
    if (!pending.size) { preview.append(h('span.dim', null, game.current === 0 ? t('cp.yourTurn') : t('cp.oppTurn', { name: ctx.opponentName }))); return; }
    const v = game.validate(placements(), 0);
    if (v.ok) preview.append(h('span.ok', null, (v.main ? v.main + ' · ' : '') + t('cp.preview', { score: v.score }) + (v.bingo ? ' ★' : '')));
    else if (v.error === 'invalidWord') preview.append(h('span.bad', null, t('cp.err.invalidWord', { words: v.bad.join(', ') })));
    else preview.append(h('span.bad', null, t('cp.err.' + v.error)));
  }
  function updateButtons() {
    const mine = game.current === 0 && !busy && !game.over && !ctx.demo;
    for (const b of buttons.querySelectorAll('button')) b.disabled = !mine;
    playBtn.querySelector('span').textContent = exchangeMode ? t('cp.confirm') : t('cp.play');
  }
  const redraw = () => { drawBoard(); drawSide(); updatePreview(); updateButtons(); };
  const placements = () => [...pending.values()].map(({ r, c, letter, blank }) => ({ r, c, letter, blank }));

  // ---- player actions
  async function placeFromRack(i, r, c) {
    if (busy || game.current !== 0 || exchangeMode || game.board[r][c]) return;
    if ([...pending.values()].some((p) => p.i === i)) return;
    const key = r + ',' + c;
    if (pending.has(key)) return;
    const tl = game.racks[0][i];
    let letter = tl.letter, blank = !!tl.blank;
    if (blank) { letter = await pickLetter(ctx.dict.alphabet); if (!letter) return; }
    pending.set(key, { r, c, i, letter, blank });
    rack.markUsed(i, true); rack.select(-1);
    ctx.sfx('tile_place');
    redraw();
    view.animate('drop', [[r, c]], { duration: 260 });
  }
  function takeBack(r, c) {
    const key = r + ',' + c;
    const p = pending.get(key);
    if (!p) return false;
    pending.delete(key);
    rack.markUsed(p.i, false);
    ctx.sfx('tile_return');
    redraw();
    return true;
  }
  function recallAll() { if (!pending.size) return; for (const p of pending.values()) rack.markUsed(p.i, false); pending.clear(); ctx.sfx('tile_return'); redraw(); }
  function remapPending(order) {
    // order[newSlot] = oldIndex: keep game rack in the same order as the view
    const old = game.racks[0].slice();
    game.racks[0] = order.map((o) => old[o]);
    const inv = new Map(order.map((o, n) => [o, n]));
    for (const p of pending.values()) p.i = inv.get(p.i);
  }
  async function shuffle() {
    if (busy) return;
    recallAll();
    ctx.sfx('shuffle');
    await rack.shuffle();
  }
  function onCell(r, c) {
    if (busy || game.current !== 0 || ctx.demo) return;
    if (takeBack(r, c)) return;
    if (game.board[r][c]) return;
    if (rack.selected >= 0) { placeFromRack(rack.selected, r, c); return; }
    if (cursor && cursor.r === r && cursor.c === c) cursor.dir = cursor.dir === 'H' ? 'V' : 'H';
    else cursor = { r, c, dir: cursor?.dir || 'H' };
    ctx.sfx('click');
    drawBoard();
  }
  async function typeLetter(letter) {
    if (!cursor) cursor = { r: game.center ?? (N >> 1), c: game.center ?? (N >> 1), dir: 'H' };
    let { r, c } = cursor;
    while (r < N && c < N && (game.board[r][c] || pending.has(r + ',' + c))) { if (cursor.dir === 'H') c++; else r++; }
    if (r >= N || c >= N) return;
    const used = new Set([...pending.values()].map((p) => p.i));
    let i = game.racks[0].findIndex((tl, k) => !used.has(k) && !tl.blank && tl.letter === letter);
    let blank = false;
    if (i < 0) { i = game.racks[0].findIndex((tl, k) => !used.has(k) && tl.blank); blank = i >= 0; }
    if (i < 0) { ctx.sfx('error'); return; }
    pending.set(r + ',' + c, { r, c, i, letter, blank });
    rack.markUsed(i, true);
    if (cursor.dir === 'H') c++; else r++;
    cursor = { r: Math.min(r, N - 1), c: Math.min(c, N - 1), dir: cursor.dir };
    ctx.sfx('tile_place');
    redraw();
  }
  function eraseLast() {
    const last = [...pending.values()].pop();
    if (!last) return;
    takeBack(last.r, last.c);
    cursor = { r: last.r, c: last.c, dir: cursor?.dir || 'H' };
    drawBoard();
  }
  function toggleExchange() {
    if (busy || game.current !== 0) return;
    if (exchangeMode) { exchangeMode = false; for (const i of exchangeSel) rack.markUsed(i, false); exchangeSel.clear(); redraw(); return; }
    if (game.bagCount < (game.rules.exchangeMin ?? game.rackSize)) { ctx.hud.message(t('cp.err.bagLow'), 'bad'); ctx.sfx('error'); return; }
    recallAll();
    exchangeMode = true; exchangeSel = new Set();
    redraw();
  }

  async function submit() {
    if (busy || game.current !== 0 || game.over) return;
    if (exchangeMode) {
      if (!exchangeSel.size) { toggleExchange(); return; }
      const res = game.exchange([...exchangeSel]);
      exchangeMode = false; exchangeSel.clear();
      if (!res.ok) { ctx.hud.message(t('cp.err.' + res.error), 'bad'); ctx.sfx('error'); }
      else { ctx.sfx('shuffle'); ctx.hud.message(t('cp.exchanged', { name: t('hud.you'), n: res.count })); }
      afterMove();
      return;
    }
    if (!pending.size) { ctx.hud.message(t('cp.err.empty'), 'bad'); ctx.sfx('error'); return; }
    const pl = placements();
    const v = game.validate(pl, 0);
    if (!v.ok) {
      ctx.sfx('word_bad');
      view.animate('shake', pl.map((p) => [p.r, p.c]));
      ctx.hud.message(v.error === 'invalidWord' ? t('cp.err.invalidWord', { words: v.bad.join(', ') }) : t('cp.err.' + v.error), 'bad', 2200);
      if (v.error === 'invalidWord') ctx.say('bad');
      return;
    }
    const res = game.play(pl);
    pending.clear();
    cursor = null;
    await celebrate(res, 0);
    afterMove();
  }
  function doPass() { if (busy || game.current !== 0) return; recallAll(); game.pass(); ctx.hud.message(t('cp.passed', { name: t('hud.you') })); afterMove(); }

  async function celebrate(res, who) {
    const cells = res.placements.map((p) => [p.r, p.c]);
    redraw();
    ctx.sfx(res.bingo ? 'bingo' : 'word_ok');
    view.animate('glow', cells, { color: who === 0 ? undefined : '#ff8fa3' });
    const last = res.placements[res.placements.length - 1];
    floatAt(ctx, view, last.r, last.c, '+' + res.score);
    if (res.bingo) { ctx.hud.message(t('cp.bingo', { n: game.rules.bingoBonus }), 'good big', 2000); ctx.pulse(); }
    if (who === 0) { if (res.score >= 30 || res.bingo) ctx.say('good'); }
    await sleep(350);
  }

  // ---- turn flow
  function afterMove() {
    stopTurnTimer();
    redraw();
    drawRack();
    if (game.over) return finish();
    if (game.current === 1) oppTurn(); else myTurn();
  }
  function myTurn() {
    ctx.hud.setTurn('player');
    drawRack();
    redraw();
    if (ctx.demo) { autoPlayer(); return; }
    if (ctx.timers) {
      const secs = Math.round((ctx.boss ? 110 : 150) * ctx.timeFactor);
      turnTimer = ctx.hud.timer(secs, () => { if (game.current === 0 && !game.over) { recallAll(); ctx.hud.message(t('time.up'), 'bad'); game.timeout(); afterMove(); } });
    }
  }
  function stopTurnTimer() { turnTimer?.stop(); turnTimer = null; }
  async function oppTurn() {
    busy = true;
    ctx.hud.setTurn('opponent');
    updateButtons();
    updatePreview();
    if (Math.random() < 0.3) ctx.say('say.think', 'think');
    else ctx.opp?.setEmotion?.('think');
    await ctx.aiWait(thinkMs(ctx.skill, 1700));
    if (destroyed) return;
    const mv = game.aiMove(ctx.difficulty, ctx.rng);
    if (mv.type === 'play') {
      // drop the tiles one by one
      for (const p of mv.placements) {
        if (destroyed) return;
        view.setCell(p.r, p.c, { letter: p.letter, value: p.blank ? 0 : game.tileValue(p.letter), blank: p.blank, state: 'pending', owner: 1, premium: game.premium[p.r][p.c] });
        view.animate('drop', [[p.r, p.c]], { duration: 240 });
        ctx.sfx('tile_place');
        await sleep(170);
      }
      const res = game.play(mv.placements);
      if (!res.ok) { game.pass(); } else {
        ctx.hud.message(t('cp.played', { name: ctx.opponentName, word: res.main, score: res.score }), '', 2000);
        await celebrate(res, 1);
        ctx.say(res.score >= 25 ? 'mine' : 'say.mine.2', 'smug');
      }
    } else if (mv.type === 'exchange') {
      game.exchange(mv.indexes);
      ctx.hud.message(t('cp.exchanged', { name: ctx.opponentName, n: mv.indexes.length }));
      ctx.sfx('shuffle');
    } else {
      game.pass();
      ctx.hud.message(t('cp.passed', { name: ctx.opponentName }));
    }
    busy = false;
    if (!destroyed) afterMove();
  }
  /** Demo: the computer plays the player's side as well. */
  async function autoPlayer() {
    busy = true;
    await ctx.aiWait(900);
    if (destroyed) return;
    const mv = game.aiMove('hard', ctx.rng);
    if (mv.type === 'play') {
      for (const p of mv.placements) {
        view.setCell(p.r, p.c, { letter: p.letter, value: p.blank ? 0 : game.tileValue(p.letter), blank: p.blank, state: 'pending', owner: 0, premium: game.premium[p.r][p.c] });
        view.animate('drop', [[p.r, p.c]], { duration: 240 });
        ctx.sfx('tile_place');
        await sleep(150);
      }
      const res = game.play(mv.placements);
      if (res.ok) await celebrate(res, 0); else game.pass();
    } else if (mv.type === 'exchange') game.exchange(mv.indexes);
    else game.pass();
    busy = false;
    if (!destroyed) afterMove();
  }
  function finish() {
    redraw();
    ctx.hud.setTurn(null);
    const w = game.winner;
    const winner = w === 0 ? 'player' : w === 1 ? 'opponent' : 'draw';
    setTimeout(() => result.resolve({ winner, you: game.scores[0], opp: game.scores[1] }), 900);
  }

  // ---- start
  redraw();
  drawRack();
  // the opponent opens half of the time
  if (ctx.rng.chance(0.5)) { game.current = 1; }
  setTimeout(() => { if (!destroyed) afterMove(); }, 600);

  return {
    result,
    key(ev, action, letter) {
      if (busy || game.current !== 0 || ctx.demo) return false;
      if (action === 'submit') { submit(); return true; }
      if (action === 'erase') { eraseLast(); return true; }
      if (action === 'shuffle') { shuffle(); return true; }
      if (action === 'exchange') { toggleExchange(); return true; }
      if (action === 'pass') { doPass(); return true; }
      if (['up', 'down', 'left', 'right'].includes(action)) {
        const d = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] }[action];
        cursor = cursor || { r: N >> 1, c: N >> 1, dir: 'H' };
        cursor = { r: Math.max(0, Math.min(N - 1, cursor.r + d[0])), c: Math.max(0, Math.min(N - 1, cursor.c + d[1])), dir: d[0] ? 'V' : 'H' };
        drawBoard();
        return true;
      }
      if (letter && ctx.dict.alphabet.includes(letter)) { typeLetter(letter); return true; }
      return false;
    },
    hint() {
      if (busy || game.current !== 0) return false;
      const mv = game.hint(0);
      if (!mv) return false;
      recallAll();
      const used = new Set();
      for (const p of mv.placements) {
        const i = game.racks[0].findIndex((tl, k) => !used.has(k) && (p.blank ? tl.blank : !tl.blank && tl.letter === p.letter));
        if (i < 0) continue;
        used.add(i);
        pending.set(p.r + ',' + p.c, { r: p.r, c: p.c, i, letter: p.letter, blank: p.blank });
        rack.markUsed(i, true);
      }
      redraw();
      view.animate('glow', mv.placements.map((p) => [p.r, p.c]));
      return true;
    },
    setView: (m) => view.setMode(m),
    resetCamera: () => view.resetCamera?.(),
    destroy() { destroyed = true; stopTurnTimer(); view.destroy(); rack.destroy(); },
  };
}
