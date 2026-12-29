# Weltbibel

> **Spoiler.** Nur für Agenten, nicht für den Spieler.

Das gemeinsame Register aller Module. Grundlage ist Teil B von [WELTBAU.md](WELTBAU.md), hier steht nur, was danach dazukam. Einzelheiten bleiben in den Modulen.

**Regeln:** Ergänzen, nicht löschen. Falsches bekommt den Status „überholt“, der richtige Eintrag kommt darunter. Wer etwas anlegt, ist Eigentümer, Änderungen macht nur dessen Modul. IDs immer voll schreiben: `modul:id`.

## Stand der Welt

**Überholter Stand:** Im Modul `weitgrund` gibt es bisher nur die Charaktererstellung (`content/weitgrund/helden.yaml`). **Noch fehlen Orte, Figuren und Startorte.** Das ist der erste Auftrag nach [WELTAUSBAU.md](WELTAUSBAU.md).

**Aktueller Stand:** Der erste Weltausbau ist umgesetzt. Die gemeinsame Welt ist frei bereisbar und dient als Grundlage für spätere Abenteuer.

## Module

| Modul | Typ | Stufen | Gebiet | Kurzbeschreibung | Konflikt | Auflösung | Stimmung | Besonderheit |
|---|---|---|---|---|---|---|---|---|
| weitgrund | Welt | alle | alle | gemeinsame Welt | | | | |
| modul-eins | Abenteuer | 1–3 | Kornsaum, Rand des Nebelhains | Ermittlung um einen alten Mauthof | Anspruch auf vermutete Werte gegen Verantwortung für einen Schutzraum | Offene Zuflucht oder handwerklich beaufsichtigter Betrieb | Bodenständig, rätselhaft, gastlich | Drei Ermittlungswege, freie Rätselantworten und alte Wegtafeln |
| modul-zwei | Abenteuer | 1–3 | Salzbogen | Rettung nach einem Sturm | Heimkehr der Eingeschlossenen gegen den Verlust einer Erwerbsgrundlage | Arbeitsboot oder Rinnenholz opfern, danach Aussprache oder Aushang | Rau, fürsorglich, gespannt | Drei frei geordnete Arbeiten und zwei voneinander unabhängige Entscheidungen |

## Karte

*Welche Orte grenzen aneinander, wie lang dauert die Reise ungefähr? Die Dauer ist eine erzählerische Schätzung, keine simulierte Spielzeit.*

| Von | Nach | Weg | Dauer |
|---|---|---|---|
| weitgrund:falkenfurt | weitgrund:krug | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:falkenfurt | weitgrund:kornmarkt | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:falkenfurt | weitgrund:karrentor | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:karrentor | weitgrund:weidenweg | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:weidenweg | weitgrund:heckenhoehe | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:heckenhoehe | weitgrund:aehrenmulde | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:hammerwacht | weitgrund:herdstube | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:hammerwacht | weitgrund:warenstand | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:hammerwacht | weitgrund:glockentor | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:glockentor | weitgrund:felsbogen | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:felsbogen | weitgrund:kammwiese | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:kammwiese | weitgrund:geroellrinne | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:lindenruh | weitgrund:laubhaus | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:lindenruh | weitgrund:tauschplatz | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:lindenruh | weitgrund:flechtzaun | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:flechtzaun | weitgrund:moorsteg | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:moorsteg | weitgrund:farnlichtung | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:farnlichtung | weitgrund:wurzelhang | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:ankerwiek | weitgrund:kajuete | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:ankerwiek | weitgrund:fischplatz | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:ankerwiek | weitgrund:duenengasse | offen, in beide Richtungen | ca. 5–15 Min. innerorts |
| weitgrund:duenengasse | weitgrund:salzwiesen | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:salzwiesen | weitgrund:moewenkap | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:moewenkap | weitgrund:muschelbucht | offen, in beide Richtungen | ca. 20–60 Min. zu Fuß |
| weitgrund:weidenweg | weitgrund:felsbogen | offen, in beide Richtungen | ca. 1–3 Stunden zu Fuß |
| weitgrund:heckenhoehe | weitgrund:moorsteg | offen, in beide Richtungen | ca. 1–3 Stunden zu Fuß |
| weitgrund:heckenhoehe | weitgrund:salzwiesen | offen, in beide Richtungen | ca. 1–3 Stunden zu Fuß |
| weitgrund:kammwiese | weitgrund:farnlichtung | offen, in beide Richtungen | ca. 1–3 Stunden zu Fuß |
| weitgrund:farnlichtung | weitgrund:moewenkap | offen, in beide Richtungen | ca. 1–3 Stunden zu Fuß |

## Orte der Welt

| ID | Name | Region | Merkmale | Besonderes | Eigentümer |
|---|---|---|---|---|---|
| weitgrund:falkenfurt | Falkenfurt | kornsaum | stadt | Lager, Hauptort, Herkunftsstart | weitgrund |
| weitgrund:krug | Schenke zum Krug | kornsaum | taverne | offen zugänglich | weitgrund |
| weitgrund:kornmarkt | Kornmarkt | kornsaum | markt | offen zugänglich | weitgrund |
| weitgrund:karrentor | Karrentor | kornsaum | strasse | offen zugänglich | weitgrund |
| weitgrund:weidenweg | Weidenweg | kornsaum | wildnis, strasse | Lager | weitgrund |
| weitgrund:heckenhoehe | Heckenhöhe | kornsaum | wildnis, strasse | Lager | weitgrund |
| weitgrund:aehrenmulde | Ährenmulde | kornsaum | wildnis | optionale Begegnung | weitgrund |
| weitgrund:hammerwacht | Hammerwacht | schiefergrat | dorf | Lager, Hauptort, Herkunftsstart | weitgrund |
| weitgrund:herdstube | Herdstube | schiefergrat | taverne | offen zugänglich | weitgrund |
| weitgrund:warenstand | Warenstand | schiefergrat | markt | offen zugänglich | weitgrund |
| weitgrund:glockentor | Glockentor | schiefergrat | strasse | offen zugänglich | weitgrund |
| weitgrund:felsbogen | Felsbogen | schiefergrat | wildnis, strasse | Lager | weitgrund |
| weitgrund:kammwiese | Kammwiese | schiefergrat | wildnis, strasse | Lager | weitgrund |
| weitgrund:geroellrinne | Geröllrinne | schiefergrat | wildnis | optionale Begegnung | weitgrund |
| weitgrund:lindenruh | Lindenruh | nebelhain | dorf | Lager, Hauptort, Herkunftsstart | weitgrund |
| weitgrund:laubhaus | Laubhaus | nebelhain | taverne | offen zugänglich | weitgrund |
| weitgrund:tauschplatz | Tauschplatz | nebelhain | markt | offen zugänglich | weitgrund |
| weitgrund:flechtzaun | Flechtzaun | nebelhain | strasse | offen zugänglich | weitgrund |
| weitgrund:moorsteg | Moorsteg | nebelhain | wildnis, strasse | Lager | weitgrund |
| weitgrund:farnlichtung | Farnlichtung | nebelhain | wildnis, strasse | Lager | weitgrund |
| weitgrund:wurzelhang | Wurzelhang | nebelhain | wildnis | optionale Begegnung | weitgrund |
| weitgrund:ankerwiek | Ankerwiek | salzbogen | stadt | Lager, Hauptort, Herkunftsstart | weitgrund |
| weitgrund:kajuete | Kajüte | salzbogen | taverne | offen zugänglich | weitgrund |
| weitgrund:fischplatz | Fischplatz | salzbogen | markt | offen zugänglich | weitgrund |
| weitgrund:duenengasse | Dünengasse | salzbogen | strasse | offen zugänglich | weitgrund |
| weitgrund:salzwiesen | Salzwiesen | salzbogen | wildnis, strasse | Lager | weitgrund |
| weitgrund:moewenkap | Möwenkap | salzbogen | wildnis, strasse | Lager | weitgrund |
| weitgrund:muschelbucht | Muschelbucht | salzbogen | wildnis | optionale Begegnung | weitgrund |

Merkmale mit fester Bedeutung: stadt, dorf, taverne, markt, wildnis, strasse. Weitere hier ergänzen.

## Figuren der Welt

| ID | Name | Ort | Wesen und Haltung | Gerüchte | Eigentümer |
|---|---|---|---|---|---|
| weitgrund:berta | Berta | weitgrund:krug | Berta bringt Wärme und trockenen Humor in jedes Gespräch. | ja | weitgrund |
| weitgrund:jost | Jost | weitgrund:kornmarkt | Jost zählt genau, redet kurz und handelt ehrlich. | nein | weitgrund |
| weitgrund:mira | Mira | weitgrund:karrentor | Mira beobachtet Straßen und spricht anschaulich. | ja | weitgrund |
| weitgrund:arn | Arn | weitgrund:weidenweg | Arn ist ein geduldiger Brückenwärter, der auf Tiere achtet. | nein | weitgrund |
| weitgrund:runa | Runa | weitgrund:herdstube | Runa redet bedächtig, wärmt Gäste und urteilt vorsichtig. | ja | weitgrund |
| weitgrund:henk | Henk | weitgrund:warenstand | Henk prüft Handwerk mit knappen, sachlichen Worten. | nein | weitgrund |
| weitgrund:ivo | Ivo | weitgrund:glockentor | Ivo ist ein praktischer Passbegleiter mit ruhiger Stimme. | ja | weitgrund |
| weitgrund:salka | Salka | weitgrund:felsbogen | Salka hört erst zu und spricht dann knapp. | nein | weitgrund |
| weitgrund:fenja | Fenja | weitgrund:laubhaus | Fenja spricht ruhig, neugierig und ohne Verallgemeinerungen. | ja | weitgrund |
| weitgrund:odo | Odo | weitgrund:tauschplatz | Odo ist ein freundlicher, genauer Händler. | nein | weitgrund |
| weitgrund:lio | Lio | weitgrund:flechtzaun | Lio ist ein Saummensch, humorvoll und naturkundig. | ja | weitgrund |
| weitgrund:tessa | Tessa | weitgrund:moorsteg | Tessa ist eine aufmerksame Sammlerin, die Grenzen kennt. | nein | weitgrund |
| weitgrund:nele | Nele | weitgrund:kajuete | Nele ist direkt, freundlich und glaubt nur bedingt Geschichten. | ja | weitgrund |
| weitgrund:bram | Bram | weitgrund:fischplatz | Bram hat einen trockenen Humor und kennt haltbare Ware. | nein | weitgrund |
| weitgrund:ada | Ada | weitgrund:duenengasse | Ada beobachtet Wind und Reisende, mit knappen Bildern. | ja | weitgrund |
| weitgrund:wim | Wim | weitgrund:salzwiesen | Wim ist ein schweigsamer Dammwart, der Veränderungen genau verfolgt. | nein | weitgrund |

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
| weitgrund:langklinge | Langklinge | nahkampf, Bonus 2 | alle Händler, 25 Gold | 1+ |
| weitgrund:eibenbogen | Eibenbogen | fernkampf, Bonus 2 | alle Händler, 25 Gold | 1+ |
| weitgrund:zeichenstab | Zeichenstab | fokus, Bonus 2 | alle Händler, 25 Gold | 1+ |

## Gemeinsame Handelswaren

Verbrauchbares und Beute (nicht dauerhaft), als Referenz für Modul-Autoren.

| ID | Name | Herkunft / Preis |
|---|---|---|
| weitgrund:heiltrank | Heiltrank | alle Händler, Kaufpreis 5 Gold |
| weitgrund:messingschnalle | Messingschnalle | optionale Wildnisbegegnung, Verkauf 5 Gold |
| weitgrund:kupferbecher | Kupferbecher | optionale Wildnisbegegnung, Verkauf 5 Gold |
| weitgrund:zinnspange | Zinnspange | optionale Wildnisbegegnung, Verkauf 5 Gold |
| weitgrund:messingring | Messingring | optionale Wildnisbegegnung, Verkauf 5 Gold |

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
| Falkenfurt ist ein sicherer, offener Hauptort der Region kornsaum. | Tatsache | weitgrund:falkenfurt |
| Hammerwacht ist ein sicherer, offener Hauptort der Region schiefergrat. | Tatsache | weitgrund:hammerwacht |
| Lindenruh ist ein sicherer, offener Hauptort der Region nebelhain. | Tatsache | weitgrund:lindenruh |
| Ankerwiek ist ein sicherer, offener Hauptort der Region salzbogen. | Tatsache | weitgrund:ankerwiek |
| Die fünf Übergänge zwischen benachbarten Regionen sind in beiden Richtungen offen; kein Seitenpfad mit Gegner ist für die Reise nötig. | Tatsache | weitgrund |
| Die Kerben im Feldstein der Schenke könnten älter sein als die Schenke selbst. | Gerücht | weitgrund:berta |
| Am Berg soll sich der Klang bei Nebel verändern. | Gerücht | weitgrund:runa |
| Tiere sollen an manchen alten Mauern umkehren. | Gerücht | weitgrund:fenja |
| Bei Ebbe soll ein Mauerstück sichtbar sein, möglicherweise eine alte Mole. | Gerücht | weitgrund:nele |
| Lio gehört zu den Saumleuten und pflegt den lebenden Dorfzaun. | Tatsache | weitgrund:lio |
| Die gewöhnlichen Wege über die Dämme und Bohlen bleiben ohne besondere Ausrüstung passierbar. | Tatsache | weitgrund:salzwiesen, weitgrund:moorsteg |

Status: **Tatsache** (gilt immer), **Gerücht** (wird erzählt, darf falsch sein), **offene Frage** (bleibt offen), **reserviert** (ein Abenteuer arbeitet gerade daran), **überholt**.

## modul-eins

Tatsache im Modulgebiet am Rand des Kornsaums. Linde und Veit sind verwandt. Rike kennt das Werk des Mauthofs, Fink war Fahrgast, Malve trägt Briefe aus. Die alten Wegtafeln reagierten auf Regen. Die Herkunft der Spiegelung bleibt offen. Alle neuen Schauplätze und Personen gehören dem Abenteuer.

Nach Abschluss gilt genau eine Folge.

- `modul-eins:frei` erlaubt Reisenden, den Mauthof selbst zu betreiben.
- `modul-eins:hut` stellt den Betrieb unter Rikes Aufsicht.

Dauerhaft sind Drahtkunst (`drahtkunst`, Geschick +1), Federspange (`spange`, Schmuck, Ausweichen +5 Prozentpunkte) und Trägerwams (`wams`, Rüstung +2), jeweils aus modul-eins.

## modul-zwei

Tatsachen im Salzbogen. Von den Salzwiesen führt ein Seitenpfad zur Arbeitsbucht. Dort arbeiten die Bootsmeisterin Hella und der Salzarbeiter Bent. Hella, Bent, Klaus, Greta, Marten, Suse und die Schauplätze ab dem Seitenpfad gehören dem Abenteuer.

Nach Abschluss gilt je eine Folge aus beiden Paaren. Ohne abgeschlossenen Auftrag bleibt die Darstellung neutral.

- `modul-zwei:boot` bedeutet, dass Hella ihr Boot für die Rettung aufgegeben hat. Das Rinnenholz blieb erhalten.
- `modul-zwei:holz` bedeutet, dass die Gemeinschaft das Rinnenholz für die Rettung aufgebraucht hat. Hella behielt ihr Boot.

Gretas Aussage steht in beiden Fällen im internen Arbeitsbuch. Wie die Beschäftigten davon erfuhren, ist unabhängig vom Rettungsweg.

- Bei `modul-zwei:oeffentlich` wurde Gretas Aussage öffentlich vernommen.
- Bei `modul-zwei:buch` informierte ein Aushang die Beschäftigten ohne Namensnennung.

Keine neuen dauerhaften Fähigkeiten oder Ausrüstungsstücke. Strandschnalle, Alte Schnalle, Schalenfragmente und Kupferring sind verkäufliche Beute.
