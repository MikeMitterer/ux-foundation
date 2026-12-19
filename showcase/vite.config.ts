import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

import { resolveAliases } from '../aliases'

/**
 * Konfiguration der Schaufenster-App.
 *
 * Sie liegt bewusst unter `showcase/` und nicht im Wurzelverzeichnis: Das
 * Paket selbst liefert nur `src/` aus (siehe `files` in der package.json). Die
 * App ist Werkzeug, kein Bestandteil der Auslieferung.
 */
export default defineConfig({
  root: fileURLToPath(new URL('.', import.meta.url)),

  plugins: [vue()],

  // Dieselben Zuordnungen wie im Testlauf, aus einer Quelle — siehe dort.
  resolve: { alias: resolveAliases() },

  css: {
    preprocessorOptions: {
      scss: {
        // Mixins und Farb-Helfer stehen in jeder Komponente zur Verfügung,
        // ohne dass jede SFC dieselbe `@use`-Zeile trägt.
        additionalData: '@use "@ux/styles/shared" as *;\n@use "@/styles/parts" as *;\n',
      },
    },
  },

  /*
   * Eigener Port statt der Vite-Vorgabe: Auf 5173 läuft das StockInfo-
   * Dashboard, auf 5175 StockPortfolio. `strictPort` bricht den Start ab,
   * statt still auszuweichen — sonst zeigt der Browser die falsche App und man
   * sucht den Fehler in der Anwendung.
   *
   * Gebaut wird das Schaufenster nicht: Es ist Werkzeug, kein Teil der
   * Auslieferung, und läuft nur über `make dev`.
   */
  server: { port: 5177, strictPort: true },
})
