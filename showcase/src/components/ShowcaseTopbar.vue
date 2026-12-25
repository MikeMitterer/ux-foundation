<script setup lang="ts">
/**
 * Kopfzeile der Schaufenster-App — benutzt `UxTopbar` aus dem Paket.
 *
 * Bewusst nicht nachgebaut: Eine Schaufenster-App, die ihre eigene Kopfzeile
 * zeichnet, beweist nichts über die Komponente, die sie zeigen soll.
 *
 * Bereiche statt einzelner Abschnitte: Der Richtwert liegt bei drei bis fünf
 * Menüpunkten. Die Abschnitte stecken darunter in Reitern — genau die Form,
 * die der Skill für so etwas vorsieht.
 *
 * Die Punkte sind echt und nicht nachgestellt: Nur so zeigt sich das
 * Mobil-Verhalten beim Ziehen am Browserrand und nicht bloß eingerahmt im
 * Mobil-Abschnitt.
 *
 * Theme- **und** Sprachumschalter stehen hier **entgegen** der Regel, dass
 * beide in die Einstellungen gehören. Der Grund ist bei beiden derselbe: Diese
 * App handelt vom Vorführen, und man wechselt beim Prüfen ständig statt zweimal
 * im Leben — eine Einstellungsseite hat sie ohnehin nicht. Eine Ausnahme mit
 * Grund, und der Grund steht hier, damit ihn niemand für Nachlässigkeit hält.
 *
 * Beide sitzen rechts, weil dort steht, was **keine** Navigation ist.
 *
 * `NSelect` und **kein** natives `select`: Das native zeichnet das
 * Betriebssystem, nicht das Theme — daneben sieht jede Naive-Komponente aus
 * wie aus einer anderen App. Dieselbe Regel wie bei Symbolen: zwei Sprachen in
 * einer Zeile sieht man sofort, auch wenn man nicht sagen kann, woran es liegt.
 */
import { computed, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

import {
  THEME_IDS,
  THEMES,
  UxIcon,
  UxNavItem,
  UxRefreshButton,
  UxTopbar,
  UxTopProgress,
  useMinimumDuration,
  type ThemeId,
} from '@ux/index'
import NamedSelect from '@/components/NamedSelect.vue'
import { LOCALE_IDS } from '@/i18n'
import { useTheme } from '@/composables/useTheme'
import { useLocale } from '@/composables/useLocale'
import { AREAS, useSections } from '@/composables/useSections'

const { t } = useI18n()
const { current, setTheme } = useTheme()
const { current: locale, setLocale } = useLocale()
const { activeArea, openArea } = useSections()

/** Nachgestellter Abruf für den Aktualisieren-Knopf. */
const SIMULATED_FETCH_MS = 1500
const refreshing = ref(false)
const refreshShown = useMinimumDuration(refreshing)
let refreshTimer: ReturnType<typeof setTimeout> | null = null

function simulateRefresh(): void {
  refreshing.value = true
  refreshTimer = setTimeout(() => {
    refreshing.value = false
    refreshTimer = null
  }, SIMULATED_FETCH_MS)
}

onUnmounted(() => {
  if (refreshTimer !== null) clearTimeout(refreshTimer)
})

/**
 * Auswahlliste mit Farbtupfer je Theme.
 *
 * Die Vorschaufarben stehen fest in `THEMES` und werden nicht aus den
 * Variablen gelesen: Die Token eines *nicht aktiven* Themes stehen im Dokument
 * gar nicht zur Verfügung.
 */
const themeOptions = computed(() =>
  THEME_IDS.map((id) => ({
    label: id,
    value: id,
    preview: THEMES[id].preview,
  })),
)

/*
 * Die Beschriftung ist die Kennung in Großbuchstaben — `de` wird zu `DE`.
 *
 * Deshalb steht hier keine Liste von Sprachnamen: Sie wäre eine zweite Quelle
 * neben `LOCALE_IDS` und müsste bei jeder neuen Sprache nachgezogen werden.
 * Nebenbei löst das dasselbe Problem, das Endonyme lösen — ein Kürzel wird
 * nicht übersetzt und heißt in jeder Oberfläche gleich.
 */
</script>

<template>
  <UxTopbar
    :brand-lead="t('app.brandLead')"
    :brand-accent="t('app.brandAccent')"
    href="#/themes"
  >
    <template #badge>
      <!--
        Dasselbe Motiv wie in `public/favicon.svg` — drei Schichten, die
        unterste am breitesten. Dort trägt die Datei die Kachel selbst, hier
        liefert sie das Fundament.

        Bewusst **kein** Navigationssymbol: Die Motive der Menüpunkte sind
        vergeben, und die Kopfzeile trüge sonst dasselbe Zeichen zweimal.
      -->
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="rgb(var(--brand-contrast))"
      >
        <rect
          x="5"
          y="14.5"
          width="14"
          height="3.5"
          rx="1.2"
        />
        <rect
          x="7"
          y="9.5"
          width="10"
          height="3.5"
          rx="1.2"
          opacity="0.75"
        />
        <rect
          x="9"
          y="4.5"
          width="6"
          height="3.5"
          rx="1.2"
          opacity="0.5"
        />
      </svg>
    </template>

    <template #nav>
      <UxNavItem
        v-for="area in AREAS"
        :key="area.id"
        :icon="area.icon"
        :label="t(`areas.${area.id}`)"
        :active="area.id === activeArea"
        @select="openArea(area)"
      />
    </template>

    <template #actions>
      <!--
        Zum Ausprobieren: Ein Klick „lädt“ 1,5 s. Der Knopf ist so lange
        gesperrt und zeigt keinen Spinner; den Fortschritt trägt die Leiste am
        oberen Rand. Fenster unter `lg` ziehen: Nur das Symbol bleibt.
        Bei `md` reichte der Platz neben den beschrifteten Menüpunkten nicht.
      -->
      <UxRefreshButton
        class="refresh"
        compact-below="lg"
        :label="t('demo.refresh')"
        :busy="refreshing"
        @refresh="simulateRefresh"
      />
      <UxTopProgress
        :active="refreshShown"
        :label="t('demo.refresh')"
      />
      <!--
        Die Sprache steht **vor** dem Theme: Sie ändert den Text der Zeile, in
        der sie selbst sitzt. Wer sie zuerst findet, liest den Rest schon in
        seiner Sprache.

        Bewusst **keine** Auswahlliste, sondern beide Kennungen nebeneinander:
        Bei zwei Sprachen kostet eine Liste zwei Klicks für etwas, das mit einem
        geht — aufklappen, dann wählen —, und sie verbirgt die Alternative, bis
        man sie sucht. Ab etwa vier Sprachen kippt das; dann ist die Liste
        wieder richtig.

        `role="group"` statt einzelner Beschriftungen: Die beiden Knöpfe sind
        eine Sache mit zwei Zuständen. `aria-pressed` sagt, welcher gilt —
        Farbe allein trägt die Aussage nicht.
      -->
      <div
        class="locale"
        role="group"
        :aria-label="t('locale.switchLabel')"
      >
        <template
          v-for="(id, index) in LOCALE_IDS"
          :key="id"
        >
          <span
            v-if="index > 0"
            class="locale__pipe"
            aria-hidden="true"
          >
            |
          </span>
          <button
            type="button"
            class="locale__item"
            :class="{ 'locale__item--active': id === locale }"
            :aria-pressed="id === locale"
            @click="setLocale(id)"
          >
            {{ id.toUpperCase() }}
          </button>
        </template>
      </div>

      <NamedSelect
        :value="current"
        :options="themeOptions"
        :consistent-menu-width="false"
        size="small"
        class="theme-select"
        :label="t('themes.switchLabel')"
        @update:value="setTheme($event as ThemeId)"
      >
        <template #arrow>
          <UxIcon
            name="settings"
            :size="14"
          />
        </template>
      </NamedSelect>
    </template>
  </UxTopbar>
</template>

<style scoped lang="scss">
.locale {
  display: inline-flex;
  align-items: center;
  gap: 0.125rem;

  &__pipe {
    color: rgb(var(--text-bar-secondary) / 0.4);
    user-select: none;
  }

  &__item {
    padding: 0.375rem var(--space-2);
    border: none;
    border-radius: var(--radius-sm);
    background: transparent;
    font: inherit;
    font-size: var(--font-sm);
    /*
     * Kein Gewichtswechsel für den aktiven Zustand: Bei zwei Buchstaben
     * verschiebt das die Nachbarn um ein, zwei Pixel, und die Zeile zuckt bei
     * jedem Wechsel. Die Farbe trägt es, und die aktive Sprache steht ohnehin
     * in der ganzen Oberfläche darunter.
     */
    color: rgb(var(--text-bar-secondary));
    cursor: pointer;

    &:hover {
      color: rgb(var(--text-bar));
      background: token(--surface-bar-raised, 0.12);
    }

    /*
     * Die aktive Kennung trägt zusätzlich eine Fläche: Die Helligkeit allein
     * trennt die beiden Zustände in manchen Themes kaum, und Farbe soll eine
     * Aussage nie allein tragen. Ein Gewichtswechsel verschöbe bei zwei
     * Buchstaben die Nachbarn.
     *
     * Die Fläche kommt aus dem Bar-Token, wie bei `UxNavItem`: Die Flächen des
     * Inhalts sind in Themes mit umgekehrten Leisten hell, und die Schrift der
     * Leiste ist es dort auch.
     */
    &--active {
      color: rgb(var(--text-bar));
      background: token(--surface-bar-raised, 0.12);
    }

    /* Finger, nicht Mauszeiger — am Schreibtisch bliebe der Knopf schlank. */
    @media (pointer: coarse) {
      min-width: 44px;
      min-height: 44px;
    }
  }
}

.theme-select {
  /*
   * Breit genug für den längsten Namen („mangolila"), damit die Zeile beim
   * Wechsel nicht springt — mehr wäre verschenkter Platz. Die Liste selbst
   * darf breiter werden (`consistent-menu-width: false`).
   */
  width: 7.5rem;

  /*
   * Darunter gehört der Platz dem Menü. Das Theme wechselt man dort im Reiter
   * „Themes“, auf den auch die Plakette führt.
   */
  @include below(lg) {
    display: none;
  }
}

/*
 * Nur auf den schmalsten Geräten: Dort reicht die Zeile gerade für Plakette,
 * Menü und Sprache. Kein Umschaltpunkt des Pakets, sondern das Maß dieser
 * einen Zeile.
 */
@media (max-width: 374.98px) {
  .refresh { display: none; }
}
</style>
