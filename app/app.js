// Darstellung: verbindet den Kern (engine/) mit Bildschirm, Stimme und Mikrofon.
import yaml from '../vendor/js-yaml.mjs';
import { baueWelt } from '../engine/lader.js';
import { Spiel, neuerZustand, STAND_VERSION } from '../engine/spiel.js';
import { falte } from '../engine/wortschatz.js';
import { Stimme, Ohr } from './stimme.js';
import { Aufnahmen, Spieler } from './aufnahmen.js';
import { ZAHL } from './tonteile.js';
import { log, umgebung, protokolltext } from './protokoll.js';

const $ = (id) => document.getElementById(id);
const speicher = {
  lies(k) { try { return JSON.parse(localStorage.getItem('hfe:' + k)); } catch { return null; } },
  schreib(k, v) { try { localStorage.setItem('hfe:' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const einst = { text: false, vorlesen: true, freihand: true, haeppchen: false, ton: true, tempo: 1, pause: 0.75, vorlauf: 1.6, stimme: '', aufnahmen: true, ...speicher.lies('einstellungen') };
delete einst['nachlauf']; // hieß bis zur vorigen Version so
const aufnahmen = new Aufnahmen(einst), stimme = new Stimme(einst, aufnahmen, new Spieler()), ohr = new Ohr();
let spiel = null, aktuell = null, warteschlange = [], lage = 'still', leer = 0, neuBestaetigen = false, gesperrt = false, tonwerk = null, wach = null;

// ---------- Laden ----------
async function hole(pfad) {
  const a = await fetch(pfad);
  if (!a.ok) throw new Error(`${pfad}: ${a.status}`);
  return a.text();
}
async function ladeWelt(s) {
  const dateien = self.HFE.dateien;
  const module = await Promise.all(s.module.map(async (m) => ({
    id: m,
    dokumente: await Promise.all(dateien.filter((d) => d.startsWith(`content/${m}/`) && d.endsWith('.yaml')).map(async (d) => ({ datei: d, inhalt: yaml.load(await hole(d)) }))),
  })));
  const welt = baueWelt(module);
  if (welt.fehler.length) console.warn(welt.fehler);
  return welt;
}
async function start() {
  $('version').textContent = 'Version ' + self.HFE.version;
  try {
    const { spiele } = yaml.load(await hole('content/spiele.yaml'));
    $('startinfo').textContent = spiele.length > 1 ? 'Was möchtest du spielen?' : spiele[0].titel;
    $('spiele').replaceChildren(...spiele.flatMap((s) => {
      const alt = stand(s), k = (text, neu, haupt) => { const b = document.createElement('button'); b.textContent = text; if (haupt) b.className = 'haupt'; b.onclick = () => los(s, neu); return b; };
      const name = spiele.length > 1 ? s.titel + ': ' : '';
      return alt ? [k(name + 'Weiterspielen', false, true)] : [k(name + 'Spiel beginnen', true, true)];
    }));
  } catch (e) {
    $('startinfo').textContent = 'Das Spiel konnte nicht geladen werden. Prüfe die Verbindung und öffne die Seite neu.';
    console.error(e);
  }
}
const stand = (s) => { const z = speicher.lies('stand:' + s.id); return z?.version === STAND_VERSION ? z : null; };

async function los(s, neu) {
  // Muss vor dem ersten await stehen, sonst bleibt iOS stumm.
  stimme.entsperre();
  try { tonwerk ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); tonwerk.onstatechange = () => log(tonwerk.state === 'running' ? 'Ton' : '!Ton', tonwerk.state); tonwerk.resume(); } catch { /* ohne Ton */ }
  $('startinfo').textContent = 'Einen Moment …';
  aktuell = s;
  log('Spiel', s.id, neu ? 'neu' : 'fortgesetzt');
  const [welt] = await Promise.all([ladeWelt(s), aufnahmen.lade(s.id)]), z = neu ? null : stand(s);
  spiel = new Spiel(welt, z || neuerZustand(welt));
  $('start').hidden = true;
  $('spiel').hidden = false;
  $('verlauf').replaceChildren();
  bleibWach();
  navigator.storage?.persist?.().catch(() => {});
  zeige(z ? spiel.setzeFort() : spiel.beginne());
}

// ---------- Eingaben ----------
// roh: Text oder Liste von Hör-Alternativen
function eingabe(roh) {
  const texte = [].concat(roh).filter((t) => t.trim());
  if (!texte.length || !spiel) return;
  leer = 0;
  $('gehoert').textContent = `„${texte[0]}“`;
  if (appBefehl(texte[0])) return;
  const rest = warteschlange;
  warteschlange = [];
  if (rest.length && /^(weiter|ja|okay|ok|und|mehr)$/.test(falte(texte[0]))) return lies(rest);
  ich(texte[0]);
  const vor = spiel.z.unklar, aus = spiel.eingabe(texte);
  log(spiel.z.unklar > vor ? '!Eingabe' : 'Eingabe', `„${texte[0]}“`, spiel.z.unklar > vor ? 'nicht verstanden' : `${aus.length} Teile`);
  zeige(aus);
}
function tue(aktion, label) { log('Knopf', label || aktion.name || aktion.typ); if (label) ich(label); warteschlange = []; zeige(spiel.tue(aktion)); }

// Befehle, die nur die Bedienung betreffen.
function appBefehl(t) {
  const f = falte(t);
  if (neuBestaetigen) { neuBestaetigen = false; if (/^(ja|klar|sicher)\b/.test(f)) { neuesSpiel(); return true; } meldung('Gut, alles bleibt, wie es ist.'); return true; }
  if (/^(stopp|stop|pause|ruhe|sei still|moment|warte)( mal)?( bitte)?$/.test(f)) { ruhe(); $('gehoert').textContent = 'Pause. Tippe auf Sprechen, wenn es weitergeht.'; return true; }
  if (/^(sprich |lies )?(bitte )?(etwas )?(langsamer|schneller)( bitte)?$/.test(f)) { stelle('tempo', Math.min(1.5, Math.max(0.7, einst.tempo + (f.includes('schneller') ? 0.1 : -0.1)))); meldung(f.includes('schneller') ? 'Ich spreche schneller.' : 'Ich spreche langsamer.'); return true; }
  // Freihändig, denn im Auto greift niemand ins Menü.
  if (/^(bitte )?(etwas |noch )?(laenger|kuerzer) warten( bitte)?$|^(bitte )?warte (bitte |etwas |noch )?(laenger|kuerzer)( bitte)?$/.test(f)) {
    stelle('vorlauf', Math.round(Math.min(5, Math.max(0, einst.vorlauf + (f.includes('laenger') ? 0.4 : -0.4))) * 10) / 10);
    meldung(`Der Vorlauf vor dem Vorlesen ist jetzt ${String(einst.vorlauf).replace('.', ',')} Sekunden lang.`);
    return true;
  }
  if (/^(neue|alte|eingebaute|aufgenommene) stimmen?$/.test(f)) { const an = /^(neue|aufg)/.test(f); stelle('aufnahmen', an); aufnahmen.arbeite(); meldung(an ? 'Ich benutze die neuen Stimmen.' : 'Ich benutze die eingebaute Stimme.'); return true; }
  if (/^haeppchen (an|aus)$/.test(f)) { stelle('haeppchen', f.endsWith('an')); meldung(`Häppchen sind ${f.endsWith('an') ? 'an' : 'aus'}.`); return true; }
  if (/^(neues spiel|neu starten|von vorn(e)?( anfangen)?)$/.test(f)) { neuBestaetigen = true; meldung('Willst du wirklich von vorn beginnen? Dein Spielstand geht verloren. Sag ja oder nein.'); return true; }
  return false;
}
function meldung(text) { schreibe(text); $('gehoert').textContent = text; lies([{ text }]); }
function neuesSpiel() { ruhe(); spiel = new Spiel(spiel.welt, neuerZustand(spiel.welt)); $('verlauf').replaceChildren(); zeige(spiel.beginne()); }

// ---------- Anzeigen ----------
function schreibe(text, klasse) {
  const p = document.createElement('p');
  p.textContent = text;
  if (klasse) p.className = klasse;
  $('verlauf').append(p);
  return p;
}
function ich(text) {
  for (const p of $('verlauf').querySelectorAll('p:not(.ich)')) p.classList.add('alt');
  const v = $('verlauf');
  while (v.children.length > 120) v.firstChild.remove();
  schreibe(text, 'ich');
}
// Was von einem Element zu hören ist, in den Stücken, in denen es aufgenommen wurde.
const gesprochen = (x) => (x.art === 'kampf' ? [] : x.art === 'optionen' ? x.liste.flatMap((o) => [`${ZAHL[o.nr] || o.nr}:`, `${o.text}.`]) : [x.art === 'ort' ? x.text + '.' : x.text]);
// Spielt jede Möglichkeit einmal im Verborgenen durch, damit deren Aufnahmen schon da sind, wenn man sie wählt.
function schaueVoraus() {
  clearTimeout(vorausZeit);
  if (!aufnahmen.an) return;
  vorausZeit = setTimeout(() => {
    const a = spiel.ansicht(), kopie = JSON.stringify(spiel.z), texte = [];
    for (const o of [...a.optionen, ...a.tippen]) try { texte.push(...new Spiel(spiel.welt, JSON.parse(kopie)).tue(o.aktion).flatMap(gesprochen)); } catch { /* dann eben ohne */ }
    aufnahmen.vorrang(texte);
  }, 200);
}
let vorausZeit;
function zeige(aus) {
  speicher.schreib('stand:' + aktuell.id, spiel.z);
  const a = spiel.ansicht(), stuecke = [];
  let erster = null;
  for (const x of aus) {
    if (x.art === 'ort') { if (x.bild) bild(a); stuecke.push({ text: x.text + '.', pause: 0.3 }); continue; }
    if (x.art === 'kampf') continue;
    if (x.art === 'optionen') { stuecke.push({ text: x.liste.map((o) => `${ZAHL[o.nr] || o.nr}: ${o.text}.`).join(' '), teile: gesprochen(x), wahl: true }); continue; }
    const p = schreibe(x.text);
    erster ??= p;
    stuecke.push({ text: x.text, p, pause: x.art === 'text' ? einst.pause : 0.2, wahl: x.art !== 'text' });
  }
  $('ort').textContent = spiel.z.frage?.fest && !spiel.z.zuege ? 'Dein Held' : a.kampf ? `Kampf: ${a.kampf.name}` : a.ort.name;
  $('leben').textContent = `${a.held.leben} von ${a.held.max} Leben, Stufe ${a.held.stufe}`;
  waehlbar(aus.find((x) => x.art === 'optionen'), a);
  (erster || $('verlauf').lastElementChild)?.scrollIntoView({ block: 'start', behavior: 'smooth' });
  aufnahmen.passeAn(spiel.z.abenteuer);
  aufnahmen.vorrang(aus.flatMap(gesprochen));
  lies(stuecke);
  schaueVoraus();
}
function waehlbar(o, a) {
  const knopf = (label, aktion, nr) => {
    const b = document.createElement('button');
    const s = document.createElement('span');
    s.textContent = label; // zu lange Beschriftungen enden mit "…"
    if (nr) { b.className = 'nr'; const n = document.createElement('b'); n.textContent = nr; b.append(n, s); } else { b.className = 'leise'; b.append(s); }
    b.onclick = () => tue(aktion, label);
    return b;
  };
  // Alle Knöpfe sollen ohne Scrollen passen, deshalb richtet sich die Zahl der Spalten nach ihrer Menge.
  const n = a.optionen.length + a.tippen.length;
  $('wahl').style.setProperty('--quer', n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : 4);
  $('wahl').style.setProperty('--hoch', n <= 5 ? 1 : 2);
  $('wahl').dataset.viel = n > 6 ? 'ja' : 'nein';
  $('wahl').replaceChildren(...a.optionen.map((x) => knopf(x.label, x.aktion, x.nr)), ...a.tippen.map((x) => knopf(x.label, x.aktion)));
  $('wahl').scrollTop = 0;
}
function bild(a) {
  const f = document.createElement('figure'), i = document.createElement('img');
  i.src = `content/${a.ort.modul}/${a.ort.bild}`;
  i.alt = a.ort.name;
  f.append(i, ...a.ort.bereiche.map((b) => {
    const k = document.createElement('button'), [x, y, w, h] = b.form;
    Object.assign(k.style, { left: x + '%', top: y + '%', width: w + '%', height: h + '%' });
    k.setAttribute('aria-label', b.label);
    k.onclick = () => tue(b.aktion, b.label);
    return k;
  }));
  $('verlauf').append(f);
}

// ---------- Vorlesen und Zuhören ----------
function setzeLage(l) {
  lage = l;
  $('mikro').dataset.lage = l;
  $('mikrotext').textContent = { still: ohr.geht ? 'Sprechen' : 'Eingeben', spricht: 'Unterbrechen', hoert: 'Ich höre zu', weiter: 'Weiter' }[l];
}
async function lies(stuecke) {
  ohr.stopp();
  // Häppchen: nach jedem Absatz warten, die Auswahl am Ende gehört zum letzten Absatz.
  let teil = stuecke;
  warteschlange = [];
  if (einst.haeppchen) {
    const i = stuecke.findIndex((s) => s.p && !s.wahl);
    if (i >= 0 && stuecke.slice(i + 1).some((s) => !s.wahl)) { teil = stuecke.slice(0, i + 1); warteschlange = stuecke.slice(i + 1); }
  }
  if (einst.vorlesen && stimme.geht) {
    setzeLage('spricht');
    const ganz = await stimme.sprich(teil, (i) => {
      document.querySelector('.jetzt')?.classList.remove('jetzt');
      teil[i].p?.classList.add('jetzt');
      if (i > 0) teil[i].p?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, () => ohr.bereit());
    if (!ganz) return;
    document.querySelector('.jetzt')?.classList.remove('jetzt');
  }
  setzeLage(warteschlange.length ? 'weiter' : 'still');
  if (warteschlange.length) $('gehoert').textContent = 'Sag „weiter“, wenn du bereit bist.';
  if (einst.vorlesen && einst.freihand && ohr.geht && !gesperrt && !document.hidden && !$('menue').open && $('zeile').hidden) hoere();
}
async function hoere() {
  stimme.stopp();
  document.querySelector('.jetzt')?.classList.remove('jetzt');
  if (!ohr.geht) return tippen(true);
  if (einst.ton) piep();
  setzeLage('hoert');
  const e = await ohr.hoere((t) => { $('gehoert').textContent = t; });
  if (e.aus) return;
  if (!e.fehler) gesperrt = false;
  setzeLage(warteschlange.length ? 'weiter' : 'still');
  if (e.texte) return eingabe(e.texte);
  if (e.nichts) {
    // Unterwegs braucht man Zeit zum Nachdenken: ein paar Mal neu ansetzen, dann Ruhe geben.
    if (einst.freihand && ++leer < 6 && !document.hidden) return setTimeout(() => { if (lage !== 'spricht' && lage !== 'hoert') hoere(); }, 250);
    leer = 0;
    $('gehoert').textContent = 'Ich höre gerade nicht zu. Tippe auf Sprechen.';
    return;
  }
  $('gehoert').textContent = e.fehler + ' Tippe auf Sprechen, um es noch einmal zu versuchen, oder auf Tippen.';
  if (!e.gesperrt) return;
  // Nicht von selbst weiter versuchen. Ein Tippen auf Sprechen probiert es aber jederzeit neu.
  $('gehoert').textContent = `${e.fehler} Tippe auf Sprechen, um es noch einmal zu versuchen. Hilfe steht im Menü. (Meldung: ${e.code})`;
  if (gesperrt !== e.code) { ohr.grund = `${e.fehler} ${e.hilfe} (Meldung: ${e.code})`; }
  gesperrt = e.code;
}
function ruhe() { stimme.stopp(); ohr.stopp(); document.querySelector('.jetzt')?.classList.remove('jetzt'); setzeLage(warteschlange.length ? 'weiter' : 'still'); }
function piep() {
  if (!tonwerk || tonwerk.state !== 'running') return;
  const o = tonwerk.createOscillator(), g = tonwerk.createGain(), t = tonwerk.currentTime;
  o.frequency.value = 660;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
  o.connect(g).connect(tonwerk.destination);
  o.start(t); o.stop(t + 0.18);
}
async function bleibWach() { try { wach = await navigator.wakeLock?.request('screen'); } catch { /* nicht erlaubt */ } }

$('mikro').onclick = () => {
  leer = 0;
  if (lage === 'hoert') return ruhe();
  if (lage === 'weiter') return lies(warteschlange);
  hoere();
};
$('nochmal').onclick = () => { warteschlange = []; zeige(spiel.tue({ typ: 'meta', name: 'nochmal' })); };
function tippen(auf = $('zeile').hidden) { $('zeile').hidden = !auf; if (auf) { ruhe(); $('text').focus(); } else $('text').blur(); }
$('tippen').onclick = () => tippen();
$('zeile').onsubmit = (e) => { e.preventDefault(); const t = $('text').value; $('text').value = ''; eingabe(t); };
document.addEventListener('visibilitychange', () => { log('Seite', document.hidden ? 'im Hintergrund' : 'sichtbar'); if (!spiel) return; if (document.hidden) ruhe(); else bleibWach(); });

// ---------- Menü ----------
function stelle(k, v) { einst[k] = v; speicher.schreib('einstellungen', einst); zeigeEinstellungen(); }
function zeigeEinstellungen() {
  // Ohne Vorlesen muss der Text zu sehen sein, sonst bekommt man gar nichts mit.
  document.body.dataset.text = einst.text || !einst.vorlesen || !stimme.geht ? 'an' : 'aus';
  for (const k of ['text', 'vorlesen', 'freihand', 'haeppchen', 'ton']) $('e-' + k).checked = einst[k];
  $('e-tempo').value = einst.tempo; $('a-tempo').textContent = Math.round(einst.tempo * 100) + ' %';
  $('e-pause').value = einst.pause; $('a-pause').textContent = String(einst.pause).replace('.', ',') + ' s';
  $('e-vorlauf').value = einst.vorlauf; $('a-vorlauf').textContent = String(einst.vorlauf).replace('.', ',') + ' s';
  $('e-aufnahmen').checked = einst.aufnahmen;
  zeigeAufnahmen();
  const s = stimme.stimmen();
  $('e-stimme').replaceChildren(...(s.length ? s : [{ name: 'Standardstimme', voiceURI: '' }]).map((x) => new Option(x.name, x.voiceURI, false, x.voiceURI === einst.stimme)));
  $('mikroinfo').textContent = ohr.geht && !gesperrt ? '' : ohr.grund + ' Tippen und das Mikrofon der Tastatur gehen trotzdem.';
}
for (const k of ['text', 'vorlesen', 'freihand', 'haeppchen', 'ton']) $('e-' + k).onchange = (e) => { stelle(k, e.target.checked); if (k === 'text') $('verlauf').lastElementChild?.scrollIntoView({ block: 'end' }); };
function zeigeAufnahmen() {
  const { gesamt, soll, geladen } = aufnahmen;
  $('tonstand').textContent = !gesamt ? (spiel ? 'Für dieses Spiel gibt es keine Aufnahmen.' : '') : (geladen >= soll.length ? 'Alles, was du gerade brauchst, ist auf dem Gerät.' : `${Math.floor((geladen / soll.length) * 100)} % sind geladen, der Rest kommt beim Spielen.`) + ' Die Stimmen eines Abenteuers werden geladen, sobald du es beginnst, und danach wieder gelöscht.';
}
aufnahmen.onStand = () => { if ($('menue').open) zeigeAufnahmen(); };
$('e-aufnahmen').onchange = (e) => { stelle('aufnahmen', e.target.checked); aufnahmen.arbeite(); };
for (const k of ['tempo', 'pause', 'vorlauf']) $('e-' + k).oninput = (e) => stelle(k, Number(e.target.value));
$('e-stimme').onchange = (e) => { stelle('stimme', e.target.value); stimme.sprich([{ text: 'So klinge ich.' }]); };
if (stimme.geht) speechSynthesis.addEventListener?.('voiceschanged', zeigeEinstellungen);
$('menueauf').onclick = () => { ruhe(); zeigeEinstellungen(); $('stand').value = btoa(unescape(encodeURIComponent(JSON.stringify(spiel.z)))); $('standinfo').textContent = $('protokollinfo').textContent = ''; zeigeProtokoll(); $('neu').textContent = 'Neues Spiel'; $('menue').showModal(); };
$('zu').onclick = () => $('menue').close();
$('menue').onclose = () => { stimme.stopp(); ohr.stopp(); };
$('neu').onclick = (e) => { if (e.target.textContent !== 'Wirklich neu?') { e.target.textContent = 'Wirklich neu?'; return; } $('menue').close(); neuesSpiel(); };
$('standkopieren').onclick = async () => { try { await navigator.clipboard.writeText($('stand').value); $('standinfo').textContent = 'Kopiert.'; } catch { $('stand').select(); $('standinfo').textContent = 'Bitte von Hand kopieren.'; } };
// ---------- Protokoll ----------
let kopf = [];
async function zeigeProtokoll() { kopf = await umgebung(); $('protokoll').value = protokolltext(kopf, einst); }
$('protokollkopieren').onclick = async () => {
  $('protokoll').value = protokolltext(kopf, einst);
  try { await navigator.clipboard.writeText($('protokoll').value); $('protokollinfo').textContent = 'Kopiert. Füge es jetzt in den Chat ein.'; } catch { $('protokoll').hidden = false; $('protokoll').select(); $('protokollinfo').textContent = 'Bitte von Hand kopieren.'; }
};
// Prüft jede Stufe einzeln: Erkennung auf Deutsch, bei Fehler auf Englisch, zuletzt das Mikrofon selbst.
$('sprachtest').onclick = async () => {
  const sage = (t) => { $('protokollinfo').textContent = t; };
  stimme.stopp();
  log('Test', 'Beginn');
  if (!ohr.geht) { log('!Test', 'keine Spracherkennung im Browser'); sage('Dieser Browser hat keine Spracherkennung.'); return zeigeProtokoll(); }
  sage('Sag jetzt einen kurzen Satz.');
  let e = await ohr.hoere((t) => sage(`Ich höre: ${t}`)), text = e.texte ? `Verstanden: „${e.texte[0]}“. Die Spracherkennung geht.` : e.nichts ? 'Die Erkennung läuft, hat aber nichts gehört.' : `Fehler: ${e.code || e.fehler || 'abgebrochen'}.`;
  if (e.texte) gesperrt = false;
  if (e.fehler) { e = await ohr.hoere(null, 'en-US'); log('Test', 'Englisch', e.fehler ? 'geht auch nicht' : 'geht'); }
  sage(text + ' Jetzt prüfe ich noch das Mikrofon selbst.');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: true });
    log('Test', 'Mikrofon geht:', s.getAudioTracks().map((x) => `${x.label || 'ohne Namen'}${x.muted ? ', stumm' : ''}`).join(', '));
    s.getTracks().forEach((x) => x.stop());
    text += ' Das Mikrofon selbst ist erreichbar.';
  } catch (f) { log('!Test', 'Mikrofon', f.name, f.message); text += ` Das Mikrofon ist gesperrt (${f.name}).`; }
  sage(text + ' Du kannst jetzt das Protokoll kopieren.');
  zeigeProtokoll();
};
$('standladen').onclick = () => {
  try {
    const z = JSON.parse(decodeURIComponent(escape(atob($('stand').value.trim()))));
    if (z.version !== STAND_VERSION || !z.held) throw new Error('fremd');
    spiel = new Spiel(spiel.welt, z);
    $('menue').close(); $('verlauf').replaceChildren(); zeige(spiel.setzeFort());
  } catch { $('standinfo').textContent = 'Das ist kein gültiger Spielstand.'; }
};

if ('serviceWorker' in navigator) {
  const hatte = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
  // Neue Version: vor Spielbeginn sofort übernehmen, sonst beim nächsten Start.
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hatte && !spiel) location.reload(); });
}
zeigeEinstellungen();
log('Seite', 'geladen, Version', self.HFE.version);
setzeLage('still');
start();
