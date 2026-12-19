/**
 * Ein nachgestelltes Backend für das Schaufenster — ein- und ausschaltbar.
 *
 * Eine Stelle für Statuszeile und Demo-Block: Beide sehen denselben Zustand,
 * wie in einer App, in der die Statuszeile und eine Ansicht dasselbe Backend
 * meinen. Die Prüfung dauert kurz, damit „wird geprüft“ sichtbar ist.
 */
import { ref } from 'vue'

import { useBackendHealth } from '@ux/index'

const RESPONSE_MS = 300
const DEMO_VERSION = '0.5.0'

/** Ist das nachgestellte Backend erreichbar? */
const reachable = ref(true)
/** Wie oft die Erholung ein Neuladen ausgelöst hätte. */
const reloads = ref(0)

const health = useBackendHealth({
  intervalMs: 5000,
  maxIntervalMs: 20_000,
  timeoutMs: 2000,
  check: async () => {
    await new Promise((resolve) => setTimeout(resolve, RESPONSE_MS))
    if (!reachable.value) throw new Error('nicht erreichbar')
    return { version: DEMO_VERSION }
  },
})

health.onRecovered(() => {
  reloads.value += 1
})

export function useDemoBackend() {
  return { health, reachable, reloads }
}
