# HFE – High Fantasy Engine: Konzept

Stand: Entwurf, noch nicht freigegeben.

**Abgrenzung:** Hier entstehen nur die Engine und die Anleitungen. Welt, Geschichte und Abenteuer schreiben später andere Agenten.

## 1. Was es wird

Ein deutsches Text-Adventure zum Hören und Sprechen, gedacht für unterwegs auf dem iPhone. Dahinter steht eine wiederverwendbare Engine: Welt und Abenteuer sind eigene Module aus Textdateien, die ein Agent nach Anleitung schreiben kann.

Zum Spielen braucht es keine KI, keinen API-Key und keinen Server.

## 2. Spielgefühl

- **High Fantasy, offene Welt**, im Stil von Sandbox-Spielbüchern.
- **Zwei Arten der Bewegung:** An großen Orten wählst du aus vorgelesenen Möglichkeiten. In Höhlen und Gebäuden gehst du frei von Raum zu Raum.
- **Nahtlose Abenteuer:** Du läufst durch die Welt, besuchst Städte, rüstest dich aus. Aufhänger wie Gerüchte, Begegnungen oder Funde ziehen dich in ein Abenteuer, ohne Ladebildschirm oder Ansage.
- **Ein Held für alles:** Werte, Ausrüstung und Folgen deiner Entscheidungen wandern von Abenteuer zu Abenteuer mit.

### Keine Sackgassen

- Gefährliche Gebiete werden deutlich angekündigt.
- Aus jedem Kampf kann man fliehen.
- Wer stirbt, wacht am letzten Lagerplatz auf und verliert nichts.
- Fortschritt kommt vor allem durch Fähigkeiten und Gegenstände, die neue Wege öffnen, weniger durch hohe Zahlen.

### Kampf mit Würfeln

Entschieden: Kämpfe laufen mit Würfeln. Die Einzelheiten sind ein Vorschlag, bewusst einfach gehalten.

- **Kurz:** etwa zwei bis vier Runden. Die Engine würfelt und rechnet, du hörst nur das Ergebnis.
- **Eine Runde:** Du wählst angreifen, eine Fähigkeit oder einen Gegenstand einsetzen, oder fliehen. Danach ist der Gegner dran.
- **Drei Werte:** Kraft für Treffer, Geschick zum Ausweichen, Geist für Fähigkeiten. Bei jedem Stufenaufstieg wählst du, welcher Wert steigt.
- **Vorbereitung zählt:** Gegner können Schwächen haben. Der passende Gegenstand oder die passende Fähigkeit macht den Kampf deutlich leichter.
- **Faire Warnung:** Ist ein Gegner überlegen, sagt die Engine das vor der ersten Runde.
- **Austauschbar gebaut:** Das Kampfsystem ist ein eigener Baustein der Engine, damit später ein anderes möglich ist (siehe Abschnitt 11).

## 3. Sprache

- **Vorlesen und Zuhören** über die eingebauten Funktionen des Browsers, ohne Zusatzkosten.
- **Für unterwegs:** höchstens drei Möglichkeiten auf einmal, immer nur eine Frage.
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

## 6. Anleitungen für Agenten

Im Repository liegen Markdown-Dateien, mit denen ein Agent ohne Rückfragen ein neues Abenteuer schreiben kann:

- **Einstieg:** Arbeitsablauf und Regeln.
- **Format:** alle Felder mit Beispielen.
- **Weltbibel:** eine leere Vorlage für Regeln der Welt, Karte, Figuren und Tonfall. Die Story-Agenten füllen sie und halten sie aktuell.
- **Aufbau eines Abenteuers:** Umfang planen (Richtwert zwei Stunden), Aufhänger setzen, offene Reihenfolge, keine Sackgassen, faire Gefahren.
- **Schreibregeln fürs Hören:** kurze Sätze, gut erkennbare Namen, keine ähnlich klingenden Namen am selben Ort.

Der Prüfer warnt unter anderem bei toten Verweisen, Sackgassen, unerreichbaren Orten und verwechselbaren Namen. Ein Testspieler-Programm spielt jedes Abenteuer automatisch durch.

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

## 9. Offene Entscheidungen

| Nr. | Frage | Vorschlag |
|---|---|---|
| 1 | Wie entsteht der Held? | Eine Frage zur Herkunft am Anfang bestimmt Stärken und Startausrüstung. Die Inhalte liefert das Weltmodul. |

## 10. Risiko

Es ist unsicher, ob iOS die Spracherkennung auch in einer App vom Homescreen erlaubt und ob das Mikrofon nach dem Vorlesen ohne Tippen angeht. Das lässt sich nur auf dem iPhone testen. Falls nicht, läuft das Spiel im normalen Safari-Tab oder mit dem Diktierknopf der Tastatur.

## 11. Optionen für die Zukunft

Nicht Teil der ersten Version.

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
