// Helpers shared by the game screens.
import { h, $$ } from '../dom.js';
import { app } from '../app.js';
import { createGridView } from '../view/grid.js';
import { pushKeys } from '../input.js';
import { t } from '../i18n.js';

export function themeOverrides() {
  const st = app.store.settings;
  const o = {};
  if (st.accent) o.accent = st.accent;
  if (st.tileColor) o.tile = st.tileColor;
  if (st.boardColor) o.board = st.boardColor;
  return Object.keys(o).length ? o : null;
}

/** A grid view with the player's theme, colours and 2D/3D choice. */
export function makeView(ctx, host, opts) {
  const view = createGridView(host, {
    theme: ctx.theme, overrides: themeOverrides(), mode: '2d',
    premiumLabels: { TW: t('prem.TW'), DW: t('prem.DW'), TL: t('prem.TL'), DL: t('prem.DL'), QW: t('prem.QW'), QL: t('prem.QL'), ST: '★' },
    ...opts,
  });
  if (ctx.view === '3d') view.setMode('3d');
  return view;
}

/** On-screen keyboard for the given alphabet. onKey('A'|'ENTER'|'DEL'). */
export function createKeyboard(host, lang, onKey) {
  const rows = {
    en: ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'],
    sv: ['QWERTYUIOPÅ', 'ASDFGHJKLÖÄ', 'ZXCVBNM'],
    de: ['QWERTZUIOPÜ', 'ASDFGHJKLÖÄ', 'YXCVBNM'],
    it: ['QERTUIOP', 'ASDFGHLZ', 'VCBNM'],
  }[lang] || ['QWERTYUIOP', 'ASDFGHJKL', 'ZXCVBNM'];
  const el = h('div.osk', { role: 'group', 'aria-label': t('wd.keyboard') });
  rows.forEach((row, i) => {
    const r = h('div.osk-row');
    if (i === rows.length - 1) r.append(h('button.wide', { type: 'button', 'data-k': 'ENTER', onClick: () => onKey('ENTER') }, t('wd.enter')));
    for (const ch of row) r.append(h('button', { type: 'button', 'data-k': ch, onClick: () => onKey(ch) }, ch));
    if (i === rows.length - 1) r.append(h('button.wide', { type: 'button', 'data-k': 'DEL', 'aria-label': t('wd.delete'), onClick: () => onKey('DEL') }, '⌫'));
    el.append(r);
  });
  host.append(el);
  return {
    el,
    mark(letter, state) { const b = el.querySelector(`[data-k="${letter}"]`); if (b) { b.classList.remove('correct', 'present', 'absent', 'used'); if (state) b.classList.add(state); } },
    reset() { $$('button', el).forEach((b) => b.classList.remove('correct', 'present', 'absent', 'used')); },
    disable(on) { $$('button', el).forEach((b) => { b.disabled = on; }); },
  };
}

/** Modal letter picker (blank tiles). Resolves to a letter or null. */
export function pickLetter(alphabet) {
  return new Promise((resolve) => {
    const close = (v) => { wrap.remove(); rm(); resolve(v); };
    const wrap = h('div.modal-wrap', null, h('div.modal', null, h('h3', null, t('cp.blank')),
      h('div.letter-pick', null, [...alphabet].map((c) => h('button.btn', { type: 'button', onClick: () => close(c) }, c))),
      h('button.btn', { type: 'button', onClick: () => close(null) }, t('ui.close'))));
    const rm = pushKeys(Object.assign((ev, a, letter) => {
      if (ev.code === 'Escape') { close(null); return true; }
      if (letter && alphabet.includes(letter)) { close(letter); return true; }
      return true;
    }, { modal: true }));
    document.body.append(wrap);
  });
}

/** Deferred promise. */
export function deferred() { let resolve; const p = new Promise((r) => { resolve = r; }); p.resolve = resolve; return p; }

/** Points text floating up from a board cell. */
export function floatAt(ctx, view, r, c, text) {
  const rc = view.cellRect(r, c);
  if (rc) ctx.hud.floatPoints(rc.left + rc.width / 2, rc.top, text);
}

/** Opponent "think time" in ms for a skill 0..5 (stronger = a bit quicker). */
export const thinkMs = (skill, base = 1400) => base * (1.25 - skill * 0.1) * (0.7 + Math.random() * 0.6);
