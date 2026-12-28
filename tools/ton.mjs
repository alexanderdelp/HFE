// npm run ton [-- spiel]: schreibt ton/<spiel>.json und eine Liste fehlender Aufnahmen für tools/ton.py.
import { mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { lade, WURZEL } from './laden.mjs';
import { sammle } from './tontexte.mjs';
import { stimmeVon, ERZAEHLER } from './tonstimmen.mjs';
import { schluessel, klauseln } from '../app/tonteile.js';
import { zahlwort } from './zahlwort.mjs';

const REZEPT = 1; // erhöhen, wenn alle Aufnahmen neu entstehen sollen
const arg = process.argv.slice(2), spiel = arg.find((a) => !a.startsWith('-')) || 'weitgrund', welt = lade(spiel), dir = join(WURZEL, 'ton');
const auftraege = new Map(), nah = new Set();
const nimmAuf = (text, s) => {
  // Anführungszeichen und Ziffern liest die Stimme unzuverlässig.
  const t = text.replace(/[„“”"»«]/g, '').replace(/\d+/g, (n) => zahlwort(Number(n))).replace(/\s+/g, ' ').trim();
  const id = schluessel([REZEPT, s.sid, s.hoehe, s.tempo, t].join('|'));
  auftraege.set(id, { id, text: t, ...s });
  return id;
};
// Ergebnis: welche Texte es in dieser Welt gibt und aus welchen Aufnahmen sie bestehen.
function plane(welt, laeufe) {
  const karte = {}, { texte, einzeln, reihenfolge } = sammle(welt, laeufe);
  for (const [t, l] of texte) karte[schluessel(t)] = l.map((x) => nimmAuf(x.text, stimmeVon(welt, x.wer)));
  const muster = new Map();
  for (const s of einzeln) {
    if (!/\d/.test(s)) { karte[schluessel(s)] ??= [nimmAuf(s, ERZAEHLER)]; continue; }
    for (const k of klauseln(s)) {
      karte[schluessel(k)] ??= [nimmAuf(k, ERZAEHLER)];
      const n = k.match(/\d+/g);
      if (n?.length === 1) { const p = k.replace(/\d+/, '#'); muster.set(p, [...(muster.get(p) || []), Number(n[0])]); }
    }
  }
  // Zahlen, die in den Testläufen nicht vorkamen, gleich mit aufnehmen.
  for (const [p, n] of muster) if (n.length > 2) for (let i = Math.min(...n, 2); i <= Math.min(80, Math.max(...n) * 2); i++) { const k = p.replace('#', i); karte[schluessel(k)] ??= [nimmAuf(k, ERZAEHLER)]; }
  // Figuren, die in derselben Szene zu ähnlich klingen
  for (const l of texte.values()) { const w = [...new Set(l.map((x) => x.wer).filter(Boolean))]; for (const a of w) for (const b of w) if (a < b) { const x = stimmeVon(welt, a), y = stimmeVon(welt, b); if (x.sid === y.sid && Math.abs(x.hoehe - y.hoehe) < 0.05) nah.add(`${a} und ${b}`); } }
  return { karte, reihenfolge };
}
const { karte, reihenfolge } = plane(welt);
// Jedes Abenteuer bekommt ein eigenes Paket: alles, was nur mit ihm zu hören ist.
const abenteuer = Object.keys(welt.module).filter((m) => welt.module[m].typ === 'abenteuer');
const idsVon = (nur) => { const k = plane(lade(spiel, nur), 20).karte; for (const s in k) karte[s] ??= k[s]; return new Set(Object.values(k).flat()); };
const weltIds = abenteuer.length ? idsVon((m) => !abenteuer.includes(m)) : null, paketIds = abenteuer.map((a) => [a, idsVon((m) => m === a || !abenteuer.includes(m))]);
nah.forEach((x) => console.log(`Achtung, klingen im selben Absatz fast gleich: ${x}. "variante" an einer der beiden ändern.`));
mkdirSync(dir, { recursive: true });
const da = new Set(readdirSync(dir).filter((f) => f.endsWith('.mp3')).map((f) => f.slice(0, -4)));
if (arg.includes('--aufraeumen')) for (const f of da) if (!auftraege.has(f) && f !== 'vorlauf') { unlinkSync(join(dir, f + '.mp3')); da.delete(f); }
const fehlt = [...auftraege.values()].filter((a) => !da.has(a.id));
// Nur eintragen, was es gibt. Für den Rest springt die eingebaute Stimme ein.
const fertig = Object.fromEntries(Object.entries(karte).filter(([, l]) => l.length && l.every((id) => da.has(id))));
const zuerst = [...new Set(reihenfolge.flatMap((t) => fertig[schluessel(t)] || []))], rest = [...new Set(Object.values(fertig).flat())].filter((x) => !zuerst.includes(x));
const alle = [...zuerst, ...rest], pakete = Object.fromEntries(paketIds.map(([a, l]) => [a, alle.filter((id) => l.has(id) && !weltIds.has(id) && paketIds.every(([b, k]) => b === a || !k.has(id)))]));
const vergeben = new Set(Object.values(pakete).flat()), laden = alle.filter((id) => !vergeben.has(id)), mb = (l) => (l.reduce((n, id) => n + statSync(join(dir, id + '.mp3')).size, 0) / 1e6).toFixed(1) + ' MB';
writeFileSync(join(dir, `${spiel}.json`), JSON.stringify({ texte: fertig, laden, pakete }));
console.log(`Welt: ${mb(laden)}, ` + Object.entries(pakete).map(([a, l]) => `${a}: ${mb(l)}`).join(', '));
const liste = process.env.TON_LISTE || join(WURZEL, 'ton-liste.json');
writeFileSync(liste, JSON.stringify(fehlt));
console.log(`${auftraege.size} Aufnahmen, davon fehlen ${fehlt.length} (${fehlt.reduce((n, a) => n + a.text.length, 0)} Zeichen). Liste: ${liste}`);
if (fehlt.length) console.log('Weiter mit: python tools/ton.py <liste>');
