<script setup lang="ts">
/**
 * Ein Liniendiagramm über der Zeit, gezeichnet von chart.js.
 *
 * Die Komponente verdrahtet nur: Konfiguration bauen, zeichnen, nach einem
 * Theme-Wechsel neu einfärben, aufräumen. Was gezeichnet wird, steht in
 * `buildLineChartConfig`.
 *
 * Ein Canvas ist für Hilfstechnik stumm. Deshalb ist `chartLabel` Pflicht —
 * idealerweise mit dem, was man sehen soll („Kurs +4,2 % in 3 Monaten“).
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import {
  Chart,
  Filler,
  Legend,
  LinearScale,
  LineController,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'

import {
  buildLineChartConfig,
  readChartPalette,
  type ChartLine,
  type ChartPoint,
  type DateContext,
} from './lineChartConfig'

Chart.register(LineController, LineElement, PointElement, LinearScale, Tooltip, Legend, Filler)

const props = withDefaults(
  defineProps<{
    lines: readonly ChartLine[]
    /** Wert im Tooltip, fertig formatiert. */
    formatValue: (y: number) => string
    /** Wert an der Achse; ohne Angabe wie im Tooltip. */
    formatAxisValue?: (y: number) => string
    /** Zeitpunkt an der Achse (knapp) oder im Tooltip (vollständig). */
    formatDate: (x: number, context: DateContext) => string
    /** Veränderung in Prozent — nötig für `percentAxis`. */
    formatPercent?: (pct: number) => string
    /** Rechte Achse als Veränderung seit dem ersten Punkt. */
    percentAxis?: boolean
    /** Beschriftung der Veränderung im Tooltip, etwa „seit Beginn“. */
    changeLabel?: string
    legend?: boolean
    /** Name des Diagramms für Hilfstechnik. */
    chartLabel: string
    /** Text, solange keine Punkte da sind. */
    emptyText?: string
  }>(),
  {
    formatAxisValue: undefined,
    formatPercent: undefined,
    percentAxis: false,
    changeLabel: '',
    legend: false,
    emptyText: '',
  },
)

const canvas = ref<HTMLCanvasElement | null>(null)
let chart: Chart<'line', ChartPoint[]> | null = null
let themeObserver: MutationObserver | null = null

const empty = computed(() => props.lines.every((line) => line.points.length === 0))

function prefersReducedMotion(): boolean {
  return typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function config() {
  return buildLineChartConfig(
    {
      lines: props.lines,
      formatters: {
        value: props.formatValue,
        axisValue: props.formatAxisValue,
        date: props.formatDate,
        percent: props.formatPercent,
      },
      percentAxis: props.percentAxis,
      changeLabel: props.changeLabel,
      legend: props.legend,
      reducedMotion: prefersReducedMotion(),
    },
    readChartPalette(),
  )
}

/** Neue Daten oder neue Farben: dieselbe Instanz, frische Konfiguration. */
function refresh(): void {
  if (!chart) return
  const next = config()
  chart.data = next.data
  chart.options = next.options ?? {}
  chart.update()
}

onMounted(() => {
  if (!canvas.value) return
  chart = new Chart(canvas.value, config())

  /*
   * Das Theme hängt an `data-theme` am Wurzelelement. Auf genau dieses
   * Attribut zu hören, macht die Komponente unabhängig davon, wie eine App
   * ihr Theme verwaltet — und unter welchem Schlüssel.
   */
  themeObserver = new MutationObserver(refresh)
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-theme'],
  })
})

watch(
  () => [
    props.lines,
    props.percentAxis,
    props.changeLabel,
    props.legend,
    props.formatValue,
    props.formatAxisValue,
    props.formatDate,
    props.formatPercent,
  ],
  refresh,
  { deep: true },
)

onBeforeUnmount(() => {
  themeObserver?.disconnect()
  chart?.destroy()
  chart = null
})
</script>

<template>
  <div class="ux-line-chart">
    <canvas
      v-show="!empty"
      ref="canvas"
      role="img"
      :aria-label="chartLabel"
    />
    <p
      v-if="empty && emptyText"
      class="ux-line-chart__empty"
    >
      {{ emptyText }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.ux-line-chart {
  position: relative;
  // Folgt der Fensterhöhe statt fester Pixel — passt auch in ein Dock.
  height: clamp(180px, 28vh, 300px);

  &__empty {
    @include muted(var(--font-sm));
    margin: 0;
  }
}
</style>
