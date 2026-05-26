// @ts-check
const { test, expect } = require( '@playwright/test' );

test( 'auto-opens path to current page', async ( { page } ) => {
	await page.goto( '/vsn-demo/level-1/level-2/level-3' );
	const nav = page.locator( '.is-style-vsn-sidebar' ).first();

	// The ancestor chain should carry .vsn-open.
	const openItems = nav.locator( 'li.has-child.vsn-open' );
	await expect.poll( () => openItems.count() ).toBeGreaterThan( 0 );

	// Current item is marked.
	const current = nav.locator( '.current-menu-item, [aria-current="page"]' ).first();
	await expect( current ).toBeVisible();
} );
