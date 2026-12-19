/**
 * Die Seite „Über“.
 *
 * Belegt wird, was ein Mensch bemerkt: Verweise öffnen extern und sicher, die
 * Anschrift steht als Anschrift da, das Logo passt zum Theme und wechselt mit
 * ihm, und ohne Anbieter bleibt keine leere Spalte stehen.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

import { DEFAULT_DARK_THEME, DEFAULT_LIGHT_THEME, UxAboutPanel, type AboutProvider } from '@ux/index'

const PROVIDER: AboutProvider = {
  name: 'Beispiel GmbH',
  address: ['Musterstraße 1', '1010 Wien'],
  website: { label: 'Website', href: 'https://example.org/' },
  logo: { light: '/logo-light.png', dark: '/logo-dark.png' },
}

afterEach(() => {
  delete document.documentElement.dataset.theme
})

describe('UxAboutPanel', () => {
  it('zeigt Absätze und öffnet Verweise in neuem Tab, ohne Zugriff auf das Fenster', () => {
    const wrapper = mount(UxAboutPanel, {
      props: {
        paragraphs: ['Erster Absatz.', 'Zweiter Absatz.'],
        links: [{ label: 'Lizenz', href: 'https://example.org/LICENSE' }],
      },
    })
    const link = wrapper.get('a[href="https://example.org/LICENSE"]')

    expect(wrapper.findAll('p').map((p) => p.text())).toEqual(['Erster Absatz.', 'Zweiter Absatz.'])
    expect(link.attributes('target')).toBe('_blank')
    expect(link.attributes('rel')).toBe('noopener noreferrer')
  })

  it('setzt den Anbieter als Anschrift', () => {
    const wrapper = mount(UxAboutPanel, { props: { provider: PROVIDER } })
    const address = wrapper.get('address')

    expect(address.text()).toContain('Beispiel GmbH')
    expect(address.text()).toContain('1010 Wien')
  })

  it('nimmt das Logo zum Theme und wechselt es mit', async () => {
    document.documentElement.dataset.theme = DEFAULT_LIGHT_THEME
    const wrapper = mount(UxAboutPanel, { props: { provider: PROVIDER } })
    await nextTick()
    expect(wrapper.get('img').attributes('src')).toBe('/logo-light.png')

    document.documentElement.dataset.theme = DEFAULT_DARK_THEME
    // Der Beobachter meldet sich als Mikroaufgabe, danach zeichnet Vue neu.
    await Promise.resolve()
    await nextTick()
    expect(wrapper.get('img').attributes('src')).toBe('/logo-dark.png')
    wrapper.unmount()
  })

  it('setzt das schmale Raster mit Logospalte nur, wenn es ein Logo gibt', () => {
    // Ohne Logo landete die Anschrift sonst in der leeren 8rem-Logospalte.
    const mitLogo = mount(UxAboutPanel, { props: { provider: PROVIDER } })
    const ohneLogo = mount(UxAboutPanel, { props: { provider: { ...PROVIDER, logo: undefined } } })

    expect(mitLogo.get('.ux-about__provider').classes()).toContain('ux-about__provider--with-logo')
    expect(ohneLogo.get('.ux-about__provider').classes()).not.toContain('ux-about__provider--with-logo')
    expect(ohneLogo.find('img').exists()).toBe(false)
  })

  it('lässt ohne Anbieter die rechte Spalte weg', () => {
    const wrapper = mount(UxAboutPanel, { props: { paragraphs: ['Nur Text.'] } })

    expect(wrapper.find('.ux-about__provider').exists()).toBe(false)
    expect(wrapper.classes()).not.toContain('ux-about--with-provider')
  })
})
