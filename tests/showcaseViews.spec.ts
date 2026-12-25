/**
 * Was im Schaufenster bedienbar ist, hat einen Namen und sagt nichts Falsches.
 *
 * Die Ansichten sind Vorlage für die Apps: Ein Schalter ohne Namen oder ein
 * englisches ✕ wird von hier abgeschrieben.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { NInputNumber, NModal, NSwitch } from 'naive-ui'
import { h, nextTick, type Component } from 'vue'

import { UxInlineNumber, UxNotificationProvider } from '@ux/index'

import InlineDemo from '../showcase/src/components/InlineDemo.vue'
import SectionIndex from '../showcase/src/components/SectionIndex.vue'
import { i18n } from '../showcase/src/i18n'
import ComponentsView from '../showcase/src/views/ComponentsView.vue'
import PatternsView from '../showcase/src/views/PatternsView.vue'
import TokensView from '../showcase/src/views/TokensView.vue'

let wrapper: VueWrapper | undefined

function show(view: Component, props: Record<string, unknown> = {}): VueWrapper {
  wrapper = mount(UxNotificationProvider, {
    props: { closeLabel: 'Meldung schließen' },
    slots: { default: () => h(view, props) },
    global: { plugins: [i18n] },
    attachTo: document.body,
  })
  return wrapper
}

/** Der Name eines Elements aus `aria-labelledby` oder `aria-label`. */
function nameOf(element: Element): string {
  const id = element.getAttribute('aria-labelledby')
  const text = id ? document.getElementById(id)?.textContent : element.getAttribute('aria-label')
  return text?.trim() ?? ''
}

beforeEach(() => {
  i18n.global.locale.value = 'de'
})

afterEach(() => {
  wrapper?.unmount()
  document.body.innerHTML = ''
  vi.unstubAllGlobals()
})

describe('Bedienelemente der Ansichten', () => {
  it.each([
    ['ComponentsView', ComponentsView],
    ['PatternsView', PatternsView],
    ['InlineDemo', InlineDemo],
  ])('%s: jeder Schalter und jede Auswahlliste hat beim Fokus einen Namen', async (_name, view) => {
    show(view)
    await nextTick()

    const focused = [...document.querySelectorAll('[role="switch"], .n-select [tabindex="0"]')]
    expect(focused.length).toBeGreaterThan(0)
    for (const element of focused) expect(nameOf(element), element.outerHTML).not.toBe('')
  })

  it('kein Schalter steckt in einem `label` — es beschriftet ihn nicht und schaltet ihn nicht', () => {
    const view = show(PatternsView)

    for (const control of view.findAllComponents(NSwitch)) {
      expect(control.element.closest('label')).toBeNull()
    }
  })

  it('der Dialog bringt kein ✕ mit Naives festem englischen Namen mit', () => {
    expect(show(ComponentsView).findComponent(NModal).props('closable')).toBe(false)
  })
})

describe('Geleerte Zahlenfelder im Reiter „Verhalten“', () => {
  it('lassen die letzte Zahl gelten', async () => {
    const view = show(PatternsView)
    const [count, seconds] = view.findAllComponents(NInputNumber)
    await view.findAllComponents(NSwitch)[0]?.trigger('click')
    await nextTick()
    expect(document.body.textContent).toContain('3 Kurse konnten nicht geladen werden.')

    count?.vm.$emit('update:value', null)
    seconds?.vm.$emit('update:value', null)
    await nextTick()

    expect(document.body.textContent).toContain('3 Kurse konnten nicht geladen werden.')
    expect(view.text()).toContain('blendet nach 6 s aus')
  })
})

describe('Summe der Ziele', () => {
  async function sumFor(targets: number[]): Promise<{ text: string; invalid: boolean }> {
    const view = show(InlineDemo)
    // Je Zeile drei Zellen: Bestand, Ziel, Korrektur.
    const cells = view.findAllComponents(UxInlineNumber).filter((_cell, index) => index % 3 === 1)
    targets.forEach((target, index) => cells[index]?.vm.$emit('commit', target))
    await nextTick()
    const sum = view.find('tfoot .grid__num')
    return { text: sum.text(), invalid: sum.classes('grid__num--invalid') || cells.some((c) => c.props('invalid')) }
  }

  it('ist bei genau 100 % gültig, auch wenn die Gleitkommasumme darüber liegt', async () => {
    expect(30.1 + 34.2 + 35.7).toBeGreaterThan(100)

    expect(await sumFor([30.1, 34.2, 35.7])).toEqual({ text: '100 %', invalid: false })
  })

  it('ist ab 100,1 % ungültig', async () => {
    expect(await sumFor([30.1, 34.2, 35.8])).toEqual({ text: '100,1 %', invalid: true })
  })
})

describe('Sprungleiste', () => {
  it.each([
    [true, 'auto'],
    [false, 'smooth'],
  ])('bei abgeschalteter Bewegung %s springt sie „%s“', async (reduced, behavior) => {
    vi.stubGlobal('matchMedia', () => ({ matches: reduced }))
    const target = document.createElement('div')
    target.id = 'ziel'
    target.scrollIntoView = vi.fn()
    document.body.append(target)

    await show(SectionIndex, { items: [{ anchor: 'ziel', label: 'Ziel' }], label: 'Inhalt' })
      .find('.index__link')
      .trigger('click')

    expect(target.scrollIntoView).toHaveBeenCalledWith({ behavior, block: 'start' })
  })
})

describe('Token-Übersicht', () => {
  it('zeigt jedes Farb-Token aus tokens.css genau einmal', () => {
    const css = readFileSync(join(process.cwd(), 'src/styles/tokens.css'), 'utf8')
    const declared = [...css.matchAll(/^\s*(--[\w-]+):\s*([^;]+);/gm)]
    // Eine Farbe ist ein RGB-Tripel — oder ein Verweis auf eine.
    const colours = new Set(
      declared.filter(([, , value]) => /^\d+ \d+ \d+$/.test(value ?? '')).map(([, name]) => name),
    )
    for (const [, name, value] of declared) {
      const target = /^var\((--[\w-]+)\)$/.exec(value ?? '')?.[1]
      if (target && colours.has(target)) colours.add(name)
    }
    expect(colours.size).toBeGreaterThan(20)

    const shown = show(TokensView)
      .findAll('.swatch__name')
      .map((entry) => entry.text())
    expect(shown.sort()).toEqual([...colours].sort())
  })
})
