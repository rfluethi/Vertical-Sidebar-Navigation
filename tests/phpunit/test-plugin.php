<?php
/**
 * Smoke tests for the plugin bootstrap.
 *
 * @package Vsn
 */

/**
 * Test class for the plugin bootstrap.
 */
class Test_Plugin extends WP_UnitTestCase {

	/**
	 * Plugin constants should be defined.
	 */
	public function test_constants_defined() {
		$this->assertTrue( defined( 'VSN_VERSION' ) );
		$this->assertTrue( defined( 'VSN_PLUGIN_FILE' ) );
		$this->assertTrue( defined( 'VSN_PLUGIN_URL' ) );
		$this->assertTrue( defined( 'VSN_PLUGIN_DIR' ) );
	}

	/**
	 * Plugin version constant matches the header version.
	 */
	public function test_version_matches_header() {
		$plugin_data = get_file_data(
			VSN_PLUGIN_FILE,
			array( 'Version' => 'Version' )
		);
		$this->assertSame( $plugin_data['Version'], VSN_VERSION );
	}

	/**
	 * Both block styles (default + accordion) are registered on init.
	 */
	public function test_block_style_registered() {
		do_action( 'init' );
		$styles = WP_Block_Styles_Registry::get_instance()->get_registered_styles_for_block( 'core/navigation' );
		$names  = array_column( $styles, 'name' );
		$this->assertContains( 'vsn-sidebar', $names );
		$this->assertContains( 'vsn-sidebar-accordion', $names );
	}

	/**
	 * Sidebar navigations get the mobile class and lose core's submenu
	 * directives; other navigations stay untouched.
	 */
	public function test_navigation_markup_is_prepared() {
		$inner = '<ul><li class="has-child" data-wp-on--focusout="x"><button class="wp-block-navigation-submenu__toggle" data-wp-bind--aria-expanded="y">A</button></li></ul></nav>';
		$html  = vsn_prepare_navigation_markup( '<nav class="is-style-vsn-sidebar" data-wp-interactive="core/navigation">' . $inner );
		$this->assertStringContainsString( 'vsn-mobile-target', $html );
		$this->assertStringContainsString( 'data-wp-interactive', $html );
		$this->assertStringNotContainsString( 'data-wp-on--focusout', $html );
		$this->assertStringNotContainsString( 'data-wp-bind--aria-expanded', $html );

		$other = '<nav class="wp-block-navigation">' . $inner;
		$this->assertSame( $other, vsn_prepare_navigation_markup( $other ) );
	}
}
