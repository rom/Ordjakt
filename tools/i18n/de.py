# Deutsch. tools/gen_i18n.py schreibt web/i18n/de.json aus dieser Datei.
S = {
"app.title": "Ordjakt – Wortspiele",
"app.tagline": "Jage Wörter. Schlage Rivalen. Erobere den Turm zu Babel.",
"app.version": "Ordjakt {v}",
"ui.back": "Zurück", "ui.ok": "OK", "ui.yes": "Ja", "ui.no": "Nein", "ui.skip": "Überspringen", "ui.loading": "Lädt…",
"ui.rank": "Rang {n}", "ui.muted": "Ton aus", "ui.unmuted": "Ton an", "ui.close": "Schließen",
"menu.campaign": "Kampagne", "menu.quick": "Schnelles Spiel", "menu.demo": "Demo", "menu.top10": "Top 10",
"menu.help": "Hilfe", "menu.settings": "Einstellungen", "menu.exit": "Beenden", "menu.exitArcade": "Zurück zur Arcade",
"rank.1": "Buchstabenneuling", "rank.2": "Wortpfadfinder", "rank.3": "Silbendetektiv", "rank.4": "Vokabeljäger", "rank.5": "Lexikonritter",
"rank.6": "Anagramm-Ass", "rank.7": "Großer Wortschmied", "rank.8": "Lexikograf", "rank.9": "Wortzauberer", "rank.10": "Legende von Babel",
"stats.xp": "Erfahrung", "stats.stamina": "Ausdauer", "stats.strength": "Stärke",
"stats.staminaHint": "{hearts} Herzen, +{time} % Zeit", "stats.strengthHint": "{hints} Tipps, +{power} % Punkte",
"diff.super-easy": "Superleicht", "diff.easy": "Leicht", "diff.normal": "Normal", "diff.hard": "Schwer", "diff.super-hard": "Superschwer", "diff.insane": "Wahnsinnig",
"game.crossplay.name": "Wortbrett", "game.crossplay.short": "Brettspiel mit Buchstabensteinen",
"game.crossplay.desc": "Lege ineinandergreifende Wörter auf einem Brett mit Prämienfeldern, im Stil von Scrabble, Wordfeud und Alfapet. Die höchste Punktzahl gewinnt.",
"game.wordle.name": "Wortraten", "game.wordle.short": "Errate das geheime Wort",
"game.wordle.desc": "Errate das versteckte Wort in wenigen Versuchen. Grün: richtiger Buchstabe an der richtigen Stelle. Gelb: im Wort, aber woanders. Grau: nicht im Wort. Löse es mit weniger Versuchen als dein Gegner.",
"game.boggle.name": "Buchstabengitter", "game.boggle.short": "Buchstabenwürfel",
"game.boggle.desc": "Schüttle die Buchstabenwürfel und finde so viele Wörter wie möglich, indem du benachbarte Buchstaben verbindest, bevor die Zeit abläuft.",
"game.countdown.name": "Längstes Wort", "game.countdown.short": "Buchstabenrunde gegen die Uhr",
"game.countdown.desc": "Wähle Vokale und Konsonanten und finde dann das längste Wort, das du daraus bilden kannst, bevor die Uhr stehen bleibt.",
"game.hangman.name": "Galgenmännchen", "game.hangman.short": "Klassisches Buchstabenraten",
"game.hangman.desc": "Errate das Wort Buchstabe für Buchstabe, bevor der Galgen fertig ist.",
"game.wordsearch.name": "Wortsuche", "game.wordsearch.short": "Finde die versteckten Wörter",
"game.wordsearch.desc": "Finde alle aufgelisteten Wörter im Buchstabengitter – waagerecht, senkrecht, diagonal und sogar rückwärts. Sei schneller als dein Gegner.",
"game.crossword.name": "Kreuzworträtsel", "game.crossword.short": "Ausfüll- und Zahlenrätsel",
"game.crossword.desc": "Fülle ein Kreuzworträtsel aus: Setze die vorgegebenen Wörter ein oder knacke ein Zahlenrätsel, in dem jede Zahl für einen Buchstaben steht.",
"rules.crossplay.classic.name": "Klassisch", "rules.crossplay.classic.desc": "15×15, traditionelle Prämienfelder, 7 Steine, 50 Bonuspunkte, wenn du alle Steine legst.",
"rules.crossplay.feud.name": "Fehde", "rules.crossplay.feud.desc": "15×15 mit moderner Anordnung der Prämienfelder, 40 Punkte Bingo-Bonus.",
"rules.crossplay.alfa.name": "Alfa", "rules.crossplay.alfa.desc": "Retro-Brett 15×15 im Geist von Alfapet, mit eigenem Prämienmuster.",
"rules.crossplay.random.name": "Zufallsbrett", "rules.crossplay.random.desc": "Die Prämienfelder werden in jedem Spiel zufällig (symmetrisch) verteilt.",
"rules.crossplay.super.name": "Super", "rules.crossplay.super.desc": "Riesiges 21×21-Brett mit vierfachen Feldern und doppelt so vielen Steinen.",
"rules.crossplay.mini.name": "Mini", "rules.crossplay.mini.desc": "Schnelles Spiel auf 11×11 mit einem halben Beutel Steine.",
"rules.wordle.classic.name": "Klassisch", "rules.wordle.classic.desc": "Fünf Buchstaben, sechs Versuche.",
"rules.wordle.four.name": "Vier Buchstaben", "rules.wordle.four.desc": "Ein sanftes Wort mit vier Buchstaben, sechs Versuche.",
"rules.wordle.six.name": "Sechs Buchstaben", "rules.wordle.six.desc": "Sechs Buchstaben, sechs Versuche.",
"rules.wordle.seven.name": "Sieben Buchstaben", "rules.wordle.seven.desc": "Sieben Buchstaben, sieben Versuche.",
"rules.wordle.hard.name": "Schwerer Modus", "rules.wordle.hard.desc": "Aufgedeckte Hinweise müssen in jedem weiteren Versuch verwendet werden.",
"rules.wordle.double.name": "Doppelt", "rules.wordle.double.desc": "Zwei geheime Wörter gleichzeitig, jeder Versuch gilt für beide Bretter. Sieben Versuche.",
"rules.boggle.classic.name": "Klassisch 4×4", "rules.boggle.classic.desc": "16 Würfel, drei Minuten, Wörter ab drei Buchstaben.",
"rules.boggle.quick.name": "Schnell", "rules.boggle.quick.desc": "16 Würfel, neunzig Sekunden.",
"rules.boggle.big.name": "Groß 5×5", "rules.boggle.big.desc": "25 Würfel, drei Minuten, Wörter ab vier Buchstaben.",
"rules.boggle.super.name": "Super 6×6", "rules.boggle.super.desc": "36 Würfel, vier Minuten, Wörter ab vier Buchstaben.",
"rules.countdown.classic.name": "Neun Buchstaben", "rules.countdown.classic.desc": "Wähle neun Buchstaben (mindestens drei Vokale und vier Konsonanten), 30 Sekunden.",
"rules.countdown.eight.name": "Acht Buchstaben", "rules.countdown.eight.desc": "Acht Buchstaben, 45 Sekunden.",
"rules.countdown.conundrum.name": "Rätselwort", "rules.countdown.conundrum.desc": "Ein durcheinandergewürfeltes Wort mit neun Buchstaben. Entwirre es als Erster!",
"rules.hangman.classic.name": "Klassisch", "rules.hangman.classic.desc": "Zehn Fehler und die Zeichnung ist fertig.",
"rules.hangman.hard.name": "Schwer", "rules.hangman.hard.desc": "Nur sechs Fehler erlaubt, längere Wörter.",
"rules.hangman.timed.name": "Gegen die Uhr", "rules.hangman.timed.desc": "Zehn Fehler, neunzig Sekunden.",
"rules.hangman.short.name": "Kurze Wörter", "rules.hangman.short.desc": "Wörter mit vier bis sechs Buchstaben.",
"rules.wordsearch.easy.name": "Leicht", "rules.wordsearch.easy.desc": "10×10, Wörter verlaufen nach rechts oder nach unten.",
"rules.wordsearch.normal.name": "Normal", "rules.wordsearch.normal.desc": "12×12, auch diagonal.",
"rules.wordsearch.hard.name": "Schwer", "rules.wordsearch.hard.desc": "15×15, alle acht Richtungen, auch rückwärts.",
"rules.wordsearch.insane.name": "Wahnsinnig", "rules.wordsearch.insane.desc": "18×18, alle Richtungen und irreführende Wortfragmente.",
"rules.crossword.mini.name": "Mini", "rules.crossword.mini.desc": "Ein kleines Ausfüllrätsel.",
"rules.crossword.fillin.name": "Ausfüllen", "rules.crossword.fillin.desc": "Setze alle aufgelisteten Wörter ins Gitter. Die Wörter sind nach Länge gruppiert.",
"rules.crossword.codeword.name": "Zahlenrätsel", "rules.crossword.codeword.desc": "Jede Zahl ist ein Buchstabe. Einige sind vorgegeben – erschließe den Rest.",
"scene.auto": "Beim Gegner zu Hause", "scene.paper": "Morgenzeitung", "scene.club": "Jazzclub", "scene.garden": "Garten", "scene.cafe": "Café",
"scene.gameroom": "Spielzimmer", "scene.livingroom": "Wohnzimmer", "scene.beach": "Strand", "scene.woods": "Wald", "scene.jungle": "Dschungel",
"scene.lounge": "Lounge", "scene.office": "Büro", "scene.train": "Zugabteil",
"scene.boss1": "Die Tintenwerke", "scene.boss2": "Das Sternenzelt", "scene.boss3": "Die verlorene Bibliothek", "scene.boss4": "Der Turm zu Babel",
"theme.classic": "Klassisch", "theme.classic.desc": "Holzrahmen und elfenbeinfarbene Steine.",
"theme.feud": "Fehde", "theme.feud.desc": "Moderner dunkler Schiefer mit leuchtenden Prämienfeldern.",
"theme.retro": "Retro", "theme.retro.desc": "Siebziger-Orange und Braun.",
"theme.newsprint": "Zeitungspapier", "theme.newsprint.desc": "Schwarze Druckerschwärze auf Papier.",
"theme.neon": "Neon", "theme.neon.desc": "Leuchtende Linien im Dunkeln.",
"theme.pastel": "Pastell", "theme.pastel.desc": "Sanfte Bonbonfarben.",
"theme.wood": "Holz", "theme.wood.desc": "Geschnitzte Buchstaben in warmem Holz.",
"theme.contrast": "Hoher Kontrast", "theme.contrast.desc": "Maximale Lesbarkeit.",
"quick.title": "Schnelles Spiel", "quick.pick": "Wähle ein Spiel.", "quick.ruleset": "Regeln", "quick.opponent": "Gegner", "quick.start": "Spielen",
"campaign.title": "Kampagne", "campaign.start": "Kampagne starten", "campaign.continue": "Weiter auf Level {n}", "campaign.endRun": "Durchlauf beenden",
"campaign.endRunQ": "Diesen Durchlauf beenden und mit deiner Punktzahl in die Top 10 eintragen?", "campaign.changeDiff": "Ein Wechsel des Schwierigkeitsgrads beendet den laufenden Durchlauf. Fortfahren?",
"campaign.run": "Durchlauf: {diff} · {score} Punkte · Level {level}", "campaign.level": "Level {n}", "campaign.boss": "Boss", "campaign.megaboss": "Megaboss",
"campaign.where": "Ort: {scene}", "campaign.matchRule": "Wer zuerst {need} Runde(n) gewinnt, holt sich das Level.", "campaign.bossRule": "Boss-Marathon: Gewinne {need} von {total} Runden, jede ein anderes Spiel.",
"campaign.aiLevel": "Gegner spielt auf {diff}", "campaign.hearts": "{n} Herzen", "campaign.hints": "{n} Tipps", "campaign.play": "Spielen",
"chapter.1": "Kapitel 1 – Guten Morgen", "chapter.2": "Kapitel 2 – Sonne und Swing", "chapter.3": "Kapitel 3 – Ab in die Wildnis", "chapter.4": "Kapitel 4 – Die letzte Reise",
"gimmick.ink": "Der Tintenmeister spritzt Tinte über das Brett und verdeckt Buchstaben.", "gimmick.shuffle": "Madame Anagramma wirbelt ständig deine Buchstaben und deine Zeit durcheinander.",
"gimmick.devour": "Der Lexivore verschlingt Buchstaben – deine Fehler und Sekunden kosten mehr.", "gimmick.babel": "Babel wechselt in jeder Runde das Spiel und schlägt mit Blitzen zu.",
"top.name": "Name", "top.score": "Punkte", "top.level": "Level", "top.date": "Datum", "top.empty": "Noch keine Ergebnisse. Sei der Erste!",
"top.enterName": "Gib deinen Namen für die Top 10 ein", "top.ranked": "Du bist Nummer {rank} in den Top 10!", "top.rejected": "Der Server hat das Ergebnis nicht angenommen.",
"top.offline": "Server nicht erreichbar; Ergebnis lokal gespeichert.", "top.localOnly": "Ergebnisse nur auf diesem Gerät.",
"settings.tab.general": "Allgemein", "settings.tab.game": "Spiel", "settings.tab.look": "Aussehen", "settings.tab.audio": "Ton", "settings.tab.keys": "Tasten", "settings.tab.data": "Daten",
"settings.language": "Sprache", "settings.dictionary": "Wortsprache", "settings.dictionaryHint": "Die Sprache der Wörter, mit denen du spielst – unabhängig von den Menüs.",
"settings.sameAsMenu": "Wie die Menüs", "settings.name": "Spielername", "settings.skipIntro": "Introfilm überspringen", "settings.bubbles": "Sprechblasen",
"settings.difficulty": "Schwierigkeitsgrad", "settings.difficultyHint": "Die Gegner werden im Lauf der Kampagne außerdem etwas schärfer.",
"settings.aiSpeed": "Bedenkzeit des Gegners", "settings.timers": "Uhren im schnellen Spiel", "settings.timersHint": "Aus: ohne Zeitlimit spielen (die Kampagne hat immer Uhren).",
"settings.view": "Brettansicht", "settings.theme": "Brett-Design", "settings.scenario": "Hintergrund", "settings.accent": "Akzentfarbe", "settings.tileColor": "Steinfarbe",
"settings.boardColor": "Brettfarbe", "settings.default": "Standard", "settings.uiScale": "Größe der Oberfläche", "settings.quality": "Grafikqualität",
"settings.q.auto": "Automatisch", "settings.q.low": "Schnell", "settings.q.high": "Schön", "settings.reducedMotion": "Bewegung reduzieren", "settings.colorblind": "Farben für Farbenblinde",
"settings.music": "Musik", "settings.sfx": "Soundeffekte", "settings.mute": "Alles stummschalten",
"settings.keysHint": "Buchstaben werden immer direkt getippt. Klicke auf Ändern und drücke eine Taste, um eine Aktion neu zu belegen.", "settings.rebind": "Ändern", "settings.pressKey": "Drücke eine Taste…",
"settings.resetKeys": "Tasten zurücksetzen", "settings.dataHint": "Fortschritt und Einstellungen werden in diesem Browser gespeichert.", "settings.resetProgress": "Fortschritt zurücksetzen",
"settings.resetProgressQ": "Kampagnenfortschritt, Statistiken und Durchlauf löschen?", "settings.resetSettings": "Einstellungen zurücksetzen", "settings.resetSettingsQ": "Alle Einstellungen auf die Standardwerte zurücksetzen?",
"settings.replayIntro": "Introfilm erneut abspielen", "settings.done": "Erledigt.",
"action.up": "Hoch", "action.down": "Runter", "action.left": "Links", "action.right": "Rechts", "action.submit": "Wort legen / bestätigen", "action.erase": "Löschen / zurücknehmen",
"action.shuffle": "Steine mischen", "action.exchange": "Steine tauschen", "action.pass": "Passen", "action.hint": "Tipp", "action.view": "2D / 3D umschalten",
"action.camera": "3D-Kamera zurücksetzen", "action.pause": "Pausenmenü", "action.mute": "Ton an/aus", "action.fullscreen": "Vollbild", "action.help": "Hilfe",
}

CH = {
"milo": ("Milo", "Die Zeitung ist da! Ich löse jedes Kreuzworträtsel, bevor ich sie austrage.", "Morgen! Frische Wörter, direkt aus der Druckerpresse!", "Wetten, dass ich sie schneller finde als du?"),
"gunilla": ("Oma Gunilla", "Sechzig Jahre Kreuzworträtsel und kein einziges leeres Kästchen.", "Komm rein, Schätzchen, der Kessel ist schon auf dem Herd.", "Achte auf deine Manieren und deine Rechtschreibung, Schätzchen."),
"bea": ("Bea die Barista", "Ich brühe Espresso und Anagramme. Beide stark.", "Ein Flat White und ein Wortspiel, kommt sofort!", "Ich hoffe, du magst deine Niederlage mit extra Schaum."),
"gus": ("Gus der Gärtner", "Wörter sind wie Unkraut – ich ziehe sie aus allem heraus.", "Pass auf die Rosen auf, mein Freund.", "Langsam und stetig wächst das längste Wort."),
"coral": ("Coral", "Rettungsschwimmerin am Tag, Worthai am... auch am Tag.", "Die Wellen rufen! Bereit zum Eintauchen?", "Jetzt bist du in tiefem Wasser!"),
"velvet": ("Velvet", "Ich singe den Blues und buchstabiere ihn auch.", "Willkommen im Club, Zuckerschnute.", "Lass uns swingen, Liebling – ich verpasse keinen Takt."),
"rufus": ("Förster Rufus", "Dieser Fuchs spürt Wörter in jedem Wald auf.", "Leise jetzt... die Wörter sind scheu hier draußen.", "Ich wittere ein Wort auf eine Meile Entfernung."),
"kiki": ("Kiki", "Entdeckerin, Sprachgenie und sehr lauter Papagei.", "KRAAH! Hallo, hallo!", "Hübscher Vogel, noch hübscherer Wortschatz! KRAAH!"),
"memo": ("Memo", "Büroangestellter. Sortiert Wörter alphabetisch. Im Schlaf.", "Oh! Ist schon Mittagspause? Lass uns spielen.", "Laut meiner Tabelle verlierst du."),
"kurt": ("Schaffner Kurt", "Pünktlich, präzise und verpasst nie einen Buchstaben.", "Die Fahrkarten, bitte! Und deine besten Wörter.", "Dieser Zug fährt pünktlich ab – mit oder ohne deine Punkte."),
"duchess": ("Die Herzogin", "Karten, Cocktails und ein vernichtender Wortschatz.", "Darling, wie entzückend.", "Ich spiele keine Spiele, Liebes. Ich gewinne sie."),
"pixel": ("Pixel", "Speedrunner in jedem Wortspiel, das es je gab.", "Yo! Spieler zwei ist dem Spiel beigetreten.", "GG EZ. Na ja – für mich."),
"inkmaster": ("Der Tintenmeister", "Halb Krake, halb Druckerpresse, ganz Tinte.", "WILLKOMMEN IN MEINER DRUCKEREI.", "Ich kleckse jeden Buchstaben weg, den du kennst!"),
"anagramma": ("Madame Anagramma", "Sie liest die Zukunft aus vertauschten Buchstaben.", "Die Sterne haben mir gesagt, dass du kommst...", "Deine Zukunft ist... DURCHEINANDER!"),
"lexivore": ("Der Lexivore", "Ein Drache aus Buchseiten, der Wörter zum Frühstück frisst.", "Mmm... frischer Wortschatz.", "Ich werde jedes Wort verschlingen, das du hast!"),
"babel": ("Babel", "Der lebende Turm der tausend Zungen.", "ALLE SPRACHEN VERNEIGEN SICH VOR MIR.", "Sprich, Sterblicher – in jeder Zunge. Du wirst trotzdem fallen."),
}
for k, (name, bio, hello, taunt) in CH.items():
    S[f"char.{k}.name"] = name; S[f"char.{k}.bio"] = bio; S[f"char.{k}.hello"] = hello; S[f"char.{k}.taunt"] = taunt

S.update({
"say.good.1": "Stark!", "say.good.2": "Oh, nicht schlecht.", "say.good.3": "Angeber!",
"say.bad.1": "Ha! Daneben!", "say.bad.2": "Das ist kein Wort, mein Freund.", "say.bad.3": "Weiter versuchen!",
"say.mine.1": "Ich bin dran – pass auf!", "say.mine.2": "Wie wäre es damit?", "say.mine.3": "Schlag das mal!",
"say.win.1": "Die gehört mir!", "say.win.2": "Mehr Glück in der nächsten Runde!", "say.lose.1": "Erwischt!", "say.lose.2": "Gut gespielt!",
"say.think": "Hmm, lass mich überlegen…",
})

S.update({
"hud.you": "Du", "hud.round": "Runde {n}", "hud.roundOf": "Runde {n} · wer zuerst {need} hat", "hud.wins": "{you} – {opp}",
"hud.hint": "Tipp", "hud.view": "2D / 3D", "hud.pause": "Pause", "hud.camera": "Kamera zurücksetzen",
"pause.title": "Pausiert", "pause.resume": "Weiter", "pause.restart": "Runde neu starten", "pause.help": "Hilfe", "pause.settings": "Einstellungen", "pause.quit": "Match verlassen",
"pause.quitQ": "Dieses Match verlassen? In der Kampagne zählt es als verlorenes Level.",
"round.won": "Du hast die Runde gewonnen!", "round.lost": "Runde verloren", "round.draw": "Unentschieden", "round.next": "Nächste Runde",
"match.won": "Sieg!", "match.lost": "Niederlage", "match.score": "{you} : {opp}", "match.again": "Nochmal spielen", "match.menu": "Menü", "match.continue": "Weiter", "match.retry": "Nochmal versuchen",
"level.won": "Level {n} geschafft!", "level.lost": "Level {n} verloren", "level.points": "+{n} Punkte", "level.gains": "Dein Held wird stärker",
"level.xp": "Erfahrung", "level.stamina": "Ausdauer", "level.strength": "Stärke", "level.heartsLeft": "Verbleibende Herzen: {n}", "level.unlocked": "Level {n} freigeschaltet!",
"level.campaignDone": "Du hast den Turm zu Babel erobert!", "level.outOfHearts": "Keine Herzen mehr!",
"demo.banner": "DEMO – beliebige Taste drücken", "demo.title": "Demo",
"hint.none": "Keine Tipps mehr.", "hint.used": "Tipp verwendet (noch {n}).",
"time.up": "Die Zeit ist um!",
"cp.yourTurn": "Du bist dran", "cp.oppTurn": "{name} denkt nach…", "cp.play": "Legen", "cp.recall": "Zurückholen", "cp.shuffle": "Mischen", "cp.exchange": "Tauschen", "cp.pass": "Passen",
"cp.bag": "Beutel: {n}", "cp.blank": "Wähle einen Buchstaben für den Blanko-Stein", "cp.preview": "{score} Punkte", "cp.bingo": "BINGO! +{n}", "cp.passed": "{name} hat gepasst.",
"cp.exchanged": "{name} hat {n} Steine getauscht.", "cp.played": "{name} legt {word} für {score}.", "cp.exchangePick": "Tippe die Steine an, die du tauschen willst, und bestätige.", "cp.confirm": "Bestätigen",
"cp.err.notLine": "Die Steine müssen in einer Reihe oder Spalte liegen.", "cp.err.gap": "In deinem Wort ist eine Lücke.", "cp.err.notConnected": "Dein Wort muss die Steine auf dem Brett berühren.",
"cp.err.firstCenter": "Das erste Wort muss den Stern bedecken.", "cp.err.invalidWord": "Nicht im Wörterbuch: {words}", "cp.err.empty": "Lege zuerst einige Steine.", "cp.err.bag": "Nicht genug Steine im Beutel.",
"cp.end": "Spiel vorbei", "cp.history": "Züge",
"wd.notWord": "Nicht in der Wortliste", "wd.short": "Nicht genug Buchstaben", "wd.hard": "Verwende die gefundenen Hinweise: {hint}", "wd.solved": "Gelöst in {n}!", "wd.answer": "Das Wort war {word}",
"wd.oppSolved": "{name} hat es in {n} gelöst.", "wd.oppFailed": "{name} hat es nicht gelöst.", "wd.enter": "Enter", "wd.del": "⌫", "wd.delete": "Löschen", "wd.keyboard": "Tastatur",
"bg.found": "{word} +{n}", "bg.already": "Schon gefunden", "bg.tooShort": "Zu kurz", "bg.notWord": "Kein Wort", "bg.yourWords": "Deine Wörter", "bg.oppWords": "Wörter von {name}",
"bg.missed": "Die besten Wörter, die du verpasst hast", "bg.shake": "Schütteln!", "bg.prompt": "Über die Würfel ziehen oder ein Wort tippen",
"cd.vowel": "Vokal", "cd.consonant": "Konsonant", "cd.go": "Uhr starten", "cd.yourWord": "Dein Wort", "cd.submit": "Ansagen", "cd.clear": "Leeren",
"cd.letters": "Verwende nur die vorgegebenen Buchstaben.", "cd.notWord": "Nicht im Wörterbuch.", "cd.oppWord": "{name}: {word}", "cd.none": "Kein Wort", "cd.best": "Bestmöglich: {words}",
"cd.pickHint": "Wähle {n} Buchstaben: mindestens {v} Vokale und {c} Konsonanten.", "cd.conundrumHint": "Finde das Wort mit neun Buchstaben!",
"hm.solve": "Lösen", "hm.misses": "Fehler: {n}/{max}", "hm.oppMisses": "{name} brauchte {n} Fehler", "hm.hanged": "Gehängt!", "hm.saved": "Gerettet!", "hm.guessWord": "Ganzes Wort raten",
"ws.find": "Finde die Wörter", "ws.left": "noch {n}", "ws.oppFound": "{name} hat {word} gefunden",
"cw.words": "Einzusetzende Wörter", "cw.check": "Prüfen", "cw.reveal": "Buchstaben aufdecken", "cw.wrong": "{n} falsche Buchstaben", "cw.allRight": "Alle Buchstaben bisher sind richtig!", "cw.solved": "Gelöst!",
"cw.oppProgress": "{name}: {n} %", "cw.codeKey": "Codeschlüssel", "cw.across": "Waagerecht", "cw.down": "Senkrecht",
})

HELP = {
"about": ("Über Ordjakt", """**Ordjakt** („Wortjagd“ auf Schwedisch) ist eine Sammlung klassischer Wortspiele in einem: ein Kreuzwort-Brettspiel im Stil von Scrabble, Wordfeud und Alfapet, Worträtsel wie Wordle, Buchstabenwürfel wie Boggle, die Runde mit dem längsten Wort aus Countdown, Galgenmännchen, Wortsuchrätsel und Kreuzworträtsel.

Du kannst auf **Englisch, Schwedisch, Deutsch und Italienisch** spielen. Wähle oben rechts in jedem Menü eine Flagge; die Wortsprache lässt sich in den Einstellungen auch separat festlegen, so kannst du italienische Wörter mit deutschen Menüs üben.

Spiele ein **schnelles Spiel** mit jedem Spiel und Regelwerk oder brich zur **Kampagne** auf: vierzig Level gegen zwölf Rivalen an zwölf Orten, mit einem Boss alle zehn Level und dem Megaboss Babel auf Level 40."""),
"start": ("Erste Schritte", """- **Kampagne**: Beginne auf Level 1 und arbeite dich nach oben. Gewinne ein Level, um das nächste freizuschalten.
- **Schnelles Spiel**: Wähle Spiel, Regelwerk, Schwierigkeitsgrad, Gegner, Hintergrund und 2D oder 3D.
- **Demo**: Sieh dem Computer beim Spielen zu. Die Demo startet nach einer Weile auf dem Titelbildschirm auch von selbst.
- **Top 10**: die besten Kampagnen-Durchläufe für jeden Schwierigkeitsgrad.

Alles funktioniert mit Maus, Touch oder Tastatur. Drücke jederzeit **F1** für die Hilfe und **Esc** für das Pausenmenü."""),
"campaign": ("Die Kampagne", """Jedes Level ist ein Match gegen einen Rivalen. Die meisten Matches gehen an den, der **zuerst zwei Runden gewinnt** (ein Wortbrett-Spiel, ein Buchstabengitter, eine Wortsuche oder ein Kreuzworträtsel ist eine einzige Runde).

Du beginnst jedes Level mit **Herzen**. Jede verlorene Runde kostet ein Herz; sind keine Herzen mehr übrig, ist das Level verloren und du kannst es erneut versuchen. Übrige Herzen bringen Bonuspunkte, und ein Sieg ohne verlorene Runde bringt einen **Makellos-Bonus**.

**Bosse** warten auf Level 10, 20 und 30 und der **Megaboss Babel** auf Level 40. Ein Boss-Match ist ein Marathon aus verschiedenen Spielen, und jeder Boss hat einen fiesen Trick: Tintenspritzer, vertauschte Buchstaben, verschlungene Sekunden oder ein wechselndes Spiel.

Jedes gewonnene Level macht deinen Helden stärker:
- **Erfahrung (XP)** erhöht deinen Rang.
- **Ausdauer** gibt dir mehr Herzen und etwas mehr Zeit auf der Uhr.
- **Stärke** gibt dir mehr Tipps und Bonuspunkte.

Deine Punktzahl ist die Summe der Level, die du in einem Durchlauf gewinnst, multipliziert mit dem Schwierigkeitsgrad (Superleicht ×0,5 bis Wahnsinnig ×3). Der Durchlauf endet, wenn du es willst, den Schwierigkeitsgrad wechselst oder Level 40 schaffst; dann kommt er in die Top 10."""),
"crossplay": ("Wortbrett", """Die Spieler legen abwechselnd Buchstabensteine auf das Brett und bilden Wörter, die wie in einem Kreuzworträtsel von links nach rechts oder von oben nach unten gelesen werden.

- Das erste Wort muss den **Stern** in der Mitte bedecken.
- Jedes weitere Wort muss an Steine anschließen, die schon auf dem Brett liegen.
- Alle neuen Steine liegen in einer Reihe oder einer Spalte, ohne Lücken.
- Jedes gebildete Wort, auch Querwörter, muss im Wörterbuch stehen.
- **Prämienfelder**: 2×B/3×B verdoppeln oder verdreifachen den Buchstabenwert, 2×W/3×W verdoppeln oder verdreifachen das ganze Wort (4×B/4×W vervierfachen auf dem Super-Brett). Sie zählen nur in dem Zug, in dem ein Stein darauf gelegt wird.
- Wer alle Steine seiner Bank in einem Zug legt, bekommt einen **Bingo-Bonus**.
- Der **Blanko-Stein** kann jeder Buchstabe sein und ist 0 Punkte wert.
- Statt zu legen, kannst du Steine **tauschen** (wenn genug im Beutel sind) oder **passen**.
- Das Spiel endet, wenn der Beutel leer ist und ein Spieler alle Steine gelegt hat, oder nach sechs punktlosen Zügen in Folge. Nicht gelegte Steine werden abgezogen.

Ziehe Steine von der Bank aufs Brett oder klicke einen Stein und dann ein Feld an. Du kannst auch ein Feld anklicken und Buchstaben tippen. Drücke **Enter** zum Legen und **Backspace**, um einen Stein zurückzunehmen."""),
"wordle": ("Wortraten", """Errate das geheime Wort. Nach jedem Versuch ändern die Felder ihre Farbe:
- **Grün**: Der Buchstabe ist im Wort, an dieser Stelle.
- **Gelb**: Der Buchstabe ist im Wort, aber an einer anderen Stelle.
- **Grau**: Der Buchstabe ist nicht im Wort (oder nicht so oft).

Tippe auf deiner Tastatur oder nutze die Bildschirmtasten, **Enter** zum Raten. In einem Kampagnen-Match löst dein Rivale dasselbe Wort: Weniger Versuche gewinnen die Runde. Im **Schweren Modus** müssen alle gefundenen Hinweise in späteren Versuchen verwendet werden. **Doppelt** hat zwei Wörter gleichzeitig."""),
"boggle": ("Buchstabengitter", """Finde Wörter, indem du Buchstaben verbindest, die sich berühren – seitlich, nach oben und unten oder diagonal. Jeder Würfel darf in einem Wort nur einmal verwendet werden.

Ziehe über die Buchstaben (oder tippe sie nacheinander an und drücke **Enter**). Längere Wörter bringen mehr: 3–4 Buchstaben 1 Punkt, 5 Buchstaben 2, 6 Buchstaben 3, 7 Buchstaben 5, 8 oder mehr 11. Wenn die Zeit um ist, werden deine Wörter mit denen deines Rivalen verglichen."""),
"countdown": ("Längstes Wort", """Wähle die Buchstaben einzeln: **Vokal** oder **Konsonant**. Die klassische Runde hat neun Buchstaben mit mindestens drei Vokalen und vier Konsonanten. Dann läuft die Uhr!

Bilde aus den Buchstaben das längste Wort, das du kannst (jeden Buchstaben einmal). Klicke die Buchstaben an oder tippe sie und drücke **Enter**, um anzusagen. Das längere Wort gewinnt die Runde; ein Wort mit neun Buchstaben zählt doppelt. Beim **Rätselwort** sind die neun Buchstaben ein durcheinandergewürfeltes Wort – finde es."""),
"hangman": ("Galgenmännchen", """Errate das versteckte Wort Buchstabe für Buchstabe. Jeder falsche Buchstabe fügt der Zeichnung ein Stück hinzu; ist sie fertig, wirst du gehängt. Du kannst auch das ganze Wort auf einmal raten – aber ein falscher Tipp kostet einen Fehler.

In einem Match rät dein Rivale ein Wort gleicher Länge. Weniger Fehler gewinnen."""),
"wordsearch": ("Wortsuche", """Alle aufgelisteten Wörter sind in geraden Linien im Gitter versteckt. Je nach Regeln verlaufen sie waagerecht, senkrecht, diagonal oder rückwärts. Ziehe vom ersten bis zum letzten Buchstaben eines Wortes, um es zu markieren.

Finde alle Wörter vor deinem Rivalen. Die Funde deines Rivalen werden in der Liste angezeigt, sobald sie passieren."""),
"crossword": ("Kreuzworträtsel", """**Ausfüllen**: Die einzusetzenden Wörter sind nach Länge aufgelistet. Finde heraus, wo jedes hinpasst, und trage es ein. Beginne mit den Längen, die nur einmal vorkommen.

**Zahlenrätsel**: Jede Zahl steht für einen Buchstaben, und jeder Buchstabe hat seine eigene Zahl. Einige Buchstaben sind vorgegeben; trage sie überall ein und erschließe den Rest.

Klicke ein Feld an und tippe. Klicke dasselbe Feld erneut an (oder drücke **Space**), um zwischen waagerecht und senkrecht zu wechseln. Mit **Prüfen** siehst du falsche Buchstaben. Werde vor deinem Rivalen fertig, um zu gewinnen."""),
"controls": ("Steuerung", """Maus und Touch funktionieren überall: klicken, tippen und ziehen. In der 3D-Ansicht ziehst du mit der rechten Maustaste oder zwei Fingern, um das Brett zu kippen, und zoomst mit zwei Fingern oder dem Mausrad.

Die Tasten lassen sich unter Einstellungen → Tasten ändern:"""),
"settings": ("Einstellungen", """- **Allgemein**: Menüsprache, Wortsprache, Spielername, Intro und Sprechblasen.
- **Spiel**: Schwierigkeitsgrad, Tempo des Gegners, Uhren im schnellen Spiel, 2D oder 3D.
- **Aussehen**: Brett-Designs, Hintergrund, eigene Farben, Größe der Oberfläche für Handys und Fernseher, Grafikqualität, reduzierte Bewegung und Farben für Farbenblinde.
- **Ton**: Lautstärke von Musik und Soundeffekten.
- **Tasten**: jede Aktion neu belegen.
- **Daten**: Fortschritt oder Einstellungen zurücksetzen."""),
"tips": ("Tipps", """- Wortbrett: Wörter mit zwei Buchstaben und Prämienfelder sind deine Freunde. Halte Vokale und Konsonanten auf deiner Bank im Gleichgewicht.
- Wortraten: Beginne mit einem Wort voller häufiger Buchstaben.
- Buchstabengitter: Achte auf Endungen und Vorsilben und mach aus kurzen Wörtern lange.
- Längstes Wort: Nimm nicht zu viele seltene Konsonanten.
- Galgenmännchen: Beginne mit den häufigsten Vokalen.
- Wortsuche: Halte Ausschau nach seltenen Buchstaben wie Q, X, Z oder Å.
- Zahlenrätsel: Die häufigste Zahl ist meistens ein Vokal."""),
"arcade": ("Arcade-Launcher", """Ordjakt läuft eigenständig und fügt sich auch in den Arcade-Launcher ein. Im Launcher hältst du **Esc** gedrückt, um zur Arcade zurückzukehren, oder wählst **Zurück zur Arcade** auf dem Titelbildschirm. Die Ergebnisse erscheinen in der Ruhmeshalle der Arcade."""),
}
for k, (title, body) in HELP.items():
    S[f"help.{k}.title"] = title; S[f"help.{k}.body"] = body
S["help.variants"] = "Regelwerke"

S.update({
"prem.TW": "3×W", "prem.DW": "2×W", "prem.TL": "3×B", "prem.DL": "2×B", "prem.QW": "4×W", "prem.QL": "4×B",
"cp.err.gameOver": "Das Spiel ist vorbei.", "cp.err.outOfBounds": "Dieses Feld liegt außerhalb des Bretts.", "cp.err.occupied": "Dieses Feld ist schon belegt.",
"cp.err.duplicate": "Zwei Steine auf einem Feld.", "cp.err.badLetter": "Diesen Buchstaben gibt es in dieser Sprache nicht.", "cp.err.notInRack": "Diesen Stein hast du nicht.",
"cp.err.tooShort": "Ein Wort braucht mindestens zwei Buchstaben.", "cp.err.badIndex": "Wähle Steine von deiner Bank.", "cp.err.bagLow": "Nicht mehr genug Steine im Beutel zum Tauschen.",
})
