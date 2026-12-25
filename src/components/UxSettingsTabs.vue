<script setup lang="ts" generic="K extends string">
/**
 * Der Rahmen einer Einstellungsseite: Reiter am Desktop, Auswahlliste auf dem
 * Handy.
 *
 * Unterhalb von `md` passen die Reiter nicht mehr in eine Zeile; dort ersetzt
 * eine Auswahlliste die Reiterleiste. Beide bedienen denselben Wert, die
 * Inhalte stehen nur einmal da — je Reiter ein benannter Slot.
 *
 * Der Reiter kommt als `v-model:tab` herein und geht so wieder hinaus: Ob er
 * in der Adresse steht und wie diese aussieht, weiß die App, nicht das Paket.
 * Beschriftungen kommen fertig übersetzt herein.
 *
 * Ob der letzte Reiter („Über") abgesetzt steht, ist eine Gestaltungsregel und
 * steht im Skill `ux-conventions`; hier liegt nur die Mechanik dafür.
 */
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { NSelect, NTabPane, NTabs } from 'naive-ui'

export interface SettingsTabItem<T extends string = string> {
  /** Kennung des Reiters — zugleich Name des Slots mit seinem Inhalt. */
  key: T
  /** Fertig übersetzte Beschriftung. */
  label: string
}

const props = withDefaults(
  defineProps<{
    /** Die Reiter in der Reihenfolge der Anzeige. */
    tabs: readonly SettingsTabItem<K>[]
    /** Name der Auswahlliste für Hilfstechnik — sie hat keine sichtbare Beschriftung. */
    selectLabel: string
    /** Den letzten Reiter rechts absetzen, etwa „Über". */
    separateLast?: boolean
  }>(),
  { separateLast: false },
)

const tab = defineModel<K>('tab', { required: true })

const options = computed(() => props.tabs.map((item) => ({ value: item.key, label: item.label })))

/*
 * Naive UI misst den Balken unter dem aktiven Reiter beim Einhängen und beim
 * Wechsel — nicht, wenn sich die Beschriftungen ändern. Nach einem
 * Sprachwechsel stünde er sonst dauerhaft neben dem Reiter.
 *
 * Nachmessen statt neu aufbauen: Ein Neuaufbau über `key` hängte auch die
 * Inhalte der Reiter neu ein, und ein halb ausgefülltes Formular wäre leer.
 * `nextTick`, weil erst nach dem Neuzeichnen die neuen Breiten im Dokument
 * stehen.
 */
const tabsRef = ref<InstanceType<typeof NTabs> | null>(null)
const labels = computed(() => props.tabs.map((item) => item.label).join('\u0000'))

watch(labels, async () => {
  await nextTick()
  tabsRef.value?.syncBarPosition()
})

/*
 * Auf dem Telefon mindestens 44 px hoch — die Tippfläche, unter der man
 * daneben trifft. Über Naives eigenen Weg, nicht über CSS an der Komponente.
 */
const selectOverrides = { peers: { InternalSelection: { heightLarge: '44px' } } }

/*
 * Der Name der Auswahlliste gehört an das Element, das den Fokus bekommt.
 *
 * Ein `aria-label` an `NSelect` landet auf dessen Wurzel — einem `div` ohne
 * Rolle und ohne `tabindex`. Fokussiert wird ein inneres Element, das weder
 * Namen noch Rolle hat; ein Screenreader läse beim Fokus nur den gewählten
 * Wert. Naive bietet für dieses Element keine Prop, deshalb setzt die
 * Komponente Rolle, Namen und Aufklappzustand nach dem Einhängen selbst.
 * Gesucht wird über `tabindex`, nicht über Naives Klassennamen; ändert Naive
 * den Aufbau, schlägt der Test dazu an.
 */
const selectBox = ref<HTMLElement | null>(null)
const selectOpen = ref(false)

function nameFocusTarget(): void {
  const target = selectBox.value?.querySelector<HTMLElement>('[tabindex="0"]')
  if (!target) return
  target.setAttribute('role', 'combobox')
  target.setAttribute('aria-label', props.selectLabel)
  target.setAttribute('aria-expanded', String(selectOpen.value))
  // Naives Pfeil heißt fest „loading“, auch wenn nichts lädt. Er ist Zierrat.
  selectBox.value?.querySelector('[role="img"]')?.setAttribute('aria-hidden', 'true')
}

onMounted(nameFocusTarget)
watch([() => props.selectLabel, selectOpen, tab], async () => {
  await nextTick()
  nameFocusTarget()
})
</script>

<template>
  <div
    class="ux-settings-tabs"
    :class="{ 'ux-settings-tabs--separate-last': separateLast }"
  >
    <div
      ref="selectBox"
      class="ux-settings-tabs__select"
    >
      <NSelect
        v-model:value="tab"
        size="large"
        :options="options"
        :theme-overrides="selectOverrides"
        @update:show="selectOpen = $event"
      />
    </div>
    <NTabs
      ref="tabsRef"
      v-model:value="tab"
      type="line"
    >
      <NTabPane
        v-for="item in tabs"
        :key="item.key"
        :name="item.key"
        :tab="item.label"
      >
        <slot :name="item.key" />
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped lang="scss">
.ux-settings-tabs {
  &__select {
    display: none;
  }

  @include below(md) {
    &__select {
      display: block;
      margin-bottom: var(--space-4);
    }

    :deep(.n-tabs-nav) {
      display: none;
    }
  }

  /*
   * `1 of .n-tabs-tab-wrapper`: Naive hängt hinter den letzten Reiter noch ein
   * `.n-tabs-scroll-padding` an. Ein schlichtes `:last-child` träfe das, ein
   * abgezähltes `nth-last-child(2)` bräche, sobald Naive dort etwas ändert.
   */
  &--separate-last {
    :deep(.n-tabs-wrapper) {
      width: 100%;
    }

    :deep(.n-tabs-tab-wrapper:nth-last-child(1 of .n-tabs-tab-wrapper)) {
      margin-left: auto;
    }
  }
}
</style>
