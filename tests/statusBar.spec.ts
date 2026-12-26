/**
 * Die Statuszeile — und die Frage, wann der Zustandsbereich erscheint.
 *
 * Der Anlass ist ein realer Fehler: Die Sichtbarkeit hing an der **Adresse**
 * der Gegenstelle. Eine App, die ihren Zustand kennt, aber keine Adresse
 * anzeigt (weil sie über einen Proxy spricht), verlor damit den ganzen
 * Bereich — samt dem farbigen Punkt, der das Wichtigste daran ist.
 *
 * Die Adresse ist der Zusatz, der Zustand die Aussage.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'

import { UxStatusBar } from '@ux/index'

describe('UxStatusBar', () => {
  it('fügt ohne Beschriftung keinen fest verdrahteten Herkunftstext ein', () => {
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', originName: 'Foundation' },
    })

    expect(wrapper.text()).toBe('Test Foundation')
  })

  it('zeigt den Zustandspunkt auch ohne Adresse der Gegenstelle', () => {
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', backendState: 'online', backendStateLabel: 'Online' },
    })

    expect(wrapper.find('.ux-statusbar__dot').exists()).toBe(true)
  })

  it('nennt den Zustand ausgeschrieben — Farbe trägt nie allein', () => {
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', backendState: 'offline', backendStateLabel: 'Nicht erreichbar' },
    })

    expect(wrapper.text()).toContain('Nicht erreichbar')
  })

  it('nennt Hilfstechnik Zustand, Adresse und Version in einem Namen', () => {
    // Am Telefon bleibt nur der Punkt: Ohne diesen Namen wäre der Knopf stumm,
    // und mit Adresse stand der Zustand bisher nur in Farbe und Tooltip.
    const name = (props: Record<string, string>) =>
      mount(UxStatusBar, { props: { appName: 'Test', backendState: 'offline', ...props } })
        .get('.ux-statusbar__backend')
        .attributes('aria-label')

    expect(
      name({ backendStateLabel: 'Nicht erreichbar', backendHost: 'api.test', backendVersion: '1.2' }),
    ).toBe('Nicht erreichbar, api.test, 1.2')
    expect(name({ backendStateLabel: 'Nicht erreichbar' })).toBe('Nicht erreichbar')
    // Ohne Angaben kein leerer Name.
    expect(name({})).toBeUndefined()
  })

  it('schweigt, solange nichts über die Gegenstelle bekannt ist', () => {
    // `unknown` ohne Adresse und ohne Beschriftung: Dann gibt es nichts zu
    // sagen, und ein grauer Punkt ohne Aussage ist schlechter als keiner.
    const wrapper = mount(UxStatusBar, { props: { appName: 'Test' } })

    expect(wrapper.find('.ux-statusbar__dot').exists()).toBe(false)
  })

  it('bleibt nur auf Wunsch der App einzeilig', () => {
    // Was die Klasse am Telefon bewirkt, zeigt nur der Browser.
    const classes = (props: Record<string, unknown>) =>
      mount(UxStatusBar, { props: { appName: 'Test', ...props } }).classes()

    expect(classes({ singleLine: true })).toContain('ux-statusbar--single-line')
    expect(classes({})).toEqual(['ux-statusbar'])
  })

  it('meldet den Klick auf den Zustandsbereich', async () => {
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', backendState: 'offline', backendStateLabel: 'Offline' },
    })

    await wrapper.get('.ux-statusbar__backend').trigger('click')

    expect(wrapper.emitted('backend-click')).toHaveLength(1)
  })
})

/*
 * „Über" und der Quellcode standen in zwei Apps als nachgebauter linker Teil
 * der Leiste — samt kopiertem Symbol. Dabei blieben `context` und `dataAge`
 * ungenutzt, weil die Verweise davor stehen mussten.
 */
describe('UxStatusBar — Über und Quellcode', () => {
  const LINKS = {
    aboutHref: '#/settings?tab=about',
    aboutLabel: 'Über',
    repositoryHref: 'https://github.com/example/app',
    repositoryLabel: 'Quellcode auf GitHub',
  }

  it('lässt fehlende Verweise samt Trennpunkt weg', () => {
    const ohne = mount(UxStatusBar, { props: { appName: 'Test' } })
    const nurUeber = mount(UxStatusBar, {
      props: { appName: 'Test', aboutHref: LINKS.aboutHref, aboutLabel: LINKS.aboutLabel },
    })

    expect(ohne.findAll('.ux-statusbar__sep')).toHaveLength(0)
    expect(ohne.findAll('a')).toHaveLength(0)
    expect(nurUeber.findAll('.ux-statusbar__sep')).toHaveLength(1)
    expect(nurUeber.get('a').attributes('href')).toBe(LINKS.aboutHref)
  })

  it('öffnet den Quellcode in neuem Tab und nennt ihn für Hilfstechnik', () => {
    const wrapper = mount(UxStatusBar, { props: { appName: 'Test', ...LINKS } })
    const repo = wrapper.get(`a[href="${LINKS.repositoryHref}"]`)

    expect(repo.attributes('target')).toBe('_blank')
    expect(repo.attributes('rel')).toBe('noopener noreferrer')
    expect(repo.attributes('aria-label')).toBe(LINKS.repositoryLabel)
    expect(repo.find('svg').exists()).toBe(true)
  })

  it('stellt Über und Quellcode vor Kontext und Datenalter', () => {
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', ...LINKS, context: 'Depot A', dataAge: 'Kurse vor 4 Min' },
    })
    const text = wrapper.text()

    expect(text.indexOf('Über')).toBeLessThan(text.indexOf('Depot A'))
    const left = wrapper.get('.ux-statusbar__left').element
    const repo = left.querySelector('.ux-statusbar__repository') as Element
    const context = left.querySelector('.ux-statusbar__strong') as Element
    // DOCUMENT_POSITION_FOLLOWING: der Kontext steht nach dem Quellcode-Verweis.
    expect(repo.compareDocumentPosition(context) & 4).toBe(4)
    expect(text).toContain('Kurse vor 4 Min')
  })

  it('verbirgt die Trennpunkte vor Hilfstechnik', () => {
    // Ein Screenreader läse sonst zwischen jeder Angabe „Punkt" vor.
    const wrapper = mount(UxStatusBar, {
      props: { appName: 'Test', ...LINKS, context: 'Depot A', dataAge: 'Kurse vor 4 Min' },
    })
    const trenner = wrapper.findAll('.ux-statusbar__sep')

    expect(trenner).toHaveLength(4)
    for (const sep of trenner) expect(sep.attributes('aria-hidden')).toBe('true')
  })
})
