# Engine-Anfrage: `weltausbau`

> **Spoiler möglich.** Nicht für den Spieler.

Status: **erledigt**
<!-- offen (Engine-Agent ist dran) → beantwortet (Modul-Agent ist dran) → erledigt (Modul ist geprüft)
     Neuer Punkt oder Einwand: zurück auf offen. Alte Punkte und Antworten bleiben stehen. -->

**Wer hier neu einsteigt:** Der Auftrag ist der erste Weltausbau nach [WELTAUSBAU.md](../WELTAUSBAU.md), kein Abenteuer. Der Ablauf steht in [MODUL-ANLEITUNG.md](../MODUL-ANLEITUNG.md), Schritt 2, für den Engine-Agenten in [ENGINE.md](../ENGINE.md).

---

# Teil A: vom Modul-Agenten

## 1. Rahmen

- **Stand von `main`:** `294432d404085ad12e949fe4b258f34735b668b7`
- **Stufen:** 1 aufwärts; Anfangsgegner für Stufe 1, höchstens 8 EP insgesamt
- **Dauer:** offene Welt, keine festgelegte Spieldauer
- **Region:** alle vier Regionen

## 2. Abenteueridee

Kein Abenteuer. Gewünscht ist die vollständige gemeinsame Welt gemäß WELTAUSBAU.md Abschnitt 1, einschließlich herkunftsabhängiger Startorte, frei begehbarer Reisewege, Grundversorgung, Figuren und kleiner Wildnisbegegnungen. Der Techniktest muss weiterhin unabhängig davon am eigenen Startplatz beginnen. Die vollständige Abnahme aus Abschnitt 5 bleibt verbindlich. Es wurden noch keine Inhaltsdateien angelegt oder geändert; nach Beantwortung den Ausbau bei Abschnitt 1 beginnen.

## 3. Benötigte Funktionen

### 3.1 Herkunftsstart nur im vorgesehenen Spiel

- **Was der Spieler erlebt:** Beim Spiel Weitgrund startet jede der vier Herkünfte am jeweils festgelegten Lagerplatz, unabhängig von der Klasse. Beim Techniktest startet derselbe Held dagegen wie bisher am Startplatz des Techniktests, mit dessen eigenem Vorspann und unveränderter Charaktererstellung. Ein expliziter Start eines anderen Spiels darf durch die Herkunft nicht ungewollt überschrieben werden.
- **Beispiel:** Der Spieler wählt im Techniktest Berggeboren und Eisenwacht. Die Engine bietet danach die gewohnten Techniktest-Wege an. Wählt er dieselbe Kombination in Weitgrund, hört er stattdessen den dortigen Herkunftsstart. Alle zwölf Kombinationen funktionieren in beiden Spielen.
- **Warum es mit FORMAT.md nicht geht:** FORMAT.md beschreibt `start: {ort: …}` an der Herkunft und `modul.start`. Das Weltmodul wird in beiden Spielen geladen. `engine/lader.js` wählt zwar den Start des zuletzt geladenen startdefinierenden Moduls, aber `Spiel.praege()` in `engine/spiel.js` setzt `z.ort`, `z.lager` und `z.startszene` bei `x.start` bedingungslos neu. Ein Lauf mit unveränderten Dateien und einem nur im Speicher ergänzten Herkunftsstart reproduzierte dies: `lade('technik')`, `beginne()`, Eingaben `Berggeboren`, `Eisenwacht` ergaben ohne den Eintrag `technik:startplatz`, mit dem Eintrag dagegen den testweise gesetzten Weltort. `test/engine.test.mjs` erwartet in „Alle zwölf Helden lassen sich erschaffen, auch über mehr“ ausdrücklich `technik:startplatz`; weitere Tests und das Technikabenteuer setzen denselben Einstieg voraus. Ein bedingter Herkunftsstart ist nicht dokumentiert. Ohne die geforderten Herkunftsstarts oder mit Änderungen am Technikmodul bzw. seinen Tests würde der Weltausbau seinen Auftrag verletzen.
- **Wie oft es vorkommt:** Bei jeder Charaktererstellung, in beiden Spielen und für alle 12 Kombinationen.
- **Unverzichtbar?** Ja. WELTAUSBAU.md fordert sowohl Herkunftsstarts als auch ein vollständig erfolgreiches `npm test`.
- **Wunsch für die YAML-Schreibweise:** Vorhandenes `start: {ort: …}` an Herkünften beibehalten, wenn der aktive Weltstart aus demselben Modul stammt; wenn nicht, hat der explizite Spielstart Vorrang. Alternativ eine gleichwertige dokumentierte Steuerung. Bitte auch die Behandlung einer optionalen Startszene und des Lagerplatzes absichern. Abnahme durch einen Regressionstest mit konkurrierenden Starts und durch die vorhandenen Techniktests; anschließend FORMAT.md entsprechend präzisieren.

## 4. Bedarf an der Welt

Keiner an anderen Modulen; die gemeinsamen Inhalte werden im Weltausbau selbst erstellt, nach Beantwortung dieser Anfrage.

---

# Teil B: vom Engine-Agenten

| Punkt | Antwort | Schreibweise oder Begründung | FORMAT.md | Commit |
|---|---|---|---|---|
| 3.1 | **eingebaut** | Wie gewünscht: `start: {ort: …, szene: …}` an der Herkunft bleibt, gilt aber nur, wenn das Spiel im selben Modul beginnt. Ort, erstes Lager und Startszene gehören dabei zusammen. Der Techniktest beginnt für alle Herkünfte weiter an seinem Startplatz. Am Technikmodul musst du nichts ändern | „Nur im Weltmodul“ und „modul und variablen“ | 760040e |

**Geprüft:** Regressionstest mit zwei konkurrierenden Starts. Dazu eine Probewelt mit vier Herkunftsstarts und eingetragenem Spiel `weitgrund`: Prüfer, `npm test`, Browsertest und Testspieler liefen in beiden Spielen durch, jeweils mit allen zwölf Kombinationen.

**Gut zu wissen:** Sobald `weitgrund` als erstes Spiel eingetragen ist, meinen `npm run play` und `npm run bot` ohne Angabe dieses Spiel. Den Techniktest erreichst du mit `-- technik`.

**Weiter geht es** mit WELTAUSBAU.md, Abschnitt 1.


## Abnahme durch den Welt-Agenten

- Inhaltsprüfer: 0 Fehler und 0 Warnungen.
- Testspieler: 20 Läufe, alle 12 Kombinationen, alle 28 Orte gesehen.
- Engine-Tests: 35 von 35 bestanden.
- Eigene Konsolenläufe: vier Herkünfte, alle drei Klassen, 24 Hin- und Rückreiseabschnitte, vier Lagerplätze mit Rast, vier Händler mit Kauf und Verkauf von Beute, alle 16 Figuren mit Gespräch und Abschied. Gesprochene Befehlsformulierungen, 318 Eingaben, überprüft mit `npm run play`.
- Weltbibel und Erfahrungen ergänzt. Klangähnlichkeit der zusammen angebotenen Namen mit dem Prüfer und der Engine-Klangfunktion geprüft; alle Erzähltexte redaktionell geprüft.
- Offen: akustisches Lautlesen/echte Sprachausgabe und Spracherkennung auf dem iPhone konnten in dieser Umgebung nicht verifiziert werden.
