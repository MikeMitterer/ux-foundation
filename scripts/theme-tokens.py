#!/usr/bin/env python3
"""Themes prüfen, reparieren, erzeugen und veröffentlichen.

Die Unterbefehle:

  check   Misst jedes Theme einer Token-Datei gegen die Grenzwerte in
          `REGELN` weiter unten. Beantwortet „hält das noch?", ohne dass
          jemand jede Palette von Hand durchrechnet.

  repair  Hebt die leisen Textstufen bestehender Themes auf 4.5:1 an und
          verschiebt den Akzent, bis seine Schrift darauf 4.5:1 hält. Farbton
          und Sättigung bleiben. Exit 1, wenn ein Theme von Hand zu lösen ist.

  build   Erzeugt einen Token-Block aus einer HSL-Vorgabe und *löst* dabei die
          Werte, an denen ein Grenzwert hängt, statt sie zu raten.

  beispiel  Schreibt ein Beispiel-Rezept für `build` auf die Standardausgabe.

  export  Gibt alle Paletten als Markdown auf die Standardausgabe — zum
          Nebeneinanderlesen, wenn einen die Werte im Zusammenhang
          interessieren.

          Ausdrücklich **nicht**, um daraus eine zweite Liste anzulegen. Der
          Skill `ux-conventions` führte einmal eine (`references/themes.md`);
          sie ist entfernt, weil eine Datei außerhalb dieses Repos von keinem
          Test bewacht werden kann und deshalb sicher irgendwann etwas
          anderes behauptet als `tokens.css`. Genau so ist es passiert.
          Wer die Werte braucht, erzeugt sie sich hiermit neu.

Warum HSL und nicht Hex: Ein Theme wird über Farbton und Sättigung entworfen,
und genau die sieht man einem Hex-Wert nicht an. Ein real vorgekommener Fall:
Ein Theme, das nach der Firmenfarbe benannt war, lag 40° neben ihr — in Hex
fällt das niemandem auf, in HSL steht es als Zahl da.

Warum lösen statt setzen: Ebenfalls ein realer Fall. Ein von Hand gesetztes
`--text-muted` verfehlte 4.5:1 gegen die Kartenfläche um knapp einen Punkt und
stand so über Monate im Basis-Theme. Ein gerechneter Wert kann das nicht.
"""

from __future__ import annotations

import argparse
import colorsys
import json
import re
import sys
from pathlib import Path

# ─── Ausgabe ────────────────────────────────────────────────────────────────

ROT = "\033[31m"
GRUEN = "\033[32m"
GELB = "\033[33m"
BLAU = "\033[34m"
GRAU = "\033[90m"
FETT = "\033[1m"
AUS = "\033[0m"

FARBIG = sys.stdout.isatty()


def faerbe(text: str, farbe: str) -> str:
    """Färbt Text, solange die Ausgabe auf einem Terminal landet."""
    return f"{farbe}{text}{AUS}" if FARBIG else text


# ─── Farbrechnung ───────────────────────────────────────────────────────────

Farbe = tuple[int, int, int]


def aus_hsl(h: float, s: float, lightness: float) -> Farbe:
    """HSL in Grad/Prozent → RGB-Tripel, wie die Token es erwarten."""
    r, g, b = colorsys.hls_to_rgb((h % 360) / 360, lightness / 100, s / 100)
    return tuple(round(v * 255) for v in (r, g, b))


def nach_hsl(c: Farbe) -> tuple[int, int, int]:
    """RGB-Tripel → HSL in Grad/Prozent, gerundet."""
    h, l, s = colorsys.rgb_to_hls(*(v / 255 for v in c))
    return round(h * 360), round(s * 100), round(l * 100)


def _linear(kanal: int) -> float:
    c = kanal / 255
    return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4


def leuchtdichte(c: Farbe) -> float:
    """Relative Leuchtdichte nach WCAG."""
    return 0.2126 * _linear(c[0]) + 0.7152 * _linear(c[1]) + 0.0722 * _linear(c[2])


def kontrast(a: Farbe, b: Farbe) -> float:
    """Kontrastverhältnis zweier Farben, 1.0 bis 21.0."""
    hell, dunkel = sorted((leuchtdichte(a), leuchtdichte(b)), reverse=True)
    return round((hell + 0.05) / (dunkel + 0.05), 2)


def farbabstand(a: float, b: float) -> int:
    """Kleinerer Winkel zwischen zwei Farbtönen, 0 bis 180 Grad."""
    d = abs(a - b) % 360
    return round(min(d, 360 - d))


def loese_helligkeit(h: float, s: float, grund: Farbe, ziel: float) -> int:
    """Kleinste Helligkeit in Prozent, die gegen `grund` noch `ziel`:1 erreicht.

    Sucht von dunkel nach hell, nimmt also den zurückhaltendsten Wert, der die
    Anforderung gerade erfüllt — leiser Text soll leise bleiben.
    """
    for lightness in range(10, 101):
        if kontrast(aus_hsl(h, s, lightness), grund) >= ziel:
            return lightness
    raise ValueError(f"kein Wert erreicht {ziel}:1 gegen {als_hex(grund)}")


def als_hex(c: Farbe) -> str:
    return "#%02x%02x%02x" % c


# ─── Token-Datei lesen ──────────────────────────────────────────────────────

# Rückfallkette: Wer einen dieser Token nicht setzt, bekommt die Farbe rechts.
# Steht so in `tokens.css` an den Token selbst und muss hier stehen, sonst
# meldete `_ursache` in einer Datei ohne diese Verweise fälschlich „fehlt".
# `tests/themeTokens.spec.ts` vergleicht beide.
RUECKFALL = {
    "--surface-header": "--surface-page",
    "--surface-statusbar": "--surface-card",
    "--text-bar": "--text-primary",
    "--text-bar-secondary": "--text-secondary",
    "--text-bar-muted": "--text-muted",
    "--text-bar-accent": "--accent",
    "--border-bar": "--border-default",
    "--focus-ring": "--text-primary",
}

# Die Leisten liegen durchscheinend über der Seitenfläche. Was ein Nutzer sieht,
# ist keine der beiden Farben, sondern ihre Mischung — gegen die wird gemessen.
# Ergebnis steht je Theme unter `<flaeche>-gerendert`; diese Namen sind
# **berechnet** und stehen nicht in `tokens.css`.
GERENDERT = {
    "--surface-header": "--surface-header-alpha",
    "--surface-statusbar": "--surface-statusbar-alpha",
}

_TRIPEL = re.compile(r"^\d{1,3}\s+\d{1,3}\s+\d{1,3}$")
_VERWEIS = re.compile(r"^var\(\s*(--[\w-]+)\s*\)$")


_BLOCK = re.compile(r"([^{}]+)\{([^}]*)\}")
_THEME_SELEKTOR = re.compile(r"^:root\[data-theme=['\"]([\w-]+)['\"]\]$")


def _bloecke(text: str) -> tuple[dict[str, str], dict[str, dict[str, str]]]:
    """Zerlegt eine Token-Datei in Grundschicht und Themes.

    Grundschicht sind alle `:root { … }` ohne Attribut — dort stehen die
    themeunabhängigen Werte und die Rückfälle. Themes sind
    `:root[data-theme='name'] { … }`.

    **Jeder Selektor einer Gruppe zählt einzeln.** Ein früherer Ausdruck band
    den Block direkt an *einen* `:root…`-Selektor und traf bei
    `:root[data-theme='paper'], :root[data-theme='mono'] { … }` nur den
    letzten — `paper` bekam die Werte nicht und wurde mit der Vorgabe
    gemessen. Der Prüfer meldete deshalb „in Ordnung" für einen Wert, der so
    nirgends steht. Kommentare fliegen vorher raus, sonst liest der Ausdruck
    Fließtext als Selektor.
    """
    grund: dict[str, str] = {}
    themes: dict[str, dict[str, str]] = {}
    ohne_kommentare = re.sub(r"/\*[\s\S]*?\*/", "", text)

    for treffer in _BLOCK.finditer(ohne_kommentare):
        werte = {
            name: wert.strip()
            for name, wert in re.findall(r"(--[\w-]+)\s*:\s*([^;]+);", treffer.group(2))
        }
        if not werte:
            continue

        for selektor in treffer.group(1).split(","):
            selektor = selektor.strip()
            theme = _THEME_SELEKTOR.match(selektor)
            if theme:
                themes.setdefault(theme.group(1), {}).update(werte)
            elif selektor == ":root":
                grund.update(werte)

    return grund, themes


def _aufloesen(name: str, eigene: dict[str, str], grund: dict[str, str],
               tiefe: int = 0) -> Farbe | None:
    """Löst einen Token-Namen zu einer Farbe auf — über var() und Rückfall."""
    if tiefe > 8:
        return None

    roh = eigene.get(name, grund.get(name))
    if roh is None:
        ziel = RUECKFALL.get(name)
        return _aufloesen(ziel, eigene, grund, tiefe + 1) if ziel else None

    if _TRIPEL.match(roh):
        return tuple(int(x) for x in roh.split())

    verweis = _VERWEIS.match(roh)
    if verweis:
        return _aufloesen(verweis.group(1), eigene, grund, tiefe + 1)

    return None


def _folgt(name: str, ziel: str, eigene: dict[str, str], grund: dict[str, str]) -> bool:
    """Bekommt `name` seinen Wert von `ziel` — über var() oder Rückfall?"""
    for _ in range(8):
        if name == ziel:
            return True
        roh = eigene.get(name, grund.get(name))
        verweis = _VERWEIS.match(roh) if roh is not None else None
        weiter = verweis.group(1) if verweis else RUECKFALL.get(name) if roh is None else None
        if weiter is None:
            return False
        name = weiter
    return False


def _zahl(name: str, eigene: dict[str, str], grund: dict[str, str]) -> float | None:
    """Liest einen Token, der keine Farbe ist, sondern eine blanke Zahl."""
    roh = eigene.get(name, grund.get(name))
    try:
        return float(roh) if roh is not None else None
    except ValueError:
        return None


def _mischen(oben: Farbe, unten: Farbe, alpha: float) -> Farbe:
    """Legt `oben` mit `alpha` über `unten` — das sieht der Nutzer."""
    return tuple(round(o * alpha + u * (1 - alpha)) for o, u in zip(oben, unten))


def lies_themes(pfad: Path) -> dict[str, dict[str, Farbe]]:
    """Liest alle Themes einer Token-Datei als aufgelöste Farbwerte.

    Zusätzlich zu den Token in der Datei stehen danach die **gerenderten**
    Leisten-Flächen bereit (`…-gerendert`). Sie sind der Grund, warum ein
    durchscheinender Kopf nicht mehr gegen seinen eigenen Token gemessen wird:
    Über hellem Inhalt wird eine dunkle Leiste sichtbar heller, und helle
    Schrift darauf trägt dann **weniger**, nicht mehr.
    """
    grund, roh = _bloecke(pfad.read_text(encoding="utf-8"))
    namen = sorted({k for werte in roh.values() for k in werte} | set(grund) | set(RUECKFALL))

    ergebnis: dict[str, dict[str, Farbe]] = {}
    for theme, eigene in roh.items():
        aufgeloest = {}
        for token in namen:
            farbe = _aufloesen(token, eigene, grund)
            if farbe is not None:
                aufgeloest[token] = farbe

        seite = aufgeloest.get("--surface-page")
        for flaeche, alpha_token in GERENDERT.items():
            oben = aufgeloest.get(flaeche)
            alpha = _zahl(alpha_token, eigene, grund)
            if oben is not None and seite is not None and alpha is not None:
                aufgeloest[f"{flaeche}-gerendert"] = _mischen(oben, seite, alpha)

        ergebnis[theme] = aufgeloest
    return ergebnis


# ─── Prüfung ────────────────────────────────────────────────────────────────

# (Vordergrund, Hintergrund, Grenzwert, hart?, Begründung)
REGELN = [
    ("--text-primary", "--surface-card", 7.0, True, "Fließtext auf der Karte"),
    ("--text-secondary", "--surface-card", 4.5, True, "zweite Ebene auf der Karte"),
    ("--text-muted", "--surface-card", 4.5, True, "Beschriftungen auf der Karte"),
    ("--accent-contrast", "--accent", 4.5, True, "Text auf der Akzentfläche"),
    # Gegen die **gerenderte** Leiste, nicht gegen ihren Token: Die Leisten
    # laufen durchscheinend, und über hellem Inhalt wird eine dunkle Leiste
    # sichtbar heller. Gegen den Token gerechnet galt `sepia` als in Ordnung,
    # während der Verweis dort tatsächlich bei 2.27:1 lag.
    ("--text-bar", "--surface-header-gerendert", 7.0, True, "Text in der Kopfzeile"),
    ("--text-bar-secondary", "--surface-header-gerendert", 4.5, True, "Menüpunkte in der Kopfzeile"),
    ("--text-bar-muted", "--surface-header-gerendert", 4.5, True, "leiser Text in der Kopfzeile"),
    ("--text-bar-muted", "--surface-statusbar-gerendert", 4.5, True, "leiser Text in der Statuszeile"),
    # Diese beiden wurden bisher **gar nicht** gemessen — genau sie rissen.
    ("--brand-word", "--surface-header-gerendert", 4.5, True, "Wortmarke in der Kopfzeile"),
    ("--text-bar-accent", "--surface-statusbar-gerendert", 4.5, True, "Verweis in der Statuszeile"),
    ("--text-muted", "--surface-raised", 4.5, False, "Beschriftungen auf Menüs und Popovern"),
    # WCAG 1.4.11: Der Rand ist alles, woran man ein leeres Kästchen erkennt.
    # Die Farbe wählt die Naive-Brücke (`src/theme/naive.ts`, `Checkbox`).
    # Die Karte fehlt hier, weil dasselbe Paar oben schon strenger geprüft wird.
    ("--text-muted", "--surface-page", 3.0, True, "Rand des leeren Kästchens auf der Seite"),
    ("--text-muted", "--surface-raised", 3.0, True, "Rand des leeren Kästchens im Dialog"),
    ("--text-primary", "--surface-page", 3.0, True, "Rand des leeren Kästchens mit Fokus oder Mauszeiger auf der Seite"),
    ("--text-primary", "--surface-raised", 3.0, True, "Rand des leeren Kästchens mit Fokus oder Mauszeiger im Dialog"),
    # WCAG 2.4.11 und 1.4.11: Der Ring liegt mit Abstand um das Element, also auf
    # der Fläche dahinter. Auf den Leisten ist er `--text-bar`; die Kopfzeile ist
    # damit oben schon strenger geprüft.
    ("--focus-ring", "--surface-page", 3.0, True, "Fokusring auf der Seite"),
    ("--focus-ring", "--surface-card", 3.0, True, "Fokusring auf der Karte"),
    ("--focus-ring", "--surface-raised", 3.0, True, "Fokusring im Dialog"),
    ("--text-bar", "--surface-statusbar-gerendert", 3.0, True, "Fokusring in der Statuszeile"),
    ("--accent", "--surface-card", 3.0, False, "Akzent als Fläche erkennbar"),
    ("--brand-contrast", "--brand-from", 3.0, False, "Zeichen auf der Plakette (heller Pol)"),
    ("--brand-contrast", "--brand-to", 3.0, False, "Zeichen auf der Plakette (dunkler Pol)"),
]


def _ursache(name: str, token: dict[str, Farbe]) -> str:
    """Der Token, der in der Datei fehlt, wenn `name` keinen Wert hat.

    Eine gerenderte Fläche steht nicht in der Datei, und ein Leisten-Token darf
    fehlen. Genannt wird deshalb, was man tatsächlich eintragen muss.
    """
    flaeche = name.removesuffix("-gerendert")
    if flaeche != name:
        for teil in (flaeche, "--surface-page"):
            if teil not in token:
                return _ursache(teil, token)
        return GERENDERT[flaeche]
    ziel = RUECKFALL.get(name)
    return _ursache(ziel, token) if ziel and ziel not in token else name


def pruefe(token: dict[str, Farbe]) -> tuple[list[str], list[str]]:
    """Misst ein Theme gegen alle Regeln. Liefert (Fehler, Warnungen).

    Ein Paar, das sich nicht messen lässt, ist kein bestandenes: Fehlt einer
    harten Regel ein Token, ist das ein Fehler, je Token einmal genannt.
    """
    fehler, warnungen = [], []
    gemeldet: set[str] = set()

    # Harte Regeln zuerst, damit ein fehlender Token dort landet, wo er mehr wiegt.
    for vorn, hinten, grenze, hart, warum in sorted(REGELN, key=lambda regel: not regel[3]):
        a, b = token.get(vorn), token.get(hinten)
        if a is None or b is None:
            for name in (vorn, hinten):
                ursache = _ursache(name, token)
                if name not in token and ursache not in gemeldet:
                    gemeldet.add(ursache)
                    satz = f"{ursache} fehlt oder ist unlesbar — nicht messbar: {warum}"
                    (fehler if hart else warnungen).append(satz)
            continue
        wert = kontrast(a, b)
        if wert < grenze:
            satz = f"{vorn} auf {hinten}: {wert}:1 < {grenze}:1 — {warum}"
            (fehler if hart else warnungen).append(satz)

    return fehler, warnungen


def zonen(token: dict[str, Farbe]) -> str:
    """Beschreibt, wie deutlich sich Kopf, Inhalt und Fuß voneinander abheben.

    Zwei Zahlen je Paar: Kontrastverhältnis (Helligkeit) und Farbtonabstand.
    Beides ist nötig — das Verhältnis allein ist für Farbton blind und meldet
    1.02 für eine lila Leiste auf bernsteinfarbenem Grund.
    """
    kopf, seite, fuss = (token.get(k) for k in
                         ("--surface-header", "--surface-page", "--surface-statusbar"))
    if not all((kopf, seite, fuss)):
        return ""

    return (f"Kopf/Inhalt {kontrast(kopf, seite)} ({farbabstand(nach_hsl(kopf)[0], nach_hsl(seite)[0])}°) · "
            f"Fuß/Inhalt {kontrast(fuss, seite)} ({farbabstand(nach_hsl(fuss)[0], nach_hsl(seite)[0])}°) · "
            f"Kopf/Fuß {kontrast(kopf, fuss)}")


def befehl_check(pfad: Path, ausführlich: bool) -> int:
    """Misst alle Themes einer Datei. Rückgabe ist der Exit-Code."""
    themes = lies_themes(pfad)
    if not themes:
        print(faerbe(f"Keine Themes in {pfad} gefunden.", ROT), file=sys.stderr)
        return 2

    print(f"{faerbe(str(pfad), FETT)} — {len(themes)} Themes\n")
    kaputt = 0

    for name in sorted(themes):
        token = themes[name]
        fehler, warnungen = pruefe(token)
        if fehler:
            kaputt += 1
            zeichen, farbe = "FEHLER", ROT
        elif warnungen:
            zeichen, farbe = "Hinweis", GELB
        else:
            zeichen, farbe = "in Ordnung", GRUEN

        seite = token.get("--surface-page")
        ton = f"{nach_hsl(seite)[0]}°/{nach_hsl(seite)[1]}%" if seite else "—"
        print(f"  {faerbe(name.ljust(12), FETT)} {faerbe(zeichen.ljust(11), farbe)} {faerbe(ton, GRAU)}")

        for satz in fehler:
            print(f"      {faerbe('✗', ROT)} {satz}")
        for satz in warnungen:
            print(f"      {faerbe('!', GELB)} {satz}")
        if ausführlich and (beschreibung := zonen(token)):
            print(f"      {faerbe('·', BLAU)} {beschreibung}")

    print()
    if kaputt:
        print(faerbe(f"{kaputt} Theme(s) mit Fehlern.", ROT))
        return 1
    print(faerbe("Alle harten Grenzwerte eingehalten.", GRUEN))
    return 0


# ─── Reparieren ─────────────────────────────────────────────────────────────

def naechster_wert(c: Farbe, gruende: list[Farbe], ziel: float) -> Farbe:
    """Kleinste Helligkeitsänderung, die gegen *alle* Gründe `ziel` erreicht.

    Ausgehend vom heutigen Wert, in die Richtung, die den Kontrast erhöht. Ein
    gemeinsamer Zielwert für alle Themes gliche sie einander an und nähme ihnen
    genau das, was sie unterscheidet. Gelingt es dort nicht, folgt die andere:
    Leise Schrift kann heller als die Karte und dunkler als die Kopfzeile sein.
    """
    h, s, start = nach_hsl(c)
    richtung = 1 if leuchtdichte(c) > leuchtdichte(max(gruende, key=leuchtdichte)) else -1

    for schritt in (richtung, -richtung):
        for lightness in range(start, 101 if schritt > 0 else -1, schritt):
            kandidat = aus_hsl(h, s, lightness)
            if all(kontrast(kandidat, g) >= ziel for g in gruende):
                return kandidat
    raise ValueError(f"kein Wert erreicht {ziel}:1")


def _flaechen_fuer(token: dict[str, Farbe], eigener_leistenwert: bool) -> list[Farbe]:
    """Flächen, gegen die eine leise Textstufe beim Reparieren bestehen muss.

    `--surface-raised` fehlt hier bewusst: `--text-secondary` hält 4.5:1 meist
    schon, dann bewegt sich nur `--text-muted`, und der Abstand zwischen beiden
    schrumpft. Gemessen sank er beim Lösen gegen `raised` auf 8 % (forest) und
    rund 4 % (slate) — dann gibt es keine leise Stufe mehr. Menüs sind kurzlebig, eine Tabelle liest man minutenlang.

    Die Leisten zählen nur mit, wenn das Theme dort keinen eigenen Wert hat:
    Bei hellem Inhalt zwischen dunklen Leisten kann keine einzelne Farbe beides.
    Gemessen wird wie in `check` gegen die gerenderte Leiste.
    """
    flaechen = [token["--surface-card"]]
    if not eigener_leistenwert:
        gerendert = (token.get(f"{leiste}-gerendert", token.get(leiste)) for leiste in GERENDERT)
        flaechen.extend(flaeche for flaeche in gerendert if flaeche is not None)
    return flaechen


def befehl_repair(pfad: Path, schreiben: bool) -> int:
    """Hebt die leisen Stufen auf 4.5:1 an, ohne Farbton und Sättigung zu ändern.

    Rückgabe ist der Exit-Code: 1, wenn ein Theme von Hand gelöst werden muss.
    """
    text = pfad.read_text(encoding="utf-8")
    themes = lies_themes(pfad)
    grund, roh = _bloecke(text)
    aenderungen: list[tuple[str, str, Farbe, Farbe]] = []
    offen: list[str] = []

    for name in sorted(themes):
        token = themes[name]
        if "--surface-card" not in token:
            continue

        for stufe, leisten_token in (("--text-secondary", "--text-bar-secondary"),
                                     ("--text-muted", "--text-bar-muted")):
            alt = token.get(stufe)
            eigener = not _folgt(leisten_token, stufe, roh[name], grund)
            gruende = _flaechen_fuer(token, eigener)
            if alt and not all(kontrast(alt, g) >= 4.5 for g in gruende):
                try:
                    aenderungen.append((name, stufe, alt, naechster_wert(alt, gruende, 4.5)))
                except ValueError:
                    offen.append(f"{name}: {stufe} trägt nicht auf Karte und Leisten zugleich — "
                                 f"{leisten_token} im Theme eigens setzen")

        # Am Akzent bewegt sich die Fläche, nicht die Schrift: Letztere ist oft
        # schon weiß oder schwarz, dann gibt es keine Richtung mehr.
        akzent, schrift = token.get("--accent"), token.get("--accent-contrast")
        if akzent and schrift and kontrast(akzent, schrift) < 4.5:
            aenderungen.append((name, "--accent", akzent, naechster_wert(akzent, [schrift], 4.5)))

    for satz in offen:
        print(f"{faerbe('✗', ROT)} {satz}", file=sys.stderr)
    code = 1 if offen else 0

    if not aenderungen:
        if not offen:
            print(faerbe("Nichts zu tun — alle leisen Stufen halten 4.5:1.", GRUEN))
        return code

    print(f"{'Theme':12} {'Token':20} {'vorher':>9} {'nachher':>9}")
    print("─" * 54)
    for name, stufe, alt, neu in aenderungen:
        print(f"{name:12} {stufe:20} {als_hex(alt):>9} {faerbe(als_hex(neu).rjust(9), GRUEN)}")
        if schreiben:
            text = _ersetze(text, name, stufe, neu)

    if schreiben:
        pfad.write_text(text, encoding="utf-8")
        print(faerbe(f"\n{len(aenderungen)} Werte geschrieben.", GRUEN))
    else:
        print(faerbe("\nProbelauf — mit --schreiben anwenden.", GELB))
    return code


def _ersetze(text: str, theme: str, token: str, neu: Farbe) -> str:
    """Schreibt einen Token-Wert in den Block, der ihn tatsächlich enthält.

    Ein Theme-Name kann mehrfach in der Datei stehen — neben seiner Palette
    auch in Sammelselektoren wie
    `:root[data-theme='paper'], :root[data-theme='mono'] { --brand-word: … }`.
    Ein `search` trifft den erstbesten und schreibt ins Leere, ohne zu meckern.
    """
    muster = rf"(:root\[data-theme='{theme}'\]\s*\{{)([^}}]*)(\}})"
    treffer = [m for m in re.finditer(muster, text) if token in m.group(2)]
    if not treffer:
        raise ValueError(f"{theme}: {token} in keinem Block gefunden")

    block = treffer[0]
    ersetzt = re.sub(rf"({re.escape(token)}\s*:\s*)[^;]+;",
                     rf"\g<1>{neu[0]} {neu[1]} {neu[2]};", block.group(2))
    return text[:block.start(2)] + ersetzt + text[block.end(2):]


# ─── Ausgeben ───────────────────────────────────────────────────────────────

# Reihenfolge und Gruppierung der Zeilen im ausgegebenen Block. Bewusst fest
# und nicht nach Fundstelle: Nur so lassen sich zwei Stände — vor und nach
# einer Änderung — zeilenweise vergleichen. Ein Diff ist die halbe Prüfung.
AUSGABE_ZEILEN = [
    ("--surface-page", "--surface-card"),
    ("--surface-raised", "--surface-sunken"),
    ("--surface-header", "--surface-statusbar"),
    ("--text-primary", "--text-secondary", "--text-muted"),
    ("--text-bar", "--text-bar-secondary", "--text-bar-muted"),
    ("--border-default", "--border-subtle", "--border-bar"),
    ("--accent", "--accent-contrast"),
]


def befehl_export(pfad: Path) -> int:
    """Gibt die Paletten als Markdown-Blöcke auf die Standardausgabe.

    Der Grund für diesen Unterbefehl: Wer alle Werte im Zusammenhang lesen
    will, soll sie sich **erzeugen** statt sie irgendwo abzulegen. Eine
    abgelegte Liste läuft von der geprüften Datei weg und liefert dann genau
    die Werte, die hier gerade korrigiert wurden — so ist es einmal passiert,
    und deshalb gibt es die frühere `references/themes.md` nicht mehr.

    Ausgegeben werden nur die Werte, die ein Theme **selbst** setzt. Was über
    den Rückfall kommt, gehört nicht in die Palette — es stünde dort als
    Wiederholung und würde beim nächsten Abgleich als Unterschied gelesen.
    """
    roh_text = pfad.read_text(encoding="utf-8")
    _, roh = _bloecke(roh_text)

    for name in sorted(roh):
        eigene = {k: v for k, v in roh[name].items() if _TRIPEL.match(v)}
        if "--surface-page" not in eigene:
            continue  # kein Palettenblock, etwa ein Sammelselektor

        print(f"### {name}\n")
        print("```css")
        for gruppe in AUSGABE_ZEILEN:
            teile = [f"{token}: {eigene[token]};" for token in gruppe if token in eigene]
            if teile:
                print(" ".join(teile))
        print("```\n")
    return 0


# ─── Erzeugen ───────────────────────────────────────────────────────────────

FEST = """  --asset-stocks: 57 135 229;
  --asset-bonds: 213 81 129;
  --asset-metals: 201 133 0;
  --asset-moneymarket: 144 133 233;
  --asset-cash: 25 158 112;

  --status-ok: 25 158 112;
  --status-near: 217 119 6;
  --status-out: 224 82 82;"""


def befehl_build(pfad: Path) -> int:
    """Erzeugt einen Token-Block aus einer HSL-Vorgabe."""
    rezept = json.loads(pfad.read_text(encoding="utf-8"))
    name = rezept["name"]
    flaechen = {k: aus_hsl(*v) for k, v in rezept["surfaces"].items()}
    leisten = {k: aus_hsl(*v) for k, v in rezept.get("bars", {}).items()}
    raender = {k: aus_hsl(*v) for k, v in rezept.get("borders", {}).items()}
    ton = rezept.get("textHue", rezept["surfaces"]["page"][0])

    # Leiser Text wird gegen die *hellste* Fläche gelöst, auf der er vorkommt —
    # nicht nur gegen die Karte. Sonst trägt er auf Menüs oder einer hellen
    # Kopfzeile nicht, und die Regel sieht dort nicht hin.
    hellste = max(list(flaechen.values()) + list(leisten.values()), key=leuchtdichte)
    text = {
        "primary": aus_hsl(ton, 30, 96),
        "secondary": aus_hsl(ton, 14, loese_helligkeit(ton, 14, hellste, 6.0)),
        "muted": aus_hsl(ton, 10, loese_helligkeit(ton, 10, hellste, 4.5)),
    }

    akzent_ton = rezept["accent"]["hue"]
    akzent_saettigung = rezept["accent"]["saturation"]
    akzent = aus_hsl(akzent_ton, akzent_saettigung,
                     loese_helligkeit(akzent_ton, akzent_saettigung, flaechen["card"], 4.5))

    zeilen = [f":root[data-theme='{name}'] {{"]
    for schluessel in ("page", "card", "raised", "sunken"):
        zeilen.append(f"  --surface-{schluessel}: {' '.join(map(str, flaechen[schluessel]))};")
    if leisten:
        zeilen.append("")
        for schluessel in ("header", "statusbar"):
            if schluessel in leisten:
                zeilen.append(f"  --surface-{schluessel}: {' '.join(map(str, leisten[schluessel]))};")
    zeilen.append("")
    for schluessel, farbe in text.items():
        zeilen.append(f"  --text-{schluessel}: {' '.join(map(str, farbe))};")
    if leisten:
        bar = aus_hsl(ton, 10, loese_helligkeit(ton, 10, max(leisten.values(), key=leuchtdichte), 4.5))
        zeilen.append(f"  --text-bar-muted: {' '.join(map(str, bar))};")
    zeilen.append("")
    for schluessel, farbe in raender.items():
        zeilen.append(f"  --border-{schluessel}: {' '.join(map(str, farbe))};")
    zeilen.append("")
    zeilen.append(f"  --accent: {' '.join(map(str, akzent))};")
    zeilen.append(f"  --accent-contrast: {' '.join(map(str, flaechen['page']))};")
    zeilen.append("")
    zeilen.append(FEST)
    zeilen.append("}")

    print("\n".join(zeilen))
    # Nach stderr: Die Standardausgabe wird mit `>>` an `tokens.css` gehängt.
    print(f"\n{faerbe('Vorschau für themes.ts:', FETT)}", file=sys.stderr)
    print(f"  page {als_hex(flaechen['page'])}  card {als_hex(flaechen['card'])}"
          f"  ink {als_hex(text['primary'])}  accent {als_hex(akzent)}", file=sys.stderr)
    return 0


# ─── Einstieg ───────────────────────────────────────────────────────────────

BEISPIEL_REZEPT = """{
  "name": "mangolila",
  "textHue": 28,
  "surfaces": {
    "page":   [28, 6,  9],
    "card":   [28, 5, 13],
    "raised": [28, 5, 18],
    "sunken": [28, 7,  6]
  },
  "bars":    { "header": [28, 9, 22], "statusbar": [28, 8, 5] },
  "borders": { "default": [28, 6, 23], "subtle": [28, 6, 16], "bar": [28, 9, 31] },
  "accent":  { "hue": 19, "saturation": 79 }
}"""


def main() -> int:
    parser = argparse.ArgumentParser(
        prog="theme-tokens.py",
        description="Themes prüfen und erzeugen — nach den Grenzwerten in REGELN.",
        epilog=(
            "Beispiele:\n"
            "  theme-tokens.py check src/styles/tokens.css --zonen\n"
            "  theme-tokens.py repair src/styles/tokens.css            # Probelauf\n"
            "  theme-tokens.py repair src/styles/tokens.css --schreiben\n"
            "  theme-tokens.py export src/styles/tokens.css   # alle Paletten lesen\n"
            "  theme-tokens.py beispiel > rezept.json\n"
            "  theme-tokens.py build rezept.json >> src/styles/tokens.css\n\n"
            "`check` liefert Exit-Code 1, sobald ein harter Grenzwert reißt oder ein Token\n"
            "dafür fehlt — damit taugt es als Make-Target oder Vor-dem-Commit-Prüfung.\n\n"
            "`build` und `repair` unterscheiden sich absichtlich: Beim Erzeugen werden\n"
            "beide leisen Textstufen gegen die hellste Fläche gelöst (6:1 und 4.5:1),\n"
            "beim Reparieren nur gegen die Karte (je 4.5:1) und gegen die Leisten, wenn das\n"
            "Theme dort keinen eigenen Wert setzt.\n"
            "Gegen --surface-raised zu lösen würde die beiden Stufen dort\n"
            "ineinanderlaufen lassen; das bleibt deshalb ein weicher Hinweis."
        ),
        formatter_class=argparse.RawDescriptionHelpFormatter,
    )
    unter = parser.add_subparsers(dest="befehl", required=True)

    p_check = unter.add_parser("check", help="Token-Datei gegen alle Grenzwerte messen")
    p_check.add_argument("datei", type=Path, help="SCSS- oder CSS-Datei mit den Token")
    p_check.add_argument("--zonen", action="store_true",
                         help="zusätzlich die Trennung von Kopf, Inhalt und Fuß ausgeben")

    p_repair = unter.add_parser("repair", help="leise Stufen und Akzent bestehender Themes auf 4.5:1 bringen")
    p_repair.add_argument("datei", type=Path, help="SCSS- oder CSS-Datei mit den Token")
    p_repair.add_argument("--schreiben", action="store_true",
                          help="Änderungen anwenden statt nur anzeigen")

    p_export = unter.add_parser("export", help="alle Paletten als Markdown ausgeben")
    p_export.add_argument("datei", type=Path, help="SCSS- oder CSS-Datei mit den Token")

    p_build = unter.add_parser("build", help="Token-Block aus einer HSL-Vorgabe erzeugen")
    p_build.add_argument("rezept", type=Path, help="JSON-Datei, Aufbau siehe `beispiel`")

    unter.add_parser("beispiel", help="Beispiel-Rezept auf die Standardausgabe schreiben")

    args = parser.parse_args()

    try:
        if args.befehl == "check":
            return befehl_check(args.datei, args.zonen)
        if args.befehl == "repair":
            return befehl_repair(args.datei, args.schreiben)
        if args.befehl == "export":
            return befehl_export(args.datei)
        if args.befehl == "build":
            return befehl_build(args.rezept)
        print(BEISPIEL_REZEPT)
        return 0
    except FileNotFoundError as fehler:
        print(faerbe(f"Datei nicht gefunden: {fehler.filename}", ROT), file=sys.stderr)
        return 2
    except (json.JSONDecodeError, KeyError, ValueError) as fehler:
        print(faerbe(f"Rezept oder Werte unbrauchbar: {fehler}", ROT), file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
