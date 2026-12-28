import test from 'node:test';
import assert from 'node:assert/strict';
import { baueWelt } from '../engine/lader.js';
import { Spiel, neuerZustand } from '../engine/spiel.js';
import { auswerten } from '../engine/ausdruck.js';
import { zahl, verb, richtung, klang } from '../engine/wortschatz.js';
import { pruefeAntwort } from '../engine/raetsel.js';
import { readFileSync } from 'node:fs';
import { pruefe, FELDER, EFFEKTE, FUNKTIONEN } from '../engine/pruefer.js';
import { lade, spiele } from '../tools/laden.mjs';
import { laufe } from '../tools/bot.mjs';
import yaml from '../vendor/js-yaml.mjs';

const text = (aus) => aus.map((a) => a.text || a.liste?.map((o) => o.text ?? o).join(' | ')).join('\n');
const technik = () => { const w = lade('technik'); return new Spiel(w, neuerZustand(w, 5)); };
function held(klasse = 'Eisenwacht') { const s = technik(); s.beginne(); s.eingabe('Berggeboren'); s.eingabe(klasse); return s; }
const klein = (...quellen) => baueWelt(quellen.map((q) => { const inhalt = yaml.load(q); return { id: inhalt.modul.id, dokumente: [{ datei: 'x.yaml', inhalt }] }; }));

test('Bedingungen', () => {
  const u = { variable: (n) => ({ a: true, b: false, stufe: 3 })[n], funktion: (n, x) => n === 'hat' && x[0] === 'seil' };
  for (const [q, soll] of [['a und nicht b', true], ['a und b oder stufe >= 3', true], ['nicht (a oder b)', false], ['hat(seil) und stufe < 3', false], ['stufe == 3', true]]) assert.equal(Boolean(auswerten(q, u)), soll, q);
  assert.throws(() => auswerten('a und und b', u));
  assert.throws(() => auswerten('hat(seil', u));
});

test('Zahlen, Verben, Richtungen, Klang', () => {
  assert.equal(zahl('Option zwei'), 2); assert.equal(zahl('die erste bitte'), 1); assert.equal(zahl('3.'), 3); assert.equal(zahl('ich nehme die zwo'), 2); assert.equal(zahl('zwei Wölfe angreifen'), null);
  assert.equal(verb('schau dir die Truhe an').verb, 'untersuchen'); assert.equal(verb('ich mache die Kiste auf').verb, 'oeffnen'); assert.equal(verb('greif den Wolf an').verb, 'angreifen');
  assert.equal(richtung('geh nach Norden'), 'norden'); assert.equal(richtung('die Treppe hinunter'), 'runter');
  assert.equal(klang('Klöppel'), klang('Klöpel'));
});

test('Viele Wege führen zum selben Ziel', () => {
  for (const satz of ['zwei', '2', 'Option zwei', 'zum Brunnen', 'ich geh zum Brunnen', 'Brunen', 'ich möchte bitte zum Brunnen gehen', 'lass uns zum Brunnen']) {
    const s = held(); s.eingabe(satz);
    assert.equal(s.z.ort, 'technik:brunnen', satz);
  }
});
test('Hör-Alternativen: die verständlichste gewinnt', () => {
  const s = held(); s.eingabe(['zum Brummen Bär Quatsch', 'zum Laden']);
  assert.equal(s.z.ort, 'technik:laden');
});
test('Unverständliches ändert nichts und bietet Hilfe', () => {
  const s = held(), ort = s.z.ort; s.eingabe('xylophon quark');
  assert.match(text(s.eingabe('rhabarber')), /nochmal, wo bin ich/);
  assert.equal(s.z.ort, ort);
});

test('Alle zwölf Helden lassen sich erschaffen, auch über "mehr"', () => {
  const w = lade('technik');
  for (const h of Object.values(w.herkuenfte)) for (const k of Object.values(w.klassen)) {
    const s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
    s.eingabe('mehr'); s.eingabe(h.name); s.eingabe(k.name);
    assert.equal(s.z.held.herkunft, h.id); assert.equal(s.z.held.klasse, k.id);
    assert.equal(s.z.frage, null); assert.equal(s.z.ort, 'technik:startplatz');
    assert.equal(s.z.kann.length, 2);
    assert.equal(s.wert('kraft') + s.wert('geschick') + s.wert('geist'), 5, 'alle gleich stark');
  }
});
test('Alle Möglichkeiten werden auf einmal vorgelesen', () => {
  const s = technik(), aus = s.beginne(), o = aus.find((a) => a.art === 'optionen');
  assert.equal(o.liste.length, 4);
  for (const h of Object.values(s.welt.herkuenfte)) assert.ok(aus.some((a) => a.art === 'text' && a.text.startsWith(h.name + '. ')), h.name);
  for (const n of [4, 5, 6, 9]) {
    const w = klein(`{modul: {id: a, titel: A, typ: welt, start: {ort: x}}, orte: {x: {name: X, typ: ort, lager: true, text: T., optionen: [${Array.from({ length: n }, (_, i) => `{text: Sache ${'abcdefghi'[i]}, bleib: true}`)}]}}}`);
    const l = new Spiel(w, neuerZustand(w, 1)).beginne().find((a) => a.art === 'optionen'); assert.equal(l.liste.length, n);
  }
});
test('Stimmen: @ nennt den Sprecher und ist nie zu hören, der Prüfer kennt Figuren ohne Ort', () => {
  const mit = (figuren, text) => klein(`{modul: {id: a, titel: A, typ: welt, start: {ort: x}}, orte: {x: {name: X, typ: ort, lager: true, text: "${text}", optionen: [{text: warten, bleib: true}]}}, figuren: ${figuren}}`);
  const w = mit('{geist: {name: Geist, stimme: {geschlecht: neutral, alter: alt, tempo: ruhig, variante: 2}}, echo: {name: Echo, stimme: {wie: geist}}}', 'Es wird kalt. „@geist Wer ist da?“ „@a:echo Ist da?“');
  assert.deepEqual(pruefe(w).fehler, []); assert.doesNotMatch(pruefe(w).warnungen.join(), /@|stimme/);
  assert.ok(new Spiel(w, neuerZustand(w, 1)).beginne().some((a) => a.text === 'Es wird kalt. „Wer ist da?“ „Ist da?“'));
  const p = (f, t) => { const e = pruefe(mit(f, t)); return [...e.fehler, ...e.warnungen, ...e.hinweise].join('\n'); };
  assert.match(p('{}', '„@niemand Hallo.“'), /figuren.niemand, das gibt es nicht/);
  assert.match(p('{}', '„Hallo.“'), /wörtliche Rede ohne Sprecher/);
  assert.match(p('{}', 'Hallo @ alle.'), /"@" steht nur/);
  assert.match(p('{g: {name: G}}', 'T.'), /"ort" fehlt/);
  assert.match(p('{g: {name: G, stimme: {geschlecht: frau}}}', 'T.'), /stimme.alter fehlt[^]*"frau" gibt es nicht/);
  assert.match(p('{g: {name: G, stimme: {wie: g}}}', 'T.'), /braucht eine eigene Stimme/);
});
test('Bekannte Orte werden kurz beschrieben, auf Wunsch wieder ausführlich', () => {
  const w = klein('{modul: {id: a, titel: A, typ: welt, start: {ort: x}}, orte: {x: {name: X, typ: ort, lager: true, text: Lang und breit., kurz: Knapp., wege: [{nach: y, name: rüber}]}, y: {name: Y, typ: ort, text: Drüben., kurz: Da., wege: [{nach: x, name: zurück}]}}}');
  const s = new Spiel(w, neuerZustand(w, 1)), hoert = (l) => l.filter((x) => x.art === 'text').map((x) => x.text).join(' ');
  assert.match(hoert(s.beginne()), /Lang und breit/); s.eingabe('rüber');
  const zurueck = hoert(s.eingabe('zurück')); assert.match(zurueck, /^Knapp\. .*Sag umsehen/); assert.doesNotMatch(zurueck, /Lang/);
  for (const t of ['umsehen', 'beschreib mir den Ort', 'Beschreibe mir den Ort noch einmal ausführlich', 'ausführlich bitte', 'genauer']) assert.match(hoert(s.eingabe(t)), /Lang und breit/, t);
  s.eingabe('rüber'); assert.equal(hoert(s.eingabe('zurück')), 'Knapp.', 'der Hinweis kommt nur einmal');
});
test('Heldenfrage lässt sich nicht überspringen', () => {
  const s = technik(); s.beginne(); s.eingabe('zum Brunnen');
  assert.ok(s.z.frage); assert.equal(s.z.held.herkunft, null);
});

test('Raum: Hebel, gesperrter Weg, Schlüssel, Gefahrenwarnung', () => {
  const s = held(); s.eingabe('ins Testgebäude');
  assert.match(text(s.eingabe('nach Osten')), /Hebel/);
  s.eingabe('zieh den Hebel'); assert.equal(s.z.vars['technik:schalter_an'], true);
  assert.match(text(s.eingabe('öffne die Kiste')), /Schlüssel/);
  s.z.inventar['technik:schluessel'] = 1;
  s.eingabe('mach die Truhe mit dem Schlüssel auf'); assert.ok(s.z.inventar['technik:schutzweste']);
  assert.match(text(s.eingabe('Osten')), /stärkerer/); assert.equal(s.z.ort, 'technik:raum_a');
  s.eingabe('nein'); assert.equal(s.z.ort, 'technik:raum_a');
  s.eingabe('Osten'); s.eingabe('ja'); assert.equal(s.z.ort, 'technik:raum_c'); assert.ok(s.z.kampf);
});

test('Kampf: höchstens drei Vorschläge, Flucht klappt immer, Tod kostet nichts', () => {
  for (const k of ['Eisenwacht', 'Pfadschütze', 'Zeichenkundiger']) {
    const s = held(k); s.eingabe('ins Testgebäude'); const aus = s.eingabe('Norden');
    assert.ok(aus.find((a) => a.art === 'optionen').liste.length <= 3);
    s.eingabe('fliehen'); assert.equal(s.z.kampf, null); assert.equal(s.z.ort, 'technik:raum_a');
    s.eingabe('Norden'); s.z.held.leben = 1; s.z.kampf.held = 1;
    const vorher = JSON.stringify(s.z.inventar);
    for (let i = 0; i < 30 && s.z.kampf; i++) { s.z.kampf.leben = 99; s.eingabe('angreifen'); }
    assert.equal(s.z.ort, 'technik:startplatz'); assert.equal(s.z.held.leben, s.z.held.max); assert.equal(JSON.stringify(s.z.inventar), vorher);
  }
});
test('Kampf: Fähigkeit nur einmal, Kampfart beim Namen', () => {
  const s = held('Pfadschütze'); s.eingabe('ins Testgebäude'); s.eingabe('Norden'); s.z.kampf.leben = 500;
  s.eingabe('Zielschuss'); assert.ok(s.z.kampf.benutzt.includes('weitgrund:zielschuss'));
  assert.ok(!s.optionen().some((o) => o.label === 'Zielschuss'));
  assert.equal(s.deute('mit dem Bogen').aktion.art, 'fernkampf'); assert.equal(s.deute('Nahkampf').aktion.art, 'nahkampf');
  assert.equal(s.deute('hau ab').aktion.zug, 'flucht');
});
test('Bessere Ausrüstung wirkt und wird von selbst angelegt', () => {
  const s = held(), g = s.welt.gegner['technik:automat'], vorher = s.profil(g);
  s.erhalte('technik:feuerklinge'); const p = s.profil(g);
  assert.ok(p.waffen.nahkampf.bonus > vorher.waffen.nahkampf.bonus); assert.equal(p.waffen.nahkampf.eigenschaft, 'feuer');
  s.verliere('technik:feuerklinge'); assert.equal(s.z.ausruestung.nahkampf, 'weitgrund:kurzschwert');
});
test('Stufenaufstieg: drei Verbesserungen zur Wahl', () => {
  const s = held(); s.z.held.ep = 10; s.eingabe('umsehen');
  assert.equal(s.z.frage.optionen.length, 3); const vorher = s.z.held.stufe; s.eingabe('eins');
  assert.equal(s.z.frage, null); assert.equal(vorher, 2);
});

function bisBericht(s, wie) {
  s.eingabe('in den Laden'); s.eingabe('mit dem Verkäufer reden'); if (!s.z.abenteuer['technik-abenteuer']) s.eingabe('annehmen');
  s.eingabe('zurück'); s.eingabe('zum Brunnen'); s.eingabe('in den Keller');
  assert.match(text(s.eingabe('drück den Knopf')), /im Weg/);
  if (wie === 'kurbel') { s.eingabe('greif den Wächter an'); s.eingabe('mit der Kurbel'); } else {
    s.eingabe('greif den Wächter an'); s.eingabe('den Wächter angreifen'); s.eingabe('fliehen'); assert.equal(s.z.kampf, null);
    s.eingabe('greif den Wächter an'); s.eingabe('den Wächter angreifen'); for (let i = 0; i < 20 && s.z.kampf; i++) s.eingabe('angreifen');
  }
  assert.equal(s.z.vars['technik-abenteuer:waechter_weg'], true);
  s.eingabe('drück den Knopf'); s.eingabe('nach oben'); s.eingabe('zum Startplatz'); s.eingabe('Laden'); s.eingabe('Verkäufer'); s.eingabe('vom Knopf berichten');
}
test('Kurzformen und gleichbedeutende Wörter werden verstanden', () => {
  const w = klein(`modul: {id: m, titel: M, typ: welt, start: {ort: a}}
orte:
  a: {name: Platz, typ: ort, hin: zum Platz, lager: true, text: Ein Platz., wege: [{nach: b}, {nach: c}], optionen: [{text: nach Neuigkeiten fragen, antwort: Nichts Neues.}, {text: Markierungspfähle betrachten, antwort: Weiße Pfähle.}]}
  b: {name: Lindenkap, typ: ort, hin: zum Lindenkap, text: Ein Kap., wege: [{nach: a}]}
  c: {name: Stadttor, typ: ort, hin: zum Stadttor, text: Ein Tor., wege: [{nach: a}]}`), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  s.eingabe('zum Kap'); assert.equal(s.z.ort, 'm:b'); s.eingabe('zurück'); s.eingabe('ich geh zum Tor'); assert.equal(s.z.ort, 'm:c'); s.eingabe('zurück');
  assert.match(text(s.eingabe('sieh dir die Pfähle an')), /Weiße Pfähle/);
  for (const x of ['was gibts Neues', 'was gibt es Neues', 'irgendwelche Gerüchte']) assert.match(text(s.eingabe(x)), /Nichts Neues/, x);
  assert.match(text(s.eingabe('ich will was kaufen')), /niemand, der mit dir handelt/);
  const h = held(); h.betritt('technik:laden'); h.eingabe('ich möchte etwas kaufen'); assert.ok(h.z.szene);
});
test('Startort der Herkunft gilt nur, wenn das Spiel im selben Modul beginnt', () => {
  const eins = MINI.replace('orte:', `herkuenfte:
  nord: {name: Nordkind, text: Kalt., start: {ort: b2, szene: los}}
  sued: {name: Südkind, text: Warm.}
klassen: {k: {name: Kämpfer, text: Stark.}, l: {name: Läufer, text: Schnell.}}
szenen: {los: {text: Es geht los., tut: [{gehe: b2}]}}
orte:
  b2: {name: Bucht, typ: raum, lager: true, text: Eine Bucht., wege: [{nach: a, name: Pfad}]}`);
  const zwei = 'modul: {id: n, titel: N, typ: welt, braucht: [m], start: {ort: c, vorspann: Ein Test.}}\norte: {c: {name: Kammer, typ: raum, lager: true, text: Eine Kammer., wege: [{nach: c2, richtung: norden}]}, c2: {name: Keller, typ: raum, text: Ein Keller., wege: [{nach: c, richtung: sueden}]}}';
  for (const klasse of ['Kämpfer', 'Läufer']) for (const [module, herkunft, ort, szene] of [[[eins], 'Nordkind', 'm:b2', true], [[eins], 'Südkind', 'm:a', false], [[eins, zwei], 'Nordkind', 'n:c', false], [[eins, zwei], 'Südkind', 'n:c', false]]) {
    const w = klein(...module), s = new Spiel(w, neuerZustand(w, 1)); assert.deepEqual(pruefe(w).fehler, []);
    const vorspann = text(s.beginne()); s.eingabe(herkunft); const los = text(s.eingabe(klasse));
    assert.equal(s.z.ort, ort); assert.equal(s.z.lager, ort); assert.equal(/Es geht los/.test(los), szene); assert.equal(/Ein Test/.test(vorspann), module.length > 1);
  }
});
test('Referenzabenteuer: beide Lösungen, beide Enden, Aufräumen und Folgen', () => {
  for (const [wie, wahl, folge] of [['kurbel', 'ehrlich erzählen', 'knopf_gemeldet'], ['kampf', 'verschweigen', 'knopf_verschwiegen']]) {
    const s = held(), ep = () => s.z.held.ep; bisBericht(s, wie);
    assert.match(text(s.eingabe('Tipp')), /Verkäufer wartet/);
    assert.equal(s.funktion('folge', ['technik-abenteuer:' + folge]), false, 'Folge gilt erst nach dem Ende');
    const vorher = ep(); s.eingabe(wahl);
    assert.equal(s.z.abenteuer['technik-abenteuer'], 'fertig'); assert.equal(s.z.auftraege['technik-abenteuer:knopf'], 'erledigt');
    assert.equal(s.funktion('folge', ['technik-abenteuer:' + folge]), true); assert.ok(!s.z.inventar['technik-abenteuer:kurbel']);
    assert.notEqual(ep(), vorher);
    while (s.z.frage) s.eingabe('eins');
    assert.doesNotMatch(text(s.eingabe('Verkäufer')), /berichten/);
    assert.match(text(s.eingabe('was bisher geschah')), /Testknopf gedrückt/);
  }
});
test('Belohnungen gibt es an jeder Stelle nur einmal', () => {
  const w = klein(MINI + `
gegenstaende: {trank: {name: Trank, text: Rot., heilt: 5}, seil: {name: Seil, text: Lang.}}
gegner: {ratte: {name: Ratte, artikel: die, text: Huch., stufe: 1, leben: 1, staerke: 0, ep: 3, gold: 2}}
szenen:
  lohn: {text: Da., tut: [{ep: 1}, {gold: 5}, {gib: [trank, seil]}, {staerke: kraft}, {chronik: Du warst da.}]}
  spiel: {text: Gewonnen., tut: [{gold: 1, immer: true}]}
  kampf: {text: Los., tut: [{kampf: ratte}]}`), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  for (let i = 0; i < 3; i++) for (const x of ['lohn', 'spiel', 'kampf']) s.szene('m:' + x);
  assert.equal(s.z.held.ep, 4); assert.equal(s.z.held.gold, 10 + 5 + 3 + 2); assert.deepEqual(s.z.inventar, { 'm:trank': 1, 'm:seil': 1 });
  assert.equal(s.z.held.kraft, 2); assert.equal(s.z.chronik.length, 1);
});
test('Flucht verbraucht den einzigen Versuch nicht', () => {
  const w = klein(MINI.replace('typ: raum\n    lager: true', 'typ: ort\n    lager: true\n    optionen: [{text: Bär wecken, einmal: true, tut: [{kampf: baer}]}]') + `
gegner: {baer: {name: Bär, artikel: der, text: Brumm., stufe: 1, leben: 60, staerke: 1}}`), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  s.eingabe('Bär wecken'); assert.ok(s.z.kampf); s.eingabe('fliehen');
  s.eingabe('Bär wecken'); assert.ok(s.z.kampf);
});
test('Zwei Abenteuer am selben Ort kommen sich nicht in die Quere, in jeder Ladefolge', () => {
  const mod = (id, wort) => `
modul: {id: ${id}, titel: X, typ: abenteuer, braucht: [m], stufen: [1, 1]}
variablen: {an: true}
gegenstaende: {ding: {name: ${wort}stein, text: Ein Stein., preis: 3}}
faehigkeiten: {trick: {name: ${wort}trick, text: Toll., ab_stufe: 1, passiv: {abwehr: 5}}}
aufhaenger: {h: {orte: [a], art: geruecht, wiederholen: true, szene: s}}
szenen: {s: {text: Angebot ${wort}., optionen: [{text: annehmen, tut: [{beginne: ${id}}]}, {text: ablehnen}]}}
erweitert:
  figuren: {wirt: {waren: [ding]}}
  orte:
    a:
      gegenstaende: [{gegenstand: ding, wenn: laeuft(${id})}]
      dinge: {tafel: {name: ${wort}tafel, text: Tafel ${wort}., aktionen: [{verb: lesen, einmal: true, text: Gelesen ${wort}.}]}}
      ereignisse: [{name: start, text: Ereignis ${wort}.}]`;
  const welt = (...l) => klein(MINI.replace('orte:', 'figuren: {wirt: {name: Wirt, ort: a, sagt: Hm., geruechte: true, waren: []}}\norte:'), ...l), A = mod('x', 'Rot'), B = mod('y', 'Blau');
  const s = new Spiel(welt(A, B), neuerZustand(welt(A, B), 1)); assert.match(text(s.beginne()), /Ereignis Rot[^]*Ereignis Blau/);
  assert.match(text(s.eingabe('lies die Rottafel')), /Gelesen Rot/);
  const erstes = text(s.eingabe('Wirt')); assert.match(erstes, /Angebot/); s.eingabe('ablehnen'); assert.match(text(s.eingabe('Wirt')), /Hm/, 'kein zweites Angebot direkt danach');
  assert.deepEqual(s.posten(s.welt.figuren['m:wirt'].waren, 'm').sort(), ['x:ding', 'y:ding']); assert.deepEqual(s.boden(), []);
  // Derselbe Spielstand mit vertauschter Ladefolge
  const t = new Spiel(welt(B, A), JSON.parse(JSON.stringify(s.z)));
  assert.doesNotMatch(text(t.eingabe('lies die Rottafel')), /Gelesen/); assert.match(text(t.eingabe('lies die Blautafel')), /Gelesen Blau/);
  t.eingabe('Norden'); assert.doesNotMatch(text(t.eingabe('Süden')), /Ereignis/);
  t.z.abenteuer.x = 'laeuft'; assert.deepEqual(t.boden(), ['x:ding']);
  // Fähigkeiten unbekannter Abenteuer tauchen beim Aufstieg nicht auf
  while (t.z.szene) t.eingabe('ablehnen'); t.z.held.ep = 10; const auf = text(t.eingabe('umsehen')); assert.match(auf, /Rottrick/); assert.doesNotMatch(auf, /Blautrick/);
});
test('Rückblick und Tipp folgen dem Abenteuer, das zuletzt weiterging', () => {
  const s = held(); s.z.chronik = [{ t: 'Alt eins.', m: 'x' }, { t: 'Alt zwei.', m: 'x' }, { t: 'Neu.', m: 'technik-abenteuer' }]; s.z.aktuell = 'technik-abenteuer';
  const r = text(s.eingabe('was bisher geschah')); assert.match(r, /Alt zwei[^]*Neu/); assert.doesNotMatch(r, /Alt eins/);
});
test('Ein Lager aus einem beendeten Abenteuer wird nicht zur Falle', () => {
  const w = klein(MINI, 'modul: {id: n, titel: N, typ: abenteuer, braucht: [m], stufen: [1, 1]}\norte: {zelt: {name: Zelt, typ: raum, lager: true, text: Zelt., wege: [{nach: a, richtung: raus}]}}\nszenen: {ende: {text: Aus., tut: [{beende: n}]}}'), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  s.betritt('n:zelt'); assert.equal(s.z.lager, 'n:zelt'); s.szene('n:ende'); assert.equal(s.z.lager, 'm:a');
});
test('FORMAT.md beschreibt jedes Feld, jeden Effekt und jede Funktion', () => {
  const doku = readFileSync(new URL('../docs/FORMAT.md', import.meta.url), 'utf8');
  for (const [art, l] of Object.entries(FELDER)) for (const f of l.split(' ')) if (!(f === 'id' && art !== 'option')) assert.match(doku, new RegExp(`\\b${f}\\b`), `${art}.${f} fehlt`);
  for (const f of [...EFFEKTE, ...Object.keys(FUNKTIONEN)]) assert.match(doku, new RegExp(`\\b${f}\\b`), `${f} fehlt`);
});

test('Spielstand: speichern, laden, veraltete Inhalte überleben', () => {
  const s = held(); s.eingabe('ins Testgebäude'); s.eingabe('Norden');
  const z = JSON.parse(JSON.stringify(s.z)), n = new Spiel(s.welt, z);
  assert.match(text(n.setzeFort()), /Willkommen zurück/); assert.ok(n.z.kampf);
  const alt = { ...z, ort: 'weg:da', szene: 'weg:da', inventar: { 'weg:da': 1 }, ausruestung: { schmuck: 'weg:da' }, kann: ['weg:da'] };
  const m = new Spiel(s.welt, alt); m.setzeFort(); assert.equal(m.z.ort, 'technik:startplatz'); assert.deepEqual(m.z.inventar, {});
});
test('Nochmal wiederholt den letzten Text, auch nach einer Auskunft', () => {
  const s = held(); s.eingabe('zum Brunnen'); s.eingabe('Rucksack');
  assert.match(text(s.eingabe('nochmal')), /Probe mit Würfeln/);
});

const MINI = `
modul: {id: m, titel: M, typ: welt, start: {ort: a}}
orte:
  a:
    name: Halle
    typ: raum
    lager: true
    text: Eine Halle.
    bild: halle.png
    bereiche: [{form: [0, 0, 10, 10], ziel: b}, {form: [10, 0, 10, 10], ziel: bild}]
    dinge: {bild: {name: Gemälde, text: Ein Bild.}}
    wege: [{nach: b, richtung: norden}]
  b: {name: Turm, typ: raum, text: Ein Turm., wege: [{nach: a, richtung: sueden}]}
`;
test('Bildbereiche lösen dieselben Aktionen aus wie Sprache', () => {
  const w = klein(MINI), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  const b = s.ansicht().ort.bereiche;
  assert.deepEqual(b[0].aktion, s.deute('nach Norden').aktion); assert.deepEqual(b[1].aktion, s.deute('untersuche das Gemälde').aktion);
  assert.equal(pruefe(w).fehler.length, 0, pruefe(w).fehler.join('\n'));
});
test('Rückfrage bei Mehrdeutigem', () => {
  const w = klein(MINI.replace('dinge: {bild: {name: Gemälde, text: Ein Bild.}}', 'dinge: {bild: {name: rote Tür, text: Rot.}, blau: {name: blaue Tür, text: Blau.}}')), s = new Spiel(w, neuerZustand(w, 1)); s.beginne();
  assert.match(text(s.eingabe('untersuche die Tür')), /Was meinst du/); assert.match(text(s.eingabe('die blaue')), /Blau/);
});
test('Prüfer findet typische Fehler', () => {
  const p = (q) => pruefe(klein(q)).fehler.join('\n');
  assert.match(p(MINI.replace('nach: b, richtung', 'nach: xx, richtung')), /orte.xx/);
  assert.match(p(MINI.replace('text: Eine Halle.', 'text: Eine Halle.\n    zusatz: [{wenn: foo, text: x}]')), /"foo" ist nicht/);
  assert.match(p(MINI.replace('name: Halle', 'name: Halle\n    farbe: rot')), /unbekanntes Feld "farbe"/);
  assert.match(p(MINI.replace('wege: [{nach: a, richtung: sueden}]', 'wege: []')), /Sackgasse/);
  assert.match(p(MINI.replace('nach: a, richtung: sueden', 'nach: a, richtung: sueden, wenn: hat(x)')), /sonst/);
});
test('Abenteuer dürfen die Welt nicht überschreiben', () => {
  const w = klein(MINI, `
modul: {id: n, titel: N, typ: abenteuer, braucht: [m], stufen: [1, 1]}
erweitert: {orte: {a: {name: Neu, zusatz: [Noch etwas.]}}}`);
  assert.match(w.fehler.join(), /nie überschreiben/); assert.equal(w.orte['m:a'].name, 'Halle'); assert.equal(w.orte['m:a'].zusatz.length, 1);
});

test('Folgen wirken über Module hinweg, auch wenn das andere Modul fehlt', () => {
  const q = MINI.replace('text: Eine Halle.', 'text: Eine Halle.\n    zusatz: [{wenn: "folge(n:gerettet)", text: Man grüßt dich.}]');
  const n = 'modul: {id: n, titel: N, typ: abenteuer, braucht: [m], stufen: [1, 1], folgen: {gerettet: x}}\nvariablen: {gerettet: false}';
  const ohne = new Spiel(klein(q), null); ohne.beginne(); assert.doesNotMatch(text(ohne.eingabe('wo bin ich')), /grüßt/);
  const mit = new Spiel(klein(q, n), null); mit.beginne(); mit.z.vars['n:gerettet'] = true; assert.doesNotMatch(text(mit.eingabe('wo bin ich')), /grüßt/); mit.z.abenteuer.n = 'fertig'; assert.match(text(mit.eingabe('wo bin ich')), /grüßt/);
  assert.match(pruefe(klein(q, n.replace('folgen: {gerettet: x}', 'folgen: {}'))).fehler.join(), /nicht unter "folgen"/);
});

const HAKEN = (tut) => `
modul: {id: n, titel: N, typ: abenteuer, braucht: [m], stufen: [1, 1]}
auftraege: {auf: {name: Auf, text: Tu es., tipp: Los.}}
figuren: {wirt: {name: Wirt, ort: a, gespraech: plausch, geruechte: true}}
aufhaenger: {h: {art: geruecht, orte: [a], wiederholen: true, szene: angebot}}
szenen:
  plausch: {text: Der Wirt nickt., optionen: [{text: gehen, zuletzt: true}, {text: nach dem Wetter fragen, bleib: true}]}
  angebot: {text: Hilfst du mir?, optionen: [{text: helfen, tut: ${tut}}, {text: ablehnen}]}
`;
test('Abgelehntes Gerücht macht Pause und sperrt die Figur nicht', () => {
  const s = new Spiel(klein(MINI, HAKEN('[{beginne: n}, {auftrag: auf}]')), null); s.beginne();
  assert.match(text(s.eingabe('mit dem Wirt reden')), /Hilfst du/); s.eingabe('ablehnen');
  const aus = s.eingabe('mit dem Wirt reden'); assert.match(text(aus), /nickt/); assert.match(text(aus), /Wetter fragen \| gehen/); s.eingabe('gehen');
  for (let i = 0; i < 7; i++) { s.eingabe('Norden'); s.eingabe('Süden'); }
  assert.match(text(s.eingabe('rede')), /Hilfst du/);
  const weg = text(s.eingabe('in den Turm')); assert.equal(s.z.ort, 'm:b', weg); assert.equal(s.z.szene, null);
});
test('Prüfer: Enden, Ablehnen, Rückweg, Komma-Falle, Kennungen, Dinge im Text', () => {
  const w = (...q) => { const p = pruefe(klein(...q)); return [...p.fehler, ...p.warnungen].join('\n'); };
  assert.match(w(MINI, HAKEN('[{beginne: n}, {beende: n}]')), /ohne "erledigt"[^]*ohne "chronik"/);
  assert.match(w(MINI, HAKEN('[{beginne: n}]').replace(', {text: ablehnen}', '')), /nicht ablehnen/);
  assert.match(w(MINI.replace('nach: a, richtung: sueden', 'nach: b, richtung: sueden')), /kein Weg zurück/);
  assert.match(w(MINI.replace('text: Eine Halle.', 'text: [{wenn: stufe > 1, text: Groß, hell und leer.}]')), /braucht Anführungszeichen/);
  assert.match(w(MINI.replace('dinge: {bild', 'dinge: {gemälde')), /Ding/);
  assert.match(w(MINI), /"Gemälde" kommt im Text des Ortes nicht vor/);
  assert.match(w(MINI.replace('orte:', 'variablen: {schön: false}\norte:')), /Kennung/);
});
test('Gegenstand mit ähnlichem Namen verdeckt kein Ding, "mit" gilt für jedes Verb', () => {
  const q = MINI.replace('dinge: {bild: {name: Gemälde, text: Ein Bild.}}', 'dinge: {bogen: {name: Steinbogen, text: Alt., aktionen: [{verb: oeffnen, text: Er schwingt auf.}]}, tor: {name: Tor, text: Zu., aktionen: [{mit: stange, text: Offen., sonst: Dir fehlt ein Hebel.}]}}') + 'gegenstaende: {bogen: {name: Einfacher Bogen, synonyme: [bogen], text: Holz., platz: fernkampf}, stange: {name: Eisenstange, text: Schwer.}}\n';
  const s = new Spiel(klein(q), null); s.beginne();
  assert.match(text(s.eingabe('öffne das Tor')), /Hebel/);
  s.erhalte('m:bogen'); s.erhalte('m:stange');
  assert.match(text(s.eingabe('öffne den Bogen')), /schwingt/);
  assert.match(text(s.eingabe('öffne das Tor')), /Offen/);
  assert.match(text(s.eingabe('brich das Tor mit der Eisenstange auf')), /Offen/);
});
test('Auskünfte in eigenen Worten', () => {
  const s = held();
  assert.match(text(s.eingabe('was soll ich eigentlich machen')), /keinen Auftrag/);
  assert.match(text(s.eingabe('was sehe ich hier')), /Du bist hier/);
  assert.match(text(s.eingabe('erzähle')), /niemand/);
});

for (const s of spiele()) {
  test(`${s.titel}: fehlerfrei und durchspielbar`, () => {
    const w = lade(s.id); assert.deepEqual(pruefe(w).fehler, []);
    const r = [1, 2, 3, 4, 5].map((x) => laufe(w, x * 13, 20000));
    for (const a of r[0].abenteuer) assert.ok(r.some((x) => x.fertigNach[a]), `${a} wurde nie geschafft`);
  });
  test(`${s.titel}: Zufallseingaben bringen nichts zum Absturz`, () => {
    const w = lade(s.id), wort = [...new Set(JSON.stringify([w.orte, w.szenen, w.gegenstaende]).match(/[A-Za-zÄÖÜäöüß]{3,}/g)), 'nimm', 'öffne', 'geh', 'mehr', 'nochmal', 'eins', 'zwei', 'drei', 'ja', 'nein', 'zurück', 'rasten', 'angreifen', 'fliehen', 'norden', 'süden'];
    let t = 99; const rnd = (n) => (t = (t * 48271) % 2147483647) % n;
    for (let l = 0; l < 10; l++) {
      const x = new Spiel(w, neuerZustand(w, l)); x.beginne();
      for (let i = 0; i < 400; i++) { const aus = x.eingabe(Array.from({ length: 1 + rnd(4) }, () => wort[rnd(wort.length)]).join(' ')); assert.ok(aus.length); assert.ok(x.z.held.leben > 0); }
    }
  });
}

test('Rätsel: freie Antwort, ohne die Lösung zu verraten', () => {
  const frage = () => { const s = held(); s.eingabe('zum Brunnen'); s.eingabe('die Testfrage'); assert.equal(s.z.szene, 'technik:testfrage'); return s; };
  for (const x of ['Töpfern', 'töpfer', 'Ich denke, das ist Töpfern.', 'Keramik', 'die haben da Ton gebrannt oder so, also Töpferei', 'nicht Schmieden, sondern Töpfern', 'Ton Waren', 'Töpfern, oder?']) {
    const s = frage(); assert.match(text(s.eingabe(x)), /Die Form passt/, x); assert.equal(s.z.szene, null); assert.ok(s.z.vars['technik:frage_beantwortet']);
  }
  for (const x of ['Töpfe', 'Topf', 'Tropfen', 'Tonne', 'Schmieden', 'kein Töpfern', 'Töpfern oder Schmieden', 'Schmieden Töpfern', 'rhabarber', 'sie gehen zum Markt', 'ja', 'weiter', 'sieben', 'mehr Geld']) {
    const s = frage(), aus = text(s.eingabe(x));
    assert.equal(s.z.szene, 'technik:testfrage', x); assert.doesNotMatch(aus.replace(/„.*?“/g, ''), /töpfer|keramik/i, x); assert.match(aus, /später antworten/, x);
  }
  assert.match(text(frage().eingabe('Schmiede')), /was will ein Schmied/);
  assert.match(text(frage().eingabe(['tropfen', 'töpfern'])), /Die Form passt/);
  assert.doesNotMatch(JSON.stringify(frage().ansicht()), /töpfer|keramik/i);
  const r = { loesung: ['Tonwaren', 'rote Erde', 'niemand gestört'], irrtuemer: [{ worte: ['Erde'] }, { worte: ['Eisen', 'Kupfer'] }] };
  for (const [x, art] of [['Ton Waren', 'richtig'], ['die Erde ist die rote', 'richtig'], ['es hat niemanden gestört', 'richtig'], ['Erde', 'irrtum'], ['Eisen oder Kupfer', 'irrtum'], ['Eimer', 'falsch'], ['Erbse', 'falsch'], ['Eisenbahn', 'falsch'], ['weiß ich nicht', 'ratlos']]) assert.equal(pruefeAntwort(x, r).art, art, x);
});
test('Rätsel: Hinweise, Befehle, Weggehen, Laden und Ersatzweg', () => {
  const s = held(); s.eingabe('zum Brunnen'); s.eingabe('die Testfrage');
  assert.match(text(s.eingabe('gib mir bitte einen Hinweis')), /ohne Steine/); assert.match(text(s.eingabe('Hilfe')), /mit dem Fuß/);
  assert.match(text(s.eingabe('Hinweise wiederholen')), /ohne Steine[^]*mit dem Fuß/);
  const nochmal = text(s.eingabe('nochmal')); assert.match(nochmal, /Drei Spuren[^]*ohne Steine[^]*mit dem Fuß/); assert.doesNotMatch(nochmal, /hart/);
  assert.match(text(s.eingabe('Tipp')), /Wirtshäusern/); assert.match(text(s.eingabe('was bisher geschah')), /Geschichte/); assert.match(text(s.eingabe('keine Ahnung')), /Sag Hinweis/);
  assert.equal(s.z.szene, 'technik:testfrage');
  const n = new Spiel(s.welt, JSON.parse(JSON.stringify(s.z))); assert.match(text(n.setzeFort()), /Drei Spuren[^]*mit dem Fuß/);
  assert.match(text(n.eingabe('später')), /vorerst offen/); assert.equal(n.z.szene, null); assert.equal(n.z.ort, 'technik:brunnen');
  n.eingabe('die Testfrage'); n.eingabe('Hinweis'); assert.match(text(n.eingabe('nochmal')), /hart/);
  assert.match(text(n.eingabe('die Scherben')), /ein Krug/); assert.doesNotMatch(text(n.eingabe('was kann ich tun')), /Testfrage/);
  const alt = JSON.parse(JSON.stringify(s.z)); delete alt.hinweise; assert.match(text(new Spiel(s.welt, alt).eingabe('Hinweis')), /ohne Steine/);
});
test('Prüfer: Rätsel mit Fehlern fallen auf', () => {
  const p = (r, o = '{text: umkehren}', t = 'Was ist es?') => { const e = pruefe(klein(`{modul: {id: a, titel: A, typ: welt, start: {ort: x}}, orte: {x: {name: X, typ: ort, text: T., optionen: [{text: fragen, nach: f}]}}, szenen: {f: {text: "${t}", raetsel: ${r}, optionen: [${o}]}, g: {text: Ja.}}}`)); return [...e.fehler, ...e.warnungen].join('\n'); };
  const gut = '{loesung: [rote Erde, Lehm], richtig: g, hilfen: [Denk nach.], irrtuemer: [{worte: [Erde], text: Fast.}]}';
  assert.doesNotMatch(p(gut), /Lösung|Irrtum|raetsel|Rätsel/);
  assert.match(p('{loesung: [Erde], hilfen: [H.]}'), /richtig fehlt/);
  assert.match(p('{loesung: [Erde], richtig: weg, hilfen: [H.]}'), /weg, das gibt es nicht/);
  assert.match(p('{loesung: [Erde], richtig: g, hilfen: [H.], irrtuemer: [{worte: [Erde], text: Nein.}]}'), /wird nicht erkannt/);
  assert.match(p(gut, '{text: die rote Erde zeigen}'), /enthält die Lösung/);
  assert.match(p(gut, '{text: umkehren}', 'Ist es eine rote Erde?'), /Frage nennt die Lösung/);
  assert.match(p('{loesung: [drei, viele], richtig: g, hilfen: [H.]}'), /Befehl oder eine Nummer/);
  assert.match(p('{loesung: [Erde, Lehm], richtig: g}'), /ohne "hilfen"/);
});
