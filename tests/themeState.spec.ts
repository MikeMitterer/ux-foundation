/**
 * Theme-Zustand und Naive-Overrides.
 *
 * Belegt wird, was ein Mensch bemerkt: welche Palette beim ersten Start
 * erscheint, dass eine gespeicherte Wahl bleibt, dass eine verschwundene
 * Palette nicht zu einer farblosen App führt — und dass Naive UI schon im
 * ersten Bild die Farben der Palette trägt statt seiner eigenen.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import {
  darkTheme,
  NButton,
  NCard,
  NCheckbox,
  NConfigProvider,
  NInput,
  NSlider,
  NSwitch,
} from 'naive-ui'
import { h, nextTick } from 'vue'

import {
  buildBarNaiveOverrides,
  buildNaiveOverrides,
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  THEME_IDS,
  THEMES,
  useNaiveThemeOverrides,
  useThemeState,
  type ThemeId,
} from '@ux/index'

/** Jeder Test bekommt einen eigenen Schlüssel — der Zustand ist je Schlüssel geteilt. */
let counter = 0
function freshKey(): string {
  counter += 1
  return `test.theme.${counter}`
}

/** Simuliert die Systemeinstellung; `undefined` heißt: kein `matchMedia`. */
function systemPrefers(scheme: 'dark' | 'light' | undefined): void {
  if (scheme === undefined) {
    vi.stubGlobal('matchMedia', undefined)
    return
  }
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query === `(prefers-color-scheme: ${scheme})`,
  }))
}

/** Eine helle und eine dunkle Palette, die nicht die Vorgaben sind. */
const otherDark = THEME_IDS.find((id) => THEMES[id].isDark && id !== DEFAULT_DARK_THEME) as ThemeId
const otherLight = THEME_IDS.find(
  (id) => !THEMES[id].isDark && id !== DEFAULT_LIGHT_THEME,
) as ThemeId

/** Ein leerer Speicher je Test; happy-dom bringt hier keinen brauchbaren mit. */
function fakeStorage(): Storage {
  const values = new Map<string, string>()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => void values.set(key, value),
    removeItem: (key) => void values.delete(key),
    clear: () => values.clear(),
    key: (index) => [...values.keys()][index] ?? null,
    get length() {
      return values.size
    },
  } as Storage
}

beforeEach(() => {
  Object.defineProperty(window, 'localStorage', { value: fakeStorage(), configurable: true })
})

afterEach(() => {
  vi.unstubAllGlobals()
  delete document.documentElement.dataset.theme
  document.documentElement.style.colorScheme = ''
})

describe('useThemeState — erster Start', () => {
  it('folgt ohne eigene Wahl dem System: hell → helle, dunkel → dunkle Vorgabe', () => {
    systemPrefers('light')
    const light = useThemeState({ storageKey: freshKey() })
    light.init()
    expect(light.current.value).toBe(DEFAULT_LIGHT_THEME)
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_LIGHT_THEME)
    expect(document.documentElement.style.colorScheme).toBe('light')

    systemPrefers('dark')
    const dark = useThemeState({ storageKey: freshKey() })
    dark.init()
    expect(dark.current.value).toBe(DEFAULT_DARK_THEME)
    expect(document.documentElement.style.colorScheme).toBe('dark')
  })

  it('nimmt ohne matchMedia die dunkle Vorgabe', () => {
    systemPrefers(undefined)
    const state = useThemeState({ storageKey: freshKey() })
    state.init()
    expect(state.current.value).toBe(DEFAULT_DARK_THEME)
  })

  it('schreibt beim Start nichts — wer nie gewählt hat, folgt weiter dem System', () => {
    systemPrefers('light')
    const key = freshKey()
    useThemeState({ storageKey: key }).init()
    expect(localStorage.getItem(key)).toBeNull()
  })
})

describe('useThemeState — gespeicherte Wahl', () => {
  it('übernimmt eine gespeicherte Palette beim Start', () => {
    systemPrefers('light')
    const key = freshKey()
    localStorage.setItem(key, otherDark)
    const state = useThemeState({ storageKey: key })
    state.init()
    expect(state.current.value).toBe(otherDark)
    expect(document.documentElement.dataset.theme).toBe(otherDark)
  })

  it('fällt bei einer verschwundenen Palette auf die Systemvorgabe', () => {
    systemPrefers('dark')
    const key = freshKey()
    localStorage.setItem(key, 'sunset')
    const state = useThemeState({ storageKey: key })
    state.init()
    expect(state.current.value).toBe(DEFAULT_DARK_THEME)
    expect(document.documentElement.dataset.theme).toBe(DEFAULT_DARK_THEME)
  })

  it('übersetzt Altwerte, die die App nennt — und nur diese', () => {
    systemPrefers('dark')
    const legacy = { light: DEFAULT_LIGHT_THEME }

    const known = freshKey()
    localStorage.setItem(known, 'light')
    const translated = useThemeState({ storageKey: known, legacy })
    translated.init()
    expect(translated.current.value).toBe(DEFAULT_LIGHT_THEME)

    // Ein Name aus dem Prototyp ist kein Altwert.
    const proto = freshKey()
    localStorage.setItem(proto, 'constructor')
    const fallback = useThemeState({ storageKey: proto, legacy })
    fallback.init()
    expect(fallback.current.value).toBe(DEFAULT_DARK_THEME)
  })

  it('setTheme setzt, merkt und gilt für alle Aufrufer desselben Schlüssels', () => {
    systemPrefers('dark')
    const key = freshKey()
    const header = useThemeState({ storageKey: key })
    const settings = useThemeState({ storageKey: key })
    header.init()

    settings.setTheme(otherLight)

    expect(header.current.value).toBe(otherLight)
    expect(header.isDark.value).toBe(false)
    expect(document.documentElement.dataset.theme).toBe(otherLight)
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(localStorage.getItem(key)).toBe(otherLight)
  })
})

describe('useNaiveThemeOverrides', () => {
  /*
   * Die echten Token, damit die echte Brücke echte Werte liest: Der Beleg soll
   * sein, dass im ersten Wert die Akzentfarbe der Palette steht — nicht nur,
   * dass irgendeine Funktion aufgerufen wurde.
   */
  beforeAll(() => {
    const style = document.createElement('style')
    style.textContent = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')
    document.head.append(style)
  })

  /** Erwartete Akzentfarbe einer Palette, so wie die Brücke sie schreibt. */
  function accentOf(theme: ThemeId): string {
    const before = document.documentElement.dataset.theme
    document.documentElement.dataset.theme = theme
    const color = buildNaiveOverrides().common?.primaryColor
    document.documentElement.dataset.theme = before
    return color as string
  }

  it('trägt schon im ersten Wert die Akzentfarbe der gesetzten Palette', () => {
    systemPrefers('dark')
    const key = freshKey()
    localStorage.setItem(key, otherLight)
    const state = useThemeState({ storageKey: key })
    state.init()

    const overrides = useNaiveThemeOverrides(buildNaiveOverrides, state.current)

    expect(overrides.value.common?.primaryColor).toBe(accentOf(otherLight))
    // Die Paletten unterscheiden sich im Akzent; sonst bewiese der Vergleich nichts.
    expect(accentOf(otherLight)).not.toBe(accentOf(otherDark))
  })

  it('baut nach einem Wechsel mit den Farben der neuen Palette neu', async () => {
    systemPrefers('dark')
    const state = useThemeState({ storageKey: freshKey() })
    state.init()
    const overrides = useNaiveThemeOverrides(buildNaiveOverrides, state.current)

    state.setTheme(otherLight)
    await nextTick()

    expect(overrides.value.common?.primaryColor).toBe(accentOf(otherLight))
  })

  it('lässt ein Kästchen in jeder Größe eckig, auch in einer Leiste, und die Knöpfe rund wie bisher', () => {
    const sizes = ['small', 'medium', 'large'] as const
    const wrapper = mount(NConfigProvider, {
      props: { themeOverrides: buildNaiveOverrides() },
      slots: {
        default: () => [
          ...sizes.map((size) => h(NCheckbox, { size })),
          h(NConfigProvider, { themeOverrides: buildBarNaiveOverrides() }, () => h(NCheckbox)),
          h(NButton, { size: 'small' }),
        ],
      },
    })
    const cssVar = (element: Element, name: string) =>
      (element as HTMLElement).style.getPropertyValue(name)

    const boxes = wrapper.findAll('.n-checkbox').map(({ element }) => element)
    expect(boxes).toHaveLength(4)
    for (const box of boxes) {
      const radius = parseFloat(cssVar(box, '--n-border-radius'))
      expect(radius).toBeGreaterThan(0)
      // Ab der halben Kantenlänge ist es ein Kreis; bis zu einem Drittel bleiben gerade Kanten.
      expect(radius).toBeLessThanOrEqual(parseFloat(cssVar(box, '--n-size')) / 3)
    }

    const button = wrapper.get('.n-button').element
    expect(cssVar(button, '--n-border-radius')).toBe(
      getComputedStyle(document.documentElement).getPropertyValue('--radius-sm').trim(),
    )
    wrapper.unmount()
  })

  // Naives dunkle Vorlage nimmt dafür eine eigene Farbe, nicht `primaryColor`.
  it.each(THEME_IDS)('färbt Schalter und Regler in %s mit dem Akzent', (id) => {
    document.documentElement.dataset.theme = id
    const wrapper = mount(NConfigProvider, {
      props: { theme: THEMES[id].isDark ? darkTheme : null, themeOverrides: buildNaiveOverrides() },
      slots: { default: () => [h(NSwitch, { value: true }), h(NSlider, { value: 50 })] },
    })
    const cssVar = (selector: string, name: string) =>
      (wrapper.get(selector).element as HTMLElement).style.getPropertyValue(name)

    expect(cssVar('.n-switch', '--n-rail-color-active')).toBe(accentOf(id))
    expect(cssVar('.n-slider', '--n-fill-color')).toBe(accentOf(id))
    wrapper.unmount()
  })

  /*
   * Ob die Farbe genug Abstand zur Fläche hat, misst `theme-tokens.py check`
   * (siehe `themeContrast.spec.ts`). Hier geht es darum, dass das Kästchen sie
   * auch trägt — und dass sie nicht auf andere Elemente übergreift.
   */
  it.each(THEME_IDS)('gibt in %s nur dem bedienbaren Kästchen den kräftigen Rand', (theme) => {
    document.documentElement.dataset.theme = theme
    const wrapper = mount(NConfigProvider, {
      props: { themeOverrides: buildNaiveOverrides() },
      slots: {
        default: () => [
          h(NCheckbox, { class: 'on-content' }),
          h(NCheckbox, { class: 'locked', disabled: true }),
          h(NConfigProvider, { themeOverrides: buildBarNaiveOverrides() }, () =>
            h(NCheckbox, { class: 'on-bar' }),
          ),
          h(NButton),
          h(NInput),
          h(NCard),
        ],
      },
    })
    const cssVar = (selector: string, name: string) =>
      (wrapper.get(selector).element as HTMLElement).style.getPropertyValue(name)
    const color = (name: string) => {
      const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
      expect(value).toMatch(/^\d+ \d+ \d+$/)
      return `rgb(${value.split(' ').join(', ')})`
    }

    expect(cssVar('.on-content', '--n-border')).toBe(`1px solid ${color('--text-muted')}`)
    expect(cssVar('.on-content', '--n-border-focus')).toBe(`1px solid ${color('--text-primary')}`)
    expect(cssVar('.on-bar', '--n-border')).toBe(`1px solid ${color('--text-bar-muted')}`)
    expect(cssVar('.on-bar', '--n-border-focus')).toBe(`1px solid ${color('--text-bar')}`)
    // Angehakt trägt es weiter den Akzent.
    expect(cssVar('.on-content', '--n-border-checked')).toBe(`1px solid ${color('--accent')}`)

    const quiet = color('--border-default')
    expect(cssVar('.locked', '--n-border-disabled')).toBe(`1px solid ${quiet}`)
    expect(cssVar('.n-button', '--n-border')).toBe(`1px solid ${quiet}`)
    expect(cssVar('.n-input', '--n-border')).toBe(`1px solid ${quiet}`)
    expect(cssVar('.n-card', '--n-border-color')).toBe(quiet)
    wrapper.unmount()
  })

  /*
   * Unter dem Mauszeiger malt Naive das leere Kästchen im Akzent, und der ist
   * nicht in jeder Palette kräftig genug. Die Regel dagegen steht in
   * `reset.css` und hängt an Klassennamen von Naive; benennt eine neue Version
   * sie um, greift die Regel still nicht mehr. `:hover` selbst kann happy-dom
   * nicht nachstellen, deshalb wird es für den Vergleich weggelassen.
   */
  it('trifft mit der Regel für den Mauszeiger nur das leere, bedienbare Kästchen', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/reset.css'), 'utf8')
    const rule = /^(\.n-checkbox[^{]*:hover[^{]*)\{\s*border: var\(--n-border-focus\);\s*\}/m.exec(css)
    const selector = rule?.[1]?.replace(':hover', '').trim() ?? ''
    expect(selector).not.toBe('')

    const hits = (props: Record<string, unknown>) => {
      const wrapper = mount(NCheckbox, { props })
      const count = wrapper.element.parentElement?.querySelectorAll(selector).length
      wrapper.unmount()
      return count
    }
    expect(hits({})).toBe(1)
    expect(hits({ checked: true })).toBe(0)
    expect(hits({ indeterminate: true })).toBe(0)
    expect(hits({ disabled: true })).toBe(0)
  })
})
