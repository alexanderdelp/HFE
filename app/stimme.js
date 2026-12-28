// Vorlesen und Zuhören mit den eingebauten Schnittstellen des Browsers.
// Beide Teile fangen die bekannten Eigenheiten von iOS ab, damit die App nie stumm hängen bleibt.
const synth = globalThis.speechSynthesis;
const Erkennung = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;

export class Stimme {
  constructor(einst) { this.e = einst; this.lauf = 0; this.geht = Boolean(synth && globalThis.SpeechSynthesisUtterance); }
  stimmen() {
    if (!this.geht) return [];
    const guete = (s) => (/premium|enhanced|erweitert|natural|neural/i.test(s.name) ? 3 : 0) + (/anna|petra|markus|google|katja/i.test(s.name) ? 1 : 0) + (s.lang === 'de-DE' ? 1 : 0);
    return synth.getVoices().filter((s) => /^de\b/i.test(s.lang.replace('_', '-'))).sort((a, b) => guete(b) - guete(a));
  }
  // iOS spricht nur, wenn die erste Ausgabe direkt aus einem Tippen kommt.
  entsperre() { if (this.geht) { const u = new SpeechSynthesisUtterance(' '); u.volume = 0; synth.speak(u); } }
  // stuecke: [{ text, pause }]. onStueck(i) beim Beginn jedes Stücks. Ergebnis: true, wenn alles gesprochen wurde.
  async sprich(stuecke, onStueck) {
    const lauf = ++this.lauf;
    if (synth?.speaking || synth?.pending) { synth.cancel(); await warte(120); }
    for (let i = 0; i < stuecke.length; i++) {
      if (lauf !== this.lauf) return false;
      onStueck?.(i);
      for (const satz of teile(stuecke[i].text)) {
        await this.satz(satz, lauf);
        if (lauf !== this.lauf) return false;
      }
      if (i < stuecke.length - 1) await warte((stuecke[i].pause ?? 0) * 1000);
    }
    return lauf === this.lauf;
  }
  satz(text, lauf) {
    return new Promise((fertig) => {
      if (!this.geht) return fertig();
      const u = (this.aktuell = new SpeechSynthesisUtterance(text));
      u.lang = 'de-DE';
      u.rate = this.e.tempo;
      const s = this.stimmen();
      u.voice = s.find((x) => x.voiceURI === this.e.stimme) || s[0] || null;
      let zeit;
      const ende = () => { clearTimeout(zeit); fertig(); };
      // iOS meldet das Ende manchmal nicht. Nach großzügiger Zeit geht es trotzdem weiter.
      const wache = () => { if (lauf !== this.lauf) return ende(); if (synth.speaking) { zeit = setTimeout(wache, 1500); if (++runden > 12) { synth.cancel(); ende(); } } else ende(); };
      let runden = 0;
      zeit = setTimeout(wache, 3000 + (text.length * 95) / this.e.tempo);
      u.onend = u.onerror = ende;
      this.abbruch = ende;
      synth.speak(u);
    });
  }
  stopp() { this.lauf++; synth?.cancel(); this.abbruch?.(); }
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
  // Liefert { texte } bei Erfolg, { nichts: true } bei Stille, { aus: true } nach stopp(), { fehler } wenn es gar nicht geht.
  hoere(onZwischen) {
    this.stopp();
    return new Promise((fertig) => {
      const r = (this.r = new Erkennung());
      let ergebnis = null, erledigt = false, zeit;
      const ende = (x) => { if (erledigt) return; erledigt = true; clearTimeout(zeit); if (this.r === r) this.r = null; fertig(x); };
      Object.assign(r, { lang: 'de-DE', interimResults: true, continuous: false, maxAlternatives: 5 });
      this.beende = () => { ende({ aus: true }); try { r.abort(); } catch { /* lief nicht mehr */ } };
      let zwischen = '';
      r.onresult = (e) => {
        const letzte = e.results[e.results.length - 1];
        const davor = Array.from(e.results).slice(0, -1).map((x) => x[0].transcript).join(' ');
        zwischen = `${davor} ${letzte[0].transcript}`.trim();
        onZwischen?.(zwischen);
        // iOS liefert das Endergebnis teils nie: Nach kurzer Stille gilt das Zwischenergebnis.
        clearTimeout(zeit);
        zeit = setTimeout(() => { ende({ texte: [zwischen] }); try { r.stop(); } catch { /* egal */ } }, 1600);
        if (letzte.isFinal) { ergebnis = Array.from(letzte).map((a) => `${davor} ${a.transcript}`.trim()).filter(Boolean); ende({ texte: ergebnis }); try { r.stop(); } catch { /* egal */ } }
      };
      r.onerror = (e) => {
        if (e.error === 'no-speech' || e.error === 'aborted') return ende({ nichts: true });
        // Zwei verschiedene Ursachen: Safari verweigert der Seite das Mikrofon, oder iOS gibt die Spracherkennung nicht frei.
        const code = [e.error, e.message].filter(Boolean).join(', ');
        if (e.error === 'not-allowed') return ende({ fehler: 'Das Mikrofon ist für diese Seite nicht freigegeben.', gesperrt: true, code, hilfe: 'So gibst du das Mikrofon frei: Öffne in Safari das Seitenmenü neben der Adresse, dann Website-Einstellungen, und erlaube das Mikrofon. Lade die Seite danach neu.' });
        if (e.error === 'service-not-allowed') return ende({ fehler: 'Dein Gerät gibt die Spracherkennung nicht frei.', gesperrt: true, code, hilfe: 'Auf dem iPhone brauchst du dafür Siri und die Diktierfunktion. Schau in den Einstellungen unter Allgemein, Tastatur, ob „Diktierfunktion aktivieren“ an ist, und ob Siri eingeschaltet ist. Prüfe auch Datenschutz & Sicherheit, Spracherkennung. Lade die Seite danach neu.' });
        if (e.error === 'network') return ende({ fehler: 'Die Spracherkennung braucht gerade Internet.' });
        ende({ fehler: 'Das Mikrofon ist gerade nicht verfügbar.' });
      };
      r.onend = () => ende(zwischen ? { texte: [zwischen] } : { nichts: true });
      try { r.start(); } catch { ende({ fehler: 'Das Mikrofon ließ sich nicht starten.' }); }
    });
  }
  stopp() { this.beende?.(); this.beende = null; }
}
