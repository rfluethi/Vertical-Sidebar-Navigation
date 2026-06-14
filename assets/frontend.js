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

	// Both registered block styles share the sidebar look and behaviour:
	// "Vertical Sidebar" (is-style-vsn-sidebar) and the accordion variant
	// "Vertical Sidebar (Accordion)" (is-style-vsn-sidebar-accordion).
	const VSN_ROOT =
		':is(.is-style-vsn-sidebar, .is-style-vsn-sidebar-accordion)';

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
	 * Walks from a "current" element up to the nearest `.is-style-vsn-sidebar`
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
		const containers = document.querySelectorAll( VSN_ROOT );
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
	 * Close a single has-child item: clear its `vsn-open` state and sync the
	 * `aria-expanded` of its own toggle.
	 *
	 * @param {Element} item The has-child list item to close.
	 */
	function vsnCloseItem( item ) {
		item.classList.remove( 'vsn-open' );
		const toggle = item.querySelector(
			':scope > .wp-block-navigation-item__content',
		);
		if ( toggle && toggle.hasAttribute( 'aria-expanded' ) ) {
			toggle.setAttribute( 'aria-expanded', 'false' );
		}
	}

	/**
	 * Accordion helper: close every open sibling of `item` at the same level,
	 * plus any open submenus nested inside those siblings. Used only when the
	 * navigation opted into accordion mode (the `vsn-accordion` class).
	 *
	 * @param {Element} item The has-child item that was just opened.
	 */
	function vsnCloseSiblings( item ) {
		const list = item.parentElement;
		if ( ! list ) {
			return;
		}
		Array.prototype.forEach.call( list.children, function( sibling ) {
			if (
				sibling === item ||
				! sibling.classList.contains( 'vsn-open' )
			) {
				return;
			}
			sibling
				.querySelectorAll( '.has-child.vsn-open' )
				.forEach( vsnCloseItem );
			vsnCloseItem( sibling );
		} );
	}

	/**
	 * Bind click handlers on toggle elements. Init aria-expanded from
	 * whatever vsn-open state vsnAutoOpenPath has already set.
	 */
	function vsnInitToggles() {
		const toggles = document.querySelectorAll(
			VSN_ROOT + ' .has-child > .wp-block-navigation-item__content',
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

			// Guard against double-binding if vsnInitToggles runs twice.
			if ( toggle.dataset.vsnBound === 'true' ) {
				return;
			}
			toggle.dataset.vsnBound = 'true';

			// Accordion opt-in: active when the navigation uses the accordion
			// block style (`is-style-vsn-sidebar-accordion`) or carries the
			// `vsn-accordion` class. Opening a submenu then closes its open
			// siblings at the same level. Otherwise the original behaviour
			// (several submenus open at once) is kept.
			const vsnAccordion = !! toggle.closest(
				'.is-style-vsn-sidebar-accordion, .vsn-accordion',
			);

			function vsnToggleItem() {
				const isOpen = item.classList.toggle( 'vsn-open' );
				toggle.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
				if ( isOpen && vsnAccordion ) {
					vsnCloseSiblings( item );
				}
			}

			toggle.addEventListener( 'click', function( event ) {
				event.preventDefault();
				event.stopPropagation();
				vsnToggleItem();
			} );

			// Keyboard activation. For a native <button> the browser already
			// synthesises a click on Space / Enter, so this is a harmless
			// no-op there. But when the toggle is an <a href="#"> the browser
			// does NOT fire click on Space — only Enter — so we handle both
			// keys here. preventDefault on Space stops the page from scrolling.
			toggle.addEventListener( 'keydown', function( event ) {
				if ( toggle.tagName === 'BUTTON' ) {
					return;
				}
				if ( event.key === ' ' || event.key === 'Spacebar' || event.key === 'Enter' ) {
					event.preventDefault();
					event.stopPropagation();
					vsnToggleItem();
				}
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
	 * Find every outermost `.is-style-vsn-sidebar` element on the page
	 * (i.e., one with no styled ancestor — handles the case where core
	 * applies the class to BOTH `<nav>` and inner `<ul>`), mark it as
	 * `.vsn-mobile-target`, and inject a hamburger toggle button as its
	 * previous sibling. The burger toggles `.vsn-mobile-open` on the
	 * target and keeps `aria-expanded` in sync.
	 */
	function vsnInjectMobileBurger() {
		const all = document.querySelectorAll( VSN_ROOT );
		const outermost = Array.from( all ).filter( function( el ) {
			return ! ( el.parentElement && el.parentElement.closest( VSN_ROOT ) );
		} );

		outermost.forEach( function( target, i ) {
			// Idempotent: skip if a burger is already wired to this target.
			if ( target.classList.contains( 'vsn-mobile-target' ) ) {
				return;
			}
			target.classList.add( 'vsn-mobile-target' );

			// Make sure the target has an id for aria-controls. Use a stable,
			// deterministic id derived from the index; only add a suffix if
			// that id is genuinely already taken by another element.
			if ( ! target.id ) {
				let candidate = 'vsn-target-' + i;
				if ( document.getElementById( candidate ) ) {
					let suffix = 2;
					while ( document.getElementById( candidate + '-' + suffix ) ) {
						suffix += 1;
					}
					candidate = candidate + '-' + suffix;
				}
				target.id = candidate;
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

			// Initial state: the nav is collapsed on load at mobile widths.
			// `inert` removes the collapsed (clipped) subtree from the tab
			// order AND the accessibility tree, so its links — including any
			// auto-opened submenus — are not focusable while hidden. It is
			// removed when the nav opens and re-applied when it closes. On
			// desktop the CSS reveals the nav regardless; `inert` is harmless
			// there because the burger is hidden and the open/close toggle is
			// never invoked, so the initial collapsed `inert` is cleared the
			// first time the user opens it. To avoid leaving a desktop nav
			// inert, only apply it when the burger is actually displayed.
			const burgerVisible = window.getComputedStyle( burger ).display !== 'none';
			if ( burgerVisible && ! target.classList.contains( 'vsn-mobile-open' ) ) {
				target.setAttribute( 'inert', '' );
			}

			// Escape handler — installed only while the nav is open so it is
			// not always active. Closes the nav and returns focus to burger.
			function vsnOnKeydown( event ) {
				if ( event.key === 'Escape' || event.key === 'Esc' ) {
					vsnCloseMobile();
					burger.focus();
				}
			}

			function vsnOpenMobile() {
				target.classList.add( 'vsn-mobile-open' );
				target.removeAttribute( 'inert' );
				burger.setAttribute( 'aria-expanded', 'true' );
				document.addEventListener( 'keydown', vsnOnKeydown );
				// Move focus to the first focusable link inside the target.
				// This is a non-modal push-down, so we do NOT trap focus.
				const firstLink = target.querySelector(
					'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
				);
				if ( firstLink ) {
					firstLink.focus();
				}
			}

			function vsnCloseMobile() {
				target.classList.remove( 'vsn-mobile-open' );
				target.setAttribute( 'inert', '' );
				burger.setAttribute( 'aria-expanded', 'false' );
				document.removeEventListener( 'keydown', vsnOnKeydown );
			}

			burger.addEventListener( 'click', function() {
				if ( target.classList.contains( 'vsn-mobile-open' ) ) {
					vsnCloseMobile();
				} else {
					vsnOpenMobile();
				}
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
