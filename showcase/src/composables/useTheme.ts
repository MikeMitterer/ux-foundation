/**
 * Aktives Theme der Schaufenster-App.
 *
 * Der Ablauf liegt im Paket (`useThemeState`); hier steht nur, was diese App
 * dazu weiß: unter welchem Schlüssel sie die Wahl speichert — und dass sie sich
 * im Mobil-Abschnitt selbst einbettet. Jedes iframe hat seinen eigenen Zustand
 * und erfährt eine Wahl über den Kanal unten. Warum ein Kanal und nicht das
 * `storage`-Ereignis, steht beim Gegenstück für die Sprache in `i18n/index.ts`.
 */
import { isThemeId, useThemeState, type ThemeId, type ThemeState } from '@ux/index'

const STORAGE_KEY = 'ux-foundation.theme'

/** Name des Kanals, über den die Dokumente einander die Wahl mitteilen. */
export const THEME_CHANNEL = 'ux-foundation.showcase.theme'

const state = useThemeState({ storageKey: STORAGE_KEY })

const themeChannel =
  typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel(THEME_CHANNEL)

// Über den Zustand des Pakets, nicht über `setTheme` unten: Sonst sagte jedes
// Dokument die empfangene Wahl wieder an.
themeChannel?.addEventListener('message', (event) => {
  const announced: unknown = event.data
  if (typeof announced === 'string' && isThemeId(announced)) state.setTheme(announced)
})

function setTheme(theme: ThemeId): void {
  state.setTheme(theme)
  themeChannel?.postMessage(theme)
}

export function useTheme(): ThemeState {
  return { ...state, setTheme }
}
