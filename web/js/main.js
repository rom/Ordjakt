// Boot: configuration, settings, languages, audio, then the intro film and
// the title screen.
import { app, toast } from './app.js';
import { $ } from './dom.js';
import { Store } from './store.js';
import { loadLanguages, setLanguage, detectLanguage, t, getLanguage, onLanguage } from './i18n.js';
import { mountFlags } from './langflags.js';
import { flagSVG, LANG_NAMES } from './flags.js';
import { installKeys, pushKeys, setBindings } from './input.js';
import { showTitle, applySettings, playFilmSafe, showHelp, showCampaign, showQuickPlay, showSettings, showTop10, briefing, pickLanguage } from './ui.js';
import { framed, onLauncherMessage } from './arcade.js';

const bootMsg = (s) => { const el = $('#boot .boot-msg'); if (el) el.textContent = s; };
const bootBar = (f) => { const el = $('#boot .boot-bar i'); if (el) el.style.width = Math.round(f * 100) + '%'; };

/** A silent stand-in when the audio engine cannot start. */
const silentAudio = { unlock() {}, setVolumes() {}, playMusic() {}, stopMusic() {}, sfx() {}, suspend() {}, resume() {} };

async function boot() {
  bootBar(0.1);
  try { const r = await fetch('api/config', { cache: 'no-store' }); if (r.ok) app.server = await r.json(); } catch { /* static hosting: defaults */ }
  app.store = new Store(app.server);
  bootBar(0.3);
  await loadLanguages();
  const st = app.store.settings;
  const params = new URLSearchParams(location.search);
  const lang = params.get('lang') || (st.language === 'auto' ? detectLanguage(app.server?.language) : st.language);
  setLanguage(lang);
  document.title = t('app.title');
  mountFlags({ names: LANG_NAMES, draw: flagSVG, current: getLanguage, onChange: onLanguage, pick: pickLanguage });
  bootMsg(t('ui.loading'));
  bootBar(0.5);
  try {
    const { Audio } = await import('./audio/audio.js');
    app.audio = new Audio();
  } catch (e) { console.warn('audio unavailable', e); app.audio = silentAudio; }
  await applySettings();
  installKeys();
  setBindings(st.keys);
  globalKeys();
  for (const ev of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(ev, () => app.audio.unlock?.(), { once: false, passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) app.audio.suspend?.(); else app.audio.resume?.(); });
  onLauncherMessage((m) => { if (m.type === 'boss') { if (m.on) app.audio.suspend?.(); else app.audio.resume?.(); } });
  if (framed) document.documentElement.classList.add('framed');
  bootBar(1);
  // warm the word list of the current language in the background
  import('./core/dict.js').then(({ loadDict }) => loadDict(st.dictionary === 'auto' ? getLanguage() : st.dictionary)).catch(() => {});
  $('#boot').classList.add('done');
  setTimeout(() => $('#boot')?.remove(), 700);

  if (params.has('demo') || app.server.demo) {
    const { runDemo } = await import('./play/demo.js');
    runDemo(() => showTitle());
    return;
  }
  const screen = params.get('screen');
  if (screen) return openScreen(screen, params);
  if (!st.skipIntro && !app.server.skipIntro && !app.store.progress.introSeen && !params.has('nointro')) {
    app.store.progress.introSeen = true; app.store.save();
    await playFilmSafe('intro');
  }
  showTitle();
}

/** Deep links (?screen=campaign|quick|settings|help|top10|film&id=…), used
 *  by the screenshot script and handy for kiosks. */
async function openScreen(screen, params) {
  if (screen === 'campaign') return showCampaign();
  if (screen === 'quick') return showQuickPlay(params.get('step') || 'game');
  if (screen === 'settings') return showSettings(params.get('tab') || 'general');
  if (screen === 'help') return showHelp(params.get('section') || 'about');
  if (screen === 'top10') return showTop10();
  if (screen === 'film') { await playFilmSafe(params.get('id') || 'intro'); return showTitle(); }
  if (screen === 'play') {
    const { runMatch } = await import('./play/session.js');
    const game = params.get('game') || 'crossplay';
    const rules = params.get('rules') || 'classic';
    return runMatch({
      mode: 'quick', game, rules, difficulty: params.get('difficulty') || 'normal', opponent: params.get('opponent') || 'bea',
      scene: params.get('scene') || 'cafe', view: params.get('view') || app.store.settings.view, need: 1, rounds: [{ game, rules }],
      seed: params.get('seed') ? +params.get('seed') : undefined, onExit: () => showTitle(),
    });
  }
  if (screen === 'briefing') {
    const { newRun } = await import('./campaign.js');
    const n = Math.max(1, Math.min(40, +params.get('n') || 1));
    app.store.progress.run ??= newRun(app.store.settings.difficulty, n);
    return briefing(n);
  }
  if (screen === 'level') {
    const { LEVELS, newRun } = await import('./campaign.js');
    const n = Math.max(1, Math.min(40, +params.get('n') || 1));
    const L = LEVELS[n - 1];
    app.store.progress.run ??= newRun(app.store.settings.difficulty, n);
    const { runMatch } = await import('./play/session.js');
    return runMatch({ mode: 'campaign', level: n, difficulty: app.store.progress.run.difficulty, opponent: L.opponent, scene: L.scene, view: app.store.settings.view, need: L.need, rounds: L.rounds, boss: L.boss, gimmick: L.gimmick, onExit: () => showCampaign(n) });
  }
  return showTitle();
}

function globalKeys() {
  pushKeys((ev, action) => {
    const st = app.store.settings;
    if (action === 'mute') { st.muted = !st.muted; app.store.save(); applySettings(); toast(st.muted ? t('ui.muted') : t('ui.unmuted')); return true; }
    if (action === 'fullscreen') {
      if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {});
      return true;
    }
    return false;
  });
}

boot().catch((e) => { console.error(e); bootMsg('Error: ' + e.message); });
