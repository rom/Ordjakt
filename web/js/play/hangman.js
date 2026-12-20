// Hangman screen: a hand-drawn gallows, the word as tiles, a keyboard; the
// opponent guesses a word of its own and fewer misses wins.
import { h, clear, sleep } from '../dom.js';
import { t } from '../i18n.js';
import { Hangman, STAGES } from '../games/hangman.js';
import { makeView, createKeyboard, deferred } from './common.js';

// ten drawing stages: base, post, beam, brace, rope, head, body, arms, legs, face
const GALLOWS = `
<svg viewBox="0 0 200 200" aria-hidden="true">
 <defs><linearGradient id="hmw" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="200" y2="200"><stop offset="0" stop-color="#8a5a2b"/><stop offset=".5" stop-color="#b07a42"/><stop offset="1" stop-color="#7a4d22"/></linearGradient></defs>
 <g fill="none" stroke-linecap="round" stroke-linejoin="round">
  <path class="part s1" d="M20 186 H130" stroke="url(#hmw)" stroke-width="10"/>
  <path class="part s2" d="M50 186 V20" stroke="url(#hmw)" stroke-width="10"/>
  <path class="part s3" d="M45 22 H140" stroke="url(#hmw)" stroke-width="9"/>
  <path class="part s4" d="M50 60 L88 22" stroke="url(#hmw)" stroke-width="7"/>
  <path class="part s5" d="M135 22 V48" stroke="#d9c08a" stroke-width="3.5"/>
  <circle class="head s6" cx="135" cy="64" r="16" stroke="#f3efe6" stroke-width="5" fill="rgba(255,255,255,.06)"/>
  <path class="part s7" d="M135 80 V128" stroke="#f3efe6" stroke-width="5"/>
  <path class="part s8" d="M135 92 L112 114 M135 92 L158 114" stroke="#f3efe6" stroke-width="5"/>
  <path class="part s9" d="M135 128 L116 162 M135 128 L154 162" stroke="#f3efe6" stroke-width="5"/>
  <g class="face s10" stroke="#f3efe6" stroke-width="2.5"><path d="M127 59 l5 5 m0 -5 l-5 5 M138 59 l5 5 m0 -5 l-5 5"/><path d="M128 73 q7 -5 14 0"/></g>
 </g>
</svg>`;

export async function createRound(ctx) {
  const game = new Hangman({ dict: ctx.dict, rules: ctx.rules, rng: ctx.rng, difficulty: ctx.difficulty });
  if (ctx.gimmick === 'devour') game.maxLives = Math.max(4, game.maxLives - 2);
  const L = game.length;
  const ai = game.solveWithAI(ctx.difficulty, ctx.rng.fork('opp'));
  const result = deferred();
  let destroyed = false, finished = false, timer = null;

  const gallows = h('div.gallows', { html: GALLOWS });
  const misses = h('div.misses');
  const wrongEl = h('div.answer-row', { style: { minWidth: '6em', fontSize: '1.1em', color: '#ffb0a8' } });
  const wordHost = h('div.board-host.hm-word', { style: { aspectRatio: `${L} / 1.2`, width: `min(100%, ${L * 4.2}em)` } });
  const kbHost = h('div.kb-host');
  const solveBtn = h('button.btn', { type: 'button', onClick: () => askWord() }, t('hm.solve'));
  ctx.root.append(h('div.play-top', null, misses, solveBtn),
    h('div.play-main', null, h('div.hm-side', null, gallows, wrongEl), h('div', { style: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1em', flex: 1, minWidth: 0 } }, wordHost)),
    h('div.play-bottom', null, kbHost));
  const view = makeView(ctx, wordHost, { rows: 1, cols: L, kind: 'board' });
  const kb = createKeyboard(kbHost, ctx.lang, (k) => { if (k !== 'ENTER' && k !== 'DEL') guess(k); else if (k === 'ENTER') askWord(); });

  function draw(reveal = false) {
    for (let c = 0; c < L; c++) {
      const ch = game.masked[c];
      view.setCell(0, c, ch ? { letter: ch, state: 'tile' } : reveal ? { letter: game.word[c], state: 'bad' } : { state: 'empty' });
    }
    const st = game.stage;
    gallows.querySelectorAll('[class*=" s"], [class^="s"]').forEach((el) => {
      const k = +[...el.classList].find((c) => /^s\d+$/.test(c)).slice(1);
      el.classList.toggle('on', k <= st);
    });
    misses.textContent = t('hm.misses', { n: game.misses, max: game.maxLives });
    wrongEl.textContent = game.wrong.join(' ');
    ctx.hud.setScores(game.misses, oppMissesShown);
  }

  // opponent progress over time (its misses)
  let oppMissesShown = 0, oppIdx = 0;
  const start = performance.now();
  const iv = setInterval(() => {
    if (destroyed || finished) return;
    const el = (performance.now() - start) / 1000;
    while (oppIdx < ai.moves.length && ai.moves[oppIdx].t <= el) {
      const m = ai.moves[oppIdx++];
      if ((m.type === 'letter' && !m.hit) || (m.type === 'word' && !m.correct)) oppMissesShown++;
      ctx.hud.setScores(game.misses, oppMissesShown);
    }
  }, 300);

  function guess(letter) {
    if (finished || ctx.demo && !guess.auto) return;
    const r = game.guess(letter);
    if (!r.ok) { if (r.error === 'repeat') ctx.sfx('error'); return; }
    if (r.hit) {
      ctx.sfx('found', { combo: r.count });
      kb.mark(letter, 'correct');
      draw();
      view.animate('flip', r.positions.map((p) => [0, p]), { duration: 300 });
    } else {
      ctx.sfx('miss');
      kb.mark(letter, 'absent');
      draw();
      view.animate('shake', null);
      if (game.lives <= 2 && game.lives > 0) ctx.say('bad');
    }
    if (game.state !== 'playing') end();
  }
  function askWord() {
    if (finished) return;
    const input = h('input.text', { type: 'text', maxlength: L, 'aria-label': t('hm.guessWord'), style: { textTransform: 'uppercase', letterSpacing: '.15em' } });
    const close = () => wrap.remove();
    const go = () => {
      const w = input.value.trim().toUpperCase();
      close();
      if (!w) return;
      const r = game.guessWord(w);
      if (!r.ok) { ctx.hud.message(t('wd.short'), 'bad'); return; }
      if (!r.correct) { ctx.sfx('miss'); draw(); view.animate('shake', null); }
      if (game.state !== 'playing') end(); else draw();
    };
    input.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') go(); if (e.key === 'Escape') close(); });
    const wrap = h('div.modal-wrap', null, h('div.modal', null, h('h3', null, t('hm.guessWord')), input,
      h('div.actions', null, h('button.btn.primary', { type: 'button', onClick: go }, t('hm.solve')), h('button.btn', { type: 'button', onClick: close }, t('ui.close')))));
    document.body.append(wrap);
    input.focus();
  }
  function end(timeUp = false) {
    if (finished) return;
    finished = true;
    timer?.stop();
    if (timeUp) game.timeout?.();
    const won = game.state === 'won';
    draw(!won);
    if (won) { ctx.hud.message(t('hm.saved'), 'good big', 2000); view.animate('wave', null); ctx.sfx('win'); }
    else { ctx.hud.message(t('hm.hanged'), 'bad big', 2000); ctx.sfx('lose'); ctx.pulse(); }
    const youMiss = won ? game.misses : 99, oppMiss = ai.solved ? ai.misses : 99;
    ctx.hud.setScores(game.misses, ai.misses);
    let winner = youMiss < oppMiss ? 'player' : youMiss > oppMiss ? 'opponent' : 'draw';
    if (winner === 'draw' && won) winner = 'player';
    setTimeout(() => result.resolve({
      winner, you: won ? game.score() : 0, opp: ai.solved ? 10 * L + 5 * (game.maxLives - ai.misses) : 0,
      detail: t('wd.answer', { word: game.word }) + ' · ' + (ai.solved ? t('hm.oppMisses', { name: ctx.opponentName, n: ai.misses }) : t('wd.oppFailed', { name: ctx.opponentName })),
    }), 2200);
  }

  draw();
  view.animate('drop', null, { stagger: 50 });
  ctx.hud.setTurn('player');
  const limit = game.timeLimit || (ctx.timers && ctx.boss ? 120 : 0);
  if (limit && ctx.timers) timer = ctx.hud.timer(Math.round(limit * ctx.timeFactor), () => end(true));
  if (ctx.demo) {
    const g = game.aiGuesser ? game.aiGuesser('hard', ctx.rng.fork('demo')) : null;
    (async () => {
      while (!finished && !destroyed && g) {
        await ctx.aiWait(1100);
        if (finished || destroyed) return;
        const m = g.next(game.view());
        guess.auto = true;
        if (m.type === 'letter') guess(m.letter);
        else { game.guessWord(m.word); draw(); if (game.state !== 'playing') end(); }
        guess.auto = false;
      }
    })();
  }

  return {
    result,
    key(ev, action, letter) {
      if (action === 'submit') { askWord(); return true; }
      if (letter) { guess(letter); return true; }
      return false;
    },
    hint() {
      if (finished) return false;
      const l = game.hint(true);
      if (!l) return false;
      kb.mark(l, 'correct');
      draw();
      if (game.state !== 'playing') end();
      return true;
    },
    setView: (m) => view.setMode(m),
    destroy() { destroyed = true; clearInterval(iv); timer?.stop(); view.destroy(); },
  };
}
