<script setup lang="ts">
/**
 * Bedienbare Vorführung von `usePolling`.
 *
 * Der Zähler steigt im Takt. Mit „langsam“ dauert ein Laden länger als der
 * Abstand: Der Zähler steigt dann seltener, statt dass sich Anfragen stauen.
 * „Jetzt laden“ läuft über `during`, der Abstand beginnt danach von vorn.
 */
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NSwitch } from 'naive-ui'

import { usePolling } from '@ux/index'

const INTERVAL_MS = 3000
const FAST_MS = 300
const SLOW_MS = 5000

const { t } = useI18n()

const active = ref(true)
const slow = ref(false)
const loads = ref(0)

async function load(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, slow.value ? SLOW_MS : FAST_MS))
  loads.value += 1
}

const { during, busy } = usePolling(load, INTERVAL_MS, () => active.value)
onMounted(() => during(load))

/* Der Knopf wird nicht gesperrt: Er verlöre sonst bei jedem Schlag kurz den Fokus. */
function loadNow(): void {
  if (!busy.value) void during(load)
}
</script>

<template>
  <div class="pollingdemo">
    <div class="pollingdemo__controls">
      <!-- Kein <label>: NSwitch ist ein div mit role="switch" (L-457). -->
      <span class="pollingdemo__switch">
        <NSwitch
          v-model:value="active"
          aria-labelledby="polling-active-label"
        />
        <span id="polling-active-label">{{ t('polling.active') }}</span>
      </span>
      <span class="pollingdemo__switch">
        <NSwitch
          v-model:value="slow"
          aria-labelledby="polling-slow-label"
        />
        <span id="polling-slow-label">{{ t('polling.slow') }}</span>
      </span>
      <NButton @click="loadNow">
        {{ t('polling.loadNow') }}
      </NButton>
    </div>
    <dl class="pollingdemo__facts">
      <dt>{{ t('polling.stateLabel') }}</dt>
      <dd data-test="polling-state">
        {{ busy ? t('polling.stateLoading') : t('polling.stateIdle') }}
      </dd>
      <dt>{{ t('polling.loadsLabel') }}</dt>
      <dd data-test="polling-loads">
        {{ loads }}
      </dd>
    </dl>
  </div>
</template>

<style scoped lang="scss">
.pollingdemo {
  display: grid;
  gap: var(--space-3);

  &__controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }

  &__switch {
    @include schalter;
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
