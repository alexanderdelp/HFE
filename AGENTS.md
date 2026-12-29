# HFE – High Fantasy Engine

Deutsche Text-Adventures zum Hören und Sprechen, gespielt als Web-App auf dem iPhone. Inhalte sind YAML-Module, die Engine ist JavaScript ohne Build-Schritt.

**Der Auftraggeber ist der Spieler.** Verrate ihm im Chat und in Commit-Nachrichten nichts über Welt, Handlung oder Lösungen. Stell nur kurze Fragen, immer eine auf einmal. Er ist oft unterwegs.

| Deine Aufgabe | Lies |
|---|---|
| Ein Abenteuer schreiben oder fortsetzen (du leitest als Autor) | [docs/AUTOR.md](docs/AUTOR.md) |
| Als Lektor oder Testspieler prüfen | [docs/LEKTOR.md](docs/LEKTOR.md) |
| Als Setzer ein Manuskript ins Spiel bringen | [docs/MODUL-ANLEITUNG.md](docs/MODUL-ANLEITUNG.md) |
| Vorhandene Module überarbeiten (mehr Text, Stimmen) | [docs/UEBERARBEITUNG.md](docs/UEBERARBEITUNG.md) |
| Gemeinsame Orte und Figuren anlegen | [docs/WELTAUSBAU.md](docs/WELTAUSBAU.md) |
| Format nachschlagen | [docs/FORMAT.md](docs/FORMAT.md) |
| Engine weiterentwickeln, Engine-Anfragen beantworten | [docs/ENGINE.md](docs/ENGINE.md) |
| Verstehen, warum etwas so ist | [docs/KONZEPT.md](docs/KONZEPT.md) |

Welt und Abenteuer schreibt nie der Engine-Agent. Wer Module schreibt, ändert nichts unter `engine/`, `app/`, `tools/`, `test/` und `ton/` und kümmert sich nicht um Sprachausgabe. **Aufnahmen macht allein der Engine-Agent.** Fehlt eine Funktion, gibt es dafür die Engine-Anfrage.

**Was verbindlich ist:** FORMAT.md für das Dateiformat, WELTBAU.md Teil B und danach WELTBIBEL.md für die Welt, AUTOR.md für Ablauf und Text, MODUL-ANLEITUNG.md für die Umsetzung, GESCHMACK.md für die Wünsche des Spielers. KONZEPT.md erklärt Ziele und Gründe, verspricht aber keine Funktionen.

Node ab Version 20, keine Installation nötig. Gearbeitet wird auf `main`, und was dort liegt, hat der Spieler sofort in der App. **Ein neues Abenteuer entsteht deshalb auf dem Branch `modul/<modul-id>`** und kommt erst mit fertigen Stimmen auf `main`, das macht der Engine-Agent. Vor dem Pushen den neuesten Stand holen, nur die eigenen Dateien committen.

```
npm run check     prüft alle Module und aktualisiert dateien.js (vor jedem Commit, der `content/`, `engine/` oder `app/` ändert)
npm test          alle Tests
npm run play      in der Konsole spielen
npm run bot       automatischer Testspieler
npm run serve     Web-App auf http://localhost:8080
```
