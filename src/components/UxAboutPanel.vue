<script setup lang="ts">
/**
 * Der Inhalt einer Seite „Über“: links Text und Verweise, rechts der Anbieter.
 *
 * Zwei Apps bauten denselben Aufbau mit denselben Abständen selbst. Hier liegt
 * nur die Form: Texte, Anschrift und Adressen kommen von der App — ein Paket
 * hat weder Katalog noch Impressum.
 *
 * Das Logo folgt dem Theme. Die Komponente liest dafür `data-theme` am
 * Wurzelelement und hört auf dessen Wechsel; die App muss nichts weiterreichen.
 */
import { computed } from 'vue'

import { useDocumentTheme } from '../composables/useDocumentTheme'
import { isThemeId, THEMES } from '../theme/themes'

export interface AboutLink {
  /** Fertig übersetzte Beschriftung. */
  label: string
  href: string
}

export interface AboutProvider {
  name: string
  /** Anschrift, eine Zeile je Eintrag. */
  address?: readonly string[]
  website?: AboutLink
  logo?: {
    /** Fassung für helle Themes. */
    light: string
    /** Fassung für dunkle Themes. */
    dark: string
    /** Leer lassen, wenn der Name daneben steht — dann ist das Bild Zierde. */
    alt?: string
  }
}

const props = withDefaults(
  defineProps<{
    /** Überschrift; ohne sie bringt die umgebende Karte ihre eigene mit. */
    title?: string
    /** Absätze, fertig übersetzt. Alternativ über den Standard-Slot. */
    paragraphs?: readonly string[]
    /** Verweise, etwa auf Lizenzen — öffnen in neuem Tab. */
    links?: readonly AboutLink[]
    provider?: AboutProvider
  }>(),
  { title: '', paragraphs: () => [], links: () => [], provider: undefined },
)

const documentTheme = useDocumentTheme()

/** Ist das gesetzte Theme dunkel? Ohne gültiges `data-theme`: dunkel. */
const dark = computed(() => {
  const theme = documentTheme.value
  return isThemeId(theme) ? THEMES[theme].isDark : true
})

const logoSrc = computed(() => {
  const logo = props.provider?.logo
  if (!logo) return ''
  return dark.value ? logo.dark : logo.light
})
</script>

<template>
  <section
    class="ux-about"
    :class="{ 'ux-about--with-provider': provider }"
  >
    <div class="ux-about__content">
      <h3
        v-if="title"
        class="ux-about__title"
      >
        {{ title }}
      </h3>
      <slot>
        <p
          v-for="(paragraph, index) in paragraphs"
          :key="index"
        >
          {{ paragraph }}
        </p>
      </slot>
      <ul
        v-if="links.length > 0"
        class="ux-about__links"
      >
        <li
          v-for="link in links"
          :key="link.href"
        >
          <a
            class="ux-about__link"
            :href="link.href"
            target="_blank"
            rel="noopener noreferrer"
          >{{ link.label }}</a>
        </li>
      </ul>
    </div>

    <div
      v-if="provider"
      class="ux-about__provider"
      :class="{ 'ux-about__provider--with-logo': logoSrc }"
    >
      <div
        v-if="logoSrc"
        class="ux-about__logo"
      >
        <img
          :src="logoSrc"
          :alt="provider.logo?.alt ?? ''"
        >
      </div>
      <address class="ux-about__address">
        <strong>{{ provider.name }}</strong>
        <template
          v-for="line in provider.address ?? []"
          :key="line"
        >
          <br>{{ line }}
        </template>
      </address>
      <a
        v-if="provider.website"
        class="ux-about__link"
        :href="provider.website.href"
        target="_blank"
        rel="noopener noreferrer"
      >{{ provider.website.label }}</a>
    </div>
  </section>
</template>

<style scoped lang="scss">
.ux-about {
  display: grid;
  gap: var(--space-6);
  max-width: 70rem;

  @include up(md) {
    &--with-provider {
      grid-template-columns: minmax(0, 1fr) 17rem;
    }
  }

  &__title {
    margin: 0 0 var(--space-3);
  }

  &__content {
    p {
      margin: 0 0 var(--space-3);
    }
  }

  &__links {
    margin: 0;
    padding-inline-start: var(--space-6);

    li + li {
      margin-top: var(--space-2);
    }
  }

  /*
   * Das Reset nimmt Links Farbe und Unterstreichung. Hier sind sie das, was
   * man anklicken soll — also in der Akzentfarbe, wie in der Statuszeile.
   */
  &__link {
    color: token(--accent);

    &:hover {
      text-decoration: underline;
    }
  }

  /*
   * Schmal: Logo links neben Anschrift und Website. Breit: untereinander, mit
   * einer Linie zum Text — der Anbieter ist eine eigene Angabe, kein Absatz.
   * Ohne Logo bleibt es auch schmal eine Spalte; sonst landete die Anschrift
   * in der leeren Logospalte.
   */
  &__provider {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    column-gap: var(--space-4);
    row-gap: var(--space-2);

    &--with-logo {
      grid-template-columns: 8rem minmax(0, 1fr);
    }

    @include up(md) {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: var(--space-3);
      border-inline-start: 1px solid token(--border-default);
      padding-inline-start: var(--space-6);
    }
  }

  &__logo {
    grid-row: 1 / span 2;
    width: 100%;
    max-width: 12rem;

    img {
      display: block;
      width: 100%;
      height: auto;
    }
  }

  &__address {
    font-style: normal;
    line-height: 1.6;
    font-size: var(--font-sm);

    // Dasselbe Gewicht wie die Überschriften im Reset, nicht das fette 700.
    strong {
      font-weight: 600;
    }
  }
}
</style>
