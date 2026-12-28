<script setup lang="ts">
/**
 * Der Aktualisieren-Knopf mit und ohne Beschriftung, frei und gesperrt.
 *
 * Auf der Leisten-Fläche, weil er seine Farben aus den Leisten-Token holt.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NSwitch } from 'naive-ui'

import { UxRefreshButton } from '@ux/index'

const { t } = useI18n()

const iconOnly = ref(true)
const busy = ref(false)
const clicks = ref(0)
</script>

<template>
  <div class="refreshdemo">
    <div class="refreshdemo__controls">
      <!-- Kein <label>: NSwitch ist ein div mit role="switch" (L-457). -->
      <span class="refreshdemo__switch">
        <NSwitch
          v-model:value="iconOnly"
          aria-labelledby="refresh-icon-only-label"
        />
        <span id="refresh-icon-only-label">{{ t('refresh.iconOnly') }}</span>
      </span>
      <span class="refreshdemo__switch">
        <NSwitch
          v-model:value="busy"
          aria-labelledby="refresh-busy-label"
        />
        <span id="refresh-busy-label">{{ t('refresh.busy') }}</span>
      </span>
    </div>
    <div class="refreshdemo__bar">
      <UxRefreshButton
        data-test="refresh-demo"
        :label="t('refresh.label')"
        :icon-only="iconOnly"
        :busy="busy"
        @refresh="clicks += 1"
      />
    </div>
    <p class="refreshdemo__clicks">
      {{ t('refresh.clicks') }}: {{ clicks }}
    </p>
  </div>
</template>

<style scoped lang="scss">
.refreshdemo {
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

  &__bar {
    padding: var(--space-3) var(--space-4);
    border: 1px solid rgb(var(--border-bar));
    border-radius: var(--radius-lg);
    background: rgb(var(--surface-header));
  }

  &__clicks {
    margin: 0;
    font-size: var(--font-sm);
  }
}
</style>
