/**
 * Bereich und Marken der Zeitachse.
 *
 * chart.js rundet eine lineare Achse auf „schöne“ Zehnerschritte. Bei
 * Zeitstempeln in Millisekunden sind das 13,9 oder 27,8 Stunden: Dasselbe
 * Datum steht dann zweimal da, und Uhrzeiten sind krumm. Die Zeitskala von
 * chart.js könnte es besser, braucht aber eine Datumsbibliothek. Hier genügt
 * `Date`.
 */

const MINUTE = 60_000
const DAY = 86_400_000

/** So viele Marken stehen höchstens an der Achse. */
export const MAX_TIME_TICKS = 6

/** Abstände innerhalb eines Tages in Minuten; jeder geht glatt im Tag auf. */
const CLOCK_STEPS = [1, 2, 5, 10, 15, 30, 60, 120, 180, 360, 720]

export interface TimeAxis {
  min: number
  max: number
  ticks: number[]
}

/** Beginn des Tages, der `offset` Tage nach dem Tag von `time` liegt. */
type StartOfDay = (time: number, offset: number) => number

const startOfUtcDay: StartOfDay = (time, offset) => (Math.floor(time / DAY) + offset) * DAY

/** Über den Kalender statt über 24 Stunden — bei der Zeitumstellung ist ein Tag kürzer oder länger. */
const startOfLocalDay: StartOfDay = (time, offset) => {
  const date = new Date(time)
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset).getTime()
}

/** Tagesanfänge im Bereich, gleichmäßig auf die Höchstzahl ausgedünnt. */
function dayTicks(min: number, max: number, startOfDay: StartOfDay): number[] {
  const days: number[] = []
  for (let offset = 0, day = startOfDay(min, 0); day <= max; day = startOfDay(min, ++offset)) {
    if (day >= min) days.push(day)
  }
  const step = Math.ceil(days.length / MAX_TIME_TICKS)
  return days.filter((_, index) => index % step === 0)
}

/** Runde Uhrzeiten der Ortszeit im Bereich, gezählt ab Mitternacht. */
function clockTicks(min: number, max: number, stepMinutes: number): number[] {
  const start = new Date(min)
  // Ein Set, weil die bei der Zeitumstellung ausgelassene Stunde auf die nächste fällt.
  const ticks = new Set<number>()
  for (let minutes = 0; ; minutes += stepMinutes) {
    const time = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 0, minutes).getTime()
    if (time > max) return [...ticks]
    if (time >= min) ticks.add(time)
  }
}

/**
 * Legt die Zeitachse über die Zeitpunkte aller Linien.
 *
 * - **Kalender:** Liegen alle Zeitpunkte auf Mitternacht UTC, sind es reine
 *   Kalendertage, und die Marken folgen UTC. Sonst gilt die Ortszeit.
 * - **Tageswerte** — die Zeitpunkte reichen über mehrere Tage, und keine Linie
 *   hat zwei Punkte am selben Tag — bekommen Marken nur auf Tagesgrenzen.
 * - **Dichtere Werte** bekommen runde Uhrzeiten, bei langer Spanne Tage.
 * - **Ein einzelner Zeitpunkt** steht in der Mitte und trägt selbst die Marke.
 *
 * @param series Die Zeitpunkte je Linie, in Millisekunden.
 * @returns Bereich und Marken; `null` ohne Zeitpunkte.
 */
export function timeAxis(series: readonly (readonly number[])[]): TimeAxis | null {
  const times = series.flat()
  if (times.length === 0) return null

  const min = Math.min(...times)
  const max = Math.max(...times)
  if (min === max) return { min: min - DAY / 2, max: max + DAY / 2, ticks: [min] }

  const startOfDay = times.every((time) => time % DAY === 0) ? startOfUtcDay : startOfLocalDay
  const withinOneDay = startOfDay(min, 0) === startOfDay(max, 0)
  const daily = !withinOneDay && series.every(
    (line) => new Set(line.map((time) => startOfDay(time, 0))).size === line.length,
  )
  const clockStep = daily
    ? undefined
    : CLOCK_STEPS.find((step) => (max - min) / (step * MINUTE) <= MAX_TIME_TICKS - 1)

  const ticks = clockStep === undefined
    ? dayTicks(min, max, startOfDay)
    : clockTicks(min, max, clockStep)
  // Unter einer Minute Spanne kann jede runde Uhrzeit fehlen — dann trägt der Anfang die Marke.
  return { min, max, ticks: ticks.length > 0 ? ticks : [min] }
}
