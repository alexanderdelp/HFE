// npm run play [-- spiel] [--saat 7] [--held kuestenkind,eisenwacht] [--ort modul:ort] [--stufe 3] [--gepaeck modul:ding,…]
// Spiel in der Konsole, Befehle wie gesprochen. Mit fester Saat fallen die Würfel jedes Mal gleich.
import readline from 'node:readline';
import { lade } from './laden.mjs';
import { Spiel, neuerZustand } from '../engine/spiel.js';
import { finde } from '../engine/lader.js';
import { alsText } from './ausgabe.mjs';
const arg = process.argv.slice(2), wert = (n) => { const i = arg.indexOf(n); return i < 0 ? null : arg[i + 1]; };
const welt = lade(arg[0] && !arg[0].startsWith('-') ? arg[0] : undefined);
const s = new Spiel(welt, neuerZustand(welt, wert('--saat') ? Number(wert('--saat')) : undefined));
let aus = s.beginne();
for (const h of (wert('--held') || '').split(',').filter(Boolean)) {
  const i = s.z.frage?.optionen.findIndex((o) => o.aktion.id?.split(':')[1] === h) ?? -1;
  if (i < 0) { console.error(`--held: "${h}" gibt es nicht. Erst Herkunft, dann Klasse, zum Beispiel kuestenkind,eisenwacht`); process.exit(1); }
  aus = s.tue({ typ: 'antwort', i });
}
// Steigt über den echten Stufenaufstieg auf, abwechselnd mit Wert und Fähigkeit, damit der Held wie ein gespielter ist.
if (wert('--stufe')) while (s.z.held.stufe < Number(wert('--stufe')) && s.z.held.klasse) {
  s.z.szene = s.z.kampf = null;
  s.z.held.ep = s.z.held.stufe * 10;
  s.tue({ typ: 'hinweis', text: '' });
  aus = s.tue({ typ: 'antwort', i: s.z.held.stufe % 2 ? s.z.frage.optionen.length - 1 : 0 });
}
for (const g of (wert('--gepaeck') || '').split(',').filter(Boolean)) {
  const id = Object.keys(welt.module).map((m) => finde(welt, 'gegenstaende', g, m)).find(Boolean);
  if (!id) { console.error(`--gepaeck: "${g}" gibt es nicht`); process.exit(1); }
  s.erhalte(id, true);
}
if (wert('--ort')) {
  const o = Object.keys(welt.module).map((m) => finde(welt, 'orte', wert('--ort'), m)).find(Boolean);
  if (!o || s.z.frage) { console.error(o ? '--ort braucht auch --held herkunft,klasse' : `--ort: "${wert('--ort')}" gibt es nicht`); process.exit(1); }
  s.z.szene = s.z.kampf = null; s.aus = []; s.betritt(o); aus = s.schluss();
}
console.log(alsText(aus));
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '\n> ' });
rl.prompt();
rl.on('line', (z) => { if (/^(ende|quit)$/.test(z.trim())) process.exit(0); if (!process.stdin.isTTY) console.log(z); console.log(alsText(s.eingabe(z))); rl.prompt(); });
