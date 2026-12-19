/**
 * Aktives Theme der Schaufenster-App.
 *
 * Der Ablauf liegt im Paket (`useThemeState`); hier steht nur, was diese App
 * dazu weiß: unter welchem Schlüssel sie die Wahl speichert. So zeigt das
 * Schaufenster dieselbe Einbindung, die eine App schreibt.
 */
import { useThemeState, type ThemeState } from '@ux/index'

const STORAGE_KEY = 'ux-foundation.theme'

export function useTheme(): ThemeState {
  return useThemeState({ storageKey: STORAGE_KEY })
}
