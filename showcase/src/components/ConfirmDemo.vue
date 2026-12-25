<script setup lang="ts">
/**
 * Bedienbare Vorführung der Rückfrage — zerstörend, nicht zerstörend und mit
 * einem Kästchen, das den Knopf erst freigibt.
 *
 * Die Zeile darunter sagt, wie die letzte Rückfrage ausging: So sieht man, dass
 * Escape und ein Klick daneben abbrechen und ein Enter direkt nach dem Öffnen
 * ebenfalls — der Fokus liegt auf „Abbrechen“.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NCheckbox } from 'naive-ui'

import { UxConfirmDialog } from '@ux/index'

const { t } = useI18n()

type Variant = 'delete' | 'export' | 'restore'

const SIMULATED_MS = 1500
const open = ref(false)
const variant = ref<Variant>('delete')
const busy = ref(false)
const accepted = ref(false)
const outcome = ref<'' | 'confirmed' | 'cancelled'>('')
let timer: ReturnType<typeof setTimeout> | null = null

const danger = computed(() => variant.value !== 'export')

function ask(next: Variant): void {
  variant.value = next
  accepted.value = false
  outcome.value = ''
  open.value = true
}

function onConfirm(): void {
  busy.value = true
  timer = setTimeout(() => {
    busy.value = false
    open.value = false
    outcome.value = 'confirmed'
    timer = null
  }, SIMULATED_MS)
}

function onCancel(): void {
  outcome.value = 'cancelled'
}

onUnmounted(() => {
  if (timer !== null) clearTimeout(timer)
})
</script>

<template>
  <div class="confirmdemo">
    <div class="confirmdemo__buttons">
      <NButton @click="ask('delete')">
        {{ t('confirm.openDelete') }}
      </NButton>
      <NButton @click="ask('export')">
        {{ t('confirm.openExport') }}
      </NButton>
      <NButton @click="ask('restore')">
        {{ t('confirm.openRestore') }}
      </NButton>
    </div>
    <p
      class="confirmdemo__outcome"
      role="status"
    >
      {{ outcome ? t(`confirm.outcome_${outcome}`) : '' }}
    </p>

    <UxConfirmDialog
      v-model:show="open"
      :title="t(`confirm.${variant}Title`)"
      :text="t(`confirm.${variant}Text`)"
      :confirm-label="t(`confirm.${variant}Verb`)"
      :cancel-label="t('confirm.cancel')"
      :danger="danger"
      :busy="busy"
      :confirm-disabled="variant === 'restore' && !accepted"
      @confirm="onConfirm"
      @cancel="onCancel"
    >
      <template
        v-if="variant === 'restore'"
        #default
      >
        <p class="confirmdemo__text">
          {{ t('confirm.restoreText') }}
        </p>
        <NCheckbox
          v-model:checked="accepted"
          :disabled="busy"
        >
          {{ t('confirm.restoreAccept') }}
        </NCheckbox>
      </template>
    </UxConfirmDialog>
  </div>
</template>

<style scoped lang="scss">
.confirmdemo {
  display: grid;
  gap: var(--space-3);

  &__buttons {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }

  &__text {
    margin: 0 0 var(--space-3);
  }

  &__outcome {
    @include muted(var(--font-sm));
    min-height: 1.5em;
    margin: 0;
  }
}
</style>
