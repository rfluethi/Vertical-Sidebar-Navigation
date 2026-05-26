// @ts-check
const { test, expect } = require( '@playwright/test' );

test( 'clicking has-child item opens submenu', async ( { page } ) => {
	await page.goto( '/vsn-demo' );
	const parent = page.locator( '.is-style-vsn-sidebar .has-child' ).first();
	const submenu = parent.locator( 'ul.wp-block-navigation__submenu-container' ).first();

	await expect( submenu ).toBeHidden();
	await parent.locator( '> a, > button' ).first().click();
	await expect( submenu ).toBeVisible();
} );
