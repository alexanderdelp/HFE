# HFE – High Fantasy Engine: Konzept

**Abgrenzung:** Hier entstehen nur die Engine und die Anleitungen. Welt, Geschichte und Abenteuer schreiben später andere Agenten.

## 1. Was es wird

Ein deutsches Text-Adventure zum Hören und Sprechen, gedacht für unterwegs auf dem iPhone. Dahinter steht eine wiederverwendbare Engine: Welt und Abenteuer sind eigene Module aus Textdateien, die ein Agent nach Anleitung schreiben kann.

Zum Spielen braucht es keine KI, keinen API-Key und keinen Server.

## 2. Spielgefühl

- **High Fantasy, offene Welt**, im Stil von Sandbox-Spielbüchern.
- **Zwei Arten der Bewegung:** An großen Orten wählst du aus vorgelesenen Möglichkeiten. In Höhlen und Gebäuden gehst du frei von Raum zu Raum.
- **Nahtlose Abenteuer:** Du läufst durch die Welt, besuchst Städte, rüstest dich aus. Aufhänger wie Gerüchte, Begegnungen oder Funde ziehen dich in ein Abenteuer, ohne Ladebildschirm oder Ansage.
- **Ein Held für alles:** Werte, Ausrüstung und Folgen deiner Entscheidungen wandern von Abenteuer zu Abenteuer mit.

### Der Held am Anfang

Entschieden: Das Spiel fragt zu Beginn nach der Herkunft und leitet daraus zusammen mit einer Klasse den Startpunkt des Helden ab.

- **Herkunft:** woher der Held kommt, mit kleinem Vorteil und Anknüpfungspunkten in der Welt.
- **Klasse:** was er gelernt hat. Sie bestimmt die bevorzugte Kampfart und die Startausrüstung.
- **Zwei kurze Fragen**, danach geht es los.
- Die Herkünfte und Klassen stammen aus dem Weltbau in [WELTBAU.md](WELTBAU.md).

### Keine Sackgassen

- Gefährliche Gebiete werden deutlich angekündigt.
- Aus jedem Kampf kann man fliehen.
- Wer stirbt, wacht am letzten Lagerplatz auf und verliert nichts.
- Fortschritt kommt vor allem durch Fähigkeiten und Gegenstände, die neue Wege öffnen, weniger durch hohe Zahlen.

### Kampf mit Würfeln

**Vorgaben:** Nahkampf, Fernkampf und Magie. Neue Fähigkeiten kommen im Lauf des Spiels dazu. Ausrüstung und Fähigkeiten machen einen spürbaren Unterschied. Im Kampf gibt es trotzdem nur wenige Möglichkeiten. Kämpfe gehen flott und sind nicht von Anfang an tödlich.

**Leitgedanke:** Die Tiefe steckt in der Vorbereitung, nicht in der Bedienung.

#### Was den Helden ausmacht

| Kampfart | Wert | Besonderheit |
|---|---|---|
| Nahkampf | Kraft | Macht den meisten Schaden und kann Schläge abwehren. |
| Fernkampf | Geschick | Trifft als Erster, bevor der Gegner heran ist. |
| Magie | Geist | Durchdringt Rüstung und nutzt Schwächen am besten aus. |

- **Mischen ist erlaubt:** Herkunft und Klasse bestimmen nur den Startpunkt. Später kann der Held alle Kampfarten lernen.
- **Ausrüstung:** je ein Platz für Nahkampfwaffe, Fernkampfwaffe, Zauberfokus, Rüstung und Schmuck. Stücke haben einen Bonus und manche eine Eigenschaft, etwa Feuer oder Schutz vor Gift.
- **Aktive Fähigkeiten:** starke Aktionen, je einmal pro Kampf. So muss man keine Mana-Punkte im Kopf behalten.
- **Passive Fähigkeiten:** wirken von selbst, etwa ein zusätzlicher erster Schuss oder besseres Abwehren.
- **Woher neue Fähigkeiten kommen:** Stufenaufstieg, Lehrmeister, Funde und Belohnungen. Beim Aufstieg wählst du eine von drei Verbesserungen, entweder einen Wert oder eine Fähigkeit.

#### Was du im Kampf sagst

Immer höchstens drei Möglichkeiten:

1. **Angreifen:** Die Engine nimmt die Kampfart, die gegen diesen Gegner am besten passt.
2. **Die passendste Fähigkeit oder der passendste Gegenstand:** Die Engine schlägt eine Sache vor, bei wenig Leben zum Beispiel den Heiltrank.
3. **Fliehen.**

Wer mehr will, nennt eine Fähigkeit oder Kampfart einfach beim Namen, etwa „Feuerball“ oder „mit dem Bogen“. Nötig ist das nie.

#### Tempo und Fairness

- **Normale Kämpfe** dauern zwei bis vier Runden, große Gegner höchstens etwa sechs. Jede Runde wird in ein bis zwei Sätzen erzählt.
- **Klar unterlegene Gegner** erledigt der Held in einem Zug, ohne Rundenfolge.
- **Sanfter Einstieg:** Die ersten Gegner sind auch ohne besondere Ausrüstung gut zu schaffen.
- **Verschnaufen:** Nach jedem Sieg kommt ein Teil des Lebens zurück.
- **Faire Warnung:** Ist ein Gegner überlegen, sagt die Engine das vor der ersten Runde.
- **Vorbereitung zählt:** Gegner haben Eigenschaften wie gepanzert oder fliegend und oft eine Schwäche, die sich vorher herausfinden lässt.
- **Automatisch geprüft:** Der Prüfer spielt jeden Kampf viele Male durch und warnt bei zu harten Gegnern. Richtwerte für die Siegchance: Anfangsgegner mindestens 95 Prozent, normale Gegner 85 Prozent, große Gegner 65 Prozent, mit guter Vorbereitung deutlich mehr.

**Austauschbar gebaut:** Das Kampfsystem ist ein eigener Baustein der Engine, damit später ein anderes möglich ist (siehe Abschnitt 11).

## 3. Sprache

- **Vorlesen und Zuhören** über die eingebauten Funktionen des Browsers, ohne Zusatzkosten.
- **Für unterwegs:** immer nur eine Frage, und alle Möglichkeiten werden am Stück vorgelesen. Deshalb sollen es wenige sein, am besten drei bis vier.
- **Bildschirm:** Er zeigt nur Knöpfe, und zwar alle auf einmal, vor allem im Querformat. Der vorgelesene Text ist ausgeblendet und lässt sich im Menü einschalten.
- **Lange Erzähltexte sind erlaubt**, mit kurzer Pause nach jedem Absatz. Als Einstellung gibt es Häppchen, die auf „weiter“ warten.
- **Jederzeit möglich:** nochmal, wo bin ich, was kann ich tun, Rucksack, Charakter, Auftrag, Tipp, was bisher geschah.
- **Tolerantes Verstehen steckt in der Engine:** „zwei“, „zur Taverne“ und „ich geh in die Taverne“ führen zum selben Ziel. Ein Abenteuer nennt nur Namen und bei Bedarf Synonyme.
- **Ersatzweg:** Alles geht auch per Tippen oder Texteingabe.

## 4. Aufbau der Engine

| Teil | Aufgabe |
|---|---|
| Kern | Welt, Spielstand und Aktionen. Kennt weder Bildschirm noch Sprache. |
| Darstellung | Heute Vorlesen, Spracheingabe und Text. Austauschbar. |
| Module | Welt und Abenteuer als YAML-Dateien. |
| Prüfer | Findet Fehler in Modulen, bevor sie im Spiel landen. |

Weil jede Eingabe zur selben Aktion wird, zum Beispiel „untersuche Truhe“, lassen sich später Bilder und Point-and-Click ergänzen. Orte bekommen dann zusätzlich ein Bild und anklickbare Bereiche. Bestehende Abenteuer bleiben gültig.

## 5. Module

- **Weltmodul:** Regionen, Städte, Völker, Geschichte, gemeinsame Figuren und Gegenstände.
- **Abenteuermodul:** ein eigener Ordner mit Orten, Szenen, Figuren, Gegnern, Gegenständen und Aufhängern.
- Abenteuer dürfen die Welt **erweitern, aber nie überschreiben**. So kommen sie sich nicht in die Quere.
- **Eigenes YAML-Format** statt Ink oder Inform: Keine der Erzählsprachen deckt Spielbuch, begehbare Räume und deutsche Sprachsteuerung zusammen ab.

## 6. Module von Agenten schreiben lassen

Ein Agent bekommt [MODUL-ANLEITUNG.md](MODUL-ANLEITUNG.md) und schreibt damit ein Abenteuer. Den verbindlichen Ablauf und alle Richtwerte regelt nur sie. Die Gründe dahinter:

- **In die Welt einfügen:** Abenteuer hängen sich über Gerüchte und Begegnungen an vorhandene Orte. Deshalb kommt der [Weltausbau](WELTAUSBAU.md) immer zuerst.
- **Ein Held über alle Module:** Nichts Mitgebrachtes wird weggenommen, nichts wird vorausgesetzt. Jedes Abenteuer nennt die Stufe, ab der es geeignet ist. Darunter ist die Reihenfolge frei.
- **Folgen:** Ein Abenteuer gibt wichtige Entscheidungen frei, andere greifen sie auf. Keines setzt ein anderes voraus.
- **Robust statt streng:** Was die Engine selbst absichern kann, muss kein Autor beachten. Belohnungen zahlt sie nur einmal aus, zwei Abenteuer am selben Ort hält sie auseinander.
- **Lernen über die Module hinweg:** Was sich bewährt, sammeln die Autoren in [ERFAHRUNGEN.md](ERFAHRUNGEN.md). Bestätigt es sich mehrfach, wird es Teil der Anleitung.
- **Fehlt eine Funktion**, legt der Modul-Agent Idee und Bedarf als Anfrage ab und hält an. Der Engine-Agent prüft und antwortet, erst dann wird geschrieben.

## 7. Technik und Veröffentlichung

- JavaScript ohne Framework, als Web-App (PWA) für den Homescreen, nach dem ersten Laden offline spielbar.
- Code im öffentlichen Repository HFE, veröffentlicht über GitHub Pages.
- Spielstände werden automatisch auf dem Gerät gespeichert.
- Mac und Linux: als App aus dem Browser installierbar. Echte Installationsdateien wären später mit Tauri möglich.

## 8. Umfang der ersten Version

1. Engine mit Sprachsteuerung und Web-App
2. Dateiformat für Welt- und Abenteuermodule
3. Anleitungen für die Story-Agenten
4. Prüfer, Testspieler-Programm und automatische Tests
5. Ein winziges technisches Testmodul („Raum A“, „Schalter B“), nur um die Engine zu prüfen und die Sprachsteuerung auf dem iPhone auszuprobieren

**Nicht dabei:** Welt, Geschichte, Figuren und spielbare Abenteuer.

## 9. Stand

- **Fertig:** Engine, Web-App, Prüfer, Testspieler, Technikmodule, Charaktererstellung und die Anleitungen, einmal unabhängig geprüft ([REVIEW.md](REVIEW.md)).
- **Fertig:** der erste Weltausbau.
- **Als Nächstes:** Test auf dem iPhone und ein erstes Abenteuer, an dem sich die Richtwerte beweisen müssen.

## 10. Risiko

Es ist unsicher, ob iOS die Spracherkennung auch in einer App vom Homescreen erlaubt und ob das Mikrofon nach dem Vorlesen ohne Tippen angeht. Das lässt sich nur auf dem iPhone testen. Falls nicht, läuft das Spiel im normalen Safari-Tab oder mit dem Diktierknopf der Tastatur.

## 11. Optionen für die Zukunft

Nicht Teil der ersten Version und nicht zugesagt. Gebaut wird etwas davon erst, wenn ein Abenteuer es wirklich braucht.

### Wünsche aus dem Review

Ausführlich in [REVIEW.md](REVIEW.md), A01 bis A07. Vieles geht schon mit Variablen und bedingten Texten. Die Autoren kennen die Liste aus der MODUL-ANLEITUNG und können etwas davon anfragen.

- **Hinweise sammeln** und auf „welche Hinweise habe ich“ vorlesen lassen
- **Haltung von Figuren**, die sich merkt, wie man mit ihnen umgeht
- **Mehrstufige Herausforderungen** ohne Kampf, etwa eine Verfolgung oder Verhandlung
- **Tageszeiten** und andere Zustände, die Orte verändern
- **Pausen, Stimmen und Geräusche** gezielt einsetzen

### Bessere Stimmen (in Arbeit, noch nicht gebaut)

Hörproben liegen unter `stimmen/`. Noch offen sind die Wahl der Stimme und die Frage, ob das iPhone nach einer Aufnahme zuverlässig weiter zuhört (Technikprobe auf derselben Seite).

- **Aufnahmen vorab erzeugen oder auf dem iPhone sprechen lassen:** Empfohlen sind fertige Aufnahmen, die die App im Voraus lädt. Dann gibt es keine Wartezeit, und das iPhone muss kein Sprachmodell im Speicher halten. Sätze mit wechselnden Zahlen brauchen eine eigene Lösung. Fehlt eine Aufnahme, spricht die eingebaute Stimme.
- **Eigene Stimme je Figur:** Eine Figur bekommt Angaben zu Geschlecht und Alter, auf Wunsch auch zu Klang und Tempo. Das Format dafür steht schon (`stimme` in FORMAT.md). Daraus ergibt sich die Gruppe passender Stimmen. Welche davon sie bekommt und wie Höhe und Tempo leicht abweichen, wird fest aus ihrer ID berechnet. Dieselbe Figur klingt so in jedem Modul und nach jedem Neustart gleich.
- **Nachhelfen:** Klingen zwei Figuren zu ähnlich, wählt `variante` eine andere Stimme aus derselben Gruppe. Später soll der Prüfer solche Paare am selben Ort melden.
- **Wer spricht:** Nur wörtliche Rede in „…“ bekommt die Stimme der Figur, alles andere spricht der Erzähler. Sprechen mehrere in einer Szene, steht `@id` am Anfang der Rede.

### Kampf mit Karten statt Würfeln

Zurückgestellt, weil es in der Tiefe komplex ist und viel Feinabstimmung braucht. Die Idee: ein erweitertes Stein-Schere-Papier mit Karten, die zufällig gezogen werden, und einem Deck, das nach und nach wächst. Ganz entfernt angelehnt an Slay the Spire. Erste Überlegungen dazu:

- **Drei Kartenarten:** Wucht schlägt Finte, Finte schlägt Abwehr, Abwehr schlägt Wucht.
- **Eine Runde:** Die Engine zieht drei Karten und liest sie vor. Du spielst eine, der Gegner spielt seine.
    - Gewonnen: Deine Karte wirkt voll, die des Gegners verpufft.
    - Gleiche Art: Beide wirken halb.
    - Verloren: Nur die Karte des Gegners wirkt.
- **Die Erweiterung:** Karten haben eine Stärke und manche einen Zusatzeffekt, etwa heilen, eine Karte mehr ziehen oder die nächste Karte verstärken.
- **Kein reines Raten:** Der Gegner lässt vorher anklingen, was er vorhat. Jeder Gegner hat eigene Gewohnheiten, die man lernen kann.
- **Kein Pech ohne Ausweg:** Unter den drei Karten sind immer mindestens zwei Arten, solange das Deck es hergibt. Fliehen geht jederzeit.
- **Das Deck wächst:** Du beginnst mit wenigen einfachen Karten. Nach Siegen wählst du eine von drei neuen oder verzichtest. Karten gibt es auch durch Ausrüstung, Fähigkeiten, Händler und Funde. Am Lagerplatz kannst du Karten ablegen.
- **Fürs Ohr gemacht:** Karten haben kurze, klar unterscheidbare Namen und höchstens einen Zusatzeffekt. Vorgelesen wird zum Beispiel: „Eins: Hammerschlag, Wucht drei.“ Ein Kampf dauert etwa drei bis sechs Runden.
- **Für Story-Agenten:** Karten und Gegner sind Daten im Modul. Die Regeln stecken in der Engine, der Prüfer simuliert Kämpfe und warnt vor unfairen Gegnern.
