# Auftrag: Vorhandene Module ausführlicher und mit Stimmen

> **Spoiler möglich.** Nur für Agenten, nicht für den Spieler.

Status: **erledigt (Hörprobe offen)**
<!-- offen → in Arbeit → erledigt. Je Modul unten eintragen. -->

Der Spieler wünscht sich mehr Erzählung zwischen den Entscheidungen und Figuren, die selbst sprechen. Überarbeite danach zuerst `modul-eins`, dann `weitgrund`.

## Lies zuerst

1. MODUL-ANLEITUNG.md, Abschnitt 8, vor allem „Mehr erzählen, seltener fragen“ und „Figuren sprechen lassen“
2. FORMAT.md, Abschnitt „Stimmen“
3. ERFAHRUNGEN.md

## Was zu tun ist

1. **Messen:** `npm run bot -- weitgrund` zeigt je Modul die neuen Wörter je Entscheidung. Schreib den Wert von vorher auf.
2. **Stimmen festlegen:** jede Figur bekommt eine `stimme`, die zum Text passt. Wer bisher nur in Szenen vorkommt, wird eine Figur ohne `ort`.
3. **Texte ausbauen:** Szenen und Orte beim ersten Besuch, dort zuerst, wo die Geschichte wichtig ist. Neue Handlung, Reibung zwischen Figuren, Hinweise und Folgen, nicht nur Beschreibung.
4. **Direkte Rede:** Wo bisher erzählt wird, was jemand sagt, spricht er jetzt selbst.
5. **Leere Auswahlen zusammenlegen**, wenn dazwischen nichts entschieden wird.
6. **Prüfen und übergeben** wie in der MODUL-ANLEITUNG, Abschnitt 9.

## Was so bleiben muss

Der Spieler ist mitten im Spiel, sein Spielstand soll weiter gehen.

- IDs von Orten, Figuren, Szenen, Dingen, Gegenständen, Variablen und Aufträgen
- Handlung, Lösungen, Belohnungen, Enden und freigegebene Folgen
- Benutzbares heißt im Text weiter genau wie in `name`
- Szenen, die du beim Zusammenlegen nicht mehr brauchst, lässt du nur weg, wenn ein Spielstand darin nicht hängen bleibt. Im Zweifel bleibt die alte Szene als Übergang bestehen

## Stand

| Modul | Vorher | Nachher | Status |
|---|---|---|---|
| modul-eins | 32 Wörter je Entscheidung | 61 Wörter je Entscheidung | erledigt |
| weitgrund | 19 Wörter je Entscheidung | 45 Wörter je Entscheidung | erledigt |

Für `weitgrund` ist das Ziel ein Richtwert: Beim freien Umherlaufen dürfen es weniger sein, in Gesprächen und bei Ankünften nicht.

## Abnahme der Überarbeitung (28.12.2026)

- Alle vorhandenen Orts-, Szenen-, Figuren-, Ding-, Variablen-, Auftrags-, Fähigkeits- und Gegenstands-IDs blieben unverändert. Neu sind ausschließlich Stimmenfiguren ohne Ort. Keine neue Handlungslösung und keine Änderung an Belohnungen oder freigegebenen Folgen.
- 13 erzwungene Zwischenklicks wurden durch längere Antworten unmittelbar vor der nächsten Szene ersetzt. Alle 13 alten Szenen behalten ihre alte Option und bleiben absichtlich im Modul, damit ein dort gespeicherter Spielstand weitergeht. Der Prüfer meldet deshalb 13 Warnungen über unbenutzte Szenen; keine Fehler, keine Figuren ohne Stimme, keine wörtliche Rede ohne Sprecher. Je Szene wurde ein alter Spielstand aus dem vorherigen Stand geladen und erfolgreich mit derselben Auswahl fortgesetzt.
- Bot: 20 von 20 Läufen bestanden, beide Enden, alle zwölf Heldenkombinationen und 48 Orte, keine Ohnmacht im Median. 61 bzw. 45 Wörter pro Entscheidung; 117 Minuten geschätzte Abenteuerspielzeit ohne Nachdenken. Der Weltwert bleibt wegen freier Reisewege, knapper Wiederbesuche, Handels- und Orientierungsentscheidungen unter 60; Erstbesuche und Gespräche sind bewusst länger.
- Sechs gezielte Konsolenläufe mit gesprochen formulierter Eingabe: jede Klasse, Stufen 1 und 3, beide Enden, alle drei Aufhänger einschließlich Ablehnung und späterer Annahme. Beide Lösungsarten der Rätsel, sechs Fluchten mit Fortsetzung, Unterbrechung mit Tipp und Rückblick, alle Abenteuerorte nach dem Ende erneut besucht. Keine Pflichtkämpfe. Zusätzlich sechs gezielte Probenfehlschläge und eine Niederlage mit künstlich niedrigem Leben über den Spielzustand getestet und jeweils weitergekommen. Alle 16 Weltgespräche mit Textbefehlen getestet.
- Die Weltbibel enthält alle bereits freigegebenen Folgen und dauerhaften Belohnungen. Keine Änderung an Engine, App, Werkzeugen oder Tests. Offene Abnahme: lautes Anhören ohne Bildschirm und echte iPhone-Spracherkennung bzw. Wiedergabe. Die Figurenstimmen sind gemäß FORMAT.md definiert und die Rede zugeordnet; die App spielt noch keine individuellen Stimmen ab.
