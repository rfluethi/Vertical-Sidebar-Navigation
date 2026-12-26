=== Vertical Sidebar Navigation ===
Contributors: rfluethi
Tags: navigation, sidebar, block, vertical, fse
Requires at least: 6.5
Tested up to: 7.0
Requires PHP: 7.4
Stable tag: 0.10.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A Vertical Sidebar block style for the Navigation block — hierarchical, auto-opens the current path, mobile push-down hamburger.

== Description ==

Vertical Sidebar Navigation extends the core WordPress Navigation block with a single new block style — "Vertical Sidebar" — that turns it into a hierarchical, vertical sidebar navigation suitable for documentation sites, manuals, and any site where readers benefit from always seeing where they are in the page tree.

The plugin only adds the block style and the matching frontend behaviour (submenu toggle, automatic open path, mobile push-down hamburger). The page layout — i.e. the two-column structure that gives the navigation its column on the left — is the theme's responsibility, configured the same way you configure any other block-theme template. A worked example is included below.

= Highlights =

* Pure block-style approach. No custom block, no Inspector additions, no React extension. Robust against WordPress core updates.
* Block-theme only. The plugin refuses to activate on classic themes and shows a clear notice if the active theme stops being a block theme.
* Hierarchical disclosure: only the top level is visible by default. Children expand on click. Multiple submenus can stay open at the same time — or only the clicked branch plus the branch of the current page via the optional accordion mode (see below).
* Auto-open of the current path: when a deep page is loaded, the navigation is already opened along the path to that page — same UX as make.wordpress.org/training/handbook.
* Mobile push-down. Below the mobile breakpoint a hamburger button collapses the navigation and expands it in place — no off-canvas overlay, no body-scroll lock, no modal backdrop.
* Theme-driven colours via CSS custom properties. No hard-coded colours anywhere — works out of the box on Twenty Twenty-{Three,Four,Five} and any third-party block theme.
* Internationalised. Ships with a `.pot` file and uses `wp.i18n` for the JS string.

= How to integrate into your block theme =

There are three steps:

**1. Place a Navigation block where the sidebar should live.** The plugin doesn't dictate WHERE the navigation appears. The simplest layout is a two-column Group or Columns block, with the navigation in the left column and the page content in the right column. Insert the structure in any template (header, page template, post template).

A minimal block-theme template snippet:

`<!-- wp:columns -->
<div class="wp-block-columns">
  <!-- wp:column {"width":"25%"} -->
  <div class="wp-block-column" style="flex-basis:25%">
    <!-- wp:navigation {"className":"is-style-vsn-sidebar","ref":42} /-->
  </div>
  <!-- /wp:column -->
  <!-- wp:column {"width":"75%"} -->
  <div class="wp-block-column" style="flex-basis:75%">
    <!-- wp:post-content /-->
  </div>
  <!-- /wp:column -->
</div>
<!-- /wp:columns -->`

(`ref` is your navigation menu's post ID, or just create the menu inline.)

**2. Apply a "Vertical Sidebar" block style.** Edit the navigation, open the right-hand block sidebar's "Styles" tab, and click "Vertical Sidebar" (several submenus may stay open) or "Vertical Sidebar (Accordion)" (only the clicked branch and the branch of the current page stay open). Both look identical. Save.

**3. Decide click behaviour.** In the block sidebar's "Settings" tab this is the submenu setting. Depending on your WordPress version it is labelled either "Open submenus on click" (a toggle) or "Submenu visibility" with the options "On hover" and "On click". "On click" = Pattern B, "On hover" = Pattern A:

* **On click (Pattern B, luethi.info style):** the parent renders as a toggle *button* — clicking it opens/closes its submenu and never navigates. Several submenus can stay open at once. Note: because the parent is a button, its own page (if it has one) is **no longer reachable** from the menu — this is core WordPress behaviour, not the plugin. Good for menus where parents are organisational labels without their own page content. If a parent does have a page you want reachable, add it again as the first child (e.g. "Overview").
* **On hover (Pattern A, make.wordpress.org/handbook style):** the parent stays a real *link* — clicking it navigates to that page, and its page stays reachable. The submenu opens automatically on the destination page via the auto-open path mechanism (the plugin suppresses the bare hover-reveal so the layout stays stable). Good for documentation sites where parents have their own content.

The plugin works correctly with both — pick whichever fits your content model and whether parent pages need to stay clickable.

**Important — interactive toggling requires "Open submenus on click" ON.** Clicking a parent to open/close its submenu, and keeping several submenus open at the same time, only happens in Pattern B (toggle ON). With the toggle OFF (Pattern A) parents are plain links: clicking navigates, nothing toggles, and only the auto-open path to the current page is revealed — a *single* open branch. Because only one chain is ever open at a time, this can look like an accordion even though accordion mode is off. That is expected, not a bug. If you want the multi-open sidebar, switch "Open submenus on click" ON.

= Accordion mode (optional) =

Two block styles are available in the "Styles" tab, with the identical sidebar look:

* **Vertical Sidebar** — the default: several submenus can stay open at the same time.
* **Vertical Sidebar (Accordion)** — opening a submenu closes all others. Only two branches stay open: the one you clicked, including its parent levels, and the one leading to the current page.

Pick whichever you prefer per navigation block — just click the style in the block sidebar's "Styles" tab. The branch of the current page only closes when the visitor closes it.

Advanced alternative: instead of the accordion style you can add the CSS class `vsn-accordion` to the navigation block (or any ancestor) under "Advanced → Additional CSS class(es)". It enables the same accordion behaviour while keeping the plain "Vertical Sidebar" style — handy if you set the class via theme markup rather than the editor.

= Colours — where they come from =

VSN does not impose link colours. The **resting link colour and the navigation background come from the Navigation block's own "Colors" panel** (or the theme) — set them in the editor like on any block. VSN adds only two things on top: a **hover colour** for the links, and the **active-page marker** (bold + a left bar). So the model is simple: base colours = the block's Colors settings; hover + active marker = the `--vsn-*` variables below.

= CSS custom properties =

Override these on the block root in your theme's `theme.json` (under `styles.blocks.core/navigation.css`), in the Site Editor's Additional CSS, or a child-theme stylesheet. No need to fork the plugin.

Colours:

* `--vsn-color-text-hover` — link hover / focus colour. Default: a palette colour that is reliably different from the resting text, so the hover is visible — `primary`, then `accent-2`, then `accent-1`, then `accent`, then the global link colour, then `currentcolor`. (Twenty Twenty-Four / -Five only define `accent-1` / `accent-2`, not a bare `primary` / `accent`, which is why the chain lists several.)
* `--vsn-color-active` — *optional* distinct colour for the current-page link. Default: inherits the block's text colour (the active state is already shown by bold + the left bar, so no colour is required). Set this only if you want the active link in its own colour.
* `--vsn-color-focus-ring` — colour of the keyboard focus ring on links and the mobile burger. Default: same as `--vsn-color-text-hover`.
* `--vsn-arrow-color` — colour of the disclosure arrow. Default: `currentcolor` (follows the link text colour).

Note: the resting link colour and background are intentionally **not** `--vsn-*` variables — set them via the block's Colors panel. (Submenu pop-over backgrounds are stripped, since a vertical sidebar renders in-flow, not as a floating card.)

Layout:

* `--vsn-indent` — indentation added per hierarchy level. Default: one arrow column, `calc(var(--vsn-arrow-size) + var(--vsn-arrow-gap))`. Keeping it at one arrow column is what lines a leaf child's label up under its parent's label.
* `--vsn-row-gap` — vertical spacing between rows. Default: `0.25rem`.
* `--vsn-link-padding-block` — top / bottom padding per link. Default: `0.125em`.
* `--vsn-link-padding-inline` — left / right padding per link. Default: `0`.
* `--vsn-arrow-size` — square size of the disclosure arrow. Default: `0.75em`.
* `--vsn-arrow-gap` — gap between arrow and link text. Default: `0.45em`.

Motion:

* `--vsn-transition` — submenu / arrow transition timing. Default: `200ms ease`.

Typography:

* `--vsn-active-font-weight` — font-weight applied to the active link. Default: `700`.

Active-state bar:

* `--vsn-active-border-width` — width of the left bar marking the current page. Default: `3px`. Set to `0` to disable the bar entirely (e.g. for a theme that conveys the active state purely by colour).
* `--vsn-active-border-color` — colour of that bar. Default: `currentcolor` (the link's own text colour), so it needs no palette accent and works on any theme.
* `--vsn-active-bar-height` — height of the bar. Default: `1em` (exactly one text line, since the bar is drawn as a pseudo-element rather than a full-height border).
* `--vsn-active-bar-gap` — gap between the bar and the start of the item (the arrow column), so the bar does not sit flush against the disclosure arrow. Default: `0.45em`.

Example `theme.json` override:

`{
  "styles": {
    "blocks": {
      "core/navigation": {
        "css": ":is(.is-style-vsn-sidebar, .is-style-vsn-sidebar-accordion) { --vsn-indent: 1.5rem; --vsn-active-font-weight: 800; --vsn-color-text-hover: #cc6600; }"
      }
    }
  }
}`

= Mobile breakpoint =

The mobile breakpoint is hard-coded at 782 px to align with WordPress's own admin / responsive breakpoint. CSS `@media` queries cannot read custom properties, so the breakpoint itself isn't a `--vsn-*` variable. To use a different breakpoint, write a custom-CSS override in your theme:

`@media (max-width: 600px) { .vsn-mobile-burger { display: inline-flex !important; } .vsn-mobile-target:not(.vsn-mobile-open) { max-height: 0 !important; overflow: hidden !important; } } @media (max-width: 781px) and (min-width: 600px) { .vsn-mobile-burger { display: none !important; } .vsn-mobile-target { max-height: none !important; } }`

= Active-state behaviour =

The active link is the one whose `<li>` carries the `current-menu-item` class, or whose `<a>` carries `aria-current="page"`. WordPress sets these classes on the navigation server-side based on the URL of the rendered page. If your menu items are normal Page links the classes are set automatically. Custom Links may not get them — set `aria-current="page"` manually if needed.

By default the active link is marked in a theme-agnostic way: it keeps the block's own text colour, but gets bold (`--vsn-active-font-weight`) plus a 3px left bar (`--vsn-active-border-width` / `--vsn-active-border-color`) that sits in the gutter to the left of the text without shifting it. This keeps "you are here" clearly visible on any palette — no accent colour required. To highlight by colour as well, set `--vsn-color-active` to a brand colour; to drop the bar, set `--vsn-active-border-width: 0`.

= Auto-open of the current path =

On every page load, the plugin's frontend script:

1. Finds every `.current-menu-item`, `.current-menu-ancestor`, and `[aria-current="page"]` element inside any `.is-style-vsn-sidebar` container.
2. Walks from each such element up to the navigation root, marking every `<li class="has-child">` ancestor with the class `vsn-open`.
3. The matching CSS reveals the submenu chains; sibling submenus stay closed.

This means: if the current page is `/handbook/how-to/automated-workflows/`, the navigation arrives with `Handbook → How To → Automated Workflows` already expanded. No interaction needed.

= Mobile push-down behaviour =

Below the mobile breakpoint, the navigation collapses to zero height. A hamburger `<button>` is injected just before it, with `aria-controls`, `aria-expanded`, and a translatable `aria-label`. Clicking the burger toggles a `vsn-mobile-open` class on the navigation, which expands it via a `max-height` transition. Whatever follows the navigation in the document flow moves down — there is no overlay, no body-scroll lock, no modal dialog. The user can scroll the page normally with the navigation expanded.

Core/navigation's own off-canvas hamburger and close button are suppressed on mobile so that only one burger ever shows.

= Editor preview =

Inside the block editor the navigation block uses the same CSS as the frontend, so the static layout (vertical hierarchy, indentation, arrow indicators, theme colours) appears in the preview.

The interactive behaviours — submenu toggle, auto-open of the current path, mobile burger — do **not** run in the editor. The block editor catches every click for block selection; layering interactivity on top would break editing. To work with the navigation structure inside the editor:

* Use the **List View** (left sidebar) to expand the tree and select any item for editing.
* Click the **Preview** button (eye icon, top-right) to load the rendered frontend and test interactivity there.
* To preview the visual style of an opened submenu, select a has-child item, expand the block sidebar's **Advanced** panel, and add `vsn-open` to the **Additional CSS class(es)** field. Remove it before saving.

= Plugin scope: what this plugin does and does not do =

It does:

* Register the `is-style-vsn-sidebar` block style on `core/navigation`.
* Style the navigation as a vertical hierarchical sidebar.
* Provide submenu toggle, auto-open of the current path, and mobile push-down via `frontend.js`.
* Override core/navigation's hover-to-show submenu defaults, off-canvas mobile mode, and visibility/clip/width hide mechanics.

It does not:

* Provide the page layout (left column + right content). That's a theme template concern.
* Add Inspector controls for width / position / colours. Use CSS custom properties instead.
* Support classic themes.
* Modify menu items, URLs, or content. The block style is purely visual + behavioural.

== Installation ==

1. Upload the plugin files to the `/wp-content/plugins/vertical-sidebar-navigation` directory, or install the plugin through the WordPress plugins screen directly.
2. Activate the plugin through the 'Plugins' screen in WordPress.
3. Edit a navigation block, open the Styles panel, and pick "Vertical Sidebar".

== Frequently Asked Questions ==

= Does this work with classic themes? =

No. Vertical Sidebar Navigation requires a block (FSE) theme. The plugin will refuse to activate on a classic theme. If you switch to a classic theme while the plugin is active, an admin notice tells you the plugin won't take effect.

= Why does my submenu not appear when I click a parent in the editor? =

The block editor catches every click for block selection. Submenu toggles, auto-open, and the mobile burger only run on the frontend. Use the **Preview** button (eye icon) in the editor toolbar to load the rendered page and test interactivity there. To preview the visual look of an open submenu inside the editor, temporarily add `vsn-open` to a has-child item via "Advanced → Additional CSS class(es)".

= Can I customise the colours, width, and spacing? =

Yes — through CSS custom properties (`--vsn-*`) in your theme. See the full list in the Description section. Override them in `theme.json` under `styles.blocks.core/navigation.css`, or in a child-theme stylesheet.

= Can I change the mobile breakpoint? =

The default is 782 px (the WordPress admin breakpoint). CSS `@media` queries cannot read custom properties, so this isn't a `--vsn-*` variable. To use a different breakpoint, write a custom-CSS override that overrides the rules on `.vsn-mobile-burger` and `.vsn-mobile-target` at your preferred breakpoint. An example is in the Description section.

= Should I configure my menu with "Open submenus on click" on or off? =

Either works, but they behave differently. With it ON, parent items render as buttons that toggle submenus on click without navigating, and several submenus can stay open at once (Pattern B). With it OFF, parent items render as links that navigate; nothing toggles on click and only the auto-open path to the current page is shown — a single open branch, which can look like an accordion even though accordion mode is off (Pattern A). Pick the one that matches your content: Pattern B for menus where parents are organisational labels, Pattern A for documentation sites where parents have their own page content. If you expected the interactive multi-open sidebar but only ever see one open branch, your menu is in Pattern A — switch "Open submenus on click" ON.

= My active link doesn't get highlighted. Why? =

The plugin highlights items with the class `current-menu-item` on the `<li>`, or `aria-current="page"` on the `<a>`. WordPress sets `current-menu-item` automatically for Page links and Post links. Custom Links may not get it. Either convert the menu item to a Page link, or set `aria-current="page"` on the link manually.

= How do I translate the plugin? =

Use the bundled `.pot` file at `languages/vertical-sidebar-navigation.pot`. A German translation of the mobile burger's label is included. For other languages, generate a `.po` for your locale (e.g., `vertical-sidebar-navigation-de_DE.po`), translate, and compile with `msgfmt` to `.mo`. WordPress will pick it up automatically based on the site language. The mobile burger's `aria-label` and the block-style picker label are the only user-facing strings.

= What WordPress and PHP versions are supported? =

WordPress 6.5 or newer (for the stable Block-Style API and `theme.json` v3). PHP 7.4 or newer.

= What browsers does this support? =

Modern evergreen browsers — Chrome, Firefox, Safari, Edge — released within the last two years (≈2023+). The plugin uses CSS `:has()`, `:focus-visible`, `:not()`, and the CSS `mask` property for the arrow icon. Older browsers may show degraded styling but the navigation remains readable as a plain hierarchical list.

= Why does the plugin use `!important` so heavily in its CSS? =

Because it has to win against core/navigation's default CSS, which uses `visibility: hidden`, `opacity: 0`, `clip: rect(0 0 0 0)`, and per-item width constraints to hide submenus, plus higher-specificity selectors for hover and focus-within. Each layer has to be overridden explicitly in both directions (hidden → visible) for the navigation to behave as a sidebar instead of a popout dropdown. The selectors are scoped to `.is-style-vsn-sidebar` so they don't leak into other navigations on the page.

== Screenshots ==

1. Vertical sidebar navigation in the front-end (placeholder).
2. The block style picker in the editor (placeholder).
3. Mobile push-down hamburger (placeholder).

== Changelog ==

= 0.10.0 =
* Changed: in the accordion style, opening a submenu now closes all others except the branch of the current page. Before, it closed only submenus at the same level, including the branch of the current page. The plain "Vertical Sidebar" style still allows several open submenus.
* Accessibility: `aria-expanded` now always matches what is visible, also on page load, after Escape and when tabbing away. WordPress core and the plugin both managed this state; the plugin now removes core's directives from the submenus of its navigations.
* Fixed: on mobile, the page no longer jumps while loading. The navigation is collapsed from the first paint, but only if JavaScript is available.
* Fixed: the navigation stayed blocked for mouse, keyboard and screen readers (`inert`) if a theme moves the mobile breakpoint and shows the navigation below 782 px. The state now follows the visible burger.
* Without JavaScript, all submenus are shown, so every link stays reachable.
* Added the German translation of "Toggle navigation".

= 0.9.3 =
* Updates: added the plugin headers for Git Updater, so sites running Git Updater receive new versions from the GitHub releases. No functional change.

= 0.9.2 =
* Accessibility: the collapsed mobile navigation now stays correctly `inert` after a viewport resize between desktop and mobile without a page reload. Previously, resizing down to mobile could leave the hidden menu links reachable by keyboard and screen readers (and a stale `inert` could linger on desktop). A `matchMedia` listener now keeps the `inert` state and the burger's `aria-expanded` in sync with the breakpoint.
* Housekeeping: the hamburger icon is now built with DOM APIs instead of an HTML string (no behaviour change). Removed the unused empty `editor.js` stub. Corrected the `--vsn-indent` and `--vsn-arrow-gap` defaults in this readme and documented `--vsn-active-bar-height` / `--vsn-active-bar-gap`.
* Development (not shipped in the ZIP): CI now also runs PHPUnit and Playwright E2E; the release version check additionally covers `VSN_VERSION` and `package.json`; added SECURITY.md, CODE_OF_CONDUCT.md, issue/PR templates, and Dependabot.

= 0.9.1 =
* Changed: hierarchy alignment now follows the make.wordpress.org/training/handbook model. A leaf child's label lines up directly under its parent's label, and a parent's disclosure arrow sits under the label of the item above it. Each submenu level is indented by exactly one arrow column (`--vsn-indent`, default `calc(var(--vsn-arrow-size) + var(--vsn-arrow-gap))`). Parents carry the arrow in the text flow; leaf items have no icon, so labels never get pushed sideways and the arrow never overlaps the first letter.
* Changed: the active-page bar is now a pseudo-element exactly one text line tall (`--vsn-active-bar-height`, default `1em`) instead of spanning the whole item box. New `--vsn-active-bar-gap` (default `0.45em`) sets the distance between the bar and the item. On a leaf the bar sits in the arrow column to the left of the label. `--vsn-active-border-width: 0` still removes the bar entirely.
* Changed: for link navigations (parents are real links, "On hover" mode), only the branch of the current page is expanded, exactly like the handbook sidebar — sibling sections stay collapsed. Button navigations ("On click") keep the manual multi-open toggling, and the accordion style keeps closing siblings.
* Housekeeping: shortened the 0.9.0 upgrade notice to satisfy Plugin Check (under the 300-character limit).

= 0.9.0 =
* Changed: colours are now block-native. VSN no longer forces the resting link colour or the navigation background — they come from the Navigation block's own "Colors" panel (or the theme), so the block colour pickers work as expected. VSN only adds a hover colour (`--vsn-color-text-hover`, default = theme link colour) and the active-page marker. Removed the `--vsn-color-text` and `--vsn-color-bg` variables; the resting colour is set via the block, not a variable.
* Changed: the active page is marked in a theme-agnostic way — it keeps the block's text colour but gets bold plus a 3px left bar (`--vsn-active-border-width` / `--vsn-active-border-color`) that sits in the left gutter without shifting the text. Set `--vsn-color-active` to highlight the active link by colour too, or `--vsn-active-border-width: 0` to drop the bar.
* New: optional **accordion mode** as a second block style, **"Vertical Sidebar (Accordion)"**, selectable in the Styles tab (identical look). With it, opening a submenu closes its open siblings at the same level — one open submenu per level. The plain "Vertical Sidebar" style keeps the original behaviour (several open at once), so both variants are available per navigation block. The `vsn-accordion` CSS class still works as an advanced alternative.
* Accessibility pass on the mobile push-down navigation and submenu toggles:
  * Pressing Escape while the mobile navigation is open now closes it and returns focus to the hamburger button. Opening the navigation moves focus to the first link inside it. The Escape listener is bound only while the navigation is open. (It remains a non-modal push-down — no focus trap.)
  * The collapsed mobile navigation is now marked `inert`, so its links — including any auto-opened submenus — are removed from the tab order and the accessibility tree while hidden, and restored when it opens.
  * Keyboard operability for has-child parents follows element semantics: in Pattern B ("Open submenus on click") parents are native `<button>` toggles and respond to Space and Enter with `aria-expanded` kept in sync. Placeholder `<a href="#">` parents (a label without its own page) are neutralised to static headings rather than turned into fake toggles, so a screen reader never announces a link that behaves like a button.
  * Added `prefers-reduced-motion: reduce` support: the push-down expand/collapse animation and the disclosure-arrow rotation are disabled for users who prefer reduced motion.
* The open mobile navigation no longer clips menus taller than the viewport.
* Mobile-target ids are now deterministic (`vsn-target-<index>`), only suffixed on a genuine id collision, instead of embedding a timestamp.
* Stopped enqueuing the empty `editor.js` stub on editor screens — no more pointless empty asset request. `editor.css` enqueuing is unchanged.
* Removed the legacy `is-style-vnav-sidebar` alias from the selectors. Only `is-style-vsn-sidebar` (the registered block style) remains. Content saved under the old class name is no longer styled — re-apply the "Vertical Sidebar" style to any such navigation block.

= 0.8.3 =
* Reordered the colour fallback chain for `--vsn-color-active` and `--vsn-color-text-hover` to prefer `accent-2` over `accent-1`. Stock palettes in Twenty Twenty-Four / Twenty Twenty-Five define `accent-1` as a saturated yellow / orange that reads poorly as an active-state highlight. `accent-1` is kept later in the chain so themes without an `accent-2` slug still get a coloured highlight.

= 0.8.2 =
* Added a GitHub Actions release workflow (`.github/workflows/release.yml`) that triggers on version tag pushes (`v*`), verifies the readme `Stable tag` and plugin-header version match the tag, builds the distribution ZIP via `bin/build-zip.sh`, and publishes a GitHub Release with the ZIP attached as a downloadable asset.
* Repository tidy-up: SVG sources for icon / banner / screenshot moved out of `.wordpress-org/` (which keeps only the rendered PNGs that WordPress.org uses) into a separate workspace folder. No effect on the distributed plugin.

= 0.8.1 =
* Plugin Check fixes ahead of submission. `Tested up to` raised to 7.0. Short Description trimmed under 150 characters. `load_plugin_textdomain()` removed — for WordPress.org-hosted plugins the platform loads translations automatically since WordPress 4.6, and an explicit call now produces a "discouraged function" warning.
* Repository housekeeping for GitHub: `README.md` (developer-facing), `CONTRIBUTING.md`, and `.wordpress-org/` assets (icon, banner, screenshot — both SVG sources and PNG renders).

= 0.8.0 =
* Iteration 7 — documentation. Comprehensive Description section: theme-integration walkthrough with a worked block-template snippet, a full reference for all `--vsn-*` CSS custom properties grouped by category (colours / layout / motion / typography), an explanation of the auto-open path mechanism, the mobile push-down behaviour, the editor-preview limits, and an explicit "what this plugin does and does not do" boundary.
* FAQ expanded: editor preview interactivity, mobile breakpoint customisation, click-pattern A vs B choice, active-state requirements, translation workflow, browser support, why `!important` is used.
* No code changes — purely documentation.

= 0.7.0 =
* Iteration 6 — internationalization. The mobile burger's accessible label ("Toggle navigation") now goes through `wp.i18n.__()` with the `vertical-sidebar-navigation` text domain, so it can be translated. `wp_set_script_translations()` registers the translation lookup path. PHP strings (activation refusal, classic-theme notice, block-style label) were already i18n-wrapped since iter 0.
* `languages/vertical-sidebar-navigation.pot` shipped — covers all user-facing strings (PHP and JS) plus plugin metadata.

= 0.6.0 =
* Iteration 5 — editor preview. The shared `frontend.css` is now enqueued via `enqueue_block_assets` so it loads automatically in both the frontend and the block-editor iframe — the editor preview of the navigation block matches the rendered output exactly.
* `frontend.js` stays on `wp_enqueue_scripts` (public-only); the editor iframe doesn't run our toggle / auto-open / mobile-burger behaviour because it would conflict with the editor's own block-selection mouse handling.
* `editor.css` carries small editor-only tweaks (relaxed focus / hover outlines, placeholder width).
* PHPUnit tests updated to verify enqueue on the new hooks.

= 0.5.1 =
* Followup to 0.5.0: clicking the mobile burger added the open class but the navigation stayed empty because core/navigation hides the responsive container with `display:none` on mobile when `is-menu-open` is absent. The plugin now forces `display:block` on the responsive container chrome both globally and again with `!important` inside the mobile media query, so expanding the outer wrapper actually reveals the navigation contents.

= 0.5.0 =
* Iteration 4 — mobile push-down hamburger. Below the mobile breakpoint (default 782 px, hardcoded to align with the WP admin breakpoint), the navigation collapses to zero height and a hamburger button appears in its place. Clicking the burger expands the navigation, pushing whatever follows in the document flow further down — this is push-down, not overlay. No body scroll lock, no modal backdrop, no off-canvas chrome.
* core/navigation's own responsive (off-canvas) open/close buttons are suppressed in the mobile media query so we don't render two burgers.
* The hamburger button is injected by `frontend.js` as a previous sibling of the outermost `.is-style-vsn-sidebar` element, gets `aria-controls` linking to its target's id, and keeps `aria-expanded` in sync with the open state.
* Submenu toggles and auto-open of the current path continue to work inside the expanded mobile navigation.

= 0.4.4 =
* Removed the visible card-style grey box that core/navigation drew around submenu containers and items by default. `border`, `background`, and `box-shadow` are now reset to transparent / none with `!important` on submenu containers and on items + content within them.

= 0.4.3 =
* Followup to 0.4.2: submenu items were rendered with effectively zero width by core/navigation, so each character wrapped onto its own line once visibility was restored. The plugin now forces full-width items inside submenus and resets `white-space`, `word-break`, and `overflow-wrap` so labels render normally on a single line.

= 0.4.2 =
* Followup to 0.4.1: the open-submenu container was being made visible, but its individual items remained invisible because core/navigation also hides items, links, and labels with `visibility:hidden`, `opacity:0`, and `clip: rect(0 0 0 0)` at the descendant level. The plugin now overrides those at the item, content, and label levels too. The container stops looking like an empty box.

= 0.4.1 =
* Fixed submenus not appearing on click in pattern B (open-on-click) mode. Root cause: core/navigation hides submenus with `visibility:hidden`+`opacity:0`, not just `display:none`. Overriding only `display` left the submenu in the layout but invisible. The plugin now forces all three of `display`, `visibility`, and `opacity` in both the hidden and the open state, with bumped specificity to win against core's `:hover`, `:focus-within`, and `[aria-expanded="true"]` show-rules.
* Fixed submenus opening on hover in pattern A (open-on-hover) mode. Same root cause; same fix.

= 0.4.0 =
* Iteration 3 — auto-open of the path to the current page. On every page load, the plugin walks from each `.current-menu-item`, `.current-menu-ancestor`, and `[aria-current="page"]` element up to the navigation container and marks every `.has-child` ancestor `<li>` with `vsn-open`. Submenus on the path to the current page are visible immediately; sibling submenus stay closed.
* `aria-expanded` on the toggle buttons reflects the auto-opened state.
* Pattern A (parent-as-link) now feels complete: navigating to a parent page reveals its submenu automatically — same UX as make.wordpress.org/training/handbook.
* No errors are thrown when the current page is not represented in the menu.

= 0.3.1 =
* Submenu-toggle JS is now agnostic about the navigation pattern.
  - Pattern A (parent items rendered as `<a href>` — make.wordpress.org/handbook style): clicks navigate to the parent page; the submenu reveals itself on the destination page once the iteration-3 path-auto-open mechanism is in place.
  - Pattern B (parent items rendered as `<button>` — luethi.info / "Open submenus on click" mode): clicks toggle the submenu without navigating.
* `aria-expanded` is set only on actual togglers, not on navigation links.

= 0.3.0 =
* Iteration 2 — submenu toggle. Clicking an item with children (or activating it via keyboard with Enter / Space) reveals or collapses its submenu. Multiple submenus can be open at the same time. Arrow indicator rotates 90° when its submenu is open.
* `aria-expanded` is kept in sync with the visible state on each toggle.
* core/navigation's own click handler is suppressed via `event.stopPropagation()` so it cannot fight us over the ARIA state.

= 0.2.3 =
* Removed the rectangular browser-default focus outline that appeared around the submenu-toggle button when it received focus. Keyboard users still see a clean 2px focus ring via `:focus-visible`; mouse users see no extra chrome.
* Extended the color fallback chain for `--vsn-color-active`, `--vsn-color-text-hover`, and `--vsn-color-text` to cover the preset slugs used by Twenty Twenty-Three / Four / Five (e.g., `accent-1`, `contrast`, `--wp--style--color--link`) instead of relying solely on `primary`. Themes without a `primary` color slug now still produce a visually distinct active state.
* Bumped the default active-link font weight from 600 to 700 so it is clearly distinguishable from the regular weight in most theme typographies.

= 0.2.2 =
* Selectors anchor on `.is-style-vsn-sidebar` directly so the styles work both when WordPress places the block-style class on the outer `<nav>` and when it places it on the inner `<ul>` (which core/navigation does in `is-responsive` mode).
* Reset default browser styling on the `<button>` elements that core/navigation uses for submenu toggles — no more visible button border or background around items with submenus.

= 0.2.1 =
* Submenus now stay reliably hidden in iteration 1, even when core/navigation tries to open them on hover/focus/click.
* Core's responsive open/close button and its submenu chevron SVG are hidden — we provide our own arrow.
* Active state additionally matches `aria-current="page"` for navigation items that don't get the `current-menu-item` class (e.g., custom links).

= 0.2.0 =
* Static CSS layout for the "Vertical Sidebar" block style.
* Vertical, hierarchical rendering with per-level indentation.
* Disclosure arrow as a CSS pseudo-element on items with submenus.
* Active state on the link matching the current URL.
* Submenus hidden by default; interactivity (toggle, auto-open path, mobile push-down) ships in 0.3.0–0.5.0.
* Full set of `--vsn-*` CSS custom properties for theme overrides.

= 0.1.0 =
* Initial skeleton release.
* Plugin header, activation guard against classic themes, block-style registration, asset pipeline.
* No front-end visual behavior yet — that ships in iteration 1.

== Upgrade Notice ==

= 0.10.0 =
Accessibility and mobile fixes: the submenu state is announced correctly and the page no longer jumps while loading. The accordion style now keeps the branch of the current page open.

= 0.9.3 =
Adds update support through the Git Updater plugin. No functional change.

= 0.9.2 =
Accessibility fix: the collapsed mobile menu now stays inert after resizing between desktop and mobile, so hidden links are no longer keyboard/screen-reader reachable. Plus housekeeping and readme corrections.

= 0.9.1 =
Handbook-style hierarchy alignment: a leaf child label now lines up under its parent label and arrows no longer overlap the text. The active bar is exactly one line tall with adjustable spacing. Link navigations expand only the current page branch.

= 0.9.0 =
New optional accordion mode: a second block style, Vertical Sidebar (Accordion). Plus mobile-nav accessibility: Escape-to-close, focus handling, keyboard-inert when collapsed, reduced-motion. The legacy is-style-vnav-sidebar alias was removed; re-apply the Vertical Sidebar style.

= 0.8.3 =
The active link colour now defaults to `accent-2` instead of `accent-1`, which reads better on Twenty Twenty-Four / Twenty Twenty-Five.

= 0.8.2 =
Adds an automated GitHub Release workflow. No behaviour changes.

= 0.8.1 =
Plugin Check pre-submission fixes plus GitHub housekeeping. No behaviour changes.

= 0.8.0 =
Documentation finalised. The readme now covers theme integration end-to-end, including a worked template snippet, full CSS-variable reference, and FAQ.

= 0.7.0 =
The mobile burger's accessible label is now translatable. A `.pot` file ships with the plugin for translators.

= 0.6.0 =
The block-editor preview of the navigation block now matches the rendered frontend exactly.

= 0.5.1 =
Fixes the mobile burger having no visible effect — core/navigation's responsive container is now properly displayed on mobile.

= 0.5.0 =
Adds the mobile push-down hamburger. Below 782 px the navigation collapses; a burger button expands it inline (no overlay).

= 0.4.4 =
Removes the residual grey box around submenu items.

= 0.4.3 =
Submenu items now render at full width on a single line — no more vertical character-stack.

= 0.4.2 =
Fixes the empty box that appeared instead of the submenu items when a parent was opened. Submenu items are now visible.

= 0.4.1 =
Fixes submenus not opening on click in pattern B and submenus opening on hover in pattern A. Both stem from incomplete overrides of core/navigation's submenu visibility CSS.

= 0.4.0 =
Auto-open of the path to the current page is now implemented. On a 3-level deep child page, the entire ancestor chain opens automatically.

= 0.3.1 =
The plugin now adapts to either pattern of has-child navigation: link-style (Pattern A) or button-style (Pattern B). Choose by configuring "Open submenus on click" in the navigation block.

= 0.3.0 =
Iteration 2: submenu toggle on click and via keyboard (Enter / Space) is now functional. Test 2 / Test 3 etc. become reachable by clicking their parent.

= 0.2.3 =
Cleans up the focus outline on submenu-toggle buttons and makes the active-state visible on themes without a `primary` color preset (e.g., Twenty Twenty-Five).

= 0.2.2 =
Selectors now match where WordPress actually places the block-style class. Button-toggle items no longer have a visible browser-default border.

= 0.2.1 =
Fixes submenus opening unexpectedly on hover/focus and hides core's submenu chevron icon.

= 0.2.0 =
Adds the static visual layout (vertical hierarchy, arrow indicator, active state). Submenus remain hidden until 0.3.0 ships interactivity.

= 0.1.0 =
Initial release. Skeleton only.
