/**
 * Name, Rolle und Aufklappzustand einer `NSelect` — am Element mit dem Fokus.
 *
 * Ein `aria-label` an `NSelect` landet auf dessen Wurzel — einem `div` ohne
 * Rolle und ohne `tabindex`. Fokussiert wird ein inneres Element, das weder
 * Namen noch Rolle hat; ein Screenreader läse beim Fokus nur den gewählten
 * Wert. Naive bietet für dieses Element keine Prop, deshalb wird es nach dem
 * Einhängen gesetzt. Gesucht wird über `tabindex`, nicht über Naives
 * Klassennamen; ändert Naive den Aufbau, schlägt der Test dazu an.
 *
 * Bewusst **nicht** aus `index.ts` exportiert: ein Baustein für das Paket und
 * sein Schaufenster, kein Teil der Schnittstelle.
 *
 * @param box Element, das die Auswahlliste umschließt.
 * @param label Fertig übersetzter Name.
 * @param value Gewählter Wert; nach einem Wechsel wird neu gesetzt.
 * @returns Aufklappzustand — an `update:show` der Auswahlliste binden.
 */
import { nextTick, onMounted, ref, watch, type Ref } from 'vue'

export function useSelectName(
  box: Readonly<Ref<HTMLElement | null>>,
  label: () => string,
  value: () => unknown,
): Ref<boolean> {
  const open = ref(false)

  function nameFocusTarget(): void {
    const target = box.value?.querySelector<HTMLElement>('[tabindex="0"]')
    if (!target) return
    target.setAttribute('role', 'combobox')
    target.setAttribute('aria-label', label())
    target.setAttribute('aria-expanded', String(open.value))
    // Naives Pfeil heißt fest „loading“, auch wenn nichts lädt. Er ist Zierrat.
    box.value?.querySelector('[role="img"]')?.setAttribute('aria-hidden', 'true')
  }

  onMounted(nameFocusTarget)
  watch([label, value, open], async () => {
    await nextTick()
    nameFocusTarget()
  })

  return open
}
