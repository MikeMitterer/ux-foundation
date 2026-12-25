/**
 * Tests für UxInlineNumber — die Zahl, die direkt in der Tabellenzeile
 * editierbar ist.
 *
 * Der Auslöser für diese Tests: `<input type="number">` lässt Vues `v-model`
 * den Wert selbsttätig in eine **Zahl** umwandeln. Der ursprüngliche Code rief
 * `.replace()` darauf auf, warf eine TypeError und verschluckte damit jede
 * Eingabe — die Zelle sprang kommentarlos auf den alten Wert zurück.
 */

import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import UxInlineNumber from '@ux/components/UxInlineNumber.vue'

/** Öffnet den Editor und liefert das Eingabefeld. */
async function openEditor(wrapper: ReturnType<typeof mount>) {
  await wrapper.find('button').trigger('click')
  return wrapper.find('input')
}

/*
 * Die Beschriftungen kommen als Prop herein — ein Paket hat keinen Katalog.
 * Hier stehen sie als Konstante, damit der Test sie wiedererkennt.
 */
const LABEL_EDIT = 'Bearbeiten'
const LABEL_CLEAR = 'Leeren'

function makeWrapper(props: Record<string, unknown> = {}) {
  return mount(UxInlineNumber, {
    props: {
      value: 10,
      display: '10,0 %',
      min: 0,
      max: 100,
      editLabel: LABEL_EDIT,
      clearLabel: LABEL_CLEAR,
      ...props,
    },
  })
}

describe('UxInlineNumber — Anzeige', () => {
  it('zeigt im Ruhezustand den formatierten Text', () => {
    /*
     * Gezielt auf die Anzeige und nicht auf `.text()` der ganzen Komponente:
     * Der Breiten-Platzhalter trägt denselben Text ein zweites Mal, damit die
     * Spalte beim Wechsel in den Eingabemodus nicht springt. Für Hilfstechnik
     * ist er unsichtbar (`aria-hidden`), für `.text()` nicht.
     */
    expect(makeWrapper().get('.inline-number__display').text()).toBe('10,0 %')
  })

  it('hält die Breite mit einem Platzhalter, der für Hilfstechnik unsichtbar ist', () => {
    const sizer = makeWrapper().get('.inline-number__sizer')
    expect(sizer.attributes('aria-hidden')).toBe('true')
    expect(sizer.text()).toBe('10,0 %')
  })

  it('zeigt kein Eingabefeld, solange nicht editiert wird', () => {
    expect(makeWrapper().find('input').exists()).toBe(false)
  })

  it('öffnet bei Klick ein Eingabefeld mit dem Rohwert', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)
    expect(input.exists()).toBe(true)
    expect((input.element as HTMLInputElement).value).toBe('10')
  })

  it('öffnet nichts, wenn deaktiviert', async () => {
    const wrapper = makeWrapper({ disabled: true })
    await wrapper.find('button').trigger('click')
    expect(wrapper.find('input').exists()).toBe(false)
  })
})

describe('UxInlineNumber — Übernehmen', () => {
  it('meldet den neuen Wert beim Verlassen des Feldes', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('42')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([42])
  })

  it('meldet den neuen Wert bei Enter', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('42')
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('commit')?.[0]).toEqual([42])
  })

  it('verkraftet einen Zahlwert aus v-model ohne zu werfen', async () => {
    // Der eigentliche Fehlerfall: type="number" liefert eine Zahl, keinen String.
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue(42)
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([42])
  })

  it('übernimmt Nachkommastellen', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('12.5')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([12.5])
  })

  it('leitet die Schrittweite aus precision ab', async () => {
    const wrapper = makeWrapper({ precision: 2 })
    const input = await openEditor(wrapper)

    expect(input.attributes('step')).toBe('0.01')
  })

  it('rundet beim Übernehmen auf precision Nachkommastellen', async () => {
    const wrapper = makeWrapper({ precision: 2 })
    const input = await openEditor(wrapper)

    await input.setValue('12.345')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([12.35])
  })

  it('lässt Nachkommastellen ohne precision unverändert', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    expect(input.attributes('step')).toBe('any')
    await input.setValue('12.345')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([12.345])
  })

  it('schließt das Feld nach dem Übernehmen', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)
    await input.setValue('42')
    await input.trigger('blur')

    expect(wrapper.find('input').exists()).toBe(false)
  })
})

describe('UxInlineNumber — Grenzen und Sonderfälle', () => {
  it('meldet nichts, wenn der Wert unverändert bleibt', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('10')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toBeUndefined()
  })

  it('deckelt nach oben auf max', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('150')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([100])
  })

  it('deckelt nach unten auf min', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('-20')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')?.[0]).toEqual([0])
  })

  it('verwirft die Eingabe bei Escape', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('42')
    await input.trigger('keydown', { key: 'Escape' })

    expect(wrapper.emitted('commit')).toBeUndefined()
    expect(wrapper.find('input').exists()).toBe(false)
  })

  it('meldet nichts bei unlesbarer Eingabe', async () => {
    // Ein `type="number"`-Feld verwirft solchen Text und liefert einen leeren
    // Wert — der darf nicht als 0 durchgehen.
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('keine Zahl')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toBeUndefined()
  })

  it('setzt den Wert nicht auf 0, wenn das Feld geleert wird', async () => {
    // Ohne `emptyValue` bedeutet Leere nichts — der Bestand bleibt stehen.
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toBeUndefined()
  })

  it('übernimmt bei gesetztem emptyValue den Ersatzwert für ein leeres Feld', async () => {
    // In der Kauf/Verkauf-Spalte heißt leer „kein Trade" — dort erst „0"
    // tippen zu müssen, um etwas zu löschen, war eine Schikane.
    const wrapper = makeWrapper({ value: 500, min: -1000, emptyValue: 0 })
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toEqual([[0]])
  })

  it('gilt auch für Enter, nicht nur fürs Wegklicken', async () => {
    const wrapper = makeWrapper({ value: 500, min: -1000, emptyValue: 0 })
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('keydown', { key: 'Enter' })

    expect(wrapper.emitted('commit')).toEqual([[0]])
  })

  it('meldet nichts, wenn der Ersatzwert schon dasteht', async () => {
    const wrapper = makeWrapper({ value: 0, min: -1000, emptyValue: 0 })
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toBeUndefined()
  })

  /*
   * „Nicht gesetzt" ist ein eigener Zustand, nicht die Zahl 0.
   *
   * Anlass ist T-09 in StockInfo: Für Papiere ohne ETF-Quelle werden TER und
   * Volatilität von Hand gepflegt, und eine TER, die niemand kennt, ist keine
   * TER von null Prozent. Ohne `null` hätte die App eine zweite Zahl-in-der-
   * Zeile daneben gebaut — genau das, was dieses Paket verhindern soll.
   */
  it('startet bei einem nicht gesetzten Wert mit leerem Feld', async () => {
    const wrapper = makeWrapper({ value: null, display: '—', emptyValue: null })
    const input = await openEditor(wrapper)

    expect((input.element as HTMLInputElement).value).toBe('')
  })

  it('meldet null, wenn ein gesetzter Wert geleert wird', async () => {
    const wrapper = makeWrapper({ value: 0.25, display: '0,25 %', emptyValue: null })
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toEqual([[null]])
  })

  it('meldet nichts, wenn ein nicht gesetzter Wert geleert wird', async () => {
    // Sonst schriebe jeder Klick in die Zelle ein „null" zurück.
    const wrapper = makeWrapper({ value: null, display: '—', emptyValue: null })
    const input = await openEditor(wrapper)

    await input.setValue('')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toBeUndefined()
  })

  it('nimmt aus einem nicht gesetzten Wert wieder eine Zahl an', async () => {
    const wrapper = makeWrapper({ value: null, display: '—', emptyValue: null })
    const input = await openEditor(wrapper)

    await input.setValue('0.25')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toEqual([[0.25]])
  })

  it('meldet nur einmal, wenn nach Enter noch ein blur folgt', async () => {
    const wrapper = makeWrapper()
    const input = await openEditor(wrapper)

    await input.setValue('42')
    await input.trigger('keydown', { key: 'Enter' })
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toHaveLength(1)
  })
})

describe('UxInlineNumber — Löschkreuz', () => {
  /**
   * Das Löschkreuz.
   *
   * Gesucht wird über die Übersetzung, nicht über den deutschen Text: Die
   * Vorgabesprache ist Englisch, und ein Test, der an einer Sprache klebt,
   * bricht beim nächsten Wechsel.
   */
  const clearButton = (wrapper: ReturnType<typeof mount>) =>
    wrapper
      .findAll('button')
      .find((button) => button.attributes('aria-label') === LABEL_CLEAR)

  it('zeigt kein Kreuz, wo Leere nichts bedeutet', () => {
    // Ohne `emptyValue` gäbe es nichts, worauf zurückgesetzt werden könnte.
    expect(clearButton(makeWrapper())).toBeUndefined()
  })

  it('zeigt ein Kreuz, sobald ein Wert drinsteht', () => {
    expect(clearButton(makeWrapper({ value: 42, emptyValue: 0 }))).toBeDefined()
  })

  it('zeigt kein Kreuz, wenn der Wert schon leer ist', () => {
    expect(clearButton(makeWrapper({ value: 0, emptyValue: 0 }))).toBeUndefined()
  })

  it('zeigt kein Kreuz bei deaktivierter Zelle', () => {
    expect(clearButton(makeWrapper({ value: 42, emptyValue: 0, disabled: true }))).toBeUndefined()
  })

  it('setzt beim Klick auf den Leerwert zurück', async () => {
    const wrapper = makeWrapper({ value: 42, min: -100, emptyValue: 0 })
    await clearButton(wrapper)?.trigger('click')

    expect(wrapper.emitted('commit')).toEqual([[0]])
  })

  it('öffnet dabei keinen Editor', async () => {
    const wrapper = makeWrapper({ value: 42, min: -100, emptyValue: 0 })
    await clearButton(wrapper)?.trigger('click')

    expect(wrapper.find('input').exists()).toBe(false)
  })
})

/*
 * Hineinklicken und wieder weg ist keine Eingabe. Der Vergleich mit dem
 * gerundeten und begrenzten Wert hielt es trotzdem für eine und schrieb still
 * einen anderen Wert zurück.
 */
describe('UxInlineNumber — Öffnen ohne Eingabe', () => {
  it.each([
    ['einen negativen Wert ohne min', { value: -5, min: undefined }],
    ['einen Wert mit mehr Stellen als precision', { value: 1.23456, precision: 2 }],
    ['einen Wert über max', { value: 150, max: 100 }],
    ['einen nicht gesetzten Wert mit Ersatzwert', { value: null, emptyValue: 0 }],
  ])('lässt %s unverändert', async (_name, props) => {
    const verlassen = makeWrapper(props)
    await (await openEditor(verlassen)).trigger('blur')
    expect(verlassen.emitted('commit'), 'Wegklicken').toBeUndefined()

    const bestaetigt = makeWrapper(props)
    await (await openEditor(bestaetigt)).trigger('keydown', { key: 'Enter' })
    expect(bestaetigt.emitted('commit'), 'Enter').toBeUndefined()
  })

  it('begrenzt eine Eingabe ohne min nicht nach unten', async () => {
    const wrapper = makeWrapper({ min: undefined })
    const input = await openEditor(wrapper)
    await input.setValue('-20')
    await input.trigger('blur')

    expect(wrapper.emitted('commit')).toEqual([[-20]])
  })
})

/*
 * Bei „-" meldet ein Zahlenfeld denselben leeren Wert wie nach bewusstem
 * Leeren. Nur `validity.badInput` trennt die beiden, und auch das nur während
 * der Eingabe: Beim Verlassen räumt Chromium das Feld auf, im `blur` steht dort
 * schon `false`. `happy-dom` kennt nichts davon, der Test stellt den Ablauf nach.
 */
describe('UxInlineNumber — unvollständige Eingabe', () => {
  async function leere(badInput: boolean, emptyValue: number | null, leave: 'blur' | 'Enter') {
    const wrapper = makeWrapper({ value: -12, min: undefined, emptyValue })
    const input = await openEditor(wrapper)
    const validity = { badInput }
    Object.defineProperty(input.element, 'validity', { value: validity })
    await input.setValue('')
    validity.badInput = false
    if (leave === 'blur') await input.trigger('blur')
    else await input.trigger('keydown', { key: leave })
    return wrapper.emitted('commit')
  }

  it.each([
    [null, 'blur'],
    [null, 'Enter'],
    [0, 'blur'],
    [0, 'Enter'],
  ] as const)('behält den Wert (Leerwert %s, %s), bewusstes Leeren übernimmt ihn', async (emptyValue, leave) => {
    expect(await leere(true, emptyValue, leave)).toBeUndefined()
    expect(await leere(false, emptyValue, leave)).toEqual([[emptyValue]])
  })
})

describe('UxInlineNumber — Tastatur und Hilfstechnik', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  /** Hängt die Zelle ins Dokument ein — nur dort gibt es einen Fokus. */
  function attach(props: Record<string, unknown> = {}) {
    return mount(UxInlineNumber, {
      props: { value: 10, display: '10', editLabel: LABEL_EDIT, clearLabel: LABEL_CLEAR, ...props },
      attachTo: document.body,
    })
  }

  it.each(['Enter', 'Escape'])('gibt den Fokus nach %s an die Anzeige zurück', async (key) => {
    const wrapper = attach()
    await (await openEditor(wrapper)).trigger('keydown', { key })
    await nextTick()

    expect(document.activeElement).toBe(wrapper.get('.inline-number__display').element)
  })

  it('holt den Fokus nicht zurück, wenn man das Feld verlässt', async () => {
    const wrapper = attach()
    const nachbar = document.body.appendChild(document.createElement('button'))
    await openEditor(wrapper)
    nachbar.focus()
    await nextTick()
    await nextTick()

    expect(wrapper.find('input').exists()).toBe(false)
    expect(document.activeElement).toBe(nachbar)
  })

  it('gibt den Fokus nach dem Leeren an die Anzeige zurück', async () => {
    const wrapper = attach({ emptyValue: 0 })
    const kreuz = wrapper.get<HTMLButtonElement>('.inline-number__clear')
    kreuz.element.focus()
    await kreuz.trigger('click')
    await nextTick()

    expect(document.activeElement).toBe(wrapper.get('.inline-number__display').element)
  })

  it('meldet einen ungültigen Wert auch der Hilfstechnik', async () => {
    const wrapper = attach({ invalid: true })
    expect(wrapper.get('.inline-number__display').attributes('aria-invalid')).toBe('true')
    expect((await openEditor(wrapper)).attributes('aria-invalid')).toBe('true')

    // Gesperrt bleibt ungültig ungültig, auch sichtbar.
    const gesperrt = attach({ invalid: true, disabled: true })
    expect(gesperrt.get('.inline-number__display').classes()).toEqual(
      expect.arrayContaining(['inline-number__display--invalid', 'inline-number__display--disabled']),
    )

    const gueltig = attach()
    expect(gueltig.get('.inline-number__display').attributes('aria-invalid')).toBeUndefined()
  })
})
