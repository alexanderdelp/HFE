// Der Kern: Welt + Zustand + Aktionen. Kennt weder Bildschirm noch Sprache.
// Eingang: eingabe(text) oder tue(aktion). Ausgang: Liste von Ausgabe-Elementen (siehe docs/ENGINE.md).
import { auswerten } from './ausdruck.js';
import { finde } from './lader.js';
import { P, beuge } from './phrasen.js';
import * as K from './kampf.js';
import { pruefeAntwort } from './raetsel.js';
import { falte, woerter, vergleiche, zahl, richtung, verb, VERBNAMEN, RICHTUNGSNAMEN } from './wortschatz.js';

export const STAND_VERSION = 1;
const goldstuecke = (n) => (n === 1 ? 'ein Goldstück' : `${n} Goldstücke`);
export const SPRECHER = /„@([\w:]+)\s*/g;
const VERBESSERUNGEN = 3; // so viele stehen beim Stufenaufstieg zur Wahl
// So viele Züge ruht ein abgelehnter Aufhänger, bevor er wieder auftaucht.
const HAKEN_PAUSE = 12;
// So viele Züge liegen mindestens zwischen zwei verschiedenen Angeboten.
const ANGEBOT_ABSTAND = 6;
const EP_JE_STUFE = 10;
const WERTE = { kraft: 'Kraft', geschick: 'Geschick', geist: 'Geist' };
const WERTHILFE = { kraft: 'für den Nahkampf', geschick: 'für Fernkampf und Ausweichen', geist: 'für Magie und Heilung' };
export const PLAETZE = { nahkampf: 'Nahkampf', fernkampf: 'Fernkampf', fokus: 'Magie', ruestung: 'Rüstung', schmuck: 'Schmuck' };

export function neuerZustand(welt, saat = Date.now() % 2147483647) {
  return {
    version: STAND_VERSION, saat, ort: welt.start.ort, vorher: null, lager: welt.start.ort,
    held: { leben: K.START.leben, max: K.START.leben, kraft: 1, geschick: 1, geist: 1, stufe: 1, ep: 0, gold: 10, herkunft: null, klasse: null },
    vars: {}, inventar: {}, ausruestung: {}, kann: [], besuche: {}, besiegt: {}, belohnt: {}, hinweise: {}, getan: {}, gesehen: {}, gewarnt: {},
    auftraege: {}, chronik: [], haken: {}, hakenZeit: {}, abenteuer: {}, aktuell: null, weltlager: null, szene: null, kampf: null, frage: null, handel: null, unklar: 0, zuege: 0, letzte: [],
  };
}

export class Spiel {
  constructor(welt, zustand) {
    this.welt = welt;
    this.z = zustand || neuerZustand(welt);
    this.aus = [];
    // Das Weltmodul darf Sätze der Engine durch eigene ersetzen.
    this.P = { ...P };
    for (const [k, v] of Object.entries(welt.phrasen)) this.P[k] = Array.isArray(v) || typeof v === 'string' ? v : { ...P[k], ...v };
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
    for (const [p, i] of Object.entries(z.ausruestung)) if (!w.gegenstaende[i]) delete z.ausruestung[p];
    z.kann = z.kann.filter((f) => w.faehigkeiten[f]);
    z.chronik = z.chronik.map((c) => (typeof c === 'string' ? { t: c, m: null } : c));
    if (z.aktuell && !w.module[z.aktuell]) z.aktuell = null;
    // Früher wurde gemerkt, was noch am Boden liegt, heute, was schon aufgehoben ist.
    for (const [ort, rest] of Object.entries(z.boden || {})) for (const g of w.orte[ort]?.gegenstaende || []) {
      const id = finde(w, 'gegenstaende', g.gegenstand || g, w.orte[ort]._m);
      if (id && !rest.includes(id)) z.getan[`${ort}|boden|${id}`] = 1;
    }
    delete z.boden;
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
    if (name in WERTE) return this.wert(name);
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
      case 'laeuft': return z.abenteuer[a] === 'laeuft';
      case 'fertig': return z.abenteuer[a] === 'fertig';
      case 'herkunft': return z.held.herkunft === this.finde('herkuenfte', a, m);
      // Folge aus einem anderen Abenteuer. Sie gilt erst, wenn das Abenteuer beendet ist.
      case 'folge': return z.abenteuer[a.split(':')[0]] === 'fertig' && Boolean(z.vars[a]);
      case 'klasse': return z.held.klasse === this.finde('klassen', a, m);
      default: throw new Error(`Unbekannte Funktion ${name}`);
    }
  }
  wahr(bedingung, m, sonst = true) {
    if (bedingung === undefined || bedingung === null) return sonst;
    if (typeof bedingung === 'boolean') return bedingung;
    return Boolean(auswerten(bedingung, { variable: (n) => this.variable(n, m), funktion: (n, a) => this.funktion(n, a, m) }));
  }

  // Grundwert plus alles, was Ausrüstung und passive Fähigkeiten beitragen.
  wert(name) { return this.z.held[name] + this.passive().reduce((n, x) => n + (x.werte?.[name] || 0), 0); }
  passive() {
    const g = Object.values(this.z.ausruestung).map((i) => this.welt.gegenstaende[i]), f = this.z.kann.map((i) => this.welt.faehigkeiten[i]);
    return [...g, ...f].map((x) => x?.passiv).filter(Boolean);
  }

  // Text: Zeichenkette oder Liste aus Zeichenketten und { wenn, text, sonst }.
  text(t, m) {
    if (t === undefined || t === null) return '';
    if (Array.isArray(t)) return t.map((x) => this.text(x, t._m ?? m)).filter(Boolean).join('\n\n');
    if (typeof t === 'object') return this.wahr(t.wenn, t._m ?? m) ? this.text(t.text, t._m ?? m) : this.text(t.sonst, t._m ?? m);
    // „@wirt Guten Abend“ sagt nur, wer spricht. Zu hören ist das nicht.
    return String(t).replace(SPRECHER, '„').replace(/\{(\w+)\}/g, (_, n) => this.variable(n, m));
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
    if (this.welt.start.vorspann) this.sag(this.welt.start.vorspann, this.welt.start.ort.split(':')[0]);
    this.erschaffe();
    return this.schluss();
  }
  // Heldenerschaffung: erst Herkunft, dann Klasse, dann los. Ohne Einträge im Weltmodul entfällt die Frage.
  erschaffe() {
    const z = this.z;
    for (const [art, feld, frage] of [['herkuenfte', 'herkunft', 'Woher kommst du?'], ['klassen', 'klasse', 'Was hast du gelernt?']]) {
      const l = Object.values(this.welt[art]).filter((x) => this.wahr(x.wenn, x._m));
      if (z.held[feld] || !l.length) continue;
      z.frage = { text: frage, fest: true, optionen: l.map((x) => ({ text: x.name, hilfe: this.text(x.text, x._m), worte: x.synonyme || [], aktion: { typ: 'erschaffen', art, feld, id: x.id } })) };
      return;
    }
    z.held.leben = z.held.max;
    const s = z.startszene !== undefined ? z.startszene : this.welt.start.szene;
    if (s) this.szene(s);
    else this.betritt(z.ort);
  }
  praege({ art, feld, id }) {
    const x = this.welt[art][id], z = this.z, h = z.held;
    h[feld] = id;
    // Eine Herkunft darf einen eigenen Startort haben. Beginnt das Spiel in einem anderen Modul, gilt dessen Start.
    if (x.start && this.welt.start.ort.split(':')[0] === x._m) {
      z.ort = z.lager = this.finde('orte', x.start.ort, x._m);
      z.startszene = x.start.szene ? this.finde('szenen', x.start.szene, x._m) : null;
    }
    for (const [w, n] of Object.entries(x.werte || {})) if (w === 'leben') h.max += n; else h[w] += n;
    if (x.gold) h.gold += x.gold;
    for (const g of x.gegenstaende || []) this.erhalte(this.finde('gegenstaende', g, x._m), true);
    for (const f of x.faehigkeiten || []) this.lerne(this.finde('faehigkeiten', f, x._m));
    if (x.gegenstaende?.length) this.sag(`Du hast bei dir: ${x.gegenstaende.map((g) => this.welt.gegenstaende[this.finde('gegenstaende', g, x._m)].name).join(', ')}.`);
    this.effekte(x.tut);
    this.erschaffe();
  }
  // Nach dem Laden eines Spielstands.
  setzeFort() {
    this.aus = [];
    this.sag('Willkommen zurück.');
    const c = this.z.chronik, zuletzt = c.filter((x) => x.m === this.z.aktuell).at(-1) || c.at(-1);
    if (zuletzt) this.sag('Zuletzt: ' + zuletzt.t);
    if (this.raetsel) this.stelleFrage();
    else if (this.z.kampf || this.z.szene || this.z.handel || this.z.frage?.fest) for (const t of this.z.letzte) this.aus.push({ art: 'text', text: t });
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
    this.sag(this.eines(this.P.unklar));
    if (n % 3 === 1) this.sag(this.P.hilfeKurz);
    return this.schluss(false);
  }

  tue(aktion) {
    this.aus = [];
    const z = this.z, merken = aktion.typ !== 'meta';
    z.unklar = 0;
    this.anlass = null;
    if (merken) z.zuege++;
    if (z.frage && aktion.typ !== 'antwort' && merken) { if (z.frage.fest) return this.schluss(false); z.frage = null; }
    this.fuehre(aktion);
    return this.schluss(merken && aktion.typ !== 'rueckfrage');
  }
  fuehre(aktion) {
    const z = this.z;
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
      case 'raetsel': this.rate(aktion); break;
      case 'rueckfrage': z.frage = { text: 'Was meinst du?', optionen: aktion.optionen }; break;
      case 'erschaffen': this.praege(aktion); break;
      case 'stufe':
        if (aktion.wert) { z.held[aktion.wert]++; this.sag(`${WERTE[aktion.wert]} ist jetzt ${this.wert(aktion.wert)}.`); } else this.lerne(aktion.faehigkeit);
        break;
      default: throw new Error(`Unbekannte Aktion ${aktion.typ}`);
    }
  }

  // Nach jedem Zug: Stufenaufstieg, Möglichkeiten anhängen, für "nochmal" merken.
  schluss(merken = true) {
    const z = this.z;
    if (!z.kampf && !z.szene && !z.frage && !z.handel && z.held.ep >= z.held.stufe * EP_JE_STUFE) {
      this.steigeAuf();
    }
    if (merken) z.letzte = this.aus.filter((a) => a.art === 'text' || a.art === 'ort').map((a) => a.text);
    this.angebot();
    const aus = this.aus;
    this.aus = [];
    return aus;
  }

  // Drei Verbesserungen zur Wahl: Werte und, wenn es welche gibt, passende Fähigkeiten.
  steigeAuf() {
    const z = this.z, h = z.held;
    h.ep -= h.stufe * EP_JE_STUFE;
    h.stufe++;
    h.max += K.START.lebenJeStufe;
    h.leben = h.max;
    this.sag(`Du spürst, wie du gewachsen bist. Du bist jetzt Stufe ${h.stufe}, und deine Lebenskraft ist wieder voll.`);
    // Fähigkeiten aus Abenteuern gibt es erst, wenn der Held das Abenteuer kennt.
    const lernbar = Object.values(this.welt.faehigkeiten).filter((f) => f.ab_stufe && f.ab_stufe <= h.stufe && !z.kann.includes(f.id) && (this.welt.module[f._m].typ === 'welt' || z.abenteuer[f._m]) && this.wahr(f.wenn, f._m));
    // Fähigkeiten zur stärksten Kampfart zuerst, sonst zufällig.
    const stark = Object.keys(K.KAMPFARTEN).sort((a, b) => h[K.KAMPFARTEN[b]] - h[K.KAMPFARTEN[a]])[0];
    const rang = new Map(lernbar.map((f) => [f, this.zufall() + (f.kampf?.art === stark || f.passiv?.schaden?.[stark] ? 0.6 : 0)]));
    const faehig = lernbar.sort((a, b) => rang.get(b) - rang.get(a)).slice(0, 2);
    const werte = Object.keys(WERTE).sort((a, b) => h[b] - h[a]).slice(0, VERBESSERUNGEN - faehig.length);
    z.frage = { text: 'Was willst du verbessern?', fest: true, optionen: [
      ...werte.map((w) => ({ text: `${WERTE[w]}, ${WERTHILFE[w]}`, worte: [WERTE[w]], aktion: { typ: 'stufe', wert: w } })),
      ...faehig.map((f) => ({ text: `${f.name}, ${this.text(f.kurz || f.text, f._m).replace(/[.!]$/, '')}`, worte: [f.name, ...(f.synonyme || [])], aktion: { typ: 'stufe', faehigkeit: f.id } }))] };
  }

  // ---------- Möglichkeiten ----------
  sichtbar(liste) {
    return (liste || []).filter((o) => this.wahr(o.wenn, o._m) && !(o.einmal && this.z.getan[o._k]))
      .sort((a, b) => Boolean(a.zuletzt) - Boolean(b.zuletzt));
  }
  wege() { return (this.ort.wege || []).map((w, i) => ({ w, i })).filter(({ w }) => this.wahr(w.sichtbar, w._m)); }
  wegname(w) {
    if (w.name) return this.text(w.name, w._m);
    const z = this.welt.orte[this.finde('orte', w.nach, w._m)];
    return z.hin || z.name;
  }
  figuren() { return Object.values(this.welt.figuren).filter((f) => f.ort && this.finde('orte', f.ort, f._m) === this.z.ort && this.wahr(f.wenn, f._m)); }
  dinge() { return Object.entries(this.ort.dinge || {}).filter(([, d]) => this.wahr(d.wenn, d._m)).map(([k, d]) => ({ k, d })); }
  boden() { return this.posten(this.ort.gegenstaende, this.ort._m).filter((g) => !this.z.getan[`${this.z.ort}|boden|${g}`]); }
  // Liste von Gegenständen, jeder als Name oder als { gegenstand, wenn }.
  posten(liste, m) {
    const l = (liste || []).filter((g) => typeof g === 'string' || this.wahr(g.wenn, g._m)).map((g) => (typeof g === 'string' ? this.finde('gegenstaende', g, m) : this.finde('gegenstaende', g.gegenstand, g._m)));
    return [...new Set(l.filter(Boolean))];
  }

  // Alles, was gerade als nummerierte Auswahl gilt.
  optionen() {
    const z = this.z;
    if (z.frage) return z.frage.optionen.map((o, i) => ({ label: o.text, namen: [o.text, ...(o.worte || [])], aktion: { typ: 'antwort', i } }));
    if (z.kampf) return this.kampfoptionen();
    if (z.szene) {
      const s = this.welt.szenen[z.szene];
      const l = this.sichtbar(s.optionen).map((o) => this.alsOption(o, z.szene));
      return this.raetsel ? this.raetseloptionen(l) : l;
    }
    if (z.handel) return this.handelsoptionen();
    if (this.ort.typ !== 'ort') return [];
    const l = this.sichtbar(this.ort.optionen).map((o) => this.alsOption(o, z.ort));
    for (const f of this.figuren()) l.push({ label: `mit ${f.mit || f.name} reden`, namen: [f.name, ...(f.synonyme || []), `rede mit ${f.name}`], aktion: { typ: 'reden', figur: f.id } });
    if (this.ort.lager && z.held.leben < z.held.max) l.push({ label: 'rasten', namen: ['rasten', 'ausruhen', 'schlafen', 'lager'], aktion: { typ: 'rasten' } });
    for (const { w, i } of this.wege()) l.push(this.alsWeg(w, i));
    return l;
  }
  alsOption(o, quelle) { return { label: this.text(o.text, o._m), namen: [this.text(o.text, o._m), ...(o.worte || [])], aktion: { typ: 'option', quelle, k: o._k } }; }
  alsWeg(w, i) {
    const ziel = this.welt.orte[this.finde('orte', w.nach, w._m)];
    return { label: this.wegname(w), namen: [this.wegname(w), ziel.name, ...(w.synonyme || []), ...(ziel.synonyme || [])], richtung: w.richtung, aktion: { typ: 'gehen', weg: i } };
  }

  angebot() {
    const z = this.z;
    const alle = this.optionen();
    if (alle.length) {
      // Immer alles auf einmal: Wer im Auto nur zuhört, kann nur wählen, was er gehört hat.
      if (z.frage) {
        for (const o of z.frage.optionen) if (o.hilfe) this.sag(`${o.text}. ${o.hilfe}`);
        this.aus.push({ art: 'frage', text: z.frage.text });
      } else if (this.raetsel) this.aus.push({ art: 'frage', text: this.P.raetsel.antwort });
      this.aus.push({ art: 'optionen', liste: alle.map((o, i) => ({ nr: i + 1, text: o.label, aktion: o.aktion })) });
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
    return { ort: { id: z.ort, name: o.name, typ: o.typ, bild: o.bild || null, bereiche: frei ? this.bereiche() : [], modul: o._m }, optionen: this.optionen().map((x, i) => ({ nr: i + 1, label: x.label, aktion: x.aktion })), tippen, held: { ...z.held }, kampf: z.kampf ? { name: this.welt.gegner[z.kampf.gegner].name, leben: z.kampf.leben, max: this.welt.gegner[z.kampf.gegner].leben, bild: this.welt.gegner[z.kampf.gegner].bild || null } : null };
  }
  // Klickbare Flächen eines Ortsbilds lösen dieselben Aktionen aus wie Sprache und Text.
  bereiche() {
    const o = this.ort, boden = this.boden();
    return (o.bereiche || []).filter((b) => this.wahr(b.wenn, b._m)).map((b) => {
      const m = b._m ?? o._m, w = this.wege().find(({ w }) => this.finde('orte', w.nach, w._m) === this.finde('orte', b.ziel, m) && this.finde('orte', b.ziel, m));
      const f = this.figuren().find((x) => x.id === this.finde('figuren', b.ziel, m)), g = this.finde('gegenstaende', b.ziel, m);
      const d = this.dinge().find((x) => x.k === b.ziel || x.k === `${m}:${b.ziel}`);
      if (d) return { form: b.form, label: d.d.name, aktion: { typ: 'ding', ding: d.k, verb: b.verb || 'untersuchen' } };
      if (w) return { form: b.form, label: this.wegname(w.w), aktion: { typ: 'gehen', weg: w.i } };
      if (f) return { form: b.form, label: f.name, aktion: { typ: 'reden', figur: f.id } };
      if (boden.includes(g)) return { form: b.form, label: this.welt.gegenstaende[g].name, aktion: { typ: 'nehmen', gegenstand: g } };
      return null;
    }).filter(Boolean);
  }
  dingaktionen(k) {
    const d = this.ort.dinge[k], z = this.z, l = [];
    for (const a of d.aktionen || []) {
      if (a.geheim || (a.einmal && z.getan[a._k])) continue;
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
    if (!this.wahr(w.wenn, w._m)) { this.sag(w.sonst || this.P.keinWeg, w._m); return; }
    const ziel = this.finde('orte', w.nach, w._m), o = this.welt.orte[ziel];
    if (o.gefahr > z.held.stufe && !z.gewarnt[ziel] && !sicher) {
      this.sag(o.warnung || 'Du spürst, dass es dort gefährlich ist, vielleicht zu gefährlich für dich.', o._m);
      z.frage = { text: 'Willst du trotzdem weiter?', optionen: [
        { text: 'ja, weiter', worte: ['ja', 'klar', 'sicher', 'trotzdem'], aktion: { typ: 'gehen', weg: i, sicher: true } },
        { text: 'nein, lieber umkehren', worte: ['nein', 'zurück', 'nicht'], aktion: { typ: 'hinweis', text: 'Du bleibst, wo du bist.' } }] };
      return;
    }
    if (sicher) z.gewarnt[ziel] = 1;
    z.szene = null;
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
    if (o.lager) this.lagere();
    this.merke(o._m);
    this.aus.push({ art: 'ort', text: o.name, id: ziel, bild: o.bild || null });
    this.beschreibe(neu);
    // Einmal im Spiel: Wie man die lange Beschreibung noch einmal bekommt.
    if (!neu && o.kurz && !leise && !z.kenntUmsehen) { z.kenntUmsehen = true; this.sag(this.P.umsehen); }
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
    for (const e of o.ereignisse || []) {
      const s = e._k;
      if (beschaeftigt()) return;
      if ((e.einmal !== false && z.getan[s]) || !this.wahr(e.wenn, e._m)) continue;
      z.getan[s] = 1;
      this.anlass = s;
      this.sag(e.text, e._m);
      this.effekte(e.tut);
    }
    if (beschaeftigt()) return;
    this.anlass = null;
    for (const g of o.gegner || []) {
      const s = g._k;
      if (z.besiegt[s] || !this.wahr(g.wenn, g._m)) continue;
      this.kaempfe(this.finde('gegner', g.gegner, g._m), { platz: s });
      return;
    }
    this.pruefeHaken('betreten');
  }
  // Aufhänger werden mit jedem Besuch wahrscheinlicher, damit keiner für immer verborgen bleibt.
  pruefeHaken(art) {
    const z = this.z, o = this.ort, seit = (k) => (k in z.hakenZeit ? z.zuege - z.hakenZeit[k] : Infinity);
    // Nie zwei Angebote kurz nacheinander, sonst kommt die Welt selbst nicht zu Wort.
    if (seit('_alle') < ANGEBOT_ABSTAND) return false;
    const passend = Object.values(this.welt.aufhaenger).filter((h) => (h.art || 'betreten') === art && z.haken[h.id] !== 'fertig' && !z.abenteuer[h._m] && seit(h.id) >= HAKEN_PAUSE
      && ((h.orte || []).some((r) => this.finde('orte', r, h._m) === z.ort) || (h.merkmale || []).some((k) => (o.merkmale || []).includes(k))) && this.wahr(h.wenn, h._m));
    // Was am längsten nicht angeboten wurde, kommt zuerst, bei Gleichstand entscheidet der Zufall.
    const rang = new Map(passend.map((h) => [h, [z.hakenZeit[h.id] ?? -1, this.zufall()]]));
    passend.sort((a, b) => rang.get(a)[0] - rang.get(b)[0] || rang.get(a)[1] - rang.get(b)[1]);
    for (const h of passend) {
      const n = (z.haken[h.id] = (z.haken[h.id] || 0) + 1);
      if (art === 'betreten' && this.zufall() * 100 > (h.chance ?? 100) * n) continue;
      z.haken[h.id] = h.wiederholen ? 0 : 'fertig';
      z.hakenZeit[h.id] = z.hakenZeit._alle = z.zuege;
      this.szene(this.finde('szenen', h.szene, h._m));
      return true;
    }
    return false;
  }
  // Welches Abenteuer zuletzt weiterging: Dessen Auftrag, Tipp und Rückblick stehen vorn.
  merke(m) { if (this.z.abenteuer[m] === 'laeuft') this.z.aktuell = m; }
  lagere() {
    const z = this.z;
    z.lager = z.ort;
    if (this.welt.module[this.ort._m].typ === 'welt') z.weltlager = z.ort;
  }
  // Belohnungen gibt es an jeder Stelle nur einmal, auch wenn eine Szene mehrmals gespielt wird.
  einmalig(e) {
    if (!e._k || e.immer) return true;
    if (this.z.belohnt[e._k]) return false;
    return Boolean(this.z.belohnt[e._k] = 1);
  }

  // ---------- Szenen und Effekte ----------
  szene(id) {
    const z = this.z, s = this.welt.szenen[id];
    z.szene = id;
    this.merke(s._m);
    this.sag(s.text, s._m);
    this.effekte(s.tut);
    if (z.szene !== id || z.kampf || z.handel) return;
    this.szenenende(s, id);
  }
  szenenende(s, id) {
    const z = this.z;
    if (s.raetsel || this.sichtbar(s.optionen).length) return;
    z.szene = null;
    if (s.nach) this.szene(this.finde('szenen', s.nach, s._m));
  }
  waehle({ quelle, k }) {
    const z = this.z, inSzene = z.szene === quelle;
    const halter = inSzene ? this.welt.szenen[quelle] : this.ort;
    const o = (halter.optionen || []).find((x) => x._k === k);
    if (!o) return;
    z.getan[k] = 1;
    this.anlass = k;
    this.merke(o._m);
    this.sag(o.antwort, o._m);
    let nach = o.nach;
    if (o.probe) {
      const p = o.probe, hilfe = p.hilft && this.finde('faehigkeiten', p.hilft, o._m), hilft = hilfe && z.kann.includes(hilfe);
      const wurf = this.w6() + this.w6(), summe = wurf + this.wert(p.wert) + (hilft ? 2 : 0), gut = summe >= p.schwer;
      this.aus.push({ art: 'text', text: `Probe auf ${WERTE[p.wert]}: Du würfelst ${wurf}, macht zusammen ${summe}.${hilft ? ` ${this.welt.faehigkeiten[hilfe].name} hat geholfen.` : ''} ${gut ? 'Geschafft!' : `Du hättest ${p.schwer} gebraucht.`}` });
      nach = gut ? p.gelungen : p.misslungen;
    }
    const vorOrt = z.ort;
    if (inSzene && !o.bleib) z.szene = null;
    this.effekte(o.tut);
    if (z.kampf || z.handel || z.ort !== vorOrt || (z.szene && z.szene !== quelle)) return;
    if (nach) this.szene(this.finde('szenen', nach, o._m));
    else if (inSzene && o.bleib) this.szenenende(halter, quelle);
  }

  // ---------- Rätsel mit freier Antwort ----------
  get raetsel() {
    const z = this.z;
    return (z.szene && !z.kampf && !z.frage && !z.handel && this.welt.szenen[z.szene]?.raetsel) || null;
  }
  hilfen() { const s = this.welt.szenen[this.z.szene]; return [].concat(s.raetsel.hilfen || []).map((h) => this.text(h, s._m)).filter(Boolean); }
  raetseloptionen(eigene) {
    const p = this.P.raetsel, n = this.hilfen().length, gehoert = this.z.hinweise[this.z.szene] || 0, l = [...eigene];
    if (n) l.unshift({ label: gehoert < n ? p.hinweis : p.wieder, namen: [gehoert < n ? p.hinweis : p.wieder], aktion: { typ: 'raetsel', art: gehoert < n ? 'hinweis' : 'wieder' } });
    l.push({ label: p.gehen, namen: [p.gehen, 'später', 'abbrechen', 'aufhören', 'gehen', 'weggehen', 'weitergehen', 'zurück', 'verlassen', 'raus'], aktion: { typ: 'raetsel', art: 'gehen' } });
    return l;
  }
  // Frage und alle schon gehörten Hinweise, für "nochmal" und nach dem Laden.
  stelleFrage() {
    const s = this.welt.szenen[this.z.szene];
    this.sag(s.text, s._m);
    for (const h of this.hilfen().slice(0, this.z.hinweise[this.z.szene] || 0)) this.sag(h);
  }
  rate({ art, i, gehoert }) {
    const z = this.z, id = z.szene, s = this.welt.szenen[id], r = this.raetsel, p = this.P.raetsel;
    if (!r) return;
    this.merke(s._m);
    const echo = () => { if (gehoert && gehoert.split(/\s+/).length <= 8) this.sag(p.gehoert.replace('{}', () => gehoert)); };
    const weiter = (n) => { z.szene = null; this.szene(this.finde('szenen', n, s._m)); };
    if (art === 'richtig') weiter(r.richtig);
    else if (art === 'gehen') { z.szene = null; this.sag(r.gehen || p.gegangen, s._m); }
    else if (art === 'hinweis') { const l = this.hilfen(), n = Math.min(z.hinweise[id] || 0, l.length - 1); if (n >= 0) { this.sag(l[n]); z.hinweise[id] = n + 1; } }
    else if (art === 'wieder') for (const h of this.hilfen().slice(0, z.hinweise[id] || 0)) this.sag(h);
    else if (art === 'irrtum') { const x = r.irrtuemer[i]; this.sag(x.text, s._m); if (x.nach) weiter(x.nach); }
    else if (art === 'kurz') this.sag(p.kurz);
    else if (art === 'ratlos') this.sag(this.hilfen().length ? p.ratlosHinweis : p.ratlos);
    else { echo(); this.sag(r.falsch || this.eines(p.falsch), s._m); }
  }
  // Erst die Lösung, dann Befehle und Auswahl. Alles andere ist ein Versuch.
  deuteRaetsel(roh, f) {
    const treffer = (aktion, punkte) => ({ aktion, punkte }), rate = (art, punkte, mehr) => treffer({ typ: 'raetsel', art, ...mehr }, punkte);
    const a = pruefeAntwort(roh, this.raetsel), opt = this.optionen(), n = f.split(' ').length;
    if (a.art === 'richtig') return rate('richtig', 0.99);
    if (this.hilfen().length && ((/\bhinweise?n?\b/.test(f) && n <= 7) || /^(bitte |ich brauche |kannst du mir |gib mir )?(bitte |mal )?(hilfe|hilf mir|helfen)( bitte| mal| weiter)*$/.test(f))) {
      return rate(this.z.hinweise[this.z.szene] && /wiederhol|nochmal|noch mal|noch einmal|\balle\b|bisher/.test(f) ? 'wieder' : 'hinweis', 0.97);
    }
    // Wer nur weiterhören will, soll nicht versehentlich weggehen.
    if (/^(weiter|ja|okay|ok)$/.test(f)) return treffer({ typ: 'meta', name: 'optionen' }, 0.9);
    const nr = zahl(f);
    if (nr && opt[nr - 1]) return treffer(opt[nr - 1].aktion, 0.97);
    const o = vergleiche(f, opt)[0];
    if (o?.punkte > 0.93) return treffer(o.k.aktion, 0.96);
    const befehl = META.find(([m]) => m.test(f)) || (n <= 6 && LOSE.find(([m, name]) => ['nochmal', 'wo', 'optionen', 'auftrag', 'tipp', 'rueckblick'].includes(name) && m.test(f)));
    if (befehl) return treffer({ typ: 'meta', name: befehl[1] }, 0.95);
    if (a.art === 'irrtum') return rate('irrtum', 0.9, { i: a.i });
    // Eine Antwort soll nicht versehentlich eine Auswahl auslösen, nur weil ein Wort passt.
    if (o?.punkte >= 0.45 && o.eingabe >= 0.7) return treffer(o.k.aktion, Math.min(0.9, o.punkte));
    return rate(a.art, { ratlos: 0.5, kurz: 0.4 }[a.art] || 0.3, { gehoert: String(roh).trim() });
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
      const [name, wert] = Object.entries(e).find(([k]) => k !== 'immer');
      this.merke(m);
      switch (name) {
        case 'text': this.sag(wert, m); break;
        case 'setze': for (const [k, v] of Object.entries(wert)) z.vars[this.finde('variablen', k, m)] = v; break;
        case 'plus': for (const [k, v] of Object.entries(wert)) z.vars[this.finde('variablen', k, m)] = this.variable(k, m) + v; break;
        case 'gib': {
          const erstmals = this.einmalig(e);
          for (const g of [].concat(wert)) {
            const id = this.finde('gegenstaende', g, m), x = this.welt.gegenstaende[id];
            // Heilmittel und Beute je Stelle einmal, alles andere hat man höchstens einmal.
            if (x.heilt || x.beute ? erstmals : !z.inventar[id]) this.erhalte(id);
          }
          break;
        }
        case 'nimm': for (const g of [].concat(wert)) this.verliere(this.finde('gegenstaende', g, m)); break;
        case 'gold': if (wert > 0 && !this.einmalig(e)) break; h.gold = Math.max(0, h.gold + wert); this.sag(wert > 0 ? `Du bekommst ${goldstuecke(wert)}.` : `Du gibst ${goldstuecke(-wert)} aus.`); break;
        case 'ep': if (this.einmalig(e)) h.ep += wert; break;
        case 'heile': h.leben = wert === 'voll' ? h.max : Math.min(h.max, h.leben + wert); break;
        case 'schade': h.leben = Math.max(1, h.leben - wert); this.sag(`Das kostet dich Kraft. Du hast noch ${h.leben} Leben.`); break;
        case 'staerke': if (!this.einmalig(e)) break; h[wert]++; this.sag(`${WERTE[wert]} steigt auf ${h[wert]}.`); break;
        case 'lerne': {
          this.lerne(this.finde('faehigkeiten', wert, m));
          break;
        }
        case 'auftrag': { const a = this.finde('auftraege', wert, m); if (!z.auftraege[a]) { z.auftraege[a] = 'offen'; this.sag(`Neuer Auftrag: ${this.welt.auftraege[a].name}.`); } break; }
        case 'erledigt': { const a = this.finde('auftraege', wert, m); if (z.auftraege[a] !== 'erledigt') { z.auftraege[a] = 'erledigt'; this.sag(`Auftrag erledigt: ${this.welt.auftraege[a].name}.`); } break; }
        case 'chronik': { const t = this.text(wert, m).replace(/\s+/g, ' ').trim(); if (t && !z.chronik.some((c) => c.t === t && c.m === m)) z.chronik.push({ t, m }); break; }
        case 'beginne': z.abenteuer[wert] ??= 'laeuft'; break;
        case 'beende':
          z.abenteuer[wert] = 'fertig';
          for (const [a, s] of Object.entries(z.auftraege)) if (s === 'offen' && this.welt.auftraege[a]?._m === wert) z.auftraege[a] = 'erledigt';
          if (z.aktuell === wert) z.aktuell = null;
          if (this.welt.orte[z.lager]._m === wert && z.weltlager) z.lager = z.weltlager;
          break;
        case 'gehe': this.betritt(this.finde('orte', wert, m)); break;
        case 'szene': this.szene(this.finde('szenen', wert, m)); break;
        case 'handel': z.szene = null; z.handel = this.finde('figuren', wert, m); this.sag(`Du hast ${goldstuecke(h.gold)}.`); break;
        case 'kampf': {
          z.szene = null;
          const k = typeof wert === 'string' ? { gegner: wert } : wert;
          this.kaempfe(this.finde('gegner', k.gegner, m), { sieg: k.sieg && this.finde('szenen', k.sieg, m), flucht: k.flucht && this.finde('szenen', k.flucht, m), quelle: e._k });
          break;
        }
        default: throw new Error(`Unbekannter Effekt ${name}`);
      }
    }
  }

  // ---------- Gegenstände und Dinge ----------
  erhalte(id, still = false) {
    const g = this.welt.gegenstaende[id], z = this.z;
    z.inventar[id] = (z.inventar[id] || 0) + 1;
    if (!still) this.sag(`Eingesteckt: ${g.name}.`);
    // Besseres wird sofort angelegt, damit man unterwegs nichts verwalten muss.
    if (g.platz && this.guete(g) > this.guete(this.welt.gegenstaende[z.ausruestung[g.platz]])) {
      const vorher = z.ausruestung[g.platz];
      this.ruesteAus(id);
      if (!still) this.sag(vorher ? `Das ist besser als vorher, du nimmst es gleich statt ${this.welt.gegenstaende[vorher].name}.` : 'Du legst es gleich an.');
    }
  }
  guete(g) { return K.guete(g); }
  ruesteAus(id) {
    const z = this.z, g = this.welt.gegenstaende[id], leben = (x) => this.welt.gegenstaende[x]?.passiv?.leben || 0;
    z.held.max += leben(id) - leben(z.ausruestung[g.platz]);
    z.ausruestung[g.platz] = id;
    z.held.leben = Math.min(z.held.leben, z.held.max);
  }
  lerne(id) {
    const f = this.welt.faehigkeiten[id];
    if (!f || this.z.kann.includes(id)) return;
    this.z.kann.push(id);
    if (f.passiv?.leben) { this.z.held.max += f.passiv.leben; this.z.held.leben += f.passiv.leben; }
    this.sag(`Neue Fähigkeit: ${f.name}. ${this.text(f.text, f._m)}`);
  }
  verliere(id) {
    const z = this.z;
    if (z.inventar[id] > 1) { z.inventar[id]--; return; }
    delete z.inventar[id];
    for (const [p, i] of Object.entries(z.ausruestung)) {
      if (i !== id) continue;
      z.held.max -= this.welt.gegenstaende[id].passiv?.leben || 0;
      z.held.leben = Math.min(z.held.leben, z.held.max);
      delete z.ausruestung[p];
      const ersatz = Object.keys(z.inventar).filter((x) => this.welt.gegenstaende[x].platz === p).sort((a, b) => this.guete(this.welt.gegenstaende[b]) - this.guete(this.welt.gegenstaende[a]))[0];
      if (ersatz) this.ruesteAus(ersatz);
    }
  }
  nimm(id) {
    const b = this.boden();
    if (!b.includes(id)) return this.sag('Das liegt hier nicht.');
    this.z.getan[`${this.z.ort}|boden|${id}`] = 1;
    this.erhalte(id);
    const g = this.welt.gegenstaende[id];
    this.effekte(g.beim_nehmen);
  }
  behandle(k, v = 'untersuchen', mit = null) {
    const z = this.z, d = this.ort.dinge?.[k];
    if (!d) return this.sag('Das ist nicht mehr hier.');
    const alle = (d.aktionen || []).map((a) => ({ a, s: a._k })).filter(({ a, s }) => !(a.einmal && z.getan[s]));
    const passt = ({ a }) => {
      if (mit) return a.mit && this.werkzeug(a)?.id === mit;
      // "mit" ohne Verb gilt für jede Handlung, eine Aktion mit genau diesem Verb geht aber vor.
      if (a.mit && !a.verb) return v !== 'untersuchen' && this.werkzeug(a);
      return [].concat(a.verb || 'benutzen').includes(v) && (!a.mit || this.werkzeug(a));
    };
    let wahl = alle.filter(passt).sort((x, y) => Boolean(y.a.verb) - Boolean(x.a.verb));
    const verlangt = !mit && alle.find(({ a }) => a.mit && a.sonst && (!a.verb || [].concat(a.verb).includes(v)));
    if (v === 'untersuchen' && !mit) {
      const erstmals = !z.gesehen[z.ort + '|' + k];
      z.gesehen[z.ort + '|' + k] = 1;
      this.sag(d.text || (wahl.length ? '' : this.P.nichtsBesonderes), d._m);
      const t = wahl.find(({ a }) => this.wahr(a.wenn, a._m));
      if (t) this.fuehreAus(t);
      else if (erstmals && z.ort) {
        const m = z.kampf || z.szene ? [] : this.dingaktionen(k).filter((x) => !x.aktion.mit).map((x) => x.label);
        if (m.length) this.sag(`Du könntest: ${m.slice(0, 3).join(', oder ')}.`);
      }
      return;
    }
    // Ungenaue Verben: Hat das Ding nur eine sinnvolle Handlung, ist sie gemeint.
    if (!wahl.length && !mit && !verlangt && ['benutzen', 'oeffnen', 'druecken', 'ziehen', 'drehen', 'schlagen', 'nehmen', 'klettern', 'gehen', 'lesen', 'geben'].includes(v)) {
      const rest = alle.filter(({ a }) => !a.geheim && !a.mit && ![].concat(a.verb).includes('untersuchen'));
      const arten = new Set(rest.map(({ a }) => [].concat(a.verb)[0]));
      if (arten.size === 1) wahl = rest;
    }
    const gut = wahl.find(({ a }) => this.wahr(a.wenn, a._m));
    if (gut) return this.fuehreAus(gut);
    const zu = wahl.find(({ a }) => a.sonst);
    if (zu) return this.sag(zu.a.sonst, zu.a._m);
    if (verlangt) return this.sag(verlangt.a.sonst, verlangt.a._m);
    this.sag(v === 'nehmen' ? this.P.nichtMitnehmen : this.eines(this.P.nichts));
  }
  fuehreAus({ a, s }) { this.z.getan[s] = 1; this.anlass = s; this.merke(a._m); this.sag(a.text, a._m); this.effekte(a.tut); }
  // Gegenstand oder Fähigkeit ohne genanntes Ziel: Passt hier etwas dazu?
  passendesDing(id) {
    for (const { k, d } of this.dinge()) for (const a of d.aktionen || []) {
      if (a.mit && this.werkzeug(a)?.id === id && this.wahr(a.wenn, a._m) && !(a.einmal && this.z.getan[a._k])) return k;
    }
    return null;
  }
  gebrauche(id, v = 'benutzen') {
    const g = this.welt.gegenstaende[id], z = this.z;
    if (!z.inventar[id]) return this.sag(`Du hast das nicht: ${g.name}.`);
    if (v === 'untersuchen' || (v === 'lesen' && !g.benutzen)) return this.sag(g.text || this.P.nichtsBesonderes, g._m);
    if (g.heilt) {
      if (z.held.leben >= z.held.max) return this.sag('Du bist unverletzt. Heb es dir lieber auf.');
      z.held.leben = Math.min(z.held.max, z.held.leben + g.heilt);
      this.verliere(id);
      return this.sag(`${this.text(g.wirkung, g._m) || 'Das tut gut.'} Du hast jetzt ${z.held.leben} Leben.`);
    }
    const ziel = this.passendesDing(id);
    if (ziel) return this.behandle(ziel, 'benutzen', id);
    if (g.platz) { this.ruesteAus(id); return this.sag(`Angelegt für ${PLAETZE[g.platz]}: ${g.name}.`); }
    if (g.benutzen) {
      if (!this.wahr(g.benutzen.wenn, g._m)) return this.sag(g.benutzen.sonst || this.eines(this.P.nichts), g._m);
      this.sag(g.benutzen.text, g._m);
      return this.effekte(g.benutzen.tut);
    }
    this.sag(this.eines(this.P.nichts));
  }
  wirke(id) {
    const f = this.welt.faehigkeiten[id], ziel = this.passendesDing(id);
    if (ziel) return this.behandle(ziel, 'benutzen', id);
    this.sag(f.ohne_wirkung || this.eines(this.P.nichts), f._m);
  }
  raste() {
    if (!this.ort.lager) return this.sag('Hier ist kein guter Platz zum Rasten.');
    this.z.held.leben = this.z.held.max;
    this.lagere();
    this.sag(this.ort.rast || this.P.ausgeruht, this.ort._m);
  }

  // ---------- Kampf (Regeln in kampf.js) ----------
  profil(g) {
    const z = this.z, w = this.welt, ding = (p) => w.gegenstaende[z.ausruestung[p]];
    const passiv = { schaden: {}, abwehr: 0, ausweichen: 0, erstschuss: 0, schutz: 0 };
    for (const p of this.passive()) {
      for (const [a, n] of Object.entries(p.schaden || {})) passiv.schaden[a] = (passiv.schaden[a] || 0) + n;
      for (const k of ['abwehr', 'ausweichen', 'erstschuss', 'schutz']) passiv[k] += p[k] || 0;
    }
    const waffe = (p) => ding(p) && { bonus: ding(p).bonus || 0, eigenschaft: ding(p).eigenschaft };
    const id = (b) => this.finde('gegenstaende', b.mit, g._m) || this.finde('faehigkeiten', b.mit, g._m);
    return {
      leben: z.held.leben, max: z.held.max, werte: { kraft: this.wert('kraft'), geschick: this.wert('geschick'), geist: this.wert('geist') },
      waffen: { nahkampf: waffe('nahkampf') || { bonus: 0 }, fernkampf: waffe('fernkampf'), magie: waffe('fokus') },
      schutz: (ding('ruestung')?.bonus || 0) + passiv.schutz, passiv,
      schutzGegen: Object.values(z.ausruestung).flatMap((i) => w.gegenstaende[i].schutz_gegen || []),
      besondere: (g.besonders || []).map((b) => ({ ...b, id: id(b) })).filter((b) => z.inventar[b.id] || z.kann.includes(b.id)),
      aktive: z.kann.map((i) => w.faehigkeiten[i]).filter((f) => f.kampf && !(g.besonders || []).some((b) => id(b) === f.id)).map((f) => ({ id: f.id, art: 'magie', ...f.kampf })),
      traenke: Object.entries(z.inventar).filter(([i]) => w.gegenstaende[i].heilt).map(([i, anzahl]) => ({ id: i, heilt: w.gegenstaende[i].heilt, anzahl })),
    };
  }
  kaempfe(id, mehr = {}) {
    const g = this.welt.gegner[id], z = this.z, p = this.profil(g);
    z.kampf = { ...K.neuerKampf(p, g), gegner: id, anlass: this.anlass, ...mehr };
    this.aus.push({ art: 'kampf', text: g.name, bild: g.bild || null });
    this.sag(g.text, g._m);
    if (K.unterlegen(p, g)) {
      this.sag(beuge(this.eines(this.P.leichterSieg), g));
      return this.gewonnen(g, z.kampf, true);
    }
    if (K.siegchance(p, g, 80).chance < 0.5) this.sag(beuge('Vorsicht: {Der} ist dir im Moment überlegen. Du kannst jederzeit fliehen.', g));
    this.sag(g.hinweis, g._m);
  }
  kampfoptionen() {
    const k = this.z.kampf, g = this.welt.gegner[k.gegner], p = this.profil(g), w = this.welt;
    const namen = (x) => [x.name, ...(x.synonyme || [])];
    const sonder = K.sonderzuege(p, g, k).map(({ zug, id }) => {
      const x = w.gegenstaende[id] || w.faehigkeiten[id];
      return { label: x.name, namen: zug === 'heilen' ? [...namen(x), 'heilen', 'trinken'] : namen(x), aktion: { typ: 'kampf', zug, id } };
    });
    const flucht = { label: 'fliehen', namen: ['fliehen', 'flucht', 'weglaufen', 'rückzug', 'abhauen'], aktion: { typ: 'kampf', zug: 'flucht' } };
    return [{ label: 'angreifen', namen: ['angreifen', 'zuschlagen', 'schlag zu', 'kämpfen', 'angriff'], aktion: { typ: 'kampf', zug: 'angriff' } }, ...sonder.slice(0, 1), flucht, ...sonder.slice(1)];
  }
  // "Mit dem Bogen", "Nahkampf", "schieß": eine bestimmte Kampfart statt der automatischen.
  kampfart(f) {
    const p = this.profil(this.welt.gegner[this.z.kampf.gegner]);
    const l = K.verfuegbar(p).map((art) => {
      const d = this.welt.gegenstaende[this.z.ausruestung[K.PLATZ[art]]];
      return { art, namen: [...ARTWORTE[art], ...(d ? [d.name, ...(d.synonyme || [])] : [])] };
    });
    const v = vergleiche(f, l)[0];
    return v && v.punkte >= 0.6 ? { aktion: { typ: 'kampf', zug: 'angriff', art: v.k.art }, punkte: v.punkte } : null;
  }
  kampfzug({ zug, id, art }) {
    const z = this.z, k = z.kampf, g = this.welt.gegner[k.gegner];
    // Wer flieht oder verliert, darf es noch einmal versuchen, auch wenn der Auslöser "einmal" war.
    const nochmal = () => { if (k.anlass) delete z.getan[k.anlass]; };
    if (zug === 'flucht') {
      z.kampf = null;
      nochmal();
      this.sag(g.flucht || this.eines(this.P.flucht), g._m);
      if (k.flucht) this.szene(k.flucht);
      else if (k.platz) this.betritt(z.vorher && z.vorher !== z.ort ? z.vorher : z.lager, true);
      return;
    }
    const p = this.profil(g), e = K.runde(k, p, g, { zug, id, art }, () => this.zufall());
    if (zug === 'heilen') this.verliere(id);
    z.held.leben = Math.max(0, k.held);
    const x = this.welt.gegenstaende[id] || this.welt.faehigkeiten[id], satz = [];
    if (zug === 'heilen') satz.push(this.text(x.wirkung, x._m) || 'Das tut gut.');
    else if (zug === 'besonders') satz.push(this.text(p.besondere.find((b) => b.id === id).text, g._m) || 'Das wirkt!');
    else if (zug === 'faehigkeit') satz.push(this.text(x.kampf.text, x._m) || `${x.name}!`);
    else satz.push(this.eines(e.stark ? this.P.stark[e.art] : this.P.treffer[e.art]));
    if (e.faktor > 1) satz.push('Das trifft einen wunden Punkt!');
    else if (e.faktor < 1) satz.push('Es richtet wenig aus.');
    if (!e.tot) {
      if (e.schaden) satz.push(beuge(this.eines(this.P.zustand[k.leben / g.leben > 0.66 ? 0 : k.leben / g.leben > 0.33 ? 1 : 2]), g));
      satz.push(beuge(this.eines(e.gegner === 'trifft' && g.angriff ? [].concat(g.angriff) : this.P.gegner[e.gegner]), g));
      if (e.einbusse || e.heilung) satz.push(`Du hast ${Math.max(0, z.held.leben)} Leben.`);
    }
    this.sag(satz.join(' '), g._m);
    if (e.tot) return this.gewonnen(g, k);
    if (z.held.leben <= 0) {
      z.kampf = null;
      nochmal();
      z.held.leben = z.held.max;
      this.sag(this.P.ohnmacht);
      this.betritt(z.lager, true);
      return;
    }
    if (g.runden?.[k.runde - 1]) this.sag(g.runden[k.runde - 1], g._m);
  }
  gewonnen(g, k, leicht = false) {
    const z = this.z, h = z.held;
    z.kampf = null;
    z.besiegt[g.id] = 1;
    if (k.platz) z.besiegt[k.platz] = 1;
    if (g.sieg || !leicht) this.sag(g.sieg || beuge(this.eines(this.P.gewinn), g), g._m);
    // Kämpfe aus Szenen lassen sich wiederholen, die Belohnung gibt es nur beim ersten Sieg.
    if (!k.quelle || !z.belohnt[k.quelle]) {
      if (k.quelle) z.belohnt[k.quelle] = 1;
      h.ep += g.ep || 0;
      if (g.gold) this.effekte([{ gold: g.gold }]);
      for (const b of g.beute || []) this.erhalte(this.finde('gegenstaende', b, g._m));
    }
    if (h.leben < h.max) {
      h.leben = Math.min(h.max, h.leben + Math.ceil(h.max * K.START.erholung));
      this.sag(`Du verschnaufst und hast jetzt ${h.leben} Leben, von höchstens ${h.max}.`);
    }
    if (k.sieg) this.szene(k.sieg);
    else if (k.platz) this.geschehen();
  }

  // ---------- Handel ----------
  beute() { return Object.entries(this.z.inventar).filter(([i]) => this.welt.gegenstaende[i].beute); }
  handelsoptionen() {
    const f = this.welt.figuren[this.z.handel], l = [];
    for (const id of this.posten(f.waren, f._m)) {
      const g = this.welt.gegenstaende[id];
      if ((this.z.inventar[id] && !g.heilt) || !this.wahr(g.verkauf_wenn, g._m)) continue;
      l.push({ label: `${g.name}, ${g.preis} Gold`, namen: [g.name, ...(g.synonyme || [])], aktion: { typ: 'kaufen', gegenstand: id } });
    }
    const summe = this.beute().reduce((a, [i, n]) => a + n * this.welt.gegenstaende[i].preis, 0);
    if (summe) l.unshift({ label: `Beute verkaufen für ${summe} Gold`, namen: ['beute verkaufen', 'verkaufen'], aktion: { typ: 'verkaufen' } });
    const fertig = { label: 'fertig', namen: ['fertig', 'nichts', 'tschüss', 'gehen', 'raus', 'danke'], aktion: { typ: 'handelsende' } };
    return [...l, fertig];
  }
  kaufe(id) {
    const g = this.welt.gegenstaende[id], h = this.z.held;
    if (h.gold < g.preis) return this.sag(`Das kostet ${goldstuecke(g.preis)}, du hast nur ${h.gold}.`);
    h.gold -= g.preis;
    this.erhalte(id);
    this.sag(g.text, g._m);
    this.sag(`Du hast noch ${goldstuecke(h.gold)}.`);
  }
  verkaufe() {
    let summe = 0;
    for (const [i, n] of this.beute()) { summe += n * this.welt.gegenstaende[i].preis; delete this.z.inventar[i]; }
    this.z.held.gold += summe;
    this.sag(`Du bekommst ${goldstuecke(summe)}, jetzt hast du ${this.z.held.gold}.`);
  }

  // ---------- Fragen der Engine ----------
  antworte({ i }) {
    const a = this.z.frage?.optionen[i]?.aktion;
    this.z.frage = null;
    if (!a) return;
    this.fuehre(a);
  }

  // ---------- Auskünfte ----------
  meta(name) {
    const z = this.z, h = z.held;
    switch (name) {
      case 'nochmal': if (this.raetsel) { this.stelleFrage(); break; }
        for (const t of z.letzte) this.aus.push({ art: 'text', text: t }); break;
      case 'optionen': this.moeglichkeiten(); break;
      case 'mehr': break; // Die Möglichkeiten folgen ohnehin noch einmal.
      case 'wo':
        if (z.kampf) this.sag(beuge(`Du kämpfst: {der} steht vor dir.`, this.welt.gegner[z.kampf.gegner]));
        else { this.sag(`Du bist hier: ${this.ort.name}.`); if (!z.szene) this.beschreibe(true); }
        break;
      case 'inventar': {
        const l = Object.entries(z.inventar).map(([i, n]) => (n > 1 ? `${n} mal ${this.welt.gegenstaende[i].name}` : this.welt.gegenstaende[i].name));
        this.sag(l.length ? `Du trägst bei dir: ${l.join(', ')}.` : 'Dein Rucksack ist leer.');
        this.sag(`Dazu ${goldstuecke(h.gold)}.`);
        break;
      }
      case 'werte':
        if (h.herkunft || h.klasse) this.sag([this.welt.klassen[h.klasse]?.name, this.welt.herkuenfte[h.herkunft]?.name].filter(Boolean).join(', ') + '.');
        this.sag(`Du bist Stufe ${h.stufe}. Du hast jetzt ${h.leben} Leben, von höchstens ${h.max}. Kraft ${this.wert('kraft')}, Geschick ${this.wert('geschick')}, Geist ${this.wert('geist')}.`);
        for (const [p, name] of Object.entries(PLAETZE)) if (z.ausruestung[p]) this.sag(`${name}: ${this.welt.gegenstaende[z.ausruestung[p]].name}.`);
        if (z.kann.length) this.sag(`Fähigkeiten: ${z.kann.map((f) => this.welt.faehigkeiten[f].name).join(', ')}.`);
        break;
      case 'auftrag': {
        const l = this.offene();
        if (!l.length) this.sag('Du hast gerade keinen Auftrag. Hör dich um, irgendwo gibt es immer etwas zu tun.');
        for (const a of l) this.sag(`${a.name}: ${this.text(a.text, a._m)}`);
        break;
      }
      case 'tipp': {
        const offen = this.offene(), a = offen.find((x) => this.text(x.tipp, x._m));
        if (a && offen.length > 1) this.sag(`Zum Auftrag ${a.name}:`);
        this.sag(a ? this.text(a.tipp, a._m) : 'Sieh dich um und sprich mit den Leuten. In den Wirtshäusern erfährt man am meisten.');
        break;
      }
      case 'rueckblick': this.rueckblick(); break;
      case 'anleitung': this.sag(this.P.anleitung); break;
      default: this.sag(this.P.hilfeKurz);
    }
  }
  offene() {
    const l = Object.entries(this.z.auftraege).filter(([, s]) => s === 'offen').map(([a]) => this.welt.auftraege[a]).filter(Boolean).reverse();
    return l.sort((a, b) => (b._m === this.z.aktuell) - (a._m === this.z.aktuell));
  }
  // Abgeschlossene Abenteuer mit ihrem letzten Satz, das laufende ausführlich.
  rueckblick() {
    const z = this.z, c = z.chronik;
    if (!c.length) return this.sag('Deine Geschichte fängt gerade erst an.');
    const jetzt = z.aktuell || c.at(-1).m, frueher = new Map();
    for (const x of c) if (x.m !== jetzt) { frueher.delete(x.m); frueher.set(x.m, x.t); }
    this.sag('Was bisher geschah.');
    for (const t of [...frueher.values()].slice(-3)) this.sag(t);
    for (const x of c.filter((y) => y.m === jetzt).slice(-5)) this.sag(x.t);
  }
  moeglichkeiten() {
    const t = this.ansicht().tippen.filter((x) => x.gruppe !== 'weg').map((x) => x.label);
    if (t.length) this.sag(`Du kannst zum Beispiel: ${t.slice(0, 5).join(', ')}.`);
    else if (!this.optionen().length) this.sag('Hier fällt dir nichts weiter auf.');
  }

  // ---------- Verstehen ----------
  deute(roh) {
    const f = falte(roh);
    if (!f) return null;
    if (this.raetsel) return this.deuteRaetsel(roh, f);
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
      const a = this.kampfart(f);
      if (a && a.punkte > (oPunkte[0]?.punkte || 0)) return a;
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
    // Wer bei einem Aufhänger einfach weitergehen will, lehnt ihn damit ab.
    if (z.szene && !z.kampf && !z.frage && this.istAngebot(z.szene)) {
      const w = vergleiche(v.rest || f, this.wege().map(({ w, i }) => this.alsWeg(w, i)))[0];
      if (w?.punkte > 0.6) return treffer(w.k.aktion, 0.7);
    }
    if (!frei) return null;
    if (v.verb === 'rasten') return treffer({ typ: 'rasten' }, 0.7);
    if (v.verb === 'untersuchen' && !v.rest) return treffer({ typ: 'meta', name: 'wo' }, 0.6);
    return null;
  }
  istAngebot(szene) { return Object.values(this.welt.aufhaenger).some((h) => !this.z.abenteuer[h._m] && this.finde('szenen', h.szene, h._m) === szene); }
  // Sind wirklich zwei Sachen genannt? "Öffne den Bogen" meint nicht Steinbogen und Bogen zugleich.
  beideGenannt(f, a, b) {
    const ohne = (x) => woerter(f).filter((w) => !(vergleiche(w, [x])[0]?.punkte >= 0.5)).join(' ');
    const bleibt = (rest, x) => rest !== '' && vergleiche(rest, [x])[0]?.punkte >= 0.45;
    return bleibt(ohne(a), b) || bleibt(ohne(b), a);
  }
  // Knapp beieinander: nachfragen statt raten.
  eindeutig(p, schwelle) {
    if (!p.length || p[0].punkte < schwelle) return null;
    if (p[1] && p[0].punkte < 0.9 && p[0].punkte - p[1].punkte < 0.06) {
      if (this.z.frage) return null;
      return { aktion: { typ: 'rueckfrage', optionen: [p[0].k, p[1].k].map((k) => ({ text: k.label, worte: k.namen, aktion: k.aktion })) }, punkte: p[0].punkte - 0.1 };
    }
    return { aktion: p[0].k.aktion, punkte: Math.min(0.94, p[0].punkte) };
  }
  deuteFrei(f, v, oPunkte) {
    const z = this.z, k = [];
    if (v.verb === 'reden' && !v.rest) {
      const l = this.figuren();
      if (l.length === 1) return { aktion: { typ: 'reden', figur: l[0].id }, punkte: 0.9 };
      if (!l.length) return { aktion: { typ: 'hinweis', text: 'Hier ist niemand, mit dem du reden könntest.' }, punkte: 0.6 };
    }
    // "Ich will etwas kaufen": zum Händler, der hier steht. Der Handel selbst beginnt im Gespräch.
    if (/\b(kauf\w*|einkauf\w*|verkauf\w*|handeln?|handle)\b/.test(f) && !(oPunkte[0]?.punkte >= 0.45)) {
      const l = this.figuren().filter((x) => x.waren);
      if (l.length === 1) return { aktion: { typ: 'reden', figur: l[0].id }, punkte: 0.8 };
      if (!l.length) return { aktion: { typ: 'hinweis', text: 'Hier ist niemand, der mit dir handelt.' }, punkte: 0.5 };
    }
    const r = richtung(f);
    if (r) {
      const w = this.wege().find(({ w }) => w.richtung === r);
      if (w && f.split(' ').length <= 6) return { aktion: { typ: 'gehen', weg: w.i }, punkte: 0.95 };
    }
    if (/\b(zurueck|umkehren)\b/.test(f) && z.vorher) {
      const w = this.wege().find(({ w }) => this.finde('orte', w.nach, w._m) === z.vorher);
      if (w) return { aktion: { typ: 'gehen', weg: w.i }, punkte: 0.9 };
    }
    if (r && this.ort.typ !== 'ort' && (v.verb === 'gehen' || f.split(' ').length <= 3) ) return { aktion: { typ: 'hinweis', text: this.P.keinWeg }, punkte: 0.5 };
    for (const { w, i } of this.wege()) k.push({ ...this.alsWeg(w, i), art: 'weg' });
    for (const g of this.figuren()) k.push({ namen: [g.name, ...(g.synonyme || [])], art: 'figur', aktion: { typ: 'reden', figur: g.id } });
    for (const { k: ding, d } of this.dinge()) k.push({ namen: [d.name, ...(d.synonyme || [])], art: 'ding', ding, label: d.name });
    for (const g of new Set(this.boden())) k.push({ namen: [this.welt.gegenstaende[g].name, ...(this.welt.gegenstaende[g].synonyme || [])], art: 'boden', g, label: this.welt.gegenstaende[g].name });
    for (const g of Object.keys(z.inventar)) k.push({ namen: [this.welt.gegenstaende[g].name, ...(this.welt.gegenstaende[g].synonyme || [])], art: 'inventar', g, label: this.welt.gegenstaende[g].name });
    for (const g of z.kann) k.push({ namen: [this.welt.faehigkeiten[g].name, ...(this.welt.faehigkeiten[g].synonyme || [])], art: 'faehigkeit', g, label: this.welt.faehigkeiten[g].name });
    const neigung = {
      gehen: { weg: 0.2, ding: -0.05 }, untersuchen: { ding: 0.12, boden: 0.1, inventar: 0.08, weg: -0.3, faehigkeit: -0.2 }, nehmen: { boden: 0.2, ding: 0.1, inventar: -0.2, weg: -0.3 },
      reden: { figur: 0.3 }, trinken: { inventar: 0.2 }, essen: { inventar: 0.2 }, singen: { faehigkeit: 0.3 }, anlegen: { inventar: 0.3 },
      oeffnen: { ding: 0.15, inventar: -0.2 }, lesen: { ding: 0.1, inventar: 0.08 }, druecken: { ding: 0.15, inventar: -0.2 }, ziehen: { ding: 0.15, inventar: -0.2 }, drehen: { ding: 0.15, inventar: -0.2 }, schlagen: { ding: 0.15, inventar: -0.2 }, benutzen: { faehigkeit: 0.05, inventar: 0.05 },
    }[v.verb] || {};
    const p = vergleiche(v.rest || f, k).map((x) => ({ k: x.k, roh: x.punkte, punkte: x.punkte + (x.punkte > 0.4 ? neigung[x.k.art] || 0 : 0) })).sort((a, b) => b.punkte - a.punkte);
    const bester = p[0];
    if (!bester || bester.roh < 0.5) return null;
    if (oPunkte[0] && oPunkte[0].punkte > bester.punkte + 0.02 && v.verb !== 'untersuchen') return null;
    // Zwei Dinge genannt: Gegenstand oder Fähigkeit auf ein Ding anwenden.
    const ding = p.find((x) => x.k.art === 'ding' && x.roh >= 0.45), werkzeug = p.find((x) => ['inventar', 'faehigkeit'].includes(x.k.art) && x.roh >= 0.45);
    if (ding && werkzeug && !['untersuchen', 'nehmen'].includes(v.verb) && this.beideGenannt(v.rest || f, ding.k, werkzeug.k)) return { aktion: { typ: 'ding', ding: ding.k.ding, verb: 'benutzen', mit: werkzeug.k.g }, punkte: 0.92 };
    const zweiter = p[1];
    if (zweiter && zweiter.roh >= 0.5 && bester.punkte - zweiter.punkte < 0.04 && bester.k.label && zweiter.k.label && bester.k.label !== zweiter.k.label && bester.k.art === zweiter.k.art) {
      const o = [bester.k, zweiter.k].map((x) => ({ text: x.label, worte: x.namen, aktion: this.zuAktion(x, v.verb) }));
      return { aktion: { typ: 'rueckfrage', optionen: o }, punkte: 0.6 };
    }
    return { aktion: this.zuAktion(bester.k, v.verb), punkte: Math.min(0.96, 0.4 + bester.roh * 0.55) };
  }
  zuAktion(k, v) {
    switch (k.art) {
      case 'ding': return { typ: 'ding', ding: k.ding, verb: v || 'untersuchen' };
      case 'boden': return v === 'untersuchen' ? { typ: 'hinweis', text: this.text(this.welt.gegenstaende[k.g].text, this.welt.gegenstaende[k.g]._m) || this.P.nichtsBesonderes } : { typ: 'nehmen', gegenstand: k.g };
      case 'inventar': return { typ: 'gegenstand', gegenstand: k.g, verb: v || 'untersuchen' };
      case 'faehigkeit': return { typ: 'faehigkeit', faehigkeit: k.g };
      default: return k.aktion;
    }
  }
}

const ARTWORTE = {
  nahkampf: ['nahkampf', 'im nahkampf', 'schwert', 'zuschlagen', 'mit der faust'], fernkampf: ['fernkampf', 'schießen', 'schieß', 'bogen', 'pfeil'],
  magie: ['magie', 'zauber', 'zaubern', 'mit magie'],
};
export const META = [
  [/^(bitte )?(noch ?mal|noch einmal|wiederhol\w*|wie bitte|was hast du gesagt|wie war das)( bitte)?$/, 'nochmal'],
  [/^(nochmal |noch einmal |wiederhole )?(die )?(optionen|auswahl|moeglichkeiten)( bitte)?$/, 'optionen'],
  [/^(was kann ich( hier)?( alles)?( tun| machen)?|was geht hier|was jetzt|was gibt es hier)$/, 'optionen'],
  [/^(wo bin ich( gerade)?|was (sehe|seh) ich( hier| gerade)?|umsehen|umschauen|(schau|sieh|sehe|schaue|gucke?)( ich)? (dich |mich )?um|ich (sehe|schaue) mich um|umgebung|(bitte )?beschreib(e|ung)?( mir)?( bitte)?( den ort| alles| es| die umgebung| das)?( noch ?mal| noch einmal)?( bitte)?( ganz)?( genau(er)?| ausfuehrlich(er)?)?|(noch ?mal |bitte )?(ausfuehrlich|genauer)( bitte)?|(lange|ausfuehrliche|ganze) beschreibung)$/, 'wo'],
  [/^(inventar|rucksack|tasche|gepaeck|was habe ich( dabei)?|ausruestung)$/, 'inventar'],
  [/^(charakter|werte|meine werte|status|leben|lebenspunkte|wie geht es mir)$/, 'werte'],
  [/^(auftrag|auftraege|tagebuch|aufgabe|aufgaben|quest|quests|ziel|was (muss|soll) ich( hier| jetzt| eigentlich| denn| nochmal)*( tun| machen)?|was ist mein auftrag)$/, 'auftrag'],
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
