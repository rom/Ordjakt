// Longest Word (Countdown letters round / conundrum) screen.
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { Countdown } from '../games/countdown.js';
import { makeView, deferred } from './common.js';

export async function createRound(ctx) {
  const game = new Countdown({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  const n = game.target;
  const result = deferred();
  let destroyed = false, finished = false, phase = 'pick', word = [], timer = null, startT = 0;
  const bonus = 1 + ctx.power / 100;

  const lettersHost = h('div.board-host.cd-letters', { style: { aspectRatio: `${n} / 1.15` } });
  const answerHost = h('div.board-host.cd-letters', { style: { aspectRatio: `${n} / 1.15`, width: 'min(100%, 36em)' } });
  const info = h('div', null, '');
  const vBtn = h('button.btn.big.primary', { type: 'button', onClick: () => pick('vowel') }, t('cd.vowel'));
  const cBtn = h('button.btn.big.primary', { type: 'button', onClick: () => pick('consonant') }, t('cd.consonant'));
  const pickRow = h('div.choose-row', null, vBtn, cBtn);
  const declare = h('button.btn.big.primary', { type: 'button', onClick: () => submit() }, t('cd.submit'));
  const clr = h('button.btn.big', { type: 'button', onClick: () => { word = []; drawAnswer(); } }, t('cd.clear'));
  const answerRow = h('div.choose-row', { hidden: true }, clr, declare);
  ctx.root.append(h('div.play-top', null, info),
    h('div.play-main', null, h('div.cd-stack', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1em', width: '100%' } }, lettersHost, answerHost)),
    h('div.play-bottom', null, pickRow, answerRow));
  const view = makeView(ctx, lettersHost, { rows: 1, cols: n, kind: 'board', onCell: (r, c) => tapLetter(c) });
  const aview = makeView(ctx, answerHost, { rows: 1, cols: n, kind: 'keys', onCell: (r, c) => { if (c < word.length) { word.splice(c, 1); drawAnswer(); } } });

  const used = () => new Set(word);
  function drawLetters() {
    const u = used();
    for (let c = 0; c < n; c++) {
      const ch = game.letters[c];
      view.setCell(0, c, ch ? { letter: ch, value: '', state: u.has(c) ? 'absent' : 'tile' } : { state: 'empty' });
    }
  }
  function drawAnswer() {
    for (let c = 0; c < n; c++) aview.setCell(0, c, word[c] != null ? { letter: game.letters[word[c]], state: 'pending' } : { state: 'empty' });
    drawLetters();
  }
  function setInfo() {
    if (game.mode === 'conundrum') info.textContent = t('cd.conundrumHint');
    else if (phase === 'pick') info.textContent = t('cd.pickHint', { n, v: game.minVowels, c: game.minConsonants });
    else info.textContent = t('cd.yourWord');
    vBtn.disabled = !game.canPick('vowel'); cBtn.disabled = !game.canPick('consonant');
  }
  async function pick(kind) {
    if (phase !== 'pick') return;
    const r = game.pick(kind);
    if (!r.ok) { ctx.sfx('error'); return; }
    ctx.sfx('tile_place');
    drawLetters();
    view.animate('drop', [[0, r.index]], { duration: 300 });
    setInfo();
    if (game.ready) startClock();
  }
  function startClock() {
    phase = 'solve';
    pickRow.hidden = true; answerRow.hidden = false;
    setInfo();
    ctx.sfx('countdown_clock');
    startT = performance.now();
    const secs = Math.round(game.timeLimit * (ctx.timers ? ctx.timeFactor : 2));
    timer = ctx.hud.timer(secs, () => end());
    if (ctx.demo) demoSolve();
  }
  function tapLetter(c) {
    if (phase !== 'solve' || finished || used().has(c) || word.length >= n) return;
    word.push(c); ctx.sfx('key'); drawAnswer();
  }
  let declared = null;
  function submit() {
    if (phase !== 'solve' || finished) return;
    const w = word.map((i) => game.letters[i]).join('');
    const res = game.check(w);
    if (!res.ok) {
      ctx.sfx('word_bad');
      aview.animate('shake', word.map((_, i) => [0, i]));
      ctx.hud.message(t(res.error === 'notWord' || res.error === 'wrong' ? 'cd.notWord' : 'cd.letters'), 'bad');
      return;
    }
    declared = { word: res.word, score: Math.round(res.score * bonus), time: (performance.now() - startT) / 1000 };
    ctx.sfx('word_ok');
    aview.animate('wave', word.map((_, i) => [0, i]));
    if (game.mode === 'conundrum') end(); else ctx.hud.message('✓ ' + res.word, 'good');
  }
  function end() {
    if (finished) return;
    finished = true;
    timer?.stop();
    phase = 'done';
    const ai = game.aiAnswer(ctx.difficulty, ctx.rng.fork('opp'));
    ctx.sfx('gong');
    const you = declared?.score || 0, opp = ai.word ? ai.score : 0;
    ctx.hud.setScores(you, opp);
    ctx.hud.message(t('cd.oppWord', { name: ctx.opponentName, word: ai.word || t('cd.none') }), '', 3200);
    if (ai.word && opp >= you) ctx.say('mine');
    let winner;
    if (game.mode === 'conundrum') {
      winner = declared && ai.word ? (declared.time <= ai.time ? 'player' : 'opponent') : declared ? 'player' : ai.word ? 'opponent' : 'draw';
    } else winner = you > opp ? 'player' : you < opp ? 'opponent' : 'draw';
    const best = game.mode === 'conundrum' ? [game.solution] : game.best(3);
    setTimeout(() => result.resolve({ winner, you, opp, detail: t('cd.oppWord', { name: ctx.opponentName, word: ai.word || t('cd.none') }) + ' · ' + t('cd.best', { words: best.join(', ') }) }), 3200);
  }
  async function demoSolve() {
    const a = game.aiAnswer('hard', ctx.rng.fork('demo'));
    await ctx.aiWait(Math.min(game.timeLimit * 600, 5000));
    if (destroyed || finished || !a.word) return;
    const u = new Set();
    for (const ch of a.word) { const i = game.letters.findIndex((l, k) => l === ch && !u.has(k)); u.add(i); word.push(i); drawAnswer(); ctx.sfx('key'); await sleep(180); }
    submit();
  }

  if (game.mode === 'conundrum') { drawLetters(); view.animate('drop', null, { stagger: 60 }); startClock(); }
  else {
    drawLetters(); setInfo();
    if (ctx.demo) (async () => { while (!game.ready && !destroyed) { await ctx.aiWait(450); pick(ctx.rng.chance(game.vowels < 3 ? 0.6 : 0.3) && game.canPick('vowel') ? 'vowel' : game.canPick('consonant') ? 'consonant' : 'vowel'); } })();
  }
  drawAnswer();
  ctx.hud.setTurn('player');

  return {
    result,
    key(ev, action, letter) {
      if (phase === 'pick') {
        if (letter === 'V' || action === 'left') { pick('vowel'); return true; }
        if (letter === 'C' || letter === 'K' || action === 'right') { pick('consonant'); return true; }
        return false;
      }
      if (action === 'submit') { submit(); return true; }
      if (action === 'erase') { word.pop(); drawAnswer(); return true; }
      if (letter) {
        const u = used();
        const i = game.letters.findIndex((l, k) => l === letter && !u.has(k));
        if (i >= 0) tapLetter(i); else ctx.sfx('error');
        return true;
      }
      return false;
    },
    hint() {
      if (phase !== 'solve') return false;
      const w = game.mode === 'conundrum' ? game.solution : game.best(1)[0];
      if (!w) return false;
      ctx.hud.message(w.slice(0, Math.ceil(w.length / 3)) + '… (' + w.length + ')', 'good big', 3000);
      return true;
    },
    setView: (m) => { view.setMode(m); aview.setMode(m); },
    destroy() { destroyed = true; timer?.stop(); view.destroy(); aview.destroy(); },
  };
}
