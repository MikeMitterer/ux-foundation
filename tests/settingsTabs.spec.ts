/**
 * Der Rahmen der Einstellungsseite.
 *
 * Stand in drei Apps fast gleich da und lief auseinander: Eine App vergaß das
 * Nachmessen des Reiterbalkens nach einem Sprachwechsel, der Balken stand
 * danach neben dem Reiter. Belegt wird hier, was ein Mensch bemerkt: welcher
 * Inhalt erscheint, dass Reiter und Auswahlliste denselben Wert bedienen und
 * dass der Balken nach neuen Beschriftungen nachgemessen wird.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { NSelect, NTabPane, NTabs } from 'naive-ui'
import { defineComponent, h, nextTick, ref } from 'vue'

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

  it('bietet in der Auswahlliste jeden Reiter an', () => {
    const select = mountTabs().findComponent(NSelect)

    expect(select.props('options')).toEqual([
      { value: 'appearance', label: 'Darstellung' },
      { value: 'language', label: 'Sprache' },
      { value: 'about', label: 'Über' },
    ])
  })

  it('nennt die Auswahlliste dort, wo der Fokus landet', async () => {
    // Am Wurzelelement von Naive hört ein Screenreader den Namen nicht: Es ist
    // nicht fokussierbar und hat keine Rolle. Belegt wird deshalb das Element,
    // das die Tastatur tatsächlich erreicht.
    const wrapper = mountTabs()
    await nextTick()
    const fokus = wrapper.get('.ux-settings-tabs__select [tabindex="0"]')

    expect(fokus.attributes('role')).toBe('combobox')
    expect(fokus.attributes('aria-label')).toBe('Bereich der Einstellungen')
    expect(fokus.attributes('aria-expanded')).toBe('false')

    await wrapper.findComponent(NSelect).vm.$emit('update:show', true)
    await nextTick()
    expect(fokus.attributes('aria-expanded')).toBe('true')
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

/**
 * Wie in einer App: Der Reiter lebt außen, ein Wechsel kommt als Prop zurück.
 * Wann und ob er gilt, bestimmt `adopt`.
 */
function mountLive(adopt: (apply: () => void) => void = (apply) => apply()) {
  const App = defineComponent({
    setup() {
      const tab = ref<Key>('appearance')
      return () =>
        h(
          UxSettingsTabs<Key>,
          {
            tabs: DEUTSCH,
            tab: tab.value,
            selectLabel: 'Bereich der Einstellungen',
            separateLast: true,
            'onUpdate:tab': (value: Key) => adopt(() => { tab.value = value }),
          },
          {
            // Eigene Reiter einer App — sie dürfen nichts von außen abbekommen.
            appearance: () =>
              h(NTabs, { class: 'fremd', defaultValue: 'a' }, () => [
                h(NTabPane, { name: 'a', tab: 'Innen A' }),
                h(NTabPane, { name: 'b', tab: 'Innen B' }),
              ]),
            language: () => h('p', 'Sprachen'),
            about: () => h('p', 'Impressum'),
          },
        )
    },
  })
  return mount(App, { attachTo: document.body })
}

describe('UxSettingsTabs — Tastatur und Hilfstechnik', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('nennt Leiste, Reiter, Auswahl und Inhalt für Hilfstechnik', async () => {
    const wrapper = mountLive()
    await nextTick()

    const liste = wrapper.get('[role="tablist"]')
    expect(liste.attributes('aria-label')).toBe('Bereich der Einstellungen')

    const reiter = liste.findAll('[role="tab"]')
    expect(reiter.map((r) => r.text())).toEqual(['Darstellung', 'Sprache', 'Über'])
    expect(reiter.map((r) => r.attributes('aria-selected'))).toEqual(['true', 'false', 'false'])
    // Ein Tab-Halt für die ganze Leiste, dazwischen wechseln die Pfeiltasten.
    expect(reiter.map((r) => r.attributes('tabindex'))).toEqual(['0', '-1', '-1'])

    const inhalt = wrapper.get('[role="tabpanel"]')
    expect(inhalt.attributes('aria-labelledby')).toBe(reiter[0]?.attributes('id'))
    expect(reiter[0]?.attributes('aria-controls')).toBe(inhalt.attributes('id'))
    // Der Inhalt der übrigen steht nicht im Dokument, ein Verweis ginge ins Leere.
    expect(reiter[1]?.attributes('aria-controls')).toBeUndefined()
  })

  it('benennt die Leiste auch, wenn die Reiter erst später kommen', async () => {
    const wrapper = mount(UxSettingsTabs<Key>, {
      props: { tabs: [], tab: 'appearance', selectLabel: 'Bereich der Einstellungen' },
      attachTo: document.body,
    })
    await wrapper.setProps({ tabs: DEUTSCH })
    await nextTick()

    const liste = wrapper.get('[role="tablist"]')
    expect(liste.attributes('aria-label')).toBe('Bereich der Einstellungen')
    expect(liste.findAll('[role="tab"]')).toHaveLength(3)
  })

  it.each([
    ['ArrowRight', ['Sprache', 'Über', 'Darstellung']],
    ['ArrowLeft', ['Über', 'Sprache', 'Darstellung']],
    ['End', ['Über', 'Über']],
  ])('wechselt mit %s und nimmt den Fokus mit', async (key, folge) => {
    const wrapper = mountLive()
    await nextTick()
    wrapper.get<HTMLElement>('[role="tab"][tabindex="0"]').element.focus()

    for (const erwartet of folge) {
      await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key })
      await nextTick()
      expect(document.activeElement?.textContent).toBe(erwartet)
      expect(document.activeElement?.getAttribute('aria-selected')).toBe('true')
    }

    await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key: 'Home' })
    await nextTick()
    expect(document.activeElement?.textContent).toBe('Darstellung')
  })

  /*
   * Rollt die Leiste, bricht der Fokus Naives eigenes Hereinrollen ab, und ein
   * halb sichtbarer Reiter bliebe halb sichtbar. `happy-dom` rechnet kein
   * Layout; die Maße kommen deshalb von hier: Die Leiste zeigt 100 bis 300.
   */
  it.each([
    ['rechts', 280, 340, 40],
    ['links', 60, 120, -40],
    ['nirgends', 150, 210, 0],
  ])('rollt einen Reiter, der %s hinausragt, in der Leiste herein und lässt die Seite stehen', async (_, left, right, by) => {
    const wrapper = mountLive()
    await nextTick()
    const strip = wrapper.get('.ux-settings-tabs .v-x-scroll').element
    const tab = wrapper.get<HTMLElement>('[role="tab"][tabindex="0"]').element
    vi.spyOn(strip, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 0, 200, 40))
    vi.spyOn(tab, 'getBoundingClientRect').mockReturnValue(new DOMRect(left, 0, right - left, 40))
    const page = vi.spyOn(Element.prototype, 'scrollIntoView')
    strip.scrollLeft = 50

    tab.focus()

    expect(strip.scrollLeft).toBe(50 + by)
    expect(page).not.toHaveBeenCalled()
    vi.restoreAllMocks()
  })

  it('lässt dem Browser seine Kürzel, etwa Alt und Pfeil für „Zurück“', async () => {
    const wrapper = mountLive()
    await nextTick()
    const event = new KeyboardEvent('keydown', { key: 'ArrowLeft', altKey: true, cancelable: true, bubbles: true })
    wrapper.get('[role="tab"][tabindex="0"]').element.dispatchEvent(event)
    await nextTick()

    expect(event.defaultPrevented).toBe(false)
    expect(wrapper.get('[role="tab"][tabindex="0"]').text()).toBe('Darstellung')
  })

  // Etwa über den Router: Die Adresse ändert sich erst einige Takte später.
  it.each([
    ['ArrowRight', 'Sprache'],
    ['ArrowLeft', 'Über'],
    ['End', 'Über'],
  ])('nimmt den Fokus mit %s auch mit, wenn die App verzögert wechselt', async (key, erwartet) => {
    const wrapper = mountLive((apply) => setTimeout(apply, 20))
    await nextTick()
    wrapper.get<HTMLElement>('[role="tab"][tabindex="0"]').element.focus()

    await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key })
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe(erwartet))
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('true')

    await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key: 'Home' })
    await vi.waitFor(() => expect(document.activeElement?.textContent).toBe('Darstellung'))
  })

  it('lässt den Fokus stehen, wenn die App den Wechsel ablehnt', async () => {
    const wrapper = mountLive(() => undefined)
    await nextTick()
    wrapper.get<HTMLElement>('[role="tab"][tabindex="0"]').element.focus()

    await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key: 'End' })
    await nextTick()

    expect(document.activeElement?.textContent).toBe('Darstellung')
    expect(document.activeElement?.getAttribute('aria-selected')).toBe('true')
  })

  it('holt den Fokus nicht aus einem Feld, wenn der Wechsel erst danach kommt', async () => {
    let change = (): void => undefined
    const wrapper = mountLive((apply) => { change = apply })
    await nextTick()
    wrapper.get<HTMLElement>('[role="tab"][tabindex="0"]').element.focus()
    await wrapper.get('[role="tab"][tabindex="0"]').trigger('keydown', { key: 'End' })
    const input = document.body.appendChild(document.createElement('input'))
    input.focus()

    change()
    await nextTick()

    expect(wrapper.get('[role="tab"][aria-selected="true"]').text()).toBe('Über')
    expect(document.activeElement).toBe(input)
  })

  /*
   * Wächter über Naives Aufbau. Die Stile der Komponente gelten nur für die
   * eigene Leiste, und das hängt an „Leiste ist direktes Kind von `.n-tabs`“.
   * Ordnet Naive das um, wird die Leiste am Telefon nicht mehr ausgeblendet
   * oder eine fremde verschwindet mit.
   */
  it('trennt die eigene Reiterleiste von einer fremden im Inhalt', async () => {
    const wrapper = mountLive()
    await nextTick()
    const root = wrapper.get('.ux-settings-tabs').element

    const eigene = root.querySelectorAll(':scope > .n-tabs > .n-tabs-nav')
    expect(eigene).toHaveLength(1)
    expect(eigene[0]?.querySelectorAll('.n-tabs-wrapper .n-tabs-tab-wrapper')).toHaveLength(3)
    expect(root.querySelectorAll('.n-tabs-nav')).toHaveLength(2)
    expect(root.querySelectorAll('.fremd [role="tab"]')).toHaveLength(0)
  })
})
