<script setup lang="ts">
/**
 * Die Komponenten des Pakets selbst — getrennt von den Fremdkomponenten.
 *
 * Was ohnehin gerade auf dem Bildschirm steht, etwa die Kopfzeile, wird hier
 * nicht ein zweites Mal eingebaut — das wäre eine Attrappe. Stattdessen steht
 * daneben, worauf man achten soll.
 */
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  UxCaret,
  UxInfoHint,
  UxLanguagePicker,
  UxNavItem,
  type NavIconName,
} from '@ux/index'
import AboutDemo from '@/components/AboutDemo.vue'
import BackendDemo from '@/components/BackendDemo.vue'
import ChartDemo from '@/components/ChartDemo.vue'
import ConfirmDemo from '@/components/ConfirmDemo.vue'
import InlineDemo from '@/components/InlineDemo.vue'
import PollingDemo from '@/components/PollingDemo.vue'
import ProgressDemo from '@/components/ProgressDemo.vue'
import RefreshDemo from '@/components/RefreshDemo.vue'
import SettingsDemo from '@/components/SettingsDemo.vue'
import SectionIndex, { type IndexItem } from '@/components/SectionIndex.vue'
import { anchorsOf } from '@/composables/blockAnchors'
import { useLocale } from '@/composables/useLocale'
import { LOCALE_IDS } from '@/i18n'
import ShowcaseBlock from '@/components/ShowcaseBlock.vue'
import ShowcaseSection from '@/components/ShowcaseSection.vue'
import StatusBarDemo from '@/components/StatusBarDemo.vue'

const { t } = useI18n()

/**
 * Was dieser Abschnitt zeigt — **eine** Quelle für die Sprungleiste oben und
 * die Blöcke darunter. Zwei Listen liefen auseinander, sobald ein Baustein
 * dazukommt.
 */
const BLOECKE = [
  { anchor: 'own-inline', label: 'UxInlineNumber' },
  { anchor: 'own-nav', label: 'UxNavItem' },
  { anchor: 'own-hint', label: 'UxInfoHint' },
  { anchor: 'own-caret', label: 'UxCaret' },
  { anchor: 'own-settings', label: 'UxSettingsTabs' },
  { anchor: 'own-progress', label: 'UxTopProgress' },
  { anchor: 'own-refresh', label: 'UxRefreshButton' },
  { anchor: 'own-bars', label: 'UxTopbar · UxStatusBar' },
  { anchor: 'own-charts', label: 'UxLineChart · UxRangeSelector' },
  { anchor: 'own-about', label: 'UxAboutPanel' },
  { anchor: 'own-language', label: 'UxLanguagePicker' },
  { anchor: 'own-confirm', label: 'UxConfirmDialog' },
  { anchor: 'own-backend', label: 'useBackendHealth' },
  { anchor: 'own-polling', label: 'usePolling' },
  { anchor: 'own-backtotop', label: 'UxBackToTop' },
] as const satisfies readonly IndexItem[]

/** Jeder Block nennt seinen Anker beim Namen — siehe `anchorsOf`. */
const anker = anchorsOf(BLOECKE)

const { current: locale, setLocale } = useLocale()

/*
 * Jede Sprache unter ihrem eigenen Namen („Deutsch“, „English“), aus
 * `Intl.DisplayNames` — eine Namensliste im Katalog wäre eine zweite Quelle
 * neben `LOCALE_IDS`.
 */
const languages = LOCALE_IDS.map((id) => {
  const name = new Intl.DisplayNames([id], { type: 'language' }).of(id) ?? id
  return { value: id, label: name.charAt(0).toLocaleUpperCase(id) + name.slice(1) }
})

/** Ein Menüpunkt, der sich anklicken lässt — sonst sieht man den Wechsel nicht. */
const navPunkte: { name: NavIconName; key: string }[] = [
  { name: 'dashboard', key: 'dashboard' },
  { name: 'instruments', key: 'instruments' },
  { name: 'fx', key: 'fx' },
  { name: 'settings', key: 'settings' },
]
const aktiverPunkt = ref<NavIconName>('dashboard')

/**
 * Ein umschaltbarer Zustand für den Pfeil — ein Standbild zeigt nicht, worum
 * es geht: dass die Form beim Drehen mittig bleibt, sieht man erst im Wechsel.
 */
const aufgeklappt = ref(true)
</script>

<template>
  <ShowcaseSection
    anchor="own"
    :title="t('own.heading')"
    :hint="t('own.hint')"
  >
    <SectionIndex
      :items="BLOECKE"
      :label="t('index.label')"
    />

    <ShowcaseBlock
      :id="anker('own-inline')"
      :title="t('own.inlineHeading')"
      :hint="t('own.inlineHint')"
    >
      <InlineDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-nav')"
      :title="t('own.navHeading')"
      :hint="t('own.navHint')"
    >
      <!--
        Auf der Leisten-Fläche statt auf der Seite: Der Punkt holt seine
        Textfarben aus den Leisten-Token, und auf hellem Grund sähe man den
        Kontrast falsch.
      -->
      <div class="navdemo">
        <UxNavItem
          v-for="punkt in navPunkte"
          :key="punkt.key"
          :icon="punkt.name"
          :label="t(`demo.${punkt.key}`)"
          :active="punkt.name === aktiverPunkt"
          @select="aktiverPunkt = punkt.name"
        />
      </div>
      <p class="hint">
        {{ t('own.navResize') }}
      </p>
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-hint')"
      :title="t('own.hintHeading')"
      :hint="t('own.hintHint')"
    >
      <!--
        Am Begriff, nicht in einer Hilfeseite: Der Hinweis steht dort, wo die
        Frage entsteht. Mit Maus, Tabulatortaste oder Finger.
      -->
      <p class="hintdemo">
        {{ t('own.hintTerm') }}
        <UxInfoHint
          :text="t('own.hintText')"
          more-href="#/patterns"
          :more-label="t('own.hintMore')"
          setting-href="#/scales"
          :setting-label="t('own.hintSetting')"
        />
      </p>
      <!--
        Mehrere gleichrangige Wege: als kurze Liste über den Slot. `text` ist
        dann nur der Name des Auslösers für Hilfstechnik.
      -->
      <div class="hintdemo">
        {{ t('own.hintListTerm') }}
        <UxInfoHint :text="t('own.hintListName')">
          <p>{{ t('own.hintListIntro') }}</p>
          <ul>
            <li><strong>{{ t('own.hintListUnraidLabel') }}</strong> {{ t('own.hintListUnraid') }}</li>
            <li><strong>{{ t('own.hintListDockerLabel') }}</strong> {{ t('own.hintListDocker') }}</li>
          </ul>
          <p>{{ t('own.hintListOutro') }}</p>
        </UxInfoHint>
      </div>
      <!-- Das (i) ordnet eine ganze Ansicht ein, statt einen Begriff zu klären. -->
      <p class="hintdemo">
        {{ t('own.hintInfoTerm') }}
        <UxInfoHint
          icon="info"
          :text="t('own.hintInfoText')"
        />
      </p>
      <!-- Links, Mitte, rechts: Auch am Telefon bleibt jeder Hinweis ganz im Bild. -->
      <div class="hintdemo hintdemo--spread">
        <UxInfoHint
          v-for="position in 3"
          :key="position"
          :text="t('own.hintText')"
        />
      </div>
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-caret')"
      :title="t('own.caretHeading')"
      :hint="t('own.caretHint')"
    >
      <!--
        Beide Bewegungen nebeneinander und im selben Zustand: Nur so sieht man,
        dass sie **verschiedenes** aussagen und nicht bloß verschieden aussehen.
      -->
      <div class="caretdemo">
        <button
          type="button"
          class="caretdemo__toggle"
          @click="aufgeklappt = !aufgeklappt"
        >
          {{ t('own.caretToggle') }}
        </button>

        <p class="caretdemo__row">
          <UxCaret :open="aufgeklappt" />
          <span>{{ t('own.caretFlip') }}</span>
        </p>
        <p class="caretdemo__row">
          <UxCaret
            :open="aufgeklappt"
            motion="turn"
          />
          <span>{{ t('own.caretTurn') }}</span>
        </p>
        <p class="caretdemo__row">
          <UxCaret
            :open="aufgeklappt"
            size="sm"
          />
          <UxCaret
            :open="aufgeklappt"
            size="md"
          />
          <span>{{ t('own.caretSizes') }}</span>
        </p>
      </div>
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-settings')"
      :title="t('own.settingsHeading')"
      :hint="t('own.settingsHint')"
    >
      <SettingsDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-progress')"
      :title="t('own.progressHeading')"
      :hint="t('own.progressHint')"
    >
      <ProgressDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-refresh')"
      :title="t('refresh.heading')"
      :hint="t('refresh.hint')"
    >
      <RefreshDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-bars')"
      :title="t('own.barsHeading')"
    >
      <ul class="notes">
        <li>{{ t('own.topbarNote') }}</li>
        <li>{{ t('own.statusbarNote') }}</li>
        <li>{{ t('own.statusbarBareNote') }}</li>
      </ul>
      <StatusBarDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-charts')"
      :title="t('charts.heading')"
      :hint="t('charts.hint')"
    >
      <ChartDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-about')"
      :title="t('about.heading')"
      :hint="t('about.hint')"
    >
      <AboutDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-language')"
      :title="t('own.languageHeading')"
      :hint="t('own.languageHint')"
    >
      <!-- Echt verdrahtet: Die Wahl hier schaltet das ganze Schaufenster um. -->
      <UxLanguagePicker
        :model-value="locale"
        :languages="languages"
        :group-label="t('locale.switchLabel')"
        @update:model-value="setLocale"
      />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-confirm')"
      :title="t('confirm.heading')"
      :hint="t('confirm.hint')"
    >
      <ConfirmDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-backend')"
      :title="t('backend.heading')"
      :hint="t('backend.hint')"
    >
      <BackendDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-polling')"
      :title="t('polling.heading')"
      :hint="t('polling.hint')"
    >
      <PollingDemo />
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-backtotop')"
      :title="t('backToTop.heading')"
      :hint="t('backToTop.hint')"
    />
  </ShowcaseSection>
</template>

<style scoped lang="scss">

.hint {
  @include erklaerung;
}

// Der Begriff mit seinem Fragezeichen — eine Zeile, das „?" hängt daneben.
.hintdemo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  font-size: var(--font-sm);

  &--spread { justify-content: space-between; }
}

.notes {
  @include regelliste;
}

/* Leisten-Fläche, damit die Textfarben des Punkts dort stehen, wo sie hingehören. */
.navdemo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-bottom: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 1px solid rgb(var(--border-bar));
  border-radius: var(--radius-lg);
  background: rgb(var(--surface-header));
}

/*
 * Die Zeilen sind Flex, damit der Pfeil auf der Textmitte sitzt — genau der
 * Fall, für den `align-items: center` gedacht ist. Der Pfeil bringt seine
 * eigene Ausrichtung für den Fließtext mit, hier stört sie nicht.
 */
.caretdemo {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

.caretdemo__row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  color: token(--text-secondary);
}

.caretdemo__toggle {
  align-self: flex-start;
  padding: var(--space-1) var(--space-3);
  border: 1px solid token(--border-default);
  border-radius: var(--radius-sm);
  background: transparent;
  color: token(--text-primary);
  font: inherit;
  cursor: pointer;
}
</style>
