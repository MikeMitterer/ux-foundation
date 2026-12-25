/**
 * `theme-tokens.py build` wird mit `>>` an `tokens.css` gehängt.
 *
 * Wer so ein Theme anlegt, bemerkt fremden Text in der Ausgabe erst als
 * kaputtes Stylesheet. Auf der Standardausgabe darf deshalb nur CSS stehen.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { expect, it } from 'vitest'

const SKRIPT = resolve(process.cwd(), 'scripts/theme-tokens.py')

function python(...args: string[]): string {
  return execFileSync('python3', [SKRIPT, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
}

it('build schreibt nur den Token-Block auf die Standardausgabe', () => {
  const ordner = mkdtempSync(join(tmpdir(), 'theme-build-'))
  try {
    const rezept = join(ordner, 'rezept.json')
    writeFileSync(rezept, python('beispiel'))

    expect(python('build', rezept).trim()).toMatch(/^[^{}]*:root\[data-theme='[\w-]+'\]\s*\{[^{}]*\}$/)
  } finally {
    rmSync(ordner, { recursive: true, force: true })
  }
})
