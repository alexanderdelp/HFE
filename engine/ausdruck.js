// Bedingungen in Abenteuerdateien: "hat(seil) und nicht tor_offen und stufe >= 2"
const zwischenspeicher = new Map();
const MUSTER = /\s*(>=|<=|==|!=|>|<|\(|\)|,|"[^"]*"|-?\d+|[A-Za-zÄÖÜäöüß_](?:[\wÄÖÜäöüß:]|-(?=[A-Za-z]))*)/y;

export function parse(quelle) {
  const text = String(quelle).trim();
  if (zwischenspeicher.has(text)) return zwischenspeicher.get(text);
  const teile = [];
  MUSTER.lastIndex = 0;
  let ende = 0;
  while (ende < text.length) {
    MUSTER.lastIndex = ende;
    const m = MUSTER.exec(text);
    if (!m) throw new Error(`Unlesbare Bedingung ab "${text.slice(ende)}" in "${text}"`);
    teile.push(m[1]);
    ende = MUSTER.lastIndex;
  }
  let i = 0;
  const fehler = (was) => new Error(`${was} in Bedingung "${text}"`);
  const nimm = (erwartet) => {
    if (teile[i] !== erwartet) throw fehler(`"${erwartet}" fehlt`);
    i++;
  };
  const oder = () => {
    let a = und();
    while (teile[i] === 'oder') { i++; a = { art: 'oder', a, b: und() }; }
    return a;
  };
  const und = () => {
    let a = nicht();
    while (teile[i] === 'und') { i++; a = { art: 'und', a, b: nicht() }; }
    return a;
  };
  const nicht = () => {
    if (teile[i] === 'nicht') { i++; return { art: 'nicht', a: nicht() }; }
    const a = atom();
    if (['>=', '<=', '==', '!=', '>', '<'].includes(teile[i])) {
      const op = teile[i++];
      return { art: 'vergleich', op, a, b: atom() };
    }
    return a;
  };
  const atom = () => {
    const t = teile[i++];
    if (t === undefined) throw fehler('Unerwartetes Ende');
    if (t === '(') { const a = oder(); nimm(')'); return a; }
    if (/^-?\d/.test(t)) return { art: 'wert', wert: Number(t) };
    if (t[0] === '"') return { art: 'wert', wert: t.slice(1, -1) };
    if (t === 'wahr') return { art: 'wert', wert: true };
    if (t === 'falsch') return { art: 'wert', wert: false };
    if (!/^[A-Za-zÄÖÜäöüß_]/.test(t) || ['und', 'oder', 'nicht'].includes(t)) throw fehler(`Unerwartetes "${t}"`);
    if (teile[i] === '(') {
      i++;
      const args = [];
      while (teile[i] !== ')') {
        if (i >= teile.length) throw fehler('")" fehlt');
        args.push(teile[i++].replace(/^"|"$/g, ''));
        if (teile[i] === ',') i++;
      }
      i++;
      return { art: 'funktion', name: t, args };
    }
    return { art: 'variable', name: t };
  };
  const baum = oder();
  if (i < teile.length) throw fehler(`Unerwartetes "${teile[i]}"`);
  zwischenspeicher.set(text, baum);
  return baum;
}

// umgebung: { variable(name), funktion(name, args) }
export function auswerten(quelle, umgebung) {
  const geh = (k) => {
    switch (k.art) {
      case 'wert': return k.wert;
      case 'variable': return umgebung.variable(k.name);
      case 'funktion': return umgebung.funktion(k.name, k.args);
      case 'nicht': return !geh(k.a);
      case 'und': return Boolean(geh(k.a)) && Boolean(geh(k.b));
      case 'oder': return Boolean(geh(k.a)) || Boolean(geh(k.b));
      default: {
        const a = geh(k.a), b = geh(k.b);
        switch (k.op) {
          case '>=': return a >= b;
          case '<=': return a <= b;
          case '>': return a > b;
          case '<': return a < b;
          case '==': return a === b;
          default: return a !== b;
        }
      }
    }
  };
  return geh(typeof quelle === 'object' ? quelle : parse(quelle));
}

export function besuche(quelle, fn) {
  const geh = (k) => { if (!k || typeof k !== 'object') return; fn(k); geh(k.a); geh(k.b); };
  geh(parse(quelle));
}
