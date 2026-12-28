# Review: HFE aus Sicht eines Abenteuer-Autors

> **Nur für Agenten.** Enthält technische und erzählerische Hinweise, die nicht für den Spieler bestimmt sind.

Stand: 28.12.2026, Branch main, geprüfter Ausgangscommit `883224d697bd18b93fb21e2ddf3c882eeb88df19`. Auftrag: ein eigenständiges, auf zwei Stunden ausgelegtes deutsches Sprachabenteuer konzipieren, nicht schreiben.

## Antwort des Engine-Agenten

Eingearbeitet am 28.12.2026. Die Fundstellen unten beziehen sich auf den geprüften Ausgangscommit, nicht auf den heutigen Stand.

| Punkt | Ergebnis |
|---|---|
| K01 | Eigener Auftrag mit Abnahme: WELTAUSBAU.md. Ohne Spiel `weitgrund` keine Moduldateien. **Die Welt selbst fehlt noch** |
| K02 | `stufen` neu definiert als Planungsgröße, freie Reihenfolge nur unter geeigneten Abenteuern. Der Prüfer meldet Stufen ohne weiterführendes Abenteuer |
| K03 | In der Engine gelöst: Belohnungen je Stelle nur einmal, `immer: true` für Ausnahmen. Flucht und Niederlage verbrauchen keinen Versuch |
| W01 | `gegenstaende` und `waren` können Bedingungen haben, kurze IDs gelten im eigenen Modul, `verkauf_wenn` ist beschrieben |
| W02 | Feste Kennungen statt Positionen, Abstand zwischen Angeboten, faire Reihenfolge. Test mit zwei Modulen in beiden Ladefolgen |
| W03 | Folgen sind Ja-Nein-Werte, gelten erst nach dem Ende, fremde Variablen zu setzen ist ein Fehler |
| W04 | `beende` schließt Aufträge und rettet das Lager. Auftrag und Tipp folgen dem zuletzt gespielten Abenteuer. Regeln für Pausen und Ausstieg |
| W05 | Bilanz zählt Fundstellen, Kämpfe und Beute. Ausbeute je Lauf zeigt der Testspieler. Keine Prüfung mit verwundeten Helden, das bleibt Handarbeit |
| W06 | Register in der Weltbibel, Grenzen im Prüfer, Fähigkeiten aus Abenteuern erst nach deren Beginn |
| W07 | Eigentümerregel, Status und Karte in der Weltbibel |
| W08 | Chronik kennt das Modul, Rückblick zeigt frühere Abenteuer mit ihrem Schlusssatz |
| W09 | Testspieler wechselt Herkunft und Klasse und zählt Enden. Abnahmeliste erweitert. Hörtest auf dem iPhone steht noch aus |
| W10 | Dauer nach Gehörtem statt Geschriebenem, Faktor „ein Drittel“ entfernt. Kalibrieren erst mit dem ersten echten Abenteuer |
| W11 | Status, Nummern, Wiedereinstieg und Pushen geregelt |
| W12 | FORMAT.md neu als Referenz mit Tabellen und Reihenfolgen. Ein Test prüft die Vollständigkeit |
| M01–M06 | Übernommen. `technik-abenteuer` ist jetzt ein vollständiges Gerüst |
| A01–A07 | Als Möglichkeiten in KONZEPT.md vermerkt, gebaut wird bei Bedarf |

## Kurzurteil

Die Anleitung taugt als Einstieg: klare Trennung zwischen Daten und Engine, ein gemeinsamer Held, tolerante Spracherkennung, faire Niederlagen, ausdrücklich optionale Folgen und kleine lauffähige Beispiele. Ich kann die Skizze ohne inhaltliche Rückfragen an den Spieler anfangen. Ein veröffentlichbares zweistündiges Abenteuer kann ich auf diesem Stand jedoch nicht ohne weitere Entscheidungen und Weltausbau verantworten.

**3 kritische, 12 wichtige, 6 mittlere Befunde; zusätzlich 7 optionale Autorenwünsche.** Kritisch = blockiert die verlässliche Veröffentlichung bzw. gefährdet den dauerhaften Spielstand; wichtig = erheblicher Einfluss auf Zusammenspiel, Fairness, Autorenarbeit oder Hörqualität; mittel = Klarstellung/Verbesserung. Die Wünsche sind kein Pflichtumfang der Engine.

Geprüft: AGENTS.md, KONZEPT.md, MODUL-ANLEITUNG.md, FORMAT.md, WELTBAU.md (Teil A und B), WELTBIBEL.md, anfragen/VORLAGE.md; ergänzend ENGINE.md, beide Technikmodule, vorhandene Weltdateien und relevante Engine-/Prüferstellen. Im lokalen Textdatei-Abbild des Ausgangscommits liefen `npm run check`, `npm run check -- --alles` (Techniktest null Fehler, null Warnungen) und `npm test` (26/26). Das Abbild enthält keine binären App-Icons; die generierte Dateiliste dient nur diesem lokalen Check und wird nicht veröffentlicht. Kein echter iPhone-Hörtest, kein zweistündiges Modul und keine neuen Regressionstests; Codebefunde sind statisch nachvollzogen. Ein grüner Techniktest ist noch kein Nachweis für eine zusammenhängende Kampagne.

## Kritisch

### K01 – Der Einstieg in die eigentliche Welt fehlt
**Fundstelle:** WELTBIBEL.md Z. 7–15; MODUL-ANLEITUNG.md Z. 21–32, 38, 76; content/spiele.yaml Z. 1–7; content/weitgrund/modul.yaml Z. 1–6.

**Problem:** Es gibt noch keinen begehbaren Ausgangspunkt, keinen gemeinsamen Händler, keine Figuren und keine echten Anschlussorte. Ich müsste als Abenteuer-Autor gleichzeitig Weltarchitekt werden oder provisorische Anschlüsse erfinden. Die Anleitung benennt den Weltausbau ausdrücklich, sagt aber nicht, wie er beauftragt, abgenommen und an den ursprünglichen Auftrag übergeben wird. Ein zweistündiges Abenteuer loszuschreiben und später einzupassen ist hier unnötiges Risiko.

**Änderung:** Ein vorgeschalteter verbindlicher Bootstrap-Auftrag: je Region ein sicherer erreichbarer Knoten, gemeinsame Treffpunkte, Rückwege, Lager, Grundversorgung, Figuren/Anschlussszenen, registriertes Spiel und dokumentierte IDs. Prüfe Startmöglichkeiten aller zwölf Heldenkombinationen sowie sichere Wege dazwischen. Bei fehlender Basis darf der Autor die Idee skizzieren, aber keine provisorischen Weltanschlüsse committen. Definiere, ob derselbe Agent mit eigenem Weltausbau-Commit fortfährt oder ein Welt-Agent beauftragt wird. Ein bestehender Weltkern ist beim Abenteuerauftrag Eingangsvoraussetzung, nicht Teil der versprochenen zwei Stunden.

### K02 – Stufenversprechen und freie Modulreihenfolge passen nicht zusammen
**Fundstelle:** KONZEPT.md Z. 109–111; MODUL-ANLEITUNG.md Z. 110, 150–166; FORMAT.md Z. 31, 214; content/technik-abenteuer/modul.yaml Z. 7–8 und 48; engine/spiel.js Z. 214–243; engine/pruefer.js Z. 136–162.

**Problem:** `[1,3]` wird als Eingangs-/Endstufe bezeichnet, tatsächlich ist der Aufhänger nur nach unten beschränkt und die Stufe wächst abhängig von bereits erworbenen EP. Ein Held auf Stufe 4 erhält mit 30 EP keinen garantierten Aufstieg, ein Held mit Rest-EP kann früher als vorgesehen aufsteigen; kurze Module mit `[1,1]` und 10 EP verursachen beim frischen Stufe-1-Helden bereits einen Aufstieg. Freie Reihenfolge ist also nur *unter freigeschalteten Modulen* möglich, und weitere Module können sich gegenseitig unabsichtlich zu leicht machen. Noch unklar: ob und wie viele Module einer Stufe parallel veröffentlicht werden sollen und welcher Fortschritt die Welt bei einem ungünstigen Spielweg tatsächlich freischaltet.

**Änderung:** Definiere `stufen: [von,bis]` ausdrücklich als Mindest-/empfohlene Eingangsstufe und Zielstufe *eines frischen Referenzhelden mit null Rest-EP*, nicht als garantierte Endstufe oder Höchststufe. Alternativ echte Stufenbereiche plus eigenes EP-Budget. Entscheide ausdrücklich: beliebige Reihenfolge unter freigeschalteten Angeboten; kein bestimmtes Abenteuer als Voraussetzung. Für jede Fortschrittsstufe mindestens einen ohne andere Module verfügbaren Übergang anbieten. Prüfe jedes Ende mit EP-Rest 0 und Schwelle minus 1, einen Held auf Mindeststufe und einen überstarken Held. Kurze Module: 0 EP bei garantiertem Nicht-Aufstieg, sonst kein solches Versprechen. Gib ein abgestuftes Kampagnenbudget und ein Muster für niedrige und hohe Einstiegsschwierigkeiten vor.

### K03 – Wiederholung, Niederlage und Belohnungen können dauerhaften Fortschritt entgleisen lassen
**Fundstelle:** MODUL-ANLEITUNG.md Z. 118, 124–126, 150–166, 205–212, 235–236; FORMAT.md Z. 121, 144, 165, 182, 187, 211–227, 264–266; engine/spiel.js Z. 436–468, 478–510, 605, 626–629, 697–746; engine/pruefer.js Z. 136–162, 178–192.

**Problem:** Nicht nur Endbelohnungen können wiederholt werden. Szeneneffekte, Weg-Effekte, Gegenstandsbenutzung und explizit ausgelöste Kämpfe sind grundsätzlich erneut aufrufbar. `beende` sperrt nicht automatisch die restlichen Effekte. Ein Szenenkampf kann nach Flucht oder Niederlage nochmals aufgerufen werden; `besiegt` verhindert nicht automatisch jeden neuen expliziten Kampf. Die Bilanz zählt Definitionen, nicht tatsächliche Wiederholbarkeit. Ein legal aussehender Datenentwurf kann EP, Gold, Gegenstände und sogar Werte unbegrenzt vermehren. `einmal: true` auf der Option, die einen notwendigen Kampf startet, kann umgekehrt den einzigen erneuten Versuch verbrauchen.

**Änderung:** Verbindliches Muster: irreversible Vergabe (EP/Gold/`gib`/`staerke`/Chronik) in einen Zustandsübergang nach Erfolg legen, vor Vergabe mit eigener Flagge sichern; Abschluss und alle Zugänge zu wiederholbaren Belohnungsszenen prüfen. Für Szenenkämpfe die Starts wiederholbar lassen und nur Erfolg/Belohnung sperren; Tod, Flucht und Speichern mittendrin testen. Wahl, Probe, Belohnung, Übergang in dieser Reihenfolge explizit dokumentieren. Eine negative Testmatrix fordert wiederholtes Betreten, Aufrufen, Benutzen, Rasten, Ablehnung, Rückkehr nach Niederlage und erneute Endversuche. Prüfer-Warnung für ungeschützte EP/Gold/Stärke-Quellen; wiederholbare, absichtlich kleine Ressourcenquellen nur nach zentral definiertem Budget.

## Wichtig

### W01 – Gemeinsame Orts-Erweiterungen sind nicht in allen Feldern bedingt möglich
**Fundstelle:** MODUL-ANLEITUNG.md Z. 116–120; FORMAT.md Z. 100, 242, 260–266, 355–373; engine/lader.js Z. 57–68; engine/spiel.js Z. 259, 388–394, 750–756.

**Problem:** Die Anleitung verspricht bedingte neue Wege, Dinge und Texte; `gegenstaende`, `waren` und `merkmale` sind jedoch einfache Listen. Ein an einen bereits besuchten Weltort angehängter Bodengegenstand kann nach materialisiertem Bodeninventar fehlen, ein unbedingter Gegenstand hingegen vor Beginn auftauchen. Bei Händlererweiterungen werden kurze Waren-IDs im Kontext des Händlers statt des ergänzenden Moduls aufgelöst. `verkauf_wenn` existiert, ist aber nicht beschrieben.

**Änderung:** Eine Erweiterungsmatrix mit zulässigen Feldern, Modulkontext, Sichtbarkeit vor/während/nach Abschluss, stabilen Referenzen und verbindlichen Beispielen. In `erweitert.figuren.waren` aktuell vollqualifizierte IDs nutzen; `verkauf_wenn` dokumentieren (Bedingung am Gegenstand). Abenteuergegenstände in gemeinsamen Orten nicht als rohe Bodenliste anhängen; über bedingte, einmalige Ding-Aktion vergeben. Unbedingte `merkmale` nur für Weltausbau. Gegebenenfalls Engine-Anfrage für bedingte dynamische Bodenfunde.

### W02 – Mehrere Module auf denselben Orten: Namen, Aufhänger und Speicherschlüssel kollidieren
**Fundstelle:** MODUL-ANLEITUNG.md Z. 39, 107–119, 223–225; FORMAT.md Z. 8, 163, 183–195, 355–373; engine/lader.js Z. 51–69; engine/spiel.js Z. 247–249, 399–430, 450–455, 571.

**Problem:** Globale Modul-IDs genügen nicht. Angefügte Dinge teilen ihren lokalen Schlüssel am Zielort, Ereignisse nutzen Ort+Ereignisname, Optionen nutzen Ort/Szene+Text und die Auswahlroutine findet den ersten identischen Text, selbst wenn dessen Bedingung nicht mehr passt. Die Engine wählt den ersten passenden Aufhänger in Ladereihenfolge, der das eigentliche Gespräch zunächst verdrängt; ein anderer Aufhänger kann direkt danach folgen, da Ablehnungspausen je Aufhänger gelten. Reihenfolge von Dateilisten wirkt auf angehängte Inhalte und indexbasierte Gegner-/Aktionsspeicher. Eine Umbenennung oder Einfügung vor bestehenden Einträgen kann alte Spielstände verändern.

**Änderung:** Für angefügte Ding-/Ereignis-IDs Modulpräfixe und für Optionsnamen und Synonyme gegenseitige Eindeutigkeit am tatsächlichen Zielort verlangen. Keine gemeinsam sichtbaren gleichen Richtungen; bei mehreren gleichnamigen Zielen eindeutige Wegnamen. Veröffentlichte IDs, Optionstexte und Reihenfolgen nicht ohne Migrationsregel ändern. Engine-seitig stabile Options-/Gegnerinstanz-/Aktionskennungen und fairen, nicht verdrängenden Gerüchteplan (z.B. globaler Gesprächscooldown, gezielte weitere Gerüchte) vorsehen. Zwei synthetische Erweiterungen an demselben Ort in beiden Ladefolgen und mit altem Spielstand testen.

### W03 – Freigegebene Folgen benötigen einen Zustandsvertrag
**Fundstelle:** KONZEPT.md Z. 111; MODUL-ANLEITUNG.md Z. 168–176; FORMAT.md Z. 33–38, 64; WELTBIBEL.md Z. 38–41; engine/spiel.js Z. 70–85; engine/pruefer.js Z. 65–70.

**Problem:** „Nicht gespielt gilt als nicht eingetreten“ ist nur mit geeigneten Defaultwerten verlässlich; `folge` liefert den aktuellen oder initialen Wert, nicht zwingend einen booleschen Abschlusszustand. Ein fehlendes, begonnenes oder beendetes positives/negatives Ergebnis darf nicht ohne weiteres gleichgesetzt werden. Beispiel: Ein noch nicht gespieltes Modul ist nicht dasselbe wie dessen ausdrückliche Ablehnung. Folgen können vor dem Ende bereits umschalten; ein später gespieltes Modul kann eine früher erzählte statische Aussage widerlegen.

**Änderung:** Öffentliche Folge mit stabiler ID, Typ, Default, Wahrheitswert/zulässigen Werten, Zeitpunkt der Festlegung, Spielbarkeit ohne Quelle und Geltung während/nach Abschluss registrieren. Standard: `false` initial, monotone positive Aussage; einen Gegenausgang separat festhalten oder mit `fertig(...)` und geprüftem Zustand kombinieren. Keine Pflicht, die Folgen eines bestimmten Moduls zu kennen oder zu verwenden; jede Variante hat neutrale Basiserzählung. Ausdrücklich verbieten, fremde Folgen zu setzen, und semantisch irreversible Aussagen im Welttext vermeiden. Test mit A→B, B→A, A laufend und A nicht geladen.

### W04 – Lebenszyklus, offene Aufträge und Ausstieg sind unterbestimmt
**Fundstelle:** MODUL-ANLEITUNG.md Z. 109, 112–126, 200–212; FORMAT.md Z. 61–63, 218–221; engine/spiel.js Z. 498–503, 698–728, 809–825.

**Problem:** Mehrere gleichzeitig aktive Abenteuer sind möglich, aber es gibt keine Autorenregel zu Zeitdruck, Pausieren, Abbrechen oder Wiedereinstieg. Ein Auftrag kann abgeschlossen sein, während weitere Teilaufträge offen bleiben. `erledigt` bedeutet nur geschlossen, auch beim schlechten Ausgang. Ein Ende kann Wege zu einem Ort sperren, an dem der Held noch steht oder dessen Lager noch sein Rückkehrpunkt ist; die Chronik allein repariert das nicht. Die Engine zeigt alle offenen Aufträge, der Tipp gilt dem zuletzt eröffneten.

**Änderung:** Definiere Teilauftrag vs. Modulzustand, optionalen Abbruch (kann später wiederaufgenommen werden oder bewusst als negatives Ende abgeschlossen), keine tickende Zeit ohne ausdrückliches unterstütztes System, Aufräummatrix aller offenen Aufträge und temporären Dinge bei jedem Ende. Sichere Rückwege immer offen; gefährdete Lager nicht entfernen, gegebenenfalls den Helden zuerst mittels terminalem `gehe` an einen sicheren Weltort führen. Jeder Pflichtschritt besitzt einen aktuellen Tipp mit Ortsbezug und einen Wiederaufnahmehinweis. Engine-Wunsch: aktuellen Auftrag wählen und getrennte Rückblicke pro Auftrag.

### W05 – Balance braucht reale Heldenprofile, nicht nur Summen und Vergleichsstufen
**Fundstelle:** MODUL-ANLEITUNG.md Z. 150–166, 238–240; KONZEPT.md Z. 64–72; FORMAT.md Z. 323–330; engine/pruefer.js Z. 136–162, 365–391; engine/kampf.js Z. 123–133.

**Problem:** Die EP-Bilanz addiert Alternativen, zählt Gegnerdefinitionen statt Begegnungen, übergeht einen Teil angehängter Effekte, Gegenstandseffekte/Verkaufserlöse und tatsächliche Laufdauer. Ein normaler Kampf wird gegen Modellhelden mit angenommener Waffe, Fähigkeit, Rüstung und ggf. Trank simuliert. Nicht berücksichtigt sind verwundete, sparsame, atypisch entwickelte und durch mehrere Module überausgerüstete Helden. Der Mindest-EP-Pfad und die reale Stärke jedes Pflichtkampfs sind deshalb nicht garantiert.

**Änderung:** In der Anleitung die Prüfergrenzen transparent machen. Für jeden autorisierten Hauptpfad eine Bilanz EP, Gold (direkt + Beute – Pflichtkäufe), garantierte Ausrüstung/Fähigkeiten und kumulierte Abnutzung; Mindest-, üblicher und Maximalpfad. Vergleiche echte Helden aller drei Kampfarten, mindestens Startausstattung bei Anfangsmodulen, keine optionalen Tränke, auch wenig Leben und gemischte Entwicklung. Pflichtkäufe nur mit garantierter kostenloser Alternative oder garantierter Finanzierung. Referenzprofile je Stufenband definieren; genaue Schwierigkeitswerte nicht aus dem Bauch festlegen.

### W06 – Dauerhafte Ausrüstung und Fähigkeiten brauchen einen gemeinsamen Katalog und Machtbudget
**Fundstelle:** KONZEPT.md Z. 48–52; MODUL-ANLEITUNG.md Z. 157–165, 184; FORMAT.md Z. 212, 216–217, 247–292; WELTBIBEL.md Z. 27–36; engine/spiel.js Z. 235–243, 518–545, 645–662; engine/pruefer.js Z. 155–159.

**Problem:** Das Waffenbonuslimit beschränkt nicht starke passive Effekte oder `staerke`. Jede kumulierende Fähigkeit bleibt erhalten. `ab_stufe` bietet Fähigkeiten aus allen geladenen Modulen bei jedem Aufstieg an, auch bevor das Modul überhaupt gefunden wurde. Seltene oder erzählerisch noch unbekannte Fähigkeiten können so zu früh erscheinen oder andere aus den nur drei Angeboten verdrängen. Die automatische Ausrüstung bewertet mehrere Eigenschaften pauschal; sie ist nicht für jeden Gegner zwingend besser. Die Weltbibel listet momentan nur Fähigkeiten außerhalb des Kampfes, nicht die dauerhaft mitgebrachten Gegenstände und Kampf-Fähigkeiten.

**Änderung:** Gemeinsames Register für dauerhafte Fähigkeit/Gegenstand (vollqualifizierte ID, Wirkung einschließlich Stärke/Passivwerten, Erwerbsbedingungen, Vergleichsstufe, vorgesehene Nutzung, Besitzhistorie). Startausrüstung und gemeinsame Gegenstände wiederverwenden. Vor Veröffentlichung pro Stufenband Grenzen für passive Werte, Schaden, Betäubung, Heilung und globale Stapelwirkung definieren; `staerke` nur als beaufsichtigte Ausnahme. `ab_stufe` nur für bewusst globale Fortschrittsangebote; geschichtsspezifische Fähigkeit via `lerne` oder ausdrückliche, spoilerfreie Freischaltbedingung. Bei späten Modulen müssen Belohnungen auch ohne größere Zahlen attraktiv sein. Dokumentieren, dass Ausrüstung mit „benutzen <Name>“ gezielt angelegt werden kann.

### W07 – Die Weltbibel schützt Kanon, aber verwaltet noch keine Konflikte und Änderungen
**Fundstelle:** MODUL-ANLEITUNG.md Z. 15–21, 182–186; WELTBIBEL.md Z. 5, 13–46; WELTBAU.md Teil B Z. 128–139, 162–174; KONZEPT.md Z. 98–100, 107.

**Problem:** Gute Faustregel, aber „dauerhaft“ und „gemeinsam“ sind nicht identisch. Lokale einmalige Figuren/Orte können nach Ende existieren und später interessant werden; sie müssen nicht vorab im Weltmodul landen. Feste/strittige Wahrheiten, geografische Nachbarschaft unterhalb von Regionen, typische Preise, Institutionen, benutzte IDs/Namen und offene Themen sind nicht organisiert. „Nur ergänzen“ konserviert Fehler oder veraltete Tabellen; mehrere Autoren können parallel widersprüchliche Tatsachen eintragen. Das gemeinsame Wiki ist kein Ersatz für die Quelleninhalte.

**Änderung:** Eigentümerregel: Weltmodul enthält gemeinsame/dauerhaft modulunabhängig verfügbare Infrastruktur; ein Abenteuer darf dauerhafte lokale Tatsachen hinterlassen, ohne dass seine Dateien zu Weltdateien werden. Spätere gemeinsame Nutzung ausdrücklich freigeben oder in einem separaten, spielstandverträglichen Weltausbau migrieren. Weltbibel als Register mit Status (Kanon / Gerücht / offene Frage / reserviert / überholt), Quelle, Gültigkeit (immer/Spielzustand), IDs und Besitzer. Ergänzend regionale Orts-/Wegekarte, gemeinsame Ökonomie und Inhaltsgrenzen. Vor dem Commit gegen aktuellen main prüfen, Namen/IDs vorab intern reservieren, Korrekturen mit explizitem Änderungsverlauf erlauben. Keine globalen Rätsel endgültig auflösen ohne separate Kanonentscheidung.

### W08 – „Was bisher geschah“ reicht für eine lange Kampagne nicht
**Fundstelle:** KONZEPT.md Z. 81; MODUL-ANLEITUNG.md Z. 178–180; FORMAT.md Z. 219; engine/spiel.js Z. 153–158, 500, 809–820.

**Problem:** Die Chronik sammelt alle Sätze, gesprochen werden beim Rückblick aber nur die letzten sechs. Mit drei bis sechs Einträgen pro Modul verschwinden wesentliche ältere Entscheidungen schnell aus dem hörbaren Rückblick, besonders bei parallelen Aufgaben. Die Wiedereinstiegsmeldung nennt den letzten globalen Moment, nicht notwendig den für das aktuelle Abenteuer relevanten.

**Änderung:** Trenne chronologisches Log, dauerhafte Entscheidungsergebnisse und knappe aktuelle Modulzusammenfassung. Aktuell bereits pro Modul einen finalen eigenständig verständlichen Ergebnissatz und nach Pausen aktualisierte Auftragstexte vorschreiben; technische Erweiterung für modulbezogene Chronik/Rückblick und kurze aktuell-relevante Auswahl. Alte, abgeschlossene Einträge nicht löschen. Gegenüber dem Spieler keine neuen Geheimnisse in automatischen Zusammenfassungen verraten.

### W09 – Abnahme muss mehr beweisen als „Bot schafft es“
**Fundstelle:** MODUL-ANLEITUNG.md Z. 67–94, 231–242; KONZEPT.md Z. 119; tools/bot.mjs Z. 15–50, 59–69; engine/pruefer.js Z. 178–192, 394–418.

**Problem:** Der Bot benutzt direkte Aktionen statt gesprochener Eingaben, Erfolg bedeutet mindestens ein erfolgreicher Lauf je Modul, nicht jedes Ende und nicht alle Klassen. Der Prüfgraph ignoriert Bedingungen, Szenenprüfungen suchen Effektnamen statt logisch alle Pfade abzulaufen. Auch die Angabe `--stufe` simuliert nur Werte/Leben der stärksten Klasse, keinen echten früheren Helden. Alte Spielstände nach einem Update, unterschiedliche Reihenfolgen, Wechsel zwischen Modulen und Bedienung ausschließlich per Ohr werden nicht gefordert.

**Änderung:** Mit Abgabe eine spoilerinterne Testmatrix pro Ende, Startkombination (mindestens alle drei Klassen und für Herkunftsvorteile alle betroffenen Herkünfte), EP-Rest, Vorbereitung, Ablehnen, Fehlschläge, Kampf-Flucht/Tod, Wiedereinstieg aus gespeichertem Zustand, fremdes Modul vorher/nachher/nicht geladen. Mindestens 20 Bot-Läufe mit Erfolgsquote statt bloß 1 Treffer; schlechte Quote untersuchen (kein blindes Mindestversprechen für beliebige Rätsel). Sprachtest mit echten deutschen Paraphrasen und keinem Bildschirm; mindestens eine reale iPhone-Hörstrecke der kritischsten Szenen, sofern verfügbar, andernfalls als offen markieren. Bestehende Techniktests um zwei kleine zusammengesetzte Zustandsfixtures erweitern; ein späteres echtes Referenzabenteuer ergänzen.

### W10 – Zwei Stunden sind keine Wortzahl, sondern eine Pfaddauer
**Fundstelle:** MODUL-ANLEITUNG.md Z. 86, 188–204; KONZEPT.md Z. 79–82; tools/bot.mjs Z. 7, 15–24, 47, 67.

**Problem:** 9.000–12.000 geschriebene Wörter sind nicht dasselbe wie tatsächlich gehörte Wörter. Bei 144 Wörtern/Minute entsprechen 12.000 gehörte Wörter allein 83 Minuten. Pausen, Kampfansagen, Eingabezeit, wiederholte Orte und Verzweigungen verändern die Dauer. Der pauschale Faktor ein Drittel aus dem wandernden Bot ist für verschiedenartige Abenteuer nicht begründet. Viel Text kann eine kurze Route verstecken, wenig Text kann ein komplexes Rätsel lange machen.

**Änderung:** Ziel ca. 100–140 Minuten für einen typischen menschlichen Erstlauf (Vorschlag), kein Zwang für jede Alternative. Planungsblatt pro Abschnitt: erwartete tatsächlich gehörte Wörter, gesprochene Aktionen, Kämpfe/Runden, Rätsel-/Nachdenkzeit, Pflicht-/optionale Pfade. Als Messmodell Wörter/individuelles Sprechtempo + Eingabezeiten + Pausen + Rätselzeit. Kurzer, mittlerer und langer Pfad protokollieren, Bot nur als technisches Vergleichssignal nutzen. Nach erstem realen Hörtest kalibrieren. Gute modulare Unterbrechungspunkte etwa alle 15–25 Minuten.

### W11 – Engine-Anfrage: fast vollständig, aber kein sauberer Übergabevertrag
**Fundstelle:** AGENTS.md Z. 9–16; KONZEPT.md Z. 113–117; MODUL-ANLEITUNG.md Z. 45–61; anfragen/VORLAGE.md Z. 5–6, 12–49; ENGINE.md Z. 33–46.

**Problem:** Die beiden Rollen sind gut getrennt und die vier Antworttypen sinnvoll. Unklar bleibt, wie der Auftraggeber den Auftrag neu startet, wenn der Agent keinen dauerhaften Kontext hat, wer bei Teilantworten den Status ändert, wie der Einwand beantwortet wird, was bei einer neuen Funktion während des Schreibens passiert und ob „nur diese Datei committen“ auch pushen bedeutet. „Eingebaut in Commit“ ist bei reinem Hinweis oder mehreren Implementierungscommits mehrdeutig.

**Änderung:** Statusschema explizit: offen → beantwortet (alle nummerierten Punkte mit Antwort und Beleg) → bei Einwand wieder offen → beantwortet → erledigt (erst nach Modulabnahme). Pro Punkt ID, unverzichtbar/optional, Akzeptanzbeispiel als Sprachdialog, Auswirkung auf bestehende Spielstände, Ersatz bei Ablehnung; Engine-Antwort mit FORMAT-Abschnitt und Test/Commit je gebautem Punkt, „entfällt“ bei bloßen Hinweisen. Version/Ausgangscommit der Skizze, Modul-ID, vorgesehener Weltausbau und Wiedereinstiegsanweisung in Teil A. Beide Agenten committen *und pushen* ihre zugelassenen Dateien; bei fehlendem Schreibzugriff wird ausschließlich das passende Artefakt übergeben. Neue Bedarfe später als neue nummerierte Punkte, sicherer Schreibstopp, alte Antworthistorie behalten. Keine separate Freigabe durch den Spieler für technische Details, solange der Auftrag dies deckt; keine Spoiler im Chat.

### W12 – FORMAT ist ein Beispiellexikon, noch kein vollständiger Autorenvertrag
**Fundstelle:** FORMAT.md Z. 7–21, 43–67, 93–105, 154–157, 176–227, 247–292, 375–378; engine/pruefer.js Z. 9–39; engine/spiel.js Z. 250–299, 456–469, 617–642, 754–756.

**Problem:** Unbekannte Felder sind Fehler, aber Pflichtfelder, Typen, Defaults, zulässige Positionen und Auswertungsreihenfolge sind vielfach nur implizit. Unterstützte Felder wie Gegenstands-/Fähigkeitssynonyme und `verkauf_wenn` stehen nicht systematisch im Format. Eine Probe führt nach `antwort` und vor `tut` aus; `tut` gilt unabhängig vom Ergebnis. `mit` ohne Verb bedeutet außer Untersuchung; `geheim` schließt Vorschläge aus, nicht jede indirekte Entdeckung. `gehe` startet Ortsereignisse, und die Reihenfolge von Weg-Effekten ist relevant. Das muss ich als Autor nicht durch Codelektüre erraten.

**Änderung:** Je Bereich verbindliche Tabelle Feld | Datentyp | Pflicht | Default | Zeitpunkt/Scope, einschließlich Wertebereiche und Interaktion zwischen Feldern (`sichtbar` vs. `wenn`, `nach` vs. `bleib`/Probe, `gehe`, statische vs. bedingte Listen). Kleinste vollständig validierte YAML-Muster für Probe mit beiden Resultaten, bedingte und einmalige Vergabe, Szenenkampf mit Sieg/Flucht, global sichtbaren und später lernbaren Vorteil, wiederaufnehmbaren Auftrag und Abschluss. Präzisiere Zustandsflags, `hat` vs. ausgerüstet, Preis/Schutz vor Verkauf: wichtige Sachen nie `beute: true`/verbrauchbar. Klarstellen, dass eine Beutemarkierung jeden solchen Gegenstand zum Sammelverkauf freigibt. Dokumentiere boolesche Literale in Bedingungen (`wahr`/`falsch`), Präzedenz und äußere YAML-Anführungszeichen. Keine neue Engine-Syntax als angeblich verfügbar darstellen.

## Mittel

### M01 – Zu starre Mengenregeln schaden dem dramaturgischen Spielraum
**Fundstelle:** MODUL-ANLEITUNG.md Z. 141–146, 190–204, 216–229, 237–241; KONZEPT.md Z. 13–16, 29–32, 76–82.

**Problem:** Feste zwei bis drei Dungeons, 25–35 Räume, 40–60 Szenen und sechs bis zehn Gegnertypen verleiten zu Füllstoff. Ein dichtes Gesprächs-/Erkundungsabenteuer kann ohne mehrere Dungeons hervorragend sein. Zwei Enden müssen nicht zwei separate Schlussszenen bedeuten; die unterschiedliche Konsequenz kann wichtiger sein. Herkunfts- und Klassenabfragen pro Modul als Anzahl können dieselbe Gruppe mehrfach bevorzugen.

**Änderung:** Mengen ausschließlich als Beispiel einer gemischten Zwei-Stunden-Struktur ausweisen. Pflicht ist abwechslungsreiche, sinnvolle Interaktion mit spürbarer Entscheidung und fairem Rückweg, nicht Kampf oder Dungeonzahl. Erlaube andere Formen (erzählorientiert, rätsellastig, sozial, Reise) bei messbarer Hörzeit und angemessenen alternativen Erfolgswegen. Abhängige Herkunftsboni benennen statt nur Treffer zählen; jede Herkunft/Klasse darf sich im Gesamtspiel gleichwertig anfühlen, ohne dass in jedem Modul alle vorkommen. Tragfähige Entscheidungen mit hörbarer Rückmeldung höher bewerten als Endenzahl.

### M02 – Hördramaturgie braucht konkrete redaktionelle Muster
**Fundstelle:** MODUL-ANLEITUNG.md Z. 214–229; FORMAT.md Z. 69–79, 96–103, 176–202; KONZEPT.md Z. 76–83.

**Problem:** Gute Basics, aber noch kein Muster für einen zusammenhängenden Spannungsbogen. Ein Raum kann korrekt benannt und trotzdem unhörbar sein, wenn erst nach vielen irrelevanten Sätzen Richtung und Interaktionswörter kommen. Wiederholte Optionen, automatische Ansagen und Kampftexte zählen zur kognitiven Last. Begriffe wie „höchstens drei bis vier Dinge“ lösen nicht das Problem von gleichzeitigem Ausgang, Figuren und Aktionen.

**Änderung:** Stilblatt mit Audio-Szenenrhythmus: Situation/Sinneseindruck → beobachtbarer Konflikt → Handlung/Frage; nach einer Entscheidung Ergebnis und neue Lage unmittelbar hörbar. Zu Beginn des Moduls aktuelles Ziel, in der Mitte regelmäßige Zwischenziele, nach längerer Pause eine kurze Erinnerung. Optionen akustisch und semantisch unterschiedlich; keine mehrfachen Negationen. Sichtbare/interaktive Elemente auch im bedingten Kurztext und bei Rückkehr korrekt einführen; gemeinsame Szenen nicht mit Ankündigung „Was möchtest du?“ und direkt darauf einer zweiten Frage überladen. Mehrere plausible Formulierungen testen; Fehler erklären, ohne Lösung vorwegzunehmen. Lange Erzählung dort erlauben, wo sie bewusst verdient ist, nicht als Pflichtauslastung.

### M03 – Die beiden existierenden Beispiele sind technische Fixtures, keine Mustermodule
**Fundstelle:** FORMAT.md Z. 3; MODUL-ANLEITUNG.md Z. 107, 124, 150, 180, 193–198, 212; content/technik-abenteuer/modul.yaml Z. 7–50, 69–82; content/technik/dinge.yaml Z. 55–68.

**Problem:** Das Testabenteuer besitzt nur einen Aufhänger, ein Ende, zwei Chroniksätze, statischen Tipp und eine Stufenangabe [1,1] trotz 10 EP. Das Gespräch des Testhändlers markiert seine letzte Option nicht `zuletzt: true`. Der Prüfer ist trotzdem grün, was für einen Techniktest in Ordnung ist, aber zur Kopiervorlage verleitet.

**Änderung:** Die Beispiele ausdrücklich „Syntax-/Funktionsbeispiele, nicht veröffentlichungsreife Qualitätsmuster“ nennen. Ein neutrales winziges Referenzfixture mit den drei Phasen Angebot–Aufgabe–Aufräumen und zwei Resultaten erstellen (ohne Weltkanon zu erweitern), einschließlich zweitem Einstieg, dynamischem Tipp, einmaliger Belohnung, qualifizierten Verweisen, Rückweg und Folgen. Autoren sollen ein separates gutes Praxisbeispiel als Gerüst nutzen können.

### M04 – Dokumentationsrollen und veraltete Abschnitte präzisieren
**Fundstelle:** AGENTS.md Z. 7–16; KONZEPT.md Z. 3, 105–119, 128–147; WELTBAU.md Teil A Z. 17–32, 61–67; MODUL-ANLEITUNG.md Z. 5, 11, 25; ENGINE.md Z. 3, 33–46.

**Problem:** Auftrag für initialen Weltbau ist erledigt, verlangt in Teil A aber keine anderen Dateien und zwei bis fünf Rückfragen. MODUL-ANLEITUNG erlaubt andere Arbeiten und höchstens fünf Fragen. Der beendete Auftrag darf nicht als neue Rollenregel gelesen werden. KONZEPT beschreibt beabsichtigte und bereits vorhandene Funktionen nebeneinander; der Statusabschnitt altert. Kommandos werden mehrfach erklärt. „Dieselben Prüfungen/Schreibregeln (Abschnitte 6 und 8)“ verweist für Weltausbau nicht auf die eigentlichen Prüfkommandos.

**Änderung:** AGENTS als Rollen-/Ablauf-Einstieg; MODUL-ANLEITUNG verbindlicher Autorenprozess, FORMAT verbindlicher ausführbarer Datenvertrag, WELTBAU Teil B maßgeblicher Kanon, WELTBIBEL neue gemeinsame Tatsachen, ENGINE intern. KONZEPT nur Ziele und begründete Entscheidungen; Wünsche ausdrücklich als nicht zugesagte Funktion markieren. Teil A historisch/abgeschlossen labeln, Rückfragen nur wenn tatsächlich benötigte Rahmendaten fehlen. Weltausbau-Referenz auf Abschnitt 3 Schritt 4 sowie angepasste eigene Checkliste korrigieren. Widerspruch zwischen vorgesehenen herkunfts-/klassenabhängigen Startpunkten und den noch fehlenden konkreten Startregeln als offene Implementierungsentscheidung ausweisen.

### M05 – Übergabe- und Testumgebung: kleine vollständige Anleitung fehlt
**Fundstelle:** AGENTS.md Z. 19–23; MODUL-ANLEITUNG.md Z. 67–94, 242; tools/pruefen.mjs Z. 6–19; tools/dateien.mjs Z. 1–15; content/spiele.yaml Z. 1–7.

**Problem:** `content/spiele.yaml` und `dateien.js` müssen geändert werden dürfen, obwohl andere Module unantastbar bleiben. Prüfer kann eine falsche Spiel-ID bzw. ein nicht registriertes Modul als nicht geprüft melden, ohne Fehlerstatus für diese Situation. Node-Anforderung, Push-Regel und sichere Arbeitsfolge fehlen. Unklar, ob README, Engine oder Weltbibel zu bearbeiten sind, wenn nur Dokumentationsmetadaten angepasst werden.

**Änderung:** Erlaubte Dateien/Änderungen pro Auftrag explizit auflisten: eigener Modulordner; nur Moduleintrag in spiele.yaml; additive Weltbibel; generierte dateien.js; ggf. eigene Anfrage. Ein separater Weltausbau darf die im Auftrag freigegebenen Weltdateien ändern. Prüferausgabe muss das konkrete Spiel und Modul tatsächlich enthalten. Setup mit getesteter Node-Version, Startkommando, Testbefehlen und `git diff --stat`/gezieltem Staging, Rebase-/Konfliktregel, Push, Fallback ohne Schreibzugriff. Vor Übergabe die generierte Offline-Liste kontrollieren. Für reine Dokumentationsreviews gilt der konkrete Auftrag, also keine generierte Datei mitcommitten.

### M06 – Fortgeschrittene Regelgrenzen und Begriffe fehlen
**Fundstelle:** KONZEPT.md Z. 29–32, 48–52, 69–72; WELTBAU.md Teil B Z. 90–92, 170–174; FORMAT.md Z. 202, 257–258, 279–292, 306–311; engine/kampf.js Z. 8–29, 100–133; engine/spiel.js Z. 723–728.

**Problem:** Ich muss erraten, was „freies“ Eigenschafts-Tag, Schutz, Widerstand und Stärke konkret bewirken, wie Wiederkehr erzählerisch zu deuten ist, und wie groß die Spielstärke nichtmagischer bzw. magischer Figuren sein darf. Die Welt setzt seltene Magie und bewusst keine Wiedererweckung als Kanon; der Spieler kann in der Engine kampfunfähig werden und am Lager mit vollem Leben aufwachen. Das muss konsistent erzählt werden, nicht als automatisch verfügbare Fähigkeit in der Welt. Probe-Schwierigkeiten sollten Team-weit denselben Begriffen entsprechen.

**Änderung:** Gemeinsame Tabelle erlaubter/registrierter Eigenschafts-Tags (mit Matching-Regeln), Erläuterung der Kampfbedeutung und konkreten Würfelwahrscheinlichkeiten, empfohlene Werte und Ober-/Untergrenzen. Die Probe 2W6 + Wert + ggf. 2 schriftlich anhand niedriger/mittlerer/hoher Werte erläutern. Keine verpflichtenden Proben mit unmöglichem Ausgang. Niederlage als Spielregel und nicht als zwingender kanonischer Tod beschreiben; Heilung außerhalb von Kämpfen, Schadenminimum, Fluchtfolgen, verfügbare Kampfarten und automatischer Sieg ins FORMAT aufnehmen. Eine gemeinsame Begriffsliste für Magie und Alltagsfähigkeiten in der Weltbibel pflegen, ohne Geheimnisse vorzeitig festzulegen.

## Optionale Autorenwünsche – was ich gern schreiben könnte

Die folgenden Wünsche sind keine Feststellung, dass HFE diese Funktionen heute schon besitzt, und auch keine Forderung, die Engine vor dem ersten Abenteuer zu überladen. Vor einer Umsetzung gilt der Anfrageprozess. Priorisiert nach Nutzen für Sprache und wiederverwendbare Module; konkrete Handlung und Welt bleiben offen.

| Wunsch | Warum er das Schreiben verbessert | Vorschlag/Abgrenzung |
|---|---|---|
| A01 – Hinweise und Wissen als eigene Ressource | Ich möchte Rätsel und Nachforschungen nicht immer über Gegenstände oder unübersichtliche lokale Variablen abbilden. | **Sehr hoher Nutzen.** Kleines Konzept für gefundene Hinweise (stabile ID, Kurzfassung, optionaler Bezug zum Auftrag) und „Welche Hinweise habe ich?“. Bereits heute sind einfache Zustände und Tipps mit Variablen möglich; ein echtes wiederholbares Wissensregister wäre neu. Keine automatische Auflösung. |
| A02 – Reaktive Dialoge und Beziehungen | Gespräche könnten unterschiedliche Einstellungen, freiwillige Zugeständnisse oder blinde Flecken widerspiegeln, ohne dass ich jede Figur in viele parallele Szenen kopiere. | **Hoch.** Lokale Haltungen sind mit Variablen, bedingten Texten und Optionen möglich. Zuerst ein dokumentiertes Muster für wiederkehrende Gespräche/Fragen und freiwillige Vertrauensvorteile; erst bei Bedarf standardisierte Beziehungstypen, keine globalen Moral-/Rufpunkte erzwingen. |
| A03 – Nichtkampf-Fortschritt und Entdeckungen | Ich möchte Erkundung, kluge Beobachtung, Überzeugung und Rätsel ähnlich befriedigend machen wie einen Sieg. | **Hoch.** Vorhandene `ep`, `lerne`, Proben und bedingte Optionen nutzen. Autorentabelle für sinnvolle alternative EP-Erträge und bleibende, interessante nichtnumerische Vorteile. Später ggf. systematische Hinweise für bestimmte Fähigkeiten ohne Pflichtpfad. |
| A04 – Rätsel, deren Bedienung nicht aus Menü-Raten besteht | Ich möchte, dass man eine kurze frei gesprochene Lösung ausprobiert, statt die Antwort aus drei vorgegebenen Optionen abzulesen. | **Hoch.** Aktuell sind benannte Dinge, Werkzeughandlungen, Optionen und Synonyme verfügbar. Für offene Antworten eine begrenzte, deklarative Antwortprüfung mit mehreren akzeptierten Formulierungen, sauberer Fehlermeldung, Hilfe, Wiederholung und garantiertem Alternativweg erwägen. Kein freies KI-Gespräch nötig. |
| A05 – Lebendige Zustände und reversible Ortsveränderungen | Ich möchte, dass ein Ort abhängig vom Fortschritt sichtbar anders ist, Figuren kommen und gehen, und die Welt mich später wiedererkennt. | **Mittel.** Bedingte Texte, Figuren, Dinge und Wege sind schon vorhanden. Fehlende bedingte dynamische Funde und klare persistente Weltzustände zuerst beheben (W01/W03). Optional deklarative lokale Phasen/Tagzeiten, ohne Echtzeitdruck oder globale Änderungen, die andere Module brechen. |
| A06 – Dramatische Herausforderungen jenseits eines Zweikampfs | Ich möchte mehrstufige Gefahr, Umgehung, Verhandlung oder Schutzaufgaben darstellen können, ohne einen Boss als einzigen dramaturgischen Höhepunkt zu brauchen. | **Mittel.** Heute über kurze Szenen, Proben, Wegentscheidungen und bekannte Kampfflächen bauen; als wiederverwendbare Mechanik ggf. begrenzte Fortschritts-/Risikoanzeige mit scheiterbaren, aber nicht blockierenden Folgen. Begleiter oder gruppenweite Kämpfe nur nach eigenem Konzept, nicht als erste Pflichtfunktion. |
| A07 – Inszenierung fürs Ohr | Beim Schreiben möchte ich gezielt Spannungspausen, markante Stimmungen und klar erkennbare Sprecher nutzen, ohne dauernde Textetiketten oder Effekte zu stapeln. | **Mittel.** Absätze und klare Sprecherzuschreibung sind vorhanden; optionale deklarative Sprechpause, unterschiedlich erkennbare Sprecher oder kurze nichtsprachliche Signale könnten helfen, wenn sie browserseitig funktionieren. Kein akustisches Signal als alleiniger Lösungshinweis; alles muss ohne Zusatzton verständlich bleiben. |

## Direkte Antworten auf den Auftrag

1. **Loslegen?** Skizze ja, spielbares Modul nein: K01–K03. Ich würde Stufen, Art des Abenteuers, verfügbare Kanonlücken, erwarteten Spielerpfad und Testprofile derzeit teilweise festlegen müssen. Für eine Überraschungsgeschichte ist das Meiste eine Autorenentscheidung; nur fehlender Auftragsrahmen oder technische/Kanon-Voraussetzungen müssen intern geklärt werden. Keine Handlung mit dem Spieler absprechen.
2. **Einfügung?** Prinzipien sind gut. Eigentümerschaft und konkrete Erweiterungen müssen W01, W02, W07 entsprechend präzisiert werden.
3. **Held?** Die unveränderte Identität ist gut definiert, aber globale EP, Fähigkeitsangebot, kumulierende Stärke, Folgen, parallele Aufträge und Chronik benötigen K02, K03 und W02–W08. Beliebige Reihenfolge bedeutet nicht zwingend beliebige Stufe.
4. **Engine-Anfrage?** Rollen und Antworttypen sind klar; Zustandsübergänge und Wiederaufnahme fehlen (W11). Die Autorenseite muss nicht die Engine selbst nachbauen.
5. **Hörqualität und Autorenfreiheit?** Sehr gute Grundideen; technische Prüfbarkeit, echte Dauer und akustische Dramaturgie stärken (W09–W10, M01–M03, Autorenwünsche). Genre-agnostische Mechaniken sind sinnvoller als viele spezielle Funktionen.
6. **Widersprüche und Redundanzen?** K02, W01, W12, M03–M06. Rollen/Ursprungsauftrag abgrenzen, Format und tatsächliches Verhalten synchronisieren, Konzept nicht als zweiten technischen Vertrag pflegen.

**Empfohlene Reihenfolge:** Zuerst Weltgrundlage, Stufenvertrag und wiederholungssichere Zustandsübergänge. Danach Erweiterungsvertrag, Helden-/Folgenregister und Abnahmematrix. Erst dann ein einziges echtes Referenzabenteuer autorisieren, hörend testen und die Richtwerte kalibrieren. Die optionalen Autorenwünsche jeweils erst nach dem tatsächlichen Bedarf dieses Prozesses bewerten; kein unnötiger Engine-Ausbau auf Vorrat.
