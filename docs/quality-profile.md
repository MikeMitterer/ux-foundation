# Qualitätsprofil

Woran man in diesem Paket ein gutes Ergebnis erkennt, auch wo kein Werkzeug
misst. Maßstab für jede Übergabe, jedes Review und jeden Qualitätslauf (Guard
`quality`). Was schon in [`AGENTS.md`](../AGENTS.md) oder im Skill
`ux-conventions` steht, ist hier nur benannt. Eine Aussage ohne genannten Test
oder Lint-Regel ist eine Konvention.

## Messbare Grenzen

- **Was misst:** ESLint (`eslint.config.js`), `vue-tsc` mit
  `noUncheckedIndexedAccess` (`showcase/tsconfig.json`) und Vitest (`tests/`).
  Alle drei laufen in `make check`. Warnungen von ESLint lassen den Lauf grün.
- **Größe und Komplexität:** ESLint begrenzt die Komplexität je Funktion, die
  Verschachtelung, die Zahl der Parameter und die Zeilen je Datei. Darüber wird
  der Lauf rot. Die Zahlen und die ausgenommenen Dateien stehen in
  `eslint.config.js`. Wer eine Grenze reißt, teilt auf, statt sie anzuheben.
- **Was nicht misst:** Für die Länge einzelner Funktionen und für doppelten Code
  gibt es keine Grenze. Python- und Shell-Skripte prüft ESLint nicht. Die
  Dateien in `tests/` laufen nicht durch die Typprüfung. Das fällt nur im
  Review oder im Qualitätslauf auf.
- Eine Ausnahme von einer Regel steht an der Stelle, mit Grund.

## Aufbau und Zuständigkeiten

- Was ins Paket gehört und was in die App:
  [„Was ins Paket darf“](../AGENTS.md#was-ins-paket-darf).
- Das Diagramm hat einen eigenen Einstieg (`src/charts/index.ts`), weil
  `chart.js` eine optionale Peer-Dependency ist. Der Haupteinstieg
  `src/index.ts` führt es deshalb nicht.
- Auf den `localStorage` greift nur `src/composables/safeStorage.ts` zu.
  Welche Dateien ESLint darauf prüft, legt `eslint.config.js` fest.
  Die erkannten Zugriffsformen beschreibt `src/eslint/index.js`.
- Gebaut wird, was der Auftrag braucht. Neue Eigenschaften einer Komponente sind
  optional und behalten ohne Angabe das bisherige Verhalten.

## Eine Quelle je Wissen

- Zahlen, Regeln und zweite Quellen:
  [„Drei Orte, drei Zuständigkeiten“](../AGENTS.md#drei-orte-drei-zuständigkeiten)
  und [„Tests halten die Quellen zusammen“](../AGENTS.md#tests-halten-die-quellen-zusammen).
- Katalogschlüssel des Schaufensters ohne Leser meldet
  `tests/showcaseMessages.spec.ts`, auch neben zusammengesetzten Schlüsseln.

## Lesbarkeit

- Namen sagen, was etwas ist oder tut. Kommentare erklären das Warum.
- Toter und auskommentierter Code wird entfernt.

## Pflege des Bestands

- Wer eine Datei ändert, behebt kleine Mängel in ihrer Umgebung mit. Was den
  Umfang des Tickets sprengt, wird ein eigenes Ticket.
- Umbauten ändern kein Verhalten und stehen möglichst in einem eigenen Commit.

## Tests

- Tests belegen, was ein Mensch bemerkt, nicht Details der Umsetzung. Der
  Kopfkommentar einer Testdatei nennt es (Beispiel: `tests/confirmDialog.spec.ts`).
- Ein Fehler bekommt zuerst einen Test, der ihn rot zeigt.
- Annahmen über das Innenleben von Naive UI bekommen einen Wächter, weil sie
  beim Update still brechen (Beispiel: `tests/toastProgress.spec.ts`).

## Prüfweg

1. **Immer:** `make check` ist grün.
2. **Alles Sichtbare zusätzlich im Browser:** Schaufenster mit `make dev`
   öffnen und das Geänderte dort bedienen, mit den Zuständen, auf die es ankommt:
   - nur mit der Tastatur: erreichbar, Fokus sichtbar, auslösbar;
   - in Telefonbreite (`phone` in `showcase/src/views/MobileView.vue`): nichts
     abgeschnitten, alles bedienbar;
   - für Hilfstechnik: Jedes Bedienelement hat genau einen Namen, in der Sprache
     der App. Beide Sprachen des Schaufensters ansehen. Name und Rolle zeigt
     Chrome in den Entwicklerwerkzeugen unter „Elements“, Bereich
     „Accessibility“, und zwar für das ausgewählte Element. Auszuwählen ist das,
     welches den Fokus bekommt; bei Fremdkomponenten ist das oft ein inneres.
3. **Änderungen an Auslieferung, Einstiegen oder Abhängigkeiten:** `make build`,
   dann `make build-check`.

Erreicht heißt: Die Befehle sind grün, und jedes Kriterium zum Sichtbaren hat
einen Beleg aus dem Browser. `happy-dom` rechnet kein Layout, ein grüner Test
ersetzt diesen Lauf daher nicht.

## Fehler und Ausgaben

- **Eingebaute Texte von Naive UI:** Bringt eine Naive-Komponente eigene, fest
  englische Texte mit, auch solche nur für Hilfstechnik, bekommt die App einen
  Weg, sie zu ersetzen, oder das Element entfällt. Beispiele: `closeLabel` in
  `UxNotificationProvider.vue`, `:closable="false"` in `UxConfirmDialog.vue`.
- Ein abgefangener Fehler wird behandelt. Bleibt er bewusst ohne Meldung, steht
  der Grund an der Stelle (Beispiel: `safeStorage.ts`).

## Abhängigkeiten

- Neue Pakete nur mit Grund. Was die App ohnehin mitbringt, ist
  Peer-Dependency; die Folgen für Apps stehen unter
  [„Fallen in diesem Repo“](../AGENTS.md#fallen-in-diesem-repo).

## Dokumentation

- Ändert sich Verhalten, Konfiguration oder eine Konvention, wird die Doku im
  selben Auftrag abgeglichen. Welche Datei für wen ist, steht unter
  [„Veröffentlichen“](../AGENTS.md#veröffentlichen).

## Bewusste Ausnahmen

Keine festgehalten. Eine Abweichung ohne Grund hier oder an der Stelle ist ein
Befund, keine Ausnahme.

## Weiterentwicklung

- Kehrt eine Fundart in Läufen oder Reviews wieder, wird sie zur Schranke (Test,
  Lint-Regel), oder ihr Grund steht in diesem Profil.
- Ein Befund gegen eine Konvention, die hier fehlt, geht als Vorschlag an den
  Menschen.
- Jeder Qualitätslauf endet mit Vorschlägen zu diesem Profil; aufgenommen wird,
  was der Mensch annimmt.
