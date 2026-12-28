// Der Kern: Welt + Zustand + Aktionen. Kennt weder Bildschirm noch Sprache.
// Eingang: eingabe(text) oder tue(aktion). Ausgang: Liste von Ausgabe-Elementen (siehe docs/ENGINE.md).
import { auswerten } from './ausdruck.js';
import { finde } from './lader.js';
import { P, beuge } from './phrasen.js';
import { falte, vergleiche, zahl, richtung, verb, VERBNAMEN, RICHTUNGSNAMEN } from './wortschatz.js';

export const STAND_VERSION = 1;
export const SEITE = 3;
const EP_JE_STUFE = 10;
const WERTE = { kraft: 'Kraft', geschick: 'Geschick', geist: 'Geist' };

export function neuerZustand(welt, saat = Date.now() % 2147483647) {
  return {
    version: STAND_VERSION, saat, ort: welt.start.ort, vorher: null, lager: welt.start.ort,
    held: { leben: 20, max: 20, kraft: 1, geschick: 1, geist: 1, stufe: 1, ep: 0, gold: 10 },
    vars: {}, inventar: {}, waffe: null, ruestung: null, kann: [], besuche: {}, boden: {}, besiegt: {}, getan: {}, gesehen: {}, gewarnt: {},
    auftraege: {}, chronik: [], haken: {}, abenteuer: {}, szene: null, kampf: null, frage: null, handel: null, seite: 0, unklar: 0, zuege: 0, letzte: [],
  };
}

export class Spiel {
  constructor(welt, zustand) {
    this.welt = welt;
    this.z = zustand || neuerZustand(welt);
    this.aus = [];
    this.repariere();
  }

  // Alte Spielstände müssen nach Änderungen an den Modulen weiterlaufen.
  repariere() {
    const z = this.z, w = this.welt;
    for (const [k, v] of Object.entries(neuerZustand(w, 1))) if (!(k in z)) z[k] = v;
    if (!w.orte[z.lager]) z.lager = w.start.ort;
    if (!w.orte[z.ort]) { z.ort = z.lager; z.szene = z.kampf = z.frage = z.handel = null; }
    if (z.szene && !w.szenen[z.szene]) z.szene = null;
    if (z.kampf && !w.gegner[z.kampf.gegner]) z.kampf = null;
    if (z.handel && !w.figuren[z.handel]) z.handel = null;
    for (const i of Object.keys(z.inventar)) if (!w.gegenstaende[i]) delete z.inventar[i];
    if (!w.gegenstaende[z.waffe]) z.waffe = null;
    if (!w.gegenstaende[z.ruestung]) z.ruestung = null;
    z.kann = z.kann.filter((f) => w.faehigkeiten[f]);
  }

  // ---------- Hilfen ----------
  zufall() {
    let t = (this.z.saat = (this.z.saat + 0x6d2b79f5) | 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  w6() { return 1 + Math.floor(this.zufall() * 6); }
  eines(liste) { return liste[Math.floor(this.zufall() * liste.length)]; }
  finde(art, ref, m) { return finde(this.welt, art, ref, m); }
  get ort() { return this.welt.orte[this.z.ort]; }

  variable(name, m) {
    if (name in WERTE) return this.z.held[name];
    if (['stufe', 'gold', 'leben'].includes(name)) return this.z.held[name];
    const v = this.finde('variablen', name, m);
    return v ? (v in this.z.vars ? this.z.vars[v] : this.welt.variablen[v]) : false;
  }
  funktion(name, args, m) {
    const z = this.z, a = args[0];
    switch (name) {
      case 'hat': return (z.inventar[this.finde('gegenstaende', a, m)] || 0) > 0;
      case 'gelernt': return z.kann.includes(this.finde('faehigkeiten', a, m));
      case 'besucht': return Boolean(z.besuche[this.finde('orte', a, m)]);
      case 'besiegt': return Boolean(z.besiegt[this.finde('gegner', a, m)]);
      case 'auftrag': return z.auftraege[this.finde('auftraege', a, m)] === 'offen';
      case 'erledigt': return z.auftraege[this.finde('auftraege', a, m)] === 'erledigt';
      case 'begonnen': return Boolean(z.abenteuer[a]);
      case 'fertig': return z.abenteuer[a] === 'fertig';
      default: throw new Error(`Unbekannte Funktion ${name}`);
    }
  }
  wahr(bedingung, m, sonst = true) {
    if (bedingung === undefined || bedingung === null) return sonst;
    if (typeof bedingung === 'boolean') return bedingung;
    return Boolean(auswerten(bedingung, { variable: (n) => this.variable(n, m), funktion: (n, a) => this.funktion(n, a, m) }));
  }

  // Text: Zeichenkette oder Liste aus Zeichenketten und { wenn, text, sonst }.
  text(t, m) {
    if (t === undefined || t === null) return '';
    if (Array.isArray(t)) return t.map((x) => this.text(x, t._m ?? m)).filter(Boolean).join('\n\n');
    if (typeof t === 'object') return this.wahr(t.wenn, t._m ?? m) ? this.text(t.text, t._m ?? m) : this.text(t.sonst, t._m ?? m);
    return String(t).replace(/\{(\w+)\}/g, (_, n) => this.variable(n, m));
  }
  sag(t, m, art = 'text') {
    for (const a of this.text(t, m).split(/\n\s*\n/)) {
      const s = a.replace(/\s+/g, ' ').trim();
      if (s) this.aus.push({ art, text: s });
    }
  }

  // ---------- Einstieg ----------
  beginne() {
    this.aus = [];
    if (this.welt.start.szene) this.szene(this.welt.start.szene);
    else this.betritt(this.z.ort);
    return this.schluss();
  }
  // Nach dem Laden eines Spielstands.
  setzeFort() {
    this.aus = [];
    this.sag('Willkommen zurück.');
    if (this.z.chronik.length) this.sag('Zuletzt: ' + this.z.chronik.at(-1));
    if (this.z.kampf || this.z.szene) for (const t of this.z.letzte) this.aus.push({ art: 'text', text: t });
    else this.beschreibe(true);
    return this.schluss(false);
  }

  eingabe(texte) {
    this.aus = [];
    let beste = null;
    for (const t of [].concat(texte)) {
      const d = this.deute(t);
      if (d && (!beste || d.punkte > beste.punkte)) beste = d;
      if (beste && beste.punkte >= 0.95) break;
    }
    if (beste) return this.tue(beste.aktion);
    const n = this.z.unklar++;
    this.sag(this.eines(P.unklar));
    if (n % 3 === 1) this.sag(P.hilfeKurz);
    return this.schluss(false);
  }

  tue(aktion) {
    this.aus = [];
    const z = this.z, merken = aktion.typ !== 'meta';
    z.unklar = 0;
    if (merken) { z.zuege++; z.seite = 0; }
    if (z.frage && aktion.typ !== 'antwort' && merken) z.frage = null;
    switch (aktion.typ) {
      case 'antwort': this.antworte(aktion); break;
      case 'meta': this.meta(aktion.name); break;
      case 'option': this.waehle(aktion); break;
      case 'gehen': this.gehe(aktion.weg, aktion.sicher); break;
      case 'reden': this.rede(aktion.figur); break;
      case 'ding': this.behandle(aktion.ding, aktion.verb, aktion.mit); break;
      case 'nehmen': this.nimm(aktion.gegenstand); break;
      case 'gegenstand': this.gebrauche(aktion.gegenstand, aktion.verb); break;
      case 'faehigkeit': this.wirke(aktion.faehigkeit); break;
      case 'rasten': this.raste(); break;
      case 'kampf': this.kampfzug(aktion); break;
      case 'kaufen': this.kaufe(aktion.gegenstand); break;
      case 'verkaufen': this.verkaufe(); break;
      case 'handelsende': z.handel = null; this.sag('Ihr verabschiedet euch.'); break;
      case 'hinweis': this.sag(aktion.text); break;
      default: throw new Error(`Unbekannte Aktion ${aktion.typ}`);
    }
    return this.schluss(merken);
  }

  // Nach jedem Zug: Stufenaufstieg, Möglichkeiten anhängen, für "nochmal" merken.
  schluss(merken = true) {
    const z = this.z;
    if (!z.kampf && !z.szene && !z.frage && !z.handel && z.held.ep >= z.held.stufe * EP_JE_STUFE) {
      z.held.ep -= z.held.stufe * EP_JE_STUFE;
      z.held.stufe++;
      z.held.max += 5;
      z.held.leben = z.held.max;
      this.sag(`Du spürst, wie du gewachsen bist. Du bist jetzt Stufe ${z.held.stufe}.`);
      z.frage = { text: 'Was soll stärker werden?', optionen: [
        { text: 'Kraft, für härtere Schläge', worte: ['kraft', 'stärke'], aktion: { typ: 'stufe', wert: 'kraft' } },
        { text: 'Geschick, zum Ausweichen und Klettern', worte: ['geschick', 'schnell'], aktion: { typ: 'stufe', wert: 'geschick' } },
        { text: 'Geist, für Klänge und Klugheit', worte: ['geist', 'klugheit', 'magie'], aktion: { typ: 'stufe', wert: 'geist' } }] };
    }
    if (merken) z.letzte = this.aus.filter((a) => a.art === 'text' || a.art === 'ort').map((a) => a.text);
    this.angebot();
    const aus = this.aus;
    this.aus = [];
    return aus;
  }

  // ---------- Möglichkeiten ----------
  sichtbar(liste, praefix) {
    return (liste || []).filter((o) => this.wahr(o.wenn, o._m) && !(o.einmal && this.z.getan[praefix + '|' + o.text]));
  }
  wege() { return (this.ort.wege || []).map((w, i) => ({ w, i })).filter(({ w }) => this.wahr(w.sichtbar, w._m)); }
  wegname(w) {
    if (w.name) return this.text(w.name, w._m);
    const z = this.welt.orte[this.finde('orte', w.nach, w._m)];
    return z.hin || z.name;
  }
  figuren() { return Object.values(this.welt.figuren).filter((f) => this.finde('orte', f.ort, f._m) === this.z.ort && this.wahr(f.wenn, f._m)); }
  dinge() { return Object.entries(this.ort.dinge || {}).filter(([, d]) => this.wahr(d.wenn, d._m)).map(([k, d]) => ({ k, d })); }
  boden() { return this.z.boden[this.z.ort] || (this.ort.gegenstaende || []).map((g) => this.finde('gegenstaende', g, this.ort._m)).filter(Boolean); }

  // Alles, was gerade als nummerierte Auswahl gilt.
  optionen() {
    const z = this.z;
    if (z.frage) return z.frage.optionen.map((o, i) => ({ label: o.text, namen: [o.text, ...(o.worte || [])], aktion: { typ: 'antwort', i } }));
    if (z.kampf) return this.kampfoptionen();
    if (z.szene) {
      const s = this.welt.szenen[z.szene];
      return this.sichtbar(s.optionen, z.szene).map((o) => this.alsOption(o, z.szene));
    }
    if (z.handel) return this.handelsoptionen();
    if (this.ort.typ !== 'ort') return [];
    const l = this.sichtbar(this.ort.optionen, z.ort).map((o) => this.alsOption(o, z.ort));
    for (const f of this.figuren()) l.push({ label: `mit ${f.mit || f.name} reden`, namen: [f.name, ...(f.synonyme || []), `rede mit ${f.name}`], aktion: { typ: 'reden', figur: f.id } });
    if (this.ort.lager && z.held.leben < z.held.max) l.push({ label: 'rasten', namen: ['rasten', 'ausruhen', 'schlafen', 'lager'], aktion: { typ: 'rasten' } });
    for (const { w, i } of this.wege()) l.push(this.alsWeg(w, i));
    return l;
  }
  alsOption(o, quelle) { return { label: this.text(o.text, o._m), namen: [this.text(o.text, o._m), ...(o.worte || [])], aktion: { typ: 'option', quelle, text: o.text } }; }
  alsWeg(w, i) {
    const ziel = this.welt.orte[this.finde('orte', w.nach, w._m)];
    return { label: this.wegname(w), namen: [this.wegname(w), ziel.name, ...(w.synonyme || []), ...(ziel.synonyme || [])], richtung: w.richtung, aktion: { typ: 'gehen', weg: i } };
  }

  angebot() {
    const z = this.z;
    if (z.frage) this.aus.push({ art: 'frage', text: z.frage.text });
    const alle = this.optionen();
    if (alle.length) {
      if (z.seite * SEITE >= alle.length) z.seite = 0;
      const ab = z.seite * SEITE, teil = alle.slice(ab, ab + SEITE);
      const rest = alle.length > ab + SEITE;
      // Genau eine Option mehr als eine Seite: gleich mitnennen statt "mehr".
      this.aus.push({ art: 'optionen', ab, liste: teil.map((o, i) => ({ nr: ab + i + 1, text: o.label })), mehr: rest, alle: alle.map((o, i) => ({ nr: i + 1, text: o.label, aktion: o.aktion })) });
    } else if (this.ort.typ !== 'ort') {
      const wege = this.wege().map(({ w }) => (w.richtung ? RICHTUNGSNAMEN[w.richtung] : this.wegname(w)));
      this.aus.push({ art: 'ausgaenge', liste: wege, text: wege.length === 1 ? `Ausgang: ${wege[0]}.` : `Ausgänge: ${wege.slice(0, -1).join(', ')} und ${wege.at(-1)}.` });
    }
  }

  // Für grafische Oberflächen: alles, was man gerade antippen kann.
  ansicht() {
    const z = this.z, o = this.ort;
    const frei = !z.frage && !z.kampf && !z.szene && !z.handel;
    const tippen = [];
    if (frei) {
      if (o.typ !== 'ort') {
        for (const { w, i } of this.wege()) tippen.push({ gruppe: 'weg', ziel: w.nach, label: w.richtung ? RICHTUNGSNAMEN[w.richtung] : this.wegname(w), aktion: { typ: 'gehen', weg: i } });
        for (const f of this.figuren()) tippen.push({ gruppe: 'figur', ziel: f.id, label: `mit ${f.mit || f.name} reden`, aktion: { typ: 'reden', figur: f.id } });
        if (o.lager && z.held.leben < z.held.max) tippen.push({ gruppe: 'sonst', label: 'rasten', aktion: { typ: 'rasten' } });
      }
      for (const g of this.boden()) tippen.push({ gruppe: 'boden', ziel: g, label: `${this.welt.gegenstaende[g].name} nehmen`, aktion: { typ: 'nehmen', gegenstand: g } });
      for (const { k, d } of this.dinge()) {
        if (d.versteckt) continue;
        if (!z.gesehen[z.ort + '|' + k]) tippen.push({ gruppe: 'ding', ziel: k, label: `${d.name} untersuchen`, aktion: { typ: 'ding', ding: k, verb: 'untersuchen' } });
        else for (const a of this.dingaktionen(k)) tippen.push({ gruppe: 'ding', ziel: k, ...a });
      }
    }
    return { ort: { id: z.ort, name: o.name, typ: o.typ, bild: o.bild || null, bereiche: o.bereiche || [], modul: o._m }, optionen: this.optionen().map((x, i) => ({ nr: i + 1, label: x.label, aktion: x.aktion })), tippen, held: { ...z.held }, kampf: z.kampf ? { name: this.welt.gegner[z.kampf.gegner].name, leben: z.kampf.leben, max: this.welt.gegner[z.kampf.gegner].leben, bild: this.welt.gegner[z.kampf.gegner].bild || null } : null };
  }
  dingaktionen(k) {
    const d = this.ort.dinge[k], z = this.z, l = [];
    for (const [n, a] of (d.aktionen || []).entries()) {
      if (a.geheim || (a.einmal && z.getan[`${z.ort}|${k}|${n}`])) continue;
      if (!this.wahr(a.wenn, a._m) && !a.sonst) continue;
      const v = [].concat(a.verb || 'benutzen')[0];
      if (a.mit) {
        const mit = this.werkzeug(a);
        if (mit) l.push({ label: `${mit.name}: ${d.name}`, aktion: { typ: 'ding', ding: k, verb: 'benutzen', mit: mit.id } });
      } else if (v !== 'untersuchen') l.push({ label: `${d.name} ${VERBNAMEN[v] || v}`, aktion: { typ: 'ding', ding: k, verb: v } });
    }
    const gesehen = new Set();
    return l.filter((x) => !gesehen.has(x.label) && gesehen.add(x.label));
  }
  // Das unter "mit" verlangte Ding, falls der Held es hat oder kann.
  werkzeug(a) {
    const g = this.finde('gegenstaende', a.mit, a._m);
    if (g && this.z.inventar[g]) return this.welt.gegenstaende[g];
    const f = this.finde('faehigkeiten', a.mit, a._m);
    return f && this.z.kann.includes(f) ? this.welt.faehigkeiten[f] : null;
  }

  // ---------- Bewegung ----------
  gehe(i, sicher) {
    const w = this.ort.wege[i], z = this.z;
    if (!this.wahr(w.wenn, w._m)) { this.sag(w.sonst || P.keinWeg, w._m); return; }
    const ziel = this.finde('orte', w.nach, w._m), o = this.welt.orte[ziel];
    if (o.gefahr > z.held.stufe && !z.gewarnt[ziel] && !sicher) {
      this.sag(o.warnung || 'Du spürst, dass es dort gefährlich ist, vielleicht zu gefährlich für dich.', o._m);
      z.frage = { text: 'Willst du trotzdem weiter?', optionen: [
        { text: 'ja, weiter', worte: ['ja', 'klar', 'sicher', 'trotzdem'], aktion: { typ: 'gehen', weg: i, sicher: true } },
        { text: 'nein, lieber umkehren', worte: ['nein', 'zurück', 'nicht'], aktion: { typ: 'hinweis', text: 'Du bleibst, wo du bist.' } }] };
      return;
    }
    if (sicher) z.gewarnt[ziel] = 1;
    this.sag(w.text, w._m);
    this.effekte(w.tut);
    if (!z.szene && !z.kampf) this.betritt(ziel);
  }
  betritt(ziel, leise = false) {
    const z = this.z;
    if (z.ort !== ziel) z.vorher = z.ort;
    z.ort = ziel;
    z.szene = null;
    const o = this.ort, neu = !z.besuche[ziel];
    z.besuche[ziel] = (z.besuche[ziel] || 0) + 1;
    if (o.lager) z.lager = ziel;
    this.aus.push({ art: 'ort', text: o.name, id: ziel, bild: o.bild || null });
    this.beschreibe(neu);
    if (leise) return;
    this.geschehen();
  }
  beschreibe(voll) {
    const o = this.ort;
    this.sag(voll || !o.kurz ? o.text : o.kurz, o._m);
    for (const x of o.zusatz || []) this.sag(x, o._m);
    const b = this.boden();
    if (b.length) this.sag(`Hier liegt: ${b.map((g) => this.welt.gegenstaende[g].name).join(' und ')}.`);
    if (o.typ !== 'ort') for (const f of this.figuren()) this.sag(f.hier || `${f.name} ist hier.`, f._m);
  }
  // Ereignisse, lauernde Gegner und Aufhänger, in dieser Reihenfolge.
  geschehen() {
    const z = this.z, o = this.ort, hier = z.ort;
    const beschaeftigt = () => z.szene || z.kampf || z.ort !== hier;
    for (const [i, e] of (o.ereignisse || []).entries()) {
      const s = `${hier}|ereignis|${e.name || i}`;
      if (beschaeftigt()) return;
      if ((e.einmal !== false && z.getan[s]) || !this.wahr(e.wenn, e._m)) continue;
      z.getan[s] = 1;
      this.sag(e.text, e._m);
      this.effekte(e.tut);
    }
    if (beschaeftigt()) return;
    for (const [i, g] of (o.gegner || []).entries()) {
      const s = `${hier}#${i}`;
      if (z.besiegt[s] || !this.wahr(g.wenn, g._m)) continue;
      this.kaempfe(this.finde('gegner', g.gegner, g._m), { platz: s });
      return;
    }
    this.pruefeHaken('betreten');
  }
  // Aufhänger werden mit jedem Besuch wahrscheinlicher, damit keiner für immer verborgen bleibt.
  pruefeHaken(art) {
    const z = this.z, o = this.ort;
    for (const h of Object.values(this.welt.aufhaenger)) {
      if ((h.art || 'betreten') !== art || z.haken[h.id] === 'fertig' || z.abenteuer[h._m]) continue;
      const passt = (h.orte || []).some((r) => this.finde('orte', r, h._m) === z.ort) || (h.merkmale || []).some((k) => (o.merkmale || []).includes(k));
      if (!passt || !this.wahr(h.wenn, h._m)) continue;
      const n = (z.haken[h.id] = (z.haken[h.id] || 0) + 1);
      if (art === 'betreten' && this.zufall() * 100 > (h.chance ?? 100) * n) continue;
      if (!h.wiederholen) z.haken[h.id] = 'fertig';
      this.szene(this.finde('szenen', h.szene, h._m));
      return true;
    }
    return false;
  }

  // ---------- Szenen und Effekte ----------
  szene(id) {
    const z = this.z, s = this.welt.szenen[id];
    z.szene = id;
    this.sag(s.text, s._m);
    this.effekte(s.tut);
    if (z.szene !== id || z.kampf || z.handel) return;
    this.szenenende(s, id);
  }
  szenenende(s, id) {
    const z = this.z;
    if (this.sichtbar(s.optionen, id).length) return;
    z.szene = null;
    if (s.nach) this.szene(this.finde('szenen', s.nach, s._m));
  }
  waehle({ quelle, text }) {
    const z = this.z, inSzene = z.szene === quelle;
    const halter = inSzene ? this.welt.szenen[quelle] : this.ort;
    const o = (halter.optionen || []).find((x) => x.text === text);
    if (!o) return;
    z.getan[quelle + '|' + text] = 1;
    this.sag(o.antwort, o._m);
    let nach = o.nach;
    if (o.probe) {
      const p = o.probe, wurf = this.w6() + this.w6(), summe = wurf + z.held[p.wert], gut = summe >= p.schwer;
      this.aus.push({ art: 'text', text: `Probe auf ${WERTE[p.wert]}: Du würfelst ${wurf}, macht zusammen ${summe}. ${gut ? 'Geschafft!' : `Du hättest ${p.schwer} gebraucht.`}` });
      nach = gut ? p.gelungen : p.misslungen;
    }
    const vorOrt = z.ort;
    if (inSzene && !o.bleib) z.szene = null;
    this.effekte(o.tut);
    if (z.kampf || z.handel || z.ort !== vorOrt || (z.szene && z.szene !== quelle)) return;
    if (nach) this.szene(this.finde('szenen', nach, o._m));
    else if (inSzene && o.bleib) this.szenenende(halter, quelle);
  }
  rede(id) {
    const f = this.welt.figuren[id];
    if (f.geruechte && this.pruefeHaken('geruecht')) return;
    if (f.gespraech) this.szene(this.finde('szenen', f.gespraech, f._m));
    else this.sag(f.sagt || `${f.name} hat gerade nichts zu sagen.`, f._m);
  }

  effekte(liste) {
    for (const e of liste || []) {
      const m = e._m, z = this.z, h = z.held;
      if ('wenn' in e) { this.effekte(this.wahr(e.wenn, m) ? e.dann : e.sonst); continue; }
      const [name, wert] = Object.entries(e)[0];
      switch (name) {
        case 'text': this.sag(wert, m); break;
        case 'setze': for (const [k, v] of Object.entries(wert)) z.vars[this.finde('variablen', k, m)] = v; break;
        case 'plus': for (const [k, v] of Object.entries(wert)) z.vars[this.finde('variablen', k, m)] = this.variable(k, m) + v; break;
        case 'gib': for (const g of [].concat(wert)) this.erhalte(this.finde('gegenstaende', g, m)); break;
        case 'nimm': for (const g of [].concat(wert)) this.verliere(this.finde('gegenstaende', g, m)); break;
        case 'gold': h.gold = Math.max(0, h.gold + wert); this.sag(wert > 0 ? `Du bekommst ${wert} Goldstücke.` : `Du gibst ${-wert} Goldstücke aus.`); break;
        case 'ep': h.ep += wert; break;
        case 'heile': h.leben = wert === 'voll' ? h.max : Math.min(h.max, h.leben + wert); break;
        case 'schade': h.leben = Math.max(1, h.leben - wert); this.sag(`Das kostet dich Kraft. Du hast noch ${h.leben} Leben.`); break;
        case 'staerke': h[wert]++; this.sag(`${WERTE[wert]} steigt auf ${h[wert]}.`); break;
        case 'lerne': {
          const f = this.finde('faehigkeiten', wert, m);
          if (!z.kann.includes(f)) { z.kann.push(f); this.sag(`Neue Fähigkeit: ${this.welt.faehigkeiten[f].name}.`); this.sag(this.welt.faehigkeiten[f].text, this.welt.faehigkeiten[f]._m); }
          break;
        }
        case 'auftrag': { const a = this.finde('auftraege', wert, m); if (!z.auftraege[a]) { z.auftraege[a] = 'offen'; this.sag(`Neuer Auftrag: ${this.welt.auftraege[a].name}.`); } break; }
        case 'erledigt': { const a = this.finde('auftraege', wert, m); if (z.auftraege[a] !== 'erledigt') { z.auftraege[a] = 'erledigt'; this.sag(`Auftrag erledigt: ${this.welt.auftraege[a].name}.`); } break; }
        case 'chronik': z.chronik.push(this.text(wert, m).replace(/\s+/g, ' ').trim()); break;
        case 'beginne': z.abenteuer[wert] ??= 'laeuft'; break;
        case 'beende': z.abenteuer[wert] = 'fertig'; break;
        case 'gehe': this.betritt(this.finde('orte', wert, m)); break;
        case 'szene': this.szene(this.finde('szenen', wert, m)); break;
        case 'handel': z.szene = null; z.handel = this.finde('figuren', wert, m); this.sag(`Du hast ${h.gold} Goldstücke.`); break;
        case 'kampf': {
          z.szene = null;
          const k = typeof wert === 'string' ? { gegner: wert } : wert;
          this.kaempfe(this.finde('gegner', k.gegner, m), { sieg: k.sieg && this.finde('szenen', k.sieg, m), flucht: k.flucht && this.finde('szenen', k.flucht, m) });
          break;
        }
        default: throw new Error(`Unbekannter Effekt ${name}`);
      }
    }
  }

  // ---------- Gegenstände und Dinge ----------
  erhalte(id) {
    const g = this.welt.gegenstaende[id], z = this.z;
    z.inventar[id] = (z.inventar[id] || 0) + 1;
    this.sag(`Eingesteckt: ${g.name}.`);
    for (const typ of ['waffe', 'ruestung']) {
      if (g.typ === typ && (g.bonus || 0) > (this.welt.gegenstaende[z[typ]]?.bonus || 0)) { z[typ] = id; this.sag(typ === 'waffe' ? 'Das ist besser als deine alte Waffe, du nimmst es gleich zur Hand.' : 'Das schützt besser als vorher, du legst es gleich an.'); }
    }
  }
  verliere(id) {
    const z = this.z;
    if (z.inventar[id] > 1) z.inventar[id]--; else delete z.inventar[id];
    for (const t of ['waffe', 'ruestung']) if (z[t] === id && !z.inventar[id]) z[t] = null;
  }
  nimm(id) {
    const b = this.boden();
    if (!b.includes(id)) return this.sag('Das liegt hier nicht.');
    this.z.boden[this.z.ort] = b.filter((x, i) => i !== b.indexOf(id));
    this.erhalte(id);
    const g = this.welt.gegenstaende[id];
    this.effekte(g.beim_nehmen);
  }
  behandle(k, v = 'untersuchen', mit = null) {
    const z = this.z, d = this.ort.dinge?.[k];
    if (!d) return this.sag('Das ist nicht mehr hier.');
    const alle = (d.aktionen || []).map((a, n) => ({ a, s: `${z.ort}|${k}|${n}` })).filter(({ a, s }) => !(a.einmal && z.getan[s]));
    const passt = ({ a }) => {
      if (mit) return a.mit && this.werkzeug(a)?.id === mit;
      const verben = [].concat(a.verb || 'benutzen');
      return verben.includes(v) && (!a.mit || this.werkzeug(a));
    };
    let wahl = alle.filter(passt);
    if (v === 'untersuchen' && !mit) {
      const erstmals = !z.gesehen[z.ort + '|' + k];
      z.gesehen[z.ort + '|' + k] = 1;
      this.sag(d.text || (wahl.length ? '' : P.nichtsBesonderes), d._m);
      const t = wahl.find(({ a }) => this.wahr(a.wenn, a._m));
      if (t) this.fuehreAus(t);
      else if (erstmals && z.ort) {
        const m = z.kampf || z.szene ? [] : this.dingaktionen(k).filter((x) => !x.aktion.mit).map((x) => x.label);
        if (m.length) this.sag(`Du könntest: ${m.slice(0, 3).join(', oder ')}.`);
      }
      return;
    }
    // Ungenaue Verben: Hat das Ding nur eine sinnvolle Handlung, ist sie gemeint.
    if (!wahl.length && !mit && ['benutzen', 'oeffnen', 'druecken', 'ziehen', 'drehen', 'schlagen', 'nehmen', 'klettern', 'gehen', 'lesen', 'geben'].includes(v)) {
      const rest = alle.filter(({ a }) => !a.geheim && !a.mit && ![].concat(a.verb).includes('untersuchen'));
      const arten = new Set(rest.map(({ a }) => [].concat(a.verb)[0]));
      if (arten.size === 1) wahl = rest;
    }
    const gut = wahl.find(({ a }) => this.wahr(a.wenn, a._m));
    if (gut) return this.fuehreAus(gut);
    const zu = wahl.find(({ a }) => a.sonst);
    if (zu) return this.sag(zu.a.sonst, zu.a._m);
    const verlangt = !mit && alle.find(({ a }) => a.mit && a.sonst && [].concat(a.verb || 'benutzen').includes(v));
    if (verlangt) return this.sag(verlangt.a.sonst, verlangt.a._m);
    this.sag(v === 'nehmen' ? P.nichtMitnehmen : this.eines(P.nichts));
  }
  fuehreAus({ a, s }) { this.z.getan[s] = 1; this.sag(a.text, a._m); this.effekte(a.tut); }
  // Gegenstand oder Fähigkeit ohne genanntes Ziel: Passt hier etwas dazu?
  passendesDing(id) {
    for (const { k, d } of this.dinge()) for (const [n, a] of (d.aktionen || []).entries()) {
      if (a.mit && this.werkzeug(a)?.id === id && this.wahr(a.wenn, a._m) && !(a.einmal && this.z.getan[`${this.z.ort}|${k}|${n}`])) return k;
    }
    return null;
  }
  gebrauche(id, v = 'benutzen') {
    const g = this.welt.gegenstaende[id], z = this.z;
    if (!z.inventar[id]) return this.sag(`Du hast das nicht: ${g.name}.`);
    if (v === 'untersuchen' || (v === 'lesen' && !g.benutzen)) return this.sag(g.text || P.nichtsBesonderes, g._m);
    if (g.heilt) {
      if (z.held.leben >= z.held.max) return this.sag('Du bist unverletzt. Heb es dir lieber auf.');
      z.held.leben = Math.min(z.held.max, z.held.leben + g.heilt);
      this.verliere(id);
      return this.sag(`${this.text(g.wirkung, g._m) || 'Das tut gut.'} Du hast jetzt ${z.held.leben} Leben.`);
    }
    if (g.typ === 'waffe' || g.typ === 'ruestung') { z[g.typ] = id; return this.sag(g.typ === 'waffe' ? `Deine Waffe ist jetzt: ${g.name}.` : `Du trägst jetzt: ${g.name}.`); }
    const ziel = this.passendesDing(id);
    if (ziel) return this.behandle(ziel, 'benutzen', id);
    if (g.benutzen) {
      if (!this.wahr(g.benutzen.wenn, g._m)) return this.sag(g.benutzen.sonst || this.eines(P.nichts), g._m);
      this.sag(g.benutzen.text, g._m);
      return this.effekte(g.benutzen.tut);
    }
    this.sag(this.eines(P.nichts));
  }
  wirke(id) {
    const f = this.welt.faehigkeiten[id], ziel = this.passendesDing(id);
    if (ziel) return this.behandle(ziel, 'benutzen', id);
    this.sag(f.ohne_wirkung || this.eines(P.nichts), f._m);
  }
  raste() {
    if (!this.ort.lager) return this.sag('Hier ist kein guter Platz zum Rasten.');
    this.z.held.leben = this.z.held.max;
    this.z.lager = this.z.ort;
    this.sag(this.ort.rast || P.ausgeruht, this.ort._m);
  }

  // ---------- Kampf ----------
  angriff() { return this.z.held.kraft + (this.welt.gegenstaende[this.z.waffe]?.bonus || 0); }
  schutz() { return this.welt.gegenstaende[this.z.ruestung]?.bonus || 0; }
  kaempfe(id, mehr = {}) {
    const g = this.welt.gegner[id], z = this.z;
    z.kampf = { gegner: id, leben: g.leben, runde: 0, benutzt: [], ...mehr };
    this.aus.push({ art: 'kampf', text: g.name, bild: g.bild || null });
    this.sag(g.text, g._m);
    const runden = g.leben / Math.max(1, 3.5 + this.angriff() - (g.schutz || 0));
    const einbusse = runden * Math.max(0.5, 3.5 + g.staerke - this.schutz()) * (1 - this.ausweichen());
    if (einbusse > z.held.leben * 0.9) this.sag(beuge('Vorsicht: {Der} ist dir im Moment überlegen. Du kannst jederzeit fliehen.', g));
    this.sag(g.hinweis, g._m);
  }
  ausweichen() { return Math.min(0.5, 0.08 * this.z.held.geschick); }
  kampfoptionen() {
    const z = this.z, k = z.kampf, g = this.welt.gegner[k.gegner];
    const l = [{ label: 'angreifen', namen: ['angreifen', 'zuschlagen', 'schlag zu', 'kämpfen', 'angriff'], aktion: { typ: 'kampf', zug: 'angriff' } }];
    const faehig = z.kann.map((f) => this.welt.faehigkeiten[f]).filter((f) => f.kampf && !k.benutzt.includes(f.id));
    faehig.sort((a, b) => Boolean(this.schwaeche(g, b.id)) - Boolean(this.schwaeche(g, a.id)));
    const f = faehig.map((x) => ({ label: x.name, namen: [x.name, ...(x.synonyme || [])], aktion: { typ: 'kampf', zug: 'faehigkeit', id: x.id } }));
    const s = Object.keys(z.inventar).filter((i) => this.schwaeche(g, i) && !k.benutzt.includes(i)).map((i) => ({ label: `${this.welt.gegenstaende[i].name} einsetzen`, namen: [this.welt.gegenstaende[i].name], aktion: { typ: 'kampf', zug: 'gegenstand', id: i } }));
    const h = z.held.leben <= z.held.max * 0.6 ? Object.keys(z.inventar).filter((i) => this.welt.gegenstaende[i].heilt).slice(0, 1).map((i) => ({ label: `${this.welt.gegenstaende[i].name} nehmen`, namen: [this.welt.gegenstaende[i].name, 'heilen', 'trinken'], aktion: { typ: 'kampf', zug: 'heilen', id: i } })) : [];
    const flucht = { label: 'fliehen', namen: ['fliehen', 'flucht', 'weglaufen', 'rückzug', 'abhauen'], aktion: { typ: 'kampf', zug: 'flucht' } };
    const mitte = [...s, ...h, ...f];
    return [l[0], ...mitte.slice(0, 1), flucht, ...mitte.slice(1)];
  }
  schwaeche(g, id) {
    return (g.schwaeche || []).find((s) => this.finde('gegenstaende', s.mit, g._m) === id || this.finde('faehigkeiten', s.mit, g._m) === id);
  }
  kampfzug({ zug, id }) {
    const z = this.z, k = z.kampf, g = this.welt.gegner[k.gegner];
    if (zug === 'flucht') {
      z.kampf = null;
      this.sag(g.flucht || this.eines(P.flucht), g._m);
      if (k.flucht) this.szene(k.flucht);
      else if (k.platz) this.betritt(z.vorher && z.vorher !== z.ort ? z.vorher : z.lager, true);
      return;
    }
    k.runde++;
    let schaden = 0;
    if (zug === 'heilen') {
      this.gebrauche(id);
    } else {
      const wurf = this.w6(), s = id && this.schwaeche(g, id);
      if (zug === 'angriff') {
        schaden = Math.max(1, wurf + this.angriff() - (g.schutz || 0));
        this.sag(wurf >= 5 ? this.eines(P.heldStark) : this.eines(g.treffer || P.heldTrifft), g._m);
      } else {
        k.benutzt.push(id);
        const f = this.welt.faehigkeiten[id];
        if (f?.kampf?.heilt) { z.held.leben = Math.min(z.held.max, z.held.leben + f.kampf.heilt + z.held.geist); }
        if (f?.kampf?.schaden) schaden = f.kampf.schaden + z.held.geist + Math.ceil(wurf / 2);
        if (s) schaden = Math.max(schaden * 2, s.schaden || 0);
        this.sag(s?.text || f?.kampf?.text || 'Es wirkt.', s?.text ? g._m : f?._m);
      }
    }
    k.leben -= schaden;
    if (k.leben <= 0) return this.gewonnen(g, k);
    const betaeubt = id && this.schwaeche(g, id)?.betaeubt;
    if (!betaeubt) {
      const trifft = this.zufall() >= this.ausweichen(), weh = Math.max(1, Math.ceil(this.w6() * 0.8) + g.staerke - this.schutz());
      if (trifft) {
        z.held.leben -= weh;
        this.sag(beuge(this.eines(g.angriff || P.feindTrifft), g), g._m);
      } else this.sag(beuge(this.eines(P.feindDaneben), g));
    }
    if (z.held.leben <= 0) {
      z.kampf = null;
      z.held.leben = z.held.max;
      this.sag(P.ohnmacht);
      this.betritt(z.lager, true);
      return;
    }
    if (g.runden?.[k.runde - 1]) this.sag(g.runden[k.runde - 1], g._m);
    const teil = k.leben / g.leben;
    this.sag(beuge(`{Der} ${teil > 0.66 ? 'steht noch sicher' : teil > 0.33 ? 'ist angeschlagen' : 'kann sich kaum noch halten'}. Du hast ${z.held.leben} Leben.`, g));
  }
  gewonnen(g, k) {
    const z = this.z;
    z.kampf = null;
    z.besiegt[g.id] = 1;
    if (k.platz) z.besiegt[k.platz] = 1;
    this.sag(g.sieg || beuge(this.eines(P.gewinn), g), g._m);
    z.held.ep += g.ep || 0;
    if (g.gold) this.effekte([{ gold: g.gold }]);
    for (const b of g.beute || []) this.erhalte(this.finde('gegenstaende', b, g._m));
    this.sag(`Du hast ${z.held.leben} von ${z.held.max} Leben.`);
    if (k.sieg) this.szene(k.sieg);
    else if (k.platz) this.geschehen();
  }

  // ---------- Handel ----------
  beute() { return Object.entries(this.z.inventar).filter(([i]) => this.welt.gegenstaende[i].beute); }
  handelsoptionen() {
    const f = this.welt.figuren[this.z.handel], l = [];
    for (const w of f.waren || []) {
      const id = this.finde('gegenstaende', w, f._m), g = this.welt.gegenstaende[id];
      if (this.z.inventar[id] && !g.heilt) continue;
      l.push({ label: `${g.name}, ${g.preis} Gold`, namen: [g.name, ...(g.synonyme || [])], aktion: { typ: 'kaufen', gegenstand: id } });
    }
    const summe = this.beute().reduce((a, [i, n]) => a + n * this.welt.gegenstaende[i].preis, 0);
    if (summe) l.unshift({ label: `Beute verkaufen für ${summe} Gold`, namen: ['beute verkaufen', 'verkaufen'], aktion: { typ: 'verkaufen' } });
    const fertig = { label: 'fertig', namen: ['fertig', 'nichts', 'tschüss', 'gehen', 'raus', 'danke'], aktion: { typ: 'handelsende' } };
    return [...l.slice(0, SEITE - 1), fertig, ...l.slice(SEITE - 1)];
  }
  kaufe(id) {
    const g = this.welt.gegenstaende[id], h = this.z.held;
    if (h.gold < g.preis) return this.sag(`Das kostet ${g.preis} Goldstücke, du hast nur ${h.gold}.`);
    h.gold -= g.preis;
    this.erhalte(id);
    this.sag(g.text, g._m);
    this.sag(`Du hast noch ${h.gold} Goldstücke.`);
  }
  verkaufe() {
    let summe = 0;
    for (const [i, n] of this.beute()) { summe += n * this.welt.gegenstaende[i].preis; delete this.z.inventar[i]; }
    this.z.held.gold += summe;
    this.sag(`Du bekommst ${summe} Goldstücke und hast jetzt ${this.z.held.gold}.`);
  }

  // ---------- Fragen der Engine ----------
  antworte({ i }) {
    const a = this.z.frage?.optionen[i]?.aktion;
    this.z.frage = null;
    if (!a) return;
    if (a.typ === 'stufe') {
      this.z.held[a.wert]++;
      this.sag(`${WERTE[a.wert]} ist jetzt ${this.z.held[a.wert]}.`);
      return;
    }
    if (a.typ === 'gehen') return this.gehe(a.weg, a.sicher);
    if (a.typ === 'hinweis') return this.sag(a.text);
    // Rückfrage "Meinst du A oder B?"
    const davor = this.aus;
    const danach = this.tue(a);
    this.aus = [...davor, ...danach.filter((x) => !['optionen', 'ausgaenge', 'frage'].includes(x.art))];
  }

  // ---------- Auskünfte ----------
  meta(name) {
    const z = this.z, h = z.held;
    switch (name) {
      case 'nochmal': for (const t of z.letzte) this.aus.push({ art: 'text', text: t }); break;
      case 'optionen': if (!this.optionen().length || this.ort.typ !== 'ort') this.moeglichkeiten(); break;
      case 'mehr': z.seite++; break;
      case 'wo':
        if (z.kampf) this.sag(beuge(`Du kämpfst: {der} steht vor dir.`, this.welt.gegner[z.kampf.gegner]));
        else { this.sag(`Du bist hier: ${this.ort.name}.`); if (!z.szene) this.beschreibe(true); }
        break;
      case 'inventar': {
        const l = Object.entries(z.inventar).map(([i, n]) => (n > 1 ? `${n} mal ${this.welt.gegenstaende[i].name}` : this.welt.gegenstaende[i].name));
        this.sag(l.length ? `Du trägst bei dir: ${l.join(', ')}.` : 'Dein Rucksack ist leer.');
        this.sag(`Dazu ${h.gold} Goldstücke.`);
        break;
      }
      case 'werte':
        this.sag(`Du bist Stufe ${h.stufe} und hast ${h.leben} von ${h.max} Leben. Kraft ${h.kraft}, Geschick ${h.geschick}, Geist ${h.geist}.`);
        if (z.waffe) this.sag(`Waffe: ${this.welt.gegenstaende[z.waffe].name}.`);
        if (z.ruestung) this.sag(`Rüstung: ${this.welt.gegenstaende[z.ruestung].name}.`);
        if (z.kann.length) this.sag(`Fähigkeiten: ${z.kann.map((f) => this.welt.faehigkeiten[f].name).join(', ')}.`);
        break;
      case 'auftrag': {
        const l = this.offene();
        if (!l.length) this.sag('Du hast gerade keinen Auftrag. Hör dich um, irgendwo gibt es immer etwas zu tun.');
        for (const a of l) this.sag(`${a.name}: ${this.text(a.text, a._m)}`);
        break;
      }
      case 'tipp': {
        const l = this.offene().map((a) => this.text(a.tipp, a._m)).filter(Boolean);
        this.sag(l[0] || 'Sieh dich um und sprich mit den Leuten. In den Wirtshäusern erfährt man am meisten.');
        break;
      }
      case 'rueckblick': this.sag(z.chronik.length ? 'Was bisher geschah.\n\n' + z.chronik.slice(-6).join('\n\n') : 'Deine Geschichte fängt gerade erst an.'); break;
      case 'anleitung': this.sag(P.anleitung); break;
      default: this.sag(P.hilfeKurz);
    }
  }
  offene() { return Object.entries(this.z.auftraege).filter(([, s]) => s === 'offen').map(([a]) => this.welt.auftraege[a]).filter(Boolean).reverse(); }
  moeglichkeiten() {
    const t = this.ansicht().tippen.filter((x) => x.gruppe !== 'weg').map((x) => x.label);
    if (t.length) this.sag(`Du kannst zum Beispiel: ${t.slice(0, 5).join(', ')}.`);
    else if (this.ort.typ !== 'ort') this.sag('Hier fällt dir nichts weiter auf.');
  }

  // ---------- Verstehen ----------
  deute(roh) {
    const f = falte(roh);
    if (!f) return null;
    const z = this.z, treffer = (aktion, punkte) => ({ aktion, punkte });
    const genau = META.find(([m]) => m.test(f));
    const opt = this.optionen();
    const nr = zahl(f);
    if (nr && opt[nr - 1]) return treffer(opt[nr - 1].aktion, 1);
    const frei = !z.frage && !z.kampf && !z.szene && !z.handel;
    const v = verb(f);
    const oPunkte = vergleiche(f, opt);
    if (oPunkte[0]?.punkte > 0.93) return treffer(oPunkte[0].k.aktion, 0.98);
    if (genau) return treffer({ typ: 'meta', name: genau[1] }, 0.97);
    if (/^(weiter|ja|okay|ok|genau|mach das)$/.test(f) && opt.length === 1) return treffer(opt[0].aktion, 0.9);
    if (z.kampf) {
      if (v.verb === 'angreifen' || v.verb === 'schlagen') return treffer(opt[0].aktion, 0.9);
      if (v.verb === 'fliehen') return treffer({ typ: 'kampf', zug: 'flucht' }, 0.9);
    }
    if (frei) {
      const d = this.deuteFrei(f, v, oPunkte);
      if (d) return d;
    }
    const wahl = this.eindeutig(oPunkte, z.frage ? 0.4 : 0.45);
    if (wahl) return wahl;
    const lose = LOSE.find(([m]) => m.test(f));
    if (lose) return treffer({ typ: 'meta', name: lose[1] }, 0.6);
    if (!frei) return null;
    if (v.verb === 'rasten') return treffer({ typ: 'rasten' }, 0.7);
    if (v.verb === 'untersuchen' && !v.rest) return treffer({ typ: 'meta', name: 'wo' }, 0.6);
    return null;
  }
  // Knapp beieinander: nachfragen statt raten.
  eindeutig(p, schwelle) {
    if (!p.length || p[0].punkte < schwelle) return null;
    if (p[1] && p[0].punkte < 0.9 && p[0].punkte - p[1].punkte < 0.06 && JSON.stringify(p[0].k.aktion) !== JSON.stringify(p[1].k.aktion)) {
      if (this.z.frage || this.z.szene || this.z.kampf || this.z.handel) return null;
      return { aktion: { typ: 'meta', name: 'rueckfrage' }, punkte: p[0].punkte - 0.1, rueckfrage: [p[0].k, p[1].k], get _() { return null; } };
    }
    return { aktion: p[0].k.aktion, punkte: Math.min(0.94, p[0].punkte) };
  }
  deuteFrei(f, v, oPunkte) {
    const z = this.z, k = [];
    const r = richtung(f);
    if (r) {
      const w = this.wege().find(({ w }) => w.richtung === r);
      if (w && f.split(' ').length <= 6) return { aktion: { typ: 'gehen', weg: w.i }, punkte: 0.95 };
    }
    if (/\b(zurueck|umkehren)\b/.test(f) && z.vorher) {
      const w = this.wege().find(({ w }) => this.finde('orte', w.nach, w._m) === z.vorher);
      if (w) return { aktion: { typ: 'gehen', weg: w.i }, punkte: 0.9 };
    }
    if (r && this.ort.typ !== 'ort' && (v.verb === 'gehen' || f.split(' ').length <= 3) ) return { aktion: { typ: 'hinweis', text: P.keinWeg }, punkte: 0.5 };
    for (const { w, i } of this.wege()) k.push({ ...this.alsWeg(w, i), art: 'weg' });
    for (const g of this.figuren()) k.push({ namen: [g.name, ...(g.synonyme || [])], art: 'figur', aktion: { typ: 'reden', figur: g.id } });
    for (const { k: ding, d } of this.dinge()) k.push({ namen: [d.name, ...(d.synonyme || [])], art: 'ding', ding, label: d.name });
    for (const g of new Set(this.boden())) k.push({ namen: [this.welt.gegenstaende[g].name, ...(this.welt.gegenstaende[g].synonyme || [])], art: 'boden', g, label: this.welt.gegenstaende[g].name });
    for (const g of Object.keys(z.inventar)) k.push({ namen: [this.welt.gegenstaende[g].name, ...(this.welt.gegenstaende[g].synonyme || [])], art: 'inventar', g, label: this.welt.gegenstaende[g].name });
    for (const g of z.kann) k.push({ namen: [this.welt.faehigkeiten[g].name, ...(this.welt.faehigkeiten[g].synonyme || [])], art: 'faehigkeit', g, label: this.welt.faehigkeiten[g].name });
    const neigung = {
      gehen: { weg: 0.2, ding: -0.05 }, untersuchen: { ding: 0.12, boden: 0.1, inventar: 0.08, weg: -0.3, faehigkeit: -0.2 }, nehmen: { boden: 0.2, ding: 0.1, inventar: -0.2, weg: -0.3 },
      reden: { figur: 0.3 }, trinken: { inventar: 0.2 }, essen: { inventar: 0.2 }, singen: { faehigkeit: 0.3 }, anlegen: { inventar: 0.3 },
      oeffnen: { ding: 0.15 }, lesen: { ding: 0.1, inventar: 0.08 }, druecken: { ding: 0.15 }, ziehen: { ding: 0.15 }, drehen: { ding: 0.15 }, schlagen: { ding: 0.15 }, benutzen: { faehigkeit: 0.05, inventar: 0.05 },
    }[v.verb] || {};
    const p = vergleiche(v.rest || f, k).map((x) => ({ k: x.k, roh: x.punkte, punkte: x.punkte + (x.punkte > 0.4 ? neigung[x.k.art] || 0 : 0) })).sort((a, b) => b.punkte - a.punkte);
    const bester = p[0];
    if (!bester || bester.roh < 0.5) return null;
    if (oPunkte[0] && oPunkte[0].punkte > bester.punkte + 0.02 && v.verb !== 'untersuchen') return null;
    // Zwei Dinge genannt: Gegenstand oder Fähigkeit auf ein Ding anwenden.
    const ding = p.find((x) => x.k.art === 'ding' && x.roh >= 0.45), werkzeug = p.find((x) => ['inventar', 'faehigkeit'].includes(x.k.art) && x.roh >= 0.45);
    if (ding && werkzeug && !['untersuchen', 'nehmen'].includes(v.verb)) return { aktion: { typ: 'ding', ding: ding.k.ding, verb: 'benutzen', mit: werkzeug.k.g }, punkte: 0.92 };
    const zweiter = p[1];
    if (zweiter && zweiter.roh >= 0.5 && bester.punkte - zweiter.punkte < 0.04 && bester.k.label && zweiter.k.label && bester.k.label !== zweiter.k.label && bester.k.art === zweiter.k.art) {
      const o = [bester.k, zweiter.k].map((x) => ({ text: x.label, worte: x.namen, aktion: this.zuAktion(x, v.verb) }));
      return { aktion: { typ: 'meta', name: 'frage', frage: { text: 'Was meinst du?', optionen: o } }, punkte: 0.6 };
    }
    return { aktion: this.zuAktion(bester.k, v.verb), punkte: Math.min(0.96, 0.4 + bester.roh * 0.55) };
  }
  zuAktion(k, v) {
    switch (k.art) {
      case 'ding': return { typ: 'ding', ding: k.ding, verb: v || 'untersuchen' };
      case 'boden': return v === 'untersuchen' ? { typ: 'hinweis', text: this.text(this.welt.gegenstaende[k.g].text, this.welt.gegenstaende[k.g]._m) || P.nichtsBesonderes } : { typ: 'nehmen', gegenstand: k.g };
      case 'inventar': return { typ: 'gegenstand', gegenstand: k.g, verb: v || 'untersuchen' };
      case 'faehigkeit': return { typ: 'faehigkeit', faehigkeit: k.g };
      default: return k.aktion;
    }
  }
}

const META = [
  [/^(bitte )?(noch ?mal|noch einmal|wiederhol\w*|wie bitte|was hast du gesagt|wie war das)( bitte)?$/, 'nochmal'],
  [/^(nochmal |noch einmal |wiederhole )?(die )?(optionen|auswahl|moeglichkeiten)( bitte)?$/, 'optionen'],
  [/^(was kann ich( hier)?( alles)?( tun| machen)?|was geht hier|was jetzt|was gibt es hier)$/, 'optionen'],
  [/^(wo bin ich( gerade)?|umsehen|umschauen|(schau|sieh|sehe|schaue|gucke?)( ich)? (dich |mich )?um|ich (sehe|schaue) mich um|umgebung)$/, 'wo'],
  [/^(inventar|rucksack|tasche|gepaeck|was habe ich( dabei)?|ausruestung)$/, 'inventar'],
  [/^(charakter|werte|meine werte|status|leben|lebenspunkte|wie geht es mir)$/, 'werte'],
  [/^(auftrag|auftraege|tagebuch|aufgabe|aufgaben|quest|quests|ziel|was muss ich( tun| machen)?|was ist mein auftrag)$/, 'auftrag'],
  [/^(tipp|hinweis|gib mir einen (tipp|hinweis)|ich komme nicht weiter|ich haenge fest)$/, 'tipp'],
  [/^(was bisher geschah|was ist bisher (geschehen|passiert)|zusammenfassung|rueckblick)$/, 'rueckblick'],
  [/^(mehr|weitere|mehr optionen|und weiter|was noch|noch mehr)$/, 'mehr'],
  [/^(hilfe|befehle|welche befehle gibt es|anleitung|wie funktioniert das( spiel)?)$/, 'anleitung'],
];
const LOSE = [
  [/\b(nochmal|wiederhol\w*|noch einmal)\b/, 'nochmal'], [/\bwo bin ich\b|\bumsehen\b|\bumschauen\b/, 'wo'], [/\bwas kann ich\b|\boptionen\b|\bmoeglichkeiten\b/, 'optionen'],
  [/\binventar\b|\brucksack\b/, 'inventar'], [/\bcharakter\b|\bwerte\b|\blebenspunkte\b/, 'werte'], [/\bauftra?e?g\w*\b|\btagebuch\b|\baufgabe\b/, 'auftrag'],
  [/\btipp\b|\bhinweis\b|\bnicht weiter\b/, 'tipp'], [/\bbisher\b|\bzusammenfass\w*\b/, 'rueckblick'], [/\bmehr\b|\bweitere\b/, 'mehr'], [/\bhilfe\b|\banleitung\b/, 'anleitung'],
];
