<script setup lang="ts">
/**
 * Die Statuszeile: nur mit dem Pflichtwert, mit wählbarem Zustand der
 * Gegenstelle und so voll, dass sie am Telefon umbricht. Jeder Zustand hat eine eigene Form: Kreis, Ring,
 * Kreuz, Strich — am Telefon ist sie alles, was davon zu sehen ist.
 */
import { computed, ref } from 'vue'
import { NSwitch } from 'naive-ui'
import { useI18n } from 'vue-i18n'

import { UxStatusBar, type BackendState } from '@ux/index'
import { UxRangeSelector } from '@ux/charts/index'

const { t } = useI18n()

const STATES: readonly BackendState[] = ['online', 'checking', 'offline', 'unknown']
const singleLine = ref(true)
const state = ref<BackendState>('offline')
const options = computed(() =>
  STATES.map((value) => ({ value, label: t(`backend.state_${value}`) })),
)
</script>

<template>
  <!--
    Keine Attrappe der Leiste unten, sondern ihr Gegenstück: dieselbe Komponente
    nur mit dem Pflichtwert. Erst der Vergleich zeigt, dass fehlende Angaben samt
    Trennpunkt wegfallen.
  -->
  <UxStatusBar :app-name="t('app.title')" />

  <UxRangeSelector
    v-model="state"
    class="statusdemo__states"
    :options="options"
    :group-label="t('backend.stateLabel')"
  />
  <UxStatusBar
    data-test="statusdemo"
    :app-name="t('app.title')"
    backend-host="api.example.org"
    :backend-state="state"
    :backend-state-label="t(`backend.state_${state}`)"
  />

  <div class="statusdemo__switch">
    <NSwitch
      v-model:value="singleLine"
      aria-labelledby="statusdemo-single-line"
    />
    <span id="statusdemo-single-line">{{ t('own.statusbarSingleLine') }}</span>
  </div>
  <UxStatusBar
    data-test="statusdemo-single-line"
    :app-name="t('app.title')"
    :single-line="singleLine"
    :context="t('own.statusbarLongContext')"
    :data-age="t('status.quotes')"
    :failures="t('own.statusbarFailures')"
    :backend-state="state"
    :backend-state-label="t(`backend.state_${state}`)"
  >
    <template #left>
      <span>{{ t('own.statusbarSlot') }}</span>
    </template>
  </UxStatusBar>
</template>

<style scoped lang="scss">
.statusdemo__states {
  margin-block: var(--space-4) var(--space-2);
}

.statusdemo__switch {
  @include schalter;
  margin-block: var(--space-4) var(--space-2);
}
</style>
