// Frei gesprochene Antworten auf ein Rätsel. Bewusst strenger als die Auswahl: Ähnlich klingende Wörter zählen nicht.
import { falte, woerter } from './wortschatz.js';

const NEIN = /^(nicht|nichts|nie|niemals|kein|keine|keinen|keinem|keiner|keines)$/;
const RATLOS = /^(aeh |hm |tja |also |das |ich )*(ich )?(weiss|weiss ich|habe?|hab ich|verstehe?)( ich)?( es| das)?( leider| gerade| noch| wirklich| auch)* (nicht|keine ahnung|keine idee)$|^(keine ahnung|keine idee|ahnung habe ich keine|ich gebe auf|passe)$/;

// Beugung, aber nicht die Endung "er": Töpfer und Töpfe sind zweierlei.
const grund = (w) => (w.length > 4 ? w.replace(/(en|em|es|e|n|s)$/, '') : w);
// Gleich gesprochen, anders geschrieben: Seite und Saite. Die Spracherkennung kann das nicht unterscheiden.
const laut = (w) => w.replace(/ph|v/g, 'f').replace(/th/g, 't').replace(/tz/g, 'z').replace(/aeu/g, 'eu').replace(/ae/g, 'e').replace(/ai|ay|ey/g, 'ei').replace(/ie/g, 'i').replace(/y/g, 'i')
  .replace(/([aeiou])h(?![aeiou])/g, '$1').replace(/aa/g, 'a').replace(/ee/g, 'e').replace(/oo/g, 'o').replace(/d$/, 't').replace(/b$/, 'p').replace(/g$/, 'k');
export const gleichesWort = (a, b) => a === b || grund(a) === grund(b) || grund(a) === b || a === grund(b) || laut(a) === laut(b);

// Alle Wörter des Eintrags müssen vorkommen, die Reihenfolge ist egal. "Ton Waren" gilt als "Tonwaren" und umgekehrt.
function kommtVor(ein, eintrag) {
  const w = woerter(eintrag), paare = ein.slice(1).map((x, i) => ein[i] + x);
  const da = (x) => ein.some((e) => gleichesWort(e, x)) || paare.some((e) => gleichesWort(e, x));
  return w.length > 0 && (w.every(da) || (w.length > 1 && da(w.join(''))));
}

// Liefert { art, i }: richtig, irrtum (i = welcher), kurz (nicht eindeutig), ratlos oder falsch.
export function pruefeAntwort(roh, r) {
  const f = falte(roh);
  if (RATLOS.test(f)) return { art: 'ratlos' };
  const eintraege = [...[].concat(r.loesung || []).map((wort) => ({ wort: String(wort), art: 'richtig' })), ...(r.irrtuemer || []).flatMap((x, i) => [].concat(x.worte || []).map((wort) => ({ wort: String(wort), art: 'irrtum', i })))];
  let unklar = false;
  const lies = (teil) => {
    const ein = falte(teil).split(' ').filter(Boolean), nein = ein.some((w) => NEIN.test(w));
    let t = eintraege.filter((e) => kommtVor(ein, e.wort));
    // Das Genauere gilt: "rote Erde" vor "Erde".
    t = t.filter((e) => !t.some((x) => { const a = woerter(e.wort), b = woerter(x.wort); return b.length > a.length && a.every((w) => b.some((y) => gleichesWort(w, y))); }));
    // Verneintes zählt nicht, es sei denn, die Verneinung gehört zur Antwort.
    if (nein && !t.some((e) => falte(e.wort).split(' ').some((w) => NEIN.test(w)))) { unklar = true; return []; }
    return t;
  };
  // "Nicht Schmieden, sondern Töpfern": Es gilt, was danach kommt.
  const teile = String(roh).replace(/\boder so( ähnlich| was| etwas)?\b/gi, ' ').split(/\bsondern\b/i).at(-1).split(/[,.;:!?]+/).filter((x) => falte(x));
  // "Töpfern oder Schmieden" ist noch keine Antwort.
  const wahl = teile.join(' ').split(/\boder\b/i).map((x) => falte(x)).filter((x) => x && !/^(nicht|doch|etwa|sowas)$/.test(x));
  const treffer = teile.flatMap(lies);
  const arten = new Set(treffer.map((e) => (e.art === 'richtig' ? 'richtig' : 'irrtum' + e.i)));
  if (arten.size > 1) return { art: 'kurz' };
  if (wahl.length > 1 && !treffer.some((e) => /\boder\b/i.test(e.wort)) && !wahl.every((x) => lies(x).length)) return { art: 'kurz' };
  if (treffer.length) return { art: treffer[0].art, i: treffer[0].i };
  return { art: unklar ? 'kurz' : 'falsch' };
}
