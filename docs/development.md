# Development

How to set up, check and publish `@mmit/ux-foundation` from a checkout. To use
the package in an app, see the [README](../README.md).

## Contents

- [Set up](#set-up)
- [Showcase](#showcase)
- [Checks](#checks)
- [Check themes](#check-themes)
- [Publish](#publish)

---

## Set up

You need Node.js with npm, GNU Make, Bash, Python 3 and `devtools`, which is
installed once per machine.

```bash
make setup
```

`make setup` installs the npm packages and the development tools listed in
`.dev-tools.conf.sh` into `.tools/`. It also enables a Git pre-commit hook that
checks the documentation before each commit. If `devtools` is missing,
`make setup` prints the command that installs it.

`make help` lists all targets. The working rules for this repository are in
[`AGENTS.md`](../AGENTS.md) (German).

[↑ Contents](#contents)

---

## Showcase

The app in `showcase/` displays the components and themes together. It is a
development tool and is not included in the published package.

```bash
make dev       # http://localhost:5177
```

[↑ Contents](#contents)

---

## Checks

```bash
make check     # types, lint, documentation and tests; stops at the first error
```

The parts also run on their own: `make typecheck`, `make lint`,
`make docs-check` and `make test`. `make test` checks the documentation first,
then runs the tests. `make test-watch` reruns the tests on every change.

[↑ Contents](#contents)

---

## Check themes

`make test` runs the palette contrast checks along with the other tests. For a
detailed report, run:

```bash
python3 scripts/theme-tokens.py check src/styles/tokens.css --zonen
```

To inspect the available commands or export the palettes:

```bash
python3 scripts/theme-tokens.py --help
python3 scripts/theme-tokens.py export src/styles/tokens.css
```

[↑ Contents](#contents)

---

## Publish

This is a public scoped package on npmjs.org. `publishConfig.access` is set to
`public` in `package.json` for future releases.

First check the package as an app would receive it:

```bash
make build                    # pack the package into dist/
make build-check              # install it into an empty app and build that app
```

Then raise the version on the `master` branch. This commits the new version and
the changelog and sets the release tag, all locally. Use `tag-patch` for fixes,
`tag-minor` for new features and `tag-major` for breaking changes:

```bash
make tag-minor MSG="What this release brings"
```

Inspect what would be published. npm rejects this step as long as the version
in `package.json` is already on npmjs.org, so run it after raising the version:

```bash
make publish-dry
```

Push the release and publish it:

```bash
git push --follow-tags origin master develop
make publish CONFIRM=yes      # publish the new version
```

[↑ Contents](#contents)
