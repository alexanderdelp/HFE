# Format der Module

Nachschlagewerk. Wie man damit gute Abenteuer schreibt, steht in [MODUL-ANLEITUNG.md](MODUL-ANLEITUNG.md). Lauffähige Beispiele für fast alles: `content/technik/` und `content/technik-abenteuer/`.

## Grundregeln

- Ein Modul ist ein Ordner unter `content/` mit beliebig vielen `.yaml`-Dateien. Die Aufteilung ist frei, alle Dateien werden zusammengelegt.
- **IDs:** Kleinbuchstaben, Ziffern, Unterstrich. Keine Umlaute. Nur Modul-IDs haben Bindestriche statt Unterstrichen. Verweise suchen zuerst im eigenen Modul, dann in den Modulen unter `braucht`. Eindeutig ist `modul:id`.
- **Unbekannte Felder sind Fehler.** Es gibt nur, was hier steht.
- **YAML-Fallen:** Text mit Komma innerhalb von `{…}` oder mit Doppelpunkt immer in Anführungszeichen setzen, sonst wird er am Komma abgeschnitten. Für längeren Text `|` benutzen.

```yaml
text: |
  Erster Absatz.

  Nach einer Leerzeile folgt eine Sprechpause.
```

## Bereiche einer Datei

`modul`, `variablen`, `orte`, `figuren`, `szenen`, `gegenstaende`, `faehigkeiten`, `gegner`, `auftraege`, `aufhaenger`, `erweitert`. Nur im Weltmodul: `herkuenfte`, `klassen`, `phrasen`.

## modul

```yaml
modul:
  id: mein-modul            # gleich dem Ordnernamen
  titel: Arbeitstitel       # wird dem Spieler nicht gezeigt
  typ: abenteuer            # oder welt
  braucht: [weitgrund]
  stufen: [1, 3]            # Pflicht bei Abenteuern: Stufe des Helden am Anfang und am Ende
  dauer: 120                # geplante Minuten
  folgen:                   # Variablen, die andere Module abfragen dürfen
    siegel_zurueck: Das Siegel ist wieder beim Müller.

variablen:                  # jede Variable mit Anfangswert: false, true, Zahl oder Text
  siegel_zurueck: false
  hinweise: 0
```

Ein Weltmodul hat zusätzlich `start: {ort: …, szene: …, vorspann: …}`. Der Startort muss ein Lagerplatz sein.

## Bedingungen

Steht überall, wo `wenn` oder `sichtbar` vorkommt.

```
hat(seil) und nicht tor_offen
stufe >= 2 oder gelernt(waldsinn)
(hinweise >= 2 und besucht(muehle)) oder klasse(eisenwacht)
```

| Baustein | Bedeutung |
|---|---|
| `variable` | eigene Variable, auch mit `== != > < >= <=` |
| `stufe gold leben kraft geschick geist` | Werte des Helden |
| `hat(gegenstand)` | im Rucksack |
| `gelernt(faehigkeit)` | beherrscht |
| `besucht(ort)` | war schon dort |
| `besiegt(gegner)` | mindestens einmal besiegt |
| `auftrag(id)` / `erledigt(id)` | offen / abgeschlossen |
| `laeuft(modul)` | Abenteuer hat begonnen und ist nicht beendet |
| `begonnen(modul)` / `fertig(modul)` | hat begonnen, gilt auch nach dem Ende / ist beendet |
| `folge(modul:variable)` | freigegebene Folge eines anderen Moduls |
| `herkunft(id)` / `klasse(id)` | Startwahl des Helden |

Eine Bedingung mit Klammern in einer `{…}`-Zeile braucht keine Anführungszeichen, eine mit Komma oder Doppelpunkt schon.

## Text

Überall, wo Text steht, geht auch eine Liste. Jeder Eintrag, dessen Bedingung zutrifft, wird zu eigenen Absätzen.

```yaml
text:
  - Der Hof liegt still.
  - {wenn: siegel_zurueck, text: Das Mühlrad dreht sich wieder., sonst: Das Mühlrad steht.}
```

`{hinweise}` im Text setzt den Wert einer Variable ein.

## orte

```yaml
orte:
  muehlhof:
    name: Mühlhof
    hin: zum Mühlhof          # so steht der Ort in der Auswahl
    synonyme: [mühle, hof]
    typ: ort                  # ort = nummerierte Auswahl, raum = freie Bewegung
    region: kornsaum          # frei
    merkmale: [dorf]          # für Aufhänger. Üblich: stadt, dorf, taverne, markt, wildnis, strasse
    lager: true               # Rasten möglich, hier wacht man nach einer Niederlage auf
    rast: Du schläfst im Heu. # optionaler Text beim Rasten
    gefahr: 2                 # empfohlene Stufe. Ist der Held schwächer, fragt die Engine nach
    warnung: Aus dem Keller dringt ein tiefes Knurren.
    text: …                   # beim ersten Besuch und bei „wo bin ich“
    kurz: …                   # bei weiteren Besuchen
    zusatz:                   # hängt immer hinten an, wenn die Bedingung stimmt
      - {wenn: auftrag(siegel), text: Die Kellerluke steht offen.}
    gegenstaende: [laterne]   # liegt hier und wird automatisch genannt
    wege: […]
    dinge: {…}
    optionen: […]             # nur bei typ: ort, gleiche Form wie in Szenen
    ereignisse: […]
    gegner: […]
```

### Wege

```yaml
wege:
  - {nach: marktplatz}
  - nach: keller
    richtung: runter          # norden sueden osten westen hoch runter rein raus
    name: durch die Luke      # ersetzt den Namen in der Auswahl
    synonyme: [luke]
    sichtbar: auftrag(siegel) # vorher weiß der Spieler nichts von diesem Weg
    wenn: hat(laterne)        # sichtbar, aber gesperrt …
    sonst: Dort unten ist es stockfinster. Du brauchst Licht.   # … dann Pflicht
    text: Du steigst die Leiter hinab.
    tut: […]
```

In Räumen hat jeder Weg `richtung` oder `name`, am besten beides: Mit `richtung: rein` versteht die Engine auch „rein“. Rückwege musst du selbst anlegen.

### Dinge

Fest an einem Ort. Zum Mitnehmen gibt es `gegenstaende`.

```yaml
dinge:
  truhe:
    name: Truhe
    synonyme: [kiste]
    text: Eine schwere Truhe mit rostigem Schloss.
    wenn: nicht truhe_weg     # sonst ist sie nicht da
    versteckt: true           # nicht angezeigt, aber ansprechbar, wenn der Text sie andeutet
    aktionen:
      - verb: [oeffnen, schlagen]
        wenn: kraft >= 3
        text: Der Deckel springt auf.
        tut: [{gib: siegel}, {setze: {truhe_weg: true}}]
        sonst: Der Deckel bewegt sich nicht.
        einmal: true          # danach nicht mehr möglich
        geheim: true          # wird nicht vorgeschlagen, der Spieler muss selbst darauf kommen
      - mit: brecheisen       # Gegenstand oder Fähigkeit. Ohne verb gilt es für jede Handlung
        wenn: nicht truhe_offen
        text: Es knackt, und der Deckel ist offen.
        tut: [{setze: {truhe_offen: true}}]
        sonst:                # kommt, wenn das Werkzeug fehlt oder die Bedingung nicht stimmt
          - {wenn: truhe_offen, text: Die Truhe ist schon offen., sonst: Mit bloßen Händen geht das nicht.}
```

- **Verben:** untersuchen nehmen oeffnen benutzen reden lesen druecken ziehen drehen schlagen singen geben trinken essen klettern angreifen gehen. Umgangssprache erkennt die Engine selbst.
- Ein Ding mit nur einer Handlung reagiert auch auf ungenaue Verben.
- Mehrere Aktionen mit demselben Verb: Es gilt die erste, deren Bedingung stimmt.
- `verb: untersuchen` ergänzt `text`, etwa für Funde beim genauen Hinsehen.

### Ereignisse und Gegner an einem Ort

```yaml
ereignisse:                   # beim Betreten, der Reihe nach
  - name: steinschlag         # eindeutiger Name, damit Spielstände Änderungen überstehen
    wenn: nicht hat(helm)
    einmal: true              # Standard. false = jedes Mal
    text: Steine prasseln herab.
    tut: [{schade: 3}]
gegner:
  - {gegner: kellerratte, wenn: auftrag(siegel)}   # greift beim Betreten an, bis er besiegt ist
```

### Bilder (für später)

`bild: datei.png` im Modulordner und `bereiche: [{form: [x, y, breite, hoehe], ziel: truhe, verb: oeffnen}]` in Prozent. `ziel` ist ein Ding, Weg, Gegenstand oder eine Figur. Bilder sind immer freiwillig, der Text muss allein genügen.

## szenen

```yaml
szenen:
  muellerin_bittet:
    text: …
    tut: […]                  # direkt nach dem Text
    optionen:
      - text: Hilfe anbieten
        worte: [helfen, ja]   # weitere Wörter, an denen die Engine die Wahl erkennt
        wenn: …
        einmal: true
        antwort: Sie atmet auf.
        tut: […]
        nach: naechste_szene
      - text: nach dem Keller fragen
        antwort: Seit Wochen traut sich niemand hinunter.
        bleib: true           # Szene bleibt offen, Text wird nicht wiederholt
        # zuletzt: true       # steht immer hinter allen anderen, auch hinter später angehängten
      - text: über den Zaun klettern
        probe: {wert: geschick, schwer: 8, hilft: trittsicher, gelungen: drueben, misslungen: im_matsch}
      - text: weitergehen
    nach: andere_szene        # wenn keine Optionen übrig sind
```

- Eine Option ohne `nach`, `bleib` und `probe` beendet die Szene. Der Spieler ist dann wieder am Ort.
- **Probe:** zwei Würfel plus Wert, plus 2 mit der Fähigkeit unter `hilft`. Schwer 7 ist leicht, 9 mittel, 11 hart. Ein Anfänger hat 3 in seinem besten Wert, sonst 1.

## Effekte (`tut`)

Eine Liste, je Punkt genau ein Effekt.

| Effekt | Wirkung |
|---|---|
| `text: …` | spricht Text |
| `setze: {variable: wert}` / `plus: {variable: 1}` | Variable setzen / ändern |
| `gib: id` / `nimm: id` | Gegenstand, auch als Liste. Bessere Ausrüstung wird von selbst angelegt |
| `gold: 10` / `gold: -5` | Gold |
| `ep: 5` | Erfahrung, still. Der Aufstieg kommt nach der Szene von selbst |
| `heile: 5`, `heile: voll` / `schade: 3` | Leben. Schaden außerhalb von Kämpfen lässt immer 1 Leben übrig |
| `staerke: kraft` | Wert dauerhaft plus 1. Sehr sparsam |
| `lerne: id` | Fähigkeit |
| `auftrag: id` / `erledigt: id` | Auftrag beginnen / abschließen |
| `chronik: Satz.` | Eintrag für „Was bisher geschah“ |
| `beginne: modul` / `beende: modul` | Stand des Abenteuers |
| `gehe: ort` | versetzt den Helden, beendet die Szene |
| `szene: id` | startet eine Szene |
| `handel: figur` | öffnet den Handel |
| `kampf: id` oder `kampf: {gegner: id, sieg: szene, flucht: szene}` | Kampf |
| `{wenn: …, dann: […], sonst: […]}` | Verzweigung |

`gehe`, `szene`, `handel` und `kampf` gehören ans Ende der Liste.

## figuren

```yaml
figuren:
  muellerin:
    name: Müllerin Grete
    mit: der Müllerin         # „mit der Müllerin reden“
    synonyme: [müllerin, grete]
    ort: muehlhof
    wenn: …                   # sonst ist sie nicht da
    hier: Die Müllerin fegt den Hof.   # in Räumen vorgelesen
    gespraech: muellerin      # Szene. Alternativ nur sagt: Ein Satz.
    geruechte: true           # kann Aufhänger anderer Module vermitteln
    waren: [heiltrank]        # für den Effekt handel
```

Weltfiguren bekommen eine Gesprächsszene mit einer Option zum Gehen (`zuletzt: true`), damit Abenteuer weitere Themen anhängen können.

## gegenstaende

```yaml
gegenstaende:
  flammendolch:
    name: Flammendolch
    text: Die Klinge ist warm.
    platz: nahkampf           # nahkampf fernkampf fokus ruestung schmuck
    bonus: 2
    eigenschaft: feuer        # frei, wirkt gegen Gegner mit dieser schwaeche
    schutz_gegen: [gift]      # mindert angriffsart von Gegnern
    passiv: {…}               # siehe Fähigkeiten
    preis: 20
  heiltrank: {name: Heiltrank, text: Riecht nach Minze., heilt: 10, wirkung: Wärme breitet sich aus., preis: 5}
  silberbecher: {name: Silberbecher, text: Etwas verbeult., beute: true, preis: 6}   # nur zum Verkaufen
  brief:
    name: Brief
    text: Ein gesiegelter Brief.
    benutzen: {wenn: …, text: Du brichst das Siegel., tut: […], sonst: …}
    beim_nehmen: [{setze: {brief_gefunden: true}}]
```

`platz: fokus` ist die Ausrüstung für Magie.

## faehigkeiten

```yaml
faehigkeiten:
  eisgriff:                   # aktiv, einmal pro Kampf
    name: Eisgriff
    text: Kälte lähmt deinen Gegner für einen Augenblick.
    kurz: lähmt einen Gegner  # für die Auswahl beim Stufenaufstieg
    kampf: {art: magie, schaden: 2, heilt: 0, betaeubt: true, eigenschaft: eis, text: Reif kriecht über den Boden.}
    ab_stufe: 3               # wird ab dieser Stufe beim Aufstieg angeboten. Ohne: nur durch lerne
    wenn: …                   # zusätzliche Bedingung für das Angebot
  schildarbeit:               # passiv, wirkt von selbst
    name: Schildarbeit
    text: Du wehrst öfter ab.
    passiv: {abwehr: 15}
  steinsprache:               # außerhalb des Kampfs, zusammen mit aktionen: mit: steinsprache
    name: Steinsprache
    text: Du hörst, was Steine sich merken.
    ohne_wirkung: Der Stein schweigt.
```

`passiv` kennt: `schaden: {nahkampf: 1}` (je Kampfart), `werte: {geschick: 1}`, `abwehr`, `ausweichen` (in Prozent), `erstschuss` (Schaden des ersten Schusses), `schutz`, `leben`.

## gegner

```yaml
gegner:
  kellerratte:
    name: Riesenratte         # ohne Artikel und Beiwort, die Engine beugt den Satz
    artikel: die              # der die das plural
    stufe: 1                  # für welche Heldenstufe gedacht
    rang: anfang              # anfang normal gross
    leben: 12
    staerke: 1
    schutz: 0                 # Rüstung, gegen Magie wirkungslos
    fliegend: true            # halbiert Nahkampf
    schwaeche: [feuer, fernkampf]   # Eigenschaften oder Kampfarten
    resistenz: [gift]
    angriffsart: gift
    besonders:                # Vorbereitung, die sich lohnt
      - {mit: laterne, schaden: 10, text: Das Licht blendet sie., betaeubt: true}
    text: Etwas Großes huscht aus dem Schatten.
    hinweis: Sie scheut das Licht.
    angriff: [Sie beißt zu.]  # Sätze für ihre Treffer
    runden: [Sie faucht.]     # Satz am Ende der ersten, zweiten … Runde
    sieg: Die Ratte flieht in ein Loch.
    flucht: Du schlägst die Luke hinter dir zu.
    ep: 5
    gold: 0
    beute: [silberbecher]
```

Startwerte zum Anpassen. Der Prüfer spielt jeden Kampf mit allen drei Kampfarten durch und sagt, ob es passt:

| Stufe | anfang | normal | gross |
|---|---|---|---|
| 1 | Leben 12, Stärke 1 | Leben 16, Stärke 2 | Leben 30, Stärke 4 |
| 2 | | Leben 20, Stärke 3 | Leben 40, Stärke 5 |
| 3 | | Leben 26, Stärke 4 | Leben 46, Stärke 6, Schutz 1 |
| 4 | | Leben 32, Stärke 5 | Leben 56, Stärke 7, Schutz 1 |

## auftraege

```yaml
auftraege:
  siegel:
    name: Das verlorene Siegel
    text: [{wenn: hat(siegel), text: Bring das Siegel zurück., sonst: Suche das Siegel im Keller.}]
    tipp: [{wenn: hat(laterne), text: Licht hilft im Keller auch gegen seine Bewohner., sonst: Auf dem Mühlhof liegt etwas Nützliches.}]
```

## aufhaenger

```yaml
aufhaenger:
  geruecht_muehle:
    art: geruecht             # oder betreten (Standard)
    merkmale: [taverne]       # und/oder orte: [weitgrund:…]
    wenn: stufe >= 1
    chance: 40                # nur bei betreten, in Prozent, steigt mit jedem Besuch
    wiederholen: true         # nach dem Ablehnen später noch einmal
    szene: geruecht_muehle
```

## erweitert

Hängt etwas an Inhalte anderer Module an. Überschreiben ist nicht möglich.

```yaml
erweitert:
  orte:
    weitgrund:marktplatz:
      zusatz: […]
      wege: […]
      dinge: {…}
      # auch: optionen gegenstaende gegner ereignisse merkmale bereiche
  szenen:
    weitgrund:wirtin:
      optionen: […]
  figuren:
    weitgrund:haendler:
      waren: […]
```

## Nur im Weltmodul

- `herkuenfte` und `klassen`: siehe `content/weitgrund/helden.yaml`. Eine Herkunft kann mit `start: {ort: …, szene: …}` einen eigenen Startort haben.
- `phrasen`: ersetzt Standardsätze der Engine, siehe `engine/phrasen.js`.
