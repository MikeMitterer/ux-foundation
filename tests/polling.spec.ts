/**
 * Nachladen im Takt.
 *
 * Belegt wird, was ein Mensch bemerkt: Die Ansicht bleibt von selbst aktuell;
 * ein langsames Backend bekommt keine zweite Anfrage; ein verborgener Tab
 * fragt nicht und zeigt nach der Rückkehr sofort den neuen Stand; nach dem
 * Verlassen der Ansicht fragt niemand mehr.
 */
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { effectScope, watchEffect } from 'vue'

import { usePolling, type Polling } from '@ux/index'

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

function polling(...args: Parameters<typeof usePolling>): Polling {
  return scope.run(() => usePolling(...args))!
}

function show(state: DocumentVisibilityState): void {
  visibility = state
  document.dispatchEvent(new Event('visibilitychange'))
}

/** Ein Laden, das erst endet, wenn der Test es freigibt. */
function pending() {
  let release = (): void => undefined
  const work = vi.fn(() => new Promise<void>((resolve) => (release = resolve)))
  return { work, release: () => release() }
}

describe('usePolling', () => {
  it('ruft die Aufgabe im Abstand auf, zum ersten Mal nach einem Abstand', async () => {
    const task = vi.fn(async () => undefined)
    polling(task, 1000)

    await vi.advanceTimersByTimeAsync(999)
    expect(task).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1)
    expect(task).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(2000)
    expect(task).toHaveBeenCalledTimes(3)
  })

  it('startet kein zweites Laden, solange eines läuft, auch nicht beim Sichtbarwerden', async () => {
    const { work, release } = pending()
    const { busy } = polling(work, 1000)

    await vi.advanceTimersByTimeAsync(5000)
    expect(work).toHaveBeenCalledTimes(1)
    expect(busy.value).toBe(true)

    show('hidden')
    show('visible')
    expect(work).toHaveBeenCalledTimes(1)

    release()
    await vi.advanceTimersByTimeAsync(0)
    expect(busy.value).toBe(false)
    await vi.advanceTimersByTimeAsync(1000)
    expect(work).toHaveBeenCalledTimes(2)
  })

  it('ruht bei verborgenem Tab und lädt beim Sichtbarwerden sofort', async () => {
    const task = vi.fn(async () => undefined)
    polling(task, 1000)

    show('hidden')
    await vi.advanceTimersByTimeAsync(10_000)
    expect(task).not.toHaveBeenCalled()

    show('visible')
    expect(task).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(1000)
    expect(task).toHaveBeenCalledTimes(2)
  })

  it('setzt aus, solange ein angemeldetes Laden läuft, und reicht dessen Ergebnis durch', async () => {
    const task = vi.fn(async () => undefined)
    const { during } = polling(task, 1000)
    const click = pending()

    const loaded = during(async () => {
      await click.work()
      return 'Stand'
    })
    await vi.advanceTimersByTimeAsync(5000)
    expect(task).not.toHaveBeenCalled()

    click.release()
    expect(await loaded).toBe('Stand')
    await vi.advanceTimersByTimeAsync(1000)
    expect(task).toHaveBeenCalledTimes(1)
  })

  it('läuft nach einem gescheiterten angemeldeten Laden weiter', async () => {
    const task = vi.fn(async () => undefined)
    const { during } = polling(task, 1000)

    await expect(during(() => Promise.reject(new Error('down')))).rejects.toThrow('down')
    await vi.advanceTimersByTimeAsync(1000)
    expect(task).toHaveBeenCalledTimes(1)
  })

  it('lässt Schläge aus, solange es nichts nachzuladen gibt', async () => {
    const task = vi.fn(async () => undefined)
    let wanted = false
    polling(task, 1000, () => wanted)

    await vi.advanceTimersByTimeAsync(3000)
    show('hidden')
    show('visible')
    expect(task).not.toHaveBeenCalled()

    wanted = true
    await vi.advanceTimersByTimeAsync(1000)
    expect(task).toHaveBeenCalledTimes(1)
  })

  it('löst in einem watchEffect, der über during lädt, kein weiteres Laden aus', async () => {
    // Ab dem fünften Laden bleibt es hängen: Im Fehlerfall wird der Test rot, statt endlos zu laufen.
    const load = vi.fn((): Promise<void> => (load.mock.calls.length < 5 ? Promise.resolve() : new Promise(() => undefined)))
    const { during } = polling(async () => undefined, 1000)

    scope.run(() => watchEffect(() => void during(load)))
    await vi.advanceTimersByTimeAsync(500)
    expect(load).toHaveBeenCalledTimes(1)
  })

  it('endet mit seiner Komponente, auch wenn dann noch ein Laden läuft', async () => {
    const { work, release } = pending()
    const wrapper = mount({
      setup() {
        usePolling(work, 1000)
        return () => null
      },
    })
    await vi.advanceTimersByTimeAsync(1000)
    expect(work).toHaveBeenCalledTimes(1)

    wrapper.unmount()
    release()
    show('visible')
    await vi.advanceTimersByTimeAsync(5000)
    expect(work).toHaveBeenCalledTimes(1)
  })
})
