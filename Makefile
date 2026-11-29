SHELL := bash

.DEFAULT_GOAL := help

# Werte von der Kommandozeile unausgewertet übernehmen, vor dem ersten $(shell …): Make exportiert
# eine Variable von der Kommandozeile und wertet sie dabei aus; aus „$HOME“ würde „OME“, und ein
# $(shell …) darin liefe. Im Rezept stehen sie nur als "$${NAME:-}".
#   MSG       Nachricht für tag-*
#   CONFIRM   Sicherheitscheck für publish
#   NPM_ARGS  geht unverändert an npm publish, etwa --otp=123456
#   CHANGELOG_LANGUAGE  Sprache von CHANGELOG.md (siehe Versionierung), Vorgabe en
override MSG      := $(value MSG)
override CONFIRM  := $(value CONFIRM)
override NPM_ARGS := $(value NPM_ARGS)
override CHANGELOG_LANGUAGE := $(or $(value CHANGELOG_LANGUAGE),en)
export MSG CONFIRM NPM_ARGS CHANGELOG_LANGUAGE

WORKSPACE    := $(CURDIR)
WORKSPACE_SQ := '$(subst ','\'',$(WORKSPACE))'
PROJECT_NAME := $(shell basename -- $(WORKSPACE_SQ))
# Werte von außen nur über die Umgebung in Rezepte geben ("$${WORKSPACE}"): ein $(…), Backtick
# oder Apostroph im Checkout-Pfad wertete die Shell sonst aus.
export WORKSPACE WORKSPACE_SQ PROJECT_NAME

# Release-Tags der Werkzeuge und von DevTools selbst stehen in .dev-tools.conf.sh. Aufgerufen
# wird das einmal je Rechner installierte devtools (Starter); es gibt an DEVTOOLS_TAG weiter,
# wenn es älter ist. Mit --project installiert und prüft es die Werkzeuge in .tools/. Ohne die
# Git-Variablen eines Hooks, sonst klonte pip in den Index dieses Repositorys.
include .dev-tools.conf.sh
DEV_TOOLS := env -u GIT_INDEX_FILE -u GIT_DIR -u GIT_WORK_TREE devtools --project
# Bricht ab, wenn der Starter fehlt, und nennt seinen Installationsbefehl mit Quelle und Tag aus
# .dev-tools.conf.sh. Im Rezept vor jedem Aufruf von devtools: @$(REQUIRE_STARTER); …
REQUIRE_STARTER = $(STATUS); command -v devtools >/dev/null || { \
	status ✗ "devtools fehlt: pipx install '$(DEVTOOLS_SOURCE)@$(DEVTOOLS_TAG)'" ERR >&2; exit 1; }

# Werkzeuge aus .tools/ im Checkout (make setup) vorn im PATH. BashLib: ein gesetztes BASH_LIBS,
# sonst die aus .tools/; ein global installiertes zählt nicht. Mit = statt :=, damit ein Target
# nach require-bash-libs (make setup) BashLib aus .tools/ im selben Lauf sieht. Geerbte Werte
# unausgewertet ($(value …)): Ein make setup aus einem Target erbt sie, und ein $(…) im
# Checkout-Pfad liefe sonst als Make-Code.
export PATH := $(WORKSPACE)/.tools/bin:$(value PATH)
ifndef BASH_LIBS
BASH_LIBS = $(shell $(WORKSPACE_SQ)/.tools/bin/bashlib-path 2>/dev/null)
else
override BASH_LIBS := $(value BASH_LIBS)
endif
export BASH_LIBS
# Bash-Libs von CLITheme (cli.lib.sh, make.lib.sh) für help, info, hints und Statuszeilen, ebenso
# aus .tools/ und mit = wie BASH_LIBS.
ifndef CLI_LIBS
CLI_LIBS = $(shell $(WORKSPACE_SQ)/.tools/bin/clilib-path 2>/dev/null)
else
override CLI_LIBS := $(value CLI_LIBS)
endif
export CLI_LIBS
# Theme einmal je make-Lauf statt je Rezeptzeile; ein geerbter Export gilt.
ifndef CLITHEME_EXPORT
CLITHEME_EXPORT := $(shell $(WORKSPACE_SQ)/.tools/bin/clitheme export --bash 2>/dev/null)
else
override CLITHEME_EXPORT := $(value CLITHEME_EXPORT)
endif
export CLITHEME_EXPORT

# $(shell) mit einem Werkzeug aus .tools/: GNU Make vor 4.4 gibt das exportierte PATH nicht an
# $(shell) weiter, und das BASH_ENV von help, info und hints gehört nicht in die Werkzeuge.
TOOL_ENV = unset BASH_ENV; PATH=$(WORKSPACE_SQ)/.tools/bin:"$$PATH"

# Was setup herstellt und require-setup prüft: die npm-Pakete und die Werkzeuge in .tools/.
#
# node_modules hängt nicht direkt an package.json: Dort steht die Version, und jedes Release
# machte die Einrichtung sonst veraltet. devtools tstamp schreibt die Abhängigkeiten ohne
# Version nach .stamps/, und nur, wenn sie sich ändern. Beim Einlesen, damit make -q
# (require-setup) den neuen Stand sieht; in .stamps/, weil npm ci node_modules/ löscht.
NPM_STAMP    := node_modules/.installed
NPM_DEPS     := .stamps/npm.dependencies
TOOLS_STAMP  := .tools/.installed
SETUP_STAMPS := $(NPM_STAMP) $(TOOLS_STAMP)
$(shell $(TOOL_ENV); devtools tstamp $(NPM_DEPS) package.json package-lock.json 2>/dev/null)

# ─── Ausgabe ─────────────────────────────────────────────────────────────────

# Statuszeile „✓ Text“ über printThemeStatus aus cli.lib.sh von CLITheme, ohne CLITheme in .tools/
# schlicht; so bleiben die Meldungen vor make setup lesbar.
# Im Rezept: @$(STATUS); status ✓ "Text" OK   (Rolle OK, WARN oder ERR; Werte über die Umgebung)
STATUS = status() { \
	if [[ -r "$${CLI_LIBS}/cli.lib.sh" ]] && source "$${CLI_LIBS}/cli.lib.sh" 2>/dev/null; \
	then printThemeStatus "$$@"; else printf '  %s %s\n' "$$1" "$$2"; fi; }

# Liste der Makefiles unausgewertet über die Umgebung.
export HELP_FILES = $(value MAKEFILE_LIST)

# help, info und hints laden make.lib.sh von CLITheme (samt cli.lib.sh) über BASH_ENV in jede
# Rezeptzeile; so ergibt eine Rezeptzeile eine Ausgabezeile. Bash wertet BASH_ENV aus, darum der
# Verweis auf CLI_LIBS statt des Pfads. Leer, solange CLITheme in .tools/ fehlt: Das gilt auch
# für die Vorbedingungen require-bash-libs und require-cli-libs.
help info hints: export BASH_ENV := $${CLI_LIBS:+$${CLI_LIBS}/make.lib.sh}

# ─── Hilfe ───────────────────────────────────────────────────────────────────

# Kopf mit Projektname und Version (readProjectVersion aus BashLib), darunter die Targets. Eine
# Beschreibung sagt, was nach dem Target anders ist, nicht welche Schritte laufen.
.PHONY: help
help: require-bash-libs require-cli-libs ## Alle verfügbaren Befehle anzeigen
	@showMakeTargets "$${PROJECT_NAME} $$(source "$${BASH_LIBS}/version.lib.sh" && readProjectVersion)" $${HELP_FILES}

.PHONY: info
info: require-cli-libs ## Umgebung, Pfade und Werkzeugstand anzeigen
	@echo
	@printThemeValue PROJECT_NAME "$${PROJECT_NAME}"
	@printThemeValue WORKSPACE    "$${WORKSPACE}"
	@printThemeValue Paket        "$$(node -p 'require("./package.json").name' 2>/dev/null || echo 'node fehlt')"
	@printThemeValue BASH_LIBS    "$${BASH_LIBS:-nicht gefunden (make setup)}"
	@printThemeValue CLI_LIBS     "$${CLI_LIBS:-nicht gefunden (make setup)}"
	@printThemeHeading "Werkzeuge (.dev-tools.conf.sh)"
	@# devtools status gibt je Werkzeug „  Name  Stand“ aus; Name und Stand gehen einzeln an
	@# printThemeValue, so stehen sie in den Spalten des Themes.
	@set -o pipefail; $(DEV_TOOLS) status 2>/dev/null | while read -r name value; do \
		[[ -z "$$name" ]] || printThemeValue "$$name" "$$value"; done || \
		printThemeValue "Stand" "nicht abrufbar: make setup"
	@echo

# Repo-Adresse (https) und letzter Release-Tag (v[0-9]*) über repo-info aus ProjectTools; es
# lässt nur erlaubte Zeichen durch und gibt sonst einen lesbaren Ersatz aus. Mit = statt := läuft
# es nur, wenn hints die Werte braucht: make setzt sie erst nach den Vorbedingungen ein, also
# nach require-tools.
NO_REPO_INFO := repo-info fehlt: make setup
REPO_URL     = $(or $(shell $(TOOL_ENV); repo-info --url 2>/dev/null),$(NO_REPO_INFO))
RELEASE_TAG  = $(or $(shell $(TOOL_ENV); repo-info --release-tag 2>/dev/null),$(NO_REPO_INFO))

# Den Port des Schaufensters nennt hints nicht: Er steht in showcase/vite.config.ts, und das
# Makefile liest keine Datei selbst aus. dev-ports findet eine Vite-Konfiguration nur im Projekt
# oder über Procfile.dev; vite selbst nennt die Adresse beim Start.
.PHONY: hints
hints: require-cli-libs require-tools ## Links, Aufrufe und Tipps für die tägliche Arbeit
	@printThemeHeading "Links"
	@printThemeValue   "Repository"      '$(REPO_URL)'
	@printThemeValue   "Letzter Release" '$(RELEASE_TAG)'
	@printThemeValue   "npm"             "https://www.npmjs.com/package/$$(node -p 'require("./package.json").name' 2>/dev/null)"
	@printThemeHeading "Schaufenster"
	@printThemeValue   "Starten"         "make dev — Port in showcase/vite.config.ts"
	@printThemeHeading "Einbinden in eine App"
	@printThemeValue   "Installieren"    "npm i $$(node -p 'require("./package.json").name' 2>/dev/null)"
	@printThemeValue   "Regeln"          "Skill ux-conventions — hier liegt nur Urteilsfreies"
	@printThemeHeading "Im Alltag"
	@printThemeValue   "Vor dem Commit"  "make check"
	@printThemeValue   "Paket prüfen"    "make build && make build-check"
	@printThemeValue   "Veröffentlichen" "make tag-minor MSG=\"…\", dann make publish CONFIRM=yes"
	@echo

# ─── Voraussetzungen ─────────────────────────────────────────────────────────

# Ohne Hilfeeintrag: Fehlt BashLib, läuft make setup; fehlt es danach weiter, bricht es mit
# Grund ab. Als Vorbedingung, damit das Target danach BASH_LIBS neu ermittelt. Die Prüfung
# nach setup fragt bashlib-path direkt: BASH_LIBS dieses Targets steht schon fest.
.PHONY: require-bash-libs
require-bash-libs:
	@$(STATUS); test -r "$${BASH_LIBS}/version.lib.sh" || { \
		env -u BASH_ENV $(MAKE) --no-print-directory setup && \
		test -r "$$("$${WORKSPACE}/.tools/bin/bashlib-path")/version.lib.sh"; } || { \
		status ✗ "BashLib fehlt auch nach make setup (.tools/bin/bashlib-path)" ERR >&2; exit 1; }

# Ohne Hilfeeintrag: wie require-bash-libs für die Bash-Libs von CLITheme (help, info, hints).
# Ohne printThemeStatus: Gerade das fehlt dann.
.PHONY: require-cli-libs
require-cli-libs:
	@test -r "$${CLI_LIBS}/make.lib.sh" || { \
		env -u BASH_ENV $(MAKE) --no-print-directory setup && \
		test -r "$$("$${WORKSPACE}/.tools/bin/clilib-path")/make.lib.sh"; } || { \
		echo "  ✗ CLITheme fehlt auch nach make setup (.tools/bin/clilib-path)" >&2; exit 1; }

# Ohne Hilfeeintrag: verlangt ProjectTools in der Version aus .dev-tools.conf.sh. Fehlt es oder
# ist es zu alt, läuft einmal make setup; reicht das nicht (etwa ein Tag, den es nicht gibt),
# nennt devtools den Grund. Ohne BASH_ENV, das hints für seine Vorbedingungen mitsetzt.
.PHONY: require-tools
require-tools:
	@$(REQUIRE_STARTER); $(DEV_TOOLS) check projecttools >/dev/null 2>&1 || \
		{ env -u BASH_ENV $(MAKE) --no-print-directory setup && $(DEV_TOOLS) check projecttools; }

# ─── Setup ───────────────────────────────────────────────────────────────────

##@ Setup

# Der einzige Einrichtungsweg, auch für agent-lessons (worktree_setup: make setup). Wiederholbar:
# Die Stempel machen einen eingerichteten Stand zum Nulllauf. Die Werkzeuge kommen nach .tools/
# im Checkout; außerhalb ändert setup nur den npm-Cache und core.hooksPath. Das steht in der
# gemeinsamen Git-Konfiguration und gilt damit für alle Worktrees des Repositorys; jeder löst
# .githooks in seiner eigenen Wurzel auf.
.PHONY: setup
setup: ## Bereit zum Entwickeln: Pakete, .tools/, Doku-Prüfung beim Commit
	@git config core.hooksPath .githooks
	@$(MAKE) -s --no-print-directory $(SETUP_STAMPS)

# Stempelregeln: nur setup erreicht sie; neu, sobald eine Abhängigkeit sich ändert.
$(NPM_STAMP): $(NPM_DEPS)
	@npm ci --no-audit --no-fund
	@touch "$@"

# Fehlt der Stempel (etwa ohne devtools beim Einlesen), legt diese Regel ihn an.
$(NPM_DEPS):
	@$(REQUIRE_STARTER); devtools tstamp "$@" package.json package-lock.json

# Werkzeuge auf Quelle und Tag aus .dev-tools.conf.sh nach .tools/; devtools meldet je Werkzeug
# eine Zeile. Mit rechnerlokaler Zuordnung von DevTools kommen sie aus den lokalen Repos.
$(TOOLS_STAMP): .dev-tools.conf.sh
	@$(REQUIRE_STARTER); $(DEV_TOOLS) install
	@touch "$@"

# Ohne Hilfeeintrag: Fehlt die Einrichtung oder ist sie veraltet (ein Stempel fehlt oder ist
# älter als seine Abhängigkeit), läuft make setup; sonst nichts. Braucht kein BashLib, das im
# frischen Klon erst mit setup kommt.
.PHONY: require-setup
require-setup:
	@$(MAKE) --no-print-directory --question $(SETUP_STAMPS) 2>/dev/null || \
		$(MAKE) --no-print-directory setup

# Setzt den Checkout zurück; das nächste Target, das die Einrichtung braucht, ruft make setup
# selbst auf. Die Pfade stehen fest im Rezept, nicht in einer Variable, die ein Make-Argument
# überschreiben könnte.
.PHONY: clean
clean: ## Checkout zurückgesetzt: npm-Pakete, .tools/ und Bauergebnisse weg
	@rm -rf -- node_modules .tools .stamps dist dist-showcase .vite .eslintcache showcase/*.tsbuildinfo *.tsbuildinfo
	@$(STATUS); status ✓ "Checkout zurückgesetzt, neu einrichten: make setup" OK

# ─── Status ──────────────────────────────────────────────────────────────────

##@ Status

# Was „Status“ heißt, liegt in ProjectTools; .repo-status.conf.sh nennt nur, welche Repos.
.PHONY: status
status: require-tools ## Git-Status des Repos und offene Issues anzeigen
	@repo-status --show

# ─── Entwicklung ─────────────────────────────────────────────────────────────

##@ Entwicklung

.PHONY: dev
dev: require-setup ## Schaufenster läuft mit Neuladen (Port in showcase/vite.config.ts)
	@npm run dev

.PHONY: build-showcase
build-showcase: require-setup ## Schaufenster gebaut nach dist-showcase/, Typen geprüft
	@npm run build-showcase

.PHONY: preview
preview: require-setup ## Gebautes Schaufenster läuft (Port in showcase/vite.config.ts)
	@npm run preview

# Der volle Prüflauf vor jeder Übergabe, auch für agent-lessons (integration_check: make check).
# Die Reihenfolge geht vom schnellsten Fehler zum langsamsten; das erste rote Ziel bricht ab.
# Der Kontrast-Check der Paletten läuft in test mit (tests/themeContrast.spec.ts): Ein Wächter,
# den man von Hand starten muss, läuft irgendwann nicht mehr. Seine selteneren Unterbefehle
# stehen in python3 scripts/theme-tokens.py --help.
.PHONY: check
check: require-setup typecheck lint test ## Voller Prüflauf — Typen, Lint, Doku, Tests; rot beim ersten Fehler

.PHONY: typecheck
typecheck: require-setup ## Typen von Fundament und Schaufenster geprüft (vue-tsc)
	@npm run typecheck

.PHONY: lint
lint: require-setup ## src/ und showcase/ ohne ESLint-Befund
	@npm run lint

.PHONY: test
test: require-setup docs-check-only ## Doku geprüft, alle Tests samt Kontrast-Check gelaufen (Vitest)
	@npm run test

# Welche Dokumente wie geprüft werden, steht in .docs-check.conf.sh.
DOCS_CHECK_RUN = docs-check --run

.PHONY: docs-check docs-check-only
docs-check: require-setup require-tools ## Doku ohne tote Links, fehlende Pflichtdateien und Interna
	@$(DOCS_CHECK_RUN)

# Ohne Hilfeeintrag: ohne require-setup, für test und die Kopie des Index im pre-commit-Hook
# (.githooks/pre-commit), die vorher selbst einrichten.
docs-check-only: require-tools
	@$(DOCS_CHECK_RUN)

.PHONY: test-watch
test-watch: require-setup ## Tests laufen bei jeder Änderung neu (Vitest)
	@npm run test-watch

# ─── Paket ───────────────────────────────────────────────────────────────────

##@ Paket

# Was eine App über npm bekommt: der Tarball von npm pack, also genau die Dateien aus files in
# package.json. An den Stempeln von setup, damit es selbst einrichtet, was fehlt.
.PHONY: build
build: $(SETUP_STAMPS) ## Paket für Apps ohne Klon als Tarball unter dist/
	@rm -rf -- dist && mkdir dist
	@$(STATUS); file=$$(npm pack --silent --pack-destination dist) && status ✓ "dist/$$file" OK

# Wie eine App auf einem fremden Rechner: Tarball in ein leeres Projekt, dort mit Vite bauen.
# Ablauf und Grenzen im Kopf von scripts/build-check.mjs.
.PHONY: build-check
build-check: ## Gebautes Paket lässt sich in einer fremden App installieren und bauen
	@node scripts/build-check.mjs

# ─── Veröffentlichen ─────────────────────────────────────────────────────────

##@ Veröffentlichen

.PHONY: publish-dry
publish-dry: require-setup ## Zeigt, was veröffentlicht würde, ohne es zu tun
	@npm publish --dry-run

# npm-publish aus ProjectTools verantwortet den ganzen Vorgang: Es meldet an, falls nötig, prüft
# vorher ungecacht, ob die Version schon oben liegt, und sieht nach einem Fehlschlag nach, ob sie
# es trotzdem tut. Die Begründung steht im Kopf des Skripts, nicht hier. Erst mit CONFIRM=yes
# geht überhaupt ein Browser auf. NPM_ARGS wird an Leerzeichen geteilt, nie ausgewertet (set -f
# gegen Platzhalter): make publish CONFIRM=yes NPM_ARGS=--otp=123456
.PHONY: publish
publish: require-tools ##R Paket auf npmjs.org veröffentlicht  [CONFIRM=yes]
	@$(STATUS); [[ "$${CONFIRM:-}" == yes ]] || { \
		status ✗ "Sicherheitscheck: make publish CONFIRM=yes" WARN >&2; exit 1; }
	@set -f; npm-publish --publish $${NPM_ARGS:-}

# ─── Versionierung ───────────────────────────────────────────────────────────

# Nach versioning-conventions: Die Version steht in package.json; sie steht im Kopf von make
# help (readProjectVersion aus BashLib), den letzten Release-Tag nennt make hints. Eigene Targets
# version und tags gibt es nicht. Erhöht wird über tag-version aus ProjectTools.

##@ Versionierung

# Ohne Hilfeeintrag: läuft vor tag-*; verlangt BashLib.
.PHONY: precheck
precheck: require-bash-libs

# CHANGELOG_LANGUAGE setzt die Sprache von CHANGELOG.md unabhängig von der Locale der Shell;
# englisch wie README und npm-Seite. Übernommen im Kopf, unausgewertet wie MSG. Überschreiben:
# make … CHANGELOG_LANGUAGE=de

.PHONY: changelog
changelog: require-tools ## CHANGELOG.md aus Release-Tags und Commits erzeugt (ohne Commit)
	@LANGUAGE="$${CHANGELOG_LANGUAGE}" changelog --generate

# Je Target eine Hilfezeile; showMakeTargets liest nur Zeilen mit einem Target.
.PHONY: tag-major tag-minor tag-patch
tag-major: ## Major-Release, inkompatible Änderung  [MSG="..."]
tag-minor: ## Minor-Release, neue Funktion  [MSG="..."]
tag-patch: ## Patch-Release, Fehlerbehebung  [MSG="..."]

# Version heben und lokal taggen, CHANGELOG.md committen, die Stufe develop auf master
# vorspulen; alles nur lokal, veröffentlicht wird mit git push --follow-tags. Prüfung und Ablauf
# stehen nur in tag-version (ProjectTools): Es bricht ab, solange develop Commits hat, die noch
# nicht auf master sind (nicht abgenommene Tickets). changelog nennt bei Erfolg den Pfad der
# Datei, darum ohne stdout. require-tools vor precheck: ohne ProjectTools bricht ein Release vor
# dem Bump ab, nicht erst nach dem Tag.
tag-major tag-minor tag-patch: require-tools precheck
	@tag-version "$(patsubst tag-%,%,$@)" --message "$${MSG:-}"
	@LANGUAGE="$${CHANGELOG_LANGUAGE}" changelog --commit >/dev/null
	@tag-version --fast-forward
