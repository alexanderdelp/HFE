// Alle Sätze, die die Engine selbst spricht.
export const P = {
  unklar: ['Das habe ich nicht verstanden.', 'Das konnte ich nicht zuordnen.', 'Wie meinst du das?'],
  hilfeKurz: 'Du kannst sagen: nochmal, wo bin ich, was kann ich tun, Rucksack, Auftrag oder Tipp.',
  anleitung: 'An großen Orten nenne ich dir nummerierte Möglichkeiten. Sag die Nummer oder sag einfach, was du willst.\n\nIn Höhlen und Gebäuden bewegst du dich frei: Sag eine Richtung, zum Beispiel Norden, oder untersuche etwas, nimm etwas, öffne etwas.\n\nJederzeit gehen: nochmal, wo bin ich, was kann ich tun, Rucksack, Charakter, Auftrag, Tipp und was bisher geschah.\n\nDu kannst aus jedem Kampf fliehen. Wer zu Boden geht, wacht am letzten Lagerplatz wieder auf und verliert nichts.',
  nichts: ['Das bringt hier nichts.', 'Nichts passiert.', 'So kommst du hier nicht weiter.'],
  nichtMitnehmen: 'Das kannst du nicht mitnehmen.',
  nichtsBesonderes: 'Du bemerkst nichts Besonderes.',
  keinWeg: 'Dort geht es nicht weiter.',
  ohnmacht: 'Dir wird schwarz vor Augen.\n\nAls du wieder zu dir kommst, liegst du am letzten Lagerplatz. Jemand hat dich hergebracht und zugedeckt. Du hast nichts verloren.',
  ausgeruht: 'Du ruhst dich aus, bis die Müdigkeit aus den Knochen ist. Deine Lebenskraft ist wieder voll.',
  heldTrifft: ['Dein Hieb sitzt.', 'Du triffst.', 'Du findest eine Lücke und schlägst zu.', 'Ein sauberer Treffer.'],
  heldStark: ['Ein mächtiger Schlag!', 'Du legst alle Kraft hinein, und es kracht.', 'Volltreffer!'],
  feindTrifft: ['{Der} trifft dich.', '{Der} erwischt dich.', '{Der} schlägt zurück und trifft.'],
  feindDaneben: ['{Der} verfehlt dich.', 'Du weichst {dem} aus.', 'Du bist schneller, der Gegenschlag geht ins Leere.'],
  flucht: ['Du reißt dich los und rennst.', 'Du brichst den Kampf ab und bringst dich in Sicherheit.'],
  gewinn: ['{Der} ist besiegt.', 'Der Kampf ist vorbei. {Der} rührt sich nicht mehr.'],
};
const FORMEN = { der: ['der', 'den', 'dem'], die: ['die', 'die', 'der'], das: ['das', 'das', 'dem'], plural: ['die', 'die', 'den'] };
export function beuge(satz, gegner) {
  const [n, a, d] = FORMEN[gegner.artikel] || FORMEN.der;
  const gross = (s) => s[0].toUpperCase() + s.slice(1);
  return satz.replace(/\{(Der|der|den|dem)\}/g, (_, f) => (f === 'Der' ? gross(n) : { der: n, den: a, dem: d }[f]) + ' ' + gegner.name);
}
