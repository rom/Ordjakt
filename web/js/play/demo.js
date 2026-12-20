// Demo (attract) mode: the computer plays every game against the rivals,
// in every scene, until a key or a tap.
import { app } from '../app.js';
import { GAMES, GAME_RULESETS, OPPONENTS, SCENE_OF } from '../campaign.js';
import { runMatch } from './session.js';

export function runDemo(onExit) {
  let stopped = false;
  let n = Math.floor(Math.random() * GAMES.length);
  const stop = () => {
    if (stopped) return;
    stopped = true;
    for (const ev of ['pointerdown', 'keydown']) window.removeEventListener(ev, stop, true);
    app.match?.leave?.('quit');
    app.match?.cleanup();
    onExit();
  };
  const next = () => {
    if (stopped) return;
    const game = GAMES[n++ % GAMES.length];
    const sets = GAME_RULESETS[game];
    const rules = sets[Math.floor(Math.random() * Math.min(sets.length, 3))];
    const opponent = OPPONENTS[Math.floor(Math.random() * OPPONENTS.length)];
    runMatch({
      mode: 'quick', demo: true, game, rules, difficulty: 'hard', opponent, scene: SCENE_OF[opponent],
      view: Math.random() < 0.4 ? '3d' : '2d', need: 1, rounds: [{ game, rules }],
      onExit: () => setTimeout(next, 400),
    });
  };
  setTimeout(() => { for (const ev of ['pointerdown', 'keydown']) window.addEventListener(ev, stop, true); }, 800);
  app.demo = true;
  next();
}
