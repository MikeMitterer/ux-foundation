<script setup lang="ts">
/**
 * Der Aktualisieren-Knopf für die Kopfzeile (`UxTopbar`, Slot `#actions`).
 *
 * Rahmenlos wie die Menüpunkte: Ein umrandeter Kasten rechts riefe lauter als
 * die Punkte links, obwohl er nicht wichtiger ist. Während eines Abrufs ist er
 * gesperrt und dreht **keinen** Spinner — den Fortschritt zeigt die Leiste am
 * oberen Rand (`UxTopProgress`, samt Mindestdauer). Ein zweiter Klick löst
 * nichts aus.
 *
 * Wird es eng, fällt die Beschriftung weg, das Symbol bleibt; mit `icon-only`
 * steht das Symbol in jeder Breite allein. Tooltip und Name für Hilfstechnik
 * bleiben immer am Knopf selbst.
 *
 * Was der Klick auslöst, weiß die App — etwa frische Kurse erzwingen oder
 * vorher die Gegenstelle prüfen. Das Paket meldet nur `refresh`.
 */
import { NButton, NConfigProvider } from 'naive-ui'

import UxIcon from '../icons/UxIcon.vue'
import { useDocumentTheme } from '../composables/useDocumentTheme'
import { useNaiveThemeOverrides } from '../composables/useNaiveThemeOverrides'
import { buildBarNaiveOverrides } from '../theme/naive'

const props = withDefaults(
  defineProps<{
    /** Beschriftung, fertig übersetzt — zugleich der Name für Hilfstechnik. */
    label: string
    /** Läuft gerade ein Abruf? Dann gesperrt, ohne Spinner. */
    busy?: boolean
    /** Unterhalb dieser Stufe bleibt nur das Symbol. */
    compactBelow?: 'md' | 'lg'
    /** In jeder Breite nur das Symbol; `compactBelow` hat dann keine Wirkung. */
    iconOnly?: boolean
  }>(),
  { busy: false, compactBelow: 'md', iconOnly: false },
)

const emit = defineEmits<{
  (event: 'refresh'): void
}>()

/*
 * Die Leistenfarben: Ohne sie nähme der Knopf die Farben des Inhalts, und in
 * Themes mit dunkler Leiste auf hellem Inhalt (etwa sepia) stünde er kaum
 * lesbar auf der Kopfzeile. Neu gebaut bei jedem Theme-Wechsel.
 */
const documentTheme = useDocumentTheme()
const barOverrides = useNaiveThemeOverrides(buildBarNaiveOverrides, () => documentTheme.value ?? '')

function onClick(): void {
  // Der gesperrte Knopf feuert ohnehin nicht; die Prüfung hält auch bei
  // einem Klick, der zwischen Sperren und Neuzeichnen durchrutscht.
  if (props.busy) return
  emit('refresh')
}
</script>

<template>
  <NConfigProvider
    :theme-overrides="barOverrides"
    inline-theme-disabled
  >
    <NButton
      quaternary
      size="small"
      :disabled="busy"
      :aria-label="label"
      :aria-busy="busy"
      :title="label"
      @click="onClick"
    >
      <template #icon>
        <UxIcon name="refresh" />
      </template>
      <!-- Weggelassen statt versteckt: Sonst hält Naive UI den Abstand zum Text frei, und das Symbol säße nicht mittig. -->
      <span
        v-if="!iconOnly"
        class="ux-refresh__label"
        :class="`ux-refresh__label--${compactBelow}`"
      >{{ label }}</span>
    </NButton>
  </NConfigProvider>
</template>

<style scoped lang="scss">
/* Wird es eng, verschwindet die Beschriftung — das Symbol bleibt. */
.ux-refresh__label {
  &--md {
    @include below(md) {
      display: none;
    }
  }

  &--lg {
    @include below(lg) {
      display: none;
    }
  }
}
</style>
