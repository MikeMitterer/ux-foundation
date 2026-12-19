/**
 * Ist das Backend erreichbar? — einmal gebaut statt je App.
 *
 * Drei Apps fragten verschieden: im festen Takt, nur bei Anlass, aus der
 * Statuszeile heraus. Keine brach eine hängende Anfrage ab, keine hielt bei
 * verborgenem Tab an, keine meldete die Erholung. Hier steht die Mechanik:
 *
 * - **Eine Anfrage zur Zeit.** Gleichzeitige Prüfungen teilen sich die
 *   laufende; `ensureChecked` prüft nur, wenn das letzte Ergebnis zu alt ist.
 * - **Timeout.** Eine Prüfung, die hängt, wird abgebrochen und gilt als
 *   offline — ein Dienst, der nicht antwortet, ist für den Nutzer nicht da.
 * - **Takt, wenn gewünscht.** Ohne `intervalMs` wird nur auf Anlass geprüft.
 *   Mit Takt ruht die Abfrage bei verborgenem Tab, prüft beim Sichtbarwerden
 *   und beim Ereignis `online` sofort, und nach Fehlschlägen wächst der
 *   Abstand bis zu einer Obergrenze.
 * - **Erholung.** `onRecovered` meldet den Wechsel von offline zu online
 *   genau einmal — etwa um Daten neu zu laden.
 *
 * Was hier **nicht** steht: welcher Endpunkt, welcher Text, wie laut ein
 * Ausfall gemeldet wird. Den Endpunkt kennt die Prüffunktion der App; Texte
 * und die Meldung (ein stehender Toast über `useNotifier`) auch.
 */
import { getCurrentScope, onScopeDispose, readonly, ref, type Ref } from 'vue'

import type { BackendState } from '../components/UxStatusBar.vue'

/** Antwort der Prüffunktion; ohne Version genügt ein leeres Objekt oder nichts. */
export interface BackendHealthResult {
  version?: string
}

export interface BackendHealthOptions {
  /**
   * Fragt das Backend. Wirft oder lehnt ab, wenn es nicht erreichbar ist.
   * Das Signal bricht ab, sobald der Timeout greift — an `fetch` weitergeben.
   */
  check: (signal: AbortSignal) => Promise<BackendHealthResult | void>
  /** Takt der Abfrage in ms; ohne Angabe nur auf Anlass. */
  intervalMs?: number
  /** Obergrenze des wachsenden Abstands nach Fehlschlägen; Vorgabe das Achtfache des Takts. */
  maxIntervalMs?: number
  /** Wie lange eine Prüfung höchstens dauern darf; Vorgabe 5 s. */
  timeoutMs?: number
}

export interface BackendHealth {
  state: Readonly<Ref<BackendState>>
  /** Version laut letzter erfolgreicher Prüfung; leer nach einem Fehlschlag. */
  version: Readonly<Ref<string>>
  /** Zeitpunkt der letzten abgeschlossenen Prüfung (ms), `null` vor der ersten. */
  lastChecked: Readonly<Ref<number | null>>
  /** Prüft jetzt; läuft schon eine Prüfung, teilt sie sich diese. */
  checkNow: () => Promise<BackendState>
  /** Prüft nur, wenn das letzte Ergebnis älter ist als `maxAgeMs`. */
  ensureChecked: (maxAgeMs: number) => Promise<BackendState>
  /** Meldet den Wechsel von offline zu online; liefert eine Abmeldung. */
  onRecovered: (callback: () => void) => () => void
}

const DEFAULT_TIMEOUT_MS = 5000

export function useBackendHealth(options: BackendHealthOptions): BackendHealth {
  const state = ref<BackendState>('unknown')
  const version = ref('')
  const lastChecked = ref<number | null>(null)

  const recoveredListeners = new Set<() => void>()
  let running: Promise<BackendState> | null = null
  let failures = 0
  let timer: ReturnType<typeof setTimeout> | null = null
  let disposed = false

  async function runCheck(): Promise<BackendState> {
    // Vor dem ersten Ergebnis „wird geprüft“; danach bleibt der letzte Stand
    // stehen, bis der neue da ist — sonst flackerte der Punkt bei jeder Abfrage.
    if (state.value === 'unknown') state.value = 'checking'

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), options.timeoutMs ?? DEFAULT_TIMEOUT_MS)
    const previous = state.value

    let next: BackendState
    try {
      const result = await Promise.race([
        options.check(controller.signal),
        // Hält die Prüffunktion das Signal nicht ein, entscheidet trotzdem der Timeout.
        new Promise<never>((_, reject) => {
          controller.signal.addEventListener('abort', () => reject(new Error('timeout')))
        }),
      ])
      version.value = result?.version ?? ''
      next = 'online'
      failures = 0
    } catch {
      // Niemand bestätigt die alte Version mehr — sie stünde sonst als aktuell da.
      version.value = ''
      next = 'offline'
      failures += 1
    } finally {
      clearTimeout(timeout)
    }

    state.value = next
    lastChecked.value = Date.now()
    if (previous === 'offline' && next === 'online') {
      for (const callback of recoveredListeners) callback()
    }
    return next
  }

  function checkNow(): Promise<BackendState> {
    if (!running) {
      running = runCheck().finally(() => {
        running = null
        schedule()
      })
    }
    return running
  }

  function ensureChecked(maxAgeMs: number): Promise<BackendState> {
    if (lastChecked.value !== null && Date.now() - lastChecked.value <= maxAgeMs && !running) {
      return Promise.resolve(state.value)
    }
    return checkNow()
  }

  function onRecovered(callback: () => void): () => void {
    recoveredListeners.add(callback)
    return () => recoveredListeners.delete(callback)
  }

  // ─── Takt ─────────────────────────────────────────────────────────────────

  function hidden(): boolean {
    return typeof document !== 'undefined' && document.visibilityState === 'hidden'
  }

  /** Abstand zur nächsten Prüfung: wächst nach Fehlschlägen, bis zur Obergrenze. */
  function nextDelay(interval: number): number {
    const cap = options.maxIntervalMs ?? interval * 8
    return Math.min(interval * 2 ** failures, cap)
  }

  function schedule(): void {
    const interval = options.intervalMs
    if (!interval || disposed) return
    if (timer !== null) clearTimeout(timer)
    timer = null
    // Bei verborgenem Tab nichts planen; das Sichtbarwerden prüft sofort.
    if (hidden()) return
    timer = setTimeout(() => {
      timer = null
      void checkNow()
    }, nextDelay(interval))
  }

  function onVisibility(): void {
    if (hidden()) {
      if (timer !== null) clearTimeout(timer)
      timer = null
      return
    }
    void checkNow()
  }

  function onOnline(): void {
    void checkNow()
  }

  if (options.intervalMs && typeof window !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('online', onOnline)
    void checkNow()
  }

  function dispose(): void {
    disposed = true
    if (timer !== null) clearTimeout(timer)
    timer = null
    if (typeof window !== 'undefined') {
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('online', onOnline)
    }
    recoveredListeners.clear()
  }

  // In einer Komponente oder einem Store räumt der Bereich auf; außerhalb bleibt es aktiv.
  if (getCurrentScope()) onScopeDispose(dispose)

  return {
    state: readonly(state),
    version: readonly(version),
    lastChecked: readonly(lastChecked),
    checkNow,
    ensureChecked,
    onRecovered,
  }
}
