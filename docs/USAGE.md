# Ordjakt: playing

How to play Ordjakt. Building, running and configuring the server is in
[INSTALL.md](INSTALL.md); the game design (levels, formulas, AI) is in
[DESIGN.md](DESIGN.md). Everything here is also in the game's own help
(F1 or *Help* in the menu).

## Starting

Open the server's address in a browser (for example `http://localhost:8080/`).
The first visit plays the intro film (any key, click or tap skips it).
Change the language at any time with the **flags** in the top right corner of
every menu or under *Settings → General*. The language of the *words* follows
the menu language unless you choose another one under *Settings → Game* or
in quick play – so a Swedish player can practise English Wordle.

## The title screen

| Entry | |
|---|---|
| Campaign | the 40-level campaign; continue your run or start a new one at a difficulty |
| Quick play | pick a game, rule set, difficulty, word language, opponent, scene and 2D/3D |
| Demo | the computer plays against itself; any key returns |
| Top 10 | the best campaign runs, per difficulty |
| Help | rules of every game and rule set, campaign, controls |
| Settings | language, name, game options, look, sound, keys, data |
| Exit / Exit to arcade | shown inside the arcade launcher or when an `exitUrl` is configured |

## Games and rule sets

### Crossplay (Scrabble / Wordfeud / Alfapet)

Build words on the board from your seven tiles. The first word covers the
centre star; later words must touch the tiles already on the board and every
line of two or more tiles that you form must be a word. Premium squares
double or triple a letter or the whole word; using all seven tiles earns a
bingo bonus. A blank tile can be any letter and is worth 0.

- **Mouse / touch:** drag tiles from the rack to the board, or tap a tile
  and then a square. Drag a tile back to the rack to take it back.
- **Keyboard:** move the cursor with the arrows, press the cursor square
  again to switch between across and down, then *type the word* – the tiles
  come from your rack. Backspace takes the last one back, Enter plays.
- **Buttons:** *Play*, *Recall*, *Shuffle* (Space), *Exchange* (F2) and
  *Pass* (F3). The preview shows the score before you play.

Rule sets: Classic, Feud, Alfa, Random board, Super (21×21), Mini (11×11).

### Wordle

Guess the hidden word. After each guess, a green tile is in the right
place, yellow is in the word elsewhere, grey is not in the word. Type on the
keyboard or the on-screen keys, Enter to guess. Your opponent races on the
same word; the mini board shows their colours (not their letters). Fewer
guesses wins, then the faster time.

Rule sets: Classic (5 letters), Four, Six, Seven letters, Hard mode (hints
must be used), Double (two words at once).

### Boggle

Find words in the letter dice by joining neighbouring dice (also
diagonally), each die once per word. Drag across the dice, tap them one by
one, or type the word and press Enter. Longer words score more
(3–4 letters 1, 5: 2, 6: 3, 7: 5, 8+: 11). At the end you see the best
words you missed.

Rule sets: Classic 4×4, Quick, Big 5×5, Super 6×6.

### Countdown

Pick *vowel* or *consonant* until you have nine letters, then make the
longest word you can before the clock runs out. Type it or tap the letters,
then *Declare*. Longest valid word wins the round. The *Conundrum* hides a
nine-letter word in a scramble – the first to find it wins.

### Hangman

Guess the hidden word one letter at a time; each wrong letter adds a piece
to the drawing. *Solve* lets you guess the whole word (a wrong guess counts
as a miss). Fewer misses than your opponent wins.

### Word search

Find the listed words hidden in the grid – across, down, diagonal and, in
the harder rule sets, backwards. Drag from the first to the last letter (or
tap both ends). The first to find a word claims it.

### Crossword

Fill the grid. Click a square (click again to change direction), type,
Backspace to erase, *Check* marks wrong letters. *Mini* gives scrambled
letters as clues, *Fill-in* lists the words to place grouped by length,
*Codeword* replaces letters by numbers and gives a few to start with.

## Default keys

| Action | Keys |
|---|---|
| Move cursor | ← → ↑ ↓ |
| Play / guess / confirm | Enter |
| Erase / take back | Backspace, Delete |
| Shuffle | Space |
| Exchange tiles | F2 |
| Pass | F3 |
| Hint | F4 |
| 2D / 3D | F6 |
| Reset 3D camera | F7 |
| Pause / back | Esc |
| Sound on/off | F10 |
| Full screen | F11 |
| Help | F1 |

Letters are always typed directly. Every action can be rebound under
*Settings → Keys* (click an action, press the new key; Esc cancels). The
defaults avoid letter keys so that typing words never triggers a command.

### 3D

Press F6 (or the 2D/3D button in the HUD). Drag with the right mouse button
or two fingers to turn the table, scroll or pinch to zoom, F7 resets the
camera. Everything you can do in 2D also works in 3D.

## The campaign

1. Choose *Campaign*, pick a difficulty and start a **run**.
2. The map shows four chapters of ten levels. Click an unlocked level to
   see the **briefing**: opponent, scene, games, gimmick, your hearts and
   hints.
3. Win the match. Each lost round costs a heart; with no hearts left the
   level is lost and can be retried.
4. Each won level gives points, stars, XP, stamina (more hearts, more time)
   and strength (more hints, bonus points).
5. Bosses wait at levels 10, 20 and 30, and the megaboss Babel at 40.
6. When the run ends – you end it, give up or beat Babel – you enter your
   name and the score goes to the top 10.

## Settings

| Tab | |
|---|---|
| General | language flags, player name, skip intro, speech bubbles, AI speed |
| Game | default game and rule set, difficulty, word language, timers |
| Look | 2D/3D, theme, accent/tile/board colours, scene, UI scale, quality, reduced motion, colour-blind colours |
| Sound | music and effect volume, mute |
| Keys | key rebinding, reset to defaults |
| Data | replay the intro, reset progress or settings |

Settings and progress are stored in the browser (`localStorage`). The
server only provides the defaults (the `game` section of the configuration).

## Demo mode

Starts from the menu, by itself after `demoIdle` seconds on the title
screen, with `-demo` on the command line (kiosk / attract mode) or with
`?demo` in the URL. Any key, click or tap returns to the title screen.

## URL parameters

| Parameter | |
|---|---|
| `?lang=sv` | menu language for this visit (`en`, `sv`, `de`, `it`) |
| `?demo` | start the demo |
| `?nointro` | skip the intro film |
| `?screen=campaign` | open a screen directly: `campaign`, `quick`, `settings`, `help`, `top10` |
| `?screen=film&id=intro` | play a film: `intro`, `chapter2`–`chapter4`, `boss10`, `boss20`, `boss30`, `boss40`, `victory`, `finale` |
| `?screen=briefing&n=10` | open the briefing of a campaign level |
| `?screen=level&n=10` | play a campaign level directly |
| `?screen=play&game=wordle&rules=six&difficulty=hard&opponent=bea&scene=cafe&view=3d&seed=7` | start a quick match directly |

## Arcade launcher

Inside the [arcade launcher](https://github.com/rom/arcadelauncher) the
launcher maps its buttons to the game's keys, shows the top 10 in its hall of
fame and takes over again when you hold Esc or choose *Exit to arcade*. See
[INSTALL.md](INSTALL.md#in-the-arcade-launcher).

## Troubleshooting

- **No sound:** browsers only start audio after a click or key press; check
  F10 (mute) and the volumes under *Settings → Sound*.
- **3D does not appear:** the browser has no WebGL; the game stays in 2D.
- **Slow on an old device:** set *Quality* to *Low*, turn on *Reduced
  motion*, use 2D.
- **A word is not accepted:** the word lists contain the most frequent
  words of each language that the language's spelling dictionary accepts
  (80 000 – 160 000 words); very rare words, names and abbreviations are
  not included.
- **The top 10 shows "on this device":** the server's list could not be
  reached or scores are disabled (`-scores=false`); scores are kept locally.
