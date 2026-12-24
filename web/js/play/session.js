// A match: the HUD, the opponent on screen, rounds of one or more games,
// hearts and hints, the pause menu, and the result (campaign progress,
// stat gains, unlocking, the top 10).
//
// Every game has a controller module js/play/<game>.js:
//   export async function createRound(ctx) -> {
//     result: Promise<{winner:'player'|'opponent'|'draw', you, opp, detail?}>,
//     key?(ev, action, letter) -> bool, hint?() -> bool, setView?(mode), resetCamera?(),
//     pause?(), resume?(), destroy() }
// ctx is built by makeCtx() below.
import { h, $, clear, icon, sleep } from '../dom.js';
import { app, setScene, ui, sfx, music, toast, qualityLevel, flagScreen, flagDialog } from '../app.js';
import { t, getLanguage, num } from '../i18n.js';
import { pushKeys } from '../input.js';
import { Rng } from '../core/rng.js';
import { loadDict } from '../core/dict.js';
import {
  LEVELS, aiSkill, heartsFor, hintsFor, timeFactor, powerFor, levelScore, levelGains, starsFor, rankOf,
} from '../campaign.js';
import { showHelp, showSettings, finishRun, playFilmSafe, confirmBox, portraitEl } from '../ui.js';
import { startGimmick } from './bossfx.js';

const SAY = { good: 3, bad: 3, mine: 3, win: 2, lose: 2 };

export async function runMatch(opts) {
  const m = new Match(opts);
  app.match = m;
  try { await m.run(); } catch (e) { console.error(e); toast(String(e.message || e), 'bad', 5000); m.cleanup(); opts.onExit?.(); }
}

class Match {
  constructor(o) {
    this.o = o;
    this.st = app.store.settings;
    this.pr = app.store.progress;
    this.campaign = o.mode === 'campaign';
    this.demo = !!o.demo;
    this.lang = o.lang || (this.st.dictionary === 'auto' ? getLanguage() : this.st.dictionary);
    const stats = this.campaign ? this.pr.stats : { stamina: 10, strength: 10 };
    this.heartsStart = this.campaign ? heartsFor(stats) : 3;
    this.hearts = this.heartsStart;
    this.hints = this.demo ? 0 : this.campaign ? hintsFor(stats) : 3;
    this.timeFactor = this.campaign ? timeFactor(stats) : 1;
    this.power = this.campaign ? powerFor(stats) : 0;
    this.skill = this.campaign ? aiSkill(o.difficulty, o.level) : { skill: ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'].indexOf(o.difficulty), id: o.difficulty };
    this.wins = 0; this.losses = 0; this.round = 0; this.lostRounds = 0;
    this.view = o.view || this.st.view || '2d';
    this.rng = new Rng(o.seed ?? (Date.now() ^ Math.floor(Math.random() * 1e9)));
    this.started = performance.now();
    this.paused = false;
  }

  async run() {
    ui();
    clear($('#stage')); clear($('#hud'));
    this.scenePromise = setScene(this.o.scene, this.o.boss ? 'tense' : 'calm');
    music(this.o.level ? 'level-' + this.o.level : this.o.boss ? 'boss' : 'level-' + (1 + this.rng.int(39)));
    this.buildHud();
    this.removeKeys = pushKeys((ev, action, letter) => this.onKey(ev, action, letter));
    this.dict = await loadDict(this.lang);
    if (this.o.gimmick && !this.demo) this.gimmick = startGimmick(this.o.gimmick, { host: $('#stage'), scene: app.scene, sfx, opp: this.opp });
    while (true) {
      const spec = this.o.rounds[Math.min(this.round, this.o.rounds.length - 1)];
      this.round++;
      this.updateHud();
      const res = await this.playRound(spec);
      if (!res) return; // left the match
      if (res.winner === 'player') this.wins++;
      else if (res.winner === 'opponent') { this.losses++; this.lostRounds++; if (this.campaign) this.hearts--; }
      this.updateHud();
      const over = this.wins >= this.o.need || this.losses >= this.o.need || (this.campaign && this.hearts <= 0) ||
        (this.o.boss && this.round >= this.o.rounds.length && this.wins !== this.losses);
      await this.roundBanner(res, over);
      if (over) break;
    }
    const won = this.wins >= this.o.need || (this.o.boss && this.wins > this.losses && this.hearts > 0);
    await this.finish(won);
  }

  // ---- HUD ---------------------------------------------------------------
  buildHud() {
    const hud = $('#hud');
    this.el = {};
    this.el.youScore = h('span.hud-score', null, '0');
    this.el.oppScore = h('span.hud-score', null, '0');
    this.el.hearts = h('div.hearts');
    this.el.round = h('div.hud-round');
    this.el.timer = h('div.hud-timer', { hidden: true }, h('span', null, ''), h('i'));
    this.el.you = h('div.hud-side.you', null, h('div.hud-avatar', null, ''),
      h('div.hud-who', null, h('b'), this.el.hearts), this.el.youScore);
    const oppAv = h('div.hud-avatar');
    portraitEl(this.o.opponent, 48).then((p) => oppAv.append(p));
    this.el.opp = h('div.hud-side.opp', null, oppAv, h('div.hud-who', null, h('b'), h('small')), this.el.oppScore);
    hud.append(h('div.hud-bar', null, this.el.you, h('div.hud-mid', null, this.el.round, this.el.timer), this.el.opp));
    this.el.hintCount = h('span.count', null, String(this.hints));
    this.el.tools = h('div.hud-tools', null,
      h('button.icon-btn', { type: 'button', 'data-label': 'hud.pause', onClick: () => this.pauseMenu() }, icon('pause')),
      this.demo ? null : h('button.icon-btn', { type: 'button', 'data-label': 'hud.hint', onClick: () => this.useHintButton() }, icon('bulb'), this.el.hintCount),
      h('button.icon-btn', { type: 'button', 'data-label': 'hud.view', onClick: () => this.toggleView() }, icon('cube')),
      h('button.icon-btn', { type: 'button', 'data-label': 'menu.help', onClick: () => this.pauseMenu('help') }, icon('help')));
    hud.append(this.el.tools);
    this.el.char = h('div.hud-opp-char');
    hud.append(this.el.char);
    if (this.demo) hud.append(this.el.demo = h('div.demo-banner'));
    this.labels();
    import('../art/character.js').then((mod) => {
      if (!this.el.char.isConnected || !mod.createCharacter) return;
      try {
        this.opp = mod.createCharacter(this.o.opponent, { size: 360 });
        this.el.char.append(this.opp.el);
        this.opp.setEmotion?.(this.o.boss ? 'smug' : 'happy');
        if (this.gimmick) this.gimmick.opp = this.opp;
      } catch (e) { console.warn(e); }
    }).catch(() => {});
  }
  /** Texts of the HUD in the current language. */
  labels() {
    const name = this.st.name || t('hud.you');
    this.el.you.querySelector('.hud-avatar').textContent = name.slice(0, 1).toUpperCase();
    this.el.you.querySelector('b').textContent = this.demo ? 'CPU' : name;
    this.el.opp.querySelector('b').textContent = t(`char.${this.o.opponent}.name`);
    this.el.opp.querySelector('small').textContent = t('diff.' + this.skill.id);
    for (const b of this.el.tools.querySelectorAll('[data-label]')) { b.title = t(b.dataset.label); b.setAttribute('aria-label', b.title); }
    if (this.el.demo) this.el.demo.textContent = t('demo.banner');
    this.updateHud();
  }
  updateHud() {
    clear(this.el.hearts);
    if (this.campaign) for (let i = 0; i < this.heartsStart; i++) this.el.hearts.append(icon('heart', i < this.hearts ? '' : 'lost'));
    this.el.round.textContent = t('hud.roundOf', { n: this.round, need: this.o.need }) + ' · ' + t('hud.wins', { you: this.wins, opp: this.losses });
    if (this.el.hintCount) this.el.hintCount.textContent = String(this.hints);
  }
  setScores(you, opp) {
    for (const [el, v] of [[this.el.youScore, you], [this.el.oppScore, opp]]) {
      const s = num(v ?? 0);
      if (el.textContent !== s) { el.textContent = s; el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
    }
  }
  setTurn(side) {
    this.el.you.classList.toggle('turn', side === 'player');
    this.el.opp.classList.toggle('turn', side === 'opponent');
  }
  message(text, kind = '', ms = 1600) {
    const m = h('div.hud-msg' + (kind ? '.' + kind.split(' ').join('.') : ''), null, text);
    $('#hud').append(m);
    setTimeout(() => m.classList.add('out'), ms);
    setTimeout(() => m.remove(), ms + 450);
  }
  floatPoints(x, y, text) {
    const f = h('div.float-pts', { style: { left: x + 'px', top: y + 'px' } }, text);
    $('#hud').append(f);
    setTimeout(() => f.remove(), 1400);
  }
  say(kind, emotion) {
    if (!this.opp) return;
    const n = SAY[kind];
    const key = n ? `say.${kind}.${1 + Math.floor(Math.random() * n)}` : kind;
    const emo = emotion || { good: 'surprised', bad: 'laugh', mine: 'smug', win: 'happy', lose: 'sad' }[kind];
    try {
      if (emo) this.opp.setEmotion?.(emo);
      const gest = { win: 'cheer', lose: 'facepalm', mine: 'point', bad: 'shrug' }[kind];
      if (gest && (kind === 'win' || kind === 'lose' || Math.random() < 0.35)) this.opp.gesture?.(gest)?.catch?.(() => {});
      if (this.st.bubbles) this.opp.say?.(t(key), 1800); else this.opp.talk?.(true), setTimeout(() => this.opp?.talk?.(false), 900);
      clearTimeout(this.emoTimer);
      this.emoTimer = setTimeout(() => this.opp?.setEmotion?.(this.o.boss ? 'smug' : 'neutral'), 2600);
    } catch { /* art optional */ }
  }

  /** A countdown timer shown in the HUD. Returns {stop, add, left, pause, resume}. */
  timer(seconds, onEnd) {
    this.timerObj?.stop();
    const el = this.el.timer;
    el.hidden = false;
    const total = seconds;
    let left = seconds, last = performance.now(), stopped = false, raf = 0, lastTick = Math.ceil(left);
    const self = this;
    const tick = (now) => {
      if (stopped) return;
      const dt = (now - last) / 1000; last = now;
      if (!self.paused) left -= dt;
      const s = Math.max(0, Math.ceil(left));
      el.firstChild.textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
      el.lastChild.style.width = (100 * Math.max(0, left) / total) + '%';
      el.classList.toggle('warn', left <= 10);
      if (s !== lastTick) { lastTick = s; if (s <= 10 && s > 0) sfx(s <= 5 ? 'timer_warn' : 'timer_tick'); }
      if (left <= 0) { stopped = true; el.classList.remove('warn'); onEnd?.(); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const obj = {
      stop() { stopped = true; cancelAnimationFrame(raf); el.classList.remove('warn'); },
      hide() { obj.stop(); el.hidden = true; },
      add(sec) { left = Math.max(0.5, left + sec); },
      left: () => Math.max(0, left),
      elapsed: () => total - Math.max(0, left),
    };
    this.timerObj = obj;
    return obj;
  }

  useHint() {
    if (this.hints <= 0) { this.message(t('hint.none'), 'bad'); sfx('error'); return false; }
    this.hints--;
    this.updateHud();
    sfx('unlock');
    toast(t('hint.used', { n: this.hints }));
    return true;
  }
  useHintButton() {
    if (!this.ctrl?.hint) return;
    if (this.hints <= 0) { this.message(t('hint.none'), 'bad'); sfx('error'); return; }
    if (this.ctrl.hint() !== false) this.useHint();
  }
  toggleView() {
    this.view = this.view === '3d' ? '2d' : '3d';
    this.st.view = this.view; app.store.save();
    this.ctrl?.setView?.(this.view);
    sfx('swoosh');
  }

  makeCtx(spec) {
    const self = this;
    const stage = $('#stage');
    clear(stage);
    const root = h('div.play');
    stage.append(root);
    const timersOn = this.campaign || this.st.timers || this.demo;
    let tf = this.timeFactor;
    if (this.o.gimmick === 'shuffle') tf *= 0.85;
    if (this.o.gimmick === 'devour') tf *= 0.8;
    return {
      root, game: spec.game, rules: spec.rules, dict: this.dict, lang: this.lang, rng: this.rng.fork(spec.game + this.round),
      difficulty: this.skill.id, skill: this.skill.skill, level: this.o.level, boss: !!this.o.boss, gimmick: this.o.gimmick || null,
      demo: this.demo, view: this.view, theme: this.st.theme, quality: qualityLevel(), timers: timersOn, timeFactor: tf, power: this.power,
      reducedMotion: !!this.st.reducedMotion, colorblind: !!this.st.colorblind,
      opponentName: t(`char.${this.o.opponent}.name`), t,
      get opp() { return self.opp; },
      sfx, say: (k, e) => self.say(k, e),
      hud: {
        setScores: (a, b) => self.setScores(a, b), setTurn: (s) => self.setTurn(s), message: (s, k, ms) => self.message(s, k, ms),
        floatPoints: (x, y, s) => self.floatPoints(x, y, s), timer: (sec, fn) => self.timer(sec, fn), hideTimer: () => self.timerObj?.hide(),
      },
      useHint: () => self.useHint(),
      isPaused: () => self.paused,
      /** waits ms (scaled by the AI speed setting), holding while paused */
      aiWait: async (ms) => { await sleep(ms * (self.st.aiSpeed || 1) * (self.demo ? 0.7 : 1)); while (self.paused) await sleep(100); },
      pulse: () => app.scene?.pulse?.(),
    };
  }

  async playRound(spec) {
    let mod;
    try { mod = await import(`./${spec.game}.js`); } catch (e) { throw new Error('game ' + spec.game + ': ' + e.message); }
    this.setScores(0, 0);
    this.setTurn(null);
    this.timerObj?.hide();
    this.message(t(`game.${spec.game}.name`) + ' · ' + t(`rules.${spec.game}.${spec.rules}.name`), 'big', 1500);
    const ctx = this.makeCtx(spec);
    this.ctx = ctx;
    this.ctrl = await mod.createRound(ctx);
    this.leave = null;
    const quit = new Promise((r) => { this.leave = r; });
    const res = await Promise.race([this.ctrl.result, quit]);
    this.timerObj?.hide();
    try { this.ctrl.destroy?.(); } catch (e) { console.warn(e); }
    this.ctrl = null;
    if (res === 'quit') return null;
    if (res === 'restart') { this.round--; return this.playRound(spec).then((r) => { if (r) this.round++; return r; }); }
    return res;
  }

  async roundBanner(res, over) {
    if (res.winner === 'player') { sfx('word_ok'); this.say('lose'); app.scene?.setMood?.('victory'); }
    else if (res.winner === 'opponent') { sfx('lose'); this.say('win'); }
    const key = res.winner === 'player' ? 'round.won' : res.winner === 'opponent' ? 'round.lost' : 'round.draw';
    if (over && !this.demo) { await sleep(900); return; }
    const box = h('div.modal-wrap');
    const fill = () => { clear(box).append(h('div.modal.result.' + (res.winner === 'player' ? 'win' : 'lose'), null,
      h('h2', null, t(key)),
      h('p.score-line', null, t('match.score', { you: num(res.you ?? 0), opp: num(res.opp ?? 0) })),
      res.detail ? h('p', null, res.detail) : null,
      h('p', null, t('hud.wins', { you: this.wins, opp: this.losses })),
      this.campaign && res.winner === 'opponent' ? h('p', null, t('level.heartsLeft', { n: this.hearts })) : null,
      h('div.actions', null, h('button.btn.primary', { type: 'button', autofocus: true, onClick: () => close() }, t('round.next'))))); box.querySelector('button').focus(); };
    let close;
    const done = new Promise((r) => { close = () => { box.remove(); rm(); closed(); r(); }; });
    const rm = pushKeys(Object.assign((ev) => { if (ev.code === 'Enter' || ev.code === 'Space' || ev.code === 'Escape') { close(); return true; } return false; }, { modal: true }));
    document.body.append(box);
    fill();
    const closed = this.demo ? () => {} : flagDialog(fill);
    if (this.demo) setTimeout(() => close(), 2500);
    await done;
    app.scene?.setMood?.(this.o.boss ? 'tense' : 'calm');
  }

  async finish(won) {
    const secs = (performance.now() - this.started) / 1000;
    this.cleanupGame();
    if (this.demo) { this.cleanup(); return this.o.onExit?.(); }
    if (won && this.campaign && this.o.level !== 40) { this.opp?.setEmotion?.('sad'); await playFilmSafe('victory'); }
    if (won) { sfx('win'); music('victory', { then: 'menu' }); app.scene?.setMood?.('victory'); this.opp?.setEmotion?.('sad'); }
    else { sfx('lose'); music('defeat', { then: 'menu' }); app.scene?.setMood?.('defeat'); this.opp?.setEmotion?.('laugh'); }
    const root = ui();
    const body = h('div.result.' + (won ? 'win' : 'lose'));
    let actions, content; // content() builds the texts in the current language
    if (this.campaign) {
      const n = this.o.level;
      const run = this.pr.run;
      run.seconds += secs;
      if (won) {
        const flawless = this.lostRounds === 0;
        const pts = levelScore(n, run.difficulty, this.hearts, flawless);
        const stars = starsFor(this.hearts, this.heartsStart, flawless);
        const before = rankOf(this.pr.stats.xp).rank;
        const g = levelGains(n);
        const xp = pts;
        Object.assign(this.pr.stats, { xp: this.pr.stats.xp + xp, stamina: this.pr.stats.stamina + g.stamina, strength: this.pr.stats.strength + g.strength, wins: this.pr.stats.wins + 1 });
        this.pr.stars[n] = Math.max(this.pr.stars[n] || 0, stars);
        const unlockedNew = n < 40 && this.pr.unlocked <= n;
        this.pr.unlocked = Math.max(this.pr.unlocked, Math.min(40, n + 1));
        if (n >= run.level) { run.score += pts; run.wins++; run.beaten = Math.max(run.beaten, n); run.level = Math.min(40, n + 1); }
        app.store.save();
        const after = rankOf(this.pr.stats.xp).rank;
        sfx('levelup');
        const { stamina, strength } = this.pr.stats;
        content = () => [n === 40 ? h('h2', null, t('level.campaignDone')) : null, h('h2', null, t('level.won', { n })),
          h('div.stars', null, [1, 2, 3].map((i) => icon('star', i <= stars ? 'on' : ''))),
          h('p.score-line', null, t('level.points', { n: num(pts) })),
          h('h3', null, t('level.gains')),
          h('div.gains', null, h('span', null, t('level.xp')), h('b', null, '+' + num(xp) + (after > before ? ' ▲ ' + t('ui.rank', { n: after }) : '')),
            h('span', null, t('level.stamina')), h('b', null, `${stamina - g.stamina} → ${stamina}`),
            h('span', null, t('level.strength')), h('b', null, `${strength - g.strength} → ${strength}`)),
          unlockedNew ? h('p', null, '🔓 ', t('level.unlocked', { n: n + 1 })) : null];
        if (n === 40) {
          await playFilmSafe('finale');
          await finishRun('complete');
          actions = [['match.menu', () => this.exit(), 'primary']];
        } else {
          actions = [['match.continue', async () => { this.cleanup(); const { briefing } = await import('../ui.js'); briefing(n + 1); }, 'primary'], ['match.menu', () => this.exit()]];
        }
      } else {
        run.losses++;
        app.store.save();
        content = () => [h('h2', null, t('level.lost', { n })), this.hearts <= 0 ? h('p', null, t('level.outOfHearts')) : null,
          h('p.score-line', null, t('hud.wins', { you: this.wins, opp: this.losses }))];
        actions = [['match.retry', () => { this.cleanup(); runMatch(this.o); }, 'primary'], ['match.menu', () => this.exit()]];
      }
    } else {
      this.pr.played[this.o.game] = (this.pr.played[this.o.game] || 0) + 1;
      app.store.save();
      content = () => [h('h2', null, t(won ? 'match.won' : 'match.lost')), h('p.score-line', null, t('hud.wins', { you: this.wins, opp: this.losses }))];
      actions = [['match.again', () => { this.cleanup(); runMatch(this.o); }, 'primary'], ['match.menu', () => this.exit()]];
    }
    const fill = () => {
      const acts = h('div.actions', null, actions.map(([k, fn, cls]) => h('button.btn.big' + (cls ? '.' + cls : ''), { type: 'button', onClick: () => { sfx('click'); fn(); } }, t(k))));
      clear(body).append(...content().filter(Boolean), acts);
      acts.querySelector('button')?.focus();
    };
    root.append(h('div.screen', null, h('section.panel', null, h('div.panel-body', null, body))));
    fill();
    flagScreen(fill);
    this.removeKeys?.();
    this.removeKeys = pushKeys((ev) => { if (ev.code === 'Escape') { this.exit(); return true; } return false; });
    if (won && this.campaign && this.o.level !== 40) setTimeout(() => { if (body.isConnected) playVictoryBurst(); }, 200);
  }

  exit() { this.cleanup(); this.o.onExit?.(); }

  cleanupGame() {
    try { this.ctrl?.destroy?.(); } catch { /* ignore */ }
    this.ctrl = null;
    this.timerObj?.hide();
    this.gimmick?.stop();
    this.gimmick = null;
  }
  cleanup() {
    this.cleanupGame();
    this.removeKeys?.(); this.removeKeys = null;
    try { this.opp?.destroy?.(); } catch { /* ignore */ }
    this.opp = null;
    clear($('#stage')); clear($('#hud'));
    if (app.match === this) app.match = null;
  }

  onKey(ev, action, letter) {
    if (this.demo) { this.leave?.('quit'); this.cleanup(); this.o.onExit?.(); return true; }
    if (action === 'pause') { this.pauseMenu(); return true; }
    if (action === 'help') { this.pauseMenu('help'); return true; }
    if (action === 'view') { this.toggleView(); return true; }
    if (action === 'camera') { this.ctrl?.resetCamera?.(); return true; }
    if (action === 'hint') { this.useHintButton(); return true; }
    if (this.ctrl?.key) return !!this.ctrl.key(ev, action, letter);
    return false;
  }

  pauseMenu(open) {
    if (this.paused) return;
    this.paused = true;
    this.ctrl?.pause?.();
    app.audio?.duck?.(true);
    const close = () => { wrap.remove(); rm(); closed(); this.paused = false; this.ctrl?.resume?.(); app.audio?.duck?.(false); };
    const item = (k, fn, cls) => h('button.btn.big' + (cls ? '.' + cls : ''), { type: 'button', onClick: () => { sfx('click'); fn(); } }, t(k));
    const backHere = () => { ui(); document.body.append(wrap); fill(); this.restoreKeys(); };
    const wrap = h('div.modal-wrap');
    const fill = () => { clear(wrap).append(h('div.modal.pause', null, h('h3', null, t('pause.title')),
      item('pause.resume', close, 'primary'),
      item('pause.restart', () => { close(); this.leave?.('restart'); }),
      item('pause.help', () => { wrap.remove(); rm(); showHelp(this.ctrl ? this.o.rounds[0].game : 'about', backHere); }),
      item('pause.settings', () => { wrap.remove(); rm(); showSettings('look', () => { import('../ui.js').then((u) => u.applySettings()); backHere(); }); }),
      item('pause.quit', () => confirmBox('pause.quitQ', () => {
        close();
        if (this.campaign) { this.pr.run && (this.pr.run.losses++, this.pr.run.seconds += (performance.now() - this.started) / 1000); app.store.save(); }
        this.leave?.('quit'); this.cleanup(); this.o.onExit?.();
      })))); wrap.querySelector('button').focus(); };
    let rm = pushKeys(Object.assign((ev) => { if (ev.code === 'Escape') { close(); return true; } return false; }, { modal: true }));
    this.restoreKeys = () => { rm = pushKeys(Object.assign((ev) => { if (ev.code === 'Escape') { ui(); close(); return true; } return false; }, { modal: true })); };
    document.body.append(wrap);
    fill();
    const closed = flagDialog(fill);
    if (open === 'help') { wrap.remove(); rm(); showHelp(this.o.rounds[0].game, backHere); }
  }
}

/** Confetti burst for a won level (a short version of the victory film). */
function playVictoryBurst() {
  const host = $('#hud');
  const colors = ['#ffd166', '#ef476f', '#06d6a0', '#118ab2', '#f78c6b', '#fff'];
  for (let i = 0; i < 80; i++) {
    const p = h('i.confetti', { style: { position: 'absolute', left: (50 + (Math.random() - 0.5) * 30) + '%', top: '40%', width: '10px', height: '14px', background: colors[i % colors.length], borderRadius: '2px', zIndex: 30, pointerEvents: 'none' } });
    host.append(p);
    const dx = (Math.random() - 0.5) * 900, dy = -300 - Math.random() * 400;
    p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px) rotate(${Math.random() * 720}deg)`, opacity: 1, offset: 0.5 }, { transform: `translate(${dx * 1.3}px, ${dy + 900}px) rotate(${Math.random() * 1440}deg)`, opacity: 0 }], { duration: 2200 + Math.random() * 800, easing: 'cubic-bezier(.2,.7,.4,1)' });
    setTimeout(() => p.remove(), 3200);
  }
}
