// npm run play [-- spiel]: Spiel in der Konsole, Befehle wie gesprochen.
import readline from 'node:readline';
import { lade } from './laden.mjs';
import { Spiel, neuerZustand } from '../engine/spiel.js';
import { alsText } from './ausgabe.mjs';
const welt = lade(process.argv[2]);
const s = new Spiel(welt, neuerZustand(welt));
console.log(alsText(s.beginne()));
const rl = readline.createInterface({ input: process.stdin, output: process.stdout, prompt: '\n> ' });
rl.prompt();
rl.on('line', (z) => { if (/^(ende|quit)$/.test(z.trim())) process.exit(0); if (!process.stdin.isTTY) console.log(z); console.log(alsText(s.eingabe(z))); rl.prompt(); });
