// @ts-check
const { test, expect } = require( '@playwright/test' );

/**
 * Iter-1 baseline: a page with a navigation block using the
 * .is-style-vsn-sidebar block-style should render with a visible
 * top-level <ul>.
 *
 * NOTE: this assumes a page exists at /vsn-demo containing the styled
 * navigation. Provision via wp-cli in test setup.
 */
test( 'top level renders, submenus hidden', async ( { page } ) => {
	await page.goto( '/vsn-demo' );
	const nav = page.locator( '.is-style-vsn-sidebar' ).first();
	await expect( nav ).toBeVisible();

	// Submenus are hidden by default.
	const openSubmenus = nav.locator( 'ul.wp-block-navigation__submenu-container' );
	for ( const submenu of await openSubmenus.all() ) {
		await expect( submenu ).toBeHidden();
	}
} );
