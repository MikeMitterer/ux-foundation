<script setup lang="ts">
/**
 * Fragezeichen mit Kurzerklärung — für Begriffe, die nicht selbsterklärend sind.
 *
 * Erklärung dort, wo die Frage entsteht: Wer „Investitionsreserve" liest und
 * stutzt, sucht keine Hilfeseite, sondern will es an Ort und Stelle wissen.
 * Deshalb zwei, drei Sätze am Begriff statt eines Verweises.
 *
 * Im Hinweis stehen bis zu zwei Verweise in **einer** Zeile: links die
 * Vertiefung, rechts die Stellschraube. Untereinander sah es nach einer Liste
 * aus, obwohl es zwei gleichrangige Wege sind.
 *
 * **Navigiert wird hier nicht, und übersetzt auch nicht.** Die eine App hat
 * einen Router, die andere Hash-Tabs; einen Katalog hat keine von beiden im
 * Paket. Deshalb kommen Adressen und fertige Wörter herein — und weil beides
 * echte Adressen sind, entstehen echte `a`-Elemente: Mittelklick und „in neuem
 * Tab öffnen" funktionieren damit von selbst.
 *
 * **Gegliederter Inhalt kommt über den Standard-Slot.** Eine Erklärung mit
 * mehreren gleichrangigen Wegen liest sich als kurze Liste besser als im
 * Satzblock — wer den Hinweis öffnet, sucht den einen Weg, der für ihn gilt.
 * Der Slot ersetzt dann `text` im Hinweis; `text` bleibt der zugängliche Name
 * des Auslösers und sollte deshalb kurz sein.
 */
import { computed, ref, useId, watch } from 'vue'
import { NTooltip } from 'naive-ui'

import { useViewportShift } from '../composables/useViewportShift'

const props = withDefaults(
  defineProps<{
    /**
     * Bereits übersetzter Erklärungstext.
     *
     * Mit Inhalt im Standard-Slot erscheint er nicht im Hinweis, sondern ist
     * nur noch der zugängliche Name des Auslösers — dann kurz halten, etwa
     * als Frage, die der Hinweis beantwortet.
     */
    text: string
    /**
     * Ziel der Vertiefung — etwa eine Methodenseite samt Sprungmarke.
     * Ohne Adresse **und** Beschriftung erscheint der Verweis nicht.
     *
     * Der Klick auf den Auslöser führt ebenfalls dorthin. Antippen mit dem
     * Finger öffnet zuerst den Hinweis, denn darüberfahren kann er nicht.
     */
    moreHref?: string
    /** Beschriftung der Vertiefung, bereits übersetzt („Mehr dazu →"). */
    moreLabel?: string
    /** Ziel der Stellschraube — der Reiter, in dem der Wert steht. */
    settingHref?: string
    /** Beschriftung der Stellschraube, bereits übersetzt („Zur Einstellung →"). */
    settingLabel?: string
    /**
     * Womit der Hinweis anzeigt, dass es hier etwas zu lesen gibt.
     *
     * `question` ist die Vorgabe und der Regelfall: Ein Begriff ist
     * erklärungsbedürftig, jemand stutzt, das Fragezeichen antwortet.
     *
     * `info` passt dort, wo nichts abzugrenzen ist, sondern eine Ansicht als
     * Ganzes eingeordnet wird — ein (i) kündigt eine Auskunft an statt ein zu
     * klärendes Missverständnis. Es steht dann im Akzent, weil es etwas
     * Anklickbares markiert, und bringt seinen Kreis selbst mit.
     */
    icon?: 'question' | 'info'
  }>(),
  {
    moreHref: undefined,
    moreLabel: undefined,
    settingHref: undefined,
    settingLabel: undefined,
    icon: 'question',
  },
)

defineSlots<{
  /** Gegliederter Erklärungstext, bereits übersetzt — Absätze, Listen, Hervorhebungen. */
  default?: () => unknown
}>()

/** Verbindet den Auslöser mit der versteckten Kopie des Slot-Inhalts. */
const descriptionId = useId()

/*
 * Offen aus drei Gründen, die sich nicht gegenseitig schließen dürfen: Maus
 * darüber (meldet Naive), Tastaturfokus darin (kennt Naive bei
 * `trigger="hover"` nicht) oder angetippt. Das Antippen zählt eigens: Der
 * Browser meldet dabei auch einen Mauszeiger, nimmt ihn aber gleich wieder weg,
 * wenn die Seite vorher mit der Maus bedient wurde.
 */
const hovered = ref(false)
const focused = ref(false)
const tapped = ref(false)
const open = computed(() => hovered.value || focused.value || tapped.value)

const triggerRef = ref<HTMLElement | null>(null)
const bodyRef = ref<HTMLElement | null>(null)

/*
 * Auf schmalen Bildschirmen rückt der Hinweis herein, der Pfeil um dasselbe
 * Stück zurück: Er zeigt weiter auf den Auslöser. Beide Außenabstände, weil
 * Naive ihn je nach Lage von links oder von rechts setzt.
 */
const shift = useViewportShift(bodyRef)
const arrowStyle = computed(() => ({
  marginLeft: `${-shift.value}px`,
  marginRight: `${shift.value}px`,
}))

function close(): void {
  hovered.value = false
  focused.value = false
  tapped.value = false
}

/** Kam der letzte Druck auf den Auslöser vom Finger? Der Klick selbst verrät es nicht in jedem Browser. */
let byTouch = false

function onTriggerPointerDown(event: PointerEvent): void {
  byTouch = event.pointerType === 'touch'
}

function onTriggerClick(event: MouseEvent): void {
  // `detail` ist 0, wenn die Tastatur den Klick auslöst.
  if (!byTouch || event.detail === 0) return
  // Ohne Beschriftung fehlt der Verweis im Hinweis: Das zweite Antippen folgt ihm.
  if (open.value && props.moreHref && !props.moreLabel) return

  event.preventDefault()
  if (open.value) close()
  else tapped.value = true
}

/*
 * Antippen daneben schließt. Beim Wischen kommt `pointercancel` statt
 * `pointerup`: Der Hinweis bleibt beim Scrollen offen.
 */
watch(open, (isOpen, _, onCleanup) => {
  if (!isOpen) return
  const onPointerUp = (event: PointerEvent): void => {
    if (event.pointerType === 'touch' && !isInside(event.target as Node)) close()
  }
  document.addEventListener('pointerup', onPointerUp, true)
  onCleanup(() => document.removeEventListener('pointerup', onPointerUp, true))
})

/** Gehört das Element zum Auslöser oder zum Hinweis? */
function isInside(node: Node | null): boolean {
  return [triggerRef, bodyRef].some((area) => area.value?.contains(node) === true)
}

/** Nur der sichtbare Tastaturfokus zählt — sonst bliebe der Hinweis nach einem Klick stehen. */
function onTriggerFocus(event: FocusEvent): void {
  if ((event.target as HTMLElement).matches(':focus-visible')) focused.value = true
}

function onFocusOut(event: FocusEvent): void {
  if (!isInside(event.relatedTarget as Node | null)) focused.value = false
}

/** Zurück auf den Auslöser. Danach schließen: Sein Fokus öffnet sonst gleich wieder. */
function leaveBody(): void {
  triggerRef.value?.focus()
  close()
}

function onEscape(event: KeyboardEvent): void {
  if (!open.value) return
  // Sonst ginge mit derselben Taste auch der Dialog zu, in dem der Hinweis steht.
  event.stopPropagation()
  if (bodyRef.value?.contains(document.activeElement)) leaveBody()
  else close()
}

/*
 * Der Hinweis hängt am Ende von `body` und nicht neben dem Auslöser. Von selbst
 * käme die Tabulatortaste dort erst nach der ganzen Seite an. Deshalb führt die
 * Komponente sie hinein und am Rand wieder heraus.
 */
function onTab(event: KeyboardEvent): void {
  const targets = linksInBody()
  const first = targets[0]
  if (!open.value || !first) return

  const from = document.activeElement
  if (event.shiftKey) {
    if (from !== first) return
    event.preventDefault()
    triggerRef.value?.focus()
  } else if (from === triggerRef.value) {
    event.preventDefault()
    first.focus()
  } else if (from === targets[targets.length - 1]) {
    // Ohne `preventDefault`: Der Browser geht vom Auslöser aus eins weiter.
    leaveBody()
  }
}

/** Alles Anspringbare im Hinweis, auch das aus dem Slot. */
function linksInBody(): HTMLElement[] {
  return [...(bodyRef.value?.querySelectorAll<HTMLElement>('a[href], button') ?? [])]
}
</script>

<template>
  <!--
    `keep-alive-on-hover` ist entscheidend: Ohne das verschwindet der Hinweis,
    sobald die Maus ihn erreicht — und die Verweise darin wären nicht
    anklickbar.

    Die Breite lässt beidseits Platz zum Rand und für eine Bildlaufleiste, die
    `100vw` mitzählt.
  -->
  <NTooltip
    trigger="hover"
    keep-alive-on-hover
    :show="open"
    :style="{ maxWidth: 'min(22rem, 100vw - 2rem)' }"
    :arrow-style="arrowStyle"
    @update:show="hovered = $event"
  >
    <template #trigger>
      <!--
        Klein und blass: Der Hinweis darf die Zahl daneben nicht überstrahlen.
        Mit Vertiefung ein `a` — dann führt der Klick mit der Maus dorthin;
        ohne sie ein `button`, denn ein `a` ohne `href` ist für die Tastatur nicht
        erreichbar.
      -->
      <component
        :is="moreHref ? 'a' : 'button'"
        ref="triggerRef"
        class="ux-hint__trigger"
        :class="`ux-hint__trigger--${icon}`"
        :href="moreHref"
        :type="moreHref ? undefined : 'button'"
        :aria-label="text"
        :aria-describedby="$slots.default ? descriptionId : undefined"
        @pointerdown="onTriggerPointerDown"
        @click="onTriggerClick"
        @focus="onTriggerFocus"
        @focusout="onFocusOut"
        @keydown.esc="onEscape"
        @keydown.tab="onTab"
      >
        <!--
          Das (i) als **Form**, nicht als Buchstabe — dieselbe Falle wie beim
          Pfeil (T-16): Ein Zeichen sitzt nach den Metriken seiner Schrift in
          der Zeile und nicht mittig in seinem Kasten, und keine
          Flex-Zentrierung ändert daran etwas. Kreis auf 12/12, Punkt und
          Balken auf derselben Achse — damit ist es von sich aus zentriert.
        -->
        <svg
          v-if="icon === 'info'"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          aria-hidden="true"
        >
          <circle
            cx="12"
            cy="12"
            r="9"
          />
          <path d="M12 11.5 L12 16.5" />
          <path d="M12 7.5 L12 7.6" />
        </svg>
        <template v-else>
          ?
        </template>
        <!--
          Den Tooltip erreicht Hilfstechnik nicht; ohne Slot trägt deshalb das
          `aria-label` die ganze Erklärung. Gegliederter Inhalt hätte darin nur
          als flacher Satzblock Platz. Er kommt stattdessen als Beschreibung
          aus dieser Kopie: `hidden`, damit Verweise darin nicht ein zweites
          Mal im Tab-Weg liegen — eine Beschreibung darf auf Verstecktes
          zeigen. Nach `body` verlegt, weil Absätze und Listen weder in einem
          Knopf noch in dem Absatz stehen dürfen, in dem der Hinweis sitzt.
        -->
        <Teleport
          v-if="$slots.default"
          to="body"
        >
          <div
            :id="descriptionId"
            hidden
          >
            <slot />
          </div>
        </Teleport>
      </component>
    </template>

    <div
      ref="bodyRef"
      class="ux-hint__body"
      @focusout="onFocusOut"
      @keydown.esc="onEscape"
      @keydown.tab="onTab"
    >
      <div class="ux-hint__content">
        <slot>{{ text }}</slot>
      </div>

      <div
        v-if="(moreHref && moreLabel) || (settingHref && settingLabel)"
        class="ux-hint__links"
      >
        <a
          v-if="moreHref && moreLabel"
          class="ux-hint__link"
          :href="moreHref"
        >{{ moreLabel }}</a>
        <a
          v-if="settingHref && settingLabel"
          class="ux-hint__link"
          :href="settingHref"
        >
          {{ settingLabel }}
        </a>
      </div>
    </div>
  </NTooltip>
</template>

<style scoped lang="scss">
@use '../styles/shared' as *;

.ux-hint__trigger {
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  width: 0.875rem;
  height: 0.875rem;
  border-radius: var(--radius-full);
  background: transparent;
  font-family: inherit;
  font-size: 0.5625rem;
  line-height: 1;
  vertical-align: middle;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.15s ease, border-color 0.15s ease;

  &:focus-visible { @include focus-ring; }

  /*
   * Das Fragezeichen braucht einen gezeichneten Kreis um sich; das (i) bringt
   * seinen eigenen mit. Ein Rahmen um beide ergäbe dort zwei Kreise
   * ineinander.
   */
  &--question {
    border: 1px solid token(--border-default);
    @include muted(null);

    &:hover {
      border-color: token(--text-muted);
      color: token(--text-secondary);
    }
  }

  // Akzent, weil es etwas Anklickbares markiert — das ist die Rolle dieser
  // Farbe (ux-conventions, „Farbe und Gewicht"). Etwas größer als das
  // Fragezeichen: Die Form trägt feinere Striche als ein Buchstabe.
  &--info {
    width: 1rem;
    height: 1rem;
    color: token(--accent);

    &:hover { opacity: 0.75; }

    svg { width: 100%; height: 100%; }
  }
}

.ux-hint__body {
  font-size: var(--font-sm);
  line-height: 1.625;
}

// Gegliederter Inhalt aus dem Slot. Der Reset nimmt Listen ihre Punkte; im
// Hinweis sind sie gerade das, was die Wege auseinanderhält.
.ux-hint__content {
  @include stack(var(--space-1));

  :slotted(ul),
  :slotted(ol) {
    padding-left: var(--space-4);
  }

  :slotted(ul) { list-style: disc; }
  :slotted(ol) { list-style: decimal; }

  // Dasselbe Gewicht wie die Überschriften im Reset, nicht das fette 700.
  :slotted(strong) { font-weight: 600; }
}

.ux-hint__links {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  margin-top: var(--space-1);
  font-size: var(--font-xs);
}

.ux-hint__link {
  color: token(--accent);
  text-decoration: underline dotted;

  &:hover { opacity: 0.8; }
  &:focus-visible { @include focus-ring; }
}
</style>
