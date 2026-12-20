// Letters of each language. Word lists (web/words/<lang>.txt) are upper case
// and use exactly these letters (Italian without accents, German ß as SS).

export const LANGS = ['en', 'sv', 'de', 'it'];

export const ALPHABETS = {
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  sv: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÅÄÖ',
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ',
  it: 'ABCDEFGHILMNOPQRSTUVZ',
};

export const VOWELS = {
  en: 'AEIOU',
  sv: 'AEIOUYÅÄÖ',
  de: 'AEIOUÄÖÜ',
  it: 'AEIOU',
};

/** Relative letter frequencies (per mille, approximate, from the word lists)
 *  used to draw random letters (Boggle dice, Countdown, word search filler). */
export const LETTER_WEIGHTS = {
  en: { A: 82, B: 15, C: 28, D: 43, E: 127, F: 22, G: 20, H: 61, I: 70, J: 2, K: 8, L: 40, M: 24, N: 67, O: 75, P: 19, Q: 1, R: 60, S: 63, T: 91, U: 28, V: 10, W: 24, X: 2, Y: 20, Z: 1 },
  sv: { A: 94, B: 15, C: 15, D: 45, E: 102, F: 20, G: 29, H: 21, I: 58, J: 6, K: 31, L: 53, M: 35, N: 85, O: 45, P: 18, Q: 0.2, R: 84, S: 66, T: 77, U: 19, V: 24, W: 1, X: 2, Y: 7, Z: 1, Å: 13, Ä: 18, Ö: 13 },
  de: { A: 65, B: 19, C: 27, D: 51, E: 174, F: 17, G: 30, H: 48, I: 76, J: 3, K: 12, L: 34, M: 25, N: 98, O: 25, P: 8, Q: 0.2, R: 70, S: 73, T: 62, U: 42, V: 7, W: 19, X: 0.3, Y: 0.4, Z: 11, Ä: 6, Ö: 3, Ü: 7 },
  it: { A: 117, B: 9, C: 45, D: 37, E: 118, F: 10, G: 16, H: 15, I: 113, L: 65, M: 25, N: 69, O: 98, P: 31, Q: 5, R: 64, S: 50, T: 56, U: 30, V: 21, Z: 5 },
};

export function isVowel(lang, ch) { return VOWELS[lang].includes(ch); }

/** Draws one random letter by frequency. filter: 'vowel' | 'consonant' | undefined */
export function randomLetter(lang, rng, filter) {
  const w = LETTER_WEIGHTS[lang];
  let entries = Object.entries(w);
  if (filter === 'vowel') entries = entries.filter(([c]) => isVowel(lang, c));
  if (filter === 'consonant') entries = entries.filter(([c]) => !isVowel(lang, c));
  const total = entries.reduce((s, [, v]) => s + v, 0);
  let x = rng.next() * total;
  for (const [c, v] of entries) { if ((x -= v) < 0) return c; }
  return entries[entries.length - 1][0];
}
