/**
 * Deutscher Message-Katalog — Source of Truth für die Key-Struktur.
 *
 * Deutsch ist die Basissprache, `en.ts` zieht nach. Diese Datei entscheidet,
 * welche Schlüssel es gibt; der abgeleitete Typ `MessageSchema` unten hält die
 * Übersetzung daran fest.
 *
 * Basissprache heißt **nicht** Rückfall-Sprache: Womit die App startet, wenn
 * der Browser keine der geführten Sprachen führt, steht als `FALLBACK_LOCALE`
 * in `index.ts` — und das ist Englisch.
 */
export const de = {
  app: {
    title: 'UX-Foundation',
    documentTitle: 'UX-Foundation — Schaufenster',
    brandLead: 'UX',
    brandAccent: 'Foundation',
    intro:
      'Alles auf dieser Seite kommt aus dem Paket und nicht aus der App. Wer den Anstrich wechselt, sieht dieselben Bausteine in jedem Theme — genau dafür ist die Seite da.',
    closeToast: 'Meldung schließen',
    toTop: 'Zum Seitenanfang',
  },

  areas: {
    basics: 'Grundlagen',
    components: 'Komponenten',
    behaviour: 'Verhalten',
  },

  nav: {
    themes: 'Themes',
    tokens: 'Farb-Token',
    scales: 'Skalen',
    typography: 'Schrift',
    icons: 'Symbole',
    components: 'Naive UI',
    own: 'Eigene',
    mobile: 'Mobil',
    patterns: 'Verhalten',
  },

  themes: {
    heading: 'Themes',
    /*
     * Die Zahl kommt aus `THEME_IDS`, sie steht nicht im Text: Ein Katalog, der
     * „Dreizehn Paletten" behauptet, ist beim vierzehnten falsch — und dann
     * gleich in beiden Sprachen.
     */
    hint: '{count} Paletten. Der Anstrich hängt an `data-theme` am Wurzelelement; die Wahl bleibt im Browser gespeichert. Gleicher Name heißt in jeder App dieselbe Farbe — sonst hat der Name keinen Wert.',
    active: 'aktiv',
    switchLabel: 'Theme wählen',
  },

  /*
   * Nur die Beschriftung des Umschalters. Die Kennungen daneben — `DE`, `EN` —
   * stehen nirgends als Text: Sie entstehen aus `LOCALE_IDS` in Großbuchstaben.
   * Ein Kürzel wird nicht übersetzt und heißt in jeder Oberfläche gleich.
   */
  locale: {
    switchLabel: 'Sprache wählen',
  },

  tokens: {
    heading: 'Farb-Token',
    hint: 'Werte stehen als RGB-Tripel ohne Funktion (`10 10 10`), verwendet als `rgb(var(--name))`. Nur so lässt sich Deckkraft nachträglich anlegen.',
    surfaces: 'Flächen',
    text: 'Text',
    borders: 'Ränder',
    accent: 'Akzent',
    status: 'Status',
    assets: 'Kategorien',
    brand: 'Marke',
    bars: 'Leisten',
    barText: 'Text auf Leisten — Kontrast gegen die Farbe der Statuszeile',
    contrastAgainstCard: 'Kontrast gegen die Kartenfläche',
    themeIndependent: 'themeunabhängig — ändert sich mit dem Anstrich nicht',
  },

  scales: {
    heading: 'Skalen',
    hint: 'Keine losen Zahlen im Stil. Wer eine Größe braucht, die es hier nicht gibt, hat meistens eine Stufe zu viel erfunden.',
    space: 'Abstände',
    radius: 'Radien',
    fontSizes: 'Schriftgrößen',
    shadows: 'Schatten',
    shadowsHint:
      'Zwei Stufen. Auf hellem Grund trägt der weiche Schatten, auf dunklem die haarfeine helle Kante — dort kann ein Schatten nur abdunkeln, und die Fläche ist schon fast schwarz. Zum Prüfen das Theme wechseln: Beide Kästen müssen in jedem Theme als „darüber" zu lesen sein.',
    shadowToast: 'Toast, Meldung, Menü, Hinweis',
    shadowDialog: 'Dialog',
  },

  typography: {
    heading: 'Schrift',
    hint: 'Zwei Familien mit klar getrennten Rollen — mehr nicht. Zahlen wechseln nie die Familie, sonst wandert die Spalte.',
    ui: 'Oberfläche, Fließtext, alle Zahlen',
    display: 'Wortmarke, Seitentitel, Abschnittsüberschriften',
    roles: 'Größen und Gewichte',
    role: 'Rolle',
    size: 'Größe',
    weight: 'Gewicht',
    note: 'Sonstiges',
    /*
     * Die Rollen-Tabelle. Sie stand einmal als Konstante im Template und war
     * damit halb übersetzt: Kopfzeile aus dem Katalog, Inhalt fest verdrahtet
     * deutsch. Größe und Gewicht bleiben dort — das sind Werte, keine Texte.
     */
    roleWordmark: 'Wortmarke',
    roleNavItem: 'Menüpunkt, Reiter',
    roleCardTitle: 'Kartentitel, Feldbeschriftung',
    roleSectionLabel: 'Abschnittsüberschrift',
    roleTableCell: 'Tabellenzelle',
    roleKpiValue: 'Wert einer Kennzahl',
    noteWordmark: 'leicht negative Laufweite',
    noteNavItem: 'keine Großbuchstaben',
    noteSectionLabel: 'Großbuchstaben, +0.025em',
    noteTableCell: 'Zahlen tabular-nums',
    sample: 'Fast jeder Wunsch bringt Verzicht mit sich — 1234567890',
    /* Probeglyphen der Textfarben-Kachel — „Ag" zeigt Ober- und Unterlänge. */
    glyphSample: 'Ag',
    tabularSample: 'Tabellenziffern',
    tabularHint:
      'Zahlen mit Bedeutung tragen `tabular-nums` und stehen rechtsbündig. Ohne das springen die Ziffern beim Aktualisieren.',
  },

  icons: {
    heading: 'Symbole',
    hint: 'Ein Zeichenstil für alles: Strichsymbole, `currentColor`, Strichstärke 2, runde Enden. Wiederkehrende Menüpunkte tragen über alle Apps dasselbe Symbol.',
    settingsNote:
      'Für die Einstellungen ausdrücklich kein Zahnrad. Das steckt schon in jedem Browser- und Systemmenü und sagt „irgendetwas technisches"; die Schieberegler sagen „hier stellt man Werte ein".',
  },

  components: {
    heading: 'Komponenten',
    hint: 'Naive UI, eingefärbt über die Brücke aus den Token. Ohne sie liefen Tabelle, Dialoge und Eingabefelder farblich neben dem Rest her.',
    buttons: 'Knöpfe',
    inputs: 'Eingaben',
    feedback: 'Rückmeldung',
    table: 'Tabelle',
    openDialog: 'Dialog öffnen',
    dialogTitle: 'Beispiel-Dialog',
    dialogBody:
      'Dialoge kommen aus Naive UI und erben ihre Farben aus denselben Token wie der Rest der Seite.',
    confirm: 'Bestätigen',
    cancel: 'Abbrechen',
    tertiary: 'Tertiär',
    success: 'Erfolg',
    warning: 'Warnung',
    error: 'Fehler',
    inputPlaceholder: 'Text eingeben',
    numberLabel: 'Beispielzahl',
    selectLabel: 'Beispielauswahl',
    switchLabel: 'Beispielschalter',
    /*
     * Platzhalter für die Auswahlliste. Auch sie stehen im Katalog: „Alpha"
     * schreibt sich in beiden Sprachen gleich, aber das ist ein Zufall des
     * Wortes und keine Regel — die Ausnahme wäre die Stelle, an der beim
     * nächsten Mal wieder ein deutsches Wort im Template landet.
     */
    optionAlpha: 'Alpha',
    optionBeta: 'Beta',
    tagOk: 'OK',
    tagNear: 'Knapp',
    tagOut: 'Außerhalb',
    alertTitle: 'Hinweis',
    alertBody: 'Die Farben stammen aus denselben Token wie der Rest der Seite.',
  },

  table: {
    symbol: 'Symbol',
    name: 'Name',
    value: 'Wert',
    change: 'Veränderung',
  },

  demo: {
    refresh: 'Aktualisieren',
    dashboard: 'Übersicht',
    instruments: 'Papiere',
    settings: 'Einstellungen',
    fx: 'Devisen',
  },

  mobile: {
    heading: 'Mobil-Verhalten der Kopfzeile',
    /*
     * Ohne Klammeraffen formuliert: vue-i18n liest ihn als Marker für eine
     * verknüpfte Nachricht und bricht beim Kompilieren ab — sichtbar nur im
     * Browser, nicht im Build.
     */
    hint: 'Drei echte Fenster, keine verkleinerten Nachbauten: Media-Abfragen richten sich nach dem Fenster, und ein iframe hat ein eigenes. Eine Miniatur zeigte die Regeln der vollen Breite und bewiese damit das Gegenteil.',
    phone: 'Telefon — nur Symbole, keine Wortmarke',
    small: 'unter md — Symbole, Wortmarke wieder da',
    desktop: 'ab md — Beschriftungen sichtbar',
    ruleLabels:
      'Unterhalb md fällt die Beschriftung weg, nicht der Menüpunkt. Vier Symbole passen auf jedes Telefon.',
    ruleWordmark: 'Unterhalb sm fällt zusätzlich die Wortmarke; die Plakette bleibt.',
    ruleHamburger:
      'Kein Hamburger. Er wird erst nötig, wenn die Punkte auch als Symbole nicht mehr in eine Zeile passen — das ist meist ein Zeichen, dass zu viel im Hauptmenü steht.',
    ruleA11y:
      'Die Beschriftung verschwindet nur sichtbar. Für Hilfstechnik bleibt sie stehen — ein Symbol ohne Namen ist ein Knopf ohne Namen.',
  },

  index: {
    label: 'In diesem Abschnitt',
  },

  own: {
    heading: 'Eigene Komponenten',
    hint: 'Was dieses Paket selbst mitbringt. Einiges davon steht gerade auf dem Bildschirm, etwa die Kopfzeile oben und die Statuszeile unten.',
    inlineHeading: 'Inline-Editing',
    inlineHint:
      'Im Ruhezustand sieht der Wert wie Text aus; ein Eingabefeld je Zelle würde die Tabelle mit Rahmen überziehen. Klick macht daraus ein Feld, Enter oder Wegklicken übernimmt, Escape verwirft. Beim Ziel liegt links ein blasses Kreuz zum Leeren — beim Bestand nicht, dort bedeutet leer nichts. Die Korrektur zeigt Werte, die bloßes Hineinklicken nicht verändern darf: negativ, genauer als angezeigt und nicht gesetzt.',
    units: 'Bestand',
    target: 'Ziel %',
    targetSum: 'Summe der Ziele',
    correction: 'Korrektur %',
    inlineLocked: 'Zellen sperren',
    edit: 'Bearbeiten',
    clear: 'Leeren',
    navHeading: 'Menüpunkt',
    navHint:
      'UxNavItem — Symbol und Beschriftung, darunter der Strich am aktiven Punkt. Ein eingefärbter Kasten würde mit den Karten darunter konkurrieren, ein Strich tut das nicht. Navigiert wird nicht hier: Die eine App hat einen Router, die andere Hash-Tabs — die Adresse kommt herein, das Ereignis geht hinaus.',
    navResize:
      'Fenster unter 768 px ziehen: Die Beschriftung fällt weg, der Punkt bleibt. Für Vorleseprogramme bleibt sie erhalten — ein Symbol ohne Namen ist ein Knopf ohne Namen.',
    hintHeading: 'Erklärung am Begriff',
    hintHint:
      'UxInfoHint — zwei, drei Sätze dort, wo die Frage entsteht. Wer einen Begriff liest und stutzt, sucht keine Hilfeseite. Im Hinweis stehen bis zu zwei Verweise in einer Zeile: links die Vertiefung, rechts die Stellschraube. Beide sind echte Adressen aus der App — das Paket kennt weder Routen noch Katalog. Mehrere gleichrangige Wege stehen besser als kurze Liste: Gegliederter Inhalt kommt über den Slot, `text` ist dann nur der Name des Auslösers. Mit der Tastatur öffnet der Fokus den Hinweis, Tab führt in seine Verweise, Escape schließt ihn. Am Telefon öffnet ihn das Antippen, auch wenn der Auslöser ein Verweis ist. Die drei Fragezeichen unten stehen links, in der Mitte und rechts: Am Telefon rückt der Hinweis herein, der Pfeil bleibt am Fragezeichen.',
    hintTerm: 'Investitionsreserve',
    hintText:
      'Der Anteil, der bewusst nicht investiert wird — als Puffer für Nachkäufe. Er zählt beim Ausgleichen nicht als Position.',
    hintMore: 'Mehr dazu →',
    hintSetting: 'Zur Einstellung →',
    hintInfoTerm: 'Stand der Kurse: 26.12.2026, 14:02',
    hintInfoText: 'Die Kurse kommen von der Börse und werden alle 15 Minuten geholt.',
    hintListTerm: 'Einrichtungscode',
    hintListName: 'Wo finde ich den Einrichtungscode?',
    hintListIntro: 'Der Code steht im Log der App, in der Zeile „setup code: …“.',
    hintListUnraidLabel: 'Unraid:',
    hintListUnraid: 'Reiter „Docker“, auf das Symbol der App klicken, „Logs“ wählen.',
    hintListDockerLabel: 'Docker:',
    hintListDocker: 'docker logs mit dem Namen des Containers.',
    hintListOutro: 'Bei jedem Neustart entsteht ein neuer Code.',
    caretHeading: 'Pfeil für Aufklappbares',
    caretHint:
      'UxCaret — eine Form statt eines Zeichens. Das früher verwendete ⌄ (U+2304) sitzt tief in seinem Em-Quadrat: Der Kasten steht mittig, das Zeichen darin klebt unten — und beim Drehen um 180° kippt es nach oben. Eine feste optische Korrektur trifft deshalb immer nur einen der beiden Zustände. Der Pfad hier liegt symmetrisch um die Kastenmitte, die Drehung verschiebt ihn nicht.',
    caretFlip: 'flip — zu zeigt nach unten, offen nach oben: „hier geht etwas auf"',
    caretTurn: 'turn — offen zeigt nach unten, zu zur Seite: „hier hängt etwas darunter"',
    caretToggle: 'Umschalten',
    caretSizes: 'Zwei Stufen: sm und md. Die Fundstellen hatten vier verschiedene Größen, die niemand entschieden hat.',
    barsHeading: 'Kopf- und Statuszeile',
    topbarNote:
      'Die Kopfzeile oben ist UxTopbar: Plakette mit festem Markenverlauf, Wortmarke als HTML-Text in --font-display, rechts nur, was keine Navigation ist.',
    statusbarNote:
      'Die Statuszeile unten ist UxStatusBar: links Herkunft und Zustand der Daten, rechts der technische Stand. Der Punkt ist anklickbar — wer ein rotes Licht sieht, will wissen, woran es liegt.',
    statusbarBareNote:
      'Darunter dieselbe Statuszeile nur mit dem Namen der App: Was fehlt, fällt samt Trennpunkt weg — kein verwaister Mittelpunkt, kein leerer Verweis. Die zweite Zeile zeigt den Zustand der Gegenstelle: Jeder hat eine eigene Form, nicht nur eine Farbe. Die dritte hat viel zu sagen: Unter 640 px bricht sie um; mit dem Schalter bleibt sie einzeilig, und der Name des Depots endet mit „…“.',
    statusbarSingleLine: 'Am Telefon einzeilig',
    statusbarLongContext: 'Altersvorsorge und Rücklagen (EUR), 24 Positionen',
    statusbarFailures: '2 fehlen',
    statusbarSlot: 'offline',
    settingsHeading: 'Einstellungsrahmen',
    settingsHint:
      'UxSettingsTabs — Reiter am Desktop, unter 768 px eine Auswahlliste. Beide bedienen denselben Wert, der Inhalt jedes Reiters kommt über seinen Slot. Der letzte Reiter steht hier abgesetzt. Sprache umschalten: Der Strich unter dem aktiven Reiter wandert mit, statt neben ihm stehen zu bleiben. Mit der Tastatur ist die Leiste ein Halt, Pfeiltasten, Pos1 und Ende wechseln den Reiter. Eigene Reiter im Inhalt bleiben auch am Telefon sichtbar.',
    settingsNarrow: 'Wenig Platz: Die Reiter rollen',
    settingsSelect: 'Bereich der Einstellungen',
    settingsTabAppearance: 'Darstellung',
    settingsTabLanguage: 'Sprache',
    settingsTabNotifications: 'Benachrichtigungen',
    settingsTabAbout: 'Über',
    settingsInnerColors: 'Farben',
    settingsInnerFonts: 'Schriften',
    settingsBody: 'Inhalt des Reiters „{tab}“.',
    progressHeading: 'Fortschrittsleiste',
    progressHint:
      'UxTopProgress — ein schmaler Balken ganz oben, über der Kopfzeile. Mit Prozentwert füllt er sich, ohne einen läuft er durch. Der kurze Abruf dauert 60 ms: Mit Mindestdauer bleibt die Leiste 200 ms stehen, ohne blitzt sie nur auf. Bei abgeschalteter Bewegung im System steht der Balken still.',
    progressLabel: 'Daten werden geladen',
    progressShort: 'Kurzer Abruf',
    progressMeasured: 'Abruf mit Fortschritt',
    progressOpen: 'Abruf ohne Fortschritt starten',
    progressStop: 'Abruf beenden',
    progressMinimum: 'Mindestdauer',
    languageHeading: 'Sprachwahl',
    languageHint:
      'UxLanguagePicker — die Sprachen als Gruppe, die aktive hervorgehoben und für Vorleseprogramme als gewählt markiert. Echt verdrahtet: Ein Klick schaltet das ganze Schaufenster um, wie der Umschalter in der Kopfzeile. Jede Sprache steht unter ihrem eigenen Namen.',
  },

  patterns: {
    heading: 'Verhalten',
    hint: 'Die interessante Regel steckt im Toast: Eine Meldung beschreibt einen Zustand, kein Ereignis. Umschalten und zusehen — sie geht von selbst, sobald die Ursache weg ist.',
    quotesMissingTitle: 'Kurse fehlen',
    quotesMissingBody: '{count} Kurse konnten nicht geladen werden.',
    targetsTitle: 'Ziele über 100 %',
    targetsBody: 'Die Zielanteile ergeben mehr als 100 %. Solange das gilt, gehen auch die Vorschläge nicht auf.',
    missingCount: 'Anzahl',
    seconds: 'Anzeigedauer',
    secondsZero: 'bleibt stehen',
    secondsCount: 'blendet nach {n} s aus',
    closesIn: 'schließt in {n} s',
    reset: 'Alle Zustände zurücksetzen',
    ruleState:
      'Der Toast erscheint, wenn der Zustand eintritt, und verschwindet, sobald die Ursache behoben ist.',
    ruleContent:
      'Ändert sich der Text bei bestehendem Zustand, wird nur der Text nachgezogen — kein neuer Toast bei jedem Tastendruck.',
    ruleDismiss:
      'Weggeklickt bleibt weggeklickt, solange der Zustand anhält. Kehrt er wieder, meldet er sich erneut.',
    ruleZero: 'Anzeigedauer 0 heißt: stehen lassen. Fehler bleiben ohnehin, bis man sie wegklickt.',
    ruleProgress:
      'Die Restzeit läuft als Balken an der Unterkante ab, nicht als Text — das spart eine Zeile und lenkt weniger ab. Für Hilfstechnik steht sie weiterhin als Beschriftung am Balken.',
    ruleStack:
      'Drei gleichzeitig sind das Höchstmaß — kommt eine vierte, weicht die älteste. Gilt ihr Zustand noch, kommt sie wieder, sobald Platz ist: Von fünf stehen also drei, und beim Schließen rücken die beiden anderen nach.',
    stackTitle: 'Meldung {n}',
    stackBody: 'Die {n}. von {max} — gestaffelt ausgelöst, damit das Nachrücken sichtbar wird.',
    stackTrigger: '{n} Meldungen nacheinander',
    stackHint:
      'Zwei Dinge sieht man nur im Stapel: wo die erste Meldung aufgeht — unter den Bedienelementen der Kopfzeile, nicht auf ihnen —, und was bei mehr Zuständen als Platz passiert. Fünf gegen ein Höchstmaß von drei ist mit Absicht zu viel.',
  },

  status: {
    poweredBy: 'powered by',
    context: 'Beispiel-Depot, 6 Positionen',
    quotes: 'Kurse gerade eben',
    version: 'v0.1.0',
    about: 'Über',
    repository: 'Quellcode auf GitHub',
  },

  confirm: {
    heading: 'Rückfrage',
    hint: 'UxConfirmDialog — vor einer Aktion, die sich nicht rückgängig machen lässt. Der Knopf nennt die Handlung und ist rot, wenn etwas zerstört wird. Nach dem Öffnen liegt der Fokus auf „Abbrechen“: Ein Enter bricht ab. Escape und ein Klick daneben auch. Bestätigen läuft 1,5 s; so lange schließt nichts. „Backup einspielen“ gibt den Knopf erst mit dem Häkchen frei. Auch ohne Häkchen kannst du abbrechen.',
    openDelete: 'Papier löschen …',
    openExport: 'Export starten …',
    openRestore: 'Backup einspielen …',
    deleteTitle: 'Papier löschen?',
    deleteText: 'Das Papier und seine Kurshistorie werden entfernt. Das lässt sich nicht rückgängig machen.',
    deleteVerb: 'Löschen',
    exportTitle: 'Export starten?',
    exportText: 'Die Daten werden an den Dienst übertragen. Das dauert einen Moment.',
    exportVerb: 'Exportieren',
    restoreTitle: 'Backup einspielen?',
    restoreText: 'Das Backup passt nicht zu den aktuellen Quellen. Die heutigen Daten werden überschrieben.',
    restoreAccept: 'Trotzdem einspielen',
    restoreVerb: 'Einspielen',
    cancel: 'Abbrechen',
    outcome_confirmed: 'Ausgeführt.',
    outcome_cancelled: 'Abgebrochen.',
  },

  about: {
    heading: 'Seite „Über“',
    hint: 'UxAboutPanel — links Text und Verweise, rechts der Anbieter mit Logo, Anschrift und Website. Ab 768 px zweispaltig, darunter untereinander. Der Schalter nimmt den Anbieter weg: Dann fällt die rechte Spalte samt Linie weg. Theme wechseln: Das Logo hat eine helle und eine dunkle Fassung.',
    withProvider: 'Mit Anbieter',
    title: 'Über diese App',
    intro: 'Ein Beispieltext, wie ihn eine App hier einsetzt: wozu sie da ist und was sie nicht tut.',
    data: 'Die Verweise darunter führen auf echte Dateien dieses Repos; die Anschrift ist erfunden.',
    license: 'Lizenz (Apache 2.0)',
    readme: 'README',
    providerName: 'Beispiel GmbH',
    providerStreet: 'Musterstraße 1',
    providerCity: '1010 Wien, Österreich',
    website: 'Zum Repository',
  },

  backToTop: {
    heading: 'Nach oben',
    hint: 'UxBackToTop — rechts unten, sobald die Seite eine Fensterhöhe weit gescrollt ist. In UxAppShell sitzt er von selbst über der Statuszeile. Er springt sanft an den Anfang, bei abgeschalteter Bewegung ohne Animation, und gibt den Fokus an den Anfang des Inhalts. Hier unten steht er schon: klicken, oder mit Tab erreichen und Enter drücken.',
  },

  backend: {
    heading: 'Erreichbarkeit',
    hint: 'useBackendHealth — fragt ein Backend im Takt, bricht eine hängende Prüfung nach dem Timeout ab, ruht bei verborgenem Tab und wird nach Fehlschlägen seltener. Schalter aus: Die Statuszeile unten wird rot, und genau ein stehender Toast mit „Erneut prüfen“ erscheint. Schalter an: Beim nächsten Prüfen geht der Toast von selbst, und der Zähler zeigt die gemeldete Rückkehr.',
    reachable: 'Backend erreichbar',
    checkNow: 'Jetzt prüfen',
    stateLabel: 'Zustand',
    versionLabel: 'Version',
    reloadsLabel: 'Neu geladen nach Rückkehr',
    state_unknown: 'unbekannt',
    state_checking: 'wird geprüft',
    state_online: 'erreichbar',
    state_offline: 'nicht erreichbar',
    downTitle: 'Backend nicht erreichbar',
    downText: 'Die Daten sind womöglich veraltet. Sobald das Backend wieder antwortet, verschwindet diese Meldung.',
    retry: 'Erneut prüfen',
    closesIn: 'schließt in {n} s',
  },

  refresh: {
    heading: 'Aktualisieren-Knopf',
    hint: 'UxRefreshButton — für die Kopfzeile. Auf schmalen Bildschirmen fällt die Beschriftung von selbst weg, mit icon-only steht das Symbol in jeder Breite allein. Der Tooltip nennt weiterhin, was der Knopf tut. Während eines Abrufs ist er gesperrt.',
    label: 'Alle aktualisieren',
    iconOnly: 'Nur das Symbol',
    busy: 'Abruf läuft',
    clicks: 'Ausgelöst',
  },

  polling: {
    heading: 'Nachladen im Takt',
    hint: 'usePolling — lädt im festen Abstand nach, hier alle drei Sekunden. „Langsames Backend“ an: Ein Laden dauert länger als der Abstand, trotzdem läuft immer nur eines. „Jetzt laden“ setzt den Takt aus, bis es fertig ist. In einen anderen Tab wechseln und zurückkommen: Solange ruht der Zähler, danach wird sofort geladen.',
    active: 'Im Takt nachladen',
    slow: 'Langsames Backend',
    loadNow: 'Jetzt laden',
    stateLabel: 'Zustand',
    stateLoading: 'lädt',
    stateIdle: 'wartet',
    loadsLabel: 'Geladen',
  },

  charts: {
    heading: 'Diagramme',
    hint: 'UxLineChart und UxRangeSelector aus dem eigenen Einstieg „charts“ des Pakets — chart.js ist dort eine optionale Peer-Dependency, der Haupteinstieg lädt es nie. Oben ein Kursverlauf: links Beträge, rechts dieselbe Spanne als Veränderung seit Beginn; die Schalter verbinden die Punkte gerade und markieren den letzten. In der Mitte drei Linien mit verschiedenem Gewicht: gemessen kräftig, Rückblick blass, Vergleichsindex gestrichelt. Unten wenige Werte: Jeder Tag steht einmal an der Achse, ein einzelner Kurs erscheint als Punkt, und der Tagesverlauf trägt runde Uhrzeiten. Theme wechseln: Die Farben gehen mit.',
    rangeLabel: 'Zeitraum',
    range1m: '1 M',
    range3m: '3 M',
    range1y: '1 J',
    rangemax: 'Max',
    price: 'Kurs',
    priceAria: 'Kursverlauf des Beispielpapiers',
    sinceStart: 'seit Beginn',
    straight: 'Gerade Linie',
    markLast: 'Letzten Punkt markieren',
    measured: 'Gemessen',
    backtest: 'Rückblick',
    reference: 'Vergleichsindex',
    onlyMeasured: 'Nur gemessen',
    valueAria: 'Wertverlauf des Beispieldepots mit Rückblick und Vergleichsindex',
    fewLabel: 'Anzahl der Werte',
    few_one: '1 Kurs',
    few_two: '2 Tage',
    few_three: '3 Tage',
    few_intraday: 'Tagesverlauf',
    fewAria: 'Kursverlauf des Beispielpapiers mit wenigen Werten',
  },

}

/**
 * Die Form, an die jeder weitere Katalog gebunden ist.
 *
 * Bewusst **ohne** `as const`: Damit trüge der Typ die Literale
 * („UX-Foundation"), und gegen die ließe sich keine Übersetzung prüfen — sie
 * müsste wörtlich dasselbe sagen. Verbreitert auf `string` bleibt genau das
 * übrig, was zählt: gleiche Gruppen, gleiche Schlüssel, nichts darüber und
 * nichts darunter. Fehlt einer in `en.ts`, ist `make typecheck` rot.
 *
 * Das ist die Absicherung, die die Repo-Regel für eine zweite Quelle verlangt.
 * Was ein Typ nicht sehen kann — Platzhalter, Klammeraffen, leere Einträge —,
 * prüft `tests/showcaseMessages.spec.ts`.
 */
export type MessageSchema = typeof de
