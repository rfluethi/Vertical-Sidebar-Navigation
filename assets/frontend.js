/**
 * Vertical Sidebar Navigation — frontend behavior.
 *
 * Link navigations (the normal setup) behave exactly like the
 * make.wordpress.org/training/handbook sidebar: parents are links, and only
 * the branch of the CURRENT page is expanded — sibling sections stay
 * collapsed. Clicking a section navigates there; on the destination page that
 * section's branch is open. There is no manual open/close and no toggle arrow.
 * A label without a page of its own is added as a Custom Link with href="#",
 * which we neutralise so it acts as a static heading.
 *
 * The accordion block style only changes behaviour for BUTTON navigations
 * (core's "open submenus on click", where parents are <button>): without it,
 * several submenus can be toggled open at once; with it, opening one closes
 * all others, except the branch of the current page. For link navigations both styles look the same
 * (the handbook behaviour above), because navigation already opens one branch.
 *
 * Init order on each page load:
 *   1. vsnAutoOpenPath()         — open the current-page ancestor chain.
 *   2. vsnApplyVisibilityModel() — neutralise "#" labels (link navigations).
 *   3. vsnInjectMobileBurger()   — push-down hamburger for mobile.
 *   4. vsnInitToggles()          — button navigations only: click-to-toggle.
 *
 * The mobile burger replaces core/navigation's `is-responsive` off-canvas
 * overlay entirely. Core's responsive open/close buttons are hidden by CSS in
 * the mobile media query.
 */
( function() {
	'use strict';

	// Both registered block styles share the sidebar look:
	// "Vertical Sidebar" (is-style-vsn-sidebar) and the accordion variant
	// "Vertical Sidebar (Accordion)" (is-style-vsn-sidebar-accordion).
	const VSN_ROOT =
		':is(.is-style-vsn-sidebar, .is-style-vsn-sidebar-accordion)';

	/**
	 * Return the outermost VSN containers on the page (a styled element whose
	 * closest styled ancestor is itself), so each navigation is processed once
	 * even when core puts the style class on BOTH the <nav> and its inner <ul>.
	 *
	 * @return {Element[]} Outermost styled navigation containers.
	 */
	function vsnOutermostContainers() {
		return Array.prototype.filter.call(
			document.querySelectorAll( VSN_ROOT ),
			function( el ) {
				return ! ( el.parentElement && el.parentElement.closest( VSN_ROOT ) );
			},
		);
	}

	/**
	 * Walk from a "current" element up to the container, marking every
	 * `.has-child` `<li>` ancestor with `vsn-open`, and with `vsn-current-path`
	 * so the accordion style can keep this branch open.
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
				el.classList.add( 'vsn-open', 'vsn-current-path' );
			}
			el = el.parentElement;
		}
	}

	/**
	 * For every vertical-sidebar navigation, open the submenu chain that leads
	 * to the current page (and only that chain — siblings stay collapsed).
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
	 * Link navigations behave like the handbook sidebar: only the current
	 * page's branch is open (already set by vsnAutoOpenPath) and there is no
	 * manual toggling. The only thing to do here is neutralise placeholder "#"
	 * links so a label without its own page does nothing when clicked instead
	 * of jumping to the top of the page.
	 *
	 * Button navigations (core "open on click") keep their classic toggle
	 * behaviour — handled in vsnInitToggles — and are skipped here. They are
	 * detected by the CONTENT element being a <button>; core also renders an
	 * auxiliary `.wp-block-navigation-submenu__toggle` arrow button in link
	 * mode (hidden by our CSS), which must NOT count.
	 */
	function vsnApplyVisibilityModel() {
		vsnOutermostContainers().forEach( function( container ) {
			if (
				container.querySelector(
					'.has-child > button.wp-block-navigation-item__content',
				)
			) {
				return;
			}

			container
				.querySelectorAll( '.has-child > a[href="#"]' )
				.forEach( function( a ) {
					if ( a.dataset.vsnHash === '1' ) {
						return;
					}
					a.dataset.vsnHash = '1';
					a.addEventListener( 'click', function( event ) {
						event.preventDefault();
					} );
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
	 * Accordion helper for button navigations: close every open submenu of the
	 * navigation except the branch of `item` (itself and its ancestors) and the
	 * branch of the current page.
	 *
	 * @param {Element} item The has-child item that was just opened.
	 */
	function vsnCloseOthers( item ) {
		vsnOutermostContainers().forEach( function( container ) {
			if ( ! container.contains( item ) ) {
				return;
			}
			container
				.querySelectorAll( '.has-child.vsn-open:not(.vsn-current-path)' )
				.forEach( function( other ) {
					if ( ! other.contains( item ) ) {
						vsnCloseItem( other );
					}
				} );
		} );
	}

	/**
	 * Classic click-to-toggle for BUTTON navigations (core "open submenus on
	 * click"). Link navigations are handled by vsnApplyVisibilityModel and are
	 * intentionally ignored here.
	 */
	function vsnInitToggles() {
		const toggles = document.querySelectorAll(
			VSN_ROOT + ' .has-child > .wp-block-navigation-item__content',
		);

		toggles.forEach( function( toggle ) {
			if ( toggle.tagName !== 'BUTTON' ) {
				return;
			}
			const item = toggle.parentElement;
			if ( ! item ) {
				return;
			}

			toggle.setAttribute(
				'aria-expanded',
				item.classList.contains( 'vsn-open' ) ? 'true' : 'false',
			);

			// Guard against double-binding if vsnInitToggles runs twice.
			if ( toggle.dataset.vsnBound === 'true' ) {
				return;
			}
			toggle.dataset.vsnBound = 'true';

			const accordion = !! toggle.closest(
				'.is-style-vsn-sidebar-accordion, .vsn-accordion',
			);

			toggle.addEventListener( 'click', function( event ) {
				event.preventDefault();
				event.stopPropagation();
				const isOpen = item.classList.toggle( 'vsn-open' );
				toggle.setAttribute( 'aria-expanded', isOpen ? 'true' : 'false' );
				if ( isOpen && accordion ) {
					vsnCloseOthers( item );
				}
			} );
		} );
	}

	/**
	 * Build the hamburger icon as a real SVG node (three horizontal bars,
	 * currentcolor). Created via DOM APIs rather than innerHTML so no markup
	 * string is ever parsed into the page — there is no user input here, but
	 * avoiding innerHTML keeps the code clear of XSS-lint/audit flags.
	 *
	 * @return {SVGSVGElement} The icon element.
	 */
	function vsnCreateBurgerIcon() {
		const SVG_NS = 'http://www.w3.org/2000/svg';
		const svg = document.createElementNS( SVG_NS, 'svg' );
		svg.setAttribute( 'viewBox', '0 0 24 24' );
		svg.setAttribute( 'width', '24' );
		svg.setAttribute( 'height', '24' );
		svg.setAttribute( 'aria-hidden', 'true' );
		svg.setAttribute( 'focusable', 'false' );
		const path = document.createElementNS( SVG_NS, 'path' );
		path.setAttribute( 'd', 'M3 7h18v2H3zM3 11h18v2H3zM3 15h18v2H3z' );
		path.setAttribute( 'fill', 'currentcolor' );
		svg.appendChild( path );
		return svg;
	}

	/**
	 * Find every outermost `.is-style-vsn-sidebar` element on the page, make
	 * sure it is marked as `.vsn-mobile-target` (PHP normally did), and inject a hamburger toggle button as its
	 * previous sibling. The burger toggles `.vsn-mobile-open` on the target and
	 * keeps `aria-expanded` in sync.
	 */
	function vsnInjectMobileBurger() {
		const all = document.querySelectorAll( VSN_ROOT );
		const outermost = Array.from( all ).filter( function( el ) {
			return ! ( el.parentElement && el.parentElement.closest( VSN_ROOT ) );
		} );

		outermost.forEach( function( target, i ) {
			// Idempotent: skip if a burger is already wired to this target.
			if ( target.dataset.vsnBurger === 'true' ) {
				return;
			}
			target.dataset.vsnBurger = 'true';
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
			// (loaded via the `wp-i18n` script dependency); falls back to
			// English if it isn't (e.g. in a unit-test fixture).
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
			burger.appendChild( vsnCreateBurgerIcon() );

			if ( target.parentNode ) {
				target.parentNode.insertBefore( burger, target );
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

			// Keep `inert` and the open state in sync with the viewport, not
			// just with the initial page load. Without this, resizing from
			// desktop to mobile (or vice versa) without a reload would leave
			// the collapsed-but-not-inert navigation keyboard/screen-reader
			// reachable on mobile, or a stale `inert` on desktop. What counts
			// is whether the burger is displayed, not a fixed width: a theme
			// may move the breakpoint in CSS, and a visible navigation must
			// never be inert.
			function vsnSyncViewport() {
				if ( window.getComputedStyle( burger ).display !== 'none' ) {
					// Mobile: collapsed unless the user explicitly opened it.
					if ( ! target.classList.contains( 'vsn-mobile-open' ) ) {
						target.setAttribute( 'inert', '' );
						burger.setAttribute( 'aria-expanded', 'false' );
					}
				} else {
					// Desktop: the nav is always visible, so it must never be
					// inert; drop any leftover open/escape state from mobile.
					target.removeAttribute( 'inert' );
					target.classList.remove( 'vsn-mobile-open' );
					document.removeEventListener( 'keydown', vsnOnKeydown );
					burger.setAttribute( 'aria-expanded', 'false' );
				}
			}

			vsnSyncViewport();
			window.addEventListener( 'resize', vsnSyncViewport );
		} );
	}

	function vsnBoot() {
		// Normally set in the <head> already; needed if that script is missing.
		document.documentElement.classList.add( 'vsn-js' );
		vsnAutoOpenPath();
		vsnApplyVisibilityModel();
		vsnInjectMobileBurger();
		vsnInitToggles();
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', vsnBoot );
	} else {
		vsnBoot();
	}
}() );
