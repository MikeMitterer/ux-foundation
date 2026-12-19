/**
 * Hält einen Zustand mindestens so lange, wie er zu sehen sein soll.
 *
 * Anlass ist die Fortschrittsleiste: Ein Abruf aus einem Zwischenspeicher kann
 * nach Millisekunden fertig sein, und die Anzeige blitzte sonst nur auf.
 *
 * Bewusst getrennt vom Ladezustand selbst: Ob tatsächlich etwas läuft, weiß
 * die App. Ob eine Anzeige dem Auge noch einen Moment länger standhält, ist
 * eine Frage der Oberfläche.
 *
 * Das Gegenstück wäre, eine Anzeige erst nach einer Weile zu zeigen — das
 * vermeidet Flackern, ist hier aber falsch: Nach einem eigenen Klick will man
 * eine Bestätigung sehen, nicht nichts.
 */
import { onScopeDispose, ref, watch, type Ref } from 'vue'

/**
 * Vorgabe für die Mindestdauer: lang genug, dass die Leiste wahrnehmbar ist,
 * kurz genug, dass niemand auf sie wartet.
 */
export const MIN_VISIBLE_MS = 200

/**
 * @param source Der tatsächliche Zustand.
 * @param ms Wie lange er mindestens sichtbar bleibt, sobald er einschaltet.
 * @returns Derselbe Zustand, nur nicht kürzer als `ms`.
 */
export function useMinimumDuration(source: Ref<boolean>, ms = MIN_VISIBLE_MS): Ref<boolean> {
  const held = ref<boolean>(source.value)

  let timer: ReturnType<typeof setTimeout> | null = null
  // Ist die Frist des laufenden Durchgangs schon um?
  let expired = true

  function clear(): void {
    if (timer === null) return
    clearTimeout(timer)
    timer = null
  }

  watch(source, (active) => {
    if (active) {
      // Erneutes Anspringen setzt die Frist neu — sonst erbt ein zweiter
      // Abruf die Restzeit des ersten und wird zu kurz gezeigt.
      clear()
      expired = false
      held.value = true
      timer = setTimeout(() => {
        timer = null
        expired = true
        if (!source.value) held.value = false
      }, ms)
      return
    }

    // Läuft die Frist noch, schaltet der Zeitgeber ab, nicht dieser Zweig.
    if (expired) held.value = false
  })

  onScopeDispose(clear)

  return held
}
