/**
 * Englischer Message-Katalog des Schaufensters.
 *
 * Die Struktur gibt `de.ts` vor — `MessageSchema` erzwingt dieselben Gruppen
 * und Schlüssel. Fehlt einer, ist `make typecheck` rot und nicht erst der
 * Browser. Was der Typ nicht sieht, prüft `tests/showcaseMessages.spec.ts`:
 * Platzhalter, Klammeraffen, leere Einträge.
 *
 * **Britisches Englisch**, nicht amerikanisches: Naive UI bekommt aus demselben
 * Grund `enGB` — ein Datum als `08/11/2026` ist für alle außer den USA eine
 * Falle. Wer die Schreibweise mischt, macht aus einer Entscheidung einen
 * Zufall, also hier „colour", „behaviour", „centred".
 */
import type { MessageSchema } from './de'

export const en: MessageSchema = {
  app: {
    title: 'UX-Foundation',
    documentTitle: 'UX-Foundation — Showcase',
    brandLead: 'UX',
    brandAccent: 'Foundation',
    intro:
      'Everything on this page comes from the package, not from the app. Switch the coat of paint and the same building blocks appear in every theme — that is what this page is for.',
    closeToast: 'Close message',
    toTop: 'Back to top',
  },

  areas: {
    basics: 'Basics',
    components: 'Components',
    behaviour: 'Behaviour',
  },

  nav: {
    themes: 'Themes',
    tokens: 'Colour tokens',
    scales: 'Scales',
    typography: 'Type',
    icons: 'Icons',
    components: 'Naive UI',
    own: 'Own',
    mobile: 'Mobile',
    patterns: 'Behaviour',
  },

  themes: {
    heading: 'Themes',
    hint: '{count} palettes. The coat of paint hangs on `data-theme` at the root element; the choice stays in the browser. The same name means the same colour in every app — otherwise the name is worth nothing.',
    active: 'active',
    switchLabel: 'Choose theme',
  },

  locale: {
    switchLabel: 'Choose language',
  },

  tokens: {
    heading: 'Colour tokens',
    hint: 'Values are RGB triples without a function (`10 10 10`), used as `rgb(var(--name))`. Only that way can opacity be added afterwards.',
    surfaces: 'Surfaces',
    text: 'Text',
    borders: 'Borders',
    accent: 'Accent',
    status: 'Status',
    assets: 'Categories',
    brand: 'Brand',
    bars: 'Bars',
    barText: 'Text on bars — contrast against the status bar colour',
    contrastAgainstCard: 'Contrast against the card surface',
    themeIndependent: 'theme-independent — does not change with the coat of paint',
  },

  scales: {
    heading: 'Scales',
    hint: 'No loose numbers in the styles. Anyone who needs a size that is not here has usually invented one step too many.',
    space: 'Spacing',
    radius: 'Radii',
    fontSizes: 'Font sizes',
    shadows: 'Shadows',
    shadowsHint:
      'Two steps. On a light ground the soft shadow carries, on a dark one the hairline light edge — there a shadow can only darken, and the surface is nearly black already. To check, switch the theme: both boxes have to read as “above” in every one.',
    shadowToast: 'Toast, message, menu, hint',
    shadowDialog: 'Dialog',
  },

  typography: {
    heading: 'Type',
    hint: 'Two families with clearly separated roles — no more. Numbers never change family, otherwise the column wanders.',
    ui: 'Interface, body text, all numbers',
    display: 'Wordmark, page titles, section headings',
    roles: 'Sizes and weights',
    role: 'Role',
    size: 'Size',
    weight: 'Weight',
    note: 'Other',
    roleWordmark: 'Wordmark',
    roleNavItem: 'Menu item, tab',
    roleCardTitle: 'Card title, field label',
    roleSectionLabel: 'Section heading',
    roleTableCell: 'Table cell',
    roleKpiValue: 'Metric value',
    noteWordmark: 'slightly negative tracking',
    noteNavItem: 'no capitals',
    noteSectionLabel: 'capitals, +0.025em',
    noteTableCell: 'numbers tabular-nums',
    sample: 'The quick brown fox jumps over the lazy dog — 1234567890',
    glyphSample: 'Ag',
    tabularSample: 'Tabular figures',
    tabularHint:
      'Numbers that carry meaning are set in `tabular-nums` and aligned right. Without that the digits jump on every refresh.',
  },

  icons: {
    heading: 'Icons',
    hint: 'One drawing style for everything: line icons, `currentColor`, stroke width 2, round caps. Recurring menu items carry the same icon across every app.',
    settingsNote:
      'For settings explicitly no cog. It already sits in every browser and system menu and says “something technical”; the sliders say “this is where you set values”.',
  },

  components: {
    heading: 'Components',
    hint: 'Naive UI, coloured through the bridge from the tokens. Without it the table, the dialogs and the input fields would run alongside the rest in colours of their own.',
    buttons: 'Buttons',
    inputs: 'Inputs',
    feedback: 'Feedback',
    table: 'Table',
    openDialog: 'Open dialog',
    dialogTitle: 'Example dialog',
    dialogBody:
      'Dialogs come from Naive UI and inherit their colours from the same tokens as the rest of the page.',
    confirm: 'Confirm',
    cancel: 'Cancel',
    tertiary: 'Tertiary',
    success: 'Success',
    warning: 'Warning',
    error: 'Error',
    inputPlaceholder: 'Enter text',
    numberLabel: 'Example number',
    selectLabel: 'Example select',
    switchLabel: 'Example switch',
    optionAlpha: 'Alpha',
    optionBeta: 'Beta',
    tagOk: 'OK',
    /*
     * „Near", nicht „Close": Auf einem knopfähnlichen Etikett liest sich
     * „Close" zuerst als Verb — schließen. Gemeint ist die mittlere Stufe der
     * Reihe ok/near/out, und der Token daneben heißt `--status-near`.
     */
    tagNear: 'Near',
    tagOut: 'Out of range',
    alertTitle: 'Note',
    alertBody: 'The colours come from the same tokens as the rest of the page.',
  },

  table: {
    symbol: 'Symbol',
    name: 'Name',
    value: 'Value',
    change: 'Change',
  },

  demo: {
    refresh: 'Refresh',
    dashboard: 'Dashboard',
    instruments: 'Instruments',
    settings: 'Settings',
    fx: 'FX',
  },

  mobile: {
    heading: 'Mobile behaviour of the topbar',
    hint: 'Three real windows, not shrunken replicas: media queries follow the window, and an iframe has one of its own. A thumbnail would show the rules of the full width and prove the opposite.',
    phone: 'Phone — icons only, no wordmark',
    small: 'below md — icons, wordmark back again',
    desktop: 'from md — labels visible',
    ruleLabels:
      'Below md the label goes, not the menu item. Four icons fit on any phone.',
    ruleWordmark: 'Below sm the wordmark goes as well; the badge stays.',
    ruleHamburger:
      'No hamburger. It only becomes necessary once the items no longer fit in one line even as icons — and that usually means too much sits in the main menu.',
    ruleA11y:
      'The label disappears visibly only. For assistive technology it stays — an icon without a name is a button without a name.',
  },

  index: {
    label: 'In this section',
  },

  own: {
    heading: 'Own components',
    hint: 'What this package brings itself. Some of it is on screen right now, such as the bar at the top and the status bar at the bottom.',
    inlineHeading: 'Inline editing',
    inlineHint:
      'At rest the value looks like text; an input field per cell would cover the table in borders. A click turns it into a field, Enter or clicking away commits, Escape discards. The target carries a pale cross on the left for clearing it — the holding does not, because there an empty field means nothing. The correction shows values that merely clicking into the cell must not change: negative, more precise than displayed, and not set.',
    units: 'Holding',
    target: 'Target %',
    targetSum: 'Sum of targets',
    correction: 'Correction %',
    inlineLocked: 'Lock cells',
    edit: 'Edit',
    clear: 'Clear',
    navHeading: 'Menu item',
    navHint:
      'UxNavItem — icon and label, below it the underline on the active item. A coloured box would compete with the cards underneath, an underline does not. Navigation does not happen here: one app has a router, the next one hash tabs — the address comes in, the event goes out.',
    navResize:
      'Drag the window below 768 px: the label goes, the item stays. For screen readers it remains — an icon without a name is a button without a name.',
    hintHeading: 'Explanation at the term',
    hintHint:
      'UxInfoHint — two or three sentences where the question arises. Anyone who reads a term and pauses is not going to look for a help page. A hint holds up to two links in one line: on the left the background, on the right the setting. Both are real addresses from the app — the package knows neither routes nor catalogue. Several equal paths read better as a short list: structured content comes in through the slot, and `text` is then only the name of the trigger. With the keyboard, focus opens the hint, Tab leads into its links, and Escape closes it. On the phone, a tap opens it, even when the trigger is a link. The three question marks below sit left, center, and right: on the phone the hint moves into view and its arrow stays on the question mark.',
    hintTerm: 'Investment reserve',
    hintText:
      'The share deliberately left uninvested — a buffer for buying more later. It does not count as a position when rebalancing.',
    hintMore: 'More on this →',
    hintSetting: 'To the setting →',
    hintInfoTerm: 'Prices as of 26 Dec 2026, 14:02',
    hintInfoText: 'Prices come from the exchange and are fetched every 15 minutes.',
    hintListTerm: 'Setup code',
    hintListName: 'Where do I find the setup code?',
    hintListIntro: 'The code is in the app’s log, on the line “setup code: …”.',
    hintListUnraidLabel: 'Unraid:',
    hintListUnraid: '“Docker” tab, click the app’s icon, choose “Logs”.',
    hintListDockerLabel: 'Docker:',
    hintListDocker: 'docker logs with the name of the container.',
    hintListOutro: 'Every restart creates a new code.',
    caretHeading: 'Caret for expandable things',
    caretHint:
      'UxCaret — a shape instead of a character. The ⌄ (U+2304) used before sits low in its em square: the box is centred, the character inside clings to the bottom — and turned by 180° it tips upwards. A fixed optical correction therefore only ever fits one of the two states. The path here lies symmetrically around the centre of the box, so the rotation does not move it.',
    caretFlip: 'flip — closed points down, open points up: “something opens here”',
    caretTurn: 'turn — open points down, closed to the side: “something hangs underneath”',
    caretToggle: 'Toggle',
    caretSizes:
      'Two steps: sm and md. The places it was found in had four different sizes that nobody had decided on.',
    barsHeading: 'Topbar and status bar',
    topbarNote:
      'The bar at the top is UxTopbar: badge with a fixed brand gradient, wordmark as HTML text in --font-display, and on the right only what is not navigation.',
    statusbarNote:
      'The bar at the bottom is UxStatusBar: on the left the origin and state of the data, on the right the technical state. The dot is clickable — anyone who sees a red light wants to know why.',
    statusbarBareNote:
      'Below it, the same status bar with only the app name: whatever is missing drops out together with its separator — no orphaned dot, no empty link. The second bar shows the state of the other end: each state has its own shape, not only a colour. The third has a lot to say: below 640 px it wraps; with the switch on it stays on one line, and the portfolio name ends in “…”.',
    statusbarSingleLine: 'One line on the phone',
    statusbarLongContext: 'Retirement and reserves (EUR), 24 positions',
    statusbarFailures: '2 missing',
    statusbarSlot: 'offline',
    settingsHeading: 'Settings frame',
    settingsHint:
      'UxSettingsTabs — tabs on the desktop, a select below 768 px. Both control the same value, and each tab’s content comes through its slot. Here the last tab is set apart. Switch the language: the line under the active tab moves along instead of staying beside it. For the keyboard the bar is a single stop; arrow keys, Home and End switch tabs. Tabs of your own inside the content stay visible on the phone.',
    settingsNarrow: 'Little room: the tabs scroll',
    settingsSelect: 'Settings section',
    settingsTabAppearance: 'Appearance',
    settingsTabLanguage: 'Language',
    settingsTabNotifications: 'Notifications',
    settingsTabAbout: 'About',
    settingsInnerColors: 'Colours',
    settingsInnerFonts: 'Fonts',
    settingsBody: 'Content of the “{tab}” tab.',
    progressHeading: 'Progress bar',
    progressHint:
      'UxTopProgress — a thin bar at the very top, above the topbar. With a percentage it fills up, without one it runs across. The short fetch takes 60 ms: with the minimum duration the bar stays for 200 ms, without it it only flickers. With reduced motion turned on in the system, the bar stands still.',
    progressLabel: 'Loading data',
    progressShort: 'Short fetch',
    progressMeasured: 'Fetch with progress',
    progressOpen: 'Start fetch without progress',
    progressStop: 'Stop fetch',
    progressMinimum: 'Minimum duration',
    languageHeading: 'Language picker',
    languageHint:
      'UxLanguagePicker — the languages as a group, the active one highlighted and marked as selected for screen readers. Wired for real: a click switches the whole showcase, like the switcher in the topbar. Each language appears under its own name.',
  },

  patterns: {
    heading: 'Behaviour',
    hint: 'The interesting rule sits in the toast: a message describes a state, not an event. Toggle it and watch — it goes by itself as soon as the cause is gone.',
    quotesMissingTitle: 'Quotes missing',
    quotesMissingBody: '{count} quotes could not be loaded.',
    targetsTitle: 'Targets above 100 %',
    targetsBody:
      'The target shares add up to more than 100 %. As long as that holds, the suggestions do not add up either.',
    missingCount: 'Count',
    seconds: 'Display duration',
    secondsZero: 'stays put',
    secondsCount: 'fades after {n} s',
    closesIn: 'closes in {n} s',
    reset: 'Reset every state',
    ruleState:
      'The toast appears when the state occurs and disappears as soon as the cause is fixed.',
    ruleContent:
      'If the text changes while the state holds, only the text is updated — no new toast on every keystroke.',
    ruleDismiss:
      'Dismissed stays dismissed as long as the state lasts. If it returns, it reports again.',
    ruleZero:
      'A display duration of 0 means: leave it standing. Errors stay anyway until they are dismissed.',
    ruleProgress:
      'The remaining time runs as a bar along the bottom edge, not as text — that saves a line and distracts less. For assistive technology it stays on as a label on the bar.',
    ruleStack:
      'Three at once is the maximum — when a fourth arrives, the oldest gives way. If its state still holds, it returns as soon as there is room: three out of five are showing, and the other two move up as you close them.',
    stackTitle: 'Message {n}',
    stackBody: 'Number {n} of {max} — triggered in a staggered way so the shifting becomes visible.',
    stackTrigger: '{n} messages one after another',
    stackHint:
      'Two things are only visible in a stack: where the first message opens — below the controls of the topbar, not on top of them — and what happens when more states hold than there is room for. Five against a maximum of three is deliberately too many.',
  },

  status: {
    poweredBy: 'powered by',
    context: 'Example portfolio, 6 positions',
    quotes: 'Quotes just now',
    version: 'v0.1.0',
    about: 'About',
    repository: 'Source code on GitHub',
  },

  confirm: {
    heading: 'Confirmation',
    hint: 'UxConfirmDialog — before an action that cannot be undone. The button names the action and is red when something is destroyed. After opening, focus is on “Cancel”: pressing Enter cancels. Escape and a click outside do too. Confirming runs for 1.5 s; nothing closes meanwhile. “Restore backup” enables the button only once the box is ticked. You can cancel even if the box is unchecked.',
    openDelete: 'Delete security …',
    openExport: 'Start export …',
    openRestore: 'Restore backup …',
    deleteTitle: 'Delete security?',
    deleteText: 'The security and its price history will be removed. This cannot be undone.',
    deleteVerb: 'Delete',
    exportTitle: 'Start export?',
    exportText: 'The data will be sent to the service. This takes a moment.',
    exportVerb: 'Export',
    restoreTitle: 'Restore backup?',
    restoreText: 'The backup does not match the current sources. Today’s data will be overwritten.',
    restoreAccept: 'Restore anyway',
    restoreVerb: 'Restore',
    cancel: 'Cancel',
    outcome_confirmed: 'Done.',
    outcome_cancelled: 'Cancelled.',
  },

  about: {
    heading: '“About” page',
    hint: 'UxAboutPanel — text and links on the left, the provider with logo, address, and website on the right. Two columns from 768 px, stacked below. The switch removes the provider: the right column and its line go with it. Switch the theme: the logo has a light and a dark version.',
    withProvider: 'With provider',
    title: 'About this app',
    intro: 'An example text, as an app would put it here: what it is for and what it does not do.',
    data: 'The links below lead to real files in this repository; the address is made up.',
    license: 'Licence (Apache 2.0)',
    readme: 'README',
    providerName: 'Example Ltd',
    providerStreet: '1 Sample Street',
    providerCity: '1010 Vienna, Austria',
    website: 'To the repository',
  },

  backToTop: {
    heading: 'Back to top',
    hint: 'UxBackToTop — bottom right once the page has scrolled one window height. Inside UxAppShell it sits above the status bar by itself. It scrolls smoothly to the top, without animation when motion is reduced, and moves focus to the start of the content. Down here it is already showing: click it, or reach it with Tab and press Enter.',
  },

  backend: {
    heading: 'Reachability',
    hint: 'useBackendHealth — polls a backend, aborts a hanging check after the timeout, rests while the tab is hidden, and backs off after failures. Switch off: the status bar below turns red and exactly one sticky toast with “Check again” appears. Switch on: at the next check the toast goes by itself, and the counter shows the reported recovery.',
    reachable: 'Backend reachable',
    checkNow: 'Check now',
    stateLabel: 'State',
    versionLabel: 'Version',
    reloadsLabel: 'Reloaded after recovery',
    state_unknown: 'unknown',
    state_checking: 'checking',
    state_online: 'reachable',
    state_offline: 'unreachable',
    downTitle: 'Backend unreachable',
    downText: 'The data may be out of date. As soon as the backend responds again, this message disappears.',
    retry: 'Check again',
    closesIn: 'closes in {n} s',
  },

  refresh: {
    heading: 'Refresh button',
    hint: 'UxRefreshButton — for the topbar. On narrow screens the label goes by itself; with icon-only the icon stands alone at every width. The tooltip still says what the button does. While a fetch is running, it is disabled.',
    label: 'Refresh all',
    iconOnly: 'Icon only',
    busy: 'Fetch running',
    clicks: 'Triggered',
  },

  polling: {
    heading: 'Polling',
    hint: 'usePolling — reloads at a fixed interval, here every three seconds. Turn “Slow backend” on: a load takes longer than the interval, yet only one ever runs. “Load now” pauses the polling until it is done. Switch to another tab and come back: the counter rests meanwhile, then a load starts at once.',
    active: 'Reload at an interval',
    slow: 'Slow backend',
    loadNow: 'Load now',
    stateLabel: 'State',
    stateLoading: 'loading',
    stateIdle: 'waiting',
    loadsLabel: 'Loads',
  },

  charts: {
    heading: 'Charts',
    hint: 'UxLineChart and UxRangeSelector from the package’s separate “charts” entry — chart.js is an optional peer dependency there, and the main entry never loads it. At the top a price history: amounts on the left, the same span on the right as change since the start; the switches connect the points with straight segments and mark the last one. In the middle, three lines with different weights: measured bold, backtest faint, reference index dashed. At the bottom, few values: each day appears once on the axis, a single price shows as a dot, and the intraday view uses round times. Switch the theme: the colours follow.',
    rangeLabel: 'Period',
    range1m: '1 M',
    range3m: '3 M',
    range1y: '1 Y',
    rangemax: 'Max',
    price: 'Price',
    priceAria: 'Price history of the example security',
    sinceStart: 'since start',
    straight: 'Straight line',
    markLast: 'Mark last point',
    measured: 'Measured',
    backtest: 'Backtest',
    reference: 'Reference index',
    onlyMeasured: 'Measured only',
    valueAria: 'Value history of the example portfolio with backtest and reference index',
    fewLabel: 'Number of values',
    few_one: '1 price',
    few_two: '2 days',
    few_three: '3 days',
    few_intraday: 'Intraday',
    fewAria: 'Price history of the example security with few values',
  },

}
