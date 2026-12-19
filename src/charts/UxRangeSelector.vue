<script setup lang="ts" generic="K extends string">
/**
 * Die Wahl des Zeitraums — eine Knopfgruppe.
 *
 * Eine Gruppe und kein loser Haufen: Die Zeiträume schließen einander aus, und
 * genau das zeigt die zusammenhängende Form. Welche Zeiträume es gibt und wie
 * sie heißen, weiß die App.
 *
 * Eine Wahl, die kein Zeitraum ist (etwa „nur gemessene Werte“), gehört nicht
 * in die Gruppe — sie kommt über den Slot daneben und steht abgesetzt.
 */
import { NButton, NButtonGroup } from 'naive-ui'

export interface RangeOption<T extends string = string> {
  value: T
  /** Fertig übersetzte Beschriftung, etwa „3 M“. */
  label: string
}

defineProps<{
  options: readonly RangeOption<K>[]
  /** Name der Gruppe für Hilfstechnik, etwa „Zeitraum“. */
  groupLabel: string
}>()

const selected = defineModel<K>({ required: true })
</script>

<template>
  <div class="ux-range-selector">
    <NButtonGroup
      size="small"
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
.ux-range-selector {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}
</style>
