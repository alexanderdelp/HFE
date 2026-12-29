# Engine: für die Weiterentwicklung

Für den Engine-Agenten. Wer Module schreibt, braucht diese Datei nicht.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `engine/lader.js` | legt Module zu einer Welt zusammen, löst Verweise auf, wendet `erweitert` an |
| `app/protokoll.js` | Protokoll für die Fehlersuche bei Ton und Mikrofon. Der Spieler kopiert es im Menü und schickt es in den Chat |
| `engine/raetsel.js` | Strenge Erkennung frei gesprochener Rätselantworten |
| `engine/spiel.js` | Kern: Zustand, Aktionen, Szenen, Effekte, Verstehen der Eingabe |
| `engine/kampf.js` | Kampfregeln ohne Text. Austauschbar, der Prüfer benutzt dieselben Funktionen |
| `engine/wortschatz.js` | Deutsch: Wortstämme, Klangähnlichkeit, Verben, Zahlen, Richtungen |
| `engine/ausdruck.js` | Bedingungen |
| `engine/phrasen.js` | alle Sätze der Engine |
| `engine/pruefer.js` | prüft Module |
| `app/` | Darstellung: Bildschirm, Vorlesen, Mikrofon |
| `tools/` | Prüfer, Testspieler, Konsole, Dateiliste, Server |

Der Kern kennt weder Bildschirm noch Sprache. Kein Build-Schritt, keine Abhängigkeiten außer `vendor/js-yaml.mjs`.

## Schnittstelle

```js
const spiel = new Spiel(welt, zustand);   // zustand ist reines JSON und damit der Spielstand
spiel.beginne();                          // oder setzeFort() nach dem Laden
spiel.eingabe(['zum Brunnen', …]);        // Text oder Hör-Alternativen
spiel.tue(aktion);                        // Aktion aus ansicht(), für Knöpfe und Bildbereiche
spiel.ansicht();                          // Ort, Bild mit Bereichen, Optionen, Antippbares, Held, Kampf
```

`beginne`, `setzeFort`, `eingabe` und `tue` liefern eine Liste von Elementen: `text`, `ort`, `kampf`, `frage`, `optionen` (`liste`, immer vollständig), `ausgaenge`. Sprache, Tippen und Klicken enden immer in derselben Aktion. Eine grafische Oberfläche oder Point-and-Click braucht deshalb nur eine andere Darstellung.

## Was sich der Spielstand merkt

Der Lader gibt Optionen, Ereignissen, Gegnern an Orten, Aktionen und Belohnungen eine feste Kennung `_k` (`kennzeichne` in `lader.js`). Sie besteht aus Halter, anfügendem Modul und Inhalt, nicht aus der Position. Deshalb stören sich Module nicht, und die Ladefolge ist egal.

| Feld | Inhalt |
|---|---|
| `getan` | benutzte Optionen, Ereignisse, Aktionen, aufgehobene Gegenstände |
| `hinweise` | je Rätselszene, wie viele Hinweise schon gehört sind |
| `belohnt` | Stellen, deren Belohnung schon ausgezahlt ist |
| `besiegt` | Gegnerarten und Gegner an einem Ort |
| `chronik` | `{t: Satz, m: Modul}` |
| `aktuell` | Abenteuer, das zuletzt weiterging. Bestimmt Auftrag, Tipp und Rückblick |
| `hakenZeit` | Zug des letzten Angebots, `_alle` für alle zusammen |
| `weltlager` | letztes Lager in der Welt, falls ein Abenteuer sein eigenes verliert |

## Engine-Anfragen beantworten

Anfragen liegen unter `docs/anfragen/`. Für jede mit Status „offen“:

1. Jeden nummerierten Punkt ohne Antwort prüfen: Geht es schon? Nützt es auch anderen Abenteuern? Bleibt es beim Hören einfach? Bleiben alte Module und Spielstände gültig?
2. Einbauen heißt: Kern, Prüfer (`FELDER`, `EFFEKTE`, `FUNKTIONEN`), Test nach dem Beispiel aus der Anfrage, FORMAT.md und ein Beispiel im Technikmodul. Ein Test stellt sicher, dass FORMAT.md jedes Feld kennt.
3. „Bedarf an der Welt“ beantwortest du nicht selbst. Verweise auf einen Weltausbau und sag dem Auftraggeber, dass einer nötig ist.
4. Teil B ausfüllen, jeder Punkt eine Zeile. Erst wenn alle beantwortet sind, Status auf „beantwortet“. Committen und pushen.
5. Dem Auftraggeber nur sagen, dass die Antwort bereitliegt, und ihm den Auftrag zum Weiterschreiben geben. Keine Spoiler.

## Erfahrungen auswerten

[ERFAHRUNGEN.md](ERFAHRUNGEN.md) füllen die Autoren. Nach jedem fertigen Modul liest du sie durch:

- In drei Modulen bestätigt: in AUTOR.md oder die MODUL-ANLEITUNG übernehmen und dort streichen.
- Mehrere kämpfen mit demselben Problem: prüfen, ob die Engine oder der Prüfer es ihnen abnehmen kann.
- Gemessene Richtwerte weichen ab: Richtwerte und Schätzung des Testspielers anpassen.
- Rückmeldungen des Auftraggebers zu einem Abenteuer trägst du selbst ein, Beleg „Spieler“. Was seinen Geschmack betrifft, kommt nach [GESCHMACK.md](GESCHMACK.md), ohne Handlung und Namen.

## Regeln

- Welt und Abenteuer schreibt der Engine-Agent nicht.
- Alte Spielstände müssen weiterlaufen: neue Zustandsfelder in `neuerZustand` ergänzen, `repariere()` füllt sie auf und wandelt Altes um.
- Neue Felder sind freiwillig. Bestehende Bedeutungen ändern sich nicht.
- Lieber die Engine robust machen als den Autoren eine Regel mehr geben.
- Vor jedem Commit: `npm run check`, `npm test`, bei Änderungen an `app/` auch `npm run test:browser`.

## Aufnahmen

Vorgelesen wird mit fertigen Aufnahmen unter `ton/`. Aufgenommen wird mit Supertonic 3 (Modell unter OpenRAIL-M) auf einem Rechner, nicht auf dem iPhone. Den Erzähler spricht Stimme 9, die Figuren bekommen ihre Stimme aus `tools/tonstimmen.mjs`, fest berechnet aus `stimme` und ID.

**Das ist allein Aufgabe des Engine-Agenten.** Story-Agenten liefern Text und die Angaben unter `stimme`, mehr nicht. Nach jeder Textänderung in einem Modul:

```
npm run ton                                    nennt, was fehlt, und schreibt ton-liste.json
python tools/ton.py ton-liste.json MODELLORDNER   nimmt es auf (Einrichtung steht in der Datei)
npm run ton -- --aufraeumen                    trägt die Aufnahmen ein und löscht nicht mehr gebrauchte
npm run check
```

**Ein neues Abenteuer veröffentlichen:** Es liegt fertig auf dem Branch `modul/<modul-id>`, im Stand von `plan.md` steht „fertig, wartet auf Stimmen“. Hol den Branch, setz ihn auf den neuesten Stand von `main`, prüf ihn, nimm die Stimmen auf und bring dann alles zusammen auf `main`. Danach löschst du den Branch. So hört der Spieler nie zwei Stimmen durcheinander.

- `app/tonteile.js` legt fest, wie Text in Aufnahmen zerfällt. App und Werkzeug benutzen dieselben Regeln: erst der ganze Absatz, sonst einzelne Sätze, bei wechselnden Zahlen Satzteile an Komma und Doppelpunkt. Sätze der Engine haben deshalb höchstens **eine Zahl je Satzteil**.
- Der Name einer Aufnahme ergibt sich aus Text und Stimme. Unverändertes wird nie neu aufgenommen.
- `ton/<spiel>.json` teilt die Aufnahmen auf: `laden` gehört zur Welt, `pakete` enthält je Abenteuer, was nur dort zu hören ist. Texte aller Abenteuer sind immer auf dem Gerät. **Die Stimmen eines Abenteuers lädt die App, sobald es beginnt**, und löscht sie beim nächsten Start, wenn es beendet ist. Was davor oder danach zu hören ist, etwa das Angebot, holt sie einzeln.
- Geladen wird im Hintergrund, zuerst das, was nach den möglichen nächsten Schritten zu hören wäre. Dafür spielt sie jede Möglichkeit im Verborgenen durch.
- Fehlt eine Aufnahme oder lädt sie nicht rechtzeitig, liest die eingebaute Stimme den Teil. Im Protokoll steht dann „fehlt für“ mit dem Schlüssel des Textes.
