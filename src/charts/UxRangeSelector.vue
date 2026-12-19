<script setup lang="ts" generic="K extends string">
/**
 * Die Wahl des Zeitraums — eine Knopfgruppe.
 *
 * Welche Zeiträume es gibt und wie sie heißen, weiß die App. Eine Wahl, die
 * kein Zeitraum ist (etwa „nur gemessene Werte“), gehört nicht in die Gruppe —
 * sie kommt über den Slot daneben und steht abgesetzt.
 *
 * Die Form selbst liegt in `ChoiceGroup`, gemeinsam mit `UxLanguagePicker`.
 */
import ChoiceGroup, { type ChoiceOption } from '../components/ChoiceGroup.vue'

/** Ein Zeitraum: Kennung und fertig übersetzte Beschriftung, etwa „3 M“. */
export type RangeOption<T extends string = string> = ChoiceOption<T>

defineProps<{
  options: readonly RangeOption<K>[]
  /** Name der Gruppe für Hilfstechnik, etwa „Zeitraum“. */
  groupLabel: string
}>()

const selected = defineModel<K>({ required: true })
</script>

<template>
  <ChoiceGroup
    v-model="selected"
    :options="options"
    :group-label="groupLabel"
    size="small"
  >
    <slot />
  </ChoiceGroup>
</template>
