// Persistent settings and progress in localStorage (versioned, merged over
// the defaults so new options appear in old saves).
import { START_STATS } from './campaign.js';

const KEY = 'ordjakt.v1';

/** Rebindable actions (letters are always typed directly). */
export const ACTIONS = ['up', 'down', 'left', 'right', 'submit', 'erase', 'shuffle', 'exchange', 'pass', 'hint', 'view', 'camera', 'pause', 'mute', 'fullscreen', 'help'];
export const DEFAULT_KEYS = {
  up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
  submit: ['Enter'], erase: ['Backspace', 'Delete'], shuffle: ['Space'], exchange: ['F2'], pass: ['F3'],
  hint: ['F4'], view: ['F6'], camera: ['F7'], pause: ['Escape'], mute: ['F10'], fullscreen: ['F11'], help: ['F1'],
};

export function defaults(server = {}) {
  return {
    settings: {
      language: server.language && server.language !== 'auto' ? server.language : 'auto',
      dictionary: server.dictionary && server.dictionary !== 'auto' ? server.dictionary : 'auto',
      name: server.playerName || '',
      difficulty: server.defaultDifficulty || 'normal',
      variant: server.variant || 'crossplay',
      ruleset: server.ruleset || '',
      theme: server.theme || 'classic',
      scenario: server.scenario || 'auto',
      view: server.view || '2d',
      musicVolume: server.musicVolume ?? 0.6,
      sfxVolume: server.sfxVolume ?? 0.8,
      muted: false,
      accent: '', tileColor: '', boardColor: '', uiScale: 1,
      quality: 'auto',          // auto | low | high
      reducedMotion: false,
      colorblind: false,        // Wordle colours orange/blue
      aiSpeed: server.aiSpeed ?? 1,
      keys: structuredClone(DEFAULT_KEYS),
      skipIntro: !!server.skipIntro,
      bubbles: true,
      timers: true,             // off = relaxed quick play without clocks
    },
    progress: {
      unlocked: server.unlockAll ? 40 : Math.max(1, server.startLevel || 1),
      stars: {},                // level -> 1..3
      stats: { ...START_STATS },
      run: null,                // campaign.newRun()
      seenFilms: {},
      introSeen: false,
      played: {},               // game -> count (quick play statistics)
    },
    local: [],                  // local top list (when the server has none)
  };
}

export class Store {
  constructor(server) {
    this.def = defaults(server);
    this.data = structuredClone(this.def);
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) this.data = merge(this.def, JSON.parse(raw));
    } catch { /* private mode or corrupt: defaults */ }
    if (server && server.unlockAll) this.data.progress.unlocked = 40;
    for (const a of ACTIONS) if (!Array.isArray(this.data.settings.keys[a])) this.data.settings.keys[a] = DEFAULT_KEYS[a].slice();
  }
  get settings() { return this.data.settings; }
  get progress() { return this.data.progress; }
  save() { try { localStorage.setItem(KEY, JSON.stringify(this.data)); } catch { /* quota */ } }
  resetProgress() { this.data.progress = structuredClone(this.def.progress); this.save(); }
  resetSettings() { this.data.settings = structuredClone(this.def.settings); this.save(); }
}

function merge(def, val) {
  if (Array.isArray(def)) return Array.isArray(val) ? val : def;
  if (def && typeof def === 'object') {
    const out = { ...def };
    if (val && typeof val === 'object') for (const k of Object.keys(val)) out[k] = k in def ? merge(def[k], val[k]) : val[k];
    return out;
  }
  return val === undefined || (def !== null && val !== null && typeof val !== typeof def) ? def : val;
}
