/**
 * Die eingebetteten Mobil-Ansichten folgen einem Theme-Wechsel sofort.
 *
 * Jedes iframe ist ein eigenes Dokument mit eigenem Zustand. Wie bei der
 * Sprache (`showcaseLocaleSync.spec.ts`) läuft die Ansage über einen Kanal und
 * nicht über den Speicher, der ausfallen darf.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_CHANNEL, useTheme } from '../showcase/src/composables/useTheme'

const other = new BroadcastChannel(THEME_CHANNEL)
const received: unknown[] = []
other.addEventListener('message', (event) => received.push(event.data))

describe('Theme über Dokumentgrenzen', () => {
  beforeEach(async () => {
    useTheme().setTheme('classic')
    await vi.waitFor(() => expect(received).toContain('classic'))
    received.length = 0
  })

  afterEach(() => {
    received.length = 0
  })

  it('übernimmt eine Wahl aus einem anderen Dokument, samt Palette am Wurzelelement', async () => {
    other.postMessage('sepia')

    await vi.waitFor(() => expect(useTheme().current.value).toBe('sepia'))
    expect(document.documentElement.dataset.theme).toBe('sepia')
  })

  it('sagt die eigene Wahl den anderen Dokumenten an', async () => {
    useTheme().setTheme('meadow')

    await vi.waitFor(() => expect(received).toEqual(['meadow']))
  })

  it('gibt eine empfangene Wahl nicht weiter — sonst antworteten sich die Dokumente endlos', async () => {
    other.postMessage('sepia')
    await vi.waitFor(() => expect(useTheme().current.value).toBe('sepia'))
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(received).toEqual([])
  })

  it('ignoriert, was keine Palette ist', async () => {
    other.postMessage('gibtesnicht')
    other.postMessage({ unexpected: true })
    await new Promise((resolve) => setTimeout(resolve, 50))

    expect(useTheme().current.value).toBe('classic')
  })
})
