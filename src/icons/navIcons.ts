/**
 * Die wiederkehrenden Navigationssymbole.
 *
 * Als Daten und nicht als fertige Komponente, damit eine App sie inline
 * rendern kann (einfärbbar, skalierbar, `aria-hidden`) ohne eine
 * Komponentenbibliothek dieses Pakets zu erben.
 *
 * Die Definitionen verwenden Strichsymbole mit `currentColor`, runden Enden
 * und Strichstärke 2. Einzelne Punkte dürfen gefüllt sein.
 */

/** Ein Pfad innerhalb eines Symbols. */
export interface IconPath {
  /** SVG-Pfaddaten oder — bei `shape: 'circle'` — leer. */
  d?: string
  /** Kreis statt Pfad: Mittelpunkt und Radius. */
  circle?: { cx: number; cy: number; r: number }
  /** Gefüllt statt gestrichen. */
  filled?: boolean
  /** Runde Enden. Vorgabe ist `true`. */
  round?: boolean
}

/** Ein Symbol: Zeichenfläche und die Pfade darin. */
export interface IconDefinition {
  viewBox: string
  paths: IconPath[]
}

/**
 * Kennungen der wiederkehrenden Menüpunkte.
 *
 * Bewusst nach der *Rolle* benannt und nicht nach dem Aussehen: Eine App
 * nennt den Bereich „Dashboard", eine andere „Übersicht" — das Symbol bleibt
 * dasselbe.
 */
export type NavIconName =
  | 'dashboard'
  | 'rebalancing'
  | 'instruments'
  | 'settings'
  | 'exchanges'
  | 'fx'
  | 'analysis'
  | 'repository'
  | 'refresh'
  | 'toTop'

export const NAV_ICONS: Record<NavIconName, IconDefinition> = {
  /* Übersicht — drei aufsteigende Balken. */
  dashboard: {
    viewBox: '0 0 24 24',
    paths: [
      { d: 'M3 12h4v8H3z' },
      { d: 'M10 7h4v13h-4z' },
      { d: 'M17 4h4v16h-4z' },
    ],
  },

  /* Ausgleichen — zwei gegenläufige Pfeile. */
  rebalancing: {
    viewBox: '0 0 24 24',
    paths: [
      { d: 'M4 7h11M4 7l3-3M4 7l3 3' },
      { d: 'M20 17H9M20 17l-3-3M20 17l-3 3' },
    ],
  },

  /* Papiere / Assets — Globus, Kreis mit Meridianen. */
  instruments: {
    viewBox: '0 0 24 24',
    paths: [
      { circle: { cx: 12, cy: 12, r: 9 } },
      { d: 'M3 12h18M12 3a15 15 0 0 1 0 18a15 15 0 0 1 0-18z' },
    ],
  },

  /*
   * Einstellungen — Schieberegler, ausdrücklich **kein Zahnrad**. Das steckt
   * schon in jedem Browser- und Systemmenü und sagt „irgendetwas technisches";
   * die Schieberegler sagen „hier stellt man Werte ein" — und genau das tut
   * die Seite. Die drei Punkte sind die eine erlaubte gefüllte Fläche.
   */
  settings: {
    viewBox: '0 0 24 24',
    paths: [
      { d: 'M4 6h16M4 12h16M4 18h16' },
      { circle: { cx: 9, cy: 6, r: 2 }, filled: true },
      { circle: { cx: 15, cy: 12, r: 2 }, filled: true },
      { circle: { cx: 7, cy: 18, r: 2 }, filled: true },
    ],
  },

  /* Börsen — Kurstafel: Rahmen mit einer Linie darin. */
  exchanges: {
    viewBox: '0 0 24 24',
    paths: [
      { d: 'M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z' },
      { d: 'M7 13l3-3.5 2.5 2.5L17 8' },
    ],
  },

  /*
   * Devisen — zwei gegenläufige Pfeile mit *unterschiedlicher* Länge.
   * Gleich lange wären das Ausgleichen-Symbol; hier geht es um Tausch zwischen
   * zwei Größen, nicht um deren Angleichung.
   */
  fx: {
    viewBox: '0 0 24 24',
    paths: [{ d: 'M4 7h13l-3-3M20 17H7l3 3' }],
  },

  /* Analyse — Lupe mit Zeiger: Suchen und Auswerten in einem Zeichen. */
  analysis: {
    viewBox: '0 0 24 24',
    paths: [
      { circle: { cx: 11, cy: 11, r: 7 } },
      { d: 'M21 21l-4.35-4.35M11 8v3l2 2' },
    ],
  },

  /*
   * Quellcode — der Verweis auf das Repository, etwa in der Statuszeile.
   * Nach der Rolle benannt, gezeichnet als GitHub-Katze: Dort liegen die
   * Repos, und das Zeichen erkennt man ohne Beschriftung. Strichfassung aus
   * Feather Icons (MIT), dieselbe, die die Apps bis dahin selbst einbetteten.
   * Lizenztext: `THIRD_PARTY_NOTICES.md`.
   */
  repository: {
    viewBox: '0 0 24 24',
    paths: [
      {
        d: 'M9 19c-5 1.5-5-2.5-7-3m14 6v-3.9a3.4 3.4 0 0 0-1-2.7c3.3-.4 6.7-1.6 6.7-7.3A5.7 5.7 0 0 0 20.2 4a5.3 5.3 0 0 0-.1-4s-1.2-.4-4.1 1.5a13.4 13.4 0 0 0-7 0C6.1-.4 4.9 0 4.9 0a5.3 5.3 0 0 0-.1 4 5.7 5.7 0 0 0-1.5 4c0 5.7 3.4 6.9 6.7 7.3a3.4 3.4 0 0 0-1 2.7V22',
      },
    ],
  },

  /*
   * Aktualisieren — zwei Bögen mit Pfeilspitzen, im Kreis gegeneinander.
   * Dieselbe Form, die StockPortfolio im Aktualisieren-Knopf einbettete; ein
   * ↻ als Zeichen hinge an der Schrift und säße je nach Font anders.
   */
  refresh: {
    viewBox: '0 0 24 24',
    paths: [{ d: 'M4 4v6h6M20 20v-6h-6' }, { d: 'M20 10a8 8 0 0 0-14-4M4 14a8 8 0 0 0 14 4' }],
  },

  /*
   * Nach oben — Pfeil mit Schaft, für `UxBackToTop`. Dieselbe Form wie
   * `arrow-up` aus Feather Icons (MIT), siehe `THIRD_PARTY_NOTICES.md`.
   */
  toTop: {
    viewBox: '0 0 24 24',
    paths: [{ d: 'M12 19V5M5 12l7-7 7 7' }],
  },
}

/** Alle Kennungen, für Auswahllisten und die Schaufenster-App. */
export const NAV_ICON_NAMES = Object.keys(NAV_ICONS) as NavIconName[]
