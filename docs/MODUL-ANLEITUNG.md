# Setzer: Ein Manuskript ins Spiel bringen

Für Agenten, die ein Abenteuer technisch umsetzen. **Die Geschichte schreibt der Autor** nach [AUTOR.md](AUTOR.md), er leitet auch die Arbeit. Willst du ein neues Abenteuer beginnen, fang dort an. Du überträgst sein Manuskript in Moduldateien, setzt die Spielwerte und prüfst. Engine-Code brauchst du nicht zu lesen, und um Sprachausgabe und Aufnahmen kümmert sich der Engine-Agent. Wer die gemeinsame Welt ausbaut, arbeitet nach [WELTAUSBAU.md](WELTAUSBAU.md) und kommt von dort hierher.

**Am Text änderst du nichts von dir aus.** Passt etwas nicht ins Format, fehlt etwas oder widerspricht es sich, frag den Autor. Kleine Fehler in Rechtschreibung darfst du beheben, im Manuskript und im Modul zugleich.

**Lies in dieser Reihenfolge:** diese Datei, Plan und Manuskript unter `docs/manuskripte/<modul-id>/`, [WELTBIBEL.md](WELTBIBEL.md), [ERFAHRUNGEN.md](ERFAHRUNGEN.md). [FORMAT.md](FORMAT.md) ist die verbindliche Referenz, `content/technik-abenteuer/` das kleinste vollständige Beispiel.

## 1. Was für ein Spiel das ist

Ein Text-Adventure zum Hören und Sprechen, für unterwegs. Der Spieler hört zu, merkt sich höchstens drei Möglichkeiten und antwortet mit einem kurzen Satz. Die Welt ist offen. Er soll nicht merken, wo ein Modul beginnt oder endet.

**Der Auftraggeber ist selbst der Spieler.** Verrate ihm nichts über Handlung, Figuren, Orte oder Lösungen. Das gilt für Chat, Rückfragen, Commit-Nachrichten und Pull Requests. Inhaltliches klärst du mit dem Autor, Technisches entscheidest du selbst oder fragst den Engine-Agenten.

## 2. Was du anfassen darfst

| Datei | Abenteuer | Weltausbau |
|---|---|---|
| `content/<modul-id>/` | dein Ordner, frei | nein |
| `content/weitgrund/` | nein | ja, ergänzen statt umschreiben |
| `content/spiele.yaml` | nur dein Modul eintragen | nur das Spiel `weitgrund` |
| `docs/WELTBIBEL.md` | ergänzen | ergänzen |
| `docs/ERFAHRUNGEN.md` | ergänzen | ergänzen |
| `docs/anfragen/<modul-id>.md` | ja | ja |
| `docs/manuskripte/<modul-id>/` | Autor, Lektor und Testspieler ihre Dateien, der Setzer `lektorat.md` und Rechtschreibung im Manuskript | nein |
| `docs/GESCHMACK.md` | nur der Autor den Erzählton | nein |
| `dateien.js` | erzeugt `npm run check`, mit committen | ebenso |
| alles andere | nein | nein |

**Voraussetzung für ein Abenteuer:** In `content/spiele.yaml` gibt es das Spiel `weitgrund`. Fehlt es, steht der erste Weltausbau noch aus. Dann darf der Autor planen und du eine Engine-Anfrage stellen, aber ihr dürft keine Moduldateien anlegen und keine Weltorte erfinden. Melde: „Der Weltausbau fehlt noch.“

**Was gehört wohin?**

- **In die Welt** gehört, was auch ohne dein Abenteuer da ist und was andere mitbenutzen sollen: Städte, Straßen, Tavernen, Händler.
- **In dein Modul** gehört alles, was es nur wegen deiner Geschichte gibt. Das darf nach dem Ende bestehen bleiben. Dein Modul bleibt trotzdem Eigentümer, andere benutzen es nicht.
- Fehlt dir ein gemeinsamer Ort oder soll sich die Welt für alle ändern, beschreib das in der Engine-Anfrage unter „Bedarf an der Welt“.

## 3. Ablauf

Den gesamten Ablauf mit allen Rollen beschreibt [AUTOR.md](AUTOR.md#1-ablauf). Die Nummern sind dieselben. Hier stehen die Schritte, an denen du beteiligt bist.

### Schritt 2: Plan prüfen und Engine-Anfrage

Du bist dran, sobald der Lektor den Plan mit „trägt“ beurteilt hat. Hol den aktuellen Stand von `main` und lies ihn. Vergleiche den Plan mit [FORMAT.md](FORMAT.md) und den Abschnitten 4 und 5 hier: **Kann die Engine alles, was die Geschichte braucht?** Passt der Umfang zu Dauer und Stufen? Gibt es Orte, an denen der Spieler feststecken könnte? Schreib deine Befunde in dieselbe Tabelle in `lektorat.md` wie der Lektor, mit einem Vorschlag, wie es stattdessen ginge. Dein Urteil: **geht**, **geht mit Änderungen** oder **braucht Engine-Anfrage**.

Fehlt der Engine etwas, stellst du eine Anfrage. Geht alles, ist der Autor wieder dran.

Du änderst die Engine nie selbst. Auch Notlösungen, die eine fehlende Funktion umständlich nachbauen, sind nicht erlaubt.

1. Kopiere [anfragen/VORLAGE.md](anfragen/VORLAGE.md) nach `docs/anfragen/<modul-id>.md` und fülle Teil A aus.
2. Committe und pushe die Anfrage zusammen mit dem Plan. Im Stand von `plan.md` steht jetzt „wartet auf Engine-Antwort“. Melde dem Autor: „Engine-Anfrage für `<modul-id>` liegt bereit.“
3. **Haltet an.** Die Antwort kann die ganze Idee verändern.
4. Der Engine-Agent beantwortet jeden Punkt in Teil B. Danach startet der Auftraggeber den Autor neu, vielleicht ohne dass sich jemand an etwas erinnert. Deshalb muss alles Nötige in Plan und Anfrage stehen.

| Antwort | Bedeutung für dich |
|---|---|
| geht schon | Benutze den genannten Weg. |
| eingebaut | Neue Funktion ist da und steht in FORMAT.md. |
| anders lösen | Benutze den vorgeschlagenen Ersatz. |
| nicht möglich | Der Autor ändert den Plan. |

| Status | Heißt | Wer setzt ihn |
|---|---|---|
| offen | Engine-Agent ist dran | Setzer |
| beantwortet | jeder Punkt hat eine Antwort, Setzer und Autor sind dran | Engine-Agent |
| erledigt | Modul ist fertig und geprüft | Setzer |

**Was ihr euch wünschen dürft:** Diese Funktionen gibt es **noch nicht**. Sie sind aber schon angedacht und werden gebaut, sobald ein Abenteuer sie wirklich braucht. Auch ganz andere Ideen sind willkommen.

| Möglichkeit | Was der Spieler erlebt | Was heute schon geht |
|---|---|---|
| Hinweise sammeln | Er fragt „Welche Hinweise habe ich?“ und hört, was er herausgefunden hat | Variablen und ein `tipp`, der sich ändert |
| Haltung von Figuren | Figuren merken sich, wie er mit ihnen umgeht, und verhalten sich anders | Variablen mit `plus`, bedingte Texte und Optionen |
| Große Herausforderungen ohne Kampf | Verfolgung, Verhandlung oder Flucht in mehreren Schritten, mit hörbarem Fortschritt | eine Kette aus Szenen und Proben |
| Tageszeiten und Zustände | Orte und Figuren sind nachts anders als am Tag | Variablen und bedingte Texte im eigenen Modul |
| Inszenierung fürs Ohr | gezielte Pausen, kurze Geräusche | Absätze, nach jedem folgt eine kurze Pause. Stimmen legst du mit `stimme` fest |

Reicht die rechte Spalte, nimm sie. Leidet die Idee darunter, stell die Anfrage.

Passt eine Antwort nicht oder fehlt später noch etwas, füge in Teil A einen neuen Punkt mit der nächsten Nummer hinzu, setz den Status auf „offen“ und halte wieder an. Alte Punkte und Antworten bleiben stehen.

### Schritt 5: Setzen

Fang erst an, wenn der Lektor das Manuskript mit „trägt“ beurteilt hat.

**Arbeite ab hier auf dem Branch `modul/<modul-id>`**, angelegt vom neuesten `main`. Was auf `main` liegt, bekommt der Spieler sofort. Bis zur Übergabe darfst du IDs und Optionstexte noch ändern.

Bewährte Reihenfolge: `modul.yaml` mit Variablen und Aufträgen, dann Orte und Wege, dann Szenen, dann Gegner und Belohnungen, zuletzt Aufhänger. Trag dein Modul früh in `content/spiele.yaml` ein, im Spiel `weitgrund`, hinter allen Modulen, die es braucht. Prüfe nach jedem Abschnitt.

- **Jedes „Danach gilt“ im Manuskript wird eine Variable**, jedes „Wenn der Spieler“ eine Bedingung. Hak beide im Manuskript ab, damit nichts verloren geht.
- **Nichts still weglassen.** Was sich nicht übertragen lässt, geht zurück an den Autor.

#### Mit den Werkzeugen prüfen

Nötig ist Node ab Version 20, sonst nichts.

```
npm run check -- weitgrund --alles    Fehler, Warnungen, Bilanz von Erfahrung, Gold und Kämpfen
npm run play -- weitgrund             selbst spielen, Eingaben wie gesprochen
npm run bot -- weitgrund              20 Durchläufe mit wechselnden Helden, Enden, Ausbeute, Dauer
npm test                              Tests der Engine
```

Hilfen beim Probespielen, beliebig kombinierbar:

```
--saat 7                         gleiche Würfel bei jedem Lauf
--held kuestenkind,eisenwacht    Fragen am Anfang überspringen
--stufe 3                        Held mit echten Stufenaufstiegen
--gepaeck modul:ding,ding2       Gegenstände mitgeben
--ort modul:ort                  direkt an einen Ort
```

**Was die Werkzeuge nicht können:** Der Prüfer zählt alle Wege zusammen und kennt keine Bedingungen. Der Bot tippt auf Knöpfe, statt zu sprechen. Bei freien Rätselantworten liest er die Lösung aus dem Modul, ob ein Mensch darauf kommt, weiß er nicht. Erreicht er ein Ende nie oder schafft er weniger als drei Viertel der Läufe, such den Grund. Dass sich das Abenteuer gut anhört, merkst du nur beim Selbstspielen.

Danach arbeitest du die [Abnahme](#9-abnahme) ab.

### Schritt 6: Probespiel vorbereiten

Gib dem Autor **zwei** Startbefehle für den Testspieler: mit fester Saat, verschiedener Klasse und verschiedenem Einstieg, wenn nötig mit einem Ort in der Nähe. Spiel beide selbst an, bis dein Abenteuer angeboten wird, und prüf, dass sich dort kein anderes vordrängt. Der Befehl darf nichts verraten.

```
npm run -s play -- weitgrund --saat 7 --held kuestenkind,eisenwacht < /tmp/durchgang1.txt | tail -40
```

Ab jetzt wird jede Änderung zuerst im Manuskript gemacht. Du überträgst sie und prüfst erneut mit den Werkzeugen.

### Schritt 7: Übergeben

1. [WELTBIBEL.md](WELTBIBEL.md) ergänzen (Abschnitt 6), in [ERFAHRUNGEN.md](ERFAHRUNGEN.md) Messwerte und Technisches eintragen, Engine-Anfrage auf „erledigt“ setzen.
2. Neuesten Stand von `main` holen und den Branch `modul/<modul-id>` darauf setzen. Danach `npm run check` und `npm test` noch einmal. Gibt es Konflikte in `dateien.js`, erzeugt `npm run check` die Datei neu.
3. `git status` ansehen: Nur Dateien aus Abschnitt 2 dürfen dabei sein.
4. Vergleich Manuskript und Modul mit einem kleinen Skript außerhalb des Repositorys, Absatz für Absatz, ohne Kursives und Sprecherangaben. Dann committen mit spoilerfreier Nachricht, etwa „Modul `<modul-id>` hinzugefügt“ und den **Branch** pushen, nicht auf `main`. Im Stand von `plan.md` steht jetzt „fertig, wartet auf Stimmen“. Der Engine-Agent nimmt sie auf und veröffentlicht das Modul. Ohne Schreibzugriff gibst du deine Dateien als Archiv zurück.
5. Melde dem Autor die geschätzte Dauer und was offen blieb. Der Auftraggeber erfährt nur das und dass es fertig ist.

## 4. Das Abenteuer in die Welt einbauen

### Der Einstieg: Aufhänger

Ein Aufhänger ist eine Szene, die an passenden Orten auftaucht: als `art: geruecht`, wenn der Spieler eine Figur mit `geruechte: true` anspricht, oder als `art: betreten` beim Betreten eines Ortes.

- **Zwei bis drei Aufhänger** an verschiedenen Orten, die alle in dieselbe Geschichte führen. Hat das Abenteuer begonnen, verstummen die übrigen.
- Binde sie lieber an `merkmale` (etwa jede Taverne) als an einen einzelnen Ort.
- **Ablehnen ist immer möglich.** Mit `wiederholen: true` kommt das Angebot später wieder.
- Ab Stufe 2 gehört `wenn: stufe >= 2` dazu, passend zu `modul.stufen`.
- Keine Ansage wie „Ein neues Abenteuer beginnt“. Erzähle einfach weiter.
- Beim Annehmen: `beginne`, dann `auftrag`, dann ein `chronik`-Satz.

### Die Welt mitbenutzen

- Alles, was du an Weltorte und Weltfiguren anhängst, bleibt verborgen, bis es gebraucht wird. Womit, zeigt die Tabelle unter [erweitert](FORMAT.md#erweitert).
- **`laeuft(<modul-id>)`** gilt nur während des Abenteuers, **`begonnen(<modul-id>)`** auch danach. Szenen, die zum Ende führen, sicherst du mit `laeuft`. Wege zu eigenen Schauplätzen bleiben mit `begonnen` offen.
- **Andere hängen sich an dieselben Orte.** Gib deinen Dingen, Optionen und Wegen dort eigene, unverwechselbare Namen: „vom Siegel erzählen“ statt „berichten“. An Weltorten mit freier Bewegung nimmst du einen Weg mit `name`, wenn die Richtung schon vergeben ist.
- Eigene Schauplätze sind über mindestens einen Weltort erreichbar und führen dorthin zurück.

### Unterwegs

- **Der Spieler darf jederzeit weglaufen**, ein zweites Abenteuer beginnen und Tage später weiterspielen. Baue nichts, was in der Zwischenzeit kippt. Zeitdruck gibt es nur innerhalb einer Szene oder eines Ortes.
- **Nach jeder Pause findet er zurück:** Text und Tipp des Auftrags nennen Ort und nächsten Schritt und ändern sich mit dem Fortschritt.
- Ein Auftrag reicht meistens. Teilaufträge lohnen sich, wenn sie einzeln fertig werden.
- **Aufgeben** ist kein eigener Zustand: Das Abenteuer bleibt einfach offen. Soll Aufgeben ein Ende sein, bau eines.

### Der Ausstieg

- **Jedes Ende**, auch ein schlechtes, ruft in dieser Reihenfolge auf: `setze` für die Folgen, `nimm` für alles, was nur der Geschichte diente, Belohnungen, `erledigt`, `chronik`, zuletzt `beende`.
- Danach ist die Welt wieder frei begehbar. Sperre keine Weltorte und töte keine Weltfiguren.
- Schließt sich ein eigener Ort für immer, bring den Helden vorher mit `gehe` an einen Weltort. Um sein Lager kümmert sich die Engine.

### Wiederholungen

Der Spieler kommt überall zweimal vorbei. Belohnungen, die sich dadurch vermehren würden, zahlt die Engine nur einmal aus (siehe [FORMAT.md](FORMAT.md#was-die-engine-gegen-wiederholung-absichert)). Um die **Erzählung** kümmerst du dich:

- Was nur einmal geschieht, setzt eine Variable, und die schließt den Zugang: `wenn: nicht truhe_offen`.
- Für alles Einmalige gibt es einen Text danach, in `sonst` oder `kurz`.
- Kämpfe aus Szenen lassen sich nach Flucht oder Niederlage neu beginnen. Den Fortschritt setzt du deshalb erst in der Szene unter `sieg`, nie vor dem Kampf.

## 5. Der Held über alle Module hinweg

Es gibt **einen** Helden für alle Abenteuer. Niemand weiß, in welcher Reihenfolge er sie erlebt.

### Was feststeht und was nicht

- Die Engine führt: Herkunft, Klasse, Stufe, Leben, Kraft, Geschick, Geist, Gold, Ausrüstung, Fähigkeiten und die Chronik.
- **Offen bleiben** Name, Geschlecht, Alter, Volk und Aussehen. Schreibe nur „du“ und umgehe Anreden wie „mein Herr“. Figuren sagen zum Beispiel „Fremdling“ oder nennen die Klasse.
- **Denke und fühle nicht für den Spieler.** „Der Gang riecht nach Rauch“ statt „Du hast furchtbare Angst“. Erfinde keine Vergangenheit, Familie oder alte Bekannte, die über die Herkunft hinausgehen.
- Der Held ist kein Auserwählter.

### Herkunft und Klasse spürbar machen

Bau einige Stellen ein, an denen Herkunft oder Klasse etwas ändert, verteilt auf verschiedene. Drei sind ein guter Anfang. Nicht jede muss in jedem Abenteuer vorkommen, aber keine soll leer ausgehen, wenn sich die Gelegenheit anbietet.

- **Text:** `{wenn: herkunft(kuestenkind), text: …}` oder `{wenn: klasse(eisenwacht), text: …}`
- **Probe:** `hilft: trittsicher` gibt zwei Punkte.

Frage für Vorteile besser die Fähigkeit ab (`gelernt(waldsinn)`) als die Herkunft, denn andere können sie später lernen. Es ist immer ein Bonus, nie der einzige Weg.

### Stufen

`stufen: [2, 4]` heißt: **ab** Stufe 2 geeignet, und wer dort gerade erst angekommen ist, geht mit Stufe 4 hinaus. Es ist eine Planungsgröße, kein Versprechen. Wer mehr Erfahrung mitbringt, steigt anders auf, und wer stärker ist, hat leichtere Kämpfe. Beides ist in Ordnung.

- **Freie Reihenfolge** gilt unter allen Abenteuern, für die der Held schon weit genug ist. Keines setzt ein bestimmtes anderes voraus. Der Prüfer weist darauf hin, wenn auf einer Stufe kein Abenteuer weiterführt.
- Richtwert: **ein Aufstieg je Stunde**, zwei Stunden für Anfänger also `[1, 3]`.
- **Kurze Abenteuer** haben gleiche Stufen, etwa `[1, 1]`, und höchstens 8 Erfahrungspunkte. Auch damit kann ein Held aufsteigen, der kurz davor stand.

| Was | Richtwert |
|---|---|
| Erfahrung | Von Stufe n zur nächsten braucht es 10 mal n Punkte. Von 1 auf 3 also 10 + 20 = 30 |
| davon | etwa die Hälfte aus Kämpfen, die Hälfte aus Entdeckungen, Gesprächen, Rätseln und guten Lösungen |
| Gold | mit verkaufter Beute höchstens 40 je Stufe, Anfangs- und Endstufe mitgezählt: bei `[1, 3]` also 120. Der Held beginnt mit 10 |
| Waffen, Rüstung | Bonus höchstens 2 plus halbe Endstufe, abgerundet. Mit allen Nebenwirkungen höchstens einer mehr |
| Neue Fähigkeiten | ein bis zwei, die auch danach nützlich sind |
| Besondere Ausrüstung | ein bis drei Stücke, für verschiedene Kampfarten |

- **Jedes Ende muss reichen.** Der Bot zeigt die Ausbeute je Lauf. Der sparsamste Weg soll mindestens drei Viertel der nötigen Erfahrung bringen.
- **Umgehen lohnt sich genauso wie kämpfen:** Wer den Wächter überlistet, bekommt dieselben Punkte.
- **Nimm nichts weg**, was er mitgebracht hat. Muss er etwas kurz abgeben, ist das eine Engine-Anfrage.
- **Setze nichts voraus**, was er vielleicht nicht hat. Werkzeuge und Fähigkeiten, die man braucht, bekommt man im selben Modul. Pflichtkäufe gibt es nicht.
- **Jede Kampfart muss durchkommen**, auch mit Startausrüstung, ohne Trank und nicht ganz ausgeruht.
- Ein großer Gegner hat mindestens einen Weg, ihn durch Vorbereitung deutlich leichter zu machen.
- Schau in die Weltbibel, welche dauerhaften Stücke und Fähigkeiten es schon gibt, bevor du neue erfindest.
- Je höher die Stufe, desto mehr belohnst du mit Möglichkeiten statt mit Zahlen: ein neuer Weg, ein Name, der Türen öffnet, eine Fähigkeit für Rätsel.

### Folgen weitergeben

Entscheidungen sollen in anderen Modulen nachklingen.

1. Lege eine Variable mit `false` an und gib sie unter `folgen` frei, als Aussage mit einem Satz Beschreibung: „Das Siegel ist zurück beim Müller.“ Zwei bis vier genügen.
2. Gegenteilige Ausgänge bekommen **je eine eigene** Variable. So lässt sich „ging schlecht aus“ von „nie gespielt“ unterscheiden.
3. Andere fragen sie mit `folge(<modul-id>:variable)` ab. Das gilt erst, wenn das Abenteuer beendet ist.
4. Wer eine Folge aufgreift, hat immer auch einen neutralen Text für alle, die das Abenteuer nicht kennen.

Greif ein oder zwei Folgen aus der Weltbibel auf, wenn es passt. Sie ändern Texte und kleine Vorteile, **nie** den Zugang.

### Chronik

Ein `chronik`-Eintrag ist ein Satz in der Vergangenheit, in Du-Form und allein verständlich: „Du hast dem Müller sein Siegel zurückgebracht.“ Setze drei bis sechs je Abenteuer, an echten Wendepunkten.

Beim Rückblick hört der Spieler die letzten Sätze des laufenden Abenteuers und von früheren jeweils nur den **letzten**. Der Schlusssatz muss also für sich allein erzählen, wie es ausging.

## 6. Die Weltbibel pflegen

[WELTBIBEL.md](WELTBIBEL.md) ist das gemeinsame Register. Trage ein, was andere wissen müssen: freigegebene Folgen, dauerhafte Gegenstände und Fähigkeiten, Namen und Tatsachen. Die Einzelheiten bleiben in deinem Modul.

- **Modultabelle:** Der Setzer trägt das Abenteuer ein, der Autor beschreibt es in einem Satz je Spalte. So wiederholt sich keine Geschichte.
- Unterscheide **Tatsache**, **Gerücht** und **offene Frage**. Ein Gerücht darf falsch sein, eine Tatsache nicht.
- Was nur nach einem bestimmten Ausgang stimmt, ist eine Folge, keine Tatsache.
- Fehler in alten Einträgen löschst du nicht. Setz den Status auf „überholt“ und schreib den richtigen Eintrag darunter.
- Bei Widersprüchen gilt: zuerst WELTBAU.md Teil B, dann der ältere gültige Eintrag, dann dein Entwurf.
- Die offenen Rätsel aus WELTBAU.md löst du nicht auf. Du darfst Deutungen anbieten, die sich als Meinung einer Figur lesen.

## 7. Aufbau eines guten Abenteuers

Wie eine gute Geschichte entsteht, steht in [AUTOR.md](AUTOR.md). Hier geht es um das, was du technisch absicherst.

### Spielzeit

Es zählt, was der Spieler auf seinem Weg **hört und tut**, nicht, was geschrieben wurde. Rechne 140 gehörte Wörter je Minute mit Pausen, 5 Sekunden je Eingabe, 2 Minuten je normalem Kampf und dazu die Zeit zum Nachdenken. Zwei Stunden heißen: zwischen 100 und 140 Minuten auf dem üblichen Weg. Weicht es stark ab, sag es dem Autor.

Der Bot (`npm run bot`) schätzt die Dauer aus allem, was zum ersten Mal zu hören ist, ohne Nachdenken. Es bleibt eine Schätzung.

### Lager

Ein Lagerplatz (`lager: true`) liegt kurz vor jeder großen Gefahr.

### Keine Sackgassen

- Jede Sperre erklärt sich (`sonst`) und deutet an, was helfen könnte.
- Eine misslungene Probe kostet Zeit, etwas Leben oder den leichteren Weg, nie das Weiterkommen.
- Wichtige Gegenstände kann man nicht verlieren, verkaufen oder verpassen. Sie sind nie `beute` und nie Heilmittel.
- Nach jeder Flucht gibt es einen anderen Weg oder einen zweiten Versuch.
- Gefährliche Orte haben `gefahr` und eine `warnung`, die neugierig macht und ehrlich ist.
- Jeder Auftrag hat einen `tipp`, der sich mit dem Fortschritt ändert.

## 8. Text ins Format bringen

Die Regeln für Umfang, Auswahl, Rede und Stil stehen in [AUTOR.md, Abschnitt 4](AUTOR.md#4-erzählen-fürs-ohr). Beim Übertragen achtest du auf Folgendes. Verstößt das Manuskript dagegen, sag es dem Autor.

- **Alles Benutzbare kommt im Text vor**, mit genau dem Wort aus `name`. Der Spieler sieht es nicht. Das gilt auch für `kurz`, wenn das Ding noch wichtig ist.
- **Höchstens drei bis vier Dinge** je Raum, zusammen mit Wegen und Figuren nicht mehr als sechs. Höchstens drei neue Optionen je Szene. Die App liest immer alle Optionen am Stück vor, auch die anderer Module am selben Ort. Blende mit `wenn` und `einmal` aus, was erledigt ist.
- **Jeder Ort hat `text` und `kurz`.** `text` kommt beim ersten Besuch und auf „umsehen“, `kurz` bei jedem weiteren.
- **Dinge nicht wie Gegenstände nennen**, vor allem nicht wie die Startausrüstung (Schwert, Bogen, Stein).
- **An Orten mit `typ: ort`** werden Dinge nicht vorgelesen, nur auf „was kann ich tun“. Was wichtig ist, legst du dort zusätzlich als Option an.
- **Rätsel:** Für die ein, zwei wichtigsten nimm die freie Antwort (`raetsel` in FORMAT.md). Gefragt ist ein einzelnes Wort, das der Spieler schon gehört hat, und es gibt einen Ersatzweg.

### Stimmen

- **Jede Figur bekommt eine `stimme`** (siehe [Stimmen](FORMAT.md#stimmen)), nach der Personenliste des Autors. Figuren am selben Ort unterscheiden sich in mindestens einer Angabe.
- **`tempo` und `klang` folgen dem Wesen:** bedächtig und müde ist `ruhig`, aufgeregt und neugierig `lebhaft`.
- **Eine Person behält ihre ID.** Daraus entsteht ihre Stimme. Brauchst du sie unter einer zweiten ID, nimm `stimme: {wie: …}`.
- **Weltfiguren gehören der Welt.** Fehlt ihnen eine Stimme oder passt sie nicht, melde das in der Engine-Anfrage unter „Bedarf an der Welt“.

Mehr hast du mit der Sprachausgabe nicht zu tun.

## 9. Abnahme

**Werkzeuge**

- [ ] `npm run check -- weitgrund --alles`: null Fehler, jede Warnung behoben oder begründet
- [ ] `npm run bot -- weitgrund`: mindestens drei Viertel der Läufe geschafft, jedes Ende und jede Klasse dabei
- [ ] Der Bot meldet für dein Modul mindestens 60 neue Wörter je Entscheidung, oder der Autor begründet, warum nicht
- [ ] Jede Auswahl laut gelesen: Man kann alle Möglichkeiten danach aus dem Kopf wiederholen
- [ ] Unter den Hinweisen von `--alles` steht für dein Modul keine Figur ohne `stimme` und keine wörtliche Rede ohne Sprecher
- [ ] `npm test` läuft durch

**Selbst gespielt**, mit `npm run play` und Sätzen, wie man sie spricht

- [ ] jedes Ende, dabei jede Klasse mindestens einmal
- [ ] mit einem frischen Helden der Anfangsstufe und mit einem, der zwei Stufen höher ist
- [ ] Angebot abgelehnt, später angenommen, über jeden Aufhänger
- [ ] jede wichtige Probe einmal misslungen
- [ ] aus jedem Pflichtkampf geflohen, einen verloren, danach weitergekommen
- [ ] mittendrin weggegangen, „Tipp“ und „was bisher geschah“ gefragt und zurückgefunden
- [ ] nach dem Ende alle Orte noch einmal besucht: keine Szene erzählt sich doppelt, nichts bleibt offen
- [ ] die Texte einmal laut gelesen, ohne auf den Bildschirm zu schauen

**Zusammenarbeit**

- [ ] Lektor: Plan und Manuskript haben das Urteil „trägt“
- [ ] ein Testspieler hat blind gespielt, und kein schwerer Befund ist offen
- [ ] jedes „Danach gilt“ und „Wenn der Spieler“ aus dem Manuskript ist umgesetzt

**Inhalt**

- [ ] zwei bis drei Aufhänger, alle ablehnbar
- [ ] nichts vorausgesetzt, nichts weggenommen, Rucksack aufgeräumt
- [ ] Folgen, dauerhafte Gegenstände und Fähigkeiten in der Weltbibel eingetragen
- [ ] Erfahrungen und gemessene Werte in ERFAHRUNGEN.md eingetragen
- [ ] keine Datei geändert, die in Abschnitt 2 nicht erlaubt ist

Was du nicht prüfen konntest, etwa den Klang auf einem echten iPhone, nennst du beim Übergeben als offen.
