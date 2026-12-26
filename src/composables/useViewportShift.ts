/**
 * Hält einen Hinweis von Naive UI seitlich im Bildschirm.
 *
 * Naive richtet ihn am Auslöser aus und wechselt bei Platzmangel nur die
 * Kante, an der er anliegt. Steht der Auslöser in der Mitte eines schmalen
 * Bildschirms, ragt er an beiden Kanten hinaus. Verschieben kann Naives Unterbau
 * zwar (`internalShift`), der Tooltip reicht den Schalter aber nicht durch.
 *
 * Gemessen und verschoben wird Naives Hülle um den Hinweis, nicht er selbst:
 * Bliebe sie stehen, ragte sie leer hinaus, und die Seite rollte waagrecht. Naive
 * setzt an ihr nur `transform`, `left` ist frei. Heißt sie nach einem Update
 * anders, schlägt der Test zu `UxInfoHint` an.
 *
 * Bewusst **nicht** aus `index.ts` exportiert: ein Baustein für das Paket.
 *
 * @param body Element im Hinweis; da, solange er offen ist.
 * @param syncPosition Lässt Naive den Hinweis neu ausrichten.
 * @returns Verschiebung nach rechts in Pixeln, negativ nach links — um so viel
 *   muss der Pfeil zurück, damit er weiter auf den Auslöser zeigt.
 */
import { onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue'

/** Abstand zum Bildschirmrand in Pixeln. */
const EDGE = 8

export function useViewportShift(
  body: Readonly<Ref<HTMLElement | null>>,
  syncPosition: () => void,
): Readonly<Ref<number>> {
  const shift = ref(0)

  function measure(): void {
    const shell = body.value?.closest<HTMLElement>('.v-binder-follower-content')
    if (!shell) return
    // Ohne die vorige Verschiebung messen.
    shell.style.left = '0px'
    syncPosition()
    const { left, right } = shell.getBoundingClientRect()
    const room = document.documentElement.clientWidth - EDGE - right
    // Links geht vor: Passt beides nicht, bleibt der Anfang lesbar.
    shift.value = Math.max(EDGE - left, Math.min(0, room))
    shell.style.left = `${shift.value}px`
  }

  // Im nächsten Bild: Dann hat Naive ihn ausgerichtet, gezeichnet ist er noch nicht.
  const measureNextFrame = (): void => {
    requestAnimationFrame(measure)
  }

  watch(body, (element) => {
    if (element) measureNextFrame()
  }, { flush: 'post' })
  onMounted(() => window.addEventListener('resize', measureNextFrame))
  onBeforeUnmount(() => window.removeEventListener('resize', measureNextFrame))

  return shift
}
