/**
 * Hält einen Hinweis von Naive UI seitlich im Bildschirm.
 *
 * Naive richtet ihn am Auslöser aus und wechselt bei Platzmangel nur die
 * Kante, an der er anliegt. Steht der Auslöser in der Mitte eines schmalen
 * Bildschirms, ragt er an beiden Kanten hinaus. Verschieben kann Naives Unterbau
 * zwar (`internalShift`), der Tooltip reicht den Schalter aber nicht durch.
 *
 * Gemessen und verschoben wird Naives Hülle um den Hinweis, nicht er selbst:
 * Bliebe sie stehen, ragte sie leer hinaus, und die Seite rollte waagrecht.
 *
 * Naive richtet beim Öffnen, Scrollen und Ändern der Fenstergröße neu aus und
 * schreibt dabei jedes Mal `v-placement` an die Hülle. Daran hängt die Messung,
 * nicht an einem geratenen Zeitpunkt. Heißen Hülle oder Attribut nach einem
 * Update anders, schlagen die Tests zu `UxInfoHint` an.
 *
 * Bewusst **nicht** aus `index.ts` exportiert: ein Baustein für das Paket.
 *
 * @param body Element im Hinweis; da, solange er offen ist.
 * @returns Verschiebung nach rechts in Pixeln, negativ nach links — um so viel
 *   muss der Pfeil zurück, damit er weiter auf den Auslöser zeigt.
 */
import { ref, watch, type Ref } from 'vue'

/** Abstand zum Bildschirmrand in Pixeln. */
const EDGE = 8

/** Beide Außenabstände gegengleich: So bleibt der Platz für die Breite derselbe. */
function moveBy(shell: HTMLElement, pixels: number): void {
  shell.style.marginLeft = `${pixels}px`
  shell.style.marginRight = `${-pixels}px`
}

export function useViewportShift(body: Readonly<Ref<HTMLElement | null>>): Readonly<Ref<number>> {
  const shift = ref(0)

  function measure(shell: HTMLElement): void {
    // Ohne die vorige Verschiebung messen.
    moveBy(shell, 0)
    const { left, right } = shell.getBoundingClientRect()
    const room = document.documentElement.clientWidth - EDGE - right
    // Links geht vor: Passt beides nicht, bleibt der Anfang lesbar.
    shift.value = Math.max(EDGE - left, Math.min(0, room))
    moveBy(shell, shift.value)
  }

  watch(body, (element, _, onCleanup) => {
    const shell = element?.closest<HTMLElement>('.v-binder-follower-content')
    if (!shell) return
    const observer = new MutationObserver(() => measure(shell))
    observer.observe(shell, { attributeFilter: ['v-placement'] })
    onCleanup(() => observer.disconnect())
    // Falls Naive schon vorher ausgerichtet hat.
    measure(shell)
  }, { flush: 'post' })

  return shift
}
