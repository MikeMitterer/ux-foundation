<script setup lang="ts">
/**
 * Schwebender Knopf „nach oben“, rechts unten.
 *
 * - **Erscheint** ab einer Fensterhöhe Scrollweg, oben ist er weg.
 * - **Springt** sanft an den Anfang, bei `prefers-reduced-motion: reduce`
 *   ohne Animation. Bewusst kein `NBackTop`: Naive scrollt dort fest sanft und
 *   übergeht die Einstellung.
 * - **Sitzt über der Statuszeile**, wenn er in `UxAppShell` steht: Die Hülle
 *   misst ihre Leiste und reicht die Höhe herein. Ohne Hülle gilt der
 *   Grundabstand.
 * - **Fokus**: Danach liegt er am Anfang des Inhalts (`focusTarget`, Vorgabe
 *   `main`) statt im Nichts — der Knopf selbst verschwindet ja. Fehlt das
 *   Element, bleibt der Fokus, wo er ist.
 *
 * Die Beschriftung kommt fertig übersetzt herein; das Paket hat keinen Katalog.
 */
import { computed, inject, onMounted, onUnmounted, ref } from 'vue'

import UxIcon from '../icons/UxIcon.vue'
import { STATUSBAR_HEIGHT } from './appShellContext'

const props = withDefaults(
  defineProps<{
    /** Name für Hilfstechnik und Tooltip, etwa „Zum Seitenanfang“. */
    label: string
    /** Selektor des Elements, das nach dem Sprung den Fokus bekommt. */
    focusTarget?: string
  }>(),
  { focusTarget: 'main' },
)

/** Luft zwischen Knopf und Statuszeile bzw. Fensterrand, in px. */
const GAP = 16

const statusbarHeight = inject(STATUSBAR_HEIGHT, null)
const bottom = computed(() => (statusbarHeight?.value ?? 0) + GAP)

const visible = ref(false)

function onScroll(): void {
  visible.value = window.scrollY >= window.innerHeight
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  onScroll()
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})

function toTop(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })

  const target = document.querySelector<HTMLElement>(props.focusTarget)
  if (!target) return
  if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
  target.focus({ preventScroll: true })
}
</script>

<template>
  <Transition name="ux-backtotop">
    <button
      v-if="visible"
      type="button"
      class="ux-backtotop"
      :style="{ bottom: `${bottom}px` }"
      :aria-label="label"
      :title="label"
      @click="toTop"
    >
      <UxIcon
        name="toTop"
        :size="20"
      />
    </button>
  </Transition>
</template>

<style scoped lang="scss">
.ux-backtotop {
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

.ux-backtotop-enter-active,
.ux-backtotop-leave-active {
  transition: opacity 0.15s ease;
}

.ux-backtotop-enter-from,
.ux-backtotop-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .ux-backtotop-enter-active,
  .ux-backtotop-leave-active {
    transition: none;
  }
}
</style>
