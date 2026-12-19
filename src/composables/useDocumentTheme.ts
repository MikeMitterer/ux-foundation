/**
 * Das `data-theme` am Wurzelelement — als Ref, das Wechsel mitbekommt.
 *
 * Für Komponenten, die ein Theme nicht über CSS-Variablen erreichen: ein
 * Canvas, das neu eingefärbt werden muss, ein Logo in heller und dunkler
 * Fassung. Gehört wird auf das Attribut selbst; so bleibt es gleich, wie eine
 * App ihr Theme verwaltet und unter welchem Schlüssel.
 *
 * Bewusst **nicht** aus `index.ts` exportiert: ein Baustein für das Paket,
 * kein Teil seiner Schnittstelle. Apps lesen ihr Theme über `useThemeState`.
 *
 * Muss in `setup()` aufgerufen werden; der Beobachter hängt am Lebenszyklus
 * der Komponente und wird beim Aushängen getrennt.
 */
import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from 'vue'

function read(): string | undefined {
  return document.documentElement.dataset.theme
}

export function useDocumentTheme(): Readonly<Ref<string | undefined>> {
  const theme = ref<string | undefined>(read())
  let observer: MutationObserver | null = null

  onMounted(() => {
    theme.value = read()
    observer = new MutationObserver(() => {
      theme.value = read()
    })
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
  })

  onBeforeUnmount(() => observer?.disconnect())

  return readonly(theme)
}
