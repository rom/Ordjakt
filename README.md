# Ordjakt

*Ordjakt* ("word hunt") is a collection of classic word games in one
animated world – a crossword board game in the spirit of Scrabble,
Wordfeud and Alfapet, Wordle, Boggle, the Countdown letters round,
Hangman, word search (*ordflätor / ordsök*) and crosswords – played in
**English, Swedish, German and Italian** against sixteen hand-drawn
characters across a 40-level campaign.

It is a single static Go binary that serves the browser client, keeps the
top-10 lists and runs locked down by Landlock, seccomp and systemd. It
works on its own or as a game in the
[arcade launcher](https://github.com/rom/arcadelauncher).

![Title screen](docs/images/title.jpg)

## Features

- **Seven games, 30 rule sets** – Crossplay (Classic, Feud, Alfa, Random
  board, Super 21×21, Mini), Wordle (4–7 letters, Hard mode, Double),
  Boggle (4×4, quick, 5×5, 6×6), Countdown (9 or 8 letters, Conundrum),
  Hangman (Classic, Hard, Against the clock, Short), Word search (Easy to
  Insane) and Crossword (Mini, Fill-in, Codeword).
- **Four languages** for the menus *and* the words, chosen with the flags
  in the top right corner of every menu; menu language and word language can differ. Word lists of
  80 000 – 160 000 words per language with each language's alphabet and
  letter values.
- **Campaign of 40 levels** in four chapters, with a boss every ten levels
  (the Inkmaster, Madame Anagramma, the Lexivore) and the megaboss Babel at
  level 40. Winning raises **XP, stamina and strength** – more hearts, more
  time, more hints and bonus points.
- **Six difficulties** – super easy, easy, normal, hard, super hard and
  insane – from an AI that only knows common short words to one that plays
  the best move with rack leave and defence.
- **Sixteen characters** with skeletal animation, lip-sync, emotions,
  gestures and speech bubbles; **twelve scenarios** – the morning paper,
  living room, café, garden, beach, club, woods, jungle, office, train
  carriage, lounge and game room – plus four boss arenas, all animated
  parallax scenes; **film sequences** for the intro, chapters, bosses and
  finale.
- **2D and 3D** boards (Three.js) with eight themes and custom colours.
- **Generated music** for every level in the style of its scenario and
  synthesized sound effects.
- **Top 10** per difficulty, on the server and on the device.
- **Demo mode**, built-in **help**, rebindable keys, colour-blind palette,
  reduced motion, UI scale.
- **Responsive** from phones in portrait to tablets and 4K TVs.
- **Configurable** by flags, a JSON file or environment variables; any
  port; TLS with self-signed or Let's Encrypt certificates and reload on
  SIGHUP.
- **Hardened**: strict CSP, Landlock, seccomp, dropped capabilities,
  systemd sandboxing, SELinux policy and AppArmor profile.

## Screenshots

| | |
|---|---|
| ![Crossplay](docs/images/crossplay.jpg) Crossplay, classic rules, in the lounge | ![Crossplay in 3D](docs/images/crossplay-3d.jpg) The same game in 3D, in the club |
| ![Wordle](docs/images/wordle.jpg) Wordle against Bea in the café | ![Boggle](docs/images/boggle.jpg) Boggle in the garden |
| ![Countdown](docs/images/countdown.jpg) Countdown on the beach | ![Hangman](docs/images/hangman.jpg) Hangman in the jungle |
| ![Word search](docs/images/wordsearch.jpg) Word search with the morning paper | ![Crossword](docs/images/crossword.jpg) Mini crossword in the office |
| ![Campaign](docs/images/campaign.jpg) The campaign map | ![Briefing](docs/images/briefing.jpg) Level briefing |
| ![Inkmaster](docs/images/boss-inkmaster.jpg) Boss: the Inkmaster | ![Babel](docs/images/boss-babel.jpg) Megaboss: Babel |
| ![Intro film](docs/images/film.jpg) The intro film | ![Swedish title](docs/images/title-sv.jpg) På svenska |
| ![Settings](docs/images/settings.jpg) Settings | ![Help](docs/images/help.jpg) Built-in help |

<p align="center">
  <img src="docs/images/phone.jpg" alt="Phone" height="420">
  <img src="docs/images/tablet.jpg" alt="Tablet" height="420">
</p>

## Quick start

Requirements: Go 1.24 or newer (and Node 20+ only for the JavaScript tests).

```bash
make build
```

```bash
./bin/ordjakt
```

Then open <http://localhost:8080/>. Some options:

```bash
./bin/ordjakt -port 9000 -language sv -dictionary en -view 3d -variant wordle -difficulty hard
```

```bash
./bin/ordjakt -demo -skip-intro            # attract mode for a kiosk
```

```bash
./bin/ordjakt -config configs/ordjakt.json -print-config
```

Every option is a flag, a key in the JSON file and an `ORDJAKT_*`
environment variable (precedence: defaults < file < environment < flags).
`./bin/ordjakt -h` lists them; [docs/INSTALL.md](docs/INSTALL.md) explains
them.

### TLS

```bash
scripts/gen-selfsigned.sh -o /etc/ordjakt/tls -c game.lan -n game.lan   # LAN / testing
```

```bash
sudo scripts/letsencrypt.sh -d game.example.com -m admin@example.com   # public host
```

```bash
./bin/ordjakt -tls -port 8443 -tls-cert /etc/ordjakt/tls/fullchain.pem -tls-key /etc/ordjakt/tls/privkey.pem -http-redirect-port 8080
```

### As a hardened service

```bash
make build && sudo scripts/install.sh
```

installs the binary, a dedicated user, the configuration, a sandboxed
systemd unit and – where available – the SELinux policy or AppArmor
profile. See [docs/INSTALL.md](docs/INSTALL.md) and
[docs/SECURITY.md](docs/SECURITY.md).

### In the arcade launcher

Add [`deploy/arcade/ordjakt.catalog.json`](deploy/arcade/ordjakt.catalog.json)
to the launcher's catalog and copy the cover
[`deploy/arcade/ordjakt.jpg`](deploy/arcade/ordjakt.jpg). The launcher
starts the game with its address, port and data directory, reads its top
10, and gets the player back when they choose *Exit to arcade* or hold Esc.

## How to play

Choose a flag, then *Quick play* for a single game or *Campaign* for the
40 levels. Type letters on the keyboard or tap the on-screen keys and
tiles; Enter plays, Backspace erases, Space shuffles, F4 gives a hint, F6
switches 2D/3D, Esc pauses, F1 opens the help. All keys can be changed in
*Settings → Keys*. The rules of every game are in the game's help and in
[docs/USAGE.md](docs/USAGE.md).

## Documentation

| | |
|---|---|
| [docs/USAGE.md](docs/USAGE.md) | playing: games, rule sets, keys, campaign, settings, URL parameters |
| [docs/INSTALL.md](docs/INSTALL.md) | building, running, every configuration option, TLS, systemd, SELinux, AppArmor, reverse proxy, arcade launcher |
| [docs/DESIGN.md](docs/DESIGN.md) | game design: games, levels, stats, scoring, AI, characters, scenarios, audio |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | server and client modules, word lists, rendering, tests |
| [docs/SECURITY.md](docs/SECURITY.md) | threat model and every hardening layer |
| [docs/CONTRACTS.md](docs/CONTRACTS.md) | interfaces between the client modules |

## Development

```bash
make test           # go vet, Go tests, Node tests of the game engines and audio
```

```bash
make run            # build and run on :8080
```

```bash
make screenshots    # regenerate docs/images with Playwright
```

```bash
make words          # rebuild the word lists (needs wordfreq and hunspell dictionaries)
```

```bash
make i18n           # regenerate web/i18n/*.json from tools/i18n/*.py
```

The client is plain ES modules without a build step: edit a file under
`web/`, rebuild the binary (the client is embedded) and reload. Developer
pages for the characters, scenes, boards and sounds are in `web/dev/`
(served with any static server, they are not embedded).

## Licence

GPL-3.0-or-later. Fonts: Fredoka and Patrick Hand (SIL Open Font Licence,
see `web/fonts/LICENSES.txt`). Three.js (MIT) is vendored in `web/vendor/`.
Word lists are derived from wordfreq (Apache-2.0 code, CC-BY-SA data) and
filtered with Hunspell dictionaries.
