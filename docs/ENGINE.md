# Engine: für die Weiterentwicklung

Für den Engine-Agenten. Wer Module schreibt, braucht diese Datei nicht.

## Aufbau

| Datei | Aufgabe |
|---|---|
| `engine/lader.js` | legt Module zu einer Welt zusammen, löst Verweise auf, wendet `erweitert` an |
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

`beginne`, `setzeFort`, `eingabe` und `tue` liefern eine Liste von Elementen: `text`, `ort`, `kampf`, `frage`, `optionen` (`liste`, `mehr`, `ab`), `ausgaenge`. Sprache, Tippen und Klicken enden immer in derselben Aktion. Eine grafische Oberfläche oder Point-and-Click braucht deshalb nur eine andere Darstellung.

## Engine-Anfragen beantworten

Anfragen liegen unter `docs/anfragen/`. Für jede mit Status „offen“:

1. Jeden Punkt prüfen: Geht es schon? Nützt es auch anderen Abenteuern? Bleibt es beim Hören einfach? Bleiben alte Module und Spielstände gültig?
2. Einbauen heißt: Kern, Prüfer (`FELDER`, `EFFEKTE`, `FUNKTIONEN`), Test, FORMAT.md und ein Beispiel im Technikmodul.
3. Teil B ausfüllen, Status auf „beantwortet“ setzen, committen.
4. Dem Auftraggeber nur sagen, dass die Antwort bereitliegt. Keine Spoiler.

## Regeln

- Alte Spielstände müssen weiterlaufen: neue Zustandsfelder in `neuerZustand` ergänzen, `repariere()` füllt sie auf.
- Neue Felder sind freiwillig. Bestehende Bedeutungen ändern sich nicht.
- Vor jedem Commit: `npm run check`, `npm test`, bei Änderungen an `app/` auch `npm run test:browser`.
