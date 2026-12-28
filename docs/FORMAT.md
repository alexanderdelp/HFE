# Format der Module

Verbindliche Referenz. Was hier nicht steht, gibt es nicht, und unbekannte Felder sind Fehler. Wie man damit gute Abenteuer schreibt, steht in [MODUL-ANLEITUNG.md](MODUL-ANLEITUNG.md).

**Beispiele:** `content/technik-abenteuer/` zeigt den vollständigen Aufbau eines Abenteuers im Kleinen und taugt als Gerüst. `content/technik/` zeigt einzelne Funktionen. Beide sind im Stil absichtlich nüchtern.

**In den Tabellen:** ● heißt Pflicht. „Text“ heißt: Zeichenkette oder Liste mit Bedingungen (siehe [Text](#text)).

## Grundregeln

- Ein Modul ist ein Ordner unter `content/` mit beliebig vielen `.yaml`-Dateien. Die Aufteilung ist frei, alle Dateien werden zusammengelegt.
- **IDs:** Kleinbuchstaben, Ziffern, Unterstrich, keine Umlaute. Nur Modul-IDs haben Bindestriche statt Unterstrichen.
- **Verweise** suchen zuerst im eigenen Modul, dann in den Modulen unter `braucht`. Eindeutig ist `modul:id`.
- **Komma-Falle:** Text mit Komma innerhalb von `{…}` und Text mit Doppelpunkt gehören in Anführungszeichen, sonst werden sie abgeschnitten. Dasselbe gilt für Bedingungen mit Doppelpunkt.
- **Nach der Veröffentlichung** bleiben IDs, Variablennamen, Optionstexte und Ereignisnamen unverändert. Daran erkennt der Spielstand, was schon geschehen ist. Musst du einen Optionstext ändern, gib der Option vorher eine `id`.

```yaml
text: |
  Erster Absatz.

  Nach einer Leerzeile folgt eine Sprechpause.
```

**Bereiche einer Datei:** `modul`, `variablen`, `orte`, `figuren`, `szenen`, `gegenstaende`, `faehigkeiten`, `gegner`, `auftraege`, `aufhaenger`, `erweitert`. Nur im Weltmodul: `herkuenfte`, `klassen`, `phrasen`.

## modul und variablen

```yaml
modul:
  id: mein-modul
  titel: Arbeitstitel
  typ: abenteuer
  braucht: [weitgrund]
  stufen: [1, 3]
  dauer: 120
  folgen:
    siegel_zurueck: Das Siegel ist wieder beim Müller.

variablen:
  siegel_zurueck: false
  hinweise: 0
```

| Feld | Art | Bedeutung |
|---|---|---|
| `id` ● | ID | gleich dem Ordnernamen |
| `titel` ● | Zeichenkette | Arbeitstitel, der Spieler hört ihn nie |
| `typ` ● | `abenteuer`, `welt` | |
| `braucht` | Liste | Module, auf die verwiesen wird |
| `stufen` ● | `[von, bis]` | nur Abenteuer. Mindeststufe beim Einstieg und Stufe am Ende, gerechnet für einen Helden, der gerade erst Stufe „von“ erreicht hat |
| `dauer` | Minuten | geplante Spielzeit |
| `folgen` | Variable: Satz | Ergebnisse, die andere Module abfragen dürfen. Ja-Nein-Werte, die mit `false` beginnen |
| `start` | `{ort, szene, vorspann}` | nur Weltmodul. Der Ort muss ein Lagerplatz sein. Haben mehrere Module einen Start, gilt der zuletzt geladene |

Jede Variable braucht einen Anfangswert: `false`, `true`, Zahl oder Text. Nur das eigene Modul darf sie setzen.

## Bedingungen

Stehen in `wenn`, `sichtbar` und `verkauf_wenn`.

```
hat(seil) und nicht tor_offen
stufe >= 2 oder gelernt(waldsinn)
(hinweise >= 2 und besucht(muehle)) oder klasse(eisenwacht)
```

`nicht` bindet am stärksten, dann Vergleiche, dann `und`, dann `oder`. Klammern sind erlaubt. Feste Werte heißen `wahr`, `falsch`, Zahl oder `"Text"`.

| Baustein | Gilt, wenn |
|---|---|
| `variable` | eigene Variable, auch mit `== != > < >= <=` |
| `stufe gold leben kraft geschick geist` | Werte des Helden, zum Vergleichen |
| `hat(gegenstand)` | im Rucksack oder angelegt |
| `gelernt(faehigkeit)` | beherrscht |
| `besucht(ort)` | war schon dort |
| `besiegt(gegner)` | mindestens einmal besiegt, egal wo |
| `auftrag(id)` / `erledigt(id)` | offen / abgeschlossen |
| `laeuft(modul)` | Abenteuer hat begonnen und ist nicht beendet |
| `begonnen(modul)` / `fertig(modul)` | hat begonnen, auch nach dem Ende / ist beendet |
| `folge(modul:variable)` | freigegebene Folge ist eingetreten **und** das Abenteuer ist beendet. Sonst immer falsch, auch wenn das Modul fehlt |
| `herkunft(id)` / `klasse(id)` | Startwahl des Helden |

## Text

Überall, wo „Text“ steht, geht auch eine Liste. Jeder Eintrag, dessen Bedingung stimmt, wird zu eigenen Absätzen.

```yaml
text:
  - Der Hof liegt still.
  - {wenn: siegel_zurueck, text: Das Mühlrad dreht sich wieder., sonst: Das Mühlrad steht.}
```

`{hinweise}` im Text setzt den Wert einer Variable ein. `sonst` ist freiwillig und darf selbst wieder eine Liste sein.

## orte

```yaml
orte:
  muehlhof:
    name: Mühlhof
    hin: zum Mühlhof
    typ: ort
    lager: true
    merkmale: [dorf]
    text: …
    kurz: …
    zusatz:
      - {wenn: laeuft(mein-modul), text: Die Kellerluke steht offen.}
    wege: […]
```

| Feld | Art | Bedeutung |
|---|---|---|
| `name` ● | Zeichenkette | |
| `text` ● | Text | beim ersten Besuch und bei „wo bin ich“ |
| `typ` ● | `ort`, `raum` | `ort`: vorgelesene Auswahl. `raum`: freie Bewegung |
| `hin` | Zeichenkette | bei `typ: ort` nötig. So steht der Ort in der Auswahl: „zum Mühlhof“ |
| `kurz` | Text | bei weiteren Besuchen, sonst kommt `text`. Mit „umsehen“ oder „beschreib mir den Ort“ hört der Spieler den langen Text jederzeit wieder |
| `zusatz` | Text-Liste | hängt immer hinten an, wenn die Bedingung stimmt |
| `synonyme` | Liste | weitere Namen |
| `region`, `merkmale` | Wort, Liste | für Aufhänger. Üblich: stadt, dorf, taverne, markt, wildnis, strasse |
| `lager` | ja/nein | Rasten möglich, hier wacht man nach einer Niederlage auf |
| `rast` | Text | beim Rasten |
| `gefahr` | Stufe | ist der Held schwächer, fragt die Engine nach, bevor er hineingeht |
| `warnung` | Text | gehört zu `gefahr` |
| `gegenstaende` | Liste | liegt hier und wird genannt. Eintrag: `laterne` oder `{gegenstand: laterne, wenn: …}` |
| `wege`, `dinge`, `optionen`, `ereignisse`, `gegner` | | siehe unten. `optionen` wie in Szenen, nur bei `typ: ort` |

**Beim Betreten** geschieht der Reihe nach: Text des Weges, `tut` des Weges, Ortstext, `zusatz`, Liegendes, Figuren (in Räumen), Ereignisse, Gegner, Aufhänger. Startet etwas davon eine Szene oder einen Kampf, entfällt der Rest bis zum nächsten Betreten.

### Wege

```yaml
wege:
  - {nach: marktplatz}
  - nach: keller
    richtung: runter
    name: durch die Luke
    sichtbar: laeuft(mein-modul)
    wenn: hat(laterne)
    sonst: Dort unten ist es stockfinster. Du brauchst Licht.
```

| Feld | Art | Bedeutung |
|---|---|---|
| `nach` ● | Ort | |
| `richtung` | norden sueden osten westen hoch runter rein raus | in Räumen `richtung` oder `name`, am besten beides |
| `name`, `synonyme` | | ersetzt den Namen in der Auswahl |
| `sichtbar` | Bedingung | vorher weiß der Spieler nichts von diesem Weg |
| `wenn` | Bedingung | Weg ist bekannt, aber gesperrt |
| `sonst` | Text | Pflicht bei `wenn`: warum es nicht weitergeht |
| `text`, `tut` | Text, Effekte | beim Gehen |

Rückwege legst du selbst an.

### Dinge

Fest an einem Ort. Zum Mitnehmen gibt es `gegenstaende`.

```yaml
dinge:
  truhe:
    name: Truhe
    synonyme: [kiste]
    text: Eine schwere Truhe mit rostigem Schloss.
    aktionen:
      - mit: brecheisen
        wenn: nicht truhe_offen
        text: Es knackt, und der Deckel ist offen.
        tut: [{gib: siegel}, {setze: {truhe_offen: true}}]
        sonst:
          - {wenn: truhe_offen, text: Die Truhe ist schon offen., sonst: Mit bloßen Händen geht das nicht.}
```

| Feld am Ding | Bedeutung |
|---|---|
| `name` ●, `synonyme`, `text` | |
| `wenn` | sonst ist das Ding nicht da |
| `versteckt` | nicht angezeigt, aber ansprechbar, wenn der Text es andeutet |
| `aktionen` | was man damit tun kann |

| Feld an der Aktion | Bedeutung |
|---|---|
| `verb` | ein Verb oder eine Liste: untersuchen nehmen oeffnen benutzen reden lesen druecken ziehen drehen schlagen singen geben trinken essen klettern angreifen gehen |
| `mit` | nötiger Gegenstand oder nötige Fähigkeit. Ohne `verb` gilt die Aktion dann für jede Handlung außer Untersuchen |
| `wenn` | Bedingung |
| `sonst` | Text, wenn das Werkzeug fehlt oder die Bedingung nicht stimmt |
| `text`, `tut` | was geschieht |
| `einmal` | danach nicht mehr möglich |
| `geheim` | wird nie vorgeschlagen, funktioniert aber |

- Bei mehreren Aktionen mit demselben Verb gilt die erste, deren Bedingung stimmt.
- Ein Ding mit nur einer Handlung reagiert auch auf ungenaue Verben. Umgangssprache erkennt die Engine selbst.
- `verb: untersuchen` ergänzt den `text`, etwa für Funde beim genauen Hinsehen.
- An Orten mit `typ: ort` hört der Spieler von Dingen nur im Ortstext und auf „was kann ich tun“.

### Ereignisse und Gegner an einem Ort

```yaml
ereignisse:
  - {name: steinschlag, text: Steine prasseln herab., tut: [{schade: 3}]}
gegner:
  - {gegner: kellerratte, wenn: laeuft(mein-modul)}
```

- **Ereignis:** geschieht beim Betreten. `einmal` ist hier Standard, `einmal: false` heißt jedes Mal. Gib jedem einen `name`.
- **Gegner:** greift beim Betreten an, bis er besiegt ist. Nach einer Flucht steht der Held am vorigen Ort, der Gegner wartet weiter.

## szenen

```yaml
szenen:
  muellerin_bittet:
    text: Die Müllerin lässt den Besen sinken.
    optionen:
      - text: Hilfe anbieten
        worte: [helfen, ja]
        nach: hilfe_zugesagt
      - text: nach dem Keller fragen
        antwort: Seit Wochen traut sich niemand hinunter.
        bleib: true
      - text: über den Zaun klettern
        probe: {wert: geschick, schwer: 9, hilft: trittsicher, gelungen: drueben, misslungen: im_matsch}
      - text: weitergehen
        zuletzt: true
```

| Feld der Szene | Bedeutung |
|---|---|
| `text` | Text |
| `tut` | Effekte direkt nach dem Text |
| `optionen` | Auswahl |
| `nach` | nächste Szene, wenn keine Option übrig ist |
| `raetsel` | Frage mit frei gesprochener Antwort, siehe unten |

| Feld der Option | Bedeutung |
|---|---|
| `text` ● | so wird sie vorgelesen, höchstens acht Wörter |
| `worte` | weitere Wörter, an denen die Engine die Wahl erkennt |
| `wenn` | sonst fehlt die Option |
| `einmal` | verschwindet nach der Wahl. Startet sie einen Kampf und der Held flieht oder verliert, kommt sie wieder |
| `zuletzt` | steht hinter allen anderen, auch hinter später angehängten |
| `antwort` | Text sofort nach der Wahl |
| `probe` | Würfelprobe, siehe unten |
| `tut` | Effekte |
| `nach` | nächste Szene |
| `bleib` | Szene bleibt offen, ihr Text wird nicht wiederholt |
| `id` | feste Kennung, nur nötig, wenn sich `text` später ändert |

**Reihenfolge nach der Wahl:** `antwort`, Würfel der `probe`, `tut`, dann `gelungen` oder `misslungen`, sonst `nach`. `tut` gilt also **unabhängig vom Ausgang** der Probe. Was vom Ausgang abhängt, gehört in die beiden Szenen.

Eine Option ohne `nach`, `bleib` und `probe` beendet die Szene, der Held ist wieder am Ort.

### Proben

Zwei Würfel plus Wert müssen `schwer` erreichen. `hilft` nennt eine Fähigkeit, die zwei Punkte dazugibt. `wert`, `schwer`, `gelungen` und `misslungen` sind Pflicht. So oft gelingt die Probe:

| schwer | Wert 1 | Wert 3 (bester Startwert) | Wert 3 mit Hilfe | Wert 5 |
|---|---|---|---|---|
| 7, leicht | 72 % | 92 % | 100 % | 100 % |
| 9, mittel | 42 % | 72 % | 92 % | 92 % |
| 11, hart | 17 % | 42 % | 72 % | 72 % |

### Rätsel mit freier Antwort

```yaml
szenen:
  testfrage:
    text: Eine drehbare Scheibe, ein Ofen und feuchter Lehm. Welches Handwerk war das?
    raetsel:
      loesung: [Töpfern, Töpferei, Keramik, Ton brennen]
      richtig: frage_geloest
      falsch: Das passt nicht zu allen drei Spuren.
      irrtuemer:
        - {worte: [Schmieden, Schmiede], text: Was will ein Schmied mit Lehm?}
      hilfen:
        - Der Lehm ist fein und ohne Steine.
        - Die Scheibe dreht sich, wenn man unten tritt.
    optionen:
      - text: alle Scherben zusammensetzen
        nach: frage_umweg
```

Die Lösung wird nie vorgelesen und steht auf keinem Knopf. Ein vollständiges Beispiel ist `testfrage` in `content/technik/dinge.yaml`.

| Feld von `raetsel` | Bedeutung |
|---|---|
| `loesung` ● | Liste aller gültigen Antworten |
| `richtig` ● | Szene nach der richtigen Antwort. Belohnung und Variablen stehen dort |
| `falsch` | Text bei jeder anderen Antwort, auch mit `wenn`. Sonst ein Standardsatz |
| `irrtuemer` | naheliegende falsche Antworten: `worte` ● und `text` oder `nach` (Szene, etwa für Folgen) |
| `hilfen` | Hinweise, jedes Mal einer mehr. Auch mit `wenn`, etwa für eine Herkunft |
| `gehen` | Text beim Weggehen. Sonst ein Standardsatz |

**Was die Engine von selbst tut:**

- Sie bietet „einen Hinweis hören“ (nur mit `hilfen`), dann deine Optionen, zuletzt „später antworten“. Vorgelesen werden immer alle.
- Falsche Antworten kosten nichts und beliebig viele sind erlaubt. Die Engine sagt dazu, was sie verstanden hat.
- „Nochmal“ wiederholt die Frage und alle schon gehörten Hinweise, ebenso das Laden des Spielstands. Gehörte Hinweise bleiben auch nach dem Weggehen gemerkt.
- „Tipp“ nennt weiterhin den Tipp des Auftrags, „Hinweis“ und „Hilfe“ den nächsten Hinweis des Rätsels. Die übrigen Befehle gehen wie immer.

**So wird eine Antwort erkannt:**

- Es reicht, wenn die Lösung in einem Satz vorkommt: „Ich denke, das ist Töpfern.“ Bei mehreren Wörtern müssen alle vorkommen, die Reihenfolge ist egal.
- Groß- und Kleinschreibung, einfache Beugung (Schmied, Schmiede, Schmieden), getrennt oder zusammen (Ton Waren, Tonwaren) und gleich gesprochene Schreibweisen (Seite, Saite) sind egal.
- **Bloß ähnliche Wörter zählen nicht:** Töpfe ist nicht Töpfer, Wand ist nicht Sand. Trag deshalb Synonyme, Mehrzahl mit Umlaut (Ofen, Öfen), Tätigkeit und Person selbst ein. Auch ein Wortteil zählt nicht, „Tonkrug“ brauchst du neben „Ton“.
- Mehrere Antworten auf einmal („Schmieden oder Töpfern“) und Verneinungen („kein Töpfern“) zählen nicht, der Spieler wird um eine kurze Antwort gebeten. Nach „sondern“ gilt, was folgt.
- Passen Lösung und Irrtum zugleich, gilt der genauere Eintrag: „rote Erde“ vor „Erde“.

**Was bei dir liegt:** Setz in der Szene `richtig` eine Variable und sperr damit den Zugang, sonst lässt sich die Frage erneut stellen (die Belohnung gibt es trotzdem nur einmal). Biete einen Ersatzweg als Option an, mit oder ohne `wenn`. Zahlen und Befehlswörter sind als Lösung ungeeignet.

Der Prüfer meldet Lösungen, die nicht erkannt werden, und Fragen, Hinweise oder Optionen, die die Lösung nennen. Der Testspieler spricht richtige und falsche Antworten aus, nutzt auch deine Optionen und zeigt am Ende, wie oft was vorkam.

## Effekte (`tut`)

Eine Liste, je Punkt genau ein Effekt. Sie wirken der Reihe nach.

| Effekt | Wirkung |
|---|---|
| `text: …` | spricht Text |
| `setze: {variable: wert}` / `plus: {variable: 1}` | Variable setzen / ändern |
| `gib: id` / `nimm: id` | Gegenstand, auch als Liste. Bessere Ausrüstung wird von selbst angelegt |
| `gold: 10` / `gold: -5` | Gold, nie unter null. Vor Ausgaben mit `gold >= 5` prüfen |
| `ep: 5` | Erfahrung, still. Der Aufstieg kommt nach der Szene von selbst |
| `heile: 5`, `heile: voll` / `schade: 3` | Leben. Schaden außerhalb von Kämpfen lässt immer 1 Leben übrig |
| `staerke: kraft` | Wert für immer plus 1. Nur nach Absprache mit dem Engine-Agenten |
| `lerne: id` | Fähigkeit |
| `auftrag: id` / `erledigt: id` | Auftrag beginnen / abschließen |
| `chronik: Satz.` | Eintrag für „Was bisher geschah“ |
| `beginne: modul` / `beende: modul` | Stand des Abenteuers. `beende` schließt auch vergessene Aufträge, ohne es anzusagen |
| `gehe: ort` | versetzt den Helden und löst dort alles aus, was beim Betreten geschieht |
| `szene: id` | startet eine Szene |
| `handel: figur` | öffnet den Handel |
| `kampf: id` oder `kampf: {gegner: id, sieg: szene, flucht: szene}` | Kampf |
| `{wenn: …, dann: […], sonst: […]}` | Verzweigung |

`gehe`, `szene`, `handel` und `kampf` gehören ans Ende der Liste.

### Was die Engine gegen Wiederholung absichert

| Belohnung | Regel |
|---|---|
| `ep`, `staerke`, `gold` (plus) | je Stelle im Modul nur beim ersten Mal |
| `gib` bei Heilmitteln und Beute | je Stelle nur beim ersten Mal |
| `gib` bei allem anderen | nur, wenn der Held es nicht schon hat |
| Erfahrung, Gold und Beute aus einem Kampf | nur beim ersten Sieg an dieser Stelle |
| `chronik` | gleicher Satz nur einmal |

Soll sich Gold oder ein Gegenstand wirklich wiederholen, etwa bei einem Würfelspiel mit Einsatz: `{gold: 6, immer: true}`.

**Nicht** abgesichert ist, was erzählt wird. Damit eine Szene nicht zweimal erzählt, dass etwas zum ersten Mal geschieht, sperrst du den Zugang mit einer Variable oder `laeuft(…)`.

## figuren

```yaml
figuren:
  muellerin:
    name: Müllerin Grete
    mit: der Müllerin
    ort: muehlhof
    hier: Die Müllerin fegt den Hof.
    gespraech: muellerin
```

| Feld | Bedeutung |
|---|---|
| `name` ●, `synonyme` | |
| `ort` ● | wo sie ist. Darf fehlen, wenn sie eine `stimme` hat: Dann spricht sie nur in Szenen und steht nirgends herum |
| `stimme` | wie sie klingt, siehe [Stimmen](#stimmen) |
| `mit` | für „mit der Müllerin reden“ |
| `wenn` | sonst ist sie nicht da |
| `hier` | Satz, der in Räumen vorgelesen wird |
| `gespraech` / `sagt` | Szene / ein einzelner Satz. Eins von beiden |
| `geruechte` | kann Aufhänger anderer Module vermitteln |
| `waren` | für den Effekt `handel`. Eintrag: `heiltrank` oder `{gegenstand: heiltrank, wenn: …}` |

### Stimmen

```yaml
figuren:
  muellerin:
    name: Müllerin Grete
    ort: muehlhof
    gespraech: muellerin
    stimme: {geschlecht: weiblich, alter: alt, klang: tief, tempo: ruhig}
  stimme_im_brunnen:            # ohne ort: ist nur in Szenen zu hören
    name: Stimme im Brunnen
    stimme: {geschlecht: neutral, alter: kind}
```

| Feld in `stimme` | Bedeutung |
|---|---|
| `geschlecht` ● | weiblich maennlich neutral |
| `alter` ● | kind jung erwachsen alt |
| `klang` | tief mittel hoch |
| `tempo` | ruhig mittel lebhaft |
| `variante` | ganze Zahl ab 1. Wählt eine andere Stimme aus derselben Gruppe, wenn zwei Figuren zu ähnlich klingen |
| `wie` | statt aller anderen Felder: spricht wie diese Figur. Für dieselbe Person unter einer zweiten ID, etwa an einem anderen Ort |

Welche Stimme es genau wird, berechnet die Engine fest aus diesen Angaben und der ID. **Dieselbe ID klingt deshalb immer gleich, in jedem Modul. Ändere sie nicht mehr.**

**Wer spricht?** Alles außerhalb von „…“ spricht der Erzähler. Wörtliche Rede in „…“ spricht die Figur, mit der man gerade redet, also in der Szene unter `gespraech` und allem, was über Optionen, Proben und `nach` daraus folgt. Überall sonst und sobald mehrere sprechen, steht die ID mit `@` direkt nach dem öffnenden Anführungszeichen. Zu hören ist sie nicht:

```yaml
text: |
  Der Wirt stellt den Krug ab. „@wirt Lass den Gast erst einmal sitzen.“
  Am Ofen lacht jemand. „@muellerin Der sitzt doch längst.“
```

Der Prüfer nennt mit `--alles` Figuren ohne `stimme` und wörtliche Rede ohne Sprecher. **Aufnahmen:** Die Stimmen werden vorab aufgenommen, siehe [ENGINE.md](ENGINE.md#aufnahmen). Für neuen oder geänderten Text gibt es zunächst keine Aufnahme, dann liest die eingebaute Stimme alles vor. Der Text muss also auch ohne verschiedene Stimmen verständlich sein. Sag beim Übergeben, dass sich Texte geändert haben.

## gegenstaende

```yaml
gegenstaende:
  flammendolch: {name: Flammendolch, text: Die Klinge ist warm., platz: nahkampf, bonus: 2, eigenschaft: feuer, preis: 20}
  heiltrank: {name: Heiltrank, text: Riecht nach Minze., heilt: 10, wirkung: Wärme breitet sich aus., preis: 5}
  silberbecher: {name: Silberbecher, text: Etwas verbeult., beute: true, preis: 6}
  brief:
    name: Brief
    text: Ein gesiegelter Brief.
    benutzen: {wenn: nicht brief_offen, text: Du brichst das Siegel., tut: [{setze: {brief_offen: true}}], sonst: Er ist schon offen.}
```

| Feld | Bedeutung |
|---|---|
| `name` ●, `text`, `synonyme` | |
| `platz` | nahkampf fernkampf fokus ruestung schmuck. `fokus` ist die Ausrüstung für Magie |
| `bonus` | bei Waffen und Fokus mehr Schaden, bei Rüstung weniger Treffer-Schaden |
| `eigenschaft` | eine [Eigenschaft](#eigenschaften) der Waffe |
| `schutz_gegen` | Liste von Eigenschaften, gegen die das Stück schützt |
| `passiv` | dauernde Wirkung, solange angelegt, siehe Fähigkeiten |
| `heilt`, `wirkung` | Heilmittel: Leben und Satz dazu. Wird verbraucht |
| `beute` | nur zum Verkaufen. Der Händler nimmt alles davon auf einmal, also **nie** bei wichtigen Dingen |
| `preis` | Kaufpreis, bei Beute Verkaufspreis |
| `verkauf_wenn` | Bedingung, ab wann Händler es anbieten |
| `benutzen` | `{wenn, text, tut, sonst}`, wenn man es ohne Ziel benutzt |
| `beim_nehmen` | Effekte beim Aufheben vom Boden |

Bessere Ausrüstung legt der Held von selbst an. Mit „benutze Flammendolch“ wählt der Spieler selbst. Nichts außer Heilmitteln und Beute kann verloren gehen, solange kein `nimm` es wegnimmt.

## faehigkeiten

```yaml
faehigkeiten:
  eisgriff:
    name: Eisgriff
    text: Kälte lähmt deinen Gegner für einen Augenblick.
    kurz: lähmt einen Gegner
    kampf: {art: magie, schaden: 2, betaeubt: true, eigenschaft: eis, text: Reif kriecht über den Boden.}
  schildarbeit: {name: Schildarbeit, text: Du wehrst öfter ab., passiv: {abwehr: 15}}
  steinsprache: {name: Steinsprache, text: "Du hörst, was Steine sich merken.", ohne_wirkung: Der Stein schweigt.}
```

| Feld | Bedeutung |
|---|---|
| `name` ●, `text` ●, `synonyme` | |
| `kampf` | aktive Fähigkeit, einmal pro Kampf: `art` (nahkampf fernkampf magie), `schaden` zusätzlich zum normalen Angriff, `heilt`, `betaeubt` (Gegner setzt aus), `eigenschaft`, `text` |
| `passiv` | wirkt immer: `schaden: {nahkampf: 1}`, `werte: {geschick: 1}`, `abwehr` und `ausweichen` in Prozent, `erstschuss`, `schutz`, `leben` |
| `ohne_wirkung` | Satz, wenn man sie einsetzt und nichts passt |
| `ab_stufe` | wird ab dieser Stufe beim Aufstieg angeboten. Aus Abenteuern nur, wenn das Abenteuer begonnen hat. Ohne dieses Feld gibt es sie nur durch `lerne` |
| `kurz` | Beschreibung für diese Auswahl |
| `wenn` | weitere Bedingung für das Angebot |

Fähigkeiten für Rätsel verbindest du über `mit: steinsprache` in einer Aktion oder `hilft: steinsprache` in einer Probe.

## gegner

```yaml
gegner:
  kellerratte:
    name: Riesenratte
    artikel: die
    stufe: 1
    rang: anfang
    leben: 12
    staerke: 1
    schwaeche: [feuer]
    besonders:
      - {mit: laterne, schaden: 10, text: Das Licht blendet sie., betaeubt: true}
    text: Etwas Großes huscht aus dem Schatten.
    hinweis: Sie scheut das Licht.
    ep: 4
```

| Feld | Bedeutung |
|---|---|
| `name` ●, `artikel` ● | Name ohne Artikel und Beiwort, dazu der die das plural |
| `text` ● | Auftritt |
| `stufe` ●, `rang` | für welche Heldenstufe. Rang: anfang, normal (Standard), gross |
| `leben` ●, `staerke` ● | er trifft mit 1 bis 4 plus Stärke, minus Rüstung des Helden, mindestens 1 |
| `schutz` | senkt Schaden aus Nah- und Fernkampf, nicht aus Magie |
| `fliegend` | halbiert Nahkampf |
| `schwaeche`, `resistenz` | Liste von Eigenschaften oder Kampfarten. Schwäche: 1,5-facher Schaden, bei Magie doppelt. Resistenz: halber |
| `angriffsart` | Eigenschaft seiner Treffer, für `schutz_gegen` |
| `besonders` | Gegenstand oder Fähigkeit mit eigener Wirkung, einmal pro Kampf: `mit`, `schaden`, `betaeubt`, `text` |
| `hinweis` | Text zu Beginn, etwa auf die Schwäche |
| `angriff`, `runden` | Sätze für seine Treffer / am Ende der ersten, zweiten … Runde |
| `sieg`, `flucht` | Sätze zum Ausgang |
| `ep`, `gold`, `beute` | Belohnung |

### So läuft ein Kampf

- Der Held macht 1 bis 6 plus Wert plus Bonus der Waffe an Schaden. Danach schlägt der Gegner zurück. Der erste Schuss im Fernkampf bleibt ohne Gegenschlag.
- Klar unterlegene Gegner fallen in einem Zug. Nach jedem Sieg kommt ein Viertel des Lebens zurück.
- Flucht gelingt immer. **Eine Niederlage ist eine Spielregel, kein Tod in der Geschichte:** Der Held verliert das Bewusstsein und erwacht am letzten Lager, mit allem, was er hatte. Lass Figuren das nie als Wiedererweckung deuten.

Startwerte zum Anpassen. Der Prüfer spielt jeden Kampf mit allen drei Kampfarten durch:

| Stufe | anfang | normal | gross |
|---|---|---|---|
| 1 | Leben 12, Stärke 1 | Leben 16, Stärke 2 | Leben 30, Stärke 4 |
| 2 | | Leben 20, Stärke 3 | Leben 40, Stärke 5 |
| 3 | | Leben 26, Stärke 4 | Leben 46, Stärke 6, Schutz 1 |
| 4 | | Leben 32, Stärke 5 | Leben 56, Stärke 7, Schutz 1 |

### Eigenschaften

Eigenschaften sind frei wählbare Wörter, die nur wirken, wenn beide Seiten dasselbe benutzen. Damit das über Module hinweg klappt, gibt es eine gemeinsame Liste: **feuer, eis, blitz, gift, licht, schatten, silber**. Weitere trägst du in die [Weltbibel](WELTBIBEL.md) ein.

## auftraege

```yaml
auftraege:
  siegel:
    name: Das verlorene Siegel
    text: [{wenn: hat(siegel), text: Bring das Siegel zurück., sonst: Suche das Siegel im Keller der Mühle.}]
    tipp: [{wenn: hat(laterne), text: Licht hilft im Keller auch gegen seine Bewohner., sonst: Auf dem Mühlhof liegt etwas Nützliches.}]
```

`name` ●, `text` ● (Antwort auf „Auftrag“) und `tipp` (Antwort auf „Tipp“). Sind mehrere Aufträge offen, steht der vorn, dessen Abenteuer zuletzt weiterging.

## aufhaenger

```yaml
aufhaenger:
  geruecht_muehle: {art: geruecht, merkmale: [taverne], wiederholen: true, szene: muellerin_bittet}
```

| Feld | Bedeutung |
|---|---|
| `szene` ● | das Angebot |
| `art` | `geruecht`: beim Ansprechen einer Figur mit `geruechte: true`. `betreten` (Standard): beim Betreten eines Ortes |
| `merkmale`, `orte` | wo. Mindestens eins von beiden |
| `wenn` | Bedingung, etwa `stufe >= 2` |
| `chance` | nur bei `betreten`: Prozent beim ersten Besuch, steigt mit jedem weiteren |
| `wiederholen` | nach dem Ablehnen kommt das Angebot wieder, frühestens nach zwölf Zügen |

Zwischen zwei Angeboten, auch aus verschiedenen Abenteuern, liegen mindestens sechs Züge. Geht der Spieler bei einem Angebot einfach weiter, gilt das als Ablehnen.

## erweitert

Hängt etwas an Inhalte anderer Module an. Überschreiben ist nicht möglich.

```yaml
erweitert:
  orte:
    weitgrund:marktplatz:
      zusatz:
        - {wenn: laeuft(mein-modul), text: Vor dem Brunnen drängen sich Leute.}
      wege:
        - {nach: brunnenschacht, richtung: runter, sichtbar: laeuft(mein-modul)}
  szenen:
    weitgrund:wirtin:
      optionen:
        - {text: nach dem Siegel fragen, wenn: laeuft(mein-modul), nach: wirtin_siegel}
```

| Was | Womit es bis zum Beginn verborgen bleibt |
|---|---|
| `orte`: `zusatz`, `optionen`, `dinge`, `ereignisse`, `gegner` | `wenn` |
| `orte`: `wege` | `sichtbar` |
| `orte`: `gegenstaende` | `{gegenstand: …, wenn: …}` |
| `orte`: `merkmale`, `bereiche` | geht nicht, nur im Weltausbau benutzen |
| `szenen`: `optionen` | `wenn` |
| `figuren`: `waren` | `{gegenstand: …, wenn: …}` |

Kurze Namen in deiner Erweiterung meinen dein Modul. IDs von Dingen, Ereignissen und Optionen verschiedener Module kommen sich nicht in die Quere, wohl aber **gleich klingende Namen und gleiche Richtungen am selben Ort**. Der Prüfer meldet sie, wenn beide Module geladen sind.

## Bilder (noch ohne Verwendung)

`bild: datei.png` im Modulordner, möglich an Ort, Ding, Gegenstand, Figur, Szene und Gegner. An Orten dazu `bereiche: [{form: [x, y, breite, hoehe], ziel: truhe, verb: oeffnen, wenn: …}]` in Prozent. `ziel` ist ein Ding, Weg, Gegenstand oder eine Figur. Der Text muss immer allein genügen.

## Nur im Weltmodul

- `herkuenfte` und `klassen`: Felder `name`, `synonyme`, `text`, `wenn`, `werte`, `gold`, `gegenstaende`, `faehigkeiten`, `tut` und `start`, Beispiele in `content/weitgrund/helden.yaml`. `start: {ort: …, szene: …}` gibt einer Herkunft einen eigenen Startort, der zugleich ihr erstes Lager ist. Er ersetzt Ort und Szene aus `modul.start`, der Vorspann bleibt. **Er gilt nur, wenn das Spiel im selben Modul beginnt.** Legt ein später geladenes Modul einen eigenen `start` fest, wie im Techniktest, starten alle Herkünfte dort.
- `phrasen`: ersetzt Standardsätze der Engine, siehe `engine/phrasen.js`.
- Der Held beginnt auf Stufe 1 mit 24 Leben und 10 Gold. Sein bester Wert ist 3, die anderen sind 1.
