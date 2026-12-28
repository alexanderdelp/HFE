// Prüft das Abspielen der Aufnahmen in Chromium: node test/ton.cjs
// Legt sich dafür ein kleines Verzeichnis an, die echten Aufnahmen werden nicht gebraucht.
const { chromium, devices } = require('playwright');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
  const port = 8124, ton = fs.readFileSync(path.join(__dirname, '../app/vorlauf.mp3')), { schluessel } = await import('../app/tonteile.js');
  const server = spawn('node', [path.join(__dirname, '../tools/server.mjs')], { env: { ...process.env, PORT: port } });
  await new Promise((r) => server.stdout.once('data', r));
  const b = await chromium.launch();
  try {
    const { defaultBrowserType, ...iphone } = devices['iPhone 14'];
    const c = await b.newContext({ ...iphone, serviceWorkers: 'block' }), p = await c.newPage(), fehler = [], geholt = [];
    p.on('pageerror', (e) => fehler.push(e.message));
    await p.addInitScript(() => {
      Date.now = () => 7;
      window.gesagt = []; window.gespielt = []; window.hoerer = null; window.kaputt = false;
      Object.defineProperty(window, 'speechSynthesis', { value: { speaking: false, pending: false, getVoices: () => [], addEventListener() {}, cancel() {}, speak(u) { if (u.volume !== 0) window.gesagt.push(u.text); setTimeout(() => { u.onstart?.(); u.onend?.(); }, 5); } } });
      window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      window.webkitSpeechRecognition = window.SpeechRecognition = class { start() { window.hoerer = this; } schliesse() { setTimeout(() => this.onend?.(), 5); } stop() { this.schliesse(); } abort() { if (window.hoerer === this) window.hoerer = null; this.schliesse(); } };
      window.sage = (t) => { const h = window.hoerer; window.hoerer = null; const r = [{ transcript: t }]; r.isFinal = true; h.onresult({ results: [r] }); };
      localStorage.setItem('hfe:einstellungen', '{"vorlauf":0.1,"pause":0}');
      // Spielt nicht wirklich, sondern meldet nach kurzer Zeit das Ende.
      HTMLMediaElement.prototype.play = function () {
        if (window.kaputt) return Promise.reject(new DOMException('gesperrt', 'NotAllowedError'));
        window.gespielt.push(this.src.startsWith('blob:') ? 'aufnahme' : 'vorlauf');
        setTimeout(() => this.onplaying?.()); if (this.src.startsWith('blob:')) setTimeout(() => this.onended?.(), 15);
        return Promise.resolve();
      };
      HTMLMediaElement.prototype.pause = () => {};
    });
    // Nur ein Teil der Texte hat Aufnahmen: die Zahlen und das erste Klassenwort fehlen absichtlich.
    const karte = {}, laden = []; let nr = 0;
    const da = (t) => { const id = 'a' + ++nr; karte[schluessel(t)] = [id]; laden.push(id); };
    ['Eins:', 'Zwei:', 'Drei:', 'Vier:', 'Woher kommst du?', 'Was hast du gelernt?'].forEach(da);
    for (let i = 0; i < 40; i++) laden.push('x' + i), karte['fremd' + i] = ['x' + i];
    await p.route('**/dateien.js', async (r) => { const a = await r.fetch(); await r.fulfill({ response: a, body: (await a.text()).replace('"dateien": [', '"dateien": ["ton/technik.json",') }); });
    await p.route('**/ton/*.json', (r) => r.fulfill({ json: { texte: karte, laden, pakete: { 'technik-abenteuer': ['p1', 'p2', 'p3'] } } }));
    await p.route('**/ton/*.mp3', (r) => { geholt.push(r.request().url().split('/').pop().slice(0, -4)); return r.fulfill({ body: ton, contentType: 'audio/mpeg' }); });
    const hoert = () => p.waitForFunction(() => window.hoerer, null, { timeout: 15000 }), sage = async (t) => { await hoert(); await p.evaluate((x) => window.sage(x), t); }, lage = () => p.evaluate(() => ({ gesagt: window.gesagt.splice(0), gespielt: window.gespielt.splice(0) }));
    await p.goto(`http://localhost:${port}/`);
    await p.getByRole('button', { name: /^(Techniktest: )?Spiel beginnen$/ }).click();
    await hoert();
    let l = await lage();
    assert.equal(l.gespielt.filter((x) => x === 'aufnahme').length, 5, 'Frage und vier Nummern als Aufnahme');
    assert.ok(l.gesagt.length >= 8 && !l.gesagt.some((t) => /^(Eins|Woher)/.test(t)), 'der Rest mit der eingebauten Stimme');
    // Nach und nach landet alles auf dem Gerät, jede Datei genau einmal
    await p.waitForFunction((n) => caches.open('ton-1').then((k) => k.keys()).then((k) => k.length === n), laden.length);
    assert.equal(new Set(geholt).size, geholt.length); assert.equal(geholt.length, laden.length);
    // Kommt die Aufnahme nicht an den Lautsprecher, liest die eingebaute Stimme denselben Text
    await p.evaluate(() => { window.kaputt = true; });
    await sage('Küstenkind'); await hoert(); l = await lage();
    assert.ok(l.gesagt.includes('Was hast du gelernt?') && l.gesagt.includes('Eins:')); assert.deepEqual(l.gespielt, []);
    await p.evaluate(() => { window.kaputt = false; });
    // Umschalten per Sprache
    await sage('alte Stimme'); await hoert(); await lage(); await sage('nochmal'); await hoert(); l = await lage();
    assert.deepEqual(l.gespielt, []); assert.ok(l.gesagt.some((t) => /^Eins: /.test(t)), 'eingebaute Stimme liest die Auswahl am Stück');
    await sage('neue Stimme'); await hoert(); await lage(); await sage('nochmal'); await hoert(); l = await lage();
    assert.ok(l.gespielt.includes('aufnahme'));
    // Beim nächsten Start kommt nichts noch einmal aus dem Netz
    geholt.length = 0; await p.reload(); await p.getByRole('button', { name: /^(Techniktest: )?Weiterspielen$/ }).click(); await hoert();
    assert.deepEqual(geholt, []);
    // Ein Abenteuer lädt seine Stimmen erst, wenn es beginnt, und gibt den Platz nach dem Ende beim nächsten Start frei
    const weiter = async (wie) => { await p.evaluate((w) => { const z = JSON.parse(localStorage.getItem('hfe:stand:technik')); z.abenteuer = { 'technik-abenteuer': w }; localStorage.setItem('hfe:stand:technik', JSON.stringify(z)); }, wie); await p.reload(); await p.getByRole('button', { name: /Weiterspielen$/ }).click(); await hoert(); };
    const lager = (n) => p.waitForFunction((x) => caches.open('ton-1').then((k) => k.keys()).then((k) => k.length === x), n);
    await weiter('laeuft'); await lager(laden.length + 3); assert.deepEqual(geholt.sort(), ['p1', 'p2', 'p3']);
    geholt.length = 0; await weiter('fertig'); await lager(laden.length); assert.deepEqual(geholt, []);
    assert.deepEqual(fehler, []);
    console.log('Tontest bestanden');
  } finally { await b.close(); server.kill(); }
})().catch((e) => { console.error(e); process.exit(1); });
