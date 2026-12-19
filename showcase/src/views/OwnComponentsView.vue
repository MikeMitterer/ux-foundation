<script setup lang="ts">
/**
 * Die Komponenten des Pakets selbst — getrennt von den Fremdkomponenten.
 *
 * Zwei davon stehen gerade ohnehin auf dem Bildschirm: die Kopfzeile oben und
 * die Statuszeile unten. Sie hier ein zweites Mal einzubauen wäre eine
 * Attrappe; stattdessen steht daneben, worauf man achten soll.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { NButton, NSwitch } from 'naive-ui'

import {
  UxCaret,
  UxInfoHint,
  UxInlineNumber,
  UxLanguagePicker,
  UxNavItem,
  UxSettingsTabs,
  UxStatusBar,
  UxTopProgress,
  useMinimumDuration,
  type NavIconName,
  type SettingsTabItem,
} from '@ux/index'
import AboutDemo from '@/components/AboutDemo.vue'
import BackendDemo from '@/components/BackendDemo.vue'
import ChartDemo from '@/components/ChartDemo.vue'
import ConfirmDemo from '@/components/ConfirmDemo.vue'
import SectionIndex, { type IndexItem } from '@/components/SectionIndex.vue'
import { anchorsOf } from '@/composables/blockAnchors'
import { useLocale } from '@/composables/useLocale'
import { LOCALE_IDS } from '@/i18n'
import ShowcaseBlock from '@/components/ShowcaseBlock.vue'
import ShowcaseSection from '@/components/ShowcaseSection.vue'

const { t, n } = useI18n()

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
  { anchor: 'own-bars', label: 'UxTopbar · UxStatusBar' },
  { anchor: 'own-charts', label: 'UxLineChart · UxRangeSelector' },
  { anchor: 'own-about', label: 'UxAboutPanel' },
  { anchor: 'own-language', label: 'UxLanguagePicker' },
  { anchor: 'own-confirm', label: 'UxConfirmDialog' },
  { anchor: 'own-backend', label: 'useBackendHealth' },
  { anchor: 'own-backtotop', label: 'UxBackToTop' },
] as const satisfies readonly IndexItem[]

/** Jeder Block nennt seinen Anker beim Namen — siehe `anchorsOf`. */
const anker = anchorsOf(BLOECKE)

/** Für den Block „Nach oben“: ans Ende, damit der Knopf erscheint. */
function scrollToEnd(): void {
  window.scrollTo({ top: document.documentElement.scrollHeight })
}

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

interface Position {
  symbol: string
  name: string
  units: number
  target: number
}

const positions = ref<Position[]>([
  { symbol: 'VGWL.DE', name: 'Vanguard FTSE All-World', units: 500, target: 45 },
  { symbol: 'EQQQ.DE', name: 'Invesco Nasdaq-100', units: 50, target: 15 },
  { symbol: '4GLD.DE', name: 'Xetra-Gold', units: 100, target: 10 },
])

type SettingsTab = 'appearance' | 'language' | 'notifications' | 'about'

/** `computed`, damit die Beschriftungen beim Sprachwechsel mitgehen. */
const settingsTabs = computed<SettingsTabItem<SettingsTab>[]>(() => [
  { key: 'appearance', label: t('own.settingsTabAppearance') },
  { key: 'language', label: t('own.settingsTabLanguage') },
  { key: 'notifications', label: t('own.settingsTabNotifications') },
  { key: 'about', label: t('own.settingsTabAbout') },
])
const settingsTab = ref<SettingsTab>('appearance')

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

/** Summe der Ziele — über 100 % ist ungültig und färbt die Zellen. */
const targetSum = ref(70)

function recalcSum(): void {
  targetSum.value = positions.value.reduce((sum, entry) => sum + entry.target, 0)
}

/*
 * `null` kann hier nicht auftreten — beide Spalten geben einen zahligen
 * Leerwert vor. Die Signatur nimmt es trotzdem entgegen, weil das Ereignis es
 * seit dem Zustand „nicht gesetzt" mitbringt; still auf `0` zu fallen wäre
 * genau der Datenverlust, den die Komponente vermeiden soll.
 */
function setUnits(position: Position, value: number | null): void {
  if (value !== null) position.units = value
}

function setTarget(position: Position, value: number | null): void {
  if (value === null) return
  position.target = value
  recalcSum()
}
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
      <table class="grid">
        <thead>
          <tr>
            <th>{{ t('table.symbol') }}</th>
            <th>{{ t('table.name') }}</th>
            <th class="grid__num">
              {{ t('own.units') }}
            </th>
            <th class="grid__num">
              {{ t('own.target') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="position in positions"
            :key="position.symbol"
          >
            <td>{{ position.symbol }}</td>
            <td class="grid__muted">
              {{ position.name }}
            </td>
            <td class="grid__num">
              <UxInlineNumber
                :value="position.units"
                :display="n(position.units)"
                :precision="0"
                :min="0"
                :edit-label="t('own.edit')"
                :clear-label="t('own.clear')"
                @commit="setUnits(position, $event)"
              />
            </td>
            <td class="grid__num">
              <!--
                `empty-value` gesetzt: Beim Ziel bedeutet ein leeres Feld
                tatsächlich null. Beim Bestand darüber nicht — wer dort das Feld
                leert und wegklickt, will seine 500 Stück nicht verlieren.
              -->
              <UxInlineNumber
                :value="position.target"
                :display="`${n(position.target)} %`"
                :precision="1"
                :min="0"
                :max="100"
                :empty-value="0"
                :invalid="targetSum > 100"
                :edit-label="t('own.edit')"
                :clear-label="t('own.clear')"
                @commit="setTarget(position, $event)"
              />
            </td>
          </tr>
        </tbody>
        <tfoot>
          <tr>
            <td colspan="3">
              {{ t('own.targetSum') }}
            </td>
            <td
              class="grid__num"
              :class="{ 'grid__num--invalid': targetSum > 100 }"
            >
              {{ n(targetSum) }} %
            </td>
          </tr>
        </tfoot>
      </table>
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
        Frage entsteht. Zum Überfahren mit der Maus.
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
      <UxSettingsTabs
        v-model:tab="settingsTab"
        :tabs="settingsTabs"
        :select-label="t('own.settingsSelect')"
        separate-last
      >
        <template
          v-for="item in settingsTabs"
          :key="item.key"
          #[item.key]
        >
          <p class="hint">
            {{ t('own.settingsBody', { tab: item.label }) }}
          </p>
        </template>
      </UxSettingsTabs>
    </ShowcaseBlock>

    <ShowcaseBlock
      :id="anker('own-progress')"
      :title="t('own.progressHeading')"
      :hint="t('own.progressHint')"
    >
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
      <!--
        Keine Attrappe der Leiste unten, sondern ihr Gegenstück: dieselbe
        Komponente nur mit dem Pflichtwert. Erst der Vergleich zeigt, dass
        fehlende Angaben samt Trennpunkt wegfallen.
      -->
      <UxStatusBar :app-name="t('app.title')" />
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
      :id="anker('own-backtotop')"
      :title="t('backToTop.heading')"
      :hint="t('backToTop.hint')"
    >
      <NButton @click="scrollToEnd">
        {{ t('backToTop.scrollDown') }}
      </NButton>
    </ShowcaseBlock>
  </ShowcaseSection>
</template>

<style scoped lang="scss">

.hint {
  @include erklaerung;
}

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

// Der Begriff mit seinem Fragezeichen — eine Zeile, das „?" hängt daneben.
.hintdemo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0;
  font-size: var(--font-sm);
}

.grid {
  width: 100%;
  border-collapse: collapse;

  th,
  td {
    text-align: left;
    padding: var(--space-2) var(--space-3);
    border-bottom: 1px solid rgb(var(--border-subtle));
  }

  th {
    font-size: var(--font-xs);
    text-transform: uppercase;
    color: rgb(var(--text-muted));
  }

  /* `.grid .grid__num`, nicht nur `.grid__num`: Sonst gewinnt `th, td` oben
     mit `text-align: left`, und Köpfe und Summe stehen links über rechtsbündigen
     Zahlen. */
  & &__num {
    text-align: right;
    font-variant-numeric: tabular-nums;

    &--invalid {
      color: rgb(var(--status-out));
    }
  }

  &__muted {
    color: rgb(var(--text-secondary));
  }

  tfoot td {
    border-bottom: none;
    color: rgb(var(--text-secondary));
  }
}

.notes {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding-left: var(--space-4);
  max-width: 80ch;
  color: rgb(var(--text-secondary));
  line-height: 1.6;
  list-style: disc;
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
