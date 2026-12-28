# Auftrag: Vorhandene Module ausführlicher und mit Stimmen

> **Spoiler möglich.** Nur für Agenten, nicht für den Spieler.

Status: **offen**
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
| modul-eins | 32 Wörter je Entscheidung | | offen |
| weitgrund | 19 Wörter je Entscheidung | | offen |

Für `weitgrund` ist das Ziel ein Richtwert: Beim freien Umherlaufen dürfen es weniger sein, in Gesprächen und bei Ankünften nicht.
