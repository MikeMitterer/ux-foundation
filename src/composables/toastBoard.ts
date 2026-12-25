/**
 * Was gerade an Meldungen steht — von `UxNotificationProvider` an
 * `useStateNotification`.
 *
 * Naive verdrängt bei voller Anzeige die älteste Meldung, ohne es dem zu sagen,
 * der sie angelegt hat; entstehen mehrere im selben Augenblick, gibt es dafür
 * kein einziges Ereignis. Gefragt wird deshalb die Liste selbst.
 *
 * Intern: Eine App braucht das nicht, es steht nicht in `index.ts`.
 */
import type { InjectionKey } from 'vue'
import type { NotificationReactive } from 'naive-ui'

export interface ToastBoard {
  /** Steht diese Meldung noch in Naives Liste? Auch, solange sie ausblendet. */
  has: (toast: NotificationReactive) => boolean
  /** Passt noch eine dazu, ohne eine andere zu verdrängen? */
  hasRoom: () => boolean
}

export const TOAST_BOARD: InjectionKey<ToastBoard> = Symbol('ux-toast-board')
