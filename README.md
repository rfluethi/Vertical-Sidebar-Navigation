# Vertical Sidebar Navigation

A WordPress plugin that adds a **Vertical Sidebar** block style to the
`core/navigation` block, with hierarchical disclosure, automatic open-path-to-current-page, and a mobile push-down hamburger that does not overlay content.

Inspired by the navigation on [make.wordpress.org/training/handbook](https://make.wordpress.org/training/handbook/).

## What it does

- Single block style on `core/navigation` — no custom block, no Inspector additions.
- Block-theme (FSE) only. Refuses to activate on classic themes.
- Hierarchical disclosure: only the top level is visible by default; children expand on click.
- Auto-open of the current path: deep pages open their ancestor chain automatically.
- Mobile push-down hamburger: below the breakpoint, the navigation collapses into a burger button that expands in place — no off-canvas overlay.
- Themeable via `--vsn-*` CSS custom properties. No hard-coded colours.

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
npm run build:zip
# → build/vertical-sidebar-navigation-<version>.zip
```

## Releasing

1. Bump the version in `vertical-sidebar-navigation.php` (header + `VSN_VERSION`) and `readme.txt` (`Stable tag`).
2. Update `== Changelog ==` and `== Upgrade Notice ==` in `readme.txt`.
3. Commit and tag: `git tag v<version> && git push origin main --tags`.
4. The `release.yml` workflow verifies version consistency, builds the ZIP, and publishes a GitHub Release with the ZIP attached.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## License

GPL-2.0-or-later. See [`LICENSE`](./LICENSE).
