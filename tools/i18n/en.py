# English source strings. tools/gen_i18n.py writes web/i18n/en.json from this.
S = {
"app.title": "Ordjakt – word games",
"app.tagline": "Hunt words. Beat rivals. Conquer the Tower of Babel.",
"app.version": "Ordjakt {v}",
"ui.back": "Back", "ui.ok": "OK", "ui.yes": "Yes", "ui.no": "No", "ui.skip": "Skip", "ui.loading": "Loading…",
"ui.rank": "Rank {n}", "ui.muted": "Sound off", "ui.unmuted": "Sound on", "ui.close": "Close",
"menu.campaign": "Campaign", "menu.quick": "Quick play", "menu.demo": "Demo", "menu.top10": "Top 10",
"menu.help": "Help", "menu.settings": "Settings", "menu.exit": "Exit", "menu.exitArcade": "Exit to arcade",
"rank.1": "Letter Rookie", "rank.2": "Word Scout", "rank.3": "Syllable Sleuth", "rank.4": "Vocab Ranger", "rank.5": "Lexicon Knight",
"rank.6": "Anagram Ace", "rank.7": "Grand Wordsmith", "rank.8": "Lexicographer", "rank.9": "Word Wizard", "rank.10": "Legend of Babel",
"stats.xp": "Experience", "stats.stamina": "Stamina", "stats.strength": "Strength",
"stats.staminaHint": "{hearts} hearts, +{time}% time", "stats.strengthHint": "{hints} hints, +{power}% points",
"diff.super-easy": "Super easy", "diff.easy": "Easy", "diff.normal": "Normal", "diff.hard": "Hard", "diff.super-hard": "Super hard", "diff.insane": "Insane",
"game.crossplay.name": "Crossplay", "game.crossplay.short": "Scrabble-style board game",
"game.crossplay.desc": "Build interlocking words on a board with premium squares, Scrabble, Wordfeud and Alfapet style. Highest score wins.",
"game.wordle.name": "Word Guess", "game.wordle.short": "Guess the secret word",
"game.wordle.desc": "Guess the hidden word in a few tries. Green: right letter, right place. Yellow: in the word, elsewhere. Grey: not in the word. Solve it in fewer guesses than your rival.",
"game.boggle.name": "Letter Grid", "game.boggle.short": "Boggle-style dice",
"game.boggle.desc": "Shake the letter dice and find as many words as you can by joining neighbouring letters before the time runs out.",
"game.countdown.name": "Longest Word", "game.countdown.short": "Countdown letters round",
"game.countdown.desc": "Choose vowels and consonants, then find the longest word you can make from them before the clock stops.",
"game.hangman.name": "Hangman", "game.hangman.short": "Classic letter guessing",
"game.hangman.desc": "Guess the word letter by letter before the gallows is complete.",
"game.wordsearch.name": "Word Search", "game.wordsearch.short": "Find the hidden words",
"game.wordsearch.desc": "Find every listed word hidden in the letter grid – across, down, diagonal and even backwards. Be faster than your rival.",
"game.crossword.name": "Crossword", "game.crossword.short": "Fill-in and codeword puzzles",
"game.crossword.desc": "Fill an interlocking crossword: place the given words, or crack a codeword where every number stands for a letter.",
"rules.crossplay.classic.name": "Classic", "rules.crossplay.classic.desc": "15×15, traditional premium squares, 7 tiles, 50-point bonus for using all tiles.",
"rules.crossplay.feud.name": "Feud", "rules.crossplay.feud.desc": "15×15 with a modern premium layout, 40-point bingo bonus.",
"rules.crossplay.alfa.name": "Alfa", "rules.crossplay.alfa.desc": "Retro 15×15 board in the spirit of Alfapet, with its own premium pattern.",
"rules.crossplay.random.name": "Random board", "rules.crossplay.random.desc": "Premium squares are placed at random (symmetric) every game.",
"rules.crossplay.super.name": "Super", "rules.crossplay.super.desc": "Huge 21×21 board with quadruple squares and twice the tiles.",
"rules.crossplay.mini.name": "Mini", "rules.crossplay.mini.desc": "Quick 11×11 game with half a bag of tiles.",
"rules.wordle.classic.name": "Classic", "rules.wordle.classic.desc": "Five letters, six guesses.",
"rules.wordle.four.name": "Four letters", "rules.wordle.four.desc": "A gentle four-letter word, six guesses.",
"rules.wordle.six.name": "Six letters", "rules.wordle.six.desc": "Six letters, six guesses.",
"rules.wordle.seven.name": "Seven letters", "rules.wordle.seven.desc": "Seven letters, seven guesses.",
"rules.wordle.hard.name": "Hard mode", "rules.wordle.hard.desc": "Revealed hints must be used in every following guess.",
"rules.wordle.double.name": "Double", "rules.wordle.double.desc": "Two secret words at once, the same guesses go to both boards. Seven guesses.",
"rules.boggle.classic.name": "Classic 4×4", "rules.boggle.classic.desc": "16 dice, three minutes, words of three letters or more.",
"rules.boggle.quick.name": "Quick", "rules.boggle.quick.desc": "16 dice, ninety seconds.",
"rules.boggle.big.name": "Big 5×5", "rules.boggle.big.desc": "25 dice, three minutes, words of four letters or more.",
"rules.boggle.super.name": "Super 6×6", "rules.boggle.super.desc": "36 dice, four minutes, words of four letters or more.",
"rules.countdown.classic.name": "Nine letters", "rules.countdown.classic.desc": "Pick nine letters (at least three vowels and four consonants), 30 seconds.",
"rules.countdown.eight.name": "Eight letters", "rules.countdown.eight.desc": "Eight letters, 45 seconds.",
"rules.countdown.conundrum.name": "Conundrum", "rules.countdown.conundrum.desc": "A scrambled nine-letter word. Unscramble it first!",
"rules.hangman.classic.name": "Classic", "rules.hangman.classic.desc": "Ten misses and the drawing is complete.",
"rules.hangman.hard.name": "Hard", "rules.hangman.hard.desc": "Only six misses allowed, longer words.",
"rules.hangman.timed.name": "Against the clock", "rules.hangman.timed.desc": "Ten misses, ninety seconds.",
"rules.hangman.short.name": "Short words", "rules.hangman.short.desc": "Words of four to six letters.",
"rules.wordsearch.easy.name": "Easy", "rules.wordsearch.easy.desc": "10×10, words run right or down.",
"rules.wordsearch.normal.name": "Normal", "rules.wordsearch.normal.desc": "12×12, diagonals too.",
"rules.wordsearch.hard.name": "Hard", "rules.wordsearch.hard.desc": "15×15, all eight directions including backwards.",
"rules.wordsearch.insane.name": "Insane", "rules.wordsearch.insane.desc": "18×18, every direction and decoy fragments.",
"rules.crossword.mini.name": "Mini", "rules.crossword.mini.desc": "A small fill-in crossword.",
"rules.crossword.fillin.name": "Fill-in", "rules.crossword.fillin.desc": "Place all listed words in the grid. Words are grouped by length.",
"rules.crossword.codeword.name": "Codeword", "rules.crossword.codeword.desc": "Every number is a letter. A few are given – deduce the rest.",
"scene.auto": "Opponent's home", "scene.paper": "Morning paper", "scene.club": "Jazz club", "scene.garden": "Garden", "scene.cafe": "Café",
"scene.gameroom": "Game room", "scene.livingroom": "Living room", "scene.beach": "Beach", "scene.woods": "Woods", "scene.jungle": "Jungle",
"scene.lounge": "Lounge", "scene.office": "Office", "scene.train": "Train carriage",
"scene.boss1": "The Ink Works", "scene.boss2": "The Star Tent", "scene.boss3": "The Lost Library", "scene.boss4": "The Tower of Babel",
"theme.classic": "Classic", "theme.classic.desc": "Wooden frame and ivory tiles.",
"theme.feud": "Feud", "theme.feud.desc": "Modern dark slate with bright premiums.",
"theme.retro": "Retro", "theme.retro.desc": "Seventies orange and brown.",
"theme.newsprint": "Newsprint", "theme.newsprint.desc": "Black ink on paper.",
"theme.neon": "Neon", "theme.neon.desc": "Glowing lines in the dark.",
"theme.pastel": "Pastel", "theme.pastel.desc": "Soft candy colours.",
"theme.wood": "Wood", "theme.wood.desc": "Carved letters in warm wood.",
"theme.contrast": "High contrast", "theme.contrast.desc": "Maximum legibility.",
"quick.title": "Quick play", "quick.pick": "Pick a game.", "quick.ruleset": "Rules", "quick.opponent": "Opponent", "quick.start": "Play",
"campaign.title": "Campaign", "campaign.start": "Start campaign", "campaign.continue": "Continue at level {n}", "campaign.endRun": "End run",
"campaign.endRunQ": "End this run and enter the top 10 with your score?", "campaign.changeDiff": "Changing the difficulty ends the current run. Continue?",
"campaign.run": "Run: {diff} · {score} points · level {level}", "campaign.level": "Level {n}", "campaign.boss": "Boss", "campaign.megaboss": "Megaboss",
"campaign.where": "Where: {scene}", "campaign.matchRule": "First to win {need} round(s) takes the level.", "campaign.bossRule": "Boss gauntlet: win {need} of {total} rounds, each a different game.",
"campaign.aiLevel": "Opponent plays at {diff}", "campaign.hearts": "{n} hearts", "campaign.hints": "{n} hints", "campaign.play": "Play",
"chapter.1": "Chapter 1 – Good Morning", "chapter.2": "Chapter 2 – Sun and Swing", "chapter.3": "Chapter 3 – Into the Wild", "chapter.4": "Chapter 4 – The Last Journey",
"gimmick.ink": "The Inkmaster splashes ink over the board and hides letters.", "gimmick.shuffle": "Anagramma keeps shuffling your letters and time.",
"gimmick.devour": "The Lexivore devours letters – your misses and seconds cost more.", "gimmick.babel": "Babel changes the game every round and strikes with lightning.",
"top.name": "Name", "top.score": "Score", "top.level": "Level", "top.date": "Date", "top.empty": "No scores yet. Be the first!",
"top.enterName": "Enter your name for the top 10", "top.ranked": "You are number {rank} on the top 10!", "top.rejected": "The server did not accept the score.",
"top.offline": "Could not reach the server; score saved locally.", "top.localOnly": "Scores on this device only.",
"settings.tab.general": "General", "settings.tab.game": "Game", "settings.tab.look": "Look", "settings.tab.audio": "Sound", "settings.tab.keys": "Keys", "settings.tab.data": "Data",
"settings.language": "Language", "settings.dictionary": "Word language", "settings.dictionaryHint": "The language of the words you play with, independent of the menus.",
"settings.sameAsMenu": "Same as menus", "settings.name": "Player name", "settings.skipIntro": "Skip the intro film", "settings.bubbles": "Speech bubbles",
"settings.difficulty": "Difficulty", "settings.difficultyHint": "Opponents also get a little sharper as the campaign goes on.",
"settings.aiSpeed": "Opponent thinking time", "settings.timers": "Clocks in quick play", "settings.timersHint": "Off: play without time limits (campaign always has clocks).",
"settings.view": "Board view", "settings.theme": "Board theme", "settings.scenario": "Background", "settings.accent": "Accent colour", "settings.tileColor": "Tile colour",
"settings.boardColor": "Board colour", "settings.default": "Default", "settings.uiScale": "Interface size", "settings.quality": "Graphics quality",
"settings.q.auto": "Automatic", "settings.q.low": "Fast", "settings.q.high": "Beautiful", "settings.reducedMotion": "Reduce motion", "settings.colorblind": "Colour-blind colours",
"settings.music": "Music", "settings.sfx": "Sound effects", "settings.mute": "Mute everything",
"settings.keysHint": "Letters are always typed directly. Click Change and press a key to rebind an action.", "settings.rebind": "Change", "settings.pressKey": "Press a key…",
"settings.resetKeys": "Reset keys", "settings.dataHint": "Progress and settings are stored in this browser.", "settings.resetProgress": "Reset progress",
"settings.resetProgressQ": "Delete your campaign progress, stats and run?", "settings.resetSettings": "Reset settings", "settings.resetSettingsQ": "Restore all settings to their defaults?",
"settings.replayIntro": "Replay intro film", "settings.done": "Done.",
"action.up": "Up", "action.down": "Down", "action.left": "Left", "action.right": "Right", "action.submit": "Play word / confirm", "action.erase": "Erase / take back",
"action.shuffle": "Shuffle tiles", "action.exchange": "Exchange tiles", "action.pass": "Pass", "action.hint": "Hint", "action.view": "Toggle 2D / 3D",
"action.camera": "Reset 3D camera", "action.pause": "Pause menu", "action.mute": "Sound on/off", "action.fullscreen": "Full screen", "action.help": "Help",
}

# Characters: name, short bio, greeting, taunt, and lines used during play.
CH = {
"milo": ("Milo", "Paper's here! I read every crossword before I deliver it.", "Morning! Fresh words, hot off the press!", "Bet I can find them faster than you!"),
"gunilla": ("Grandma Gunilla", "Sixty years of crosswords and not one blank square.", "Come in, dear, the kettle's on.", "Mind your manners and your spelling, dear."),
"bea": ("Bea the Barista", "I brew espresso and anagrams. Both strong.", "One flat white and a word game, coming up!", "Hope you like your defeat with extra foam."),
"gus": ("Gus the Gardener", "Words are like weeds – I pull them out of anything.", "Mind the roses, friend.", "Slow and steady grows the longest word."),
"coral": ("Coral", "Lifeguard by day, word shark by... also day.", "Surf's up! Ready to dive in?", "You're in deep water now!"),
"velvet": ("Velvet", "I sing the blues and spell them too.", "Welcome to the club, sugar.", "Let's swing, darling – I never miss a beat."),
"rufus": ("Ranger Rufus", "This fox tracks words through any forest.", "Quiet now... words are shy around here.", "I can sniff out a word from a mile away."),
"kiki": ("Kiki", "Explorer, polyglot, and very loud parrot.", "SQUAWK! Hello, hello!", "Pretty bird, prettier vocabulary! SQUAWK!"),
"memo": ("Memo", "Office clerk. Files words alphabetically. In his sleep.", "Oh! Is it lunch already? Let's play.", "According to my spreadsheet, you lose."),
"kurt": ("Conductor Kurt", "Punctual, precise and never misses a letter.", "Tickets, please! And your best words.", "This train leaves on time – with or without your score."),
"duchess": ("The Duchess", "Cards, cocktails and devastating vocabulary.", "Darling, how delightful.", "I don't play games, dear. I win them."),
"pixel": ("Pixel", "Speedrunner of every word game ever made.", "Yo! Player two has entered the game.", "GG EZ. Well – for me."),
"inkmaster": ("The Inkmaster", "Half octopus, half printing press, all ink.", "WELCOME TO MY PRINT SHOP.", "I'll blot out every letter you know!"),
"anagramma": ("Madame Anagramma", "She reads fortunes in scrambled letters.", "The stars told me you would come...", "Your future is... SCRAMBLED!"),
"lexivore": ("The Lexivore", "A dragon of book pages that eats words for breakfast.", "Mmm... fresh vocabulary.", "I will devour every word you have!"),
"babel": ("Babel", "The living tower of a thousand tongues.", "ALL LANGUAGES BOW TO ME.", "Speak, mortal – in any tongue. You will still fall."),
}
for k, (name, bio, hello, taunt) in CH.items():
    S[f"char.{k}.name"] = name; S[f"char.{k}.bio"] = bio; S[f"char.{k}.hello"] = hello; S[f"char.{k}.taunt"] = taunt

S.update({
"say.good.1": "Nice one!", "say.good.2": "Ooh, not bad.", "say.good.3": "Show-off!",
"say.bad.1": "Ha! Missed!", "say.bad.2": "Not a word, friend.", "say.bad.3": "Keep trying!",
"say.mine.1": "My turn – watch this!", "say.mine.2": "How about this?", "say.mine.3": "Beat that!",
"say.win.1": "I win this one!", "say.win.2": "Better luck next round!", "say.lose.1": "You got me!", "say.lose.2": "Well played!",
"say.think": "Hmm, let me think…",
})

# play / HUD
S.update({
"hud.you": "You", "hud.round": "Round {n}", "hud.roundOf": "Round {n} · first to {need}", "hud.wins": "{you} – {opp}",
"hud.hint": "Hint", "hud.view": "2D / 3D", "hud.pause": "Pause", "hud.camera": "Reset camera",
"pause.title": "Paused", "pause.resume": "Resume", "pause.restart": "Restart round", "pause.help": "Help", "pause.settings": "Settings", "pause.quit": "Leave match",
"pause.quitQ": "Leave this match? In the campaign it counts as a lost level.",
"round.won": "You won the round!", "round.lost": "Round lost", "round.draw": "Draw", "round.next": "Next round",
"match.won": "Victory!", "match.lost": "Defeat", "match.score": "{you} : {opp}", "match.again": "Play again", "match.menu": "Menu", "match.continue": "Continue", "match.retry": "Try again",
"level.won": "Level {n} complete!", "level.lost": "Level {n} lost", "level.points": "+{n} points", "level.gains": "Your hero grows stronger",
"level.xp": "Experience", "level.stamina": "Stamina", "level.strength": "Strength", "level.heartsLeft": "Hearts left: {n}", "level.unlocked": "Level {n} unlocked!",
"level.campaignDone": "You conquered the Tower of Babel!", "level.outOfHearts": "Out of hearts!",
"demo.banner": "DEMO – press any key", "demo.title": "Demo",
"hint.none": "No hints left.", "hint.used": "Hint used ({n} left).",
"time.up": "Time's up!",
"cp.yourTurn": "Your turn", "cp.oppTurn": "{name} is thinking…", "cp.play": "Play", "cp.recall": "Recall", "cp.shuffle": "Shuffle", "cp.exchange": "Exchange", "cp.pass": "Pass",
"cp.bag": "Bag: {n}", "cp.blank": "Choose a letter for the blank tile", "cp.preview": "{score} points", "cp.bingo": "BINGO! +{n}", "cp.passed": "{name} passed.",
"cp.exchanged": "{name} exchanged {n} tiles.", "cp.played": "{name} played {word} for {score}.", "cp.exchangePick": "Tap the tiles to exchange, then confirm.", "cp.confirm": "Confirm",
"cp.err.notLine": "Tiles must be in one row or column.", "cp.err.gap": "There is a gap in your word.", "cp.err.notConnected": "Your word must touch the tiles on the board.",
"cp.err.firstCenter": "The first word must cover the star.", "cp.err.invalidWord": "Not in the dictionary: {words}", "cp.err.empty": "Place some tiles first.", "cp.err.bag": "Not enough tiles in the bag.",
"cp.end": "Game over", "cp.history": "Moves",
"wd.notWord": "Not in the word list", "wd.short": "Not enough letters", "wd.hard": "Use the hints you found: {hint}", "wd.solved": "Solved in {n}!", "wd.answer": "The word was {word}",
"wd.oppSolved": "{name} solved it in {n}.", "wd.oppFailed": "{name} didn't solve it.", "wd.enter": "Enter", "wd.del": "⌫", "wd.delete": "Delete", "wd.keyboard": "Keyboard",
"bg.found": "{word} +{n}", "bg.already": "Already found", "bg.tooShort": "Too short", "bg.notWord": "Not a word", "bg.yourWords": "Your words", "bg.oppWords": "{name}'s words",
"bg.missed": "Best words you missed", "bg.shake": "Shake!", "bg.prompt": "Drag across the dice or type a word",
"cd.vowel": "Vowel", "cd.consonant": "Consonant", "cd.go": "Start the clock", "cd.yourWord": "Your word", "cd.submit": "Declare", "cd.clear": "Clear",
"cd.letters": "Use only the given letters.", "cd.notWord": "Not in the dictionary.", "cd.oppWord": "{name}: {word}", "cd.none": "No word", "cd.best": "Best possible: {words}",
"cd.pickHint": "Pick {n} letters: at least {v} vowels and {c} consonants.", "cd.conundrumHint": "Find the nine-letter word!",
"hm.solve": "Solve", "hm.misses": "Misses: {n}/{max}", "hm.oppMisses": "{name} needed {n} misses", "hm.hanged": "Hanged!", "hm.saved": "Saved!", "hm.guessWord": "Guess the whole word",
"ws.find": "Find the words", "ws.left": "{n} left", "ws.oppFound": "{name} found {word}",
"cw.words": "Words to place", "cw.check": "Check", "cw.reveal": "Reveal letter", "cw.wrong": "{n} wrong letters", "cw.allRight": "All letters so far are right!", "cw.solved": "Solved!",
"cw.oppProgress": "{name}: {n}%", "cw.codeKey": "Code key", "cw.across": "Across", "cw.down": "Down",
})

HELP = {
"about": ("About Ordjakt", """**Ordjakt** ("word hunt" in Swedish) is a collection of classic word games in one: a crossword board game in the style of Scrabble, Wordfeud and Alfapet, word guessing like Wordle, letter dice like Boggle, the longest-word round from Countdown, Hangman, word search puzzles and crosswords.

You can play in **English, Swedish, German and Italian**. Pick a flag at the top right of every menu; the word language can also be set separately in Settings, so you can practise Italian words with English menus.

Play a **quick game** of any game and rule set, or set out on the **campaign**: forty levels against twelve rivals in twelve places, with a boss every ten levels and the megaboss Babel at level 40."""),
"start": ("Getting started", """- **Campaign**: start at level 1 and work your way up. Win a level to unlock the next one.
- **Quick play**: choose a game, a rule set, a difficulty, an opponent, a background and 2D or 3D.
- **Demo**: watch the computer play. The demo also starts by itself after a while on the title screen.
- **Top 10**: the best campaign runs for every difficulty.

Everything works with mouse, touch or keyboard. Press **F1** for help at any time, **Esc** for the pause menu."""),
"campaign": ("The campaign", """Each level is a match against a rival. Most matches are **first to two round wins** (a crossplay game, a letter grid, a word search or a crossword is a single round).

You start every level with **hearts**. Each lost round costs a heart; with no hearts left the level is lost and you can try again. Hearts you keep give bonus points, and winning without losing a round gives a **flawless bonus**.

**Bosses** wait at levels 10, 20 and 30, and the **megaboss Babel** at level 40. A boss match is a gauntlet of different games, and every boss has a nasty trick: ink splashes, scrambled letters, devoured seconds or a changing game.

Every level you win makes your hero stronger:
- **Experience (XP)** raises your rank.
- **Stamina** gives you more hearts and a little more time on the clock.
- **Strength** gives you more hints and bonus points.

Your score is the sum of the levels you win in a run, multiplied by the difficulty (Super easy ×0.5 up to Insane ×3). The run ends when you choose, change the difficulty or beat level 40; then it enters the top 10."""),
"crossplay": ("Crossplay", """Players take turns placing letter tiles on the board to form words that read left to right or top to bottom, crossword fashion.

- The first word must cover the **star** in the middle.
- Every later word must connect to tiles already on the board.
- All new tiles go in one row or one column, without gaps.
- Every word formed, including crossing words, must be in the dictionary.
- **Premium squares**: DL/TL double or triple the letter, DW/TW double or triple the whole word (QL/QW quadruple on the Super board). They count only on the turn a tile is placed on them.
- Using all tiles of your rack in one move gives a **bingo bonus**.
- The **blank** tile can be any letter and is worth 0.
- Instead of playing you can **exchange** tiles (if the bag has enough) or **pass**.
- The game ends when the bag is empty and a player has used all tiles, or after six scoreless turns in a row. Unplayed tiles are subtracted.

Drag tiles from the rack to the board, or click a tile and then a square. You can also click a square and type letters. Press **Enter** to play, **Backspace** to take a tile back."""),
"wordle": ("Word Guess", """Guess the secret word. After each guess the tiles change colour:
- **Green**: the letter is in the word, in that place.
- **Yellow**: the letter is in the word, somewhere else.
- **Grey**: the letter is not in the word (or not as many times).

Type on your keyboard or use the on-screen keys, **Enter** to guess. In a campaign match your rival solves the same word: fewer guesses wins the round. In **Hard mode** every hint you have found must be used in later guesses. **Double** has two words at once."""),
"boggle": ("Letter Grid", """Find words by joining letters that touch each other – sideways, up and down or diagonally. Each die may be used only once in a word.

Drag across the letters (or tap them one by one and press **Enter**). Longer words score more: 3–4 letters 1 point, 5 letters 2, 6 letters 3, 7 letters 5, 8 or more 11. When time is up your words are compared with your rival's."""),
"countdown": ("Longest Word", """Choose letters one by one: **vowel** or **consonant**. The classic round has nine letters with at least three vowels and four consonants. Then the clock starts!

Make the longest word you can from the letters (each letter once). Click the letters or type them and press **Enter** to declare. Longer word wins the round; a nine-letter word scores double. In the **Conundrum** the nine letters are a scrambled word – find it."""),
"hangman": ("Hangman", """Guess the hidden word one letter at a time. Each wrong letter adds a piece to the drawing; when it is complete you are hanged. You can also guess the whole word at once – but a wrong guess costs a miss.

In a match your rival guesses a word of the same length. Fewer misses wins."""),
"wordsearch": ("Word Search", """All the listed words are hidden in the grid in straight lines. Depending on the rules they run across, down, diagonally or backwards. Drag from the first to the last letter of a word to mark it.

Find all words before your rival does. Your rival's finds are shown in the list as they happen."""),
"crossword": ("Crossword", """**Fill-in**: the words to place are listed by length. Work out where each one fits and write it in. Start with the lengths that occur only once.

**Codeword**: every number stands for one letter, and each letter has its own number. A few letters are given; fill them in everywhere and deduce the rest.

Click a square and type. Press the same square again (or **Space**) to switch between across and down. Use **Check** to see wrong letters. Finish before your rival to win."""),
"controls": ("Controls", """Mouse and touch work everywhere: click, tap and drag. In 3D view, drag with the right mouse button or two fingers to tilt the board, and pinch or use the wheel to zoom.

Keys can be changed under Settings → Keys:"""),
"settings": ("Settings", """- **General**: menu language, word language, player name, intro and speech bubbles.
- **Game**: difficulty, opponent speed, clocks in quick play, 2D or 3D.
- **Look**: board themes, background, your own colours, interface size for phones and TVs, graphics quality, reduced motion and colour-blind colours.
- **Sound**: music and sound effect volume.
- **Keys**: rebind every action.
- **Data**: reset progress or settings."""),
"tips": ("Tips", """- Crossplay: two-letter words and premium squares are your friends. Keep a balance of vowels and consonants on your rack.
- Word Guess: start with a word full of common letters.
- Letter Grid: look for endings and prefixes and grow short words into long ones.
- Longest Word: do not take too many rare consonants.
- Hangman: start with the most common vowels.
- Word Search: scan for rare letters such as Q, X, Z or Å.
- Codeword: the most frequent number is usually a vowel."""),
"arcade": ("Arcade launcher", """Ordjakt runs on its own, and also fits into the Arcade launcher. Inside the launcher, hold **Esc** to return to the arcade, or choose **Exit to arcade** on the title screen. Scores are shown in the arcade hall of fame."""),
}
for k, (title, body) in HELP.items():
    S[f"help.{k}.title"] = title; S[f"help.{k}.body"] = body
S["help.variants"] = "Rule sets"

S.update({
"prem.TW": "TW", "prem.DW": "DW", "prem.TL": "TL", "prem.DL": "DL", "prem.QW": "QW", "prem.QL": "QL",
"cp.err.gameOver": "The game is over.", "cp.err.outOfBounds": "That square is off the board.", "cp.err.occupied": "That square is taken.",
"cp.err.duplicate": "Two tiles on one square.", "cp.err.badLetter": "That letter is not in this language.", "cp.err.notInRack": "You don't have that tile.",
"cp.err.tooShort": "A word needs at least two letters.", "cp.err.badIndex": "Pick tiles from your rack.", "cp.err.bagLow": "Not enough tiles left in the bag to exchange.",
})
