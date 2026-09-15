# Corporate Overview

## Layout and Navigation

`/corporate` follows the supplied Corporate main-page design: turbine hero, About Us / References / Partners destination cards, three-part approach band, company introduction and published project experience. The hero uses the shared equal-size Explore WINDTHINK and Discuss your project buttons; the separate closing enquiry banner is removed.

The shared header, footer and quick-contact rail are retained. Floating scanner objects and the previous country-map section do not render on this page. Explore WINDTHINK scrolls to the destination cards; enquiry links open `/contact#contact`; the company introduction links to `/services`.

Content and metadata: `src/data/corporate.js`.
Component: `src/components/Corporate.jsx`.
Scoped styles: `src/styles/corporate.css`.

## Content Sources

The supplied screenshot is the layout and wording reference. Company capabilities and figures were checked against [WINDTHINK's About Us page](https://wind-think.com/en/about-us/) on 2026-09-13.

- 2+ GW: published project portfolio.
- 600+ MW: published development technical support.
- 1,000 MW: solar electrical balance-of-plant conceptual design, not installed or commissioned capacity.
- 592 MW: published technical due diligence portfolio.

The section is explicitly titled "Published project experience." These figures reproduce published company information; they are not an independent audit or a claim about newly completed work. No new certifications, client endorsements or performance guarantees are introduced.

## Images

Three illustrative scenes were generated using the built-in image-generation tool. The local responsive assets are:

- `public/assets/corporate/turbine-hero-640.webp`
- `public/assets/corporate/turbine-hero-1280.webp`
- `public/assets/corporate/partners-640.webp`
- `public/assets/corporate/partners-1280.webp`
- `public/assets/corporate/company-640.webp`
- `public/assets/corporate/company-1280.webp`

FFmpeg resized and encoded the generated output. No CLI image-generation fallback was used. These are illustrative scenes, not verified photographs of WINDTHINK's employees, office, partners or named projects. The full prompt set is in [corporate-image-prompts.md](corporate-image-prompts.md).

The About Us and References cards reuse local `design-review` and `wind-layout` assets from the Services image set; their prompts are documented in [service-image-prompts.md](service-image-prompts.md).

Image frames have stable aspect ratios and responsive source sets. The hero loads eagerly with high fetch priority; the remaining images are lazy-loaded.

## Production and Accessibility

The build prerenders Corporate content, canonical and Open Graph metadata, a CollectionPage, destination ItemList and breadcrumb structured data. The same content and links are available without JavaScript. The shared `usePageMetadata` hook updates and restores route metadata during client-side navigation.

Destination cards are native links with visible keyboard focus. Hover motion is disabled when reduced motion is requested. Statistics use a definition list.

## Verification

`tests/corporate.spec.js` covers 1440, 1024, 768, 390 and 320 pixel widths, card order, image loading and dimensions, text and horizontal overflow, navigation, exploration/enquiry links, keyboard access, reduced motion, automated accessibility and prerendered content without JavaScript.

After implementation, `npm run build` succeeded and the full Playwright suite passed all 167 tests. Desktop and mobile screenshots are saved under `artifacts/corporate-*.png`.
