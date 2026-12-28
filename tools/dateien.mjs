// Schreibt dateien.js: Liste aller Dateien, die die App offline braucht, mit Versionskennung.
// Aufruf mit --pruefen meldet nur, ob die Datei aktuell ist.
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, relative } from 'node:path';
import { WURZEL } from './laden.mjs';
const alle = (d) => readdirSync(join(WURZEL, d)).sort().flatMap((f) => { const p = join(d, f); return statSync(join(WURZEL, p)).isDirectory() ? alle(p) : [p]; });
const dateien = ['index.html', 'manifest.webmanifest', 'sw.js', ...['engine', 'app', 'vendor', 'content'].flatMap(alle)].map((p) => relative('.', p).replaceAll('\\', '/')).concat(existsSync(join(WURZEL, 'ton')) ? readdirSync(join(WURZEL, 'ton')).filter((f) => f.endsWith('.json')).sort().map((f) => 'ton/' + f) : []).filter((p) => !/\.(LICENSE|md)$|pruefer\.js$/.test(p));
const h = createHash('sha256');
for (const d of dateien) h.update(d).update(readFileSync(join(WURZEL, d)));
const neu = `// Erzeugt von "npm run check", nicht von Hand ändern.\nself.HFE = ${JSON.stringify({ version: h.digest('hex').slice(0, 12), dateien }, null, 1)};\n`;
const ziel = join(WURZEL, 'dateien.js');
let alt = '';
try { alt = readFileSync(ziel, 'utf8'); } catch { /* gibt es noch nicht */ }
if (process.argv.includes('--pruefen')) { if (alt !== neu) { console.error('dateien.js ist veraltet: npm run check'); process.exit(1); } } else if (alt !== neu) { writeFileSync(ziel, neu); console.log('\ndateien.js aktualisiert'); }
