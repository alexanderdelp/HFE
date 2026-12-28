// Vorlesen und Zuhören mit den eingebauten Schnittstellen des Browsers.
// Beide Teile fangen die bekannten Eigenheiten von iOS ab, damit die App nie stumm hängen bleibt.
import { log } from './protokoll.js';
import { schluessel } from './tonteile.js';
const synth = globalThis.speechSynthesis;
const Erkennung = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;

export class Stimme {
  // aufnahmen und spieler sind freiwillig. Ohne sie liest die eingebaute Stimme alles.
  constructor(einst, aufnahmen, spieler) { this.e = einst; this.aufnahmen = aufnahmen; this.spieler = spieler; this.lauf = 0; this.geht = Boolean(synth && globalThis.SpeechSynthesisUtterance); }
  stimmen() {
    if (!this.geht) return [];
    const guete = (s) => (/premium|enhanced|erweitert|natural|neural/i.test(s.name) ? 3 : 0) + (/anna|petra|markus|google|katja/i.test(s.name) ? 1 : 0) + (s.lang === 'de-DE' ? 1 : 0);
    return synth.getVoices().filter((s) => /^de\b/i.test(s.lang.replace('_', '-'))).sort((a, b) => guete(b) - guete(a));
  }
  // iOS spricht nur, wenn die erste Ausgabe direkt aus einem Tippen kommt.
  entsperre() { this.spieler?.entsperre(); if (this.geht) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } }
  // stuecke: [{ text, teile, pause }]. teile: derselbe Text in kleineren Stücken, etwa jede Möglichkeit einzeln. onStueck(i) beim Beginn jedes Stücks. Ergebnis: true, wenn alles gesprochen wurde.
  // bereit: wird abgewartet, bevor der erste Ton kommt, damit der Anfang nicht im Umschalten des Mikrofons untergeht.
  async sprich(stuecke, onStueck, bereit) {
    const lauf = ++this.lauf;
    await bereit?.();
    if (lauf !== this.lauf) return false;
    if (synth?.speaking || synth?.pending) { synth.cancel(); await warte(120); }
    const plan = stuecke.map((s) => { const l = (s.teile || [s.text]).flatMap((t) => this.aufnahmen?.plan(t) || [{ text: t, ids: null }]); return l.some((x) => x.ids) ? l : [{ text: s.text, ids: null }]; });
    if (!plan[0]?.[0].ids) await this.oeffneKanal(lauf);
    else if (this.e.vorlauf) { await this.spieler.spiele('app/vorlauf.mp3', { hoechstens: this.e.vorlauf }); if (lauf === this.lauf) log('Spieler', `Vorlauf ${this.e.vorlauf} s`); }
    for (let i = 0; i < stuecke.length; i++) {
      if (lauf !== this.lauf) return false;
      onStueck?.(i);
      for (const x of plan[i]) {
        await this.einheit(x, lauf);
        if (lauf !== this.lauf) return false;
      }
      if (i < stuecke.length - 1) await warte((stuecke[i].pause ?? 0) * 1000);
    }
    return lauf === this.lauf;
  }
  async einheit(x, lauf) {
    if (x.ids) {
      const l = await this.aufnahmen.bereit(x.ids);
      if (lauf !== this.lauf) return;
      if (!l) log('!Aufnahmen', 'nicht rechtzeitig geladen', x.ids.join(' '));
      for (let i = 0; i < (l?.length || 0); i++) {
        const wie = await this.spieler.spiele(l[i], { tempo: this.e.tempo });
        if (lauf !== this.lauf) return;
        if (wie === 'fehler') { l.length = 0; break; }
      }
      if (l?.length) return;
    } else if (this.aufnahmen?.an) log('Aufnahmen', 'fehlt für', schluessel(x.text), `${x.text.length} Zeichen`);
    for (const satz of teile(x.text)) { await this.satz(satz, lauf); if (lauf !== this.lauf) return; }
  }
  // CarPlay und Bluetooth öffnen den Tonkanal erst, wenn etwas gesprochen wird, und verschlucken dabei den Anfang.
  // Deshalb spricht die App erst fast lautlos, über denselben Weg wie danach den Text. Stille allein öffnet nichts.
  async oeffneKanal(lauf) {
    const ziel = (this.e.vorlauf ?? 1.6) * 1000, seit = Date.now();
    if (!this.geht || !ziel) return;
    for (let n = 0; n < 12 && lauf === this.lauf && Date.now() - seit < ziel; n++) {
      const a = Date.now();
      await this.satz('Moment.', lauf, 0.01);
      // Überspringt der Browser leise Sätze, wird die restliche Zeit einfach gewartet.
      if (Date.now() - a < 100) { await warte(Math.max(0, ziel - (Date.now() - seit))); break; }
    }
    if (lauf === this.lauf) log('Stimme', `Vorlauf ${((Date.now() - seit) / 1000).toFixed(1)} s`);
  }
  satz(text, lauf, laut = 1) {
    return new Promise((fertig) => {
      if (!this.geht) return fertig();
      const u = (this.aktuell = new SpeechSynthesisUtterance(text));
      u.lang = 'de-DE';
      u.rate = this.e.tempo;
      u.volume = laut;
      const s = this.stimmen();
      u.voice = s.find((x) => x.voiceURI === this.e.stimme) || s[0] || null;
      let zeit, offen = true, los = '';
      const seit = Date.now(), dauer = () => `${((Date.now() - seit) / 1000).toFixed(1)} s`;
      const ende = (wie) => { clearTimeout(zeit); if (offen) log(wie === 'fertig' || wie === 'gestoppt' ? 'Stimme' : '!Stimme', wie, wie === 'fertig' || wie === 'gestoppt' ? `${text.length} Zeichen, Beginn nach ${los || '?'}, fertig nach ${dauer()}, ${u.voice?.name || 'ohne Stimme'}` : ''); offen = false; fertig(); };
      // iOS meldet das Ende manchmal nicht. Nach großzügiger Zeit geht es trotzdem weiter.
      const wache = () => { if (lauf !== this.lauf) return ende('gestoppt'); if (synth.speaking) { zeit = setTimeout(wache, 1500); if (++runden > 12) { synth.cancel(); ende('hängt, abgebrochen'); } } else ende('hat das Ende nicht gemeldet'); };
      let runden = 0;
      zeit = setTimeout(wache, 3000 + (text.length * 95) / this.e.tempo);
      u.onstart = () => { los = dauer(); };
      u.onend = () => ende('fertig');
      u.onerror = (e) => ende(lauf !== this.lauf || /^(interrupted|canceled)$/.test(e?.error) ? 'gestoppt' : `Fehler ${e?.error || 'unbekannt'}`);
      this.abbruch = () => ende('gestoppt');
      synth.speak(u);
    });
  }
  stopp() { this.lauf++; this.spieler?.stopp(); synth?.cancel(); this.abbruch?.(); }
}

// Lange Sätze am Stück brechen manche Browser ab, deshalb wird an Satzgrenzen geteilt.
export function teile(text, max = 220) {
  const l = [];
  for (const s of text.match(/[^.!?…]+(?:[.!?…]+["“”»«]*|$)\s*/g) || [text]) {
    if (l.length && (l.at(-1) + s).length <= max) l[l.length - 1] += s; else l.push(s);
  }
  return l.map((s) => s.trim()).filter(Boolean);
}
const warte = (ms) => new Promise((r) => setTimeout(r, ms));

export class Ohr {
  constructor() { this.geht = Boolean(Erkennung); this.grund = this.geht ? '' : 'Dieser Browser hat keine Spracherkennung.'; }
  // Wartet, bis die letzte Aufnahme wirklich zu ist, und dann noch einen Augenblick.
  // iOS schaltet erst danach auf Wiedergabe um und spielt seinen Schlusston. Vorher Gesprochenes wäre nicht zu hören.
  async bereit() {
    const a = this.aufnahme;
    if (!a) return;
    const seit = Date.now();
    if (!a.zu) await Promise.race([a.ende, warte(Math.max(0, 2500 - (Date.now() - (a.fertig ?? Date.now()))))]);
    if (!a.zu) log('!Ohr', 'hat das Ende der Aufnahme nicht gemeldet');
    await warte(Math.max(0, 400 - (Date.now() - (a.zu ?? Date.now()))));
    if (this.aufnahme === a) this.aufnahme = null;
    if (Date.now() - seit > 20) log('Stimme', `wartet ${((Date.now() - seit) / 1000).toFixed(1)} s auf das Mikrofon`);
  }
  // Liefert { texte } bei Erfolg, { nichts: true } bei Stille, { aus: true } nach stopp(), { fehler } wenn es gar nicht geht.
  hoere(onZwischen, sprache = 'de-DE') {
    this.stopp();
    return new Promise((fertig) => {
      const r = (this.r = new Erkennung()), a = (this.aufnahme = {});
      a.ende = new Promise((f) => { a.schliesse = () => { a.zu ??= Date.now(); f(); }; });
      let ergebnis = null, erledigt = false, zeit, zuletzt = 'nichts', zwischen = '';
      const seit = Date.now(), dauer = () => `${((Date.now() - seit) / 1000).toFixed(1)} s`;
      const ende = (x) => { if (erledigt) return; erledigt = true; a.fertig = Date.now(); clearTimeout(zeit); clearTimeout(wache);
        log(x.fehler ? '!Ohr' : 'Ohr', x.fehler ? `${x.code || x.fehler} (${sprache}, zuletzt: ${zuletzt})` : x.texte ? `verstanden: ${x.texte.map((t) => `„${t}“`).join(' / ')}` : x.aus ? 'gestoppt' : `nichts gehört, zuletzt: ${zuletzt}`, x.fehler ? '' : dauer()); if (this.r === r) this.r = null; fertig(x); };
      Object.assign(r, { lang: sprache, interimResults: true, continuous: false, maxAlternatives: 5 });
      // Welche Stufe erreicht wird, zeigt, woran es liegt: start, audiostart, soundstart, speechstart.
      for (const n of ['start', 'audiostart', 'soundstart', 'speechstart', 'speechend', 'audioend', 'nomatch']) r['on' + n] = () => { zuletzt = n; log('Ohr', n, dauer()); };
      // Manche iOS-Versionen melden sich gar nicht mehr. Dann neu ansetzen, statt ewig zuzuhören.
      const wache = setTimeout(() => { if (zwischen) return; log('!Ohr', `meldet sich nicht (${sprache}, zuletzt: ${zuletzt})`); ende({ nichts: true }); try { r.abort(); } catch { /* egal */ } }, 25000);
      log('Ohr', 'Beginn', sprache);
      this.beende = () => { ende({ aus: true }); try { r.abort(); } catch { /* lief nicht mehr */ } };
      r.onresult = (e) => {
        const letzte = e.results[e.results.length - 1];
        const davor = Array.from(e.results).slice(0, -1).map((x) => x[0].transcript).join(' ');
        zwischen = `${davor} ${letzte[0].transcript}`.trim();
        onZwischen?.(zwischen);
        // iOS liefert das Endergebnis teils nie: Nach kurzer Stille gilt das Zwischenergebnis.
        clearTimeout(zeit);
        zeit = setTimeout(() => { ende({ texte: [zwischen] }); try { r.abort(); } catch { /* egal */ } }, 1600);
        if (letzte.isFinal) { ergebnis = Array.from(letzte).map((a) => `${davor} ${a.transcript}`.trim()).filter(Boolean); ende({ texte: ergebnis }); try { r.stop(); } catch { /* egal */ } }
      };
      r.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return ende({ nichts: true });
        // Zwei verschiedene Ursachen: Safari verweigert der Seite das Mikrofon, oder iOS gibt die Spracherkennung nicht frei.
        const code = [e.error, e.message].filter(Boolean).join(', ');
        if (e.error === 'not-allowed') return ende({ fehler: 'Das Mikrofon ist für diese Seite nicht freigegeben.', gesperrt: true, code, hilfe: 'So gibst du das Mikrofon frei: Öffne in Safari das Seitenmenü neben der Adresse, dann Website-Einstellungen, und erlaube das Mikrofon. Lade die Seite danach neu.' });
        if (e.error === 'service-not-allowed') return ende({ fehler: 'Dein Gerät gibt die Spracherkennung nicht frei.', gesperrt: true, code, hilfe: 'Auf dem iPhone brauchst du dafür Siri und die Diktierfunktion. Schau in den Einstellungen unter Allgemein, Tastatur, ob „Diktierfunktion aktivieren“ an ist, und ob Siri eingeschaltet ist. Prüfe auch Datenschutz & Sicherheit, Spracherkennung. Lade die Seite danach neu.' });
        if (e.error === 'network') return ende({ fehler: 'Die Spracherkennung braucht gerade Internet.' });
        ende({ fehler: 'Das Mikrofon ist gerade nicht verfügbar.', code: [e.error, e.message].filter(Boolean).join(', ') });
      };
      r.onend = () => { a.schliesse(); log('Ohr', 'Aufnahme zu', dauer()); ende(zwischen ? { texte: [zwischen] } : { nichts: true }); };
      try { r.start(); } catch (e) { a.schliesse(); ende({ fehler: 'Das Mikrofon ließ sich nicht starten.', code: `${e.name}: ${e.message}` }); }
    });
  }
  stopp() { this.beende?.(); this.beende = null; }
}
