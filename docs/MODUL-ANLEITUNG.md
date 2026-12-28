# Anleitung: Ein Modul für HFE schreiben

Für Agenten, die ein Abenteuer schreiben oder die Welt ausbauen. Du brauchst dafür keinen Engine-Code zu lesen.

**Lies in dieser Reihenfolge:** diese Datei, dann Teil B von [WELTBAU.md](WELTBAU.md) (Grundlage der Welt), dann [WELTBIBEL.md](WELTBIBEL.md) (was seither feststeht). [FORMAT.md](FORMAT.md) ist das Nachschlagewerk beim Schreiben.

## 1. Was für ein Spiel das ist

Ein Text-Adventure zum Hören und Sprechen, für unterwegs. Der Spieler hört zu, merkt sich höchstens drei Möglichkeiten und antwortet mit einem kurzen Satz. Die Welt ist offen. Der Spieler soll nicht merken, wo ein Modul beginnt oder endet.

**Der Auftraggeber ist selbst der Spieler.** Verrate ihm nichts über Handlung, Figuren, Orte oder Lösungen. Das gilt für Chat, Rückfragen, Commit-Nachrichten und Pull Requests. Stell ihm höchstens fünf kurze Fragen zu Geschmack und Rahmen, immer nur eine auf einmal.

## 2. Zwei Arten von Arbeit

| | Weltausbau | Abenteuer |
|---|---|---|
| Ordner | `content/weitgrund/` | `content/<modul-id>/`, neu angelegt |
| Inhalt | Orte, Figuren, Händler und Dinge, die alle Abenteuer nutzen dürfen | alles, was nur für diese Geschichte da ist |
| Faustregel | „Das ist auch ohne mein Abenteuer noch da.“ | „Das gibt es nur wegen meines Abenteuers.“ |

Ein Abenteuer ändert **nie** Dateien anderer Module. Es hängt sich über `erweitert` und `aufhaenger` in die Welt ein. Fehlt ein gemeinsamer Ort, ist das Weltausbau: ein eigener, vorangehender Arbeitsschritt mit eigenem Commit. Bestehendes wird dabei ergänzt, nicht umgeschrieben.

### So läuft ein Weltausbau

Für Weltorte gelten dieselben Prüfungen und Schreibregeln wie für Abenteuer (Abschnitte 6 und 8), aber keine Stufen, Aufhänger und Enden. Die Schritte:

1. **Orte** mit `merkmale` anlegen, damit Abenteuer sich anhängen können. Mindestens eine Taverne oder ein ähnlicher Treffpunkt je Gebiet.
2. **Beim ersten Mal:** `start: {ort: …}` in `content/weitgrund/modul.yaml` eintragen. Der Startort ist ein Lagerplatz (`lager: true`). In `content/spiele.yaml` ein Spiel `weitgrund` mit dem Modul `weitgrund` anlegen, vor dem Techniktest.
3. **Figuren** mit eigener Gesprächsszene. Deren letzte Option führt hinaus und bekommt `zuletzt: true`, damit Themen aus Abenteuern davor erscheinen. Wer Neuigkeiten kennt, bekommt `geruechte: true`.
4. **Händler** brauchen `waren`, und in ihrem Gespräch eine Option mit dem Effekt `handel`.
5. **Wege zwischen den Gebieten** in beide Richtungen anlegen. Alle Gebiete bleiben erreichbar.
6. Alles in [WELTBIBEL.md](WELTBIBEL.md) eintragen.

## 3. Ablauf

### Schritt 1: Idee und Bedarf

1. Lies die Unterlagen und die vorhandenen Dateien unter `content/weitgrund/`.
2. Lege Modul-ID, Stufen und Dauer fest (Richtwerte in Abschnitt 5 und 7). Die ID besteht aus Kleinbuchstaben und Bindestrichen, ist in der Welt eindeutig und verrät nichts.
3. Skizziere das Abenteuer auf höchstens einer Seite.
4. Vergleiche die Skizze mit [FORMAT.md](FORMAT.md). **Kann die Engine alles, was du brauchst?**
    - **Ja:** weiter mit Schritt 3.
    - **Nein oder unsicher:** weiter mit Schritt 2.

### Schritt 2: Engine-Anfrage (nur bei Bedarf)

Du änderst die Engine nie selbst. Auch Notlösungen, die eine Regel der Engine nachbauen, sind nicht erlaubt.

1. Kopiere [anfragen/VORLAGE.md](anfragen/VORLAGE.md) nach `docs/anfragen/<modul-id>.md` und fülle Teil A aus. Skizze und Bedarf gehören zusammen in diese Datei.
2. Committe nur diese Datei und melde dem Auftraggeber: „Engine-Anfrage für `<modul-id>` liegt bereit.“ Mehr nicht.
3. **Halte an** und schreibe noch keine Moduldateien. Die Antwort kann die ganze Idee verändern.
4. Der Engine-Agent prüft jeden Punkt und antwortet in Teil B derselben Datei. Danach startet dich der Auftraggeber neu. Lies dann zuerst Teil B.

| Antwort | Bedeutung für dich |
|---|---|
| geht schon | Benutze den genannten Weg. |
| eingebaut | Neue Funktion ist da und steht in FORMAT.md. |
| anders lösen | Benutze den vorgeschlagenen Ersatz. Passt er nicht, schreib einen Einwand in Teil C. |
| nicht möglich | Ändere deine Idee. |

5. Steht der Status auf „beantwortet“, geht es weiter mit Schritt 3. Beim Übergeben des fertigen Moduls setzt du ihn auf „erledigt“.

### Schritt 3: Schreiben

Reihenfolge, die sich bewährt: `modul.yaml` mit Variablen und Aufträgen, dann Orte und Wege, dann Szenen, dann Gegner und Belohnungen, zuletzt Aufhänger. Prüfe nach jedem Schritt.

### Schritt 4: Prüfen

```
npm run check -- --alles       Fehler, Warnungen und Bilanz von Erfahrung, Gold und Kämpfen
npm run play -- <spiel>        selbst spielen, Eingaben wie gesprochen
npm run bot -- <spiel>         Testspieler spielt mehrfach durch und schätzt die Dauer
npm test                       alle Tests
```

`<spiel>` ist die ID aus `content/spiele.yaml`. Damit dein Modul geladen wird, muss sein Ordner dort im Spiel `weitgrund` in der Liste `module` stehen, nach allen Modulen, die es braucht. **Gibt es dieses Spiel noch nicht, fehlt der erste Weltausbau.** Er kommt vor jedem Abenteuer.

Hilfen beim Probespielen:

```
npm run play -- weitgrund --saat 7                               gleiche Würfel bei jedem Lauf
npm run play -- weitgrund --held kuestenkind,eisenwacht          Fragen am Anfang überspringen
npm run play -- weitgrund --held … --stufe 3 --ort modul:ort     direkt an einen Ort
```

Die Zeitangabe des Testspielers ist hoch, weil er umherirrt. Ein Mensch braucht grob ein Drittel davon. Verlässlicher ist die Wortzahl aus Abschnitt 7.

Fertig ist das Modul, wenn es null Fehler gibt, jede Warnung behoben oder begründet ist, der Testspieler es schafft und du es selbst einmal bis zu jedem Ende gespielt hast.

### Schritt 5: Übergeben

1. Trage dauerhafte Tatsachen in [WELTBIBEL.md](WELTBIBEL.md) ein (siehe Abschnitt 6).
2. Lass `npm run check` laufen. Es aktualisiert auch `dateien.js`, ohne die die App dein Modul nicht findet.
3. Committe mit spoilerfreier Nachricht, zum Beispiel „Modul `<modul-id>` hinzugefügt“.

## 4. Das Abenteuer in die Welt einbauen

### Der Einstieg: Aufhänger

Ein Aufhänger ist eine Szene, die an passenden Orten auftaucht. Es gibt zwei Arten:

- `art: geruecht` erscheint, wenn der Spieler eine Figur mit `geruechte: true` anspricht.
- `art: betreten` (Standard) erscheint, wenn er einen Ort betritt. `chance: 40` heißt 40 Prozent beim ersten Besuch, danach steigt sie von selbst.

Regeln:

- **Zwei bis drei Aufhänger** an verschiedenen Orten, die alle in dieselbe Geschichte führen. Sobald das Abenteuer begonnen hat, verstummen die übrigen von selbst.
- Binde sie lieber an `merkmale` (etwa jede Taverne) als an einen einzelnen Ort.
- **Ablehnen ist immer möglich.** Mit `wiederholen: true` kommt das Angebot nach einer Pause von etwa zwölf Zügen wieder.
- Ab Stufe 2 aufwärts gehört `wenn: stufe >= 2` dazu, passend zu `modul.stufen`.
- Keine Ansage wie „Ein neues Abenteuer beginnt“. Erzähle einfach weiter.
- Beim Annehmen: `beginne: <modul-id>`, dann `auftrag`, dann ein `chronik`-Satz.

### Die Welt mitbenutzen

- Verweise auf Weltinhalte mit kurzem Namen, wenn `weitgrund` unter `braucht` steht, oder voll als `weitgrund:name`.
- Neue Wege, Dinge oder Zusatztexte an Weltorten kommen über `erweitert`, mit einer Bedingung. Vorher soll die Welt unverändert wirken.
- **`laeuft(<modul-id>)`** gilt nur während des Abenteuers, **`begonnen(<modul-id>)`** auch danach noch. Szenen, die zu einem Ende führen, sicherst du mit `laeuft`, sonst lassen sie sich nach dem Ende wiederholen. Wege zu eigenen Schauplätzen dürfen mit `begonnen` offen bleiben.
- Gesprächsthemen für Weltfiguren hängst du als weitere `optionen` an deren Szene an.
- Eigene Schauplätze sind über mindestens einen Weltort erreichbar und führen dorthin zurück.

### Der Ausstieg

- **Jedes Ende** ruft `erledigt`, `beende: <modul-id>` und `chronik` auf, auch ein schlechtes.
- Danach ist die Welt wieder frei begehbar. Sperre keine Weltorte dauerhaft und töte keine Weltfiguren, die andere brauchen könnten. Willst du das doch, ist es eine Frage an den Weltausbau.
- Räume auf: Gegenstände, die nur für die Geschichte da waren, nimmst du mit `nimm` zurück.

## 5. Der Held über alle Module hinweg

Es gibt **einen** Helden für alle Abenteuer. Niemand weiß, in welcher Reihenfolge er sie erlebt.

### Was feststeht und was nicht

- Die Engine führt: Herkunft, Klasse, Stufe, Leben, Kraft, Geschick, Geist, Gold, Ausrüstung, Fähigkeiten und die Chronik.
- **Offen bleiben** Name, Geschlecht, Alter, Volk und Aussehen. Schreibe nur „du“ und umgehe Anreden wie „mein Herr“. Figuren sagen zum Beispiel „Fremdling“ oder nennen die Klasse.
- **Denke und fühle nicht für den Spieler.** „Der Gang riecht nach Rauch“ statt „Du hast furchtbare Angst“. Erfinde keine Vergangenheit, Familie oder alte Bekannte, die über die Herkunft hinausgehen.
- Der Held ist kein Auserwählter.

### Herkunft und Klasse spürbar machen

Pro Abenteuer mindestens drei Stellen, an denen Herkunft oder Klasse etwas ändert, möglichst verteilt auf verschiedene. Zwei Wege:

- **Text:** `{wenn: herkunft(kuestenkind), text: …}` oder `{wenn: klasse(eisenwacht), text: …}`
- **Probe:** `hilft: trittsicher` gibt zwei Punkte, wenn der Held diese Fähigkeit hat.

Frage für Vorteile besser die Fähigkeit ab (`gelernt(waldsinn)`) als die Herkunft, denn andere Helden können sie später lernen. Es ist immer ein Bonus, nie der einzige Weg.

### Wachstum im Rahmen halten

Gib in `modul.stufen` an, mit welcher Stufe der Held kommt und geht. Richtwert: **ein Stufenaufstieg je Stunde Spielzeit**. Ein Abenteuer von zwei Stunden für Anfänger hat also `[1, 3]`. Unter 40 Minuten bleibt die Stufe gleich, etwa `[1, 1]`, mit höchstens 10 Erfahrungspunkten.

| Was | Richtwert |
|---|---|
| Erfahrung | Von Stufe n zur nächsten braucht es 10 mal n Punkte. Von 1 auf 3 also 10 + 20 = 30. |
| davon | etwa die Hälfte aus Kämpfen, die Hälfte aus Entdeckungen, Rätseln und guten Lösungen |
| Gold | höchstens 40 je Stufe, Anfangs- und Endstufe mitgezählt: bei `[1, 3]` also 120. Der Held beginnt mit 10 |
| Waffen, Rüstung | Bonus höchstens 2 plus halbe Endstufe, abgerundet |
| Neue Fähigkeiten | ein bis zwei je Abenteuer, die auch danach nützlich sind |
| Besondere Ausrüstung | ein bis drei Stücke, für verschiedene Kampfarten |

`npm run check -- --alles` rechnet das nach. Es zählt alle Wege und Enden zusammen. Schließen sich welche aus, bekommt der Spieler weniger. Achte darauf, dass jeder Weg reicht. Kommt der Held stärker als geplant, sind die Kämpfe eben leichter. Das ist in Ordnung.

- **Nimm nichts weg**, was er mitgebracht hat: weder Fähigkeiten noch Ausrüstung. Muss er sie in der Geschichte kurz abgeben, ist das eine Engine-Anfrage.
- **Setze nichts voraus**, was er vielleicht nicht hat. Brauchst du ein Werkzeug oder eine Fähigkeit, muss man sie im selben Modul bekommen.
- **Jede Kampfart muss durchkommen.** Belohne nicht nur Schwertkämpfer.
- Ein Boss sollte mindestens einen Weg haben, ihn durch Vorbereitung deutlich leichter zu machen.

### Folgen weitergeben

Entscheidungen sollen in anderen Modulen nachklingen.

1. Lege in deinem Modul eine Variable an und gib sie unter `folgen` frei, mit einem Satz Beschreibung. Zwei bis vier je Abenteuer genügen.
2. Andere Module fragen sie mit `folge(<modul-id>:variable)` ab. Fehlt das Modul oder wurde es nicht gespielt, gilt sie als nicht eingetreten.
3. Ob ein Abenteuer abgeschlossen ist, sagt `fertig(<modul-id>)`.

Schau in WELTBIBEL.md nach, welche Folgen es schon gibt, und greife ein oder zwei auf. Sie ändern Texte und kleine Vorteile. **Nie** darf ein Abenteuer ein anderes voraussetzen.

### Chronik

Ein `chronik`-Eintrag ist ein Satz in der Vergangenheit, in Du-Form und allein verständlich: „Du hast dem Müller sein Siegel zurückgebracht.“ Setze drei bis sechs je Abenteuer, an echten Wendepunkten. Daraus entsteht „Was bisher geschah“.

## 6. Die Weltbibel pflegen

[WELTBIBEL.md](WELTBIBEL.md) ist das gemeinsame Gedächtnis. Trage ein, was andere wissen müssen: Orte und Figuren der Welt, freigegebene Folgen, Tatsachen über Geschichte und Völker, neue Fähigkeiten.

Bei Widersprüchen gilt: zuerst WELTBAU.md Teil B, dann der ältere Eintrag in der Weltbibel, dann dein Entwurf. Offene Rätsel aus WELTBAU.md löst du nicht endgültig auf. Du darfst Deutungen anbieten, die sich als Meinung einer Figur lesen.

## 7. Aufbau eines guten Abenteuers

Richtwerte für zwei Stunden:

| Teil | Umfang |
|---|---|
| Orte und Räume | 25 bis 35 |
| Szenen | 40 bis 60 |
| Text insgesamt | 9.000 bis 12.000 Wörter |
| Gegner | 6 bis 10 Arten, davon ein bis zwei große |
| Dungeons mit freier Bewegung | zwei bis drei, je 6 bis 12 Räume |

- **Offene Mitte:** Nach dem Einstieg zwei bis vier Ziele in beliebiger Reihenfolge. Was man an einem Ort findet, öffnet anderswo eine Abkürzung oder ein Geheimnis.
- **Echte Entscheidungen:** mindestens zwei Enden, die sich in den Folgen unterscheiden.
- **Abwechslung:** Kampf, Gespräch, Erkundung und Rätsel im Wechsel. Nie zwei Pflichtkämpfe direkt nacheinander.
- **Lagerplätze:** einer kurz vor jeder großen Gefahr (`lager: true`).

### Keine Sackgassen

- Jede Sperre erklärt sich (`sonst`) und deutet an, was helfen könnte.
- Eine misslungene Probe kostet Zeit, etwas Leben oder den leichteren Weg, nie das Weiterkommen.
- Wichtige Gegenstände kann man nicht verlieren, verkaufen oder verpassen.
- Nach jeder Flucht gibt es einen anderen Weg oder einen zweiten Versuch.
- Gefährliche Orte haben `gefahr` und eine `warnung`, die neugierig macht und ehrlich ist.
- Jeder Auftrag hat einen `tipp`, der sich mit dem Fortschritt ändert.

## 8. Schreiben fürs Ohr

- **Kurze Sätze**, einer nach dem anderen. Ein Absatz höchstens 70 Wörter, besser 40. Nach jedem Absatz macht die Engine eine Pause.
- Lange Erzählpassagen sind erlaubt, aus mehreren Absätzen und höchstens etwa 200 Wörtern am Stück.
- **Das Wichtige ans Ende.** Was man untersuchen oder tun kann, gehört in den letzten Absatz.
- **Nenne alles Benutzbare im Text**, mit genau dem Wort aus `name`. Der Spieler sieht es nicht.
- **Höchstens drei bis vier Dinge** je Raum, höchstens drei neue Optionen je Szene.
- **Dinge nicht wie Gegenstände nennen**, vor allem nicht wie die Startausrüstung (Schwert, Bogen, Stein). Sonst ist unklar, was der Spieler meint.
- **An Orten mit `typ: ort`** werden Dinge nicht vorgelesen, nur auf „was kann ich tun“. Was wichtig ist, legst du dort zusätzlich als Option an.
- **Optionen** sind kurze Handlungen von höchstens acht Wörtern, die verschieden klingen: „den Wächter ablenken“, nicht „Ich versuche, den Wächter irgendwie abzulenken“.
- **Rätsel** lassen sich im Kopf lösen, ohne Zettel. Höchstens drei Teile merken. Lass den Hinweis wiederholen.
- **Namen** aus vertrauten deutschen Wörtern, die am selben Ort verschieden klingen. Keine Apostrophe und keine Fantasieschreibweisen.
- Im Gespräch zuerst sagen, wer spricht. Kurze Repliken.
- Keine Sonderzeichen, Klammern, Abkürzungen oder Aufzählungen im Spieltext.
- Beim zweiten Besuch reicht ein Satz (`kurz`).
- Tonfall: WELTBAU.md, Abschnitt 9.

## 9. Checkliste

- [ ] `npm run check -- --alles`: null Fehler, Warnungen behoben oder begründet
- [ ] `npm run bot`: das Abenteuer wird geschafft
- [ ] jedes Ende selbst gespielt, jedes ruft `erledigt`, `beende` und `chronik` auf
- [ ] nach dem Ende lässt sich keine Schlussszene wiederholen
- [ ] zwei bis drei Aufhänger, alle ablehnbar
- [ ] mit allen drei Klassen schaffbar
- [ ] mindestens drei Stellen mit Herkunft oder Klasse
- [ ] nichts vorausgesetzt, nichts weggenommen, Rucksack aufgeräumt
- [ ] Folgen freigegeben und in der Weltbibel eingetragen
- [ ] keine Datei eines anderen Moduls und keine Engine-Datei geändert
