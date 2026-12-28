// Protokoll für die Fehlersuche. Es bleibt auf dem Gerät, bis der Spieler es selbst kopiert.
// Vorgelesene Texte stehen nur mit ihrer Länge drin, damit man es ohne Spoiler weitergeben kann.
const MAX = 500, SCHLUESSEL = 'hfe:protokoll';
let zeilen = [], sichern = null;
try { zeilen = JSON.parse(localStorage.getItem(SCHLUESSEL)) || []; } catch { /* dann eben leer */ }
const speichere = () => { clearTimeout(sichern); sichern = null; try { localStorage.setItem(SCHLUESSEL, JSON.stringify(zeilen)); } catch { /* voll oder gesperrt */ } };

export function log(art, ...was) {
  const d = new Date(), z = (n, l = 2) => String(n).padStart(l, '0');
  zeilen.push(`${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}.${z(d.getMilliseconds(), 3)} ${art}: ${was.filter((x) => x !== undefined && x !== '').join(' ')}`);
  if (zeilen.length > MAX) zeilen = zeilen.slice(-MAX);
  if (art.startsWith('!')) speichere(); else sichern ??= setTimeout(speichere, 1500);
}
export async function umgebung() {
  const n = navigator, l = [];
  const da = (x) => (x ? 'ja' : 'nein');
  l.push(`Version ${self.HFE?.version}, ${new Date().toISOString()}`, `Gerät: ${n.userAgent}`);
  l.push(`Homescreen: ${da(n.standalone || matchMedia('(display-mode: standalone)').matches)}, sichtbar: ${da(!document.hidden)}, online: ${da(n.onLine)}, sicher: ${da(isSecureContext)}, Sprache: ${n.language}, Bild: ${innerWidth}x${innerHeight}`);
  l.push(`Spracherkennung: ${da(globalThis.SpeechRecognition)} / webkit ${da(globalThis.webkitSpeechRecognition)}, Vorlesen: ${da(globalThis.speechSynthesis)}, Mikrofonzugriff: ${da(n.mediaDevices?.getUserMedia)}, Audiositzung: ${n.audioSession?.type ?? 'unbekannt'}`);
  const s = globalThis.speechSynthesis?.getVoices?.() || [], de = s.filter((x) => /^de\b/i.test(x.lang.replace('_', '-')));
  l.push(`Stimmen: ${s.length}, deutsch: ${de.map((x) => x.name).join(', ') || 'keine'}`);
  try { l.push(`Mikrofon-Erlaubnis: ${(await n.permissions.query({ name: 'microphone' })).state}`); } catch { l.push('Mikrofon-Erlaubnis: nicht abfragbar'); }
  return l;
}
export function protokolltext(kopf, einst) {
  const fehler = new Map();
  for (const z of zeilen) { const m = z.match(/^\S+ (!.*)$/); if (m) fehler.set(m[1], (fehler.get(m[1]) || 0) + 1); }
  return ['HFE-Protokoll', ...kopf, `Einstellungen: ${JSON.stringify(einst)}`, '', 'Auffällig:', ...([...fehler].map(([k, n]) => `${n} mal ${k}`)), ...(fehler.size ? [] : ['nichts']), '', 'Verlauf:', ...zeilen].join('\n');
}
addEventListener('error', (e) => log('!Programmfehler', e.message, `${e.filename?.split('/').at(-1)}:${e.lineno}`));
addEventListener('unhandledrejection', (e) => log('!Programmfehler', e.reason?.message || e.reason));
addEventListener('pagehide', speichere);
