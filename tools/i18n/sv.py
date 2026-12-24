# Svenska. tools/gen_i18n.py skriver web/i18n/sv.json från denna fil.
S = {
"app.title": "Ordjakt – ordspel",
"app.tagline": "Jaga ord. Besegra rivaler. Erövra Babels torn.",
"app.version": "Ordjakt {v}",
"ui.back": "Tillbaka", "ui.ok": "OK", "ui.yes": "Ja", "ui.no": "Nej", "ui.skip": "Hoppa över", "ui.loading": "Laddar…",
"ui.rank": "Rang {n}", "ui.muted": "Ljud av", "ui.unmuted": "Ljud på", "ui.close": "Stäng",
"menu.campaign": "Kampanj", "menu.quick": "Snabbspel", "menu.demo": "Demo", "menu.top10": "Topp 10",
"menu.help": "Hjälp", "menu.settings": "Inställningar", "menu.exit": "Avsluta", "menu.exitArcade": "Tillbaka till arkaden",
"rank.1": "Bokstavsnybörjare", "rank.2": "Ordspanare", "rank.3": "Stavelsedetektiv", "rank.4": "Glosjägare", "rank.5": "Ordriddare",
"rank.6": "Anagramess", "rank.7": "Ordsmed", "rank.8": "Lexikograf", "rank.9": "Ordtrollkarl", "rank.10": "Babels legend",
"stats.xp": "Erfarenhet", "stats.stamina": "Uthållighet", "stats.strength": "Styrka",
"stats.staminaHint": "{hearts} hjärtan, +{time} % tid", "stats.strengthHint": "{hints} tips, +{power} % poäng",
"diff.super-easy": "Superlätt", "diff.easy": "Lätt", "diff.normal": "Normal", "diff.hard": "Svår", "diff.super-hard": "Supersvår", "diff.insane": "Vansinnig",
"game.crossplay.name": "Ordbräde", "game.crossplay.short": "Brädspel med bokstavsbrickor",
"game.crossplay.desc": "Bygg ord som korsar varandra på ett bräde med bonusrutor, i stil med Scrabble, Wordfeud och Alfapet. Högst poäng vinner.",
"game.wordle.name": "Ordgissning", "game.wordle.short": "Gissa det hemliga ordet",
"game.wordle.desc": "Gissa det dolda ordet på några få försök. Grön: rätt bokstav på rätt plats. Gul: finns i ordet, men på annan plats. Grå: finns inte i ordet. Lös det på färre gissningar än din motståndare.",
"game.boggle.name": "Bokstavsgrytan", "game.boggle.short": "Bokstavstärningar",
"game.boggle.desc": "Skaka bokstavstärningarna och hitta så många ord som möjligt genom att koppla ihop angränsande bokstäver innan tiden tar slut.",
"game.countdown.name": "Längsta ordet", "game.countdown.short": "Bokstavsrundan mot klockan",
"game.countdown.desc": "Välj vokaler och konsonanter och hitta sedan det längsta ord du kan bilda av dem innan klockan stannar.",
"game.hangman.name": "Hänga gubbe", "game.hangman.short": "Klassisk bokstavsgissning",
"game.hangman.desc": "Gissa ordet bokstav för bokstav innan galgen är färdigritad.",
"game.wordsearch.name": "Ordletning", "game.wordsearch.short": "Hitta de gömda orden",
"game.wordsearch.desc": "Hitta alla ord i listan som gömmer sig i bokstavsrutnätet – vågrätt, lodrätt, diagonalt och till och med baklänges. Var snabbare än din motståndare.",
"game.crossword.name": "Korsord", "game.crossword.short": "Ifyllnads- och kodkorsord",
"game.crossword.desc": "Fyll i ett korsord: placera ut de givna orden, eller knäck ett kodkorsord där varje siffra står för en bokstav.",
"rules.crossplay.classic.name": "Klassisk", "rules.crossplay.classic.desc": "15×15, traditionella bonusrutor, 7 brickor, 50 poängs bonus för att lägga alla brickor.",
"rules.crossplay.feud.name": "Fejd", "rules.crossplay.feud.desc": "15×15 med modern placering av bonusrutor, 40 poängs bingobonus.",
"rules.crossplay.alfa.name": "Alfa", "rules.crossplay.alfa.desc": "Retrobräde 15×15 i Alfapets anda, med eget mönster av bonusrutor.",
"rules.crossplay.random.name": "Slumpat bräde", "rules.crossplay.random.desc": "Bonusrutorna placeras slumpmässigt (symmetriskt) varje parti.",
"rules.crossplay.super.name": "Super", "rules.crossplay.super.desc": "Jättebräde 21×21 med fyrdubbla rutor och dubbelt så många brickor.",
"rules.crossplay.mini.name": "Mini", "rules.crossplay.mini.desc": "Snabbt parti på 11×11 med en halv påse brickor.",
"rules.wordle.classic.name": "Klassisk", "rules.wordle.classic.desc": "Fem bokstäver, sex gissningar.",
"rules.wordle.four.name": "Fyra bokstäver", "rules.wordle.four.desc": "Ett snällt ord på fyra bokstäver, sex gissningar.",
"rules.wordle.six.name": "Sex bokstäver", "rules.wordle.six.desc": "Sex bokstäver, sex gissningar.",
"rules.wordle.seven.name": "Sju bokstäver", "rules.wordle.seven.desc": "Sju bokstäver, sju gissningar.",
"rules.wordle.hard.name": "Svårt läge", "rules.wordle.hard.desc": "Ledtrådar du hittat måste användas i varje följande gissning.",
"rules.wordle.double.name": "Dubbel", "rules.wordle.double.desc": "Två hemliga ord samtidigt, samma gissningar gäller båda brädena. Sju gissningar.",
"rules.boggle.classic.name": "Klassisk 4×4", "rules.boggle.classic.desc": "16 tärningar, tre minuter, ord på minst tre bokstäver.",
"rules.boggle.quick.name": "Snabb", "rules.boggle.quick.desc": "16 tärningar, nittio sekunder.",
"rules.boggle.big.name": "Stor 5×5", "rules.boggle.big.desc": "25 tärningar, tre minuter, ord på minst fyra bokstäver.",
"rules.boggle.super.name": "Super 6×6", "rules.boggle.super.desc": "36 tärningar, fyra minuter, ord på minst fyra bokstäver.",
"rules.countdown.classic.name": "Nio bokstäver", "rules.countdown.classic.desc": "Välj nio bokstäver (minst tre vokaler och fyra konsonanter), 30 sekunder.",
"rules.countdown.eight.name": "Åtta bokstäver", "rules.countdown.eight.desc": "Åtta bokstäver, 45 sekunder.",
"rules.countdown.conundrum.name": "Gåtan", "rules.countdown.conundrum.desc": "Ett omkastat ord på nio bokstäver. Reda ut det först!",
"rules.hangman.classic.name": "Klassisk", "rules.hangman.classic.desc": "Tio miss och teckningen är klar.",
"rules.hangman.hard.name": "Svår", "rules.hangman.hard.desc": "Bara sex miss tillåtna, längre ord.",
"rules.hangman.timed.name": "Mot klockan", "rules.hangman.timed.desc": "Tio miss, nittio sekunder.",
"rules.hangman.short.name": "Korta ord", "rules.hangman.short.desc": "Ord på fyra till sex bokstäver.",
"rules.wordsearch.easy.name": "Lätt", "rules.wordsearch.easy.desc": "10×10, orden går åt höger eller nedåt.",
"rules.wordsearch.normal.name": "Normal", "rules.wordsearch.normal.desc": "12×12, även diagonalt.",
"rules.wordsearch.hard.name": "Svår", "rules.wordsearch.hard.desc": "15×15, alla åtta riktningar, även baklänges.",
"rules.wordsearch.insane.name": "Vansinnig", "rules.wordsearch.insane.desc": "18×18, alla riktningar och lurande ordfragment.",
"rules.crossword.mini.name": "Mini", "rules.crossword.mini.desc": "Ett litet ifyllnadskorsord.",
"rules.crossword.fillin.name": "Ifyllnad", "rules.crossword.fillin.desc": "Placera alla ord i listan i rutnätet. Orden är grupperade efter längd.",
"rules.crossword.codeword.name": "Kodkorsord", "rules.crossword.codeword.desc": "Varje siffra är en bokstav. Några är givna – lista ut resten.",
"scene.auto": "Motståndarens hemmaplan", "scene.paper": "Morgontidningen", "scene.club": "Jazzklubben", "scene.garden": "Trädgården", "scene.cafe": "Kaféet",
"scene.gameroom": "Spelrummet", "scene.livingroom": "Vardagsrummet", "scene.beach": "Stranden", "scene.woods": "Skogen", "scene.jungle": "Djungeln",
"scene.lounge": "Loungen", "scene.office": "Kontoret", "scene.train": "Tågvagnen",
"scene.boss1": "Bläckverket", "scene.boss2": "Stjärntältet", "scene.boss3": "Det förlorade biblioteket", "scene.boss4": "Babels torn",
"theme.classic": "Klassisk", "theme.classic.desc": "Träram och elfenbensbrickor.",
"theme.feud": "Fejd", "theme.feud.desc": "Modern mörk skiffer med klara bonusfärger.",
"theme.retro": "Retro", "theme.retro.desc": "Sjuttiotalsorange och brunt.",
"theme.newsprint": "Tidningspapper", "theme.newsprint.desc": "Svart trycksvärta på papper.",
"theme.neon": "Neon", "theme.neon.desc": "Glödande linjer i mörkret.",
"theme.pastel": "Pastell", "theme.pastel.desc": "Mjuka godisfärger.",
"theme.wood": "Trä", "theme.wood.desc": "Utskurna bokstäver i varmt trä.",
"theme.contrast": "Hög kontrast", "theme.contrast.desc": "Maximal läsbarhet.",
"quick.title": "Snabbspel", "quick.pick": "Välj ett spel.", "quick.ruleset": "Regler", "quick.opponent": "Motståndare", "quick.start": "Spela",
"campaign.title": "Kampanj", "campaign.start": "Starta kampanjen", "campaign.continue": "Fortsätt på nivå {n}", "campaign.endRun": "Avsluta omgången",
"campaign.endRunQ": "Avsluta den här omgången och föra in din poäng på topp 10?", "campaign.changeDiff": "Om du byter svårighetsgrad avslutas den pågående omgången. Fortsätta?",
"campaign.run": "Omgång: {diff} · {score} poäng · nivå {level}", "campaign.level": "Nivå {n}", "campaign.boss": "Boss", "campaign.megaboss": "Megaboss",
"campaign.where": "Plats: {scene}", "campaign.matchRule": "Först till {need} vunna ronder tar nivån.", "campaign.bossRule": "Bossduell: vinn {need} av {total} ronder, varje rond ett nytt spel.",
"campaign.aiLevel": "Motståndaren spelar på {diff}", "campaign.hearts": "{n} hjärtan", "campaign.hints": "{n} tips", "campaign.play": "Spela",
"chapter.1": "Kapitel 1 – God morgon", "chapter.2": "Kapitel 2 – Sol och swing", "chapter.3": "Kapitel 3 – Ut i vildmarken", "chapter.4": "Kapitel 4 – Den sista resan",
"gimmick.ink": "Bläckmästaren stänker bläck över brädet och döljer bokstäver.", "gimmick.shuffle": "Madame Anagramma blandar hela tiden om dina bokstäver och din tid.",
"gimmick.devour": "Lexivoren slukar bokstäver – dina miss och sekunder kostar mer.", "gimmick.babel": "Babel byter spel varje rond och slår till med blixtar.",
"top.name": "Namn", "top.score": "Poäng", "top.level": "Nivå", "top.date": "Datum", "top.empty": "Inga resultat än. Bli först!",
"top.enterName": "Skriv ditt namn för topp 10", "top.ranked": "Du är nummer {rank} på topp 10!", "top.rejected": "Servern godtog inte resultatet.",
"top.offline": "Kunde inte nå servern; resultatet sparades lokalt.", "top.localOnly": "Resultat endast på den här enheten.",
"settings.tab.general": "Allmänt", "settings.tab.game": "Spel", "settings.tab.look": "Utseende", "settings.tab.audio": "Ljud", "settings.tab.keys": "Tangenter", "settings.tab.data": "Data",
"settings.language": "Språk", "settings.dictionary": "Ordspråk", "settings.dictionaryHint": "Språket på orden du spelar med, oberoende av menyerna.",
"settings.sameAsMenu": "Samma som menyerna", "settings.name": "Spelarnamn", "settings.skipIntro": "Hoppa över introfilmen", "settings.bubbles": "Pratbubblor",
"settings.difficulty": "Svårighetsgrad", "settings.difficultyHint": "Motståndarna blir också lite vassare ju längre kampanjen går.",
"settings.aiSpeed": "Motståndarens betänketid", "settings.timers": "Klockor i snabbspel", "settings.timersHint": "Av: spela utan tidsgräns (kampanjen har alltid klockor).",
"settings.view": "Brädvy", "settings.theme": "Brädtema", "settings.scenario": "Bakgrund", "settings.accent": "Accentfärg", "settings.tileColor": "Brickfärg",
"settings.boardColor": "Brädfärg", "settings.default": "Standard", "settings.uiScale": "Gränssnittets storlek", "settings.quality": "Grafikkvalitet",
"settings.q.auto": "Automatisk", "settings.q.low": "Snabb", "settings.q.high": "Vacker", "settings.reducedMotion": "Minska rörelser", "settings.colorblind": "Färgblindvänliga färger",
"settings.music": "Musik", "settings.sfx": "Ljudeffekter", "settings.mute": "Stäng av allt ljud",
"settings.keysHint": "Bokstäver skrivs alltid direkt. Klicka på Ändra och tryck på en tangent för att byta tangent för en åtgärd.", "settings.rebind": "Ändra", "settings.pressKey": "Tryck på en tangent…",
"settings.resetKeys": "Återställ tangenter", "settings.dataHint": "Framsteg och inställningar sparas i den här webbläsaren.", "settings.resetProgress": "Nollställ framsteg",
"settings.resetProgressQ": "Radera dina kampanjframsteg, din statistik och din omgång?", "settings.resetSettings": "Återställ inställningar", "settings.resetSettingsQ": "Återställa alla inställningar till standard?",
"settings.replayIntro": "Spela introfilmen igen", "settings.done": "Klart.",
"action.up": "Upp", "action.down": "Ned", "action.left": "Vänster", "action.right": "Höger", "action.submit": "Lägg ord / bekräfta", "action.erase": "Radera / ta tillbaka",
"action.shuffle": "Blanda brickor", "action.exchange": "Byt brickor", "action.pass": "Passa", "action.hint": "Tips", "action.view": "Växla 2D / 3D",
"action.camera": "Återställ 3D-kameran", "action.pause": "Pausmeny", "action.mute": "Ljud på/av", "action.fullscreen": "Helskärm", "action.help": "Hjälp",
}

CH = {
"milo": ("Milo", "Tidningen är här! Jag löser varje korsord innan jag delar ut det.", "God morgon! Färska ord, direkt från tryckpressen!", "Slå vad om att jag hittar dem snabbare än du!"),
"gunilla": ("Mormor Gunilla", "Sextio år av korsord och inte en enda tom ruta.", "Kom in, kära du, kaffet är på.", "Tänk på hyfsen och stavningen, kära du."),
"bea": ("Barista-Bea", "Jag brygger espresso och anagram. Båda starka.", "En flat white och ett ordspel, kommer strax!", "Hoppas du gillar din förlust med extra skum."),
"gus": ("Trädgårdsmästare Gus", "Ord är som ogräs – jag rycker upp dem ur vad som helst.", "Akta rosorna, vännen.", "Sakta men säkert växer det längsta ordet."),
"coral": ("Coral", "Livräddare på dagen, ordhaj på... också dagen.", "Surfen är på! Redo att dyka i?", "Nu är du ute på djupt vatten!"),
"velvet": ("Velvet", "Jag sjunger blues och stavar den också.", "Välkommen till klubben, sötnos.", "Nu svänger vi, älskling – jag missar aldrig ett slag."),
"rufus": ("Skogvaktare Rufus", "Den här räven spårar ord genom vilken skog som helst.", "Tyst nu... orden är skygga här ute.", "Jag vädrar ett ord på en mils avstånd."),
"kiki": ("Kiki", "Upptäcktsresande, språkgeni och väldigt högljudd papegoja.", "SKRAAA! Hallå, hallå!", "Söt fågel, sötare ordförråd! SKRAAA!"),
"memo": ("Memo", "Kontorist. Sorterar ord i bokstavsordning. I sömnen.", "Oj! Är det lunch redan? Vi spelar.", "Enligt mitt kalkylark förlorar du."),
"kurt": ("Konduktör Kurt", "Punktlig, noggrann och missar aldrig en bokstav.", "Biljetter, tack! Och dina bästa ord.", "Det här tåget går i tid – med eller utan dina poäng."),
"duchess": ("Hertiginnan", "Kort, cocktails och förödande ordförråd.", "Älskling, så förtjusande.", "Jag spelar inte spel, kära du. Jag vinner dem."),
"pixel": ("Pixel", "Speedrunner i varenda ordspel som någonsin gjorts.", "Tjena! Spelare två har anslutit.", "GG EZ. Alltså – för mig."),
"inkmaster": ("Bläckmästaren", "Halvt bläckfisk, halvt tryckpress, helt bläck.", "VÄLKOMMEN TILL MITT TRYCKERI.", "Jag ska sudda ut varenda bokstav du kan!"),
"anagramma": ("Madame Anagramma", "Hon spår framtiden i omkastade bokstäver.", "Stjärnorna sa att du skulle komma...", "Din framtid är... OMKASTAD!"),
"lexivore": ("Lexivoren", "En drake av boksidor som äter ord till frukost.", "Mmm... färskt ordförråd.", "Jag ska sluka varenda ord du har!"),
"babel": ("Babel", "Det levande tornet med tusen tungomål.", "ALLA SPRÅK BUGAR FÖR MIG.", "Tala, dödlige – på vilket språk du vill. Du faller ändå."),
}
for k, (name, bio, hello, taunt) in CH.items():
    S[f"char.{k}.name"] = name; S[f"char.{k}.bio"] = bio; S[f"char.{k}.hello"] = hello; S[f"char.{k}.taunt"] = taunt

S.update({
"say.good.1": "Snyggt!", "say.good.2": "Oj, inte illa.", "say.good.3": "Skrytmåns!",
"say.bad.1": "Ha! Miss!", "say.bad.2": "Det är inget ord, vännen.", "say.bad.3": "Försök igen!",
"say.mine.1": "Min tur – titta här!", "say.mine.2": "Vad sägs om det här?", "say.mine.3": "Slå den!",
"say.win.1": "Den här vinner jag!", "say.win.2": "Bättre lycka nästa rond!", "say.lose.1": "Du fick mig!", "say.lose.2": "Bra spelat!",
"say.think": "Hmm, låt mig tänka…",
})

S.update({
"hud.you": "Du", "hud.round": "Rond {n}", "hud.roundOf": "Rond {n} · först till {need}", "hud.wins": "{you} – {opp}",
"hud.hint": "Tips", "hud.view": "2D / 3D", "hud.pause": "Paus", "hud.camera": "Återställ kameran",
"pause.title": "Pausat", "pause.resume": "Fortsätt", "pause.restart": "Starta om ronden", "pause.help": "Hjälp", "pause.settings": "Inställningar", "pause.quit": "Lämna matchen",
"pause.quitQ": "Lämna matchen? I kampanjen räknas det som en förlorad nivå.",
"round.won": "Du vann ronden!", "round.lost": "Ronden förlorad", "round.draw": "Oavgjort", "round.next": "Nästa rond",
"match.won": "Seger!", "match.lost": "Förlust", "match.score": "{you} : {opp}", "match.again": "Spela igen", "match.menu": "Meny", "match.continue": "Fortsätt", "match.retry": "Försök igen",
"level.won": "Nivå {n} avklarad!", "level.lost": "Nivå {n} förlorad", "level.points": "+{n} poäng", "level.gains": "Din hjälte blir starkare",
"level.xp": "Erfarenhet", "level.stamina": "Uthållighet", "level.strength": "Styrka", "level.heartsLeft": "Hjärtan kvar: {n}", "level.unlocked": "Nivå {n} upplåst!",
"level.campaignDone": "Du har erövrat Babels torn!", "level.outOfHearts": "Slut på hjärtan!",
"demo.banner": "DEMO – tryck på valfri tangent", "demo.title": "Demo",
"hint.none": "Inga tips kvar.", "hint.used": "Tips använt ({n} kvar).",
"time.up": "Tiden är ute!",
"cp.yourTurn": "Din tur", "cp.oppTurn": "{name} funderar…", "cp.play": "Lägg", "cp.recall": "Ta tillbaka", "cp.shuffle": "Blanda", "cp.exchange": "Byt", "cp.pass": "Passa",
"cp.bag": "Påse: {n}", "cp.blank": "Välj en bokstav för den blanka brickan", "cp.preview": "{score} poäng", "cp.bingo": "BINGO! +{n}", "cp.passed": "{name} passade.",
"cp.exchanged": "{name} bytte {n} brickor.", "cp.played": "{name} lade {word} för {score}.", "cp.exchangePick": "Tryck på brickorna du vill byta och bekräfta sedan.", "cp.confirm": "Bekräfta",
"cp.err.notLine": "Brickorna måste ligga i en rad eller kolumn.", "cp.err.gap": "Det finns en lucka i ditt ord.", "cp.err.notConnected": "Ditt ord måste nudda brickorna på brädet.",
"cp.err.firstCenter": "Det första ordet måste täcka stjärnan.", "cp.err.invalidWord": "Finns inte i ordlistan: {words}", "cp.err.empty": "Lägg ut några brickor först.", "cp.err.bag": "Det finns inte tillräckligt med brickor i påsen.",
"cp.end": "Spelet är slut", "cp.history": "Drag",
"wd.notWord": "Finns inte i ordlistan", "wd.short": "För få bokstäver", "wd.hard": "Använd ledtrådarna du hittat: {hint}", "wd.solved": "Löst på {n}!", "wd.answer": "Ordet var {word}",
"wd.oppSolved": "{name} löste det på {n}.", "wd.oppFailed": "{name} lyckades inte lösa det.", "wd.enter": "Enter", "wd.del": "⌫", "wd.delete": "Radera", "wd.keyboard": "Tangentbord",
"bg.found": "{word} +{n}", "bg.already": "Redan hittat", "bg.tooShort": "För kort", "bg.notWord": "Inget ord", "bg.yourWords": "Dina ord", "bg.oppWords": "{name}s ord",
"bg.missed": "Bästa orden du missade", "bg.shake": "Skaka!", "bg.prompt": "Dra över tärningarna eller skriv ett ord",
"cd.vowel": "Vokal", "cd.consonant": "Konsonant", "cd.go": "Starta klockan", "cd.yourWord": "Ditt ord", "cd.submit": "Lämna in", "cd.clear": "Rensa",
"cd.letters": "Använd bara de givna bokstäverna.", "cd.notWord": "Finns inte i ordlistan.", "cd.oppWord": "{name}: {word}", "cd.none": "Inget ord", "cd.best": "Bästa möjliga: {words}",
"cd.pickHint": "Välj {n} bokstäver: minst {v} vokaler och {c} konsonanter.", "cd.conundrumHint": "Hitta ordet på nio bokstäver!",
"hm.solve": "Lös", "hm.misses": "Miss: {n}/{max}", "hm.oppMisses": "{name} behövde {n} miss", "hm.hanged": "Hängd!", "hm.saved": "Räddad!", "hm.guessWord": "Gissa hela ordet",
"ws.find": "Hitta orden", "ws.left": "{n} kvar", "ws.oppFound": "{name} hittade {word}",
"cw.words": "Ord att placera", "cw.check": "Kontrollera", "cw.reveal": "Visa bokstav", "cw.wrong": "{n} fel bokstäver", "cw.allRight": "Alla bokstäver hittills är rätt!", "cw.solved": "Löst!",
"cw.oppProgress": "{name}: {n} %", "cw.codeKey": "Kodnyckel", "cw.across": "Vågrätt", "cw.down": "Lodrätt",
})

HELP = {
"about": ("Om Ordjakt", """**Ordjakt** är en samling klassiska ordspel i ett: ett korsordsbrädspel i stil med Scrabble, Wordfeud och Alfapet, ordgissning som i Wordle, bokstavstärningar som i Boggle, längsta-ordet-rundan från Countdown, Hänga gubbe, ordletningspussel och korsord.

Du kan spela på **engelska, svenska, tyska och italienska**. Välj en flagga uppe till höger i varje meny; ordspråket kan också ställas in separat under Inställningar, så att du kan öva italienska ord med svenska menyer.

Spela ett **snabbspel** med valfritt spel och regelverk, eller ge dig ut på **kampanjen**: fyrtio nivåer mot tolv rivaler på tolv platser, med en boss var tionde nivå och megabossen Babel på nivå 40."""),
"start": ("Kom igång", """- **Kampanj**: börja på nivå 1 och arbeta dig uppåt. Vinn en nivå för att låsa upp nästa.
- **Snabbspel**: välj spel, regelverk, svårighetsgrad, motståndare, bakgrund och 2D eller 3D.
- **Demo**: se datorn spela. Demot startar också av sig självt efter en stund på titelskärmen.
- **Topp 10**: de bästa kampanjomgångarna för varje svårighetsgrad.

Allt fungerar med mus, pekskärm eller tangentbord. Tryck **F1** för hjälp när som helst och **Esc** för pausmenyn."""),
"campaign": ("Kampanjen", """Varje nivå är en match mot en rival. De flesta matcher avgörs av **först till två vunna ronder** (ett parti ordbräde, bokstavsgryta, ordletning eller korsord är en enda rond).

Du börjar varje nivå med **hjärtan**. Varje förlorad rond kostar ett hjärta; när hjärtana är slut är nivån förlorad och du kan försöka igen. Hjärtan du har kvar ger bonuspoäng, och att vinna utan att förlora en rond ger en **felfri bonus**.

**Bossar** väntar på nivå 10, 20 och 30, och **megabossen Babel** på nivå 40. En bossmatch är en utmaning med olika spel, och varje boss har ett elakt trick: bläckstänk, omkastade bokstäver, uppslukade sekunder eller ett spel som byts.

Varje nivå du vinner gör din hjälte starkare:
- **Erfarenhet (XP)** höjer din rang.
- **Uthållighet** ger dig fler hjärtan och lite mer tid på klockan.
- **Styrka** ger dig fler tips och bonuspoäng.

Din poäng är summan av nivåerna du vinner under en omgång, multiplicerad med svårighetsgraden (Superlätt ×0,5 upp till Vansinnig ×3). Omgången slutar när du själv väljer det, byter svårighetsgrad eller klarar nivå 40; då förs den in på topp 10."""),
"crossplay": ("Ordbräde", """Spelarna turas om att lägga bokstavsbrickor på brädet och bilda ord som läses från vänster till höger eller uppifrån och ned, som i ett korsord.

- Det första ordet måste täcka **stjärnan** i mitten.
- Varje senare ord måste ansluta till brickor som redan ligger på brädet.
- Alla nya brickor läggs i en rad eller en kolumn, utan luckor.
- Varje ord som bildas, även korsande ord, måste finnas i ordlistan.
- **Bonusrutor**: DB/TB dubblar eller tredubblar bokstaven, DO/TO dubblar eller tredubblar hela ordet (FB/FO fyrdubblar på Superbrädet). De räknas bara den tur en bricka läggs på dem.
- Att använda alla brickor i ditt ställ i ett drag ger en **bingobonus**.
- Den **blanka** brickan kan vara vilken bokstav som helst och är värd 0.
- I stället för att lägga kan du **byta** brickor (om det finns tillräckligt i påsen) eller **passa**.
- Spelet slutar när påsen är tom och en spelare har lagt alla sina brickor, eller efter sex poänglösa drag i rad. Brickor som inte lagts dras av.

Dra brickor från stället till brädet, eller klicka på en bricka och sedan på en ruta. Du kan också klicka på en ruta och skriva bokstäver. Tryck **Enter** för att lägga, **Backspace** för att ta tillbaka en bricka."""),
"wordle": ("Ordgissning", """Gissa det hemliga ordet. Efter varje gissning byter brickorna färg:
- **Grön**: bokstaven finns i ordet, på den platsen.
- **Gul**: bokstaven finns i ordet, men på en annan plats.
- **Grå**: bokstaven finns inte i ordet (eller inte så många gånger).

Skriv på tangentbordet eller använd tangenterna på skärmen, **Enter** för att gissa. I en kampanjmatch löser din rival samma ord: färre gissningar vinner ronden. I **Svårt läge** måste alla ledtrådar du hittat användas i senare gissningar. **Dubbel** har två ord samtidigt."""),
"boggle": ("Bokstavsgrytan", """Hitta ord genom att koppla ihop bokstäver som nuddar varandra – i sidled, uppåt och nedåt eller diagonalt. Varje tärning får bara användas en gång per ord.

Dra över bokstäverna (eller tryck på dem en i taget och tryck **Enter**). Längre ord ger mer poäng: 3–4 bokstäver 1 poäng, 5 bokstäver 2, 6 bokstäver 3, 7 bokstäver 5, 8 eller fler 11. När tiden är ute jämförs dina ord med din rivals."""),
"countdown": ("Längsta ordet", """Välj bokstäver en i taget: **vokal** eller **konsonant**. Den klassiska rundan har nio bokstäver med minst tre vokaler och fyra konsonanter. Sedan startar klockan!

Bilda det längsta ord du kan av bokstäverna (varje bokstav en gång). Klicka på bokstäverna eller skriv dem och tryck **Enter** för att lämna in. Det längsta ordet vinner ronden; ett ord på nio bokstäver ger dubbla poäng. I **Gåtan** är de nio bokstäverna ett omkastat ord – hitta det."""),
"hangman": ("Hänga gubbe", """Gissa det dolda ordet en bokstav i taget. Varje fel bokstav lägger till en del av teckningen; när den är färdig blir du hängd. Du kan också gissa hela ordet på en gång – men en felgissning kostar en miss.

I en match gissar din rival ett ord av samma längd. Färre miss vinner."""),
"wordsearch": ("Ordletning", """Alla ord i listan är gömda i rutnätet i raka linjer. Beroende på reglerna går de vågrätt, lodrätt, diagonalt eller baklänges. Dra från ordets första till sista bokstav för att markera det.

Hitta alla ord före din rival. Din rivals fynd visas i listan allteftersom."""),
"crossword": ("Korsord", """**Ifyllnad**: orden som ska placeras är listade efter längd. Lista ut var varje ord passar och skriv in det. Börja med längder som bara förekommer en gång.

**Kodkorsord**: varje siffra står för en bokstav, och varje bokstav har sin egen siffra. Några bokstäver är givna; fyll i dem överallt och lista ut resten.

Klicka på en ruta och skriv. Tryck på samma ruta igen (eller **Space**) för att växla mellan vågrätt och lodrätt. Använd **Kontrollera** för att se felaktiga bokstäver. Bli klar före din rival för att vinna."""),
"controls": ("Kontroller", """Mus och pekskärm fungerar överallt: klicka, tryck och dra. I 3D-vyn drar du med höger musknapp eller två fingrar för att luta brädet, och nyper eller använder scrollhjulet för att zooma.

Tangenterna kan ändras under Inställningar → Tangenter:"""),
"settings": ("Inställningar", """- **Allmänt**: menyspråk, ordspråk, spelarnamn, intro och pratbubblor.
- **Spel**: svårighetsgrad, motståndarens tempo, klockor i snabbspel, 2D eller 3D.
- **Utseende**: brädteman, bakgrund, egna färger, gränssnittets storlek för mobiler och tv-apparater, grafikkvalitet, minskade rörelser och färgblindvänliga färger.
- **Ljud**: volym för musik och ljudeffekter.
- **Tangenter**: byt tangent för varje åtgärd.
- **Data**: nollställ framsteg eller inställningar."""),
"tips": ("Tips", """- Ordbräde: ord på två bokstäver och bonusrutor är dina vänner. Håll en balans mellan vokaler och konsonanter i stället.
- Ordgissning: börja med ett ord fullt av vanliga bokstäver.
- Bokstavsgrytan: leta efter ändelser och förstavelser och bygg ut korta ord till långa.
- Längsta ordet: ta inte för många ovanliga konsonanter.
- Hänga gubbe: börja med de vanligaste vokalerna.
- Ordletning: spana efter ovanliga bokstäver som Q, X, Z eller Å.
- Kodkorsord: den vanligaste siffran är oftast en vokal."""),
"arcade": ("Arkadstartaren", """Ordjakt fungerar fristående och passar också in i Arcade launcher. Inne i startaren håller du ned **Esc** för att återvända till arkaden, eller väljer **Tillbaka till arkaden** på titelskärmen. Resultaten visas i arkadens hall of fame."""),
}
for k, (title, body) in HELP.items():
    S[f"help.{k}.title"] = title; S[f"help.{k}.body"] = body
S["help.variants"] = "Regelverk"

S.update({
"prem.TW": "TO", "prem.DW": "DO", "prem.TL": "TB", "prem.DL": "DB", "prem.QW": "FO", "prem.QL": "FB",
"cp.err.gameOver": "Spelet är slut.", "cp.err.outOfBounds": "Den rutan ligger utanför brädet.", "cp.err.occupied": "Den rutan är upptagen.",
"cp.err.duplicate": "Två brickor på samma ruta.", "cp.err.badLetter": "Den bokstaven finns inte i det här språket.", "cp.err.notInRack": "Du har inte den brickan.",
"cp.err.tooShort": "Ett ord måste ha minst två bokstäver.", "cp.err.badIndex": "Välj brickor från ditt ställ.", "cp.err.bagLow": "Det finns inte tillräckligt med brickor kvar i påsen för att byta.",
})
