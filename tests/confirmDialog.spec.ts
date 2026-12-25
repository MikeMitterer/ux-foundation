/**
 * Die Rückfrage vor nicht umkehrbaren Aktionen.
 *
 * Belegt wird, was ein Mensch bemerkt: Ein versehentliches Enter nach dem
 * Öffnen bricht ab, statt zu löschen; Escape und ein Klick daneben brechen ab;
 * während die Aktion läuft, schließt nichts; fehlt eine Bedingung, ist nur das
 * Bestätigen gesperrt; die zerstörende Handlung ist rot; ein Screenreader hört
 * Frage und Text.
 *
 * Naive teleportiert den Inhalt an den `body` — deshalb `attachTo` und Suche im
 * Dokument statt im Wrapper.
 */
import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { NModal } from 'naive-ui'
import { nextTick } from 'vue'

import { UxConfirmDialog } from '@ux/index'

let wrapper: VueWrapper | null = null

/** Elemente, die beim Öffnen den Fokus bekommen — in Reihenfolge. */
let focused: HTMLElement[] = []
document.addEventListener('focusin', (event) => focused.push(event.target as HTMLElement), true)

async function openDialog(options: { danger?: boolean; busy?: boolean; confirmDisabled?: boolean } = {}) {
  focused = []
  wrapper = mount(UxConfirmDialog, {
    props: {
      show: false,
      title: 'Papier löschen?',
      text: 'Die Kurshistorie geht mit verloren.',
      confirmLabel: 'Löschen',
      cancelLabel: 'Abbrechen',
      ...options,
      'onUpdate:show': (value: boolean) => wrapper?.setProps({ show: value }),
    },
    attachTo: document.body,
  })
  await wrapper.setProps({ show: true })
  // Erst richtet Naive seine Fokusfalle ein und fokussiert sie selbst …
  await new Promise((resolve) => setTimeout(resolve, 0))
  await nextTick()
  /*
   * … danach endet im Browser die Einblendung.
   * Das Ende der Einblendung meldet Naive über `after-enter`, ausgelöst vom
   * Ende einer CSS-Transition. happy-dom spielt keine Transitionen ab; das
   * Ereignis kommt deshalb hier von Hand. Den echten Weg belegt der Browserlauf.
   */
  wrapper.findComponent(NModal).vm.$emit('afterEnter')
  await nextTick()
  return wrapper
}

function find(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector)
  if (!element) throw new Error(`Nicht im Dokument: ${selector}`)
  return element
}

/** Ein echter, gebubbelter Klick — Naive hört auf das DOM-Ereignis. */
async function click(element: HTMLElement): Promise<void> {
  element.dispatchEvent(new MouseEvent('click', { bubbles: true }))
  await nextTick()
}

async function escape(): Promise<void> {
  // Naive prüft `code`, nicht `key` — im Browser stehen beide, hier nicht.
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true }))
  await nextTick()
}

afterEach(() => {
  wrapper?.unmount()
  wrapper = null
  document.body.innerHTML = ''
})

describe('UxConfirmDialog', () => {
  it('gibt den Fokus nach der Einblendung an Abbrechen', async () => {
    /*
     * Geprüft wird die Übergabe (`focusin` am Knopf), nicht `activeElement`:
     * In happy-dom zieht Naives Fokusfalle jeden Fokus sofort auf ihr eigenes
     * Element zurück, auch einen direkten. Dass er im Browser bleibt, belegt
     * der Browserlauf.
     */
    await openDialog({ danger: true })

    expect(focused.at(-1)).toBe(find('.ux-confirm__cancel'))
    expect(document.body.textContent).toContain('Die Kurshistorie geht mit verloren.')
  })

  it('meldet die Handlung beim Klick auf das Verb, ohne selbst zu schließen', async () => {
    const dialog = await openDialog()

    await click(find('.ux-confirm__confirm'))

    expect(dialog.emitted('confirm')).toHaveLength(1)
    expect(dialog.emitted('update:show')).toBeUndefined()
  })

  // Auch bei gesperrtem Bestätigen: Wer die Bedingung nicht erfüllt, kommt trotzdem hinaus.
  it.each([false, true])('bricht über Abbrechen, Escape und Klick daneben ab (confirmDisabled: %s)', async (confirmDisabled) => {
    for (const abort of [
      () => click(find('.ux-confirm__cancel')),
      () => escape(),
      () => click(find('.n-modal-mask')),
    ]) {
      const dialog = await openDialog({ confirmDisabled })
      await abort()
      expect(dialog.emitted('cancel')).toHaveLength(1)
      expect(dialog.emitted('update:show')?.[0]).toEqual([false])
      wrapper?.unmount()
      wrapper = null
      document.body.innerHTML = ''
    }
  })

  it('schließt während einer laufenden Handlung durch nichts und zeigt den Ladezustand', async () => {
    const dialog = await openDialog({ busy: true, danger: true })

    await escape()
    await click(find('.n-modal-mask'))
    await click(find('.ux-confirm__cancel'))
    await click(find('.ux-confirm__confirm'))

    expect(dialog.emitted('cancel')).toBeUndefined()
    expect(dialog.emitted('confirm')).toBeUndefined()
    expect(find('.ux-confirm__confirm').querySelector('.n-base-loading')).not.toBeNull()
    // Naives Ladekreis heißt fest „loading“; der Knopf hieße sonst „loading Löschen“.
    expect(find('.ux-confirm__confirm').getAttribute('aria-label')).toBe('Löschen')
  })

  it('sperrt mit confirmDisabled das Bestätigen, ohne Ladezustand, bis die Bedingung erfüllt ist', async () => {
    const dialog = await openDialog({ confirmDisabled: true })
    const button = find('.ux-confirm__confirm') as HTMLButtonElement

    await click(button)
    expect(dialog.emitted('confirm')).toBeUndefined()
    expect(button.disabled).toBe(true)
    expect(button.querySelector('.n-base-loading')).toBeNull()

    await dialog.setProps({ confirmDisabled: false })
    await click(button)
    expect(dialog.emitted('confirm')).toHaveLength(1)
  })

  it('nennt Hilfstechnik die Frage und den Text, ohne englisches ✕', async () => {
    await openDialog()
    const dialog = find('[role="dialog"]')

    const name = document.getElementById(dialog.getAttribute('aria-labelledby') ?? '')
    const description = document.getElementById(dialog.getAttribute('aria-describedby') ?? '')
    expect(name?.textContent?.trim()).toBe('Papier löschen?')
    expect(description?.textContent?.trim()).toBe('Die Kurshistorie geht mit verloren.')
    // Naive beschriftet sein ✕ fest mit „close“ — in einer deutschen Oberfläche falsch.
    expect(dialog.querySelector('[aria-label="close"]')).toBeNull()
  })

  it('färbt die zerstörende Handlung rot, eine andere primär', async () => {
    await openDialog({ danger: true })
    expect(find('.ux-confirm__confirm').className).toContain('n-button--error-type')
    wrapper?.unmount()
    document.body.innerHTML = ''

    await openDialog({ danger: false })
    expect(find('.ux-confirm__confirm').className).toContain('n-button--primary-type')
  })
})
