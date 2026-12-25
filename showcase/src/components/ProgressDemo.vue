<script setup lang="ts">
/**
 * Bedienbare Vorführung der Fortschrittsleiste am oberen Rand: kurzer,
 * gemessener und offener Abruf, dazu die Mindestdauer zum Umschalten.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NSwitch } from 'naive-ui'

import { UxTopProgress, useMinimumDuration } from '@ux/index'

const { t } = useI18n()

/*
 * Drei nachgestellte Abrufe für die Fortschrittsleiste — ausprobieren statt
 * abbilden. Der kurze dauert weniger als die Mindestdauer: Mit dem Schalter
 * sieht man, wie er ohne sie nur aufblitzt.
 */
const SHORT_FETCH_MS = 60
const loading = ref(false)
const loadingHeld = useMinimumDuration(loading)
const minimumOn = ref(true)
const progressPercent = ref<number | null>(null)
const openFetch = ref(false)
const progressShown = computed(() => (minimumOn.value ? loadingHeld.value : loading.value))

let ticker: ReturnType<typeof setInterval> | null = null

function stopTicker(): void {
  if (ticker !== null) clearInterval(ticker)
  ticker = null
}

function shortFetch(): void {
  stopTicker()
  openFetch.value = false
  progressPercent.value = null
  loading.value = true
  setTimeout(() => {
    loading.value = false
  }, SHORT_FETCH_MS)
}

function measuredFetch(): void {
  stopTicker()
  openFetch.value = false
  progressPercent.value = 0
  loading.value = true
  ticker = setInterval(() => {
    progressPercent.value = Math.min(100, (progressPercent.value ?? 0) + 10)
    if (progressPercent.value >= 100) {
      stopTicker()
      loading.value = false
    }
  }, 200)
}

function toggleOpenFetch(): void {
  stopTicker()
  progressPercent.value = null
  openFetch.value = !openFetch.value
  loading.value = openFetch.value
}

onUnmounted(stopTicker)
</script>

<template>
  <UxTopProgress
    :active="progressShown"
    :percent="progressPercent"
    :label="t('own.progressLabel')"
  />
  <div class="progressdemo">
    <NButton @click="shortFetch">
      {{ t('own.progressShort') }}
    </NButton>
    <NButton @click="measuredFetch">
      {{ t('own.progressMeasured') }}
    </NButton>
    <NButton @click="toggleOpenFetch">
      {{ openFetch ? t('own.progressStop') : t('own.progressOpen') }}
    </NButton>
    <!--
      Kein <label>: NSwitch ist ein div mit role="switch", ein natives
      Label beschriftet es nicht und schaltet es beim Klick nicht. Den
      Namen bekommt der Schalter über aria-labelledby.
    -->
    <span class="progressdemo__switch">
      <NSwitch
        v-model:value="minimumOn"
        aria-labelledby="progress-minimum-label"
      />
      <span id="progress-minimum-label">{{ t('own.progressMinimum') }}</span>
    </span>
  </div>
</template>

<style scoped lang="scss">
.progressdemo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3);

  &__switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-sm);
  }
}
</style>
