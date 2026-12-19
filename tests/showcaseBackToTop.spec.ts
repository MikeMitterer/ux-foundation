/**
 * Der Knopf „nach oben“ im Schaufenster.
 *
 * Belegt wird, was ein Mensch bemerkt: Der Knopf erscheint erst nach einer
 * Fensterhöhe Scrollweg, und wer Bewegung im System abgeschaltet hat, springt
 * ohne Animation an den Anfang.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'

import { i18n } from '../showcase/src/i18n'
import ShowcaseBackToTop from '../showcase/src/components/ShowcaseBackToTop.vue'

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

beforeEach(() => {
  Object.defineProperty(window, 'innerHeight', { configurable: true, value: 800 })
  scrollTo(0)
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
  wrapper = mount(ShowcaseBackToTop, { global: { plugins: [i18n] }, attachTo: document.body })
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.innerHTML = ''
})

describe('ShowcaseBackToTop', () => {
  it('erscheint erst nach einer Fensterhöhe und ist oben wieder weg', async () => {
    expect(wrapper!.find('button').exists()).toBe(false)

    scrollTo(799)
    await nextTick()
    expect(wrapper!.find('button').exists()).toBe(false)

    scrollTo(800)
    await nextTick()
    expect(wrapper!.find('button').attributes('aria-label')).toBeTruthy()

    scrollTo(0)
    await nextTick()
    expect(wrapper!.find('button').exists()).toBe(false)
  })

  it('springt bei abgeschalteter Bewegung ohne Animation, sonst sanft', async () => {
    scrollTo(2000)
    await nextTick()

    reducedMotion(true)
    await wrapper!.find('button').trigger('click')
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' })

    reducedMotion(false)
    await wrapper!.find('button').trigger('click')
    expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' })
  })
})
