// Deutsch verstehen: Vereinheitlichen, Wortstämme, Klangähnlichkeit, Verben, Zahlen, Richtungen.
export function falte(s) {
  return String(s).toLowerCase()
    .replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ').trim();
}
export function stamm(w) {
  return w.length > 4 ? w.replace(/(ern|em|en|er|es|e|n|s)$/, '') : w;
}
const FUELL = new Set(('ich du er sie es wir ihr mich mir dich dir uns euch ihn ihm ihnen der die das den dem des ein eine einen einem einer eines ' +
  'zu zum zur in im ins an am ans auf aufs bei beim von vom fuer mit und oder aber doch mal bitte jetzt dann gern gerne moechte moecht will wuerde ' +
  'mag soll sollen kann koennte lass lasse uns einfach also ja aehm aeh hm okay ok nun noch da dort hier wieder ueber unter nach aus um so mein meine meinen ' +
  'meiner sein seine seinen seiner ihre ihren ihrer dein deine deinen dass ob ist sind bin habe hab als wie was gibt gibts').split(' '));

export function woerter(s) {
  const alle = falte(s).split(' ').filter(Boolean);
  const kern = alle.filter((w) => !FUELL.has(w));
  return kern.length ? kern : alle;
}

// Kölner Phonetik: "Klöppel" und "Klöpel" klingen gleich.
export function klang(w) {
  const s = falte(w).replace(/ /g, '');
  let r = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i], v = s[i - 1] || '', n = s[i + 1] || '';
    let k = '';
    if ('aeiouyj'.includes(c)) k = '0';
    else if (c === 'h') k = '';
    else if (c === 'b') k = '1';
    else if (c === 'p') k = n === 'h' ? '3' : '1';
    else if ('dt'.includes(c)) k = 'csz'.includes(n) && n ? '8' : '2';
    else if ('fvw'.includes(c)) k = '3';
    else if ('gkq'.includes(c)) k = '4';
    else if (c === 'c') k = 'sz'.includes(v) && v ? '8' : 'ahkloqrux'.includes(n) && n ? '4' : '8';
    else if (c === 'x') k = 'ckq'.includes(v) && v ? '8' : '48';
    else if (c === 'l') k = '5';
    else if ('mn'.includes(c)) k = '6';
    else if (c === 'r') k = '7';
    else if ('sz'.includes(c)) k = '8';
    else k = c;
    r += k;
  }
  r = r.replace(/(.)\1+/g, '$1');
  return r[0] + r.slice(1).replace(/0/g, '');
}

export function abstand(a, b) {
  let z = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const n = [i];
    for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, z[j] + 1, z[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    z = n;
  }
  return z[b.length];
}

// Verschiedene Wörter, mit denen Spieler dasselbe meinen.
const GLEICH = new Map([['neuigkeit', 'neues neuigkeiten neuigkeit geruecht geruechte klatsch']].flatMap(([k, l]) => l.split(' ').map((w) => [w, k])));

const aehnlichSpeicher = new Map();
export function aehnlich(a, b) {
  if (a === b) return 1;
  const s = a + '|' + b;
  if (aehnlichSpeicher.has(s)) return aehnlichSpeicher.get(s);
  const x = stamm(a), y = stamm(b);
  let r = 0;
  if (x === y) r = 1;
  else if (GLEICH.has(a) && GLEICH.get(a) === GLEICH.get(b)) r = 0.95;
  // "Sieh dir den Stein an" meint die Option "Stein betrachten".
  else if (verbVon.has(a) && verbVon.get(a) === verbVon.get(b)) r = 0.6;
  // Kurzform eines zusammengesetzten Wortes: "zum Tor" meint das Stadttor.
  else if (a.length >= 3 && b.length >= a.length + 3 && b.endsWith(a)) r = 0.8;
  else if (x.length >= 4 && y.length >= 4 && (a.includes(y) || b.includes(x))) r = 0.8;
  else if (a.length >= 5 && b.length >= 5 && (a.includes(b) || b.includes(a))) r = 0.8;
  else if (x.length >= 4 && y.length >= 4 && klang(a).length >= 3 && klang(a) === klang(b)) r = 0.85;
  else if (x.length >= 4 && y.length >= 4) {
    const v = 1 - abstand(x, y) / Math.max(x.length, y.length);
    if (v >= 0.75) r = v * 0.9;
  }
  if (aehnlichSpeicher.size > 20000) aehnlichSpeicher.clear();
  aehnlichSpeicher.set(s, r);
  return r;
}

// kandidaten: [{ namen: [string], ... }]. Liefert absteigend [{ k, punkte, eingabe }], eingabe: wie viel vom Gesagten zum Namen passt.
export function vergleiche(eingabe, kandidaten) {
  const ein = woerter(eingabe);
  if (!ein.length) return [];
  const paare = ein.slice(1).map((w, i) => ein[i] + w);
  const listen = kandidaten.map((k) => k.namen.map((n) => woerter(n)).filter((l) => l.length));
  const haeufig = new Map();
  listen.forEach((ls) => new Set(ls.flat().map(stamm)).forEach((w) => haeufig.set(w, (haeufig.get(w) || 0) + 1)));
  const gewicht = (w) => 1 / Math.sqrt(haeufig.get(stamm(w)) || 1);
  return kandidaten.map((k, i) => {
    let punkte = 0, anteil = 0;
    for (const liste of listen[i]) {
      let treffer = 0, summe = 0;
      const benutzt = new Map();
      for (const w of liste) {
        const g = gewicht(w);
        summe += g;
        let bester = 0, wer = -1;
        ein.forEach((e, j) => { const v = aehnlich(e, w); if (v > bester) { bester = v; wer = j; } });
        paare.forEach((e, j) => { const v = aehnlich(e, w); if (v > bester) { bester = v; wer = j; benutzt.set(j + 1, v); } });
        treffer += bester * g;
        if (wer >= 0) benutzt.set(wer, Math.max(benutzt.get(wer) || 0, bester * Math.min(1, g * 1.2)));
      }
      const vomNamen = treffer / summe;
      const vonEingabe = [...benutzt.values()].reduce((a, b) => a + b, 0) / ein.length;
      const p = 0.6 * Math.max(vomNamen, vonEingabe) + 0.4 * Math.min(vomNamen, vonEingabe);
      if (p > punkte) { punkte = p; anteil = vonEingabe; }
    }
    return { k, punkte, eingabe: anteil };
  }).sort((a, b) => b.punkte - a.punkte);
}

const ZAHLEN = { eins: 1, erste: 1, erstens: 1, ersten: 1, erstes: 1, zwei: 2, zwo: 2, zweite: 2, zweitens: 2, zweiten: 2, zweites: 2, drei: 3, dritte: 3, drittens: 3, dritten: 3, drittes: 3, vier: 4, vierte: 4, vierten: 4, fuenf: 5, fuenfte: 5, fuenften: 5, sechs: 6, sechste: 6, sechsten: 6, sieben: 7, siebte: 7, acht: 8, achte: 8, neun: 9, neunte: 9, zehn: 10, zehnte: 10, elf: 11, zwoelf: 12 };
const ZAHLFUELL = new Set('option nummer nr die der das den moeglichkeit antwort auswahl nehme nimm ich waehle waehl wahl bitte also dann mal mach weg'.split(' '));
export function zahl(s) {
  const w = falte(s).split(' ').filter((x) => x && !ZAHLFUELL.has(x));
  if (w.length !== 1) return null;
  if (/^\d{1,2}$/.test(w[0])) return Number(w[0]);
  return ZAHLEN[w[0]] || null;
}

const RICHTUNGEN = {
  norden: 'norden nord noerdlich nordwaerts', sueden: 'sueden sued suedlich suedwaerts', osten: 'osten ost oestlich ostwaerts', westen: 'westen west westlich westwaerts',
  hoch: 'hoch rauf oben aufwaerts hinauf empor herauf', runter: 'runter unten hinunter hinab abwaerts herunter tiefer',
  raus: 'raus hinaus draussen heraus', rein: 'rein hinein drinnen herein',
};
export const RICHTUNGSNAMEN = { norden: 'Norden', sueden: 'Süden', osten: 'Osten', westen: 'Westen', hoch: 'oben', runter: 'unten', raus: 'draußen', rein: 'drinnen' };
const richtungVon = new Map(Object.entries(RICHTUNGEN).flatMap(([r, l]) => l.split(' ').map((w) => [w, r])));
export function richtung(s) {
  for (const w of falte(s).split(' ')) if (richtungVon.has(w)) return richtungVon.get(w);
  return null;
}

export const VERBEN = {
  gehen: 'geh gehe gehen lauf laufe laufen betrete betreten steig steige steigen reise reisen folge folgen wander wandere wandern marschiere kriech krieche tritt trete renn renne',
  untersuchen: 'untersuch untersuche untersuchen schau schaue schauen sieh siehe sehe sehen seh betrachte betrachten begutachte inspiziere durchsuche durchsuchen durchsuch such suche ansehen anschauen beschreibe hoer hoere lausche horche riech rieche beruehre fuehle',
  nehmen: 'nimm nehme nehmen hol hole holen heb hebe heben greif greife pack packe einstecken steck sammle sammel aufheben mitnehmen einpacken schnapp',
  oeffnen: 'oeffne oeffnen aufmachen aufschliessen aufbrechen schliess schliesse entriegle entriegeln knack knacke aufschlagen',
  benutzen: 'benutz benutze benutzen verwende verwenden nutze nutzen einsetzen anwenden probier probiere versuch versuche setz setze wende gebrauche leg lege stell stelle entzuende zuende',
  reden: 'red rede reden sprich spreche sprechen frag frage fragen unterhalte begruess begruesse sag sage ansprechen rufe ruf erzaehl erzaehle erzaehlen plauder plaudere',
  lesen: 'lies lese lesen vorlesen entziffere', druecken: 'drueck druecke druecken schieb schiebe schieben verschiebe stoss stosse stemm stemme',
  ziehen: 'zieh ziehe ziehen reiss reisse', drehen: 'dreh drehe drehen kurbel kurble kurbeln',
  schlagen: 'schlag schlage schlagen laeute laeuten hau haue klopf klopfe klopfen zerschlag zerschlage zerbrich zerstoere zertruemmere',
  singen: 'sing singe singen summ summe summen pfeif pfeife spiel spiele anstimmen stimm stimme', geben: 'gib gebe geben ueberreiche schenk schenke reiche zeig zeige',
  trinken: 'trink trinke trinken schluck', essen: 'iss esse essen', angreifen: 'angreifen angriff kaempf kaempfe kaempfen attackier attackiere toete bekaempfe zuschlagen',
  fliehen: 'flieh fliehe fliehen fluecht fluechte fluechten flucht abhauen weglaufen', anlegen: 'anlegen anziehen ausruesten trag trage ruest rueste',
  klettern: 'kletter klettere klettern erklimm erklimme', rasten: 'rast raste rasten ruh ruhe ausruhen schlaf schlafe schlafen lagern uebernachte uebernachten',
};
const verbVon = new Map(Object.entries(VERBEN).flatMap(([v, l]) => l.split(' ').map((w) => [w, v])));
const TRENNBAR = [
  [/^(mach|mache|schliess|schliesse|brich|breche|klapp|klappe)\b.* auf$/, 'oeffnen'], [/^(schau|schaue|sieh|sehe|seh)\b.* an$/, 'untersuchen'],
  [/\bgreif\w*\b.* an$/, 'angreifen'], [/^(zieh|ziehe|leg|lege)\b.* an$/, 'anlegen'], [/\b(lauf|laufe|renn|renne|hau|haue)\b.* (weg|ab)$/, 'fliehen'], [/^sprich\w*\b.* an$/, 'reden'],
];
// Liefert { verb, rest }: rest ist die Eingabe ohne das Verb.
export function verb(s) {
  let f = falte(s).replace(/^(ich |bitte |dann |jetzt |und |moechte |will |wuerde gerne? )+/, '');
  for (const [m, v] of TRENNBAR) if (m.test(f)) return { verb: v, rest: f.split(' ').slice(1, -1).join(' ') || f };
  const w = f.split(' ');
  for (let i = 0; i < w.length; i++) if (verbVon.has(w[i])) return { verb: verbVon.get(w[i]), rest: w.filter((_, j) => j !== i).join(' ') };
  return { verb: null, rest: f };
}
export const VERBNAMEN = { untersuchen: 'untersuchen', nehmen: 'nehmen', oeffnen: 'öffnen', benutzen: 'benutzen', reden: 'ansprechen', lesen: 'lesen', druecken: 'drücken', ziehen: 'ziehen', drehen: 'drehen', schlagen: 'anschlagen', singen: 'ansingen', geben: 'geben', trinken: 'trinken', essen: 'essen', klettern: 'erklettern', angreifen: 'angreifen' };
