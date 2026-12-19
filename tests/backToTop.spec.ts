/**
 * Der Knopf „nach oben“.
 *
 * Belegt wird, was ein Mensch bemerkt: Der Knopf erscheint erst nach einer
 * Fensterhöhe Scrollweg; wer Bewegung im System abgeschaltet hat, springt ohne
 * Animation; in der App-Hülle sitzt er über der Statuszeile, ohne dass die App
 * einen Abstand angibt; danach liegt der Fokus am Anfang des Inhalts.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { defineComponent, h, nextTick, ref } from 'vue'

import { UxAppShell, UxBackToTop } from '@ux/index'

let wrapper: VueWrapper | null = null

function scrollTo(y: number): void {
  Object.defineProperty(window, 'scrollY', { configurable: true, value: y })
  window.dispatchEvent(new Event('scroll'))
}

function reducedMotion(reduce: boolean): void {
  window.matchMedia = vi.fn((query: string) => ({
    matches: reduce && query.includes('reduce'),
    media: query,
  })) as unknown as typeof window.matchMedia
}

function button() {
  return document.querySelector<HTMLButtonElement>('.ux-backtotop')
}

beforeEach(() => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  scrollTo(0)
  reducedMotion(false)
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.innerHTML = ''
  vi.restoreAllMocks()
})

describe('UxBackToTop', () => {
  it('erscheint erst nach einer Fensterhöhe und ist oben wieder weg', async () => {
    wrapper = mount(UxBackToTop, { props: { label: 'Zum Seitenanfang' }, attachTo: document.body })
    expect(button()).toBeNull()

    scrollTo(799)
    await nextTick()
    expect(button()).toBeNull()

    scrollTo(800)
    await nextTick()
    expect(button()?.getAttribute('aria-label')).toBe('Zum Seitenanfang')

    scrollTo(0)
    await nextTick()
    expect(button()).toBeNull()
  })

  it('springt bei abgeschalteter Bewegung ohne Animation, sonst sanft', async () => {
    wrapper = mount(UxBackToTop, { props: { label: 'Nach oben' }, attachTo: document.body })
    scrollTo(2000)
    await nextTick()

    reducedMotion(true)
    button()!.click()
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' })

    reducedMotion(false)
    button()!.click()
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('sitzt in der App-Hülle über deren Statuszeile, ohne Hülle mit Grundabstand', async () => {
    // happy-dom misst nichts und feuert keinen ResizeObserver — beides von Hand.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      return this.classList.contains('leiste') ? 34 : 0
    })
    const App = defineComponent(() => () =>
      h(UxAppShell, null, {
        default: () => [h('main', 'Inhalt'), h(UxBackToTop, { label: 'Nach oben' })],
        statusbar: () => h('footer', { class: 'leiste' }, 'Statuszeile'),
      }),
    )
    wrapper = mount(App, { attachTo: document.body })
    scrollTo(2000)
    await nextTick()
    expect(button()!.style.bottom).toBe('50px')

    wrapper.unmount()
    wrapper = mount(UxBackToTop, { props: { label: 'Nach oben' }, attachTo: document.body })
    scrollTo(2000)
    await nextTick()
    expect(button()!.style.bottom).toBe('16px')
  })

  it('erfasst eine Statuszeile, die erst später erscheint oder wieder verschwindet', async () => {
    // Belegter Slot, der beim Einhängen nichts rendert (`v-if`): Die Hülle darf
    // dann nicht den Inhaltsbereich für die Leiste halten.
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function (this: HTMLElement) {
      if (this.classList.contains('leiste')) return 34
      if (this.classList.contains('ux-shell__main')) return 3000
      return 0
    })
    const zeigen = ref(false)
    const App = defineComponent(() => () =>
      h(UxAppShell, null, {
        default: () => [h('main', 'Inhalt'), h(UxBackToTop, { label: 'Nach oben' })],
        statusbar: () => (zeigen.value ? h('footer', { class: 'leiste' }, 'Statuszeile') : null),
      }),
    )
    wrapper = mount(App, { attachTo: document.body })
    scrollTo(2000)
    await nextTick()
    const abstand = async () => {
      await nextTick()
      await new Promise((resolve) => setTimeout(resolve, 0))
      return button()!.style.bottom
    }
    expect(await abstand()).toBe('16px')

    zeigen.value = true
    expect(await abstand()).toBe('50px')

    zeigen.value = false
    expect(await abstand()).toBe('16px')
  })

  it('gibt den Fokus an den Anfang des Inhalts und übersteht ein fehlendes Ziel', async () => {
    const App = defineComponent(() => () => [h('main', 'Inhalt'), h(UxBackToTop, { label: 'Nach oben' })])
    wrapper = mount(App, { attachTo: document.body })
    scrollTo(2000)
    await nextTick()
    button()!.click()
    expect(document.activeElement?.tagName).toBe('MAIN')

    wrapper.unmount()
    wrapper = mount(UxBackToTop, {
      props: { label: 'Nach oben', focusTarget: '#gibt-es-nicht' },
      attachTo: document.body,
    })
    scrollTo(2000)
    await nextTick()
    expect(() => button()!.click()).not.toThrow()
  })
})
