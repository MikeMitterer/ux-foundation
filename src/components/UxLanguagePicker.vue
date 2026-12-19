<script setup lang="ts" generic="K extends string">
/**
 * Die Sprachwahl in den Einstellungen — eine Knopfgruppe.
 *
 * Wie `UxThemePicker`: Die App gibt die Sprachen samt Namen und die aktive
 * hinein und bekommt die Wahl gemeldet. Umschalten und Speichern bleiben bei
 * ihr (`persistLocale`); das Paket kennt weder Katalog noch Speicher.
 *
 * Die nicht aktiven Knöpfe stehen in der Grundform, wie in zwei von drei Apps.
 * Die Form selbst liegt in `ChoiceGroup`, gemeinsam mit `UxRangeSelector`.
 */
import ChoiceGroup, { type ChoiceOption } from './ChoiceGroup.vue'

/** Eine Sprache: Kennung wie `de` und fertig übersetzter Name. */
export type LanguageOption<T extends string = string> = ChoiceOption<T>

defineProps<{
  languages: readonly LanguageOption<K>[]
  /** Name der Gruppe für Hilfstechnik, etwa „Sprache der Oberfläche“. */
  groupLabel: string
}>()

const current = defineModel<K>({ required: true })
</script>

<template>
  <ChoiceGroup
    v-model="current"
    :options="languages"
    :group-label="groupLabel"
    size="medium"
  />
</template>
