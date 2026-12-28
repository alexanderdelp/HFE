// 0 bis 999 in Worten
const E = 'null ein zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split(' '), Z = '- - zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split(' ');
const bis99 = (n, ende) => (n === 1 && ende ? 'eins' : n < 20 ? E[n] : (n % 10 ? E[n % 10] + 'und' : '') + Z[Math.floor(n / 10)]);
export const zahlwort = (n) => (n < 100 ? bis99(n, true) : n < 1000 ? E[Math.floor(n / 100)] + 'hundert' + (n % 100 ? bis99(n % 100, true) : '') : String(n));
