// Zerlegt Gesprochenes in Stücke, für die es Aufnahmen gibt. Die App und tools/ton benutzen genau dieselben Regeln.
export const ZAHL = ['', 'Eins', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf'];
export const saetze = (t) => (t.match(/[^.!?…]+(?:[.!?…]+["“”»«]*|$)\s*/g) || [t]).map((s) => s.trim()).filter(Boolean);
// Sätze mit wechselnden Zahlen zerfallen an Komma und Doppelpunkt, damit wenige Aufnahmen für alle Zahlen reichen.
export const klauseln = (s) => (s.match(/[^,:]+(?:[,:]+|$)\s*/g) || [s]).map((x) => x.trim()).filter(Boolean);
// Kurzer Schlüssel für einen Text (cyrb53).
export function schluessel(t) {
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < t.length; i++) { const c = t.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
