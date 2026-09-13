# Service Detail Pages

## Services Overview

`/services` follows the supplied catalogue layout: a wind-and-solar hero, eleven service cards in the supplied order, a consultation card, a three-step approach band and a closing enquiry link. The existing shared header, footer and contact rail are retained. The previous grouped sections, statistics and floating objects no longer render on this page.

`src/data/services.js` owns the catalogue order, short summaries and category assignments. Names and routes come from the same data as the detail pages. Categories contain three renewable-energy services, three engineering services and five advisory services. The consultation card remains available in every category.

Category controls use native buttons with `aria-pressed`, keep keyboard focus on the selected control and announce the result count. Hashes preserve direct category links, refresh and Back/Forward navigation. Existing individual service anchors still resolve to visible cards. The production build prerenders all eleven links and catalogue metadata, so the content is available without JavaScript; interactive filtering requires JavaScript.

`tests/services.spec.js` checks the overview at five viewport sizes, card order, image dimensions/loading, categories, keyboard use, history, legacy anchors and enquiry links.

## Detail Routes

All eleven service pages follow the supplied designs. They are available from the Services menu and their cards on `/services`:

- `/services/wind-energy`
- `/services/solar-energy`
- `/services/electrical-engineering`
- `/services/owners-engineering`
- `/services/lenders-engineering`
- `/services/outsource-engineering`
- `/services/due-diligence`
- `/services/hydro-power`
- `/services/project-contract-management`
- `/services/building-physics`
- `/services/civil-geotechnical`

All overview service cards and related-service links open full pages, including Electrical Engineering. Footer Wind Energy and Solar Energy links also open their full pages directly.

## Implementation

Content and relationships: `src/data/servicePages.js`.
Shared layout: `src/components/ServiceDetail.jsx`.
Scoped styles: `src/styles/service-detail.css`.

Optional `approachTitle` and `ctaTitle` fields preserve Electrical Engineering's supplied headings without changing the other pages.

The two enquiry links on each page open `/contact?service=<id>#contact` and preselect the corresponding service. Existing reference-project prefilling remains supported. No change to form delivery, office details, or the other deferred audit recommendations is included.

The production build generates HTML, metadata and sitemap entries for each service route. Direct entry, refresh and trailing slashes work. Set `VITE_SITE_URL` for the deployment origin as described in the main README. Unknown service routes show a recovery link; the static SPA fallback does not itself produce an HTTP 404 response.

## Content Sources

The supplied screenshots are the wording and layout reference. Service facts were cross-checked on 2026-09-13 against:

- [Wind Energy](https://wind-think.com/en/wind-energy/)
- [Solar Energy](https://wind-think.com/en/solar-energy/)
- [Electrical Engineering](https://wind-think.com/en/electrical-engineering/)
- [Owner's Engineering](https://wind-think.com/en/owners-engineering/)
- [Lender's Engineering and Financial Consultancy](https://wind-think.com/en/lenders-engineering-and-financial-consultancy/)
- [Outsource Engineering](https://wind-think.com/en/outsource-engineering/)
- [Due Diligence Services](https://wind-think.com/en/due-diligence-service/)
- [Hydro Power](https://wind-think.com/en/hydro-power/)
- [Project and Contract Management](https://wind-think.com/en/project-and-contract-management/)
- [Building Physics](https://wind-think.com/en/building-physics/)
- [Civil and Geotechnical Engineering](https://wind-think.com/en/civil-and-geotechnical-engineering-2/)

No project capacities, certifications, client endorsements or new performance guarantees were added.

## Images

All service image files are local, under `public/assets/services/`, in 640px and 1280px WebP variants. The generated scenes are illustrative, not verified photographs of WINDTHINK staff, offices or named projects. Alternative text describes the image without attributing it to a named project.

Twenty-four images were created with the built-in image-generation tool, then resized and encoded for web delivery with FFmpeg. No CLI image-generation fallback was used. The prompt set is in [service-image-prompts.md](service-image-prompts.md).

Existing licensed dam, substation and earthworks photographs were also converted to WebP variants. Their original credits are in `public/assets/services-photo-credits.txt`. Source images were not overwritten.

The hero image loads eagerly with high fetch priority. Subsequent images load lazily with responsive source sets. Shared aspect ratios and grid tracks keep the image frames aligned.

## Verification

`tests/service-pages.spec.js` covers all eleven pages at 1440, 1024, 768, 390 and 320 pixels, image loading and dimensions, page-specific headings, menu navigation, enquiry prefilling, related links and unknown-route recovery.

`tests/service-production.spec.js` checks prerendered content with JavaScript disabled, metadata, sitemap entries and automated accessibility of the new service content. Existing Services tests verify that all eleven overview cards open their matching full pages without dialogs.
