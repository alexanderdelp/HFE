// Alle Sätze, die die Engine selbst spricht.
export const P = {
  unklar: ['Das habe ich nicht verstanden.', 'Das konnte ich nicht zuordnen.', 'Wie meinst du das?'],
  raetsel: {
    antwort: 'Sag deine Antwort. Oder wähle:', gehoert: 'Ich habe „{}“ verstanden.', falsch: ['Das passt nicht.', 'Das ist es nicht.', 'Das führt nicht weiter.'],
    kurz: 'Sag mir nur deine Antwort, am besten in ein oder zwei Wörtern.', ratlos: 'Das macht nichts. Du kannst jederzeit später weiterraten.', ratlosHinweis: 'Das macht nichts. Sag Hinweis, dann bekommst du Hilfe.',
    hinweis: 'einen Hinweis hören', wieder: 'die Hinweise wiederholen', gehen: 'später antworten', gegangen: 'Du lässt die Frage vorerst offen.',
  },
  hilfeKurz: 'Du kannst sagen: nochmal, wo bin ich, was kann ich tun, Rucksack, Auftrag oder Tipp.',
  anleitung: 'An großen Orten nenne ich dir nummerierte Möglichkeiten. Sag die Nummer oder sag einfach, was du willst.\n\nIn Höhlen und Gebäuden bewegst du dich frei: Sag eine Richtung, zum Beispiel Norden, oder untersuche etwas, nimm etwas, öffne etwas.\n\nJederzeit gehen: nochmal, wo bin ich, was kann ich tun, Rucksack, Charakter, Auftrag, Tipp und was bisher geschah.\n\nDu kannst aus jedem Kampf fliehen. Wer zu Boden geht, wacht am letzten Lagerplatz wieder auf und verliert nichts.',
  nichts: ['Das bringt hier nichts.', 'Nichts passiert.', 'So kommst du hier nicht weiter.'],
  nichtMitnehmen: 'Das kannst du nicht mitnehmen.',
  nichtsBesonderes: 'Du bemerkst nichts Besonderes.',
  umsehen: 'Orte, die du schon kennst, beschreibe ich nur kurz. Sag umsehen, wenn du alles noch einmal hören willst.',
  keinWeg: 'Dort geht es nicht weiter.',
  ohnmacht: 'Dir wird schwarz vor Augen.\n\nAls du wieder zu dir kommst, liegst du am letzten Lagerplatz. Jemand hat dich hergebracht und zugedeckt. Du hast nichts verloren.',
  ausgeruht: 'Du ruhst dich aus, bis die Müdigkeit aus den Knochen ist. Deine Lebenskraft ist wieder voll.',
  leichterSieg: ['Das ist kein Gegner für dich. Ein Zug, und {der} ist besiegt.', 'Du brauchst nur einen Augenblick, dann ist {der} besiegt.'],
  treffer: {
    nahkampf: ['Dein Hieb sitzt.', 'Du findest eine Lücke und schlägst zu.', 'Ein sauberer Treffer.'],
    fernkampf: ['Dein Schuss trifft.', 'Du zielst kurz und triffst.', 'Der Schuss sitzt.'],
    magie: ['Deine Magie trifft.', 'Ein Funke löst sich aus deiner Hand und trifft.', 'Du rufst die Kraft, und sie gehorcht.'],
  },
  stark: {
    nahkampf: ['Ein mächtiger Schlag!', 'Du legst alle Kraft hinein, und es kracht.'],
    fernkampf: ['Ein Meisterschuss!', 'Der Schuss trifft genau die richtige Stelle!'],
    magie: ['Die Magie bricht mit voller Wucht hervor!', 'Ein greller Blitz, ein Volltreffer!'],
  },
  zustand: [['{Der} steht noch sicher.', '{Der} steckt das weg.'], ['{Der} ist angeschlagen.', '{Der} wankt.'], ['{Der} kann sich kaum noch halten.', 'Lange hält {der} nicht mehr durch.']],
  gegner: {
    trifft: ['Dann wirst du selbst getroffen.', 'Der Gegenschlag trifft dich.', 'Du musst einen Treffer einstecken.'],
    verfehlt: ['Dem Gegenschlag weichst du aus.', 'Der Gegenschlag geht ins Leere.'],
    abgewehrt: ['Den Gegenschlag wehrst du zum Teil ab.', 'Du lenkst den Gegenschlag halb zur Seite.'],
    betaeubt: ['Zum Gegenschlag kommt es nicht.'], zuweit: ['Noch ist genug Abstand zwischen euch.'],
  },
  flucht: ['Du reißt dich los und rennst.', 'Du brichst den Kampf ab und bringst dich in Sicherheit.'],
  gewinn: ['{Der} ist besiegt.', 'Der Kampf ist vorbei. {Der} rührt sich nicht mehr.'],
};
const FORMEN = { der: ['der', 'den', 'dem'], die: ['die', 'die', 'der'], das: ['das', 'das', 'dem'], plural: ['die', 'die', 'den'] };
export function beuge(satz, gegner) {
  const [n, a, d] = FORMEN[gegner.artikel] || FORMEN.der;
  const gross = (s) => s[0].toUpperCase() + s.slice(1);
  return satz.replace(/\{(Der|der|den|dem)\}/g, (_, f) => (f === 'Der' ? gross(n) : { der: n, den: a, dem: d }[f]) + ' ' + gegner.name);
}
