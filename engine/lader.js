// Baut aus geparsten YAML-Dokumenten aller Module eine zusammenhängende Welt.
// module: [{ id, dokumente: [{ datei, inhalt }] }]
export const ARTEN = ['orte', 'gegenstaende', 'gegner', 'figuren', 'szenen', 'faehigkeiten', 'auftraege', 'aufhaenger', 'herkuenfte', 'klassen'];
const ANFUEGBAR = {
  orte: ['wege', 'zusatz', 'optionen', 'gegenstaende', 'gegner', 'ereignisse', 'merkmale', 'bereiche'],
  szenen: ['optionen'],
  figuren: ['waren'],
};

function markiere(o, m) {
  if (!o || typeof o !== 'object') return;
  if (!Object.prototype.hasOwnProperty.call(o, '_m')) Object.defineProperty(o, '_m', { value: m, enumerable: false });
  for (const v of Object.values(o)) markiere(v, m);
}

export function baueWelt(module) {
  const welt = { phrasen: {}, module: {}, variablen: {}, start: null, fehler: [] };
  for (const a of ARTEN) welt[a] = {};
  const erweiterungen = [];
  for (const { id, dokumente } of module) {
    for (const { datei, inhalt } of dokumente) {
      if (!inhalt || typeof inhalt !== 'object') { welt.fehler.push(`${datei}: leer oder kein YAML-Objekt`); continue; }
      markiere(inhalt, id);
      for (const [bereich, wert] of Object.entries(inhalt)) {
        if (bereich === 'modul') {
          if (wert.id !== id) welt.fehler.push(`${datei}: modul.id "${wert.id}" passt nicht zum Ordner "${id}"`);
          welt.module[id] = wert;
          if (wert.start) welt.start = { ort: id + ':' + wert.start.ort, szene: wert.start.szene ? id + ':' + wert.start.szene : null, vorspann: wert.start.vorspann || null };
        } else if (bereich === 'phrasen') {
          for (const [k, v] of Object.entries(wert)) welt.phrasen[k] = Array.isArray(v) || typeof v === 'string' ? v : { ...welt.phrasen[k], ...v };
        } else if (bereich === 'variablen') {
          for (const [k, v] of Object.entries(wert || {})) {
            if (id + ':' + k in welt.variablen) welt.fehler.push(`${datei}: Variable "${k}" ist doppelt`);
            welt.variablen[id + ':' + k] = v;
          }
        } else if (bereich === 'erweitert') erweiterungen.push({ datei, wert, id });
        else if (ARTEN.includes(bereich)) {
          for (const [k, v] of Object.entries(wert || {})) {
            const voll = id + ':' + k;
            if (welt[bereich][voll]) welt.fehler.push(`${datei}: ${bereich}.${k} ist doppelt`);
            if (!v || typeof v !== 'object') { welt.fehler.push(`${datei}: ${bereich}.${k} ist leer`); continue; }
            v.id = voll;
            v._datei = datei;
            welt[bereich][voll] = v;
          }
        } else welt.fehler.push(`${datei}: unbekannter Bereich "${bereich}"`);
      }
    }
    if (!welt.module[id]) welt.fehler.push(`Modul ${id}: Abschnitt "modul" fehlt`);
  }
  for (const { datei, wert, id } of erweiterungen) {
    for (const [art, ziele] of Object.entries(wert || {})) {
      if (!ANFUEGBAR[art]) { welt.fehler.push(`${datei}: erweitert.${art} ist nicht möglich`); continue; }
      for (const [ref, zusatz] of Object.entries(ziele || {})) {
        const ziel = welt[art][finde(welt, art, ref, id)];
        if (!ziel) { welt.fehler.push(`${datei}: erweitert.${art}.${ref} gibt es nicht`); continue; }
        for (const [feld, neu] of Object.entries(zusatz)) {
          if (art === 'orte' && feld === 'dinge') {
            ziel.dinge ??= {};
            for (const [k, v] of Object.entries(neu)) {
              if (ziel.dinge[k]) welt.fehler.push(`${datei}: Ding "${k}" gibt es an ${ref} schon`);
              else ziel.dinge[k] = v;
            }
          } else if (ANFUEGBAR[art].includes(feld)) {
            // Zeichenketten wissen nicht, aus welchem Modul sie kommen, deshalb voll auflösen.
            const liste = neu.map((e) => (typeof e === 'string' && feld === 'gegenstaende' ? finde(welt, 'gegenstaende', e, id) || e : typeof e === 'string' && feld === 'zusatz' ? mitModul({ text: e }, id) : e));
            ziel[feld] = [...(ziel[feld] || []), ...liste];
          } else welt.fehler.push(`${datei}: erweitert.${art}.${ref}.${feld} ist nicht möglich (nur anfügen, nie überschreiben)`);
        }
      }
    }
  }
  return welt;
}
function mitModul(o, m) { markiere(o, m); return o; }

// Kurze Namen gelten zuerst im eigenen Modul, dann in den Modulen unter "braucht".
export function finde(welt, art, ref, m) {
  if (typeof ref !== 'string') return null;
  const topf = welt[art];
  if (ref.includes(':')) return ref in topf ? ref : null;
  if (`${m}:${ref}` in topf) return `${m}:${ref}`;
  for (const b of welt.module[m]?.braucht || []) if (`${b}:${ref}` in topf) return `${b}:${ref}`;
  return null;
}
