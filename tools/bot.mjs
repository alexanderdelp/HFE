// npm run bot [-- spiel] [--laeufe 20] [--zuege 4000]
// Testspieler: probiert bevorzugt Neues, spielt jedes Abenteuer bis zum Ende und schätzt die Spielzeit.
import { fileURLToPath } from 'node:url';
import { lade } from './laden.mjs';
import { Spiel, neuerZustand } from '../engine/spiel.js';

const WORT_JE_SEKUNDE = 2.4, JE_EINGABE = 4, JE_ABSATZ = 0.7;
export function laufe(welt, saat, maxZuege = 4000) {
  let t = saat + 1;
  const rnd = () => { t = (t * 48271) % 2147483647; return t / 2147483647; };
  const s = new Spiel(welt, neuerZustand(welt, saat)), z = s.z, probiert = new Map();
  const abenteuer = Object.values(welt.module).filter((m) => m.typ === 'abenteuer').map((m) => m.id);
  let sekunden = 0, zuege = 0, ohnmachten = 0;
  const kampf = {}, fertigNach = {}, beginnNach = {};
  const hoere = (aus) => {
    for (const a of aus) {
      const w = a.art === 'optionen' ? a.liste.map((o) => o.nr + ' ' + o.text).join(' ') : a.text || '';
      sekunden += w.split(/\s+/).filter(Boolean).length / WORT_JE_SEKUNDE + (a.art === 'text' ? JE_ABSATZ : 0);
      if (a.text?.startsWith('Dir wird schwarz')) ohnmachten++;
    }
    for (const a of abenteuer) {
      if (z.abenteuer[a] && !beginnNach[a]) beginnNach[a] = sekunden;
      if (z.abenteuer[a] === 'fertig' && !fertigNach[a]) fertigNach[a] = sekunden;
    }
  };
  hoere(s.beginne());
  while (zuege++ < maxZuege) {
    const a = s.ansicht(), wahl = [...a.optionen, ...a.tippen];
    if (!wahl.length) throw new Error(`Festgefahren in ${z.ort} (Szene ${z.szene}, Saat ${saat})`);
    let w;
    if (z.kampf) {
      kampf[z.kampf.gegner] = (kampf[z.kampf.gegner] || 0) + 1;
      const sonder = a.optionen[1]?.aktion.zug !== 'flucht' && a.optionen[1];
      w = z.held.leben < z.held.max * 0.2 && !(sonder && sonder.aktion.zug === 'heilen') ? a.optionen.find((o) => o.aktion.zug === 'flucht') : sonder && rnd() < 0.6 ? sonder : a.optionen[0];
    } else {
      const gewicht = wahl.map((x) => {
        const n = probiert.get(schluessel(z, x)) || 0;
        const rast = x.aktion.typ === 'rasten' ? (z.held.leben < z.held.max * 0.7 ? 40 : 0.1) : 1;
        return rast / (1 + n) ** 2 * (x.aktion.typ === 'hinweis' ? 0.3 : 1);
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
    hoere(s.tue(w.aktion));
    if (abenteuer.length && abenteuer.every((x) => z.abenteuer[x] === 'fertig')) break;
  }
  return { saat, zuege, minuten: sekunden / 60, stufe: z.held.stufe, ohnmachten, beginnNach, fertigNach, orte: Object.keys(z.besuche).length, abenteuer };
}
const schluessel = (z, x) => [z.szene || z.handel || z.ort, x.label, Object.keys(z.vars).length].join('|');

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv.slice(2), wert = (n, d) => { const i = arg.indexOf(n); return i < 0 ? d : Number(arg[i + 1]); };
  const welt = lade(arg[0] && !arg[0].startsWith('-') ? arg[0] : undefined), n = wert('--laeufe', 20), max = wert('--zuege', 4000);
  const r = Array.from({ length: n }, (_, i) => laufe(welt, i * 97 + 1, max));
  const mitte = (l) => l.sort((a, b) => a - b)[Math.floor(l.length / 2)];
  console.log(`${n} Läufe, Orte gesehen: ${mitte(r.map((x) => x.orte))} von ${Object.keys(welt.orte).length}, Endstufe ${mitte(r.map((x) => x.stufe))}, Ohnmachten ${mitte(r.map((x) => x.ohnmachten))}`);
  let ok = true;
  for (const a of r[0].abenteuer) {
    const fertig = r.filter((x) => x.fertigNach[a]);
    ok &&= fertig.length > 0;
    console.log(`  ${a}: ${fertig.length} von ${n} geschafft` + (fertig.length ? `, etwa ${Math.round(mitte(fertig.map((x) => (x.fertigNach[a] - x.beginnNach[a]) / 60)))} Minuten Bot-Zeit vom Beginn bis zum Ende, ein Mensch braucht grob ein Drittel` : ''));
  }
  process.exit(ok ? 0 : 1);
}
