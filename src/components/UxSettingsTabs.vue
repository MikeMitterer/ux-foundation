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
import { computed, nextTick, onMounted, ref, useId, watch } from 'vue'
import { NSelect, NTabPane, NTabs } from 'naive-ui'

import { useSelectName } from '../composables/useSelectName'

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
    /** Name von Auswahlliste und Reiterleiste für Hilfstechnik — sichtbar steht er nirgends. */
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
 * Naives Reiter sind `div` ohne Rolle, ohne Tab-Halt und ohne Tasten. Rolle,
 * Zustand und Bedienung kommen über `tab-props` an jeden Reiter.
 *
 * Die ganze Leiste ist **ein** Tab-Halt, dazwischen wechseln die Pfeiltasten —
 * so kennt man es von Reitern, und bis zum Inhalt sind es nicht so viele Tasten
 * wie Reiter.
 */
const baseId = useId()
const tabId = (index: number): string => `${baseId}-tab-${index}`
const panelId = (index: number): string => `${baseId}-panel-${index}`
const activeIndex = computed(() => props.tabs.findIndex((item) => item.key === tab.value))

function tabProps(index: number): Record<string, unknown> {
  const active = index === activeIndex.value
  return {
    id: tabId(index),
    role: 'tab',
    tabindex: active ? 0 : -1,
    'aria-selected': active,
    // Nur der aktive Inhalt steht im Dokument.
    'aria-controls': active ? panelId(index) : undefined,
    onKeydown: (event: KeyboardEvent) => onTabKeydown(event, index),
    onFocus: rollIn,
  }
}

/*
 * Rollt die Leiste, kommt der Reiter samt Tastaturring herein. Ein halb
 * sichtbarer bliebe sonst stehen: Der Browser hält ihn für sichtbar, und sein
 * Fokus bricht Naives eigenes Hereinrollen ab. Nur bei der Tastatur, denn unter
 * dem Mauszeiger darf sich der Reiter nicht wegbewegen.
 *
 * Ohne `scrollIntoView`: Das rollte auch die Seite, etwa zurück zu den Reitern,
 * sobald das Fenster den Fokus wiederbekommt.
 */
function rollIn(event: FocusEvent): void {
  const element = event.currentTarget as HTMLElement
  const strip = element.closest('.v-x-scroll')
  if (!strip || !element.matches(':focus-visible')) return
  // Der Innenabstand der Leiste ist der Platz für den Ring.
  const room = parseFloat(getComputedStyle(strip).paddingLeft) || 0
  const visible = strip.getBoundingClientRect()
  const { left, right } = element.getBoundingClientRect()
  const before = left - room - visible.left
  const after = right + room - visible.right
  // Auf ganze Pixel nach außen: Der Browser rollt nicht auf Bruchteile.
  if (before < 0) strip.scrollLeft += Math.floor(before)
  else if (after > 0) strip.scrollLeft += Math.ceil(after)
}

/** Ziel einer Taste in der Leiste; `undefined`, wenn sie nicht gemeint ist. */
function targetIndex(event: KeyboardEvent, index: number): number | undefined {
  // Mit Zusatztaste gehört die Taste dem Browser, etwa Alt und Pfeil für „Zurück“.
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return undefined
  const count = props.tabs.length
  const targets: Record<string, number> = {
    ArrowRight: (index + 1) % count,
    ArrowLeft: (index - 1 + count) % count,
    Home: 0,
    End: count - 1,
  }
  return targets[event.key]
}

function onTabKeydown(event: KeyboardEvent, index: number): void {
  const target = targetIndex(event, index)
  const item = target === undefined ? undefined : props.tabs[target]
  if (!item) return
  event.preventDefault()
  tab.value = item.key
}

/*
 * Der Fokus folgt dem, was gilt, und erst dann, wenn es gilt: Die App darf den
 * Wechsel ablehnen oder später übernehmen, etwa über den Router. Steht der Fokus
 * inzwischen außerhalb der Leiste, bleibt er dort.
 */
watch(activeIndex, (index) => {
  const focusedId = document.activeElement?.id
  if (props.tabs.some((_, other) => tabId(other) === focusedId)) {
    document.getElementById(tabId(index))?.focus()
  }
}, { flush: 'post' })

/*
 * Für die Leiste selbst hat Naive keinen solchen Weg. Gesucht wird vom eigenen
 * Reiter aus und nicht über die ganze Komponente, denn im Inhalt kann eine
 * App eigene Reiter haben.
 */
function nameTabList(): void {
  const list = document.getElementById(tabId(0))?.closest('.n-tabs-wrapper')
  list?.setAttribute('role', 'tablist')
  list?.setAttribute('aria-label', props.selectLabel)
}

onMounted(nameTabList)
// Auch bei neuen Reitern: Kommen sie erst nach dem Einhängen, gab es dort noch
// keine Leiste zu benennen. `post`, weil sie erst nach dem Neuzeichnen steht.
watch([() => props.selectLabel, labels], nameTabList, { flush: 'post' })

/*
 * Auf dem Telefon mindestens 44 px hoch — die Tippfläche, unter der man
 * daneben trifft. Über Naives eigenen Weg, nicht über CSS an der Komponente.
 */
const selectOverrides = { peers: { InternalSelection: { heightLarge: '44px' } } }

const selectBox = ref<HTMLElement | null>(null)
const selectOpen = useSelectName(selectBox, () => props.selectLabel, () => tab.value)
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
        v-for="(item, index) in tabs"
        :id="panelId(index)"
        :key="item.key"
        :name="item.key"
        :tab="item.label"
        :tab-props="tabProps(index)"
        role="tabpanel"
        :aria-labelledby="tabId(index)"
      >
        <slot :name="item.key" />
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped lang="scss">
// Platz seitlich eines Reiters für den Tastaturring.
$ring-room: 6px;

.ux-settings-tabs {
  &__select {
    display: none;
  }

  @include below(md) {
    &__select {
      display: block;
      margin-bottom: var(--space-4);
    }

    // Nur die eigene Leiste: Im Inhalt kann eine App eigene Reiter haben.
    > :deep(.n-tabs > .n-tabs-nav) {
      display: none;
    }
  }

  /*
   * Der Ring steht seitlich etwas außerhalb des Reiters, weil dieser dort keinen
   * Innenabstand hat und der Ring sonst auf der Beschriftung läge. Oben und
   * unten bleibt er innen, frei vom Strich unter dem aktiven Reiter. Ein eigenes
   * Element, weil `outline-offset` nur für alle Seiten zugleich gilt.
   */
  > :deep(.n-tabs > .n-tabs-nav .n-tabs-tab:focus-visible) {
    position: relative;
    outline: none;

    &::after {
      content: '';
      position: absolute;
      inset: 4px (-$ring-room);
      border-radius: var(--radius-xs);
      pointer-events: none;
      @include focus-ring(-2px);
    }
  }

  /*
   * Naives Leiste schneidet ab, was über sie hinausragt. Sie wird deshalb um den
   * Platz für den Ring breiter; Reiter und Linie bleiben, wo sie sind.
   * Ein Behälter der App, der selbst an der Kante abschneidet, braucht denselben
   * Platz.
   */
  > :deep(.n-tabs > .n-tabs-nav > .n-tabs-nav-scroll-wrapper) {
    margin-inline: -$ring-room;

    > .v-x-scroll { padding-inline: $ring-room; }
  }

  /*
   * `1 of .n-tabs-tab-wrapper`: Naive hängt hinter den letzten Reiter noch ein
   * `.n-tabs-scroll-padding` an. Ein schlichtes `:last-child` träfe das, ein
   * abgezähltes `nth-last-child(2)` bräche, sobald Naive dort etwas ändert.
   */
  &--separate-last {
    > :deep(.n-tabs > .n-tabs-nav .n-tabs-wrapper) {
      width: 100%;
    }

    > :deep(.n-tabs > .n-tabs-nav .n-tabs-tab-wrapper:nth-last-child(1 of .n-tabs-tab-wrapper)) {
      margin-left: auto;
    }
  }
}
</style>
