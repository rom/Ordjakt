# Ordjakt: architecture

Ordjakt is one static Go binary that serves a browser client. The client is
written in plain ES modules – no bundler, no npm dependencies at run time –
and draws everything itself: SVG for characters and scenes, DOM/CSS and
Canvas for the 2D boards, WebGL (Three.js, vendored) for the 3D boards, and
the Web Audio API for music and sound effects. The server keeps the top-10
lists and the configuration and serves the word lists.

```
 ┌──────────────────────────────── browser ────────────────────────────────┐
 │ main.js (boot, deep links) ── ui.js (title, campaign, quick play,        │
 │    │                           settings, help, top 10, dialogs)          │
 │    │                                                                     │
 │    ├── play/session.js  Match: rounds, HUD, timer, hints, pause,         │
 │    │      │             campaign results, boss gimmicks (bossfx.js)      │
 │    │      ├── play/<game>.js   one screen per game (input, AI turns)     │
 │    │      │      └── games/<game>.js   pure rules + AI (no DOM)          │
 │    │      ├── view/grid.js (2D)  view/grid3d.js (3D)  view/rack.js       │
 │    │      └── core/dict.js (trie)  core/alphabet.js  core/rng.js         │
 │    │                                                                     │
 │    ├── art/scenes.js (12 scenarios + boss arenas)  art/character.js      │
 │    │      + art/chars/*.js (16 characters)   cinema.js (films)           │
 │    ├── audio/ (generated music per level, synthesized SFX)               │
 │    └── i18n.js  store.js  input.js  themes.js  arcade.js                 │
 └──────────────┬───────────────────────────────────────────────────────────┘
                │ GET /  /words/<lang>.txt  /api/config  /api/scores
                │ POST /api/scores
 ┌──────────────┴──────────────────── ordjakt (Go) ─────────────────────────┐
 │ cmd/ordjakt → config → sandbox (Landlock, seccomp, caps, no_new_privs)   │
 │ server: embedded files (gzip, ETag), CSP, TLS + reload, HTTP redirect    │
 │ scores: top 10 per difficulty in <data>/scores.json (atomic writes)      │
 └──────────────────────────────────────────────────────────────────────────┘
```

## 1. Server (Go)

| Package | Responsibility |
|---|---|
| `cmd/ordjakt` | flags, config precedence, listeners, sandbox, signals (SIGHUP reloads the certificate, SIGTERM shuts down gracefully) |
| `internal/config` | defaults < JSON file (`-config`) < `ORDJAKT_*` environment < flags; strict validation; every option has a flag |
| `internal/server` | routing, static files from `embed.FS` (pre-gzipped, strong ETags), security headers and CSP, client config, score API with origin checks and rate limit, TLS settings, HTTP→HTTPS redirect with ACME webroot |
| `internal/scores` | validation and plausibility check of submissions (`MaxScore`), top lists per difficulty, atomic JSON persistence |
| `internal/sandbox` | user switch, `no_new_privs`, Landlock (file system and TCP bind/connect), a seccomp allow-list filter, capability dropping |
| `web` | `embed.go` embeds the client (everything but `web/dev` and `web/test`) |

Endpoints:

| Method | Path | |
|---|---|---|
| GET | `/` and static files | the client, word lists, fonts |
| GET | `/healthz`, `/readyz` | liveness / readiness |
| GET | `/api/config` | gameplay defaults and allowed values |
| GET | `/api/version` | name and version |
| GET | `/api/scores?difficulty=all\|<d>` | `{"entries":[{name, score, difficulty, level, startLevel, wins, losses, seconds, date}]}` |
| POST | `/api/scores` | `{name, score, difficulty, level, startLevel, seconds, wins, losses}` → `{ok, rank, entry, entries}` |

Hardening is described in [SECURITY.md](SECURITY.md).

## 2. Word lists

`tools/build_wordlists.py` builds `web/words/{en,sv,de,it}.txt` once (the
results are committed): it takes the most frequent words from the
`wordfreq` corpus, keeps only words the Hunspell dictionary of that
language accepts, upper-cases them, folds Italian accents and German `ß`
(→ `SS`) the way tile games do, and keeps them in frequency order.

| language | alphabet | words |
|---|---|---|
| English | A–Z (26) | ≈ 80 000 |
| Swedish | A–Z + Å Ä Ö (29) | ≈ 160 000 |
| German | A–Z + Ä Ö Ü (29) | ≈ 160 000 |
| Italian | 21 letters (no J K W X Y) | ≈ 120 000 |

`core/dict.js` loads a list once (≈ 0.2–0.4 s) into a compact trie stored in
typed arrays. It answers `has(word)`, `rank(word)` (frequency rank, used to
pick *common* answers for Wordle/Hangman and to scale AI vocabulary by
difficulty), prefix walks for the move generators, and `common(len, top)`.
The word language is independent of the menu language (`-dictionary`).

## 3. Client modules

| Module | Role |
|---|---|
| `main.js` | boot: `/api/config`, settings, languages, audio, key bindings, launcher messages, deep links (`?screen=`, `?demo`, `?lang=`), intro film |
| `app.js` | shared state, scene cross-fades, toasts, `sfx()` / `music()` helpers, quality level |
| `ui.js` | DOM screens: title with flag bar, quick play, campaign map, level briefing, settings (incl. key rebinding), help, top 10, name entry, confirmations |
| `campaign.js` | the 40 levels, opponents, scenes, rounds, gimmicks; stats (XP, stamina, strength), hearts, hints, time factor, power, ranks, scoring and stars |
| `play/session.js` | `Match`: rounds and round banners, HUD (scores, hearts, timer, tools), opponent character with speech bubbles, pause menu, campaign results, unlocks, finale |
| `play/<game>.js` | one screen per game: crossplay, wordle, boggle, countdown, hangman, wordsearch, crossword; each exports `createRound(ctx)` and resolves to `{winner, you, opp}` |
| `play/demo.js` | attract mode: random games, opponents and scenes played by the AI on both sides |
| `play/bossfx.js` | boss gimmicks: ink blots, letter swirl, bites, lightning |
| `games/*.js` | rules and AI without DOM – testable in Node (see §5) |
| `view/grid.js`, `view/grid3d.js`, `view/rack.js` | the shared board/tile renderer in 2D (DOM + CSS transforms) and 3D (Three.js: bevelled tiles, lighting, orbit camera), and the draggable tile rack |
| `themes.js` | board and tile themes as CSS variables + 3D materials |
| `art/character.js`, `art/chars/*` | 16 layered SVG characters with skeletal poses, blinking, breathing, lip-sync, emotions and gestures |
| `art/scenes*.js` | 12 scenarios and boss arenas as layered parallax SVG with ambient animation (steam, waves, leaves, rain on the train window …) |
| `cinema.js` | film sequences (intro, chapter openers, boss entrances, victory, finale) built from scenes, characters, camera moves and subtitles |
| `audio/*` | `Audio` (buses, reverb, compressor), a look-ahead scheduler, a seeded composer that writes a different tune for every level in the style of its scene, 33 synthesized instruments and 33 sound effects |
| `i18n.js`, `flags.js` | English, Swedish, German, Italian; `t(key, vars)`, number/date formatting, SVG flags |
| `store.js`, `input.js` | settings and progress in `localStorage` (`ordjakt.v1`); key bindings with a stack for modal screens |
| `arcade.js` | arcade launcher integration: detects framing, posts the exit message, listens for pause |

### Game flow

```
title ─┬─ quick play ── options (rule set, difficulty, words, opponent, scene, 2D/3D) ─┐
       ├─ campaign ── map ── briefing (+ film) ───────────────────────────────────────┤
       ├─ demo                                                                         ▼
       └─ help / settings / top 10                      Match: round → round → result
                                                         └─ campaign: XP/stats, stars,
                                                            unlock, run score → top 10
```

A round screen receives a context (`makeCtx` in `session.js`) with the
dictionary, a seeded random generator, the difficulty and the AI's skill,
the theme, the view, timers, the boss gimmick, and a small HUD API. The
round screen owns its DOM under `ctx.root` and cleans up on return, so
screens never leak listeners between rounds.

### Rendering

The background scene and the opponent are SVG layers behind the play area;
boards are DOM elements positioned with CSS transforms in 2D or a Three.js
canvas in 3D (the same view API, so game screens do not know which one is
active). Animations use CSS transitions and `requestAnimationFrame`;
`prefers-reduced-motion` and the *Reduced motion* setting turn the big ones
off. The quality setting (auto/low/high) reduces parallax layers, particles
and 3D shadows on weak devices. Layout is fluid with `clamp()` units, a
portrait layout for phones and a 4K media query that scales the interface.

### Arcade launcher

The game detects that it runs in a frame, shows *Exit to arcade*, posts
`{source: 'arcade-bridge', type: 'exit', game: 'ordjakt'}` to the parent
when the player leaves, stops its music and suspends audio when the
launcher pauses it. Scores go to the game's own `/api/scores`, which the
launcher reads for its hall of fame. See [INSTALL.md](INSTALL.md#in-the-arcade-launcher).

## 4. Configuration

See [INSTALL.md](INSTALL.md#configuration) for every option. The client asks
`/api/config` for the server's defaults and the lists of allowed values;
anything the player changes in *Settings* is stored in the browser and wins
over the defaults.

## 5. Tests

```
make test        # go vet, go test ./..., node --test web/test/*.test.mjs
```

- Go: configuration parsing and validation, sandbox helpers, score
  plausibility and persistence, HTTP handlers, headers and CSP, embedded
  files.
- Node: rules and AI of all seven games (move validation, scoring, bingo,
  blanks, end of game, AI strength and speed for crossplay; Wordle feedback
  with repeated letters; Boggle adjacency; Countdown best word; Hangman
  stages; word search placement; crossword fill), and the audio composer
  and scheduler.
- `web/dev/*.html` are developer pages (not embedded) that show every
  character, scene, board theme and sound; `scripts/screenshots.mjs`
  renders the documentation images with Playwright.
