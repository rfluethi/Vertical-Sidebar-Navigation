// @ts-check
const { test, expect } = require( '@playwright/test' );

test.use( { viewport: { width: 480, height: 800 } } );

test( 'mobile: burger collapses and expands the navigation in place', async ( { page } ) => {
	await page.goto( '/vsn-demo' );
	const burger = page.locator( '.vsn-mobile-burger' );
	const list = page.locator( '.is-style-vsn-sidebar > ul, .wp-block-navigation.is-style-vsn-sidebar ul.wp-block-navigation__container' ).first();

	await expect( burger ).toBeVisible();
	await expect( list ).toBeHidden();

	await burger.click();
	await expect( list ).toBeVisible();

	await burger.click();
	await expect( list ).toBeHidden();
} );
