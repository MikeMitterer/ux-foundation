/**
 * Token zur Laufzeit lesen und in Farben übersetzen.
 *
 * Eine eigene Datei ohne weitere Importe: Die Brücke zu Naive UI und die
 * Diagramme brauchen beide dasselbe, und der Einstieg `charts` darf dafür
 * nicht den Haupteinstieg laden.
 */

/**
 * Liest eine CSS-Variable roh.
 *
 * @param name Variablenname inklusive `--`.
 * @param root Element, an dem gelesen wird; ohne Angabe das Wurzelelement.
 */
export function cssValue(name: string, root: HTMLElement = document.documentElement): string {
  return getComputedStyle(root).getPropertyValue(name).trim()
}

/**
 * Zerlegt ein Tripel (`23 23 23`) in seine Kanäle.
 *
 * @param triple Das Tripel, mit Leerzeichen oder Kommas.
 * @returns `null`, wenn ein Kanal fehlt.
 */
export function channels(triple: string): [string, string, string] | null {
  const [r, g, b] = triple.split(/[\s,]+/).filter(Boolean)
  return r === undefined || g === undefined || b === undefined ? null : [r, g, b]
}

/**
 * Macht aus einem Tripel (`23 23 23`) eine fertige Farbe.
 *
 * Mit Kommas: Naive UIs Farbparser (seemly) kennt die Schreibweise mit
 * Leerzeichen nicht — `rgb(42 120 214)` wirft dort einen Fehler und reißt das
 * Rendern der Tabelle mit. Auch ältere Parser im Umfeld von chart.js kennen
 * sie nicht.
 *
 * @param triple Das Tripel; ein unvollständiges ergibt `transparent`.
 * @param alpha  Optionale Deckkraft zwischen 0 und 1.
 */
export function rgb(triple: string, alpha?: number): string {
  const parts = channels(triple)?.join(', ')
  if (!parts) return 'transparent'
  return alpha === undefined ? `rgb(${parts})` : `rgba(${parts}, ${alpha})`
}
