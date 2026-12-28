// Prüft die Web-App in Chromium mit nachgebautem Mikrofon und Vorlesen: node test/browser.cjs [ordner-für-bilder]
const { chromium, devices } = require('playwright');
const { spawn } = require('node:child_process');
const assert = require('node:assert/strict');
const path = require('node:path');
(async () => {
  const port = 8123, bilder = process.argv[2];
  const server = spawn('node', [path.join(__dirname, '../tools/server.mjs')], { env: { ...process.env, PORT: port } });
  await new Promise((r) => server.stdout.once('data', r));
  const b = await chromium.launch({ args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  try {
    const { defaultBrowserType, ...iphone } = devices['iPhone 14'];
    const c = await b.newContext({ ...iphone, reducedMotion: 'reduce' }), p = await c.newPage(), fehler = [];
    p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text()));
    await p.addInitScript(() => {
      window.gesagt = []; window.hoerer = null;
      Date.now = () => 7; // feste Würfel, sonst stört gelegentlich ein zufälliges Angebot
      const s = { speaking: false, pending: false, getVoices: () => [], addEventListener() {}, cancel() {}, speak(u) { if (u.volume !== 0 && (window.offen || performance.now() - window.zuSeit < 390)) window.zufrueh.push(u.text); window.gesagt.push(u.text); (window.laut ??= []).push(u.volume); setTimeout(() => u.onend?.(), 5); } };
      Object.defineProperty(window, 'speechSynthesis', { value: s });
      window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      window.webkitSpeechRecognition = window.SpeechRecognition = class {
        start() { window.hoerer = this; this.lief = window.offen = true; setTimeout(() => this.onstart?.()); }
        // Wie auf dem iPhone: Nach dem Ergebnis dauert es, bis die Aufnahme zu ist
        schliesse(n = 60) { if (!this.lief) return; this.lief = false; setTimeout(() => { window.offen = false; window.zuSeit = performance.now(); this.onend?.(); }, n); }
        stop() { this.schliesse(); } abort() { if (window.hoerer === this) window.hoerer = null; this.schliesse(); }
      };
      window.offen = false; window.zuSeit = -1e9; window.zufrueh = [];
      if (!localStorage.getItem('hfe:einstellungen')) localStorage.setItem('hfe:einstellungen', '{"vorlauf":0}');
      window.fehlt = (e) => { const h = window.hoerer; window.hoerer = null; h.onerror(e); h.schliesse(); };
      window.sage = (...t) => { const h = window.hoerer; window.hoerer = null; const r = t.map((x) => ({ transcript: x })); r.isFinal = true; h.onresult({ results: [r] }); };
      window.stille = () => { const h = window.hoerer; window.hoerer = null; h.schliesse(0); };
    });
    const bild = async (n) => bilder && p.screenshot({ path: path.join(bilder, n + '.png') });
    const hoert = () => p.waitForFunction(() => window.hoerer, null, { timeout: 15000 });
    const sage = async (...t) => { await hoert(); await p.evaluate((x) => window.sage(...x), t); };
    const ort = (n) => p.waitForFunction((x) => document.getElementById('ort').textContent === x, n);
    await p.goto(`http://localhost:${port}/`);
    await p.getByRole('button', { name: /^(Techniktest: )?Spiel beginnen$/ }).waitFor(); await bild('1-start');
    await p.getByRole('button', { name: /^(Techniktest: )?Spiel beginnen$/ }).click();
    await hoert(); await bild('2-herkunft');
    // Alle vier Herkünfte werden vorgelesen und sind als Knopf da, der Text bleibt verborgen
    assert.ok((await p.evaluate(() => window.gesagt)).some((t) => /Vier: /.test(t))); assert.equal(await p.locator('#wahl button:visible').count(), 4); assert.ok(!await p.isVisible('#verlauf'));
    // In jeder Lage ist jeder Knopf ohne Scrollen zu sehen
    const passt = async (n) => {
      const hoch = p.viewportSize();
      for (const [w, h] of [[844, 390], [750, 340], [667, 300], [390, 664]]) {
        await p.setViewportSize({ width: w, height: h });
        const raus = await p.evaluate(() => [...document.querySelectorAll('#wahl button, #leiste button, #menueauf')].filter((k) => { const r = k.getBoundingClientRect(), g = document.getElementById('wahl').getBoundingClientRect(); return r.top < 0 || r.left < 0 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.height < 40 || k.scrollHeight > k.clientHeight + 1 || (k.closest('#wahl') && r.bottom > g.bottom + 1); }).map((k) => `${k.textContent} ${Math.round(k.getBoundingClientRect().height)}<${k.scrollHeight} unten ${Math.round(k.getBoundingClientRect().bottom)}`));
        assert.deepEqual(raus, [], `${n} bei ${w}x${h}`);
        if (w !== 390) await bild(`${n}-${w}`);
      }
      await p.setViewportSize(hoch);
    };
    await passt('herkunft');
    await sage('Küstenkind'); await sage('Eisenwacht'); await ort('Startplatz');
    await hoert(); await p.evaluate(() => window.stille()); // Stille: hört von selbst wieder zu
    await sage('zum Brummen', 'zum Brunnen'); await ort('Brunnen');
    await sage('zurück'); await ort('Startplatz'); await sage('ins Testgebäude'); await ort('Raum A'); await hoert(); await bild('3-raum'); await passt('raum');
    // Der ungünstigste Fall aus der Welt: acht Knöpfe, lange Beschriftung
    await p.evaluate(() => { const w = document.getElementById('wahl'); while (w.children.length < 8) w.append(w.lastChild.cloneNode(true)); for (const k of w.children) k.querySelector('span').textContent = 'eine wirklich viel zu lange Beschriftung, die auf keinem Knopf jemals Platz finden würde, auch nicht im Querformat'; w.dataset.viel = 'ja'; w.style.setProperty('--quer', 3); w.style.setProperty('--hoch', 2); });
    await passt('voll');
    assert.ok(await p.evaluate(() => [...document.querySelectorAll('#wahl span')].every((s) => s.scrollHeight > s.clientHeight + 4)), 'zu Langes wird mit … gekürzt');
    await sage('nach Norden'); await ort('Kampf: Übungspuppe'); await hoert(); await bild('4-kampf');
    await sage('fliehen'); await ort('Raum A');
    assert.ok((await p.evaluate(() => window.gesagt)).some((t) => /Eins: angreifen/.test(t)), 'Auswahl wird vorgelesen');
    // Rätsel mit freier Antwort: kein Knopf verrät die Lösung
    await sage('raus'); await sage('zum Brunnen'); await ort('Brunnen'); await sage('die Testfrage'); await hoert();
    assert.doesNotMatch(await p.textContent('#wahl'), /töpfer/i);
    await sage('Schmieden'); await hoert(); await sage('Ich denke, das ist Töpfern'); await hoert();
    assert.match(await p.textContent('#verlauf'), /Die Form passt/);
    await sage('zum Startplatz'); await sage('ins Testgebäude'); await ort('Raum A');
    // Wartezeit per Sprache
    await sage('länger warten'); await hoert(); assert.match(await p.textContent('#gehoert'), /0,4 Sekunden/);
    const vorher = await p.evaluate(() => window.gesagt.length); await sage('Rucksack'); await hoert();
    assert.deepEqual(await p.evaluate((n) => [window.gesagt[n], window.laut[n] < 0.05, window.laut[n + 1]], vorher), ['Moment.', true, 1], 'öffnet den Tonkanal fast lautlos, bevor der Text kommt');
    await sage('kürzer warten'); await hoert();
    // Häppchen
    await sage('Häppchen an'); await sage('raus'); await sage('wo bin ich'); await hoert();
    assert.equal(await p.textContent('#mikrotext'), 'Ich höre zu'); assert.match(await p.textContent('#gehoert'), /weiter/);
    await sage('weiter'); await sage('weiter'); await sage('Häppchen aus');
    // Tippen, Menü, Neustart mit Spielstand
    await hoert(); await p.click('#tippen'); await p.fill('#text', 'zum Laden'); await p.press('#text', 'Enter'); await ort('Laden'); await bild('5-tippen');
    await p.click('#menueauf'); await bild('6-menue'); await p.click('#zu');
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'nichts ragt seitlich heraus');
    await p.waitForFunction(() => navigator.serviceWorker.controller || navigator.serviceWorker.ready);
    await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
    server.kill(); await p.reload(); // offline
    await p.getByRole('button', { name: /^(Techniktest: )?Weiterspielen$/ }).click(); await ort('Laden');
    // Ohne Mikrofon-Erlaubnis bleibt das Spiel bedienbar
    await hoert(); await p.evaluate(() => window.fehlt({ error: 'service-not-allowed' }));
    await p.waitForFunction(() => /Sprechen/.test(document.getElementById('gehoert').textContent));
    // Protokoll: enthält den Fehler, aber keine Spieltexte
    await p.click('#menueauf'); await p.waitForFunction(() => /Verlauf:/.test(document.getElementById('protokoll').value));
    assert.match(await p.textContent('#mikroinfo'), /Diktierfunktion[^]*service-not-allowed/);
    const protokoll = await p.inputValue('#protokoll');
    assert.match(protokoll, /Auffällig:[^]*!Ohr: service-not-allowed/); assert.match(protokoll, /Eingabe: „zum Laden“/); assert.doesNotMatch(protokoll, /Der Laden prüft/);
    await p.click('#sprachtest'); await hoert(); await p.evaluate(() => window.sage('eins zwei')); await p.waitForFunction(() => /Verstanden: „eins zwei“/.test(document.getElementById('protokollinfo').textContent)); await bild('7-protokoll');
    await p.click('#zu');
    await p.click('#mikro'); await hoert(); await p.evaluate(() => window.fehlt({ error: 'service-not-allowed' }));
    await p.waitForFunction(() => /nicht frei/.test(document.getElementById('gehoert').textContent));
    // Ein Tippen auf Sprechen versucht es noch einmal
    await p.click('#mikro'); await hoert(); await p.evaluate(() => window.fehlt({ error: 'not-allowed' }));
    await p.waitForFunction(() => /nicht freigegeben/.test(document.getElementById('gehoert').textContent)); await p.click('#wahl button >> nth=1'); await ort('Startplatz');
    assert.deepEqual(await p.evaluate(() => window.zufrueh), [], 'spricht erst, wenn die Aufnahme zu ist');
    assert.deepEqual(fehler, []);
    console.log('Browsertest bestanden');
  } finally { await b.close(); server.kill(); }
})().catch((e) => { console.error(e); process.exit(1); });
