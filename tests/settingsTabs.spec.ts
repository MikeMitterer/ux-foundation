/**
 * Der Rahmen der Einstellungsseite.
 *
 * Stand in drei Apps fast gleich da und lief auseinander: Eine App vergaß das
 * Nachmessen des Reiterbalkens nach einem Sprachwechsel, der Balken stand
 * danach neben dem Reiter. Belegt wird hier, was ein Mensch bemerkt: welcher
 * Inhalt erscheint, dass Reiter und Auswahlliste denselben Wert bedienen und
 * dass der Balken nach neuen Beschriftungen nachgemessen wird.
 */
import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { NSelect, NTabs } from 'naive-ui'
import { nextTick } from 'vue'

import { UxSettingsTabs, type SettingsTabItem } from '@ux/index'

type Key = 'appearance' | 'language' | 'about'

const DEUTSCH: SettingsTabItem<Key>[] = [
  { key: 'appearance', label: 'Darstellung' },
  { key: 'language', label: 'Sprache' },
  { key: 'about', label: 'Über' },
]

const ENGLISH: SettingsTabItem<Key>[] = [
  { key: 'appearance', label: 'Appearance' },
  { key: 'language', label: 'Language' },
  { key: 'about', label: 'About' },
]

function mountTabs(tab: Key = 'appearance') {
  return mount(UxSettingsTabs, {
    props: {
      tabs: DEUTSCH,
      tab,
      selectLabel: 'Bereich der Einstellungen',
      separateLast: true,
      'onUpdate:tab': () => undefined,
    },
    slots: {
      appearance: '<p class="inhalt">Paletten</p>',
      language: '<p class="inhalt">Sprachen</p>',
      about: '<p class="inhalt">Impressum</p>',
    },
  })
}

describe('UxSettingsTabs', () => {
  it('zeigt den Inhalt des aktiven Reiters aus seinem Slot', () => {
    const wrapper = mountTabs('language')

    expect(wrapper.find('.inhalt').text()).toBe('Sprachen')
    expect(wrapper.text()).toContain('Darstellung')
    expect(wrapper.text()).toContain('Über')
  })

  it('meldet den Wechsel über einen Reiter wie über die Auswahlliste', async () => {
    const wrapper = mountTabs('appearance')

    await wrapper.findComponent(NTabs).vm.$emit('update:value', 'about')
    await wrapper.findComponent(NSelect).vm.$emit('update:value', 'language')

    expect(wrapper.emitted('update:tab')).toEqual([['about'], ['language']])
  })

  it('beschriftet die Auswahlliste für Hilfstechnik und bietet jeden Reiter an', () => {
    const select = mountTabs().findComponent(NSelect)

    expect(select.props('options')).toEqual([
      { value: 'appearance', label: 'Darstellung' },
      { value: 'language', label: 'Sprache' },
      { value: 'about', label: 'Über' },
    ])
    expect(select.attributes('aria-label')).toBe('Bereich der Einstellungen')
  })

  it('misst den Reiterbalken nach einem Sprachwechsel nach', async () => {
    const wrapper = mountTabs()
    const tabs = wrapper.findComponent(NTabs)
    const nachmessen = vi.spyOn(tabs.vm, 'syncBarPosition')

    await wrapper.setProps({ tabs: ENGLISH })
    await nextTick()

    expect(nachmessen).toHaveBeenCalled()
    expect(wrapper.text()).toContain('Appearance')
  })
})
