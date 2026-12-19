/**
 * Diagramme — ein eigener Einstieg, weil sie chart.js brauchen.
 *
 * chart.js ist eine **optionale** Peer-Dependency: Eine App ohne Diagramme
 * installiert es nicht, und der Haupteinstieg (`@mmit/ux-foundation`) lädt es
 * nie. Wer Diagramme will, installiert chart.js und importiert von hier:
 *
 * ```ts
 * import { UxLineChart, UxRangeSelector } from '@mmit/ux-foundation/charts'
 * ```
 */
export { default as UxLineChart } from './UxLineChart.vue'
export { default as UxRangeSelector } from './UxRangeSelector.vue'
export type { RangeOption } from './UxRangeSelector.vue'
export {
  buildLineChartConfig,
  changePercent,
  percentAxisBounds,
  readChartPalette,
  type AxisBounds,
  type ChartLine,
  type ChartPalette,
  type ChartPoint,
  type DateContext,
  type LineChartFormatters,
  type LineChartInput,
  type LineEmphasis,
} from './lineChartConfig'
