#!/usr/bin/env node
/**
 * Prüft das gepackte Paket so, wie es eine App auf einem fremden Rechner bekommt.
 *
 * Legt ein leeres Projekt in einem temporären Ordner an, installiert dort den
 * Tarball aus `make build` über npm (samt seiner Abhängigkeiten aus der Registry)
 * und baut eine kleine App mit Vite, die jeden öffentlichen Export und jedes
 * Stylesheet importiert. Scheitert der Bau, scheitert auch eine echte App: etwa
 * an einer Datei, die `files` nicht mitliefert, oder an einem kaputten `exports`.
 * Danach lädt Node den ESLint-Baustein, wie eine `eslint.config.js` es tut.
 *
 * Die Werkzeuge der App (Vite, das Vue-Plugin, Sass) kommen in den
 * Versionsbereichen aus den devDependencies dieses Repos; eine zweite Liste gibt
 * es nicht. Vue und Naive UI installiert die App nicht selbst: Beide sind feste
 * Peer-Dependencies, npm holt sie mit dem Paket. Fehlt eine davon in den
 * peerDependencies oder gilt sie dort als optional, scheitert der Bau hier.
 *
 * chart.js ist dagegen eine **optionale** Peer-Dependency, npm installiert sie
 * nicht mit. Der erste Bau läuft deshalb ohne chart.js: Lädt der Haupteinstieg
 * es doch, scheitert er hier. Erst danach kommt chart.js dazu, und ein zweiter
 * Bau importiert auch den Einstieg `charts`.
 */

import { spawnSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, join, resolve } from 'node:path'

const USAGE = `Aufruf: node scripts/build-check.mjs [TARBALL]

Installiert das gebaute Paket in ein leeres Projekt und baut damit eine App,
wie es ein Nutzer ohne Klon dieses Repos tut. Ohne TARBALL nimmt es den
einzigen Tarball in dist/.

Optionen
  -h, --help   Diese Hilfe anzeigen

Hinweise
  Paket bauen und prüfen   make build && make build-check
  Bestimmten Tarball       node scripts/build-check.mjs dist/paket-1.0.0.tgz`

const APP_TOOLS = ['vite', '@vitejs/plugin-vue', 'sass']

/** Bricht die Prüfung ab; der temporäre Ordner wird trotzdem entfernt. */
function fail(message) {
  throw new Error(message)
}

/** Führt einen Befehl im Testprojekt aus; die Ausgabe erscheint nur, wenn er scheitert. */
function run(cwd, command, args) {
  const result = spawnSync(command, args, { cwd, encoding: 'utf8' })
  if (result.status !== 0) {
    process.stderr.write(result.stdout ?? '')
    process.stderr.write(result.stderr ?? '')
    fail(`${basename(command)} ${args[0]} scheitert im Testprojekt, Ausgabe siehe oben`)
  }
}

function findTarball(argument) {
  if (argument) return resolve(argument)
  const tarballs = (() => {
    try {
      return readdirSync('dist').filter((name) => name.endsWith('.tgz'))
    } catch {
      return []
    }
  })()
  if (tarballs.length !== 1) {
    fail(`dist/ enthält ${tarballs.length} Tarballs statt einem: make build`)
  }
  return resolve('dist', tarballs[0])
}

/**
 * Der Einstieg der Prüf-App.
 *
 * @param packageName Name des Pakets.
 * @param withCharts Auch den Einstieg `charts` importieren (braucht chart.js).
 */
function mainSource(packageName, withCharts) {
  const { exports } = JSON.parse(readFileSync('package.json', 'utf8'))
  const stylesheets = Object.keys(exports)
    .filter((entry) => entry.endsWith('.css'))
    .map((entry) => `import '${packageName}${entry.slice(1)}'`)
  return [
    ...stylesheets,
    `import * as foundation from '${packageName}'`,
    'console.log(Object.keys(foundation))',
    ...(withCharts
      ? [`import * as charts from '${packageName}/charts'`, 'console.log(Object.keys(charts))']
      : []),
    '',
  ].join('\n')
}

function appFiles(packageName) {
  return {
    'package.json': JSON.stringify({ name: 'build-check-app', private: true, type: 'module' }),
    'index.html': '<script type="module" src="/main.js"></script>\n',
    'main.js': mainSource(packageName, false),
    // Wie in der README beschrieben: SCSS-Helfer in jede Komponente, kein Vorbündeln.
    'vite.config.mjs': `import vue from '@vitejs/plugin-vue'
export default {
  plugins: [vue()],
  css: { preprocessorOptions: { scss: { additionalData: '@use "${packageName}/styles/shared" as *;\\n' } } },
  optimizeDeps: { exclude: ['${packageName}'] },
  logLevel: 'warn',
}
`,
  }
}

function main(args) {
  if (args.includes('-h') || args.includes('--help')) {
    console.log(USAGE)
    return
  }
  const tarball = findTarball(args[0])
  const { name, devDependencies } = JSON.parse(readFileSync('package.json', 'utf8'))
  const tools = APP_TOOLS.map((tool) => `${tool}@${devDependencies[tool]}`)

  const app = mkdtempSync(join(tmpdir(), 'build-check-'))
  try {
    for (const [file, content] of Object.entries(appFiles(name))) {
      writeFileSync(join(app, file), content)
    }
    run(app, 'npm', ['install', '--no-audit', '--no-fund', '--loglevel=error', tarball, ...tools])
    console.log(`  ✓ ${name} in ein leeres Projekt installiert`)
    run(app, join(app, 'node_modules', '.bin', 'vite'), ['build'])
    console.log('  ✓ App mit Haupteinstieg und Stylesheets gebaut, ohne chart.js (Vite)')
    run(app, 'npm', [
      'install',
      '--no-audit',
      '--no-fund',
      '--loglevel=error',
      `chart.js@${devDependencies['chart.js']}`,
    ])
    writeFileSync(join(app, 'main.js'), mainSource(name, true))
    run(app, join(app, 'node_modules', '.bin', 'vite'), ['build'])
    console.log(`  ✓ ${name}/charts mit chart.js gebaut (Vite)`)
    run(app, process.execPath, ['--input-type=module', '-e', `await import('${name}/eslint')`])
    console.log(`  ✓ ${name}/eslint lädt in Node`)
  } finally {
    rmSync(app, { recursive: true, force: true })
  }
}

try {
  main(process.argv.slice(2))
} catch (error) {
  console.error(`  ✗ ${error.message}`)
  process.exitCode = 1
}
