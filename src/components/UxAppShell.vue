<script setup lang="ts">
/**
 * Der Rahmen einer App: Kopfzeile oben, Inhalt dazwischen, Statuszeile unten.
 *
 * Sieht nach nichts aus und löst trotzdem einen Fehler, den jede App sonst
 * einmal selbst macht. `position: sticky` allein genügt für die Statuszeile
 * **nicht**: Sticky hält ein Element im Bild, solange sein umschließender
 * Block sichtbar ist — ist die Seite kürzer als das Fenster, gibt es nichts
 * zu halten, und die Leiste endet dort, wo der Inhalt endet. Gemessen an
 * einer leeren Ansicht: Seite 679 px, Fenster 1094 px, Leiste mitten im Bild.
 *
 * Deshalb beides: Diese Spalte ist mindestens so hoch wie das Fenster und
 * lässt den Inhalt wachsen — damit sitzt die Leiste auch auf kurzen Seiten
 * unten. Auf langen Seiten übernimmt dann wieder das Sticky der Leiste selbst.
 *
 * Außerdem misst die Hülle, was in ihrem Statuszeilen-Platz steht, und reicht
 * die Höhe an schwebende Elemente weiter (`UxBackToTop`). Als Statuszeile gilt
 * nur ein Element **nach** dem Inhaltsbereich — gleich, ob dort `UxStatusBar`
 * oder eine eigene Leiste der App steht. Erscheint oder verschwindet sie
 * später (`v-if`), wird sie neu erfasst; ohne Leiste ist die Höhe 0.
 */
import { onBeforeUnmount, onMounted, provide, ref } from 'vue'

import { STATUSBAR_HEIGHT } from './appShellContext'

const shell = ref<HTMLElement | null>(null)
const main = ref<HTMLElement | null>(null)
const statusbarHeight = ref(0)
provide(STATUSBAR_HEIGHT, statusbarHeight)

/** Die gerade beobachtete Leiste, `null` ohne. */
let statusbar: HTMLElement | null = null
let resizeObserver: ResizeObserver | null = null
let childObserver: MutationObserver | null = null

function measure(): void {
  statusbarHeight.value = statusbar?.offsetHeight ?? 0
}

/** Nimmt das Element nach dem Inhaltsbereich als Leiste, oder keines. */
function attach(): void {
  const next = main.value?.nextElementSibling
  const found = next instanceof HTMLElement ? next : null
  if (found !== statusbar) {
    if (statusbar) resizeObserver?.unobserve(statusbar)
    statusbar = found
    // Bricht die Leiste auf schmalen Fenstern um, wird sie höher.
    if (statusbar) resizeObserver?.observe(statusbar, { box: 'border-box' })
  }
  measure()
}

onMounted(() => {
  if (typeof ResizeObserver !== 'undefined') resizeObserver = new ResizeObserver(measure)
  if (shell.value) {
    childObserver = new MutationObserver(attach)
    childObserver.observe(shell.value, { childList: true })
  }
  attach()
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
  childObserver?.disconnect()
})
</script>

<template>
  <div
    ref="shell"
    class="ux-shell"
  >
    <slot name="topbar" />

    <div
      ref="main"
      class="ux-shell__main"
    >
      <slot />
    </div>

    <slot name="statusbar" />
  </div>
</template>

<style scoped lang="scss">
.ux-shell {
  display: flex;
  flex-direction: column;
  /*
   * `dvh` statt `vh`: Auf dem Telefon blendet der Browser seine Leisten beim
   * Scrollen ein und aus. `100vh` rechnet mit der *größten* Höhe — die
   * Statuszeile liegt dann angeschnitten unter dem Rand, solange die
   * Browserleiste sichtbar ist. `dvh` folgt der tatsächlichen Höhe.
   */
  min-height: 100dvh;

  /* Grundfläche und Textfarbe gehören hierher und nicht in jede App: Ohne sie
     schimmert bei Überdehnung am Rand die Farbe des Browsers durch. */
  background-color: rgb(var(--surface-page));
  color: rgb(var(--text-primary));
  transition: background-color 0.15s ease, color 0.15s ease;

  &__main {
    /* Wächst in die Lücke — das ist der ganze Trick. */
    flex: 1 1 auto;
    min-width: 0;
  }
}
</style>
