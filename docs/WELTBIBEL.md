# Weltbibel

> **Spoiler.** Nur für Agenten, nicht für den Spieler.

Das gemeinsame Register aller Module. Grundlage ist Teil B von [WELTBAU.md](WELTBAU.md), hier steht nur, was danach dazukam. Einzelheiten bleiben in den Modulen.

**Regeln:** Ergänzen, nicht löschen. Falsches bekommt den Status „überholt“, der richtige Eintrag kommt darunter. Wer etwas anlegt, ist Eigentümer, Änderungen macht nur dessen Modul. IDs immer voll schreiben: `modul:id`.

## Stand der Welt

Im Modul `weitgrund` gibt es bisher nur die Charaktererstellung (`content/weitgrund/helden.yaml`). **Noch fehlen Orte, Figuren und Startorte.** Das ist der erste Auftrag nach [WELTAUSBAU.md](WELTAUSBAU.md).

## Module

| Modul | Typ | Stufen | Gebiet | Kurzbeschreibung |
|---|---|---|---|---|
| weitgrund | Welt | alle | alle | gemeinsame Welt |

## Karte

*Welche Orte grenzen aneinander, wie lang dauert die Reise ungefähr?*

| Von | Nach | Weg | Dauer |
|---|---|---|---|

## Orte der Welt

| ID | Name | Region | Merkmale | Besonderes | Eigentümer |
|---|---|---|---|---|---|

Merkmale mit fester Bedeutung: stadt, dorf, taverne, markt, wildnis, strasse. Weitere hier ergänzen.

## Figuren der Welt

| ID | Name | Ort | Wesen und Haltung | Gerüchte | Eigentümer |
|---|---|---|---|---|---|

## Dauerhafte Fähigkeiten

Alles, was der Held in andere Abenteuer mitnimmt.

| ID | Name | Wirkung | Woher | Ab Stufe |
|---|---|---|---|---|
| weitgrund:spurenblick | Spurenblick | Rätsel und Proben: bemerkt Unstimmigkeiten an Wegen | Herkunft Feldläufer | 1 |
| weitgrund:trittsicher | Trittsicherheit | Rätsel und Proben: hilft auf schwierigem Untergrund | Herkunft Berggeboren | 1 |
| weitgrund:waldsinn | Waldsinn | Rätsel und Proben: Orientierung in dichtem Bewuchs | Herkunft Hainwanderer | 1 |
| weitgrund:wettersinn | Wettersinn | Rätsel und Proben: bemerkt Veränderungen von Wind, Wetter, Wasser | Herkunft Küstenkind | 1 |

Dazu kommen die Kampffähigkeiten aus `content/weitgrund/helden.yaml`, die beim Aufstieg angeboten werden.

## Dauerhafte Gegenstände

Ausrüstung und besondere Stücke. Verbrauchbares, Beute und Dinge, die am Ende eines Abenteuers verschwinden, gehören nicht hierher.

| ID | Name | Platz und Wirkung | Woher | Für Stufe |
|---|---|---|---|---|
| weitgrund:kurzschwert | Kurzschwert | Nahkampf, Bonus 1 | Start | 1 |
| weitgrund:einfacher_bogen | Einfacher Bogen | Fernkampf, Bonus 1 | Start | 1 |
| weitgrund:fokusstein | Fokusstein | Fokus, Bonus 1 | Start | 1 |
| weitgrund:reisekleidung | Reisekleidung | Rüstung, Bonus 1 | Start | 1 |

## Eigenschaften

Für Waffen, Schutz und Schwächen. Sie wirken nur, wenn beide Seiten dasselbe Wort benutzen: feuer, eis, blitz, gift, licht, schatten, silber.

| Weitere Eigenschaft | Bedeutung | Eigentümer |
|---|---|---|

## Freigegebene Folgen

Gelten erst nach dem Ende des Abenteuers. Wer sie aufgreift, hat immer auch einen neutralen Text.

| Modul:Variable | Bedeutung | Gegenstück | Vorschlag, wie andere sie aufgreifen |
|---|---|---|---|

## Tatsachen, Gerüchte, offene Fragen

| Aussage | Status | Quelle |
|---|---|---|

Status: **Tatsache** (gilt immer), **Gerücht** (wird erzählt, darf falsch sein), **offene Frage** (bleibt offen), **reserviert** (ein Abenteuer arbeitet gerade daran), **überholt**.
