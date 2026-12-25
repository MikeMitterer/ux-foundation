/**
 * Lebenslauf einer Zustandsmeldung, geprüft an Naives echtem Provider.
 *
 * Attrappen reichen dafür nicht: Verdrängt wird in Naives eigener Liste, und
 * zwar ohne `onClose`. Die Übergänge laufen deshalb ungestubbt — die Attrappe
 * von `@vue/test-utils` meldet das Ende des Ausblendens nie.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { defineComponent, h, ref, type Ref } from 'vue'
import { mount, type VueWrapper } from '@vue/test-utils'
import { NConfigProvider } from 'naive-ui'

import {
  buildNaiveOverrides,
  useNotifier,
  UxNotificationProvider,
  type NotifyOptions,
} from '@ux/index'

interface Toast extends Partial<NotifyOptions> {
  name: string
  active: Ref<boolean>
}

let wrapper: VueWrapper | null = null
let seconds: Ref<number>

function show(toasts: Toast[], max = 3): void {
  const Inner = defineComponent({
    setup() {
      const { notify } = useNotifier(seconds, (n) => `schließt in ${n} s`)
      for (const { name, active, ...rest } of toasts) {
        notify(active, { title: name, content: () => `Text ${name}`, type: 'error', ...rest })
      }
      return () => h('div')
    },
  })
  wrapper = mount(NConfigProvider, {
    props: { themeOverrides: buildNaiveOverrides() },
    slots: { default: () => h(UxNotificationProvider, { max }, () => h(Inner)) },
    attachTo: document.body,
    global: { stubs: { transition: false, 'transition-group': false } },
  })
}

/** Lässt Ein- und Ausblenden zu Ende laufen. */
const settle = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 120))

const all = (selector: string): HTMLElement[] => [
  ...document.querySelectorAll<HTMLElement>(`.n-notification ${selector}`),
]
const titles = (): (string | null)[] =>
  all('.n-notification-main__header').map((element) => element.textContent)
const bar = (): HTMLElement | undefined => all('.ux-toast-progress')[0]

beforeEach(() => {
  seconds = ref(0)
})

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.replaceChildren()
})

describe('Lebenslauf einer Meldung', () => {
  it('schließt, sobald der Zustand endet, und kommt mit ihm wieder', async () => {
    const active = ref(true)
    show([{ name: 'A', active }])
    await settle()
    expect(titles()).toEqual(['A'])

    active.value = false
    await settle()
    expect(titles()).toEqual([])

    active.value = true
    await settle()
    expect(titles()).toEqual(['A'])
  })

  it('bleibt nach dem Wegklicken weg, bis der Zustand neu eintritt', async () => {
    const active = ref(true)
    const text = ref('eins')
    show([{ name: 'A', active, content: () => text.value }])
    await settle()

    all('.n-base-close')[0]?.click()
    await settle()
    // Ein neuer Text ist kein neuer Zustand.
    text.value = 'zwei'
    await settle()
    expect(titles()).toEqual([])

    active.value = false
    await settle()
    active.value = true
    await settle()
    expect(titles()).toEqual(['A'])
  })

  it('zieht den Text der offenen Meldung nach', async () => {
    const text = ref('Es fehlen 3 Kurse')
    show([{ name: 'A', active: ref(true), content: () => text.value }])
    await settle()

    text.value = 'Es fehlen 2 Kurse'
    await settle()

    expect(all('.n-notification-main__content').map((e) => e.textContent)).toEqual([
      'Es fehlen 2 Kurse',
    ])
  })

  it('zeigt den Aktionsknopf und bleibt nach dem Klick stehen', async () => {
    const onClick = vi.fn()
    show([{ name: 'A', active: ref(true), action: { label: () => 'Erneut prüfen', onClick } }])
    await settle()

    const button = all('.n-button')[0]
    expect(button?.textContent).toBe('Erneut prüfen')
    button?.click()
    await settle()

    expect(onClick).toHaveBeenCalledOnce()
    expect(titles()).toEqual(['A'])
  })
})

describe('Anzeigedauer', () => {
  it('kommt aus useNotifier und gilt auch für eine offene Meldung', async () => {
    seconds.value = 5
    show([{ name: 'A', active: ref(true) }])
    await settle()
    expect(bar()?.style.animationDuration).toBe('5s')

    seconds.value = 9
    await settle()
    expect(bar()?.style.animationDuration).toBe('9s')
    expect(bar()?.getAttribute('aria-label')).toBe('schließt in 9 s')

    seconds.value = 0
    await settle()
    expect(bar()).toBeUndefined()
    expect(titles()).toEqual(['A'])
  })

  it('lässt die Meldung nach Ablauf weg, auch wenn sich ihr Text ändert', async () => {
    seconds.value = 5
    const text = ref('eins')
    show([{ name: 'A', active: ref(true), content: () => text.value }])
    await settle()

    // `happy-dom` lässt keine Animation laufen; ihr Ende lässt sich auslösen.
    bar()?.dispatchEvent(new Event('animationend', { bubbles: true }))
    await settle()
    text.value = 'zwei'
    await settle()

    expect(titles()).toEqual([])
  })
})

describe('Farbe', () => {
  it.each(['error', 'warning', 'info'] as const)('ist bei %s für Balken und Symbol dieselbe', async (type) => {
    const root = document.documentElement.style
    const tokens = ['--status-out', '--status-near', '--accent']
    tokens.forEach((name, index) => root.setProperty(name, `${index + 1} 2 3`))
    seconds.value = 5
    show([{ name: 'A', active: ref(true), type }])
    await settle()

    const name = bar()?.style.background.match(/--[\w-]+/)?.[0] ?? ''
    const expected = `rgb(${root.getPropertyValue(name).trim().split(' ').join(', ')})`
    const toast = document.querySelector<HTMLElement>('.n-notification')
    tokens.forEach((token) => root.removeProperty(token))

    expect(toast?.style.getPropertyValue('--n-icon-color')).toBe(expected)
  })
})

describe('Mehr Meldungen als Platz', () => {
  it('holt die verdrängte zurück, sobald Platz ist', async () => {
    const [a, b, c] = [ref(true), ref(true), ref(false)]
    show([{ name: 'A', active: a }, { name: 'B', active: b }, { name: 'C', active: c }], 2)
    await settle()

    c.value = true
    await settle()
    expect(titles()).toEqual(['B', 'C'])

    b.value = false
    await settle()
    expect(titles()).toEqual(['C', 'A'])
  })

  it('verliert keine, wenn alle im selben Augenblick kommen', async () => {
    const states = ['A', 'B', 'C', 'D'].map((name) => ({ name, active: ref(true) }))
    show(states, 2)
    await settle()
    expect(titles()).toEqual(['C', 'D'])

    // Beide Plätze werden zugleich frei: Beide Wartenden kommen, nicht mehr.
    for (const state of states.slice(2)) state.active.value = false
    await settle()
    expect(titles()).toEqual(['A', 'B'])
  })

  it('verdrängt beim Warten niemanden, auch wenn sich ihr Text ändert', async () => {
    const text = ref('eins')
    show([
      { name: 'A', active: ref(true), content: () => text.value },
      { name: 'B', active: ref(true) },
      { name: 'C', active: ref(true) },
    ], 2)
    await settle()

    text.value = 'zwei'
    await settle()

    expect(titles()).toEqual(['B', 'C'])
  })

  it('hält die Höchstzahl ein, nachdem der Zustand der Verdrängten geendet hat', async () => {
    const states = ['A', 'B', 'C', 'D'].map((name) => ({ name, active: ref(name < 'C') }))
    show(states, 2)
    await settle()

    const [a, , c, d] = states
    if (!a || !c || !d) throw new Error('Testdaten unvollständig')
    c.active.value = true
    await settle()
    a.active.value = false
    await settle()
    d.active.value = true
    await settle()

    expect(titles()).toEqual(['C', 'D'])

    // Der freie Platz gehört B: Der Zustand von A gilt nicht mehr.
    c.active.value = false
    await settle()
    expect(titles()).toEqual(['D', 'B'])
  })
})
