/**
 * Wächter: Sprungleiste und Blöcke einer Schaufenster-Ansicht passen zusammen.
 *
 * Anlass war ein stiller Fehler beim Zusammenführen: Zwei Blöcke trugen
 * denselben Anker, weil sie ihren Eintrag über eine Zahl (`BLOECKE[6]`)
 * holten und ein dritter Block dazwischengekommen war. Die Sprungleiste
 * sprang danach für einen Eintrag ins Leere.
 *
 * Geprüft wird an den Quellen jeder Ansicht mit Sprungleiste: Jeder Eintrag
 * der Liste hat genau einen Block, jeder Block steht in der Liste, und kein
 * Block greift mehr über eine Zahl zu. Ob ein Anker überhaupt in der Liste
 * steht, bewacht schon `make typecheck` über `anchorsOf`.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

import { describe, expect, it } from 'vitest'

const VIEWS = resolve(process.cwd(), 'showcase/src/views')

/** Ansichten mit Sprungleiste — erkannt an ihrer Blockliste. */
const views = readdirSync(VIEWS)
  .filter((name) => name.endsWith('.vue'))
  .map((name) => ({ name, source: readFileSync(join(VIEWS, name), 'utf8') }))
  .filter(({ source }) => source.includes('const BLOECKE = ['))

describe('Sprungleisten im Schaufenster', () => {
  it('findet mindestens eine Ansicht mit Sprungleiste', () => {
    // Sonst prüften die Fälle darunter nichts — etwa nach einer Umbenennung.
    expect(views.length).toBeGreaterThan(0)
  })

  for (const { name, source } of views) {
    const list = source.match(/const BLOECKE = \[(.*?)\] as const/s)?.[1] ?? ''
    const listed = [...list.matchAll(/anchor: '([^']+)'/g)].map((match) => match[1])
    const used = [...source.matchAll(/anker\('([^']+)'\)/g)].map((match) => match[1])

    it(`${name}: jeder Eintrag der Sprungleiste hat genau einen Block`, () => {
      for (const anchor of listed) {
        expect(used.filter((entry) => entry === anchor), anchor).toHaveLength(1)
      }
      expect([...used].sort()).toEqual([...listed].sort())
    })

    it(`${name}: kein Block greift über eine Zahl auf seinen Eintrag zu`, () => {
      expect(source).not.toMatch(/BLOECKE\[\d+\]/)
    })
  }
})
