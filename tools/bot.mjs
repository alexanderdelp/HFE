// npm run bot [-- spiel] [--laeufe 20] [--zuege 4000]
// Testspieler: probiert bevorzugt Neues, spielt jedes Abenteuer bis zum Ende und schätzt die Spielzeit.
import { fileURLToPath } from 'node:url';
import { lade } from './laden.mjs';
import { Spiel, neuerZustand } from '../engine/spiel.js';

const WORT_JE_SEKUNDE = 2.4, JE_EINGABE = 4, JE_ABSATZ = 0.7, ERZAEHLUNG = 60;
export function laufe(welt, saat, maxZuege = 4000, nr = saat) {
  let t = saat + 1;
  const rnd = () => { t = (t * 48271) % 2147483647; return t / 2147483647; };
  const s = new Spiel(welt, neuerZustand(welt, saat)), z = s.z, probiert = new Map();
  const abenteuer = Object.values(welt.module).filter((m) => m.typ === 'abenteuer').map((m) => m.id);
  let sekunden = 0, zuege = 0, ohnmachten = 0;
  const kampf = {}, fertigNach = {}, beginnNach = {}, enden = {}, gewinn = {}, raetsel = {}, gehoert = new Set(), takt = {};
  // Merkt sich die letzte Szene, damit man sieht, welches Ende erreicht wurde.
  let letzteSzene = null, neu = 0;
  const szene = s.szene.bind(s);
  s.szene = (id) => { if (JSON.stringify(welt.szenen[id]).includes('"beende":')) letzteSzene = id; return szene(id); };
  const stand = () => ({ ep: z.held.ep + 5 * z.held.stufe * (z.held.stufe - 1), gold: z.held.gold });
  const hoere = (aus) => {
    // Ein Mensch läuft nicht im Kreis: Für ihn zählt nur, was er zum ersten Mal hört, und jeder Kampf.
    const frisch = aus.filter((a) => a.art === 'text' && !gehoert.has(a.text));
    if (frisch.length || z.kampf) neu += JE_EINGABE + [...frisch, ...aus.filter((a) => a.art === 'optionen' || z.kampf && a.art === 'text' && !frisch.includes(a))].reduce((n, a) => n + (a.art === 'optionen' ? a.liste.map((o) => o.text).join(' ') : a.text).split(/\s+/).length / WORT_JE_SEKUNDE + JE_ABSATZ, 0);
    // Wie viel Erzählung kommt, bevor der Spieler wieder wählen muss?
    if (frisch.length && !z.kampf && !z.handel) {
      const woerter = (l) => l.join(' ').split(/\s+/).filter(Boolean).length;
      (takt[z.szene ? welt.szenen[z.szene]._m : welt.orte[z.ort]._m] ??= []).push([woerter(frisch.map((a) => a.text)), woerter(aus.filter((a) => a.art === 'optionen').flatMap((a) => a.liste.map((o) => `${o.nr} ${o.text}`)))]);
    }
    frisch.forEach((a) => gehoert.add(a.text));
    for (const a of aus) {
      const w = a.art === 'optionen' ? a.liste.map((o) => o.nr + ' ' + o.text).join(' ') : a.text || '';
      sekunden += w.split(/\s+/).filter(Boolean).length / WORT_JE_SEKUNDE + (a.art === 'text' ? JE_ABSATZ : 0);
      if (a.text?.startsWith('Dir wird schwarz')) ohnmachten++;
    }
    for (const a of abenteuer) {
      if (z.abenteuer[a] && !beginnNach[a]) { beginnNach[a] = neu; gewinn[a] = stand(); }
      if (z.abenteuer[a] === 'fertig' && !fertigNach[a]) { fertigNach[a] = neu; enden[a] = letzteSzene; const x = stand(); gewinn[a] = { ep: x.ep - gewinn[a].ep, gold: x.gold - gewinn[a].gold, stufe: z.held.stufe }; }
    }
  };
  hoere(s.beginne());
  while (zuege++ < maxZuege) {
    const a = s.ansicht(), wahl = [...a.optionen, ...a.tippen], r = s.raetsel;
    // Freie Antworten stehen nicht in der Auswahl. Der Testspieler liest sie aus dem Modul und spricht sie aus.
    if (r) wahl.push({ label: 'Lösung', frei: true, sage: r.loesung[Math.floor(rnd() * r.loesung.length)] }, ...(r.irrtuemer || []).map((x, i) => ({ label: `Irrtum ${i}`, sage: x.worte[0] })), { label: 'falsche Antwort', sage: 'Quarkspeise' });
    if (!wahl.length) throw new Error(`Festgefahren in ${z.ort} (Szene ${z.szene}, Saat ${saat})`);
    let w;
    if (z.frage?.optionen[0].aktion.typ === 'erschaffen') {
      // Reihum alle Klassen und Herkünfte.
      const l = a.optionen;
      w = l[(z.held.herkunft ? nr : Math.floor(nr / 3)) % l.length];
    } else if (z.kampf) {
      kampf[z.kampf.gegner] = (kampf[z.kampf.gegner] || 0) + 1;
      const sonder = a.optionen[1]?.aktion.zug !== 'flucht' && a.optionen[1];
      w = z.held.leben < z.held.max * 0.2 && !(sonder && sonder.aktion.zug === 'heilen') ? a.optionen.find((o) => o.aktion.zug === 'flucht') : sonder && rnd() < 0.6 ? sonder : a.optionen[0];
    } else {
      const gewicht = wahl.map((x) => {
        const n = probiert.get(schluessel(z, x)) || 0;
        const rast = x.aktion?.typ === 'rasten' ? (z.held.leben < z.held.max * 0.7 ? 40 : 0.1) : 1;
        return rast / (1 + n) ** 2 * (x.aktion?.typ === 'hinweis' ? 0.3 : 1);
      });
      let r = rnd() * gewicht.reduce((p, q) => p + q, 0), i = 0;
      while ((r -= gewicht[i]) > 0 && i < wahl.length - 1) i++;
      w = wahl[i];
    }
    const k = schluessel(z, w);
    probiert.set(k, (probiert.get(k) || 0) + 1);
    sekunden += JE_EINGABE;
    // Spielstand muss jederzeit speicherbar sein.
    if (zuege % 50 === 0) s.z = Object.assign(s.z, JSON.parse(JSON.stringify(s.z)));
    const war = r && z.szene;
    if (war) raetsel[war] ??= { frei: 0, eigene: 0 };
    if (war && w.frei) raetsel[war].frei++;
    else if (war && w.aktion?.typ === 'option') raetsel[war].eigene++;
    hoere(w.sage ? s.eingabe(w.sage) : s.tue(w.aktion));
    if (w.frei && z.szene === war && !(z.kampf || z.handel)) throw new Error(`Rätsel ${war}: Lösung "${w.sage}" hat nichts bewirkt`);
    if (abenteuer.length && abenteuer.every((x) => z.abenteuer[x] === 'fertig')) break;
  }
  return { saat, zuege, minuten: sekunden / 60, stufe: z.held.stufe, ohnmachten, beginnNach, fertigNach, enden, gewinn, raetsel, takt, klasse: z.held.klasse, herkunft: z.held.herkunft, orte: Object.keys(z.besuche).length, besuche: Object.keys(z.besuche), abenteuer };
}
const schluessel = (z, x) => [z.szene || z.handel || z.ort, x.label, Object.keys(z.vars).length].join('|');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), wert = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : Number(arg[i + 1]); };
  const welt = lade(arg[0] && !arg[0].startsWith('-') ? arg[0] : undefined), n = wert('--laeufe', 20), max = wert('--zuege', 4000);
  const r = Array.from({ length: n }, (_, i) => laufe(welt, i * 97 + 1, max, i));
  const mitte = (l) => [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)], spanne = (l) => (Math.min(...l) === Math.max(...l) ? `${l[0]}` : `${Math.min(...l)} bis ${Math.max(...l)}`);
  const paare = new Set(r.map((x) => `${x.herkunft}/${x.klasse}`)), moeglich = Math.max(1, Object.keys(welt.herkuenfte).length) * Math.max(1, Object.keys(welt.klassen).length);
  console.log(`Helden: ${paare.size} von ${moeglich} Kombinationen aus Herkunft und Klasse gespielt`);
  // Weltmodule, die ein Spiel gar nicht betritt (etwa der Techniktest), zählen nicht.
  const betreten = new Set(r.flatMap((x) => x.besuche).map((o) => welt.orte[o]._m)), dabei = Object.values(welt.orte).filter((o) => welt.module[o._m].typ !== 'welt' || betreten.has(o._m)).map((o) => o.id);
  console.log(`${n} Läufe, reihum mit allen Klassen. Orte gesehen: ${mitte(r.map((x) => x.orte))} von ${dabei.length}, Ohnmachten je Lauf: ${mitte(r.map((x) => x.ohnmachten))}`);
  const nie = dabei.filter((o) => !r.some((x) => x.besuche.includes(o)));
  if (nie.length) console.log(`Achtung, nie besucht: ${nie.join(', ')}`);
  for (const s of Object.values(welt.szenen).filter((x) => x.raetsel)) {
    const l = r.map((x) => x.raetsel[s.id]).filter(Boolean), n = (k) => l.filter((x) => x[k]).length;
    console.log(`Rätsel ${s.id}: in ${l.length} Läufen gehört, in ${n('frei')} mit eigener Antwort gelöst, in ${n('eigene')} eine andere Option genutzt${n('frei') ? '' : '. Achtung, nie gelöst'}`);
  }
  for (const m of [...new Set(r.flatMap((x) => Object.keys(x.takt)))]) {
    const l = r.flatMap((x) => x.takt[m] || []), schnitt = (i) => Math.round(l.reduce((a, x) => a + x[i], 0) / l.length);
    console.log(`Erzählung ${m}: im Schnitt ${schnitt(0)} neue Wörter je Entscheidung, danach ${schnitt(1)} Wörter Auswahl${schnitt(0) < ERZAEHLUNG ? `. Achtung, zu wenig (Ziel: ${ERZAEHLUNG} bis 90)` : ''}`);
  }
  let ok = true;
  for (const a of r[0].abenteuer) {
    const fertig = r.filter((x) => x.fertigNach[a]), je = (l) => Object.entries(l.reduce((o, k) => ({ ...o, [k]: (o[k] || 0) + 1 }), {})).map(([k, v]) => `${k.split(':').at(-1)} ${v}`).join(', ');
    ok &&= fertig.length > 0;
    console.log(`\n${a}: ${fertig.length} von ${n} geschafft`);
    if (!fertig.length) continue;
    console.log(`  Klassen: ${je(fertig.map((x) => x.klasse || 'ohne'))}`);
    console.log(`  Enden: ${je(fertig.map((x) => x.enden[a] || 'unbekannt'))}`);
    for (const s of Object.values(welt.szenen)) if (JSON.stringify(s).includes(`"beende":"${a}"`) && !fertig.some((x) => x.enden[a] === s.id)) console.log(`  Achtung: Ende ${s.id} hat kein Lauf erreicht`);
    console.log(`  Ausbeute je Lauf: ${spanne(fertig.map((x) => x.gewinn[a].ep))} EP, ${spanne(fertig.map((x) => x.gewinn[a].gold))} Gold, danach Stufe ${spanne(fertig.map((x) => x.gewinn[a].stufe))}`);
    console.log(`  Dauer für einen Menschen, grob geschätzt: ${Math.max(1, Math.round(mitte(fertig.map((x) => (x.fertigNach[a] - x.beginnNach[a]) / 60))))} Minuten (nur neu Gehörtes und Kämpfe, ohne Nachdenken)`);
  }
  process.exit(ok ? 0 : 1);
}
