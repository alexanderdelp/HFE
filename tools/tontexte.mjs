// Sammelt alles, was in einem Spiel zu hören ist, und teilt es auf Sprecher auf.
// Ergebnis: texte: Map(gehörter Absatz -> [{ wer, text }]), einzeln: Sätze der Engine, reihenfolge: wie man sie beim Spielen hört.
import { pruefe } from '../engine/pruefer.js';
import { finde } from '../engine/lader.js';
import { Spiel, SPRECHER } from '../engine/spiel.js';
import { P, beuge } from '../engine/phrasen.js';
import { laufe } from './bot.mjs';
import { saetze, klauseln, ZAHL } from '../app/tonteile.js';

const glatt = (s) => s.replace(/\s+/g, ' ').trim();
const absaetze = (t) => t.split(/\n\s*\n/).map(glatt).filter(Boolean);
export const echo = (t) => glatt(t).replace(SPRECHER, '„');

// Alles außerhalb von „…“ gehört dem Erzähler, das Übrige der genannten oder der gerade sprechenden Figur.
export function verteile(absatz, m, welt, figur) {
  const l = [];
  const dazu = (wer, text) => { text = glatt(text); if (!/[\p{L}\d]/u.test(text)) { if (l.length && text) l.at(-1).text += text; return; } if (l.at(-1)?.wer === wer) l.at(-1).text += ' ' + text; else l.push({ wer, text }); };
  for (const [, davor, id, rede] of absatz.matchAll(/([^„]*)(?:„(?:@([\w:]+)\s*)?([^“]*)“)?/g)) {
    dazu(null, davor || '');
    if (rede) dazu(id ? finde(welt, 'figuren', id, m) : figur || null, rede);
  }
  return l;
}

export function sammle(welt, laeufe = 60) {
  const texte = new Map(), einzeln = new Set(), offen = [], reihenfolge = new Set();
  const { redner } = pruefe(welt, (t, m, wo) => {
    offen.push([t, m, wo]);
  });
  for (const [t, m, wo] of offen) {
    if (/\{\w+\}/.test(t)) continue; // mit Platzhalter: kommt unten aus den Testläufen
    const szene = wo.match(/Szene ([\w:]+)/)?.[1], figur = wo.match(/Figur ([\w:]+)/)?.[1], l = szene && redner[szene];
    for (const a of absaetze(t)) if (!texte.has(echo(a))) texte.set(echo(a), verteile(a, m, welt, l?.size === 1 ? [...l][0] : figur));
  }
  // Was die Engine selbst sagt: feste Sätze, für jeden Gegner gebeugt.
  const gegner = Object.values(welt.gegner), strings = (x) => (typeof x === 'string' ? [x] : Object.values(x || {}).flatMap(strings));
  // Aufzählungen aus Rucksack, Ausgängen und so weiter wechseln ständig. Sie werden Stück für Stück aufgenommen.
  const satz = (t) => { for (const s of saetze(t)) if (/^(Du trägst bei dir|Du kannst zum Beispiel|Ausgänge|Fähigkeiten|Hier liegt):/.test(s)) klauseln(s).forEach((k) => einzeln.add(k)); else einzeln.add(s); };
  for (const s of strings(P)) for (const a of absaetze(s)) if (/\{(Der|der|den|dem)\}/.test(a)) gegner.forEach((g) => satz(beuge(a, g))); else if (!a.includes('{')) satz(a);
  // Meldungen der App
  for (const t of ['Gut, alles bleibt, wie es ist.', 'Ich spreche schneller.', 'Ich spreche langsamer.', 'Ich benutze die neuen Stimmen.', 'Häppchen sind an.', 'Häppchen sind aus.', 'Willst du wirklich von vorn beginnen? Dein Spielstand geht verloren. Sag ja oder nein.', 'So klingt die Stimme. Der Regen trommelt auf das Dach, und irgendwo schlägt eine Tür.']) satz(t);
  // Der Rest aus vielen Testläufen: Namen, Wege, Kämpfe, Handel, Zahlen.
  const alt = Spiel.prototype.schluss, FRAGEN = ['wo', 'inventar', 'werte', 'auftrag', 'tipp', 'rueckblick', 'optionen', 'hilfe', 'anleitung'];
  let nr = 0, still = false;
  Spiel.prototype.schluss = function (x) {
    const aus = alt.call(this, x);
    for (const a of aus) if (a.text && !still) reihenfolge.add(a.text);
    for (const a of aus) {
      if (a.art === 'optionen') a.liste.forEach((o) => { einzeln.add(`${ZAHL[o.nr] || o.nr}:`); einzeln.add(`${o.text}.`); });
      else if (a.art === 'ort') einzeln.add(`${a.text}.`);
      else if (a.text && a.art !== 'kampf' && !texte.has(a.text)) satz(a.text);
    }
    // Zwischendurch fragt ein Mensch auch nach Rucksack, Auftrag und so weiter.
    if (!still && ++nr % 9 === 0) { still = true; const z = JSON.stringify(this.z); for (const name of FRAGEN) new Spiel(welt, JSON.parse(z)).tue({ typ: 'meta', name }); still = false; }
    return aus;
  };
  try { for (let i = 0; i < laeufe; i++) laufe(welt, i * 131 + 7, 4000, i); } finally { Spiel.prototype.schluss = alt; }
  return { texte, einzeln, reihenfolge: [...reihenfolge] };
}
