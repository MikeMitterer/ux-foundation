<script setup lang="ts">
/**
 * Schmale Fortschrittsleiste am oberen Seitenrand.
 *
 * Zeigt Abrufe, ohne das Layout zu verschieben: Sie liegt fest über der
 * Kopfzeile und nimmt keinen Platz im Fluss. Mit Prozentwert füllt sie sich,
 * ohne einen läuft ein Balken durch — für Abrufe, deren Dauer niemand kennt.
 *
 * Bewusst **nicht** `NProgress`: Dessen Spur und Füllung müssten für die Lage
 * am Seitenrand umgestylt werden, und eigenes CSS auf einer Naive-Komponente
 * ist genau das, was `componentStyles.spec.ts` verbietet. Hier gibt es kein
 * Bedienelement, nur zwei Flächen.
 *
 * Damit ein Abruf aus einem Zwischenspeicher die Leiste nicht nur aufblitzen
 * lässt, gibt es `useMinimumDuration` — die Komponente selbst zeigt genau den
 * Zustand, den sie bekommt.
 */
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Läuft gerade etwas? Nur dann steht die Leiste im Dokument. */
    active: boolean
    /**
     * Stand in Prozent, 0–100; `null` bei einem Abruf ohne messbaren Fortschritt.
     * `NaN` und unendlich gelten ebenso: Das ergibt die Rechnung bei Gesamtzahl 0.
     */
    percent?: number | null
    /** Beschriftung für Hilfstechnik — fertig übersetzt. */
    label: string
  }>(),
  { percent: null },
)

/** Der messbare Stand, sonst `null`. */
const known = computed(() =>
  props.percent !== null && Number.isFinite(props.percent) ? props.percent : null,
)

/** Nie ganz bei null anfangen: Ein unsichtbarer Balken sieht aus wie keiner. */
const width = computed(() =>
  known.value === null ? undefined : `${Math.max(2, Math.min(100, known.value))}%`,
)

const value = computed(() =>
  known.value === null ? undefined : Math.round(Math.max(0, Math.min(100, known.value))),
)
</script>

<template>
  <div
    v-if="active"
    class="ux-top-progress"
    :class="{ 'ux-top-progress--indeterminate': known === null }"
    role="progressbar"
    :aria-label="label"
    :aria-valuenow="value"
    :aria-valuemin="value === undefined ? undefined : 0"
    :aria-valuemax="value === undefined ? undefined : 100"
  >
    <div
      class="ux-top-progress__fill"
      :style="{ width }"
    />
  </div>
</template>

<style scoped lang="scss">
.ux-top-progress {
  position: fixed;
  top: 0;
  right: 0;
  left: 0;
  /*
   * Über der Kopfzeile (`UxTopbar`: 10), die selbst klebt — sonst schöbe sich
   * der Balken darunter und wäre genau dort unsichtbar, wo er hingehört.
   */
  z-index: 20;
  height: 3px;
  background-color: token(--accent, 0.15);
  pointer-events: none;

  &__fill {
    height: 100%;
    /*
     * Akzent statt Markenverlauf: Der Balken zeigt einen Zustand, dafür ist
     * die Akzentfarbe da.
     */
    background-color: token(--accent);
    // Der Sprung von Stand zu Stand soll fließen, nicht hüpfen.
    transition: width 0.2s ease;
  }

  &--indeterminate &__fill {
    width: 30%;
    animation: ux-top-progress-scan 1.3s ease-in-out infinite alternate;
  }
}

@keyframes ux-top-progress-scan {
  from {
    transform: translateX(0);
  }

  to {
    transform: translateX(233%);
  }
}

/* Wer Bewegung abgeschaltet hat, sieht einen stehenden Balken — der Zustand bleibt lesbar. */
@media (prefers-reduced-motion: reduce) {
  .ux-top-progress__fill {
    transition: none;
  }

  .ux-top-progress--indeterminate .ux-top-progress__fill {
    animation: none;
  }
}
</style>
