/**
 * Die Sprachwahl.
 *
 * Stand in drei Apps als eigene Knopfgruppe, einmal mit, zweimal ohne
 * Hervorhebung für Hilfstechnik. Belegt wird, was ein Mensch bemerkt: welche
 * Sprache als gewählt gilt — auch für Vorleseprogramme — und dass die Wahl an
 * die App geht, statt im Paket gespeichert zu werden.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { NButton } from 'naive-ui'

import { UxLanguagePicker } from '@ux/index'

const LANGUAGES = [
  { value: 'de', label: 'Deutsch' },
  { value: 'en', label: 'English' },
] as const

function mountPicker(current: 'de' | 'en' = 'de') {
  return mount(UxLanguagePicker, {
    props: { languages: LANGUAGES, modelValue: current, groupLabel: 'Sprache der Oberfläche' },
  })
}

describe('UxLanguagePicker', () => {
  it('zeigt jede Sprache mit ihrem Namen und benennt die Gruppe', () => {
    const wrapper = mountPicker()

    expect(wrapper.findAllComponents(NButton).map((b) => b.text())).toEqual(['Deutsch', 'English'])
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('Sprache der Oberfläche')
  })

  it('markiert die aktive Sprache auch für Hilfstechnik', () => {
    const buttons = mountPicker('en').findAllComponents(NButton)

    expect(buttons.map((b) => b.attributes('aria-pressed'))).toEqual(['false', 'true'])
    expect(buttons[1].props('type')).toBe('primary')
  })

  it('meldet die Wahl an die App', async () => {
    const wrapper = mountPicker('de')

    await wrapper.findAllComponents(NButton)[1].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['en'])
  })
})
