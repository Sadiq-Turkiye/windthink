# Home Page

## Route and Layout

The Home page lives at `/`; `/about` remains the separate About Us page.

The supplied screenshot is the layout reference: oversized "Think forward." headline over a full-bleed animated turbine, three service selectors, and a published portfolio figure alongside two project links. The existing shared navigation, footer and quick-contact controls are retained.

The closing enquiry banners have been removed site-wide. All page heroes now use `HeroActions`: two equal 226 x 52 px buttons with matching right arrows, one filled and one outlined. On mobile they stack at equal full width. Home retains its Explore services and Let's talk destinations in this top action group.

The attached instructions did not include the referenced HTML, JavaScript, CSS or design PNG package. Following the user's direction to convert the same concept into our code, the interactions and artwork were recreated in React rather than importing an unavailable controller.

The header's Corporate label is a direct link to `/corporate`. Its adjacent arrow opens the separate dropdown. HOME, the header/footer logos and Home breadcrumbs now point to `/`. The removed Corporate Overview and All services dropdown entries remain removed.

## Content and Navigation

- Components and scoped styles: `src/components/Home.jsx`, `src/components/HomeArtwork.jsx`, `src/styles/home.css`, `src/styles/home-motion.css`.
- Motion lifecycle: `src/hooks/useHomepageMotion.js`.
- Page data and metadata: `src/data/home.js`.
- The service count is derived from the existing service catalogue.
- Explore Services scrolls to `#home-services` on the Home page.
- Energy, Engineering and Consultancy switch artwork in place on hover, focus, click or tap. Arrow keys, Home and End move between the accessible tabs.
- View All Services opens `/services`.
- Ivan Sedlo and Volovets open their existing reference detail routes.
- All enquiry links open the Contact form.

The 2+ GW project-portfolio figure is reused from the Corporate page's published figures, sourced from [WINDTHINK's About Us page](https://wind-think.com/en/about-us/). Ivan Sedlo's 25 MW and Bosnia and Herzegovina location, and Volovets' 151.2 MW and Ukraine location, come from the existing verified `src/data/projects.js` data and the project descriptions supplied by the user. No additional project claims are introduced. The decimal separator for Volovets is formatted as a point for this English-language design.

## Images

The animated version uses two illustrative bitmap assets generated with the built-in image-generation tool, not the CLI fallback:

- `public/assets/home/motion-landscape-800.webp`
- `public/assets/home/motion-landscape-1600.webp`
- `public/assets/home/motion-rotor-512.webp`
- `public/assets/home/motion-rotor-1024.webp`

FFmpeg resized and encoded the originals into responsive WebP assets, retaining the rotor's alpha channel. The old static assets remain available; the static turbine hero is still the social-preview image. These are illustrative infrastructure scenes, not photographs of the named reference projects. The final prompt set is in [home-image-prompts.md](home-image-prompts.md).

The landscape and hero rotor load eagerly with high priority; the service rotor loads lazily. On small screens, each unframed scene follows the text so oversized headings do not cover the artwork. The hero image height adapts to short screens to keep a hint of the next section visible. The solar array and technical documents are local SVG artwork, using Lucide icons and unique, prefixed SVG definitions.

## Motion

- The rotor rotates every 19 seconds around the bitmap's actual hub, at 50% horizontally and 58.5% vertically. The CSS mast is a separate, stationary element.
- Small particles follow two wind trails outside the hero text area. Service scenes include a solar reflection and a gentle three-pixel document movement.
- Pointer parallax uses one throttled animation frame, is limited to mouse input at 1024px and wider, and is clamped to +/-3.5px horizontally and +/-2.5px vertically.
- Motion runs automatically without a visible pause/play control. Reduced motion disables artwork animation, transitions and pointer parallax; changing the preference updates immediately.
- Document visibility pauses motion while respecting reduced-motion preferences. Visibility, media-query, pointer and focus listeners, observers and pending frames are cleaned up on unmount.
- Supporting sections reveal on entry or keyboard focus. The headline itself does not animate.

## Production and Verification

The build prerenders the Home content, metadata and WebSite/WebPage structured data into `dist/index.html`, with a root sitemap entry. Content and navigation links remain available without JavaScript; interactive scene selection requires JavaScript.

`tests/home.spec.js` covers six viewport sizes (1920, 1440, 1024, 768, 390 and 320 pixels), image loading and pixel detail, text/viewport overflow, first-viewport framing, Corporate/Home navigation, service selectors, reference routes, enquiry links, breadcrumbs, logo links, keyboard operation, reduced motion, automated accessibility and non-JavaScript production content.

`tests/home-motion.spec.js` covers independent rotor/mast behavior, trail movement, removal of pause/play controls, live reduced-motion changes, visibility events, pointer/keyboard/touch selection, bounded parallax, local SVG references and leaving/returning/reloading the route. Visibility changes are simulated with the Page Visibility API event; physical background-tab behavior is not separately automated. Stable layout screenshots use reduced motion; separate tests verify actual running animation.

Desktop/mobile screenshots are saved as `artifacts/home-{width}.png`, with individual service scenes at `artifacts/home-scene-{scene}-{width}.png`. The short motion recording is available as `artifacts/home-motion-demo.webm` and `artifacts/home-motion-demo.mp4`. The existing Vite bundle-size warning remains non-blocking; bundle splitting is outside this homepage change.

Final verification on 2026-09-13: production build passed; all 24 Home checks passed after final framing and test-readiness adjustments. The full regression run passed all 190 existing-page checks and 21 of the then-22 Home checks. Its single Home failure was the parallax test moving the pointer before effect initialization, fixed by waiting for the initialized section state and covered in the subsequent passing Home run. The parallax check also passed eight consecutive runs against the development server at `http://127.0.0.1:5173/`.

## Files Changed for Motion

- Updated `src/components/Home.jsx` for interactive selectors and artwork.
- Added `src/components/HomeArtwork.jsx`, `src/hooks/useHomepageMotion.js` and `src/styles/home-motion.css`.
- Added the four `public/assets/home/motion-*.webp` assets listed above.
- Updated `tests/home.spec.js` and added `tests/home-motion.spec.js`.
- Updated this file and `docs/home-image-prompts.md`; saved screenshots and recordings under `artifacts/`.

Shared header/footer components, the route structure, existing Home data, inner-page components and published project figures were reused without changes for this motion implementation.
