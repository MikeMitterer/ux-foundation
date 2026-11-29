#!/usr/bin/env bash
# Entwicklungswerkzeuge, die dieses Projekt über pipx braucht, im Format von devtools
# (README, Abschnitt Config file): je Werkzeug NAME_PACKAGE, NAME_TAG, NAME_SOURCE und
# optional NAME_LABEL und NAME_EDITABLE. Das Makefile bindet die Datei mit include ein; Bash
# kann sie sourcen. Deshalb NAME=wert ohne Anführungszeichen und ohne Leerzeichen um das =.
# Neueste Tags eintragen: devtools --project upgrade --write
# shellcheck disable=SC2034  # vom Makefile gelesen

# DevTools selbst: Das Makefile ruft das einmal je Rechner installierte devtools auf (Starter);
# ist es älter als DEVTOOLS_TAG, gibt es an diesen Tag aus DEVTOOLS_SOURCE weiter.
DEVTOOLS_TAG=v0.16.0+261128.1835.52253
DEVTOOLS_SOURCE=git+https://github.com/MikeMitterer/python-devtools.git

# ProjectTools (repo-status, changelog, repo-info, tag-version, npm-publish).
PROJECTTOOLS_PACKAGE=mmit-projecttools
PROJECTTOOLS_LABEL=ProjectTools
PROJECTTOOLS_TAG=v0.16.0+261125.1353.5151b
PROJECTTOOLS_SOURCE=git+https://github.com/MikeMitterer/bash-ProjectTools.git

# BashLib (version.lib.sh: Version im Kopf von make help; precheck vor tag-*). Ab v0.10.0.
BASHLIB_PACKAGE=mmit-bashlib
BASHLIB_LABEL=BashLib
BASHLIB_TAG=v0.21.0+261128.1332.05ce66
BASHLIB_SOURCE=git+https://github.com/MikeMitterer/bash-lib.git

# CLITheme (cli.lib.sh und make.lib.sh über clilib-path: help, info, hints und Statuszeilen;
# clitheme: Farben und Abstände). Ab v0.14.0.
CLITHEME_PACKAGE=mmit-clitheme
CLITHEME_LABEL=CLITheme
CLITHEME_TAG=v0.15.1+261129.1206.23f40
CLITHEME_SOURCE=git+https://github.com/MikeMitterer/python-clitheme.git
