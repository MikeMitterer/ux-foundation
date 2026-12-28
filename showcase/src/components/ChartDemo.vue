<script setup lang="ts">
/**
 * Bedienbare Vorführung der Diagramme — Zeitraum wählen, Linien umschalten.
 *
 * Die Kurse sind erfunden, aber reproduzierbar: ein Zufallsweg mit festem
 * Startwert. So sieht man bei jedem Laden dasselbe Bild und kann Änderungen
 * am Paket vergleichen.
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NSwitch } from 'naive-ui'

import {
  UxLineChart,
  UxRangeSelector,
  type ChartLine,
  type ChartPoint,
  type DateContext,
} from '@ux/charts/index'

const { t, locale } = useI18n()

const DAY = 86_400_000
const START = Date.UTC(2025, 0, 2)

/** Zufallsweg mit festem Startwert — dieselben Zahlen bei jedem Laden. */
function walk(days: number, start: number, seed: number, drift = 0.0004): ChartPoint[] {
  let state = seed
  let value = start
  const points: ChartPoint[] = []
  for (let day = 0; day < days; day++) {
    state = (state * 1103515245 + 12345) % 2147483648
    value *= 1 + drift + ((state / 2147483648) - 0.5) * 0.03
    points.push({ x: START + day * DAY, y: Math.round(value * 100) / 100 })
  }
  return points
}

const ALL_DAYS = 720
const price = walk(ALL_DAYS, 84, 7)
const backtest = walk(ALL_DAYS, 10_000, 11)
const reference = walk(ALL_DAYS, 10_000, 23, 0.0002)

type Range = '1m' | '3m' | '1y' | 'max'
const RANGE_DAYS: Record<Range, number> = { '1m': 30, '3m': 90, '1y': 365, max: ALL_DAYS }

const ranges = computed(() =>
  (Object.keys(RANGE_DAYS) as Range[]).map((value) => ({ value, label: t(`charts.range${value}`) })),
)

/** Die letzten `days` Punkte — der gewählte Zeitraum. */
function lastDays(points: ChartPoint[], days: number): ChartPoint[] {
  return points.slice(-days)
}

// ─── Kursdiagramm ───────────────────────────────────────────────────────────

const priceRange = ref<Range>('3m')
const straight = ref(false)
const markLast = ref(false)
const priceLines = computed<ChartLine[]>(() => [
  {
    id: 'kurs',
    label: t('charts.price'),
    points: lastDays(price, RANGE_DAYS[priceRange.value]),
    straight: straight.value,
    markLast: markLast.value,
  },
])

// ─── Wertverlauf mit drei Linien ────────────────────────────────────────────

const valueRange = ref<Range>('1y')
const onlyMeasured = ref(false)
const showReference = ref(true)

/** Gemessen gibt es erst seit 120 Tagen — davor nur den Rückblick. */
const MEASURED_DAYS = 120

const valueLines = computed<ChartLine[]>(() => {
  const days = RANGE_DAYS[valueRange.value]
  const shownBacktest = lastDays(backtest, days)
  const measured = lastDays(backtest, Math.min(days, MEASURED_DAYS)).map((point) => ({
    x: point.x,
    y: Math.round(point.y * 1.01 * 100) / 100,
  }))
  const lines: ChartLine[] = [
    { id: 'echt', label: t('charts.measured'), points: measured, emphasis: 'primary' },
  ]
  if (!onlyMeasured.value) {
    lines.push({ id: 'rueckblick', label: t('charts.backtest'), points: shownBacktest, emphasis: 'muted' })
  }
  if (showReference.value) {
    // Vergleich auf den ersten gezeigten Wert normiert — Fachlogik der App, nicht des Pakets.
    const base = (onlyMeasured.value ? measured : shownBacktest)[0]?.y ?? 1
    const shown = lastDays(reference, onlyMeasured.value ? measured.length : days)
    const factor = base / (shown[0]?.y ?? 1)
    lines.push({
      id: 'index',
      label: t('charts.reference'),
      points: shown.map((point) => ({ x: point.x, y: Math.round(point.y * factor * 100) / 100 })),
      emphasis: 'dashed',
    })
  }
  return lines
})

// ─── Wenige Werte ───────────────────────────────────────────────────────────

const FEW = ['one', 'two', 'three', 'intraday'] as const
type Few = (typeof FEW)[number]
const FEW_DAYS: Record<Exclude<Few, 'intraday'>, number> = { one: 1, two: 2, three: 3 }

const fewOptions = computed(() => FEW.map((value) => ({ value, label: t(`charts.few_${value}`) })))

/** Ein Handelstag in Ortszeit, alle sieben Minuten ab 9:07 — keine Messung liegt auf der vollen Stunde. */
const intraday: ChartPoint[] = walk(73, 84, 5).map((point, index) => ({
  x: new Date(2025, 0, 2, 9, 7 + index * 7).getTime(),
  y: point.y,
}))

const few = ref<Few>('three')
const fewLines = computed<ChartLine[]>(() => [
  {
    id: 'wenige',
    label: t('charts.price'),
    points: few.value === 'intraday' ? intraday : lastDays(price, FEW_DAYS[few.value]),
  },
])

// ─── Formatierer — die App kennt Sprache und Währung ────────────────────────

const money = computed(
  () => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'EUR' }),
)
const moneyShort = computed(
  () => new Intl.NumberFormat(locale.value, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }),
)
const pct = computed(
  () => new Intl.NumberFormat(locale.value, { maximumFractionDigits: 1, signDisplay: 'exceptZero' }),
)

function formatValue(y: number): string {
  return money.value.format(y)
}

function formatAxisValue(y: number): string {
  return moneyShort.value.format(y)
}

function formatDate(x: number, context: DateContext): string {
  const options: Intl.DateTimeFormatOptions =
    context === 'tooltip'
      ? { dateStyle: 'medium' }
      : { day: 'numeric', month: 'short' }
  // Tageskurse stehen auf Mitternacht UTC; in Ortszeit gelesen wäre es westlich davon der Vortag.
  return new Intl.DateTimeFormat(locale.value, { ...options, timeZone: 'UTC' }).format(new Date(x))
}

function formatClock(x: number): string {
  return new Intl.DateTimeFormat(locale.value, { hour: '2-digit', minute: '2-digit' }).format(new Date(x))
}

function formatPercent(value: number): string {
  return `${pct.value.format(value)} %`
}
</script>

<template>
  <div class="chartdemo">
    <section class="chartdemo__item">
      <UxRangeSelector
        v-model="priceRange"
        :options="ranges"
        :group-label="t('charts.rangeLabel')"
      >
        <span class="chartdemo__switch">
          <NSwitch
            v-model:value="straight"
            aria-labelledby="chart-straight-label"
          />
          <span id="chart-straight-label">{{ t('charts.straight') }}</span>
        </span>
        <span class="chartdemo__switch">
          <NSwitch
            v-model:value="markLast"
            aria-labelledby="chart-mark-last-label"
          />
          <span id="chart-mark-last-label">{{ t('charts.markLast') }}</span>
        </span>
      </UxRangeSelector>
      <UxLineChart
        :lines="priceLines"
        :format-value="formatValue"
        :format-date="formatDate"
        :format-percent="formatPercent"
        percent-axis
        :change-label="t('charts.sinceStart')"
        :chart-label="t('charts.priceAria')"
      />
    </section>

    <section class="chartdemo__item">
      <UxRangeSelector
        v-model="valueRange"
        :options="ranges"
        :group-label="t('charts.rangeLabel')"
      >
        <!-- Keine Länge, sondern eine Auswahl der Quelle — deshalb abgesetzt. -->
        <NButton
          size="small"
          :type="onlyMeasured ? 'primary' : 'default'"
          :aria-pressed="onlyMeasured"
          @click="onlyMeasured = !onlyMeasured"
        >
          {{ t('charts.onlyMeasured') }}
        </NButton>
        <!-- Kein <label>: NSwitch ist ein div mit role="switch" (L-457). -->
        <span class="chartdemo__switch">
          <NSwitch
            v-model:value="showReference"
            aria-labelledby="chart-reference-label"
          />
          <span id="chart-reference-label">{{ t('charts.reference') }}</span>
        </span>
      </UxRangeSelector>
      <UxLineChart
        :lines="valueLines"
        :format-value="formatValue"
        :format-axis-value="formatAxisValue"
        :format-date="formatDate"
        legend
        :chart-label="t('charts.valueAria')"
      />
    </section>

    <section class="chartdemo__item">
      <UxRangeSelector
        v-model="few"
        :options="fewOptions"
        :group-label="t('charts.fewLabel')"
      />
      <UxLineChart
        :lines="fewLines"
        :format-value="formatValue"
        :format-date="few === 'intraday' ? formatClock : formatDate"
        :chart-label="t('charts.fewAria')"
      />
    </section>
  </div>
</template>

<style scoped lang="scss">
.chartdemo {
  display: grid;
  gap: var(--space-6);

  &__item {
    display: grid;
    gap: var(--space-3);
  }

  &__switch {
    @include schalter;
  }
}
</style>
