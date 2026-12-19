/**
 * Das aktive Theme einer App: Vorgabe, gespeicherte Wahl, Setzen am Dokument.
 *
 * Die Paletten liegen in `tokens.css`, ihre Kennungen in `THEME_IDS`. Hier
 * steht der Ablauf, den jede App sonst selbst schreibt — und der in mehreren
 * Apps fast gleich, aber nie ganz gleich dastand.
 *
 * Die App gibt nur ihren Speicherschlüssel vor. Gespeichert wird im
 * `localStorage` (über `safeStorage`), nicht in einer Datenbank: Die Wahl muss
 * beim allerersten Bild feststehen, sonst blitzt kurz das falsche Theme auf.
 * Deshalb gehört `init()` in `main.ts`, **vor** `mount()`.
 */
import { computed, readonly, ref, type ComputedRef, type Ref } from 'vue'

import {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  isThemeId,
  THEMES,
  type ThemeId,
  type ThemeInfo,
} from '../theme/themes'
import { safeStorage } from './safeStorage'

export interface ThemeStateOptions {
  /** Schlüssel im `localStorage` — je App ein eigener. */
  storageKey: string
  /**
   * Werte eines früheren Speicherformats und die Palette, die sie heute
   * meinen — etwa `{ dark: DEFAULT_DARK_THEME }` für einen alten
   * Hell/Dunkel-Schalter. Was hier fehlt und keine Palette ist, fällt auf die
   * Systemvorgabe.
   */
  legacy?: Readonly<Record<string, ThemeId>>
}

export interface ThemeState {
  /** Gerade aktive Palette; geändert wird sie nur über `setTheme`. */
  current: Readonly<Ref<ThemeId>>
  info: ComputedRef<ThemeInfo>
  isDark: ComputedRef<boolean>
  /** Wahl des Nutzers: setzt die Palette am Dokument und merkt sie sich. */
  setTheme: (theme: ThemeId) => void
  /** Gespeicherte Wahl oder Systemvorgabe übernehmen — einmal vor `mount()`. */
  init: () => void
}

/**
 * Vorgabe ohne eigene Wahl: die dunkle oder helle Standardpalette nach dem
 * Betriebssystem.
 *
 * Ohne `matchMedia` (Testumgebung, ältere Umgebungen) gilt dunkel, weil die
 * Sammlung überwiegend dunkle Paletten mitbringt.
 */
export function systemTheme(): ThemeId {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return DEFAULT_DARK_THEME
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? DEFAULT_DARK_THEME
    : DEFAULT_LIGHT_THEME
}

/**
 * Liest die gespeicherte Wahl.
 *
 * Ein unbekannter Wert — eine Palette, die es nicht mehr gibt — fällt auf die
 * Systemvorgabe. Ohne diese Prüfung stünde ein ungültiges `data-theme` am
 * Wurzelelement, und die App wäre farblos.
 */
export function readStoredTheme(options: ThemeStateOptions): ThemeId {
  const stored = safeStorage.read(options.storageKey)
  if (isThemeId(stored)) return stored
  /*
   * `hasOwn`, damit ein gespeichertes „constructor" nicht den Prototyp trifft.
   * Der Wert wird danach trotzdem auf `undefined` geprüft: Apps mit
   * `noUncheckedIndexedAccess` lesen diese Quelle mit ihren Einstellungen, und
   * dort ist jeder Indexzugriff möglicherweise leer.
   */
  const legacy =
    stored !== null && options.legacy && Object.hasOwn(options.legacy, stored)
      ? options.legacy[stored]
      : undefined
  return legacy ?? systemTheme()
}

/**
 * Setzt die Palette am Wurzelelement — die Token hängen an `data-theme`.
 *
 * `color-scheme` gleich mit: Danach richten sich Formularelemente und
 * Bildlaufleisten des Browsers.
 */
export function applyTheme(theme: ThemeId): void {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = THEMES[theme].isDark ? 'dark' : 'light'
}

/*
 * Ein Zustand je Speicherschlüssel: Kopfzeile, Einstellungen und die
 * Naive-Overrides lesen dieselbe Palette, ohne dass jemand sie weiterreicht.
 */
const states = new Map<string, Ref<ThemeId>>()

/**
 * Theme-Zustand der App, geteilt von allen Aufrufern mit demselben Schlüssel.
 *
 * `init()` schreibt nichts in den Speicher: Wer nie selbst gewählt hat, folgt
 * weiter dem System, auch wenn es später umschaltet. Erst `setTheme` hält eine
 * Wahl fest.
 *
 * @param options Speicherschlüssel und optional die Übersetzung alter Werte.
 */
export function useThemeState(options: ThemeStateOptions): ThemeState {
  let current = states.get(options.storageKey)
  if (!current) {
    current = ref<ThemeId>(readStoredTheme(options))
    states.set(options.storageKey, current)
  }
  const state = current

  const info = computed(() => THEMES[state.value])
  const isDark = computed(() => info.value.isDark)

  function setTheme(theme: ThemeId): void {
    state.value = theme
    applyTheme(theme)
    // Misslingt das Schreiben (privater Modus), gilt die Wahl für diese Sitzung.
    safeStorage.write(options.storageKey, theme)
  }

  function init(): void {
    const theme = readStoredTheme(options)
    state.value = theme
    applyTheme(theme)
  }

  return { current: readonly(state), info, isDark, setTheme, init }
}
