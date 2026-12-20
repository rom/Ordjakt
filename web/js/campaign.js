// The 40-level campaign: who you meet where, which game you play, bosses,
// player stats (XP, stamina, strength) and scoring. The scoring constants
// must match internal/scores/scores.go (the server checks submissions).

export const LEVELS_TOTAL = 40;
export const DIFFICULTIES = ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'];
export const MULTIPLIERS = { 'super-easy': 0.5, easy: 0.75, normal: 1, hard: 1.5, 'super-hard': 2, insane: 3 };
export const MAX_HEARTS = 6, HEART_BONUS = 25, FLAWLESS_BONUS = 100;

export const GAMES = ['crossplay', 'wordle', 'boggle', 'countdown', 'hangman', 'wordsearch', 'crossword'];

/** Rule sets per game, in menu order (ids must match js/games/*.js RULESETS). */
export const GAME_RULESETS = {
  crossplay: ['classic', 'feud', 'alfa', 'random', 'super', 'mini'],
  wordle: ['classic', 'four', 'six', 'seven', 'hard', 'double'],
  boggle: ['classic', 'quick', 'big', 'super'],
  countdown: ['classic', 'eight', 'conundrum'],
  hangman: ['classic', 'hard', 'timed', 'short'],
  wordsearch: ['easy', 'normal', 'hard', 'insane'],
  crossword: ['mini', 'fillin', 'codeword'],
};

/** Rounds needed to win a match of each game (first to N). */
export const MATCH_WINS = { crossplay: 1, wordle: 2, boggle: 1, countdown: 2, hangman: 2, wordsearch: 1, crossword: 1 };

export const SCENE_OF = {
  milo: 'paper', gunilla: 'livingroom', bea: 'cafe', gus: 'garden', coral: 'beach', velvet: 'club',
  rufus: 'woods', kiki: 'jungle', memo: 'office', kurt: 'train', duchess: 'lounge', pixel: 'gameroom',
  inkmaster: 'boss1', anagramma: 'boss2', lexivore: 'boss3', babel: 'boss4',
};
export const OPPONENTS = ['milo', 'gunilla', 'bea', 'gus', 'coral', 'velvet', 'rufus', 'kiki', 'memo', 'kurt', 'duchess', 'pixel'];
export const BOSSES = ['inkmaster', 'anagramma', 'lexivore', 'babel'];

// [opponent, game, ruleset] for the 36 regular levels; bosses have rounds.
const PLAN = [
  ['milo', 'wordsearch', 'easy'], ['milo', 'hangman', 'classic'], ['milo', 'crossword', 'mini'],
  ['gunilla', 'wordle', 'four'], ['gunilla', 'crossplay', 'mini'], ['gunilla', 'hangman', 'short'],
  ['bea', 'wordle', 'classic'], ['bea', 'countdown', 'classic'], ['bea', 'boggle', 'quick'],
  null,
  ['gus', 'boggle', 'classic'], ['gus', 'wordsearch', 'normal'], ['gus', 'crossplay', 'classic'],
  ['coral', 'hangman', 'timed'], ['coral', 'wordle', 'six'], ['coral', 'countdown', 'eight'],
  ['velvet', 'countdown', 'conundrum'], ['velvet', 'wordle', 'hard'], ['velvet', 'crossplay', 'feud'],
  null,
  ['rufus', 'wordsearch', 'hard'], ['rufus', 'crossword', 'fillin'], ['rufus', 'boggle', 'big'],
  ['kiki', 'hangman', 'hard'], ['kiki', 'wordle', 'seven'], ['kiki', 'crossplay', 'random'],
  ['memo', 'crossword', 'codeword'], ['memo', 'countdown', 'classic'], ['memo', 'crossplay', 'alfa'],
  null,
  ['kurt', 'boggle', 'classic'], ['kurt', 'wordle', 'double'], ['kurt', 'crossword', 'fillin'],
  ['duchess', 'crossplay', 'super'], ['duchess', 'countdown', 'conundrum'], ['duchess', 'hangman', 'hard'],
  ['pixel', 'wordle', 'double'], ['pixel', 'boggle', 'super'], ['pixel', 'wordsearch', 'insane'],
  null,
];

/** Boss matches: a gauntlet of different games; the boss's gimmick makes
 *  every round harder (see js/play/bossfx.js). */
const BOSS_PLAN = {
  10: { boss: 'inkmaster', gimmick: 'ink', need: 2, rounds: [['crossword', 'mini'], ['wordsearch', 'normal'], ['hangman', 'classic']] },
  20: { boss: 'anagramma', gimmick: 'shuffle', need: 2, rounds: [['countdown', 'conundrum'], ['wordle', 'classic'], ['boggle', 'classic']] },
  30: { boss: 'lexivore', gimmick: 'devour', need: 2, rounds: [['boggle', 'big'], ['hangman', 'hard'], ['crossplay', 'mini']] },
  40: { boss: 'babel', gimmick: 'babel', need: 3, rounds: [['wordle', 'six'], ['countdown', 'classic'], ['boggle', 'big'], ['crossword', 'fillin'], ['crossplay', 'classic']] },
};

export const LEVELS = PLAN.map((p, i) => {
  const n = i + 1;
  const chapter = Math.ceil(n / 10);
  if (!p) {
    const b = BOSS_PLAN[n];
    return { n, chapter, boss: true, mega: n === 40, opponent: b.boss, scene: SCENE_OF[b.boss], gimmick: b.gimmick, need: b.need, rounds: b.rounds.map(([game, rules]) => ({ game, rules })) };
  }
  const [opponent, game, rules] = p;
  return { n, chapter, boss: false, mega: false, opponent, scene: SCENE_OF[opponent], need: MATCH_WINS[game], rounds: [{ game, rules }] };
});

/** The game of round `i` (0-based) of a level: regular levels repeat their game. */
export function roundGame(level, i) {
  const L = LEVELS[level - 1];
  return L.rounds[Math.min(i, L.rounds.length - 1)];
}

/** How strong the computer plays at a level: the chosen difficulty, nudged
 *  up through the campaign (a "normal" opponent at level 35 is sharper than
 *  one at level 2). Returns a fractional 0..5 skill and the nearest id. */
export function aiSkill(difficulty, level) {
  const base = Math.max(0, DIFFICULTIES.indexOf(difficulty));
  const skill = Math.min(5, base + (level - 1) / 39 * 1.2 + (LEVELS[level - 1]?.boss ? 0.4 : 0));
  return { skill, id: DIFFICULTIES[Math.min(5, Math.round(skill))] };
}

// ---------------------------------------------------------------------------
// Player stats

export const START_STATS = { xp: 0, stamina: 10, strength: 10, wins: 0 };

/** What winning a level adds (shown on the level-up screen). */
export function levelGains(level) {
  const boss = LEVELS[level - 1]?.boss;
  return { stamina: boss ? 6 : 2, strength: boss ? 8 : 3 };
}

/** Hearts (lives) at the start of a level, from stamina: 3 .. 6. */
export const heartsFor = (stats) => Math.min(MAX_HEARTS, 3 + Math.floor((stats.stamina - 10) / 20));
/** Extra time in timed games, from stamina: x1.00 .. x1.40. */
export const timeFactor = (stats) => Math.min(1.4, 1 + (stats.stamina - 10) / 200);
/** Hints per level, from strength: 1 .. 5. */
export const hintsFor = (stats) => Math.min(5, 1 + Math.floor((stats.strength - 10) / 30));
/** Bonus percent on round points (Boggle, Crossplay, Countdown), from strength: 0 .. 25. */
export const powerFor = (stats) => Math.min(25, Math.floor((stats.strength - 10) / 6));

/** Rank 1.. from XP (each rank needs 15% more than the last). */
export function rankOf(xp) {
  let need = 200, total = 0, rank = 1;
  while (xp >= total + need && rank < 99) { total += need; need = Math.round(need * 1.15); rank++; }
  return { rank, into: xp - total, need };
}
export const RANK_TITLES = ['rank.1', 'rank.2', 'rank.3', 'rank.4', 'rank.5', 'rank.6', 'rank.7', 'rank.8', 'rank.9', 'rank.10'];
export const rankTitleKey = (rank) => RANK_TITLES[Math.min(RANK_TITLES.length - 1, Math.floor((rank - 1) / 3))];

// ---------------------------------------------------------------------------
// Scoring (must match internal/scores/scores.go)

export const isBoss = (level) => level > 0 && level % 10 === 0;
export function levelBase(level) { const b = 100 + 20 * level; return isBoss(level) ? b * 2 : b; }
export function levelScore(level, difficulty, heartsLeft, flawless) {
  let pts = levelBase(level) + HEART_BONUS * Math.min(Math.max(heartsLeft, 0), MAX_HEARTS);
  if (flawless) pts += FLAWLESS_BONUS;
  return Math.round(MULTIPLIERS[difficulty] * pts);
}
export function starsFor(heartsLeft, heartsStart, flawless) {
  if (flawless && heartsLeft === heartsStart) return 3;
  return heartsLeft >= Math.ceil(heartsStart / 2) ? 2 : 1;
}

/** A new campaign run (kept in the store; the top-10 entry is submitted
 *  when it ends: the player quits, loses all continues or beats level 40). */
export function newRun(difficulty, startLevel = 1) {
  return { difficulty, startLevel, level: startLevel, score: 0, wins: 0, losses: 0, seconds: 0, beaten: startLevel - 1, started: Date.now() };
}
