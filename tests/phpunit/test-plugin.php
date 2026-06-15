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
}
