// Macht aus Ausgabe-Elementen Zeilen, wie sie vorgelesen werden.
export function alsText(aus) {
  return aus.map((a) => {
    if (a.art === 'ort') return `== ${a.text} ==`;
    if (a.art === 'kampf') return `!! Kampf: ${a.text} !!`;
    if (a.art === 'optionen') return a.liste.map((o) => `  ${o.nr}: ${o.text}`).join('\n') + (a.mehr ? '\n  ... oder sag: mehr' : '');
    return a.text;
  }).join('\n');
}
