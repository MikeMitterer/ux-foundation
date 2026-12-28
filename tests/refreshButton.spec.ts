/**
 * Der Aktualisieren-Knopf.
 *
 * Stand in zwei Apps verschieden: einmal mit Spinner, einmal ohne Namen für
 * Hilfstechnik, sobald die Beschriftung auf schmalen Bildschirmen wegfiel.
 * Belegt wird, was ein Mensch bemerkt: Der Knopf hat immer einen Namen, er
 * meldet den Klick, und während eines Abrufs ist er gesperrt — ohne Spinner
 * und ohne zweiten Abruf.
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { compileString } from 'sass'
import { compileStyle, parse } from 'vue/compiler-sfc'

import { BREAKPOINTS, UxRefreshButton } from '@ux/index'

function mountButton(busy = false) {
  return mount(UxRefreshButton, { props: { label: 'Alle aktualisieren', busy } })
}

let style: HTMLStyleElement | undefined

/** Hängt den Stil der Komponente ins Dokument; Vitest lässt ihn sonst weg. */
function applyStyle(scopeId: string): void {
  const file = resolve(process.cwd(), 'src/components/UxRefreshButton.vue')
  const source = parse(readFileSync(file, 'utf8')).descriptor.styles[0]?.content ?? ''
  const { css } = compileString(`@use 'shared' as *;\n${source}`, {
    loadPaths: [resolve(process.cwd(), 'src/styles')],
    // Hinter einem `@charset` überliest happy-dom die erste Regel.
    charset: false,
  })
  style?.remove()
  style = document.createElement('style')
  style.textContent = compileStyle({ source: css, filename: file, id: scopeId, scoped: true }).code
  document.head.append(style)
}

const initialWidth = window.innerWidth

afterEach(() => {
  window.happyDOM.setViewport({ width: initialWidth })
  style?.remove()
  document.body.replaceChildren()
})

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

  it.each(['md', 'lg'] as const)('hält unter %s keinen Abstand zum weggefallenen Text frei', (compactBelow) => {
    const styleAt = (width: number) => {
      window.happyDOM.setViewport({ width })
      const button = mount(UxRefreshButton, {
        props: { label: 'Alle aktualisieren', compactBelow },
        attachTo: document.body,
      }).get('button')
      const scope = button.element.getAttributeNames().find((name) => name.startsWith('data-v-'))
      applyStyle(scope ?? '')
      return {
        margin: getComputedStyle(button.get('.n-button__icon').element).margin,
        label: getComputedStyle(button.get('.ux-refresh__label').element).display,
      }
    }

    expect(styleAt(BREAKPOINTS[compactBelow] - 1)).toEqual({ margin: '0px', label: 'none' })
    const wide = styleAt(BREAKPOINTS[compactBelow])
    expect(wide.label).not.toBe('none')
    expect(wide.margin).not.toBe('0px')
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
