/**
 * Die Umschaltpunkte — und der Wächter, der ihre zweite Quelle bewacht.
 *
 * Die Grenzen stehen zweimal im Paket: als SCSS-Variablen für die Mixins und
 * als TypeScript-Konstanten für alles, was zur Laufzeit messen muss. Anders
 * geht es nicht — SCSS kann kein TypeScript lesen. Sie dürfen aber nicht
 * auseinanderlaufen, sonst kippt das Layout bei einer anderen Breite als die
 * Ansicht, und dieser Fehler zeigt sich nur auf einem schmalen Fenster.
 *
 * Deshalb der dritte Test: Er liest die SCSS-Datei und vergleicht.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { compileString } from 'sass'

import { BREAKPOINTS, COMPACT_BREAKPOINT_PX, useIsCompact } from '@ux/index'

/** Stellt `matchMedia` so, als sei das Fenster schmal oder breit. */
function pretendNarrow(narrow: boolean): void {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: narrow && query.includes('max-width'),
    addEventListener: () => {},
    removeEventListener: () => {},
  }))
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('BREAKPOINTS', () => {
  it('nennt die vier verbindlichen Stufen', () => {
    expect(BREAKPOINTS).toEqual({ sm: 640, md: 768, lg: 1024, xl: 1280 })
  })

  it('setzt den Umschaltpunkt der Kartenansicht auf `md`', () => {
    // Die eine Grenze, die zählt: darunter eine Spalte und Karten statt Tabelle.
    expect(COMPACT_BREAKPOINT_PX).toBe(BREAKPOINTS.md)
  })

  it('stimmt mit den SCSS-Variablen überein', () => {
    // Über `process.cwd()` statt `import.meta.url`: Unter happy-dom ist die
    // Modul-Adresse eine http-URL, `fileURLToPath` wirft darauf.
    const shared = readFileSync(resolve(process.cwd(), 'src/styles/_shared.scss'), 'utf8')

    for (const [name, wert] of Object.entries(BREAKPOINTS)) {
      const treffer = new RegExp(`\\$bp-${name}:\\s*(\\d+)px`).exec(shared)
      expect(treffer, `$bp-${name} fehlt in _shared.scss`).not.toBeNull()
      expect(Number(treffer?.[1])).toBe(wert)
    }
  })

  it.each(Object.entries(BREAKPOINTS))('endet mit below(%s) dort, wo auch useIsCompact endet', (name, px) => {
    // Übersetzt statt gelesen: Verglichen wird, was im Browser ankommt.
    const { css } = compileString(
      `@use 'shared' as *; .x { @include below(${name}) { color: red; } }`,
      { loadPaths: [resolve(process.cwd(), 'src/styles')] },
    )
    let asked = ''
    vi.stubGlobal('matchMedia', (query: string) => {
      asked = query
      return { matches: false, addEventListener: () => {}, removeEventListener: () => {} }
    })
    mountWithCompact()
    const gap = COMPACT_BREAKPOINT_PX - parseFloat(asked.replace(/^\D+/, ''))

    expect(gap).toBeGreaterThan(0)
    expect(css).toContain(`(max-width: ${px - gap}px)`)
  })
})

describe('useIsCompact', () => {
  it('fragt knapp unterhalb der Grenze, nicht einen ganzen Pixel darunter', () => {
    // Aus StockInfo übernommen: Bei Zoom und auf Geräten mit gebrochenem
    // Pixelverhältnis kommen Breiten wie 767.5 vor. Mit `max-width: 767px`
    // fällt so ein Fenster durch beide Raster — weder schmal noch breit.
    let gefragt = ''
    vi.stubGlobal('matchMedia', (query: string) => {
      gefragt = query
      return { matches: false, addEventListener: () => {}, removeEventListener: () => {} }
    })

    mountWithCompact()

    expect(gefragt).toBe(`(max-width: ${COMPACT_BREAKPOINT_PX - 0.02}px)`)
  })

  it('steht schon beim ersten Bild richtig', () => {
    // Ohne `nextTick`: Käme der erste Wert erst aus `onMounted`, zeigte die
    // Ansicht für ein Bild die Tabelle und kippte dann auf Karten. Das sieht
    // man, und in Tests zwingt es jeden Aufrufer zu einem `await`.
    pretendNarrow(true)

    expect(mountWithCompact().text()).toBe('schmal')
  })

  it('meldet schmale Fenster', async () => {
    pretendNarrow(true)
    const wrapper = mountWithCompact()
    await nextTick()
    expect(wrapper.text()).toBe('schmal')
  })

  it('folgt einer Größenänderung, bis die Ansicht verschwindet', async () => {
    const listeners = new Set<(event: { matches: boolean }) => void>()
    vi.stubGlobal('matchMedia', () => ({
      matches: false,
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    }))
    const wrapper = mountWithCompact()
    expect(wrapper.text()).toBe('breit')

    for (const listener of listeners) listener({ matches: true })
    await nextTick()
    expect(wrapper.text()).toBe('schmal')

    wrapper.unmount()
    expect(listeners.size).toBe(0)
  })

  it('meldet breite Fenster', async () => {
    pretendNarrow(false)
    const wrapper = mountWithCompact()
    await nextTick()
    expect(wrapper.text()).toBe('breit')
  })
})

/** Hängt das Composable in eine Komponente ein — es braucht einen Lebenszyklus. */
function mountWithCompact() {
  return mount(
    defineComponent({
      setup() {
        const isCompact = useIsCompact()
        return () => h('div', isCompact.value ? 'schmal' : 'breit')
      },
    }),
  )
}
