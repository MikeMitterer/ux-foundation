<script setup lang="ts">
/**
 * Bedienbare Vorführung von `useBackendHealth`.
 *
 * Den Ausfall schaltet man hier ein; die Statuszeile unten zeigt den Zustand,
 * und genau ein stehender Toast mit „Erneut prüfen“ erscheint. Kommt das
 * Backend zurück, geht der Toast von selbst, und der Zähler zeigt, dass die
 * Erholung einmal gemeldet wurde — dort würde eine App ihre Daten neu laden.
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NSwitch } from 'naive-ui'

import { useNotifier } from '@ux/index'
import { useDemoBackend } from '@/composables/useDemoBackend'

const { t } = useI18n()
const { health, reachable, reloads } = useDemoBackend()

/*
 * Anzeigedauer 0: Der Toast bleibt stehen, bis die Ursache weg ist. Ein Ausfall
 * ist ein Zustand, kein Ereignis; ein Toast, der nach Sekunden geht, wäre zu leise.
 */
const { notify } = useNotifier(ref(0), (n) => t('backend.closesIn', { n }))
notify(
  computed(() => health.state.value === 'offline'),
  {
    title: () => t('backend.downTitle'),
    content: () => t('backend.downText'),
    type: 'error',
    action: { label: () => t('backend.retry'), onClick: () => void health.checkNow() },
  },
)

const stateLabel = computed(() => t(`backend.state_${health.state.value}`))
</script>

<template>
  <div class="backenddemo">
    <div class="backenddemo__controls">
      <!-- Kein <label>: NSwitch ist ein div mit role="switch" (L-457). -->
      <span class="backenddemo__switch">
        <NSwitch
          v-model:value="reachable"
          aria-labelledby="backend-reachable-label"
        />
        <span id="backend-reachable-label">{{ t('backend.reachable') }}</span>
      </span>
      <NButton @click="health.checkNow()">
        {{ t('backend.checkNow') }}
      </NButton>
    </div>
    <dl class="backenddemo__facts">
      <dt>{{ t('backend.stateLabel') }}</dt>
      <dd data-test="backend-state">
        {{ stateLabel }}
      </dd>
      <dt>{{ t('backend.versionLabel') }}</dt>
      <dd>{{ health.version.value || '—' }}</dd>
      <dt>{{ t('backend.reloadsLabel') }}</dt>
      <dd data-test="backend-reloads">
        {{ reloads }}
      </dd>
    </dl>
  </div>
</template>

<style scoped lang="scss">
.backenddemo {
  display: grid;
  gap: var(--space-3);

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }

  &__switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-sm);
  }

  &__facts {
    display: grid;
    grid-template-columns: max-content 1fr;
    gap: var(--space-1) var(--space-4);
    margin: 0;
    font-size: var(--font-sm);

    dd {
      margin: 0;
    }
  }
}
</style>
