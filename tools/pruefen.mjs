// npm run check [-- spiel] [--alles]
import { lade, spiele } from './laden.mjs';
import { pruefe } from '../engine/pruefer.js';
const arg = process.argv.slice(2), alles = arg.includes('--alles'), nur = arg.find((a) => !a.startsWith('-'));
let schlecht = false;
for (const s of spiele().filter((x) => !nur || x.id === nur)) {
  const { fehler, warnungen, hinweise } = pruefe(lade(s.id));
  console.log(`\n${s.titel}: ${fehler.length} Fehler, ${warnungen.length} Warnungen`);
  fehler.forEach((f) => console.log('  FEHLER   ' + f));
  warnungen.forEach((f) => console.log('  Warnung  ' + f));
  if (alles) hinweise.forEach((f) => console.log('  Hinweis  ' + f));
  schlecht ||= fehler.length > 0;
}
process.exit(schlecht ? 1 : 0);
