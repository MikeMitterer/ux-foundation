/**
 * Die Prüfung, ob das Backend erreichbar ist.
 *
 * Belegt wird, was ein Mensch bemerkt: Ein hängender Dienst gilt nach dem
 * Timeout als offline statt ewig „wird geprüft“; ein verborgener Tab fragt
 * nicht; nach der Rückkehr kommt genau ein Signal zum Neuladen; viele
 * gleichzeitige Anlässe erzeugen eine Anfrage, nicht viele.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope } from 'vue'

import { useBackendHealth, type BackendHealthOptions } from '@ux/index'

let visibility: DocumentVisibilityState = 'visible'
let scope = effectScope()

beforeEach(() => {
  vi.useFakeTimers()
  visibility = 'visible'
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => visibility })
  scope = effectScope()
})

afterEach(() => {
  scope.stop()
  vi.useRealTimers()
})

function health(options: BackendHealthOptions) {
  return scope.run(() => useBackendHealth(options))!
}

/** Eine Prüfung, die je nach Schalter gelingt oder scheitert. */
function switchable(version = '1.2.3') {
  const state = { up: true }
  const check = vi.fn(async () => {
    if (!state.up) throw new Error('down')
    return { version }
  })
  return { state, check }
}

describe('useBackendHealth', () => {
  it('teilt gleichzeitige Prüfungen und prüft mit ensureChecked nur, wenn das Ergebnis zu alt ist', async () => {
    const { check } = switchable()
    const h = health({ check })

    await Promise.all([h.checkNow(), h.checkNow(), h.ensureChecked(0)])
    expect(check).toHaveBeenCalledTimes(1)
    expect(h.state.value).toBe('online')
    expect(h.version.value).toBe('1.2.3')

    await h.ensureChecked(10_000)
    expect(check).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(10_001)
    await h.ensureChecked(10_000)
    expect(check).toHaveBeenCalledTimes(2)
  })

  it('bricht eine hängende Prüfung nach dem Timeout ab und meldet offline', async () => {
    let signal: AbortSignal | null = null
    const h = health({
      timeoutMs: 3000,
      check: (s) => {
        signal = s
        return new Promise(() => undefined)
      },
    })

    const result = h.checkNow()
    expect(h.state.value).toBe('checking')
    await vi.advanceTimersByTimeAsync(3000)

    expect(await result).toBe('offline')
    expect(signal!.aborted).toBe(true)
  })

  it('fragt ohne Takt nur auf Anlass', async () => {
    const { check } = switchable()
    health({ check })

    await vi.advanceTimersByTimeAsync(60_000)
    expect(check).not.toHaveBeenCalled()
  })

  it('verlängert nach Fehlschlägen den Abstand bis zur Obergrenze und fällt nach Erfolg zurück', async () => {
    const { state, check } = switchable()
    state.up = false
    health({ check, intervalMs: 1000, maxIntervalMs: 4000 })

    await vi.advanceTimersByTimeAsync(0) // Erste Prüfung beim Start: Fehlschlag 1
    expect(check).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(2000) // Abstand 2 s → Fehlschlag 2
    expect(check).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(3999) // Abstand 4 s, noch nicht fällig
    expect(check).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(1) // → Fehlschlag 3
    expect(check).toHaveBeenCalledTimes(3)

    state.up = true
    await vi.advanceTimersByTimeAsync(4000) // gedeckelt bei 4 s → Erfolg
    expect(check).toHaveBeenCalledTimes(4)
    await vi.advanceTimersByTimeAsync(1000) // wieder im Grundtakt
    expect(check).toHaveBeenCalledTimes(5)
  })

  it('fragt bei verborgenem Tab nicht und prüft beim Sichtbarwerden und bei online sofort', async () => {
    const { check } = switchable()
    const h = health({ check, intervalMs: 1000 })
    await vi.advanceTimersByTimeAsync(0)
    expect(check).toHaveBeenCalledTimes(1)

    visibility = 'hidden'
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(10_000)
    expect(check).toHaveBeenCalledTimes(1)

    // Eine Prüfung auf Anlass im verborgenen Tab setzt den Takt nicht wieder in Gang.
    await h.checkNow()
    await vi.advanceTimersByTimeAsync(10_000)
    expect(check).toHaveBeenCalledTimes(2)

    visibility = 'visible'
    document.dispatchEvent(new Event('visibilitychange'))
    await vi.advanceTimersByTimeAsync(0)
    expect(check).toHaveBeenCalledTimes(3)

    window.dispatchEvent(new Event('online'))
    await vi.advanceTimersByTimeAsync(0)
    expect(check).toHaveBeenCalledTimes(4)
  })

  it('meldet die Rückkehr genau einmal und leert die Version nach einem Fehlschlag', async () => {
    const { state, check } = switchable('2.0.0')
    const h = health({ check })
    const recovered = vi.fn()
    h.onRecovered(recovered)

    await h.checkNow()
    expect(recovered).not.toHaveBeenCalled() // unknown → online ist keine Rückkehr

    state.up = false
    await h.checkNow()
    expect(h.state.value).toBe('offline')
    expect(h.version.value).toBe('')

    state.up = true
    await h.checkNow()
    await h.checkNow()
    expect(recovered).toHaveBeenCalledTimes(1)
    expect(h.version.value).toBe('2.0.0')
  })
})
