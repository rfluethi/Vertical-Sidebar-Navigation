<?php
/**
 * PHPUnit bootstrap file.
 *
 * @package Vsn
 */

$_tests_dir = getenv( 'WP_TESTS_DIR' );
if ( ! $_tests_dir ) {
	$_tests_dir = rtrim( sys_get_temp_dir(), '/\\' ) . '/wordpress-tests-lib';
}

if ( ! file_exists( $_tests_dir . '/includes/functions.php' ) ) {
	echo "Could not find $_tests_dir/includes/functions.php. Run bin/install-wp-tests.sh first.\n"; // phpcs:ignore
	exit( 1 );
}

// The WP test suite requires the Yoast PHPUnit Polyfills. Point the WP
// bootstrap at the Composer-installed copy so it can load them.
if ( ! defined( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH' ) ) {
	define( 'WP_TESTS_PHPUNIT_POLYFILLS_PATH', dirname( __DIR__, 2 ) . '/vendor/yoast/phpunit-polyfills' );
}

require_once $_tests_dir . '/includes/functions.php';

/**
 * Load the plugin before WP boots.
 */
function _manually_load_plugin() {
	require dirname( __DIR__, 2 ) . '/vertical-sidebar-navigation.php';
}
tests_add_filter( 'muplugins_loaded', '_manually_load_plugin' );

require $_tests_dir . '/includes/bootstrap.php';
