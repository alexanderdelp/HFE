# Auftrag: Die Welt ausbauen

Für Agenten, die gemeinsame Orte und Figuren im Weltmodul `content/weitgrund/` anlegen. Abenteuer entstehen hier nicht.

**Lies in dieser Reihenfolge:** [GESCHMACK.md](GESCHMACK.md), Abschnitt 4 von [AUTOR.md](AUTOR.md), Abschnitte 1, 2, 5 und 8 der [MODUL-ANLEITUNG.md](MODUL-ANLEITUNG.md), Teil B von [WELTBAU.md](WELTBAU.md), [WELTBIBEL.md](WELTBIBEL.md), [ERFAHRUNGEN.md](ERFAHRUNGEN.md), dann [FORMAT.md](FORMAT.md).

**Der Auftraggeber ist der Spieler.** Kein Wort über Orte, Figuren oder Geheimnisse, weder im Chat noch in Commit-Nachrichten. Rückfragen sind in der Regel unnötig, seine Wünsche stehen in WELTBAU.md, Teil B, Abschnitt 1.

## 1. Der erste Weltausbau

Er schafft die Grundlage, ohne die kein Abenteuer angeschlossen werden kann. Danach soll man durch die ganze Welt reisen, sich ausrüsten und mit Leuten reden können. **Lieber klein und lebendig als groß und leer.**

### Was entstehen soll

| Was | Umfang |
|---|---|
| **Ein sicherer Hauptort je Region** | Siedlung mit drei bis fünf Unterorten, darunter ein Treffpunkt und ein Händler |
| **Wildnis je Region** | zwei bis vier Orte zwischen den Siedlungen, mit Stimmung und Platz für Abenteuer |
| **Reisewege** | jede Region ist mit ihren Nachbarn verbunden, in beide Richtungen, ohne Bedingung |
| **Lagerplätze** | in jedem Hauptort und an jedem längeren Weg |
| **Figuren** | je Region drei bis fünf mit eigener Stimme, davon mindestens eine, die Gerüchte kennt |
| **Grundausstattung** | Heiltränke in jedem Hauptort, dazu je Kampfart eine etwas bessere Waffe irgendwo in der Welt |
| **Gegner** | zwei bis vier harmlose Arten in der Wildnis, die man auf Stufe 1 schafft |

### Der Start

- Jede Herkunft beginnt im Hauptort ihrer Region: `start: {ort: …}` an der Herkunft in `helden.yaml`. Eine kurze Startszene ist möglich, aber kein Muss.
- Dazu ein allgemeiner Start in `modul.yaml` (`start: {ort: …}`), im zentralen Hauptort.
- Alle Startorte sind Lagerplätze mit Treffpunkt und Händler in der Nähe. Keine Herkunft und keine Klasse ist im Nachteil.
- Der Spieler versteht in den ersten zwei Minuten, wo er ist und was er tun könnte.

### Das Spiel eintragen

In `content/spiele.yaml` kommt vor den Techniktest:

```yaml
  - id: weitgrund
    titel: Weitgrund
    module: [weitgrund]
```

## 2. So wird die Welt anschlussfähig

- **`merkmale` an jedem Ort.** Daran hängen Abenteuer ihre Aufhänger: stadt, dorf, taverne, markt, wildnis, strasse. Weitere Merkmale trägst du in die Weltbibel ein.
- **`region`** ebenfalls an jedem Ort, immer gleich geschrieben.
- **Figuren bekommen eine Gesprächsszene**, auch wenn sie wenig zu sagen haben. Die letzte Option führt hinaus und hat `zuletzt: true`. So können Abenteuer Themen anhängen. Jede Szene hat höchstens drei eigene Optionen.
- **`geruechte: true`** bekommen alle, bei denen man Neuigkeiten erwartet.
- **Händler** haben `waren` und im Gespräch eine Option mit dem Effekt `handel`.
- **Städte mit `typ: ort`**, Gebäude und Höhlen mit mehreren Räumen als `typ: raum`.
- **Kein Ort ist gesperrt**, der für die Reise nötig ist. Gefährliche Abkürzungen haben `gefahr` und `warnung`.
- **Lass Lücken:** Türen, die niemand öffnet, Wege, von denen man nur hört. Ein Satz Andeutung genügt. Versprich aber nichts, was wie ein Auftrag klingt.
- **Die Welt funktioniert ohne Abenteuer:** kleine Beobachtungen, Gespräche und Funde, die für sich stehen. Dafür höchstens 8 Erfahrungspunkte insgesamt.

Preise, damit sie überall zusammenpassen: Heiltrank um 5, einfache Ausrüstung 6 bis 10, etwas bessere mit Bonus 2 um 25 Gold. Der Held beginnt mit 10.

## 3. Spätere Ausbauten

Fehlt einem Abenteuer ein gemeinsamer Ort, steht das in seiner Anfrage unter „Bedarf an der Welt“.

- Ergänzen statt umschreiben. IDs, Optionstexte und Ereignisnamen, die es schon gibt, bleiben, sonst passen Spielstände und Abenteuer nicht mehr.
- Bestehende Wege bleiben offen.
- Ein eigener Commit, getrennt vom Abenteuer.

## 4. Fehlt der Engine etwas?

Dann gilt derselbe Weg wie bei Abenteuern: Anfrage nach [VORLAGE.md](anfragen/VORLAGE.md) unter `docs/anfragen/weltausbau.md`, committen, pushen, anhalten.

## 5. Abnahme

- [ ] `npm run check -- weitgrund --alles`: null Fehler, jede Warnung behoben oder begründet
- [ ] `npm run bot -- weitgrund`: alle 12 Kombinationen aus Herkunft und Klasse gespielt, kein Ort „nie besucht“ ohne guten Grund
- [ ] `npm test` läuft durch
- [ ] mit jeder Herkunft selbst gestartet (`npm run play -- weitgrund --held …`), jede Klasse mindestens einmal
- [ ] von jedem Hauptort in jede andere Region gereist und zurück
- [ ] in jedem Hauptort gerastet, eingekauft und verkauft
- [ ] mit jeder Figur gesprochen und das Gespräch wieder verlassen
- [ ] die Texte einmal laut gelesen, Namen an einem Ort klingen verschieden
- [ ] Orte, Figuren, Gegenstände, neue Merkmale und die Karte in der Weltbibel eingetragen
- [ ] was sich beim Schreiben bewährt hat, in ERFAHRUNGEN.md eingetragen

## 6. Übergeben

Wie in der MODUL-ANLEITUNG, Schritt 7, ohne Manuskript. Vorher liest ein Agent mit frischem Gedächtnis alle neuen Texte und sucht Widersprüche zu WELTBAU.md und WELTBIBEL.md. Commit-Nachricht: „Weltausbau“. Melde nur: „Der Weltausbau ist fertig“ und was offen blieb.

## Text und Stimmen

Für Welttexte gilt dasselbe wie für Abenteuer: [Mehr erzählen, seltener fragen](AUTOR.md#mehr-erzählen-seltener-fragen) und [Figuren sprechen lassen](AUTOR.md#figuren-sprechen-lassen). Beim ersten Besuch darf ein Ort ausführlich sein. `kurz` bleibt ein Satz, denn durch die Welt läuft man oft. Jede Weltfigur braucht eine `stimme`. Sie gilt für alle Module, also leg sie mit Bedacht fest.
