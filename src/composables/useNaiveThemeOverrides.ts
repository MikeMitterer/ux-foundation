/**
 * Naive-Overrides, die dem Theme folgen.
 *
 * Die Brücke (`buildNaiveOverrides`, `buildBarNaiveOverrides`) liest die
 * Farben aus den gesetzten CSS-Variablen. Wann sie lesen muss, ist die Falle:
 *
 * - **Beim ersten Bild synchron.** Wartet man bis nach dem Einhängen, malt
 *   Naive UI ein Bild lang in seinen eigenen Farben, bevor der Akzent der
 *   Palette greift. Das setzt voraus, dass `data-theme` schon steht —
 *   `useThemeState().init()` in `main.ts`, vor `mount()`.
 * - **Nach jedem Wechsel erneut**, sobald das neue `data-theme` gesetzt ist.
 *   `setTheme` setzt es sofort; der Beobachter läuft erst danach.
 */
import type { GlobalThemeOverrides } from 'naive-ui'
import { shallowRef, watch, type Ref, type WatchSource } from 'vue'

/**
 * @param build Die Brücke, die aus den Token die Overrides baut.
 * @param theme Die aktive Palette, etwa `useThemeState(...).current`.
 * @returns Die Overrides für `NConfigProvider`.
 */
export function useNaiveThemeOverrides(
  build: () => GlobalThemeOverrides,
  theme: WatchSource<string>,
): Ref<GlobalThemeOverrides> {
  const overrides = shallowRef<GlobalThemeOverrides>(build())

  // `post`: nach dem Neuzeichnen — dann steht auch ein `data-theme`, das eine
  // App über einen eigenen Beobachter setzt, sicher am Element.
  watch(
    theme,
    () => {
      overrides.value = build()
    },
    { flush: 'post' },
  )

  return overrides
}
