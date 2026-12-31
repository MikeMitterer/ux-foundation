# @mmit/ux-foundation

Shared UI building blocks for Vue apps: design tokens, styles, icons,
components, composables, and a bridge to Naive UI.

## Contents

- [Install](#install)
- [Use](#use)
- [What's included](#whats-included)
- [Development](#development)
- [License](#license)

---

## Install

```bash
npm install @mmit/ux-foundation
```

Vue and Naive UI are peer dependencies, and both are required: components such
as the info hint and the notification provider use Naive UI. npm installs
missing peer dependencies along with the package.

chart.js is an optional peer dependency. Install it only if you use the charts
from `@mmit/ux-foundation/charts`; the main entry never loads it:

```bash
npm install chart.js
```

[↑ Contents](#contents)

---

## Use

Import the stylesheets you need. Load fonts and tokens before the reset:

```ts
// main.ts
import '@mmit/ux-foundation/styles/fonts.css'
import '@mmit/ux-foundation/styles/tokens.css'
import '@mmit/ux-foundation/styles/reset.css'
```

The components use the package's SCSS helpers, so your app needs `sass` and the
shared module in its Vite configuration. Without this entry the build fails:

```bash
npm install --save-dev sass
```

```ts
// vite.config.ts
css: {
  preprocessorOptions: {
    scss: { additionalData: '@use "@mmit/ux-foundation/styles/shared" as *;\n' },
  },
},
```

The package ships source files, including `.ts`, `.vue`, and `.scss`. Exclude
it from Vite dependency prebundling so Vite can process the Vue files:

```ts
optimizeDeps: { exclude: ['@mmit/ux-foundation'] },
```

The active theme is set on the root element as `data-theme`. `useThemeState`
picks the stored choice or the system default and remembers the user's choice
under your app's storage key. Call `init()` before mounting, so the first frame
already shows the right palette:

```ts
// main.ts
import { useThemeState } from '@mmit/ux-foundation'

useThemeState({ storageKey: 'my-app.theme' }).init()
createApp(App).mount('#app')
```

`useNaiveThemeOverrides` builds the Naive UI overrides from the tokens on the
first frame and rebuilds them on every theme change:

```ts
// App.vue
const { current, isDark } = useThemeState({ storageKey: 'my-app.theme' })
const overrides = useNaiveThemeOverrides(buildNaiveOverrides, current)
// <NConfigProvider :theme="isDark ? darkTheme : null" :theme-overrides="overrides">
```

Wrap your app in `UxNotificationProvider` instead of Naive's provider. It keeps
toasts clear of the top bar. Pass `close-label` in your app's language; Naive
otherwise names the ✕ on every toast “close” for screen readers:

```ts
// App.vue
// <UxNotificationProvider :close-label="t('closeMessage')"> … </UxNotificationProvider>
```

`usePolling` reloads data at an interval. It rests while the tab is hidden,
reloads as soon as the tab is visible again, never starts a load while another
one is running, and stops with its component. Run the first load and any load
outside the interval, such as after a click, through `during`, so polling pauses
until it is done:

```ts
import { usePolling } from '@mmit/ux-foundation'

const { during, busy } = usePolling(load, 30_000)
onMounted(() => during(load))

function refresh(): void {
  if (!busy.value) void during(load)
}
// <UxRefreshButton :label="t('refresh')" @refresh="refresh" />
```

Don't bind `busy` to a button's disabled state, such as the `busy` prop of
`UxRefreshButton`: every reload would disable the button for a moment and take
the keyboard focus away from it.

`load` handles its own errors and needs a timeout: a load that never ends stops
the polling. Pass a function as the third argument to skip reloads while there
is nothing to wait for.

Line charts over time come from the separate `charts` entry. Your app passes the
formatters for values, dates, and percentages, so numbers follow its language
and currency. Colors and font come from the active theme:

```ts
import { UxLineChart, UxRangeSelector } from '@mmit/ux-foundation/charts'
// <UxLineChart :lines="lines" :format-value="money" :format-date="date"
//              :format-percent="percent" percent-axis chart-label="Price history" />
```

Axis ticks fall on day boundaries for daily values and on round times for denser
ones. Timestamps that all sit at midnight UTC count as calendar days, so format
them in UTC. All other values follow local time.

Lines are smoothed by default. Two optional fields change that per line:

```ts
const lines = [{
  id: 'price',
  label: 'Price',
  points, // { x: timestamp in ms, y: value }, oldest first
  straight: true, // connect the points with straight segments
  markLast: true, // draw a dot on the last point, in the colour of the line
}]
```

[↑ Contents](#contents)

---

## What's included

| Source | Contents |
|---|---|
| `src/styles/tokens.css` | Theme palettes, scales, and brand tokens |
| `src/styles/reset.css` | A compact CSS reset |
| `src/styles/fonts.css` | Variable Inter and Space Grotesk fonts |
| `src/styles/_shared.scss` | SCSS functions and mixins; emits no CSS on its own |
| `src/theme/` | Theme IDs and token-based Naive UI overrides |
| `src/icons/` | Navigation icons |
| `src/components/` | App shell, bars, navigation, settings frame, about page, theme and language pickers, progress bar, refresh button, back-to-top button, confirmation dialog, and display helpers |
| `src/charts/` | Line chart and range selector on chart.js, exported from `@mmit/ux-foundation/charts` |
| `src/eslint/` | ESLint rules that keep `localStorage` access behind `safeStorage`, exported from `@mmit/ux-foundation/eslint` |
| `src/composables/` | Theme state, Naive UI overrides that follow the theme, breakpoints, locale detection, storage, notifications, relative time, a minimum display duration for loading states, polling, and a backend reachability check |

See [`src/index.ts`](src/index.ts) for the public JavaScript and TypeScript
exports. Stylesheets are available through the paths shown above.

[↑ Contents](#contents)

---

## Development

The repository includes a showcase app that displays the components and themes
together. The [development guide](docs/development.md) explains how to run it,
check changes and publish the package.

[↑ Contents](#contents)

---

## License

Copyright © 2026 Michael Mitterer. **MangoLila GmbH** is the provider and
licensor.

ux-foundation is licensed under the **[Apache License 2.0](LICENSE)**. It
permits personal and commercial use, changes, redistribution, sale and hosting
without a paid license.

If you redistribute ux-foundation or a changed version, include the license,
keep the copyright and attribution notices, and mark the files you changed. You
do not have to publish your source code. The license grants no rights to names
or trademarks.

The warranty and liability exclusions in Sections 7 and 8 of the license also
apply to consumers, as far as the law permits. Mandatory rights remain
unaffected, including liability for intent, gross negligence, personal injury
and product liability. No additional guarantee is given.

Versions before 0.16.1 remain under the [MIT License](LICENSING.md).

Third-party components retain their own licenses.

Contact: **office@MangoLila.at**.

Details: [LICENSE](LICENSE) · [Provider and consumer declaration](LICENSING.md)
· [Third-party notices](THIRD_PARTY_NOTICES.md)

[↑ Contents](#contents)
