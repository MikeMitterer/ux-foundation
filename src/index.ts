/**
 * Gemeinsames Fundament der Oberflächen.
 *
 * Hier liegt, was **kein Urteil** enthält und deshalb in keiner App ein
 * zweites Mal entstehen darf: die Farb-Token aller Themes, die Skalen, der
 * Reset, die Schrifteinbindung, die wiederkehrenden Navigationssymbole,
 * die Brücke, die aus den Token die Naive-UI-Overrides baut, dazu die
 * gemeinsamen Komponenten und Composables.
 *
 * Was hier **nicht** liegt: Entscheidungen. Warum die Einstellungen links
 * stehen, warum es keinen Hamburger gibt, wie sich ein Dialog verhält — das
 * steht im `ux-conventions`-Skill und braucht einen Menschen, der es liest.
 *
 * Die Stylesheets werden nicht von hier exportiert, sondern einzeln
 * importiert, damit eine App auch nur Teile übernehmen kann:
 *
 * ```ts
 * import '@mmit/ux-foundation/styles/fonts.css'
 * import '@mmit/ux-foundation/styles/tokens.css'
 * import '@mmit/ux-foundation/styles/reset.css'
 * ```
 *
 * ```scss
 * // vite.config.ts → css.preprocessorOptions.scss.additionalData
 * @use '@mmit/ux-foundation/styles/shared' as *;
 * ```
 */

export {
  DEFAULT_DARK_THEME,
  DEFAULT_LIGHT_THEME,
  isThemeId,
  THEME_IDS,
  THEMES,
  type ThemeId,
  type ThemeInfo,
} from './theme/themes'

export { buildBarNaiveOverrides, buildNaiveOverrides } from './theme/naive'

export {
  NAV_ICON_NAMES,
  NAV_ICONS,
  type IconDefinition,
  type IconPath,
  type NavIconName,
} from './icons/navIcons'

export { default as UxIcon } from './icons/UxIcon.vue'

export { default as UxAppShell } from './components/UxAppShell.vue'
export { default as UxTopbar } from './components/UxTopbar.vue'
export { default as UxNavItem } from './components/UxNavItem.vue'
export { default as UxInfoHint } from './components/UxInfoHint.vue'
export { default as UxCaret } from './components/UxCaret.vue'
export { default as UxThemePicker } from './components/UxThemePicker.vue'
export { default as UxNotificationProvider } from './components/UxNotificationProvider.vue'
export { default as UxStatusBar } from './components/UxStatusBar.vue'
export { default as UxInlineNumber } from './components/UxInlineNumber.vue'
export { default as UxConfirmDialog } from './components/UxConfirmDialog.vue'
export { default as UxRefreshButton } from './components/UxRefreshButton.vue'
export { default as UxBackToTop } from './components/UxBackToTop.vue'
export { default as UxAboutPanel } from './components/UxAboutPanel.vue'
export type { AboutLink, AboutProvider } from './components/UxAboutPanel.vue'
export { default as UxLanguagePicker } from './components/UxLanguagePicker.vue'
export type { LanguageOption } from './components/UxLanguagePicker.vue'
export { default as UxTopProgress } from './components/UxTopProgress.vue'
export { default as UxSettingsTabs } from './components/UxSettingsTabs.vue'
export type { SettingsTabItem } from './components/UxSettingsTabs.vue'
export type { BackendState } from './components/UxStatusBar.vue'

export {
  useStateNotification,
  type StateNotificationAction,
  type StateNotificationOptions,
} from './composables/useStateNotification'
export {
  useBackendHealth,
  type BackendHealth,
  type BackendHealthOptions,
  type BackendHealthResult,
} from './composables/useBackendHealth'
export { usePolling, type Polling } from './composables/usePolling'
export { useNotifier, type Notifier, type NotifyOptions } from './composables/useNotifier'
export { minutesSince, useMinutesSince } from './composables/useRelativeTime'
export { MIN_VISIBLE_MS, useMinimumDuration } from './composables/useMinimumDuration'
export { browserLocale, detectLocale, persistLocale } from './composables/localeDetection'
export { safeStorage } from './composables/safeStorage'
export {
  applyTheme,
  readStoredTheme,
  systemTheme,
  useThemeState,
  type ThemeState,
  type ThemeStateOptions,
} from './composables/themeState'
export { useNaiveThemeOverrides } from './composables/useNaiveThemeOverrides'
export {
  BREAKPOINTS,
  COMPACT_BREAKPOINT_PX,
  useIsCompact,
  type BreakpointName,
} from './composables/useBreakpoint'
