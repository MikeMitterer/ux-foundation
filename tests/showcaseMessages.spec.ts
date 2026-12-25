/**
 * Die beiden Kataloge des Schaufensters gegeneinander.
 *
 * Ein zweiter Katalog ist eine zweite Quelle, und die Repo-Regel verlangt im
 * selben Zug den Test dazu. Die **Schlüssel** bewacht schon der Typ
 * `MessageSchema` in `de.ts` — fehlt einer, ist `make typecheck` rot, nicht
 * erst der Browser. Was der Typ nicht sehen kann, steht hier:
 *
 * 1. **Platzhalter.** `'{count} Kurse fehlen'` und `'quotes missing'` sind für
 *    TypeScript beide `string`. Fällt beim Übersetzen ein `{n}` weg, meldet
 *    niemand etwas — die Zahl fehlt einfach in der Ausgabe.
 * 2. **Klammeraffen.** vue-i18n liest ein `@` als Marker für eine verknüpfte
 *    Nachricht und bricht beim Kompilieren des Katalogs ab. Sichtbar wird das
 *    nur im Browser, nicht im Build; in `de.ts` steht deshalb ein Kommentar
 *    darüber. Ein Kommentar hält niemanden auf, ein Test schon.
 * 3. **Leser.** Ein Schlüssel, den keine Ansicht mehr zeigt, bleibt sonst
 *    liegen und wird weiter übersetzt.
 */
import { readFileSync } from 'node:fs'

import { describe, expect, it } from 'vitest'

import { de } from '../showcase/src/i18n/de'
import { en } from '../showcase/src/i18n/en'
import { filesIn } from './helpers'

/** Ein Katalog ist zwei Ebenen tief: Gruppe → Schlüssel → Text. */
type Catalog = Record<string, Record<string, string>>

/**
 * Alle Nachrichten eines Katalogs als flache Liste.
 *
 * @param catalog Der Katalog.
 * @returns Paare aus punktiertem Pfad (`patterns.stackBody`) und Text.
 */
function messages(catalog: Catalog): [string, string][] {
  return Object.entries(catalog).flatMap(([group, entries]) =>
    Object.entries(entries).map(([key, text]): [string, string] => [`${group}.${key}`, text]),
  )
}

/**
 * Die Platzhalter einer Nachricht, sortiert.
 *
 * Sortiert, weil die Reihenfolge im Satz sich beim Übersetzen ändern darf —
 * „die {n}. von {max}" gegen „{max} in total, this is {n}". Was nicht wegfallen
 * darf, ist der Platzhalter selbst.
 *
 * @param text Die Nachricht.
 */
function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort()
}

/** Quellen des Schaufensters ohne die Kataloge selbst. */
const SOURCES = [...filesIn('showcase/src', '.vue'), ...filesIn('showcase/src', '.ts')]
  .filter((file) => !/i18n\/(?:de|en)\.ts$/.test(file))
  .map((file) => readFileSync(file, 'utf8'))
  .join('\n')

/** Jeder Text in Anführungszeichen: ganze Schlüssel und die Teile, aus denen welche entstehen. */
const LITERALS = new Set([...SOURCES.matchAll(/(['"])([\w.-]+)\1/g)].map((match) => match[2]))

/**
 * Zusammengesetzte Schlüssel wie `confirm.${variant}Title`, als Muster.
 *
 * Eine Liste von Ausnahmen gibt es dafür nicht: Was an die Stelle der Variablen
 * tritt, muss selbst irgendwo im Schaufenster als Text stehen.
 */
const COMPOSED = [...SOURCES.matchAll(/\bt\(\s*`(\w+\.\w*)\$\{[^}]+\}(\w*)`/g)].map(
  ([, before = '', after = '']) => new RegExp(`^${before.replace('.', '\\.')}(\\w+)${after}$`),
)

/** Zeigt eine Ansicht diesen Schlüssel an? */
function isRead(path: string): boolean {
  if (LITERALS.has(path)) return true
  return COMPOSED.some((pattern) => LITERALS.has(pattern.exec(path)?.[1] ?? ''))
}

const GERMAN = messages(de as unknown as Catalog)
const ENGLISH = messages(en as unknown as Catalog)

describe('Schaufenster-Kataloge', () => {
  it('führen dieselben Schlüssel', () => {
    // Der Typ prüft das schon — hier steht es, damit ein Fehlschlag den
    // fehlenden Schlüssel *nennt* statt eine Seite später an `undefined` zu
    // scheitern.
    expect(ENGLISH.map(([path]) => path).sort()).toEqual(GERMAN.map(([path]) => path).sort())
  })

  it.each(GERMAN)('%s trägt in beiden Sprachen dieselben Platzhalter', (path, german) => {
    const english = ENGLISH.find(([p]) => p === path)?.[1] ?? ''
    expect(placeholders(english)).toEqual(placeholders(german))
  })

  it.each([...GERMAN, ...ENGLISH])('%s enthält kein @', (_path, text) => {
    expect(text).not.toContain('@')
  })

  it('führen keinen Schlüssel, den niemand anzeigt', () => {
    expect(GERMAN.map(([path]) => path).filter((path) => !isRead(path))).toEqual([])
  })

  it('merken einen toten Schlüssel, auch neben zusammengesetzten', () => {
    // Die drei, die im Qualitätslauf T-54 auffielen; `demo.${name}` gab es damals schon.
    expect(COMPOSED.length).toBeGreaterThan(5)
    expect(['demo.rebalancing', 'demo.exchanges', 'demo.analysis'].filter(isRead)).toEqual([])
  })

  it('sind nicht leer', () => {
    // Der Typ nimmt auch '' als string. Ein leerer Eintrag ist beim Übersetzen
    // der wahrscheinlichste Platzhalter, den jemand vergisst zu füllen.
    for (const [path, text] of [...GERMAN, ...ENGLISH]) {
      expect(text.trim(), path).not.toBe('')
    }
  })
})
