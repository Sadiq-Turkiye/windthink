# Homepage

The homepage presents WINDTHINK through its engineering models, existing portfolio figures and project experience. It uses the shared header, footer, navigation, service catalogue and contact routes.

## Page structure

- An unframed engineering campus model and the Think forward headline introduce the company.
- Four portfolio metrics come directly from `CORPORATE_STATS`; no new project figures are introduced.
- The services explorer uses the current catalogue categories: Renewable energy, Reliability, Engineering and Project advisory. Each panel contains an accessible engineering model, a short introduction and links to every service in that category. Reliability retains its coming-soon status.
- Ivan Sedlo and Volovets show their existing capacities, countries and scopes from `projects.js`. The existing photographs are identified as illustrative.
- Support from concept to completion presents Assess, Design and Deliver. This overview section lives on Home rather than Services; service-specific detail-page approaches remain separate.
- The team section uses the same compact, transparent-background discipline diagram as About.
- Contact links open the existing enquiry form. The hero expertise link scrolls to the services explorer.

## Implementation

`Home.jsx`, `home.css`, `home-motion.css` and `home.js` own the homepage. Styles are scoped to the page or its dedicated classes. Service models reuse `ServiceObject.jsx`; the team diagram reuses `WhoVisual.jsx`. The old raster hero and `HomeArtwork.jsx` are no longer loaded by the homepage.

Tabs activate on click, touch or keyboard focus. Arrow keys, Home and End move through categories. Only the selected tab is in the normal tab order; the active panel and its links remain keyboard accessible.

The existing motion hook provides subtle desktop pointer parallax and section entrances. There are no continuous artwork animations or playback controls. Reduced motion and document visibility stop motion, and keyboard focus reveals supporting sections. Content remains visible when JavaScript is unavailable.

## Verification and build

`tests/home.spec.js` checks six widths from 320 to 1920 pixels, loaded images, unclipped text, separated hero copy/art, service categories, project facts and links, contact navigation and automated accessibility for each category. `tests/home-motion.spec.js` checks keyboard/touch tabs, reduced motion, visibility, bounded parallax, SVG references and route changes. `tests/who-visual.spec.js` covers the shared diagram.

Build with `VITE_SITE_URL=https://zaidoalkhateeb.github.io`, then run `scripts/prerender-references.mjs`. The latter writes the homepage content, canonical URL, WebSite/WebPage structured data and sitemap entry. Run the homepage checks against the preview server with `PLAYWRIGHT_PRODUCTION=1` to include the JavaScript-disabled production check.

Screenshots from the layout checks are saved under `artifacts/home-final-*.png`.
