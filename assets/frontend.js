/**
 * Vertical Sidebar Navigation — frontend behavior.
 *
 * The plugin is agnostic about the two possible click patterns:
 *
 * - Pattern A — make.wordpress.org/handbook style: has-child items are
 *   rendered as `<a href="...">` links (core/navigation's "open submenus
 *   on hover" mode, or any custom navigation that emits real anchors).
 *   Clicks navigate to the parent page; the submenu reveals itself on
 *   the destination page via the auto-open path mechanism (iter 3).
 *
 * - Pattern B — luethi.info style: has-child items are rendered as
 *   `<button>` (core/navigation's "open submenus on click" mode).
 *   Clicks toggle the submenu without navigating.
 *
 * The user picks the pattern by configuring their navigation in the
 * block editor. We adapt: real links are left alone, buttons (and
 * placeholder anchors with href="#") get our toggle handler.
 *
 * core/navigation in click-mode also binds its own click handler via
 * the WordPress Interactivity API (`data-wp-on--click="actions.toggleMenuOnClick"`).
 * We call `event.stopPropagation()` so it doesn't fight us over
 * `aria-expanded`. Visibility is governed entirely by our `vsn-open`
 * class with `!important` in the CSS.
 *
 * Init order on each page load:
 *   1. vsnAutoOpenPath()       — find current-menu-item / -ancestor /
 *                                  [aria-current="page"], walk up to every
 *                                  `.has-child` ancestor LI, set `vsn-open`.
 *   2. vsnInjectMobileBurger() — pick the outermost element with the
 *                                  block-style class, mark it
 *                                  `.vsn-mobile-target`, inject a
 *                                  hamburger `<button>` as previous
 *                                  sibling. Burger toggles
 *                                  `.vsn-mobile-open` on the target.
 *                                  CSS hides the target on mobile by
 *                                  default and reveals it when open.
 *   3. vsnInitToggles()        — bind submenu click handlers, init
 *                                  `aria-expanded`.
 *
 * The mobile burger replaces core/navigation's `is-responsive`
 * off-canvas overlay entirely. Core's responsive open/close buttons are
 * hidden by CSS in the mobile media query.
 */
( function() {
	'use strict';

	/**
	 * Returns true if the element is an anchor with a real navigable href
	 * (not "#", not empty, not whitespace). Such items are pattern-A
	 * navigation links and should not be intercepted by our toggle.
	 *
	 * @param {Element} el The element to check.
	 * @return {boolean} True for real navigation anchors.
	 */
	function isNavigationLink( el ) {
		if ( el.tagName !== 'A' ) {
			return false;
		}
		const href = el.getAttribute( 'href' );
		return Boolean( href && href.trim() !== '' && href !== '#' );
	}

	/**
	 * Walks from a "current" element up to the nearest `:is(.is-style-vsn-sidebar, .is-style-vnav-sidebar)`
	 * container, marking every `.has-child` `<li>` ancestor with `vsn-open`.
	 *
	 * @param {Element} startEl Element marked as current.
	 * @param {Element} stopEl  Container to stop at (inclusive boundary).
	 */
	function openAncestorsOf( startEl, stopEl ) {
		let el = startEl;
		while ( el && el !== stopEl ) {
			if (
				el.tagName === 'LI' &&
				el.classList.contains( 'has-child' )
			) {
				el.classList.add( 'vsn-open' );
			}
			el = el.parentElement;
		}
	}

	/**
	 * For every vertical-sidebar navigation on the page, find the
	 * elements WordPress marks as the current page or its ancestors and
	 * open the submenu chain leading to them.
	 *
	 * Looked-up signals:
	 *   - `.current-menu-item` (LI of the current page)
	 *   - `.current-menu-ancestor` (LI of any ancestor page)
	 *   - `[aria-current="page"]` (link itself, set by core for some link types)
	 */
	function vsnAutoOpenPath() {
		const containers = document.querySelectorAll( ':is(.is-style-vsn-sidebar, .is-style-vnav-sidebar)' );
		containers.forEach( function( container ) {
			const currents = container.querySelectorAll(
				'.current-menu-item, .current-menu-ancestor, [aria-current="page"]',
			);
			currents.forEach( function( current ) {
				openAncestorsOf( current, container );
			} );
		} );
	}

	/**
	 * Bind click handlers on toggle elements. Init aria-expanded from
	 * whatever vsn-open state vsnAutoOpenPath has already set.
	 */
	function vsnInitToggles() {
		const toggles = document.querySelectorAll(
			':is(.is-style-vsn-sidebar, .is-style-vnav-sidebar) .has-child > .wp-block-navigation-item__content',
		);

		toggles.forEach( function( toggle ) {
			const item = toggle.parentElement;
			if ( ! item ) {
				return;
			}

			// Pattern A: leave navigation links alone. The browser navigates,
			// and on the destination page vsnAutoOpenPath reveals the
			// matching submenu. aria-expanded is not set on links because
			// they don't toggle a region.
			if ( isNavigationLink( toggle ) ) {
				return;
			}

			// Pattern B: the toggle is a <button> (or <a href="#">).
			// Initialise aria-expanded from the current vsn-open state.
			toggle.setAttribute(
				'aria-expanded',
				item.classList.contains( 'vsn-open' ) ? 'true' : 'false',
			);

			toggle.addEventListener( 'click', function( event ) {
				event.preventDefault();
				event.stopPropagation();
				const isOpen = item.classList.toggle( 'vsn-open' );
				toggle.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
			} );
		} );
	}

	/**
	 * Inline SVG markup for the hamburger icon used inside the mobile
	 * burger button. Three horizontal bars, currentcolor.
	 */
	const VSN_BURGER_SVG =
		'<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">' +
		'<path d="M3 7h18v2H3zM3 11h18v2H3zM3 15h18v2H3z" fill="currentcolor"/>' +
		'</svg>';

	/**
	 * Find every outermost `:is(.is-style-vsn-sidebar, .is-style-vnav-sidebar)` element on the page
	 * (i.e., one with no styled ancestor — handles the case where core
	 * applies the class to BOTH `<nav>` and inner `<ul>`), mark it as
	 * `.vsn-mobile-target`, and inject a hamburger toggle button as its
	 * previous sibling. The burger toggles `.vsn-mobile-open` on the
	 * target and keeps `aria-expanded` in sync.
	 */
	function vsnInjectMobileBurger() {
		const all = document.querySelectorAll( ':is(.is-style-vsn-sidebar, .is-style-vnav-sidebar)' );
		const outermost = Array.from( all ).filter( function( el ) {
			return ! ( el.parentElement && el.parentElement.closest( ':is(.is-style-vsn-sidebar, .is-style-vnav-sidebar)' ) );
		} );

		outermost.forEach( function( target, i ) {
			// Idempotent: skip if a burger is already wired to this target.
			if ( target.classList.contains( 'vsn-mobile-target' ) ) {
				return;
			}
			target.classList.add( 'vsn-mobile-target' );

			// Make sure the target has an id for aria-controls.
			if ( ! target.id ) {
				target.id = 'vsn-target-' + i + '-' + Date.now();
			}

			const burger = document.createElement( 'button' );
			burger.type = 'button';
			burger.className = 'vsn-mobile-burger';
			// Translatable accessible label. Uses wp.i18n if available
			// (loaded via the `wp-i18n` script dependency); falls back
			// to English if it isn't (e.g. in a unit-test fixture).
			const burgerLabel =
				window.wp && window.wp.i18n && typeof window.wp.i18n.__ === 'function'
					? window.wp.i18n.__( 'Toggle navigation', 'vertical-sidebar-navigation' )
					: 'Toggle navigation';
			burger.setAttribute( 'aria-label', burgerLabel );
			burger.setAttribute(
				'aria-expanded',
				target.classList.contains( 'vsn-mobile-open' ) ? 'true' : 'false',
			);
			burger.setAttribute( 'aria-controls', target.id );
			burger.innerHTML = VSN_BURGER_SVG;

			if ( target.parentNode ) {
				target.parentNode.insertBefore( burger, target );
			}

			burger.addEventListener( 'click', function() {
				const isOpen = target.classList.toggle( 'vsn-mobile-open' );
				burger.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
			} );
		} );
	}

	function vsnBoot() {
		vsnAutoOpenPath();
		vsnInjectMobileBurger();
		vsnInitToggles();
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', vsnBoot );
	} else {
		vsnBoot();
	}
}() );
