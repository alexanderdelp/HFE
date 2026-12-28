// Aufgenommene Stimmen: weiß, welche Aufnahme zu welchem Text gehört, und lädt sie im Voraus aufs Gerät.
// Die Welt wird immer geladen, ein Abenteuer erst, wenn es beginnt. Ist es vorbei, wird sein Platz wieder frei.
import { log } from './protokoll.js';
import { schluessel, saetze, klauseln } from './tonteile.js';

const LAGER = 'ton-1', GLEICHZEITIG = 4;
export class Aufnahmen {
  constructor(einst) { this.e = einst; this.karte = {}; this.offen = []; this.da = new Set(); this.soll = []; this.gesamt = 0; this.laufend = new Map(); this.arbeiter = 0; }
  get an() { return this.gesamt > 0 && this.e.aufnahmen !== false; }
  // Fehlt die Liste, hat das Spiel keine Aufnahmen und die eingebaute Stimme liest vor.
  async lade(spiel) {
    this.karte = {}; this.offen = []; this.soll = []; this.gesamt = 0; this.da = new Set(); this.basis = []; this.pakete = {}; this.lage = null;
    if (!self.HFE.dateien.includes(`ton/${spiel}.json`)) return;
    try {
      const { texte, laden, pakete = {} } = await (await fetch(`ton/${spiel}.json`)).json(), alle = new Set([laden, ...Object.values(pakete)].flat());
      this.karte = texte; this.basis = laden; this.pakete = pakete; this.gesamt = alle.size;
      this.lager = await globalThis.caches?.open(LAGER);
      for (const k of (await this.lager?.keys()) || []) {
        const id = k.url.split('/').at(-1).slice(0, -4);
        if (alle.has(id)) this.da.add(id); else this.lager.delete(k);
      }
    } catch (e) { log('!Aufnahmen', 'Liste nicht geladen', e.message); }
  }
  // abenteuer: { modul: 'laeuft' | 'fertig' } aus dem Spielstand
  passeAn(abenteuer) {
    const lage = JSON.stringify(abenteuer), start = this.lage === null;
    if (!this.gesamt || lage === this.lage) return;
    this.lage = lage;
    const mit = (wie) => Object.keys(this.pakete).filter((m) => abenteuer[m] === wie);
    this.soll = [...new Set([...mit('laeuft').flatMap((m) => this.pakete[m]), ...this.basis])];
    this.offen = this.soll.filter((id) => !this.da.has(id));
    // Nicht mitten im Spiel aufräumen, die letzten Sätze sind vielleicht noch zu hören.
    if (start) for (const id of mit('fertig').flatMap((m) => this.pakete[m])) if (this.da.delete(id)) this.lager?.delete(`ton/${id}.mp3`);
    log('Aufnahmen', `${this.geladen} von ${this.soll.length} auf dem Gerät`, mit('laeuft').join(', ') || 'nur Welt');
    this.arbeite();
  }
  get geladen() { return this.soll.filter((id) => this.da.has(id)).length; }
  // Teilt einen Text in Einheiten { text, ids }. ids ist null, wenn es keine Aufnahme gibt.
  plan(text) {
    const eins = (t) => { const ids = this.karte[schluessel(t)]; return ids ? { text: t, ids } : null; };
    if (!this.an) return [{ text, ids: null }];
    const ganz = eins(text);
    if (ganz) return [ganz];
    const l = saetze(text).flatMap((s) => { const e = eins(s); if (e) return [e]; const k = klauseln(s).map(eins); return k.length && k.every(Boolean) ? k : [{ text: s, ids: null }]; });
    return l.some((x) => x.ids) ? l : [{ text, ids: null }];
  }
  // Was gleich gebraucht werden könnte, kommt zuerst dran.
  vorrang(texte) {
    if (!this.an) return;
    const zuerst = new Set(texte.flatMap((t) => this.plan(t)).flatMap((x) => x.ids || []).filter((id) => !this.da.has(id)));
    if (zuerst.size) this.offen = [...zuerst, ...this.offen.filter((id) => !zuerst.has(id))];
    this.arbeite();
  }
  arbeite() {
    if (!this.an) return;
    while (this.arbeiter < GLEICHZEITIG && this.offen.length) {
      this.arbeiter++;
      (async () => {
        let fehler = 0;
        for (let id; this.an && (id = this.offen.shift());) {
          if (this.da.has(id)) continue;
          if (await this.hole(id)) fehler = 0; else { this.offen.push(id); if (++fehler > 3) break; await new Promise((r) => setTimeout(r, 1500 * fehler)); }
          this.onStand?.();
        }
        this.arbeiter--;
        if (!this.offen.length && !this.arbeiter) log('Aufnahmen', `${this.geladen} von ${this.soll.length} geladen`);
        // Funkloch: später von selbst weiter.
        else if (fehler) { clearTimeout(this.spaeter); this.spaeter = setTimeout(() => this.arbeite(), 20000); }
      })();
    }
  }
  hole(id) {
    if (this.laufend.has(id)) return this.laufend.get(id);
    const p = (async () => {
      const url = `ton/${id}.mp3`;
      try {
        let a = await this.lager?.match(url);
        if (!a) {
          a = await fetch(url);
          if (!a.ok) throw new Error(String(a.status));
          await this.lager?.put(url, a.clone()).catch((e) => log('!Aufnahmen', 'nicht gespeichert', e.name));
        }
        const b = await a.blob();
        this.da.add(id);
        return new Blob([b], { type: 'audio/mpeg' });
      } catch { return null; } finally { this.laufend.delete(id); }
    })();
    this.laufend.set(id, p);
    return p;
  }
  // Alle Aufnahmen einer Einheit oder null, wenn es zu lange dauert. Dann liest die eingebaute Stimme.
  async bereit(ids, ms = 4000) {
    const l = await Promise.race([Promise.all(ids.map((id) => this.hole(id))), new Promise((r) => setTimeout(r, ms, null))]);
    return l?.every(Boolean) ? l : null;
  }
}

// Spielt Aufnahmen über ein einziges Audio-Element. iOS erlaubt das ohne Tippen nur, wenn genau dieses Element einmal angetippt wurde.
export class Spieler {
  constructor() { this.ton = new Audio(); this.ton.preload = 'auto'; this.lauf = 0; }
  entsperre() { this.ton.src = 'app/vorlauf.mp3'; this.ton.play().then(() => { if (!this.laeuft) this.ton.pause(); }).catch((e) => log('!Spieler', 'nicht freigegeben', e.name)); }
  // Ergebnis: 'fertig', 'gestoppt' oder 'fehler'. hoechstens: nach so vielen Sekunden gilt es als fertig (für den Vorlauf).
  spiele(quelle, { tempo = 1, hoechstens } = {}) {
    this.stopp();
    const t = this.ton, url = typeof quelle === 'string' ? quelle : URL.createObjectURL(quelle);
    return new Promise((fertig) => {
      let offen = true, wache, versuche = 0;
      const ende = (wie, was = '') => {
        if (!offen) return;
        offen = false; this.laeuft = null; clearTimeout(wache);
        t.onended = t.onerror = t.onpause = t.onplaying = null;
        if (wie !== 'fertig' || hoechstens) t.pause();
        if (typeof quelle !== 'string') URL.revokeObjectURL(url);
        if (wie === 'fehler') log('!Spieler', was);
        fertig(wie);
      };
      const los = () => t.play().catch((e) => { if (offen && e.name !== 'AbortError') ende('fehler', `${e.name}: ${e.message}`); });
      this.laeuft = ende;
      t.onended = () => ende('fertig');
      t.onerror = () => ende('fehler', `Datei nicht abspielbar (${t.error?.code})`);
      // Läuft nichts mehr weiter, geht es trotzdem irgendwann voran.
      wache = setTimeout(() => ende('fehler', 'fängt nicht an'), 5000);
      t.onplaying = () => { clearTimeout(wache); const rest = hoechstens ?? ((Number.isFinite(t.duration) ? t.duration : 60) - t.currentTime) / tempo + 4; wache = setTimeout(() => (hoechstens ? ende('fertig') : ende('fehler', 'meldet kein Ende')), rest * 1000); };
      // Ansage des Navis oder Anruf: iOS hält den Ton an. Danach geht es weiter.
      t.onpause = () => { if (!offen || t.ended) return; clearTimeout(wache); log('!Spieler', 'angehalten'); if (++versuche > 5) return ende('fehler', 'bleibt angehalten'); wache = setTimeout(los, 1500); };
      t.src = url;
      t.defaultPlaybackRate = t.playbackRate = tempo;
      los();
    });
  }
  stopp() { this.laeuft?.('gestoppt'); }
}
