// Kampfregeln, ohne Text und ohne Spielzustand. Das Spiel und der Prüfer benutzen dieselben Funktionen.
// Ein anderes Kampfsystem muss nur diese Funktionen anbieten: neuerKampf, runde, vorschlag, besteArt, siegchance.
export const KAMPFARTEN = { nahkampf: 'kraft', fernkampf: 'geschick', magie: 'geist' };
export const PLATZ = { nahkampf: 'nahkampf', fernkampf: 'fernkampf', magie: 'fokus' };
const ABWEHR = 0.2;

// p (Profil): { leben, max, werte, waffen: { nahkampf, fernkampf, magie }, schutz, schutzGegen, passiv, aktive, besondere, traenke }
export function verfuegbar(p) { return Object.keys(KAMPFARTEN).filter((a) => a === 'nahkampf' || p.waffen[a]); }
export function faktor(g, art, eigenschaft) {
  const hat = (l) => (l || []).some((x) => x === art || (eigenschaft && x === eigenschaft));
  let f = 1;
  if (hat(g.schwaeche)) f *= art === 'magie' ? 2 : 1.5;
  if (hat(g.resistenz)) f *= 0.5;
  if (art === 'nahkampf' && g.fliegend) f *= 0.5;
  return f;
}
function grundwert(p, g, art) {
  return p.werte[KAMPFARTEN[art]] + (p.waffen[art]?.bonus || 0) + (p.passiv.schaden[art] || 0) - (art === 'magie' ? 0 : g.schutz || 0);
}
function treffer(p, g, art, wurf, zusatz = 0, eigenschaft = p.waffen[art]?.eigenschaft) {
  return Math.max(1, Math.round((wurf + grundwert(p, g, art) + zusatz) * faktor(g, art, eigenschaft)));
}
export function erwartet(p, g, art, zusatz = 0, eigenschaft) {
  let s = 0;
  for (let w = 1; w <= 6; w++) s += treffer(p, g, art, w, zusatz, eigenschaft);
  return s / 6;
}
function gegenschlag(p, g) { return Math.max(1, 2.5 + g.staerke - p.schutz) * (1 - ausweichen(p)); }
export function ausweichen(p) { return Math.min(0.45, 0.05 * p.werte.geschick + (p.passiv.ausweichen || 0) / 100); }

export function neuerKampf(p, g) { return { leben: g.leben, held: p.leben, runde: 0, benutzt: [] }; }

export function besteArt(p, g, k) {
  let beste = 'nahkampf', wert = -1;
  for (const a of verfuegbar(p)) {
    let e = Math.min(k.leben, erwartet(p, g, a, a === 'fernkampf' && k.runde === 0 ? p.passiv.erstschuss || 0 : 0));
    if (a === 'fernkampf' && k.runde === 0) e += gegenschlag(p, g);
    if (a === 'nahkampf') e += 0.3;
    if (e > wert) { wert = e; beste = a; }
  }
  return beste;
}
function wertVon(p, g, x) { return x.schaden ? erwartet(p, g, x.art, x.schaden, x.eigenschaft || undefined) : 0; }

// Alle Sonderzüge, der sinnvollste zuerst.
export function sonderzuege(p, g, k) {
  const frei = (x) => !k.benutzt.includes(x.id);
  const l = [];
  for (const b of p.besondere.filter(frei)) l.push({ zug: 'besonders', id: b.id, rang: 60 + (b.schaden || 0) });
  for (const f of p.aktive.filter(frei)) l.push({ zug: 'faehigkeit', id: f.id, rang: (f.schaden ? 20 + Math.min(k.leben, wertVon(p, g, f)) : 0) + (f.betaeubt ? 8 : 0) + (f.heilt && k.held < p.max * 0.5 ? 100 : 0) });
  for (const t of p.traenke.filter((t) => t.anzahl > 0)) if (k.held < p.max * 0.75) l.push({ zug: 'heilen', id: t.id, rang: k.held < p.max * 0.45 ? 90 : 5 });
  return l.sort((a, b) => b.rang - a.rang);
}
export function vorschlag(p, g, k) { return sonderzuege(p, g, k)[0] || null; }

// Spielt eine Runde. Verändert k und liefert, was passiert ist.
export function runde(k, p, g, z, rnd) {
  const w6 = () => 1 + Math.floor(rnd() * 6);
  const e = { zug: z.zug, art: null, schaden: 0, heilung: 0, stark: false, tot: false, gegner: null, einbusse: 0 };
  const erste = k.runde === 0;
  let betaeubt = false;
  k.runde++;
  if (z.zug === 'heilen') {
    const t = p.traenke.find((x) => x.id === z.id);
    t.anzahl--;
    e.heilung = Math.min(p.max - k.held, t.heilt);
  } else if (z.zug === 'besonders') {
    const b = p.besondere.find((x) => x.id === z.id);
    k.benutzt.push(z.id);
    e.schaden = b.schaden || 0;
    betaeubt = b.betaeubt !== false;
  } else {
    const f = z.zug === 'faehigkeit' ? p.aktive.find((x) => x.id === z.id) : null;
    const art = (e.art = f ? f.art : z.art || besteArt(p, g, { ...k, runde: erste ? 0 : k.runde }));
    const wurf = w6();
    e.stark = wurf >= 5;
    if (f) k.benutzt.push(f.id);
    if (!f) e.schaden = treffer(p, g, art, wurf, art === 'fernkampf' && erste ? p.passiv.erstschuss || 0 : 0);
    else {
      if (f.schaden) e.schaden = treffer(p, g, art, wurf, f.schaden, f.eigenschaft || undefined);
      if (f.heilt) e.heilung = Math.min(p.max - k.held, f.heilt + p.werte.geist);
      betaeubt = Boolean(f.betaeubt);
    }
    if (art === 'fernkampf' && erste) betaeubt = e.erstschuss = true;
    e.faktor = faktor(g, art, f ? f.eigenschaft : p.waffen[art]?.eigenschaft);
  }
  k.held += e.heilung;
  k.leben -= e.schaden;
  if (k.leben <= 0) { e.tot = true; return e; }
  if (betaeubt) { e.gegner = e.erstschuss ? 'zuweit' : 'betaeubt'; return e; }
  if (rnd() < ausweichen(p)) { e.gegner = 'verfehlt'; return e; }
  let weh = 1 + Math.floor(rnd() * 4) + g.staerke - p.schutz - (g.angriffsart && p.schutzGegen.includes(g.angriffsart) ? 2 : 0);
  e.gegner = 'trifft';
  if (e.art === 'nahkampf' && rnd() < ABWEHR + (p.passiv.abwehr || 0) / 100) { weh = Math.floor(weh / 2); e.gegner = 'abgewehrt'; }
  e.einbusse = Math.max(1, weh);
  k.held -= e.einbusse;
  return e;
}

// So spielt jemand, der den Vorschlägen der Engine folgt.
export function simuliere(p, g, rnd) {
  const q = { ...p, traenke: p.traenke.map((t) => ({ ...t })) }, k = neuerKampf(q, g);
  while (k.leben > 0 && k.held > 0 && k.runde < 40) {
    const v = vorschlag(q, g, k), art = besteArt(q, g, k);
    const lohnt = v && (v.rang >= 60 || (v.rang > 20 && erwartet(q, g, art) < k.leben));
    runde(k, q, g, lohnt ? v : { zug: 'angriff', art }, rnd);
  }
  return { sieg: k.leben <= 0, runden: k.runde, rest: Math.max(0, k.held) };
}
export function siegchance(p, g, n = 200, saat = 7) {
  let t = saat, siege = 0, runden = 0, rest = 0;
  const rnd = () => { t = (t * 48271) % 2147483647; return t / 2147483647; };
  for (let i = 0; i < n; i++) { const r = simuliere(p, g, rnd); if (r.sieg) siege++; runden += r.runden; rest += r.rest; }
  return { chance: siege / n, runden: runden / n, rest: rest / n };
}
// Klar unterlegen: fällt praktisch mit dem ersten Zug und kann kaum wehtun.
export function unterlegen(p, g) {
  if (g.rang === 'gross') return false;
  const a = besteArt(p, g, { leben: g.leben, runde: 0 });
  return treffer(p, g, a, 2) >= g.leben && gegenschlag(p, g) < p.leben * 0.2;
}

// Vergleichsheld für den Prüfer: Stufe und bevorzugte Kampfart.
export function vergleichsheld(stufe, art) {
  const werte = { kraft: 1, geschick: 1, geist: 1 };
  werte[KAMPFARTEN[art]] += 2 + Math.floor((stufe - 1) * 0.6);
  const bonus = 1 + Math.floor(stufe / 2), waffen = { nahkampf: { bonus: 0 }, fernkampf: null, magie: null };
  waffen[art] = { bonus };
  const leben = START.leben + (stufe - 1) * START.lebenJeStufe;
  return { leben, max: leben, werte, waffen, schutz: Math.floor(stufe / 2), schutzGegen: [], passiv: { schaden: {} }, aktive: [{ id: 'x', art, schaden: 3 }], besondere: [], traenke: [{ id: 't', heilt: 10, anzahl: stufe > 1 ? 1 : 0 }] };
}
// Wie viel ein Ausrüstungsstück insgesamt bringt. Danach wird es angelegt, danach misst der Prüfer.
export function guete(g) {
  if (!g) return -1;
  const p = g.passiv || {};
  return (g.bonus || 0) + (g.eigenschaft ? 0.5 : 0) + (g.schutz_gegen ? 0.5 : 0) + Object.values({ ...p.werte, ...p.schaden }).reduce((a, b) => a + b, 0) + ((p.abwehr || 0) + (p.ausweichen || 0)) / 10 + (p.leben || 0) / 5 + (p.schutz || 0) + (p.erstschuss || 0) / 2;
}
export const START = { leben: 24, lebenJeStufe: 4, erholung: 0.25 };
export const RICHTWERT = { anfang: 0.95, normal: 0.85, gross: 0.65 };
