/**
 * Das Fragezeichen am erklärungsbedürftigen Begriff.
 *
 * Entstanden in StockPortfolio als `InfoHint.vue`; StockInfo brauchte dieselbe
 * Sache für `strict_exchange` und die Datenlage — also zieht es um, statt ein
 * zweites Mal zu entstehen. Geändert hat sich beim Umzug nur, woher die Wörter
 * und die Adressen kommen: aus Props statt aus Katalog und Router.
 *
 * Der Inhalt des Hinweises lebt in einem `NTooltip` und wird erst beim Öffnen
 * eingehängt, am Ende von `body`. Die Tests öffnen ihn wie ein Mensch, mit
 * Mauszeiger oder Fokus, und suchen den Inhalt im ganzen Dokument.
 */
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { NModal, NTooltip } from 'naive-ui'
import { h, nextTick } from 'vue'

import { UxInfoHint } from '@ux/index'

/** Hängt den Hinweis ins Dokument, mit echtem Tooltip. Offen ist er noch nicht. */
function mountInDocument(props: Record<string, unknown>) {
  return mount(UxInfoHint, {
    props,
    global: { stubs: { NTooltip: false } },
    attachTo: document.body,
  })
}

describe('UxInfoHint', () => {
  it('ist ohne Vertiefung ein Knopf', () => {
    // Ein `a` ohne `href` ist für die Tastatur nicht erreichbar.
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.' } })

    expect(wrapper.find('.ux-hint__trigger').element.tagName).toBe('BUTTON')
  })

  it('wird mit Vertiefung zu einem echten Verweis', () => {
    const wrapper = mount(UxInfoHint, {
      props: { text: 'Kurz erklärt.', moreHref: '#/method#bands' },
    })

    const trigger = wrapper.find('.ux-hint__trigger')
    expect(trigger.element.tagName).toBe('A')
    expect(trigger.attributes('href')).toBe('#/method#bands')
  })

  /*
   * Das Fragezeichen ist die Vorgabe (ux-conventions, „Erklärungen in der App").
   * Wo die Erklärung aber nichts abgrenzt, sondern die Ansicht als Ganzes
   * einordnet, liest sich ein (i) treffender — es kündigt eine Auskunft an,
   * kein zu klärendes Missverständnis.
   */
  it('zeigt in der Vorgabe ein Fragezeichen', () => {
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.' } })

    expect(wrapper.get('.ux-hint__trigger').text()).toBe('?')
    expect(wrapper.find('.ux-hint__trigger svg').exists()).toBe(false)
  })

  /*
   * Als **Form**, nicht als Zeichen — dieselbe Falle wie beim Pfeil (T-16):
   * Ein Buchstabe sitzt nach den Metriken seiner Schrift in der Zeile, nicht
   * mittig in seinem Kasten. Der Kreis hier liegt auf 12/12 der Zeichenfläche
   * und ist damit von sich aus zentriert.
   */
  it('zeigt auf Wunsch ein (i) als Form statt als Zeichen', () => {
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.', icon: 'info' } })
    const svg = wrapper.get('.ux-hint__trigger svg')

    expect(wrapper.get('.ux-hint__trigger').text()).toBe('')
    expect(svg.attributes('viewBox')).toBe('0 0 24 24')
    expect(svg.get('circle').attributes('cx')).toBe('12')
    expect(svg.get('circle').attributes('cy')).toBe('12')
  })

  // Das (i) trägt den Akzent: Es markiert etwas Anklickbares, und dafür ist
  // die Akzentfarbe da. Der eigene Rahmen entfällt — der Kreis ist im Zeichen.
  it('kennzeichnet die (i)-Fassung mit einem eigenen Modifier', () => {
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.', icon: 'info' } })

    expect(wrapper.get('.ux-hint__trigger').classes()).toContain('ux-hint__trigger--info')
  })

  it('trägt den Erklärungstext als zugänglichen Namen', () => {
    // Ein „?" ohne Namen sagt Hilfstechnik nichts.
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.' } })

    expect(wrapper.find('.ux-hint__trigger').attributes('aria-label')).toBe('Kurz erklärt.')
  })

  it('zeigt beide Verweise mit ihren Adressen', async () => {
    const wrapper = mountInDocument({
      text: 'Kurz erklärt.',
      moreHref: '#/method#bands',
      moreLabel: 'Mehr dazu →',
      settingHref: '#/settings?tab=calc',
      settingLabel: 'Zur Einstellung →',
    })
    await wrapper.find('.ux-hint__trigger').trigger('mouseenter')
    await new Promise((resolve) => setTimeout(resolve, 250))

    const links = [...document.querySelectorAll<HTMLAnchorElement>('.ux-hint__link')]
    expect(links.map((link) => link.textContent?.trim())).toEqual([
      'Mehr dazu →',
      'Zur Einstellung →',
    ])
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#/method#bands',
      '#/settings?tab=calc',
    ])

    wrapper.unmount()
  })

  /*
   * Eine Erklärung mit mehreren gleichrangigen Wegen liest sich als Liste,
   * nicht als Satzblock (T-21). Der Inhalt kommt fertig aus der App über den
   * Slot; `text` bleibt der kurze zugängliche Name des Auslösers.
   */
  it('zeigt gegliederten Inhalt aus dem Slot statt des Texts', async () => {
    const wrapper = mount(UxInfoHint, {
      props: { text: 'Wo steht der Code?' },
      slots: {
        default: '<p>Im Log.</p><ul><li><strong>Unraid:</strong> Logs</li><li>Docker</li></ul>',
      },
      global: { stubs: { NTooltip: false } },
      attachTo: document.body,
    })
    await wrapper.find('.ux-hint__trigger').trigger('mouseenter')
    await new Promise((resolve) => setTimeout(resolve, 250))

    const body = document.querySelector('.ux-hint__body')
    expect(body?.querySelectorAll('li')).toHaveLength(2)
    expect(body?.querySelector('strong')?.textContent).toBe('Unraid:')
    expect(body?.textContent).not.toContain('Wo steht der Code?')

    wrapper.unmount()
  })

  /*
   * Den Tooltip erreicht Hilfstechnik nicht. Ohne Slot trägt deshalb das
   * `aria-label` die ganze Erklärung; mit Slot wäre das ein flacher Satzblock.
   * Dann heißt der Auslöser nach `text`, und der volle Inhalt kommt als
   * Beschreibung aus einer versteckten Kopie — versteckt mit `hidden`, damit
   * Verweise darin nicht ein zweites Mal im Tab-Weg liegen.
   */
  it('beschreibt den Auslöser mit dem Slot-Inhalt', () => {
    const wrapper = mount(UxInfoHint, {
      props: { text: 'Wo steht der Code?' },
      slots: { default: '<p>Im Log.</p><ul><li><a href="#/logs">Logs</a></li></ul>' },
      attachTo: document.body,
    })

    const trigger = wrapper.get('.ux-hint__trigger')
    expect(trigger.attributes('aria-label')).toBe('Wo steht der Code?')
    const description = document.getElementById(trigger.attributes('aria-describedby') ?? '')
    expect(description?.hasAttribute('hidden')).toBe(true)
    expect(description?.textContent).toContain('Im Log.')
    expect(description?.querySelector('a')?.getAttribute('href')).toBe('#/logs')

    wrapper.unmount()
  })

  it('braucht ohne Slot keine eigene Beschreibung', () => {
    const wrapper = mount(UxInfoHint, { props: { text: 'Kurz erklärt.' } })

    expect(wrapper.get('.ux-hint__trigger').attributes('aria-describedby')).toBeUndefined()
  })

  it('lässt einen Verweis weg, dessen Beschriftung fehlt', async () => {
    // Ein Paket hat keinen Katalog — ohne Wort aus der App bleibt der Verweis
    // weg, statt ein erfundenes zu zeigen.
    const wrapper = mountInDocument({
      text: 'Kurz erklärt.',
      moreHref: '#/method#bands',
      settingHref: '#/settings?tab=calc',
      settingLabel: 'Zur Einstellung →',
    })
    await wrapper.find('.ux-hint__trigger').trigger('mouseenter')
    await new Promise((resolve) => setTimeout(resolve, 250))

    const links = [...document.querySelectorAll<HTMLAnchorElement>('.ux-hint__link')]
    expect(links).toHaveLength(1)
    expect(links[0]?.textContent?.trim()).toBe('Zur Einstellung →')

    wrapper.unmount()
  })
})

/*
 * Naives Tooltip öffnet mit `trigger="hover"` beim Fokus nicht, und sein Inhalt
 * hängt am Ende von `body`: Die Tabulatortaste käme dort erst nach der ganzen
 * Seite an. Beides gleicht die Komponente aus.
 */
describe('UxInfoHint — nur mit der Tastatur', () => {
  let wrapper: ReturnType<typeof mountInDocument> | undefined

  afterEach(() => {
    wrapper?.unmount()
    document.body.innerHTML = ''
  })

  const links = () => [...document.querySelectorAll<HTMLAnchorElement>('.ux-hint__link')]
  const trigger = () => document.querySelector<HTMLElement>('.ux-hint__trigger') as HTMLElement

  async function openByFocus(props: Record<string, unknown> = {}): Promise<void> {
    wrapper = mountInDocument({
      text: 'Kurz erklärt.',
      moreHref: '#/method',
      moreLabel: 'Mehr dazu →',
      settingHref: '#/settings',
      settingLabel: 'Zur Einstellung →',
      ...props,
    })
    trigger().focus()
    await nextTick()
    await nextTick()
  }

  /** Drückt eine Taste auf dem fokussierten Element; liefert das Ereignis. */
  async function press(key: string, shiftKey = false): Promise<KeyboardEvent> {
    const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true })
    document.activeElement?.dispatchEvent(event)
    await nextTick()
    return event
  }

  /** Am Tooltip gefragt: Sein Element bleibt unter `happy-dom` nach dem Schließen stehen. */
  const isOpen = () => wrapper?.findComponent(NTooltip).props('show') === true

  it('öffnet beim Fokus und schließt, wenn er weiterzieht', async () => {
    await openByFocus()
    expect(isOpen()).toBe(true)

    trigger().blur()
    await nextTick()
    expect(isOpen()).toBe(false)
  })

  it('führt mit Tab durch die Verweise und danach hinter das Fragezeichen', async () => {
    await openByFocus()

    await press('Tab')
    expect(document.activeElement).toBe(links()[0])
    expect(isOpen()).toBe(true)

    // Zwischen den Verweisen macht es der Browser selbst.
    expect((await press('Tab')).defaultPrevented).toBe(false)
    links()[1]?.focus()
    await nextTick()
    expect(isOpen()).toBe(true)

    // Vom letzten zurück auf den Auslöser, und der Browser geht von dort weiter.
    expect((await press('Tab')).defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger())
    expect(isOpen()).toBe(false)
  })

  it('geht mit Umschalt und Tab vom ersten Verweis zurück', async () => {
    await openByFocus()
    await press('Tab')

    expect((await press('Tab', true)).defaultPrevented).toBe(true)
    expect(document.activeElement).toBe(trigger())
    expect(isOpen()).toBe(true)
  })

  it('schließt mit Escape und behält den Fokus am Auslöser', async () => {
    await openByFocus()
    await press('Tab')

    // Ein Dialog darunter darf von derselben Taste nicht mit zugehen.
    let reachedDocument = 0
    const count = () => (reachedDocument += 1)
    document.addEventListener('keydown', count)
    await press('Escape')
    expect(isOpen()).toBe(false)
    expect(document.activeElement).toBe(trigger())
    expect(reachedDocument).toBe(0)

    // Geschlossen gehört Escape wieder der Seite.
    await press('Escape')
    document.removeEventListener('keydown', count)
    expect(reachedDocument).toBe(1)
  })

  /*
   * Wächter: Naives Dialog wirft den Fokus an seinen Anfang, sobald er ihn
   * verlässt. Das geht nur gut, weil Naive den Hinweis in den Dialog hängt.
   */
  it('erreicht die Verweise auch in einem Dialog', async () => {
    const dialog = mount(NModal, {
      props: { show: true, preset: 'card' },
      slots: {
        default: () => [
          h('input'),
          h(UxInfoHint, { text: 'Kurz erklärt.', settingHref: '#/s', settingLabel: 'Zur Einstellung →' }),
        ],
      },
      // Der Stummel für `Transition` schöbe sich zwischen Dialog und Fokusfalle.
      global: { stubs: { transition: false } },
      attachTo: document.body,
    })
    await nextTick()
    await nextTick()
    trigger().focus()
    await nextTick()
    await nextTick()
    await press('Tab')

    expect(links()).toHaveLength(1)
    expect(document.activeElement).toBe(links()[0])
    dialog.unmount()
  })

  it('hält Tab ohne Verweise nicht auf', async () => {
    await openByFocus({ moreHref: undefined, settingHref: undefined })

    expect((await press('Tab')).defaultPrevented).toBe(false)
    expect(document.activeElement).toBe(trigger())
  })
})

/*
 * Beim Antippen meldet der Browser zwar auch einen Mauszeiger, aber nicht
 * verlässlich: Wurde die Seite vorher mit der Maus bedient, verlässt er den
 * Auslöser gleich wieder. Darauf darf das Öffnen nicht angewiesen sein.
 */
describe('UxInfoHint — mit dem Finger', () => {
  let wrapper: ReturnType<typeof mountInDocument> | undefined

  afterEach(() => {
    wrapper?.unmount()
    document.body.innerHTML = ''
  })

  const isOpen = () => wrapper?.findComponent(NTooltip).props('show') === true
  const more = { text: 'Kurz erklärt.', moreHref: '#/method', moreLabel: 'Mehr dazu →' }

  /** Drückt auf ein Element; liefert, ob der Browser einem Verweis folgen würde. */
  async function press(target: Element, pointerType: string): Promise<boolean> {
    const options = { bubbles: true, cancelable: true }
    target.dispatchEvent(new PointerEvent('pointerdown', { ...options, pointerType }))
    target.dispatchEvent(new PointerEvent('pointerup', { ...options, pointerType }))
    const click = new MouseEvent('click', { ...options, detail: 1 })
    target.dispatchEvent(click)
    await nextTick()
    return !click.defaultPrevented
  }

  const trigger = () => document.querySelector('.ux-hint__trigger') as Element

  it.each([
    ['mit Vertiefung', more],
    ['mit (i)', { text: 'Kurz erklärt.', icon: 'info' }],
  ])('öffnet beim Antippen %s, statt der Adresse zu folgen, und schließt beim zweiten', async (_, props) => {
    wrapper = mountInDocument(props)

    expect(await press(trigger(), 'touch')).toBe(false)
    expect(isOpen()).toBe(true)

    expect(await press(trigger(), 'touch')).toBe(false)
    expect(isOpen()).toBe(false)
  })

  it('bleibt beim Antippen im Hinweis offen und schließt daneben', async () => {
    wrapper = mountInDocument(more)
    await press(trigger(), 'touch')

    const link = document.querySelector('.ux-hint__link') as Element
    expect(await press(link, 'touch')).toBe(true)
    expect(isOpen()).toBe(true)

    await press(document.body, 'touch')
    expect(isOpen()).toBe(false)
  })

  // Ohne Beschriftung steht der Verweis nicht im Hinweis und wäre sonst unerreichbar.
  it('folgt einer Vertiefung ohne Beschriftung beim zweiten Antippen', async () => {
    wrapper = mountInDocument({ ...more, moreLabel: undefined })

    expect(await press(trigger(), 'touch')).toBe(false)
    expect(await press(trigger(), 'touch')).toBe(true)
  })

  it('folgt mit Maus und Eingabetaste der Vertiefung wie bisher', async () => {
    wrapper = mountInDocument(more)
    expect(await press(trigger(), 'mouse')).toBe(true)

    // Ein Finger, der vor dem Loslassen wegrutscht, hinterlässt keinen Klick.
    trigger().dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerType: 'touch' }))
    const enter = new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 })
    trigger().dispatchEvent(enter)
    expect(enter.defaultPrevented).toBe(false)
  })
})

/*
 * `happy-dom` rechnet kein Layout; die Maße kommen deshalb von hier, an
 * Naives Hülle um den Hinweis. Heißt nach einem Update die Hülle anders oder das
 * Attribut, an dem ihr Ausrichten zu erkennen ist, sind die Tests rot.
 */
describe('UxInfoHint — am schmalen Bildschirm', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  /** Fenster mit 390 px, Naives Hülle liegt von `left` bis `right`. */
  function place(left: number, right: number): void {
    vi.restoreAllMocks()
    vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(390)
    const original = HTMLElement.prototype.getBoundingClientRect
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return this.matches('.v-binder-follower-content')
        ? new DOMRect(left, 0, right - left, 100)
        : original.call(this)
    })
  }

  const shifts = () => {
    const styleOf = (selector: string) => document.querySelector<HTMLElement>(selector)?.style
    const hint = styleOf('.v-binder-follower-content')
    const arrow = styleOf('.n-popover-arrow')
    // Gegengleich: Sonst bliebe der Hülle weniger Platz, und sie würde schmaler.
    return [hint?.marginLeft, hint?.marginRight, arrow?.marginLeft, arrow?.marginRight]
  }

  async function open() {
    const wrapper = mount(UxInfoHint, {
      props: { text: 'Kurz erklärt.' },
      // Mit dem Stummel für `Transition` richtete Naive den Hinweis nie aus.
      global: { stubs: { transition: false } },
      attachTo: document.body,
    })
    await wrapper.getComponent(NTooltip).vm.$emit('update:show', true)
    return wrapper
  }

  it.each([
    ['rechts', 100, 452, -70],
    ['links', -50, 302, 58],
    ['nirgends', 20, 372, 0],
  ])('rückt herein, was %s hinausragt; der Pfeil bleibt am Fragezeichen', async (_, left, right, by) => {
    place(left, right)
    const wrapper = await open()

    await vi.waitFor(() => expect(shifts()).toEqual([`${by}px`, `${-by}px`, `${-by}px`, `${by}px`]))
    wrapper.unmount()
  })

  it('rückt nach, wenn Naive den offenen Hinweis neu ausrichtet', async () => {
    place(100, 452)
    const wrapper = await open()
    await vi.waitFor(() => expect(shifts()[0]).toBe('-70px'))

    place(-50, 302)
    wrapper.getComponent(NTooltip).vm.syncPosition()

    await vi.waitFor(() => expect(shifts()[0]).toBe('58px'))
    wrapper.unmount()
  })
})
