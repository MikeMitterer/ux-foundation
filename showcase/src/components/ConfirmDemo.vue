<script setup lang="ts">
/**
 * Bedienbare Vorführung der Rückfrage — zerstörend und nicht zerstörend.
 *
 * Die Zeile darunter sagt, wie die letzte Rückfrage ausging: So sieht man, dass
 * Escape und ein Klick daneben abbrechen und ein Enter direkt nach dem Öffnen
 * ebenfalls — der Fokus liegt auf „Abbrechen“.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton } from 'naive-ui'

import { UxConfirmDialog } from '@ux/index'

const { t } = useI18n()

type Variant = 'delete' | 'export'

const SIMULATED_MS = 1500
const open = ref(false)
const variant = ref<Variant>('delete')
const busy = ref(false)
const outcome = ref<'' | 'confirmed' | 'cancelled'>('')
let timer: ReturnType<typeof setTimeout> | null = null

const danger = computed(() => variant.value === 'delete')

function ask(next: Variant): void {
  variant.value = next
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
    </div>
    <p
      class="confirmdemo__outcome"
      role="status"
    >
      {{ outcome ? t(`confirm.outcome_${outcome}`) : '' }}
    </p>

    <UxConfirmDialog
      v-model:show="open"
      :title="danger ? t('confirm.deleteTitle') : t('confirm.exportTitle')"
      :text="danger ? t('confirm.deleteText') : t('confirm.exportText')"
      :confirm-label="danger ? t('confirm.deleteVerb') : t('confirm.exportVerb')"
      :cancel-label="t('confirm.cancel')"
      :danger="danger"
      :busy="busy"
      @confirm="onConfirm"
      @cancel="onCancel"
    />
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

  &__outcome {
    @include muted(var(--font-sm));
    min-height: 1.5em;
    margin: 0;
  }
}
</style>
