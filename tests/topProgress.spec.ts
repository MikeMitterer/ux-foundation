/**
 * Fortschrittsleiste und Mindestdauer.
 *
 * Stand in zwei Apps, eine davon ohne Namen für Hilfstechnik und ohne Stand
 * in Zahlen. Belegt wird, was ein Mensch bemerkt: ob die Leiste erscheint, ob
 * ein Vorleseprogramm ihren Stand kennt, und dass ein sehr schneller Abruf
 * die Leiste nicht nur aufblitzen lässt.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { effectScope, nextTick, ref } from 'vue'

import { MIN_VISIBLE_MS, UxTopProgress, useMinimumDuration } from '@ux/index'

describe('UxTopProgress', () => {
  it('steht nur im Dokument, solange etwas läuft', () => {
    const wrapper = mount(UxTopProgress, { props: { active: false, label: 'Kurse laden' } })

    expect(wrapper.find('[role="progressbar"]').exists()).toBe(false)
  })

  it('nennt mit Prozentwert Namen und Stand für Hilfstechnik', () => {
    const wrapper = mount(UxTopProgress, {
      props: { active: true, percent: 42.4, label: 'Kurse laden' },
    })
    const bar = wrapper.get('[role="progressbar"]')

    expect(bar.attributes('aria-label')).toBe('Kurse laden')
    expect(bar.attributes('aria-valuenow')).toBe('42')
    expect(bar.attributes('aria-valuemin')).toBe('0')
    expect(bar.attributes('aria-valuemax')).toBe('100')
  })

  it('zeigt ohne messbaren Stand den laufenden Balken und keine Zahl', () => {
    const wrapper = mount(UxTopProgress, { props: { active: true, label: 'Abgleich' } })
    const bar = wrapper.get('[role="progressbar"]')

    expect(bar.classes()).toContain('ux-top-progress--indeterminate')
    expect(bar.attributes('aria-valuenow')).toBeUndefined()
  })

  // 0 von 0 ergibt NaN, 1 von 0 unendlich: Beides ist kein Stand.
  it.each([NaN, Infinity])('behandelt %s wie einen unbekannten Stand', (percent) => {
    const wrapper = mount(UxTopProgress, { props: { active: true, percent, label: 'Abgleich' } })
    const bar = wrapper.get('[role="progressbar"]')

    expect(bar.classes()).toContain('ux-top-progress--indeterminate')
    expect(bar.attributes('aria-valuenow')).toBeUndefined()
    expect(bar.attributes('aria-valuemax')).toBeUndefined()
    expect(bar.get('div > div').attributes('style')).toBeUndefined()
  })
})

describe('useMinimumDuration', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  /** Startet das Composable in einem eigenen Scope, wie in einer Komponente. */
  function held(source = ref(false), ms = MIN_VISIBLE_MS) {
    const scope = effectScope()
    const value = scope.run(() => useMinimumDuration(source, ms))!
    return { source, value, scope }
  }

  it('hält einen kurzen Zustand mindestens die Frist sichtbar', async () => {
    const { source, value } = held()

    source.value = true
    await nextTick()
    source.value = false
    await nextTick()
    expect(value.value).toBe(true)

    vi.advanceTimersByTime(MIN_VISIBLE_MS)
    expect(value.value).toBe(false)
  })

  it('hält die Frist auch, wenn der Zustand schon beim Start gilt', async () => {
    const { source, value } = held(ref(true))

    source.value = false
    await nextTick()
    expect(value.value).toBe(true)

    vi.advanceTimersByTime(MIN_VISIBLE_MS)
    expect(value.value).toBe(false)
  })

  it('setzt die Frist bei erneutem Anspringen neu', async () => {
    const { source, value } = held()

    source.value = true
    await nextTick()
    vi.advanceTimersByTime(MIN_VISIBLE_MS - 50)
    source.value = false
    await nextTick()
    source.value = true
    await nextTick()
    source.value = false
    await nextTick()

    // Die Restzeit des ersten Durchgangs (50 ms) reicht nicht mehr aus.
    vi.advanceTimersByTime(50)
    expect(value.value).toBe(true)

    vi.advanceTimersByTime(MIN_VISIBLE_MS - 50)
    expect(value.value).toBe(false)
  })

  it('schaltet einen langen Zustand sofort mit ab, wenn die Frist schon um ist', async () => {
    const { source, value } = held()

    source.value = true
    await nextTick()
    vi.advanceTimersByTime(MIN_VISIBLE_MS + 500)
    source.value = false
    await nextTick()

    expect(value.value).toBe(false)
  })
})
