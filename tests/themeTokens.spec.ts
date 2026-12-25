/**
 * `theme-tokens.py`: was es an einer unvollständigen oder zu leisen Palette
 * meldet und ändert. Ob die ausgelieferten Paletten die Grenzen halten, prüft
 * `themeContrast.spec.ts`.
 */
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const SCRIPT = resolve(process.cwd(), 'scripts/theme-tokens.py')
const TOKENS = readFileSync(resolve(process.cwd(), 'src/styles/tokens.css'), 'utf8')

let folder: string
let file: string

beforeEach(() => {
  folder = mkdtempSync(join(tmpdir(), 'theme-tokens-'))
  file = join(folder, 'tokens.css')
})

afterEach(() => {
  rmSync(folder, { recursive: true, force: true })
})

function run(css: string, ...args: string[]): { code: number | null; output: string; css: string } {
  writeFileSync(file, css)
  const [command = 'check', ...rest] = args
  const result = spawnSync('python3', [SCRIPT, command, file, ...rest], { encoding: 'utf8' })
  if (result.error) throw result.error
  return {
    code: result.status,
    output: result.stdout + result.stderr,
    css: readFileSync(file, 'utf8'),
  }
}

/** Entfernt eine Zeile aus dem Palettenblock eines Themes. */
function without(theme: string, token: string): string {
  const pattern = new RegExp(`(:root\\[data-theme='${theme}'\\] \\{[^}]*?)\\n\\s*${token}:[^;]+;`)
  expect(TOKENS).toMatch(pattern)
  return TOKENS.replace(pattern, '$1')
}

/** Dunkle Palette: `--text-muted` trägt auf der Karte, auf der helleren Kopfzeile nicht. */
function palette(name: string, extra = '', card = '30 30 30'): string {
  return `:root[data-theme='${name}'] {
  --surface-page: 20 20 20;
  --surface-card: ${card};
  --surface-raised: 35 35 35;
  --surface-header: 70 70 70;
  --text-primary: 250 250 250;
  --text-secondary: 215 215 215;
  --text-muted: 140 140 140;
  --accent: 29 100 200;
  --accent-contrast: 255 255 255;
  --text-bar-accent: 120 180 255;
  --brand-word: 153 204 245;
  ${extra}
}
`
}
const ALPHA = ':root { --surface-header-alpha: 0.85; --surface-statusbar-alpha: 0.9; }\n'

describe('check', () => {
  it('kennt jeden Verweis aus :root als Rückfall — eine Datei ohne sie misst gleich', () => {
    // Die Verweise stehen in `tokens.css` und in `RUECKFALL`; fehlt dort einer,
    // hieße der Token in einer Datei ohne ihn fälschlich „fehlt“.
    const aliases = /^ {2}--[\w-]+: var\(--(?:surface|text|accent|border|status)[\w-]*\);\n/gm
    const bare = TOKENS.replace(/:root \{[^}]*\}/g, (block) => block.replace(aliases, ''))
    expect(bare).not.toBe(TOKENS)

    expect(run(bare)).toMatchObject({ code: 0, output: run(TOKENS).output })
  })

  it.each([
    ['petrol', '--text-muted'],
    ['classic', '--accent-contrast'],
    ['ocean', '--surface-page'],
  ])('nennt in %s das fehlende %s und schlägt fehl', (theme, token) => {
    const { code, output } = run(without(theme, token))

    expect(code, output).toBe(1)
    expect(output).toMatch(new RegExp(`${theme} +FEHLER[^\\n]*\\n(?: {6}[^\\n]*\\n)*? {6}✗ ${token} fehlt`))
  })

  it('nennt eine fehlende Deckkraft statt der berechneten Fläche', () => {
    const { code, output } = run(TOKENS.replace(/--surface-header-alpha:[^;]+;/, ''))

    expect(code, output).toBe(1)
    expect(output).toContain('✗ --surface-header-alpha fehlt')
    expect(output).not.toContain('gerendert fehlt')
  })

  it('kommt ohne Leisten-Token aus: Dafür gibt es den Rückfall', () => {
    const css = TOKENS.replace(/^ {2}--(?:text-bar[\w-]*|surface-header|surface-statusbar|border-bar): var\([^;]+;/gm, '')
    expect(css).not.toBe(TOKENS)
    const { code, output } = run(css)

    expect(code, output).toBe(0)
  })
})

describe('repair', () => {
  it('hebt die leise Stufe auch für die Leisten an, wenn das Theme dort nichts Eigenes setzt', () => {
    // Der allgemeine Verweis ist kein eigener Wert — so steht er in tokens.css.
    const general = ':root { --text-bar-muted: var(--text-muted); }\n'
    const { css } = run(ALPHA + general + palette('leise'), 'repair', '--schreiben')

    expect(css).not.toContain('--text-muted: 140 140 140;')
    const { code, output } = run(css)
    expect(code, output).toBe(0)
  })

  it('lässt die Leisten weg, wenn das Theme dort einen eigenen Wert hat', () => {
    const before = ALPHA + palette('eigen', '--text-bar-muted: 200 200 200;')

    expect(run(before, 'repair', '--schreiben').css).toBe(before)
  })

  it('nennt ein Theme, das einen eigenen Leistenwert braucht, und repariert die anderen', () => {
    // Heller Inhalt unter dunkler Leiste: Keine einzelne Farbe trägt auf beidem.
    const css = ALPHA + palette('hell', '', '255 255 255') + palette('leise')
    const result = run(css, 'repair', '--schreiben')

    expect(result.code, result.output).toBe(1)
    expect(result.output).toMatch(/hell.*--text-bar-muted/)
    expect(result.css.match(/--text-muted: 140 140 140;/g)).toHaveLength(1)
  })
})
