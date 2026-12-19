/**
 * Anker der Blöcke einer Ansicht — über den Namen, nicht über eine Zahl.
 *
 * Vorher holte jeder Block seinen Eintrag als `BLOECKE[5]`. Kam ein Block
 * dazwischen, stimmten alle Zahlen dahinter nicht mehr, und beim Zusammenführen
 * paralleler Arbeit landete ein Block still auf dem Anker eines anderen.
 *
 * Die Funktion nimmt nur Anker an, die in der Liste stehen: Ein Tippfehler
 * scheitert bei `make typecheck`, nicht erst im Browser.
 */
import type { IndexItem } from '@/components/SectionIndex.vue'

/**
 * @param items Die Blöcke der Ansicht — dieselbe Liste wie für die Sprungleiste.
 * @returns Eine Funktion, die einen Anker aus genau dieser Liste zurückgibt.
 */
export function anchorsOf<const T extends readonly IndexItem[]>(
  items: T,
): (anchor: T[number]['anchor']) => T[number]['anchor'] {
  void items
  return (anchor) => anchor
}
