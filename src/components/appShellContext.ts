/**
 * Was `UxAppShell` seinen Kindern mitteilt — intern, nicht exportiert.
 *
 * Schwebende Elemente wie `UxBackToTop` sollen über der Statuszeile sitzen,
 * ohne dass die App deren Höhe oder Klassennamen kennt. Die Hülle weiß, was in
 * ihrem Statuszeilen-Platz steht, und misst es; wer es braucht, holt sich die
 * Höhe hier ab. Außerhalb einer Hülle gibt es keinen Wert, und der Grundabstand
 * gilt.
 */
import type { InjectionKey, Ref } from 'vue'

/** Höhe der Statuszeile der Hülle in px; 0 ohne Statuszeile. */
export const STATUSBAR_HEIGHT: InjectionKey<Readonly<Ref<number>>> = Symbol('ux-statusbar-height')
