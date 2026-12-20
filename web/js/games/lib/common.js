// Shared helpers for the game engines (pure logic, no DOM).

import { Rng } from '../../core/rng.js';
import { LETTER_WEIGHTS, VOWELS } from '../../core/alphabet.js';

export const DIFFICULTIES = ['super-easy', 'easy', 'normal', 'hard', 'super-hard', 'insane'];

/** Difficulty id (or index) -> 0..5; unknown -> 2 (normal). */
export function diffIndex(d) {
  if (typeof d === 'number') return Math.max(0, Math.min(5, d | 0));
  const i = DIFFICULTIES.indexOf(d);
  return i < 0 ? 2 : i;
}

/** How common target words are per difficulty (frequency-rank limit). */
export const ANSWER_RANK = [1500, 3000, 6000, 10000, 15000, 22000];

/** Thinking-speed multiplier for AI opponents (bigger = slower). */
export const AI_SLOWNESS = [2.4, 1.7, 1.25, 0.95, 0.72, 0.5];

/** Accepts a ruleset id or a ruleset object (custom), returns a copy. */
export function resolveRules(RULESETS, rules, fallback) {
  if (rules && typeof rules === 'object') return { ...RULESETS[rules.id] ?? RULESETS[fallback], ...rules };
  const r = RULESETS[rules] ?? RULESETS[fallback];
  return { ...r };
}

export function makeRules(game, list) {
  const out = {};
  for (const [id, params] of list) out[id] = { id, nameKey: `rules.${game}.${id}.name`, descKey: `rules.${game}.${id}.desc`, ...params };
  return Object.freeze(out);
}

export function ensureRng(rng) { return rng ?? new Rng(); }

/** Weighted pick; entries [[value, weight]]. */
export function pickWeighted(rng, entries) {
  let total = 0;
  for (const [, w] of entries) total += w;
  let x = rng.next() * total;
  for (const [v, w] of entries) { if ((x -= w) < 0) return v; }
  return entries[entries.length - 1][0];
}

/** Pick from a rank-ordered list with a bias toward the front (bias 0 = uniform). */
export function pickBiased(rng, arr, bias = 1) {
  if (!arr.length) return undefined;
  const u = rng.next();
  return arr[Math.min(arr.length - 1, Math.floor(arr.length * Math.pow(u, 1 + bias)))];
}

// A few words never used as answers (the frequency lists contain slang).
const BLOCK = {
  en: 'FUCK FUCKS FUCKED FUCKER FUCKING SHIT SHITS SHITTY CUNT CUNTS COCK COCKS DICK DICKS PUSSY BITCH BITCHES WHORE WHORES SLUT SLUTS NIGGA NIGGER FAGGOT RAPE RAPED RAPES RAPIST PENIS VAGINA ANUS PORN HORNY BOOBS TITS ASS ASSES ARSE PISS PISSED NAZI NAZIS WOG WOGS',
  sv: 'FAN FITTA FITTOR KUK KUKEN KUKAR HORA HOROR HORAN JÄVLA JÄVEL SKIT SKITA SKITEN BAJS PISS PISSA KNULLA KNULLAR KNULLA RÖV RÖVEN NEGER NAZIST VÅLDTA PORR BÖG BÖGAR',
  de: 'FICK FICKEN FICKT FICKE SCHEISS SCHEISSE ARSCH ARSCHLOCH FOTZE HURE HUREN NUTTE NUTTEN PISSE PISST PISSEN WICHS WICHSEN WICHSER SCHWANZ PIMMEL NAZI NAZIS NEGER PORNO SCHLAMPE KACKE MUSCHI',
  it: 'CAZZO CAZZI FIGA FICA MERDA PUTTANA PUTTANE TROIA TROIE STRONZO STRONZI STRONZA VAFFANCULO CULO CULI FOTTE FOTTI FOTTERE FOTTUTO SCOPARE SCOPA PORCO NEGRO PORNO',
};
const blockSets = {};
const ROMAN = /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;
/** Words never used as answers: slang/slurs and roman numerals. */
export function isBlocked(lang, w) {
  blockSets[lang] ??= new Set((BLOCK[lang] ?? '').split(/\s+/).filter(Boolean));
  return blockSets[lang].has(w) || ROMAN.test(w);
}

/** Common words of length in [min,max] usable as answers (rank order), at least `minCount` if possible. */
export function answerWords(dict, min, max, rankLimit, minCount = 60) {
  let lim = rankLimit, out;
  for (;;) {
    out = dict.commonRange(min, max, lim).filter(w => !isBlocked(dict.lang, w));
    if (out.length >= minCount || lim >= dict.size) return out;
    lim *= 2;
  }
}

export function letterWeightEntries(lang, filter) {
  const v = VOWELS[lang];
  return Object.entries(LETTER_WEIGHTS[lang]).filter(([c, w]) =>
    w > 0 && (!filter || (filter === 'vowel') === v.includes(c)));
}

/** Draw a filler letter by language frequency. */
export function weightedLetter(lang, rng) {
  const e = letterWeightEntries(lang);
  return pickWeighted(rng, e);
}

/** Exponential-ish random delay with mean m (clamped to [0.25m, 3m]). */
export function delay(rng, m) {
  const x = -Math.log(1 - rng.next() * 0.95);
  return Math.max(0.25 * m, Math.min(3 * m, x * m));
}

export function countLetters(s) {
  const m = new Map();
  for (const ch of s) m.set(ch, (m.get(ch) ?? 0) + 1);
  return m;
}

export function now() { return (globalThis.performance ?? Date).now(); }
