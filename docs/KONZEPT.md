# HFE – High Fantasy Engine: Konzept

Stand: Entwurf, noch nicht freigegeben. Dieses Dokument verrät nichts über die Geschichte.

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
- **Weltbibel:** Regeln der Welt, Karte, Figuren, Tonfall.
- **Schreibregeln fürs Hören:** kurze Sätze, gut erkennbare Namen, keine ähnlich klingenden Namen am selben Ort.

Der Prüfer warnt unter anderem bei toten Verweisen, Sackgassen, unerreichbaren Orten und verwechselbaren Namen. Ein Testspieler-Programm spielt jedes Abenteuer automatisch durch.

## 7. Technik und Veröffentlichung

- JavaScript ohne Framework, als Web-App (PWA) für den Homescreen, nach dem ersten Laden offline spielbar.
- Code im öffentlichen Repository HFE, veröffentlicht über GitHub Pages.
- Spielstände werden automatisch auf dem Gerät gespeichert.
- Mac und Linux: als App aus dem Browser installierbar. Echte Installationsdateien wären später mit Tauri möglich.

## 8. Umfang der ersten Version

1. Engine mit Sprachsteuerung
2. Weltmodul mit Stadt und Umland
3. Ein Hauptabenteuer mit rund zwei Stunden Spielzeit
4. Ein kurzes zweites Abenteuer als Beweis, dass Module und Aufhänger funktionieren
5. Anleitungen für Agenten, Prüfer und automatische Tests

## 9. Offene Entscheidungen

| Nr. | Frage | Vorschlag |
|---|---|---|
| 1 | Wie laufen Kämpfe ab? | Kurz, mit Würfeln, zwei bis vier Runden. Die Engine würfelt und rechnet. |
| 2 | Wer ist der Held? | Am Anfang eine Frage zur Herkunft, die Stärken und Startausrüstung bestimmt. |
| 3 | Welcher Ton? | Abenteuerlich und geheimnisvoll, mit etwas Humor, nicht grausam. |

## 10. Risiko

Es ist unsicher, ob iOS die Spracherkennung auch in einer App vom Homescreen erlaubt und ob das Mikrofon nach dem Vorlesen ohne Tippen angeht. Das lässt sich nur auf dem iPhone testen. Falls nicht, läuft das Spiel im normalen Safari-Tab oder mit dem Diktierknopf der Tastatur.
