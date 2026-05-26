// @ts-check
const { defineConfig, devices } = require( '@playwright/test' );

/**
 * Playwright config for E2E tests against wp-env.
 * Default wp-env URL: http://localhost:8889
 */
module.exports = defineConfig( {
	testDir: './specs',
	timeout: 30 * 1000,
	expect: { timeout: 5000 },
	fullyParallel: false,
	forbidOnly: !! process.env.CI,
	retries: process.env.CI ? 2 : 0,
	workers: 1,
	reporter: [ [ 'list' ], [ 'html', { open: 'never' } ] ],
	use: {
		baseURL: process.env.WP_BASE_URL || 'http://localhost:8889',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure',
	},
	projects: [
		{
			name: 'chromium-desktop',
			use: { ...devices[ 'Desktop Chrome' ] },
		},
		{
			name: 'chromium-mobile',
			use: { ...devices[ 'Pixel 5' ] },
		},
	],
} );
