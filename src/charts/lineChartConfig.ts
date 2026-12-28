/**
 * Die Konfiguration eines Liniendiagramms — als reine Funktion.
 *
 * Getrennt von der Komponente, weil sich nur so prüfen lässt, was der Mensch
 * sieht: Achsen, Farben, Beschriftungen. Ein Canvas gibt es in der
 * Testumgebung nicht; die Konfiguration schon.
 *
 * Was hier **nicht** steht: wie ein Betrag oder ein Datum aussieht. Das weiß
 * nur die App (Sprache, Währung), deshalb kommen die Formatierer herein. Auch
 * fachliche Rechnung — etwa einen Vergleichsindex auf den Depotwert normieren —
 * bleibt in der App; hier kommen fertige Punkte an.
 */
import type { ChartConfiguration, ChartDataset, TooltipItem } from 'chart.js'

import { cssValue, rgb } from '../theme/cssColor'
import { MAX_TIME_TICKS, timeAxis } from './timeAxis'

/** Ein Punkt: Zeitpunkt in Millisekunden und Wert. */
export interface ChartPoint {
  x: number
  y: number
}

/**
 * Wie eine Linie steht.
 *
 * - `primary` — kräftig, mit Fläche darunter: das, was tatsächlich gemessen ist.
 * - `muted` — blass: gerechnet oder rückblickend, steht hinter der Messung.
 * - `dashed` — gestrichelt in der Textfarbe: ein Vergleich, kein eigener Wert.
 */
export type LineEmphasis = 'primary' | 'muted' | 'dashed'

export interface ChartLine {
  /** Stabile Kennung, etwa für die Legende. */
  id: string
  /** Fertig übersetzter Name — Legende und Tooltip. */
  label: string
  points: readonly ChartPoint[]
  emphasis?: LineEmphasis
  /** Punkte gerade verbinden; ohne Angabe wird die Linie geglättet. */
  straight?: boolean
  /** Den letzten Punkt in der Farbe der Linie markieren. */
  markLast?: boolean
}

/** Wo ein Datum steht: an der Achse knapp, im Tooltip vollständig. */
export type DateContext = 'axis' | 'tooltip'

export interface LineChartFormatters {
  /** Ein Wert, etwa „€ 1.234,56“ — im Tooltip. */
  value: (y: number) => string
  /** Ein Wert an der Achse; ohne Angabe derselbe wie im Tooltip. */
  axisValue?: (y: number) => string
  /** Ein Zeitpunkt. */
  date: (x: number, context: DateContext) => string
  /** Eine Veränderung in Prozent, etwa „+2,3 %“ — nötig für die Prozentachse. */
  percent?: (pct: number) => string
}

/** Die Farben und die Schrift aus den Token, so wie das Canvas sie braucht. */
export interface ChartPalette {
  /** RGB-Tripel wie in `tokens.css`, etwa `229 97 36`. */
  accent: string
  text: string
  muted: string
  grid: string
  /** Schriftfamilie der Oberfläche. */
  font: string
}

export interface LineChartInput {
  lines: readonly ChartLine[]
  formatters: LineChartFormatters
  /** Rechte Achse: dieselbe Spanne, beschriftet als Veränderung seit dem ersten Punkt. */
  percentAxis?: boolean
  /** Beschriftung der Veränderung im Tooltip, etwa „seit Beginn“. */
  changeLabel?: string
  /** Legende zeigen — sinnvoll ab zwei Linien. */
  legend?: boolean
  /** Keine Animation, etwa bei `prefers-reduced-motion`. */
  reducedMotion?: boolean
}

/** Wertebereich beider Achsen; `null`, wenn sich keine Prozentachse bilden lässt. */
export interface AxisBounds {
  min: number
  max: number
  pctMin: number
  pctMax: number
}

/**
 * Liest die Farben der gesetzten Palette.
 *
 * Ein Canvas kennt keine CSS-Variablen; die Werte werden zum Zeitpunkt des
 * Aufrufs gelesen. Nach einem Theme-Wechsel also erneut aufrufen.
 */
export function readChartPalette(root: HTMLElement = document.documentElement): ChartPalette {
  return {
    accent: cssValue('--accent', root),
    text: cssValue('--text-secondary', root),
    muted: cssValue('--text-muted', root),
    grid: cssValue('--border-subtle', root),
    font: cssValue('--font-ui', root),
  }
}

/** Veränderung in Prozent von `from` nach `to`; `null`, wenn `from` keine Basis ist. */
export function changePercent(from: number, to: number): number | null {
  if (!Number.isFinite(from) || !Number.isFinite(to) || from <= 0) return null
  return (to / from - 1) * 100
}

/**
 * Bereich der Wertachse über alle Linien, dazu dieselbe Spanne in Prozent.
 *
 * Bezug ist der erste Punkt der ersten Linie — der Anfang des gezeigten
 * Zeitraums. Beide Achsen müssen dieselbe physische Spanne haben, sonst
 * zeigte die rechte Beschriftung auf andere Höhen als die linke.
 *
 * @param lines Die Linien.
 * @param padding Rand über und unter den Werten, als Anteil der Spanne.
 */
export function percentAxisBounds(lines: readonly ChartLine[], padding = 0.05): AxisBounds | null {
  const base = lines[0]?.points[0]?.y
  if (base === undefined || base <= 0) return null

  const values = lines.flatMap((line) => line.points.map((point) => point.y))
  let min = Math.min(...values)
  let max = Math.max(...values)
  // Eine flache Linie bekäme sonst eine Spanne von null — und keine Achse.
  const span = max - min || Math.abs(max) * 0.02 || 1
  min -= span * padding
  max += span * padding

  return {
    min,
    max,
    pctMin: (changePercent(base, min) ?? 0),
    pctMax: (changePercent(base, max) ?? 0),
  }
}

/** Radius eines gezeichneten Punktes, in Ruhe und unter dem Mauszeiger. */
const DOT_RADIUS = 4
const DOT_HOVER_RADIUS = 5
/** Radius der übrigen Punkte: erst unter dem Mauszeiger sichtbar. */
const PLAIN_RADIUS = 0
const PLAIN_HOVER_RADIUS = 3

/**
 * Darstellung einer Linie aus ihrer Rolle, samt gezeichneter Punkte.
 *
 * Ein einzelner Punkt ergibt keinen Strich; er wird deshalb selbst gezeichnet.
 * Die Markierung am Ende ist derselbe Punkt der Linie, nur größer: Eine eigene
 * Reihe dafür stünde ein zweites Mal in Tooltip und Legende.
 */
function datasetFor(line: ChartLine, palette: ChartPalette): ChartDataset<'line', ChartPoint[]> {
  const dataset = lineStyleFor(line, palette)
  const last = line.points.length - 1
  if (last === 0) {
    return {
      ...dataset,
      pointRadius: DOT_RADIUS,
      pointHoverRadius: DOT_HOVER_RADIUS,
      pointBackgroundColor: dataset.borderColor,
    }
  }
  if (!line.markLast || last < 0) return dataset
  return {
    ...dataset,
    pointRadius: line.points.map((_, index) => (index === last ? DOT_RADIUS : PLAIN_RADIUS)),
    pointHoverRadius: line.points.map((_, index) => (index === last ? DOT_HOVER_RADIUS : PLAIN_HOVER_RADIUS)),
    pointBackgroundColor: dataset.borderColor,
    // Die Zeitachse endet genau auf diesem Punkt. Ohne erlaubten Überstand schnitte
    // chart.js ihn dort halb ab; der eine Pixel mehr ist sein Rand.
    clip: DOT_HOVER_RADIUS + 1,
  }
}

function lineStyleFor(line: ChartLine, palette: ChartPalette): ChartDataset<'line', ChartPoint[]> {
  const emphasis = line.emphasis ?? 'primary'
  const base = {
    label: line.label,
    data: [...line.points],
    pointRadius: PLAIN_RADIUS,
    pointHoverRadius: PLAIN_HOVER_RADIUS,
    tension: line.straight ? 0 : 0.2,
  }
  if (emphasis === 'muted') {
    return {
      ...base,
      borderColor: rgb(palette.accent, 0.4),
      backgroundColor: rgb(palette.accent, 0.4),
      borderWidth: 1.5,
      fill: false,
    }
  }
  if (emphasis === 'dashed') {
    return {
      ...base,
      borderColor: rgb(palette.text),
      backgroundColor: rgb(palette.text),
      borderWidth: 1.5,
      borderDash: [4, 4],
      fill: false,
    }
  }
  return {
    ...base,
    borderColor: rgb(palette.accent),
    backgroundColor: rgb(palette.accent, 0.12),
    borderWidth: 2,
    fill: 'origin',
  }
}

type LineChartOptions = NonNullable<ChartConfiguration<'line', ChartPoint[]>['options']>

/** Schrift für alle Texte im Diagramm. */
function fontOf(palette: ChartPalette): { family: string | undefined } {
  return { family: palette.font || undefined }
}

/** Die Achsen: Zeit unten, Werte links, auf Wunsch dieselbe Spanne in Prozent rechts. */
function scalesFor(
  input: LineChartInput,
  palette: ChartPalette,
  bounds: AxisBounds | null,
): LineChartOptions['scales'] {
  const { formatters } = input
  const { percent } = formatters
  const axisValue = formatters.axisValue ?? formatters.value
  const textColor = rgb(palette.muted)
  const font = fontOf(palette)
  const grid = { color: rgb(palette.grid) }

  /*
   * Die Zeitachse genau über die Daten. Eine lineare Achse rundet ihre Grenzen
   * sonst auf „schöne“ Werte — bei Zeitstempeln in Millisekunden ein breiter
   * leerer Streifen vor dem ersten Punkt.
   */
  const time = timeAxis(input.lines.map((line) => line.points.map((point) => point.x)))

  return {
    x: {
      type: 'linear',
      bounds: 'data',
      ...(time ? { min: time.min, max: time.max } : {}),
      // Ersetzt die Marken, die chart.js für Zahlen gewählt hat.
      afterBuildTicks: (axis) => {
        if (time) axis.ticks = time.ticks.map((value) => ({ value }))
      },
      ticks: {
        color: textColor,
        font,
        maxTicksLimit: MAX_TIME_TICKS,
        maxRotation: 0,
        callback: (value) => formatters.date(Number(value), 'axis'),
      },
      grid,
    },
    y: {
      ...(bounds ? { min: bounds.min, max: bounds.max } : {}),
      ticks: { color: textColor, font, callback: (value) => axisValue(Number(value)) },
      grid,
    },
    ...(bounds && percent
      ? {
          yPct: {
            position: 'right' as const,
            min: bounds.pctMin,
            max: bounds.pctMax,
            ticks: { color: textColor, font, callback: (value) => percent(Number(value)) },
            // Keine zweiten Gitterlinien — es ist dieselbe Spanne.
            grid: { drawOnChartArea: false },
          },
        }
      : {}),
  }
}

/**
 * Baut die vollständige Konfiguration.
 *
 * Die x-Achse ist linear über Zeitstempel und wird über den Formatierer der
 * App beschriftet — so braucht das Paket keine Datumsbibliothek.
 */
export function buildLineChartConfig(
  input: LineChartInput,
  palette: ChartPalette,
): ChartConfiguration<'line', ChartPoint[]> {
  const { formatters } = input
  const bounds = input.percentAxis && formatters.percent ? percentAxisBounds(input.lines) : null
  const percent = formatters.percent

  const textColor = rgb(palette.muted)
  const font = fontOf(palette)

  return {
    type: 'line',
    data: { datasets: input.lines.map((line) => datasetFor(line, palette)) },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: input.reducedMotion ? false : undefined,
      /*
       * Nach dem Zeitpunkt sammeln, nicht nach der Position im Array: Linien
       * sind verschieden lang (etwa Rückblick vor den ersten Messwerten), und
       * 'index' stellte Werte verschiedener Tage unter ein Datum. Eine Linie
       * ohne Punkt an dieser Stelle fehlt im Tooltip — richtig so.
       */
      interaction: { mode: 'nearest', axis: 'x', intersect: false },
      plugins: {
        legend: {
          display: input.legend ?? false,
          labels: { color: textColor, font, usePointStyle: true, pointStyle: 'line' },
        },
        tooltip: {
          titleFont: font,
          bodyFont: font,
          callbacks: {
            title: (items: TooltipItem<'line'>[]) =>
              items[0] ? formatters.date(items[0].parsed.x ?? 0, 'tooltip') : '',
            label: (item: TooltipItem<'line'>) =>
              `${item.dataset.label ?? ''}: ${formatters.value(item.parsed.y ?? 0)}`,
            afterLabel: (item: TooltipItem<'line'>) => {
              if (!bounds || !percent) return ''
              const first = (item.dataset.data[0] as ChartPoint | undefined)?.y
              const pct = first === undefined ? null : changePercent(first, item.parsed.y ?? NaN)
              if (pct === null) return ''
              return input.changeLabel ? `${input.changeLabel}: ${percent(pct)}` : percent(pct)
            },
          },
        },
      },
      scales: scalesFor(input, palette, bounds),
    },
  }
}
