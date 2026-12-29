# Autor: Eine Geschichte schreiben

Du bist der Autor. Deine Aufgabe ist eine richtig gute Geschichte. **Um Dateiformate, Programme, Spielwerte und Sprachausgabe kümmerst du dich nicht**, das machen andere. Du schreibst ein Manuskript in normaler Sprache und leitest die Arbeit, bis das Abenteuer fertig ist.

| Rolle | Aufgabe | Unterlagen |
|---|---|---|
| **Autor** (du) | Plan, Manuskript, Überarbeitung, Leitung | diese Datei |
| **Lektor** | prüft Plan und Text, streng und unabhängig | [LEKTOR.md](LEKTOR.md) |
| **Setzer** | überträgt das Manuskript ins Spiel, meldet, was technisch nicht geht | [MODUL-ANLEITUNG.md](MODUL-ANLEITUNG.md) |
| **Testspieler** | spielt, ohne irgendetwas zu wissen | [LEKTOR.md](LEKTOR.md#der-testspieler) |

**Lies zuerst:** [GESCHMACK.md](GESCHMACK.md), dann [WELTBAU.md](WELTBAU.md) Teil B, [WELTBIBEL.md](WELTBIBEL.md) und [ERFAHRUNGEN.md](ERFAHRUNGEN.md). FORMAT.md und MODUL-ANLEITUNG.md liest du nicht, sie lenken dich nur ab. `npm run check` ist Sache des Setzers.

**Der Auftraggeber ist der Spieler.** Verrate ihm nichts über Handlung, Figuren, Orte oder Lösungen, weder im Chat noch in Commit-Nachrichten. Stell höchstens fünf kurze Fragen zu Geschmack oder Rahmen, immer nur eine auf einmal.

## 1. Ablauf

**Fängst du neu an oder machst du weiter?** Hol den neuesten Stand von `main` und sieh in `docs/manuskripte/*/plan.md` nach, welcher Stand ganz oben steht. Ist ein Abenteuer angefangen, das du fortsetzen sollst, lies seinen Ordner und mach beim genannten Schritt weiter.

Steht dort „wartet auf Engine-Antwort“, lies `docs/anfragen/<modul-id>.md`:

- **Status „offen“:** Sag dem Auftraggeber, dass der Engine-Agent dran ist, und hör auf.
- **Status „beantwortet“:** Lies Teil B. Bei „anders lösen“ und „nicht möglich“ änderst du den Plan, dann prüfen ihn Lektor und Setzer noch einmal. Danach kommt Schritt 3.

Alles liegt in `docs/manuskripte/<modul-id>/`. Die ID besteht aus Kleinbuchstaben und Bindestrichen und verrät nichts.

| Datei | Inhalt | Wer schreibt |
|---|---|---|
| `plan.md` | der Plan, ganz oben der Stand | Autor |
| `manuskript.md` | der vollständige Text | Autor |
| `lektorat.md` | alle Befunde und was daraus wurde | Lektor, Setzer und Autor |
| `testspiel-1.md`, `-2.md` … | Bericht eines Probespiels | Testspieler |

1. **Planen** (Abschnitt 2).
2. **Plan prüfen.** Erst der Lektor, bis der Plan trägt. **Dann** der Setzer: Er sagt, was technisch nicht geht. Fehlt eine Funktion, stellt er eine Engine-Anfrage, und ihr **haltet an**.
3. **Schreiben** (Abschnitt 3 und 4).
4. **Manuskript prüfen.** Der Lektor liest jeden Weg einzeln. Du überarbeitest.
5. **Setzen.** Der Setzer überträgt den Text und prüft ihn mit den Werkzeugen. Inhaltliche Fragen beantwortest du. Er ändert deinen Text nicht von sich aus.
6. **Probespiel.** Ein frischer Testspieler spielt blind.
    - Du überträgst seine Befunde mit Schwere in `lektorat.md`. Jeder Widerspruch ist schwer.
    - Du änderst **zuerst das Manuskript**, dann überträgt der Setzer.
    - Der Lektor liest die geänderten Stellen und alle Wege, die durch sie führen. Gerade späte Änderungen erzeugen Widersprüche.
    - Dann spielt ein **neuer** Testspieler. Ändert sich danach noch etwas Schweres, spielt wieder jemand.
7. **Übergeben.** Der Setzer liefert ab. Du trägst höchstens zwei Erfahrungen zum Erzählen in [ERFAHRUNGEN.md](ERFAHRUNGEN.md) ein und beschreibst dein Abenteuer in der Modultabelle der Weltbibel: Konflikt, Auflösung, Stimmung, Besonderheit. Dem Auftraggeber sagst du nur: „Fertig, etwa … Minuten. Sag jetzt dem Engine-Agenten Bescheid, er nimmt die Stimmen auf und veröffentlicht es.“ Dazu, was offen blieb.

**Höchstens drei Runden je Prüfung.** Danach streichst oder ersetzt du, was noch schwer ist, und der Lektor prüft nur noch diese Stellen und was von ihnen abhängt. Trägt es immer noch nicht, fällt der ganze Strang weg. Fertig ist, was ein anderer für gut befunden hat, nicht, was du selbst für gelungen hältst.

**Nach jedem Schritt** schreibst du oben in `plan.md` den Stand („Schritt 3 fertig, weiter mit Schritt 4“), committest und pushst. Vielleicht macht ein Agent weiter, der sich an nichts erinnert.

**Der Spieler darf nichts Halbfertiges bekommen.** Alles auf `main` ist sofort in seiner App. Plan und Manuskript dürfen dort liegen, das Spiel lädt sie nicht. **Ab Schritt 5 arbeiten alle auf dem Branch `modul/<modul-id>`**, das steht dann auch im Stand. Schreib auf `main` in `plan.md` einen Hinweis darauf. Dort bleibt es auch nach Schritt 7. Der Engine-Agent nimmt die Stimmen auf und bringt es dann auf `main`. Erst damit ist es veröffentlicht.

**Wenn ihr anhaltet**, sag dem Auftraggeber: „Für `<modul-id>` ist der Engine-Agent dran. Starte mich danach neu mit: Mach als Autor mit `<modul-id>` weiter, nach docs/AUTOR.md.“

### Die anderen dazuholen

Starte jede Rolle als eigenen Agenten mit **frischem Gedächtnis**, nicht als Kopie von dir. Gib nur den Auftrag weiter, keine Erklärungen, Absichten oder Rechtfertigungen. Was nicht im Text steht, gibt es nicht.

> **Lektor, Plan:** Du bist Lektor. Arbeite nach docs/LEKTOR.md, Abschnitt „Den Plan prüfen“. Es geht um docs/manuskripte/`<modul-id>`/plan.md.
>
> **Setzer, Plan:** Du bist Setzer. Arbeite nach docs/MODUL-ANLEITUNG.md, Schritt 2. Es geht um docs/manuskripte/`<modul-id>`/plan.md.
>
> **Lektor, Manuskript:** Du bist Lektor. Arbeite nach docs/LEKTOR.md, Abschnitt „Das Manuskript prüfen“. Es geht um docs/manuskripte/`<modul-id>`/.
>
> **Setzer, Manuskript:** Du bist Setzer. Arbeite nach docs/MODUL-ANLEITUNG.md, Schritt 5 und 6. Es geht um docs/manuskripte/`<modul-id>`/. Melde dich danach mit den Startbefehlen. Schritt 7 machst du noch nicht.
>
> **Setzer, Änderungen:** Du bist Setzer. Arbeite nach docs/MODUL-ANLEITUNG.md. Übertrage die neuen Änderungen aus docs/manuskripte/`<modul-id>`/manuskript.md ins Modul und prüfe es nach Schritt 5.
>
> **Setzer, Übergabe:** Du bist Setzer. Arbeite nach docs/MODUL-ANLEITUNG.md, Schritt 7. Es geht um `<modul-id>`.
>
> **Testspieler:** Du bist Testspieler. Lies nur docs/LEKTOR.md, Abschnitt „Der Testspieler“, und halte dich genau daran. Dein Bericht kommt nach docs/manuskripte/`<modul-id>`/testspiel-1.md. Startbefehle für Durchgang 1 und 2: … *(vom Setzer)*

Kannst du keine Agenten starten, sag dem Auftraggeber, welcher Auftrag als Nächstes in einem neuen Gespräch dran ist, und gib ihm den Satz zum Kopieren. Prüf deine Arbeit nicht ersatzweise selbst.

### Der Erzählton

Steht in GESCHMACK.md noch kein Vorbild, schreib vor dem Planen drei Proben von je etwa 80 Wörtern: **dieselbe kleine Szene** in drei deutlich verschiedenen Tonlagen, alle passend zu WELTBAU.md, Teil B, Abschnitt 9. Sie hat nichts mit der Welt oder deinem Abenteuer zu tun. Zeig sie dem Auftraggeber und frag nur, welche ihm am besten gefällt. Die gewählte trägst du in GESCHMACK.md ein.

## 2. Der Plan

Zwei bis fünf Seiten. **Hier entsteht die Qualität.** Ein Loch in der Handlung ist im Plan ein Satz, im fertigen Abenteuer sind es zwanzig Szenen.

### Die Idee

1. Schreib **fünf Ideen** in je zwei Sätzen auf. Die ersten beiden sind meist die, auf die jeder kommt. Nimm sie nur, wenn sie einen eigenen Dreh haben.
2. Vergleiche mit den Abenteuern in der Modultabelle der Weltbibel. Fehlt dort die Beschreibung eines fertigen Abenteuers, lies seinen Plan oder seine Anfrage und trag sie nach. Such dir eine andere Art von Konflikt, andere Art von Auflösung, andere Stimmung.
3. Wähle die, bei der **jemand etwas Verständliches will und ein anderer mit ebenso gutem Grund dagegen ist**. Daraus entstehen Entscheidungen fast von selbst.
4. Fass sie in einem Satz zusammen: Wer will was, was steht dagegen, was geht verloren, wenn es scheitert?

### Das Faktenblatt

Das ist die Wahrheit hinter der Geschichte. **Was hier steht, gilt**, und jeder Satz im Manuskript muss dazu passen.

- **Was wirklich geschah**, der Reihe nach und mit Zeitangaben, auch das, was der Spieler nie erfährt.
- **Regeln:** Was kann das Ungewöhnliche, was kann es nicht, was kostet es? Was folgt daraus für den Alltag der Leute? Warum hat noch niemand das Problem gelöst?
- **Orte:** Wer kommt wie hinein, wie weit ist es, was sieht man von wo?
- **Figuren**, je wichtige Figur: Was will sie? Wovor hat sie Angst? Was verschweigt sie und warum? Was weiß sie, woher und seit wann? Was tut sie, wenn der Spieler nichts tut? Woran erkennt man sie nach einem Satz?
- **Persönlichkeit:** Zwei, drei Eigenschaften, die sich auch reiben dürfen, etwa großzügig und nachtragend. Zu jeder gehört eine **Handlung**, an der man sie erkennt, und eine Art zu reden. Frag dich in jeder Szene: Was würde genau diese Person jetzt tun, und was täte sie nie?
- **Wandlung**, nur wenn sie sich anbietet, höchstens bei ein oder zwei Figuren mit einem längeren Strang. Dann stehen hier mindestens vier Stufen: wie sie anfangs denkt, was daran rüttelt, wann sie zurückfällt oder zögert, woran man sieht, dass sie anders handelt. Jede Stufe hat einen Anlass, den der Spieler miterlebt, und liegt auf jedem Weg. Sie bleibt dabei dieselbe Person: Ihre Art zu reden ändert sich höchstens ein wenig. Hat der Spieler Einfluss auf die Wandlung, darf sie auch ausbleiben.
- **Orte, die in Erinnerung bleiben:** Zwei bis vier Schauplätze, die beeindrucken sollen. Was ist an jedem einmalig, und warum ist es so geworden?
- **Meinung ist keine Wahrheit:** Irrt sich eine Figur oder lügt sie, steht es hier.

### Die Handlung

**Verbinde Ereignisse mit „deshalb“ oder „aber“, nie mit „und dann“.** Kannst du eines streichen, ohne dass sich danach etwas ändert, streich es.

- **Was steht auf dem Spiel**, und zwar für jemanden, den der Spieler kennengelernt hat?
- **Der erste Haken** kommt in den ersten zwei Minuten: etwas stimmt nicht, jemand braucht etwas.
- **Offene Mitte:** mehrere Ziele in beliebiger Reihenfolge. Was man an einem Ort erfährt, verändert den Blick auf einen anderen.
- **Mindestens ein echter Rückschlag**, der nicht sofort repariert wird. Geschichten von KI sind oft zu harmonisch und zu glatt.
- **Ein Wendepunkt**, nach dem das Ziel anders aussieht als vorher. Nicht zu früh, meist nach der Hälfte.
- **Die Lage verschärft sich.** Wird sie zwei Stationen lang nicht ernster, enger oder persönlicher, fehlt etwas.
- **In der offenen Mitte steigt die Spannung mit dem Fortschritt**, nicht mit der Zeit: Nach dem ersten und nach dem zweiten erledigten Ziel geschieht etwas, egal, welches es war. Drei Ziele genügen. Schreib in den Plan, welche wenigen Tatsachen von der Reihenfolge abhängen. Je weniger es sind, desto sicherer stimmt jeder Satz.
- **Atempausen:** Wärme, Humor und Alltag zwischen den dunklen Stellen.
- **Fragen offen halten:** Zu jedem Zeitpunkt will der Spieler mindestens eine Sache wissen. Bevor eine Frage beantwortet ist, steht schon die nächste im Raum.
- **Verschiedene Enden**, die sich aus dem ergeben, was er getan hat. Mindestens zwei, keines davon eine bloße Strafe.

### Die Entscheidungen

Leg eine Liste an, mit einer Zeile je wichtige Entscheidung. Fünf bis acht sind für zwei Stunden gut.

| Entscheidung | Was man dabei weiß | Möglichkeit: Gewinn und Preis | Sofort spürbar | Später spürbar |
|---|---|---|---|---|

- **Jede Möglichkeit hat einen Reiz und einen Preis.** Ist eine klar die beste, ist es keine Entscheidung. Ändere sie oder streich sie.
- **Der Spieler weiß genug**, um sich etwas dabei zu denken. Folgen dürfen ihn überraschen, aber nie willkürlich sein. Er soll sagen: „Das hätte ich ahnen können.“
- **Werte gegen Werte** sind stärker als Risiko gegen Beute: Wahrheit oder Frieden, einer oder viele, Versprechen oder Vernunft.
- **Das Spiel urteilt nicht.** Verschiedene Antworten sind verschieden, nicht richtig und falsch.
- **Mindestens die Hälfte wirkt später nach**, hörbar und mit erkennbarem Grund: Jemand spricht ihn darauf an, eine Tür ist zu, jemand hilft.
- **Wege dürfen wieder zusammenlaufen**, wenn man merkt, wo man herkommt. So bleibt die Geschichte schreibbar.
- **Kleine Entscheidungen** ohne große Folgen sind erlaubt, wenn sie Charakter zeigen oder einen anderen Weg eröffnen. „Links oder rechts“ ohne jeden Hinweis ist keine.

### Besondere Spielideen

Das Spiel kann Gespräche, Erkundung, Proben mit Würfeln, Kämpfe, Rätsel mit frei gesprochener Antwort und Folgen, die man später hört. Reizt dich etwas anderes, etwa eine Verfolgungsjagd, gesammelte Hinweise oder Figuren, die sich merken, wie man sie behandelt, schreib es in den Plan, so wie es der Spieler erleben soll. Der Setzer klärt, ob es geht.

### Hinweise und Auflösungen

| Was später wichtig wird | Wo man es zum ersten Mal hört | Auflösung | Geht das auf jedem Weg? |
|---|---|---|---|

Nichts Entscheidendes fällt am Schluss vom Himmel, und nichts, was groß angekündigt wird, bleibt liegen.

**Plot-Twist: nur, wenn alles davon stimmt.** Sonst lass ihn weg, eine Geschichte ohne ist völlig in Ordnung.

- [ ] Rückblickend ergibt alles **mehr** Sinn als vorher.
- [ ] Mindestens drei Hinweise liegen vorher offen, und auf jedem Weg hört man wenigstens zwei davon.
- [ ] Jeder Hinweis hat beim ersten Hören eine andere, harmlose Erklärung.
- [ ] Er ändert, was der Spieler tun will, und führt zu einer Entscheidung.
- [ ] Der Erzähler hat nie gelogen. Figuren dürfen es, mit gutem Grund.
- [ ] Alle Figuren haben sich vorher so verhalten, wie sie es mit ihrem Wissen tun würden.
- [ ] Er ist nicht einer von diesen: alles nur geträumt, der Auftraggeber war der Böse, der Held ist auserwählt, der Verbündete verrät dich ohne Anlass.

### Der Rahmen

- **Umfang:** Länge, Stufen des Helden und Region. Hat der Auftraggeber nichts gesagt: zwei Stunden für Anfänger. Zwei Stunden heißen etwa 12.000 bis 18.000 geschriebene Wörter mit 25 bis 35 Orten, eine Ermittlung oder ein Rätselhaus darf anders aussehen. Lieber weniger Stationen, die etwas zu erzählen haben.
- **Zwei bis drei Einstiege** an verschiedenen gemeinsamen Orten der Welt: ein Gerücht, eine Begegnung. Alle führen in dieselbe Geschichte, und jeder lässt sich ablehnen.
- **Der Spieler darf jederzeit weggehen** und Tage später zurückkommen. Zeitdruck gibt es nur innerhalb einer Szene.
- **Er kann überall scheitern, aber nirgends stecken bleiben.** Ein Fehlschlag kostet etwas und führt auf einen anderen Weg.
- **Jede Kampfart kommt durch**: Nahkampf, Fernkampf, Magie. Kämpfe lassen sich oft umgehen, und Klugheit lohnt sich genauso. Nie zwei Pflichtkämpfe hintereinander.
- **Abwechslung** zwischen Gespräch, Erkundung, Rätsel und Kampf, alle 15 bis 25 Minuten ein guter Punkt zum Aufhören.
- **Folgen für später:** zwei bis vier Aussagen, die andere Geschichten aufgreifen dürfen. Greif selbst ein oder zwei aus der Weltbibel auf, wenn es passt. Wer sie nicht erlebt hat, hört einen neutralen Text.
- **Die Welt bleibt heil:** Gemeinsame Orte werden nicht zerstört, gemeinsame Figuren sterben nicht, die großen Rätsel der Welt bleiben offen.

## 3. Das Manuskript

Normale Sprache, ein Abschnitt je Ort oder Szene. Der Setzer muss alles daraus ablesen können, ohne zu raten.

> **Szene 12: In der Küche**
> *Kommt von: Szene 9, Szene 11. Nur, solange die Luke zu ist.*
>
> Der Regen trommelt auf das Dach. Die Müllerin stellt einen zweiten Becher hin, ohne zu fragen.
>
> Müllerin: „Im Keller ist jemand.“
>
> *Wenn der Spieler den Schuh gefunden hat:* Sie sieht auf den Schuh in deiner Hand und wird still.
>
> **Was tust du?**
> - die Luke öffnen → Szene 13
> - nach dem Schuh fragen → Szene 14 *(nur mit Schuh)*
> - gehen → zurück auf den Hof
>
> *Danach gilt: Die Müllerin weiß, dass du hier warst.*

- **Kursiv** steht alles, was nicht vorgelesen wird: Bedingungen, Folgen, Hinweise an den Setzer.
- **Jede wichtige Folge** steht als „Danach gilt: …“ und taucht später wieder als Bedingung auf.
- **Orte** haben eine lange Beschreibung für den ersten Besuch und einen Satz für jeden weiteren. Einmaliges geschieht in einer Szene, nicht in der Beschreibung. Sie muss auch beim zweiten Hören stimmen.
- **Kämpfe, Proben und Belohnungen** beschreibst du mit Worten: wie gefährlich, was macht es leichter, was geschieht bei Sieg und Flucht, was findet man. Die Zahlen setzt der Setzer.
- **Flucht gelingt immer. Eine Niederlage ist eine Spielregel:** Der Held erwacht am letzten Rastplatz und kann es wieder versuchen. Schreib dafür keine Szene, plane keine Gefangennahme, und lass niemanden darüber reden.
- **Rückblick:** drei bis sechs Sätze an den Wendepunkten, in Du-Form und Vergangenheit. Der letzte erzählt allein, wie es ausging.
- **Auftrag und Tipp:** für jeden Stand ein Satz, was zu tun ist, und ein Satz, der weiterhilft.
- **Personenliste** am Anfang: Name, Geschlecht, ungefähres Alter, zwei Worte zur Art zu sprechen.

**Auch diese Sätze liest das Spiel vor**, also schreibst du sie, nicht der Setzer:

| Was | Das braucht der Setzer von dir |
|---|---|
| Ort | Platz mit offener Auswahl oder Räume zum Umhergehen, dann mit Himmelsrichtungen. Kann man rasten? Bei Gefahr eine ehrliche Warnung, die neugierig macht |
| Gesperrter Weg | was man hört, solange es nicht geht, mit einer Andeutung, was helfen könnte |
| Ding, Gegenstand | fester Name, andere Wörter dafür, ein bis drei Sätze beim Ansehen, bei wichtigen mehr |
| Figur | ein Satz, wo sie steht und was sie gerade tut |
| Probe | Kraft, Geschick oder Geist, wie schwer, welche Erfahrung hilft, was geschieht bei gelungen und bei misslungen |
| Gegner | Name mit Artikel, Auftritt, Hinweis auf seine Schwäche, zwei bis drei Sätze für seine Treffer, je einer für Sieg und Flucht |
| Rätsel | Lösung als ein Wort, das man schon gehört hat, gleichwertige Antworten, naheliegende Irrtümer mit Erwiderung, zwei bis drei Hinweise, Ersatzweg |
| Folge für später | ein Aussagesatz: „Das Siegel ist zurück beim Müller.“ |

**Schreib jeden Weg so, als wäre er der einzige.** Bevor du eine Szene schreibst, frag dich: Auf welchen Wegen kommt man hierher, und was weiß man dann **sicher**? Nur darauf darf sich der Text beziehen. Alles andere bekommt ein „Wenn der Spieler …“. Das gilt auch für Figuren, die inzwischen woanders sind, etwas noch nicht wissen können oder denen man gerade etwas versprochen hat.

## 4. Erzählen fürs Ohr

Der Spieler hört nur zu, oft im Auto. Er sieht keinen Text und kann nicht zurückblättern.

### Mehr erzählen, seltener fragen

Eine Auswahl kostet ihn gut zehn Sekunden: vorlesen, überlegen, antworten. Ist die Erzählung davor genauso kurz, besteht das Spiel aus Warten.

| Moment | Neuer Text bis zur nächsten Auswahl |
|---|---|
| kleine Handlung, Nachfrage | 25 bis 50 Wörter |
| normale Szene, neuer Ort | 60 bis 120 Wörter |
| Ankunft, Enthüllung, Wendepunkt, Ende | 150 bis 250 Wörter in mehreren Absätzen |
| zweiter Besuch, Wiederholung | ein Satz, höchstens 15 Wörter |

Im Schnitt sollen es 60 bis 90 Wörter sein, der Setzer misst das nach.

- **Jede längere Passage bringt die Geschichte voran:** Jemand handelt, verrät etwas, irrt sich, die Lage kippt. Beliebiges Wetter ist keine Handlung. Eindrucksvolle Orte dürfen sich trotzdem Zeit nehmen, siehe unten.
- **Lass mehr geschehen, bevor du fragst.** Führt eine Szene nur mit „weiter“ in die nächste, fass beide zusammen.
- **Der Held entscheidet selbst.** Erzähl Folgen und Beobachtungen, aber nimm ihm keine wichtige Entscheidung ab.
- **Farbe darf sein:** eine Marotte, ein alter Streit, ein komischer Augenblick. Am besten verrät sie etwas über Welt oder Figuren.

### Erzählen ausführlich, entscheiden knapp

| | Erzählung | Entscheidung |
|---|---|---|
| Wie | ausführlich, spannend, anschaulich | kurz und nüchtern |
| Umfang | siehe Tabelle oben | je Möglichkeit drei bis fünf Wörter, höchstens acht |

- **Alles Wissenswerte kommt vorher.** Was hinter einer Möglichkeit steckt und was sie kostet, gehört in die Erzählung. Die Möglichkeit nennt nur noch die Handlung: „über die Brücke gehen“.
- **Der letzte Satz vor der Auswahl ist kurz** und sagt, worum es geht: „Die Brücke hält nicht mehr lange.“ Keine Frage, die stellt das Spiel.
- **Zwei bis drei Möglichkeiten sind ideal**, mehr als vier nur, wenn es nicht anders geht.
- **Jede beginnt anders**, ist ohne die übrigen verständlich und enthält keine Verneinung, die man überhören kann.

### Orte und Dinge beschreiben

**Wunsch des Spielers:** schön, ausführlich, nachvollziehbar, beeindruckend. Beim ersten Besuch darfst du schwelgen, bei besonderen Orten 150 bis 250 Wörter in mehreren Absätzen.

- **Führ das Ohr hindurch**, in einer festen Reihenfolge: vom Ganzen zum Einzelnen, von unten nach oben oder so, wie man hineingeht. Man soll den Ort danach aufzeichnen können.
- **Größe durch Vergleich**, nicht durch Beiwörter: „Der Torbogen ist so hoch, dass oben Krähen nisten, die man nicht hört“ statt „ein riesiger, gewaltiger Torbogen“.
- **Mindestens zwei Sinne** neben dem Sehen: wie es klingt, riecht, sich anfühlt.
- **Etwas bewegt sich**, oder jemand hat Spuren hinterlassen. Ein Ort erzählt, wer hier lebt oder lebte und was geschehen ist.
- **Eine Sache, die es nur hier gibt**, bleibt für den Schluss oder die Mitte aufgehoben.
- **Alles hat einen Grund.** Wer hat das gebaut, wovon lebt man hier, warum ist es verlassen? Du weißt es, auch wenn du es nicht aussprichst.
- **Nicht jeder Ort ist großartig.** Ein schlichter Flur bekommt zwei Sätze, dann wirkt die Halle dahinter.
- **Wichtige Gegenstände** beschreibst du genauso: woraus, wie alt, woran man sieht, wem sie gehörten.

### Figuren sprechen lassen

**Direkte Rede ist die erste Wahl**, wenn jemand etwas zu sagen hat. Nicht „Er warnt dich vor dem Keller“, sondern „Geh da nicht runter. Mein Bruder ist auch nur kurz gegangen.“

- **Man erkennt jeden an seiner Art zu reden.** Decke die Namen ab: Weißt du noch, wer spricht? Die Sprechweise kommt aus dem Wesen: Wer Angst hat, weicht aus. Wer recht haben will, zählt auf. Ein bis zwei Merkmale genügen, und sie bleiben.
- **Leute sagen selten genau, was sie meinen.** Sie weichen aus, wechseln das Thema, beantworten eine andere Frage.
- **Niemand erklärt, was beide schon wissen**, nur damit der Spieler es erfährt.
- **Gespräche dürfen leben:** Zwei fallen sich ins Wort, streiten, lügen. Mehr als drei Sprecher in einer Szene verwirren.
- **Repliken von ein bis vier Sätzen**, dazwischen eine Geste oder ein Geräusch. Vor der Rede ist klar, wer spricht.
- **Der Held spricht nicht selbst.** Was er sagt, erzählst du kurz.

### Stil

- **Zeigen statt benennen.** „Sie stellt den Becher so vorsichtig ab, als schliefe jemand“ statt „Sie ist nervös“.
- **Das eine genaue Detail** schlägt drei allgemeine. Gern ein Geräusch oder ein Geruch.
- **Streich, was man schon oft gelesen hat:** Schauer über den Rücken, Stille zum Zerreißen, Augen, die funkeln, Schatten, die tanzen. Auch die Muster von KI-Texten: „nicht nur, sondern auch“, Aufzählungen zu dritt am Satzende, bedeutungsschwere Schlusssätze, Figuren, die alles aussprechen und sich immer einig werden.
- **Kurze, verschieden lange Sätze.** Ein Absatz höchstens 70 Wörter, besser 40. Höchstens 250 Wörter am Stück.
- **Nur „du“.** Name, Geschlecht, Alter, Volk und Aussehen des Helden bleiben offen, ebenso Gefühle und Vergangenheit. „Der Gang riecht nach Rauch“ statt „Du hast furchtbare Angst“. Er ist kein Auserwählter.
- **Herkunft und Klasse** des Helden dürfen an einigen Stellen etwas ändern. Immer als Vorteil, nie als einziger Weg.
- **Was man benutzen kann, nennst du im Text**, am Ende und immer mit demselben Wort. Höchstens drei bis vier Dinge je Raum.
- **Namen** aus vertrauten deutschen Wörtern, die verschieden klingen. Keine Apostrophe, keine Fantasieschreibweisen.
- **Rätsel** löst man im Kopf, mit höchstens drei Teilen. Der Hinweis lässt sich wiederholen, und es gibt einen Ersatzweg.
- **Keine Klammern, Abkürzungen, Sonderzeichen oder Listen** im Spieltext.

## 5. Überarbeiten

Der Lektor hat recht damit, **dass** etwas nicht stimmt, aber nicht immer damit, **wie** man es löst. Such die Ursache. Eine langweilige Szene ist oft eine Szene, in der niemand etwas will.

1. Widersprüche und Löcher zuerst, im Faktenblatt und dann im Text.
2. Dann Entscheidungen und Spannung.
3. Dann Figuren und Sprache.
4. **Vor** der letzten Lektorenrunde: Lies jede Szene wie ein Hörer und streich, was nichts verrät, nichts verändert, nichts Schönes zeigt und keinen Spaß macht. Bevor ein Satz wegfällt, prüf in der Liste der Hinweise, ob er gebraucht wird.

Schreib in `lektorat.md` hinter jeden Befund, was du geändert hast oder warum nicht. **Ändert sich eine Tatsache**, such jede Stelle, die sie erwähnt.
