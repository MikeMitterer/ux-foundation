<script setup lang="ts">
/**
 * Schwebender Knopf „nach oben“ — nur im Schaufenster, dessen Seiten lang sind.
 *
 * Bewusst kein `NBackTop`: Naive scrollt dort fest mit `behavior: 'smooth'` und
 * übergeht damit `prefers-reduced-motion`. Wer Bewegung im System abgeschaltet
 * hat, springt hier ohne Animation.
 *
 * - **Erscheint** ab einer Fensterhöhe Scrollweg, oben ist er weg.
 * - **Sitzt über der Statuszeile**: Deren Höhe wird gemessen, weil sie auf
 *   schmalen Fenstern umbricht und dann höher ist. Gemeint ist die der App-Hülle,
 *   nicht die Statuszeile im Vorführblock weiter oben.
 * - **Fokus**: Wer per Tastatur auslöst, landet danach am Anfang des Inhalts
 *   statt im Nichts — der Knopf selbst verschwindet ja.
 *
 * Braucht eine App denselben Knopf, zieht er als `Ux…`-Komponente ins Paket.
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const visible = ref(false)
/** Abstand nach unten in px: Höhe der Statuszeile plus Luft. */
const bottom = ref(16)
const GAP = 16

function onScroll(): void {
  visible.value = window.scrollY >= window.innerHeight
}

let observer: ResizeObserver | null = null

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  onScroll()

  const statusbar = document.querySelector<HTMLElement>('.ux-shell > .ux-statusbar')
  if (statusbar && typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(() => {
      bottom.value = statusbar.offsetHeight + GAP
    })
    observer.observe(statusbar)
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  observer?.disconnect()
})

function toTop(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })

  const main = document.querySelector<HTMLElement>('main')
  if (main) {
    if (!main.hasAttribute('tabindex')) main.setAttribute('tabindex', '-1')
    main.focus({ preventScroll: true })
  }
}
</script>

<template>
  <Transition name="backtotop">
    <button
      v-if="visible"
      type="button"
      class="backtotop"
      :style="{ bottom: `${bottom}px` }"
      :aria-label="t('app.toTop')"
      :title="t('app.toTop')"
      @click="toTop"
    >
      <svg
        viewBox="0 0 24 24"
        width="20"
        height="20"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  </Transition>
</template>

<style scoped lang="scss">
.backtotop {
  position: fixed;
  right: var(--space-4);
  z-index: 10;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 1px solid rgb(var(--border-default));
  border-radius: var(--radius-full);
  background: rgb(var(--surface-raised));
  color: rgb(var(--text-primary));
  box-shadow: var(--shadow-sm);
  cursor: pointer;

  &:hover {
    color: rgb(var(--accent));
  }

  &:focus-visible {
    outline: 2px solid rgb(var(--accent));
    outline-offset: 2px;
  }
}

.backtotop-enter-active,
.backtotop-leave-active {
  transition: opacity 0.15s ease;
}

.backtotop-enter-from,
.backtotop-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .backtotop-enter-active,
  .backtotop-leave-active {
    transition: none;
  }
}
</style>
