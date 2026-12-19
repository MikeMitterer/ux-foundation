/**
 * Liniendiagramm und Zeitraumwahl.
 *
 * Das Canvas gibt es in der Testumgebung nicht, die Konfiguration schon.
 * Belegt wird, was im Bild ankommt: dass die rechte Achse dieselbe Spanne in
 * Prozent beschriftet, dass gemessene, gerechnete und Vergleichslinien
 * verschieden stehen, dass Beschriftungen aus der App kommen und dass die
 * Farben die der gesetzten Palette sind.
 */
import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { NButton } from 'naive-ui'

import {
  buildLineChartConfig,
  percentAxisBounds,
  UxRangeSelector,
  type ChartLine,
  type ChartPalette,
  type LineChartInput,
} from '@ux/charts/index'

const DAY = 86_400_000

const PALETTE: ChartPalette = {
  accent: '229 97 36',
  text: '189 178 168',
  muted: '165 155 146',
  grid: '44 38 33',
  font: 'Inter Variable',
}

const KURS: ChartLine = {
  id: 'kurs',
  label: 'Kurs',
  points: [
    { x: 0, y: 100 },
    { x: DAY, y: 110 },
    { x: 2 * DAY, y: 90 },
  ],
}

function input(overrides: Partial<LineChartInput> = {}): LineChartInput {
  return {
    lines: [KURS],
    formatters: {
      value: (y) => `€ ${y.toFixed(2)}`,
      date: (x, context) => `${context}:${x / DAY}`,
      percent: (pct) => `${pct > 0 ? '+' : ''}${pct.toFixed(1)} %`,
    },
    percentAxis: true,
    changeLabel: 'seit Beginn',
    ...overrides,
  }
}

/** Ruft einen Tick-Callback auf, wie chart.js es täte. */
function tick(scale: unknown, value: number): unknown {
  const callback = (scale as { ticks: { callback: (v: number) => unknown } }).ticks.callback
  return callback(value)
}

describe('percentAxisBounds', () => {
  it('gibt der rechten Achse dieselbe Spanne in Prozent vom ersten Punkt', () => {
    const bounds = percentAxisBounds([KURS], 0)!

    expect(bounds.min).toBe(90)
    expect(bounds.max).toBe(110)
    expect(bounds.pctMin).toBeCloseTo(-10)
    expect(bounds.pctMax).toBeCloseTo(10)
  })

  it('verzichtet ohne positiven Anfangswert auf die Prozentachse', () => {
    const negativ: ChartLine = { ...KURS, points: [{ x: 0, y: 0 }, { x: DAY, y: 5 }] }

    expect(percentAxisBounds([negativ])).toBeNull()
    expect(percentAxisBounds([{ ...KURS, points: [] }])).toBeNull()
  })
})

describe('buildLineChartConfig', () => {
  it('beschriftet beide Achsen über die Formatierer der App', () => {
    const scales = buildLineChartConfig(input(), PALETTE).options!.scales!

    expect(tick(scales.x, 2 * DAY)).toBe('axis:2')
    expect(tick(scales.y, 100)).toBe('€ 100.00')
    expect(tick(scales.yPct, 10)).toBe('+10.0 %')
  })

  it('lässt die Prozentachse weg, wenn sie nicht verlangt ist', () => {
    const scales = buildLineChartConfig(input({ percentAxis: false }), PALETTE).options!.scales!

    expect(scales.yPct).toBeUndefined()
  })

  it('nennt im Tooltip Datum, Wert und die Veränderung seit Beginn', () => {
    const config = buildLineChartConfig(input(), PALETTE)
    const callbacks = config.options!.plugins!.tooltip!.callbacks!
    const dataset = config.data.datasets[0]
    const item = { parsed: { x: DAY, y: 110 }, dataset } as never

    expect((callbacks.title as (i: unknown[]) => string)([item])).toBe('tooltip:1')
    expect((callbacks.label as (i: unknown) => string)(item)).toBe('Kurs: € 110.00')
    expect((callbacks.afterLabel as (i: unknown) => string)(item)).toBe('seit Beginn: +10.0 %')
  })

  it('sammelt den Tooltip nach dem Zeitpunkt, nicht nach der Position im Array', () => {
    // Mit 'index' stünden bei verschieden langen Linien Werte verschiedener
    // Tage unter einem Datum — etwa Rückblick vor den ersten Messwerten.
    const interaction = buildLineChartConfig(input(), PALETTE).options!.interaction

    expect(interaction).toEqual({ mode: 'nearest', axis: 'x', intersect: false })
  })

  it('lässt die Zeitachse genau mit den Daten beginnen und enden', () => {
    // Eine lineare Achse rundet ihre Grenzen sonst auf „schöne“ Werte — bei
    // Zeitstempeln in Millisekunden ein breiter leerer Streifen links.
    const spaeter: ChartLine = { ...KURS, id: 'spaeter', points: [{ x: DAY, y: 100 }, { x: 5 * DAY, y: 105 }] }
    const x = buildLineChartConfig(input({ lines: [KURS, spaeter] }), PALETTE).options!.scales!.x as {
      min: number
      max: number
      bounds: string
    }

    expect(x.min).toBe(0)
    expect(x.max).toBe(5 * DAY)
    expect(x.bounds).toBe('data')
  })

  it('stellt gemessene, gerechnete und Vergleichslinien verschieden dar', () => {
    const lines: ChartLine[] = [
      { ...KURS, id: 'echt', emphasis: 'primary' },
      { ...KURS, id: 'rueckblick', emphasis: 'muted' },
      { ...KURS, id: 'index', emphasis: 'dashed' },
    ]
    const [echt, rueckblick, index] = buildLineChartConfig(input({ lines }), PALETTE).data.datasets

    expect(echt.borderColor).toBe('rgb(229, 97, 36)')
    expect(echt.fill).toBe('origin')
    expect(rueckblick.borderColor).toBe('rgba(229, 97, 36, 0.4)')
    expect(rueckblick.fill).toBe(false)
    expect(index.borderDash).toEqual([4, 4])
    expect(index.borderColor).toBe('rgb(189, 178, 168)')
  })

  it('übernimmt Farben und Schrift der gesetzten Palette', () => {
    const andere: ChartPalette = { ...PALETTE, accent: '10 116 224', font: 'Andere Schrift' }
    const config = buildLineChartConfig(input(), andere)
    const xTicks = (config.options!.scales!.x as { ticks: { font: { family: string } } }).ticks

    expect(config.data.datasets[0].borderColor).toBe('rgb(10, 116, 224)')
    expect(xTicks.font.family).toBe('Andere Schrift')
  })

  it('schaltet die Animation bei reduzierter Bewegung ab', () => {
    expect(buildLineChartConfig(input({ reducedMotion: true }), PALETTE).options!.animation).toBe(false)
    expect(buildLineChartConfig(input(), PALETTE).options!.animation).toBeUndefined()
  })
})

describe('UxRangeSelector', () => {
  const OPTIONS = [
    { value: '1m', label: '1 M' },
    { value: '3m', label: '3 M' },
    { value: '1y', label: '1 J' },
  ] as const

  it('markiert den aktiven Zeitraum, auch für Hilfstechnik', () => {
    const wrapper = mount(UxRangeSelector, {
      props: { options: OPTIONS, modelValue: '3m', groupLabel: 'Zeitraum' },
    })
    const buttons = wrapper.findAllComponents(NButton)

    expect(buttons.map((b) => b.attributes('aria-pressed'))).toEqual(['false', 'true', 'false'])
    expect(wrapper.get('[role="group"]').attributes('aria-label')).toBe('Zeitraum')
  })

  it('meldet die Wahl und nimmt eine abgesetzte Zusatzwahl auf', async () => {
    const wrapper = mount(UxRangeSelector, {
      props: { options: OPTIONS, modelValue: '3m', groupLabel: 'Zeitraum' },
      slots: { default: '<button class="extra">Echt</button>' },
    })

    await wrapper.findAllComponents(NButton)[2].trigger('click')

    expect(wrapper.emitted('update:modelValue')?.[0]).toEqual(['1y'])
    expect(wrapper.find('.extra').exists()).toBe(true)
  })
})
