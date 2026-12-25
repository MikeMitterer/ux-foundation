<script setup lang="ts">
/**
 * `NSelect` mit einem Namen für Hilfstechnik.
 *
 * Alles außer dem Namen geht unverändert an Naives Auswahlliste durch. Der
 * Name steht am Element mit dem Fokus — warum das nicht von selbst so ist,
 * steht in `useSelectName`.
 */
import { computed, ref, useAttrs } from 'vue'
import { NSelect, type SelectOption } from 'naive-ui'

import { useSelectName } from '@ux/composables/useSelectName'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  /** Fertig übersetzter Name — sichtbar steht er nirgends. */
  label: string
  options: SelectOption[]
}>()

const value = defineModel<string | null>('value', { required: true })

const box = ref<HTMLElement | null>(null)
const open = useSelectName(box, () => props.label, () => value.value)

/*
 * Klassen gehören an die Hülle: Regeln der einbindenden Ansicht (`scoped`)
 * erreichen nur das Wurzelelement. Die Auswahlliste füllt die Hülle aus.
 */
const attrs = useAttrs()
const selectAttrs = computed(() => ({ ...attrs, class: undefined }))
</script>

<template>
  <div
    ref="box"
    :class="$attrs.class"
  >
    <NSelect
      v-bind="selectAttrs"
      v-model:value="value"
      :options="options"
      @update:show="open = $event"
    >
      <template
        v-if="$slots.arrow"
        #arrow
      >
        <slot name="arrow" />
      </template>
    </NSelect>
  </div>
</template>
