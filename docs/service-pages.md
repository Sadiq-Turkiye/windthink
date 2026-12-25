# Service Detail Pages

## Services Overview

`/services` follows the catalogue layout: a wind-and-solar model hero, thirteen service cards in the supplied order, a consultation card and a three-step approach band. The existing shared header, footer and contact rail are retained.

`src/data/services.js` owns the catalogue order, short summaries and category assignments. Names and routes come from the same data as the detail pages. Categories contain three renewable-energy services, three reliability & asset integrity services, three engineering services and four advisory services. The consultation card remains available in every category.

Category controls use native buttons with `aria-pressed`, keep keyboard focus on the selected control and announce the result count. Hashes preserve direct category links, refresh and Back/Forward navigation. Existing individual service anchors still resolve to visible cards. The production build prerenders all thirteen links and catalogue metadata, so the content is available without JavaScript; interactive filtering requires JavaScript.

`tests/services.spec.js` checks the overview at five viewport sizes, card order, image dimensions/loading, categories, keyboard use, history, legacy anchors and enquiry links.

## Detail Routes

All thirteen service pages follow the supplied designs. They are available from the Services menu and their cards on `/services`:

- `/services/wind-energy`
- `/services/solar-energy`
- `/services/electrical-engineering`
- `/services/owners-engineering`
- `/services/lenders-engineering`
- `/services/due-diligence`
- `/services/hydro-power`
- `/services/project-contract-management`
- `/services/building-physics`
- `/services/civil-geotechnical`
- `/services/wind-turbine-reliability-assessment`
- `/services/asset-integrity-failure-analysis`
- `/services/maintenance-optimisation-lifetime-extension`

The retired `/services/reliability-engineering` placeholder forwards to Wind Turbine Reliability Assessment (`SERVICE_REDIRECTS` in `servicePages.js`; the build writes a static redirect page).

All overview service cards open full pages, including Electrical Engineering. Footer Wind Energy and Solar Energy links also open their full pages directly.

## Implementation

Content: `src/data/servicePages.js`.
Shared layout: `src/components/ServiceDetail.jsx`.
Scoped styles: `src/styles/service-detail.css`.

Optional `approachTitle` and `ctaTitle` fields preserve Electrical Engineering's supplied headings without changing the other pages.

The three Reliability & asset integrity pages also use optional fields: `scopeTitle` (scope heading), `feature.text` as a list of paragraphs, `feature.deliverables` (adds a Key deliverables list and a closing "Discuss your project" button) and `related` (links to the other services in the group at the foot of the page). Their line drawings are wind-turbine specific scenes in `ServiceIllustration.jsx`; the social preview images in `public/assets/services/` were rendered from those drawings.

The hero enquiry link on each page opens `/contact?service=<id>#contact` and preselects the corresponding service. Existing reference-project prefilling remains supported. No change to form delivery or office details is included.

The production build generates HTML, metadata and sitemap entries for each service route. Direct entry, refresh and trailing slashes work. Set `VITE_SITE_URL` for the deployment origin as described in the main README. Unknown service routes show a recovery link; the static SPA fallback does not itself produce an HTTP 404 response.

## Content Sources

The supplied screenshots are the wording and layout reference. Service facts were cross-checked on 2026-09-13 against:

- [Wind Energy](https://wind-think.com/en/wind-energy/)
- [Solar Energy](https://wind-think.com/en/solar-energy/)
- [Electrical Engineering](https://wind-think.com/en/electrical-engineering/)
- [Owner's Engineering](https://wind-think.com/en/owners-engineering/)
- [Lender's Engineering and Financial Consultancy](https://wind-think.com/en/lenders-engineering-and-financial-consultancy/)
- [Due Diligence Services](https://wind-think.com/en/due-diligence-service/)
- [Hydro Power](https://wind-think.com/en/hydro-power/)
- [Project and Contract Management](https://wind-think.com/en/project-and-contract-management/)
- [Building Physics](https://wind-think.com/en/building-physics/)
- [Civil and Geotechnical Engineering](https://wind-think.com/en/civil-and-geotechnical-engineering-2/)

No project capacities, certifications, client endorsements or new performance guarantees were added.

## Images

The Services overview uses the original isometric SVG models in `src/components/ServiceObject.jsx`, styled by `src/styles/service-objects.css`. Each catalogue visual has a layered base and material shading, without overlaid labels, captions or registration marks. The hero combines turbines, solar panels and a transformer.

Only the assembled model visuals are displayed. There are no Model/Blueprint switches, layer controls, expand icons or enlarged views. The models remain still, with a small hover response on catalogue links that is disabled for reduced motion.

The ten detail pages use their original technical illustrations from `src/components/ServiceIllustration.jsx`, with descriptive accessible names from `src/data/servicePages.js`. Catalogue cards continue to navigate directly to those pages.

The reverted realistic render assets and implementation are preserved locally in the ignored `artifacts/realistic-services-revision/` directory. They are not included in the website build. Earlier scene assets used for social metadata remain in `public/assets/services/` with their existing provenance files.

## Verification

`tests/service-pages.spec.js` covers all ten pages at 1440, 1024, 768, 390 and 320 pixels, image loading and dimensions, page-specific headings, menu navigation, enquiry prefilling and unknown-route recovery.

`tests/service-objects.spec.js` checks model accessibility on desktop and mobile and isolation from other routes.

`tests/service-production.spec.js` checks prerendered content with JavaScript disabled, metadata, sitemap entries and automated accessibility of the new service content. Existing Services tests verify that all ten overview cards open their matching full pages without dialogs.
