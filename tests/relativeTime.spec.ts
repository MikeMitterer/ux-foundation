/** Alter eines Zeitstempels — als Zahl, ohne Formulierung, und mitlaufend. */
import { mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'

import { minutesSince, useMinutesSince } from '@ux/index'

const JETZT = Date.parse('2026-08-16T12:00:00Z')

describe('minutesSince', () => {
  it('rechnet volle Minuten', () => {
    expect(minutesSince('2026-08-16T11:58:30Z', JETZT)).toBe(1)
    expect(minutesSince('2026-08-16T09:00:00Z', JETZT)).toBe(180)
  })

  it('liefert null ohne Zeitstempel', () => {
    expect(minutesSince(null, JETZT)).toBeNull()
  })

  it('liefert null bei unlesbarem Zeitstempel', () => {
    expect(minutesSince('vorgestern', JETZT)).toBeNull()
  })

  it('gibt bei Zeitstempeln aus der Zukunft nicht negativ zurück', () => {
    // Kommt vor, wenn die Uhr der Gegenstelle vorgeht — „vor -3 Min" wäre Unsinn.
    expect(minutesSince('2026-08-16T12:05:00Z', JETZT)).toBe(0)
  })
})

describe('useMinutesSince', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: JETZT })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('zählt weiter, ohne dass sich der Zeitstempel ändert, und hört mit der Komponente auf', async () => {
    const timestamp = ref<string | null>('2026-08-16T11:58:00Z')
    const wrapper = mount({
      setup: () => ({ minutes: useMinutesSince(timestamp) }),
      template: '<span>{{ minutes }}</span>',
    })
    expect(wrapper.text()).toBe('2')

    vi.advanceTimersByTime(3 * 60_000)
    await nextTick()
    expect(wrapper.text()).toBe('5')

    wrapper.unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
