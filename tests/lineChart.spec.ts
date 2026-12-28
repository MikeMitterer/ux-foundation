/**
 * Liniendiagramm und Zeitraumwahl.
 *
 * Das Canvas gibt es in der Testumgebung nicht, die Konfiguration schon.
 * Belegt wird, was im Bild ankommt: dass die rechte Achse dieselbe Spanne in
 * Prozent beschriftet, dass gemessene, gerechnete und Vergleichslinien
 * verschieden stehen, dass Beschriftungen aus der App kommen, dass die Marken
 * der Zeitachse auf Tagen und runden Uhrzeiten liegen und dass die Farben die
 * der gesetzten Palette sind.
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

/** Die Marken der Zeitachse, wie chart.js sie nach `afterBuildTicks` zeichnet. */
function timeTicks(...series: number[][]): number[] {
  const lines = series.map((times, index) => ({
    id: `linie${index}`,
    label: 'Linie',
    points: times.map((x) => ({ x, y: 100 })),
  }))
  const x = buildLineChartConfig(input({ lines }), PALETTE).options!.scales!.x
  const axis = { ticks: [] as { value: number }[] }
  ;(x as { afterBuildTicks: (axis: unknown) => void }).afterBuildTicks(axis)
  return axis.ticks.map((mark) => mark.value)
}

/** So viele aufeinanderfolgende Tage ab dem 25.08.2026, Mitternacht UTC. */
function utcDays(count: number): number[] {
  return Array.from({ length: count }, (_, day) => Date.UTC(2026, 7, 25 + day))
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

  it('setzt bei wenigen Tageswerten genau eine Marke je Tag', () => {
    expect(timeTicks(utcDays(2))).toEqual(utcDays(2))
    expect(timeTicks(utcDays(3))).toEqual(utcDays(3))
  })

  it('bleibt auch bei langen Zeiträumen auf Tagesgrenzen, in gleichem Abstand', () => {
    const ticks = timeTicks(utcDays(365))
    const steps = ticks.slice(1).map((value, index) => value - ticks[index]!)

    expect(ticks.length).toBeGreaterThan(3)
    expect(ticks.length).toBeLessThanOrEqual(6)
    expect(ticks.every((value) => value % DAY === 0)).toBe(true)
    expect(new Set(steps).size).toBe(1)
  })

  it('folgt Tageswerten in Ortszeit auf die Mitternacht der Ortszeit', () => {
    // 28.03. bis 30.03.: In Mitteleuropa liegt die Zeitumstellung dazwischen, ein Tag hat 23 Stunden.
    const days = [28, 29, 30].map((day) => new Date(2026, 2, day).getTime())

    expect(timeTicks(days)).toEqual(days)
  })

  it('setzt innerhalb eines Tages Marken auf runde Uhrzeiten', () => {
    // Alle 7 Minuten von 09:07 bis 17:31 — keine Messung liegt auf einer vollen Stunde.
    const times = Array.from({ length: 73 }, (_, i) => new Date(2026, 7, 25, 9, 7 + i * 7).getTime())

    expect(timeTicks(times)).toEqual([10, 12, 14, 16].map((hour) => new Date(2026, 7, 25, hour).getTime()))
  })

  it('teilt einen Tag auch dann in Uhrzeiten, wenn seine Zeitpunkte auf verschiedenen Linien liegen', () => {
    const morning = new Date(2026, 7, 25, 9, 7).getTime()
    const evening = new Date(2026, 7, 25, 17, 31).getTime()

    expect(timeTicks([morning], [evening])).toEqual(timeTicks([morning, evening]))
    expect(timeTicks([morning], [evening])).toHaveLength(4)
  })

  it('zeigt eine Linie mit genau einem Punkt als Punkt, mit seinem Datum darunter', () => {
    const [day] = utcDays(1)
    const single: ChartLine = { ...KURS, points: [{ x: day!, y: 100 }] }
    const config = buildLineChartConfig(input({ lines: [single, KURS] }), PALETTE)
    const [dot, line] = config.data.datasets

    expect(dot.pointRadius).toBeGreaterThan(0)
    expect(line.pointRadius).toBe(0)

    const x = buildLineChartConfig(input({ lines: [single] }), PALETTE).options!.scales!.x as { min: number; max: number }
    expect(x.min).toBeLessThan(day!)
    expect(x.max).toBeGreaterThan(day!)
    expect(timeTicks([day!])).toEqual([day])
  })

  it('lässt eine Linie ohne die neuen Angaben, wie sie war', () => {
    // Vollständig verglichen: Auch ein zusätzliches Feld änderte vorhandene Diagramme.
    const [dataset] = buildLineChartConfig(input(), PALETTE).data.datasets

    expect(dataset).toStrictEqual({
      label: 'Kurs',
      data: KURS.points,
      pointRadius: 0,
      pointHoverRadius: 3,
      tension: 0.2,
      borderColor: 'rgb(229, 97, 36)',
      backgroundColor: 'rgba(229, 97, 36, 0.12)',
      borderWidth: 2,
      fill: 'origin',
    })
  })

  it('verbindet die Punkte auf Wunsch gerade, je Linie', () => {
    const lines: ChartLine[] = [{ ...KURS, straight: true }, KURS]
    const [straight, smoothed] = buildLineChartConfig(input({ lines }), PALETTE).data.datasets

    expect(straight.tension).toBe(0)
    expect(smoothed.tension).toBeGreaterThan(0)
  })

  it.each(['primary', 'muted', 'dashed'] as const)(
    'markiert auf Wunsch nur den letzten Punkt, in der Farbe der Linie (%s)',
    (emphasis) => {
      const lines: ChartLine[] = [{ ...KURS, emphasis, markLast: true }]
      const { datasets } = buildLineChartConfig(input({ lines }), PALETTE).data
      const [dataset] = datasets
      const radius = dataset.pointRadius as number[]
      const hover = dataset.pointHoverRadius as number[]

      expect(radius).toEqual([0, 0, expect.any(Number)])
      expect(radius[2]).toBeGreaterThan(0)
      // Unter dem Mauszeiger darf die Markierung nicht schrumpfen.
      expect(hover[2]).toBeGreaterThan(radius[2]!)
      expect(dataset.pointBackgroundColor).toBe(dataset.borderColor)
      // Der Punkt liegt genau am Ende der Zeitachse; ohne Überstand schnitte chart.js ihn halb ab.
      expect(dataset.clip).toBeGreaterThanOrEqual(hover[2]!)
      // Keine zweite Reihe und kein zweiter Punkt: Der Tooltip nennte ihn sonst doppelt.
      expect(datasets).toHaveLength(1)
      expect(dataset.data).toEqual(KURS.points)
    },
  )

  it('kommt mit der Markierung auch bei einem und bei keinem Punkt zurecht', () => {
    const one: ChartLine = { ...KURS, points: [KURS.points[0]!] }
    const none: ChartLine = { ...KURS, points: [] }
    const datasetOf = (line: ChartLine) =>
      buildLineChartConfig(input({ lines: [line] }), PALETTE).data.datasets[0]

    expect(datasetOf({ ...one, markLast: true })).toEqual(datasetOf(one))
    expect(datasetOf({ ...none, markLast: true })).toEqual(datasetOf(none))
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
