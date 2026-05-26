// @ts-check
const { test, expect } = require( '@playwright/test' );

/**
 * Skeleton smoke-test: just confirms the test runner is wired up and
 * the wp-env URL responds.
 */
test( 'wp-env homepage loads', async ( { page } ) => {
	const response = await page.goto( '/' );
	expect( response?.status() ).toBeLessThan( 500 );
} );
