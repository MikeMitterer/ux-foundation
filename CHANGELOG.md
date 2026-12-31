# Changelog

Generated from release tags and Conventional Commits.

## v0.16.1+261231.1022.5e8c1 — 2026-12-31

Lizenzwechsel von MIT auf Apache 2.0, Entwicklerdoku in docs/development.md

### Documentation

- ux-foundation steht unter Apache 2.0 statt MIT (`5f606c7`)
- Hinweise zu Feather Icons nennen auch den Pfeil von UxCaret (`b691850`)
- Entwicklerdoku in docs/development.md statt im README (`e5d3603`)
- make publish-dry steht im Release-Ablauf nach dem Heben der Version (`a6be8a8`)

## v0.16.0+261228.2227.3ac2b — 2026-12-28

Liniendiagramm: gerade Linie und markierter letzter Punkt

### Features

- Liniendiagramm verbindet auf Wunsch gerade und markiert den letzten Punkt (`036bb14`)

## v0.15.0+261228.1742.9c1e1 — 2026-12-28

New composable usePolling: reloads data at an interval, rests while the tab is hidden and never overlaps loads; UxRefreshButton: icon-only shows just the icon at any width, and the icon stays centered when the label drops on narrow screens

### Features

- usePolling lädt im Takt nach und ruht bei verborgenem Tab (`a0f5f91`)
- UxRefreshButton zeigt mit icon-only in jeder Breite nur das Symbol (`7b78ad1`)

### Fixes

- UxRefreshButton hält das Symbol auf schmalen Bildschirmen mittig (`8b2f788`)

### Other changes

- useBackendHealth nimmt den Takt aus usePolling (`6bd2249`)

### Documentation

- Beispiel zu usePolling lässt dem Knopf den Tastaturfokus (`7a11434`)

## v0.14.1+261226.1521.1c863 — 2026-12-26

UxInfoHint: a tap opens every hint, even when the trigger is a link; UxSettingsTabs: focus follows the tab when the app adopts it late, and the focused tab scrolls fully into view with its focus ring

### Fixes

- Antippen öffnet jeden Hinweis von UxInfoHint (`1b6f54b`)
- Tastaturring in UxSettingsTabs auch bei rollender Leiste ganz im Bild (`6d05450`)
- Fokus in UxSettingsTabs folgt dem Reiter auch bei verzögertem Wechsel (`4a40493`)
- Hereinrollen in UxSettingsTabs bewegt nur die Reiterleiste (`80036c8`)

## v0.14.0+261226.1156.9abcb — 2026-12-26

UxStatusBar: single-line keeps the bar on one line on phones and shortens the context; UxInfoHint stays fully on screen on narrow displays; UxSettingsTabs: the keyboard focus ring no longer touches the tab label

### Features

- UxStatusBar bleibt mit single-line am Telefon einzeilig (`559b260`)

### Fixes

- Tastaturring in UxSettingsTabs liegt nicht mehr auf der Beschriftung (`d254912`)
- UxInfoHint bleibt auf schmalen Bildschirmen ganz im Bild (`80f16bc`)
- UxInfoHint bleibt auch beim Scrollen und erneuten Öffnen im Bild (`78befc4`)

## v0.13.0+261225.1416.a6a86 — 2026-12-25

Keyboard: tabs, hints, and main buttons are reachable with a clearly visible focus ring (new token --focus-ring); screen readers: every control has one name in the app's language, UxThemePicker takes group-label; UxInlineNumber: clicking into the field no longer changes the value; toasts pushed out by newer ones return when there is room; UxNavItem: icons keep their size in narrow top bars

### Features

- Reiter, Hinweise und Hauptknöpfe mit der Tastatur bedienbar (`9ebeb28`)

### Fixes

- kleine Funde aus dem Qualitätslauf behoben (`df53c9d`)
- Hineinklicken ändert den Wert nicht mehr (`85b9376`)
- angefangene Zahl leert den Wert nicht, ungültig bleibt auch gesperrt sichtbar (`1be8a7a`)
- Namen für Screenreader vollständig, einfach und ohne Englisch (`d5e4df1`)
- Leiste auch bei nachgeladenen Reitern benennen (`07d4636`)
- verdrängte Meldungen kommen wieder, Anzeigedauer gilt sofort (`64d0d7b`)
- Randfälle bei Umschaltpunkt, Mindestdauer, Fortschritt und Akzentfarbe (`72884bc`)
- fehlende Token melden, Leisten beim Reparieren prüfen (`18aecd6`)
- Kopfzeile lesbar, Bedienelemente benannt, Vorschauen folgen dem Theme (`d60b7b4`)
- Menüsymbole der Kopfzeile bleiben in jeder Breite sichtbar (`e63338d`)

### Documentation

- Namen für Hilfstechnik im Prüfweg, Lücke der Typprüfung genannt (`09950f3`)
- Einleitung verweist nicht mehr auf eine Theme-Auswahl, die am Telefon fehlt (`d308bac`)

## v0.12.0+261225.1207.046f7 — 2026-12-25

UxConfirmDialog: confirm-disabled blocks confirming until a condition is met; UxLineChart: axis ticks on whole days and round times, single points visible; Naive UI checkboxes are square with a clearly visible border; new token --radius-xs

### Features

- confirmDisabled sperrt nur das Bestätigen (`93e83e5`)

### Fixes

- Zeitachse auf Tagen und runden Uhrzeiten, einzelner Punkt sichtbar (`0c9c316`)
- Hinweis zur Rückfrage grenzt das Abbrechen auf das fehlende Häkchen ein (`0db227c`)
- Uhrzeitmarken auch, wenn die Zeitpunkte eines Tages auf mehreren Linien liegen (`afd6798`)
- Kästchen von Naive UI eckig statt kreisrund, mit neuem Token --radius-xs (`7e2f197`)
- Rand des leeren Kästchens von Naive UI kräftiger, damit man es sieht (`7135745`)
- leeres Kästchen bleibt auch mit Fokus und unter dem Mauszeiger gut sichtbar (`b9f34e6`)
- Zeilengrenze nimmt nur die Übersetzungskataloge aus, nicht die Sprachlogik (`d30ed0d`)

### Other changes

- drei zu große Stellen aufgeteilt, ESLint begrenzt Größe und Komplexität (`8ea2918`)

### Documentation

- Qualitätsprofil des Pakets mit Prüfweg und den Vorschlägen aus T-43 (`2c4361a`)

## v0.11.0+261219.2009.b7553 — 2026-12-19

New components UxConfirmDialog, UxRefreshButton, UxLanguagePicker, UxAboutPanel, UxSettingsTabs, UxTopProgress and UxBackToTop; charts entry @mmit/ux-foundation/charts; useBackendHealth; translatable toast close label; fixes for inline number, status bar and dialogs

### Features

- Theme-Zustand und Naive-Overrides als Composables (`9b4e9ca`)
- UxSettingsTabs als Rahmen der Einstellungsseite (`89269f0`)
- Über- und Repo-Verweis als Props, Symbol repository (`fe02377`)
- UxTopProgress und useMinimumDuration (`e50b68a`)
- UxLineChart und UxRangeSelector als Einstieg @mmit/ux-foundation/charts (`17e9b4e`)
- UxAboutPanel für die Seite „Über“ (`7bb61e8`)
- UxLanguagePicker, gemeinsamer Kern mit UxRangeSelector (`bd7c1ed`)
- UxRefreshButton für die Kopfzeile, gesperrt statt Spinner (`8281026`)
- UxConfirmDialog — Rückfrage vor nicht umkehrbaren Aktionen (`95e0f33`)
- useBackendHealth, Aktion im Zustands-Toast (`a3375c2`)
- schwebender Knopf „nach oben“ (`cd8b0ae`)
- UxBackToTop — Knopf „nach oben“ im Paket (`3383bdf`)

### Fixes

- CHANGELOG\_LANGUAGE unausgewertet übernehmen (`9ab97c3`)
- Naive UI als feste Peer-Dependency (`df18f48`)
- Name der Auswahlliste am fokussierbaren Element (`81db2c4`)
- Trennpunkte vor Hilfstechnik verborgen, schlichte Leiste im Schaufenster (`3ee5b34`)
- Schalter „Mindestdauer“ über aria-labelledby benannt (`f399c21`)
- Tooltip nach Zeitpunkt sammeln, Schalter der Demo benennen (`3af97c4`)
- Diagramm-Block nach Merge über den Ankernamen (`45c2197`)
- Raster ohne Logo, Verweise sichtbar, ein Theme-Beobachter (`ceb32e3`)
- Block „Seite Über“ nach Merge über den Ankernamen (`9bf97f8`)
- readStoredTheme mit noUncheckedIndexedAccess (`4aeb44e`)
- Dialog mit Namen und Beschreibung, ohne englisches ✕ (`c5836ee`)
- ✕ an Toasts in der Sprache der App benennen (`ef142ec`)
- nur das Element nach dem Inhalt als Statuszeile messen (`ddda52a`)
- Löschkreuz an der Zahl, Zahlenspalten im Schaufenster bündig (`d357339`)
- Knopf „Ans Seitenende springen“ im Block UxBackToTop entfernt (`03f3493`)

### Other changes

- Makefile auf die Makefile-Konventionen umgestellt (`ee62c20`)
- Doku-Prüfung, pre-commit-Hook und Paketbau (`cfe5dfb`)
- build-showcase und preview entfernen (`b5b4fa8`)
- Blöcke finden ihren Anker über den Namen (`d06741f`)

### Documentation

- Fortschrittsleiste und Mindestdauer nennen (`6d40f1c`)

## v0.10.0+261129.1758.6a756 — 2026-11-29

UxInfoHint nimmt gegliederten Inhalt über den Slot an; Template-Sperre greift an jedem Wirtsobjekt; make check als voller Prüflauf

### Features

- gegliederten Inhalt über den Slot annehmen (`d562435`)

### Fixes

- Template-Sperre unabhängig vom Wirtsobjekt (`210a3b6`)

### Other changes

- make check als vollen Prüflauf (`c96e7d9`)

### Documentation

- Skills ux-conventions und code-conventions nennen (`1f5088e`)

## v0.9.0+260925.1434.acd64 — 2026-09-25

chore: bump version to 0.9.0

### Documentation

- describe public package in English (`68c21d3`)

## v0.8.0+260904.1531.0c63f — 2026-09-04

Script f. publish

### Fixes

- NPM\_ARGS durchreichen, T-20 nach Runde 1 nacharbeiten (`9577e82`)

## v0.7.1+260904.1101.42d97 — 2026-09-04

Erster publish geht nicht durch

No user-facing changes recorded.

## v0.7.0+260904.1053.1f0aa — 2026-09-04

chore: bump version to 0.7.0

### Features

- die Ueberschrift darf eine Funktion sein (`fcd088c`)
- Schaufenster spricht Englisch und Deutsch (`2175058`)
- Waechter gegen direkte Globals kommt ins Paket (`a4e82cf`)

### Fixes

- eingebettete Ansichten folgen dem Sprachwechsel (`428345d`)
- Sprachkopplung haengt nicht mehr am Speicher (`19a14a3`)
- Spaltenbreiten springen beim Sprachwechsel nicht mehr (`6671962`)
- Export laeuft auf Node 20, Selektoren pruefen das Wirtsobjekt (`222a6c9`)
- Selektor prueft die Methode, nicht nur das Objekt davor (`13ea3ad`)

### Other changes

- Alias-Zuordnungen kommen aus einer Quelle (`cd6a750`)
- Theme-Wahl laeuft ueber safeStorage (`e90692f`)
- Sperre als Lint-Konfiguration statt als eigener Scanner (`8eac168`)

## v0.6.0+260819.0958.ead15 — 2026-08-19

Strich am aktiven Menüpunkt näher an die Beschriftung gerückt

### Fixes

- aktiver Menüpunkt trägt den Strich näher an der Beschriftung (`a2bf427`)

## v0.5.0+260818.1238.ce55c — 2026-08-18

Headlines

No user-facing changes recorded.

## v0.4.0+260818.1100.a0466 — 2026-08-18

Überschriften aus dem Fundament — h1 bis h6 an einer Stelle

### Features

- Überschriften kommen aus dem Fundament, nicht aus jeder App (`ebbf09b`)

## v0.3.0+260818.1005.a5999 — 2026-08-18

UxCaret und die (i)-Fassung von UxInfoHint

### Features

- UxCaret — ein Pfeil für alles Aufklappbare (T-16) (`e904b68`)

### Fixes

- Version über readProjectVersion lesen statt aus package.json parsen (`970de81`)

## v0.2.1+260817.1846.b746a — 2026-08-17

Paket-Scope auf @mmit, Leisten-Kontrast und Toast-Balken

### Fixes

- Scope auf @mmit — er muss dem npm-Konto entsprechen (`5376551`)

## v0.2.0+260817.1824.ca193 — 2026-08-17

First release

### Features

- Fundament der Oberflächen — Token, Schriften, Symbole, Komponenten (`601f7a0`)
- UxAppShell, Inline-Editing ohne Spaltensprung, Tests (`4b9a06b`)
- Mobil-Abschnitt, Sprach-Erkennung, DRY-Durchgang (`89956de`)
- echte Menüpunkte statt reiner Reiter (`a9cfa1b`)
- Sprach-Erkennung, Umschaltpunkte und Speicher-Zugriff exportieren (`588e269`)
- Menüpunkt als Komponente, drei Symbole und ein Zeichen fürs Schaufenster (`41215aa`)
- Sprungleiste über den Bausteinen jedes Komponenten-Abschnitts (`604edfe`)
- Theme-Auswahl als Komponente — dieselben Kacheln lagen dreimal (`1939310`)
- Schatten, macOS-Palette und eigene Farben für die Leisten (`f87b5b3`)
- Erklärung am Begriff als UxInfoHint (`90a6c6e`)
- UxInlineNumber kennt „nicht gesetzt" (`19e6c6f`)
- Schatten auch auf dunklem Grund sichtbar machen (`74d5843`)
- Restzeit als Balken statt als Text (`78ffb7f`)

### Fixes

- Navigation ohne Neuladen — zwei gestapelte Ursachen (`bf76874`)
- knapp unterhalb der Grenze fragen statt einen Pixel darunter (`0af3d13`)
- Breite sofort messen statt erst beim Einhängen (`bf94f68`)
- Meldungen weichen der Kopfzeile aus und stapeln sich wieder (`4a11790`)
- Leisten-Kontrast in umgekehrten Themes, Inline-Zahl aufgeräumt (`2977311`)

### Documentation

- UxInfoHint im Schaufenster zeigen (`4d66713`)
- Anzahl der Themes nicht mehr in Prosa behaupten (`36c78b8`)
- Verweise auf verschwundene Dateien berichtigen (`3ed15c6`)
