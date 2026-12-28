// Legt für jede Figur fest, wie sie klingt: fest aus ID und "stimme" berechnet, also immer gleich.
import { finde } from '../engine/lader.js';
import { schluessel } from '../app/tonteile.js';
// Nummern der Stimmen in Supertonic 3, je Gruppe von tief nach hoch. Die 9 gehört dem Erzähler.
const GRUPPE = { weiblich: [4, 2, 1, 0, 3], maennlich: [6, 7, 8, 5] };
export const ERZAEHLER = { sid: 9, hoehe: 1, tempo: 1 };
const HOEHE = { kind: 1.17, jung: 1.03, erwachsen: 1, alt: 0.94 }, KLANG = { tief: 0.96, mittel: 1, hoch: 1.04 }, TEMPO = { ruhig: 0.92, mittel: 1, lebhaft: 1.08 };
export function stimmeVon(welt, id) {
  const f = id && welt.figuren[id];
  if (!f?.stimme) return ERZAEHLER;
  if (f.stimme.wie) return stimmeVon(welt, finde(welt, 'figuren', f.stimme.wie, f._m));
  const { geschlecht, alter, klang = 'mittel', tempo = 'mittel', variante = 1 } = f.stimme;
  const n = parseInt(schluessel(id), 36), kind = alter === 'kind';
  // Kinder klingen mit einer hohen Frauenstimme am glaubwürdigsten.
  let l = kind ? GRUPPE.weiblich.slice(2) : GRUPPE[geschlecht] || [...GRUPPE.weiblich, ...GRUPPE.maennlich];
  if (klang !== 'mittel' && l.length > 3) l = klang === 'tief' ? l.slice(0, Math.ceil(l.length / 2)) : l.slice(Math.floor(l.length / 2));
  const sid = l[(n + variante - 1) % l.length], fein = 1 + ((Math.floor(n / 97) + variante) % 5 - 2) * 0.015;
  const jung = kind && geschlecht === 'maennlich' ? 0.97 : 1;
  return { sid, hoehe: +(HOEHE[alter] * KLANG[klang] * fein * jung).toFixed(3), tempo: +(TEMPO[tempo] * (alter === 'alt' ? 0.96 : 1)).toFixed(3) };
}
