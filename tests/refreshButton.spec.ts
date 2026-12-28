/**
 * Der Aktualisieren-Knopf.
 *
 * Stand in zwei Apps verschieden: einmal mit Spinner, einmal ohne Namen für
 * Hilfstechnik, sobald die Beschriftung auf schmalen Bildschirmen wegfiel.
 * Belegt wird, was ein Mensch bemerkt: Der Knopf hat immer einen Namen, er
 * meldet den Klick, und während eines Abrufs ist er gesperrt — ohne Spinner
 * und ohne zweiten Abruf.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { UxRefreshButton } from '@ux/index'

function mountButton(busy = false) {
  return mount(UxRefreshButton, { props: { label: 'Alle aktualisieren', busy } })
}

describe('UxRefreshButton', () => {
  it('nennt sich am fokussierbaren Element, auch wenn die Beschriftung wegfällt', () => {
    // Der Name hängt am <button> selbst, nicht am Text daneben: Unter der
    // Umschaltbreite ist der Text per CSS weg, der Name muss bleiben.
    const button = mountButton().get('button')

    expect(button.attributes('aria-label')).toBe('Alle aktualisieren')
    expect(button.find('svg').exists()).toBe(true)
  })

  it('zeigt mit icon-only nur das Symbol, ohne Abstand daneben, und behält Name und Tooltip', () => {
    const label = 'Alle aktualisieren'
    const full = mount(UxRefreshButton, { props: { label } }).get('button')
    const button = mount(UxRefreshButton, { props: { label, iconOnly: true } }).get('button')

    expect(full.text()).toBe(label)
    expect(button.text()).toBe('')
    // Naive UI rückt das Symbol sonst um den Abstand zum Text aus der Mitte.
    expect(button.get('.n-button__icon').attributes('style')).toMatch(/margin: 0/)
    expect(button.find('svg').exists()).toBe(true)
    expect(button.attributes('aria-label')).toBe(label)
    expect(button.attributes('title')).toBe(label)
  })

  it('meldet den Klick', async () => {
    const wrapper = mountButton()

    await wrapper.get('button').trigger('click')

    expect(wrapper.emitted('refresh')).toHaveLength(1)
  })

  it('ist während eines Abrufs gesperrt, ohne Spinner und ohne zweiten Abruf', async () => {
    const wrapper = mountButton(true)
    const button = wrapper.get('button')

    expect(button.attributes('disabled')).toBeDefined()
    expect(button.attributes('aria-busy')).toBe('true')
    expect(wrapper.find('.n-base-loading').exists()).toBe(false)

    await button.trigger('click')
    expect(wrapper.emitted('refresh')).toBeUndefined()
  })
})
