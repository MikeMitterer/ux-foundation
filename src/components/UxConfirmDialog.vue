<script setup lang="ts">
/**
 * Rückfrage vor einer Aktion, die sich nicht rückgängig machen lässt oder nach
 * außen wirkt.
 *
 * Den Rahmen bringt `NModal` mit: abdunkelnde Fläche, Escape, Klick daneben,
 * Fokusfalle und Rückgabe des Fokus. Hier steht, was Naive nicht entscheiden
 * kann:
 *
 * - **Der Fokus landet auf „Abbrechen“.** Ein versehentliches Enter bricht ab,
 *   statt zu löschen. Gesetzt wird er nach der Einblendung über `$el` — ein
 *   früherer Versuch scheiterte an Naives Fokusfalle, die ihn sonst umlenkt.
 * - **Der Knopf nennt die Handlung** („Löschen“, nicht „Bestätigen“) und ist
 *   rot, wenn etwas zerstört wird (`danger`).
 * - **Während `busy` schließt nichts.** Weder Escape noch ein Klick daneben noch
 *   „Abbrechen“ — die Aktion läuft schon, ein Abbruch täuschte etwas vor.
 * - **`confirmDisabled` sperrt nur das Bestätigen.** Fehlt im Slot noch etwas,
 *   etwa ein Häkchen, bleibt jeder Weg hinaus offen.
 * - **Hilfstechnik hört die Frage.** Titel und Text sind über
 *   `aria-labelledby`/`aria-describedby` mit dem Dialog verbunden; sonst
 *   landete ein Screenreader auf „Abbrechen“, ohne zu erfahren, wovon.
 * - **Kein ✕.** Naive beschriftet es fest mit dem englischen „close“; Abbrechen,
 *   Escape und ein Klick daneben schließen schon. Aus demselben Grund trägt der
 *   Bestätigen-Knopf ein `aria-label`: Naives Ladekreis heißt fest „loading“ und
 *   stünde sonst vor dem Verb.
 *
 * Wann eine Rückfrage kommt, ist ein Urteil und steht im Skill
 * `ux-conventions`. Texte kommen fertig übersetzt herein.
 */
import { ref, useId, watch } from 'vue'
import { NButton, NModal } from 'naive-ui'

const props = withDefaults(
  defineProps<{
    title: string
    /** Was passiert und was verloren geht; alternativ über den Standard-Slot. */
    text?: string
    /** Das Verb der Handlung, etwa „Löschen“. */
    confirmLabel: string
    cancelLabel: string
    /** Zerstört die Handlung etwas? Dann ist der Knopf rot. */
    danger?: boolean
    /** Läuft die Handlung gerade? Dann gesperrt, mit Ladezustand am Knopf. */
    busy?: boolean
    /** Fehlt noch eine Bedingung aus dem Slot? Dann ist nur das Bestätigen gesperrt. */
    confirmDisabled?: boolean
  }>(),
  { text: '', danger: false, busy: false, confirmDisabled: false },
)

const show = defineModel<boolean>('show', { required: true })

const emit = defineEmits<{
  (event: 'confirm'): void
  (event: 'cancel'): void
}>()

/*
 * Titel und Text bis zum Ende der Ausblendung behalten: Setzt die App ihre
 * Auswahl beim Schließen zurück, stünde während der Ausblendung sonst ein
 * leerer Kasten mit zwei Knöpfen da.
 */
const shownTitle = ref(props.title)
const shownText = ref(props.text)
watch(
  () => [show.value, props.title, props.text] as const,
  ([open, title, text]) => {
    if (!open) return
    shownTitle.value = title
    shownText.value = text
  },
  { immediate: true },
)

/* Je Instanz eindeutig, damit zwei Dialoge auf einer Seite sich nicht kreuzen. */
const titleId = `ux-confirm-title-${useId()}`
const textId = `ux-confirm-text-${useId()}`

const cancelButton = ref<InstanceType<typeof NButton> | null>(null)

/** Fokus auf „Abbrechen“ — erst nach der Einblendung steht das Element im Dokument. */
function focusCancel(): void {
  const element = cancelButton.value?.$el as HTMLElement | undefined
  element?.focus()
}

function cancel(): void {
  if (props.busy) return
  show.value = false
  emit('cancel')
}

/** Escape und Klick auf die Fläche laufen hier zusammen. */
function onUpdateShow(value: boolean): void {
  if (!value) cancel()
}

function confirm(): void {
  if (props.busy) return
  emit('confirm')
}
</script>

<template>
  <NModal
    :show="show"
    preset="card"
    :closable="false"
    :aria-labelledby="titleId"
    :aria-describedby="textId"
    :mask-closable="!busy"
    :close-on-esc="!busy"
    :auto-focus="false"
    :style="{ width: 'min(420px, calc(100vw - 2rem))' }"
    @update:show="onUpdateShow"
    @after-enter="focusCancel"
  >
    <template #header>
      <span :id="titleId">{{ shownTitle }}</span>
    </template>
    <div
      :id="textId"
      class="ux-confirm"
    >
      <slot>
        <p
          v-if="shownText"
          class="ux-confirm__text"
        >
          {{ shownText }}
        </p>
      </slot>
    </div>
    <template #footer>
      <div class="ux-confirm__actions">
        <NButton
          ref="cancelButton"
          class="ux-confirm__cancel"
          :disabled="busy"
          @click="cancel"
        >
          {{ cancelLabel }}
        </NButton>
        <NButton
          class="ux-confirm__confirm"
          :aria-label="confirmLabel"
          :type="danger ? 'error' : 'primary'"
          :loading="busy"
          :disabled="confirmDisabled"
          @click="confirm"
        >
          {{ confirmLabel }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped lang="scss">
.ux-confirm {
  &__text {
    margin: 0;
  }

  &__actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    gap: var(--space-3);
  }
}
</style>
