<script setup lang="ts">
/**
 * Zeigt eine Gruppe von Farb-Token als Kacheln — Name, Fläche, gemessener Wert.
 *
 * Die Werte werden zur Laufzeit aus den gesetzten CSS-Variablen gelesen und
 * nicht mitgegeben: Sonst müsste diese Datei bei jedem Theme-Wechsel und bei
 * jeder Wertänderung nachgezogen werden, und genau das soll das Paket
 * verhindern.
 */
import { computed } from 'vue'

const props = defineProps<{
  label: string
  tokens: string[]
  /** Fläche, gegen die der Kontrast gemessen wird. Ohne sie kein Messwert. */
  contrastAgainst?: string
  /** Token als Textfarbe zeigen statt als Fläche — auf `contrastAgainst`. */
  asText?: boolean
  /**
   * Probeglyphen für die Textfarben-Kachel, bereits übersetzt — „Ag" zeigt
   * Ober- und Unterlänge.
   *
   * Kommt als Prop herein und steht nicht im Template: Diese Komponente kennt
   * den Katalog nicht, und sie soll ihn nicht kennen — dieselbe Regel, nach der
   * das Fundament gebaut ist. Ohne `asText` ohne Bedeutung.
   */
  glyphSample?: string
  /** Nonce, die ein Neuberechnen nach dem Theme-Wechsel auslöst. */
  revision: string
}>()

/** Relative Leuchtdichte nach WCAG. */
function luminance(rgb: [number, number, number]): number {
  const channel = (value: number): number => {
    const c = value / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }
  return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2])
}

/** Liest ein Token als RGB-Tripel; `null` wenn es nicht gesetzt ist. */
function readToken(name: string): [number, number, number] | null {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim()
  const [r, g, b] = raw.split(/[\s,]+/).filter(Boolean).map(Number)
  return r !== undefined && g !== undefined && b !== undefined && ![r, g, b].some(Number.isNaN)
    ? [r, g, b]
    : null
}

interface Swatch {
  name: string
  rgb: [number, number, number] | null
  hex: string
  contrast: string | null
}

const swatches = computed<Swatch[]>(() => {
  void props.revision

  const background = props.contrastAgainst ? readToken(props.contrastAgainst) : null

  return props.tokens.map((name) => {
    const rgb = readToken(name)
    const hex = rgb ? `#${rgb.map((v) => v.toString(16).padStart(2, '0')).join('')}` : '—'

    let contrast: string | null = null
    if (rgb && background) {
      const front = luminance(rgb)
      const back = luminance(background)
      const high = Math.max(front, back)
      const low = Math.min(front, back)
      contrast =`${((high + 0.05) / (low + 0.05)).toFixed(2)}:1`
    }

    return { name, rgb, hex, contrast }
  })
})
</script>

<template>
  <div class="swatches">
    <h3 class="swatches__label">
      {{ label }}
    </h3>
    <ul class="swatches__grid">
      <li
        v-for="swatch in swatches"
        :key="swatch.name"
        class="swatch"
      >
        <span
          class="swatch__chip"
          :class="{ 'swatch__chip--text': asText }"
          :style="
            asText
              ? { color: `rgb(var(${swatch.name}))`, background: `rgb(var(${contrastAgainst ?? '--surface-card'}))` }
              : { background: `rgb(var(${swatch.name}))` }
          "
        >{{ asText ? (glyphSample ?? '') : '' }}</span>
        <code class="swatch__name">{{ swatch.name }}</code>
        <span class="swatch__value">{{ swatch.hex }}</span>
        <span
          v-if="swatch.contrast"
          class="swatch__contrast"
        >{{ swatch.contrast }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped lang="scss">
.swatches {

  &__grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: var(--space-3);
    list-style: none;
  }
}

.swatch {
  display: grid;
  grid-template-columns: 2.5rem 1fr auto;
  grid-template-areas: 'chip name value' 'chip contrast contrast';
  align-items: center;
  gap: 0 var(--space-3);
  padding: var(--space-2);
  border: 1px solid rgb(var(--border-subtle));
  border-radius: var(--radius-sm);
  background: rgb(var(--surface-card));

  &__chip {
    grid-area: chip;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: var(--radius-sm);
    border: 1px solid rgb(var(--border-default));

    &--text {
      display: grid;
      place-items: center;
      font-family: var(--font-display);
      font-size: var(--font-base);
      font-weight: 600;
    }
  }

  &__name {
    grid-area: name;
    font-size: var(--font-xs);
    word-break: break-all;
  }

  &__value {
    grid-area: value;
    font-size: var(--font-xs);
    color: rgb(var(--text-muted));
    font-variant-numeric: tabular-nums;
  }

  &__contrast {
    grid-area: contrast;
    font-size: var(--font-xs);
    color: rgb(var(--text-secondary));
    font-variant-numeric: tabular-nums;
  }
}
</style>
