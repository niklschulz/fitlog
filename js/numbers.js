// Zahlen in deutscher Schreibweise: Komma als Dezimalzeichen, Punkt als
// Tausendertrennung. Jede sichtbare Zahl und jedes Zahlenfeld läuft hierüber.

// 72.5 → "72,5", 11219 → "11.219". Ohne überflüssige Nullen. Die drei
// Nachkommastellen als Standard erhalten auch 1,125-kg-Schritte beim
// Zurückschreiben eines gespeicherten Werts in ein Eingabefeld.
export function formatNumber(value, maximumFractionDigits = 3) {
  return Number(value).toLocaleString('de-DE', { maximumFractionDigits });
}

// Gegenstück für Eingabefelder. "1.250" und "1.250,5" sind Tausender; ein
// Punkt, der keine Dreiergruppe abtrennt ("72.5"), gilt weiter als
// Dezimalzeichen. Leer, negativ oder sonst ungültig → NaN.
export function parseNumber(input) {
  let text = String(input).trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(text)) text = text.replaceAll('.', '');
  text = text.replace(',', '.');
  return /^(\d+(\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
}
