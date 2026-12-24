// Menus: title, quick play, campaign map, settings, help, top 10.
import { h, $, $$, clear, icon, sleep } from './dom.js';
import { app, setScene, toast, ui, sfx, music, flagScreen, flagDialog, redrawAll } from './app.js';
import { t, LANGS, setLanguage, getLanguage, num, dateFmt } from './i18n.js';
import { flagSVG, LANG_NAMES } from './flags.js';
import { gameIcon } from './gameicons.js';
import { pushKeys, keyName, setBindings } from './input.js';
import { ACTIONS, DEFAULT_KEYS } from './store.js';
import {
  LEVELS, GAMES, GAME_RULESETS, DIFFICULTIES, OPPONENTS, BOSSES, SCENE_OF, newRun,
  heartsFor, hintsFor, timeFactor, powerFor, rankOf, rankTitleKey, aiSkill,
} from './campaign.js';
import { framed, exitToArcade } from './arcade.js';

const SCENE_IDS = ['paper', 'club', 'garden', 'cafe', 'gameroom', 'livingroom', 'beach', 'woods', 'jungle', 'lounge', 'office', 'train'];
const THEME_IDS = ['classic', 'feud', 'retro', 'newsprint', 'neon', 'pastel', 'wood', 'contrast'];

let charMod = null;
async function characters() {
  if (!charMod) { try { charMod = await import('./art/character.js'); } catch (e) { console.warn('characters', e); charMod = {}; } }
  return charMod;
}
/** Static portrait element (or a placeholder while the art is missing). */
export async function portraitEl(id, size = 96) {
  const m = await characters();
  try { if (m.portrait) { const el = m.portrait(id, size); el.classList?.add('portrait'); return el; } } catch (e) { console.warn(e); }
  return h('div.portrait.placeholder', { style: { width: size + 'px', height: size + 'px' } }, t(`char.${id}.name`).slice(0, 1));
}
function portraitSlot(id, size) {
  const slot = h('div.portrait-slot', { style: { width: size + 'px', height: size + 'px' } });
  portraitEl(id, size).then((el) => slot.append(el));
  return slot;
}

let removeKeys = null;
function screenKeys(handler) { removeKeys?.(); removeKeys = handler ? pushKeys(handler) : null; }

function btn(label, onClick, { cls = '', ico, title } = {}) {
  return h('button.btn' + (cls ? '.' + cls.split(' ').join('.') : ''), { type: 'button', title, onClick: (e) => { sfx('click'); onClick(e); } }, ico ? icon(ico) : null, h('span', null, label));
}
function panel(title, onBack, ...body) {
  return h('section.panel', null,
    h('header.panel-head', null,
      onBack ? h('button.icon-btn.back', { type: 'button', 'aria-label': t('ui.back'), onClick: () => { sfx('click'); onBack(); } }, icon('back')) : null,
      h('h2', null, title)),
    h('div.panel-body', null, ...body));
}
function backKeys(onBack) { screenKeys((ev, action) => { if (action === 'pause' || ev.code === 'Escape') { onBack(); return true; } return false; }); }

/** A flag was picked: store the choice and redraw what is on screen. */
export function pickLanguage(l) { sfx('click'); changeLanguage(l); redrawAll(); }
export function changeLanguage(l) {
  app.store.settings.language = l;
  app.store.save();
  setLanguage(l);
  document.title = t('app.title');
}

// ---------------------------------------------------------------------------
// Title

let idleTimer = null;
let titleChar = null;
export function showTitle() {
  app.busy = false;
  clear($('#stage')); clear($('#hud'));
  const root = ui();
  music('title');
  const scenes = SCENE_IDS;
  setScene(scenes[Math.floor(Date.now() / 60000) % scenes.length]);
  const logo = h('h1.logo', { 'aria-label': 'Ordjakt' },
    [['O', 1], ['R', 1], ['D', 2], ['J', 8], ['A', 1], ['K', 5], ['T', 1]].map(([c, v], i) =>
      h('span.ltile', { style: { animationDelay: (0.08 * i) + 's' } }, h('b', null, c), h('i', null, v))));
  const items = [
    ['menu.campaign', 'map', () => showCampaign()],
    ['menu.quick', 'play', () => showQuickPlay()],
    ['menu.demo', 'film', () => startDemo()],
    ['menu.top10', 'trophy', () => showTop10()],
    ['menu.help', 'help', () => showHelp()],
    ['menu.settings', 'gear', () => showSettings()],
  ];
  if (framed || app.server.exitUrl) items.push([framed ? 'menu.exitArcade' : 'menu.exit', 'exit', () => exitGame()]);
  const menu = h('nav.title-menu', null, items.map(([k, ico, fn], i) => btn(t(k), fn, { ico, cls: i === 0 ? 'primary big' : 'big' })));
  const s = app.store.progress.stats;
  const r = rankOf(s.xp);
  const badge = h('div.title-badge', null,
    h('span.rank', null, t('ui.rank', { n: r.rank }), ' · ', t(rankTitleKey(r.rank))),
    h('span', null, '⭐ ', num(s.xp), ' XP'));
  const charHost = h('div.title-char');
  flagScreen(() => showTitle());
  root.append(h('div.screen.title-screen', null, logo, h('p.tagline', null, t('app.tagline')), menu, badge, charHost,
    h('footer.title-foot', null, t('app.version', { v: app.server.version || 'dev' }))));
  // a random opponent waves from the side
  characters().then((m) => {
    if (!m.createCharacter || !root.isConnected) return;
    titleChar?.destroy?.();
    const id = OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];
    try {
      titleChar = m.createCharacter(id, { size: 340 });
      charHost.append(titleChar.el);
      setTimeout(() => { titleChar?.gesture?.('wave'); titleChar?.setEmotion?.('happy'); }, 900);
      setTimeout(() => { if (charHost.isConnected) titleChar?.say?.(t(`char.${id}.hello`), 3200); }, 1600);
    } catch (e) { console.warn(e); }
  });
  menu.querySelector('button')?.focus();
  menuKeys(menu);
  armIdle();
}
function leaveTitle() { clearTimeout(idleTimer); titleChar?.destroy?.(); titleChar = null; }

function armIdle() {
  clearTimeout(idleTimer);
  const secs = app.server.demoIdle ?? 60;
  if (!secs) return;
  const reset = () => { clearTimeout(idleTimer); idleTimer = setTimeout(() => { if ($('.title-screen')) startDemo(); }, secs * 1000); };
  reset();
  for (const ev of ['pointerdown', 'keydown', 'pointermove']) window.addEventListener(ev, reset, { passive: true });
}

/** Arrow keys move the focus through a menu. */
function menuKeys(menu) {
  screenKeys((ev, action) => {
    const btns = $$('button', menu);
    const i = btns.indexOf(document.activeElement);
    if (action === 'down' || action === 'right') { btns[(i + 1) % btns.length]?.focus(); sfx('hover'); return true; }
    if (action === 'up' || action === 'left') { btns[(i - 1 + btns.length) % btns.length]?.focus(); sfx('hover'); return true; }
    return false;
  });
}

export function exitGame() {
  app.audio?.stopMusic?.(300);
  if (framed) exitToArcade('menu');
  else if (app.server.exitUrl) location.href = app.server.exitUrl;
}

async function startDemo() {
  leaveTitle();
  const { runDemo } = await import('./play/demo.js');
  runDemo(() => showTitle());
}

// ---------------------------------------------------------------------------
// Quick play

export function showQuickPlay(step = 'game') {
  leaveTitle();
  music('menu');
  const st = app.store.settings;
  const root = ui();
  const back = () => (step === 'game' ? showTitle() : showQuickPlay('game'));
  backKeys(back);
  if (step === 'game') {
    const cards = h('div.game-cards', null, GAMES.map((g) => h('button.game-card', {
      type: 'button', 'data-game': g, onClick: () => { sfx('click'); st.variant = g; if (!GAME_RULESETS[g].includes(st.ruleset)) st.ruleset = GAME_RULESETS[g][0]; app.store.save(); showQuickPlay('options'); },
    }, h('div.gc-ico', { html: gameIcon(g) }), h('b', null, t(`game.${g}.name`)), h('small', null, t(`game.${g}.short`)))));
    flagScreen(() => showQuickPlay());
    root.append(h('div.screen', null, panel(t('quick.title'), back, h('p.lead', null, t('quick.pick')), cards)));
    cards.querySelector('button')?.focus();
    menuKeys(cards);
    return;
  }
  const g = st.variant;
  const sel = { ruleset: GAME_RULESETS[g].includes(st.ruleset) ? st.ruleset : GAME_RULESETS[g][0], difficulty: st.difficulty, opponent: st.quickOpponent || 'bea', scene: st.scenario, view: st.view, dict: st.dictionary };
  const rules = h('div.choice-grid', null, GAME_RULESETS[g].map((r) => choice(t(`rules.${g}.${r}.name`), t(`rules.${g}.${r}.desc`), sel.ruleset === r, () => { sel.ruleset = r; redraw(); })));
  const diffs = pills(DIFFICULTIES.map((d) => [d, t('diff.' + d)]), sel.difficulty, (v) => { sel.difficulty = v; });
  const dicts = pills([['auto', t('settings.sameAsMenu')], ...LANGS.map((l) => [l, LANG_NAMES[l]])], sel.dict, (v) => { sel.dict = v; });
  const opps = h('div.opp-grid', null, [...OPPONENTS, ...BOSSES].map((id) => h('button.opp' + (sel.opponent === id ? '.on' : ''), {
    type: 'button', title: t(`char.${id}.name`), onClick: (e) => { sfx('click'); sel.opponent = id; $$('.opp', opps).forEach((b) => b.classList.toggle('on', b === e.currentTarget)); },
  }, portraitSlot(id, 64), h('small', null, t(`char.${id}.name`)))));
  const scenes = pills([['auto', t('scene.auto')], ...SCENE_IDS.map((s) => [s, t('scene.' + s)])], sel.scene, (v) => { sel.scene = v; });
  const views = pills([['2d', '2D'], ['3d', '3D']], sel.view, (v) => { sel.view = v; });
  const go = btn(t('quick.start'), () => {
    Object.assign(st, { ruleset: sel.ruleset, difficulty: sel.difficulty, scenario: sel.scene, view: sel.view, dictionary: sel.dict, quickOpponent: sel.opponent });
    app.store.save();
    startQuick(g, sel);
  }, { ico: 'play', cls: 'primary big' });
  function redraw() { clear(rules).append(...GAME_RULESETS[g].map((r) => choice(t(`rules.${g}.${r}.name`), t(`rules.${g}.${r}.desc`), sel.ruleset === r, () => { sel.ruleset = r; redraw(); }))); }
  flagScreen(() => showQuickPlay('options'));
  root.append(h('div.screen', null, panel(t(`game.${g}.name`), back,
    h('div.opt-head', null, h('div.gc-ico.big', { html: gameIcon(g) }), h('p.lead', null, t(`game.${g}.desc`))),
    field(t('quick.ruleset'), rules),
    field(t('settings.difficulty'), diffs),
    field(t('settings.dictionary'), dicts),
    field(t('quick.opponent'), opps),
    field(t('settings.scenario'), scenes),
    field(t('settings.view'), views),
    h('div.actions', null, go))));
  go.focus();
}
async function startQuick(game, sel) {
  const { runMatch } = await import('./play/session.js');
  const scene = sel.scene === 'auto' ? SCENE_OF[sel.opponent] : sel.scene;
  runMatch({
    mode: 'quick', game, rules: sel.ruleset, difficulty: sel.difficulty, opponent: sel.opponent, scene, view: sel.view,
    need: 1, rounds: [{ game, rules: sel.ruleset }], level: null,
    onExit: () => showQuickPlay('options'),
  });
}

function choice(title, desc, on, fn) {
  return h('button.choice' + (on ? '.on' : ''), { type: 'button', 'aria-pressed': String(on), onClick: () => { sfx('click'); fn(); } }, h('b', null, title), h('small', null, desc));
}
function pills(opts, cur, fn) {
  const wrap = h('div.pills', { role: 'radiogroup' });
  for (const [v, label] of opts) {
    wrap.append(h('button.pill' + (v === cur ? '.on' : ''), {
      type: 'button', role: 'radio', 'aria-checked': String(v === cur),
      onClick: (e) => { sfx('click'); $$('.pill', wrap).forEach((b) => { b.classList.toggle('on', b === e.currentTarget); b.setAttribute('aria-checked', String(b === e.currentTarget)); }); fn(v); },
    }, label));
  }
  return wrap;
}
function field(label, control, hint) {
  return h('div.field', null, h('label.field-label', null, label), control, hint ? h('small.hint', null, hint) : null);
}

// ---------------------------------------------------------------------------
// Campaign

export function showCampaign(focusLevel) {
  leaveTitle();
  music('menu');
  const pr = app.store.progress;
  const st = app.store.settings;
  const root = ui();
  backKeys(() => showTitle());
  const s = pr.stats;
  const r = rankOf(s.xp);
  const run = pr.run;
  const statsBox = h('div.stats-card', null,
    h('div.stat-rank', null, h('b', null, t('ui.rank', { n: r.rank })), h('span', null, t(rankTitleKey(r.rank)))),
    bar(t('stats.xp'), r.into, r.need, 'xp', `${num(s.xp)} XP`),
    statRow('heart', t('stats.stamina'), s.stamina, t('stats.staminaHint', { hearts: heartsFor(s), time: Math.round((timeFactor(s) - 1) * 100) })),
    statRow('bulb', t('stats.strength'), s.strength, t('stats.strengthHint', { hints: hintsFor(s), power: powerFor(s) })),
    run ? h('div.run-info', null, t('campaign.run', { diff: t('diff.' + run.difficulty), score: num(run.score), level: run.level })) : null);
  const diffSel = pills(DIFFICULTIES.map((d) => [d, t('diff.' + d)]), run ? run.difficulty : st.difficulty, (v) => {
    if (run && run.difficulty !== v) {
      confirmBox('campaign.changeDiff', async () => { await finishRun('abandon'); pr.run = newRun(v, 1); st.difficulty = v; app.store.save(); showCampaign(); });
    } else { st.difficulty = v; app.store.save(); }
  });
  const map = h('div.campaign-map');
  for (let ch = 1; ch <= 4; ch++) {
    const row = h('div.chapter', { 'data-ch': ch }, h('h3', null, t(`chapter.${ch}`)));
    const path = h('div.chapter-path');
    for (const L of LEVELS.filter((l) => l.chapter === ch)) {
      const locked = L.n > pr.unlocked;
      const stars = pr.stars[L.n] || 0;
      const node = h('button.level-node' + (L.boss ? '.boss' : '') + (locked ? '.locked' : '') + (stars ? '.done' : ''), {
        type: 'button', disabled: locked, 'data-level': L.n, title: t('campaign.level', { n: L.n }),
        onClick: () => { sfx('click'); briefing(L.n); },
      },
      portraitSlot(L.opponent, L.boss ? 72 : 52),
      h('span.ln', null, L.n),
      L.boss ? null : h('span.lg', { html: gameIcon(L.rounds[0].game) }),
      h('span.stars', null, [1, 2, 3].map((i) => icon('star', i <= stars ? 'on' : ''))),
      locked ? icon('lock', 'lock') : null);
      path.append(node);
    }
    row.append(path);
    map.append(row);
  }
  flagScreen(() => showCampaign());
  root.append(h('div.screen', null, panel(t('campaign.title'), () => showTitle(),
    h('div.campaign-top', null, statsBox, h('div', null, field(t('settings.difficulty'), diffSel),
      h('div.actions', null,
        btn(run ? t('campaign.continue', { n: Math.min(run.level, 40) }) : t('campaign.start'), () => {
          if (!pr.run) { pr.run = newRun(st.difficulty, 1); app.store.save(); }
          briefing(Math.min(pr.run.level, pr.unlocked, 40));
        }, { ico: 'play', cls: 'primary big' }),
        run ? btn(t('campaign.endRun'), () => confirmBox('campaign.endRunQ', async () => { await finishRun('quit'); showCampaign(); }), { ico: 'x' }) : null))),
    map)));
  const target = focusLevel || (run ? run.level : pr.unlocked);
  setTimeout(() => $(`.level-node[data-level="${target}"]`, map)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 100);
}
function bar(label, v, max, cls, text) {
  return h('div.bar-row', null, h('span', null, label), h('div.bar.' + cls, null, h('i', { style: { width: Math.round(100 * v / Math.max(1, max)) + '%' } })), h('small', null, text));
}
function statRow(ico, label, v, hint) {
  return h('div.stat-row', null, icon(ico), h('span', null, label), h('b', null, v), h('small', null, hint));
}

/** The level briefing card: opponent, game, rules, then Play. */
export async function briefing(n) {
  const L = LEVELS[n - 1];
  const pr = app.store.progress;
  const st = app.store.settings;
  if (!pr.run) { pr.run = newRun(st.difficulty, n); app.store.save(); }
  const run = pr.run;
  const root = ui();
  backKeys(() => showCampaign(n));
  setScene(L.scene);
  const sk = aiSkill(run.difficulty, n);
  const games = L.rounds.map((r) => h('li', null, h('span.gi', { html: gameIcon(r.game) }), h('b', null, t(`game.${r.game}.name`)), ' – ', t(`rules.${r.game}.${r.rules}.name`)));
  const charHost = h('div.brief-char');
  const play = btn(t('campaign.play'), () => startLevel(n), { ico: 'play', cls: 'primary big' });
  flagScreen(() => briefing(n));
  root.append(h('div.screen', null, panel(t('campaign.level', { n }) + (L.boss ? ' · ' + t(L.mega ? 'campaign.megaboss' : 'campaign.boss') : ''), () => showCampaign(n),
    h('div.briefing', null, charHost,
      h('div.brief-text', null,
        h('h3', null, t(`char.${L.opponent}.name`)),
        h('p.quote', null, '“', t(`char.${L.opponent}.bio`), '”'),
        h('p', null, t('campaign.where', { scene: t('scene.' + L.scene) })),
        h('ul.brief-games', null, games),
        h('p', null, L.boss ? t('campaign.bossRule', { need: L.need, total: L.rounds.length }) : t('campaign.matchRule', { need: L.need })),
        L.boss ? h('p.gimmick', null, '⚠ ', t(`gimmick.${L.gimmick}`)) : null,
        h('p.small', null, t('campaign.aiLevel', { diff: t('diff.' + sk.id) }), ' · ', t('campaign.hearts', { n: heartsFor(pr.stats) }), ' · ', t('campaign.hints', { n: hintsFor(pr.stats) })),
        h('div.actions', null, play))))));
  play.focus();
  const m = await characters();
  if (m.createCharacter && charHost.isConnected) {
    try {
      const c = m.createCharacter(L.opponent, { size: 380 });
      charHost.append(c.el);
      c.setEmotion?.(L.boss ? 'smug' : 'happy');
      setTimeout(() => { if (charHost.isConnected) c.say?.(t(`char.${L.opponent}.taunt`), 3500); }, 500);
      const obs = new MutationObserver(() => { if (!charHost.isConnected) { c.destroy?.(); obs.disconnect(); } });
      obs.observe(document.body, { childList: true, subtree: true });
    } catch (e) { console.warn(e); }
  }
}

async function startLevel(n) {
  const L = LEVELS[n - 1];
  const pr = app.store.progress;
  const filmId = L.boss ? 'boss' + n : (n === 11 || n === 21 || n === 31) ? 'chapter' + L.chapter : null;
  if (filmId && !pr.seenFilms[filmId]) {
    pr.seenFilms[filmId] = true; app.store.save();
    await playFilmSafe(filmId);
  }
  const { runMatch } = await import('./play/session.js');
  const st = app.store.settings;
  runMatch({
    mode: 'campaign', level: n, difficulty: pr.run.difficulty, opponent: L.opponent, scene: L.scene, view: st.view,
    need: L.need, rounds: L.rounds, boss: L.boss, gimmick: L.gimmick,
    onExit: () => showCampaign(n),
  });
}

export async function playFilmSafe(id) {
  ui();
  try {
    const { playFilm } = await import('./cinema.js');
    await playFilm(id, { container: $('#film'), t, audio: app.audio, skippable: true });
  } catch (e) { console.warn('film', id, e); }
  clear($('#film'));
}

/** Ends the current campaign run and submits it to the top 10. */
export async function finishRun(reason) {
  const pr = app.store.progress;
  const run = pr.run;
  if (!run) return;
  pr.run = null;
  app.store.save();
  if (run.score <= 0) return;
  const name = await askName();
  if (!name) return;
  const entry = {
    name, score: run.score, difficulty: run.difficulty, startLevel: run.startLevel, level: run.beaten,
    seconds: Math.round(run.seconds), wins: run.wins, losses: run.losses,
  };
  app.store.data.local.push({ ...entry, date: new Date().toISOString() });
  app.store.data.local.sort((a, b) => b.score - a.score);
  app.store.data.local.length = Math.min(app.store.data.local.length, 30);
  app.store.save();
  if (app.server.scores) {
    try {
      const r = await fetch('api/scores', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(entry) });
      const j = await r.json().catch(() => ({}));
      if (r.ok && j.rank) toast(t('top.ranked', { rank: j.rank }), 'good', 4000);
      else if (!r.ok) toast(t('top.rejected'), 'bad');
    } catch { toast(t('top.offline'), 'bad'); }
  }
  void reason;
}

export function askName() {
  return new Promise((resolve) => {
    const st = app.store.settings;
    const input = h('input.text', { type: 'text', maxlength: 16, value: st.name || '', autocomplete: 'nickname' });
    const done = (ok) => {
      const v = input.value.trim().replace(/[^\p{L}\p{N} _.-]/gu, '').slice(0, 16);
      overlay.remove(); rm(); closed();
      if (ok && v) { st.name = v; app.store.save(); resolve(v); } else resolve(null);
    };
    const overlay = h('div.modal-wrap');
    const fill = () => {
      input.setAttribute('aria-label', t('top.name'));
      clear(overlay).append(h('div.modal', null, h('h3', null, t('top.enterName')), input,
        h('div.actions', null, btn(t('ui.ok'), () => done(true), { cls: 'primary' }), btn(t('ui.skip'), () => done(false)))));
      input.focus();
    };
    const rm = pushKeys(Object.assign((ev) => { if (ev.code === 'Enter') { done(true); return true; } if (ev.code === 'Escape') { done(false); return true; } return false; }, { modal: true }));
    input.addEventListener('keydown', (ev) => { if (ev.code === 'Enter') done(true); if (ev.code === 'Escape') done(false); });
    document.body.append(overlay);
    fill();
    const closed = flagDialog(fill);
    input.select();
  });
}

export function confirmBox(key, yes, no) {
  const close = () => { overlay.remove(); rm(); closed(); };
  const overlay = h('div.modal-wrap');
  const fill = () => {
    clear(overlay).append(h('div.modal', null, h('p', null, t(key)),
      h('div.actions', null, btn(t('ui.yes'), () => { close(); yes(); }, { cls: 'primary' }), btn(t('ui.no'), () => { close(); no?.(); }))));
    overlay.querySelector('button').focus();
  };
  const rm = pushKeys(Object.assign((ev) => { if (ev.code === 'Escape') { close(); no?.(); return true; } return false; }, { modal: true }));
  document.body.append(overlay);
  fill();
  const closed = flagDialog(fill);
}

// ---------------------------------------------------------------------------
// Settings

export function showSettings(tab = 'general', onBack = () => showTitle()) {
  leaveTitle();
  const st = app.store.settings;
  const root = ui();
  backKeys(onBack);
  const save = () => { app.store.save(); applySettings(); };
  const tabs = [['general', 'settings.tab.general'], ['game', 'settings.tab.game'], ['look', 'settings.tab.look'], ['audio', 'settings.tab.audio'], ['keys', 'settings.tab.keys'], ['data', 'settings.tab.data']];
  const body = h('div.settings-body');
  const tabBar = h('div.tabs', { role: 'tablist' }, tabs.map(([id, k]) => h('button.tab' + (id === tab ? '.on' : ''), { type: 'button', role: 'tab', 'aria-selected': String(id === tab), onClick: () => { sfx('click'); showSettings(id, onBack); } }, t(k))));
  if (tab === 'general') {
    body.append(
      field(t('settings.language'), h('div.lang-pick', null, LANGS.map((l) => h('button.lang' + (l === getLanguage() ? '.on' : ''), { type: 'button', onClick: () => { sfx('click'); changeLanguage(l); redrawAll(); } }, h('span.flag', { html: flagSVG(l) }), LANG_NAMES[l])))),
      field(t('settings.dictionary'), pills([['auto', t('settings.sameAsMenu')], ...LANGS.map((l) => [l, LANG_NAMES[l]])], st.dictionary, (v) => { st.dictionary = v; save(); }), t('settings.dictionaryHint')),
      field(t('settings.name'), (() => { const i = h('input.text', { type: 'text', maxlength: 16, value: st.name }); i.addEventListener('change', () => { st.name = i.value.trim().slice(0, 16); save(); }); return i; })()),
      toggle(t('settings.skipIntro'), st.skipIntro, (v) => { st.skipIntro = v; save(); }),
      toggle(t('settings.bubbles'), st.bubbles, (v) => { st.bubbles = v; save(); }));
  } else if (tab === 'game') {
    body.append(
      field(t('settings.difficulty'), pills(DIFFICULTIES.map((d) => [d, t('diff.' + d)]), st.difficulty, (v) => { st.difficulty = v; save(); }), t('settings.difficultyHint')),
      field(t('settings.aiSpeed'), range(0.25, 4, 0.25, st.aiSpeed, (v) => { st.aiSpeed = v; save(); }, (v) => '×' + v)),
      toggle(t('settings.timers'), st.timers, (v) => { st.timers = v; save(); }, t('settings.timersHint')),
      field(t('settings.view'), pills([['2d', '2D'], ['3d', '3D']], st.view, (v) => { st.view = v; save(); })));
  } else if (tab === 'look') {
    body.append(
      field(t('settings.theme'), h('div.choice-grid', null, THEME_IDS.map((id) => choice(t('theme.' + id), t('theme.' + id + '.desc'), st.theme === id, () => { st.theme = id; save(); showSettings('look', onBack); })))),
      field(t('settings.scenario'), pills([['auto', t('scene.auto')], ...SCENE_IDS.map((s) => [s, t('scene.' + s)])], st.scenario, (v) => { st.scenario = v; save(); })),
      colorField(t('settings.accent'), 'accent'), colorField(t('settings.tileColor'), 'tileColor'), colorField(t('settings.boardColor'), 'boardColor'),
      field(t('settings.uiScale'), range(0.75, 2, 0.05, st.uiScale, (v) => { st.uiScale = v; save(); }, (v) => Math.round(v * 100) + '%')),
      field(t('settings.quality'), pills([['auto', t('settings.q.auto')], ['low', t('settings.q.low')], ['high', t('settings.q.high')]], st.quality, (v) => { st.quality = v; save(); })),
      toggle(t('settings.reducedMotion'), st.reducedMotion, (v) => { st.reducedMotion = v; save(); }),
      toggle(t('settings.colorblind'), st.colorblind, (v) => { st.colorblind = v; save(); }));
  } else if (tab === 'audio') {
    body.append(
      field(t('settings.music'), range(0, 1, 0.05, st.musicVolume, (v) => { st.musicVolume = v; save(); }, (v) => Math.round(v * 100) + '%')),
      field(t('settings.sfx'), range(0, 1, 0.05, st.sfxVolume, (v) => { st.sfxVolume = v; save(); sfx('tile_place'); }, (v) => Math.round(v * 100) + '%')),
      toggle(t('settings.mute'), st.muted, (v) => { st.muted = v; save(); }));
  } else if (tab === 'keys') {
    const list = h('div.keymap');
    let listening = null;
    for (const a of ACTIONS) {
      const keysEl = h('span.keys', null, (st.keys[a] || []).map((k) => h('kbd', null, keyName(k))));
      const b = h('button.btn.small', { type: 'button', onClick: () => {
        sfx('click');
        if (listening) return;
        b.textContent = t('settings.pressKey');
        listening = pushKeys(Object.assign((ev) => {
          if (ev.code !== 'Escape' || a === 'pause') {
            for (const o of ACTIONS) st.keys[o] = (st.keys[o] || []).filter((k) => k !== ev.code);
            st.keys[a] = [ev.code, ...(st.keys[a] || [])].slice(0, 2);
            save();
          }
          listening(); listening = null;
          showSettings('keys', onBack);
          return true;
        }, { modal: true }));
      } }, t('settings.rebind'));
      list.append(h('div.key-row', null, h('span', null, t('action.' + a)), keysEl, b));
    }
    body.append(h('p.lead', null, t('settings.keysHint')), list,
      h('div.actions', null, btn(t('settings.resetKeys'), () => { st.keys = structuredClone(DEFAULT_KEYS); save(); showSettings('keys', onBack); })));
  } else if (tab === 'data') {
    body.append(
      h('p.lead', null, t('settings.dataHint')),
      h('div.actions', null,
        btn(t('settings.resetProgress'), () => confirmBox('settings.resetProgressQ', () => { app.store.resetProgress(); toast(t('settings.done')); })),
        btn(t('settings.resetSettings'), () => confirmBox('settings.resetSettingsQ', () => { app.store.resetSettings(); applySettings(); setLanguage(app.store.settings.language === 'auto' ? getLanguage() : app.store.settings.language); showSettings('data', onBack); })),
        btn(t('settings.replayIntro'), () => playFilmSafe('intro').then(() => showSettings('data', onBack)))));
  }
  flagScreen(() => showSettings(tab, onBack));
  root.append(h('div.screen', null, panel(t('menu.settings'), onBack, tabBar, body)));
}
function toggle(label, on, fn, hint) {
  const b = h('button.switch' + (on ? '.on' : ''), { type: 'button', role: 'switch', 'aria-checked': String(on), 'aria-label': label, onClick: () => { sfx('click'); on = !on; b.classList.toggle('on', on); b.setAttribute('aria-checked', String(on)); fn(on); } }, h('i'));
  return h('div.field.inline', null, h('label.field-label', null, label), b, hint ? h('small.hint', null, hint) : null);
}
function range(min, max, step, v, fn, fmt) {
  const out = h('output', null, fmt(v));
  const i = h('input.range', { type: 'range', min, max, step, value: v });
  i.addEventListener('input', () => { out.textContent = fmt(+i.value); });
  i.addEventListener('change', () => fn(+i.value));
  return h('div.range-wrap', null, i, out);
}
function colorField(label, key) {
  const st = app.store.settings;
  const i = h('input.color', { type: 'color', value: st[key] || '#c8a165' });
  i.addEventListener('change', () => { st[key] = i.value; app.store.save(); applySettings(); });
  const reset = h('button.btn.small', { type: 'button', onClick: () => { st[key] = ''; app.store.save(); applySettings(); i.value = '#c8a165'; } }, t('settings.default'));
  return field(label, h('div.color-wrap', null, i, reset));
}

/** Applies theme, colours, scale and volumes from the settings. */
export async function applySettings() {
  const st = app.store.settings;
  const root = document.documentElement;
  root.dataset.theme = st.theme;
  root.style.setProperty('--ui-scale', st.uiScale);
  root.classList.toggle('reduced-motion', !!st.reducedMotion);
  root.classList.toggle('colorblind', !!st.colorblind);
  if (st.accent) root.style.setProperty('--accent', st.accent); else root.style.removeProperty('--accent');
  try {
    const th = await import('./themes.js');
    const vars = th.cssVars(th.resolveTheme(st.theme, { accent: st.accent || undefined, tile: st.tileColor || undefined, board: st.boardColor || undefined }));
    for (const [k, v] of Object.entries(vars)) root.style.setProperty(k, v);
    if (st.accent) root.style.setProperty('--accent', st.accent);
  } catch { /* themes not loaded */ }
  setBindings(st.keys);
  app.audio?.setVolumes?.({ music: st.muted ? 0 : st.musicVolume, sfx: st.muted ? 0 : st.sfxVolume });
}

// ---------------------------------------------------------------------------
// Help

const HELP = ['about', 'start', 'campaign', 'crossplay', 'wordle', 'boggle', 'countdown', 'hangman', 'wordsearch', 'crossword', 'controls', 'settings', 'tips', 'arcade'];
export function showHelp(section = 'about', onBack = () => showTitle()) {
  leaveTitle();
  const root = ui();
  backKeys(onBack);
  const nav = h('nav.help-nav', null, HELP.map((s) => h('button.help-link' + (s === section ? '.on' : ''), { type: 'button', onClick: () => { sfx('paper'); showHelp(s, onBack); } },
    GAMES.includes(s) ? h('span.gi', { html: gameIcon(s) }) : null, t(`help.${s}.title`))));
  const content = h('article.help-content', null, h('h3', null, t(`help.${section}.title`)), richText(t(`help.${section}.body`)));
  if (GAMES.includes(section)) {
    content.append(h('h4', null, t('help.variants')), h('dl.variants', null, GAME_RULESETS[section].flatMap((r) => [h('dt', null, t(`rules.${section}.${r}.name`)), h('dd', null, t(`rules.${section}.${r}.desc`))])));
  }
  if (section === 'controls') content.append(keyTable());
  flagScreen(() => showHelp(section, onBack));
  root.append(h('div.screen', null, panel(t('menu.help'), onBack, h('div.help', null, nav, content))));
}
function keyTable() {
  const st = app.store.settings;
  return h('table.keytable', null, h('tbody', null, ACTIONS.map((a) => h('tr', null, h('td', null, t('action.' + a)), h('td', null, (st.keys[a] || []).map((k) => h('kbd', null, keyName(k))))))));
}
/** Very small markup: blank line = paragraph, "- " = list item, **bold**. */
export function richText(src) {
  const wrap = h('div.rich');
  for (const block of String(src).split(/\n\s*\n/)) {
    const lines = block.split('\n');
    if (lines.every((l) => l.trim().startsWith('- '))) {
      wrap.append(h('ul', null, lines.map((l) => h('li', { html: inline(l.trim().slice(2)) }))));
    } else wrap.append(h('p', { html: inline(block) }));
  }
  return wrap;
}
function inline(s) {
  return s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\n/g, '<br>');
}

// ---------------------------------------------------------------------------
// Top 10

export async function showTop10(diff = app.store.settings.difficulty, onBack = () => showTitle()) {
  leaveTitle();
  music('menu');
  const root = ui();
  backKeys(onBack);
  const tabs = h('div.tabs', null, DIFFICULTIES.map((d) => h('button.tab' + (d === diff ? '.on' : ''), { type: 'button', onClick: () => { sfx('click'); showTop10(d, onBack); } }, t('diff.' + d))));
  const list = h('div.top-list', null, h('p.lead', null, t('ui.loading')));
  flagScreen(() => showTop10(diff, onBack));
  root.append(h('div.screen', null, panel(t('menu.top10'), onBack, tabs, list)));
  let entries = [];
  let source = 'server';
  if (app.server.scores) {
    try { const r = await fetch('api/scores?difficulty=' + encodeURIComponent(diff)); if (r.ok) entries = (await r.json()).entries || []; else source = 'local'; } catch { source = 'local'; }
  } else source = 'local';
  if (source === 'local') entries = app.store.data.local.filter((e) => e.difficulty === diff).slice(0, 10);
  clear(list);
  if (!entries.length) { list.append(h('p.lead', null, t('top.empty'))); return; }
  list.append(h('table.top', null,
    h('thead', null, h('tr', null, h('th', null, '#'), h('th', null, t('top.name')), h('th', null, t('top.score')), h('th', null, t('top.level')), h('th.hide-s', null, t('top.date')))),
    h('tbody', null, entries.map((e, i) => h('tr' + (i < 3 ? '.medal' + (i + 1) : ''), null,
      h('td', null, i + 1), h('td', null, e.name), h('td.num', null, num(e.score)), h('td', null, e.level), h('td.hide-s', null, e.date ? dateFmt(e.date) : ''))))));
  if (source === 'local') list.append(h('p.small', null, t('top.localOnly')));
}
