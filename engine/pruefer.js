// Prüft eine geladene Welt. Liefert { fehler, warnungen, hinweise }. Fehler verhindern die Veröffentlichung.
import { besuche } from './ausdruck.js';
import { finde } from './lader.js';
import { falte, klang, abstand, VERBEN, RICHTUNGSNAMEN, zahl } from './wortschatz.js';
import * as K from './kampf.js';
import { PLAETZE, META, SPRECHER, Spiel, neuerZustand } from './spiel.js';
import { pruefeAntwort } from './raetsel.js';
import { P } from './phrasen.js';

// Zugleich die verbindliche Liste aller Felder. docs/FORMAT.md muss jedes davon beschreiben (siehe Tests).
export const FELDER = {
  modul: 'id titel typ braucht start stufen dauer folgen',
  ort: 'id name hin synonyme typ region merkmale text kurz zusatz bild bereiche wege dinge gegenstaende gegner ereignisse optionen lager rast gefahr warnung',
  weg: 'nach richtung name synonyme wenn sonst sichtbar text tut',
  ding: 'name synonyme text wenn versteckt aktionen bild',
  aktion: 'verb mit wenn text sonst tut einmal geheim',
  gegenstand: 'id name synonyme text platz bonus eigenschaft passiv schutz_gegen heilt wirkung preis beute benutzen beim_nehmen verkauf_wenn bild',
  gegner: 'id name artikel text hinweis leben staerke schutz fliegend schwaeche resistenz angriffsart besonders rang stufe ep gold beute sieg flucht angriff runden bild',
  figur: 'id name mit synonyme ort wenn hier gespraech sagt geruechte waren bild stimme',
  stimme: 'geschlecht alter klang tempo variante wie',
  szene: 'id text tut optionen nach bild raetsel',
  raetsel: 'loesung richtig falsch irrtuemer hilfen gehen',
  irrtum: 'worte text nach',
  option: 'id text worte wenn einmal antwort tut nach bleib probe zuletzt',
  text: 'wenn text sonst',
  zweig: 'wenn dann sonst',
  probe: 'wert schwer hilft gelungen misslungen',
  kampfwirkung: 'art schaden heilt betaeubt eigenschaft text',
  besonderes: 'mit schaden text betaeubt',
  benutzen: 'wenn text tut sonst',
  ortsgegner: 'gegner wenn',
  posten: 'gegenstand wenn',
  kampfeffekt: 'gegner sieg flucht',
  start: 'ort szene vorspann',
  bereich: 'form ziel verb wenn',
  faehigkeit: 'id name synonyme text kurz kampf passiv ab_stufe wenn ohne_wirkung',
  auftrag: 'id name text tipp',
  haken: 'id orte merkmale wenn chance art szene wiederholen',
  herkunft: 'id name synonyme text wenn werte gold gegenstaende faehigkeiten tut start',
  ereignis: 'name wenn einmal text tut',
};
export const EFFEKTE = 'text setze plus gib nimm gold ep heile schade staerke lerne auftrag erledigt chronik beginne beende gehe szene handel kampf'.split(' ');
export const FUNKTIONEN = { hat: 'gegenstaende', gelernt: 'faehigkeiten', besucht: 'orte', besiegt: 'gegner', auftrag: 'auftraege', erledigt: 'auftraege', begonnen: null, laeuft: null, fertig: null, herkunft: 'herkuenfte', klasse: 'klassen', folge: null };
const EINGEBAUT = ['stufe', 'gold', 'leben', 'kraft', 'geschick', 'geist'];
const MAX_ABSATZ = 70;
const STIMME = { geschlecht: ['weiblich', 'maennlich', 'neutral'], alter: ['kind', 'jung', 'erwachsen', 'alt'], klang: ['tief', 'mittel', 'hoch'], tempo: ['ruhig', 'mittel', 'lebhaft'] };

// jederText(text, modul, wo) bekommt auf Wunsch jeden Text der Welt, damit tools/ton ihn aufnehmen kann.
export function pruefe(welt, jederText) {
  const fehler = [...welt.fehler], warnungen = [], hinweise = [];
  const F = (wo, was) => fehler.push(`${wo}: ${was}`), W = (wo, was) => warnungen.push(`${wo}: ${was}`);
  const offen = [];
  const benutzt = new Set(), gesetzt = new Set(), gelesen = new Set(), erhaeltlich = new Set();
  const ref = (art, r, m, wo) => {
    const id = finde(welt, art, r, m);
    if (!id) F(wo, `verweist auf ${art}.${r}, das gibt es nicht`);
    else benutzt.add(art + '|' + id);
    return id;
  };
  const felder = (o, art, wo) => { for (const [k, v] of Object.entries(o || {})) if (!k.startsWith('_') && !FELDER[art].split(' ').includes(k)) F(wo, v === null ? `"${k}" steht als eigenes Feld da. Text mit Komma in {…} braucht Anführungszeichen` : `unbekanntes Feld "${k}" (erlaubt: ${FELDER[art].replace('id ', '')})`); };
  const liste = (x, wo, feld) => { if (x === undefined) return []; if (!Array.isArray(x)) { F(wo, `"${feld}" muss eine Liste sein`); return []; } return x; };
  const bedingung = (b, m, wo) => {
    if (b === undefined || typeof b === 'boolean') return;
    try {
      besuche(b, (k) => {
        if (k.art === 'variable' && !EINGEBAUT.includes(k.name)) {
          const v = finde(welt, 'variablen', k.name, m);
          if (v) gelesen.add(v); else F(wo, `Variable "${k.name}" ist nicht unter "variablen" angelegt`);
        }
        if (k.art === 'funktion') {
          if (!(k.name in FUNKTIONEN)) F(wo, `Funktion "${k.name}" gibt es nicht`);
          else if (FUNKTIONEN[k.name]) ref(FUNKTIONEN[k.name], k.args[0], m, wo);
          else if (k.name === 'folge') {
            const [mod, name] = String(k.args[0]).split(':');
            if (!name) F(wo, `folge(${mod}) braucht die Form modul:variable`);
            else if (!welt.module[mod]) hinweise.push(`${wo}: folge(${mod}:${name}) zeigt auf ein Modul, das nicht geladen ist. Tippfehler?`);
            else if (!(name in (welt.module[mod].folgen || {}))) F(wo, `Modul "${mod}" gibt "${name}" nicht unter "folgen" frei`);
          } else if (!welt.module[k.args[0]]) hinweise.push(`${wo}: Modul "${k.args[0]}" ist nicht geladen`);
        }
      });
    } catch (e) { F(wo, e.message); }
  };
  const text = (t, m, wo) => {
    if (t === undefined || t === null) return;
    if (Array.isArray(t)) return t.forEach((x) => text(x, x?._m ?? m, wo));
    if (typeof t === 'object') { felder(t, 'text', wo); bedingung(t.wenn, t._m ?? m, wo); text(t.text, t._m ?? m, wo); return text(t.sonst, t._m ?? m, wo); }
    if (typeof t !== 'string') return F(wo, `Text erwartet, gefunden: ${JSON.stringify(t)} (in Anführungszeichen setzen)`);
    jederText?.(t, m, wo);
    for (const [, n] of t.matchAll(/\{(\w+)\}/g)) if (!EINGEBAUT.includes(n) && !finde(welt, 'variablen', n, m)) F(wo, `Platzhalter {${n}} ist unbekannt`);
    for (const a of t.split(/\n\s*\n/)) { const n = a.trim().split(/\s+/).length; if (n > MAX_ABSATZ) W(wo, `Absatz mit ${n} Wörtern, zum Hören zu lang (höchstens ${MAX_ABSATZ})`); }
    if (/[*#_`<>[\]]|https?:/.test(t)) W(wo, 'Text enthält Zeichen, die beim Vorlesen stören');
    for (const [, w] of t.matchAll(SPRECHER)) { const id = ref('figuren', w, m, wo); if (id && !welt.figuren[id].stimme) W(wo, `@${w} spricht, hat aber keine "stimme"`); }
    if (t.replace(SPRECHER, '').includes('@')) W(wo, '"@" steht nur direkt nach dem öffnenden Anführungszeichen: „@wirt Guten Abend.“');
  };
  const effekte = (l, m, wo) => {
    for (const e of liste(l, wo, 'tut')) {
      if (!e || typeof e !== 'object') { F(wo, `Effekt "${e}" ist unlesbar`); continue; }
      if ('wenn' in e) { felder(e, 'zweig', wo); bedingung(e.wenn, m, wo); effekte(e.dann, m, wo); effekte(e.sonst, m, wo); continue; }
      const k = Object.keys(e).filter((x) => x !== 'immer');
      if ('immer' in e && !('gold' in e) && !('gib' in e)) F(wo, '"immer" gibt es nur bei gold und gib');
      if (k.length !== 1) { F(wo, `je Listenpunkt nur ein Effekt, gefunden: ${k.join(', ')}`); continue; }
      const [n] = k, w = e[n];
      if (!EFFEKTE.includes(n)) { F(wo, `Effekt "${n}" gibt es nicht (erlaubt: ${EFFEKTE.join(' ')})`); continue; }
      if (n === 'text' || n === 'chronik') text(w, m, wo);
      if (n === 'setze' || n === 'plus') for (const v of Object.keys(w || {})) {
        const id = finde(welt, 'variablen', v, m);
        if (!id) { F(wo, `Variable "${v}" ist nicht angelegt`); continue; }
        gesetzt.add(id);
        const von = id.split(':')[0];
        if (von !== m && welt.module[von].typ === 'abenteuer') F(wo, `setzt die Variable "${v}" eines anderen Abenteuers`);
      }
      if (n === 'gib') for (const g of [].concat(w)) erhaeltlich.add(ref('gegenstaende', g, m, wo));
      if (n === 'nimm') for (const g of [].concat(w)) { const id = ref('gegenstaende', g, m, wo); if (id && !id.startsWith(m + ':')) W(wo, `nimmt dem Helden "${g}" weg, das nicht aus diesem Modul stammt`); }
      if (n === 'staerke') hinweise.push(`${wo}: "staerke" wirkt für immer und in allen Abenteuern. Mit dem Engine-Agenten abstimmen`);
      if (n === 'lerne') erhaeltlich.add(ref('faehigkeiten', w, m, wo));
      if (n === 'auftrag' || n === 'erledigt') ref('auftraege', w, m, wo);
      if (n === 'gehe') ref('orte', w, m, wo);
      if (n === 'szene') ref('szenen', w, m, wo);
      if (n === 'handel') { const f = ref('figuren', w, m, wo); if (f && !welt.figuren[f].waren) F(wo, `${w} hat keine "waren"`); }
      if (n === 'staerke' && !['kraft', 'geschick', 'geist'].includes(w)) F(wo, `unbekannter Wert "${w}"`);
      if ((n === 'beginne' || n === 'beende') && !welt.module[w]) F(wo, `Modul "${w}" gibt es nicht`);
      if (n === 'kampf') { const x = typeof w === 'string' ? { gegner: w } : w; felder(x, 'kampfeffekt', wo); ref('gegner', x.gegner, m, wo); if (x.sieg) ref('szenen', x.sieg, m, wo); if (x.flucht) ref('szenen', x.flucht, m, wo); }
    }
  };
  const optionen = (l, m0, wo, proben) => {
    const o = liste(l, wo, 'optionen');
    for (const [i, x] of o.entries()) {
      const m = x._m ?? m0, w = `${wo}, Option ${i + 1}`;
      felder(x, 'option', w);
      if (!x.text) F(w, '"text" fehlt');
      if (x.text && x.text.split(/\s+/).length > 8) W(w, 'Option ist zum Merken zu lang (höchstens 8 Wörter)');
      text(x.text, m, w); text(x.antwort, m, w); bedingung(x.wenn, m, w); effekte(x.tut, m, w);
      if (x.nach) ref('szenen', x.nach, m, w);
      if (x.probe) {
        felder(x.probe, 'probe', w);
        for (const k of ['wert', 'schwer', 'gelungen', 'misslungen']) if (!(k in x.probe)) F(w, `probe.${k} fehlt`);
        for (const k of ['gelungen', 'misslungen']) if (x.probe[k]) ref('szenen', x.probe[k], m, w);
        if (x.probe.hilft) ref('faehigkeiten', x.probe.hilft, m, w);
        if (x.probe.schwer > 13) W(w, `Probe mit ${x.probe.schwer} ist für Anfänger kaum zu schaffen`);
      }
    }
    if (proben && o.length && o.every((x) => x.wenn || x.einmal || x.probe)) W(wo, 'jede Option hat eine Bedingung. Bleibt keine übrig, endet die Szene still');
    if (o.length > 5) W(wo, `${o.length} Optionen. Alle werden am Stück vorgelesen, das dauert zu lange (höchstens 5)`);
    verwechselbar(o.filter((x) => x.text).map((x) => ({ n: x.text })), wo, true);
  };
  const raetsel = (s, wo) => {
    const r = s.raetsel, m = s._m, vorher = fehler.length;
    if (!r || typeof r !== 'object' || Array.isArray(r)) return F(wo, '"raetsel" ist unlesbar');
    felder(r, 'raetsel', wo);
    const worte = (x, feld) => { const l = liste(x, wo, feld); if (!l.length) F(wo, `${feld} fehlt oder ist leer`); return l.filter((w) => { const ok = typeof w === 'string' && falte(w); if (!ok) F(wo, `${feld}: "${w}" muss Text sein (in Anführungszeichen setzen)`); return ok; }); };
    const loesung = worte(r.loesung, 'raetsel.loesung'), irrtuemer = liste(r.irrtuemer, wo, 'raetsel.irrtuemer'), hilfen = liste(r.hilfen, wo, 'raetsel.hilfen');
    if (!s.text) F(wo, 'Rätsel ohne "text", die Frage fehlt');
    if (!r.richtig) F(wo, 'raetsel.richtig fehlt'); else ref('szenen', r.richtig, m, wo);
    if (s.nach) F(wo, 'Eine Szene mit "raetsel" braucht kein "nach", sie bleibt offen');
    text(r.falsch, m, wo); text(r.gehen, m, wo); text(r.hilfen, m, wo);
    for (const [i, x] of irrtuemer.entries()) {
      const w = `${wo}, Irrtum ${i + 1}`;
      if (!x || typeof x !== 'object') { F(w, 'ist unlesbar'); continue; }
      felder(x, 'irrtum', w); worte(x.worte, `irrtuemer ${i + 1}.worte`); text(x.text, m, w);
      if (x.nach) ref('szenen', x.nach, m, w);
      if (!x.text && !x.nach) F(w, 'braucht "text" oder "nach"');
    }
    if (loesung.length === 1) hinweise.push(`${wo}: nur eine Lösung. Denk an Synonyme, Mehrzahl und Tätigkeit`);
    if (!hilfen.length) W(wo, 'Rätsel ohne "hilfen", wer feststeckt, bekommt keinen Hinweis');
    if (!(s.optionen || []).length) W(wo, 'Rätsel ohne eigene Option. Gibt es anderswo einen Weg für alle, die nicht darauf kommen?');
    if (fehler.length > vorher) return;
    const nur = { loesung }, verraet = (t) => typeof t === 'string' && pruefeAntwort(t.replace(/[,.;:!?]|\b(nicht|kein\w*|nie|oder|sondern)\b/gi, ' '), nur).art === 'richtig';
    const alle = (t) => (typeof t === 'string' ? verraet(t) : t && typeof t === 'object' && (Array.isArray(t) ? t.some(alle) : alle(t.text) || alle(t.sonst)));
    for (const l of loesung) {
      if (pruefeAntwort(l, r).art !== 'richtig') F(wo, `Lösung "${l}" wird nicht erkannt, ein Irrtum oder "oder" kommt ihr in die Quere`);
      const f = falte(l);
      if (zahl(f) || META.some(([x]) => x.test(f)) || /^(weiter|ja|nein|stopp?|pause|ruhe|moment|warte|langsamer|schneller)$/.test(f)) W(wo, `Lösung "${l}" ist auch ein Befehl oder eine Nummer. Nimm lieber ein anderes Wort`);
    }
    for (const x of irrtuemer) for (const w of x.worte) if (pruefeAntwort(w, r).art !== 'irrtum') F(wo, `Irrtum "${w}" wird nicht erkannt, die Lösung oder ein anderer Irrtum kommt ihm in die Quere`);
    for (const o of s.optionen || []) if ([o.text, ...(o.worte || [])].some(alle)) F(wo, `Option "${o.text}" enthält die Lösung`);
    if (alle(s.text)) W(wo, 'Die Frage nennt die Lösung');
    if (alle([r.hilfen, r.falsch, r.gehen, irrtuemer.map((x) => x.text)])) W(wo, 'Ein Hinweis oder eine Rückmeldung nennt die Lösung');
  };
  const verwechselbar = (l, wo, saetze) => {
    for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = falte(l[i].n), b = falte(l[j].n);
      if (a === b) W(wo, `"${l[i].n}" kommt doppelt vor`);
      else if (!saetze && a.length > 3 && (klang(a) === klang(b) || abstand(a, b) <= Math.floor(Math.min(a.length, b.length) / 4))) W(wo, `"${l[i].n}" und "${l[j].n}" klingen zum Verwechseln ähnlich`);
    }
  };

  // Passt der Zuwachs an Erfahrung, Gold und Ausrüstung zu den angegebenen Stufen?
  const bilanz = (id, m) => {
    const [von, bis] = m.stufen, eigen = (t) => Object.values(welt[t]).filter((x) => x._m === id);
    let ep = 0, gold = 0;
    const nehmen = new Set();
    const ding = (g) => finde(welt, 'gegenstaende', g, id);
    const verkauf = (g) => { const x = welt.gegenstaende[ding(g)]; if (x?.beute) gold += x.preis || 0; };
    const sieg = (g) => { const x = welt.gegner[finde(welt, 'gegner', g, id)]; if (x) { ep += x.ep || 0; gold += x.gold || 0; [].concat(x.beute || []).forEach(verkauf); } };
    // Gezählt wird jede Stelle, an der es etwas gibt, auch das, was das Modul an Weltorte anfügt.
    const zaehle = (x, mm) => {
      if (!x || typeof x !== 'object') return;
      const n = x._m ?? mm;
      if (n === id && !Array.isArray(x)) {
        if (typeof x.ep === 'number' && !('leben' in x)) ep += x.ep;
        if (typeof x.gold === 'number' && x.gold > 0 && !('leben' in x)) gold += x.gold;
        if (x.nimm) [].concat(x.nimm).forEach((g) => nehmen.add(ding(g)));
        if (x.gib) [].concat(x.gib).forEach(verkauf);
        if (x.kampf) sieg(x.kampf.gegner || x.kampf);
        if (typeof x.gegner === 'string' && !('sieg' in x) && !('flucht' in x)) sieg(x.gegner);
      }
      if (Array.isArray(x.gegenstaende) && n === id) x.gegenstaende.forEach((g) => verkauf(g.gegenstand || g));
      for (const [k, v] of Object.entries(x)) if (k !== 'kampf') zaehle(v, n);
    };
    ['szenen', 'orte', 'gegenstaende'].forEach((t) => Object.values(welt[t]).forEach((x) => zaehle(x)));
    let soll = 0;
    for (let s = von; s < bis; s++) soll += 10 * s;
    hinweise.push(`${id}: Stufe ${von} bis ${bis} braucht ${soll} EP, zu holen sind ${ep} EP und ${gold} Gold, alle Wege und Enden zusammengezählt. Was je Durchlauf ankommt, zeigt der Testspieler`);
    if (bis > von && ep < soll) W(id, `nur ${ep} EP im Modul, für Stufe ${bis} braucht es ${soll}`);
    if (ep > soll * 1.8 + 8) W(id, `${ep} EP im Modul, das hebt den Helden weit über Stufe ${bis} (Richtwert ${soll})`);
    if (gold > 40 * (bis - von + 1)) W(id, `${gold} Gold im Modul, Richtwert höchstens ${40 * (bis - von + 1)}`);
    const grenze = 2 + Math.floor(bis / 2);
    for (const g of eigen('gegenstaende')) {
      if ((g.bonus || 0) > grenze) W(id, `${g.name}: Bonus ${g.bonus} ist zu stark, bis Stufe ${bis} höchstens ${grenze}`);
      else if (g.platz && K.guete(g) > grenze + 1) W(id, `${g.name}: Bonus, Eigenschaft und passive Wirkung sind zusammen zu stark (${K.guete(g).toFixed(1)}, höchstens ${grenze + 1})`);
      if (!g.platz && !g.heilt && !g.beute && !nehmen.has(g.id)) hinweise.push(`${id}: ${g.name} bleibt für immer im Rucksack, am Ende mit "nimm" einsammeln?`);
    }
    for (const g of eigen('gegner')) if (g.stufe < von - 1 || g.stufe > bis + 1) W(id, `Gegner ${g.name} ist für Stufe ${g.stufe}, das Modul für ${von} bis ${bis}`);
    for (const f of eigen('faehigkeiten')) {
      if ((f.kampf?.schaden || 0) > 3 + bis || (f.kampf?.heilt || 0) > 6 + 2 * bis) W(id, `${f.name}: im Kampf zu stark für Stufe ${bis} (Schaden höchstens ${3 + bis}, Heilung höchstens ${6 + 2 * bis})`);
      if (f.passiv && K.guete({ passiv: f.passiv }) > 2) W(id, `${f.name}: die passive Wirkung ist zu stark (${K.guete({ passiv: f.passiv }).toFixed(1)}, höchstens 2)`);
    }
    if (eigen('aufhaenger').length === 1) hinweise.push(`${id}: nur ein Aufhänger, besser sind zwei bis drei`);
    if (von > 1) for (const h of eigen('aufhaenger')) if (!/stufe\s*>=?/.test(h.wenn || '')) W(id, `Aufhänger ${h.id} braucht "wenn: stufe >= ${von}", sonst startet das Abenteuer zu früh`);
  };

  // Alle Szenen, zu denen eine Szene führen kann, sie selbst eingeschlossen.
  const folgeszenen = (start, m, besucht = new Set()) => {
    const id = finde(welt, 'szenen', start, m);
    if (!id || besucht.has(id)) return besucht;
    besucht.add(id);
    const sammle = (x, mm) => {
      if (!x || typeof x !== 'object') return;
      const n = x._m ?? mm;
      for (const k of ['nach', 'szene', 'sieg', 'flucht', 'gelungen', 'misslungen', 'richtig']) if (typeof x[k] === 'string') folgeszenen(x[k], n, besucht);
      Object.values(x).forEach((y) => sammle(y, n));
    };
    sammle(welt.szenen[id], welt.szenen[id]._m);
    return besucht;
  };
  const enthaelt = (x, effekt) => JSON.stringify(x).includes(effekt);
  // Jedes Ende schließt Auftrag und Abenteuer ab, jedes Angebot lässt sich ablehnen.
  const enden = (id) => {
    for (const s of Object.values(welt.szenen).filter((x) => x._m === id)) {
      const wo = `${s._datei}, Szene ${s.id}`;
      if (enthaelt(s, `"beende":"${id}"`)) {
        if (!enthaelt(s, '"erledigt":')) W(wo, 'Ende ohne "erledigt", der Auftrag verschwindet ohne Ansage');
        if (!enthaelt(s, '"chronik":')) W(wo, 'Ende ohne "chronik"');
      } else if (enthaelt(s, '"erledigt":') && ![...folgeszenen(s.id, id)].some((x) => enthaelt(welt.szenen[x], `"beende":"${id}"`))) hinweise.push(`${wo}: schließt einen Auftrag ab, aber nicht das Abenteuer. Ist das ein Ende, fehlt "beende: ${id}"`);
    }
    for (const h of Object.values(welt.aufhaenger).filter((x) => x._m === id)) {
      const s = welt.szenen[finde(welt, 'szenen', h.szene, id)], start = `"beginne":"${id}"`;
      if (!s) continue;
      const nimmtAn = (o) => enthaelt(o, start) || [o.nach, o.probe?.gelungen, o.probe?.misslungen].filter(Boolean).some((n) => [...folgeszenen(n, id)].some((x) => enthaelt(welt.szenen[x], start)));
      if (enthaelt(s.tut || [], start) || !(s.optionen || []).some((o) => !nimmtAn(o))) W(`${h._datei}, Aufhänger ${h.id}`, 'das Angebot lässt sich nicht ablehnen');
    }
  };
  // Kennungen ohne Umlaute und Leerzeichen, sonst scheitern Bedingungen.
  for (const [topf, l] of Object.entries({ variablen: welt.variablen, ...Object.fromEntries(['orte', 'gegenstaende', 'gegner', 'figuren', 'szenen', 'faehigkeiten', 'auftraege', 'aufhaenger', 'herkuenfte', 'klassen'].map((a) => [a, welt[a]])) })) {
    for (const k of Object.keys(l)) if (!/^[a-z0-9-]+:[a-z0-9_]+$/.test(k)) F(`${topf} ${k}`, 'Kennung darf nur Kleinbuchstaben, Ziffern und Unterstrich enthalten');
  }

  for (const [id, m] of Object.entries(welt.module)) {
    felder(m, 'modul', id);
    if (!['welt', 'abenteuer'].includes(m.typ)) F(id, 'modul.typ muss "welt" oder "abenteuer" sein');
    for (const b of m.braucht || []) if (!welt.module[b]) F(id, `braucht Modul "${b}", das nicht geladen ist`);
    for (const [v, t] of Object.entries(m.folgen || {})) {
      if (!((id + ':' + v) in welt.variablen)) F(id, `folgen.${v}: Variable ist nicht angelegt`);
      if (!t) F(id, `folgen.${v} braucht eine kurze Beschreibung`);
      if (welt.variablen[id + ':' + v] !== false) F(id, `folgen.${v}: Folgen sind Ja-Nein-Werte und beginnen mit false`);
    }
    if (m.typ === 'abenteuer') {
      if (!Array.isArray(m.stufen) || m.stufen.length !== 2 || !(m.stufen[0] >= 1) || m.stufen[1] < m.stufen[0]) F(id, 'modul.stufen fehlt, zum Beispiel [1, 3]: Stufe des Helden am Anfang und am Ende');
      else bilanz(id, m);
      if (!Object.values(welt.aufhaenger).some((h) => h._m === id)) F(id, 'Abenteuer ohne Aufhänger, niemand würde es finden');
      const alles = JSON.stringify([welt.szenen, welt.orte].map((t) => Object.values(t).filter((x) => x._m === id)));
      if (!alles.includes(`"beginne":"${id}"`)) F(id, `Effekt "beginne: ${id}" fehlt`);
      if (!alles.includes(`"beende":"${id}"`)) F(id, `Effekt "beende: ${id}" fehlt`);
      enden(id);
    }
    if (m.start) felder(m.start, 'start', id);
    text(m.start?.vorspann, id, `${id}, Vorspann`);
  }
  if (!welt.start) F('Welt', 'kein Modul legt einen Start fest (modul.start.ort)');
  else if (!welt.orte[welt.start.ort]) F('Welt', `Startort ${welt.start.ort} gibt es nicht`);
  else {
    if (!welt.orte[welt.start.ort].lager) F('Welt', 'der Startort muss ein Lagerplatz sein (lager: true)');
    if (welt.start.szene && !welt.szenen[welt.start.szene]) F('Welt', `Startszene ${welt.start.szene} gibt es nicht`);
    if (welt.start.szene) benutzt.add('szenen|' + welt.start.szene);
  }

  for (const o of Object.values(welt.orte)) {
    const wo = `${o._datei}, Ort ${o.id}`, m = o._m;
    felder(o, 'ort', wo);
    if (!o.name) F(wo, '"name" fehlt');
    if (!o.text) F(wo, '"text" fehlt');
    if (!['ort', 'raum'].includes(o.typ)) F(wo, 'typ muss "ort" (Auswahl) oder "raum" (freie Bewegung) sein');
    if (o.typ === 'ort' && !o.hin) W(wo, '"hin" fehlt, zum Beispiel "zum Marktplatz"');
    if (o.gefahr && !o.warnung) W(wo, 'gefährlicher Ort ohne eigene "warnung"');
    text(o.text, m, wo); text(o.kurz, m, wo); text(o.zusatz, m, wo); text(o.warnung, m, wo); text(o.rast, m, wo);
    const wege = liste(o.wege, wo, 'wege'), richtungen = new Set();
    if (!wege.length && !(o.optionen || []).length) F(wo, 'Sackgasse: kein Weg hinaus');
    if (wege.length && wege.every((w) => w.wenn || w.sichtbar)) W(wo, 'alle Wege haben Bedingungen, prüfe, ob man festsitzen kann');
    for (const w of wege) {
      felder(w, 'weg', wo);
      const z = ref('orte', w.nach, w._m ?? m, wo);
      if (w.richtung && !(w.richtung in RICHTUNGSNAMEN)) F(wo, `Richtung "${w.richtung}" gibt es nicht (erlaubt: ${Object.keys(RICHTUNGSNAMEN).join(' ')})`);
      if (o.typ === 'raum' && !w.richtung && !w.name) W(wo, `Weg nach ${w.nach} braucht "richtung" oder "name"`);
      if (w.richtung) { if (richtungen.has(w.richtung) && (!w.sichtbar || (w._m ?? m) !== m)) W(wo, `zwei Wege nach ${w.richtung}`); richtungen.add(w.richtung); }
      if (w.wenn && !w.sonst) F(wo, `gesperrter Weg nach ${w.nach} braucht "sonst" mit einer Erklärung`);
      bedingung(w.wenn, w._m, wo); bedingung(w.sichtbar, w._m, wo); text(w.text, w._m, wo); text(w.sonst, w._m, wo); effekte(w.tut, w._m, wo);
      if (z && w.richtung) {
        const gegen = { norden: 'sueden', sueden: 'norden', osten: 'westen', westen: 'osten', hoch: 'runter', runter: 'hoch', rein: 'raus', raus: 'rein' }[w.richtung];
        const r = (welt.orte[z].wege || []).find((x) => finde(welt, 'orte', x.nach, x._m) === o.id);
        if (r?.richtung && r.richtung !== gegen) W(wo, `nach ${w.nach} geht es ${w.richtung}, zurück aber ${r.richtung}`);
      }
    }
    const namen = [];
    // Der Spieler sieht nichts: Jedes Ding muss im Text des Ortes vorkommen.
    const erzaehlt = falte(JSON.stringify([o.text, o.kurz, o.zusatz, o.ereignisse]));
    for (const [k, d] of Object.entries(o.dinge || {})) {
      if (d.versteckt || !d.name) continue;
      const worte = [d.name, ...(d.synonyme || [])].flatMap((n) => falte(n).split(' ')).filter((x) => x.length > 2);
      if (!worte.some((x) => erzaehlt.includes(x.slice(0, Math.max(4, x.length - 2))))) W(`${wo}, Ding ${k}`, `"${d.name}" kommt im Text des Ortes nicht vor`);
    }
    for (const [k, d] of Object.entries(o.dinge || {})) {
      const w = `${wo}, Ding ${k}`, dm = d._m ?? m;
      felder(d, 'ding', w);
      if (!d.name) F(w, '"name" fehlt'); else namen.push({ n: d.name });
      if (!d.text && !(d.aktionen || []).some((a) => [].concat(a.verb).includes('untersuchen'))) W(w, 'ohne "text", beim Untersuchen passiert nichts');
      bedingung(d.wenn, dm, w); text(d.text, dm, w);
      for (const a of liste(d.aktionen, w, 'aktionen')) {
        felder(a, 'aktion', w);
        for (const v of [].concat(a.verb || 'benutzen')) if (!(v in VERBEN)) F(w, `Verb "${v}" gibt es nicht (erlaubt: ${Object.keys(VERBEN).join(' ')})`);
        if (a.mit) { const g = finde(welt, 'gegenstaende', a.mit, dm), f = finde(welt, 'faehigkeiten', a.mit, dm); if (!g && !f) F(w, `mit: ${a.mit} gibt es weder als Gegenstand noch als Fähigkeit`); benutzt.add('gegenstaende|' + g); }
        if (a.wenn && !a.sonst && !a.geheim) hinweise.push(`${w}: Aktion "${[].concat(a.verb || 'benutzen')[0]}" hat eine Bedingung, aber kein "sonst"`);
        bedingung(a.wenn, dm, w); text(a.text, dm, w); text(a.sonst, dm, w); effekte(a.tut, dm, w);
      }
    }
    for (const g of liste(o.gegenstaende, wo, 'gegenstaende')) {
      const eigenes = typeof g === 'string';
      if (!eigenes) { felder(g, 'posten', wo); bedingung(g.wenn, g._m, wo); }
      const id = ref('gegenstaende', eigenes ? g : g.gegenstand, eigenes ? m : g._m, wo);
      erhaeltlich.add(id);
      if (id) namen.push({ n: welt.gegenstaende[id].name || '' });
    }
    for (const f of Object.values(welt.figuren)) if (f.ort && finde(welt, 'orte', f.ort, f._m) === o.id && f.name) namen.push({ n: f.name });
    if (o.typ === 'ort') for (const w of wege) { const z = welt.orte[finde(welt, 'orte', w.nach, w._m ?? m)]; if (z?.name) namen.push({ n: w.name || z.name }); }
    verwechselbar(namen, wo);
    for (const g of liste(o.gegner, wo, 'gegner')) { felder(g, 'ortsgegner', wo); ref('gegner', g.gegner, g._m ?? m, wo); bedingung(g.wenn, g._m, wo); }
    for (const e of liste(o.ereignisse, wo, 'ereignisse')) { felder(e, 'ereignis', wo); bedingung(e.wenn, e._m, wo); text(e.text, e._m, wo); effekte(e.tut, e._m, wo); }
    optionen(o.optionen, m, wo, false);
    for (const b of liste(o.bereiche, wo, 'bereiche')) if (felder(b, 'bereich', wo), !Array.isArray(b.form) || b.form.length !== 4 || !b.ziel) F(wo, 'bereiche brauchen "form: [x, y, breite, hoehe]" in Prozent und "ziel"');
  }

  for (const g of Object.values(welt.gegenstaende)) {
    const wo = `${g._datei}, Gegenstand ${g.id}`;
    felder(g, 'gegenstand', wo);
    if (!g.name) F(wo, '"name" fehlt');
    if (g.platz && !(g.platz in PLAETZE)) F(wo, `platz "${g.platz}" gibt es nicht (erlaubt: ${Object.keys(PLAETZE).join(' ')})`);
    if (g.beute && !g.preis) F(wo, 'Beute braucht einen "preis"');
    if (g.bonus > 6) W(wo, `Bonus ${g.bonus} ist sehr hoch`);
    passivOk(g.passiv, wo, F);
    text(g.text, g._m, wo); text(g.wirkung, g._m, wo);
    if (g.benutzen) { felder(g.benutzen, 'benutzen', wo); bedingung(g.benutzen.wenn, g._m, wo); text(g.benutzen.text, g._m, wo); text(g.benutzen.sonst, g._m, wo); effekte(g.benutzen.tut, g._m, wo); }
    effekte(g.beim_nehmen, g._m, wo); bedingung(g.verkauf_wenn, g._m, wo);
  }
  for (const f of Object.values(welt.faehigkeiten)) {
    const wo = `${f._datei}, Fähigkeit ${f.id}`;
    felder(f, 'faehigkeit', wo);
    if (!f.name || !f.text) F(wo, '"name" und "text" sind Pflicht');
    if (f.kampf) {
      felder(f.kampf, 'kampfwirkung', wo);
      if (f.kampf.art && !(f.kampf.art in K.KAMPFARTEN)) F(wo, `kampf.art "${f.kampf.art}" gibt es nicht`);
      if (!f.kampf.schaden && !f.kampf.heilt && !f.kampf.betaeubt) F(wo, 'kampf braucht schaden, heilt oder betaeubt');
      text(f.kampf.text, f._m, wo);
    }
    if (f.ab_stufe) erhaeltlich.add(f.id);
    passivOk(f.passiv, wo, F); bedingung(f.wenn, f._m, wo); text(f.text, f._m, wo); text(f.ohne_wirkung, f._m, wo);
  }
  const stimme = (f, wo) => {
    const s = f.stimme;
    if (s === undefined) return hinweise.push(`${wo}: hat keine "stimme"`);
    if (!s || typeof s !== 'object') return F(wo, '"stimme" braucht Felder, etwa {geschlecht: weiblich, alter: alt}');
    felder(s, 'stimme', wo);
    if (s.wie) {
      const id = ref('figuren', s.wie, f._m, wo);
      if (id === f.id || id && (!welt.figuren[id].stimme || welt.figuren[id].stimme.wie)) F(wo, `stimme.wie: ${s.wie} braucht eine eigene Stimme ohne "wie"`);
      if (Object.keys(s).filter((k) => !k.startsWith('_')).length > 1) W(wo, 'neben stimme.wie zählt nichts anderes');
      return;
    }
    for (const k of ['geschlecht', 'alter']) if (!s[k]) F(wo, `stimme.${k} fehlt`);
    for (const [k, l] of Object.entries(STIMME)) if (s[k] !== undefined && !l.includes(s[k])) F(wo, `stimme.${k}: "${s[k]}" gibt es nicht, möglich: ${l.join(', ')}`);
    if (s.variante !== undefined && !(Number.isInteger(s.variante) && s.variante > 0)) F(wo, 'stimme.variante muss eine ganze Zahl ab 1 sein');
  };
  for (const f of Object.values(welt.figuren)) {
    const wo = `${f._datei}, Figur ${f.id}`;
    felder(f, 'figur', wo);
    if (!f.name) F(wo, '"name" fehlt');
    if (f.ort) ref('orte', f.ort, f._m, wo); else if (!f.stimme) F(wo, '"ort" fehlt. Ohne Ort geht es nur mit "stimme", dann spricht die Figur nur in Szenen');
    stimme(f, wo); bedingung(f.wenn, f._m, wo); text(f.hier, f._m, wo); text(f.sagt, f._m, wo);
    if (f.gespraech) ref('szenen', f.gespraech, f._m, wo); else if (f.ort && !f.sagt) W(wo, 'hat weder "gespraech" noch "sagt"');
    for (const x of f.waren || []) {
      const eigenes = typeof x === 'string', w = eigenes ? x : x.gegenstand;
      if (!eigenes) { felder(x, 'posten', wo); bedingung(x.wenn, x._m, wo); }
      const id = ref('gegenstaende', w, eigenes ? f._m : x._m, wo);
      erhaeltlich.add(id);
      if (id && !welt.gegenstaende[id].preis) F(wo, `Ware ${w} hat keinen "preis"`);
    }
  }
  for (const s of Object.values(welt.szenen)) {
    const wo = `${s._datei}, Szene ${s.id}`;
    felder(s, 'szene', wo);
    text(s.text, s._m, wo); effekte(s.tut, s._m, wo); optionen(s.optionen, s._m, wo, !s.nach && !s.raetsel);
    if (s.raetsel !== undefined) raetsel(s, wo);
    if (s.nach) ref('szenen', s.nach, s._m, wo);
  }
  for (const a of Object.values(welt.auftraege)) {
    const wo = `${a._datei}, Auftrag ${a.id}`;
    felder(a, 'auftrag', wo);
    if (!a.name || !a.text) F(wo, '"name" und "text" sind Pflicht');
    if (!a.tipp) W(wo, 'ohne "tipp", wer festhängt, bekommt keine Hilfe');
    text(a.text, a._m, wo); text(a.tipp, a._m, wo);
  }
  for (const h of Object.values(welt.aufhaenger)) {
    const wo = `${h._datei}, Aufhänger ${h.id}`;
    felder(h, 'haken', wo);
    if (h.art && !['betreten', 'geruecht'].includes(h.art)) F(wo, 'art muss "betreten" oder "geruecht" sein');
    if (!h.orte && !h.merkmale) F(wo, 'braucht "orte" oder "merkmale"');
    for (const o of h.orte || []) ref('orte', o, h._m, wo);
    for (const k of h.merkmale || []) if (!Object.values(welt.orte).some((o) => (o.merkmale || []).includes(k))) F(wo, `kein Ort hat das Merkmal "${k}"`);
    bedingung(h.wenn, h._m, wo); ref('szenen', h.szene, h._m, wo);
  }
  for (const art of ['herkuenfte', 'klassen']) {
    const l = Object.values(welt[art]);
    for (const h of l) {
      const wo = `${h._datei}, ${art} ${h.id}`;
      felder(h, 'herkunft', wo);
      if (!h.name || !h.text) F(wo, '"name" und "text" sind Pflicht');
      for (const w of Object.keys(h.werte || {})) if (!['kraft', 'geschick', 'geist', 'leben'].includes(w)) F(wo, `unbekannter Wert "${w}"`);
      for (const g of h.gegenstaende || []) erhaeltlich.add(ref('gegenstaende', g, h._m, wo));
      for (const f of h.faehigkeiten || []) erhaeltlich.add(ref('faehigkeiten', f, h._m, wo));
      if (h.start) { const o = ref('orte', h.start.ort, h._m, wo); if (o) { if (welt.start?.ort.split(':')[0] === h._m) offen.push(o); if (!welt.orte[o].lager) F(wo, 'der Startort muss ein Lagerplatz sein (lager: true)'); } if (h.start.szene) ref('szenen', h.start.szene, h._m, wo); }
      text(h.text, h._m, wo); effekte(h.tut, h._m, wo);
      if (String(h.text).split(/[.!?]+\s/).length > 2) W(wo, 'Text ist länger als zwei Sätze');
    }
    verwechselbar(l.map((h) => ({ n: h.name || '' })), art);
  }

  for (const [k, v] of Object.entries(welt.phrasen)) {
    if (!(k in P)) { F('phrasen', `"${k}" gibt es nicht (erlaubt: ${Object.keys(P).join(' ')})`); continue; }
    if (typeof v !== typeof P[k] || Array.isArray(v) !== Array.isArray(P[k])) F('phrasen', `"${k}" hat die falsche Form`);
    else if (typeof v === 'object' && !Array.isArray(v)) for (const x of Object.keys(v)) if (!(x in P[k])) F('phrasen', `${k}.${x} gibt es nicht`);
  }

  // Jede Kombination aus Herkunft und Klasse muss mit den Anfangsgegnern zurechtkommen.
  const helden = [];
  if (!fehler.length) for (const h of Object.keys(welt.herkuenfte).length ? Object.values(welt.herkuenfte) : [null]) for (const c of Object.keys(welt.klassen).length ? Object.values(welt.klassen) : [null]) {
    const s = new Spiel(welt, neuerZustand(welt, 1));
    s.beginne();
    for (const x of [h, c]) if (x && s.z.frage) s.tue({ typ: 'antwort', i: s.z.frage.optionen.findIndex((o) => o.aktion.id === x.id) });
    helden.push({ name: [h?.name, c?.name].filter(Boolean).join(' und ') || 'Held', s });
  }

  for (const g of Object.values(welt.gegner)) {
    const wo = `${g._datei}, Gegner ${g.id}`;
    felder(g, 'gegner', wo);
    for (const k of ['name', 'artikel', 'text', 'leben', 'staerke', 'stufe']) if (g[k] === undefined) F(wo, `"${k}" fehlt`);
    if (g.artikel && !['der', 'die', 'das', 'plural'].includes(g.artikel)) F(wo, 'artikel muss der, die, das oder plural sein');
    if (g.rang && !(g.rang in K.RICHTWERT)) F(wo, 'rang muss anfang, normal oder gross sein');
    for (const b of g.beute || []) erhaeltlich.add(ref('gegenstaende', b, g._m, wo));
    for (const b of g.besonders || []) felder(b, 'besonderes', wo);
    for (const b of g.besonders || []) if (!finde(welt, 'gegenstaende', b.mit, g._m) && !finde(welt, 'faehigkeiten', b.mit, g._m)) F(wo, `besonders.mit: ${b.mit} gibt es nicht`);
    text(g.text, g._m, wo); text(g.hinweis, g._m, wo); text(g.sieg, g._m, wo); text(g.flucht, g._m, wo);
    if (!(g.leben > 0) || g.staerke === undefined || !g.stufe) continue;
    // Fairness: jede Kampfart muss auf der empfohlenen Stufe eine gute Chance haben.
    const soll = K.RICHTWERT[g.rang || 'normal'], grenze = g.rang === 'gross' ? 7 : 5;
    const w = Object.keys(K.KAMPFARTEN).map((a) => ({ a, ...K.siegchance(K.vergleichsheld(g.stufe, a), g) }));
    for (const x of w) if (x.chance < soll) W(wo, `zu hart auf Stufe ${g.stufe} mit ${x.a}: ${Math.round(x.chance * 100)} % Siegchance, Richtwert ${soll * 100} %`);
    if (g.rang === 'anfang') for (const h of helden) { const c = K.siegchance(h.s.profil(g), g).chance; if (c < soll) W(wo, `zu hart für den Start mit ${h.name}: ${Math.round(c * 100)} %`); }
    const mittel = w.reduce((n, x) => n + x.runden, 0) / w.length;
    if (mittel > grenze) W(wo, `Kampf dauert im Schnitt ${mittel.toFixed(1)} Runden, zu zäh`);
    if (g.rang === 'gross' && w.every((x) => x.chance > 0.98)) W(wo, 'großer Gegner ohne jede Gefahr');
    hinweise.push(`${wo}: ${w.map((x) => `${x.a} ${Math.round(x.chance * 100)} %`).join(', ')}, ${mittel.toFixed(1)} Runden`);
  }

  // Erreichbarkeit
  const erreicht = new Set();
  if (welt.start && welt.orte[welt.start.ort]) offen.push(welt.start.ort);
  const suche = (x, m) => {
    if (!x || typeof x !== 'object') return;
    const mm = x._m ?? m;
    if (typeof x.gehe === 'string') { const o = finde(welt, 'orte', x.gehe, mm); if (o) offen.push(o); }
    for (const v of Object.values(x)) suche(v, mm);
  };
  suche(welt.szenen); suche(welt.orte); suche(welt.gegenstaende);
  while (offen.length) {
    const o = offen.pop();
    if (erreicht.has(o)) continue;
    erreicht.add(o);
    for (const w of welt.orte[o].wege || []) { const z = finde(welt, 'orte', w.nach, w._m); if (z) offen.push(z); }
  }
  // Ein Weltmodul, das ein Spiel nur zum Teil benutzt (etwa der Techniktest), ist kein Fehler.
  const ungenutzt = (m) => welt.module[m].typ === 'welt' && ![...erreicht].some((o) => welt.orte[o]._m === m);
  for (const [o, x] of Object.entries(welt.orte)) if (!erreicht.has(o) && !ungenutzt(x._m)) W(`Ort ${o}`, 'ist nie erreichbar');
  // Von jedem Ort muss ein Weg zurück in die Welt führen.
  const zurueck = new Map();
  for (const o of erreicht) for (const w of welt.orte[o].wege || []) { const z = finde(welt, 'orte', w.nach, w._m); if (z) zurueck.set(z, [...(zurueck.get(z) || []), o]); }
  const heim = new Set(), los = welt.start ? [welt.start.ort] : [];
  while (los.length) { const o = los.pop(); if (!heim.has(o)) { heim.add(o); los.push(...(zurueck.get(o) || [])); } }
  for (const o of erreicht) if (!heim.has(o)) W(`Ort ${o}`, 'von hier führt kein Weg zurück in die Welt, nur Szenen könnten hinausführen');
  // Wörtliche Rede ohne @ spricht die Figur, mit der man gerade redet. Gibt es keine oder mehrere, weiß es niemand.
  const redner = {};
  for (const f of Object.values(welt.figuren)) if (f.gespraech) {
    const gesehen = new Set(), weiter = [finde(welt, 'szenen', f.gespraech, f._m)];
    for (let id; (id = weiter.pop());) {
      const s = welt.szenen[id]; if (!s || gesehen.has(id)) continue;
      gesehen.add(id); (redner[id] ??= new Set()).add(f.stimme?.wie ? finde(welt, 'figuren', f.stimme.wie, f._m) : f.id);
      const zu = (r, m) => { if (r) weiter.push(finde(welt, 'szenen', r, m)); };
      zu(s.nach, s._m);
      for (const o of s.optionen || []) for (const r of [o.nach, o.probe?.gelungen, o.probe?.misslungen]) zu(r, o._m ?? s._m);
    }
  }
  const stumm = (x) => (typeof x === 'string' ? /„(?!@)/.test(x) : x && typeof x === 'object' && Object.entries(x).some(([k, v]) => !k.startsWith('_') && stumm(v)));
  for (const [art, l] of [['Szene', welt.szenen], ['Ort', welt.orte]]) for (const x of Object.values(l)) if (redner[x.id]?.size !== 1 && stumm(x)) hinweise.push(`${x._datei}, ${art} ${x.id}: wörtliche Rede ohne Sprecher, schreib „@figur …“`);
  for (const s of Object.keys(welt.szenen)) if (!benutzt.has('szenen|' + s)) W(`Szene ${s}`, 'wird nie benutzt');
  for (const g of Object.keys(welt.gegenstaende)) if (!erhaeltlich.has(g)) W(`Gegenstand ${g}`, 'ist nirgends zu bekommen');
  for (const g of Object.keys(welt.faehigkeiten)) if (!erhaeltlich.has(g)) W(`Fähigkeit ${g}`, 'ist nirgends zu lernen');
  for (const o of Object.values(welt.orte)) if (welt.module[o._m].typ === 'welt' && (o.merkmale || []).includes('taverne') && !Object.values(welt.figuren).some((f) => f.geruechte && f.ort && finde(welt, 'orte', f.ort, f._m) === o.id)) W(`Ort ${o.id}`, 'hat das Merkmal "taverne", aber keine Figur mit "geruechte: true"');
  // Für jede Stufe, die der Held erreichen kann, sollte es ein Abenteuer geben.
  const abenteuer = Object.values(welt.module).filter((m) => m.typ === 'abenteuer' && Array.isArray(m.stufen));
  if (abenteuer.length) for (let s = 1; s < Math.max(...abenteuer.map((m) => m.stufen[1])); s++) if (!abenteuer.some((m) => m.stufen[0] <= s && m.stufen[1] > s)) hinweise.push(`Stufe ${s}: kein Abenteuer führt von hier weiter`);
  for (const v of gelesen) if (!gesetzt.has(v)) W(`Variable ${v}`, 'wird abgefragt, aber nie gesetzt');
  return { fehler, warnungen: [...new Set(warnungen)], hinweise, redner };
}
function passivOk(p, wo, F) {
  for (const k of Object.keys(p || {})) if (!['schaden', 'werte', 'abwehr', 'ausweichen', 'erstschuss', 'schutz', 'leben'].includes(k)) F(wo, `passiv.${k} gibt es nicht`);
  for (const k of Object.keys(p?.schaden || {})) if (!(k in K.KAMPFARTEN)) F(wo, `passiv.schaden.${k} gibt es nicht`);
}
