<script setup lang="ts" generic="K extends string">
/**
 * Eine Knopfgruppe mit genau einer aktiven Wahl — der gemeinsame Kern.
 *
 * Zeitraum im Diagramm und Sprache in den Einstellungen sind dieselbe Sache:
 * Werte, die einander ausschließen, als zusammenhängende Gruppe. Die Form
 * steht hier einmal; `UxRangeSelector` und `UxLanguagePicker` geben ihr nur
 * einen Namen und eine Größe.
 *
 * Bewusst **nicht** aus `index.ts` exportiert: Apps nehmen die benannten
 * Hüllen. So bleibt an der Aufrufstelle lesbar, wofür die Gruppe da ist.
 */
import { NButton, NButtonGroup } from 'naive-ui'

export interface ChoiceOption<T extends string = string> {
  value: T
  /** Fertig übersetzte Beschriftung. */
  label: string
}

withDefaults(
  defineProps<{
    options: readonly ChoiceOption<K>[]
    /** Name der Gruppe für Hilfstechnik. */
    groupLabel: string
    size?: 'small' | 'medium'
  }>(),
  { size: 'small' },
)

const selected = defineModel<K>({ required: true })
</script>

<template>
  <div class="choice-group">
    <!--
      Eine Gruppe und kein loser Haufen: Die Werte schließen einander aus, und
      genau das zeigt die zusammenhängende Form. `aria-pressed` sagt, welcher
      gilt — Farbe allein trägt die Aussage nicht.
    -->
    <NButtonGroup
      :size="size"
      role="group"
      :aria-label="groupLabel"
    >
      <NButton
        v-for="option in options"
        :key="option.value"
        :type="option.value === selected ? 'primary' : 'default'"
        :aria-pressed="option.value === selected"
        @click="selected = option.value"
      >
        {{ option.label }}
      </NButton>
    </NButtonGroup>
    <slot />
  </div>
</template>

<style scoped lang="scss">
.choice-group {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
</style>
