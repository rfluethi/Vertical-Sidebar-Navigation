<?php
/**
 * Plugin Name:       Vertical Sidebar Navigation
 * Plugin URI:        https://github.com/rfluethi/vertical-sidebar-navigation
 * Description:       Adds a "Vertical Sidebar" block style to the core/navigation block, with hierarchical disclosure, automatic open-path-to-current-page, and a mobile push-down hamburger that does not overlay content.
 * Version:           0.9.3
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            Rico F. Lüthi
 * Author URI:        https://www.luethi.info
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       vertical-sidebar-navigation
 * Domain Path:       /languages
 * GitHub Plugin URI: https://github.com/rfluethi/vertical-sidebar-navigation
 * Primary Branch:    main
 * Release Asset:     true
 *
 * @package Vsn
 */

defined( 'ABSPATH' ) || exit;

/**
 * Plugin version constant. Used to bust asset caches.
 */
define( 'VSN_VERSION', '0.9.3' );

/**
 * Plugin file path constant. Used for activation hooks.
 */
define( 'VSN_PLUGIN_FILE', __FILE__ );

/**
 * Plugin directory URL. Used for asset registration.
 */
define( 'VSN_PLUGIN_URL', plugin_dir_url( __FILE__ ) );

/**
 * Plugin directory path. Used for includes.
 */
define( 'VSN_PLUGIN_DIR', plugin_dir_path( __FILE__ ) );

/**
 * On activation: refuse to activate on classic themes.
 *
 * Vertical Sidebar Navigation is FSE-only by design (see Konzept v2). If the
 * active theme is not a block theme, deactivate this plugin and surface a
 * notice explaining why. We do this with wp_die() so the activation aborts
 * cleanly and the user sees the reason immediately.
 *
 * @return void
 */
function vsn_activate() {
	if ( ! function_exists( 'wp_is_block_theme' ) || ! wp_is_block_theme() ) {
		deactivate_plugins( plugin_basename( VSN_PLUGIN_FILE ) );
		wp_die(
			esc_html__(
				'Vertical Sidebar Navigation requires a block theme (FSE). Please activate a block theme before enabling this plugin.',
				'vertical-sidebar-navigation'
			),
			esc_html__( 'Plugin activation failed', 'vertical-sidebar-navigation' ),
			array( 'back_link' => true )
		);
	}
}
register_activation_hook( __FILE__, 'vsn_activate' );

/**
 * Show an admin notice if the plugin is active but the current theme is not a
 * block theme. This catches the edge case where the user switched from a block
 * theme (under which the plugin activated cleanly) to a classic theme.
 *
 * @return void
 */
function vsn_admin_notice_classic_theme() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	if ( function_exists( 'wp_is_block_theme' ) && wp_is_block_theme() ) {
		return;
	}
	echo '<div class="notice notice-warning"><p>';
	echo esc_html__(
		'Vertical Sidebar Navigation is active but the current theme is not a block theme. The plugin will not have any effect until you switch to a block theme.',
		'vertical-sidebar-navigation'
	);
	echo '</p></div>';
}
add_action( 'admin_notices', 'vsn_admin_notice_classic_theme' );

/**
 * Register the "Vertical Sidebar" block styles on core/navigation.
 *
 * Two styles share the same sidebar look and frontend behaviour:
 * "Vertical Sidebar" (several submenus may stay open) and "Vertical Sidebar
 * (Accordion)" (opening a submenu closes its open siblings — one per level).
 * Both are pure block styles; width, position, colors and the mobile
 * breakpoint are configurable via CSS custom properties (see readme.txt).
 *
 * @return void
 */
function vsn_register_block_style() {
	if ( ! function_exists( 'register_block_style' ) ) {
		return;
	}
	register_block_style(
		'core/navigation',
		array(
			'name'  => 'vsn-sidebar',
			'label' => __( 'Vertical Sidebar', 'vertical-sidebar-navigation' ),
		)
	);
	register_block_style(
		'core/navigation',
		array(
			'name'  => 'vsn-sidebar-accordion',
			'label' => __( 'Vertical Sidebar (Accordion)', 'vertical-sidebar-navigation' ),
		)
	);
}
add_action( 'init', 'vsn_register_block_style' );

/**
 * Enqueue the shared frontend CSS.
 *
 * Hooked into `enqueue_block_assets` so the stylesheet is loaded both on the
 * frontend AND inside the block-editor iframe — that way the editor preview
 * of the navigation block uses exactly the same CSS as the rendered page.
 *
 * @return void
 */
function vsn_enqueue_block_styles() {
	wp_enqueue_style(
		'vsn-frontend',
		VSN_PLUGIN_URL . 'assets/frontend.css',
		array(),
		VSN_VERSION
	);
}
add_action( 'enqueue_block_assets', 'vsn_enqueue_block_styles' );

/**
 * Enqueue the frontend JavaScript.
 *
 * Only loaded on the public side. The editor iframe doesn't run our submenu
 * toggle / auto-open / mobile-burger logic — interactivity in the editor would
 * fight the editor's own block-selection mouse handling.
 *
 * @return void
 */
function vsn_enqueue_frontend_script() {
	if ( is_admin() ) {
		return;
	}
	wp_enqueue_script(
		'vsn-frontend',
		VSN_PLUGIN_URL . 'assets/frontend.js',
		array( 'wp-i18n' ),
		VSN_VERSION,
		true
	);
	wp_set_script_translations(
		'vsn-frontend',
		'vertical-sidebar-navigation',
		VSN_PLUGIN_DIR . 'languages'
	);
}
add_action( 'wp_enqueue_scripts', 'vsn_enqueue_frontend_script' );

/**
 * Enqueue editor-only assets.
 *
 * `editor.css` carries any tweaks specific to the block-editor environment
 * (e.g. compensating for editor-side wrappers) and loads only on the editor
 * admin pages.
 *
 * There is no editor-only JavaScript: the editor preview is intentionally
 * non-interactive (the editor's own block-selection handling would conflict
 * with our toggle / auto-open / burger logic). If editor-only behaviour is
 * ever needed, add an `assets/editor.js` and enqueue it here.
 *
 * @return void
 */
function vsn_enqueue_editor_assets() {
	wp_enqueue_style(
		'vsn-editor',
		VSN_PLUGIN_URL . 'assets/editor.css',
		array( 'vsn-frontend' ),
		VSN_VERSION
	);
}
add_action( 'enqueue_block_editor_assets', 'vsn_enqueue_editor_assets' );
