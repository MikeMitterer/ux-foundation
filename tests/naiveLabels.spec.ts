/**
 * Wächter: Naive UI bringt feste englische Namen für Hilfstechnik mit.
 *
 * Zweimal fielen sie erst auf, als ein Screenreader sie vorlas: das ✕ als
 * „close“, der Ladekreis als „loading“ vor dem Text des Knopfs. Welche Namen es
 * gibt, liest der Test aus Naives Quellen, damit ein Update keinen neuen
 * hereinbringt, ohne dass es jemand merkt.
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { useNotification } from 'naive-ui'
import { defineComponent, h, onMounted } from 'vue'

import {
  UxConfirmDialog,
  UxInfoHint,
  UxLanguagePicker,
  UxNotificationProvider,
  UxRefreshButton,
  UxSettingsTabs,
} from '@ux/index'

function filesIn(dir: string, suffix: string): string[] {
  return readdirSync(join(process.cwd(), dir), { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith(suffix))
    .map((file) => join(process.cwd(), dir, file))
}

/** Jeder `aria-label`, den Naive als festen Text setzt. */
const FIXED = new Set(
  filesIn('node_modules/naive-ui/es', '.mjs').flatMap((file) =>
    [...readFileSync(file, 'utf8').matchAll(/["']aria-label["']\s*:\s*["']([^"']+)["']/g)].map(
      (match) => match[1] as string,
    ),
  ),
)

const Toast = defineComponent(() => {
  const notification = useNotification()
  onMounted(() => notification.create({ title: 'Backend nicht erreichbar', closable: true }))
  return () => null
})

const attachTo = document.body

/** Je Baustein mit Naive der Zustand, in dem dessen Namen auftauchen können. */
const STATES: Record<string, () => VueWrapper> = {
  // Der gemeinsame Kern von Sprach- und Zeitraumwahl, gezeigt über eine Hülle.
  ChoiceGroup: () =>
    mount(UxLanguagePicker, {
      props: { languages: [{ value: 'de', label: 'Deutsch' }], groupLabel: 'Sprache', modelValue: 'de' },
      attachTo,
    }),
  UxConfirmDialog: () =>
    mount(UxConfirmDialog, {
      props: { show: true, title: 'Löschen?', confirmLabel: 'Löschen', cancelLabel: 'Abbrechen', busy: true },
      attachTo,
    }),
  UxInfoHint: () => mount(UxInfoHint, { props: { text: 'Kurz erklärt.' }, attachTo }),
  UxNotificationProvider: () =>
    mount(UxNotificationProvider, {
      props: { closeLabel: 'Meldung schließen' },
      slots: { default: () => h(Toast) },
      attachTo,
    }),
  UxRefreshButton: () => mount(UxRefreshButton, { props: { label: 'Aktualisieren', busy: true }, attachTo }),
  UxSettingsTabs: () =>
    mount(UxSettingsTabs, {
      props: { tabs: [{ key: 'a', label: 'Darstellung' }], tab: 'a', selectLabel: 'Bereich' },
      attachTo,
    }),
}

/**
 * Feste Namen, die Hilfstechnik wirklich erreichen. Ein Knopf mit eigenem
 * `aria-label` überdeckt, was in ihm steht; `aria-hidden` nimmt es heraus.
 */
function heard(): string[] {
  return [...document.querySelectorAll('[aria-label]')]
    .filter((element) => FIXED.has(element.getAttribute('aria-label') ?? ''))
    .filter((element) => !element.closest('[aria-hidden="true"], button[aria-label]:not(.n-base-close)'))
    .map((element) => `${element.getAttribute('aria-label')} (${element.className})`)
}

let wrapper: VueWrapper | undefined

afterEach(() => {
  wrapper?.unmount()
  document.body.innerHTML = ''
})

describe('Feste Namen von Naive UI', () => {
  it('findet sie in den Quellen — sonst prüft der Wächter nichts', () => {
    expect([...FIXED]).toEqual(expect.arrayContaining(['close', 'loading']))
  })

  it('prüft jeden Baustein, der Naive UI verwendet', () => {
    const users = filesIn('src', '.vue')
      .filter((file) => /from 'naive-ui'/.test(readFileSync(file, 'utf8')))
      .map((file) => file.replace(/^.*\/(\w+)\.vue$/, '$1'))

    expect(Object.keys(STATES).sort()).toEqual(users.sort())
  })

  it.each(Object.keys(STATES))('erreichen in %s keinen Screenreader', async (name) => {
    wrapper = STATES[name]?.()
    await new Promise((resolve) => setTimeout(resolve, 0))

    expect(heard()).toEqual([])
  })
})
