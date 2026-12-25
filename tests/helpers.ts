/** Was mehrere Tests brauchen. Kein Test, deshalb ohne `.spec` im Namen. */
import { readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'

/**
 * Leerer Ersatz für den localStorage; happy-dom bringt hier keinen mit.
 *
 * @param entries Wohin geschrieben wird, falls der Test selbst nachsehen will.
 */
export function fakeStorage(entries = new Map<string, string>()): Storage {
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => void entries.set(key, value),
    removeItem: (key) => void entries.delete(key),
    clear: () => entries.clear(),
    key: (index) => [...entries.keys()][index] ?? null,
    get length() {
      return entries.size
    },
  }
}

/**
 * Alle Dateien unter einem Ordner, rekursiv, als absolute Pfade.
 *
 * @param dir    Ordner, ausgehend von der Wurzel des Repos.
 * @param suffix Womit der Dateiname endet, etwa `.vue`.
 */
export function filesIn(dir: string, suffix: string): string[] {
  const root = resolve(process.cwd(), dir)
  return readdirSync(root, { recursive: true, encoding: 'utf8' })
    .filter((file) => file.endsWith(suffix))
    .map((file) => join(root, file))
}

/** Jede Komponente aus Paket und Schaufenster. */
export const vueFiles = (): string[] => [...filesIn('src', '.vue'), ...filesIn('showcase/src', '.vue')]
