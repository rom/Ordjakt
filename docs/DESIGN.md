# Ordjakt: game design

*Ordjakt* (Swedish for "word hunt") collects the classic word games in one
cosy, animated world: tiles on a board, five-letter guesses, shaken letter
dice, the nine-letter clock, the gallows, the word search and the crossword.
You travel from the morning paper to the top of the Tower of Babel and
beat sixteen characters at their favourite games.

## 1. Goals

- **Familiar games, own look.** Each game plays by the rules people know
  from the classics (see §2) but with original names, boards and artwork.
- **Feels like a toy.** Chunky wooden/plastic tiles that click into place,
  letters that flip, dice that rattle, paper that rustles, characters that
  react to every move.
- **Four languages, all the way down.** The interface *and* the word lists
  exist in English, Swedish, German and Italian, with each language's own
  alphabet and letter values. Menu language and word language can differ.
- **Fair AI at six difficulties**, from *super easy* (uses only common short
  words, makes generous mistakes) to *insane* (plays the best move with
  rack leave and defence).
- **Runs everywhere:** phones in portrait, tablets, desktops, 4K TVs with a
  gamepad, standalone or inside the arcade launcher.

## 2. Games and rule sets

| game | inspired by | rule sets |
|---|---|---|
| **Crossplay** | Scrabble, Wordfeud, Alfapet | Classic (15×15, 50-point bingo), Feud (modern premium layout, 40-point bingo), Alfa (retro board in the spirit of Alfapet), Random board (symmetric random premiums), Super (21×21, quadruple squares, double bag), Mini (11×11, half bag) |
| **Wordle** | Wordle | Classic (5 letters, 6 guesses), Four letters, Six letters, Seven letters (7 guesses), Hard mode (hints must be reused), Double (two words at once, 7 guesses) |
| **Boggle** | Boggle | Classic 4×4 (3 min, ≥ 3 letters), Quick (90 s), Big 5×5 (≥ 4 letters), Super 6×6 (4 min) |
| **Countdown** | Countdown's letters round | Nine letters (≥ 3 vowels, ≥ 4 consonants, 30 s), Eight letters (45 s), Conundrum (unscramble a nine-letter word) |
| **Hangman** | Hangman / *Hänga gubbe* | Classic (10 misses), Hard (6 misses, longer words), Against the clock (90 s), Short words |
| **Word search** | *Ordflätor / ordsök* | Easy (10×10, right/down), Normal (12×12 + diagonals), Hard (15×15, all eight directions), Insane (18×18 with decoy fragments) |
| **Crossword** | crosswords, fill-ins, codewords | Mini (anagram clues), Fill-in (place the listed words), Codeword (every number is a letter) |

Every game is played *against* an opponent:

- **Crossplay** alternates turns on a shared board. The tile bag uses the
  letter distribution and values of the word language. A turn can play,
  exchange or pass; the game ends when the bag and a rack are empty or
  after six scoreless turns, with the usual rack-value adjustments.
- **Wordle, Hangman** are races: both sides get the same hidden word; the
  one who solves it in fewer guesses (then faster) wins the round. You see
  the opponent's progress as a mini board / gallows.
- **Boggle, Word search, Crossword** are races on the same grid with live
  scores – in word search the first one to find a word claims it.
- **Countdown** gives both the same letters; the longer valid word wins.

A match is first to 1 or 2 round wins depending on the game (Crossplay,
Boggle, Word search and Crossword are single long rounds).

## 3. Modes

- **Campaign** – 40 levels in four chapters (§4).
- **Quick play** – any game, rule set, difficulty, word language,
  opponent, scenario and 2D/3D view.
- **Demo** – starts after a minute of idling on the title screen (or with
  `-demo` / `?demo`); the AI plays random games on random scenes against
  itself until a key is pressed.
- **Help** – built-in manual with the rules of every game and rule set.

## 4. Campaign

### Levels

Four chapters of ten levels. Each regular level is a match against one of
twelve characters in their own scenario; every tenth level is a boss with
several rounds of different games and a gimmick.

| levels | opponent | scenario | games |
|---|---|---|---|
| 1–3 | Milo, the paper boy | the morning paper | word search, hangman, mini crossword |
| 4–6 | Grandma Gunilla | the living room | Wordle (4), mini crossplay, hangman |
| 7–9 | Bea the Barista | the café | Wordle, Countdown, quick Boggle |
| **10** | **The Inkmaster** | print shop | crossword, word search, hangman – ink blots hide letters |
| 11–13 | Gus the Gardener | the garden | Boggle, word search, crossplay |
| 14–16 | Coral, the lifeguard | the beach | timed hangman, Wordle (6), Countdown (8) |
| 17–19 | Velvet, the jazz singer | the club | conundrum, hard Wordle, Feud crossplay |
| **20** | **Madame Anagramma** | fortune teller's tent | conundrum, Wordle, Boggle – your letters keep shuffling, less time |
| 21–23 | Ranger Rufus (a fox) | the woods | hard word search, fill-in, big Boggle |
| 24–26 | Kiki the parrot | the jungle | hard hangman, Wordle (7), random-board crossplay |
| 27–29 | Memo, the clerk | the office | codeword, Countdown, Alfa crossplay |
| **30** | **The Lexivore** | the library | big Boggle, hard hangman, mini crossplay – misses and seconds cost more |
| 31–33 | Conductor Kurt | the train carriage | Boggle, double Wordle, fill-in |
| 34–36 | The Duchess | the lounge | Super crossplay, conundrum, hard hangman |
| 37–39 | Pixel, the speedrunner | the game room | double Wordle, Super Boggle, insane word search |
| **40** | **Babel** (megaboss) | top of the tower | five rounds: Wordle (6), Countdown, big Boggle, fill-in, crossplay – the game changes every round and lightning strikes; you need three wins |

A new level unlocks when the previous one is won (`-unlock-all` lifts
that). Each chapter and every boss opens with a short film the first time.

### Hearts, hints and stats

Winning a level gives **XP** (the level's score) and raises **stamina**
(+2, boss +6) and **strength** (+3, boss +8). The stats change the next
levels:

| stat | effect |
|---|---|
| XP | rank 1 – 99 (each rank needs 15 % more), ten rank titles from *Letter Rookie* to *Legend of Babel* |
| stamina | hearts per level 3 → 6; extra time in timed games up to +40 % |
| strength | hints per level 1 → 5; bonus on round points (Boggle, Crossplay, Countdown) up to +25 % |

Losing a round costs a heart. A level is lost when the opponent wins the
match or the hearts run out; it can be retried at once.

### Runs and score

A *run* starts at a level and difficulty and lasts until the player ends
it, gives up after a loss, or beats level 40. Every won level adds

```
round(multiplier × ((100 + 20·level) × (boss ? 2 : 1) + 25 × hearts left + (flawless ? 100 : 0)))
```

with multipliers 0.5 / 0.75 / 1 / 1.5 / 2 / 3 from super easy to insane.
The run's total goes into the top 10 of that difficulty, on the server and
in the browser. The server checks that the score is possible
([SECURITY.md](SECURITY.md#score-plausibility)).

### Stars

1 star for a win, 2 when at least half the hearts are left, 3 for a
flawless win (no round lost, no heart lost).

## 5. Difficulty and AI

The AI's skill is the chosen difficulty plus a little per campaign level
(+1.2 over 40 levels, +0.4 for bosses), so later levels on *normal* feel
like *hard*.

| difficulty | crossplay | race games |
|---|---|---|
| super easy | only very common words, short, picks from the weaker half | slow, often wrong guesses, small vocabulary |
| easy | common words, middle third of the moves | slower, smaller vocabulary |
| normal | everyday vocabulary, near the top | human pace |
| hard | best move 75 % of the time, exchanges bad racks | fast, full vocabulary |
| super hard | best move by score + rack leave | very fast |
| insane | score + leave + defence (premium squares opened for you) | near-perfect |

Race opponents are simulated: they are given a plausible solving time and
guess path for the shared puzzle from their skill, so they play the same
puzzle without seeing your input. Thinking delays scale with `-ai-speed`.

## 6. Characters and bosses

Sixteen characters, each a layered SVG puppet with a skeleton (head, torso,
arms with elbows and hands, legs), facial rig (brows, eyes that blink and
look at the action, eyelids, mouth shapes for lip-sync), clothing details
and props. They have idle animations (breathing, weight shift,
blinking), gestures (think, point, cheer, facepalm, shrug, wave) and
emotions (happy, sad, angry, surprised, smug, laugh, scared) and speak in
speech bubbles in the current language.

The bosses are bigger, stranger creatures with their own visual effects:
the Inkmaster (octopus/printing press), Madame Anagramma (fortune teller
with orbiting letters), the Lexivore (a dragon made of book pages) and
Babel (a living tower with many faces).

## 7. Scenarios

Twelve scenarios plus boss arenas, each a layered parallax SVG with
ambient animation and a day/night mood: the morning paper (breakfast table
with newspaper and coffee), living room, café, garden, beach, club, woods,
jungle, office, train carriage (landscape scrolling past), lounge and game
room. In quick play the scenario can be chosen or left on *auto* (the
opponent's own).

## 8. Audio

All music is generated in the browser from a seeded composer: every level
has its own tune in the style of its scenario (glockenspiel for the paper,
waltz for the living room, bossa nova in the café, calypso on the beach,
swing in the club, polska in the woods, marimba in the jungle, muzak in the
office, ragtime on the train, Rhodes in the lounge, chiptune in the game
room), with dark boss themes and an epic megaboss track. Sound effects
(tile clicks, flips, dice, pen strokes, paper, gong, timer ticks, roars)
are synthesized too. Music, effects and master volume are set separately.

## 9. Films

Short animated sequences with subtitles in the current language: the
intro, a chapter opener for each scenario group, an entrance for each boss,
a victory scene after each boss and the finale after Babel. They can be
skipped with any key and replayed from Settings.

## 10. Presentation

- **Themes:** classic, feud, retro, newsprint, neon, pastel, wood and high
  contrast; accent, tile and board colours can be overridden.
- **2D / 3D:** every board can be shown flat or as a 3D table with
  bevelled tiles, soft shadows and an orbit camera (F6 toggles, F7 resets
  the camera).
- **Accessibility:** colour-blind palette for Wordle colours, reduced
  motion, UI scale, rebindable keys, every action reachable by keyboard.
- **Responsive:** portrait layout for phones (board on top, keyboard or
  rack below), side panels on tablets and desktops, a 4K rule that scales
  the whole interface for TVs.
