/**
 * Die Kopfzeile des Schaufensters verwendet, was das Paket vorführt.
 *
 * Sie baute ihre Menüpunkte selbst nach, und der Nachbau lief weg: ohne
 * `aria-current` und mit der Fläche des Inhalts unter der Schrift der Leiste —
 * in Themes mit umgekehrten Leisten stand Weiß auf Weiß.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { nextTick } from 'vue'

import { UxNavItem } from '@ux/index'

import ShowcaseTopbar from '../showcase/src/components/ShowcaseTopbar.vue'
import { AREAS, useSections } from '../showcase/src/composables/useSections'
import { i18n } from '../showcase/src/i18n'

let wrapper: VueWrapper | undefined

function mountTopbar(): VueWrapper {
  i18n.global.locale.value = 'de'
  wrapper = mount(ShowcaseTopbar, { global: { plugins: [i18n] }, attachTo: document.body })
  return wrapper
}

afterEach(() => {
  wrapper?.unmount()
  useSections().setSection('themes')
})

describe('Kopfzeile des Schaufensters', () => {
  it('sagt Hilfstechnik, welcher Bereich offen ist', async () => {
    const topbar = mountTopbar()
    const items = topbar.findAllComponents(UxNavItem)
    expect(items).toHaveLength(AREAS.length)

    await items[1]?.trigger('click')

    expect(items.map((item) => item.attributes('aria-current'))).toEqual([undefined, 'page', undefined])
  })

  it('nennt die Theme-Auswahl dort, wo der Fokus landet', async () => {
    const focused = mountTopbar().find('.n-select [tabindex="0"]')

    expect(focused.attributes('role')).toBe('combobox')
    expect(focused.attributes('aria-label')).toBe('Theme wählen')

    i18n.global.locale.value = 'en'
    await nextTick()
    await nextTick()
    expect(focused.attributes('aria-label')).toBe('Choose theme')
  })

  it('legt keine Fläche des Inhalts unter die Schrift der Leiste', () => {
    const source = readFileSync(
      join(process.cwd(), 'showcase/src/components/ShowcaseTopbar.vue'),
      'utf8',
    )

    expect(source).not.toMatch(/--surface-(?:raised|card|page|sunken)/)
  })
})
