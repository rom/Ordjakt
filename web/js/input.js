// Keyboard: rebindable actions (settings.keys) plus typed letters. Screens
// push a handler; the topmost one gets the events.
import { ACTIONS } from './store.js';

const stack = [];
let keys = {};

export function setBindings(k) { keys = k; }
export function actionFor(code) {
  for (const a of ACTIONS) if ((keys[a] || []).includes(code)) return a;
  return null;
}
/** handler(ev, action, letter) -> true if handled. Returns a remover. */
export function pushKeys(handler) {
  let at = stack.length; // a menu redrawn under an open dialog stays below it
  if (!handler.modal) while (at > 0 && stack[at - 1].modal) at--;
  stack.splice(at, 0, handler);
  return () => { const i = stack.lastIndexOf(handler); if (i >= 0) stack.splice(i, 1); };
}

export function installKeys() {
  window.addEventListener('keydown', (ev) => {
    if (ev.target && /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName) && ev.code !== 'Escape') return;
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const action = actionFor(ev.code);
    const letter = ev.key && ev.key.length === 1 && /\p{L}/u.test(ev.key) ? ev.key.toLocaleUpperCase() : null;
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i](ev, action, letter)) { ev.preventDefault(); return; }
      if (stack[i].modal) return;
    }
  });
}

/** Human readable key name. */
export function keyName(code) {
  return code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Arrow/, '')
    .replace(/^Up$/, '↑').replace(/^Down$/, '↓').replace(/^Left$/, '←').replace(/^Right$/, '→')
    .replace('Escape', 'Esc').replace('Backspace', '⌫').replace('Space', '␣ Space');
}
