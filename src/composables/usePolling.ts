/**
 * Im Takt nachladen — ohne den Zeitgeber in jeder App selbst zu bauen.
 *
 * - **Ein Laden zur Zeit.** Der Abstand zählt ab dem Ende des letzten Ladens.
 *   Ein langsames Backend bekommt deshalb keine zweite Anfrage.
 * - **Ruhe bei verborgenem Tab.** Wird er wieder sichtbar, lädt der Takt
 *   sofort: Wer zurückkommt, soll nicht auf den alten Stand schauen.
 * - **Laden außerhalb des Takts**, etwa nach einem Klick, meldet die App über
 *   `during` an; danach beginnt der Abstand von vorn.
 *
 * Was hier **nicht** steht: das erste Laden (die Ansicht stößt es selbst an,
 * über `during`), die Behandlung von Fehlern und ein Timeout. Eine Aufgabe,
 * die nie endet, hält den Takt an.
 *
 * ```ts
 * const { during, busy } = usePolling(load, 30_000)
 * onMounted(() => during(load))
 * ```
 */
import { getCurrentScope, onScopeDispose, readonly, ref, type Ref } from 'vue'

export interface Polling {
  /** Führt ein Laden desselben Stands aus; bis es endet, setzt der Takt aus. */
  during: <T>(work: () => Promise<T>) => Promise<T>
  /** Ob gerade geladen wird, vom Takt oder über `during`. */
  busy: Readonly<Ref<boolean>>
}

/** Ohne Dokument (Rendern am Server) sieht niemand zu, also ruht der Takt auch dort. */
function resting(): boolean {
  return typeof document === 'undefined' || document.visibilityState === 'hidden'
}

/**
 * @param task Lädt nach; behandelt seine Fehler selbst.
 * @param intervalMs Abstand in ms; als Funktion wird er vor jedem Schlag neu erfragt.
 * @param wanted Ob es gerade etwas nachzuladen gibt; ohne Angabe immer.
 */
export function usePolling(
  task: () => Promise<unknown>,
  intervalMs: number | (() => number),
  wanted: () => boolean = () => true,
): Polling {
  // Gezählt wird neben `busy`: Läse `during` den Ref, hinge ein `watchEffect`,
  // der darüber lädt, an ihm und lüde endlos.
  let running = 0
  const busy = ref(false)
  let timer: ReturnType<typeof setTimeout> | null = null
  let disposed = false

  function cancel(): void {
    if (timer !== null) clearTimeout(timer)
    timer = null
  }

  function schedule(): void {
    cancel()
    if (disposed || resting()) return
    timer = setTimeout(beat, typeof intervalMs === 'function' ? intervalMs() : intervalMs)
  }

  function beat(): void {
    if (wanted()) void during(task)
    else schedule()
  }

  async function during<T>(work: () => Promise<T>): Promise<T> {
    cancel()
    running += 1
    busy.value = true
    try {
      return await work()
    } finally {
      running -= 1
      if (running === 0) {
        busy.value = false
        schedule()
      }
    }
  }

  function onVisibility(): void {
    if (resting()) cancel()
    // Läuft noch ein Laden, plant dessen Ende den nächsten Schlag.
    else if (running === 0) beat()
  }

  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)
  schedule()

  function dispose(): void {
    disposed = true
    cancel()
    if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility)
  }

  // In einer Komponente oder einem Store räumt der Bereich auf; außerhalb bleibt der Takt aktiv.
  if (getCurrentScope()) onScopeDispose(dispose)

  return { during, busy: readonly(busy) }
}
