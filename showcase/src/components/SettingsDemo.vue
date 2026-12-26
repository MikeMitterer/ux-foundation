<script setup lang="ts">
/**
 * Bedienbare Vorführung des Einstellungsrahmens.
 *
 * Im ersten Reiter stecken eigene Reiter, wie eine App sie einsetzen kann: Am
 * Telefon weicht nur die äußere Leiste der Auswahlliste, die innere bleibt.
 *
 * Der Schalter macht den Platz so eng, dass die Leiste waagrecht rollt.
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NSwitch, NTabPane, NTabs } from 'naive-ui'

import { UxSettingsTabs, type SettingsTabItem } from '@ux/index'

const { t } = useI18n()

type SettingsTab = 'appearance' | 'language' | 'notifications' | 'about'

/** `computed`, damit die Beschriftungen beim Sprachwechsel mitgehen. */
const tabs = computed<SettingsTabItem<SettingsTab>[]>(() => [
  { key: 'appearance', label: t('own.settingsTabAppearance') },
  { key: 'language', label: t('own.settingsTabLanguage') },
  { key: 'notifications', label: t('own.settingsTabNotifications') },
  { key: 'about', label: t('own.settingsTabAbout') },
])
const tab = ref<SettingsTab>('appearance')
const narrow = ref(false)
</script>

<template>
  <div class="settingsdemo__switch">
    <NSwitch
      v-model:value="narrow"
      aria-labelledby="settingsdemo-narrow"
    />
    <span id="settingsdemo-narrow">{{ t('own.settingsNarrow') }}</span>
  </div>
  <UxSettingsTabs
    v-model:tab="tab"
    :class="{ 'settingsdemo--narrow': narrow }"
    :tabs="tabs"
    :select-label="t('own.settingsSelect')"
    separate-last
  >
    <template
      v-for="item in tabs"
      :key="item.key"
      #[item.key]
    >
      <p class="settingsdemo__body">
        {{ t('own.settingsBody', { tab: item.label }) }}
      </p>
      <NTabs
        v-if="item.key === 'appearance'"
        size="small"
        default-value="colors"
      >
        <NTabPane
          name="colors"
          :tab="t('own.settingsInnerColors')"
        >
          {{ t('own.settingsBody', { tab: t('own.settingsInnerColors') }) }}
        </NTabPane>
        <NTabPane
          name="fonts"
          :tab="t('own.settingsInnerFonts')"
        >
          {{ t('own.settingsBody', { tab: t('own.settingsInnerFonts') }) }}
        </NTabPane>
      </NTabs>
    </template>
  </UxSettingsTabs>
</template>

<style scoped lang="scss">
.settingsdemo__switch {
  @include schalter;
  margin-block-end: var(--space-4);
}

.settingsdemo--narrow {
  max-width: 16rem;
}

.settingsdemo__body {
  @include muted(var(--font-sm));
}
</style>
