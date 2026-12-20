# Ordjakt: module contracts

The client is plain ES modules served from `web/` (no build step, no
bundler, no npm runtime dependencies; three.js is vendored in
`web/vendor/three/three.module.min.js`). Every module below is written
against these interfaces. Code must work in current Chrome, Firefox and
Safari, on phones and on 4K TVs. No external network requests, no inline
scripts or `eval` (the CSP is `script-src 'self'`; inline `style=`
attributes and `<style>` in SVG are fine: `style-src 'self' 'unsafe-inline'`).

Coordinates, text and anything a player sees go through i18n
(`t(key, vars)` from `js/i18n.js`); modules that need strings take them as
parameters or use keys documented in their own header comment.

## 0. Core (exists)

- `js/core/rng.js`: `new Rng(seed)`, `.next() .int(n) .range(a,b) .pick(arr) .chance(p) .shuffle(arr) .fork(tag)`.
- `js/core/alphabet.js`: `LANGS`, `ALPHABETS[lang]`, `VOWELS[lang]`,
  `LETTER_WEIGHTS[lang]`, `isVowel(lang,ch)`, `randomLetter(lang, rng, 'vowel'|'consonant'|undefined)`.
- `js/core/dict.js`: `Dict` with `.lang .alphabet .size .has(w) .rank(w)
  .common(len, top) .commonRange(min,max,top) .words` (rank order) and the
  trie `.root .child(node, letter) .isWord(node) .walk(prefix) .hasPrefix(p) .edges(node)`.
  `Dict.fromText(lang, text)` (node tests: read `web/words/<lang>.txt`),
  `loadDict(lang)` (browser). Words are UPPER CASE.
- Languages: `en`, `sv`, `de`, `it`.

Difficulty ids everywhere: `super-easy`, `easy`, `normal`, `hard`,
`super-hard`, `insane` (index 0..5).

## 1. Game engines (`js/games/*.js`): pure logic, no DOM

Every engine is deterministic given an `Rng` and testable in node
(`node --test web/test/*.test.mjs`). Each exports a `RULESETS` object
(`id -> {id, nameKey, descKey, ...params}`) and a class.

### crossplay.js (Scrabble / Wordfeud / Alfapet family)

```js
export const RULESETS = { classic, feud, alfa, random, super, mini }
export const TILESETS = { en, sv, de, it } // {letter: [count, value]}, '?' = blank
export class Crossplay {
  constructor({ dict, rules: 'classic', rng, players: 2, timeLimit })
  size                 // 11, 15 or 21
  premium[r][c]        // null | 'DL' | 'TL' | 'QL' | 'DW' | 'TW' | 'QW' | 'ST' (start)
  board[r][c]          // null | {letter, blank: bool, value, by: playerIndex}
  racks[p]             // [{letter, value, blank}]
  scores[p], bagCount, current, over, winner, log[]
  validate(placements) // placements: [{r,c,letter,blank}] -> {ok, words:[{word, cells, score}], score, bingo, error: 'notLine'|'gap'|'notConnected'|'firstCenter'|'invalidWord', bad:[word]}
  play(placements)     // applies, refills, advances -> same result
  exchange(indexes)    // swap rack tiles (needs >= 7 in bag)
  pass()
  bestMoves(player, {limit, maxRank, randomness, rng}) // AI: list of {placements, score, words}
  aiMove(difficulty, rng) // {type:'play'|'exchange'|'pass', placements?, indexes?}
  toJSON() / static fromJSON()
}
```

### Others

- `wordle.js`: `RULESETS {classic(5), four, six, seven, hard, double}`;
  `new Wordle({dict, rules, rng, answer?})`, `.guess(word) -> {ok, error:'length'|'notWord'|'hardMode', marks:['correct'|'present'|'absent']}`,
  `.state` ('playing'|'won'|'lost'), `.guesses`, `.maxGuesses`, `.keyboard` (letter->best mark),
  `aiSolver(dict, difficulty, rng)` that plays the same puzzle.
- `boggle.js`: `RULESETS {classic(4x4, 180 s), big(5x5), super(6x6), quick(4x4, 90 s)}`;
  `new Boggle({dict, rules, rng})`, `.grid[r][c]` (multi-letter dice like `QU` allowed),
  `.solve() -> [{word, path:[[r,c]]}]`, `.check(path) -> {ok, word, score, error}`, `.submit(path)`,
  `.found`, `.score`, `aiWords(difficulty, rng)` (subset an opponent finds, with times).
- `countdown.js`: `RULESETS {classic(9 letters, 30 s), eight, conundrum}`;
  `new Countdown({dict, rules, rng})`, `.pick('vowel'|'consonant')`, `.letters`,
  `.check(word) -> {ok, score, error:'letters'|'notWord'}`, `.best(n)`, `aiAnswer(difficulty, rng)`.
- `hangman.js`: `RULESETS {classic(10 lives), hard(6), timed, phrase?}`;
  `new Hangman({dict, rules, rng, word?})`, `.guess(letter)`, `.guessWord(w)`, `.masked`, `.misses`, `.lives`, `.state`.
- `wordsearch.js`: `RULESETS {easy(10x10, →↓), normal(12x12, + diagonals), hard(15x15, + backwards), insane(18x18)}`;
  `new WordSearch({dict, rules, rng})`, `.grid`, `.words[] {word, cells, found}`, `.select(r1,c1,r2,c2) -> {ok, word}`.
- `crossword.js`: `RULESETS {fillin, codeword, mini}`; generator that builds an
  interlocking crossword from dictionary words. Fill-in: the word list is
  given, the player writes letters. Codeword: each letter is a number, a few
  letters are given. `.grid[r][c]` (null = block, {answer, number?, given}),
  `.entries[]` (`{dir:'across'|'down', r, c, word}`), `.set(r,c,letter)`, `.isSolved()`, `.check()`.

## 2. Board view (`js/view/grid.js`, `js/view/grid3d.js`, `js/view/rack.js`)

One renderer for every letter grid in the game (Scrabble board, Wordle
rows, Boggle dice, word search, crossword, Countdown letters, Hangman word):

```js
import { createGridView } from './view/grid.js';
const view = createGridView(container, {
  rows, cols, mode: '2d' | '3d', theme,          // theme id from js/themes.js
  kind: 'board' | 'dice' | 'paper' | 'keys',     // look: board squares, rounded dice, printed paper, flat keys
  onCell(r, c, ev), onDragSelect(cells),         // click / tap; drag over a line of cells (word search, boggle)
});
view.setCell(r, c, {
  letter, value, sub,                           // big letter, small score digit, small corner text (codeword number)
  premium,                                      // 'DL'|'TL'|'QL'|'DW'|'TW'|'QW'|'ST'
  state,                                        // 'empty'|'tile'|'pending'|'correct'|'present'|'absent'|'found'|'selected'|'hint'|'block'|'cursor'|'bad'
  owner,                                        // 0 player, 1 opponent (tint)
});
view.setAll(cellsByRow); view.animate('flip'|'drop'|'pop'|'shake'|'glow', [[r,c]], opts) -> Promise;
view.cellAt(clientX, clientY) -> [r,c] | null; view.cellRect(r,c) -> DOMRect;
view.setMode('2d'|'3d'); view.setTheme(id); view.resize(); view.destroy();
```
3D uses three.js (`grid3d.js`, lazily imported). Tiles are bevelled blocks
with engraved letters on a board with a frame, soft shadows, an orbiting
camera that the player can tilt (drag with right mouse / two fingers) and
reset. 2D is DOM/CSS (crisp at any DPI, 4K).

`createRack(container, {onDrop, onReorder})` shows the player's tiles
(Scrabble), draggable to the board via pointer events (mouse and touch),
with `.set(tiles)`, `.shuffle()`, `.selected`.

## 3. Characters (`js/art/character.js`, `js/art/chars/<id>.js`)

```js
import { createCharacter, CHARACTERS } from './art/character.js';
const ch = createCharacter('bea', { size: 300 });   // returns an object
container.append(ch.el);                             // <div> with an inline <svg>
ch.setEmotion('neutral'|'happy'|'sad'|'angry'|'think'|'surprised'|'smug'|'scared'|'laugh');
ch.say(text, ms)       // speech bubble + lip sync
ch.talk(on)            // mouth animation without bubble
ch.gesture('wave'|'point'|'cheer'|'facepalm'|'shrug'|'attack'|'bow');
ch.lookAt(x, y)        // -1..1 eye direction
ch.destroy()
CHARACTERS: [{ id, nameKey, boss: bool, scene, color, voice: {pitch, rate} }]
```
Every character module exports `{ id, boss, color, build(prefix) -> svgInnerMarkup }`
for a `viewBox="0 0 400 520"`. Parts carry `data-part`: `body`, `head`,
`eyeL`, `eyeR`, `pupilL`, `pupilR`, `lidL`, `lidR`, `browL`, `browR`,
`mouth` (a `<path>`, the module also exports `mouths: {neutral, happy, sad,
open, o, smug, angry, laugh}` path data with the same command structure),
`armL`, `armR` (rotate around `data-pivot="x y"`), optional `fx` (boss aura).
Gradient/filter ids use `prefix` so several copies can be on screen.

Characters (10 regular + 4 bosses): `milo` paperboy (morning paper),
`gunilla` grandma (living room), `bea` barista (café), `gus` gardener
(garden), `coral` lifeguard (beach), `rufus` fox ranger (woods), `kiki`
parrot explorer (jungle), `velvet` jazz singer (club), `memo` office clerk
(office), `kurt` train conductor (train), `duchess` card sharp (lounge),
`pixel` gamer (game room); bosses `inkmaster` (giant octopus printer, L10),
`anagramma` (fortune teller sorceress, L20), `lexivore` (letter-eating
bookworm dragon, L30), `babel` (megaboss: living tower of a thousand
languages, L40).

## 4. Scenes and films (`js/art/scenes.js`, `js/cinema.js`)

```js
import { createScene, SCENES } from './art/scenes.js';
const sc = createScene('cafe', { animate: true, quality: 'high'|'low' });
container.append(sc.el);   // fills the container, layered SVG with parallax + ambient animation
sc.setMood('calm'|'tense'|'victory'|'defeat'); sc.pulse(); sc.destroy();
SCENES: ['paper','club','garden','cafe','gameroom','livingroom','beach','woods','jungle','lounge','office','train', 'boss1'..'boss4']
```

```js
import { playFilm } from './cinema.js';
await playFilm('intro'|'boss10'|'boss20'|'boss30'|'boss40'|'victory'|'finale'|'chapter2'|'chapter3'|'chapter4',
               { container, t, audio, skippable: true });   // resolves when finished or skipped
```

## 5. Audio (`js/audio/*.js`)

```js
import { Audio } from './audio/audio.js';
const audio = new Audio();         // creates AudioContext on first user gesture (audio.unlock())
audio.setVolumes({ music, sfx });  // 0..1
audio.playMusic(trackId);          // 'title', 'menu', 'level-1'..'level-40', 'boss', 'megaboss', 'victory', 'defeat', 'film'
audio.stopMusic(fadeMs); audio.sfx(name, opts); audio.suspend(); audio.resume();
```
All music is generated with the Web Audio API (no sample files): each of the
40 levels has its own tune derived from its scene style (café bossa, club
jazz, beach surf, jungle percussion, train rhythm, …), bosses get their own.

## 6. Shell (`js/main.js`, `js/ui.js`, …)

Title, language flags, mode select, rule set select, campaign map, game
screen, pause menu, settings (language, keys, colours, themes, view, audio,
difficulty, accessibility), help, top 10, demo mode, arcade integration
(`js/arcade.js`). Campaign data in `js/campaign.js`.
