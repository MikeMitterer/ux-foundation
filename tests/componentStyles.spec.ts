/**
 * Wächter: kein eigenes CSS auf einer Naive-Komponente.
 *
 * Übernommen aus StockInfo, wo eine ganze Reihe von Fehlern dieselbe Ursache
 * hatte: eine `class` an einem `N…`-Element, dazu eine scoped-Regel, die
 * Fläche, Farbe oder Größe setzt. Das addiert sich zu dem, was die Bibliothek
 * ohnehin mitbringt — Knöpfe wurden zu groß, ein rotes ✕ verlor seine Farbe,
 * ein Knopf stand höher als die Auswahl daneben.
 *
 * Im Paket wiegt das schwerer als in einer App: Was hier steht, erben alle.
 *
 * **Es gibt eine Sorte Knopf.** Wer die Größe ändern will, nimmt `size`; wer
 * die Bedeutung ändern will, `type`. Was bleibt und hier erlaubt ist: wo ein
 * Element sitzt und wie breit es sein darf (`flex`, `width`, `gap`,
 * `align-*`) — Layout ist Sache der Seite, nicht der Komponente.
 *
 * Gesucht wird im **übersetzten** CSS, nicht im geschriebenen SCSS: Dort steht
 * eine Regel als `&__select` im Block ihrer Eltern oder kommt aus einem Mixin,
 * und ein Textmuster läuft daran vorbei.
 *
 * @vitest-environment node
 */

import { readFileSync } from 'node:fs'
import { relative, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

import { compileString } from 'sass'
import { describe, expect, it } from 'vitest'
import { parse } from 'vue/compiler-sfc'

import { ALIAS_SOURCES } from '../aliases'
import { vueFiles } from './helpers'

/** Was eine Komponentenbibliothek selbst mitbringt — hier also tabu. */
const IHRE_SACHE = [
  'background',
  'border',
  'border-radius',
  'padding',
  'color',
  'font-size',
  'font-weight',
  'min-height',
  'min-width',
  'height',
  'box-shadow',
  'margin',
]

interface Fund {
  datei: string
  klasse: string
  eigenschaften: string[]
}

type Knoten = {
  tag?: string
  props?: { name: string; value?: { content: string }; exp?: { content: string } }[]
  children?: unknown[]
}

/**
 * Alle Klassen, die im Template an einer Naive-Komponente hängen — feste und
 * die als Text in einer gebundenen `:class` stehen.
 */
function klassenAnNaive(knoten: Knoten): string[] {
  const eigene = /^N[A-Z]/.test(knoten.tag ?? '')
    ? (knoten.props ?? []).flatMap((prop) => {
        if (prop.name === 'class') return (prop.value?.content ?? '').split(/\s+/)
        const gebunden = prop.name === 'bind' ? (prop.exp?.content ?? '') : ''
        return [...gebunden.matchAll(/['"`]([\w-]+)['"`]/g)].map((treffer) => treffer[1] ?? '')
      })
    : []
  const kinder = (knoten.children ?? []).flatMap((kind) => klassenAnNaive(kind as Knoten))
  return [...eigene, ...kinder].filter(Boolean)
}

/** Was `vite.config.ts` des Schaufensters jeder Komponente voranstellt. */
const VORSPANN = '@use "@ux/styles/shared" as *;\n@use "@/styles/parts" as *;\n'

/** Übersetzt den Stil einer Komponente so, wie es der Bau tut. */
function css(stil: string, datei: string): string {
  const vorspann = datei.startsWith('showcase/') ? VORSPANN : ''
  return compileString(vorspann + stil, {
    url: pathToFileURL(resolve(process.cwd(), datei)),
    importers: [
      {
        findFileUrl(ziel) {
          const [name = '', ...rest] = ziel.split('/')
          const ordner = ALIAS_SOURCES[name]
          return ordner ? pathToFileURL(resolve(process.cwd(), ordner, ...rest)) : null
        },
      },
    ],
  }).css
}

/** Trifft der Selektor das Element mit der Klasse selbst, nicht etwas darin? */
function trifft(selektor: string, klasse: string): boolean {
  return selektor.split(',').some((teil) => {
    const letztes = teil.trim().split(/[\s>+~]+/).at(-1) ?? ''
    return new RegExp(`\\.${klasse}(?![\\w-])`).test(letztes)
  })
}

/** Sucht Klassen, die an einer Naive-Komponente hängen und eigenes CSS tragen. */
function funde(quelle: string, datei: string): Fund[] {
  const { descriptor } = parse(quelle)
  const klassen = new Set(klassenAnNaive((descriptor.template?.ast ?? {}) as Knoten))
  if (klassen.size === 0) return []

  const regeln = descriptor.styles.flatMap((stil) => [
    ...css(stil.content, datei).matchAll(/([^{}]+)\{([^{}]*)\}/g),
  ])
  return [...klassen].flatMap((klasse) =>
    regeln
      .filter(([, selektor = '']) => trifft(selektor, klasse))
      .map(([, , block = '']) => ({
        datei,
        klasse,
        eigenschaften: IHRE_SACHE.filter((name) =>
          new RegExp(`(?<![\\w-])${name}\\s*:`).test(block),
        ),
      }))
      .filter(({ eigenschaften }) => eigenschaften.length > 0),
  )
}

describe('Eigenes CSS auf Naive-Komponenten', () => {
  it('gibt es nicht — Größe über `size`, Bedeutung über `type`', () => {
    const alle = vueFiles().flatMap((pfad) =>
      funde(readFileSync(pfad, 'utf8'), relative(process.cwd(), pfad)),
    )

    const bericht = alle
      .map((f) => `${f.datei} → .${f.klasse}: ${f.eigenschaften.join(', ')}`)
      .join('\n')

    expect(alle, `Eigenes CSS auf einer Naive-Komponente:\n${bericht}`).toEqual([])
  })

  it.each([
    ['verschachtelt', '.row { &__select { min-width: 10rem; } }'],
    ['aus einem Mixin', '.row { &__select { @include card-surface; } }'],
    ['unter einer Bedingung', '.row__select { @include below(md) { padding: 0; } }'],
    ['neben anderen', '.other, .row__select:hover { color: red; }'],
  ])('erkennt eine Regel, %s', (_art, stil) => {
    const quelle = `<template><div @click="a => b"><NSelect :x="1 > 0" class="row__select" /></div></template><style lang="scss">${stil}</style>`

    expect(funde(quelle, 'showcase/src/views/Probe.vue').map((fund) => fund.klasse)).toEqual(['row__select'])
  })

  it('lässt Lage und Breite durch, ebenso Regeln für den Inhalt', () => {
    const quelle = '<template><NCard class="card" /></template><style lang="scss">.card { width: 10rem; .title { color: red; } }</style>'

    expect(funde(quelle, 'showcase/src/views/Probe.vue')).toEqual([])
  })

  it('findet überhaupt Komponenten — sonst prüft der Wächter nichts', () => {
    const mitNaive = vueFiles().filter((pfad) => /<N[A-Za-z]+/.test(readFileSync(pfad, 'utf8')))

    expect(mitNaive.length).toBeGreaterThan(2)
  })
})
