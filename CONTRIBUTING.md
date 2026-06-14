# Contributing

Thanks for your interest in improving Vertical Sidebar Navigation.

## Reporting bugs

- Open an issue on GitHub with: WordPress version, active theme, plugin version, browser, and a minimal reproduction (preferably a screenshot or short screen recording).
- If the bug shows up only with a specific theme palette, attach the relevant `theme.json` snippet.

## Pull requests

1. Fork, branch from `main`, name your branch descriptively (e.g. `fix/mobile-burger-overlap`).
2. Make sure all linters pass:

    ```bash
    composer run lint
    npm run lint
    ```

3. If your change is user-visible, add an entry to `readme.txt` under `== Changelog ==` (and optionally `== Upgrade Notice ==`).
4. Open a PR against `main`. The CI pipeline must be green before review.

## Tests

CI runs lint and build only. The PHPUnit and Playwright e2e suites are **run locally** — please run the relevant suite before opening a PR that touches PHP or frontend behaviour.

### PHPUnit (PHP unit tests)

Tests live in `tests/phpunit/` and run against the WordPress PHPUnit test library. Install the test library once (requires a local MySQL/MariaDB), then run the suite:

```bash
# <db-name> <db-user> <db-pass> [db-host] [wp-version]
bash bin/install-wp-tests.sh wordpress_test root '' localhost latest

# run the suite (config in phpunit.xml.dist)
composer test
# or directly:
vendor/bin/phpunit
```

### Playwright (end-to-end tests)

E2E specs live in `tests/e2e/specs/` and run against a `wp-env` instance (default `http://localhost:8889`). Start the environment, then run the tests:

```bash
npm run wp-env start
npm run test:e2e
# or directly:
npx playwright test --config tests/e2e/playwright.config.js
```

Override the base URL with `WP_BASE_URL` if your environment differs.

## Code style

- PHP follows the **WordPress Coding Standards** (WPCS). PHPCS is configured in `phpcs.xml.dist`.
- JS follows the `@wordpress/eslint-plugin` preset.
- CSS follows the `@wordpress/stylelint-config` preset. The `no-descending-specificity` rule is disabled — we deliberately fight against core/navigation specificity in some places.

## Architecture rules

The plugin is intentionally minimal. Before adding anything, check:

- **No new blocks.** We only register a single block style on `core/navigation`. New behaviour goes into `frontend.css` / `frontend.js`.
- **No Inspector / Sidebar additions.** No React extension to the editor.
- **Block-theme (FSE) only.** Classic-theme support is explicitly out of scope.
- **No hard-coded colours.** Everything goes through `--vsn-*` custom properties with `--wp--preset--color--*` fallbacks.
- **No client-side state library.** Vanilla DOM only.

If your change feels like it needs to break any of these, open an issue first to discuss.

## Translations

The plugin ships a `.pot` file under `languages/`. Translations are managed via [translate.wordpress.org](https://translate.wordpress.org/) once the plugin is on WordPress.org.

## Releasing

Maintainers only — see `README.md` § Releasing.
