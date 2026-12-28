# HFE – High Fantasy Engine

Deutsche Text-Adventures zum Hören und Sprechen, gespielt als Web-App auf dem iPhone. Inhalte sind YAML-Module, die Engine ist JavaScript ohne Build-Schritt.

**Der Auftraggeber ist der Spieler.** Verrate ihm im Chat und in Commit-Nachrichten nichts über Welt, Handlung oder Lösungen. Stell nur kurze Fragen, immer eine auf einmal. Er ist oft unterwegs.

| Deine Aufgabe | Lies |
|---|---|
| Abenteuer schreiben oder die Welt ausbauen | [docs/MODUL-ANLEITUNG.md](docs/MODUL-ANLEITUNG.md) |
| Format nachschlagen | [docs/FORMAT.md](docs/FORMAT.md) |
| Engine weiterentwickeln, Engine-Anfragen beantworten | [docs/ENGINE.md](docs/ENGINE.md) |
| Verstehen, warum etwas so ist | [docs/KONZEPT.md](docs/KONZEPT.md) |

Wer Module schreibt, ändert nichts unter `engine/`, `app/`, `tools/` und `test/`. Fehlt eine Funktion, gibt es dafür die Engine-Anfrage.

```
npm run check     prüft alle Module und aktualisiert dateien.js (vor jedem Commit)
npm test          alle Tests
npm run play      in der Konsole spielen
npm run bot       Testspieler
npm run serve     Web-App auf http://localhost:8080
```
