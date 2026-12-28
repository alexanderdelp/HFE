// Lädt Spiele von der Festplatte (für Prüfer, Bot, Konsole und Tests).
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from '../vendor/js-yaml.mjs';
import { baueWelt } from '../engine/lader.js';
export const WURZEL = join(dirname(fileURLToPath(import.meta.url)), '..');
const INHALT = join(WURZEL, 'content');
export const spiele = () => yaml.load(readFileSync(join(INHALT, 'spiele.yaml'), 'utf8')).spiele;
export const moduldateien = (m) => readdirSync(join(INHALT, m)).filter((f) => f.endsWith('.yaml')).sort();
export function lade(id = spiele()[0].id, nur) {
  const s = spiele().find((x) => x.id === id);
  if (!s) throw new Error(`Spiel "${id}" steht nicht in content/spiele.yaml`);
  const fehler = [];
  const module = s.module.filter((m) => !nur || nur(m)).map((m) => ({ id: m, dokumente: moduldateien(m).map((f) => {
    try { return { datei: `${m}/${f}`, inhalt: yaml.load(readFileSync(join(INHALT, m, f), 'utf8')) }; } catch (e) { fehler.push(`${m}/${f}: ${e.message}`); return { datei: `${m}/${f}`, inhalt: {} }; }
  }) }));
  const welt = baueWelt(module);
  welt.fehler.unshift(...fehler);
  return welt;
}
