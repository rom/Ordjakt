// Shared application state and services (set up by main.js).
import { h, clear, $ } from './dom.js';
import { showFlags } from './langflags.js';

export const app = {
  server: {},        // /api/config
  store: null,       // Store
  audio: null,       // Audio (may be a silent stub)
  scene: null,       // current scene object
  sceneId: null,
  demo: false,
  busy: false,
};

const sceneMod = () => import('./art/scenes.js');

/** Replaces the background scene (crossfade). */
export async function setScene(id, mood = 'calm') {
  const host = $('#scene');
  if (app.sceneId === id && app.scene) { app.scene.setMood?.(mood); return app.scene; }
  let sc = null;
  try {
    const { createScene } = await sceneMod();
    sc = createScene(id, { animate: !app.store?.settings.reducedMotion, quality: qualityLevel() });
  } catch (e) { console.warn('scene', id, e); }
  const old = app.scene;
  app.scene = sc; app.sceneId = id;
  if (sc) {
    sc.el.classList.add('scene-layer', 'entering');
    host.append(sc.el);
    sc.setMood?.(mood);
    requestAnimationFrame(() => requestAnimationFrame(() => sc.el.classList.remove('entering')));
  }
  if (old) { old.el.classList.add('leaving'); setTimeout(() => { old.destroy?.(); old.el.remove(); }, 900); }
  return sc;
}

export function qualityLevel() {
  const q = app.store?.settings.quality || 'auto';
  if (q !== 'auto') return q;
  const px = screen.width * screen.height * (devicePixelRatio || 1) ** 2;
  const weak = (navigator.hardwareConcurrency || 4) <= 4 || px > 3840 * 2160 * 1.5;
  return weak || /Mobi|Android/i.test(navigator.userAgent) ? 'low' : 'high';
}

export function toast(text, kind = 'info', ms = 2600) {
  const el = h('div.toast.' + kind, null, text);
  $('#toasts').append(el);
  setTimeout(() => el.classList.add('out'), ms);
  setTimeout(() => el.remove(), ms + 500);
}


// The language flags show while something on screen can redraw itself in
// another language: a menu, or a dialog over a menu or a match.
let redrawScreen = null;
const dialogs = [];
const updateFlags = () => showFlags(!!redrawScreen || dialogs.length > 0);
/** Empties the menu layer (and hides the flags until flagScreen). */
export function ui() { flagScreen(null); return clear($('#ui')); }
/** The current menu: redraw builds it again. */
export function flagScreen(redraw) { redrawScreen = redraw; updateFlags(); }
/** An open dialog: fill builds its content again. Returns a function to call when it closes. */
export function flagDialog(fill) {
  dialogs.push(fill);
  updateFlags();
  return () => { const i = dialogs.indexOf(fill); if (i >= 0) dialogs.splice(i, 1); updateFlags(); };
}
/** Builds everything on screen again after a change of language. */
export function redrawAll() { redrawScreen?.(); app.match?.labels(); for (const fill of [...dialogs]) fill(); }
export function sfx(name, opts) { try { app.audio?.sfx(name, opts); } catch { /* no audio */ } }
export function music(id, opts) { try { app.audio?.playMusic(id, opts); } catch { /* no audio */ } }
