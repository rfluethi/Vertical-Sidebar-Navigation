# Vertical Sidebar Navigation

[![CI](https://github.com/rfluethi/vertical-sidebar-navigation/actions/workflows/ci.yml/badge.svg)](https://github.com/rfluethi/vertical-sidebar-navigation/actions/workflows/ci.yml)

A WordPress plugin that adds a **Vertical Sidebar** block style to the
`core/navigation` block, with hierarchical disclosure, automatic open-path-to-current-page, and a mobile push-down hamburger that does not overlay content.

## What it does

- Two block styles on `core/navigation`: **Vertical Sidebar** and **Vertical Sidebar (Accordion)**. No custom block, no Inspector additions.
- Block-theme (FSE) only. Refuses to activate on classic themes.
- Hierarchical disclosure: only the top level and the path to the current page are visible by default.
- Auto-open of the current path: deep pages open their ancestor chain automatically.
- Mobile push-down hamburger: below the breakpoint, the navigation collapses into a burger button that expands in place — no off-canvas overlay.
- Themeable via `--vsn-*` CSS custom properties. No hard-coded colours.

### Choosing how submenus open

In the navigation block's settings, choose **Submenu visibility** (older WordPress versions call it "Open submenus on click"):

| Setting | Clicking a parent item | Open submenus | Best for |
| --- | --- | --- | --- |
| **On click** | Opens or closes its submenu | Several at once. With the accordion style, only the branch you clicked and the branch of the current page | Parent items that are only labels |
| **On hover** | Goes to the parent's page | Only the branch of the current page | Parent items with their own page |

- **On click:** WordPress turns parent items into buttons, so the menu no longer links to their pages. If a parent has a page, add it again as its first child, for example as "Overview".
- **On hover:** Despite the name, nothing opens on hover. The plugin prevents that so the layout stays still.

See `readme.txt` for the full user-facing documentation (FAQ, theme-integration snippet, CSS-variable reference).

## Development

### Prerequisites

- PHP 8.1+ (the plugin runs on 7.4+; dev tooling requires 8.1)
- Node 20+
- Composer 2
- Docker (for `wp-env`)

### Setup

```bash
composer install
npm install
```

### Lint everything

```bash
composer run lint   # PHPCS
npm run lint        # ESLint + Stylelint + Markdownlint
```

### Run E2E tests

```bash
npx wp-env start
npm run test:e2e
```

### Plugin Check (pre-WP.org-submission)

```bash
npx wp-env start
npm run plugin-check
```

### Build distribution ZIP

```bash
npm run build:zip        # = bash bin/build-zip.sh
```

Output location (in order of precedence): `$OUTPUT_DIR` if set → the
sibling `../../Builds/` folder if it exists (workspace setup) → otherwise
`build/` (CI fallback). The file is named
`vertical-sidebar-navigation-<version>.zip`, where `<version>` is read from
the plugin header / `Stable tag` (both are cross-checked).

## Releasing

1. Bump the version in `vertical-sidebar-navigation.php` (header + `VSN_VERSION`), `readme.txt` (`Stable tag`), `package.json`, `package-lock.json` and `languages/vertical-sidebar-navigation.pot`.
2. Update `== Changelog ==` and `== Upgrade Notice ==` in `readme.txt`.
3. Commit, then push only the tag: `git tag v<version> && git push origin v<version>`.
4. Wait for the `release.yml` workflow. It verifies version consistency, builds the ZIP, and publishes a GitHub Release with the ZIP attached.
5. Push the branch: `git push origin main`. Git Updater reads the version from `main` but the ZIP from the release, so the release has to exist first.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## License

GPL-2.0-or-later. See [`LICENSE`](./LICENSE).
