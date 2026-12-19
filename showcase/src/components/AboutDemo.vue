<script setup lang="ts">
/**
 * Bedienbare Vorführung der Seite „Über“ — mit und ohne Anbieter.
 *
 * Die Anbieterdaten sind erkennbar Beispiele; die Verweise führen auf echte
 * Dateien dieses Repos, damit man sie anklicken kann. Das Logo hat eine helle
 * und eine dunkle Fassung: Theme wechseln, und es wechselt mit.
 */
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NSwitch } from 'naive-ui'

import { UxAboutPanel, type AboutProvider } from '@ux/index'
import { REPOSITORY_URL } from '@/repository'

const { t } = useI18n()

const withProvider = ref(true)

const paragraphs = computed(() => [t('about.intro'), t('about.data')])

const links = computed(() => [
  { label: t('about.license'), href: `${REPOSITORY_URL}/blob/master/LICENSE` },
  { label: t('about.readme'), href: `${REPOSITORY_URL}#readme` },
])

const provider = computed<AboutProvider | undefined>(() =>
  withProvider.value
    ? {
        name: t('about.providerName'),
        address: [t('about.providerStreet'), t('about.providerCity')],
        website: { label: t('about.website'), href: REPOSITORY_URL },
        logo: {
          light: '/example-logo-light.svg',
          dark: '/example-logo-dark.svg',
        },
      }
    : undefined,
)
</script>

<template>
  <div class="aboutdemo">
    <!-- Kein <label>: NSwitch ist ein div mit role="switch" (L-457). -->
    <span class="aboutdemo__switch">
      <NSwitch
        v-model:value="withProvider"
        aria-labelledby="about-provider-label"
      />
      <span id="about-provider-label">{{ t('about.withProvider') }}</span>
    </span>
    <UxAboutPanel
      :title="t('about.title')"
      :paragraphs="paragraphs"
      :links="links"
      :provider="provider"
    />
  </div>
</template>

<style scoped lang="scss">
.aboutdemo {
  display: grid;
  gap: var(--space-4);

  &__switch {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    font-size: var(--font-sm);
  }
}
</style>
