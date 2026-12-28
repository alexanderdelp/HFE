// npm run check [-- spiel] [--alles]: prüft und aktualisiert danach dateien.js
import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { lade, spiele, WURZEL } from './laden.mjs';
import { pruefe } from '../engine/pruefer.js';
const arg = process.argv.slice(2), alles = arg.includes('--alles'), nur = arg.find((a) => !a.startsWith('-'));
let schlecht = false;
if (nur && !spiele().some((s) => s.id === nur)) { console.error(`Spiel "${nur}" steht nicht in content/spiele.yaml. Vorhanden: ${spiele().map((s) => s.id).join(', ')}`); process.exit(1); }
for (const s of spiele().filter((x) => !nur || x.id === nur)) {
  const { fehler, warnungen, hinweise } = pruefe(lade(s.id));
  console.log(`\n${s.id} (${s.module.join(', ')}): ${fehler.length} Fehler, ${warnungen.length} Warnungen`);
  fehler.forEach((f) => console.log('  FEHLER   ' + f));
  warnungen.forEach((f) => console.log('  Warnung  ' + f));
  if (alles) hinweise.forEach((f) => console.log('  Hinweis  ' + f));
  schlecht ||= fehler.length > 0;
}
const geladen = new Set(spiele().flatMap((s) => s.module));
for (const d of readdirSync(join(WURZEL, 'content'), { withFileTypes: true })) if (d.isDirectory() && !geladen.has(d.name)) { console.log(`\nFEHLER: content/${d.name} steht in keinem Spiel in content/spiele.yaml und wurde nicht geprüft`); schlecht = true; }
if (schlecht) process.exit(1);
await import('./dateien.mjs');
