/**
 * Fokus, Hover und Druck an Naives Knöpfen.
 *
 * Naive nimmt jedem Knopf den Umriss und zeigt den Fokus über Fläche und Rand.
 * Beim Hauptknopf hatten beide dieselbe Farbe wie im Ruhezustand: Wer mit der
 * Tastatur unterwegs ist, sah nicht, wo er steht.
 *
 * Die Stylesheets kommen echt ins Dokument, samt denen, die Naive zur Laufzeit
 * einhängt. So schlägt der Test auch an, wenn Naives eigene Regel gewinnt.
 * Ob der Ring auf den Flächen genug Kontrast hat, misst `theme-tokens.py`.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { NButton } from 'naive-ui'

import { buildNaiveOverrides, THEME_IDS } from '@ux/index'

const css = ['tokens.css', 'reset.css']
  .map((file) => readFileSync(join(process.cwd(), 'src/styles', file), 'utf8'))
  .join('\n')

let style: HTMLStyleElement

beforeEach(() => {
  style = document.createElement('style')
  style.textContent = css
  document.head.append(style)
})

afterEach(() => {
  style.remove()
  document.documentElement.removeAttribute('data-theme')
  document.body.innerHTML = ''
})

/** Ein Token als `r, g, b`, aufgelöst im gerade gesetzten Theme. */
function rgb(name: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  return value.split(/\s+/).join(', ')
}

describe('Fokusring', () => {
  it('hat in `reset.css` dieselben Werte wie im Mixin', () => {
    const shared = readFileSync(join(process.cwd(), 'src/styles/_shared.scss'), 'utf8')
    const mixin = /@mixin focus-ring\(\$offset: (\S+)\) \{\s*outline: ([^;]+);/.exec(shared)
    const reset = /\.n-button:focus-visible \{\s*outline: ([^;]+);\s*outline-offset: ([^;]+);/.exec(css)

    expect(mixin).not.toBeNull()
    expect(reset?.[1]).toBe(mixin?.[2]?.replace('token(--focus-ring)', 'rgb(var(--focus-ring))'))
    expect(reset?.[2]).toBe(mixin?.[1])
  })
})

describe('Knöpfe von Naive UI', () => {
  it.each(THEME_IDS)('zeigen den Tastaturfokus als Ring in %s', (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    // Zwei Knöpfe, weil `happy-dom` sich den Stil von vor dem Fokus merkt.
    const mountButton = () =>
      mount(NButton, { props: { type: 'primary' }, attachTo: document.body }).element as HTMLElement
    const other = mountButton()
    const button = mountButton()
    button.focus()

    expect(getComputedStyle(other).outlineStyle).toBe('none')
    const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(button)
    expect([outlineStyle, outlineWidth]).toEqual(['solid', '2px'])
    // `--focus-ring` verweist auf ein Token des Themes; leer hieße: kein Ring.
    expect(outlineColor.match(/\d+/g)?.join(', ')).toBe(rgb('--text-primary'))
  })

  it.each(THEME_IDS)('ändern sich unter Mauszeiger und Druck in %s', (theme) => {
    document.documentElement.setAttribute('data-theme', theme)
    const common = buildNaiveOverrides().common ?? {}

    for (const [name, source] of [
      ['primary', '--accent'],
      ['error', '--status-out'],
      ['success', '--status-ok'],
      ['warning', '--status-near'],
    ] as const) {
      const rest = common[`${name}Color`]
      const hover = common[`${name}ColorHover`]
      const pressed = common[`${name}ColorPressed`]

      expect(rest, name).toBe(`rgb(${rgb(source)})`)
      // Drei Stufen, und jede kommt aus der Palette statt aus Naives Vorgabe.
      expect(new Set([rest, hover, pressed, undefined]).size, name).toBe(4)
    }
  })
})
